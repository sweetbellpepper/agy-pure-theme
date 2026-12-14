import {
  DEFAULT_DRAWER_GLASS_OPACITY,
  DEFAULT_GLASS_OPACITY,
  DEFAULT_OVERLAY_GLASS_OPACITY,
  getDecorCatalog,
  getPatternCatalog,
  getPresetCatalog,
  QUICK_ACCENTS,
} from './config.mjs';
import { resolveDrawerGlassVariants } from './theme-css.mjs';

export const DRAWER_HOST_ID = 'agy-pure-theme-drawer-host';
export const TRIGGER_ATTR = 'data-agy-pure-theme-trigger';
const TRIGGER_STYLE_ID = 'agy-pure-theme-trigger-style';

const NATIVE_TRIGGER_CSS = `
button[${TRIGGER_ATTR}] {
  position: relative;
  width: 28px;
  height: 28px;
  padding: 0;
  margin: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--secondary-foreground, currentColor);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  -webkit-app-region: no-drag;
  transition: background-color 140ms ease, color 140ms ease, transform 130ms ease;
}
button[${TRIGGER_ATTR}]:hover,
button[${TRIGGER_ATTR}]:focus-visible {
  background: var(--hover-wash, rgba(128, 128, 128, 0.14));
  color: var(--foreground, currentColor);
  outline: none;
}
button[${TRIGGER_ATTR}][aria-expanded="true"] {
  background: var(--hover-wash, rgba(128, 128, 128, 0.18));
  color: var(--primary, var(--foreground, currentColor));
}
button[${TRIGGER_ATTR}]:active {
  transform: scale(0.94);
}
button[${TRIGGER_ATTR}] .agy-tb-dot {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 5px;
  height: 5px;
  border-radius: 999px;
  background: var(--primary, #0ea5e9);
  opacity: 0;
  transform: scale(0.5);
  transition: opacity 140ms ease, transform 140ms ease, background-color 140ms ease;
  pointer-events: none;
}
button[${TRIGGER_ATTR}][aria-expanded="true"] .agy-tb-dot {
  opacity: 1;
  transform: scale(1);
}
button[${TRIGGER_ATTR}][data-paused="true"] .agy-tb-dot {
  opacity: 1;
  transform: scale(1);
  background: var(--warning, #d97706);
}
@media (prefers-reduced-motion: reduce) {
  button[${TRIGGER_ATTR}],
  button[${TRIGGER_ATTR}] .agy-tb-dot {
    transition: none !important;
  }
}
`;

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
  --d-bg: #ffffff;
  --d-bg-subtle: rgba(255, 255, 255, 0.36);
  --d-track: rgba(15, 23, 42, 0.085);
  --d-pill: rgba(255, 255, 255, 0.78);
  --d-pill-shadow: 0 1px 2px rgba(14, 70, 110, 0.08), 0 0 0 1px rgba(14, 70, 110, 0.06);
  --d-border: rgba(15, 23, 42, 0.14);
  --d-divider: rgba(15, 23, 42, 0.09);
  --d-ink: #172530;
  --d-ink-2: #334c5e;
  --d-ink-3: #486071;
  --d-hover: rgba(255, 255, 255, 0.62);
  --d-input-bg: rgba(255, 255, 255, 0.56);
  --d-shadow: 0 4px 12px rgba(14, 70, 110, 0.08), 0 18px 44px rgba(14, 70, 110, 0.16);
  --d-glass-bg: rgba(203, 233, 252, 1);
  --d-glass-sheen: linear-gradient(135deg, rgba(255, 255, 255, 0.56) 0%, rgba(255, 255, 255, 0.16) 45%, rgba(14, 165, 233, 0.10) 100%);
  --d-glass-rim: rgba(255, 255, 255, 0.82);
  --d-glass-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), inset 0 -1px 0 rgba(14, 165, 233, 0.12), 0 18px 46px -10px rgba(14, 165, 233, 0.20), 0 4px 14px rgba(15, 23, 42, 0.09);
  --d-glass-backdrop: none;
  --d-accent: #0ea5e9;
  --d-accent-soft: rgba(14, 165, 233, 0.14);
  --d-accent-fg: #ffffff;
  --d-sky: #3b96d4;
  --d-warn: #d97706;
  --d-warn-soft: rgba(217, 119, 6, 0.14);
  --d-danger: #dc2626;
  --d-danger-soft: rgba(220, 38, 38, 0.12);
  --d-thumb: #ffffff;
  --d-thumb-ring: rgba(15, 23, 42, 0.20);
  --d-scroll: rgba(14, 90, 140, 0.22);
  color: var(--d-ink);
  font-size: 12px;
  line-height: 1.45;
}

/* Pure neutral graphite dark chrome — ZERO dark blue */
.agy-root[data-tone="dark"] {
  --d-bg: #18181b;
  --d-bg-subtle: rgba(255, 255, 255, 0.055);
  --d-track: rgba(255, 255, 255, 0.095);
  --d-pill: rgba(255, 255, 255, 0.15);
  --d-pill-shadow: 0 1px 3px rgba(0, 0, 0, 0.36);
  --d-border: rgba(255, 255, 255, 0.15);
  --d-divider: rgba(255, 255, 255, 0.10);
  --d-ink: #f4f4f6;
  --d-ink-2: #d2d2d9;
  --d-ink-3: #a0a0aa;
  --d-hover: rgba(255, 255, 255, 0.11);
  --d-input-bg: rgba(0, 0, 0, 0.24);
  --d-shadow: 0 6px 16px rgba(0, 0, 0, 0.48), 0 22px 52px rgba(0, 0, 0, 0.62);
  --d-glass-bg: rgba(46, 49, 53, 1);
  --d-glass-sheen: linear-gradient(135deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.025) 46%, rgba(56, 189, 248, 0.11) 100%);
  --d-glass-rim: rgba(255, 255, 255, 0.18);
  --d-glass-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 rgba(0, 0, 0, 0.26), 0 20px 52px -12px rgba(0, 0, 0, 0.60), 0 4px 14px rgba(0, 0, 0, 0.34);
  --d-glass-backdrop: none;
  --d-accent: #38bdf8;
  --d-accent-soft: rgba(56, 189, 248, 0.18);
  --d-accent-fg: #081a24;
  --d-sky: #8ccbf2;
  --d-warn: #fbbf24;
  --d-warn-soft: rgba(251, 191, 36, 0.18);
  --d-danger: #fb7185;
  --d-danger-soft: rgba(251, 113, 133, 0.16);
  --d-thumb: #f4f4f6;
  --d-thumb-ring: rgba(0, 0, 0, 0.44);
  --d-scroll: rgba(255, 255, 255, 0.22);
}

*, *::before, *::after {
  box-sizing: border-box;
}

/* Last-resort bottom-right fallback button — Soft-Light Glass */
.agy-fallback-trigger {
  position: fixed;
  bottom: 16px;
  right: 16px;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 1px solid var(--d-glass-rim);
  border-radius: 10px;
  background-color: var(--d-glass-bg);
  background-image: var(--d-glass-sheen);
  -webkit-backdrop-filter: var(--d-glass-backdrop);
  backdrop-filter: var(--d-glass-backdrop);
  box-shadow: var(--d-glass-shadow);
  color: var(--d-ink-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  pointer-events: auto;
  -webkit-app-region: no-drag;
  transition: color 140ms ease, border-color 140ms ease, transform 140ms ease;
}
.agy-fallback-trigger:hover,
.agy-fallback-trigger[aria-expanded="true"] {
  color: var(--d-accent);
  border-color: var(--d-accent);
  outline: none;
}
.agy-fallback-trigger[data-hidden="true"] {
  display: none;
}
.agy-fallback-dot {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 5px;
  height: 5px;
  border-radius: 999px;
  background: var(--d-warn);
  display: none;
}
.agy-fallback-trigger[data-paused="true"] .agy-fallback-dot {
  display: block;
}

/* HyperOS 4 Soft-Light Glass Theme Studio Drawer — v4.0 388px */
.agy-panel {
  position: fixed;
  top: 74px;
  right: 14px;
  width: 388px;
  max-height: calc(100vh - 88px);
  display: flex;
  flex-direction: column;
  border-radius: 14px;
  background-color: var(--d-glass-bg);
  background-image: var(--d-glass-sheen);
  -webkit-backdrop-filter: var(--d-glass-backdrop);
  backdrop-filter: var(--d-glass-backdrop);
  border: 1px solid var(--d-glass-rim);
  box-shadow: var(--d-glass-shadow);
  color: var(--d-ink);
  pointer-events: none;
  -webkit-app-region: no-drag;
  opacity: 0;
  transform: translateY(-6px) scale(0.985);
  visibility: hidden;
  transition: opacity 160ms ease, transform 160ms ease, visibility 160ms linear, outline-color 140ms ease;
  overflow: hidden;
}
.agy-panel[data-open="true"] {
  opacity: 1;
  transform: translateY(0) scale(1);
  visibility: visible;
  pointer-events: auto;
}
.agy-panel[data-hl="true"] {
  outline: 2px solid var(--d-accent);
  outline-offset: -2px;
}

@media (prefers-reduced-motion: reduce) {
  .agy-panel,
  .agy-swatch-card,
  .agy-seg-btn,
  .agy-switch-knob {
    transition: none !important;
  }
}

/* Sticky Header */
.agy-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 13px 8px;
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
  letter-spacing: -0.01em;
  color: var(--d-ink);
  white-space: nowrap;
}
.agy-brand-pill {
  font-size: 10px;
  font-weight: 500;
  color: var(--d-accent);
  background: var(--d-accent-soft);
  padding: 1.5px 7px;
  border-radius: 999px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 104px;
}
.agy-header-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}
.agy-lang-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 24px;
  min-width: 30px;
  padding: 0 6px;
  border-radius: 6px;
  border: 1px solid var(--d-border);
  background: transparent;
  color: var(--d-ink-2);
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  cursor: pointer;
}
.agy-lang-btn:hover {
  background: var(--d-hover);
  color: var(--d-ink);
  border-color: var(--d-accent);
}
.agy-compare-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid var(--d-border);
  background: transparent;
  color: var(--d-ink-2);
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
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
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--d-ink-3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.agy-icon-btn:hover {
  background: var(--d-hover);
  color: var(--d-ink);
}

/* Sticky Quick Mode Strip */
.agy-mode-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 0 13px 8px;
  border-bottom: 1px solid var(--d-divider);
  flex-shrink: 0;
}

/* Top 4-Tab Bar */
.agy-tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  padding: 7px 13px;
  border-bottom: 1px solid var(--d-divider);
  background: var(--d-bg-subtle);
  flex-shrink: 0;
}
.agy-tab-btn {
  height: 27px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--d-ink-2);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
}
.agy-tab-btn:hover {
  color: var(--d-ink);
  background: var(--d-hover);
}
.agy-tab-btn[aria-selected="true"] {
  background: var(--d-pill);
  color: var(--d-ink);
  font-weight: 600;
  border-color: var(--d-border);
  box-shadow: var(--d-pill-shadow);
}

/* Scrollable body */
.agy-body {
  overflow-y: auto;
  overflow-x: hidden;
  flex: 1 1 auto;
  scrollbar-width: thin;
  scrollbar-color: var(--d-scroll) transparent;
}
.agy-body::-webkit-scrollbar { width: 5px; }
.agy-body::-webkit-scrollbar-track { background: transparent; }
.agy-body::-webkit-scrollbar-thumb { background: var(--d-scroll); border-radius: 999px; }

.agy-tab-pane {
  display: block;
}
.agy-tab-pane[hidden] {
  display: none;
}

.agy-section {
  padding: 9px 12px;
  border-bottom: 1px solid var(--d-divider);
}
.agy-section:last-child {
  border-bottom: 0;
}
.agy-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 7px;
}
.agy-section-title {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--d-ink-3);
}
.agy-section-desc {
  font-size: 10.5px;
  color: var(--d-ink-3);
  margin: -4px 0 8px;
  line-height: 1.4;
}
.agy-badge-hint {
  font-size: 10px;
  color: var(--d-accent);
  background: var(--d-accent-soft);
  padding: 1px 6px;
  border-radius: 999px;
  font-weight: 500;
}

/* Category Filter Pills (Tab 1) */
.agy-filter-bar {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}
.agy-filter-pill {
  height: 23px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid var(--d-divider);
  background: var(--d-bg-subtle);
  color: var(--d-ink-2);
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: background-color 130ms ease, color 130ms ease, border-color 130ms ease;
}
.agy-filter-pill:hover {
  background: var(--d-hover);
  color: var(--d-ink);
}
.agy-filter-pill[aria-pressed="true"] {
  background: var(--d-accent-soft);
  border-color: var(--d-accent);
  color: var(--d-accent);
  font-weight: 600;
}

/* Theme Galleries */
.agy-gallery {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 5px;
}
.agy-sub-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 7px 0 4px;
}
.agy-sub-head:first-child {
  margin-top: 0;
}
.agy-swatch-card {
  display: flex;
  flex-direction: column;
  padding: 4px;
  border-radius: 9px;
  border: 1px solid var(--d-divider);
  background: var(--d-bg-subtle);
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  color: var(--d-ink);
  transition: border-color 140ms ease, background-color 140ms ease, box-shadow 140ms ease;
}
.agy-swatch-card:hover {
  border-color: var(--d-border);
  background: var(--d-hover);
}
.agy-swatch-card[aria-pressed="true"] {
  border-color: var(--d-accent);
  box-shadow: 0 0 0 1px var(--d-accent);
  background: var(--d-accent-soft);
}
.agy-mini-win {
  width: 100%;
  height: 33px;
  border-radius: 6px;
  overflow: hidden;
  display: flex;
  border: 1px solid rgba(127, 127, 127, 0.22);
}
.agy-mini-rail {
  width: 30%;
  height: 100%;
  padding: 5px 4px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  border-right: 1px solid rgba(127, 127, 127, 0.16);
}
.agy-mini-bar {
  height: 3.5px;
  border-radius: 2px;
}
.agy-mini-canvas {
  flex: 1;
  padding: 5px 6px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.agy-mini-top-lines {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.agy-mini-line-row {
  display: flex;
  align-items: center;
  gap: 3px;
}
.agy-mini-line {
  height: 3px;
  border-radius: 2px;
  opacity: 0.30;
}
.agy-mini-code-pill {
  height: 5px;
  width: 24px;
  border-radius: 2px;
}
.agy-mini-composer {
  height: 11px;
  border-radius: 4px;
  padding: 0 4px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 1px solid rgba(127, 127, 127, 0.20);
}
.agy-mini-dot {
  width: 5px;
  height: 5px;
  border-radius: 999px;
}
.agy-swatch-meta {
  padding: 4px 2px 1px;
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
.agy-season-pill {
  font-size: 9.5px;
  font-weight: 600;
  line-height: 1;
  padding: 2.5px 5px;
  border-radius: 999px;
  flex-shrink: 0;
}

/* Full-width Featured Special Theme Cards */
.agy-special-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.agy-featured-card {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 5px;
  border-radius: 10px;
  border: 1px solid var(--d-divider);
  background: var(--d-bg-subtle);
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  color: var(--d-ink);
  transition: border-color 140ms ease, background-color 140ms ease, box-shadow 140ms ease;
}
.agy-featured-card:hover {
  border-color: var(--d-border);
  background: var(--d-hover);
}
.agy-featured-card[aria-pressed="true"] {
  border-color: var(--d-accent);
  box-shadow: 0 0 0 1px var(--d-accent);
  background: var(--d-accent-soft);
}
.agy-featured-mini {
  width: 104px;
  height: 41px;
  flex-shrink: 0;
  position: relative;
}
.agy-featured-mini .agy-mini-top-lines {
  padding-right: 15px;
}
.agy-featured-star-mark {
  position: absolute;
  top: 4px;
  right: 4px;
  pointer-events: none;
}
.agy-featured-pill {
  color: var(--pill-light, var(--d-accent));
  background: color-mix(in srgb, var(--pill-light, var(--d-accent)) 14%, transparent);
}
.agy-root[data-tone="dark"] .agy-featured-pill {
  color: var(--pill-dark, var(--pill-light, var(--d-accent)));
  background: color-mix(in srgb, var(--pill-dark, var(--pill-light, var(--d-accent))) 18%, transparent);
}
.agy-featured-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.agy-featured-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.agy-featured-desc {
  font-size: 10px;
  line-height: 1.38;
  color: var(--d-ink-3);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Segmented controls */
.agy-control-label {
  font-size: 11.5px;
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
.agy-seg-compact {
  min-width: 162px;
}
.agy-seg-btn {
  height: 23px;
  padding: 0 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--d-ink-2);
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
}
.agy-seg-btn:hover {
  color: var(--d-ink);
}
.agy-seg-btn[aria-pressed="true"] {
  background: var(--d-pill);
  color: var(--d-ink);
  box-shadow: var(--d-pill-shadow);
  font-weight: 600;
}

/* Scene Preset Row (4 Glass Scenes) */
.agy-scene-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 5px;
  margin-bottom: 9px;
}
.agy-scene-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  padding: 5px 4px;
  border-radius: 8px;
  border: 1px solid var(--d-divider);
  background: var(--d-bg-subtle);
  color: var(--d-ink);
  font-family: inherit;
  cursor: pointer;
  transition: border-color 130ms ease, background-color 130ms ease;
}
.agy-scene-btn:hover {
  border-color: var(--d-border);
  background: var(--d-hover);
}
.agy-scene-btn[aria-pressed="true"] {
  border-color: var(--d-accent);
  background: var(--d-accent-soft);
  box-shadow: 0 0 0 1px var(--d-accent);
}
.agy-scene-name {
  font-size: 11px;
  font-weight: 600;
}
.agy-scene-pct {
  font-size: 9.5px;
  color: var(--d-ink-3);
  font-variant-numeric: tabular-nums;
}

/* Collapsible Panel Groups (11 Panels grouped into 3 Spatial Zones) */
.agy-group-card {
  border: 1px solid var(--d-divider);
  border-radius: 10px;
  background: var(--d-bg-subtle);
  overflow: hidden;
}
.agy-group-card + .agy-group-card {
  margin-top: 7px;
}
.agy-group-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 9px;
  border: 0;
  background: transparent;
  color: var(--d-ink);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}
.agy-group-head:hover {
  background: var(--d-hover);
}
.agy-group-head-left {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.agy-group-count {
  font-size: 10px;
  font-weight: 500;
  color: var(--d-ink-3);
}
.agy-mod-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--d-accent);
  display: none;
}
.agy-group-head[data-modified="true"] .agy-mod-dot {
  display: inline-block;
}
.agy-group-body {
  padding: 0 7px 7px;
}
.agy-group-body[hidden] {
  display: none;
}

/* Per-Panel Soft-Light Glass 2-Column Micro-Card Grid */
.agy-glass-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.agy-glass-tile {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 6px 8px 5px;
  border-radius: 8px;
  border: 1px solid var(--d-divider);
  background: var(--d-bg-subtle);
  transition: border-color 130ms ease, background-color 130ms ease;
}
.agy-glass-tile:hover {
  border-color: var(--d-accent);
  background: var(--d-hover);
}
.agy-glass-tile-wide {
  grid-column: 1 / -1;
}
.agy-glass-tile .agy-control-label {
  font-size: 11px;
}
.agy-glass-tile .agy-slider-val {
  font-size: 10.5px;
}
.agy-glass-tile .agy-range {
  margin: 2px 0 0;
}

/* Quick Accent Swatch Dots */
.agy-accent-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 10px;
  padding: 6px 8px;
  border-radius: 9px;
  border: 1px solid var(--d-divider);
  background: var(--d-bg-subtle);
}
.agy-accent-dot {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  border: 2px solid transparent;
  padding: 2px;
  background: transparent;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 130ms ease, border-color 130ms ease;
}
.agy-accent-dot:hover {
  transform: scale(1.1);
}
.agy-accent-dot[aria-pressed="true"] {
  border-color: var(--d-ink);
}
.agy-accent-dot-inner {
  width: 100%;
  height: 100%;
  border-radius: 999px;
  display: block;
}

/* Custom Color Studio 2x3 Grid */
.agy-color-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.agy-color-tile {
  position: relative;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 7px;
  border-radius: 8px;
  border: 1px solid var(--d-divider);
  background: var(--d-bg-subtle);
}
.agy-color-tile[data-custom="true"] {
  border-color: var(--d-accent);
}
.agy-color-well {
  position: relative;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid rgba(127, 127, 127, 0.30);
  flex-shrink: 0;
}
.agy-color-input {
  position: absolute;
  inset: -6px;
  width: calc(100% + 12px);
  height: calc(100% + 12px);
  border: 0;
  padding: 0;
  cursor: pointer;
  background: transparent;
}
.agy-color-meta {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.agy-color-name {
  font-size: 11px;
  font-weight: 600;
  color: var(--d-ink);
  line-height: 1.25;
}
.agy-hex-input {
  width: 100%;
  height: 18px;
  padding: 0 3px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--d-ink-2);
  font-family: "JetBrains Mono", Consolas, monospace;
  font-size: 10.5px;
  outline: none;
}
.agy-hex-input:focus {
  background: var(--d-input-bg);
  color: var(--d-ink);
  box-shadow: 0 0 0 1px var(--d-accent);
}
.agy-color-reset {
  width: 18px;
  height: 18px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--d-ink-3);
  font-size: 11px;
  cursor: pointer;
  display: none;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.agy-color-tile[data-custom="true"] .agy-color-reset {
  display: inline-flex;
}
.agy-color-reset:hover {
  background: var(--d-hover);
  color: var(--d-danger);
}

/* Save Custom Theme Row & Saved Chips */
.agy-save-row {
  display: flex;
  align-items: center;
  gap: 6px;
}
.agy-text-input {
  flex: 1;
  min-width: 0;
  height: 27px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid var(--d-border);
  background: var(--d-input-bg);
  color: var(--d-ink);
  font-family: inherit;
  font-size: 11.5px;
  outline: none;
}
.agy-text-input:focus {
  border-color: var(--d-accent);
}
.agy-saved-list {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.agy-saved-empty {
  padding: 16px 10px;
  border-radius: 9px;
  border: 1px dashed var(--d-border);
  text-align: center;
  font-size: 11px;
  color: var(--d-ink-3);
}
.agy-saved-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 6px 4px 8px;
  border-radius: 999px;
  border: 1px solid var(--d-border);
  background: var(--d-bg-subtle);
  font-size: 11px;
  color: var(--d-ink);
  cursor: pointer;
  max-width: 100%;
}
.agy-saved-chip:hover {
  border-color: var(--d-accent);
  background: var(--d-accent-soft);
}
.agy-saved-chip[data-active="true"] {
  border-color: var(--d-accent);
  background: var(--d-accent-soft);
  box-shadow: 0 0 0 1px var(--d-accent);
  font-weight: 600;
}
.agy-chip-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 165px;
}
.agy-chip-meta {
  font-size: 9.5px;
  color: var(--d-ink-3);
  flex-shrink: 0;
}
.agy-saved-dots {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}
.agy-saved-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  border: 1px solid rgba(127, 127, 127, 0.25);
}
.agy-saved-del {
  width: 22px;
  height: 22px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--d-ink-3);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  font-size: 13px;
  line-height: 1;
  flex-shrink: 0;
}
.agy-saved-del:hover {
  background: var(--d-danger-soft);
  color: var(--d-danger);
}

/* Custom Wallpaper Upload Panel & Thumbnails */
.agy-wp-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}
.agy-wp-file-input {
  display: none;
}
.agy-wp-chip {
  padding: 3px 4px 3px 4px;
  gap: 6px;
}
.agy-wp-thumb {
  width: 26px;
  height: 18px;
  border-radius: 5px;
  border: 1px solid rgba(127, 127, 127, 0.28);
  background-color: var(--d-track);
  background-size: cover;
  background-position: center;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--d-ink-3);
  flex-shrink: 0;
  overflow: hidden;
}
.agy-wp-size {
  font-size: 9.5px;
  color: var(--d-ink-3);
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

/* Pattern & Decor Preview Grids */
.agy-pattern-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.agy-decor-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 5px;
}
.agy-decor-wide-list {
  margin-top: 6px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.agy-decor-wide-card {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid var(--d-divider);
  background: var(--d-bg-subtle);
  color: var(--d-ink);
  cursor: pointer;
  font-family: inherit;
  text-align: left;
}
.agy-decor-wide-card:hover {
  border-color: var(--d-border);
  background: var(--d-hover);
}
.agy-decor-wide-card[aria-pressed="true"] {
  border-color: var(--d-accent);
  box-shadow: 0 0 0 1px var(--d-accent);
  background: var(--d-accent-soft);
}
.agy-decor-wide-thumb {
  width: 68px;
  height: 28px;
  flex-shrink: 0;
  border-radius: 5px;
  border: 1px solid var(--d-border);
  background-color: var(--d-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  color: var(--d-ink-2);
}
.agy-decor-wide-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.agy-decor-wide-sub {
  font-size: 10px;
  color: var(--d-ink-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.agy-pill-toggle {
  height: 24px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid var(--d-border);
  background: var(--d-bg-subtle);
  color: var(--d-ink-2);
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 500;
  cursor: pointer;
}
.agy-pill-toggle:hover {
  background: var(--d-hover);
  color: var(--d-ink);
}
.agy-pattern-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 5px;
  border-radius: 8px;
  border: 1px solid var(--d-divider);
  background: var(--d-bg-subtle);
  color: var(--d-ink);
  cursor: pointer;
  font-family: inherit;
}
.agy-pattern-card:hover {
  border-color: var(--d-border);
  background: var(--d-hover);
}
.agy-pattern-card[aria-pressed="true"] {
  border-color: var(--d-accent);
  box-shadow: 0 0 0 1px var(--d-accent);
  background: var(--d-accent-soft);
}
.agy-pattern-thumb {
  width: 100%;
  height: 28px;
  border-radius: 5px;
  border: 1px solid var(--d-border);
  background-color: var(--d-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  color: var(--d-ink-2);
}
.agy-pattern-name {
  font-size: 10.5px;
  font-weight: 500;
  color: var(--d-ink);
  white-space: nowrap;
}

/* Sliders */
.agy-slider-group {
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.agy-slider-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.agy-slider-row[data-muted="true"] {
  opacity: 0.45;
}
.agy-slider-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.agy-slider-val {
  min-height: 20px;
  font-size: 11px;
  font-weight: 500;
  color: var(--d-ink-2);
  font-variant-numeric: tabular-nums;
  border: 0;
  background: transparent;
  padding: 1px 5px;
  border-radius: 999px;
  font-family: inherit;
  display: inline-flex;
  align-items: center;
}
.agy-slider-val[data-modified="true"] {
  color: var(--d-accent);
  background: var(--d-accent-soft);
  font-weight: 600;
  cursor: pointer;
}
.agy-slider-val[data-modified="true"]:hover {
  filter: brightness(0.96);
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
  margin: 3px 0 1px;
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
}
.agy-range:disabled {
  cursor: not-allowed;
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
.agy-switch-sub {
  font-size: 10px;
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
  transition: background-color 140ms ease;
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
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
  transition: transform 140ms ease;
}
.agy-switch[aria-checked="true"] .agy-switch-knob {
  transform: translateX(15px);
}

/* Selects & Buttons */
.agy-font-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
  margin-top: 9px;
}
.agy-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.agy-select {
  width: 100%;
  height: 27px;
  padding: 0 7px;
  border-radius: 7px;
  border: 1px solid var(--d-border);
  background: var(--d-input-bg);
  color: var(--d-ink);
  font-family: inherit;
  font-size: 11px;
  outline: none;
  cursor: pointer;
}
.agy-select:focus {
  border-color: var(--d-accent);
}

.agy-fold-btn {
  width: 100%;
  min-height: 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px 0;
  border: 0;
  background: transparent;
  color: var(--d-ink-2);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
}
.agy-fold-btn:hover {
  color: var(--d-ink);
}
.agy-fold-body {
  margin-top: 9px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.agy-fold-body[hidden] {
  display: none;
}

.agy-textarea {
  width: 100%;
  min-height: 76px;
  padding: 7px 8px;
  border-radius: 7px;
  border: 1px solid var(--d-border);
  background: var(--d-input-bg);
  color: var(--d-ink);
  font-family: "JetBrains Mono", Consolas, monospace;
  font-size: 11px;
  line-height: 1.45;
  resize: vertical;
  outline: none;
}
.agy-textarea:focus {
  border-color: var(--d-accent);
}

.agy-btn-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.agy-btn {
  height: 27px;
  padding: 0 10px;
  border-radius: 7px;
  border: 1px solid var(--d-border);
  background: var(--d-bg-subtle);
  color: var(--d-ink);
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
}
.agy-btn:hover:not(:disabled) {
  background: var(--d-hover);
}
.agy-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.agy-btn-primary {
  background: var(--d-accent);
  border-color: var(--d-accent);
  color: var(--d-accent-fg);
  font-weight: 600;
}
.agy-btn-primary:hover:not(:disabled) {
  filter: brightness(1.06);
  background: var(--d-accent);
}
.agy-btn-danger {
  color: var(--d-danger);
  border-color: rgba(220, 38, 38, 0.34);
  background: transparent;
}
.agy-btn-danger:hover {
  background: var(--d-danger-soft);
}
.agy-btn-danger[data-confirm="true"] {
  background: var(--d-danger);
  border-color: var(--d-danger);
  color: #ffffff;
  font-weight: 600;
}

.agy-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 13px;
  border-top: 1px solid var(--d-divider);
  background: var(--d-bg-subtle);
  font-size: 10.5px;
  color: var(--d-ink-3);
  flex-shrink: 0;
}
.agy-status {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.agy-status[data-kind="error"] {
  color: var(--d-danger);
}
.agy-status[data-kind="ok"] {
  color: var(--d-accent);
}

/* Keyboard focus-visible accessibility rings */
button:focus-visible,
.agy-saved-chip:focus-visible,
.agy-select:focus-visible {
  outline: 2px solid var(--d-accent);
  outline-offset: 1px;
}
.agy-range:focus-visible::-webkit-slider-thumb {
  box-shadow: 0 0 0 3px var(--d-accent-soft), 0 1px 3px var(--d-thumb-ring);
}
`;

export function buildDrawerExpression({
  bindingName = '__agyPureThemeCall',
  initialState = {},
} = {}) {
  const hasWallpaper = Boolean(
    initialState?.hasWallpaper
    ?? (initialState?.config?.wallpaper === 'custom' && initialState?.config?.wallpaperPath),
  );
  const drawerGlass = initialState?.drawerGlass
    || resolveDrawerGlassVariants(initialState?.config || {}, { hasWallpaper });

  const payload = {
    bindingName,
    hostId: DRAWER_HOST_ID,
    triggerAttr: TRIGGER_ATTR,
    triggerStyleId: TRIGGER_STYLE_ID,
    triggerCss: NATIVE_TRIGGER_CSS,
    css: DRAWER_CSS,
    presets: initialState.presets || getPresetCatalog(),
    patterns: initialState.patterns || getPatternCatalog(),
    decorPacks: initialState.decorPacks || getDecorCatalog(),
    quickAccents: initialState.quickAccents || QUICK_ACCENTS,
    defaults: {
      glass: DEFAULT_GLASS_OPACITY,
      overlay: DEFAULT_OVERLAY_GLASS_OPACITY,
      drawer: DEFAULT_DRAWER_GLASS_OPACITY,
    },
    drawerGlass,
    initialState: {
      ...initialState,
      drawerGlass,
    },
  };

  return `(() => {
  const CFG = ${JSON.stringify(payload)};
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const DRAWER_VER = '4.5.0';
  const existingHost = document.getElementById(CFG.hostId);
  if (
    existingHost &&
    existingHost.getAttribute('data-agy-drawer-ver') === DRAWER_VER &&
    typeof window.__agyPureThemeUpdateDrawer === 'function'
  ) {
    window.__agyPureThemeUpdateDrawer(CFG.initialState);
    return { mounted: false, updated: true };
  }
  if (existingHost) {
    try { window.__agyPureThemeDrawerCleanup?.(); } catch {}
    try { existingHost.remove(); } catch {}
  }

  const mountDrawer = () => {
    if (!document.body) return false;
    if (document.getElementById(CFG.hostId) && typeof window.__agyPureThemeUpdateDrawer === 'function') {
      window.__agyPureThemeUpdateDrawer(CFG.initialState);
      return true;
    }

    const state = {
      config: Object.assign({}, CFG.initialState?.config || {}),
      presets: Array.isArray(CFG.initialState?.presets) ? CFG.initialState.presets : CFG.presets,
      patterns: Array.isArray(CFG.initialState?.patterns) ? CFG.initialState.patterns : CFG.patterns,
      decorPacks: Array.isArray(CFG.initialState?.decorPacks) ? CFG.initialState.decorPacks : CFG.decorPacks,
      quickAccents: Array.isArray(CFG.initialState?.quickAccents) ? CFG.initialState.quickAccents : CFG.quickAccents,
      wallpapers: Array.isArray(CFG.initialState?.wallpapers) ? CFG.initialState.wallpapers : [],
      customCss: typeof CFG.initialState?.customCss === 'string' ? CFG.initialState.customCss : '',
      uiFonts: Array.isArray(CFG.initialState?.uiFonts) ? CFG.initialState.uiFonts : [{ label: 'System Default', value: '' }],
      monoFonts: Array.isArray(CFG.initialState?.monoFonts) ? CFG.initialState.monoFonts : [{ label: 'System Default', value: '' }],
      drawerGlass: CFG.initialState?.drawerGlass || CFG.drawerGlass || null,
      open: false,
      activeTab: 'themes',
      themeFilter: 'all',
      bgMode: (CFG.initialState?.config?.wallpaper === 'custom') ? 'custom' : 'pattern',
      groupOpen: { chrome: false, chat: true, overlay: false },
      lastDecorPack: (CFG.initialState?.config?.decorPack && CFG.initialState.config.decorPack !== 'none')
        ? CFG.initialState.config.decorPack
        : 'botanical',
      advancedOpen: false,
      resetConfirm: false,
      cssDirty: false,
      lastGalleryTone: null,
      lastGalleryLang: null,
      lastPresetsSig: '',
      lastLocaleLang: '',
      lastAccentsSig: '',
      lastWallpapersSig: '',
      lastSavedSig: '',
      lastUiFontsSig: '',
      lastMonoFontsSig: '',
    };

    const I18N = {
      zh: {
        triggerAria: 'AGY Pure Theme 主题配色工坊 (Alt+Shift+T)',
        triggerTitle: '主题配色工坊 (Alt+Shift+T)',
        panelAria: 'AGY Pure Theme 主题配色工坊',
        defaultPresetLabel: '晴空浅蓝',
        langToggleText: 'EN',
        langToggleTitle: 'Switch to English / 切换英文界面',
        langToggleAria: '切换为英文界面',
        compare: '对比原版',
        resume: '恢复主题',
        compareTitle: '临时恢复 Antigravity 原版外观对比效果',
        closeAria: '关闭',
        modeLabel: '明暗模式',
        modeSystem: '跟随系统',
        modeLight: '浅色',
        modeDark: '深色',
        toneLight: '浅色',
        toneDark: '深色',
        pausedStatus: '已暂停 · 当前为原版外观',
        tabThemes: '主题',
        tabMaterial: '材质',
        tabColors: '配色',
        tabAppearance: '外观',
        filterAll: '全部',
        filterClassic: '经典',
        filterSeason: '四季',
        filterSpecial: '典藏',
        filterSaved: '我的方案',
        classicTitle: '精选纯色 · 经典 6 套',
        classicBadge: '语义绿代码',
        seasonTitle: '春夏秋冬 · 四季主题',
        seasonTag: '淡雅季节风物',
        specialTitle: '特别限定 · 典藏双态',
        specialTag: '零深蓝 · 昼夜双态',
        specialBadgeFallback: '限定',
        savedTitle: '我的完整外观方案',
        savedTag: '含壁纸与11面板透明度',
        savedEmpty: '暂无已保存方案 — 调整好主题、壁纸与面板透明度后，点击下方即可保存完整快照',
        savePlaceholder: '命名并保存当前完整方案...',
        saveBtn: '保存方案',
        savedMetaDark: '深',
        savedMetaLight: '浅',
        savedMetaAuto: '自动',
        savedMetaWp: '壁纸',
        savedChipTitle: name => '点击应用完整方案「' + name + '」',
        savedDelAria: name => '删除方案 ' + name,
        bgTitle: '画布背景',
        bgPattern: '纯色底纹',
        bgCustom: '自定义图片',
        patternOpacity: '底纹浓度',
        chooseWpBtn: '选择本地图片...',
        wpHint: 'PNG / JPG / WEBP ≤ 10 MB',
        wpChipTitle: name => '点击设为背景图：' + name,
        wpDelAria: name => '删除背景图 ' + name,
        wpScrim: '背景遮罩浓度（0% 原图 ~ 100% 纯底色）',
        wpBlur: '背景图片柔焦',
        glassResponseTitle: 'AI 回复文字柔光玻璃',
        glassResponseSub: '给 AI 回复正文加上柔光玻璃蒙版（共用「回复卡片引用」透明度，深浅色通用）',
        glassTitle: '全界面柔光玻璃（11 面板独立调节）',
        glassResetBtn: '恢复默认',
        glassResetTitle: '将全部 11 面板与模糊恢复为出厂推荐值（正文 52% / 浮层抽屉 100% / 0 px）',
        glassDesc: '悬停滑块可高亮定位界面面板 · 双击滑块恢复默认 · 支持 0% 全透 ~ 100% 完全不透',
        glassBlur: '全局柔光模糊（0 px 清透基准，全 11 面板同步）',
        sceneAiry: '清透',
        sceneBalanced: '均衡',
        sceneSteady: '稳重',
        sceneSolid: '实底',
        sceneTitle: pct => '一键将全部 11 面板设为 ' + pct + '%',
        groupChrome: '界面框架',
        groupChat: '对话与内容',
        groupOverlay: '终端与浮层',
        groupModTip: '此分组有自定义浓度',
        dblResetSuffix: '（双击滑块恢复默认）',
        sliderResetTip: '点击或双击滑块恢复默认',
        sliderClickReset: val => '点击恢复默认 (' + val + ')',
        sliderAtDefault: '当前为默认值',
        panels: {
          glassTitlebarOpacity: ['顶部标题栏', '窗口最顶部菜单与标题栏'],
          glassToolbarOpacity: ['工作区工具栏', '对话顶部面包屑与文档工具栏'],
          glassSidebarOpacity: ['左侧边栏', '左侧对话列表与工作区导航栏'],
          glassRightPanelOpacity: ['右侧概览面板', '右侧 Overview 与辅助分栏'],
          glassBubbleOpacity: ['我发的消息框', '用户发送的聊天消息气泡'],
          glassComposerOpacity: ['底部输入栏', '底部悬浮消息输入框卡片'],
          glassCardsOpacity: ['回复卡片引用', '步骤计划、变更文件卡、引用块与提示块'],
          glassCodeOpacity: ['代码块与表格', 'Markdown 代码块与数据表格'],
          glassTerminalOpacity: ['底部终端面板', '底部内嵌终端与后台运行任务面板'],
          glassOverlayOpacity: ['悬浮菜单弹窗', '斜杠 / 指令弹窗、模型选择、右键菜单与弹窗'],
          glassDrawerOpacity: ['本设置面板（配色工坊抽屉）', '当前 AGY Pure Theme 设置抽屉'],
        },
        colorsTitle: '快捷强调色与 6 通道精调',
        clearColorsBtn: '清除自定义色',
        colorsDesc: '全部 6 个颜色通道均实时生效（含左侧边栏玻璃底色），单项右侧 × 可单独还原',
        colorFields: {
          canvas: '主画布背景',
          sidebar: '左侧边栏',
          accent: '强调主题色',
          surface: '气泡与面板',
          codeColor: '行内代码色',
          foreground: '主文字颜色',
        },
        colorResetOneTitle: '还原此项默认色',
        colorResetOneAria: label => '还原' + label + '默认色',
        saveSnapshotTitle: '保存完整外观方案',
        saveSnapshotDesc: '同时记住配色、壁纸、11 面板透明度、装饰与字体，随时一键切换',
        decorTitle: '装饰图案组件',
        decorSub: '画布左上角、输入框角标、侧栏与分隔线轻线稿点缀',
        typoTitle: '可读性与排版字体',
        sidebarAccentsTitle: '侧边栏与面板分色图标',
        sidebarAccentsSub: '区分新建、自动化、置顶、5 色项目组、运行态及标题层次',
        cornerRadius: '圆角弧度',
        proseLineHeight: '正文行距',
        uiFontLabel: '界面字体',
        monoFontLabel: '等宽字体',
        systemDefaultFont: '系统默认',
        customFontSuffix: ' (自定义)',
        advancedTitle: '高级与自定义 CSS',
        showTriggerTitle: '显示顶栏主题按钮',
        showTriggerSub: '隐藏后仍可用 Alt+Shift+T 打开',
        customCssLabel: '自定义 CSS (custom.css)',
        customCssPlaceholder: '/* 可选 custom.css（自动拦截外链） */',
        saveCssBtn: '保存 CSS',
        resetBtn: '恢复全部默认',
        resetBtnConfirm: '再次点击确认重置',
        resetBtnTitle: '恢复出厂默认外观（已保存的方案与本地壁纸文件会保留）',
        statusSaved: '已保存',
        statusSnapshotSaved: '已保存完整外观方案',
        statusSnapshotDeleted: '已删除方案',
        statusWpImporting: '正在导入本地背景图...',
        statusWpApplied: '已应用自定义背景图',
        statusWpReadError: '读取本地图片失败',
        statusWpRemoved: '已移除本地背景图',
        statusCssApplied: 'custom.css 已生效',
        statusResetDone: '已恢复默认外观（已保存方案已保留）',
        statusLangSwitched: '已切换为简体中文',
        errTimeout: '同步超时，请重试',
        errBinding: '主题服务正在重连，请稍候再试',
        errSizeLimit: '图片体积超过 10 MB 限制',
        errInvalidImage: '图片数据格式无效',
        errUnsupportedFormat: '仅支持 PNG、JPG、WEBP 格式的本地图片',
        errMagicMismatch: '图片内容与格式不匹配，请选择有效的 PNG / JPG / WEBP 图片',
        errPathUnsafe: '目标路径超出壁纸目录安全范围',
        errGeneric: '操作未完成，请重试',
      },
      en: {
        triggerAria: 'AGY Pure Theme Studio (Alt+Shift+T)',
        triggerTitle: 'Theme Studio (Alt+Shift+T)',
        panelAria: 'AGY Pure Theme Studio',
        defaultPresetLabel: 'Sky Breeze',
        langToggleText: '中文',
        langToggleTitle: '切换为简体中文 / Switch to Chinese',
        langToggleAria: 'Switch to Chinese UI',
        compare: 'Compare',
        resume: 'Resume',
        compareTitle: 'Temporarily pause theme to compare with native Antigravity UI',
        closeAria: 'Close',
        modeLabel: 'Appearance',
        modeSystem: 'System',
        modeLight: 'Light',
        modeDark: 'Dark',
        toneLight: 'Light',
        toneDark: 'Dark',
        pausedStatus: 'Paused · Native Appearance',
        tabThemes: 'Themes',
        tabMaterial: 'Glass',
        tabColors: 'Colors',
        tabAppearance: 'Style',
        filterAll: 'All',
        filterClassic: 'Classic',
        filterSeason: 'Seasons',
        filterSpecial: 'Collector',
        filterSaved: 'Saved',
        classicTitle: 'Curated Solid · 6 Classics',
        classicBadge: 'Green Code',
        seasonTitle: 'Four Seasons Collection',
        seasonTag: 'Seasonal Palettes',
        specialTitle: 'Collector · Dual-Mode',
        specialTag: 'Zero Navy · Day & Night',
        specialBadgeFallback: 'Special',
        savedTitle: 'Saved Full Snapshots',
        savedTag: 'Wallpaper & 11-Panel Glass',
        savedEmpty: 'No saved snapshots yet — tune your theme, wallpaper & glass, then save a full snapshot below',
        savePlaceholder: 'Name & save full snapshot...',
        saveBtn: 'Save',
        savedMetaDark: 'Dark',
        savedMetaLight: 'Light',
        savedMetaAuto: 'Auto',
        savedMetaWp: 'Img',
        savedChipTitle: name => 'Apply full snapshot "' + name + '"',
        savedDelAria: name => 'Delete snapshot ' + name,
        bgTitle: 'Canvas Background',
        bgPattern: 'Patterns',
        bgCustom: 'Wallpaper',
        patternOpacity: 'Pattern Opacity',
        chooseWpBtn: 'Choose Image...',
        wpHint: 'PNG / JPG / WEBP ≤ 10 MB',
        wpChipTitle: name => 'Set wallpaper: ' + name,
        wpDelAria: name => 'Delete wallpaper ' + name,
        wpScrim: 'Wallpaper Scrim (0% Raw ~ 100% Solid)',
        wpBlur: 'Wallpaper Blur',
        glassResponseTitle: 'AI Reply Soft-Light Glass',
        glassResponseSub: 'Wrap AI reply text in soft-light glass (shares Cards & Quotes opacity in Light & Dark)',
        glassTitle: 'Soft-Light Glass (11 Panels)',
        glassResetBtn: 'Reset',
        glassResetTitle: 'Reset all 11 panels & blur to defaults (52% workspace / 100% overlays & drawer / 0 px)',
        glassDesc: 'Hover a slider to highlight its panel · Double-click to reset · 0% Clear to 100% Solid',
        glassBlur: 'Global Glass Blur (0 px crisp default, all 11 panels)',
        sceneAiry: 'Airy',
        sceneBalanced: 'Balanced',
        sceneSteady: 'Steady',
        sceneSolid: 'Solid',
        sceneTitle: pct => 'Set all 11 panels to ' + pct + '% opacity',
        groupChrome: 'Window Chrome',
        groupChat: 'Chat & Content',
        groupOverlay: 'Terminal & Overlays',
        groupModTip: 'Customized opacity in this group',
        dblResetSuffix: ' (double-click slider to reset)',
        sliderResetTip: 'Click value or double-click slider to reset',
        sliderClickReset: val => 'Click to reset (' + val + ')',
        sliderAtDefault: 'Default value',
        panels: {
          glassTitlebarOpacity: ['Titlebar', 'Top window menu & title bar'],
          glassToolbarOpacity: ['Toolbar', 'Workspace breadcrumb & document toolbar'],
          glassSidebarOpacity: ['Left Sidebar', 'Conversation list & workspace navigation'],
          glassRightPanelOpacity: ['Right Overview', 'Right Overview & auxiliary pane'],
          glassBubbleOpacity: ['User Bubble', 'Your outgoing chat message bubble'],
          glassComposerOpacity: ['Composer', 'Floating bottom message input box'],
          glassCardsOpacity: ['Cards & Quotes', 'Plan steps, changed files, quotes & callouts'],
          glassCodeOpacity: ['Code & Tables', 'Markdown code blocks & data tables'],
          glassTerminalOpacity: ['Terminal', 'Embedded bottom terminal & task panel'],
          glassOverlayOpacity: ['Menus & Popups', 'Slash / command popups, model picker & menus'],
          glassDrawerOpacity: ['This Panel (Theme Studio Drawer)', 'Current AGY Pure Theme Studio drawer'],
        },
        colorsTitle: 'Quick Accents & 6 Color Channels',
        clearColorsBtn: 'Clear Custom',
        colorsDesc: 'All 6 channels update live (including sidebar glass tint). Click × to reset one.',
        colorFields: {
          canvas: 'Main Canvas',
          sidebar: 'Left Sidebar',
          accent: 'Accent Color',
          surface: 'Bubble & Cards',
          codeColor: 'Inline Code',
          foreground: 'Primary Text',
        },
        colorResetOneTitle: 'Reset channel to preset default',
        colorResetOneAria: label => 'Reset ' + label + ' to default',
        saveSnapshotTitle: 'Save Full Snapshot',
        saveSnapshotDesc: 'Saves colors, wallpaper, all 11 panel opacities, decor & fonts for 1-click recall',
        decorTitle: 'Vector Decor Accents',
        decorSub: 'Subtle line-art in canvas corner, composer badge, sidebar & dividers',
        typoTitle: 'Readability & Typography',
        sidebarAccentsTitle: 'Color-Coded Sidebar Icons',
        sidebarAccentsSub: 'Color tags for new chat, automations, pinned, 5 project groups & active runs',
        cornerRadius: 'Corner Radius',
        proseLineHeight: 'Line Height',
        uiFontLabel: 'UI Font',
        monoFontLabel: 'Mono Font',
        systemDefaultFont: 'System Default',
        customFontSuffix: ' (Custom)',
        advancedTitle: 'Advanced & Custom CSS',
        showTriggerTitle: 'Show Toolbar Button',
        showTriggerSub: 'Alt+Shift+T still opens Studio when hidden',
        customCssLabel: 'Custom CSS (custom.css)',
        customCssPlaceholder: '/* Optional custom.css (remote URLs stripped) */',
        saveCssBtn: 'Save CSS',
        resetBtn: 'Reset to Defaults',
        resetBtnConfirm: 'Click Again to Confirm',
        resetBtnTitle: 'Restore factory defaults (saved snapshots & wallpaper files are kept)',
        statusSaved: 'Saved',
        statusSnapshotSaved: 'Full snapshot saved',
        statusSnapshotDeleted: 'Snapshot deleted',
        statusWpImporting: 'Importing wallpaper...',
        statusWpApplied: 'Wallpaper applied',
        statusWpReadError: 'Failed reading local image',
        statusWpRemoved: 'Wallpaper removed',
        statusCssApplied: 'custom.css applied',
        statusResetDone: 'Defaults restored (snapshots kept)',
        statusLangSwitched: 'Switched to English',
        errTimeout: 'Sync timed out, please retry',
        errBinding: 'Theme service reconnecting, please retry',
        errSizeLimit: 'Image exceeds 10 MB limit',
        errInvalidImage: 'Invalid image data format',
        errUnsupportedFormat: 'Only local PNG, JPG, and WEBP images are supported',
        errMagicMismatch: 'Image content does not match format; choose a valid PNG / JPG / WEBP file',
        errPathUnsafe: 'Target path is outside the allowed wallpapers directory',
        errGeneric: 'Action failed, please retry',
      },
    };

    const getLang = () => (state.config?.uiLanguage === 'en' ? 'en' : 'zh');
    const L = () => I18N[getLang()] || I18N.zh;
    const isEn = () => getLang() === 'en';
    const presetDisplayName = p => (isEn() ? (p?.name || p?.label || L().defaultPresetLabel) : (p?.label || p?.name || L().defaultPresetLabel));
    const presetTagline = p => (isEn() ? (p?.taglineEn || p?.tagline || '') : (p?.tagline || p?.taglineEn || ''));
    const presetSeasonTag = p => (isEn() ? (p?.seasonTagEn || p?.seasonTag || '') : (p?.seasonTag || ''));
    const presetBadgeTag = p => (isEn() ? (p?.badgeTagEn || p?.badgeTag || L().specialBadgeFallback) : (p?.badgeTag || L().specialBadgeFallback));
    const itemLabel = x => (isEn() ? (x?.labelEn || x?.label || '') : (x?.label || x?.labelEn || ''));
    const itemDesc = x => (isEn() ? (x?.descEn || x?.desc || '') : (x?.desc || x?.descEn || ''));

    const el = (tag, props = {}, children = []) => {
      const node = document.createElement(tag);
      for (const [k, v] of Object.entries(props)) {
        if (v === undefined || v === null) continue;
        if (k === 'className') node.className = v;
        else if (k === 'text') node.textContent = String(v);
        else if (k === 'style' && typeof v === 'object') {
          for (const [sk, sv] of Object.entries(v)) {
            if (sv === undefined || sv === null) continue;
            if (sk.startsWith('--')) node.style.setProperty(sk, String(sv));
            else node.style[sk] = sv;
          }
        }
        else if (k === 'attrs' && typeof v === 'object') {
          for (const [ak, av] of Object.entries(v)) {
            if (av !== undefined && av !== null) node.setAttribute(ak, String(av));
          }
        } else if (k.startsWith('on') && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else {
          node[k] = v;
        }
      }
      for (const ch of children) {
        if (ch !== null && ch !== undefined) {
          node.appendChild(typeof ch === 'string' ? document.createTextNode(ch) : ch);
        }
      }
      return node;
    };

    const svgEl = (viewBox, size, paths) => {
      const s = document.createElementNS(SVG_NS, 'svg');
      s.setAttribute('viewBox', viewBox);
      s.setAttribute('width', String(size));
      s.setAttribute('height', String(size));
      s.setAttribute('fill', 'none');
      s.setAttribute('stroke', 'currentColor');
      s.setAttribute('stroke-width', '1.75');
      s.setAttribute('stroke-linecap', 'round');
      s.setAttribute('stroke-linejoin', 'round');
      s.setAttribute('aria-hidden', 'true');
      for (const p of paths) {
        const node = document.createElementNS(SVG_NS, p.tag || 'path');
        for (const [k, v] of Object.entries(p)) {
          if (k !== 'tag') node.setAttribute(k, String(v));
        }
        s.appendChild(node);
      }
      return s;
    };

    const makePaletteIcon = (size = 15) => svgEl('0 0 24 24', size, [
      { d: 'M12 3a9 9 0 1 0 0 18h1.4a2.2 2.2 0 0 0 1.6-3.7 1.8 1.8 0 0 1 1.3-3h1.7A4 4 0 0 0 21 10.3C21 6.2 17 3 12 3Z' },
      { tag: 'circle', cx: '7.8', cy: '10.8', r: '1.1', fill: 'currentColor', stroke: 'none' },
      { tag: 'circle', cx: '10.5', cy: '7.5', r: '1.1', fill: 'currentColor', stroke: 'none' },
      { tag: 'circle', cx: '14.5', cy: '7.6', r: '1.1', fill: 'currentColor', stroke: 'none' },
      { tag: 'circle', cx: '17.2', cy: '10.6', r: '1.1', fill: 'currentColor', stroke: 'none' },
    ]);

    const makeCloseIcon = () => svgEl('0 0 24 24', 14, [
      { d: 'M18 6L6 18' },
      { d: 'M6 6l12 12' },
    ]);

    const makePatternPreviewSvg = id => {
      if (id === 'none') {
        return svgEl('0 0 64 24', 46, [{ d: 'M16 12 H48', 'stroke-opacity': '0.32', 'stroke-dasharray': '3 3' }]);
      }
      if (id === 'paper-grain') {
        return svgEl('0 0 64 24', 52, [
          { d: 'M6 7 Q12 5 18 8 M36 6 Q42 8 48 5 M16 17 Q24 15 31 18 M44 16 Q51 14 58 17', 'stroke-width': '1', 'stroke-opacity': '0.52' },
          { tag: 'circle', cx: '26', cy: '9', r: '1.1', fill: 'var(--d-accent)', stroke: 'none' },
          { tag: 'circle', cx: '52', cy: '11', r: '1.0', fill: 'currentColor', 'fill-opacity': '0.45', stroke: 'none' },
        ]);
      }
      if (id === 'notebook-lines') {
        return svgEl('0 0 64 24', 52, [
          { d: 'M4 6 H60 M4 12 H60 M4 18 H60', 'stroke-width': '1', 'stroke-opacity': '0.48' },
          { d: 'M4 12 H24', stroke: 'var(--d-accent)', 'stroke-width': '1.2' },
        ]);
      }
      if (id === 'soft-grid') {
        return svgEl('0 0 64 24', 52, [
          { d: 'M0 8 H64 M0 16 H64 M16 0 V24 M32 0 V24 M48 0 V24', 'stroke-width': '0.9', 'stroke-opacity': '0.42' },
        ]);
      }
      if (id === 'linen-weave') {
        return svgEl('0 0 64 24', 52, [
          { d: 'M4 6 H18 M24 6 H40 M46 6 H60 M10 16 H26 M32 16 H48 M54 16 H62', 'stroke-width': '1', 'stroke-opacity': '0.48' },
          { d: 'M14 2 V12 M34 10 V22 M52 2 V12', stroke: 'var(--d-accent)', 'stroke-width': '1', 'stroke-opacity': '0.65' },
        ]);
      }
      return svgEl('0 0 64 24', 52, [
        { d: 'M16 2 V22', stroke: 'var(--d-accent)', 'stroke-width': '1.6' },
        { d: 'M20 2 V22', 'stroke-width': '0.9', 'stroke-opacity': '0.42' },
        { d: 'M26 8 H54 M26 14 H48', 'stroke-width': '1', 'stroke-opacity': '0.32' },
      ]);
    };

    const makeDecorPreviewSvg = id => {
      if (id === 'none') {
        return svgEl('0 0 48 24', 40, [{ d: 'M12 12 H36', 'stroke-opacity': '0.32', 'stroke-dasharray': '3 3' }]);
      }
      if (id === 'geometric') {
        return svgEl('0 0 48 24', 44, [
          { tag: 'circle', cx: '24', cy: '12', r: '8', 'stroke-width': '1', 'stroke-opacity': '0.45', 'stroke-dasharray': '2 2' },
          { d: 'M24 6 L26 10.2 L30 12 L26 13.8 L24 18 L22 13.8 L18 12 L22 10.2 Z', fill: 'var(--d-accent)', stroke: 'none' },
        ]);
      }
      if (id === 'botanical') {
        return svgEl('0 0 48 24', 44, [
          { d: 'M14 19 C16 10 22 5 34 4 C32 13 25 18 14 19 Z', stroke: 'var(--d-accent)', 'stroke-width': '1.2' },
          { d: 'M14 19 C21 13 27 8 34 4', 'stroke-width': '1', 'stroke-opacity': '0.55' },
        ]);
      }
      if (id === 'constellation') {
        return svgEl('0 0 48 24', 44, [
          { d: 'M10 17 L20 7 L31 15 L39 6', 'stroke-width': '1', 'stroke-opacity': '0.5', 'stroke-dasharray': '2 2' },
          { tag: 'circle', cx: '10', cy: '17', r: '1.8', fill: 'currentColor', stroke: 'none' },
          { tag: 'circle', cx: '20', cy: '7', r: '2.2', fill: 'var(--d-accent)', stroke: 'none' },
          { tag: 'circle', cx: '31', cy: '15', r: '2.0', fill: 'var(--d-accent)', stroke: 'none' },
          { tag: 'circle', cx: '39', cy: '6', r: '1.8', fill: 'currentColor', stroke: 'none' },
        ]);
      }
      if (id === 'spring-blossom') {
        return svgEl('0 0 48 24', 44, [
          { tag: 'circle', cx: '24', cy: '7.2', r: '3.0', fill: 'var(--d-accent)', 'fill-opacity': '0.28', stroke: 'var(--d-accent)', 'stroke-width': '0.9' },
          { tag: 'circle', cx: '28.6', cy: '10.6', r: '3.0', fill: 'var(--d-accent)', 'fill-opacity': '0.28', stroke: 'var(--d-accent)', 'stroke-width': '0.9' },
          { tag: 'circle', cx: '26.8', cy: '16.0', r: '3.0', fill: 'var(--d-accent)', 'fill-opacity': '0.28', stroke: 'var(--d-accent)', 'stroke-width': '0.9' },
          { tag: 'circle', cx: '21.2', cy: '16.0', r: '3.0', fill: 'var(--d-accent)', 'fill-opacity': '0.28', stroke: 'var(--d-accent)', 'stroke-width': '0.9' },
          { tag: 'circle', cx: '19.4', cy: '10.6', r: '3.0', fill: 'var(--d-accent)', 'fill-opacity': '0.28', stroke: 'var(--d-accent)', 'stroke-width': '0.9' },
          { tag: 'circle', cx: '24', cy: '12', r: '1.8', fill: 'var(--d-accent)', stroke: 'none' },
        ]);
      }
      if (id === 'summer-ripple') {
        return svgEl('0 0 48 24', 44, [
          { d: 'M10 17.5 Q17 13.5 24 17.5 T38 17.5', 'stroke-width': '1.1', 'stroke-opacity': '0.58' },
          { d: 'M24 4.5 C27 7.5 27.6 11.2 24 14 C20.4 11.2 21 7.5 24 4.5 Z', fill: 'var(--d-accent)', 'fill-opacity': '0.26', stroke: 'var(--d-accent)', 'stroke-width': '1.05' },
          { d: 'M19.8 13.5 C17.5 12 17.2 9.4 19.4 8.2 C20.8 9.8 21 11.8 19.8 13.5 Z M28.2 13.5 C30.5 12 30.8 9.4 28.6 8.2 C27.2 9.8 27 11.8 28.2 13.5 Z', fill: 'var(--d-accent)', 'fill-opacity': '0.16', stroke: 'var(--d-accent)', 'stroke-width': '0.9' },
        ]);
      }
      if (id === 'autumn-leaf') {
        return svgEl('0 0 48 24', 44, [
          { d: 'M24 16 L24 21', stroke: 'var(--d-accent)', 'stroke-width': '1.2' },
          { d: 'M24 16 L15 7.2 C18 3.6 21.8 3.6 23.4 6.6 L24 8.8 L24.6 6.6 C26.2 3.6 30 3.6 33 7.2 Z', fill: 'var(--d-accent)', 'fill-opacity': '0.24', stroke: 'var(--d-accent)', 'stroke-width': '1.05' },
          { d: 'M24 14.8 L19.6 7.4 M24 14.8 L28.4 7.4', stroke: 'var(--d-accent)', 'stroke-width': '0.75', 'stroke-opacity': '0.55' },
        ]);
      }
      if (id === 'winter-frost') {
        return svgEl('0 0 48 24', 44, [
          { d: 'M24 4 V20 M17.1 8 L30.9 16 M17.1 16 L30.9 8', stroke: 'var(--d-accent)', 'stroke-width': '1.2' },
          { tag: 'circle', cx: '24', cy: '12', r: '2.2', fill: 'var(--d-accent)', stroke: 'none' },
        ]);
      }
      if (id === 'ink-quill') {
        return svgEl('0 0 64 24', 58, [
          { d: 'M14 19 A14 14 0 0 1 31 4', stroke: 'var(--d-sky)', 'stroke-width': '1.05', 'stroke-opacity': '0.68' },
          { d: 'M24.2 16.4 C27.2 14.5 29.5 13 31.8 10.6 L35.6 6.8 L32.8 4 L29 7.8 C26.6 10.1 25.1 12.4 23.2 15.4 Z', fill: 'var(--d-accent)', 'fill-opacity': '0.25', stroke: 'var(--d-accent)', 'stroke-width': '1.15' },
          { d: 'M23.7 15.9 L29.2 10.4', stroke: 'var(--d-accent)', 'stroke-width': '0.95' },
          { tag: 'circle', cx: '30', cy: '9.6', r: '1.15', fill: 'var(--d-sky)', stroke: 'none' },
          { d: 'M23.5 16.4 C31 18.8 39 14.2 48 16.4 C53 17.6 56.5 16.2 59 15.2', stroke: 'var(--d-sky)', 'stroke-width': '1.2', 'stroke-opacity': '0.88' },
          { tag: 'circle', cx: '45.5', cy: '7.5', r: '1.35', fill: 'var(--d-accent)', 'fill-opacity': '0.78', stroke: 'none' },
        ]);
      }
      if (id === 'stellar-astrolabe') {
        return svgEl('0 0 64 24', 58, [
          { tag: 'ellipse', cx: '32', cy: '12', rx: '24', ry: '7.5', transform: 'rotate(-14 32 12)', stroke: 'var(--d-accent)', 'stroke-width': '1', 'stroke-opacity': '0.78' },
          { d: 'M22 6 A5.5 5.5 0 1 0 27.6 14.5 A4.3 4.3 0 1 1 22 6 Z', fill: 'var(--d-warn)', stroke: 'none' },
          { d: 'M41 4.5 L42.4 8.6 L46.5 10 L42.4 11.4 L41 15.5 L39.6 11.4 L35.5 10 L39.6 8.6 Z', fill: 'var(--d-accent)', stroke: 'none' },
          { tag: 'circle', cx: '51', cy: '15.5', r: '1.4', fill: 'var(--d-warn)', stroke: 'none' },
          { tag: 'circle', cx: '13', cy: '14', r: '1.2', fill: 'var(--d-accent)', 'fill-opacity': '0.75', stroke: 'none' },
        ]);
      }
      return svgEl('0 0 48 24', 44, [
        { tag: 'polygon', points: '24,3 35,12 24,21 13,12', stroke: 'var(--d-accent)', 'stroke-width': '1.2' },
        { tag: 'polygon', points: '24,7 29,12 24,17 19,12', fill: 'var(--d-accent)', 'fill-opacity': '0.35', stroke: 'none' },
      ]);
    };

    const formatFriendlyError = rawErr => {
      const tr = L();
      const text = String(rawErr?.message || rawErr || '');
      if (/timed out/i.test(text)) return tr.errTimeout;
      if (/binding unavailable/i.test(text)) return tr.errBinding;
      if (/exceeds|10 MB/i.test(text)) return tr.errSizeLimit;
      if (/数据格式无效|invalid image/i.test(text)) return tr.errInvalidImage;
      if (/仅支持 PNG|unsupported wallpaper|only local png/i.test(text)) return tr.errUnsupportedFormat;
      if (/内容与格式不匹配|does not match format/i.test(text)) return tr.errMagicMismatch;
      if (/超出壁纸目录安全范围|outside.*wallpapers/i.test(text)) return tr.errPathUnsafe;
      return text || tr.errGeneric;
    };

    // RPC transport via CDP Runtime.addBinding
    const pendingRpc = new Map();
    let rpcSeq = 0;

    window.__agyPureThemeResolve = (id, response) => {
      const item = pendingRpc.get(id);
      if (!item) return;
      clearTimeout(item.timer);
      pendingRpc.delete(id);
      item.resolve(response);
    };

    const callRpc = (action, payload, timeoutMs = 12000) => new Promise((resolve, reject) => {
      const fn = window[CFG.bindingName];
      if (typeof fn !== 'function') {
        reject(new Error('Theme daemon binding unavailable'));
        return;
      }
      const id = 'req-' + Date.now().toString(36) + '-' + (++rpcSeq);
      const timer = setTimeout(() => {
        pendingRpc.delete(id);
        reject(new Error('Theme studio request timed out'));
      }, timeoutMs);
      pendingRpc.set(id, { resolve, reject, timer });
      try {
        fn(JSON.stringify({ id, action, payload }));
      } catch (err) {
        clearTimeout(timer);
        pendingRpc.delete(id);
        reject(err);
      }
    });

    const normalizeHex = raw => {
      const s = String(raw || '').trim();
      if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toUpperCase();
      if (/^#[0-9a-fA-F]{3}$/.test(s)) {
        return ('#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]).toUpperCase();
      }
      return '';
    };

    // Host trigger styles
    if (!document.getElementById(CFG.triggerStyleId)) {
      const tStyle = document.createElement('style');
      tStyle.id = CFG.triggerStyleId;
      tStyle.textContent = CFG.triggerCss;
      (document.head || document.documentElement).appendChild(tStyle);
    }

    // Shadow DOM host
    const host = el('div', { id: CFG.hostId, attrs: { 'data-agy-drawer-ver': DRAWER_VER } });
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.appendChild(el('style', { text: CFG.css }));
    const rootWrap = el('div', { className: 'agy-root', attrs: { 'data-tone': 'light' } });
    shadow.appendChild(rootWrap);

    const detectDarkTone = () => {
      const mode = state.config?.themeMode;
      if (mode === 'dark') return true;
      if (mode === 'light') return false;
      const curAttr = document.documentElement?.getAttribute('data-agy-pure-theme');
      if (curAttr === 'dark') return true;
      if (curAttr === 'light') return false;
      return Boolean(window.matchMedia?.('(prefers-color-scheme: dark)')?.matches);
    };

    const getCurrentPresetMeta = () => state.presets.find(x => x.id === state.config.preset) || state.presets[0] || {};

    const getIdleStatusText = () => {
      const tr = L();
      if (state.config.paused) return tr.pausedStatus;
      const p = getCurrentPresetMeta();
      const tone = detectDarkTone() ? tr.toneDark : tr.toneLight;
      return presetDisplayName(p) + ' · ' + tone;
    };

    let statusTimer = null;
    const statusEl = el('span', { className: 'agy-status', text: '' });
    const setStatus = (msg, kind = 'idle') => {
      clearTimeout(statusTimer);
      statusEl.textContent = msg;
      statusEl.setAttribute('data-kind', kind);
      if (kind !== 'idle') {
        statusTimer = setTimeout(() => {
          statusEl.textContent = getIdleStatusText();
          statusEl.setAttribute('data-kind', 'idle');
        }, 2400);
      }
    };

    // Panel Hover Highlight helper (C2)
    const setHighlightPanel = panelId => {
      if (panelId === 'drawer') {
        document.documentElement?.removeAttribute?.('data-agy-highlight-panel');
        panel.setAttribute('data-hl', 'true');
        return;
      }
      panel.removeAttribute('data-hl');
      if (panelId) {
        document.documentElement?.setAttribute?.('data-agy-highlight-panel', panelId);
      } else {
        document.documentElement?.removeAttribute?.('data-agy-highlight-panel');
      }
    };

    // Serialized patch queue — prevents overlapping RPC storms on rapid clicks/drags
    let patchTimer = null;
    let patchInFlight = false;
    let queuedPatch = {};

    const flushPatch = async () => {
      if (patchInFlight) return;
      if (!Object.keys(queuedPatch).length) return;
      patchInFlight = true;
      try {
        while (Object.keys(queuedPatch).length > 0) {
          const patch = queuedPatch;
          queuedPatch = {};
          try {
            const res = await callRpc('patchConfig', patch);
            if (res?.ok && res.state) {
              applyIncomingState(res.state);
              setStatus(L().statusSaved, 'ok');
            } else if (res?.error) {
              setStatus(formatFriendlyError(res.error), 'error');
            }
          } catch (err) {
            setStatus(formatFriendlyError(err), 'error');
          }
        }
      } finally {
        patchInFlight = false;
        if (Object.keys(queuedPatch).length > 0) {
          void flushPatch();
        }
      }
    };

    const sendPatch = (patch, immediate = true) => {
      if (patch.customColors && typeof patch.customColors === 'object' && queuedPatch.customColors) {
        queuedPatch.customColors = Object.assign({}, queuedPatch.customColors, patch.customColors);
        const rest = Object.assign({}, patch);
        delete rest.customColors;
        Object.assign(queuedPatch, rest);
      } else {
        Object.assign(queuedPatch, patch);
      }
      clearTimeout(patchTimer);
      if (immediate) {
        void flushPatch();
      } else {
        patchTimer = setTimeout(() => void flushPatch(), 70);
      }
    };

    const resolvePresetSwatches = (preset, isDark) => {
      if (!preset) return {};
      if (!isDark && preset.lightSwatches) return preset.lightSwatches;
      if (isDark && preset.darkSwatches) return preset.darkSwatches;
      if (Boolean(isDark) !== (preset.themeMode === 'dark')) {
        const cpId = preset.counterpart || (isDark ? 'graphite-ink' : 'sky-breeze');
        const cp = state.presets.find(x => x.id === cpId);
        if (cp?.swatches) return cp.swatches;
      }
      return preset.swatches || {};
    };

    const getEffectiveDefaults = () => {
      const p = getCurrentPresetMeta();
      const isDark = detectDarkTone();
      const sw = resolvePresetSwatches(p, isDark);
      return {
        canvas: sw.canvas || (isDark ? '#1A1A1D' : '#F8FCFF'),
        sidebar: sw.sidebar || (isDark ? '#131315' : '#E4F2FE'),
        surface: sw.surface || (isDark ? '#232327' : '#EEF7FF'),
        accent: sw.accent || (isDark ? '#38BDF8' : '#0EA5E9'),
        foreground: sw.ink || (isDark ? '#F2F2F4' : '#172530'),
        codeColor: sw.code || (isDark ? '#6EE7B7' : '#15803D'),
      };
    };

    const getDefaultGlassVal = key => {
      if (key === 'glassOverlayOpacity') return CFG.defaults.overlay;
      if (key === 'glassDrawerOpacity') return CFG.defaults.drawer;
      return CFG.defaults.glass;
    };

    let hostTriggerBtn = null;
    const syncPanelPosition = () => {
      try {
        const toolbar = document.querySelector('[data-testid="pane-titlebar-toolbar"]');
        if (toolbar) {
          const r = toolbar.getBoundingClientRect();
          if (r && r.bottom > 20 && r.bottom < 160) {
            panel.style.top = Math.round(r.bottom + 8) + 'px';
            panel.style.maxHeight = 'calc(100vh - ' + Math.round(r.bottom + 20) + 'px)';
            return;
          }
        }
      } catch {}
      panel.style.top = '74px';
      panel.style.maxHeight = 'calc(100vh - 88px)';
    };

    const syncTriggerStates = () => {
      const tr = L();
      const openStr = String(state.open);
      const pausedStr = String(Boolean(state.config.paused));
      if (hostTriggerBtn) {
        hostTriggerBtn.setAttribute('aria-expanded', openStr);
        hostTriggerBtn.setAttribute('data-paused', pausedStr);
        hostTriggerBtn.setAttribute('aria-label', tr.triggerAria);
        hostTriggerBtn.setAttribute('title', tr.triggerTitle);
      }
      fallbackTriggerBtn.setAttribute('aria-expanded', openStr);
      fallbackTriggerBtn.setAttribute('data-paused', pausedStr);
      fallbackTriggerBtn.setAttribute('aria-label', tr.triggerAria);
      fallbackTriggerBtn.setAttribute('title', tr.triggerTitle);
    };

    const setOpen = next => {
      state.open = Boolean(next);
      if (state.open) {
        syncPanelPosition();
      } else {
        setHighlightPanel('');
      }
      panel.setAttribute('data-open', String(state.open));
      syncTriggerStates();
      if (state.open) {
        callRpc('getState', {}).then(res => {
          if (res?.ok && res.state) applyIncomingState(res.state);
        }).catch(() => {});
      }
    };

    const createHostTrigger = () => el('button', {
      type: 'button',
      attrs: {
        [CFG.triggerAttr]: '1',
        'aria-label': L().triggerAria,
        title: L().triggerTitle,
        'aria-expanded': String(state.open),
        'data-paused': String(Boolean(state.config.paused)),
      },
      onClick: e => {
        e.stopPropagation();
        setOpen(!state.open);
      },
    }, [
      makePaletteIcon(15),
      el('span', { className: 'agy-tb-dot' }),
    ]);

    const fallbackTriggerBtn = el('button', {
      type: 'button',
      className: 'agy-fallback-trigger',
      attrs: {
        'aria-label': L().triggerAria,
        title: L().triggerTitle,
        'aria-expanded': 'false',
        'data-hidden': 'true',
      },
      onClick: () => setOpen(!state.open),
    }, [
      makePaletteIcon(16),
      el('span', { className: 'agy-fallback-dot' }),
    ]);

    const mountTriggerInBestAnchor = () => {
      const showBtn = state.config.showTriggerButton !== false;
      if (!showBtn) {
        if (hostTriggerBtn && hostTriggerBtn.isConnected) hostTriggerBtn.remove();
        fallbackTriggerBtn.setAttribute('data-hidden', 'true');
        return;
      }

      const toolbar = document.querySelector('[data-testid="pane-titlebar-toolbar"]');
      if (toolbar) {
        const overviewBtn = toolbar.querySelector('[data-testid="toggle-overview-panel"]');
        const anchorParent = overviewBtn ? overviewBtn.parentElement : toolbar;
        if (anchorParent) {
          if (!hostTriggerBtn) hostTriggerBtn = createHostTrigger();
          if (hostTriggerBtn.parentElement !== anchorParent) {
            if (overviewBtn && overviewBtn.parentElement === anchorParent) {
              anchorParent.insertBefore(hostTriggerBtn, overviewBtn);
            } else {
              anchorParent.appendChild(hostTriggerBtn);
            }
          }
          fallbackTriggerBtn.setAttribute('data-hidden', 'true');
          syncTriggerStates();
          return;
        }
      }

      const settingsBtn = document.querySelector('[data-testid="settings-button"]');
      if (settingsBtn && settingsBtn.parentElement) {
        const parent = settingsBtn.parentElement;
        if (!hostTriggerBtn) hostTriggerBtn = createHostTrigger();
        if (hostTriggerBtn.parentElement !== parent) {
          parent.insertBefore(hostTriggerBtn, settingsBtn);
        }
        fallbackTriggerBtn.setAttribute('data-hidden', 'true');
        syncTriggerStates();
        return;
      }

      if (hostTriggerBtn && hostTriggerBtn.isConnected) hostTriggerBtn.remove();
      fallbackTriggerBtn.setAttribute('data-hidden', 'false');
      syncTriggerStates();
    };

    // ==================== STICKY HEADER & QUICK MODE BAR ====================

    const brandPresetPill = el('span', { className: 'agy-brand-pill', text: L().defaultPresetLabel });
    const langToggleBtn = el('button', {
      type: 'button',
      className: 'agy-lang-btn',
      text: L().langToggleText,
      attrs: {
        'data-lang-toggle': '1',
        title: L().langToggleTitle,
        'aria-label': L().langToggleAria,
      },
      onClick: () => {
        const nextLang = isEn() ? 'zh' : 'en';
        state.config.uiLanguage = nextLang;
        syncUi();
        setStatus(I18N[nextLang].statusLangSwitched, 'ok');
        sendPatch({ uiLanguage: nextLang }, true);
      },
    });
    const compareBtn = el('button', {
      type: 'button',
      className: 'agy-compare-btn',
      text: L().compare,
      attrs: { 'aria-pressed': 'false', title: L().compareTitle },
      onClick: () => sendPatch({ paused: !state.config.paused }),
    });
    const closeBtn = el('button', {
      type: 'button',
      className: 'agy-icon-btn',
      attrs: { 'aria-label': L().closeAria },
      onClick: () => setOpen(false),
    }, [makeCloseIcon()]);

    const header = el('div', { className: 'agy-header' }, [
      el('div', { className: 'agy-brand' }, [
        makePaletteIcon(15),
        el('span', { className: 'agy-brand-title', text: 'AGY Pure Theme' }),
        brandPresetPill,
      ]),
      el('div', { className: 'agy-header-actions' }, [
        langToggleBtn,
        compareBtn,
        closeBtn,
      ]),
    ]);

    const modeButtons = new Map();
    const modeSeg = el('div', { className: 'agy-seg' });
    const modeLabelEl = el('span', { className: 'agy-control-label', text: L().modeLabel });
    for (const [val, i18nKey] of [['system', 'modeSystem'], ['light', 'modeLight'], ['dark', 'modeDark']]) {
      const b = el('button', {
        type: 'button',
        className: 'agy-seg-btn',
        text: L()[i18nKey],
        attrs: { 'aria-pressed': 'false' },
        onClick: () => sendPatch({ themeMode: val, paused: false }),
      });
      modeButtons.set(val, b);
      modeSeg.appendChild(b);
    }
    const modeStrip = el('div', { className: 'agy-mode-strip' }, [
      modeLabelEl,
      modeSeg,
    ]);

    // ==================== 4-TAB NAVIGATION ====================

    const TAB_DEFS = [
      ['themes', 'tabThemes'],
      ['material', 'tabMaterial'],
      ['colors', 'tabColors'],
      ['appearance', 'tabAppearance'],
    ];
    const tabButtons = new Map();
    const tabPanes = new Map();
    const tabsBar = el('div', { className: 'agy-tabs', attrs: { role: 'tablist' } });

    const switchTab = tabId => {
      const valid = tabPanes.has(tabId) ? tabId : 'themes';
      state.activeTab = valid;
      setHighlightPanel('');
      for (const [id, btn] of tabButtons.entries()) {
        btn.setAttribute('aria-selected', String(id === valid));
      }
      for (const [id, pane] of tabPanes.entries()) {
        pane.hidden = id !== valid;
      }
    };

    for (const [id, i18nKey] of TAB_DEFS) {
      const btn = el('button', {
        type: 'button',
        className: 'agy-tab-btn',
        text: L()[i18nKey],
        attrs: { role: 'tab', 'data-tab': id, 'aria-selected': String(id === 'themes') },
        onClick: () => switchTab(id),
      });
      const pane = el('div', { className: 'agy-tab-pane', hidden: id !== 'themes', attrs: { 'data-pane': id } });
      tabButtons.set(id, btn);
      tabPanes.set(id, pane);
      tabsBar.appendChild(btn);
    }

    const paneThemes = tabPanes.get('themes');
    const paneMaterial = tabPanes.get('material');
    const paneColors = tabPanes.get('colors');
    const paneAppearance = tabPanes.get('appearance');

    // ==================== SHARED CONTROLS BUILDERS ====================

    const makeSwitchRow = (title, sub, onToggle) => {
      const titleEl = el('span', { className: 'agy-control-label', text: title });
      const subEl = sub !== null ? el('span', { className: 'agy-switch-sub', text: sub || '' }) : null;
      const btn = el('button', {
        type: 'button',
        className: 'agy-switch',
        attrs: { role: 'switch', 'aria-checked': 'false', 'aria-label': title },
        onClick: () => onToggle(btn.getAttribute('aria-checked') !== 'true'),
      }, [el('span', { className: 'agy-switch-knob' })]);
      const row = el('div', { className: 'agy-switch-row' }, [
        el('div', { className: 'agy-switch-text' }, [
          titleEl,
          subEl,
        ]),
        btn,
      ]);
      const setText = (nextTitle, nextSub) => {
        titleEl.textContent = nextTitle;
        btn.setAttribute('aria-label', nextTitle);
        if (subEl && nextSub !== undefined) subEl.textContent = nextSub;
      };
      return { row, btn, setText };
    };

    const makeSlider = ({ label, min, max, step, format, getDefault = null, onInput }) => {
      const labelEl = el('span', { className: 'agy-control-label', text: label });
      const resetToDefault = () => {
        if (typeof getDefault !== 'function') return;
        const defVal = getDefault();
        if (defVal === undefined || defVal === null) return;
        input.value = String(defVal);
        valEl.textContent = format(defVal);
        valEl.setAttribute('data-modified', 'false');
        valEl.title = L().sliderAtDefault;
        onInput(defVal, true);
      };
      const valEl = el('button', {
        type: 'button',
        className: 'agy-slider-val',
        text: '',
        attrs: { 'data-modified': 'false', title: typeof getDefault === 'function' ? L().sliderResetTip : '' },
        onClick: () => {
          if (valEl.getAttribute('data-modified') === 'true') resetToDefault();
        },
      });
      const input = el('input', {
        type: 'range',
        className: 'agy-range',
        attrs: { min, max, step },
        onInput: () => {
          const n = Number(input.value);
          valEl.textContent = format(n);
          if (typeof getDefault === 'function') {
            valEl.setAttribute('data-modified', String(Math.abs(n - getDefault()) > 0.001));
          }
          onInput(n, false);
        },
        onChange: () => onInput(Number(input.value), true),
        onDblclick: () => resetToDefault(),
      });
      const row = el('div', { className: 'agy-slider-row' }, [
        el('div', { className: 'agy-slider-head' }, [
          labelEl,
          valEl,
        ]),
        input,
      ]);
      const setVal = v => {
        input.value = String(v);
        valEl.textContent = format(v);
        if (typeof getDefault === 'function') {
          const defVal = getDefault();
          const mod = Math.abs(Number(v) - Number(defVal)) > 0.001;
          valEl.setAttribute('data-modified', String(mod));
          valEl.title = mod ? L().sliderClickReset(format(defVal)) : L().sliderAtDefault;
        }
      };
      const setLabel = nextLabel => {
        labelEl.textContent = nextLabel;
      };
      return { row, input, valEl, format, setVal, setLabel };
    };

    const isSnapshotActive = item => {
      const c = state.config || {};
      if (c.paused || c.preset !== item.preset || c.themeMode !== item.themeMode) return false;
      if ((c.canvasPattern || '') !== (item.canvasPattern || '')) return false;
      if ((c.decorPack || '') !== (item.decorPack || '')) return false;
      const a = JSON.stringify(c.customColors || {});
      const b = JSON.stringify(item.customColors || {});
      if (a !== b) return false;
      if (item.wallpaper !== undefined && c.wallpaper !== item.wallpaper) return false;
      if (item.wallpaper === 'custom' && (c.wallpaperPath || '') !== (item.wallpaperPath || '')) return false;
      const numDiff = (x, y) => Math.abs(Number(x) - Number(y)) > 0.005;
      if (item.patternOpacity !== undefined && numDiff(c.patternOpacity, item.patternOpacity)) return false;
      if (item.wallpaper === 'custom') {
        if (item.wallpaperOpacity !== undefined && numDiff(c.wallpaperOpacity, item.wallpaperOpacity)) return false;
        if (item.wallpaperScrim !== undefined && numDiff(c.wallpaperScrim, item.wallpaperScrim)) return false;
        if (item.wallpaperBlur !== undefined && numDiff(c.wallpaperBlur, item.wallpaperBlur)) return false;
      }
      if (typeof item.glassResponseEnabled === 'boolean' && Boolean(c.glassResponseEnabled) !== item.glassResponseEnabled) return false;
      if (item.glassBlur !== undefined && numDiff(c.glassBlur, item.glassBlur)) return false;
      if (item.glassOpacities && typeof item.glassOpacities === 'object') {
        for (const [k, v] of Object.entries(item.glassOpacities)) {
          if (numDiff(c[k], v)) return false;
        }
      }
      if (typeof item.sidebarAccents === 'boolean' && Boolean(c.sidebarAccents) !== item.sidebarAccents) return false;
      if (item.cornerRadius !== undefined && numDiff(c.cornerRadius, item.cornerRadius)) return false;
      if (item.proseLineHeight !== undefined && numDiff(c.proseLineHeight, item.proseLineHeight)) return false;
      if (item.uiFont !== undefined && (c.uiFont || '') !== (item.uiFont || '')) return false;
      if (item.monoFont !== undefined && (c.monoFont || '') !== (item.monoFont || '')) return false;
      return true;
    };

    const applySavedSnapshot = item => {
      const cc = item.customColors || {};
      const patch = {
        preset: item.preset,
        themeMode: item.themeMode,
        customColors: Object.keys(cc).length ? cc : null,
        canvasPattern: item.canvasPattern,
        decorPack: item.decorPack,
        paused: false,
      };
      if (item.patternOpacity !== undefined) patch.patternOpacity = item.patternOpacity;
      if (item.wallpaper !== undefined) patch.wallpaper = item.wallpaper;
      if (item.wallpaperPath !== undefined) patch.wallpaperPath = item.wallpaperPath;
      if (item.wallpaperOpacity !== undefined) patch.wallpaperOpacity = item.wallpaperOpacity;
      if (item.wallpaperScrim !== undefined) patch.wallpaperScrim = item.wallpaperScrim;
      if (item.wallpaperBlur !== undefined) patch.wallpaperBlur = item.wallpaperBlur;
      if (typeof item.glassResponseEnabled === 'boolean') patch.glassResponseEnabled = item.glassResponseEnabled;
      if (item.glassOpacities && typeof item.glassOpacities === 'object') {
        Object.assign(patch, item.glassOpacities);
      }
      if (item.glassBlur !== undefined) patch.glassBlur = item.glassBlur;
      if (typeof item.sidebarAccents === 'boolean') patch.sidebarAccents = item.sidebarAccents;
      if (item.cornerRadius !== undefined) patch.cornerRadius = item.cornerRadius;
      if (item.proseLineHeight !== undefined) patch.proseLineHeight = item.proseLineHeight;
      if (item.uiFont !== undefined) patch.uiFont = item.uiFont;
      if (item.monoFont !== undefined) patch.monoFont = item.monoFont;
      if (patch.wallpaper === 'custom') state.bgMode = 'custom';
      else if (patch.wallpaper === 'none') state.bgMode = 'pattern';
      sendPatch(patch, true);
    };

    const renderSavedChipsInto = (container, { showEmpty = false } = {}) => {
      const tr = L();
      container.replaceChildren();
      const list = Array.isArray(state.config.savedThemes) ? state.config.savedThemes : [];
      if (!list.length) {
        if (showEmpty) {
          container.hidden = false;
          container.appendChild(el('div', {
            className: 'agy-saved-empty',
            text: tr.savedEmpty,
          }));
        } else {
          container.hidden = true;
        }
        return;
      }
      container.hidden = false;
      for (const item of list) {
        const base = state.presets.find(p => p.id === item.preset) || state.presets[0] || {};
        const itemDark = item.themeMode === 'dark'
          ? true
          : item.themeMode === 'light'
            ? false
            : detectDarkTone();
        const sw = resolvePresetSwatches(base, itemDark);
        const cc = item.customColors || {};
        const c1 = cc.sidebar || sw.sidebar || '#E4F2FE';
        const c2 = cc.canvas || sw.canvas || '#F8FCFF';
        const c3 = cc.accent || sw.accent || '#0EA5E9';
        const active = isSnapshotActive(item);
        const metaParts = [item.themeMode === 'dark' ? tr.savedMetaDark : item.themeMode === 'light' ? tr.savedMetaLight : tr.savedMetaAuto];
        if (item.wallpaper === 'custom' && item.wallpaperPath) metaParts.push(tr.savedMetaWp);

        const chip = el('div', {
          className: 'agy-saved-chip',
          attrs: {
            role: 'button',
            tabindex: '0',
            'data-active': String(active),
            title: tr.savedChipTitle(item.name),
          },
          onClick: () => applySavedSnapshot(item),
          onKeydown: e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              applySavedSnapshot(item);
            }
          },
        }, [
          el('span', { className: 'agy-saved-dots' }, [
            el('span', { className: 'agy-saved-dot', style: { background: c1 } }),
            el('span', { className: 'agy-saved-dot', style: { background: c2 } }),
            el('span', { className: 'agy-saved-dot', style: { background: c3 } }),
          ]),
          el('span', { className: 'agy-chip-name', text: item.name }),
          el('span', { className: 'agy-chip-meta', text: metaParts.join('·') }),
          el('button', {
            type: 'button',
            className: 'agy-saved-del',
            text: '×',
            attrs: { 'aria-label': tr.savedDelAria(item.name) },
            onClick: async e => {
              e.stopPropagation();
              try {
                const res = await callRpc('deleteCustomTheme', { id: item.id });
                if (res?.ok && res.state) {
                  applyIncomingState(res.state);
                  setStatus(L().statusSnapshotDeleted, 'ok');
                }
              } catch (err) {
                setStatus(formatFriendlyError(err), 'error');
              }
            },
          }),
        ]);
        container.appendChild(chip);
      }
    };

    // ==================== TAB 1: THEMES & SAVED SNAPSHOTS ====================

    const filterBar = el('div', { className: 'agy-filter-bar' });
    const filterButtons = new Map();
    const FILTER_DEFS = [
      ['all', 'filterAll'],
      ['classic', 'filterClassic'],
      ['season', 'filterSeason'],
      ['special', 'filterSpecial'],
      ['saved', 'filterSaved'],
    ];
    for (const [fid, i18nKey] of FILTER_DEFS) {
      const b = el('button', {
        type: 'button',
        className: 'agy-filter-pill',
        text: L()[i18nKey],
        attrs: { 'aria-pressed': String(fid === 'all'), 'data-filter': fid },
        onClick: () => {
          state.themeFilter = fid;
          syncThemeFilterVisibility();
        },
      });
      filterButtons.set(fid, b);
      filterBar.appendChild(b);
    }

    const classicBlock = el('div');
    const classicTitleEl = el('span', { className: 'agy-section-title', text: L().classicTitle });
    const classicBadgeEl = el('span', { className: 'agy-badge-hint', text: L().classicBadge });
    const classicHead = el('div', { className: 'agy-sub-head' }, [classicTitleEl, classicBadgeEl]);
    const galleryEl = el('div', { className: 'agy-gallery' });
    classicBlock.appendChild(classicHead);
    classicBlock.appendChild(galleryEl);

    const seasonBlock = el('div');
    const seasonTitleEl = el('span', { className: 'agy-section-title', text: L().seasonTitle });
    const seasonTagEl = el('span', { className: 'agy-swatch-tag', text: L().seasonTag });
    const seasonHeaderEl = el('div', { className: 'agy-sub-head' }, [seasonTitleEl, seasonTagEl]);
    const seasonGalleryEl = el('div', { className: 'agy-gallery' });
    seasonBlock.appendChild(seasonHeaderEl);
    seasonBlock.appendChild(seasonGalleryEl);

    const specialBlock = el('div');
    const specialTitleEl = el('span', { className: 'agy-section-title', text: L().specialTitle });
    const specialTagEl = el('span', { className: 'agy-swatch-tag', text: L().specialTag });
    const specialHeaderEl = el('div', { className: 'agy-sub-head' }, [specialTitleEl, specialTagEl]);
    const specialGalleryEl = el('div', { className: 'agy-special-list' });
    specialBlock.appendChild(specialHeaderEl);
    specialBlock.appendChild(specialGalleryEl);

    const savedBlock = el('div');
    const savedTitleEl = el('span', { className: 'agy-section-title', text: L().savedTitle });
    const savedTagEl = el('span', { className: 'agy-swatch-tag', text: L().savedTag });
    const savedBlockHead = el('div', { className: 'agy-sub-head' }, [savedTitleEl, savedTagEl]);
    const themesSavedListEl = el('div', { className: 'agy-saved-list' });
    const quickSaveNameInput = el('input', {
      type: 'text',
      className: 'agy-text-input',
      attrs: { placeholder: L().savePlaceholder, maxlength: '24' },
    });
    const doSaveSnapshot = async inputNode => {
      try {
        const res = await callRpc('saveCustomTheme', { name: inputNode.value });
        if (res?.ok && res.state) {
          inputNode.value = '';
          applyIncomingState(res.state);
          setStatus(L().statusSnapshotSaved, 'ok');
        } else if (res?.error) {
          setStatus(formatFriendlyError(res.error), 'error');
        }
      } catch (err) {
        setStatus(formatFriendlyError(err), 'error');
      }
    };
    const quickSaveBtn = el('button', {
      type: 'button',
      className: 'agy-btn agy-btn-primary',
      text: L().saveBtn,
      onClick: () => void doSaveSnapshot(quickSaveNameInput),
    });
    savedBlock.appendChild(savedBlockHead);
    savedBlock.appendChild(themesSavedListEl);
    savedBlock.appendChild(el('div', { className: 'agy-save-row', style: { marginTop: '8px' } }, [
      quickSaveNameInput,
      quickSaveBtn,
    ]));

    const presetButtons = new Map();

    const makeMiniWin = (sw, extraClass = '') => el('div', { className: 'agy-mini-win' + (extraClass ? ' ' + extraClass : '') }, [
      el('div', { className: 'agy-mini-rail', style: { background: sw.sidebar } }, [
        el('div', { className: 'agy-mini-bar', style: { background: sw.accent, width: '78%' } }),
        el('div', { className: 'agy-mini-bar', style: { background: sw.star || '#D97706', width: '56%', opacity: '0.84' } }),
        el('div', { className: 'agy-mini-bar', style: { background: sw.code || '#15803D', width: '68%', opacity: '0.84' } }),
        el('div', { className: 'agy-mini-bar', style: { background: sw.ink, width: '50%', opacity: '0.26' } }),
      ]),
      el('div', { className: 'agy-mini-canvas', style: { background: sw.canvas } }, [
        el('div', { className: 'agy-mini-top-lines' }, [
          el('div', { className: 'agy-mini-line-row' }, [
            el('div', { className: 'agy-mini-line', style: { background: sw.ink, width: '48%' } }),
            el('div', { className: 'agy-mini-code-pill', style: { background: sw.code || '#15803D' } }),
          ]),
          el('div', { className: 'agy-mini-line', style: { background: sw.ink, width: '72%' } }),
        ]),
        el('div', { className: 'agy-mini-composer', style: { background: sw.surface } }, [
          el('div', { className: 'agy-mini-line', style: { background: sw.ink, width: '44%', opacity: '0.24' } }),
          el('div', { className: 'agy-mini-dot', style: { background: sw.accent } }),
        ]),
      ]),
    ]);

    const handlePresetClick = preset => {
      const curMode = state.config.themeMode;
      const patch = { preset: preset.id, paused: false };
      if (curMode === 'light' || curMode === 'dark' || curMode === 'system') {
        patch.themeMode = curMode;
      }
      sendPatch(patch, true);
    };

    const getDynamicSwatches = (preset, isDark) => {
      if (isDark && preset.darkSwatches) return preset.darkSwatches;
      if (!isDark && preset.lightSwatches) return preset.lightSwatches;
      return preset.swatches || {};
    };

    const makePresetCard = (preset, isDark) => {
      const tr = L();
      const sw = getDynamicSwatches(preset, isDark);
      const mini = makeMiniWin(sw);
      const sTag = presetSeasonTag(preset);

      const tagNode = sTag
        ? el('span', {
            className: 'agy-season-pill',
            text: sTag,
            style: {
              color: sw.accent || 'var(--d-accent)',
              background: 'color-mix(in srgb, ' + (sw.accent || '#0EA5E9') + ' 14%, transparent)',
            },
          })
        : el('span', { className: 'agy-swatch-tag', text: isDark ? tr.toneDark : tr.toneLight });

      const displayName = presetDisplayName(preset);
      return el('button', {
        type: 'button',
        className: 'agy-swatch-card',
        attrs: { 'aria-pressed': 'false', title: presetTagline(preset) || displayName },
        onClick: () => handlePresetClick(preset),
      }, [
        mini,
        el('div', { className: 'agy-swatch-meta' }, [
          el('span', { className: 'agy-swatch-label', text: displayName }),
          tagNode,
        ]),
      ]);
    };

    const makeSpecialCard = (preset, isDark) => {
      const sw = getDynamicSwatches(preset, isDark);
      const mini = makeMiniWin(sw, 'agy-featured-mini');
      const starBadge = preset.glyph === 'quill'
        ? svgEl('0 0 24 24', 15, [
            { d: 'M5.5 18.5 C10 15.8 13.4 13.6 16.6 10.2 L19.8 6.8 L17.2 4.2 L13.8 7.4 C10.4 10.6 8.2 14 5.5 18.5 Z', fill: sw.accent || '#C0603C', 'fill-opacity': '0.26', stroke: sw.accent || '#C0603C', 'stroke-width': '1.6' },
            { d: 'M5.8 18.2 L12.4 11.6', stroke: sw.accent || '#C0603C', 'stroke-width': '1.35' },
            { tag: 'circle', cx: '13.4', cy: '10.6', r: '1.5', fill: sw.star || '#5AA9E0', stroke: 'none' },
          ])
        : svgEl('0 0 24 24', 14, [
            { d: 'M12 2 L14.2 8.8 L21 11 L14.2 13.2 L12 20 L9.8 13.2 L3 11 L9.8 8.8 Z', fill: sw.star || '#F4CB72', stroke: 'none' },
          ]);
      starBadge.setAttribute('class', 'agy-featured-star-mark');
      mini.appendChild(starBadge);

      const lightPillAccent = preset.lightSwatches?.accent || sw.accent || '#0EA5E9';
      const darkPillAccent = preset.darkSwatches?.accent || sw.accent || '#68C8FF';
      const pill = el('span', {
        className: 'agy-season-pill agy-featured-pill',
        text: presetBadgeTag(preset),
        style: {
          '--pill-light': lightPillAccent,
          '--pill-dark': darkPillAccent,
        },
      });

      const displayName = presetDisplayName(preset);
      const tagline = presetTagline(preset);
      return el('button', {
        type: 'button',
        className: 'agy-featured-card',
        attrs: { 'aria-pressed': 'false', title: tagline || displayName },
        onClick: () => handlePresetClick(preset),
      }, [
        mini,
        el('div', { className: 'agy-featured-info' }, [
          el('div', { className: 'agy-featured-head' }, [
            el('span', { className: 'agy-swatch-label', text: displayName }),
            pill,
          ]),
          el('span', { className: 'agy-featured-desc', text: tagline }),
        ]),
      ]);
    };

    const syncThemeFilterVisibility = (forceRenderChips = false) => {
      const tr = L();
      const f = state.themeFilter;
      for (const [fid, i18nKey] of FILTER_DEFS) {
        const btn = filterButtons.get(fid);
        if (!btn) continue;
        btn.setAttribute('aria-pressed', String(fid === f));
        if (fid !== 'saved') btn.textContent = tr[i18nKey];
      }
      const list = Array.isArray(state.config.savedThemes) ? state.config.savedThemes : [];
      const savedCount = list.length;
      const savedBtn = filterButtons.get('saved');
      if (savedBtn) savedBtn.textContent = savedCount > 0 ? (tr.filterSaved + ' (' + savedCount + ')') : tr.filterSaved;

      classicBlock.hidden = !(f === 'all' || f === 'classic');
      seasonBlock.hidden = !(f === 'all' || f === 'season');
      specialBlock.hidden = !(f === 'all' || f === 'special');
      savedBlock.hidden = !(f === 'saved' || (f === 'all' && savedCount > 0));

      const activeFlags = list.map(it => (isSnapshotActive(it) ? '1' : '0')).join('');
      const savedSig = getLang() + '|' + f + '|' + detectDarkTone() + '|' + activeFlags + '|' + JSON.stringify(list);
      if (forceRenderChips || savedSig !== state.lastSavedSig) {
        state.lastSavedSig = savedSig;
        renderSavedChipsInto(themesSavedListEl, { showEmpty: f === 'saved' });
        renderSavedChipsInto(colorsSavedListEl, { showEmpty: false });
      }
    };

    const buildGallery = () => {
      const isDark = detectDarkTone();
      state.lastGalleryTone = isDark;
      state.lastGalleryLang = getLang();
      state.lastPresetsSig = state.presets.map(p => p.id).join(',');
      galleryEl.replaceChildren();
      seasonGalleryEl.replaceChildren();
      specialGalleryEl.replaceChildren();
      presetButtons.clear();
      for (const preset of state.presets) {
        if (preset.group === 'special') {
          const btn = makeSpecialCard(preset, isDark);
          presetButtons.set(preset.id, btn);
          specialGalleryEl.appendChild(btn);
        } else if (preset.group === 'season') {
          const btn = makePresetCard(preset, isDark);
          presetButtons.set(preset.id, btn);
          seasonGalleryEl.appendChild(btn);
        } else {
          const btn = makePresetCard(preset, isDark);
          presetButtons.set(preset.id, btn);
          galleryEl.appendChild(btn);
        }
      }
      syncThemeFilterVisibility(true);
    };

    paneThemes.appendChild(el('div', { className: 'agy-section' }, [
      filterBar,
      classicBlock,
      seasonBlock,
      specialBlock,
      savedBlock,
    ]));

    // ==================== TAB 2: MATERIAL (WALLPAPER/PATTERN + 11 SOFT-LIGHT GLASS PANELS) ====================

    // Section 2.1: Mutually Exclusive Canvas Background (Pure Pattern vs Custom Image)
    const bgModeSeg = el('div', { className: 'agy-seg agy-seg-compact' });
    const bgModeBtns = new Map();
    const patternSubPane = el('div');
    const customImgSubPane = el('div', { hidden: true });

    const syncBgModeView = () => {
      const isCustom = state.bgMode === 'custom';
      bgModeBtns.get('pattern')?.setAttribute('aria-pressed', String(!isCustom));
      bgModeBtns.get('custom')?.setAttribute('aria-pressed', String(isCustom));
      patternSubPane.hidden = isCustom;
      customImgSubPane.hidden = !isCustom;
    };

    for (const [id, i18nKey] of [['pattern', 'bgPattern'], ['custom', 'bgCustom']]) {
      const b = el('button', {
        type: 'button',
        className: 'agy-seg-btn',
        text: L()[i18nKey],
        attrs: { 'aria-pressed': String(id === state.bgMode) },
        onClick: () => {
          state.bgMode = id;
          syncBgModeView();
          if (id === 'pattern') {
            if (state.config.wallpaper !== 'none') sendPatch({ wallpaper: 'none' }, true);
          } else {
            const targetWp = state.config.wallpaperPath || state.wallpapers[0]?.name || '';
            if (targetWp) {
              sendPatch({ wallpaper: 'custom', wallpaperPath: targetWp, paused: false }, true);
            }
          }
        },
      });
      bgModeBtns.set(id, b);
      bgModeSeg.appendChild(b);
    }

    // 2.1a Pattern Sub-pane
    const patternGrid = el('div', { className: 'agy-pattern-grid' });
    const patternButtons = new Map();
    const patternNameEls = new Map();
    for (const pat of state.patterns) {
      const nameEl = el('span', { className: 'agy-pattern-name', text: itemLabel(pat) });
      const btn = el('button', {
        type: 'button',
        className: 'agy-pattern-card',
        attrs: { 'aria-pressed': 'false', title: itemDesc(pat) || itemLabel(pat) },
        onClick: () => sendPatch({ wallpaper: 'none', canvasPattern: pat.id, paused: false }),
      }, [
        el('div', { className: 'agy-pattern-thumb' }, [makePatternPreviewSvg(pat.id)]),
        nameEl,
      ]);
      patternButtons.set(pat.id, btn);
      patternNameEls.set(pat.id, { btn, nameEl, pat });
      patternGrid.appendChild(btn);
    }
    const patternOpacitySlider = makeSlider({
      label: L().patternOpacity,
      min: 0.03,
      max: 0.20,
      step: 0.01,
      format: v => Math.round(v * 100) + '%',
      getDefault: () => getCurrentPresetMeta().patternOpacity ?? 0.08,
      onInput: (v, imm) => sendPatch({ patternOpacity: Number(v.toFixed(2)) }, imm),
    });
    patternSubPane.appendChild(patternGrid);
    patternSubPane.appendChild(el('div', { style: { marginTop: '8px' } }, [patternOpacitySlider.row]));

    // 2.1b Custom Image Sub-pane (A1: Scrim + Blur only — redundant Opacity slider removed)
    const makeClientWallpaperThumb = dataUri => new Promise(resolveThumb => {
      try {
        const img = new Image();
        img.onload = () => {
          try {
            const tw = 64;
            const th = 40;
            const canvas = document.createElement('canvas');
            canvas.width = tw;
            canvas.height = th;
            const ctx = canvas.getContext('2d');
            if (!ctx || !img.naturalWidth || !img.naturalHeight) {
              resolveThumb('');
              return;
            }
            const scale = Math.max(tw / img.naturalWidth, th / img.naturalHeight);
            const dw = img.naturalWidth * scale;
            const dh = img.naturalHeight * scale;
            ctx.drawImage(img, (tw - dw) / 2, (th - dh) / 2, dw, dh);
            resolveThumb(canvas.toDataURL('image/jpeg', 0.72));
          } catch {
            resolveThumb('');
          }
        };
        img.onerror = () => resolveThumb('');
        img.src = dataUri;
      } catch {
        resolveThumb('');
      }
    });

    const formatFileSizeShort = bytes => {
      const n = Number(bytes) || 0;
      if (n >= 1048576) return (n / 1048576).toFixed(1) + 'M';
      if (n >= 1024) return Math.round(n / 1024) + 'K';
      return n ? n + 'B' : '';
    };

    const wpFileInput = el('input', {
      type: 'file',
      className: 'agy-wp-file-input',
      attrs: { accept: 'image/png,image/jpeg,image/webp' },
      onChange: () => {
        const file = wpFileInput.files?.[0];
        wpFileInput.value = '';
        if (!file) return;
        if (file.size > 10 * 1024 * 1024) {
          setStatus(L().errSizeLimit, 'error');
          return;
        }
        const reader = new FileReader();
        reader.onload = async () => {
          const dataUri = typeof reader.result === 'string' ? reader.result : '';
          if (!dataUri) return;
          setStatus(L().statusWpImporting, 'ok');
          try {
            const thumbDataUri = await makeClientWallpaperThumb(dataUri);
            const res = await callRpc('uploadWallpaper', { filename: file.name, dataUri, thumbDataUri }, 25000);
            if (res?.ok && res.state) {
              state.bgMode = 'custom';
              applyIncomingState(res.state);
              setStatus(L().statusWpApplied, 'ok');
            } else if (res?.error) {
              setStatus(formatFriendlyError(res.error), 'error');
            }
          } catch (err) {
            setStatus(formatFriendlyError(err), 'error');
          }
        };
        reader.onerror = () => setStatus(L().statusWpReadError, 'error');
        reader.readAsDataURL(file);
      },
    });
    const uploadWpBtn = el('button', {
      type: 'button',
      className: 'agy-btn agy-btn-primary',
      text: L().chooseWpBtn,
      onClick: () => wpFileInput.click(),
    });
    const wpHintEl = el('span', { className: 'agy-swatch-tag', text: L().wpHint });
    const wpListEl = el('div', { className: 'agy-saved-list' });
    const renderWallpapersList = () => {
      const tr = L();
      wpListEl.replaceChildren();
      const list = Array.isArray(state.wallpapers) ? state.wallpapers : [];
      if (!list.length) {
        wpListEl.hidden = true;
        return;
      }
      wpListEl.hidden = false;
      const curActive = state.config.wallpaper === 'custom' ? state.config.wallpaperPath : '';
      const liveCachedUri = window.__agyPureThemeWpCache?.dataUri || '';
      for (const item of list) {
        const isCurrent = Boolean(curActive && curActive === item.name);
        const thumbUri = item.thumb || (isCurrent ? liveCachedUri : '');
        const thumbNode = thumbUri
          ? el('span', { className: 'agy-wp-thumb', style: { backgroundImage: 'url("' + thumbUri + '")' } })
          : el('span', { className: 'agy-wp-thumb' }, [
              svgEl('0 0 24 24', 12, [
                { tag: 'rect', x: '3', y: '5', width: '18', height: '14', rx: '2' },
                { d: 'M3 15l5-4 4 3 3-2 6 4' },
              ]),
            ]);
        const sizeLabel = formatFileSizeShort(item.size);
        const chip = el('div', {
          className: 'agy-saved-chip agy-wp-chip',
          attrs: {
            role: 'button',
            tabindex: '0',
            'data-active': String(isCurrent),
            title: tr.wpChipTitle(item.name),
          },
          onClick: () => sendPatch({ wallpaper: 'custom', wallpaperPath: item.name, paused: false }),
          onKeydown: e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              sendPatch({ wallpaper: 'custom', wallpaperPath: item.name, paused: false });
            }
          },
        }, [
          thumbNode,
          el('span', { className: 'agy-chip-name', text: item.name }),
          sizeLabel ? el('span', { className: 'agy-wp-size', text: sizeLabel }) : null,
          el('button', {
            type: 'button',
            className: 'agy-saved-del',
            text: '×',
            attrs: { 'aria-label': tr.wpDelAria(item.name) },
            onClick: async e => {
              e.stopPropagation();
              try {
                const res = await callRpc('deleteWallpaper', { filename: item.name });
                if (res?.ok && res.state) {
                  applyIncomingState(res.state);
                  setStatus(L().statusWpRemoved, 'ok');
                }
              } catch (err) {
                setStatus(formatFriendlyError(err), 'error');
              }
            },
          }),
        ]);
        wpListEl.appendChild(chip);
      }
    };

    const wpScrimSlider = makeSlider({
      label: L().wpScrim,
      min: 0,
      max: 1,
      step: 0.02,
      format: v => Math.round(v * 100) + '%',
      getDefault: () => 0.62,
      onInput: (v, imm) => sendPatch({ wallpaperScrim: Number(v.toFixed(2)) }, imm),
    });
    const wpBlurSlider = makeSlider({
      label: L().wpBlur,
      min: 0,
      max: 20,
      step: 1,
      format: v => Math.round(v) + ' px',
      getDefault: () => 0,
      onInput: (v, imm) => sendPatch({ wallpaperBlur: Math.round(v) }, imm),
    });

    customImgSubPane.appendChild(el('div', { className: 'agy-wp-actions' }, [wpFileInput, uploadWpBtn, wpHintEl]));
    customImgSubPane.appendChild(wpListEl);
    customImgSubPane.appendChild(el('div', { className: 'agy-slider-group', style: { marginTop: '9px' } }, [
      wpScrimSlider.row,
      wpBlurSlider.row,
    ]));

    const bgTitleEl = el('span', { className: 'agy-section-title', text: L().bgTitle });
    const bgSection = el('div', { className: 'agy-section' }, [
      el('div', { className: 'agy-section-head' }, [
        bgTitleEl,
        bgModeSeg,
      ]),
      patternSubPane,
      customImgSubPane,
    ]);

    // Section 2.2: Soft-Light Glass Master Scenes + 3 Spatial Panel Groups (11 Panels)
    const GLASS_GROUPS = [
      {
        id: 'chrome',
        titleKey: 'groupChrome',
        items: [
          { key: 'glassTitlebarOpacity', panelId: 'titlebar' },
          { key: 'glassToolbarOpacity', panelId: 'toolbar' },
          { key: 'glassSidebarOpacity', panelId: 'sidebar' },
          { key: 'glassRightPanelOpacity', panelId: 'rightPanel' },
        ],
      },
      {
        id: 'chat',
        titleKey: 'groupChat',
        items: [
          { key: 'glassBubbleOpacity', panelId: 'bubble' },
          { key: 'glassComposerOpacity', panelId: 'composer' },
          { key: 'glassCardsOpacity', panelId: 'cards' },
          { key: 'glassCodeOpacity', panelId: 'code' },
        ],
      },
      {
        id: 'overlay',
        titleKey: 'groupOverlay',
        items: [
          { key: 'glassTerminalOpacity', panelId: 'terminal' },
          { key: 'glassOverlayOpacity', panelId: 'overlay' },
          { key: 'glassDrawerOpacity', panelId: 'drawer', wide: true },
        ],
      },
    ];
    const ALL_GLASS_ITEMS = GLASS_GROUPS.flatMap(g => g.items);

    const GLASS_SCENES = [
      { id: 'airy', nameKey: 'sceneAiry', pct: 0.45 },
      { id: 'balanced', nameKey: 'sceneBalanced', pct: 0.65 },
      { id: 'steady', nameKey: 'sceneSteady', pct: 0.88 },
      { id: 'solid', nameKey: 'sceneSolid', pct: 1.0 },
    ];
    const sceneRow = el('div', { className: 'agy-scene-row' });
    const sceneButtons = new Map();
    const sceneNameEls = new Map();
    for (const sc of GLASS_SCENES) {
      const pctNum = Math.round(sc.pct * 100);
      const nameEl = el('span', { className: 'agy-scene-name', text: L()[sc.nameKey] });
      const b = el('button', {
        type: 'button',
        className: 'agy-scene-btn',
        attrs: { 'aria-pressed': 'false', title: L().sceneTitle(pctNum) },
        onClick: () => {
          const patch = {};
          for (const def of ALL_GLASS_ITEMS) patch[def.key] = sc.pct;
          sendPatch(patch, true);
        },
      }, [
        nameEl,
        el('span', { className: 'agy-scene-pct', text: pctNum + '%' }),
      ]);
      sceneButtons.set(sc.id, b);
      sceneNameEls.set(sc.id, { btn: b, nameEl, sc, pctNum });
      sceneRow.appendChild(b);
    }

    const glassResetBtn = el('button', {
      type: 'button',
      className: 'agy-pill-toggle',
      text: L().glassResetBtn,
      attrs: { title: L().glassResetTitle },
      onClick: () => {
        const patch = { glassBlur: 0, glassResponseEnabled: false };
        for (const def of ALL_GLASS_ITEMS) patch[def.key] = getDefaultGlassVal(def.key);
        sendPatch(patch, true);
      },
    });

    const glassBlurSlider = makeSlider({
      label: L().glassBlur,
      min: 0,
      max: 20,
      step: 1,
      format: v => Math.round(v) + ' px',
      getDefault: () => 0,
      onInput: (v, imm) => sendPatch({ glassBlur: Math.round(v) }, imm),
    });

    const glassResponseSwitch = makeSwitchRow(
      L().glassResponseTitle,
      L().glassResponseSub,
      val => sendPatch({ glassResponseEnabled: val, paused: false }, true),
    );
    glassResponseSwitch.row.setAttribute('data-glass-response-row', '1');
    glassResponseSwitch.row.style.marginTop = '8px';
    glassResponseSwitch.row.style.padding = '6px 8px';
    glassResponseSwitch.row.style.borderRadius = '8px';
    glassResponseSwitch.row.style.border = '1px solid var(--d-divider)';
    glassResponseSwitch.row.style.background = 'var(--d-bg-subtle)';
    glassResponseSwitch.row.addEventListener('pointerenter', () => setHighlightPanel('response'));
    glassResponseSwitch.row.addEventListener('pointerleave', () => setHighlightPanel(''));

    const glassPanelSliders = new Map();
    const glassTileRefs = new Map();
    const groupRefs = new Map();
    const groupsContainer = el('div', { style: { marginTop: '10px' } });

    for (const grp of GLASS_GROUPS) {
      const grid = el('div', { className: 'agy-glass-grid' });
      for (const def of grp.items) {
        const [pLabel, pTitle] = L().panels[def.key] || [def.key, ''];
        const slider = makeSlider({
          label: pLabel,
          min: 0,
          max: 1,
          step: 0.02,
          format: v => Math.round(v * 100) + '%',
          getDefault: () => getDefaultGlassVal(def.key),
          onInput: (v, imm) => sendPatch({ [def.key]: Number(v.toFixed(2)) }, imm),
        });
        const tile = el('div', {
          className: 'agy-glass-tile' + (def.wide ? ' agy-glass-tile-wide' : ''),
          attrs: { title: pTitle + L().dblResetSuffix, 'data-glass-key': def.key, 'data-panel-id': def.panelId },
          onPointerenter: () => setHighlightPanel(def.panelId),
          onPointerleave: () => setHighlightPanel(''),
          onFocusin: () => setHighlightPanel(def.panelId),
          onFocusout: () => setHighlightPanel(''),
        }, [slider.row]);
        glassPanelSliders.set(def.key, slider);
        glassTileRefs.set(def.key, { tile, slider });
        grid.appendChild(tile);
      }

      const initOpen = Boolean(state.groupOpen[grp.id]);
      const arrow = el('span', { text: initOpen ? '▾' : '▸', style: { color: 'var(--d-ink-3)' } });
      const titleSpan = el('span', { text: L()[grp.titleKey] });
      const modDot = el('span', { className: 'agy-mod-dot', attrs: { title: L().groupModTip } });
      const body = el('div', { className: 'agy-group-body', hidden: !initOpen }, grp.id === 'chat' ? [grid, glassResponseSwitch.row] : [grid]);
      const head = el('button', {
        type: 'button',
        className: 'agy-group-head',
        attrs: { 'aria-expanded': String(initOpen), 'data-modified': 'false' },
        onClick: () => {
          state.groupOpen[grp.id] = !state.groupOpen[grp.id];
          const open = state.groupOpen[grp.id];
          body.hidden = !open;
          head.setAttribute('aria-expanded', String(open));
          arrow.textContent = open ? '▾' : '▸';
        },
      }, [
        el('span', { className: 'agy-group-head-left' }, [
          titleSpan,
          el('span', { className: 'agy-group-count', text: '(' + grp.items.length + ')' }),
          modDot,
        ]),
        arrow,
      ]);

      groupRefs.set(grp.id, { head, items: grp.items, titleSpan, modDot, titleKey: grp.titleKey });
      groupsContainer.appendChild(el('div', { className: 'agy-group-card' }, [head, body]));
    }

    const glassTitleEl = el('span', { className: 'agy-section-title', text: L().glassTitle });
    const glassDescEl = el('div', { className: 'agy-section-desc', text: L().glassDesc });
    const softGlassSection = el('div', { className: 'agy-section' }, [
      el('div', { className: 'agy-section-head' }, [
        glassTitleEl,
        glassResetBtn,
      ]),
      glassDescEl,
      sceneRow,
      glassBlurSlider.row,
      groupsContainer,
    ]);

    paneMaterial.appendChild(bgSection);
    paneMaterial.appendChild(softGlassSection);

    // ==================== TAB 3: COLORS (MERGED ACCENTS + 6 WORKING CHANNELS + SAVE SNAPSHOT) ====================

    const accentDotsRow = el('div', { className: 'agy-accent-row' });
    const buildQuickAccents = () => {
      accentDotsRow.replaceChildren();
      const isDark = detectDarkTone();
      const defs = getEffectiveDefaults();
      const activeAcc = (state.config.customColors?.accent || defs.accent || '').toUpperCase();
      for (const item of state.quickAccents) {
        const hex = (isDark ? item.dark : item.light).toUpperCase();
        const lbl = itemLabel(item);
        const b = el('button', {
          type: 'button',
          className: 'agy-accent-dot',
          attrs: {
            title: lbl + ' ' + hex,
            'aria-label': lbl,
            'aria-pressed': String(activeAcc === hex),
          },
          onClick: () => sendPatch({ customColors: { accent: hex }, paused: false }),
        }, [
          el('span', { className: 'agy-accent-dot-inner', style: { background: hex } }),
        ]);
        accentDotsRow.appendChild(b);
      }
    };

    const colorControls = new Map();
    const colorGrid = el('div', { className: 'agy-color-grid' });
    const COLOR_FIELD_KEYS = ['canvas', 'sidebar', 'accent', 'surface', 'codeColor', 'foreground'];

    for (const key of COLOR_FIELD_KEYS) {
      const initLabel = L().colorFields[key];
      const picker = el('input', {
        type: 'color',
        className: 'agy-color-input',
        attrs: { 'aria-label': initLabel },
        onInput: () => {
          const hex = normalizeHex(picker.value);
          if (!hex) return;
          hexInput.value = hex;
          tile.setAttribute('data-custom', 'true');
          sendPatch({ customColors: { [key]: hex }, paused: false }, false);
        },
        onChange: () => {
          const hex = normalizeHex(picker.value);
          if (hex) sendPatch({ customColors: { [key]: hex }, paused: false }, true);
        },
      });
      const hexInput = el('input', {
        type: 'text',
        className: 'agy-hex-input',
        attrs: { maxlength: '7', spellcheck: 'false', 'aria-label': initLabel + ' HEX' },
        onChange: () => {
          const trimmed = hexInput.value.trim();
          if (!trimmed) {
            sendPatch({ customColors: { [key]: '' } }, true);
            return;
          }
          const prefixed = trimmed.startsWith('#') ? trimmed : '#' + trimmed;
          const hex = normalizeHex(prefixed);
          if (hex) {
            picker.value = hex;
            hexInput.value = hex;
            sendPatch({ customColors: { [key]: hex }, paused: false }, true);
          } else {
            syncUi();
          }
        },
      });
      const resetOneBtn = el('button', {
        type: 'button',
        className: 'agy-color-reset',
        text: '×',
        attrs: { 'aria-label': L().colorResetOneAria(initLabel), title: L().colorResetOneTitle },
        onClick: () => sendPatch({ customColors: { [key]: '' } }, true),
      });
      const nameEl = el('span', { className: 'agy-color-name', text: initLabel });
      const tile = el('div', { className: 'agy-color-tile', attrs: { 'data-custom': 'false' } }, [
        el('div', { className: 'agy-color-well' }, [picker]),
        el('div', { className: 'agy-color-meta' }, [
          nameEl,
          hexInput,
        ]),
        resetOneBtn,
      ]);
      colorControls.set(key, { tile, picker, hexInput, nameEl, resetOneBtn });
      colorGrid.appendChild(tile);
    }

    const clearCustomColorsBtn = el('button', {
      type: 'button',
      className: 'agy-pill-toggle',
      text: L().clearColorsBtn,
      onClick: () => sendPatch({ customColors: null }),
    });

    const themeNameInput = el('input', {
      type: 'text',
      className: 'agy-text-input',
      attrs: { placeholder: L().savePlaceholder, maxlength: '24' },
    });
    const saveThemeBtn = el('button', {
      type: 'button',
      className: 'agy-btn agy-btn-primary',
      text: L().saveBtn,
      onClick: () => void doSaveSnapshot(themeNameInput),
    });
    const colorsSavedListEl = el('div', { className: 'agy-saved-list' });

    const colorsTitleEl = el('span', { className: 'agy-section-title', text: L().colorsTitle });
    const colorsDescEl = el('div', { className: 'agy-section-desc', text: L().colorsDesc });
    const saveSnapshotTitleEl = el('span', { className: 'agy-section-title', text: L().saveSnapshotTitle });
    const saveSnapshotDescEl = el('div', { className: 'agy-section-desc', text: L().saveSnapshotDesc });

    paneColors.appendChild(el('div', { className: 'agy-section' }, [
      el('div', { className: 'agy-section-head' }, [
        colorsTitleEl,
        clearCustomColorsBtn,
      ]),
      colorsDescEl,
      accentDotsRow,
      colorGrid,
    ]));

    paneColors.appendChild(el('div', { className: 'agy-section' }, [
      el('div', { className: 'agy-section-head' }, [
        saveSnapshotTitleEl,
      ]),
      saveSnapshotDescEl,
      el('div', { className: 'agy-save-row' }, [themeNameInput, saveThemeBtn]),
      colorsSavedListEl,
    ]));

    // ==================== TAB 4: APPEARANCE (DECOR, TYPOGRAPHY & ADVANCED) ====================

    // 4.1 Vector Decor Pack with Master Toggle
    const decorBodyWrap = el('div', { style: { marginTop: '8px' } });
    const decorGrid = el('div', { className: 'agy-decor-grid' });
    const decorWideList = el('div', { className: 'agy-decor-wide-list' });
    const decorButtons = new Map();
    const decorRefs = new Map();

    for (const pack of state.decorPacks) {
      if (pack.id === 'none') continue;
      if (pack.group === 'special') {
        const nameEl = el('span', { className: 'agy-pattern-name', text: itemLabel(pack) });
        const subEl = el('span', { className: 'agy-decor-wide-sub', text: itemDesc(pack) });
        const btn = el('button', {
          type: 'button',
          className: 'agy-decor-wide-card',
          attrs: { 'aria-pressed': 'false', title: itemDesc(pack) || itemLabel(pack) },
          onClick: () => {
            state.lastDecorPack = pack.id;
            sendPatch({ decorPack: pack.id, paused: false });
          },
        }, [
          el('div', { className: 'agy-decor-wide-thumb' }, [makeDecorPreviewSvg(pack.id)]),
          el('div', { className: 'agy-decor-wide-meta' }, [nameEl, subEl]),
        ]);
        decorButtons.set(pack.id, btn);
        decorRefs.set(pack.id, { btn, nameEl, subEl, pack });
        decorWideList.appendChild(btn);
      } else {
        const nameEl = el('span', { className: 'agy-pattern-name', text: itemLabel(pack) });
        const btn = el('button', {
          type: 'button',
          className: 'agy-pattern-card',
          attrs: { 'aria-pressed': 'false', title: itemDesc(pack) || itemLabel(pack) },
          onClick: () => {
            state.lastDecorPack = pack.id;
            sendPatch({ decorPack: pack.id, paused: false });
          },
        }, [
          el('div', { className: 'agy-pattern-thumb' }, [makeDecorPreviewSvg(pack.id)]),
          nameEl,
        ]);
        decorButtons.set(pack.id, btn);
        decorRefs.set(pack.id, { btn, nameEl, subEl: null, pack });
        decorGrid.appendChild(btn);
      }
    }
    decorBodyWrap.appendChild(decorGrid);
    decorBodyWrap.appendChild(decorWideList);

    const decorMasterSwitch = makeSwitchRow(
      L().decorTitle,
      L().decorSub,
      enabled => {
        if (!enabled) {
          sendPatch({ decorPack: 'none' }, true);
        } else {
          const fallback = getCurrentPresetMeta().decorPack || 'botanical';
          const restore = (state.lastDecorPack && state.lastDecorPack !== 'none') ? state.lastDecorPack : fallback;
          sendPatch({ decorPack: restore, paused: false }, true);
        }
      },
    );

    const decorSection = el('div', { className: 'agy-section' }, [
      decorMasterSwitch.row,
      decorBodyWrap,
    ]);

    // 4.2 Readability, Geometry & Typography
    const sidebarAccentsSwitch = makeSwitchRow(
      L().sidebarAccentsTitle,
      L().sidebarAccentsSub,
      val => sendPatch({ sidebarAccents: val }),
    );
    const radiusSlider = makeSlider({
      label: L().cornerRadius,
      min: 6,
      max: 18,
      step: 1,
      format: v => Math.round(v) + ' px',
      getDefault: () => getCurrentPresetMeta().cornerRadius ?? 11,
      onInput: (v, imm) => sendPatch({ cornerRadius: Math.round(v) }, imm),
    });
    const lhSlider = makeSlider({
      label: L().proseLineHeight,
      min: 1.45,
      max: 1.85,
      step: 0.02,
      format: v => Number(v).toFixed(2),
      getDefault: () => getCurrentPresetMeta().proseLineHeight ?? 1.66,
      onInput: (v, imm) => sendPatch({ proseLineHeight: Number(v.toFixed(2)) }, imm),
    });

    const uiFontSelect = el('select', {
      className: 'agy-select',
      onChange: () => sendPatch({ uiFont: uiFontSelect.value }),
    });
    const monoFontSelect = el('select', {
      className: 'agy-select',
      onChange: () => sendPatch({ monoFont: monoFontSelect.value }),
    });
    const populateSelect = (selectEl, items, currentValue) => {
      const tr = L();
      selectEl.replaceChildren();
      let found = false;
      for (const item of items) {
        if (item.value === currentValue) found = true;
        const optLabel = item.value === '' ? tr.systemDefaultFont : item.label;
        selectEl.appendChild(el('option', { value: item.value, text: optLabel }));
      }
      if (currentValue && !found) {
        selectEl.appendChild(el('option', { value: currentValue, text: currentValue + tr.customFontSuffix }));
      }
      selectEl.value = currentValue || '';
    };

    const typoTitleEl = el('span', { className: 'agy-section-title', text: L().typoTitle });
    const uiFontLabelEl = el('span', { className: 'agy-control-label', text: L().uiFontLabel });
    const monoFontLabelEl = el('span', { className: 'agy-control-label', text: L().monoFontLabel });

    const typoSection = el('div', { className: 'agy-section' }, [
      el('div', { className: 'agy-section-head' }, [typoTitleEl]),
      sidebarAccentsSwitch.row,
      el('div', { className: 'agy-slider-group', style: { marginTop: '10px' } }, [
        radiusSlider.row,
        lhSlider.row,
      ]),
      el('div', { className: 'agy-font-grid' }, [
        el('div', { className: 'agy-field' }, [
          uiFontLabelEl,
          uiFontSelect,
        ]),
        el('div', { className: 'agy-field' }, [
          monoFontLabelEl,
          monoFontSelect,
        ]),
      ]),
    ]);

    // 4.3 Advanced Fold with Two-Step Reset Confirmation (B5)
    const triggerSwitch = makeSwitchRow(L().showTriggerTitle, L().showTriggerSub, val => {
      sendPatch({ showTriggerButton: val });
    });
    const cssArea = el('textarea', {
      className: 'agy-textarea',
      attrs: { spellcheck: 'false', placeholder: L().customCssPlaceholder },
      onInput: () => { state.cssDirty = true; },
    });
    const saveCssBtn = el('button', {
      type: 'button',
      className: 'agy-btn agy-btn-primary',
      text: L().saveCssBtn,
      onClick: async () => {
        try {
          const res = await callRpc('saveCustomCss', { css: cssArea.value });
          if (res?.ok && res.state) {
            state.cssDirty = false;
            applyIncomingState(res.state);
            setStatus(L().statusCssApplied, 'ok');
          } else if (res?.error) {
            setStatus(formatFriendlyError(res.error), 'error');
          }
        } catch (err) {
          setStatus(formatFriendlyError(err), 'error');
        }
      },
    });

    let resetConfirmTimer = null;
    const clearResetConfirm = () => {
      clearTimeout(resetConfirmTimer);
      state.resetConfirm = false;
      resetBtn.textContent = L().resetBtn;
      resetBtn.setAttribute('data-confirm', 'false');
    };
    const resetBtn = el('button', {
      type: 'button',
      className: 'agy-btn agy-btn-danger',
      text: L().resetBtn,
      attrs: { 'data-confirm': 'false', title: L().resetBtnTitle },
      onClick: async () => {
        if (!state.resetConfirm) {
          state.resetConfirm = true;
          resetBtn.textContent = L().resetBtnConfirm;
          resetBtn.setAttribute('data-confirm', 'true');
          clearTimeout(resetConfirmTimer);
          resetConfirmTimer = setTimeout(clearResetConfirm, 3000);
          return;
        }
        clearResetConfirm();
        try {
          const res = await callRpc('resetConfig', {});
          if (res?.ok && res.state) {
            state.bgMode = 'pattern';
            applyIncomingState(res.state);
            setStatus(L().statusResetDone, 'ok');
          }
        } catch (err) {
          setStatus(formatFriendlyError(err), 'error');
        }
      },
    });

    const customCssLabelEl = el('span', { className: 'agy-control-label', text: L().customCssLabel });
    const advancedTitleEl = el('span', { text: L().advancedTitle });
    const foldArrow = el('span', { text: '▸' });
    const foldBody = el('div', { className: 'agy-fold-body', hidden: true }, [
      triggerSwitch.row,
      el('div', { className: 'agy-field' }, [
        customCssLabelEl,
        cssArea,
      ]),
      el('div', { className: 'agy-btn-row' }, [resetBtn, saveCssBtn]),
    ]);
    const foldBtn = el('button', {
      type: 'button',
      className: 'agy-fold-btn',
      attrs: { 'aria-expanded': 'false' },
      onClick: () => {
        state.advancedOpen = !state.advancedOpen;
        foldBody.hidden = !state.advancedOpen;
        foldBtn.setAttribute('aria-expanded', String(state.advancedOpen));
        foldArrow.textContent = state.advancedOpen ? '▾' : '▸';
      },
    }, [
      advancedTitleEl,
      foldArrow,
    ]);
    const advancedSection = el('div', { className: 'agy-section' }, [foldBtn, foldBody]);

    paneAppearance.appendChild(decorSection);
    paneAppearance.appendChild(typoSection);
    paneAppearance.appendChild(advancedSection);

    // ==================== ASSEMBLE PANEL ====================

    const bodyWrap = el('div', { className: 'agy-body' }, [
      paneThemes,
      paneMaterial,
      paneColors,
      paneAppearance,
    ]);
    const footer = el('div', { className: 'agy-footer' }, [
      statusEl,
      el('span', { text: 'Alt+Shift+T' }),
    ]);

    const panel = el('aside', {
      className: 'agy-panel',
      attrs: { 'data-open': 'false', role: 'dialog', 'aria-label': L().panelAria },
    }, [header, modeStrip, tabsBar, bodyWrap, footer]);

    rootWrap.appendChild(fallbackTriggerBtn);
    rootWrap.appendChild(panel);
    document.body.appendChild(host);

    const applyLocaleText = () => {
      const tr = L();
      panel.setAttribute('aria-label', tr.panelAria);
      rootWrap.setAttribute('data-lang', getLang());

      langToggleBtn.textContent = tr.langToggleText;
      langToggleBtn.title = tr.langToggleTitle;
      langToggleBtn.setAttribute('aria-label', tr.langToggleAria);
      compareBtn.title = tr.compareTitle;
      closeBtn.setAttribute('aria-label', tr.closeAria);

      modeLabelEl.textContent = tr.modeLabel;
      modeButtons.get('system').textContent = tr.modeSystem;
      modeButtons.get('light').textContent = tr.modeLight;
      modeButtons.get('dark').textContent = tr.modeDark;

      for (const [id, i18nKey] of TAB_DEFS) {
        const b = tabButtons.get(id);
        if (b) b.textContent = tr[i18nKey];
      }

      classicTitleEl.textContent = tr.classicTitle;
      classicBadgeEl.textContent = tr.classicBadge;
      seasonTitleEl.textContent = tr.seasonTitle;
      seasonTagEl.textContent = tr.seasonTag;
      specialTitleEl.textContent = tr.specialTitle;
      specialTagEl.textContent = tr.specialTag;
      savedTitleEl.textContent = tr.savedTitle;
      savedTagEl.textContent = tr.savedTag;
      quickSaveNameInput.placeholder = tr.savePlaceholder;
      quickSaveBtn.textContent = tr.saveBtn;

      bgTitleEl.textContent = tr.bgTitle;
      bgModeBtns.get('pattern').textContent = tr.bgPattern;
      bgModeBtns.get('custom').textContent = tr.bgCustom;
      for (const [, ref] of patternNameEls.entries()) {
        ref.nameEl.textContent = itemLabel(ref.pat);
        ref.btn.title = itemDesc(ref.pat) || itemLabel(ref.pat);
      }
      patternOpacitySlider.setLabel(tr.patternOpacity);
      uploadWpBtn.textContent = tr.chooseWpBtn;
      wpHintEl.textContent = tr.wpHint;
      wpScrimSlider.setLabel(tr.wpScrim);
      wpBlurSlider.setLabel(tr.wpBlur);
      glassResponseSwitch.setText(tr.glassResponseTitle, tr.glassResponseSub);

      glassTitleEl.textContent = tr.glassTitle;
      glassResetBtn.textContent = tr.glassResetBtn;
      glassResetBtn.title = tr.glassResetTitle;
      glassDescEl.textContent = tr.glassDesc;
      glassBlurSlider.setLabel(tr.glassBlur);
      for (const [, ref] of sceneNameEls.entries()) {
        ref.nameEl.textContent = tr[ref.sc.nameKey];
        ref.btn.title = tr.sceneTitle(ref.pctNum);
      }
      for (const [, ref] of groupRefs.entries()) {
        ref.titleSpan.textContent = tr[ref.titleKey];
        ref.modDot.title = tr.groupModTip;
      }
      for (const [key, ref] of glassTileRefs.entries()) {
        const [pLabel, pTitle] = tr.panels[key] || [key, ''];
        ref.slider.setLabel(pLabel);
        ref.tile.title = pTitle + tr.dblResetSuffix;
      }

      colorsTitleEl.textContent = tr.colorsTitle;
      clearCustomColorsBtn.textContent = tr.clearColorsBtn;
      colorsDescEl.textContent = tr.colorsDesc;
      for (const key of COLOR_FIELD_KEYS) {
        const ctrl = colorControls.get(key);
        if (!ctrl) continue;
        const lbl = tr.colorFields[key];
        ctrl.nameEl.textContent = lbl;
        ctrl.picker.setAttribute('aria-label', lbl);
        ctrl.hexInput.setAttribute('aria-label', lbl + ' HEX');
        ctrl.resetOneBtn.title = tr.colorResetOneTitle;
        ctrl.resetOneBtn.setAttribute('aria-label', tr.colorResetOneAria(lbl));
      }
      saveSnapshotTitleEl.textContent = tr.saveSnapshotTitle;
      saveSnapshotDescEl.textContent = tr.saveSnapshotDesc;
      themeNameInput.placeholder = tr.savePlaceholder;
      saveThemeBtn.textContent = tr.saveBtn;

      decorMasterSwitch.setText(tr.decorTitle, tr.decorSub);
      for (const [, ref] of decorRefs.entries()) {
        ref.nameEl.textContent = itemLabel(ref.pack);
        ref.btn.title = itemDesc(ref.pack) || itemLabel(ref.pack);
        if (ref.subEl) ref.subEl.textContent = itemDesc(ref.pack);
      }
      typoTitleEl.textContent = tr.typoTitle;
      sidebarAccentsSwitch.setText(tr.sidebarAccentsTitle, tr.sidebarAccentsSub);
      radiusSlider.setLabel(tr.cornerRadius);
      lhSlider.setLabel(tr.proseLineHeight);
      uiFontLabelEl.textContent = tr.uiFontLabel;
      monoFontLabelEl.textContent = tr.monoFontLabel;
      advancedTitleEl.textContent = tr.advancedTitle;
      triggerSwitch.setText(tr.showTriggerTitle, tr.showTriggerSub);
      customCssLabelEl.textContent = tr.customCssLabel;
      cssArea.placeholder = tr.customCssPlaceholder;
      saveCssBtn.textContent = tr.saveCssBtn;
      resetBtn.textContent = state.resetConfirm ? tr.resetBtnConfirm : tr.resetBtn;
      resetBtn.title = tr.resetBtnTitle;
    };

    const syncDrawerGlassVars = isDark => {
      const dg = state.drawerGlass?.[isDark ? 'dark' : 'light'];
      if (!dg) return;
      rootWrap.style.setProperty('--d-glass-bg', dg.bg);
      rootWrap.style.setProperty('--d-glass-sheen', dg.sheen);
      rootWrap.style.setProperty('--d-glass-rim', dg.rim);
      rootWrap.style.setProperty('--d-glass-shadow', dg.shadow);
      rootWrap.style.setProperty('--d-glass-backdrop', dg.backdrop);
      rootWrap.style.setProperty('--d-bg-subtle', dg.subBg);
      rootWrap.style.setProperty('--d-hover', dg.hoverBg);
      rootWrap.style.setProperty('--d-track', dg.trackBg);
      rootWrap.style.setProperty('--d-pill', dg.pillBg);
      rootWrap.style.setProperty('--d-input-bg', dg.inputBg);
      rootWrap.style.setProperty('--d-border', dg.border);
      rootWrap.style.setProperty('--d-divider', dg.divider);
    };

    const syncUi = () => {
      const c = state.config || {};
      const isDark = detectDarkTone();
      const lang = getLang();
      rootWrap.setAttribute('data-tone', isDark ? 'dark' : 'light');
      syncDrawerGlassVars(isDark);
      if (state.lastLocaleLang !== lang) {
        state.lastLocaleLang = lang;
        applyLocaleText();
      }

      if (state.lastGalleryTone !== isDark || state.lastGalleryLang !== lang) {
        buildGallery();
      }

      const curPreset = getCurrentPresetMeta();
      brandPresetPill.textContent = presetDisplayName(curPreset);
      if (statusEl.getAttribute('data-kind') === 'idle' || !statusEl.getAttribute('data-kind')) {
        statusEl.textContent = getIdleStatusText();
      }

      const paused = Boolean(c.paused);
      compareBtn.setAttribute('aria-pressed', String(paused));
      compareBtn.textContent = paused ? L().resume : L().compare;

      for (const [id, btn] of presetButtons.entries()) {
        btn.setAttribute('aria-pressed', String(c.preset === id && !paused));
      }
      for (const [val, btn] of modeButtons.entries()) {
        btn.setAttribute('aria-pressed', String((c.themeMode || 'light') === val));
      }

      const defs = getEffectiveDefaults();
      const cc = c.customColors && typeof c.customColors === 'object' ? c.customColors : {};
      const activeAccentHex = normalizeHex(cc.accent) || normalizeHex(defs.accent) || (isDark ? '#38BDF8' : '#0EA5E9');
      const accentsSig = isDark + '|' + lang + '|' + activeAccentHex;
      if (state.lastAccentsSig !== accentsSig) {
        state.lastAccentsSig = accentsSig;
        buildQuickAccents();
      }
      rootWrap.style.setProperty('--d-accent', activeAccentHex);
      rootWrap.style.setProperty('--d-accent-soft', 'color-mix(in srgb, ' + activeAccentHex + ' ' + (isDark ? '17%' : '12%') + ', transparent)');
      clearCustomColorsBtn.disabled = Object.keys(cc).length === 0;

      const activeEl = shadow.activeElement;
      for (const key of COLOR_FIELD_KEYS) {
        const ctrl = colorControls.get(key);
        if (!ctrl) continue;
        const customHex = normalizeHex(cc[key]);
        const effectiveHex = customHex || normalizeHex(defs[key]) || '#0EA5E9';
        ctrl.tile.setAttribute('data-custom', String(Boolean(customHex)));
        if (activeEl !== ctrl.picker) ctrl.picker.value = effectiveHex;
        if (activeEl !== ctrl.hexInput) ctrl.hexInput.value = effectiveHex;
      }

      syncThemeFilterVisibility();

      // Material Tab — Canvas Background sync
      const wpActive = c.wallpaper === 'custom' && Boolean(c.wallpaperPath);
      if (wpActive) state.bgMode = 'custom';
      syncBgModeView();
      const wpSig = lang + '|' + wpActive + '|' + (c.wallpaperPath || '') + '|' + JSON.stringify(state.wallpapers || []);
      if (state.lastWallpapersSig !== wpSig) {
        state.lastWallpapersSig = wpSig;
        renderWallpapersList();
      }

      const scrimVal = Number.isFinite(Number(c.wallpaperScrim)) ? Number(c.wallpaperScrim) : 0.62;
      wpScrimSlider.setVal(scrimVal);
      wpScrimSlider.input.disabled = !wpActive;
      wpScrimSlider.row.setAttribute('data-muted', String(!wpActive));

      const blurVal = Number.isFinite(Number(c.wallpaperBlur)) ? Number(c.wallpaperBlur) : 0;
      wpBlurSlider.setVal(blurVal);
      wpBlurSlider.input.disabled = !wpActive;
      wpBlurSlider.row.setAttribute('data-muted', String(!wpActive));

      glassResponseSwitch.btn.setAttribute('aria-checked', String(Boolean(c.glassResponseEnabled)));

      const activePattern = c.canvasPattern || 'none';
      for (const [id, btn] of patternButtons.entries()) {
        btn.setAttribute('aria-pressed', String(activePattern === id));
      }
      const patOp = Number.isFinite(Number(c.patternOpacity)) ? Number(c.patternOpacity) : 0.08;
      patternOpacitySlider.setVal(patOp);
      patternOpacitySlider.input.disabled = activePattern === 'none';
      patternOpacitySlider.row.setAttribute('data-muted', String(activePattern === 'none'));

      // Material Tab — Soft-Light Glass 11 panels + scenes + group modified indicators
      const vals = {};
      for (const def of ALL_GLASS_ITEMS) {
        const val = Number.isFinite(Number(c[def.key])) ? Number(c[def.key]) : getDefaultGlassVal(def.key);
        vals[def.key] = val;
        glassPanelSliders.get(def.key)?.setVal(val);
      }
      for (const sc of GLASS_SCENES) {
        const matched = ALL_GLASS_ITEMS.every(def => Math.abs(vals[def.key] - sc.pct) < 0.005);
        sceneButtons.get(sc.id)?.setAttribute('aria-pressed', String(matched));
      }
      for (const [grpId, ref] of groupRefs.entries()) {
        const hasMod = ref.items.some(def => Math.abs(vals[def.key] - getDefaultGlassVal(def.key)) > 0.005)
          || (grpId === 'chat' && Boolean(c.glassResponseEnabled));
        ref.head.setAttribute('data-modified', String(hasMod));
      }

      const glassBlurVal = Number.isFinite(Number(c.glassBlur)) ? Number(c.glassBlur) : 0;
      glassBlurSlider.setVal(glassBlurVal);

      // Appearance Tab — Decor master switch + Typography
      const activeDecor = c.decorPack || 'none';
      const decorEnabled = activeDecor !== 'none';
      if (decorEnabled) state.lastDecorPack = activeDecor;
      decorMasterSwitch.btn.setAttribute('aria-checked', String(decorEnabled));
      decorBodyWrap.hidden = !decorEnabled;
      for (const [id, btn] of decorButtons.entries()) {
        btn.setAttribute('aria-pressed', String(activeDecor === id));
      }

      sidebarAccentsSwitch.btn.setAttribute('aria-checked', String(c.sidebarAccents !== false));

      const rad = Number.isFinite(Number(c.cornerRadius)) ? Number(c.cornerRadius) : 11;
      radiusSlider.setVal(rad);

      const lh = Number.isFinite(Number(c.proseLineHeight)) ? Number(c.proseLineHeight) : 1.66;
      lhSlider.setVal(lh);

      const uiFontVal = c.uiFont || '';
      const uiFontsSig = lang + '|' + uiFontVal + '|' + state.uiFonts.map(f => f.value).join(',');
      if (state.lastUiFontsSig !== uiFontsSig) {
        state.lastUiFontsSig = uiFontsSig;
        populateSelect(uiFontSelect, state.uiFonts, uiFontVal);
      }
      const monoFontVal = c.monoFont || '';
      const monoFontsSig = lang + '|' + monoFontVal + '|' + state.monoFonts.map(f => f.value).join(',');
      if (state.lastMonoFontsSig !== monoFontsSig) {
        state.lastMonoFontsSig = monoFontsSig;
        populateSelect(monoFontSelect, state.monoFonts, monoFontVal);
      }
      triggerSwitch.btn.setAttribute('aria-checked', String(c.showTriggerButton !== false));

      if (!state.cssDirty) {
        cssArea.value = state.customCss || '';
      }

      mountTriggerInBestAnchor();
      syncDomObserver();
      syncTriggerStates();
    };

    const applyIncomingState = next => {
      if (!next || typeof next !== 'object') return;
      if (next.config && typeof next.config === 'object') state.config = Object.assign({}, next.config);
      if (Array.isArray(next.presets) && next.presets.length) {
        const nextSig = next.presets.map(p => p.id).join(',');
        state.presets = next.presets;
        if (nextSig !== state.lastPresetsSig) {
          buildGallery();
        }
      }
      if (Array.isArray(next.wallpapers)) state.wallpapers = next.wallpapers;
      if (Array.isArray(next.uiFonts) && next.uiFonts.length) state.uiFonts = next.uiFonts;
      if (Array.isArray(next.monoFonts) && next.monoFonts.length) state.monoFonts = next.monoFonts;
      if (next.drawerGlass && typeof next.drawerGlass === 'object') state.drawerGlass = next.drawerGlass;
      if (typeof next.customCss === 'string' && !state.cssDirty) state.customCss = next.customCss;
      syncUi();
    };

    let anchorSyncTimer = null;
    const scheduleAnchorSync = () => {
      clearTimeout(anchorSyncTimer);
      anchorSyncTimer = setTimeout(() => {
        if (state.config.showTriggerButton === false) return;
        mountTriggerInBestAnchor();
        if (state.open) syncPanelPosition();
      }, 150);
    };
    let domObserver = null;
    const syncDomObserver = () => {
      const wantTrigger = state.config.showTriggerButton !== false;
      if (!wantTrigger) {
        clearTimeout(anchorSyncTimer);
        if (domObserver) {
          try { domObserver.disconnect(); } catch {}
          domObserver = null;
        }
        return;
      }
      if (!domObserver && typeof MutationObserver === 'function') {
        domObserver = new MutationObserver(() => {
          if (state.config.showTriggerButton === false) return;
          if (!hostTriggerBtn || !hostTriggerBtn.isConnected) scheduleAnchorSync();
        });
        domObserver.observe(document.body, { childList: true, subtree: true });
      }
    };

    buildGallery();
    syncUi();

    const onKeyDown = e => {
      if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && String(e.key || '').toLowerCase() === 't') {
        e.preventDefault();
        setOpen(!state.open);
        return;
      }
      if (e.key === 'Escape' && state.open) {
        const active = shadow.activeElement;
        if (active && (active.tagName === 'SELECT' || active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
          active.blur?.();
          return;
        }
        e.preventDefault();
        setOpen(false);
      }
    };

    const onDocPointerDown = e => {
      if (!state.open) return;
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
      if (path.includes(host)) return;
      if (hostTriggerBtn && (path.includes(hostTriggerBtn) || e.target === hostTriggerBtn)) return;
      setOpen(false);
    };

    const onResize = () => {
      if (state.open) syncPanelPosition();
    };

    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('pointerdown', onDocPointerDown, true);
    window.addEventListener('resize', onResize);

    window.__agyPureThemeUpdateDrawer = nextState => applyIncomingState(nextState);
    window.__agyPureThemeOnToneChange = (isDark, isPaused) => {
      if (typeof isPaused === 'boolean') state.config.paused = isPaused;
      syncUi();
      rootWrap.setAttribute('data-tone', isDark ? 'dark' : 'light');
      syncDrawerGlassVars(Boolean(isDark));
    };
    window.__agyPureThemeDrawerCleanup = () => {
      clearTimeout(patchTimer);
      clearTimeout(statusTimer);
      clearTimeout(anchorSyncTimer);
      clearTimeout(resetConfirmTimer);
      setHighlightPanel('');
      if (domObserver) {
        try { domObserver.disconnect(); } catch {}
        domObserver = null;
      }
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('pointerdown', onDocPointerDown, true);
      window.removeEventListener('resize', onResize);
      if (hostTriggerBtn && hostTriggerBtn.isConnected) hostTriggerBtn.remove();
      document.getElementById(CFG.triggerStyleId)?.remove();
      for (const item of pendingRpc.values()) clearTimeout(item.timer);
      pendingRpc.clear();
      delete window.__agyPureThemeResolve;
      delete window.__agyPureThemeUpdateDrawer;
      delete window.__agyPureThemeOnToneChange;
      host.remove();
    };

    return true;
  };

  if (mountDrawer()) {
    return { mounted: true, deferred: false };
  }

  let done = false;
  let obs = null;
  const cancelDeferred = () => {
    done = true;
    document.removeEventListener?.('DOMContentLoaded', retry);
    if (obs) {
      try { obs.disconnect(); } catch {}
      obs = null;
    }
  };
  const retry = () => {
    if (done || !document.body) return;
    cancelDeferred();
    mountDrawer();
  };
  window.__agyPureThemeDrawerCleanup = cancelDeferred;
  document.addEventListener?.('DOMContentLoaded', retry);
  if (typeof MutationObserver === 'function' && document.documentElement) {
    obs = new MutationObserver(() => {
      if (document.body) retry();
    });
    obs.observe(document.documentElement, { childList: true });
  }
  return { mounted: false, deferred: true };
})()`;
}

export function buildDrawerStatePushExpression(state) {
  return `(() => { window.__agyPureThemeUpdateDrawer?.(${JSON.stringify(state)}); return true; })()`;
}
