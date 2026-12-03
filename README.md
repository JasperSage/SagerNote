# SagerNote

**SagerNote** 意为「更贤明、更聪明、更像贤者的笔记」。打开是一张画板。放进文字、截图、录音、视频和文件，圈住几张卡就能生成一张带出处的汇总。也可以授权本机 Agent，用短指令读、搜、写同一张画板。

## 直接试

下载 [单文件 Web](prototype/iphone/index.html)，用浏览器打开。先圈住示例里的录音和截图，点「汇总选区」，再从汇总点回原件。手机访问见 [打开方式](prototype/iphone/README.md)。

在「添加」里导入一份 JSON 可以复用自定义字段。 [现场记录卡示例](examples/site-visit-card.json)

## 与本机 Agent 共用画板

在安装 Node.js 24 或更新版本的电脑上，从仓库根目录运行下面的命令。打开提示的本机地址，在「设置 → 本机 MCP」选读取、新增或编辑权限，复制客户端配置。 [本机 MCP 使用说明](prototype/bridge/README.md)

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
| 产品能力、手势与闭环 | [画板优先的产品设计](docs/product/design.md) |
| 数据模型、迁移和索引 | [Canvas 数据](docs/product/data-design.md) |
| 短指令与 MCP 工具 | [Canvas DSL 与 MCP](docs/product/agent-protocol.md) |
| 截图和移动端验收 | [移动端 Web](docs/product/mobile-web.md) |
| 早期设计沿革 | [早期 PDF](docs/product/SagerNote-Design-Review.pdf) · [GitHub 调研](docs/research/github-projects.md) · [早期 Agent 演示](prototype/agent/README.md) |
