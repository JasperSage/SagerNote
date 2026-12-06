# SagerNote 开发接手摘要

2026-12-06 · 评审改进与多主题外观

[体验评审](product/ux-review-2026-12-04.md)的五项关键问题已修复，目录搜索、跨资料引用、草稿恢复、手机流程视图及桌面并排阅读已实现。兼容边界和待判断事项见[实现记录](product/review-implementation.md)。 [当前主题实拍](product/figures/themes-mobile.jpg)

- 默认使用浅色「云白」，可在「设置 → 外观」切换「森绿」「深海」和原有「棱镜」。主题选择存于当前浏览器，字体使用平台系统字体。 [主题和截图](product/prism.md)
- [独立 Web](../prototype/iphone/index.html) 可直接打开。源码在 [`apps/web`](../apps/web/README.md)，原生工程入口在 `apps/ios`、`apps/android`、`apps/macos`。主题和 Schema 供各端共用。 [目录与职责](architecture.md)
- 手机底部固定「画板」「资料库」和随页面变化的「添加／新建」。首次打开是个人画板，示例仍在资料库。原有 `A/B/P` 资料沿用 ID。归档格式为 `sagernote.library@1`，旧画板包也能导入。
- IndexedDB 和 SQLite 保存校验代数，保留最近最多三个恢复点。恢复备份默认放到新文件夹。跨设备迁移或防止存储清理时，另存完整 `.sager.json`。
- 默认纵向滚动，从画板边缘向任一方向起笔圈选，多次圈选可累加。按住卡片约 320 ms 有进度条，完成后可拖动。流程图聚焦当前卡片，支持打开来源并返回。
- 圈选后可「交给 Agent」，可取消勾选只读参考卡。请求按 ID 在当前浏览器持久化。MCP 使用 `sager_selection` 核对范围和版本后写回，静态 HTML 粘贴 JSON 并预览后应用。排序和连线需额外排列权限。 [交互流程](product/design.md) · [修改契约](../packages/contracts/selection-edit.v1.schema.json)
- 点文字卡片直接阅读，顶部可编辑，保存回阅读页。画板菜单的「展开文字」在卡片内显示全部正文。读、写、预览共用 `cards.body` 中的 Markdown 原文，预览按需生成。 [手势与 Markdown](product/design.md)
- 版本化的 Canvas、Element、Insight 契约在 `packages/contracts`。类型版本、卡片内容版本和关系版本独立。自定义卡片与 AI 分析都支持导入、预览和采用。旧数据可继续读取。
- [本机 MCP](../prototype/bridge/README.md) 可授权一份资料、一个文件夹或全库，提供跨资料查找、版本化上下文、原件分页与目录整理。 [Agent Skill](../.agents/skills/sagernote/SKILL.md)
- 后续优先在 iPhone 真机验手势与分享，再按共享样例建立原生工程。托管 ChatGPT MCP、内置模型接入和跨端增量同步待集成。

```sh
python apps/web/pack.py --check
node packages/contracts/verify.cjs
node apps/web/smoke.cjs
node apps/web/review-smoke.cjs
node prototype/bridge/verify.cjs --browser
```

改动 Web 或共用 JS 后先运行 `python apps/web/pack.py`。浏览器测试需要 Playwright。安装 `jsonschema` 后可运行 `python packages/contracts/verify.py` 检查标准 Schema。

[产品和主题](product/prism.md) · [截图与样例 PDF](product/mobile-web.md) · [数据设计](product/data-design.md) · [MCP 命令](product/agent-protocol.md)
