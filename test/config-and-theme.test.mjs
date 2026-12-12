import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  CANVAS_PATTERN_ORDER,
  DECOR_PACK_ORDER,
  DEFAULT_PRESET_ID,
  deleteUserCustomTheme,
  isPluginEnabledInHostConfig,
  MAX_CUSTOM_CSS_BYTES,
  normalizeThemeConfig,
  patchRawConfig,
  PRESET_ORDER,
  resolvePaths,
  sanitizeCustomCss,
  sanitizeFontFamily,
  saveUserCustomTheme,
  THEME_PRESETS,
} from '../src/config.mjs';
import {
  contrastRatio,
  resolveEffectiveTokens,
} from '../src/palettes.mjs';
import {
  buildApplyExpression,
  buildThemeBundle,
  DECOR_ELEMENT_ID,
  REMOVE_EXPRESSION,
  STYLE_ELEMENT_ID,
} from '../src/theme-css.mjs';

test('v3.0 ships 6 distinct crisp solid themes with semantic green inline code and zero optical glass/blur', () => {
  assert.equal(DEFAULT_PRESET_ID, 'nordic-paper');
  assert.equal(PRESET_ORDER.length, 6);
  assert.equal(CANVAS_PATTERN_ORDER.length, 6);
  assert.equal(DECOR_PACK_ORDER.length, 5);

  const canvases = new Set();
  for (const id of PRESET_ORDER) {
    const p = THEME_PRESETS[id];
    assert.ok(p, `Missing preset ${id}`);
    canvases.add(p.swatches.canvas.toLowerCase());
    assert.ok(p.tokens.codeForeground, `${id} must define semantic green --code-foreground`);
    assert.ok(p.tokens.sidebarPalette.projects.length === 5, `${id} must define 5 sidebar project colors`);
    // Verify high WCAG contrast for foreground and inline green code against canvas
    assert.ok(contrastRatio(p.tokens.foreground, p.tokens.canvas) >= 7.0, `${id} foreground contrast too low`);
    assert.ok(contrastRatio(p.tokens.codeForeground, p.tokens.canvas) >= 4.5, `${id} inline code contrast too low`);
  }
  assert.equal(canvases.size, 6, 'All 6 presets must have distinct canvas colors');

  const def = normalizeThemeConfig({});
  assert.equal(def.preset, 'nordic-paper');
  assert.equal(def.themeMode, 'light');
  assert.equal(def.sidebarAccents, true);
  assert.equal(def.canvasPattern, 'dots');
  assert.equal(def.decorPack, 'geometric');
  assert.deepEqual(def.customColors, {});
});

test('custom color engine auto-derives WCAG-safe contrast, dark/light polarity, and saves/deletes user palettes', () => {
  // Picking a dark canvas on a light base preset auto-detects dark polarity and crisp light foreground
  const derived = resolveEffectiveTokens(THEME_PRESETS['nordic-paper'], {
    canvas: '#141221',
    accent: '#EC4899',
  });
  assert.equal(derived.dark, true);
  assert.equal(derived.tokens.canvas, '#141221');
  assert.equal(derived.tokens.primary, '#EC4899');
  assert.ok(contrastRatio(derived.tokens.foreground, derived.tokens.canvas) >= 7.0);
  assert.ok(contrastRatio(derived.tokens.codeForeground, derived.tokens.canvas) >= 4.5);

  // Save and delete custom theme snapshots cleanly
  let raw = patchRawConfig({}, {
    preset: 'tokyo-indigo',
    customColors: { accent: '#F43F5E', sidebar: '#0D0E14' },
    canvasPattern: 'topo',
    decorPack: 'constellation',
  });
  assert.equal(raw.customColors.accent, '#F43F5E');

  const { raw: withSaved, saved } = saveUserCustomTheme(raw, { name: '夜樱定制' });
  assert.equal(saved.name, '夜樱定制');
  assert.equal(withSaved.savedThemes.length, 1);
  assert.equal(withSaved.savedThemes[0].customColors.accent, '#F43F5E');

  // Switching presets clears customColors overrides while keeping savedThemes & fonts
  const switched = patchRawConfig({ ...withSaved, uiFont: 'Inter' }, { preset: 'matcha-linen' });
  assert.equal(switched.preset, 'matcha-linen');
  assert.equal(switched.customColors, undefined);
  assert.equal(switched.uiFont, 'Inter');
  assert.equal(switched.savedThemes.length, 1);

  const { raw: afterDel, deleted } = deleteUserCustomTheme(switched, saved.id);
  assert.equal(deleted, true);
  assert.equal(afterDel.savedThemes, undefined);
});

test('legacy v1/v2.0/v2.1 configs migrate cleanly to v3.0 solid presets', () => {
  assert.equal(normalizeThemeConfig({ preset: 'crystal-glass', surface: 'liquid' }).preset, 'nordic-paper');
  assert.equal(normalizeThemeConfig({ preset: 'obsidian-prism' }).preset, 'slate-midnight');
  assert.equal(normalizeThemeConfig({ preset: 'tokyo-night' }).preset, 'tokyo-indigo');
  assert.equal(normalizeThemeConfig({ preset: 'velvet-mocha' }).preset, 'forest-velvet');
  assert.equal(normalizeThemeConfig({ preset: 'blossom-ivory' }).preset, 'apricot-cream');
  assert.equal(normalizeThemeConfig({ preset: 'native-optical' }).preset, 'nordic-paper');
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

test('isPluginEnabledInHostConfig returns false on disable, key deletion, or removed plugin dir', () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-v3-en-'));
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

test('buildThemeBundle emits zero backdrop-filter, preserves semantic green inline code, sidebar accents, and vector patterns', () => {
  const cfg = normalizeThemeConfig({
    preset: 'nordic-paper',
    canvasPattern: 'dots',
    decorPack: 'geometric',
    sidebarAccents: true,
    uiFont: 'Microsoft YaHei UI',
    monoFont: 'JetBrains Mono',
  });
  const bundle = buildThemeBundle(cfg);
  const css = bundle.variants.light.css;

  assert.equal(css.includes('backdrop-filter'), false, 'v3.0 must contain zero backdrop-filter blur');
  assert.ok(css.includes('--code-foreground: #137333 !important;'));
  assert.ok(css.includes('color: var(--syntax-default-fg);'));
  assert.ok(css.includes('color: var(--code-foreground);'));
  assert.ok(css.includes('[data-testid="pinned-section-header"]'));
  assert.ok(css.includes('[data-testid="project-header"]'));
  assert.ok(css.includes('[data-testid="overview-panel-row-review"]'));
  assert.ok(css.includes('data:image/svg+xml;utf8,'));
  assert.ok(bundle.variants.light.decor?.cornerArtUri?.startsWith('data:image/svg+xml;utf8,'));
  assert.equal(css.includes('.katex *'), false);
  assert.ok(css.includes('.codicon'));

  const plainBundle = buildThemeBundle(normalizeThemeConfig({
    preset: 'nordic-paper',
    canvasPattern: 'none',
    decorPack: 'none',
    sidebarAccents: false,
  }));
  assert.equal(plainBundle.variants.light.decor, null);
  assert.equal(plainBundle.variants.light.css.includes('[data-testid="pinned-section-header"]'), false);
});

test('buildApplyExpression prevents FOUC at document_start, mounts vector decor, follows matchMedia, and restores on pause/remove', () => {
  const cfg = normalizeThemeConfig({ preset: 'nordic-paper', themeMode: 'system', decorPack: 'geometric' });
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
  vm.runInContext(buildApplyExpression(bundle), ctx);
  const styleAtStart = doc.getElementById(STYLE_ELEMENT_ID);
  assert.ok(styleAtStart, 'Style element must mount immediately at document_start');
  assert.ok(styleAtStart.textContent.includes('color-scheme: light'));

  doc.body = bodyEl;
  listeners.get('DOMContentLoaded')?.();
  assert.ok(doc.getElementById(DECOR_ELEMENT_ID), 'Decor vector element must mount once body is ready');
  assert.equal(docEl.dataset.agyPureThemeHash, bundle.hash);
  assert.equal(titleBarCalls.length, 1);

  isDarkMedia = true;
  mediaChangeFn({ matches: true });
  assert.ok(doc.getElementById(STYLE_ELEMENT_ID).textContent.includes('color-scheme: dark'));
  assert.equal(docEl.getAttribute('data-agy-pure-theme'), 'dark');

  const pausedBundle = buildThemeBundle(normalizeThemeConfig({ preset: 'nordic-paper', paused: true }));
  vm.runInContext(buildApplyExpression(pausedBundle), ctx);
  assert.equal(doc.getElementById(STYLE_ELEMENT_ID)?.isConnected ?? false, false);
  assert.equal(doc.getElementById(DECOR_ELEMENT_ID)?.isConnected ?? false, false);

  vm.runInContext(REMOVE_EXPRESSION, ctx);
  assert.equal(mediaChangeFn, null);
  assert.equal(docEl.dataset.agyPureThemeHash, undefined);
});
