# AGY Pure Theme v3.0 — Product Requirements & Architecture

## 1. Product Vision

**AGY Pure Theme v3.0** is a clean-room, MIT-licensed, pure-appearance **Color & Pattern Studio** for Google Antigravity Desktop. Following direct user feedback on v1.0–v2.1, v3.0 eliminates all frosted/liquid optical glass blur and wallpaper clutter in favor of:

1. **Native-Grade Semantic Typography**: Strict separation of `--code-foreground` (signature semantic green inline code), `--syntax-default-fg` (neutral code-block body ink), `--link` (clickable links), and `--success` / `--error` (diff `+N`/`-N` and status indicators).
2. **6 Iconic Solid Themes + Full Custom Color Studio**: 3 crisp Light palettes (`nordic-paper`, `matcha-linen`, `apricot-cream`) and 3 rich Dark palettes (`slate-midnight`, `tokyo-indigo`, `forest-velvet`), paired with a 6-channel custom color picker (`canvas`, `sidebar`, `accent`, `surface`, `codeColor`, `foreground`), 8 quick accent swatches, automatic WCAG contrast derivation, and up to 6 saved custom user themes.
3. **High-Readability Sidebar & Workspace Differentiation**: Color-coded icons and visual hierarchy across the left sidebar (New Chat pill, Automations amber, Customizations violet, Pinned amber badge, 5-color rotating Project workspace headers, Active accent bar, Running emerald strip), Right Overview panel icons, collapsible Thinking/Tool/Worked-for pills, and Markdown `h2`/`h3` anchors.
4. **Offline Vector Pattern Components**: 6 selectable tileable SVG canvas micro-patterns (`none`, `dots`, `grid`, `topo`, `waves`, `botanical`) and 4 theme-reactive decorative motif packs (`geometric`, `botanical`, `constellation`, `origami`) delivering sidebar crests, non-intrusive corner vector art, composer micro-accents, and Markdown `<hr>` ornaments.

## 2. Hard Non-Negotiable Boundaries

- Zero third-party npm dependencies (Node.js >= 22 built-ins only).
- Zero outbound network requests; loopback-only CDP (`127.0.0.1`).
- Zero local HTTP / WebSocket / UDP servers.
- Zero `child_process` inside core runtime & sidecar daemon.
- Zero SQLite, zero Antigravity internal RPCs, zero `app.asar` edits, zero UI localization.
- Strictly `Page.*` and `Runtime.*` CDP domains only; Trusted-Types safe (zero `innerHTML`).

## 3. Architecture Summary

| Module | Responsibility |
| --- | --- |
| `src/palettes.mjs` | 6 crisp solid presets, WCAG contrast & custom color derivation engine, 6 SVG canvas micro-patterns, 4 SVG decorative motif packs |
| `src/config.mjs` | Minimal-override `config.json`, v1/v2.0/v2.1 legacy alias migration, `customColors` & `savedThemes` persistence, UTF-8-safe `custom.css` sanitizer |
| `src/theme-css.mjs` | Zero-blur solid theme CSS generator, semantic green inline code, sidebar/overview/prose differentiation, anti-FOUC `buildApplyExpression` & `REMOVE_EXPRESSION` |
| `src/drawer-ui.mjs` | In-toolbar native trigger (`pane-titlebar-toolbar`) + 2-tab Shadow DOM Color & Pattern Studio (`配色定制` / `装饰与字体`) via `Runtime.addBinding` |
| `sidecars/theme_daemon/daemon.mjs` | Event-driven CDP daemon with main-frame execution context verification, 6 allowlisted RPC actions, PID lock, and lightweight 8s hash probe |
| `src/cdp-transport.mjs` | Clean-room MIT loopback CDP WebSocket client strictly allowlisting `Page.*` & `Runtime.*` |
| `src/installer.mjs` | 10-file deployment, Windows shortcut backup/restore, Electron-as-Node process discovery, EBUSY-safe uninstall ordering |
