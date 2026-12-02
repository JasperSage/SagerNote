# Agent 上下文与写入验证

需要 Python 3.10+ 和启用了 FTS5 的 SQLite。没有第三方包。仓库根目录运行：

```sh
python spikes/agent-context/verify.py
python spikes/agent-context/verify.py --demo
python spikes/agent-context/verify.py --bench 30000
```

覆盖五条语言指令、中文双字检索、权限和证据范围、版本冲突、幂等、立即可查、字节预算与游标续读。基准以磁盘 SQLite 建 30,000 条虚构证据，分别测高频词和低命中词。测试标识是进程内的授权模拟，不是发行的访问密钥。MCP、HTTP、OAuth、iPhone 与远程同步需另外集成。

2026-12-02 在本机磁盘 SQLite（SQLite 3.50.4）测得 12 项通过。30,000 条合成证据的索引初建约 3.7 秒。各操作执行 35 次，高频词「提交」查找 P95 75.27 ms，较少命中的「续费提醒」查找 P95 17.71 ms。高频查找单页正文峰值 1,194 UTF-8 字节。样例用重复文本构造，数字只覆盖本机数据层。真实多媒体和远程检索需另测。

定义与迁移边界见 [Agent 语言与接入](../../docs/product/agent-protocol.md) 和 [数据与 AI 技术设计](../../docs/product/data-design.md)。
