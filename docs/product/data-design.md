# SagerNote Canvas v2 数据设计

画板是内容主记录。画板、列表、卡片详情、文字精修和 Agent 共用卡片 ID。独立 Web 存在 IndexedDB。本机桥接使用 SQLite。导出的画板包可初始化一份新的本机数据库。

| 记录 | 设计 |
| --- | --- |
| Canvas 与 Node | 画板管理卡片，卡片带 `id/rev/kind/title/body`。自定义卡另带 `type/values`。 |
| Layout | `x/y/width` 按卡片 ID 单独保存。拖动位置时版本和检索序号不变。 |
| Asset | 按 ID 保存文件名及原始内容。浏览器原型保存在当前地址对应的本地存储。MCP 只投影可检索信息和引用。 |
| Type | `id@version` 锁定字段定义。支持 `text/number/flag/url/media`。添加新版本可以继续使用旧实例。字段值中引用原件时保存版本。 |
| Ref | `{id, rev}` 指向同一张画板上的确切版本。录音可带时间锚点。出处变化时显示状态。 |

载入旧版时，把平铺的坐标和文件迁到 `layout`、`assets`，保留已有 ID、版本和出处。类型定义只描述数据和字段，SagerNote 负责渲染和表单。文件的播放由浏览器解码，原文件支持下载。

```mermaid
flowchart LR
    UI["画板／列表／精修"] --> S["Canvas v2"]
    MCP["本机 MCP"] --> T["授权、幂等与版本校验"]
    T --> S
    S --> L["位置"]
    S --> N["卡片、类型和出处"]
    S --> M["原件"]
    N --> I["SQLite 投影与 FTS5"]
    I --> T
```

- 本机桥接把变动的文本投影、索引和写入回执放在同一事务。文本涉及标题、正文和字段。中文采用双字词。提要与检索只发短片段，展开长卡按字符位置续读。 [SQLite FTS5](https://www.sqlite.org/fts5.html)
- 浏览器快照提交携带代数。旧代数收到 409，内存改动可导出。Agent 写入校验内容版本。两种冲突路径都已覆盖。
- 当前浏览器同步用整份快照，MCP 查询走分开的索引行。更大画板适合将节点、原件和历史分表，用变更序号同步，按视野加载。转写、OCR 和缩略图应在带原件版本的任务队列生成。

[本机桥接](../../prototype/bridge/README.md) · [早期证据与索引实验](../../spikes/agent-context/README.md)
