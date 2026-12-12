import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import {
  clearWallpaperCache,
  DEFAULT_CONFIG,
  isPluginEnabledInHostConfig,
  loadCustomCss,
  loadThemeConfigWithStatus,
  MAX_CUSTOM_CSS_BYTES,
  normalizeThemeConfig,
  resolvePaths,
  resolveWallpaperDataUri,
  sanitizeCustomCss,
  sanitizeFontFamily,
  truncateUtf8Safe,
} from '../src/config.mjs';
import {
  buildApplyExpression,
  buildThemeBundle,
  REMOVE_EXPRESSION,
} from '../src/theme-css.mjs';
import { applyThemeCliUpdate } from '../tools/theme.mjs';

test('minimal override model and theme CLI preset switching clear stale visual overrides', () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-preset-'));
  try {
    const paths = resolvePaths({
      home: tempRoot,
      env: {
        AGY_PURE_GEMINI_CONFIG_DIR: join(tempRoot, 'gemini-config'),
        AGY_PURE_THEME_DIR: join(tempRoot, 'theme-dir'),
      },
    });
    mkdirSync(paths.userThemeDir, { recursive: true });
    // Simulate stale full-field overrides left over from liquid-light
    writeFileSync(paths.userConfigFile, JSON.stringify({
      preset: 'liquid-light',
      themeMode: 'light',
      material: 'liquid',
      wallpaper: 'builtin',
    }));

    const res = applyThemeCliUpdate({ preset: 'obsidian-minimal' }, paths);
    assert.equal(res.overrides.preset, 'obsidian-minimal');
    assert.equal(res.overrides.themeMode, undefined);
    assert.equal(res.effective.themeMode, 'dark');
    assert.equal(res.effective.material, 'solid');
    assert.equal(res.effective.wallpaper, 'none');

    // Explicit mode override after switching preset persists cleanly
    const sysRes = applyThemeCliUpdate({ themeMode: 'system' }, paths);
    assert.equal(sysRes.effective.preset, 'obsidian-minimal');
    assert.equal(sysRes.effective.themeMode, 'system');
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('normalizeThemeConfig defaults to liquid-light, supports overrides key, and clamps numbers', () => {
  const def = normalizeThemeConfig({});
  assert.equal(def.preset, DEFAULT_CONFIG.preset);
  assert.equal(def.themeMode, 'light');
  assert.equal(def.material, 'liquid');

  const withOverrides = normalizeThemeConfig({
    preset: 'porcelain-minimal',
    overrides: { material: 'frosted', glassStrength: 99, wallpaperBlur: -5, wallpaperScrim: 3.5 },
  });
  assert.equal(withOverrides.preset, 'porcelain-minimal');
  assert.equal(withOverrides.themeMode, 'light');
  assert.equal(withOverrides.material, 'frosted');
  assert.equal(withOverrides.glassStrength, 1.0);
  assert.equal(withOverrides.wallpaperBlur, 0);
  assert.equal(withOverrides.wallpaperScrim, 0.9);
});

test('sanitizeFontFamily and sanitizeCustomCss block bypass variants and truncate UTF-8 safely', () => {
  const cleanFont = sanitizeFontFamily('Inter"; } body { background: url(https://evil.example/x); /*');
  assert.equal(cleanFont.includes(';'), false);
  assert.equal(cleanFont.includes('{'), false);
  assert.equal(cleanFont.includes('/*'), false);

  const bypassCss = [
    '@IMPORT"https://evil.com/a.css"',
    '@import  url(//cdn.example.com/font.css)',
    '@import "local-without-semicolon.css"',
    'body { background-image: URL(  "//evil.com/bg.png" ); color: #111; }',
    '.ok { background: url("https://evil.org/x.jpg"); border-radius: 8px; }',
  ].join('\n');
  const cleanCss = sanitizeCustomCss(bypassCss);
  assert.equal(cleanCss.includes('evil.com'), false);
  assert.equal(cleanCss.includes('cdn.example.com'), false);
  assert.equal(cleanCss.includes('evil.org'), false);
  assert.equal(cleanCss.includes('local-without-semicolon'), false);
  assert.equal(cleanCss.includes('color: #111;'), true);
  assert.equal(cleanCss.includes('border-radius: 8px;'), true);

  // UTF-8 CJK boundary truncation must never produce U+FFFD replacement char
  const cjk = '中'.repeat(25000); // 75,000 bytes (> 64 KiB, 3 bytes per char)
  const truncated = truncateUtf8Safe(cjk, MAX_CUSTOM_CSS_BYTES);
  assert.ok(Buffer.byteLength(truncated, 'utf8') <= MAX_CUSTOM_CSS_BYTES);
  assert.equal(truncated.includes('\uFFFD'), false);
});

test('resolveWallpaperDataUri prevents path traversal, blocks symlinks, and caches by (path, mtime, size)', () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-wp-'));
  clearWallpaperCache();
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
    writeFileSync(outsidePng, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));

    const errors = [];
    // Traversal ../secret.png must be rejected
    assert.equal(
      resolveWallpaperDataUri(
        normalizeThemeConfig({ wallpaper: 'custom', wallpaperPath: '../../secret.png' }),
        paths,
        false,
        { onError: e => errors.push(e) },
      ),
      '',
    );
    assert.ok(errors.some(e => e.includes('outside wallpapersDir')));

    // Absolute outside path must be rejected
    assert.equal(
      resolveWallpaperDataUri(
        normalizeThemeConfig({ wallpaper: 'custom', wallpaperPath: outsidePng }),
        paths,
        false,
        { onError: e => errors.push(e) },
      ),
      '',
    );

    // Symlink inside wallpapersDir pointing outside must be rejected if OS permits symlink creation
    const linkPath = join(paths.wallpapersDir, 'escape.png');
    let symlinkCreated = false;
    try {
      symlinkSync(outsidePng, linkPath);
      symlinkCreated = true;
    } catch {}
    if (symlinkCreated) {
      assert.equal(
        resolveWallpaperDataUri(
          normalizeThemeConfig({ wallpaper: 'custom', wallpaperPath: 'escape.png' }),
          paths,
          false,
        ),
        '',
      );
    }

    // Valid wallpaper inside wallpapersDir is cached by (realPath, mtimeMs, size)
    const validPng = join(paths.wallpapersDir, 'bg.png');
    writeFileSync(validPng, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const customCache = new Map();
    const uri1 = resolveWallpaperDataUri(
      normalizeThemeConfig({ wallpaper: 'custom', wallpaperPath: 'bg.png' }),
      paths,
      false,
      { cache: customCache },
    );
    assert.ok(uri1.startsWith('data:image/png;base64,'));
    assert.equal(customCache.size, 1);

    // Poison cache entry value with same mtime/size to prove cache hit avoids re-reading disk
    const key = [...customCache.keys()][0];
    const entry = customCache.get(key);
    customCache.set(key, { ...entry, dataUri: 'cached-hit-sentinel' });
    const uri2 = resolveWallpaperDataUri(
      normalizeThemeConfig({ wallpaper: 'custom', wallpaperPath: 'bg.png' }),
      paths,
      false,
      { cache: customCache },
    );
    assert.equal(uri2, 'cached-hit-sentinel');
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('isPluginEnabledInHostConfig handles deleted entry, enabled=false, disabled=true, and missing plugin dir', () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-enable-'));
  try {
    const paths = resolvePaths({
      home: tempRoot,
      env: {
        AGY_PURE_GEMINI_CONFIG_DIR: join(tempRoot, 'gemini-config'),
        AGY_PURE_THEME_DIR: join(tempRoot, 'theme-dir'),
      },
    });
    mkdirSync(paths.geminiConfigDir, { recursive: true });
    mkdirSync(paths.pluginInstallDir, { recursive: true });
    writeFileSync(join(paths.pluginInstallDir, 'plugin.json'), '{"name":"agy-pure-theme"}');

    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { 'agy-pure-theme': { enabled: true } },
      sidecars: { 'agy-pure-theme/theme_daemon': { enabled: true } },
    }));
    assert.equal(isPluginEnabledInHostConfig(paths.hostConfigFile, paths.pluginInstallDir), true);

    // Missing plugin entry inside plugins registry -> false
    writeFileSync(paths.hostConfigFile, JSON.stringify({ plugins: {} }));
    assert.equal(isPluginEnabledInHostConfig(paths.hostConfigFile, paths.pluginInstallDir), false);

    // disabled: true -> false
    writeFileSync(paths.hostConfigFile, JSON.stringify({ plugins: { 'agy-pure-theme': { disabled: true } } }));
    assert.equal(isPluginEnabledInHostConfig(paths.hostConfigFile, paths.pluginInstallDir), false);

    // sidecar enabled: false -> false
    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { 'agy-pure-theme': { enabled: true } },
      sidecars: { 'agy-pure-theme/theme_daemon': { enabled: false } },
    }));
    assert.equal(isPluginEnabledInHostConfig(paths.hostConfigFile, paths.pluginInstallDir), false);

    // Missing plugin.json -> false
    rmSync(join(paths.pluginInstallDir, 'plugin.json'));
    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { 'agy-pure-theme': { enabled: true } },
      sidecars: { 'agy-pure-theme/theme_daemon': { enabled: true } },
    }));
    assert.equal(isPluginEnabledInHostConfig(paths.hostConfigFile, paths.pluginInstallDir), false);

    // Invalid JSON in user config reports parseError cleanly
    mkdirSync(paths.userThemeDir, { recursive: true });
    writeFileSync(paths.userConfigFile, '{ invalid json');
    const loaded = loadThemeConfigWithStatus(paths);
    assert.ok(loaded.parseError instanceof Error);
    assert.equal(loaded.config.preset, 'liquid-light');
    assert.equal(loadCustomCss(paths), '');
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('theme-css builds dual system variants, distinct minimal palettes, scrollbars, KaTeX safety, and document_start mount', () => {
  const sysCfg = normalizeThemeConfig({ preset: 'liquid-light', themeMode: 'system' });
  const sysBundle = buildThemeBundle(sysCfg, {
    wallpaperLightUri: 'data:image/svg+xml;charset=utf-8,light',
    wallpaperDarkUri: 'data:image/svg+xml;charset=utf-8,dark',
  });
  assert.equal(sysBundle.themeMode, 'system');
  assert.ok(sysBundle.variants?.light?.css.includes('color-scheme: light'));
  assert.ok(sysBundle.variants?.dark?.css.includes('color-scheme: dark'));
  assert.ok(sysBundle.variants?.light?.css.includes('::-webkit-scrollbar'));

  const obsBundle = buildThemeBundle(normalizeThemeConfig({ preset: 'obsidian-minimal', uiFont: 'Inter' }));
  const porBundle = buildThemeBundle(normalizeThemeConfig({ preset: 'porcelain-minimal' }));
  assert.ok(obsBundle.css.includes('#0b0c0e'));
  assert.ok(porBundle.css.includes('#faf8f5'));
  assert.equal(obsBundle.css.includes('.katex *'), false);
  assert.equal(sysBundle.variants.light.css.includes('[data-testid="planner-response-text"]'), true);

  // Test document_start execution (document.body is null initially) + system matchMedia switching + clean REMOVE_EXPRESSION
  function makeMockDom() {
    const classSet = () => {
      const s = new Set();
      return {
        toggle: (k, force) => (force ? s.add(k) : s.delete(k)),
        contains: k => s.has(k),
      };
    };
    const byId = new Map();
    const makeEl = tag => {
      const attrs = new Map();
      const children = [];
      let _id = '';
      return {
        tagName: tag,
        style: { cssText: '' },
        dataset: {},
        classList: classSet(),
        children,
        isConnected: false,
        get id() { return _id; },
        set id(v) {
          if (_id) byId.delete(_id);
          _id = v;
          if (v) byId.set(v, this);
        },
        setAttribute(k, v) { attrs.set(k, String(v)); },
        getAttribute(k) { return attrs.get(k) ?? null; },
        removeAttribute(k) { attrs.delete(k); },
        appendChild(el) { el.isConnected = true; children.push(el); return el; },
        prepend(el) { el.isConnected = true; children.unshift(el); },
        replaceChildren(...els) { children.length = 0; children.push(...els); },
        remove() { this.isConnected = false; if (_id) byId.delete(_id); },
      };
    };

    const root = makeEl('HTML');
    const listeners = new Map();
    let mediaMatches = false;
    let mediaListener = null;
    const overlayCalls = [];
    const doc = {
      documentElement: root,
      head: null,
      body: null,
      createElement: makeEl,
      getElementById: id => byId.get(id) || null,
      querySelector: () => null,
      addEventListener: (ev, fn) => listeners.set(ev, fn),
    };
    const win = {
      electronNative: { setTitleBarOverlay: obj => overlayCalls.push(obj) },
      matchMedia: () => ({
        get matches() { return mediaMatches; },
        addEventListener: (ev, fn) => { if (ev === 'change') mediaListener = fn; },
        removeEventListener: (ev, fn) => { if (ev === 'change' && mediaListener === fn) mediaListener = null; },
      }),
    };
    return {
      root,
      doc,
      win,
      byId,
      overlayCalls,
      setBodyReady() {
        doc.head = makeEl('HEAD');
        doc.body = makeEl('BODY');
        listeners.get('DOMContentLoaded')?.();
      },
      flipSystemDark(val) {
        mediaMatches = val;
        mediaListener?.();
      },
      hasMediaListener: () => Boolean(mediaListener),
    };
  }

  const dom = makeMockDom();
  const ctx = vm.createContext({
    document: dom.doc,
    window: dom.win,
    getComputedStyle: () => ({ getPropertyValue: () => '#fafafa' }),
  });

  // Run at document_start (head=null, body=null) -> style mounts onto documentElement immediately!
  const applyRes = vm.runInContext(buildApplyExpression(sysBundle), ctx);
  assert.equal(applyRes.applied, true);
  assert.equal(applyRes.deferredBody, true);
  assert.equal(applyRes.dark, false);
  assert.ok(dom.byId.get('agy-pure-theme-style'));
  assert.equal(dom.byId.get('agy-pure-theme-wallpaper'), undefined);

  // Body becomes ready -> wallpaper & titlebar overlay mount immediately via DOMContentLoaded
  dom.setBodyReady();
  assert.ok(dom.byId.get('agy-pure-theme-wallpaper'));
  assert.equal(dom.overlayCalls.length, 1);
  assert.equal(dom.overlayCalls[0].symbolColor, '#1e293b');

  // OS flips to dark mode -> matchMedia listener switches variant dynamically!
  dom.flipSystemDark(true);
  assert.equal(dom.root.getAttribute('data-agy-pure-theme'), 'dark');
  assert.equal(dom.overlayCalls.at(-1).symbolColor, '#e2e8f0');
  assert.equal(dom.hasMediaListener(), true);

  // REMOVE_EXPRESSION removes DOM, restores titleBar, and unregisters matchMedia listener
  vm.runInContext(REMOVE_EXPRESSION, ctx);
  assert.equal(dom.byId.get('agy-pure-theme-style'), undefined);
  assert.equal(dom.byId.get('agy-pure-theme-wallpaper'), undefined);
  assert.equal(dom.hasMediaListener(), false);
  assert.equal(dom.overlayCalls.at(-1).color, '#fafafa');
});
