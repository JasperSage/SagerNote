# SagerNote 画板 Web 验收

[独立 HTML 成品](../../prototype/iphone/index.html) · [手机打开方法](../../prototype/iphone/README.md)

![画板圈选、汇总、画板文字与自定义卡](figures/iphone-prototype.webp)

打开「画板」，长按空白圈住录音和截图，再点「汇总选区」。汇总卡可直接打开原件。需要改字时点「精修文字」。「添加」里有文字、文件和自定义类型，「列表」可以按标题、正文或字段找卡。

## 浏览器检查

- 独立 HTML 与本地 HTTP 都能启动画板。旧版只拷贝 HTML 时会找不到样式和脚本，当前版本已内嵌依赖。
- 回归覆盖双击聚焦、双指缩放、圈选、长按拖动和左右划，也保住搜索、Markdown 导出、删除恢复与附件原件。
- Chromium 和 Windows WebKit 都跑完独立 HTML 和本地 HTTP 回归。Chromium 实际播放导入的录音与视频。Windows WebKit 的相同文件以下载方式打开，验证与原件字节一致。iPhone Safari 真机手势、系统键盘及文件共享待验。
- 本机桥接检查从 UI 复制配置启动独立的 MCP stdio 进程，验证回写在画板出现，以及网页新内容立即可搜。

```sh
node prototype/iphone/smoke.cjs
node prototype/bridge/verify.cjs --browser
```

[Playwright 平台与媒体差异](https://playwright.dev/docs/browsers#webkit) · [桥接回归](../../prototype/bridge/README.md)
