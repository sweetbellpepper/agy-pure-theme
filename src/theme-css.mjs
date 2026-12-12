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

const LEGACY_SURFACE_MAP = Object.freeze({
  ceramic: 'solid',
  mist: 'frosted',
  glass: 'liquid',
});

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

function normalizeSurface(raw, fallback = 'liquid') {
  if (raw === 'solid' || raw === 'frosted' || raw === 'liquid') return raw;
  if (typeof raw === 'string' && LEGACY_SURFACE_MAP[raw]) return LEGACY_SURFACE_MAP[raw];
  return fallback;
}

function pickSurfaceValue(surface, solid, frosted, liquid) {
  if (surface === 'liquid') return liquid;
  if (surface === 'frosted') return frosted;
  return solid;
}

function resolveEffectivePreset(config, dark) {
  const baseId = config?.preset && THEME_PRESETS[config.preset] ? config.preset : DEFAULT_PRESET_ID;
  const effectiveId = resolveCounterpartPresetId(baseId, dark);
  return THEME_PRESETS[effectiveId] || THEME_PRESETS[DEFAULT_PRESET_ID];
}

function resolveBlurPx(surface, rawBlur, fallbackBlur) {
  if (surface === 'solid') return 0;
  const val = clamp(rawBlur, 0, 28, fallbackBlur);
  if (surface === 'frosted') return Math.max(8, Math.min(24, Math.round(val || 16)));
  return Math.max(14, Math.min(28, Math.round(val || 22)));
}

function buildTokenVariablesCss(preset, dark, hasWallpaper, cornerRadius, proseLineHeight) {
  const t = preset.tokens;
  const s = t.syntax;
  const e = t.editor;
  const c = t.charts;
  const canvasToken = hasWallpaper ? 'transparent' : t.canvas;
  const shellToken = hasWallpaper ? 'transparent' : t.shell;

  return `
:root,
html[data-agy-pure-theme],
html[data-agy-pure-theme] body,
html[data-agy-pure-theme] body[data-agy-theme] {
  color-scheme: ${dark ? 'dark' : 'light'} !important;
  --agy-pure-radius: ${cornerRadius}px;
  --agy-pure-line-height: ${proseLineHeight};

  --background: ${t.canvas} !important;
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
  --link: ${t.link} !important;
  --success: ${t.success} !important;
  --warning: ${t.warning} !important;
  --error: ${t.error} !important;

  --secondary: ${t.secondary} !important;
  --muted: ${t.muted} !important;
  --hover-wash: ${t.hoverWash} !important;
  --bg-selection: ${e.selection} !important;

  --sidebar: ${t.sidebar} !important;
  --sidebar-secondary: ${t.sidebarSecondary} !important;
  --sidebar-muted: ${t.sidebarMuted} !important;

  --card: ${t.surface} !important;
  --card-border: ${t.borderSubtle} !important;
  --card-edge: ${t.borderStrong} !important;
  --border: ${t.borderHairline} !important;
  --menu-border: ${t.borderSubtle} !important;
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

  --vscode-editor-background: ${t.canvas} !important;
  --vscode-sideBar-background: ${t.sidebar} !important;
  --vscode-panel-background: ${t.surface} !important;
  --vscode-foreground: ${t.foreground} !important;
  --vscode-descriptionForeground: ${t.mutedForeground} !important;

  --sdk-color-surface: ${t.surface} !important;
  --sdk-color-canvas: ${t.canvas} !important;
  --sdk-sidebar-bg: ${t.sidebar} !important;
  --sdk-primary: ${t.primary} !important;
  --sdk-border: ${t.borderHairline} !important;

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

html[data-agy-pure-theme] body {
  color: var(--foreground);
}
`;
}

function buildWallpaperCanvasCss(hasWallpaper, borderHairline) {
  if (!hasWallpaper) return '';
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
[data-testid="main-content-body"],
[data-testid="conversation-view"],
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
  border-bottom-color: ${borderHairline} !important;
}
.absolute.bottom-0.z-10.pointer-events-none.left-4,
.absolute.bottom-0.z-10.pointer-events-none {
  background: transparent !important;
  background-image: none !important;
}
`;
}

function buildCuratedSurfaceAndChromeCss(preset, { surface, dark, blurPx, cornerRadius, readingBackdrop, hasWallpaper }) {
  const t = preset.tokens;
  const isSolid = surface === 'solid';
  const isLiquid = surface === 'liquid';

  const titleBg = pickSurfaceValue(surface, t.titleBgSolid, t.titleBgFrosted, t.titleBgLiquid);
  const sidebarBg = pickSurfaceValue(surface, t.sidebarBgSolid, t.sidebarBgFrosted, t.sidebarBgLiquid);
  const composerBg = pickSurfaceValue(surface, t.composerBgSolid, t.composerBgFrosted, t.composerBgLiquid);
  const bubbleBg = pickSurfaceValue(surface, t.bubbleBgSolid, t.bubbleBgFrosted, t.bubbleBgLiquid);
  const cardBg = pickSurfaceValue(surface, t.cardBgSolid, t.cardBgFrosted, t.cardBgLiquid);
  const auxBg = pickSurfaceValue(surface, t.auxBgSolid, t.auxBgFrosted, t.auxBgLiquid);
  const popoverBg = pickSurfaceValue(surface, t.popoverBgSolid, t.popoverBgFrosted, t.popoverBgLiquid);

  const satPct = isLiquid ? 185 : isSolid ? 100 : 135;
  const brightStr = isLiquid ? ` brightness(${dark ? 1.06 : 1.03})` : '';
  const chromeBlur = isSolid
    ? 'backdrop-filter: none !important;'
    : `backdrop-filter: blur(${blurPx}px) saturate(${satPct}%)${brightStr} !important;`;
  const barBlur = isSolid
    ? 'backdrop-filter: none !important;'
    : `backdrop-filter: blur(${Math.max(10, Math.round(blurPx * 0.9))}px) saturate(${satPct}%)${brightStr} !important;`;
  const cardBlur = isLiquid
    ? `backdrop-filter: blur(${Math.max(14, Math.round(blurPx * 0.86))}px) saturate(185%) brightness(${dark ? 1.05 : 1.03}) !important;`
    : isSolid
      ? 'backdrop-filter: none !important;'
      : `backdrop-filter: blur(${Math.max(8, Math.round(blurPx * 0.65))}px) saturate(125%) !important;`;
  const popoverBlur = isSolid
    ? 'backdrop-filter: none !important;'
    : `backdrop-filter: blur(${Math.max(14, blurPx)}px) saturate(${isLiquid ? 190 : 145}%)${brightStr} !important;`;

  const sheenProp = isLiquid
    ? `background-image: ${t.liquidSheen} !important;`
    : 'background-image: none !important;';

  const rCard = cornerRadius;
  const rComposer = cornerRadius + 4;
  const rBubble = cornerRadius + 2;
  const rControl = Math.max(6, Math.round(cornerRadius * 0.68));

  const cardBorderColor = isLiquid ? t.liquidBorder : t.borderHairline;
  const composerBorderColor = isLiquid ? t.liquidBorder : t.borderSubtle;
  const popoverBorderColor = isLiquid ? t.liquidBorder : t.borderSubtle;

  const cardShadow = isLiquid
    ? `inset 0 1.5px 0 ${t.liquidRimTop}, inset 0 -1px 0 ${t.liquidRimBottom}, 0 0 0 0.5px ${t.liquidOuterBorder}, ${t.shadowLiquid}`
    : isSolid
      ? t.shadowResting
      : `inset 0 1px 0 ${t.specularTop}, ${t.shadowResting}`;

  const bubbleShadow = isLiquid
    ? `inset 0 1.5px 0 ${t.liquidRimTop}, inset 0 -1px 0 ${t.liquidRimBottom}, 0 0 0 0.5px ${t.liquidOuterBorder}, ${t.shadowLiquid}`
    : isSolid
      ? 'none'
      : `inset 0 1px 0 ${t.specularTop}, ${t.shadowResting}`;

  const composerShadow = isLiquid
    ? `inset 0 1.5px 0 ${t.liquidRimTop}, inset 0 -1px 0 ${t.liquidRimBottom}, 0 0 0 0.5px ${t.liquidOuterBorder}, ${t.shadowLiquidComposer}`
    : isSolid
      ? t.shadowComposer
      : `inset 0 1px 0 ${t.specularTop}, ${t.shadowComposer}`;

  const composerFocusShadow = isLiquid
    ? `inset 0 1.5px 0 ${t.liquidRimTop}, inset 0 -1px 0 ${t.liquidRimBottom}, ${t.shadowLiquidComposerFocus}`
    : `inset 0 1px 0 ${t.specularTop}, 0 0 0 2px ${t.primaryRing}, ${t.shadowComposerFocus}`;

  const popoverShadow = isLiquid
    ? `inset 0 1.5px 0 ${t.liquidRimTop}, inset 0 -1px 0 ${t.liquidRimBottom}, 0 0 0 0.5px ${t.liquidOuterBorder}, ${t.shadowLiquidPopover}`
    : `inset 0 1px 0 ${t.specularTop}, ${t.shadowPopover}`;

  const activeBarGlow = isLiquid ? `box-shadow: 0 0 10px ${t.primaryRing} !important;` : 'box-shadow: none !important;';
  const chromeTopRim = isLiquid ? `box-shadow: inset 0 -1px 0 ${t.liquidRimBottom} !important;` : 'box-shadow: none !important;';

  return `
/* Top title menu bar (Antigravity 2.37 & 2.38) */
header[data-testid="title-menu-bar"],
.shrink-0.flex.bg-sidebar {
  position: relative !important;
  z-index: 90 !important;
  background-color: ${titleBg} !important;
  ${isLiquid ? `background-image: linear-gradient(180deg, ${t.liquidRimTop} 0%, transparent 18%, transparent 100%) !important;` : 'background-image: none !important;'}
  ${barBlur}
  border-bottom: 1px solid ${cardBorderColor} !important;
  ${chromeTopRim}
}
.shrink-0.flex.bg-sidebar [data-testid="title-menu-bar"] {
  background: transparent !important;
  background-image: none !important;
  backdrop-filter: none !important;
  border: 0 !important;
  box-shadow: none !important;
}

/* Workspace pane titlebar toolbar */
[data-testid="pane-titlebar-toolbar"] {
  background-color: ${isSolid ? t.canvas : titleBg} !important;
  ${barBlur}
  border-bottom: 1px solid ${t.borderHairline} !important;
}

/* Left primary sidebar & conversation rail */
[data-testid="sidebar-split"] > aside,
[data-testid="sidebar-split"] > div:first-child > .bg-sidebar,
[data-testid="sidebar-split"] > div:first-child:not(:has(> .bg-sidebar)) {
  background-color: ${sidebarBg} !important;
  ${isLiquid ? sheenProp : 'background-image: none !important;'}
  ${chromeBlur}
  border-right: 1px solid ${cardBorderColor} !important;
  ${isLiquid ? `box-shadow: inset -1px 0 0 ${t.liquidRimTop} !important;` : 'box-shadow: none !important;'}
}
[data-testid="sidebar-split"] > aside .bg-sidebar,
.agy-shell aside .bg-sidebar {
  background: transparent !important;
  background-image: none !important;
  backdrop-filter: none !important;
}

/* Sidebar raised buttons & quick actions */
[data-testid="sidebar-split"] > aside :is(.bg-background, .bg-card),
[data-testid="sidebar-split"] > div:first-child :is(.bg-background, .bg-card) {
  background-color: ${cardBg} !important;
  ${sheenProp}
  border: 1px solid ${cardBorderColor} !important;
  border-radius: ${rControl}px !important;
  box-shadow: ${cardShadow} !important;
  transition: border-color 160ms ease, background-color 160ms ease, box-shadow 160ms ease !important;
}
[data-testid="sidebar-split"] > aside :is(.bg-background, .bg-card):hover,
[data-testid="sidebar-split"] > div:first-child :is(.bg-background, .bg-card):hover {
  border-color: ${t.borderStrong} !important;
}

/* Conversation rows & luminous 3px left-edge active indicator */
[data-testid="conversation-row-sidebar"] {
  position: relative !important;
  border-radius: ${rControl}px !important;
  transition: background-color 150ms ease, color 150ms ease, box-shadow 150ms ease !important;
}
[data-testid="conversation-row-sidebar"]:hover {
  background-color: ${t.sidebarMuted} !important;
}
[data-testid="conversation-row-sidebar"]:is([data-selected="true"], [aria-current="page"], [data-active="true"], .bg-sidebar-secondary, .bg-onyx-selected) {
  background-color: ${t.primarySoft} !important;
  box-shadow: inset 0 0 0 1px ${isLiquid ? t.liquidBorder : t.borderHairline} !important;
}
[data-testid="conversation-row-sidebar"]:is([data-selected="true"], [aria-current="page"], [data-active="true"], .bg-sidebar-secondary, .bg-onyx-selected)::before {
  content: "" !important;
  position: absolute !important;
  left: 3px !important;
  top: 6px !important;
  bottom: 6px !important;
  width: 3px !important;
  border-radius: 999px !important;
  background: var(--primary) !important;
  ${activeBarGlow}
  pointer-events: none !important;
}

/* Right overview & auxiliary side panel */
[data-testid="overview-panel-host-sibling"],
[data-side-panel-body]:not([data-testid="overview-panel-host-sibling"] *),
[data-testid="overview-panel"]:not([data-testid="overview-panel-host-sibling"] *) {
  background-color: ${auxBg} !important;
  ${isLiquid ? sheenProp : 'background-image: none !important;'}
  ${chromeBlur}
  border-left: 1px solid ${cardBorderColor} !important;
  ${isLiquid ? `box-shadow: inset 1px 0 0 ${t.liquidRimTop} !important;` : 'box-shadow: none !important;'}
}
[data-testid="overview-panel-host-sibling"] > [data-testid="overview-panel"],
[data-testid="overview-panel-host-sibling"] [data-side-panel-body] {
  background: transparent !important;
  background-image: none !important;
  backdrop-filter: none !important;
  border-left: 0 !important;
}
[data-side-panel-strip] {
  border-bottom: 1px solid ${t.borderHairline} !important;
}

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
  background-color: ${composerBg} !important;
  ${sheenProp}
  ${chromeBlur}
  border: 1px solid ${composerBorderColor} !important;
  border-radius: ${rComposer}px !important;
  box-shadow: ${composerShadow} !important;
  transition: border-color 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease !important;
}
.surface-composer-card:focus-within {
  border-color: ${t.primary} !important;
  box-shadow: ${composerFocusShadow} !important;
}

/* User message bubbles */
[data-testid="user-message-bubble"],
.agy-user-bubble,
[data-testid="user-input-step"]:not(:has([data-testid="user-message-bubble"])) {
  background-color: ${bubbleBg} !important;
  ${sheenProp}
  ${cardBlur}
  border: 1px solid ${cardBorderColor} !important;
  border-radius: ${rBubble}px !important;
  box-shadow: ${bubbleShadow} !important;
}

/* Structured artifact, step-plan, and changed-files cards */
.artifact-card,
[data-testid="step-plan"],
[data-testid="changed-files-card"] > div,
[data-testid="changed-files-card-header"] {
  background-color: ${cardBg} !important;
  ${sheenProp}
  ${cardBlur}
  border: 1px solid ${cardBorderColor} !important;
  border-radius: ${rCard}px !important;
  box-shadow: ${cardShadow} !important;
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

/* Floating dialogs, menus, popovers, and model selector */
[data-testid="model-selector-panel"],
[data-hover-card-popup],
[data-radix-popper-content-wrapper] [role="menu"],
[role="dialog"],
[role="menu"],
.agy-fastpick,
.quick-input-widget,
[data-testid="title-menu-bar"] .border-menu-border {
  background-color: ${popoverBg} !important;
  ${sheenProp}
  ${popoverBlur}
  border: 1px solid ${popoverBorderColor} !important;
  border-radius: ${rCard}px !important;
  box-shadow: ${popoverShadow} !important;
}
`;
}

function buildNativeOpticalCss({ surface, dark, blurPx, cornerRadius, proseLineHeight, readingBackdrop, hasWallpaper }) {
  const isSolid = surface === 'solid';
  const isLiquid = surface === 'liquid';
  const satPct = isLiquid ? 185 : isSolid ? 100 : 135;
  const brightStr = isLiquid ? ` brightness(${dark ? 1.06 : 1.03})` : '';

  const chromeBlur = isSolid
    ? 'backdrop-filter: none !important;'
    : `backdrop-filter: blur(${blurPx}px) saturate(${satPct}%)${brightStr} !important;`;
  const barBlur = isSolid
    ? 'backdrop-filter: none !important;'
    : `backdrop-filter: blur(${Math.max(10, Math.round(blurPx * 0.9))}px) saturate(${satPct}%)${brightStr} !important;`;
  const cardBlur = isLiquid
    ? `backdrop-filter: blur(${Math.max(14, Math.round(blurPx * 0.86))}px) saturate(185%) brightness(${dark ? 1.05 : 1.03}) !important;`
    : isSolid
      ? 'backdrop-filter: none !important;'
      : `backdrop-filter: blur(${Math.max(8, Math.round(blurPx * 0.65))}px) saturate(125%) !important;`;

  const barPct = isSolid ? 100 : isLiquid ? 58 : 80;
  const cardPct = isSolid ? 100 : isLiquid ? 60 : 84;
  const popPct = isSolid ? 100 : isLiquid ? 72 : 88;

  const rCard = cornerRadius;
  const rComposer = cornerRadius + 4;
  const rBubble = cornerRadius + 2;
  const rControl = Math.max(6, Math.round(cornerRadius * 0.68));
  const rCode = Math.max(8, cornerRadius - 2);

  const sheenImg = isLiquid
    ? `background-image: linear-gradient(148deg, color-mix(in srgb, #ffffff ${dark ? 13 : 68}%, transparent) 0%, transparent 40%, color-mix(in srgb, var(--primary, #4285f4) 8%, transparent) 100%) !important;`
    : 'background-image: none !important;';

  const rimTop = `color-mix(in srgb, #ffffff ${dark ? 22 : 90}%, transparent)`;
  const rimBottom = `color-mix(in srgb, var(--primary, #4285f4) 16%, transparent)`;
  const opticalBorder = isLiquid
    ? `color-mix(in srgb, #ffffff ${dark ? 18 : 74}%, var(--border, rgba(128,128,128,0.22)))`
    : 'var(--border, rgba(128,128,128,0.18))';

  const cardShadow = isLiquid
    ? `inset 0 1.5px 0 ${rimTop}, inset 0 -1px 0 ${rimBottom}, 0 8px 28px rgba(0, 0, 0, ${dark ? 0.34 : 0.08})`
    : isSolid
      ? `0 1px 3px rgba(0, 0, 0, ${dark ? 0.24 : 0.05})`
      : `inset 0 1px 0 ${rimTop}, 0 4px 16px rgba(0, 0, 0, ${dark ? 0.28 : 0.06})`;

  const composerShadow = isLiquid
    ? `inset 0 1.5px 0 ${rimTop}, inset 0 -1px 0 ${rimBottom}, 0 14px 40px rgba(0, 0, 0, ${dark ? 0.42 : 0.11})`
    : `0 10px 28px rgba(0, 0, 0, ${dark ? 0.34 : 0.08})`;

  const composerFocusShadow = isLiquid
    ? `inset 0 1.5px 0 ${rimTop}, inset 0 -1px 0 ${rimBottom}, 0 0 0 2.5px color-mix(in srgb, var(--primary, #4285f4) 30%, transparent), 0 18px 46px rgba(0, 0, 0, ${dark ? 0.46 : 0.12})`
    : `0 0 0 2px color-mix(in srgb, var(--primary, #4285f4) 26%, transparent), 0 12px 32px rgba(0, 0, 0, ${dark ? 0.38 : 0.10})`;

  return `
/* Native Optical Mode — 100% preserves host theme & font colors while adding optical material physics */
:root {
  --agy-pure-radius: ${cornerRadius}px;
  --agy-pure-line-height: ${proseLineHeight};
}

header[data-testid="title-menu-bar"],
.shrink-0.flex.bg-sidebar {
  position: relative !important;
  z-index: 90 !important;
  background-color: color-mix(in srgb, var(--sidebar, var(--background)) ${barPct}%, transparent) !important;
  ${barBlur}
  border-bottom: 1px solid ${opticalBorder} !important;
}
.shrink-0.flex.bg-sidebar [data-testid="title-menu-bar"] {
  background: transparent !important;
  backdrop-filter: none !important;
  border: 0 !important;
}

[data-testid="pane-titlebar-toolbar"] {
  background-color: color-mix(in srgb, var(--background) ${isSolid ? 100 : barPct}%, transparent) !important;
  ${barBlur}
}

[data-testid="sidebar-split"] > aside,
[data-testid="sidebar-split"] > div:first-child > .bg-sidebar,
[data-testid="sidebar-split"] > div:first-child:not(:has(> .bg-sidebar)) {
  background-color: color-mix(in srgb, var(--sidebar, var(--background)) ${barPct}%, transparent) !important;
  ${isLiquid ? sheenImg : 'background-image: none !important;'}
  ${chromeBlur}
  border-right: 1px solid ${opticalBorder} !important;
}
[data-testid="sidebar-split"] > aside .bg-sidebar,
.agy-shell aside .bg-sidebar {
  background: transparent !important;
  backdrop-filter: none !important;
}

[data-testid="conversation-row-sidebar"] {
  position: relative !important;
  border-radius: ${rControl}px !important;
  transition: background-color 150ms ease, box-shadow 150ms ease !important;
}
[data-testid="conversation-row-sidebar"]:is([data-selected="true"], [aria-current="page"], [data-active="true"], .bg-sidebar-secondary, .bg-onyx-selected)::before {
  content: "" !important;
  position: absolute !important;
  left: 3px !important;
  top: 6px !important;
  bottom: 6px !important;
  width: 3px !important;
  border-radius: 999px !important;
  background: var(--primary, #4285f4) !important;
  pointer-events: none !important;
}

[data-testid="overview-panel-host-sibling"],
[data-side-panel-body]:not([data-testid="overview-panel-host-sibling"] *),
[data-testid="overview-panel"]:not([data-testid="overview-panel-host-sibling"] *) {
  background-color: color-mix(in srgb, var(--sidebar, var(--background)) ${barPct}%, transparent) !important;
  ${isLiquid ? sheenImg : 'background-image: none !important;'}
  ${chromeBlur}
  border-left: 1px solid ${opticalBorder} !important;
}
[data-testid="overview-panel-host-sibling"] > [data-testid="overview-panel"],
[data-testid="overview-panel-host-sibling"] [data-side-panel-body] {
  background: transparent !important;
  backdrop-filter: none !important;
  border-left: 0 !important;
}

[data-testid="agent-input-box"],
.surface-composer {
  background: transparent !important;
  border-radius: ${rComposer}px !important;
}
.surface-composer-card {
  background-color: color-mix(in srgb, var(--card, var(--background)) ${cardPct}%, transparent) !important;
  ${sheenImg}
  ${chromeBlur}
  border: 1px solid ${opticalBorder} !important;
  border-radius: ${rComposer}px !important;
  box-shadow: ${composerShadow} !important;
  transition: border-color 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 180ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}
.surface-composer-card:focus-within {
  border-color: var(--primary, #4285f4) !important;
  box-shadow: ${composerFocusShadow} !important;
}

[data-testid="user-message-bubble"],
.agy-user-bubble,
[data-testid="user-input-step"]:not(:has([data-testid="user-message-bubble"])) {
  background-color: color-mix(in srgb, var(--card, var(--secondary)) ${cardPct}%, transparent) !important;
  ${sheenImg}
  ${cardBlur}
  border: 1px solid ${opticalBorder} !important;
  border-radius: ${rBubble}px !important;
  box-shadow: ${cardShadow} !important;
}

.artifact-card,
[data-testid="step-plan"],
[data-testid="changed-files-card"] > div,
[data-testid="changed-files-card-header"] {
  background-color: color-mix(in srgb, var(--card, var(--background)) ${cardPct}%, transparent) !important;
  ${sheenImg}
  ${cardBlur}
  border: 1px solid ${opticalBorder} !important;
  border-radius: ${rCard}px !important;
  box-shadow: ${cardShadow} !important;
}

${readingBackdrop && hasWallpaper ? `
[data-testid="planner-response-text"],
[data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
  background: color-mix(in srgb, var(--background) 78%, transparent) !important;
  border: none !important;
  border-radius: ${rCard}px !important;
  padding: 12px 16px !important;
}
` : ''}

[data-testid="model-selector-panel"],
[data-hover-card-popup],
[data-radix-popper-content-wrapper] [role="menu"],
[role="dialog"],
[role="menu"],
.agy-fastpick,
.quick-input-widget,
[data-testid="title-menu-bar"] .border-menu-border {
  background-color: color-mix(in srgb, var(--card, var(--background)) ${popPct}%, transparent) !important;
  ${sheenImg}
  ${chromeBlur}
  border: 1px solid ${opticalBorder} !important;
  border-radius: ${rCard}px !important;
  box-shadow: ${composerShadow} !important;
}

/* Reading rhythm, wide tables & thin scrollbars without touching native font colors */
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
[data-testid="planner-response-text"] pre {
  border-radius: ${rCode}px !important;
  overflow-x: auto !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
[data-testid="planner-response-text"] :is(img, svg, .katex-display, .md-math-display) {
  max-width: 100% !important;
  box-sizing: border-box !important;
}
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
  border-radius: ${rCode}px !important;
}
* {
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--foreground, #888888) 20%, transparent) transparent;
}
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: color-mix(in srgb, var(--foreground, #888888) 20%, transparent);
  border-radius: 999px;
  border: 1px solid transparent;
  background-clip: content-box;
}
::-webkit-scrollbar-thumb:hover {
  background: color-mix(in srgb, var(--foreground, #888888) 36%, transparent);
}
::-webkit-scrollbar-corner {
  background: transparent;
}
[data-testid="overlay-scrollbar-thumb"],
[data-testid="vertical-scrollbar-thumb"],
[data-testid="horizontal-scrollbar-thumb"] {
  background-color: color-mix(in srgb, var(--foreground, #888888) 24%, transparent) !important;
  border-radius: 999px !important;
}
`;
}

function buildTypographyAndMarkdownCss(preset, { surface, cornerRadius, proseLineHeight }) {
  const t = preset.tokens;
  const rCode = Math.max(8, cornerRadius - 2);
  const rTable = Math.max(8, cornerRadius - 2);
  const useGlassCode = surface !== 'solid';

  return `
/* Refined reading rhythm & Markdown containment (NO blanket color !important on container shells) */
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
[data-testid="planner-response-text"] a {
  color: var(--link);
  text-underline-offset: 3px !important;
}
[data-testid="planner-response-text"] blockquote {
  background: ${t.blockquoteBg} !important;
  border-left: 3px solid ${t.blockquoteBorder} !important;
  border-radius: 0 ${rCode}px ${rCode}px 0 !important;
  padding: 8px 14px !important;
  color: var(--secondary-foreground);
  max-width: 100% !important;
  box-sizing: border-box !important;
}
[data-testid="planner-response-text"] pre {
  background: ${useGlassCode ? t.codeBgGlass : t.codeBg} !important;
  border: 1px solid ${t.codeBorder} !important;
  border-radius: ${rCode}px !important;
  color: var(--code-foreground);
  overflow-x: auto !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
[data-testid="planner-response-text"] :not(pre) > code {
  background: ${t.codeInlineBg} !important;
  border: 1px solid ${t.codeInlineBorder} !important;
  border-radius: 5px !important;
  padding: 1px 5px !important;
  color: ${t.codeInlineFg} !important;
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
  background: ${useGlassCode ? t.tableBgGlass : t.tableBg} !important;
  border: 1px solid ${t.tableBorder} !important;
  border-radius: ${rTable}px !important;
  overflow: hidden !important;
}
[data-testid="planner-response-text"] table.md-table-el thead th {
  background: ${useGlassCode ? t.tableHeaderBgGlass : t.tableHeaderBg} !important;
  color: var(--foreground);
  border-bottom: 1px solid ${t.tableBorder} !important;
  font-weight: 600 !important;
}
[data-testid="planner-response-text"] table.md-table-el td {
  border-color: ${t.borderHairline} !important;
}
[data-testid="planner-response-text"] table.md-table-el tbody tr:hover {
  background: ${t.tableRowHover} !important;
}

/* Collapsible thinking & tool triggers — crisp muted hierarchy brightening on hover */
[data-testid="thinking-collapsible-trigger"],
[data-testid="worked-for-collapsible"],
[data-testid="tool-group-collapsible"] {
  color: color-mix(in srgb, var(--muted-foreground) 92%, transparent);
  font-weight: 500;
  transition: color 150ms ease;
}
[data-testid="thinking-collapsible-trigger"]:hover,
[data-testid="worked-for-collapsible"]:hover,
[data-testid="tool-group-collapsible"]:hover {
  color: var(--foreground);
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

export function buildVariantCss(config = {}, { dark, customCss = '', hasWallpaper = false } = {}) {
  const basePreset = THEME_PRESETS[config?.preset] || THEME_PRESETS[DEFAULT_PRESET_ID];
  const activeDark = typeof dark === 'boolean' ? dark : basePreset.themeMode === 'dark';
  const preset = resolveEffectivePreset(config, activeDark);

  const surface = normalizeSurface(config?.surface, preset.surface);
  const blurPx = resolveBlurPx(surface, config?.glassBlur, preset.glassBlur);
  const cornerRadius = Math.round(clamp(config?.cornerRadius, 6, 20, preset.cornerRadius));
  const proseLineHeight = Number(clamp(config?.proseLineHeight, 1.45, 1.85, preset.proseLineHeight).toFixed(2));
  const readingBackdrop = typeof config?.readingBackdrop === 'boolean'
    ? config.readingBackdrop
    : preset.readingBackdrop;

  if (preset.preserveHostColors) {
    return [
      buildWallpaperCanvasCss(hasWallpaper, 'var(--border, rgba(128,128,128,0.16))'),
      buildNativeOpticalCss({ surface, dark: activeDark, blurPx, cornerRadius, proseLineHeight, readingBackdrop, hasWallpaper }),
      buildFontCss(config?.uiFont, config?.monoFont),
      customCss ? `/* User custom.css */\n${customCss}` : '',
    ].filter(Boolean).join('\n');
  }

  return [
    buildTokenVariablesCss(preset, activeDark, hasWallpaper, cornerRadius, proseLineHeight),
    buildWallpaperCanvasCss(hasWallpaper, preset.tokens.borderHairline),
    buildCuratedSurfaceAndChromeCss(preset, { surface, dark: activeDark, blurPx, cornerRadius, readingBackdrop, hasWallpaper }),
    buildTypographyAndMarkdownCss(preset, { surface, cornerRadius, proseLineHeight }),
    buildFontCss(config?.uiFont, config?.monoFont),
    customCss ? `/* User custom.css */\n${customCss}` : '',
  ].filter(Boolean).join('\n');
}

function buildSingleVariant(config, { dark, customCss = '', wallpaperDataUri = '' }) {
  const preset = resolveEffectivePreset(config, dark);
  const t = preset.tokens;
  const surface = normalizeSurface(config?.surface, preset.surface);
  const wpMode = config?.wallpaper || preset.wallpaper;
  const preserveHostColors = Boolean(preset.preserveHostColors);

  let resolvedUri = '';
  let autoOpticalAmbient = false;

  if (wpMode === 'custom') {
    resolvedUri = wallpaperDataUri || '';
  } else if (wpMode === 'ambient' && surface !== 'solid') {
    resolvedUri = wallpaperDataUri || buildAmbientWallpaperDataUri(preset.id, dark, { force: true });
  } else if (wpMode === 'none' && !preserveHostColors && (surface === 'frosted' || surface === 'liquid')) {
    // Engage subtle ambient optical light field so frosted/liquid glass refracts real tonal depth
    resolvedUri = buildAmbientWallpaperDataUri(preset.id, dark, { force: true });
    autoOpticalAmbient = Boolean(resolvedUri);
  }

  const hasWallpaper = Boolean(resolvedUri);
  const css = buildVariantCss(config, { dark, customCss, hasWallpaper });

  const baseOpacity = clamp(config?.wallpaperOpacity, 0.1, 1.0, preset.wallpaperOpacity);
  const opacity = autoOpticalAmbient
    ? Number(Math.min(surface === 'liquid' ? 0.90 : 0.72, baseOpacity).toFixed(2))
    : baseOpacity;
  const blur = autoOpticalAmbient ? 0 : Math.round(clamp(config?.wallpaperBlur, 0, 24, preset.wallpaperBlur));
  const baseScrim = clamp(config?.wallpaperScrim, 0.0, 0.85, preset.wallpaperScrim);
  const scrim = autoOpticalAmbient
    ? Number(Math.min(0.85, surface === 'liquid' ? Math.max(0.06, baseScrim) : Math.max(0.16, baseScrim + 0.08)).toFixed(2))
    : baseScrim;

  const wpBaseColor = preserveHostColors
    ? (dark ? t.wallpaperBaseDark : t.wallpaperBaseLight)
    : t.wallpaperBase;
  const wpVeilRgb = preserveHostColors
    ? (dark ? t.wallpaperVeilRgbDark : t.wallpaperVeilRgbLight)
    : t.wallpaperVeilRgb;

  const wallpaper = hasWallpaper
    ? {
        dataUri: resolvedUri,
        opacity,
        blur,
        scrim,
        baseColor: wpBaseColor,
        veil: `linear-gradient(180deg, rgba(${wpVeilRgb}, ${(scrim * 0.86).toFixed(3)}) 0%, rgba(${wpVeilRgb}, ${scrim.toFixed(3)}) 58%, rgba(${wpVeilRgb}, ${Math.min(0.92, scrim + 0.08).toFixed(3)}) 100%)`,
      }
    : null;

  let titleBar = null;
  if (preserveHostColors) {
    if (hasWallpaper) {
      titleBar = {
        color: '#00000000',
        symbolColor: dark ? t.titleBarSymbolDark : t.titleBarSymbolLight,
      };
    }
  } else {
    titleBar = {
      color: hasWallpaper || surface !== 'solid' ? '#00000000' : t.titleBarSolid,
      symbolColor: t.titleBarSymbol,
    };
  }

  return {
    dark: Boolean(dark),
    presetId: preset.id,
    preserveHostColors,
    css,
    wallpaper,
    titleBar,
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
  const preserveHostColors = Boolean(basePreset.preserveHostColors);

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
    preserveHostColors,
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
      : detectHostDark();
    const color = saved?.titleBar?.sidebarBg || (isOrigDark ? '#18181b' : '#f4f4f5');
    const symbolColor = saved?.titleBar?.fgColor || (isOrigDark ? '#e4e4e7' : '#18181b');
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
    root.removeAttribute('data-agy-pure-theme-native');
    root.setAttribute('data-agy-pure-theme-paused', 'true');
    root.dataset.agyPureThemeHash = B.hash;
    root.dataset.agyPureThemePreset = B.preset || '';
    try { window.__agyPureThemeOnToneChange?.(detectHostDark(), true); } catch {}
    return { applied: true, paused: true, deferredBody: false, dark: detectHostDark(), hash: B.hash };
  }

  const mq = (B.themeMode === 'system' || B.preserveHostColors) && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

  const pickVariant = () => {
    if (B.preserveHostColors) {
      return detectHostDark() ? B.variants.dark : B.variants.light;
    }
    if (B.themeMode === 'dark') return B.variants.dark;
    if (B.themeMode === 'light') return B.variants.light;
    return mq?.matches ? B.variants.dark : B.variants.light;
  };

  const mountBodyParts = variant => {
    const body = document.body;
    if (!body) return false;
    ensureSnapshot();
    const isDark = Boolean(variant.dark);

    if (variant.preserveHostColors) {
      if (window.__agyPureThemeSaved?.bodyClasses) {
        restoreClasses(body, window.__agyPureThemeSaved.bodyClasses);
      }
    } else {
      applyClasses(body, isDark);
    }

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
          window.__agyPureThemeTitleOverridden = true;
        }
      } catch {}
    } else if (variant.preserveHostColors && window.__agyPureThemeTitleOverridden) {
      restoreTitleBar();
    }
    return true;
  };

  const applyVariant = (variant, force = false) => {
    const isDark = Boolean(variant.dark);
    const modeLabel = variant.preserveHostColors ? 'native' : (isDark ? 'dark' : 'light');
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

    if (variant.preserveHostColors) {
      if (window.__agyPureThemeSaved?.htmlClasses) {
        restoreClasses(root, window.__agyPureThemeSaved.htmlClasses);
      }
      root.setAttribute('data-agy-pure-theme', 'native');
      root.setAttribute('data-agy-pure-theme-native', 'true');
    } else {
      applyClasses(root, isDark);
      root.setAttribute('data-agy-pure-theme', modeLabel);
      root.removeAttribute('data-agy-pure-theme-native');
    }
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
  const TRIGGER_STYLE_ID = 'agy-pure-theme-trigger-style';

  document.getElementById(STYLE_ID)?.remove();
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
  delete window.__agyPureThemeTitleOverridden;
  delete window.__agyPureThemeUpdateDrawer;
  delete window.__agyPureThemeOnToneChange;
  return { removed: true };
})()`;
