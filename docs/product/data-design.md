# Canvas v2 数据设计

Web 独立资料库使用 IndexedDB v2 的 `boards` 和 `assets` object store。画板快照只保留 `storage: "sidecar"`、文件名、MIME、字节数和 SHA-256；附件字节以 `Uint8Array` 按摘要存入 `assets`，加载时还原为运行时 Blob。使用字节数组而不是 IndexedDB Blob 值，是为了兼容 Windows WebKit 的 `file://` 来源。当前快照、恢复点、附件写入和安全回收在同一事务中提交；遇到无法识别或损坏的恢复点时跳过回收，避免删除仍可能需要的附件。旧 inline 附件在下次保存时迁移；JSON 备份重新生成 inline 数据，`.sager.bundle` 使用共享侧车格式。

Web 的限制是单附件 8 MiB、bundle 附件合计 32 MiB、manifest 4 MiB、压缩流 38 MiB、4096 项；目前启动时会 hydrate 全部附件，尚未懒加载，也不访问用户的本机文件目录。浏览器本地资料不加密且可能被用户或浏览器清理，因此完整备份仍是恢复到其他设备或浏览器的必要路径。

Windows 与 macOS 共用 `apps/desktop` 的 SQLite/Node 宿主。持久化时将非空附件写入数据库旁的 `<database>.assets/<sha256>` 普通文件，SQLite 快照只保存 `storage`、MIME、文件名、字节数和摘要；旧 inline Data URL 在下次保存时迁移。附件先写到专用 `staging/` 临时文件、同步后原子改名，再提交 SQLite 快照；读取和 MCP 原件分页会核对大小与 SHA-256。GC 只回收当前快照、最近三个恢复点和损坏快照均未引用的普通摘要文件。`load()` 仍会为现有 Web UI hydrate 附件，懒加载尚未完成；桌面端单附件上限 8 MiB。

Unix 桌面目录限制为仅当前用户可读写，临时文件限制为仅用户读写；Windows 使用应用数据目录的系统 ACL。浏览器和桌面附件目前均未做静态加密，操作系统账户权限不是设备丢失后的加密保护。iOS 本机快照和 sidecar 附件使用 AES-GCM，密钥留在 `ThisDeviceOnly` Keychain；用户主动导出的 JSON 是可移植明文文件。跨设备备份使用 `.sager.bundle`；手动迁移时不能只复制 SQLite 文件，必须退出应用并连同 `.assets` 一起完整复制。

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

Android 的持久 sidecar 与 `.sager.bundle` 由 [run #58](https://github.com/JasperSage/SagerNote/actions/runs/47952538965) 验证：旧 inline 资料库写入时先暂存并分块解码附件，单项限制 8 MiB，计算 SHA-256 并同步文件，再以摘要作为应用私有文件名；全部附件成功后原子切换 JSON 索引，保留三代恢复快照。启动恢复会验证已知快照；sidecar bundle 导入流式写入文件暂存区，等待用户确认后再复制到持久 sidecar，导出逐附件流式写入，卡片打开时才校验和读取原件。bundle 上限为单附件 8 MiB、附件合计 32 MiB、manifest 4 MiB、完整 ZIP 输入流 38 MiB、4096 项；JSON inline 备份的媒体合计限制 8 MiB。GC 会保护当前库和三代快照仍引用的原件，staging 启动清理不递归并拒绝符号链接。Android sidecar/bundle 仍为阶段性能力：真实 SAF provider、低存储和实际进程中断验收未完成。Web 的 `.sager.bundle` 使用 IndexedDB 附件侧车作为跨设备导入导出格式；iOS App Support 已实现加密快照与 SHA-256 AES-GCM sidecar，但尚无 `.sager.bundle` 导入导出；Windows/macOS 的共享桌面文件侧车已实现，五端状态见[覆盖矩阵](../platform-migration/coverage.json)。

Android 的旧 inline 附件仍可读取；新媒体写入本机会经原子迁移保存到应用私有 sidecar，单附件限制 8 MiB。`.sager.bundle` 导入确认后恢复到 sidecar，读取时按卡片打开并校验 SHA-256；图片按显示尺寸采样，音视频播放缓存写入应用私有临时目录并在详情关闭或下一次启动时清理。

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

