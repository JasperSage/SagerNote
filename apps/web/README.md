# Web

`shell.html`、`style.css`、`prototype.js` 是页面入口。`gestures.js` 管触控，`elements.js` 渲染自定义字段，`outline.js` 管大纲视图，`export-pdf.js` 在浏览器生成 PDF，`storage.js` 管 IndexedDB。领域变更使用 `packages/canvas`。

`markdown.js` 为阅读页、画板正文和编辑器预览提供统一渲染规则。`writing.js` 管编辑／预览切换、桌面并排预览、光标选区格式和键盘快捷键。桌面显示 Markdown 原文与即时预览；手机单屏切换编辑和预览。实现约束和验收见 [Markdown 编辑器设计](../../docs/product/markdown-editor.md)。构建产物包含固定版本的 Markdown 解析器及其许可证。 [浏览器依赖](vendor/README.md)

`library.js` 负责目录交互与备份预览，领域规则在 `packages/canvas/library.js`。`storage.js` 在 IndexedDB 同事务内保存代数和恢复点。 [资料库契约](../../packages/contracts/README.md)

资料库的「备份与恢复」提供两种格式：JSON 适合检查和自动化处理；`.sager.bundle` 使用共享 ZIP 契约携带附件，可在另一台设备预览后恢复为新文件夹。浏览器会在导出时从内联数据生成 SHA-256 侧车成员，导入时校验路径、ZIP 成员、CRC、附件摘要和版本。当前上限为单附件 8 MiB、唯一附件总计 32 MiB、4096 个附件、清单 4 MiB、压缩包 38 MiB。Web 本地仍将附件内联保存在 IndexedDB；资料包不是云同步或本机侧车存储。

`agent-selection.js` 管选区指令、导入差异预览和本机请求状态。共享的 `packages/canvas/selection.js` 校验选区与版本，并用同一套规则在 Web 和桥接上应用修改。

主题色值来自 `packages/design-tokens/themes.json` 与 `prism.json`，打包时嵌入单文件。外观选择保存在浏览器本地，页面使用系统字体。

在仓库根目录运行下面的命令。构建产物保留在 [独立 HTML](../../prototype/iphone/index.html)，下载后可以直接打开。完整浏览器测试需要 Playwright 和对应浏览器。

```sh
python apps/web/pack.py
node apps/web/smoke.cjs
node apps/web/review-smoke.cjs
```

[手机打开方式](../../prototype/iphone/README.md) · [跨端目录和契约](../../docs/architecture.md)
