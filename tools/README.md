# PDF 再生成

## 产品设计评审稿

用 Chrome 打开 `tools/design-review.html`，选择「打印 → 另存为 PDF」。启用背景图形，关闭页眉页脚，比例设为 100%，使用版面自带的页面尺寸。页面引用 `docs/product/figures/` 的设计图和交互图。评审稿是六页，生成后检查每页完整。可编辑的正文和数据方案分别在 [产品设计方案](../docs/product/design.md) 和 [数据与 AI 技术设计](../docs/product/data-design.md)。

## 早期产品计划

[概念阶段计划](../docs/archive/concept-plan.md) 和三页 PDF 一起归档。Python 排版脚本保留了版式和文字。需要重制阅读版时，更新脚本里的对应段落，生成后检查三页的流程图、项目链接和页脚。当前开发顺序见 [移动端迁移工作流](../docs/mobile-migration/README.md)。

```sh
python -m pip install reportlab==4.4.9
python tools/render_product_plan.py
```

脚本默认从 Windows 系统字体目录读取字体（由 WINDIR 环境变量定位），也可用 --font-dir 指定字体目录，用 --output 指定临时输出路径。原稿使用的字体文件是 msyh.ttc、msyhbd.ttc、simsun.ttc、simkai.ttf、georgia.ttf、georgiai.ttf，请使用本机合法取得的副本。仓库内已有渲染好的 PDF，直接阅读或继续开发只需要克隆仓库。

例如要输出到临时文件，可运行 `python tools/render_product_plan.py --font-dir /path/to/fonts --output /tmp/SagerNote-Product-Plan.pdf`。
