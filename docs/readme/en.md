<h1 align="center">SagerNote</h1>

<p align="center"><strong>A multimodal canvas notebook for AI agents.</strong></p>

<p align="center">Connect text, images, audio, links, and files as cards. Select relevant context for an agent, review its edits, then save them to your local library.</p>

<p align="center">
  <a href="https://github.com/JasperSage/SagerNote/actions/workflows/android.yml"><img alt="Android CI" src="https://github.com/JasperSage/SagerNote/actions/workflows/android.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/JasperSage/SagerNote/actions/workflows/ios.yml"><img alt="iOS CI" src="https://github.com/JasperSage/SagerNote/actions/workflows/ios.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/JasperSage/SagerNote/actions/workflows/windows.yml"><img alt="Windows desktop CI" src="https://github.com/JasperSage/SagerNote/actions/workflows/windows.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/JasperSage/SagerNote/actions/workflows/macos.yml"><img alt="macOS desktop CI" src="https://github.com/JasperSage/SagerNote/actions/workflows/macos.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/JasperSage/SagerNote/releases"><img alt="Android preview" src="https://img.shields.io/badge/Android-preview-2855A0"></a>
</p>

<p align="center">
  <a href="https://github.com/JasperSage/SagerNote/releases"><strong>Browse previews</strong></a>
  · <a href="https://github.com/JasperSage/SagerNote/archive/refs/heads/main.zip">Download the Web prototype</a>
  · <a href="#try-it">Run it locally</a>
  · <a href="../README.md">Development docs</a>
  · <a href="../../README.md" lang="zh-CN">简体中文</a>
</p>

<p align="center">
  <img src="canvas-preview.png" alt="SagerNote Web prototype: a vertical canvas of connected text, audio, image, and link cards" width="410">
</p>

<p align="center"><sub>Shown: the Web prototype. Android and Windows previews are available. The iOS simulator project still needs CI validation; the initial macOS Tauri target is in place and awaiting its first runner build and MCP check.</sub></p>

## Work with an agent

Select cards to give an agent scoped content and source links. Review each proposed change before applying it to the original card. Connect agents through local MCP or a JSON selection file.

<p align="center">
  <img src="agent-loop.svg" alt="Select cards, give context to an agent, review its edits, then apply or undo" width="100%">
</p>

## Read and edit Markdown

The canvas keeps relationships in view; tap a card to read it. Switch to Markdown editing when you want to change the text, then preview the rendered note. Headings, bold text, lists, tasks, links, and code have quick actions.

<p align="center">
  <img src="editor-preview.png" alt="SagerNote Prism theme showing the Markdown editor and reading preview" width="716">
</p>

## One library, several views

Folders, canvases, cards, and links make up one local library. Read it as key points, an outline, a mind map, a flow, or a PDF overview. Custom elements use JSON Schema; agents can read and write through MCP or JSON.

<p align="center">
  <img src="data-model.svg" alt="How the library, linked canvas cards, overview views, agents, and local backup fit together" width="100%">
</p>

## Try it

### Web prototype

1. [Download the repository ZIP](https://github.com/JasperSage/SagerNote/archive/refs/heads/main.zip) and extract it.
2. Open `prototype/iphone/index.html` in a desktop browser. No build or deployment is needed; sample canvases are included. On a phone, use a local HTTP server over the same Wi-Fi network.
3. Tap a card to read it, choose **编辑** (Edit) to edit Markdown, or create a canvas, add media, connect cards, select context, and preview an agent edit.

See the [Web prototype guide](../../prototype/iphone/README.md) and [Agent connection guide](../../prototype/bridge/README.md) for mobile access and JSON exchange.

### Windows desktop app

Windows uses a native Tauri window and reuses the canvas, library, and local MCP bridge. The app and agent work on the same local SQLite library. Main-branch CI has built and checked the Windows installer; browse the [Windows preview releases](https://github.com/JasperSage/SagerNote/releases?q=windows-preview). See the [Windows development and checks guide](../../apps/windows/README.md).

### Android preview

Android includes the local library, folders and canvases, flow cards, Markdown reading and editing, long-press selection, sharing context to agents, JSON edit preview and apply, and full-library backup and restore. Changes to Android or shared app contracts pushed to `main` publish a GitHub preview with an APK and SHA-256 checksum after CI passes. Documentation-only updates run repository privacy and contract checks without publishing duplicate app builds: **[Browse Releases](https://github.com/JasperSage/SagerNote/releases)**.

This is a Debug-signed preview, not a Play Store release. Export a `.sager.json` backup before installing another preview. Platforms do not sync automatically yet. iOS is awaiting its first simulator CI validation and macOS has no build target; neither has an installable preview. See the [five-platform roadmap and coverage matrix](../platform-migration/README.md).

## Connect an agent

| Method | Use it for |
| --- | --- |
| JSON selection file | Select cards, copy the context instructions, then paste the agent's `sagernote.selection-edit@1` response into SagerNote and review it before applying. |
| Local MCP | Run the local bridge on a computer and let an MCP client read or write within an approved scope. |
| Android share sheet | Share selected cards with any Android agent app, then return the proposed JSON changes to SagerNote for review. |

```sh
node prototype/bridge/bridge.cjs serve
```

Requires Node.js 24 or later. See the [local MCP guide](../../prototype/bridge/README.md), [Agent skill](../../.agents/skills/sagernote/SKILL.md), and [selection edit format](../../packages/contracts/selection-edit.v1.schema.json).

## Continue development

Clone the repository on a new device or in a new agent session:

```sh
git clone https://github.com/JasperSage/SagerNote.git
cd SagerNote
```

Read [AGENTS.md](../../AGENTS.md), the [handoff summary](../HANDOFF.md), and the [docs index](../README.md). Start from the [five-platform roadmap and coverage matrix](../platform-migration/README.md), then open the task and progress files for the platform being changed. Record checks, failures, and the next step in the progress log. For UI work, read the [AI designer brief](../product/AI_DESIGNER_BRIEF.md).

| Directory | Contents |
| --- | --- |
| `apps/desktop`, `apps/windows` | Shared Tauri host, Windows desktop window, and packaging configuration |
| `apps/android` | Native Android app in Kotlin and Jetpack Compose |
| `apps/ios`, `apps/macos` | Initial SwiftUI iOS project with tests; initial macOS Tauri target awaits CI validation |
| `apps/web`, `prototype/iphone` | Web source and directly runnable prototype |
| `packages/contracts`, `packages/canvas` | Shared JSON schemas, data model, and rules |
| `prototype/bridge`, `.agents/skills` | Local MCP bridge and agent guidance |
| `docs/product`, `docs/desktop-migration`, `docs/mobile-migration` | Product design, desktop/mobile plans, checks, and handoff notes |

Android development requires JDK 17 and the Android SDK. On Windows, run unit tests and build the debug app:

```powershell
.\apps\android\gradlew.bat -p apps/android testDebugUnitTest assembleDebug
```

See the [docs index](../README.md) for cross-platform structure and development steps.

When reporting a problem, include your device, OS, app version, and reproduction steps. [Open an issue](https://github.com/JasperSage/SagerNote/issues/new).
