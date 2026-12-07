<h1 align="center">SagerNote</h1>

<p align="center"><strong>把想法、资料和 AI 放在同一张可追溯的画板上。</strong></p>

<p align="center">
  <a href="https://github.com/JasperSage/SagerNote/actions/workflows/android.yml"><img alt="Android CI" src="https://github.com/JasperSage/SagerNote/actions/workflows/android.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/JasperSage/SagerNote/releases"><img alt="预览版" src="https://img.shields.io/badge/Android-预览版-436B63"></a>
</p>

<p align="center">
  <a href="https://github.com/JasperSage/SagerNote/archive/refs/heads/main.zip"><strong>下载 Web 原型</strong></a>
  · <a href="#开始体验">开始体验</a>
  · <a href="docs/README.md">开发文档</a>
  · <a href="docs/readme/en.md" lang="en">English</a>
</p>

<p align="center">
  <a href="docs/product/mobile-web.md"><img src="docs/readme/cover.jpg" alt="SagerNote 画板与手机流程视图" width="880"></a>
</p>

SagerNote 是一款以画板为中心的 AI 原生笔记应用。把文字、链接、图片、录音和文件放到一起，用卡片关系梳理线索，再把选中的上下文交给 ChatGPT、Cursor 或其他 Agent。改动先预览，确认后才写回原笔记。

## 为什么用 SagerNote

- **笔记不只是一篇文章。** 卡片可以保存多种内容，并通过顺序和连线表达依赖；需要时从结论跳回来源。
- **Agent 能读懂结构，也能安全改动。** 选中相关卡片后，SagerNote 会附上稳定 ID、版本和关联。Agent 按简短 JSON 领域格式返回修改，应用前先校验和预览。
- **资料留在本机，格式可以带走。** Web 原型和 Android 预览版都不要求账号。可导出 `.sager.json` 备份，在另一台设备恢复；当前没有云同步。

## 开始体验

### Web 原型

1. [下载仓库 ZIP](https://github.com/JasperSage/SagerNote/archive/refs/heads/main.zip) 并解压。
2. 用桌面浏览器打开 `prototype/iphone/index.html`。样例资料已经内置，无需构建或部署。
3. 打开「资料库 → 访谈示例」，点卡片阅读；点「编辑」修改 Markdown。也可以回到「我的画板」添加自己的卡片。

想在手机浏览器试用，电脑和手机连在同一 Wi-Fi 后，在仓库目录运行：

```sh
python -m http.server 8765 --bind 0.0.0.0 --directory prototype/iphone
```

然后在手机打开 `http://电脑局域网地址:8765/`。Web 文件交换与本机 MCP 的完整教程见 [Agent 接入指南](prototype/bridge/README.md)。

### Android 预览版

Android 是当前原生开发主线。通过 CI 的 `main` 提交会发布带 APK 与 SHA-256 校验文件的 GitHub 预览版：**[查看 Releases](https://github.com/JasperSage/SagerNote/releases)**。当前包含本地资料库、文件夹与画板、流程卡片、Markdown 阅读/编辑、长按选区、系统分享给 Agent、JSON 修改预览与应用、整库备份恢复。

这是用于体验的 Debug 签名包，不是 Play 商店发行版。安装新预览前请先导出 `.sager.json` 备份；各平台数据目前不自动同步。

## 让 Agent 参与

| 接入方式 | 适合场景 |
| --- | --- |
| 选区文件交换 | 在画板选择卡片，生成上下文指令；把 Agent 返回的 `sagernote.selection-edit@1` JSON 粘贴回来，预览并确认。 |
| 本机 MCP | 在电脑运行本机桥接服务，把选定资料范围授权给支持 MCP 的 Agent；无需把资料上传到 SagerNote 云端。 |
| Android 系统分享 | 长按卡片后选择「交给 Agent」，通过 Android 分享面板发送选中内容；返回 JSON 后在应用内预览和写回。 |

```sh
node prototype/bridge/bridge.cjs serve
```

需要 Node.js 24 或更新版本。配置细节见 [本机 MCP 教程](prototype/bridge/README.md)、[Agent 使用 Skill](.agents/skills/sagernote/SKILL.md) 和 [修改数据格式](packages/contracts/selection-edit.v1.schema.json)。

## 开发与项目结构

新设备或新 Agent 从仓库根目录开始：

```sh
git clone https://github.com/JasperSage/SagerNote.git
cd SagerNote
```

先读 [AGENTS.md](AGENTS.md)、[接手摘要](docs/HANDOFF.md) 和 [文档索引](docs/README.md)，再按 [Android 执行计划](docs/mobile-migration/android-implementation.md) 与 [任务清单](docs/mobile-migration/tasks.json) 一次完成一个可验收切片。过程、失败、提交和下一步都记入 [迁移进度](docs/mobile-migration/progress.md)。

| 目录 | 内容 |
| --- | --- |
| `apps/android` | Kotlin + Jetpack Compose 原生 Android 应用 |
| `apps/web`、`prototype/iphone` | 可直接打开的 Web 原型与页面行为 |
| `packages/contracts`、`packages/canvas` | 跨平台 JSON Schema、数据模型与共享规则 |
| `prototype/bridge`、`.agents/skills` | 本机 MCP 桥接服务与 Agent 使用指南 |
| `docs/product`、`docs/mobile-migration` | 产品设计、平台执行计划、测试和交接记录 |

Android 本机开发需要 JDK 17 与 Android SDK。运行单元测试和打包：

Windows PowerShell：

```powershell
.\apps\android\gradlew.bat -p apps/android testDebugUnitTest assembleDebug
```

macOS / Linux：

```sh
./apps/android/gradlew -p apps/android testDebugUnitTest assembleDebug
```

连接模拟器或设备后再运行 Compose E2E：

```sh
./apps/android/gradlew -p apps/android connectedDebugAndroidTest
```

每次 `main` 推送都会运行 Android 构建、数据与存储单测及 API 35 模拟器测试；通过后才创建预览 Release。共享数据契约可用 `python packages/contracts/verify.py` 检查。更多开发步骤见 [文档索引](docs/README.md)。

遇到问题，请附上设备、系统、应用版本和复现步骤。 [提交 Issue](https://github.com/JasperSage/SagerNote/issues/new)
