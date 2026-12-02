# SagerNote 开发接手摘要

2026-12-02 · 外部 Agent 接入修订

## 当前状态

完成 [产品交互](product/design.md)、[Agent 协议](product/agent-protocol.md)、[数据与索引](product/data-design.md)、[PDF 评审稿](product/SagerNote-Design-Review.pdf)。可用离线原型分别演示圈选复盘和 Agent 授权写回。两个原型使用虚构素材。SQLite 验证已覆盖双字中文查询、范围隔离、立即可查、版本冲突、幂等重放、重开恢复和分段续读。实际客户端认证、MCP / HTTP 服务、媒体索引和原生 App 待实现。

## 已定主线

- **两条路径，共用一份画布。** iPhone 圈选素材后走内置提炼，用户核对并采纳。也可以授权一张画布，外部 Agent 直接检索、追加建议或笔记。写入区显示出处、客户端、时间和活动，支持撤销与接管。编辑仅限该连接创建且未接管的卡，版本必须匹配。
- **五条短指令。** `outline` 读提要，`find` 找片段，`open` 取出处，`add` 追加，`edit` 按版本编辑。MCP 和 HTTP 都走一套命令处理。模型 API Key 与外部访问令牌分开。
- **先索引，按需取上下文。** SQLite＋原件，FTS5 用中文双字词。文本写入与索引同一事务。转写/OCR 依来源版本增量。每页有条数、字节预算和可续读游标。远程共享只有一个可写主库。
- **首发闭环。** 一份虚构访谈画布和一张公开「方子」，让新用户先读证据、写回、再搜到。保留 iPhone 访谈复盘的 60 秒首测，增加 3 分钟 Agent 接入与第一张有效写回。

## 下次从哪里开发

1. 先运行 `python spikes/agent-context/verify.py` 和 `python spikes/evidence-store/verify.py`。以合成样例定义共享素材 ID、出处、SQLite 写服务和 iPhone 最小画布。
2. macOS 本机桥接先在 Cursor 验证读、追加和权限回收，并给脚本做回环 HTTP 入口。先用测试板验证写后立即可查、接管和过期冲突。
3. 再在获准的 ChatGPT 网页工作区联调远程 MCP / OAuth。验证脱离本机后的存储主体、网络、客户端确认和 iPhone 共享画布访问。

[Agent 演示](../prototype/agent/README.md) · [iPhone 交互](../prototype/iphone/README.md) · [验证与基准命令](../spikes/agent-context/README.md)
