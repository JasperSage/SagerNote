# SagerNote

**SagerNote** 意为「更贤明、更聪明、更像贤者的笔记」。把录音、截图、链接和短记收进手机画布，圈出要处理的材料，让 Agent 给出带出处的结论。点时间戳能回听原话，证据不足就留一条「存疑」追问。

当前完成产品设计和离线交互原型。首轮用 iPhone 验证访谈复盘，再将同一画布交给 macOS 做深度整理。

## 换设备继续开发

```sh
git clone https://github.com/JasperSage/SagerNote.git
cd SagerNote
```

从 [开发接手摘要](docs/HANDOFF.md) 开始。对话上下文可直接恢复为「先读 `AGENTS.md` 和 `docs/HANDOFF.md`，按下一步继续 SagerNote，并在交付后更新接手摘要」。

| 位置 | 内容 |
| --- | --- |
| [docs/HANDOFF.md](docs/HANDOFF.md) | 当前状态、已定方向、未定事项和下一步 |
| [docs/product/design.md](docs/product/design.md) | 最新产品方案、原型设计图、功能交互图和开源增长闭环 |
| [docs/product/SagerNote-Design-Review.pdf](docs/product/SagerNote-Design-Review.pdf) | 六页产品设计评审稿 |
| [docs/product/data-design.md](docs/product/data-design.md) | 素材、证据、Agent 权限、分享和跨设备数据契约 |
| [prototype/iphone/](prototype/iphone/) | 克隆后双击打开 HTML，离线体验圈选、回听、采纳和复用 |
| [spikes/evidence-store/](spikes/evidence-store/) | 可运行的 SQLite 证据链与方子隔离验证 |
| [docs/product/plan.md](docs/product/plan.md) | 概念阶段的产品计划和原始流程图 |
| [docs/research/github-projects.md](docs/research/github-projects.md) | 七个 GitHub 参考项目和转化思路 |
| [tools/](tools/) | 评审稿与早期产品计划 PDF 的排版源和再生成步骤 |

后续 App 和共享代码继续放在本仓库。落地第一个 Xcode 工程时，更新这里的启动入口。
