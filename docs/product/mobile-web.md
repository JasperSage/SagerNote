# 纵向画板原型

[独立 HTML](../../prototype/iphone/index.html) · [手机打开方式](../../prototype/iphone/README.md)

![默认圈选、长按抬起、连线图标和连线详情](figures/iphone-prototype.webp)

打开画板后直接画圈。直划可以上下滚动。按住卡片半秒，出现「可拖动」后再移动。右侧的连线图标支持点按和拖动，点已有线路上的左侧图标可定位卡片、更换起点或终点，也可以移除连线。

## 验收

- 检查独立 HTML 和本地 HTTP，覆盖默认圈选、直划滚动、长按抬起、卡片跟手和插入线、直接拖线、图标改线与撤销。保留大纲、循环防护和刷新恢复回归。
- 回归圈选生成摘要、编辑及来源回查、音视频、自定义类型导入和画板包。Windows WebKit 可下载原录音和视频。iPhone Safari 真机待验。
- 本机 MCP 回归覆盖排列权限、版本冲突、浏览器即时看到新增和移除的连线，以及内容编辑和搜索。

```sh
node prototype/iphone/smoke.cjs
node prototype/bridge/verify.cjs --browser
```

[本机桥接验收](../../prototype/bridge/README.md)
