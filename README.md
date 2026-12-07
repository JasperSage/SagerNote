# SagerNote

**SagerNote** 是一张能连接卡片的笔记画板。把文字、录音、图像与文件放在一起。从「概览」先看带来源的要点，也可以查卡片、按主题浏览或沿着流程看前后关系。

## 直接试

下载 [单文件 Web](prototype/iphone/index.html)，用浏览器打开。画圈选卡片，按住卡片等进度条走完再拖动。卡片右边的图标可以发起连线。 [手机打开方式](prototype/iphone/README.md)

手机底部「资料库」浏览文件夹并新建资料。回到画板后，「添加」可以写文字、加文件或写笔记。笔记能引用资料库中的文档和原件。「备份与恢复」能把整个库另存为一个带原件的文件。 [资料库使用说明](docs/product/library.md)

从画板边缘画圈，或点「选择」逐张点选，再点「交给 Agent」并写明修改要求。取消勾选的卡片仅供参考。Agent 可以直接写回获准修改的原卡。单文件页面可复制指令、粘贴修改并预览应用。当前画板有记录时，可点「Agent 请求」找回。 [圈选与编辑流程](docs/product/design.md)

点文字卡片直接读正文，也可以在画板展开全部文字。阅读页顶部能进入编辑，编辑器可切换 Markdown 原文与排版预览。 [阅读与编辑截图](docs/product/figures/markdown-reading.webp)

「文件菜单」提供重命名、移动、导出和回收。「资料库菜单 → 设置 → 外观」可切换云白、森绿、深海和棱镜四套主题。 [手机主题预览](docs/product/figures/themes-mobile.jpg)

「添加 → 卡片类型…」支持导入 JSON 字段定义或完整卡片。大纲的「用 AI 分析」可以分批导出带版本的摘录，交给 Agent 汇总后导回带来源的分析。 [决策卡示例](examples/decision-element.json) · [样例 PDF](docs/product/figures/outline-example.pdf)

## 与本机 Agent 共用画板

在安装 Node.js 24 或更新版本的电脑上，从仓库根目录运行下面的命令。打开本机地址，在「资料库菜单 → 设置 → 连接 Agent」选择资料的访问范围，再复制客户端配置。 [本机 MCP 使用说明](prototype/bridge/README.md) · [SagerNote Skill](.agents/skills/sagernote/SKILL.md)

```sh
node prototype/bridge/bridge.cjs serve
```

## 换设备继续开发

```sh
git clone https://github.com/JasperSage/SagerNote.git
cd SagerNote
```

| 内容 | 入口 |
| --- | --- |
| 当前进展、验收和下一步 | [接手摘要](docs/HANDOFF.md) |
| 原生迁移的功能优先级与执行循环 | [功能审计](docs/product/mobile-feature-audit.md) · [迁移工作流](docs/mobile-migration/README.md) · [逐项任务](docs/mobile-migration/tasks.json) |
| 当前体验问题、优先级与下一版手机布局 | [产品体验评审与走查实拍](docs/product/ux-review-2026-12-04.md) |
| 评审后的实现、验证与待判断事项 | [实现记录](docs/product/review-implementation.md) |
| 多端目录、共享与平台职责 | [跨平台架构](docs/architecture.md) |
| 文件夹、标签、备份和回收 | [本地资料库](docs/product/library.md) |
| 纵向画板、Prism 主题和要点设计 | [画板产品设计](docs/product/design.md) · [主题与信息阅读](docs/product/prism.md) |
| 数据模型、迁移和索引 | [Canvas 数据](docs/product/data-design.md) |
| 自定义卡片、画板和分析 JSON | [JSON 契约](packages/contracts/README.md) |
| 短指令与 MCP 工具 | [Canvas DSL 与 MCP](docs/product/agent-protocol.md) |
| 截图和移动端验收 | [移动端 Web](docs/product/mobile-web.md) |
| 早期设计沿革 | [早期 PDF](docs/product/SagerNote-Design-Review.pdf) · [GitHub 调研](docs/research/github-projects.md) · [早期 Agent 演示](prototype/agent/README.md) |
