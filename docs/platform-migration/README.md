# SagerNote 跨端实施路线

这份文档是 Web、Android、iOS、macOS 和 Windows 的统一入口。实施状态以 [平台覆盖矩阵](coverage.json) 为准；Android 和 Windows 的分步任务仍分别在[移动端计划](../mobile-migration/android-implementation.md)与[Windows 计划](../desktop-migration/windows-implementation.md)维护。

## 当前状态

覆盖矩阵以 `bd037dbd00767bddb6fe0dbd2c09b7e9de31ed30`（2026-12-07）为核对基线；最新代码与验收进度见[跨端进度](progress.md)。

| 平台 | 当前工程 | 已验证入口 | 主要缺口 |
| --- | --- | --- | --- |
| Web | `apps/web`，零构建 HTML 原型 | 画板、目录、手势、Markdown、Agent/MCP 桥接、媒体和大纲投影；Chromium/WebKit 回归 | 持续作为行为基准；每项改动都要核对原生端差异 |
| Android | Kotlin / Jetpack Compose | 本地 Library/Canvas、备份恢复、卡片阅读编辑、模型 API 和选区写回；JVM 与模拟器 CI | 媒体原件与播放、自定义元素、思维导图/PDF、更多无障碍与大屏验收 |
| iOS | SwiftUI + XcodeGen（`apps/ios`） | 初始工程、加密恢复、关系画板、Markdown、HTTPS Agent 已提交；macOS-runner 首次构建排队 | 媒体、自定义元素、PDF/思维导图、读屏与真机验证 |
| macOS | 当前仅有 `apps/macos/README.md` 与 Tauri 共用 Host 计划 | 暂无 macOS target | 提取共享 Tauri host、窗口/键盘/拖放、打包 Node/MCP、本地数据恢复、`.app`/`.dmg` CI |
| Windows | Tauri 2 + Web UI + Node MCP + SQLite | 安装包、Agent 读写、恢复、桌面布局；CI 自动发布预览版 | 原生窗口多尺寸和系统 DPI 人工验收；持续同步共用 Web 能力 |

状态表只写入已经可从代码和测试定位的证据。Android/iOS/macOS 使用平台原生导航与系统能力；功能语义、Schema、权限和数据恢复规则保持一致，避免把 Web 的布局直接复制到手机。

## 实施顺序

1. **固定共同契约与安全门禁。** 所有端消费 `packages/contracts` 和 `examples`；先确认未知字段保留、版本冲突、附件引用与恢复规则。每个提交运行敏感数据扫描和契约验证。
2. **补齐 Android 原生闭环。** 先完成 `ANDROID-07` 到 `ANDROID-10`，覆盖 SAF 媒体、自定义元素、带来源的投影、PDF、系统手势/无障碍与低内存恢复。已存在的 API Key 路径必须保留 Keystore、选区范围、预览确认和 `rev` 校验。
3. **建立 iOS 原生工程。** 用 SwiftUI 按 iOS 习惯实现资料库、单手纵向画板、Markdown 阅读/编辑、文件导入、Keychain 凭证和本地恢复；逐项按 `IOS-01…IOS-19` 验收。iOS 无法承载桌面 stdio MCP host 时，使用应用内 HTTPS API 与系统分享的结构化请求作为替代，并明确 MCP 不在 iOS 端运行。
4. **建立 macOS 桌面闭环。** 采用 Tauri 2 共用桌面壳，复用 Canvas Schema 与本机 MCP/SQLite 写入协议；单独实现 macOS 菜单、`⌘` 快捷键、拖放、窗口空间和 `.dmg`。逐项按 [macOS 实施计划](macos-implementation.md)提取共用 Windows host 并添加 macOS CI，不复制 Windows 系统菜单的视觉样式。
5. **维护 Web 与 Windows。** Web 继续提供可立即试用的参考实现；Windows 继续复用 Web 交互并验证打包、MCP、SQLite 和恢复。修正共同业务行为时，同时检查 Web、Android、Apple、Windows 的矩阵状态与回归用例。
6. **按真实平台发布。** PR 先通过数据、Web 和平台构建/测试；主干发布只产出可验证的预览包与哈希。iOS/macOS 签名证书和商店凭证留在 GitHub Secrets，不进仓库；没有证书时只做未签名 CI 构建，不宣称可分发。

## 每个功能的执行循环

1. 从覆盖矩阵选择一个功能 ID，阅读该功能在五个平台上的状态、限制和引用文件。
2. 在 `packages/contracts` 添加或确认共享 Schema、版本冲突规则和虚构 fixture；不要在某端另建同义字段。
3. 先增加领域或界面回归，再改实现。对缺少本机 SDK 的平台，以对应 GitHub Actions 构建和测试为证据；未运行不得标为通过。
4. 在每个可用平台实现同一语义。对触控、键盘、无障碍、文件系统和后台运行采用原生交互；平台限制要提供可用替代路径并记录原因。
5. 覆盖保存、重启恢复、旧格式、Agent 越权/stale `rev`、附件缺失与取消操作。预览不应写入，失败不得破坏上一个有效快照。
6. 运行 `python scripts/check_sensitive_data.py`、`python scripts/verify_platform_coverage.py`、`python apps/web/pack.py --check`、`node packages/contracts/verify.cjs` 和目标平台测试。
7. 同步更新覆盖矩阵、相应平台任务、`progress.md` 与 [接手摘要](../HANDOFF.md)，注明 SHA、CI run、通过范围、未完成项和下一项。

```mermaid
flowchart LR
  A[选择功能 ID] --> B[核对五端矩阵与 Schema]
  B --> C[增加 fixture / 回归]
  C --> D[实现目标平台并核对其余端]
  D --> E[数据恢复与 Agent 安全验证]
  E --> F{本机和 CI 都通过？}
  F -->|否| G[保存日志、缩小复现、保持未完成]
  G --> C
  F -->|是| H[更新矩阵、进度、交接并发布预览]
```

## 自动化与隐私

`.github/workflows/repo-quality.yml` 扫描当前提交中的常见 API/访问令牌和私钥，并验证 Schema、独立 HTML 与平台矩阵。Android 和 Windows 保留各自的构建/端到端/预览发布流水线；[iOS workflow](../../.github/workflows/ios.yml) 已加入 macOS runner 构建和测试，macOS App 的共享 host、构建与发布仍待实现。

公开产物只能使用 `examples/` 中的虚构资料。个人数据库、`.sager.json` 备份、`.env`、本机设置、Keystore、Apple Provisioning Profile 与私钥均由根 `.gitignore` 排除；扫描报告只打印路径与规则类型，不打印命中内容。对已经推送的秘密，不能只删当前文件，必须撤销凭证并按安全流程清理历史。

## 入口

[覆盖矩阵](coverage.json) · [跨端进度](progress.md) · [Android 任务](../mobile-migration/android-implementation.md) · [iOS 任务](../mobile-migration/android-implementation.md#任务顺序与完成标准) · [macOS 任务](macos-implementation.md) · [Windows 任务](../desktop-migration/windows-implementation.md) · [跨端架构](../architecture.md) · [Agent 协议](../product/agent-protocol.md)
