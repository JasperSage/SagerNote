<h1 align="center">SagerNote</h1>

<p align="center"><strong>把零散资料整理成一份能回查的笔记。</strong></p>

<p align="center">
  <a href="https://github.com/JasperSage/SagerNote/archive/refs/heads/main.zip"><strong>下载 Web 原型</strong></a>
  · <a href="#上手教程">上手教程</a>
  · <a href="docs/README.md">开发文档</a>
  · <a href="docs/readme/en.md" lang="en">English</a>
</p>

<p align="center">
  <a href="docs/product/mobile-web.md"><img src="docs/readme/cover.jpg" alt="SagerNote 的访谈画板，左边是连着原始资料的卡片，右边是手机上的依赖流程" width="880"></a>
</p>

访谈结束，把录音、截图和笔记放到同一张画板。写下发现，附上来源。下次回看，可以从结论直接打开那张截图或录音。

- **把关系画清楚。** 纵向浏览卡片，拖动排顺序，用连线标出哪张卡必须先完成。概览可以读要点、找卡片、看主题和查前后依赖。
- **把一小段工作交给 Agent。** 圈选几张卡，写下要改什么，指定哪些只供参考。确认改动后，把修改写回原卡。
- **把资料带走。** 文件夹管理画板、Markdown 文档和原件。资料可在浏览器本地保存，也可导出含原件的整库备份。

## 上手教程

1. [下载 ZIP](https://github.com/JasperSage/SagerNote/archive/refs/heads/main.zip) 并解压，在桌面浏览器打开 `prototype/iphone/index.html`。示例已经内置。 [手机打开方式](prototype/iphone/README.md#手机预览)
2. 进入「资料库 → 访谈示例」。点「概览 → 流程」，在「查看卡片」选择「表单提交：访谈记录」。点「引用来源」下的「提交结果页」看示例截图，返回后可以接着读同一条流程。
3. 回到「资料库 → 我的画板」，用「添加 → 写文字」记下一条发现。点刚写好的卡片即可阅读，点「编辑」可修改 Markdown。

[更多画板用法](prototype/iphone/README.md) · [备份与恢复](docs/product/library.md#备份与恢复)

## 和 Agent 一起改笔记

| 方式 | 怎么用 |
| --- | --- |
| 文件交换 | 在画板点「选择」或从边缘画圈，点「交给 Agent」并复制指令。将 Agent 返回的 JSON 粘贴回页面，依次点「预览修改」「应用修改」。 |
| 本机 MCP | 使用 Node.js 24+ 在仓库根目录运行下面的命令。打开终端给出的地址，从「资料库 → … → 设置 → 连接 Agent」选择权限，复制配置到支持 MCP 的客户端。 |

```sh
node prototype/bridge/bridge.cjs serve
```

[本机 MCP 教程](prototype/bridge/README.md) · [Agent 使用说明](.agents/skills/sagernote/SKILL.md)

## 开发与反馈

Web 原型和本机 MCP 已可体验。原生版计划从 iOS 开始，Android 和 macOS 共用数据契约。换设备或交给另一个模型时，从开发文档按任务查找设计、源码和验收。 [文档索引](docs/README.md) · [开发计划与逐项验收](docs/mobile-migration/README.md)

遇到问题时，可附上设备、浏览器和复现步骤。 [提交 Issue](https://github.com/JasperSage/SagerNote/issues/new)
