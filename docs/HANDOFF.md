# SagerNote 开发接手摘要

2026-12-08 · 五端迁移主线（Web、Android、iOS、macOS、Windows）

接手后按 [文档索引](README.md) 查对应任务的设计、源码和验收。当前先读 [Windows 迁移进度](desktop-migration/progress.md)，再按 Windows [执行计划](desktop-migration/windows-implementation.md) 与 [任务清单](desktop-migration/tasks.json) 接着做。

## 当前桌面主线

Windows 应用从 [Windows 执行计划](desktop-migration/windows-implementation.md) 与 [任务清单](desktop-migration/tasks.json) 接手，逐项记录在 [Windows 进度](desktop-migration/progress.md)。技术边界是 Tauri 2 原生窗口 + 随包 Node 24 运行时；桌面 UI 复用 Web 源码，桥接继续使用 `prototype/bridge` 和 `packages/canvas`，本机资料库保持 `%USERPROFILE%\\.sagernote\\canvas.sqlite`，外部 Agent 通过 stdio MCP 连接同一文件。桌面端不创建平行 Schema、数据库或 Agent 协议。

Windows 开发版已在本机编译并实际打开，Node bridge 使用隔离的开发数据库；共享契约、桥接权限、Chromium 端到端流程、Rust 检查均通过。Node 24.23.0 与 NSIS 3.13 已在本机完成 Release 构建；安装程序在隔离用户目录启动成功。安装版随包 Node/MCP 对临时资料库完成只读权限检查、直接新增/编辑/读回；独立 MCP 进程修改应用使用的隔离资料库后，已在无需重启的安装版窗口确认新增卡片和「查看更新」提示。桌面 SQLite 关闭重开、恢复点和 `.sager.json` 导入也已纳入隔离回归。GitHub [Windows run #2](https://github.com/JasperSage/SagerNote/actions/runs/47799933652) 已通过并发布 [Windows 预览版](https://github.com/JasperSage/SagerNote/releases?q=windows-preview)。当前清单进入 `WIN-04` 原生窗口多尺寸与系统 DPI 人工复核，详见[Windows进度](desktop-migration/progress.md)和[执行计划](desktop-migration/windows-implementation.md)。开发机默认 Node 16，因此旧版共享脚本和桌面开发需显式使用 Node 22.22.1，安装包由 Node 24.23.0 构建。

Markdown 编辑器与通用弹层已完成一轮改版：桌面使用原文加即时预览，手机切换编辑和预览；格式栏支持常见 Markdown 和快捷键。通用弹层在当前可见视口居中，软键盘变化时同步调整位置。实现和测试入口见[编辑器设计](product/markdown-editor.md)。本地 Chromium/WebKit、桌面多尺寸、数据恢复及随包 MCP 回归通过；实际原生窗口多尺寸和系统 DPI 人工复核仍待做。

[功能审计](product/mobile-feature-audit.md)列出 Web 已验证的闭环和原生首发缺口。[Android 执行计划](mobile-migration/android-implementation.md)是当前原生唯一主线；[任务清单](mobile-migration/tasks.json)按 `BASE-01 → ANDROID-01…10 → iOS → macOS` 排列。新设备先读本文件、[迁移进度](mobile-migration/progress.md)和[工程说明](../apps/android/README.md)，再依任务记录接着做。失败时更新进度和[决策日志](product/android-decisions.md)。此前的草稿、跨资料引用和桌面并排阅读见[实现记录](product/review-implementation.md)。

最新推送提交为 [`41a5a57`](https://github.com/JasperSage/SagerNote/commit/41a5a575282997d1c399d6c2fe5a67a9b9b45783)。Android [run #30](https://github.com/JasperSage/SagerNote/actions/runs/47860882824) 的 Kotlin/JVM 与 APK 通过，Compose E2E 失败原因是新测试误查 `迁移附注`，fixture 实际字段 key 为 `migration_note`，断言已修正；媒体引用也改为按原件卡 ID/rev 展示标题。Windows [run #11](https://github.com/JasperSage/SagerNote/actions/runs/47860882820) 浏览器/MCP 与桌面布局通过，Tauri 检查/打包尚未结束。本机 Windows 上 Node 24 共享契约、Schema、隐私扫描、覆盖矩阵、Web 打包、完整 Chromium 浏览器/MCP 回归和桌面布局通过；Android 本机无 JDK。Android 失败摘要工作流已加入，修正后需看下一轮 JVM/Compose 报告。iOS [run #3](https://github.com/JasperSage/SagerNote/actions/runs/47847194405) attempt 4 与 macOS [run #4](https://github.com/JasperSage/SagerNote/actions/runs/47860882983) 仍在 `macos-15` 排队，尚无构建证据。下一位开发者先读[跨端进度](platform-migration/progress.md)、[覆盖矩阵](platform-migration/coverage.json)、[Android 执行计划](mobile-migration/android-implementation.md)和[Android 进度](mobile-migration/progress.md)，按修正后的 Android CI、Windows Release 和 Apple runner 实际状态继续；不能把未运行任务记为通过。

- 默认使用浅色「云白」，可在「设置 → 外观」切换「森绿」「深海」和原有「棱镜」。主题选择存于当前浏览器，字体使用平台系统字体。 [主题和截图](product/prism.md)
- [独立 Web](../prototype/iphone/index.html) 可直接打开。源码在 [`apps/web`](../apps/web/README.md)，原生工程入口在 `apps/ios`、`apps/android`、`apps/macos`。主题和 Schema 供各端共用。 [目录与职责](architecture.md)
- 手机底部固定「画板」「资料库」和随页面变化的「添加／新建」。首次打开是个人画板，示例仍在资料库。原有 `A/B/P` 资料沿用 ID。归档格式为 `sagernote.library@1`，旧画板包也能导入。
- IndexedDB 和 SQLite 保存校验代数，保留最近最多三个恢复点。恢复备份默认放到新文件夹。跨设备迁移或防止存储清理时，另存完整 `.sager.json`。
- 默认纵向滚动，从画板边缘向任一方向起笔圈选，多次圈选可累加。按住卡片约 320 ms 有进度条，完成后可拖动。流程图聚焦当前卡片，支持打开来源并返回。
- 圈选后可「交给 Agent」，可取消勾选只读参考卡。请求按 ID 在当前浏览器持久化。MCP 使用 `sager_selection` 核对范围和版本后写回，静态 HTML 粘贴 JSON 并预览后应用。排序和连线需额外排列权限。 [交互流程](product/design.md) · [修改契约](../packages/contracts/selection-edit.v1.schema.json)
- 点文字卡片直接阅读，顶部可编辑，保存回阅读页。「查看 → 展开文字」在卡片内显示全部正文。读、写、预览共用 `cards.body` 中的 Markdown 原文，预览按需生成。 [手势与 Markdown](product/design.md)
- 「文件菜单」负责重命名、移动、导出和回收。「选择」和有历史时的「Agent 请求」放在画板上，设置从资料库进入。概览的四种视图分别用于读结论、查卡片、按主题浏览与核对依赖。Agent 可以建议视图，用户决定是否点开。 [概览和菜单](product/design.md)
- 版本化的 Canvas、Element、Insight 契约在 `packages/contracts`。类型版本、卡片内容版本和关系版本独立。自定义卡片与 AI 分析都支持导入、预览和采用。旧数据可继续读取。
- [本机 MCP](../prototype/bridge/README.md) 可授权一份资料、一个文件夹或全库，提供跨资料查找、版本化上下文、原件分页与目录整理。 [Agent Skill](../.agents/skills/sagernote/SKILL.md)
- Android 已加入 Gradle 9.6.0 Wrapper、Kotlin/Compose 工程、Library JSON 解析/迁移、未知字段保留、本机原子快照和三代恢复点。Compose 主路径包括文件夹/画板、流程卡片、单步阅读、Markdown 编辑/预览、长按选区、系统分享 Agent 上下文、修改 JSON 预览写回、全库备份恢复。
- Android CI 截至 2026-12-07 已通过：[`run 12`](https://github.com/JasperSage/SagerNote/actions/runs/47762410716) 在 Android 37.2 编译、JVM 数据/存储单测和 Android 35 模拟器上通过；3 条 Compose E2E 覆盖卡片阅读、Agent 选区与修改写回。成功的 `main` 推送已生成 [Android 预览 Release](https://github.com/JasperSage/SagerNote/releases)，包含 APK 和 SHA-256 文件；本轮 APK SHA-256 为 `61bab5020712cfaccc6c9110dc6f5f319a45216069c6754c6d2c511f4d5985eb`。
- Android 自动发布在 `.github/workflows/android.yml`：每次 `main` 推送经 Android 37.2 编译、JVM 和 Android 35 模拟器测试后创建 Debug APK prerelease。当前 compile SDK 为 37.2、target SDK 为 36；Runner Debug 签名不能代表正式发行，部分系统升级安装需先卸载旧预览；安装前先导出 `.sager.json`。
- 当前执行环境没有 JDK、Gradle、Android SDK 或模拟器，不能声明本机编译、模拟器或真机已验收。使用 `apps/android/gradlew -p apps/android testDebugUnitTest assembleDebug`、`connectedDebugAndroidTest` 和 `python packages/contracts/verify.py` 在合适环境验证。Windows 共享契约脚本要先把 Node 24 加入 PATH，避免系统 Node 缺少 Web Crypto。
- 尚未接入原生 MCP server/API key；Agent 用系统分享进 Agent，用 selection-edit JSON 回传并由 rev 校验后写回。Agent 入口在资料库/无选区画板使用填充色按钮，有选区时显示「交给 Agent」；修改预览用独立确认对话框。本轮只实现常见卡片和元数据展示，不等同完整媒体播放、自定义 Renderer、思维导图/PDF。真机权限、SAF 文件、TalkBack、大字和跨设备恢复待后续任务。
- 当前 Android 只完成了可构建、数据安全基线和三条关键 E2E。继续时先按 [Android 执行计划](mobile-migration/android-implementation.md) 逐条审计 `ANDROID-05` 剩余编辑/媒体验收，再从依赖清单进入 `ANDROID-07`。原生 MCP/API Key、媒体 Renderer、PDF/思维导图与同步要单独做切片及测试。原生顺序仍为 Android → iOS → macOS，不得把计划项写成已实现。

```sh
python apps/web/pack.py --check
node packages/contracts/verify.cjs
node apps/web/smoke.cjs
node apps/web/review-smoke.cjs
node prototype/bridge/verify.cjs --browser
```

改动 Web 或共用 JS 后先运行 `python apps/web/pack.py`。浏览器测试需要 Playwright。安装 `jsonschema` 后可运行 `python packages/contracts/verify.py` 检查标准 Schema。

[产品和主题](product/prism.md) · [截图与样例 PDF](product/mobile-web.md) · [数据设计](product/data-design.md) · [MCP 命令](product/agent-protocol.md)
