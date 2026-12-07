# 移动端迁移进度

## 2026-12-07 · BASE-01 续跑入口

- 迁移输入是包含本记录的提交。执行 `git log -1 --format=%H -- docs/mobile-migration/progress.md` 可定位本次交付，再运行 `git rev-parse HEAD` 记录实际接手起点。
- 平台为 Windows，使用 Node 24、Python、Chromium 与 Windows WebKit。共有 23 项任务，依赖顺序和引用路径已校验。新版 HTML 可直接通过 `file://` 打开。
- 已留存[手机四屏](../product/figures/mobile-overview-menu.webp)、[功能审计](../product/mobile-feature-audit.md)和[生成共享样例的脚本](../../packages/contracts/verify.cjs)。BASE-01 接手时按任务步骤提取样例，登记本机证据目录，再标记通过。
- 走查发现概览切换时标签跳位，以及流程中的现有来源被误判为已删除。已固定概览高度并修正来源查找。新版回归覆盖切换前后标签位置、原件打开和返回原节点。
- 原生任务均未开始。`IOS-01` 需要具备 Xcode 的 macOS 环境。先完成 BASE-01，同步登记审核过的基线与样例。之后 `BASE-02` 与 `IOS-01` 可并行。
