# SagerNote

**SagerNote** 意为「更贤明、更聪明、更像贤者的笔记」。在 iPhone 上把录音、截图、链接和短记放进画布，可以圈选提炼，点回出处。也可以给 ChatGPT、Cursor 或自己的 Agent 一张明确授权的画布，让它查证据、直接写回。

## 换设备继续开发

```sh
git clone https://github.com/JasperSage/SagerNote.git
cd SagerNote
python spikes/agent-context/verify.py --demo
```

先读 [开发接手摘要](docs/HANDOFF.md) 和 [AGENTS.md](AGENTS.md)。移动端 Web 原型可直接打开，用来先验画布手势、素材和 Agent 写回。仓库也有 SQLite 验证，实际 MCP、HTTP 和原生 iPhone 工程待集成。

| 位置 | 适合查看 |
| --- | --- |
| [产品设计与交互](docs/product/design.md) | 首发场景、两个交互入口、功能图、实施顺序 |
| [六页 PDF 评审稿](docs/product/SagerNote-Design-Review.pdf) | 产品与接入方案阅读版 |
| [Agent 接入与领域语言](docs/product/agent-protocol.md) | 五条指令、MCP / HTTP、模型 Key 与画布令牌 |
| [上下文与数据设计](docs/product/data-design.md) | 本地和共享存储、中文检索、增量索引和权限 |
| [移动端 Web 原型](prototype/iphone/index.html) · [运行说明](prototype/iphone/README.md) | 双击 HTML 离线体验采集、触屏、出处核对和 Agent 写回 |
| [移动端交互规范](docs/product/mobile-web.md) · [Agent 接入演示](prototype/agent/README.md) | 手势仲裁、应用内流程与原生迁移验收 |
| [Agent 上下文验证](spikes/agent-context/README.md) · [证据链验证](spikes/evidence-store/README.md) | 可运行的契约、基准与早期采纳测试 |
| [早期计划](docs/product/plan.md) · [GitHub 调研](docs/research/github-projects.md) · [PDF 排版源](tools/) | 概念沿革与复现 |

后续 App、桥接服务和协议继续在同一仓库维护。
