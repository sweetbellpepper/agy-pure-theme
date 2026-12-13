import { createHash } from 'node:crypto';
import { NATIVE_MONO_FALLBACK, NATIVE_SANS_FALLBACK } from './config.mjs';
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
  resolveCounterpartPresetId,
  resolveEffectiveTokens,
  rgba,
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
  const op = clamp(rawOpacity, 0.0, 0.95, 0.52);
  if (op <= 0) return 0;
  return dark ? op : Number(Math.pow(op, 1.08).toFixed(3));
}

function resolveEffectiveWallpaperScrim(rawScrim, dark) {
  const s = clamp(rawScrim, 0.0, 0.92, 0.62);
  if (s <= 0) return 0;
  // Light-mode white veils compress shadow contrast far more than dark veils;
  // perceptual gamma calibration keeps light & dark wallpaper clarity aligned.
  return dark ? s : Number(Math.pow(s, 1.55).toFixed(3));
}

function buildTokenVariablesCss(t, dark, cornerRadius, proseLineHeight, hasWallpaper, sidebarAlpha = 0.52) {
  const s = t.syntax;
  const e = t.editor;
  const c = t.charts;
  const sp = t.sidebarPalette;
  const canvasToken = hasWallpaper ? 'transparent' : t.canvas;
  const shellToken = hasWallpaper ? 'transparent' : t.shell;
  const sidebarToken = sidebarAlpha <= 0 ? 'transparent' : rgba(t.bubbleBg, sidebarAlpha);

  return `
:root,
html[data-agy-pure-theme],
html[data-agy-pure-theme] body,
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

  --card: ${hasWallpaper ? rgba(t.cardBg, 0.92) : t.cardBg} !important;
  --card-border: ${t.borderSubtle} !important;
  --card-edge: ${t.borderStrong} !important;
  --border: ${t.borderHairline} !important;
  --menu-border: ${t.borderSubtle} !important;
  --scrim: ${t.scrim} !important;

  --glass: ${t.popoverBg} !important;
  --glass-border: ${t.borderSubtle} !important;
  --glass-highlight: transparent !important;

  --onyx-frame: ${t.onyxFrame} !important;
  --onyx-well: ${t.onyxWell} !important;
  --onyx-raised: ${t.elevated} !important;
  --onyx-selected: ${t.onyxSelected} !important;
  --onyx-key: ${t.elevated} !important;
  --home-glow: ${t.homeGlow} !important;

  --vscode-editor-background: ${t.canvas} !important;
  --vscode-sideBar-background: ${t.sidebar} !important;
  --vscode-panel-background: ${t.cardBg} !important;
  --vscode-foreground: ${t.foreground} !important;
  --vscode-descriptionForeground: ${t.mutedForeground} !important;

  --sdk-color-surface: ${t.cardBg} !important;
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
/* Custom Image Background Layering (crisp tinted panels, zero optical glass) */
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
  sidebarAlpha = 0.52,
  bubbleAlpha = 0.52,
  composerAlpha = 0.52,
  glassBlurPx = 0,
}) {
  const rCard = cornerRadius;
  const rAssistantCard = Math.max(7, cornerRadius - 2);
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

  const titleAlpha = sidebarAlpha <= 0 ? 0 : Math.min(0.95, Number((sidebarAlpha * 0.92).toFixed(3)));
  const toolbarAlpha = sidebarAlpha <= 0 ? 0 : Math.min(0.92, Number((sidebarAlpha * 0.80).toFixed(3)));
  const auxAlpha = sidebarAlpha <= 0 ? 0 : Math.min(0.92, Number((sidebarAlpha * 0.86).toFixed(3)));
  const titleBg = hasWallpaper ? (titleAlpha <= 0 ? 'transparent' : rgba(t.titleBg, titleAlpha)) : t.titleBg;
  const toolbarBg = hasWallpaper ? (toolbarAlpha <= 0 ? 'transparent' : rgba(t.canvas, toolbarAlpha)) : t.canvas;
  const auxBg = hasWallpaper ? (auxAlpha <= 0 ? 'transparent' : rgba(t.auxBg, auxAlpha)) : t.auxBg;
  const bubbleAccent = t.bubbleAccent || t.primary;

  // Single canonical Xiaomi HyperOS 4 Soft-Light Glass (柔光玻璃) standard —
  // User Message Bubble is the reference standard (crisp translucent glass by default at 0px blur);
  // Left Sidebar & Bottom Composer share the exact same base glass color, backdrop-filter,
  // 135deg 2.5D sheen, and 1px specular rim. When glassBlurPx > 0, autoscroll-viewport's
  // mask-image Backdrop Root is also cleared so all 3 zones blur identically.
  const softGlassBackdrop = glassBlurPx > 0
    ? `blur(${glassBlurPx}px) saturate(1.25) brightness(${dark ? 1.04 : 1.03})`
    : 'none';
  const softGlassRim = dark
    ? 'rgba(255, 255, 255, 0.18)'
    : (hasWallpaper ? 'rgba(255, 255, 255, 0.80)' : rgba(t.bubbleBorder, 0.58));
  const softGlassRimHover = dark
    ? 'rgba(255, 255, 255, 0.28)'
    : (hasWallpaper ? 'rgba(255, 255, 255, 0.94)' : rgba(bubbleAccent, 0.48));
  const softGlassCardShadow = dark
    ? 'inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 -1px 0 rgba(0, 0, 0, 0.22), 0 10px 28px -8px rgba(0, 0, 0, 0.48), 0 2px 8px rgba(0, 0, 0, 0.26)'
    : `inset 0 1px 0 rgba(255, 255, 255, 0.86), inset 0 -1px 0 ${rgba(bubbleAccent, 0.10)}, 0 8px 24px -6px ${rgba(bubbleAccent, 0.16)}, 0 2px 6px rgba(15, 23, 42, 0.05)`;
  const softGlassCardShadowHover = dark
    ? `inset 0 1px 0 rgba(255, 255, 255, 0.24), inset 0 -1px 0 rgba(0, 0, 0, 0.22), 0 12px 32px -6px rgba(0, 0, 0, 0.52), 0 0 0 1px ${rgba(bubbleAccent, 0.16)}`
    : `inset 0 1px 0 rgba(255, 255, 255, 0.94), inset 0 -1px 0 ${rgba(bubbleAccent, 0.14)}, 0 10px 28px -6px ${rgba(bubbleAccent, 0.22)}, 0 2px 8px rgba(15, 23, 42, 0.06)`;
  const softGlassSidebarShadow = dark
    ? 'inset 0 1px 0 rgba(255, 255, 255, 0.18), inset -1px 0 0 rgba(255, 255, 255, 0.10), inset 0 -1px 0 rgba(0, 0, 0, 0.22)'
    : `inset 0 1px 0 rgba(255, 255, 255, 0.86), inset -1px 0 0 rgba(255, 255, 255, 0.68), inset 0 -1px 0 ${rgba(bubbleAccent, 0.10)}`;

  const makeSoftGlassFill = alpha => {
    const bg = alpha <= 0 ? 'transparent' : rgba(t.bubbleBg, alpha);
    const scale = alpha <= 0 ? 0.25 : Math.min(1, 0.35 + alpha * 0.95);
    const sheen = dark
      ? `linear-gradient(135deg, rgba(255, 255, 255, ${(0.14 * scale).toFixed(3)}) 0%, rgba(255, 255, 255, ${(0.025 * scale).toFixed(3)}) 46%, ${rgba(bubbleAccent, Number((0.11 * scale).toFixed(3)))} 100%)`
      : `linear-gradient(135deg, rgba(255, 255, 255, ${(0.56 * scale).toFixed(3)}) 0%, rgba(255, 255, 255, ${(0.16 * scale).toFixed(3)}) 45%, ${rgba(bubbleAccent, Number((0.10 * scale).toFixed(3)))} 100%)`;
    return { bg, sheen };
  };

  const sidebarGlass = makeSoftGlassFill(sidebarAlpha);
  const bubbleGlass = makeSoftGlassFill(bubbleAlpha);
  const composerGlass = makeSoftGlassFill(composerAlpha);

  const sidebarGlassBg = sidebarGlass.bg;
  const sidebarGlassRim = softGlassRim;
  const sidebarGlassShadow = softGlassSidebarShadow;
  const sidebarBgCss = hasDecor && sidebarDecorUri
    ? `background-image: url("${sidebarDecorUri}"), ${sidebarGlass.sheen} !important; background-repeat: no-repeat, no-repeat !important; background-position: center bottom 46px, 0 0 !important; background-size: 210px 34px, 100% 100% !important;`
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

  const assistantCardShadow = dark
    ? '0 1px 2px rgba(0, 0, 0, 0.26)'
    : '0 1px 2px rgba(15, 23, 42, 0.035)';
  const cardBg = hasWallpaper ? rgba(t.cardBg, 0.94) : t.cardBg;
  const isStellarDecor = decorPack === 'stellar-astrolabe';
  const isQuillDecor = decorPack === 'ink-quill';
  const quillSky = t.secondaryAccent || t.link;
  const sidebarTopGrad = isQuillDecor
    ? `linear-gradient(90deg, ${t.primary} 0%, ${quillSky} 58%, transparent 100%)`
    : isStellarDecor
    ? `linear-gradient(90deg, ${t.primary} 0%, ${t.warning} 50%, ${t.codeForeground} 82%, transparent 100%)`
    : `linear-gradient(90deg, ${t.primary} 0%, ${t.codeForeground} 65%, transparent 100%)`;

  return `
/* Crisp solid top title bar (zero backdrop blur) */
header[data-testid="title-menu-bar"],
.shrink-0.flex.bg-sidebar {
  position: relative !important;
  z-index: 90 !important;
  background-color: ${titleBg} !important;
  background-image: none !important;
  border-bottom: 1px solid ${t.borderHairline} !important;
}
.shrink-0.flex.bg-sidebar [data-testid="title-menu-bar"] {
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
}

/* Workspace pane titlebar toolbar */
[data-testid="pane-titlebar-toolbar"] {
  background-color: ${toolbarBg} !important;
  background-image: none !important;
  border-bottom: 1px solid ${t.borderHairline} !important;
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
${glassBlurPx > 0 ? `
/* Clear Chromium Backdrop Root trigger (mask-image) on autoscroll-viewport so user bubbles blur identically to sidebar & composer */
html[data-agy-pure-theme] [data-testid="conversation-view"] [data-testid="autoscroll-viewport"] {
  -webkit-mask-image: none !important;
  mask-image: none !important;
}
` : ''}

/* Left primary sidebar shell — single-layer HyperOS 4 Soft-Light Glass matching user bubble standard */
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
/* Prevent nested Antigravity .bg-sidebar.h-full / var(--sidebar) wrappers from double-stacking opacity */
html[data-agy-pure-theme] [data-testid="sidebar-split"] > :is(aside, div:first-child) * {
  --sidebar: transparent !important;
  --shell: transparent !important;
  --shell-canvas: transparent !important;
}
html[data-agy-pure-theme] [data-testid="sidebar-split"] > :is(aside, div:first-child) :is(.bg-sidebar, .bg-shell, [data-testid="conversation-list-sidebar"], [data-testid="conversation-list-sidebar"] .bg-sidebar):not(button):not([role="button"]),
html[data-agy-pure-theme] [data-testid="sidebar-split"] > :is(aside, div:first-child) > div:not([data-testid]),
html[data-agy-pure-theme] .agy-shell aside .bg-sidebar {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}

/* Right overview & auxiliary side panel */
[data-testid="overview-panel-host-sibling"],
[data-side-panel-body]:not([data-testid="overview-panel-host-sibling"] *),
[data-testid="overview-panel"]:not([data-testid="overview-panel-host-sibling"] *) {
  background-color: ${auxBg} !important;
  background-image: none !important;
  border-left: 1px solid ${t.borderHairline} !important;
}
[data-testid="overview-panel-host-sibling"] > [data-testid="overview-panel"],
[data-testid="overview-panel-host-sibling"] [data-side-panel-body] {
  background: transparent !important;
  border-left: 0 !important;
}
[data-side-panel-strip] {
  border-bottom: 1px solid ${t.borderHairline} !important;
}

/* HyperOS 4 Soft-Light Glass floating composer dock (1:1 unified with user bubble standard) */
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
/* Clear inner Lexical editor & footer wrappers so ONLY .surface-composer-card paints the glass layer */
html[data-agy-pure-theme] .surface-composer-card > :is(div, form):not([data-testid]),
html[data-agy-pure-theme] .surface-composer-card div.relative.w-full:not([data-testid]),
html[data-agy-pure-theme] .surface-composer-card > .agy-composer-footer,
html[data-agy-pure-theme] .surface-composer-card > :is(.bg-card, .bg-background, .bg-sidebar, .bg-onyx-well),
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

/* User message bubbles — HyperOS 4 Soft-Light Glass pebble with uniform 1px specular rim */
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
html[data-agy-pure-theme] [data-testid="user-message-bubble"]:hover,
html[data-agy-pure-theme] .agy-user-bubble:hover,
html[data-agy-pure-theme] [data-testid="user-input-step"]:not(:has([data-testid="user-message-bubble"])):hover,
html[data-agy-pure-theme] [data-testid="user-message"]:not(:has([data-testid="user-message-bubble"])):hover {
  border-color: ${bubbleGlassRimHover} !important;
  box-shadow: ${bubbleGlassShadowHover} !important;
}

/* Structured assistant artifact, step-plan, and changed-files cards — flat neutral architectural boxes */
.artifact-card,
[data-testid="artifact-card"],
[data-testid="step-plan"],
[data-testid="changed-files-card"] > div,
[data-testid="changed-files-card-header"] {
  background-color: ${cardBg} !important;
  background-image: none !important;
  border: 1px solid ${t.borderHairline} !important;
  border-radius: ${rAssistantCard}px !important;
  box-shadow: ${assistantCardShadow} !important;
}

/* Floating dialogs, menus, popovers, and model selector */
[data-testid="model-selector-panel"],
[data-hover-card-popup],
[data-radix-popper-content-wrapper] [role="menu"],
[role="dialog"],
[role="menu"],
.agy-fastpick,
.quick-input-widget,
[data-testid="title-menu-bar"] .border-menu-border {
  background-color: ${t.popoverBg} !important;
  background-image: none !important;
  border: 1px solid ${t.borderSubtle} !important;
  border-radius: ${rCard}px !important;
  box-shadow: ${t.shadowPopover} !important;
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

function buildSidebarAndUiDifferentiationCss(t, { sidebarAccents, cornerRadius }) {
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

[data-testid="sidebar-navigation-items"] > :is(button, a):nth-child(3) {
  border-radius: ${rControl}px !important;
  transition: background-color 140ms ease, color 140ms ease !important;
}
[data-testid="sidebar-navigation-items"] > :is(button, a):nth-child(3) svg {
  color: ${sp.navCustom} !important;
}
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

/* 3. Pinned Section Header — warm amber badge marker */
[data-testid="pinned-section-header"] {
  position: relative !important;
  padding: 4px 8px 4px 18px !important;
  border-radius: 6px !important;
  background-color: ${sp.pinnedBg} !important;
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
  padding: 5px 8px 5px 12px !important;
  border-radius: 7px !important;
  background-color: ${t.sidebarMuted} !important;
  color: var(--foreground) !important;
  font-weight: 600 !important;
  border-left: 3px solid ${p[0]} !important;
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

/* 7. Collapsible thinking / tool / worked-for pills with subtle color dots */
[data-testid="thinking-collapsible-trigger"],
[data-testid="tool-group-collapsible"],
[data-testid="worked-for-collapsible"] {
  position: relative !important;
  padding: 3px 10px 3px 20px !important;
  border-radius: 999px !important;
  background-color: ${t.muted} !important;
  border: 1px solid ${t.borderHairline} !important;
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

function buildTypographyAndMarkdownCss(t, { dark = false, cornerRadius, proseLineHeight, dividerUri, headingMarkUri = '', sidebarAccents, hasWallpaper }) {
  const rCode = Math.max(7, cornerRadius - 3);
  const rTable = Math.max(7, cornerRadius - 3);
  const codeBg = hasWallpaper ? rgba(t.codeBg, 0.94) : t.codeBg;
  const tableBg = hasWallpaper ? rgba(t.tableBg, 0.94) : t.tableBg;
  const codeInsetShadow = dark
    ? 'inset 0 1px 3px rgba(0, 0, 0, 0.34)'
    : 'inset 0 1px 2px rgba(15, 23, 42, 0.04)';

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
[data-testid="planner-response-text"] h2 {
  border-left: 0 !important;
  padding-left: 22px !important;
  padding-bottom: 5px !important;
  border-bottom: 1px solid ${t.borderHairline} !important;
  background: url("${headingMarkUri}") left 1px top 0.36em / 14px 14px no-repeat !important;
}
` : `
[data-testid="planner-response-text"] h2 {
  border-left: 3px solid var(--primary) !important;
  padding-left: 10px !important;
  padding-bottom: 4px !important;
  border-bottom: 1px solid ${t.borderHairline} !important;
}
`}
[data-testid="planner-response-text"] h3 {
  color: color-mix(in srgb, var(--primary) 72%, var(--foreground)) !important;
}
` : ''}
${t.listMarker ? `
[data-testid="planner-response-text"] li::marker {
  color: var(--primary);
}
` : ''}
${t.secondaryAccent ? `
[data-testid="planner-response-text"] a:not([data-testid="entity-pill"]):not(.inline-pill):not([data-testid="resource-link"]) {
  text-decoration-color: ${rgba(t.secondaryAccent, 0.8)} !important;
  text-decoration-thickness: 1.5px !important;
}
` : ''}
[data-testid="planner-response-text"] a:not([data-testid="entity-pill"]):not(.inline-pill):not([data-testid="resource-link"]) {
  color: var(--link);
  text-underline-offset: 3px !important;
}
[data-testid="planner-response-text"] blockquote,
[data-testid="agent-response"] blockquote {
  background: ${t.blockquoteBg} !important;
  border: 0 !important;
  border-left: 3px solid ${t.blockquoteBorder} !important;
  border-radius: 0 7px 7px 0 !important;
  padding: 8px 14px !important;
  box-shadow: none !important;
  color: var(--secondary-foreground);
  max-width: 100% !important;
  box-sizing: border-box !important;
}
[data-testid="planner-response-text"] .markdown-alert,
[data-testid="agent-response"] .markdown-alert {
  border: 1px solid ${t.borderHairline} !important;
  border-radius: ${rCode}px !important;
  box-shadow: none !important;
}
[data-testid="planner-response-text"] .markdown-alert-tip,
[data-testid="agent-response"] .markdown-alert-tip {
  border-left: 3px solid var(--success) !important;
  background: ${t.editor.diffInsertedLine} !important;
}
[data-testid="planner-response-text"] .markdown-alert-tip .markdown-alert-title,
[data-testid="agent-response"] .markdown-alert-tip .markdown-alert-title {
  color: var(--success) !important;
}
[data-testid="planner-response-text"] .markdown-alert-warning,
[data-testid="agent-response"] .markdown-alert-warning {
  border-left: 3px solid var(--warning) !important;
}
[data-testid="planner-response-text"] .markdown-alert-caution,
[data-testid="agent-response"] .markdown-alert-caution {
  border-left: 3px solid var(--error) !important;
}

/* Code blocks use recessed neutral well + --syntax-default-fg; inline code keeps native semantic GREEN --code-foreground */
[data-testid="planner-response-text"] pre,
[data-testid="agent-response"] pre {
  background: ${codeBg} !important;
  border: 1px solid ${t.codeBorder} !important;
  border-radius: ${rCode}px !important;
  box-shadow: ${codeInsetShadow} !important;
  color: var(--syntax-default-fg);
  overflow-x: auto !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
[data-testid="planner-response-text"] :not(pre) > code {
  background: ${t.codeInlineBg} !important;
  border: 1px solid ${t.codeInlineBorder} !important;
  border-radius: 5px !important;
  padding: 1px 5px !important;
  color: var(--code-foreground);
  font-weight: 500;
}
${dividerUri ? `
[data-testid="planner-response-text"] hr {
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
[data-testid="planner-response-text"] .agy-md-table,
[data-testid="agent-response"] .agy-md-table {
  background: ${tableBg} !important;
  border: 1px solid ${t.tableBorder} !important;
  border-radius: ${rTable}px !important;
  box-shadow: none !important;
  overflow: hidden !important;
}
[data-testid="planner-response-text"] table.md-table-el thead th,
[data-testid="agent-response"] table.md-table-el thead th {
  background: ${t.tableHeaderBg} !important;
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

  const rawSidebarOp = config?.glassSidebarOpacity !== undefined
    ? config.glassSidebarOpacity
    : config?.wallpaperSidebarOpacity;
  const sidebarAlpha = resolveGlassAlpha(rawSidebarOp, activeDark);
  const bubbleAlpha = resolveGlassAlpha(config?.glassBubbleOpacity, activeDark);
  const composerAlpha = resolveGlassAlpha(config?.glassComposerOpacity, activeDark);
  const glassBlurPx = Math.round(clamp(config?.glassBlur, 0, 20, 0));

  return [
    buildTokenVariablesCss(t, activeDark, cornerRadius, proseLineHeight, hasWallpaper, sidebarAlpha),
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
      sidebarAlpha,
      bubbleAlpha,
      composerAlpha,
      glassBlurPx,
    }),
    buildSidebarAndUiDifferentiationCss(t, { sidebarAccents, cornerRadius }),
    buildTypographyAndMarkdownCss(t, { dark: activeDark, cornerRadius, proseLineHeight, dividerUri, headingMarkUri, sidebarAccents, hasWallpaper }),
    buildFontCss(config?.uiFont, config?.monoFont),
    customCss ? `/* User custom.css */\n${customCss}` : '',
  ].filter(Boolean).join('\n');
}

function buildSingleVariant(config, { dark, customCss = '', wallpaperDataUri = '' }) {
  const { preset, dark: activeDark, tokens: t } = resolveEffectivePresetAndTokens(config, dark);
  const decorPack = config?.decorPack || preset.decorPack;
  const wpMode = config?.wallpaper === 'custom' ? 'custom' : 'none';
  const resolvedWpUri = wpMode === 'custom' ? (wallpaperDataUri || '') : '';
  const hasWallpaper = Boolean(resolvedWpUri);

  const css = buildVariantCss(config, { dark, customCss, hasWallpaper });

  const cornerArtUri = buildCornerArtDataUri(decorPack, {
    accentColor: t.primary,
    codeColor: t.codeForeground,
    inkColor: t.foreground,
    highlightColor: t.warning,
    secondaryColor: t.secondaryAccent || t.link,
    dark: activeDark,
  });

  const decor = cornerArtUri
    ? {
        pack: decorPack,
        cornerArtUri,
        accentColor: t.primary,
        codeColor: t.codeForeground,
      }
    : null;

  const wallpaperOpacity = Number(clamp(config?.wallpaperOpacity, 0.15, 1.0, 0.88).toFixed(2));
  const wallpaperScrim = Number(clamp(config?.wallpaperScrim, 0.0, 0.92, 0.62).toFixed(2));
  const effectiveScrim = resolveEffectiveWallpaperScrim(wallpaperScrim, activeDark);
  const rawSidebarOp = config?.glassSidebarOpacity !== undefined
    ? config.glassSidebarOpacity
    : config?.wallpaperSidebarOpacity;
  const glassSidebarOpacity = Number(clamp(rawSidebarOp, 0.0, 0.95, 0.52).toFixed(2));
  const glassBubbleOpacity = Number(clamp(config?.glassBubbleOpacity, 0.0, 0.95, 0.52).toFixed(2));
  const glassComposerOpacity = Number(clamp(config?.glassComposerOpacity, 0.0, 0.95, 0.52).toFixed(2));
  const glassBlur = Math.round(clamp(config?.glassBlur, 0, 20, 0));
  const wallpaperBlur = Math.round(clamp(config?.wallpaperBlur, 0, 20, 0));

  // Subtle contrast & saturation pre-compensation in light mode counters white-veil haze
  const lightDehazeFilter = !activeDark && effectiveScrim > 0.05
    ? `contrast(${(1 + effectiveScrim * 0.16).toFixed(2)}) saturate(${(1 + effectiveScrim * 0.24).toFixed(2)})`
    : '';

  const wallpaper = hasWallpaper
    ? {
        dataUri: resolvedWpUri,
        opacity: wallpaperOpacity,
        scrim: wallpaperScrim,
        effectiveScrim,
        sidebarOpacity: glassSidebarOpacity,
        bubbleOpacity: glassBubbleOpacity,
        composerOpacity: glassComposerOpacity,
        glassBlur,
        blur: wallpaperBlur,
        imageFilter: lightDehazeFilter,
        baseColor: t.canvas,
        veil: effectiveScrim <= 0
          ? 'transparent'
          : `linear-gradient(180deg, ${rgba(t.canvas, Math.max(0, Number((effectiveScrim * 0.95).toFixed(3))))} 0%, ${rgba(t.canvas, effectiveScrim)} 100%)`,
      }
    : null;

  const titleBar = {
    color: hasWallpaper ? '#00000000' : t.titleBarSolid,
    symbolColor: t.titleBarSymbol,
  };

  return {
    dark: Boolean(activeDark),
    presetId: preset.id,
    css,
    decor,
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

export function buildThemeBundle(config = {}, { customCss = '', wallpaperDataUri = '' } = {}) {
  const basePreset = THEME_PRESETS[config?.preset] || THEME_PRESETS[DEFAULT_PRESET_ID];
  const themeMode = ['light', 'dark', 'system'].includes(config?.themeMode)
    ? config.themeMode
    : basePreset.themeMode;
  const paused = Boolean(config?.paused);

  const variants = {
    light: buildSingleVariant(config, { dark: false, customCss, wallpaperDataUri }),
    dark: buildSingleVariant(config, { dark: true, customCss, wallpaperDataUri }),
  };

  const payload = {
    preset: basePreset.id,
    themeMode,
    paused,
    hasCustomColors: hasCustomColors(config?.customColors),
    hasWallpaper: Boolean(variants.light.wallpaper || variants.dark.wallpaper),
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
    document.getElementById(DECOR_ID)?.remove();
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
    try { window.__agyPureThemeOnToneChange?.(detectHostDark(), true); } catch {}
    return { applied: true, paused: true, deferredBody: false, dark: detectHostDark(), hash: B.hash };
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

    // Custom Image Background Layer (optional, zero backdrop-filter)
    const existingWp = document.getElementById(WP_ID);
    if (variant.wallpaper && variant.wallpaper.dataUri) {
      const wp = existingWp || document.createElement('div');
      wp.id = WP_ID;
      wp.setAttribute('aria-hidden', 'true');
      wp.style.cssText = 'position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:' + variant.wallpaper.baseColor + ';';

      const img = document.createElement('div');
      const blur = Number(variant.wallpaper.blur || 0);
      const scale = blur > 0 ? ' scale(1.05)' : '';
      const filterParts = [];
      if (blur > 0) filterParts.push('blur(' + blur + 'px)');
      if (variant.wallpaper.imageFilter) filterParts.push(variant.wallpaper.imageFilter);
      const filterStr = filterParts.length ? 'filter:' + filterParts.join(' ') + ';' : '';
      img.style.cssText = 'position:absolute;inset:0;background-image:url("' + variant.wallpaper.dataUri + '");background-size:cover;background-position:center;opacity:' + variant.wallpaper.opacity + ';transform:translateZ(0)' + scale + ';' + filterStr;

      const veil = document.createElement('div');
      veil.style.cssText = 'position:absolute;inset:0;background:' + variant.wallpaper.veil + ';';

      wp.replaceChildren(img, veil);
      if (!existingWp) {
        if (typeof body.prepend === 'function') body.prepend(wp);
        else body.appendChild(wp);
      }
    } else if (existingWp) {
      existingWp.remove();
    }

    // Lightweight decor status marker
    const existingDecor = document.getElementById(DECOR_ID);
    if (variant.decor && variant.decor.cornerArtUri) {
      const host = existingDecor || document.createElement('div');
      host.id = DECOR_ID;
      host.setAttribute('aria-hidden', 'true');
      host.setAttribute('data-agy-decor-pack', variant.decor.pack || '');
      host.style.cssText = 'position:fixed;width:0;height:0;pointer-events:none;z-index:0;';
      if (!existingDecor) {
        body.appendChild(host);
      }
    } else if (existingDecor) {
      existingDecor.remove();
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
    const existingDecor = document.getElementById(DECOR_ID);
    const existingWp = document.getElementById(WP_ID);
    const body = document.body;

    if (
      !force &&
      root.dataset.agyPureThemeHash === B.hash &&
      root.getAttribute('data-agy-pure-theme') === modeLabel &&
      !root.getAttribute('data-agy-pure-theme-paused') &&
      existingStyle &&
      (!variant.decor || !body || existingDecor) &&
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
