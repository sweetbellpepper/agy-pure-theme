import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  DEFAULT_CONFIG,
  isPluginEnabledInHostConfig,
  loadCustomCss,
  loadThemeConfig,
  MAX_CUSTOM_CSS_BYTES,
  normalizeThemeConfig,
  resolvePaths,
  resolveWallpaperDataUri,
  sanitizeCustomCss,
  sanitizeFontFamily,
} from '../src/config.mjs';
import {
  buildApplyExpression,
  buildThemeBundle,
  REMOVE_EXPRESSION,
} from '../src/theme-css.mjs';

test('normalizeThemeConfig defaults to liquid-light and clamps out-of-range numbers', () => {
  const def = normalizeThemeConfig({});
  assert.equal(def.preset, 'liquid-light');
  assert.equal(def.themeMode, 'light');
  assert.equal(def.material, 'liquid');
  assert.equal(def.wallpaper, 'builtin');

  const clamped = normalizeThemeConfig({
    preset: 'unknown-preset',
    themeMode: 'invalid',
    material: 'invalid',
    glassStrength: 99,
    wallpaperBlur: -5,
    wallpaperScrim: 3.5,
    wallpaperOpacity: 0,
  });
  assert.equal(clamped.preset, DEFAULT_CONFIG.preset);
  assert.equal(clamped.themeMode, 'light');
  assert.equal(clamped.material, 'liquid');
  assert.equal(clamped.glassStrength, 1.0);
  assert.equal(clamped.wallpaperBlur, 0);
  assert.equal(clamped.wallpaperScrim, 0.9);
  assert.equal(clamped.wallpaperOpacity, 0.1);
});

test('sanitizeFontFamily and sanitizeCustomCss strip injection and external network references', () => {
  const dirtyFont = 'Inter"; } body { background: url(https://evil.example/x); /*';
  const cleanFont = sanitizeFontFamily(dirtyFont);
  assert.equal(cleanFont.includes(';'), false);
  assert.equal(cleanFont.includes('{'), false);
  assert.equal(cleanFont.includes('/*'), false);
  assert.equal(cleanFont.includes('"'), false);

  const dirtyCss = [
    '@import url("https://fonts.googleapis.com/css2?family=Inter");',
    'body { background: url(https://evil.example/a.png); color: #111; }',
  ].join('\n');
  const cleanCss = sanitizeCustomCss(dirtyCss);
  assert.equal(cleanCss.includes('https://'), false);
  assert.equal(cleanCss.includes('color: #111;'), true);

  const oversized = 'a'.repeat(MAX_CUSTOM_CSS_BYTES + 200);
  assert.equal(Buffer.byteLength(sanitizeCustomCss(oversized), 'utf8'), MAX_CUSTOM_CSS_BYTES);
});

test('resolveWallpaperDataUri supports builtin SVGs, minimal no-wallpaper presets, and local PNGs', () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-wp-'));
  try {
    const paths = resolvePaths({
      home: tempRoot,
      env: {
        AGY_PURE_GEMINI_CONFIG_DIR: join(tempRoot, 'gemini-config'),
        AGY_PURE_THEME_DIR: join(tempRoot, 'theme-dir'),
      },
    });
    mkdirSync(paths.wallpapersDir, { recursive: true });

    const lightCfg = normalizeThemeConfig({ preset: 'liquid-light' });
    const lightUri = resolveWallpaperDataUri(lightCfg, paths, false);
    assert.ok(lightUri.startsWith('data:image/svg+xml;charset=utf-8,'));

    const minCfg = normalizeThemeConfig({ preset: 'porcelain-minimal' });
    assert.equal(resolveWallpaperDataUri(minCfg, paths, false), '');

    const pngPath = join(paths.wallpapersDir, 'bg.png');
    writeFileSync(pngPath, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const customCfg = normalizeThemeConfig({ wallpaper: 'custom', wallpaperPath: 'bg.png' });
    const customUri = resolveWallpaperDataUri(customCfg, paths, false);
    assert.ok(customUri.startsWith('data:image/png;base64,'));

    // Disallowed extension (.svg or .exe) falls back safely
    const badPath = join(paths.wallpapersDir, 'evil.svg');
    writeFileSync(badPath, '<svg><script>alert(1)</script></svg>');
    const badCfg = normalizeThemeConfig({ wallpaper: 'custom', wallpaperPath: 'evil.svg' });
    const badUri = resolveWallpaperDataUri(badCfg, paths, false);
    assert.equal(badUri.includes('alert(1)'), false);
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('loadThemeConfig, loadCustomCss, and isPluginEnabledInHostConfig read local config safely', () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-cfg-'));
  try {
    const paths = resolvePaths({
      home: tempRoot,
      env: {
        AGY_PURE_GEMINI_CONFIG_DIR: join(tempRoot, 'gemini-config'),
        AGY_PURE_THEME_DIR: join(tempRoot, 'theme-dir'),
      },
    });
    mkdirSync(paths.geminiConfigDir, { recursive: true });
    mkdirSync(paths.userThemeDir, { recursive: true });

    writeFileSync(paths.userConfigFile, '\uFEFF{"preset":"liquid-dark","uiFont":"Segoe UI"}', 'utf8');
    writeFileSync(paths.customCssFile, '.custom-rule { opacity: 0.9; }', 'utf8');

    const cfg = loadThemeConfig(paths);
    assert.equal(cfg.preset, 'liquid-dark');
    assert.equal(cfg.themeMode, 'dark');
    assert.equal(cfg.uiFont, 'Segoe UI');
    assert.ok(loadCustomCss(paths).includes('.custom-rule'));

    assert.equal(isPluginEnabledInHostConfig(paths.hostConfigFile), true);
    writeFileSync(paths.hostConfigFile, JSON.stringify({ plugins: { 'agy-pure-theme': { enabled: false } } }));
    assert.equal(isPluginEnabledInHostConfig(paths.hostConfigFile), false);

    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { 'agy-pure-theme': { enabled: true } },
      sidecars: { 'agy-pure-theme/theme_daemon': { enabled: false } },
    }));
    assert.equal(isPluginEnabledInHostConfig(paths.hostConfigFile), false);

    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { 'agy-pure-theme': { enabled: true } },
      sidecars: { 'agy-pure-theme/theme_daemon': { enabled: true } },
    }));
    assert.equal(isPluginEnabledInHostConfig(paths.hostConfigFile), true);
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('buildThemeBundle produces valid CSS, preserves icon fonts, and builds valid JS expressions', () => {
  const cfg = normalizeThemeConfig({ preset: 'liquid-light', uiFont: 'Microsoft YaHei', monoFont: 'Cascadia Mono' });
  const b1 = buildThemeBundle(cfg, { customCss: '.x{color:red}', wallpaperDataUri: 'data:image/svg+xml;charset=utf-8,abc' });
  const b2 = buildThemeBundle(cfg, { customCss: '.x{color:red}', wallpaperDataUri: 'data:image/svg+xml;charset=utf-8,abc' });
  const b3 = buildThemeBundle(normalizeThemeConfig({ preset: 'liquid-dark' }), { wallpaperDataUri: 'data:image/svg+xml;charset=utf-8,abc' });

  assert.equal(b1.hash, b2.hash);
  assert.notEqual(b1.hash, b3.hash);
  assert.equal(b1.dark, false);
  assert.equal(b3.dark, true);
  assert.ok(b1.css.includes('.codicon { font-family: codicon !important; }'));
  assert.ok(b1.css.includes('"Microsoft YaHei"'));
  assert.ok(b1.css.includes('"Cascadia Mono"'));
  assert.ok(b1.css.includes('.x{color:red}'));

  const applyExpr = buildApplyExpression(b1);
  assert.doesNotThrow(() => new Function(`return (${applyExpr});`));
  assert.doesNotThrow(() => new Function(`return (${REMOVE_EXPRESSION});`));
});
