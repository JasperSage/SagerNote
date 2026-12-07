# macOS 桌面端实施计划

macOS 使用 Tauri 2 桌面壳，复用 Web 画板和已验证的本机 Node MCP/SQLite 协议；窗口、系统菜单、快捷键、拖放和安装包按 macOS 惯例调整。这样同一份本机资料仍能被 MCP Agent 直接读写，同时避免再维护一套 Canvas/Agent 业务实现。macOS 目前没有工程或构建结果，以下均为待执行步骤。

## 目录与复用边界

计划将 Windows/macOS 共用的 Rust 桌面运行时代码提取到 `apps/desktop`，两个平台目录分别维护 `.app`/NSIS 构建配置、图标、系统菜单和平台资源。提取之前先对 `apps/windows/src-tauri` 中的进程启动、目录定位和打包资源逐段确认平台依赖；不要复制一份后让两套桥接代码漂移。

| 层 | 复用 / 平台实现 |
| --- | --- |
| 画板、Markdown、资料库、MCP 协议 | 共用 `apps/web`、`prototype/bridge`、`packages/canvas` 与同一份 JSON Schema。 |
| Tauri 窗口、最小权限、Node bridge 生命周期 | 提取为共享桌面运行时。监听仍只绑定 `127.0.0.1`，沿用一次性页面 token。 |
| 数据库 | 使用 `~/Library/Application Support/SagerNote/canvas.sqlite`；首次启动可导入 `.sager.json`，升级前后保留 SQLite 恢复点。 |
| 系统菜单与快捷键 | macOS 菜单位于系统菜单栏，遵循 `⌘` 快捷键；Windows 继续使用自身菜单与 `Ctrl` 快捷键。 |
| Node MCP runtime | 安装包包含与目标架构对应、锁定版本的 Node for macOS runtime；MCP config 指向安装目录资源和用户资料库。 |
| 签名与发布 | CI 默认生成不签名的 `.app`/`.dmg` 预览包和 SHA-256。只有配置 Apple Developer ID、Notarization 凭证后才能发布已签名版本；凭证仅存 GitHub Secrets。 |

## 执行任务

| ID | 范围 | 可验证完成条件 |
| --- | --- | --- |
| MAC-01 | 盘点 Tauri Rust host、`prepare-resources.mjs`、Node 下载脚本、路径和菜单的 Windows 依赖；记录提取差异。 | 可逐个指出 `cfg(windows)`、Windows 资源和用户目录分支；不改变 Windows 当前功能。 |
| MAC-02 | 建立共用 `apps/desktop` host；将 Windows 配置改为引用它，平台资源继续留在 `apps/windows`。 | Windows `cargo check/test`、浏览器回归和安装包重新通过，Windows 用户库路径不变。 |
| MAC-03 | 建立 macOS Tauri 配置、入口、图标、系统菜单和 `app`/`dmg` bundle。 | Apple Silicon 和 x64 runner 至少构建目标架构 `.app`；无签名时能在隔离环境做开发启动或校验 bundle 内容。 |
| MAC-04 | 打包 Node runtime、bridge、单文件 Web 页面、Schema 与三方许可。 | 干净 macOS runner 不安装 Node 也能启动；所有资源相对路径通过完整性检查。 |
| MAC-05 | 安全数据路径、退出清理、本机 MCP 配置和恢复点。 | 隔离 `HOME` 下 MCP 读/新增/编辑后，打开的窗口更新；重启、备份导入、损坏库诊断通过；日志无正文或令牌。 |
| MAC-06 | 适配系统菜单、`⌘` 快捷键、窗口尺寸、拖放、文件选择和关闭行为。 | 多分辨率/缩放下没有遮挡，VoiceOver 可达主导航和编辑器；减少动态效果时无内容入场动画。 |
| MAC-07 | 添加 `macos.yml`：共享契约、Chromium 回归、Rust 单测、桌面 bundle 与 MCP 隔离往返。 | PR 必须运行；main 成功后上传 `.dmg` 和哈希预览产物；无签名时文案明确说明。 |
| MAC-08 | 对照覆盖矩阵和设计清单复核功能差异，更新接手摘要。 | Markdown、媒体、自定义元素、思维导图、流程图、PDF、Agent 权限、恢复均有对应测试；所有未实现能力明确列为未完成。 |

## 每个任务的失败重试

1. 读取本文件、[Windows 进度](../desktop-migration/progress.md)和共享目录后，记录提交 SHA、macOS runner、Rust/Node 版本。
2. 一次只迁移一个平台边界。先跑 Windows 基线和共享 Web/MCP 测试，再改共用 desktop host。
3. 按 CI 首个失败 job 找原因；将下载、编译、资源、运行、数据访问和签名错误分开处理。
4. 临时库必须放隔离 `HOME`。不加载开发者真实 `~/Library/Application Support/SagerNote`，测试结束后只清理确认过的临时目录。
5. 修复后重跑失败步骤和 Windows 回归，再跑 macOS app、MCP 和存储重开测试。
6. 只有 macOS runner 证据、产物哈希和功能矩阵更新后才能标记通过；未配置签名时不得称作可直接安装发行版。

## 固定验证

```sh
python scripts/check_sensitive_data.py
python scripts/verify_platform_coverage.py
python apps/web/pack.py --check
node packages/contracts/verify.cjs
cd apps/desktop/src-tauri && cargo test
cd ../../..
cd apps/windows && npm run test:e2e && npm run test:desktop-storage && npm run test:bundle
# macOS workflow additionally runs xcode/tauri bundle build and MCP/storage checks.
```

当前由 [五端路线](README.md)、[覆盖矩阵](coverage.json)和 [Windows 计划](../desktop-migration/windows-implementation.md)共同维护。完成 `MAC-01` 前不要改造现有 Windows Cargo 路径。
