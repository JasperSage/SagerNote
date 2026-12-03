# SagerNote 本机 MCP

需要 Node.js 24 或更新版本。运行下面命令后打开输出的本机地址，进入「设置 → 本机 MCP」，选权限并复制客户端配置。客户端启动 stdio 进程，网页与它共用同一个 SQLite 文件。 [Canvas DSL](../../docs/product/agent-protocol.md)

```sh
node prototype/bridge/bridge.cjs serve
```

默认数据库位于用户目录的 `.sagernote/canvas.sqlite`。可用 `--db <绝对路径>` 选文件，用 `--port <端口>` 选监听端口。从独立版迁移时，先在设置下载画板数据，再用 `serve --db <新文件> --import <画板包>` 导入到「我的画板」。

## 权限

- `--board A` 为访谈示例，`B` 为阅读示例，`P` 为我的画板。`--client` 标识客户端。用相同 ID 才能继续编辑之前写入且仍由该连接持有的卡片。
- `read` 可以查询，`add` 也可追加，`edit` 还可修改自己的卡。调低权限或移除客户端配置后，重启该客户端里的连接即可生效。
- 网页只监听本机回环，请求使用本次服务的会话值。MCP 从 stdin/stdout 通信。 [MCP stdio 传输](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)

## 验证

```sh
node prototype/bridge/verify.cjs
node prototype/bridge/verify.cjs --browser
```

第一条验证迁移、真实 stdio 握手、权限、版本、重试、即时 FTS 和并发冲突。第二条另用 Playwright 打开网页，从 UI 生成的配置启动 MCP，检查新增、编辑、查看出处和网页写回可在两个入口往返。可指定 `PLAYWRIGHT_MODULE` 和 `CHROME_EXECUTABLE`。
