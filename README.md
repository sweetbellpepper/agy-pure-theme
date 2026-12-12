# AGY Pure Theme v3.1

Pure-appearance **Color, Reading Canvas, Custom Background & Pattern Studio** for Google Antigravity.

- **Zero glass/blur overhead**: 100% crisp, high-contrast solid surfaces (`backdrop-filter`-free).
- **Native-fidelity semantic green inline code**: Preserves Antigravity's unmistakable semantic green inline code (`--code-foreground`), green string syntax tokens (`--syntax-string`), and green/red diff indicators (`--success` / `--error`).
- **6 Curated Solid Color Themes (Light-Blue Led, Zero Dark Blue)**:
  - Light: `sky-breeze` (晴空浅蓝, default), `glacier-mist` (冰川天青), `matcha-linen` (浅茗青笺), `apricot-cream` (暖杏书房)
  - Dark: `graphite-ink` (石墨纯黑, pure neutral charcoal + light sky accent), `forest-velvet` (深林墨绿)
- **Visual Custom Theme Color Studio**: Customize **Canvas**, **Sidebar**, **Accent**, **Surface/Bubble**, **Inline Code Green**, and **Foreground Ink** right inside Antigravity with automatic WCAG contrast derivation, 8 one-click luminous accent dots, and up to 6 saved custom theme palettes.
- **Custom Local Background Images**: Upload local PNG / JPG / WEBP wallpapers (≤ 10 MB, magic-byte verified & confined to `wallpapers/`), adjust theme-tinted reading scrim (`wallpaperScrim`), image visibility (`wallpaperOpacity`), and optional image soft-focus (`wallpaperBlur`) — zero `backdrop-filter`.
- **Reading-Friendly Stationery Canvases (100% Offline SVG)**:
  - `none` (纯色素面), `paper-grain` (细腻纸纹), `notebook-lines` (信笺横格), `soft-grid` (手账米格), `linen-weave` (亚麻布纹), `margin-folio` (书页边线).
- **Vector Decorative Pattern Components**:
  - `geometric` (星芒轨环), `botanical` (清雅枝叶), `constellation` (微光星图), `origami` (折纸千鹤) — top-left conversation watermark (always visible even while the right drawer is open), composer corner badge, sidebar ribbon & crest, and Markdown `<hr>` ornaments.
- **Left Sidebar & Workspace Differentiation**: Color-coded icons and indicators for New Conversation, Automations, Customizations, Search, Settings, Pinned badge, 5-color rotating Project folders, Active conversation bar, Running emerald strip, Overview panel icons, collapsible thinking/tool pills, and `h2`/`h3` heading hierarchy.

## Strict Safety & Privacy Boundaries

- Zero third-party runtime dependencies (Node.js >= 22 built-ins only).
- Zero outbound network requests (loopback `127.0.0.1` CDP only).
- Zero local HTTP / WebSocket / UDP servers (`Runtime.addBinding` Shadow DOM studio).
- Zero SQLite, zero Antigravity internal RPCs, zero `app.asar` modification, zero UI localization.
- Strictly `Page.*` and `Runtime.*` CDP domains only; Trusted-Types safe (zero `innerHTML`).

## Usage

### In-App Theme Studio (Recommended)
Click the native palette icon button inside the top-right workspace toolbar (next to Overview) or press **`Alt+Shift+T`** to open the **AGY Pure Theme** studio drawer.

### Install / Update / Uninstall

```bash
npm run install-plugin
npm run doctor
npm run uninstall-plugin
```

### CLI Examples

```bash
npm run theme -- --list
npm run theme -- --preset sky-breeze
npm run theme -- --preset graphite-ink --pattern paper-grain --decor constellation
npm run theme -- --canvas "#F4FAFF" --sidebar "#DFF1FE" --accent "#0EA5E9" --code-color "#15803D"
npm run theme -- --wallpaper custom --wallpaper-path my-sky.png --wallpaper-scrim 0.58
npm run theme -- --wallpaper none
npm run theme -- --pause
npm run theme -- --reset
```
