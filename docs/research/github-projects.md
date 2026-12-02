# SagerNote 的 GitHub 参考项目

核对于 2026-12-02。右列是 SagerNote 的设计选择。以各仓库的 README、示例或规范为依据。

| 研究方向 | 项目已有的做法 | 在 SagerNote 里怎么用 |
| --- | --- | --- |
| Apple 画布交互 | iPhone 紧凑工具栏、Mac 检查器，支持 iPad 手写笔。 [ExcalidrawZ](https://github.com/chocoford/ExcalidrawZ) | 手机上把常用操作放在底部，Mac 侧栏用于复盘。 |
| 多媒体画布 | 便签、嵌入网页等内容块可以放在同一张无边界画布。 [AFFiNE](https://github.com/toeverything/AFFiNE) | 图片、录音、链接和文字共享圈选动作。 |
| 选区驱动 Agent | Agent 可读取当前选区，通过定义好的操作创建、编辑对象。 [tldraw Agent](https://github.com/tldraw/tldraw/blob/main/templates/agent/README.md) | 选中的卡作为输入。把带出处的建议卡放回原件旁，由用户逐条核对。 |
| 可重复工作流 | 在 Obsidian Canvas 里用卡片和连线定义可运行的 LLM 步骤。 [Cannoli](https://github.com/DeabLabs/cannoli) | 把常用步骤压缩成一张「方子」卡，手机上换一组素材就能重跑。 |
| 语音转写 | Swift SDK 提供设备端转写，配置支持词级时间戳。 [WhisperKit](https://github.com/argmaxinc/argmax-oss-swift#whisperkit) · [时间戳配置](https://github.com/argmaxinc/argmax-oss-swift/blob/main/Sources/WhisperKit/Core/Configurations.swift) | 点建议卡能回到录音里的相应一句。上真机前评估转写质量和等待时间。 |
| 自定义工具 | Swift 客户端能列出和调用工具，支持 Streamable HTTP。 [MCP Swift SDK](https://github.com/modelcontextprotocol/swift-sdk#transports) | 让指定方子调用用户自己的资料库检索。 |
| 交换与归档 | 节点与边描述画布，文件节点引用原件。 [JSON Canvas 1.0](https://github.com/obsidianmd/jsoncanvas/blob/main/spec/1.0.md) | 用作布局和连线的交换格式，原件及出处索引一起打包。 |
