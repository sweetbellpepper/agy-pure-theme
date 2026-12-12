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

  // Exercise the real Node theme bundler during static build to verify contract integrity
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
<html lang="zh-CN" class="dark theme-dark">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>AGY Pure Theme v2.0 — Offline Interactive Workbench</title>
<style id="antigravity-native-baseline">
/* Native Antigravity dark baseline (visible when Compare-Original / paused is toggled) */
:root, html, body {
  --background: #14151a;
  --foreground: #e5e7eb;
  --primary: #6366f1;
  --primary-foreground: #ffffff;
  --link: #818cf8;
  --error: #f87171;
  --warning: #fbbf24;
  --success: #4ade80;
  --secondary: rgba(255,255,255,0.06);
  --secondary-foreground: #cbd5e1;
  --muted: rgba(255,255,255,0.04);
  --muted-foreground: #94a3b8;
  --placeholder: #64748b;
  --sidebar: #101116;
  --sidebar-secondary: rgba(255,255,255,0.08);
  --sidebar-muted: rgba(255,255,255,0.05);
  --content: #14151a;
  --card: #1b1d24;
  --card-border: rgba(255,255,255,0.09);
  --card-edge: rgba(255,255,255,0.14);
  --border: rgba(255,255,255,0.08);
  --shell: #0e0f13;
  --shell-canvas: #0e0f13;
  --code-foreground: #e5e7eb;
  --syntax-comment: #6b7280;
  --syntax-punctuation: #9ca3af;
  --syntax-property: #f472b6;
  --syntax-string: #86efac;
  --syntax-keyword: #93c5fd;
  --syntax-function: #c4b5fd;
  --syntax-variable: #fde047;
  --syntax-default-fg: #e5e7eb;
  --editor-diff-inserted-line-background: rgba(34,197,94,0.14);
  --editor-diff-removed-line-background: rgba(248,113,113,0.14);
  font-family: ${NATIVE_SANS_FALLBACK};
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
  font-size: 13.5px;
  -webkit-font-smoothing: antialiased;
}

#root {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--shell);
}

.agy-shell {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--shell);
}

/* Title bar */
.shrink-0.flex.bg-sidebar {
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
  gap: 10px;
}

.title-logo {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  background: var(--primary);
  color: var(--primary-foreground);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
}

[data-testid="title-menu-bar"] {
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
  background: var(--sidebar-muted);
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
  opacity: 0.78;
}

.win-btn:hover { background: var(--sidebar-muted); opacity: 1; }
.win-btn.close:hover { background: #dc2626; color: #ffffff; opacity: 1; }

/* Main workspace split */
[data-testid="sidebar-split"] {
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
}

[data-testid="sidebar-split"] > div:first-child {
  width: 248px;
  flex-shrink: 0;
  height: 100%;
}

.bg-sidebar.h-full {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--sidebar);
  border-right: 1px solid var(--border);
  padding: 12px 10px;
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
  font-size: 11px;
  font-weight: 600;
  color: var(--muted-foreground);
  letter-spacing: 0.02em;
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
  padding: 7px 9px;
  border-radius: 8px;
  color: var(--secondary-foreground);
  font-size: 12.5px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

[data-testid="conversation-row-sidebar"][aria-current="page"] {
  background: var(--sidebar-secondary);
  color: var(--foreground);
  font-weight: 500;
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
  font-size: 11px;
  color: var(--muted-foreground);
  padding-inline: 6px;
}

/* Center + right aux inset shell */
.agy-inset-shell {
  flex: 1;
  min-width: 0;
  display: flex;
  height: 100%;
  background: var(--background);
}

.agy-sheet {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: var(--background);
}

[data-main-content-body] {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  position: relative;
  background: var(--background);
}

[data-testid="conversation-view"] {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 24px 28px 18px;
  background: var(--background);
}

.thread-inner {
  max-width: 740px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.user-row {
  display: flex;
  justify-content: flex-end;
}

[data-testid="user-message-bubble"] {
  max-width: 82%;
  padding: 10px 15px;
  border-radius: 14px;
  background: var(--card);
  border: 1px solid var(--border);
  color: var(--foreground);
  font-size: 13.5px;
  line-height: 1.55;
}

[data-testid="tool-group-collapsible"] {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--muted-foreground);
  cursor: pointer;
}

[data-testid="planner-response-text"] {
  color: var(--foreground);
  font-size: 13.8px;
  line-height: 1.68;
}

[data-testid="planner-response-text"] h2 {
  margin: 0 0 10px;
  font-size: 16.5px;
  font-weight: 600;
  letter-spacing: -0.015em;
}

[data-testid="planner-response-text"] p {
  margin: 0 0 12px;
}

[data-testid="planner-response-text"] code {
  font-family: ${NATIVE_MONO_FALLBACK};
  font-size: 12.2px;
}

[data-testid="planner-response-text"] pre {
  margin: 12px 0 14px;
  padding: 13px 15px;
  border-radius: 10px;
  background: var(--card);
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

table.md-table-el tbody tr:last-child td {
  border-bottom: 0;
}

[data-testid="planner-response-text"] blockquote {
  margin: 12px 0 14px;
  padding: 8px 14px;
  border-left: 3px solid var(--primary);
  color: var(--secondary-foreground);
  font-size: 13px;
}

/* Artifact & Step Plan cards */
.cards-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 6px;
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

/* Composer dock */
[data-testid="agent-input-box"] {
  padding: 10px 28px 18px;
  flex-shrink: 0;
}

.composer-wrap {
  max-width: 740px;
  margin: 0 auto;
}

.surface-composer-card {
  border-radius: 16px;
  background: var(--card);
  border: 1px solid var(--card-border);
  padding: 11px 13px 10px;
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

/* Right auxiliary panel */
[data-side-panel-body] {
  width: 274px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  border-left: 1px solid var(--border);
  background: var(--sidebar);
}

[data-side-panel-strip] {
  height: 38px;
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
  padding: 10px 11px;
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
  border-radius: 9px;
  border: 1px solid var(--border);
  overflow: hidden;
  font-family: ${NATIVE_MONO_FALLBACK};
  font-size: 11px;
  line-height: 1.6;
}

.diff-line { padding: 2px 9px; white-space: pre; overflow: hidden; text-overflow: ellipsis; }
.diff-line.add { background: var(--editor-diff-inserted-line-background); color: var(--foreground); }
.diff-line.del { background: var(--editor-diff-removed-line-background); color: var(--secondary-foreground); }
.diff-line.ctx { color: var(--muted-foreground); }
</style>
</head>
<body data-agy-theme="true">
<div id="root">
  <div class="agy-shell">
    <!-- Top Title Menu Bar -->
    <div class="shrink-0 flex bg-sidebar">
      <div class="title-left">
        <span class="title-logo">A</span>
        <div data-testid="title-menu-bar">
          <span class="menu-item">File</span>
          <span class="menu-item">Edit</span>
          <span class="menu-item">View</span>
          <span class="menu-item">Agent</span>
          <span class="menu-item">Help</span>
        </div>
      </div>
      <div class="title-center">agy-pure-theme — Antigravity Desktop Preview</div>
      <div class="win-controls" aria-hidden="true">
        <span class="win-btn">&#8211;</span>
        <span class="win-btn">&#9633;</span>
        <span class="win-btn close">&#10005;</span>
      </div>
    </div>

    <!-- Main Workspace Split -->
    <div data-testid="sidebar-split">
      <div>
        <aside class="bg-sidebar h-full">
          <div class="new-chat-btn bg-background">
            <span>+ New Conversation</span>
            <span class="row-time">Ctrl+N</span>
          </div>
          <div class="sidebar-group-label">WORKSPACE SESSIONS</div>
          <div data-testid="conversation-list-sidebar">
            <div data-testid="conversation-row-sidebar" aria-current="page" data-active="true">
              <span>AGY Pure Theme v2.0 视觉重构</span>
              <span class="row-time">刚刚</span>
            </div>
            <div data-testid="conversation-row-sidebar">
              <span>Shadow DOM 悬浮设置抽屉</span>
              <span class="row-time">14m</span>
            </div>
            <div data-testid="conversation-row-sidebar">
              <span>防 FOUC 注入与 system 监听</span>
              <span class="row-time">1h</span>
            </div>
            <div data-testid="conversation-row-sidebar">
              <span>Porcelain 调色板对比度校验</span>
              <span class="row-time">昨天</span>
            </div>
            <div data-testid="conversation-row-sidebar">
              <span>无损卸载与快捷方式备份</span>
              <span class="row-time">3天前</span>
            </div>
          </div>
          <div class="sidebar-footer">
            <span>Offline Static Workbench</span>
            <span>Alt+Shift+T</span>
          </div>
        </aside>
      </div>

      <div class="agy-inset-shell">
        <main class="agy-sheet" data-sheet-inset="true">
          <div data-main-content-body="true">
            <div data-testid="conversation-view">
              <div class="thread-inner">
                <div class="user-row">
                  <div data-testid="user-message-bubble" class="agy-user-bubble">
                    请展示 AGY Pure Theme v2.0 的建筑级克制视觉系统：确认 6 套独立主题的画布层次、排版行距、语法高亮与悬浮输入 Dock 均清晰耐看。
                  </div>
                </div>

                <div data-testid="tool-group-collapsible">
                  <span>&#9656;</span>
                  <span>Compiled 6 architectural palettes · Verified zero-box prose &amp; Shadow DOM isolation</span>
                </div>

                <article data-testid="planner-response-text">
                  <h2>建筑级克制视觉系统 · v2.0</h2>
                  <p>
                    新一代主题引擎默认以 <code>porcelain-daylight</code>（瓷白晨光）作为旗舰外观，采用 5 级灰阶海拔、<code>1px</code> 极细矿石/镜面描边与双层接触影+环境影。正文段落默认直接呼吸在画布上，避免给每段 AI 回复套上厚重磨砂框；当用户开启自定义壁纸并需要额外对比度时，再通过 <code>readingBackdrop</code> 提供无框柔和衬底。
                  </p>

                  <pre><code><span class="tok-cm">// Architectural elevation &amp; concentric radius calculation</span>
<span class="tok-kw">export function</span> <span class="tok-fn">resolveSurfaceElevation</span><span class="tok-p">(</span><span class="tok-var">preset</span><span class="tok-p">,</span> <span class="tok-var">surface</span> <span class="tok-p">=</span> <span class="tok-str">'ceramic'</span><span class="tok-p">) {</span>
  <span class="tok-kw">const</span> <span class="tok-var">blur</span> <span class="tok-p">=</span> <span class="tok-var">surface</span> <span class="tok-p">===</span> <span class="tok-str">'ceramic'</span> <span class="tok-p">?</span> <span class="tok-var">0</span> <span class="tok-p">:</span> <span class="tok-var">preset</span><span class="tok-p">.</span><span class="tok-prop">glassBlur</span><span class="tok-p">;</span>
  <span class="tok-kw">return</span> <span class="tok-p">{</span> <span class="tok-prop">backdropBlur</span><span class="tok-p">:</span> <span class="tok-var">blur</span><span class="tok-p">,</span> <span class="tok-prop">composerRadius</span><span class="tok-p">:</span> <span class="tok-var">preset</span><span class="tok-p">.</span><span class="tok-prop">cornerRadius</span> <span class="tok-p">+</span> <span class="tok-var">4</span> <span class="tok-p">};</span>
<span class="tok-p">}</span></code></pre>

                  <div class="md-table-host">
                    <div class="md-table-scroll">
                      <div class="agy-md-table">
                        <table class="md-table-el">
                          <thead>
                            <tr>
                              <th>预设主题</th>
                              <th>明暗</th>
                              <th>默认材质</th>
                              <th>主画布色值</th>
                              <th>气质定位</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr><td>瓷白晨光 · Porcelain Daylight</td><td>浅色</td><td>陶瓷</td><td><code>#FAF9F6</code></td><td>旗舰暖白，清晰通透</td></tr>
                            <tr><td>北欧冰雾 · Nordic Frost</td><td>浅色</td><td>玻璃</td><td><code>#F2F6FB</code></td><td>冷银微光，轻盈磨砂</td></tr>
                            <tr><td>京都和纸 · Kyoto Paper</td><td>浅色</td><td>陶瓷</td><td><code>#F5F1E8</code></td><td>低蓝光宣纸，长读护眼</td></tr>
                            <tr><td>黑曜陶瓷 · Obsidian Ceramic</td><td>深色</td><td>陶瓷</td><td><code>#0B0B0E</code></td><td>零蓝偏炭黑，受光高光</td></tr>
                            <tr><td>静谧深岚 · Midnight Mist</td><td>深色</td><td>玻璃</td><td><code>#090D16</code></td><td>深靛夜幕，静谧专注</td></tr>
                            <tr><td>森雾暮霭 · Sage Dusk</td><td>深色</td><td>柔雾</td><td><code>#0F1412</code></td><td>鼠尾草暗灰绿，舒缓护眼</td></tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  <blockquote>
                    好的工作台界面应当退居内容之后：点击右上角微图标或按下 <code>Alt+Shift+T</code>，即可实时切换 6 套原创预设、调节材质/圆角/行距，或一键开启「原版对比」。
                  </blockquote>

                  <div class="cards-grid">
                    <div class="artifact-card">
                      <span class="card-kicker">Artifact · Design Tokens</span>
                      <span class="card-title">palettes.mjs &amp; theme-css.mjs</span>
                      <span class="card-desc">6 套独立色板 + system 浅深自动配对 + 细圆角滚动条与防 FOUC 挂载。</span>
                    </div>
                    <div data-testid="step-plan">
                      <span class="card-kicker">Verification Checklist</span>
                      <div class="plan-step"><span class="plan-dot"></span><span>Shadow DOM 双向隔离 &amp; Trusted Types 安全</span></div>
                      <div class="plan-step"><span class="plan-dot"></span><span>零本地 HTTP 服务器、零外链字体与遥测</span></div>
                      <div class="plan-step"><span class="plan-dot"></span><span>原版对比模式无损还原原生界面</span></div>
                    </div>
                  </div>
                </article>
              </div>
            </div>

            <!-- Floating Composer Dock -->
            <div data-testid="agent-input-box">
              <div class="composer-wrap">
                <div class="surface-composer">
                  <div class="surface-composer-card">
                    <textarea class="composer-input" rows="2" placeholder="输入指令，按 Alt+Shift+T 呼出外观设置抽屉实时调色..."></textarea>
                    <div class="composer-bar">
                      <div class="composer-pills">
                        <span class="chip"><span class="chip-dot"></span><span id="preview-active-label">瓷白晨光</span></span>
                        <span class="chip" id="preview-surface-label">陶瓷 · 12px</span>
                      </div>
                      <button type="button" class="send-btn">Send &#8629;</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <!-- Right Auxiliary Panel -->
        <aside data-side-panel-body="true">
          <div data-side-panel-strip="true">
            <span>Changed Files</span>
            <span class="row-time">5 files</span>
          </div>
          <div class="aux-content">
            <div data-testid="changed-files-card">
              <div>
                <div class="file-row"><span>src/palettes.mjs</span><span><span class="file-stat-add">+485</span></span></div>
                <div class="file-row"><span>src/theme-css.mjs</span><span><span class="file-stat-add">+420</span><span class="file-stat-del">-954</span></span></div>
                <div class="file-row"><span>src/drawer-ui.mjs</span><span><span class="file-stat-add">+610</span></span></div>
                <div class="file-row"><span>assets/logo.svg</span><span><span class="file-stat-add">+28</span><span class="file-stat-del">-17</span></span></div>
                <div class="file-row"><span>tools/build-preview.mjs</span><span><span class="file-stat-add">+490</span></span></div>
              </div>
            </div>

            <div class="diff-preview">
              <div class="diff-line ctx">@@ src/palettes.mjs @@</div>
              <div class="diff-line del">- preset: 'liquid-light'</div>
              <div class="diff-line add">+ preset: 'porcelain-daylight'</div>
              <div class="diff-line add">+ readingBackdrop: false</div>
              <div class="diff-line add">+ surface: 'ceramic'</div>
              <div class="diff-line ctx">  cornerRadius: 12</div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</div>

<script>
(() => {
  const DATA = ${escapeScriptJson(runtimeData)};
  const PRESETS = DATA.presets;
  const AMBIENT = DATA.ambientUris;

  const clamp = (v, min, max, fb) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fb;
  };
  const sanitizeFont = raw => String(raw || '').replace(/[\\r\\n\\t;{}<>\\\\/*\`"']/g, ' ').replace(/\\s+/g, ' ').trim().slice(0, 120);
  const sanitizeCustomCss = raw => String(raw || '')
    .replace(/@import\\b[\\s\\S]*?(?:;|\\r?\\n|$)/gi, '/* stripped */\\n')
    .replace(/url\\s*\\(\\s*(?:['"]\\s*(?:https?:)?\\/\\/[^'"]*['"]|(?:https?:)?\\/\\/[^)]*)\\s*\\)/gi, 'none');

  const resolveEffectivePreset = (presetId, dark) => {
    const base = PRESETS[presetId] || PRESETS[DATA.defaultPresetId];
    if ((base.themeMode === 'dark') === Boolean(dark)) return base;
    return PRESETS[base.counterpart] || (dark ? PRESETS['obsidian-ceramic'] : PRESETS['porcelain-daylight']);
  };

  const pickSurface = (surface, c, m, g) => (surface === 'glass' ? g : surface === 'mist' ? m : c);

  function compileVariantCss(cfg, dark, customCss, hasWp) {
    const preset = resolveEffectivePreset(cfg.preset, dark);
    const t = preset.tokens;
    const s = t.syntax;
    const e = t.editor;
    const ch = t.charts;
    const surface = ['ceramic', 'mist', 'glass'].includes(cfg.surface) ? cfg.surface : preset.surface;
    const rawBlur = clamp(cfg.glassBlur, 0, 28, preset.glassBlur);
    const blurPx = surface === 'ceramic' ? 0 : surface === 'mist' ? Math.max(4, Math.min(18, Math.round(rawBlur || 10))) : Math.max(8, Math.min(28, Math.round(rawBlur || 16)));
    const satPct = surface === 'glass' ? 136 : surface === 'mist' ? 114 : 100;
    const rCard = Math.round(clamp(cfg.cornerRadius, 6, 20, preset.cornerRadius));
    const rComposer = rCard + 4;
    const rBubble = rCard + 2;
    const rControl = Math.max(6, Math.round(rCard * 0.68));
    const rCode = Math.max(8, rCard - 2);
    const lh = Number(clamp(cfg.proseLineHeight, 1.45, 1.85, preset.proseLineHeight).toFixed(2));
    const readingBackdrop = Boolean(cfg.readingBackdrop);

    const titleBg = pickSurface(surface, t.titleBgCeramic, t.titleBgMist, t.titleBgGlass);
    const sidebarBg = pickSurface(surface, t.sidebarBgCeramic, t.sidebarBgMist, t.sidebarBgGlass);
    const composerBg = pickSurface(surface, t.composerBgCeramic, t.composerBgMist, t.composerBgGlass);
    const bubbleBg = pickSurface(surface, t.bubbleBgCeramic, t.bubbleBgMist, t.bubbleBgGlass);
    const cardBg = pickSurface(surface, t.cardBgCeramic, t.cardBgMist, t.cardBgGlass);
    const auxBg = pickSurface(surface, t.auxBgCeramic, t.auxBgMist, t.auxBgGlass);

    const chromeBlur = surface !== 'ceramic' && blurPx > 0 ? 'backdrop-filter: blur(' + blurPx + 'px) saturate(' + satPct + '%) !important;' : 'backdrop-filter: none !important;';
    const barBlur = surface !== 'ceramic' && blurPx > 0 ? 'backdrop-filter: blur(' + Math.max(6, Math.round(blurPx * 0.85)) + 'px) saturate(' + satPct + '%) !important;' : 'backdrop-filter: none !important;';
    const spec = 'inset 0 1px 0 ' + t.specularTop;

    const cleanUi = sanitizeFont(cfg.uiFont);
    const cleanMono = sanitizeFont(cfg.monoFont);
    const uiStack = cleanUi ? '"' + cleanUi + '", ' + DATA.nativeSans : '';
    const monoStack = cleanMono ? '"' + cleanMono + '", ' + DATA.nativeMono : '';

    return [
      ':root, html, body {',
      '  color-scheme: ' + (dark ? 'dark' : 'light') + ' !important;',
      '  --background: ' + t.canvas + ' !important;',
      '  --foreground: ' + t.foreground + ' !important;',
      '  --primary: ' + t.primary + ' !important;',
      '  --primary-foreground: ' + t.primaryForeground + ' !important;',
      '  --link: ' + t.link + ' !important;',
      '  --error: ' + t.error + ' !important;',
      '  --warning: ' + t.warning + ' !important;',
      '  --success: ' + t.success + ' !important;',
      '  --secondary: ' + t.secondary + ' !important;',
      '  --secondary-foreground: ' + t.secondaryForeground + ' !important;',
      '  --muted: ' + t.muted + ' !important;',
      '  --muted-foreground: ' + t.mutedForeground + ' !important;',
      '  --placeholder: ' + t.placeholder + ' !important;',
      '  --sidebar: ' + t.sidebar + ' !important;',
      '  --sidebar-secondary: ' + t.sidebarSecondary + ' !important;',
      '  --sidebar-muted: ' + t.sidebarMuted + ' !important;',
      '  --content: ' + (hasWp ? 'transparent' : t.canvas) + ' !important;',
      '  --card: ' + t.surface + ' !important;',
      '  --card-border: ' + t.borderSubtle + ' !important;',
      '  --card-edge: ' + t.borderStrong + ' !important;',
      '  --border: ' + t.borderHairline + ' !important;',
      '  --shell: ' + (hasWp ? 'transparent' : t.shell) + ' !important;',
      '  --shell-canvas: ' + (hasWp ? 'transparent' : t.shell) + ' !important;',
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
      hasWp ? [
        'html, body { background-color: transparent !important; }',
        '#root { position: relative !important; z-index: 1 !important; }',
        '#root, .agy-shell, .agy-inset-shell, .agy-sheet, [data-main-content-body], [data-testid="conversation-view"], [data-testid="conversation-list-sidebar"] { background: transparent !important; background-color: transparent !important; }',
        '[data-side-panel-body] { background: ' + auxBg + ' !important; ' + barBlur + ' border-color: ' + t.borderHairline + ' !important; }',
      ].join('\\n') : '[data-side-panel-body] { background: ' + auxBg + ' !important; ' + barBlur + ' border-color: ' + t.borderHairline + ' !important; }',
      '.shrink-0.flex.bg-sidebar { position: relative !important; z-index: 90 !important; background: ' + titleBg + ' !important; ' + barBlur + ' border-bottom: 1px solid ' + t.borderHairline + ' !important; }',
      '[data-testid="sidebar-split"] > div:first-child .bg-sidebar.h-full { background: ' + sidebarBg + ' !important; ' + chromeBlur + ' border-right: 1px solid ' + t.borderHairline + ' !important; }',
      '[data-testid="sidebar-split"] > div:first-child .bg-background { background: ' + cardBg + ' !important; border: 1px solid ' + t.borderHairline + ' !important; border-radius: ' + rControl + 'px !important; box-shadow: ' + spec + ', ' + t.shadowResting + ' !important; }',
      '[data-testid="conversation-row-sidebar"] { border-radius: ' + rControl + 'px !important; }',
      '[data-testid="conversation-row-sidebar"][aria-current="page"] { background: ' + t.primarySoft + ' !important; color: ' + t.foreground + ' !important; box-shadow: inset 0 0 0 1px ' + t.borderHairline + ' !important; }',
      '.surface-composer-card { background: ' + composerBg + ' !important; ' + chromeBlur + ' border: 1px solid ' + t.borderSubtle + ' !important; border-radius: ' + rComposer + 'px !important; box-shadow: ' + spec + ', ' + t.shadowComposer + ' !important; }',
      '.surface-composer-card:focus-within { border-color: ' + t.primary + ' !important; box-shadow: ' + spec + ', 0 0 0 2px ' + t.primaryRing + ', ' + t.shadowComposerFocus + ' !important; }',
      '[data-testid="user-message-bubble"] { background: ' + bubbleBg + ' !important; border: 1px solid ' + t.borderHairline + ' !important; border-radius: ' + rBubble + 'px !important; box-shadow: ' + spec + ' !important; }',
      '.artifact-card, [data-testid="step-plan"], [data-testid="changed-files-card"] > div { background: ' + cardBg + ' !important; border: 1px solid ' + t.borderHairline + ' !important; border-radius: ' + rCard + 'px !important; box-shadow: ' + spec + ', ' + t.shadowResting + ' !important; }',
      (readingBackdrop && hasWp) ? '[data-testid="planner-response-text"] { background: ' + t.readingVeilBg + ' !important; border: none !important; border-radius: ' + rCard + 'px !important; padding: 14px 18px !important; }' : '',
      '[data-testid="planner-response-text"], [data-testid="planner-response-text"] p { line-height: ' + lh + ' !important; }',
      '[data-testid="planner-response-text"] pre { background: ' + t.codeBg + ' !important; border: 1px solid ' + t.codeBorder + ' !important; border-radius: ' + rCode + 'px !important; }',
      '[data-testid="planner-response-text"] :not(pre) > code { background: ' + t.codeInlineBg + ' !important; border: 1px solid ' + t.borderHairline + ' !important; border-radius: 5px !important; padding: 1px 5px !important; }',
      '[data-testid="planner-response-text"] .agy-md-table { background: ' + t.tableBg + ' !important; border: 1px solid ' + t.tableBorder + ' !important; border-radius: ' + rCode + 'px !important; }',
      '[data-testid="planner-response-text"] table.md-table-el thead th { background: ' + t.tableHeaderBg + ' !important; color: ' + t.foreground + ' !important; }',
      '[data-testid="planner-response-text"] blockquote { background: ' + t.blockquoteBg + ' !important; border-left: 3px solid ' + t.blockquoteBorder + ' !important; border-radius: 0 ' + rCode + 'px ' + rCode + 'px 0 !important; }',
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

  // Apply URL query parameters for automated screenshots / quick inspection
  const params = new URLSearchParams(window.location.search);
  const qPreset = params.get('preset');
  if (qPreset && PRESETS[qPreset]) config = presetDefaults(qPreset);
  const qMode = params.get('mode');
  if (qMode && ['light', 'dark', 'system'].includes(qMode)) config.themeMode = qMode;
  const qSurface = params.get('surface');
  if (qSurface && ['ceramic', 'mist', 'glass'].includes(qSurface)) config.surface = qSurface;
  const qWp = params.get('wallpaper');
  if (qWp && ['none', 'ambient', 'custom'].includes(qWp)) config.wallpaper = qWp;
  if (params.get('readingBackdrop') === '1') config.readingBackdrop = true;
  if (params.get('paused') === '1') config.paused = true;

  const mq = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function applyPreview() {
    const root = document.documentElement;
    const surfaceLabels = { ceramic: '陶瓷', mist: '柔雾', glass: '玻璃' };
    const activePreset = PRESETS[config.preset] || PRESETS[DATA.defaultPresetId];
    const chipPreset = document.getElementById('preview-active-label');
    const chipSurface = document.getElementById('preview-surface-label');
    if (chipPreset) chipPreset.textContent = config.paused ? '原生原版对比中' : activePreset.label;
    if (chipSurface) chipSurface.textContent = (surfaceLabels[config.surface] || config.surface) + ' · ' + config.cornerRadius + 'px';

    if (config.paused) {
      document.getElementById(DATA.styleId)?.remove();
      document.getElementById(DATA.wallpaperId)?.remove();
      root.classList.add('dark', 'theme-dark');
      root.classList.remove('theme-light');
      root.removeAttribute('data-agy-pure-theme');
      root.setAttribute('data-agy-pure-theme-paused', 'true');
      window.__agyPureThemeOnToneChange?.(true, true);
      return;
    }

    const dark = config.themeMode === 'dark' ? true : config.themeMode === 'light' ? false : Boolean(mq?.matches);
    const effPreset = resolveEffectivePreset(config.preset, dark);
    let wpUri = '';
    if (config.wallpaper === 'ambient') {
      wpUri = AMBIENT[effPreset.id + ':' + (dark ? 'dark' : 'light')] || '';
    } else if (config.wallpaper === 'custom' && config.wallpaperPath) {
      wpUri = uploadedWallpapers.get(config.wallpaperPath) || '';
    }
    const hasWp = Boolean(wpUri);

    let styleEl = document.getElementById(DATA.styleId);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = DATA.styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = compileVariantCss(config, dark, customCss, hasWp);

    root.classList.toggle('dark', dark);
    root.classList.toggle('theme-dark', dark);
    root.classList.toggle('theme-light', !dark);
    root.setAttribute('data-agy-pure-theme', dark ? 'dark' : 'light');
    root.removeAttribute('data-agy-pure-theme-paused');

    const existingWp = document.getElementById(DATA.wallpaperId);
    if (hasWp) {
      const wp = existingWp || document.createElement('div');
      wp.id = DATA.wallpaperId;
      wp.style.cssText = 'position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:' + effPreset.tokens.wallpaperBase + ';';
      const img = document.createElement('div');
      const blur = Number(config.wallpaperBlur || 0);
      img.style.cssText = 'position:absolute;inset:0;background-image:url("' + wpUri + '");background-size:cover;background-position:center;opacity:' + config.wallpaperOpacity + ';transform:translateZ(0)' + (blur > 0 ? ' scale(1.06);filter:blur(' + blur + 'px);' : ';');
      const veil = document.createElement('div');
      const sc = Number(config.wallpaperScrim || 0);
      const rgb = effPreset.tokens.wallpaperVeilRgb;
      veil.style.cssText = 'position:absolute;inset:0;background:linear-gradient(180deg, rgba(' + rgb + ',' + (sc * 0.86).toFixed(3) + ') 0%, rgba(' + rgb + ',' + sc.toFixed(3) + ') 60%, rgba(' + rgb + ',' + Math.min(0.92, sc + 0.08).toFixed(3) + ') 100%);';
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

  // Mount the real Shadow DOM Settings Drawer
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
