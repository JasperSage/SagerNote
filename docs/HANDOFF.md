# SagerNote 开发接手摘要

2026-12-03 · 展开正文与 Markdown 阅读编辑

- [独立 Web](../prototype/iphone/index.html) 可直接打开。源码在 [`apps/web`](../apps/web/README.md)，原生工程入口在 `apps/ios`、`apps/android`、`apps/macos`。主题和 Schema 供各端共用。 [目录与职责](architecture.md)
- 默认纵向滚动，横向或斜向圈选。按住卡片约 320 ms 有进度条，完成后可拖动。大纲默认显示要点，另有目录、思维导图、流程图和 PDF。
- 点文字卡片直接阅读，顶部可编辑，保存回阅读页。画板的「展开文字」在卡片内显示全部正文。读、写、预览共用 `cards.body` 中的 Markdown 原文，预览按需生成。 [手势与 Markdown 规则](product/design.md)
- 版本化的 Canvas、Element、Insight 契约在 `packages/contracts`。类型版本、卡片内容版本和关系版本独立。自定义卡片与 AI 分析都支持导入、预览和采用。旧数据可继续读取。
- 外部模型可以使用 JSON 文件交换。[本机 MCP](../prototype/bridge/README.md) 可分页读取、按权限写入和调整连线。独立 Web 使用 IndexedDB，本机桥接使用 SQLite 和 FTS5。
- 后续优先在 iPhone 真机验手势与分享，再按共享样例建立原生工程。托管 ChatGPT MCP、内置模型接入和跨端增量同步待集成。

```sh
python apps/web/pack.py --check
node packages/contracts/verify.cjs
node apps/web/smoke.cjs
node prototype/bridge/verify.cjs --browser
```

改动 Web 或共用 JS 后先运行 `python apps/web/pack.py`。浏览器测试需要 Playwright。安装 `jsonschema` 后可运行 `python packages/contracts/verify.py` 检查标准 Schema。

[产品和主题](product/prism.md) · [截图与样例 PDF](product/mobile-web.md) · [数据设计](product/data-design.md) · [MCP 命令](product/agent-protocol.md)
