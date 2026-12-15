# SagerNote JSON 契约

使用 [JSON Schema 2020-12](https://json-schema.org/draft/2020-12)。渲染器使用有限的内置语义组件。文件内的内容均按数据处理。

| Schema | 验证对象 |
| --- | --- |
| [library.v1](library.v1.schema.json) | 完整资料库备份，包含目录、标签、原文件与每份资料的 Canvas 内容。 |
| [library-bundle.v1](library-bundle.v1.schema.json) | `.sager.bundle` 清单，描述完整资料库和经过校验的附件路径。 |
| [selection-edit.v1](selection-edit.v1.schema.json) | Agent 对选区的修改，含画板和卡片版本，可以附带顺序或连线。 |
| [canvas.v2](canvas.v2.schema.json) | 画板包及保存的变更历史。加载时注册同目录的 schema 供相对引用解析。 |
| [element.v1](element.v1.schema.json) | 类型声明、实例值和可选的 `{id,rev}` 更新目标。顶层 `$defs.cardType` 也可单独导入。 |
| [insight.v1](insight.v1.schema.json) | 基于一个上下文快照的要点、主题和来源引用。 |
| [editor-draft.v1](editor-draft.v1.schema.json) | 尚未写入画板的本地编辑草稿，按资料库、画板、卡片和基础版本隔离。 |

选区请求中的 refs 是 Agent 可读取的材料，targets 是明确授权修改的卡片，后者必须是前者的子集。补丁采用稀疏语义：未提供的字段保持不变，`text: ""` 清空正文，`values` 中的 `null` 或空字符串清空对应自定义字段；附件引用保持只读。未知的既有卡片字段原样保留，未知的补丁字段整体拒绝。空 `changes` 是有效的“无需修改”结果，不会推进卡片版本。

## 自定义元素

`fields` 支持 `text`、`number`、`flag`、`url`、`media`、`choice` 和 `list`。`choice.options` 声明选项，`media` 引用已有附件的 `{id,rev}`。`presentation.accent` 选择共用色，`presentation.preview` 指定画板上最多四个字段及顺序。详情按声明顺序显示所有已填字段。 [完整决策卡示例](../../examples/decision-element.json)

交互顺序是校验结构、检查画板内的值与引用、预览、采用。字段键和选项唯一，URL 只接受 HTTP(S)，附件要在本画板。结构相同的类型 ID 和版本可复用。修改字段或样式时提高版本。更新实例沿用原卡 ID，检查原 `rev`，人工采用后提升版本。撤销恢复旧类型和字段。已保存卡片的旧附件可以显示过期状态，重新提交时检查当前版本。

## 编辑草稿

编辑器关闭、应用切到后台或写入失败时，草稿与画板数据分开保存。草稿携带 `library_id`、`board_id`、可空的 `card_id`、稳定 `draft_id` 和 `base_rev`；新卡片在分配正式 ID 前也要有稳定的本地键。`content.kind` 和可空 `content.type` 标识笔记或自定义元素，`title`、`body` 与 `fields` 原样保存，以保留不完整或尚未通过校验的输入。`refs` 保留已选来源，`pending` 保留尚未随笔记提交的附件。恢复时若卡片版本已变化，必须先显示旧草稿供核对；恢复旧版本草稿会作为新卡片草稿打开，不能覆盖后来版本。原画板保存仍由用户明确提交。Android 和 Apple 端使用设备密钥进行本机加密，Web 端保存在本机 IndexedDB；草稿不会进入资料库备份。

## 大纲与分析

要点和主题引用 `id@rev`。客户端按阅读顺序每批导出至多 28 张卡片的摘录和相互连线。单批分析原样带回 `basis`。汇总同一版本的多批时使用 `aggregate_basis`，只引用实际读过的卡片。内容或关系更新后保留旧分析，界面提示版本已变化并标出已更新来源。

可选 `presentation` 对象只接受 `view` 和 `reason`。视图选项为 `key`、`list`、`map`、`flow`，理由最多 80 字。运行时会校验 `flow` 建议对应的画板已有依赖连线。省略该字段的旧分析仍可导入。建议在用户采用后可点击打开，原卡、排序和关系保持各自的版本。

`basis` 由 `画板槽位:flow.rev:摘要` 组成。摘要使用 FNV-1a 更新 UTF-16 代码单元。依次输入紧凑 JSON 的 `board.title`，以及 `flow.order` 顺序下各卡的 `[id,rev,title,正文前100个UTF-16单元,type或null]`。从 `2166136261` 开始，按每个单元异或后乘 `16777619` 并对 2³² 取模，输出 8 位小写十六进制。它用来检测版本变化，权限仍由宿主检查。

在任意端导入 [旧版类型示例](../../examples/site-visit-card.json) 和 [实例示例](../../examples/decision-element.json) 后，卡片字段、预览顺序、挂载位置和旧引用应该一致。

## 目录与备份

`sagernote.library@1` 包含导出时间、目录和按资料 ID 索引的内容。`library.entries` 的 `kind` 包括 `folder`、`canvas`、`document` 和 `file`。文件夹形成无环的父子关系。标签可以跨目录使用。`primary` 连接到文档正文或文件原件。回收状态通过 `trashedAt` 表达，资料和子树保留在可恢复区域。

目录写入校验 `library.rev`。卡片的 `rev` 和依赖的 `flow.rev` 独立。资料改名、换文件夹或打标签时，资料 ID 保持稳定。恢复副本会为库条目分配新 ID，原有卡片 ID、卡片内容、连线和附件继续随各自资料保存。旧 `.sager.json` 中 inline 附件随备份以 Base64 载入；sidecar 规则见下文。

旧版 A/B/P 快照从原 ID 建目录，旧版 Canvas 辅助包可以单独导入。新的主版本先识别再决定迁移，未知版本提示升级。结构校验之外，导入器检查目录循环、主卡位置、类型和值等关系。

## 附件侧车包

旧 `.sager.json` 继续以内嵌 `dataUrl` 携带附件。新增 `.sager.bundle` 是 ZIP 包：根目录 `manifest.json` 保存 `sagernote.bundle@1` 清单，附件成员只允许 `assets/<lowercase-sha256>`。Canvas v2 sidecar 记录 `storage: "sidecar"`、原文件名、MIME、字节数和 SHA-256，不含原始字节或 Base64。每个清单条目以 `boardId + assetId` 唯一指回一项 sidecar，并重复声明哈希和字节数供交叉校验。规范样例：[清单](../../examples/sagernote-bundle-manifest.v1.json)、[ZIP 包](../../examples/sagernote.bundle)。

导入端先校验 Schema 与清单/Canvas 一一对应关系，再按安全成员名流式校验长度和 SHA-256；拒绝重复路径、路径穿越、符号链接、额外成员、加密或不支持的压缩方式。不要使用 `extractall`，也不要依赖用户文件名构造路径。所有附件写入私有 staging 区并验证完成后，才原子替换资料库；任何失败都保留原资料库。只有 inline 资产的旧资料仍可导出 `.sager.json`；包含 sidecar 的资料导出 JSON 时须明确提示无法携带原件，完整备份走 `.sager.bundle`。目前 Schema、ZIP 夹具和 CI 安全校验已经建立，各平台读写、原子恢复和大附件能力仍待实现，不能据此标记为已支持。
