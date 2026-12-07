# SagerNote for iOS

SwiftUI 原生 MVP 已进入仓库：资料库和嵌套文件夹、纵向关系画板、卡片快速阅读与 Markdown 编辑、文件备份导入/导出、本机加密存储，以及用户配置的 OpenAI 兼容 HTTPS Agent。状态和当前验收证据以[五端覆盖矩阵](../../docs/platform-migration/coverage.json)和[跨端进度](../../docs/platform-migration/progress.md)为准；这不是完整 iOS 版。

## 构建与测试

工程由 [XcodeGen](https://github.com/yonaskolb/XcodeGen) 根据 `project.yml` 生成，不把机器生成的 `.xcodeproj` 写回仓库。需要 macOS、Xcode 16+ 和 XcodeGen：

```sh
cd apps/ios
brew install xcodegen
xcodegen generate --spec project.yml
xcodebuild -project SagerNote.xcodeproj -scheme SagerNote \
  -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build
DEVICE_ID="$(xcrun simctl list devices available | sed -nE 's/.*iPhone.*\(([0-9A-Fa-f-]{36})\).*/\1/p' | head -n 1)"
xcodebuild -project SagerNote.xcodeproj -scheme SagerNote \
  -destination "platform=iOS Simulator,id=$DEVICE_ID" CODE_SIGNING_ALLOWED=NO test
```

GitHub Actions 的 [iOS workflow](../../.github/workflows/ios.yml) 在干净 macOS runner 生成工程、构建模拟器 App，并运行领域/存储单测和创建、编辑、阅读、选区操作 UI 测试。没有 Apple 签名凭证时不生成可安装的 `.ipa`；模拟器构建通过也不代表真实 iPhone 验收完成。

## 本地数据和 Agent

- 资料库使用 `packages/contracts` 的 `sagernote.library` / Canvas v2 JSON 结构；读写未知字段时尽量原样保留。画板顺序和有向关联共用同一套 `flow` 数据。
- App Support 中的本机快照使用 AES-GCM 加密；主密钥在 `ThisDeviceOnly` Keychain，主文件之外保留三个可读恢复点。文件损坏或密钥不可用时保留原件，先导入用户选定的备份再恢复写入。
- 用户主动导出的 `.json` 备份是可移植明文文件；导入只接受完整资料库，先显示画板数量和替换说明，再由用户确认。本机当前加密快照会成为恢复点；单张画板包不会误触发整库替换。本机快照和 API Key 不加入云同步或仓库。
- API Key 只放 Keychain；地址和模型名存于本机偏好。发出请求前用户圈选卡片并确认要求；最多 28 张、上下文不超过 512 KB。AI 回复按 `sagernote.selection-edit` 和卡片 `rev` 校验，显示预览并由用户点击「套用修改」后保存。
- iOS 不运行桌面 stdio MCP Server。iPhone 上用 App 内 HTTPS Agent；外部 Agent 可通过系统文件/分享交换结构化备份。桌面本机 MCP 仍由 Windows/macOS 宿主提供。

## 当前缺口

媒体原件采集和播放、自定义元素、PDF/思维导图、读屏和大字体真机验收、后台恢复及 App Store 签名仍未完成。不要把平台矩阵中的 `partial` 提升为 `verified`，直到对应模拟器 CI 和人工设备验收均完成。
