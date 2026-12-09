# SagerNote 开发接手摘要

## 2026-12-09 · 产品评审与下一版改造计划

评审以 PR #1 的 5ed754b 为基线，涵盖五端界面、数据、Agent、性能和 17 个待实施任务。接手时先看 T01，再从依赖满足的工单取一个切片。本次交付为方案和基准。应用版本及功能覆盖以原平台矩阵为准。

[理绪 SagerThread 产品评审](product/assessment-2026-12/README.md) · [实施工单](product/assessment-2026-12/execution.md) · [任务队列](product/assessment-2026-12/tasks.json)

## 最新交接（2026-12-09）：Android 正文预览 E2E 通过（2091648）

- 功能代码提交 ba7d06f 为 Android Markdown 阅读预览容器加稳定 testTag，并将测试限定到容器后代，解决画板摘要和详情预览中的重复正文节点歧义。Android [#98](https://github.com/JasperSage/SagerNote/actions/runs/48167566580) 的 JVM/data、APK、Android 35 Compose E2E 全通过；artifact [16221960539](https://github.com/JasperSage/SagerNote/actions/runs/48167566580/artifacts/16221960539)，SHA-256 31dd124b8a3fd94e25c22074ae0b357cd5c283e89dab2205d5a969168f80c944。
- Windows [#39](https://github.com/JasperSage/SagerNote/actions/runs/48167566577) 完整通过浏览器/MCP E2E、桌面布局、Tauri/Rust、存储恢复、NSIS 安装包。artifact [16222590413](https://github.com/JasperSage/SagerNote/actions/runs/48167566577/artifacts/16222590413)，SHA-256 0d11bf26ae2bf4416bf72d7ed37ffb5f3b076bc9b0214b4a52ae1da7d32b7d1f。Repository Quality [#203](https://github.com/JasperSage/SagerNote/actions/runs/48167566662) 隐私/契约/覆盖检查通过。
- 覆盖矩阵的 custom_card_markdown_body 现在 Web/Android/Windows verified，iOS/macOS partial。Android 其他真机/SAF、恢复、辅助功能项目未验收，整端仍 partial。
- iOS [#58](https://github.com/JasperSage/SagerNote/actions/runs/48167566664) 与 macOS [#33](https://github.com/JasperSage/SagerNote/actions/runs/48167566576) 重新运行后仍无 runner steps，未产生 Apple 构建证据。下一次接续先检查这两个 run 是否启动，再按 [跨端进度](platform-migration/progress.md)、[覆盖矩阵](platform-migration/coverage.json)、[Android 进度](mobile-migration/progress.md) 推进下一项平台闭环。
- 隐私：Quality #203 扫描通过。本轮只有源码、合成回归和工程文档；未上传用户资料库、附件、API Key、签名证书或私钥。
## 最新交接 · 自定义卡片 Markdown 正文对齐（8902a09，CI 待验）

- 代码基线 [`8902a09`](https://github.com/JasperSage/SagerNote/commit/8902a095d59cf87d1ea01812bbc8de06d7e3025d)。Web/Windows/macOS 共用的自定义卡片表单新增 Markdown 正文；`packages/canvas/model.js` 通过同一 `body` 字段创建/编辑并保留撤销快照；阅读详情使用既有安全 Markdown renderer。Android Compose E2E 新增正文与 Schema 字段同次保存、关开后检查渲染；Web smoke 新增创建、编辑、查看和 JSON 导出验证。独立 `prototype/iphone/index.html` 已更新。
- 本机检查通过：`scripts/check_sensitive_data.py`、`verify_platform_coverage.py`（11 个 feature × 5 端）、`apps/web/pack.py --check`、Node 24 + Python contracts、四个 JS/CJS `node --check`。`node apps/web/smoke.cjs` 因环境缺 Playwright 未能启动；对应回归已提交给 CI，不记录为通过。
- 覆盖矩阵 `custom_card_markdown_body` 暂时五端均 `partial`，审计基线为 `8902a09`。Android 当前新增 Compose 回归、Web/桌面 E2E、Apple 新增代码都要用当前 PR head 的 Actions 再验；前一轮 iOS #55/macOS #30 在 runner 执行前取消，0 steps，不作为构建证据。
- 隐私：本轮只包含源码、合成回归和文档；已扫描，没有识别出的令牌或私钥。没有上传个人资料库、附件、API Key、Keychain/Keystore 或签名文件。
- 接续：读取当前 head 新生成的五端 Actions run；Android/Web/Windows 失败时按日志改代码并重跑。Apple 如仍无 runner，保留 partial，同时继续做不依赖 Xcode 的共享协议/功能。完成后更新状态、artifact SHA、开发计划和本摘要；不要把未构建端标为完成。

## 前序交接 · Schema 自定义字段编辑已进入 Android/iOS（fb6b2de）

- 本次代码基线 [`fb6b2de`](https://github.com/JasperSage/SagerNote/commit/fb6b2dee4913467f5d9c8bcc27f9536e469b98d0)。Android 与 iOS 新增共享 Schema 驱动的自定义卡片编辑：文本、数字、布尔、选项、列表、媒体引用字段；标题与 Markdown 正文并入同次 rev 校验保存；未知字段/扩展值保持原样。Android 新增领域、投影和 Compose E2E；iOS 新增领域 XCTest 与编辑界面。代码路径见 `media_and_custom_elements` 覆盖项。
- Repository Quality [#200](https://github.com/JasperSage/SagerNote/actions/runs/48153263506) 通过隐私扫描、契约、HTML 和覆盖矩阵。Android [#95](https://github.com/JasperSage/SagerNote/actions/runs/48153263537) 通过 JVM/data、APK、Android 35 Compose E2E；artifact [16213080308](https://github.com/JasperSage/SagerNote/actions/runs/48153263537/artifacts/16213080308)，SHA-256 `f8b6e544038093b1d9e6ed1d78a0d4987f3fc0d8b08f740be6a0382c0a86f0ad`。Windows [#36](https://github.com/JasperSage/SagerNote/actions/runs/48153263493) 通过完整 workflow；artifact [16212786303](https://github.com/JasperSage/SagerNote/actions/runs/48153263493/artifacts/16212786303)，SHA-256 `902e1928cbee9a38ce9a6fe4afffa2865777efd5d3eb790229d2af811aa20efc`。
- iOS [#55](https://github.com/JasperSage/SagerNote/actions/runs/48153263483) 与 macOS [#30](https://github.com/JasperSage/SagerNote/actions/runs/48153263458) 已取消，两个 job 均没有 steps，runner 未启动；iOS 新增代码尚未编译或运行 XCTest。继续标为 partial。Windows 通过 CI 也不代表 WebView2/升级的人工验收完成。
- 隐私：只提交代码、合成测试 fixture 与进度文档；不含 API Key、个人资料库、附件或签名材料。当前工作区路径 `<local-path>`；分支 `codex/android-agent-credential-clear`；GitHub 普通 push 凭证无写权限，沿用已授权 GitHub connector 同步，不更改凭证、不强推。
- 下一步：首先核验 iOS/macOS queued workflow。iOS 有 runner 后修复构建/Test；没有 runner 时保留 partial。之后补全自定义类型管理和原生媒体采集，实施共享编辑 Schema 的 Web/Windows/macOS 接入，并继续逐端更新测试和覆盖矩阵。需要每次保留隐私扫描、平台覆盖、开发计划与接手摘要。

## 前序交接 · Android 附件包 E2E 修复已复验（e3de1e9）

- Android 的 `bundleExportUsesSystemSavePickerAndWritesSharedArchive` 原先只等文件非空，ZIP 仍在后台写入时就用流读取，偶发漏掉附件 entry。`apps/android/app/src/androidTest/kotlin/com/sagernote/android/SagerAppTest.kt` 现在通过 `ZipFile` 等待中央目录和清单完整可读后再断言。这只改了测试同步，不改应用导出逻辑。
- Android #92 的 JVM/data 测试和 APK 成功、Compose E2E 一个导出附件断言失败；修复后 #93 全流程通过，包含 Android 35 Compose E2E。artifact [16209951181](https://github.com/JasperSage/SagerNote/actions/runs/48146973602/artifacts/16209951181)，SHA-256：`52457bbcc6c49cedc853a5643e6fb72e7b81696f72ac2cb4825d2fe91de18be6`。CI 通过只证明模拟器自动化，不代表真机 SAF、低存储、强杀或辅助功能已验收。
- [Repository Quality #198](https://github.com/JasperSage/SagerNote/actions/runs/48146973595) 已通过。Windows [#34](https://github.com/JasperSage/SagerNote/actions/runs/48146973630) 的浏览器/MCP、布局、存储和 Tauri 检查通过，正在运行 Rust 单元测试；iOS [#53](https://github.com/JasperSage/SagerNote/actions/runs/48146973501) queued、macOS [#28](https://github.com/JasperSage/SagerNote/actions/runs/48146973565) pending，均无 runner 步骤。平台矩阵不提升。
- 当前代码头 `e3de1e9bd4447440e6e2a029a944b446b0973f42`；PR #1 仍 open。敏感扫描和矩阵校验本地通过，契约校验使用 Codex Node 24.22.3 通过；Node 16 不适合作为项目的本地运行时。对 GitHub 的写入通过 GitHub API 完成；开发机 Git credential 对该仓库缺少写权限，普通 push 返回 403，匿名只读 fetch 可用。后续推送可继续使用授权 GitHub connector，勿更改凭证或强推。
- 接续：先读取 #93/#34 结果；Apple 队列若仍无 runner，只记录阻塞并继续实现可在本机验证的共享/移动代码。然后按 [跨端执行循环](platform-migration/README.md) 选下一项，优先完成共享自定义元素 Schema 在 Android/iOS 的编辑与媒体引用，再逐端构建。同步 `coverage.json`、`platform-migration/progress.md`、平台任务和本文件；只有实际构建/测试/设备证据才能提升状态。

## 最新交接 · iOS 自定义元素展示与 Apple 构建待验

- iOS `CustomCardPresentation` 把共享 `types` 注册表投影成卡片预览/详情：遵循字段定义顺序和 `presentation.preview`，解析媒体引用为来源标题，仅允许 HTTP/HTTPS 外链；未知类型保留并展示可读值。附件原始数据不会混入文本。相关回归见 `apps/ios/Tests/SagerNoteTests/CustomCardPresentationTests.swift`。
- 自定义字段在 iOS 暂时只读；当前不能在 iPhone 管理类型、编辑字段或采集媒体。矩阵 `media_and_custom_elements.ios` 为 `partial`，不因 Web/Android 的能力外推。
- iOS #51、macOS #26 在 `macos-26` 队列 15 分钟后以 `runner_id=0`、无步骤取消，没有编译结果。两个 workflow 本轮调整为 `macos-15` 以重试调度；只有实际构建/XCTest 日志才是平台证据。开发机没有 Xcode。
- Node 22.22.1 下本地 Chromium/WebKit 完整 smoke、review-smoke、桌面布局、共享契约、附件校验、敏感扫描和覆盖矩阵均通过。命令与边界见 [跨端进度](platform-migration/progress.md)。
- 接续先查看这次提交生成的 iOS/macOS workflow。runner 启动后修复真实日志问题并重跑；若仍无 runner，就记录基础设施取消并保持 Apple 平台 partial。随后继续 iOS 的自定义字段编辑/类型导入，再补 iOS PDF/思维导图和原生附件采集。

## 历史交接 · Markdown 编辑与弹层布局（Android/Windows 通过；Apple build 未启动）

- 编辑器固定展示小标题、粗体、斜体和列表；待办、引用、链接、代码收进「更多格式」。正文仍保存标准 Markdown；手机用「编辑 / 预览」切换，桌面保留并排预览。Web、Windows、macOS 复用同一实现，Android 和 iOS 用原生工具栏保持相同动作层级。参考 EasyMDE 的常用格式栏和源码/预览关系，不引入运行依赖。
- Web 通用弹层按当前可见视口居中；Android Agent 面板从底部抽屉改为居中 Dialog；iOS 编辑弹层居中。桌面固定检查器保留侧边布局，因为它是常驻面板而非弹窗。相关设计与约束见 [Markdown 编辑器方案](product/markdown-editor.md)。
- 本机 Web 完整 smoke 在 Chromium/WebKit `file://` 与 HTTP 均通过；review-smoke 双引擎通过。Windows/macOS 布局模拟检查编辑器分栏、工具点击目标和中心弹层通过。Standalone HTML、共享契约、平台矩阵、敏感扫描与 diff 检查通过。
- Android Compose E2E 验证 Agent Dialog 可见、更多格式菜单、待办 Markdown 和预览；居中由 Compose `Dialog` 默认窗口重力提供。iOS UI test 覆盖编辑弹层中心和「更多格式」。本机没有 Android SDK/JDK 或 Xcode；覆盖矩阵仅按有实际证据的平台更新，Web/桌面模拟不代表 WebView2/WKWebView 手工验收。
- 代码基线 [795d725](https://github.com/JasperSage/SagerNote/commit/795d72583789f88ba1c75c4db19dc12f59bf0ce1) 已推送 PR [#1](https://github.com/JasperSage/SagerNote/pull/1)。Repository Quality [#195](https://github.com/JasperSage/SagerNote/actions/runs/48134055636)、Android [#90](https://github.com/JasperSage/SagerNote/actions/runs/48134055659) 和 Windows [#31](https://github.com/JasperSage/SagerNote/actions/runs/48134055662) 全通过；Android artifact [16200163400](https://github.com/JasperSage/SagerNote/actions/runs/48134055659/artifacts/16200163400)。#86/#88/#89 的编译或测试问题已按日志修正，最终 #90 全通过。
- iOS [#50](https://github.com/JasperSage/SagerNote/actions/runs/48134055805) 与 macOS [#25](https://github.com/JasperSage/SagerNote/actions/runs/48134055632) 仍排队在 `macos-26`，runner_id=0、没有步骤；尚无本轮 Apple 构建证据。接续先继续检查两项队列，启动后读取日志；排队或取消都不能算通过。

## 最新交接 · Android-09 无障碍导航与大纲切换（CI #84 全通过；设备验收待做）

- Android [run #83](https://github.com/JasperSage/SagerNote/actions/runs/48112074110) 暴露旧大纲切换路径在 Dialog 同帧替换时的 Compose SlotWriter 崩溃。代码提交 [66be9c3](https://github.com/JasperSage/SagerNote/commit/66be9c3ce1eff87d1cee56f5b0accb684b1db02d) 让大纲先关闭，再等一帧打开来源卡片；Android [run #84](https://github.com/JasperSage/SagerNote/actions/runs/48115312437) 随后全流程通过，19 tests、0 failures。报告 artifact [16193966346](https://github.com/JasperSage/SagerNote/actions/runs/48115312437/artifacts/16193966346) 中资料库菜单、画板返回与大纲投影回归均通过。
- Repository Quality [#189](https://github.com/JasperSage/SagerNote/actions/runs/48115312565) 通过。敏感扫描、五端覆盖矩阵、共享契约、MCP 回归和 `git diff --check` 本地通过；共享 JS 检查使用 Node 22.22.1。没有本机 Android SDK，真机/辅助功能手动验收仍未完成。
- ANDROID-09 与 Android 手势覆盖继续保持 `partial`，直至真机 TalkBack、系统最大字号、方向/分屏、折叠屏和实体触控检查有记录。CI 的语义自动化不能替代设备验收。
- 后续继续完成 Android-09 设备验收和 ANDROID-10 干净克隆、恢复、安全边界；再逐项推进 iOS、macOS、Windows/Web 缺口。

## 已验收交接 · Android Agent 凭证回归与 CI #80 全通过

- 基线 [f093680](https://github.com/JasperSage/SagerNote/commit/f093680f3c75e861899f2142c8cd9f74fff80a55)。本轮在 `AgentConnectionStore.clear()` 中同步写入偏好删除，再删除 Android Keystore 密钥；清理异常不会让 UI 伪报成功。新增 `AgentConnectionStoreTest` 覆盖密文存储、资料库备份不含 API Key、应用自动备份关闭、同地址复用、换地址重输与清除。变更在 PR [#1](https://github.com/JasperSage/SagerNote/pull/1) 的 `codex/android-agent-credential-clear` 分支。
- 现有数据层仍拒绝非 HTTPS 请求，只向模型发送圈选上下文，并在预览写回时核对卡片范围及 rev；原生 Android stdio MCP 没有实现，继续使用应用内 HTTPS 模型 API和系统分享入口。
- Repository Quality [#184](https://github.com/JasperSage/SagerNote/actions/runs/48103191534) 和 [#185](https://github.com/JasperSage/SagerNote/actions/runs/48105550907) 通过。run [#78](https://github.com/JasperSage/SagerNote/actions/runs/48101041250) 曾发现测试夹具漏传 `seedJson`，run [#79](https://github.com/JasperSage/SagerNote/actions/runs/48103191596) 修复后 Android 35 的 17 项测试全部通过，但暴露 Runner 脚本变量作用域错误。
- 修复提交 [`755ed36`](https://github.com/JasperSage/SagerNote/commit/755ed3626ce59e660a9df55bff2ddafb2c3321c4) 合并 Gradle 执行、退出码捕获和退出命令。Android [run #80](https://github.com/JasperSage/SagerNote/actions/runs/48105550895) 全流程成功；artifact [16189400578](https://github.com/JasperSage/SagerNote/actions/runs/48105550895/artifacts/16189400578) 的 XML 为 17 tests、0 failures、exit code 0。PR [#1](https://github.com/JasperSage/SagerNote/pull/1) 保持 open，尚未合并；main-only preview 未在 PR 运行中发布。旧 run [#77](https://github.com/JasperSage/SagerNote/actions/runs/48099061654) 卡在旧诊断步骤，不作为验收证据。
- 本机没有 JDK/Android SDK；Android Agent 凭证回归已验证，但 `agent_api_and_mcp.android` 仍为 `partial`，原生 MCP Host、真机、系统恢复、进程中断与正式签名未验收。
- 继续顺序：先完成 ANDROID-09 TalkBack/大字号/方向/大屏设备人工检查，再完成 ANDROID-10 干净克隆、恢复和 Agent 安全边界；其后逐项推进 iOS、macOS、Windows/Web 的实际缺口。当前未提供的设备验收不能由 Agent 或 CI 推断。

## 最新交接 · Android-09 卡片手势首片（CI #75 全通过；真机待验）

- 代码提交 [b72d79d](https://github.com/JasperSage/SagerNote/commit/b72d79d783fd6f869335c51931c1df4c10efcda2) 为卡片长按加入匹配系统时限的进度条；点按阅读、长按选择/取消选择、上滑滚动取消选择。卡片语义增加标题、选中状态和长按操作；溢出菜单只负责上移/下移。
- 测试提交 [ab6c4ed](https://github.com/JasperSage/SagerNote/commit/ab6c4ed235beac411fe29ba52a2f9ddafa5a13bf) 增加滚动防误选、菜单不包含选择和 selected 语义断言；修复提交 [254cb8b](https://github.com/JasperSage/SagerNote/commit/254cb8b595e76ea1177a9d2089aa0b74765c3caa) 补齐容器、[5deb366](https://github.com/JasperSage/SagerNote/commit/5deb366647ecd14c6e9c1fe230a60f4b6eef01b6) 将进度条移到上层覆盖容器、[0def458](https://github.com/JasperSage/SagerNote/commit/0def4584f1c2c838c7e14f41c43ccc642432074c) 改用当前 Compose 测试版本支持的节点数量断言。
- Android [run #72](https://github.com/JasperSage/SagerNote/actions/runs/48085261036) 因新增容器少闭合括号在 Kotlin 编译失败；#73 修复后暴露进度条对齐作用域问题；#74 的 JVM/APK 通过，但 Compose 测试编译缺少 `assertDoesNotExist`。修复后 Android [run #75](https://github.com/JasperSage/SagerNote/actions/runs/48087410612) 的 JVM、APK、Android 35 Compose E2E、artifact 和主干预览发布全通过。预览 [android-preview-v0.1.75.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.75.1)，APK SHA-256 `00617764f5e684146895f9b54c66d4d05aabd93c17f189fc282d81948f04755f`。
- Repository Quality [run #178](https://github.com/JasperSage/SagerNote/actions/runs/48087410500) 对最终代码通过敏感数据扫描、共享 Schema 与五端矩阵检查；交接提交 [25c49fa](https://github.com/JasperSage/SagerNote/commit/25c49fac24803341087707670a234be1f199576f) 的 Repository Quality [run #179](https://github.com/JasperSage/SagerNote/actions/runs/48088888866) 全步骤通过，含敏感数据扫描、共享 Schema 与五端矩阵。
- **边界**：Android gesture E2E 通过后仍不能表示 TalkBack、系统大字号、旋转、分屏或折叠屏已人工通过；这些设备检查完成前，Android 手势能力与 Android 平台整体保持 partial。iOS/macOS 最近的 runner 取消记录继续保留，不作为成功证据。
- 接续步骤：按 ANDROID-09 手册完成 TalkBack、系统字号、方向/分屏和实体触屏检查，记录设备信息；再转 ANDROID-10 干净克隆/恢复/Agent 权限。继续保持五端覆盖矩阵、隐私扫描、数据契约与 release 证据逐次同步。

## 历史交接 · iOS bundle CRC/SHA 校验补强，CI 待验收

- 最新代码 [82e9cfa](https://github.com/JasperSage/SagerNote/commit/82e9cfa74b1d6b0851154c08bc3e248e1a15f451) 对 ZIP 解压结果增加 CRC32 比较，并补齐 CRC 与 SHA-256 篡改拒绝测试。Repository Quality [#163](https://github.com/JasperSage/SagerNote/actions/runs/48070170157) 与 docs-only [#164](https://github.com/JasperSage/SagerNote/actions/runs/48070609669) 均通过；记录此段时 iOS simulator [run #45](https://github.com/JasperSage/SagerNote/actions/runs/48070170128) queued、0 steps，之后已取消。此前 run #43 failure；iOS 代码仍无这批改动的构建证据，覆盖保持 partial。
- iOS 新增 ZIP Foundation 锁定版本的 `SagerBundle` codec，与 Web/Android 共用 `sagernote.bundle` v1；完整备份保留附件原件、校验 SHA-256，支持跨平台样例导入。JSON 整库备份继续作为兼容选项。
- 文件导入先校验 ZIP 路径、成员集合、CRC、大小限制、MIME 和哈希，再展示既有恢复确认；取消不会改动资料库，确认继续使用本机加密恢复点。导入后资产仍通过 iOS 加密 sidecar 保存。
- XCTest 已增加 round-trip、重复附件去重、Web/Android 样例、路径穿越、ZIP CRC 与 SHA-256 附件篡改用例。iOS 没有本地 Xcode；覆盖矩阵保持 partial，真机 Files provider、低存储与恢复验收仍未完成。
- 下一步先查看此提交触发的 iOS workflow；编译/测试失败要按 CI 日志修复并重跑。Apple runner 未启动或排队的结果都不能算通过。仍需继续 Android 设备验收、macOS 原生 WebView 与 Windows WebView2 宿主验收，以及跨平台 AI/MCP、PDF/思维导图和发布闭环。


## 最新交接 · Windows 桌面通过，macOS runner 重试中

- 代码基线 [974fda0](https://github.com/JasperSage/SagerNote/commit/974fda0cd8105ad2d0e880edd4bef4874b5c4324)；桌面 UI 回归在 apps/windows/scripts/verify-desktop-layout.mjs，Windows/macOS workflow 均会运行。测试通过 UI 导入虚构附件、导出 .sager.bundle、取消恢复并核对原条目、确认恢复到新文件夹，再直接验证 SQLite 的两个 sidecar 引用共享 SHA 且附件字节未变。
- 本机 Windows 与 macOS 目标布局模拟通过。Windows [run #26](https://github.com/JasperSage/SagerNote/actions/runs/48061577377) 全工作流与 preview 发布通过，安装包 artifact [16169540366](https://github.com/JasperSage/SagerNote/actions/runs/48061577377/artifacts/16169540366)，artifact ZIP SHA-256：d07f56fadbdfc993d402a394bbee86bb5e0fdbdaae68192d312d2886f3452eaf。macOS [run #20](https://github.com/JasperSage/SagerNote/actions/runs/48061577398) 首次尝试结论为 cancelled，build 0 steps、preview skipped；单 job 重试当前 queued。Repository Quality [run #155](https://github.com/JasperSage/SagerNote/actions/runs/48062135691) 已通过隐私扫描与共享契约。
- sidecar_bundle_import_export.windows/macos 暂标 partial。UI 在 Chromium + 桌面 bridge/SQLite 中验收，不等于已验证 Windows WebView2、macOS WKWebView、系统文件选择器、安装版升级/真实设备迁移。后续先等待 run #20 重试；原生 WebView 与系统文件选择器仍需单独验收。iOS bundle 仍 planned。

## 最新交接 · Android 附件包取消保护（CI #66 已通过）

- 验收基线 [5d54771](https://github.com/JasperSage/SagerNote/commit/5d54771a295d43c7b305766c58f9c248096f33d5)，应用代码修复见 [7e12e2a](https://github.com/JasperSage/SagerNote/commit/7e12e2a4e6f166464a8f51ca84baa5aed9680247)。Compose E2E 覆盖 ACTION_CREATE_DOCUMENT 导出 ZIP、ACTION_OPEN_DOCUMENT 导入、确认前维持旧库、点取消后旧库仍在，以及重新导入确认后恢复备份。
- Android [run #66](https://github.com/JasperSage/SagerNote/actions/runs/48057738905) 的 JVM 测试、Debug APK、Android 35 Compose E2E 和自动 preview 全绿，发布 [android-preview-v0.1.66.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.66.1)。Repository Quality [run #145](https://github.com/JasperSage/SagerNote/actions/runs/48057738826) 的敏感数据扫描、跨端矩阵与共享 Schema 通过。sidecar_bundle_import_export.android 仍为 partial：真实设备 SAF、URI 撤销/文件缺失、低存储、进程强杀与媒体播放尚未验收。
- iOS [run #43](https://github.com/JasperSage/SagerNote/actions/runs/48024857818) 的再次重跑目前仍 queued、没有步骤；iOS 平台保持 partial。先等 runner 获得构建机会，再修复并复验 Markdown UI 闭环；之后继续 Android-08 与 iOS/macOS/Windows 的跨端缺口。

## 最新交接 · iOS Markdown 编辑与预览（Apple runner 未就绪；平台仍 partial）

- 当前代码基线 [`eff2f03`](https://github.com/JasperSage/SagerNote/commit/eff2f03f3fd5e659474b4fc5ca62ac1c20202807)。#42 attempt 2 的 iOS 模拟器构建、领域/存储单测通过；UI 测试在点击「预览」后仍读到「未选择」，`markdown-preview-content` 未出现。#42 attempt 1 在 runner 队列中取消，0 步骤启动。测试结果包：[run #42 artifacts](https://github.com/JasperSage/SagerNote/actions/runs/48017552778)。
- #43 将标题输入与「编辑 / 预览」分行，预览按钮触控区域增至 44pt，先收起键盘再切换模式；新增不重叠与切换后键盘收起断言。attempt 1–9 均在 macOS runner 分配前取消，0 步骤启动；最近 job `147408654444` 于 11:21 UTC 取消，目前没有运行中的 Apple job。该代码尚无 iOS 构建/UI 验收证据。runner 可用后再运行；执行后需确认编辑/预览、保存关闭、标题正文回读和 Agent 圈选。
- 对应 Repository Quality [run #111](https://github.com/JasperSage/SagerNote/actions/runs/48024857673) 通过隐私扫描、矩阵和共享契约。本机 Chromium `file://`/HTTP、review smoke、浏览器与 MCP E2E、桌面 sidecar、覆盖矩阵与敏感数据扫描通过。iOS 整体仍是 `partial`，真机 Keychain/媒体访问、`.sager.bundle`、VoiceOver/大字号和外部 MCP 仍待验收。
- iOS 本机 AES-GCM 快照及附件 sidecar 有模拟器单测证据；iOS 整体仍为 `partial`。真机 Keychain/媒体访问、`.sager.bundle`、VoiceOver/大字号与外部 MCP 仍待完成。接续先读[移动端进度](mobile-migration/progress.md)、[跨端进度](platform-migration/progress.md)和[覆盖矩阵](platform-migration/coverage.json)。

## 已验收交接 · Windows/macOS SQLite 附件侧车

- 代码基线 [`a529096`](https://github.com/JasperSage/SagerNote/commit/a5290965f9ce68e0a54dddf315635484f2d86505)。Windows/macOS 共用 `prototype/bridge/store.cjs`：持久附件放在 `<database>.assets/<sha256>`，SQLite 主快照、最多三份恢复点和损坏快照只留附件索引。旧 inline Data URL 在保存时迁移；暂存文件 `fsync` 后原子改名；加载及 MCP 原件分页校验字节数和 SHA-256。最近恢复点或损坏快照仍引用的文件不会回收，未知快照会禁用 GC。后续浏览器写入对已迁移附件只提交索引，不重复传 Base64。
- 本机 Node 24 `apps/windows/scripts/run-web-tests.mjs` 全部通过：Chromium `file://`/HTTP smoke 与 review、浏览器/MCP 写入和选区往返。`apps/windows/scripts/verify-desktop-storage.mjs` 的随包 Node 测试覆盖无内联 Base64、字节校验、重启、metadata-only 更新、JSON 备份重建、恢复点保留与损坏数据不覆盖。`prototype/bridge/verify.cjs` 额外覆盖恢复快照轮换和安全 GC。隐私扫描、五端矩阵格式、共享 Node/Python Schema 和 `apps/web/pack.py --check` 均通过。
- Repository Quality [run #47972778863](https://github.com/JasperSage/SagerNote/actions/runs/47972778863)、Windows [run #47972778910](https://github.com/JasperSage/SagerNote/actions/runs/47972778910) 与 macOS [run #47972779040](https://github.com/JasperSage/SagerNote/actions/runs/47972779040) 均通过。Windows 发布 [preview 0.1.25](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.25-r1)，macOS 发布 [preview 0.1.18](https://github.com/JasperSage/SagerNote/releases/tag/macos-preview-v0.1.18-r1)。桌面附件目录未静态加密，只依赖操作系统用户目录权限；跨设备优先使用 `.sager.bundle`。手动复制必须完全退出 SagerNote，并同时复制 SQLite 数据库和 `<database>.assets`。
- Windows/macOS 的 `local_asset_sidecars` 可标 verified，但 bundle 导入导出仍是另一项能力。iOS 侧车实施见上方交接；Android 仍需真机 SAF、低存储和进程中断测试。

## 已完成交接 · Web IndexedDB 附件侧车

- 最新代码基线 [`f617a2f`](https://github.com/JasperSage/SagerNote/commit/f617a2f09496e8c56e213a99dac804ecb01b9f39)。浏览器 IndexedDB v2 使用 `boards` 保存资料库快照、`assets` 保存按 SHA-256 寻址的 `Uint8Array`；保存附件、当前快照、恢复点与安全回收在同一读写事务内提交。启动时还原 Blob 供画板/预览使用，旧 inline 附件下次保存时迁移；JSON 备份仍含可移植 inline 内容，`.sager.bundle` 携带侧车文件。
- 草稿附件现在保存为数据 URL，避免 WebKit 文件来源页面对 `File/Blob` IndexedDB 序列化的兼容问题；重复写入带版本保护，过期草稿不会覆盖新输入。单附件仍限 8 MiB；启动时会 hydrate 全部媒体，懒加载未做。浏览器库不加密、可能被清理；定期导出完整备份。
- 本机完整 E2E：Node 24 + Chromium 和 WebKit，`file://` 及本地 HTTP 均通过 `apps/web/smoke.cjs`、`apps/web/review-smoke.cjs` 与 `prototype/bridge/verify.cjs --browser`。覆盖媒体导入/原件校验、草稿附件刷新恢复、手势/撤销、Agent/MCP 授权和写回、Markdown、PDF/多视图、并发写入、损坏恢复。
- GitHub 曾有一个仅为 API 文本上传时换行转换而失败的中间提交 `7a0393`：run [#47965163455](https://github.com/JasperSage/SagerNote/actions/runs/47965163455) 的隐私扫描通过、矩阵通过，但 `pack.py --check` 报 `index.html` 不匹配。已用原始字节校验后修正至 `f617a2f`。修复后的 Repository Quality [run #47966533218](https://github.com/JasperSage/SagerNote/actions/runs/47966533218) 和 Windows [run #47966533075](https://github.com/JasperSage/SagerNote/actions/runs/47966533075) 全部通过。Windows workflow 生成 artifact `sagernote-windows-installer`，SHA-256 `6256e124c6c930b27e4ee3bc60c89395d32e8bc85c7b30e87df15f01d3b59f25`。macOS [run #47966533057](https://github.com/JasperSage/SagerNote/actions/runs/47966533057) 全工作流通过，发布 [macOS 0.1.17 preview](https://github.com/JasperSage/SagerNote/releases/tag/macos-preview-v0.1.17-r1)，并上传 artifact `sagernote-macos-preview`（SHA-256 `47a3898485318072c39479c736f4b8a4e6a7d60956ac9d557bd1a4b6dccfec3a`）。
- 覆盖矩阵 `sidecar_bundle_import_export.web` 标为 verified，仅代表浏览器端资料包范围；Android 为 partial，iOS/macOS/Windows 的资料包导入导出仍 planned。桌面本机文件式附件存储已在后续交接中实现；iOS 和 Android 真机验收仍未完成。

## 最新交接 · Android SAF 媒体流式导入（CI #61 全通过）

- Android [代码提交 `7773f70`](https://github.com/JasperSage/SagerNote/commit/7773f705be7100ea48c30cc2754338be5739ccff) 完成系统文件选择器媒体的流式导入：在 IO 线程以 16 KiB 缓冲复制到私有 staging，边读边计算 SHA-256、限制单附件 8 MiB 并同步文件；随后去重/安装到 content-addressed sidecar，再原子写入资料库索引。非空媒体不再经过内存 `ByteArray` 和 Base64 双重转换，不保存长期 SAF URI 授权。保存失败保留旧索引，孤儿附件由已验证的启动回收流程清理；空文件仍走旧 inline 兼容结构。
- Android [run #59](https://github.com/JasperSage/SagerNote/actions/runs/47956325057) 暴露单测误用不存在的 `JsonObject.long()`；#60 的远端 Kotlin 源文件又因 Git Blob 编码错误而损坏。已从本地原始提交恢复 UTF-8 源码。最终 Android [run #61](https://github.com/JasperSage/SagerNote/actions/runs/47957546961) 的 JVM 单测、APK、Android 35 Compose E2E 与 Release 全通过；repository-quality [run #59](https://github.com/JasperSage/SagerNote/actions/runs/47957546981) 通过。预览版 [android-preview-v0.1.61.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.61.1)，APK SHA-256 `f1d1282092cff020b2fa86c492d4d0acb47e85cecdcac8920e996859f390b2be`。
- 回归覆盖直接 sidecar 持久化且 JSON 无 inline Base64、索引提交失败后旧快照保持并由启动清理孤儿、8 MiB+1 虚拟输入失败时删除部分 staging、零进展输入、空文件与 MIME/文件名边界。ANDROID-07 和五端 `sidecar_bundle_import_export` 继续保持 partial：真实 SAF provider、撤销/缺失 URI、低存储与进程中断仍需真机验收；Web、iOS、macOS、Windows 尚未完成同等本机侧车实现。覆盖矩阵基线已更新到 `7773f70`。

## 最新交接 · Android `.sager.bundle` 完整 ZIP 限额（2026-12-08）

- 代码基线为 [`9b655c0`](https://github.com/JasperSage/SagerNote/commit/9b655c0bd1a87bffbc8c56dd71d82a087f309e07)。Android 导入器为整个 ZIP 输入流设 38 MiB 上限，包含中央目录和尾随字节；超限立即失败并清理 staging。JVM 回归用虚拟流模拟超限，不分配完整大包。
- Android [run #58](https://github.com/JasperSage/SagerNote/actions/runs/47952538965) 的数据单测、APK 构建、Android 35 Compose E2E、artifact 上传与预览发布全通过；[android-preview-v0.1.58.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.58.1)，APK SHA-256 `2a5509c3f2a4c7b7e9e202deb2ddb26f317525ef127a3957ad11954bacba99d9`。Repository-quality [run #55](https://github.com/JasperSage/SagerNote/actions/runs/47952538824) 全通过。
- Android `sidecar_bundle_import_export` 与 ANDROID-07 继续为 `partial`：真实 SAF provider、低存储、设备进程中断/损坏恢复和真机播放尚未验收。下一步补这些 Android 闭环，再按共享 bundle 契约迁移 Web、iOS、macOS、Windows；每端都要有自己的构建和验收证据。

## 2026-12-08 · Web `.sager.bundle` 基线

- 代码与测试已推至 `main`，当前实现基线 [`35f1ace`](https://github.com/JasperSage/SagerNote/commit/35f1ace15b45ac7577e9363848452deb67028b68)；资料包逻辑在 `apps/web/bundle.js`，入口在 `apps/web/library.js`，依赖和许可见 `apps/web/vendor/README.md`。`.sager.bundle` 采用 `sagernote.bundle` v1，与 Android fixture 互通；JSON 备份仍保留。
- 本机 Chromium `file://` 与 `http://localhost` 的完整 Web E2E、Android fixture 导入、Node/Python 共享契约和敏感扫描通过。Repository-quality [run #51](https://github.com/JasperSage/SagerNote/actions/runs/47948344255) 通过。Windows [run #22](https://github.com/JasperSage/SagerNote/actions/runs/47948344246) 全工作流通过，发布 [windows-preview-v0.1.22-r1](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.22-r1)，安装包 SHA-256 `41a7c6ca5f0d9d5213307f1d3ecf66f92feff1c2b67376e25398cc2166bade26`。macOS [run #15](https://github.com/JasperSage/SagerNote/actions/runs/47948344196) 在 runner 启动前取消、没有执行步骤，不能标记为通过。
- Web status 为 `partial`：资料包仅做跨设备交换，附件上限为单个 8 MiB、去重后 32 MiB、4096 项、清单 4 MiB、压缩包 38 MiB；浏览器本地 IndexedDB 仍保存内联附件，没有本机侧车目录、lazy read 或分块恢复。Android 也为 partial，iOS/macOS/Windows 对此功能仍 planned。
- 当时的下一步是沿同一 Schema 做 Android 持久附件侧车迁移；该工作已继续推进，但 Android 仍有真机 SAF、低空间与进程恢复缺口，见本文件顶部最新交接。

## 2026-12-08 · Android 恢复快照轮换减少额外空间（CI #57 全通过）

- 代码提交 [`be926e6`](https://github.com/JasperSage/SagerNote/commit/be926e6996878d0550426d383c975ed7009e7783) 将恢复快照轮换从逐份复制改为同目录移动，并在替换主库前同步目录，减少临时磁盘占用。测试夹具修正在 [`0eb5ee2`](https://github.com/JasperSage/SagerNote/commit/0eb5ee2d086fa20a4ddd6406066449c4f5f6eba1)。
- Android [run #56](https://github.com/JasperSage/SagerNote/actions/runs/47939161322) 失败在测试夹具：它试图在现存 `.bak2` 文件上创建目录；未发布。#57 已通过 JVM、APK 和 Android 35 Compose E2E，预览版 [android-preview-v0.1.57.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.57.1)，APK SHA-256 `3a9033ffd319ea21c2dd1b19fa74193af17cc5f15ca147b46101a1140d9c99a6`；repository-quality [run #46](https://github.com/JasperSage/SagerNote/actions/runs/47939716804) 通过。
- 新增故障回归模拟 `.bak2` 目标不可用：保存必须失败，当前主快照、`.bak1` 与阻塞目录不变，清除阻塞后可重试成功。该模拟未替代真实设备低存储和断电测试；Android sidecar/ANDROID-07 仍为 partial，继续验收真实 SAF、低空间和进程中断。

## 2026-12-08 · Android 私有附件目录防符号链接（CI 全通过；ANDROID-07 仍 partial）

- 代码提交 [`12e5461`](https://github.com/JasperSage/SagerNote/commit/12e5461d6f488cb96d95ac1db3bce273d79411d7) 使用 `NOFOLLOW_LINKS` 检查 sidecar 和 staging 目录。目录链接会让附件保存失败，原资料库保留不变；创建 staging 和同步清理时不跟随链接。
- Android [run #55](https://github.com/JasperSage/SagerNote/actions/runs/47936600790) 的 JVM 单测、APK、Android 35 Compose E2E、artifact 和预览 Release 全通过，发布 [android-preview-v0.1.55.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.55.1)，APK SHA-256 `f9e1bc0a54c99760287c278ca3e311bd30d8b0eac6cb284a520dc1c98380ed45`。repository-quality [run #43](https://github.com/JasperSage/SagerNote/actions/runs/47936600747) 通过敏感扫描、五端矩阵、Web pack 与 Node/Python 合同。
- JVM 测试将 sidecar 根目录和 `staging` 分别替换为外部符号链接，确认写入被拒绝、资料库快照与链接目标文件均保持不变。矩阵审计基线更新到 `12e5461`；Android sidecar 仍 `partial`，继续验收低存储、真实 SAF provider/播放和设备中断恢复，然后同步迁移其他平台。

## 2026-12-08 · Android 中断暂存清理（CI 全通过；ANDROID-07 仍 partial）

- 代码提交 [`ea8d55e`](https://github.com/JasperSage/SagerNote/commit/ea8d55e8533ded97022a6feb66957bbb9588afd2) 在成功加载资料库后清理 Android sidecar staging 中的 `asset-stage-*.tmp` 和 `bundle-stage-*.tmp`。只看 staging 目录的直接子文件，要求普通文件和精确前缀/后缀，不递归、不跟随符号链接、保留其他文件；清理失败不影响打开资料库。
- Android [run #54](https://github.com/JasperSage/SagerNote/actions/runs/47934708614) 的 JVM 单测、APK 构建、Android 35 Compose E2E、artifact 和 main 预览 Release 全通过，发布 [android-preview-v0.1.54.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.54.1)，APK SHA-256 `71a6454b32d1239740c563b0977e352354cd393624cf87f92b72f1384bf867dd`。repository-quality [run #41](https://github.com/JasperSage/SagerNote/actions/runs/47934708894) 的敏感扫描、五端矩阵、Web pack、Node/Python 合同全通过。
- 新增 JVM 测试模拟强杀后留下的两类 sidecar 临时文件，并确认 staging 下的普通用户文件和子目录内容仍保留。与 run #53 的恢复点安全 GC 联合形成 Android sidecar 暂存回收首个自动测试闭环。
- 五端审计基线更新到 `ea8d55e`。Android sidecar 整体仍 `partial`；下一步是低存储/目录不可用时的原子恢复与真实 SAF provider/播放，之后逐端同步 Web、iOS、macOS、Windows。入口见[矩阵](platform-migration/coverage.json)、[Android进度](mobile-migration/progress.md)、[实施计划](mobile-migration/android-implementation.md)与[任务清单](mobile-migration/tasks.json)。

## 2026-12-08 · Android sidecar 安全回收（CI 全通过；功能仍 partial）

- Android 代码提交 [`ab5808c`](https://github.com/JasperSage/SagerNote/commit/ab5808c7e9a05e5162b8e93cd53b750c21f347d9) 加入启动期 sidecar 回收；完整源码由 [`ecad070`](https://github.com/JasperSage/SagerNote/commit/ecad070f7450cb3819a85f54ddbfdd0dd2d39461) 修复同步截断后重新上传；测试夹具修复在 [`7eafdf5`](https://github.com/JasperSage/SagerNote/commit/7eafdf56df91915ffb60b9f465aba291863670c2)。
- GitHub Android [run #51](https://github.com/JasperSage/SagerNote/actions/runs/47931464743) 暴露首次同步截断 Kotlin 文件，编译失败；#52 的完整文件编译通过，但“未来版本快照保护”测试未先创建 sidecar 目录，抛 `FileNotFoundException`。夹具已修正；[run #53](https://github.com/JasperSage/SagerNote/actions/runs/47932889033) 的 JVM 单测、APK、Android 35 Compose E2E、artifact 和 main 预览 Release 全通过，发布 [android-preview-v0.1.53.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.53.1)，APK SHA-256 `b061a77417da0aa28a4432e8bd135e088cadc45ff510a7141a3512723f0320b1`。repository-quality [run #39](https://github.com/JasperSage/SagerNote/actions/runs/47932889157) 的敏感扫描、五端覆盖、Web pack 与 Node/Python 合约均通过；本机无 JDK，原生证据来自 Actions。
- 回收只在成功启动加载之后执行，读取当前索引和最多三个恢复快照中的 SHA 引用；任一快照存在但无法解析时整轮跳过。只删除专用附件目录内、名称为 64 位小写 SHA-256 的普通文件；不跟随符号链接、不进入 staging，异常不影响打开资料库。测试覆盖恢复点仍引用时保留、所有恢复点轮转后回收、未知格式快照阻止清理。
- 当前五端矩阵审计基线更新为 [`7eafdf5`](https://github.com/JasperSage/SagerNote/commit/7eafdf56df91915ffb60b9f465aba291863670c2)，Android sidecar 整体仍标 `partial`；其余平台不得沿用 Android 完成状态。下一步覆盖低存储/写入中断、强杀恢复和真实 SAF provider，然后按共享契约迁移其余平台。
- 接手入口：[五端覆盖矩阵](platform-migration/coverage.json)、[跨端进度](platform-migration/progress.md)、[Android 进度](mobile-migration/progress.md)、[Android 执行计划](mobile-migration/android-implementation.md)、[Android 任务清单](mobile-migration/tasks.json)。公开夹具使用虚构内容；不提交数据库、API Key、签名材料或用户备份。

## 2026-12-08 · Android 媒体按需读取（CI 已通过；功能仍 partial）

- 代码提交 [`a434afc`](https://github.com/JasperSage/SagerNote/commit/a434afc02a897876470ec6725a48d0f338f7769d) 实现 Android sidecar 按需打开：资料库状态仅保留引用，卡片打开时在后台校验摘要并读取原件；图片按显示尺寸采样，普通启动/保存不再对全库逐字节哈希扫描。`.sager.bundle` sidecar 导出逐文件流式写入并检查摘要；inline JSON 备份媒体总量限制 8 MiB，超过提示改用 bundle。
- Android [run #50](https://github.com/JasperSage/SagerNote/actions/runs/47927947990) 的 JVM 单测、APK 构建、Android 35 Compose E2E、artifact 上传和 main 预览 Release 全部通过。发布 [android-preview-v0.1.50.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.50.1)，APK SHA-256 `de60c034dfa0df82914fee1baba88690b9647e23927af05dc6bbc52a8679cf67`。repository-quality [run #35](https://github.com/JasperSage/SagerNote/actions/runs/47927947505) 的敏感扫描、五端矩阵、Web pack 和 Node/Python 共享契约通过。
- run #49 的 2 个失败项是测试 fixture 把迁移后的 sidecar 送入只接受 inline 的 `LibraryBundle.export`；在 [`a434afc`](https://github.com/JasperSage/SagerNote/commit/a434afc02a897876470ec6725a48d0f338f7769d) 改用无附件 seed 后 run #50 全绿。矩阵审计 SHA 更新为该代码提交。本机无 JDK/Android SDK；原生证据来自 GitHub Actions。
- ANDROID-07 仍为 partial：sidecar GC 与三代恢复点引用保护、低空间/强杀、真机 SAF provider/播放、删除 E2E、自定义元素编辑和真机验证未完成。其它四平台尚未实现该 sidecar bundle 文件合同，不标完成。接续先做 GC/恢复点保护，再覆盖低空间、中断与缺失附件，随后按共享合同迁移 Web、iOS、macOS、Windows。
- 具体变更、限额和可重跑命令见 [Android 执行计划](mobile-migration/android-implementation.md)、[任务清单](mobile-migration/tasks.json)、[移动端进度](mobile-migration/progress.md) 与 [Android README](../apps/android/README.md)。

2026-12-08 · 五端迁移主线（Web、Android、iOS、macOS、Windows）

## 2026-12-08 · Android bundle 文件式暂存（CI 通过，功能仍 partial）

- 本轮提交 [`4569f12`](https://github.com/JasperSage/SagerNote/commit/4569f12c60d573f1f1b824f580b37ae65776a0e6) 将 `.sager.bundle` 导入改为 ZIP 流式解压到应用私有 cache staging，校验 manifest、成员集合、SHA-256、长度和路径后等待用户确认；确认后将原件复制到私有 SHA-256 sidecar，再原子切换 JSON 索引并保留最多三个有效恢复快照。取消、异常和进程重启会清理暂存文件。
- Android [run #48](https://github.com/JasperSage/SagerNote/actions/runs/47920381896) 的 JVM 单测、APK 构建、Android 35 Compose E2E、artifact 上传和 main 预览 Release 全部通过。产物 [android-preview-v0.1.48.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.48.1)，APK SHA-256 `f8915d616316a63243e40d96260ec91735bcc3f017a34b0cf663b96e36a90807`。测试覆盖 prepared bundle 持久化、确认前保持 file-backed、坏暂存附件不切换索引和取消/启动时 staging 清理。repository-quality [run #31](https://github.com/JasperSage/SagerNote/actions/runs/47920382026) 的敏感数据扫描与共享契约/覆盖矩阵检查通过。
- 本机无 JDK/Android SDK；本地敏感数据扫描、Web 单文件一致性、五端矩阵与 Node 24/Python 合同检查通过。Android 编译和模拟器证据来自 run #48。
- Android `sidecar_bundle_import_export` 仍为 `partial`：单附件 8 MiB、bundle 附件 32 MiB、manifest 4 MiB、最多 4096 个附件；应用启动仍会将附件 hydrate 为 runtime `dataUrl`，sidecar GC/lazy media、低空间/强杀、真实 SAF provider/播放和附件删除 E2E 未完成。Web/iOS/macOS/Windows 仍为 `planned`。
- 下一步实现按需媒体读取与恢复点引用安全回收，并覆盖低存储、磁盘中断、丢失原件和真机 SAF。之后按共享合同迁移 Web、iOS、macOS、Windows；Apple runner 未实际构建的平台仍不标记完成。

## 历史基线 · Android `.sager.bundle` 初版（已被文件式 staging 替换）

- 当时的实现提交 [`85b43b2`](https://github.com/JasperSage/SagerNote/commit/85b43b2a0b91a389cb9d63e0f8302c9ca22c2160) 接入共享 `sagernote.bundle@1`，SAF 提供 `.sager.bundle` 导入/导出；验证清单、准确成员集合、路径、board/asset 关联、长度和 SHA-256，再预览并确认恢复。确认后复用 `JsonLibraryStore` 原子替换和三代恢复点。
- 当前仅有有界兼容桥：单附件 8 MiB、总附件 32 MiB；原件导入会短期驻留内存，恢复为旧 inline Base64。没有应用私有 sidecar 文件、流式大附件和侧车事务回滚；不得把 Android 附件存储说成完成。
- Android [run #41](https://github.com/JasperSage/SagerNote/actions/runs/47901768353) 暴露测试把样例误认为只有一个附件；[`85b43b2`](https://github.com/JasperSage/SagerNote/commit/85b43b2a0b91a389cb9d63e0f8302c9ca22c2160) 按新增 payload 的 SHA-256 精确选取后，[run #42](https://github.com/JasperSage/SagerNote/actions/runs/47902985220) 的 JVM 单测、Debug APK 和 Android 35 Compose E2E 全部通过。CI 上传 12.3 MB APK artifact（SHA-256 `5e12017893f4127318a9f0942f4f156c5f57490cf10fdd7c12fefc25125fb537`）；因手动触发事件，预览 Release 步骤跳过，不能称为已发布。
- 同一代码提交的主干 push 自动触发 Android [run #44](https://github.com/JasperSage/SagerNote/actions/runs/47904383760)，单测、APK、Android 35 Compose E2E 和预览发布全通过，发布 [android-preview-v0.1.44.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.44.1)。APK SHA-256 为 `1569703be735d1b94052c83e37308b1adf253d81f3edf5f835a8ffde01d69a4f`；这验证了主干自动构建/发布。该签名仍是供试用的临时 Debug key。
- 交接文档、五端状态表、覆盖审计 SHA 和 Android 验收条件已在 [`db5b711`](https://github.com/JasperSage/SagerNote/commit/db5b71110c01ffb537685ff9eed2a21d80bd14d2) 同步到 main；repo-quality [run #24](https://github.com/JasperSage/SagerNote/actions/runs/47906972252) 通过。其结果记录提交 [`e53d48f`](https://github.com/JasperSage/SagerNote/commit/e53d48f7b08470634a12b77a2914d46c4df60d55) 的 repo-quality [run #25](https://github.com/JasperSage/SagerNote/actions/runs/47907525595) 也通过。
- 覆盖矩阵中 Android 的 `sidecar_bundle_import_export` 仍为 partial，其余四端 planned。下一步推进 Android app-private sidecar staging/原子切换，再把相同合同迁移至 Web、iOS、macOS、Windows。不能提交真实资料、Key 或签名材料。

## 最近一次已验证状态

- 最近 Android 实现基线为 [`b0150eb`](https://github.com/JasperSage/SagerNote/commit/b0150ebb0585342bf4dc4bb077a3cdbb9ab3a062)：[run #47](https://github.com/JasperSage/SagerNote/actions/runs/47913437721) 由 main push 自动触发，单测、APK、Android 35 Compose E2E 和 [android-preview-v0.1.47.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.47.1) 全通过。Windows [run #18](https://github.com/JasperSage/SagerNote/actions/runs/47896614137)、repo-quality [run #28](https://github.com/JasperSage/SagerNote/actions/runs/47912831301) 与 [run #29](https://github.com/JasperSage/SagerNote/actions/runs/47913437482) 成功。
- Android 缓存实现初次提交 [`23322ec`](https://github.com/JasperSage/SagerNote/commit/23322ecf9dc180a38b23e3e30272c968de321690) 的 [run #38](https://github.com/JasperSage/SagerNote/actions/runs/47888451986) 暴露 `MediaPreview.kt` 缺少图片解码用的 `Base64` import；修复 [`9598163`](https://github.com/JasperSage/SagerNote/commit/9598163e7d9e73d15b83af2422e07fd47df62048) 后 Android run #39 全绿。
- iOS [run #6](https://github.com/JasperSage/SagerNote/actions/runs/47896614163) 与 macOS [run #11](https://github.com/JasperSage/SagerNote/actions/runs/47896614164) 因 macOS runner 容量限制、等待 15 分钟未分配 runner 而失败，未执行构建步骤；两端继续 `partial`。本机没有 JDK 或 Xcode，Android/Apple 原生验证以 CI 记录为准。
- 文档-only 路径已实际验证：计划修复提交 [`23e4f31`](https://github.com/JasperSage/SagerNote/commit/23e4f317b86219e2662fa3b49a598db81be3ca08) 只触发仓库隐私/契约 [run #16](https://github.com/JasperSage/SagerNote/actions/runs/47889032976)，没有生成重复平台安装包。
- Node 24 下 Python 与 JavaScript 共享合同检查通过。Android 真实设备 SAF、媒体播放和重启路径，以及 iOS/macOS runner 构建仍待验收。
- 下方细节按历史持续追加；旧的 runner 队列和「下一步」只代表当时状态，接手时以本节及各平台进度文件最后一节为准。

接手后按 [文档索引](README.md) 查对应任务的设计、源码和验收。Android app-private sidecar 与 bundle 文件式 staging/确认恢复已由 run #47/#48 验证；现在从 lazy media 与恢复点感知的 sidecar GC 开始，之后按 [覆盖矩阵](platform-migration/coverage.json)把同一格式迁移到 Web、iOS、macOS、Windows。Apple runner 尚未实际构建的任务不标通过。

## 当前桌面主线

Windows 应用从 [Windows 执行计划](desktop-migration/windows-implementation.md) 与 [任务清单](desktop-migration/tasks.json) 接手，逐项记录在 [Windows 进度](desktop-migration/progress.md)。技术边界是 Tauri 2 原生窗口 + 随包 Node 24 运行时；桌面 UI 复用 Web 源码，桥接继续使用 `prototype/bridge` 和 `packages/canvas`，本机资料库保持 `%USERPROFILE%\\.sagernote\\canvas.sqlite`，外部 Agent 通过 stdio MCP 连接同一文件。桌面端不创建平行 Schema、数据库或 Agent 协议。

Windows 开发版已在本机编译并实际打开，Node bridge 使用隔离的开发数据库；共享契约、桥接权限、Chromium 端到端流程、Rust 检查均通过。Node 24.23.0 与 NSIS 3.13 已在本机完成 Release 构建；安装程序在隔离用户目录启动成功。安装版随包 Node/MCP 对临时资料库完成只读权限检查、直接新增/编辑/读回；独立 MCP 进程修改应用使用的隔离资料库后，已在无需重启的安装版窗口确认新增卡片和「查看更新」提示。桌面 SQLite 关闭重开、恢复点和 `.sager.json` 导入也已纳入隔离回归。GitHub [Windows run #2](https://github.com/JasperSage/SagerNote/actions/runs/47799933652) 已通过并发布 [Windows 预览版](https://github.com/JasperSage/SagerNote/releases?q=windows-preview)。当前清单进入 `WIN-04` 原生窗口多尺寸与系统 DPI 人工复核，详见[Windows进度](desktop-migration/progress.md)和[执行计划](desktop-migration/windows-implementation.md)。开发机默认 Node 16，因此旧版共享脚本和桌面开发需显式使用 Node 22.22.1，安装包由 Node 24.23.0 构建。

Markdown 编辑器与通用弹层已完成一轮改版：桌面使用原文加即时预览，手机切换编辑和预览；格式栏支持常见 Markdown 和快捷键。通用弹层在当前可见视口居中，软键盘变化时同步调整位置。实现和测试入口见[编辑器设计](product/markdown-editor.md)。本地 Chromium/WebKit、桌面多尺寸、数据恢复及随包 MCP 回归通过；实际原生窗口多尺寸和系统 DPI 人工复核仍待做。

[功能审计](product/mobile-feature-audit.md)列出 Web 已验证的闭环和原生首发缺口。[Android 执行计划](mobile-migration/android-implementation.md)是当前原生唯一主线；[任务清单](mobile-migration/tasks.json)按 `BASE-01 → ANDROID-01…10 → iOS → macOS` 排列。新设备先读本文件、[迁移进度](mobile-migration/progress.md)和[工程说明](../apps/android/README.md)，再依任务记录接着做。失败时更新进度和[决策日志](product/android-decisions.md)。此前的草稿、跨资料引用和桌面并排阅读见[实现记录](product/review-implementation.md)。

当前已验证的应用代码基线为 [`8064e3d`](https://github.com/JasperSage/SagerNote/commit/8064e3d2ad3a1446cf41c8eee8cc1de0cc25b846)；Android 媒体实现提交为 [`cd6b491`](https://github.com/JasperSage/SagerNote/commit/cd6b491e22af9f91cf1db09b26ab575e5d869bb5)。Android [run #34](https://github.com/JasperSage/SagerNote/actions/runs/47872999237) 的 JVM、APK、Android 35 Compose E2E 与预览发布均通过，产物 [android-preview-v0.1.34.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.34.1)。path-filter commit [`0edf627`](https://github.com/JasperSage/SagerNote/commit/0edf627ba0bed8cbe383296b0b7cc013faf443cf) 的 Android [run #36](https://github.com/JasperSage/SagerNote/actions/runs/47879759797) 首次 Compose E2E 遇到确认框刚关闭时的 `performMeasureAndLayout called during measure layout`，重跑该失败 job 后通过并发布 [android-preview-v0.1.36.2](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.36.2)；当前待验证的测试同步修复会等下一次 Android CI。Windows [run #16](https://github.com/JasperSage/SagerNote/actions/runs/47879760045) 全步骤通过并发布 [windows-preview-v0.1.16-r1](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.16-r1)，安装包 SHA-256 为 `541e64336a6faf27644ac2ef1619327a2a61d3d3b778774925c4509908171847`。隐私/契约 [run #13](https://github.com/JasperSage/SagerNote/actions/runs/47879759841) 通过。Android/Windows/macOS/iOS 的 build workflow 现正添加 `.md` 负路径过滤，完成后纯文档提交只跑仓库隐私/契约。iOS [run #4](https://github.com/JasperSage/SagerNote/actions/runs/47866346391) 当前 attempt 排队、无 runner 步骤；macOS [run #9](https://github.com/JasperSage/SagerNote/actions/runs/47879759907) 仍排队，Apple 平台继续标记 partial。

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
- Android 当前代码基线 [`9b655c0`](https://github.com/JasperSage/SagerNote/commit/9b655c0bd1a87bffbc8c56dd71d82a087f309e07) 已由 [run #58](https://github.com/JasperSage/SagerNote/actions/runs/47952538965) 验证 JVM 数据测试、APK 构建与 Android 35 Compose E2E；完整 ZIP 输入流 38 MiB 上限的虚拟超限测试通过，预览版见本文件顶部。
- Android 自动发布在 `.github/workflows/android.yml`：影响 Android/共享契约与资源的 `main` 代码推送经 Android 37.2 编译、JVM 和 Android 35 模拟器测试后创建 Debug APK prerelease；纯文档更新只跑仓库隐私/契约检查，不生成重复发布。当前 compile SDK 为 37.2、target SDK 为 36；Runner Debug 签名不能代表正式发行，部分系统升级安装需先卸载旧预览；安装前先导出 `.sager.json`。
- 当前执行环境没有 JDK、Gradle、Android SDK 或模拟器，不能声明本机编译、模拟器或真机已验收。使用 `apps/android/gradlew -p apps/android testDebugUnitTest assembleDebug`、`connectedDebugAndroidTest` 和 `python packages/contracts/verify.py` 在合适环境验证。Windows 共享契约脚本要先把 Node 24 加入 PATH，避免系统 Node 缺少 Web Crypto。
- Android 已支持应用内 OpenAI 兼容 HTTPS 模型调用；API Key 经 Android Keystore AES-GCM 加密后存于应用私有偏好，Agent 修改须经过范围/rev 校验、预览和用户确认。外部 Agent 系统分享仍可用；桌面 stdio MCP 尚未移植为 Android MCP server/client。附件持久化使用应用私有 SHA-256 sidecar，旧 inline 可读，卡片打开时按需校验并读取；bundle 文件式导入需确认后恢复，流式导出可携带原件。限额为 8 MiB/附件、32 MiB 附件总量、4 MiB manifest、38 MiB 完整压缩流和 4096 项；inline JSON 备份媒体总量为 8 MiB。模拟器已覆盖图片/音视频预览、sidecar 恢复、GC 与中断 staging 清理。ANDROID-07 仍 partial：真实 SAF provider/播放、设备低存储/强杀、损坏恢复、自定义字段编辑、PDF/思维导图、TalkBack、大字号和同步待完成。
- 接续时先读本文件顶部最新记录、[跨端进度](platform-migration/progress.md)、[覆盖矩阵](platform-migration/coverage.json)、[Android 执行计划](mobile-migration/android-implementation.md)与[Android 进度](mobile-migration/progress.md)。Android 自动测试已有 run #58 证据；下一步在真实设备验收 SAF、低空间、强杀与恢复，再继续 Web/iOS/macOS/Windows 的共享 bundle sidecar。Apple runner 未执行的作业不能算构建通过。

```sh
python apps/web/pack.py --check
node packages/contracts/verify.cjs
node apps/web/smoke.cjs
node apps/web/review-smoke.cjs
node prototype/bridge/verify.cjs --browser
```

改动 Web 或共用 JS 后先运行 `python apps/web/pack.py`。浏览器测试需要 Playwright。安装 `packages/contracts/requirements.txt` 后可运行 `python packages/contracts/verify.py` 检查标准 Schema。

[产品和主题](product/prism.md) · [截图与样例 PDF](product/mobile-web.md) · [数据设计](product/data-design.md) · [MCP 命令](product/agent-protocol.md)

