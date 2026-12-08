# SagerNote 跨端实施路线

这份文档是 Web、Android、iOS、macOS 和 Windows 的统一入口。实施状态以 [平台覆盖矩阵](coverage.json) 为准；Android 和 Windows 的分步任务仍分别在[移动端计划](../mobile-migration/android-implementation.md)与[Windows 计划](../desktop-migration/windows-implementation.md)维护。

## 当前状态

代码基线为 [8902a09](https://github.com/JasperSage/SagerNote/commit/8902a095d59cf87d1ea01812bbc8de06d7e3025d)。前一基线 Repository Quality [run #200](https://github.com/JasperSage/SagerNote/actions/runs/48153263506)、Android [run #95](https://github.com/JasperSage/SagerNote/actions/runs/48153263537) 与 Windows [run #36](https://github.com/JasperSage/SagerNote/actions/runs/48153263493) 均通过；Android artifact [16213080308](https://github.com/JasperSage/SagerNote/actions/runs/48153263537/artifacts/16213080308)，Windows artifact [16212786303](https://github.com/JasperSage/SagerNote/actions/runs/48153263493/artifacts/16212786303)。这些是本次 Web/桌面 Markdown 正文对齐之前的结果。提交 [8902a09](https://github.com/JasperSage/SagerNote/commit/8902a095d59cf87d1ea01812bbc8de06d7e3025d) 新增自定义卡片 Markdown 正文编辑、渲染和往返 E2E；PR 最新头的 CI 仍待触发。iOS [run #55](https://github.com/JasperSage/SagerNote/actions/runs/48153263483) 与 macOS [run #30](https://github.com/JasperSage/SagerNote/actions/runs/48153263458) 的先前尝试已取消且无 runner steps；Apple 覆盖保持 partial。

| 平台 | 当前工程 | 已验证入口 | 主要缺口 |
| --- | --- | --- | --- |
| Web | `apps/web`，零构建 HTML 原型 | 画板、目录、手势、Markdown、Agent/MCP 桥接、媒体和大纲投影；Chromium/WebKit 双引擎；IndexedDB 侧车、JSON 与 `.sager.bundle` 备份恢复 | 8 MiB/附件、32 MiB/bundle、4096 项；当前启动时 hydrate 全部附件；浏览器存储不加密、可能被清理 |
| Android | Kotlin / Jetpack Compose | [run #95](https://github.com/JasperSage/SagerNote/actions/runs/48153263537) 的 JVM/data 测试、APK 与 Android 35 Compose E2E 全通过；artifact [16213080308](https://github.com/JasperSage/SagerNote/actions/runs/48153263537/artifacts/16213080308)；字段/正文编辑器有回归 | 新增正文编辑 E2E 等待当前头 CI；真机 SAF、低存储/强杀、自定义类型管理、TalkBack/大字与大屏 |
| iOS | SwiftUI + XcodeGen (`apps/ios`) | AES-GCM 本机快照/附件 sidecar；`.sager.bundle`、系统文件入口；共享类型驱动的自定义字段编辑器和 XCTest 已加入代码 | run #55 先前已取消、0 steps，最新代码尚未构建；真实 iPhone 文件提供方、媒体采集、外部 MCP、PDF/思维导图、读屏与大字验收仍缺 |
| macOS | Tauri 2 (`apps/macos`) + 共享 host (`apps/desktop`) | SQLite sidecar 与 Chromium 桌面 `.sager.bundle` 取消/恢复；Windows 的共享 host/E2E 已有通过记录 | run #30 先前已取消、0 steps；需当前头实际构建；原生 WKWebView/文件选择器、真实 Mac 手动体验、签名/公证仍缺 |
| Windows | Tauri 2 + Web UI + Node MCP + SQLite | 前一基线 [run #36](https://github.com/JasperSage/SagerNote/actions/runs/48153263493) 全部通过；当前版本加入 Web/Windows 共用的 Markdown 正文编辑回归，等待新 Actions 验收 | 当前头 CI 与 WebView2/系统文件选择器、安装包升级手工验收仍待；原生宿主覆盖仍 partial |

状态表只写入已经可从代码和测试定位的证据。Android/iOS/macOS 使用平台原生导航与系统能力；功能语义、Schema、权限和数据恢复规则保持一致，避免把 Web 的布局直接复制到手机。

`sidecar_bundle_import_export` 的 Web 已由 Chromium 与 WebKit `file://`/HTTP 回归验证；Android、iOS、macOS、Windows 均为 partial。iOS bundle 的构建和 XCTest 尚无证据；run #45 在 runner 启动前取消、0 steps，需后续重跑。Windows/macOS 现有 Chromium 桌面 bridge UI 回归覆盖资料包导出、取消、确认恢复和 sidecar 字节；平台 workflow 尚未全部结束，且原生 WebView 与系统文件选择器仍待验收。Web 资料包导入会校验 ZIP 路径、成员集合、CRC、SHA-256 与共享清单。浏览器侧车在 IndexedDB 中以 `Uint8Array` 按 SHA-256 分离存储；目前没有附件懒加载、用户文件目录访问或云同步。

`local_asset_sidecars` 单独跟踪运行时本机附件保存：Web 使用 IndexedDB 对象仓库，Android/Windows/macOS 使用应用私有文件，iOS 使用以 Keychain 密钥保护的 AES-GCM 文件；内容寻址、SHA-256 校验和快照保护规则保持一致。此能力不代表各端 `.sager.bundle` 导入导出都已完成；iOS 整个平台仍为 partial，真机和系统媒体能力没有 CI 证据。

## 实施顺序

1. **固定共同契约与安全门禁。** 所有端消费 `packages/contracts` 和 `examples`；先确认未知字段保留、版本冲突、附件引用与恢复规则。每个提交运行敏感数据扫描和契约验证。
2. **补齐 Android 原生闭环。** 先完成 `ANDROID-07` 到 `ANDROID-10`，覆盖 SAF 媒体、自定义元素、带来源的投影、PDF、系统手势/无障碍与低内存恢复。已存在的 API Key 路径必须保留 Keystore、选区范围、预览确认和 `rev` 校验。
3. **建立 iOS 原生工程。** 用 SwiftUI 按 iOS 习惯实现资料库、单手纵向画板、Markdown 阅读/编辑、文件导入、Keychain 凭证和本地恢复；逐项按 `IOS-01…IOS-19` 验收。iOS 无法承载桌面 stdio MCP host 时，使用应用内 HTTPS API 与系统分享的结构化请求作为替代，并明确 MCP 不在 iOS 端运行。
4. **建立 macOS 桌面闭环。** 采用已提取的 apps/desktop Tauri 共享 host，复用 Canvas Schema 与本机 MCP/SQLite 写入协议；单独实现 macOS 菜单、⌘ 快捷键、样式和 dmg。逐项按 macOS 实施计划完成 runner 构建、随包 Node/MCP 验收和真实 Mac 手工检查。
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

.github/workflows/repo-quality.yml 扫描当前提交中的常见 API/访问令牌和私钥，并验证 Schema、独立 HTML 与平台矩阵。Android、Windows、macOS 各有构建、测试和主干预览发布流水线；iOS workflow 在 macOS runner 构建模拟器 App 并运行测试，真机与签名发行仍待验收。

公开产物只能使用 `examples/` 中的虚构资料。个人数据库、`.sager.json` 备份、`.env`、本机设置、Keystore、Apple Provisioning Profile 与私钥均由根 `.gitignore` 排除；扫描报告只打印路径与规则类型，不打印命中内容。对已经推送的秘密，不能只删当前文件，必须撤销凭证并按安全流程清理历史。

## 入口

[覆盖矩阵](coverage.json) · [跨端进度](progress.md) · [Android 任务](../mobile-migration/android-implementation.md) · [iOS 工程说明](../../apps/ios/README.md) · [macOS 任务](macos-implementation.md) · [Windows 任务](../desktop-migration/windows-implementation.md) · [跨端架构](../architecture.md) · [Agent 协议](../product/agent-protocol.md)

