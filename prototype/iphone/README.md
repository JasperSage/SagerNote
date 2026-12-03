# 画板 Web

下载或复制 [index.html](index.html)，用浏览器打开即可。

点顶部「资料库」新建资料、移动到文件夹、设置标签或另存整个库。即使是同一台设备，浏览器换地址也会有自己的本地数据。 [备份与恢复](../../docs/product/library.md)

- 直划上下滚动，横向或斜向起笔画圈选卡片。也可点「圈选」或「多选」，选好后点「生成摘要」。
- 按住卡片，等进度条走完再拖动。点文字卡片直接阅读，顶部可以编辑，也可以在画板一键展开全部正文。编辑器支持 Markdown 输入和预览。
- 大纲可查看要点、搜索目录、看导图和流程图，也可以导出 PDF。
- 点卡片右侧的连线图标，再点目标。也可以从图标直接拖到目标。点左侧图标查看和修改已有连线。
- 「添加」可以放文字、文件和自定义卡片。「设置」可以导出画板或进入 AI 连接演示。真实 MCP 用 [本机桥接](../bridge/README.md)。

## 手机预览

在同一 Wi-Fi 的电脑上运行下面命令，手机浏览器打开 `http://电脑的局域网IP:8765/`。用完按 Ctrl+C 停止。不同访问地址各自保存浏览器数据。

```sh
python -m http.server 8765 --bind 0.0.0.0 --directory prototype/iphone
```

## 修改和验证

源码在 [Web 工程](../../apps/web/README.md) 与 `packages/canvas`，本目录保留单文件体验入口。浏览器测试使用 Playwright，可用 `PLAYWRIGHT_MODULE` 和 `CHROME_EXECUTABLE` 指定本机环境。

```sh
python apps/web/pack.py
node apps/web/smoke.cjs
```
