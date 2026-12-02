# 证据链的 SQLite 技术验证

在仓库根目录运行 `python spikes/evidence-store/verify.py`。需要 Python 3 和内置的 SQLite，无安装依赖。所有数据都是虚构样例，运行时创建内存数据库。

覆盖七个用例：选区外证据、坐标范围、重复采纳与撤销、移动与内容版本、删除后的引用、旧尝试的迟到响应、公开方子的字段投影。SQLite 外键约束让候选只能引用运行开始时记录的证据。

这是 [数据与 AI 技术设计](../../docs/product/data-design.md) 的可运行验证。原生 iPhone 中的文件恢复、真实转写、模型和 MCP、打包导入以及跨进程行为还需要集成测试。
