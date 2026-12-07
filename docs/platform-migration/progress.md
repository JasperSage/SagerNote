# 跨端迁移进度

最后更新：2026-12-07

## 活动目标

持续补齐 Web、Android、iOS、macOS 和 Windows，保持共享数据契约、Agent 权限、安全本地存储、回归测试和自动构建一致。状态以覆盖矩阵为准，执行入口见统一路线。

## 最近主线和验收

- 本轮从 e92c4c10136af1c39122cefcee0e5d717e5d463d 接续：提取 Windows/macOS 共用 Tauri host、增加 macOS app 配置/CI、权限收紧与 bundle 数据恢复检查；当前 Mac/Windows runner 结果仍须看本轮 push actions。
- Web 编辑器本轮改为清晰的 Markdown 原文面板与实时预览、触控尺寸完整的格式工具；手机窄屏会重排工具栏，补入 Tab 缩进和列表续写。Android/iOS 同步整理编辑面板层级与工具尺寸。
- Android run #26、Windows run #7 和仓库质量 run #3 在基线提交通过。
- iOS run #2 的首次运行和单 job rerun 都被 GitHub 标记为 cancelled，job 均无步骤日志。它不是源码失败证据；本轮 iOS 修改会由新 commit 触发新的 runner 验收。iOS 继续保持 partial。
- macOS 首版 target 位于 apps/macos，共享 host 位于 apps/desktop。本机不能运行 Xcode；macOS 构建、app/dmg 产物、随包 MCP 和恢复行为都尚未获得 runner 证据。
- 共享 host 已在 Windows 本机通过 cargo check；首次 Windows cargo test 只跑到 wrapper 中的 0 个测试，因此测试命令已改为显式运行共享 crate 测试，必须等新 CI 结果确认。

## 本轮本地验证结果

| 检查 | 状态 |
| --- | --- |
| 隐私扫描、五端证据矩阵 | 通过；当前工作树没有扫描器识别的凭证或私钥，8 项能力均有五端状态和现存证据。 |
| Web 单文件打包与共享契约 | 通过；Node 24 合约检查、Draft 2020-12 JSON Schema 检查均通过。 |
| Web/MCP 浏览器 E2E | Chromium 通过，涵盖画板/手势、Markdown、目录、Agent 修改、MCP、媒体、PDF、恢复与多视图；编辑器覆盖 390px/320px 触控布局、工具选择、Tab 缩进和列表续写。 |
| Windows/macOS 桌面布局 | Chromium 通过；Windows 1000/1366/1920 窗口尺寸、居中弹层、Markdown 双栏和缩进。macOS 800/1024/1440 宽度通过样式回归，不能替代真实 Mac 编译。 |
| Rust 共享 host 与桌面入口 | Windows 本机 cargo fmt/check/test 通过；共享 crate 的路径单测通过。Mac Tauri crate 在 Windows host 完成 cargo check/test，不能视为 MacOS 编译。 |
| SQLite、MCP 与恢复 | 使用随包 Node 24.23.0 通过隔离读/写、SQLite 关闭重开、上一个恢复点、整库备份导入和损坏库保护。 |
| Android 本机 JVM 单测 | 未运行：本机没有 `java` 命令或有效 `JAVA_HOME`，Gradle 在测试启动前退出；不得记录为通过。新的 Android runner 结果待本轮 push。 |
| iOS 模拟器构建和 UI 测试 | 本地没有 Xcode；run #2 的初始 attempt 与 rerun 均 cancelled，GitHub 未提供步骤日志，不能作为通过或源码失败证据。本轮 iOS 修改需由新 commit 触发验收。 |
| macOS app/dmg 与真实权限测试 | 本地没有 macOS SDK；等待新 workflow 首轮构建及 Unix 专属 0700/0600 权限单测。 |

## 下一步

1. 推送本轮共享 host、macOS target、跨端 Markdown 编辑体验、预览发布 workflow 和同步后的计划。
2. 按新 commit 的 Android、iOS、Windows、macOS、仓库质量 Actions 首个失败步骤修复并重跑；未取得 runner 结果的平台继续标记 partial。
3. 继续按 Android 计划完成媒体、自定义元素、PDF/思维导图、无障碍和发行安全；Android run #26 只覆盖现有 MVP 闭环。
4. 每轮都更新覆盖矩阵、本页、平台任务和接手摘要，记录 SHA、CI 链接、验证边界和下一项。

所有分享资料只使用 examples/ 中的虚构内容。iOS 数据库、API Key、用户导出的 .sager.json、Android 签名材料、Apple 证书和本机路径不得提交。敏感数据扫描只报告路径和规则，不输出秘密。
