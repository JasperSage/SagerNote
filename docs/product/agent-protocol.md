# Canvas DSL 与 MCP

本机桥接以 MCP stdio 提供读取、内容写入和调整关系三类工具。连接绑定当前画板。客户端输出的文字是内容，实际权限由连接配置决定。 [MCP 工具规范](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) · [本机接入](../../prototype/bridge/README.md)

| 工具 | 操作 |
| --- | --- |
| `sager_read` | `outline [N] [OFFSET]` 按画板顺序分页，带 `flow_rev`。`find "关键词" [N]` 搜索内容和字段。`open ID[@REV] [OFFSET]` 返回正文、来源与前置、后续卡片 ID。`type NAME@V` 读取卡片类型。 |
| `sager_write` | `add {…}` 创建卡片。`edit ID@REV {…}` 编辑本连接创建且未被用户接管的卡片。 |
| `sager_arrange` | `link FROM TO @FLOW_REV` 添加依赖。`unlink FROM TO @FLOW_REV` 移除连线。`sort @FLOW_REV` 按依赖排序。单独授权后才开放。 |

```text
outline 8
open e_12@1
link e_12 n_11 @1
sort @2
```

连线方向是 `FROM → TO`。顺序版本过期时重新读取大纲。写操作要求 `request_id`，重试沿用原 ID。内容写入使用原有的卡片版本校验。`open` 每页正文最多 2,400 UTF‑8 字节，带续读位置；大纲也可分页。

客户端可以分析标题、正文和来源后提出连线。画板的「自动排序」使用已保存的关系。已安装的自定义类型可用 `add {"kind":"custom","title":"…","type":"local.decision@1","values":{…}}` 写入。

外部 Agent 也可通过文件交换。大纲的「用 AI 分析 → 导出给 AI」提供短摘录、`basis` 和返回 Schema。把文件交给 Agent，导回分析 JSON，核对来源后采用。自定义卡片详情能导出带 `{id,rev}` 的卡片 JSON，Agent 可更新值，或提升类型版本、调整字段与预览。导入后的更新仍需用户采用。托管 ChatGPT MCP、OAuth 和内置模型接入待联调。 [JSON 契约](../../packages/contracts/README.md)

[Canvas 数据与一致性](data-design.md)
