import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  clearWallpaperCache,
  DEFAULT_PRESET_ID,
  deleteWallpaper,
  isPluginEnabledInHostConfig,
  listWallpapers,
  loadCustomCss,
  loadThemeConfig,
  MAX_CUSTOM_CSS_BYTES,
  normalizeThemeConfig,
  patchRawConfig,
  PRESET_ORDER,
  resolvePaths,
  resolveWallpaperDataUri,
  sanitizeCustomCss,
  sanitizeFontFamily,
  saveUploadedWallpaper,
  THEME_PRESETS,
} from '../src/config.mjs';
import {
  buildApplyExpression,
  buildThemeBundle,
  REMOVE_EXPRESSION,
  STYLE_ELEMENT_ID,
  WALLPAPER_ELEMENT_ID,
} from '../src/theme-css.mjs';

const VALID_PNG_BYTES = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
]);

test('default preset is porcelain-daylight and all 6 architectural presets are distinct with readingBackdrop off', () => {
  assert.equal(DEFAULT_PRESET_ID, 'porcelain-daylight');
  assert.equal(PRESET_ORDER.length, 6);

  const canvases = new Set();
  for (const id of PRESET_ORDER) {
    const p = THEME_PRESETS[id];
    assert.ok(p, `Missing preset ${id}`);
    assert.equal(p.readingBackdrop, false, `${id} should default readingBackdrop to false`);
    canvases.add(p.swatches.canvas.toLowerCase());
  }
  assert.equal(canvases.size, 6, 'All 6 presets must have distinct canvas backgrounds');

  const def = normalizeThemeConfig({});
  assert.equal(def.preset, 'porcelain-daylight');
  assert.equal(def.themeMode, 'light');
  assert.equal(def.surface, 'ceramic');
  assert.equal(def.wallpaper, 'none');
  assert.equal(def.paused, false);
  assert.equal(def.showTriggerButton, true);
});

test('minimal-override patchRawConfig fixes v1 preset switching trap and migrates legacy v1 configs', () => {
  // Legacy v1 config with 12 explicit fields
  const legacyV1 = {
    preset: 'liquid-light',
    themeMode: 'light',
    material: 'liquid',
    glassStrength: 0.84,
    readingSurface: true,
    wallpaper: 'builtin',
    wallpaperPath: '',
    wallpaperOpacity: 0.96,
    wallpaperBlur: 0,
    wallpaperScrim: 0.2,
    uiFont: 'Microsoft YaHei UI',
    monoFont: 'JetBrains Mono',
  };

  const migrated = normalizeThemeConfig(legacyV1);
  assert.equal(migrated.preset, 'nordic-frost');
  assert.equal(migrated.surface, 'glass');
  assert.equal(migrated.wallpaper, 'ambient');
  assert.equal(migrated.readingBackdrop, true);

  // Switching preset resets preset-controlled overrides while preserving fonts
  const switchedRaw = patchRawConfig(legacyV1, { preset: 'obsidian-ceramic' });
  assert.equal(switchedRaw.preset, 'obsidian-ceramic');
  assert.equal(switchedRaw.themeMode, undefined);
  assert.equal(switchedRaw.surface, undefined);
  assert.equal(switchedRaw.uiFont, 'Microsoft YaHei UI');
  assert.equal(switchedRaw.monoFont, 'JetBrains Mono');

  const switchedEffective = normalizeThemeConfig(switchedRaw);
  assert.equal(switchedEffective.preset, 'obsidian-ceramic');
  assert.equal(switchedEffective.themeMode, 'dark');
  assert.equal(switchedEffective.surface, 'ceramic');
  assert.equal(switchedEffective.wallpaper, 'none');
  assert.equal(switchedEffective.readingBackdrop, false);
});

test('sanitizeFontFamily and sanitizeCustomCss block injection, protocol-relative URLs, compact @import, and broken UTF-8', () => {
  const cleanFont = sanitizeFontFamily('Inter"; } body { background: url(https://evil.example/x); /*');
  assert.equal(/[;{}/*"']/.test(cleanFont), false);

  const maliciousCss = [
    '@import"https://evil.example/a.css";',
    '@import url("https://fonts.googleapis.com/css2?family=Inter")',
    'body { background: url(//cdn.evil.example/bg.png); }',
    'div { background: url(\\68ttps://escaped.evil.example/x.png); color: #222; }',
  ].join('\n');
  const cleanCss = sanitizeCustomCss(maliciousCss);
  assert.equal(cleanCss.includes('evil.example'), false);
  assert.equal(cleanCss.includes('googleapis.com'), false);
  assert.equal(cleanCss.includes('color: #222;'), true);

  // UTF-8 safe truncation: 3-byte Chinese characters must never be split into U+FFFD
  const chineseCss = '/* ' + '中'.repeat(25000) + ' */';
  const truncated = sanitizeCustomCss(chineseCss);
  assert.ok(Buffer.byteLength(truncated, 'utf8') <= MAX_CUSTOM_CSS_BYTES);
  assert.equal(truncated.includes('\uFFFD'), false);
});

test('wallpaper confinement blocks path traversal, validates magic bytes on upload, and caches reads', () => {
  clearWallpaperCache();
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-v2-wp-'));
  try {
    const paths = resolvePaths({
      home: tempRoot,
      env: {
        AGY_PURE_GEMINI_CONFIG_DIR: join(tempRoot, 'gemini-config'),
        AGY_PURE_THEME_DIR: join(tempRoot, 'theme-dir'),
      },
    });
    mkdirSync(paths.wallpapersDir, { recursive: true });

    // Place a valid PNG OUTSIDE wallpapersDir and attempt traversal
    const outsidePng = join(tempRoot, 'secret.png');
    writeFileSync(outsidePng, VALID_PNG_BYTES);

    const traversalCfg = normalizeThemeConfig({ wallpaper: 'custom', wallpaperPath: '../../secret.png' });
    assert.equal(resolveWallpaperDataUri(traversalCfg, paths, false), '');

    const absTraversalCfg = normalizeThemeConfig({ wallpaper: 'custom', wallpaperPath: outsidePng });
    assert.equal(resolveWallpaperDataUri(absTraversalCfg, paths, false), '');

    // Upload valid PNG via dataUri
    const validDataUri = `data:image/png;base64,${VALID_PNG_BYTES.toString('base64')}`;
    const uploaded = saveUploadedWallpaper(paths, { filename: 'my scenic!.png', dataUri: validDataUri });
    assert.equal(uploaded.ok, true);
    assert.ok(uploaded.filename.endsWith('.png'));

    const list = listWallpapers(paths);
    assert.equal(list.length, 1);
    assert.equal(list[0].name, uploaded.filename);

    const customCfg = normalizeThemeConfig({ wallpaper: 'custom', wallpaperPath: uploaded.filename });
    const uri1 = resolveWallpaperDataUri(customCfg, paths, false);
    const uri2 = resolveWallpaperDataUri(customCfg, paths, false);
    assert.ok(uri1.startsWith('data:image/png;base64,'));
    assert.equal(uri1, uri2);

    // Reject forged PNG magic bytes
    const forgedUri = `data:image/png;base64,${Buffer.from('not-a-real-png').toString('base64')}`;
    assert.throws(() => saveUploadedWallpaper(paths, { filename: 'fake.png', dataUri: forgedUri }));

    // Delete wallpaper cleanly (and reject traversal delete)
    assert.equal(deleteWallpaper(paths, '../../secret.png').deleted, false);
    const del = deleteWallpaper(paths, uploaded.filename);
    assert.equal(del.deleted, true);
    assert.equal(listWallpapers(paths).length, 0);
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('isPluginEnabledInHostConfig returns false on disable, key deletion, or removed plugin dir', () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-v2-en-'));
  try {
    const paths = resolvePaths({
      home: tempRoot,
      env: {
        AGY_PURE_GEMINI_CONFIG_DIR: join(tempRoot, 'gemini-config'),
        AGY_PURE_THEME_DIR: join(tempRoot, 'theme-dir'),
      },
    });
    mkdirSync(paths.pluginInstallDir, { recursive: true });
    writeFileSync(join(paths.pluginInstallDir, 'plugin.json'), '{"name":"agy-pure-theme"}');

    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { 'agy-pure-theme': { enabled: true } },
      sidecars: { 'agy-pure-theme/theme_daemon': { enabled: true } },
    }));
    assert.equal(isPluginEnabledInHostConfig(paths.hostConfigFile, paths.pluginInstallDir), true);

    // Explicit plugin disable
    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { 'agy-pure-theme': { enabled: false } },
      sidecars: { 'agy-pure-theme/theme_daemon': { enabled: true } },
    }));
    assert.equal(isPluginEnabledInHostConfig(paths.hostConfigFile, paths.pluginInstallDir), false);

    // Key deleted during uninstall -> MUST return false (prevents re-injection race!)
    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { other: { enabled: true } },
      sidecars: {},
    }));
    assert.equal(isPluginEnabledInHostConfig(paths.hostConfigFile, paths.pluginInstallDir), false);

    // Plugin install directory removed -> MUST return false
    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { 'agy-pure-theme': { enabled: true } },
      sidecars: { 'agy-pure-theme/theme_daemon': { enabled: true } },
    }));
    rmSync(paths.pluginInstallDir, { recursive: true, force: true });
    assert.equal(isPluginEnabledInHostConfig(paths.hostConfigFile, paths.pluginInstallDir), false);
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('buildThemeBundle generates dual light/dark system payloads, rounded scrollbars, and KaTeX-safe font CSS', () => {
  const cfg = normalizeThemeConfig({
    preset: 'porcelain-daylight',
    themeMode: 'system',
    uiFont: 'Microsoft YaHei UI',
    monoFont: 'JetBrains Mono',
  });
  const bundle = buildThemeBundle(cfg, { customCss: '.user-rule { opacity: 0.95; }' });

  assert.equal(bundle.themeMode, 'system');
  assert.ok(bundle.variants.light.css.includes('color-scheme: light'));
  assert.ok(bundle.variants.dark.css.includes('color-scheme: dark'));
  assert.notEqual(bundle.variants.light.titleBar.symbolColor, bundle.variants.dark.titleBar.symbolColor);

  // Scrollbars present; KaTeX child wildcard NEVER present
  assert.ok(bundle.variants.light.css.includes('::-webkit-scrollbar'));
  assert.equal(bundle.variants.light.css.includes('.katex *'), false);
  assert.ok(bundle.variants.light.css.includes('.codicon'));
  assert.ok(bundle.variants.light.css.includes('.user-rule { opacity: 0.95; }'));
  assert.equal(bundle.variants.light.css.includes('innerHTML'), false);
});

test('buildApplyExpression prevents FOUC at document_start, follows matchMedia in system mode, and restores cleanly on pause/remove', () => {
  const cfg = normalizeThemeConfig({ preset: 'nordic-frost', themeMode: 'system' });
  const bundle = buildThemeBundle(cfg, {
    lightWallpaperDataUri: 'data:image/svg+xml;charset=utf-8,light',
    darkWallpaperDataUri: 'data:image/svg+xml;charset=utf-8,dark',
  });

  // Minimal DOM mock starting at document_start (body === null)
  const makeEl = tag => {
    const classes = new Set();
    const attrs = new Map();
    const el = {
      tagName: tag.toUpperCase(),
      id: '',
      textContent: '',
      dataset: {},
      style: { cssText: '' },
      children: [],
      isConnected: false,
      classList: {
        contains: c => classes.has(c),
        toggle: (c, f) => (f ? classes.add(c) : classes.delete(c)),
      },
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: k => attrs.get(k) ?? null,
      removeAttribute: k => attrs.delete(k),
      appendChild(child) {
        child.isConnected = true;
        this.children.push(child);
        return child;
      },
      prepend(child) {
        child.isConnected = true;
        this.children.unshift(child);
      },
      replaceChildren(...nodes) {
        this.children = [...nodes];
      },
      remove() {
        this.isConnected = false;
      },
    };
    return el;
  };

  const docEl = makeEl('html');
  const headEl = makeEl('head');
  const bodyEl = makeEl('body');
  const listeners = new Map();
  let isDarkMedia = false;
  let mediaChangeFn = null;
  const titleBarCalls = [];

  const doc = {
    documentElement: docEl,
    head: headEl,
    body: null, // document_start!
    createElement: tag => makeEl(tag),
    getElementById: id => [...headEl.children, ...docEl.children, ...bodyEl.children].find(c => c.id === id) || null,
    querySelector: () => null,
    addEventListener: (evt, fn) => listeners.set(evt, fn),
    removeEventListener: evt => listeners.delete(evt),
  };

  const win = {
    document: doc,
    matchMedia: () => ({
      get matches() { return isDarkMedia; },
      addEventListener: (_e, fn) => { mediaChangeFn = fn; },
      removeEventListener: () => { mediaChangeFn = null; },
    }),
    getComputedStyle: () => ({ backgroundColor: 'rgb(250, 250, 250)' }),
    electronNative: {
      setTitleBarOverlay: opts => titleBarCalls.push(opts),
    },
  };

  const ctx = vm.createContext({ document: doc, window: win });
  const applyExpr = buildApplyExpression(bundle);

  // 1. Run at document_start while body === null -> <style> MUST already mount to eliminate FOUC!
  vm.runInContext(applyExpr, ctx);
  const styleAtStart = doc.getElementById(STYLE_ELEMENT_ID);
  assert.ok(styleAtStart, 'Style element must mount immediately at document_start');
  assert.ok(styleAtStart.textContent.includes('color-scheme: light'));

  // 2. Body becomes ready & DOMContentLoaded fires -> wallpaper & titleBar apply
  doc.body = bodyEl;
  listeners.get('DOMContentLoaded')?.();
  assert.ok(doc.getElementById(WALLPAPER_ELEMENT_ID));
  assert.equal(docEl.dataset.agyPureThemeHash, bundle.hash);
  assert.equal(titleBarCalls.length, 1);

  // 3. System switches to dark mode -> live matchMedia change switches CSS to dark variant!
  isDarkMedia = true;
  assert.equal(typeof mediaChangeFn, 'function');
  mediaChangeFn({ matches: true });
  assert.ok(doc.getElementById(STYLE_ELEMENT_ID).textContent.includes('color-scheme: dark'));
  assert.equal(docEl.getAttribute('data-agy-pure-theme'), 'dark');

  // 4. Paused (Compare Original) -> removes style & wallpaper while keeping hash synced
  const pausedBundle = buildThemeBundle(normalizeThemeConfig({ preset: 'nordic-frost', paused: true }));
  vm.runInContext(buildApplyExpression(pausedBundle), ctx);
  assert.equal(docEl.dataset.agyPureThemeHash, pausedBundle.hash);
  assert.equal(doc.getElementById(STYLE_ELEMENT_ID)?.isConnected ?? false, false);

  // 5. Full remove cleans up listeners & state
  vm.runInContext(REMOVE_EXPRESSION, ctx);
  assert.equal(mediaChangeFn, null);
  assert.equal(docEl.dataset.agyPureThemeHash, undefined);
});
