# 纵向画板原型

[独立 HTML](../../prototype/iphone/index.html) · [手机打开方式](../../prototype/iphone/README.md)

![圈选卡片、交给 Agent、预览并应用修改](figures/agent-selection.webp)

从画板边缘画圈，点「交给 Agent」写下修改要求，并选择哪些卡片允许修改。卡面直划上下滚动，按住卡片约 320 ms 可拖动。点右侧连线图标可以建关系。手机底部可以回到画板、进入资料库或添加内容。 [主题实拍](figures/themes-mobile.jpg)

![画板展开正文、阅读页与 Markdown 编辑和预览](figures/markdown-reading.webp)

## 验收

- 检查独立 HTML 和本地 HTTP，覆盖默认圈选、直划滚动、长按抬起、卡片跟手和插入线、直接拖线、图标改线与撤销。保留大纲、循环防护和刷新恢复回归。
- 检查 320–1440 px 无横向溢出，四个大纲视图可以切换。回归 JSON 元素、带来源的 AI 分析、采用和旧版本提示。PDF 检查分页、实际显示及中文提取。
- 回归圈选、指令范围、越界拒绝、返回修改预览与写回原卡。Windows WebKit 可下载原录音和视频。iPhone Safari 真机待验。
- 单次打开正文，检查长文滚动时仍能编辑。覆盖原文与预览切换、格式按钮、保存后回到阅读、展开和收起、刷新的 Markdown 内容与非可信标记渲染。
- 本机 MCP 回归覆盖圈选任务写回、权限、冲突时保持原样、重复提交、取消和浏览器刷新。

```sh
node apps/web/smoke.cjs
node prototype/bridge/verify.cjs --browser
```

[多视图大纲截图](figures/iphone-prototype.webp) · [本机桥接验收](../../prototype/bridge/README.md)
