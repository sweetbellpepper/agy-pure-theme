import { createHash } from 'node:crypto';
import {
  DEFAULT_GLASS_OPACITY,
  DEFAULT_WALLPAPER_OPACITY,
  getDefaultGlassOpacity,
  LEGACY_SPLIT_PANEL_KEYS,
  NATIVE_MONO_FALLBACK,
  NATIVE_SANS_FALLBACK,
} from './config.mjs';
import {
  buildCanvasPatternDataUri,
  buildComposerBadgeDataUri,
  buildCornerArtDataUri,
  buildDividerOrnamentDataUri,
  buildHeadingMarkDataUri,
  buildSidebarDecorDataUri,
  CANVAS_PATTERNS,
  DEFAULT_PRESET_ID,
  hasCustomColors,
  hexToRgb,
  mixHex,
  resolveCounterpartPresetId,
  resolveEffectiveTokens,
  rgba,
  rgbToHex,
  THEME_PRESETS,
} from './palettes.mjs';

export const STYLE_ELEMENT_ID = 'agy-pure-theme-style';
export const DECOR_ELEMENT_ID = 'agy-pure-theme-decor';
export const WALLPAPER_ELEMENT_ID = 'agy-pure-theme-wallpaper';

function clamp(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeInlineFont(raw) {
  return String(raw || '')
    .replace(/[\r\n\t;{}<>\\/*`"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

function resolveEffectivePresetAndTokens(config, dark) {
  const baseId = config?.preset && THEME_PRESETS[config.preset] ? config.preset : DEFAULT_PRESET_ID;
  const effectiveId = resolveCounterpartPresetId(baseId, dark);
  const preset = THEME_PRESETS[effectiveId] || THEME_PRESETS[DEFAULT_PRESET_ID];
  const resolved = resolveEffectiveTokens(preset, config?.customColors, dark);
  return {
    preset,
    dark: resolved.dark,
    tokens: resolved.tokens,
  };
}

function resolveGlassAlpha(rawOpacity, dark) {
  const op = clamp(rawOpacity, 0.0, 1.0, DEFAULT_GLASS_OPACITY);
  if (op <= 0) return 0;
  if (op >= 1) return 1;
  return dark ? op : Number(Math.pow(op, 1.08).toFixed(3));
}

function resolveAllGlassAlphas(config = {}, dark = false) {
  const hasLegacyPanel = config?.glassPanelOpacity !== undefined;
  const legacyPanel = hasLegacyPanel ? config.glassPanelOpacity : null;
  const rawSidebar = config?.glassSidebarOpacity !== undefined
    ? config.glassSidebarOpacity
    : config?.wallpaperSidebarOpacity;
  const pick = key => {
    const rawVal = key === 'glassSidebarOpacity' ? rawSidebar : config?.[key];
    const fallback = rawVal === undefined && hasLegacyPanel && LEGACY_SPLIT_PANEL_KEYS.includes(key)
      ? legacyPanel
      : getDefaultGlassOpacity(key);
    return resolveGlassAlpha(rawVal !== undefined ? rawVal : fallback, dark);
  };
  return {
    titlebar: pick('glassTitlebarOpacity'),
    toolbar: pick('glassToolbarOpacity'),
    sidebar: pick('glassSidebarOpacity'),
    rightPanel: pick('glassRightPanelOpacity'),
    terminal: pick('glassTerminalOpacity'),
    bubble: pick('glassBubbleOpacity'),
    composer: pick('glassComposerOpacity'),
    cards: pick('glassCardsOpacity'),
    code: pick('glassCodeOpacity'),
    overlay: pick('glassOverlayOpacity'),
    drawer: pick('glassDrawerOpacity'),
  };
}

function deriveLuminanceMatchedGlassBase(baseHex, bubbleHex, surfaceHex, dark, role = 'cards') {
  if (!dark) {
    return role === 'code'
      ? (baseHex || '#F4F7FA')
      : mixHex(baseHex || '#FFFFFF', surfaceHex || '#F5F7FA', 0.55);
  }
  const brgb = hexToRgb(bubbleHex) || { r: 46, g: 49, b: 53 };
  const crgb = hexToRgb(baseHex) || { r: 30, g: 30, b: 34 };
  const bubbleLuma = 0.299 * brgb.r + 0.587 * brgb.g + 0.114 * brgb.b;
  const bubbleSpread = Math.max(brgb.r, brgb.g, brgb.b) - Math.min(brgb.r, brgb.g, brgb.b);
  const bubbleIsNeutral = bubbleSpread <= 10;

  // Lift neutral crystal base into the exact luminance band of t.bubbleBg (zero dark blue, zero murky black)
  // so assistant cards, code blocks & tables match the crisp translucency of User Bubble / Sidebar / Composer
  // while preserving clear visual distinction between user bubble and assistant content.
  const curLuma = Math.max(1, 0.299 * crgb.r + 0.587 * crgb.g + 0.114 * crgb.b);
  const neuR = crgb.r * 0.42 + curLuma * 0.58;
  const neuG = crgb.g * 0.42 + curLuma * 0.58;
  const neuB = Math.min(neuG + 2, crgb.b * 0.42 + curLuma * 0.58);
  const neuLuma = Math.max(1, 0.299 * neuR + 0.587 * neuG + 0.114 * neuB);

  const targetLuma = role === 'code'
    ? Math.max(36, bubbleLuma - 7)
    : Math.min(64, Math.max(46, bubbleLuma + (bubbleIsNeutral ? 9 : 3)));
  const delta = targetLuma - neuLuma;
  return rgbToHex(neuR + delta, neuG + delta, Math.min(neuG + delta + 2, neuB + delta));
}

function resolveEffectiveWallpaperScrim(rawScrim, dark) {
  const s = clamp(rawScrim, 0.0, 1.0, 0.62);
  if (s <= 0) return 0;
  if (s >= 1) return 1;
  // Light-mode white veils compress shadow contrast more than dark veils;
  // balanced gamma calibration preserves wallpaper clarity without harsh edges cutting through body text.
  return dark ? s : Number(Math.pow(s, 1.38).toFixed(3));
}

function buildSoftGlassSystem(t, {
  dark = false,
  hasWallpaper = false,
  alphas = {},
  glassBlurPx = 0,
} = {}) {
  const bubbleAccent = t.bubbleAccent || t.primary;
  const a = {
    titlebar: alphas.titlebar ?? DEFAULT_GLASS_OPACITY,
    toolbar: alphas.toolbar ?? DEFAULT_GLASS_OPACITY,
    sidebar: alphas.sidebar ?? DEFAULT_GLASS_OPACITY,
    rightPanel: alphas.rightPanel ?? DEFAULT_GLASS_OPACITY,
    terminal: alphas.terminal ?? DEFAULT_GLASS_OPACITY,
    bubble: alphas.bubble ?? DEFAULT_GLASS_OPACITY,
    composer: alphas.composer ?? DEFAULT_GLASS_OPACITY,
    cards: alphas.cards ?? DEFAULT_GLASS_OPACITY,
    code: alphas.code ?? DEFAULT_GLASS_OPACITY,
    overlay: alphas.overlay ?? DEFAULT_GLASS_OPACITY,
    drawer: alphas.drawer ?? DEFAULT_GLASS_OPACITY,
  };

  // Single 1:1 canonical Xiaomi HyperOS 4 Soft-Light Glass (柔光玻璃) standard across ALL 11 panels:
  // User Message Bubble is the reference standard (crisp 0px blur by default, exact user alpha,
  // zero hidden blur and zero silent opacity inflation anywhere — including overlays & Theme Studio drawer).
  const softGlassBackdrop = glassBlurPx > 0
    ? `blur(${glassBlurPx}px) saturate(1.25) brightness(${dark ? 1.04 : 1.03})`
    : 'none';
  const softGlassRim = dark
    ? 'rgba(255, 255, 255, 0.18)'
    : (hasWallpaper ? 'rgba(255, 255, 255, 0.80)' : rgba(t.bubbleBorder, 0.58));
  const softGlassRimSubtle = dark
    ? 'rgba(255, 255, 255, 0.16)'
    : (hasWallpaper ? 'rgba(255, 255, 255, 0.78)' : rgba(t.borderSubtle, 0.88));
  const softGlassRimHover = dark
    ? 'rgba(255, 255, 255, 0.28)'
    : (hasWallpaper ? 'rgba(255, 255, 255, 0.94)' : rgba(bubbleAccent, 0.48));
  const softGlassCardShadow = dark
    ? 'inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 -1px 0 rgba(0, 0, 0, 0.22), 0 10px 28px -8px rgba(0, 0, 0, 0.48), 0 2px 8px rgba(0, 0, 0, 0.26)'
    : `inset 0 1px 0 rgba(255, 255, 255, 0.86), inset 0 -1px 0 ${rgba(bubbleAccent, 0.10)}, 0 8px 24px -6px ${rgba(bubbleAccent, 0.16)}, 0 2px 6px rgba(15, 23, 42, 0.05)`;
  const softGlassCardShadowHover = dark
    ? `inset 0 1px 0 rgba(255, 255, 255, 0.24), inset 0 -1px 0 rgba(0, 0, 0, 0.22), 0 12px 32px -6px rgba(0, 0, 0, 0.52), 0 0 0 1px ${rgba(bubbleAccent, 0.16)}`
    : `inset 0 1px 0 rgba(255, 255, 255, 0.94), inset 0 -1px 0 ${rgba(bubbleAccent, 0.14)}, 0 10px 28px -6px ${rgba(bubbleAccent, 0.22)}, 0 2px 8px rgba(15, 23, 42, 0.06)`;
  const softGlassSubtleCardShadow = dark
    ? 'inset 0 1px 0 rgba(255, 255, 255, 0.16), inset 0 -1px 0 rgba(0, 0, 0, 0.22), 0 6px 20px -8px rgba(0, 0, 0, 0.40), 0 1px 4px rgba(0, 0, 0, 0.22)'
    : 'inset 0 1px 0 rgba(255, 255, 255, 0.84), inset 0 -1px 0 rgba(15, 23, 42, 0.05), 0 6px 18px -6px rgba(15, 23, 42, 0.09), 0 1px 4px rgba(15, 23, 42, 0.04)';
  const softGlassOverlayShadow = dark
    ? 'inset 0 1px 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 rgba(0, 0, 0, 0.26), 0 20px 52px -12px rgba(0, 0, 0, 0.60), 0 4px 14px rgba(0, 0, 0, 0.34)'
    : `inset 0 1px 0 rgba(255, 255, 255, 0.92), inset 0 -1px 0 ${rgba(bubbleAccent, 0.12)}, 0 18px 46px -10px ${rgba(bubbleAccent, 0.20)}, 0 4px 14px rgba(15, 23, 42, 0.09)`;
  const softGlassSidebarShadow = dark
    ? 'inset 0 1px 0 rgba(255, 255, 255, 0.18), inset -1px 0 0 rgba(255, 255, 255, 0.10), inset 0 -1px 0 rgba(0, 0, 0, 0.22)'
    : `inset 0 1px 0 rgba(255, 255, 255, 0.86), inset -1px 0 0 rgba(255, 255, 255, 0.68), inset 0 -1px 0 ${rgba(bubbleAccent, 0.10)}`;
  const softGlassRightPanelShadow = dark
    ? 'inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 1px 0 0 rgba(255, 255, 255, 0.10), inset 0 -1px 0 rgba(0, 0, 0, 0.22)'
    : `inset 0 1px 0 rgba(255, 255, 255, 0.86), inset 1px 0 0 rgba(255, 255, 255, 0.68), inset 0 -1px 0 ${rgba(bubbleAccent, 0.10)}`;
  const softGlassTopBarShadow = dark
    ? 'inset 0 1px 0 rgba(255, 255, 255, 0.16), inset 0 -1px 0 rgba(0, 0, 0, 0.22)'
    : `inset 0 1px 0 rgba(255, 255, 255, 0.86), inset 0 -1px 0 ${rgba(bubbleAccent, 0.10)}`;
  const softGlassBottomPanelShadow = dark
    ? 'inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 -1px 0 rgba(0, 0, 0, 0.24), 0 -6px 20px -8px rgba(0, 0, 0, 0.36)'
    : `inset 0 1px 0 rgba(255, 255, 255, 0.88), inset 0 -1px 0 ${rgba(bubbleAccent, 0.10)}, 0 -4px 16px -6px ${rgba(bubbleAccent, 0.12)}`;

  const makeSoftGlassFill = (alpha, baseHex = t.bubbleBg, { accentSheen = true } = {}) => {
    const bg = alpha <= 0 ? 'transparent' : rgba(baseHex, alpha);
    const scale = alpha <= 0 ? 0.25 : Math.min(1, 0.35 + alpha * 0.95);
    const sheen = accentSheen
      ? (dark
          ? `linear-gradient(135deg, rgba(255, 255, 255, ${(0.14 * scale).toFixed(3)}) 0%, rgba(255, 255, 255, ${(0.025 * scale).toFixed(3)}) 46%, ${rgba(bubbleAccent, Number((0.11 * scale).toFixed(3)))} 100%)`
          : `linear-gradient(135deg, rgba(255, 255, 255, ${(0.56 * scale).toFixed(3)}) 0%, rgba(255, 255, 255, ${(0.16 * scale).toFixed(3)}) 45%, ${rgba(bubbleAccent, Number((0.10 * scale).toFixed(3)))} 100%)`)
      : (dark
          ? `linear-gradient(135deg, rgba(255, 255, 255, ${(0.14 * scale).toFixed(3)}) 0%, rgba(255, 255, 255, ${(0.025 * scale).toFixed(3)}) 46%, rgba(255, 255, 255, ${(0.06 * scale).toFixed(3)}) 100%)`
          : `linear-gradient(135deg, rgba(255, 255, 255, ${(0.56 * scale).toFixed(3)}) 0%, rgba(255, 255, 255, ${(0.16 * scale).toFixed(3)}) 45%, rgba(255, 255, 255, ${(0.09 * scale).toFixed(3)}) 100%)`);
    return { bg, sheen };
  };

  const cardsBaseHex = deriveLuminanceMatchedGlassBase(t.cardBg, t.bubbleBg, t.surface, dark, 'cards');
  const codeBaseHex = deriveLuminanceMatchedGlassBase(t.codeBg, t.bubbleBg, t.surface, dark, 'code');
  const chromeBaseHex = t.chromeGlassBg || t.bubbleBg;
  const sidebarBaseHex = t.customSidebarTint || chromeBaseHex;
  const overlayBaseHex = dark ? chromeBaseHex : mixHex('#FFFFFF', chromeBaseHex, 0.54);

  return {
    bubbleAccent,
    softGlassBackdrop,
    softGlassRim,
    softGlassRimSubtle,
    softGlassRimHover,
    softGlassCardShadow,
    softGlassCardShadowHover,
    softGlassSubtleCardShadow,
    softGlassOverlayShadow,
    softGlassSidebarShadow,
    softGlassRightPanelShadow,
    softGlassTopBarShadow,
    softGlassBottomPanelShadow,
    titlebarGlass: makeSoftGlassFill(a.titlebar, chromeBaseHex, { accentSheen: true }),
    toolbarGlass: makeSoftGlassFill(a.toolbar, chromeBaseHex, { accentSheen: true }),
    sidebarGlass: makeSoftGlassFill(a.sidebar, sidebarBaseHex, { accentSheen: true }),
    rightPanelGlass: makeSoftGlassFill(a.rightPanel, chromeBaseHex, { accentSheen: true }),
    terminalGlass: makeSoftGlassFill(a.terminal, chromeBaseHex, { accentSheen: true }),
    bubbleGlass: makeSoftGlassFill(a.bubble, t.bubbleBg, { accentSheen: true }),
    composerGlass: makeSoftGlassFill(a.composer, chromeBaseHex, { accentSheen: true }),
    cardsGlass: makeSoftGlassFill(a.cards, cardsBaseHex, { accentSheen: false }),
    codeGlass: makeSoftGlassFill(a.code, codeBaseHex, { accentSheen: false }),
    overlayGlass: makeSoftGlassFill(a.overlay, overlayBaseHex, { accentSheen: true }),
    drawerGlass: makeSoftGlassFill(a.drawer, overlayBaseHex, { accentSheen: true }),
  };
}

export function resolveDrawerGlassVariants(config = {}, { hasWallpaper = false } = {}) {
  const buildForMode = dark => {
    const { dark: activeDark, tokens: t } = resolveEffectivePresetAndTokens(config, dark);
    const alphas = resolveAllGlassAlphas(config, activeDark);
    const glassBlurPx = Math.round(clamp(config?.glassBlur, 0, 20, 0));
    const g = buildSoftGlassSystem(t, {
      dark: activeDark,
      hasWallpaper,
      alphas,
      glassBlurPx,
    });
    return {
      bg: g.drawerGlass.bg,
      sheen: g.drawerGlass.sheen,
      rim: g.softGlassRim,
      shadow: g.softGlassOverlayShadow,
      backdrop: g.softGlassBackdrop,
      subBg: activeDark ? 'rgba(255, 255, 255, 0.055)' : 'rgba(255, 255, 255, 0.34)',
      hoverBg: activeDark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(255, 255, 255, 0.58)',
      trackBg: activeDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(15, 23, 42, 0.085)',
      pillBg: activeDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.72)',
      inputBg: activeDark ? 'rgba(0, 0, 0, 0.22)' : 'rgba(255, 255, 255, 0.54)',
      border: activeDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(15, 23, 42, 0.14)',
      divider: activeDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(15, 23, 42, 0.09)',
    };
  };
  return {
    light: buildForMode(false),
    dark: buildForMode(true),
  };
}

function buildTokenVariablesCss(t, dark, cornerRadius, proseLineHeight, hasWallpaper, glass) {
  const s = t.syntax;
  const e = t.editor;
  const c = t.charts;
  const sp = t.sidebarPalette;
  const canvasToken = hasWallpaper ? 'transparent' : t.canvas;
  const shellToken = hasWallpaper ? 'transparent' : t.shell;
  const sidebarToken = glass.sidebarGlass.bg;

  return `
:root,
html[data-agy-pure-theme],
html[data-agy-pure-theme].dark,
html[data-agy-pure-theme] body,
html[data-agy-pure-theme] body.dark,
html[data-agy-pure-theme] body.theme-dark,
html[data-agy-pure-theme] body.theme-light,
html[data-agy-pure-theme] body.theme-standalone,
html[data-agy-pure-theme] body[data-agy-theme] {
  color-scheme: ${dark ? 'dark' : 'light'} !important;
  --agy-pure-radius: ${cornerRadius}px;
  --agy-pure-line-height: ${proseLineHeight};

  --background: ${canvasToken} !important;
  --body-background: ${canvasToken} !important;
  --content: ${canvasToken} !important;
  --shell: ${shellToken} !important;
  --shell-canvas: ${shellToken} !important;

  --foreground: ${t.foreground} !important;
  --secondary-foreground: ${t.secondaryForeground} !important;
  --muted-foreground: ${t.mutedForeground} !important;
  --placeholder: ${t.placeholder} !important;

  --primary: ${t.primary} !important;
  --primary-foreground: ${t.primaryForeground} !important;
  --accent: ${t.primarySoft} !important;
  --accent-foreground: ${t.foreground} !important;
  --link: ${t.link} !important;
  --success: ${t.success} !important;
  --warning: ${t.warning} !important;
  --error: ${t.error} !important;

  --secondary: ${t.secondary} !important;
  --muted: ${t.muted} !important;
  --hover-wash: ${t.hoverWash} !important;
  --bg-selection: ${e.selection} !important;

  --sidebar: ${sidebarToken} !important;
  --sidebar-secondary: ${t.sidebarSecondary} !important;
  --sidebar-muted: ${t.sidebarMuted} !important;

  --card: ${glass.cardsGlass.bg} !important;
  --card-foreground: ${t.foreground} !important;
  --card-border: ${glass.softGlassRimSubtle} !important;
  --card-edge: ${t.borderStrong} !important;
  --popover: ${glass.overlayGlass.bg} !important;
  --popover-foreground: ${t.foreground} !important;
  --menu-background: ${glass.overlayGlass.bg} !important;
  --menu-foreground: ${t.foreground} !important;
  --border: ${t.borderHairline} !important;
  --menu-border: ${glass.softGlassRim} !important;
  --scrim: ${t.scrim} !important;

  --glass: ${glass.overlayGlass.bg} !important;
  --glass-border: ${glass.softGlassRim} !important;
  --glass-highlight: ${dark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.86)'} !important;

  --onyx-frame: ${t.onyxFrame} !important;
  --onyx-well: ${t.onyxWell} !important;
  --onyx-raised: ${glass.cardsGlass.bg} !important;
  --onyx-selected: ${t.onyxSelected} !important;
  --onyx-key: ${t.elevated} !important;
  --home-glow: ${t.homeGlow} !important;

  /* Tailwind v4 @theme --color-* aliases so popovers, slash menus & listboxes strictly follow active theme */
  --color-background: ${canvasToken} !important;
  --color-foreground: ${t.foreground} !important;
  --color-primary: ${t.primary} !important;
  --color-primary-foreground: ${t.primaryForeground} !important;
  --color-secondary: ${t.secondary} !important;
  --color-secondary-foreground: ${t.secondaryForeground} !important;
  --color-muted: ${t.muted} !important;
  --color-muted-foreground: ${t.mutedForeground} !important;
  --color-accent: ${t.primarySoft} !important;
  --color-accent-foreground: ${t.foreground} !important;
  --color-card: ${glass.cardsGlass.bg} !important;
  --color-card-foreground: ${t.foreground} !important;
  --color-card-border: ${glass.softGlassRimSubtle} !important;
  --color-popover: ${glass.overlayGlass.bg} !important;
  --color-popover-foreground: ${t.foreground} !important;
  --color-border: ${t.borderHairline} !important;
  --color-menu-border: ${glass.softGlassRim} !important;
  --color-sidebar: ${sidebarToken} !important;
  --color-sidebar-secondary: ${t.sidebarSecondary} !important;
  --color-sidebar-muted: ${t.sidebarMuted} !important;
  --color-glass: ${glass.overlayGlass.bg} !important;
  --color-glass-border: ${glass.softGlassRim} !important;
  --color-onyx-frame: ${t.onyxFrame} !important;
  --color-onyx-well: ${t.onyxWell} !important;
  --color-onyx-raised: ${glass.cardsGlass.bg} !important;
  --color-onyx-selected: ${t.onyxSelected} !important;
  --color-onyx-key: ${t.elevated} !important;

  --vscode-editor-background: ${t.canvas} !important;
  --vscode-sideBar-background: ${sidebarToken} !important;
  --vscode-panel-background: ${glass.terminalGlass.bg} !important;
  --vscode-foreground: ${t.foreground} !important;
  --vscode-descriptionForeground: ${t.mutedForeground} !important;
  --vscode-editorWidget-background: ${glass.overlayGlass.bg} !important;
  --vscode-editorWidget-foreground: ${t.foreground} !important;
  --vscode-editorWidget-border: ${glass.softGlassRim} !important;
  --vscode-editorSuggestWidget-background: ${glass.overlayGlass.bg} !important;
  --vscode-editorSuggestWidget-foreground: ${t.foreground} !important;
  --vscode-editorSuggestWidget-border: ${glass.softGlassRim} !important;
  --vscode-editorSuggestWidget-selectedBackground: ${t.primarySoft} !important;
  --vscode-editorSuggestWidget-selectedForeground: ${t.foreground} !important;
  --vscode-editorSuggestWidget-highlightForeground: ${t.primary} !important;
  --vscode-quickInput-background: ${glass.overlayGlass.bg} !important;
  --vscode-quickInput-foreground: ${t.foreground} !important;
  --vscode-menu-background: ${glass.overlayGlass.bg} !important;
  --vscode-menu-foreground: ${t.foreground} !important;
  --vscode-menu-border: ${glass.softGlassRim} !important;
  --vscode-menu-selectionBackground: ${t.primarySoft} !important;
  --vscode-menu-selectionForeground: ${t.foreground} !important;
  --vscode-list-hoverBackground: ${t.hoverWash} !important;
  --vscode-list-activeSelectionBackground: ${t.primarySoft} !important;
  --vscode-list-activeSelectionForeground: ${t.foreground} !important;
  --vscode-list-focusBackground: ${t.primarySoft} !important;
  --vscode-list-highlightForeground: ${t.primary} !important;
  --vscode-dropdown-background: ${glass.overlayGlass.bg} !important;
  --vscode-dropdown-foreground: ${t.foreground} !important;
  --vscode-dropdown-border: ${glass.softGlassRim} !important;

  --sdk-color-surface: ${glass.cardsGlass.bg} !important;
  --sdk-color-canvas: ${t.canvas} !important;
  --sdk-toolbar-bg: ${glass.toolbarGlass.bg} !important;
  --sdk-sidebar-bg: ${sidebarToken} !important;
  --sdk-primary: ${t.primary} !important;
  --sdk-border: ${glass.softGlassRimSubtle} !important;

  --editor-selection-background: ${e.selection} !important;
  --editor-comment-selection-background: ${e.commentSelection} !important;
  --editor-diff-inserted-line-background: ${e.diffInsertedLine} !important;
  --editor-diff-removed-line-background: ${e.diffRemovedLine} !important;
  --editor-diff-inserted-text-background: ${e.diffInsertedText} !important;
  --editor-diff-removed-text-background: ${e.diffRemovedText} !important;

  --chart-1: ${c[0]} !important;
  --chart-2: ${c[1]} !important;
  --chart-3: ${c[2]} !important;
  --chart-4: ${c[3]} !important;
  --chart-5: ${c[4]} !important;
  --chart-6: ${c[5]} !important;

  /* Native-fidelity semantic green inline code vs neutral code-block default text */
  --code-foreground: ${t.codeForeground} !important;
  --syntax-comment: ${s.comment} !important;
  --syntax-punctuation: ${s.punctuation} !important;
  --syntax-property: ${s.property} !important;
  --syntax-string: ${s.string} !important;
  --syntax-keyword: ${s.keyword} !important;
  --syntax-function: ${s.function} !important;
  --syntax-variable: ${s.variable} !important;
  --syntax-default-fg: ${s.defaultFg} !important;

  /* Sidebar semantic differentiation palette */
  --agy-nav-new: ${sp.navNew};
  --agy-nav-auto: ${sp.navAuto};
  --agy-nav-custom: ${sp.navCustom};
  --agy-nav-search: ${sp.navSearch};
  --agy-nav-settings: ${sp.navSettings};
  --agy-pinned: ${sp.pinned};
  --agy-running: ${sp.running};
}

html[data-agy-pure-theme] body {
  background-color: var(--background);
  color: var(--foreground);
}
`;
}

function buildWallpaperCanvasCss(hasWallpaper, borderHairline) {
  if (!hasWallpaper) return '';
  return `
/* Custom Image Background Layering — clear layout wrappers so every glass panel floats cleanly over wallpaper */
html, body {
  background-color: transparent !important;
}
#root {
  position: relative !important;
  z-index: 1 !important;
}
#root,
.agy-shell,
body[data-agy-theme] .agy-shell,
.agy-inset-shell,
body[data-agy-theme] .agy-inset-shell,
.agy-sheet,
.agy-sheet[data-sheet-inset],
.agy-sheet[data-sheet-inset] [data-main-content-body],
[data-main-content-body],
[data-testid="main-content-body"],
[data-testid="sidebar-split"],
[data-testid="aux-pane-split"]:not([data-has-browser-hole="true"]),
[data-split-panes]:not([data-has-browser-hole="true"]),
[data-split-root]:not([data-has-browser-hole="true"]),
[data-tiling-pane]:not([data-has-browser-hole="true"]),
[data-pane-id]:not([data-has-browser-hole="true"]),
[data-testid="overview-panel-host"]:not([data-has-browser-hole="true"]),
[data-testid="conversation-list-sidebar"],
[data-testid="conversation-list-sidebar"] .bg-sidebar,
.browser-hole-opaque > .flex-1.min-h-0.flex.flex-col {
  background: transparent !important;
  background-color: transparent !important;
}
.agy-sheet[data-sheet-inset] [data-main-content-body]::after {
  box-shadow: inset 0 0 0 1px ${borderHairline} !important;
}
.agy-inset-shell [data-side-panel-strip],
[data-side-panel-strip] {
  background: transparent !important;
}
`;
}

function buildSolidChromeAndCanvasCss(t, {
  dark = false,
  cornerRadius,
  patternUri,
  patternMeta,
  cornerArtUri,
  composerBadgeUri,
  decorPack,
  sidebarDecorUri,
  hasWallpaper,
  glass,
  glassBlurPx = 0,
  glassResponseEnabled = false,
}) {
  const rCard = cornerRadius;
  const rAssistantCard = Math.max(8, cornerRadius);
  const rComposer = cornerRadius + 6;
  const rBubbleGlass = cornerRadius + 5;
  const rControl = Math.max(6, Math.round(cornerRadius * 0.72));
  const hasDecor = decorPack && decorPack !== 'none';

  const convBgImages = [];
  const convBgRepeats = [];
  const convBgPositions = [];
  const convBgSizes = [];
  /* Top-left corner watermark art stays clearly visible even when right-side Theme Studio drawer is open */
  if (hasDecor && cornerArtUri) {
    convBgImages.push(`url("${cornerArtUri}")`);
    convBgRepeats.push('no-repeat');
    convBgPositions.push('left 14px top 10px');
    convBgSizes.push('168px 168px');
  }
  if (!hasWallpaper && patternUri) {
    convBgImages.push(`url("${patternUri}")`);
    convBgRepeats.push(patternMeta?.repeat || 'repeat');
    convBgPositions.push(patternMeta?.position || 'top left');
    convBgSizes.push(patternMeta?.size || 'auto');
  }
  const convBgCss = convBgImages.length
    ? `background-image: ${convBgImages.join(', ')} !important; background-repeat: ${convBgRepeats.join(', ')} !important; background-position: ${convBgPositions.join(', ')} !important; background-size: ${convBgSizes.join(', ')} !important;`
    : 'background-image: none !important;';

  const {
    bubbleAccent,
    softGlassBackdrop,
    softGlassRim,
    softGlassRimSubtle,
    softGlassRimHover,
    softGlassCardShadow,
    softGlassCardShadowHover,
    softGlassSubtleCardShadow,
    softGlassOverlayShadow,
    softGlassSidebarShadow,
    softGlassRightPanelShadow,
    softGlassTopBarShadow,
    softGlassBottomPanelShadow,
    titlebarGlass,
    toolbarGlass,
    sidebarGlass,
    rightPanelGlass,
    terminalGlass,
    bubbleGlass,
    composerGlass,
    cardsGlass,
    overlayGlass,
  } = glass;

  const sidebarGlassBg = sidebarGlass.bg;
  const sidebarGlassRim = softGlassRim;
  const sidebarGlassShadow = softGlassSidebarShadow;
  const sidebarBgCss = hasDecor && sidebarDecorUri
    ? `background-image: url("${sidebarDecorUri}"), ${sidebarGlass.sheen} !important; background-repeat: no-repeat, no-repeat !important; background-position: center bottom 52px, 0 0 !important; background-size: 196px 32px, 100% 100% !important;`
    : `background-image: ${sidebarGlass.sheen} !important; background-repeat: no-repeat !important; background-position: 0 0 !important; background-size: 100% 100% !important;`;

  const bubbleGlassBg = bubbleGlass.bg;
  const bubbleGlassSheen = bubbleGlass.sheen;
  const bubbleGlassRim = softGlassRim;
  const bubbleGlassRimHover = softGlassRimHover;
  const bubbleGlassShadow = softGlassCardShadow;
  const bubbleGlassShadowHover = softGlassCardShadowHover;

  const composerGlassBg = composerGlass.bg;
  const composerGlassSheen = composerGlass.sheen;
  const composerGlassRim = softGlassRim;
  const composerGlassFocusRim = rgba(bubbleAccent, dark ? 0.50 : 0.48);
  const composerGlassShadow = softGlassCardShadow;
  const composerGlassFocusShadow = dark
    ? `inset 0 1px 0 rgba(255, 255, 255, 0.24), inset 0 -1px 0 rgba(0, 0, 0, 0.22), 0 0 0 3px ${rgba(bubbleAccent, 0.16)}, 0 12px 32px -6px ${rgba(bubbleAccent, 0.24)}`
    : `inset 0 1px 0 rgba(255, 255, 255, 0.94), inset 0 -1px 0 ${rgba(bubbleAccent, 0.14)}, 0 0 0 3px ${rgba(bubbleAccent, 0.12)}, 0 10px 28px -6px ${rgba(bubbleAccent, 0.22)}`;

  const innerDialogCardBg = dark ? 'rgba(255, 255, 255, 0.055)' : 'rgba(255, 255, 255, 0.34)';
  const isStellarDecor = decorPack === 'stellar-astrolabe';
  const isQuillDecor = decorPack === 'ink-quill';
  const quillSky = t.secondaryAccent || t.link;
  const sidebarTopGrad = isQuillDecor
    ? `linear-gradient(90deg, ${t.primary} 0%, ${quillSky} 58%, transparent 100%)`
    : isStellarDecor
    ? `linear-gradient(90deg, ${t.primary} 0%, ${t.warning} 50%, ${t.codeForeground} 82%, transparent 100%)`
    : `linear-gradient(90deg, ${t.primary} 0%, ${t.codeForeground} 65%, transparent 100%)`;

  const responseGlassCss = glassResponseEnabled
    ? `
/* 7b. Optional AI Reply Soft-Light Glass — shares Cards & Quotes opacity in both Light and Dark modes */
html[data-agy-pure-theme] [data-testid="agent-response"]:not(:empty),
html[data-agy-pure-theme] [data-testid="planner-response-text"]:not([data-testid="agent-response"] *):not(:empty) {
  background-color: ${cardsGlass.bg} !important;
  background-image: ${cardsGlass.sheen} !important;
  -webkit-backdrop-filter: ${softGlassBackdrop} !important;
  backdrop-filter: ${softGlassBackdrop} !important;
  border: 1px solid ${softGlassRimSubtle} !important;
  border-radius: ${rAssistantCard + 3}px !important;
  box-shadow: ${softGlassSubtleCardShadow} !important;
  padding: 16px 20px !important;
  box-sizing: border-box !important;
}
html[data-agy-pure-theme] [data-testid="cascade-system-message-toolbar"]:not(:empty) {
  width: fit-content !important;
  max-width: 100% !important;
  margin-top: 6px !important;
  padding: 4px 10px !important;
  background-color: ${cardsGlass.bg} !important;
  background-image: ${cardsGlass.sheen} !important;
  -webkit-backdrop-filter: ${softGlassBackdrop} !important;
  backdrop-filter: ${softGlassBackdrop} !important;
  border: 1px solid ${softGlassRimSubtle} !important;
  border-radius: ${Math.max(8, rCard)}px !important;
  box-shadow: ${softGlassSubtleCardShadow} !important;
  box-sizing: border-box !important;
}
html[data-agy-pure-theme] [data-testid="cascade-system-message-toolbar"]:not(:empty) > div {
  padding-top: 0 !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
}
`
    : '';

  return `
${glassBlurPx === 0 ? `
/* Neutralize native Antigravity Tailwind backdrop-blur-* utilities at 0px blur so EVERY panel matches User Bubble clarity */
html[data-agy-pure-theme] [class*="backdrop-blur"],
html[data-agy-pure-theme] .surface-glass,
html[data-agy-pure-theme] .agy-overlay,
html[data-agy-pure-theme] .agy-overlay::before,
html[data-agy-pure-theme] .animate-overview-panel,
html[data-agy-pure-theme] .animate-overview-panel::before,
html[data-agy-pure-theme] [data-testid="permissions-menu"]::before,
html[data-agy-pure-theme] [data-testid="context-menu-popup"]::before,
html[data-agy-pure-theme] [data-testid="context-menu-submenu-popup"]::before,
html[data-agy-pure-theme] [data-testid="slash-command-menu"]::before,
html[data-agy-pure-theme] [role="listbox"]::before {
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
` : `
/* Clear pseudo-element double-blur on overlays & floating overview panels when glassBlur > 0 */
html[data-agy-pure-theme] :is(.agy-overlay, .animate-overview-panel, [data-testid="permissions-menu"], [data-testid="context-menu-popup"], [data-testid="context-menu-submenu-popup"], [data-testid="slash-command-menu"], [role="listbox"])::before {
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
`}

/* 1. Top title menu bar — dedicated glassTitlebarOpacity, strictly single-layer */
html[data-agy-pure-theme] header[data-testid="title-menu-bar"]:not(.shrink-0.flex.bg-sidebar *),
html[data-agy-pure-theme] [data-testid="title-menu-bar"]:not(.shrink-0.flex.bg-sidebar *),
html[data-agy-pure-theme] .shrink-0.flex.bg-sidebar:has([data-testid="title-menu-bar"]) {
  position: relative !important;
  z-index: 90 !important;
  background-color: ${titlebarGlass.bg} !important;
  background-image: ${titlebarGlass.sheen} !important;
  -webkit-backdrop-filter: ${softGlassBackdrop} !important;
  backdrop-filter: ${softGlassBackdrop} !important;
  border-bottom: 1px solid ${softGlassRim} !important;
  box-shadow: ${softGlassTopBarShadow} !important;
}
html[data-agy-pure-theme] .shrink-0.flex.bg-sidebar:has([data-testid="title-menu-bar"]) [data-testid="title-menu-bar"],
html[data-agy-pure-theme] :is([data-testid="title-menu-bar"], .shrink-0.flex.bg-sidebar:has([data-testid="title-menu-bar"])) :is(.bg-sidebar, .bg-background, .bg-shell, .bg-card):not(button):not([role="button"]):not(.border-menu-border):not([role="menu"]):not(.agy-overlay) {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  border: 0 !important;
  box-shadow: none !important;
}

/* 2. Workspace pane titlebar toolbar, artifact editor header & PDF toolbar — dedicated glassToolbarOpacity */
html[data-agy-pure-theme] [data-testid="pane-titlebar-toolbar"]:not([data-side-panel-body] *):not([data-testid="overview-panel-host-sibling"] *),
html[data-agy-pure-theme] [data-testid="artifact-editor-header"]:not([data-side-panel-body] *):not([data-testid="overview-panel-host-sibling"] *),
html[data-agy-pure-theme] .pdf-toolbar:not([data-side-panel-body] *):not([data-testid="overview-panel-host-sibling"] *) {
  background-color: ${toolbarGlass.bg} !important;
  background-image: ${toolbarGlass.sheen} !important;
  -webkit-backdrop-filter: ${softGlassBackdrop} !important;
  backdrop-filter: ${softGlassBackdrop} !important;
  border-bottom: 1px solid ${softGlassRim} !important;
  box-shadow: ${softGlassTopBarShadow} !important;
}
html[data-agy-pure-theme] :is([data-testid="pane-titlebar-toolbar"], [data-testid="artifact-editor-header"], .pdf-toolbar) :is(.bg-sidebar, .bg-background, .bg-shell, .bg-card, .surface-glass):not(button):not([role="button"]):not([role="menu"]):not(.agy-overlay) {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}

/* Main workspace canvas, reading-friendly pattern & top-left corner vector watermark */
main[data-testid="main-content-body"] {
  background-color: ${hasWallpaper ? 'transparent' : t.canvas} !important;
  background-image: none !important;
}
[data-testid="conversation-view"],
.agy-home {
  background-color: ${hasWallpaper ? 'transparent' : t.canvas} !important;
  ${convBgCss}
}
${hasDecor && cornerArtUri ? `
@media (max-width: 1120px) {
  [data-testid="conversation-view"],
  .agy-home {
    background-size: ${!hasWallpaper && patternUri ? `116px 116px, ${patternMeta?.size || 'auto'}` : '116px 116px'} !important;
  }
}
@media (max-width: 860px) {
  [data-testid="conversation-view"],
  .agy-home {
    background-image: ${!hasWallpaper && patternUri ? `url("${patternUri}")` : 'none'} !important;
    background-repeat: ${!hasWallpaper && patternUri ? (patternMeta?.repeat || 'repeat') : 'no-repeat'} !important;
    background-position: ${!hasWallpaper && patternUri ? (patternMeta?.position || 'top left') : 'top left'} !important;
    background-size: ${!hasWallpaper && patternUri ? (patternMeta?.size || 'auto') : 'auto'} !important;
  }
}
` : ''}
${glassBlurPx > 0 ? `
/* Clear Chromium Backdrop Root trigger (mask-image) on autoscroll-viewport so in-chat glass blurs identically to outer panels */
html[data-agy-pure-theme] [data-testid="conversation-view"] [data-testid="autoscroll-viewport"] {
  -webkit-mask-image: none !important;
  mask-image: none !important;
}
` : ''}

/* 3. Left primary sidebar shell — dedicated glassSidebarOpacity, strictly single-layer */
html[data-agy-pure-theme] [data-testid="sidebar-split"] > aside,
html[data-agy-pure-theme] [data-testid="sidebar-split"] > div:first-child {
  position: relative !important;
  background-color: ${sidebarGlassBg} !important;
  ${sidebarBgCss}
  -webkit-backdrop-filter: ${softGlassBackdrop} !important;
  backdrop-filter: ${softGlassBackdrop} !important;
  border-right: 1px solid ${sidebarGlassRim} !important;
  box-shadow: ${sidebarGlassShadow} !important;
}
${hasDecor ? `
html[data-agy-pure-theme] [data-testid="sidebar-split"] > aside::before,
html[data-agy-pure-theme] [data-testid="sidebar-split"] > div:first-child::before {
  content: "" !important;
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  height: 2.5px !important;
  background: ${sidebarTopGrad} !important;
  opacity: 0.78 !important;
  pointer-events: none !important;
  z-index: 3 !important;
}
` : ''}
/* Prevent nested Antigravity .bg-sidebar / .bg-card / var(--sidebar) wrappers inside Left Sidebar from double-stacking */
html[data-agy-pure-theme] [data-testid="sidebar-split"] > :is(aside, div:first-child) * {
  --sidebar: transparent !important;
  --shell: transparent !important;
  --shell-canvas: transparent !important;
  --background: transparent !important;
  --content: transparent !important;
  --card: transparent !important;
  --onyx-raised: transparent !important;
  --vscode-sideBar-background: transparent !important;
  --sdk-sidebar-bg: transparent !important;
}
html[data-agy-pure-theme] [data-testid="sidebar-split"] > :is(aside, div:first-child) :is(.bg-sidebar, .bg-shell, .bg-background, .bg-content, .bg-card, .bg-onyx-well, .surface-glass, [data-testid="conversation-list-sidebar"], [data-testid="conversation-list-sidebar"] .bg-sidebar):not(button):not([role="button"]):not([role="menu"]):not([role="dialog"]):not(.agy-overlay),
html[data-agy-pure-theme] [data-testid="sidebar-split"] > :is(aside, div:first-child) > div:not([data-testid]),
html[data-agy-pure-theme] .agy-shell aside .bg-sidebar {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
html[data-agy-pure-theme] [data-testid="sidebar-split"] > :is(aside, div:first-child) .agy-sidebar-raised {
  background-color: ${innerDialogCardBg} !important;
  background-image: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  border: 1px solid ${softGlassRimSubtle} !important;
  box-shadow: none !important;
}

/* 4. Right overview panel, docked auxiliary side panel, floating overview & aux drawer — dedicated glassRightPanelOpacity */
html[data-agy-pure-theme] [data-testid="overview-panel-host-sibling"]:not([data-has-browser-hole="true"]),
html[data-agy-pure-theme] [data-side-panel-body]:not([data-has-browser-hole="true"]):not([data-testid="overview-panel-host-sibling"] *),
html[data-agy-pure-theme] [data-testid="overview-panel"]:not([data-testid="overview-panel-host-sibling"] *):not([data-side-panel-body] *):not(.animate-overview-panel *),
html[data-agy-pure-theme] .animate-overview-panel:not([data-has-browser-hole="true"]),
html[data-agy-pure-theme] .aux-drawer-popup:not([data-has-browser-hole="true"]),
html[data-agy-pure-theme] .pdf-sidebar:not([data-side-panel-body] *) {
  background-color: ${rightPanelGlass.bg} !important;
  background-image: ${rightPanelGlass.sheen} !important;
  -webkit-backdrop-filter: ${softGlassBackdrop} !important;
  backdrop-filter: ${softGlassBackdrop} !important;
  border-left: 1px solid ${softGlassRim} !important;
  box-shadow: ${softGlassRightPanelShadow} !important;
}
html[data-agy-pure-theme] .animate-overview-panel:not([data-has-browser-hole="true"]),
html[data-agy-pure-theme] .aux-drawer-popup:not([data-has-browser-hole="true"]) {
  border: 1px solid ${softGlassRim} !important;
  border-radius: ${rCard + 2}px !important;
  box-shadow: ${softGlassOverlayShadow} !important;
}
/* Clear ALL nested wrappers & surface tokens inside Right Overview / Aux Side Panel so glass NEVER double-stacks or leaks native blur */
html[data-agy-pure-theme] :is([data-testid="overview-panel-host-sibling"], [data-side-panel-body], .animate-overview-panel, .aux-drawer-popup, .pdf-sidebar) * {
  --sidebar: transparent !important;
  --shell: transparent !important;
  --shell-canvas: transparent !important;
  --background: transparent !important;
  --content: transparent !important;
  --card: transparent !important;
  --onyx-raised: transparent !important;
  --vscode-panel-background: transparent !important;
  --vscode-sideBar-background: transparent !important;
  --sdk-color-surface: transparent !important;
}
html[data-agy-pure-theme] :is([data-testid="overview-panel-host-sibling"], [data-side-panel-body], .animate-overview-panel, .aux-drawer-popup, .pdf-sidebar) :is([data-testid="overview-panel"], [data-side-panel-body], [data-testid="artifact-editor-header"], .pdf-toolbar, [data-testid="pane-titlebar-toolbar"], [data-testid="running-items-panel"], .bg-sidebar, .bg-background, .bg-shell, .bg-content, .bg-card, .bg-onyx-well, .bg-onyx-raised, .surface-glass, .surface-opaque, .monaco-editor, .monaco-editor-background, .monaco-editor .margin):not(button):not([role="button"]):not(input):not(select):not(textarea):not([role="menu"]):not([role="dialog"]):not(.agy-overlay) {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  border-left: 0 !important;
  box-shadow: none !important;
}
html[data-agy-pure-theme] [data-side-panel-strip] {
  background: transparent !important;
  background-image: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  border-bottom: 1px solid ${softGlassRim} !important;
}

/* 5. Bottom terminal panel & running items panel — dedicated glassTerminalOpacity, strictly single-layer */
html[data-agy-pure-theme] [data-testid="bottom-terminal-panel"],
html[data-agy-pure-theme] [data-testid="running-items-panel"]:not([data-side-panel-body] *):not([data-testid="overview-panel-host-sibling"] *) {
  background-color: ${terminalGlass.bg} !important;
  background-image: ${terminalGlass.sheen} !important;
  -webkit-backdrop-filter: ${softGlassBackdrop} !important;
  backdrop-filter: ${softGlassBackdrop} !important;
  border-top: 1px solid ${softGlassRim} !important;
  box-shadow: ${softGlassBottomPanelShadow} !important;
}
html[data-agy-pure-theme] [data-testid="running-items-panel"]:not([data-side-panel-body] *):not([data-testid="overview-panel-host-sibling"] *) {
  border: 1px solid ${softGlassRim} !important;
  border-radius: ${rCard}px !important;
}
html[data-agy-pure-theme] :is([data-testid="bottom-terminal-panel"], [data-testid="running-items-panel"]) * {
  --sidebar: transparent !important;
  --shell: transparent !important;
  --background: transparent !important;
  --content: transparent !important;
  --card: transparent !important;
  --vscode-panel-background: transparent !important;
}
html[data-agy-pure-theme] :is([data-testid="bottom-terminal-panel"], [data-testid="running-items-panel"]) :is(.xterm, .xterm-viewport, .xterm-screen, .bg-sidebar, .bg-background, .bg-shell, .bg-card, .bg-muted, .bg-onyx-well, .surface-glass):not(button):not([role="button"]):not(input):not([role="menu"]):not(.agy-overlay) {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}

/* 6. Bottom floating composer dock — dedicated glassComposerOpacity, strictly single-layer */
html[data-agy-pure-theme] [data-testid="agent-input-box"],
html[data-agy-pure-theme] #antigravity\\.agentSidePanelInputBox,
html[data-agy-pure-theme] .surface-composer,
html[data-agy-pure-theme] .agy-floating-composer-pill {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  border: 0 !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
html[data-agy-pure-theme] .surface-composer {
  padding: 0 !important;
  border-radius: ${rComposer}px !important;
}
/* Remove Antigravity's opaque bottom scroll-fade band directly behind the floating composer */
html[data-agy-pure-theme] [data-testid="conversation-view"] div.pointer-events-none.bottom-0:not([data-testid="conversation-navigator"]):not(.inset-y-0):not(.top-0),
html[data-agy-pure-theme] .absolute.bottom-0.z-10.pointer-events-none {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
}
html[data-agy-pure-theme] .surface-composer-card {
  position: relative !important;
  background-color: ${composerGlassBg} !important;
  background-image: ${composerGlassSheen} !important;
  -webkit-backdrop-filter: ${softGlassBackdrop} !important;
  backdrop-filter: ${softGlassBackdrop} !important;
  border: 1px solid ${composerGlassRim} !important;
  border-radius: ${rComposer}px !important;
  box-shadow: ${composerGlassShadow} !important;
  transition: background-color 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}
/* Clear inner Lexical editor & footer wrappers so ONLY .surface-composer-card paints the glass layer, while preserving any slash/listbox popups anchored inside */
html[data-agy-pure-theme] .surface-composer-card *:not([role="listbox"]):not([role="listbox"] *):not([role="menu"]):not([role="menu"] *):not([data-testid="slash-command-menu"]):not([data-testid="slash-command-menu"] *):not(.agy-overlay):not(.agy-overlay *):not(.typeahead-popover):not(.typeahead-popover *):not(#typeahead-menu):not(#typeahead-menu *) {
  --card: transparent !important;
  --background: transparent !important;
}
html[data-agy-pure-theme] .surface-composer-card > :is(div, form):not([data-testid]):not([role="listbox"]):not([role="menu"]):not(.agy-overlay):not(.typeahead-popover):not(:has([role="listbox"], [role="option"], [data-testid="slash-command-menu"])),
html[data-agy-pure-theme] .surface-composer-card div.relative.w-full:not([data-testid]):not([role="listbox"]):not([role="menu"]):not(.agy-overlay):not(.typeahead-popover),
html[data-agy-pure-theme] .surface-composer-card > .agy-composer-footer,
html[data-agy-pure-theme] .surface-composer-card > :is(.bg-card, .bg-background, .bg-sidebar, .bg-onyx-well):not([role="listbox"]):not([role="menu"]):not(.agy-overlay):not(.typeahead-popover):not(:has([role="listbox"], [role="option"], [data-testid="slash-command-menu"])),
html[data-agy-pure-theme] .surface-composer-card [data-lexical-editor="true"] {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  border: 0 !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
${hasDecor && composerBadgeUri ? `
html[data-agy-pure-theme] .surface-composer-card::after {
  content: "" !important;
  position: absolute !important;
  top: 8px !important;
  right: 11px !important;
  width: 17px !important;
  height: 17px !important;
  background: url("${composerBadgeUri}") center / contain no-repeat !important;
  opacity: 0.72 !important;
  pointer-events: none !important;
}
` : ''}
html[data-agy-pure-theme] .surface-composer-card:focus-within {
  border-color: ${composerGlassFocusRim} !important;
  box-shadow: ${composerGlassFocusShadow} !important;
}

/* 7. User message bubbles — dedicated glassBubbleOpacity (canonical clarity reference) */
html[data-agy-pure-theme] [data-testid="user-message-bubble"],
html[data-agy-pure-theme] .agy-user-bubble,
html[data-agy-pure-theme] [data-testid="user-input-step"]:not(:has([data-testid="user-message-bubble"])),
html[data-agy-pure-theme] [data-testid="user-message"]:not(:has([data-testid="user-message-bubble"])) {
  position: relative !important;
  background-color: ${bubbleGlassBg} !important;
  background-image: ${bubbleGlassSheen} !important;
  -webkit-backdrop-filter: ${softGlassBackdrop} !important;
  backdrop-filter: ${softGlassBackdrop} !important;
  border: 1px solid ${bubbleGlassRim} !important;
  border-radius: ${rBubbleGlass}px !important;
  box-shadow: ${bubbleGlassShadow} !important;
  color: var(--foreground) !important;
  transition: background-color 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}
html[data-agy-pure-theme] [data-testid="user-message-bubble"] *,
html[data-agy-pure-theme] .agy-user-bubble * {
  --card: transparent !important;
}
html[data-agy-pure-theme] [data-testid="user-message-bubble"]:hover,
html[data-agy-pure-theme] .agy-user-bubble:hover,
html[data-agy-pure-theme] [data-testid="user-input-step"]:not(:has([data-testid="user-message-bubble"])):hover,
html[data-agy-pure-theme] [data-testid="user-message"]:not(:has([data-testid="user-message-bubble"])):hover {
  border-color: ${bubbleGlassRimHover} !important;
  box-shadow: ${bubbleGlassShadowHover} !important;
}
${responseGlassCss}
/* 8. Assistant cards & conversation panels — dedicated glassCardsOpacity (luminance-matched neutral crystal) */
html[data-agy-pure-theme] [data-testid="changed-files-card"],
html[data-agy-pure-theme] .agy-takeover-card {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  border: 0 !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
html[data-agy-pure-theme] .artifact-card,
html[data-agy-pure-theme] [data-testid="artifact-card"],
html[data-agy-pure-theme] [data-testid="bubble-artifact-card"],
html[data-agy-pure-theme] [data-testid="step-plan"],
html[data-agy-pure-theme] [data-testid="changed-files-card"] > div:not(:has([data-testid="changed-files-card-header"])),
html[data-agy-pure-theme] [data-testid="changed-files-card-header"],
html[data-agy-pure-theme] [data-testid="queued-messages-card"],
html[data-agy-pure-theme] [data-testid="interaction-takeover-card"],
html[data-agy-pure-theme] .agy-takeover-frame,
html[data-agy-pure-theme] [data-testid="cleared-step-notice"],
html[data-agy-pure-theme] [data-testid="system-message-row"],
html[data-agy-pure-theme] .agy-card:not([role="dialog"] *):not([data-testid="side-question-panel"] *):not([data-side-panel-body] *):not([data-testid="overview-panel-host-sibling"] *),
html[data-agy-pure-theme] .agy-callout,
html[data-agy-pure-theme] .agy-tip-card,
html[data-agy-pure-theme] .comment-card,
html[data-agy-pure-theme] [data-testid^="ask-"][data-testid$="-entry-readonly"],
html[data-agy-pure-theme] .agy-sheet .rounded-xl.bg-card:not(.animate-overview-panel):not([role="dialog"] *):not([data-side-panel-body] *):not([data-testid="overview-panel-host-sibling"] *):not([data-testid="artifact-card"] *):not([data-testid="bubble-artifact-card"] *):not([data-testid="step-plan"] *):not([data-testid="changed-files-card"]):not([data-testid="changed-files-card"] *):not([data-testid="queued-messages-card"] *):not([data-testid="interaction-takeover-card"] *) {
  background-color: ${cardsGlass.bg} !important;
  background-image: ${cardsGlass.sheen} !important;
  -webkit-backdrop-filter: ${softGlassBackdrop} !important;
  backdrop-filter: ${softGlassBackdrop} !important;
  border: 1px solid ${softGlassRimSubtle} !important;
  border-radius: ${rAssistantCard}px !important;
  box-shadow: ${softGlassSubtleCardShadow} !important;
}
/* Prevent nested .bg-card / .bg-background / var(--card) wrappers inside composite assistant cards from double-stacking */
html[data-agy-pure-theme] :is(.artifact-card, [data-testid="artifact-card"], [data-testid="bubble-artifact-card"], [data-testid="step-plan"], [data-testid="changed-files-card"], [data-testid="queued-messages-card"], [data-testid="interaction-takeover-card"], .agy-takeover-frame) * {
  --card: transparent !important;
  --background: transparent !important;
  --onyx-raised: transparent !important;
}
html[data-agy-pure-theme] :is(.artifact-card, [data-testid="artifact-card"], [data-testid="bubble-artifact-card"], [data-testid="step-plan"], [data-testid="queued-messages-card"], [data-testid="interaction-takeover-card"], .agy-takeover-frame) :is(.bg-card, .bg-background, .bg-muted, .bg-onyx-well, .surface-glass):not(button):not([role="button"]):not(input):not(select):not(textarea):not([role="menu"]):not(.agy-overlay):not([data-diff]) {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}

/* 10. Floating dialogs, settings modals, slash-command / typeahead popups, menus, listboxes, popovers, model selector, fastpick & toasts — dedicated glassOverlayOpacity (1:1 unified clarity standard, 0–100%, zero hidden blur/inflation) */
html[data-agy-pure-theme] .agy-overlay,
html[data-agy-pure-theme] .surface-glass:not(.agy-overlay *):not([role="dialog"] *):not(.agy-dialog *):not([data-side-panel-body] *):not([data-testid="overview-panel-host-sibling"] *):not([data-testid="sidebar-split"] > :is(aside, div:first-child) *):not([data-testid="bottom-terminal-panel"] *):not([data-testid="artifact-card"] *):not([data-testid="step-plan"] *),
html[data-agy-pure-theme] .surface-opaque:not(.agy-overlay *):not([role="dialog"] *):not(.agy-dialog *):not([data-side-panel-body] *):not([data-testid="overview-panel-host-sibling"] *):not([data-testid="sidebar-split"] > :is(aside, div:first-child) *):not([data-testid="bottom-terminal-panel"] *):not([data-testid="artifact-card"] *):not([data-testid="step-plan"] *),
html[data-agy-pure-theme] [data-testid="model-selector-panel"]:not(.agy-overlay *),
html[data-agy-pure-theme] [data-testid="permissions-menu"]:not(.agy-overlay *),
html[data-agy-pure-theme] [data-testid="context-menu-popup"]:not(.agy-overlay *),
html[data-agy-pure-theme] [data-testid="context-menu-submenu-popup"]:not(.agy-overlay *),
html[data-agy-pure-theme] [data-testid="side-question-panel"],
html[data-agy-pure-theme] [data-hover-card-popup],
html[data-agy-pure-theme] [data-peek-surface],
html[data-agy-pure-theme] [data-radix-popper-content-wrapper] :is([role="menu"], [role="listbox"]):not(.agy-overlay *):not([data-testid="slash-command-menu"] *),
html[data-agy-pure-theme] [data-base-ui-portal] :is([role="menu"], [role="listbox"]):not(.agy-overlay *):not([data-testid="slash-command-menu"] *),
html[data-agy-pure-theme] [data-floating-ui-portal] :is([role="menu"], [role="listbox"]):not(.agy-overlay *):not([data-testid="slash-command-menu"] *),
html[data-agy-pure-theme] [data-base-ui-portal] [data-side]:not([role="presentation"]):not([role="tooltip"]):not([data-hover-card-popup]):not(:has(> [data-side])):not(:has(.agy-overlay)):not(.agy-overlay *),
html[data-agy-pure-theme] :is([data-base-ui-portal], [data-floating-ui-portal], [data-radix-popper-content-wrapper]) :is([class*="bg-"], [class*="border"], [class*="shadow-"], .rounded-lg, .rounded-xl, .rounded-2xl):has([role="listbox"], [role="option"]):not([role="presentation"]):not([role="dialog"]):not([role="listbox"]):not([role="option"]):not(.inset-0):not(:has([role="dialog"])):not(:has(.agy-overlay)):not(.agy-overlay *):not([data-testid="slash-command-menu"] *),
html[data-agy-pure-theme] [role="dialog"]:not(.agy-overlay),
html[data-agy-pure-theme] .agy-dialog,
html[data-agy-pure-theme] [role="menu"]:not(.agy-overlay):not(.agy-overlay *),
html[data-agy-pure-theme] [role="listbox"]:not(.agy-overlay):not(.agy-overlay *):not([role="dialog"] *):not(.agy-dialog *):not(.agy-fastpick):not(.agy-fastpick *):not([data-testid="fastpick"]):not([data-testid="fastpick"] *):not([data-testid="slash-command-menu"]):not([data-testid="slash-command-menu"] *):not([data-testid="slash-command-popover"]):not([data-testid="slash-command-popover"] *):not([data-testid="typeahead-menu"]):not([data-testid="typeahead-menu"] *):not([data-testid="command-picker"]):not([data-testid="command-picker"] *):not([data-testid="mention-menu"]):not([data-testid="mention-menu"] *):not([data-testid="model-selector-panel"]):not([data-testid="model-selector-panel"] *):not([data-testid="side-question-panel"] *):not(.quick-input-widget *):not(.typeahead-popover):not(.typeahead-popover *):not(#typeahead-menu *):not(.surface-glass *):not(.surface-opaque *):not([data-base-ui-portal] [data-side] *),
html[data-agy-pure-theme] .agy-fastpick,
html[data-agy-pure-theme] [data-testid="fastpick"],
html[data-agy-pure-theme] [data-testid="slash-command-menu"],
html[data-agy-pure-theme] [data-testid="slash-command-popover"],
html[data-agy-pure-theme] [data-testid="typeahead-menu"],
html[data-agy-pure-theme] [data-testid="command-picker"],
html[data-agy-pure-theme] [data-testid="mention-menu"],
html[data-agy-pure-theme] .typeahead-popover,
html[data-agy-pure-theme] #typeahead-menu:not(:has(> :is(div, ul))),
html[data-agy-pure-theme] #typeahead-menu > :is(div, ul):not([role="option"]),
html[data-agy-pure-theme] [aria-label="Typeahead menu"]:not(.agy-overlay *):not([data-testid="slash-command-menu"] *),
html[data-agy-pure-theme] [aria-label="补全菜单"]:not(.agy-overlay *):not([data-testid="slash-command-menu"] *),
html[data-agy-pure-theme] [aria-label="Command picker"]:not(.agy-overlay *):not([data-testid="slash-command-menu"] *),
html[data-agy-pure-theme] [aria-label="命令选择器"]:not(.agy-overlay *):not([data-testid="slash-command-menu"] *),
html[data-agy-pure-theme] [data-testid="agent-input-box"] > div:has([role="listbox"], [role="option"]):not(:has([data-lexical-editor="true"])):not(.surface-composer-card):not(:has(.surface-composer-card)):not(:has(.agy-overlay)):not(:has([data-testid="slash-command-menu"])),
html[data-agy-pure-theme] .surface-composer-card > div:has([role="listbox"], [role="option"]):not(:has([data-lexical-editor="true"])):not(.agy-composer-footer):not(:has(.agy-overlay)):not(:has([data-testid="slash-command-menu"])),
html[data-agy-pure-theme] .quick-input-widget,
html[data-agy-pure-theme] [data-testid="title-menu-bar"] .border-menu-border,
html[data-agy-pure-theme] .agy-toast,
html[data-agy-pure-theme] .toast-root,
html[data-agy-pure-theme] .floating-comment-card,
html[data-agy-pure-theme] [data-testid="conversation-navigator-group-card"] {
  background-color: ${overlayGlass.bg} !important;
  background-image: ${overlayGlass.sheen} !important;
  -webkit-backdrop-filter: ${softGlassBackdrop} !important;
  backdrop-filter: ${softGlassBackdrop} !important;
  border: 1px solid ${softGlassRim} !important;
  border-radius: ${rCard + 2}px !important;
  box-shadow: ${softGlassOverlayShadow} !important;
  color: var(--foreground) !important;
}
/* Clear nested wrappers inside overlays, dialogs & slash-command popups so floating panels stay strictly single-layer */
html[data-agy-pure-theme] :is(.agy-overlay, [role="dialog"], .agy-dialog, [data-testid="side-question-panel"], .agy-fastpick, [data-testid="fastpick"], [data-testid="slash-command-menu"], [data-testid="slash-command-popover"], [data-testid="typeahead-menu"], [data-testid="command-picker"], [data-testid="mention-menu"], .typeahead-popover, #typeahead-menu > :is(div, ul), [role="listbox"], .quick-input-widget) * {
  --background: transparent !important;
  --sidebar: transparent !important;
  --shell: transparent !important;
  --card: transparent !important;
  --popover: transparent !important;
  --onyx-raised: transparent !important;
  --color-background: transparent !important;
  --color-card: transparent !important;
  --color-popover: transparent !important;
}
html[data-agy-pure-theme] .agy-overlay [role="menu"]:not(.agy-overlay),
html[data-agy-pure-theme] .agy-overlay [role="listbox"]:not(.agy-overlay),
html[data-agy-pure-theme] .agy-overlay [data-testid="model-selector-panel"],
html[data-agy-pure-theme] .agy-overlay [data-testid="permissions-menu"],
html[data-agy-pure-theme] :is([data-testid="slash-command-menu"], [data-testid="slash-command-popover"], [data-testid="typeahead-menu"], [data-testid="command-picker"], [data-testid="mention-menu"], .typeahead-popover, #typeahead-menu > div, .agy-fastpick, [data-testid="fastpick"], [data-base-ui-portal] [data-side]:not([role="presentation"]):not([role="listbox"]), :is([data-base-ui-portal], [data-floating-ui-portal], [data-radix-popper-content-wrapper]) :is([class*="bg-"], [class*="border"], [class*="shadow-"], .rounded-lg, .rounded-xl, .rounded-2xl):not([role="presentation"]):not([role="listbox"])) [role="listbox"] {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  border: 0 !important;
  box-shadow: none !important;
}
html[data-agy-pure-theme] :is(.agy-overlay, [role="dialog"], .agy-dialog, [data-testid="side-question-panel"], .agy-fastpick, [data-testid="fastpick"], [data-testid="slash-command-menu"], [data-testid="slash-command-popover"], [data-testid="typeahead-menu"], [data-testid="command-picker"], [data-testid="mention-menu"], .typeahead-popover, #typeahead-menu > :is(div, ul), [role="listbox"], .quick-input-widget) :is(.bg-background, .bg-sidebar, .bg-shell, .bg-card, .bg-popover, .bg-onyx-well, .bg-onyx-raised, .surface-glass, .surface-opaque):not(button):not([role="button"]):not([role="option"]):not([role="menuitem"]):not([role="menuitemradio"]):not(.agy-overlay-item):not(input):not(select):not(textarea):not([role="menu"]):not(.agy-overlay) {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
/* Theme-synced items, active selection highlight, search inputs & keycaps inside Slash Command / Listbox / Overlay popups */
html[data-agy-pure-theme] :is([data-testid="slash-command-menu"], [data-testid="slash-command-popover"], [data-testid="typeahead-menu"], [data-testid="command-picker"], [data-testid="mention-menu"], .typeahead-popover, #typeahead-menu, [role="listbox"], .agy-overlay, .agy-fastpick, [data-testid="fastpick"], .quick-input-widget) :is([role="option"], [role="menuitem"], [role="menuitemradio"], .agy-overlay-item) {
  position: relative !important;
  border-radius: ${rControl}px !important;
  color: var(--foreground) !important;
  transition: background-color 120ms ease, color 120ms ease, box-shadow 120ms ease !important;
}
html[data-agy-pure-theme] :is([data-testid="slash-command-menu"], [data-testid="slash-command-popover"], [data-testid="typeahead-menu"], [data-testid="command-picker"], [data-testid="mention-menu"], .typeahead-popover, #typeahead-menu, [role="listbox"], .agy-overlay, .agy-fastpick, [data-testid="fastpick"], .quick-input-widget) :is([role="option"], [role="menuitem"], [role="menuitemradio"], .agy-overlay-item):is(:hover, [data-highlighted], [data-active="true"]) {
  background-color: ${t.hoverWash} !important;
  color: var(--foreground) !important;
}
html[data-agy-pure-theme] :is([data-testid="slash-command-menu"], [data-testid="slash-command-popover"], [data-testid="typeahead-menu"], [data-testid="command-picker"], [data-testid="mention-menu"], .typeahead-popover, #typeahead-menu, [role="listbox"], .agy-overlay, .agy-fastpick, [data-testid="fastpick"], .quick-input-widget) :is([role="option"], [role="menuitem"], [role="menuitemradio"], .agy-overlay-item):is([aria-selected="true"], [data-selected="true"], [data-selected=""], .selected, [aria-current="true"]) {
  background-color: ${t.primarySoft} !important;
  color: var(--foreground) !important;
  box-shadow: inset 0 0 0 1px ${t.primaryRing} !important;
}
html[data-agy-pure-theme] :is([data-testid="slash-command-menu"], [data-testid="slash-command-popover"], [data-testid="typeahead-menu"], [data-testid="command-picker"], [data-testid="mention-menu"], .typeahead-popover, #typeahead-menu, [role="listbox"], .agy-fastpick, [data-testid="fastpick"], .quick-input-widget) [role="option"]:is([aria-selected="true"], [data-selected="true"], [data-selected=""], .selected)::before {
  content: "" !important;
  position: absolute !important;
  left: 3px !important;
  top: 5px !important;
  bottom: 5px !important;
  width: 2.5px !important;
  border-radius: 999px !important;
  background: var(--primary) !important;
  pointer-events: none !important;
}
html[data-agy-pure-theme] :is([data-testid="slash-command-menu"], [data-testid="slash-command-popover"], [data-testid="typeahead-menu"], [data-testid="command-picker"], [data-testid="mention-menu"], .typeahead-popover, #typeahead-menu, [role="listbox"], .agy-overlay, .agy-fastpick, [data-testid="fastpick"], .quick-input-widget) :is(kbd, .agy-shortcut-keycap) {
  background-color: ${innerDialogCardBg} !important;
  border: 1px solid ${softGlassRimSubtle} !important;
  color: var(--secondary-foreground) !important;
}
html[data-agy-pure-theme] :is([data-testid="slash-command-menu"], [data-testid="slash-command-popover"], [data-testid="typeahead-menu"], [data-testid="command-picker"], [data-testid="mention-menu"], .typeahead-popover, #typeahead-menu, [role="listbox"], .agy-fastpick, [data-testid="fastpick"], .quick-input-widget) :is(input[type="text"], input[type="search"], input:not([type])) {
  background-color: ${innerDialogCardBg} !important;
  border: 1px solid ${softGlassRimSubtle} !important;
  color: var(--foreground) !important;
  border-radius: ${rControl}px !important;
}
html[data-agy-pure-theme] :is([data-testid="slash-command-menu"], [data-testid="slash-command-popover"], [data-testid="typeahead-menu"], [data-testid="command-picker"], [data-testid="mention-menu"], .typeahead-popover, #typeahead-menu, [role="listbox"], .agy-fastpick, [data-testid="fastpick"], .quick-input-widget) :is(input[type="text"], input[type="search"], input:not([type])):focus {
  border-color: var(--primary) !important;
  outline: none !important;
}
html[data-agy-pure-theme] :is([role="dialog"], .agy-dialog, [data-testid="side-question-panel"]) :is(.agy-card, .rounded-xl.bg-card) {
  background-color: ${innerDialogCardBg} !important;
  background-image: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  border: 1px solid ${softGlassRimSubtle} !important;
  box-shadow: none !important;
}

/* Conversation rows base geometry */
[data-testid="conversation-row-sidebar"] {
  position: relative !important;
  border-radius: ${rControl}px !important;
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease !important;
}
[data-testid="conversation-row-sidebar"]:hover {
  background-color: ${t.sidebarMuted} !important;
  color: var(--foreground) !important;
}
[data-testid="conversation-row-sidebar"]:is([data-selected="true"], [aria-current="page"], [data-active="true"], .bg-sidebar-secondary, .bg-onyx-selected) {
  background-color: ${t.primarySoft} !important;
  color: var(--foreground) !important;
  font-weight: 600 !important;
  box-shadow: inset 0 0 0 1px ${t.primaryRing} !important;
}
[data-testid="conversation-row-sidebar"]:is([data-selected="true"], [aria-current="page"], [data-active="true"], .bg-sidebar-secondary, .bg-onyx-selected)::before {
  content: "" !important;
  position: absolute !important;
  left: 3px !important;
  top: 5px !important;
  bottom: 5px !important;
  width: 3.5px !important;
  border-radius: 999px !important;
  background: var(--primary) !important;
  pointer-events: none !important;
}
`;
}

function buildSidebarAndUiDifferentiationCss(t, { sidebarAccents, cornerRadius, glass }) {
  if (!sidebarAccents) return '';
  const sp = t.sidebarPalette;
  const rControl = Math.max(6, Math.round(cornerRadius * 0.72));
  const p = sp.projects;

  return `
/* ============================================================================
   Left Sidebar & Workspace Semantic Color / Icon Differentiation
   ============================================================================ */

/* 1. Primary Action: New Conversation stands out with accent pill & colored icon */
[data-testid="new-conversation-button"],
[data-testid="sidebar-split"] > aside .new-chat-btn {
  background-color: ${sp.navNewBg} !important;
  border: 1px solid ${sp.navNewBorder} !important;
  border-radius: ${rControl}px !important;
  color: var(--foreground) !important;
  font-weight: 600 !important;
  transition: background-color 140ms ease, border-color 140ms ease !important;
}
[data-testid="new-conversation-button"]:hover,
[data-testid="sidebar-split"] > aside .new-chat-btn:hover {
  background-color: ${t.primarySoft} !important;
  border-color: ${sp.navNew} !important;
}
[data-testid="new-conversation-button"] svg,
[data-testid="sidebar-split"] > aside .new-chat-btn svg {
  color: ${sp.navNew} !important;
}

/* 2. Automations (Amber) & Customizations / 3rd Nav Item (Violet) icon color-coding */
[data-testid="automations-button"] {
  border-radius: ${rControl}px !important;
  transition: background-color 140ms ease, color 140ms ease !important;
}
[data-testid="automations-button"] svg {
  color: ${sp.navAuto} !important;
}
[data-testid="automations-button"]:hover {
  background-color: ${sp.navAutoBg} !important;
  color: var(--foreground) !important;
}

[data-testid="plugins-button"],
[data-testid="sidebar-navigation-items"] > :nth-child(3) :is(button, a),
[data-testid="sidebar-navigation-items"] > :is(button, a):nth-child(3) {
  border-radius: ${rControl}px !important;
  transition: background-color 140ms ease, color 140ms ease !important;
}
[data-testid="plugins-button"] svg,
[data-testid="sidebar-navigation-items"] > :nth-child(3) svg {
  color: ${sp.navCustom} !important;
}
[data-testid="plugins-button"]:hover,
[data-testid="sidebar-navigation-items"] > :nth-child(3) :is(button, a):hover,
[data-testid="sidebar-navigation-items"] > :is(button, a):nth-child(3):hover {
  background-color: ${sp.navCustomBg} !important;
  color: var(--foreground) !important;
}

[data-testid="sidebar-search-button"]:hover {
  color: ${sp.navSearch} !important;
}
[data-testid="settings-button"] svg {
  color: ${sp.navSettings} !important;
}

/* 3. Pinned Section Header — restrained amber dot & label without heavy pill clutter */
[data-testid="pinned-section-header"] {
  position: relative !important;
  padding: 4px 8px 4px 18px !important;
  border-radius: 6px !important;
  background-color: transparent !important;
  color: ${sp.pinned} !important;
  font-weight: 600 !important;
  margin-bottom: 2px !important;
}
[data-testid="pinned-section-header"]::before {
  content: "" !important;
  position: absolute !important;
  left: 7px !important;
  top: 50% !important;
  width: 6px !important;
  height: 6px !important;
  border-radius: 999px !important;
  transform: translateY(-50%) !important;
  background-color: ${sp.pinned} !important;
}

/* 4. Project / Workspace Headers — distinct tinted strip + 5-color rotating folder accents */
[data-testid="project-header"] {
  position: relative !important;
  margin-top: 6px !important;
  margin-bottom: 2px !important;
  padding: 5px 8px 5px 11px !important;
  border-radius: 7px !important;
  background-color: ${t.sidebarMuted} !important;
  color: var(--foreground) !important;
  font-weight: 600 !important;
  border-left: 2.5px solid ${p[0]} !important;
}
[data-testid="project-header"] svg,
[data-testid="project-header"] [data-testid="project-header-icon"] {
  color: ${p[0]} !important;
}
[data-testid="project-header"]:nth-child(5n+2 of [data-testid="project-header"]),
.sidebar-project-group:nth-child(5n+2 of .sidebar-project-group) [data-testid="project-header"] {
  border-left-color: ${p[1]} !important;
}
[data-testid="project-header"]:nth-child(5n+2 of [data-testid="project-header"]) svg,
[data-testid="project-header"]:nth-child(5n+2 of [data-testid="project-header"]) [data-testid="project-header-icon"],
.sidebar-project-group:nth-child(5n+2 of .sidebar-project-group) [data-testid="project-header"] svg,
.sidebar-project-group:nth-child(5n+2 of .sidebar-project-group) [data-testid="project-header"] [data-testid="project-header-icon"] {
  color: ${p[1]} !important;
}
[data-testid="project-header"]:nth-child(5n+3 of [data-testid="project-header"]),
.sidebar-project-group:nth-child(5n+3 of .sidebar-project-group) [data-testid="project-header"] {
  border-left-color: ${p[2]} !important;
}
[data-testid="project-header"]:nth-child(5n+3 of [data-testid="project-header"]) svg,
[data-testid="project-header"]:nth-child(5n+3 of [data-testid="project-header"]) [data-testid="project-header-icon"],
.sidebar-project-group:nth-child(5n+3 of .sidebar-project-group) [data-testid="project-header"] svg,
.sidebar-project-group:nth-child(5n+3 of .sidebar-project-group) [data-testid="project-header"] [data-testid="project-header-icon"] {
  color: ${p[2]} !important;
}
[data-testid="project-header"]:nth-child(5n+4 of [data-testid="project-header"]),
.sidebar-project-group:nth-child(5n+4 of .sidebar-project-group) [data-testid="project-header"] {
  border-left-color: ${p[3]} !important;
}
[data-testid="project-header"]:nth-child(5n+4 of [data-testid="project-header"]) svg,
[data-testid="project-header"]:nth-child(5n+4 of [data-testid="project-header"]) [data-testid="project-header-icon"],
.sidebar-project-group:nth-child(5n+4 of .sidebar-project-group) [data-testid="project-header"] svg,
.sidebar-project-group:nth-child(5n+4 of .sidebar-project-group) [data-testid="project-header"] [data-testid="project-header-icon"] {
  color: ${p[3]} !important;
}
[data-testid="project-header"]:nth-child(5n+5 of [data-testid="project-header"]),
.sidebar-project-group:nth-child(5n+5 of .sidebar-project-group) [data-testid="project-header"] {
  border-left-color: ${p[4]} !important;
}
[data-testid="project-header"]:nth-child(5n+5 of [data-testid="project-header"]) svg,
[data-testid="project-header"]:nth-child(5n+5 of [data-testid="project-header"]) [data-testid="project-header-icon"],
.sidebar-project-group:nth-child(5n+5 of .sidebar-project-group) [data-testid="project-header"] svg,
.sidebar-project-group:nth-child(5n+5 of .sidebar-project-group) [data-testid="project-header"] [data-testid="project-header-icon"] {
  color: ${p[4]} !important;
}

/* 5. Inactive conversation rows get subtle indent dot; running rows get emerald accent */
[data-testid="conversation-row-sidebar"]:not([data-selected="true"]):not([aria-current="page"]):not([data-active="true"]):not(.bg-sidebar-secondary):not(.bg-onyx-selected) {
  padding-left: 18px !important;
}
[data-testid="conversation-row-sidebar"]:not([data-selected="true"]):not([aria-current="page"]):not([data-active="true"]):not(.bg-sidebar-secondary):not(.bg-onyx-selected)::before {
  content: "" !important;
  position: absolute !important;
  left: 7px !important;
  top: 50% !important;
  width: 4.5px !important;
  height: 4.5px !important;
  border-radius: 999px !important;
  transform: translateY(-50%) !important;
  background-color: var(--muted-foreground) !important;
  opacity: 0.42 !important;
  transition: opacity 140ms ease, background-color 140ms ease !important;
  pointer-events: none !important;
}
[data-testid="conversation-row-sidebar"]:not([data-selected="true"]):hover::before {
  opacity: 0.92 !important;
  background-color: var(--primary) !important;
}
[data-testid="conversation-row-sidebar"]:is([data-running="true"], :has([data-testid="status-loading-spinner"])) {
  background-color: ${sp.runningBg} !important;
  color: var(--foreground) !important;
}
[data-testid="conversation-row-sidebar"]:is([data-running="true"], :has([data-testid="status-loading-spinner"]))::before {
  content: "" !important;
  position: absolute !important;
  left: 3px !important;
  top: 5px !important;
  bottom: 5px !important;
  width: 3.5px !important;
  height: auto !important;
  transform: none !important;
  border-radius: 999px !important;
  background-color: ${sp.running} !important;
  opacity: 1 !important;
}

/* 6. Overview Panel color-coded row icons */
[data-testid="overview-panel-row-review"] svg,
[data-testid="overview-panel-row-review-detail"] svg {
  color: ${sp.navAuto} !important;
  opacity: 0.95 !important;
}
[data-testid="overview-panel-row-files"] svg {
  color: ${sp.navNew} !important;
  opacity: 0.95 !important;
}
[data-testid="overview-panel-row-terminal"] svg {
  color: ${sp.running} !important;
  opacity: 0.95 !important;
}
[data-testid="overview-panel-row-plugins"] svg {
  color: ${sp.navCustom} !important;
  opacity: 0.95 !important;
}

/* 7. Collapsible thinking / tool / worked-for pills with subtle color dots & Soft-Light Glass sheen */
html[data-agy-pure-theme] [data-testid="thinking-collapsible-trigger"],
html[data-agy-pure-theme] [data-testid="tool-group-collapsible"],
html[data-agy-pure-theme] [data-testid="worked-for-collapsible"] {
  position: relative !important;
  padding: 3px 10px 3px 20px !important;
  border-radius: 999px !important;
  background-color: ${glass.cardsGlass.bg} !important;
  background-image: ${glass.cardsGlass.sheen} !important;
  -webkit-backdrop-filter: ${glass.softGlassBackdrop} !important;
  backdrop-filter: ${glass.softGlassBackdrop} !important;
  border: 1px solid ${glass.softGlassRimSubtle} !important;
  box-shadow: inset 0 1px 0 ${glass.softGlassRim} !important;
  color: var(--secondary-foreground) !important;
  font-weight: 500 !important;
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease !important;
}
[data-testid="thinking-collapsible-trigger"]::before,
[data-testid="tool-group-collapsible"]::before,
[data-testid="worked-for-collapsible"]::before {
  content: "" !important;
  position: absolute !important;
  left: 8px !important;
  top: 50% !important;
  width: 6px !important;
  height: 6px !important;
  border-radius: 999px !important;
  transform: translateY(-50%) !important;
  pointer-events: none !important;
}
[data-testid="thinking-collapsible-trigger"]::before {
  background-color: ${sp.navCustom} !important;
}
[data-testid="tool-group-collapsible"]::before {
  background-color: ${sp.navSearch} !important;
}
[data-testid="worked-for-collapsible"]::before {
  background-color: ${sp.running} !important;
}
[data-testid="thinking-collapsible-trigger"]:hover,
[data-testid="tool-group-collapsible"]:hover,
[data-testid="worked-for-collapsible"]:hover {
  border-color: ${t.borderSubtle} !important;
  color: var(--foreground) !important;
}
`;
}

function buildTypographyAndMarkdownCss(t, { dark = false, cornerRadius, proseLineHeight, dividerUri, headingMarkUri = '', sidebarAccents, glass }) {
  const rCode = Math.max(8, cornerRadius - 1);
  const rTable = Math.max(8, cornerRadius - 1);
  // Subtle single-layer translucent wash for table & code headers — zero opaque double-stacking!
  const tableHeaderBg = dark ? 'rgba(255, 255, 255, 0.065)' : 'rgba(15, 23, 42, 0.035)';
  const codeHeaderBg = dark ? 'rgba(255, 255, 255, 0.055)' : 'rgba(15, 23, 42, 0.03)';

  return `
/* Reading rhythm, semantic green inline code, syntax blocks, & structured headings */
[data-testid="planner-response-text"],
[data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
  max-width: 100% !important;
  min-width: 0 !important;
  box-sizing: border-box !important;
  overflow-x: clip !important;
  line-height: ${proseLineHeight} !important;
}
[data-testid="planner-response-text"] p,
[data-testid="planner-response-text"] li {
  line-height: ${proseLineHeight} !important;
}
${sidebarAccents ? `
${headingMarkUri ? `
:is([data-testid="planner-response-text"], [data-testid="artifact-view"]) h2 {
  border-left: 0 !important;
  padding-left: 22px !important;
  padding-bottom: 5px !important;
  border-bottom: 1px solid ${t.borderHairline} !important;
  background: url("${headingMarkUri}") left 1px top 0.36em / 14px 14px no-repeat !important;
}
` : `
:is([data-testid="planner-response-text"], [data-testid="artifact-view"]) h2 {
  border-left: 3px solid var(--primary) !important;
  padding-left: 10px !important;
  padding-bottom: 4px !important;
  border-bottom: 1px solid ${t.borderHairline} !important;
}
`}
:is([data-testid="planner-response-text"], [data-testid="artifact-view"]) h3 {
  color: color-mix(in srgb, var(--primary) 42%, var(--foreground)) !important;
}
` : ''}
${t.listMarker ? `
:is([data-testid="planner-response-text"], [data-testid="artifact-view"]) li::marker {
  color: var(--primary);
}
` : ''}
${t.secondaryAccent ? `
:is([data-testid="planner-response-text"], [data-testid="artifact-view"]) a:not([data-testid="entity-pill"]):not(.inline-pill):not([data-testid="resource-link"]) {
  text-decoration-color: ${rgba(t.secondaryAccent, 0.8)} !important;
  text-decoration-thickness: 1.5px !important;
}
` : ''}
:is([data-testid="planner-response-text"], [data-testid="artifact-view"]) a:not([data-testid="entity-pill"]):not(.inline-pill):not([data-testid="resource-link"]) {
  color: var(--link);
  text-underline-offset: 3px !important;
}
html[data-agy-pure-theme] [data-testid="planner-response-text"] blockquote,
html[data-agy-pure-theme] [data-testid="agent-response"] blockquote,
html[data-agy-pure-theme] [data-testid="artifact-view"] blockquote {
  background-color: ${glass.cardsGlass.bg} !important;
  background-image: ${glass.cardsGlass.sheen} !important;
  -webkit-backdrop-filter: ${glass.softGlassBackdrop} !important;
  backdrop-filter: ${glass.softGlassBackdrop} !important;
  border: 1px solid ${glass.softGlassRimSubtle} !important;
  border-left: 3px solid ${t.blockquoteBorder} !important;
  border-radius: ${rCode}px !important;
  padding: 8px 14px !important;
  box-shadow: ${glass.softGlassSubtleCardShadow} !important;
  color: var(--secondary-foreground);
  max-width: 100% !important;
  box-sizing: border-box !important;
}
html[data-agy-pure-theme] [data-testid="planner-response-text"] .markdown-alert,
html[data-agy-pure-theme] [data-testid="agent-response"] .markdown-alert,
html[data-agy-pure-theme] [data-testid="artifact-view"] .markdown-alert {
  background-color: ${glass.cardsGlass.bg} !important;
  background-image: ${glass.cardsGlass.sheen} !important;
  -webkit-backdrop-filter: ${glass.softGlassBackdrop} !important;
  backdrop-filter: ${glass.softGlassBackdrop} !important;
  border: 1px solid ${glass.softGlassRimSubtle} !important;
  border-radius: ${rCode}px !important;
  box-shadow: ${glass.softGlassSubtleCardShadow} !important;
}
html[data-agy-pure-theme] [data-testid="planner-response-text"] .markdown-alert-tip,
html[data-agy-pure-theme] [data-testid="agent-response"] .markdown-alert-tip,
html[data-agy-pure-theme] [data-testid="artifact-view"] .markdown-alert-tip {
  border-left: 3px solid var(--success) !important;
  background-image: linear-gradient(135deg, ${t.editor.diffInsertedLine} 0%, transparent 56%), ${glass.cardsGlass.sheen} !important;
}
:is([data-testid="planner-response-text"], [data-testid="agent-response"], [data-testid="artifact-view"]) .markdown-alert-tip .markdown-alert-title {
  color: var(--success) !important;
}
:is([data-testid="planner-response-text"], [data-testid="agent-response"], [data-testid="artifact-view"]) .markdown-alert-warning {
  border-left: 3px solid var(--warning) !important;
}
:is([data-testid="planner-response-text"], [data-testid="agent-response"], [data-testid="artifact-view"]) .markdown-alert-caution {
  border-left: 3px solid var(--error) !important;
}

/* 9. Code blocks & Markdown tables — dedicated glassCodeOpacity (luminance-matched crystal glass, strictly single-layer) */
html[data-agy-pure-theme] [data-testid="planner-response-text"] pre,
html[data-agy-pure-theme] [data-testid="agent-response"] pre,
html[data-agy-pure-theme] [data-testid="artifact-view"] pre {
  background-color: ${glass.codeGlass.bg} !important;
  background-image: ${glass.codeGlass.sheen} !important;
  -webkit-backdrop-filter: ${glass.softGlassBackdrop} !important;
  backdrop-filter: ${glass.softGlassBackdrop} !important;
  border: 1px solid ${glass.softGlassRimSubtle} !important;
  border-radius: ${rCode}px !important;
  box-shadow: ${glass.softGlassSubtleCardShadow} !important;
  color: var(--syntax-default-fg);
  overflow-x: auto !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
/* Prevent ALL rich Antigravity code-block inner wrappers from double-stacking opacity inside pre */
html[data-agy-pure-theme] :is([data-testid="planner-response-text"], [data-testid="agent-response"], [data-testid="artifact-view"]) pre * {
  --card: transparent !important;
  --background: transparent !important;
  --muted: transparent !important;
}
html[data-agy-pure-theme] :is([data-testid="planner-response-text"], [data-testid="agent-response"], [data-testid="artifact-view"]) pre > div,
html[data-agy-pure-theme] :is([data-testid="planner-response-text"], [data-testid="agent-response"], [data-testid="artifact-view"]) pre > div > div:not(:first-child),
html[data-agy-pure-theme] :is([data-testid="planner-response-text"], [data-testid="agent-response"], [data-testid="artifact-view"]) pre code,
html[data-agy-pure-theme] :is([data-testid="planner-response-text"], [data-testid="agent-response"], [data-testid="artifact-view"]) pre :is(.bg-muted, .bg-card, .bg-background, .bg-secondary):not(button):not([role="button"]) {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  border: 0 !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
html[data-agy-pure-theme] :is([data-testid="planner-response-text"], [data-testid="agent-response"], [data-testid="artifact-view"]) pre > div > div.border-b:first-child {
  background: ${codeHeaderBg} !important;
  border-bottom: 1px solid ${glass.softGlassRimSubtle} !important;
}
:is([data-testid="planner-response-text"], [data-testid="agent-response"], [data-testid="artifact-view"]) :not(pre) > code {
  background: ${t.codeInlineBg} !important;
  border: 1px solid color-mix(in srgb, var(--code-foreground) 14%, transparent) !important;
  border-radius: 5px !important;
  padding: 1px 4.5px !important;
  color: var(--code-foreground);
  font-weight: 500;
}
${dividerUri ? `
:is([data-testid="planner-response-text"], [data-testid="artifact-view"]) hr {
  position: relative !important;
  border: 0 !important;
  height: 16px !important;
  margin: 16px 0 !important;
  background:
    url("${dividerUri}") center / 44px 14px no-repeat,
    linear-gradient(90deg, transparent 0%, ${t.borderSubtle} 24%, transparent 45%, transparent 55%, ${t.borderSubtle} 76%, transparent 100%) center / 100% 1px no-repeat !important;
}
` : ''}
[data-testid="planner-response-text"] :is(img, svg, .katex-display, .md-math-display) {
  max-width: 100% !important;
  box-sizing: border-box !important;
}

/* Wide Markdown tables */
.md-table-bleed [data-testid="planner-response-text"] .md-table-host,
.md-table-bleed [data-testid="planner-response-text"] .md-table-host[data-width-mode],
.md-table-bleed [data-testid="agent-response"] .md-table-host[data-width-mode],
[data-testid="planner-response-text"] .md-table-host {
  width: 100% !important;
  min-width: 0 !important;
  max-width: 100% !important;
  margin-inline: 0 !important;
  margin-inline-start: 0 !important;
  transform: none !important;
}
[data-testid="planner-response-text"] .md-table-scroll {
  width: 100% !important;
  max-width: 100% !important;
  overflow-x: auto !important;
  box-sizing: border-box !important;
  border-radius: ${rTable}px !important;
}
html[data-agy-pure-theme] [data-testid="planner-response-text"] .agy-md-table,
html[data-agy-pure-theme] [data-testid="agent-response"] .agy-md-table,
html[data-agy-pure-theme] [data-testid="artifact-view"] .agy-md-table,
html[data-agy-pure-theme] [data-testid="planner-response-text"] .md-table-host > .md-table-scroll:not(:has(.agy-md-table)) {
  background-color: ${glass.codeGlass.bg} !important;
  background-image: ${glass.codeGlass.sheen} !important;
  -webkit-backdrop-filter: ${glass.softGlassBackdrop} !important;
  backdrop-filter: ${glass.softGlassBackdrop} !important;
  border: 1px solid ${glass.softGlassRimSubtle} !important;
  border-radius: ${rTable}px !important;
  box-shadow: ${glass.softGlassSubtleCardShadow} !important;
  overflow: hidden !important;
}
html[data-agy-pure-theme] :is([data-testid="planner-response-text"], [data-testid="agent-response"], [data-testid="artifact-view"]) table.md-table-el,
html[data-agy-pure-theme] :is([data-testid="planner-response-text"], [data-testid="agent-response"], [data-testid="artifact-view"]) table.md-table-el :is(tbody, tr, td) {
  background: transparent !important;
  background-color: transparent !important;
}
html[data-agy-pure-theme] [data-testid="planner-response-text"] table.md-table-el thead th,
html[data-agy-pure-theme] [data-testid="agent-response"] table.md-table-el thead th,
html[data-agy-pure-theme] [data-testid="artifact-view"] table.md-table-el thead th {
  background: ${tableHeaderBg} !important;
  color: var(--foreground);
  border-bottom: 1px solid ${glass.softGlassRimSubtle} !important;
  font-weight: 600 !important;
}
:is([data-testid="planner-response-text"], [data-testid="agent-response"], [data-testid="artifact-view"]) table.md-table-el td {
  border-color: ${t.borderHairline} !important;
}
:is([data-testid="planner-response-text"], [data-testid="agent-response"], [data-testid="artifact-view"]) table.md-table-el tbody tr:hover {
  background: ${t.tableRowHover} !important;
}

/* Thin rounded scrollbars & Antigravity custom overlay scrollbars */
* {
  scrollbar-width: thin;
  scrollbar-color: ${t.scrollbarThumb} transparent;
}
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: ${t.scrollbarThumb};
  border-radius: 999px;
  border: 1px solid transparent;
  background-clip: content-box;
}
::-webkit-scrollbar-thumb:hover {
  background: ${t.scrollbarThumbHover};
}
::-webkit-scrollbar-corner {
  background: transparent;
}
[data-testid="overlay-scrollbar-thumb"],
[data-testid="vertical-scrollbar-thumb"],
[data-testid="horizontal-scrollbar-thumb"] {
  background-color: ${t.scrollbarThumb} !important;
  border-radius: 999px !important;
}
[data-testid="overlay-scrollbar-thumb"]:hover,
[data-testid="vertical-scrollbar-thumb"]:hover,
[data-testid="horizontal-scrollbar-thumb"]:hover {
  background-color: ${t.scrollbarThumbHover} !important;
}

@media (prefers-reduced-motion: reduce) {
  html[data-agy-pure-theme] :is(.surface-composer-card, [data-testid="user-message-bubble"], .agy-user-bubble, [data-testid="conversation-row-sidebar"], [role="option"], [role="menuitem"], .agy-overlay-item) {
    transition: none !important;
  }
}
`;
}

function buildFontCss(uiFont, monoFont) {
  const cleanUi = sanitizeInlineFont(uiFont);
  const cleanMono = sanitizeInlineFont(monoFont);
  if (!cleanUi && !cleanMono) return '';

  const uiStack = cleanUi ? `"${cleanUi}", ${NATIVE_SANS_FALLBACK}` : '';
  const monoStack = cleanMono ? `"${cleanMono}", ${NATIVE_MONO_FALLBACK}` : '';

  return `
${uiStack ? `
:root, html, body {
  --font-sans: ${uiStack} !important;
  --default-font-family: ${uiStack} !important;
  --sdk-font-family: ${uiStack} !important;
  font-family: ${uiStack} !important;
}
body, button, input, textarea, select, [contenteditable="true"],
[data-testid="conversation-view"],
[data-testid="planner-response-text"] > :not(.katex):not(.katex-display):not(pre):not(code):not(.agy-md-table),
[data-testid="artifact-view"] > :not(.katex):not(.katex-display):not(pre):not(code):not(.agy-md-table),
[data-testid="user-message-bubble"],
[data-testid="sidebar-split"],
[data-testid="title-menu-bar"],
[data-testid="pane-titlebar-toolbar"],
[role="menu"],
[role="dialog"] {
  font-family: ${uiStack} !important;
}
` : ''}
${monoStack ? `
:root, html, body {
  --font-mono: ${monoStack} !important;
  --default-mono-font-family: ${monoStack} !important;
  --sdk-font-family-mono: ${monoStack} !important;
}
pre, pre code, kbd, samp, .font-mono,
[data-testid="planner-response-text"] pre,
[data-testid="planner-response-text"] pre code,
[data-testid="planner-response-text"] :not(.katex) > code {
  font-family: ${monoStack} !important;
}
` : ''}
/* Protect icon fonts, KaTeX math glyph hierarchy, and Monaco editor */
.katex {
  font-family: KaTeX_Main, "Times New Roman", serif;
}
.codicon {
  font-family: codicon !important;
}
.material-symbols-outlined {
  font-family: "Material Symbols Outlined" !important;
}
.monaco-editor,
.monaco-editor .view-lines {
  font-family: ${monoStack || NATIVE_MONO_FALLBACK};
}
`;
}

function buildPanelHighlightCss(t) {
  const hlShadow = `inset 0 0 0 2px ${t.primary}, 0 0 0 3px ${t.primarySoft}`;
  return `
/* Interactive Drawer Hover Highlight — pinpoints the exact live panel while hovering its opacity slider */
html[data-agy-highlight-panel="titlebar"] :is(header[data-testid="title-menu-bar"]:not(.shrink-0.flex.bg-sidebar *), .shrink-0.flex.bg-sidebar:has([data-testid="title-menu-bar"])),
html[data-agy-highlight-panel="toolbar"] :is([data-testid="pane-titlebar-toolbar"], [data-testid="artifact-editor-header"], .pdf-toolbar),
html[data-agy-highlight-panel="sidebar"] [data-testid="sidebar-split"] > :is(aside, div:first-child),
html[data-agy-highlight-panel="rightPanel"] :is([data-testid="overview-panel-host-sibling"], [data-side-panel-body]:not([data-testid="overview-panel-host-sibling"] *), .animate-overview-panel, .aux-drawer-popup),
html[data-agy-highlight-panel="terminal"] :is([data-testid="bottom-terminal-panel"], [data-testid="running-items-panel"]:not([data-side-panel-body] *)),
html[data-agy-highlight-panel="bubble"] :is([data-testid="user-message-bubble"], .agy-user-bubble),
html[data-agy-highlight-panel="composer"] .surface-composer-card,
html[data-agy-highlight-panel="cards"] :is(.artifact-card, [data-testid="artifact-card"], [data-testid="step-plan"], [data-testid="changed-files-card-header"], .agy-callout, .agy-tip-card, [data-testid="planner-response-text"] blockquote, [data-testid="planner-response-text"] .markdown-alert),
html[data-agy-highlight-panel="code"] :is([data-testid="planner-response-text"] pre, [data-testid="agent-response"] pre, [data-testid="planner-response-text"] .agy-md-table),
html[data-agy-highlight-panel="response"] :is([data-testid="agent-response"]:not(:empty), [data-testid="planner-response-text"]:not([data-testid="agent-response"] *):not(:empty), [data-testid="cascade-system-message-toolbar"]:not(:empty)),
html[data-agy-highlight-panel="overlay"] :is(.agy-overlay, [role="dialog"], [role="listbox"], [data-testid="slash-command-menu"]) {
  outline: 2px solid ${t.primary} !important;
  outline-offset: -2px !important;
  box-shadow: ${hlShadow} !important;
}
`;
}

export function buildVariantCss(config = {}, { dark, customCss = '', hasWallpaper = false } = {}) {
  const basePreset = THEME_PRESETS[config?.preset] || THEME_PRESETS[DEFAULT_PRESET_ID];
  const requestedDark = typeof dark === 'boolean' ? dark : basePreset.themeMode === 'dark';
  const { preset, dark: activeDark, tokens: t } = resolveEffectivePresetAndTokens(config, requestedDark);

  const cornerRadius = Math.round(clamp(config?.cornerRadius, 6, 18, preset.cornerRadius));
  const proseLineHeight = Number(clamp(config?.proseLineHeight, 1.45, 1.85, preset.proseLineHeight).toFixed(2));
  const sidebarAccents = typeof config?.sidebarAccents === 'boolean' ? config.sidebarAccents : preset.sidebarAccents;
  const canvasPattern = config?.canvasPattern || preset.canvasPattern;
  const patternOpacity = clamp(config?.patternOpacity, 0.03, 0.20, preset.patternOpacity);
  const decorPack = config?.decorPack || preset.decorPack;
  const patternMeta = CANVAS_PATTERNS[canvasPattern] || CANVAS_PATTERNS.none;

  const patternUri = buildCanvasPatternDataUri(canvasPattern, {
    inkColor: t.foreground,
    accentColor: t.primary,
    opacity: patternOpacity,
    dark: activeDark,
  });
  const cornerArtUri = buildCornerArtDataUri(decorPack, {
    accentColor: t.primary,
    codeColor: t.codeForeground,
    inkColor: t.foreground,
    highlightColor: t.warning,
    secondaryColor: t.secondaryAccent || t.link,
    dark: activeDark,
  });
  const composerBadgeUri = buildComposerBadgeDataUri(decorPack, {
    accentColor: t.primary,
    codeColor: t.codeForeground,
    highlightColor: t.warning,
    secondaryColor: t.secondaryAccent || t.link,
    dark: activeDark,
  });
  const sidebarDecorUri = buildSidebarDecorDataUri(decorPack, {
    accentColor: t.primary,
    codeColor: t.codeForeground,
    highlightColor: t.warning,
    secondaryColor: t.secondaryAccent || t.link,
    dark: activeDark,
  });
  const dividerUri = buildDividerOrnamentDataUri(decorPack, {
    accentColor: t.primary,
    codeColor: t.codeForeground,
    highlightColor: t.warning,
    secondaryColor: t.secondaryAccent || t.link,
    dark: activeDark,
  });
  const headingMarkUri = buildHeadingMarkDataUri(decorPack, {
    accentColor: t.primary,
    secondaryColor: t.secondaryAccent || t.link,
    dark: activeDark,
  });

  const alphas = resolveAllGlassAlphas(config, activeDark);
  const glassBlurPx = Math.round(clamp(config?.glassBlur, 0, 20, 0));
  const glass = buildSoftGlassSystem(t, {
    dark: activeDark,
    hasWallpaper,
    alphas,
    glassBlurPx,
  });
  const glassResponseEnabled = Boolean(config?.glassResponseEnabled);

  return [
    buildTokenVariablesCss(t, activeDark, cornerRadius, proseLineHeight, hasWallpaper, glass),
    buildWallpaperCanvasCss(hasWallpaper, t.borderHairline),
    buildSolidChromeAndCanvasCss(t, {
      dark: activeDark,
      cornerRadius,
      patternUri,
      patternMeta,
      cornerArtUri,
      composerBadgeUri,
      decorPack,
      sidebarDecorUri,
      hasWallpaper,
      glass,
      glassBlurPx,
      glassResponseEnabled,
    }),
    buildSidebarAndUiDifferentiationCss(t, { sidebarAccents, cornerRadius, glass }),
    buildTypographyAndMarkdownCss(t, { dark: activeDark, cornerRadius, proseLineHeight, dividerUri, headingMarkUri, sidebarAccents, glass }),
    buildPanelHighlightCss(t),
    buildFontCss(config?.uiFont, config?.monoFont),
    customCss ? `/* User custom.css */\n${customCss}` : '',
  ].filter(Boolean).join('\n');
}

function buildSingleVariant(config, { dark, customCss = '', hasWallpaper = false }) {
  const { preset, dark: activeDark, tokens: t } = resolveEffectivePresetAndTokens(config, dark);

  const css = buildVariantCss(config, { dark, customCss, hasWallpaper });

  const wallpaperOpacity = Number(clamp(config?.wallpaperOpacity, 0.15, 1.0, DEFAULT_WALLPAPER_OPACITY).toFixed(2));
  const wallpaperScrim = Number(clamp(config?.wallpaperScrim, 0.0, 1.0, 0.62).toFixed(2));
  const effectiveScrim = resolveEffectiveWallpaperScrim(wallpaperScrim, activeDark);
  const wallpaperBlur = Math.round(clamp(config?.wallpaperBlur, 0, 20, 0));

  // Subtle contrast & saturation pre-compensation in light mode counters white-veil haze
  const lightDehazeFilter = !activeDark && effectiveScrim > 0.05 && effectiveScrim < 1
    ? `contrast(${(1 + effectiveScrim * 0.16).toFixed(2)}) saturate(${(1 + effectiveScrim * 0.24).toFixed(2)})`
    : '';

  const wallpaper = hasWallpaper
    ? {
        opacity: wallpaperOpacity,
        effectiveScrim,
        blur: wallpaperBlur,
        imageFilter: lightDehazeFilter,
        baseColor: t.canvas,
        veil: effectiveScrim <= 0
          ? 'transparent'
          : effectiveScrim >= 1
            ? t.canvas
            : `linear-gradient(180deg, ${rgba(t.canvas, Math.max(0, Number((effectiveScrim * 0.95).toFixed(3))))} 0%, ${rgba(t.canvas, effectiveScrim)} 100%)`,
      }
    : null;

  const titleBar = {
    color: '#00000000',
    symbolColor: t.titleBarSymbol,
  };

  return {
    dark: Boolean(activeDark),
    presetId: preset.id,
    css,
    wallpaper,
    titleBar,
    effectivePalette: {
      canvas: t.canvas,
      sidebar: t.sidebar,
      surface: t.surface,
      accent: t.primary,
      foreground: t.foreground,
      codeColor: t.codeForeground,
    },
  };
}

export function buildThemeBundle(config = {}, { customCss = '', wallpaperDataUri = '', activeOnly = false } = {}) {
  const basePreset = THEME_PRESETS[config?.preset] || THEME_PRESETS[DEFAULT_PRESET_ID];
  const themeMode = ['light', 'dark', 'system'].includes(config?.themeMode)
    ? config.themeMode
    : basePreset.themeMode;
  const paused = Boolean(config?.paused);
  const resolvedWpUri = config?.wallpaper === 'custom' && wallpaperDataUri ? wallpaperDataUri : '';
  const hasWallpaper = Boolean(resolvedWpUri);
  const wallpaperHash = hasWallpaper
    ? createHash('sha256').update(resolvedWpUri).digest('hex').slice(0, 16)
    : '';

  const buildLight = !activeOnly || themeMode !== 'dark';
  const buildDark = !activeOnly || themeMode !== 'light';
  const variants = {
    ...(buildLight ? { light: buildSingleVariant(config, { dark: false, customCss, hasWallpaper }) } : {}),
    ...(buildDark ? { dark: buildSingleVariant(config, { dark: true, customCss, hasWallpaper }) } : {}),
  };

  const hashPayload = {
    preset: basePreset.id,
    themeMode,
    paused,
    hasCustomColors: hasCustomColors(config?.customColors),
    hasWallpaper,
    wallpaperHash,
    variants,
  };

  const hash = createHash('sha256')
    .update(JSON.stringify(hashPayload))
    .digest('hex')
    .slice(0, 16);

  return {
    hash,
    ...hashPayload,
    wallpaperDataUri: resolvedWpUri,
  };
}

export function buildApplyExpression(bundle, { omitWallpaperData = false } = {}) {
  const wireVariants = bundle?.themeMode === 'light' && bundle?.variants?.light
    ? { light: bundle.variants.light }
    : bundle?.themeMode === 'dark' && bundle?.variants?.dark
      ? { dark: bundle.variants.dark }
      : bundle?.variants;
  const wireBundle = {
    ...bundle,
    variants: wireVariants,
    wallpaperDataUri: omitWallpaperData && bundle?.wallpaperDataUri ? '' : bundle?.wallpaperDataUri,
  };
  const serialized = JSON.stringify(wireBundle);
  return `(() => {
  const B = ${serialized};
  const STYLE_ID = ${JSON.stringify(STYLE_ELEMENT_ID)};
  const DECOR_ID = ${JSON.stringify(DECOR_ELEMENT_ID)};
  const WP_ID = ${JSON.stringify(WALLPAPER_ELEMENT_ID)};
  const root = document.documentElement;
  if (!root) return { applied: false, reason: 'no-root', deferredBody: false, dark: false, paused: Boolean(B.paused), hash: B.hash };

  const captureClasses = el => (el ? {
    dark: el.classList.contains('dark'),
    darkTheme: el.classList.contains('dark-theme'),
    themeDark: el.classList.contains('theme-dark'),
    themeLight: el.classList.contains('theme-light'),
  } : null);

  const restoreClasses = (el, snap) => {
    if (!el || !snap) return;
    el.classList.toggle('dark', Boolean(snap.dark));
    el.classList.toggle('dark-theme', Boolean(snap.darkTheme));
    el.classList.toggle('theme-dark', Boolean(snap.themeDark));
    el.classList.toggle('theme-light', Boolean(snap.themeLight));
  };

  const applyClasses = (el, isDark) => {
    if (!el) return;
    el.classList.toggle('dark', isDark);
    el.classList.toggle('dark-theme', isDark);
    el.classList.toggle('theme-dark', isDark);
    el.classList.toggle('theme-light', !isDark);
  };

  const detectHostDark = () => {
    const bodyTheme = document.body?.getAttribute?.('data-agy-theme');
    if (bodyTheme === 'dark') return true;
    if (bodyTheme === 'light') return false;
    const saved = window.__agyPureThemeSaved;
    if (saved?.htmlClasses) {
      if (saved.htmlClasses.dark || saved.htmlClasses.themeDark) return true;
      if (saved.htmlClasses.themeLight) return false;
    }
    if (root.classList.contains('dark') || root.classList.contains('theme-dark')) return true;
    if (root.classList.contains('theme-light')) return false;
    try {
      return Boolean(window.matchMedia?.('(prefers-color-scheme: dark)')?.matches);
    } catch {
      return false;
    }
  };

  const toHexColor = raw => {
    const s = String(raw || '').trim();
    if (/^#[0-9a-fA-F]{6}$/.test(s)) return s;
    const m = /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(?:\s*,\s*(\d+(?:\.\d+)?))?\s*\)$/i.exec(s);
    if (!m) return '';
    if (m[4] !== undefined && Number(m[4]) <= 0.01) return '';
    const hex = v => Math.max(0, Math.min(255, Math.round(Number(v)))).toString(16).padStart(2, '0');
    return '#' + hex(m[1]) + hex(m[2]) + hex(m[3]);
  };

  const captureNativeTitleBarColors = () => {
    let sidebarBg = '';
    let fgColor = '';
    try {
      if (typeof getComputedStyle === 'function') {
        const bar = document.querySelector?.('[data-testid="title-menu-bar"]') || document.body || root;
        const csBar = getComputedStyle(bar);
        sidebarBg = toHexColor(csBar?.backgroundColor) || toHexColor(csBar?.getPropertyValue?.('--sidebar'));
        fgColor = toHexColor(csBar?.color) || toHexColor(csBar?.getPropertyValue?.('--secondary-foreground'));
      }
    } catch {}
    return { sidebarBg, fgColor };
  };

  const ensureSnapshot = () => {
    const body = document.body;
    const htmlSnap = captureClasses(root);
    const hasAnyHtmlClass = Boolean(htmlSnap && (htmlSnap.dark || htmlSnap.darkTheme || htmlSnap.themeDark || htmlSnap.themeLight));
    if (!window.__agyPureThemeSaved) {
      window.__agyPureThemeSaved = {
        htmlClasses: htmlSnap,
        bodyClasses: captureClasses(body),
        titleBar: body ? captureNativeTitleBarColors() : { sidebarBg: '', fgColor: '' },
        hydrated: Boolean(body && hasAnyHtmlClass),
      };
    } else if (body && (!window.__agyPureThemeSaved.bodyClasses || !window.__agyPureThemeSaved.hydrated)) {
      if (!window.__agyPureThemeSaved.bodyClasses) {
        window.__agyPureThemeSaved.bodyClasses = captureClasses(body);
      }
      const tb = window.__agyPureThemeSaved.titleBar;
      if (!tb?.sidebarBg || !tb?.fgColor) {
        const captured = captureNativeTitleBarColors();
        window.__agyPureThemeSaved.titleBar = {
          sidebarBg: tb?.sidebarBg || captured.sidebarBg,
          fgColor: tb?.fgColor || captured.fgColor,
        };
      }
      window.__agyPureThemeSaved.hydrated = true;
    }
  };

  const measureTitleBarHeight = () => {
    try {
      const bar = document.querySelector?.('[data-testid="title-menu-bar"]');
      const h = Math.round(bar?.getBoundingClientRect?.()?.height || 29);
      return Math.max(24, Math.min(48, h));
    } catch {
      return 29;
    }
  };

  const restoreTitleBar = () => {
    const saved = window.__agyPureThemeSaved;
    const bodyTheme = document.body?.getAttribute?.('data-agy-theme');
    const isOrigDark = bodyTheme === 'dark'
      ? true
      : bodyTheme === 'light'
        ? false
        : saved?.bodyClasses && (saved.bodyClasses.dark || saved.bodyClasses.themeDark || saved.bodyClasses.themeLight)
          ? Boolean(saved.bodyClasses.dark || saved.bodyClasses.themeDark)
          : saved?.htmlClasses && (saved.htmlClasses.dark || saved.htmlClasses.themeDark || saved.htmlClasses.themeLight)
            ? Boolean(saved.htmlClasses.dark || saved.htmlClasses.themeDark)
            : detectHostDark();
    const color = toHexColor(saved?.titleBar?.sidebarBg) || (isOrigDark ? '#18181b' : '#f4f4f5');
    const symbolColor = toHexColor(saved?.titleBar?.fgColor) || (isOrigDark ? '#e4e4e7' : '#18181b');
    try {
      if (window.electronNative?.customWindowControls !== true) {
        window.electronNative?.setTitleBarOverlay?.({ color, symbolColor, height: measureTitleBarHeight() });
      }
    } catch {}
    window.__agyPureThemeTitleOverridden = false;
  };

  const stopMediaListener = () => {
    if (typeof window.__agyPureThemeMediaCleanup === 'function') {
      try { window.__agyPureThemeMediaCleanup(); } catch {}
      delete window.__agyPureThemeMediaCleanup;
    }
  };

  const stopBodyWait = () => {
    if (typeof window.__agyPureThemeBodyWaitCleanup === 'function') {
      try { window.__agyPureThemeBodyWaitCleanup(); } catch {}
      delete window.__agyPureThemeBodyWaitCleanup;
    }
  };

  // Cache single-copy wallpaper Data URI in page memory so live slider/color drags & pause toggles never retransmit multi-MB images
  if (B.wallpaperHash && B.wallpaperDataUri) {
    window.__agyPureThemeWpCache = { hash: B.wallpaperHash, dataUri: B.wallpaperDataUri };
  } else if (!B.paused && !B.wallpaperHash) {
    delete window.__agyPureThemeWpCache;
  }

  const resolveCachedWallpaperUri = () => {
    if (!B.wallpaperHash) return '';
    if (B.wallpaperDataUri) return B.wallpaperDataUri;
    const cached = window.__agyPureThemeWpCache;
    if (cached && cached.hash === B.wallpaperHash && cached.dataUri) return cached.dataUri;
    return '';
  };

  // Handle Compare-Original paused mode without tearing down the Settings Drawer
  if (B.paused) {
    stopMediaListener();
    stopBodyWait();
    document.getElementById(STYLE_ID)?.remove();
    document.getElementById(DECOR_ID)?.remove();
    document.getElementById(WP_ID)?.remove();
    const saved = window.__agyPureThemeSaved;
    if (saved) {
      restoreClasses(root, saved.htmlClasses);
      restoreClasses(document.body, saved.bodyClasses);
      restoreTitleBar();
    }
    root.removeAttribute('data-agy-pure-theme');
    root.removeAttribute('data-agy-highlight-panel');
    root.setAttribute('data-agy-pure-theme-paused', 'true');
    root.dataset.agyPureThemeHash = B.hash;
    root.dataset.agyPureThemePreset = B.preset || '';
    try { window.__agyPureThemeOnToneChange?.(detectHostDark(), true); } catch {}
    return { applied: true, paused: true, deferredBody: false, dark: detectHostDark(), hash: B.hash };
  }

  const mq = B.themeMode === 'system' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

  const pickVariant = () => {
    if (B.themeMode === 'dark') return B.variants.dark || B.variants.light;
    if (B.themeMode === 'light') return B.variants.light || B.variants.dark;
    return mq?.matches ? (B.variants.dark || B.variants.light) : (B.variants.light || B.variants.dark);
  };

  const mountBodyParts = variant => {
    const body = document.body;
    if (!body) return false;
    ensureSnapshot();
    const isDark = Boolean(variant.dark);
    applyClasses(body, isDark);

    // Clean up any legacy v3.x empty decor marker
    document.getElementById(DECOR_ID)?.remove();

    // Custom Image Background Layer — in-place DOM reuse (zero image re-decode on slider drags)
    const existingWp = document.getElementById(WP_ID);
    const wpUri = resolveCachedWallpaperUri();
    if (variant.wallpaper && wpUri) {
      const wp = existingWp || document.createElement('div');
      wp.id = WP_ID;
      wp.setAttribute('aria-hidden', 'true');
      wp.dataset.wpHash = B.wallpaperHash || '';
      wp.style.cssText = 'position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:' + variant.wallpaper.baseColor + ';';

      let img = wp.querySelector ? wp.querySelector('[data-agy-wp-img]') : (wp.children?.[0] || null);
      let veil = wp.querySelector ? wp.querySelector('[data-agy-wp-veil]') : (wp.children?.[1] || null);
      const needsCreate = !img || !veil || img.getAttribute?.('data-agy-wp-img') !== '1';
      if (needsCreate) {
        img = document.createElement('div');
        img.setAttribute('data-agy-wp-img', '1');
        veil = document.createElement('div');
        veil.setAttribute('data-agy-wp-veil', '1');
        wp.replaceChildren(img, veil);
      }

      const blur = Number(variant.wallpaper.blur || 0);
      const scale = blur > 0 ? ' scale(1.05)' : '';
      const filterParts = [];
      if (blur > 0) filterParts.push('blur(' + blur + 'px)');
      if (variant.wallpaper.imageFilter) filterParts.push(variant.wallpaper.imageFilter);
      const filterStr = filterParts.length ? filterParts.join(' ') : 'none';

      if (needsCreate || img.dataset.wpHash !== B.wallpaperHash) {
        img.style.cssText = 'position:absolute;inset:0;background-size:cover;background-position:center;background-image:url("' + wpUri + '");opacity:' + variant.wallpaper.opacity + ';transform:translateZ(0)' + scale + ';filter:' + filterStr + ';';
        img.dataset.wpHash = B.wallpaperHash || '';
      } else {
        img.style.opacity = String(variant.wallpaper.opacity);
        img.style.transform = 'translateZ(0)' + scale;
        img.style.filter = filterStr;
      }

      veil.style.cssText = 'position:absolute;inset:0;background:' + variant.wallpaper.veil + ';';

      if (!existingWp) {
        if (typeof body.prepend === 'function') body.prepend(wp);
        else body.appendChild(wp);
      }
    } else if (existingWp) {
      existingWp.remove();
    }

    if (variant.titleBar) {
      try {
        if (window.electronNative?.customWindowControls !== true) {
          window.electronNative?.setTitleBarOverlay?.({
            color: variant.titleBar.color,
            symbolColor: variant.titleBar.symbolColor,
            height: measureTitleBarHeight(),
          });
          window.__agyPureThemeTitleOverridden = true;
        }
      } catch {}
    }
    return true;
  };

  const applyVariant = (variant, force = false) => {
    const isDark = Boolean(variant.dark);
    const modeLabel = isDark ? 'dark' : 'light';
    const existingStyle = document.getElementById(STYLE_ID);
    const existingWp = document.getElementById(WP_ID);
    const body = document.body;

    if (
      !force &&
      root.dataset.agyPureThemeHash === B.hash &&
      root.getAttribute('data-agy-pure-theme') === modeLabel &&
      !root.getAttribute('data-agy-pure-theme-paused') &&
      existingStyle &&
      (!variant.wallpaper || !body || existingWp)
    ) {
      return { applied: false, reason: 'unchanged', paused: false, deferredBody: !body, dark: isDark, hash: B.hash };
    }

    ensureSnapshot();

    // Mount style immediately on head or documentElement to prevent FOUC at document_start
    const styleEl = existingStyle || document.createElement('style');
    styleEl.id = STYLE_ID;
    styleEl.textContent = variant.css;
    const styleParent = document.head || root;
    if (!existingStyle) {
      styleParent.appendChild(styleEl);
    }

    applyClasses(root, isDark);
    root.setAttribute('data-agy-pure-theme', modeLabel);
    root.removeAttribute('data-agy-pure-theme-paused');
    root.dataset.agyPureThemeHash = B.hash;
    root.dataset.agyPureThemePreset = variant.presetId || B.preset || '';
    root.dataset.agyPureThemeWpHash = B.wallpaperHash || '';

    let deferredBody = false;
    stopBodyWait();
    if (!mountBodyParts(variant)) {
      deferredBody = true;
      let done = false;
      let observer = null;
      const onReady = () => {
        if (done || !document.body) return;
        done = true;
        if (observer) {
          try { observer.disconnect(); } catch {}
          observer = null;
        }
        mountBodyParts(pickVariant());
      };
      document.addEventListener?.('DOMContentLoaded', onReady);
      if (typeof MutationObserver === 'function') {
        observer = new MutationObserver(() => {
          if (document.body) onReady();
        });
        observer.observe(root, { childList: true });
      }
      window.__agyPureThemeBodyWaitCleanup = () => {
        done = true;
        document.removeEventListener?.('DOMContentLoaded', onReady);
        if (observer) {
          try { observer.disconnect(); } catch {}
          observer = null;
        }
      };
    }

    try { window.__agyPureThemeOnToneChange?.(isDark, false); } catch {}
    return { applied: true, paused: false, deferredBody, dark: isDark, hash: B.hash };
  };

  stopMediaListener();
  if (mq) {
    const onSchemeChange = () => {
      applyVariant(pickVariant(), true);
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onSchemeChange);
      window.__agyPureThemeMediaCleanup = () => {
        try { mq.removeEventListener('change', onSchemeChange); } catch {}
      };
    } else if (typeof mq.addListener === 'function') {
      mq.addListener(onSchemeChange);
      window.__agyPureThemeMediaCleanup = () => {
        try { mq.removeListener(onSchemeChange); } catch {}
      };
    }
  }

  return applyVariant(pickVariant(), false);
})()`;
}

export const REMOVE_EXPRESSION = `(() => {
  const STYLE_ID = ${JSON.stringify(STYLE_ELEMENT_ID)};
  const DECOR_ID = ${JSON.stringify(DECOR_ELEMENT_ID)};
  const WP_ID = ${JSON.stringify(WALLPAPER_ELEMENT_ID)};
  const DRAWER_ID = 'agy-pure-theme-drawer-host';
  const TRIGGER_STYLE_ID = 'agy-pure-theme-trigger-style';

  document.getElementById(STYLE_ID)?.remove();
  document.getElementById(DECOR_ID)?.remove();
  document.getElementById(WP_ID)?.remove();
  document.getElementById(TRIGGER_STYLE_ID)?.remove();

  if (typeof window.__agyPureThemeMediaCleanup === 'function') {
    try { window.__agyPureThemeMediaCleanup(); } catch {}
    delete window.__agyPureThemeMediaCleanup;
  }
  if (typeof window.__agyPureThemeBodyWaitCleanup === 'function') {
    try { window.__agyPureThemeBodyWaitCleanup(); } catch {}
    delete window.__agyPureThemeBodyWaitCleanup;
  }
  if (typeof window.__agyPureThemeDrawerCleanup === 'function') {
    try { window.__agyPureThemeDrawerCleanup(); } catch {}
    delete window.__agyPureThemeDrawerCleanup;
  }
  document.getElementById(DRAWER_ID)?.remove();
  try {
    document.querySelectorAll?.('[data-agy-pure-theme-trigger]')?.forEach?.(node => node.remove());
  } catch {}

  const root = document.documentElement;
  const body = document.body;
  if (root) {
    root.removeAttribute('data-agy-pure-theme');
    root.removeAttribute('data-agy-pure-theme-native');
    root.removeAttribute('data-agy-pure-theme-paused');
    root.removeAttribute('data-agy-pure-theme-hash');
    root.removeAttribute('data-agy-pure-theme-preset');
    root.removeAttribute('data-agy-pure-theme-wp-hash');
    root.removeAttribute('data-agy-highlight-panel');
    if (root.dataset) {
      delete root.dataset.agyPureThemeHash;
      delete root.dataset.agyPureThemePreset;
      delete root.dataset.agyPureThemeWpHash;
    }
  }

  const restoreClasses = (el, snap) => {
    if (!el || !snap) return;
    el.classList.toggle('dark', Boolean(snap.dark));
    el.classList.toggle('dark-theme', Boolean(snap.darkTheme));
    el.classList.toggle('theme-dark', Boolean(snap.themeDark));
    el.classList.toggle('theme-light', Boolean(snap.themeLight));
  };

  const saved = window.__agyPureThemeSaved;
  if (saved) {
    restoreClasses(root, saved.htmlClasses);
    restoreClasses(body, saved.bodyClasses);
  }

  const toHex = raw => {
    const s = String(raw || '').trim();
    return /^#[0-9a-fA-F]{6}$/.test(s) ? s : '';
  };
  const bodyTheme = body?.getAttribute?.('data-agy-theme');
  const isOrigDark = bodyTheme === 'dark'
    ? true
    : bodyTheme === 'light'
      ? false
      : saved?.bodyClasses && (saved.bodyClasses.dark || saved.bodyClasses.themeDark || saved.bodyClasses.themeLight)
        ? Boolean(saved.bodyClasses.dark || saved.bodyClasses.themeDark)
        : saved?.htmlClasses && (saved.htmlClasses.dark || saved.htmlClasses.themeDark || saved.htmlClasses.themeLight)
          ? Boolean(saved.htmlClasses.dark || saved.htmlClasses.themeDark)
          : Boolean(root?.classList.contains('dark') || root?.classList.contains('theme-dark'));
  const origColor = toHex(saved?.titleBar?.sidebarBg) || (isOrigDark ? '#18181b' : '#f4f4f5');
  const origSymbol = toHex(saved?.titleBar?.fgColor) || (isOrigDark ? '#e4e4e7' : '#18181b');
  try {
    if (window.electronNative?.customWindowControls !== true) {
      const bar = document.querySelector?.('[data-testid="title-menu-bar"]');
      const h = Math.max(24, Math.min(48, Math.round(bar?.getBoundingClientRect?.()?.height || 29)));
      window.electronNative?.setTitleBarOverlay?.({ color: origColor, symbolColor: origSymbol, height: h });
    }
  } catch {}

  delete window.__agyPureThemeSaved;
  delete window.__agyPureThemeWpCache;
  delete window.__agyPureThemeTitleOverridden;
  delete window.__agyPureThemeUpdateDrawer;
  delete window.__agyPureThemeOnToneChange;
  return { removed: true };
})()`;
