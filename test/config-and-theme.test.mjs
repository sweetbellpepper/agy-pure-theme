import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { existsSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  CANVAS_PATTERN_ORDER,
  clearWallpaperCache,
  DECOR_PACK_ORDER,
  DEFAULT_PRESET_ID,
  deleteUserCustomTheme,
  deleteWallpaper,
  getDecorCatalog,
  getPatternCatalog,
  getPresetCatalog,
  GLASS_PANEL_OPACITY_KEYS,
  isPluginEnabledInHostConfig,
  listWallpapers,
  MAX_CUSTOM_CSS_BYTES,
  normalizeThemeConfig,
  patchRawConfig,
  PRESET_ORDER,
  QUICK_ACCENTS,
  resolveConfinedWallpaperPath,
  resolvePaths,
  resolveWallpaperDataUri,
  sanitizeCustomCss,
  sanitizeFontFamily,
  saveUploadedWallpaper,
  saveUserCustomTheme,
  THEME_PRESETS,
} from '../src/config.mjs';
import {
  buildComposerBadgeDataUri,
  buildCornerArtDataUri,
  buildDividerOrnamentDataUri,
  buildHeadingMarkDataUri,
  buildSidebarDecorDataUri,
  contrastRatio,
  hexToRgb,
  resolveEffectiveTokens,
} from '../src/palettes.mjs';
import {
  buildApplyExpression,
  buildThemeBundle,
  DECOR_ELEMENT_ID,
  REMOVE_EXPRESSION,
  resolveDrawerGlassVariants,
  STYLE_ELEMENT_ID,
  WALLPAPER_ELEMENT_ID,
} from '../src/theme-css.mjs';

const VALID_PNG_1X1_DATA_URI =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

function assertAllPanelsSoftLightGlass(css, label = 'theme', { expectBlur = false } = {}) {
  const ruleRegex = /([^{}]+)\{([^{}]+)\}/g;
  const activeBlurSelectors = [];
  for (const match of css.matchAll(ruleRegex)) {
    const selector = match[1].trim();
    const body = match[2];
    if (!/backdrop-filter\s*:\s*blur\(/i.test(body)) continue;
    activeBlurSelectors.push(selector);
    assert.equal(body.includes('1.5px'), false, `${label}: soft-light glass must use crisp uniform 1px border, not uneven 1.5px`);
  }
  if (!expectBlur) {
    assert.equal(activeBlurSelectors.length, 0, `${label}: at default glassBlur=0 ZERO panels (including floating overlays) may inject hidden backdrop-filter blur, found: ${activeBlurSelectors.join(', ')}`);
    assert.ok(css.includes('[class*="backdrop-blur"]'), `${label}: at default glassBlur=0 must neutralize native Antigravity Tailwind backdrop-blur-* utilities`);
  } else {
    assert.ok(activeBlurSelectors.length >= 11, `${label}: expected all panel glass rules to carry synchronized blur when glassBlur>0, got ${activeBlurSelectors.length}`);
  }

  const extractGlassBody = needle => {
    for (const m of css.matchAll(ruleRegex)) {
      if (m[1].includes(needle) && m[2].includes('backdrop-filter:') && m[2].includes('background-color:')) {
        return m[2];
      }
    }
    return '';
  };
  const pickProp = (body, prop) => body.match(new RegExp(`(?:^|\\n)\\s*${prop}:\\s*([^\\n]+);`, 'm'))?.[1]?.trim() || '';

  const bbBody = extractGlassBody('[data-testid="user-message-bubble"]');
  const sbBody = extractGlassBody('[data-testid="sidebar-split"] > aside');
  const cpBody = extractGlassBody('.surface-composer-card');
  const titleBody = extractGlassBody('header[data-testid="title-menu-bar"]');
  const toolbarBody = extractGlassBody('[data-testid="pane-titlebar-toolbar"]');
  const rightBody = extractGlassBody('[data-testid="overview-panel-host-sibling"]');
  const termBody = extractGlassBody('[data-testid="bottom-terminal-panel"]');
  const cardBody = extractGlassBody('[data-testid="artifact-card"]');
  const overlayBody = extractGlassBody('html[data-agy-pure-theme] .agy-overlay');
  const codeBody = extractGlassBody('[data-testid="planner-response-text"] pre');
  const tableBody = extractGlassBody('[data-testid="planner-response-text"] .agy-md-table');
  const quoteBody = extractGlassBody('[data-testid="planner-response-text"] blockquote');
  const alertBody = extractGlassBody('[data-testid="planner-response-text"] .markdown-alert');

  const expectedBackdrop = pickProp(bbBody, 'backdrop-filter');
  const expectedShellBg = pickProp(bbBody, 'background-color');
  assert.ok(bbBody, `${label}: missing user message bubble glass rule`);

  // Every workspace chrome panel (sidebar, composer, topbar, pane toolbar, right overview/aux panel, terminal)
  // must match the user message bubble's EXACT backdrop-filter & 135deg soft-light sheen (with themes defining
  // a bespoke chromeGlassBg — warm-manuscript:light, stellar-cosmos:light, graphite-ink:light — matching exact alpha).
  const hasBespokeChromeBg =
    label === 'warm-manuscript:light'
    || label === 'stellar-cosmos:light'
    || label === 'graphite-ink:light';
  const pickAlpha = bg => {
    const m = /,\s*([0-9.]+)\)\s*!important/.exec(String(bg || ''));
    return m ? m[1] : '';
  };
  const expectedAlpha = pickAlpha(expectedShellBg);
  for (const [name, body] of [
    ['sidebar', sbBody],
    ['composer', cpBody],
    ['titlebar', titleBody],
    ['toolbar', toolbarBody],
    ['right-overview-panel', rightBody],
    ['bottom-terminal-panel', termBody],
  ]) {
    assert.ok(body, `${label}: missing ${name} soft-light glass rule`);
    assert.equal(pickProp(body, 'backdrop-filter'), expectedBackdrop, `${label}: ${name} backdrop-filter must match bubble 1:1`);
    if (!hasBespokeChromeBg) {
      assert.equal(pickProp(body, 'background-color'), expectedShellBg, `${label}: ${name} default glass bg must match bubble 1:1`);
    } else {
      assert.equal(pickAlpha(pickProp(body, 'background-color')), expectedAlpha, `${label}: ${name} default glass alpha must match bubble 1:1`);
    }
    assert.ok(pickProp(body, 'background-image').includes('linear-gradient(135deg,'), `${label}: ${name} must carry 135deg 2.5D soft-light sheen`);
    assert.equal(body.includes('1.5px'), false, `${label}: ${name} must never use uneven 1.5px border`);
  }

  // Floating overlays share exact backdrop-filter & sheen (zero hidden blur), with opaque 100% default opacity
  assert.ok(overlayBody, `${label}: missing floating-overlays soft-light glass rule`);
  assert.equal(pickProp(overlayBody, 'backdrop-filter'), expectedBackdrop, `${label}: floating-overlays backdrop-filter must match bubble 1:1`);
  assert.ok(pickProp(overlayBody, 'background-image').includes('linear-gradient(135deg,'), `${label}: floating-overlays must carry 135deg soft-light sheen`);
  assert.equal(overlayBody.includes('1.5px'), false, `${label}: floating-overlays must never use uneven 1.5px border`);

  // Assistant cards, code blocks, tables, blockquotes & alerts must also share exact backdrop-filter & 135deg sheen
  // while keeping luminance-matched tonal separation from user bubble
  for (const [name, body] of [
    ['assistant-cards', cardBody],
    ['code-blocks', codeBody],
    ['markdown-tables', tableBody],
    ['blockquotes', quoteBody],
    ['alerts', alertBody],
  ]) {
    assert.ok(body, `${label}: missing ${name} soft-light glass rule`);
    assert.equal(pickProp(body, 'backdrop-filter'), expectedBackdrop, `${label}: ${name} backdrop-filter must match bubble 1:1`);
    assert.ok(pickProp(body, 'background-image').includes('linear-gradient(135deg,'), `${label}: ${name} must carry 135deg soft-light sheen`);
    assert.equal(body.includes('1.5px'), false, `${label}: ${name} must never use uneven 1.5px border`);
  }
  assert.notEqual(pickProp(cardBody, 'background-color'), expectedShellBg, `${label}: assistant cards must retain distinct glass tint from user bubble`);
  assert.notEqual(pickProp(codeBody, 'background-color'), expectedShellBg, `${label}: code blocks must retain distinct glass tint from user bubble`);

  if (!expectBlur) {
    assert.equal(expectedBackdrop, 'none !important', `${label}: default glassBlur=0 must explicitly set backdrop-filter: none !important`);
  } else {
    assert.ok(css.includes('[data-testid="autoscroll-viewport"]'), `${label}: glassBlur>0 must clear autoscroll-viewport mask-image Backdrop Root`);
  }

  // Verify real Antigravity nested wrappers & bottom scroll-fade band are explicitly cleared against double-stacking
  assert.ok(css.includes('[data-testid="sidebar-split"] > :is(aside, div:first-child) *'));
  assert.ok(css.includes('#antigravity\\.agentSidePanelInputBox'));
  assert.ok(css.includes('.surface-composer-card div.relative.w-full:not([data-testid])'));
  assert.ok(css.includes('.absolute.bottom-0.z-10.pointer-events-none'));
  assert.ok(css.includes('.agy-overlay [data-testid="model-selector-panel"]'));
  assert.ok(css.includes(':is([data-testid="overview-panel-host-sibling"], [data-side-panel-body], .animate-overview-panel, .aux-drawer-popup, .pdf-sidebar) *'));
  assert.ok(css.includes('.shrink-0.flex.bg-sidebar:has([data-testid="title-menu-bar"])'));
}

test('v3.5 ships 6 classic + 4 Four Seasons + dual-mode Warm Manuscript & Stellar Cosmos themes (zero dark blue), HyperOS 4 soft-light glass on bubble/composer, semantic green inline code, and reading-friendly canvases', () => {
  assert.equal(DEFAULT_PRESET_ID, 'sky-breeze');
  assert.equal(PRESET_ORDER.length, 12);
  assert.deepEqual([...CANVAS_PATTERN_ORDER], [
    'none',
    'paper-grain',
    'notebook-lines',
    'soft-grid',
    'linen-weave',
    'margin-folio',
  ]);
  assert.equal(DECOR_PACK_ORDER.length, 11);

  const seasonalIds = ['spring-sakura', 'summer-breeze', 'autumn-maple', 'winter-frost'];
  const canvases = new Set();
  for (const id of PRESET_ORDER) {
    const p = THEME_PRESETS[id];
    assert.ok(p, `Missing preset ${id}`);
    canvases.add(p.swatches.canvas.toLowerCase());
    assert.ok(p.tokens.codeForeground, `${id} must define semantic green --code-foreground`);
    assert.ok(p.tokens.sidebarPalette.projects.length === 5, `${id} must define 5 sidebar project colors`);
    assert.ok(contrastRatio(p.tokens.foreground, p.tokens.canvas) >= 7.0, `${id} foreground contrast too low`);
    assert.ok(contrastRatio(p.tokens.codeForeground, p.tokens.canvas) >= 4.5, `${id} inline code contrast too low`);

    // Verify strong user bubble vs assistant card/code/table separation across every preset variant
    const variantsToCheck = [
      { label: id, tk: p.tokens, dark: p.themeMode === 'dark' },
      ...(p.darkTokens ? [{ label: `${id}:dark`, tk: p.darkTokens, dark: true }] : []),
      ...(p.lightTokens ? [{ label: `${id}:light`, tk: p.lightTokens, dark: false }] : []),
    ];
    for (const v of variantsToCheck) {
      assert.ok(contrastRatio(v.tk.foreground, v.tk.bubbleBg) >= 7.0, `${v.label} bubble ink contrast too low`);
      assert.ok(v.tk.bubbleAccent, `${v.label} must define bubbleAccent`);
      assert.equal(v.tk.bubbleBgTop, undefined, `${v.label} dead token bubbleBgTop must be pruned`);
      assert.equal(v.tk.shadowResting, undefined, `${v.label} dead token shadowResting must be pruned`);
      const rgbDist = (a, b) => {
        const ra = hexToRgb(a);
        const rb = hexToRgb(b);
        return Math.hypot(ra.r - rb.r, ra.g - rb.g, ra.b - rb.b);
      };
      assert.ok(rgbDist(v.tk.bubbleBg, v.tk.cardBg) >= 20, `${v.label} bubbleBg too close to cardBg`);
      assert.ok(rgbDist(v.tk.bubbleBg, v.tk.codeBg) >= 24, `${v.label} bubbleBg too close to codeBg`);
      if (v.dark) {
        const bb = hexToRgb(v.tk.bubbleBg);
        assert.ok(!(bb.b > bb.g && bb.b - bb.r > 12), `${v.label} dark bubbleBg must not be dark blue (${v.tk.bubbleBg})`);
      }
    }
  }
  assert.equal(canvases.size, 12, 'All 12 presets must have distinct canvas colors');
  assert.equal(THEME_PRESETS['graphite-ink'].tokens.canvas, '#1A1A1D', 'Dark preset must be pure neutral graphite, not dark blue');

  // Verify Stellar Cosmos dual-mode (Pure Obsidian Night + Starlight Pearl Daylight, zero dark blue)
  const stellar = THEME_PRESETS['stellar-cosmos'];
  assert.equal(stellar.group, 'special');
  assert.equal(stellar.themeMode, 'dark');
  assert.equal(stellar.tokens.canvas, '#131316', 'Stellar dark canvas must be pure neutral obsidian, zero dark blue');
  assert.ok(stellar.lightTokens, 'Stellar Cosmos must provide built-in lightTokens for daylight mode');
  assert.ok(contrastRatio(stellar.lightTokens.foreground, stellar.lightTokens.canvas) >= 7.0);
  assert.ok(contrastRatio(stellar.lightTokens.codeForeground, stellar.lightTokens.canvas) >= 4.5);
  assert.ok(buildCornerArtDataUri('stellar-astrolabe', { dark: true }).startsWith('data:image/svg+xml;utf8,'));
  assert.ok(buildComposerBadgeDataUri('stellar-astrolabe', { dark: true }).startsWith('data:image/svg+xml;utf8,'));
  assert.ok(buildSidebarDecorDataUri('stellar-astrolabe', { dark: true }).startsWith('data:image/svg+xml;utf8,'));
  assert.ok(buildDividerOrnamentDataUri('stellar-astrolabe', { dark: true }).startsWith('data:image/svg+xml;utf8,'));
  const stellarBundle = buildThemeBundle(normalizeThemeConfig({ preset: 'stellar-cosmos' }));
  assert.equal(stellarBundle.variants.dark.presetId, 'stellar-cosmos');
  assert.equal(stellarBundle.variants.light.presetId, 'stellar-cosmos', 'Switching Stellar Cosmos to light mode must keep its built-in daylight stellar palette');
  assert.equal(stellarBundle.variants.dark.effectivePalette.canvas, '#131316');
  assert.equal(stellarBundle.variants.light.effectivePalette.canvas, '#F6F5F1');
  assertAllPanelsSoftLightGlass(stellarBundle.variants.dark.css, 'stellar-cosmos:dark');
  assertAllPanelsSoftLightGlass(stellarBundle.variants.light.css, 'stellar-cosmos:light');

  // Verify Graphite Ink & Stellar Cosmos have ZERO blue dominance in both Dark and Light modes
  for (const id of ['graphite-ink', 'stellar-cosmos']) {
    const p = THEME_PRESETS[id];
    for (const dark of [true, false]) {
      const tk = resolveEffectiveTokens(p, null, dark).tokens;
      for (const field of ['canvas', 'sidebar', 'bubbleBg', 'primary', 'bubbleAccent']) {
        const rgb = hexToRgb(tk[field]);
        assert.ok(rgb && rgb.b - Math.max(rgb.r, rgb.g) <= 10, `${id} (${dark ? 'dark' : 'light'}) ${field}=${tk[field]} must NOT be blue`);
      }
    }
  }

  // Verify Warm Manuscript dual-mode theme (Warm Ivory Daylight + Candlelight Night, zero dark blue)
  const manuscript = THEME_PRESETS['warm-manuscript'];
  assert.equal(manuscript.group, 'special');
  assert.equal(manuscript.themeMode, 'light');
  assert.equal(manuscript.decorPack, 'ink-quill');
  assert.ok(manuscript.darkTokens, 'Warm Manuscript must provide built-in darkTokens for candlelight mode');
  assert.ok(contrastRatio(manuscript.darkTokens.foreground, manuscript.darkTokens.canvas) >= 7.0);
  assert.ok(contrastRatio(manuscript.darkTokens.codeForeground, manuscript.darkTokens.canvas) >= 4.5);
  for (const tk of [manuscript.tokens, manuscript.darkTokens]) {
    const rgb = parseInt(tk.canvas.slice(1), 16);
    const r = (rgb >> 16) & 255;
    const b = rgb & 255;
    assert.ok(r >= b, 'Warm Manuscript canvases must be warm-neutral, never blue-tinted');
  }
  for (const dark of [false, true]) {
    assert.ok(buildCornerArtDataUri('ink-quill', { dark }).startsWith('data:image/svg+xml;utf8,'));
    assert.ok(buildComposerBadgeDataUri('ink-quill', { dark }).startsWith('data:image/svg+xml;utf8,'));
    assert.ok(buildSidebarDecorDataUri('ink-quill', { dark }).startsWith('data:image/svg+xml;utf8,'));
    assert.ok(buildDividerOrnamentDataUri('ink-quill', { dark }).startsWith('data:image/svg+xml;utf8,'));
  }
  assert.ok(buildHeadingMarkDataUri('ink-quill').startsWith('data:image/svg+xml;utf8,'));
  assert.equal(buildHeadingMarkDataUri('botanical'), '');
  const manuscriptBundle = buildThemeBundle(normalizeThemeConfig({ preset: 'warm-manuscript' }));
  assert.equal(manuscriptBundle.variants.light.presetId, 'warm-manuscript');
  assert.equal(manuscriptBundle.variants.dark.presetId, 'warm-manuscript', 'Switching Warm Manuscript to dark mode must keep its built-in candlelight palette');
  assert.equal(manuscriptBundle.variants.light.effectivePalette.canvas, '#FAF9F5');
  assert.equal(manuscriptBundle.variants.dark.effectivePalette.canvas, '#1E1D1A');
  for (const v of [manuscriptBundle.variants.light, manuscriptBundle.variants.dark]) {
    assertAllPanelsSoftLightGlass(v.css, `warm-manuscript:${v.dark ? 'dark' : 'light'}`);
    assert.ok(v.css.includes('li::marker'));
    assert.ok(v.css.includes('text-decoration-color'));
    assert.ok(v.css.includes('.surface-composer-card::after'));
    assert.equal(v.css.includes('border: 1.5px solid'), false);
    assert.equal(v.css.includes('inset 0 2px 0'), false);
  }

  for (const id of seasonalIds) {
    const p = THEME_PRESETS[id];
    assert.equal(p.group, 'season', `${id} must belong to season group`);
    assert.ok(p.seasonTag, `${id} must define seasonTag`);
    assert.equal(p.themeMode, 'light', `${id} must be crisp airy light mode (zero dark blue)`);
    assert.ok(buildCornerArtDataUri(p.decorPack).startsWith('data:image/svg+xml;utf8,'));
    assert.ok(buildComposerBadgeDataUri(p.decorPack).startsWith('data:image/svg+xml;utf8,'));
    assert.ok(buildSidebarDecorDataUri(p.decorPack).startsWith('data:image/svg+xml;utf8,'));
    assert.ok(buildDividerOrnamentDataUri(p.decorPack).startsWith('data:image/svg+xml;utf8,'));
    const bundle = buildThemeBundle(normalizeThemeConfig({ preset: id }));
    assertAllPanelsSoftLightGlass(bundle.variants.light.css, id);
    assert.ok(bundle.variants.light.css.includes('.surface-composer-card::after'));
  }

  const def = normalizeThemeConfig({});
  assert.equal(def.preset, 'sky-breeze');
  assert.equal(def.themeMode, 'light');
  assert.equal(def.glassResponseEnabled, false);
  assert.equal(def.uiLanguage, 'zh');
  assert.equal(def.sidebarAccents, true);
  assert.equal(def.canvasPattern, 'paper-grain');
  assert.equal(def.decorPack, 'botanical');
  assert.equal(def.wallpaper, 'none');
  assert.deepEqual(def.customColors, {});

  // Verify glassResponseEnabled persists across preset switches and omits default false in minimal raw config
  const respOnRaw = patchRawConfig({ preset: 'sky-breeze', themeMode: 'light' }, { glassResponseEnabled: true });
  assert.equal(respOnRaw.glassResponseEnabled, true);
  const switchedKeepResp = patchRawConfig(respOnRaw, { preset: 'autumn-maple' });
  assert.equal(switchedKeepResp.glassResponseEnabled, true, 'glassResponseEnabled must persist across preset switches');
  const respOffRaw = patchRawConfig(respOnRaw, { glassResponseEnabled: false });
  assert.equal(respOffRaw.glassResponseEnabled, undefined, 'default glassResponseEnabled=false must be omitted from minimal raw config');

  // Verify bilingual English metadata is complete across all presets, patterns, decor packs, and quick accents
  for (const p of getPresetCatalog()) {
    assert.ok(p.name && p.taglineEn, `Preset ${p.id} must have English name and taglineEn`);
    if (p.group === 'season') assert.ok(p.seasonTagEn, `Season preset ${p.id} must have seasonTagEn`);
    if (p.group === 'special') assert.ok(p.badgeTagEn, `Special preset ${p.id} must have badgeTagEn`);
  }
  for (const pat of getPatternCatalog()) {
    assert.ok(pat.labelEn && pat.descEn, `Pattern ${pat.id} must have labelEn and descEn`);
  }
  for (const dec of getDecorCatalog()) {
    assert.ok(dec.labelEn && dec.descEn, `Decor ${dec.id} must have labelEn and descEn`);
  }
  for (const acc of QUICK_ACCENTS) {
    assert.ok(acc.labelEn, `Quick accent ${acc.id} must have labelEn`);
  }
});

test('custom color engine auto-derives WCAG-safe contrast, dark/light polarity, and preserves wallpaper across preset switches', () => {
  const derived = resolveEffectiveTokens(THEME_PRESETS['sky-breeze'], {
    canvas: '#161618',
    accent: '#38BDF8',
  });
  assert.equal(derived.dark, true);
  assert.equal(derived.tokens.canvas, '#161618');
  assert.equal(derived.tokens.primary, '#38BDF8');
  assert.ok(contrastRatio(derived.tokens.foreground, derived.tokens.canvas) >= 7.0);
  assert.ok(contrastRatio(derived.tokens.codeForeground, derived.tokens.canvas) >= 4.5);

  let raw = patchRawConfig({}, {
    preset: 'graphite-ink',
    customColors: { accent: '#7DD3FC', sidebar: '#101012' },
    canvasPattern: 'notebook-lines',
    decorPack: 'constellation',
    wallpaper: 'custom',
    wallpaperPath: 'sky.png',
    glassTitlebarOpacity: 0.16,
    glassToolbarOpacity: 0.20,
    glassSidebarOpacity: 0.24,
    glassRightPanelOpacity: 0.28,
    glassTerminalOpacity: 0.32,
    glassBubbleOpacity: 0.44,
    glassComposerOpacity: 0.60,
    glassCardsOpacity: 0.36,
    glassCodeOpacity: 0.48,
    glassOverlayOpacity: 0.66,
    glassDrawerOpacity: 0.72,
  });
  assert.equal(GLASS_PANEL_OPACITY_KEYS.length, 11);
  assert.equal(raw.customColors.accent, '#7DD3FC');
  assert.equal(raw.wallpaper, 'custom');
  assert.equal(raw.glassTitlebarOpacity, 0.16);
  assert.equal(raw.glassToolbarOpacity, 0.20);
  assert.equal(raw.glassSidebarOpacity, 0.24);
  assert.equal(raw.glassRightPanelOpacity, 0.28);
  assert.equal(raw.glassTerminalOpacity, 0.32);
  assert.equal(raw.glassBubbleOpacity, 0.44);
  assert.equal(raw.glassComposerOpacity, 0.60);
  assert.equal(raw.glassCardsOpacity, 0.36);
  assert.equal(raw.glassCodeOpacity, 0.48);
  assert.equal(raw.glassOverlayOpacity, 0.66);
  assert.equal(raw.glassDrawerOpacity, 0.72);

  const { raw: withSaved, saved } = saveUserCustomTheme(raw, { name: '浅蓝炭黑' });
  assert.equal(saved.name, '浅蓝炭黑');
  assert.equal(saved.wallpaper, 'custom');
  assert.equal(saved.wallpaperPath, 'sky.png');
  assert.equal(saved.glassOpacities.glassSidebarOpacity, 0.24);
  assert.equal(saved.glassOpacities.glassDrawerOpacity, 0.72);
  assert.equal(withSaved.savedThemes.length, 1);

  // Verify A2-fix: customColors.sidebar genuinely tints sidebar soft-light glass in generated CSS
  const customSbBundle = buildThemeBundle(normalizeThemeConfig({
    preset: 'sky-breeze',
    themeMode: 'light',
    customColors: { sidebar: '#123456' },
  }));
  assert.ok(
    customSbBundle.variants.light.css.includes('--sidebar: rgba(18, 52, 86,'),
    'customColors.sidebar must directly drive sidebar soft-light glass tint',
  );

  // Switching presets clears customColors overrides while preserving themeMode, savedThemes, fonts, uiLanguage, wallpaper & all 11 glass opacities
  const switched = patchRawConfig({ ...withSaved, uiFont: 'Inter', uiLanguage: 'en' }, { preset: 'glacier-mist' });
  assert.equal(switched.preset, 'glacier-mist');
  assert.equal(switched.themeMode, 'dark', 'Switching from a dark preset to a light preset must preserve user dark themeMode');
  assert.equal(switched.customColors, undefined);
  assert.equal(switched.uiFont, 'Inter');
  assert.equal(switched.uiLanguage, 'en');
  assert.equal(patchRawConfig(switched, { uiLanguage: 'zh' }).uiLanguage, undefined, 'Default zh uiLanguage should be omitted from minimal config');
  assert.equal(switched.wallpaper, 'custom');
  assert.equal(switched.wallpaperPath, 'sky.png');
  for (const key of GLASS_PANEL_OPACITY_KEYS) {
    assert.equal(switched[key], raw[key], `Preset switch must preserve ${key}`);
  }
  assert.equal(switched.savedThemes.length, 1);

  // Legacy wallpaperSidebarOpacity & legacy glassPanelOpacity migrate smoothly into individual panel keys
  assert.equal(normalizeThemeConfig({ wallpaperSidebarOpacity: 0.34 }).glassSidebarOpacity, 0.34);
  const legacyNorm = normalizeThemeConfig({ glassPanelOpacity: 0.38 });
  assert.equal(legacyNorm.glassTitlebarOpacity, 0.38);
  assert.equal(legacyNorm.glassToolbarOpacity, 0.38);
  assert.equal(legacyNorm.glassRightPanelOpacity, 0.38);
  assert.equal(legacyNorm.glassTerminalOpacity, 0.38);
  assert.equal(legacyNorm.glassCardsOpacity, 0.38);
  assert.equal(legacyNorm.glassCodeOpacity, 0.38);
  assert.equal(legacyNorm.glassOverlayOpacity, 0.38);
  assert.equal(legacyNorm.glassDrawerOpacity, 0.38);
  assert.equal(legacyNorm.glassBubbleOpacity, 0.52);

  // Verify light-mode de-haze perceptual scrim calibration + all 11 independent soft-light glass opacities
  const perPanelConfig = normalizeThemeConfig({
    preset: 'warm-manuscript',
    wallpaper: 'custom',
    wallpaperPath: 'sky.png',
    wallpaperScrim: 0.70,
    glassTitlebarOpacity: 0.16,
    glassToolbarOpacity: 0.22,
    glassSidebarOpacity: 0.28,
    glassRightPanelOpacity: 0.34,
    glassTerminalOpacity: 0.40,
    glassBubbleOpacity: 0.46,
    glassComposerOpacity: 0.62,
    glassCardsOpacity: 0.38,
    glassCodeOpacity: 0.54,
    glassOverlayOpacity: 0.68,
    glassDrawerOpacity: 0.74,
  });
  const wpBundle = buildThemeBundle(perPanelConfig, { wallpaperDataUri: VALID_PNG_1X1_DATA_URI });
  assert.equal(wpBundle.wallpaperDataUri, VALID_PNG_1X1_DATA_URI, 'Wallpaper dataUri must be stored once at bundle top level');
  assert.ok(wpBundle.wallpaperHash && wpBundle.wallpaperHash.length === 16, 'Bundle must compute wallpaperHash');
  assert.equal(wpBundle.variants.dark.wallpaper.dataUri, undefined, 'Wallpaper dataUri must NOT be duplicated per variant');
  assert.equal(wpBundle.variants.light.wallpaper.dataUri, undefined, 'Wallpaper dataUri must NOT be duplicated per variant');
  assert.equal(wpBundle.variants.dark.wallpaper.effectiveScrim, 0.70);
  assert.ok(
    wpBundle.variants.light.wallpaper.effectiveScrim < wpBundle.variants.dark.wallpaper.effectiveScrim,
    'Light mode must apply perceptual de-haze scrim calibration lower than dark mode',
  );
  assert.ok(wpBundle.variants.light.wallpaper.imageFilter.includes('contrast('));
  assert.ok(wpBundle.variants.light.wallpaper.imageFilter.includes('saturate('));
  assert.equal(wpBundle.variants.dark.wallpaper.imageFilter, '');
  for (const alpha of [0.16, 0.22, 0.28, 0.34, 0.4, 0.46, 0.62, 0.38, 0.54, 0.68]) {
    assert.ok(wpBundle.variants.dark.css.includes(`, ${alpha})`), `Expected independent panel alpha ${alpha} in CSS`);
  }
  const customDrawerGlass = resolveDrawerGlassVariants(perPanelConfig, { hasWallpaper: true });
  assert.ok(customDrawerGlass.dark.bg.includes(', 0.74)'), 'Drawer must obey dedicated glassDrawerOpacity without silent inflation');
  assert.equal(customDrawerGlass.dark.backdrop, 'none', 'Drawer must have zero hidden blur when glassBlur=0');
  const defaultNorm = normalizeThemeConfig({ preset: 'summer-breeze', themeMode: 'dark' });
  assert.equal(defaultNorm.glassOverlayOpacity, 1, 'Overlays default to 100% completely opaque');
  assert.equal(defaultNorm.glassDrawerOpacity, 1, 'Drawer defaults to 100% completely opaque');
  assert.equal(defaultNorm.glassComposerOpacity, 0.52, 'Composer defaults to 52% matching bubble clarity standard');
  assert.equal(defaultNorm.glassBubbleOpacity, 0.52, 'Workspace panels default to 52%');
  const defaultDrawerGlass = resolveDrawerGlassVariants(defaultNorm, { hasWallpaper: true });
  assert.ok(defaultDrawerGlass.dark.bg.includes(', 1)'), 'Default Drawer glass alpha must match 100% opaque default');
  assert.equal(defaultDrawerGlass.dark.backdrop, 'none', 'Default Drawer glass backdrop must be none at 0px blur');

  const zeroAllPatch = {
    preset: 'warm-manuscript',
    wallpaper: 'custom',
    wallpaperPath: 'sky.png',
    wallpaperScrim: 0.65,
  };
  for (const key of GLASS_PANEL_OPACITY_KEYS) zeroAllPatch[key] = 0;
  const zeroGlassBundle = buildThemeBundle(
    normalizeThemeConfig(zeroAllPatch),
    { wallpaperDataUri: VALID_PNG_1X1_DATA_URI },
  );
  assert.ok(zeroGlassBundle.variants.dark.css.includes('--sidebar: transparent !important;'));
  assert.ok(zeroGlassBundle.variants.light.css.includes('--sidebar: transparent !important;'));
  assert.ok(zeroGlassBundle.variants.dark.css.includes('--card: transparent !important;'));
  assert.ok(zeroGlassBundle.variants.dark.css.includes('--glass: transparent !important;'));
  assert.equal(resolveDrawerGlassVariants(normalizeThemeConfig(zeroAllPatch), { hasWallpaper: true }).dark.bg, 'transparent');

  const opaqueAllPatch = {
    preset: 'summer-breeze',
    wallpaper: 'custom',
    wallpaperPath: 'sky.png',
    wallpaperScrim: 1.0,
  };
  for (const key of GLASS_PANEL_OPACITY_KEYS) opaqueAllPatch[key] = 1.0;
  const opaqueNorm = normalizeThemeConfig(opaqueAllPatch);
  assert.equal(opaqueNorm.wallpaperScrim, 1, 'wallpaperScrim must allow 1.0 (100% completely opaque)');
  for (const key of GLASS_PANEL_OPACITY_KEYS) {
    assert.equal(opaqueNorm[key], 1, `${key} must allow 1.0 (100% completely opaque)`);
  }
  const opaqueBundle = buildThemeBundle(opaqueNorm, { wallpaperDataUri: VALID_PNG_1X1_DATA_URI });
  for (const modeKey of ['dark', 'light']) {
    const v = opaqueBundle.variants[modeKey];
    assert.equal(v.wallpaper.effectiveScrim, 1, `${modeKey}: scrim=1 must produce effectiveScrim=1 (100% opaque)`);
    assert.equal(v.wallpaper.veil, v.effectivePalette.canvas, `${modeKey}: scrim=1 veil must be solid canvas hex with zero 0.95 top leak`);
    assert.equal(v.wallpaper.imageFilter, '', `${modeKey}: scrim=1 should skip redundant dehaze filter`);
    assert.ok(v.css.includes(', 1) !important;'), `${modeKey}: 100% panel opacity must render solid alpha 1`);
    assert.ok(v.css.includes('--popover: rgba(') && v.css.includes(', 1) !important;'), `${modeKey}: --popover must reflect 100% solid overlay opacity`);
    assert.ok(v.css.includes('--color-popover: rgba('), `${modeKey}: Tailwind v4 --color-popover token must be set`);
    assert.ok(v.css.includes('--vscode-editorWidget-background: rgba('), `${modeKey}: VS Code widget token must be set`);
    assert.ok(v.css.includes('--vscode-editorSuggestWidget-background: rgba('), `${modeKey}: VS Code suggest widget token must be set`);
    assert.ok(v.css.includes('[role="listbox"]'), `${modeKey}: standalone [role="listbox"] slash/typeahead popup must be styled`);
    assert.ok(v.css.includes('[aria-label="Typeahead menu"]'), `${modeKey}: Lexical Typeahead menu must be styled`);
    assert.ok(v.css.includes('[data-base-ui-portal]'), `${modeKey}: Base UI portal popups must be styled`);
    assert.ok(v.css.includes('[aria-selected="true"]'), `${modeKey}: selected slash-command option row must carry theme highlight`);
    assert.ok(v.css.includes('html[data-agy-highlight-panel="sidebar"]'), `${modeKey}: hover panel highlight CSS must be generated`);
  }
  const opaqueDrawerGlass = resolveDrawerGlassVariants(opaqueNorm, { hasWallpaper: true });
  assert.ok(opaqueDrawerGlass.dark.bg.endsWith(', 1)'), 'Dark Drawer at 100% must be completely opaque (alpha 1)');
  assert.ok(opaqueDrawerGlass.light.bg.endsWith(', 1)'), 'Light Drawer at 100% must be completely opaque (alpha 1)');

  const blurredCfg = normalizeThemeConfig({
    preset: 'summer-breeze',
    themeMode: 'dark',
    wallpaper: 'custom',
    wallpaperPath: 'sky.png',
    glassBlur: 10,
  });
  const blurredGlassBundle = buildThemeBundle(blurredCfg, { wallpaperDataUri: VALID_PNG_1X1_DATA_URI });
  assertAllPanelsSoftLightGlass(blurredGlassBundle.variants.dark.css, 'summer-breeze:blur10', { expectBlur: true });
  assert.ok(resolveDrawerGlassVariants(blurredCfg, { hasWallpaper: true }).dark.backdrop.includes('blur(10px)'));

  const { raw: afterDel, deleted } = deleteUserCustomTheme(switched, saved.id);
  assert.equal(deleted, true);
  assert.equal(afterDel.savedThemes, undefined);
});

test('unknown preset or pattern names fall back safely to v4.0 defaults', () => {
  assert.equal(normalizeThemeConfig({ preset: 'nonexistent-preset' }).preset, 'sky-breeze');
  assert.equal(normalizeThemeConfig({ canvasPattern: 'unknown-pattern' }).canvasPattern, 'paper-grain');
  assert.equal(normalizeThemeConfig({ decorPack: 'unknown-decor' }).decorPack, 'botanical');
});

test('custom local wallpaper upload validates magic bytes, confines paths, resolves data URI, and deletes cleanly', () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-v31-wp-'));
  try {
    clearWallpaperCache();
    const paths = resolvePaths({
      home: tempRoot,
      env: {
        AGY_PURE_GEMINI_CONFIG_DIR: join(tempRoot, 'gemini-config'),
        AGY_PURE_THEME_DIR: join(tempRoot, 'theme-dir'),
      },
    });

    // Reject forged PNG magic bytes
    assert.throws(() => {
      saveUploadedWallpaper(paths, {
        filename: 'fake.png',
        dataUri: `data:image/png;base64,${Buffer.from('not-a-real-png-file').toString('base64')}`,
      });
    });

    // Save real PNG with thumbnail
    const saved = saveUploadedWallpaper(paths, {
      filename: '../../escape/sky blue.png',
      dataUri: VALID_PNG_1X1_DATA_URI,
      thumbDataUri: VALID_PNG_1X1_DATA_URI,
    });
    assert.equal(saved.ok, true);
    assert.equal(saved.filename, 'sky-blue.png');
    const wpList = listWallpapers(paths);
    assert.equal(wpList.length, 1);
    assert.equal(wpList[0].thumb, VALID_PNG_1X1_DATA_URI, 'Uploaded wallpaper thumbnail must be returned by listWallpapers');

    // Path traversal confinement check
    assert.equal(resolveConfinedWallpaperPath(paths.wallpapersDir, '../config.json'), null);
    assert.ok(resolveConfinedWallpaperPath(paths.wallpapersDir, saved.filename));

    const uri = resolveWallpaperDataUri(
      normalizeThemeConfig({ wallpaper: 'custom', wallpaperPath: saved.filename }),
      paths,
    );
    assert.ok(uri.startsWith('data:image/png;base64,'));

    // Delete cleans file and cache
    const del = deleteWallpaper(paths, saved.filename);
    assert.equal(del.deleted, true);
    assert.equal(existsSync(join(paths.wallpapersDir, saved.filename)), false);
    assert.equal(listWallpapers(paths).length, 0);
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('sanitizeFontFamily and sanitizeCustomCss block injection, protocol-relative URLs, compact @import, and broken UTF-8', () => {
  const cleanFont = sanitizeFontFamily('Inter"; } body { background: url(https://evil.example/x); /*');
  assert.equal(/[;{}/*"']/.test(cleanFont), false);

  const maliciousCss = [
    '@import"https://evil.example/a.css";',
    '@import url("https://fonts.googleapis.com/css2?family=Inter")',
    'body { background: url(//cdn.evil.example/bg.png); }',
    'div { background: url(\\68ttps://escaped.evil.example/x.png); color: #222; }',
    'main { background-image: image-set("https://imgset.evil.example/a.png" 1x); }',
    'aside { background-image: -webkit-image-set(\'https://webkit.evil.example/b.png\' 2x); }',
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
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-v31-en-'));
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

test('buildThemeBundle applies unified HyperOS 4 soft-light glass across all panels (even with custom wallpaper), preserves green inline code, left corner art & sidebar accents', () => {
  const cfg = normalizeThemeConfig({
    preset: 'sky-breeze',
    canvasPattern: 'margin-folio',
    decorPack: 'botanical',
    sidebarAccents: true,
    uiFont: 'Microsoft YaHei UI',
    monoFont: 'JetBrains Mono',
  });
  const bundle = buildThemeBundle(cfg);
  const css = bundle.variants.light.css;

  assertAllPanelsSoftLightGlass(css, 'sky-breeze');
  assert.ok(css.includes('--code-foreground: #15803D !important;'));
  assert.ok(css.includes('color: var(--syntax-default-fg);'));
  assert.ok(css.includes('color: var(--code-foreground);'));
  assert.ok(css.includes('left 14px top 10px'), 'Corner art must render on left side so right drawer never hides it');
  assert.ok(css.includes('.surface-composer-card::after'), 'Decor packs must render composer corner badge');
  assert.ok(css.includes('repeat-y'), 'margin-folio canvas must use repeat-y vertical margin line');
  assert.ok(css.includes('[data-testid="pinned-section-header"]'));
  assert.ok(css.includes('[data-testid="project-header"]'));
  assert.equal(css.includes('.katex *'), false);

  const wpBundle = buildThemeBundle(
    normalizeThemeConfig({ preset: 'sky-breeze', wallpaper: 'custom', wallpaperPath: 'sky.png', wallpaperScrim: 0.58 }),
    { wallpaperDataUri: VALID_PNG_1X1_DATA_URI },
  );
  assert.equal(wpBundle.hasWallpaper, true);
  assertAllPanelsSoftLightGlass(wpBundle.variants.light.css, 'sky-breeze:wallpaper');
  assert.equal(wpBundle.wallpaperDataUri, VALID_PNG_1X1_DATA_URI);
  assert.ok(wpBundle.variants.light.css.includes('#root {\n  position: relative !important;'));
  // Optional AI Reply Soft-Light Glass: OFF by default; when ON, applies in BOTH Light and Dark sharing glassCardsOpacity
  assert.equal(
    wpBundle.variants.light.css.includes('/* 7b. Optional AI Reply Soft-Light Glass'),
    false,
    'AI Reply Soft-Light Glass must be OFF by default',
  );
  assert.equal(
    wpBundle.variants.dark.css.includes('/* 7b. Optional AI Reply Soft-Light Glass'),
    false,
    'AI Reply Soft-Light Glass must be OFF by default in Dark mode too',
  );
  const respGlassBundle = buildThemeBundle(
    normalizeThemeConfig({ preset: 'sky-breeze', glassResponseEnabled: true, glassCardsOpacity: 0.78 }),
  );
  assert.ok(
    respGlassBundle.variants.light.css.includes('/* 7b. Optional AI Reply Soft-Light Glass'),
    'AI Reply Soft-Light Glass must apply in Light mode when enabled',
  );
  assert.ok(
    respGlassBundle.variants.dark.css.includes('/* 7b. Optional AI Reply Soft-Light Glass'),
    'AI Reply Soft-Light Glass must apply in Dark mode when enabled',
  );
  assert.ok(
    respGlassBundle.variants.light.css.includes('[data-testid="cascade-system-message-toolbar"]:not(:empty)'),
    'AI Reply Soft-Light Glass must also wrap the reply footer toolbar pill in Light mode',
  );
  assert.ok(
    respGlassBundle.variants.dark.css.includes('[data-testid="cascade-system-message-toolbar"]:not(:empty)'),
    'AI Reply Soft-Light Glass must also wrap the reply footer toolbar pill in Dark mode',
  );
  // Verify exact opacity sharing with Cards & Quotes (--card)
  const extractRespBg = cssText => /\/\* 7b\. Optional AI Reply Soft-Light Glass[\s\S]*?background-color:\s*([^;]+);/.exec(cssText)?.[1]?.trim() || '';
  const extractCardVar = cssText => /--card:\s*([^;]+);/.exec(cssText)?.[1]?.trim() || '';
  assert.equal(extractRespBg(respGlassBundle.variants.light.css), extractCardVar(respGlassBundle.variants.light.css));
  assert.equal(extractRespBg(respGlassBundle.variants.dark.css), extractCardVar(respGlassBundle.variants.dark.css));
});

test('buildApplyExpression prevents FOUC, mounts custom wallpaper & decor, follows matchMedia, and restores cleanly on pause/remove', () => {
  const cfg = normalizeThemeConfig({
    preset: 'sky-breeze',
    themeMode: 'system',
    decorPack: 'botanical',
    wallpaper: 'custom',
    wallpaperPath: 'sky.png',
  });
  const bundle = buildThemeBundle(cfg, { wallpaperDataUri: VALID_PNG_1X1_DATA_URI });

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
  assert.ok(doc.getElementById(STYLE_ELEMENT_ID), 'Style element must mount immediately at document_start');

  const legacyDecor = makeEl('div');
  legacyDecor.id = DECOR_ELEMENT_ID;
  bodyEl.appendChild(legacyDecor);

  doc.body = bodyEl;
  listeners.get('DOMContentLoaded')?.();
  const wpEl = doc.getElementById(WALLPAPER_ELEMENT_ID);
  assert.ok(wpEl, 'Wallpaper layer must mount once body is ready');
  assert.equal(legacyDecor.isConnected, false, 'Legacy v3.x empty decor div must be removed cleanly');
  assert.equal(docEl.dataset.agyPureThemeHash, bundle.hash);
  assert.equal(docEl.dataset.agyPureThemeWpHash, bundle.wallpaperHash);
  assert.equal(titleBarCalls.length, 1);

  // B1: Decoupled lightweight live update omits wallpaperDataUri and reuses exact img DOM node in-place
  const initialImgNode = wpEl.children[0];
  const updatedBundle = buildThemeBundle(
    normalizeThemeConfig({ ...cfg, wallpaperScrim: 0.42 }),
    { wallpaperDataUri: VALID_PNG_1X1_DATA_URI },
  );
  const lightExpr = buildApplyExpression(updatedBundle, { omitWallpaperData: true });
  assert.equal(lightExpr.includes(VALID_PNG_1X1_DATA_URI), false, 'omitWallpaperData must omit Base64 image from wire payload');
  vm.runInContext(lightExpr, ctx);
  assert.equal(wpEl.children[0], initialImgNode, 'In-place wallpaper update must reuse img DOM node without recreating it');

  isDarkMedia = true;
  mediaChangeFn({ matches: true });
  assert.ok(doc.getElementById(STYLE_ELEMENT_ID).textContent.includes('color-scheme: dark'));
  assert.equal(docEl.getAttribute('data-agy-pure-theme'), 'dark');

  const pausedBundle = buildThemeBundle(normalizeThemeConfig({ preset: 'sky-breeze', paused: true }));
  vm.runInContext(buildApplyExpression(pausedBundle), ctx);
  assert.equal(doc.getElementById(STYLE_ELEMENT_ID)?.isConnected ?? false, false);
  assert.equal(doc.getElementById(WALLPAPER_ELEMENT_ID)?.isConnected ?? false, false);

  vm.runInContext(REMOVE_EXPRESSION, ctx);
  assert.equal(mediaChangeFn, null);
  assert.equal(docEl.dataset.agyPureThemeHash, undefined);
  assert.equal(win.__agyPureThemeWpCache, undefined);
});

test('v4.1.1 audit regressions: all 12 themes same-hue dual-mode, locked themeMode, codeForeground preservation, mid-tone WCAG, activeOnly wire shrink, Plugins & Artifact CSS, and uiFont pre protection', () => {
  // 1. All 12 presets are true same-hue dual-mode (e.g. autumn-maple stays warm orange in dark mode, summer-breeze stays mint in dark mode)
  for (const id of PRESET_ORDER) {
    const p = THEME_PRESETS[id];
    const hasBoth = Boolean((p.themeMode === 'light' && p.darkTokens && p.darkSwatches) || (p.themeMode === 'dark' && p.lightTokens && p.lightSwatches));
    assert.equal(hasBoth, true, `Preset ${id} must provide bespoke same-hue dual-mode tokens & swatches`);
  }
  const autumnDarkBundle = buildThemeBundle(normalizeThemeConfig({ preset: 'autumn-maple', themeMode: 'dark' }));
  assert.equal(autumnDarkBundle.variants.dark.presetId, 'autumn-maple');
  assert.equal(autumnDarkBundle.variants.dark.effectivePalette.accent, '#F59E42', 'Autumn Dark must remain warm maple orange, never blue');
  const sakuraDarkBundle = buildThemeBundle(normalizeThemeConfig({ preset: 'spring-sakura', themeMode: 'dark' }));
  assert.equal(sakuraDarkBundle.variants.dark.effectivePalette.accent, '#F28FB0', 'Spring Sakura Dark must remain sakura pink, never blue');
  const summerMeta = getPresetCatalog().find(p => p.id === 'summer-breeze');
  assert.equal(summerMeta?.counterpart, 'summer-breeze');
  assert.equal(summerMeta?.darkSwatches?.accent, '#2DD4BF');

  // 2. Customizing accent alone preserves preset codeForeground (e.g. warm-manuscript #1F7A47)
  const wmCustom = resolveEffectiveTokens(THEME_PRESETS['warm-manuscript'], { accent: '#0EA5E9' }, false);
  assert.equal(wmCustom.tokens.codeForeground, '#1F7A47');

  // 3. Mid-tone custom canvases derive WCAG AA >= 4.5 foreground contrast
  for (const midHex of ['#777777', '#888888']) {
    const derived = resolveEffectiveTokens(THEME_PRESETS['sky-breeze'], { canvas: midHex }, false);
    assert.ok(
      contrastRatio(derived.tokens.foreground, midHex) >= 4.5,
      `Mid-tone canvas ${midHex} contrast must be >= 4.5, got ${contrastRatio(derived.tokens.foreground, midHex).toFixed(2)}`,
    );
  }

  // 4. Saved snapshots persist wallpaperOpacity
  const { saved } = saveUserCustomTheme(
    { preset: 'sky-breeze', wallpaper: 'custom', wallpaperPath: 'a.png', wallpaperOpacity: 0.72 },
    { name: '透明度测试' },
  );
  assert.equal(saved.wallpaperOpacity, 0.72);

  // 5. activeOnly omits unused variant & buildApplyExpression strips unused variant for non-system modes
  const darkCfg = normalizeThemeConfig({ preset: 'summer-breeze', themeMode: 'dark' });
  const activeBundle = buildThemeBundle(darkCfg, { activeOnly: true });
  assert.equal(activeBundle.variants.light, undefined);
  assert.ok(activeBundle.variants.dark?.css);
  const fullBundle = buildThemeBundle(darkCfg);
  const wireExpr = buildApplyExpression(fullBundle);
  const activeExpr = buildApplyExpression(activeBundle);
  assert.ok(wireExpr.length < Buffer.byteLength(fullBundle.variants.light.css) + Buffer.byteLength(fullBundle.variants.dark.css), 'Non-system wire expression must omit unused variant');
  assert.equal(wireExpr.includes('"canvas":"#F5FDF9"'), false, 'Dark-only wire payload must omit light variant');
  assert.ok(activeExpr.includes('"presetId":"summer-breeze"'));
  assert.ok(activeExpr.includes('"accent":"#2DD4BF"'));

  // 6. uiFont without monoFont must not clobber <pre> inside planner-response-text
  const uiOnlyCss = buildThemeBundle(normalizeThemeConfig({ uiFont: 'Inter', monoFont: '' })).variants.light.css;
  assert.ok(uiOnlyCss.includes('[data-testid="planner-response-text"] > :not(.katex):not(.katex-display):not(pre):not(code)'));

  // 7. Sidebar plugins-button & artifact-view markdown rules are present
  assert.ok(uiOnlyCss.includes('[data-testid="plugins-button"] svg'));
  assert.ok(uiOnlyCss.includes(':is([data-testid="planner-response-text"], [data-testid="agent-response"], [data-testid="artifact-view"]) :not(pre) > code'));
});
