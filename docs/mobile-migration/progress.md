## Latest execution · 2026-12-15 · code head 207bd78 · Android/Windows passed; Apple runner capacity still blocks CI

Commit [207bd78](https://github.com/JasperSage/SagerNote/commit/207bd780e7e3cd7d515fcc44a236436a0d4971e8) routes iOS Simulator and macOS CI to the standard `macos-15` Apple Silicon runner after Intel jobs timed out without steps. iOS uses an arm64 simulator target; both workflows verify `uname -m` and Xcode 26.3. The macOS preview bundles the matching arm64 Node runtime and clearly states Intel Macs are not supported by this preview.

At this exact head, Repository Quality [#49368513344](https://github.com/JasperSage/SagerNote/actions/runs/49368513344), Android [#49368513610](https://github.com/JasperSage/SagerNote/actions/runs/49368513610) (data/JVM, APK and Android 35 Compose E2E), and Windows [#49368513428](https://github.com/JasperSage/SagerNote/actions/runs/49368513428) (layout, browser/MCP, storage recovery, installer and bundled MCP) passed. Android artifact 16797703432 SHA-256: `fdefe54ec4e4981c55897fb56410162eabd37866da1b45543c6efe7bffa1c902`. Windows installer artifact 16798927214 SHA-256: `9d772e5fc5ad1bc96eefc5349dab79393b7872321c4b8881233c0820f9a851f4`.

The first Apple Silicon iOS [#49368513511](https://github.com/JasperSage/SagerNote/actions/runs/49368513511) and macOS [#49368513767](https://github.com/JasperSage/SagerNote/actions/runs/49368513767) attempts were each cancelled after 15 minutes with zero steps. The first iOS job and iOS attempts 2–3 (jobs 151946575694 and 151957829826) were cancelled before runner allocation with zero steps; iOS attempt 4, job 151969514124, is queued. The first three macOS attempts (jobs 151934657611, 151950317521, 151961794985) were also cancelled before runner allocation with zero steps; macOS attempt 4, job 151973387491, is queued. No current-head Apple build or test has run. GitHub Status showed “All Systems Operational” and no Dec 14 incident, while a GitHub staff answer says macOS runner capacity peaks can cause longer waits and cancellation ([discussion](https://github.com/orgs/community/discussions/211885)). This is runner allocation, not application test evidence. We are not enabling a paid larger runner in this change.

The exact-head D: worktree passed sensitive-data scan, 12-feature × 5-platform matrix check (no status changes), shared contracts, Apple workflow YAML/architecture assertions, verifier syntax and `git diff --check`. Keep all feature/platform cells unchanged, iOS/macOS partial, T04/T05 in progress and latest fully validated application head at 21c2953. Intel Mac support remains unverified.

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

## Latest execution · 2026-12-15 · code head b77fcf1

The current change is limited to iOS UI-test timing after the Markdown quote toolbar. The test now waits for the keyboard to return before checking toolbar placement; it still fails clearly if the keyboard does not return within 8 seconds. No native editor, data contract, encrypted local storage, Agent, or MCP implementation changed.

Repository Quality [#49327123441](https://github.com/JasperSage/SagerNote/actions/runs/49327123441), Android [#49327123589](https://github.com/JasperSage/SagerNote/actions/runs/49327123589) (28/28 Compose E2E), and Windows [#49327123507](https://github.com/JasperSage/SagerNote/actions/runs/49327123507) passed. The initial job and four iOS retries (five attempts total) were cancelled before runner allocation with zero steps; latest logs return 404. The latest iOS retry was job 151848898671. macOS initial job plus three retries were also cancelled before runner allocation. Its fifth retry, [151863239155](https://github.com/JasperSage/SagerNote/actions/runs/49327123571/job/151863239155), is queued with zero steps. No new Apple build or test has run on b77fcf1. D: artifact hashes and recursive scans are in the current evidence record.

No platform acceptance changed. Keep T04/T05 in progress and iOS/macOS partial until exact-head workflows and the remaining device, interruption, storage, accessibility, and upgrade-recovery checks are completed. The older user-reported check #48745167611 was cancelled and provides no test evidence. See the [execution plan](../product/assessment-2026-12/execution.md) and [machine evidence](../product/assessment-2026-12/evidence/ci-b77fcf1-ios-keyboard-wait.json).

## Latest execution · 2026-12-14 · PR #1 head 6a53aca

Android card order changes now await durable storage completion and continue in the ViewModel scope if the board screen closes. The order menu is disabled during the write. The E2E checks the persisted card position after each legal move and the dependency guard at the end.

Repository Quality [#49310335062](https://github.com/JasperSage/SagerNote/actions/runs/49310335062) passed. Android [#49310335090](https://github.com/JasperSage/SagerNote/actions/runs/49310335090) passed all 28 Compose E2E cases; the reorder/dependency case is green. Artifact [16765155672](https://github.com/JasperSage/SagerNote/actions/runs/49310335090/artifacts/16765155672) matched digest `cd427651068e8d0687c9f8fb2a277eca8602234ff004a74c83cb44f847cd0e90`; 192 entries, no unsafe paths, CRC errors or credential hits. Windows [#49310334918](https://github.com/JasperSage/SagerNote/actions/runs/49310334918) passed installer, storage restart/recovery and MCP access checks; its artifact and installer checksums match, with no archive or credential-pattern findings. macOS [#49310334869](https://github.com/JasperSage/SagerNote/actions/runs/49310334869) passed build/DMG, MCP and storage recovery; archive and internal checksums match and scans found no paths/CRC/credential issues. iOS [#49310335034](https://github.com/JasperSage/SagerNote/actions/runs/49310335034) passed simulator build, LaunchScreen and 39/39 unit tests; first UI attempt was 5/6 because the quote-menu action was followed by a missing keyboard snapshot. Retry attempt 2 was cancelled after 15 minutes without a runner (zero steps); attempt 3 is queued.

The prior Android run's separate Compose SlotWriter teardown crash is still unresolved. The reorder timeout had a test/app timing cause: the UI operation returned before disk save and state refresh; current-head CI will validate the awaited-save fix. Keep T04/T05 and all platform feature statuses unchanged until exact-head results and separate device acceptance are recorded.

## 最新执行（2026-12-14 · PR #1 head 6d05436 · 四组 CI 通过，iOS runner 等待 XcodeGen）
## Final exact-head result · 2026-12-14 · 21c2953

Android new-card draft recovery passed the full 28/28 Compose suite on attempt 3. Attempts 1 and 2 produced separate UI instability: a Compose SlotWriter crash while disposing the Activity after search-route return, and a menu visibility timeout after two card reorder operations. Preserve both artifact scans and investigate this flake before calling Android UI automation stable.

The current iOS head passed pinned XcodeGen verification, Xcode project generation, simulator build, LaunchScreen check, 39/39 unit tests and 6/6 UI tests. macOS and Windows workflows passed their desktop builds, MCP/storage, package and checksum steps. Repository Quality passed sensitive scan, shared contracts, UTF-8 and 12×5 matrix checks.

T04 remains in progress. No coverage status cell was promoted. Physical-device interruption, process kill, low storage, accessibility, upgrade and restore acceptance remain open. Exact runs and artifact hashes are in [the 21c2953 evidence record](../product/assessment-2026-12/evidence/ci-21c2953-ios-xcodegen-pin.json).

## Latest CI handoff · 2026-12-14 · 21c2953

T04 remains in progress. Android new-card draft writes now serialize the latest snapshot and the exact 6d05436 Android run passed 28/28. The current code head [21c2953](https://github.com/JasperSage/SagerNote/commit/21c2953ba7afd598d9d8b9f5392bdce5b8e8efce) only changes iOS CI setup: install the pinned upstream XcodeGen 2.49.1 ZIP with a verified SHA-256 and a bounded download in Runner temporary storage.

The previous iOS job [#49287757097](https://github.com/JasperSage/SagerNote/actions/runs/49287757097) remained in XcodeGen installation for over 35 minutes and did not build or test the app. The new exact-head job [#49296506968](https://github.com/JasperSage/SagerNote/actions/runs/49296506968) is pending. Repository Quality [#49296507345](https://github.com/JasperSage/SagerNote/actions/runs/49296507345) passed; Android, Windows and macOS current-head workflows are still running. Keep editor recovery/navigation acceptance and all feature status cells unchanged until the new iOS workflow and device scenarios are evidenced.


PR #1 新头 [6d05436](https://github.com/JasperSage/SagerNote/commit/6d054360b671aa585e533d3fe21e09b20e796930) 修复 Android 新建卡片的自动保存反馈与快照顺序：每次编辑立即显示“正在保存到本机…”，只有当前标题和正文确实写入后才显示“草稿已保存到本机。”；单一 `snapshotFlow/collectLatest` 保存器串行处理最新快照；草稿恢复读取尚未结束时的输入不会被延迟恢复覆盖。Compose E2E 增加正文输入值断言。

- e14f388 Android run [#49283644613](https://github.com/JasperSage/SagerNote/actions/runs/49283644613)：APK、数据/JVM 测试通过，草稿恢复 E2E 在保存提示出现后读到旧快照、正文为空。artifact [16750841431](https://github.com/JasperSage/SagerNote/actions/runs/49283644613/artifacts/16750841431) SHA-256 `d251da54777d447adb094a30fb3e2ce55ecf5c68bd826c4ef5ca2d30d523446d`；59 项、CRC/危险路径/凭证命中均为 0。
- 修复头 Android [#49287757118](https://github.com/JasperSage/SagerNote/actions/runs/49287757118) 已通过：Android 35 构建与 E2E 共 28/28。artifact [16751706579](https://github.com/JasperSage/SagerNote/actions/runs/49287757118/artifacts/16751706579) SHA-256 `27b39fea340db69247b274255f027980bd35b77d7188abb091bbc318b4ec429b` 与 GitHub digest 一致；57 项、28 个测试、0 失败、路径/CRC/凭证扫描无命中。
- Repository Quality [#49287757182](https://github.com/JasperSage/SagerNote/actions/runs/49287757182)、Windows [#49287757115](https://github.com/JasperSage/SagerNote/actions/runs/49287757115) 和 macOS [#49287757065](https://github.com/JasperSage/SagerNote/actions/runs/49287757065) 已通过。macOS artifact [16752386988](https://github.com/JasperSage/SagerNote/actions/runs/49287757065/artifacts/16752386988) SHA-256 `bfe84fae11e79fd2738451a67aae60095ef785ba96bc66c99720424b60154c13`；App ZIP/DMG 内层 checksum 均匹配，嵌套 ZIP 29 项、CRC/路径错误为 0。T06 artifact [16752480197](https://github.com/JasperSage/SagerNote/actions/runs/49287757065/artifacts/16752480197) SHA-256 `a27ddbd5196f87b10d38575963caec0462cf1f880153883be9c0945a236d4103`，扫描通过。macOS 二进制的通用 `password=` 规则有两次 Node `scryptSync(password, …)` 参数名误报；已查看对应代码字符串，无凭证值，实际凭证发现为 0。扫描明细见下方机器记录。
- iOS [#49287757097](https://github.com/JasperSage/SagerNote/actions/runs/49287757097) runner 已分配，但从 12:41:57Z 起仍停在 `brew install xcodegen`，尚未开始 Xcode 项目生成、模拟器构建或 XCTest；当前没有 iOS 通过/失败结果。
- 用户报告旧 iOS run [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611)：job `cancelled`、0 steps、runner_id 0、runner 名称为空且无日志。只能确认 runner 未分配，取消原因未知；不归因于应用代码。e14f388 的 iOS job 因 PR 头推进取消于 XCTest 步骤，不能算测试通过或失败。
- D 盘源码敏感扫描、12×5 覆盖校验、Node 24.24.0 共享契约、218 文件 UTF-8 与 Android 代码 `git diff --check` 通过。此机没有 JDK/Android SDK，Android 构建由 GitHub CI 验证。覆盖格未改变；T04/T05 仍 `in_progress`；真机、强杀、低存储、系统输入中断、升级与辅助功能验收未完成。

下一步等待 6d05436 iOS run 进入模拟器构建/XCTest或以明确 job 结论结束；收齐后更新最终覆盖快照和 PR 交接。PR #1/#2 保持开放，不合并、不发布。

---

## 2026-12-14 · iOS 测试间焦点隔离修复待复验

代码头 [986246e](https://github.com/JasperSage/SagerNote/commit/986246ea6e66b9adccbe0d2420eff9b0fe764b4f) 只改 `CanvasFlowUITests`：搜索往返用例检查查询恢复后关闭搜索，并等待键盘消失。上一头 iOS UI 运行中，新建流程点名称输入框时未获得键盘焦点；其前一测试结束时搜索框与键盘仍处于聚焦态，tap 事件耗时约 60 秒。新头 iOS [#49268625126](https://github.com/JasperSage/SagerNote/actions/runs/49268625126) 模拟器构建、LaunchScreen 和 39/39 单测通过；UI 3/6 通过，3 个用例 4 项断言失败：搜索用例未能启动 App、Markdown 引用菜单未被测试定位、新建按钮 `isHittable` 断言与实际可点击/可导航状态不符。结果包 SHA 与 GitHub 一致，CRC/路径/凭证扫描无命中。Repository Quality、Android（28/28）、Windows 和 macOS 已通过。平台覆盖不升级；T04/T05、设备级恢复仍未验收。

---

## 2026-12-14 · PR #1 head 4b0da11 · iOS XCTest 运行中

4b0da11 只放宽 iOS Agent 取消单测请求开始的等待窗（3→10 秒），不改应用行为。Repository Quality、Android 28/28、Windows 和 macOS 已通过；iOS 模拟器构建与 LaunchScreen 通过，XCTest 尚未结束。

当前头 Android、Windows、macOS 与 T06 产物已归档到 `D:\\code\\_sagernote_ci_artifacts_20261214\\4b0da11`，GitHub digest 全匹配。递归 ZIP CRC、路径与文本凭据扫描无异常；Windows 安装包、macOS app.zip/DMG 的内层 checksum 均匹配。旧用户报告 run #48745167611 是取消且零步骤、无日志，确切原因未知，当前 iOS run #49241188682 正在重新验证。

D 盘敏感数据、Draft 2020-12、12×5 覆盖、UTF-8 与 diff 检查均通过。功能覆盖没有升级；T04/T05 与设备级恢复验收仍为 partial。

## 前一头 · PR #1 head 7c78666 · 已由 4b0da11 替代

针对 330ccf7 结果，7c78666 调整 Android 草稿测试，避免测试实例在异步原子写入期间反复读取文件；同时修正 iOS 画板弹层“创建”按钮处理，并增加关闭弹层断言。共享数据契约、存储格式、AI/MCP 权限未改。

- Repository Quality [#49237592010](https://github.com/JasperSage/SagerNote/actions/runs/49237592010) 已通过；Android [#49237592056](https://github.com/JasperSage/SagerNote/actions/runs/49237592056)、iOS [#49237592092](https://github.com/JasperSage/SagerNote/actions/runs/49237592092)、Windows [#49237591993](https://github.com/JasperSage/SagerNote/actions/runs/49237591993)、macOS [#49237592114](https://github.com/JasperSage/SagerNote/actions/runs/49237592114) 仍在运行。
- 330ccf7 的失败分析和 artifact 校验见 [ci-330ccf7-artifact-scan.json](../product/assessment-2026-12/evidence/ci-330ccf7-artifact-scan.json)；原始包和录像留在 D 盘，不上传原始测试数据。
- 本地敏感数据、数据契约、12×5 覆盖矩阵、diff 检查通过。覆盖矩阵状态保持不变，待 7c78666 同头结果结束后再审计。

## 前一头 · PR #1 330ccf7 · 已由 7c78666 替代

PR #1 当前头 [330ccf7](https://github.com/JasperSage/SagerNote/commit/330ccf70477a391bb1e8bc26948059ad14df2566) 五组检查正在执行：Repository Quality 已通过；Android、Windows、iOS 和 macOS 均在运行。测试只调整后台切换验收方式，没有改应用运行逻辑。

## 上一头 · 0a83ba3 · 已由 330ccf7 替代

录屏显示旧 Home 操作后 iOS 主屏幕已出现，但 XCTest 对 app 后台状态枚举仍报错。0a83ba3 改为显式激活 SpringBoard，却仍检查 app 枚举；330ccf7 改为等待 SpringBoard 成为前台，然后恢复 app 并验证重启草稿。只有当前头结果用于验收。

## 2026-12-14 · iOS 草稿后台恢复与目录导航复测

上一轮 PR #1 头 [4a1f7a2](https://github.com/JasperSage/SagerNote/commit/4a1f7a2a1caf03762ef012f5d6afd54df1fb9a65) 的 iOS XCTest 已结束，UI 5/6。XcodeGen、模拟器构建和 LaunchScreen 已通过；父头 80722a6 的 39/39 单测通过，新增后台/前台草稿恢复 UI 用例通过。唯一失败场景是嵌套目录测试用键盘 Return 创建画板后没有打开目标路由；测试已改为点击可见“创建”按钮，整体用例失败于后台状态等待；571aefb 已覆盖 suspended 状态。T04/T05 和 iOS 平台状态不变，保持 partial，不能将模拟器验证等同真机恢复验收。

## 2026-12-14 · T04/T05 最新接续（代码头 ebe278f）

PR #1 当前代码头 [ebe278f](https://github.com/JasperSage/SagerNote/commit/ebe278ffa6e32cbcea57afb4fb82c84fcba0adbd)，仍开放、未合并。

- Android #286 的数据/JVM 测试、APK 与 Android 35 Compose E2E 通过；新用例删除防抖写入的草稿文件后将 Activity 移至 CREATED，确认 ON_STOP 会把最新标题和正文同步写回加密草稿，并可重新打开恢复。
- iOS #246 的模拟器构建、LaunchScreen、39/39 单元测试和 6/6 UI 测试通过。资料库搜索已实现；testCanvasSearchKeepsQueryWhenReturningFromLibrary 验证打开画板后返回仍保留查询词。旧进度中“iOS 搜索未同步”的描述只代表当时状态，现已由此实现和测试取代。
- Repository Quality #391、Windows #227、macOS #221 也在同一代码头通过。四端 CI 产物和哈希/隐私复扫结果保存在 D:\code\_sagernote_ci_artifacts_20261214\ebe278f。
- 覆盖矩阵更新到 ebe278f，12×5 校验通过；没有提升任何功能格。T04/T05 仍为 in_progress，草稿恢复五端保持 partial。真机/系统中断、低存储、辅助功能、升级恢复，以及 T05 的完整跨端路线与状态恢复仍待验收。

接续继续处理 T04/T05 未验收边界；不要把模拟器或桌面 CI 当作真机完成证据。PR 不合并、不发布。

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

## 最新续接（2026-12-13 · PR #1 head 04fbb71 · Android 通过，iOS 复测中）

Android #49110422414 已通过数据测试、APK 和 Android 35 Compose E2E 28/28。iOS #49110422274 正在跑模拟器测试，验证弹层期间底层 List 退出触摸和无障碍树的修复。T04/T05 仍 `in_progress`，iOS/macOS 仍 `partial`；真机、读屏、低存储、强杀和升级恢复未验收。
## 历史快照（之前的代码头）

- PR [#1](https://github.com/JasperSage/SagerNote/pull/1) 保持开放、未合并。当前代码头 [b8fc0e4](https://github.com/JasperSage/SagerNote/commit/b8fc0e428a3bc3c9705309169bca81de287660ba) 修复 iOS #225 暴露的创建命中、重复辅助功能动作与重启后导航问题；共享 Schema、存储格式和 Agent 权限未改变。
- 同头 Repository Quality [#371](https://github.com/JasperSage/SagerNote/actions/runs/49094435705) 通过；Android [#266](https://github.com/JasperSage/SagerNote/actions/runs/49094435733) 通过，Compose E2E 28/28，artifact 16667664613，APK SHA-256 7fdd59bf45136b9ca0434e7062284926142c32874f72d38839c2cf2aa2ca8e39；macOS [#201](https://github.com/JasperSage/SagerNote/actions/runs/49094435711) 通过，artifact 16668134928，DMG SHA-256 a081b0200924a87c0027e46685917e60d8d4c6f9f6d9cba5e6cdba5ca8d9be61、app ZIP SHA-256 2bd9e8ada450b9d21b3e20beb47ffb5c07c0929cf65bd64b2d4a5b281db9ef6c；Windows [#207](https://github.com/JasperSage/SagerNote/actions/runs/49094435710) 通过，artifact 16668536121，安装包 SHA-256 81ac2279f95424bed4de98faa2604dced20af3e93d43e20d1913ba1f617d9866。
- iOS [#226](https://github.com/JasperSage/SagerNote/actions/runs/49094435694) attempt 1 在 48 分钟后失败，停留在 Install XcodeGen，未进入项目生成、模拟器构建或测试；日志接口返回 404，且无 artifact，根因未确认。 attempt 2 已通过 XcodeGen 安装、Xcode 项目生成和 iOS 模拟器构建；当前 XCTest/UI 测试步骤仍在运行，结果 artifact 尚未上传。前一头 #225 的 UI 失败 artifact [16667340441](https://github.com/JasperSage/SagerNote/actions/runs/49088616637/artifacts/16667340441)，ZIP SHA-256 dd75aef6b9d34a078e565fc1e71855dd440f1c6099458cfc3d8f9efbfb072e19；当时 38/38 单测通过、UI 3/6 失败。
- T06 的 macOS 与 Windows benchmark 都使用 8 MiB 合成附件、342 个 24 KiB 分页、30 轮冷/热样本；冷启动每进程总读取 16 MiB（含 8 MiB 完整性读取），未授权读取为 0，取消只读回 24 KiB。冷启动 p95：macOS 332.63 ms、Windows 133.53 ms；热读取 p95：298.95 ms、121.06 ms。benchmark artifacts：macOS 16667588012、Windows 16668256199。
- local copy passed隐私扫描、229 个文件 UTF-8、12×5 覆盖、JS/Python 契约、Web 打包与 342 页合成恢复检查。原始用户报告的 iOS [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 在 0 steps 取消，不是代码构建结论。
- 覆盖状态不变：T04/T05 为 `in_progress`，iOS/macOS 为 `partial`；真机、无障碍、低存储、强杀、升级和跨设备恢复仍待验收。

接续：监控 iOS #226 的 XcodeGen 步骤直至终态；若 runner 超时或失败，保存日志与结果包并检查首个可复现故障，再重跑当前 iOS 和五端工作流。不要把 iOS 或五端整体标成完成。

## 历史快照（2026-12-13 · PR #1 head b8fc0e4 · iOS #226 attempt 1 运行中）

- iOS run #225：模拟器构建、38/38 单测通过；UI 3/6 失败。失败集中在键盘创建目标命中、重复无障碍动作、重启后点开已保存画板不导航。artifact 16667340441，SHA-256 `dd75aef6b9d34a078e565fc1e71855dd440f1c6099458cfc3d8f9efbfb072e19` 已归档。
- b8fc0e4 使用稳定导航路由，让名称弹层只保留一个创建目标，并在键盘显示时上移；同头 iOS #226 正在验证这三处交互。代码变更没有触及共享数据契约或存储格式。
- 同头质量检查 #371 通过；Android #266、iOS #226、macOS #201、Windows #207 正在运行。本地隐私扫描、源码编码、共享契约、12×5 覆盖与 Web 包检查通过。
- T04/T05 仍 `in_progress`，iOS/macOS 仍 `partial`。模拟器结果不会替代真机、VoiceOver、低存储、强杀恢复和跨设备验证。

接续：检查 #226 attempt 2 的 XCTest/UI 与结果包；若失败，依据报告修复后重跑 iOS 和五端 CI。安装失败与源码测试失败分开记录。

## 2026-12-13 · Four platform workflows passed; iOS XCTest remains active

- Current head 10bba997eba5ab3431b824e737852aea76dda9fa passed Repository Quality, Android, macOS and Windows workflows. Android E2E is 28/28; macOS DMG/app ZIP and Windows installer were hash-checked and saved in the D archive. See docs/HANDOFF.md for artifact IDs, hashes and paths.
- iOS run 49088616637 built the simulator app successfully; XCTest/UI remains active with no result artifact. The prior run 49082017361 passed 38/38 unit tests but had 7 UI failures from duplicate creation actions and one runner launch timeout. Artifact 16663989306 is retained at 本地证据归档.
- Commit 10bba99 separates accessibility IDs for the inline and keyboard actions and tracks UIKit keyboard visibility. The current iOS run validates the updated UI queries and hidden state.
- T04/T05 remain in_progress; iOS/macOS remain partial. No feature coverage was promoted. Real-device, accessibility, low-storage, process-kill, upgrade and cross-device acceptance remain open.

Next: collect iOS run 225 and its result bundle. Repair only reproducible product failures, then update the matrix and handoff; do not infer device acceptance from CI.
## 2026-12-13 · PR #1 head c27273d · iOS/Android regression work in progress

- iOS #49082017361 on c27273d has a successful simulator app build; XCTest and UI tests are still running. The preceding ad472d7 run passed 38/38 unit tests but only 2/6 UI scenarios. Its four failures involve the focused name field losing keyboard focus, an invalid keyboard-toolbar hit target, a disabled Create action despite a visible non-empty value, and a restart flow that stalled while opening the saved canvas. The result bundle and hash are retained at 本地证据归档.
- Commit c27273d keeps the inline action row in the view tree while the keyboard is shown, hiding it from accessibility/hit testing while the keyboard toolbar action is active. This targets focus churn; the new iOS UI run is the acceptance evidence.
- Android #49082017385 attempt 1 passed data/JVM and APK build but Compose E2E was 27/28. The reorder-menu test timed out waiting for “上移”. Attempt 2 could not resolve Kotlin serialization Gradle plugin 2.4.10 before tests; attempt 3 is running. Reports and hashes are retained under 本地证据归档 and android-run-264-attempt2.
- On c27273d, Repository Quality #49082017363, macOS #49082017383 and Windows #49082017404 passed. Sensitive scan, 217-file UTF-8, 12×5 coverage, shared contracts, standalone Web package and 8 MiB restore checks passed locally.
- No feature coverage changed. T04/T05 remain in_progress; iOS/macOS remain partial. The original iOS run #48745167611 had zero steps and was cancelled, so it is not source evidence.

Next: finish the current iOS and Android retries, repair reproducible failures, and rerun all five workflows on the final code head. Device, accessibility, low-storage, upgrade and cross-device acceptance remain open.

## 2026-12-13 · PR #1 head ad472d7 · creation UI regression under recheck

- iOS #222 on 8d7b9e2 passed simulator build and 38/38 unit tests, but failed 6/6 UI scenarios (10 assertions). The typed name and enabled/hittable create target were present; pressing it did not commit folder/board creation, so later navigation and restore checks could not proceed. Artifact 16660342945, SHA-256 `sha256:dc75926750e46066548cb8dff61fbcd1e9666f394be154a75b095be7a0c6da24`, is retained under `本地证据归档`.
- Commit ad472d7 exposes a single create action in the keyboard toolbar while focused and one inline action otherwise. The same accessibility ID is never present twice. Five current-head CI workflows are running; see [execution log](../product/assessment-2026-12/execution.md).
- local privacy scan, UTF-8, 12×5 coverage, JS/Python contracts, Web standalone and 8 MiB recovery checks passed. Original iOS #48745167611 was cancelled with zero steps.
- Keep T04/T05 `in_progress` and iOS/macOS `partial`. Physical devices, accessibility, low storage, interrupted writes, app upgrade and cross-device restore remain unverified.

Next: finish the ad472d7 workflows, inspect iOS result bundle, fix if needed, then rerun the five checks on the final code head. Do not promote coverage on simulator compilation alone.


## 2026-12-13 · PR #1 head 8d7b9e2 · iOS regression fix under test

- iOS #221 on the prior head built the simulator App, then failed 1/38 unit tests and 3/6 UI tests. Commit 8d7b9e2 repairs the cancellation fixture, removes duplicate create accessibility actions, keeps keyboard focus after Markdown formatting, and dismisses input focus on close/save. It does not change the shared data format or storage.
- On 8d7b9e2, Repository Quality #367, Android #262, macOS #197 and Windows #203 passed. iOS #222 compiled the simulator App and remains in XCTest/UI; no final result is available yet. Artifacts are linked in [the execution log](../product/assessment-2026-12/execution.md).
- local privacy scan, UTF-8, 12×5 matrix, JS/Python contracts, Web standalone packaging and 8 MiB synthetic recovery passed. The original iOS #48745167611 had zero steps and was cancelled before runner allocation.
- Keep T04/T05 `in_progress` and iOS/macOS `partial`. Physical devices, VoiceOver/large text, low storage, interrupted writes, app upgrade and cross-device restore still need evidence.

Next: finish iOS #222 and archive its xcresult. If it fails, inspect the failing test screenshot/accessibility tree, patch, then rerun all five workflows on the new code head. Do not promote coverage from a simulator build alone.


## 2026-12-13 · 同头四项通过，iOS #221 测试运行中（1adecdd）

- Repository Quality #366、Android #261、macOS #196、Windows #202 成功；Android 数据/JVM 与 APK 通过，Compose E2E 28/28。安装包及归档 SHA-256 在 `本地证据归档`。
- iOS #220 旧头通过 simulator build 和 38/38 XCTest，但 UI 2/6。截图层级显示新建按钮中心被系统键盘辅助栏遮挡约 20pt。#221 把新建名称状态提升到稳定父视图、将主动作放进键盘工具栏，并把更多格式菜单改为锚定 Menu。
- 同头 iOS #221 simulator app build 通过，测试步骤仍在运行；尚无 38 项单测、六项 UI 结果或结果包，不能标成功。原始 #48745167611 在 runner 第一步前取消，0 steps。
- 不改共享 Schema、密文草稿、恢复点或权限；12×5 特性覆盖状态不升级。T04/T05 仍 in_progress，iOS/macOS 仍 partial。真机与无障碍、低存储、进程中断、跨设备恢复验收仍缺。

接续先拿到 #221 完整终态；若 UI 失败，提取 xcresult 的层级/截图并按首个可复现断言修复，再跑同头所有工作流。


## 2026-12-13 · iOS #206 失败诊断与回归修复（b1d18bc：四端 CI 通过，iOS 排队）

- f7b5cb7 头 iOS [#206](https://github.com/JasperSage/SagerNote/actions/runs/48993023213)：模拟器 App build 通过，38/38 单测通过，UI 5/6；唯一失败是 testCreateEditReadAndSelectCardForAgent 未先点击自定义名称框和等待键盘，输入没有使创建按钮启用。失败工件 [16625983394](https://github.com/JasperSage/SagerNote/actions/runs/48993023213/artifacts/16625983394)，archive SHA-256 9780e7086581ed64165df29f9840ff50601bd267d6decd61207422040a44688f。
- 根目录和嵌套目录滚动回归分别因创建 8、12 张画板耗时 569 秒、832 秒。提交 [b1d18bc](https://github.com/JasperSage/SagerNote/commit/b1d18bc06d3bf15c50db48815146d5194dae0070) 改为 6、8 张，继续验证目标行可滚动、返回后仍可见且纵向位置保持；创建画板用例显式触碰输入框并等待键盘。
- 当前头 CI：质量 [#352](https://github.com/JasperSage/SagerNote/actions/runs/48998482577)、Android [#247](https://github.com/JasperSage/SagerNote/actions/runs/48998482611)、Windows [#188](https://github.com/JasperSage/SagerNote/actions/runs/48998482576)、macOS [#182](https://github.com/JasperSage/SagerNote/actions/runs/48998482589) 已通过。iOS [#207](https://github.com/JasperSage/SagerNote/actions/runs/48998482572) attempt 1–3 均取消且 0 steps；job [150724758910](https://github.com/JasperSage/SagerNote/actions/runs/48998482572/job/150724758910) 未分配 runner。本机没有 Xcode。
- T04/T05 仍 in_progress；iOS/macOS 仍 partial。未因旧头通过或新头排队提升覆盖。

## 2026-12-12 · Android AtomicFile 失败写入恢复通过

- PR #1 当前代码头 `b62b529`；Android [#245](https://github.com/JasperSage/SagerNote/actions/runs/48979819266) 的 JVM/data、Debug APK 与 Android 35 Compose E2E 全通过。
- 新增 `failedAtomicWriteKeepsLastCommittedDraftAndLeavesNewDraftAbsent()` 仪器回归：半量 payload 写入后注入 IOException，既有草稿读回成功，首次失败草稿未出现；写入 seam 的生产默认仍直接写入完整加密 payload。
- APK 工件 [16618709975](https://github.com/JasperSage/SagerNote/actions/runs/48979819266/artifacts/16618709975)，SHA-256 `c98304cd34908a19ff59c953690b1dc5e59564f70b1a3aee042a1f4cf2df2c92`。
- 同一代码头 Windows #186 和 macOS #180 通过；iOS #205 attempt 1 有两项 UI 断言失败；attempt 2 的模拟器构建与 38/38 单测通过，但 UI runner 因 AX 初始化超时未启动；attempt 3 重跑中，尚不能验收。Android 真机低存储/强杀、SAF 和 TalkBack 仍待做。

## 2026-12-12 · PR #1 head 578d3d1：iOS 草稿写入失败回归通过

- Repository Quality #349、Android #244、Windows #185、macOS #179 attempt 2、iOS #204 在代码头 [578d3d1](https://github.com/JasperSage/SagerNote/commit/578d3d1840f8437e59df16f0f15ea0dd17d115b6) 全部通过。
- iOS simulator App build、38/38 XCTest 和 6/6 UI 测试通过；新增的失败原子写入测试确认已有草稿仍可读，首次失败的新草稿不会呈现为已保存。[测试工件 16618325056](https://github.com/JasperSage/SagerNote/actions/runs/48973359400/artifacts/16618325056) · SHA-256 `4aea1f5b9e0beca69dab5bab7704c3e9babdbfef30b625c406ce8d4fbcf3fc4d`。
- Android #244 通过 JVM/data、Debug APK 和 Android 35 Compose E2E；Windows #185 通过浏览器/MCP、NSIS 与恢复；macOS #179 attempt 2 通过 WebKit、App/DMG、包内 MCP 和恢复。macOS attempt 1 是 runner DNS 不能解析 `index.crates.io`，重试成功。
- 原始 iOS [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 在 0 steps 取消；这不是源码失败或成功。当前 iOS #204 已实际完成构建和测试。
- T04/T05 仍为 `in_progress`，iOS/macOS 和整体移动端仍为 `partial`。真机、VoiceOver、低存储、写入中强杀及跨设备恢复未覆盖。

# 移动端迁移进度

# 移动端迁移进度

## 2026-12-10 · Android Agent transport 回归通过，Apple UI 等待 runner

- Android #153 的 JVM/data、APK 和 Android 35 Compose E2E 通过；注入 HTTPS fake connection 覆盖请求头、重定向、响应超限、取消断开；Keystore 仪器覆盖 endpoint 隔离和凭证清除。Repository Quality #258 通过。
- Windows #94 全流程通过，含共享合同、浏览器/MCP E2E、Tauri/Rust 测试、存储检查和 NSIS 安装包。
- iOS #110 的 31 个 XCTest 通过；UI 测试因预览按钮 `isHittable` 误判失败。head 75b835d 已加入坐标触碰修正和随机 Keychain 账号删除后重读 XCTest。iOS #113、macOS #88 尚无 steps，不视作通过。
- T03 仍 in_progress；iOS 新 UI 与 Keychain 测试等待真实 runner 验证。


## 2026-12-10 · Android Agent transport 回归通过，iOS UI 等待 runner

- Android #151 的 JVM/data、APK 和 Android 35 Compose E2E 已通过；注入 HTTPS fake connection 覆盖请求头、重定向拒绝、响应超限、取消断开，Keystore 仪器覆盖换 endpoint 不复用旧 Key 与清除。Repository Quality #256 通过。
- iOS #110 的 31 个 XCTest 单测通过，但 UI 测试被预览按钮的 `isHittable` 断言阻断；按钮坐标在键盘上方。head 5cb3b25 已将断言改为检查键盘边界并用坐标触碰。iOS #111、macOS #86 尚 queued 且无 steps，不视为通过。
- T03 仍 in_progress；iOS 的编辑/预览/保存/读回 UI 流程要等真实模拟器 runner 验证。没有把 Android 成功外推到 Apple 平台。


## 2026-12-09 · Android 自定义卡片 Markdown 正文回归通过

- Android #98 的 JVM/data、APK、Android 35 Compose E2E 全通过；artifact 16221960539，SHA-256 31dd124b8a3fd94e25c22074ae0b357cd5c283e89dab2205d5a969168f80c944。验证正文和 Schema 字段编辑、保存、重开及 Markdown 预览。
- 代码修复 ba7d06f 限定 Markdown 预览语义容器；维护提交 3c87ee3 只将 Android Kotlin 源码与测试行尾规范为 LF，匹配 eol=lf，无行为变化。会在提交后重跑 Android CI。
- Windows #39 的浏览器/MCP、Rust、恢复与安装包全通过。iOS #58、macOS #33 重跑无 runner steps，维持 partial。Android 整体仍 partial，其他真机/SAF/恢复项目未验收。
## 2026-12-09 · 自定义卡片 Markdown 正文编辑（Android E2E 待 CI）

- Web 和桌面共享自定义卡片编辑器已补 Markdown 正文保存/渲染；Android 自定义卡片编辑器已有正文栏，本轮将 Compose E2E 扩展为正文与字段共同编辑、保存后重新打开并检查渲染。代码见 [`8902a09`](https://github.com/JasperSage/SagerNote/commit/8902a095d59cf87d1ea01812bbc8de06d7e3025d)。
- Android #95 验证的是字段表单编辑，不覆盖本次新增的正文 UI 断言；当前 head 的 Android workflow 尚待启动。iOS 领域测试覆盖正文保存，但当前代码尚无模拟器构建证据。
- Web Playwright smoke 已包含 Markdown 新建/编辑/详情/导出往返；本机缺 Playwright 未能启动，等待 Windows CI。Android 真实 SAF、低存储/强杀、读屏和大字设备验收继续作为人工缺口。

## 2026-12-09 · 跨平台 Schema 自定义字段编辑（Android 通过；iOS 待构建）

- Android 与 iOS 现按类型 Schema 编辑文本、数字、布尔、选项、列表和已有媒体引用；标题、Markdown 正文和自定义值通过一次 rev 校验保存。未知字段继续保留。Android Compose E2E 验证编辑、保存、关闭后重开；领域测试覆盖 rev 冲突和未知字段。Android [run #95](https://github.com/JasperSage/SagerNote/actions/runs/48153263537) 全部通过，APK artifact [16213080308](https://github.com/JasperSage/SagerNote/actions/runs/48153263537/artifacts/16213080308)。
- iOS `CanvasScreen` 与 `CanvasDocument` 编辑代码和 XCTest 已加入 [fb6b2de](https://github.com/JasperSage/SagerNote/commit/fb6b2dee4913467f5d9c8bcc27f9536e469b98d0)，但 [run #55](https://github.com/JasperSage/SagerNote/actions/runs/48153263483) queued、0 steps，尚无编译证据。Android/iOS 的类型导入/管理、原生附件采集仍未完成。
- 下一步先检查 iOS runner 是否启动，再实现类型管理与媒体采集。真实设备 SAF/文件提供方、低存储/强杀、读屏和大字体验收保持待办；不要因 Android 模拟器通过而提升其他端状态。

## 2026-12-09 · Android-09 无障碍导航与大纲切换（Android #84 全通过）

- 资料库的“•••”操作菜单和画板的“‹”返回箭头现分别公布“资料库操作菜单”“返回资料库”语义名称，避免屏幕阅读器只读出图形符号。
- 新增 Compose E2E，通过可访问名称打开资料库菜单并确认新建入口可见，以及通过返回语义从画板回到资料库。Android [run #83](https://github.com/JasperSage/SagerNote/actions/runs/48112074110) 的大纲切换测试触发 Compose `SlotWriter.moveSlotGapTo` 数组越界，仪器进程崩溃；菜单语义测试已通过、返回语义测试未执行。
- 代码提交 [66be9c3](https://github.com/JasperSage/SagerNote/commit/66be9c3ce1eff87d1cee56f5b0accb684b1db02d) 先关闭大纲 Dialog，等待一帧后再打开来源卡片 Dialog。Android [run #84](https://github.com/JasperSage/SagerNote/actions/runs/48115312437) 全流程通过，Android 35 报告为 19 tests、0 failures；资料库菜单语义、画板返回和大纲切换回归均通过，artifact [16193966346](https://github.com/JasperSage/SagerNote/actions/runs/48115312437/artifacts/16193966346)。Repository Quality [#189](https://github.com/JasperSage/SagerNote/actions/runs/48115312565) 通过。敏感扫描、平台矩阵、共享 Schema、MCP 回归和差异检查本地通过；共享 JS 检查使用 Node 22.22.1。
- Android-09 仍为 `partial`：Compose E2E 通过，但真机 TalkBack、最大系统字号、方向/分屏、折叠屏和实体触控检查尚未完成；自动化语义测试不代替设备验收。

## 2026-12-09 · Android Agent 凭证清理与备份边界（CI #80 全通过；真机待验）

- `AgentConnectionStore.clear()` 现在先同步提交凭证删除，再移除 Keystore 密钥；删除写入失败会保留可见错误，不会在界面上误报成功。ViewModel 捕获清理失败并保留当前连接状态供用户重试。
- 新增 Android 仪器测试，验证 API Key 在偏好中仅保存密文、资料库备份不包含独立连接凭证、Android 自动备份关闭、同一 HTTPS 地址可复用 Key、换地址必须重新输入、清除后偏好和凭证读取均为空。请求只发送圈选内容、HTTPS 限制、越选区修改拒绝和 stale rev 拒绝已有规则/数据层测试覆盖。
- Android run [#78](https://github.com/JasperSage/SagerNote/actions/runs/48101041250) 的 JVM/APK 通过，但仪器测试编译因 `JsonLibraryStore` 漏传 `seedJson` 失败；已修复测试夹具。run [#79](https://github.com/JasperSage/SagerNote/actions/runs/48103191596) 的 JVM、APK、instrumentation 编译通过；Android 35 报告含 17 项测试、0 失败、测试退出码 0，三项 `AgentConnectionStoreTest` 均在报告中。
- #79 的 Gradle 和 17 项仪器测试通过，workflow 却因 Runner 将多行脚本拆成独立 shell 而 exit 2。代码提交 [`755ed36`](https://github.com/JasperSage/SagerNote/commit/755ed3626ce59e660a9df55bff2ddafb2c3321c4) 把 Gradle、日志尾部和退出码放入同一命令；Android [run #80](https://github.com/JasperSage/SagerNote/actions/runs/48105550895) 全流程通过，artifact [16189400578](https://github.com/JasperSage/SagerNote/actions/runs/48105550895/artifacts/16189400578) 的 XML 显示 17 tests、0 failures、exit 0。Repository Quality [#185](https://github.com/JasperSage/SagerNote/actions/runs/48105550907) 通过。
- 当前没有本机 JDK/Android SDK；Android `agent_api_and_mcp` 仍为 `partial`，凭证回归已验收但 Android 原生 MCP Host、真实设备、系统备份恢复与进程中断仍未完成。

## 2026-12-08 · Android-09 卡片手势反馈与无障碍语义（Android run #75 全通过；真机待验）

- 代码提交 [b72d79d](https://github.com/JasperSage/SagerNote/commit/b72d79d783fd6f869335c51931c1df4c10efcda2) 增加跟随系统长按时限的线性进度反馈，并让卡片公布标题、选中状态和长按动作；卡片菜单只保留上移/下移。点按仍直接阅读，滚动手势由 combinedClickable 取消，选择仍有原有触觉反馈。
- Compose E2E 新增滚动不误选与菜单职责测试，并在长按测试中断言选中语义。Android [run #72](https://github.com/JasperSage/SagerNote/actions/runs/48085261036) 首次失败于 FlowCard 新增外层容器缺少闭合括号；修复后 [run #73](https://github.com/JasperSage/SagerNote/actions/runs/48085913240) 又暴露进度条还处在 Card 的 ColumnScope，Modifier.align 无法解析；将其移到卡片上层 Box 后进入 #74。
- Android [run #74](https://github.com/JasperSage/SagerNote/actions/runs/48086572106) 的 JVM 与 APK 构建通过，Compose Android 35 测试编译时发现当前依赖版本没有 assertDoesNotExist；替换为既有 assertCountEquals 后，[run #75](https://github.com/JasperSage/SagerNote/actions/runs/48087410612) 的 JVM、APK、全部 Compose E2E、artifact 和预览发布通过。预览 [android-preview-v0.1.75.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.75.1)，APK SHA-256 `00617764f5e684146895f9b54c66d4d05aabd93c17f189fc282d81948f04755f`。
- Android Compose 自动化目前覆盖手势选择、滚动取消和菜单动作；TalkBack 焦点顺序、系统大字号、横竖屏、分屏与折叠屏还没有实机记录，因此 Android 的 canvas_cards_and_gestures 和 Android 平台整体继续标记为 partial。不可用取消或排队的 Apple runner 结果替代 iOS/macOS 构建证据。
- Repository Quality [run #178](https://github.com/JasperSage/SagerNote/actions/runs/48087410500) 对最终代码和交接更新之前的主干完成敏感数据扫描、五端矩阵和共享 Schema 检查；文档交接提交 [25c49fa](https://github.com/JasperSage/SagerNote/commit/25c49fac24803341087707670a234be1f199576f) 触发的 Repository Quality [run #179](https://github.com/JasperSage/SagerNote/actions/runs/48088888866) 通过敏感数据扫描、五端矩阵和共享 Schema。下一步先完成 ANDROID-09 的 TalkBack/大字号/方向/大屏设备检查，再执行 ANDROID-10 干净克隆恢复与 Agent 权限验收；其后按矩阵依赖继续补 iOS、macOS 与 Windows，不把 Android 结果外推为其它平台通过。

## 2026-12-08 · iOS Markdown 编辑/预览闭环（UI #43 attempt 9 取消；iOS partial）

- iOS 加密快照和内容寻址附件 sidecar 的模拟器单测通过；整端仍为 `partial`。重点是键盘显示时可编辑，并完成输入 → 预览 → 保存 → 阅读的 UI 闭环。
- #36 起键盘后的正文 `isHittable` 通过；#38 确认正文输入和标题保持正确。#42 attempt 2 的模拟器构建和领域/存储单测通过，但 UI 点击「预览」后按钮值仍为「未选择」，编辑器未切换，预览内容未出现。
- #43 代码提交 [`eff2f03`](https://github.com/JasperSage/SagerNote/commit/eff2f03f3fd5e659474b4fc5ca62ac1c20202807) 将标题输入与编辑/预览分行，触控目标扩大到 44pt，先收键盘再切换模式；UI 测试增加控件不重叠和切换后键盘收起断言。attempt 1–9 均在 macOS runner 分配前取消，0 步骤启动；最近 job `147408654444` 于 11:21 UTC 取消，尚无该代码的构建/UI 证据。runner 可用后再重跑并完成编辑、预览、保存回读和 Agent 圈选验收。
- 下一步等待 Apple runner 可用后重跑 UI [run #43](https://github.com/JasperSage/SagerNote/actions/runs/48024857818)：runner 启动后先确认编译，再验收编辑器、预览、保存回读和 Agent 圈选。任何环节未通过都保持 `partial`。
- 真实设备 Keychain/媒体操作、`.sager.bundle` 导入导出、VoiceOver/大字号、外部 MCP 和 Android SAF 真机路径仍待验收；模拟器通过不等于 iOS 整体完成。

## 2026-12-08 · Android SAF 媒体流式进入 sidecar（CI #61 全通过）

- Android [代码提交 `7773f70`](https://github.com/JasperSage/SagerNote/commit/7773f705be7100ea48c30cc2754338be5739ccff) 将 SAF 文件导入改为 IO 线程流式暂存：16 KiB 分块、SHA-256 校验、单附件 8 MiB 限制、fsync 后直接安装到私有 content-addressed sidecar，再原子替换 JSON 索引。非空媒体不再先完整读入内存再编码 Base64；相同 SHA 可复用有效原件，不保存永久 URI 权限。0 字节保留 inline 兼容。
- 测试包括 `importsSafMediaDirectlyIntoSidecarWithoutInlineBase64`、`failedStreamedMediaSaveKeepsOldIndexAndCollectsOrphanAfterRecovery`、`stagesBinaryBytesAndMetadataWithoutCreatingBase64Payload`、超限虚拟流清理及零进展流。Android [run #59](https://github.com/JasperSage/SagerNote/actions/runs/47956325057) 首次被测试的未定义 `long()` 扩展挡住；#60 因 GitHub Blob 编码错误未能编译；UTF-8 恢复后 [run #61](https://github.com/JasperSage/SagerNote/actions/runs/47957546961) 的 JVM、APK、Android 35 Compose E2E 和预览 Release 全通过。repository-quality [run #59](https://github.com/JasperSage/SagerNote/actions/runs/47957546981) 通过。
- 发布 [android-preview-v0.1.61.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.61.1)，APK SHA-256 `f1d1282092cff020b2fa86c492d4d0acb47e85cecdcac8920e996859f390b2be`。本机无 JDK/Android SDK，原生证据来自 Actions。
- Android sidecar 与 ANDROID-07 仍为 `partial`：继续验收真实 SAF provider、URI 撤销/缺失、低空间和强杀恢复；之后推进 Web、iOS、macOS、Windows 的同一附件 bundle 合同，不能把 Android CI 当作其它端证据。

## 2026-12-08 · Android `.sager.bundle` 完整 ZIP 流上限（CI #58 全通过）

- 代码提交 [`9b655c0`](https://github.com/JasperSage/SagerNote/commit/9b655c0bd1a87bffbc8c56dd71d82a087f309e07) 限制完整压缩输入流为 38 MiB；计数覆盖 ZIP 成员数据、中央目录和尾随字节，拒绝时删除本次 staging。虚拟输入流回归验证超限并避免为测试分配 38 MiB 缓冲。
- Android [run #58](https://github.com/JasperSage/SagerNote/actions/runs/47952538965) 的 JVM 单测、APK 构建、Android 35 Compose E2E 和预览 Release 全通过；[android-preview-v0.1.58.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.58.1)，APK SHA-256 `2a5509c3f2a4c7b7e9e202deb2ddb26f317525ef127a3957ad11954bacba99d9`。repository-quality [run #55](https://github.com/JasperSage/SagerNote/actions/runs/47952538824) 全通过。
- 本机敏感数据扫描和五端矩阵检查通过；本机没有 JDK/Android SDK，因此 Android 原生测试证据来自 Actions。Android 仍 `partial`：真实 SAF provider、低空间、进程强杀恢复和真机播放待验收。

## 2026-12-08 · Android 恢复快照轮换减少额外空间（CI #57 通过）

- [`be926e6`](https://github.com/JasperSage/SagerNote/commit/be926e6996878d0550426d383c975ed7009e7783) 将已验证的恢复快照用同目录移动轮换，避免每次保存复制所有有效快照而额外占用媒体库大小的空间；替换主库前同步恢复目录。
- #56 暴露了新测试的夹具问题：`.bak2` 已存在，不能直接建同名目录；修正提交为 [`0eb5ee2`](https://github.com/JasperSage/SagerNote/commit/0eb5ee2d086fa20a4ddd6406066449c4f5f6eba1)。Android [run #57](https://github.com/JasperSage/SagerNote/actions/runs/47939716818) JVM、APK、Android 35 Compose E2E 和预览 Release 全通过；[android-preview-v0.1.57.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.57.1)，APK SHA-256 `3a9033ffd319ea21c2dd1b19fa74193af17cc5f15ca147b46101a1140d9c99a6`。repo-quality [run #46](https://github.com/JasperSage/SagerNote/actions/runs/47939716804) 全通过。
- 故障回归通过非空 `.bak2` 目录阻断移动，验证当前主快照和 `.bak1` 字节不变且 `.tmp` 清理；移除阻塞后可正常重试。它验证失败路径保留，不等于真机低存储/物理断电验收；ANDROID-07 仍 partial。

## 2026-12-08 · Android 私有附件目录拒绝符号链接（CI 全通过；ANDROID-07 仍 partial）

- [`12e5461`](https://github.com/JasperSage/SagerNote/commit/12e5461d6f488cb96d95ac1db3bce273d79411d7) 将写入前的 assets/staging 验证改为 `NOFOLLOW_LINKS`；若任一目录是符号链接则拒绝导入/恢复写入，不修改当前快照或外部目标。
- Android [run #55](https://github.com/JasperSage/SagerNote/actions/runs/47936600790) 的 JVM 单测、APK、Android 35 Compose E2E、artifact 与 main 预览 Release 全通过，产物 [android-preview-v0.1.55.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.55.1)，APK SHA-256 `f9e1bc0a54c99760287c278ca3e311bd30d8b0eac6cb284a520dc1c98380ed45`；repo-quality [run #43](https://github.com/JasperSage/SagerNote/actions/runs/47936600747) 全绿。
- 新增 JVM 回归覆盖 sidecar 根目录与 staging 链接；确认保存失败且主快照和外部 marker 内容不变。矩阵审计 SHA 以 `12e5461` 更新；仍需在真机确认 SAF、低存储和系统强杀行为。

## 2026-12-08 · Android 清理中断暂存文件（CI 全通过；ANDROID-07 仍 partial）

- [`ea8d55e`](https://github.com/JasperSage/SagerNote/commit/ea8d55e8533ded97022a6feb66957bbb9588afd2) 在成功加载后清理 sidecar staging 直接子级中已知 `asset-stage-*.tmp` 与 `bundle-stage-*.tmp`。只处理普通文件，不跟随链接或递归；非 SagerNote 文件保留。运行中存储锁仍串行保护写入。
- Android [run #54](https://github.com/JasperSage/SagerNote/actions/runs/47934708614) 的 JVM 单测、APK、Android 35 Compose E2E、artifact 与预览 Release 全绿，产物 [android-preview-v0.1.54.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.54.1)，APK SHA-256 `71a6454b32d1239740c563b0977e352354cd393624cf87f92b72f1384bf867dd`。repo-quality [run #41](https://github.com/JasperSage/SagerNote/actions/runs/47934708894) 全通过。
- 新增启动恢复测试：模拟强杀留下 asset/bundle 两种临时文件，确认它们被清理，同时保留用户命名的 `.tmp` 和 staging 子目录。结合 [#53 的快照引用 GC](https://github.com/JasperSage/SagerNote/actions/runs/47932889033)，已自动验收启动清理、恢复点保留和安全回收；真机 SAF、低空间/实际写入中断仍待验收。
- 五端矩阵基线更新为 `ea8d55e`。下一步覆盖低存储与恢复失败路径、真实 SAF provider/音视频播放，再扩展共用 sidecar/bundle 契约到 Web、iOS、macOS、Windows。

## 2026-12-08 · Android sidecar 回收（CI 全通过；功能仍 partial）

- Android 主线提交为 [`7eafdf5`](https://github.com/JasperSage/SagerNote/commit/7eafdf56df91915ffb60b9f465aba291863670c2)。成功加载资料库后才尝试 GC；当前库与 `.bak1`—`.bak3` 都解析并收集引用后，才删除无引用的 SHA 文件。未知/损坏快照、非普通附件文件、符号链接和 staging 都会保留；GC 失败不会阻止用户打开资料库。
- 新增 JVM 回归：删除当前卡片后只要恢复点仍引用附件就保留；三个快照全部轮转掉引用后才清理；遇到未来版本快照时跳过清理。测试夹具的 sidecar 目录创建问题已在 `7eafdf5` 修复。
- Android #51 因第一次远端文件同步被截断而编译失败；`ecad070` 恢复完整源码。#52 完整编译成功，但上述夹具失败；修复后的 [run #53](https://github.com/JasperSage/SagerNote/actions/runs/47932889033) 的 JVM 单测、APK 构建、Android 35 Compose E2E、artifact 上传与 main 预览 Release 全通过，发布 [android-preview-v0.1.53.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.53.1)，APK SHA-256 `b061a77417da0aa28a4432e8bd135e088cadc45ff510a7141a3512723f0320b1`。仓库质量 [run #39](https://github.com/JasperSage/SagerNote/actions/runs/47932889157) 全绿。
- 本机敏感扫描、9×5 覆盖矩阵、Web standalone、Node 24 共享合同、Python Draft 2020-12/ZIP 合同与 whitespace 检查通过；系统 Node 16 不支持共享脚本需要的 Web Crypto，改用 Codex Node 24.22.3 运行。没有 JDK/Android SDK，本地不能编译 Android。
- 覆盖矩阵 SHA 更新到 `7eafdf5`，Android 仍 `partial`。下一项覆盖低存储、写入中断、进程强杀、缺失原件与真实 SAF provider/播放；Android 证据不可替代 Web、iOS、macOS、Windows 的构建和验收。

## 2026-12-08 · Android 媒体按需读取（Android CI 全通过）

- Android worktree 加入 sidecar 延迟读取：资料库启动和普通保存只校验侧车元数据/文件长度；打开图片、音频或视频卡片时才校验 SHA-256 并打开私有原件，关闭时仅清理 legacy inline 格式生成的临时缓存。图片按最大显示尺寸采样解码。
- `.sager.bundle` 导出从 content-addressed sidecar 逐文件流式写入 ZIP，并在写入时校验长度/摘要；`.sager.json` inline 备份的媒体合计上限为 8 MiB，超过时提示改用 bundle，避免低内存设备一次展开整库媒体。
- Android 代码提交 [`a434afc`](https://github.com/JasperSage/SagerNote/commit/a434afc02a897876470ec6725a48d0f338f7769d) 加入按需媒体读取、图片采样解码、sidecar bundle 流式导出和 8 MiB JSON 媒体限额。启动/普通保存只校验侧车元数据和长度；打开媒体或导出 bundle 时校验 SHA-256。相同长度的内容损坏会在打开时发现，需用外部完整备份恢复。
- Android [run #49](https://github.com/JasperSage/SagerNote/actions/runs/47927221539) 的两项存储测试因旧 fixture 内已有迁移 sidecar，却调用 inline 兼容导出而失败；修正测试 seed 后，[run #50](https://github.com/JasperSage/SagerNote/actions/runs/47927947990) 的 JVM 测试、APK、Android 35 Compose E2E、artifact 与预览 Release 全通过。产物 [android-preview-v0.1.50.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.50.1)，APK SHA-256 `de60c034dfa0df82914fee1baba88690b9647e23927af05dc6bbc52a8679cf67`。repository-quality [run #35](https://github.com/JasperSage/SagerNote/actions/runs/47927947505) 全步骤通过。
- repo-quality [run #33](https://github.com/JasperSage/SagerNote/actions/runs/47927221564) 的敏感数据扫描通过，但矩阵 JSON 读取失败：提交时经 Git blob API 生成的文件编码错误。已修复为 UTF-8 blob；[run #34](https://github.com/JasperSage/SagerNote/actions/runs/47927441682) 和 [run #35](https://github.com/JasperSage/SagerNote/actions/runs/47927947505) 的敏感扫描、覆盖矩阵、Web pack、Node/Python 契约均通过。本机无 JDK/Android SDK，原生构建和模拟器证据来自 run #50。
- 还未解决：sidecar GC 与三代恢复点引用保护、低空间/强杀、真机 SAF provider/播放、删除 E2E、PDF/思维导图、无障碍、自定义元素编辑，以及 iOS/macOS/Windows/Web 对 sidecar bundle 的一致迁移。覆盖矩阵继续保持 Android partial。

## 2026-12-08 · bundle 文件式暂存与确认恢复（Android CI 全通过）

- [`4569f12`](https://github.com/JasperSage/SagerNote/commit/4569f12c60d573f1f1b824f580b37ae65776a0e6) 将 `.sager.bundle` 导入改为逐项流式解压到应用私有 cache staging，校验路径、manifest、成员集、声明长度与 SHA-256；每项 8 MiB、附件合计 32 MiB、manifest 4 MiB、最多 4096 项。用户确认后，附件进入持久的 SHA-256 sidecar，再切换资料库索引；取消和进程遗留暂存会清理。
- Android [run #48](https://github.com/JasperSage/SagerNote/actions/runs/47920381896) 的 JVM 单测、APK 构建、Android 35 Compose E2E、artifact 上传和预览 Release 全通过；[android-preview-v0.1.48.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.48.1)，APK SHA-256 `f8915d616316a63243e40d96260ec91735bcc3f017a34b0cf663b96e36a90807`。新测试验证 file-backed 等待确认、恢复到 sidecar 后供 UI 读取、坏暂存原件不替换索引及 staging 清理。
- repository-quality [run #31](https://github.com/JasperSage/SagerNote/actions/runs/47920382026) 与本机敏感扫描、Web 单文件一致性、覆盖矩阵和 Node 24 + Python 共享契约检查通过。当前 Windows 没有 JDK/Android SDK，原生构建和模拟器证据来自 Actions；Android 附件仍为 partial。
- 后续顺序：分析 Actions 失败并修复；再实现按需媒体读取与恢复点引用保护的侧车回收；验证低空间、强杀、丢失文件和真机 SAF。之后迁移 Web、iOS、macOS、Windows；未构建/未验收端继续保持未完成。

## 2026-12-07 · BASE-01 续跑入口

- 迁移输入是包含本记录的提交。执行 `git log -1 --format=%H -- docs/mobile-migration/progress.md` 可定位本次交付，再运行 `git rev-parse HEAD` 记录实际接手起点。
- 平台为 Windows，使用 Node 24、Python、Chromium 与 Windows WebKit。共有 23 项任务，依赖顺序和引用路径已校验。新版 HTML 可直接通过 `file://` 打开。
- 已留存[手机四屏](../product/figures/mobile-overview-menu.webp)、[功能审计](../product/mobile-feature-audit.md)和[生成共享样例的脚本](../../packages/contracts/verify.cjs)。BASE-01 接手时按任务步骤提取样例，登记本机证据目录，再标记通过。
- 走查发现概览切换时标签跳位，以及流程中的现有来源被误判为已删除。已固定概览高度并修正来源查找。新版回归覆盖切换前后标签位置、原件打开和返回原节点。
- 原生任务均未开始。`IOS-01` 需要具备 Xcode 的 macOS 环境。先完成 BASE-01，同步登记审核过的基线与样例。之后 `BASE-02` 与 `IOS-01` 可并行。


## 2026-12-07 · Android 原生 MVP 开始

- 主线由 iOS-first 调整为 Android-first。任务图已排成 `BASE-01/02 → ANDROID-01…10 → iOS → macOS`；详细任务、交互闭环、失败重试和验证步骤见 [android-implementation.md](android-implementation.md)。
- 工作树基线来自上一条主干提交；本轮新增 Android Gradle/Compose 工程、版本化 JSON 数据层、本地快照和备份、资料库/流程卡片 UI、Markdown 编辑/预览、Agent 选区与 JSON 预览写回、单元测试、Compose UI 测试和 GitHub Actions。
- 环境核对：此 Windows 没有 JDK、Gradle、Android SDK 或模拟器。通过仓库 Node 24 的绝对路径执行 `packages/contracts/verify.cjs` 与 `packages/contracts/verify.py` 均通过；默认 PATH 的旧 Node 缺少 `globalThis.crypto.getRandomValues`，不要用它判断契约失败。
- Android Kotlin 编译、JVM 单元测试、模拟器 E2E、真机媒体/手势尚未本机执行；在 GitHub Actions 通过前 `ANDROID-01` 状态仍为「待验证」。推送后应查看该提交对应的 workflow 和 APK Release。
- 本轮静态与共享检查结果：`python apps/web/pack.py --check` 通过；Node 24 下 `packages/contracts/verify.cjs` 与 `packages/contracts/verify.py` 通过；32 项任务依赖图和 YAML 解析通过；Gradle Wrapper JAR ZIP 完整性检查通过。
- `node apps/web/review-smoke.cjs` 未能启动，因为本机 Playwright 的 Chromium headless shell 未安装；这不是测试通过，留给配置浏览器或 CI 的后续基线复验。
- 下一步：提交并推送触发 Android CI。若 CI 失败，读取该提交的 job steps/logs，按构建、依赖或断言定位最小错误，修复后重跑失败项和完整单测/模拟器测试，记录最终 run URL。

## 2026-12-07 · Android CI 第一轮反馈

- GitHub Actions run `47749714366`（job `146399522943`）启动成功，但在 Android Gradle Plugin 的 `checkDebugAarMetadata` 失败；Compose BOM `2026.12.00` 依赖要求 API 37.1+，原工程仅以 API 36 编译。源码编译、JVM 测试、模拟器测试和 Release 都尚未运行，不能视为通过。
- 修正为 compile SDK API 37.2、target SDK 继续为 36；CI 安装 `platforms;android-37.2` 与 Build Tools 37.0.0。原因和兼容策略记入 [Android 决策记录](../product/android-decisions.md)。
- 下一步：推送修复提交，检查新的 Gradle 编译、JSON/存储单测、API 35 Compose E2E 和 main prerelease；只按成功的 job/Release 记录通过状态。

## 2026-12-07 · Android CI 第二轮反馈

- API 37.2 平台成功安装；run `47750712757` 进入 Kotlin 编译后失败。错误来自 `LibraryDocument` 把 kotlinx.serialization 的 `JsonPrimitive.intOrNull/longOrNull` 属性用于 `JsonElement`，导致多处类型错误；现在统一由可空的 `JsonElement` 安全转换方法处理。
- 补充了 Compose E2E 各用例运行前清理应用私有库与快照文件的规则，防止 Agent 写回测试污染其他测试的样例状态。
- 本轮单测、APK 和模拟器测试尚未通过，继续推送后按失败行号逐项修复，直到 Android JVM 与设备测试均完成。

## 2026-12-07 · Android CI 第三轮反馈

- run `47751672128` 的 API 配置和依赖检查均通过，但 Kotlin 编译在 Agent 修改预览路径发现 `associateBy` 保留了 `JsonElement` 值类型，后续把卡片当 `JsonObject` 更新。现将验证后的卡片显式转成 `JsonObject` 再建索引。
- 当前修复集中在 JSON 数据边界，不改变 v1/v2 文件格式或 Agent 请求协议。单测、APK 和设备 E2E 仍待下次 CI 验证。

## 2026-12-07 · Android CI 第四轮反馈

- run `47752023668` 的 Kotlin 编译、JSON/存储单测与 APK 构建通过；模拟器启动失败，尚未执行 UI 用例。Android Emulator 37.3 在 runner 禁用了 KVM 加速后拒绝默认 TCG 软件模拟，日志反复提示 `emulator-5554` 不存在。
- 已在模拟器步骤设置 `ANDROID_I_WANT_MY_TCG="yes"`，允许官方支持的 TCG 软件模拟。该设置只影响 CI 虚拟设备启动；下一轮检查启动时长及 Compose 测试实际结果。

## 2026-12-07 · Android CI 第五轮执行中

- run `47753622649` 的 JVM 单测与 APK 构建通过，模拟器步骤仍在运行。回看 Actions runner 配置后发现工作流没有按 GitHub 指引给 `/dev/kvm` 赋予 KVM 组权限，因此 Action 自动退回极慢的 TCG 软件模拟。
- 在下一轮配置中加入 KVM udev 权限步骤，并显式启用 Linux 硬件加速；移除 TCG 慢速回退标记。依据：[GitHub Actions Android 硬件虚拟化指引](https://github.blog/changelog/2024-04-02-github-actions-hardware-accelerated-android-virtualization-now-available/)。run 5 的最终日志待补取。

## 2026-12-07 · Android CI 第六轮反馈

- run `47756041523` 的 KVM 权限与模拟器启动成功，Gradle JVM 单测和 APK 构建通过；设备测试未真正执行，因为 `compileDebugAndroidTestKotlin` 无法解析 `longClick()` 测试扩展。
- 为 UI 测试补上 Compose `longClick` 扩展导入，并清除一个多余类型转换及新版 Compose `Divider` 弃用警告。下一轮需确认三条 Compose 路径实际通过。

## 2026-12-07 · Android CI 第七、八轮反馈

- run `47756771654`（第七轮）中 Kotlin、JVM 单测、APK 和模拟器均成功；三条 Compose E2E 都启动。报告显示首页路径断言用了与 seed 不同的正文；另有首页加载尚未与测试同步，以及键盘场景下 Agent 预览按钮被滚动内容遮住的测试/交互风险。修复为等待首页卡片出现、按实际 fixture 断言并显式滚动。
- run `47758667177`（第八轮）中长按选区与 Agent 入口通过。阅读路径暴露同一正文同时存在于画板卡片和详情弹窗，单节点断言不成立；Agent 预览按钮仍不能稳定显示在长滚动 Sheet 的可视区域。
- 第九轮将 Agent 修改预览改为关闭键盘后的原生确认对话框，固定显示修改摘要、「返回修改」和「应用到画板」；阅读测试改为验证重复正文节点数量，Agent E2E 等待修改摘要后再确认。run `47759758791` 的 JVM、APK 与模拟器均成功；首页阅读和长按选择通过。Agent 修改也完成预览、确认、标题写回并重新打开详情，仅最后一条正文断言因为画板和详情各展示一次而匹配到 2 个节点。第十轮改为明确验证两个正文展示位置，并确认详情页仍打开。
- README 中英文版已同步改为介绍 Android-first 主线，说明 Web 零构建试用、Agent 接入、当前本地数据边界、项目目录和 Windows/macOS/Linux 开发入口；不宣传尚未实现的 MCP/API Key 原生接入。
- 本机没有 JDK、Gradle 或 Android SDK，因此原生编译及设备测试以 Actions 结果为准。Windows 本机已用 Node 24.22.3 运行 Web 打包一致性、JavaScript 契约、Python JSON Schema 与 32 项任务依赖检查，均通过；系统 Node 16 不支持仓库所需的 Web Crypto，不能用它跑共享契约。

## 2026-12-07 · Android CI 第十轮通过

- `main` 提交 `bb9b02e3e8a020265880592d09578667b3657a84` 对应 [GitHub Actions run 10](https://github.com/JasperSage/SagerNote/actions/runs/47760718974)，结论为 success。Android 37.2 编译、JVM 数据/存储单测、Debug APK 和 Android 35 模拟器 Compose E2E 全部通过；3 条 UI 路径覆盖资料库阅读、长按选择并交给 Agent、Agent 修改预览/确认/写回后重新打开卡片。
- `main` 推送自动生成 [android-preview-v0.1.10.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.10.1)，含 `app-debug.apk` 与 `app-debug.apk.sha256`。该包是 Debug 签名预览版；真机、商店签名和系统媒体权限仍未验收。
- Agent 确认步骤已移至固定的原生预览对话框，预览成功后自动收起键盘；资料库与无选区的画板显示填充色 Agent 入口，有选区时由「交给 Agent」作为唯一上下文操作。
- 当前 Android 不是功能完备版：系统分享+JSON 往返已打通；原生 MCP/API Key、自定义 Schema Renderer、媒体原件/播放、PDF/思维导图和同步尚未实现。继续先读 Android 计划和任务依赖；建议下一步审计 `ANDROID-05` 与 `ANDROID-07` 的剩余验收，再按 `ANDROID-07` 媒体/自定义元素任务开始。
- run `47761686100`（第十一轮）中 Android app/JVM 测试和 APK 成功，Compose 测试源码编译失败：当前 Compose 测试依赖未提供 `assertDoesNotExist`。未启动 Compose 用例、未发布新版本。将 Agent 隐藏状态断言改成已支持的 `onAllNodesWithText(...).assertCountEquals(0)`，提交后重跑。

## 2026-12-07 · Android CI 第十二轮通过

- `main` 提交 `b714fa37fc74895ad6c7304a50f319e77c63c134` 对应 [GitHub Actions run 12](https://github.com/JasperSage/SagerNote/actions/runs/47762410716)，结论 success。Android app/JVM 测试、Debug APK 和 Android 35 Compose E2E 全部通过。已下载测试报告核对：`agentResponseMustBePreviewedBeforeItChangesTheCard`、`longPressSelectsCardAndExposesAgentAction`、`opensSeededLibraryCanvasAndReadsCardInOneTap` 三条均 passed。
- 成功推送自动生成 [android-preview-v0.1.12.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.12.1)，APK SHA-256：`61bab5020712cfaccc6c9110dc6f5f319a45216069c6754c6d2c511f4d5985eb`。当前 Android 入口中，未选区显示填充色 Agent 按钮；选中卡片后只显示上下文操作，Compose E2E 覆盖这一状态切换。
- 本轮 E2E 验证范围是 3 条基本路径，不代表 Android 迁移完成。仍按 [Android 执行计划](android-implementation.md) 审计 ANDROID-05 的余项后进入 ANDROID-07；原生 MCP/API Key、媒体播放和自定义 Renderer、PDF/思维导图、真机无障碍及同步仍为后续项。

## 2026-12-07 · Android 应用内模型 API 通过 CI

- Android Agent 主操作现在直接调用用户配置的 OpenAI 兼容 Chat Completions HTTPS 接口：长按选卡、输入任务、发送；应用把返回内容解析成 `sagernote.selection-edit@1`，核对画板、选区、卡片版本与字段后预览，用户确认才写回。外部 ChatGPT/Cursor Agent 分享保留为备用，不再作为主流程。
- 接口设置包含完整 API 地址、模型名和 API Key。Key 使用 Android Keystore 的 AES-GCM 密钥加密，保存在应用私有偏好，不进入 `.sager.json`；应用系统备份已关闭。API 地址必须是 HTTPS，不能把 Key 放在 URL 中；地址变更时必须重新输入该服务的 Key。用户点击「让 AI 修改」后才发送所选卡片数据、选区内连线、相关类型定义和任务；整份资料库及媒体原件不上传。
- API Key 调用的是模型服务，不等于 ChatGPT 登录或 Cursor Agent 工具调用。Web MCP 桥接仍是桌面 MCP server；Android 原生 MCP client/server 尚未实现，后续需单独设计传输、授权、后台运行与安全边界。
- Android 功能提交 `6aa382d929735542bb0d4b73a5c233bdff3ffda9` 的 [GitHub Actions run 18](https://github.com/JasperSage/SagerNote/actions/runs/47778443213) 成功：Android 编译、JVM 单测、APK、Android 35 Compose E2E 和预览 Release 均通过。已核对模拟器报告，四条 UI 用例全通过，其中包含 API 地址/模型/Key 配置与启用应用内 AI 操作、选区安全提示，以及外部 Agent JSON 预览确认写回。
- 对应预览包：[android-preview-v0.1.18.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.18.1)。APK SHA-256：`3646155cdad626927f67f56777c246e8c3b8ae837d8f8ced4e71c8d25cf27a4e`。该包继续使用临时 Debug 签名，适合试用。
- JVM 单测覆盖请求 JSON、回复格式、JSON fence、分段文本回复、非法版本/格式、大上下文拒绝、HTTPS URL 校验和地址变化后的 Key 复用规则。当前没有真实服务商凭证，因此未向公网模型发起 API 冒烟请求；真实 provider 连接仍需用用户自己的 endpoint/model/key 验收。失败的两轮 E2E 均已从 Gradle 报告定位并修正：一轮是测试使用了弹窗不支持的滚动断言，最终 run 18 全绿。
- 本地没有 JDK 或 Android SDK；本机 Node 22 下 `python packages/contracts/verify.py`、`python apps/web/pack.py --check`、`tasks.json` JSON 解析和 `git diff --check` 通过。Android 结果以 run 18 为准。下一步回到 Android 计划审计 `ANDROID-07` 媒体与自定义元素；真实模型请求的凭证/服务端 smoke test 可作为 ANDROID-06 后续补强，不要提交真实 Key。

## 2026-12-07 · ANDROID-07 自定义卡片显示首片（CI 待验证）

- 当前代码按画板 `types` 注册表解释 `custom` 卡片：列表只显示 schema 的 `presentation.preview` 字段，点开后显示声明字段和未识别字段；类型缺失时展示可读原始值，并保留类型缺失提示。暂不提供独立字段编辑器，AI 仍通过受版本校验的 `values` 修改流程写回。
- 媒体引用按类型契约使用原件卡的 ID/rev 找标题，缺少标题时才回退到附件文件名；不会将 `dataUrl`、base64、字节或附件正文拼进 UI。JSON 对象值过滤常见 opaque payload 键并限制深度、单字段长度，避免未知类型导致大段内容撑坏卡片。
- 新增 JVM 测试覆盖 schema 顺序、预览字段、完整字段、文件名解析和未知类型/额外字段兜底；新增 Compose E2E 注入隔离测试卡片，覆盖列表预览与点开详情。该功能不代表 SAF 授权、媒体播放、字段编辑或 ANDROID-07 完成。
- 本机隐私扫描、5 端覆盖矩阵、Web 打包一致性与 Node 24 共享契约/JSON Schema 检查通过。系统 Node 16 运行共享 JavaScript 契约会因没有 Web Crypto 失败，必须把 `bundled Node 24 runtime directory` 加入 PATH 后用 Node 24.22.3。当前机器没有 JDK，因此 JVM/Compose 编译未本地执行；以本次 Android CI 结果为准。
- 下一步：确认当前工作区变更通过隐私扫描后提交；读取 Android workflow 的 JVM、APK 和 Android 35 Compose 报告。失败时根据 Kotlin/Gradle 编译或 E2E 报告修复并重跑；成功后将 run URL、SHA 与仍未覆盖的 SAF/媒体工作登记到跨端进度和覆盖矩阵。

## 2026-12-07 · Android run #29 与 Windows run #10 反馈

- 提交 [`baae06a`](https://github.com/JasperSage/SagerNote/commit/baae06a4674734ac7843ebe302a576a0fd6d5917) 的 Android [run #29](https://github.com/JasperSage/SagerNote/actions/runs/47858107629) 已通过 Gradle Kotlin 编译、JVM 测试与 APK 构建；Compose E2E 失败。日志显示 emulator 前两次 `adb` 检查报 offline，随后启动成功；具体哪条 UI 用例失败没有出现在 job 摘要里，artifact 保留 HTML 报告。后续工作流增加 JUnit failure 输出，E2E 也显式滚动自定义卡片与详情字段，等下一次 runner 复验。
- Windows [run #10](https://github.com/JasperSage/SagerNote/actions/runs/47858107902) 的 browser/MCP step 在搜索列表数量断言失败；本机 Chromium file/http 双传输 smoke 通过。当前修复是等待列表达到预期状态再断言，不改变搜索业务代码。
- 因两条 E2E 尚未通过，Android 自定义 Renderer 仍是进行中；CI 发布步骤在失败时跳过。JDK 不在本机，不能本地跑 Gradle；下一步查看后续 CI 的具体 XML 失败内容，按用例根因修复并完整重跑。

## 2026-12-08 · Android run #30 的用例修正

- Android run #30 的 Kotlin/JVM 检查、APK 构建通过。新增 Compose 用例失败在 `performScrollTo()`：断言查找了不存在的中文标签，而 fixture 的 schema 未知字段是 `migration_note`；渲染器按约定展示原 key。已将断言改为真实 key，并保留未知字段值检查。
- 人工复核发现 media schema 值是对原件卡的 `{id, rev}` 引用，不是直接的 asset ID。现在按版本查找原件卡并展示标题；缺少标题才回退文件名。测试验证引用解析，不暴露 `dataUrl`。
- 本机 Node 24 的完整 Chromium 浏览器/MCP E2E 及 Windows 桌面布局通过；Android runner 新增失败 XML 摘要，后续失败会显示确切用例与断言。修正后的 Compose E2E 和 media ref JVM 测试仍等下一轮 CI；本机无 JDK。

## 2026-12-08 · Android run #31 通过

- 修正后的 Android [run #31](https://github.com/JasperSage/SagerNote/actions/runs/47863147359) 全绿：Kotlin/JVM 单测、Debug APK、Android 35 Compose E2E、自动预览 Release。自定义卡片列表按 schema 指定预览字段，详情显示声明字段和未知 key；media 值按原件卡 id/rev 显示标题，避免读取附件字节。
- 已发布 [android-preview-v0.1.31.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.31.1)，包含 APK 与 SHA-256。Android 的自定义显示首片可以复验；此结果不覆盖附件导入/Saf 生命周期/播放、大文件侧车存储，也不代表 ANDROID-07 完成。
- Windows run #11 全步骤通过；iOS/macOS run 在 `macos-15` 上多轮零步骤排队取消后，workflow 标签已改为 `macos-26` 并加同分支并发取消。新 Apple build 尚未取得执行证据。

## 2026-12-08 · ANDROID-07 SAF 媒体首片（等待 CI）

- 画板新增「添加附件」入口，与文字卡片分开。通过 `OpenDocument` 读取系统选中的文件，当场复制到现有 Canvas v2 `assets[id].dataUrl`；不保存 provider URI，不请求长期 SAF 授权。图片详情显示预览，音频可播放，视频有系统播放控件，临时媒体缓存关闭详情时清理。
- 单附件上限 8 MiB，读取流边界检查后才创建卡片，超限报错且不保存部分内容。文件名会移除路径和控制字符，MIME 缺失时按文件名推断。模型上下文只带选中卡片元信息，不包含 `dataUrl` 或附件字节。
- 新增 JVM 测试：原始字节与便携 `dataUrl` 往返、文件名/MIME 归一、超限拒绝；领域测试验证资产 ID、顺序、备份恢复和 Agent 上下文不包含原件；Compose E2E 验证文字与附件入口。当前机器没有 JDK，尚未本地 Gradle 编译，需以新 Android workflow 编译与 Android 35 E2E 为验收依据。
- 这是 ANDROID-07 的有限原件切片，不完成大媒体能力。整库 JSON 快照仍内嵌附件并有三份恢复副本；大文件侧车、流式备份、通用文件预览/打开、附件删除回收、缓存崩溃清理与真机测试继续待办。

## 2026-12-08 · ANDROID-07 SAF 媒体首片通过 CI

- 媒体功能提交 [`cd6b491`](https://github.com/JasperSage/SagerNote/commit/cd6b491e22af9f91cf1db09b26ab575e5d869bb5) 的 [Android run #33](https://github.com/JasperSage/SagerNote/actions/runs/47871731970) 在 `LibraryDocumentTest.kt` 编译失败：测试误用了不存在的 `JsonObject.array("order")`。仅将访问器改为现有 `arrayAt("order")`，修复提交为 [`8064e3d`](https://github.com/JasperSage/SagerNote/commit/8064e3d2ad3a1446cf41c8eee8cc1de0cc25b846)。
- Android [run #34](https://github.com/JasperSage/SagerNote/actions/runs/47872999237) 全部通过：Kotlin/JVM 数据与存储测试、Debug APK、Android 35 Compose E2E 和 main 预览发布。产物为 [android-preview-v0.1.34.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.34.1)。这确认编译、资产边界测试、画板入口交互和现有 Compose 主路径；没有真实设备文件选择、媒体播放、重启恢复或大文件验收证据。
- 媒体单测覆盖二进制与 `dataUrl` 往返、文件名/MIME 归一、8 MiB 超限拒绝、资产/卡片/流程顺序、备份往返以及 Agent 上下文排除原件。当前仍以单附件 8 MiB 和 Canvas v2 inline `dataUrl` 保存；SAF 文件选择器实机路径、大文件侧车、流式备份、附件删除回收、缓存崩溃清理继续待办，ANDROID-07 保持进行中。
- 修复提交的隐私/契约 [run #11](https://github.com/JasperSage/SagerNote/actions/runs/47872999317) 通过。Windows [run #14](https://github.com/JasperSage/SagerNote/actions/runs/47871731947) 全步骤通过并发布 [windows-preview-v0.1.14-r1](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.14-r1)；这次覆盖浏览器/MCP E2E、桌面布局、Tauri/Rust、NSIS 安装包、SQLite 关闭重开/恢复及随包 Node/MCP，构建基于媒体功能提交 `cd6b491`。
- 文档交接提交 [`a8375b3`](https://github.com/JasperSage/SagerNote/commit/a8375b3634878b0981486e2ec19c65d60d73d90f) 未改应用代码，但 Android [run #35](https://github.com/JasperSage/SagerNote/actions/runs/47875996530) 与 Windows [run #15](https://github.com/JasperSage/SagerNote/actions/runs/47875996455) 再次通过并生成 [android-preview-v0.1.35.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.35.1) 与 [windows-preview-v0.1.15-r1](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.15-r1)。已在工作区收窄平台 workflow 路径过滤，避免 docs-only commit 发布重复安装包；需在推送后的 repository-quality run 验证纯文档路径不再触发平台构建。

## 2026-12-08 · Android E2E 时序复验与触发器过滤

- workflow/path commit [`0edf627`](https://github.com/JasperSage/SagerNote/commit/0edf627ba0bed8cbe383296b0b7cc013faf443cf) 的 Android [run #36](https://github.com/JasperSage/SagerNote/actions/runs/47879759797) 第一次 E2E 在 Agent 写回用例触发 `performMeasureAndLayout called during measure layout`，发生在关闭修改预览后马上返回画板。只重跑失败 job 的第二次 attempt 通过并发布 [android-preview-v0.1.36.2](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.36.2)。
- 当前工作区已在确认修改后等待「应用到画板」对话框从语义树消失、Compose 空闲，再触发 BackHandler，避免连续状态切换。接下来要以新 Android CI 验证该同步是否消除偶发错误；如果再次失败，继续取 XML 和 job log 定位，不能仅靠反复重跑标成稳定。
- Windows [run #16](https://github.com/JasperSage/SagerNote/actions/runs/47879760045) 在同一 workflow commit 上全步骤通过，发布 [windows-preview-v0.1.16-r1](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.16-r1)。
- iOS [run #4](https://github.com/JasperSage/SagerNote/actions/runs/47866346391) 当前 attempt 排队且没有 runner 步骤；macOS [run #9](https://github.com/JasperSage/SagerNote/actions/runs/47879759907) 仍排队。两端不计构建通过。
- 本机没有 JDK/Android SDK；以上述 Actions 为 Android 编译与模拟器证据。iOS [run #4](https://github.com/JasperSage/SagerNote/actions/runs/47866346391) 最近 attempt 在零步骤下取消，刚再次重跑等待 runner；macOS [run #7](https://github.com/JasperSage/SagerNote/actions/runs/47871731806) 也在零步骤下取消，文档更新触发的 [run #8](https://github.com/JasperSage/SagerNote/actions/runs/47875996335) 仍在队列。Apple 平台不能标记验收。
- 下一步先完成兼容旧 Canvas v2 inline 资产的侧车存储/便携备份设计，再实现原子导入、恢复、附件删除回收和低存储失败路径；同时继续取得 iOS/macOS 实际 runner 构建证据。不要把模拟器成功描述成真机或 Apple 构建成功。

## 2026-12-08 · Android 媒体预览缓存启动回收（等待 CI）

- 将音频和视频的临时预览文件创建、校验收口到 `MediaPreviewCache`。创建前先限制 Base64 长度和 data URL 头，写入失败会删除半成品；关闭预览仍按原逻辑释放播放器并删除文件。
- Android 启动资料库 ViewModel 时，在 IO 线程清理 `cacheDir` 顶层仅以 `sagernote-preview-` 命名的普通文件。不会递归删目录，也不会删除其他应用缓存；进程重启后没有存活的预览播放器，可以安全回收这些临时副本。
- 新增 JVM 测试覆盖专属前缀清理、无关缓存保留、字节原样写出、无效 data URL 和超限载荷拒绝。Android CI 尚未运行此改动；当前工作环境无 JDK，不能本机编译。仓库隐私扫描与覆盖矩阵检查通过；本机 Node 16 缺少 Web Crypto，合同脚本不能运行，等待 CI 的 Node 24 检查。
- 此切片只处理预览缓存，不解决附件内嵌 JSON 的体积、删除回收、文件系统侧车、流式备份、真实 SAF 提供者和真机播放验收。ANDROID-07 保持进行中。
- Android [run #38](https://github.com/JasperSage/SagerNote/actions/runs/47888451986) 在 `compileDebugKotlin` 停止，错误是移走预览文件创建逻辑时一并删掉了 `MediaPreview.kt` 仍用于图片解码的 `Base64` import；JVM 单测和 Compose E2E 未开始。现已补回 import，等待下一次 CI，不能把本次失败当作测试通过。

## 2026-12-08 · Android 预览缓存恢复与 E2E 通过

- 修复提交 [`9598163`](https://github.com/JasperSage/SagerNote/commit/9598163e7d9e73d15b83af2422e07fd47df62048) 补回图片解码所需 `Base64` import。
- Android [run #39](https://github.com/JasperSage/SagerNote/actions/runs/47890150891) 的 Kotlin/JVM 数据测试、APK 构建、Android 35 Compose E2E 与发布步骤全部通过。缓存测试覆盖启动后仅清理 SagerNote 前缀、保留其他缓存、数据字节一致、非法 data URL 和超限输入拒绝。
- 已发布 [android-preview-v0.1.39.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.39.1)，包含 APK 和 SHA-256。该模拟器流程未覆盖真实 SAF 文件提供者、实际音视频播放、进程强杀恢复或大文件侧车，因此 ANDROID-07 仍是 partial。
- docs-only 修复提交 [`23e4f31`](https://github.com/JasperSage/SagerNote/commit/23e4f317b86219e2662fa3b49a598db81be3ca08) 只触发 repository-quality [run #16](https://github.com/JasperSage/SagerNote/actions/runs/47889032976)，实际证明文档更新不会发布重复 APK/Windows 安装包。
- iOS [run #5](https://github.com/JasperSage/SagerNote/actions/runs/47883131588) 和 macOS [run #10](https://github.com/JasperSage/SagerNote/actions/runs/47883131410) 的第二次 attempt 已重新排队，但仍没有 runner 步骤；两端继续标记 partial。


## 2026-12-08 · Android `.sager.bundle` 导入导出（CI 通过，功能 partial）

- Android 新增 `LibraryBundle`、SAF 导入/导出入口与 JVM 测试：输出共享 `sagernote.bundle@1`，输入校验归档成员、路径、board/asset 对应、元数据、字节数和 SHA-256；成功后先走现有恢复确认，确认后由 `JsonLibraryStore` 原子替换并轮转最多三份可解析恢复点。
- 兼容边界：每附件 8 MiB、附件合计 32 MiB；导入最多在内存中暂存这些原始字节，随后还原为 inline Base64。旧 `.sager.json` 仍支持 inline；sidecar-only JSON 会明确拒绝。应用私有 content-addressed sidecar、流式大文件、SAF bundle Compose E2E、低存储/进程中断和真机文件提供者仍未完成，ANDROID-07 保持 partial。
- 测试覆盖共享 ZIP fixture、sidecar/inline 往返、哈希篡改、路径/额外成员、缺失 descriptor、0 字节读取进度、单项/清单大小上限。Android [run #41](https://github.com/JasperSage/SagerNote/actions/runs/47901768353) 发现篡改测试误把 fixture 当成单附件；[`85b43b2`](https://github.com/JasperSage/SagerNote/commit/85b43b2a0b91a389cb9d63e0f8302c9ca22c2160) 按新增 payload SHA 精确定位后，[run #42](https://github.com/JasperSage/SagerNote/actions/runs/47902985220) 的 JVM 单测、Debug APK 和 Android 35 Compose E2E 全通过。
- run #42 上传 `sagernote-android-42-1` Actions artifact，12.3 MB，SHA-256 `5e12017893f4127318a9f0942f4f156c5f57490cf10fdd7c12fefc25125fb537`。该 run 是 `workflow_dispatch`，预览 Release 步骤跳过；这不是稳定版/预览 Release。当前 host 无 JDK/Android SDK，Android 编译证据来自 CI。
- 同一代码提交 [`85b43b2`](https://github.com/JasperSage/SagerNote/commit/85b43b2a0b91a389cb9d63e0f8302c9ca22c2160) 的 main push 自动触发 [run #44](https://github.com/JasperSage/SagerNote/actions/runs/47904383760)，全部步骤通过并发布 [android-preview-v0.1.44.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.44.1)。发布 APK SHA-256：`1569703be735d1b94052c83e37308b1adf253d81f3edf5f835a8ffde01d69a4f`；是临时 Debug key 签名的预览 APK，不是正式商店包。
- 跨平台矩阵只把 Android `sidecar_bundle_import_export` 维持为 partial；Web、iOS、macOS、Windows 仍为 planned。边界仍包括 8/32 MiB 限制、内存缓冲和恢复到 inline Base64；私有 sidecar staging、流式附件、失败回滚、SAF bundle Compose E2E、低存储/进程中断与真机文件提供者都未验收。下一步实现真正私有侧车存储与原子切换，再按共享合同扩展其他端。
- repository-quality [run #20](https://github.com/JasperSage/SagerNote/actions/runs/47901822673)、交接提交 [`db5b711`](https://github.com/JasperSage/SagerNote/commit/db5b71110c01ffb537685ff9eed2a21d80bd14d2) 的 [run #24](https://github.com/JasperSage/SagerNote/actions/runs/47906972252) 与记录其结果的 [`e53d48f`](https://github.com/JasperSage/SagerNote/commit/e53d48f7b08470634a12b77a2914d46c4df60d55) [run #25](https://github.com/JasperSage/SagerNote/actions/runs/47907525595) 均通过。本地敏感数据扫描、9×5 覆盖矩阵、Web 独立打包、Node 24/Python 共享合同及 JSON 检查也通过；本地主机无 Android SDK，Android 编译证据来自 CI。

## 2026-12-08 · Android 本机附件侧车存储（CI 通过，功能 partial）

- `JsonLibraryStore` 现在把 inline `dataUrl` 按块解码到应用私有 `library.sager.json.assets/staging`，计算 SHA-256、校验每附件 8 MiB 限制并同步原件；然后以摘要作文件名原子移动附件，最后写临时索引并原子替换主快照。三份恢复点保留，恢复前核对侧车长度和 SHA；脏/缺失主附件时回退到仍有效的快照。旧 inline 主文件迁移会先保留旧文件作为 `.bak1`，失败时仍返回原数据并显示提醒。零字节旧附件按共享 Schema 最小 1 字节限制继续 inline。
- Android run #45 (`595913f`) 首次在 Kotlin 编译时发现 constructor 参数顺序不再支持原尾随 lambda；[`c1a8884`](https://github.com/JasperSage/SagerNote/commit/c1a8884e3213a28bd0eb4cd5c7b7e3f2715816da) 恢复调用形状。run #46 编译成功，但旧测试把含 sidecar 的内部快照当可移植 `.sager.json` 解析，且 staging 失败测试种子含附件；[`b0150eb`](https://github.com/JasperSage/SagerNote/commit/b0150ebb0585342bf4dc4bb077a3cdbb9ab3a062) 调整测试使用 sidecar 容许解析和无附件种子。
- Android [run #47](https://github.com/JasperSage/SagerNote/actions/runs/47913437721) 的 `testDebugUnitTest assembleDebug`、Android 35 `connectedDebugAndroidTest`、APK artifact 和自动 Release 全部通过；[android-preview-v0.1.47.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.47.1) APK SHA-256 `096246e91549a70d0d7e6667f20637fe6b3b92cbcad223eae03f03b21f526491`。恢复迁移、sidecar 字节/hash、重开读取、附件损坏回退、暂存不可用保留索引、迁移失败提示和 0 字节旧附件都有 JVM 回归。
- repo-quality [run #28](https://github.com/JasperSage/SagerNote/actions/runs/47912831301) 与 [run #29](https://github.com/JasperSage/SagerNote/actions/runs/47913437482) 均通过。Node 24/Python 共享合同、隐私扫描、Web 包一致性与平台覆盖矩阵本机检查通过；当前设备没有 JDK/Android SDK，Android 编译证据来自 Actions。
- 仍有明确缺口：SAF 导入器和 `.sager.bundle` 先把附件读入内存（8/32 MiB 上限），加载 UI 时侧车又 hydrate 回 Base64，尚无懒加载或安全 GC；bundle 直写 staging、进程中断/低空间、附件删除回收、真实文件 provider/播放和真机验证未完成。Android `sidecar_bundle_import_export` 保持 partial，其余 Web、iOS、macOS、Windows 仍为 planned。
- 下一步先将 `.sager.bundle` 导入从 `ByteArray` 桥接改为私有 staging → 校验 → 用户确认 → 原子快照指针切换；确保 3 代恢复点仍引用的 SHA 文件不被回收。随后实现按卡片读取/导出的 lazy asset API 和引用安全 GC，再覆盖文件缺失/低空间/进程强杀与真机 SAF，完成后再把共享合同迁到 Web、iOS、macOS、Windows。

## 2026-12-08 · Android 资料包 SAF 界面闭环（CI #65 通过）

- 提交 [0ca53a2](https://github.com/JasperSage/SagerNote/commit/0ca53a264581f2a89ba68c469c26ec00d7eb6530) 新增两个 Compose E2E：通过系统保存选择器导出 ZIP 并核对共享 manifest/SHA 附件成员；通过系统打开选择器导入 ZIP，验证确认前旧资料库保留、确认后切换到备份库。
- 调试闭环保留了真实失败原因：run #62/#63 暴露 picker IntentFilter 缺少 OPENABLE 类别和 MIME 匹配；run #64 的导入路径通过，导出成功提示在测试 dispatcher 上触发 Toast 线程异常。[7e12e2a](https://github.com/JasperSage/SagerNote/commit/7e12e2a4e6f166464a8f51ca84baa5aed9680247) 将成功提示明确派发到 Android Main dispatcher。
- Android [run #65](https://github.com/JasperSage/SagerNote/actions/runs/48054945258) 的 JVM 单测、APK、Android 35 Compose E2E、artifact 和主干 preview release 全通过；预览包 [android-preview-v0.1.65.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.65.1)。Repository Quality [run #139](https://github.com/JasperSage/SagerNote/actions/runs/48054945255) 的敏感数据扫描、平台矩阵和共享 Schema 检查通过。
- 新 E2E 验证的是模拟器里的系统 picker 调用/结果与应用数据闭环；它不替代真机 SAF provider、撤销 URI、低存储、进程强杀、真实文件管理器与媒体播放验收。ANDROID-07 和 sidecar_bundle_import_export.android 仍为 partial。接续继续设备故障恢复验收，再做 Android-08 投影，并以 iOS 真实 runner 状态推进后续端。

## 2026-12-08 · Android 附件包取消保护 E2E（CI #66 通过）

- Compose 流程现在先导入附件包并取消恢复确认，断言原画板仍可见且备份内容未写入；随后再次选择同一附件包并确认，断言切换到备份中的画板。与 #65 的保存/打开选择器和 ZIP 成员检查合并，覆盖导出、预览前保护、取消和确认恢复。
- Android [run #66](https://github.com/JasperSage/SagerNote/actions/runs/48057738905) 的 Kotlin/JVM、APK、Android 35 Compose E2E 和 main preview 全通过，发布 [android-preview-v0.1.66.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.66.1)。Repository Quality [run #145](https://github.com/JasperSage/SagerNote/actions/runs/48057738826) 的隐私扫描与矩阵/共享合同通过。
- 模拟器测试不覆盖真机 SAF provider、URI 撤销、低存储、进程强杀和实际媒体播放；Android bundle 覆盖仍为 partial。下一步仍是设备故障恢复，再推进 Android-08 投影和 iOS runner 验收。

## 2026-12-08 · Android-08 大纲投影与离线 PDF（CI #70 通过）

- 实现提交 [0cad8ba](https://github.com/JasperSage/SagerNote/commit/0cad8bae247a2f5120f492ca3bbc72a293e3481d)，编译修正 [9a53195](https://github.com/JasperSage/SagerNote/commit/9a53195bc57e901c4e1bb9e4392e68337e563cb0)，PDF 保存完成态与测试等待修正 [0dd3833](https://github.com/JasperSage/SagerNote/commit/0dd38338d6c3f33c51a40d0ac0d41b623da61f40)，主线程反馈修正 [f0289cf](https://github.com/JasperSage/SagerNote/commit/f0289cf86f4c7fed536a1b01ad933f3f02ae71e0)。
- OutlineProjection 从 flow.order、Markdown 标题/正文、flow.links 计算要点、目录、单列思维导图和流程图；每项带 cardId@rev，投影带 flow.rev。数据只读，不写回原画板；修改原卡或连线后重算。媒体卡显示附件描述，自定义卡显示字段摘要。
- Android 大纲以居中对话框打开；各视图可直接打开来源卡。系统保存选择器输出离线 PDF，包含四个视图、完整 Markdown 正文、卡片和标题的来源版本；多页保持页眉/页序，PDF 不嵌入附件原件。保存成功/失败状态在主线程反馈。
- 测试迭代记录：run #67 首次 Kotlin 编译发现 nullable entries 和 PdfDocument 包名错误；run #68 的编译、JVM 和 APK 已通过，但 PdfRenderer 在文件写完前读取；run #69 又发现 Toast 在线程错误时调用。分别修复后 Android [run #70](https://github.com/JasperSage/SagerNote/actions/runs/48080405953) 的 JVM、APK、Android 35 Compose E2E、artifact 和预览发布全通过。E2E 覆盖四个 tab、来源回卡、系统选择器导出、PDF 签名/渲染与 280 段长文分页。
- Repository Quality [run #170](https://github.com/JasperSage/SagerNote/actions/runs/48080405866) 的隐私扫描、平台矩阵和共享 JSON Schema 全通过。纯文档 [run #171](https://github.com/JasperSage/SagerNote/actions/runs/48082213932) 指出 evidence 字段只接受仓库路径；移除矩阵中的 Action URL、保留本进度与交接中的 CI 链接后，Repository Quality [run #172](https://github.com/JasperSage/SagerNote/actions/runs/48082497783) 复验通过。预览 [android-preview-v0.1.70.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.70.1)，APK SHA-256：9e44c581baca9ef43100ad75fbbb895d5ef8906212d4d44a92c51966c7646362；不是正式签名分发包。
- Android outline_mindmap_workflow_pdf 现有自动验收完整，coverage.android 可标 verified；Android 平台整体仍 partial。真机 SAF、低存储/强杀、媒体播放、自定义元素编辑、无障碍与大屏仍需后续 ANDROID-07/09/10 验收。
- iOS [run #45](https://github.com/JasperSage/SagerNote/actions/runs/48070170128) 已取消且 0 steps；不计作构建通过。iOS bundle 改动仍 partial。macOS #20 也在 runner 分配前取消，需重跑并验证，不改变 macOS 状态。
- 下一步：按依赖继续 ANDROID-09 的滚动/长按/圈选、系统返回、TalkBack、大字和大屏；再做 ANDROID-10 干净克隆、恢复故障、Agent 权限与发布边界。之后按 coverage 的 iOS/macOS/Windows 缺口逐项迁移，保持同一 JSON 合同。

