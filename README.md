# AGY Pure Theme v2.0

面向 **Google Antigravity 2.0+ 桌面端** 的建筑级极简纯外观主题插件（**默认主题：`porcelain-daylight` 瓷白晨光**）：

* **所见即所得的应用内悬浮设置抽屉**：顶栏右上角极克制微图标 + 快捷键 `Alt+Shift+T`，Shadow DOM 样式完全隔离，零本地 HTTP 服务器、零开放端口；点击 0ms 切换主题、材质、圆角、行距、本地壁纸与原版对比。
* **6 套独立原创建筑美学主题**：
  * 浅色：**瓷白晨光（`porcelain-daylight`，默认）** · **北欧冰雾（`nordic-frost`）** · **京都和纸（`kyoto-paper`）**
  * 深色：**黑曜陶瓷（`obsidian-ceramic`）** · **静谧深岚（`midnight-mist`）** · **森雾暮霭（`sage-dusk`）**
* **100% 纯净底线（自动化安全门禁强制锁死）**：**无**中文汉化、**无**配额 RPC 查询、**无** SQLite 监控、**无**外部子代理/MCP/Hooks、**无**代理桥接、**无**本地 HTTP 服务、**无**对外网络请求（零外链字体/遥测/自动更新）。

---

## 日常使用方式

### 1. 应用内一键调色（推荐）
* 点击 Antigravity 顶栏右上角微图标，或随时按下 **`Alt+Shift+T`** 打开悬浮外观抽屉：
  * **主题画廊**：6 套双色缩略色卡，点击即切；
  * **模式与材质**：`浅色 / 深色 / 跟随系统`（自动监听系统深浅色切换），`陶瓷 / 柔雾 / 玻璃` 三档表面质感；
  * **精细微调**：毛玻璃模糊度、界面圆角、阅读行距；
  * **壁纸直选**：支持「无 / 极简微光底纹 / 自定义本地图片（`.png/.jpg/.webp`）」，支持拖拽上传、缩略管理与阅读衬底开关；
  * **字体与进阶**：内置常见本机中英/等宽字体快选、`custom.css` 在线编辑保存、顶栏微图标显隐开关；
  * **原版对比**：点顶栏「原版对比」按钮即可瞬间暂隐美化对照原生界面。

### 2. 命令行快速切换（可选）
```powershell
npm run theme -- --list                      # 列出全部 6 套预设
npm run theme -- --preset obsidian-ceramic   # 切换为黑曜陶瓷
npm run theme -- --mode system               # 跟随系统深浅色
npm run theme -- --surface glass --blur 16   # 调整材质与模糊度
npm run theme -- --pause / --resume          # 暂停 / 恢复美化
npm run theme -- --reset                     # 恢复默认 porcelain-daylight
```

---

## 配置文件与维护命令

* 插件部署目录：`~/.gemini/config/plugins/agy-pure-theme/`
* 个人配置目录：`~/.gemini/config/agy-pure-theme/`
  * `config.json`：最小覆盖配置（默认仅保存 `{"preset": "porcelain-daylight"}` 及你显式覆盖的字段）
  * `custom.css`：个人附加 CSS（上限 64 KiB，自动剥离外链 `@import` 与远程 `url()`）
  * `wallpapers/`：本机静态壁纸目录（严格目录隔离）
  * `shortcut-backup.json`：Windows 原快捷方式参数备份

```powershell
# 查看安装状态、Sidecar 与快捷方式参数
npm run status

# 环境诊断（含本机运行中 Sidecar 真实内存占用）
npm run doctor

# 生成离线零服务器交互预览页（tools/preview.html）
npm run preview

# 运行全部 17 项单元、回归与安全门禁测试
npm test

# 一键部署或更新插件（加 -- --reset-config 可重置为默认瓷白晨光）
npm run install-plugin

# 一键无损卸载并还原桌面/开始菜单/任务栏快捷方式（加 -- --purge 同步清理配置目录）
npm run uninstall-plugin
```

---

## 开源协议

本项目全部核心源码采用 [MIT License](./LICENSE) 100% 独立编写，零第三方 npm 依赖。详见 [PRD.md](./PRD.md)。
