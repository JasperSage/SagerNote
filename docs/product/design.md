# SagerNote 纵向画板设计

打开画板就能从上往下看卡片。左侧连线表示哪张卡在前、哪张在后。手机屏幕保留标题、类型和一行预览。「概览」默认展示带来源的要点，切到「卡片」可搜索并定位。 [主题与阅读设计](prism.md) · [Apple 滚动视图指南](https://developer.apple.com/design/human-interface-guidelines/scroll-views)

手机底部固定「画板」「资料库」两个去处，右侧在画板显示「添加」，在资料库显示「新建」。资料库是独立页面，新资料保存在当前文件夹。文件菜单只管重命名、移动、导出和回收。卡片列表、展开文字与排序归入画板的「查看」，在资料库菜单中进入设置。 [Apple Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) · [Apple Menus](https://developer.apple.com/design/human-interface-guidelines/menus)

| 操作 | 交互 |
| --- | --- |
| 浏览 | 上下滑动。要点是带来源的正文，卡片是可搜索的顺序列表，主题按组显示，流程围绕当前卡片展示前置和后续。打开来源后返回原视图。 |
| 阅读正文 | 点文字卡片看完整正文。「查看 → 展开文字」显示所有文字卡片的正文，收起尽量留在原位。 |
| 编辑 | 阅读页顶部固定「编辑」。宽屏并排编辑 Markdown 原文与即时预览；手机用「编辑 / 预览」切换，工具栏支持常用格式与快捷键。保存现有笔记后回到阅读页，返回时提示未保存的改动。附件保留预览和下载。详见[编辑器设计](markdown-editor.md)。 |
| 圈选 | 从边缘向任一方向画圈，松手时选中卡头中心在圈内的卡片。再次圈选会累加。画板上的「选择」可逐张点选。 |
| 排序 | 按住卡片约 320 ms，进度条走完后卡片抬起。拖动时显示插入线。也可以从卡片操作菜单「上移」「下移」。 |
| 连线 | 点卡片右侧的连线图标，再选目标。也可从图标直接拖到目标，过程中显示预览线和目标高亮。点左侧图标可以定位、更换或移除已有连线。 |
| 交给 Agent | 写下要改什么，取消勾选仅供参考的卡片。Android 应用内直连模型 API，返回修改后先预览、确认；也能分享给外部 Agent。桌面 MCP 按授权范围读写原卡。 |
| 分享与扩展 | 从文件菜单导出 PDF 速览或可恢复的 JSON 画板包。导入符合 Schema 的自定义元素，预览后加入画板或更新已有卡片。 |

```mermaid
flowchart LR
    A["圈选或点选卡片"] --> B["写修改要求"]
    B --> C{连接方式}
    C --> D["Android 应用内模型 API"] --> E["返回结构化修改"]
    C --> F["桌面 MCP"] --> G["Agent 读取授权内容"]
    C --> H["系统分享给外部 Agent"] --> I["返回修改 JSON"]
    E --> J["核对选区与 rev 并预览"]
    G --> K["核对授权与 rev"]
    I --> J
    J --> L["用户确认后原位写回"]
    K --> L
```

```mermaid
flowchart LR
    A["素材和卡片"] --> B["概览要点与来源"]
    B --> C["卡片 · 主题 · 流程"]
    B --> D["导出带版本的上下文"] --> E["Agent 返回 JSON"]
    E --> F["校验来源并预览"] --> G["用户采用"] --> B
    G --> I["可选：打开建议视图"] --> C
    C --> H["定位回原卡"] --> A
```

卡面直划进入纵向滚动，边缘起笔可圈选。提前移动会结束长按计时。短按打开卡片。展开后的正文可阅读和选字。滚轮和键盘也可以滚动。 [Pointer Events 规范](https://www.w3.org/TR/pointerevents3/#determining-supported-direct-manipulation-behavior)

阅读采用标题、强调、列表、待办、表格、引用、代码和链接等 Markdown 样式。短行换行会保留，方便阅读旧的纯文本笔记。待办在阅读中显示状态，在原文里修改。 [CommonMark 换行规则](https://spec.commonmark.org/0.31.2/#soft-line-breaks)

连线有方向并防止循环。自动排序和手动调整都可以撤销上一步。

[当前概览和菜单](figures/mobile-overview-menu.webp) · [功能闭环审计](mobile-feature-audit.md) · [历史截图和验收](mobile-web.md) · [数据与命令](data-design.md)
