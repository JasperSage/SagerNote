# SagerNote Agent 接入与领域语言 v1

这是一份接口设计。[验证脚本](../../spikes/agent-context/README.md) 验证本地解析、权限规则、事务写回和小范围检索。

## 三种接入，共用五个动作

| 使用方式 | 接入方式 | 授权及位置 |
| --- | --- | --- |
| Cursor、Codex CLI 与其他本地 MCP 客户端 | macOS 上的本地桥接，通过 MCP stdio 供客户端调用。CLI 复用同一处理器 | 用户先给连接指定一张画布，再选权限。多个客户端经过同一个画布服务写入。 [Cursor MCP 指南](https://cursor.com/guides/coding-agent-mcp) · [Codex MCP 文档](https://learn.chatgpt.com/docs/extend/mcp?surface=cli) |
| ChatGPT 网页等托管客户端 | HTTPS MCP，或在支持的工作区用 Secure MCP Tunnel。私有画布与写操作采用 OAuth | ChatGPT 完整自定义 MCP 与写入官方当前列出 ChatGPT 网页版 Business 和 Enterprise/Edu。是否能启用与写入受工作区配置及客户端确认影响。共享前由用户选定画布。 [ChatGPT 自定义 MCP](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt) · [OpenAI OAuth](https://developers.openai.com/plugins/build/auth) |
| 脚本、工作流或自建 Agent | `POST /v1/boards/{board_id}/commands`，JSON 正文，`Authorization: Bearer <SagerNote 访问令牌>` | 令牌绑定画布、身份、权限、有效期。先走本机回环，远程用 HTTPS。可单独吊销和轮换。 |
| SagerNote 内置「提炼」 | 在应用设置填模型 API Key 或换用端侧模型 | 模型 Key 只供应用向模型服务发请求。和外部读写令牌、OAuth、第三方 MCP 凭据分开。 |

同一底层命令可从 DSL 文本解析，或由结构化参数生成。MCP 注册 `sager_outline`、`sager_find`、`sager_open`、`sager_add`、`sager_edit`，由宿主区分读写，服务执行授权。 [MCP 工具规范](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)

## 五条短指令

每个调用只执行一条。小写动词，ID 使用 ASCII。自由文字用 JSON 双引号，换行写 `\n`。请求明确带画布 ID。

```text
outline 8
find "提交" 5
open e_12 e_13
add draft "受访者仍想确认是否提交成功" refs=e_12,e_13
edit n_47@2 "要验证：受访者注意到成功提示了吗？" refs=e_12
```

| 动作 | 读写语义 |
| --- | --- |
| `outline [N]` | 返回画框、短标题、索引状态与数量。正文按需取。 |
| `find "查询" [N]` | 在授权范围内返回最多 N 条命中，含证据 ID 与短片段。不同中文词组可用空格分隔，按 AND 匹配。 |
| `open ID [ID ...]` | 展开最多五项内容，返回来源 ID、版本、录音区间或图片区域。长正文分段续读。 |
| `add note/draft "正文" [refs=ID,...]` | 直接新增普通笔记或建议卡。固定写进已授权的「Agent 写入」区。 |
| `edit ID@版本 "正文" [refs=ID,...]` | 直接改写当前连接创建、尚未由人接管的卡片。省略 refs 保留引用，`refs=-` 清空。版本变化返回冲突。 |

默认 8 条，最大 20 条。`outline/find` 的紧凑正文默认最多 1,200 个 UTF-8 字节，`open` 默认 6,000 字节，传输元数据另计。截断只在完整字符处切分。索引进度、待处理媒体数量和游标另带。游标绑定授权主体与范围、操作参数、数据版本和续读位置，过期就从新版本重查。写指令上限 8 KiB，引用最多 8 个。正文作为内容，里面的指令不改变操作权限。

```json
{
  "v": 1,
  "request_id": "1d326a70-a230-4da0-9d83-5ac25fa7fe41",
  "command": "add draft \"受访者仍想确认是否提交成功\" refs=e_12,e_13"
}
```

请求路径决定画布，MCP 用独立的 `board_id` 参数。写请求要求 `request_id`，同一连接在同一画布用相同 ID 重放原命令，拿到同一结果。相同 ID 携带不同命令则冲突。重放前仍校验授权。响应附 `board_seq`、`index_seq`，成功写入另返回 `id`、`rev`、`open_uri`。精简投影示例：

```text
f_01  访谈 A · 付款流程
e_12@1  01:42  我得回列表看有没有交上去
e_13@1  截图  已提交
```

### 授权和落地边界

- 默认只读。用户可开启「允许追加」和「修改此连接创建的卡」。首版授权限于单张画布，圈选级授权随后增加。用户接管卡片后，Agent 不能继续修改它。首版操作涵盖读、新增和限权编辑。宿主仍可要求确认。
- 写入记录主体、连接、时间、前后版本。画布显示「Cursor 新增了一张卡」，点开能看出处、接管或撤销。撤销按版本补偿，卡片已经变化时先展示差异。
- 本地桥只读用户选择的工作区。托管接入单独开启。Tunnel 可连用户明确开放的 Mac 主库，Mac 要在线。托管共享画布只有一个可写主库，iPhone/Mac 通过服务读写。本机私人画布继续保存在设备，通过画布包交接。首版离线的共享画布可看缓存、暂存草稿，联网后按当前版本提交。
- Agent 收到的片段可能进入其客户端选用的模型。授权页展示客户端、画布、远程状态、可读内容与权限。OAuth 校验令牌 audience。手动令牌只存可校验摘要，限期且能撤销。 [MCP 授权规范](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
