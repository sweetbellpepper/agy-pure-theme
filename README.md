# AGY Pure Theme

面向 **Google Antigravity 2.0+ 桌面端** 的极简纯外观美化插件（**默认主题：`liquid-light` 琉璃浅色玻璃**）：

* **纯粹只做外观**：深/浅液态玻璃、极简黑曜/瓷白主题、标题栏色同步、可选本地静态壁纸、可选本机字体与 `custom.css` 热重载；
* **硬性剔除一切无关功能**：**无**中文汉化、**无**配额 RPC 查询、**无** SQLite 监控、**无**外部子代理/MCP/Hooks、**无**代理桥接、**无**外网请求（零外链字体/遥测/更新）。

---

## 目录说明

* 插件安装目录（部署后）：`~/.gemini/config/plugins/agy-pure-theme/`
* 个人主题配置目录：`~/.gemini/config/agy-pure-theme/`
  * `config.json`：主题预设、材质、壁纸与字体配置（修改后即时热生效）
  * `custom.css`：个人附加样式覆盖（最大 64 KiB，外链 `@import` / `http(s) url()` 自动剥离）
  * `wallpapers/`：放置本地 `.png` / `.jpg` / `.webp` 静态壁纸
  * `shortcut-backup.json`：Windows 原快捷方式参数备份（卸载时无损还原）

---

## 配置示例（`~/.gemini/config/agy-pure-theme/config.json`）

```json
{
  "preset": "liquid-light",
  "themeMode": "light",
  "material": "liquid",
  "glassStrength": 0.84,
  "readingSurface": true,
  "wallpaper": "builtin",
  "wallpaperPath": "",
  "wallpaperOpacity": 0.96,
  "wallpaperBlur": 0,
  "wallpaperScrim": 0.2,
  "uiFont": "",
  "monoFont": ""
}
```

### 可选参数说明
* **`preset`**：`"liquid-light"`（默认琉璃浅色）、`"liquid-dark"`（深海液态）、`"obsidian-minimal"`（黑曜极简）、`"porcelain-minimal"`（瓷白极简）
* **`material`**：`"liquid"`（液态玻璃）、`"frosted"`（轻柔磨砂）、`"solid"`（纯净实体，无 `backdrop-filter`）
* **`wallpaper`**：`"builtin"`（内置矢量渐变）、`"custom"`（读取 `wallpapers/` 下的 `wallpaperPath` 文件，例如 `"bg.jpg"`）、`"none"`（纯色背景）
* **`uiFont` / `monoFont`**：填本机已安装字体名称（如 `"Microsoft YaHei"` / `"JetBrains Mono"`），自动保护图标字体不被破坏

---

## 常用维护命令

```powershell
# 查看部署状态、Sidecar 启用状态与快捷方式参数
npm run status

# 运行环境诊断与实时内存测量
npm run doctor

# 运行单元测试与安全门禁测试
npm test

# 一键无损卸载并还原原版快捷方式（保留个人 config/壁纸；加 -- --purge 可一并清除）
npm run uninstall-plugin
```

---

## 参考与合规说明

* 本项目采用 [MIT License](./LICENSE) 独立编写，仅在设计阶段参考了 `Groueey/obsidian-prism-pure` 的回环 CDP 隔离思路与 `hongyanmo/agy-beautify` 的 Antigravity CSS 变量命名体系。
* 产品需求文档：[PRD.md](./PRD.md)
