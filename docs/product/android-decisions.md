# Android 产品与技术决策记录

记录原生实现中发现但不适合由单个开发任务自行决定的行为问题。新增条目时写明观察、影响范围、可复现路径、暂用处理和待决问题；确认后再更新产品设计与任务。

## 待评审

目前没有因开发而新增的待定产品决策。云端同步和原生 MCP 服务仍需定义权限、Secret 存储、撤销、传输方式和跨设备行为，再实现接入。

## 已确定

- **Android 编译 SDK 与运行目标分开升级**：首轮 Actions 在 `checkDebugAarMetadata` 失败，Compose BOM `2026.12.00` 下的 AndroidX 组件要求 compile SDK 至少为 API 37.1。现在使用 Android 17 API 37.2 编译 SDK，`targetSdk` 保持 36，待 Android 17 行为变化专项走查和真机验证后再调整。CI 安装 `platforms;android-37.2` 与 Build Tools `37.0.0`，E2E 继续运行在 API 35 模拟器。官方版本配置见 [Android 17 SDK 安装说明](https://developer.android.com/about/versions/17/setup-sdk) 与 [compile SDK 小版本配置](https://developer.android.com/build#compileSdk)。
- **Android Agent 主流程使用应用内模型 API**：系统剪贴板往返不应成为使用 Agent 的必经步骤。用户配置 OpenAI 兼容的 HTTPS Chat Completions 地址、模型名和 API Key 后，选区与任务由应用直发，统一使用 `sagernote.selection-edit@1`，经范围和 rev 校验、预览、确认后写回。外部 Agent 分享保留为备用路径。API Key 由 Android Keystore 的 AES-GCM 密钥加密，只保存在本机偏好，不写入资料库备份；Android 系统应用备份关闭。模型 API 接入不等于 ChatGPT 登录或 Cursor Agent 工具调用，API 用量按服务商规则计费。Android 原生 MCP 与同步另外设计。
- **媒体完整性校验按需执行**：全库启动/每次保存时逐字节哈希会随附件数和总媒体量线性增加，而且妨碍大资料库快速打开；因此 sidecar 日常仅校验元数据、普通文件类型和长度，在用户打开媒体卡片或导出 `.sager.bundle` 时才校验 SHA-256。相同长度但内容损坏的附件不会在启动时自动回退；打开时会提示从外部完整备份恢复。三个索引恢复快照共用 content-addressed 原件，不是附件副本；未来 GC 需保护它们引用的原件。
