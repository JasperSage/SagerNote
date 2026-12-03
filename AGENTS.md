# SagerNote 协作说明

- 开始先读 `docs/HANDOFF.md`。跨端目录见 `docs/architecture.md`，产品交互和数据约定见 `docs/product/`。
- 产品名统一写 **SagerNote**，移动端优先。直划上下滚动，画圈选择卡片，持续按住约 320 ms 可拖动。主题维护在 `packages/design-tokens`。
- Web 源码在 `apps/web`。共用规则在 `packages/canvas`。增加跨端字段时一起更新 `packages/contracts` 的 Schema、样例和验收。
- 内容、引用、附件与顺序独立保存。Agent 调整连线和顺序需要单独授权。
- 仓库使用虚构素材。个人数据存本机或用户指定的服务。每次可交接的更新同步接手摘要和验收脚本。
