# SagerNote 开发接手摘要

2026-12-03 · 默认圈选、长按拖动和直接连线

- [独立 Web](../prototype/iphone/index.html) 默认纵向浏览。横向或斜向起笔画圈可以直接选卡，直划用于滚动。按住卡片 500 ms 等它抬起，再拖动调整顺序。右侧图标发起连线，左侧图标可定位、更换或移除已有连线。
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
