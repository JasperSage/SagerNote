# SagerNote 开发接手摘要

2026-12-02 · 移动端 Web 验证

## 当前状态

[移动端 Web](../prototype/iphone/index.html) 可直接离线打开。画布已接通采集、手势、出处核对和 Agent 模拟写回。材料与活动在浏览器允许时保存到本机。已完成 [移动端交互规范](product/mobile-web.md)、[产品交互](product/design.md)、[Agent 协议](product/agent-protocol.md)、[数据与索引](product/data-design.md) 和 [评审稿](product/SagerNote-Design-Review.pdf)。实际模型、MCP / HTTP、媒体索引和原生 iOS 工程待集成。

## 已定主线

- **同一画布，两条路径。** iPhone 圈选素材后，用户核对出处再采纳。也可授权当前板，请外部 Agent 检索、直接写回。写入者、引用、版本与活动可见。用户可撤销和接管。
- **手机交互优先。** 点卡查看详情。长按空白圈选，拖空白平移。第二指取消进行中的手势并开始缩放。多选提供点按入口。长按卡片移动只改坐标。
- **五条短指令。** `outline`、`find`、`open`、`add`、`edit`。MCP 与 HTTP 共用命令处理。模型 API Key 与外部访问令牌分开。SQLite FTS5 按中文双字词增量维护，预算内提要、命中片段和按 ID 续读分开。
- **先可用，再接平台。** Web 使用固定规则做提炼、模拟 Agent 授权与调用，保存真实导入文件。首发仍以公开访谈样例验证查证据、写回、复用方子。

## 下一阶段

1. 先在真实 iPhone Safari 验证圈选、双指、边缘手势、VoiceOver 和文件选择。Web 交互文档记录了入口和需验收的状态。
2. 逐项迁移到 SwiftUI、SQLite 和沙盒文件。先用样例跑通采集、定位原话与杀进程恢复，再接真实本地转写和模型。
3. 用 SQLite 验证约束共享命令核。先以 Mac 本地桥接 Cursor 和本机 HTTP，再联调获准的 ChatGPT 远程 MCP / OAuth。

[Web 运行说明](../prototype/iphone/README.md) · [Agent 上下文验证](../spikes/agent-context/README.md) · [证据链验证](../spikes/evidence-store/README.md)
