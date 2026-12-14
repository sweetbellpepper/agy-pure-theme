<p align="center">
  <img src="./assets/logo.svg" width="84" height="84" alt="AGY Pure Theme Logo" />
</p>

<h1 align="center">AGY Pure Theme</h1>

<p align="center">
  <strong>Google Antigravity Desktop 纯外观主题配色工坊 · 11 面板柔光玻璃 · 四季与典藏双态 · 自定义壁纸插件</strong>
</p>

<p align="center">
  <strong>简体中文</strong> &nbsp;|&nbsp; <a href="./README.en.md">English</a>
</p>

<p align="center">
  <sub>MIT License · 零第三方依赖 (Node.js ≥ 22) · 纯本地离线 · 零 <code>app.asar</code> 修改 · 中英文双语工坊</sub>
</p>

---

## 核心特性

### 1. 12 套同色系昼夜双态主题（零深蓝压抑 · 切换主题锁定明暗）
全面保留 Antigravity 原版 **语义绿行内代码**（`--code-foreground`）、代码块字符串（`--syntax-string`）及文件变更色；**全部 12 套主题均内置同色系深色与浅色双态配色**（切换主题时保持当前深/浅模式不变），严格保障 WCAG 可读对比度：

| 分组 | 主题 ID | 中文名 | 英文名 | 风格说明 |
| --- | --- | --- | --- | --- |
| **经典 6 套** | `sky-breeze` | 晴空浅蓝（默认） | Sky Breeze | 清透浅蓝侧栏配冰蓝素白纸感画布，轻盈明快 |
| | `glacier-mist` | 冰川天青 | Glacier Mist | 纯白高亮阅读画布配冰川浅青蓝侧栏，长文舒适 |
| | `matcha-linen` | 浅茗青笺 | Matcha Linen | 素雅玉白配清茶浅青侧栏，护眼清雅 |
| | `apricot-cream` | 暖杏书房 | Apricot Cream | 温润宣纸白配燕麦暖侧栏与赤陶点缀，书卷静雅 |
| | `graphite-ink` | 石墨纯黑 | Graphite Ink | 纯正中性炭黑配极简银墨高光，零蓝偏纯黑、夜间锐利护眼 |
| | `forest-velvet` | 深林墨绿 | Forest Velvet | 静谧深松墨绿配翡翠提亮，夜间极低视疲劳 |
| **春夏秋冬** | `spring-sakura` | 春 · 樱雾初晴 | Spring Sakura | 素雅樱白纸感画布配浅绯晨雾侧栏与新芽绿代码 |
| | `summer-breeze` | 夏 · 晴岚薄荷 | Summer Breeze | 清凉薄荷白配荷风浅碧侧栏，清爽降噪 |
| | `autumn-maple` | 秋 · 银杏霜枫 | Autumn Maple | 温煦银杏笺白配秋麦暖金与枫珀点睛（深色同步暖枫琥珀） |
| | `winter-frost` | 冬 · 初雪冰蓝 | Winter Frost | 素净初雪白配霜银浅蓝与清冽冰蓝点缀 |
| **典藏双态** | `warm-manuscript` | 暖光手稿 | Warm Manuscript | 暖象牙手稿纸配陶土墨韵，切深色自动转为烛光夜读 |
| | `stellar-cosmos` | 星辰曜夜 | Stellar Cosmos | 纯黑曜石夜空配香槟星金与微银星芒，零蓝偏；浅色为曜石星辉纸面 |

### 2. 全界面 11 面板柔光玻璃 + 可选 AI 回复柔光玻璃（0% 全透 ~ 100% 完全不透）
- **统一清透标准**：参考澎湃 OS 4 柔光玻璃质感，`0 px` 默认模糊（支持 `0–20 px` 全局柔光调节）、`1 px` 均匀高光描边与 `135°` 柔光光泽。
- **11 面板独立滑块**：顶部标题栏、工作区工具栏、左侧边栏、右侧概览面板、我发的消息框、底部输入栏、回复卡片引用、代码块与表格、底部终端面板、悬浮菜单弹窗、本设置面板（配色工坊抽屉），全部支持 `0%–100%` 独立调节。
- **可选「AI 回复文字柔光玻璃」开关**：位于「材质」Tab「对话与内容」分组内（默认关闭，深浅色均生效），开启后为 AI 回复正文及其下方操作栏胶囊条加上同标准柔光玻璃蒙版，直接共用「回复卡片引用」透明度，尤其适合浅色自定义壁纸场景提升文字可读性。
- **合理默认透传**：工作区面板默认 `52%`，悬浮菜单弹窗与配色工坊抽屉默认 `100%` 完全不透；斜杠（`/`）指令弹窗与下拉列表自动跟随主题配色同步。
- **4 组一键场景**：`清透 45%` / `均衡 65%` / `稳重 88%` / `实底 100%`，并支持悬停滑块实时高亮定位对应面板、双击滑块或点击高亮数值单项复位。

### 3. 中英文双语 4-Tab 主题配色工坊（`Alt+Shift+T`）
- **一键中英文切换**：顶栏右侧提供 `EN` / `中文` 实时切换按钮（默认简体中文，无需关闭抽屉即刻生效并持久化至配置）。
- **固定顶栏与明暗切换条**：随时一键 `对比原版` 或切换 `跟随系统 / 浅色 / 深色`。
- **4 个聚焦页签**：
  1. **主题**：分类筛选（全部 / 经典 / 四季 / 典藏 / 我的方案）+ 完整外观快照管理。
  2. **材质**：纯色底纹（6 种护眼阅读画布）与自定义本地壁纸互斥切换，搭配 3 组折叠式 11 面板滑块与悬停高亮。
  3. **配色**：8 个亮色快捷强调点 + 6 通道实时取色器（主画布、左侧边栏、强调色、气泡面板、行内代码色、主文字颜色），支持单项复位与完整快照保存（最多 12 套）。
  4. **外观**：10 套矢量装饰图案总开关与选框、侧边栏分色图标、圆角与行距、UI/等宽字体选择、高级 `custom.css` 及两步防误触重置。

### 4. 解耦壁纸缓存引擎（热更新流量减少 ~98.8%）
- 自定义壁纸（PNG / JPG / WEBP，≤ 10 MB）支持浅色模式去雾对比度校准，按 SHA-256 哈希在页面端缓存单份数据，拖动透明度/遮罩滑块时原地更新 DOM、零图片重复解码。

---

## 安全与隐私边界

本项目内置 5 道自动化安全门禁（`test/security-gates.test.mjs`），每次测试强制校验：

- **零第三方运行时依赖**：仅使用 Node.js ≥ 22 原生内置模块。
- **零外部网络请求**：仅访问本机回环地址 `127.0.0.1` 的 DevTools CDP 端口。
- **零本地监听服务**：不启动任何本地 HTTP / WebSocket / UDP 服务器，抽屉通过 `Runtime.addBinding` 在 Shadow DOM 中双向通信并强制校验主 Frame 信任上下文。
- **零侵入宿主文件**：不读取 SQLite、不调用 Antigravity 内部 RPC、不修改 `app.asar`、不使用 `innerHTML`（Trusted-Types 安全）。
- **最小 CDP 权限**：严格限制仅调用 `Page.*` 与 `Runtime.*` 两个 CDP 域。

---

## 快速开始

### 环境要求
- Google Antigravity Desktop（Windows）
- Node.js `>= 22.0.0`

### 安装与启用

```bash
git clone https://github.com/sweetbellpepper/agy-pure-theme.git
cd agy-pure-theme
npm run install-plugin
```

安装脚本会自动完成：
1. 将插件核心文件部署至 `~/.gemini/config/plugins/agy-pure-theme/`；
2. 在 `~/.gemini/config/config.json` 中启用插件及其 Sidecar 守护进程；
3. 自动备份并安全为 Antigravity 快捷方式添加本地回环调试参数（`--remote-debugging-port=0 --remote-debugging-address=127.0.0.1`）。

> 首次安装后，如 Antigravity 当前未使用回环调试端口启动，请重启一次 Antigravity 即可自动挂载。之后点击顶栏右上角 **调色盘图标** 或按快捷键 **`Alt+Shift+T`** 即可打开主题配色工坊。

### 常用命令

```bash
# 诊断插件安装状态、CDP 连接与 Sidecar 运行信息
npm run doctor

# 查看当前配置
npm run theme -- --show

# 命令行切换主题、明暗模式、工坊语言、面板透明度或 AI 回复柔光玻璃开关
npm run theme -- --preset sky-breeze --mode light --lang zh
npm run theme -- --preset stellar-cosmos --mode dark --all-glass-opacity 0.65 --response-glass

# 仅清理当前页面注入的 DOM（不卸载插件）
npm run clean

# 完整卸载并自动恢复原快捷方式备份
npm run uninstall-plugin
```

---

## 目录结构

```text
agy-pure-theme/
├── assets/
│   └── logo.svg                 # 插件矢量图标
├── sidecars/theme_daemon/
│   ├── daemon.mjs               # 事件驱动 CDP Sidecar 守护进程
│   └── sidecar.json             # Sidecar 声明清单
├── src/
│   ├── palettes.mjs             # 12 套主题配色、WCAG 派生引擎、底纹与装饰矢量
│   ├── config.mjs               # 最小化配置持久化、快照、壁纸沙箱与 CSS 净化
│   ├── theme-css.mjs            # 11 面板柔光玻璃 CSS 生成与页面缓存注入脚本
│   ├── drawer-ui.mjs            # Shadow DOM 中英文双语 4-Tab 配色工坊 UI
│   ├── cdp-transport.mjs        # 纯净回环 CDP WebSocket 客户端
│   └── installer.mjs            # 安装部署、快捷方式备份恢复与安全卸载
├── tools/
│   ├── install.mjs              # 安装 / 卸载 / 清理 / 状态 CLI
│   ├── theme.mjs                # 主题配置 CLI
│   ├── doctor.mjs               # 运行诊断工具
│   └── build-preview.mjs        # 离线预览工作台 HTML 生成器
├── test/                        # 21 项自动化测试（含无头浏览器 Shadow DOM E2E 与 5 道安全门禁）
├── plugin.json                  # Antigravity 插件清单
├── PRD.md                       # 产品需求与架构说明
├── THIRD_PARTY_NOTICES.md       # 开源致谢与许可声明
└── LICENSE                      # MIT License
```

---

## 本地开发与测试

```bash
# 运行全部单元测试与 5 道安全门禁
npm test

# 使用 Antigravity CLI 执行严格插件校验
agy plugin validate . --strict

# 生成离线可视化预览页面（支持 --preset / --mode / --lang / --open / --tab / --wallpaper-demo）
npm run preview -- --preset sky-breeze --lang zh --open --tab themes
```

---

## 开源许可与致谢

本项目基于 [MIT License](./LICENSE) 开源。相关样式规范参考与归属说明详见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。
