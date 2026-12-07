# SagerNote for Android

Android is the first native delivery track. The app is a Kotlin + Jetpack Compose client for the shared SagerNote Library/Canvas JSON formats. It keeps user data on-device and does not need an account or network permission.

## MVP paths

- Browse folders and canvases in a native, vertical library. Create folders, canvases and cards.
- Read a card in one tap. Edit Markdown separately from its rendered preview.
- Follow the board's dependency order. The list shows incoming and outgoing links; manual moves that break a link are rejected.
- Long-press cards to select context. Share their IDs, revisions, Markdown and links to ChatGPT, Cursor or another Agent with Android's system share sheet.
- Paste an Agent `sagernote.selection-edit@1` response, preview it, then apply only if every selected card still has the expected revision.
- Save locally with an atomic file replacement and up to three recoverable snapshots. Export or restore a complete `.sager.json` library backup with Android's document picker.

The Android preview currently renders text and common media metadata. In-app photo/audio/video playback, a native MCP/API-key host, PDF and mind-map projection, arbitrary custom-card renderers, cloud sync, and signed production publishing are next tasks in [the Android execution plan](../../docs/mobile-migration/android-implementation.md). The web MCP bridge remains the available MCP server today.

## Build and run

Requirements: JDK 17, Android SDK 37.2, an Android device or emulator, and the Gradle Wrapper committed in this folder.

From the repository root on Windows:

```powershell
.\apps\android\gradlew.bat -p apps/android testDebugUnitTest assembleDebug
```

On macOS or Linux:

```sh
cd apps/android
./gradlew testDebugUnitTest assembleDebug
```

The installable file is `apps/android/app/build/outputs/apk/debug/app-debug.apk`. With a running emulator or connected device, run `connectedDebugAndroidTest` as well. Tests use synthetic data from `examples/sagernote-library.v1.json`.

## GitHub build and preview release

`.github/workflows/android.yml` builds on pull requests and every push to `main`, runs JVM contract/storage tests plus Compose tests on an Android 35 emulator, and uploads APK and test reports. A successful push to `main` also creates a versioned GitHub prerelease with the APK and SHA-256 file.

The prerelease APK is signed with the runner's temporary Android Debug key. It is suitable for trying the app, not for Play Store distribution. Android may require uninstalling one preview before installing the next; export a `.sager.json` backup first. A protected, long-lived release key must be configured before stable distribution.

## Data and compatibility

- The app stores one library snapshot in its private application files directory. It never uploads it.
- `LibraryDocument` is a lossless JSON boundary for fields it does not understand. Do not convert board/card records to narrower DTOs or drop unknown keys.
- Card `rev`, flow `rev`, and library `rev` are independent. Agent writes must check current IDs and revisions before commit.
- New fields are additive and need an update to the shared Schema, a synthetic fixture, and migration tests before use.
- A backup restore is previewed and confirmed. The store retains the current valid snapshot before replacement. Corrupt primary data is not copied over a good recovery point.

See [Android task plan](../../docs/mobile-migration/android-implementation.md), [cross-platform architecture](../../docs/architecture.md), [data format](../../docs/product/data-design.md), and [handoff](../../docs/HANDOFF.md).
