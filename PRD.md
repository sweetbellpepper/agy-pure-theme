# 产品需求文档（PRD）：AGY Pure Theme v2.0

**文档状态**：v2.0（高颜值原创主题系统 + 应用内零端口悬浮设置抽屉 + 全量健壮性与协议加固）  
**项目目录**：`e:\AgentWorkSpace\Antigravity\explore\agy-pure-theme`  
**技术形态**：标准 Antigravity 插件（`plugin.json` + 内置极简 `Sidecar`），零第三方 npm 依赖，MIT 协议 100% 独立源码  

---

## 1. 产品定位与核心原则

打造一款 **“高审美、零摩擦切换、绝对纯净、可审计”** 的 Google Antigravity 2.0+ 外观主题插件：
1. **所见即所得，无需手改 JSON**：在 Antigravity 应用内提供极克制的 Shadow DOM 悬浮设置抽屉（顶栏微图标 + `Alt+Shift+T` 快捷键），通过 CDP `Runtime.addBinding` 与 Sidecar 通信，**零本地 HTTP 服务器、零开放端口**。
2. **建筑级克制美学**：彻底摒弃廉价高饱和泡泡渐变与“全员厚模糊边框盒子”，内置 6 套独立原创调色板（默认旗舰：`porcelain-daylight` 瓷白晨光），聚焦画布层次、排版呼吸感、悬浮输入 Dock、代码块与细圆角滚动条。
3. **硬性纯净底线（自动化安全门禁锁死）**：
   - 严禁汉化与 DOM 文本改写；
   - 严禁调用内部私有 RPC（`LanguageServerService`、`RetrieveUserQuotaSummary`、`ConversationService`、`agentapi`）；
   - 严禁引入 `node:sqlite` 或读取对话数据库；
   - 严禁任何外网请求（零遥测、零自动更新、零外链字体 CDN）；
   - 严禁启动任何本地 HTTP / WebSocket / UDP 服务器；
   - 严禁修改 `app.asar`、注入 DLL/dylib 或改动 Windows 注册表；
   - CDP 权限严格锁定在 `Page.*` 与 `Runtime.*` 两个域内，且仅连接本机 `127.0.0.1` / `localhost` / `::1`。

---

## 2. 核心功能规格（F1–F6）

### F1. 6 套独立原创视觉主题（默认：`porcelain-daylight`）
每套主题均具备独立 5 级表面色阶、1px 极细蚀刻/镜面描边、接触影+环境影、专属 `--syntax-*` 语法高亮、细圆角滚动条及 Windows 原生标题栏配色：
1. **`porcelain-daylight`（瓷白晨光 · 浅色默认）**：温润建筑瓷白 `#FAF9F6` + 柔石板侧栏 `#F1EFEA` + 钴蓝点缀，清爽耐看；
2. **`nordic-frost`（北欧冰雾 · 浅色玻璃）**：冷银冰雾底色 + 细腻磨砂顶栏与输入岛，克制低噪；
3. **`kyoto-paper`（京都和纸 · 浅色护眼）**：低蓝光宣纸暖底 `#F5F1E8` + 墨炭字色 + 暖陶/松绿强调色；
4. **`obsidian-ceramic`（黑曜陶瓷 · 深色旗舰）**：零蓝偏纯中性炭黑 `#0B0B0E` + 顶部 1px 受光高光；
5. **`midnight-mist`（静谧深岚 · 深色柔光）**：极低饱和深靛暗底 + 柔和微光磨砂层次；
6. **`sage-dusk`（森雾暮霭 · 护眼深灰绿）**：低饱和鼠尾草灰绿暗夜主题。

### F2. 应用内极简悬浮设置抽屉（Shadow DOM + `Runtime.addBinding`）
- **入口**：顶栏安全区右侧极淡 22px 触发微图标（不遮挡 Windows 窗口按钮，支持在面板内隐藏图标），全程支持 `Alt+Shift+T` 唤出/关闭；
- **实时控制**：
  - 2×3 视觉色卡画廊（点击 0ms 切换预设）；
  - `浅色 / 深色 / 跟随系统` 分段开关；
  - `陶瓷 / 柔雾 / 玻璃` 表面材质切换；
  - 模糊强度、圆角半径、阅读行距实时滑块；
  - 壁纸控制（无 / 极简微光底纹 / 本地图片上传与缩略图删除 + 透明度/模糊/遮罩 + 阅读衬底开关）；
  - 折叠进阶区：UI/代码字体快选与输入、`custom.css` 在线编辑保存、顶栏触发按钮显隐；
  - 底部快捷动作：**原版对比开关**（一键暂隐美化对照原生界面）、恢复默认。

### F3. 最小覆盖配置模型与 `themeMode: "system"`
- `config.json` 默认仅保存 `{"preset": "porcelain-daylight"}` 及用户显式修改的字段；切换预设时自动应用目标预设全部默认参数，并兼容 v1.0 旧配置字段平滑迁移。
- 提供轻量命令行 `npm run theme`（`tools/theme.mjs`）供键盘党或脚本快速切换。
- `themeMode: "system"` 预构建浅/深双套完整载荷，前端通过 `matchMedia('(prefers-color-scheme: dark)')` 监听 `change` 事件实时切换并同步标题栏，卸载时清理监听器。

### F4. 高效事件驱动 CDP 注入与防 FOUC
- `Page.addScriptToEvaluateOnNewDocument` 在 `document_start` 阶段先将 `<style>` 挂载至 `document.documentElement` 消除刷新闪烁，待 `DOMContentLoaded` / `document.body` 就绪后再挂载壁纸层与抽屉入口。
- 壁纸按 `(absPath, mtimeMs, size)` 内存缓存，严禁每次轮询重复读盘与编码。
- 监听 `Page.domContentEventFired` / `Page.loadEventFired` 与配置目录 + `wallpapers/` 目录变更；仅在首次连接、配置哈希变动或页面重载时发送完整注入载荷，常规保活只做低频轻量哈希探针。
- 使用 `replaceChildren()` 兼容 Trusted Types；注入前记录宿主原始样式类与标题栏背景色以便无损还原；严格保护 `.codicon`、`.material-symbols-outlined`、Monaco 与 KaTeX 内部数学字体。

### F5. 可靠启停、单实例锁、无损卸载与快捷方式管理
- Sidecar 在 `ANTIGRAVITY_EXECUTABLE_DATA_DIR`（或配置目录）维护单实例 PID 锁，Windows 下 `isMainEntry()` 使用 `realpathSync` 与大小写不敏感路径校验，并向 stdout/stderr 输出简洁可读日志供 `sidecar.log` 排查。
- `isPluginEnabledInHostConfig()` 在插件被禁用、配置键缺失或插件安装目录不存在时均返回 `false`，立即清理注入 DOM、解绑监听并退出。
- `uninstallPlugin()` 按安全顺序执行：**先通过 PID 锁停掉运行中的 Sidecar → CDP 清理 DOM → 还原所有备份快捷方式 → 移除宿主配置项 → 删除插件目录**，避免残留回注与 Windows `EBUSY`。
- Windows 快捷方式扫描覆盖桌面、OneDrive 桌面、开始菜单（含子目录）及**任务栏固定图标**；参数增删采用支持引号空格的词法解析器。

### F6. 视觉实测闭环与自动化安全门禁
- 通过 `tools/build-preview.mjs` 生成零服务器离线静态交互预览页，在真实浏览器中渲染并截图审查全部 6 套主题与设置浮层。
- 单元测试覆盖配置迁移/最小覆盖、壁纸缓存与路径穿越防护、CSS 清洗边界、`system` 模式、`document_start` 防 FOUC、零重复注入、Binding 白名单与主 Frame 校验、卸载顺序及 5 项静态安全门禁。

---

## 3. 目录结构

```text
agy-pure-theme/
├── PRD.md                           # 产品需求文档（v2.0）
├── README.md                        # 使用说明与配置/维护指南
├── LICENSE                          # MIT License（100% 独立原创源码）
├── package.json                     # 零第三方依赖 ESM 配置
├── plugin.json                      # Antigravity 官方插件清单
├── assets/logo.svg                  # 1:1 矢量图标
├── sidecars/theme_daemon/
│   ├── sidecar.json                 # Sidecar 声明
│   └── daemon.mjs                   # 事件驱动守护进程 + Binding 调度器 + PID 锁
├── src/
│   ├── palettes.mjs                 # 6 套原创主题调色板、微光底纹与色卡元数据
│   ├── config.mjs                   # 最小覆盖配置、壁纸缓存/上传/目录隔离、CSS 清洗
│   ├── theme-css.mjs                # CSS 编译器、双套 system 载荷、防 FOUC 注入与无损清理
│   ├── drawer-ui.mjs                # Shadow DOM 应用内悬浮设置抽屉与客户端桥接
│   ├── cdp-transport.mjs            # 100% 原创回环 CDP 会话（仅 Page.* / Runtime.*）
│   └── installer.mjs                # 插件部署、PID 停服、全路径快捷方式备份/还原
├── tools/
│   ├── install.mjs                  # 安装 / 卸载 / 还原快捷方式 / 状态 CLI
│   ├── theme.mjs                    # 命令行主题快速切换工具
│   ├── doctor.mjs                   # 环境诊断（含真实运行中 Sidecar 内存探测）
│   └── build-preview.mjs            # 离线高保真静态预览工作台生成器（零 HTTP Server）
└── test/
    ├── config-and-theme.test.mjs
    ├── cdp-and-installer.test.mjs
    ├── drawer-and-binding.test.mjs
    └── security-gates.test.mjs
```
