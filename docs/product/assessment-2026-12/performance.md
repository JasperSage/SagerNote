# 从一次操作测到持久化

## 2026-12-14 · PR #1 head 3018348 · 五端 CI 与 T06

代码头 [3018348](https://github.com/JasperSage/SagerNote/commit/3018348fee00b75e96b268c66a31d9df8539e4db) 只调整 iOS UI 测试，不改被测应用代码。本轮 Windows/macOS T06 使用 8 MiB 合成附件（342×24 KiB 页）、30 次冷启动样本和 16 MiB/进程预算；未授权读取 0 字节，取消返回 24 KiB 后剩余 341 页未请求，启动完整性校验 0 次整文件读/128 次区间读。

| Runner | 冷读 p95 | 新进程 p95 | 首字节 p95 | 基准 artifact |
| --- | ---: | ---: | ---: | --- |
| Windows #49189724560 | 62.81 ms | 74.81 ms | 12.68 ms | [16707497245](https://github.com/JasperSage/SagerNote/actions/runs/49189724560/artifacts/16707497245)，ZIP SHA-256 `5f6c5ab9bc50443e653d6923e5c6e1e8401aa78fa82deb00ad4cd01ffd244160` |
| macOS #49189724643 | 128.40 ms | 153.95 ms | 27.48 ms | [16707522810](https://github.com/JasperSage/SagerNote/actions/runs/49189724643/artifacts/16707522810)，ZIP SHA-256 `12bda20316337371479a43e9b635844f4ea9a15522e94d00b0f09e936d6f9faf` |

两个 benchmark ZIP 已归档到 D:`\\code\\_sagernote_ci_artifacts_20261214\\3018348-current-head\\bench`，GitHub digest 匹配；路径、CRC 和凭据模式扫描均无命中。新的 macOS p95 与 9efe763 的 608.46 ms CI 高点相比没有复现时延异常；这仍是 hosted runner 测量，不代表用户设备体感。

Windows 安装包 [artifact 16707953487](https://github.com/JasperSage/SagerNote/actions/runs/49189724560/artifacts/16707953487) 外层 ZIP SHA-256 `e9425774fbce34651fcc669dff08e097eb76af34b710c69b0782cc3d60637ec5`；EXE `17016bb14533258e8b27e26ab18d246572a30b59d4b6b2a73cb6304391ea0011` 与 .sha256 校验文件一致。macOS App/DMG [artifact 16708855279](https://github.com/JasperSage/SagerNote/actions/runs/49189724643/artifacts/16708855279) 外层 ZIP SHA-256 `41381219f9f3d22c84641b5981a12fe5c1204f0edc3c87a6f4e280b64cbe2cc2`；App ZIP `2cf20d4b2b4caca6753136ffead01d5b33990173dc76c8dd8084137e71319d60`、DMG `005d6ef740d6cef10361213292fcade2f0072dcba254a4961eba6ad39f4905f1` 均匹配 SHA256SUMS.txt。App ZIP 的 13 个文本成员（1,134,164 字节）凭据模式命中 0；Node runtime 中 8 个 AWS-ID 形状原始候选经 Base64 解码复核，2,835,185 字节命中 0，且 runtime 哈希与已审阅版本相同。

### iOS UI test runtime · run #244

[Run #49189724635](https://github.com/JasperSage/SagerNote/actions/runs/49189724635) 在精确头 3018348 上通过模拟器 build、LaunchScreen、39/39 单元测试和 6/6 UI 流程。UI 套件 630.311 秒；创建/搜索流程 113.427 秒，编辑/预览/Agent 选择 122.909 秒，嵌套目录滚动与回位 40.962 秒。结果 artifact [16708199846](https://github.com/JasperSage/SagerNote/actions/runs/49189724635/artifacts/16708199846) 的 ZIP SHA-256 `301383f397a98f890f2ecc339774d2d54b156d94c3757bed0d2cf298294c342c`；归档 D 盘并完成 1,338 项 / 108,672,008 字节路径、CRC 与凭据模式扫描，均为 0 错误/命中。CI 自动化通过不替代 iPhone 真机、VoiceOver、低存储和升级恢复验收。

## 2026-12-14 · PR #1 code head e4dd021 · Windows/macOS 当前头 T06

本次均使用 8 MiB 合成附件（342×24 KiB 页）、30 次冷样本与 16 MiB/进程读取预算；授权拒绝字节为 0，取消时只返回 24 KiB、剩余 341 页未请求，启动完整性为 0 次整文件读取/128 次区间读取。

| Runner | 新进程 p95 | 首字节 p95 | 基准 artifact |
| --- | ---: | ---: | --- |
| Windows #218 | 125.93 ms | 21.21 ms | [16696525380](https://github.com/JasperSage/SagerNote/actions/runs/49161246596/artifacts/16696525380)，ZIP SHA-256 `6c789bc66011119e12ab3a77fa3b5cfa915dd3ea265c8d55c5d52a00f72eb60d` |
| macOS #212 | 362.93 ms | 43.92 ms | [16694934748](https://github.com/JasperSage/SagerNote/actions/runs/49161246681/artifacts/16694934748)，ZIP SHA-256 `a783079dd0a36c4a425b4056a261a1029704598915b432097377cd07c925c200` |

Windows 安装包 artifact [16696401773](https://github.com/JasperSage/SagerNote/actions/runs/49161246596/artifacts/16696401773) 的 ZIP SHA-256 为 `81fc38d8dd46df9813ede52e950ea43e79fe345b251c93fa5ea28143101aee1f`，包内 EXE SHA-256 为 `1503ed34d8e79a1ee383e72fd08e5e8b31f6e0e12bc4a84c6b4d30f40a493a37`。macOS App/DMG artifact [16696249153](https://github.com/JasperSage/SagerNote/actions/runs/49161246681/artifacts/16696249153) ZIP SHA-256 为 `cdc99c8dea9ee5e335ea2a34ca5916011b321f339d0a93f76266ac30b043035e`；包内 App ZIP 为 `e86e628f582f818770fbe5827c3645f9bb22d009cfa87b49e92ec55976ea4dc0`，DMG 为 `2caf0cb734aa12462e4a6a089a070ca90c954cbcb40a48eacabd4f9cb27bb687`。包内哈希均匹配随包清单。

数据来自托管 CI runner，只用于重复运行间对比，不代表用户设备延迟。四个 e4dd021 artifact ZIP 的 GitHub digest 均与 D 盘副本一致；5 个文本成员凭证特征扫描无命中。

### iOS UI test runtime · run #237

e4dd021 iOS simulator UI suite passed all 6 flows in 1,253.830 seconds. The nested-folder scroll/return flow took 615.767 seconds. This measures test setup and simulator automation, not user-facing app latency. Optimize the synthetic fixture only if actual scrolling and anchor restoration remain asserted. [Run #237](https://github.com/JasperSage/SagerNote/actions/runs/49161246595)


## 2026-12-14 · PR #1 product-code head aaa6286

Windows #216 and macOS #210 used the same synthetic 8 MiB attachment, 342 pages × 24 KiB, 30 cold/warm samples. Both used a 16 MiB per-process read budget. Startup integrity reported 0 full-file reads and 128 range reads; unauthorized bytes were 0. Cancellation returned one 24 KiB page and left 341 pages unrequested.

| Runner | Cold request p95 | Warm request p95 | Fresh-process p95 | First-byte p95 | Artifact |
| --- | ---: | ---: | ---: | ---: | --- |
| Windows | 54.38 ms | 46.50 ms | 64.99 ms | 11.23 ms | [run #216](https://github.com/JasperSage/SagerNote/actions/runs/49149609892), benchmark artifact [16690834191](https://github.com/JasperSage/SagerNote/actions/runs/49149609892/artifacts/16690834191), ZIP SHA-256 3c4acd827c963750f4313c71e95ccfac2d89b90b9f2d9fd13f2d5ff48f2304ad |
| macOS | 309.88 ms | 173.99 ms | 344.74 ms | 46.93 ms | [run #210](https://github.com/JasperSage/SagerNote/actions/runs/49149609876), benchmark artifact [16690739781](https://github.com/JasperSage/SagerNote/actions/runs/49149609876/artifacts/16690739781), ZIP SHA-256 a5c201bf44e8381f84b1cdb3ca46ae051985abfddede361443fc0fe5638b156c |

Times are runner-specific and do not represent end-user latency. The later c1da557 commit changes only an iOS test fixture and does not affect the benchmarked application code.


## 已测到什么

基线固定为 5ed754b，Windows x64，Node 24.22.3。每行都写清了计时边界。重跑在仓库根执行以下命令，原始数据放在本目录 bench。只用脚本生成的内容，测试不要求真实资料或模型账户。

```sh
node docs/product/assessment-2026-12/bench/board-baseline.cjs
node docs/product/assessment-2026-12/bench/asset-pages.cjs
```

| 操作 | 1,000 张合成卡 | 10,000 张合成卡 | 如何解释 |
| --- | ---: | ---: | --- |
| 搜命中末卡的一个词 | 0.989 ms | 9.994 ms | M.search，共享 JS 函数，不含设备输入、列表渲染、磁盘或模型 |
| 定位板尾 8 个 ID + rev | 0.0816 ms | 0.8509 ms | M.locateCards 逐个定位。语义相同的预建 Map 热查约 0.00034 ms/批内单次，万卡首次构建 1.36 ms |
| 改一张卡后 SQLite 内存保存 | 6.925 ms | 98.467 ms | Store.transaction + save 及相关维护；8 批预热，40 批样本，表中为批平均耗时的 p95。内存盘测不到 fsync 延迟 |

独立附件用例经过生产 Store.read、命令解析和正常权限校验。把固定字节写成侧车，然后从 offset 0 读到最后一页，重算输出 SHA-256。在当前实现触及该侧车的 readFileSync 处计数字节。8 MiB 原件、24 KiB 一页、342 页，交付了完整的 8,388,608 字节，读取 2,868,903,936 字节。5ed754b 单样本耗时 6.637 秒；T01 在 e31796d 上用 corpus A 复测为 7.184 秒（仍为单样本）。两次读量均为 2,868,903,936 字节，返回 8,388,608 字节，SHA 校验通过；不能据此比较稳定延迟或计算 p95。这里没有计入 stdio 传输与模型耗时。未来换流式读取后要把**所有实际读 API、缓存预填和临时副本**纳入计数，不能用“旧 hook 归零”判通过。[原始结果](bench/asset-baseline.json) · [脚本说明](bench/README.md)

## 2026-12-13 · 同头 CI 基准（c4cc1c1）

Windows #209 与 macOS #203 使用同一份 8 MiB 合成附件：342 页、每页 24 KiB、30 次冷启动样本。冷启动每进程读取 16 MiB（包含完整性读取），等于当前预算上限；未授权读取 0 字节；取消后只返回一页（24 KiB）；启动完整性校验使用 128 次范围读取，整文件读取为 0。

| Runner | 冷读取 p95 | 热读取 p95 | 新进程冷读首字节 p95 | 结果包 |
| --- | ---: | ---: | ---: | --- |
| macOS | 405.45 ms | 241.70 ms | 534.10 ms | [run #203](https://github.com/JasperSage/SagerNote/actions/runs/49106069106)，benchmark artifact 16672339947 |
| Windows | 127.61 ms | 116.13 ms | 144.96 ms | [run #209](https://github.com/JasperSage/SagerNote/actions/runs/49106069082)，benchmark artifact 16673195789 |

这说明本次合成任务的原件读取量在每进程 16 MiB 预算内，不能用 runner 延迟推算所有用户设备的体感。结果 ZIP、30 个原始样本和包校验值保存在 D 盘本地归档；不含用户笔记或模型密钥。

## 2026-12-13 · 04fbb71 Windows T06 复测

Windows #49110422280 在 8 MiB 合成附件、342 页、24 KiB 分页上进行了 30 次冷启动样本。当前每进程读取总量 16 MiB，未授权读取 0 字节，取消只返回 24 KiB；完整性校验使用 128 次范围读取，整文件读取为 0。

- 冷读取 p95：95.01 ms；热读取 p95：78.09 ms；新进程冷首字节 p95：110.16 ms。
- Artifact 16674990795，ZIP SHA-256 `6edadd213f647574adc0996aa003e0459864d5eb5f42f6a63468ff7c8b7e3fd6`；Windows 安装包 SHA-256 `a9ad5f0ee93b3067d3cd43c3d94a4dc19b55bc238e3b3e2cc77663fbd19145da`。
- 这是 hosted runner 上的合成测试，不应视为设备体验改进或跨机器延迟保证。

## 第一项百倍改造

1. 冻结文件、页长、卡 rev、授权与返回校验。用同一命令流覆盖顺序、随机、交错两用户、取消和最后一页。记录读取字节、首包和总耗时、进程 RSS、分配峰值及实际返回字节。
2. 在 Store 的原件读取层复用**已经完整验证且不可变的内容**，继续每页检查用户、授权范围和当前卡/附件版本。对现有 8 MiB 上限，先实现有总量上限和过期策略的短期只读缓存（例如进程 32 MiB），按库身份和内容标识隔离。长远需要流式时用有生命周期的经校验私有句柄；不得把可替换路径等价为已验证内容。
3. 第一页验证内容哈希、读取大小和数据对象身份；返回内容始终取自已验证副本。换库、撤权、替换原件、关连接、低内存逐出都要有覆盖。校验失败拒绝出页，释放资源。日志限计数和错误码。
4. 在相同基线上连续跑至少 30 次，分别报冷/热，做 2 和 8 个并发请求。目标读取 ≤16 MiB/次、内容完全一致、无越权、缓存始终 ≤配置预算，满足才报告“此场景应用层原件读取量下降至少 171 倍”。额外报告耗时比，不能由字节比推算。
5. 以运行时开关切回逐页校验实现；导出格式和协议分页保持兼容。大文件流式传输与提高原件上限另开工单。

## 软件层之间的边界

```mermaid
flowchart TD
  UI[Web / Compose / SwiftUI / 桌面宿主] --> Cmd[读查询或写入意图]
  Agent[stdio MCP / 应用模型 API] --> Cmd
  Cmd --> Rule[权限、字段规则、版本与依赖校验]
  Rule --> Tx[事务内写入变更与回执]
  Tx --> Durable[平台持久化和附件]
  Tx --> Changed[标脏卡、关系、画板版本]
  Changed --> Query[索引与派生视图]
  Query --> UI
  Durable --> Backup[带版本资料包与恢复点]
```

现有 JSON 承担公开交换，SQLite/IndexedDB/原生文件承担各端本地保存。建议先抽出语义和 fixture，让 JS、Kotlin、Swift 共同通过；共享宿主复用 JS/Rust。每一个拆分都从一个用户流程开始，用原调用方对照新接口的结果。无须一次改写 UI 框架或替换所有数据库。

| 路径 | 当前代码与成本 | 改造次序和回退 |
| --- | --- | --- |
| Web 渲染 | apps/web/prototype.js 的 renderBoard 更新整板，端口连线读布局。选一张卡的工作量可随全板增长 | 先记录 100/1k/10k 卡的 mounted rows、布局次数、选中到下一帧。按卡 ID 做局部更新，再用可见窗口+overscan；邻接边只画视口端点，越界以可点击入口表示。隐藏行仍可搜索、跳转、读屏。开关切回全列表 |
| Web 持久化 | apps/web/storage.js 的 hydrateAssets 与对象仓库历史读取会一起引入不在视口的附件；bridgeStorage.save 生成整库 JSON 再 PUT | 启动只读目录和当前板的卡摘要，播放/查看时按需取原件。先做兼容旧快照的读层，再改写入为有 base generation 的增量命令。失败保留草稿和上次已确认的 generation |
| Windows/macOS 桌面 | prototype/bridge/store.cjs 已用 FTS5 和 nodes 表；save 仍遍历板和卡、比对索引、写入整库快照 | 同一事务改受影响节点及 order/edges、写 receipt、递增 generation。定期生成快照并从最近有效快照回放日志。恢复和对照完成前沿用旧快照作为真值，不做破坏性迁移 |
| Android | Compose 已有 LazyColumn；画板入口即创建 OutlineProjection。JsonLibraryStore 整体规范化、临时文件、同步及备份，已有 IO dispatcher | 首先把投影延后到打开概览，并按 board/rev 缓存。再测 IO 和序列化分别占比。单板变更或日志落盘须保留旧格式读入、强杀恢复，媒体、索引和快照回收分批执行 |
| iOS | LocalLibraryStore 的 MainActor 路径包含验证和持久化，载入侧车可能生成 base64。CanvasScreen 计算卡片有重复查找 | 读写 I/O 放到独立 actor，按 generation 顺序提交，只有匹配当前请求的结果回到 UI。按卡打开原件，缓存缩略图与邻接表。需在 iPhone Instruments、低内存及进程终止下测，再决定持久化后端 |
| Agent 检索与派生视图 | 已有短命令、分页、FTS 和卡版本。大模型成本还取决于重复发送的上下文 | 索引记录 board generation，变更重建受影响的来源、邻接与摘要；context 回答带 cursor/字节预算/来源版本，标出截断与待重算。过期游标要求重取。输出质量与小语种召回同测 |

## 别让基准替用户提前宣布胜利

- 建三组固定语料：1k、10k、分散在多板的 100k 卡；10% 含中文和英文混排、同名前缀、过期引用、时间锚、稀疏与高扇出关系。加入多媒体原件但分开统计层级。记录 seed、内容哈希、库拓扑、构建 SHA、系统、硬件、供电与热状态。
- 交互时序统一采 input、first feedback、first usable、durable ack；AI 再记 request sent、first token、proposal ready、review complete。Web Performance、Android Macrobenchmark/Perfetto、Apple signpost/Instruments、Windows WebView2 与桌面宿主分别取数。冷启动清测试进程而保留既有资料，暖启动重复回到同板；标明 OS 页缓存可控程度。
- 五端都测打开、滚动、阅读、编辑、选择、定位来源、保存和重启。初始预算：1k 卡冷开到可读 ≤1.5 s；10k 卡选中到可见反馈 p95 ≤100 ms；60 Hz 设备上报告 >16.7 ms 和 >50 ms 帧占比；10k 卡首次渲染挂载 ≤100 张、目标 ≥100× 减少挂载量，额外检验焦点、读屏与查询完整性。没有设备数值的格写“待测”。媒体播放和大字模式单测。
- 用真实磁盘增加 1,000 次编辑。将 journal、WAL、checkpoint、GC、恢复重放都计账，报告逻辑和系统层字节/次，按 p50/p95 算端到端。压测随机在确认前、确认后、中断点重启，以最后一个已确认 revision 检查。单机启动、冷建、内存、崩溃恢复和小库回归有一项超界就保留旧路径并排查。
- 默认生成匿名本地 JSON。CI 稳定机器对同一 PR 基线交替运行，保留原始样本。异构 hosted runner 先作趋势提示，发布倍数必须用同型号受控硬件复验。CI 代码、仪器采样和人因实验分开记录。

## Current-head T06 cross-platform sample · 2026-12-13

Both runs used the immutable synthetic 8 MiB attachment (342 pages × 24 KiB), with 30 cold and 30 warm samples plus a separate 8 MiB startup integrity scan. Each fresh process read 16 MiB total including that scan. Neither runner made a full-file read for requested pages; unauthorized bytes were 0; cancellation stopped after the first 24 KiB page.

| Runner | Cold request p95 | Fresh-process cold p95 | Warm request p95 | Artifact |
| --- | ---: | ---: | ---: | --- |
| Windows #49127427535 | 75.68 ms | 91.48 ms | 66.82 ms | 16681014867; SHA-256 4ab12f362f6b23ef490f5d85d35b4ca397b0b30dfe636efbfc29045bc29d7807 |
| macOS #49127427484 | 126.78 ms | 153.54 ms | 121.56 ms | 16682106012; SHA-256 6e754031ac15ea6a50965bee40c68d75fe0bd2b85f981ac46ea37e9236dc7548 |

These are separate GitHub runner samples, not a controlled device comparison or an end-user latency claim. Preserve runner and fixture metadata when repeating them. The iOS workflow is still running; no iOS performance result is available.
