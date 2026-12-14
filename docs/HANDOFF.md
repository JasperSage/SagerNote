
## 最新交接（2026-12-15）：Android 圈选回归暴露面积阈值错误，已修复待复验

PR [#1](https://github.com/JasperSage/SagerNote/pull/1) 仍未合并。Android 首轮 [run #49409979688](https://github.com/JasperSage/SagerNote/actions/runs/49409979688) 因 Compose 手势成员错误导入无法编译；[commit 2eda9b3](https://github.com/JasperSage/SagerNote/commit/2eda9b3082ccf79b98ba7b261d48d60c428ccecc) 修复后应用编译、JVM tests 与 APK 组装通过。第二轮 [run #49411911668](https://github.com/JasperSage/SagerNote/actions/runs/49411911668) 又因 `fetchSemanticsNode` 错误导入在 AndroidTest 编译失败，已在 [commit 6665a18](https://github.com/JasperSage/SagerNote/commit/6665a181fdca410af4c7e2ddbcc356def0a43b97) 修复。

- 最新 Android [run #49413781197](https://github.com/JasperSage/SagerNote/actions/runs/49413781197)：JVM/data 测试与 APK 通过；Compose E2E 实际执行后，`horizontalLassoAddsCardsToExistingSelectionAndShowsAgentAction` 失败。原因是最小圈选面积按 `(900 dp)²` 计算，远大于手机可画的卡片圈选范围。已将阈值修为 `30 dp × 30 dp`，新 head 仍待 CI 验证；不删除失败用例。
- Android 圈选仍是横向或左右边缘起笔，上下滑动浏览；成功后按卡片中心命中，并把新卡片并入现有 Agent 选区。点卡阅读、长按选择、连线按钮与排序菜单保持可用。目前不自动滚动，超出已布局范围的卡片不会被圈选；跨屏选择、真实设备滚动/系统边缘返回、TalkBack、大字号仍待验收。Android 功能状态保持 `partial`。
- 新 head `6665a18` 的 Repository Quality [run #49413781314](https://github.com/JasperSage/SagerNote/actions/runs/49413781314) 通过敏感数据扫描、12×5 矩阵和共享合同。Windows [run #49413781173](https://github.com/JasperSage/SagerNote/actions/runs/49413781173) 尚在执行；iOS [run #49413781241](https://github.com/JasperSage/SagerNote/actions/runs/49413781241) 与 macOS [run #49413781166](https://github.com/JasperSage/SagerNote/actions/runs/49413781166) 排队且 0 steps。用户给出的 iOS [run #48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 是取消且 0 steps，无代码构建或测试结论。
- D 盘复跑的敏感数据扫描、12×5 覆盖验证、Web standalone 包、Node 24 共享合同、Python JSON Schema 与 `git diff --check` 均通过。本机无 JDK/Android SDK，Gradle 未在本机启动。

**接续步骤**：将 `30 dp × 30 dp` 最小面积修复提交到 PR #1；以精确 head 确认 Android JVM、APK 和完整 Compose E2E。保存成功/失败报告后更新 `docs/mobile-migration/progress.md`、`docs/platform-migration/coverage.json`、产品评审分支 T05 工单和本 PR 描述。继续观察 Apple runner；无步骤的排队/取消不能算平台验收。不要合并 PR、不要发布未验证的平台构建。

## 最新交接（2026-12-11）：T03–T05 跨端复验，T06 性能基准已过

当前实现分支 `codex/android-agent-credential-clear` 的远端 head 为 [`e86e3ff`](https://github.com/JasperSage/SagerNote/commit/e86e3fff3ca775398eaba1b997f15f2b38a8d858)。PR #1 仍未合并。所有本轮代码和临时 CI 产物都在 D 盘；没有更改 C 盘或其他软件。

- T03 凭据隔离仍为 `in_progress`。本轮没有扩展凭据能力；保留此前 Android/iOS 按服务配置和只发选区的边界，后续需按任务单补齐跨端回归证据。
- T04 草稿：Android #180 曾因重开弹窗复用状态、恢复提示被自动保存覆盖而失败；在 [`a0398c0`](https://github.com/JasperSage/SagerNote/commit/a0398c021ad27880f41a74c239fc99fd1cbecab2) 修复后，#181 的唯一失败转为备份确认弹窗在 `DefaultDispatcher` 创建 Compose Dialog，草稿恢复用例未再报错。当前 [`e86e3ff`](https://github.com/JasperSage/SagerNote/commit/e86e3fff3ca775398eaba1b997f15f2b38a8d858) 将确认状态显式切回 Main dispatcher，#182 复验中。
- T04/T05 iOS：#140 的 Markdown 引用断言和重开画板均失败；#141 中引用格式流程通过，但重启后点击已有画板会令主线程长时间不空闲，仍无法进入画板。e86e3ff 改为只在内存更新活动画板，并将整库校验放到真实变更之后；另外让 Markdown 工具读取 UITextView 的实时选区。新增 caret 引用单测；iOS #142 复验中。
- 上一轮 Windows #122、macOS #116 完整工作流通过，均执行 Node 24 附件分页基准；对应的 Windows #121、macOS #115 也全绿。8 MiB/342 页样本：冷进程完整读 16 MiB，热分页读 8 MiB，哈希及权限拒绝样本通过。单次读取量相对旧版 2,736 MiB 分别减少 171×/342×；不宣称整体体验或延迟提升 100 倍。性能细节见 [T06 报告](platform-migration/t06-asset-pages-2026-12-10.md)。
- 本轮 `contracts/verify.cjs`、Python JSON Schema、敏感信息扫描、五端覆盖校验、Web standalone 检查和 `git diff --check` 均通过。Windows 主机没有 Java/JDK 或 Xcode，未本机运行 Gradle/XCTest；真实 Android 设备和 iOS 设备仍未验收。
- e86e3ff 的 Android #182、iOS #142、macOS #117、Windows #123 正在执行；Repository Quality #287 已通过。等待完成后按日志修复并重跑；T03、T04、T05 暂不标 `verified`，不升级总体覆盖矩阵。

接续：检查上述 4 个 workflow 的完整结果。若 Android 或 iOS 再失败，下载本次测试报告到 `D:\code\_sagernote_ci_artifacts\t04`，记录最小复现并修复；每次新 head 都重新查 GitHub Actions。平台通过后更新本文件、`docs/platform-migration/progress.md`、评审分支 `docs/product/assessment-2026-12/execution.md` 与 `tasks.json`，随后继续 T03–T05 未完成项。不要合并 PR，也不要把模拟器结论写成真机验收。

## 历史交接（2026-12-10）：T06 MCP 附件分页读取

- `prototype/bridge/store.cjs` 已改为校验后复用只读文件句柄，并按 24 KiB 区间读取。每一页仍检查资料范围、原件权限与卡片 rev；路径或内容改变、截断、哈希错误都会拒绝返回。缓存最多 8 个句柄，空闲 2 分钟过期；关闭资料库和附件回收时释放。设置 `SAGER_ASSET_CACHE=0` 可回退到逐页全量哈希，不改磁盘格式或 MCP 协议。
- 本机 Windows Node 22.22.1：生产桥接验证通过，含路径替换、损坏、旧 rev、权限、重启、LRU/过期和回退；benchmark 冷/热各 30 次，另跑 2/8 个并发进程。8 MiB/342 页冷启动完整读取每次 16 MiB（含独立的启动完整性校验），热分页每次 8 MiB；旧评估的 2,736 MiB 基线对应读量减少 171 倍。墙钟基线 Node 24.22.3，本机 Node 22，不能宣称时间倍率。报告见 [T06 性能记录](platform-migration/t06-asset-pages-2026-12-10.md) 和原始 JSON。
- 本机仅用虚构附件运行；未读取个人资料库、未改动其他软件或个人文件。可复用性能样本已放入仓库文档。
- T06 暂保持 `in_progress`，Windows/macOS Node 24 CI 已加入完整基准和报告 artifact，等待实际 run。macOS 不因代码共用就推定已通过；等 Apple runner 有实际步骤后再更新覆盖矩阵和任务队列。

接续：查看 PR #1 的 Windows、macOS 和 Repository Quality Actions；保存 CI artifact 到 D 盘，对比 Node 24 报告。CI 通过后更新 `docs/platform-migration/progress.md`、覆盖矩阵和评审分支 T06 任务记录；失败先修原因并复跑，保留旧数据格式与回退开关。

## 历史交接（2026-12-10）：T05 排序与导航返回（Android CI 通过）

代码 PR [#1](https://github.com/JasperSage/SagerNote/pull/1) 仍未合并；当前代码提交 [`6bd97ce`](https://github.com/JasperSage/SagerNote/commit/6bd97ce3582066d7136f1240e5f49403385dbac5)。产品名称为「理绪 SagerThread」，仓库仍为 SagerNote。

- Android/iOS 的相邻卡片移动启用与实际操作共用依赖判定；非法移动不会改顺序或 revision。Android 资料库支持按画板/资料名搜索，进入画板再返回时保留查询、结果列表位置；关闭大纲时保留卡片滚动位置。
- Android [run #173](https://github.com/JasperSage/SagerNote/actions/runs/48589182497) 已通过数据/JVM 测试、APK 构建和 Android 35 Compose E2E（27 项，0 失败）。覆盖依赖排序、文件夹导航、搜索返回和大纲滚动恢复。artifact [16425478621](https://github.com/JasperSage/SagerNote/actions/runs/48589182497/artifacts/16425478621) 已保存在 `D:\code\_sagernote_ci_artifacts\run-173-attempt-1`，含 APK 与测试报告；SHA-256 `0af62a10c73b48c20113492ce388061748560b01f9252969b7b1c5a63e4145a5`。
- Repository Quality [run #278](https://github.com/JasperSage/SagerNote/actions/runs/48589182643) 与 Windows [run #114](https://github.com/JasperSage/SagerNote/actions/runs/48589182512) 已通过。Windows 完成浏览器/MCP、布局、Tauri、Rust、NSIS 安装、重启恢复和捆绑 MCP 检查；installer artifact 16424524536 已保存在 `D:\code\_sagernote_ci_artifacts\run-48589182512-windows-attempt-1`，安装包 SHA-256 `e4b02c4573087f8e652af2f8acc59426f2be65148e86a40a274f21c1ea7d098a`。iOS #133、macOS #108 均在第一步前取消，steps=0；没有 Apple 构建或测试证据，取消原因未知。
- Android #172 曾通过数据/JVM 与 APK，但 E2E 在等“卡片已添加”提示时超时。用例改为等待编辑器关闭、画板中出现已恢复卡片、草稿清除；当前 #173 已通过。之前失败 artifact 保存在 `D:\code\_sagernote_ci_artifacts\run-172-attempt-1`。
- D 盘静态检查通过：覆盖矩阵、隐私扫描、JS/Python 共享契约、`git diff --check`。本机没有 JDK/Android SDK，未本地运行 Gradle。
- T05 仍为 `in_progress`：iOS/macOS 没有本轮构建证据，Android 真机尚未验收；Android 搜索目前只搜资料/画板名称，不搜卡片正文。未验证平台继续标为 partial。

接续等待可用 Apple runner 后重跑 iOS/macOS；当前零步骤取消不作为源码失败或通过证据。随后同步覆盖矩阵、移动端/跨端进度、评审分支 T05 任务记录和 PR #1 描述。继续前先确认 PR head，禁止把排队或零步骤写成通过。

## 最新交接（2026-12-10）：T04 编辑草稿恢复（Android、Windows CI 通过；Apple runner 未分配）

代码 PR [#1](https://github.com/JasperSage/SagerNote/pull/1) 仍未合并；本轮代码基线为 fc39fe8（https://github.com/JasperSage/SagerNote/commit/fc39fe851b58b7693c5ab63f10ffbe6144e2f5fb）。产品方向为「理绪 SagerThread」，GitHub 仓库名仍为 SagerNote。

- editor-draft.v1 将未保存内容与正式画板数据分离，记录资料库/画板/卡片身份、稳定 draft ID、base_rev、正文、自定义字段、来源与待提交附件。同版本可恢复；旧版本只能核对后另存新卡，不能覆盖当前内容。
- Web 使用本机 IndexedDB；Android 使用 Android Keystore + AES-GCM 和原子文件；iOS 使用设备密钥加密的应用私有文件。编辑器关闭与 Android 系统返回先保存草稿，保存失败则保留编辑器。
- Android [run #162](https://github.com/JasperSage/SagerNote/actions/runs/48550061354) 在 Android 35 模拟器通过数据/JVM 测试、APK 构建与 Compose E2E，覆盖新卡系统返回后恢复、旧版本冲突、自定义卡保存后读回；artifact 为 16406749187。
- Windows [run #103](https://github.com/JasperSage/SagerNote/actions/runs/48550061423) 的浏览器/MCP E2E、桌面布局、Tauri、Rust、NSIS 安装、重启恢复和打包 MCP 检查全通过；installer artifact 为 16407233367。Repository Quality [run #267](https://github.com/JasperSage/SagerNote/actions/runs/48550061392) 通过。
- iOS #122 与 macOS #97 的 attempt 1、attempt 2 都在约 15 分钟排队后被取消，job 均无步骤、无日志。没有 Apple 构建或测试证据；这不能证明源码失败。
- D 盘本地检查通过：覆盖矩阵、敏感数据扫描、JS/Python 契约和 git diff --check。本机无 JDK/Android SDK，未运行本地 Gradle。工作区和构建缓存均位于 D 盘，本轮没有改动或清理 C 盘文件。
- T04 保持 in_progress，Apple 与真机覆盖保持 partial。Android 真机低存储、强杀/后台、输入法中断、系统备份以及 Apple UI 仍待验收；Web IndexedDB 不跨设备同步且没有应用层加密。

接续在可用的 Mac runner 上运行 iOS/macOS workflow 或收集等效构建日志；Apple 覆盖保持 partial，同时继续独立任务。更新移动端/跨端进度、覆盖矩阵与评审分支 T04 队列；PR 保持打开，不合并。
## 历史交接（2026-12-10）：T03 Agent 传输安全（Android 通过；iOS UI 复验待跑）

代码 PR [#1](https://github.com/JasperSage/SagerNote/pull/1) 仍未合并；本轮代码基线 [`aa5c3d7`](https://github.com/JasperSage/SagerNote/commit/aa5c3d7f85e139b983140e3d190dc997fc4a81e7)。产品方向仍为「理绪 SagerThread」，GitHub 仓库名保持 SagerNote。

- Android Agent 请求新增可注入 HTTPS 传输和取消中断：Bearer 请求体只用已生成的选区上下文；禁止重定向；流式响应超过 1 MB 时只多读一个字节再拒绝；服务错误不回显响应正文。新传输测试覆盖请求字段、302、不泄漏响应正文、超限读取和取消断连。Android [run 48471429341](https://github.com/JasperSage/SagerNote/actions/runs/48471429341) 已通过 JVM 单测、APK 和 Android 35 Compose E2E；Repository Quality [run 48471429285](https://github.com/JasperSage/SagerNote/actions/runs/48471429285) 通过。
- iOS run [48468416533](https://github.com/JasperSage/SagerNote/actions/runs/48468416533) 成功构建但 UI 测试在工具栏“新增卡片”后没有出现编辑器。代码已在 [CanvasScreen.swift](apps/ios/Sources/SagerNote/CanvasScreen.swift) 将创建动作延后到菜单关闭后处理，UI 测试改用菜单项中心坐标。最新 iOS run [48471429309](https://github.com/JasperSage/SagerNote/actions/runs/48471429309) 仍 queued、0 steps，因此 iOS 仍 partial，T03 不标完成。
- Windows run [48471429234](https://github.com/JasperSage/SagerNote/actions/runs/48471429234) 执行中；macOS run [48471429404](https://github.com/JasperSage/SagerNote/actions/runs/48471429404) queued。不要将 queued/cancelled 写成通过。Android 手工真机与 provider 演练仍待后续。
- 本轮只通过 GitHub API 更新 PR 分支；未改动本地工作区或其他软件，也未删除本机数据。

接续：先查看 iOS #48471429309 和 Windows #48471429234 的实际步骤/日志。若 iOS UI 仍失败，先检查菜单动作与 overlay 是否进入树，再决定修应用交互或测试定位；不得只删验收断言。随后同步 T03 任务状态与 coverage；T03 收尾后按计划做 T04 编辑草稿自动恢复、稳定键和 revision 冲突提示。继续阅读 [移动端进度](mobile-migration/progress.md)、[平台覆盖矩阵](platform-migration/coverage.json) 和 [执行任务队列](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/product/assessment-2026-12/tasks.json)。

## 历史交接（2026-12-09）：T02 Agent 修改范围跨端对齐（Android 已通过；其余待收尾）

产品命名方向为「理绪 SagerThread」，代码仓库仍为 SagerNote。功能代码提交为 [`2d65211`](https://github.com/JasperSage/SagerNote/commit/2d652112039975371b40f8784e67663ace8ddcf9)，PR [#1](https://github.com/JasperSage/SagerNote/pull/1) head 为文档提交 `95de70d`，尚未合并。

- T02 在共享契约 `selection-edit.v1` 中明确：省略字段保持原样；`null`/空值清空；无变更是可读 no-op；只读参考、过期目标版本、未声明字段、媒体引用写入和混合越权补丁整组拒绝。未知既有卡字段、自定义值和媒体来源保留。
- Web、Android、iOS 共用 `examples/selection-edit-roundtrip.v1.json`；Web/Windows 复用共享 JS 协议。Android [run #106](https://github.com/JasperSage/SagerNote/actions/runs/48278040806) 已通过数据单测、APK 和 Android 35 Compose E2E；Repository Quality [#211](https://github.com/JasperSage/SagerNote/actions/runs/48278040617) 通过共享合同、打包与隐私检查。Windows #47 已全流程通过：Web/MCP E2E、Tauri/Rust、NSIS 安装包、存储关闭重开恢复与随包 MCP 均成功；Android #106 也通过数据单测、APK、Android 35 Compose E2E；Repository Quality #211 通过。文档头复验 Android run 48279822356、Windows run 48279822451、Repository Quality run 48279822539 亦通过。iOS #66 / run 48279822780 与 macOS #41 / run 48279822548 仍 queued、零步骤，不能记作通过。
- 实现提交 `f47bb86` 后，Android E2E 因旧文案断言失败；提交 `2d65211` 仅把断言改为当前界面文案。当前 Android 完整 E2E 已通过。T02 暂保持 in_progress，直到 iOS fixture 测试有真实 runner 结果；Android 与 Windows 的代码及文档头完整 workflow 均已通过。Apple workflow 使用受支持的 macos-15 标签；GitHub 说明 macOS 高需求时启动可能延迟，当前没有证据说明具体排队原因。保持 iOS/macOS partial，不把排队或取消视为编译成功。
- 本机 Node 24 JS、Python Schema、隐私扫描、覆盖矩阵和 whitespace 检查通过；C 盘空间为 0，本机 Android 构建未能完成，清理缓存的请求被环境策略拒绝。隔离工作树 Android 单测文件曾被磁盘写入失败损坏；远端分支文件已修复，勿从该本地文件提交。主工作区 `D:\\code\\SagerNote` 未修改。磁盘腾出后应重新 clone/校验隔离工作树再继续。
- 尚未覆盖的信任边界：原生端当前核对目标卡 ID/rev，但参考卡只核对 ID，没有把请求时的参考 rev 一并锁定；来源内容在模型读取后变更时应在 T12 提案中提示过期/要求重新确认，不能宣称引用新鲜度已解决。

接续顺序：读取 [执行任务 T02](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/product/assessment-2026-12/tasks.json)，先等 #47、#66、#41；检查真实步骤与日志。Apple 若继续 queued/无步骤，保持 iOS/macOS partial；不得把排队或取消视为编译成功。随后同步 T02 证据和 PR 描述，再从 T03 凭证/外发隔离开始。

Total output lines: 253

# SagerNote 开发接手摘要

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


