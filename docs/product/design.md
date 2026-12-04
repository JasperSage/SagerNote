# SagerNote 纵向画板设计

打开画板就能从上往下看卡片。左侧连线表示哪张卡在前、哪张在后。手机屏幕保留标题、类型和一行预览。大纲默认展示带来源的要点，切到目录可搜索并定位。 [主题与阅读设计](prism.md) · [Apple 滚动视图指南](https://developer.apple.com/design/human-interface-guidelines/scroll-views)

手机底部固定「画板」「资料库」两个去处，右侧的「新建」打开菜单。资料库是独立页面，菜单里的新建资料保存到当前文件夹。画板菜单放卡片列表、展开文字和排序。文件夹或文件旁的「…」放重命名、标签、移动和回收。 [Apple Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) · [Apple Menus](https://developer.apple.com/design/human-interface-guidelines/menus)

| 操作 | 交互 |
| --- | --- |
| 浏览 | 上下滑动。要点、目录、思维导图和流程图都能回到对应卡片。目录可搜索，也可只看关联卡片。 |
| 阅读正文 | 点文字卡片看完整正文。画板菜单的「展开文字」显示所有文字卡片的正文，收起尽量留在原位。 |
| 编辑 | 阅读页顶部固定「编辑」。编辑器写 Markdown，可切换预览。保存现有笔记后回到阅读页，返回时提示未保存的改动。附件保留预览和下载。 |
| 圈选 | 从侧边画一圈，松手时选中卡头中心在圈内的卡片。画板菜单也可以开启「选择卡片」，逐张点选。选中后出现张数、取消和「交给 Agent」。 |
| 排序 | 按住卡片约 320 ms，进度条走完后卡片抬起。拖动时显示插入线。也可以从卡片操作菜单「上移」「下移」。 |
| 连线 | 点卡片右侧的连线图标，再选目标。也可从图标直接拖到目标，过程中显示预览线和目标高亮。点左侧图标可以定位、更换或移除已有连线。 |
| 交给 Agent | 写下要改什么。Agent 用本次请求的 ID 和版本写回指定原卡，可调整标题、正文、自定义字段及获准的连线和顺序。单文件页面可复制指令，粘贴返回的修改 JSON 后预览并应用。 |
| 分享与扩展 | 支持大纲导出 PDF。导入符合 Schema 的自定义元素，预览后加入画板或更新已有卡片。 |

```mermaid
flowchart LR
    A["圈选或点选卡片"] --> B["写修改要求"]
    B --> C["本机 MCP 请求"] --> D["Agent 读取版本和内容"]
    B --> E["复制指令给 Agent"] --> F["粘贴修改 JSON 并预览"]
    D --> G["核对范围与版本"] --> H["更新原卡"]
    F --> G
```

```mermaid
flowchart LR
    A["素材和卡片"] --> B["大纲要点与来源"]
    B --> C["目录 · 思维导图 · 流程图 · PDF"]
    B --> D["导出带版本的上下文"] --> E["Agent 返回 JSON"]
    E --> F["校验来源并预览"] --> G["用户采用"] --> B
    C --> H["定位回原卡"] --> A
```

直划进入纵向滚动，提前移动会结束长按计时。短按打开卡片。展开后的正文可阅读和选字，圈选和排序仍可从卡头或空白区域发起。滚轮和键盘也可以滚动。 [Pointer Events 规范](https://www.w3.org/TR/pointerevents3/#determining-supported-direct-manipulation-behavior)

阅读采用标题、强调、列表、待办、表格、引用、代码和链接等 Markdown 样式。短行换行会保留，方便阅读旧的纯文本笔记。待办在阅读中显示状态，在原文里修改。 [CommonMark 换行规则](https://spec.commonmark.org/0.31.2/#soft-line-breaks)

连线有方向并防止循环。自动排序和手动调整都可以撤销上一步。

[新版截图和验收](mobile-web.md) · [数据与命令](data-design.md)
