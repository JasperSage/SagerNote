# SagerNote 画板 Web

下载或复制 [index.html](index.html)，用浏览器打开。独立版带两段示例录音，页面可以直接运行。

- 「添加」里放文字、原件或自定义卡，也可直接把文字粘贴到空白画板。
- 圈住几张卡，点「汇总选区」。打开汇总卡可点回出处。需要调整措辞时用「精修文字」。
- 「列表」查找和筛选卡片。「设置」切换画板或下载画板数据。需要真实 Agent 回写时，打开 [本机桥接](../bridge/README.md) 的地址。

## 手机预览

同一 Wi-Fi 下运行下面命令，在手机浏览器打开 `http://电脑的局域网IP:8765/`。结束用 Ctrl+C 停止。不同浏览器和地址各自保存本地记录。

```sh
python -m http.server 8765 --bind 0.0.0.0 --directory prototype/iphone
```

## 修改和验证

源文件包括本目录的 HTML、CSS 和 JS，以及 `../../core/canvas.js`。开发测试需要 Playwright 和对应浏览器。环境可通过 `PLAYWRIGHT_MODULE` 指定包目录，用 `CHROME_EXECUTABLE` 指定 Chrome。

```sh
python prototype/iphone/pack.py
node prototype/iphone/smoke.cjs
```
