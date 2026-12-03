# SagerNote 协作说明

- 开始先读 `docs/HANDOFF.md`。产品与手势见 `docs/product/design.md`，接口和数据见 `docs/product/agent-protocol.md`、`docs/product/data-design.md`。
- 统一产品名 **SagerNote**。iPhone 优先，macOS 和开发机验证本地 Agent。默认入口是画板。先保证摆放卡片、圈选、直接汇总、回原件，精修文字在详情入口。
- 卡片类型使用 JSON 声明。本机 Agent、画板、列表引用同一个卡片版本。布局变化独立保存。
- 仓库示例使用虚构素材。真实内容和授权凭据保存在本机或用户单独指定的服务。
- 每个可交接里程碑更新接手摘要与对应的回归脚本。
