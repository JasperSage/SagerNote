# SagerNote Web MVP

**下载或复制 [index.html](index.html)，用浏览器打开即可。** 这个单文件包含界面、逻辑和可播放的示例录音。运行时不需要安装依赖或构建。GitHub 的文件页用于看源码。在 GitHub 上请使用文件页的下载按钮，再打开下载好的文件。

## 怎么试

1. 进来先看「笔记」。点「新建笔记」写标题和正文。可以搜索、继续修改、删除后恢复，或者导出 Markdown 文字副本。
2. 在一条笔记里点「添加附件」。可导入图片、录音和链接，也可引用已有记录。打开附件后可看图、播放录音、打开网页或下载原文件。若浏览器无法播放，可将原录音交给系统播放器。
3. 点底部「画板」。拖空地平移、两指缩放、长按卡片移动。长按空白后画圈，或者点「多选」逐张选中。选中录音和截图，点「整理成笔记」，改完后保存。打开新笔记可回到原件。
4. 在「设置」切换到「我的笔记」可从空白开始。也可在「连接其他 AI」模拟只读、读写、断开。授权模拟随页面结束。整理草稿走本地规则。

数据保存在当前浏览器与打开地址对应的存储空间。把文件复制到别处，或从本地文件换成网址时，浏览器可能使用另一份存储。网页预览不能代替备份。

## 手机上怎么打开

如果 iPhone 的「文件」或聊天工具只显示静态预览，推荐在同一可信 Wi-Fi 上用手机浏览器访问电脑开的临时本地网址。在仓库根目录运行：

```sh
python -m http.server 8765 --bind 0.0.0.0 --directory prototype/iphone
```

在手机浏览器打开 `http://电脑的局域网IP:8765/`。用完在电脑按 Ctrl+C 停止。这一步只为了跨设备预览。

## 维护与回归测试

源文件是 `shell.html`、`style.css`、`model.js`、`gestures.js` 和 `prototype.js`。修改源文件后运行 `python prototype/iphone/pack.py`，更新可直接打开的 `index.html`。这是维护步骤，使用者拿成品即可。

[smoke.cjs](smoke.cjs) 使用 Playwright 验证六条完整流程和启动故障提示，同一套测试运行单独拷贝的 HTML 和本地 HTTP。测试时需要开发机可加载 Playwright 以及其 Chromium、WebKit。可用 `PLAYWRIGHT_MODULE` 指向已安装的包，用 `CHROME_EXECUTABLE` 指定本机 Chrome，然后运行：

```sh
node prototype/iphone/smoke.cjs
```

[故障复现与移动端交互说明](../../docs/product/mobile-web.md)
