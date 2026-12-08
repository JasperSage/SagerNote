# SagerNote for Windows

This desktop shell keeps the existing Canvas format, Web interface, local SQLite library, and stdio MCP server. The shared Tauri Rust host and launch page live in `apps/desktop`; this directory owns the Windows window configuration, styles, and NSIS packaging. The app starts the local bridge on `127.0.0.1`; other Agents start the packaged MCP process and access the same `%USERPROFILE%\\.sagernote\\canvas.sqlite` file.

## Development

Requirements: Windows, Rust MSVC, Microsoft C++ Build Tools, WebView2, Python 3, and Node 22 or newer for development. The installer build uses Node 24.23.0 and bundles that runtime, so users do not need to install Node.

Development runs against the isolated `apps/windows/.cache/development.sqlite` database and log. It does not open the personal `%USERPROFILE%\\.sagernote\\canvas.sqlite` library. Packaged builds use the personal library path shared with the existing local bridge and Agent configs.

```powershell
cd apps/windows
npm ci
npm run dev
```

If Windows has several Node versions, run the command from a terminal where the desired Node executable is active. The development launcher passes that exact executable to the Tauri shell.

## Build an installer

```powershell
cd apps/windows
npm ci
npm run build
```

The build requires Node 24.23.0, a Windows C++ toolchain, and NSIS. The NSIS installer is written under `apps/windows/src-tauri/target/release/bundle/nsis/`. A local installer build and isolated install have been verified. [Windows preview releases](https://github.com/JasperSage/SagerNote/releases?q=windows-preview) include the installer and SHA-256 file; successful `main` builds publish the next preview automatically.

## Connect an Agent

Open **资料库 → 设置 → 连接 Agent**, choose the folder or canvas and allowed operations, then copy the generated MCP configuration into the Agent's MCP settings. The installed configuration starts the Node runtime shipped with SagerNote; edits appear in the open window after the library refreshes. Moving the installation folder changes the runtime path, so regenerate the configuration afterward.

The application data remains outside the installation directory at `%USERPROFILE%\\.sagernote\\canvas.sqlite`. Export a `.sager.json` backup before changing preview builds. See [MCP permissions](../../docs/product/agent-protocol.md), [Windows plan](../../docs/desktop-migration/windows-implementation.md), and [third-party notices](THIRD-PARTY-NOTICES.md).

## Checks

```powershell
npm run check
npm run test
npm run test:e2e
npm run test:desktop-layout
npm run test:desktop-storage
npm run build
npm run test:bundle
```

The Chromium and bundled-MCP suites use isolated temporary libraries. The bundle check starts the packaged Node runtime, checks read-only permissions, then creates and edits a card through MCP and reads the result back from the same temporary canvas. `npm run test:desktop-layout` also exercises the local desktop library UI: export `.sager.bundle`, cancel a restore without changing the original library, confirm a restore into a new folder, and verify attachment sidecar bytes. Windows/macOS CI runs this in Chromium against the platform-targeted desktop bridge; native WebView and OS picker behavior still need host-level validation. Development uses `apps/windows/.cache/development.sqlite`; a direct debug build falls back to `%USERPROFILE%\\.sagernote-development\\canvas.sqlite`.
