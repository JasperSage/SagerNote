# SagerNote 开发接手摘要

2026-12-03 · 纵向画板与依赖关系

- [独立 Web](../prototype/iphone/index.html) 默认是纵向画板。点「大纲」搜索定位，拖手柄改变顺序，点「连线」后可拖动或点选两张卡片。圈选与多选仍可生成摘要。点「编辑」修改卡片。
- `core/flow.js` 管理有向关系、顺序、循环检查和版本。它与旧布局、内容版本、引用分别保存。旧画板第一次打开时，从旧坐标和可用的来源关系生成顺序。画板包会带上顺序与连线。
- [本机 MCP](../prototype/bridge/README.md) 与浏览器共享 SQLite。`sager_read` 读大纲、前置与后续。给客户端勾选「允许调整顺序和连线」才会出现 `sager_arrange`。自动排序依据已保存的连线。
- 后续优先在 iPhone 真机检查触屏拖动、边缘自动滚动和媒体。远程 ChatGPT 连接及语义分析流程待集成。

```sh
python prototype/iphone/pack.py --check
node prototype/iphone/smoke.cjs
node prototype/bridge/verify.cjs --browser
```

改动画板源码后先运行 `python prototype/iphone/pack.py`。测试需要 Playwright。

[产品与交互](product/design.md) · [数据设计](product/data-design.md) · [MCP 命令](product/agent-protocol.md)
