import { createHash } from 'node:crypto';
import { NATIVE_MONO_FALLBACK, NATIVE_SANS_FALLBACK } from './config.mjs';
import {
  buildAmbientWallpaperDataUri,
  DEFAULT_PRESET_ID,
  resolveCounterpartPresetId,
  THEME_PRESETS,
} from './palettes.mjs';

export const STYLE_ELEMENT_ID = 'agy-pure-theme-style';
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

function pickSurfaceValue(surface, ceramic, mist, glass) {
  if (surface === 'glass') return glass;
  if (surface === 'mist') return mist;
  return ceramic;
}

function resolveEffectivePreset(config, dark) {
  const baseId = config?.preset && THEME_PRESETS[config.preset] ? config.preset : DEFAULT_PRESET_ID;
  const effectiveId = resolveCounterpartPresetId(baseId, dark);
  return THEME_PRESETS[effectiveId] || THEME_PRESETS[DEFAULT_PRESET_ID];
}

function buildTokenVariablesCss(preset, dark, hasWallpaper, cornerRadius, proseLineHeight) {
  const t = preset.tokens;
  const s = t.syntax;
  const e = t.editor;
  const c = t.charts;

  return `
:root, html, body {
  color-scheme: ${dark ? 'dark' : 'light'} !important;
  --agy-pure-radius: ${cornerRadius}px;
  --agy-pure-line-height: ${proseLineHeight};

  --background: ${t.canvas} !important;
  --foreground: ${t.foreground} !important;
  --primary: ${t.primary} !important;
  --primary-foreground: ${t.primaryForeground} !important;
  --link: ${t.link} !important;
  --error: ${t.error} !important;
  --warning: ${t.warning} !important;
  --success: ${t.success} !important;

  --secondary: ${t.secondary} !important;
  --secondary-foreground: ${t.secondaryForeground} !important;
  --muted: ${t.muted} !important;
  --muted-foreground: ${t.mutedForeground} !important;
  --placeholder: ${t.placeholder} !important;

  --sidebar: ${t.sidebar} !important;
  --sidebar-secondary: ${t.sidebarSecondary} !important;
  --sidebar-muted: ${t.sidebarMuted} !important;
  --content: ${hasWallpaper ? 'transparent' : t.canvas} !important;

  --card: ${t.surface} !important;
  --card-border: ${t.borderSubtle} !important;
  --card-edge: ${t.borderStrong} !important;
  --border: ${t.borderHairline} !important;

  --shell: ${hasWallpaper ? 'transparent' : t.shell} !important;
  --shell-canvas: ${hasWallpaper ? 'transparent' : t.shell} !important;
  --scrim: ${t.scrim} !important;

  --glass: ${t.glass} !important;
  --glass-border: ${t.glassBorder} !important;
  --glass-highlight: ${t.glassHighlight} !important;

  --onyx-frame: ${t.onyxFrame} !important;
  --onyx-well: ${t.onyxWell} !important;
  --onyx-raised: ${t.elevated} !important;
  --onyx-selected: ${t.onyxSelected} !important;
  --onyx-key: ${t.elevated} !important;
  --home-glow: ${t.homeGlow} !important;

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

  --code-foreground: ${t.codeForeground} !important;
  --syntax-comment: ${s.comment} !important;
  --syntax-punctuation: ${s.punctuation} !important;
  --syntax-property: ${s.property} !important;
  --syntax-string: ${s.string} !important;
  --syntax-keyword: ${s.keyword} !important;
  --syntax-function: ${s.function} !important;
  --syntax-variable: ${s.variable} !important;
  --syntax-default-fg: ${s.defaultFg} !important;
}
`;
}

function buildWallpaperCanvasCss(preset, surface, blurPx, satPct, hasWallpaper) {
  if (!hasWallpaper) return '';
  const t = preset.tokens;
  const auxBg = pickSurfaceValue(surface, t.auxBgCeramic, t.auxBgMist, t.auxBgGlass);
  const auxBlur = surface !== 'ceramic' && blurPx > 0
    ? `backdrop-filter: blur(${Math.max(6, Math.round(blurPx * 0.85))}px) saturate(${satPct}%) !important;`
    : 'backdrop-filter: none !important;';

  return `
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
[data-testid="conversation-view"],
[data-testid="conversation-list-sidebar"],
[data-testid="conversation-list-sidebar"] .bg-sidebar,
.browser-hole-opaque > .flex-1.min-h-0.flex.flex-col {
  background: transparent !important;
  background-color: transparent !important;
}
.agy-sheet[data-sheet-inset] [data-main-content-body]::after {
  box-shadow: inset 0 0 0 1px ${t.borderHairline} !important;
}
.agy-inset-shell [data-side-panel-body],
[data-side-panel-body] {
  background: ${auxBg} !important;
  ${auxBlur}
  border-color: ${t.borderHairline} !important;
}
.agy-inset-shell [data-side-panel-strip],
[data-side-panel-strip] {
  background: transparent !important;
  border-bottom-color: ${t.borderHairline} !important;
}
.absolute.bottom-0.z-10.pointer-events-none.left-4,
.absolute.bottom-0.z-10.pointer-events-none {
  background: transparent !important;
  background-image: none !important;
}
`;
}

function buildSurfaceAndChromeCss(preset, { surface, blurPx, satPct, cornerRadius, readingBackdrop, hasWallpaper }) {
  const t = preset.tokens;
  const titleBg = pickSurfaceValue(surface, t.titleBgCeramic, t.titleBgMist, t.titleBgGlass);
  const sidebarBg = pickSurfaceValue(surface, t.sidebarBgCeramic, t.sidebarBgMist, t.sidebarBgGlass);
  const composerBg = pickSurfaceValue(surface, t.composerBgCeramic, t.composerBgMist, t.composerBgGlass);
  const bubbleBg = pickSurfaceValue(surface, t.bubbleBgCeramic, t.bubbleBgMist, t.bubbleBgGlass);
  const cardBg = pickSurfaceValue(surface, t.cardBgCeramic, t.cardBgMist, t.cardBgGlass);
  const auxBg = pickSurfaceValue(surface, t.auxBgCeramic, t.auxBgMist, t.auxBgGlass);

  const chromeBlur = surface !== 'ceramic' && blurPx > 0
    ? `backdrop-filter: blur(${blurPx}px) saturate(${satPct}%) !important;`
    : 'backdrop-filter: none !important;';
  const barBlur = surface !== 'ceramic' && blurPx > 0
    ? `backdrop-filter: blur(${Math.max(6, Math.round(blurPx * 0.85))}px) saturate(${satPct}%) !important;`
    : 'backdrop-filter: none !important;';
  const popoverBlur = surface !== 'ceramic' && blurPx > 0
    ? `backdrop-filter: blur(${Math.max(10, blurPx)}px) saturate(${Math.min(150, satPct + 10)}%) !important;`
    : 'backdrop-filter: none !important;';

  const rCard = cornerRadius;
  const rComposer = cornerRadius + 4;
  const rBubble = cornerRadius + 2;
  const rControl = Math.max(6, Math.round(cornerRadius * 0.68));

  const specularInset = `inset 0 1px 0 ${t.specularTop}`;

  return `
/* Top title bar */
.shrink-0.flex.bg-sidebar {
  position: relative !important;
  z-index: 90 !important;
  background: ${titleBg} !important;
  ${barBlur}
  border-bottom: 1px solid ${t.borderHairline} !important;
  box-shadow: none !important;
}
[data-testid="title-menu-bar"] {
  background: transparent !important;
  backdrop-filter: none !important;
  border: 0 !important;
  box-shadow: none !important;
  color: ${t.secondaryForeground} !important;
}

/* Left navigation rail & conversation list */
[data-testid="sidebar-split"] > div:first-child .bg-sidebar.h-full {
  background: ${sidebarBg} !important;
  ${chromeBlur}
  border-right: 1px solid ${t.borderHairline} !important;
  box-shadow: none !important;
}
[data-testid="sidebar-split"] > div:first-child .bg-background,
[data-testid="sidebar-split"] > div:first-child .bg-card {
  background: ${cardBg} !important;
  border: 1px solid ${t.borderHairline} !important;
  border-radius: ${rControl}px !important;
  box-shadow: ${specularInset}, ${t.shadowResting} !important;
  backdrop-filter: none !important;
  transition: border-color 160ms ease, background-color 160ms ease !important;
}
[data-testid="sidebar-split"] > div:first-child .bg-background:hover,
[data-testid="sidebar-split"] > div:first-child .bg-card:hover {
  border-color: ${t.borderStrong} !important;
}
[data-testid="conversation-row-sidebar"] {
  border-radius: ${rControl}px !important;
  transition: background-color 150ms ease, color 150ms ease !important;
}
[data-testid="conversation-row-sidebar"]:hover {
  background: ${t.sidebarMuted} !important;
}
[data-testid="conversation-row-sidebar"][aria-current="page"],
[data-testid="conversation-row-sidebar"][data-active="true"],
[data-testid="conversation-row-sidebar"].bg-sidebar-secondary,
[data-testid="conversation-row-sidebar"].bg-onyx-selected {
  background: ${t.primarySoft} !important;
  color: ${t.foreground} !important;
  box-shadow: inset 0 0 0 1px ${t.borderHairline} !important;
}

/* Right auxiliary panel (when no wallpaper is active) */
${!hasWallpaper ? `
[data-side-panel-body] {
  background: ${auxBg} !important;
  ${barBlur}
  border-left: 1px solid ${t.borderHairline} !important;
}
[data-side-panel-strip] {
  border-bottom: 1px solid ${t.borderHairline} !important;
}
` : ''}

/* Floating composer dock */
[data-testid="agent-input-box"] {
  background: transparent !important;
  backdrop-filter: none !important;
}
.surface-composer {
  background: transparent !important;
  padding: 0 !important;
  border-radius: ${rComposer}px !important;
}
.surface-composer-card {
  background: ${composerBg} !important;
  ${chromeBlur}
  border: 1px solid ${t.borderSubtle} !important;
  border-radius: ${rComposer}px !important;
  box-shadow: ${specularInset}, ${t.shadowComposer} !important;
  transition: border-color 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 180ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}
.surface-composer-card:focus-within {
  border-color: ${t.primary} !important;
  box-shadow: ${specularInset}, 0 0 0 2px ${t.primaryRing}, ${t.shadowComposerFocus} !important;
}

/* User message bubble */
[data-testid="user-message-bubble"],
.agy-user-bubble {
  background: ${bubbleBg} !important;
  color: ${t.foreground} !important;
  border: 1px solid ${t.borderHairline} !important;
  border-radius: ${rBubble}px !important;
  box-shadow: ${specularInset} !important;
  backdrop-filter: none !important;
}

/* Structured artifact, plan, and changed-files cards */
.artifact-card,
[data-testid="step-plan"],
[data-testid="changed-files-card"] > div,
[data-testid="changed-files-card-header"] {
  background: ${cardBg} !important;
  border: 1px solid ${t.borderHairline} !important;
  border-radius: ${rCard}px !important;
  box-shadow: ${specularInset}, ${t.shadowResting} !important;
  backdrop-filter: none !important;
}

/* Optional soft borderless reading veil ONLY when explicitly enabled over a wallpaper */
${readingBackdrop && hasWallpaper ? `
[data-testid="planner-response-text"],
[data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
  background: ${t.readingVeilBg} !important;
  border: none !important;
  border-radius: ${rCard}px !important;
  padding: 12px 16px !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
}
` : ''}

/* Dialogs, popovers, command palette, and titlebar dropdowns */
[role="dialog"],
[role="menu"],
.agy-fastpick,
.quick-input-widget,
[data-testid="title-menu-bar"] .border-menu-border {
  color: ${t.foreground} !important;
  background: ${t.popoverBg} !important;
  ${popoverBlur}
  border: 1px solid ${t.borderSubtle} !important;
  border-radius: ${rCard}px !important;
  box-shadow: ${specularInset}, ${t.shadowPopover} !important;
}
body[data-agy-theme] .surface-opaque,
body[data-agy-theme] .surface-glass {
  color: ${t.foreground} !important;
}
`;
}

function buildTypographyAndMarkdownCss(preset, { cornerRadius, proseLineHeight }) {
  const t = preset.tokens;
  const rCode = Math.max(8, cornerRadius - 2);
  const rTable = Math.max(8, cornerRadius - 2);

  return `
/* Refined reading rhythm & Markdown containment */
[data-testid="planner-response-text"],
[data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
  max-width: 100% !important;
  min-width: 0 !important;
  box-sizing: border-box !important;
  overflow-x: clip !important;
  line-height: ${proseLineHeight} !important;
  color: ${t.foreground} !important;
}
[data-testid="planner-response-text"] p,
[data-testid="planner-response-text"] li {
  line-height: ${proseLineHeight} !important;
}
[data-testid="planner-response-text"] a {
  color: ${t.link} !important;
  text-underline-offset: 3px !important;
}
[data-testid="planner-response-text"] blockquote {
  background: ${t.blockquoteBg} !important;
  border-left: 3px solid ${t.blockquoteBorder} !important;
  border-radius: 0 ${rCode}px ${rCode}px 0 !important;
  padding: 8px 14px !important;
  color: ${t.secondaryForeground} !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
[data-testid="planner-response-text"] pre {
  background: ${t.codeBg} !important;
  border: 1px solid ${t.codeBorder} !important;
  border-radius: ${rCode}px !important;
  color: ${t.codeForeground} !important;
  overflow-x: auto !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
[data-testid="planner-response-text"] :not(pre) > code {
  background: ${t.codeInlineBg} !important;
  border: 1px solid ${t.borderHairline} !important;
  border-radius: 5px !important;
  padding: 1px 5px !important;
  color: ${t.codeForeground} !important;
}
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
[data-testid="planner-response-text"] .agy-md-table {
  background: ${t.tableBg} !important;
  border: 1px solid ${t.tableBorder} !important;
  border-radius: ${rTable}px !important;
  overflow: hidden !important;
}
[data-testid="planner-response-text"] table.md-table-el thead th {
  background: ${t.tableHeaderBg} !important;
  color: ${t.foreground} !important;
  border-bottom: 1px solid ${t.tableBorder} !important;
  font-weight: 600 !important;
}
[data-testid="planner-response-text"] table.md-table-el td {
  border-color: ${t.borderHairline} !important;
}
[data-testid="planner-response-text"] table.md-table-el tbody tr:hover {
  background: ${t.tableRowHover} !important;
}

/* Collapsible tool summaries */
[data-testid="tool-group-collapsible"],
[data-testid="worked-for-collapsible"] {
  color: ${t.mutedForeground} !important;
  font-weight: 500 !important;
}
[data-testid="tool-group-collapsible"]:hover,
[data-testid="worked-for-collapsible"]:hover {
  color: ${t.link} !important;
}

/* Thin rounded scrollbars */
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
[data-testid="planner-response-text"] > :not(.katex):not(.katex-display),
[data-testid="user-message-bubble"],
[data-testid="sidebar-split"],
[data-testid="title-menu-bar"],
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
`;
}

export function buildVariantCss(config = {}, { dark, customCss = '', hasWallpaper = false } = {}) {
  const basePreset = THEME_PRESETS[config?.preset] || THEME_PRESETS[DEFAULT_PRESET_ID];
  const activeDark = typeof dark === 'boolean' ? dark : basePreset.themeMode === 'dark';
  const preset = resolveEffectivePreset(config, activeDark);

  const surface = ['ceramic', 'mist', 'glass'].includes(config?.surface) ? config.surface : preset.surface;
  const rawBlur = clamp(config?.glassBlur, 0, 28, preset.glassBlur);
  const blurPx = surface === 'ceramic'
    ? 0
    : surface === 'mist'
      ? Math.max(4, Math.min(18, Math.round(rawBlur || 10)))
      : Math.max(8, Math.min(28, Math.round(rawBlur || 16)));
  const satPct = surface === 'glass' ? 136 : surface === 'mist' ? 114 : 100;
  const cornerRadius = Math.round(clamp(config?.cornerRadius, 6, 20, preset.cornerRadius));
  const proseLineHeight = Number(clamp(config?.proseLineHeight, 1.45, 1.85, preset.proseLineHeight).toFixed(2));
  const readingBackdrop = typeof config?.readingBackdrop === 'boolean'
    ? config.readingBackdrop
    : preset.readingBackdrop;

  return [
    buildTokenVariablesCss(preset, activeDark, hasWallpaper, cornerRadius, proseLineHeight),
    buildWallpaperCanvasCss(preset, surface, blurPx, satPct, hasWallpaper),
    buildSurfaceAndChromeCss(preset, { surface, blurPx, satPct, cornerRadius, readingBackdrop, hasWallpaper }),
    buildTypographyAndMarkdownCss(preset, { cornerRadius, proseLineHeight }),
    buildFontCss(config?.uiFont, config?.monoFont),
    customCss ? `/* User custom.css */\n${customCss}` : '',
  ].filter(Boolean).join('\n');
}

function buildSingleVariant(config, { dark, customCss = '', wallpaperDataUri = '' }) {
  const preset = resolveEffectivePreset(config, dark);
  const t = preset.tokens;
  const surface = ['ceramic', 'mist', 'glass'].includes(config?.surface) ? config.surface : preset.surface;

  let resolvedUri = wallpaperDataUri || '';
  if (!resolvedUri && config?.wallpaper === 'ambient') {
    resolvedUri = buildAmbientWallpaperDataUri(preset.id, dark, { force: true });
  }
  const hasWallpaper = Boolean(resolvedUri) && config?.wallpaper !== 'none';

  const css = buildVariantCss(config, { dark, customCss, hasWallpaper });

  const opacity = clamp(config?.wallpaperOpacity, 0.1, 1.0, preset.wallpaperOpacity);
  const blur = Math.round(clamp(config?.wallpaperBlur, 0, 24, preset.wallpaperBlur));
  const scrim = clamp(config?.wallpaperScrim, 0.0, 0.85, preset.wallpaperScrim);

  const wallpaper = hasWallpaper
    ? {
        dataUri: resolvedUri,
        opacity,
        blur,
        scrim,
        baseColor: t.wallpaperBase,
        veil: `linear-gradient(180deg, rgba(${t.wallpaperVeilRgb}, ${(scrim * 0.86).toFixed(3)}) 0%, rgba(${t.wallpaperVeilRgb}, ${scrim.toFixed(3)}) 58%, rgba(${t.wallpaperVeilRgb}, ${Math.min(0.92, scrim + 0.08).toFixed(3)}) 100%)`,
      }
    : null;

  const titleBarColor = hasWallpaper || surface !== 'ceramic' ? '#00000000' : t.titleBarSolid;

  return {
    dark: Boolean(dark),
    presetId: preset.id,
    css,
    wallpaper,
    titleBar: {
      color: titleBarColor,
      symbolColor: t.titleBarSymbol,
    },
  };
}

export function buildThemeBundle(config = {}, {
  customCss = '',
  lightWallpaperDataUri = '',
  darkWallpaperDataUri = '',
  wallpaperLightUri = '',
  wallpaperDarkUri = '',
  wallpaperDataUri = '',
} = {}) {
  const basePreset = THEME_PRESETS[config?.preset] || THEME_PRESETS[DEFAULT_PRESET_ID];
  const themeMode = ['light', 'dark', 'system'].includes(config?.themeMode)
    ? config.themeMode
    : basePreset.themeMode;
  const paused = Boolean(config?.paused);

  const lightUri = lightWallpaperDataUri || wallpaperLightUri || wallpaperDataUri || '';
  const darkUri = darkWallpaperDataUri || wallpaperDarkUri || wallpaperDataUri || '';

  const variants = {
    light: buildSingleVariant(config, { dark: false, customCss, wallpaperDataUri: lightUri }),
    dark: buildSingleVariant(config, { dark: true, customCss, wallpaperDataUri: darkUri }),
  };

  const payload = {
    preset: basePreset.id,
    themeMode,
    paused,
    variants,
  };

  const hash = createHash('sha256')
    .update(JSON.stringify(payload))
    .digest('hex')
    .slice(0, 16);

  return {
    hash,
    ...payload,
  };
}

export function buildApplyExpression(bundle) {
  const serialized = JSON.stringify(bundle);
  return `(() => {
  const B = ${serialized};
  const STYLE_ID = ${JSON.stringify(STYLE_ELEMENT_ID)};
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

  const ensureSnapshot = () => {
    const body = document.body;
    if (!window.__agyPureThemeSaved) {
      let sidebarBg = '';
      let fgColor = '';
      try {
        if (typeof getComputedStyle === 'function') {
          const cs = getComputedStyle(root);
          sidebarBg = cs?.getPropertyValue('--sidebar')?.trim() || '';
          fgColor = cs?.getPropertyValue('--secondary-foreground')?.trim() || '';
        }
      } catch {}
      window.__agyPureThemeSaved = {
        htmlClasses: captureClasses(root),
        bodyClasses: captureClasses(body),
        titleBar: { sidebarBg, fgColor },
      };
    } else if (body && !window.__agyPureThemeSaved.bodyClasses) {
      window.__agyPureThemeSaved.bodyClasses = captureClasses(body);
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
    const isOrigDark = saved?.htmlClasses
      ? Boolean(saved.htmlClasses.dark || saved.htmlClasses.themeDark)
      : true;
    const color = saved?.titleBar?.sidebarBg || (isOrigDark ? '#18181b' : '#f4f4f5');
    const symbolColor = saved?.titleBar?.fgColor || (isOrigDark ? '#e4e4e7' : '#18181b');
    try {
      if (window.electronNative?.customWindowControls !== true) {
        window.electronNative?.setTitleBarOverlay?.({ color, symbolColor, height: measureTitleBarHeight() });
      }
    } catch {}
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

  // Handle Compare-Original paused mode without tearing down the Settings Drawer
  if (B.paused) {
    stopMediaListener();
    stopBodyWait();
    document.getElementById(STYLE_ID)?.remove();
    document.getElementById(WP_ID)?.remove();
    const saved = window.__agyPureThemeSaved;
    if (saved) {
      restoreClasses(root, saved.htmlClasses);
      restoreClasses(document.body, saved.bodyClasses);
      restoreTitleBar();
    }
    root.removeAttribute('data-agy-pure-theme');
    root.setAttribute('data-agy-pure-theme-paused', 'true');
    root.dataset.agyPureThemeHash = B.hash;
    root.dataset.agyPureThemePreset = B.preset || '';
    try { window.__agyPureThemeOnToneChange?.(null, true); } catch {}
    return { applied: true, paused: true, deferredBody: false, dark: false, hash: B.hash };
  }

  const mq = B.themeMode === 'system' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

  const pickVariant = () => {
    if (B.themeMode === 'dark') return B.variants.dark;
    if (B.themeMode === 'light') return B.variants.light;
    return mq?.matches ? B.variants.dark : B.variants.light;
  };

  const mountBodyParts = variant => {
    const body = document.body;
    if (!body) return false;
    ensureSnapshot();
    const isDark = Boolean(variant.dark);
    applyClasses(body, isDark);

    const existingWp = document.getElementById(WP_ID);
    if (variant.wallpaper && variant.wallpaper.dataUri) {
      const wp = existingWp || document.createElement('div');
      wp.id = WP_ID;
      wp.setAttribute('aria-hidden', 'true');
      wp.style.cssText = 'position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:' + variant.wallpaper.baseColor + ';';

      const img = document.createElement('div');
      const blur = Number(variant.wallpaper.blur || 0);
      const scale = blur > 0 ? ' scale(1.06)' : '';
      const filterStr = blur > 0 ? 'filter:blur(' + blur + 'px);' : '';
      img.style.cssText = 'position:absolute;inset:0;background-image:url("' + variant.wallpaper.dataUri + '");background-size:cover;background-position:center;opacity:' + variant.wallpaper.opacity + ';transform:translateZ(0)' + scale + ';' + filterStr;

      const veil = document.createElement('div');
      veil.style.cssText = 'position:absolute;inset:0;background:' + variant.wallpaper.veil + ';';

      wp.replaceChildren(img, veil);
      if (!existingWp) {
        body.prepend(wp);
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
  const WP_ID = ${JSON.stringify(WALLPAPER_ELEMENT_ID)};
  const DRAWER_ID = 'agy-pure-theme-drawer-host';

  document.getElementById(STYLE_ID)?.remove();
  document.getElementById(WP_ID)?.remove();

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

  const root = document.documentElement;
  const body = document.body;
  if (root) {
    root.removeAttribute('data-agy-pure-theme');
    root.removeAttribute('data-agy-pure-theme-paused');
    root.removeAttribute('data-agy-pure-theme-hash');
    root.removeAttribute('data-agy-pure-theme-preset');
    if (root.dataset) {
      delete root.dataset.agyPureThemeHash;
      delete root.dataset.agyPureThemePreset;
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

  const isOrigDark = saved?.htmlClasses
    ? Boolean(saved.htmlClasses.dark || saved.htmlClasses.themeDark)
    : Boolean(root?.classList.contains('dark') || root?.classList.contains('theme-dark'));
  const origColor = saved?.titleBar?.sidebarBg || (isOrigDark ? '#18181b' : '#f4f4f5');
  const origSymbol = saved?.titleBar?.fgColor || (isOrigDark ? '#e4e4e7' : '#18181b');
  try {
    if (window.electronNative?.customWindowControls !== true) {
      const bar = document.querySelector?.('[data-testid="title-menu-bar"]');
      const h = Math.max(24, Math.min(48, Math.round(bar?.getBoundingClientRect?.()?.height || 29)));
      window.electronNative?.setTitleBarOverlay?.({ color: origColor, symbolColor: origSymbol, height: h });
    }
  } catch {}

  delete window.__agyPureThemeSaved;
  delete window.__agyPureThemeUpdateDrawer;
  delete window.__agyPureThemeOnToneChange;
  return { removed: true };
})()`;
