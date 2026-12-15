## 最新续接（2026-12-13 · PR #1 head #c08cd92 · iOS 修复已推送，五端复测进行中）

PR #1 最新代码提交 [#c08cd92](https://github.com/JasperSage/SagerNote/commit/c08cd92f50d2606ef9de5698571c7d3a5bf5e2b1)。本次只调整 iOS 新建画板/文件夹流程与 UI 自动化；共享 JSON Schema、MCP 权限、加密存储格式和附件协议均未修改。

- 根因证据：前一实际 iOS run [#49119597854](https://github.com/JasperSage/SagerNote/actions/runs/49119597854) 的模拟器构建、38/38 单元测试通过，UI 0/6、9 项失败。两条场景用普通 tap 后没打开系统 Menu；其余输入流程在键盘出现后仍把内联“创建”留在无障碍树，后续导航/快照超时。原始诊断包 ID 16680448389，SHA-256 `96a67ec8d916fe67c2a222fd01dc51f2d8181c8e3b3ff0aa6dbdf128b137f0da`，已留在本机归档。
- 修复：键盘态时条件移除内联按钮；触摸、焦点及系统键盘通知协同判断输入态；关闭焦点后再提交，保存后下一轮再打开画板；菜单用例改用其它通过场景的中心坐标点按。
- 最新 CI：Repository Quality [#49127427495](https://github.com/JasperSage/SagerNote/actions/runs/49127427495) 已通过；Android [#49127427500](https://github.com/JasperSage/SagerNote/actions/runs/49127427500) 28/28、Windows [#49127427535](https://github.com/JasperSage/SagerNote/actions/runs/49127427535)、macOS [#49127427484](https://github.com/JasperSage/SagerNote/actions/runs/49127427484) 均已通过；iOS [#49127427502](https://github.com/JasperSage/SagerNote/actions/runs/49127427502) 的模拟器构建通过、正在运行 XCTest。Windows/macOS T06 基准均已归档。原用户报告 run [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 在任何步骤前取消，不作为测试证据。
- 本机通过敏感数据扫描、12×5 平台覆盖校验、Python/JS 数据契约、UTF-8 与 whitespace 检查。覆盖格无变更：T04/T05 仍为 `in_progress`，iOS/macOS 仍为 `partial`。CI 结束前不要把任何平台标成已完成。

下一步：先读取 iOS #49127427502 的完整失败/通过产物。如果仍失败，按 XCTest 的单条时间线与 accessibility attachment 定位，修一个明确根因后再跑完整 UI 六场景；若通过，再按本手册的真机、读屏、低存储、强杀与升级恢复步骤验收。工作树在 Windows 上没有 Xcode，不能以本地静态检查替代模拟器验收。

# Windows 桌面进度

最后更新：2026-12-08

## 2026-12-10 · T06 本机 MCP 附件分页

- Windows 本地桥接现在缓存最多 8 个经 SHA-256 校验的只读文件句柄，2 分钟闲置后释放；分页只读目标 24 KiB，用户范围、原件授权、卡 rev 与路径身份逐页复核。数据文件、附件格式与 MCP 分页协议没有变更。`SAGER_ASSET_CACHE=0` 保留逐页全哈希的回退实现。
- Node 22 Windows 本机通过完整桥接验证、30 次冷/热采样和 2/8 个独立进程并发；冷每次总读 16 MiB（含启动校验），热每次 8 MiB。Node 24 Windows/macOS CI 基准已加入但尚未返回；当前只记录为本机验证，不提升平台覆盖状态。
- 详细边界、原始报告和下一步见[平台迁移 T06 记录](../platform-migration/t06-asset-pages-2026-12-10.md)。

## 活动步骤

### WIN-01 · 原生窗口与本机桥接

状态：已完成首轮验收。

当前基线：

- 可复用的 Web 画板和资料库：`apps/web`，打包到 `prototype/iphone/index.html`。
- 可复用的 Node HTTP/MCP/SQLite 服务：`prototype/bridge`；HTTP 写入后 Web 每 1.6 秒检查版本。
- Canvas 规则和 MCP/HTTP 共用资料库：`packages/canvas`、`prototype/bridge/store.cjs`。
- 开发机：Rust 1.93、Node 22.22.1 可通过绝对路径运行；系统默认 Node 16；已发现 VS 2017 Build Tools。`tauri dev` 已在本机编译并实际打开原生窗口。Node 24.23.0 官方压缩包已校验 SHA-256，NSIS 3.13 安装包已在本机 Release 构建并安装到隔离目录。
- `npm run dev` 使用 `apps/windows/.cache/development.sqlite`，日志在同目录；直接运行调试构建时也会回退到独立的 `.sagernote-development` 目录。Release 忽略所有调试路径变量，只使用随包 Runtime 与 `%USERPROFILE%\\.sagernote\\canvas.sqlite`。
- Tauri v2 sidecar 支持将 Node 等运行时与应用资源一起打包；本工程通过 Rust 进程管理避免把任意 shell 权限暴露给页面。

本步验收：本机窗口显示现有画板，桌面样式与原生菜单可用；Node bridge 只监听回环临时端口，服务地址经校验后才加载页面；开发库与个人资料库隔离。应用关闭后桥接子进程退出。Release 环境变量不可替换 Node 或 Bridge。

## 待办顺序

`WIN-01` → `WIN-02` → `WIN-03` → `WIN-04` → `WIN-05` → `WIN-06`。`WIN-01` 至 `WIN-03` 已通过本机隔离验收；`WIN-05` 的关闭重开、恢复点、备份导入和损坏库诊断也已通过桌面专用集成检查。`WIN-06` 已由 GitHub Actions 完成构建、MCP 检查、SHA-256 和预览发布。`WIN-04` 已新增通用弹层视口居中、桌面 Markdown 并排预览、手机编辑/预览切换、图标格式栏与快捷键；本地 Chromium/WebKit 和桌面布局回归均通过。仍待实际原生窗口尺寸与系统级 125% DPI 人工复核。独立 MCP 进程写入安装版使用的隔离 SQLite 后，打开中的画板无需重启即可显示新卡片。

## 实际命令与结果

2026-12-07，本机 Windows：

| 命令 / 检查 | 结果 |
|---|---|
| `python apps/web/pack.py --check` | 通过，打包页面与 Web 源码一致 |
| `node packages/contracts/verify.cjs`（Node 22.22.1） | 通过，卡片、选区补丁、上下文压缩、层级和迁移契约 |
| `node prototype/bridge/verify.cjs`（Node 22.22.1） | 通过，MCP 范围、目录管理、原件分页、并发冲突与事务写入 |
| `apps/windows` 的 `npm ci`（npm 10.9.4） | 通过，lockfile 已更新为 v3，并锁定 npmjs.org 包地址 |
| `apps/windows` 的 `npm ci`（Node 24.23.0 / npm 11.21.3） | 通过，干净安装桌面依赖 |
| `npm run test:e2e`（Chromium） | 通过；笔记、附件、手势、Agent 写回、多视图 PDF、扩展元素、备份恢复、MCP 实际往返等流程通过 |
| `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` | 通过 |
| `npm run check` / `cargo test --manifest-path src-tauri/Cargo.toml` | 通过；Rust 当前没有独立单元用例，核心数据与 MCP 回归由现有 Node/Chromium 套件覆盖 |
| `node apps/windows/scripts/run-tauri.mjs dev` | 成功编译并启动 `SagerNote` 原生窗口；目视确认桌面画板、搜索和响应式布局；开发资料位于隔离库 |
| `npm run build`（Node 24.23.0，NSIS 3.13） | 通过，Release 安装包包含随包 Node 运行时、许可、Web UI、bridge 和 Canvas 模块 |
| 安装版启动（隔离的 `USERPROFILE`） | 通过，安装到临时目录后可启动；无效调试路径不能覆盖 Release 资源或数据库路径 |
| `npm run test:bundle`（针对已安装资源） | 通过，随包 Node 24.23.0 启动 stdio MCP；只读授权无写工具，编辑授权完成新增、编辑，并从同一临时库读回 |
| 安装版 UI + 独立 stdio MCP | 通过，按应用生成的 Node/bridge/database 配置从另一个进程新增卡片；同一安装窗口刷新到 6 张卡片并显示「查看更新」，无需重启 |
| `npm run test:desktop-layout`（Node 24.23.0 / Playwright Chromium） | 通过；实际 `SAGER_DESKTOP=1` 桥接页面在 1000×700、1366×768、1920×1080、125% device scale 下检查宽度与卡片；验证减少动态效果、Ctrl+K 快捷键和搜索按钮 |
| 2026-12-07 Markdown 编辑器与弹层回归（Node 24.23.0） | 通过；Chromium/WebKit 笔记格式、预览切换和安全渲染回归；Playwright 验证手机弹层居中，桌面 1000×700、1366×768、1920×1080 居中、分栏 Markdown 即时预览和格式选区；另通过桌面存储及随包 MCP 检查 |
| `npm run test:desktop-storage`（Node 24.23.0 / 隔离 SQLite） | 通过；保存后关闭重开、读取前一代恢复点、导入完整 `.sager.json` 到新数据库，并确认损坏数据库启动失败且日志包含诊断 |
| `.github/workflows/windows.yml` YAML 语法 | 通过 |

首次 Windows GitHub Actions (#1) 的契约、浏览器/MCP E2E 和桌面布局步骤通过；Tauri 检查暴露干净 Runner 尚未创建 `resources` 目录。工作流已在 Rust 检查前生成资源，并明确 Rust 子项目/缓存路径。第二次运行成功：[`Windows run #2`](https://github.com/JasperSage/SagerNote/actions/runs/47799933652) 的共享契约、浏览器/MCP E2E、桌面布局、Tauri 检查、安装包构建、随包 MCP 验收和发布步骤全部通过，生成 [Windows 0.1.2 预览版](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.2-r1)。安装程序 `SagerNote_0.1.2_x64-setup.exe` 的 SHA-256 为 `7fe13ea7afbe1dbe2abd43b96b5581029a5cdd2973127e5b7eedf48360a38676`，Release 同时附带 `.sha256` 文件。此次新加的关闭重开集成测试会由下一次主干工作流正式纳入。

仍未验收：安装版原生窗口在 1000×700、1366×768、1920×1080 的实际桌面尺寸检查，以及 Windows 显示设置中的系统级 125% DPI 人工复核（当前自动化检查真实桌面桥接页面的多种 CSS 视口，并以 `deviceScaleFactor=1.25` 验证缩放样式；原生窗口已目视检查默认尺寸）。本轮尝试重新打开 UI 自动化时，系统 测试环境无剩余空间，测试工具无法创建会话资源；未清理用户临时文件。第一轮开发窗口验证曾显示本机资料库（只读查看，没有修改笔记内容）；之后已将开发、安装和 MCP 验收全部切换到仓库 `.cache` 或系统临时目录，继续测试不得读取个人资料库。

## 2026-12-08 · Windows run #14 预览发布

- [Windows run #14](https://github.com/JasperSage/SagerNote/actions/runs/47871731947) 在 `cd6b491` 完整成功：Web 打包与共享契约、Chromium 浏览器/MCP E2E、桌面多尺寸布局、Tauri 检查、Rust 单测、NSIS 安装包、SQLite 关闭重开/恢复及随包 Node/MCP 权限和写回检查均通过。
- 已发布 [windows-preview-v0.1.14-r1](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.14-r1)，安装包 `SagerNote_0.1.14_x64-setup.exe` SHA-256：`884d3a7a564b127c2ff5c4784180711036d9ab4a9f1078a69b8526f78dbfb768`。这是未签名预览，不代表真实用户 Windows 环境与系统级 DPI 人工验收完成。
- 当前 `main` 后续只增加了 Android 单测访问器修复；本轮未修改 Windows 代码。仍按 WIN-04 待办实际原生窗口尺寸和系统 125% DPI 人工检查。
- 文档交接提交 [`a8375b3`](https://github.com/JasperSage/SagerNote/commit/a8375b3634878b0981486e2ec19c65d60d73d90f) 未改变 Windows 代码，但触发了 [run #15](https://github.com/JasperSage/SagerNote/actions/runs/47875996455) 的完整构建与安装验收，并生成 [windows-preview-v0.1.15-r1](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.15-r1)。为避免文档更新反复发布相同应用，当前工作区的 Windows/macOS 路径过滤已移除纯文档路径；等 workflow 改动构建后，用下一次 docs-only 更新验证不会再触发安装包构建。
- path-filter commit [`0edf627`](https://github.com/JasperSage/SagerNote/commit/0edf627ba0bed8cbe383296b0b7cc013faf443cf) 的 [Windows run #16](https://github.com/JasperSage/SagerNote/actions/runs/47879760045) 全步骤成功，发布 [windows-preview-v0.1.16-r1](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.16-r1)。安装程序 `SagerNote_0.1.16_x64-setup.exe` SHA-256：`541e64336a6faf27644ac2ef1619327a2a61d3d3b778774925c4509908171847`。

## 2026-12-08 · Windows workflow 路径过滤验收

- [Windows run #17](https://github.com/JasperSage/SagerNote/actions/runs/47883131469) 对 [`84ef541`](https://github.com/JasperSage/SagerNote/commit/84ef5414bd5ccda19a82411df99ef4ef38426563) 全步骤成功，包含 Web/MCP E2E、桌面布局、Tauri/Rust、NSIS 构建、SQLite 恢复及随包 MCP 检查。
- 这次提交调整 workflow 过滤器，本身不是 Windows 应用功能更新。纯文档提交 [`23e4f31`](https://github.com/JasperSage/SagerNote/commit/23e4f317b86219e2662fa3b49a598db81be3ca08) 只触发 repository-quality [run #16](https://github.com/JasperSage/SagerNote/actions/runs/47889032976)，Windows 构建未触发。
- 当前 Windows CI 可重复构建预览安装包；签名、用户机器系统级 DPI 人工检查仍未验收，WIN-04 继续保留 DPI 检查项。

