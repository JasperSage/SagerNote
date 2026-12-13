## 最新接续（2026-12-13 · PR #1 head 657d88e）

- iOS [#213 attempt 2](https://github.com/JasperSage/SagerNote/actions/runs/49036026473) built the simulator and passed 38/38 unit tests, then executed all six UI flows with 10 failures. The first product assertion was in `testCanvasSearchKeepsQueryWhenReturningFromLibrary`: the enabled Create button ended at y=472.594 while the keyboard began at y=472.175, so its hit region touched or overlapped the keyboard edge by 0.419 pt. The same Create action failed across all six flows. Result artifact [16644776851](https://github.com/JasperSage/SagerNote/actions/runs/49036026473/artifacts/16644776851), SHA-256 `ec7319c00d460df6558a2efca172da68afbfbc2bef84103c631d1321518b8a29`.
- On [657d88e](https://github.com/JasperSage/SagerNote/commit/657d88e0d36b672b67617c77ef1079392a7d0982), the name prompt now reserves 24 pt of clearance above the keyboard while its field is focused. The search round-trip UI test asserts at least a 16 pt gap before checking hittability. Shared schema and stored format did not change.
- The user-reported iOS [run #48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611), job 149855383243, was cancelled after 15 minutes with zero steps; it provides neither build nor test evidence. On current head 657d88e, Quality [#359](https://github.com/JasperSage/SagerNote/actions/runs/49041461731), Android [#254](https://github.com/JasperSage/SagerNote/actions/runs/49041461703), macOS [#189](https://github.com/JasperSage/SagerNote/actions/runs/49041461702), and Windows [#195](https://github.com/JasperSage/SagerNote/actions/runs/49041461720) passed. iOS [#214 attempt 1](https://github.com/JasperSage/SagerNote/actions/runs/49041461787) built the simulator app, passed 38/38 unit tests and 5/6 UI tests. `testNewCardDraftReturnsAfterEditorCloseAndAppRestart` failed after relaunch: the board row was found/tapped, then XCTest received no app-idle notification and timed out querying the board navigation bar; no storage-init alert appeared. Artifact [16647267494](https://github.com/JasperSage/SagerNote/actions/runs/49041461787/artifacts/16647267494), SHA-256 `484fa85b977ecda2224518aae8f624f07ed0302b4ba8a11a287a66a91d5edc04`. Attempt 2 is queued to test reproducibility before code changes.
- D-drive checks passed: sensitive-data scan found no recognized credentials/private keys, 12×5 coverage validation passed, UTF-8 validation covered 217 tracked source/config files, shared corpus recovery/hash verification passed (342 pages), and `git diff --check` passed. This Windows machine has no Xcode.
- Coverage remains unchanged: T04/T05 `in_progress`; iOS/macOS `partial`. Physical-device, accessibility, interruption, recovery, and cross-device acceptance remain open.

Next: inspect iOS #214 attempt 2's full UI result and artifact. If the post-relaunch hang repeats, collect app/simulator diagnostics before changing code; if it passes, isolate suite-order/resource effects. Do not promote platform coverage unless current-head checks and separate device/accessibility/recovery acceptance support it. T04/T05 remain in progress; iOS/macOS remain partial.
## 最新接续（2026-12-13 · PR #1 head 0489eb0）

### iOS #207 失败、修复与 runner 调整

iOS [#207 第 4 次重跑](https://github.com/JasperSage/SagerNote/actions/runs/48998482572) 在旧代码头 b1d18bc 上取得 macOS runner：模拟器 App build 和 38/38 单测通过，但 UI 为 5/6。创建画板名称框出现在辅助功能树中却 `isHittable == false`，点击超时；工件 [16632850505](https://github.com/JasperSage/SagerNote/actions/runs/48998482572/artifacts/16632850505)。提交 [224d009](https://github.com/JasperSage/SagerNote/commit/224d0091e34d133fb3a046480c23a1c84cc3a7af) 调整全屏弹层层级并让 XCTest 等待输入框可点；[c945645](https://github.com/JasperSage/SagerNote/commit/c945645ee75686d759c13b33b8c5207e7273cfe0) 恢复 Swift 文件原有 LF 行尾，缩小差异。

在 c945645 上，iOS #209 的两次尝试都使用 `macos-15-intel`，每次排队 15 分钟后以 `runner_id=0`、0 steps 取消；无构建、单测或 UI 结果。Android #249、Windows #190、macOS #184 与 Quality #354 已通过。macOS #184 attempt 2 全流程通过，预览工件 [16635430056](https://github.com/JasperSage/SagerNote/actions/runs/49013753751/artifacts/16635430056)，SHA-256 `b889c3bd08e57ee23b976bbbe87984e0178fdaf1ebbbf8255924ab801749a4b8`。

提交 [0489eb0](https://github.com/JasperSage/SagerNote/commit/0489eb0cbd597acb95dff5f4dbc6be3dac6c021a) 将 iOS runner 切到已实际运行桌面 CI 的 `macos-26-intel` / Xcode 26.6，并保留 x86_64 simulator 架构。这个 runner 过去在旧源码版本上曾于 Swift 模块发射失败，因此这次必须以当前头 build 和 XCTest 结果为准。新 iOS [#210](https://github.com/JasperSage/SagerNote/actions/runs/49017464325) 已分配 runner，正在安装 XcodeGen；尚无 simulator build 或 XCTest 结论。

### 当前头 CI（0489eb0）

| 工作流 | 当前结果 |
| --- | --- |
| Repository Quality [#355](https://github.com/JasperSage/SagerNote/actions/runs/49017464317) | 通过：敏感数据、编码、共享契约与 12×5 覆盖 |
| Android [#250](https://github.com/JasperSage/SagerNote/actions/runs/49017464328) | 进行中：data/JVM 测试及 APK 构建 |
| Windows [#191](https://github.com/JasperSage/SagerNote/actions/runs/49017464332) | 进行中：Rust 环境准备 |
| macOS [#185](https://github.com/JasperSage/SagerNote/actions/runs/49017464342) | 进行中：Rust 依赖准备 |
| iOS [#210](https://github.com/JasperSage/SagerNote/actions/runs/49017464325) | 已取 runner，XcodeGen 安装中；尚未 build/test |

### 覆盖状态和下一步

本轮没有覆盖单元升级。T04/T05 继续 `in_progress)，iOS/macOS 继续 `partial)。先跑完 #210 的 Xcode project generation、simulator build、单测和 UI 测试；若模块发射失败，保存 Swift compiler 日志并按真实诊断修复。Android、Windows、macOS 和 Quality 在当前新头都要收齐最终结果。iOS 真机、VoiceOver、低存储、进程终止和跨设备恢复仍待验收。


### 接手方式

先查新头 Actions 当前 job 和首错日志，再决定代码动作。runner queue/no steps、源码编译失败和工件服务失败要分开判断；只根据当前头结果更新能力状态。

## 最新接续（2026-12-12 · PR #1 head b62b529）

### 当前五端验证

PR #1 当前代码头 [b62b529](https://github.com/JasperSage/SagerNote/commit/b62b5292b39f5f17d2093fefb34b6966ee0a7fcf) 上，质量、Android、Windows、macOS 工作流已通过。iOS #205 attempt 1 的模拟器构建和 38/38 单测通过，但 UI 4/6，有两项交互断言失败。attempt 2 的构建和单测也通过，UI runner 未启动（XCTDaemonErrorDomain Code 18：AX loaded notification 超时）；attempt 3 正在重跑。iOS 暂不标记通过。原始 iOS 检查 [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 在首个步骤前取消（0 steps）；前一代码头 iOS #204 已完成有效构建与测试，但不能代替当前 #205 的最终结果。

| 检查 | 结果 | 工件 |
| --- | --- | --- |
| Repository Quality [#350](https://github.com/JasperSage/SagerNote/actions/runs/48979819273) | 敏感数据扫描、UTF-8、共享契约与 12×5 覆盖检查通过 | — |
| Android [#245](https://github.com/JasperSage/SagerNote/actions/runs/48979819266) | JVM/data、Debug APK、Android 35 Compose E2E 通过；含原子写入中断恢复测试 | [APK 16618709975](https://github.com/JasperSage/SagerNote/actions/runs/48979819266/artifacts/16618709975) · SHA-256 `c98304cd34908a19ff59c953690b1dc5e59564f70b1a3aee042a1f4cf2df2c92` |
| Windows [#186](https://github.com/JasperSage/SagerNote/actions/runs/48979819245) | Chromium/MCP、Tauri/Rust、NSIS 安装包和存储恢复通过 | [安装包 16618798575](https://github.com/JasperSage/SagerNote/actions/runs/48979819245/artifacts/16618798575) · SHA-256 `dc8e64a63d9f956047e810998a0cdb0ebc5a1a303a8e1c867bd06a116673b475` |
| macOS [#180](https://github.com/JasperSage/SagerNote/actions/runs/48979819253) | WebKit、Tauri/宿主单测、App/DMG、包内 MCP 和恢复通过 | [预览 16618919928](https://github.com/JasperSage/SagerNote/actions/runs/48979819253/artifacts/16618919928) · SHA-256 `c9b2833d9a6a6afd622c09024ad5c9296f92c525844617ebe38dfb21b6896bde` |
| iOS [#205 attempt 2](https://github.com/JasperSage/SagerNote/actions/runs/48979819302) | build 与 38/38 单测通过；UI runner 未初始化，报 AX loaded notification 超时；attempt 3 重跑中 | [工件 16622670816](https://github.com/JasperSage/SagerNote/actions/runs/48979819302/artifacts/16622670816) · SHA-256 `f7588629e2ec1f7e806dc913688e69b6cbb5ec00007dc0f228eaa391209c7f53` |

### T04 原子写入恢复回归

Android 的 `EditorDraftStore` 新增可注入写入边界，生产默认仍写入完整加密 payload。仪器测试模拟只写入半个密文后抛出 `IOException`，确认既有草稿仍可读，首次写入失败的新草稿不存在；Android #245 的整套模拟器测试通过。当前环境没有本机 JDK/Android SDK，此项以 GitHub Android 35 CI 为构建和执行证据。

### 覆盖边界与下一步

本次 `coverage_status_changes=[]`。T04/T05 继续保持 `in_progress`；iOS/macOS 继续保持 `partial`。模拟器 CI 通过不替代真机、VoiceOver、低存储、写入中强杀或跨设备恢复。先检查 iOS #205 attempt 2；若相同 UI 断言再次失败，读取 xcresult 诊断并按真实状态修复名称弹层或测试同步，再验证。随后优先做低存储/进程中断恢复和真机无障碍验收。

文档更新后在 D 盘工作副本复跑隐私扫描、12×5 矩阵、共享契约、Web 包一致性、编码和 `git diff --check`；最终结果写入 PR #2 交接。开发计划、机器可读任务队列和覆盖矩阵见 [PR #2](https://github.com/JasperSage/SagerNote/pull/2)。

## 本轮结果
- 代码只增加一条 iOS UI 回归：创建多张画板、滚到目标行、打开再返回，确认原行仍可见且纵向位置保持。该测试已在当前 PR 代码头运行通过。
- 用户报告的 iOS [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 的 job 在首个步骤前取消（0 steps），没有构建或测试结论；当前代码头的 iOS [#199](https://github.com/JasperSage/SagerNote/actions/runs/48946168173) 已完成替代验收。
- 当前代码头五项工作流均通过：

| 检查 | 结果 | 工件与 SHA-256 |
| --- | --- | --- |
| Repository Quality #344 | 敏感数据扫描、UTF-8、共享契约、12×5 覆盖检查通过 | 无工件 |
| Android #239 | JVM/data、APK、Android 35 Compose E2E 通过 | [APK 16605710755](https://github.com/JasperSage/SagerNote/actions/runs/48946168174/artifacts/16605710755) · `acda29f77e0d32aa1a0f90244ee58480f4ae9b16b8c100af4f9262786ed9b408` |
| Windows #180 | 浏览器/MCP、NSIS 安装包、存储恢复通过 | [安装包 16605292285](https://github.com/JasperSage/SagerNote/actions/runs/48946168159/artifacts/16605292285) · `6641b5f7350f24aa85a395ebfef2ad2309ddaffebce4571e4b409d5c5e6dc386` |
| macOS #174 | WebKit、App/DMG、打包 MCP、存储恢复通过 | [预览 16605057619](https://github.com/JasperSage/SagerNote/actions/runs/48946168161/artifacts/16605057619) · `a97630dd3caf761578eeb250bf815adee309a6970779ad9bd0e2f23d42046cda` |
| iOS #199 | Simulator App build、37/37 单测、5/5 UI 测试通过；包含新滚动锚点测试 | [测试结果 16604873200](https://github.com/JasperSage/SagerNote/actions/runs/48946168173/artifacts/16604873200) · `a9a279dae6c232ebd69a25b7429e182eb882057c94cc721237478263b12b06bf` |

Windows 与 macOS 的 T06 分页基准工件也已上传：Windows [16604732424](https://github.com/JasperSage/SagerNote/actions/runs/48946168159/artifacts/16604732424)，macOS [16604657984](https://github.com/JasperSage/SagerNote/actions/runs/48946168161/artifacts/16604657984)。附件页的原始报告与性能目标见下方 T06 任务记录。

### 文档校验与边界
- D 盘文档副本通过敏感数据扫描、12×5 覆盖校验、JS/Python 契约、Web 独立包一致性、JSON 解析和 `git diff --check`；未发现凭证或私钥。
- 本地没有 Playwright，无法在该文档副本单独运行浏览器 smoke；当前头 Windows/Chromium 与 macOS/WebKit CI 已执行浏览器/MCP 流程。
- 覆盖矩阵本轮不提升任何单元。T04/T05 仍为 `in_progress`，iOS/macOS 仍为 `partial`。iOS 真机、VoiceOver、低存储、进程强杀与跨设备恢复未验收；T05 的嵌套目录滚动锚点也未单独测试。
- PR #1、PR #2 仍开放、未合并；产品实现没有因 CI 通过而标记完成。

### 下一步
1. T05：为嵌套目录返回补滚动锚点 UI 测试，再安排真机与 VoiceOver 检查。
2. T04：继续做低存储、键盘中断、进程强杀和失败写入后的草稿恢复验证。
3. 每次改动沿用“先复现首个失败 → 定点修复 → 契约/隐私/覆盖检查 → 当前代码头五端 CI → 更新工件和交接”的循环；任何一端未跑或未验收都保留未完成状态。
## 当前接续（2026-12-12 · PR #1 head f571320）

- PR #1 当前头 [f571320](https://github.com/JasperSage/SagerNote/commit/f571320eefad83dec65bdf39b9b03a7b36520441)。本轮修复 iOS 文件夹行可访问名称、文件夹创建 UI 测试和首错退出；新增目录/嵌套画板的备份往返单测。
- iOS #196（旧头 035643d）App build、36/36 单测通过；文件夹导航 UI 首次失败。当前头 iOS [#197](https://github.com/JasperSage/SagerNote/actions/runs/48940539995) simulator App build、37/37 单测与 4/4 UI 测试通过，含文件夹/画板返回路径；artifact [16603401021](https://github.com/JasperSage/SagerNote/actions/runs/48940539995/artifacts/16603401021)，SHA-256 `8c71f4751b5b89a962cb19ae79d54b1c0e86e0b962af08e2640f306d8e4943e5`。iOS 仍 partial，因为真机、VoiceOver 与故障恢复测试未做完。
- Quality [#342](https://github.com/JasperSage/SagerNote/actions/runs/48940540159)、Android [#237](https://github.com/JasperSage/SagerNote/actions/runs/48940540097)、Windows [#178](https://github.com/JasperSage/SagerNote/actions/runs/48940540130) 与 macOS [#172](https://github.com/JasperSage/SagerNote/actions/runs/48940539971) 当前头均通过。macOS attempt 2 的 App/DMG、MCP、存储恢复、checksum 全通过；预览工件 [16603228013](https://github.com/JasperSage/SagerNote/actions/runs/48940539971/artifacts/16603228013)，SHA-256 `9d9aceeba7d72a50aab8193f8fdea70e1cc267a92a72a68c8cb15fdfd7fba415`。第一次 Rust setup 的 DNS 问题是环境失败，重跑已通过.
- 用户报告的 [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 是零步骤取消，无源码结论。D 盘文档副本的敏感扫描、矩阵、JS/Python 契约和 Web 包一致性检查通过；本次本地浏览器 smoke 因该副本未安装 Playwright 未能运行。当前头 Windows #178 与 macOS #172 已通过浏览器/MCP E2E；敏感扫描没有发现密钥或私钥。
- T04/T05 继续 in_progress，iOS/macOS 覆盖继续 partial。PR #1/#2 仍 open、未合并。

接续从 T04/T05 的设备验收继续；保留 iOS #197 与 macOS #172 artifact/SHA 作为当前头证据。更新 docs/platform-migration/coverage.json、docs/platform-migration/progress.md、本文件与 docs/product/assessment-2026-12/execution.md。模拟器通过不等于 iOS 平台完整验收.

## 当前接续（2026-12-12 · PR #1 head 035643d）

- [035643d](https://github.com/JasperSage/SagerNote/commit/035643db8cab30eef1101f1d233eed9d445cb145) 仅改 macOS Rust CI setup/cache。Repository Quality [#341](https://github.com/JasperSage/SagerNote/actions/runs/48935287764)、Android [#236](https://github.com/JasperSage/SagerNote/actions/runs/48935287830)、Windows [#177](https://github.com/JasperSage/SagerNote/actions/runs/48935287762) 与 macOS [#171](https://github.com/JasperSage/SagerNote/actions/runs/48935287765) 当前头全通过。
- macOS #171 的 .app/DMG、MCP、存储恢复、checksum 与上传通过；预览 artifact 16601068718（SHA-256 9d1d9d69b6b37637b7a50528d35ee9cbf2c9ec2f656d68d7dda6d8a0cb4bc506），附件分页 artifact 16599868959（SHA-256 c6f99418301c3f351a1ca69d1931dcae414b331fe87c804d92713d32abdcdd84）。
- iOS #196 已完成 simulator App build，但 XCTest 运行超 23 分钟仍无终态；需要继续等，结果出来前保持 iOS partial。#195 36/36 + 4/4 的旧应用头结果保留作历史证据。用户给的 #48745167611 是零步骤取消。
- 当前 coverage.json 需要保留 12 个能力，其中新增的 editor_draft_recovery 已从共享代码分支同步；T04/T05 继续 in_progress。D 盘本次矩阵行更新后须复验，并将新的 docs commit 与 CI 状态写入 PR #2。
- PR #1/#2 均 open、未合并。接手第一步先检查 #196，再完成 D 盘文档验证；不要触碰 D:/code/SagerNote 里的用户未提交内容。

## 当前接续（2026-12-12 · PR #1 head f53f327）

- iOS [#186](https://github.com/JasperSage/SagerNote/actions/runs/48907703422) 在恢复 UTF‑8 源码后进入 Swift 编译，终于给出实际源码错误：EditorDraftStore.swift 第 147 行把 SHA256.Digest.count 当作整数，但当前工具链解析为 Sequence.count(where:) 函数。提交 [f53f327](https://github.com/JasperSage/SagerNote/commit/f53f3276bac66501ff6a3c9944e968645118bcc9) 改用 SHA‑256 固定长度 32 字节，保留原有稳定 ID 输出；已有单测覆盖 16 字节前缀与 32 字节完整摘要。
- iOS #186 的慢类型检查提示指出 CanvasScreen.swift 第 357 行的 body 约 1.958 秒，另外两个 body 分别约 532 ms 和 428 ms。当前优先让修复后代码通过编译和 XCTest；若后续仍需拆分，先针对这一段，不预先做大规模重构。
- 当前 head 的 Repository Quality [#332](https://github.com/JasperSage/SagerNote/actions/runs/48908754700) 已通过源码编码、敏感数据、共享契约和覆盖矩阵检查。本机 217 个追踪源码/配置文件 UTF‑8 扫描也通过。
- 当前 head CI 状态：iOS #187 in_progress，Android #227 in_progress，Windows #168 in_progress，macOS #162 in_progress。各端未完成项见对应 Actions；本次覆盖矩阵未升级，iOS partial，T04/T05 in_progress。
- iOS #185/#186 的 Xcode 服务/源码错误均发生在未通过 build 的版本，XCTest 没有开始；只有 #187 build 与测试通过后才可改变 iOS 覆盖状态。Android #221 teardown flaky 风险仍未定位。

### 下一步
检查 #187 的慢类型检查与 build/XCTest 完整结果，并收齐 #227/#168/#162。若只剩 CanvasScreen 复杂表达式导致构建压力，再拆分行 357 对应的视图，保留交互与无障碍 ID，随后按当前 head 重跑 Apple 检查。

接续时先看 iOS #187 的 Swift 编译诊断与 XCTest，不再重复 whole-module 模式；再确认当前 head 上 Android #227、Windows #168、macOS #162。恢复源码与修复 SHA256 摘要长度后，只有通过完整 build/test 才能提高平台覆盖。

---

## 当前接续（2026-12-12 · PR #1 head 620da7c）

- 提交 [620da7c](https://github.com/JasperSage/SagerNote/commit/620da7cfeef7afc83072a6c481223c24e089aa76) 修复 iOS 编译输入：apps/ios/Sources/SagerNote/CanvasScreen.swift 在 [e21d184](https://github.com/JasperSage/SagerNote/commit/e21d1840d47fbbc937c2926b2d0a2b6f68ec354c) 变成非 UTF‑8 二进制 blob；已从有效历史版本恢复，保留返回资料库标识，并移除已由 SagerRootView 同步完成的延迟选板逻辑。
- 增加 scripts/verify_source_encoding.mjs 并纳入 Repository Quality。D 盘本机检查覆盖 217 个追踪源码/配置文件、0 个编码错误；当前 head 的 [Quality #331](https://github.com/JasperSage/SagerNote/actions/runs/48907703444) 隐私、源码编码、共享契约和平台矩阵检查均通过。
- 旧代码头 94a0b79 的 Android [#225](https://github.com/JasperSage/SagerNote/actions/runs/48904713318)、Windows [#166](https://github.com/JasperSage/SagerNote/actions/runs/48904713384)、macOS [#160](https://github.com/JasperSage/SagerNote/actions/runs/48904713331) 均全流程通过；Android、Windows、macOS 工件与 SHA‑256 保存在机器快照。这些是修复前代码头证据，不冒充当前头验收。
- 修复后的当前 head：Android [#226](https://github.com/JasperSage/SagerNote/actions/runs/48907703361) 已过 JVM/data 与 APK，Compose E2E 进行中；Windows [#167](https://github.com/JasperSage/SagerNote/actions/runs/48907703362) 已过浏览器/MCP、附件分页和布局检查，Tauri 检查进行中；macOS [#161](https://github.com/JasperSage/SagerNote/actions/runs/48907703392) 正在配置 Rust；iOS [#186](https://github.com/JasperSage/SagerNote/actions/runs/48907703422) 正在安装 XcodeGen，尚未构建。
- iOS [#185](https://github.com/JasperSage/SagerNote/actions/runs/48904713415) 使用损坏源码，在 EmitSwiftModule 阶段仍由 Xcode service 终止，XCTest 未开始；不能用于判断恢复是否有效。#186 是首个有效源码复验。本轮覆盖状态未升级：iOS partial，T04/T05 in_progress；Android #221 teardown 波动仍未定位。

### 下一步
收齐 #186 的模拟器 build 与 XCTest，再按当前 head 收齐 #226/#167/#161。若恢复源码后模块发射仍失败，依照慢类型检查诊断拆分热点并继续留存失败步骤、日志与回退点。

接续时按当前 head 区分历史通过与新头待验收。先读本节，再读 [平台进度](../docs/platform-migration/progress.md)、[覆盖矩阵](../docs/platform-migration/coverage.json)、[机器任务队列](product/assessment-2026-12/tasks.json)。目前 #186/#226/#167/#161 仍待结果；不能把旧 head 成功或 runner setup 写成当前平台完成。

---

## 当前接续（2026-12-12 · PR #1 head 94a0b79）

- Repository Quality [#330](https://github.com/JasperSage/SagerNote/actions/runs/48904713380) 已通过当前代码头的全仓敏感数据扫描、共享契约与平台覆盖检查。
- Android [#225](https://github.com/JasperSage/SagerNote/actions/runs/48904713318) 的 JVM/data 与 APK 阶段已通过，Android 35 Compose E2E 进行中；Windows [#166](https://github.com/JasperSage/SagerNote/actions/runs/48904713384) 的浏览器/MCP 与附件分页已通过，桌面布局检查进行中。二者还没有当前 head 的最终验收结论。
- macOS [#159](https://github.com/JasperSage/SagerNote/actions/runs/48898378459) 在 PR 更新时于宿主单测阶段取消，未完成 App/DMG 与恢复验收；当前 head 的 [#160](https://github.com/JasperSage/SagerNote/actions/runs/48904713331) 正在安装 Rust。
- iOS [#184](https://github.com/JasperSage/SagerNote/actions/runs/48898378447) 两次在编译全部 12 个 SagerNote Swift 源文件约 22 分钟后被 Xcode build service 终止，没有 Swift 源码诊断，XCTest 未开始。代码提交 [94a0b79](https://github.com/JasperSage/SagerNote/commit/94a0b79540f2890a5ddbb918dd857e00eeb8ae8c) 让 [#185](https://github.com/JasperSage/SagerNote/actions/runs/48904713415) 恢复 Swift batch 模式并输出慢速表达式/函数类型检查提示；当前仍在安装 XcodeGen，构建尚未启动。
- 本次未升级平台覆盖：iOS 继续 partial，T04/T05 继续 in_progress；Android #221 的 Activity teardown SlotWriter 偶发失败仍是未定位风险。CI 结果与下一步入口已同步到任务队列、覆盖矩阵和交接文档。

### 下一步
先检查 #185 是否输出具体慢类型检查点，再决定是否拆分对应视图或模型；继续收齐 #225/#166/#160。若 build service 再次终止，记录当前编译分区与日志后再调整，不做同参数重跑。

接续入口：先读本文件本节，再读 [平台进度](../docs/platform-migration/progress.md)、[覆盖矩阵](../docs/platform-migration/coverage.json)、[机器任务队列](product/assessment-2026-12/tasks.json)。当前 iOS 构建未通过，其他平台必须按本 head CI 最终结果更新；不要把 runner 准备或前置步骤写成平台完成。
## 最新接续（2026-12-12 · PR #1 head de351a5）

- Repository Quality [#329](https://github.com/JasperSage/SagerNote/actions/runs/48898378754) 已通过当前 head 的全仓敏感数据扫描、共享契约与平台覆盖检查；新增 iOS workflow 文件敏感模式扫描 0 命中。
- Android [#224](https://github.com/JasperSage/SagerNote/actions/runs/48898378499) 当前 head 全流程通过：JVM/data、Debug APK、Android 35 Compose E2E 和工件上传；工件 [16580973363](https://github.com/JasperSage/SagerNote/actions/runs/48898378499/artifacts/16580973363)，SHA-256 为 f5621b713eae60cf4aa95f3e045fd74c13d5493df9f03d4edb14bc967e133f89。
- iOS [#183](https://github.com/JasperSage/SagerNote/actions/runs/48891034561) 两次构建尝试都在 SagerNote 的 EmitSwiftModule 阶段遇到 Xcode build service 终止；ZIPFoundation 已编译成功、没有 Swift 源码诊断，XCTest 未开始。
- 代码提交 [de351a5](https://github.com/JasperSage/SagerNote/commit/de351a566752d8db09ff989fe61404d36ace7958) 为 iOS build/test 加入 SWIFT_COMPILATION_MODE=wholemodule。iOS [#184](https://github.com/JasperSage/SagerNote/actions/runs/48898378447) 已进入模拟器 App 构建，XCTest 待 build 完成后运行；whole-module 仍是待验证的 CI 试验。
- 当前 head 的 macOS [#159](https://github.com/JasperSage/SagerNote/actions/runs/48898378459) 正在准备 Rust，Windows [#165](https://github.com/JasperSage/SagerNote/actions/runs/48898378408) 正在构建 NSIS 安装包。覆盖状态无变化：iOS partial，T04/T05 继续 in_progress；Android #221 的 Activity teardown SlotWriter 两次失败、第三次通过仍是未定位风险。PR #1/#2 保持 open、未合并。
- 接续：检查 #184 的完整 build/XCTest，再记录 #159/#165 最终步骤。若 iOS 再于模块发射阶段退出，基于日志进行 SwiftUI 视图/目标隔离，不再仅靠重复重跑推断修复。

## 最新接续（2026-12-12 · PR #1 head de351a5）

- Repository Quality [#329](https://github.com/JasperSage/SagerNote/actions/runs/48898378754) 已通过当前 head 的全仓敏感数据扫描、共享契约与平台覆盖检查。新增 iOS workflow 规则的本轮敏感模式扫描为 0 命中。
- iOS [#183](https://github.com/JasperSage/SagerNote/actions/runs/48891034561) 已完成 XcodeGen 与工程生成；模拟器构建自动重试两次都在 SagerNote 的 EmitSwiftModule normal x86_64 阶段失败。日志确认 ZIPFoundation 编译成功、没有 Swift 源码诊断，Xcode build service 随后终止；XCTest 未开始，也没有测试结果工件。
- 新代码提交 [de351a5](https://github.com/JasperSage/SagerNote/commit/de351a566752d8db09ff989fe61404d36ace7958) 为 iOS build/test 加入 SWIFT_COMPILATION_MODE=wholemodule，作为下一次受控构建模式试验。iOS [#184](https://github.com/JasperSage/SagerNote/actions/runs/48898378447) 已取得 runner、XcodeGen 运行中，build 与 XCTest 待结果；该设置尚未验证有效。
- 当前 head 的 Android [#224](https://github.com/JasperSage/SagerNote/actions/runs/48898378499)、macOS [#159](https://github.com/JasperSage/SagerNote/actions/runs/48898378459)、Windows [#165](https://github.com/JasperSage/SagerNote/actions/runs/48898378408) 均在执行中。前一 app-code head 393411a 的 Android #223、macOS #158、Windows #164 成功记录保留为历史证据，不能代替新 head 结果。
- 覆盖状态无变化：iOS 仍 partial，T04/T05 继续 in_progress；Android #221 的 Activity teardown SlotWriter 两次失败、第三次通过仍是未定位风险。PR #1/#2 保持 open、未合并。
- 接续：逐项检查 #184 的 swiftc 命令、simulator build 和 XCTest；再记录 #224/#159/#165 的最终步骤。若 #184 仍在模块发射阶段失败，基于新日志拆分高复杂 SwiftUI 视图/模块并保留真实编译证据，不再仅靠重跑推断修复。

## 最新验证（2026-12-12 · PR #1 head 393411a）

- Repository Quality [#328](https://github.com/JasperSage/SagerNote/actions/runs/48891034523) 已通过全仓敏感数据扫描、共享契约与平台覆盖检查；workflow 改动文件本地敏感模式扫描 0 命中。
- Android [#223](https://github.com/JasperSage/SagerNote/actions/runs/48891034524) 全流程通过：JVM/data、APK、Android 35 Compose E2E；工件 [16579790457](https://github.com/JasperSage/SagerNote/actions/runs/48891034524)。Windows [#164](https://github.com/JasperSage/SagerNote/actions/runs/48891034588) 全流程通过：Web/MCP/存储、浏览器 E2E、Tauri/Rust、NSIS 安装包与恢复验证；安装包工件 16578227001。
- macOS [#158](https://github.com/JasperSage/SagerNote/actions/runs/48891034541) 当前 head 全流程通过：WebKit/桌面布局、Tauri、宿主单测、App/DMG、随包 MCP、存储恢复及校验和；预览工件 16579877079，附件分页基准 16579791433。
- iOS [#183](https://github.com/JasperSage/SagerNote/actions/runs/48891034561) 已完成 XcodeGen 和工程生成，simulator app build 仍进行中，XCTest 尚未开始。新设置为 x86_64、xcodebuild -jobs 1、关闭 Swift batch mode 和 explicit modules。前一轮 iOS #182 两次在 ZIPFoundation 触发 Xcode build-service crash，未开始 XCTest；只有 #183 的 build 与 XCTest 都通过才更新 iOS 覆盖状态。
- Android #221 曾在两次不同 E2E 的 Activity 销毁时出现 Compose SlotWriter 崩溃，第三次完整重跑通过；仍记录为未定位的稳定性风险。覆盖矩阵状态无变更，iOS 保持 partial，T04/T05 仍 in_progress。用户提供的 [iOS #159 旧检查](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 是零步骤/未取得 runner 取消，不是当前代码失败，也不提供构建证据。PR #1/#2 仍 open、未合并。

## 上一轮最新验证（2026-12-12 · PR #1 head a899bd1）

- Repository Quality [#326](https://github.com/JasperSage/SagerNote/actions/runs/48881981936) 全仓扫描与契约校验通过；Windows [#162](https://github.com/JasperSage/SagerNote/actions/runs/48881981829) 全工作流通过。
- Android #221 在当前代码首轮和第二轮有 Activity 销毁异常；第三次失败 job 重跑通过。iOS #181 的首次工作流和一次手动重跑都在 Xcode 服务崩溃处失败；Apple 工作流结果不作为平台验收。

## 最新验证（2026-12-12 · PR #1 head a899bd1）

- Repository Quality [#326](https://github.com/JasperSage/SagerNote/actions/runs/48881981936) 已通过全仓敏感数据扫描、共享数据契约与平台覆盖矩阵检查。
- 工作流提交 [a899bd1](https://github.com/JasperSage/SagerNote/commit/a899bd1642324323fb07bd8ab9bb4aab45164af8) 将 iOS runner 改为 `macos-15-intel`、Xcode 26.3。前一轮 macos-26 ARM 和 macos-15 ARM 均因零步骤、未取得 runner 取消；#178 Intel/Xcode26.6 则在 Swift 模块编译时发生 Xcode 服务终止。
- iOS [#181](https://github.com/JasperSage/SagerNote/actions/runs/48881981959) 已取得 macos-15 Intel runner，正在安装 XcodeGen；工程生成、模拟器 build 与 XCTest 尚未完成。这是该 runner/Xcode 组合首次实际执行，不能先行认定通过。
- Android [#221](https://github.com/JasperSage/SagerNote/actions/runs/48881981888)、Windows [#162](https://github.com/JasperSage/SagerNote/actions/runs/48881981829) 与 macOS [#156](https://github.com/JasperSage/SagerNote/actions/runs/48881981916) 正在当前 head 上重跑。
- 上一 workflow head 的 Android #220、Windows #161、macOS #155 均通过；本次只改 iOS CI runner/toolchain，但当前 head 的其他平台结果仍以本轮工作流为准。
- [GitHub macOS 15 镜像](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-Readme.md)包含 Xcode 26.3；本轮敏感模式扫描无命中。覆盖矩阵未升级，iOS 保持 partial，T04/T05 继续 in_progress。PR #1/#2 保持 open、未合并。

## 上一轮接续（2026-12-12 · PR #1 head c8f3385）

- iOS [#173](https://github.com/JasperSage/SagerNote/actions/runs/48813106854) 在 `SagerNote / EmitSwiftModule` 因 Xcode build-service termination 失败，没有 Swift 源码诊断，XCTest 未开始。#174 的 LibraryScreen 拆分仍未验证。
- iOS [#174](https://github.com/JasperSage/SagerNote/actions/runs/48822733149) 与 macOS [#149](https://github.com/JasperSage/SagerNote/actions/runs/48822733158) 均在第一步前取消；Code Review 注释说明 hosted runner 多次未接手。
- 工作流提交 [c8f3385](https://github.com/JasperSage/SagerNote/commit/c8f3385f790235f5f4e5ad71e0b141d4f79bd1b5) 将 iOS CI 调到此前实际接手过 runner 的 `macos-15-intel`，锁定已安装的 Xcode 26.3，继续用 x86_64 模拟器。iOS [#175](https://github.com/JasperSage/SagerNote/actions/runs/48826063070) 已排队。
- Repository Quality [#320](https://github.com/JasperSage/SagerNote/actions/runs/48826062997)、Android [#215](https://github.com/JasperSage/SagerNote/actions/runs/48826063348)、Windows [#156](https://github.com/JasperSage/SagerNote/actions/runs/48826063064) 运行中；macOS [#150](https://github.com/JasperSage/SagerNote/actions/runs/48826063272) 排队。
- workflow 文件敏感数据模式扫描无命中；#320 仓库级扫描待验。覆盖矩阵状态未变化，T04/T05 为 `in_progress`，iOS remains partial。

## 上一轮接续（2026-12-12 · PR #1 head b042fc5）

- [iOS #173](https://github.com/JasperSage/SagerNote/actions/runs/48813106854) 在 macos-26-intel/Xcode 26.6 的 x86_64 `SagerNote / EmitSwiftModule` 阶段遇到 Xcode build-service termination；约 24 分钟后失败，没有 Swift 源码诊断，XCTest 未运行。
- [b042fc5](https://github.com/JasperSage/SagerNote/commit/b042fc511f376650f632afce787efb2a094d9a5f) 将 LibraryScreen 的列表、工具栏、弹层、导入和导出回调拆开，以降低单个 SwiftUI View 的编译负担。此改动是待验证的缓解尝试。
- Repository Quality [#319](https://github.com/JasperSage/SagerNote/actions/runs/48822733350)、Android [#214](https://github.com/JasperSage/SagerNote/actions/runs/48822733274)、Windows [#155](https://github.com/JasperSage/SagerNote/actions/runs/48822733117) 均通过。iOS [#174](https://github.com/JasperSage/SagerNote/actions/runs/48822733149) 与 macOS [#149](https://github.com/JasperSage/SagerNote/actions/runs/48822733158) 排队，尚无步骤。
- 本次 Swift 源码六类敏感数据模式扫描无命中；Quality #319 仓库扫描、共享契约和平台矩阵校验通过。矩阵能力状态没有变化，T04/T05 仍 `in_progress`，iOS 仍 partial。
- 接续检查 #174、#149 的实际结果；iOS 只有 simulator build 和 XCTest 都通过才能更新验收证据。

## 上一轮接续（2026-12-12 · PR #1 head b042fc5）

- iOS [#173](https://github.com/JasperSage/SagerNote/actions/runs/48813106854) 已获得 macos-26-intel/Xcode 26.6 runner，XcodeGen 和工程生成通过；模拟器 App 在 `SagerNote` 主模块 `EmitSwiftModule normal x86_64` 阶段约 24 分钟后因 Xcode build service terminated 失败。没有 Swift 源码诊断，XCTest 被跳过。
- [b042fc5](https://github.com/JasperSage/SagerNote/commit/b042fc511f376650f632afce787efb2a094d9a5f) 将 iOS LibraryScreen 拆为列表、工具栏、弹层和导入/导出回调，目标是降低 SwiftUI 单体视图的编译压力；这是待验证的缓解假设，不能当作已修复。
- Repository Quality [#319](https://github.com/JasperSage/SagerNote/actions/runs/48822733350)、Android [#214](https://github.com/JasperSage/SagerNote/actions/runs/48822733274)、Windows [#155](https://github.com/JasperSage/SagerNote/actions/runs/48822733117) 正在验证；iOS [#174](https://github.com/JasperSage/SagerNote/actions/runs/48822733149) 与 macOS [#149](https://github.com/JasperSage/SagerNote/actions/runs/48822733158) 排队。
- #173 之前的 Quality #318 全仓敏感数据扫描、共享契约和覆盖矩阵通过；本次 Swift 文件六类凭证/私钥模式扫描无命中。文档 JSON 结构有效，矩阵能力状态无变化。
- T04/T05 继续 `in_progress`；iOS 保持 partial。只有 #174 的模拟器 build 和 XCTest 都通过，才登记新的自动化验收证据。

## 上一轮接续（2026-12-12 · PR #1 head 9f9587e）

- iOS #172 的 GitHub 诊断明确指出 arm64 hosted runner 容量不足；它没有运行任何构建步骤。代码提交 [9f9587e](https://github.com/JasperSage/SagerNote/commit/9f9587e7e3658ab83034a19a14424b0f6487dc1e) 将 iOS workflow 改为 macos-26-intel / Xcode 26.6 / x86_64 simulator。
- 当前 iOS [#173](https://github.com/JasperSage/SagerNote/actions/runs/48813106854) 已获得 runner；XcodeGen、工程生成通过，App 编译仍在执行，XCTest 未开始。
- 同一 head 的 [Repository Quality #318](https://github.com/JasperSage/SagerNote/actions/runs/48813106249)、[Android #213](https://github.com/JasperSage/SagerNote/actions/runs/48813106327)、[Windows #154](https://github.com/JasperSage/SagerNote/actions/runs/48813106809)、[macOS #148](https://github.com/JasperSage/SagerNote/actions/runs/48813106459) 均通过；macOS 验证包含 WebKit、MCP/存储、App/DMG、恢复及校验和。
- 六类敏感数据模式扫描与 Quality #318 仓库扫描通过；任务和矩阵 JSON 已解析验证。五端覆盖矩阵状态没有变化；T04/T05 继续 `in_progress`，iOS 仍 partial。
- 接续先等 #173 编译和 XCTest 给出结果。若失败，读取 job log 针对性修复；不得把 runner 接手、工程生成或编译中视作完成。PR #1/#2 保持 open、未合并。

## 上一轮接续（2026-12-11 · PR #1 head 9f9587e）

- GitHub 对 iOS #172 的诊断注释确认：托管 macOS arm64 runner 多次未能接手，受容量限制；任务在第一步前取消，未运行 XcodeGen、编译或 XCTest。用户提供的检查 #48745167611 属于旧 head，也不能作为当前 iOS 验收证据。
- 代码提交 [9f9587e](https://github.com/JasperSage/SagerNote/commit/9f9587e7e3658ab83034a19a14424b0f6487dc1e) 只改 iOS CI：切到 macos-26-intel / Xcode 26.6，模拟器构建和测试指定 x86_64。没有改应用运行逻辑。
- Repository Quality [#318](https://github.com/JasperSage/SagerNote/actions/runs/48813106249) 已通过敏感数据扫描、共享契约和平台矩阵检查。Android [#213](https://github.com/JasperSage/SagerNote/actions/runs/48813106327) 与 Windows [#154](https://github.com/JasperSage/SagerNote/actions/runs/48813106809) 运行中；iOS [#173](https://github.com/JasperSage/SagerNote/actions/runs/48813106854) 和 macOS [#148](https://github.com/JasperSage/SagerNote/actions/runs/48813106459) 在本次记录时排队。
- 敏感信息扫描：修改后的 workflow 针对 token、私钥、访问凭证模式无命中；仓库级扫描由 Quality #318 通过。文档 JSON 结构与覆盖矩阵字段在提交前解析校验；矩阵能力状态没有变化。
- T04/T05 仍为 `in_progress`；iOS 继续标为 partial。队列中的任务不算构建结果；只有 #173 完成 XcodeGen、x86_64 simulator build 和 XCTest 后才能更新证据，真机验收仍单列。
- 接续：先检查 #173 的 runner 是否接手，再按实际失败步骤处理。不要重复提交相同 arm64 零步骤重跑；不合并 PR #1/#2。

## 上一轮审计（2026-12-11 · PR #1 head 5dcc39f）

- 用户附的 iOS 检查属于旧 head `dec5b77`；重新加载确认当前 head 为 [5dcc39f](https://github.com/JasperSage/SagerNote/commit/5dcc39f852f0a49fd001c997b353d048ee9b7c2d)，PR #1 仍开放、未合并。
- Repository Quality [#317](https://github.com/JasperSage/SagerNote/actions/runs/48802292713)、Android [#212](https://github.com/JasperSage/SagerNote/actions/runs/48802292799) attempt 2、Windows [#153](https://github.com/JasperSage/SagerNote/actions/runs/48802292605)、macOS [#147](https://github.com/JasperSage/SagerNote/actions/runs/48802292569) 均通过。macOS 完成 WebKit/布局、MCP/存储契约、host 单测、app/DMG、打包 MCP、恢复、校验和与 artifact 上传。
- iOS #171 在 Xcode 26.5 Intel 上两次停在主目标 `EmitSwiftModule` 并终止，没有 Swift 源码错误诊断，XCTest 未开始。改用 macos-26 / Xcode 26.6 / arm64 后，iOS [#172](https://github.com/JasperSage/SagerNote/actions/runs/48802292616) attempt 1 与 attempt 2 都等待约 15 分钟后取消，均为 0 steps、runner 名为空，原因未知；两次都没有进入 XcodeGen或编译。
- Android #212 首次失败于 Gradle 插件仓库解析；attempt 2 在同一 head 通过数据/JVM、APK 和 Android 35 Compose E2E。PR 预览发布步骤按 workflow 设计跳过。
- 六类敏感凭证规则扫描对 workflow 与文档无命中；Quality #317 仓库隐私扫描通过。平台矩阵无状态变化，T04/T05 保持 `in_progress`；iOS 仍 partial，不能标记完成。
- 下一步先解决 macOS runner 可用性或改选确认可用的 runner；不能重复相同 arm64 零步骤任务。iOS 的 XcodeGen、模拟器 build、XCTest 都需要新证据后再改矩阵。PR #2 文档分支独立开放。

## 最新接续（2026-12-11 · PR #1 head eed03de）

- PR #1 当前代码 head 为 [eed03de](https://github.com/JasperSage/SagerNote/commit/eed03dea3031ee332dc804ebc47c7fac7a1977d0)，PR #2 文档分支仍保持独立。不要合并任何 PR。
- 本轮修复：Android API Key 配置 Compose E2E 主动按返回关闭 Agent 面板，避免测试 teardown 时 Compose SlotTable 崩溃；WebKit 严格错误检查只过滤 macOS 原生媒体 placard 且支持 file/null 与 localhost blob 来源；MCP 浏览器验收按 `SAGER_ENGINE` 选择 WebKit 或默认 Chromium；iOS workflow 改为 macos-26 Apple Silicon + arm64 simulator。
- 已通过当前 head 的 Repository Quality [#312](https://github.com/JasperSage/SagerNote/actions/runs/48782171609) 和 Android [#207](https://github.com/JasperSage/SagerNote/actions/runs/48782171754)。Windows [#148](https://github.com/JasperSage/SagerNote/actions/runs/48782171593) 正在执行安装包与安装后检查；macOS [#142](https://github.com/JasperSage/SagerNote/actions/runs/48782171634) 正在执行，尚停在 Rust toolchain setup；iOS [#167](https://github.com/JasperSage/SagerNote/actions/runs/48782171835) queued、0 steps。
- iOS #166 在 macos-26 arm64 runner 多次未接手后被取消；重跑 #167 仍排队，尚无 XcodeGen、simulator build 或 XCTest。用户最初附带的取消检查 #48745167611 也没有任何 steps。Apple 取消不是 build pass；iOS remains unverified。
- macOS #141 在本 head 之前的提交完成所有 11 组 WebKit 产品流程和 review smoke，但 bridge MCP browser flow 失败，因为 `verify.cjs` 硬编码 Chromium，而 CI 仅安装 WebKit。#142 将验证依据切到 `SAGER_ENGINE=WebKit`，结果仍待查。上一轮 Windows #147/#Android #206 的通过记录不能替代当前 head。
- 当前 feature 覆盖矩阵无状态变化，T04/T05 仍为 `in_progress`；Android 整端仍 partial。不要把 CI 自动化外推到真实设备、WebView2/WKWebView 手工验收。
- 源代码改动已用六类 token/private-key pattern 扫描，Quality #312 隐私扫描通过。五份文档提交前也执行相同规则与 JSON/矩阵结构校验；不含用户库、真实附件、API Key、签名材料或本机路径。

接续先查 #148/#142/#167 的当前结果。平台只在完整 workflow 通过后记录自动构建通过；真机/宿主检查继续单列。之后沿 T04、T05 工单验收草稿恢复、精准排序和目录返回，状态不要提前升级。

**新设备恢复上下文**：clone 后先读本节、[实施模型手册](product/assessment-2026-12/execution.md)、[任务队列](product/assessment-2026-12/tasks.json)、[五端覆盖矩阵](platform-migration/coverage.json)和[迁移进度](platform-migration/progress.md)。当前 docs 分支的 `latest_ci_snapshot.workflow_head` 是可复核的代码 head。

---

# SagerNote 开发接手摘要

## 最新接续（2026-12-11 · PR #1 head 500b37a）

- iOS #164 在 x86_64-only 下仍因 Xcode build service 于 ZIPFoundation 编译中崩溃两次，未出现 Swift 源码错误，XCTest 跳过。新 head [500b37a](https://github.com/JasperSage/SagerNote/commit/500b37a5887fff7818c79964f0d1e111e36e403f) 再加入 `-jobs 1` 和 `SWIFT_ENABLE_BATCH_MODE=NO`，iOS #165 待验。
- macOS #139 的 WebKit 用例成功运行 11 组产品流程；strict console assertion 只因 WebKit 原生媒体控件的 placard 资源日志失败。新 head 在 [smoke.cjs](https://github.com/JasperSage/SagerNote/blob/500b37a5887fff7818c79964f0d1e111e36e403f/apps/web/smoke.cjs) 仅忽略 WebKit 下三种确切媒体 placard 消息，保留其他所有 console/page 错误；macOS #140 待验。
- Repository Quality #310、Android #205、Windows #146、iOS #165、macOS #140 目前均已触发；#310/平台最终结果待定。前一 head 06c282e 的 Android #204 和 Windows #145 全通过；Android 包与 Windows 安装包当前不发布，因为是 PR 验证。
- 覆盖矩阵不提升任何格，T04/T05 保持 `in_progress`。源文件与 workflow 的六类敏感规则扫描无命中；更新后五份文档另行扫描。
- 文档 PR #2 保持打开；文档分支没有跑完整 repo CI（PR 路径过滤），本次执行 coverage 结构校验与敏感规则扫描，不把它标为完整 CI。

接续先核对 [iOS #165](https://github.com/JasperSage/SagerNote/actions/runs/48776839411)、[macOS #140](https://github.com/JasperSage/SagerNote/actions/runs/48776839279) 和其余当前 head 工作流，确认构建与测试实际通过后再更新覆盖状态。

## 最新接续（2026-12-11 · PR #1 head 7611b128）

- 代码 head 为 [7611b128](https://github.com/JasperSage/SagerNote/commit/7611b12852547e7efe0d306761cc3c39acaed592)。修改 iOS 草稿 ID/文件名的 SHA-256 十六进制转换，改为显式字节循环，并新增稳定值回归断言；结果必须与旧格式完全一致。
- Repository Quality [#306](https://github.com/JasperSage/SagerNote/actions/runs/48760639407) 已通过敏感数据扫描、共享契约与覆盖矩阵校验。Android [#201](https://github.com/JasperSage/SagerNote/actions/runs/48760639548) 全通过，包含数据单测、APK 与 Android 35 Compose E2E。Windows [#142](https://github.com/JasperSage/SagerNote/actions/runs/48760639416) 全通过，包含 Web/MCP、Tauri/Rust、NSIS 安装、重启恢复及随包 MCP。
- iOS [#161](https://github.com/JasperSage/SagerNote/actions/runs/48760639421) 已取得 macos-15-intel runner；XcodeGen 和工程生成通过，模拟器 App 编译仍在执行，XCTest 尚未开始。macOS [#136](https://github.com/JasperSage/SagerNote/actions/runs/48760639444) 已取消，0 个步骤；当前诊断无 runner 日志或注释，不能推断代码结果。
- T04/T05 均保持 `in_progress`；覆盖矩阵的各能力格不升级。现有历史 macOS 成功记录只覆盖此前未改变的应用代码，不能替代当前 head 的构建证据。真实设备、强杀/低存储和辅助功能仍是单独验收项。

接续先查 #161、#136。只有运行完整步骤后才记平台验证；若 iOS 编译再次到 45 分钟，读取该 head 的诊断与日志，再决定 Swift 源拆分或 runner/Xcode 方案。完成后更新本节、任务队列、矩阵快照和 GitHub 交接；不要合并 PR。

## 最新交接（2026-12-11）：T04/T05 跨端复验进行中

- PR [#1](https://github.com/JasperSage/SagerNote/pull/1) 当前 head [1b7a763](https://github.com/JasperSage/SagerNote/commit/1b7a76394bcfc03d90724c7328d900a7fe08ac27)，只改 CI runner；应用代码基线为 e21d184。PR #1 与产品方案 PR #2 未合并。
- iOS #159 因 hosted runner 多次未接手而取消；注释指出 macOS arm64 runner 容量受限。workflow 已切换到 macos-15-intel + Xcode 16.4，见提交 1b7a763。
- Repository Quality #305、Android #200 已通过。iOS #160 已获得 runner并在编译；Windows #141 全流程通过。macOS #135 在 runner 启动前取消、0 steps，诊断指出 arm64 runner 未被接手；相同应用代码的前一轮 #134 已通过，本轮未产生新的 macOS 构建结果；针对 #135 的 retry job 149884459118 也在 runner 启动前取消、0 steps；两次诊断均指出 arm64 hosted runner 容量受限。
- T04/T05 未完成。iOS 新代码 UI、草稿恢复 XCTest、Windows/macOS 当前 head 复验，以及真机恢复/低存储/辅助功能都未全部验收；平台矩阵不提升。
- 后续：检查 #160/#141/#135，按失败步骤修复并记录；仅在实际证据到齐后更新 tasks.json 与覆盖矩阵。不要提交 artifact、真实资料库、密钥或签名材料。

## 2026-12-09 · SagerThread T01 固定基线已完成

- 从评审分支 T01 起步，主干快照 `f093680`、开发源码 `e31796d`、对应 Android/Windows/质量 CI 代码快照 `2091648` 已分别登记；PR #2 仍未合并。评审在 [`docs/product-strategy-2026-12`](https://github.com/JasperSage/SagerNote/tree/docs/product-strategy-2026-12/docs/product/assessment-2026-12)，复跑指引见 [T01 基线](platform-migration/t01-baseline-2026-12-09.md)。
- 覆盖矩阵 11×5 全部带源码、验证层级、环境和链接。T01 提交 [`a0afb39`](https://github.com/JasperSage/SagerNote/commit/a0afb3962be69d51d6f8735f0febedc89251081e) 的 Repository Quality [#207](https://github.com/JasperSage/SagerNote/actions/runs/48260702416)、Android [#102](https://github.com/JasperSage/SagerNote/actions/runs/48260702383)、Windows [#43](https://github.com/JasperSage/SagerNote/actions/runs/48260702376) 全通过。iOS #62、macOS #37 取消且零步骤，原因未知；Apple sidecar 状态已从 verified 回退 partial。
- 固定 corpus A 的资料库哈希为 `3971870ab1603c94e1c8690e2b304dde188876369ff1ebdeba10c90e7fb29d50`；SQLite 重开检查与未来未知字段保留通过。使用 Node 24：`node scripts/verify_corpus_a.cjs`。
- 下一项从 T02「统一 Agent 字段修改和只读参考」开始。继续使用同一语料并覆盖 Android/iOS/桌面读写、冲突、撤销和重启；不得把取消的 Apple job 记作构建成功。

## 最新交接（2026-12-09）：Android 与 Windows Markdown 正文验收通过（3c87ee3）

- Android #98 的 JVM/data、APK、Android 35 Compose E2E 全通过：编辑自定义卡片 Markdown 正文与 Schema 字段，保存、重开并检查阅读预览。artifact [16221960539](https://github.com/JasperSage/SagerNote/actions/runs/48167566580/artifacts/16221960539)，SHA-256 31dd124b8a3fd94e25c22074ae0b357cd5c283e89dab2205d5a969168f80c944。
- Windows #39 完整通过浏览器/MCP E2E、布局、Tauri/Rust、存储恢复、NSIS 安装包。artifact [16222590413](https://github.com/JasperSage/SagerNote/actions/runs/48167566577/artifacts/16222590413)，SHA-256 0d11bf26ae2bf4416bf72d7ed37ffb5f3b076bc9b0214b4a52ae1da7d32b7d1f。Repository Quality #203 的隐私/契约/覆盖检查通过。
- 代码提交 ba7d06f 解决 Compose 断言重复正文节点；维护提交 [3c87ee3](https://github.com/JasperSage/SagerNote/commit/3c87ee33814782f0050944eda1d7341af4781e60) 将 Android Kotlin 文件的换行统一为 LF，与 .gitattributes 一致，无运行逻辑变化。提交后 Android workflow 将重新验证。
- 覆盖矩阵中 custom_card_markdown_body：Web/Android/Windows verified，iOS/macOS partial。Android 整体仍 partial，不从单条功能外推整端完成。
- iOS #58、macOS #33 重跑仍 queued、0 steps，未产生 Apple 构建证据；若持续无 runner，不标记完成。隐私扫描未发现密钥；本轮无个人资料库、附件、API Key 或签名材料。

接续：检查 3c87ee3 后 Android/质量/桌面 Actions；Apple 作业仍无步骤时保留 partial。随后按跨端执行计划继续真实媒体/SAF、数据恢复与 Agent 操作闭环。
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
- 隐私：只提交代码、合成测试 fixture 与进度文档；不含 API Key、个人资料库、附件或签名材料。当前工作区路径 `C:\Users\WPS\.codex\worktrees\five-platform\SagerNote`；分支 `codex/android-agent-credential-clear`；GitHub 普通 push 凭证无写权限，沿用已授权 GitHub connector 同步，不更改凭证、不强推。
- 下一步：首先核验 iOS/macOS queued workflow。iOS 有 runner 后修复构建/Test；没有 runner 时保留 partial。之后补全自定义类型管理和原生媒体采集，实施共享编辑 Schema 的 Web/Windows/macOS 接入，并继续逐端更新测试和覆盖矩阵。需要每次保留隐私扫描、平台覆盖、开发计划与接手摘要。

## 前序交接 · Android 附件包 E2E 修复已复验（e3de1e9）

- Android 的 `bundleExportUsesSystemSavePickerAndWritesSharedArchive` 原先只等文件非空，ZIP 仍在后台写入时就用流读取，偶发漏掉附件 entry。`apps/android/app/src/androidTest/kotlin/com/sagernote/android/SagerAppTest.kt` 现在通过 `ZipFile` 等待中央目录和清单完整可读后再断言。这只改了测试同步，不改应用导出逻辑。
- Android #92 的 JVM/data 测试和 APK 成功、Compose E2E 一个导出附件断言失败；修复后 #93 全流程通过，包含 Android 35 Compose E2E。artifact [16209951181](https://github.com/JasperSage/SagerNote/actions/runs/48146973602/artifacts/16209951181)，SHA-256：`52457bbcc6c49cedc853a5643e6fb72e7b81696f72ac2cb4825d2fe91de18be6`。CI 通过只证明模拟器自动化，不代表真机 SAF、低存储、强杀或辅助功能已验收。
- [Repository Quality #198](https://github.com/JasperSage/SagerNote/actions/runs/48146973595) 已通过。Windows [#34](https://github.com/JasperSage/SagerNote/actions/runs/48146973630) 的浏览器/MCP、布局、存储和 Tauri 检查通过，正在运行 Rust 单元测试；iOS [#53](https://github.com/JasperSage/SagerNote/actions/runs/48146973501) queued、macOS [#28](https://github.com/JasperSage/SagerNote/actions/runs/48146973565) pending，均无 runner 步骤。平台矩阵不提升。
- 当前代码头 `e3de1e9bd4447440e6e2a029a944b446b0973f42`；PR #1 仍 open。敏感扫描和矩阵校验本地通过，契约校验使用 Codex Node 24.22.3 通过；Node 16 不适合作为项目的本地运行时。对 GitHub 的写入通过 GitHub API 完成；开发机 Git credential 指向无权限的 `googleisgoodguy`，普通 push 返回 403，匿名只读 fetch 可用。后续推送可继续使用授权 GitHub connector，勿更改凭证或强推。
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
- Repository Quality [#184](https:…7906 tokens truncated…线 · Android `.sager.bundle` 初版（已被文件式 staging 替换）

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
