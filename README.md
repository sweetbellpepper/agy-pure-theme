# AGY Pure Theme v3.0

Pure-appearance **Color, Sidebar Differentiation & Pattern Studio** for Google Antigravity.

- **Zero glass/blur overhead**: 100% crisp, high-contrast solid surfaces (`backdrop-filter`-free).
- **Native-fidelity semantic green inline code**: Preserves Antigravity's unmistakable semantic green inline code (`--code-foreground`), green string syntax tokens (`--syntax-string`), and green/red diff indicators (`--success` / `--error`) — never hijacked by blue/pink overrides.
- **6 Curated Solid Color Themes**:
  - Light: `nordic-paper` (晴空素白, default), `matcha-linen` (浅茗青笺), `apricot-cream` (暖杏书房)
  - Dark: `slate-midnight` (极夜曜蓝), `tokyo-indigo` (东京夜色), `forest-velvet` (深林墨绿)
- **Visual Custom Theme Color Studio**: Customize **Canvas**, **Sidebar**, **Accent**, **Surface/Bubble**, **Inline Code Green**, and **Foreground Ink** right inside Antigravity with automatic WCAG contrast derivation, 8 one-click accent dots, and up to 6 saved custom theme palettes.
- **Left Sidebar & Workspace Differentiation**: Color-coded icons and indicators for New Conversation, Automations, Customizations, Search, Settings, Pinned badge, 5-color rotating Project folders, Active conversation bar, Running emerald strip, Overview panel icons, collapsible thinking/tool pills, and `h2`/`h3` heading hierarchy.
- **Pure-Vector Pattern Components (100% Offline SVG)**:
  - **6 Canvas Micro-Patterns**: `none`, `dots` (星点矩阵), `grid` (建筑网格), `topo` (等高线纹), `waves` (几何波纹), `botanical` (清雅枝叶) with adjustable opacity.
  - **4 Vector Decorative Packs**: `geometric` (几何星轨), `botanical` (东方枝叶), `constellation` (星图坐标), `origami` (折纸棱面) — sidebar top ribbon & emblem, subtle corner vector art, composer micro-accent, and Markdown `<hr>` ornaments.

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
npm run theme -- --preset tokyo-indigo
npm run theme -- --canvas "#161321" --sidebar "#0E0C16" --accent "#EC4899" --code-color "#6EE7B7"
npm run theme -- --pattern topo --decor constellation
npm run theme -- --clear-colors
npm run theme -- --pause
npm run theme -- --reset
```
