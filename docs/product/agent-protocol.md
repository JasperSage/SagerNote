# SagerNote Canvas DSL v2 与 MCP

本机桥接以 MCP stdio 提供 `sager_read` 和 `sager_write`。两项工具都接收 `command`，写工具还要 `request_id`。只读连接只收到读取工具。Cursor 等本机客户端从设置复制配置。 [本机桥接说明](../../prototype/bridge/README.md) · [MCP 工具规范](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)

```text
outline 8
find "提交" 5
open e_12@1
type sager.observation@1
add {"kind":"summary","title":"核对提交反馈","text":"受访者回到列表确认。","refs":["e_12@1","e_13@1"]}
edit n_001@1 {"text":"后续验证提示是否明显。"}
```

| 动作 | 语义 |
| --- | --- |
| `outline [N]` | 返回标题、内容序号、部分卡片和类型 ID。 |
| `find "查询" [N]` | 在授权画板内搜标题、正文和字段，返回版本化引用和短片段。 |
| `open ID[@REV] [OFFSET]` | 展开卡片、字段、出处和文本片段。每页至多 2,400 UTF‑8 字节，附 `next_offset`。 |
| `type NAMESPACE.NAME@V` | 读取类型的字段键、显示名和字段类型。 |
| `add {…}` | 新增 `note`、`summary`、`link` 或 `custom`。自定义卡提供 `type` 与 `values`，媒体字段用 `{"id":"e_12","rev":1}` 引用已有原件。 |
| `edit ID@REV {…}` | 编辑当前连接创建、还由连接持有的卡。更新 `values` 时传完整字段对象。版本变更时重新读取。 |

写指令最多 8 KiB，显式 `refs` 最多八个 `id@rev`。新操作用新的请求 ID，重试沿用旧 ID。相同 ID 和命令返回原结果。模型看到的卡片文字仍是资料。权限由本机配置决定。

## 接入范围

当前浏览器和 stdio 进程共享 SQLite，连接绑定一张画板和客户端 ID。下一阶段，ChatGPT 网页等托管客户端通过远程 MCP 和 OAuth 使用指定画板。脚本端 HTTP 令牌供授权读写，内置模型 API Key 供调用模型服务，两种凭据独立。远程接口和客户端审批待联调。

[Canvas 数据和索引](data-design.md) · [配置与限制](../../prototype/bridge/README.md)
