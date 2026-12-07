# 跨端迁移进度

最后更新：2026-12-07

## 活动目标

持续补齐 Web、Android、iOS、macOS 和 Windows，保持共享数据契约、Agent 权限、安全本地存储、回归测试和自动构建一致。状态以[覆盖矩阵](coverage.json)为准，执行入口见[统一路线](README.md)。

## 最近主线和验收

- 当前基线为 `bd037dbd00767bddb6fe0dbd2c09b7e9de31ed30`。本轮 Android Markdown Composer、五端矩阵校验和隐私扫描已推送；工作树已与 `main` 对齐。
- Android Actions [run #24](https://github.com/JasperSage/SagerNote/actions/runs/47814991836) 通过：JVM 单测、Debug APK 构建和 Android 35 Compose 模拟器 E2E。
- Windows Actions [run #5](https://github.com/JasperSage/SagerNote/actions/runs/47814991693) 通过：Web/MCP E2E、桌面布局、Tauri 检查、安装程序和本机存储恢复；主干预览版由既有 workflow 发布。
- 仓库隐私与共享契约 Actions [run #1](https://github.com/JasperSage/SagerNote/actions/runs/47814991731) 通过；它扫描当前提交，不代表历史从未有过秘密。
- iOS 原生首轮切片已推送至 `ac6000d657f6d0e45118035706b8268d605683ed`：SwiftUI 资料库、纵向关系画板、卡片阅读与 Markdown 编辑、AES-GCM 本地快照和 Keychain 密钥、备份导入/导出，以及用户配置的 HTTPS Agent。旧版迁移保留卡片 ID、引用关系和未知字段；恢复只接受整库备份并二次确认。iOS Action 首轮排队中，UI 测试的初始创建路径已按实际首页菜单修正，等待下一次 macOS runner 构建；iOS 继续标为 `partial`。
- macOS 仍没有应用工程；现有 Windows Tauri 构建通过不等于 macOS 构建或本机 MCP 已实现。

## 本轮已完成的本地检查

| 检查 | 结果 |
| --- | --- |
| `python apps/web/pack.py --check` | 通过，Web 打包产物和源码一致。 |
| `node packages/contracts/verify.cjs` | 通过，共享 Canvas、选区、索引、迁移和层级契约。 |
| `python scripts/check_sensitive_data.py` | 通过，当前工作区未发现扫描器支持的常见令牌/私钥格式。 |
| `python scripts/verify_platform_coverage.py` | 通过，8 项能力 × 5 端均有状态和现存证据。 |
| Android JVM + 模拟器测试 | GitHub run #24 通过；本机没有 Java/Android SDK。 |
| Windows 桌面 | GitHub run #5 通过；本机之前也已完成隔离数据与 MCP 验收。 |
| iOS/macOS 编译 | 尚未通过或未执行；本机没有 Xcode/Swift。这轮 iOS 代码须以新建的 iOS Actions 和人工 iPhone 验收为准。 |

## 接下来按这个顺序

1. 推送 iOS SwiftUI 工程、macOS runner CI 与单测/UI 测试；修复 Actions 暴露的首个 Swift、XcodeGen 或模拟器问题，重复到 CI 全绿。
2. iOS 补齐媒体导入/预览、自定义字段、目录索引、PDF/思维导图和 VoiceOver/动态字体；在真实 iPhone 核对导入、导出、密钥恢复及 Agent API 回写。
3. 按 [Android 计划](../mobile-migration/android-implementation.md)完成 `ANDROID-07…ANDROID-10`：媒体与 SAF、自定义元素、关系投影/PDF、无障碍和发行安全。
4. 按 [macOS 计划](macos-implementation.md)从已通过的 Windows Tauri host 提取共享层，添加 macOS App、系统菜单、打包 Node/MCP、恢复验证、`.app`/`.dmg` 和 GitHub Actions。
5. 每次多端变更更新[覆盖矩阵](coverage.json)、相应平台任务、此进度和[接手摘要](../HANDOFF.md)。未构建、未测试或未人工验收的平台保留为 `partial`/`planned`。

所有分享的资料都使用 `examples/` 虚构内容。iOS 本地数据库、API Key、用户导出的 `.sager.json`、Android 签名材料、Apple 证书和本机路径不能提交。扫描器只报告路径和规则、不输出秘密；若已公开的凭证泄漏，先撤销再处理 Git 历史。
