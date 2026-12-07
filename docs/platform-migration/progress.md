# 跨端迁移进度

最后更新：2026-12-07

## 活动目标

持续补齐 Web、Android、iOS、macOS 和 Windows，保持共享数据契约、Agent 权限、安全本地存储、回归测试和自动构建一致。状态以覆盖矩阵为准，执行入口见统一路线。

## 最近主线和验收

- 本轮代码已推送为 [`a33f201`](https://github.com/JasperSage/SagerNote/commit/a33f201c4dd4c44410ded492980b146b1cf3011c)：从 e92c4c1 提取 Windows/macOS 共用 Tauri host，加入 macOS target、app/dmg workflow、MCP 和恢复检查，并改进五端 Markdown 编辑体验。
- Web 编辑器本轮改为清晰的 Markdown 原文面板与实时预览、触控尺寸完整的格式工具；手机窄屏会重排工具栏，补入 Tab 缩进和列表续写。Android/iOS 同步整理编辑面板层级与工具尺寸。
- Android [run #27](https://github.com/JasperSage/SagerNote/actions/runs/47847194746) 通过 JVM 测试、APK 构建及 Android 35 Compose E2E，并发布 [0.1.27 预览 APK](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.27.1)。
- Windows [run #8](https://github.com/JasperSage/SagerNote/actions/runs/47847194613) 通过 Web/MCP E2E、桌面布局、Rust 检查/单测、NSIS 安装包及随包 MCP、SQLite 恢复检查，并发布 [0.1.8 安装包](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.8-r1)。
- 仓库隐私和契约 [run #4](https://github.com/JasperSage/SagerNote/actions/runs/47847194510) 通过。
- iOS [run #3](https://github.com/JasperSage/SagerNote/actions/runs/47847194405) 的 attempt 1 被取消且没有步骤日志；取消的单 job 已重试，attempt 2 当前排队。两次都没有源代码执行结果，因此不能算通过或源码失败。
- macOS [run #1](https://github.com/JasperSage/SagerNote/actions/runs/47847194727) 的 attempt 1 同样被取消且没有步骤日志；单 job rerun 的 attempt 2 当前排队。macOS build、app/dmg、随包 MCP 与恢复仍未取得 runner 证据。
- 共享 host 已在 Windows 本机通过 cargo check/test；Windows CI 也通过显式共享 crate 单测。Mac Tauri crate 在 Windows host 的检查不视为 macOS 构建。

## 本轮本地验证结果

| 检查 | 状态 |
| --- | --- |
| 隐私扫描、五端证据矩阵 | 通过；当前工作树没有扫描器识别的凭证或私钥，8 项能力均有五端状态和现存证据。 |
| Web 单文件打包与共享契约 | 通过；Node 24 合约检查、Draft 2020-12 JSON Schema 检查均通过。 |
| Web/MCP 浏览器 E2E | Chromium 通过，涵盖画板/手势、Markdown、目录、Agent 修改、MCP、媒体、PDF、恢复与多视图；编辑器覆盖 390px/320px 触控布局、工具选择、Tab 缩进和列表续写。 |
| Windows/macOS 桌面布局 | Chromium 通过；Windows 1000/1366/1920 窗口尺寸、居中弹层、Markdown 双栏和缩进。macOS 800/1024/1440 宽度通过样式回归，不能替代真实 Mac 编译。 |
| Rust 共享 host 与桌面入口 | Windows 本机 cargo fmt/check/test 通过；共享 crate 的路径单测通过。Mac Tauri crate 在 Windows host 完成 cargo check/test，不能视为 MacOS 编译。 |
| SQLite、MCP 与恢复 | 使用随包 Node 24.23.0 通过隔离读/写、SQLite 关闭重开、上一个恢复点、整库备份导入和损坏库保护。 |
| Android JVM/Compose runner | 本机无 JDK，不能本地启动 Gradle；run #27 已在 GitHub 通过 JVM、APK 与 Android 35 模拟器闭环。 |
| iOS 模拟器构建和 UI 测试 | 本地没有 Xcode；run #3 attempt 1 被取消且无步骤日志，attempt 2 排队中，仍未验收。 |
| macOS app/dmg 与真实权限测试 | 本地没有 macOS SDK；run #1 attempt 1 被取消且无步骤日志，attempt 2 排队中，仍未验收。 |

## 下一步

1. 继续等待 iOS run #3 与 macOS run #1 的 attempt 2；如果失败，先读取实际日志再修代码；如果再次无日志取消，记录 runner 调度问题并保留 partial。
2. 若 Apple runner 构建通过，检查 iOS 模拟器 UI 结果、macOS app/dmg、随包 MCP 读写和存储恢复 artifact；签名、真实设备与权限体验继续单独验收。
3. 按 Android 计划推进媒体、自定义元素、PDF/思维导图、无障碍和发行安全；run #27 通过的是现有 MVP 闭环，不代表 Android 全功能完成。
4. 每轮都更新覆盖矩阵、本页、平台任务和接手摘要，记录 SHA、CI 链接、验证边界和下一项。

所有分享资料只使用 examples/ 中的虚构内容。iOS 数据库、API Key、用户导出的 .sager.json、Android 签名材料、Apple 证书和本机路径不得提交。敏感数据扫描只报告路径和规则，不输出秘密。
