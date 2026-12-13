# AGY Pure Theme v4.0.0

Pure-appearance **Theme Studio, 11-Panel HyperOS 4 Soft-Light Glass, Four Seasons, Warm Manuscript, Stellar Cosmos, Reading Canvas & Custom Wallpaper Plugin** for Google Antigravity Desktop.

## Highlights

- **12 Curated Themes (Light-Blue Led, Zero Dark Blue)**:
  - **6 Classic**: `sky-breeze` (晴空浅蓝, default), `glacier-mist` (冰川天青), `matcha-linen` (浅茗青笺), `apricot-cream` (暖杏书房), `graphite-ink` (石墨纯黑), `forest-velvet` (深林墨绿).
  - **4 Four Seasons**: `spring-sakura`, `summer-breeze`, `autumn-maple`, `winter-frost`.
  - **2 Dual-Mode Collector Editions**: `warm-manuscript` (暖光手稿, daylight & candlelight) and `stellar-cosmos` (星辰曜夜, obsidian night & starlight daylight).
- **Unified 11-Panel HyperOS 4 Soft-Light Glass (0%–100% Independent Control)**:
  - Crisp `0 px` default blur (optional `0–20 px` global blur), `1 px` rim highlight, `135deg` 2.5D sheen, and independent `0%–100%` opacity sliders for all 11 panels (Titlebar, Toolbar, Left Sidebar, Right Overview, User Bubble, Composer, Assistant Cards, Code & Tables, Terminal, Overlays/Slash Popups, and Studio Drawer).
  - Default `52%` workspace panels + `88%` readable overlays & drawer; slash (`/`) command popups & listboxes sync automatically with the active theme.
- **Redesigned 4-Tab Theme Studio Drawer (`388px`, `Alt+Shift+T`)**:
  - Sticky header & always-visible Light/Dark/System switcher.
  - 4 focused tabs: **主题** (category filters + saved snapshots), **材质** (mutually exclusive Pattern/Wallpaper switcher, 4 scene presets, 3 collapsible spatial panel groups with live **Hover Panel Highlight** & double-click slider reset), **配色** (quick accent dots + 6 working color channels including custom sidebar glass tint + full-snapshot saving), and **外观** (master decor switch, sidebar color-coded icons, typography, custom CSS, two-step reset confirmation).
- **Decoupled Wallpaper Cache (~99% Less Traffic on Live Edits)**:
  - Single-copy wallpaper payload cached in-page by SHA-256 hash, in-place DOM updates with zero image re-decode, and debounced reload-script refresh.
- **Native-Fidelity Semantic Green Inline Code**: Preserves `--code-foreground`, `--syntax-string`, and diff `--success` / `--error`.

## Strict Safety & Privacy Boundaries

- Zero third-party runtime dependencies (Node.js >= 22 built-ins only).
- Zero outbound network requests (loopback `127.0.0.1` CDP only).
- Zero local HTTP / WebSocket / UDP servers (`Runtime.addBinding` Shadow DOM studio).
- Zero SQLite, zero Antigravity internal RPCs, zero `app.asar` edits, zero UI localization.
- Strictly `Page.*` and `Runtime.*` CDP domains only; Trusted-Types safe (zero `innerHTML`).

## Usage

```bash
npm run install-plugin
npm run doctor
npm run theme -- --show
npm run theme -- --preset sky-breeze --all-glass-opacity 0.65
npm run uninstall-plugin
```
