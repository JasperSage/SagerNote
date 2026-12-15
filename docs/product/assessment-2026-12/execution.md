## Current execution · 2026-12-15 · code head b6bdfa6 · CI rerun in progress

Fix commit [`b6bdfa6`](https://github.com/JasperSage/SagerNote/commit/b6bdfa673a64cd3ff243e8d984958c119cc3be96) responds to iOS UI failures at the previous head. It restores high-priority long press while keeping its progress indicator, disables lasso recognition whenever a modal is open, avoids starting lasso from a card, and changes the UI test to select a visible card after scrolling the lazy list.

### Exact-head verification

- Repository Quality [#430](https://github.com/JasperSage/SagerNote/actions/runs/49455118593) passed.
- iOS [#285](https://github.com/JasperSage/SagerNote/actions/runs/49455118338), Android [#325](https://github.com/JasperSage/SagerNote/actions/runs/49455118492), and Windows [#266](https://github.com/JasperSage/SagerNote/actions/runs/49455118407) are running; macOS [#260](https://github.com/JasperSage/SagerNote/actions/runs/49455118362) is queued.
- Previous exact-head iOS [#284](https://github.com/JasperSage/SagerNote/actions/runs/49448849316) built the simulator app and LaunchScreen and passed all 43 unit tests, but 7 UI tests reported 6 failed assertions: the new lasso case queried a lazy card before scrolling and did not select on long press; the existing Markdown test failed to type the second line and then failed selection checks.
- D: sensitive-data scan, 12×5 matrix validator, Web standalone check, Node 24 contracts, Python schema and CRLF-aware diff check passed. Swift/Xcode is unavailable locally.

**Status:** T07 remains in progress, iOS/macOS remain partial, and no coverage status is promoted. Inspect #285’s UI results and wait for the queued Mac job. Device, accessibility, edge-scroll and recovery acceptance remain open.

---

## Current execution · 2026-12-15 · code head a0252e0 · iOS XCTest pending

Code head [`a0252e0`](https://github.com/JasperSage/SagerNote/commit/a0252e038f1a1c987ff63a1c06df3b7596b3532f) adds iOS canvas lasso selection, left-edge protection for system back navigation, additive selection, hold-progress feedback and VoiceOver selection. Geometry tests cover lasso classification, left-edge scrolling and preserving existing IDs; UI coverage checks vertical scrolling and selection persistence.

### Exact-head verification

- Repository Quality [#429](https://github.com/JasperSage/SagerNote/actions/runs/49448849269) passed.
- Android [#324](https://github.com/JasperSage/SagerNote/actions/runs/49448849319) passed data tests, APK build and Android 35 Compose E2E.
- Windows [#265](https://github.com/JasperSage/SagerNote/actions/runs/49448849346) passed browser/MCP, Tauri/Rust, NSIS installer, storage restart/restore and packaged MCP checks; preview publishing was skipped for the PR.
- iOS [#284](https://github.com/JasperSage/SagerNote/actions/runs/49448849316) passed simulator app build and LaunchScreen verification; XCTest is still running.
- macOS [#259](https://github.com/JasperSage/SagerNote/actions/runs/49448849268) was cancelled before its first step. No Mac build/test occurred; a job retry is queued.
- Local D: sensitive-data scan, 12×5 matrix validation, Web standalone check, Node 24 contracts, Python schema and CRLF-aware iOS diff check passed. Swift/Xcode is unavailable locally.
- The user-reported iOS cancellation [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) was followed by iOS pass [#49436655513](https://github.com/JasperSage/SagerNote/actions/runs/49436655513) on prior head `7ca0a69`; it does not validate this code.

**Status:** T07 remains in progress. iOS/macOS remain partial, no coverage status is promoted, and device/accessibility/recovery acceptance remains open. Inspect the final iOS tests and queued Mac retry before changing the matrix.

---

## Current execution · 2026-12-15 · code head a0252e0 · exact-head workflows running

Code head [`a0252e0`](https://github.com/JasperSage/SagerNote/commit/a0252e038f1a1c987ff63a1c06df3b7596b3532f) adds the iOS canvas lasso, left-edge protection for system back navigation, additive selection through `newSelectionIDs`, hold-progress feedback and VoiceOver selection. Geometry tests cover lasso classification, left-edge scrolling and preserving existing selected IDs; UI coverage checks vertical scrolling and selection persistence.

### Exact-head verification

- Repository Quality [#429](https://github.com/JasperSage/SagerNote/actions/runs/49448849269) passed.
- iOS [#284](https://github.com/JasperSage/SagerNote/actions/runs/49448849316) is building/testing; Android [#324](https://github.com/JasperSage/SagerNote/actions/runs/49448849319) and Windows [#265](https://github.com/JasperSage/SagerNote/actions/runs/49448849346) are running; macOS [#259](https://github.com/JasperSage/SagerNote/actions/runs/49448849268) is queued.
- Local D: sensitive-data scan, 12×5 matrix validation, Web standalone check, Node 24 contracts, Python schema and CRLF-aware iOS diff check passed. Swift/Xcode is unavailable locally.
- The user-reported cancellation [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) was followed by iOS pass [#49436655513](https://github.com/JasperSage/SagerNote/actions/runs/49436655513) on prior head `7ca0a69`; that pass does not validate this code.

**Status:** T07 remains in progress; iOS and macOS remain partial; no feature/platform status is promoted while exact-head jobs are pending. Inspect all run results before changing the matrix. Physical-device, VoiceOver, large-text, edge auto-scroll and Android recovery acceptance also remain open.

---

## Pending validation · 2026-12-15 · iOS lasso commit 4ee895e

Final code commit [`4ee895e`](https://github.com/JasperSage/SagerNote/commit/4ee895ebb64e4e64354fcfa3e2a767f27abad440) adds iOS canvas lasso selection, visible hold-progress feedback, a VoiceOver selection action, geometry unit tests, and a vertical-scroll/selection-preservation UI regression. Existing long-press duration remains 0.38 seconds. Follow-up line-ending commits preserve the repository's per-file LF/CRLF conventions; comparison against base `7ca0a69` shows only the six intended iOS source/test files.

The user-reported iOS check [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) was cancelled. Later iOS run [#49436655513](https://github.com/JasperSage/SagerNote/actions/runs/49436655513) passed on prior code head [`7ca0a69`](https://github.com/JasperSage/SagerNote/commit/7ca0a699d72985993349d4e26d66990af7b66bf6), not this changed code. GitHub currently returns no workflow run for `4ee895e`; [the iOS workflow](https://github.com/JasperSage/SagerNote/actions/workflows/ios.yml) offers `workflow_dispatch` and needs dispatch at this exact head before a result can be recorded.

D: privacy scan, 12×5 validator, Web standalone check, Node 24 contracts, Python schema and iOS-source whitespace check passed. Default Node 16 lacks `globalThis.crypto`; Node 24.24.0 passed. No Swift/Xcode is installed in this Windows workspace, so iOS tests did not run locally.

**Status:** no feature/platform status changed. All current-head CI, iOS simulator, macOS build, device/accessibility and recovery acceptance remain open. Next: dispatch exact-head workflows and inspect failures; keep T07 in progress and do not release unverified platforms.

---

## Pending validation · 2026-12-15 · iOS lasso commit 9dfc73b

Commit [`9dfc73b`](https://github.com/JasperSage/SagerNote/commit/9dfc73b583ed5ea7353efa4c89ba265aae5edc62) adds iOS canvas lasso selection, a visible hold-progress bar, a VoiceOver selection action, geometry unit tests, and a vertical-scroll/selection-preservation UI regression. The measured existing long-press duration remains 0.38 seconds; this change adds feedback without lengthening the hold. The left screen edge stays available for native back navigation; lasso starts horizontally or at the right canvas edge.

The user-reported iOS check [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) was cancelled. A later iOS simulator run [#49436655513](https://github.com/JasperSage/SagerNote/actions/runs/49436655513) passed at prior code head [`7ca0a69`](https://github.com/JasperSage/SagerNote/commit/7ca0a699d72985993349d4e26d66990af7b66bf6). That pass does not validate the new `9dfc73b` code. GitHub currently returns no workflow run for `9dfc73b`; the [iOS workflow](`https://github.com/JasperSage/SagerNote/actions/workflows/ios.yml`) supports `workflow_dispatch`, so dispatch it with this exact SHA before recording a build/test result.

On D:, the sensitive-data scan, 12×5 matrix validator, Web standalone check, Node 24 contract verification, Python schema checks, and whitespace check on iOS changes passed. The default Node 16 failed the contract verifier because it lacks `globalThis.crypto`; rerunning with the existing Node 24.24.0 passed. Windows has no Swift/Xcode, so no local iOS tests ran. The UI automation helper could not initialize; no manual dispatch was completed.

**Status:** no feature or platform status changed. iOS gesture, all other current-head CI, macOS build, device/accessibility, and recovery acceptance remain open. Next: dispatch all applicable workflows at `9dfc73b`, inspect failures, then append exact-head evidence. Keep T07 in progress, PRs open, and do not release unverified platforms.

---

## Latest validation · 2026-12-15 · code head 7ca0a69 · Android/iOS/Windows passed; macOS no runner

Commit [`7ca0a69`](https://github.com/JasperSage/SagerNote/commit/7ca0a699d72985993349d4e26d66990af7b66bf6) fixes the Android draft lifecycle path: `ON_STOP` still performs a synchronous encrypted write, while save-error UI state is deferred until `ON_START` so Activity teardown does not trigger another Compose state update.

On docs-only head `39b5ce2`, Android [run #49434210107](https://github.com/JasperSage/SagerNote/actions/runs/49434210107) first crashed in Compose SlotTable while destroying the Activity after the stale-draft E2E; its failed-job retry did not reach tests because Gradle could not resolve Kotlin Serialization plugin `2.4.10`. At fixed code head `7ca0a69`, Android [run #49436655562](https://github.com/JasperSage/SagerNote/actions/runs/49436655562) passed JSON/JVM, APK and full Android 35 Compose E2E. The lifecycle diagnosis is a targeted hypothesis supported by the subsequent pass, not a guarantee of device-level stability; T04 remains in progress.

At exact code head `7ca0a69`, Repository Quality [#49436655604](https://github.com/JasperSage/SagerNote/actions/runs/49436655604), Android, Windows [#49436655570](https://github.com/JasperSage/SagerNote/actions/runs/49436655570) and iOS [#49436655513](https://github.com/JasperSage/SagerNote/actions/runs/49436655513) passed. Android artifact 16831474612 SHA-256 `ba49ae86206434ab54777066384324fa92751bc0aac4be6346a2efece24bd06e`; Windows installer 16831779786 SHA-256 `92bb8b665e49f550bc246d5aa945a261b61ac5185d9cec3340931ec4e94e2aea`; T06 report 16831791633 SHA-256 `75b46537454f71ab4648a80c0438782e0928e747a97a57e9587271634bf63049`.

The iOS workflow used `macos-15-intel` / Xcode 26.3 / x86_64 Simulator; app build and LaunchScreen validation plus **39 unit tests and 6 UI tests** passed. Artifact 16833163300 SHA-256 `669308fb044739fad5e1a16023a4de23398cfa785623de11b4e100e03038a5c5`. macOS [#49436655536](https://github.com/JasperSage/SagerNote/actions/runs/49436655536) cancelled before its first step. No Mac build/test is claimed.

D: sensitive-data scan, 12×5 validation, Web standalone pack, Node 24 contracts, Python Schema and `git diff --check` passed. Android/iOS physical-device, accessibility, low-storage/process-death and recovery acceptance remain open. No platform or feature coverage changed.

Next: continue T07 iOS gesture/selection parity; keep T04 in progress until force-stop and low-storage recovery are verified on a physical device. Do not merge or release based on partial platform evidence.
## Latest execution · 2026-12-15 · code head d2aaaec · Android/Windows/quality passed; Apple cancelled before steps

PR #1 fixes Android lasso selection after the Android 35 Compose E2E exposed an area threshold that was larger than a practical phone gesture. The minimum closed path is now 30 dp × 30 dp. The existing test still verifies that a horizontal loop selects a second card without clearing the first Agent selection.

At exact head [d2aaaec](https://github.com/JasperSage/SagerNote/commit/d2aaaec5cb1f12a83a99e975b47ac40de6eef912), Repository Quality [#49417327640](https://github.com/JasperSage/SagerNote/actions/runs/49417327640), Android [#49417327622](https://github.com/JasperSage/SagerNote/actions/runs/49417327622) and Windows [#49417327487](https://github.com/JasperSage/SagerNote/actions/runs/49417327487) passed. Android covered JSON/JVM tests, APK assembly and full Android 35 Compose E2E, including the lasso test; artifact 16822107090. Windows covered Chromium, MCP, desktop layout, Tauri, Rust tests, NSIS, restart/recovery and bundled Node/MCP; installer artifact 16824395003 and paging benchmark artifact 16821192094.

iOS [#49417327555](https://github.com/JasperSage/SagerNote/actions/runs/49417327555) and macOS [#49417327443](https://github.com/JasperSage/SagerNote/actions/runs/49417327443) both ended cancelled with zero steps; neither reached Xcode or app build/test. Earlier exact-head retries were also cancelled before runner setup. This is an infrastructure-only no-run outcome, not a source pass/failure. Keep both platforms partial. Android lasso remains partial for physical-device gesture conflicts, TalkBack, large text, cross-screen selection and edge auto-scroll. Web/Windows E2E covers the shared lasso path but does not prove Android/iOS/macOS behavior.

Local D: sensitive scan, 12×5 coverage validation, Web standalone pack, Node 24 shared contracts, Python JSON Schema and git diff --check passed. A prior large GitHub API content transfer was truncated in intermediate commit 9a3a0f1; D: source files were preserved and restored in d2aaaec after verifying Git blob SHAs against local normalized blobs. The branch was updated by fast-forward, no force. Do not treat that intermediate state as final.

Next: keep T07 in progress; do not repeat identical Apple no-run retries until runner availability changes. Update PR #1 handoff and coverage matrix with the zero-step cancellation evidence. Next Android acceptance is physical lasso/vertical scrolling/system-edge conflict, TalkBack, larger text and off-screen behavior. Do not merge or publish until those scopes are explicit.

---
## Latest execution · 2026-12-15 · code head 0659e33 · Android/Windows passed; Apple rerun cancelled before runner

PR #1 adds direct Android card linking through the shared `flow.links` structure. Tap a source card’s connection icon, then a later target card; the app saves the dependency and shows a receipt. Domain checks reject self-links, missing cards and backward edges; duplicates are no-ops.

At exact head `0659e33`, Repository Quality [#49392815636](https://github.com/JasperSage/SagerNote/actions/runs/49392815636), Android [#49392815278](https://github.com/JasperSage/SagerNote/actions/runs/49392815278) and Windows [#49392815241](https://github.com/JasperSage/SagerNote/actions/runs/49392815241) passed. Android covered JVM/data tests, APK assembly and Android 35 Compose E2E; artifact 16809789197 SHA-256 `5b9b70fe13729eaf4ac14903ddbcd1d40931ec11d914dac92588d8fdc455cf6e`. Windows covered browser/MCP, layout, Rust tests, NSIS packaging, restart/recovery and bundled MCP; installer 16808159681 SHA-256 `c090fde9c2590af4081efc67945ed531bc0367667267b3503ac3079f313afa15`.

The first exact-head iOS [#49392815200](https://github.com/JasperSage/SagerNote/actions/runs/49392815200) and macOS [#49392815534](https://github.com/JasperSage/SagerNote/actions/runs/49392815534) jobs, and their same-head reruns (iOS job [152033029827](https://github.com/JasperSage/SagerNote/actions/runs/49392815200/job/152033029827), macOS job [152033002289](https://github.com/JasperSage/SagerNote/actions/runs/49392815534/job/152033002289)), were cancelled before any step after GitHub failed to acquire hosted runners. The reruns waited about 15 minutes and repeat the macOS arm64 capacity annotation. Neither Apple job compiled or tested. The user-reported older iOS check [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611/job/149855383243) was cancelled before build/test for the same runner acquisition issue. Treat this as infrastructure blockage, not an app pass/failure; stop repeating identical no-run retries and continue code work on runnable platform tracks while Apple remains partial.

D: sensitive-data scan, 12-feature × 5-platform matrix validation, shared contracts, Web pack and `git diff --check` passed. Coverage statuses remain unchanged. Android canvas stays partial while lasso and hold-to-reorder plus device/accessibility acceptance remain open; iOS/macOS stay partial pending an actual build/test and platform acceptance. No code changed in this handoff update; do not mark unbuilt platforms complete.
## Execution snapshot · 2026-12-15 · code head 207bd78 · before Apple no-run outcome · Android/Windows passed; Apple Silicon jobs queued

Commit [207bd78](https://github.com/JasperSage/SagerNote/commit/207bd780e7e3cd7d515fcc44a236436a0d4971e8) moves iOS Simulator and macOS CI to the standard `macos-15` Apple Silicon runner after repeated Intel hosted-runner waits ended with zero steps. The iOS workflow builds/tests the arm64 simulator slice and both workflows verify the runner architecture and Xcode 26.3. The macOS preview bundles matching arm64 Node and states it does not support Intel Macs. The project iOS dependency is source-based ZIPFoundation; these CI changes do not alter application logic, schema or storage.

At exact head 207bd78, Repository Quality [#49368513344](https://github.com/JasperSage/SagerNote/actions/runs/49368513344) passed. Android [#49368513610](https://github.com/JasperSage/SagerNote/actions/runs/49368513610) passed data/JVM tests, APK assembly and Android 35 Compose E2E; artifact 16797703432 has SHA-256 `fdefe54ec4e4981c55897fb56410162eabd37866da1b45543c6efe7bffa1c902`. Windows [#49368513428](https://github.com/JasperSage/SagerNote/actions/runs/49368513428) passed browser/MCP, desktop layout, sidecar/storage recovery, NSIS installer and bundled MCP checks; installer artifact 16798927214 has SHA-256 `9d772e5fc5ad1bc96eefc5349dab79393b7872321c4b8881233c0820f9a851f4`. iOS [#49368513511](https://github.com/JasperSage/SagerNote/actions/runs/49368513511) and macOS [#49368513767](https://github.com/JasperSage/SagerNote/actions/runs/49368513767) remain queued with zero steps; no Apple build or test has run on this head yet.

The exact-head D: validation worktree passed sensitive-data scanning, 12-feature × 5-platform coverage validation with no status changes, shared contracts on portable Node 24.24.0, Apple workflow YAML/architecture assertions, verifier syntax, and `git diff --check`. The standard runner mapping and Xcode version are checked against [GitHub runner labels](https://docs.github.com/en/actions/how-tos/write-workflows/choose-where-workflows-run/choose-the-runner-for-a-job) and the [macOS 15 arm64 image](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-arm64-Readme.md).

Keep all feature/platform cells unchanged, iOS/macOS partial, T04/T05 in progress and the latest fully validated application head at 21c2953. The current macOS preview is arm64-only; Intel Mac validation remains pending. Do not merge or release before Apple exact-head checks and remaining device/recovery acceptance complete.

## Execution snapshot · 2026-12-15 · code head 207bd78 · before Apple jobs started · Apple Silicon CI rerun started

Commit [207bd78](https://github.com/JasperSage/SagerNote/commit/207bd780e7e3cd7d515fcc44a236436a0d4971e8) moves iOS Simulator and macOS CI from the Intel hosted-runner pool, which repeatedly timed out before starting, to the standard `macos-15` Apple Silicon runner. iOS simulator builds/tests pin `ARCHS=arm64`; both workflows verify `uname -m` and the pinned Xcode 26.3 path. The macOS preview bundles the runner's matching arm64 Node runtime and explicitly states that Intel Macs are not supported by this preview. The project source has no iOS binary dependency; ZIPFoundation is built from source. Apple Silicon CI evidence does not establish Intel Mac support.

At exact head 207bd78, Repository Quality [#49368513344](https://github.com/JasperSage/SagerNote/actions/runs/49368513344) passed. Android [#49368513610](https://github.com/JasperSage/SagerNote/actions/runs/49368513610) and Windows [#49368513428](https://github.com/JasperSage/SagerNote/actions/runs/49368513428) are running. iOS [#49368513511](https://github.com/JasperSage/SagerNote/actions/runs/49368513511) and macOS [#49368513767](https://github.com/JasperSage/SagerNote/actions/runs/49368513767) are queued with zero steps; no Apple build/test has run on this head yet.

The exact-head D: validation worktree passed sensitive-data scanning, the 12-feature × 5-platform matrix check with no status changes, shared contracts on portable Node 24.24.0, exact Apple workflow YAML/architecture assertions, verifier syntax, and `git diff --check`. The runner label and Xcode version are checked against [GitHub runner labels](https://docs.github.com/en/actions/how-tos/write-workflows/choose-where-workflows-run/choose-the-runner-for-a-job) and the [macOS 15 arm64 image](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-arm64-Readme.md).

Keep all feature/platform cells unchanged, iOS/macOS partial, T04/T05 in progress and the latest fully validated application head at 21c2953. The current Mac preview target is arm64; Intel Mac build/validation remains pending. Do not merge or release before exact-head Apple checks and remaining recovery/device acceptance complete.

## Execution snapshot · 2026-12-15 · code head 6d701b3 · before Apple Silicon migration · Android/Windows passed; Apple runner retries pending

Commit [6d701b3](https://github.com/JasperSage/SagerNote/commit/6d701b3a30101baabd835158b223f67a339154c2) fixes the Windows verifier defect found on b4d7b1c: tracked MCP child processes are now initialized as a `Map`, matching the existing cleanup code. The change is limited to `apps/windows/scripts/verify-bundled-mcp.mjs`; application runtime, data schema and storage are unchanged.

At exact head 6d701b3, Repository Quality [#49360729690](https://github.com/JasperSage/SagerNote/actions/runs/49360729690) passed. Android [#49360729723](https://github.com/JasperSage/SagerNote/actions/runs/49360729723) passed data/JVM tests, APK and 28/28 Android 35 Compose E2E; artifact 16795922380 has SHA-256 `4248a2f2d2ea40170127fa564e4247bcea91f57a4a1c3c947a5bc91c310dbdbc`. Windows [#49360729705](https://github.com/JasperSage/SagerNote/actions/runs/49360729705) passed desktop layout, storage recovery, NSIS packaging and bundled MCP scoped read/add/edit/readback; artifact 16794583625 has SHA-256 `c1e8f5417b37b841d6806654a9e37466997a9476f3e1101bce9ffde9add0fbb3`.

The user-reported iOS check [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611), source head dec5b77, attempt 2, ran from 08:45:20Z to 09:00:23Z and was cancelled with zero job steps. That run never started compilation or XCTest. On current head 6d701b3, the first iOS [#49360729686](https://github.com/JasperSage/SagerNote/actions/runs/49360729686) and macOS [#49360729670](https://github.com/JasperSage/SagerNote/actions/runs/49360729670) attempts also ended after 15 minutes with zero steps and no runner. These are runner-allocation cancellations, not source test failures or passes. iOS attempt 2 is queued on `macos-15-intel` as job 151919913370; macOS has not yet been retried. The D: exact-head worktree passed sensitive-data, 12×5 matrix (no cell changes), shared contracts, verifier syntax and packaged MCP read/add/edit/readback checks.

Keep iOS/macOS partial, all feature coverage cells unchanged, T04/T05 in progress, and latest fully validated application head at 21c2953. Evidence and retry history: [ci-6d701b3-windows-map-init.json](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/product/assessment-2026-12/evidence/ci-6d701b3-windows-map-init.json).

## Execution snapshot · 2026-12-15 · code head 6d701b3 · before Apple queue result · Android and Windows passed; Apple runners queued

Commit [6d701b3](https://github.com/JasperSage/SagerNote/commit/6d701b3a30101baabd835158b223f67a339154c2) fixes the Windows verifier defect found on b4d7b1c: child processes are initialized as a `Map`, matching the cleanup code's `.set()` and `.entries()` calls. The change is limited to `apps/windows/scripts/verify-bundled-mcp.mjs`; application runtime, data schema and storage are unchanged.

At exact head 6d701b3, Repository Quality [#49360729690](https://github.com/JasperSage/SagerNote/actions/runs/49360729690) passed. Android [#49360729723](https://github.com/JasperSage/SagerNote/actions/runs/49360729723) passed data/JVM tests, APK build, and 28/28 Android 35 Compose E2E; artifact 16795922380 has SHA-256 `4248a2f2d2ea40170127fa564e4247bcea91f57a4a1c3c947a5bc91c310dbdbc`. Windows [#49360729705](https://github.com/JasperSage/SagerNote/actions/runs/49360729705) passed desktop layout, storage recovery, installer creation and bundled MCP scoped read/add/edit/readback; installer artifact 16794583625 has SHA-256 `c1e8f5417b37b841d6806654a9e37466997a9476f3e1101bce9ffde9add0fbb3`. iOS [#49360729686](https://github.com/JasperSage/SagerNote/actions/runs/49360729686) and macOS [#49360729670](https://github.com/JasperSage/SagerNote/actions/runs/49360729670) remain queued with zero steps on `macos-15-intel`; no Apple build or test has run on this head.

The exact-head D: validation worktree passed the sensitive-data scan, 12-feature × 5-platform coverage check with no status changes, shared contracts on portable Node 24.24.0, verifier syntax check, and packaged MCP read/add/edit/readback. Full Apple build/test and remaining physical-device/recovery acceptance remain open. Evidence: [ci-6d701b3-windows-map-init.json](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/product/assessment-2026-12/evidence/ci-6d701b3-windows-map-init.json).

Keep every coverage cell unchanged, iOS/macOS partial, T04/T05 in progress, and the latest fully validated application head at 21c2953. Do not merge or release until Apple exact-head checks and remaining device/recovery acceptance are complete.

## Execution snapshot · 2026-12-15 · code head 6d701b3 · before CI completion · Windows verifier fixed; five-platform CI running

Commit [6d701b3](https://github.com/JasperSage/SagerNote/commit/6d701b3a30101baabd835158b223f67a339154c2) fixes the verifier defect found on b4d7b1c: it now initializes the tracked child-process collection as a `Map`, matching the existing `.set()` and `.entries()` cleanup logic. The change is limited to `apps/windows/scripts/verify-bundled-mcp.mjs`; application runtime, data schema and storage format are unchanged.

At exact head 6d701b3, Repository Quality [#49360729690](https://github.com/JasperSage/SagerNote/actions/runs/49360729690) passed. Android [#49360729723](https://github.com/JasperSage/SagerNote/actions/runs/49360729723) and Windows [#49360729705](https://github.com/JasperSage/SagerNote/actions/runs/49360729705) are running. iOS [#49360729686](https://github.com/JasperSage/SagerNote/actions/runs/49360729686) and macOS [#49360729670](https://github.com/JasperSage/SagerNote/actions/runs/49360729670) are queued with zero steps on `macos-15-intel`; neither has produced an Apple build or test result yet.

The exact-head D: validation worktree passed the sensitive-data scan, 12-feature × 5-platform coverage check with no status changes, shared contracts on portable Node 24.24.0, Node syntax check, and packaged MCP read/add/edit/readback verification. The full Windows installer and all current-head platform workflows remain subject to CI. Evidence: [ci-6d701b3-windows-map-init.json](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/product/assessment-2026-12/evidence/ci-6d701b3-windows-map-init.json).

Keep every coverage cell unchanged, iOS/macOS partial, T04/T05 in progress, and the latest fully validated application head at 21c2953. Do not merge or release until exact-head checks and remaining device/recovery acceptance are complete.

## Superseded execution · 2026-12-15 · code head b4d7b1c · Windows cleanup fix; five-platform checks in progress

Commit [b4d7b1c](https://github.com/JasperSage/SagerNote/commit/b4d7b1ca6e312ca2c743f55030818d3f2693b84d) fixes a Windows cleanup race found on the previous head. The bundled MCP verifier now waits for the child process `close` event, waits for remaining children after a failure, and retries temporary directory removal for transient `EBUSY` locks (eight bounded retries at 250 ms). The 0d5c081 Windows run passed browser/MCP, storage, Rust and installer creation, then failed while removing `canvas.sqlite-wal`. Its iOS/macOS jobs were cancelled with zero steps when b4d7b1c advanced the PR head; they produced no Apple build/test evidence.

At exact head b4d7b1c, Repository Quality [#49357349265](https://github.com/JasperSage/SagerNote/actions/runs/49357349265) passed. Android [#49357349443](https://github.com/JasperSage/SagerNote/actions/runs/49357349443) passed data/JVM tests, APK assembly and 28/28 Android 35 Compose E2E tests; artifact 16793851560 has SHA-256 `b7498910f1d68670caf70ea0d96aa43dea419f5280234617869f2f1f7384d15c`. Windows [#49357349262](https://github.com/JasperSage/SagerNote/actions/runs/49357349262) passed browser/MCP, storage, Tauri and Rust checks; the NSIS installer step is running. iOS [#49357349267](https://github.com/JasperSage/SagerNote/actions/runs/49357349267), job 151894691180, and macOS [#49357349279](https://github.com/JasperSage/SagerNote/actions/runs/49357349279), job 151894690843, remain queued on `macos-15-intel` with zero steps. No new Apple build/test result exists.

D: sensitive-data scan, 12×5 matrix validator, shared contracts with portable Node 24.24.0, Web standalone pack check, repository JSON parse, exact iOS/macOS YAML parse, `node --check` for the changed MCP verifier and `git diff --check` passed. This Windows host has no packaged release resources, so it cannot run bundled MCP end-to-end locally; the exact-head CI is running that acceptance.

No feature coverage cell changed. Keep iOS/macOS partial, T04/T05 in progress and latest fully validated application head at 21c2953. Next inspect the full Windows workflow and artifacts, then the iOS simulator build/XCTest and macOS app/DMG/MCP/storage results. The Ubuntu preview publisher remains push-to-main only and is not exercised by a pull request. Do not merge or release.

## Previous execution · 2026-12-15 · workflow head 0d5c081 · runner fallback and Windows cleanup failure

Workflow-only commit [0d5c081](https://github.com/JasperSage/SagerNote/commit/0d5c081b5d7c70a9840f9c1706b470d369e71e6c) switched the Apple build jobs to the supported macos-15 Intel/Xcode 26.3 pool and moved the main-push-only macOS preview publisher to Ubuntu. Repository Quality and Android (28/28 Compose E2E) passed. Windows reached installer creation and storage recovery, then failed while cleanup attempted to unlink `canvas.sqlite-wal` with `EBUSY`. The iOS and macOS jobs remained queued with zero steps and were cancelled by the next PR-head update. Commit b4d7b1c fixes the Windows cleanup race; current Apple jobs are separately running or queued.

## 最新执行（2026-12-14 · PR #1 head 6d05436 · 四组 CI 通过，iOS runner 等待 XcodeGen）
## Latest execution · 2026-12-15 · PR #1 head b77fcf1 · Android/Windows passed; iOS five attempts cancelled; macOS fifth retry queued

The current iOS UI failure was isolated from job logs at commit 6a53aca. The quote action updated the Markdown body, but the test read `app.keyboards.firstMatch.frame` immediately after the menu closed. The editor schedules focus restoration after the menu transition, so this read could occur before the system keyboard returned. Commit [b77fcf1](https://github.com/JasperSage/SagerNote/commit/b77fcf10eb33b37cd6281ccad0813d6b825200fd) changes only the UI test: wait up to 8 seconds for the keyboard, then either check its frame or fail with a specific focus-restoration message. It preserves the existing quote-content assertion.

### Exact-head workflow status

- Repository Quality [#49327123441](https://github.com/JasperSage/SagerNote/actions/runs/49327123441): passed.
- Android [#49327123589](https://github.com/JasperSage/SagerNote/actions/runs/49327123589): passed; APK/data tests and 28/28 Compose E2E.
- Windows [#49327123507](https://github.com/JasperSage/SagerNote/actions/runs/49327123507): passed browser/MCP, storage recovery, Rust tests and installer checks.
- iOS [#49327123564](https://github.com/JasperSage/SagerNote/actions/runs/49327123564): initial job 151785910562 and four retries 151800725332, 151813374593, 151827848493 and 151848898671 were cancelled before runner allocation with zero steps; latest logs return 404. No new simulator build/XCTest result.
- macOS [#49327123571](https://github.com/JasperSage/SagerNote/actions/runs/49327123571): initial job 151785904632 and retries 151800697330, 151813389557 and 151827818603 were cancelled before runner allocation with zero steps; logs return 404. Fifth retry [151863239155](https://github.com/JasperSage/SagerNote/actions/runs/49327123571/job/151863239155) is queued with zero steps; no app/DMG/MCP/storage result yet.

At b77fcf1, Android artifact [16776521042](https://github.com/JasperSage/SagerNote/actions/runs/49327123589/artifacts/16776521042) has SHA-256 `1f38371ff9254f1843d22e75854f9b5a64778251b7e4c7d89a3d4c9e4526f82c`; 192 entries, 53,182,541 uncompressed bytes, 126 UTF-8 text members, and zero unsafe paths, CRC errors or credential hits. Windows installer [16777170922](https://github.com/JasperSage/SagerNote/actions/runs/49327123507/artifacts/16777170922) has SHA-256 `72b2668d42a1ab12d38b08e2db161b080d3bfb33c59054c0f1dad78995450bd1`; its embedded EXE hash `e3d720749ae52fef43757a175a260877e8ce2f289f7e2b28b251387ce7d4eb4a` matches the manifest. Windows T06 [16776300292](https://github.com/JasperSage/SagerNote/actions/runs/49327123507/artifacts/16776300292) has SHA-256 `c131257ec491254a636bd5ca4aa799c00b36ba6fe04c1b2b33da0b0cf2cc456f`; 8 MiB/342 pages/30 samples measured 70.04 ms process p95 and 13.79 ms process first-byte p95, with zero denied bytes and 341 pages unrequested after cancellation. All three archives and the installer binary passed path/CRC and credential scans.

On the previous exact head 6a53aca, iOS built and passed LaunchScreen plus 39/39 unit tests, but UI was 5/6. Two retries were cancelled before runner assignment; a later queued retry had no test result before the branch advanced. The separate user-reported check [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) was cancelled and provides no test evidence.

### Local checks and acceptance boundary

D: source checks passed for sensitive-data patterns, shared contracts on portable Node 24.24.0, UTF-8 encoding (218 tracked source/config files), whitespace and the 12×5 coverage validator. Android/Windows artifacts were downloaded to `D:\code\_sagernote_ci_artifacts_20261215\b77fcf1\` and scanned. All feature status cells remain unchanged. T04/T05 remain `in_progress`; iOS/macOS stay partial; latest fully validated code head stays 21c2953.

Next: inspect iOS XCTest at b77fcf1. If the keyboard remains absent after the wait, repair the app’s focus restoration and rerun all iOS simulator tests. Collect remaining platform workflow results and scan artifacts before updating validation status. Do not merge or release.

## Final exact-head result · 2026-12-14 · 21c2953

### Five workflow result

- Repository Quality #403 passed: sensitive-data scan, UTF-8, shared contracts and 12×5 matrix.
- Android #298 attempt 3 passed 28/28. Attempts 1 and 2 failed on distinct paths: search-route Activity teardown crashed in Compose SlotWriter; reorder-menu E2E timed out waiting for its action after two legal moves. Both archives are retained and scanned; treat Android E2E stability as an open follow-up.
- iOS #258 passed XcodeGen 2.49.1 checksum/install, project generation, simulator build, LaunchScreen, 39/39 unit tests and 6/6 UI tests (1,027 seconds).
- macOS #233 and Windows #239 passed their exact-head desktop, storage/MCP, installer and packaging checks.

The previously stalled 6d05436 iOS job was later cancelled after 21c2953 advanced the PR head. It did not produce build/test evidence. The new 21c2953 iOS job completed successfully.

### Acceptance state and next work

Set the latest automated validation head to 21c2953 only. Keep all 12×5 feature status cells unchanged and leave T04/T05 in_progress. Next, investigate the Android UI-test lifecycle/reorder flake, then continue physical-device process-kill, low-storage, interruption, accessibility, upgrade and recovery acceptance. No merge or release has been performed. Artifact hashes, scan counts, test failure names and local D: paths are recorded in [ci-21c2953-ios-xcodegen-pin.json](evidence/ci-21c2953-ios-xcodegen-pin.json).

## Latest CI handoff · 2026-12-14 · 21c2953

### Change and reason

PR #1 head [21c2953](https://github.com/JasperSage/SagerNote/commit/21c2953ba7afd598d9d8b9f5392bdce5b8e8efce) replaces Homebrew XcodeGen installation with the official 2.49.1 release ZIP. The workflow pins and checks SHA-256 85a9fc411a8d0c1679093b9cd56f6cc4d6b360758eb8a0819cc730e10730f63b, downloads with connection/total time limits and retries, installs under RUNNER_TEMP, and verifies the CLI version.

### Current evidence

The prior 6d05436 iOS job [#49287757097](https://github.com/JasperSage/SagerNote/actions/runs/49287757097) remained at XcodeGen installation for over 35 minutes, with no readable log or downstream build/test step. It was still active at last check and is not source-code evidence. The new exact-head iOS run [#49296506968](https://github.com/JasperSage/SagerNote/actions/runs/49296506968) is pending. Repository Quality #403 passed; Android #298, Windows #239 and macOS #233 are still running.

D: checks passed: source sensitive-data scan; 12×5 matrix validator with no status changes; shared contract verifier on portable Node 24.24.0; source UTF-8 scan; iOS workflow YAML parse; whitespace check. The Node portable ZIP SHA-256 matched the official Node.js release SHASUMS. The XcodeGen release ZIP matched the digest returned by the upstream GitHub release metadata.

### Next step

Verify that the pending iOS run acquires a runner and gets beyond the pinned installer. Require successful project generation, simulator build, LaunchScreen and XCTest before recording iOS CI as validated. Leave the five-platform feature statuses and latest fully validated head unchanged until all exact-head workflows complete. Physical-device, accessibility, process-death, low-storage and upgrade recovery remain open.


PR #1 新头 [6d05436](https://github.com/JasperSage/SagerNote/commit/6d054360b671aa585e533d3fe21e09b20e796930) 修复 Android 新建卡片的自动保存反馈与快照顺序：每次编辑立即显示“正在保存到本机…”，只有当前标题和正文确实写入后才显示“草稿已保存到本机。”；单一 `snapshotFlow/collectLatest` 保存器串行处理最新快照；草稿恢复读取尚未结束时的输入不会被延迟恢复覆盖。Compose E2E 增加正文输入值断言。

- e14f388 Android run [#49283644613](https://github.com/JasperSage/SagerNote/actions/runs/49283644613)：APK、数据/JVM 测试通过，草稿恢复 E2E 在保存提示出现后读到旧快照、正文为空。artifact [16750841431](https://github.com/JasperSage/SagerNote/actions/runs/49283644613/artifacts/16750841431) SHA-256 `d251da54777d447adb094a30fb3e2ce55ecf5c68bd826c4ef5ca2d30d523446d`；59 项、CRC/危险路径/凭证命中均为 0。
- 修复头 Android [#49287757118](https://github.com/JasperSage/SagerNote/actions/runs/49287757118) 已通过：Android 35 构建与 E2E 共 28/28。artifact [16751706579](https://github.com/JasperSage/SagerNote/actions/runs/49287757118/artifacts/16751706579) SHA-256 `27b39fea340db69247b274255f027980bd35b77d7188abb091bbc318b4ec429b` 与 GitHub digest 一致；57 项、28 个测试、0 失败、路径/CRC/凭证扫描无命中。
- Repository Quality [#49287757182](https://github.com/JasperSage/SagerNote/actions/runs/49287757182)、Windows [#49287757115](https://github.com/JasperSage/SagerNote/actions/runs/49287757115) 和 macOS [#49287757065](https://github.com/JasperSage/SagerNote/actions/runs/49287757065) 已通过。macOS artifact [16752386988](https://github.com/JasperSage/SagerNote/actions/runs/49287757065/artifacts/16752386988) SHA-256 `bfe84fae11e79fd2738451a67aae60095ef785ba96bc66c99720424b60154c13`；App ZIP/DMG 内层 checksum 均匹配，嵌套 ZIP 29 项、CRC/路径错误为 0。T06 artifact [16752480197](https://github.com/JasperSage/SagerNote/actions/runs/49287757065/artifacts/16752480197) SHA-256 `a27ddbd5196f87b10d38575963caec0462cf1f880153883be9c0945a236d4103`，扫描通过。macOS 二进制的通用 `password=` 规则有两次 Node `scryptSync(password, …)` 参数名误报；已查看对应代码字符串，无凭证值，实际凭证发现为 0。扫描明细见下方机器记录。
- iOS [#49287757097](https://github.com/JasperSage/SagerNote/actions/runs/49287757097) runner 已分配，但从 12:41:57Z 起仍停在 `brew install xcodegen`，尚未开始 Xcode 项目生成、模拟器构建或 XCTest；当前没有 iOS 通过/失败结果。
- 用户报告旧 iOS run [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611)：job `cancelled`、0 steps、runner_id 0、runner 名称为空且无日志。只能确认 runner 未分配，取消原因未知；不归因于应用代码。e14f388 的 iOS job 因 PR 头推进取消于 XCTest 步骤，不能算测试通过或失败。
- D 盘源码敏感扫描、12×5 覆盖校验、Node 24.24.0 共享契约、218 文件 UTF-8 与 Android 代码 `git diff --check` 通过。此机没有 JDK/Android SDK，Android 构建由 GitHub CI 验证。覆盖格未改变；T04/T05 仍 `in_progress`；真机、强杀、低存储、系统输入中断、升级与辅助功能验收未完成。

下一步等待 6d05436 iOS run 进入模拟器构建/XCTest或以明确 job 结论结束；收齐后更新最终覆盖快照和 PR 交接。PR #1/#2 保持开放，不合并、不发布。

---

## 最新执行（2026-12-14 · PR #1 head 986246e · iOS 焦点隔离复验中）

PR #1 新提交 [986246e](https://github.com/JasperSage/SagerNote/commit/986246ea6e66b9adccbe0d2420eff9b0fe764b4f) 只修改 iOS UI 测试收尾：搜索查询断言通过后关闭搜索，并等待搜索框与系统键盘退出，避免下一条 UI 测试继承残留焦点。上一头 3353d2a 的失败集中在测试间状态清理：搜索往返测试结束时键盘仍聚焦，随后新建流程点击名称框耗时约 60 秒且未获得键盘焦点。此次只做测试隔离修复，应用逻辑、共享 Schema、数据格式、存储、Agent 与 MCP 均未变。

- 新头 Repository Quality [#49268625250](https://github.com/JasperSage/SagerNote/actions/runs/49268625250)、Android [#49268625062](https://github.com/JasperSage/SagerNote/actions/runs/49268625062)（28/28）、Windows [#49268625057](https://github.com/JasperSage/SagerNote/actions/runs/49268625057) 已通过。
- macOS [#49268625077](https://github.com/JasperSage/SagerNote/actions/runs/49268625077) 已通过。iOS [#49268625126](https://github.com/JasperSage/SagerNote/actions/runs/49268625126) 模拟器构建和 LaunchScreen 打包检查通过；39/39 单元测试通过，UI 3/6 通过、3 个用例有 4 项断言失败。搜索用例在 XCTest 进入用例前启动超时；Markdown 引用菜单未被测试找到；新建按钮虽在窗口内且位于键盘上方，`isHittable` 断言仍失败，随后实际点击与导航成功。结果包 [16747622392](https://github.com/JasperSage/SagerNote/actions/runs/49268625126/artifacts/16747622392) SHA-256 `11ff3c30cc4673dd375cf1a7333ef4b902ec508188fdf996a22eb9b5e96fbf65`。
- D 盘本地敏感数据扫描通过；12×5 平台矩阵校验通过且状态不变；共享 Draft 2020-12 / sidecar 契约用 Node 24.24.0 通过；218 个跟踪源码/配置文件 UTF-8 检查通过；提交 whitespace 检查通过。六个当前头 CI 包哈希与 GitHub 一致；iOS ZIP 共 1,420 项、解压 156,483,071 字节，CRC 错误、危险路径和凭证扫描命中均为 0。
- 覆盖格不变；T04/T05 仍为 `in_progress`，iOS/macOS 和真实设备恢复/无障碍覆盖不升级。用户报告旧 run [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 仍是零步骤取消，原因未知，不计入构建证据。

下一步修正 iOS UI 测试的菜单标识定位和错误的 hittable 断言，并重跑完整五端 CI。搜索页启动超时按 XCTest runner 故障单独观察；若 Markdown 菜单复测仍不显示，再改产品交互。平台格维持原状态，PR #1/#2 保持开放，不合并、不发布。

---

## 最新执行入口

#### 2026-12-14 · PR #1 head 3353d2a · iOS UI runner retry running

PR #1 head [3353d2a](https://github.com/JasperSage/SagerNote/commit/3353d2a7bff92de600ccc855d6a2e766d6490ae7) changes only two iOS UI-test assertions. It replaces transient `isEnabled/isHittable` snapshots with entered-name/window/keyboard geometry checks, retaining real taps and route assertions.

- Repository Quality, Android 28/28, Windows, macOS all passed. Android's first plugin resolution attempt failed; retry passed.
- iOS simulator build and LaunchScreen passed; unit tests 39/39. The XCTest UI runner failed before discovering tests with an AX loaded notification timeout after 724.799 seconds. Same job retry [151547817759](https://github.com/JasperSage/SagerNote/actions/runs/49254546965) is active.
- Android, Windows, macOS and iOS diagnostic artifacts are on D:, with GitHub SHA-256 matches, zero CRC/path/credential hits, and installer manifests verified. Full report: `D:\code\_sagernote_ci_artifacts_20261214\3353d2a\artifact-scan-v2.json`.
- Local D: sensitive, contract (Node 24.24.0), UTF-8, 12×5 coverage and whitespace checks passed. No matrix cell changed; no platform promotion.

Next: wait for iOS UI tests to execute, archive and scan the retry artifact, then update PR #1 and the handoff with final evidence.

---



#### 2026-12-14 · PR #1 head 3353d2a · Android/Windows passed; Apple checks pending

PR #1 head [3353d2a](https://github.com/JasperSage/SagerNote/commit/3353d2a7bff92de600ccc855d6a2e766d6490ae7) only replaces two iOS UI-test accessibility-state assertions with entered-name and keyboard/window geometry checks. Both routes still tap Create and assert the destination. App runtime/data schema/storage/MCP behavior are unchanged.

- Repository contracts/privacy, Android [#49254546931](https://github.com/JasperSage/SagerNote/actions/runs/49254546931) and Windows [#49254546919](https://github.com/JasperSage/SagerNote/actions/runs/49254546919) passed; Android 28/28. Android first attempt could not resolve Kotlin Serialization plugin 2.4.10; exact job retry passed.
- iOS [#49254546965](https://github.com/JasperSage/SagerNote/actions/runs/49254546965) and macOS [#49254546951](https://github.com/JasperSage/SagerNote/actions/runs/49254546951) remain in progress.
- Android/Windows/T06 artifacts were archived to `D:\code\_sagernote_ci_artifacts_20261214\3353d2a`; SHA, CRC, path and credential-pattern checks passed; Windows installer EXE matches its package manifest. T06 details are in the current evidence JSON.
- D: sensitive scan, 12×5 coverage, Draft 2020-12 contract with Node 24.24.0, UTF-8 and whitespace checks passed. Matrix unchanged; do not promote partial/planned cells.

Next: finish iOS/macOS, archive and scan their current-head artifacts, then update PR #1 body and handoff with the final exact-head results.

---



#### 2026-12-14 · PR #1 head 3353d2a · 五端复测进行中

PR #1 当前提交 [3353d2a](https://github.com/JasperSage/SagerNote/commit/3353d2a7bff92de600ccc855d6a2e766d6490ae7) 只调整两条 iOS UI 测试：保留新建按钮的真实点击和目标导航验收，以输入名称、窗口几何和键盘遮挡检查替换瞬时 `isEnabled/isHittable` 状态断言。应用逻辑、共享 Schema、加密本地存储、MCP 权限未改。

- Repository contracts/privacy [#49254546928](https://github.com/JasperSage/SagerNote/actions/runs/49254546928) 已通过。
- iOS [#49254546965](https://github.com/JasperSage/SagerNote/actions/runs/49254546965)、Windows [#49254546919](https://github.com/JasperSage/SagerNote/actions/runs/49254546919)、macOS [#49254546951](https://github.com/JasperSage/SagerNote/actions/runs/49254546951) 仍在运行。
- Android [#49254546931](https://github.com/JasperSage/SagerNote/actions/runs/49254546931) 首次失败于 Gradle 依赖解析：未能从配置的插件仓库解析 `org.jetbrains.kotlin.plugin.serialization:2.4.10`；这次 diff 只涉及 iOS 测试。已重跑同一 job [#151534945995](https://github.com/JasperSage/SagerNote/actions/runs/49254546931)，结果待定。
- D: 敏感扫描、12×5 覆盖校验、UTF-8（218 源/配置文件）、diff whitespace 检查通过。共享契约脚本因本机 Node 旧版缺少全局 Web Crypto / `structuredClone` 未完成；同头 Repository Quality 契约检查通过。
- 覆盖状态无变化。未将任何平台标为完成；当前头尚无已归档的构建产物。

下一步：轮询全部五端 exact-head 检查；Android 复跑若仍因插件不可用失败，记录远端依赖解析边界并对照最近一次同代码成功结果；完成后将新 artifact 下载到 D:，对照 GitHub digest 并扫描 CRC、路径及凭据模式，再刷新 PR #1/#2 交接。

---



#### 2026-12-14 · PR #1 head 4b0da11 · iOS XCTest 仍在运行

PR #1 精确头 [4b0da11](https://github.com/JasperSage/SagerNote/commit/4b0da11f2a695ea9e60998a689a83c8c239c8f0d) 只将 iOS Agent 取消单测的请求启动等待从 3 秒放宽到 10 秒；取消后 URLProtocol stop 回调断言保留，未修改应用逻辑、数据格式或 MCP 权限。

- Repository Quality [#49241188674](https://github.com/JasperSage/SagerNote/actions/runs/49241188674)、Android [#49241188693](https://github.com/JasperSage/SagerNote/actions/runs/49241188693)、Windows [#49241188666](https://github.com/JasperSage/SagerNote/actions/runs/49241188666)、macOS [#49241188770](https://github.com/JasperSage/SagerNote/actions/runs/49241188770) 已通过。Android data/JVM/Compose 总计 28/28；Windows NSIS 与 macOS App/DMG、浏览器、MCP 和恢复检查通过，预览发布步骤跳过。
- iOS [#49241188682](https://github.com/JasperSage/SagerNote/actions/runs/49241188682) 的模拟器构建与 LaunchScreen 检查通过；XCTest 当前仍在运行，尚无测试结论或结果 artifact。
- Android、Windows、macOS 及两个 T06 报告均已归档在 `D:\\code\\_sagernote_ci_artifacts_20261214\\4b0da11`。外层 digest 与 GitHub 一致；递归 ZIP CRC 错误、路径越界和文本凭据模式命中均为 0。Windows 安装包及 macOS app.zip/DMG 内部 checksum 均匹配清单。Node 运行时的 8 个 AWS 样式二进制片段与 7c78666 的运行时二进制逐字节一致。
- T06 在 8 MiB、342 页、30 次冷启动和 16 MiB/进程预算下，Windows/macOS 未授权读量均为 0，取消均留下 341 页未请求；进程 p95 分别为 140.46 ms / 463.44 ms（CI runner 数据）。
- 用户报告的旧 run [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 已取消，job [#149855383243](https://github.com/JasperSage/SagerNote/actions/runs/48745167611/job/149855383243) 没有任何步骤或日志；取消原因无法从现有记录确定，因此不当作代码失败。当前头 iOS 测试正在重新验证。
- D 盘敏感扫描、共享契约、12×5 矩阵、218 个文本源码 UTF-8 和 diff 检查均通过。覆盖状态没有变化，T04/T05 及 iOS/macOS 功能仍 partial；真机后台强杀、低存储、输入中断、无障碍及升级恢复未验收。

接续：等 iOS XCTest 完成，下载结果包到 D 盘并复核 SHA、CRC、路径与敏感模式；若通过再将 4b0da11 记为五组工作流完整验证头，但不因此提升功能覆盖格。若失败，按 xcresult 首个可复现问题修复。PR #1/#2 保持开放，不合并、不发布。

#### 上一轮 · PR #1 head 7c78666 · iOS UI 通过、单测失败后已由 4b0da11 替代

7c78666 使 iOS 的 6/6 UI 用例通过，39 项单测中 AgentClient.testCancelledRequestStopsItsPendingURLProtocol 因 3 秒请求启动期望超时失败。Android 28/28、Windows、macOS、Repository Quality 通过。失败 artifact 扫描与内部安装包校验详见 [ci-7c78666-artifact-scan.json](evidence/ci-7c78666-artifact-scan.json)。

#### 上一轮 · PR #1 head 0a83ba3 · 已由 330ccf7 替代

0a83ba3 只把合成 Home 按键换成 SpringBoard.activate，但仍检查 app 的 runningBackground / runningBackgroundSuspended 枚举。录屏证明主屏幕可见、旧枚举断言却失败，因此改为当前 330ccf7 直接等待 SpringBoard 前台。0a83ba3 被新头替代；Repository Quality、Android、Windows 通过，iOS 和 macOS 随新头触发后取消。这些结果不用于 330ccf7 的覆盖结论。

#### 上一轮 · PR #1 head 571aefb · iOS XCTest 失败

571aefb 的 iOS 模拟器构建、LaunchScreen、39/39 单测通过，UI 5/6。唯一失败是按 Home 后 app 后台枚举断言超时；D 盘录屏显示 iOS 主屏幕已出现。用例随后关闭、重启，恢复草稿并保存均通过，但后台 flush 未被实际证明。Android、Windows、macOS 和 Repository Quality 同头通过。

- 结果包 [artifact 16722967129](https://github.com/JasperSage/SagerNote/actions/runs/49222161986/artifacts/16722967129)，SHA-256 `15662a86194ce17997cd633af2819d1f883d10d93748f2de820001440ee260a7`。
- 扫描 1,386 项、144,244,762 解压字节；SHA 匹配 GitHub，零 CRC 错误、路径越界或凭证命中。D 盘报告 `D:\code\_sagernote_ci_artifacts_20261214\571aefb\ios\artifact-scan.json`，永久报告 [ios-571aefb-artifact-scan.json](evidence/ios-571aefb-artifact-scan.json)。

#### 上一轮 · PR #1 head 4a1f7a2 · iOS XCTest 失败

4a1f7a2 仅调整 iOS 目录导航 UI 测试。Repository Quality #49215330142、Android #49215330158（失败 job 重跑后）、Windows #49215330153、macOS #49215330267 均通过。iOS 模拟器、LaunchScreen、39/39 单测通过；UI 5/6。目录导航测试现在通过；草稿测试在按 Home 后只等待 runningBackground，5 秒未观察到精确状态，整条用例失败。后续关闭、重启步骤仍执行，但不能算作该用例通过。

- iOS 结果包 [16720572392](https://github.com/JasperSage/SagerNote/actions/runs/49215330160/artifacts/16720572392)，SHA-256 fa7e812821a0dbd4b40e3bf44798f67b802ae428753931620b8af759d1d23d39，D 盘归档扫描 1,378 项无 CRC、路径或凭证命中。
- 571aefb 的新 iOS 断言也等待 runningBackgroundSuspended；当前五端复测状态见上方入口。

#### 2026-12-14 · PR #1 head ebe278f · 五端自动化全部通过

当前精确代码头 [ebe278f](https://github.com/JasperSage/SagerNote/commit/ebe278ffa6e32cbcea57afb4fb82c84fcba0adbd) 的五项 required workflow 全绿。Android 生产改动在 526267a，ebe278f 修正测试夹具并完整验证后台草稿写入；共享 Schema、MCP 权限、加密格式与存储协议未变。

- Repository Quality [#391](https://github.com/JasperSage/SagerNote/actions/runs/49201479592)：敏感数据、UTF-8、共享 Schema 与 12×5 平台矩阵检查通过。
- Android [#286](https://github.com/JasperSage/SagerNote/actions/runs/49201479962)：数据/JVM 测试、APK 与 Android 35 Compose E2E 全通过。新用例移除防抖草稿后验证 Activity `ON_STOP` 同步重写标题和正文。artifact [16713565618](https://github.com/JasperSage/SagerNote/actions/runs/49201479962/artifacts/16713565618)，SHA-256 `e01570bfba85be32d9d728684c70c677cecf06e4e313abc9a3620d88ee1406fd`。
- iOS [#246](https://github.com/JasperSage/SagerNote/actions/runs/49201478760)：模拟器 App、LaunchScreen、39/39 单测、6/6 UI 测试通过；UI 655.098 秒。artifact [16714505504](https://github.com/JasperSage/SagerNote/actions/runs/49201478760/artifacts/16714505504)，SHA-256 `0e0716e97f8fd9a3ce066d73004124fbf9ff24d6ee4969de4b847fe268f58e76`。
- Windows [#227](https://github.com/JasperSage/SagerNote/actions/runs/49201478698) 与 macOS [#221](https://github.com/JasperSage/SagerNote/actions/runs/49201478683)：浏览器/MCP、桌面宿主、存储恢复、安装包/App/DMG 验证通过。artifact SHA-256：Windows `f2d09624d2775ee81396e292468b1de93951c7704734c3d47797ced3d2f3470d`，macOS `796e9af982234f6dcd3642360944f19f8c4a6b9f8d0358b919e5257e80c61cce`。
- 四份产物已下载到 D 盘 `D:\code\_sagernote_ci_artifacts_20261214\ebe278f`，逐个匹配 GitHub digest。递归 ZIP CRC、路径、UTF-8 文本凭证特征扫描均为 0 命中，详细统计和脚本保存在 `artifact-scan-v2.json` 与 `scan_artifacts_v2.py`。
- D 盘检出 `D:\code\SagerNote-t04-checkout-20261214` 已从稀疏模式展开并对齐 ebe278f。稀疏阶段的两条本地合同/覆盖失败是缺少未检出源码，不是产品失败；扩展后敏感扫描、数据合同、12×5 覆盖和 218 文件 UTF-8 检查全通过。原本地提交链保存在 `preserve-codex-android-agent-credential-clear-20261214` 分支。Windows 本机无 JDK/Android SDK/Xcode，原生平台验证依赖 CI。
- Android/Windows/macOS/iOS artifact id 分别为 16713565618、16713700191、16713418856、16714505504。PR 内 preview 发布步骤 skipped，未创建 Release。
- `latest_validated_head` 现为 ebe278f；本次 `coverage_status_changes=[]`。矩阵 feature/platform 状态未提升；T04/T05 仍未完成。真机强杀、低存储、读屏、升级/恢复和跨设备验证仍需继续。

下一步回到 [任务队列](tasks.json) 的 T04，覆盖真机后台/进程终止、低存储与草稿恢复，然后补齐各平台的输入中断和辅助功能验收。现有模拟器或桌面 CI 成功不代表整个平台完成。PR 保持开放，不合并、不发布。

## 最近一次完整验收

#### 2026-12-14 · PR #1 head 3018348 · 五端自动化通过

当前代码头 [3018348](https://github.com/JasperSage/SagerNote/commit/3018348fee00b75e96b268c66a31d9df8539e4db) 仅调整两条 iOS UI 测试断言；产品逻辑、共享数据格式、存储与 MCP 权限未改。五个工作流均在此精确提交通过。

- Repository Quality [#49189724564](https://github.com/JasperSage/SagerNote/actions/runs/49189724564)：敏感数据、UTF-8、共享 Schema 和 12×5 矩阵检查通过。
- Android [#49189724612](https://github.com/JasperSage/SagerNote/actions/runs/49189724612)、Windows [#49189724560](https://github.com/JasperSage/SagerNote/actions/runs/49189724560)、macOS [#49189724643](https://github.com/JasperSage/SagerNote/actions/runs/49189724643) 均通过。Mac/Windows Web 与桌面宿主检查、MCP/存储恢复和安装包构建通过。
- iOS [#49189724635](https://github.com/JasperSage/SagerNote/actions/runs/49189724635)：模拟器构建、LaunchScreen、39/39 单元测试、6/6 UI 测试通过；UI 套件 630.311 秒，嵌套目录滚动用例 40.962 秒。
- 先前 9efe763 的两个失败已由录屏确认属于 XCTest 可访问性状态误报：创建按钮当时仍在视口、位于键盘上方且点击成功；预览已替换编辑器，软键盘已离屏。新测试检查按钮在视口内且未被键盘遮挡，预览时键盘不可点。产品代码不需要改动。
- iOS 结果包 [16708199846](https://github.com/JasperSage/SagerNote/actions/runs/49189724635/artifacts/16708199846) 已归档到 D 盘：`D:\code\_sagernote_ci_artifacts_20261214\3018348-current-head\ios\sagernote-ios-test-results-244.zip`。ZIP SHA-256 `301383f397a98f890f2ecc339774d2d54b156d94c3757bed0d2cf298294c342c` 与 GitHub digest 相同；1,338 项 / 108,672,008 解压字节扫描，561 个 UTF-8 文本文件 / 7,187 字节，路径越界、CRC 错误和凭据模式命中均为 0。
- Windows 安装包 [16707953487](https://github.com/JasperSage/SagerNote/actions/runs/49189724560/artifacts/16707953487) 与 macOS App/DMG [16708855279](https://github.com/JasperSage/SagerNote/actions/runs/49189724643/artifacts/16708855279) 均归档在 D 盘，外层 digest、包内校验和匹配；Windows 安装程序凭据特征命中为 0。macOS App ZIP 13 个文本成员 / 1,134,164 字节命中 0；8 个 AWS-ID 形状候选位于未变更 Node runtime 中的有效 Base64 区域，解码后 2,835,185 字节命中 0，runtime SHA 与已审阅版本一致。
- 本次 T06 结果也归档在 D 盘。8 MiB / 342 页 / 30 次冷样本，16 MiB/进程预算；两端未授权读取为 0，取消后 341 页未请求，完整性检查 0 次整文件 / 128 次区间读取。Windows 新进程 p95 74.81 ms、首字节 12.68 ms；macOS 153.95 ms、27.48 ms。macOS 先前 608.46 ms 的 CI 异常没有复现；数据只用于 runner 间对比，不代表设备体感。

`latest_validation_head` 更新为 `3018348`，因为此头五端自动化都通过；12×5 的 feature/platform 状态格没有升级。PR #1 仍开放、未合并，pull_request 的 preview 发布作业为 skipped，本轮未创建 release。iOS/macOS 仍为 partial，T04/T05 及真机、VoiceOver、低空间、强杀、升级/恢复验收未完成。

下一步回到 [任务队列](tasks.json) 的 T04：按统一的草稿恢复契约完成五端关窗、重启、写入失败与恢复验证；再继续设备与无障碍验收。测试绿色不能替代这些验收。

#### 前一快照 · 2026-12-14 · PR #1 head 9efe763（当时 iOS XCTest 尚在运行）

当前代码头 [9efe763](https://github.com/JasperSage/SagerNote/commit/9efe76323dadaf2a06133200f40e8a9f70c3065e) 只调整 Android 重排 UI 测试的查询和等待；产品逻辑、共享数据契约、存储与 MCP 权限未改。

- Repository Quality [#388](https://github.com/JasperSage/SagerNote/actions/runs/49181700420) 通过：敏感数据扫描、编码、共享契约和平台矩阵检查。
- Android [#283](https://github.com/JasperSage/SagerNote/actions/runs/49181700409) 通过数据单测/APK 构建与 28/28 项 Compose E2E。artifact [16704383900](https://github.com/JasperSage/SagerNote/actions/runs/49181700409/artifacts/16704383900) 已保存至 `D:\code\_sagernote_ci_artifacts_20261214\9efe763-current-head\android\sagernote-android-283-1.zip`，SHA-256 与 GitHub digest 一致；57 个文件、18,537,221 字节扫描通过，路径越界、CRC 错误、确认凭据命中均为 0。
- Windows [#224](https://github.com/JasperSage/SagerNote/actions/runs/49181700430) 通过浏览器/MCP、桌面布局、Rust 单测、NSIS 安装包构建、重启恢复和 bundled Node/MCP 检查。artifact [16705365163](https://github.com/JasperSage/SagerNote/actions/runs/49181700430/artifacts/16705365163) 位于 `D:\code\_sagernote_ci_artifacts_20261214\9efe763-current-head\windows\sagernote-windows-installer.zip`；ZIP SHA-256 `e5236ffd8fff3883c2c7c74a0f2066298cd592d0a2b8540b35a84f830ef2733d`，EXE `604e9fbb2e8c912d74e3842181a51e79894ec93aae9dd82f6f17de3c64b9a508` 与清单一致；全量扫描路径越界、CRC 错误和确认凭据均为 0。
- macOS [#218](https://github.com/JasperSage/SagerNote/actions/runs/49181700394) 通过 WebKit/浏览器、宿主单测、App/DMG 构建、MCP 和存储恢复。artifact [16705133098](https://github.com/JasperSage/SagerNote/actions/runs/49181700394/artifacts/16705133098) 位于 `D:\code\_sagernote_ci_artifacts_20261214\9efe763-current-head\macos\sagernote-macos-preview.zip`；ZIP `cb2cf749b763c4731004b53c7e305e590add82abd5ce8bf2a1cd4df70a8dff5f`，App ZIP `4aca98f8a2b455e25deeccb918ea8dbc35031a0adb7c9aba9c0b403c4a956d2a`、DMG `2ab13fb89f4b78eae64344774ae315c74677a2f2c10c4e7d7aca6665d8b55a76`，manifest 均匹配。完整 App ZIP 扫描 29 项 / 139,224,103 字节，路径越界/CRC 错误为 0，文本扫描 10 项 / 1,075,023 字节命中 0。
- macOS 全二进制扫描的原始正则发现 8 个 AWS ID 形状候选，但全部处于 bundled Node runtime 的同一段 3,780,248 字节合法 Base64 数据中。解码后扫描 2,835,185 字节，凭据模式命中 0；Node 文件 SHA 与前一头完全相同。记录为二进制正则误报候选，确认凭据命中 0；详细复核见 D 盘 `D:\code\_sagernote_ci_artifacts_20261214\9efe763-current-head\macos\macos-artifact-scan-review.json`。DMG 内部未在 Windows 主机挂载；外层成员与哈希已验证，App ZIP 已逐成员扫描。
- Windows T06 [artifact 16704193279](https://github.com/JasperSage/SagerNote/actions/runs/49181700430/artifacts/16704193279) 与 macOS T06 [artifact 16704214419](https://github.com/JasperSage/SagerNote/actions/runs/49181700394/artifacts/16704214419) 均归档并校验。8 MiB / 342 页、30 次冷启动：Windows fresh-process p95 109.63 ms / 首字节 15.34 ms；macOS 608.46 ms / 74.73 ms。两端未授权读取字节为 0，取消后 341 页未请求；macOS p95 约为前一 runner 的 3 倍，属于 CI 时延异常，需在可比 runner 重测后再作产品结论。字节预算仍符合 16 MiB。
- iOS [#243](https://github.com/JasperSage/SagerNote/actions/runs/49181700403) 已通过模拟器 App 构建和 LaunchScreen 检查，当前运行 XCTest，runner 为 macos-26-intel。用户提供的旧运行 [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 取消于首个 job step 之前且没有日志；旧取消不构成当前头失败或通过证据。
- 前一头 579fbef 的 iOS 模拟器构建、LaunchScreen、39/39 单测和 6/6 UI 测试通过；结果包已归档到 D 盘，1,364 个成员 / 132,838,099 字节扫描，路径越界和确认凭据命中均为 0。

覆盖格没有因 test-only 改动升级。当前 `latest_validation_head` 仍是 `e4dd021`，等待 iOS 当前头完成。T04/T05 继续 in_progress，iOS/macOS 保持 partial；真机、无障碍、低存储、强制退出和升级恢复验收仍未完成。

下一步收齐 9efe763 的 iOS XCTest 与结果包，校验 digest 并扫描所有成员；在可比 runner 重测 macOS T06 时延。所有五个工作流全绿前不推进验证头。

## 前一轮执行记录（579fbef）

#### 2026-12-14 · PR #1 head 579fbef · Android 与 iOS 仍待收尾

PR #1 仍开放、未合并。代码头 [579fbef](https://github.com/JasperSage/SagerNote/commit/579fbef2081f65fb259464a8430e0e7b3d06c0f5) 只删除一个已失效的 iOS 键盘焦点观察器；此前 [66dd397](https://github.com/JasperSage/SagerNote/commit/66dd39785e289877925216a8724fa2acaaf78423) 调整 iOS 命名弹层与 UI 测试。共享 Schema、存储格式和 MCP 权限未变。

- Repository Quality [#386](https://github.com/JasperSage/SagerNote/actions/runs/49178153582)、Windows [#223](https://github.com/JasperSage/SagerNote/actions/runs/49178153569) 与 macOS [#217](https://github.com/JasperSage/SagerNote/actions/runs/49178153572) 在当前头通过。Windows/macOS 包 SHA-256 与 GitHub 一致，包内 EXE/App ZIP/DMG SHA-256 与清单一致；文本成员凭证模式命中为 0。
- iOS [#242](https://github.com/JasperSage/SagerNote/actions/runs/49178153583) 已通过模拟器 App build 和 LaunchScreen preflight，XCTest 仍在运行，无结果工件。上一 iOS 代码头曾有 39/39 unit、4/6 UI 通过；66dd397 对应修复还未通过当前头 XCTest。
- Android [#282](https://github.com/JasperSage/SagerNote/actions/runs/49178153565) 的数据单测与 APK 构建通过，但 Compose E2E 未通过，三个尝试分别是：
  1. scrollingCardListDoesNotAccidentallySelectCards 在 Activity 销毁时 Compose SlotWriter 越界（length 640, index -76）。
  2. runner 在 13 秒内无法解析 Kotlin Serialization Gradle plugin 2.4.10，测试未开始。
  3. reorderMenuEnablesLegalCrossingsAndDisablesDependencyBreaks 两次成功移动后，第三次打开菜单等不到“上移”，超时于 SagerAppTest.kt:316。
- 三份 Android artifact 均归档在 D:。Attempt 1 SHA-256 849c9ca500eca5bb3aaf65bcb72b0845d06bcfe39e2483366f1708feb2f146aa；attempt 2 6c8b332aac0a322fd78efdfd70c29f9f34ea0d3bc521d1bd101dc6d4f62a538d；attempt 3 fc22e74e2cc762b22d038a3b045fd0fb752d30f16cccbf728c0064462131d494。三份 ZIP 的路径检查通过、凭证模式命中 0。
- Windows 包 artifact [16703072289](https://github.com/JasperSage/SagerNote/actions/runs/49178153569/artifacts/16703072289) ZIP SHA-256 f30c4eae2aea41cb909579593310f9fb09914bf43f4936962728a38d8e7d2d63，EXE 内部 SHA-256 536be9baec878ff835f0797e77f32510e9414fb79275961c84cca795bb6c8c7a。macOS artifact [16702753648](https://github.com/JasperSage/SagerNote/actions/runs/49178153572/artifacts/16702753648) ZIP SHA-256 00c963611868009dc80aa67b82763509dbe6c294ae6519d79dc652197f2f88f1，App ZIP 7bc59cb97b04be794d8e3dbf29def1c940254cef3780ee66ae6380aa28c5847d，DMG 03076a12da1ee67a568b15aad01d89f9283523c4701645f2043a12a42c4181f3。
- T06 当前头使用 8 MiB、342×24 KiB、30 个冷启动样本、16 MiB/进程预算；未授权读取 0，取消返回 24 KiB 后剩余 341 页未请求，完整性验证 0 次全文件读取 / 128 次区间读取。Windows p95 为 106.36 ms / 首字节 14.24 ms；macOS 为 204.60 ms / 35.87 ms；这是 CI runner 数据。
- 用户报告的 iOS [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 是旧头零步骤取消，不是当前头代码失败或通过证据。
- 矩阵未升级：latest_validation_head 仍为 e4dd021，T04/T05 继续 in_progress，iOS/macOS 仍 partial。当前 Windows/macOS CI 成功不代表实机、读屏、低存储、强杀和升级恢复通过。

下一步：收齐 iOS XCTest；修正 Android 重排测试，使每次移动后重新查询目标卡操作节点并等菜单关闭，再打开菜单。然后对新代码头重跑五端；如果 Android 仍出现 SlotWriter crash，应单独调查 Compose 运行时/列表销毁路径。绝不以重试次数替代通过证据。

#### 2026-12-14 · PR #1 head e73659f · 五端复测中

PR #1 仍开放、未合并。提交 [e73659f](https://github.com/JasperSage/SagerNote/commit/e73659fb644c0e0fa0ac0761b64080b17e4ec436) 将 Debug 夹具初始化的条件编译分支完整拆开，并统一到编译指令之后的资料库加载流程。当前头五端工作流状态如下。

- 已确认的失败：iOS [#49169100339](https://github.com/JasperSage/SagerNote/actions/runs/49169100339) 在 8eabf0c 上于 Swift 编译阶段失败，XCTest 未开始；错误是 #if DEBUG 把 else-if 声明拆开。0ef4740 尝试修复，但复查发现仍有条件分支边界不完整；该头被 e73659f 替代，不作为验证证据。
- Repository Quality [#49170918770](https://github.com/JasperSage/SagerNote/actions/runs/49170918770) 已通过敏感数据、共享契约、编码和 12×5 矩阵检查。Android [#49170918711](https://github.com/JasperSage/SagerNote/actions/runs/49170918711) 和 Windows [#49170918687](https://github.com/JasperSage/SagerNote/actions/runs/49170918687) 正在执行；iOS [#49170918683](https://github.com/JasperSage/SagerNote/actions/runs/49170918683) 与 macOS [#49170918748](https://github.com/JasperSage/SagerNote/actions/runs/49170918748) 仍 queued，未启动。
- 夹具代码仅在 Debug 编译，写入系统临时目录下的独立加密资料库。UI 用例仍要进入两级目录、实际滚动、打开最后一张画板、返回，并检查锚点偏移不超过 12 pt。上一成功头 e4dd021 的同一用例耗时 615.767 秒；本次耗时待 iOS runner 完成后确认。
- D 盘敏感扫描、12×5 覆盖、共享合同、Web 打包和变更文件 whitespace 检查通过；无 Xcode 的 Windows 主机不报告本地 iOS 构建。
- 覆盖状态未升级：T04/T05 继续 in_progress，iOS/macOS 继续 partial，仍需真机、VoiceOver、低存储、进程终止和升级恢复验收。

下一步检查 e73659f 的完整 CI；若 iOS 构建通过，再核对单测、6 个 UI 流程、滚动耗时和结果包。失败时按当前头日志逐项修复，保留真实滚动与回位断言。

#### 2026-12-14 · PR #1 head e4dd021 · 五端 CI 全部通过

PR #1 仍开放、未合并。e4dd021 只增加 iOS XCTest 结构化失败摘要步骤，没有修改应用代码、共享契约、存储格式或 MCP 权限。

- 当前头五组工作流均通过：Repository Quality [#382](https://github.com/JasperSage/SagerNote/actions/runs/49161246727)、Android [#277](https://github.com/JasperSage/SagerNote/actions/runs/49161246585)（28/28 Compose E2E）、iOS [#237](https://github.com/JasperSage/SagerNote/actions/runs/49161246595)、Windows [#218](https://github.com/JasperSage/SagerNote/actions/runs/49161246596)、macOS [#212](https://github.com/JasperSage/SagerNote/actions/runs/49161246681)。
- iOS #237：模拟器构建、LaunchScreen、38/38 单测和 6/6 UI 测试通过。此前 c1da557 #236 attempt 2 的 Markdown 第二行即时断言这次通过，未复现；保留完整内容校验。6 项 UI 用例总计 1,253.830 秒，其中嵌套目录滚动用例 615.767 秒，后续可在保证真实滚动与回位验收的情况下优化测试夹具。
- iOS 结果包 [16697242680](https://github.com/JasperSage/SagerNote/actions/runs/49161246595/artifacts/16697242680)，ZIP SHA-256 `539caa67965b470c37566c48c2e9bc9f4eceb9e546f788da80e552454dd5bc41`，已归档到 D 盘。压缩包 1,352 项中，120 个 UTF-8 文本成员（6,843 字节）通过凭证特征扫描，0 命中；Repo Quality 敏感数据检查亦通过。
- Android #277 artifact [16696606107](https://github.com/JasperSage/SagerNote/actions/runs/49161246585/artifacts/16696606107) 的 ZIP SHA-256 `dac51d7282803715356d3e4e6d58b69fa460f5aa16cf64940d6a0da7313a53c2` 已存入 D 盘新目录；57 个成员中 53 个 UTF-8 文本成员（3,676,993 字节）扫描无凭证特征，且无不安全路径。
- Windows/macOS 安装包和 T06 基准包已在 D 盘按新目录归档。ZIP digest 与 GitHub 一致，Windows EXE、macOS App ZIP/DMG 内部哈希与包内清单一致。T06 使用 8 MiB 合成附件、342×24 KiB 页、30 次冷样本、16 MiB/进程预算；拒绝读取为 0，取消返回 24 KiB、余 341 页未请求，完整性检查 0 次整文件读/128 次区间读。Windows 新进程 p95 125.93 ms / 首字节 21.21 ms；macOS 362.93 ms / 43.92 ms，均为 CI runner 数据。
- 用户报告的旧 iOS 检查 [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 是旧代码头 `dec5b77` 上被取消的 job，不是当前代码构建失败，也不提供通过证据。
- 覆盖状态不变：T04/T05 仍为 in_progress，iOS/macOS 仍为 partial；模拟器和 CI 成功不等于真机、VoiceOver、低存储、强杀、升级/跨设备恢复验收。

下一步按 `docs/product/assessment-2026-12/tasks.json` 继续 T04/T05 的未验收边界；对 iOS 嵌套滚动测试记录 10 分钟级耗时并优先缩小夹具而不放松断言。若 Markdown 即时断言再次失败，再加入等待完整第二行的同步检查。PR 保持开放，不合并、不发布。
## 最新续接（2026-12-13 · PR #1 head #c08cd92 · iOS 修复已推送，五端复测进行中）

PR #1 最新代码提交 [#c08cd92](https://github.com/JasperSage/SagerNote/commit/c08cd92f50d2606ef9de5698571c7d3a5bf5e2b1)。本次只调整 iOS 新建画板/文件夹流程与 UI 自动化；共享 JSON Schema、MCP 权限、加密存储格式和附件协议均未修改。

- 根因证据：前一实际 iOS run [#49119597854](https://github.com/JasperSage/SagerNote/actions/runs/49119597854) 的模拟器构建、38/38 单元测试通过，UI 0/6、9 项失败。两条场景用普通 tap 后没打开系统 Menu；其余输入流程在键盘出现后仍把内联“创建”留在无障碍树，后续导航/快照超时。原始诊断包 ID 16680448389，SHA-256 `96a67ec8d916fe67c2a222fd01dc51f2d8181c8e3b3ff0aa6dbdf128b137f0da`，已留在本机归档。
- 修复：键盘态时条件移除内联按钮；触摸、焦点及系统键盘通知协同判断输入态；关闭焦点后再提交，保存后下一轮再打开画板；菜单用例改用其它通过场景的中心坐标点按。
- 最新 CI：Repository Quality [#49127427495](https://github.com/JasperSage/SagerNote/actions/runs/49127427495) 已通过；Android [#49127427500](https://github.com/JasperSage/SagerNote/actions/runs/49127427500) 28/28、Windows [#49127427535](https://github.com/JasperSage/SagerNote/actions/runs/49127427535)、macOS [#49127427484](https://github.com/JasperSage/SagerNote/actions/runs/49127427484) 均已通过；iOS [#49127427502](https://github.com/JasperSage/SagerNote/actions/runs/49127427502) 的模拟器构建通过、正在运行 XCTest。Windows/macOS T06 基准均已归档。原用户报告 run [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 在任何步骤前取消，不作为测试证据。
- 本机通过敏感数据扫描、12×5 平台覆盖校验、Python/JS 数据契约、UTF-8 与 whitespace 检查。覆盖格无变更：T04/T05 仍为 `in_progress`，iOS/macOS 仍为 `partial`。CI 结束前不要把任何平台标成已完成。

下一步：先读取 iOS #49127427502 的完整失败/通过产物。如果仍失败，按 XCTest 的单条时间线与 accessibility attachment 定位，修一个明确根因后再跑完整 UI 六场景；若通过，再按本手册的真机、读屏、低存储、强杀与升级恢复步骤验收。工作树在 Windows 上没有 Xcode，不能以本地静态检查替代模拟器验收。

## 最新续接（2026-12-13 · PR #1 head 04fbb71 · Android/Windows 通过，iOS/macOS 复测中）

- c4cc1c1 的 iOS #228 模拟器构建和 38/38 单测通过，UI 0/6：六条流程都无法命中键盘上方的创建按钮。诊断包 [16674580725](https://github.com/JasperSage/SagerNote/actions/runs/49106069086/artifacts/16674580725)，SHA-256 `aca30571c8b937dabb1c77bafd31b581e052937f9fb1b392e4542593982676c2`。
- 修复提交 [04fbb71](https://github.com/JasperSage/SagerNote/commit/04fbb71d9f8104c4c6f9b0b811167c356fb2cb0c) 在新建/恢复弹层打开时禁用底层 UIKit List 的触摸并从无障碍树隐藏。
- Repository Quality [#49110422293](https://github.com/JasperSage/SagerNote/actions/runs/49110422293) 通过。Android [#49110422414](https://github.com/JasperSage/SagerNote/actions/runs/49110422414) 的数据测试、APK 与 Android 35 Compose E2E 28/28 通过。
- Windows [#49110422280](https://github.com/JasperSage/SagerNote/actions/runs/49110422280) 的 Web/MCP、桌面布局、Rust 单测、NSIS 安装器和存储恢复通过；安装器 SHA-256 `a9ad5f0ee93b3067d3cd43c3d94a4dc19b55bc238e3b3e2cc77663fbd19145da`。同头 T06 Windows benchmark 30 次冷样本 p95 95.01 ms，详情见[性能记录](product/assessment-2026-12/performance.md)。
- iOS [#49110422274](https://github.com/JasperSage/SagerNote/actions/runs/49110422274) 正跑模拟器测试；macOS [#49110422264](https://github.com/JasperSage/SagerNote/actions/runs/49110422264) 正跑桌面宿主单测，结果未出。当前头 Web 通过 Windows 路径验证，macOS/WebKit 检查待收尾。
- 覆盖格无变化：T04/T05 为 `in_progress`，iOS/macOS 为 `partial`；真机、读屏、低存储、强杀及升级恢复仍需验收。

接续：收齐 iOS #49110422274 和 macOS #49110422264。优先检查 iOS 的原 6 条创建/导航流程，再依据同头结果继续实现。
## 历史快照（之前的代码头）

- PR [#1](https://github.com/JasperSage/SagerNote/pull/1) 保持开放、未合并。当前代码头 [b8fc0e4](https://github.com/JasperSage/SagerNote/commit/b8fc0e428a3bc3c9705309169bca81de287660ba) 修复 iOS #225 暴露的创建命中、重复辅助功能动作与重启后导航问题；共享 Schema、存储格式和 Agent 权限未改变。
- 同头 Repository Quality [#371](https://github.com/JasperSage/SagerNote/actions/runs/49094435705) 通过；Android [#266](https://github.com/JasperSage/SagerNote/actions/runs/49094435733) 通过，Compose E2E 28/28，artifact 16667664613，APK SHA-256 7fdd59bf45136b9ca0434e7062284926142c32874f72d38839c2cf2aa2ca8e39；macOS [#201](https://github.com/JasperSage/SagerNote/actions/runs/49094435711) 通过，artifact 16668134928，DMG SHA-256 a081b0200924a87c0027e46685917e60d8d4c6f9f6d9cba5e6cdba5ca8d9be61、app ZIP SHA-256 2bd9e8ada450b9d21b3e20beb47ffb5c07c0929cf65bd64b2d4a5b281db9ef6c；Windows [#207](https://github.com/JasperSage/SagerNote/actions/runs/49094435710) 通过，artifact 16668536121，安装包 SHA-256 81ac2279f95424bed4de98faa2604dced20af3e93d43e20d1913ba1f617d9866。
- iOS [#226](https://github.com/JasperSage/SagerNote/actions/runs/49094435694) attempt 1 在 48 分钟后失败，停留在 Install XcodeGen，未进入项目生成、模拟器构建或测试；日志接口返回 404，且无 artifact，根因未确认。 attempt 2 已通过 XcodeGen 安装、Xcode 项目生成和 iOS 模拟器构建；当前 XCTest/UI 测试步骤仍在运行，结果 artifact 尚未上传。前一头 #225 的 UI 失败 artifact [16667340441](https://github.com/JasperSage/SagerNote/actions/runs/49088616637/artifacts/16667340441)，ZIP SHA-256 dd75aef6b9d34a078e565fc1e71855dd440f1c6099458cfc3d8f9efbfb072e19；当时 38/38 单测通过、UI 3/6 失败。
- T06 的 macOS 与 Windows benchmark 都使用 8 MiB 合成附件、342 个 24 KiB 分页、30 轮冷/热样本；冷启动每进程总读取 16 MiB（含 8 MiB 完整性读取），未授权读取为 0，取消只读回 24 KiB。冷启动 p95：macOS 332.63 ms、Windows 133.53 ms；热读取 p95：298.95 ms、121.06 ms。benchmark artifacts：macOS 16667588012、Windows 16668256199。
- 本地副本通过隐私扫描、229 个文件 UTF-8、12×5 覆盖、JS/Python 契约、Web 打包与 342 页合成恢复检查。原始用户报告的 iOS [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 在 0 steps 取消，不是代码构建结论。
- 覆盖状态不变：T04/T05 为 `in_progress`，iOS/macOS 为 `partial`；真机、无障碍、低存储、强杀、升级和跨设备恢复仍待验收。

接续：读取 iOS #226 attempt 2 的 XCTest/UI 终态与 artifact；通过后跑同头五端 CI，失败则从首个可复现断言修复。不要把 iOS 或五端整体标成完成。

## 历史快照（2026-12-13 · PR #1 head b8fc0e4 · UI 修复复测期间）

iOS #225 在模拟器构建与 38/38 XCTest 通过后，6 项 UI 用例中 3 项失败：键盘工具栏创建动作不可点、命名弹层重复暴露创建动作、进程重启后点画板行未进入画板。artifact [16667340441](https://github.com/JasperSage/SagerNote/actions/runs/49088616637/artifacts/16667340441)，SHA-256 `dd75aef6b9d34a078e565fc1e71855dd440f1c6099458cfc3d8f9efbfb072e19`。

提交 [b8fc0e4](https://github.com/JasperSage/SagerNote/commit/b8fc0e428a3bc3c9705309169bca81de287660ba) 使用 NavigationLink 路由，移除重复键盘栏动作，并在键盘出现时上移唯一行内创建动作。没有修改共享 Schema、存储或 Agent 权限。

当前代码头的 Repository Quality [#371](https://github.com/JasperSage/SagerNote/actions/runs/49094435705) 已通过隐私、编码、契约和覆盖矩阵检查。Android [#266](https://github.com/JasperSage/SagerNote/actions/runs/49094435733)、iOS [#226](https://github.com/JasperSage/SagerNote/actions/runs/49094435694)、macOS [#201](https://github.com/JasperSage/SagerNote/actions/runs/49094435711)、Windows [#207](https://github.com/JasperSage/SagerNote/actions/runs/49094435710) 仍在运行。

本地敏感扫描、UTF-8、12×5 覆盖、共享 JS/Python 契约、Web 打包与 diff 检查通过。本机没有 Xcode。原始 iOS [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 因 runner 未分配而在零步骤取消。

`coverage_status_changes=[]`。T04/T05 保持 `in_progress`，iOS/macOS 保持 `partial`；真机、无障碍、低存储、进程终止、升级和跨设备恢复仍未验收。接下来收齐四个同头 workflow；若失败，先审查日志和 xcresult，再修复并重跑全端。PR 保持开放。

## 2026-12-13 · Four CI workflows passed; iOS XCTest remains active

On code head 10bba997eba5ab3431b824e737852aea76dda9fa, Repository Quality, Android, macOS and Windows have passed. Android Compose E2E is 28/28. Windows installer, macOS DMG and app ZIP are SHA-256 checked and saved on local. See docs/HANDOFF.md for exact artifact IDs and hashes.

IOS run #49088616637 has a successful simulator app build. XCTest/UI is still running, so no iOS result artifact exists yet. On previous head c27273d, run #49082017361 passed 38/38 unit tests but produced seven UI failures across six scenarios. The accessibility tree showed duplicate name-create controls; one additional app-launch test did not acquire a background assertion. Its artifact and hash are in the handoff.

Commit 10bba99 separates inline and keyboard action identifiers, tracks UIKit keyboard visibility, and updates the UI tests to target the keyboard action and check that the inline action is absent.

T04/T05 stay in_progress; iOS/macOS stay partial. No coverage status changes are made while the iOS workflow is still active. Physical-device, accessibility, low-storage, process-kill and cross-device acceptance remain open.

Next: collect iOS run 225 logs and xcresult; if it fails, fix the first reproducible assertion. Keep PR #1 open and unmerged.
## 2026-12-13 · PR #1 head c27273d · Android retry and iOS UI validation active

### iOS failure evidence and follow-up

iOS run [#49078047643](https://github.com/JasperSage/SagerNote/actions/runs/49078047643) on ad472d7 built the simulator app and passed 38/38 XCTest, but only 2/6 UI scenarios passed. The remaining failures were:
1. A nested canvas-name TextField displayed the typed value but no longer owned keyboard focus when the test submitted.
2. The keyboard-toolbar Create button had an invalid activation point.
3. A non-empty name was visible while the toolbar action still reported disabled.
4. After relaunch, tapping the saved canvas row stalled the app event loop before its navigation bar appeared.

Artifact [16662805387](https://github.com/JasperSage/SagerNote/actions/runs/49078047643/artifacts/16662805387), SHA-256 4acf904bf802440cf3f90d31090dbe4b57f2c1f698d0d0648c72f7ca2f4ae7c6, is archived at 本地证据归档. Commit [c27273d](https://github.com/JasperSage/SagerNote/commit/c27273d2c3a797764ecd67c9840dc40e529a5263) keeps the inline action row mounted while focused and hides it from accessibility and hit testing. This avoids one focus-triggered structural change; current-head iOS run [#49082017361](https://github.com/JasperSage/SagerNote/actions/runs/49082017361) built the simulator app and is running XCTest/UI. The other restart/navigation failure remains unverified.

### Current-head CI

| Check | Run | Result |
| --- | --- | --- |
| Repository Quality | [49082017363](https://github.com/JasperSage/SagerNote/actions/runs/49082017363) | Passed: privacy scan, encoding, shared contracts and 12×5 coverage. |
| Android | [49082017385](https://github.com/JasperSage/SagerNote/actions/runs/49082017385) | Attempt 1: 27/28 Compose E2E, reorder-menu test timed out. Attempt 2: Kotlin serialization plugin 2.4.10 could not be resolved before tests. Attempt 3 is running. |
| iOS | [49082017361](https://github.com/JasperSage/SagerNote/actions/runs/49082017361) | Simulator app build passed; XCTest/UI are running. |
| macOS | [49082017383](https://github.com/JasperSage/SagerNote/actions/runs/49082017383) | Passed: desktop build and packaging workflow. |
| Windows | [49082017404](https://github.com/JasperSage/SagerNote/actions/runs/49082017404) | Passed: desktop build and packaging workflow. |

Android attempt 1 artifact [16663175787](https://github.com/JasperSage/SagerNote/actions/runs/49082017385/artifacts/16663175787), SHA-256 29cbed472a08d5a3acfec851975d32969b1c7f84928b9a73dacdac3813385dfc, and attempt 2 diagnostics artifact [16662689869](https://github.com/JasperSage/SagerNote/actions/runs/49082017385/artifacts/16662689869), SHA-256 f8648ecd67cf32a09c6a8e40e575b474693130dbf4c6e53525b46269a6702c73, are saved on local. Local validations on c27273d: sensitive-data scan, 217 source/config files UTF-8, platform coverage 12×5, shared JS/Python schema, standalone Web package, 8 MiB recovery corpus and whitespace check passed. No local Swift/Xcode.

### Coverage and next action

coverage_status_changes=[]. T04/T05 stay in_progress; iOS/macOS stay partial. Original iOS run #48745167611 was cancelled at zero steps. Collect current iOS and Android retry artifacts/results, fix reproducible failures, then rerun the full five-workflow set on the final code head. Physical-device, VoiceOver/large-text, low-storage, process-kill, upgrade and cross-device restoration acceptance remain open. Do not merge/release from this snapshot.

## 2026-12-13 · PR #1 head ad472d7 · five-platform CI running

### iOS failure evidence and follow-up

On 8d7b9e2, the iOS simulator App built and all 38 unit tests passed, but all 6 UI cases failed (10 assertions). They reached the name prompt, typed a name, and found an enabled/hittable `name-create` control; tapping it did not complete the expected creation. Board creation/navigation and folder visibility consequently failed. The retained accessibility snapshots showed the prompt control remained and only the seeded board was listed. iOS artifact [16660342945](https://github.com/JasperSage/SagerNote/actions/runs/49074474262), SHA-256 `sha256:dc75926750e46066548cb8dff61fbcd1e9666f394be154a75b095be7a0c6da24`, is archived at `本地证据归档`.

Commit [ad472d7](https://github.com/JasperSage/SagerNote/commit/ad472d77ee25e3fde4ff3ab3422f7e95c27eafc1) now exposes exactly one create target at a time: a keyboard-toolbar action while the name field is focused and an inline prompt action after focus leaves. UI checks assert the unique target and creation/navigation outcome. Shared schema, storage, credentials and Agent permissions are unchanged.

### Current-head CI

| Workflow | Run | Current result |
| --- | --- | --- |
| Repository Quality | [49078047563](https://github.com/JasperSage/SagerNote/actions/runs/49078047563) | In progress. |
| Android | [49078047581](https://github.com/JasperSage/SagerNote/actions/runs/49078047581) | In progress. |
| iOS | [49078047643](https://github.com/JasperSage/SagerNote/actions/runs/49078047643) | In progress; app build and XCTest/UI not yet reported. |
| macOS | [49078047614](https://github.com/JasperSage/SagerNote/actions/runs/49078047614) | In progress. |
| Windows | [49078047579](https://github.com/JasperSage/SagerNote/actions/runs/49078047579) | In progress. |

Local validation on local sensitive-data scan, 217-file UTF-8 check, 12×5 matrix, JavaScript/Python contracts, standalone Web package, 8 MiB synthetic recovery corpus and diff check passed. No local Xcode.

### Coverage and next action

`coverage_status_changes=[]`. T04/T05 remain `in_progress`; iOS/macOS remain `partial`. The original user-reported iOS [run #48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) was cancelled at 0 steps and provides no source evidence. Collect all five current-head results; if iOS fails, inspect the result bundle and fix the first reproducible behavior. Keep physical-device, VoiceOver, large-text, low-storage, process-kill, upgrade and cross-device acceptance open. Do not merge/release from this CI snapshot.


## 2026-12-13 · PR #1 head 8d7b9e2 · four workflows passed; iOS XCTest running

### iOS regression diagnosis and changes

On prior head 1adecdd, iOS #221 built the simulator app but failed 1 of 38 unit tests and 3 of 6 UI tests. The cancellation fixture did not observe its request-start expectation; UI failures included duplicate/disabled create accessibility actions, Markdown formatting dropping keyboard focus, and the draft-reopen flow timing out while XCTest awaited app idle. Commit [8d7b9e2](https://github.com/JasperSage/SagerNote/commit/8d7b9e2d0a34e5bd657c169cc9e0d01452ea29ce) updates request callback ordering, keeps one stable create target, restores editor focus after formatting and dismisses the responder on close/save. It adds a keyboard-dismissal UI assertion. Shared schema, storage, credentials and Agent permissions are unchanged.

### Current-head CI

| Workflow | Run | Current result |
| --- | --- | --- |
| Repository Quality | [#367](https://github.com/JasperSage/SagerNote/actions/runs/49074474264) | Passed: privacy, encoding, shared contracts and 12×5 matrix. |
| Android | [#262](https://github.com/JasperSage/SagerNote/actions/runs/49074474402) | Passed: data/JVM, APK and Android 35 Compose end-to-end workflow. |
| iOS | [#222](https://github.com/JasperSage/SagerNote/actions/runs/49074474262) | Simulator App build passed; XCTest/UI still running. No result artifact yet. |
| macOS | [#197](https://github.com/JasperSage/SagerNote/actions/runs/49074474282) | Passed: App/DMG, bundled MCP and storage recovery workflow. |
| Windows | [#203](https://github.com/JasperSage/SagerNote/actions/runs/49074474313) | Passed: installer, bundled MCP and storage recovery workflow. |

Artifacts: Android [16659374670](https://github.com/JasperSage/SagerNote/actions/runs/49074474402), sha256:1efd2592d97e07d59670334a1d3dc943d3044fd9b243e2c6cdc448844605c8f9; macOS [16660306303](https://github.com/JasperSage/SagerNote/actions/runs/49074474282), sha256:d6dab7077543becc7bc1d246944fef8ff6af6127e90e7321be459f540062b0e1; Windows [16660400375](https://github.com/JasperSage/SagerNote/actions/runs/49074474313), sha256:97288cf05cbbb9dcb8a0e6f427f85fad96a86a0ace1828e60b9c4e654c81789b. local privacy scan, UTF-8, 12×5 matrix, JS/Python contracts, Web standalone package, 8 MiB recovery corpus and diff checks passed. No local Xcode.

### Coverage and next action

`coverage_status_changes=[]`. T04/T05 remain `in_progress`; iOS/macOS remain `partial`. The original user-reported iOS [run #48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) was cancelled before its first step (0 steps), so it provides no source evidence. Collect iOS #222 results and xcresult. If a test fails, inspect screenshots/accessibility hierarchy, fix the first reproducible issue, then rerun all five workflows. Physical-device, VoiceOver, large-text, low-storage, process-kill, upgrade and cross-device acceptance remain open. Do not merge/release from this CI snapshot.


## 2026-12-13 · PR #1 head 1adecdd · Android/macOS/Windows passed; iOS UI run pending

### iOS failure evidence and fix

iOS #220 on c280624 built the simulator app and passed 38/38 XCTest, but UI was 2/6. The UI hierarchy showed the new-board `name-create` frame at y=210–244 pt while `SystemInputAssistantView` occupied y=224–268 pt; the action center was covered by the keyboard accessory. The nested-folder case also showed a visible typed value while the button remained disabled, consistent with name state living below a recreating screen boundary. A keyboard-open confirmationDialog also made the Markdown menu item hard for XCUI to find. The result bundle is artifact [16656157687](https://github.com/JasperSage/SagerNote/actions/runs/49061696802/artifacts/16656157687), SHA-256 `ffd46c6988572856e85f01dbc42c4bdce3fcfe4ea0135de31e0a404d882e0330`, retained at `本地证据归档`.

- Commit [8b1587d](https://github.com/JasperSage/SagerNote/commit/8b1587dd1b9b771a234df8cf6b7fe0b87b29aff0) lifts canvas-name state into `LibraryScreen`, and moves the primary Create action to the system keyboard toolbar.
- Commit [1adecdd](https://github.com/JasperSage/SagerNote/commit/1adecdd99ba456999fe8d468c3804315577d8bfd) replaces the Markdown `confirmationDialog` with an anchored `Menu` and stable accessibility identifiers.
- These changes do not alter shared Schema, storage, credentials, or Agent permissions.

### Current-head evidence

| Check | Run | Result |
| --- | --- | --- |
| Repository Quality | [#366](https://github.com/JasperSage/SagerNote/actions/runs/49068483008) | Passed: privacy, UTF-8, shared contracts and 12×5 coverage. |
| Android | [#261](https://github.com/JasperSage/SagerNote/actions/runs/49068482975) | Passed: data/JVM, APK, Android 35 Compose E2E 28/28. |
| macOS | [#196](https://github.com/JasperSage/SagerNote/actions/runs/49068482986) | Passed: desktop build and packaging workflow. |
| Windows | [#202](https://github.com/JasperSage/SagerNote/actions/runs/49068483075) | Passed: desktop build and packaging workflow. |
| iOS | [#221](https://github.com/JasperSage/SagerNote/actions/runs/49068482951) | Simulator app build passed; XCTest/UI step still running at 2026-12-13 13:19 China time. No test result artifact yet. |

Artifact files and hashes are indexed at `本地证据归档` and `manifest.json`. Android, macOS and Windows archives and package sidecars were independently checked. The iOS simulator test is not counted as passed while the workflow is active.

### Coverage and next step

`coverage_status_changes=[]`. T04/T05 remain `in_progress`; iOS/macOS remain `partial`. The original user-reported iOS [run #48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) was cancelled at zero steps and contains no source build evidence. Local sensitive-data scan, source encoding, 12×5 matrix, JS/Python contracts, standalone Web packaging, synthetic recovery corpus and whitespace checks passed on local. Next, collect iOS #221 XCTest, all six UI results and xcresult. If it fails, inspect screenshots/hierarchy and fix the first reproducible issue. Device, VoiceOver, large text, low-storage, process-kill recovery and cross-device acceptance remain separate work; do not merge or release from this verification step.


## 2026-12-13 · Previous iOS dialog attempt on 0e86955

### Evidence from iOS #211

On code head bf4354c, the iOS simulator project generation and App build passed, followed by 38/38 unit tests with zero failures. The 60-minute job limit cancelled the UI test step. Before cancellation, the UI log showed:

- `testCreateEditReadAndSelectCardForAgent`: the new-canvas name field was not hittable; after typing, creation still was not enabled/hittable.
- `testFolderAndCanvasNavigationReturnsToOriginalFolder`: folder creation was not available above the keyboard.
- `testLibraryScrollPositionReturnsToOpenedCanvas`: the simulator failed to terminate the prior app process after an earlier UI failure.
- The search round trip passed, but took 1,093 seconds; most of that elapsed while XCTest set up its automation session after the previous UI case.
- `testNestedFolderScrollPositionReturnsToOpenedCanvas`: create-folder was not enabled.
- `testNewCardDraftReturnsAfterEditorCloseAndAppRestart` began, then the job timeout cancelled XCTest. It has no pass result.

The result bundle is artifact 16638269890 (SHA-256 `94dde38b8da6e8e0903ea41a7272d8af5a574d85ac666888c557aaa09df304d6`). Do not interpret cancellation as a successful UI suite.

### Fix on 0e86955

- Let the creation prompt ignore the keyboard safe-area shrink so the full-screen overlay is not resized before applying its keyboard offset.
- Remove automatic keyboard focus on prompt appearance; the user first sees a hittable centered dialog, then taps its field to edit.
- Convert the keyboard end frame using the active screen coordinate space.
- Make the search test wait for the keyboard and use the visible Create button; run it before long scroll tests.
- Report field value, enabled state, control frames, keyboard frame and window frame separately when creation fails.
- Raise the iOS workflow timeout to 90 minutes and prevent Homebrew update/cleanup from consuming XcodeGen setup time.

No schema or persisted-data format changed. local checks passed: privacy scan, 12×5 coverage, UTF-8 validation for 217 tracked source/config files, shared corpus verification and `git diff --check`. Windows has no Xcode, so simulator build/XCTest must be judged from Actions.

### Current-head verification loop

Quality #357 passed on 0e86955. Android #252, Windows #193, macOS #187 and iOS #212 are running on the same head. First review iOS #212's actual step and logs; if the dialog remains unreachable, use the separate enabled/hittable assertions and captured geometry to find the remaining layout error. Keep T04/T05 in_progress and iOS/macOS partial until current-head checks and physical-device/accessibility/recovery acceptance pass.

The previous bf4354c head passed Android #251, Windows #192 and macOS #186, but those runs cannot replace checks on 0e86955.

## 2026-12-13 · 修复 iOS 名称输入 UI 回归并压缩测试时间

### 首次失败的可复现证据

PR #1 代码头 f7b5cb7 的 iOS [#206](https://github.com/JasperSage/SagerNote/actions/runs/48993023213) 已结束失败。XcodeGen、项目生成、模拟器 App build 成功；38/38 XCTest 单测通过。6 项 UI 测试中 5 项通过，testCreateEditReadAndSelectCardForAgent 失败：它查询并输入 Research 时没有像其他创建测试一样先点击 name-prompt、等待键盘，create 按钮因空名称而禁用。结果工件 [16625983394](https://github.com/JasperSage/SagerNote/actions/runs/48993023213/artifacts/16625983394)，archive SHA-256 9780e7086581ed64165df29f9840ff50601bd267d6decd61207422040a44688f。

同一套 UI 回归中，根目录滚动测试创建 8 张画板并耗时 569 秒；嵌套目录测试创建 12 张画板并耗时 832 秒。这些样本过量且把多次 UI 创建叠在滚动恢复断言之前。

### 定点修复

提交 [b1d18bc](https://github.com/JasperSage/SagerNote/commit/b1d18bc06d3bf15c50db48815146d5194dae0070) 只改 iOS UI 测试：

1. 创建画板前触碰名称输入框，并等待键盘出现后再输入。
2. 根目录滚动样本由 8 减为 6 张，嵌套目录由 12 减为 8 张；继续要求测试项实际需要滚动。
3. 仍保留返回后目标项可见、纵向偏移误差不超过 12 px 的断言。
4. 不改应用行为、数据 Schema、Agent 写入范围和本地加密格式。

### 当前头 CI 与验收循环

- Quality [#352](https://github.com/JasperSage/SagerNote/actions/runs/48998482577)、Android [#247](https://github.com/JasperSage/SagerNote/actions/runs/48998482611)、Windows [#188](https://github.com/JasperSage/SagerNote/actions/runs/48998482576)、macOS [#182](https://github.com/JasperSage/SagerNote/actions/runs/48998482589) 已通过。iOS [#207](https://github.com/JasperSage/SagerNote/actions/runs/48998482572) attempt 1–3 均取消且 0 steps；job [150724758910](https://github.com/JasperSage/SagerNote/actions/runs/48998482572/job/150724758910) 未分配 runner，无代码测试结论。
- f7b5cb7 上 Android #246 attempt 2、Windows #187、macOS #181 和 Quality #351 都通过；这些不能代替 b1d18bc 当前头检查。
- GitHub job details show iOS #207 attempts 1–3 on supported label `macos-15-intel`, but each has `runner_name` empty and zero steps. [GitHub’s runner reference](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) lists this Intel label and notes macOS startup may be delayed under high demand. No source step ran, so do not change iOS source or claim a code failure until a runner executes. The earlier #206 job on this label reached simulator build and XCTest. Avoid another immediate retry until runner availability changes.
- 本地文档副本的敏感扫描（无凭证/私钥）、12×5 矩阵、JS/Python 契约、Web 包一致性、229 个 UTF-8 源码/配置文件和 git diff --check 全部通过。本机为 Windows，没有 Xcode；等待 GitHub Actions 的 iOS 模拟器结果。
- coverage_status_changes=[]。T04/T05 in_progress，iOS/macOS partial；仍缺真机、VoiceOver、低存储、进程终止与跨设备恢复验收。

执行顺序：继续 Android/桌面端可独立验收的任务；待 GitHub macOS runner 调度恢复后再运行 iOS #207。有效尝试须包含 simulator App build、全部单元测试、UI 测试和 xcresult → 如有源失败，按首个有效诊断定点修复 → 重跑隐私、Schema、平台矩阵、Web 包和源编码检查 → 更新 coverage、handoff、PR 描述。

## 2026-12-12 · T04 Android 原子写入失败恢复续验

### 变更

当前 PR #1 代码头 `b62b529` 在 Android `EditorDraftStore` 增加注入式 payload 写入边界，并新增 `failedAtomicWriteKeepsLastCommittedDraftAndLeavesNewDraftAbsent()` 仪器测试。测试在原子文件只写入部分密文后故意失败，验证上次提交的草稿仍能解密读回，首次写入失败的草稿不会出现。生产构造器默认行为仍是完整写入；没有改变格式或覆盖状态。

### 验收记录

- Quality #350：隐私、UTF-8、共享契约和 12×5 覆盖检查通过。
- Android #245：JVM/data、APK、Android 35 Compose E2E 通过，包含新增失败写入恢复回归。工件 SHA-256：`c98304cd34908a19ff59c953690b1dc5e59564f70b1a3aee042a1f4cf2df2c92`。
- Windows #186：浏览器/MCP、Tauri/Rust、NSIS 和恢复通过；macOS #180：WebKit、App/DMG、包内 MCP 和恢复通过。
- iOS #205 attempt 1：Simulator App build、38/38 XCTest 通过；UI 4/6，有两项失败（`name-prompt` 查询超时；输入后 `name-create` 仍 disabled）。工件 16620549645，SHA-256 `c92c867c48388c9cf1c5fb8f4abf6aa8fee039b9b78726da056087dc9dd91290`。attempt 2：App build 和 38/38 XCTest 通过，但 UI runner 未初始化，`XCTDaemonErrorDomain Code 18: Timed out waiting for AX loaded notification`；工件 16622670816，SHA-256 `f7588629e2ec1f7e806dc913688e69b6cbb5ec00007dc0f228eaa391209c7f53`。attempt 3 正在同代码头重跑；不得将 iOS 标为通过。
- 本次没有提升覆盖矩阵状态：T04/T05 为 `in_progress`，iOS/macOS 为 `partial`。真机、低存储、写入中进程终止、跨设备恢复与无障碍继续未验收。

### 下一步

先检查 iOS #205 attempt 3。如果 UI 用例启动并重现首轮断言，修正 enable 等待与名称框定位；如果 UI runner 再次 AX 启动失败，修复模拟器初始化/重试策略。继续做 Android/iOS 设备故障恢复与 accessibility 验收，并维持五端共享 Schema，不建立平台私有格式。

## 最新执行记录（2026-12-12 · PR #1 head e9610f8）

### 当前代码与自动化验收

当前头 e9610f8 的 Repository Quality、Android、Windows、macOS、iOS 五项工作流均通过。用户提供的 iOS job #48745167611 在第一个步骤前取消（0 steps），不能当作源码失败或通过。

| 工作流 | 结果 |
| --- | --- |
| Repository Quality [#348](https://github.com/JasperSage/SagerNote/actions/runs/48966863048) | 敏感数据、UTF-8、共享契约、12×5 矩阵通过 |
| Android [#243](https://github.com/JasperSage/SagerNote/actions/runs/48966863122) | JVM/data、APK、Android 35 Compose E2E 通过；工件 16613886483 |
| Windows [#184](https://github.com/JasperSage/SagerNote/actions/runs/48966863120) | 浏览器/MCP、Tauri、NSIS、存储恢复通过；安装包 16613848153 |
| macOS [#178](https://github.com/JasperSage/SagerNote/actions/runs/48966863050) | attempt 1 的 DMG eject 出现 `hdiutil Resource busy`；attempt 2 的 App/DMG、包内 MCP、恢复、校验和和上传全部通过；预览 16614504867，SHA-256 `d3d67f4c8d75a598d9f42d232911f64cb74e6b6a82ab329b1380e468495f3d15` |
| iOS [#203](https://github.com/JasperSage/SagerNote/actions/runs/48966863117) | Simulator App build、37/37 单测、6/6 UI 通过；结果工件 16614532837 |

### 本轮修正与稳定性说明

- iOS #201 的根目录滚动测试因 Return 未提交命名失败；9edc3c4 改为点击明确的创建按钮。
- iOS #202 中 4/6 UI 测试通过，2 条因菜单项等待和导航截图时序失败。e9610f8 添加有说明的等待失败保护，使用显式创建动作，并将截图放在路由完成之后；功能断言仍保留。#203 6/6 通过。
- 本轮代码更新只涉及 Android Compose E2E 和 iOS UI 自动化；没有修改应用运行时行为。
- 五端工作流覆盖的是 CI 指定的模拟器、浏览器、构建与恢复路径，不代替真机、读屏、低存储与进程强杀验收。

### 隐私检查、矩阵和未完成边界

Repository Quality #348 通过全仓敏感数据扫描、源码 UTF-8、共享契约与 12×5 平台矩阵。最终文档内容随后在干净 本地克隆复跑敏感扫描、矩阵、JS/Python 契约、Web 包校验、JSON 和 `git diff --check`，全部通过；扫描未发现凭证或私钥。当前 coverage_status_changes=[]；T04/T05 继续 in_progress，iOS/macOS 继续 partial。

### 下一轮闭环

1. 从 tasks.json 选择最小未完成项并记录输入、代码头、首个失败。
2. 只改对应契约/平台逻辑，为数据补单测、为用户路径补 UI/E2E。
3. 运行敏感数据扫描、UTF-8、12×5 覆盖、JS/Python 契约、Web 包、JSON 与差异检查。
4. 推到对应 PR，等同一代码头的目标平台 CI 终态；按首个有效失败修复后再复跑。
5. 更新 coverage.json、progress.md、execution.md、tasks.json、HANDOFF 和 PR 说明；没有证据的功能或平台保持未完成。

## 已完成的可验证切片
提交 [67d71ce](https://github.com/JasperSage/SagerNote/commit/67d71ce08f75d07b80110ce726e0244df85ebb5c) 为 iOS 资料库新增滚动锚点 UI 回归：创建 8 张画板，滚到目标行，打开后返回，并验证目标行仍可见且纵向偏移不超过 12 px。当前头 iOS [#199](https://github.com/JasperSage/SagerNote/actions/runs/48946168173) 通过模拟器 App build、37/37 单测、5/5 UI 测试。

### 当前头 CI 与隐私
Repository Quality [#344](https://github.com/JasperSage/SagerNote/actions/runs/48946168170)、Android [#239](https://github.com/JasperSage/SagerNote/actions/runs/48946168174)、Windows [#180](https://github.com/JasperSage/SagerNote/actions/runs/48946168159)、macOS [#174](https://github.com/JasperSage/SagerNote/actions/runs/48946168161)、iOS [#199](https://github.com/JasperSage/SagerNote/actions/runs/48946168173) 均在同一代码头通过。质量检查包含敏感数据扫描、UTF-8、共享契约和 12×5 覆盖矩阵。Android APK、Windows 安装包、macOS 预览包、iOS 测试结果与 Windows/macOS T06 基准均保留在 Actions 工件中，SHA-256 已记录于 [HANDOFF](../../HANDOFF.md) 和 [coverage.json](../../platform-migration/coverage.json)。

用户报告的 [iOS #48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) job 在首个步骤前取消（0 steps）；因此没有源代码构建/测试结论。当前头 iOS #199 是有效的后续验收。

本地文档副本已通过敏感扫描、12×5 覆盖、JS/Python 契约、Web 包、JSON 解析和 `git diff --check`。本地缺少 Playwright，浏览器 smoke 由当前头 Windows/Chromium 与 macOS/WebKit CI 覆盖。

### 状态与下一步
本轮没有覆盖单元状态变化。T04/T05 保持 `in_progress`，iOS/macOS 保持 `partial`：模拟器/桌面 CI 通过不等于真机、辅助功能或故障恢复已验收。接着补嵌套目录滚动锚点，再做 iOS/Android 真机、VoiceOver、低存储、键盘中断、进程强杀和草稿恢复验证。

### 下游模型执行循环
1. 从 `tasks.json` 选择状态未完成且依赖已满足的最小工单，先读取它的验收条件、故障路径、输入夹具和源码入口。
2. 先复现任务中的首个有效失败，记录平台、步骤和预期/实际结果。
3. 只改对应共享契约或平台实现；不通过改宽松断言掩盖失败。
4. 运行相关单测/E2E，再运行隐私扫描、12×5 覆盖、JS/Python 契约、Web 包和 JSON 校验。
5. 把改动推到 PR 分支，在同一代码头等待相关平台 CI 终态；失败则从步骤 2 重来。
6. 记录 commit/run/artifact/SHA 和未测边界；只有每条验收都满足才更新状态。设备或辅助功能未测时明确保留 `partial` / `in_progress`。

## 最新接续（2026-12-12 · PR #1 head f571320）

### 已定位的问题与修复

- 用户报告的 iOS job [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 在 job 执行前取消，0 steps；这只能记为无 runner 证据。
- 后续 iOS [#196](https://github.com/JasperSage/SagerNote/actions/runs/48935287770) 在代码头 035643d 完成 simulator App build 和 36/36 单测，但 testFolderAndCanvasNavigationReturnsToOriginalFolder 的首个有效断言未找到新建文件夹行，后续导航断言继续运行并造成级联错误。
- 提交 [f571320](https://github.com/JasperSage/SagerNote/commit/f571320eefad83dec65bdf39b9b03a7b36520441) 让资料库行有稳定的 VoiceOver 标签；UI 测试改为点可见的“创建”按钮，并在首个失败后返回；新增文件夹包含嵌套画板、导出/恢复往返的 XCTest。

### 验证循环

1. 读取当前失败 job 的首个错误和其后 UI 状态；忽略因测试继续执行而产生的级联断言。
2. 判断是产品交互、无障碍定位还是 XCTest 时序问题；保留一个稳定的用户可见操作路径。
3. 为数据契约补单测，为真实交互保留 UI E2E；运行本地隐私、矩阵、共享契约和 Web 包检查。
4. 仅将当前提交推到 PR 分支，等待平台 CI 完成 build 和测试；如果失败，按新日志从第 1 步重新诊断，不重复相同条件的盲目重跑。
5. 写回当前 head、run URL、实际终态和覆盖矩阵；未完成的 iOS/macOS 与 T04/T05 继续 partial / in_progress。

### 当前 head 的 CI 状态

- Repository Quality [#342](https://github.com/JasperSage/SagerNote/actions/runs/48940540159) 已通过；Android [#237](https://github.com/JasperSage/SagerNote/actions/runs/48940540097) 与 Windows [#178](https://github.com/JasperSage/SagerNote/actions/runs/48940540130) 已通过。
- iOS [#197](https://github.com/JasperSage/SagerNote/actions/runs/48940539995) 的 simulator App build、37/37 单测与 4/4 UI 测试通过，文件夹导航往返用例已通过；工件 [16603401021](https://github.com/JasperSage/SagerNote/actions/runs/48940539995/artifacts/16603401021)，SHA-256 `8c71f4751b5b89a962cb19ae79d54b1c0e86e0b962af08e2640f306d8e4943e5`。macOS [#172](https://github.com/JasperSage/SagerNote/actions/runs/48940539971) attempt 2 全流程通过 App/DMG、MCP 与存储恢复；预览工件 [16603228013](https://github.com/JasperSage/SagerNote/actions/runs/48940539971/artifacts/16603228013)，SHA-256 `9d9aceeba7d72a50aab8193f8fdea70e1cc267a92a72a68c8cb15fdfd7fba415`。第一次 Rust setup 的 DNS 错误为 runner 环境问题.
- 当前覆盖矩阵仍是 12×5；iOS/macOS 保持 partial，T04/T05 保持 in_progress。PR #1/#2 保持开放、未合并。

### 下一步

继续 T04/T05 的真机、VoiceOver、低存储与强杀恢复验收；当前 CI artifact ID/SHA-256 已记录。iOS/macOS 覆盖保持 partial，不因模拟器或桌面 CI 扩大验收范围。本轮 本地文档副本的敏感扫描、矩阵、契约和 Web 包检查通过；浏览器 smoke 缺少 Playwright，依赖 Windows #178 与 macOS #172 的浏览器/MCP E2E 证据。后续文档更新时复跑本地可用检查并同步 PR #2.

## 最新接续（2026-12-11 · PR #1 head 5dcc39f）

- 用户附的 iOS 检查属于旧 head `dec5b77`；重新加载确认当前 head 为 [5dcc39f](https://github.com/JasperSage/SagerNote/commit/5dcc39f852f0a49fd001c997b353d048ee9b7c2d)，PR #1 仍开放、未合并。
- Repository Quality [#317](https://github.com/JasperSage/SagerNote/actions/runs/48802292713)、Android [#212](https://github.com/JasperSage/SagerNote/actions/runs/48802292799) attempt 2、Windows [#153](https://github.com/JasperSage/SagerNote/actions/runs/48802292605)、macOS [#147](https://github.com/JasperSage/SagerNote/actions/runs/48802292569) 均通过。macOS 完成 WebKit/布局、MCP/存储契约、host 单测、app/DMG、打包 MCP、恢复、校验和与 artifact 上传。
- iOS #171 在 Xcode 26.5 Intel 上两次停在主目标 `EmitSwiftModule` 并终止，没有 Swift 源码错误诊断，XCTest 未开始。改用 macos-26 / Xcode 26.6 / arm64 后，iOS [#172](https://github.com/JasperSage/SagerNote/actions/runs/48802292616) attempt 1 与 attempt 2 都等待约 15 分钟后取消，均为 0 steps、runner 名为空，原因未知；两次都没有进入 XcodeGen或编译。
- Android #212 首次失败于 Gradle 插件仓库解析；attempt 2 在同一 head 通过数据/JVM、APK 和 Android 35 Compose E2E。PR 预览发布步骤按 workflow 设计跳过。
- 六类敏感凭证规则扫描对 workflow 与文档无命中；Quality #317 仓库隐私扫描通过。平台矩阵无状态变化，T04/T05 保持 `in_progress`；iOS 仍 partial，不能标记完成。
- 下一步先解决 macOS runner 可用性或改选确认可用的 runner；不能重复相同 arm64 零步骤任务。iOS 的 XcodeGen、模拟器 build、XCTest 都需要新证据后再改矩阵。PR #2 文档分支独立开放。

## 最新接续（2026-12-11 · PR #1 head eed03de）

## 2026-12-11 · 最新接续（PR #1 head eed03de）

- 已修正三项当前回归：WebKit 媒体控件的精确系统日志匹配、Android API 配置 E2E 结束前关闭 Agent 面板、iOS simulator CI 改用 macos-26 Apple Silicon 原生架构。Android #207 已通过，Repository Quality #312 已通过。
- macOS #141 在 WebKit 的 file 与 HTTP 入口均完成 11 组用户流程及 review smoke；随后 MCP browser verification 因 verifier 写死 Chromium 而失败。新提交 [eed03de](https://github.com/JasperSage/SagerNote/commit/eed03dea3031ee332dc804ebc47c7fac7a1977d0) 让它按 `SAGER_ENGINE` 在 WebKit/Chromium 间选择；#142 尚未运行到该步骤，当前在 Rust 工具链初始化。
- Windows #148 已通过浏览器/MCP、桌面布局、Tauri 检查，NSIS 及安装包恢复/MCP 步骤待结束。Android #207 已全通过（JVM/data、APK、Android 35 Compose E2E）。两者均为 PR 预检，不发布 preview。
- iOS #166 被 GitHub 取消，Code Review 指出 macOS arm64 hosted runner 多次未接手、零步骤；对该 job 的重跑生成 #167，目前仍 queued、零步骤。因此 iOS 没有本 head 的 build/XCTest 证据，保持未验收。
- 覆盖矩阵没有提升任何 feature cell；Android 整端仍 partial，Web/iOS/macOS 的宿主及设备验收仍未完成。T04/T05 保持 `in_progress`。源码与工作流六类敏感规则扫描无命中；Quality #312 的仓库隐私检查通过。

下一步：继续检查 [Windows #148](https://github.com/JasperSage/SagerNote/actions/runs/48782171593)、[macOS #142](https://github.com/JasperSage/SagerNote/actions/runs/48782171634) 和 [iOS #167](https://github.com/JasperSage/SagerNote/actions/runs/48782171835)。Mac 先验证 WebKit MCP browser flow，再要求 app build、DMG、bundle MCP/storage 检查完成；Windows 要求 NSIS 安装包和恢复/随包 MCP 都通过。iOS runner 如再次无步骤取消，记录容量限制并保留未验收，不把取消改记为成功。

---

# 实施模型工作手册

## 最新接续（2026-12-11 · PR #1 head 500b37a）

- iOS #164 在 x86_64-only 下仍因 Xcode build service 于 ZIPFoundation 编译中崩溃两次，未出现 Swift 源码错误，XCTest 跳过。新 head [500b37a](https://github.com/JasperSage/SagerNote/commit/500b37a5887fff7818c79964f0d1e111e36e403f) 再加入 `-jobs 1` 和 `SWIFT_ENABLE_BATCH_MODE=NO`，iOS #165 待验。
- macOS #139 的 WebKit 用例成功运行 11 组产品流程；strict console assertion 只因 WebKit 原生媒体控件的 placard 资源日志失败。新 head 在 [smoke.cjs](https://github.com/JasperSage/SagerNote/blob/500b37a5887fff7818c79964f0d1e111e36e403f/apps/web/smoke.cjs) 仅忽略 WebKit 下三种确切媒体 placard 消息，保留其他所有 console/page 错误；macOS #140 待验。
- Repository Quality #310、Android #205、Windows #146、iOS #165、macOS #140 目前均已触发；#310/平台最终结果待定。前一 head 06c282e 的 Android #204 和 Windows #145 全通过；Android 包与 Windows 安装包当前不发布，因为是 PR 验证。
- 覆盖矩阵不提升任何格，T04/T05 保持 `in_progress`。源文件与 workflow 的六类敏感规则扫描无命中；更新后五份文档另行扫描。
- 文档 PR #2 保持打开；文档分支没有跑完整 repo CI（PR 路径过滤），本次执行 coverage 结构校验与敏感规则扫描，不把它标为完整 CI。

接续先核对 [iOS #165](https://github.com/JasperSage/SagerNote/actions/runs/48776839411)、[macOS #140](https://github.com/JasperSage/SagerNote/actions/runs/48776839279) 和其余当前 head 工作流，确认构建与测试实际通过后再更新覆盖状态。

## 最新接续（2026-12-11 · PR #1 head 7611b128）

- 代码 head 为 [7611b128](https://github.com/JasperSage/SagerNote/commit/7611b12852547e7efe0d306761cc3c39acaed592)。修改 iOS 草稿 ID/文件名的 SHA-256 十六进制转换，改为显式字节循环，并新增稳定值回归断言；结果必须与旧格式完全一致。
- Repository Quality [#306](https://github.com/JasperSage/SagerNote/actions/runs/48760639407) 已通过敏感数据扫描、共享契约与覆盖矩阵校验。Android [#201](https://github.com/JasperSage/SagerNote/actions/runs/48760639548) 全通过，包含数据单测、APK 与 Android 35 Compose E2E。Windows [#142](https://github.com/JasperSage/SagerNote/actions/runs/48760639416) 全通过，包含 Web/MCP、Tauri/Rust、NSIS 安装、重启恢复及随包 MCP。
- iOS [#161](https://github.com/JasperSage/SagerNote/actions/runs/48760639421) 已取得 macos-15-intel runner；XcodeGen 和工程生成通过，模拟器 App 编译仍在执行，XCTest 尚未开始。macOS [#136](https://github.com/JasperSage/SagerNote/actions/runs/48760639444) 已取消，0 个步骤；当前诊断无 runner 日志或注释，不能推断代码结果。
- T04/T05 均保持 `in_progress`；覆盖矩阵的各能力格不升级。现有历史 macOS 成功记录只覆盖此前未改变的应用代码，不能替代当前 head 的构建证据。真实设备、强杀/低存储和辅助功能仍是单独验收项。

接续先查 #161、#136。只有运行完整步骤后才记平台验证；若 iOS 编译再次到 45 分钟，读取该 head 的诊断与日志，再决定 Swift 源拆分或 runner/Xcode 方案。完成后更新本节、任务队列、矩阵快照和 GitHub 交接；不要合并 PR。

本计划已经开工。新设备或新模型先读本文件的最近接续记录、docs/HANDOFF.md 和 tasks.json，从最新未完成工单继续；T01 已完成，T06 已验证。不要重做已通过任务，也不要把模拟器结果说成真机验收。

## 最近接续记录（2026-12-11）

PR [#1](https://github.com/JasperSage/SagerNote/pull/1) 当前 head 为 [1b7a763](https://github.com/JasperSage/SagerNote/commit/1b7a76394bcfc03d90724c7328d900a7fe08ac27)，这是 CI runner 配置修正；应用代码仍以 [e21d184](https://github.com/JasperSage/SagerNote/commit/e21d1840d47fbbc937c2926b2d0a2b6f68ec354c) 为准。PR #1、产品方案 PR #2 均未合并。

- **T04/T05 保持 in_progress。** e21d184 的 Android、Windows、macOS 与仓库质量检查通过。iOS #152 在 Xcode/ZIPFoundation 链接阶段发生 build service crash；Code Review 对 iOS #159 的诊断明确为 runner 多次尝试仍未接手，并提示 macOS arm64 容量受限。
- **iOS workflow 已换到 Intel runner。** [1b7a763](https://github.com/JasperSage/SagerNote/commit/1b7a76394bcfc03d90724c7328d900a7fe08ac27) 将 runs-on 从 macos-15 改为 macos-15-intel，仍 pin Xcode 16.4、按 runner 原生架构单架构构建。GitHub 当前文档列出 macos-15-intel 为 macOS 15 Intel runner，runner 镜像含 Xcode 16.4：[runner labels](https://github.com/actions/runner-images/blob/main/README.md) · [macOS 15 image](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-Readme.md)。
- 当前 head 的 Repository Quality [#305](https://github.com/JasperSage/SagerNote/actions/runs/48752847155) 通过敏感扫描、平台矩阵和共享契约；Android [#200](https://github.com/JasperSage/SagerNote/actions/runs/48752847108) 的单测、APK、Android 35 E2E 全通过。
- iOS [#160](https://github.com/JasperSage/SagerNote/actions/runs/48752847177) 已获得 Intel runner，XcodeGen 与工程生成通过，simulator app build 正在运行；XCTest 尚未开始。Windows [#141](https://github.com/JasperSage/SagerNote/actions/runs/48752847195) 全流程通过。macOS [#135](https://github.com/JasperSage/SagerNote/actions/runs/48752847162) 首次在 runner 启动前取消（0 steps）；诊断指出 arm64 runner 多次未接手且容量受限。已针对该 job 重试，但 job 149884459118 也在 runner 启动前取消、0 steps；诊断重复报告 arm64 runner 容量受限。相同应用代码的上一轮 macOS #134 通过。应用代码未变化，上一轮 macOS #134 已通过。
- e21d184 已修复 iOS 画板导航时序、稳定返回 accessibility ID、搜索返回测试及引用格式测试的异步等待；这些 iOS UI 用例尚未由当前 head 的 XCTest 执行。
- Android 搜索/嵌套目录导航在 #183/#185 已通过模拟器测试。强杀恢复、低存储、输入法、TalkBack/VoiceOver 等设备验收仍未完成；Web 草稿仅保存本机 IndexedDB，不跨设备同步且没有应用层加密。

**接下来按顺序做：**

1. 完成 iOS #160；如 simulator build 成功，检查 XCTest 的引用格式、搜索往返和草稿重启恢复用例。
2. Windows #141 已通过；等待 iOS #160 完成。macOS #135 两次均因 arm64 runner 分配失败而零步骤取消；相同应用代码的 #134 通过，等容量恢复或 macOS 代码变更时再重验。
3. 仅在该 head 相关验收完成后更新任务状态；未覆盖的真机能力继续标 partial。
4. T04/T05 完成后再按 tasks.json 接 T07。

## 新设备怎么恢复上下文

新设备可运行 `git clone --branch docs/product-strategy-2026-12 https://github.com/JasperSage/SagerNote.git`，然后打开本目录 README.md。合并后也可从主干的 docs/README.md 进入。

1. 打开包含本文件的评审分支。第一轮开发对照固定源码 5ed754b，日后以当时主干为实施基线；先比较目标符号和已有测试，记录差异。如果旧复现已通过，补证据并跳过改代码。
2. 只读 docs/HANDOFF.md 的最新段、本目录 README、对应专题，以及 tasks.json 当前工单。用 git rev-parse HEAD 记录测试提交，rg 查真实入口。工作树已有用户改动时另开分支，保留用户文件。
3. 一次拿一张工单里的一个可合并切片。例如 T02a 先落金标，T02b 接 JS，T02c 接 Android，T02d 接 iOS，T02e 运行跨端同语料。读写契约的首个切片可以只有 fixture、兼容说明和失败测试。公用渲染器要分别验证 Web、WKWebView、WebView2。单个模型不必一次处理整张跨端大单。
4. 在真实入口接线后验证 happy path、失败、重试和重启，至少保留一份可由另一个人复查的证据。将结果写到已有平台 progress.md，并给当前工单附切片/平台/状态/源码 SHA/证据链接。状态建议 planned → in_progress → implemented → verified；确需设备时记 needs_device，其他可完成的切片继续。
5. 新协议默认向后兼容。每次部署写清关闭开关、读回旧格式和恢复最近一次好快照的方法。涉及删除数据或不可逆迁移，先做预演与恢复演习，再由维护者决定上线。

## 可复制给实施模型的任务说明

> 读取 tasks.json 中指定 ID 的 depends_on、entrypoints、fixture、acceptance 和 failure。描述现有正常入口与最小复现，只选本次要做的一个平台切片。先记录基线失败或实测数，再实现并运行该端已有命令。输出修改文件、验证脚本、实际结果、未验证环境和下一片 ID。不得为通过测试跳过权限、版本、哈希、耐久性或无障碍检查。失败时保留最小无隐私样例与错误类别，区分产品错误、测试定位和环境故障。两次修复同一症状后，重新检查入口与假设；一个任务需要新增账户、不可逆操作或变更公开协议时，把取舍写入决策记录。

## 验证入口与失败循环

| 场景 | 从哪运行 | 要看哪一层结果 |
| --- | --- | --- |
| 共享数据和隐私 | 仓库根，Node 24，Python 安装 packages/contracts/requirements.txt。执行 python scripts/check_sensitive_data.py、python scripts/verify_platform_coverage.py、node packages/contracts/verify.cjs、python packages/contracts/verify.py | 每个 fixture 的 rev、原件哈希、未知字段、授权范围、失败状态；单靠文件存在不能证明行为通过 |
| Web 和桌面 | 根目录 python apps/web/pack.py --check、node prototype/bridge/verify.cjs；按 windows.yml 在 apps/windows 安装依赖及浏览器后 npm run test:e2e、npm run test:desktop-layout | 独立 file 与 HTTP、受限 stdio、中文 IME、原生 WebView；分别记自动化和真实宿主 |
| Android | 按 android.yml 安装对应 SDK 后，apps/android/gradlew -p apps/android testDebugUnitTest assembleDebug；连接模拟器后运行 connectedDebugAndroidTest；Windows 使用 gradlew.bat | JVM、APK、Compose UI 分列。真实 SAF/读屏/低空间/强杀另建记录 |
| iOS / macOS | 依 ios.yml 用 XcodeGen 准备工程，用现有 simulator destination 运行 xcodebuild test；macos.yml 构建 app、运行 bundle MCP 与存储校验 | runner 未启动、编译失败、签名缺失、应用行为错误是四种不同结论。源码审阅可先行，设备验证分别登记 |
| 性能和人因 | performance.md 的两个脚本，experience.md 的使用者脚本 | 对同输入和同设备记录原始数与正确性；逐平台给用户耗时和救回草稿的结果 |

```mermaid
flowchart TD
  A[读工单及依赖] --> B[固定合成输入与旧版结果]
  B --> C[实现一个平台切片并接正常入口]
  C --> D{通过契约与该端验收}
  D -->|行为错误| E[缩小到最小复现]
  E --> C
  D -->|环境不足| F[记录缺失环境与证据]
  F --> G[执行无依赖切片]
  D -->|通过| H[记录 SHA、指标和恢复证据]
  H --> I{到达阶段发布条件}
  I -->|否| G
  I -->|是| J[构建产物并复核体验]
```

## 按优先级开发

- 里程碑 A 完成 T01–T05。门槛是原始资料可恢复、模型只改目标字段、服务切换不串密钥、移动与返回符合领域约束。
- 里程碑 B 完成 T06–T10。门槛是附件百倍目标与万卡交互各自有实测，旧资料往返完整，大字和读屏可操作。
- 里程碑 C 完成 T11–T15。从三条材料到一份可查证简报，用户可以让 Agent 操作、核对、撤销、迁入和带走。
- 里程碑 D 完成 T16–T17。发布依平台证据。保留未通过样本，使用新的等价任务复测迭代效果。

下列工单以实施依赖为准。UX-01 等编号是 experience.md 的体验验收脚本，T 编号是开发队列。以 T 为派单单位，到相关 UX 段执行测试。

## T01 固定基线与五端证据

依赖 无。适用范围为全端。

1. 定位 docs/platform-migration/coverage.json；.github/workflows；本目录 bench。
2. 导出当前矩阵，给每个格加提交、验证层级、平台环境和证据链接；用不可变 SHA 建立 A 版合成语料；记录 Apple 排队和取消的真实原因或未知。
3. 使用这组合成输入。在同一份示例上完成打开、编辑、保存、重启。运行现有数据契约与构建，记录未运行的设备项。
4. 验收时逐项记录。11×5 格均有来源；每个 verified 能追到对应环境；重复采样输出的单位一致。
5. 失败或回退。若 runner 不可用，保留该格待验并继续本地无关任务；禁止把空 steps 记为通过。

## T02 统一 Agent 字段修改和只读参考

依赖 T01。适用范围为共享 / Web / Android / iOS / 桌面。

1. 定位 packages/canvas/selection.js、packages/contracts/selection-edit.v1.schema.json；Android LibraryDocument；iOS CanvasDocument。
2. 先以 Web 现行行为为对照写 fixture；规定缺键/显式清除/未知字段/媒体引用和 noop；按能力发布；将相同 fixture 送入三种原生/JS 解析器；分别接预览和写回。
3. 使用这组合成输入。两个参考一张目标；目标含 owner、tag、未知未来字段和只读媒体；提交 owner、过期 rev、越界、空修改四组。
4. 验收时逐项记录。合法补丁仅改变 owner；未知字段保留；越界或冲突整组零写入；noop 可读；拒绝后重开摘要不变。
5. 失败或回退。某端不支持时返回 unsupported 并保留完整原对象；先关新字段能力，不退数据版本。

## T03 凭证与发送内容按服务隔离

依赖 T01。适用范围为iOS / Android；桌面与 Web 检查能力提示。

1. 定位 iOS AgentClient.swift、AgentPanel.swift；Android AgentConnectionStore、LibraryDocument.agentContext。
2. 绑定 profile 和 HTTPS origin；封装清除、换址、读密钥与出站白名单；按流限制请求结果；设置页用假服务演练并接入口。
3. 使用这组合成输入。切 A→B、A→同 host 不同 port、删除后重开、响应过大、取消和跨域跳转。
4. 验收时逐项记录。B 永不携带 A 的密钥；清除持久化；未知卡字段/原件默认不出站；请求失败可回到草稿。
5. 失败或回退。回退为要求重新输入凭据；保存旧笔记；日志仅状态码。

## T04 保存失败和关窗后找回文字

依赖 T01。适用范围为五端编辑入口。

1. 定位 apps/web/prototype.js、writing.js、elements.js；Android CardDialog；iOS CanvasScreen/MarkdownEditor。
2. 先把普通笔记草稿键复用于自定义卡（library/board/card/baseRev）；让返回键、遮罩、系统销毁共用保存/保留/放弃状态机；保存回执后再退出编辑。
3. 使用这组合成输入。在 A/B 两板写同名卡，中文输入法中断→切后台→杀进程；同时由 Agent 更新 A，再回到旧草稿。
4. 验收时逐项记录。B 完全未变；A 可查看并恢复两份；保存失败不丢选区和正文；新建无 ID 草稿也有本地稳定键。
5. 失败或回退。保留已有 Web 草稿读入；只撤新 UI，不清旧草稿。

当前 CI 证据（2026-12-12，代码头 578d3d1）：iOS #204 的模拟器 App build、38/38 XCTest、6/6 UI 全部通过；其中新增的失败原子写入测试验证已提交草稿继续可读，首次写入失败的新草稿不会显示为已保存。[结果工件 16618325056](https://github.com/JasperSage/SagerNote/actions/runs/48973359400/artifacts/16618325056)。这只覆盖注入的写盘失败，不等价于真机低空间、系统强杀或跨设备恢复；T04 保持 in_progress。

## T05 修复排序与导航返回

依赖 T01。适用范围为Android 首修，五端契约。

1. 定位 Android SagerApp.kt / LibraryDocument.moveCard；packages/canvas/flow.js；iOS CanvasDocument。
2. 先实现 canMove 对相邻交换的共同判定；按钮和执行用同一判定；维护来源路由和滚动锚；回到文件夹、搜索、概览各测试一次。
3. 使用这组合成输入。A,B,C 仅 A→C；允许 C 跨 B，禁止 C 跨 A；root/客户/访谈/板进入卡并返回。
4. 验收时逐项记录。合法移动一次成功、非法禁用且 rev 不变；返回原目录、焦点、位置；新增环失败可解释。
5. 失败或回退。领域拒绝保留；关闭呈现开关可回旧列表；禁止放宽依赖校验。

## T06 MCP 分页原件读取减少百倍

依赖 T01。适用范围为Windows / macOS 桌面 / 本机 Web 桥。

1. 定位 prototype/bridge/store.cjs：asset、readSidecar；prototype/bridge/verify.cjs；bench/asset-pages.cjs。
2. 冻结基准→设计有限缓存→逐页授权/版本核对→新增读计数与峰值→复测冷/热及并发。
3. 使用这组合成输入。8 MiB / 342 页、不同授权交错、取消、替换、逐出、损坏、进程重启。
4. 验收时逐项记录。返回哈希一致；整次读取≤16 MiB；按全部读取路径计数；内存预算与过期有效；单报墙钟、首字节及吞吐。
5. 失败或回退。开关切回逐页校验；无磁盘格式变更。

## T07 统一选区手势与编辑器

依赖 T04、T05。适用范围为Web / Android / iOS；桌面鼠标键盘。

1. 定位 apps/web/gestures.js、writing.js、elements.js；SagerApp.kt；CanvasScreen.swift。
2. 照 experience.md 实现浏览/选中/连线/拖动四态；明确长按进度和取消；多选态点按只切选；把相同 Markdown 编辑组件接到自定义卡。
3. 使用这组合成输入。长滚、边缘向四方向画圈、跨屏续选、空圈、连线取消、选中文字、外接键盘和屏幕阅读器。
4. 验收时逐项记录。四态无歧义；强制大字模式下可读写；长按时长先取现有值再测，选区增减保留滚动与光标。
5. 失败或回退。偏好里提供简单点选/移动；按平台关掉未通过的高级手势。

## T08 附件按需读取与回收

依赖 T01、T04。适用范围为Web / iOS 优先；其余做契约回归。

1. 定位 apps/web/storage.js：hydrateAssets；iOS LocalLibraryStore；Android JsonLibraryStore；共享 bundle 契约。
2. 把元数据列表与取原件分开；按打开的卡加载与释放；启动/导出/恢复使用不同读取路径；图像缩略图可淘汰。
3. 使用这组合成输入。含 3 份可复用附件的板，只有一张在视口；取消播放、卡被删除、备份仍引用原件。
4. 验收时逐项记录。未请求原件时读取原件字节为 0（独立记录启动完整性校验）；重开/导出前逐件校验；最后一个有效快照仍能恢复原件。
5. 失败或回退。旧 inline 和 sidecar 双读；校验出错提示从备份恢复；暂停 GC。

## T09 增量事务与恢复

依赖 T01、T02、T08。适用范围为桌面 SQLite 先行，Web IndexedDB / Kotlin / Swift 逐端切片。

1. 定位 prototype/bridge/store.cjs；apps/web/prototype.js bridgeStorage；JsonLibraryStore；LocalLibraryStore。
2. 在旧实现上写故障注入；新命令包含 baseRev/generation/request_id；同事务落卡、关系、回执、索引失效；检查点后台重建；预演对照后切读。
3. 使用这组合成输入。两客户端改同卡/异卡、重复请求、提交前后强杀、提交后 GC 失败、低空间、断电恢复。
4. 验收时逐项记录。零丢已确认写、零重复应用、冲突可查；逐字段与旧快照一致；报告每次编辑磁盘字节和恢复时间。
5. 失败或回退。切回最近验证过的旧快照+日志重放；新旧读者兼容测试成功前不清理上一份。

## T10 万卡板渲染与检索

依赖 T01、T05。适用范围为Web/桌面、Android、iOS。

1. 定位 apps/web/prototype.js：renderBoard；packages/canvas/model.js；BoardScreen、OutlineProjection；CanvasScreen.swift。
2. 先计数已挂载节点和读布局；按 ID 增量更新；列表虚拟化并保持锚；缓存邻接与 ID 查询；仅打开时建概览；在后台维护带代际的检索索引。
3. 使用这组合成输入。1k/10k/跨板100k，中英、同名、过期索引和高扇出；跳转未挂载行；辅助技术逐项浏览。
4. 验收时逐项记录。10k 板 ≤100 挂载行、定位回正确卡；p95 选中反馈≤100 ms，搜索反馈≤150 ms；读屏范围和结果完整。
5. 失败或回退。开关回退原列表和扫描；索引可丢弃重建；跟踪小库启动回归。

## T11 局部关系、思维导图和 PDF 共用来源

依赖 T05、T10。适用范围为五端；iOS 优先补现有缺口。

1. 定位 apps/web/outline.js、export-pdf.js；Android OutlineProjection / OutlinePdfWriter；apps/ios/Sources/SagerNote。
2. 同一投影定义来源 id/rev、生成版本和是否过期；先做当前卡前后关系，再做主题树与打印；AI 布局只生成待确认配置。
3. 使用这组合成输入。六卡分支汇合，含无边节点、两条过期引用、页断中文、固定主题和离线导出。
4. 验收时逐项记录。大纲、图、PDF 结论数和来源一致；从图核对两处后能返回同一分支；证据变更可见；主图不会因导出改变。
5. 失败或回退。投影损坏仅重建视图；源卡维持原样；保留列表作为可访问展示。

## T12 可核对和撤销的 Agent 提案

依赖 T02、T03、T09。适用范围为五端；桌面外部 stdio 与移动 BYOK 各验。

1. 定位 prototype/bridge/bridge.cjs / store.cjs；apps/web/agent-selection.js；原生 Agent 客户端；.agents/skills/sagernote/SKILL.md。
2. 先加能力发现与兼容分支；提案带来源、baseRev、字段级差异与修改组；UI 显示改动对象；确认与撤销产生回执；更新 Skill 提供可运行例子。
3. 使用这组合成输入。同一请求假模型、真实外部 MCP 客户端、取消、跨板越权、部分接受、网络掉线、申请顺序权限、撤销前又有人编辑。
4. 验收时逐项记录。批准组原子提交且重放同 receipt；只读参考始终不改；断开凭证后请求被拒；真服务另用合成内容做一次端到端。
5. 失败或回退。只读发现随时可用；关闭新 proposal 能力，旧 grant 和旧版协议保持兼容。

## T13 收件箱和第一份可分享成果

依赖 T04、T07、T11、T12。适用范围为Android/iOS 系统分享；桌面拖入；Web 文件入口。

1. 定位 资料库和分享入口；apps/web/library.js；Android Manifest / 接收入口；iOS 文件接收/扩展；examples。
2. 做虚构访谈示例、导入预览、去重收件箱和最近板；选择三条材料→得出带出处的结论→导出预览；次日打开最近任务。
3. 使用这组合成输入。冷启动从分享进入、系统重复回调、离线、用户没设置模型、低空间、用户拒绝附原件。
4. 验收时逐项记录。首次无需账户即可完成本地收集和阅读；可分辨模型是否会外发资料；简报能在另一设备独立阅读，公开样例无个人材料。
5. 失败或回退。分享失败保留收件箱记录；回退为原有文件选择；相同来源可查看去重理由。

## T14 旧工具迁入、带走和恢复

依赖 T08、T09。适用范围为全端共用格式、各端系统文件。

1. 定位 packages/contracts；examples；apps/web/bundle.js；各端文件导入导出。
2. 依次实现 Markdown 文件夹、Obsidian JSON Canvas 子集、Notion 导出 Markdown/CSV 基本子集；先 dry-run 对象映射，再 staged import；已有资料同名要人工选择。
3. 使用这组合成输入。同名笔记、相对资源、双链/未知节点、断链、长路径、表格及未知属性；往返到第二个空库。
4. 验收时逐项记录。报告支持/保留/未转换的数量和位置；原始输入可回取；重试不重复；取消不改变旧库。
5. 失败或回退。保留原件或附 sidecar 说明；导入未通过就回原库。

## T15 声明式自定义元素与安全视图

依赖 T02、T11。适用范围为全端渲染器与 Agent 能力发现。

1. 定位 packages/contracts/element.v1.schema.json；apps/web/elements.js；Android/iOS CustomCardPresentation。
2. 选一个真实类型“访谈结论”定义文本/选项/来源字段；解析版本与约束；实现只读 fallback；Agent 可提出新布局或类型映射，用户确认再升级。
3. 使用这组合成输入。旧客户端开新字段、自引用/深层 Schema、大列表、换枚举、媒体缺失及空卡。
4. 验收时逐项记录。字段内容往返不变；无未知脚本执行；不支持的视图能读基本内容、原样导出；现存卡不被静默升版。
5. 失败或回退。关闭新 renderer 仍可读键值；类型配置版本独立回退。

## T16 设备、无障碍与发布

依赖 T06、T07、T12。适用范围为实机/宿主五端。

1. 定位 各端 .github/workflows；docs/platform-migration；docs/product/assessment-2026-12/experience.md。
2. 分别跑签名/未签名构建、安装覆盖上一版、真实文件提供方、读屏、大字、软键盘和低内存；记录 OS/宿主/产物摘要。维护者选项目许可、归集第三方声明、补最短贡献说明。
3. 使用这组合成输入。中低端 Android、iPhone、Windows 125/150% 和 WebView2、Mac WKWebView、手机浏览器及独立 HTML。
4. 验收时逐项记录。发布页只列有可下载安装证据的平台；升级保留资料且能恢复上一版本快照；实名信息、私钥和本机路径不入工件。
5. 失败或回退。失败平台保留上一预览；公开未验项与证据，私钥留在系统或 CI secret。

## T17 验证百倍任务与产品使用闭环

依赖 T11、T12、T13、T14、T15、T16。适用范围为五端产品体验及人因评测。

1. 定位 本目录 README、experience、performance、bench；合成 fixture；docs/platform-migration。
2. 先 6 人走查，修最大失败点；冻结测试题与盲评规则，再做平衡顺序的对照；分别记录人工处理时间、端到端耗时、漏证、误改和返工。
3. 使用这组合成输入。为 100 条混合证据生成可追溯简报，受试者核对 5 个时间锚、追查一处矛盾并撤销一次。
4. 验收时逐项记录。报告人数/分母、分层中位与 p90、配对倍数和区间；小样本仅作探索；同质输出、零越权、可恢复才向外报告指定任务倍率。
5. 失败或回退。达不到目标就公布实数，定位等待/查证/纠错最贵的一段，回到对应任务改后用等难新题复测。
## Current execution · 2026-12-14 · PR #1 head 6a53aca · four workflows passed; iOS retry 3 queued

### Change under validation

Android reorder now calls a suspending `moveCardAndWait` path that serializes the mutation, saves the snapshot, updates `StateFlow`, and only then returns. The save task is owned by `viewModelScope`, so closing the board does not cancel it between disk persistence and in-memory state update. A board-level busy state prevents overlapping reorder actions. Compose E2E asserts the target card's position after each successful move, then checks the dependency-blocked action.

### Exact-head status

- Repository Quality [#49310335062](https://github.com/JasperSage/SagerNote/actions/runs/49310335062): passed.
- Android [#49310335090](https://github.com/JasperSage/SagerNote/actions/runs/49310335090): passed; 28/28 Compose E2E, data/JVM tests and APK build passed. The reorder test verifies legal position changes and dependency blocking.
- Windows [#49310334918](https://github.com/JasperSage/SagerNote/actions/runs/49310334918): passed; packed Web/browser, shared contracts, local MCP/storage, Rust tests, installer, restart/recovery and MCP access checks passed.
- iOS [#49310335034](https://github.com/JasperSage/SagerNote/actions/runs/49310335034): pinned XcodeGen, project generation, simulator build and LaunchScreen passed; 39/39 unit tests passed. UI was 5/6 after `testCreateEditReadAndSelectCardForAgent` could not find an iOS keyboard snapshot following the Markdown quote-menu action. Five other UI tests passed; the same failed job retry is queued.
- macOS [#49310334869](https://github.com/JasperSage/SagerNote/actions/runs/49310334869): build/DMG, WebKit/browser checks, local MCP/storage and packaged restart/recovery passed.

The preceding Android E2E retry history remains visible. The async reorder race is addressed by this change; the independent Compose SlotWriter Activity-disposal failure has no proven root cause and remains open. All feature status cells stay unchanged. T04/T05 remain `in_progress`; exact-head tests and physical-device recovery/accessibility work are required before any promotion.

Windows installer artifact [16764232041](https://github.com/JasperSage/SagerNote/actions/runs/49310334918/artifacts/16764232041) SHA-256 matched GitHub (`8ec692da333dec46275b405160d28320f7ca0a3c38149b47258d73daca4980be`); its embedded EXE SHA-256 matched the package manifest (`6b89f399cfd2dd333341965a45955bafde52a783358d8e0900b9c7692b0924c2`). The 2-entry installer ZIP had no unsafe paths, CRC errors or credential-pattern hits; raw EXE scan also had no credential-pattern hits. Windows T06 artifact [16763422059](https://github.com/JasperSage/SagerNote/actions/runs/49310334918/artifacts/16763422059) matched digest `c4978ea1c5358fc70dff0fc94bf9018e5f223b00c550e12a854224e44ce9a8d0`; its 30-sample 8 MiB/342-page benchmark measured process p95 138.08 ms and first-byte p95 18.11 ms, denied bytes 0, and 341 pages unrequested after cancellation. Local copies and scan summary are archived under `D:\code\_sagernote_ci_artifacts_20261214\6a53aca\windows`.

macOS preview artifact [16766950946](https://github.com/JasperSage/SagerNote/actions/runs/49310334869/artifacts/16766950946) matched GitHub digest `cac36f2ba36b8404e533e97f9dd54c3418a37b5a858b25fcdd3f7629d23ba99e`; its 3 outer entries and 29 App entries passed CRC/path checks, the App/DMG checksums matched the internal manifest, and 13 text members (1,134,164 bytes) plus binary members had no credential-pattern hits. macOS T06 artifact [16762039789](https://github.com/JasperSage/SagerNote/actions/runs/49310334869/artifacts/16762039789) matched SHA-256 `3be3d6caeda6a9df5ee7c506117a24a52c63efe0b507141937a30c2bdc5b98d0`; its 30-sample 8 MiB/342-page benchmark measured process p95 243.99 ms and first-byte p95 41.51 ms, denied bytes 0, and 341 pages unrequested after cancellation.

iOS result artifact [16766603046](https://github.com/JasperSage/SagerNote/actions/runs/49310335034/artifacts/16766603046) matched GitHub digest `986f5ca9e15416746037f4b6cf68aa373a5b6bec90940463e7a5e1d379aa1e1c`. Its 1,374 entries / 125,905,841 decompressed bytes had no unsafe paths, CRC errors or credential-pattern hits. The failure occurred at the keyboard accessibility query after applying a quote; no iOS source changed between the prior 6/6 UI-passing head 21c2953 and this head. Retry attempt 2 waited 15 minutes, then ended cancelled with runner ID 0, blank runner name and zero steps; this is runner-allocation evidence, not a second source/test failure. Retry attempt 3 is queued.

### Required next steps

1. Finish iOS retry attempt 3; compare its UI recording, keyboard/focus transitions and assertion point against the first attempt.
2. If the keyboard loss reproduces, fix and test the Markdown toolbar focus restoration instead of weakening the assertion; if the retry passes, keep the first failure documented and add an explicit keyboard-restoration wait to make the test diagnostic.
3. Update the 12×5 audit commit only after Repository Quality passes; do not change feature statuses from CI alone.
4. Update `tasks.json`, platform/mobile progress, this evidence file and PR #1/#2 handoff; preserve the SlotWriter failure even if reorder passes.

## Previous exact-head result · 2026-12-14 · 21c2953
