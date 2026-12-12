import { getPresetCatalog } from './palettes.mjs';

export const DRAWER_HOST_ID = 'agy-pure-theme-drawer-host';

const DRAWER_CSS = `
:host {
  all: initial;
  position: fixed;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
  z-index: 2147483000;
  pointer-events: none;
  font-family: "Segoe UI Variable", "Segoe UI", "PingFang SC", "Microsoft YaHei", system-ui, -apple-system, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.agy-root {
  --d-bg: rgba(252, 251, 248, 0.94);
  --d-bg-subtle: rgba(24, 24, 27, 0.04);
  --d-track: rgba(24, 24, 27, 0.065);
  --d-pill: #ffffff;
  --d-pill-shadow: 0 1px 2px rgba(24, 24, 27, 0.08), 0 0 0 0.5px rgba(24, 24, 27, 0.06);
  --d-border: rgba(24, 24, 27, 0.10);
  --d-divider: rgba(24, 24, 27, 0.075);
  --d-specular: rgba(255, 255, 255, 0.92);
  --d-ink: #18181b;
  --d-ink-2: #52525b;
  --d-ink-3: #71717a;
  --d-hover: rgba(24, 24, 27, 0.06);
  --d-input-bg: rgba(255, 255, 255, 0.84);
  --d-shadow: 0 2px 6px rgba(24, 24, 27, 0.06), 0 18px 46px rgba(24, 24, 27, 0.14);
  --d-accent: #2563eb;
  --d-accent-soft: rgba(37, 99, 235, 0.11);
  --d-warn: #d97706;
  --d-warn-soft: rgba(217, 119, 6, 0.13);
  --d-danger: #dc2626;
  --d-trigger-ink: #27272a;
  --d-trigger-hover: rgba(24, 24, 27, 0.08);
  --d-thumb: #ffffff;
  --d-thumb-ring: rgba(24, 24, 27, 0.18);
  --d-scroll: rgba(24, 24, 27, 0.18);
  color: var(--d-ink);
  font-size: 12px;
  line-height: 1.45;
}

.agy-root[data-tone="dark"] {
  --d-bg: rgba(18, 19, 24, 0.93);
  --d-bg-subtle: rgba(255, 255, 255, 0.045);
  --d-track: rgba(255, 255, 255, 0.07);
  --d-pill: rgba(255, 255, 255, 0.14);
  --d-pill-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.10), 0 1px 3px rgba(0, 0, 0, 0.32);
  --d-border: rgba(255, 255, 255, 0.10);
  --d-divider: rgba(255, 255, 255, 0.075);
  --d-specular: rgba(255, 255, 255, 0.09);
  --d-ink: #f1f1f4;
  --d-ink-2: #b4b4c0;
  --d-ink-3: #848494;
  --d-hover: rgba(255, 255, 255, 0.075);
  --d-input-bg: rgba(255, 255, 255, 0.055);
  --d-shadow: 0 4px 12px rgba(0, 0, 0, 0.42), 0 22px 54px rgba(0, 0, 0, 0.56);
  --d-accent: #6093f5;
  --d-accent-soft: rgba(96, 147, 245, 0.16);
  --d-warn: #f5b841;
  --d-warn-soft: rgba(245, 184, 65, 0.16);
  --d-danger: #f87171;
  --d-trigger-ink: #e4e4ea;
  --d-trigger-hover: rgba(255, 255, 255, 0.10);
  --d-thumb: #f4f4f7;
  --d-thumb-ring: rgba(0, 0, 0, 0.42);
  --d-scroll: rgba(255, 255, 255, 0.18);
}

*, *::before, *::after {
  box-sizing: border-box;
}

/* Minimal top-right titlebar trigger */
.agy-trigger {
  position: fixed;
  top: 4px;
  right: 152px;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--d-trigger-ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0.6;
  pointer-events: auto;
  -webkit-app-region: no-drag;
  transition: opacity 160ms ease, background-color 160ms ease, transform 160ms ease;
}

.agy-trigger:hover,
.agy-trigger:focus-visible,
.agy-trigger[aria-expanded="true"] {
  opacity: 1;
  background: var(--d-trigger-hover);
  outline: none;
}

.agy-trigger:active {
  transform: scale(0.95);
}

.agy-trigger[data-hidden="true"] {
  display: none;
}

.agy-trigger-dot {
  position: absolute;
  top: 3px;
  right: 3px;
  width: 5px;
  height: 5px;
  border-radius: 999px;
  background: var(--d-warn);
  display: none;
}

.agy-trigger[data-paused="true"] .agy-trigger-dot {
  display: block;
}

/* Floating Drawer Panel */
.agy-panel {
  position: fixed;
  top: 38px;
  right: 16px;
  width: 336px;
  max-height: calc(100vh - 54px);
  display: flex;
  flex-direction: column;
  border-radius: 14px;
  background: var(--d-bg);
  backdrop-filter: blur(22px) saturate(140%);
  border: 1px solid var(--d-border);
  box-shadow: inset 0 1px 0 var(--d-specular), var(--d-shadow);
  color: var(--d-ink);
  pointer-events: none;
  -webkit-app-region: no-drag;
  opacity: 0;
  transform: translateY(-6px) scale(0.985);
  visibility: hidden;
  transition: opacity 180ms cubic-bezier(0.22, 1, 0.36, 1),
              transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
              visibility 180ms linear;
  overflow: hidden;
}

.agy-panel[data-open="true"] {
  opacity: 1;
  transform: translateY(0) scale(1);
  visibility: visible;
  pointer-events: auto;
}

@media (prefers-reduced-motion: reduce) {
  .agy-panel,
  .agy-trigger,
  .agy-swatch-card,
  .agy-seg-btn,
  .agy-switch-knob {
    transition: none !important;
  }
}

/* Header */
.agy-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 11px 14px;
  border-bottom: 1px solid var(--d-divider);
  flex-shrink: 0;
}

.agy-brand {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.agy-brand-title {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: -0.015em;
  color: var(--d-ink);
  white-space: nowrap;
}

.agy-header-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.agy-compare-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid var(--d-divider);
  background: transparent;
  color: var(--d-ink-2);
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
}

.agy-compare-btn:hover {
  background: var(--d-hover);
  color: var(--d-ink);
}

.agy-compare-btn[aria-pressed="true"] {
  background: var(--d-warn-soft);
  border-color: var(--d-warn);
  color: var(--d-warn);
}

.agy-icon-btn {
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--d-ink-3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 150ms ease, color 150ms ease;
}

.agy-icon-btn:hover {
  background: var(--d-hover);
  color: var(--d-ink);
}

/* Scrollable body */
.agy-body {
  overflow-y: auto;
  overflow-x: hidden;
  flex: 1 1 auto;
  scrollbar-width: thin;
  scrollbar-color: var(--d-scroll) transparent;
}

.agy-body::-webkit-scrollbar {
  width: 5px;
}

.agy-body::-webkit-scrollbar-track {
  background: transparent;
}

.agy-body::-webkit-scrollbar-thumb {
  background: var(--d-scroll);
  border-radius: 999px;
}

.agy-section {
  padding: 12px 14px;
  border-bottom: 1px solid var(--d-divider);
}

.agy-section:last-child {
  border-bottom: 0;
}

.agy-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 9px;
}

.agy-section-title {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--d-ink-3);
}

/* 2x3 Theme Gallery */
.agy-gallery {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.agy-swatch-card {
  display: flex;
  flex-direction: column;
  padding: 5px;
  border-radius: 10px;
  border: 1px solid var(--d-divider);
  background: var(--d-bg-subtle);
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  color: var(--d-ink);
  transition: border-color 160ms ease, background-color 160ms ease, box-shadow 160ms ease, transform 140ms ease;
}

.agy-swatch-card:hover {
  border-color: var(--d-border);
  background: var(--d-hover);
}

.agy-swatch-card:active {
  transform: scale(0.985);
}

.agy-swatch-card[aria-pressed="true"] {
  border-color: var(--d-accent);
  box-shadow: 0 0 0 1px var(--d-accent);
  background: var(--d-accent-soft);
}

.agy-mini-win {
  position: relative;
  width: 100%;
  height: 44px;
  border-radius: 6px;
  overflow: hidden;
  display: flex;
  border: 1px solid rgba(127, 127, 127, 0.16);
}

.agy-mini-rail {
  width: 28%;
  height: 100%;
  padding: 6px 5px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  border-right: 1px solid rgba(127, 127, 127, 0.14);
}

.agy-mini-bar {
  height: 3px;
  border-radius: 2px;
  opacity: 0.24;
}

.agy-mini-bar.active {
  opacity: 0.72;
}

.agy-mini-canvas {
  flex: 1;
  padding: 6px 7px 5px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.agy-mini-lines {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.agy-mini-line {
  height: 3px;
  border-radius: 2px;
  opacity: 0.24;
}

.agy-mini-composer {
  height: 11px;
  border-radius: 4px;
  padding: 0 4px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 1px solid rgba(127, 127, 127, 0.15);
}

.agy-mini-dot {
  width: 5px;
  height: 5px;
  border-radius: 999px;
  flex-shrink: 0;
}

.agy-swatch-meta {
  padding: 5px 2px 1px;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.agy-swatch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}

.agy-swatch-label {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--d-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.agy-swatch-tag {
  font-size: 9.5px;
  color: var(--d-ink-3);
  flex-shrink: 0;
}

.agy-swatch-sub {
  font-size: 10px;
  color: var(--d-ink-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Connected Segmented Controls */
.agy-control-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.agy-control-row + .agy-control-row {
  margin-top: 9px;
}

.agy-control-label {
  font-size: 12px;
  font-weight: 500;
  color: var(--d-ink-2);
  white-space: nowrap;
}

.agy-seg {
  display: inline-grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  padding: 2px;
  border-radius: 8px;
  background: var(--d-track);
  min-width: 196px;
}

.agy-seg.full {
  width: 100%;
  min-width: 0;
}

.agy-seg-btn {
  height: 24px;
  padding: 0 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--d-ink-2);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 150ms ease, color 150ms ease, box-shadow 150ms ease;
}

.agy-seg-btn:hover {
  color: var(--d-ink);
}

.agy-seg-btn[aria-pressed="true"] {
  background: var(--d-pill);
  color: var(--d-ink);
  box-shadow: var(--d-pill-shadow);
}

/* Sliders */
.agy-slider-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.agy-slider-row {
  display: flex;
  flex-direction: column;
  gap: 5px;
  transition: opacity 160ms ease;
}

.agy-slider-row[data-muted="true"] {
  opacity: 0.44;
}

.agy-slider-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.agy-slider-val {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--d-ink-2);
  font-variant-numeric: tabular-nums;
}

.agy-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: var(--d-track);
  outline: none;
  cursor: pointer;
  margin: 4px 0 2px;
}

.agy-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  border-radius: 999px;
  background: var(--d-thumb);
  border: 1.5px solid var(--d-accent);
  box-shadow: 0 1px 3px var(--d-thumb-ring);
  cursor: pointer;
  transition: transform 120ms ease;
}

.agy-range::-webkit-slider-thumb:hover {
  transform: scale(1.08);
}

.agy-range::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border-radius: 999px;
  background: var(--d-thumb);
  border: 1.5px solid var(--d-accent);
  box-shadow: 0 1px 3px var(--d-thumb-ring);
  cursor: pointer;
}

.agy-range:disabled {
  cursor: not-allowed;
}

.agy-range:disabled::-webkit-slider-thumb {
  cursor: not-allowed;
}

/* Wallpaper upload & list */
.agy-wp-details {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.agy-dropzone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 11px 10px;
  border-radius: 9px;
  border: 1px dashed var(--d-border);
  background: var(--d-bg-subtle);
  color: var(--d-ink-2);
  font-size: 11.5px;
  cursor: pointer;
  transition: border-color 150ms ease, background-color 150ms ease;
}

.agy-dropzone:hover,
.agy-dropzone[data-drag="true"] {
  border-color: var(--d-accent);
  background: var(--d-accent-soft);
  color: var(--d-ink);
}

.agy-dropzone-sub {
  font-size: 10px;
  color: var(--d-ink-3);
}

.agy-wp-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.agy-wp-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 5px 7px;
  border-radius: 7px;
  border: 1px solid transparent;
  background: var(--d-bg-subtle);
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.agy-wp-item:hover {
  background: var(--d-hover);
}

.agy-wp-item[data-active="true"] {
  border-color: var(--d-accent);
  background: var(--d-accent-soft);
}

.agy-wp-name {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 11.5px;
  color: var(--d-ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.agy-wp-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--d-ink-3);
  opacity: 0.35;
  flex-shrink: 0;
}

.agy-wp-item[data-active="true"] .agy-wp-dot {
  background: var(--d-accent);
  opacity: 1;
}

.agy-wp-del {
  width: 20px;
  height: 20px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--d-ink-3);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.agy-wp-del:hover {
  background: var(--d-hover);
  color: var(--d-danger);
}

/* Switch row */
.agy-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.agy-switch-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.agy-switch-hint {
  font-size: 10.5px;
  color: var(--d-ink-3);
}

.agy-switch {
  position: relative;
  width: 34px;
  height: 19px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: var(--d-track);
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 160ms ease;
}

.agy-switch[aria-checked="true"] {
  background: var(--d-accent);
}

.agy-switch-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 15px;
  height: 15px;
  border-radius: 999px;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.24);
  transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
}

.agy-switch[aria-checked="true"] .agy-switch-knob {
  transform: translateX(15px);
}

/* Collapsible Advanced Section */
.agy-disclosure-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--d-ink-2);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}

.agy-disclosure-btn:hover {
  color: var(--d-ink);
}

.agy-chevron {
  transition: transform 160ms ease;
  color: var(--d-ink-3);
}

.agy-disclosure-btn[aria-expanded="true"] .agy-chevron {
  transform: rotate(90deg);
}

.agy-advanced-body {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.agy-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.agy-field-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.agy-select,
.agy-input,
.agy-textarea {
  width: 100%;
  border-radius: 7px;
  border: 1px solid var(--d-border);
  background: var(--d-input-bg);
  color: var(--d-ink);
  font-family: inherit;
  font-size: 11.5px;
  padding: 5px 8px;
  outline: none;
  transition: border-color 140ms ease;
}

.agy-select:focus,
.agy-input:focus,
.agy-textarea:focus {
  border-color: var(--d-accent);
}

.agy-textarea {
  font-family: "JetBrains Mono", "Cascadia Mono", Consolas, ui-monospace, monospace;
  font-size: 11px;
  line-height: 1.5;
  resize: vertical;
  min-height: 76px;
}

.agy-btn-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

.agy-primary-btn {
  height: 26px;
  padding: 0 11px;
  border: 0;
  border-radius: 7px;
  background: var(--d-accent);
  color: #ffffff;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 140ms ease;
}

.agy-primary-btn:hover {
  opacity: 0.9;
}

/* Footer */
.agy-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 14px;
  border-top: 1px solid var(--d-divider);
  flex-shrink: 0;
}

.agy-ghost-btn {
  padding: 3px 7px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--d-ink-3);
  font-family: inherit;
  font-size: 11px;
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease;
}

.agy-ghost-btn:hover {
  background: var(--d-hover);
  color: var(--d-ink);
}

.agy-status {
  font-size: 10.5px;
  color: var(--d-ink-3);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.agy-status[data-kind="ok"] {
  color: var(--d-accent);
}

.agy-status[data-kind="err"] {
  color: var(--d-danger);
}

.agy-hidden {
  display: none !important;
}
`;

export function buildDrawerExpression({ bindingName = '__agyPureThemeCall', initialState = {} } = {}) {
  const defaultPresets = getPresetCatalog();
  const payload = {
    bindingName,
    hostId: DRAWER_HOST_ID,
    version: '2.0.0',
    css: DRAWER_CSS,
    fallbackPresets: defaultPresets,
    initialState: initialState || {},
  };

  return `(() => {
  const CFG = ${JSON.stringify(payload)};
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const SURFACE_TAGS = { ceramic: '陶瓷', mist: '柔雾', glass: '玻璃' };
  const UI_FONT_CHOICES = [
    { value: '', label: '系统默认' },
    { value: 'Segoe UI Variable', label: 'Segoe UI Variable' },
    { value: 'Inter', label: 'Inter' },
    { value: 'PingFang SC', label: 'PingFang SC' },
    { value: 'HarmonyOS Sans SC', label: 'HarmonyOS Sans SC' },
    { value: 'Noto Sans SC', label: 'Noto Sans SC' },
  ];
  const MONO_FONT_CHOICES = [
    { value: '', label: '系统默认' },
    { value: 'JetBrains Mono', label: 'JetBrains Mono' },
    { value: 'Cascadia Code', label: 'Cascadia Code' },
    { value: 'Fira Code', label: 'Fira Code' },
    { value: 'Maple Mono', label: 'Maple Mono' },
    { value: 'SF Mono', label: 'SF Mono' },
  ];

  // Fast-path idempotent state update if already mounted
  const existingHost = document.getElementById(CFG.hostId);
  if (
    existingHost &&
    existingHost.dataset.agyDrawerVersion === CFG.version &&
    typeof window.__agyPureThemeUpdateDrawer === 'function'
  ) {
    window.__agyPureThemeUpdateDrawer(CFG.initialState);
    return { mounted: true, updated: true, deferredBody: false };
  }

  // Clean up any older instance or pending mount
  if (typeof window.__agyPureThemeDrawerCleanup === 'function') {
    try { window.__agyPureThemeDrawerCleanup(); } catch {}
    delete window.__agyPureThemeDrawerCleanup;
  }
  existingHost?.remove();

  const el = (tag, props, ...children) => {
    const node = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v === undefined || v === null) continue;
        if (k === 'class') node.className = v;
        else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
        else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === 'value' && ('value' in node)) node.value = String(v);
        else node.setAttribute(k, String(v));
      }
    }
    for (const child of children) {
      if (child === undefined || child === null || child === false) continue;
      if (typeof child === 'string' || typeof child === 'number') {
        node.appendChild(document.createTextNode(String(child)));
      } else {
        node.appendChild(child);
      }
    }
    return node;
  };

  const svg = (tag, attrs, ...children) => {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null) node.setAttribute(k, String(v));
      }
    }
    for (const c of children) {
      if (c) node.appendChild(c);
    }
    return node;
  };

  const makeLayersIcon = (size = 14) => svg(
    'svg',
    { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
    svg('rect', { x: '2', y: '2', width: '7.5', height: '9.5', rx: '2', stroke: 'currentColor', 'stroke-width': '1.35' }),
    svg('rect', { x: '6.5', y: '4.5', width: '7.5', height: '9.5', rx: '2', stroke: 'currentColor', 'stroke-width': '1.35', fill: 'currentColor', 'fill-opacity': '0.12' }),
  );

  const makeEyeIcon = (slashed = false) => {
    const children = [
      svg('path', {
        d: 'M1.8 8C3.2 5.2 5.4 3.8 8 3.8C10.6 3.8 12.8 5.2 14.2 8C12.8 10.8 10.6 12.2 8 12.2C5.4 12.2 3.2 10.8 1.8 8Z',
        stroke: 'currentColor',
        'stroke-width': '1.3',
        'stroke-linejoin': 'round',
      }),
      svg('circle', { cx: '8', cy: '8', r: '1.9', stroke: 'currentColor', 'stroke-width': '1.3' }),
    ];
    if (slashed) {
      children.push(svg('path', { d: 'M2.5 13.5L13.5 2.5', stroke: 'currentColor', 'stroke-width': '1.35', 'stroke-linecap': 'round' }));
    }
    return svg('svg', { width: 12, height: 12, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' }, ...children);
  };

  const makeCloseIcon = (size = 12) => svg(
    'svg',
    { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
    svg('path', { d: 'M4 4L12 12M12 4L4 12', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round' }),
  );

  const makeChevronIcon = () => svg(
    'svg',
    { class: 'agy-chevron', width: 12, height: 12, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
    svg('path', { d: 'M6 4L10 8L6 12', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
  );

  const mount = () => {
    if (!document.body) return false;
    if (document.getElementById(CFG.hostId)) return true;

    let state = {
      config: {
        preset: 'porcelain-daylight',
        themeMode: 'light',
        surface: 'ceramic',
        glassBlur: 0,
        cornerRadius: 12,
        proseLineHeight: 1.68,
        readingBackdrop: false,
        wallpaper: 'none',
        wallpaperPath: '',
        wallpaperOpacity: 0.9,
        wallpaperBlur: 0,
        wallpaperScrim: 0.14,
        uiFont: '',
        monoFont: '',
        showTriggerButton: true,
        paused: false,
      },
      presets: CFG.fallbackPresets,
      wallpapers: [],
      customCss: '',
    };

    const mergeState = next => {
      if (!next || typeof next !== 'object') return;
      if (next.config && typeof next.config === 'object') {
        state.config = { ...state.config, ...next.config };
      }
      if (Array.isArray(next.presets) && next.presets.length) {
        state.presets = next.presets;
      }
      if (Array.isArray(next.wallpapers)) {
        state.wallpapers = next.wallpapers;
      }
      if (typeof next.customCss === 'string') {
        state.customCss = next.customCss;
      }
    };
    mergeState(CFG.initialState);

    // RPC Bridge
    const pending = new Map();
    let rpcSeq = 0;

    window.__agyPureThemeResolve = (id, responseObj) => {
      const entry = pending.get(id);
      if (!entry) return;
      pending.delete(id);
      clearTimeout(entry.timer);
      const res = responseObj && typeof responseObj === 'object' ? responseObj : { ok: true };
      if (res.state) {
        mergeState(res.state);
        render();
      }
      if (res.ok === false) {
        entry.reject(new Error(res.error || '操作失败'));
      } else {
        entry.resolve(res);
      }
    };

    const callRpc = (action, payload = {}) => new Promise((resolve, reject) => {
      const fn = window[CFG.bindingName];
      if (typeof fn !== 'function') {
        reject(new Error('主题服务未连接'));
        return;
      }
      const id = 'agy_' + (++rpcSeq) + '_' + Date.now();
      const timer = setTimeout(() => {
        if (pending.has(id)) {
          pending.delete(id);
          reject(new Error('请求超时'));
        }
      }, 10000);
      pending.set(id, { resolve, reject, timer });
      try {
        fn(JSON.stringify({ id, action, payload }));
      } catch (err) {
        pending.delete(id);
        clearTimeout(timer);
        reject(err);
      }
    });

    // Host & Shadow DOM
    const host = document.createElement('div');
    host.id = CFG.hostId;
    host.dataset.agyDrawerVersion = CFG.version;
    const shadow = host.attachShadow({ mode: 'open' });

    const styleEl = document.createElement('style');
    styleEl.textContent = CFG.css;
    shadow.appendChild(styleEl);

    const rootWrap = el('div', { class: 'agy-root', 'data-tone': 'light' });
    shadow.appendChild(rootWrap);

    let isOpen = false;
    let advancedOpen = false;
    let statusTimer = null;
    let patchDebounceTimer = null;
    let pendingPatch = {};
    let fileDialogOpen = false;

    const statusEl = el('span', { class: 'agy-status' }, 'Alt+Shift+T');
    const setStatus = (msg, kind = '') => {
      clearTimeout(statusTimer);
      statusEl.textContent = msg;
      if (kind) statusEl.setAttribute('data-kind', kind);
      else statusEl.removeAttribute('data-kind');
      if (kind) {
        statusTimer = setTimeout(() => {
          statusEl.textContent = 'Alt+Shift+T';
          statusEl.removeAttribute('data-kind');
        }, 2200);
      }
    };

    const sendPatchImmediate = patch => {
      state.config = { ...state.config, ...patch };
      render();
      callRpc('patchConfig', patch)
        .then(() => setStatus('已应用', 'ok'))
        .catch(err => setStatus(err?.message || '应用失败', 'err'));
    };

    const sendPatchDebounced = patch => {
      state.config = { ...state.config, ...patch };
      pendingPatch = { ...pendingPatch, ...patch };
      clearTimeout(patchDebounceTimer);
      patchDebounceTimer = setTimeout(() => {
        const batch = pendingPatch;
        pendingPatch = {};
        callRpc('patchConfig', batch)
          .then(() => setStatus('已应用', 'ok'))
          .catch(err => setStatus(err?.message || '应用失败', 'err'));
      }, 80);
    };

    // Trigger Button
    const triggerDot = el('span', { class: 'agy-trigger-dot' });
    const triggerBtn = el(
      'button',
      {
        type: 'button',
        class: 'agy-trigger',
        title: 'AGY Pure Theme (Alt+Shift+T)',
        'aria-label': 'AGY Pure Theme 外观设置',
        'aria-expanded': 'false',
        'data-agy-drawer-trigger': 'true',
        onClick: ev => {
          ev.stopPropagation();
          setOpen(!isOpen);
        },
      },
      makeLayersIcon(14),
      triggerDot,
    );

    // Header
    const compareText = el('span', {}, '原版对比');
    const compareIconHost = el('span', { style: { display: 'inline-flex', alignItems: 'center' } }, makeEyeIcon(false));
    const compareBtn = el(
      'button',
      {
        type: 'button',
        class: 'agy-compare-btn',
        'aria-pressed': 'false',
        'data-action': 'toggle-pause',
        title: '临时隐藏美化以对比 Antigravity 原生界面',
        onClick: () => sendPatchImmediate({ paused: !state.config.paused }),
      },
      compareIconHost,
      compareText,
    );

    const closeBtn = el(
      'button',
      {
        type: 'button',
        class: 'agy-icon-btn',
        'aria-label': '关闭设置抽屉',
        onClick: () => setOpen(false),
      },
      makeCloseIcon(12),
    );

    const headerEl = el(
      'div',
      { class: 'agy-header' },
      el('div', { class: 'agy-brand' }, makeLayersIcon(14), el('span', { class: 'agy-brand-title' }, 'AGY Pure Theme')),
      el('div', { class: 'agy-header-actions' }, compareBtn, closeBtn),
    );

    // Section 1: 2x3 Theme Gallery
    const galleryEl = el('div', { class: 'agy-gallery' });
    const gallerySection = el(
      'div',
      { class: 'agy-section' },
      el('div', { class: 'agy-section-head' }, el('span', { class: 'agy-section-title' }, '主题预设')),
      galleryEl,
    );

    // Section 2: Mode & Surface Segmented Controls
    const makeSegmented = (options, onPick, full = false) => {
      const wrap = el('div', { class: full ? 'agy-seg full' : 'agy-seg', role: 'group' });
      const buttons = new Map();
      for (const opt of options) {
        const btn = el(
          'button',
          {
            type: 'button',
            class: 'agy-seg-btn',
            'aria-pressed': 'false',
            'data-value': opt.value,
            onClick: () => onPick(opt.value),
          },
          opt.label,
        );
        buttons.set(opt.value, btn);
        wrap.appendChild(btn);
      }
      return {
        wrap,
        setActive: val => {
          for (const [k, btn] of buttons.entries()) {
            btn.setAttribute('aria-pressed', k === val ? 'true' : 'false');
          }
        },
      };
    };

    const modeSeg = makeSegmented(
      [
        { value: 'light', label: '浅色' },
        { value: 'dark', label: '深色' },
        { value: 'system', label: '跟随系统' },
      ],
      val => sendPatchImmediate({ themeMode: val }),
    );

    const surfaceSeg = makeSegmented(
      [
        { value: 'ceramic', label: '陶瓷' },
        { value: 'mist', label: '柔雾' },
        { value: 'glass', label: '玻璃' },
      ],
      val => {
        const patch = { surface: val };
        if (val === 'ceramic') patch.glassBlur = 0;
        else if (val === 'mist' && !state.config.glassBlur) patch.glassBlur = 10;
        else if (val === 'glass' && (!state.config.glassBlur || state.config.glassBlur < 12)) patch.glassBlur = 16;
        sendPatchImmediate(patch);
      },
    );

    const modeSurfaceSection = el(
      'div',
      { class: 'agy-section' },
      el('div', { class: 'agy-control-row' }, el('span', { class: 'agy-control-label' }, '明暗模式'), modeSeg.wrap),
      el('div', { class: 'agy-control-row' }, el('span', { class: 'agy-control-label' }, '表面材质'), surfaceSeg.wrap),
    );

    // Section 3: Fine-Tune Sliders
    const makeSlider = ({ label, min, max, step, format, onInput }) => {
      const valEl = el('span', { class: 'agy-slider-val' }, '');
      const inputEl = el('input', {
        type: 'range',
        class: 'agy-range',
        min: String(min),
        max: String(max),
        step: String(step),
        onInput: () => {
          const v = Number(inputEl.value);
          valEl.textContent = format(v);
          onInput(v);
        },
      });
      const row = el(
        'div',
        { class: 'agy-slider-row' },
        el('div', { class: 'agy-slider-head' }, el('span', { class: 'agy-control-label' }, label), valEl),
        inputEl,
      );
      return {
        row,
        inputEl,
        setValue: (v, muted = false, mutedLabel = '') => {
          inputEl.value = String(v);
          inputEl.disabled = Boolean(muted);
          valEl.textContent = muted && mutedLabel ? mutedLabel : format(v);
          row.setAttribute('data-muted', muted ? 'true' : 'false');
        },
      };
    };

    const blurSlider = makeSlider({
      label: '毛玻璃模糊',
      min: 0,
      max: 28,
      step: 1,
      format: v => Math.round(v) + ' px',
      onInput: v => sendPatchDebounced({ glassBlur: Math.round(v) }),
    });

    const radiusSlider = makeSlider({
      label: '界面圆角',
      min: 6,
      max: 20,
      step: 1,
      format: v => Math.round(v) + ' px',
      onInput: v => sendPatchDebounced({ cornerRadius: Math.round(v) }),
    });

    const lineHeightSlider = makeSlider({
      label: '阅读行距',
      min: 1.45,
      max: 1.85,
      step: 0.02,
      format: v => Number(v).toFixed(2),
      onInput: v => sendPatchDebounced({ proseLineHeight: Number(Number(v).toFixed(2)) }),
    });

    const sliderSection = el(
      'div',
      { class: 'agy-section' },
      el('div', { class: 'agy-slider-group' }, blurSlider.row, radiusSlider.row, lineHeightSlider.row),
    );

    // Section 4: Wallpaper
    const wpSeg = makeSegmented(
      [
        { value: 'none', label: '无' },
        { value: 'ambient', label: '微光底纹' },
        { value: 'custom', label: '自定义图' },
      ],
      val => sendPatchImmediate({ wallpaper: val }),
      true,
    );

    const handleUploadFile = file => {
      if (!file) return;
      if (!/\.(png|jpe?g|webp)$/i.test(file.name)) {
        setStatus('仅支持 PNG / JPG / WEBP', 'err');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setStatus('图片需小于 10 MB', 'err');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        if (!dataUrl) return;
        setStatus('上传壁纸中...');
        callRpc('uploadWallpaper', { filename: file.name, name: file.name, dataUrl })
          .then(() => setStatus('壁纸已保存', 'ok'))
          .catch(err => setStatus(err?.message || '上传失败', 'err'));
      };
      reader.onerror = () => setStatus('读取图片失败', 'err');
      reader.readAsDataURL(file);
    };

    const fileInput = el('input', {
      type: 'file',
      accept: '.png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp',
      class: 'agy-hidden',
      onChange: () => {
        fileDialogOpen = false;
        const f = fileInput.files?.[0];
        fileInput.value = '';
        if (f) handleUploadFile(f);
      },
    });

    const dropzone = el(
      'div',
      {
        class: 'agy-dropzone',
        role: 'button',
        tabindex: '0',
        onClick: () => {
          fileDialogOpen = true;
          fileInput.click();
          setTimeout(() => { fileDialogOpen = false; }, 1200);
        },
        onKeydown: ev => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            fileDialogOpen = true;
            fileInput.click();
          }
        },
        onDragover: ev => {
          ev.preventDefault();
          dropzone.setAttribute('data-drag', 'true');
        },
        onDragleave: () => dropzone.removeAttribute('data-drag'),
        onDrop: ev => {
          ev.preventDefault();
          dropzone.removeAttribute('data-drag');
          const f = ev.dataTransfer?.files?.[0];
          if (f) handleUploadFile(f);
        },
      },
      el('span', {}, '选择本地图片或拖入此处'),
      el('span', { class: 'agy-dropzone-sub' }, '支持 .png / .jpg / .webp，仅存本机目录'),
    );

    const wpListEl = el('div', { class: 'agy-wp-list' });
    const customWpWrap = el('div', { class: 'agy-hidden', style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, fileInput, dropzone, wpListEl);

    const wpOpacitySlider = makeSlider({
      label: '壁纸不透明度',
      min: 10,
      max: 100,
      step: 2,
      format: v => Math.round(v) + '%',
      onInput: v => sendPatchDebounced({ wallpaperOpacity: Number((v / 100).toFixed(2)) }),
    });

    const wpBlurSlider = makeSlider({
      label: '壁纸模糊',
      min: 0,
      max: 24,
      step: 1,
      format: v => Math.round(v) + ' px',
      onInput: v => sendPatchDebounced({ wallpaperBlur: Math.round(v) }),
    });

    const wpScrimSlider = makeSlider({
      label: '画布遮罩',
      min: 0,
      max: 85,
      step: 1,
      format: v => Math.round(v) + '%',
      onInput: v => sendPatchDebounced({ wallpaperScrim: Number((v / 100).toFixed(2)) }),
    });

    const makeSwitch = ({ label, hint, onToggle }) => {
      const btn = el(
        'button',
        {
          type: 'button',
          class: 'agy-switch',
          role: 'switch',
          'aria-checked': 'false',
          onClick: () => onToggle(btn.getAttribute('aria-checked') !== 'true'),
        },
        el('span', { class: 'agy-switch-knob' }),
      );
      const row = el(
        'div',
        { class: 'agy-switch-row' },
        el(
          'div',
          { class: 'agy-switch-text' },
          el('span', { class: 'agy-control-label' }, label),
          hint ? el('span', { class: 'agy-switch-hint' }, hint) : null,
        ),
        btn,
      );
      return {
        row,
        setChecked: checked => btn.setAttribute('aria-checked', checked ? 'true' : 'false'),
      };
    };

    const readingSwitch = makeSwitch({
      label: '阅读衬底',
      hint: '在壁纸上为 AI 回复添加柔和无框半透明衬底',
      onToggle: checked => sendPatchImmediate({ readingBackdrop: checked }),
    });

    const wpDetailsWrap = el(
      'div',
      { class: 'agy-wp-details agy-hidden' },
      customWpWrap,
      el('div', { class: 'agy-slider-group' }, wpOpacitySlider.row, wpBlurSlider.row, wpScrimSlider.row),
      readingSwitch.row,
    );

    const wpSection = el(
      'div',
      { class: 'agy-section' },
      el('div', { class: 'agy-section-head' }, el('span', { class: 'agy-section-title' }, '背景壁纸')),
      wpSeg.wrap,
      wpDetailsWrap,
    );

    // Section 5: Collapsible Fonts & Advanced
    const makeFontControl = (label, choices, configKey) => {
      const selectEl = el('select', { class: 'agy-select' });
      for (const opt of choices) {
        selectEl.appendChild(el('option', { value: opt.value }, opt.label));
      }
      selectEl.appendChild(el('option', { value: '__custom__' }, '自定义字体...'));

      const inputEl = el('input', {
        type: 'text',
        class: 'agy-input',
        placeholder: '输入本机字体名',
      });

      selectEl.addEventListener('change', () => {
        if (selectEl.value === '__custom__') {
          inputEl.focus();
          return;
        }
        inputEl.value = selectEl.value;
        sendPatchImmediate({ [configKey]: selectEl.value });
      });

      let fontTimer = null;
      inputEl.addEventListener('input', () => {
        clearTimeout(fontTimer);
        fontTimer = setTimeout(() => {
          sendPatchImmediate({ [configKey]: inputEl.value.trim() });
        }, 280);
      });

      const field = el(
        'div',
        { class: 'agy-field' },
        el('span', { class: 'agy-control-label' }, label),
        el('div', { class: 'agy-field-grid' }, selectEl, inputEl),
      );

      return {
        field,
        setValue: val => {
          const clean = String(val || '');
          if (shadow.activeElement !== inputEl) {
            inputEl.value = clean;
          }
          const matched = choices.some(c => c.value === clean);
          selectEl.value = matched ? clean : '__custom__';
        },
      };
    };

    const uiFontList = Array.isArray(CFG.initialState?.uiFonts) && CFG.initialState.uiFonts.length
      ? CFG.initialState.uiFonts.map(f => ({ value: f.value, label: f.value ? f.label : '系统默认' }))
      : UI_FONT_CHOICES;
    const monoFontList = Array.isArray(CFG.initialState?.monoFonts) && CFG.initialState.monoFonts.length
      ? CFG.initialState.monoFonts.map(f => ({ value: f.value, label: f.value ? f.label : '系统默认' }))
      : MONO_FONT_CHOICES;

    const uiFontCtrl = makeFontControl('UI 界面字体', uiFontList, 'uiFont');
    const monoFontCtrl = makeFontControl('代码等宽字体', monoFontList, 'monoFont');

    const customCssInput = el('textarea', {
      class: 'agy-textarea',
      spellcheck: 'false',
      placeholder: '/* 仅限本机样式覆盖，外链 @import 与 url(http...) 会被自动清洗 */',
    });

    const saveCssBtn = el(
      'button',
      {
        type: 'button',
        class: 'agy-primary-btn',
        onClick: () => {
          setStatus('保存样式中...');
          callRpc('saveCustomCss', { css: customCssInput.value })
            .then(() => setStatus('custom.css 已应用', 'ok'))
            .catch(err => setStatus(err?.message || '保存失败', 'err'));
        },
      },
      '保存应用',
    );

    const triggerSwitch = makeSwitch({
      label: '显示顶栏图标',
      hint: '隐藏后仍可随时按 Alt+Shift+T 打开',
      onToggle: checked => sendPatchImmediate({ showTriggerButton: checked }),
    });

    const advancedBody = el(
      'div',
      { class: 'agy-advanced-body agy-hidden' },
      uiFontCtrl.field,
      monoFontCtrl.field,
      el(
        'div',
        { class: 'agy-field' },
        el('span', { class: 'agy-control-label' }, '自定义 CSS (custom.css)'),
        customCssInput,
        el('div', { class: 'agy-btn-row' }, saveCssBtn),
      ),
      triggerSwitch.row,
    );

    const disclosureBtn = el(
      'button',
      {
        type: 'button',
        class: 'agy-disclosure-btn',
        'aria-expanded': 'false',
        onClick: () => {
          advancedOpen = !advancedOpen;
          disclosureBtn.setAttribute('aria-expanded', advancedOpen ? 'true' : 'false');
          advancedBody.classList.toggle('agy-hidden', !advancedOpen);
        },
      },
      el('span', {}, '字体与进阶'),
      makeChevronIcon(),
    );

    const advancedSection = el('div', { class: 'agy-section' }, disclosureBtn, advancedBody);

    // Footer
    const resetBtn = el(
      'button',
      {
        type: 'button',
        class: 'agy-ghost-btn',
        onClick: () => {
          callRpc('resetConfig', {})
            .then(() => setStatus('已恢复默认设置', 'ok'))
            .catch(err => setStatus(err?.message || '重置失败', 'err'));
        },
      },
      '恢复默认',
    );

    const footerEl = el('div', { class: 'agy-footer' }, resetBtn, statusEl);

    // Assemble panel
    const bodyEl = el('div', { class: 'agy-body' }, gallerySection, modeSurfaceSection, sliderSection, wpSection, advancedSection);
    const panelEl = el(
      'div',
      {
        class: 'agy-panel',
        role: 'dialog',
        'aria-label': 'AGY Pure Theme 设置',
        'data-open': 'false',
        'data-agy-drawer-panel': 'true',
      },
      headerEl,
      bodyEl,
      footerEl,
    );

    rootWrap.appendChild(triggerBtn);
    rootWrap.appendChild(panelEl);

    const computeToneDark = () => {
      const cfg = state.config;
      if (cfg.paused) {
        const root = document.documentElement;
        return Boolean(root?.classList?.contains('dark') || root?.classList?.contains('theme-dark'));
      }
      if (cfg.themeMode === 'dark') return true;
      if (cfg.themeMode === 'light') return false;
      if (typeof window.matchMedia === 'function') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
      return false;
    };

    const renderGallery = () => {
      const cards = state.presets.map(p => {
        const sw = p.swatches || { canvas: '#FAF9F6', sidebar: '#F1EFEA', surface: '#FFFFFF', accent: '#2563EB', ink: '#18181B' };
        const isActive = state.config.preset === p.id;
        return el(
          'button',
          {
            type: 'button',
            class: 'agy-swatch-card',
            'aria-pressed': isActive ? 'true' : 'false',
            'data-preset-id': p.id,
            title: p.tagline || p.name,
            onClick: () => sendPatchImmediate({ preset: p.id }),
          },
          el(
            'div',
            { class: 'agy-mini-win' },
            el(
              'div',
              { class: 'agy-mini-rail', style: { background: sw.sidebar } },
              el('div', { class: 'agy-mini-bar active', style: { width: '78%', background: sw.accent } }),
              el('div', { class: 'agy-mini-bar', style: { width: '62%', background: sw.ink } }),
              el('div', { class: 'agy-mini-bar', style: { width: '70%', background: sw.ink } }),
            ),
            el(
              'div',
              { class: 'agy-mini-canvas', style: { background: sw.canvas } },
              el(
                'div',
                { class: 'agy-mini-lines' },
                el('div', { class: 'agy-mini-line', style: { width: '68%', background: sw.ink } }),
                el('div', { class: 'agy-mini-line', style: { width: '48%', background: sw.ink } }),
              ),
              el(
                'div',
                { class: 'agy-mini-composer', style: { background: sw.surface } },
                el('div', { class: 'agy-mini-line', style: { width: '46%', background: sw.ink } }),
                el('div', { class: 'agy-mini-dot', style: { background: sw.accent } }),
              ),
            ),
          ),
          el(
            'div',
            { class: 'agy-swatch-meta' },
            el(
              'div',
              { class: 'agy-swatch-row' },
              el('span', { class: 'agy-swatch-label' }, p.label || p.id),
              el('span', { class: 'agy-swatch-tag' }, SURFACE_TAGS[p.surface] || p.surface),
            ),
            el('span', { class: 'agy-swatch-sub' }, p.name || p.id),
          ),
        );
      });
      galleryEl.replaceChildren(...cards);
    };

    const renderWallpaperList = () => {
      const items = (state.wallpapers || []).map(item => {
        const name = typeof item === 'string' ? item : (item?.filename || item?.name || '');
        if (!name) return null;
        const active = state.config.wallpaperPath === name;
        const delBtn = el(
          'button',
          {
            type: 'button',
            class: 'agy-wp-del',
            title: '删除壁纸',
            'aria-label': '删除 ' + name,
            onClick: ev => {
              ev.stopPropagation();
              callRpc('deleteWallpaper', { filename: name, name })
                .then(() => setStatus('已删除壁纸', 'ok'))
                .catch(err => setStatus(err?.message || '删除失败', 'err'));
            },
          },
          makeCloseIcon(10),
        );
        return el(
          'div',
          {
            class: 'agy-wp-item',
            'data-active': active ? 'true' : 'false',
            onClick: () => sendPatchImmediate({ wallpaper: 'custom', wallpaperPath: name }),
          },
          el('div', { class: 'agy-wp-name' }, el('span', { class: 'agy-wp-dot' }), el('span', {}, name)),
          delBtn,
        );
      }).filter(Boolean);
      wpListEl.replaceChildren(...items);
    };

    const render = () => {
      const cfg = state.config;
      const darkTone = computeToneDark();
      rootWrap.setAttribute('data-tone', darkTone ? 'dark' : 'light');

      const activePreset = state.presets.find(p => p.id === cfg.preset);
      if (!cfg.paused && activePreset?.swatches?.accent && (activePreset.themeMode === 'dark') === darkTone) {
        rootWrap.style.setProperty('--d-accent', activePreset.swatches.accent);
      } else {
        rootWrap.style.removeProperty('--d-accent');
      }

      triggerBtn.setAttribute('data-hidden', cfg.showTriggerButton === false ? 'true' : 'false');
      triggerBtn.setAttribute('data-paused', cfg.paused ? 'true' : 'false');
      triggerBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

      compareBtn.setAttribute('aria-pressed', cfg.paused ? 'true' : 'false');
      compareText.textContent = cfg.paused ? '已暂隐' : '原版对比';
      compareIconHost.replaceChildren(makeEyeIcon(Boolean(cfg.paused)));

      renderGallery();
      modeSeg.setActive(cfg.themeMode);
      surfaceSeg.setActive(cfg.surface);

      const isCeramic = cfg.surface === 'ceramic';
      blurSlider.setValue(cfg.glassBlur ?? 0, isCeramic, '陶瓷关闭');
      radiusSlider.setValue(cfg.cornerRadius ?? 12);
      lineHeightSlider.setValue(cfg.proseLineHeight ?? 1.68);

      wpSeg.setActive(cfg.wallpaper || 'none');
      const showWpDetails = cfg.wallpaper && cfg.wallpaper !== 'none';
      wpDetailsWrap.classList.toggle('agy-hidden', !showWpDetails);
      customWpWrap.classList.toggle('agy-hidden', cfg.wallpaper !== 'custom');
      renderWallpaperList();

      wpOpacitySlider.setValue(Math.round((cfg.wallpaperOpacity ?? 0.9) * 100));
      wpBlurSlider.setValue(cfg.wallpaperBlur ?? 0);
      wpScrimSlider.setValue(Math.round((cfg.wallpaperScrim ?? 0.14) * 100));
      readingSwitch.setChecked(Boolean(cfg.readingBackdrop));

      uiFontCtrl.setValue(cfg.uiFont || '');
      monoFontCtrl.setValue(cfg.monoFont || '');
      if (shadow.activeElement !== customCssInput) {
        customCssInput.value = state.customCss || '';
      }
      triggerSwitch.setChecked(cfg.showTriggerButton !== false);
    };

    const setOpen = nextOpen => {
      isOpen = Boolean(nextOpen);
      panelEl.setAttribute('data-open', isOpen ? 'true' : 'false');
      triggerBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    };

    const onKeyDown = ev => {
      if (ev.altKey && ev.shiftKey && !ev.ctrlKey && !ev.metaKey && String(ev.key).toLowerCase() === 't') {
        ev.preventDefault();
        ev.stopPropagation();
        setOpen(!isOpen);
        return;
      }
      if (ev.key === 'Escape' && isOpen) {
        ev.preventDefault();
        setOpen(false);
      }
    };

    const onPointerDown = ev => {
      if (!isOpen || fileDialogOpen) return;
      const path = typeof ev.composedPath === 'function' ? ev.composedPath() : [];
      if (path.includes(host) || ev.target === host) return;
      setOpen(false);
    };

    window.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('pointerdown', onPointerDown, true);

    window.__agyPureThemeUpdateDrawer = nextState => {
      mergeState(nextState);
      render();
    };
    window.__agyPureThemeOpenDrawer = openBool => setOpen(openBool);
    window.__agyPureThemeOnToneChange = () => {
      rootWrap.setAttribute('data-tone', computeToneDark() ? 'dark' : 'light');
    };

    window.__agyPureThemeDrawerCleanup = () => {
      clearTimeout(statusTimer);
      clearTimeout(patchDebounceTimer);
      for (const entry of pending.values()) clearTimeout(entry.timer);
      pending.clear();
      window.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('pointerdown', onPointerDown, true);
      delete window.__agyPureThemeUpdateDrawer;
      delete window.__agyPureThemeOpenDrawer;
      delete window.__agyPureThemeOnToneChange;
      delete window.__agyPureThemeResolve;
      host.remove();
    };

    document.body.appendChild(host);
    render();
    return true;
  };

  if (mount()) {
    return { mounted: true, updated: false, deferredBody: false };
  }

  // document_start safe deferred mount when document.body is not ready yet
  let done = false;
  let observer = null;
  const tryMount = () => {
    if (done || !document.body) return;
    done = true;
    if (observer) {
      try { observer.disconnect(); } catch {}
      observer = null;
    }
    mount();
  };
  document.addEventListener?.('DOMContentLoaded', tryMount);
  if (typeof MutationObserver === 'function' && document.documentElement) {
    observer = new MutationObserver(() => {
      if (document.body) tryMount();
    });
    observer.observe(document.documentElement, { childList: true });
  }
  window.__agyPureThemeDrawerCleanup = () => {
    done = true;
    if (observer) {
      try { observer.disconnect(); } catch {}
      observer = null;
    }
    document.getElementById(CFG.hostId)?.remove();
  };
  return { mounted: false, updated: false, deferredBody: true };
})()`;
}

export function buildDrawerStatePushExpression(nextState) {
  return `(() => { window.__agyPureThemeUpdateDrawer?.(${JSON.stringify(nextState)}); })()`;
}
