import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CURATED_MONO_FONTS,
  CURATED_UI_FONTS,
  DEFAULT_PRESET_ID,
  GLASS_PANEL_OPACITY_KEYS,
  getDecorCatalog,
  getPatternCatalog,
  getPresetCatalog,
  NATIVE_MONO_FALLBACK,
  NATIVE_SANS_FALLBACK,
  normalizeThemeConfig,
  QUICK_ACCENTS,
} from '../src/config.mjs';
import {
  buildApplyExpression,
  buildThemeBundle,
  resolveDrawerGlassVariants,
} from '../src/theme-css.mjs';
import { buildDrawerExpression } from '../src/drawer-ui.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DEFAULT_OUT = resolve(HERE, 'preview.html');

function escapeScriptSafe(jsText) {
  return String(jsText || '').replace(/<\/script/gi, '<\\/script');
}

function buildDemoWallpaperUri() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0.85" y2="1">
        <stop offset="0%" stop-color="#4A9AD4"/>
        <stop offset="45%" stop-color="#9CD4F2"/>
        <stop offset="100%" stop-color="#F6DFB8"/>
      </linearGradient>
    </defs>
    <rect width="1600" height="900" fill="url(#sky)"/>
    <circle cx="1220" cy="210" r="140" fill="#FFF7DF" fill-opacity="0.88"/>
    <path d="M0 520 Q260 390 540 490 T1120 460 T1600 500 V900 H0 Z" fill="#3B7FA8" fill-opacity="0.62"/>
    <path d="M0 640 Q320 530 680 620 T1320 590 T1600 630 V900 H0 Z" fill="#2A627A" fill-opacity="0.68"/>
    <path d="M0 760 Q400 690 820 755 T1600 730 V900 H0 Z" fill="#1F4A5C" fill-opacity="0.72"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`;
}

export function buildPreviewHtml(rawConfig = {}, { openDrawer = false, activeTab = 'themes', wallpaperDemo = false, wallpaperDataUri: customWpDataUri = '', showOverlay = false, showTerminal = false, highlightPanel = '' } = {}) {
  const hasWpDemo = Boolean(wallpaperDemo || customWpDataUri);
  const effectiveRaw = hasWpDemo
    ? { ...rawConfig, wallpaper: 'custom', wallpaperPath: rawConfig.wallpaperPath || 'sky-clouds.png', wallpaperScrim: rawConfig.wallpaperScrim ?? 0.60 }
    : rawConfig;
  const config = normalizeThemeConfig(effectiveRaw);
  const wallpaperDataUri = customWpDataUri || (wallpaperDemo ? buildDemoWallpaperUri() : '');
  const bundle = buildThemeBundle(config, { wallpaperDataUri });
  const applyExpr = buildApplyExpression(bundle);

  const initialState = {
    config,
    presets: getPresetCatalog(),
    patterns: getPatternCatalog(),
    decorPacks: getDecorCatalog(),
    quickAccents: QUICK_ACCENTS,
    wallpapers: hasWpDemo ? [{ name: config.wallpaperPath || 'sky-clouds.png', size: 128400, mtimeMs: Date.now(), thumb: wallpaperDataUri }] : [],
    customCss: '',
    uiFonts: CURATED_UI_FONTS,
    monoFonts: CURATED_MONO_FONTS,
    hasWallpaper: hasWpDemo,
    drawerGlass: resolveDrawerGlassVariants(config, { hasWallpaper: hasWpDemo }),
  };

  const drawerExpr = buildDrawerExpression({
    bindingName: '__agyPureThemeCall',
    initialState,
  });

  const initialHostTheme = config.themeMode === 'dark' ? 'dark' : 'light';

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>AGY Pure Theme v4.5.0 — Antigravity Offline Preview Workbench</title>
<style id="antigravity-native-baseline">
body[data-agy-theme="light"] {
  color-scheme: light;
  --background: #ffffff;
  --body-background: #ffffff;
  --content: #ffffff;
  --shell: #f3f4f6;
  --sidebar: #f6f7f9;
  --sidebar-secondary: rgba(15, 23, 42, 0.08);
  --sidebar-muted: rgba(15, 23, 42, 0.05);
  --hover-wash: rgba(15, 23, 42, 0.07);
  --card: #ffffff;
  --card-border: rgba(15, 23, 42, 0.11);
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
  --code-foreground: #137333;
  --syntax-comment: #6b7280;
  --syntax-punctuation: #4b5563;
  --syntax-property: #0369a1;
  --syntax-string: #137333;
  --syntax-keyword: #b91c1c;
  --syntax-function: #6d28d9;
  --syntax-variable: #b45309;
  --syntax-default-fg: #1f2937;
}
body[data-agy-theme="dark"] {
  color-scheme: dark;
  --background: #14161b;
  --body-background: #14161b;
  --content: #14161b;
  --shell: #0e1014;
  --sidebar: #111318;
  --sidebar-secondary: rgba(255, 255, 255, 0.09);
  --sidebar-muted: rgba(255, 255, 255, 0.055);
  --hover-wash: rgba(255, 255, 255, 0.085);
  --card: #1b1e26;
  --card-border: rgba(255, 255, 255, 0.11);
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
  --code-foreground: #6ee7b7;
  --syntax-comment: #768196;
  --syntax-punctuation: #9ca3af;
  --syntax-property: #7dd3fc;
  --syntax-string: #86efac;
  --syntax-keyword: #c4b5fd;
  --syntax-function: #93c5fd;
  --syntax-variable: #fde047;
  --syntax-default-fg: #e5e7eb;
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
#root { width: 100%; height: 100%; display: flex; flex-direction: column; background: var(--shell); }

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
.title-left { display: flex; align-items: center; gap: 8px; }
.title-logo {
  width: 17px; height: 17px; border-radius: 5px;
  background: var(--primary); color: var(--primary-foreground);
  display: inline-flex; align-items: center; justify-content: center;
  font-size: 10px; font-weight: 700;
}
.menu-strip { display: flex; align-items: center; gap: 2px; font-size: 12px; color: var(--secondary-foreground); }
.menu-item { padding: 3px 7px; border-radius: 5px; }
.title-center { font-size: 12px; color: var(--muted-foreground); font-weight: 500; }
.win-controls { display: flex; align-items: stretch; height: 32px; width: 138px; flex-shrink: 0; }
.win-btn { flex: 1; display: inline-flex; align-items: center; justify-content: center; color: var(--secondary-foreground); font-size: 11px; opacity: 0.8; }

[data-testid="sidebar-split"] { flex: 1; min-height: 0; display: flex; overflow: hidden; background: var(--shell); }

[data-testid="sidebar-split"] > aside[aria-label="Primary Sidebar"] {
  width: 256px;
  flex-shrink: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--sidebar);
  border-right: 1px solid var(--border);
  padding: 10px 10px 10px;
  gap: 8px;
}

.sb-top-icons { display: flex; align-items: center; justify-content: space-between; padding: 0 2px; }
.sb-top-left { display: flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 600; color: var(--foreground); }
.tb-btn {
  width: 28px; height: 28px; padding: 0; border: 0; border-radius: 6px;
  background: transparent; color: var(--secondary-foreground);
  display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
}
.tb-btn:hover { background: var(--hover-wash); color: var(--foreground); }

[data-testid="sidebar-navigation-items"] { display: flex; flex-direction: column; gap: 4px; }
.sb-nav-btn {
  display: flex; align-items: center; gap: 8px; width: 100%;
  padding: 7px 9px; border-radius: 8px; border: 1px solid transparent;
  background: transparent; color: var(--secondary-foreground);
  font-family: inherit; font-size: 12.5px; font-weight: 500; text-align: left; cursor: pointer;
}
.sb-nav-btn:hover { background: var(--sidebar-muted); color: var(--foreground); }

.sb-scroll { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; padding-right: 2px; }
[data-testid="pinned-section-header"] { font-size: 11px; color: var(--muted-foreground); padding: 4px 8px; }
.sidebar-project-group { display: flex; flex-direction: column; gap: 2px; }
[data-testid="project-header"] {
  display: flex; align-items: center; justify-content: space-between; gap: 6px;
  padding: 5px 8px; font-size: 11.5px; font-weight: 600; color: var(--secondary-foreground);
}
.proj-lead { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }

[data-testid="conversation-list-sidebar"] { display: flex; flex-direction: column; gap: 2px; }
[data-testid="conversation-row-sidebar"] {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 6px 9px 6px 12px; border-radius: 8px;
  color: var(--secondary-foreground); font-size: 12.5px; cursor: pointer;
}
[data-testid="conversation-row-sidebar"][data-selected="true"] {
  background: var(--sidebar-secondary); color: var(--foreground); font-weight: 500;
}
.row-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.row-time { font-size: 10.5px; color: var(--muted-foreground); flex-shrink: 0; font-variant-numeric: tabular-nums; }
.run-dot {
  width: 7px; height: 7px; border-radius: 999px; background: var(--success); flex-shrink: 0;
}

.sidebar-footer {
  padding-top: 8px; border-top: 1px solid var(--border);
  display: flex; align-items: center; justify-content: space-between; gap: 6px;
}

main[data-testid="main-content-body"] {
  flex: 1; min-width: 0; display: flex; flex-direction: column; position: relative;
  background: var(--background); overflow: hidden;
}

[data-testid="pane-titlebar-toolbar"] {
  height: 40px; padding: 0 12px 0 18px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  border-bottom: 1px solid var(--border); background: var(--background);
  flex-shrink: 0; position: relative; z-index: 25;
}
.pane-breadcrumb { display: flex; align-items: center; gap: 7px; min-width: 0; font-size: 12.5px; }
.pane-crumb-root { color: var(--muted-foreground); font-weight: 500; }
.pane-crumb-sep { color: var(--muted-foreground); opacity: 0.55; }
.pane-crumb-cur { color: var(--foreground); font-weight: 600; }
.pane-badge { font-size: 10.5px; font-weight: 500; padding: 2px 7px; border-radius: 999px; background: var(--secondary); color: var(--secondary-foreground); }
.pane-toolbar-actions { display: flex; align-items: center; gap: 3px; flex-shrink: 0; }

.workspace-body-row { flex: 1; min-height: 0; display: flex; position: relative; overflow: hidden; }

[data-testid="conversation-view"] {
  flex: 1; min-width: 0; min-height: 0; overflow-y: auto;
  padding: 20px 28px 146px; background: var(--background); position: relative;
}
.thread-inner { max-width: 720px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; position: relative; z-index: 4; }

[data-testid="user-input-step"] { display: flex; justify-content: flex-end; }
[data-testid="user-message-bubble"] {
  max-width: 82%; padding: 10px 15px; border-radius: 13px;
  background: var(--card); border: 1px solid var(--border);
  color: var(--foreground); font-size: 13.5px; line-height: 1.56;
}

.collapsible-stack { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; }
[data-testid="thinking-collapsible-trigger"],
[data-testid="tool-group-collapsible"],
[data-testid="worked-for-collapsible"] {
  display: inline-flex; align-items: center; gap: 6px; padding: 2px 6px; border: 0;
  background: transparent; font-family: inherit; font-size: 12px; color: var(--muted-foreground); cursor: pointer;
}

[data-testid="planner-response-text"] { color: var(--foreground); font-size: 13.8px; line-height: 1.66; }
[data-testid="planner-response-text"] h2 { margin: 0 0 10px; font-size: 16.5px; font-weight: 600; color: var(--foreground); }
[data-testid="planner-response-text"] h3 { margin: 14px 0 7px; font-size: 14px; font-weight: 600; color: var(--foreground); }
[data-testid="planner-response-text"] p { margin: 0 0 10px; }
[data-testid="planner-response-text"] code { font-family: ${NATIVE_MONO_FALLBACK}; font-size: 12.2px; }
[data-testid="planner-response-text"] pre {
  margin: 10px 0 12px; padding: 12px 14px; border-radius: 9px;
  background: var(--secondary); border: 1px solid var(--border);
  overflow-x: auto; font-size: 12.2px; line-height: 1.56;
}
.tok-kw { color: var(--syntax-keyword); }
.tok-fn { color: var(--syntax-function); }
.tok-str { color: var(--syntax-string); }
.tok-prop { color: var(--syntax-property); }
.tok-var { color: var(--syntax-variable); }
.tok-cm { color: var(--syntax-comment); font-style: italic; }
.tok-p { color: var(--syntax-punctuation); }

.agy-md-table { border-radius: 9px; border: 1px solid var(--border); overflow: hidden; background: var(--card); margin: 10px 0; }
table.md-table-el { width: 100%; border-collapse: collapse; font-size: 12.4px; }
table.md-table-el th, table.md-table-el td { padding: 7px 11px; text-align: left; border-bottom: 1px solid var(--border); }
table.md-table-el thead th { background: var(--secondary); font-weight: 600; }
table.md-table-el tbody tr:last-child td { border-bottom: 0; }

.markdown-alert {
  padding: 9px 13px; border-radius: 9px; border: 1px solid var(--border);
  margin: 10px 0; font-size: 12.5px; color: var(--secondary-foreground);
}
.markdown-alert-title { font-weight: 600; margin-bottom: 3px; font-size: 11.5px; letter-spacing: 0.02em; }

[data-testid="changed-files-card"] { margin-top: 4px; }
[data-testid="changed-files-card-header"] {
  display: flex; align-items: center; justify-content: space-between;
  padding: 9px 13px; border-radius: 10px; background: var(--card); border: 1px solid var(--border);
  font-size: 12.5px;
}
.diff-counts { display: inline-flex; align-items: center; gap: 6px; font-family: ${NATIVE_MONO_FALLBACK}; font-size: 12px; font-weight: 600; }
.diff-add { color: var(--success); }
.diff-del { color: var(--error); }

[data-testid="agent-input-box"] {
  position: absolute; left: 0; right: 236px; bottom: 0; z-index: 20;
  padding: 10px 28px 16px; pointer-events: none;
}
.composer-wrap { max-width: 720px; margin: 0 auto; pointer-events: auto; }
.surface-composer-card {
  border-radius: 14px; background: var(--card); border: 1px solid var(--card-border);
  padding: 10px 14px 9px; display: flex; flex-direction: column; gap: 8px;
}
.composer-input {
  width: 100%; border: 0; outline: none; resize: none; background: transparent;
  color: var(--foreground); font-family: inherit; font-size: 13.5px; min-height: 32px;
}
.composer-input::placeholder { color: var(--placeholder); }
.composer-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.composer-pills { display: flex; align-items: center; gap: 6px; }
.chip {
  height: 24px; padding: 0 9px; border-radius: 999px; background: var(--secondary);
  color: var(--secondary-foreground); font-size: 11.5px; font-weight: 500;
  display: inline-flex; align-items: center; gap: 5px;
}
.chip-dot { width: 6px; height: 6px; border-radius: 999px; background: var(--primary); }
.send-btn {
  width: 28px; height: 28px; border-radius: 999px; border: 0;
  background: var(--primary); color: var(--primary-foreground);
  display: inline-flex; align-items: center; justify-content: center; font-weight: 700; cursor: pointer;
}

/* Right Overview Panel */
[data-testid="overview-panel-host-sibling"] {
  width: 236px; flex-shrink: 0; height: 100%;
  background: var(--sidebar); border-left: 1px solid var(--border);
  padding: 12px 10px; display: flex; flex-direction: column; gap: 6px; position: relative; z-index: 18;
}
.ov-title { font-size: 11px; font-weight: 600; color: var(--muted-foreground); padding: 2px 8px 4px; text-transform: uppercase; letter-spacing: 0.04em; }
.ov-row {
  display: flex; align-items: center; gap: 8px; width: 100%;
  padding: 7px 9px; border: 0; border-radius: 8px;
  background: transparent; color: var(--secondary-foreground);
  font-family: inherit; font-size: 12.5px; text-align: left; cursor: pointer;
}
.ov-row:hover { background: var(--hover-wash); color: var(--foreground); }
.ov-count { margin-left: auto; font-size: 11px; color: var(--muted-foreground); font-variant-numeric: tabular-nums; }
[data-testid="bottom-terminal-panel"] {
  height: 118px; flex-shrink: 0; padding: 8px 16px;
  background: var(--sidebar); border-top: 1px solid var(--border);
  font-family: ${NATIVE_MONO_FALLBACK}; font-size: 11.5px; color: var(--secondary-foreground);
  display: flex; flex-direction: column; gap: 4px; position: relative; z-index: 16;
}
.term-head { font-family: ${NATIVE_SANS_FALLBACK}; font-size: 11px; font-weight: 600; color: var(--muted-foreground); display: flex; align-items: center; justify-content: space-between; }
.preview-overlay-menu {
  position: absolute; top: 48px; right: 252px; z-index: 60; width: 220px; padding: 6px;
  border-radius: 12px; display: flex; flex-direction: column; gap: 3px;
}
.preview-overlay-item {
  padding: 6px 9px; border-radius: 7px; font-size: 12px; color: var(--foreground);
  display: flex; align-items: center; justify-content: space-between;
}
.preview-overlay-item.is-active { background: var(--hover-wash); font-weight: 600; }
/* Realistic Antigravity slash-command typeahead popup baseline (intentionally native un-themed bg to verify override) */
.preview-slash-popup {
  position: absolute; left: 0; bottom: calc(100% + 8px); z-index: 65; width: 380px; padding: 6px;
  border-radius: 12px; background: #18181b; border: 1px solid #27272a; color: #f4f4f5;
  display: flex; flex-direction: column; gap: 2px;
}
.preview-slash-head {
  font-size: 10.5px; font-weight: 600; color: var(--muted-foreground); padding: 3px 9px 4px;
  letter-spacing: 0.03em;
}
.preview-slash-item {
  width: 100%; border: 0; background: transparent; padding: 6px 10px 6px 12px;
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  font-family: inherit; font-size: 12.5px; text-align: left; cursor: pointer;
}
.preview-slash-item-left { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.preview-slash-cmd { font-weight: 600; font-family: ${NATIVE_MONO_FALLBACK}; font-size: 12px; }
.preview-slash-desc { font-size: 11px; color: var(--muted-foreground); }
.preview-slash-kbd {
  font-family: ${NATIVE_MONO_FALLBACK}; font-size: 10px; padding: 2px 6px; border-radius: 5px;
}
</style>
</head>
<body data-agy-theme="${initialHostTheme}">
<div id="root">
  <header data-testid="title-menu-bar">
    <div class="title-left">
      <span class="title-logo">A</span>
      <div class="menu-strip">
        <span class="menu-item">Antigravity</span>
        <span class="menu-item">Workspace</span>
        <span class="menu-item">View</span>
        <span class="menu-item">Window</span>
      </div>
    </div>
    <div class="title-center">explore — AGY Pure Theme v4.2.0</div>
    <div class="win-controls">
      <span class="win-btn">&#8722;</span>
      <span class="win-btn">&#9633;</span>
      <span class="win-btn">&#10005;</span>
    </div>
  </header>

  <div data-testid="sidebar-split" class="agy-shell">
    <aside aria-label="Primary Sidebar">
      <div class="sb-top-icons">
        <span class="sb-top-left">Antigravity</span>
        <button type="button" class="tb-btn" data-testid="sidebar-search-button" title="Search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        </button>
      </div>

      <div data-testid="sidebar-navigation-items">
        <button type="button" class="sb-nav-btn new-chat-btn" data-testid="new-conversation-button">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
          <span>新建对话</span>
        </button>
        <button type="button" class="sb-nav-btn" data-testid="automations-button">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
          <span>自动化任务</span>
        </button>
        <div class="group relative flex w-full items-center">
          <a class="sb-nav-btn" data-testid="plugins-button" href="#plugins" style="text-decoration:none;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg>
            <span>Plugins · 插件</span>
          </a>
        </div>
      </div>

      <div class="sb-scroll">
        <div data-testid="pinned-section-header">置顶对话 · Pinned</div>
        <div data-testid="conversation-list-sidebar">
          <div data-testid="conversation-row-sidebar" data-selected="true">
            <span class="row-title">AGY Pure Theme v3.0 配色与图案工坊</span>
            <span class="row-time">刚刚</span>
          </div>
          <div data-testid="conversation-row-sidebar" data-running="true">
            <span class="row-title">实时视觉回归截图验证中…</span>
            <span data-testid="status-loading-spinner" class="run-dot"></span>
          </div>
        </div>

        <div class="sidebar-project-group">
          <div data-testid="project-header">
            <span class="proj-lead">
              <span data-testid="project-header-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg></span>
              <span>agy-pure-theme</span>
            </span>
            <span>+</span>
          </div>
          <div data-testid="conversation-list-sidebar">
            <div data-testid="conversation-row-sidebar"><span class="row-title">原版语义绿代码与字体层级修复</span><span class="row-time">12m</span></div>
            <div data-testid="conversation-row-sidebar"><span class="row-title">自定义取色与方案保存</span><span class="row-time">2h</span></div>
          </div>
        </div>

        <div class="sidebar-project-group">
          <div data-testid="project-header">
            <span class="proj-lead">
              <span data-testid="project-header-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg></span>
              <span>design-tokens-lab</span>
            </span>
            <span>+</span>
          </div>
          <div data-testid="conversation-list-sidebar">
            <div data-testid="conversation-row-sidebar"><span class="row-title">纯色层次与 WCAG 对比度基线</span><span class="row-time">昨天</span></div>
          </div>
        </div>

        <div class="sidebar-project-group">
          <div data-testid="project-header">
            <span class="proj-lead">
              <span data-testid="project-header-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg></span>
              <span>vector-patterns</span>
            </span>
            <span>+</span>
          </div>
          <div data-testid="conversation-list-sidebar">
            <div data-testid="conversation-row-sidebar"><span class="row-title">几何星轨与东方枝叶 SVG 纹饰</span><span class="row-time">3d</span></div>
          </div>
        </div>
      </div>

      <div class="sidebar-footer">
        <button type="button" class="sb-nav-btn" data-testid="settings-button" style="padding:5px 8px;">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>
          <span>设置 · Settings</span>
        </button>
      </div>
    </aside>

    <main data-testid="main-content-body">
      <div data-testid="pane-titlebar-toolbar">
        <div class="pane-breadcrumb">
          <span class="pane-crumb-root">agy-pure-theme</span>
          <span class="pane-crumb-sep">/</span>
          <span class="pane-crumb-cur">v4.2.0 双语 4-Tab 配色工坊 · 11 面板柔光玻璃 · 护眼阅读排版 · 语义绿代码</span>
          <span class="pane-badge">${config.preset}</span>
        </div>
        <div class="pane-toolbar-actions">
          <button type="button" class="tb-btn" data-testid="toggle-aux-sidebar" title="Terminal">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>
          </button>
          <button type="button" class="tb-btn" data-testid="titlebar-more-actions" title="More">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/></svg>
          </button>
          <button type="button" class="tb-btn" data-testid="toggle-overview-panel" title="Toggle Overview">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="15" y1="4" x2="15" y2="20"/></svg>
          </button>
        </div>
      </div>

      <div class="workspace-body-row">
        <section data-testid="conversation-view">
          <div class="thread-inner">
            <div data-testid="user-input-step">
              <div data-testid="user-message-bubble">
                去掉光学玻璃，保留原版绿字代码语义，给我更清爽的纯色主题、自定义配色、左侧边栏分色图标，再加上好看的图案组件！
              </div>
            </div>

            <div class="collapsible-stack">
              <button type="button" data-testid="thinking-collapsible-trigger">已思考 4s</button>
              <button type="button" data-testid="tool-group-collapsible">已更新 6 个核心模块</button>
              <button type="button" data-testid="worked-for-collapsible">已完成 17/17 自动化测试</button>
            </div>

            <div data-testid="planner-response-text">
              <h2>纯色主题引擎与原版语义绿代码重构</h2>
              <p>
                原版界面中的绿色文字主要对应 <code>--code-foreground</code>（行内代码，例如 <code>src/palettes.mjs</code>、<code>npm test</code>、<code>Alt+Shift+T</code>）、
                代码块字符串 <code>--syntax-string</code> 以及文件变更中的新增统计 <code>--success</code>。
                v3.4 彻底分离了用户对话气泡、行内代码色与普通 <a href="#docs">超链接文字</a>，让关键标识符一眼可扫读。
              </p>

              <blockquote>
                引用块采用左竖线编辑样式，与右上角浮起的用户对话气泡保持清晰的视觉区分。
              </blockquote>

              <hr />

              <h3>侧边栏多色分区与矢量图案组件</h3>
              <pre><code><span class="tok-cm">// 智能配色派生：仅修改主画布或强调色，自动计算 WCAG 安全对比度</span>
<span class="tok-kw">export function</span> <span class="tok-fn">resolveEffectiveTokens</span>(<span class="tok-var">preset</span>, <span class="tok-var">customColors</span>) <span class="tok-p">{</span>
  <span class="tok-kw">const</span> <span class="tok-var">codeGreen</span> <span class="tok-p">=</span> <span class="tok-var">customColors</span>.<span class="tok-prop">codeColor</span> <span class="tok-p">||</span> <span class="tok-str">'#137333'</span><span class="tok-p">;</span>
  <span class="tok-kw">return</span> <span class="tok-p">{</span> <span class="tok-prop">surface</span>: <span class="tok-str">'crisp-solid'</span>, <span class="tok-prop">codeForeground</span>: <span class="tok-var">codeGreen</span> <span class="tok-p">};</span>
<span class="tok-p">}</span></code></pre>

              <div class="markdown-alert markdown-alert-tip">
                <div class="markdown-alert-title">TIP · 自定义配色实时生效</div>
                点击顶部工具栏调色盘图标（或按 <code>Alt+Shift+T</code>），即可调整画布、侧边栏、强调色、卡片与行内代码色，并保存为个人方案。
              </div>

              <div class="agy-md-table">
                <table class="md-table-el">
                  <thead>
                    <tr>
                      <th>视觉维度</th>
                      <th>核心标识 / 变量</th>
                      <th>v3.0 升级说明</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr><td>行内代码</td><td><code>--code-foreground</code></td><td>还原原版语义翡翠绿/薄荷绿，支持自定义</td></tr>
                    <tr><td>侧边栏分区</td><td><code>sidebarAccents</code></td><td>新建/自动化/置顶/5色项目组/运行态分色图标</td></tr>
                    <tr><td>矢量图案组件</td><td><code>canvasPattern</code> + <code>decorPack</code></td><td>6种画布微纹 + 4套矢量角落与分割线装饰</td></tr>
                  </tbody>
                </table>
              </div>

              <div data-testid="changed-files-card">
                <div data-testid="changed-files-card-header">
                  <span>已变更 6 个文件 · <code>src/palettes.mjs</code> 等</span>
                  <span class="diff-counts"><span class="diff-add">+482</span><span class="diff-del">-310</span></span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <aside data-testid="overview-panel-host-sibling">
          <div data-testid="overview-panel">
            <div class="ov-title">Overview</div>
            <button type="button" class="ov-row" data-testid="overview-panel-row-review">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
              <span>Review</span>
              <span class="ov-count">6</span>
            </button>
            <button type="button" class="ov-row" data-testid="overview-panel-row-files">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              <span>Files</span>
              <span class="ov-count">10</span>
            </button>
            <button type="button" class="ov-row" data-testid="overview-panel-row-terminal">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>
              <span>Terminal</span>
              <span class="ov-count">1</span>
            </button>
            <button type="button" class="ov-row" data-testid="overview-panel-row-plugins">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>
              <span>Plugins</span>
              <span class="ov-count">v4.1</span>
            </button>
          </div>
        </aside>
      </div>

      ${showOverlay ? `
      <div class="agy-overlay preview-overlay-menu" role="menu">
        <div class="preview-overlay-item is-active"><span>Gemini 3.1 Pro</span><span>✓</span></div>
        <div class="preview-overlay-item"><span>Claude Sonnet 4.6</span><span></span></div>
        <div class="preview-overlay-item"><span>权限模式 · 自动批准</span><span></span></div>
        <div class="preview-overlay-item"><span>模型设置与配额</span><span>⌘,</span></div>
      </div>
      ` : ''}

      <div data-testid="agent-input-box" style="${showTerminal ? 'bottom: 118px;' : ''}">
        <div class="composer-wrap" style="position: relative;">
          ${showOverlay ? `
          <div class="preview-slash-popup" role="listbox" aria-label="Typeahead menu">
            <div class="preview-slash-head">指令 (/) · Typeahead menu</div>
            <button type="button" class="preview-slash-item" role="option" aria-selected="true" data-selected="true">
              <span class="preview-slash-item-left"><span class="preview-slash-cmd">/plan</span><span class="preview-slash-desc">进入分步规划模式，先审阅再执行</span></span>
              <kbd class="preview-slash-kbd">↵</kbd>
            </button>
            <button type="button" class="preview-slash-item" role="option" aria-selected="false">
              <span class="preview-slash-item-left"><span class="preview-slash-cmd">/compact</span><span class="preview-slash-desc">压缩历史上下文，释放窗口空间</span></span>
              <kbd class="preview-slash-kbd">/c</kbd>
            </button>
            <button type="button" class="preview-slash-item" role="option" aria-selected="false">
              <span class="preview-slash-item-left"><span class="preview-slash-cmd">/boost</span><span class="preview-slash-desc">深度思考与多视角严谨验证</span></span>
              <kbd class="preview-slash-kbd">/b</kbd>
            </button>
          </div>
          ` : ''}
          <div class="surface-composer-card">
            <textarea class="composer-input" rows="1" placeholder="输入任意问题，@ 引用文件，/ 触发指令…">${showOverlay ? '/' : ''}</textarea>
            <div class="composer-bar">
              <div class="composer-pills">
                <span class="chip"><span class="chip-dot"></span>Gemini 3.1 Pro</span>
                <span class="chip">Soft-Light Glass v4.2</span>
              </div>
              <button type="button" class="send-btn">&#8593;</button>
            </div>
          </div>
        </div>
      </div>
      ${showTerminal ? `
      <div data-testid="bottom-terminal-panel">
        <div class="term-head"><span>TERMINAL · powershell</span><span>11 panels · 0px blur</span></div>
        <div class="xterm"><div class="xterm-viewport">PS ~/agy-pure-theme&gt; npm test</div></div>
        <div style="color: var(--success);">✓ All tests passed · 11-panel soft-light glass · Bilingual ZH/EN Studio</div>
      </div>
      ` : ''}
    </main>
  </div>
</div>

<script>
// Static offline loopback stub for preview interactivity
window.__agyPureThemeCall = raw => {
  try {
    const req = JSON.parse(raw);
    window.__agyPureThemeResolve?.(req.id, { ok: true });
  } catch {}
};
${escapeScriptSafe(applyExpr)};
${escapeScriptSafe(drawerExpr)};
${openDrawer ? `
(() => {
  const trigger = document.querySelector('[data-agy-pure-theme-trigger]');
  if (trigger) trigger.click();
  const host = document.getElementById('agy-pure-theme-drawer-host');
  const tabBtn = host?.shadowRoot?.querySelector('.agy-tab-btn[data-tab=${JSON.stringify(activeTab)}]');
  if (tabBtn) tabBtn.click();
})();
` : ''}
${highlightPanel ? `document.documentElement.setAttribute('data-agy-highlight-panel', ${JSON.stringify(highlightPanel)});` : ''}
</script>
</body>
</html>
`;
}

function parsePreviewArgs(argv = process.argv.slice(2)) {
  const out = { outPath: DEFAULT_OUT, openDrawer: false, activeTab: 'themes', wallpaperDemo: false, showOverlay: false, showTerminal: false, highlightPanel: '', config: { preset: DEFAULT_PRESET_ID } };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out' && argv[i + 1]) out.outPath = resolve(argv[++i]);
    else if (a === '--preset' && argv[i + 1]) out.config.preset = argv[++i];
    else if (a === '--mode' && argv[i + 1]) out.config.themeMode = argv[++i];
    else if (a === '--lang' && argv[i + 1]) out.config.uiLanguage = argv[++i];
    else if (a === '--pattern' && argv[i + 1]) out.config.canvasPattern = argv[++i];
    else if (a === '--decor' && argv[i + 1]) out.config.decorPack = argv[++i];
    else if (a === '--wallpaper-demo') out.wallpaperDemo = true;
    else if (a === '--show-overlay') out.showOverlay = true;
    else if (a === '--show-terminal') out.showTerminal = true;
    else if (a === '--scrim' && argv[i + 1]) out.config.wallpaperScrim = Number(argv[++i]);
    else if (a === '--response-glass') out.config.glassResponseEnabled = true;
    else if (a === '--titlebar-opacity' && argv[i + 1]) out.config.glassTitlebarOpacity = Number(argv[++i]);
    else if (a === '--toolbar-opacity' && argv[i + 1]) out.config.glassToolbarOpacity = Number(argv[++i]);
    else if (a === '--sidebar-opacity' && argv[i + 1]) out.config.glassSidebarOpacity = Number(argv[++i]);
    else if (a === '--right-panel-opacity' && argv[i + 1]) out.config.glassRightPanelOpacity = Number(argv[++i]);
    else if (a === '--terminal-opacity' && argv[i + 1]) out.config.glassTerminalOpacity = Number(argv[++i]);
    else if (a === '--bubble-opacity' && argv[i + 1]) out.config.glassBubbleOpacity = Number(argv[++i]);
    else if (a === '--composer-opacity' && argv[i + 1]) out.config.glassComposerOpacity = Number(argv[++i]);
    else if (a === '--cards-opacity' && argv[i + 1]) out.config.glassCardsOpacity = Number(argv[++i]);
    else if (a === '--code-opacity' && argv[i + 1]) out.config.glassCodeOpacity = Number(argv[++i]);
    else if (a === '--overlay-opacity' && argv[i + 1]) out.config.glassOverlayOpacity = Number(argv[++i]);
    else if (a === '--drawer-opacity' && argv[i + 1]) out.config.glassDrawerOpacity = Number(argv[++i]);
    else if (a === '--all-glass-opacity' && argv[i + 1]) {
      const v = Number(argv[++i]);
      for (const k of GLASS_PANEL_OPACITY_KEYS) out.config[k] = v;
    } else if (a === '--panel-opacity' && argv[i + 1]) out.config.glassPanelOpacity = Number(argv[++i]);
    else if (a === '--glass-blur' && argv[i + 1]) out.config.glassBlur = Number(argv[++i]);
    else if (a === '--canvas' && argv[i + 1]) {
      out.config.customColors = { ...(out.config.customColors || {}), canvas: argv[++i] };
    } else if (a === '--sidebar' && argv[i + 1]) {
      out.config.customColors = { ...(out.config.customColors || {}), sidebar: argv[++i] };
    } else if (a === '--accent' && argv[i + 1]) {
      out.config.customColors = { ...(out.config.customColors || {}), accent: argv[++i] };
    } else if (a === '--surface' && argv[i + 1]) {
      out.config.customColors = { ...(out.config.customColors || {}), surface: argv[++i] };
    } else if (a === '--code-color' && argv[i + 1]) {
      out.config.customColors = { ...(out.config.customColors || {}), codeColor: argv[++i] };
    } else if (a === '--open') out.openDrawer = true;
    else if (a === '--tab' && argv[i + 1]) out.activeTab = argv[++i];
    else if (a === '--highlight' && argv[i + 1]) out.highlightPanel = argv[++i];
  }
  return out;
}

function isMainEntry() {
  if (!process.argv[1]) return false;
  try {
    const a = realpathSync(resolve(process.argv[1]));
    const b = realpathSync(fileURLToPath(import.meta.url));
    return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
  } catch {
    return false;
  }
}

if (isMainEntry()) {
  const opts = parsePreviewArgs();
  mkdirSync(dirname(opts.outPath), { recursive: true });
  const html = buildPreviewHtml(opts.config, {
    openDrawer: opts.openDrawer,
    activeTab: opts.activeTab,
    wallpaperDemo: opts.wallpaperDemo,
    showOverlay: opts.showOverlay,
    showTerminal: opts.showTerminal,
    highlightPanel: opts.highlightPanel,
  });
  writeFileSync(opts.outPath, html, 'utf8');
  console.log(`Generated v4.5.0 preview (${opts.config.preset}, lang=${opts.config.uiLanguage || 'zh'}) -> ${opts.outPath}`);
}
