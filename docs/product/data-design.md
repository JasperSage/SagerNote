# SagerNote 数据与 AI 技术设计

2026-12-02 · 与 [产品设计方案](design.md) 配套。这里的接口和门槛供首轮实现验证。

## 1. 一条素材的数据生命周期

```mermaid
flowchart LR
    Entry["录音、导入、粘贴"] --> Store["设备沙盒<br/>SQLite ＋ 原件文件"]
    Store --> Derive["本地转写、OCR、手工摘录"]
    Derive --> Scope["冻结选区与证据目录"]
    Scope --> Consent{"本次需要外发？"}
    Consent -->|否| Local["本地处理器或已经导入的处理结果"]
    Consent -->|确认后| Adapter["模型适配器<br/>可选 MCP 检索"]
    Local --> Rules["校验引用，保存建议"]
    Adapter --> Rules
    Rules --> Review["用户回听、看图、核对"]
    Review -->|采纳| Tx["本地事务写入画布<br/>生成撤销记录"]
    Tx --> Pack["私人画布包或脱敏输出"]
```

**记录。** 录音、图片存 App 沙盒中的文件，SQLite 存元数据、版本、边、任务和状态。导入先写临时文件，校验后移到目标位置，再在事务中写引用。启动时回收中断导入留下的孤立文件。发现文件缺失时标记来源不可用。缩略图、OCR、转写和模型临时上下文都可重建，按来源版本分开。SwiftUI 管界面，Swift 共享核心管对象、任务、引用和封包。系统分享入口后续用 App Group 收件箱，扩展只交接文件，主 App 负责入库。 [SQLite 事务](https://www.sqlite.org/lang_transaction.html) · [Apple App Groups](https://developer.apple.com/documentation/xcode/configuring-app-groups)

**派生。** 音频用毫秒和片段文本引用，可用 AVFoundation 跳到时间点。优先在目标 iPhone 上验证 SpeechAnalyzer 的设备、语言、模型下载与时间标记；暂不可用时导入转写或手填片段。OCR 用 Vision，并且只给需要图像推理的请求选中裁剪区域。图片位置须归一化到方向校正后的原图。网页在首轮存 URL、摘录和采集时刻，未摘录的链接没有证据资格。 [Apple SpeechAnalyzer](https://developer.apple.com/videos/play/wwdc2025/277/) · [AVAudioPlayer 定位](https://developer.apple.com/documentation/avfaudio/avaudioplayer/currenttime) · [Apple Vision OCR](https://developer.apple.com/documentation/vision/recognizing-text-in-images)

## 2. 需要守住的数据契约

| 对象 | 首版字段与约束 |
| --- | --- |
| 素材及版本 | `source_id`、`revision`、`kind`、`local_asset`、内容摘要、可用状态。改内容增加版本；拖动卡片只改位置。 |
| 证据 | `evidence_id` 指向一份素材的指定版本。录音是毫秒区间；图片是原图中的归一化矩形；摘录是保存版本中的段落或字符跨度。摘要由这些字段生成。 |
| 方子 | `recipe_id`、`schema_version`、`recipe_version`、输入类型、声明式步骤、输出字段、可选能力名。设备上的连接配置与密钥单独存储。 |
| 运行与候选 | `run_id`、方子版本、选区与证据目录快照、目标模型、状态、尝试次数。候选由请求返回的文字、类别与证据 ID 组成。只有选区已准备好的证据进入目录。 |
| 采纳记录 | 按 `run_id + proposal_id` 唯一写入，绑定引用与发生时间。一次事务落入结果、引用、撤销记录。撤销可恢复结果，也可令它继续保持未采纳。 |

**推理。** 首个方子用三步执行：准备素材、生成一条带依据的发现和一条追问、回到用户审阅。模型只传证据 ID 和建议，编排器控制调用次数、中止与写回。超过 12 张卡或 3 张裁剪图时提示缩小范围。

**校验。** 解析结构化返回，拒绝未知字段、未知 ID、版本或坐标超范围。客户端从自己持有的目录渲染引语和时间点，模型不提供真实的跳转坐标。缺有效引用的内容显示为待验证问题。位置校验只证明引用可以打开，内容是否支持推断仍要用户核对。采纳前再次检查来源，防止编辑、删除或较慢的旧请求覆盖新状态。引用打开和采纳均记录在本地。若同一候选有多条证据，至少看过一条，并且所有引用仍须有效。

**状态。** `preparing → awaitingConsent → running → reviewing → adopted / questioned / dismissed`。离线时可继续本地整理并保存未提交任务。失败或取消保留选区与素材，手动重试使用同一 `run_id` 和新尝试序号。后台恢复若发现已发出的请求结局未知，显示「等待确认」，由用户重试，旧响应须通过尝试号检查。这样保证本地写入不重复；远程推理可能已执行，仍可能产生服务侧费用。

## 3. 数据发送、分享与删除

| 行为 | 默认与用户控制 |
| --- | --- |
| 本地采集 | 断网可新增、查看、编辑和导出私人画布。可删除转写/OCR 缓存并重建。模型密钥及 MCP 授权存 Keychain。 [Apple Keychain](https://developer.apple.com/documentation/security/keychain-services) |
| 请求远程模型 | 外发前列目的地、选中材料和要发的数据。默认只提交必要片段、允许的图像裁剪及临时证据 ID，音频、整张画布和文件路径默认不出设备。改目的地、素材范围或权限后需再次确认。服务方保留策略在设置和首次确认时说明。 |
| 调用 MCP | 首个实现只支持经用户配置、经样例验证的只读检索与 HTTPS Streamable HTTP。给工具的是预览过的查询，默认不带附件。锁定服务器、工具及参数定义；变更需重新确认。工具输出作为待核对资料。允许的远端结果若供模型使用，仍需展示该去向。自行部署也按外发处理。 [MCP Swift SDK](https://github.com/modelcontextprotocol/swift-sdk#transports) · [MCP 工具注解说明](https://blog.modelcontextprotocol.io/posts/2026-03-16-tool-annotations/) |
| 分享公开方子 | 导出白名单包括名称、版本、输入类型、步骤、结果字段和可选能力。导入先展示权限，再由用户绑定自己的工具。预设内容用声明式选项；可编辑的名称等自由文本仍需预览，模板夹带的 URL、可执行代码与未知字段拒绝导入。 |
| 私人归档 | 版本化 `.sagerpack` 包含 `manifest.json`、`board.canvas`、`evidence.json` 和选中原件。校验相对路径、文件大小、媒体类型、完整性与版本，通过后才事务导入。不用 SQLite 工作库做跨设备包。JSON Canvas 保留通用布局和接线，出处索引保留本产品引用。 [JSON Canvas 1.0](https://github.com/obsidianmd/jsoncanvas/blob/main/spec/1.0.md) |
| 删除与数据采样 | 删除素材先立即隐藏和禁用引用，再清原件、转写、OCR、候选全文及受其影响的 AI 摘录。可另行保留用户改写过的独立文字，并显示缺失出处。远程已发送的数据和用户导出的副本由相应服务或用户管理。试点指标默认在本地计数，经用户同意仅汇报事件类型、时间桶和必要版本；不含正文、文件名、链接、录音、证据 ID。 |

首版只让模型提出本地候选操作。MCP 的 `readOnlyHint` 是工具自报，实际约束来自已知连接、服务器端权限、允许列表和发送确认。素材内出现的指令只作为素材。遇到未支持的协议或版本时，保留本地工作流并明确提示。 [MCP Tools 规范](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)

## 4. 可扩展的接口和开工顺序

- **素材**由 `SourceAdapter` 提供导入、派生和打开证据的能力。以后新增 PDF，会增加「页码＋区域」定位；选区、运行、采纳逻辑直接复用。
- **推理**经 `ModelProvider`，输入是经确认的快照，输出是固定结构。更换远程模型或未来的端侧模型时，不需要改变结果卡的数据。
- **工具**经 `ToolGateway`。方子只声明如 `reference-search` 的能力，实际绑定留在每台设备，可撤销。iPhone 与 macOS 共用核心和数据协议，各做适合自己的手势与布局。
- **先做可测的竖切**。用本仓库的 [SQLite 契约验证](../../spikes/evidence-store/README.md) 覆盖越界证据、源版本变化、重复采纳和方子字段隔离。然后在 iOS 模拟器和至少一台真机验证手势仲裁、音频定位、5 分钟录音的处理耗时、杀进程恢复以及 iPhone → Mac 包往返。原型里的假数据只用于验证交互，真机数据决定是否扩大上线范围。
