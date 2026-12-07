# SagerNote 协作说明

- 开始先读 `docs/HANDOFF.md`，再按 `docs/README.md` 的任务索引打开对应设计、源码和验收。
- 做桌面迁移先读 `docs/HANDOFF.md`、`docs/desktop-migration/windows-implementation.md` 和 `docs/desktop-migration/tasks.json`；当前 Windows 桌面主线复用 Web 与本机 MCP/SQLite。手机端继续按 `docs/mobile-migration/android-implementation.md` 和 `docs/mobile-migration/tasks.json` 维护 Android、iOS、macOS 顺序。每次完成或重试后在对应 `progress.md` 登记结果、验证证据和下一项。
- 所有新功能和修复都按 [跨端路线图](docs/platform-migration/README.md) 对照 Web、Android、iOS、macOS、Windows 状态；同一业务能力尽量保持数据、Agent 权限和关键行为一致。暂时缺失的平台要标记待办与下一步，平台系统限制要写明替代流程。更新实现时同步 `docs/platform-migration/coverage.json`，不能仅改其中一个平台后把功能标成全端完成。
- 公开仓库只放虚构样例和可复现的界面图。不得提交用户笔记、数据库/备份、API Key、访问令牌、签名证书或本机路径；本机运行 `python scripts/check_sensitive_data.py`，CI 会重复扫描。发现疑似凭证时只报告文件路径和规则名，不在日志或聊天中回显内容。
- 产品名统一写 **SagerNote**，手机优先。Web 默认纵向滚动，约 320 ms 长按卡片可拖动，画圈选择由画板手势处理；Android 当前按原生长按选择、系统触觉和纵向流程列表实现。主题和文字层级维护在 `packages/design-tokens` 和 `docs/product/prism.md`，遵循平台字体与无障碍字号。
- Web 源码在 `apps/web`。共用规则在 `packages/canvas`。增加跨端字段时一起更新 `packages/contracts` 的 Schema、样例和验收。
- 文件夹、画板、文档、原文件的目录关系在 `packages/canvas/library.js`。维护导入和恢复时保留原库及旧版本文档，跨资料读取须校验当前授权范围。
- 内容、引用、附件与顺序独立保存。新增来源不自动产生依赖，旧连线保留。跨资料引用带资料库、资料和目标卡 ID，完整备份恢复时重映射，单板导入时不能误指向其他资料库。
- 圈选产生选区。Agent 请求中的 `targets` 是可修改卡片，其余选中卡片仅供参考。写入前校验全部选区版本与连接权限，调整连线和顺序需额外授权。Web 和 MCP 共用 `packages/canvas/selection.js`。
- 仓库使用虚构素材。个人数据存本机或用户指定的服务。每次可交接的更新同步接手摘要和验收脚本。
