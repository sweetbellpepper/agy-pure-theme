# 产品需求文档（PRD）：AGY Pure Theme

**文档状态**：Final v1.0（已确认采用「纯插件 + 内置极简 Sidecar」形态，默认预设 `liquid-light`，保留静态壁纸与字体/`custom.css`）  
**项目目录**：`e:\AgentWorkSpace\Antigravity\explore\agy-pure-theme`  
**技术路线**：路线 A —— 标准 Antigravity 插件（`plugin.json` + 内置极简 `Sidecar`），零联网、零内部 RPC、零汉化、纯 CSS 注入  
**参考基线**：
- 安全与隔离架构参考：`references/obsidian-prism-pure`（`Groueey/obsidian-prism-pure`）
- 液态玻璃视觉令牌与标题栏同步参考：`references/agy-beautify`（`hongyanmo/agy-beautify`）
- 开源实现原则：本仓库将采用 **MIT License** 独立编写全部核心源码，**不直接复制** GPL-3.0 源码，仅参考开源方案的技术思路与 Antigravity CSS 变量命名规范。

---

## 1. 项目背景与产品定位

### 1.1 痛点分析
当前 GitHub 上的 Antigravity 美化插件普遍存在“功能过度捆绑”与“合规边界模糊”的问题：
1. **功能臃肿**：往往把界面汉化、Token/美元监控台、配额 RPC 轮询、外部子代理（MCP/Hooks）、免 TUN 代理、IM 机器人远程控制甚至本地 HTTP 服务打包在一起；
2. **风险不可控**：部分功能会调用未公开的内部接口（如 `RetrieveUserQuotaSummary`）、读取客户端 SQLite 数据库，或向页面注入大量复杂 JS 逻辑与 DOM 文本改写，维护成本高且容易触碰风控或引起界面卡顿。

### 1.2 产品定位
打造一款 **“极简、透明、可审计、只做外观修饰”** 的纯本地主题工具：
- **单一职责**：只负责修改 Antigravity 桌面端界面的视觉呈现；
- **代码极简**：总核心源码控制在几百行以内，用户一眼即可通读审计；
- **随时无损还原**：不修改 `app.asar` 与原版快捷方式，移除注入样式或使用原版启动即 100% 恢复官方原生界面。

---

## 2. 明确的非目标（Out of Scope / 硬性禁止清单）

为保证绝对纯净与最小风险面，本产品**严禁**包含以下任何能力（并将通过自动化安全门禁单元测试强制锁死）：

| 禁止类别 | 明确剔除的内容 |
| :--- | :--- |
| **汉化与文本改写** | 禁止任何 i18n 词典、禁止扫描或替换 DOM 文本节点（保持 Antigravity 原生英文/多语言文本完全不动）。 |
| **内部私有接口调用** | 禁止调用 `LanguageServerService`（如 `RetrieveUserQuotaSummary`）、`ConversationService` 或 `agentapi`。 |
| **本地数据库与日志读取** | 禁止引入 `node:sqlite`、禁止读取或解析 Antigravity 对话数据库与缓存文件。 |
| **对外网络与本地服务** | 禁止任何外网请求（无自动更新、无遥测上报、无 Google Fonts 外链 CDN）；禁止启动本地 HTTP/WebSocket 服务器。 |
| **二进制与系统侵入** | 禁止解包/修改 `app.asar`、禁止注入 DLL/dylib、禁止修改 Windows 注册表、禁止改动用户原有的 Antigravity 快捷方式。 |
| **非外观功能模块** | 禁止包含外部子代理、MCP Server、Lifecycle Hooks、免 TUN 代理、IM 远程桥接、Office 文档预览、模型周期表、推理滑条、像素桌宠、自动 `/compact`。 |

---

## 3. 目标用户与运行环境

- **目标用户**：希望改善 Antigravity 桌面端视觉美感，但反感额外插件功能与汉化干扰、关注账号安全边界的开发者。
- **运行依赖**：Node.js `>= 22`（当前开发验证环境为 `v24.22.1`，利用原生 `WebSocket`、`fetch` 与 `node:test`，**零第三方 npm 依赖**）。
- **目标平台**：优先支持 **Windows 10/11**（架构上预留 macOS / Linux `DevToolsActivePort` 路径与独立启动器扩展点）。

---

## 4. 核心功能需求

### F1. 插件形态、隔离配置与无损还原（Plugin, Sidecar & Shortcut Backup）
1. **标准 Antigravity 插件形态**：提供官方规范的 `plugin.json` 与 `sidecars/theme_daemon/sidecar.json`，部署到 `~/.gemini/config/plugins/agy-pure-theme/`，并在 `~/.gemini/config/config.json` 注册启用插件及 Sidecar；用户可直接在 Antigravity 插件栏开关本插件。
2. **原生快捷方式一次性补全与无损备份**：安装脚本（`tools/install.mjs`）备份桌面及开始菜单现有 `Antigravity.lnk` 的原始参数至 `~/.gemini/config/agy-pure-theme/shortcut-backup.json`，并补齐 `--remote-debugging-port=0 --remote-debugging-address=127.0.0.1`（不创建多余快捷方式）；卸载或还原命令可精准恢复原快捷方式、清除注入 DOM 并移除插件。

### F2. 极简本地回环 CDP 注入引擎（CDP Transport）
1. **严格回环发现**：仅扫描本地标准路径下的 `DevToolsActivePort` 文件，端口校验 `1..65535`，仅请求 `http://127.0.0.1:<port>/json/list`。
2. **目标窗口精准过滤**：参考成熟隔离策略，仅匹配 Antigravity 主窗口页面（`vscode-file://` / `app://` / 本地 workbench 页面），严格跳过 `devtools://`、内置浏览器外部网页、`plugin://` iframe 等非宿主主界面。
3. **最小 CDP 权限白名单**：仅使用 `Page.enable`、`Page.addScriptToEvaluateOnNewDocument`（或热更新重注）、`Runtime.evaluate`；严禁使用 `Network.*`、`Fetch.*`、`Storage.*`、`Browser.close` 等敏感 CDP 域。
4. **增量防抖更新**：记录当前注入配置的 SHA-256 哈希，仅在首次连接、页面重载或本地配置变更时更新 `<style id="agy-pure-theme-style">`，不进行高频无效轮询或重绘。

### F3. 纯 CSS 视觉主题系统（Theme Engine）
借鉴 `agy-beautify` 验证过的 Antigravity 2.0+ CSS 自定义属性体系，实现全量一致且不破坏原生交互的视觉重绘：
1. **主题模式**：支持 `dark`（深色）、`light`（浅色）及 `system`（自动跟随系统/宿主当前明暗态）。
2. **内置 4 套精选视觉预设（默认：`liquid-light`）**：
   - `liquid-light`（琉璃浅色玻璃，**默认预设**）：柔雾淡青紫渐变底色 + 瓷白半透明卡片 + 柔和阴影层次；
   - `liquid-dark`（深海液态玻璃）：深邃蓝黑渐变画布 + 半透明磨砂悬浮卡片 + 细腻内描边高光；
   - `obsidian-minimal`（黑曜极简）：无渐变纯色高对比夜间模式，专注代码阅读；
   - `porcelain-minimal`（瓷白极简）：清爽高对比浅色纯色模式，零背景干扰。
3. **材质与层次控制**：支持切换材质档位 `glass`（毛玻璃 `backdrop-filter`）/ `frosted`（轻柔磨砂）/ `solid`（纯净实体，兼顾低功耗与流畅度）。
4. **样式覆盖范围与保护边界**：
   - 覆盖侧边栏、主对话画布、消息气泡、输入框容器、代码块与语法高亮令牌（`--syntax-*`）、滚动条圆角与宽 Markdown 表格防横向溢出；
   - **严格保护**：不覆盖图标字体（Icon Font）、不干扰 Monaco 编辑器内部布局、不破坏内置浏览器的外部网页渲染。

### F4. 原生标题栏色彩同步（Titlebar Sync）
- 在支持 `window.electronNative?.setTitleBarOverlay` 的 Windows 桌面端中，随当前主题自动同步标题栏背景色与按钮前景色，避免深浅色切换后顶栏出现亮白/黑条割裂感。

### F5. 可选纯视觉增强（默认克制、全部可关闭）
1. **本地静态壁纸（可选）**：
   - 仅支持本机静态图片（`.png` / `.jpg` / `.webp`），限制安全体积上限，读取后转为内存 Data URI 挂载至独立底层背景节点（**不启动本地 HTTP 服务器**）；
   - 提供背景遮罩浓度调节（`overlayOpacity`：`0.1 ~ 0.9`）与模糊度调节（`blurPx`），确保文字与代码块对比度清晰。
2. **本机字体与 `custom.css` 热重载（可选）**：
   - 支持配置已安装本机字体名称（自动做 CSS 字符清洗防注入），分别作用于 UI 与代码块；
   - 支持用户自定义 `custom.css` 文件（限制大小如 `<= 64 KiB`），监听文件改动自动热重载到 Antigravity 界面，无需重启软件。

---

## 5. 系统架构与目录规划

```text
agy-pure-theme/
├── PRD.md                      # 产品需求文档（本文档）
├── README.md                   # 项目说明与配置指南
├── LICENSE                     # MIT License
├── package.json                # 零依赖 Node.js ESM 配置（type: module）
├── plugin.json                 # Antigravity 官方插件清单
├── assets/logo.svg             # 插件 1:1 矢量图标
├── sidecars/
│   └── theme_daemon/
│       ├── sidecar.json        # Antigravity Sidecar 声明
│       └── daemon.mjs          # 极简守护进程（监听配置/开关变化，仅用 127.0.0.1 CDP 注入与清理）
├── src/
│   ├── config.mjs              # 用户配置读取、校验、CSS 安全清洗与本地壁纸 Data URI 编码
│   ├── theme-css.mjs           # 4 套视觉预设（默认 liquid-light）、液态玻璃/实体材质与标题栏同步
│   ├── cdp-transport.mjs       # 严格 127.0.0.1 回环 CDP 发现、窗口过滤与 WebSocket 会话
│   └── installer.mjs           # 插件部署、config.json 增量配置与快捷方式备份/修改/还原
├── tools/
│   ├── install.mjs             # 一键安装 / 卸载 / 还原快捷方式 / 状态查询 CLI
│   └── doctor.mjs              # 环境诊断与内存实测脚本
├── test/
│   ├── config-and-theme.test.mjs # 配置校验、CSS 防注入与主题构建测试
│   ├── cdp-and-installer.test.mjs# CDP 会话、集成注入与安装/备份还原测试
│   └── security-gates.test.mjs # 硬锁安全门禁测试（零外网/零SQLite/零RPC/零汉化/最小CDP）
└── references/                 # 本地参考源码目录（已在 .gitignore 中忽略）
```

---

## 6. 流程设计（核心运行链路）

```mermaid
flowchart LR
    User["用户启动专用快捷方式或执行 CLI"] --> Launch["launcher.mjs: 带调试端口启动 Antigravity"]
    Launch --> Port["读取本机 DevToolsActivePort"]
    Port --> Filter["cdp-transport.mjs: 连接 127.0.0.1/json/list 并过滤主窗口"]
    Filter --> Build["theme-css.mjs: 读取 config.json 与可选 custom.css 生成纯 CSS"]
    Build --> Hash{"样式哈希是否变化?"}
    Hash -- "否" --> Watch["watch 模式等待本地配置/文件变更"]
    Hash -- "是" --> Inject["Runtime.evaluate 挂载/更新 style 标签并同步标题栏"]
    Inject --> Watch
    UserRemove["执行 remove"] --> Clean["移除注入 DOM 节点并恢复原生外观"]
```

---

## 7. 安全门禁与验收标准（Acceptance Criteria）

### 7.1 安全与纯净度门禁（必须 100% 通过）
1. **零外网门禁**：源码中不得出现任何非 `127.0.0.1`/`localhost`/`::1` 的 `fetch`/`http`/`https`/`WebSocket` 请求。
2. **零本地服务门禁**：不得使用 `http.createServer`、`WebSocketServer` 或监听任何本地端口。
3. **零非外观 API 门禁**：源码中不得出现 `node:sqlite`、`RetrieveUserQuotaSummary`、`ConversationService`、`agentapi`、DOM 文本翻译替换逻辑。
4. **最小 CDP 门禁**：除 `Page.*` 与 `Runtime.*` 外，不得调用其他 CDP 域方法。

### 7.2 功能与体验验收
1. 执行 `node src/cli.mjs inject` 后，Antigravity 主窗口在 `< 300ms` 内完成主题应用，无控制台报错；
2. 切换 `liquid-dark` / `liquid-light` / `obsidian-minimal` / `porcelain-minimal`，界面颜色、卡片层次与 Windows 原生标题栏按钮颜色同步一致；
3. 开启 `--watch` 修改 `config.json` 或 `custom.css` 时，界面在 `1s` 内无感热更新，且长对话列表滚动流畅不掉帧；
4. 执行 `node src/cli.mjs remove` 后，注入节点彻底清除，界面瞬间恢复为 Antigravity 原生样式。

---

## 8. 风险告知与待确认事项

### 8.1 合规风险透明说明
即使本方案已做到**零汉化、零配额 RPC、零 SQLite、零联网、零磁盘篡改**，但因 Antigravity 目前未开放官方主界面 CSS 插件接口，仍需通过 `--remote-debugging-port=0` 注入 `<style>`。从条款字面严格解读，这仍属于未获官方明确背书的运行时样式注入；但相比同时轮询内部接口和改写运行时逻辑的插件，本方案已将风险面压缩至此类路线的最小状态。

### 8.2 已锁定决策
- **运行形态**：标准 **Antigravity 插件 + 内置极简 Sidecar**（直接在 Antigravity 内开关启用/停用，安装器一次性备份并补齐原生快捷方式调试参数），不保留多余外部常驻形态；
- **默认主题预设**：**`liquid-light`（琉璃浅色玻璃）**；
- **保留可选增强**：**本地静态壁纸** 与 **本机字体 / `custom.css` 热重载** 全部纳入 MVP；
- **配置托管**：开发与测试完成后由 AI 助手代为完成本机插件部署、Sidecar 启用及快捷方式参数配置。
