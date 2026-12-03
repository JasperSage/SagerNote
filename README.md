# SagerNote

**SagerNote** 意为「更贤明、更聪明、更像贤者的笔记」。用列表写笔记和找资料，用画板摆放同一批笔记、截图、链接和录音。圈住几份资料，可以整理成一条带出处的笔记。也可授权外部 AI 读写指定画板。

## 换设备继续开发

```sh
git clone https://github.com/JasperSage/SagerNote.git
cd SagerNote
python spikes/agent-context/verify.py --demo
```

先读 [开发接手摘要](docs/HANDOFF.md) 和 [AGENTS.md](AGENTS.md)。Web MVP 可以只下载一个 HTML 打开，体验笔记编辑、附件播放、画板整理和模拟 AI 读写。仓库也有 SQLite 验证，实际 MCP、HTTP 和原生 iPhone 工程待集成。

| 位置 | 适合查看 |
| --- | --- |
| [产品设计与交互](docs/product/design.md) | 首发场景、两个交互入口、功能图、实施顺序 |
| [前版 PDF 评审稿](docs/product/SagerNote-Design-Review.pdf) | 早期产品与接入设计 |
| [Agent 接入与领域语言](docs/product/agent-protocol.md) | 五条指令、MCP / HTTP、模型 Key 与画布令牌 |
| [上下文与数据设计](docs/product/data-design.md) | 本地和共享存储、中文检索、增量索引和权限 |
| [单文件 Web MVP](prototype/iphone/index.html) · [运行说明](prototype/iphone/README.md) | 下载 HTML，直接在浏览器打开 |
| [移动端交互与测试结果](docs/product/mobile-web.md) · [Agent 接入演示](prototype/agent/README.md) | 故障复现、六条功能流程和浏览器验收 |
| [Agent 上下文验证](spikes/agent-context/README.md) · [证据链验证](spikes/evidence-store/README.md) | 可运行的契约、基准与早期采纳测试 |
| [早期计划](docs/product/plan.md) · [GitHub 调研](docs/research/github-projects.md) · [PDF 排版源](tools/) | 概念沿革与复现 |

后续 App、桥接服务和协议继续在同一仓库维护。
