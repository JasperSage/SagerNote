# Web

`shell.html`、`style.css`、`prototype.js` 是页面入口。`gestures.js` 管触控，`elements.js` 渲染自定义字段，`outline.js` 管大纲视图，`export-pdf.js` 在浏览器生成 PDF，`storage.js` 管 IndexedDB。领域变更使用 `packages/canvas`。

在仓库根目录运行下面的命令。构建产物保留在 [独立 HTML](../../prototype/iphone/index.html)，下载后可以直接打开。完整浏览器测试需要 Playwright 和对应浏览器。

```sh
python apps/web/pack.py
node apps/web/smoke.cjs
```

[手机打开方式](../../prototype/iphone/README.md) · [跨端目录和契约](../../docs/architecture.md)
