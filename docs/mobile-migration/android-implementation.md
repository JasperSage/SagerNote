# Android 开发执行计划

## 回归历史（2026-12-09）

Android #98 的 JVM/data、APK、Android 35 Compose E2E 全通过，覆盖正文编辑、Schema 字段编辑、保存、重开和 Markdown 阅读预览。预览容器 testTag 消除了画板摘要与详情正文的测试歧义。artifact 16221960539，SHA-256 31dd124b8a3fd94e25c22074ae0b357cd5c283e89dab2205d5a969168f80c944。3c87ee3 仅规范 Kotlin 文件行尾到 LF；新 head 将再次运行 Android workflow。custom_card_markdown_body 保持 verified；Android 整体仍 partial。

## 最新回归状态（2026-12-15）

Android 圈选的 Android [run #49413781197](https://github.com/JasperSage/SagerNote/actions/runs/49413781197) 已通过 JSON/JVM 单测、APK 组装和 AndroidTest 编译，并实际运行 Android 35 Compose E2E。新增圈选用例发现 `(900 dp)²` 最小面积阈值过大，未选中目标卡；候选修复已改为 `30 dp × 30 dp`，需要在新 head 完整复跑后才能验收。代码与阶段记录见[跨端进度](progress.md)和[覆盖矩阵](../platform-migration/coverage.json)。Android `canvas_cards_and_gestures` 继续为 `partial`，真机手势、边缘自动滚动、TalkBack、大字号和跨屏选择仍未验收。
## 产品闭环

```mermaid
flowchart TD
  A[打开资料库] --> B{选文件夹或画板}
  B -->|文件夹| A
  B -->|画板| C[按依赖顺序浏览卡片]
  C -->|点按| D[直接阅读 Markdown 或媒体信息]
  D --> E{编辑}
  E -->|编辑| F[写 Markdown / 预览]
  F --> G[本地保存并增加卡片版本]
  C -->|长按| H[选择要交给 AI 的卡片]
  H --> I[写下修改要求]
  I --> J[应用直连 HTTPS 模型 API]
  J --> K[校验选区、目标和卡片 rev]
  K -->|有效| L[预览修改]
  L -->|确认| M[原位写回 + 本地恢复点]
  K -->|冲突或无效| H
  I -. 可选备用 .-> N[系统分享给 ChatGPT / Cursor 等 Agent]
  N --> O[返回 JSON 并预览]
  O --> L
  A --> P[导出完整备份]
  P --> Q[另一台设备选择备份恢复]
```

## 当前代码分层

| 层 | 路径 | 唯一责任 |
| --- | --- | --- |
| Android 入口 | `apps/android/app/src/main/.../MainActivity.kt` | 启动 Compose，注册不涉及业务的系统入口。 |
| 领域数据 | `.../domain/LibraryDocument.kt` | 读写 Schema 版本、旧版迁移、连线有效性、卡片版本、Agent 修改预览。保留未知 JSON 字段。 |
| 本机存储 | `.../data/JsonLibraryStore.kt` | 私有文件、原子保存、三代恢复点和损坏后的只读恢复。 |
| API 凭证 | `.../data/AgentConnectionStore.kt` | 连接设置保存在应用私有偏好；API Key 用 Android Keystore 的 AES-GCM 密钥加密。 |
| 模型请求 | `.../agent/OpenAiCompatibleAgentClient.kt` | 只发选中上下文到用户配置的 HTTPS OpenAI 兼容接口；解析结构化修改，不落盘、不记录密钥。 |
| 页面状态 | `.../ui/SagerViewModel.kt` | 串行化本地变更，向 Compose 暴露状态流，调用系统外的领域动作。 |
| 手机交互 | `.../ui/SagerApp.kt`、`.../ui/MarkdownEditing.kt` | 资料库、纵向流程、阅读/编辑、选区格式工具、Agent Sheet、文件选择和分享。 |
| 行为测试 | `app/src/test`、`app/src/androidTest` | JVM 数据/存储测试与 Android Compose 交互测试。 |

跨端格式先看 `packages/contracts`；Web 的实际规则在 `packages/canvas`；合成数据统一从 `examples` 取。修改时同时看 [架构](../architecture.md) 和 [数据设计](../product/data-design.md)。

## 任务顺序与完成标准

`tasks.json` 是机器可读依赖图，以下任务说明提供给接手模型逐项执行。状态以 `progress.md` 记录为准。

| ID | 任务 | 验收焦点 |
| --- | --- | --- |
| ANDROID-01 | 固定 Gradle 工程、Compose 启动和 GitHub Android CI。 | 干净克隆能通过 CI 构建、单测、Android 模拟器交互测试；影响 Android/共享契约的 main 代码推送通过后有 APK 预览 Release。 |
| ANDROID-02 | 对齐 Library/Canvas v1/v2 与旧文档迁移。 | 所有共享 fixture 往返，未知字段保留；未来主版本拒绝写入并可读出错误。 |
| ANDROID-03 | 完成本地原子保存、故障恢复、备份导入/导出。 | 主文件损坏时从有效副本打开；恢复前确认；文件写入失败不丢原件。 |
| ANDROID-04 | 完成文件夹、画板和资料条目导航。 | 空库、根目录、多层目录、返回和重启仍可用；无横向滚动。 |
| ANDROID-05 | 完成卡片类型、Markdown 阅读/编辑和本地附件引用。 | 点卡直接读；编辑态与预览态分离；格式工具作用于光标/选区并保留选择；图片、音频、视频、链接、文件和自定义卡片未知字段不被删除。 |
| ANDROID-06 | 完成应用内模型 API、外部 Agent 备用入口、预览写回和冲突重试。 | 选中内容直接发给配置的 HTTPS 模型 API；Key 使用 Keystore 加密；越出选区或 stale rev 的修改整批拒绝；未确认的预览不写回。 |
| ANDROID-07 | 实现 Android 媒体原件与自定义组件。 | SAF 授权、撤销、后台恢复和大文件分页；组件按 Element Schema 验证，未知类型仍可读可导出。首片要验证类型声明顺序、预览字段、完整详情、额外字段和未知类型兜底；不能读取或渲染附件字节。 |
| ANDROID-08 | 生成并浏览要点、目录、思维导图、流程图和 PDF。 | 分析标注来源卡 ID/rev；派生视图可重新生成；PDF 可离线导出并可回查来源。 |
| ANDROID-09 | 收敛手势、系统导航、无障碍与大屏适配。 | 长按/圈选/滚动互不误触；返回、触觉、TalkBack、系统字号和折叠屏有设备证据。 |
| ANDROID-10 | 干净克隆发布验收及 MCP/Agent 安全边界复核。 | CI、数据恢复、Agent 往返、低内存与进程回收闭环有结果；API Key 备份/清除、请求范围、生产签名和权限边界经单独审阅。 |

#### ANDROID-10 Agent 凭证安全回归

API Key 与画板资料分开保存：连接参数放在应用私有偏好，密钥用 Android Keystore AES-GCM 加密；`allowBackup=false` 避免系统只恢复密文却没有原 Keystore 密钥。便携 `.sager.json`/`.sager.bundle` 只包含资料库和附件，不包含 Agent 连接设置。换 API 地址时必须再次输入密钥；删除操作同步提交偏好清除，再移除 Keystore 密钥，失败时界面提示重试。

`apps/android/app/src/androidTest/kotlin/com/sagernote/android/AgentConnectionStoreTest.kt` 在 Android 环境直接检查这些边界。另有数据层测试校验 HTTPS、只发圈选上下文、拒绝越选区写入和 stale rev；模型 API 是应用主动请求能力，不能描述成 Android 原生 MCP Host。Android 原生 stdio MCP 的 transport、认证与授权 scope 尚未设计，保持平台限制。

Android CI 将 Gradle 输出写入 artifact，失败时附带 AndroidTest 结果目录中的 XML、设备列表和有限长度 logcat；adb 采集必须有超时。`reactivecircus/android-emulator-runner` 会把 `script` 按换行拆成独立 shell 命令，因此需将“运行 Gradle、捕获退出码、输出日志、退出”写在同一行，不能跨行传 shell 变量。遇到失败时先区分测试编译失败、具体用例失败、Runner 脚本错误与模拟器启动失败；空报告、取消和排队都不等于通过。

### ANDROID-08 大纲投影与离线 PDF

#### 数据边界

大纲视图是读取当前 Canvas JSON 的**派生结果**，不写入 boards、cards、flow 或恢复快照，不增加新的业务数据格式。运行时按 flow.order 读取卡片，并同时读取 Markdown 标题、正文首段和 flow.links；每条投影记录携带来源卡片 cardId@rev，整个结果携带 flow.rev。原卡内容或连线发生变化后，重新从当前快照计算，避免保留无效缓存。insight.v1 的模型分析是另一条明确标记 AI 来源与 basis 的数据路径；本地首段速览不冒充 AI 摘要。

#### 四种查看方式

- **要点**：按阅读顺序展示卡片标题和正文首段。媒体卡片显示附件名称，自定义卡片显示已填字段摘要；点击来源回到卡片详情。
- **目录**：列出卡片标题和正文中的 Markdown 标题，缩进跟随标题层级，每一项都携带来源 cardId@rev。
- **思维导图**：按 flow.links 的依赖层级缩进为单列，不要求手机横向画布；存在多个前置卡片时显示关系名称，仍保留原阅读顺序。
- **流程图**：沿 flow.order 从上到下排列，并显示每张卡片的上游与下游关系；未设置连线时如实显示“尚未设置连线”。

查看器用居中系统对话框呈现，入口在画板标题栏；四个视图共用列表密度和来源跳转。选中来源后关闭投影并打开原卡，减少返回层级。

#### PDF 导出

Android CreateDocument(application/pdf) 打开系统保存位置选择器；生成过程在本机离线运行，不请求模型、不上传画板，也不把图片/音频/视频附件字节嵌入 PDF。导出的纵向页面连续包含要点、目录、思维导图和流程图，每张卡片/目录项都印出来源 ID 与 rev；正文按页面宽度换行，跨页时重复页眉并保留段落顺序。源文件和备份不会因导出而改变。

#### 自动验收

- JVM：画板顺序、卡片 rev、flow rev、Markdown 标题/首段、依赖层级、媒体/自定义卡片摘要。
- Compose E2E：打开四个投影、在流程图中打开来源卡、通过 Android 系统保存选择器导出。
- PdfRenderer：检查文件签名、页面数量，并真实渲染第一页，避免只验证非空文件。
- Android [run #70](https://github.com/JasperSage/SagerNote/actions/runs/48080405953) 的 OutlineProjection JVM 测试、APK、Android 35 Compose E2E、PdfRenderer 文件/长文分页验收全部通过；[preview ${tag}](https://github.com/JasperSage/SagerNote/releases/tag/${tag})。因此 outline_mindmap_workflow_pdf.android 标记 verified。真机的系统文件提供者验收仍记入平台级发布检查，Android 整体保持 partial。

### ANDROID-09 · 卡片手势与无障碍语义

- 卡片点按直接打开详情；Android 画板支持横向划动或从两侧边缘起笔圈选。圈选轨迹按卡片中心命中，已选卡片保持选中，不因重复圈入而取消；选区可以累加后交给 Agent。
- 清楚的纵向划动交给纵向列表滚动，不截获；轻微移动不触发圈选。圈选过程显示主题色轨迹并在选中后触发触觉反馈。卡片长按仍可单选/取消选择，按压进度读取 `LocalViewConfiguration.longPressTimeoutMillis`，不在产品里写死 500ms。
- 选中入口属于卡片手势，溢出菜单只提供上移/下移。菜单按钮有按卡片标题生成的可访问名称；卡片语义包括标题、选中状态、状态说明与选择/取消选择长按操作。实际长按继续使用系统触觉反馈。
- 资料库省略号菜单公布“资料库操作菜单”，画板返回箭头公布“返回资料库”；Compose E2E 通过这些语义名称实际打开菜单和返回资料库，避免只有视觉 glyph 的控件被屏幕阅读器读成无意义符号。
- 自动回归：`horizontalLassoAddsCardsToExistingSelectionAndShowsAgentAction`、`longPressSelectsCardAndExposesAgentAction`、`scrollingCardListDoesNotAccidentallySelectCards`、`cardOverflowContainsOrderActionsButSelectionStaysOnTheCardGesture`、菜单与返回的无障碍语义。Android #49409979688 首次在应用 Kotlin 编译失败；修复后的 #49411911668 通过应用 Kotlin、JVM/data 与 APK，但在 `compileDebugAndroidTestKotlin` 因 `fetchSemanticsNode` 错误导入失败，E2E 测试体尚未执行。去掉导入后的新 head 待 CI；先前 Android [run #84](https://github.com/JasperSage/SagerNote/actions/runs/48115312437) 的 19 项旧 E2E 通过不覆盖新圈选。当前圈选只针对屏幕上已布局的卡片，不会自动滚动列表；跨屏圈选留作后续迭代。
- **未完成的人工验收**：真机 TalkBack 读出标题/状态/动作并操作选区；系统最大字号、横竖屏与分屏下卡片/弹层可读且可滚动；实体触屏比较短点按、长按进度、横向圈选、左右边缘手势与上滑滚动冲突。记录机型、Android 版本、显示字号与每项结论前，ANDROID-09 不可标为完成。

### ANDROID-07 分阶段边界

#### sidecar 回收与恢复快照保护（CI #53 待验收）

GC 在 `JsonLibraryStore.load()` 成功选定主文件、恢复点或首次初始化后执行一次；普通保存过程中不删文件，避免当前会话的媒体预览仍持有 sidecar 文件。实现按存储锁保护当前索引与 `.bak1`、`.bak2`、`.bak3`，先解析这些快照并合并 `storage: sidecar` 的 SHA-256 引用，再检查附件目录。目录必须是非符号链接目录；只删除名称严格匹配 64 位小写十六进制、且不被快照引用的普通文件。`staging`、非 hash 文件、目录和链接都跳过。

快照存在但读取/解析失败、使用较新 schema、或 sidecar SHA 引用格式异常时，整轮 GC 中止并保留全部附件。GC 本身失败不会改变资料库加载结果。每次只遍历附件目录的一层，不递归清理用户数据，也不读取附件正文/重新哈希，因此复杂度与快照 JSON 和附件文件数相关，不随媒体字节总量增加。被删除的附件在当前资料库和三代本机恢复点都不再可恢复；完整外部 `.sager.bundle` 仍是跨设备和额外灾备路径。

回归覆盖：卡片从主库移除但 `.bak1` 仍引用时必须保留；经过三次有效保存使引用离开全部恢复点后，下一次启动才回收；未来版本快照存在时必须跳过回收；staging 与其他命名文件保持不变。Android [run #53](https://github.com/JasperSage/SagerNote/actions/runs/47932889033) 的 JVM 单测、APK、Android 35 Compose E2E 与预览 Release 全通过；[android-preview-v0.1.53.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.53.1)，APK SHA-256 `b061a77417da0aa28a4432e8bd135e088cadc45ff510a7141a3512723f0320b1`。GC 代码已验收，但 ANDROID-07 整体仍 partial，原因包括真机 SAF/媒体播放、低存储/强杀、自定义字段编辑等缺口。

#### 私有目录拒绝符号链接（Android CI #55 通过）

写入 sidecar 前，附件根目录与 `staging/` 需分别通过 `Files.isDirectory(path, NOFOLLOW_LINKS)`；不存在时创建目录后仍进行同样检查。链接文件或链接目录会拒绝写入，避免用户附件跟随意外路径写到应用私有目录之外。staging 清理只检查直属普通文件，不递归、不删除符号链接。JVM 回归在 sidecar 根目录和 staging 各放置一个指向外部临时目录的链接，确认保存失败且当前快照/外部 marker 未改变。Android [run #55](https://github.com/JasperSage/SagerNote/actions/runs/47936600790) 的 JVM、APK、Android 35 Compose E2E 与预览 Release 全通过；[android-preview-v0.1.55.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.55.1)，APK SHA-256 `f9e1bc0a54c99760287c278ca3e311bd30d8b0eac6cb284a520dc1c98380ed45`。真实设备文件提供者、低存储和恢复点仍待验收。

#### 低空间下的恢复快照轮换（Android CI #57 通过）

保存新快照时，主库和恢复点已校验为可读后，使用同目录移动依次轮换 `.bak2 → .bak3`、`.bak1 → .bak2`、主库 `→ .bak1`，再将已同步的临时新快照移为主库。减少对所有恢复点做整文件复制所需的额外可用空间；移动优先使用文件系统原子操作，并同步父目录后再提升新快照。若恢复目标不可用，保存失败并清理新快照临时文件，旧主库或最新恢复点仍可读取。

JVM 回归先保存两版，再用非空目录阻塞 `.bak2`：第三次保存应失败，主库与 `.bak1` 字节不变、阻塞目录不变且 `.tmp` 清理；解除阻塞后重试成功。Android [run #56](https://github.com/JasperSage/SagerNote/actions/runs/47939161322) 只因测试夹具未移除已有 `.bak2` 文件而失败，未发布；夹具修正后的 [run #57](https://github.com/JasperSage/SagerNote/actions/runs/47939716818) JVM、APK、Android 35 Compose E2E 与预览发布全通过。版本 [android-preview-v0.1.57.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.57.1)，APK SHA-256 `3a9033ffd319ea21c2dd1b19fa74193af17cc5f15ca147b46101a1140d9c99a6`。

此回归模拟的是恢复目标路径不可用，不是实际磁盘耗尽、设备掉电或闪存故障。真实设备低存储/强杀、SAF provider 与损坏恢复仍待单独验收；ANDROID-07 保持 partial。

#### 完整 ZIP 输入流上限（Android CI #58 通过）

`LibraryBundle.prepareImport()` 将整个输入包装为计数流，限制完整压缩包不超过 38 MiB。计数覆盖 ZIP 成员、中央目录和 ZIP 结束后的尾随数据；超过限制时终止读取并走既有错误清理，删除本次 staging，不影响当前资料库。JVM 回归将有效共享 fixture 与虚拟零字节流串接，生成逻辑上限+1 字节的输入，不在内存中创建大文件。

Android 代码提交 [`9b655c0`](https://github.com/JasperSage/SagerNote/commit/9b655c0bd1a87bffbc8c56dd71d82a087f309e07) 的 [run #58](https://github.com/JasperSage/SagerNote/actions/runs/47952538965) 通过数据单测、APK、Android 35 Compose E2E、artifact 与预览 Release；[android-preview-v0.1.58.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.58.1)，APK SHA-256 `2a5509c3f2a4c7b7e9e202deb2ddb26f317525ef127a3957ad11954bacba99d9`。这不替代真实设备低空间、SAF provider 或进程中断验收；ANDROID-07 仍为 partial。

#### SAF 媒体直接流入 sidecar（Android CI #61 通过）

SAF picker 返回 URI 后，在 `Dispatchers.IO` 打开输入流和读取显示名/MIME，避免 Compose 主线程执行大文件复制。`JsonLibraryStore.importMedia()` 在私有 `assets/staging/` 创建唯一临时文件，以 16 KiB 缓冲逐块复制，限制 8 MiB，同时累计 SHA-256 与字节数，写完同步文件。零字节继续使用旧 inline 结构；非空附件被映射为 sidecar 元数据并按 SHA 文件名去重/移动到 `assets/`，同步目标和父目录后才原子提交 Library JSON。成功不持久化系统 URI 权限。

若流中断或超过 8 MiB，部分 staging 文件立即清理；若安装附件后索引写入失败，旧资料库索引和恢复点不变，附件成为孤儿，由启动时引用安全回收处理。导入结果在后台完成后才回到 ViewModel 更新画板，避免主线程 Base64 编码/解码形成额外内存峰值。

JVM 回归验证 `importsSafMediaDirectlyIntoSidecarWithoutInlineBase64`（包含 sidecar 原件可打开）、`failedStreamedMediaSaveKeepsOldIndexAndCollectsOrphanAfterRecovery`、流式 metadata/hash、零进展流、空文件、超限虚拟输入及 staging 清理。Android [run #59](https://github.com/JasperSage/SagerNote/actions/runs/47956325057) 暴露断言引用未定义的 `long()`；run #60 因 Git Blob 编码导致 Kotlin 文件损坏。恢复原 UTF-8 测试源码后，代码提交 [`7773f70`](https://github.com/JasperSage/SagerNote/commit/7773f705be7100ea48c30cc2754338be5739ccff) 的 [run #61](https://github.com/JasperSage/SagerNote/actions/runs/47957546961) 已通过 JVM、APK、Android 35 Compose E2E 与预览发布，预览版 [android-preview-v0.1.61.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.61.1)，APK SHA-256 `f1d1282092cff020b2fa86c492d4d0acb47e85cecdcac8920e996859f390b2be`；repository-quality [run #59](https://github.com/JasperSage/SagerNote/actions/runs/47957546981) 通过。自动化用例不能替代真机 SAF provider、撤销 URI、实际低空间和系统杀进程验收，因此 ANDROID-07 仍 partial。

#### 进程中断后的 staging 清理（Android CI #54 通过）

`JsonLibraryStore.load()` 成功选定可用快照后，会在安全 GC 前清理附件目录 `staging/` 的直接子文件，仅接受普通文件且文件名符合 `asset-stage-*.tmp` 或 `bundle-stage-*.tmp`。目录本身必须是非链接目录；未知文件、链接、子目录及其内容均保留，错误不阻断加载。JVM 测试模拟两个已知前缀的部分写入文件并确认用户文件不被删除。Android [run #54](https://github.com/JasperSage/SagerNote/actions/runs/47934708614) 的 JVM、APK、Android 35 Compose E2E 和预览发布通过，版本 [android-preview-v0.1.54.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.54.1)，APK SHA-256 `71a6454b32d1239740c563b0977e352354cd393624cf87f92b72f1384bf867dd`。这仅覆盖可确定来源的应用临时文件；低空间恢复、系统 SAF 真实 provider 与真机强杀仍需单独验收。

媒体通过系统文件选择器读取并复制到 Canvas v2 sidecar；旧 inline `dataUrl` 仍可读取与迁移，单附件上限 8 MiB。Android [run #47](https://github.com/JasperSage/SagerNote/actions/runs/47913437721) 验证了本机 sidecar 原子写入和迁移；[run #48](https://github.com/JasperSage/SagerNote/actions/runs/47920381896) 验证 `.sager.bundle` 文件式 staging、确认后恢复与取消清理。当前工作区继续将 sidecar 保持为元数据，启动/普通保存只检查附件文件与长度；打开媒体卡片时再校验 SHA-256 并交给图片/音视频预览，避免全库 Base64 常驻内存。`.sager.bundle` sidecar 导出逐文件流式写入并校验摘要。为避免低内存设备在内联 JSON 备份时膨胀，`.sager.json` 备份限制媒体总量 8 MiB，较大的资料库应导出 bundle。当前每附件 8 MiB、bundle 32 MiB、manifest 4 MiB、最多 4096 个附件；0 字节旧附件继续 inline 保存。

早期 run #47/#48/#50 的 JVM、APK、Android 35 Compose E2E 与附件侧车证据已通过。最近 Android [run #95](https://github.com/JasperSage/SagerNote/actions/runs/48153263537) 再次通过 JVM/data 测试、APK 与 Android 35 Compose E2E，覆盖 Schema 自定义卡片字段编辑、rev 冲突、未知字段保留及表单读写；artifact [16213080308](https://github.com/JasperSage/SagerNote/actions/runs/48153263537/artifacts/16213080308)，SHA-256 `f8b6e544038093b1d9e6ed1d78a0d4987f3fc0d8b08f740be6a0382c0a86f0ad`。提交 [`8902a09`](https://github.com/JasperSage/SagerNote/commit/8902a095d59cf87d1ea01812bbc8de06d7e3025d) 新增正文编辑/渲染 E2E；该用例等待新 CI。ANDROID-07 仍 partial：真实 SAF provider/播放、低空间与进程强杀、自定义类型管理和真机验收仍待完成。

#### ANDROID-07 后续执行顺序

媒体导入首片已通过 [run #34](progress.md#2026-12-08--android-07-saf-媒体首片通过-ci)，有界 `.sager.bundle` 由 [run #42](https://github.com/JasperSage/SagerNote/actions/runs/47902985220) 验证 JVM、APK 和 Android 35 Compose E2E。继续按以下顺序实现，不能因此把 ANDROID-07 标成完成：

1. `.sager.bundle` 有界 ZIP 流式导入已实现：单附件 8 MiB、附件总量 32 MiB、manifest 4 MiB、完整压缩流（含中央目录与尾随数据）38 MiB、最多 4096 个附件；原件校验 SHA-256 并 fsync 到 app-private cache staging。用户确认后恢复，取消与进程重启会清理暂存。继续审阅加密 ZIP、中央目录元数据策略和低空间行为；这不代表支持大于 8/32 MiB 的文件。
2. 应用私有 content-addressed sidecar 已实现：元数据记录 `filename`、`mimeType`、`byteSize`、`sha256`，摘要作安全文件名；附件先写临时文件、校验并同步，再原子重命名并原子切换索引。恢复快照目前直接引用同一 sidecar；后续 GC 必须先计算当前索引和三个快照的引用并保护仍可恢复附件。
3. 本轮加入按需媒体读取：启动和普通保存只检查 sidecar 元数据/文件长度；卡片打开时校验 SHA-256 并读取本机文件，图片按屏幕尺寸采样解码。bundle sidecar 导出逐文件流式写入并校验；inline `.sager.json` 限制附件合计 8 MiB。自定义 Schema 字段编辑、rev 冲突与未知字段保护由 Android [run #95](https://github.com/JasperSage/SagerNote/actions/runs/48153263537) 的 JVM、APK、Compose E2E 验证通过。ANDROID-07 仍 partial，剩余真机 SAF、低存储/强杀、自定义类型管理与媒体播放。
4. JVM 测试覆盖 inline 迁移、哈希/字节、重开、损坏回退、不可用 staging、迁移提醒、空文件兼容、bundle 暂存与失败/取消保护、38 MiB 完整 ZIP 流上限，以及 SAF 分块导入/侧车原件/索引提交失败/部分 staging 清理；run #58 与 #61 的 JVM、APK、Android 35 Compose E2E 均通过。接着覆盖目录缺失、真实低存储和磁盘写入中断；Compose E2E 与真机还需验证 SAF provider、撤销 URI、预览/删除及进程强杀恢复。
5. 每一步先跑 `JsonLibraryStoreTest`/对应 bundle JVM 测试，再跑 `testDebugUnitTest assembleDebug` 与 `connectedDebugAndroidTest`；跨端合同继续跑 Node 24 与 Python 校验。记录失败栈、runner URL、SHA 和真机缺口；矩阵在剩余项目验收前保持 `partial`。

### 逐项执行步骤

每个任务都按同一小循环推进，避免把文件多误当作功能完成：

1. 核对 `progress.md` 的基线 SHA、状态和最后失败；先执行本任务已有的测试。
2. 打开 task `references` 中列出的 Schema、Web 行为和产品决策，只围绕本任务改动。
3. 先添加失败的最小测试或 fixture，再实现一个行为。不要同时重做视觉、数据协议和依赖。
4. 运行本任务的 JVM 测试；涉及 UI 时加跑 Android 模拟器测试；涉及跨端时加跑 Python Schema 与 Web 契约。
5. 失败先分类为构建环境、契约、存储、交互或断言错误。保存失败日志与复现输入，找最小原因，改动后重跑失败项，再跑本任务完整验收。
6. 若复现后发现产品决策不成立，记录在 [决策日志](../product/android-decisions.md)，保留相关任务为待定，只继续无依赖的下一项；不能把行为悄悄删掉或把失败改标通过。
7. 通过后更新 `tasks.json` 所引用的验收方式与 `progress.md`，记下 SHA、命令、退出码、设备、下一项。只有可从干净克隆重跑的结果才能标「通过」。

```mermaid
flowchart LR
  A[读交接与任务] --> B[基线可复现吗]
  B -->|否| C[记录环境差异并缩小复现]
  C --> B
  B -->|是| D[写最小测试/fixture]
  D --> E[实现一个行为]
  E --> F[定向测试 + 全量相关测试]
  F --> G{通过且数据未损坏?}
  G -->|否| H[保存日志并归类根因]
  H --> I[修复或登记产品决策]
  I --> D
  G -->|是| J[记录 SHA、命令、证据、下一项]
```

## 可直接执行的验证命令

Windows，从仓库根目录运行：

```powershell
$env:PATH = "C:\path\to\jdk-17\bin;" + $env:PATH
.\apps\android\gradlew.bat -p apps/android testDebugUnitTest assembleDebug
.\apps\android\gradlew.bat -p apps/android connectedDebugAndroidTest
python packages/contracts/verify.py
```

macOS/Linux：

```sh
cd apps/android
./gradlew testDebugUnitTest assembleDebug
./gradlew connectedDebugAndroidTest
cd ../..
python packages/contracts/verify.py
```

连接模拟器后才运行 `connectedDebugAndroidTest`。本项目自动测试覆盖当前最需要稳定的 JSON 兼容、版本冲突、原子备份和关键屏幕路径；设备权限、TalkBack、性能、不同厂商的媒体提供者仍须记为真机验收，不能用模拟器截图冒充。

## 自动构建与发布

`.github/workflows/android.yml` 只对 Android 源码、共享 contracts/canvas、测试 fixtures 或 Android workflow 的 `main` 推送和 PR 运行 JDK 17 + Gradle Wrapper + Android 37.2 编译 SDK 构建、JVM 测试和 API 35 模拟器测试。纯文档更新由 repository-quality workflow 做隐私与契约检查，不发布 APK。`targetSdk` 仍为 36，避免未经专项验证就启用 Android 17 的新运行行为。只有匹配代码路径的 `main` 推送通过后才创建 `android-preview-v...` prerelease。该 APK 使用临时 Debug 签名，能安装试用，不能升级覆盖所有旧预览，也不是 Play 商店发布。

