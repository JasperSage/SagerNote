# SagerNote 本机 MCP

在仓库根目录运行下面的命令（Node.js 24 或更新版本）。打开输出的回环地址，从「设置 → 连接 AI」选择卡片权限并复制配置。网页和客户端共用同一个 SQLite 数据库。 [Canvas DSL](../../docs/product/agent-protocol.md)

```sh
node prototype/bridge/bridge.cjs serve
```

默认数据库是用户目录的 `.sagernote/canvas.sqlite`。选用 `--db <绝对路径>` 和 `--port <端口>` 可指定文件和端口。导入独立网页导出的画板时用 `serve --db <新文件> --import <画板包>`，结果在「我的画板」。

## 权限

- `--board A/B/P` 对应访谈示例、阅读示例和我的画板。`--client` 关联客户端身份。`read/add/edit` 决定能否读取、添加或编辑自己写的卡片。
- 在设置勾选「允许调整顺序和连线」会在客户端配置中加 `--arrange`。该权利可单独授权。调低权限后重启客户端连接。
- 网页只监听本机回环。MCP 从 stdin/stdout 通信。 [MCP stdio 规范](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)

## 验收

```sh
node prototype/bridge/verify.cjs
node prototype/bridge/verify.cjs --browser
```

第二条使用 Playwright 从网页复制配置启动独立的 MCP 进程，验证写卡和整理连线的往返。可使用 `PLAYWRIGHT_MODULE` 与 `CHROME_EXECUTABLE`。
