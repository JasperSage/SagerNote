<h1 align="center">SagerNote</h1>

<p align="center"><strong>Keep ideas, source material, and AI on one traceable canvas.</strong></p>

<p align="center">
  <a href="https://github.com/JasperSage/SagerNote/actions/workflows/android.yml"><img alt="Android CI" src="https://github.com/JasperSage/SagerNote/actions/workflows/android.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/JasperSage/SagerNote/releases"><img alt="Preview" src="https://img.shields.io/badge/Android-preview-436B63"></a>
</p>

<p align="center">
  <a href="https://github.com/JasperSage/SagerNote/archive/refs/heads/main.zip"><strong>Download the Web prototype</strong></a>
  · <a href="#try-it">Try it</a>
  · <a href="../README.md">Development docs</a>
  · <a href="../../README.md" lang="zh-CN">简体中文</a>
</p>

<p align="center">
  <a href="../product/mobile-web.md"><img src="cover.jpg" alt="SagerNote canvas and mobile flow view" width="880"></a>
</p>

SagerNote is an AI-native notebook built around a canvas. Put text, links, images, recordings, and files together as cards. Connect them to show how evidence supports an idea, then give a selected set of cards to ChatGPT, Cursor, or another agent. Review every proposed change before it reaches the original note.

## Why SagerNote

- **Notes can hold more than prose.** Cards carry different kinds of material. Order and links make dependencies visible, and conclusions can point back to their sources.
- **Agents can read structure and make scoped edits.** A selection includes stable IDs, revisions, and relationships. Agents return a compact JSON domain format; SagerNote validates and previews each change before applying it.
- **Your library stays local and portable.** The Web prototype and Android preview need no account. Export a `.sager.json` backup and restore it on another device. Cloud sync is not available yet.

## Try it

### Web prototype

1. [Download the repository ZIP](https://github.com/JasperSage/SagerNote/archive/refs/heads/main.zip) and extract it.
2. Open `prototype/iphone/index.html` in a desktop browser. Sample notes are included; no build or deployment is needed.
3. Open **资料库 → 访谈示例** and tap a card to read it. Choose **编辑** to change Markdown, or add a card to **我的画板**.

To try it on a phone, connect your computer and phone to the same Wi-Fi network and run this from the repository folder:

```sh
python -m http.server 8765 --bind 0.0.0.0 --directory prototype/iphone
```

Then open `http://YOUR-COMPUTER-IP:8765/` on your phone. See the [MCP guide](../../prototype/bridge/README.md) for agent setup.

### Android preview

Android is the active native track. Successful commits pushed to `main` publish a GitHub preview with an APK and SHA-256 checksum: **[Browse Releases](https://github.com/JasperSage/SagerNote/releases)**. Current features include the local library, folders and canvases, flow cards, Markdown reading and editing, long-press selection, system sharing to an agent, JSON edit preview and apply, and full-library backup and restore.

This is a Debug-signed preview, not a Play Store release. Export a `.sager.json` backup before installing another preview. Data does not sync between platforms yet.

## Work with agents

| Connection | Best for |
| --- | --- |
| Selected JSON exchange | Select cards on a canvas, copy the context instructions, then paste the agent's `sagernote.selection-edit@1` response into SagerNote and review it before applying. |
| Local MCP | Run the local bridge on a computer and grant an MCP client access to a chosen library scope. Notes do not go through a SagerNote cloud service. |
| Android share sheet | Long-press a card, choose **交给 Agent**, and share selected context with any Android app. Preview the returned JSON in SagerNote before writing it back. |

```sh
node prototype/bridge/bridge.cjs serve
```

Requires Node.js 24 or later. See the [local MCP guide](../../prototype/bridge/README.md), [Agent skill](../../.agents/skills/sagernote/SKILL.md), and [edit schema](../../packages/contracts/selection-edit.v1.schema.json).

## Development and project layout

Start at the repository root on a new machine or in a new agent session:

```sh
git clone https://github.com/JasperSage/SagerNote.git
cd SagerNote
```

Read [AGENTS.md](../../AGENTS.md), the [handoff](../HANDOFF.md), and the [docs index](../README.md). Follow the [Android execution plan](../mobile-migration/android-implementation.md) and [task graph](../mobile-migration/tasks.json), one verifiable slice at a time. Record commits, checks, failures, and the next step in the [migration progress log](../mobile-migration/progress.md).

| Directory | Contents |
| --- | --- |
| `apps/android` | Native Android app built with Kotlin and Jetpack Compose |
| `apps/web`, `prototype/iphone` | Web prototype and screen behavior |
| `packages/contracts`, `packages/canvas` | Shared JSON schemas, data model, and cross-platform rules |
| `prototype/bridge`, `.agents/skills` | Local MCP bridge and agent usage guidance |
| `docs/product`, `docs/mobile-migration` | Product design, platform plans, tests, and handoff notes |

Android development requires JDK 17 and Android SDK. Run unit tests and assemble the app:

Windows PowerShell:

```powershell
.\apps\android\gradlew.bat -p apps/android testDebugUnitTest assembleDebug
```

macOS / Linux:

```sh
./apps/android/gradlew -p apps/android testDebugUnitTest assembleDebug
```

With an emulator or device connected, run Compose end-to-end tests:

```sh
./apps/android/gradlew -p apps/android connectedDebugAndroidTest
```

Every push to `main` runs Android build, data/storage unit tests, and Android 35 emulator tests. A preview release is created only when they pass. Check shared data contracts with `python packages/contracts/verify.py`. More details are in the [docs index](../README.md).

When reporting a problem, include the device, OS, app version, and reproduction steps. [Open an issue](https://github.com/JasperSage/SagerNote/issues/new)
