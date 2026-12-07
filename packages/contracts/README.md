# SagerNote JSON 契约

使用 [JSON Schema 2020-12](https://json-schema.org/draft/2020-12)。渲染器使用有限的内置语义组件。文件内的内容均按数据处理。

| Schema | 验证对象 |
| --- | --- |
| [library.v1](library.v1.schema.json) | 完整资料库备份，包含目录、标签、原文件与每份资料的 Canvas 内容。 |
| [selection-edit.v1](selection-edit.v1.schema.json) | Agent 对选区的修改，含画板和卡片版本，可以附带顺序或连线。 |
| [canvas.v2](canvas.v2.schema.json) | 画板包及保存的变更历史。加载时注册同目录的 schema 供相对引用解析。 |
| [element.v1](element.v1.schema.json) | 类型声明、实例值和可选的 `{id,rev}` 更新目标。顶层 `$defs.cardType` 也可单独导入。 |
| [insight.v1](insight.v1.schema.json) | 基于一个上下文快照的要点、主题和来源引用。 |

## 自定义元素

`fields` 支持 `text`、`number`、`flag`、`url`、`media`、`choice` 和 `list`。`choice.options` 声明选项，`media` 引用已有附件的 `{id,rev}`。`presentation.accent` 选择共用色，`presentation.preview` 指定画板上最多四个字段及顺序。详情按声明顺序显示所有已填字段。 [完整决策卡示例](../../examples/decision-element.json)

交互顺序是校验结构、检查画板内的值与引用、预览、采用。字段键和选项唯一，URL 只接受 HTTP(S)，附件要在本画板。结构相同的类型 ID 和版本可复用。修改字段或样式时提高版本。更新实例沿用原卡 ID，检查原 `rev`，人工采用后提升版本。撤销恢复旧类型和字段。已保存卡片的旧附件可以显示过期状态，重新提交时检查当前版本。

## 大纲与分析

要点和主题引用 `id@rev`。客户端按阅读顺序每批导出至多 28 张卡片的摘录和相互连线。单批分析原样带回 `basis`。汇总同一版本的多批时使用 `aggregate_basis`，只引用实际读过的卡片。内容或关系更新后保留旧分析，界面提示版本已变化并标出已更新来源。

可选 `presentation` 对象只接受 `view` 和 `reason`。视图选项为 `key`、`list`、`map`、`flow`，理由最多 80 字。运行时会校验 `flow` 建议对应的画板已有依赖连线。省略该字段的旧分析仍可导入。建议在用户采用后可点击打开，原卡、排序和关系保持各自的版本。

`basis` 由 `画板槽位:flow.rev:摘要` 组成。摘要使用 FNV-1a 更新 UTF-16 代码单元。依次输入紧凑 JSON 的 `board.title`，以及 `flow.order` 顺序下各卡的 `[id,rev,title,正文前100个UTF-16单元,type或null]`。从 `2166136261` 开始，按每个单元异或后乘 `16777619` 并对 2³² 取模，输出 8 位小写十六进制。它用来检测版本变化，权限仍由宿主检查。

在任意端导入 [旧版类型示例](../../examples/site-visit-card.json) 和 [实例示例](../../examples/decision-element.json) 后，卡片字段、预览顺序、挂载位置和旧引用应该一致。

## 目录与备份

`sagernote.library@1` 包含导出时间、目录和按资料 ID 索引的内容。`library.entries` 的 `kind` 包括 `folder`、`canvas`、`document` 和 `file`。文件夹形成无环的父子关系。标签可以跨目录使用。`primary` 连接到文档正文或文件原件。回收状态通过 `trashedAt` 表达，资料和子树保留在可恢复区域。

目录写入校验 `library.rev`。卡片的 `rev` 和依赖的 `flow.rev` 独立。资料改名、换文件夹或打标签时，资料 ID 保持稳定。恢复副本会为库条目分配新 ID，原有卡片 ID、卡片内容、连线和附件继续随各自资料保存。附件随备份以 Base64 载入。

旧版 A/B/P 快照从原 ID 建目录，旧版 Canvas 辅助包可以单独导入。新的主版本先识别再决定迁移，未知版本提示升级。结构校验之外，导入器检查目录循环、主卡位置、类型和值等关系。
