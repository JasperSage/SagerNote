# Windows 桌面进度

最后更新：2026-12-07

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

`WIN-01` → `WIN-02` → `WIN-03` → `WIN-04` → `WIN-05` → `WIN-06`。`WIN-01` 至 `WIN-03` 已通过本机隔离验收；当前进入 `WIN-04`：逐尺寸检查桌面布局、菜单、键盘操作和减少动态效果。独立 MCP 进程通过随包 Node 修改安装版使用的隔离 SQLite 后，打开中的桌面画板无需重启即可显示新卡片。GitHub Actions 与预览 Release 尚待推送后观察。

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
| `.github/workflows/windows.yml` YAML 语法 | 通过 |

首次 Windows GitHub Actions (#1) 的契约、浏览器/MCP E2E 和桌面布局步骤通过；Tauri 检查暴露干净 Runner 尚未创建 `resources` 目录。工作流已改为在 Rust 检查前生成资源，并明确 Rust 子项目/缓存路径，修复后的主干工作流仍待观察。

仍未验收：Windows GitHub Actions 重跑、上传安装包和主干预览 Release；安装窗口的 1000×700、1366×768、1920×1080 多尺寸和操作系统 125% 缩放人工复核（当前自动化使用桌面实际桥接页和 1.25 device scale，原生窗口已目视检查默认尺寸）。第一轮开发窗口验证曾显示本机资料库（只读查看，没有修改笔记内容）；之后已将开发、安装和 MCP 验收全部切换到仓库 `.cache` 或系统临时目录，继续测试不得读取个人资料库。
