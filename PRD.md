# 产品需求文档（PRD）：AGY Pure Theme

**文档状态**：v1.1（已对齐最终插件形态、最小覆盖配置模型与 P0-P2 修复基线）  
**项目目录**：`e:\AgentWorkSpace\Antigravity\explore\agy-pure-theme`  
**技术路线**：路线 A —— 标准 Antigravity 插件（`plugin.json` + 内置极简 `Sidecar`），零联网、零内部 RPC、零汉化、纯 CSS 注入  
**协议与署名**：MIT License 独立实现（CSS 令牌命名参考自 MIT 协议项目 `hongyanmo/agy-beautify`，详见 `THIRD_PARTY_NOTICES.md`；零 GPL-3.0 源码复用）。

---

## 1. 产品定位与非目标（Out of Scope）

打造一款**极简、可审计、只做外观修饰**的 Antigravity 桌面端主题插件：
- **禁止汉化与文本改写**：不引入 i18n 词典，不扫描或修改任何 DOM 文本节点。
- **禁止内部私有 RPC**：不调用 `LanguageServerService`（如 `RetrieveUserQuotaSummary`）、`ConversationService` 或 `agentapi`。
- **禁止本地数据库与网络服务**：不引入 `node:sqlite`，无任何外网请求（无外链字体/遥测/自动更新），不启动本地 HTTP/WebSocket 服务。
- **禁止修改二进制**：不解包/修改 `app.asar`、不注入 DLL/dylib；不留多余外部常驻形态。

---

## 2. 核心功能需求

### F1. 标准插件形态、快捷方式备份与无损卸载
1. **标准插件部署**：包含 `plugin.json` 与 `sidecars/theme_daemon/sidecar.json`，通过 `tools/install.mjs --install` 部署至 `~/.gemini/config/plugins/agy-pure-theme/` 并在 `~/.gemini/config/config.json` 启用插件与 Sidecar。
2. **原生快捷方式一次性补全与无损备份**：安装时自动扫描桌面、OneDrive 桌面、开始菜单子目录及任务栏固定区的 `Antigravity*.lnk`，使用支持引号路径的词法解析将原始参数备份至 `~/.gemini/config/agy-pure-theme/shortcut-backup.json`，随后追加 `--remote-debugging-port=0 --remote-debugging-address=127.0.0.1`。
3. **竞态安全的卸载与独立清理兜底**：`tools/install.mjs --uninstall` 按顺序执行：① 在宿主 `config.json` 标记停用；② 通过 `daemon.pid` 校验命令行并优雅停止运行中的 `daemon.mjs`（防 Windows `EBUSY`）；③ 经 CDP 清理 DOM；④ 还原快捷方式；⑤ 删除插件目录。同时提供零参独立清理入口 `tools/cleanup.mjs`（`npm run clean`）。

### F2. 零冗余本地回环 CDP 注入引擎
1. **严格回环发现**：仅扫描 Electron 标准 `DevToolsActivePort` 路径，仅请求 `http://127.0.0.1:<port>/json/list` 与本地回环 WebSocket。
2. **最小 CDP 白名单**：仅使用 `Page.*`（`Page.enable`、`Page.addScriptToEvaluateOnNewDocument`、`Page.removeScriptToEvaluateOnNewDocument`、`Page.domContentEventFired`、`Page.loadEventFired`）与 `Runtime.evaluate`。
3. **按需增量同步与 `document_start` 防闪屏**：
   - 监听 `Page.domContentEventFired` / `Page.loadEventFired` 与本地配置/壁纸目录变更；常规保活轮询（8s）仅发送极轻量哈希探针，DOM 哈希一致时不重发全量 CSS/壁纸字符串；
   - 注入脚本在 `document_start`（`document.body === null`）阶段即先行向 `document.documentElement` 挂载 `<style>` 消除白屏/黑屏闪烁，并在 `<body>` 就绪时通过 `replaceChildren`（兼容 Trusted Types）挂载壁纸与同步标题栏。
4. **单实例 PID 锁与结构化日志**：在 Sidecar 数据目录维护 `daemon.pid`，输出带时间戳的简洁结构化日志以便排查。

### F3. 最小覆盖配置模型与 `theme` CLI
1. **最小覆盖模型**：`~/.gemini/config/agy-pure-theme/config.json` 初始化仅写入 `{"preset": "liquid-light"}`，所有未显式声明的字段自动跟随所选 `preset` 的默认值，彻底避免切换预设时被旧字段覆盖失效。
2. **内置 4 套高区分度预设**：
   - `liquid-light`（默认，琉璃浅色玻璃）
   - `liquid-dark`（深海液态玻璃）
   - `obsidian-minimal`（纯黑曜中性高对比）
   - `porcelain-minimal`（暖瓷白高对比）
3. **真·系统明暗跟随（`themeMode: "system"`）**：同时预生成 `light` / `dark` 两套完整载荷，页面端注册 `window.matchMedia('(prefers-color-scheme: dark)')` `change` 监听器实时无感切换，卸载时自动注销监听。
4. **配置 CLI（`tools/theme.mjs`）**：通过 `npm run theme -- --preset ... --mode ... --material ... --wallpaper ... --ui-font ... --mono-font ... --show` 一键配置，切换预设时自动清理旧视觉覆写项。

### F4. 视觉打磨、标题栏同步与本地壁纸/字体安全边界
1. **视觉与长列表性能**：补齐细圆角滚动条与宽 Markdown 表格防溢出；仅对顶栏/侧边栏/输入框/菜单等核心浮层启用 `backdrop-filter`，长对话列表中的单条回复卡片使用半透明柔光底色与柔和投影，保障长对话滚动流畅；同步 `setTitleBarOverlay` 并记录初始标题栏颜色用于无损还原。
2. **壁纸路径沙盒与缓存**：仅允许读取 `wallpapersDir` 内部（含 `realpathSync` 越界/符号链接校验）的 `.png` / `.jpg` / `.jpeg` / `.webp` 文件（<= 15 MiB），按 `(realPath, mtimeMs, size)` 缓存 Data URI 避免重复读盘编码。
3. **字体保护与 `custom.css` 安全清洗**：安全清洗字体名，仅保护 `.katex` 根字体及图标字体（不覆盖 `.katex *` 子数学字体）；`custom.css` 按完整 UTF-8 字符边界截断至 64 KiB 并剥离各类 `@import` 与外链/协议相对 `url()`。

---

## 3. 项目结构

```text
agy-pure-theme/
├── PRD.md                      # 产品需求文档（v1.1）
├── README.md                   # 安装、theme CLI 与配置说明
├── LICENSE                     # MIT License
├── THIRD_PARTY_NOTICES.md      # MIT 第三方参考声明
├── package.json                # 零依赖 Node.js ESM 配置
├── plugin.json                 # Antigravity 官方插件清单
├── assets/logo.svg             # 插件 1:1 矢量图标
├── sidecars/theme_daemon/
│   ├── sidecar.json            # Antigravity Sidecar 声明
│   └── daemon.mjs              # 极简守护进程（PID 锁、事件监听、结构化日志）
├── src/
│   ├── config.mjs              # 最小覆盖配置、壁纸缓存/沙盒、UTF-8/CSS 清洗
│   ├── theme-css.mjs           # 4 套预设、system 双载荷、document_start 挂载
│   ├── cdp-transport.mjs       # 严格 127.0.0.1 回环 CDP 客户端
│   └── installer.mjs           # 插件部署、引号感知快捷方式备份/还原、安全卸载
├── tools/
│   ├── theme.mjs               # npm run theme 配置 CLI
│   ├── install.mjs             # 安装 / 卸载 / 清理 / 还原 / 状态查询
│   ├── cleanup.mjs             # 零参独立 CDP DOM 清理兜底脚本
│   └── doctor.mjs              # 诊断工具（含真实运行中 Sidecar 内存探测）
└── test/
    ├── config-and-theme.test.mjs
    ├── cdp-and-installer.test.mjs
    └── security-gates.test.mjs
```
