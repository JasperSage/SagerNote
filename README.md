<h1 align="center">SagerNote</h1>

<p align="center"><strong>面向 AI Agent 的多媒体画板笔记。</strong></p>

<p align="center">把文字、图片、录音、链接和文件连成卡片；圈选相关内容交给 Agent，检查修改后再写回本地资料。</p>

<p align="center">
  <a href="https://github.com/JasperSage/SagerNote/actions/workflows/android.yml"><img alt="Android CI" src="https://github.com/JasperSage/SagerNote/actions/workflows/android.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/JasperSage/SagerNote/actions/workflows/ios.yml"><img alt="iOS CI" src="https://github.com/JasperSage/SagerNote/actions/workflows/ios.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/JasperSage/SagerNote/actions/workflows/windows.yml"><img alt="Windows 桌面 CI" src="https://github.com/JasperSage/SagerNote/actions/workflows/windows.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/JasperSage/SagerNote/actions/workflows/macos.yml"><img alt="macOS 桌面 CI" src="https://github.com/JasperSage/SagerNote/actions/workflows/macos.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/JasperSage/SagerNote/releases"><img alt="Android 预览版" src="https://img.shields.io/badge/Android-预览版-2855A0"></a>
</p>

<p align="center">
  <a href="https://github.com/JasperSage/SagerNote/releases"><strong>查看预览版</strong></a>
  · <a href="https://github.com/JasperSage/SagerNote/archive/refs/heads/main.zip">下载 Web 原型</a>
  · <a href="#开始体验">本地运行指南</a>
  · <a href="#交给-agent-处理">Agent 流程</a>
  · <a href="docs/README.md">开发文档</a>
  · <a href="docs/readme/en.md" lang="en">English</a>
</p>

<p align="center">
  <img src="docs/readme/canvas-preview.png" alt="SagerNote Web 原型：文字、录音、图片和链接组成的纵向画板，卡片之间有来源连线" width="410">
</p>

<p align="center"><sub>上图为 Web 原型实拍；Android 和 Windows 均提供预览版。iOS 模拟器工程仍待 CI 验收；macOS Tauri 初始工程已加入，等待首轮 runner 构建与 MCP 验证。</sub></p>

## 交给 Agent 处理

只分享相关卡片和来源；Agent 返回修改建议，原卡等你确认后再更新。可通过本机 MCP 或 JSON 选区文件连接不同 Agent。

<p align="center">
  <img src="docs/readme/agent-loop.svg" alt="圈选卡片、交给 Agent、预览修改，再应用或撤销" width="100%">
</p>

## 文字可以读，也可以编辑

点击卡片即可阅读；需要改正文时切换到 Markdown 编辑，再预览排版效果。常用格式都有快捷操作。

<p align="center">
  <img src="docs/readme/editor-preview.png" alt="Prism 主题下的 Markdown 编辑器与阅读预览实拍" width="716">
</p>

## 一份资料，多个视角

文件夹、画板、卡片和连线组成同一份本地资料。可从要点、目录、思维导图、流程图或 PDF 速览理解内容；自定义元素按 JSON Schema 描述，Agent 通过 MCP 或 JSON 读写。

<p align="center">
  <img src="docs/readme/data-model.svg" alt="资料库、画板卡片、多种概览视图、Agent 接入与本地备份之间的关系" width="100%">
</p>

## 开始体验

### Web 原型

1. [下载仓库 ZIP](https://github.com/JasperSage/SagerNote/archive/refs/heads/main.zip) 并解压。
2. 在桌面浏览器打开 `prototype/iphone/index.html`，无需构建或部署。示例画板已内置；手机浏览器可在同一 Wi-Fi 下通过本地 HTTP 服务访问。
3. 点卡片阅读，点「编辑」修改 Markdown；也可新建画板、添加多媒体卡片、连线、圈选并预览 Agent 修改。

手机访问方式和 Agent 文件交换教程见 [Web 原型说明](prototype/iphone/README.md) 与 [Agent 接入指南](prototype/bridge/README.md)。

### Windows 桌面版

Windows 使用 Tauri 原生窗口，复用画板、资料库和本机 MCP；Agent 与应用直接读写同一份本地 SQLite 资料。主干 CI 已构建并检查 Windows 安装包，预览版见 [Releases](https://github.com/JasperSage/SagerNote/releases?q=windows-preview)。查看 [Windows 开发与检查指南](apps/windows/README.md)。

### Android 预览版

Android 包含本地资料库、文件夹与画板、流程卡片、Markdown 阅读和编辑、长按选择、系统分享给 Agent、JSON 修改预览与应用、整库备份恢复。成功的 `main` 提交会在测试通过后发布带 APK 与 SHA-256 校验文件的 GitHub 预览版：**[查看 Releases](https://github.com/JasperSage/SagerNote/releases)**。

这是 Debug 签名预览版，不是 Play 商店发行版。安装前请先导出 `.sager.json` 备份；平台间暂不自动同步。iOS 当前仍待模拟器 CI 验收；macOS 初始 target 正等待首轮构建，所以两端都还没有可安装预览版；进度见[五端路线与覆盖矩阵](docs/platform-migration/README.md)。

## 连接 Agent

| 方式 | 使用场景 |
| --- | --- |
| JSON 选区文件 | 圈选卡片，复制上下文指令；将 Agent 返回的 `sagernote.selection-edit@1` JSON 粘贴回来，预览后应用。 |
| 本机 MCP | 在电脑运行本机桥接服务，让支持 MCP 的 Agent 按授权范围读写资料。 |
| Android 分享 | 选中卡片后通过系统分享面板发送给任意 Agent 应用，再把修改结果带回 SagerNote 审阅。 |

```sh
node prototype/bridge/bridge.cjs serve
```

需要 Node.js 24 或更新版本。配置说明见 [本机 MCP 教程](prototype/bridge/README.md)、[Agent 使用 Skill](.agents/skills/sagernote/SKILL.md) 和[选区修改格式](packages/contracts/selection-edit.v1.schema.json)。

## 继续开发

新设备或新 Agent 从仓库根目录开始：

```sh
git clone https://github.com/JasperSage/SagerNote.git
cd SagerNote
```

先读 [AGENTS.md](AGENTS.md)、[接手摘要](docs/HANDOFF.md) 和[文档索引](docs/README.md)。从[五端路线与覆盖矩阵](docs/platform-migration/README.md)选任务，再读对应平台的计划和进度。失败、验证结果和下一步要同步记入进度。界面任务请先读 [AI 设计师工作规范](docs/product/AI_DESIGNER_BRIEF.md)。

| 目录 | 内容 |
| --- | --- |
| `apps/desktop`、`apps/windows` | 共享 Tauri host、Windows 桌面窗口与打包配置 |
| `apps/android` | Kotlin + Jetpack Compose 原生 Android 应用 |
| `apps/ios`、`apps/macos` | iOS SwiftUI 初始工程与测试；macOS Tauri 初始 target（CI 验收中） |
| `apps/web`、`prototype/iphone` | Web 源码与可直接打开的原型 |
| `packages/contracts`、`packages/canvas` | 跨平台 JSON Schema、数据模型与共享规则 |
| `prototype/bridge`、`.agents/skills` | 本机 MCP 桥接服务与 Agent 使用指南 |
| `docs/product`、`docs/desktop-migration`、`docs/mobile-migration` | 产品设计、桌面/移动执行计划、验收与交接记录 |

Android 开发需要 JDK 17 与 Android SDK。Windows 运行单测和打包：

```powershell
.\apps\android\gradlew.bat -p apps/android testDebugUnitTest assembleDebug
```

更完整的跨平台结构、自动化检查和开发步骤见[文档索引](docs/README.md)。

遇到问题，请附上设备、系统、应用版本和复现步骤。[提交 Issue](https://github.com/JasperSage/SagerNote/issues/new)。
