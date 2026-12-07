# 画板使用教程

[下载 ZIP](https://github.com/JasperSage/SagerNote/archive/refs/heads/main.zip) 并解压，然后用桌面浏览器打开 `prototype/iphone/index.html`。从 GitHub 单独下载时，可以打开 [文件页](index.html)，使用下载原始文件的按钮保存为 `index.html`。示例素材已打包进 HTML。

底部「资料库」浏览文件夹，旁边「新建」创建画板、文档或文件夹，也能导入原文件。资料右侧「…」负责重命名、标签和移动。

- 直划上下滚动，从侧边画圈选择卡片。选好后点「交给 Agent」，写下要求。单文件页面可以复制指令，将 Agent 返回的 JSON 粘贴回来预览并更新原卡。 [本机 MCP 直接写回](../bridge/README.md)
- 按住卡片，等进度条走完再拖动。点文字卡片直接阅读，顶部可以编辑。画板上的「查看」可展开或收起所有正文。编辑器支持 Markdown 输入和预览。
- 概览可读要点、搜索卡片、按主题查来源、看前置和后续。文件菜单可导出 PDF。
- 点卡片右侧的连线图标，再点目标。也可以从图标直接拖到目标。点左侧图标查看和修改已有连线。
- 在画板里点「添加」，可以放文字、导入文件或打开自定义卡片类型。画板上的「查看」提供卡片列表和排序，设置从资料库菜单进入。

## 备份与换设备

进入「资料库 → … → 备份与恢复」，点「导出资料库」，将含已保存内容和原件的 `.sager.json` 放在另一台设备也能访问的位置。在新浏览器的同一菜单导入该文件并预览恢复。浏览器和访问地址各有自己的本地数据。 [完整备份与恢复说明](../../docs/product/library.md#备份与恢复)

## 手机预览

在同一 Wi-Fi 的电脑上运行下面命令，手机浏览器打开 `http://电脑的局域网IP:8765/`。用完按 Ctrl+C 停止。不同访问地址各自保存浏览器数据。

```sh
python -m http.server 8765 --bind 0.0.0.0 --directory prototype/iphone
```

## 修改和验证

源码在 [Web 工程](../../apps/web/README.md) 与 `packages/canvas`，本目录保留单文件体验入口。浏览器测试使用 Playwright，可用 `PLAYWRIGHT_MODULE` 和 `CHROME_EXECUTABLE` 指定本机环境。其他开发任务从 [文档索引](../../docs/README.md) 查找对应文件。

```sh
python apps/web/pack.py
node apps/web/smoke.cjs
```
