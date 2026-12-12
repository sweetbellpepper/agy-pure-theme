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

test('default preset is crystal-glass and all 6 v2.1 presets are distinct with native-optical preserving host colors', () => {
  assert.equal(DEFAULT_PRESET_ID, 'crystal-glass');
  assert.equal(PRESET_ORDER.length, 6);

  const canvases = new Set();
  for (const id of PRESET_ORDER) {
    const p = THEME_PRESETS[id];
    assert.ok(p, `Missing preset ${id}`);
    assert.equal(p.readingBackdrop, false, `${id} should default readingBackdrop to false`);
    assert.ok(['solid', 'frosted', 'liquid'].includes(p.surface));
    canvases.add(p.swatches.canvas.toLowerCase());
  }
  assert.equal(canvases.size, 6, 'All 6 presets must have distinct canvas backgrounds');
  assert.equal(THEME_PRESETS['native-optical'].preserveHostColors, true);
  assert.equal(THEME_PRESETS['crystal-glass'].preserveHostColors, false);

  const def = normalizeThemeConfig({});
  assert.equal(def.preset, 'crystal-glass');
  assert.equal(def.themeMode, 'light');
  assert.equal(def.surface, 'liquid');
  assert.equal(def.wallpaper, 'ambient');
  assert.equal(def.paused, false);
  assert.equal(def.showTriggerButton, true);
});

test('minimal-override patchRawConfig migrates v1/v2.0 configs cleanly and resets preset-controlled overrides on switch', () => {
  const legacyV1 = {
    preset: 'liquid-light',
    themeMode: 'light',
    material: 'liquid',
    glassStrength: 0.84,
    readingSurface: true,
    wallpaper: 'builtin',
    uiFont: 'Microsoft YaHei UI',
    monoFont: 'JetBrains Mono',
  };
  const migratedV1 = normalizeThemeConfig(legacyV1);
  assert.equal(migratedV1.preset, 'crystal-glass');
  assert.equal(migratedV1.surface, 'liquid');
  assert.equal(migratedV1.wallpaper, 'ambient');
  assert.equal(migratedV1.readingBackdrop, true);

  const legacyV20 = normalizeThemeConfig({ preset: 'porcelain-daylight', surface: 'ceramic' });
  assert.equal(legacyV20.preset, 'crystal-glass');
  assert.equal(legacyV20.surface, 'solid');

  const switchedRaw = patchRawConfig(legacyV1, { preset: 'tokyo-night' });
  assert.equal(switchedRaw.preset, 'tokyo-night');
  assert.equal(switchedRaw.themeMode, undefined);
  assert.equal(switchedRaw.surface, undefined);
  assert.equal(switchedRaw.uiFont, 'Microsoft YaHei UI');
  assert.equal(switchedRaw.monoFont, 'JetBrains Mono');

  const switchedEffective = normalizeThemeConfig(switchedRaw);
  assert.equal(switchedEffective.preset, 'tokyo-night');
  assert.equal(switchedEffective.themeMode, 'dark');
  assert.equal(switchedEffective.surface, 'frosted');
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

  const chineseCss = '/* ' + '中'.repeat(25000) + ' */';
  const truncated = sanitizeCustomCss(chineseCss);
  assert.ok(Buffer.byteLength(truncated, 'utf8') <= MAX_CUSTOM_CSS_BYTES);
  assert.equal(truncated.includes('\uFFFD'), false);
});

test('wallpaper confinement blocks path traversal, validates magic bytes on upload, and caches reads', () => {
  clearWallpaperCache();
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-v21-wp-'));
  try {
    const paths = resolvePaths({
      home: tempRoot,
      env: {
        AGY_PURE_GEMINI_CONFIG_DIR: join(tempRoot, 'gemini-config'),
        AGY_PURE_THEME_DIR: join(tempRoot, 'theme-dir'),
      },
    });
    mkdirSync(paths.wallpapersDir, { recursive: true });

    const outsidePng = join(tempRoot, 'secret.png');
    writeFileSync(outsidePng, VALID_PNG_BYTES);

    const traversalCfg = normalizeThemeConfig({ wallpaper: 'custom', wallpaperPath: '../../secret.png' });
    assert.equal(resolveWallpaperDataUri(traversalCfg, paths, false), '');

    const absTraversalCfg = normalizeThemeConfig({ wallpaper: 'custom', wallpaperPath: outsidePng });
    assert.equal(resolveWallpaperDataUri(absTraversalCfg, paths, false), '');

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

    const forgedUri = `data:image/png;base64,${Buffer.from('not-a-real-png').toString('base64')}`;
    assert.throws(() => saveUploadedWallpaper(paths, { filename: 'fake.png', dataUri: forgedUri }));

    assert.equal(deleteWallpaper(paths, '../../secret.png').deleted, false);
    const del = deleteWallpaper(paths, uploaded.filename);
    assert.equal(del.deleted, true);
    assert.equal(listWallpapers(paths).length, 0);
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('isPluginEnabledInHostConfig returns false on disable, key deletion, or removed plugin dir', () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-v21-en-'));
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

    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { 'agy-pure-theme': { enabled: false } },
      sidecars: { 'agy-pure-theme/theme_daemon': { enabled: true } },
    }));
    assert.equal(isPluginEnabledInHostConfig(paths.hostConfigFile, paths.pluginInstallDir), false);

    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { other: { enabled: true } },
      sidecars: {},
    }));
    assert.equal(isPluginEnabledInHostConfig(paths.hostConfigFile, paths.pluginInstallDir), false);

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

test('buildThemeBundle preserves native colors in native-optical, differentiates solid/frosted/liquid, and scopes body[data-agy-theme]', () => {
  // 1. native-optical must NOT override --foreground, --background, or color-scheme
  const nativeCfg = normalizeThemeConfig({ preset: 'native-optical', surface: 'liquid' });
  const nativeBundle = buildThemeBundle(nativeCfg);
  assert.equal(nativeBundle.preserveHostColors, true);
  assert.equal(nativeBundle.variants.dark.css.includes('--foreground:'), false);
  assert.equal(nativeBundle.variants.dark.css.includes('color-scheme:'), false);
  assert.ok(nativeBundle.variants.dark.css.includes('backdrop-filter:'));
  assert.ok(nativeBundle.variants.dark.css.includes('color-mix('));

  // 2. Curated themes scope body[data-agy-theme], include overlay scrollbars, and differentiate solid vs liquid
  const solidBundle = buildThemeBundle(normalizeThemeConfig({ preset: 'crystal-glass', surface: 'solid' }));
  const liquidBundle = buildThemeBundle(normalizeThemeConfig({ preset: 'crystal-glass', surface: 'liquid', uiFont: 'Microsoft YaHei UI', monoFont: 'JetBrains Mono' }));

  assert.equal(solidBundle.variants.light.wallpaper, null, 'Solid surface disables ambient wallpaper for crisp solid differentiation');
  assert.ok(liquidBundle.variants.light.wallpaper, 'Liquid surface keeps luminous ambient optical depth');
  assert.ok(liquidBundle.variants.light.css.includes('body[data-agy-theme]'));
  assert.ok(liquidBundle.variants.light.css.includes('overlay-scrollbar-thumb'));
  assert.ok(liquidBundle.variants.light.css.includes('saturate(185%)'));
  assert.equal(liquidBundle.variants.light.css.includes('.katex *'), false);
  assert.ok(liquidBundle.variants.light.css.includes('.codicon'));
});

test('buildApplyExpression prevents FOUC at document_start, follows matchMedia in system mode, and restores cleanly on pause/remove', () => {
  const cfg = normalizeThemeConfig({ preset: 'crystal-glass', themeMode: 'system', surface: 'liquid' });
  const bundle = buildThemeBundle(cfg);

  const makeEl = tag => {
    const classes = new Set();
    const attrs = new Map();
    return {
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
    body: null,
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
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    electronNative: {
      setTitleBarOverlay: opts => titleBarCalls.push(opts),
    },
  };

  const ctx = vm.createContext({ document: doc, window: win });
  const applyExpr = buildApplyExpression(bundle);

  vm.runInContext(applyExpr, ctx);
  const styleAtStart = doc.getElementById(STYLE_ELEMENT_ID);
  assert.ok(styleAtStart, 'Style element must mount immediately at document_start');
  assert.ok(styleAtStart.textContent.includes('color-scheme: light'));

  doc.body = bodyEl;
  listeners.get('DOMContentLoaded')?.();
  assert.ok(doc.getElementById(WALLPAPER_ELEMENT_ID));
  assert.equal(docEl.dataset.agyPureThemeHash, bundle.hash);
  assert.equal(titleBarCalls.length, 1);

  isDarkMedia = true;
  assert.equal(typeof mediaChangeFn, 'function');
  mediaChangeFn({ matches: true });
  assert.ok(doc.getElementById(STYLE_ELEMENT_ID).textContent.includes('color-scheme: dark'));
  assert.equal(docEl.getAttribute('data-agy-pure-theme'), 'dark');

  const pausedBundle = buildThemeBundle(normalizeThemeConfig({ preset: 'crystal-glass', paused: true }));
  vm.runInContext(buildApplyExpression(pausedBundle), ctx);
  assert.equal(docEl.dataset.agyPureThemeHash, pausedBundle.hash);
  assert.equal(doc.getElementById(STYLE_ELEMENT_ID)?.isConnected ?? false, false);

  vm.runInContext(REMOVE_EXPRESSION, ctx);
  assert.equal(mediaChangeFn, null);
  assert.equal(docEl.dataset.agyPureThemeHash, undefined);
});
