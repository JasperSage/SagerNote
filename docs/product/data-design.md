# Canvas v2 数据设计

画板、列表、编辑器和 MCP 共享卡片 ID。独立网页使用 IndexedDB。本机网页和 MCP 可共用 SQLite。

资料库为每个文件夹、画板、文档和原件分配稳定的资料 ID，`parent` 定义归档路径，`tags` 用于交叉检索。画板数据保持 Canvas v2。文档以主 Markdown 卡作为阅读入口，文件以主附件卡作为原件入口。引用的完整身份是资料 ID 加 `card_id@rev`。

| 数据 | 保存内容 |
| --- | --- |
| Cards | 卡片 ID、内容版本、正文原文、类型和字段。文字卡片的正文允许 Markdown。 |
| Assets 与 Refs | 原文件和引用。引用带卡片的 ID 与内容版本，录音可带时间。 |
| Types | 自定义卡片的版本化字段声明、预览字段顺序与主题色。 |
| Flow | `order` 存纵向浏览顺序，`links` 存 `{from,to}`，`rev` 跟踪顺序和连线变更。 |
| Layout | 保留旧画板坐标，用于迁移和兼容已导出的画板包。 |
| Insight | 用户已采用的要点和主题。提交时核对 `basis` 和来源版本，内容或关系更新后可从当前 Canvas 重算本地视图。 |

旧画板取原来的纵向坐标作为初始顺序，已保存的来源可以成为初始连线。原有引用仍按内容版本读取。连线表示依赖，删掉一条连线时仍可从详情查看原有来源。删除并恢复卡片时，恢复还可用且能通过循环检查的连线。

`cards.body` 保留文字卡片的 Markdown 原文和缩进。编辑、MCP 和持久化继续使用同一个字符串字段，HTML 在客户端按需生成。原始 HTML 当文字显示，链接限 HTTP、HTTPS 与电子邮件，Markdown 图片显示标签，原件由附件机制管理。 [Markdown-it 渲染安全选项](https://github.com/markdown-it/markdown-it/blob/master/docs/safety.md)

```mermaid
flowchart LR
    A["卡片和来源"] --> B["Canvas v2"]
    B --> C["内容版本、原件和 FTS5"]
    B --> D["顺序、连线和关系版本"]
    D --> E["画板 · 目录 · 流程图"]
    B --> H["带来源的要点与主题"] --> I["思维导图 · PDF"]
    C --> F["MCP 查找与展开"]
    D --> G["MCP 大纲与授权排序"]
```

- `order` 始终覆盖有效卡片。前置排在后续之前。自动排序用依赖层级，层级相同的卡片保留相对次序。
- SQLite 的关系视图与快照同事务更新。仅重排或增删连线不重建全文索引。MCP 关系写入用 `flow_rev` 校验，浏览器保存用快照代数，旧写入收到冲突。
- 本机同步仍按整份快照。大量资料所需的增量同步、按视口加载和媒体处理队列留在后续开发。
- 卡片类型的 ID 和版本组合不可重定义。`sagernote.element@1` 支持导入类型及值，带目标 `{id,rev}` 可预览升级原卡。现有类型读取和语义新增继续使用同一校验。JS 渲染和平台原生渲染都基于同一契约。
- 画板导出包保留原件。AI 文件按最多 28 张卡片给摘录及引用，导入分析前校验版本和来源。更大范围由已授权 Agent 用 MCP `outline`、`find`、`open` 分页读取。

[可校验契约](../../packages/contracts/README.md) · [跨平台架构](../architecture.md) · [MCP 命令与授权](agent-protocol.md) · [SQLite FTS5](https://www.sqlite.org/fts5.html)
