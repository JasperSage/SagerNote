# SagerNote for Android

Android is the first native delivery track. The app is a Kotlin + Jetpack Compose client for the shared SagerNote Library/Canvas JSON formats. It keeps the library on-device and does not need a SagerNote account. Network access is used only when the user explicitly sends selected cards to a configured model API.

## MVP paths

- Browse folders and canvases in a native, vertical library. Create folders, canvases and cards.
- Read a card in one tap. Edit Markdown separately from its rendered preview, using selection-aware heading, emphasis, list, task, quote, link and code tools.
- Follow the board's dependency order. The list shows incoming and outgoing links; manual moves that break a link are rejected.
- Long-press cards, write an instruction and send only that selection to an OpenAI-compatible Chat Completions API from inside the app.
- Review the returned `sagernote.selection-edit@1` patch, then apply only if every target is in the selection and still has the expected revision.
- Store the API key encrypted with Android Keystore. The key is not part of a `.sager.json` library backup; Android app backup is disabled. Remove the key at any time in API settings.
- Use Android's share sheet to send the same scoped context to ChatGPT, Cursor or another external Agent when you want to use its tools. Pasting the returned patch remains available as a fallback.
- Save locally with an atomic file replacement and up to three recoverable snapshots. Export or restore a complete `.sager.json` library backup, or use `.sager.bundle` to carry media originals with Android's document picker.

This API-key flow calls a model provider's API; it does not sign into ChatGPT or invoke Cursor's Agent/tool workflow. Providers may bill API usage separately from their chat subscriptions. The current adapter accepts a full HTTPS endpoint, model name and API key for OpenAI-compatible Chat Completions services. Android can preview imported images and play supported audio/video in an open card. SAF-selected media is copied on an IO thread in 16 KiB chunks, hashed and size-limited directly into app-private staging, then moved into the content-addressed sidecar before the library index is atomically committed; non-empty files do not take an inline Base64 round trip and no permanent URI permission is retained. `.sager.bundle` imports are streamed from ZIP entries into an app-private temporary staging folder, then checked against the manifest and SHA-256 before the user confirms restore. Confirmation copies verified originals into the private content-addressed sidecar store before atomically replacing the library index; cancel, import failure and process restart clean abandoned staging. At runtime the library keeps sidecar metadata in memory and verifies/opens an original only when its card is opened; images are decoded at a display-friendly size. Bundle export streams and hashes sidecar files. Android currently caps each asset at 8 MiB, bundle attachments at 32 MiB, the manifest at 4 MiB, the complete ZIP stream (including central-directory and trailing bytes) at 38 MiB, and the bundle at 4096 assets. Inline `.sager.json` backups are limited to 8 MiB of media; use `.sager.bundle` for larger media libraries. Sidecar garbage collection, PDF and mind-map projection, arbitrary custom-card editors, cloud sync, native Android MCP hosting, and signed production publishing remain future work in [the Android execution plan](../../docs/mobile-migration/android-implementation.md).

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

`.github/workflows/android.yml` builds pull requests and `main` pushes that change Android code, shared contracts/canvas packages, fixtures, or the Android workflow. It runs JVM contract/storage tests plus Compose tests on an Android 35 emulator and uploads APK and test reports. A successful matching push to `main` also creates a versioned GitHub prerelease with the APK and SHA-256 file. Documentation-only pushes still run repository privacy/contract checks and do not create a new APK release.

The prerelease APK is signed with the runner's temporary Android Debug key. It is suitable for trying the app, not for Play Store distribution. Android may require uninstalling one preview before installing the next; export a `.sager.json` backup first. A protected, long-lived release key must be configured before stable distribution.

## Data and compatibility

- The app stores one library snapshot in its private application files directory. It never uploads it.
- `LibraryDocument` is a lossless JSON boundary for fields it does not understand. Do not convert board/card records to narrower DTOs or drop unknown keys.
- Card `rev`, flow `rev`, and library `rev` are independent. Agent writes must check current IDs and revisions before commit.
- A direct model request contains only selected card data, their type definitions, links within the selection, and the user's instruction. The app does not send the entire library or upload media originals. Requests use HTTPS; credentials remain local and are never written to app logs.
- New fields are additive and need an update to the shared Schema, a synthetic fixture, and migration tests before use.
- A backup restore is previewed and confirmed. The store retains the current valid snapshot before replacement. Corrupt primary data is not copied over a good recovery point.

See [Android task plan](../../docs/mobile-migration/android-implementation.md), [Agent protocol](../../docs/product/agent-protocol.md), [cross-platform architecture](../../docs/architecture.md), [data format](../../docs/product/data-design.md), and [handoff](../../docs/HANDOFF.md).

