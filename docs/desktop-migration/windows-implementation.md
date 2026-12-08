# Windows 桌面端执行计划

## 目标

让 Windows 用户像使用常规桌面应用一样打开 SagerNote；画板和资料库保留 Web 已验证的功能，Agent 能通过本机 MCP 直接读取和编辑同一份资料。数据仍由版本化 Canvas 格式表达，附件、恢复点、权限和写入校验继续使用现有实现。

## 结构

```mermaid
flowchart LR
    U[用户] --> W[Windows 桌面窗口 · Tauri]
    W --> H[本机 HTTP · 127.0.0.1 临时端口]
    H --> B[bridge.cjs · 会话令牌与来源校验]
    B --> DB[(.sagernote/canvas.sqlite)]
    A[Cursor / ChatGPT / 其他 Agent] --> M[随包 Node 24.23.0 + stdio MCP]
    M --> B2[bridge.cjs MCP 工具与范围权限]
    B2 --> DB
    H --> UI[现有 Web 画板与资料库]
    UI --> C[packages/canvas 与 contracts]
    M --> C
```

Tauri 只负责 Windows 窗口、菜单、快捷键和进程生命周期。Node 服务继续负责本机 API、MCP、SQLite/FTS5、范围授权、事务与恢复点。两条写入路径都落入同一个 SQLite；Web 每 1.6 秒检查外部更新，发现版本变化后刷新界面。桌面 app 的数据路径沿用 `%USERPROFILE%\\.sagernote\\canvas.sqlite`，兼容现有桥接和 MCP 配置。

桌面启动时只监听 `127.0.0.1` 的临时端口。页面通过一次性会话令牌访问 API；Host 和 Origin 必须匹配回环地址。MCP 继续走 stdin/stdout，不开放局域网端口。配置按资料范围和读写权限分别创建。安装版配置会引用随包 Node 运行时和 bridge 脚本，因此移动安装目录后要在 SagerNote 重新生成配置。

## 任务顺序

### WIN-01 · 原生窗口与本机桥接

范围：`apps/windows/src-tauri`、启动页、桥接启动/退出管理。

1. 打开 Tauri 加载页，显示清楚的启动中、失败和日志路径状态。
2. 启动 Node `bridge.cjs serve --port 0 --db <用户库路径>`，等待并校验回环 URL 后加载 Web 画板。
3. 应用退出时关闭 Node 子进程；启动失败时窗口保留并说明如何排查。
4. 开发模式允许 `SAGER_NODE_BINARY` 指定本机 Node，并固定使用 `apps/windows/.cache/development.sqlite` 和同目录日志；不得打开开发者个人库。安装包忽略调试路径并使用随包运行时与用户库。

验收：窗口能打开既有画板，关闭后服务进程退出；使用原桥接打开的同一数据库，旧数据和恢复点可读取。

### WIN-02 · 安装包与运行时

范围：资源准备脚本、Node 24 运行时、NSIS 包和第三方许可。

1. 资源脚本复制 bridge、完整 `packages/canvas`、打包后的 HTML、桌面样式和运行时，保留模块的相对路径。
2. 安装包包含 Node 24.23.0 的 `node.exe` 与对应许可文件，不要求用户安装 Node。
3. MCP 设置返回的 `command` 指向安装目录内的 Node，`args` 指向随包 `bridge.cjs` 和稳定数据库路径。
4. 安装/更新不得覆盖用户资料或备份；卸载说明用户数据目录的保留行为。

验收：Windows 安装包在干净 Windows 环境启动，不依赖仓库、系统 Node 或 Python；生成的 MCP 命令离开开发机仍可启动。

### WIN-03 · Agent 直接改本机资料

范围：已有连接 Agent 页面、MCP 配置生成和端到端验收。

1. 从资料库设置创建单画板、文件夹或全库授权，并可单独选择 read/add/edit、排序、原件和目录权限。
2. 用安装版配置启动 MCP 进程，读取授权资料，新增一张笔记并编辑一张卡片。
3. 确认数据库事务检查权限、资料版本和 request_id；权限不足、版本冲突、重复请求均有明确返回。
4. 确认桌面 UI 在一次轮询周期后显示 Agent 改动，不要求复制粘贴或重启应用。

验收：独立 MCP 客户端实际调用后，桌面窗口显示同一改动；未授权资料不可读写。HTTP UI 和 MCP 同时运行时 SQLite 锁定与冲突行为可解释。

### WIN-04 · 桌面交互与视觉

范围：桌面样式、系统菜单、快捷键、窗口尺寸及动效。

1. 使用现有 Prism 颜色和系统字体；桌面布局利用横向空间，手机 Web 布局不受桌面规则影响。
2. 增加全库搜索入口和快捷键；新建、资料库、画板、备份、设置和连接 Agent 能从原生菜单到达。
3. 卡片、按钮、焦点和菜单只使用短促的状态反馈；尊重 `prefers-reduced-motion`，不对内容列表做入场动画。
4. 通过真实桌面窗口检查 1000×700、1366×768、1920×1080 三种尺寸和 125% 缩放；键盘可完成导航、搜索、打开卡片、编辑、保存和连接 Agent。
5. 通用弹层在当前可视区域居中，软键盘弹出后跟随视觉视口；固定在窗口侧边的桌面「概览」检查器除外。Markdown 编辑宽屏显示原文与即时预览，手机使用「编辑 / 预览」切换；格式工具、快捷键、草稿、附件和旧版 Markdown 原文保持可用。

验收：无横向溢出或遮挡，重要操作有清楚的焦点态；动画关闭后所有内容和状态仍可理解。
Markdown 编辑与弹层的详细交互约定、开源交互参考和检查步骤见[编辑器设计](../product/markdown-editor.md)。

### WIN-05 · 数据安全与恢复

范围：启动异常、关闭清理、备份/恢复、并发和日志。

1. 检查意外退出、服务启动失败、损坏数据库、版本过新和保存失败的提示。
2. 首次运行可读取旧 `.sager.json`；完整 `.sager.bundle` 支持附件跨设备恢复，先预览再确认，默认恢复到新文件夹并允许取消。
3. 应用关闭后数据库可再次打开，最近恢复点可见；MCP 配置不含 API Key 或用户笔记正文。
4. 记录日志路径和脱敏规则；不得记录卡片正文、API Key 或 MCP 参数中的私密文本。

验收：在隔离临时资料库完成写入、关闭重开、恢复点与损坏 SQLite 诊断；桌面 UI 导出 `.sager.bundle`，取消恢复不改动原库，确认后在新文件夹恢复并校验 sidecar 原始字节（`npm run test:desktop-layout`）。原资料不被覆盖；磁盘空间不足不伪装成成功保存。

### WIN-06 · CI 与预览发布

范围：`.github/workflows/windows.yml`、哈希文件、Release 和安装说明。

1. Windows runner 固定使用 Node 24.23.0、Rust stable 和 NSIS 3.13，打包 Web 资源并构建 NSIS。
2. PR 和匹配 Windows/Web/共享包代码路径的 `main` 推送、`workflow_dispatch` 运行契约、Web、Rust 检查与安装包构建；纯文档提交只运行仓库隐私/契约检查。仅 `main` 成功构建后创建带校验和的 Windows 预览 Release。
3. 发布说明标注预览性质、支持范围、数据备份位置和 MCP 接入步骤。

验收：从干净 Windows runner 上传安装包和 SHA-256；下载后校验、安装、启动并运行 MCP 往返流程。

## 固定验收命令

```powershell
python apps/web/pack.py --check
node packages/contracts/verify.cjs
node prototype/bridge/verify.cjs
cd apps/windows
npm ci
npm run check
npm run test
npm run test:e2e
npm run test:desktop-layout
npm run test:desktop-storage
npm run build
npm run test:bundle
```

先在仓库根目录执行前三条命令，再 `cd apps/windows` 执行后续命令。`npm run test:desktop-storage` 使用随包 Node/SQLite，在隔离资料库验证进程重开、恢复点、完整备份导入和损坏库诊断；`npm run test:bundle` 验证 MCP 权限、读取、新增和编辑。Windows 安装验收还需观察运行中的桌面窗口是否在一次刷新周期内显示 MCP 写入。完整 GitHub CI 与预览发布以主干工作流结果为准。`npm run build` 要求 Node 24.23.0；浏览器回归使用 Chromium。不能把 `cargo check` 当成安装测试。
