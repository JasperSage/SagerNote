# SagerNote for iOS

当前只有工程入口说明，还没有可构建的 iOS target。iOS 计划使用 SwiftUI 实现原生资料库、单手纵向画板、卡片阅读与 Markdown 编辑、文件导入、本地恢复、Keychain API 凭证、Agent 修改预览和来源回查。

按现有 [IOS-01…IOS-19 任务](../../docs/mobile-migration/android-implementation.md#任务顺序与完成标准)逐项实现；功能状态见[五端覆盖矩阵](../../docs/platform-migration/coverage.json)，共同验收顺序见[跨端路线](../../docs/platform-migration/README.md)。iOS 不作为 stdio MCP host；使用 HTTPS 模型 API 和系统分享作为手机可用的 Agent 入口，写回前仍校验选区、来源与 `rev`。
