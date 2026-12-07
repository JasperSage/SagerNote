# Android 开发执行计划

Android 是当前原生主线。先把 Web 已有的 Library、Canvas、卡片、流程和 Agent 修改契约搬到 Kotlin/Compose，再增加 SAF、系统分享、系统返回、触觉等 Android 交互。Agent 主流程在应用内调用用户配置的模型 API，结果经过原有契约校验、预览后写回。所有平台写同一套版本化 JSON；Android 不单独发明数据格式。

下一位开发者从仓库根目录开始，先读 [接手摘要](../HANDOFF.md)、[本进度](progress.md)、[仓库约定](../../AGENTS.md)，再按本文件任务和 [任务图](tasks.json) 一次只做一个可验收切片。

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

### ANDROID-07 分阶段边界

媒体导入仍通过系统文件选择器读取后复制到 Canvas v2 `assets[id].dataUrl`；单附件上限 8 MiB。音视频预览用临时私有缓存；Agent 上下文不包含 URI、原件字节或 Key。Android [run #47](https://github.com/JasperSage/SagerNote/actions/runs/47913437721) 已验证应用私有持久侧车：写入时将 inline Base64 分块解码到 `library.sager.json.assets/staging`，计算 SHA-256、限制大小并同步临时文件，再按摘要原子放入私有附件目录；索引快照同步后原子替换。三个恢复快照继续保留，恢复时会验证侧车字节；旧 inline JSON 会自动迁移，失败时保留原快照并返回可见提醒。本轮 `.sager.bundle` 导入也改为从 ZIP 流将原件解压到私有 cache staging，确认前不替换资料库；用户确认后复制并校验原件，再原子切换索引。失败和取消会清理 staging，启动时会清理进程中断遗留目录。当前每附件 8 MiB、bundle 32 MiB、manifest 4 MiB、最多 4096 个附件；0 字节旧附件继续 inline 保存。运行时仍全量 hydrate 为 `dataUrl`，所以本轮不代表惰性加载或无限大文件支持。

run #47 的 JVM 测试、APK、Android 35 Compose E2E 与 main 预览发布全部成功，产物为 [android-preview-v0.1.47.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.47.1)。旧格式迁移与恢复副本、sidecar SHA/字节和重开、损坏回退、staging 失败不改索引、迁移失败提醒和 0 字节兼容已有回归。本轮新增 prepared bundle 持久化、确认前不回填 Base64、坏暂存附件不改索引及 staging 清理测试；Android [run #48](https://github.com/JasperSage/SagerNote/actions/runs/47920381896) 的 JVM、APK、Android 35 Compose E2E 和预览 Release 全通过，产物为 [android-preview-v0.1.48.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.48.1)，APK SHA-256 `f8915d616316a63243e40d96260ec91735bcc3f017a34b0cf663b96e36a90807`。ANDROID-07 仍保持 partial：真实 SAF provider/播放、低空间与进程强杀、sidecar GC/删除、懒加载、自定义元素编辑和真机验收仍待完成。

#### ANDROID-07 后续执行顺序

媒体导入首片已通过 [run #34](progress.md#2026-12-08--android-07-saf-媒体首片通过-ci)，有界 `.sager.bundle` 由 [run #42](https://github.com/JasperSage/SagerNote/actions/runs/47902985220) 验证 JVM、APK 和 Android 35 Compose E2E。继续按以下顺序实现，不能因此把 ANDROID-07 标成完成：

1. `.sager.bundle` 使用有界 ZIP 流式导入：单附件 8 MiB、附件总量 32 MiB、manifest 4 MiB、最多 4096 个附件；每个原件校验 SHA-256 并 fsync 到 app-private cache staging。用户取消即清理暂存，进程重启时清理中断目录。继续审阅加密 ZIP、中央目录元数据策略和低空间行为；这只是逐 entry 流式导入，不代表大于 8/32 MiB 的文件支持。
2. 已实现应用私有 content-addressed sidecar，JSON 元数据记录 `filename`、`mimeType`、`byteSize`、`sha256`，以摘要作安全文件名。每附件上限仍 8 MiB；写入临时文件、校验并同步后原子重命名，再同步并原子切换索引，三个恢复点会通过 SHA 校验。新增文件需保留失败 staging 的测试和旧 inline 迁移回滚。
3. 下一步增加读取侧按需解码/加载，避免启动时全库 hydrate 为 Base64；实现只回收无主引用且不被恢复快照引用的附件，不能让备份轮转提前删除仍可恢复的文件。bundle 确认后会把 staged files 复制到 sidecar store 再原子切换索引，旧索引在复制/校验失败时保留。
4. JVM 已覆盖 inline 迁移、哈希/字节、重开、损坏回退、不可用 staging、迁移提醒、空文件兼容，以及 prepared bundle file-backed 暂存、确认后持久化、坏原件不替换索引和 staging 清理（Android run #48 通过）。接着覆盖目录缺失、低存储、磁盘写入中断、附件删除/恢复点保留；Compose E2E 覆盖 SAF 选取/取消/预览/删除，再做真机 provider 和进程强杀验收。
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

