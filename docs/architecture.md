# SagerNote 跨平台架构

| 目录 | 责任 |
| --- | --- |
| `apps/web` | 响应式 UI、手势、IndexedDB、PDF 导出和浏览器验收。`pack.py` 生成可独立打开的 `prototype/iphone/index.html`。 |
| `apps/android`、`apps/ios`、`apps/macos` | 各端自己的工程入口和平台适配。Android 为 Compose MVP，iOS 为 SwiftUI/XcodeGen 初始工程，macOS 为 Tauri 2 初始 target；权限、依赖、测试和构建产物放各自目录。 |
| `apps/desktop`、`apps/windows` | 共享 Tauri Rust host 与桌面启动页位于 `apps/desktop`；`apps/windows` 和 `apps/macos` 保留平台窗口、菜单、样式及安装包配置。两端启动随包 Node 服务，复用 Web UI、本机 SQLite 和 MCP 桥接。 |
| `packages/canvas` | Web 与 Node 共用的目录、画板、卡片、关系、版本迁移和大纲投影。 |
| `packages/contracts`、`packages/design-tokens` | 各端遵守的 JSON Schema、交接样例和主题色。Swift、Kotlin 可实现各自的渲染与存储。 |
| `prototype/bridge` | 已可运行的本机 MCP、HTTP 与 SQLite/FTS5 适配。客户端通过 API 或文件交换数据。 |
| `examples`、`docs` | 虚构的跨端样例、产品设计、数据约定和验收说明。 |
| `docs/platform-migration` | 五端能力矩阵、平台差异、验收循环和下一步。每次跨端功能变化都同步更新。 |

```mermaid
flowchart LR
    W["Web"] --> C["版本化 Library / Canvas / Element / Insight"]
    N["iOS · Android · macOS"] --> C
    A["外部 Agent"] --> M["MCP 或 JSON 导入"] --> C
    C --> V["画板 · 要点 · 目录 · 导图 · 流程 · PDF"]
    C --> S["IndexedDB 或 SQLite 适配"]
```

## 各端共同遵循的行为

1. 客户端实现打开、校验、变更、保存四步。关系变更校验 `flow.rev`，内容变更校验卡片 `rev`，已有卡片、跨端导入和撤销都走同一个约束。
2. 附件在 Canvas 中按独立资产 ID 管理，渲染或导出只在需要时取原件，目录、索引和 AI 上下文保留 ID、摘要与可定位引用。便携包用 `dataUrl` 携带原件；Android 首片限单附件 8 MiB 并按同一格式复制，不保留 SAF URI。大文件分块侧车与流式备份仍待实现，日常列表不读取附件字节。
3. 跨端用同一组 JSON 样例和行为验收。消费端忽略画板包里允许扩展的未知元数据，导入较新的主版本时提示升级。新增卡片组件需要先定义字段、约束、紧凑预览和可访问的详情，再放到各端。
4. 模型返回的分析是派生数据。采用时重查来源与快照，原卡及关系照常独立写入。未来模型适配器也返回相同契约，并沿用现有授权。
5. SQLite 以独立目录快照做授权判断，FTS 按资源 ID 过滤。文件夹移动和回收与资源及索引写入在同一个事务中提交。浏览器和本机桥接仍按全库快照保存，桥接的单次 HTTP 写入上限为 64 MiB。大型资料库的后续实现应改用分资源保存和资产分块。
6. 圈选请求记录画板 ID、卡片 ID 与版本，以及用户写的要求。桥接将请求与应用回执存入 SQLite，同事务更新原卡和索引。独立页面预览同一份修改契约，通过共享逻辑应用。

## 实现顺序

Web 链路继续作为行为和数据验收基准。Windows/macOS 复用共享 Tauri host、Web、Node MCP 和 SQLite；Android 用 Compose 与本机 JSON 库并由应用调用用户配置的模型 API；iOS 使用 SwiftUI、本机加密快照和 HTTPS Agent。各端共用 schema、fixture 和数据安全约定；原生界面按各平台习惯设计，不共用 Web 布局。跨设备同步、原件流式存取与大型画板增量索引仍需独立实现。

每次修改业务功能都检查 [五端覆盖矩阵](platform-migration/coverage.json)。PR 要通过仓库隐私/契约检查和目标平台构建；未实测的平台保留为 `partial` 或 `planned`，并明确下一步。所有公开样例用虚构资料，不能提交用户数据库、笔记备份、API Key 或签名证书。

[数据约定](product/data-design.md) · [Schema 使用](../packages/contracts/README.md) · [接手摘要](HANDOFF.md)
