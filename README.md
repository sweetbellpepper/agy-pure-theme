# AGY Pure Theme

面向 **Google Antigravity 2.0+ 桌面端** 的极简纯外观美化插件（**默认预设：`liquid-light` 琉璃浅色玻璃**）：

* **纯粹只做外观**：`liquid-light` / `liquid-dark` / `obsidian-minimal` / `porcelain-minimal` 四套预设、支持 `themeMode: "system"` 实时跟随系统深浅色、Windows 标题栏色彩同步、可选本地静态壁纸与本机字体 / `custom.css` 热重载。
* **硬性剔除一切多余功能**：**无**中文汉化、**无**配额 RPC 查询、**无** SQLite 监控、**无**外部子代理/MCP/Hooks、**无**代理桥接、**无**外网请求与本地 HTTP Server。

---

## 一键切换主题与配置（`npm run theme`）

个人配置采用**最小覆盖模型**（`~/.gemini/config/agy-pure-theme/config.json` 默认仅包含 `{"preset": "liquid-light"}`），推荐用内置 CLI 调整，无需手改 JSON：

```powershell
# 查看当前配置与生效参数
npm run theme -- --show

# 切换预设（自动清理旧视觉覆写项）
npm run theme -- --preset liquid-dark
npm run theme -- --preset obsidian-minimal
npm run theme -- --preset porcelain-minimal
npm run theme -- --preset liquid-light

# 开启系统深浅色自动跟随
npm run theme -- --mode system

# 切换材质（liquid | frosted | solid）或设置本地壁纸/字体
npm run theme -- --material frosted
npm run theme -- --wallpaper D:\Pictures\my-bg.png
npm run theme -- --ui-font "Microsoft YaHei" --mono-font "JetBrains Mono"

# 恢复当前预设的默认参数
npm run theme -- --reset
```

如需进一步自定义样式，可编辑 `~/.gemini/config/agy-pure-theme/custom.css`（上限 64 KiB，外链 `@import` 与 `http(s)`/`//` `url()` 会自动剥离），保存即热重载。

---

## 安装、诊断与卸载命令

```powershell
# 部署插件、启用 Sidecar 并备份/补全快捷方式调试参数
npm run install-plugin

# 查看部署状态、Sidecar 进程与快捷方式备份状态
npm run status

# 运行诊断（检查 CDP 端口、样式体积与真实 Sidecar 进程内存）
npm run doctor

# 立即清理当前窗口注入的样式（零参兜底）
npm run clean

# 完整卸载并无损还原快捷方式（加 -- --purge 可同时删除个人配置目录）
npm run uninstall-plugin

# 运行全部单元测试与安全门禁测试
npm test
```

---

## 协议与致谢

* 本项目代码基于 [MIT License](./LICENSE) 独立编写。
* Antigravity CSS 变量命名与液态玻璃美学参考自 `hongyanmo/agy-beautify`（MIT），详见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。
* 产品需求文档：[PRD.md](./PRD.md)
