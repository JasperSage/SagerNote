# SagerNote

**SagerNote** 是一张能连接卡片的笔记画板。上下滚动浏览，打开大纲搜索定位。放进文字、图片、录音或视频，可以连线说明前后关系，也可以圈选后生成带来源的摘要。

## 直接试

下载 [单文件 Web](prototype/iphone/index.html)，用浏览器打开。在画板上直接画圈选卡片，按住卡片半秒再拖动排序。卡片右边的图标可以发起连线。 [手机打开方式](prototype/iphone/README.md)

在「添加」里导入一份 JSON 可以复用自定义字段。 [现场记录卡示例](examples/site-visit-card.json)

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
| 纵向滚动、大纲和连线 | [画板产品设计](docs/product/design.md) |
| 数据模型、迁移和索引 | [Canvas 数据](docs/product/data-design.md) |
| 短指令与 MCP 工具 | [Canvas DSL 与 MCP](docs/product/agent-protocol.md) |
| 截图和移动端验收 | [移动端 Web](docs/product/mobile-web.md) |
| 早期设计沿革 | [早期 PDF](docs/product/SagerNote-Design-Review.pdf) · [GitHub 调研](docs/research/github-projects.md) · [早期 Agent 演示](prototype/agent/README.md) |
