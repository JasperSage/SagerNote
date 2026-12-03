# 纵向画板原型

[独立 HTML](../../prototype/iphone/index.html) · [手机打开方式](../../prototype/iphone/README.md)

![纵向画板、连接模式、大纲和卡片关联](figures/iphone-prototype.webp)

从画板顶部的「大纲」搜索卡片。点结果回到画板。拖动右侧手柄可以重排，进入「连线」后，拖住同一个位置即可连接两张卡。点「排序 → 自动排序」将前置卡片放到后续之前。卡片详情里的按钮叫「编辑」。

## 验收

- 检查独立 HTML 和本地 HTTP，含窄屏横向边界、纵向滚动、大纲搜索定位、拖动排序、拖动连线、更换终点、循环防护和刷新恢复。
- 回归圈选生成摘要、编辑及来源回查、音视频、自定义类型导入和画板包。Windows WebKit 可下载原录音和视频。iPhone Safari 真机待验。
- 本机 MCP 回归覆盖排列权限、版本冲突、浏览器即时看到新增和移除的连线，以及内容编辑和搜索。

```sh
node prototype/iphone/smoke.cjs
node prototype/bridge/verify.cjs --browser
```

[本机桥接验收](../../prototype/bridge/README.md)
