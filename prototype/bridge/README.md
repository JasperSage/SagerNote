# SagerNote 本机 MCP

在仓库根目录运行下面的命令（Node.js 24 或更新版本）。打开输出的回环地址，从「画板菜单 → 设置 → 连接 Agent」选择访问范围和权限，再复制配置。网页和客户端共用同一个 SQLite 库。 [Canvas DSL](../../docs/product/agent-protocol.md) · [SagerNote Skill](../../.agents/skills/sagernote/SKILL.md)

```sh
node prototype/bridge/bridge.cjs serve
```

默认数据库是用户目录的 `.sagernote/canvas.sqlite`。选用 `--db <绝对路径>` 和 `--port <端口>` 可指定文件和端口。`serve --db <新文件> --import <JSON 文件>` 可以从完整资料库备份创建新库，或把旧画板包导入新库中的「我的画板」。网页上的恢复会建立副本。 [备份与恢复](../../docs/product/library.md)

## 权限

- `--board ID` 授权单份资料。`--folder ID` 授权该文件夹及仍在其下的资料，`--library` 授权整个库。回收站中的资料退出所有读取范围。
- `--client` 关联客户端身份。`read/add/edit` 决定读取、添加或编辑该客户端自己写的卡片。`--arrange` 授权连线和排序，`--assets` 授权分页读取原件，`--manage` 授权新建和整理目录。管理目录还需要文件夹或全库授权，以及 `add` 或 `edit`。调低权限后，用新配置重启客户端连接。
- 网页只监听本机回环。MCP 从 stdin/stdout 通信。 [MCP stdio 规范](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)
- 处理圈选修改请求需要 `edit`。在画板圈选后点「交给 Agent」，写明要求并发送，再把生成的指令发给已连接的 Agent。Agent 通过 `sager_selection` 直接修改原卡，`--arrange` 也适用于此请求的连线和顺序。请求可以取消，24 小时后过期。

## 本地存储

浏览器写入基于库代数提交，MCP 写入在数据库事务里复核版本、权限与重试凭证。最近三份恢复点与资料库在同一 SQLite 文件。请把导出的 JSON 文件放到独立位置。直接复制正在使用的数据库文件时，数据库和它的 WAL 一起构成持久状态，优先使用网页导出。 [SQLite WAL](https://www.sqlite.org/wal.html)

## 验收

```sh
node prototype/bridge/verify.cjs
node prototype/bridge/verify.cjs --browser
```

第二条使用 Playwright 从网页复制配置启动独立的 MCP 进程，验证写卡和整理连线的往返。可使用 `PLAYWRIGHT_MODULE` 与 `CHROME_EXECUTABLE`。
