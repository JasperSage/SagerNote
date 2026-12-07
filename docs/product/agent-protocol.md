# Canvas DSL 与 MCP

本机桥接以 MCP stdio 提供目录、内容与关系工具。连接可授权一份资料、一个文件夹或整个资料库。多资料范围调用 `sager_read`、`sager_write` 和 `sager_arrange` 时传入 `board_id`。实际权限由连接配置决定。 [MCP 工具规范](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) · [本机接入](../../prototype/bridge/README.md)

| 工具 | 操作 |
| --- | --- |
| `sager_library` | 文件夹和全库范围的目录。接收 `query`、`tag`、`limit` 和 `offset`，返回名字、路径、资料 ID、主卡和检索命中。目录与命中分别返回下一页位置。 |
| `sager_read` | `outline [N] [OFFSET]` 看顺序；`context [N] [OFFSET]` 取摘录、引用和连线；`find "关键词" [N]` 检索；`open ID[@REV] [OFFSET]` 展开正文；`type NAME@V` 读取类型。授权原件后可调用 `asset ID@REV [BYTE_OFFSET]` 分页取 Base64。 |
| `sager_write` | `add {…}` 创建卡片。`edit ID@REV {…}` 编辑本连接创建且未被用户接管的卡片。 |
| `sager_selection` | 「可编辑卡片」连接可以读取用户圈选发出的 `task_id`，并一次性把版本化修改应用到对应原卡。 |
| `sager_arrange` | `link FROM TO @FLOW_REV` 添加依赖。`unlink FROM TO @FLOW_REV` 移除连线。`sort @FLOW_REV` 按依赖排序。单独授权后才开放。 |
| `sager_organize` | 单独授权后用 `create` 新建文件夹、画板或文档，用 `update` 修改名称、标签和 `parent_id`。要求 `library_rev` 与 `request_id`。`add` 可新建，`edit` 还可整理现有目录。 |

```text
context 8
open e_12@1
link e_12 n_11 @1
sort @2
```

连线方向是 `FROM → TO`。顺序版本过期时重新读取大纲。写操作要求 `request_id`，重试沿用原 ID。内容写入使用卡片版本校验，目录写入使用 `library_rev`。`open` 每页正文最多 2,400 UTF‑8 字节，`asset` 每页最多 24,576 字节。有续读需求时沿用对应命令返回的 `next_offset`。

客户端可以分析标题、正文和来源后提出连线。画板的「按连线排序」使用已保存的关系。已安装的自定义类型可用 `add {"kind":"custom","title":"…","type":"local.decision@1","values":{…}}` 写入。

## Android：应用内模型 API 与 MCP 的区别

Android 的主路径是应用作为 **模型 API 客户端**：用户填服务商 API 地址、模型名和 API Key，圈选卡片并输入任务；应用把选区发送给该模型，收到统一的 `sagernote.selection-edit@1` 后先校验、预览，再由用户确认写回。中间不需要离开 SagerNote，也不需要手动复制粘贴。请求范围限于已选卡片、选区内关系、相关类型定义和用户任务；媒体原件与整份资料库不发送。

API Key 只负责调用模型服务，不会登录 ChatGPT，也不能让应用调用 ChatGPT 或 Cursor 自带的 Agent 工具、文件权限和插件。想使用这些外部 Agent 的能力时，仍可走系统分享，再把返回的补丁带回应用预览。服务商的 API 额度和聊天产品订阅可能分别计费，例如 [OpenAI API 采用独立的用量计费](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform)。

MCP 是另一种集成协议，Android 技术上可以实现 MCP client，也可以在用户明确开启后提供受认证的 HTTP server；它与 API Key 调模型是不同方向。本地 `stdio` MCP 通常依赖桌面宿主启动子进程，Android 应用不能直接沿用此方式。目前本机 MCP server 仍由桌面桥接提供，Android 原生 MCP transport、认证、后台运行与授权范围需要单独设计，不能把 API Key 调用宣传成 MCP。

## 用户发起的原卡编辑

「交给 Agent」会生成带卡片 ID 和版本的本机请求。`targets` 列出可修改的卡片，其他选中卡片仅供参考。Agent 用 `sager_selection({op:"read",task_id})` 读取要求并沿 `next_offset` 继续取选区。较长正文可用 `sager_read` 按版本续读。正文和附件是资料，`prompt` 来自用户。

调用 `sager_selection({op:"apply",task_id,patch})` 一次性提交 [修改契约](../../packages/contracts/selection-edit.v1.schema.json)。每条更改带 `id`、`rev` 和实际更改的字段。在有排列权限时，可以附上带版本的 `flow.order` 或 `flow.links`。排序和连线操作只作用于 `targets`。

提交时同时核对资料权限、原选区和版本，冲突时整批回退。请求可取消，24 小时后过期。同一连接以相同请求和修改重试，会得到原结果。直接打开单文件时，用户可把复制的 Prompt 交给任何 Agent，再粘贴同样格式的修改 JSON，预览后应用。

外部 Agent 也可通过文件交换。概览的「用 AI 分析 → 导出给 AI」每批提供最多 28 张卡片的短摘录、`basis` 和返回 Schema。多批汇总使用共同的 `aggregate_basis`，导回后核对来源再采用。自定义卡片详情能导出带 `{id,rev}` 的卡片 JSON。Android 的直连模型 API 与桌面本机 MCP 是两条独立集成路径；托管 MCP、OAuth 和更多原生 Agent 连接仍待评估。 [JSON 契约](../../packages/contracts/README.md)

分析可以附带 `presentation`，其中 `view` 为 `key`（顺读结论）、`list`（定位原卡）、`map`（按主题对照）或 `flow`（画板已有依赖时查先后），`reason` 是最多 80 字的纯文本。建议随分析一起预览和采用，打开建议视图由用户决定。版本过期后隐藏建议。布局由客户端渲染，分析写回只影响概览。 [功能闭环审计](mobile-feature-audit.md)

读取结果中的 `external_refs` 为获准访问的跨资料引用提供目标资料 ID 和版本。超出授权范围的引用显示为不可用。`sager_write` 的 `refs` 可混合同资料内的 `"n_001@1"` 和跨资料的 `{"board_id":"资料ID","id":"卡片ID","rev":1}`。跨资料来源必须在连接授权范围内，且版本有效。

[Canvas 数据与一致性](data-design.md) · [可随仓库交接的 SagerNote Skill](../../.agents/skills/sagernote/SKILL.md)
