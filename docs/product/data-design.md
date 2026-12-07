# Canvas v2 数据设计

画板、列表、编辑器和 MCP 共享卡片 ID。独立网页使用 IndexedDB。本机网页和 MCP 可共用 SQLite。

资料库有稳定 ID，并为每个文件夹、画板、文档和原件分配资料 ID。`parent` 定义归档路径，`tags` 用于交叉检索。画板数据保持 Canvas v2。跨资料引用包含 `library_id`、`board_id`、`target_id` 和版本。引用自身使用独立的 `xref_…` ID，使旧版客户端把未知来源显示为不可用。

| 数据 | 保存内容 |
| --- | --- |
| Cards | 卡片 ID、内容版本、正文原文、类型和字段。文字卡片的正文允许 Markdown。 |
| Assets 与 Refs | 原文件和引用。引用带卡片的 ID 与内容版本，录音可带时间。 |
| Types | 自定义卡片的版本化字段声明、预览字段顺序与主题色。 |
| Flow | `order` 存纵向浏览顺序，`links` 存 `{from,to}`，`rev` 跟踪顺序和连线变更。 |
| Layout | 保留旧画板坐标，用于迁移和兼容已导出的画板包。 |
| Insight | 用户已采用的要点和主题。提交时核对 `basis` 和来源版本，内容或关系更新后可从当前 Canvas 重算本地视图。 |

Assets 在模型中与卡片分开。旧 Canvas v2 的 `assets[id].dataUrl` 和 `.sager.json` 继续可读、可写，供小型内嵌附件和旧版本恢复。大附件使用新增的 `.sager.bundle` ZIP：根目录 `manifest.json` 是 `sagernote.bundle@1`，包含完整 `sagernote.library@1` 快照和 sidecar 索引；原件按 `assets/<lowercase-sha256>` 存储。Canvas asset 使用 `storage: "sidecar"` 并记录 `filename`、`mimeType`、`byteSize`、`sha256`，不在 JSON 内携带 Base64。规范定义见 [library-bundle.v1](../../packages/contracts/library-bundle.v1.schema.json) 和[样例包](../../examples/sagernote.bundle)。

导入必须拒绝重复或未声明的成员、路径穿越、绝对路径、加密 ZIP 与未知压缩方式。不要直接解压到资料目录；先校验 manifest 和每个 `boardId + assetId` 对应关系，再验证字节数和 SHA-256。目标实现要将原件写到应用私有暂存目录，全部校验成功后再原子切换；中断、磁盘不足或哈希失败时保留旧库。`.sager.json` 遇到 sidecar 必须给出清楚提示并停止，不能静默丢弃附件。运行时按平台剩余空间设定流量与容量上限。共享 Schema、ZIP 示例和仓库 CI 校验已落地。

Android 已实现并由 [run #47](https://github.com/JasperSage/SagerNote/actions/runs/47913437721) 验证本机持久 sidecar：旧 inline 资料库写入时先暂存并分块解码附件，限制单项 8 MiB，计算摘要并同步文件，再用 SHA-256 作为私有文件名；所有附件成功后再原子切换 JSON 索引，保留三代有效快照。启动恢复会验证摘要，缺失或损坏时尝试已知良好快照。Android `.sager.bundle` 仍是有界桥：每附件最多 8 MiB、总量 32 MiB，导入会在内存暂存并 hydrate 回 inline；UI 启动也会 hydrate sidecar 全量为 Base64。因而输入流式导入、lazy media、无引用文件回收、bundle 直写暂存和真机故障验收尚未完成。Web、iOS、macOS、Windows 的 sidecar 导入导出仍未接入。

Android 当前仍将系统文件选择器中的小附件以内嵌 Base64 保存，限制 8 MiB；`.sager.bundle` 可携带这些原件完成有界的备份往返，但恢复后仍回到内嵌格式，不能把该限制描述成已解除。播放缓存只写应用私有临时目录并在详情关闭或下一次启动时清理。

旧画板取原来的纵向坐标作为初始顺序，已有连线保持不变。新建或编辑笔记时，引用不会自动生成连线。连线表示依赖，删掉连线时仍可查看原有来源。来源版本变化时保留旧版本标识，并提供当前版本入口。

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

- `order` 始终覆盖有效卡片，前置排在后续之前。自动排序按原有阅读顺序优先处理满足依赖的卡片。连线导致顺序变化时可以撤销。
- SQLite 的关系视图与快照同事务更新。仅重排或增删连线不重建全文索引。MCP 关系写入用 `flow_rev` 校验，浏览器保存用快照代数，旧写入收到冲突。
- 本机同步仍按整份快照。大量资料所需的增量同步、按视口加载和媒体处理队列留在后续开发。
- 卡片类型的 ID 和版本组合不可重定义。`sagernote.element@1` 支持导入类型及值，带目标 `{id,rev}` 可预览升级原卡。现有类型读取和语义新增继续使用同一校验。JS 渲染和平台原生渲染都基于同一契约。
- 单画板包保留板内原件，跨资料引用需在原资料库中解析。完整备份恢复时会重映射跨资料来源。AI 文件每批最多 28 张，可分批导出，再用 `aggregate_basis` 汇总。导入时校验画板与来源版本。

[可校验契约](../../packages/contracts/README.md) · [跨平台架构](../architecture.md) · [MCP 命令与授权](agent-protocol.md) · [SQLite FTS5](https://www.sqlite.org/fts5.html)
