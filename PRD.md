# AGY Pure Theme v4.5.0 — Product Requirements & Architecture

## 1. Product Vision

**AGY Pure Theme v4.5** is a clean-room, MIT-licensed, pure-appearance **Theme & Soft-Light Glass Studio** for Google Antigravity Desktop:

1. **12 Same-Hue Dual-Mode Themes (Zero Dark Blue)**: 6 Classic + 4 Four Seasons + 2 Collector themes (`warm-manuscript`, `stellar-cosmos`), every preset shipping bespoke same-hue Light & Dark variants (with mode-locked preset switching, pure monochrome Graphite Ink, and obsidian-gold Stellar Cosmos), strict WCAG contrast, and native semantic green inline code (`--code-foreground`).
2. **Unified 11-Panel HyperOS 4 Soft-Light Glass + Optional AI Reply Glass**: Single 1:1 clarity standard (`0 px` default blur, crisp `1 px` rim, `135deg` sheen, `0%–100%` full opaque range) across every panel, including slash (`/`) command popups and the Studio Drawer (`52%` default workspace panels, `100%` default overlays & drawer), plus an optional `AI Reply Soft-Light Glass` switch (`glassResponseEnabled`, default off, Light & Dark) that wraps AI responses and their compact footer toolbar pill using the shared Cards & Quotes opacity.
3. **Bilingual ZH/EN 4-Tab Theme Studio Drawer (`388px`)**: Instant Chinese/English header toggle (defaults to Chinese, persisted via `uiLanguage`), sticky Light/Dark/System toggle, category-filtered themes, mutually exclusive Pattern/Wallpaper canvas background, 3 spatial panel groups with live Hover Panel Highlight & double-click slider reset, 6 live custom color channels (including sidebar glass tint), full-snapshot saved schemes, and two-step reset confirmation.
4. **High-Performance Decoupled Sync**: Single-copy wallpaper Data URI cached by hash in-page, lightweight live updates (`omitWallpaperData`), in-place wallpaper DOM reuse, and debounced `Page.addScriptToEvaluateOnNewDocument` refreshes.

## 2. Hard Non-Negotiable Security Boundaries

- Zero third-party npm dependencies (Node.js >= 22 built-ins only).
- Zero outbound network requests; loopback-only CDP (`127.0.0.1`).
- Zero local HTTP / WebSocket / UDP servers.
- Zero `child_process` inside core runtime & sidecar daemon.
- Zero SQLite, zero Antigravity internal RPCs, zero `app.asar` edits, zero host UI localization.
- Strictly `Page.*` and `Runtime.*` CDP domains only; Trusted-Types safe (zero `innerHTML`).

## 3. Architecture Summary

| Module | Responsibility |
| --- | --- |
| `src/palettes.mjs` | 12 curated presets (bilingual ZH/EN metadata), WCAG contrast & 6-channel custom color engine (with `customSidebarTint`), 6 reading-friendly SVG patterns, 10 SVG decor packs |
| `src/config.mjs` | Minimal-override `config.json` (with `uiLanguage`), per-panel default opacities (`52%` workspace / `100%` overlays & drawer), full-snapshot `savedThemes`, confined wallpaper upload/delete, UTF-8-safe `custom.css` sanitizer |
| `src/theme-css.mjs` | Unified 11-panel soft-light glass CSS, slash-popup theme sync, Hover Panel Highlight CSS, single-copy wallpaper bundle & in-place cached `buildApplyExpression` |
| `src/drawer-ui.mjs` | In-toolbar trigger + bilingual ZH/EN 4-tab `388px` Shadow DOM Studio (`主题/Themes` · `材质/Glass` · `配色/Colors` · `外观/Style`) via `Runtime.addBinding` |
| `sidecars/theme_daemon/daemon.mjs` | Event-driven CDP daemon with main-frame trust check, decoupled wallpaper sync, debounced new-doc refresh, PID lock, and lightweight 8s probe |
| `src/cdp-transport.mjs` | Clean-room MIT loopback CDP WebSocket client strictly allowlisting `Page.*` & `Runtime.*` |
| `src/installer.mjs` | 10-file deployment, Windows shortcut backup/restore, Electron-as-Node process discovery, EBUSY-safe uninstall |
