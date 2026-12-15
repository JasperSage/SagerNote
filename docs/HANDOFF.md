## Latest handoff · 2026-12-15 · code head b6bdfa6 · exact-head CI running

Code commit [`b6bdfa6`](https://github.com/JasperSage/SagerNote/commit/b6bdfa673a64cd3ff243e8d984958c119cc3be96) repairs the prior iOS UI regression: high-priority long press is restored, lasso is disabled under modal overlays, card-origin drags do not start lasso, and the lazy-card UI test scrolls before selecting a visible card.

- Exact-head Repository Quality [#430](https://github.com/JasperSage/SagerNote/actions/runs/49455118593) passed. iOS [#285](https://github.com/JasperSage/SagerNote/actions/runs/49455118338), Android [#325](https://github.com/JasperSage/SagerNote/actions/runs/49455118492), and Windows [#266](https://github.com/JasperSage/SagerNote/actions/runs/49455118407) are in progress; macOS [#260](https://github.com/JasperSage/SagerNote/actions/runs/49455118362) is queued.
- Previous iOS run [#284](https://github.com/JasperSage/SagerNote/actions/runs/49448849316) passed the simulator build and 43 unit tests but failed 6 UI assertions in two scenarios. The failure summary and fix are recorded in the execution plan.
- D: privacy scan, 12×5 validator, Web pack, Node 24 contracts, Python schema and CRLF-aware diff check passed. Swift/Xcode is unavailable locally.
- No feature/platform status is promoted. T07 remains in progress; iOS/macOS remain partial. Device, accessibility, edge-scroll and recovery acceptance remain open.

Read the [execution plan](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/product/assessment-2026-12/execution.md), [12×5 matrix](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/platform-migration/coverage.json), and [machine-readable queue](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/product/assessment-2026-12/tasks.json). Keep both PRs open and do not release unverified platforms.

---

## Latest handoff · 2026-12-15 · code head a0252e0 · iOS XCTest pending

PR [#1](https://github.com/JasperSage/SagerNote/pull/1) remains open. Code commit [`a0252e0`](https://github.com/JasperSage/SagerNote/commit/a0252e038f1a1c987ff63a1c06df3b7596b3532f) adds iOS canvas lasso, left-edge protection for system back, additive selection, hold-progress feedback, a VoiceOver selection action and regressions.

- Exact-head Repository Quality [#429](https://github.com/JasperSage/SagerNote/actions/runs/49448849269), Android [#324](https://github.com/JasperSage/SagerNote/actions/runs/49448849319) and Windows [#265](https://github.com/JasperSage/SagerNote/actions/runs/49448849346) passed.
- iOS [#284](https://github.com/JasperSage/SagerNote/actions/runs/49448849316) passed simulator app build and LaunchScreen; XCTest is still in progress.
- macOS [#259](https://github.com/JasperSage/SagerNote/actions/runs/49448849268) was cancelled before its first step; no build/test occurred. A job retry is queued.
- D: privacy scan, 12×5 validator, Web pack, Node 24 contracts, Python schema and CRLF-aware diff check passed. Swift/Xcode is unavailable locally.
- No platform or feature status is promoted. T07 remains in progress; iOS/macOS remain partial. Device, accessibility, edge-scroll and recovery acceptance stay open.

Read the [execution plan](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/product/assessment-2026-12/execution.md), [12×5 matrix](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/platform-migration/coverage.json), and [machine-readable queue](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/product/assessment-2026-12/tasks.json). Keep PRs open and do not release unverified platforms.

---

## Latest handoff · 2026-12-15 · code head a0252e0 · exact-head CI in progress

PR [#1](https://github.com/JasperSage/SagerNote/pull/1) remains open. Code commit [`a0252e0`](https://github.com/JasperSage/SagerNote/commit/a0252e038f1a1c987ff63a1c06df3b7596b3532f) adds iOS lasso selection, a left-edge system-back guard, additive selection preservation, hold-progress feedback, a VoiceOver selection action and geometry/UI regressions.

- Exact-head Repository Quality [#429](https://github.com/JasperSage/SagerNote/actions/runs/49448849269) passed. iOS [#284](https://github.com/JasperSage/SagerNote/actions/runs/49448849316), Android [#324](https://github.com/JasperSage/SagerNote/actions/runs/49448849319), and Windows [#265](https://github.com/JasperSage/SagerNote/actions/runs/49448849346) are running; macOS [#259](https://github.com/JasperSage/SagerNote/actions/runs/49448849268) is queued.
- D: sensitive scan, 12×5 validator, Web pack, Node 24 contracts, Python schema and CRLF-aware iOS diff check passed. Swift/Xcode is unavailable locally.
- The canceled iOS run [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) was followed by pass [#49436655513](https://github.com/JasperSage/SagerNote/actions/runs/49436655513) at prior head `7ca0a69`; it does not validate the current code. No feature/platform status is promoted. T07 stays in progress; iOS/macOS stay partial while the exact-head run is pending. Device/accessibility and recovery checks remain open.

Read the [execution plan](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/product/assessment-2026-12/execution.md), [12×5 matrix](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/platform-migration/coverage.json), and [machine-readable queue](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/product/assessment-2026-12/tasks.json). Keep PRs open and do not release unverified platforms.

---

## Latest handoff · 2026-12-15 · code head 4ee895e · iOS gesture changes are untested

PR [#1](https://github.com/JasperSage/SagerNote/pull/1) remains open and unmerged. Final commit [`4ee895e`](https://github.com/JasperSage/SagerNote/commit/4ee895ebb64e4e64354fcfa3e2a767f27abad440) adds iOS lasso selection, hold-progress feedback, a VoiceOver selection action, geometry tests, and vertical-scroll/selection-preservation UI coverage. The hold remains at the measured existing 0.38 seconds. Follow-up commits preserve the per-file LF/CRLF convention; comparison against base `7ca0a69` shows only the six intended iOS files.

- **No current-head build/test evidence:** GitHub returned zero workflow runs for `4ee895e`. The cancelled iOS run [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) was followed by simulator run [#49436655513](https://github.com/JasperSage/SagerNote/actions/runs/49436655513) at `7ca0a69`; that pass does not validate the new code. Dispatch [the iOS workflow](https://github.com/JasperSage/SagerNote/actions/workflows/ios.yml) at exact SHA `4ee895e` before recording a result.
- D: sensitive scan, 12×5 validator, Web pack, Node 24 contracts, Python Schema and changed-iOS whitespace checks passed. Node 16 is not the supported contract-check runtime. Swift/Xcode is unavailable in this Windows workspace.
- No platform or feature status changed. Android/Windows previous-head evidence is historical until exact-head workflows run; macOS remains partial without a build. Physical-device, accessibility and recovery acceptance remain open.

Read [the execution plan](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/product/assessment-2026-12/execution.md), [the 12×5 matrix](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/platform-migration/coverage.json), and [the T07 queue](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/product/assessment-2026-12/tasks.json). Keep T07 in progress, both PRs open, and do not release unverified platforms.

---

## Latest handoff · 2026-12-15 · code head 9dfc73b · iOS gesture changes are untested

PR [#1](https://github.com/JasperSage/SagerNote/pull/1) remains open and unmerged. Commit [`9dfc73b`](https://github.com/JasperSage/SagerNote/commit/9dfc73b583ed5ea7353efa4c89ba265aae5edc62) adds iOS lasso selection, hold-progress feedback, an accessibility selection action, geometry tests, and a vertical-scroll/selection-preservation UI test. The hold remains at the existing 0.38 seconds; progress is shown while the finger remains down.

- **No current-head build/test evidence:** GitHub returned zero workflow runs for `9dfc73b`. The earlier iOS cancellation [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) was superseded by iOS simulator run [#49436655513](https://github.com/JasperSage/SagerNote/actions/runs/49436655513) at `7ca0a69`; that successful build, 39 unit tests and 6 UI tests do not validate the new commit. Dispatch [the iOS workflow](https://github.com/JasperSage/SagerNote/actions/workflows/ios.yml) with exact SHA `9dfc73b`, then record its result.
- D: sensitive scan, 12×5 matrix validator, Web pack, Node 24 contracts, Python Schema and iOS-source diff checks passed. Node 16 is not the supported contract-test runtime; Node 24 passed. Swift/Xcode is unavailable in the Windows workspace.
- No feature or platform status changed. Android/Windows prior-head results remain historical until exact-head runs; macOS stays partial without an actual build. Physical-device, accessibility and recovery tests remain open.

Read [the execution plan](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/product/assessment-2026-12/execution.md), [the current 12×5 matrix](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/platform-migration/coverage.json), and [the T07 queue](https://github.com/JasperSage/SagerNote/blob/docs/product-strategy-2026-12/docs/product/assessment-2026-12/tasks.json). Keep T07 in progress, both PRs open, and do not release unverified platforms.

---

## Latest execution · 2026-12-15 · code head 7ca0a69 · Android/iOS/Windows passed; macOS runner unavailable

PR [#1](https://github.com/JasperSage/SagerNote/pull/1) remains open and unmerged. The app-code change at [`7ca0a69`](https://github.com/JasperSage/SagerNote/commit/7ca0a699d72985993349d4e26d66990af7b66bf6) keeps encrypted draft writes synchronous at Activity stop while deferring UI error-state updates until the app starts again.

- Repository Quality [run #49436655604](https://github.com/JasperSage/SagerNote/actions/runs/49436655604): privacy scan, shared contracts and 12×5 coverage checks passed.
- Android [run #49436655562](https://github.com/JasperSage/SagerNote/actions/runs/49436655562): JSON/JVM, APK and Android 35 Compose E2E passed, including stale-revision draft recovery and canvas selection paths. Artifact [16831474612](https://github.com/JasperSage/SagerNote/actions/runs/49436655562/artifacts/16831474612), SHA-256 `ba49ae86206434ab54777066384324fa92751bc0aac4be6346a2efece24bd06e`.
- Windows [run #49436655570](https://github.com/JasperSage/SagerNote/actions/runs/49436655570): browser/MCP, layout, Tauri/Rust, NSIS, restart/recovery and bundled MCP passed. Installer artifact [16831779786](https://github.com/JasperSage/SagerNote/actions/runs/49436655570/artifacts/16831779786), SHA-256 `92bb8b665e49f550bc246d5aa945a261b61ac5185d9cec3340931ec4e94e2aea`; T06 benchmark artifact [16831791633](https://github.com/JasperSage/SagerNote/actions/runs/49436655570/artifacts/16831791633), SHA-256 `75b46537454f71ab4648a80c0438782e0928e747a97a57e9587271634bf63049`.
- iOS [run #49436655513](https://github.com/JasperSage/SagerNote/actions/runs/49436655513): Intel `macos-15-intel` / Xcode 26.3 x86_64 Simulator build and LaunchScreen validation passed; 39 unit tests and 6 UI tests passed. Artifact [16833163300](https://github.com/JasperSage/SagerNote/actions/runs/49436655513/artifacts/16833163300), SHA-256 `669308fb044739fad5e1a16023a4de23398cfa785623de11b4e100e03038a5c5`.
- macOS [run #49436655536](https://github.com/JasperSage/SagerNote/actions/runs/49436655536): build job cancelled before its first step; no Mac build, tests or package evidence. Prior same-head diagnostics cited hosted arm64 runner allocation capacity. Do not repeat that runner request without capacity-change evidence.

### Android failure review

On docs-only head `39b5ce2`, Android run [#49434210107](https://github.com/JasperSage/SagerNote/actions/runs/49434210107) first crashed during teardown of `staleCardDraftCanBeRecoveredAsANewCardWithoutReplacingTheCurrentVersion`; Compose SlotTable raised `ArrayIndexOutOfBoundsException` as the Activity was destroyed. The failed-job retry did not reach tests because Gradle could not resolve Kotlin Serialization plugin `2.4.10`. Commit `7ca0a69` avoids Compose state writes from the `ON_STOP` callback and reports a pending save failure after `ON_START`; the full exact-head Android E2E passed. This pass reduces concern about a deterministic failure but does not replace physical-device stress testing.

No platform or feature status was promoted. Android/iOS physical-device, accessibility, low-storage and process-death acceptance remains open; macOS has no build evidence. D: privacy scan, 12×5 validator, standalone Web pack, Node 24 contracts, Python Schema and `git diff --check` passed using synthetic data.

Next: continue T07 iOS lasso/selection parity and device/accessibility review; keep T04 in progress until low-storage, force-stop and recovery acceptance is complete. Do not merge or release partial platforms.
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

## Latest execution · 2026-12-15 · PR #1 head b77fcf1 · Android/Windows passed; iOS five attempts cancelled; macOS fifth retry queued

The exact-head iOS log showed that Markdown quote formatting succeeded, then XCTest queried the software keyboard immediately while the editor was restoring focus. Commit [b77fcf1](https://github.com/JasperSage/SagerNote/commit/b77fcf10eb33b37cd6281ccad0813d6b825200fd) changes only that UI test: it waits up to 8 seconds for the keyboard and exits with a targeted failure if it does not return. The quote-content assertion is unchanged, and the current iOS workflow has not yet validated this fix.

At this exact head, Repository Quality [#49327123441](https://github.com/JasperSage/SagerNote/actions/runs/49327123441) passed. Android [#49327123589](https://github.com/JasperSage/SagerNote/actions/runs/49327123589) passed its build, data/JVM tests and 28/28 Android 35 Compose E2E tests. Windows [#49327123507](https://github.com/JasperSage/SagerNote/actions/runs/49327123507) passed browser/MCP, storage recovery, Rust tests and installer checks. The initial job and four iOS retries (five attempts total) were cancelled before runner allocation with zero steps; latest logs return 404. The latest iOS retry was job 151848898671. macOS initial job plus three retries were also cancelled before runner allocation. Its fifth retry, [151863239155](https://github.com/JasperSage/SagerNote/actions/runs/49327123571/job/151863239155), is queued with zero steps. No new Apple build or test has run on b77fcf1. The five-platform result remains incomplete.

Android artifact [16776521042](https://github.com/JasperSage/SagerNote/actions/runs/49327123589/artifacts/16776521042), SHA-256 `1f38371ff9254f1843d22e75854f9b5a64778251b7e4c7d89a3d4c9e4526f82c`, is archived on D: with 192 entries; unsafe paths, CRC errors and credential-pattern hits are zero. Windows installer [16777170922](https://github.com/JasperSage/SagerNote/actions/runs/49327123507/artifacts/16777170922), SHA-256 `72b2668d42a1ab12d38b08e2db161b080d3bfb33c59054c0f1dad78995450bd1`, passed archive and binary scans; the embedded EXE hash matched its manifest. Windows T06 [16776300292](https://github.com/JasperSage/SagerNote/actions/runs/49327123507/artifacts/16776300292), SHA-256 `c131257ec491254a636bd5ca4aa799c00b36ba6fe04c1b2b33da0b0cf2cc456f`, reports 8 MiB / 342 pages / 30 samples, 70.04 ms process p95 and 13.79 ms first-byte p95, zero denied bytes, and 341 pages left unrequested after cancellation.

The older user-reported iOS check [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) is cancelled and has no test result. On head 6a53aca, the actual iOS simulator build and 39/39 unit tests passed, while UI was 5/6. The failed assertion followed a successful quote-format operation and queried the keyboard before its focus restoration settled. Two same-head retries were cancelled before runner allocation; the later queued retry had no test result before the branch advanced.

D: sensitive-data scan, 12×5 matrix validator, shared data-contract verifier, UTF-8 scan (218 tracked source/config files), artifact digest/path/CRC/credential scans, and whitespace checks pass. No coverage cell changed; T04/T05 remain `in_progress`; iOS/macOS stay partial; latest fully validated code head remains 21c2953. Detailed hashes and the repeatable artifact scanner are in [current evidence](product/assessment-2026-12/evidence/ci-b77fcf1-ios-keyboard-wait.json) and `D:\code\_sagernote_ci_artifacts_20261215\b77fcf1\`.

Next: finish iOS and macOS on b77fcf1 and inspect their results. If the keyboard is still absent after the bounded wait, fix the application focus restoration and rerun the full iOS simulator suite. Do not promote feature coverage, merge, or release.

## Latest execution · 2026-12-14 · PR #1 head 6a53aca · Android reorder durability

Android card reorder now waits for the local atomic save before the UI reports completion. The save runs in `viewModelScope`, so leaving the board cannot cancel persistence after the file write and leave the in-memory library stale. While the operation runs, card order menus are disabled. The Compose test now observes the target card's position after each move (5 → 4 → 3) and checks that the dependency-blocked move stays disabled.

Exact-head workflows for [6a53aca](https://github.com/JasperSage/SagerNote/commit/6a53aca203523a65f7808f31e7a10249e3bdafb2): Repository Quality [#49310335062](https://github.com/JasperSage/SagerNote/actions/runs/49310335062), Android [#49310335090](https://github.com/JasperSage/SagerNote/actions/runs/49310335090) (28/28 Compose E2E), Windows [#49310334918](https://github.com/JasperSage/SagerNote/actions/runs/49310334918), and macOS [#49310334869](https://github.com/JasperSage/SagerNote/actions/runs/49310334869) passed. iOS [#49310335034](https://github.com/JasperSage/SagerNote/actions/runs/49310335034) built and passed 39/39 unit tests; UI was 5/6 because XCTest could not find the keyboard after the Markdown quote-menu action. Retry attempt 2 waited 15 minutes for a macOS runner, then was cancelled with runner ID 0 and no steps. Attempt 3 is queued; neither the first UI failure nor the runner cancellation counts as a pass.

Android artifact [16765155672](https://github.com/JasperSage/SagerNote/actions/runs/49310335090/artifacts/16765155672) matched GitHub SHA-256 `cd427651068e8d0687c9f8fb2a277eca8602234ff004a74c83cb44f847cd0e90`. The archive scan covered 192 entries / 52,102,142 decompressed bytes; unsafe paths, CRC errors and credential-pattern hits were all zero. The E2E report includes `reorderMenuEnablesLegalCrossingsAndDisablesDependencyBreaks` with zero failures.

Windows artifact [16764232041](https://github.com/JasperSage/SagerNote/actions/runs/49310334918/artifacts/16764232041) matched GitHub SHA-256 `8ec692da333dec46275b405160d28320f7ca0a3c38149b47258d73daca4980be`; the installer checksum manifest matched the embedded EXE (`6b89f399cfd2dd333341965a45955bafde52a783358d8e0900b9c7692b0924c2`). Archive CRC/path checks and text/binary credential-pattern scans found no issues. Windows T06 artifact [16763422059](https://github.com/JasperSage/SagerNote/actions/runs/49310334918/artifacts/16763422059) also matched its digest; 8 MiB / 342 pages / 30 cold samples measured 138.08 ms process p95 and 18.11 ms first-byte p95, with zero denied bytes and 341 pages left unrequested after cancellation.

macOS build/DMG and packaged MCP/storage-recovery checks passed. Preview artifact [16766950946](https://github.com/JasperSage/SagerNote/actions/runs/49310334869/artifacts/16766950946) matched GitHub SHA-256 `cac36f2ba36b8404e533e97f9dd54c3418a37b5a858b25fcdd3f7629d23ba99e`; its 3 outer entries and 29 App entries passed CRC/path checks, internal App/DMG checksums matched, and text/binary credential-pattern scans had no hits. macOS T06 artifact [16762039789](https://github.com/JasperSage/SagerNote/actions/runs/49310334869/artifacts/16762039789) matched GitHub SHA-256 `3be3d6caeda6a9df5ee7c506117a24a52c63efe0b507141937a30c2bdc5b98d0`; its 30-sample 8 MiB/342-page benchmark measured 243.99 ms process p95 and 41.51 ms first-byte p95, with zero denied bytes and 341 pages unrequested after cancellation.

iOS result artifact [16766603046](https://github.com/JasperSage/SagerNote/actions/runs/49310335034/artifacts/16766603046) matched SHA-256 `986f5ca9e15416746037f4b6cf68aa373a5b6bec90940463e7a5e1d379aa1e1c`; 1,374 entries / 125,905,841 decompressed bytes had no unsafe paths, CRC errors or credential-pattern hits. The iOS source under test is unchanged from 21c2953, whose UI suite passed 6/6; rerun is queued to distinguish intermittent simulator focus behavior from a reproducible Markdown-toolbar issue.

The 21c2953 Android E2E failures remain in the record: attempt 1 crashed in Compose SlotWriter during Activity teardown after search-route recovery; attempt 2 timed out waiting for the reorder menu because the E2E waited for menu dismissal but not for the asynchronous save/render. This change directly addresses the reorder wait race. The separate SlotWriter teardown failure has no established source root cause and remains open even if the current suite passes.

D: source sensitive-data scan, shared contracts, 12×5 matrix validator, and commit whitespace check pass. No coverage cell changed. T04/T05 remain `in_progress`; physical-device, process-death, low-storage, interruption, accessibility and upgrade-recovery checks remain open. PR #1/#2 remain open; no merge or release.

Next: finish iOS retry attempt 3 and inspect its XCTest report. Update the task queue/evidence and both PR descriptions; keep all feature status cells unchanged and do not advance the fully validated head until iOS passes. See [current evidence](product/assessment-2026-12/evidence/ci-6a53aca-android-reorder-save.json).

## 最新执行（2026-12-14 · PR #1 head 6d05436 · 四组 CI 通过，iOS runner 等待 XcodeGen）
## Final exact-head result · 2026-12-14 · 21c2953

All five current-head workflows now have passing results: Repository Quality [#49296507345](https://github.com/JasperSage/SagerNote/actions/runs/49296507345), Android [#49296507447](https://github.com/JasperSage/SagerNote/actions/runs/49296507447) attempt 3, iOS [#49296506968](https://github.com/JasperSage/SagerNote/actions/runs/49296506968), macOS [#49296506955](https://github.com/JasperSage/SagerNote/actions/runs/49296506955), and Windows [#49296507071](https://github.com/JasperSage/SagerNote/actions/runs/49296507071).

The pinned XcodeGen 2.49.1 installer passed SHA-256 verification, project generation, simulator app build and packaged LaunchScreen check. XCTest passed 39/39 unit tests and 6/6 UI tests; UI cases took 1,027 seconds. Android passed 28/28 Compose E2E on attempt 3. Attempts 1 and 2 failed on different UI paths: an Activity teardown SlotWriter crash in search-route recovery, then a 10-second menu visibility timeout after two legal card moves. Preserve this as an Android E2E flake and investigate; the successful retry does not erase the failures. macOS App/DMG, WebKit, packaged MCP/storage checks and Windows installer checks passed.

Exact-head artifacts were downloaded to D: and checked against GitHub digests. ZIP scans found no unsafe paths, CRC errors or credential-pattern hits. macOS App ZIP and DMG both match their internal SHA256SUMS manifest; Windows installer checksum matches its bundled .sha256. Detailed counts, test failures, source checks and local archive paths are in [ci-21c2953-ios-xcodegen-pin.json](product/assessment-2026-12/evidence/ci-21c2953-ios-xcodegen-pin.json).

The latest *automated CI validation head* is 21c2953; all 12×5 feature status cells remain unchanged. T04/T05 remain in progress because physical-device, process-death, low-storage, interruption, accessibility and upgrade-recovery acceptance is still open. No merge or release has been performed.

## Latest CI handoff · 2026-12-14 · 21c2953

PR #1 code head: [21c2953](https://github.com/JasperSage/SagerNote/commit/21c2953ba7afd598d9d8b9f5392bdce5b8e8efce). Android draft autosave fix from 6d05436 remains in this head. This follow-up changes only the iOS CI tool installation: replace an unbounded Homebrew install with the official pinned XcodeGen 2.49.1 release ZIP, verify SHA-256 85a9fc411a8d0c1679093b9cd56f6cc4d6b360758eb8a0819cc730e10730f63b, install under Runner temporary storage, and print the tool version.

The 6d05436 iOS job [#49287757097](https://github.com/JasperSage/SagerNote/actions/runs/49287757097) stayed at Install XcodeGen for over 35 minutes; it produced no simulator build or XCTest evidence and no readable live logs. It remains an obsolete in-progress attempt at last check, not a source failure. The current-head iOS run [#49296506968](https://github.com/JasperSage/SagerNote/actions/runs/49296506968) is pending; the new installer has not run yet.

Current 21c2953 PR runs: Repository Quality [#49296507345](https://github.com/JasperSage/SagerNote/actions/runs/49296507345) passed; Android [#49296507447](https://github.com/JasperSage/SagerNote/actions/runs/49296507447), macOS [#49296506955](https://github.com/JasperSage/SagerNote/actions/runs/49296506955), and Windows [#49296507071](https://github.com/JasperSage/SagerNote/actions/runs/49296507071) are still running. Current-head iOS remains pending. No feature coverage status changes; retain the last fully validated head ebe278f and keep T04/T05 in progress.

On D:, the XcodeGen ZIP checksum matched the upstream GitHub release metadata. Workflow YAML, sensitive-data scan, 12×5 platform matrix, shared contracts using portable Node 24.24.0, UTF-8 and whitespace checks passed. Portable Node 24.24.0 is stored under D:\code\tool-cache and verified against the official Node.js SHASUMS; no system installation or C: write was made for this check. Full task history and scan evidence are in the evidence JSON added for 21c2953.

Next: wait for the current-head iOS job to acquire a runner, then verify XcodeGen checksum/install, project generation, simulator build, LaunchScreen and XCTest. Scan any produced artifacts. Update the validation head only after all exact-head workflows finish; keep the coverage cells unchanged and do not merge or release.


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

## 最新续接（2026-12-14 · PR #1 head 3353d2a · 四端通过，iOS UI runner 重试中）

PR #1 当前头 [3353d2a](https://github.com/JasperSage/SagerNote/commit/3353d2a7bff92de600ccc855d6a2e766d6490ae7) 只修正两条 iOS UI 测试的状态误报：保留新建动作与目标导航断言，将瞬时 `isEnabled/isHittable` 查询改为已输入名称、按钮窗口几何及键盘避让检查。应用运行逻辑、共享数据契约、本地存储与 MCP 权限未改。

- Repository contracts/privacy [#49254546928](https://github.com/JasperSage/SagerNote/actions/runs/49254546928)、Android [#49254546931](https://github.com/JasperSage/SagerNote/actions/runs/49254546931)（28/28）、Windows [#49254546919](https://github.com/JasperSage/SagerNote/actions/runs/49254546919)、macOS [#49254546951](https://github.com/JasperSage/SagerNote/actions/runs/49254546951) 通过。Android 第一次因 Gradle 无法解析插件失败，重跑同一 job 后通过。
- iOS [#49254546965](https://github.com/JasperSage/SagerNote/actions/runs/49254546965) 模拟器构建、LaunchScreen 和 39/39 单元测试通过；UI runner 在发现/执行用例前因 `AX loaded notification` 超时退出（724.799 秒），因此该提交的两项断言仍待实际执行。相同 job 当前重跑 [#151547817759](https://github.com/JasperSage/SagerNote/actions/runs/49254546965)。
- Android、Windows、macOS 与 iOS 诊断包均归档到 `D:\code\_sagernote_ci_artifacts_20261214\3353d2a`。六个产物 GitHub SHA-256 均匹配；1,276 项 iOS 诊断包、Android/APK 与桌面包递归扫描的 CRC 错误、路径越界、文本凭据命中均为 0。Windows 安装器 EXE、macOS App ZIP 与 DMG 的内部清单哈希均匹配。
- Windows/macOS T06：8 MiB、342 页、30 次进程样本；两端未授权读取字节均为 0，取消后 341 页未请求。进程 p95 为 148.66/358.43 ms，首字节 p95 为 17.62/60.58 ms（CI runner）。
- D: 敏感扫描、12×5 覆盖、共享契约（Node 24.24.0）、218 文件 UTF-8 与 diff 检查通过。矩阵无状态变化，T04/T05 与真机、无障碍、强杀、低存储、升级恢复验收仍未完成。
- 用户报告旧 run [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 在 0 steps 时取消、原因未知，不构成构建或测试证据。

机器记录：[3353d2a CI 与隐私证据](product/assessment-2026-12/evidence/ci-3353d2a-artifact-scan.json)；本地递归扫描：`D:\\code\\_sagernote_ci_artifacts_20261214\\3353d2a\\artifact-scan-v2.json`。等待 iOS 同头重跑后再更新最终 PR 交接；PR #1/#2 保持开放，不合并、不发布。

---

## 最新续接（2026-12-14 · PR #1 head 3353d2a · Android/Windows 通过，Apple 两端验证中）

PR #1 当前头 [3353d2a](https://github.com/JasperSage/SagerNote/commit/3353d2a7bff92de600ccc855d6a2e766d6490ae7) 只修正两条 iOS UI 测试的状态误报：保留新建动作与目标导航断言，将不稳定的瞬时 `isEnabled/isHittable` 查询改为已输入名称、按钮可见范围及键盘避让检查。应用逻辑、共享数据契约、本地存储与 MCP 权限没有变化。

- Repository contracts/privacy [#49254546928](https://github.com/JasperSage/SagerNote/actions/runs/49254546928)、Android [#49254546931](https://github.com/JasperSage/SagerNote/actions/runs/49254546931) 与 Windows [#49254546919](https://github.com/JasperSage/SagerNote/actions/runs/49254546919) 通过。Android 28/28（数据 3、JVM 3、Compose 22）；第一次仅因 Gradle 插件解析失败，重跑同一 job 后通过。
- macOS [#49254546951](https://github.com/JasperSage/SagerNote/actions/runs/49254546951) 和 iOS [#49254546965](https://github.com/JasperSage/SagerNote/actions/runs/49254546965) 仍在运行，尚不标完成。
- Android 与 Windows 安装器/T06 已放入 `D:\code\_sagernote_ci_artifacts_20261214\3353d2a`。外层 ZIP digest 匹配 GitHub；递归 CRC 错误、越界路径、凭据特征命中均为 0；Windows 安装器内的 EXE SHA 与清单一致。Android JUnit XML 总计 28 项、零失败。
- Windows T06：8 MiB 附件、342 页、30 次进程样本；16 MiB 进程读取预算内，未授权字节 0、取消后 341 页未请求；进程 p95 148.66 ms、首字节 p95 17.62 ms（CI runner）。
- D: 敏感数据扫描、12×5 覆盖、共享数据契约（Node 24.24.0）、218 文件 UTF-8 与 diff 检查通过。覆盖格未变更；T04/T05 与真机、无障碍、强杀、低存储、升级恢复验收继续保持未完成状态。
- 用户提供的旧 iOS run [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 0 steps 即取消，原因未知，不作为构建或测试证据。

机器证据与归档路径见 [3353d2a CI/隐私记录](product/assessment-2026-12/evidence/ci-3353d2a-artifact-scan.json) 与本机 `D:\code\_sagernote_ci_artifacts_20261214\3353d2a\artifact-scan-v2.json`。下一步收齐 iOS/macOS 并归档，再刷新 PR 交接；PR #1/#2 保持开放，不合并、不发布。

---

## 最新续接（2026-12-14 · PR #1 head 3353d2a · 五端复测进行中）

PR #1 当前头 [3353d2a](https://github.com/JasperSage/SagerNote/commit/3353d2a7bff92de600ccc855d6a2e766d6490ae7) 只修正两条 iOS UI 测试的可访问性状态误报：保留新建操作与目标导航断言，把瞬时 `isEnabled/isHittable` 检查换成已输入名称、按钮可见范围和键盘不遮挡检查。应用运行逻辑、共享 JSON 契约、本地存储与 MCP 权限未改。

- Repository contracts/privacy [#49254546928](https://github.com/JasperSage/SagerNote/actions/runs/49254546928) 已通过。
- iOS [#49254546965](https://github.com/JasperSage/SagerNote/actions/runs/49254546965)、Windows [#49254546919](https://github.com/JasperSage/SagerNote/actions/runs/49254546919)、macOS [#49254546951](https://github.com/JasperSage/SagerNote/actions/runs/49254546951) 仍在运行。Android [#49254546931](https://github.com/JasperSage/SagerNote/actions/runs/49254546931) 首次因 Gradle 未解析 Kotlin Serialization 插件 2.4.10 失败；已重跑同一失败 job [#151534945995](https://github.com/JasperSage/SagerNote/actions/runs/49254546931)。这是依赖解析问题，复跑结论待定。
- 本机 D: 敏感数据扫描、12×5 覆盖校验、218 个文件 UTF-8 和 `git diff --check` 通过。契约脚本在本机因 Node 缺少 `crypto.getRandomValues` 与 `structuredClone` 未能完成；同头 Repository Quality 的契约与隐私检查通过。
- 覆盖矩阵 12×5 状态无变化；T04/T05、iOS/macOS 未完成的设备/无障碍/恢复验收仍保持原状态。当前头产物尚未归档。
- 用户提供的旧 iOS run [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 在 0 steps 时取消，原因未知，不作为构建或测试失败证据。

最新机器证据：[3353d2a 当前 CI 与隐私记录](product/assessment-2026-12/evidence/ci-3353d2a-artifact-scan.json)。待五端完成后再归档产物、核对 digest 并更新最终 PR 交接；PR #1/#2 保持开放，不合并、不发布。

---

## 最新交接（2026-12-14 · PR #1 head 4b0da11 · iOS XCTest 进行中）

PR #1 仍开放、未合并。当前代码只调整 iOS 取消测试的请求启动等待窗，不修改运行时 Agent 行为或共享数据契约。

- Repository Quality [#49241188674](https://github.com/JasperSage/SagerNote/actions/runs/49241188674)、Android [#49241188693](https://github.com/JasperSage/SagerNote/actions/runs/49241188693)（28/28）、Windows [#49241188666](https://github.com/JasperSage/SagerNote/actions/runs/49241188666)、macOS [#49241188770](https://github.com/JasperSage/SagerNote/actions/runs/49241188770) 通过。
- iOS [#49241188682](https://github.com/JasperSage/SagerNote/actions/runs/49241188682) 模拟器构建和 LaunchScreen 已通过，XCTest 仍在执行。
- Android/Windows/macOS 与 T06 工件在 `D:\\code\\_sagernote_ci_artifacts_20261214\\4b0da11`；SHA、CRC、路径与文本凭据复扫结果见 [4b0da11 工件扫描](docs/product/assessment-2026-12/evidence/ci-4b0da11-artifact-scan.json)。
- 用户报告旧 run #48745167611 为 cancelled，job 0 steps、无 logs，原因未知；当前头 iOS run 正在完整复验。
- 12×5 覆盖格不变。T04/T05 的低存储、强杀、输入中断、无障碍和升级验收仍未完成；iOS/macOS 功能没有标记完成。

接续先收齐 iOS XCTest 结果并扫描其 artifact，再更新本交接与任务队列。保持 PR #1/#2 开放，不合并，不发布。
---

## 上一轮交接（2026-12-14 · PR #1 head 4a1f7a2 · iOS XCTest 进行中）

PR #1 保持开放、未合并。当前提交只修正 iOS 目录导航 UI 测试，不改产品运行逻辑或共享数据契约。Repository Quality、Android（依赖失败 job 重跑后）、Windows、macOS 均通过；iOS 模拟器构建通过，完整 XCTest 仍在运行。父提交 80722a6 的新草稿后台/前台恢复用例通过；目录导航测试改为点击可见的创建按钮后，待当前 iOS UI 套件验收。

- 当前验证头：4a1f7a2a1caf03762ef012f5d6afd54df1fb9a65。
- 上一 iOS 结果包：D:\code\_sagernote_ci_artifacts_20261214\80722a6\ios-failed\sagernote-ios-test-results-247.zip；digest 与 GitHub 一致，1,374 项扫描无 CRC、路径或凭证命中。
- 当前尚未把 iOS 测试状态记为通过。T04/T05、五平台草稿恢复和 iOS/macOS 覆盖仍按原矩阵保持 partial。设备级后台强杀、低存储、系统输入中断和辅助功能验收未完成。

接续：轮询 iOS run [#49215330160](https://github.com/JasperSage/SagerNote/actions/runs/49215330160)，读取完整 xcresult；全绿后归档当前头产物、更新 coverage.json 与执行手册，再继续 T04/T05。不要合并 PR 或发布。

---
## 最新交接（2026-12-14 · PR #1 head ebe278f · 五端自动化通过）

PR #1 仍开放、未合并。产品修复 [526267a](https://github.com/JasperSage/SagerNote/commit/526267ae333a6778d367cfc5fb483d0cbf7e8e13) 为 Android 新建卡片和编辑卡片弹层增加 Activity `ON_STOP` 同步草稿写入，复用 Android Keystore AES-GCM 与 AtomicFile，文件位于应用私有且排除备份的目录。测试修正 [ebe278f](https://github.com/JasperSage/SagerNote/commit/ebe278ffa6e32cbcea57afb4fb82c84fcba0adbd) 让 Android Compose E2E 确实验证后台写入。

- 五个精确头 workflow 全部通过：Repository Quality [#391](https://github.com/JasperSage/SagerNote/actions/runs/49201479592)、Android [#286](https://github.com/JasperSage/SagerNote/actions/runs/49201479962)、iOS [#246](https://github.com/JasperSage/SagerNote/actions/runs/49201478760)、Windows [#227](https://github.com/JasperSage/SagerNote/actions/runs/49201478698)、macOS [#221](https://github.com/JasperSage/SagerNote/actions/runs/49201478683)。Android E2E 删除防抖落盘草稿后将 Activity 移至 CREATED，最新标题和正文成功由 ON_STOP 重写并可恢复。
- iOS：模拟器 App、LaunchScreen、39/39 单测与 6/6 UI 测试通过；UI 套件 655.098 秒，含关窗、重启和草稿恢复场景。Windows/macOS 完成浏览器、MCP、存储恢复、桌面宿主和打包检查。PR 预览发布步骤为 skipped，没有创建 Release。
- Repository Quality 的敏感数据、UTF-8、共享 Schema 与 12×5 覆盖校验通过。D 盘完整检出已从稀疏模式展开；此前本地合同/覆盖命令因源码未拉取而报缺失，扩展后 `python packages/contracts/verify.py`、`python scripts/verify_platform_coverage.py`、`node scripts/verify_source_encoding.mjs`（218 个文件）、敏感数据扫描均通过。原生 Android/iOS 构建仍用 CI 验证。
- Android、Windows、macOS、iOS 构建/测试产物已归档到 `D:\code\_sagernote_ci_artifacts_20261214\ebe278f`。四个 ZIP 的 GitHub digest 均匹配；完整性、UTF-8 文本凭证特征和路径扫描结果为：Android 192 项 / 126 文本成员，Windows 2 / 1，macOS 32 / 14，iOS 1,338 / 114；各包 CRC 错误、路径越界、凭证特征命中均为 0。完整 SHA-256 和复扫报告见 `artifact-scan-v2.json`。
- 覆盖状态格没有升级。T04 仍为 `in_progress`，草稿恢复在五个平台仍为 `partial`：真机强杀、低存储、系统级输入中断、VoiceOver/辅助功能、升级及恢复范围尚未验收。模拟器和桌面 CI 不等于真机验收。

接续：从任务队列 T04 的真实设备/系统中断验收继续；保留现有格式与回滚点。所有平台的未验证边界持续标成 partial。PR 保持开放；不合并、不发布。

---

### 2026-12-14 · PR #1 head e4dd021 · 五端 CI 全部通过

PR #1 仍开放、未合并。e4dd021 只增加 iOS XCTest 结构化失败摘要步骤，没有修改应用代码、共享契约、存储格式或 MCP 权限。

- 当前头五组工作流均通过：Repository Quality [#382](https://github.com/JasperSage/SagerNote/actions/runs/49161246727)、Android [#277](https://github.com/JasperSage/SagerNote/actions/runs/49161246585)（28/28 Compose E2E）、iOS [#237](https://github.com/JasperSage/SagerNote/actions/runs/49161246595)、Windows [#218](https://github.com/JasperSage/SagerNote/actions/runs/49161246596)、macOS [#212](https://github.com/JasperSage/SagerNote/actions/runs/49161246681)。
- iOS #237：模拟器构建、LaunchScreen、38/38 单测和 6/6 UI 测试通过。此前 c1da557 #236 attempt 2 的 Markdown 第二行即时断言这次通过，未复现；保留完整内容校验。6 项 UI 用例总计 1,253.830 秒，其中嵌套目录滚动用例 615.767 秒，后续可在保证真实滚动与回位验收的情况下优化测试夹具。
- iOS 结果包 [16697242680](https://github.com/JasperSage/SagerNote/actions/runs/49161246595/artifacts/16697242680)，ZIP SHA-256 `539caa67965b470c37566c48c2e9bc9f4eceb9e546f788da80e552454dd5bc41`，已归档到 D 盘。压缩包 1,352 项中，120 个 UTF-8 文本成员（6,843 字节）通过凭证特征扫描，0 命中；Repo Quality 敏感数据检查亦通过。
- Android #277 artifact [16696606107](https://github.com/JasperSage/SagerNote/actions/runs/49161246585/artifacts/16696606107) 的 ZIP SHA-256 `dac51d7282803715356d3e4e6d58b69fa460f5aa16cf64940d6a0da7313a53c2` 已存入 D 盘新目录；57 个成员中 53 个 UTF-8 文本成员（3,676,993 字节）扫描无凭证特征，且无不安全路径。
- Windows/macOS 安装包和 T06 基准包已在 D 盘按新目录归档。ZIP digest 与 GitHub 一致，Windows EXE、macOS App ZIP/DMG 内部哈希与包内清单一致。T06 使用 8 MiB 合成附件、342×24 KiB 页、30 次冷样本、16 MiB/进程预算；拒绝读取为 0，取消返回 24 KiB、余 341 页未请求，完整性检查 0 次整文件读/128 次区间读。Windows 新进程 p95 125.93 ms / 首字节 21.21 ms；macOS 362.93 ms / 43.92 ms，均为 CI runner 数据。
- 用户报告的旧 iOS 检查 [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 是旧代码头 `dec5b77` 上被取消的 job，不是当前代码构建失败，也不提供通过证据。
- 覆盖状态不变：T04/T05 仍为 in_progress，iOS/macOS 仍为 partial；模拟器和 CI 成功不等于真机、VoiceOver、低存储、强杀、升级/跨设备恢复验收。

下一步按 `docs/product/assessment-2026-12/tasks.json` 继续 T04/T05 的未验收边界；对 iOS 嵌套滚动测试记录 10 分钟级耗时并优先缩小夹具而不放松断言。若 Markdown 即时断言再次失败，再加入等待完整第二行的同步检查。PR 保持开放，不合并、不发布。
## 历史续接（2026-12-13 · PR #1 head #c08cd92 · iOS 修复已推送，五端复测进行中）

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

接续：收齐 iOS #226 attempt 2 的 XCTest/UI 终态与结果 artifact，逐条核对 38 项单测、6 条 UI 流程；通过后再在同一代码头重跑五端检查。若测试失败，按 artifact 的首个可复现断言修复。不要把 iOS 或五端整体标成完成。

## 历史快照（2026-12-13 · PR #1 head b8fc0e4 · iOS #226 attempt 1 运行中）

- PR [#1](https://github.com/JasperSage/SagerNote/pull/1) 保持开放、未合并。修复提交 [b8fc0e4](https://github.com/JasperSage/SagerNote/commit/b8fc0e428a3bc3c9705309169bca81de287660ba) 来自 run #225 的实际 UI 失败；共享 Schema、存储格式、Agent 权限没有改变。
- iOS [run #225](https://github.com/JasperSage/SagerNote/actions/runs/49088616637) 的模拟器构建与 38/38 XCTest 通过，6 项 UI 用例中 3 项失败。失败证据包括：键盘工具栏的新建动作不可点；名称弹层和键盘栏重复暴露动作；强杀重启后资料库画板行没有完成导航。结果包 artifact [16667340441](https://github.com/JasperSage/SagerNote/actions/runs/49088616637/artifacts/16667340441)，ZIP SHA-256 `dd75aef6b9d34a078e565fc1e71855dd440f1c6099458cfc3d8f9efbfb072e19`，已在本机归档。
- b8fc0e4 把文件夹/画板行导航改为 NavigationLink 路由；命名弹层保留唯一的行内创建动作，键盘出现时上移弹层，并同步修订 UI 断言。未把 iOS 标记为通过。
- 同头 Repository Quality [#371](https://github.com/JasperSage/SagerNote/actions/runs/49094435705) 已通过敏感数据、UTF-8、共享契约与 12×5 矩阵检查。Android [#266](https://github.com/JasperSage/SagerNote/actions/runs/49094435733)、iOS [#226](https://github.com/JasperSage/SagerNote/actions/runs/49094435694)、macOS [#201](https://github.com/JasperSage/SagerNote/actions/runs/49094435711)、Windows [#207](https://github.com/JasperSage/SagerNote/actions/runs/49094435710) 记录时仍在运行。
- 本地副本的敏感扫描、217 个文本/配置文件 UTF-8、12×5 覆盖、JS/Python 契约、Web 打包和差异空白检查通过；本机没有 Xcode。原始 iOS [run #48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 是零步骤取消，不是源码构建结论。
- 覆盖没有升级：T04/T05 继续 `in_progress`，iOS/macOS 继续 `partial`；真机、无障碍、低存储、强杀、升级兼容和跨设备恢复仍待验收。

接续：收齐四个在跑的同头 workflow。若 iOS 再失败，先检查 #226 的 xcresult 与首个可复现 UI 失败；保存新产物并重跑修复后的全端 CI。不要合并 PR，也不要把模拟器验收写成真机完成。

## 最新补充（2026-12-13 · 四端 CI 通过；iOS XCTest 待完成）

- PR [#1](https://github.com/JasperSage/SagerNote/pull/1) 仍开放、未合并。当前代码头 [10bba99](https://github.com/JasperSage/SagerNote/commit/10bba997eba5ab3431b824e737852aea76dda9fa) 修复 iOS 新建名称弹层的重复创建动作。
- iOS 前一轮 [run #49082017361](https://github.com/JasperSage/SagerNote/actions/runs/49082017361) 的模拟器构建与 38/38 XCTest 单测通过，但 6 项 UI 用例出现 7 个失败。可访问性树证实弹层和键盘工具栏同时暴露 name-create，造成查询歧义及启用状态失败。另有一项 app 启动未取得 runner background assertion，未进入产品操作。完整 artifact [16663989306](https://github.com/JasperSage/SagerNote/actions/runs/49082017361/artifacts/16663989306)，SHA-256 78354f7ae5e73532a6e4ab9f611aa158e777efa82afc9253a97c335f4f9fb398，已保存至 本地证据归档
- 10bba99 为 inline 与键盘操作分配不同 accessibility ID，并用 UIKit 键盘显示/隐藏通知隐藏重复 inline 控件；UI 测试按键盘动作 ID 选择并检查重复动作已离开 accessibility tree。

- Repository Quality [#49088616679](https://github.com/JasperSage/SagerNote/actions/runs/49088616679): passed privacy, encoding, shared schema and 12×5 matrix checks.
- Android [#49088616638](https://github.com/JasperSage/SagerNote/actions/runs/49088616638): passed data/JVM, APK and Android 35 Compose E2E 28/28. Artifact 16665861583; ZIP SHA-256 f93249650ce5c3212a54d210c4f19106dd9f30039b24f7340138800dab00e463; APK SHA-256 a7b80dc0c00e5d0eb50e80a1218f2ce60b6cd5a04f5f9aedbf72960e53375560. Archived at 本地证据归档.
- iOS [#49088616637](https://github.com/JasperSage/SagerNote/actions/runs/49088616637): simulator app build passed; XCTest/UI still running; no result artifact yet.
- macOS [#49088616625](https://github.com/JasperSage/SagerNote/actions/runs/49088616625): passed WebKit, contracts, storage/MCP, host tests, DMG/app packaging, recovery and bundled MCP. Artifact 16665799444; ZIP SHA-256 a516ae531cb4cbc3af2647f382062ca91031c35796672b10492f1ef7d11f356e; DMG SHA-256 b9df709482fb38d6c0950ef8cf2152a2596fb06fb212c138e58b7693ba06a72f; app ZIP SHA-256 79c5222108ef690c444234b0fc881e173df8f7d225d72b70c9a8f0630da98aac. Archived at 本地证据归档.
- Windows [#49088616629](https://github.com/JasperSage/SagerNote/actions/runs/49088616629): passed browser/MCP, desktop layout, Tauri/Rust, NSIS installer, storage recovery and packaged MCP. Artifact 16665513335; ZIP SHA-256 2100488921c2ecaddbb336f87c26d54deb62c79892343f15af1d72931b54f31f; installer SHA-256 f64f9e85d8af8ccc83cac47e77982cadc1bf5cde2f06e8abb78acc1f0f8ed054. Archived at 本地证据归档.

- 覆盖状态不变：T04/T05 仍 in_progress，iOS/macOS 仍 partial；真机、VoiceOver、低存储、强杀、升级与跨设备恢复还未验收。

接续：等待 iOS #49088616637 的 XCTest/UI 和结果包。若失败，先读 `.xcresult` 中第一条可复现断言；不得把模拟器通过等同真机完成。其余四端当前头 CI 与产物哈希已归档。PR 保持开放，不合并。
## 最新接续（2026-12-13 · PR #1 head c27273d）

- PR [#1](https://github.com/JasperSage/SagerNote/pull/1) 仍开放、未合并。代码提交 [c27273d](https://github.com/JasperSage/SagerNote/commit/c27273d2c3a797764ecd67c9840dc40e529a5263) 让名称弹层的动作行在键盘显示期间仍留在视图树中，避免焦点变化时删除/重建输入框；共享 Schema、存储格式、凭证和 Agent 权限未变。
- 上一代码头 ad472d7 的 iOS [run #49078047643](https://github.com/JasperSage/SagerNote/actions/runs/49078047643) 已完成：模拟器构建和 38/38 XCTest 通过，UI 2/6 通过、4 项失败。失败包括嵌套命名时焦点丢失、键盘创建按钮命中区域无效、非空名称对应的创建按钮仍禁用，以及强杀重启后打开画板时 UI 事件循环停滞。完整 xcresult artifact [16662805387](https://github.com/JasperSage/SagerNote/actions/runs/49078047643/artifacts/16662805387)，SHA-256 4acf904bf802440cf3f90d31090dbe4b57f2c1f698d0d0648c72f7ca2f4ae7c6，保存在 本地证据归档
- c27273d 同头 Repository Quality [#49082017363](https://github.com/JasperSage/SagerNote/actions/runs/49082017363)、macOS [#49082017383](https://github.com/JasperSage/SagerNote/actions/runs/49082017383)、Windows [#49082017404](https://github.com/JasperSage/SagerNote/actions/runs/49082017404) 已通过。iOS [#49082017361](https://github.com/JasperSage/SagerNote/actions/runs/49082017361) 模拟器构建通过，XCTest/UI 正在运行。
- Android [#49082017385](https://github.com/JasperSage/SagerNote/actions/runs/49082017385) 首次尝试为 27/28 Compose E2E 通过；reorderMenuEnablesLegalCrossingsAndDisablesDependencyBreaks 等待“上移”菜单项超时。失败报告 [16663175787](https://github.com/JasperSage/SagerNote/actions/runs/49082017385/artifacts/16663175787)，SHA-256 29cbed472a08d5a3acfec851975d32969b1c7f84928b9a73dacdac3813385dfc，保存在 本地证据归档 Kotlin serialization Gradle 插件 2.4.10；诊断 artifact [16662689869](https://github.com/JasperSage/SagerNote/actions/runs/49082017385/artifacts/16662689869)，SHA-256 f8648ecd67cf32a09c6a8e40e575b474693130dbf4c6e53525b46269a6702c73。第三次失败 job 重跑仍在运行。
- 本地验证：敏感数据扫描、217 个源/配置文件 UTF-8、12×5 覆盖、共享 JS/Python Schema、Web standalone、8 MiB 合成恢复及 diff 检查通过；本机没有 Xcode/Swift。原始 iOS [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 在 0 steps 时取消，不代表源码失败或通过。
- 覆盖未升级：T04/T05 仍为 in_progress，iOS/macOS 仍为 partial。真机、辅助功能、大字、低存储、强杀恢复、升级兼容和跨设备验收仍待完成。

接续：等待 c27273d 同头 iOS 与 Android 重跑结果；按首个可复现问题继续修复，随后再做完整五端复跑并更新本交接。不要合并/发布，也不要把模拟器测试写成真机完成。

## 最新接续（2026-12-13 · PR #1 head ad472d7）

- 上一头 [8d7b9e2](https://github.com/JasperSage/SagerNote/commit/8d7b9e2d0a34e5bd657c169cc9e0d01452ea29ce) 的质量、Android、macOS、Windows workflow 全部通过；iOS #222 模拟器 App 构建与 38/38 XCTest 单测通过，但 UI 0/6、10 条断言失败。共同点是键盘打开时命名弹层的“创建”动作点击后未完成创建/路由，导致新画板没打开、文件夹未出现在列表。[iOS #222](https://github.com/JasperSage/SagerNote/actions/runs/49074474262) · 结果包 [16660342945](https://github.com/JasperSage/SagerNote/actions/runs/49074474262) · SHA-256 `sha256:dc75926750e46066548cb8dff61fbcd1e9666f394be154a75b095be7a0c6da24`，已在 本地存档 `本地证据归档`。
- 新提交 [ad472d7](https://github.com/JasperSage/SagerNote/commit/ad472d77ee25e3fde4ff3ab3422f7e95c27eafc1) 把键盘聚焦时的唯一“创建”动作放入键盘工具栏，失焦时显示弹层内动作，避免重复辅助功能标识和键盘区域命中歧义；UI 断言改为检查唯一可操作目标。未改共享 Schema、存储格式、凭证或 Agent 权限。
- 新代码头五项 CI 已启动：质量 [https://github.com/JasperSage/SagerNote/actions/runs/49078047563](https://github.com/JasperSage/SagerNote/actions/runs/49078047563)、Android [https://github.com/JasperSage/SagerNote/actions/runs/49078047581](https://github.com/JasperSage/SagerNote/actions/runs/49078047581)、iOS [https://github.com/JasperSage/SagerNote/actions/runs/49078047643](https://github.com/JasperSage/SagerNote/actions/runs/49078047643)、macOS [https://github.com/JasperSage/SagerNote/actions/runs/49078047614](https://github.com/JasperSage/SagerNote/actions/runs/49078047614)、Windows [https://github.com/JasperSage/SagerNote/actions/runs/49078047579](https://github.com/JasperSage/SagerNote/actions/runs/49078047579) 均 `in_progress`。
- 本轮 本地敏感数据、217 个源/配置 UTF-8、12×5 覆盖、JS/Python Schema、Web standalone、8 MiB 合成恢复与 diff 检查通过；没有发现凭证或私钥。本机无 Xcode。
- 覆盖未升级：T04/T05 仍 `in_progress`，iOS/macOS 仍 `partial`。真机、辅助功能、低存储、强杀恢复、升级和跨设备验收尚未闭环。

接续：等待 ad472d7 五项 workflow 终态；优先检验 iOS 键盘创建流程。若再失败，取 xcresult 截图/辅助功能树并修复；随后同步最终矩阵与交接。不要合并或发布。

## 最新接续（2026-12-13 · PR #1 head 8d7b9e2）

- PR [#1](https://github.com/JasperSage/SagerNote/pull/1) 仍开放、未合并。代码提交 [8d7b9e2](https://github.com/JasperSage/SagerNote/commit/8d7b9e2d0a34e5bd657c169cc9e0d01452ea29ce) 修复 iOS #221 暴露的问题：请求取消测试启动信号时序、创建按钮辅助功能标识重复、Markdown 格式菜单应用后键盘失焦，并在关闭/保存编辑器时结束输入焦点。未改共享 Schema、存储格式、凭证或 Agent 权限。
- iOS [#221](https://github.com/JasperSage/SagerNote/actions/runs/49068482951) 在旧代码头构建通过，但 38 项 XCTest 有 1 项失败，6 项 UI 有 3 项失败。当前 iOS [#222](https://github.com/JasperSage/SagerNote/actions/runs/49074474262) 已构建模拟器 App，XCTest/UI 仍运行，尚无结果包。
- 当前头 Repository Quality [#367](https://github.com/JasperSage/SagerNote/actions/runs/49074474264)、Android [#262](https://github.com/JasperSage/SagerNote/actions/runs/49074474402)、macOS [#197](https://github.com/JasperSage/SagerNote/actions/runs/49074474282)、Windows [#203](https://github.com/JasperSage/SagerNote/actions/runs/49074474313) 均成功。工件：Android [16659374670](https://github.com/JasperSage/SagerNote/actions/runs/49074474402) sha256:1efd2592d97e07d59670334a1d3dc943d3044fd9b243e2c6cdc448844605c8f9；macOS [16660306303](https://github.com/JasperSage/SagerNote/actions/runs/49074474282) sha256:d6dab7077543becc7bc1d246944fef8ff6af6127e90e7321be459f540062b0e1；Windows [16660400375](https://github.com/JasperSage/SagerNote/actions/runs/49074474313) sha256:97288cf05cbbb9dcb8a0e6f427f85fad96a86a0ace1828e60b9c4e654c81789b。
- 原始 iOS [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 在 0 steps 取消，不是源码失败或通过。本地敏感数据、217 个源/配置 UTF-8、12×5 覆盖、JS/Python Schema、Web standalone、8 MiB 合成恢复和 diff 检查均通过；没有识别到凭证或私钥。本机无 Xcode。
- 覆盖未升级：T04/T05 仍为 `in_progress`，iOS/macOS 仍为 `partial`；真机、辅助功能、低存储、强杀恢复、升级和跨设备验收仍待做。

接续：收集 iOS #222 的 XCTest、六项 UI 结果和 xcresult；若失败，检查截图/层级并修复首个可复现问题。之后再次跑五端 CI 并更新矩阵与交接；不要合并或发布。

## 最新接续（2026-12-13 · PR #1 head 1adecdd）

- PR [#1](https://github.com/JasperSage/SagerNote/pull/1) 仍开放、未合并。iOS 修复提交 [8b1587d](https://github.com/JasperSage/SagerNote/commit/8b1587dd1b9b771a234df8cf6b7fe0b87b29aff0) 与 [1adecdd](https://github.com/JasperSage/SagerNote/commit/1adecdd99ba456999fe8d468c3804315577d8bfd) 未改共享 Schema、存储格式、凭证或 Agent 权限。
- iOS #220 在旧头 c280624 上 App build 与 38/38 XCTest 通过，UI 2/6。层级检查发现新建按钮被系统键盘辅助栏覆盖约 20pt；名称状态显示值与启用状态也有分歧；格式菜单查询路径超时。修复已推到 PR；#221 当前头 simulator app build 已过，测试步骤仍运行，无结果包。[#221](https://github.com/JasperSage/SagerNote/actions/runs/49068482951) · [#220 artifact](https://github.com/JasperSage/SagerNote/actions/runs/49061696802/artifacts/16656157687)
- 同头 Repository Quality [#366](https://github.com/JasperSage/SagerNote/actions/runs/49068483008)、Android [#261](https://github.com/JasperSage/SagerNote/actions/runs/49068482975)、macOS [#196](https://github.com/JasperSage/SagerNote/actions/runs/49068482986)、Windows [#202](https://github.com/JasperSage/SagerNote/actions/runs/49068483075) 均成功。Android Compose E2E 28/28。产物与 SHA-256 索引在 本地证据归档 APK、macOS DMG/app ZIP 和 Windows 安装包均已在 本地校验。
- 原始 iOS [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 是 0 steps 取消，不能算源码失败或通过。覆盖矩阵无升级：T04/T05 仍 `in_progress`，iOS/macOS 仍 `partial`。真机、VoiceOver、大字、低存储、强杀恢复和跨设备恢复仍待验收。
- 本地重跑敏感数据扫描、217 个源/配置 UTF-8、12×5 覆盖、JS/Python Schema、Web standalone、8 MiB 合成恢复语料均通过；没有识别到凭证或私钥。当前本机无 Xcode。

接续：等待并读取 iOS #221 的 38 项 XCTest、六项 UI 与 xcresult；失败则按第一个可复现的产品问题修复并全端复跑。不要合并 PR，也不要把模拟器构建写成真机完成。


## 历史交接 · Markdown 编辑与弹层布局（Android/Windows 通过；Apple build 未启动）

- 编辑器固定展示小标题、粗体、斜体和列表；待办、引用、链接、代码收进「更多格式」。正文仍保存标准 Markdown；手机用「编辑 / 预览」切换，桌面保留并排预览。Web、Windows、macOS 复用同一实现，Android 和 iOS 用原生工具栏保持相同动作层级。参考 EasyMDE 的常用格式栏和源码/预览关系，不引入运行依赖。
- Web 通用弹层按当前可见视口居中；Android Agent 面板从底部抽屉改为居中 Dialog；iOS 编辑弹层居中。桌面固定检查器保留侧边布局，因为它是常驻面板而非弹窗。相关设计与约束见 [Markdown 编辑器方案](product/markdown-editor.md)。
- 本机 Web 完整 smoke 在 Chromium/WebKit `file://` 与 HTTP 均通过；review-smoke 双引擎通过。Windows/macOS 布局模拟检查编辑器分栏、工具点击目标和中心弹层通过。Standalone HTML、共享契约、平台矩阵、敏感扫描与 diff 检查通过。
- Android Compose E2E 验证 Agent Dialog 可见、更多格式菜单、待办 Markdown 和预览；居中由 Compose `Dialog` 默认窗口重力提供。iOS UI test 覆盖编辑弹层中心和「更多格式」。本机没有 Android SDK/JDK 或 Xcode；覆盖矩阵仅按有实际证据的平台更新，Web/桌面模拟不代表 WebView2/WKWebView 手工验收。
- 代码基线 [795d725](https://github.com/JasperSage/SagerNote/commit/795d72583789f88ba1c75c4db19dc12f59bf0ce1) 已推送 PR [#1](https://github.com/JasperSage/SagerNote/pull/1)。Repository Quality [#195](https://github.com/JasperSage/SagerNote/actions/runs/48134055636)、Android [#90](https://github.com/JasperSage/SagerNote/actions/runs/48134055659) 和 Windows [#31](https://github.com/JasperSage/SagerNote/actions/runs/48134055662) 全通过；Android artifact [16200163400](https://github.com/JasperSage/SagerNote/actions/runs/48134055659/artifacts/16200163400)。#86/#88/#89 的编译或测试问题已按日志修正，最终 #90 全通过。
- iOS [#50](https://github.com/JasperSage/SagerNote/actions/runs/48134055805) 与 macOS [#25](https://github.com/JasperSage/SagerNote/actions/runs/48134055632) 仍排队在 `macos-26`，runner_id=0、没有步骤；尚无本轮 Apple 构建证据。接续先继续检查两项队列，启动后读取日志；排队或取消都不能算通过。

## 最新交接 · Android-09 无障碍导航与大纲切换（CI #84 全通过；设备验收待做）

- Android [run #83](https://github.com/JasperSage/SagerNote/actions/runs/48112074110) 暴露旧大纲切换路径在 Dialog 同帧替换时的 Compose SlotWriter 崩溃。代码提交 [66be9c3](https://github.com/JasperSage/SagerNote/commit/66be9c3ce1eff87d1cee56f5b0accb684b1db02d) 让大纲先关闭，再等一帧打开来源卡片；Android [run #84](https://github.com/JasperSage/SagerNote/actions/runs/48115312437) 随后全流程通过，19 tests、0 failures。报告 artifact [16193966346](https://github.com/JasperSage/SagerNote/actions/runs/48115312437/artifacts/16193966346) 中资料库菜单、画板返回与大纲投影回归均通过。
- Repository Quality [#189](https://github.com/JasperSage/SagerNote/actions/runs/48115312565) 通过。敏感扫描、五端覆盖矩阵、共享契约、MCP 回归和 `git diff --check` 本地通过；共享 JS 检查使用 Node 22.22.1。没有本机 Android SDK，真机/辅助功能手动验收仍未完成。
- ANDROID-09 与 Android 手势覆盖继续保持 `partial`，直至真机 TalkBack、系统最大字号、方向/分屏、折叠屏和实体触控检查有记录。CI 的语义自动化不能替代设备验收。
- 后续继续完成 Android-09 设备验收和 ANDROID-10 干净克隆、恢复、安全边界；再逐项推进 iOS、macOS、Windows/Web 缺口。

## 已验收交接 · Android Agent 凭证回归与 CI #80 全通过

- 基线 [f093680](https://github.com/JasperSage/SagerNote/commit/f093680f3c75e861899f2142c8cd9f74fff80a55)。本轮在 `AgentConnectionStore.clear()` 中同步写入偏好删除，再删除 Android Keystore 密钥；清理异常不会让 UI 伪报成功。新增 `AgentConnectionStoreTest` 覆盖密文存储、资料库备份不含 API Key、应用自动备份关闭、同地址复用、换地址重输与清除。变更在 PR [#1](https://github.com/JasperSage/SagerNote/pull/1) 的 `codex/android-agent-credential-clear` 分支。
- 现有数据层仍拒绝非 HTTPS 请求，只向模型发送圈选上下文，并在预览写回时核对卡片范围及 rev；原生 Android stdio MCP 没有实现，继续使用应用内 HTTPS 模型 API和系统分享入口。
- Repository Quality [#184](https:…7906 tokens truncated…线 · Android `.sager.bundle` 初版（已被文件式 staging 替换）

- 当时的实现提交 [`85b43b2`](https://github.com/JasperSage/SagerNote/commit/85b43b2a0b91a389cb9d63e0f8302c9ca22c2160) 接入共享 `sagernote.bundle@1`，SAF 提供 `.sager.bundle` 导入/导出；验证清单、准确成员集合、路径、board/asset 关联、长度和 SHA-256，再预览并确认恢复。确认后复用 `JsonLibraryStore` 原子替换和三代恢复点。
- 当前仅有有界兼容桥：单附件 8 MiB、总附件 32 MiB；原件导入会短期驻留内存，恢复为旧 inline Base64。没有应用私有 sidecar 文件、流式大附件和侧车事务回滚；不得把 Android 附件存储说成完成。
- Android [run #41](https://github.com/JasperSage/SagerNote/actions/runs/47901768353) 暴露测试把样例误认为只有一个附件；[`85b43b2`](https://github.com/JasperSage/SagerNote/commit/85b43b2a0b91a389cb9d63e0f8302c9ca22c2160) 按新增 payload 的 SHA-256 精确选取后，[run #42](https://github.com/JasperSage/SagerNote/actions/runs/47902985220) 的 JVM 单测、Debug APK 和 Android 35 Compose E2E 全部通过。CI 上传 12.3 MB APK artifact（SHA-256 `5e12017893f4127318a9f0942f4f156c5f57490cf10fdd7c12fefc25125fb537`）；因手动触发事件，预览 Release 步骤跳过，不能称为已发布。
- 同一代码提交的主干 push 自动触发 Android [run #44](https://github.com/JasperSage/SagerNote/actions/runs/47904383760)，单测、APK、Android 35 Compose E2E 和预览发布全通过，发布 [android-preview-v0.1.44.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.44.1)。APK SHA-256 为 `1569703be735d1b94052c83e37308b1adf253d81f3edf5f835a8ffde01d69a4f`；这验证了主干自动构建/发布。该签名仍是供试用的临时 Debug key。
- 交接文档、五端状态表、覆盖审计 SHA 和 Android 验收条件已在 [`db5b711`](https://github.com/JasperSage/SagerNote/commit/db5b71110c01ffb537685ff9eed2a21d80bd14d2) 同步到 main；repo-quality [run #24](https://github.com/JasperSage/SagerNote/actions/runs/47906972252) 通过。其结果记录提交 [`e53d48f`](https://github.com/JasperSage/SagerNote/commit/e53d48f7b08470634a12b77a2914d46c4df60d55) 的 repo-quality [run #25](https://github.com/JasperSage/SagerNote/actions/runs/47907525595) 也通过。
- 覆盖矩阵中 Android 的 `sidecar_bundle_import_export` 仍为 partial，其余四端 planned。下一步推进 Android app-private sidecar staging/原子切换，再把相同合同迁移至 Web、iOS、macOS、Windows。不能提交真实资料、Key 或签名材料。

## 最近一次已验证状态

- 最近 Android 实现基线为 [`b0150eb`](https://github.com/JasperSage/SagerNote/commit/b0150ebb0585342bf4dc4bb077a3cdbb9ab3a062)：[run #47](https://github.com/JasperSage/SagerNote/actions/runs/47913437721) 由 main push 自动触发，单测、APK、Android 35 Compose E2E 和 [android-preview-v0.1.47.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.47.1) 全通过。Windows [run #18](https://github.com/JasperSage/SagerNote/actions/runs/47896614137)、repo-quality [run #28](https://github.com/JasperSage/SagerNote/actions/runs/47912831301) 与 [run #29](https://github.com/JasperSage/SagerNote/actions/runs/47913437482) 成功。
- Android 缓存实现初次提交 [`23322ec`](https://github.com/JasperSage/SagerNote/commit/23322ecf9dc180a38b23e3e30272c968de321690) 的 [run #38](https://github.com/JasperSage/SagerNote/actions/runs/47888451986) 暴露 `MediaPreview.kt` 缺少图片解码用的 `Base64` import；修复 [`9598163`](https://github.com/JasperSage/SagerNote/commit/9598163e7d9e73d15b83af2422e07fd47df62048) 后 Android run #39 全绿。
- iOS [run #6](https://github.com/JasperSage/SagerNote/actions/runs/47896614163) 与 macOS [run #11](https://github.com/JasperSage/SagerNote/actions/runs/47896614164) 因 macOS runner 容量限制、等待 15 分钟未分配 runner 而失败，未执行构建步骤；两端继续 `partial`。本机没有 JDK 或 Xcode，Android/Apple 原生验证以 CI 记录为准。
- 文档-only 路径已实际验证：计划修复提交 [`23e4f31`](https://github.com/JasperSage/SagerNote/commit/23e4f317b86219e2662fa3b49a598db81be3ca08) 只触发仓库隐私/契约 [run #16](https://github.com/JasperSage/SagerNote/actions/runs/47889032976)，没有生成重复平台安装包。
- Node 24 下 Python 与 JavaScript 共享合同检查通过。Android 真实设备 SAF、媒体播放和重启路径，以及 iOS/macOS runner 构建仍待验收。
- 下方细节按历史持续追加；旧的 runner 队列和「下一步」只代表当时状态，接手时以本节及各平台进度文件最后一节为准。

接手后按 [文档索引](README.md) 查对应任务的设计、源码和验收。Android app-private sidecar 与 bundle 文件式 staging/确认恢复已由 run #47/#48 验证；现在从 lazy media 与恢复点感知的 sidecar GC 开始，之后按 [覆盖矩阵](platform-migration/coverage.json)把同一格式迁移到 Web、iOS、macOS、Windows。Apple runner 尚未实际构建的任务不标通过。

## 当前桌面主线

Windows 应用从 [Windows 执行计划](desktop-migration/windows-implementation.md) 与 [任务清单](desktop-migration/tasks.json) 接手，逐项记录在 [Windows 进度](desktop-migration/progress.md)。技术边界是 Tauri 2 原生窗口 + 随包 Node 24 运行时；桌面 UI 复用 Web 源码，桥接继续使用 `prototype/bridge` 和 `packages/canvas`，本机资料库保持 `%USERPROFILE%\\.sagernote\\canvas.sqlite`，外部 Agent 通过 stdio MCP 连接同一文件。桌面端不创建平行 Schema、数据库或 Agent 协议。

Windows 开发版已在本机编译并实际打开，Node bridge 使用隔离的开发数据库；共享契约、桥接权限、Chromium 端到端流程、Rust 检查均通过。Node 24.23.0 与 NSIS 3.13 已在本机完成 Release 构建；安装程序在隔离用户目录启动成功。安装版随包 Node/MCP 对临时资料库完成只读权限检查、直接新增/编辑/读回；独立 MCP 进程修改应用使用的隔离资料库后，已在无需重启的安装版窗口确认新增卡片和「查看更新」提示。桌面 SQLite 关闭重开、恢复点和 `.sager.json` 导入也已纳入隔离回归。GitHub [Windows run #2](https://github.com/JasperSage/SagerNote/actions/runs/47799933652) 已通过并发布 [Windows 预览版](https://github.com/JasperSage/SagerNote/releases?q=windows-preview)。当前清单进入 `WIN-04` 原生窗口多尺寸与系统 DPI 人工复核，详见[Windows进度](desktop-migration/progress.md)和[执行计划](desktop-migration/windows-implementation.md)。开发机默认 Node 16，因此旧版共享脚本和桌面开发需显式使用 Node 22.22.1，安装包由 Node 24.23.0 构建。

Markdown 编辑器与通用弹层已完成一轮改版：桌面使用原文加即时预览，手机切换编辑和预览；格式栏支持常见 Markdown 和快捷键。通用弹层在当前可见视口居中，软键盘变化时同步调整位置。实现和测试入口见[编辑器设计](product/markdown-editor.md)。本地 Chromium/WebKit、桌面多尺寸、数据恢复及随包 MCP 回归通过；实际原生窗口多尺寸和系统 DPI 人工复核仍待做。

[功能审计](product/mobile-feature-audit.md)列出 Web 已验证的闭环和原生首发缺口。[Android 执行计划](mobile-migration/android-implementation.md)是当前原生唯一主线；[任务清单](mobile-migration/tasks.json)按 `BASE-01 → ANDROID-01…10 → iOS → macOS` 排列。新设备先读本文件、[迁移进度](mobile-migration/progress.md)和[工程说明](../apps/android/README.md)，再依任务记录接着做。失败时更新进度和[决策日志](product/android-decisions.md)。此前的草稿、跨资料引用和桌面并排阅读见[实现记录](product/review-implementation.md)。

当前已验证的应用代码基线为 [`8064e3d`](https://github.com/JasperSage/SagerNote/commit/8064e3d2ad3a1446cf41c8eee8cc1de0cc25b846)；Android 媒体实现提交为 [`cd6b491`](https://github.com/JasperSage/SagerNote/commit/cd6b491e22af9f91cf1db09b26ab575e5d869bb5)。Android [run #34](https://github.com/JasperSage/SagerNote/actions/runs/47872999237) 的 JVM、APK、Android 35 Compose E2E 与预览发布均通过，产物 [android-preview-v0.1.34.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.34.1)。path-filter commit [`0edf627`](https://github.com/JasperSage/SagerNote/commit/0edf627ba0bed8cbe383296b0b7cc013faf443cf) 的 Android [run #36](https://github.com/JasperSage/SagerNote/actions/runs/47879759797) 首次 Compose E2E 遇到确认框刚关闭时的 `performMeasureAndLayout called during measure layout`，重跑该失败 job 后通过并发布 [android-preview-v0.1.36.2](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.36.2)；当前待验证的测试同步修复会等下一次 Android CI。Windows [run #16](https://github.com/JasperSage/SagerNote/actions/runs/47879760045) 全步骤通过并发布 [windows-preview-v0.1.16-r1](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.16-r1)，安装包 SHA-256 为 `541e64336a6faf27644ac2ef1619327a2a61d3d3b778774925c4509908171847`。隐私/契约 [run #13](https://github.com/JasperSage/SagerNote/actions/runs/47879759841) 通过。Android/Windows/macOS/iOS 的 build workflow 现正添加 `.md` 负路径过滤，完成后纯文档提交只跑仓库隐私/契约。iOS [run #4](https://github.com/JasperSage/SagerNote/actions/runs/47866346391) 当前 attempt 排队、无 runner 步骤；macOS [run #9](https://github.com/JasperSage/SagerNote/actions/runs/47879759907) 仍排队，Apple 平台继续标记 partial。

- 默认使用浅色「云白」，可在「设置 → 外观」切换「森绿」「深海」和原有「棱镜」。主题选择存于当前浏览器，字体使用平台系统字体。 [主题和截图](product/prism.md)
- [独立 Web](../prototype/iphone/index.html) 可直接打开。源码在 [`apps/web`](../apps/web/README.md)，原生工程入口在 `apps/ios`、`apps/android`、`apps/macos`。主题和 Schema 供各端共用。 [目录与职责](architecture.md)
- 手机底部固定「画板」「资料库」和随页面变化的「添加／新建」。首次打开是个人画板，示例仍在资料库。原有 `A/B/P` 资料沿用 ID。归档格式为 `sagernote.library@1`，旧画板包也能导入。
- IndexedDB 和 SQLite 保存校验代数，保留最近最多三个恢复点。恢复备份默认放到新文件夹。跨设备迁移或防止存储清理时，另存完整 `.sager.json`。
- 默认纵向滚动，从画板边缘向任一方向起笔圈选，多次圈选可累加。按住卡片约 320 ms 有进度条，完成后可拖动。流程图聚焦当前卡片，支持打开来源并返回。
- 圈选后可「交给 Agent」，可取消勾选只读参考卡。请求按 ID 在当前浏览器持久化。MCP 使用 `sager_selection` 核对范围和版本后写回，静态 HTML 粘贴 JSON 并预览后应用。排序和连线需额外排列权限。 [交互流程](product/design.md) · [修改契约](../packages/contracts/selection-edit.v1.schema.json)
- 点文字卡片直接阅读，顶部可编辑，保存回阅读页。「查看 → 展开文字」在卡片内显示全部正文。读、写、预览共用 `cards.body` 中的 Markdown 原文，预览按需生成。 [手势与 Markdown](product/design.md)
- 「文件菜单」负责重命名、移动、导出和回收。「选择」和有历史时的「Agent 请求」放在画板上，设置从资料库进入。概览的四种视图分别用于读结论、查卡片、按主题浏览与核对依赖。Agent 可以建议视图，用户决定是否点开。 [概览和菜单](product/design.md)
- 版本化的 Canvas、Element、Insight 契约在 `packages/contracts`。类型版本、卡片内容版本和关系版本独立。自定义卡片与 AI 分析都支持导入、预览和采用。旧数据可继续读取。
- [本机 MCP](../prototype/bridge/README.md) 可授权一份资料、一个文件夹或全库，提供跨资料查找、版本化上下文、原件分页与目录整理。 [Agent Skill](../.agents/skills/sagernote/SKILL.md)
- Android 已加入 Gradle 9.6.0 Wrapper、Kotlin/Compose 工程、Library JSON 解析/迁移、未知字段保留、本机原子快照和三代恢复点。Compose 主路径包括文件夹/画板、流程卡片、单步阅读、Markdown 编辑/预览、长按选区、系统分享 Agent 上下文、修改 JSON 预览写回、全库备份恢复。
- Android 当前代码基线 [`9b655c0`](https://github.com/JasperSage/SagerNote/commit/9b655c0bd1a87bffbc8c56dd71d82a087f309e07) 已由 [run #58](https://github.com/JasperSage/SagerNote/actions/runs/47952538965) 验证 JVM 数据测试、APK 构建与 Android 35 Compose E2E；完整 ZIP 输入流 38 MiB 上限的虚拟超限测试通过，预览版见本文件顶部。
- Android 自动发布在 `.github/workflows/android.yml`：影响 Android/共享契约与资源的 `main` 代码推送经 Android 37.2 编译、JVM 和 Android 35 模拟器测试后创建 Debug APK prerelease；纯文档更新只跑仓库隐私/契约检查，不生成重复发布。当前 compile SDK 为 37.2、target SDK 为 36；Runner Debug 签名不能代表正式发行，部分系统升级安装需先卸载旧预览；安装前先导出 `.sager.json`。
- 当前执行环境没有 JDK、Gradle、Android SDK 或模拟器，不能声明本机编译、模拟器或真机已验收。使用 `apps/android/gradlew -p apps/android testDebugUnitTest assembleDebug`、`connectedDebugAndroidTest` 和 `python packages/contracts/verify.py` 在合适环境验证。Windows 共享契约脚本要先把 Node 24 加入 PATH，避免系统 Node 缺少 Web Crypto。
- Android 已支持应用内 OpenAI 兼容 HTTPS 模型调用；API Key 经 Android Keystore AES-GCM 加密后存于应用私有偏好，Agent 修改须经过范围/rev 校验、预览和用户确认。外部 Agent 系统分享仍可用；桌面 stdio MCP 尚未移植为 Android MCP server/client。附件持久化使用应用私有 SHA-256 sidecar，旧 inline 可读，卡片打开时按需校验并读取；bundle 文件式导入需确认后恢复，流式导出可携带原件。限额为 8 MiB/附件、32 MiB 附件总量、4 MiB manifest、38 MiB 完整压缩流和 4096 项；inline JSON 备份媒体总量为 8 MiB。模拟器已覆盖图片/音视频预览、sidecar 恢复、GC 与中断 staging 清理。ANDROID-07 仍 partial：真实 SAF provider/播放、设备低存储/强杀、损坏恢复、自定义字段编辑、PDF/思维导图、TalkBack、大字号和同步待完成。
- 接续时先读本文件顶部最新记录、[跨端进度](platform-migration/progress.md)、[覆盖矩阵](platform-migration/coverage.json)、[Android 执行计划](mobile-migration/android-implementation.md)与[Android 进度](mobile-migration/progress.md)。Android 自动测试已有 run #58 证据；下一步在真实设备验收 SAF、低空间、强杀与恢复，再继续 Web/iOS/macOS/Windows 的共享 bundle sidecar。Apple runner 未执行的作业不能算构建通过。

```sh
python apps/web/pack.py --check
node packages/contracts/verify.cjs
node apps/web/smoke.cjs
node apps/web/review-smoke.cjs
node prototype/bridge/verify.cjs --browser
```

改动 Web 或共用 JS 后先运行 `python apps/web/pack.py`。浏览器测试需要 Playwright。安装 `packages/contracts/requirements.txt` 后可运行 `python packages/contracts/verify.py` 检查标准 Schema。

[产品和主题](product/prism.md) · [截图与样例 PDF](product/mobile-web.md) · [数据设计](product/data-design.md) · [MCP 命令](product/agent-protocol.md)
