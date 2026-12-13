import {
  getDecorCatalog,
  getPatternCatalog,
  getPresetCatalog,
  QUICK_ACCENTS,
} from './palettes.mjs';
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
  --d-bg-subtle: rgba(255, 255, 255, 0.34);
  --d-track: rgba(15, 23, 42, 0.085);
  --d-pill: rgba(255, 255, 255, 0.72);
  --d-pill-shadow: 0 1px 2px rgba(14, 70, 110, 0.08), 0 0 0 1px rgba(14, 70, 110, 0.06);
  --d-border: rgba(15, 23, 42, 0.14);
  --d-divider: rgba(15, 23, 42, 0.09);
  --d-ink: #172530;
  --d-ink-2: #3d5668;
  --d-ink-3: #577184;
  --d-hover: rgba(255, 255, 255, 0.58);
  --d-input-bg: rgba(255, 255, 255, 0.54);
  --d-shadow: 0 4px 12px rgba(14, 70, 110, 0.08), 0 18px 44px rgba(14, 70, 110, 0.16);
  --d-glass-bg: rgba(203, 233, 252, 0.493);
  --d-glass-sheen: linear-gradient(135deg, rgba(255, 255, 255, 0.459) 0%, rgba(255, 255, 255, 0.131) 45%, rgba(14, 165, 233, 0.082) 100%);
  --d-glass-rim: rgba(255, 255, 255, 0.80);
  --d-glass-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), inset 0 -1px 0 rgba(14, 165, 233, 0.12), 0 18px 46px -10px rgba(14, 165, 233, 0.20), 0 4px 14px rgba(15, 23, 42, 0.09);
  --d-glass-backdrop: none;
  --d-accent: #0ea5e9;
  --d-accent-soft: rgba(14, 165, 233, 0.14);
  --d-accent-fg: #ffffff;
  --d-sky: #3b96d4;
  --d-warn: #d97706;
  --d-warn-soft: rgba(217, 119, 6, 0.14);
  --d-danger: #dc2626;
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
  --d-track: rgba(255, 255, 255, 0.09);
  --d-pill: rgba(255, 255, 255, 0.14);
  --d-pill-shadow: 0 1px 3px rgba(0, 0, 0, 0.36);
  --d-border: rgba(255, 255, 255, 0.15);
  --d-divider: rgba(255, 255, 255, 0.10);
  --d-ink: #f4f4f6;
  --d-ink-2: #d2d2d9;
  --d-ink-3: #a0a0aa;
  --d-hover: rgba(255, 255, 255, 0.11);
  --d-input-bg: rgba(0, 0, 0, 0.24);
  --d-shadow: 0 6px 16px rgba(0, 0, 0, 0.48), 0 22px 52px rgba(0, 0, 0, 0.62);
  --d-glass-bg: rgba(46, 49, 53, 0.52);
  --d-glass-sheen: linear-gradient(135deg, rgba(255, 255, 255, 0.118) 0%, rgba(255, 255, 255, 0.021) 46%, rgba(56, 189, 248, 0.093) 100%);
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

/* HyperOS 4 Soft-Light Glass Theme Studio Drawer */
.agy-panel {
  position: fixed;
  top: 74px;
  right: 14px;
  width: 360px;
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
  transition: opacity 160ms ease, transform 160ms ease, visibility 160ms linear;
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
  padding: 10px 13px;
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
  letter-spacing: -0.01em;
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
}
.agy-icon-btn:hover {
  background: var(--d-hover);
  color: var(--d-ink);
}

/* Top 2-Tab Bar */
.agy-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 8px 13px;
  border-bottom: 1px solid var(--d-divider);
  background: var(--d-bg-subtle);
  flex-shrink: 0;
}
.agy-tab-btn {
  height: 28px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--d-ink-2);
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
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
  padding: 11px 13px;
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
  margin: -3px 0 8px;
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

/* Theme Galleries (Classic 2x3 + Four Seasons 2x2) */
.agy-gallery {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.agy-sub-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 10px 0 6px;
}
.agy-swatch-card {
  display: flex;
  flex-direction: column;
  padding: 5px;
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
  height: 40px;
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

/* Full-width Featured Special Theme Card (e.g. Stellar Cosmos) */
.agy-special-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.agy-featured-card {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 6px;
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
  width: 108px;
  height: 48px;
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
.agy-control-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.agy-control-row + .agy-control-row {
  margin-top: 8px;
}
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
  min-width: 200px;
}
.agy-seg-btn {
  height: 24px;
  padding: 0 7px;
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
}

/* Quick Accent Swatch Dots */
.agy-accent-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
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
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 7px;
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

/* Save Custom Theme Row & Saved Chips */
.agy-save-row {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.agy-text-input {
  flex: 1;
  min-width: 0;
  height: 26px;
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
.agy-saved-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 5px 3px 8px;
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
  font-weight: 600;
}
.agy-chip-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 150px;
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
  width: 16px;
  height: 16px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--d-ink-3);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  font-size: 11px;
  flex-shrink: 0;
}
.agy-saved-del:hover {
  background: var(--d-hover);
  color: var(--d-danger);
}

/* Custom Wallpaper Upload Panel */
.agy-wp-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}
.agy-wp-file-input {
  display: none;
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
  height: 20px;
  padding: 0 8px;
  border-radius: 999px;
  border: 1px solid var(--d-border);
  background: var(--d-bg-subtle);
  color: var(--d-ink-2);
  font-family: inherit;
  font-size: 10px;
  font-weight: 500;
  cursor: pointer;
}
.agy-pill-toggle:hover {
  background: var(--d-hover);
  color: var(--d-ink);
}
.agy-pill-toggle[aria-pressed="true"] {
  border-color: var(--d-accent);
  background: var(--d-accent-soft);
  color: var(--d-accent);
  font-weight: 600;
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
}
.agy-glass-tile-wide {
  grid-column: 1 / -1;
}
.agy-glass-tile .agy-control-label {
  font-size: 10.5px;
}
.agy-glass-tile .agy-slider-val {
  font-size: 10.5px;
}
.agy-glass-tile .agy-range {
  margin: 2px 0 0;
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
  font-size: 11px;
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
  margin-top: 8px;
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0;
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
  height: 26px;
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
}
.agy-btn-primary:hover:not(:disabled) {
  filter: brightness(1.06);
  background: var(--d-accent);
}
.agy-btn-danger {
  color: var(--d-danger);
  border-color: rgba(220, 38, 38, 0.30);
  background: transparent;
}
.agy-btn-danger:hover {
  background: rgba(220, 38, 38, 0.08);
}

.agy-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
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
    drawerGlass,
    initialState: {
      ...initialState,
      drawerGlass,
    },
  };

  return `(() => {
  const CFG = ${JSON.stringify(payload)};
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const DRAWER_VER = '3.8.1';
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
      activeTab: 'colors',
      advancedOpen: false,
      cssDirty: false,
    };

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
      const text = String(rawErr?.message || rawErr || '');
      if (/timed out/i.test(text)) return '同步超时，请重试';
      if (/binding unavailable/i.test(text)) return '主题服务正在重连，请稍候再试';
      if (/exceeds|10 MB/i.test(text)) return '图片体积超过 10 MB 限制';
      return text || '操作未完成，请重试';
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

    let statusTimer = null;
    const statusEl = el('span', { className: 'agy-status', text: '全界面 11 面板独立柔光玻璃 · 实时生效' });
    const setStatus = (msg, kind = 'idle') => {
      clearTimeout(statusTimer);
      statusEl.textContent = msg;
      statusEl.setAttribute('data-kind', kind);
      if (kind !== 'idle') {
        statusTimer = setTimeout(() => {
          statusEl.textContent = '全界面 11 面板独立柔光玻璃 · 实时生效';
          statusEl.setAttribute('data-kind', 'idle');
        }, 2800);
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
              setStatus('已保存并实时更新', 'ok');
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
        patchTimer = setTimeout(() => void flushPatch(), 90);
      }
    };

    const detectDarkTone = () => {
      const mode = state.config?.themeMode;
      if (mode === 'dark') return true;
      if (mode === 'light') return false;
      const curAttr = document.documentElement?.getAttribute('data-agy-pure-theme');
      if (curAttr === 'dark') return true;
      if (curAttr === 'light') return false;
      return Boolean(window.matchMedia?.('(prefers-color-scheme: dark)')?.matches);
    };

    const getEffectiveDefaults = () => {
      const p = state.presets.find(x => x.id === state.config.preset) || state.presets[0] || {};
      const isDark = detectDarkTone();
      const sw = (!isDark && p.lightSwatches)
        ? p.lightSwatches
        : (isDark && p.darkSwatches)
          ? p.darkSwatches
          : (p.swatches || {});
      return {
        canvas: sw.canvas || '#F8FCFF',
        sidebar: sw.sidebar || '#E4F2FE',
        surface: sw.surface || '#EEF7FF',
        accent: sw.accent || '#0EA5E9',
        foreground: sw.ink || '#172530',
        codeColor: sw.code || '#15803D',
      };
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
      const openStr = String(state.open);
      const pausedStr = String(Boolean(state.config.paused));
      if (hostTriggerBtn) {
        hostTriggerBtn.setAttribute('aria-expanded', openStr);
        hostTriggerBtn.setAttribute('data-paused', pausedStr);
      }
      fallbackTriggerBtn.setAttribute('aria-expanded', openStr);
      fallbackTriggerBtn.setAttribute('data-paused', pausedStr);
    };

    const setOpen = next => {
      state.open = Boolean(next);
      if (state.open) syncPanelPosition();
      panel.setAttribute('data-open', String(state.open));
      syncTriggerStates();
      if (state.open) {
        callRpc('getState', {}).then(res => {
          if (res?.ok && res.state) applyIncomingState(res.state);
        }).catch(() => {});
      }
    };

    const createHostTrigger = () => {
      const btn = el('button', {
        type: 'button',
        attrs: {
          [CFG.triggerAttr]: '1',
          'aria-label': 'AGY Pure Theme 主题配色工坊 (Alt+Shift+T)',
          title: '主题配色工坊 (Alt+Shift+T)',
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
      return btn;
    };

    const fallbackTriggerBtn = el('button', {
      type: 'button',
      className: 'agy-fallback-trigger',
      attrs: {
        'aria-label': 'AGY Pure Theme 主题配色工坊 (Alt+Shift+T)',
        title: '主题配色工坊 (Alt+Shift+T)',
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

    // Header
    const compareBtn = el('button', {
      type: 'button',
      className: 'agy-compare-btn',
      text: '对比原版',
      attrs: { 'aria-pressed': 'false', title: '临时恢复 Antigravity 原版外观对比效果' },
      onClick: () => sendPatch({ paused: !state.config.paused }),
    });

    const header = el('div', { className: 'agy-header' }, [
      el('div', { className: 'agy-brand' }, [
        makePaletteIcon(15),
        el('span', { className: 'agy-brand-title', text: 'AGY Pure Theme' }),
      ]),
      el('div', { className: 'agy-header-actions' }, [
        compareBtn,
        el('button', {
          type: 'button',
          className: 'agy-icon-btn',
          attrs: { 'aria-label': '关闭' },
          onClick: () => setOpen(false),
        }, [makeCloseIcon()]),
      ]),
    ]);

    // 2-Tab Navigation
    const tabColorsBtn = el('button', {
      type: 'button',
      className: 'agy-tab-btn',
      text: '配色定制',
      attrs: { role: 'tab', 'aria-selected': 'true' },
      onClick: () => switchTab('colors'),
    });
    const tabDecorBtn = el('button', {
      type: 'button',
      className: 'agy-tab-btn',
      text: '画布与装饰',
      attrs: { role: 'tab', 'aria-selected': 'false' },
      onClick: () => switchTab('decor'),
    });
    const tabsBar = el('div', { className: 'agy-tabs', attrs: { role: 'tablist' } }, [
      tabColorsBtn,
      tabDecorBtn,
    ]);

    const paneColors = el('div', { className: 'agy-tab-pane' });
    const paneDecor = el('div', { className: 'agy-tab-pane', hidden: true });

    const switchTab = tab => {
      state.activeTab = tab === 'decor' ? 'decor' : 'colors';
      tabColorsBtn.setAttribute('aria-selected', String(state.activeTab === 'colors'));
      tabDecorBtn.setAttribute('aria-selected', String(state.activeTab === 'decor'));
      paneColors.hidden = state.activeTab !== 'colors';
      paneDecor.hidden = state.activeTab !== 'decor';
    };

    // ---------------- TAB 1: COLORS & CUSTOM STUDIO ----------------

    const galleryEl = el('div', { className: 'agy-gallery' });
    const seasonGalleryEl = el('div', { className: 'agy-gallery' });
    const seasonHeaderEl = el('div', { className: 'agy-sub-head' }, [
      el('span', { className: 'agy-section-title', text: '春夏秋冬 · 四季主题' }),
      el('span', { className: 'agy-swatch-tag', text: '淡雅季节风物' }),
    ]);
    const specialGalleryEl = el('div', { className: 'agy-special-list' });
    const specialHeaderEl = el('div', { className: 'agy-sub-head' }, [
      el('span', { className: 'agy-section-title', text: '特别限定 · 典藏双态' }),
      el('span', { className: 'agy-swatch-tag', text: '零深蓝 · 昼夜双态' }),
    ]);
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

    const makePresetCard = preset => {
      const sw = preset.swatches || {};
      const mini = makeMiniWin(sw);

      const tagNode = preset.seasonTag
        ? el('span', {
            className: 'agy-season-pill',
            text: preset.seasonTag,
            style: {
              color: sw.accent || 'var(--d-accent)',
              background: 'color-mix(in srgb, ' + (sw.accent || '#0EA5E9') + ' 14%, transparent)',
            },
          })
        : el('span', { className: 'agy-swatch-tag', text: preset.themeMode === 'dark' ? '深色' : '浅色' });

      return el('button', {
        type: 'button',
        className: 'agy-swatch-card',
        attrs: { 'aria-pressed': 'false', title: preset.tagline || preset.label },
        onClick: () => sendPatch({ preset: preset.id, paused: false }),
      }, [
        mini,
        el('div', { className: 'agy-swatch-meta' }, [
          el('span', { className: 'agy-swatch-label', text: preset.label }),
          tagNode,
        ]),
      ]);
    };

    const makeSpecialCard = preset => {
      const sw = preset.swatches || {};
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
        text: preset.badgeTag || '限定',
        style: {
          '--pill-light': lightPillAccent,
          '--pill-dark': darkPillAccent,
        },
      });

      return el('button', {
        type: 'button',
        className: 'agy-featured-card',
        attrs: { 'aria-pressed': 'false', title: preset.tagline || preset.label },
        onClick: () => sendPatch({ preset: preset.id, paused: false }),
      }, [
        mini,
        el('div', { className: 'agy-featured-info' }, [
          el('div', { className: 'agy-featured-head' }, [
            el('span', { className: 'agy-swatch-label', text: preset.label }),
            pill,
          ]),
          el('span', { className: 'agy-featured-desc', text: preset.tagline || '' }),
        ]),
      ]);
    };

    const buildGallery = () => {
      galleryEl.replaceChildren();
      seasonGalleryEl.replaceChildren();
      specialGalleryEl.replaceChildren();
      presetButtons.clear();
      let seasonCount = 0;
      let specialCount = 0;
      for (const preset of state.presets) {
        if (preset.group === 'special') {
          const btn = makeSpecialCard(preset);
          presetButtons.set(preset.id, btn);
          specialCount += 1;
          specialGalleryEl.appendChild(btn);
        } else if (preset.group === 'season') {
          const btn = makePresetCard(preset);
          presetButtons.set(preset.id, btn);
          seasonCount += 1;
          seasonGalleryEl.appendChild(btn);
        } else {
          const btn = makePresetCard(preset);
          presetButtons.set(preset.id, btn);
          galleryEl.appendChild(btn);
        }
      }
      seasonHeaderEl.hidden = seasonCount === 0;
      seasonGalleryEl.hidden = seasonCount === 0;
      specialHeaderEl.hidden = specialCount === 0;
      specialGalleryEl.hidden = specialCount === 0;
    };

    const modeButtons = new Map();
    const modeSeg = el('div', { className: 'agy-seg' });
    for (const [val, label] of [['system', '跟随系统'], ['light', '浅色'], ['dark', '深色']]) {
      const b = el('button', {
        type: 'button',
        className: 'agy-seg-btn',
        text: label,
        attrs: { 'aria-pressed': 'false' },
        onClick: () => sendPatch({ themeMode: val, paused: false }),
      });
      modeButtons.set(val, b);
      modeSeg.appendChild(b);
    }

    const presetsSection = el('div', { className: 'agy-section' }, [
      el('div', { className: 'agy-section-head' }, [
        el('span', { className: 'agy-section-title', text: '精选纯色主题' }),
        el('span', { className: 'agy-badge-hint', text: '语义绿代码' }),
      ]),
      galleryEl,
      seasonHeaderEl,
      seasonGalleryEl,
      specialHeaderEl,
      specialGalleryEl,
      el('div', { className: 'agy-control-row', style: { marginTop: '9px' } }, [
        el('span', { className: 'agy-control-label', text: '明暗模式' }),
        modeSeg,
      ]),
    ]);

    const accentDotsRow = el('div', { className: 'agy-accent-row' });
    const buildQuickAccents = () => {
      accentDotsRow.replaceChildren();
      const isDark = detectDarkTone();
      const defs = getEffectiveDefaults();
      const activeAcc = (state.config.customColors?.accent || defs.accent || '').toUpperCase();
      for (const item of state.quickAccents) {
        const hex = (isDark ? item.dark : item.light).toUpperCase();
        const b = el('button', {
          type: 'button',
          className: 'agy-accent-dot',
          attrs: {
            title: item.label + ' ' + hex,
            'aria-label': item.label,
            'aria-pressed': String(activeAcc === hex),
          },
          onClick: () => sendPatch({ customColors: { accent: hex }, paused: false }),
        }, [
          el('span', { className: 'agy-accent-dot-inner', style: { background: hex } }),
        ]);
        accentDotsRow.appendChild(b);
      }
    };

    const quickAccentSection = el('div', { className: 'agy-section' }, [
      el('div', { className: 'agy-section-head' }, [
        el('span', { className: 'agy-section-title', text: '一键切换强调色' }),
      ]),
      accentDotsRow,
    ]);

    const colorControls = new Map();
    const colorGrid = el('div', { className: 'agy-color-grid' });
    const COLOR_FIELDS = [
      ['canvas', '主画布背景'],
      ['sidebar', '左侧边栏'],
      ['accent', '强调主题色'],
      ['surface', '卡片与气泡'],
      ['codeColor', '行内代码色'],
      ['foreground', '主文字颜色'],
    ];

    for (const [key, label] of COLOR_FIELDS) {
      const picker = el('input', {
        type: 'color',
        className: 'agy-color-input',
        attrs: { 'aria-label': label },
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
        attrs: { maxlength: '7', spellcheck: 'false', 'aria-label': label + ' HEX' },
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
      const tile = el('div', { className: 'agy-color-tile', attrs: { 'data-custom': 'false' } }, [
        el('div', { className: 'agy-color-well' }, [picker]),
        el('div', { className: 'agy-color-meta' }, [
          el('span', { className: 'agy-color-name', text: label }),
          hexInput,
        ]),
      ]);
      colorControls.set(key, { tile, picker, hexInput });
      colorGrid.appendChild(tile);
    }

    const themeNameInput = el('input', {
      type: 'text',
      className: 'agy-text-input',
      attrs: { placeholder: '命名并保存当前配色...', maxlength: '24' },
    });
    const saveThemeBtn = el('button', {
      type: 'button',
      className: 'agy-btn agy-btn-primary',
      text: '保存方案',
      onClick: async () => {
        try {
          const res = await callRpc('saveCustomTheme', { name: themeNameInput.value });
          if (res?.ok && res.state) {
            themeNameInput.value = '';
            applyIncomingState(res.state);
            setStatus('已保存到我的配色方案', 'ok');
          } else if (res?.error) {
            setStatus(formatFriendlyError(res.error), 'error');
          }
        } catch (err) {
          setStatus(formatFriendlyError(err), 'error');
        }
      },
    });
    const clearCustomColorsBtn = el('button', {
      type: 'button',
      className: 'agy-btn',
      text: '清除自定义色',
      onClick: () => sendPatch({ customColors: null }),
    });

    const savedListEl = el('div', { className: 'agy-saved-list' });
    const renderSavedThemes = () => {
      savedListEl.replaceChildren();
      const list = Array.isArray(state.config.savedThemes) ? state.config.savedThemes : [];
      if (!list.length) {
        savedListEl.hidden = true;
        return;
      }
      savedListEl.hidden = false;
      for (const item of list) {
        const base = state.presets.find(p => p.id === item.preset) || state.presets[0] || {};
        const sw = base.swatches || {};
        const cc = item.customColors || {};
        const c1 = cc.sidebar || sw.sidebar || '#E4F2FE';
        const c2 = cc.canvas || sw.canvas || '#F8FCFF';
        const c3 = cc.accent || sw.accent || '#0EA5E9';

        const chip = el('div', {
          className: 'agy-saved-chip',
          attrs: { role: 'button', tabindex: '0', title: '点击应用「' + item.name + '」' },
          onClick: () => sendPatch({
            preset: item.preset,
            themeMode: item.themeMode,
            customColors: Object.keys(cc).length ? cc : null,
            canvasPattern: item.canvasPattern,
            decorPack: item.decorPack,
            paused: false,
          }),
        }, [
          el('span', { className: 'agy-saved-dots' }, [
            el('span', { className: 'agy-saved-dot', style: { background: c1 } }),
            el('span', { className: 'agy-saved-dot', style: { background: c2 } }),
            el('span', { className: 'agy-saved-dot', style: { background: c3 } }),
          ]),
          el('span', { className: 'agy-chip-name', text: item.name }),
          el('button', {
            type: 'button',
            className: 'agy-saved-del',
            text: '×',
            attrs: { 'aria-label': '删除方案 ' + item.name },
            onClick: async e => {
              e.stopPropagation();
              try {
                const res = await callRpc('deleteCustomTheme', { id: item.id });
                if (res?.ok && res.state) {
                  applyIncomingState(res.state);
                  setStatus('已删除配色方案', 'ok');
                }
              } catch (err) {
                setStatus(formatFriendlyError(err), 'error');
              }
            },
          }),
        ]);
        savedListEl.appendChild(chip);
      }
    };

    const customSection = el('div', { className: 'agy-section' }, [
      el('div', { className: 'agy-section-head' }, [
        el('span', { className: 'agy-section-title', text: '自定义主题颜色' }),
        clearCustomColorsBtn,
      ]),
      colorGrid,
      el('div', { className: 'agy-save-row' }, [
        themeNameInput,
        saveThemeBtn,
      ]),
      savedListEl,
    ]);

    paneColors.appendChild(presetsSection);
    paneColors.appendChild(quickAccentSection);
    paneColors.appendChild(customSection);

    // ---------------- TAB 2: CUSTOM WALLPAPER, READING CANVASES & DECOR ----------------

    const makeSwitchRow = (title, sub, onToggle) => {
      const btn = el('button', {
        type: 'button',
        className: 'agy-switch',
        attrs: { role: 'switch', 'aria-checked': 'false', 'aria-label': title },
        onClick: () => onToggle(btn.getAttribute('aria-checked') !== 'true'),
      }, [el('span', { className: 'agy-switch-knob' })]);
      const row = el('div', { className: 'agy-switch-row' }, [
        el('div', { className: 'agy-switch-text' }, [
          el('span', { className: 'agy-control-label', text: title }),
          sub ? el('span', { className: 'agy-switch-sub', text: sub }) : null,
        ]),
        btn,
      ]);
      return { row, btn };
    };

    const makeSlider = ({ label, min, max, step, format, onInput }) => {
      const valEl = el('span', { className: 'agy-slider-val', text: '' });
      const input = el('input', {
        type: 'range',
        className: 'agy-range',
        attrs: { min, max, step },
        onInput: () => {
          const n = Number(input.value);
          valEl.textContent = format(n);
          onInput(n, false);
        },
        onChange: () => onInput(Number(input.value), true),
      });
      const row = el('div', { className: 'agy-slider-row' }, [
        el('div', { className: 'agy-slider-head' }, [
          el('span', { className: 'agy-control-label', text: label }),
          valEl,
        ]),
        input,
      ]);
      return { row, input, valEl, format };
    };

    // 1. Custom Background Image (Restored, crisp tinted panels)
    const wpBadge = el('span', { className: 'agy-badge-hint', text: '未启用' });
    const wpFileInput = el('input', {
      type: 'file',
      className: 'agy-wp-file-input',
      attrs: { accept: 'image/png,image/jpeg,image/webp' },
      onChange: () => {
        const file = wpFileInput.files?.[0];
        wpFileInput.value = '';
        if (!file) return;
        if (file.size > 10 * 1024 * 1024) {
          setStatus('图片体积超过 10 MB 限制', 'error');
          return;
        }
        const reader = new FileReader();
        reader.onload = async () => {
          const dataUri = typeof reader.result === 'string' ? reader.result : '';
          if (!dataUri) return;
          setStatus('正在导入本地背景图...', 'ok');
          try {
            const res = await callRpc('uploadWallpaper', { filename: file.name, dataUri }, 25000);
            if (res?.ok && res.state) {
              applyIncomingState(res.state);
              setStatus('已应用自定义背景图', 'ok');
            } else if (res?.error) {
              setStatus(formatFriendlyError(res.error), 'error');
            }
          } catch (err) {
            setStatus(formatFriendlyError(err), 'error');
          }
        };
        reader.onerror = () => setStatus('读取本地图片失败', 'error');
        reader.readAsDataURL(file);
      },
    });

    const uploadWpBtn = el('button', {
      type: 'button',
      className: 'agy-btn agy-btn-primary',
      text: '选择本地图片...',
      onClick: () => wpFileInput.click(),
    });
    const disableWpBtn = el('button', {
      type: 'button',
      className: 'agy-btn',
      text: '关闭图片背景',
      onClick: () => sendPatch({ wallpaper: 'none' }),
    });

    const wpListEl = el('div', { className: 'agy-saved-list' });
    const renderWallpapersList = () => {
      wpListEl.replaceChildren();
      const list = Array.isArray(state.wallpapers) ? state.wallpapers : [];
      if (!list.length) {
        wpListEl.hidden = true;
        return;
      }
      wpListEl.hidden = false;
      const curActive = state.config.wallpaper === 'custom' ? state.config.wallpaperPath : '';
      for (const item of list) {
        const isCurrent = Boolean(curActive && curActive === item.name);
        const chip = el('div', {
          className: 'agy-saved-chip',
          attrs: {
            role: 'button',
            tabindex: '0',
            'data-active': String(isCurrent),
            title: '点击设为背景图：' + item.name,
          },
          onClick: () => sendPatch({ wallpaper: 'custom', wallpaperPath: item.name, paused: false }),
        }, [
          el('span', { className: 'agy-chip-name', text: item.name }),
          el('button', {
            type: 'button',
            className: 'agy-saved-del',
            text: '×',
            attrs: { 'aria-label': '删除背景图 ' + item.name },
            onClick: async e => {
              e.stopPropagation();
              try {
                const res = await callRpc('deleteWallpaper', { filename: item.name });
                if (res?.ok && res.state) {
                  applyIncomingState(res.state);
                  setStatus('已移除本地背景图', 'ok');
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
      label: '护眼遮罩浓度（0% 全透 ~ 100% 完全不透）',
      min: 0,
      max: 1,
      step: 0.02,
      format: v => Math.round(v * 100) + '%',
      onInput: (v, imm) => sendPatch({ wallpaperScrim: Number(v.toFixed(2)) }, imm),
    });
    const wpOpacitySlider = makeSlider({
      label: '背景图片可见度',
      min: 0.15,
      max: 1.0,
      step: 0.05,
      format: v => Math.round(v * 100) + '%',
      onInput: (v, imm) => sendPatch({ wallpaperOpacity: Number(v.toFixed(2)) }, imm),
    });
    const wpBlurSlider = makeSlider({
      label: '图片自身柔焦',
      min: 0,
      max: 20,
      step: 1,
      format: v => Math.round(v) + ' px',
      onInput: (v, imm) => sendPatch({ wallpaperBlur: Math.round(v) }, imm),
    });

    const wallpaperSection = el('div', { className: 'agy-section' }, [
      el('div', { className: 'agy-section-head' }, [
        el('span', { className: 'agy-section-title', text: '自定义图片背景' }),
        wpBadge,
      ]),
      el('div', { className: 'agy-section-desc', text: '支持本地 PNG / JPG / WEBP（≤10 MB），自动叠加主题护眼遮罩保持阅读清晰' }),
      el('div', { className: 'agy-wp-actions' }, [wpFileInput, uploadWpBtn, disableWpBtn]),
      wpListEl,
      el('div', { className: 'agy-slider-group', style: { marginTop: '9px' } }, [
        wpScrimSlider.row,
        wpOpacitySlider.row,
        wpBlurSlider.row,
      ]),
    ]);

    // 1.5 HyperOS 4 Soft-Light Glass — Individual Per-Panel Controls (11 panels + global blur, unified 52% / 0px clarity standard)
    const GLASS_PANEL_DEFS = [
      { key: 'glassTitlebarOpacity', label: '顶部标题栏', title: '窗口最顶部的菜单与标题栏' },
      { key: 'glassToolbarOpacity', label: '工作区工具栏', title: '对话顶部面包屑工具栏、文档与 PDF 工具栏' },
      { key: 'glassSidebarOpacity', label: '左侧边栏', title: '左侧对话列表与工作区导航栏' },
      { key: 'glassRightPanelOpacity', label: '右侧概览面板', title: '右侧 Overview、辅助分栏与浮层侧栏' },
      { key: 'glassBubbleOpacity', label: '我发的消息框', title: '用户发送的聊天消息气泡（清透基准）' },
      { key: 'glassComposerOpacity', label: '底部输入栏', title: '底部悬浮消息输入框卡片' },
      { key: 'glassCardsOpacity', label: '回复卡片引用', title: '步骤计划、变更文件卡、引用块、提示块与思考胶囊' },
      { key: 'glassCodeOpacity', label: '代码块与表格', title: 'Markdown 代码块与数据表格' },
      { key: 'glassTerminalOpacity', label: '底部终端面板', title: '底部内嵌终端与后台运行任务面板' },
      { key: 'glassOverlayOpacity', label: '悬浮菜单弹窗', title: '斜杠 / 指令弹窗、模型选择、权限菜单、右键菜单、快捷面板与原生设置弹窗' },
      { key: 'glassDrawerOpacity', label: '主题配色工坊抽屉（本设置面板）', title: '当前 AGY Pure Theme 主题配色工坊设置面板', wide: true },
    ];

    const glassPanelSliders = new Map();
    const glassGrid = el('div', { className: 'agy-glass-grid' });
    for (const def of GLASS_PANEL_DEFS) {
      const slider = makeSlider({
        label: def.label,
        min: 0,
        max: 1,
        step: 0.02,
        format: v => Math.round(v * 100) + '%',
        onInput: (v, imm) => sendPatch({ [def.key]: Number(v.toFixed(2)) }, imm),
      });
      const tile = el('div', {
        className: 'agy-glass-tile' + (def.wide ? ' agy-glass-tile-wide' : ''),
        attrs: { title: def.title, 'data-glass-key': def.key },
      }, [slider.row]);
      glassPanelSliders.set(def.key, slider);
      glassGrid.appendChild(tile);
    }

    const glassBlurSlider = makeSlider({
      label: '全局柔光模糊强度（0 px 清透基准，全 11 面板同步）',
      min: 0,
      max: 20,
      step: 1,
      format: v => Math.round(v) + ' px',
      onInput: (v, imm) => sendPatch({ glassBlur: Math.round(v) }, imm),
    });
    const glassSyncBtn = el('button', {
      type: 'button',
      className: 'agy-pill-toggle',
      text: '全部同步',
      attrs: { title: '将全部 11 个面板同步为当前消息框浓度（已全部一致时恢复默认 52% / 0 px）' },
      onClick: () => {
        const c = state.config || {};
        const bb = Number.isFinite(Number(c.glassBubbleOpacity)) ? Number(c.glassBubbleOpacity) : 0.52;
        const alreadySynced = GLASS_PANEL_DEFS.every(def => {
          const val = Number.isFinite(Number(c[def.key])) ? Number(c[def.key]) : 0.52;
          return val === bb;
        });
        const target = alreadySynced ? 0.52 : bb;
        const patch = {};
        for (const def of GLASS_PANEL_DEFS) {
          patch[def.key] = target;
        }
        if (alreadySynced) patch.glassBlur = 0;
        sendPatch(patch, true);
      },
    });
    const softGlassSection = el('div', { className: 'agy-section' }, [
      el('div', { className: 'agy-section-head' }, [
        el('span', { className: 'agy-section-title', text: '全界面柔光玻璃材质（11 面板独立调节）' }),
        glassSyncBtn,
      ]),
      el('div', { className: 'agy-section-desc', text: '所有面板 1:1 对齐消息框清透标准（0 px 无隐藏模糊），每个面板支持 0% 全透 ~ 100% 完全不透独立调节' }),
      glassGrid,
      el('div', { className: 'agy-slider-group', style: { marginTop: '8px' } }, [
        glassBlurSlider.row,
      ]),
    ]);

    // 2. Reading-Friendly Canvas Patterns (2x3 Visual Tiles)
    const patternHintBadge = el('span', { className: 'agy-badge-hint', text: '阅读友好' });
    const patternGrid = el('div', { className: 'agy-pattern-grid' });
    const patternButtons = new Map();
    for (const pat of state.patterns) {
      const btn = el('button', {
        type: 'button',
        className: 'agy-pattern-card',
        attrs: { 'aria-pressed': 'false', title: pat.desc || pat.label },
        onClick: () => sendPatch({ canvasPattern: pat.id, paused: false }),
      }, [
        el('div', { className: 'agy-pattern-thumb' }, [makePatternPreviewSvg(pat.id)]),
        el('span', { className: 'agy-pattern-name', text: pat.label }),
      ]);
      patternButtons.set(pat.id, btn);
      patternGrid.appendChild(btn);
    }

    const patternOpacitySlider = makeSlider({
      label: '纸纹浓度',
      min: 0.03,
      max: 0.20,
      step: 0.01,
      format: v => Math.round(v * 100) + '%',
      onInput: (v, imm) => sendPatch({ patternOpacity: Number(v.toFixed(2)) }, imm),
    });

    const patternSection = el('div', { className: 'agy-section' }, [
      el('div', { className: 'agy-section-head' }, [
        el('span', { className: 'agy-section-title', text: '阅读友好画布底纹' }),
        patternHintBadge,
      ]),
      patternGrid,
      el('div', { style: { marginTop: '8px' } }, [patternOpacitySlider.row]),
    ]);

    // 3. Vector Decorative Pattern Components (4x2 Symmetrical Grid + Wide Special Stellar Card)
    const decorGrid = el('div', { className: 'agy-decor-grid' });
    const decorWideList = el('div', { className: 'agy-decor-wide-list' });
    const decorButtons = new Map();
    const decorNonePack = state.decorPacks.find(p => p.id === 'none') || { id: 'none', label: '关闭装饰', desc: '关闭所有装饰线稿' };
    const decorOffBtn = el('button', {
      type: 'button',
      className: 'agy-pill-toggle',
      text: decorNonePack.label,
      attrs: { 'aria-pressed': 'false', title: decorNonePack.desc || decorNonePack.label },
      onClick: () => sendPatch({ decorPack: 'none', paused: false }),
    });
    decorButtons.set('none', decorOffBtn);

    let wideDecorCount = 0;
    for (const pack of state.decorPacks) {
      if (pack.id === 'none') continue;
      if (pack.group === 'special') {
        const btn = el('button', {
          type: 'button',
          className: 'agy-decor-wide-card',
          attrs: { 'aria-pressed': 'false', title: pack.desc || pack.label },
          onClick: () => sendPatch({ decorPack: pack.id, paused: false }),
        }, [
          el('div', { className: 'agy-decor-wide-thumb' }, [makeDecorPreviewSvg(pack.id)]),
          el('div', { className: 'agy-decor-wide-meta' }, [
            el('span', { className: 'agy-pattern-name', text: pack.label }),
            el('span', { className: 'agy-decor-wide-sub', text: pack.desc || '' }),
          ]),
        ]);
        decorButtons.set(pack.id, btn);
        decorWideList.appendChild(btn);
        wideDecorCount += 1;
      } else {
        const btn = el('button', {
          type: 'button',
          className: 'agy-pattern-card',
          attrs: { 'aria-pressed': 'false', title: pack.desc || pack.label },
          onClick: () => sendPatch({ decorPack: pack.id, paused: false }),
        }, [
          el('div', { className: 'agy-pattern-thumb' }, [makeDecorPreviewSvg(pack.id)]),
          el('span', { className: 'agy-pattern-name', text: pack.label }),
        ]);
        decorButtons.set(pack.id, btn);
        decorGrid.appendChild(btn);
      }
    }
    decorWideList.hidden = wideDecorCount === 0;

    const decorSection = el('div', { className: 'agy-section' }, [
      el('div', { className: 'agy-section-head' }, [
        el('span', { className: 'agy-section-title', text: '装饰图案组件' }),
        decorOffBtn,
      ]),
      el('div', { className: 'agy-section-desc', text: '在画布左上角、输入框右上角、侧栏与分隔线处添加经典、四季、墨羽书笺或星辰轻线稿点缀' }),
      decorGrid,
      decorWideList,
    ]);

    // 4. Sidebar Distinction Toggle
    const sidebarAccentsSwitch = makeSwitchRow(
      '侧边栏与面板分色图标',
      '区分新建、自动化、置顶、5色项目组、运行态及标题层次',
      val => sendPatch({ sidebarAccents: val }),
    );
    const readabilitySection = el('div', { className: 'agy-section' }, [
      el('div', { className: 'agy-section-head' }, [
        el('span', { className: 'agy-section-title', text: '可读性与分区高亮' }),
      ]),
      sidebarAccentsSwitch.row,
    ]);

    // 5. Geometry & Typography
    const radiusSlider = makeSlider({
      label: '圆角弧度',
      min: 6,
      max: 18,
      step: 1,
      format: v => Math.round(v) + ' px',
      onInput: (v, imm) => sendPatch({ cornerRadius: Math.round(v) }, imm),
    });
    const lhSlider = makeSlider({
      label: '正文行距',
      min: 1.45,
      max: 1.85,
      step: 0.02,
      format: v => Number(v).toFixed(2),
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
      selectEl.replaceChildren();
      let found = false;
      for (const item of items) {
        if (item.value === currentValue) found = true;
        selectEl.appendChild(el('option', { value: item.value, text: item.label }));
      }
      if (currentValue && !found) {
        selectEl.appendChild(el('option', { value: currentValue, text: currentValue + ' (Custom)' }));
      }
      selectEl.value = currentValue || '';
    };

    const typoSection = el('div', { className: 'agy-section' }, [
      el('div', { className: 'agy-section-head' }, [
        el('span', { className: 'agy-section-title', text: '圆角与字体排版' }),
      ]),
      el('div', { className: 'agy-slider-group' }, [
        radiusSlider.row,
        lhSlider.row,
      ]),
      el('div', { className: 'agy-font-grid' }, [
        el('div', { className: 'agy-field' }, [
          el('span', { className: 'agy-control-label', text: '界面字体' }),
          uiFontSelect,
        ]),
        el('div', { className: 'agy-field' }, [
          el('span', { className: 'agy-control-label', text: '等宽字体' }),
          monoFontSelect,
        ]),
      ]),
    ]);

    // 6. Advanced Fold
    const triggerSwitch = makeSwitchRow('显示顶栏主题按钮', '隐藏后仍可用 Alt+Shift+T 打开', val => {
      sendPatch({ showTriggerButton: val });
    });
    const cssArea = el('textarea', {
      className: 'agy-textarea',
      attrs: { spellcheck: 'false', placeholder: '/* 可选 custom.css（自动拦截外链） */' },
      onInput: () => { state.cssDirty = true; },
    });
    const saveCssBtn = el('button', {
      type: 'button',
      className: 'agy-btn agy-btn-primary',
      text: '保存 CSS',
      onClick: async () => {
        try {
          const res = await callRpc('saveCustomCss', { css: cssArea.value });
          if (res?.ok && res.state) {
            state.cssDirty = false;
            applyIncomingState(res.state);
            setStatus('custom.css 已生效', 'ok');
          } else if (res?.error) {
            setStatus(formatFriendlyError(res.error), 'error');
          }
        } catch (err) {
          setStatus(formatFriendlyError(err), 'error');
        }
      },
    });
    const resetBtn = el('button', {
      type: 'button',
      className: 'agy-btn agy-btn-danger',
      text: '恢复全部默认',
      onClick: async () => {
        try {
          const res = await callRpc('resetConfig', {});
          if (res?.ok && res.state) {
            applyIncomingState(res.state);
            setStatus('已恢复默认晴空浅蓝主题', 'ok');
          }
        } catch (err) {
          setStatus(formatFriendlyError(err), 'error');
        }
      },
    });

    const foldArrow = el('span', { text: '▸' });
    const foldBody = el('div', { className: 'agy-fold-body', hidden: true }, [
      triggerSwitch.row,
      el('div', { className: 'agy-field' }, [
        el('span', { className: 'agy-control-label', text: '自定义 CSS (custom.css)' }),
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
      el('span', { text: '高级与自定义 CSS' }),
      foldArrow,
    ]);
    const advancedSection = el('div', { className: 'agy-section' }, [foldBtn, foldBody]);

    paneDecor.appendChild(wallpaperSection);
    paneDecor.appendChild(softGlassSection);
    paneDecor.appendChild(patternSection);
    paneDecor.appendChild(decorSection);
    paneDecor.appendChild(readabilitySection);
    paneDecor.appendChild(typoSection);
    paneDecor.appendChild(advancedSection);

    const bodyWrap = el('div', { className: 'agy-body' }, [paneColors, paneDecor]);
    const footer = el('div', { className: 'agy-footer' }, [
      statusEl,
      el('span', { text: 'Alt+Shift+T' }),
    ]);

    const panel = el('aside', {
      className: 'agy-panel',
      attrs: { 'data-open': 'false', role: 'dialog', 'aria-label': 'AGY Pure Theme 主题配色工坊' },
    }, [header, tabsBar, bodyWrap, footer]);

    rootWrap.appendChild(fallbackTriggerBtn);
    rootWrap.appendChild(panel);
    document.body.appendChild(host);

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
      rootWrap.setAttribute('data-tone', isDark ? 'dark' : 'light');
      syncDrawerGlassVars(isDark);

      const paused = Boolean(c.paused);
      compareBtn.setAttribute('aria-pressed', String(paused));
      compareBtn.textContent = paused ? '恢复主题' : '对比原版';

      for (const [id, btn] of presetButtons.entries()) {
        btn.setAttribute('aria-pressed', String(c.preset === id && !paused));
      }
      for (const [val, btn] of modeButtons.entries()) {
        btn.setAttribute('aria-pressed', String((c.themeMode || 'light') === val));
      }

      buildQuickAccents();

      const defs = getEffectiveDefaults();
      const cc = c.customColors && typeof c.customColors === 'object' ? c.customColors : {};
      const activeAccentHex = normalizeHex(cc.accent) || normalizeHex(defs.accent) || (isDark ? '#38BDF8' : '#0EA5E9');
      rootWrap.style.setProperty('--d-accent', activeAccentHex);
      rootWrap.style.setProperty('--d-accent-soft', 'color-mix(in srgb, ' + activeAccentHex + ' ' + (isDark ? '17%' : '12%') + ', transparent)');
      const hasCustom = Object.keys(cc).length > 0;
      clearCustomColorsBtn.disabled = !hasCustom;

      for (const [key] of COLOR_FIELDS) {
        const ctrl = colorControls.get(key);
        if (!ctrl) continue;
        const customHex = normalizeHex(cc[key]);
        const effectiveHex = customHex || normalizeHex(defs[key]) || '#0EA5E9';
        ctrl.tile.setAttribute('data-custom', String(Boolean(customHex)));
        if (document.activeElement !== ctrl.picker) ctrl.picker.value = effectiveHex;
        if (document.activeElement !== ctrl.hexInput) ctrl.hexInput.value = effectiveHex;
      }

      renderSavedThemes();

      // Custom Wallpaper UI sync
      const wpActive = c.wallpaper === 'custom' && Boolean(c.wallpaperPath);
      wpBadge.textContent = wpActive ? '已启用' : '未启用';
      disableWpBtn.disabled = c.wallpaper !== 'custom';
      renderWallpapersList();

      const scrimVal = Number.isFinite(Number(c.wallpaperScrim)) ? Number(c.wallpaperScrim) : 0.62;
      wpScrimSlider.input.value = String(scrimVal);
      wpScrimSlider.valEl.textContent = wpScrimSlider.format(scrimVal);
      wpScrimSlider.input.disabled = !wpActive;
      wpScrimSlider.row.setAttribute('data-muted', String(!wpActive));

      const glassBbVal = Number.isFinite(Number(c.glassBubbleOpacity)) ? Number(c.glassBubbleOpacity) : 0.52;
      let allGlassMatched = true;
      for (const def of GLASS_PANEL_DEFS) {
        const slider = glassPanelSliders.get(def.key);
        const val = Number.isFinite(Number(c[def.key])) ? Number(c[def.key]) : 0.52;
        if (slider) {
          slider.input.value = String(val);
          slider.valEl.textContent = slider.format(val);
        }
        if (val !== glassBbVal) allGlassMatched = false;
      }

      const glassBlurVal = Number.isFinite(Number(c.glassBlur)) ? Number(c.glassBlur) : 0;
      glassBlurSlider.input.value = String(glassBlurVal);
      glassBlurSlider.valEl.textContent = glassBlurSlider.format(glassBlurVal);

      glassSyncBtn.textContent = allGlassMatched ? '恢复默认' : '全部同步';

      const opVal = Number.isFinite(Number(c.wallpaperOpacity)) ? Number(c.wallpaperOpacity) : 0.88;
      wpOpacitySlider.input.value = String(opVal);
      wpOpacitySlider.valEl.textContent = wpOpacitySlider.format(opVal);
      wpOpacitySlider.input.disabled = !wpActive;
      wpOpacitySlider.row.setAttribute('data-muted', String(!wpActive));

      const blurVal = Number.isFinite(Number(c.wallpaperBlur)) ? Number(c.wallpaperBlur) : 0;
      wpBlurSlider.input.value = String(blurVal);
      wpBlurSlider.valEl.textContent = wpBlurSlider.format(blurVal);
      wpBlurSlider.input.disabled = !wpActive;
      wpBlurSlider.row.setAttribute('data-muted', String(!wpActive));

      sidebarAccentsSwitch.btn.setAttribute('aria-checked', String(c.sidebarAccents !== false));

      patternHintBadge.textContent = wpActive ? '图片背景优先' : '阅读友好';
      const activePattern = c.canvasPattern || 'none';
      for (const [id, btn] of patternButtons.entries()) {
        btn.setAttribute('aria-pressed', String(activePattern === id));
      }
      const patOp = Number.isFinite(Number(c.patternOpacity)) ? Number(c.patternOpacity) : 0.08;
      patternOpacitySlider.input.value = String(patOp);
      patternOpacitySlider.valEl.textContent = patternOpacitySlider.format(patOp);
      patternOpacitySlider.input.disabled = activePattern === 'none' || wpActive;
      patternOpacitySlider.row.setAttribute('data-muted', String(activePattern === 'none' || wpActive));

      const activeDecor = c.decorPack || 'none';
      for (const [id, btn] of decorButtons.entries()) {
        btn.setAttribute('aria-pressed', String(activeDecor === id));
      }

      const rad = Number.isFinite(Number(c.cornerRadius)) ? Number(c.cornerRadius) : 11;
      radiusSlider.input.value = String(rad);
      radiusSlider.valEl.textContent = radiusSlider.format(rad);

      const lh = Number.isFinite(Number(c.proseLineHeight)) ? Number(c.proseLineHeight) : 1.66;
      lhSlider.input.value = String(lh);
      lhSlider.valEl.textContent = lhSlider.format(lh);

      populateSelect(uiFontSelect, state.uiFonts, c.uiFont || '');
      populateSelect(monoFontSelect, state.monoFonts, c.monoFont || '');
      triggerSwitch.btn.setAttribute('aria-checked', String(c.showTriggerButton !== false));

      if (!state.cssDirty) {
        cssArea.value = state.customCss || '';
      }

      mountTriggerInBestAnchor();
      syncTriggerStates();
    };

    const applyIncomingState = next => {
      if (!next || typeof next !== 'object') return;
      if (next.config && typeof next.config === 'object') state.config = Object.assign({}, next.config);
      if (Array.isArray(next.presets) && next.presets.length) {
        state.presets = next.presets;
        buildGallery();
      }
      if (Array.isArray(next.wallpapers)) state.wallpapers = next.wallpapers;
      if (Array.isArray(next.uiFonts) && next.uiFonts.length) state.uiFonts = next.uiFonts;
      if (Array.isArray(next.monoFonts) && next.monoFonts.length) state.monoFonts = next.monoFonts;
      if (next.drawerGlass && typeof next.drawerGlass === 'object') state.drawerGlass = next.drawerGlass;
      if (typeof next.customCss === 'string' && !state.cssDirty) state.customCss = next.customCss;
      syncUi();
    };

    buildGallery();
    syncUi();

    let anchorSyncTimer = null;
    const scheduleAnchorSync = () => {
      clearTimeout(anchorSyncTimer);
      anchorSyncTimer = setTimeout(() => {
        mountTriggerInBestAnchor();
        if (state.open) syncPanelPosition();
      }, 150);
    };
    let domObserver = null;
    if (typeof MutationObserver === 'function') {
      domObserver = new MutationObserver(() => {
        if (!hostTriggerBtn || !hostTriggerBtn.isConnected) scheduleAnchorSync();
      });
      domObserver.observe(document.body, { childList: true, subtree: true });
    }

    const onKeyDown = e => {
      if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && String(e.key || '').toLowerCase() === 't') {
        e.preventDefault();
        setOpen(!state.open);
        return;
      }
      if (e.key === 'Escape' && state.open) {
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
      rootWrap.setAttribute('data-tone', isDark ? 'dark' : 'light');
      syncDrawerGlassVars(Boolean(isDark));
      if (typeof isPaused === 'boolean') state.config.paused = isPaused;
      syncTriggerStates();
    };
    window.__agyPureThemeDrawerCleanup = () => {
      clearTimeout(patchTimer);
      clearTimeout(statusTimer);
      clearTimeout(anchorSyncTimer);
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
  const retry = () => {
    if (done || !document.body) return;
    done = true;
    if (obs) {
      try { obs.disconnect(); } catch {}
      obs = null;
    }
    mountDrawer();
  };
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
