# SagerNote for macOS

macOS 初始 Tauri 2 target 已加入：复用 [桌面共享 host](../desktop/src-tauri)、Web 画板、资料库、本机 Node MCP 和 SQLite。macOS 界面使用系统字体、`⌘` 快捷键，资料保存在 `~/Library/Application Support/SagerNote/canvas.sqlite`；资料目录仅当前账户可访问，数据库和启动日志使用当前账户读写权限。Windows 路径继续使用 `%USERPROFILE%\\.sagernote\\canvas.sqlite`。

## 构建与测试

需要 macOS、Xcode Command Line Tools、Rust、Node 24.23.0 和 Python 3。首次开发/检查会从共用 SVG 生成 `.icns`；Release 构建将 Node 24 运行时放进 Tauri bundle，并产出当前 runner 架构的 `.app` 和 `.dmg`。

```sh
cd apps/macos
npm ci
npm run check
npm test
npm run dev
npm run build
```

`npm run check` 与 `npm test` 会先确保图标存在。共享 Web 资源、bridge 和 Canvas 包由脚本从仓库源码复制到 Tauri 资源目录，生成产物在 `src-tauri/resources`（已忽略），不要手动维护副本。

`npm run dev` 使用 `apps/macos/.cache/development.sqlite`，不会打开个人资料库。`npm run build` 生成未签名预览包；安装版无需用户另装 Node。GitHub workflow 会对打包 MCP 执行隔离读写、SQLite 重启、恢复点、整库备份恢复和损坏库保护检查。Apple 签名、Notarization、VoiceOver/缩放和真实 Mac 手工验收仍待完成。

GitHub Actions 使用 `macos-26` runner；配置了 runner 标签不等于平台构建通过。只有 runner 实际启动并完成 `.app`、`.dmg`、随包 MCP 和恢复检查后，CI 才能作为 macOS 构建证据。真实 Mac 手工验收仍单独记录。

## Agent 与资料安全

App 与外部 Agent 通过同一份本机资料库协作；MCP server 随 App 运行时打包，数据留在本机。跨资料权限、版本冲突与备份规则沿用共享契约。安装/升级前先导出 `.sager.json`；数据库、API Key、签名凭证和本机路径不得提交。

详细步骤见 [macOS 实施计划](../../docs/platform-migration/macos-implementation.md)、[覆盖矩阵](../../docs/platform-migration/coverage.json)和[跨端架构](../../docs/architecture.md)。GitHub macOS workflow 会构建 `.app`/`.dmg` 并对随包 Node/MCP 做隔离读写；真实 Mac 手工检查完成前仍不能将覆盖状态升级为 `verified`。
