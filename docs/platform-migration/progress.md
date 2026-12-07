# 跨端迁移进度

最后更新：2026-12-07

## 活动目标

持续补齐 Web、Android、iOS、macOS 和 Windows，并维持共享 Schema、Agent 权限、安全本地存储、测试与预览发布的一致闭环。逐项状态见[覆盖矩阵](coverage.json)，任务入口见[统一路线](README.md)。

## 基线与当前切片

- 本轮开始基线：`d8b63ba3690d8579cd43280decb7d0ae67fc0de0`，Windows Tauri + Node MCP 与 Android Compose MVP 已在主线；`apps/ios` 和 `apps/macos` 还只有 README，没有可构建 App。
- 本地代码切片：Android Compose Markdown 编辑器改为保留选区的格式工具和独立预览；补 heading/bold/italic/list/task/quote/link/code 操作、行内样式与代码块呈现，以及选区/预览单测和模拟器 E2E。
- 工程切片：补五端覆盖矩阵验证、当前工作区敏感数据扫描、根级 `.gitignore` 和 `repo-quality.yml`；新增 macOS 共用 Tauri host 与 MCP/恢复逐步迁移计划。
- 本切片在完成 Android GitHub CI 之前为「待验证」。当前 Windows 开发机没有 Java/Android SDK、Swift 或 Xcode；Android 编译和设备测试必须以对应 GitHub Actions run 结果为证据。此环境此前也无法运行实际 iOS/macOS 工程。

## 已完成的本地检查

| 检查 | 结果 |
| --- | --- |
| `python apps/web/pack.py --check` | 通过；上一已提交 Web 构建产物与源码一致。 |
| `node packages/contracts/verify.cjs` | 通过；共享卡片、选区、上下文、层级和迁移契约。 |
| `python scripts/check_sensitive_data.py` | 通过；当前仓库工作区未发现扫描器支持的常见 Token/私钥格式，命中内容不会打印。 |
| `python scripts/verify_platform_coverage.py` | 通过；8 项能力 × 5 个平台，每项都有状态与存在的证据路径。 |
| Android Compose/JVM 测试 | 本机无法运行：没有 Java/Android SDK；等待 Android workflow 检查本次 Kotlin 变化。 |

仓库级扫描只识别常见凭证格式，并检查当前检出文件；它不证明 Git 历史从未含有秘密。若发现已推送的凭证，必须先撤销/轮换，再按安全流程清理历史。测试与截图只使用仓库里的虚构样例，不加入用户个人资料、API Key、数据库或签名文件。

## 未完成顺序

1. 推送 Android Markdown Composer 与仓库隐私 CI；读取失败 job 的首个错误，修复后重新跑 JVM/Compose/Web/契约检查。
2. 按 Android 计划完成 `ANDROID-07…ANDROID-10`：媒体与 SAF、自定义元素、思维导图/PDF、系统手势/无障碍和发布安全。
3. 建立 iOS SwiftUI target、Keychain、本机恢复、HTTPS Agent 与设备测试；按 `IOS-01…IOS-19` 记录每项证据。
4. 依 [macOS 计划](macos-implementation.md)拆出共享桌面 host，补 macOS Node MCP、`.app`/`.dmg` 构建与系统交互。
5. 每项功能完成后核对五端矩阵；能实现的平台同步，暂不可支持的能力要给替代交互并记录原因。

不要把目前只有 README 的 iOS/macOS 标成已实现。安装包签名、实际 Apple 设备、无障碍和跨平台恢复均必须保留人工验收记录。
