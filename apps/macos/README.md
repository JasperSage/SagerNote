# SagerNote for macOS

目前还没有可构建的 macOS app target。计划采用 Tauri 2 与 Windows 共用桌面 host，复用 Web 画板、本机 Node MCP 和 SQLite；macOS 侧维护系统菜单、`⌘` 快捷键、拖放、文件授权、窗口行为与 `.dmg` 资源。

先按 [macOS 实施计划](../../docs/platform-migration/macos-implementation.md)提取已验证的 Windows host，再添加独立的 macOS 构建和 MCP/恢复验收。当前状态见[五端覆盖矩阵](../../docs/platform-migration/coverage.json)与[跨端架构](../../docs/architecture.md)。
