# SagerNote 开发接手摘要

2026-12-03 · 笔记与画板 Web MVP

## 从这里打开

下载或复制 [独立 HTML](../prototype/iphone/index.html)，用浏览器打开。一个文件包含界面、脚本和示例录音。旧版单独复制 HTML 会缺少四个文件，已复现。GitHub 源文件页用于查看源码，曾检查的 Pages 地址返回 404。手机文件预览若不运行脚本，按 [同局域网运行说明](../prototype/iphone/README.md) 打开本地网址。

## 当前产品形态

- **笔记**是首页。可以新建、编辑、搜索、删除恢复、导出 Markdown，添加图片、录音、网页和已有笔记的引用。
- **画板**展示同一批记录。有平移、缩放、长按移卡、长按空白圈选与点按多选。选中资料后点「整理成笔记」，生成可编辑草稿，保存后从列表打开仍带出处。
- **设置**有工作区、最近操作和「连接其他 AI」。默认只读，明确授权后才可写。Web 版整理与外部连接使用本地模拟。真实模型与网络工具仍属于后续集成。
- **文件和存储**。独立入口由 `prototype/iphone/pack.py` 从源码生成。用户直接打开成品。浏览器存储按访问地址和浏览器隔离。用户附件在当前环境内保存。修改 UI 时更新 [交互与验收说明](product/mobile-web.md)，用 `prototype/iphone/smoke.cjs` 复跑。

Chromium 与 Windows WebKit 的手机视口都通过六条流程。Chromium 已实际播放录音。Windows WebKit 内嵌录音无法播放时会提示并提供经校验的原件下载。

## 下一步

1. 用真实 iPhone 验证 Safari 打开、系统文件访问、边缘手势、软键盘与 VoiceOver。Web 的双引擎检查用于迁移前回归。
2. 用 SwiftUI 和 SQLite 迁移笔记、画板以及原件定位。保留稳定 ID、内容版本和引用，布局改动独立保存。
3. 以 [数据设计](product/data-design.md) 和 [AI 接入协议](product/agent-protocol.md) 为准，先接 Mac 本机 MCP / HTTP，再联调 ChatGPT 远程授权。

[交互和复现记录](product/mobile-web.md) · [离线打开与回归测试](../prototype/iphone/README.md) · [索引和权限验证](../spikes/agent-context/README.md)
