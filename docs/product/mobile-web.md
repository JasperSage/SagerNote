# 纵向画板原型

[独立 HTML](../../prototype/iphone/index.html) · [手机打开方式](../../prototype/iphone/README.md)

![Prism 画板、带来源的要点、思维导图和流程图](figures/iphone-prototype.webp)

打开画板后直接画圈。直划可以上下滚动。按住卡片时显示进度，约 320 ms 后可拖动。点卡片右侧的连线图标可创建关系，左侧图标可查看和修改已有连线。大纲提供要点、目录、思维导图、流程图，也可离线导出 PDF。 [桌面截图](figures/prism-desktop.webp) · [导出的示例 PDF](figures/outline-example.pdf)

![画板展开正文、阅读页与 Markdown 编辑和预览](figures/markdown-reading.webp)

## 验收

- 检查独立 HTML 和本地 HTTP，覆盖默认圈选、直划滚动、长按抬起、卡片跟手和插入线、直接拖线、图标改线与撤销。保留大纲、循环防护和刷新恢复回归。
- 检查 320–1440 px 无横向溢出，四个大纲视图可以切换。回归 JSON 元素的预览、导入、升版、版本冲突，以及带来源的 AI 分析、采用和过期回退。PDF 检查分页、实际显示及中文提取。
- 回归圈选生成摘要、编辑及来源回查、音视频、自定义类型导入和画板包。Windows WebKit 可下载原录音和视频。iPhone Safari 真机待验。
- 单次打开正文，检查长文滚动时仍能编辑。覆盖原文与预览切换、格式按钮、保存后回到阅读、展开和收起、刷新的 Markdown 内容与非可信标记渲染。
- 本机 MCP 回归覆盖排列权限、版本冲突、浏览器即时看到新增和移除的连线，以及内容编辑和搜索。

```sh
node apps/web/smoke.cjs
node prototype/bridge/verify.cjs --browser
```

[本机桥接验收](../../prototype/bridge/README.md)
