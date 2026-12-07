# SagerNote 文档索引

如果你要试用产品，从 [项目首页](../README.md) 和 [画板教程](../prototype/iphone/README.md) 开始。想继续开发时，先读 [AGENTS.md](../AGENTS.md) 和 [接手摘要](HANDOFF.md)，再按任务打开下面的文件。

## 找到下一项任务

在新设备上克隆仓库后，从仓库根目录开始。

```sh
git clone https://github.com/JasperSage/SagerNote.git
cd SagerNote
```

1. 打开 [迁移进度](mobile-migration/progress.md)，确认上次通过到哪一步，以及已有的证据和阻塞。
2. 原生开发先完成 `BASE-01`，然后进入 Android 的 `ANDROID-01`。按 [任务清单](mobile-migration/tasks.json) 依赖顺序执行；iOS 与 macOS 排在 Android 里程碑之后。
3. 只处理这一项，按 [迁移工作流](mobile-migration/README.md) 先跑基线、改动、验收、登记结果。失败时保留输入与结果，复现并缩小问题后重跑。将命令、证据和下一项 ID 写回 [迁移进度](mobile-migration/progress.md)。

## 按任务找文件

| 要做什么 | 先读 | 修改入口与验收 |
| --- | --- | --- |
| 修改画板布局、手势、菜单或概览 | [交互设计](product/design.md) · [体验与缺口审计](product/mobile-feature-audit.md) | [Web 源码指引](../apps/web/README.md) · [浏览器验收](product/mobile-web.md) |
| 修改 Markdown 阅读和编辑 | [手势与 Markdown](product/design.md) | [渲染](../apps/web/markdown.js) · [编辑](../apps/web/writing.js) · [浏览器回归](../apps/web/smoke.cjs) |
| 修改目录、版本、附件或备份 | [数据设计](product/data-design.md) · [本地资料库](product/library.md) | [共享目录逻辑](../packages/canvas/library.js) · [契约和验收](../packages/contracts/README.md) |
| 修改 Agent 读写或分析 | [Agent 协议](product/agent-protocol.md) · [Agent Skill](../.agents/skills/sagernote/SKILL.md) | [选区规则](../packages/canvas/selection.js) · [分析规则](../packages/canvas/insight.js) · [MCP 验收](../prototype/bridge/README.md#验收) |
| 开始 iOS、Android 或 macOS 开发 | [跨平台架构](architecture.md) · [迁移工作流](mobile-migration/README.md) | [任务清单](mobile-migration/tasks.json) · [iOS](../apps/ios/README.md) · [Android](../apps/android/README.md) · [macOS](../apps/macos/README.md) |
| 开发 Android 原生主线 | [Android 执行计划](mobile-migration/android-implementation.md) · [接手摘要](HANDOFF.md) | [Compose 工程](../apps/android/README.md) · [Android CI](../.github/workflows/android.yml) · [进度](mobile-migration/progress.md) |
| 更新 GitHub 项目首页 | [简体中文](../README.md) · [English](readme/en.md) | 两版一起更新功能事实、界面实拍和入口；图片与流程图放在 `docs/readme/`。界面设计先读 [AI 设计师工作规范](product/AI_DESIGNER_BRIEF.md)。 |

## 产物保存位置

| 目录或文件 | 维护什么 |
| --- | --- |
| [docs/HANDOFF.md](HANDOFF.md) | 当前可用能力、兼容重点、验收命令和接手顺序。 |
| [docs/mobile-migration/](mobile-migration/README.md) | 当前开发计划、步骤、任务依赖、状态和重试记录。 |
| [docs/product/](product/design.md) | 当前交互、主题、数据、Agent 协议及功能评审。 |
| [AI 设计师工作规范](product/AI_DESIGNER_BRIEF.md) | 新 UI 任务的角色、产品事实、逐步工作流、自检与失败重试规则。 |
| [docs/product/figures/](product/figures/) | 产品过程中的实拍、交互图和导出样例。证据在对应设计或进度记录中引用。 |
| [docs/archive/](archive/README.md) | 概念稿、旧评审、调研、早期原型和 PDF 的归档入口。 |
| [packages/contracts/](../packages/contracts/README.md) · [examples/](../examples/) | 跨端 Schema、行为基线和虚构测试数据。 |

更新开发步骤请改任务清单，完成或失败请登记进度。需要记录产品选择时更新对应设计；影响接手的变化同时写进摘要。
