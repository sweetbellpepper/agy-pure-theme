<p align="center">
  <img src="./assets/logo.svg" width="84" height="84" alt="AGY Pure Theme Logo" />
</p>

<h1 align="center">AGY Pure Theme</h1>

<p align="center">
  <strong>Pure-Appearance Theme Studio, 11-Panel Soft-Light Glass, Four Seasons, Dual-Mode Collector Editions & Custom Wallpaper Plugin for Google Antigravity Desktop</strong>
</p>

<p align="center">
  <a href="./README.md">简体中文</a> &nbsp;|&nbsp; <strong>English</strong>
</p>

<p align="center">
  <sub>MIT License · Zero Third-Party Dependencies (Node.js ≥ 22) · 100% Local Offline · Zero <code>app.asar</code> Edits · Bilingual ZH/EN Studio</sub>
</p>

---

## Highlights

### 1. 12 Same-Hue Dual-Mode Themes (Zero Dark Blue · Mode-Locked Switching)
Preserves Antigravity's native **semantic green inline code** (`--code-foreground`), syntax strings (`--syntax-string`), and diff accents. **All 12 themes include bespoke same-hue Light and Dark variants** (switching presets keeps your active Light/Dark mode locked) with WCAG-verified contrast:

| Collection | Preset ID | Name | Chinese Name | Description |
| --- | --- | --- | --- | --- |
| **6 Classics** | `sky-breeze` | Sky Breeze (Default) | 晴空浅蓝 | Crisp light-blue sidebar with airy ice-white paper canvas |
| | `glacier-mist` | Glacier Mist | 冰川天青 | Pure-white reading canvas paired with glacier-cyan sidebar |
| | `matcha-linen` | Matcha Linen | 浅茗青笺 | Soft jade-white canvas with pale tea-green sidebar |
| | `apricot-cream` | Apricot Cream | 暖杏书房 | Warm paper-white canvas with oat sidebar & terracotta accents |
| | `graphite-ink` | Graphite Ink | 石墨纯黑 | Pure neutral charcoal monochrome with silver-ink highlights (zero blue tint) |
| | `forest-velvet` | Forest Velvet | 深林墨绿 | Deep pine-ink dark surface with emerald accents for low-fatigue nights |
| **Four Seasons** | `spring-sakura` | Spring Sakura | 春 · 樱雾初晴 | Blossom-white paper canvas, blush mist sidebar & sprout-green code |
| | `summer-breeze` | Summer Breeze | 夏 · 晴岚薄荷 | Cool mint-white canvas with breezy lotus-aqua sidebar |
| | `autumn-maple` | Autumn Maple | 秋 · 银杏霜枫 | Warm ginkgo-paper canvas, golden wheat sidebar & amber maple accents (matching maple-orange dark mode) |
| | `winter-frost` | Winter Frost | 冬 · 初雪冰蓝 | Snow-white canvas with frost-silver ice-blue sidebar |
| **Collector Dual-Mode** | `warm-manuscript` | Warm Manuscript | 暖光手稿 | Ivory manuscript paper & terracotta ink; switches to candlelight dark mode |
| | `stellar-cosmos` | Stellar Cosmos | 星辰曜夜 | Pure obsidian night with champagne star-gold & silver starlight (zero blue); warm starlight-stone day |

### 2. Unified 11-Panel Soft-Light Glass + Optional AI Reply Glass (`0%` Clear to `100%` Solid)
- **Single Crisp Clarity Standard**: Inspired by HyperOS 4 soft-light glass — `0 px` default blur (optional `0–20 px` global blur), uniform `1 px` rim highlight, and `135°` subtle sheen.
- **11 Independent Panel Sliders**: Titlebar, Toolbar, Left Sidebar, Right Overview, User Bubble, Composer, Cards & Quotes, Code & Tables, Terminal, Menus & Popups, and the Theme Studio Drawer itself — every panel scales smoothly from `0%` transparent to `100%` solid.
- **Optional "AI Reply Soft-Light Glass" Toggle**: Located in the **Glass** tab under **Chat & Content** (off by default; works in both Light and Dark modes). When enabled, wraps AI reply text and its compact footer action toolbar pill in the same soft-light glass material, sharing the **Cards & Quotes** opacity slider — ideal for keeping text crisp over custom light wallpapers.
- **Balanced Factory Defaults**: `52%` across workspace panels and `100%` solid opaque for floating overlays/menus and the Studio Drawer; slash (`/`) command popups & typeahead menus sync automatically with the active theme.
- **4 One-Click Glass Scenes**: `Airy 45%` / `Balanced 65%` / `Steady 88%` / `Solid 100%`, plus **Hover Panel Highlight** (hover any slider tile to outline its live panel in Antigravity) and double-click / value-click per-slider reset.

### 3. Bilingual ZH/EN 4-Tab Theme Studio Drawer (`Alt+Shift+T`)
- **Instant Language Switcher**: Click `EN` / `中文` in the drawer header to switch the entire Studio between Chinese (default) and English instantaneously without closing the drawer, persisted to `config.json`.
- **Sticky Header & Mode Bar**: One-click `Compare` (temporarily pause theme to preview native UI) and always-visible `System / Light / Dark` switcher.
- **4 Focused Tabs**:
  1. **Themes**: Category filter pills (`All` / `Classic` / `Seasons` / `Collector` / `Saved`) and full-snapshot management.
  2. **Glass**: Mutually exclusive `Patterns` (6 reading-friendly canvases) vs `Wallpaper` switcher, 4 glass scenes, and 3 collapsible spatial panel groups.
  3. **Colors**: 8 luminous quick accent dots + 6 live color channels (`Main Canvas`, `Left Sidebar`, `Accent Color`, `Bubble & Cards`, `Inline Code`, `Primary Text`) with per-channel `×` reset and full-snapshot saving (up to 12 snapshots).
  4. **Style**: Master toggle for 10 vector decor packs, color-coded sidebar icons, corner radius & line height, UI/mono font selectors, `custom.css` editor, and two-step reset confirmation.

### 4. Decoupled Wallpaper Cache (~98.8% Less Live Traffic)
- Local custom wallpapers (`PNG` / `JPG` / `WEBP`, ≤ 10 MB) include light-mode de-haze contrast calibration, single-copy SHA-256 in-page caching, and in-place DOM updates with zero image re-decode while dragging sliders.

---

## Strict Safety & Privacy Boundaries

Enforced automatically by 5 security gates in `test/security-gates.test.mjs`:

- **Zero third-party runtime dependencies**: Node.js >= 22 built-ins only.
- **Zero outbound network requests**: Strictly loopback `127.0.0.1` CDP discovery only.
- **Zero local servers**: No local HTTP / WebSocket / UDP servers; Shadow DOM Studio communicates via CDP `Runtime.addBinding` with strict main-frame execution-context trust verification.
- **Zero host tampering**: No SQLite access, no internal Antigravity RPCs, no `app.asar` modifications, and zero `innerHTML` (Trusted-Types safe).
- **Minimal CDP surface**: Strictly allowlisted to `Page.*` and `Runtime.*` commands & events only.

---

## Quick Start

### Requirements
- Google Antigravity Desktop (Windows)
- Node.js `>= 22.0.0`

### Install & Enable

```bash
git clone https://github.com/sweetbellpepper/agy-pure-theme.git
cd agy-pure-theme
npm run install-plugin
```

The installer automatically:
1. Deploys the 10 runtime files to `~/.gemini/config/plugins/agy-pure-theme/`;
2. Enables the plugin and its background Sidecar daemon in `~/.gemini/config/config.json`;
3. Backs up your Antigravity shortcuts and appends loopback-only debugging flags (`--remote-debugging-port=0 --remote-debugging-address=127.0.0.1`).

> After first-time installation, restart Antigravity once if it wasn't launched with the loopback CDP flag. Then click the **palette icon** in the top-right toolbar or press **`Alt+Shift+T`** to open the Theme Studio.

### Common CLI Commands

```bash
# Diagnose plugin installation, CDP connection & live sidecar process
npm run doctor

# Inspect active configuration
npm run theme -- --show

# Change theme preset, light/dark mode, studio language, panel opacity, or AI reply glass via CLI
npm run theme -- --preset sky-breeze --mode light --lang en
npm run theme -- --preset stellar-cosmos --mode dark --all-glass-opacity 0.65 --response-glass

# Remove injected DOM via CDP without uninstalling
npm run clean

# Uninstall cleanly and restore original shortcut backups
npm run uninstall-plugin
```

---

## Repository Structure

```text
agy-pure-theme/
├── assets/
│   └── logo.svg                 # Plugin vector logo
├── sidecars/theme_daemon/
│   ├── daemon.mjs               # Event-driven CDP Sidecar daemon
│   └── sidecar.json             # Sidecar manifest
├── src/
│   ├── palettes.mjs             # 12 curated presets (ZH/EN), WCAG engine, patterns & decor SVGs
│   ├── config.mjs               # Minimal config, snapshots, confined wallpapers & CSS sanitizer
│   ├── theme-css.mjs            # 11-panel soft-light glass CSS & cached page injector
│   ├── drawer-ui.mjs            # Shadow DOM bilingual ZH/EN 4-tab Theme Studio UI
│   ├── cdp-transport.mjs        # Clean-room loopback CDP WebSocket client
│   └── installer.mjs            # Deployment, shortcut backup/restore & clean uninstall
├── tools/
│   ├── install.mjs              # Install / uninstall / clean / status CLI
│   ├── theme.mjs                # Theme configuration CLI
│   ├── doctor.mjs               # Runtime diagnostics CLI
│   └── build-preview.mjs        # Offline preview workbench HTML generator
├── test/                        # 21 automated tests (headless browser Shadow DOM E2E + 5 security gates)
├── plugin.json                  # Antigravity plugin manifest
├── PRD.md                       # Product requirements & architecture summary
├── THIRD_PARTY_NOTICES.md       # Attribution & third-party license notices
└── LICENSE                      # MIT License
```

---

## Development & Testing

```bash
# Run all unit tests and the 5 security gates
npm test

# Run strict Antigravity plugin validation
agy plugin validate . --strict

# Generate an offline interactive preview page (--preset / --mode / --lang / --open / --tab / --wallpaper-demo)
npm run preview -- --preset sky-breeze --lang en --open --tab themes
```

---

## License & Attribution

Licensed under the [MIT License](./LICENSE). See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for open-source attributions.
