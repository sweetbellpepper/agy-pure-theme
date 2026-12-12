import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildAmbientWallpaperDataUri,
  DEFAULT_PRESET_ID,
  getPresetCatalog,
  PRESET_ORDER,
  THEME_PRESETS,
} from '../src/palettes.mjs';
import {
  buildThemeBundle,
  STYLE_ELEMENT_ID,
  WALLPAPER_ELEMENT_ID,
} from '../src/theme-css.mjs';
import { buildDrawerExpression } from '../src/drawer-ui.mjs';
import { NATIVE_MONO_FALLBACK, NATIVE_SANS_FALLBACK } from '../src/config.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DEFAULT_OUT = resolve(HERE, 'preview.html');

function escapeScriptJson(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function buildAmbientCatalog() {
  const map = {};
  for (const id of PRESET_ORDER) {
    map[`${id}:light`] = buildAmbientWallpaperDataUri(id, false, { force: true });
    map[`${id}:dark`] = buildAmbientWallpaperDataUri(id, true, { force: true });
  }
  return map;
}

export function buildPreviewHtml() {
  const presets = THEME_PRESETS;
  const catalog = getPresetCatalog();
  const ambientUris = buildAmbientCatalog();
  const defaultPreset = presets[DEFAULT_PRESET_ID];

  const defaultConfig = {
    preset: defaultPreset.id,
    themeMode: defaultPreset.themeMode,
    surface: defaultPreset.surface,
    glassBlur: defaultPreset.glassBlur,
    cornerRadius: defaultPreset.cornerRadius,
    proseLineHeight: defaultPreset.proseLineHeight,
    readingBackdrop: defaultPreset.readingBackdrop,
    wallpaper: defaultPreset.wallpaper,
    wallpaperPath: '',
    wallpaperOpacity: defaultPreset.wallpaperOpacity,
    wallpaperBlur: defaultPreset.wallpaperBlur,
    wallpaperScrim: defaultPreset.wallpaperScrim,
    uiFont: '',
    monoFont: '',
    showTriggerButton: true,
    paused: false,
  };

  // Exercise the real Node theme bundler during static build to guarantee contract integrity
  const initialBundle = buildThemeBundle(defaultConfig, {
    lightWallpaperDataUri: buildAmbientWallpaperDataUri(defaultConfig.preset, false),
    darkWallpaperDataUri: buildAmbientWallpaperDataUri(defaultConfig.preset, true),
  });

  const drawerExpr = buildDrawerExpression({
    bindingName: '__agyPureThemeCall',
    initialState: {
      config: defaultConfig,
      presets: catalog,
      wallpapers: [],
      customCss: '',
    },
  });

  const runtimeData = {
    defaultPresetId: DEFAULT_PRESET_ID,
    styleId: STYLE_ELEMENT_ID,
    wallpaperId: WALLPAPER_ELEMENT_ID,
    nativeSans: NATIVE_SANS_FALLBACK,
    nativeMono: NATIVE_MONO_FALLBACK,
    presets,
    catalog,
    ambientUris,
    initialHash: initialBundle.hash,
  };

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>AGY Pure Theme v2.1 — Antigravity 2.38 Offline Preview Workbench</title>
<style id="antigravity-native-baseline">
/* Native Antigravity 2.38 Light & Dark baselines (explicitly defined on body[data-agy-theme] like real host!) */
body[data-agy-theme="light"] {
  color-scheme: light;
  --background: #ffffff;
  --body-background: #ffffff;
  --content: #ffffff;
  --shell: #f3f4f6;
  --shell-canvas: #f3f4f6;
  --sidebar: #f6f7f9;
  --sidebar-secondary: rgba(15, 23, 42, 0.08);
  --sidebar-muted: rgba(15, 23, 42, 0.05);
  --hover-wash: rgba(15, 23, 42, 0.07);
  --card: #ffffff;
  --card-border: rgba(15, 23, 42, 0.11);
  --card-edge: rgba(15, 23, 42, 0.17);
  --border: rgba(15, 23, 42, 0.09);
  --foreground: #111827;
  --secondary: rgba(15, 23, 42, 0.055);
  --secondary-foreground: #374151;
  --muted: rgba(15, 23, 42, 0.04);
  --muted-foreground: #6b7280;
  --placeholder: #9ca3af;
  --primary: #1a73e8;
  --primary-foreground: #ffffff;
  --link: #1a73e8;
  --success: #15803d;
  --warning: #b45309;
  --error: #dc2626;
  --code-foreground: #1f2937;
  --syntax-comment: #6b7280;
  --syntax-punctuation: #4b5563;
  --syntax-property: #0369a1;
  --syntax-string: #15803d;
  --syntax-keyword: #b91c1c;
  --syntax-function: #6d28d9;
  --syntax-variable: #b45309;
  --syntax-default-fg: #1f2937;
  --editor-diff-inserted-line-background: rgba(21, 128, 61, 0.11);
  --editor-diff-removed-line-background: rgba(220, 38, 38, 0.10);
}

body[data-agy-theme="dark"] {
  color-scheme: dark;
  --background: #14161b;
  --body-background: #14161b;
  --content: #14161b;
  --shell: #0e1014;
  --shell-canvas: #0e1014;
  --sidebar: #111318;
  --sidebar-secondary: rgba(255, 255, 255, 0.09);
  --sidebar-muted: rgba(255, 255, 255, 0.055);
  --hover-wash: rgba(255, 255, 255, 0.085);
  --card: #1b1e26;
  --card-border: rgba(255, 255, 255, 0.11);
  --card-edge: rgba(255, 255, 255, 0.17);
  --border: rgba(255, 255, 255, 0.09);
  --foreground: #eceef2;
  --secondary: rgba(255, 255, 255, 0.065);
  --secondary-foreground: #c4cad6;
  --muted: rgba(255, 255, 255, 0.045);
  --muted-foreground: #8c95a6;
  --placeholder: #626b7c;
  --primary: #4285f4;
  --primary-foreground: #ffffff;
  --link: #8ab4f8;
  --success: #4ade80;
  --warning: #fbbf24;
  --error: #f87171;
  --code-foreground: #e5e7eb;
  --syntax-comment: #768196;
  --syntax-punctuation: #9ca3af;
  --syntax-property: #7dd3fc;
  --syntax-string: #86efac;
  --syntax-keyword: #c4b5fd;
  --syntax-function: #93c5fd;
  --syntax-variable: #fde047;
  --syntax-default-fg: #e5e7eb;
  --editor-diff-inserted-line-background: rgba(74, 222, 128, 0.13);
  --editor-diff-removed-line-background: rgba(248, 113, 113, 0.14);
}

*, *::before, *::after { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--shell);
  color: var(--foreground);
  font-family: ${NATIVE_SANS_FALLBACK};
  font-size: 13.5px;
  -webkit-font-smoothing: antialiased;
}

.text-foreground { color: var(--foreground); }
.text-secondary-foreground { color: var(--secondary-foreground); }
.text-muted-foreground { color: var(--muted-foreground); }
.text-primary { color: var(--primary); }

#root {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--shell);
}

/* Top Antigravity 2.38 header title-menu-bar */
header[data-testid="title-menu-bar"] {
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 0 0 12px;
  background: var(--sidebar);
  border-bottom: 1px solid var(--border);
  user-select: none;
  flex-shrink: 0;
}

.title-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.title-logo {
  width: 17px;
  height: 17px;
  border-radius: 5px;
  background: var(--primary);
  color: var(--primary-foreground);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.menu-strip {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 12px;
  color: var(--secondary-foreground);
}

.menu-item {
  padding: 3px 7px;
  border-radius: 5px;
  cursor: default;
}

.menu-item:hover {
  background: var(--hover-wash);
  color: var(--foreground);
}

.title-center {
  font-size: 12px;
  color: var(--muted-foreground);
  font-weight: 500;
  letter-spacing: -0.01em;
}

.win-controls {
  display: flex;
  align-items: stretch;
  height: 32px;
  width: 138px;
  flex-shrink: 0;
}

.win-btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--secondary-foreground);
  font-size: 11px;
  opacity: 0.80;
}

.win-btn:hover { background: var(--hover-wash); opacity: 1; }
.win-btn.close:hover { background: #dc2626; color: #ffffff; opacity: 1; }

/* Main workspace split (.agy-shell) */
[data-testid="sidebar-split"] {
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
  background: var(--shell);
}

/* Primary Sidebar */
[data-testid="sidebar-split"] > aside[aria-label="Primary Sidebar"] {
  width: 248px;
  flex-shrink: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--sidebar);
  border-right: 1px solid var(--border);
  padding: 12px 10px 10px;
  gap: 10px;
}

.new-chat-btn.bg-background {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 11px;
  border-radius: 9px;
  background: var(--card);
  border: 1px solid var(--border);
  color: var(--foreground);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
}

.sidebar-group-label {
  padding: 6px 8px 2px;
  font-size: 10.5px;
  font-weight: 600;
  color: var(--muted-foreground);
  letter-spacing: 0.04em;
}

[data-testid="conversation-list-sidebar"] {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

[data-testid="conversation-row-sidebar"] {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px 7px 12px;
  border-radius: 8px;
  color: var(--secondary-foreground);
  font-size: 12.5px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

[data-testid="conversation-row-sidebar"][data-selected="true"] {
  background: var(--sidebar-secondary);
  color: var(--foreground);
  font-weight: 500;
}

.row-title {
  overflow: hidden;
  text-overflow: ellipsis;
}

.row-time {
  font-size: 10.5px;
  color: var(--muted-foreground);
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}

.sidebar-footer {
  padding-top: 8px;
  border-top: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.sidebar-footer-meta {
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding-left: 4px;
  min-width: 0;
}

.sidebar-footer-title {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--foreground);
}

.sidebar-footer-sub {
  font-size: 10px;
  color: var(--muted-foreground);
}

.sidebar-footer-actions {
  display: flex;
  align-items: center;
  gap: 3px;
}

/* Native toolbar icon buttons (matches Antigravity 2.38 pane-titlebar-toolbar buttons) */
.tb-btn {
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--secondary-foreground);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease;
}

.tb-btn:hover {
  background: var(--hover-wash);
  color: var(--foreground);
}

/* Center Main Content Body */
main[data-testid="main-content-body"] {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  position: relative;
  background: var(--background);
  overflow: hidden;
}

/* Workspace Pane Titlebar Toolbar (Primary mount anchor for AGY Pure Theme button!) */
[data-testid="pane-titlebar-toolbar"] {
  height: 40px;
  padding: 0 12px 0 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid var(--border);
  background: var(--background);
  flex-shrink: 0;
  position: relative;
  z-index: 25;
}

.pane-breadcrumb {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  font-size: 12.5px;
}

.pane-crumb-root {
  color: var(--muted-foreground);
  font-weight: 500;
}

.pane-crumb-sep {
  color: var(--muted-foreground);
  opacity: 0.55;
}

.pane-crumb-cur {
  color: var(--foreground);
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pane-badge {
  font-size: 10.5px;
  font-weight: 500;
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--secondary);
  color: var(--secondary-foreground);
}

.pane-toolbar-actions {
  display: flex;
  align-items: center;
  gap: 3px;
  flex-shrink: 0;
}

/* Conversation Stream (flows underneath the floating composer dock for visible optical glass blur) */
[data-testid="conversation-view"] {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 22px 28px 158px;
  background: var(--background);
}

.thread-inner {
  max-width: 740px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

[data-testid="user-input-step"] {
  display: flex;
  justify-content: flex-end;
}

[data-testid="user-message-bubble"] {
  max-width: 82%;
  padding: 11px 16px;
  border-radius: 14px;
  background: var(--card);
  border: 1px solid var(--border);
  color: var(--foreground);
  font-size: 13.5px;
  line-height: 1.56;
}

.collapsible-stack {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
}

[data-testid="thinking-collapsible-trigger"],
[data-testid="tool-group-collapsible"] {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 0;
  border: 0;
  background: transparent;
  font-family: inherit;
  font-size: 12px;
  color: var(--muted-foreground);
  cursor: pointer;
}

[data-testid="planner-response-text"] {
  color: var(--foreground);
  font-size: 13.8px;
  line-height: 1.66;
}

[data-testid="planner-response-text"] h2 {
  margin: 0 0 8px;
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.015em;
  color: var(--foreground);
}

[data-testid="planner-response-text"] h3 {
  margin: 18px 0 8px;
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--foreground);
}

[data-testid="planner-response-text"] p {
  margin: 0 0 11px;
}

.caption-meta {
  font-size: 12px;
  color: var(--muted-foreground);
  margin: -4px 0 12px;
}

[data-testid="planner-response-text"] code {
  font-family: ${NATIVE_MONO_FALLBACK};
  font-size: 12.2px;
}

[data-testid="planner-response-text"] pre {
  margin: 12px 0 14px;
  padding: 13px 15px;
  border-radius: 10px;
  background: var(--secondary);
  border: 1px solid var(--border);
  overflow-x: auto;
  font-size: 12.2px;
  line-height: 1.58;
}

.tok-kw { color: var(--syntax-keyword); }
.tok-fn { color: var(--syntax-function); }
.tok-str { color: var(--syntax-string); }
.tok-prop { color: var(--syntax-property); }
.tok-var { color: var(--syntax-variable); }
.tok-cm { color: var(--syntax-comment); font-style: italic; }
.tok-p { color: var(--syntax-punctuation); }

.md-table-host {
  margin: 12px 0 14px;
}

.agy-md-table {
  border-radius: 10px;
  border: 1px solid var(--border);
  overflow: hidden;
  background: var(--card);
}

table.md-table-el {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.4px;
}

table.md-table-el th,
table.md-table-el td {
  padding: 8px 11px;
  text-align: left;
  border-bottom: 1px solid var(--border);
}

table.md-table-el thead th {
  background: var(--secondary);
  font-weight: 600;
}

table.md-table-el tbody tr:last-child td {
  border-bottom: 0;
}

[data-testid="planner-response-text"] blockquote {
  margin: 12px 0 14px;
  padding: 9px 14px;
  border-left: 3px solid var(--primary);
  color: var(--secondary-foreground);
  font-size: 13px;
}

.cards-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 11px;
  margin-top: 8px;
}

.artifact-card,
[data-testid="step-plan"] {
  padding: 12px 14px;
  border-radius: 12px;
  background: var(--card);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.card-kicker {
  font-size: 10.5px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--muted-foreground);
}

.card-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--foreground);
}

.card-desc {
  font-size: 12px;
  color: var(--secondary-foreground);
  line-height: 1.5;
}

.plan-step {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  color: var(--secondary-foreground);
}

.plan-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: var(--success);
  flex-shrink: 0;
}

.refraction-band {
  margin-top: 14px;
  padding: 14px 16px;
  border-radius: 12px;
  background: linear-gradient(115deg, rgba(37, 99, 235, 0.16), rgba(139, 92, 246, 0.16), rgba(14, 165, 233, 0.14));
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.refraction-band-title {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--foreground);
}

.refraction-band-sub {
  font-size: 11.5px;
  color: var(--secondary-foreground);
}

/* Floating Composer Dock (overlaps bottom of conversation stream so glass refraction is directly visible!) */
[data-testid="agent-input-box"] {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  padding: 10px 28px 18px;
  pointer-events: none;
}

.composer-wrap {
  max-width: 740px;
  margin: 0 auto;
  pointer-events: auto;
}

.surface-composer-card {
  border-radius: 16px;
  background: var(--card);
  border: 1px solid var(--card-border);
  padding: 11px 14px 10px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.composer-input {
  width: 100%;
  border: 0;
  outline: none;
  resize: none;
  background: transparent;
  color: var(--foreground);
  font-family: inherit;
  font-size: 13.5px;
  line-height: 1.5;
  min-height: 36px;
}

.composer-input::placeholder {
  color: var(--placeholder);
}

.composer-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.composer-pills {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.chip {
  height: 24px;
  padding: 0 9px;
  border-radius: 999px;
  background: var(--secondary);
  color: var(--secondary-foreground);
  font-size: 11.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.chip-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--primary);
}

.send-btn {
  height: 28px;
  padding: 0 13px;
  border: 0;
  border-radius: 8px;
  background: var(--primary);
  color: var(--primary-foreground);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

/* Right Overview / Auxiliary Side Panel */
aside[data-testid="overview-panel-host-sibling"] {
  width: 282px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  border-left: 1px solid var(--border);
  background: var(--sidebar);
  position: relative;
}

[data-testid="overview-panel"] {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  position: relative;
}

[data-side-panel-strip] {
  height: 40px;
  padding: 0 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--border);
  font-size: 12px;
  font-weight: 600;
  color: var(--foreground);
}

.aux-content {
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
  flex: 1;
}

[data-testid="changed-files-card"] > div {
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--card);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.file-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.8px;
  font-family: ${NATIVE_MONO_FALLBACK};
  color: var(--secondary-foreground);
}

.file-stat-add { color: var(--success); font-variant-numeric: tabular-nums; }
.file-stat-del { color: var(--error); font-variant-numeric: tabular-nums; margin-left: 4px; }

.diff-preview {
  border-radius: 10px;
  border: 1px solid var(--border);
  overflow: hidden;
  font-family: ${NATIVE_MONO_FALLBACK};
  font-size: 11px;
  line-height: 1.62;
  background: var(--card);
}

.diff-line { padding: 2px 9px; white-space: pre; overflow: hidden; text-overflow: ellipsis; }
.diff-line.add { background: var(--editor-diff-inserted-line-background); color: var(--foreground); }
.diff-line.del { background: var(--editor-diff-removed-line-background); color: var(--secondary-foreground); }
.diff-line.ctx { color: var(--muted-foreground); }

.overlay-sb-rail {
  position: absolute;
  top: 48px;
  right: 3px;
  bottom: 14px;
  width: 5px;
  pointer-events: none;
}

[data-testid="overlay-scrollbar-thumb"] {
  width: 5px;
  height: 68px;
  border-radius: 999px;
  background: rgba(128, 128, 128, 0.28);
}
</style>
</head>
<body class="theme-standalone" data-agy-theme="light">
<div id="root">
  <!-- Antigravity 2.38 Top Title Menu Bar -->
  <header data-testid="title-menu-bar">
    <div class="title-left">
      <span class="title-logo">A</span>
      <nav class="menu-strip" aria-label="Application Menu">
        <span class="menu-item">File</span>
        <span class="menu-item">Edit</span>
        <span class="menu-item">View</span>
        <span class="menu-item">Agent</span>
        <span class="menu-item">Help</span>
      </nav>
    </div>
    <div class="title-center">agy-pure-theme — Antigravity 2.38 Optical Preview</div>
    <div class="win-controls" aria-hidden="true">
      <span class="win-btn">&#8211;</span>
      <span class="win-btn">&#9633;</span>
      <span class="win-btn close">&#10005;</span>
    </div>
  </header>

  <!-- Main Workspace Split (.agy-shell) -->
  <div data-testid="sidebar-split" class="agy-shell">
    <!-- Primary Sidebar -->
    <aside aria-label="Primary Sidebar" class="bg-sidebar">
      <div class="new-chat-btn bg-background">
        <span>+ New Conversation</span>
        <span class="row-time">Ctrl+N</span>
      </div>
      <div class="sidebar-group-label">WORKSPACE SESSIONS</div>
      <div data-testid="conversation-list-sidebar">
        <div data-testid="conversation-row-sidebar" data-selected="true" aria-current="page" data-active="true">
          <span class="row-title">AGY Pure Theme v2.1 光学重构</span>
          <span class="row-time">刚刚</span>
        </div>
        <div data-testid="conversation-row-sidebar">
          <span class="row-title">工具栏原生按钮与 SPA 挂载</span>
          <span class="row-time">12m</span>
        </div>
        <div data-testid="conversation-row-sidebar">
          <span class="row-title">实体 / 柔雾 / 液态光学物理</span>
          <span class="row-time">45m</span>
        </div>
        <div data-testid="conversation-row-sidebar">
          <span class="row-title">原版光学增强 · 原生字色校验</span>
          <span class="row-time">昨天</span>
        </div>
        <div data-testid="conversation-row-sidebar">
          <span class="row-title">Shadow DOM 双向隔离与清理</span>
          <span class="row-time">3天前</span>
        </div>
      </div>
      <div class="sidebar-footer">
        <div class="sidebar-footer-meta">
          <span class="sidebar-footer-title">Offline Workbench</span>
          <span class="sidebar-footer-sub">Alt+Shift+T 随时调色</span>
        </div>
        <div class="sidebar-footer-actions">
          <button type="button" class="tb-btn" data-testid="settings-button" title="Settings" aria-label="Settings">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="2.2" stroke="currentColor" stroke-width="1.35"/>
              <path d="M8 1.8V3.2M8 12.8V14.2M1.8 8H3.2M12.8 8H14.2M3.6 3.6L4.6 4.6M11.4 11.4L12.4 12.4M12.4 3.6L11.4 4.6M4.6 11.4L3.6 12.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
      </div>
    </aside>

    <!-- Main Content Body -->
    <main data-testid="main-content-body" class="agy-sheet">
      <!-- Real Antigravity 2.38 Workspace Pane Toolbar (AGY Pure Theme trigger docks cleanly before Overview!) -->
      <div data-testid="pane-titlebar-toolbar">
        <div class="pane-breadcrumb">
          <span class="pane-crumb-root">agy-pure-theme</span>
          <span class="pane-crumb-sep">/</span>
          <span class="pane-crumb-cur">v2.1 Optical Materials &amp; Native Fidelity</span>
          <span class="pane-badge" id="preview-mode-badge">清透流光</span>
        </div>
        <div class="pane-toolbar-actions">
          <button type="button" class="tb-btn" data-testid="toggle-aux-sidebar" title="Toggle Auxiliary Sidebar" aria-label="Toggle Auxiliary Sidebar">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="2" y="2.5" width="12" height="11" rx="2" stroke="currentColor" stroke-width="1.3"/>
              <path d="M6 2.5V13.5" stroke="currentColor" stroke-width="1.3"/>
            </svg>
          </button>
          <button type="button" class="tb-btn" data-testid="titlebar-more-actions" title="More Actions" aria-label="More Actions">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="3.5" cy="8" r="1.15" fill="currentColor"/>
              <circle cx="8" cy="8" r="1.15" fill="currentColor"/>
              <circle cx="12.5" cy="8" r="1.15" fill="currentColor"/>
            </svg>
          </button>
          <button type="button" class="tb-btn" data-testid="toggle-overview-panel" title="Toggle Overview Panel" aria-label="Toggle Overview Panel">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="2" y="2.5" width="12" height="11" rx="2" stroke="currentColor" stroke-width="1.3"/>
              <path d="M10.2 2.5V13.5" stroke="currentColor" stroke-width="1.3"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- Conversation Stream -->
      <div data-testid="conversation-view">
        <div class="thread-inner">
          <div data-testid="user-input-step">
            <div data-testid="user-message-bubble" class="agy-user-bubble">
              请展示 AGY Pure Theme v2.1 的 6 套经典视觉预设、原生级 4 层字色对比度、三档光学材质（实体 / 柔雾 / 液态光学）以及工具栏原生入口按钮。
            </div>
          </div>

          <div class="collapsible-stack">
            <button type="button" data-testid="thinking-collapsible-trigger">
              <span>&#9656;</span>
              <span>Thought for 3s · Verified WCAG AAA/AA typography hierarchy &amp; Antigravity 2.38 body[data-agy-theme] token scope</span>
            </button>
            <button type="button" data-testid="tool-group-collapsible">
              <span>&#9656;</span>
              <span>Built 6 palettes · Enabled auto optical light field for frosted/liquid · Docked trigger in pane-titlebar-toolbar</span>
            </button>
          </div>

          <article data-testid="planner-response-text">
            <h2>光学精修视觉引擎 · AGY Pure Theme v2.1</h2>
            <p class="caption-meta">
              <span class="text-muted-foreground">语义字色层级演示：</span>
              <span class="text-foreground">主正文</span> ·
              <span class="text-secondary-foreground">次级说明</span> ·
              <span class="text-muted-foreground">静音元信息</span> ·
              <span class="text-primary">主强调色</span>
            </p>
            <p>
              v2.1 以 <code>crystal-glass</code>（清透流光）与 <code>obsidian-prism</code>（黑曜棱镜）作为双光学旗舰，同时完整收录 <code>tokyo-night</code>、<code>velvet-mocha</code>、<code>blossom-ivory</code> 与 100% 保留原生字色的 <code>native-optical</code>（原版光学增强）。点击右上角工具栏中紧邻 Overview 的双层棱镜按钮，或按 <code>Alt+Shift+T</code> 即可实时对比三档材质差异。
            </p>

            <pre><code><span class="tok-cm">// Three distinct physical materials: solid vs frosted vs liquid optical glass</span>
<span class="tok-kw">export function</span> <span class="tok-fn">resolveOpticalPhysics</span><span class="tok-p">(</span><span class="tok-var">surface</span><span class="tok-p">,</span> <span class="tok-var">dark</span><span class="tok-p">) {</span>
  <span class="tok-kw">if</span> <span class="tok-p">(</span><span class="tok-var">surface</span> <span class="tok-p">===</span> <span class="tok-str">'solid'</span><span class="tok-p">)</span> <span class="tok-kw">return</span> <span class="tok-p">{</span> <span class="tok-prop">blur</span><span class="tok-p">:</span> <span class="tok-var">0</span><span class="tok-p">,</span> <span class="tok-prop">sheen</span><span class="tok-p">:</span> <span class="tok-kw">false</span> <span class="tok-p">};</span>
  <span class="tok-kw">const</span> <span class="tok-var">isLiquid</span> <span class="tok-p">=</span> <span class="tok-var">surface</span> <span class="tok-p">===</span> <span class="tok-str">'liquid'</span><span class="tok-p">;</span>
  <span class="tok-kw">return</span> <span class="tok-p">{</span>
    <span class="tok-prop">blur</span><span class="tok-p">:</span> <span class="tok-var">isLiquid</span> <span class="tok-p">?</span> <span class="tok-var">22</span> <span class="tok-p">:</span> <span class="tok-var">16</span><span class="tok-p">,</span>
    <span class="tok-prop">saturate</span><span class="tok-p">:</span> <span class="tok-var">isLiquid</span> <span class="tok-p">?</span> <span class="tok-var">185</span> <span class="tok-p">:</span> <span class="tok-var">135</span><span class="tok-p">,</span>
    <span class="tok-prop">specularRim</span><span class="tok-p">:</span> <span class="tok-var">isLiquid</span> <span class="tok-p">&amp;&amp; (</span><span class="tok-var">dark</span> <span class="tok-p">?</span> <span class="tok-str">'silver-prism'</span> <span class="tok-p">:</span> <span class="tok-str">'crystal-bezel'</span><span class="tok-p">),</span>
  <span class="tok-p">};</span>
<span class="tok-p">}</span></code></pre>

            <div class="md-table-host">
              <div class="md-table-scroll">
                <div class="agy-md-table">
                  <table class="md-table-el">
                    <thead>
                      <tr>
                        <th>主题预设</th>
                        <th>明暗</th>
                        <th>默认材质</th>
                        <th>强调色</th>
                        <th>风格气质</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td>清透流光 · Crystal Glass</td><td>浅色</td><td>液态光学</td><td><code>#2563EB</code></td><td>通透天光液态玻璃旗舰</td></tr>
                      <tr><td>黑曜棱镜 · Obsidian Prism</td><td>深色</td><td>液态光学</td><td><code>#60A5FA</code></td><td>深邃黑曜配冷钴银边折射</td></tr>
                      <tr><td>东京夜幕 · Tokyo Night</td><td>深色</td><td>柔雾</td><td><code>#7AA2F7</code></td><td>经典靛蓝霓夜与代码高亮</td></tr>
                      <tr><td>丝绒摩卡 · Velvet Mocha</td><td>深色</td><td>柔雾</td><td><code>#B4BEFE</code></td><td>温润摩卡薰衣草长时护眼</td></tr>
                      <tr><td>微光樱白 · Blossom Ivory</td><td>浅色</td><td>液态光学</td><td><code>#D92672</code></td><td>清雅纯净象牙白柔樱珠光</td></tr>
                      <tr><td>原版光学增强 · Native Optical</td><td>跟随原生</td><td>液态光学</td><td><code>Host</code></td><td>100% 保留原生配色与字色</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <blockquote>
              工具栏入口按钮原生融入 <code>[data-testid="pane-titlebar-toolbar"]</code>，紧邻右侧 Overview 面板按钮且绝不遮挡 Windows 窗口控制键；切换材质时可直观观察下方悬浮输入框透射背后内容的光学折射。
            </blockquote>

            <div class="cards-grid">
              <div class="artifact-card">
                <span class="card-kicker">Optical Surface Engine</span>
                <span class="card-title">Solid · Frosted · Liquid</span>
                <span class="card-desc">实体零模糊纯架构平面、柔雾 135% 缎面磨砂、液态光学 185% 饱和对角高光与双层镜面折边。</span>
              </div>
              <div data-testid="step-plan">
                <span class="card-kicker">v2.1 Quality Gates</span>
                <div class="plan-step"><span class="plan-dot"></span><span>原生字色保真：禁止容器级 color !important</span></div>
                <div class="plan-step"><span class="plan-dot"></span><span>零本地 HTTP、零外链 URL、Trusted Types 安全</span></div>
                <div class="plan-step"><span class="plan-dot"></span><span>工具栏原生挂载 + Home 回退 + 无痕卸载</span></div>
              </div>
            </div>

            <div class="refraction-band">
              <div>
                <div class="refraction-band-title">Optical Refraction Test Strip · 液态玻璃折射校验带</div>
                <div class="refraction-band-sub">此彩色光学条带位于悬浮输入 Dock 正后方，切换「实体 / 柔雾 / 液态光学」即可清晰对比背景透射与高光边缘差异。</div>
              </div>
              <span class="pane-badge">blur(22px)</span>
            </div>
          </article>
        </div>
      </div>

      <!-- Floating Composer Dock -->
      <div data-testid="agent-input-box">
        <div class="composer-wrap">
          <div class="surface-composer">
            <div class="surface-composer-card">
              <textarea class="composer-input" rows="2" placeholder="输入指令，点击右上角工具栏棱镜图标或按 Alt+Shift+T 实时切换主题与材质..."></textarea>
              <div class="composer-bar">
                <div class="composer-pills">
                  <span class="chip"><span class="chip-dot"></span><span id="preview-active-label">清透流光</span></span>
                  <span class="chip" id="preview-surface-label">液态光学 · 22px</span>
                </div>
                <button type="button" class="send-btn">Send &#8629;</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Right Overview Panel (Real Antigravity 2.38 Host Sibling) -->
    <aside data-testid="overview-panel-host-sibling">
      <div data-testid="overview-panel" data-side-panel-body="true">
        <div data-side-panel-strip="true">
          <span>Overview · Changed Files</span>
          <span class="row-time">4 files</span>
        </div>
        <div class="aux-content">
          <div data-testid="changed-files-card">
            <div>
              <div class="file-row"><span>src/palettes.mjs</span><span><span class="file-stat-add">+560</span></span></div>
              <div class="file-row"><span>src/theme-css.mjs</span><span><span class="file-stat-add">+620</span><span class="file-stat-del">-380</span></span></div>
              <div class="file-row"><span>src/drawer-ui.mjs</span><span><span class="file-stat-add">+410</span><span class="file-stat-del">-140</span></span></div>
              <div class="file-row"><span>tools/build-preview.mjs</span><span><span class="file-stat-add">+510</span></span></div>
            </div>
          </div>

          <div class="diff-preview">
            <div class="diff-line ctx">@@ src/palettes.mjs @@</div>
            <div class="diff-line del">- preset: 'porcelain-daylight'</div>
            <div class="diff-line add">+ preset: 'crystal-glass'</div>
            <div class="diff-line add">+ surface: 'liquid'</div>
            <div class="diff-line add">+ glassBlur: 22</div>
            <div class="diff-line ctx">  preserveHostColors: false</div>
          </div>
        </div>
        <div class="overlay-sb-rail" aria-hidden="true">
          <div data-testid="overlay-scrollbar-thumb"></div>
        </div>
      </div>
    </aside>
  </div>
</div>

<script>
(() => {
  const DATA = ${escapeScriptJson(runtimeData)};
  const PRESETS = DATA.presets;
  const AMBIENT = DATA.ambientUris;
  const LEGACY_SURFACE = { ceramic: 'solid', mist: 'frosted', glass: 'liquid' };

  const clamp = (v, min, max, fb) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fb;
  };
  const normalizeSurface = (raw, fb) => {
    if (raw === 'solid' || raw === 'frosted' || raw === 'liquid') return raw;
    if (LEGACY_SURFACE[raw]) return LEGACY_SURFACE[raw];
    return fb || 'liquid';
  };
  const sanitizeFont = raw => String(raw || '').replace(/[\\r\\n\\t;{}<>\\\\/*\`"']/g, ' ').replace(/\\s+/g, ' ').trim().slice(0, 120);
  const sanitizeCustomCss = raw => String(raw || '')
    .replace(/@import\\b[\\s\\S]*?(?:;|\\r?\\n|$)/gi, '/* stripped */\\n')
    .replace(/url\\s*\\(\\s*(?:['"]\\s*(?:https?:)?\\/\\/[^'"]*['"]|(?:https?:)?\\/\\/[^)]*)\\s*\\)/gi, 'none');

  const resolveEffectivePreset = (presetId, dark) => {
    const base = PRESETS[presetId] || PRESETS[DATA.defaultPresetId];
    if (base.preserveHostColors || base.themeMode === 'system') return base;
    if ((base.themeMode === 'dark') === Boolean(dark)) return base;
    return PRESETS[base.counterpart] || (dark ? PRESETS['obsidian-prism'] : PRESETS['crystal-glass']);
  };

  const pickSurface = (surface, s, f, l) => (surface === 'liquid' ? l : surface === 'frosted' ? f : s);

  function compileVariantCss(cfg, dark, customCss, hasWp) {
    const preset = resolveEffectivePreset(cfg.preset, dark);
    const surface = normalizeSurface(cfg.surface, preset.surface);
    const isSolid = surface === 'solid';
    const isLiquid = surface === 'liquid';
    const rawBlur = clamp(cfg.glassBlur, 0, 28, preset.glassBlur);
    const blurPx = isSolid ? 0 : surface === 'frosted' ? Math.max(8, Math.min(24, Math.round(rawBlur || 16))) : Math.max(14, Math.min(28, Math.round(rawBlur || 22)));
    const satPct = isLiquid ? 185 : isSolid ? 100 : 135;
    const brightStr = isLiquid ? ' brightness(' + (dark ? '1.06' : '1.03') + ')' : '';
    const rCard = Math.round(clamp(cfg.cornerRadius, 6, 20, preset.cornerRadius));
    const rComposer = rCard + 4;
    const rBubble = rCard + 2;
    const rControl = Math.max(6, Math.round(rCard * 0.68));
    const rCode = Math.max(8, rCard - 2);
    const lh = Number(clamp(cfg.proseLineHeight, 1.45, 1.85, preset.proseLineHeight).toFixed(2));
    const readingBackdrop = Boolean(cfg.readingBackdrop);

    const chromeBlur = isSolid ? 'backdrop-filter: none !important;' : 'backdrop-filter: blur(' + blurPx + 'px) saturate(' + satPct + '%)' + brightStr + ' !important;';
    const barBlur = isSolid ? 'backdrop-filter: none !important;' : 'backdrop-filter: blur(' + Math.max(10, Math.round(blurPx * 0.9)) + 'px) saturate(' + satPct + '%)' + brightStr + ' !important;';
    const cardBlur = isLiquid
      ? 'backdrop-filter: blur(' + Math.max(14, Math.round(blurPx * 0.86)) + 'px) saturate(185%) brightness(' + (dark ? '1.05' : '1.03') + ') !important;'
      : isSolid
        ? 'backdrop-filter: none !important;'
        : 'backdrop-filter: blur(' + Math.max(8, Math.round(blurPx * 0.65)) + 'px) saturate(125%) !important;';

    const cleanUi = sanitizeFont(cfg.uiFont);
    const cleanMono = sanitizeFont(cfg.monoFont);
    const uiStack = cleanUi ? '"' + cleanUi + '", ' + DATA.nativeSans : '';
    const monoStack = cleanMono ? '"' + cleanMono + '", ' + DATA.nativeMono : '';

    const wpCanvasRules = hasWp ? [
      'html, body { background-color: transparent !important; }',
      '#root { position: relative !important; z-index: 1 !important; }',
      '#root, .agy-shell, .agy-sheet, [data-testid="main-content-body"], [data-testid="conversation-view"], [data-testid="conversation-list-sidebar"] { background: transparent !important; background-color: transparent !important; }',
    ].join('\\n') : '';

    if (preset.preserveHostColors) {
      const barPct = isSolid ? 100 : isLiquid ? 58 : 80;
      const cardPct = isSolid ? 100 : isLiquid ? 60 : 84;
      const sheenImg = isLiquid
        ? 'background-image: linear-gradient(148deg, color-mix(in srgb, #ffffff ' + (dark ? 13 : 68) + '%, transparent) 0%, transparent 40%, color-mix(in srgb, var(--primary, #4285f4) 8%, transparent) 100%) !important;'
        : 'background-image: none !important;';
      const rimTop = 'color-mix(in srgb, #ffffff ' + (dark ? 22 : 90) + '%, transparent)';
      const rimBottom = 'color-mix(in srgb, var(--primary, #4285f4) 16%, transparent)';
      const optBorder = isLiquid
        ? 'color-mix(in srgb, #ffffff ' + (dark ? 18 : 74) + '%, var(--border, rgba(128,128,128,0.22)))'
        : 'var(--border, rgba(128,128,128,0.18))';
      const cardShadow = isLiquid
        ? 'inset 0 1.5px 0 ' + rimTop + ', inset 0 -1px 0 ' + rimBottom + ', 0 8px 28px rgba(0,0,0,' + (dark ? '0.34' : '0.08') + ')'
        : isSolid
          ? '0 1px 3px rgba(0,0,0,' + (dark ? '0.24' : '0.05') + ')'
          : 'inset 0 1px 0 ' + rimTop + ', 0 4px 16px rgba(0,0,0,' + (dark ? '0.28' : '0.06') + ')';
      const compShadow = isLiquid
        ? 'inset 0 1.5px 0 ' + rimTop + ', inset 0 -1px 0 ' + rimBottom + ', 0 14px 40px rgba(0,0,0,' + (dark ? '0.42' : '0.11') + ')'
        : '0 10px 28px rgba(0,0,0,' + (dark ? '0.34' : '0.08') + ')';

      return [
        wpCanvasRules,
        'header[data-testid="title-menu-bar"] { background-color: color-mix(in srgb, var(--sidebar, var(--background)) ' + barPct + '%, transparent) !important; ' + barBlur + ' border-bottom: 1px solid ' + optBorder + ' !important; }',
        '[data-testid="pane-titlebar-toolbar"] { background-color: color-mix(in srgb, var(--background) ' + (isSolid ? 100 : barPct) + '%, transparent) !important; ' + barBlur + ' }',
        '[data-testid="sidebar-split"] > aside { background-color: color-mix(in srgb, var(--sidebar, var(--background)) ' + barPct + '%, transparent) !important; ' + (isLiquid ? sheenImg : 'background-image: none !important;') + ' ' + chromeBlur + ' border-right: 1px solid ' + optBorder + ' !important; }',
        '[data-testid="conversation-row-sidebar"] { position: relative !important; border-radius: ' + rControl + 'px !important; }',
        '[data-testid="conversation-row-sidebar"][data-selected="true"]::before { content: "" !important; position: absolute !important; left: 3px !important; top: 6px !important; bottom: 6px !important; width: 3px !important; border-radius: 999px !important; background: var(--primary) !important; }',
        '[data-testid="overview-panel-host-sibling"] { background-color: color-mix(in srgb, var(--sidebar, var(--background)) ' + barPct + '%, transparent) !important; ' + (isLiquid ? sheenImg : 'background-image: none !important;') + ' ' + chromeBlur + ' border-left: 1px solid ' + optBorder + ' !important; }',
        '.surface-composer-card { background-color: color-mix(in srgb, var(--card, var(--background)) ' + cardPct + '%, transparent) !important; ' + sheenImg + ' ' + chromeBlur + ' border: 1px solid ' + optBorder + ' !important; border-radius: ' + rComposer + 'px !important; box-shadow: ' + compShadow + ' !important; }',
        '[data-testid="user-message-bubble"] { background-color: color-mix(in srgb, var(--card, var(--secondary)) ' + cardPct + '%, transparent) !important; ' + sheenImg + ' ' + cardBlur + ' border: 1px solid ' + optBorder + ' !important; border-radius: ' + rBubble + 'px !important; box-shadow: ' + cardShadow + ' !important; }',
        '.artifact-card, [data-testid="step-plan"], [data-testid="changed-files-card"] > div { background-color: color-mix(in srgb, var(--card, var(--background)) ' + cardPct + '%, transparent) !important; ' + sheenImg + ' ' + cardBlur + ' border: 1px solid ' + optBorder + ' !important; border-radius: ' + rCard + 'px !important; box-shadow: ' + cardShadow + ' !important; }',
        (readingBackdrop && hasWp) ? '[data-testid="planner-response-text"] { background: color-mix(in srgb, var(--background) 78%, transparent) !important; border-radius: ' + rCard + 'px !important; padding: 14px 18px !important; }' : '',
        '[data-testid="planner-response-text"], [data-testid="planner-response-text"] p { line-height: ' + lh + ' !important; }',
        uiStack ? 'body, button, input, textarea, select { font-family: ' + uiStack + ' !important; }' : '',
        monoStack ? 'pre, pre code, code { font-family: ' + monoStack + ' !important; }' : '',
        sanitizeCustomCss(customCss),
      ].filter(Boolean).join('\\n');
    }

    const t = preset.tokens;
    const s = t.syntax;
    const e = t.editor;
    const ch = t.charts;
    const titleBg = pickSurface(surface, t.titleBgSolid, t.titleBgFrosted, t.titleBgLiquid);
    const sidebarBg = pickSurface(surface, t.sidebarBgSolid, t.sidebarBgFrosted, t.sidebarBgLiquid);
    const composerBg = pickSurface(surface, t.composerBgSolid, t.composerBgFrosted, t.composerBgLiquid);
    const bubbleBg = pickSurface(surface, t.bubbleBgSolid, t.bubbleBgFrosted, t.bubbleBgLiquid);
    const cardBg = pickSurface(surface, t.cardBgSolid, t.cardBgFrosted, t.cardBgLiquid);
    const auxBg = pickSurface(surface, t.auxBgSolid, t.auxBgFrosted, t.auxBgLiquid);
    const sheenProp = isLiquid ? 'background-image: ' + t.liquidSheen + ' !important;' : 'background-image: none !important;';
    const cardBorder = isLiquid ? t.liquidBorder : t.borderHairline;
    const compBorder = isLiquid ? t.liquidBorder : t.borderSubtle;
    const cardShadow = isLiquid
      ? 'inset 0 1.5px 0 ' + t.liquidRimTop + ', inset 0 -1px 0 ' + t.liquidRimBottom + ', 0 0 0 0.5px ' + t.liquidOuterBorder + ', ' + t.shadowLiquid
      : isSolid ? t.shadowResting : 'inset 0 1px 0 ' + t.specularTop + ', ' + t.shadowResting;
    const bubbleShadow = isLiquid
      ? 'inset 0 1.5px 0 ' + t.liquidRimTop + ', inset 0 -1px 0 ' + t.liquidRimBottom + ', 0 0 0 0.5px ' + t.liquidOuterBorder + ', ' + t.shadowLiquid
      : isSolid ? 'none' : 'inset 0 1px 0 ' + t.specularTop + ', ' + t.shadowResting;
    const compShadow = isLiquid
      ? 'inset 0 1.5px 0 ' + t.liquidRimTop + ', inset 0 -1px 0 ' + t.liquidRimBottom + ', 0 0 0 0.5px ' + t.liquidOuterBorder + ', ' + t.shadowLiquidComposer
      : isSolid ? t.shadowComposer : 'inset 0 1px 0 ' + t.specularTop + ', ' + t.shadowComposer;
    const compFocusShadow = isLiquid
      ? 'inset 0 1.5px 0 ' + t.liquidRimTop + ', inset 0 -1px 0 ' + t.liquidRimBottom + ', ' + t.shadowLiquidComposerFocus
      : 'inset 0 1px 0 ' + t.specularTop + ', 0 0 0 2px ' + t.primaryRing + ', ' + t.shadowComposerFocus;

    return [
      ':root, html[data-agy-pure-theme], html[data-agy-pure-theme] body, html[data-agy-pure-theme] body[data-agy-theme] {',
      '  color-scheme: ' + (dark ? 'dark' : 'light') + ' !important;',
      '  --background: ' + t.canvas + ' !important;',
      '  --body-background: ' + (hasWp ? 'transparent' : t.canvas) + ' !important;',
      '  --content: ' + (hasWp ? 'transparent' : t.canvas) + ' !important;',
      '  --shell: ' + (hasWp ? 'transparent' : t.shell) + ' !important;',
      '  --shell-canvas: ' + (hasWp ? 'transparent' : t.shell) + ' !important;',
      '  --foreground: ' + t.foreground + ' !important;',
      '  --secondary-foreground: ' + t.secondaryForeground + ' !important;',
      '  --muted-foreground: ' + t.mutedForeground + ' !important;',
      '  --placeholder: ' + t.placeholder + ' !important;',
      '  --primary: ' + t.primary + ' !important;',
      '  --primary-foreground: ' + t.primaryForeground + ' !important;',
      '  --link: ' + t.link + ' !important;',
      '  --error: ' + t.error + ' !important;',
      '  --warning: ' + t.warning + ' !important;',
      '  --success: ' + t.success + ' !important;',
      '  --secondary: ' + t.secondary + ' !important;',
      '  --muted: ' + t.muted + ' !important;',
      '  --hover-wash: ' + t.hoverWash + ' !important;',
      '  --sidebar: ' + t.sidebar + ' !important;',
      '  --sidebar-secondary: ' + t.sidebarSecondary + ' !important;',
      '  --sidebar-muted: ' + t.sidebarMuted + ' !important;',
      '  --card: ' + t.surface + ' !important;',
      '  --card-border: ' + t.borderSubtle + ' !important;',
      '  --card-edge: ' + t.borderStrong + ' !important;',
      '  --border: ' + t.borderHairline + ' !important;',
      '  --editor-diff-inserted-line-background: ' + e.diffInsertedLine + ' !important;',
      '  --editor-diff-removed-line-background: ' + e.diffRemovedLine + ' !important;',
      '  --chart-1: ' + ch[0] + ' !important;',
      '  --code-foreground: ' + t.codeForeground + ' !important;',
      '  --syntax-comment: ' + s.comment + ' !important;',
      '  --syntax-punctuation: ' + s.punctuation + ' !important;',
      '  --syntax-property: ' + s.property + ' !important;',
      '  --syntax-string: ' + s.string + ' !important;',
      '  --syntax-keyword: ' + s.keyword + ' !important;',
      '  --syntax-function: ' + s.function + ' !important;',
      '  --syntax-variable: ' + s.variable + ' !important;',
      '  --syntax-default-fg: ' + s.defaultFg + ' !important;',
      '}',
      'html[data-agy-pure-theme] body { color: var(--foreground); }',
      wpCanvasRules,
      'header[data-testid="title-menu-bar"] { position: relative !important; z-index: 90 !important; background-color: ' + titleBg + ' !important; ' + (isLiquid ? 'background-image: linear-gradient(180deg, ' + t.liquidRimTop + ' 0%, transparent 18%, transparent 100%) !important;' : 'background-image: none !important;') + ' ' + barBlur + ' border-bottom: 1px solid ' + cardBorder + ' !important; }',
      '[data-testid="pane-titlebar-toolbar"] { background-color: ' + (isSolid ? t.canvas : titleBg) + ' !important; ' + barBlur + ' border-bottom: 1px solid ' + t.borderHairline + ' !important; }',
      '[data-testid="sidebar-split"] > aside { background-color: ' + sidebarBg + ' !important; ' + (isLiquid ? sheenProp : 'background-image: none !important;') + ' ' + chromeBlur + ' border-right: 1px solid ' + cardBorder + ' !important; }',
      '[data-testid="sidebar-split"] > aside .bg-background { background-color: ' + cardBg + ' !important; ' + sheenProp + ' border: 1px solid ' + cardBorder + ' !important; border-radius: ' + rControl + 'px !important; box-shadow: ' + cardShadow + ' !important; }',
      '[data-testid="conversation-row-sidebar"] { position: relative !important; border-radius: ' + rControl + 'px !important; }',
      '[data-testid="conversation-row-sidebar"]:hover { background-color: ' + t.sidebarMuted + ' !important; }',
      '[data-testid="conversation-row-sidebar"][data-selected="true"] { background-color: ' + t.primarySoft + ' !important; box-shadow: inset 0 0 0 1px ' + cardBorder + ' !important; }',
      '[data-testid="conversation-row-sidebar"][data-selected="true"]::before { content: "" !important; position: absolute !important; left: 3px !important; top: 6px !important; bottom: 6px !important; width: 3px !important; border-radius: 999px !important; background: var(--primary) !important; ' + (isLiquid ? 'box-shadow: 0 0 10px ' + t.primaryRing + ' !important;' : '') + ' }',
      '[data-testid="overview-panel-host-sibling"] { background-color: ' + auxBg + ' !important; ' + (isLiquid ? sheenProp : 'background-image: none !important;') + ' ' + chromeBlur + ' border-left: 1px solid ' + cardBorder + ' !important; }',
      '.surface-composer-card { background-color: ' + composerBg + ' !important; ' + sheenProp + ' ' + chromeBlur + ' border: 1px solid ' + compBorder + ' !important; border-radius: ' + rComposer + 'px !important; box-shadow: ' + compShadow + ' !important; }',
      '.surface-composer-card:focus-within { border-color: ' + t.primary + ' !important; box-shadow: ' + compFocusShadow + ' !important; }',
      '[data-testid="user-message-bubble"] { background-color: ' + bubbleBg + ' !important; ' + sheenProp + ' ' + cardBlur + ' border: 1px solid ' + cardBorder + ' !important; border-radius: ' + rBubble + 'px !important; box-shadow: ' + bubbleShadow + ' !important; }',
      '.artifact-card, [data-testid="step-plan"], [data-testid="changed-files-card"] > div { background-color: ' + cardBg + ' !important; ' + sheenProp + ' ' + cardBlur + ' border: 1px solid ' + cardBorder + ' !important; border-radius: ' + rCard + 'px !important; box-shadow: ' + cardShadow + ' !important; }',
      (readingBackdrop && hasWp) ? '[data-testid="planner-response-text"] { background: ' + t.readingVeilBg + ' !important; border: none !important; border-radius: ' + rCard + 'px !important; padding: 14px 18px !important; }' : '',
      '[data-testid="planner-response-text"], [data-testid="planner-response-text"] p { line-height: ' + lh + ' !important; }',
      '[data-testid="planner-response-text"] pre { background: ' + (isSolid ? t.codeBg : t.codeBgGlass) + ' !important; border: 1px solid ' + t.codeBorder + ' !important; border-radius: ' + rCode + 'px !important; }',
      '[data-testid="planner-response-text"] :not(pre) > code { background: ' + t.codeInlineBg + ' !important; border: 1px solid ' + t.codeInlineBorder + ' !important; border-radius: 5px !important; padding: 1px 5px !important; color: ' + t.codeInlineFg + ' !important; }',
      '[data-testid="planner-response-text"] .agy-md-table { background: ' + (isSolid ? t.tableBg : t.tableBgGlass) + ' !important; border: 1px solid ' + t.tableBorder + ' !important; border-radius: ' + rCode + 'px !important; }',
      '[data-testid="planner-response-text"] table.md-table-el thead th { background: ' + (isSolid ? t.tableHeaderBg : t.tableHeaderBgGlass) + ' !important; color: var(--foreground); }',
      '[data-testid="planner-response-text"] blockquote { background: ' + t.blockquoteBg + ' !important; border-left: 3px solid ' + t.blockquoteBorder + ' !important; border-radius: 0 ' + rCode + 'px ' + rCode + 'px 0 !important; }',
      '[data-testid="thinking-collapsible-trigger"], [data-testid="tool-group-collapsible"] { color: color-mix(in srgb, var(--muted-foreground) 92%, transparent); }',
      '[data-testid="thinking-collapsible-trigger"]:hover, [data-testid="tool-group-collapsible"]:hover { color: var(--foreground); }',
      '[data-testid="overlay-scrollbar-thumb"] { background-color: ' + t.scrollbarThumb + ' !important; }',
      '* { scrollbar-width: thin; scrollbar-color: ' + t.scrollbarThumb + ' transparent; }',
      '::-webkit-scrollbar { width: 6px; height: 6px; } ::-webkit-scrollbar-thumb { background: ' + t.scrollbarThumb + '; border-radius: 999px; } ::-webkit-scrollbar-thumb:hover { background: ' + t.scrollbarThumbHover + '; }',
      uiStack ? 'body, button, input, textarea, select { font-family: ' + uiStack + ' !important; }' : '',
      monoStack ? 'pre, pre code, code { font-family: ' + monoStack + ' !important; }' : '',
      sanitizeCustomCss(customCss),
    ].filter(Boolean).join('\\n');
  }

  // Local workbench state
  const presetDefaults = id => {
    const p = PRESETS[id] || PRESETS[DATA.defaultPresetId];
    return {
      preset: p.id,
      themeMode: p.themeMode,
      surface: p.surface,
      glassBlur: p.glassBlur,
      cornerRadius: p.cornerRadius,
      proseLineHeight: p.proseLineHeight,
      readingBackdrop: p.readingBackdrop,
      wallpaper: p.wallpaper,
      wallpaperPath: '',
      wallpaperOpacity: p.wallpaperOpacity,
      wallpaperBlur: p.wallpaperBlur,
      wallpaperScrim: p.wallpaperScrim,
      uiFont: '',
      monoFont: '',
      showTriggerButton: true,
      paused: false,
    };
  };

  let config = presetDefaults(DATA.defaultPresetId);
  let customCss = '';
  const uploadedWallpapers = new Map();

  // Apply URL query parameters for live inspection & automated visual verification
  const params = new URLSearchParams(window.location.search);
  const nativeToneParam = params.get('native');
  let hostNativeTone = nativeToneParam === 'dark' ? 'dark' : 'light';
  const qPreset = params.get('preset');
  if (qPreset && PRESETS[qPreset]) config = presetDefaults(qPreset);
  const qMode = params.get('mode');
  if (qMode && ['light', 'dark', 'system'].includes(qMode)) {
    config.themeMode = qMode;
    if (config.preset === 'native-optical' && !nativeToneParam && (qMode === 'dark' || qMode === 'light')) {
      hostNativeTone = qMode;
    }
  }
  const qSurface = params.get('surface');
  if (qSurface) {
    const normSurf = normalizeSurface(qSurface, '');
    if (normSurf) {
      config.surface = normSurf;
      config.glassBlur = normSurf === 'solid' ? 0 : normSurf === 'frosted' ? 16 : 22;
    }
  }
  const qBlur = params.get('blur');
  if (qBlur !== null && Number.isFinite(Number(qBlur))) {
    config.glassBlur = clamp(qBlur, 0, 28, config.glassBlur);
  }
  const qWp = params.get('wallpaper');
  if (qWp && ['none', 'ambient', 'custom'].includes(qWp)) config.wallpaper = qWp;
  if (params.get('readingBackdrop') === '1') config.readingBackdrop = true;
  if (params.get('paused') === '1') config.paused = true;

  document.body.setAttribute('data-agy-theme', hostNativeTone);

  const mq = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function applyPreview() {
    const root = document.documentElement;
    const body = document.body;
    const surfaceLabels = { solid: '实体', frosted: '柔雾', liquid: '液态光学' };
    const activePreset = PRESETS[config.preset] || PRESETS[DATA.defaultPresetId];
    const effSurface = normalizeSurface(config.surface, activePreset.surface);
    const chipPreset = document.getElementById('preview-active-label');
    const chipSurface = document.getElementById('preview-surface-label');
    const paneBadge = document.getElementById('preview-mode-badge');
    const activeText = config.paused ? '原生原版对比中' : activePreset.label;
    if (chipPreset) chipPreset.textContent = activeText;
    if (paneBadge) paneBadge.textContent = activeText;
    if (chipSurface) {
      const blurStr = effSurface === 'solid' ? '无模糊' : (config.glassBlur + 'px');
      chipSurface.textContent = (surfaceLabels[effSurface] || effSurface) + ' · ' + blurStr;
    }

    if (config.paused) {
      document.getElementById(DATA.styleId)?.remove();
      document.getElementById(DATA.wallpaperId)?.remove();
      body.setAttribute('data-agy-theme', hostNativeTone);
      const nativeDark = hostNativeTone === 'dark';
      root.classList.toggle('dark', nativeDark);
      root.classList.toggle('theme-dark', nativeDark);
      root.classList.toggle('theme-light', !nativeDark);
      root.removeAttribute('data-agy-pure-theme');
      root.removeAttribute('data-agy-pure-theme-native');
      root.setAttribute('data-agy-pure-theme-paused', 'true');
      window.__agyPureThemeOnToneChange?.(nativeDark, true);
      return;
    }

    const isNativePreset = Boolean(activePreset.preserveHostColors);
    let dark;
    if (isNativePreset) {
      dark = hostNativeTone === 'dark';
    } else if (config.themeMode === 'dark') {
      dark = true;
    } else if (config.themeMode === 'light') {
      dark = false;
    } else {
      dark = Boolean(mq?.matches);
    }

    const effPreset = resolveEffectivePreset(config.preset, dark);
    let wpUri = '';
    let autoAmbient = false;
    if (config.wallpaper === 'custom' && config.wallpaperPath) {
      wpUri = uploadedWallpapers.get(config.wallpaperPath) || '';
    } else if (config.wallpaper === 'ambient') {
      wpUri = AMBIENT[effPreset.id + ':' + (dark ? 'dark' : 'light')] || '';
    } else if (config.wallpaper === 'none' && !isNativePreset && (effSurface === 'frosted' || effSurface === 'liquid')) {
      wpUri = AMBIENT[effPreset.id + ':' + (dark ? 'dark' : 'light')] || '';
      autoAmbient = Boolean(wpUri);
    }
    const hasWp = Boolean(wpUri);

    let styleEl = document.getElementById(DATA.styleId);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = DATA.styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = compileVariantCss(config, dark, customCss, hasWp);

    if (isNativePreset) {
      body.setAttribute('data-agy-theme', hostNativeTone);
      root.classList.toggle('dark', dark);
      root.classList.toggle('theme-dark', dark);
      root.classList.toggle('theme-light', !dark);
      root.setAttribute('data-agy-pure-theme', 'native');
      root.setAttribute('data-agy-pure-theme-native', 'true');
    } else {
      body.setAttribute('data-agy-theme', dark ? 'dark' : 'light');
      root.classList.toggle('dark', dark);
      root.classList.toggle('theme-dark', dark);
      root.classList.toggle('theme-light', !dark);
      root.setAttribute('data-agy-pure-theme', dark ? 'dark' : 'light');
      root.removeAttribute('data-agy-pure-theme-native');
    }
    root.removeAttribute('data-agy-pure-theme-paused');

    const existingWp = document.getElementById(DATA.wallpaperId);
    if (hasWp) {
      const wp = existingWp || document.createElement('div');
      wp.id = DATA.wallpaperId;
      const wpBase = isNativePreset
        ? (dark ? effPreset.tokens.wallpaperBaseDark : effPreset.tokens.wallpaperBaseLight)
        : effPreset.tokens.wallpaperBase;
      const wpRgb = isNativePreset
        ? (dark ? effPreset.tokens.wallpaperVeilRgbDark : effPreset.tokens.wallpaperVeilRgbLight)
        : effPreset.tokens.wallpaperVeilRgb;
      const effOpacity = autoAmbient ? Math.min(effSurface === 'liquid' ? 0.90 : 0.72, config.wallpaperOpacity) : config.wallpaperOpacity;
      const effScrim = autoAmbient
        ? Math.min(0.85, effSurface === 'liquid' ? Math.max(0.06, config.wallpaperScrim) : Math.max(0.16, config.wallpaperScrim + 0.08))
        : config.wallpaperScrim;
      const effBlur = autoAmbient ? 0 : Number(config.wallpaperBlur || 0);

      wp.style.cssText = 'position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:' + wpBase + ';';
      const img = document.createElement('div');
      img.style.cssText = 'position:absolute;inset:0;background-image:url("' + wpUri + '");background-size:cover;background-position:center;opacity:' + effOpacity + ';transform:translateZ(0)' + (effBlur > 0 ? ' scale(1.06);filter:blur(' + effBlur + 'px);' : ';');
      const veil = document.createElement('div');
      veil.style.cssText = 'position:absolute;inset:0;background:linear-gradient(180deg, rgba(' + wpRgb + ',' + (effScrim * 0.86).toFixed(3) + ') 0%, rgba(' + wpRgb + ',' + effScrim.toFixed(3) + ') 58%, rgba(' + wpRgb + ',' + Math.min(0.92, effScrim + 0.08).toFixed(3) + ') 100%);';
      wp.replaceChildren(img, veil);
      if (!existingWp) document.body.prepend(wp);
    } else if (existingWp) {
      existingWp.remove();
    }

    window.__agyPureThemeOnToneChange?.(dark, false);
  }

  const getState = () => ({
    config: { ...config },
    presets: DATA.catalog,
    wallpapers: Array.from(uploadedWallpapers.keys()),
    customCss,
  });

  // In-browser mock CDP binding powering the real Shadow DOM Settings Drawer
  window.__agyPureThemeCall = raw => {
    let req;
    try { req = JSON.parse(raw); } catch { return; }
    const { id, action, payload = {} } = req;

    const reply = res => {
      setTimeout(() => window.__agyPureThemeResolve?.(id, res), 0);
    };

    if (action === 'getState') {
      reply({ ok: true, state: getState() });
      return;
    }

    if (action === 'patchConfig') {
      if (payload.preset && PRESETS[payload.preset] && payload.preset !== config.preset) {
        const keepUi = config.uiFont;
        const keepMono = config.monoFont;
        const keepBtn = config.showTriggerButton;
        config = { ...presetDefaults(payload.preset), uiFont: keepUi, monoFont: keepMono, showTriggerButton: keepBtn, ...payload };
      } else {
        config = { ...config, ...payload };
      }
      applyPreview();
      reply({ ok: true, state: getState() });
      return;
    }

    if (action === 'uploadWallpaper') {
      const name = String(payload.filename || payload.name || 'wallpaper.png').replace(/[^a-zA-Z0-9._-]/g, '_');
      const dataUrl = String(payload.dataUrl || '');
      if (!dataUrl.startsWith('data:image/')) {
        reply({ ok: false, error: '无效图片数据' });
        return;
      }
      uploadedWallpapers.set(name, dataUrl);
      config = { ...config, wallpaper: 'custom', wallpaperPath: name };
      applyPreview();
      reply({ ok: true, state: getState() });
      return;
    }

    if (action === 'deleteWallpaper') {
      const name = String(payload.filename || payload.name || '');
      uploadedWallpapers.delete(name);
      if (config.wallpaperPath === name) {
        const remaining = Array.from(uploadedWallpapers.keys());
        config = { ...config, wallpaperPath: remaining[0] || '' };
      }
      applyPreview();
      reply({ ok: true, state: getState() });
      return;
    }

    if (action === 'saveCustomCss') {
      customCss = String(payload.css || '');
      applyPreview();
      reply({ ok: true, state: getState() });
      return;
    }

    if (action === 'resetConfig') {
      config = presetDefaults(DATA.defaultPresetId);
      customCss = '';
      applyPreview();
      reply({ ok: true, state: getState() });
      return;
    }

    reply({ ok: false, error: 'Unknown action: ' + action });
  };

  if (mq && typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', () => {
      if (config.themeMode === 'system') applyPreview();
    });
  }

  applyPreview();

  // Mount the real Shadow DOM Settings Drawer + native in-toolbar trigger
  ${drawerExpr}

  // Sync URL-overridden initial state into drawer & honor ?drawer=open
  window.__agyPureThemeUpdateDrawer?.(getState());
  if (params.get('drawer') === 'open') {
    window.__agyPureThemeOpenDrawer?.(true);
  }
})();
</script>
</body>
</html>
`;
}

function isMainEntry(argv1 = process.argv[1], metaUrl = import.meta.url) {
  if (!argv1) return false;
  try {
    const a = realpathSync(resolve(argv1));
    const b = realpathSync(fileURLToPath(metaUrl));
    return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
  } catch {
    return false;
  }
}

if (isMainEntry()) {
  const args = process.argv.slice(2);
  let outPath = DEFAULT_OUT;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--out' && args[i + 1]) {
      outPath = resolve(args[i + 1]);
      i += 1;
    }
  }
  const html = buildPreviewHtml();
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, html, 'utf8');
  process.stdout.write(`Generated static offline preview: ${outPath} (${Buffer.byteLength(html, 'utf8')} bytes)\n`);
}
