# 产品计划 PDF 再生成

[产品计划 Markdown](../docs/product/plan.md) 用于编辑和接手。Python 排版脚本保留了三页 PDF 的版式和文字。修改计划并需要同步阅读版时，更新脚本里的对应段落，重新生成 PDF，再检查三页的流程图、项目链接和页脚。

```sh
python -m pip install reportlab==4.4.9
python tools/render_product_plan.py
```

脚本默认读取 Windows 的 `C:/Windows/Fonts`，也可用 `--font-dir` 指定字体目录，用 `--output` 指定临时输出路径。原稿使用的字体文件是 `msyh.ttc`、`msyhbd.ttc`、`simsun.ttc`、`simkai.ttf`、`georgia.ttf`、`georgiai.ttf`，请使用本机合法取得的副本。仓库内已有渲染好的 PDF，直接阅读或继续开发只需要克隆仓库。

例如要输出到临时文件，可运行 `python tools/render_product_plan.py --font-dir /path/to/fonts --output /tmp/SagerNote-Product-Plan.pdf`。
