# SagerNote 开发接手摘要

2026-12-03 · 画板优先，Canvas v2

- [独立 Web](../prototype/iphone/index.html) 在画板上直接放文字和原件，圈中素材生成汇总卡。点卡查看，点「精修文字」才进编辑器。
- `core/canvas.js` 定义 Canvas v2 和 JSON 类型。`prototype/iphone/model.js` 迁移旧 IndexedDB 卡片。`core/commands.js` 定义短指令。原件、布局、内容与类型分别存放。
- [本机桥接](../prototype/bridge/README.md) 用 SQLite 做唯一可写主库，提供真实 MCP stdio。打开桥接地址时浏览器和 Agent 共用一张画板。独立 Web 可导出画板包，在新库里导入。
- 保住三条闭环：手势到汇总并回查原件，导入字段定义后新增和搜索，同一数据库中 Agent 写入后网页自动看见。
- 网页整理使用本地规则。后续验证 iPhone 真机手势和媒体，接原生数据库与原件存储，再接托管 ChatGPT MCP 和模型 API Key。

```sh
python prototype/iphone/pack.py --check
node prototype/iphone/smoke.cjs
node prototype/bridge/verify.cjs --browser
```

改动 Web 源码或 `core/canvas.js` 后先运行 `python prototype/iphone/pack.py` 更新独立 HTML。浏览器检查需要 Playwright。

[产品设计](product/design.md) · [Canvas 数据](product/data-design.md) · [Canvas DSL 与 MCP](product/agent-protocol.md)
