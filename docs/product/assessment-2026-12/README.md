## 最新续接（2026-12-14 · PR #1 head 3353d2a · 四端通过，iOS UI runner 重试中）

PR #1 当前头 [3353d2a](https://github.com/JasperSage/SagerNote/commit/3353d2a7bff92de600ccc855d6a2e766d6490ae7) 只修正两条 iOS UI 测试的状态误报：保留新建动作与目标导航断言，将瞬时 `isEnabled/isHittable` 查询改为已输入名称、按钮窗口几何及键盘避让检查。应用运行逻辑、共享数据契约、本地存储与 MCP 权限未改。

- Repository contracts/privacy [#49254546928](https://github.com/JasperSage/SagerNote/actions/runs/49254546928)、Android [#49254546931](https://github.com/JasperSage/SagerNote/actions/runs/49254546931)（28/28）、Windows [#49254546919](https://github.com/JasperSage/SagerNote/actions/runs/49254546919)、macOS [#49254546951](https://github.com/JasperSage/SagerNote/actions/runs/49254546951) 通过。Android 第一次因 Gradle 无法解析插件失败，重跑同一 job 后通过。
- iOS [#49254546965](https://github.com/JasperSage/SagerNote/actions/runs/49254546965) 模拟器构建、LaunchScreen 和 39/39 单元测试通过；UI runner 在发现/执行用例前因 `AX loaded notification` 超时退出（724.799 秒），因此该提交的两项断言仍待实际执行。相同 job 当前重跑 [#151547817759](https://github.com/JasperSage/SagerNote/actions/runs/49254546965)。
- Android、Windows、macOS 与 iOS 诊断包均归档到 `D:\code\_sagernote_ci_artifacts_20261214\3353d2a`。六个产物 GitHub SHA-256 均匹配；1,276 项 iOS 诊断包、Android/APK 与桌面包递归扫描的 CRC 错误、路径越界、文本凭据命中均为 0。Windows 安装器 EXE、macOS App ZIP 与 DMG 的内部清单哈希均匹配。
- Windows/macOS T06：8 MiB、342 页、30 次进程样本；两端未授权读取字节均为 0，取消后 341 页未请求。进程 p95 为 148.66/358.43 ms，首字节 p95 为 17.62/60.58 ms（CI runner）。
- D: 敏感扫描、12×5 覆盖、共享契约（Node 24.24.0）、218 文件 UTF-8 与 diff 检查通过。矩阵无状态变化，T04/T05 与真机、无障碍、强杀、低存储、升级恢复验收仍未完成。
- 用户报告旧 run [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 在 0 steps 时取消、原因未知，不构成构建或测试证据。

机器记录：[3353d2a CI 与隐私证据](evidence/ci-3353d2a-artifact-scan.json)；本地递归扫描：[artifact-scan-v2.json](../../../../_sagernote_ci_artifacts_20261214/3353d2a/artifact-scan-v2.json)。等待 iOS 同头重跑后再更新最终 PR 交接；PR #1/#2 保持开放，不合并、不发布。

---

## 最新续接（2026-12-14 · PR #1 head 3353d2a · Android/Windows 通过，Apple 两端验证中）

PR #1 当前头 [3353d2a](https://github.com/JasperSage/SagerNote/commit/3353d2a7bff92de600ccc855d6a2e766d6490ae7) 只修正两条 iOS UI 测试的状态误报：保留新建动作与目标导航断言，将不稳定的瞬时 `isEnabled/isHittable` 查询改为已输入名称、按钮可见范围及键盘避让检查。应用逻辑、共享数据契约、本地存储与 MCP 权限没有变化。

- Repository contracts/privacy [#49254546928](https://github.com/JasperSage/SagerNote/actions/runs/49254546928)、Android [#49254546931](https://github.com/JasperSage/SagerNote/actions/runs/49254546931) 与 Windows [#49254546919](https://github.com/JasperSage/SagerNote/actions/runs/49254546919) 通过。Android 28/28（数据 3、JVM 3、Compose 22）；第一次仅因 Gradle 插件解析失败，重跑同一 job 后通过。
- macOS [#49254546951](https://github.com/JasperSage/SagerNote/actions/runs/49254546951) 和 iOS [#49254546965](https://github.com/JasperSage/SagerNote/actions/runs/49254546965) 仍在运行，尚不标完成。
- Android 与 Windows 安装器/T06 已放入 `D:\code\_sagernote_ci_artifacts_20261214\3353d2a`。外层 ZIP digest 匹配 GitHub；递归 CRC 错误、越界路径、凭据特征命中均为 0；Windows 安装器内的 EXE SHA 与清单一致。Android JUnit XML 总计 28 项、零失败。
- Windows T06：8 MiB 附件、342 页、30 次进程样本；16 MiB 进程读取预算内，未授权字节 0、取消后 341 页未请求；进程 p95 148.66 ms、首字节 p95 17.62 ms（CI runner）。
- D: 敏感数据扫描、12×5 覆盖、共享数据契约（Node 24.24.0）、218 文件 UTF-8 与 diff 检查通过。覆盖格未变更；T04/T05 与真机、无障碍、强杀、低存储、升级恢复验收继续保持未完成状态。
- 用户提供的旧 iOS run [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 0 steps 即取消，原因未知，不作为构建或测试证据。

机器证据与归档路径见 [3353d2a CI/隐私记录](evidence/ci-3353d2a-artifact-scan.json) 与本机 `D:\code\_sagernote_ci_artifacts_20261214\3353d2a\artifact-scan-v2.json`。下一步收齐 iOS/macOS 并归档，再刷新 PR 交接；PR #1/#2 保持开放，不合并、不发布。

---

## 最新续接（2026-12-14 · PR #1 head 3353d2a · 五端复测进行中）

PR #1 当前头 [3353d2a](https://github.com/JasperSage/SagerNote/commit/3353d2a7bff92de600ccc855d6a2e766d6490ae7) 只修正两条 iOS UI 测试的可访问性状态误报：保留新建操作与目标导航断言，把瞬时 `isEnabled/isHittable` 检查换成已输入名称、按钮可见范围和键盘不遮挡检查。应用运行逻辑、共享 JSON 契约、本地存储与 MCP 权限未改。

- Repository contracts/privacy [#49254546928](https://github.com/JasperSage/SagerNote/actions/runs/49254546928) 已通过。
- iOS [#49254546965](https://github.com/JasperSage/SagerNote/actions/runs/49254546965)、Windows [#49254546919](https://github.com/JasperSage/SagerNote/actions/runs/49254546919)、macOS [#49254546951](https://github.com/JasperSage/SagerNote/actions/runs/49254546951) 仍在运行。Android [#49254546931](https://github.com/JasperSage/SagerNote/actions/runs/49254546931) 首次因 Gradle 未解析 Kotlin Serialization 插件 2.4.10 失败；已重跑同一失败 job [#151534945995](https://github.com/JasperSage/SagerNote/actions/runs/49254546931)。这是依赖解析问题，复跑结论待定。
- 本机 D: 敏感数据扫描、12×5 覆盖校验、218 个文件 UTF-8 和 `git diff --check` 通过。契约脚本在本机因 Node 缺少 `crypto.getRandomValues` 与 `structuredClone` 未能完成；同头 Repository Quality 的契约与隐私检查通过。
- 覆盖矩阵 12×5 状态无变化；T04/T05、iOS/macOS 未完成的设备/无障碍/恢复验收仍保持原状态。当前头产物尚未归档。
- 用户提供的旧 iOS run [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 在 0 steps 时取消，原因未知，不作为构建或测试失败证据。

最新机器证据：[3353d2a 当前 CI 与隐私记录](evidence/ci-3353d2a-artifact-scan.json)。待五端完成后再归档产物、核对 digest 并更新最终 PR 交接；PR #1/#2 保持开放，不合并、不发布。

---

## 最新续接（2026-12-13 · PR #1 head #c08cd92 · iOS 修复已推送，五端复测进行中）

PR #1 最新代码提交 [#c08cd92](https://github.com/JasperSage/SagerNote/commit/c08cd92f50d2606ef9de5698571c7d3a5bf5e2b1)。本次只调整 iOS 新建画板/文件夹流程与 UI 自动化；共享 JSON Schema、MCP 权限、加密存储格式和附件协议均未修改。

- 根因证据：前一实际 iOS run [#49119597854](https://github.com/JasperSage/SagerNote/actions/runs/49119597854) 的模拟器构建、38/38 单元测试通过，UI 0/6、9 项失败。两条场景用普通 tap 后没打开系统 Menu；其余输入流程在键盘出现后仍把内联“创建”留在无障碍树，后续导航/快照超时。原始诊断包 ID 16680448389，SHA-256 `96a67ec8d916fe67c2a222fd01dc51f2d8181c8e3b3ff0aa6dbdf128b137f0da`，已留在本机归档。
- 修复：键盘态时条件移除内联按钮；触摸、焦点及系统键盘通知协同判断输入态；关闭焦点后再提交，保存后下一轮再打开画板；菜单用例改用其它通过场景的中心坐标点按。
- 最新 CI：Repository Quality [#49127427495](https://github.com/JasperSage/SagerNote/actions/runs/49127427495) 已通过；Android [#49127427500](https://github.com/JasperSage/SagerNote/actions/runs/49127427500) 28/28、Windows [#49127427535](https://github.com/JasperSage/SagerNote/actions/runs/49127427535)、macOS [#49127427484](https://github.com/JasperSage/SagerNote/actions/runs/49127427484) 均已通过；iOS [#49127427502](https://github.com/JasperSage/SagerNote/actions/runs/49127427502) 的模拟器构建通过、正在运行 XCTest。Windows/macOS T06 基准均已归档。原用户报告 run [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 在任何步骤前取消，不作为测试证据。
- 本机通过敏感数据扫描、12×5 平台覆盖校验、Python/JS 数据契约、UTF-8 与 whitespace 检查。覆盖格无变更：T04/T05 仍为 `in_progress`，iOS/macOS 仍为 `partial`。CI 结束前不要把任何平台标成已完成。

下一步：先读取 iOS #49127427502 的完整失败/通过产物。如果仍失败，按 XCTest 的单条时间线与 accessibility attachment 定位，修一个明确根因后再跑完整 UI 六场景；若通过，再按本手册的真机、读屏、低存储、强杀与升级恢复步骤验收。工作树在 Windows 上没有 Xcode，不能以本地静态检查替代模拟器验收。

## 最新工程验收（2026-12-13 · PR #1 head 04fbb71）

Repository Quality、Android 和 Windows 同头检查通过；Android Compose E2E 28/28，Windows 安装包、MCP 和存储恢复通过。iOS 模拟器测试与 macOS 桌面宿主单测仍在运行。

04fbb71 的 iOS 点击修复尚未验证完。T04/T05 仍为 `in_progress`，iOS/macOS 仍为 `partial`；当前 CI 结论不替代真机、无障碍与恢复验收。
## 历史验证快照（之前的代码头）

- iOS [#213 attempt 2](https://github.com/JasperSage/SagerNote/actions/runs/49036026473) passed simulator build and 38/38 unit tests, then ran all six UI tests with 10 failures at the Create action. The first failure was `testCanvasSearchKeepsQueryWhenReturningFromLibrary`: button maxY=472.594 versus keyboard minY=472.175. Artifact [16644776851](https://github.com/JasperSage/SagerNote/actions/runs/49036026473/artifacts/16644776851), SHA-256 `ec7319c00d460df6558a2efca172da68afbfbc2bef84103c631d1321518b8a29`.
- Commit [657d88e](https://github.com/JasperSage/SagerNote/commit/657d88e0d36b672b67617c77ef1079392a7d0982) moves the focused dialog up 24 pt and adds a 16 pt keyboard-clearance regression assertion. No shared schema or stored format changed.
- Quality [#359](https://github.com/JasperSage/SagerNote/actions/runs/49041461731) passed. Android [#254](https://github.com/JasperSage/SagerNote/actions/runs/49041461703), iOS [#214](https://github.com/JasperSage/SagerNote/actions/runs/49041461787), macOS [#189](https://github.com/JasperSage/SagerNote/actions/runs/49041461702), and Windows [#195](https://github.com/JasperSage/SagerNote/actions/runs/49041461720) are in progress.
- local source checks passed: sensitive-data scan, 12×5 platform matrix, UTF-8 scan of 217 source/config files, shared corpus A restore/hash verification (342 pages), and `git diff --check`. No Xcode is installed on this Windows machine.
- Coverage remains T04/T05 `in_progress` and iOS/macOS `partial`; device, accessibility, interruption, recovery, and cross-device acceptance remain open.

Next: review current-head iOS #214 UI and artifact results, then update [HANDOFF](../../HANDOFF.md), the [execution log](execution.md), the [coverage matrix](../../platform-migration/coverage.json), and PR notes. Keep unaccepted platforms partial.
## 最新工程验收（2026-12-13 · PR #1 head 0489eb0）

- Repository Quality [#355](https://github.com/JasperSage/SagerNote/actions/runs/49017464317) 已通过敏感数据、编码、共享契约与 12×5 覆盖检查；Android #250、Windows #191、macOS #185 正在运行。
- iOS #209 在 `macos-15-intel` 上两次排队 15 分钟后都以 `runner_id=0`、0 steps 取消，未运行源码。
- 提交 [0489eb0](https://github.com/JasperSage/SagerNote/commit/0489eb0cbd597acb95dff5f4dbc6be3dac6c021a) 将 iOS runner 改为 `macos-26-intel` / Xcode 26.6；新 iOS [#210](https://github.com/JasperSage/SagerNote/actions/runs/49017464325) 已拿到 runner，正在安装 XcodeGen。未有构建/测试结论。
- 上一头 macOS #184 attempt 2 通过 App/DMG、MCP、恢复和工件上传，预览包 [16635430056](https://github.com/JasperSage/SagerNote/actions/runs/49013753751/artifacts/16635430056)，SHA-256 `b889c3bd08e57ee23b976bbbe87984e0178fdaf1ebbbf8255924ab801749a4b8`。
- 覆盖状态不变：T04/T05 `in_progress)，iOS/macOS `partial)。本轮未将旧头通过结果当成新头验收。

详见[实施手册](execution.md)、[平台进度](../../platform-migration/progress.md)、[任务队列](tasks.json)、[覆盖矩阵](../../platform-migration/coverage.json)和[交接摘要](../../HANDOFF.md)。



## 工程验收快照（2026-12-12 · PR #1 head 620da7c）

- 提交 [620da7c](https://github.com/JasperSage/SagerNote/commit/620da7cfeef7afc83072a6c481223c24e089aa76) 修复 iOS 编译输入：apps/ios/Sources/SagerNote/CanvasScreen.swift 在 [e21d184](https://github.com/JasperSage/SagerNote/commit/e21d1840d47fbbc937c2926b2d0a2b6f68ec354c) 变成非 UTF‑8 二进制 blob；已从有效历史版本恢复，保留返回资料库标识，并移除已由 SagerRootView 同步完成的延迟选板逻辑。
- 增加 scripts/verify_source_encoding.mjs 并纳入 Repository Quality。本地本机检查覆盖 217 个追踪源码/配置文件、0 个编码错误；当前 head 的 [Quality #331](https://github.com/JasperSage/SagerNote/actions/runs/48907703444) 隐私、源码编码、共享契约和平台矩阵检查均通过。
- 旧代码头 94a0b79 的 Android [#225](https://github.com/JasperSage/SagerNote/actions/runs/48904713318)、Windows [#166](https://github.com/JasperSage/SagerNote/actions/runs/48904713384)、macOS [#160](https://github.com/JasperSage/SagerNote/actions/runs/48904713331) 均全流程通过；Android、Windows、macOS 工件与 SHA‑256 保存在机器快照。这些是修复前代码头证据，不冒充当前头验收。
- 修复后的当前 head：Android [#226](https://github.com/JasperSage/SagerNote/actions/runs/48907703361) 已过 JVM/data 与 APK，Compose E2E 进行中；Windows [#167](https://github.com/JasperSage/SagerNote/actions/runs/48907703362) 已过浏览器/MCP、附件分页和布局检查，Tauri 检查进行中；macOS [#161](https://github.com/JasperSage/SagerNote/actions/runs/48907703392) 正在配置 Rust；iOS [#186](https://github.com/JasperSage/SagerNote/actions/runs/48907703422) 正在安装 XcodeGen，尚未构建。
- iOS [#185](https://github.com/JasperSage/SagerNote/actions/runs/48904713415) 使用损坏源码，在 EmitSwiftModule 阶段仍由 Xcode service 终止，XCTest 未开始；不能用于判断恢复是否有效。#186 是首个有效源码复验。本轮覆盖状态未升级：iOS partial，T04/T05 in_progress；Android #221 teardown 波动仍未定位。

### 下一步
收齐 #186 的模拟器 build 与 XCTest，再按当前 head 收齐 #226/#167/#161。若恢复源码后模块发射仍失败，依照慢类型检查诊断拆分热点并继续留存失败步骤、日志与回退点。

覆盖矩阵状态保持不变；逐平台当前/旧 head 结果见[迁移进度](../../platform-migration/progress.md)、[机器任务队列](tasks.json)。

---

## 工程验收快照（2026-12-12 · PR #1 head 94a0b79）

- Repository Quality [#330](https://github.com/JasperSage/SagerNote/actions/runs/48904713380) 已通过当前代码头的全仓敏感数据扫描、共享契约与平台覆盖检查。
- Android [#225](https://github.com/JasperSage/SagerNote/actions/runs/48904713318) 的 JVM/data 与 APK 阶段已通过，Android 35 Compose E2E 进行中；Windows [#166](https://github.com/JasperSage/SagerNote/actions/runs/48904713384) 的浏览器/MCP 与附件分页已通过，桌面布局检查进行中。二者还没有当前 head 的最终验收结论。
- macOS [#159](https://github.com/JasperSage/SagerNote/actions/runs/48898378459) 在 PR 更新时于宿主单测阶段取消，未完成 App/DMG 与恢复验收；当前 head 的 [#160](https://github.com/JasperSage/SagerNote/actions/runs/48904713331) 正在安装 Rust。
- iOS [#184](https://github.com/JasperSage/SagerNote/actions/runs/48898378447) 两次在编译全部 12 个 SagerNote Swift 源文件约 22 分钟后被 Xcode build service 终止，没有 Swift 源码诊断，XCTest 未开始。代码提交 [94a0b79](https://github.com/JasperSage/SagerNote/commit/94a0b79540f2890a5ddbb918dd857e00eeb8ae8c) 让 [#185](https://github.com/JasperSage/SagerNote/actions/runs/48904713415) 恢复 Swift batch 模式并输出慢速表达式/函数类型检查提示；当前仍在安装 XcodeGen，构建尚未启动。
- 本次未升级平台覆盖：iOS 继续 partial，T04/T05 继续 in_progress；Android #221 的 Activity teardown SlotWriter 偶发失败仍是未定位风险。CI 结果与下一步入口已同步到任务队列、覆盖矩阵和交接文档。

### 下一步
先检查 #185 是否输出具体慢类型检查点，再决定是否拆分对应视图或模型；继续收齐 #225/#166/#160。若 build service 再次终止，记录当前编译分区与日志后再调整，不做同参数重跑。

完整逐步状态见 [平台迁移进度](../../platform-migration/progress.md) 和 [机器任务队列](tasks.json)。覆盖矩阵保持原状态，iOS 仍为 partial。

---

## 当前执行状态（2026-12-12 · PR #1 head de351a5）

- Repository Quality #329、Android #224、Windows #165 已通过当前 head；Android Compose E2E/APK 和 Windows 安装包都有 CI 工件，Windows SHA-256 为 23e4bd09054f4c8400dbe39b441128768a51df298f7a1b519146df936cba1eb4。
- iOS #183 两次在主 App 的 EmitSwiftModule 阶段遇到 Xcode build service 终止，XCTest 未启动。#184 使用 whole-module 编译重新验证，当前 simulator app build 中；iOS 未通过前保持 partial。
- macOS #159 正在准备 Rust 环境。T04/T05 继续进行中，覆盖矩阵没有升级；详情见[跨端进度](../../platform-migration/progress.md)、[覆盖矩阵](../../platform-migration/coverage.json)、[任务队列](tasks.json) 和[接手摘要](../../HANDOFF.md)。

## 先做哪一种人会舍不得换走的产品

先为每周都要从访谈、截图和文档写结论的产品研究者做。一位研究员在手机上收进三条材料，回到电脑继续。她选中两段录音和一页草稿，说“把支持和反对这个判断的证据分开，只改这页”。Agent 把每个改动和来源并排呈现。她接受其中两段，点时间戳听原话，次日重新打开还能接着做。这个场景同时检验多媒体、选区、权限、跨设备交换、写作和恢复。跨设备第一版用显式导出与导入资料包，界面显示最近导出时间和资料库身份。

**产品抓手**是“圈一组材料，得到可以核对和采用的修改”。**复用动力**是下一次新证据进来时，直接看到哪些旧结论值得重看。**传播方式**是导出可独立阅读的研究简报，接收者可以用公开的合成示例复做一次。分享预览应让用户逐个选择是否附原件、路径和作者信息。统计首次成功、次周继续工作和导出后重开，默认本地计数，研究样本经同意后导出。

Notion Agent 已能根据工作区内容修改页面和数据库，Notion 也支持在离线状态下编辑已下载页面。Obsidian 已支持本地 Markdown、多媒体画布和开放 JSON Canvas。产品胜负应放在同一项实际工作上衡量：一组混合资料从捕获到被人核对并采用，耗时、漏证和返工各多少。[Notion Agent](https://www.notion.com/help/notion-agent) · [Notion 离线能力](https://www.notion.com/help/use-pages-offline) · [Obsidian Canvas](https://obsidian.md/canvas) · [Obsidian 的文件存储](https://obsidian.md/help/data-storage)

## 评审范围与证据

主干快照为 [f093680](https://github.com/JasperSage/SagerNote/tree/f093680f3c75e861899f2142c8cd9f74fff80a55)。此前评审冻结在 PR #1 的 5ed754b；T01 将应用源码快照更新到开发分支 [e31796d](https://github.com/JasperSage/SagerNote/tree/e31796dbd2c48139b9b89523c47074d33fff638a)，功能 CI 对照提交为 [2091648](https://github.com/JasperSage/SagerNote/tree/2091648059cb3a55c4e37a066644b81376ac5342)。T01 门禁实现提交为 a0afb39；之后到当前分支头 2ab7150 的修改是文档更新。卡片性能微基准仍以 5ed754b 为历史基准，MCP 附件在 e31796d 重新跑过一次。以下区分源码审阅、自动化证据、单样本性能数据与拟议目标；体验建议尚未经过五端真人可用性试验。

| 端 | 已能复查的结果 | 优先缺口和影响 |
| --- | --- | --- |
| Web | 独立 HTML、纵读、圈选、资料库、来源、Markdown、IndexedDB 备份。历史浏览器套件覆盖 Chromium/WebKit | 整板渲染和附件预载会与内容规模一起增长。独立网页与连本机桥的 Agent 路径不同，用户需要看得懂当前可执行的动作 |
| Android | Kotlin/Compose。Android 35 模拟器上自定义字段及 Markdown 同次保存、重新打开已通过 | 卡片排序按钮与依赖约束不一致，选择后点下一张会转入阅读。草稿、未知字段保留、SAF 与真实设备中断恢复优先 |
| iOS | SwiftUI、Keychain、加密快照、系统文件、原生编辑和 Agent 客户端有源码与测试文件 | 新基线缺可用于验收的 Apple 构建与设备证据。配置换服务时的密钥隔离、主线程保存与 VoiceOver 优先 |
| Windows | Tauri、共享 Web、SQLite、本机 stdio MCP。安装包、存储重启恢复、随包 Node/MCP 已有完整 CI | Chromium 布局测试与真实 WebView2、IME、半屏和安装升级需分别取证。优先处理附件读放大和冲突后的未保存状态 |
| macOS | Tauri 共享 host、菜单/快捷键和 macOS 构建工作流均可定位 | Apple runner、WKWebView、系统文件授权、随包 Node、签名/公证须逐项验收；不能继承 Windows 通过结论 |

Android #98、Windows #39、Quality #203 对应应用代码的成功运行。Apple 同批 iOS #58 和 macOS #33 取消，未给出该基线的构建证据。CI 绿灯回答的是具体工作流里的问题。单功能 verified 的含义与“整端可发布”不同。当前矩阵还混合了历史子能力与平台状态，后续每格记录源码 SHA、运行环境、验证层级、证据 URL、日期及剩余条件。[Android #98](https://github.com/JasperSage/SagerNote/actions/runs/48167566580) · [Windows #39](https://github.com/JasperSage/SagerNote/actions/runs/48167566577) · [iOS #58](https://github.com/JasperSage/SagerNote/actions/runs/48167566664) · [macOS #33](https://github.com/JasperSage/SagerNote/actions/runs/48167566576) · [覆盖矩阵](../../platform-migration/coverage.json)

固定评审提交的后续运行也已核对。Android #99、Windows #40、Quality #204 均通过。iOS #59、macOS #34 的运行结论为 failure，构建 job 为 cancelled 且 0 步，未取得编译或设备证据。该记录覆盖上面的早一批运行。[Android #99](https://github.com/JasperSage/SagerNote/actions/runs/48212531674) · [Windows #40](https://github.com/JasperSage/SagerNote/actions/runs/48212531754) · [iOS #59](https://github.com/JasperSage/SagerNote/actions/runs/48212531703) · [macOS #34](https://github.com/JasperSage/SagerNote/actions/runs/48212531685) · [Quality #204](https://github.com/JasperSage/SagerNote/actions/runs/48212531787)

本轮也在本地重跑了 Chromium 和 WebKit 六组体验回归与真实 stdio MCP 验证。目录草稿、来源回跳、圈选、桌面检查栏和限定范围写入均有通过证据。详见[390 px 和 1280 px 实拍及走查](experience.md)与[Agent 验证边界](agent-and-data.md)。

## T01 · 固定基线与五端证据已完成

- 评审主干快照为 f093680；应用源码快照为 e31796d，功能 CI 对照提交为 2091648。门禁提交 a0afb39 的质量、Android、Windows 全流程通过；随后文档提交的 Repository Quality 与 Android 复跑也通过。[T01 完整证据与复跑命令](https://github.com/JasperSage/SagerNote/blob/2ab715028d67ff0d0d019a9057bca84341076929/docs/platform-migration/t01-baseline-2026-12-09.md)
- 机器矩阵覆盖 11 项 × 5 端共 55 格；每格有来源、验证层级、运行环境与链接。21 格 verified，31 格 partial，1 格 planned，2 格 platform_limited。Apple sidecar 不再误标为 verified。
- 合成语料 A 固定资料库与 8 MiB 附件 SHA；本机 SQLite 重启回读、未来未知字段保留通过。8 MiB MCP 读取复测仍观察到 2,736 MiB 应用层读取；耗时为单样本，不作稳定延迟结论。
- iOS #62/#63 与 macOS #37/#38 均被取消，job steps 为空，原因未知。没有 Apple 构建证据，保持 partial。Android 真机、SAF 与真实用户任务耗时也没有本轮证据。

## 决定优先级的发现

| 排序 | 证据与后果 | 第一个可验收的改动 |
| --- | --- | --- |
| P0 写入信任 | 同一份只改 owner 的补丁，Web 合并字段，Android 替换 values，iOS 不接受此类修改。用户换端或换 Agent 后可能丢选填字段 | 共享一份含未知字段的虚构卡。预览、接受、重开、撤销后分别比较完整对象 |
| P0 凭证归属 | iOS 服务地址与密钥独立保存。切换模型服务后，旧密钥与新地址可能组合 | 在两个假服务间切换，逐次核对 destination 和 Authorization 是否来自同一个配置。清除后重启检查 |
| P0 编辑与保存 | 原生关闭编辑的路径可能丢未提交内容。Web 桥接整库 PUT 冲突后的恢复入口要求用户自己导出并刷新 | 草稿绑定资料、卡和基础版本。首次保存失败后可重试或取回副本，关闭或离线重启仍能读到原文 |
| P1 找线索 | 保存顺序、来源、依赖、主题服务于不同问题。全图铺开让手机用户找不到正在核实的卡 | 阅读器展示“来自哪里”和“影响哪些结论”。只画当前节点邻域，返回落在原卡、原滚动位置 |
| P1 执行一致性 | 三端长按语义与多选转移不同。Android 的移动判定还会禁用合法排序 | 一张状态转移表、一个共享例子，手指、键盘和读屏都能选、连、取消和撤销 |
| P1 大库 | 同一份 8 MiB 原件通过 MCP 分页返回时，当前实现累计逻辑读取 2,736 MiB。万卡的内存 SQLite 保存也已接近 100 ms | 先修附件分页并核对哈希、授权与内存上限。单卡增量保存独立测事务、重启与磁盘，不用单一查询数字代替整机速度 |
| P1 接入 | 直接 MCP 修改、应用内 API、只复制请求的入口有不同执行和确认语义。用户难判断数据去哪、已经改了什么 | 使用前展示可读、可改、外发给谁。应用内外返回同一份变更预览、冲突说明和回执 |
| P2 迁移与分发 | 新用户要带着旧资料进来，还要能离开。当前有自有格式和附件包，基线根目录未发现项目级 LICENSE | 优先 Markdown 文件夹和 JSON Canvas 的可逆子集；预览映射、输出损失报告。维护者完成授权选择和第三方清单后开放外部贡献 |

历史问题请先读实现记录。Web 已有按画板保存草稿、来源回跳、只读参考和请求恢复。后续工单应复用这些能力，将回归放到真实缺口所在的入口。[前次评审后的实现记录](../review-implementation.md)

## 100 倍目标如何算

| 维度 | 现在的基线 | 目标与口径 |
| --- | --- | --- |
| MCP 附件应用层读取量 | corpus A 的 8 MiB、342 页在 e31796d 本机复测一次：累计读取 2,868,903,936 字节，完整返回 8,388,608 字节，耗时 7,184 ms；无统计分位 | 同样页长和返回内容，读取量 ≤16 MiB，即至少 171×。计入首次校验与整次传输；禁止关闭校验。墙钟、首次字节、峰值驻留另报 |
| 万卡选择后解析 8 条引用 | 生产扫描 p95 0.851 ms；预建 Map 的独立实验约 0.00034 ms，冷建约 1.36 ms | 热查有数量级空间，但单次只省不到 1 ms。先找调用频次和整次交互瓶颈，选择态到下一帧目标 p95 ≤100 ms |
| 万卡末项检索 / 单卡保存 | JS 搜词 p95 9.99 ms；SQLite 内存保存 p95 98.47 ms；均为批均值分布，详见脚本 | 搜索联想连输入法和渲染 p95 ≤150 ms；保存确认 p95 ≤250 ms，测实际磁盘。另测小库，回退超过 10% 要解释并复测 |
| 界面和交互 | 本轮缺五端真人统一计时。点按阅读已只需一次 | 单动作依据成功率、误触和时延验收。百倍挑战放在成批工作，以 100 条证据完成一份受来源约束的简报，分别报告人工活跃时长和含模型等待的总耗时 |
| 输出质量 | 待建立盲评金标 | 引用命中原件与锚点 ≥95%，越权写入和丢原文为 0，事实性错误单列。实测达到同质输出下旧版耗时/新版耗时 ≥100 才能对该任务宣称百倍 |

体验挑战设三条对照线：同一人用旧版 SagerNote、候选版及其熟悉的 Notion 或 Obsidian。准备难度相当、内容不同的两组资料，平衡顺序，给竞品自己的常用模板和快捷键。入门测试先招 6 人发现问题，再用至少 24 人分层交叉验证，区分普通用户和熟练用户；每项报告成功人数/总数、中位数、p90、配对耗时比及区间。失败、弃用、模型等待、首次配置、核对、返工均计入相应指标。只做一次演示、过滤失败用户或只把批量按钮次数当生产力，都不足以发布倍数。题目和数据可公开，用户笔记与访谈录像留在本机。

## 理想的一次使用

```mermaid
flowchart LR
  A[手机分享一段录音或网页] --> B[暂存到收件箱或最近资料]
  B --> C[点按读原文或听片段]
  C --> D[圈出材料并指定要改的结论]
  D --> E[Agent 返回建议和出处]
  E --> F{核对修改}
  F -->|接受部分| G[本地事务保存和可撤销回执]
  F -->|证据不足| C
  G --> H[导出含来源的简报]
  G --> I[原件有更新时提示复查]
  I --> C
```

手机默认纵读，当前卡拥有唯一焦点。正文阅读使用整页导航，短确认在可见视口居中，遮罩关闭和系统返回遵守同一套草稿规则。桌面左栏用于找到资料，中栏用于读写，右栏按需核对来源或修改；当窗口变窄，左右栏依次收起。卡片、列表、思维图、依赖图、PDF 是同一资料的视图。AI 可建议替换视图、分组或调整顺序，用户可以预览、拒绝、固定自己的视图。插件按 JSON Schema 声明字段，未知类型提供只读呈现和原样导出。

## 实施入口

- [四个核心页面的布局与状态规格](screens.md)
- [五端交互走查与可用性验收](experience.md)
- [Agent 能力、数据安全和故障恢复](agent-and-data.md)
- [性能与架构施工方案](performance.md) · [原始基准](bench/baseline-node24.jsonl)
- [给实施模型的逐项工单](execution.md) · [机器可读队列](tasks.json)

首轮交付以“草稿能找回、补丁只改获准字段、切服务不带旧密钥”为先。第二轮交付附件百倍候选和大板互动的真实测试。第三轮再扩大视图、迁移入口与开放生态。每轮完成的定义包括源码、回归、平台证据、使用者实际能够到达的入口，以及失败时能回到哪一步。
