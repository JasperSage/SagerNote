# 画板 Web

下载或复制 [index.html](index.html)，用浏览器打开即可。

- 上下滚动画板，或打开「大纲」搜索并定位。
- 拖动卡片右侧手柄调整顺序。「连线」模式下可拖动手柄接到另一张卡，也可以点选两张卡。
- 圈选或多选后点「生成摘要」。点卡片查看来源、关联卡片或编辑。
- 「添加」可以放文字、文件和自定义卡片。「设置」可以导出画板或进入 AI 连接演示。真实 MCP 用 [本机桥接](../bridge/README.md)。

## 手机预览

在同一 Wi-Fi 的电脑上运行下面命令，手机浏览器打开 `http://电脑的局域网IP:8765/`。用完按 Ctrl+C 停止。不同访问地址各自保存浏览器数据。

```sh
python -m http.server 8765 --bind 0.0.0.0 --directory prototype/iphone
```

## 修改和验证

源码在本目录及 `core/canvas.js`、`core/flow.js`。浏览器测试使用 Playwright；可用 `PLAYWRIGHT_MODULE` 和 `CHROME_EXECUTABLE` 指定本机环境。

```sh
python prototype/iphone/pack.py
node prototype/iphone/smoke.cjs
```
