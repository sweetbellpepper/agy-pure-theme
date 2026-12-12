# AGY Pure Theme v2.1

面向 **Google Antigravity 2.0+（2.37/2.38+ 实测对齐）** 的光学美学与纯净外观主题插件（**默认主题：`crystal-glass` 清透流光**）：

* **原生融合入口 + 应用内零端口悬浮抽屉**：触发按钮直接内联嵌入 Antigravity 右上角工作区工具栏（紧邻 `Overview` 图标，Home 页自动回退至左侧栏底部），随时也可按 **`Alt+Shift+T`** 唤出；Shadow DOM 完全隔离、零本地 HTTP 服务器、零开放端口。
* **6 套经典高颜值主题（含 100% 保留原生字色的「原版光学增强」）**：
  * **`crystal-glass`（清透流光 · 默认旗舰）**：通透冷玉天光与液态光学玻璃层次；
  * **`obsidian-prism`（黑曜棱镜 · 深色光学旗舰）**：深邃黑曜配冷钴银边折射高光；
  * **`tokyo-night`（东京夜幕）**：经典靛蓝夜幕与高辨识度代码语法配色；
  * **`velvet-mocha`（丝绒摩卡）**：温柔护眼暗紫炭与柔和粉彩语法高亮；
  * **`blossom-ivory`（微光樱白）**：清透暖白樱雾浅色光学玻璃；
  * **`native-optical`（原版光学增强）**：**100% 不改 Antigravity 原生配色与字体色**，仅叠加光学悬浮输入 Dock、镜面描边、圆角叠加滚动条与可选自定义壁纸。
* **三档立辨的物理光学材质**：`实体`（100% 不透明锐利面板） · `柔雾`（Mica 柔雾磨砂与微光漫射） · `液态光学`（高透折射玻璃 + 148° 镜面斜光 + 双边高光棱边 + 发光侧栏选中条）。
* **100% 纯净底线**：无汉化、无配额 RPC、无 SQLite、无外网请求、无本地 HTTP 服务、零第三方依赖、MIT 协议独立源码。

---

## 日常使用方式

1. **应用内调色（推荐）**：点击工作区右上工具栏紧邻 `Overview` 的双层棱镜图标，或按 **`Alt+Shift+T`** 实时切换 6 套预设、三档光学材质、模糊/圆角/行距、自定义本地壁纸、`custom.css` 与「原版对比」。
2. **命令行快捷切换**：
```powershell
npm run theme -- --list                      # 列出 6 套预设与 3 档材质
npm run theme -- --preset obsidian-prism     # 切换为黑曜棱镜
npm run theme -- --preset native-optical     # 保留 100% 原版字色 + 光学增强
npm run theme -- --surface liquid --blur 22  # 液态光学玻璃
npm run theme -- --surface solid             # 切回纯净实体
npm run theme -- --mode system               # 跟随系统深浅色
npm run theme -- --pause / --resume          # 暂停 / 恢复美化
```

---

## 维护与校验命令

```powershell
npm test                   # 17 项单元、回归与安全门禁测试
npm run doctor             # 环境诊断（含真实 Sidecar 进程内存）
npm run preview            # 生成基于真实 Antigravity 2.38 DOM 的离线静态预览页
npm run install-plugin     # 部署或更新至 ~/.gemini/config/plugins/agy-pure-theme/
npm run uninstall-plugin   # 安全停服、清 DOM、还原桌面/开始菜单/任务栏快捷方式并卸载
```
