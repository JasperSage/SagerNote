# SagerNote for iOS

SwiftUI 原生 MVP 已进入仓库：资料库和嵌套文件夹、纵向关系画板、卡片快速阅读与 Markdown 编辑、文件备份导入/导出、本机加密存储，以及用户配置的 OpenAI 兼容 HTTPS Agent。状态和当前验收证据以[五端覆盖矩阵](../../docs/platform-migration/coverage.json)和[跨端进度](../../docs/platform-migration/progress.md)为准；这不是完整 iOS 版。

## 构建与测试

工程由 [XcodeGen](https://github.com/yonaskolb/XcodeGen) 根据 `project.yml` 生成，不把机器生成的 `.xcodeproj` 写回仓库。需要 macOS、Xcode 16+ 和 XcodeGen：

```sh
cd apps/ios
brew install xcodegen
xcodegen generate --spec project.yml
xcodebuild -project SagerNote.xcodeproj -scheme SagerNote \
  -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=YES CODE_SIGN_IDENTITY=- build
DEVICE_ID="$(xcrun simctl list devices available | sed -nE 's/.*iPhone.*\(([0-9A-Fa-f-]{36})\).*/\1/p' | head -n 1)"
xcodebuild -project SagerNote.xcodeproj -scheme SagerNote \
  -destination "platform=iOS Simulator,id=$DEVICE_ID" CODE_SIGNING_ALLOWED=YES CODE_SIGN_IDENTITY=- test
```

GitHub Actions 的 [iOS workflow](../../.github/workflows/ios.yml) 对模拟器构建使用 ad-hoc 签名，让 Keychain entitlement 在测试中真实可用；不需要或保存 Apple Distribution 证书，也不生成可分发的 `.ipa`。工作流生成工程、构建模拟器 App，并运行领域/存储单测与创建、编辑、阅读、选区操作 UI 测试。模拟器通过不代表真实 iPhone 验收完成。

## 本地数据和 Agent

- 资料库使用 `packages/contracts` 的 `sagernote.library` / Canvas v2 JSON 结构；读写未知字段时尽量原样保留。画板顺序和有向关联共用同一套 `flow` 数据。
- 图片和媒体原件使用 SHA-256 内容寻址 sidecar 单独保存；快照和附件都用 AES-GCM 加密，解密密钥仅存 `ThisDeviceOnly` Keychain。写入先进入暂存区并校验，再原子切换索引；恢复点引用的附件不会被回收，旧 inline 附件会在安全保存时迁移。
- App Support 中的本机快照使用 AES-GCM 加密；主文件之外保留三个恢复点。文件损坏或密钥不可用时保留原件，先导入用户选定的备份再恢复写入。
- 用户可导出可移植的 `.sager.bundle`（推荐，含 ZIP 清单和 SHA-256 校验的附件原件）或 `.json` 兼容备份；导入先验证版本、路径、大小、MIME 与附件摘要，再显示画板数量和替换说明，由用户确认后恢复。本机当前加密快照会成为恢复点；取消预览不写入资料库。两种导出文件均为用户可见的明文便携备份。本机快照和 API Key 不加入云同步或仓库。
- 新建卡片编辑器打开时不自动唤起键盘；用户点标题或正文后再输入，保持画板优先。保存始终放在顶栏；键盘弹出时编辑区从可视区顶部排布，切换到预览会收起键盘。
- API Key 只放 Keychain；地址和模型名存于本机偏好。发出请求前用户圈选卡片并确认要求；最多 28 张、上下文不超过 512 KB。AI 回复按 `sagernote.selection-edit` 和卡片 `rev` 校验，显示预览并由用户点击「套用修改」后保存。
- iOS 不运行桌面 stdio MCP Server。iPhone 上用 App 内 HTTPS Agent；外部 Agent 可通过系统文件/分享交换结构化备份。桌面本机 MCP 仍由 Windows/macOS 宿主提供。

## 当前缺口

自定义元素字段编辑器、Markdown 正文和冲突/未知字段保护测试已加入 SwiftUI 与领域层。上一轮 iOS [run #55](https://github.com/JasperSage/SagerNote/actions/runs/48153263483) 在 runner 启动前取消，没有构建证据；本次代码头的 iOS workflow 仍待实际执行。媒体原件采集和播放、类型管理、PDF/思维导图、读屏和大字体真机验收、后台恢复及 App Store 签名仍未完成。平台矩阵保持 `partial`，直到模拟器 CI 与人工设备验收都有记录。

