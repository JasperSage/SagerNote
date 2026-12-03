# SagerNote

**SagerNote** 是一张能连接卡片的笔记画板。把文字、录音、图像与文件放在一起。大纲先看带来源的要点，还能切换目录、思维导图和流程图，或导出 PDF。

## 直接试

下载 [单文件 Web](prototype/iphone/index.html)，用浏览器打开。画圈选卡片，按住卡片等进度条走完再拖动。卡片右边的图标可以发起连线。 [手机打开方式](prototype/iphone/README.md)

点文字卡片直接读正文，也可以在画板展开全部文字。阅读页顶部能进入编辑，编辑器可切换 Markdown 原文与排版预览。 [阅读与编辑截图](docs/product/figures/markdown-reading.webp)

「添加 → 导入类型」支持导入 JSON 字段定义或完整卡片。大纲的「用 AI 分析」可以把带版本的摘录交给 Agent，再导回带来源的分析。 [决策卡示例](examples/decision-element.json) · [样例 PDF](docs/product/figures/outline-example.pdf)

## 与本机 Agent 共用画板

在安装 Node.js 24 或更新版本的电脑上，从仓库根目录运行下面的命令。打开本机地址，在「设置 → 连接 AI」复制客户端配置。调整顺序和连线有单独的授权选项。 [本机 MCP 使用说明](prototype/bridge/README.md)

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
| 多端目录、共享与平台职责 | [跨平台架构](docs/architecture.md) |
| 纵向画板、Prism 主题和要点设计 | [画板产品设计](docs/product/design.md) · [主题与信息阅读](docs/product/prism.md) |
| 数据模型、迁移和索引 | [Canvas 数据](docs/product/data-design.md) |
| 自定义卡片、画板和分析 JSON | [JSON 契约](packages/contracts/README.md) |
| 短指令与 MCP 工具 | [Canvas DSL 与 MCP](docs/product/agent-protocol.md) |
| 截图和移动端验收 | [移动端 Web](docs/product/mobile-web.md) |
| 早期设计沿革 | [早期 PDF](docs/product/SagerNote-Design-Review.pdf) · [GitHub 调研](docs/research/github-projects.md) · [早期 Agent 演示](prototype/agent/README.md) |
