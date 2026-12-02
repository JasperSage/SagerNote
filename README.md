# SagerNote

**SagerNote** 意为「更贤明、更聪明、更像贤者的笔记」。把录音、截图、链接和短记收进手机画布，圈出要处理的材料，让 Agent 给出带出处的结论。点时间戳能回听原话，证据不足就留一条「存疑」追问。

当前处于产品规划阶段。首轮用 iPhone 验证访谈复盘，再将同一画布交给 macOS 做深度整理。

## 换设备继续开发

```sh
git clone https://github.com/JasperSage/SagerNote.git
cd SagerNote
```

从 [开发接手摘要](docs/HANDOFF.md) 开始。对话上下文可直接恢复为「先读 `AGENTS.md` 和 `docs/HANDOFF.md`，按下一步继续 SagerNote，并在交付后更新接手摘要」。

| 位置 | 内容 |
| --- | --- |
| [docs/HANDOFF.md](docs/HANDOFF.md) | 当前状态、已定方向、未定事项和下一步 |
| [docs/product/plan.md](docs/product/plan.md) | 可编辑的产品计划、Mermaid 流程图和首测门槛 |
| [docs/product/SagerNote-Product-Plan.pdf](docs/product/SagerNote-Product-Plan.pdf) | 适合手机阅读的三页计划 |
| [docs/research/github-projects.md](docs/research/github-projects.md) | 七个 GitHub 参考项目和转化思路 |
| [tools/](tools/) | 产品计划 PDF 的排版源和再生成步骤 |

后续 App 和共享代码继续放在本仓库。落地第一个 Xcode 工程时，更新这里的启动入口。
