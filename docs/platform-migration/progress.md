## 2026-12-15 · iOS UI 回归修复已提交，精确提交 CI 运行中

- 修复提交 [`b6bdfa6`](https://github.com/JasperSage/SagerNote/commit/b6bdfa673a64cd3ff243e8d984958c119cc3be96)恢复卡片长按的高优先级识别，弹层打开时关闭底层画板圈选，卡片上起手不判为圈选；UI 测试改为先滚动，再查找当前可见的懒加载卡片。
- 上一提交 iOS [#284](https://github.com/JasperSage/SagerNote/actions/runs/49448849316)：模拟器构建与 LaunchScreen 通过，43 个单测全部通过；7 个 UI 测试中有 6 个断言失败，涉及新增圈选测试和已有 Markdown 编辑/选择流程。
- 当前提交 Repository Quality [#430](https://github.com/JasperSage/SagerNote/actions/runs/49455118593) 已通过；iOS [#285](https://github.com/JasperSage/SagerNote/actions/runs/49455118338)、Android [#325](https://github.com/JasperSage/SagerNote/actions/runs/49455118492)、Windows [#266](https://github.com/JasperSage/SagerNote/actions/runs/49455118407) 运行中；macOS [#260](https://github.com/JasperSage/SagerNote/actions/runs/49455118362) 排队。
- D: 隐私扫描、12×5 矩阵、Web standalone、Node 24 契约、Python schema、CRLF-aware diff 检查均通过；本机没有 Swift/Xcode。

**状态**：T07 继续进行，iOS/macOS 保持 partial，不升级覆盖。检查 #285 的 UI 结果；macOS 未实际运行构建前继续保留 partial。真机、VoiceOver、大字、边缘滚动、跨屏圈选与 Android 恢复仍待验收。

---

## 2026-12-15 · 精确提交状态

- 代码提交 [`a0252e0`](https://github.com/JasperSage/SagerNote/commit/a0252e038f1a1c987ff63a1c06df3b7596b3532f)增加 iOS 画圈选择、左边缘系统返回保护、增量保留选区、长按进度反馈和 VoiceOver 选择动作；补充手势几何单测与纵向滚动 UI 回归。
- Repository Quality [#429](https://github.com/JasperSage/SagerNote/actions/runs/49448849269)、Android [#324](https://github.com/JasperSage/SagerNote/actions/runs/49448849319) 和 Windows [#265](https://github.com/JasperSage/SagerNote/actions/runs/49448849346) 已通过。Android 的数据单测、APK、Android 35 Compose E2E 通过；Windows 的 Web/MCP、Tauri/Rust、NSIS、重启恢复和随包 MCP 检查通过。
- iOS [#284](https://github.com/JasperSage/SagerNote/actions/runs/49448849316) 的模拟器构建与 LaunchScreen 检查通过，XCTest 仍在运行。
- macOS [#259](https://github.com/JasperSage/SagerNote/actions/runs/49448849268) 首次尝试在第一步前取消，没有构建；单 job 重跑已排队。
- D: 隐私扫描、12×5 覆盖矩阵、Web standalone、Node 24 契约、Python schema 与 CRLF-aware diff check 均通过；本机无 Swift/Xcode。

**状态**：不升级平台覆盖，T07 继续进行，iOS/macOS 保持 partial。等 iOS 测试和 macOS 重跑的真实结果；真机、VoiceOver、大字、边缘滚动、跨屏圈选和 Android 恢复仍需验收。

---

## 2026-12-15 · 当前头已启动五端工作流

- 代码提交 [`a0252e0`](https://github.com/JasperSage/SagerNote/commit/a0252e038f1a1c987ff63a1c06df3b7596b3532f)增加 iOS 圈选、左边缘系统返回保护、增量选区合并、长按进度反馈和 VoiceOver 选择动作；测试覆盖边缘手势分类、保留已有选择、纵向滚动与选区持久。
- 精确提交 CI：Repository Quality [#429](https://github.com/JasperSage/SagerNote/actions/runs/49448849269) 已通过；iOS [#284](https://github.com/JasperSage/SagerNote/actions/runs/49448849316)、Android [#324](https://github.com/JasperSage/SagerNote/actions/runs/49448849319)、Windows [#265](https://github.com/JasperSage/SagerNote/actions/runs/49448849346) 运行中；macOS [#259](https://github.com/JasperSage/SagerNote/actions/runs/49448849268) 排队中。
- D: 隐私扫描、12×5 覆盖矩阵、Web standalone、Node 24 契约、Python schema 与按 CRLF 约定检查 iOS diff 均通过。Windows 开发环境无 Swift/Xcode。
- 旧取消检查 [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 后，旧提交 `7ca0a69` 的 iOS [#49436655513](https://github.com/JasperSage/SagerNote/actions/runs/49436655513) 已通过，但不覆盖当前代码头。

**状态**：覆盖不升级，T07 继续进行，iOS/macOS 保持 partial。等待并核对本提交的构建与测试日志；真机、VoiceOver、大字、边缘自动滚动、跨屏圈选和 Android 恢复仍需验收。

---

## 2026-12-15 · iOS 圈选已推送，当前提交待构建

- 最终代码提交 [`4ee895e`](https://github.com/JasperSage/SagerNote/commit/4ee895ebb64e4e64354fcfa3e2a767f27abad440)：新增画圈几何选择、横向/右边缘手势判定、选区叠加、长按进度反馈和 VoiceOver 选择动作；现有长按时长为 0.38 秒，本轮不延长。
- 新增圈选几何单测，以及纵向滚动不误选、滚动后保留已有选区的 UI 回归。代码已推送，测试尚未运行。两个后续修复提交按每个文件原有的 LF/CRLF 约定保存换行；与基线比较仅涉及六个预期 iOS 源码/测试文件。
- 用户报告的旧 iOS 检查 [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 已取消；后续头 [`7ca0a69`](https://github.com/JasperSage/SagerNote/commit/7ca0a699d72985993349d4e26d66990af7b66bf6) 的 [#49436655513](https://github.com/JasperSage/SagerNote/actions/runs/49436655513) 通过模拟器构建、39 个单测和 6 个 UI 测试，但不覆盖 `4ee895e`。
- GitHub 当前没有为最终提交返回 workflow run；iOS 工作流可手动派发。D: 隐私扫描、12×5 矩阵、Web standalone、Node 24 契约、Python schema 和 iOS 差异检查通过；本机没有 Swift/Xcode。

**状态**：覆盖矩阵不升级，T07 继续进行。先对 `4ee895e` 派发并核对五端 CI；iOS 真机、VoiceOver、大字、边缘自动滚动和跨屏圈选仍需验收。macOS 未构建，保持 partial。

---

## 2026-12-15 · iOS 圈选已推送，当前提交待构建

- iOS 手势与反馈提交 [`9dfc73b`](https://github.com/JasperSage/SagerNote/commit/9dfc73b583ed5ea7353efa4c89ba265aae5edc62)：新增画圈几何选择、横向/右边缘手势判定、选区叠加、长按进度反馈、VoiceOver 选择动作；现有长按时长实测为 0.38 秒，本轮不延长。
- 同一提交增加圈选几何单测，以及纵向滚动不误选、滚动后保留已有选区的 UI 回归。代码已推送，测试尚未运行。
- 用户报告的旧 iOS 检查 [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 已取消；后续头 [`7ca0a69`](https://github.com/JasperSage/SagerNote/commit/7ca0a699d72985993349d4e26d66990af7b66bf6) 的 [#49436655513](https://github.com/JasperSage/SagerNote/actions/runs/49436655513) 通过模拟器构建、39 个单测和 6 个 UI 测试，但不覆盖新提交。
- GitHub 当前没有为 `9dfc73b` 返回 workflow run；iOS 工作流有手动派发入口。Windows D: 的隐私扫描、12×5 矩阵、Web standalone、Node 24 契约和 Python schema 校验通过；没有本地 Swift/Xcode。

**状态**：覆盖矩阵不升级，T07 继续进行。先对 `9dfc73b` 派发并核对五端 CI；iOS 真机、VoiceOver、大字、边缘自动滚动和跨屏圈选仍需验收。macOS 未构建的平台保持 partial。

---

## 2026-12-15 · Android 草稿生命周期修复通过；iOS 模拟器通过；macOS 未启动

- Android commit [`7ca0a69`](https://github.com/JasperSage/SagerNote/commit/7ca0a699d72985993349d4e26d66990af7b66bf6) 让 Activity 的 `ON_STOP` 回调只同步加密保存，不在停止期间写 Compose 状态；保存失败时等 Activity 回到 `ON_START` 再显示提示。
- 文档同步头 `39b5ce2` 的 Android run [#49434210107](https://github.com/JasperSage/SagerNote/actions/runs/49434210107) 首次在旧版本草稿 E2E 结束、Activity 销毁时出现 Compose SlotTable 越界。重跑 attempt 2 在测试前因 Kotlin Serialization 插件解析失败。新提交的 Android [#49436655562](https://github.com/JasperSage/SagerNote/actions/runs/49436655562) 数据/JVM、APK 与 Android 35 Compose E2E 全通过，覆盖草稿恢复路径。该复验不替代真机强杀、低存储和压力测试；T04 仍为进行中。
- Windows [#49436655570](https://github.com/JasperSage/SagerNote/actions/runs/49436655570) 的浏览器/MCP、布局、Tauri/Rust、NSIS、重启恢复和打包 MCP 检查通过；installer [16831779786](https://github.com/JasperSage/SagerNote/actions/runs/49436655570/artifacts/16831779786)，SHA-256 `92bb8b665e49f550bc246d5aa945a261b61ac5185d9cec3340931ec4e94e2aea`。
- iOS [#49436655513](https://github.com/JasperSage/SagerNote/actions/runs/49436655513) 在 Intel x86_64 模拟器构建通过，39 个单元测试和 6 个 UI 测试通过；artifact [16833163300](https://github.com/JasperSage/SagerNote/actions/runs/49436655513/artifacts/16833163300)。iOS 圈选 parity、真机、VoiceOver、大字及真实恢复仍未验收。
- Repository Quality [#49436655604](https://github.com/JasperSage/SagerNote/actions/runs/49436655604) 通过。macOS [#49436655536](https://github.com/JasperSage/SagerNote/actions/runs/49436655536) 在第一步前取消，没有 Mac 构建或测试证据。
- D 盘敏感信息扫描、12×5 矩阵、Web standalone、Node 24 合同、Python Schema 和差异检查均通过；测试使用仓库虚构资料。

**状态**：本轮只增加自动化证据，平台矩阵没有状态升级。下一项按 T07 做 iOS 圈选/选区 parity，并继续设备与辅助功能验收；macOS 等 runner 可用后再构建。不要合并或发布未验收平台。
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

The iOS UI test now waits up to 8 seconds for the software keyboard after applying a Markdown quote format. The prior failure showed the Markdown body update succeeded, but the test requested the keyboard frame before focus restoration completed. This is test-only synchronization; application behavior still requires simulator validation.

Repository Quality [#49327123441](https://github.com/JasperSage/SagerNote/actions/runs/49327123441), Android [#49327123589](https://github.com/JasperSage/SagerNote/actions/runs/49327123589) (28/28 Compose E2E), and Windows [#49327123507](https://github.com/JasperSage/SagerNote/actions/runs/49327123507) passed. The initial job and four iOS retries (five attempts total) were cancelled before runner allocation with zero steps; latest logs return 404. The latest iOS retry was job 151848898671. macOS initial job plus three retries were also cancelled before runner allocation. Its fifth retry, [151863239155](https://github.com/JasperSage/SagerNote/actions/runs/49327123571/job/151863239155), is queued with zero steps. No new Apple build or test has run on b77fcf1. Android, installer and Windows T06 artifacts match GitHub digests and passed archive path/CRC/credential scans; Windows installer EXE digest matches its manifest.

Local D: checks passed for sensitive data, shared schema, UTF-8 source files (218), whitespace and the 12×5 coverage validator. No feature status changed; T04/T05 remain in progress; iOS/macOS remain partial. The older user-reported run #48745167611 was cancelled and is not test evidence. Full record: [current-head evidence](../product/assessment-2026-12/evidence/ci-b77fcf1-ios-keyboard-wait.json).

## Latest execution · 2026-12-14 · code head 6a53aca

Android reorder now awaits atomic storage completion and runs in ViewModel scope, with menus disabled during the mutation. The Android E2E observes the card position after each move. Repository Quality [#49310335062](https://github.com/JasperSage/SagerNote/actions/runs/49310335062) passed. Android [#49310335090](https://github.com/JasperSage/SagerNote/actions/runs/49310335090) passed 28/28; artifact [16765155672](https://github.com/JasperSage/SagerNote/actions/runs/49310335090/artifacts/16765155672) matched GitHub digest and its scan found 0 unsafe paths, CRC errors and credential hits. Windows [#49310334918](https://github.com/JasperSage/SagerNote/actions/runs/49310334918) passed build, browser/MCP checks, local-storage restart recovery and installer verification; its artifact digest and embedded checksum match with no unsafe paths, CRC errors or credential-pattern hits. macOS [#49310334869](https://github.com/JasperSage/SagerNote/actions/runs/49310334869) passed build/DMG, packaged MCP and storage recovery; digest, internal checksums, archive paths/CRC and credential scans passed. iOS [#49310335034](https://github.com/JasperSage/SagerNote/actions/runs/49310335034) passed simulator build and 39/39 unit tests but first UI attempt was 5/6. Retry attempt 2 was cancelled before runner allocation (runner ID 0, no steps); attempt 3 is queued. Keep iOS feature coverage and the latest fully validated head unchanged.

The 12×5 status matrix is unchanged. Record only current-head checks that complete successfully. The Android SlotWriter disposal crash from an earlier attempt remains an open test-stability follow-up; a passing reorder test will not close it. T04/T05 stay `in_progress`, with device interruption/recovery, low storage and accessibility gaps still open.

## 最新执行（2026-12-14 · PR #1 head 6d05436 · 四组 CI 通过，iOS runner 等待 XcodeGen）
## Final exact-head result · 2026-12-14 · 21c2953

Automated workflows passed for all five targets at code head [21c2953](https://github.com/JasperSage/SagerNote/commit/21c2953ba7afd598d9d8b9f5392bdce5b8e8efce): Repository Quality #403, Android #298 attempt 3, iOS #258, macOS #233 and Windows #239. iOS passed simulator build, LaunchScreen, 39 unit tests and 6 UI tests; Android passed 28/28; macOS app/DMG and Windows installer checks passed.

The iOS Homebrew setup stall was addressed by pinning and verifying the official XcodeGen 2.49.1 ZIP. Android attempts 1 and 2 still exposed separate Compose UI instability before attempt 3 passed; keep this as an open test-stability follow-up.

The automated validation head is 21c2953, but feature coverage cells did not change. Device-level, accessibility, low-storage and recovery checks remain open; see [the complete scan/evidence record](../product/assessment-2026-12/evidence/ci-21c2953-ios-xcodegen-pin.json).

## Latest CI handoff · 2026-12-14 · 21c2953

The iOS workflow now downloads official XcodeGen 2.49.1 into Runner temporary storage and verifies the pinned SHA-256 before project generation. This replaces the Homebrew step that held exact-head run [#49287757097](https://github.com/JasperSage/SagerNote/actions/runs/49287757097) for over 35 minutes without reaching build or XCTest. That obsolete run was still active at the last check; do not infer code failure from the stall. Current-head iOS run [#49296506968](https://github.com/JasperSage/SagerNote/actions/runs/49296506968) is pending.

For code head [21c2953](https://github.com/JasperSage/SagerNote/commit/21c2953ba7afd598d9d8b9f5392bdce5b8e8efce), Repository Quality [#49296507345](https://github.com/JasperSage/SagerNote/actions/runs/49296507345) passed; Android [#49296507447](https://github.com/JasperSage/SagerNote/actions/runs/49296507447), macOS [#49296506955](https://github.com/JasperSage/SagerNote/actions/runs/49296506955) and Windows [#49296507071](https://github.com/JasperSage/SagerNote/actions/runs/49296507071) are running. Do not advance platform/feature coverage from this partial snapshot.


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

## 2026-12-14 · 3353d2a 四端通过，iOS UI runner 重试中

- 3353d2a 只改 iOS UI 测试的两条状态断言。Repository Quality、Android 28/28、Windows、macOS 通过；Android 首次插件解析失败，重跑通过。
- iOS 构建、LaunchScreen、39/39 单测通过；XCTest UI runner 在用例开始前 AX 通知超时，当前同头重跑中。UI 交互修正尚未得到新一轮 UI 执行验证。
- Android、Windows、macOS、iOS 诊断 artifact 已存 D:；外层 SHA、CRC、路径与凭据扫描通过，Windows/macOS 安装器清单哈希匹配。T06 结果见 assessment evidence。
- 本机 D: 敏感扫描、共享契约、UTF-8、12×5 覆盖、diff 检查通过。矩阵不变；T04/T05、真机及系统级恢复/无障碍验收仍未完成。

---

## 2026-12-14 · 3353d2a Android/Windows passed; iOS/macOS pending

- 3353d2a changes two iOS UI-test assertions only. Repository contracts/privacy passed, Android passed 28/28 after a transient plugin-resolution failure/retry, Windows browser/MCP, desktop, storage recovery and installer passed. iOS and macOS still run.
- Android and Windows/T06 packages are archived on D:; GitHub digest, ZIP CRC, paths, text credential patterns and installer manifest checks passed. Windows T06 fresh-process p95 148.66 ms and first-byte p95 17.62 ms, 8 MiB/342 pages/30 samples; denied read 0 and cancel left 341 pages unrequested.
- Local D: sensitive scan, contract (Node 24.24.0), UTF-8, 12×5 matrix and whitespace checks passed. No status cell changed; T04/T05 and device-level acceptance remain open.
- Evidence: [3353d2a scan record](../product/assessment-2026-12/evidence/ci-3353d2a-artifact-scan.json). See `D:\\code\\_sagernote_ci_artifacts_20261214\\3353d2a\\artifact-scan-v2.json` for recursive archive details.

---

## 2026-12-14 · 3353d2a iOS UI-test adjustment under cross-platform validation

- PR #1 contains a test-only iOS UI adjustment: the two previously failing routes now verify entered names and button geometry relative to the app window and keyboard, then verify actual canvas/folder navigation. App runtime, shared data contract, encryption/storage, Agent permissions, and MCP behavior are unchanged.
- Repository contracts/privacy #399 passed on this exact head. iOS, Windows, and macOS are still running. Android first failed because Gradle could not resolve Kotlin Serialization plugin 2.4.10; the same failed job is being retried. See [exact-head evidence](../product/assessment-2026-12/evidence/ci-3353d2a-artifact-scan.json).
- The 12 × 5 coverage matrix was validated and has no status changes. No platform is promoted from partial/planned; T04/T05 and device-level recovery/accessibility acceptance remain open.
- Local D: sensitive scan, coverage validation, UTF-8, and diff whitespace checks passed. The host Node runtime is too old for the shared contract verifier; exact-head Repository Quality passed that check.

---

## 2026-12-14 · ebe278f 五端自动化通过，T04 仍未完成

- 526267a 为 Android 新卡片和已存在卡片编辑加入 Activity `ON_STOP` 同步保存，使用 Keystore AES-GCM + AtomicFile；ebe278f 将 E2E 调整为先正常输入、等待自动保存、删除该文件，再验证后台生命周期会重新写入。
- PR #1 head ebe278f 的 Repository Quality #391、Android #286、iOS #246、Windows #227、macOS #221 全部通过。Android 生命周期 Compose E2E 通过；iOS 模拟器 39/39 单测、6/6 UI 测试通过。iOS UI 套件 655.098 秒。
- 四份 Android/Windows/macOS/iOS CI 产物归档到 `D:\code\_sagernote_ci_artifacts_20261214\ebe278f`；GitHub SHA-256 对比一致，ZIP CRC 错误、危险路径、凭证模式命中均为 0。报告为 `artifact-scan-v2.json`。
- D 盘完整检出已展开并对齐 ebe278f；此前本地合同/覆盖脚本因稀疏检出缺少源码而报错，扩展后敏感数据扫描、`packages/contracts/verify.py`、12×5 覆盖校验和 218 文件 UTF-8 检查均通过。Android JDK/SDK 与 Apple 工具链不可用，本机原生构建仍以 CI 为准。覆盖格未升级：T04 继续 in_progress，五端草稿恢复均保留 partial；真机强杀、低存储、系统输入中断、读屏及升级恢复仍待验收。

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

## 最新续接（2026-12-13 · PR #1 head 04fbb71 · Android/Windows 通过，iOS/macOS 检查中）

- Repository Quality #49110422293 通过敏感数据、UTF-8、共享合同与 12×5 检查。
- Android #49110422414 通过 APK/data 与 Android 35 Compose E2E 28/28。
- Windows #49110422280 通过 Web/MCP、桌面布局、Rust、NSIS 安装器与恢复检查；安装器 SHA-256 已归档。Windows T06 附件读取基准也已保存。
- iOS #49110422274 正跑模拟器测试；macOS #49110422264 正跑桌面宿主单测。iOS 当前头对命名弹层的 List 命中修复仍待验收。
- 覆盖状态不变：T04/T05 `in_progress`，iOS/macOS `partial`。
## 历史快照（之前的代码头）

- PR [#1](https://github.com/JasperSage/SagerNote/pull/1) 保持开放、未合并。当前代码头 [b8fc0e4](https://github.com/JasperSage/SagerNote/commit/b8fc0e428a3bc3c9705309169bca81de287660ba) 修复 iOS #225 暴露的创建命中、重复辅助功能动作与重启后导航问题；共享 Schema、存储格式和 Agent 权限未改变。
- 同头 Repository Quality [#371](https://github.com/JasperSage/SagerNote/actions/runs/49094435705) 通过；Android [#266](https://github.com/JasperSage/SagerNote/actions/runs/49094435733) 通过，Compose E2E 28/28，artifact 16667664613，APK SHA-256 7fdd59bf45136b9ca0434e7062284926142c32874f72d38839c2cf2aa2ca8e39；macOS [#201](https://github.com/JasperSage/SagerNote/actions/runs/49094435711) 通过，artifact 16668134928，DMG SHA-256 a081b0200924a87c0027e46685917e60d8d4c6f9f6d9cba5e6cdba5ca8d9be61、app ZIP SHA-256 2bd9e8ada450b9d21b3e20beb47ffb5c07c0929cf65bd64b2d4a5b281db9ef6c；Windows [#207](https://github.com/JasperSage/SagerNote/actions/runs/49094435710) 通过，artifact 16668536121，安装包 SHA-256 81ac2279f95424bed4de98faa2604dced20af3e93d43e20d1913ba1f617d9866。
- iOS [#226](https://github.com/JasperSage/SagerNote/actions/runs/49094435694) attempt 1 在 48 分钟后失败，停留在 Install XcodeGen，未进入项目生成、模拟器构建或测试；日志接口返回 404，且无 artifact，根因未确认。 attempt 2 已通过 XcodeGen 安装、Xcode 项目生成和 iOS 模拟器构建；当前 XCTest/UI 测试步骤仍在运行，结果 artifact 尚未上传。前一头 #225 的 UI 失败 artifact [16667340441](https://github.com/JasperSage/SagerNote/actions/runs/49088616637/artifacts/16667340441)，ZIP SHA-256 dd75aef6b9d34a078e565fc1e71855dd440f1c6099458cfc3d8f9efbfb072e19；当时 38/38 单测通过、UI 3/6 失败。
- T06 的 macOS 与 Windows benchmark 都使用 8 MiB 合成附件、342 个 24 KiB 分页、30 轮冷/热样本；冷启动每进程总读取 16 MiB（含 8 MiB 完整性读取），未授权读取为 0，取消只读回 24 KiB。冷启动 p95：macOS 332.63 ms、Windows 133.53 ms；热读取 p95：298.95 ms、121.06 ms。benchmark artifacts：macOS 16667588012、Windows 16668256199。
- 本地副本通过隐私扫描、229 个文件 UTF-8、12×5 覆盖、JS/Python 契约、Web 打包与 342 页合成恢复检查。原始用户报告的 iOS [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 在 0 steps 取消，不是代码构建结论。
- 覆盖状态不变：T04/T05 为 `in_progress`，iOS/macOS 为 `partial`；真机、无障碍、低存储、强杀、升级和跨设备恢复仍待验收。

接续：等待 iOS #226 attempt 2 的 XCTest/UI 结果和 artifact；通过后重跑同头五端 CI，失败则依首个可复现断言修复。不要把 iOS 或五端整体标成完成。

## 历史快照（2026-12-13 · PR #1 head b8fc0e4 · iOS #226 attempt 1 运行中）

- iOS #225 模拟器 build 与 38/38 XCTest 通过，UI 3/6 失败。报告指出键盘创建动作不可点、存在重复动作标识、重启后的画板路由停滞；artifact 16667340441，SHA-256 `dd75aef6b9d34a078e565fc1e71855dd440f1c6099458cfc3d8f9efbfb072e19`。
- 修复提交 [b8fc0e4](https://github.com/JasperSage/SagerNote/commit/b8fc0e428a3bc3c9705309169bca81de287660ba) 统一为唯一行内创建动作、键盘避让及 NavigationLink 路由。质量 #371 已通过；Android #266、iOS #226、macOS #201 和 Windows #207 同头构建仍在运行。
- 本地敏感扫描、217 个文本/配置文件编码、12×5 覆盖、共享 JS/Python 契约及 Web 包检查通过。本机无 Xcode。
- 本轮无覆盖格状态变化。T04/T05 继续 `in_progress`，iOS/macOS 继续 `partial`；真机、辅助功能、低存储、强杀、升级及跨设备恢复仍待验收。

接续：等待四项同头 workflow 终态。iOS 只在模拟器 UI 回归通过后记录模拟器证据；T04 与 iOS/macOS 整体状态仍需其余验收门槛。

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
## 2026-12-13 · c27273d 同头 CI 实况

- Repository Quality #49082017363、macOS #49082017383、Windows #49082017404：通过。
- iOS #49082017361：模拟器构建通过；XCTest/UI 运行中。上一头 ad472d7 的 38/38 XCTest 通过，但 UI 只有 2/6 通过；失败结果和 SHA-256 在 本地证据归档
- Android #49082017385：首次 E2E 为 27/28，卡片排序菜单测试超时；第二次重跑在测试开始前遇到 Kotlin serialization Gradle 插件 2.4.10 解析失败；第三次重跑中。两份报告和哈希保存在 本地证据归档 与 android-run-264-attempt2。
- 本地敏感扫描、UTF-8、12×5 覆盖、共享 Schema、Web 包与 8 MiB 恢复检查通过。本机无 Xcode/Swift。
- 覆盖状态无变化：T04/T05 仍 in_progress；iOS/macOS 仍 partial。真机、辅助功能、升级、低存储、强杀和跨设备恢复仍待验收。

接续：收齐当前 iOS 和 Android 重跑终态。若 UI 失败则按实际报告修复并重新验证五端；依赖解析失败不算平台构建通过。不得提前提升覆盖状态。

## 2026-12-13 · ad472d7 five-platform recheck in progress

- iOS #222 on prior head 8d7b9e2 passed simulator App build and 38/38 unit tests but failed all six UI flows at name-prompt creation (10 failed assertions). Artifact 16660342945 SHA-256 `sha256:dc75926750e46066548cb8dff61fbcd1e9666f394be154a75b095be7a0c6da24` is saved on local.
- Commit ad472d7 moves the focused create action to the keyboard toolbar and keeps exactly one accessible create target. Quality, Android, iOS, macOS and Windows workflows were triggered on this exact head and are all running.
- local sensitive-data scan, source encoding, contracts, 12×5 matrix, Web packaging and synthetic restore checks passed. No Xcode is installed locally.
- No feature coverage status changed: T04/T05 stay `in_progress`; iOS/macOS stay `partial`. Device, accessibility, upgrade, low-storage, process-kill and cross-device restore remain open.

Next: wait for the five current-head workflows. Use iOS screenshots/tree and test output to fix any remaining reproducible issue before changing coverage. Simulator build does not replace device acceptance.


## 2026-12-13 · 8d7b9e2 current-head CI

- Repository Quality #367 passed privacy, encoding, shared-contract and 12×5 coverage checks. Android #262, macOS #197 and Windows #203 passed their workflows; artifact IDs and GitHub SHA-256 digests are recorded in [execution.md](../product/assessment-2026-12/execution.md).
- iOS #222 acquired a runner and simulator App build passed. XCTest/UI remains active; no iOS test result or result artifact exists yet. The previous 1adecdd #221 had 37/38 unit tests and 3/6 UI tests pass; 8d7b9e2 addresses those failures and is under regression test.
- Original iOS #48745167611 was cancelled at zero steps; it is not build/test evidence. local privacy, UTF-8, contracts, Web package and synthetic recovery checks passed. No Xcode is installed locally.
- No feature-coverage state changed: T04/T05 remain `in_progress`; iOS/macOS remain `partial`. Device, accessibility, upgrade, low-storage, process-kill and cross-device restore acceptance remain open.

Next: collect iOS #222 result bundle; if a product test fails, inspect and fix it. Update the matrix only after current-head evidence is complete. Simulator CI does not replace physical-device acceptance.


# 五端平台进度

## 2026-12-13 · 1adecdd 同头构建实况

- Repository Quality #366：通过敏感数据、UTF-8、共享契约和 12×5 矩阵检查。
- Android #261：完整 workflow 成功；数据/JVM、Debug APK、Android 35 Compose E2E 28/28。macOS #196 与 Windows #202 的构建、测试和打包 workflow 均成功。
- iOS #221：simulator app build 成功；XCTest/UI 测试 job 仍在运行，未生成结果 artifact，尚不能算通过。原始 #48745167611 是 0 steps cancel。
- 产物和校验值记录在 `本地证据归档`。敏感扫描和本地 Schema/恢复检查已在 本地通过。
- CI 成功不代表全面验收；覆盖格无升级。T04/T05 仍 `in_progress`，iOS/macOS 仍 `partial`。待做真机、辅助功能、升级兼容、低存储、强杀恢复和跨设备迁移。

接续：读取 iOS #221 结果；若成功，补登记 simulator 自动化证据；若失败，提取 xcresult 并修复。任何平台状态只按当前代码头和实际证据更新。


## 最新验证（2026-12-13 · PR #1 head 657d88e）

- 当前代码头的 Repository Quality [#359](https://github.com/JasperSage/SagerNote/actions/runs/49041461731)、Android [#254](https://github.com/JasperSage/SagerNote/actions/runs/49041461703)、macOS [#189](https://github.com/JasperSage/SagerNote/actions/runs/49041461702) 与 Windows [#195](https://github.com/JasperSage/SagerNote/actions/runs/49041461720) 均通过。质量检查覆盖敏感数据扫描、编码、共享契约和 12×5 矩阵。
- 用户最初提供的 iOS [run #48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611)，job 149855383243，在 15 分钟后取消且 0 steps；它没有构建或测试结果。
- iOS [#213 attempt 2](https://github.com/JasperSage/SagerNote/actions/runs/49036026473) 在前一头通过模拟器构建与 38/38 单测，但六条 UI 流程在创建按钮处失败；首个几何证据是按钮底边 y=472.594、键盘顶边 y=472.175。当前头 [657d88e](https://github.com/JasperSage/SagerNote/commit/657d88e0d36b672b67617c77ef1079392a7d0982) 将键盘聚焦时的名称弹层上移 24 pt，并加入至少 16 pt 间距断言；共享数据契约和存储格式未变。
- iOS [#214 attempt 1](https://github.com/JasperSage/SagerNote/actions/runs/49041461787) 的 simulator build、38/38 单测和 5/6 UI 测试通过。唯一 UI 失败是 `testNewCardDraftReturnsAfterEditorCloseAndAppRestart`：重启后找到并点中了画板行，但随后没有 app-idle 通知，查询画板导航栏超时；未出现存储初始化错误提示。草稿完整恢复仍未证实。
- iOS [#214 attempt 2](https://github.com/JasperSage/SagerNote/actions/runs/49041461787) 的 simulator build 与 38/38 单测通过；UI runner 在测试开始前因 `XCTDaemonErrorDomain Code 18: Timed out waiting for AX loaded notification` 初始化失败，UI 流程未执行，xcodebuild 以 65 退出。这不能验证或否定 attempt 1 的恢复路径。工件 [16649585768](https://github.com/JasperSage/SagerNote/actions/runs/49041461787/artifacts/16649585768)，SHA-256 `f7830e0369e8a77e54aafa7973cb5d4eb336f09632e091ae6bab8c136d182000`；已保存并核验于 `本地证据归档`，解压副本也留在同目录。
- iOS [#214 attempt 3](https://github.com/JasperSage/SagerNote/actions/runs/49041461787/job/150880625939) 已重跑；记录时仍在执行，没有新的构建或测试结论。本机没有 Xcode。
- 本地的隐私扫描、12×5 覆盖、217 个跟踪源码/配置文件的 UTF-8 检查、342 页合成语料恢复与哈希验证、共享契约和 diff 检查通过。此轮没有代码或数据格式改动。
- 覆盖矩阵未升级：T04/T05 保持 `in_progress`，iOS/macOS 保持 `partial`。真机、辅助功能、低存储、进程终止与跨设备恢复验收仍未完成。

下一步：先看 attempt 3 是否成功启动 UI runner。若 UI 用例能运行，再分析恢复路径是否复现；若再次发生 AX 初始化超时，依据 runner 日志和结果工件处理 XCTest/模拟器初始化，不先改产品导航。

## 最新验证（2026-12-13 · PR #1 head 0489eb0）

### iOS #207 失败、修复与 runner 调整

iOS [#207 第 4 次重跑](https://github.com/JasperSage/SagerNote/actions/runs/48998482572) 在旧代码头 b1d18bc 上取得 macOS runner：模拟器 App build 和 38/38 单测通过，但 UI 为 5/6。创建画板名称框出现在辅助功能树中却 `isHittable == false`，点击超时；工件 [16632850505](https://github.com/JasperSage/SagerNote/actions/runs/48998482572/artifacts/16632850505)。提交 [224d009](https://github.com/JasperSage/SagerNote/commit/224d0091e34d133fb3a046480c23a1c84cc3a7af) 调整全屏弹层层级并让 XCTest 等待输入框可点；[c945645](https://github.com/JasperSage/SagerNote/commit/c945645ee75686d759c13b33b8c5207e7273cfe0) 恢复 Swift 文件原有 LF 行尾，缩小差异。

在 c945645 上，iOS #209 的两次尝试都使用 `macos-15-intel`，每次排队 15 分钟后以 `runner_id=0`、0 steps 取消；无构建、单测或 UI 结果。Android #249、Windows #190、macOS #184 与 Quality #354 已通过。macOS #184 attempt 2 全流程通过，预览工件 [16635430056](https://github.com/JasperSage/SagerNote/actions/runs/49013753751/artifacts/16635430056)，SHA-256 `b889c3bd08e57ee23b976bbbe87984e0178fdaf1ebbbf8255924ab801749a4b8`。

提交 [0489eb0](https://github.com/JasperSage/SagerNote/commit/0489eb0cbd597acb95dff5f4dbc6be3dac6c021a) 将 iOS runner 切到已实际运行桌面 CI 的 `macos-26-intel` / Xcode 26.6，并保留 x86_64 simulator 架构。这个 runner 过去在旧源码版本上曾于 Swift 模块发射失败，因此这次必须以当前头 build 和 XCTest 结果为准。新 iOS [#210](https://github.com/JasperSage/SagerNote/actions/runs/49017464325) 已分配 runner，正在安装 XcodeGen；尚无 simulator build 或 XCTest 结论。

### 当前头 CI（0489eb0）

| 工作流 | 当前结果 |
| --- | --- |
| Repository Quality [#355](https://github.com/JasperSage/SagerNote/actions/runs/49017464317) | 通过：敏感数据、编码、共享契约与 12×5 覆盖 |
| Android [#250](https://github.com/JasperSage/SagerNote/actions/runs/49017464328) | 进行中：data/JVM 测试及 APK 构建 |
| Windows [#191](https://github.com/JasperSage/SagerNote/actions/runs/49017464332) | 进行中：Rust 环境准备 |
| macOS [#185](https://github.com/JasperSage/SagerNote/actions/runs/49017464342) | 进行中：Rust 依赖准备 |
| iOS [#210](https://github.com/JasperSage/SagerNote/actions/runs/49017464325) | 已取 runner，XcodeGen 安装中；尚未 build/test |

### 覆盖状态和下一步

本轮没有覆盖单元升级。T04/T05 继续 `in_progress)，iOS/macOS 继续 `partial)。先跑完 #210 的 Xcode project generation、simulator build、单测和 UI 测试；若模块发射失败，保存 Swift compiler 日志并按真实诊断修复。Android、Windows、macOS 和 Quality 在当前新头都要收齐最终结果。iOS 真机、VoiceOver、低存储、进程终止和跨设备恢复仍待验收。


## 最新验证（2026-12-12 · PR #1 head b62b529）

PR #1 代码头 [b62b529](https://github.com/JasperSage/SagerNote/commit/b62b5292b39f5f17d2093fefb34b6966ee0a7fcf) 的 Repository Quality、Android、Windows、macOS 已通过；iOS #205 attempt 1 的 App build、38/38 单测通过，UI 两项断言失败；attempt 2 的 App build、38/38 单测通过，但 UI runner 因 AX loaded notification 超时未启动；attempt 3 重跑中，不能计为成功。

| 平台 | 当前自动化证据 | 仍未覆盖 |
| --- | --- | --- |
| Web | Chromium/WebKit 浏览器与 MCP 流程、共享包检查通过；Quality #350 通过 | 手机浏览器差异和独立设备人工验收 |
| Android | JVM/data、Debug APK、Android 35 Compose E2E；含原子写入失败恢复测试；[APK 16618709975](https://github.com/JasperSage/SagerNote/actions/runs/48979819266/artifacts/16618709975) | 真机 SAF、低存储、系统进程回收、无障碍 |
| iOS | #205 attempt 2：Simulator build、38/38 XCTest 通过；UI runner 未初始化（AX loaded notification 超时）；[结果 16622670816](https://github.com/JasperSage/SagerNote/actions/runs/48979819302/artifacts/16622670816)。attempt 3 重跑中 | 当前 head UI 结论、真机、VoiceOver、低存储、写入中强杀 |
| macOS | WebKit、App/DMG、包内 MCP、恢复与校验和；[预览 16618919928](https://github.com/JasperSage/SagerNote/actions/runs/48979819253/artifacts/16618919928) | 实机和更广泛桌面交互验收 |
| Windows | 浏览器/MCP、Tauri/Rust、NSIS 安装包与恢复；[安装包 16618798575](https://github.com/JasperSage/SagerNote/actions/runs/48979819245/artifacts/16618798575) | 更广泛的升级路径和桌面交互验收 |

Android #245 新增原子写入中断恢复测试通过：既有草稿保留可读，首写失败不留下“已保存”草稿。T04/T05 继续 `in_progress`；平台覆盖状态无变化，iOS/macOS 仍 `partial`。初始报告的 iOS #48745167611 是零步骤取消，不是源码结论；旧头 iOS #204 的成功不替代当前 #205。

## 最新接续（2026-12-12 · PR #1 head f571320）

- [f571320](https://github.com/JasperSage/SagerNote/commit/f571320eefad83dec65bdf39b9b03a7b36520441) 针对 iOS 资料库文件夹往返失败补了明确的列表无障碍名称、UI 测试改用“创建”按钮并在首个失败后停止级联，同时增加文件夹/嵌套画板备份往返单测。
- 上一头 iOS [#196](https://github.com/JasperSage/SagerNote/actions/runs/48935287770) 的 simulator App build 与 36/36 单测通过；文件夹往返 UI 用例失败，首个有效失败是新建后未找到文件夹行，随后导航断言属于级联失败。当前头 iOS [#197](https://github.com/JasperSage/SagerNote/actions/runs/48940539995) 的模拟器 App build、37/37 单测和 4/4 UI 测试均通过，包含文件夹→画板→返回路径。测试结果工件 [16603401021](https://github.com/JasperSage/SagerNote/actions/runs/48940539995/artifacts/16603401021)，SHA-256 `8c71f4751b5b89a962cb19ae79d54b1c0e86e0b962af08e2640f306d8e4943e5`。iOS 覆盖仍 partial，真机与辅助功能验收仍待做。
- Repository Quality [#342](https://github.com/JasperSage/SagerNote/actions/runs/48940540159) 通过隐私扫描、UTF-8 检查、共享契约和 12×5 矩阵。Android [#237](https://github.com/JasperSage/SagerNote/actions/runs/48940540097) 全流程通过，APK 工件 [16602607571](https://github.com/JasperSage/SagerNote/actions/runs/48940540097/artifacts/16602607571)，SHA-256 a67293ff434785e65b34fe0383cba8e63e857439dceb6ee0b45b1f038a172bda。Windows [#178](https://github.com/JasperSage/SagerNote/actions/runs/48940540130) 全流程通过，安装包工件 [16601924191](https://github.com/JasperSage/SagerNote/actions/runs/48940540130/artifacts/16601924191)，SHA-256 7d1607081a6f5539503f755c6355f25a2f5811ed3e712cabba3f831f8e0fdbbd。
- macOS [#172](https://github.com/JasperSage/SagerNote/actions/runs/48940539971) attempt 2 全流程通过：Rust setup/cache、WebKit、共享契约、MCP/存储检查、T06 分页基准、桌面布局、Tauri、宿主测试、App/DMG、包内 MCP/恢复、checksum 与工件上传。预览工件 [16603228013](https://github.com/JasperSage/SagerNote/actions/runs/48940539971/artifacts/16603228013)，SHA-256 `9d9aceeba7d72a50aab8193f8fdea70e1cc267a92a72a68c8cb15fdfd7fba415`；T06 工件 [16602955644](https://github.com/JasperSage/SagerNote/actions/runs/48940539971/artifacts/16602955644)，SHA-256 `f42d2dc5cc624c8f81fcd2f734cec834520a46e180bfa9984ea2e3a64a15f067`。attempt 1 的 DNS 失败属于 runner 网络问题.
- 用户提供的 iOS [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 在任何 job step 之前取消，没有构建/测试证据，不代表代码失败或通过。本地文档副本的敏感扫描、12×5 矩阵、JS/Python 契约和 Web 包一致性检查通过；本次本地浏览器 smoke 因该副本未安装 Playwright 未能运行。当前头 Windows #178 与 macOS #172 已分别通过浏览器/MCP E2E。
- 覆盖矩阵本轮不升级：iOS/macOS 仍 partial；T04/T05 继续 in_progress。模拟器通过也不替代真机、辅助功能与恢复故障验收。

### 接续步骤
1. 将 iOS #197 的 build、37/37 单测、4/4 UI 结果和 artifact SHA 保留为当前头证据；继续做真机、VoiceOver、低存储和强杀恢复验收.
2. 将 macOS #172 attempt 2 的 App/DMG、MCP、存储恢复和 checksum 结果保留为当前头证据；attempt 1 的 DNS 失败单独记为环境问题.
3. 更新覆盖矩阵、实施手册与 GitHub 交接，只依据当前 head 的实际结果写结论；T04/T05 状态保持未完成。

## 最新接续（2026-12-12 · PR #1 head 035643d）

- 代码头 [035643d](https://github.com/JasperSage/SagerNote/commit/035643db8cab30eef1101f1d233eed9d445cb145) 只修改 macOS CI 的 Rust setup/cache；应用源码未变。移除 Homebrew bash 源码构建后，macOS [#171](https://github.com/JasperSage/SagerNote/actions/runs/48935287765) 已完整通过 Rust setup/cache、WebKit、Tauri、宿主测试、App/DMG、包内 MCP、存储恢复、checksum 和工件上传。预览工件 [16601068718](https://github.com/JasperSage/SagerNote/actions/runs/48935287765/artifacts/16601068718)，SHA-256 `9d1d9d69b6b37637b7a50528d35ee9cbf2c9ec2f656d68d7dda6d8a0cb4bc506`；分页基准工件 [16599868959](https://github.com/JasperSage/SagerNote/actions/runs/48935287765/artifacts/16599868959)，SHA-256 `c6f99418301c3f351a1ca69d1931dcae414b331fe87c804d92713d32abdcdd84`。
- Repository Quality [#341](https://github.com/JasperSage/SagerNote/actions/runs/48935287764) 通过仓库敏感数据扫描、UTF-8 源码检查、共享契约和 12×5 覆盖检查。
- Android [#236](https://github.com/JasperSage/SagerNote/actions/runs/48935287830) 与 Windows [#177](https://github.com/JasperSage/SagerNote/actions/runs/48935287762) 当前头全流程通过。Android APK 工件 [16600131850](https://github.com/JasperSage/SagerNote/actions/runs/48935287830/artifacts/16600131850)，SHA-256 `9dac968916dc0b7f312e6b64055f59232c04f3ac1113e653a0888246e19ab07c`；Windows 安装包工件 [16600031352](https://github.com/JasperSage/SagerNote/actions/runs/48935287762/artifacts/16600031352)，SHA-256 `4d42334909ed1fe1ab756926d1ab08445a424ef0873bb4b663eede63fa8f0590`。
- iOS [#196](https://github.com/JasperSage/SagerNote/actions/runs/48935287770) 已通过 XcodeGen、工程生成和 simulator App 构建。XCTest 单测步骤仍进行中（记录时已超过 23 分钟），没有失败或完成结果；当前不能登记 iOS 通过。上一个应用代码头 [#195](https://github.com/JasperSage/SagerNote/actions/runs/48931954411) 的 36/36 单测、4/4 UI 测试已通过，但它属于 a547420。
- macOS 旧 [#170](https://github.com/JasperSage/SagerNote/actions/runs/48931954376) 在分支更新后于 Rust setup 取消，没有 App/DMG 或恢复证据。用户旧 iOS [#48745167611](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 是零步骤取消，不代表源码失败或通过。
- 覆盖矩阵同步了共享代码分支的第 12 项 `editor_draft_recovery`，所有未验项目状态保持不变；iOS/macOS 仍 partial，T04/T05 仍 in_progress。Android 模拟器验收不替代真机。本地独立文档克隆 d0d1ae4 的敏感扫描、11×5 矩阵、共享契约、归档、独立 Web、合成语料和审计字段检查通过；本次新增矩阵行后需重新校验。

### 接续步骤
1. 继续检查 iOS #196 的 XCTest 终态；若失败，读取 job logs 和 xcresult，按具体断言修复，不把慢步骤推断为失败。
2. 完成本次 12×5 文档矩阵的 本地复验，然后更新 PR #2 描述。
3. 若 iOS 测试通过，记录测试数和工件摘要；仅更新可由该流程直接覆盖的证据，不因模拟器通过而关闭设备验收缺口。
4. 持续从 docs/product/assessment-2026-12/execution.md 与 tasks.json 接续，保留 T04/T05 的 in_progress 状态直到完整验收。

## 最新接续（2026-12-12 · PR #1 head de351a5）

- Repository Quality [#329](https://github.com/JasperSage/SagerNote/actions/runs/48898378754) 已通过当前 head 的全仓敏感数据扫描、共享契约与平台覆盖检查；新增 iOS workflow 文件敏感模式扫描 0 命中。
- Android [#224](https://github.com/JasperSage/SagerNote/actions/runs/48898378499) 当前 head 全流程通过：JVM/data、Debug APK、Android 35 Compose E2E 和工件上传；工件 [16580973363](https://github.com/JasperSage/SagerNote/actions/runs/48898378499/artifacts/16580973363)，SHA-256 为 f5621b713eae60cf4aa95f3e045fd74c13d5493df9f03d4edb14bc967e133f89。
- iOS [#183](https://github.com/JasperSage/SagerNote/actions/runs/48891034561) 两次构建尝试都在 SagerNote 的 EmitSwiftModule 阶段遇到 Xcode build service 终止；ZIPFoundation 已编译成功、没有 Swift 源码诊断，XCTest 未开始。
- 代码提交 [de351a5](https://github.com/JasperSage/SagerNote/commit/de351a566752d8db09ff989fe61404d36ace7958) 为 iOS build/test 加入 SWIFT_COMPILATION_MODE=wholemodule。iOS [#184](https://github.com/JasperSage/SagerNote/actions/runs/48898378447) 已进入模拟器 App 构建，XCTest 待 build 完成后运行；whole-module 仍是待验证的 CI 试验。
- 当前 head 的 macOS [#159](https://github.com/JasperSage/SagerNote/actions/runs/48898378459) 正在准备 Rust，Windows [#165](https://github.com/JasperSage/SagerNote/actions/runs/48898378408) 正在构建 NSIS 安装包。覆盖状态无变化：iOS partial，T04/T05 继续 in_progress；Android #221 的 Activity teardown SlotWriter 两次失败、第三次通过仍是未定位风险。PR #1/#2 保持 open、未合并。
- 接续：检查 #184 的完整 build/XCTest，再记录 #159/#165 最终步骤。若 iOS 再于模块发射阶段退出，基于日志进行 SwiftUI 视图/目标隔离，不再仅靠重复重跑推断修复。

## 最新接续（2026-12-12 · PR #1 head de351a5）

- Repository Quality [#329](https://github.com/JasperSage/SagerNote/actions/runs/48898378754) 已通过当前 head 的全仓敏感数据扫描、共享契约与平台覆盖检查。新增 iOS workflow 规则的本轮敏感模式扫描为 0 命中。
- iOS [#183](https://github.com/JasperSage/SagerNote/actions/runs/48891034561) 已完成 XcodeGen 与工程生成；模拟器构建自动重试两次都在 SagerNote 的 EmitSwiftModule normal x86_64 阶段失败。日志确认 ZIPFoundation 编译成功、没有 Swift 源码诊断，Xcode build service 随后终止；XCTest 未开始，也没有测试结果工件。
- 新代码提交 [de351a5](https://github.com/JasperSage/SagerNote/commit/de351a566752d8db09ff989fe61404d36ace7958) 为 iOS build/test 加入 SWIFT_COMPILATION_MODE=wholemodule，作为下一次受控构建模式试验。iOS [#184](https://github.com/JasperSage/SagerNote/actions/runs/48898378447) 已取得 runner、XcodeGen 运行中，build 与 XCTest 待结果；该设置尚未验证有效。
- 当前 head 的 Android [#224](https://github.com/JasperSage/SagerNote/actions/runs/48898378499)、macOS [#159](https://github.com/JasperSage/SagerNote/actions/runs/48898378459)、Windows [#165](https://github.com/JasperSage/SagerNote/actions/runs/48898378408) 均在执行中。前一 app-code head 393411a 的 Android #223、macOS #158、Windows #164 成功记录保留为历史证据，不能代替新 head 结果。
- 覆盖状态无变化：iOS 仍 partial，T04/T05 继续 in_progress；Android #221 的 Activity teardown SlotWriter 两次失败、第三次通过仍是未定位风险。PR #1/#2 保持 open、未合并。
- 接续：逐项检查 #184 的 swiftc 命令、simulator build 和 XCTest；再记录 #224/#159/#165 的最终步骤。若 #184 仍在模块发射阶段失败，基于新日志拆分高复杂 SwiftUI 视图/模块并保留真实编译证据，不再仅靠重跑推断修复。

## 最新验证（2026-12-12 · PR #1 head 393411a）

- Repository Quality [#328](https://github.com/JasperSage/SagerNote/actions/runs/48891034523) 已通过全仓敏感数据扫描、共享契约与平台覆盖检查；workflow 改动文件本地敏感模式扫描 0 命中。
- Android [#223](https://github.com/JasperSage/SagerNote/actions/runs/48891034524) 全流程通过：JVM/data、APK、Android 35 Compose E2E；工件 [16579790457](https://github.com/JasperSage/SagerNote/actions/runs/48891034524)。Windows [#164](https://github.com/JasperSage/SagerNote/actions/runs/48891034588) 全流程通过：Web/MCP/存储、浏览器 E2E、Tauri/Rust、NSIS 安装包与恢复验证；安装包工件 16578227001。
- macOS [#158](https://github.com/JasperSage/SagerNote/actions/runs/48891034541) 当前 head 全流程通过：WebKit/桌面布局、Tauri、宿主单测、App/DMG、随包 MCP、存储恢复及校验和；预览工件 16579877079，附件分页基准 16579791433。
- iOS [#183](https://github.com/JasperSage/SagerNote/actions/runs/48891034561) 已完成 XcodeGen 和工程生成，simulator app build 仍进行中，XCTest 尚未开始。新设置为 x86_64、xcodebuild -jobs 1、关闭 Swift batch mode 和 explicit modules。前一轮 iOS #182 两次在 ZIPFoundation 触发 Xcode build-service crash，未开始 XCTest；只有 #183 的 build 与 XCTest 都通过才更新 iOS 覆盖状态。
- Android #221 曾在两次不同 E2E 的 Activity 销毁时出现 Compose SlotWriter 崩溃，第三次完整重跑通过；仍记录为未定位的稳定性风险。覆盖矩阵状态无变更，iOS 保持 partial，T04/T05 仍 in_progress。用户提供的 [iOS #159 旧检查](https://github.com/JasperSage/SagerNote/actions/runs/48745167611) 是零步骤/未取得 runner 取消，不是当前代码失败，也不提供构建证据。PR #1/#2 仍 open、未合并。

## 上一轮最新验证（2026-12-12 · PR #1 head a899bd1）

- Repository Quality [#326](https://github.com/JasperSage/SagerNote/actions/runs/48881981936) 全仓扫描与契约校验通过；Windows [#162](https://github.com/JasperSage/SagerNote/actions/runs/48881981829) 全工作流通过。
- Android #221 在当前代码首轮和第二轮有 Activity 销毁异常；第三次失败 job 重跑通过。iOS #181 的首次工作流和一次手动重跑都在 Xcode 服务崩溃处失败；Apple 工作流结果不作为平台验收。

## 最新验证（2026-12-12 · PR #1 head a899bd1）

- Repository Quality [#326](https://github.com/JasperSage/SagerNote/actions/runs/48881981936) 已通过全仓敏感数据扫描、共享数据契约与平台覆盖矩阵检查。
- 工作流提交 [a899bd1](https://github.com/JasperSage/SagerNote/commit/a899bd1642324323fb07bd8ab9bb4aab45164af8) 将 iOS runner 改为 `macos-15-intel`、Xcode 26.3。前一轮 macos-26 ARM 和 macos-15 ARM 均因零步骤、未取得 runner 取消；#178 Intel/Xcode26.6 则在 Swift 模块编译时发生 Xcode 服务终止。
- iOS [#181](https://github.com/JasperSage/SagerNote/actions/runs/48881981959) 已取得 macos-15 Intel runner，正在安装 XcodeGen；工程生成、模拟器 build 与 XCTest 尚未完成。这是该 runner/Xcode 组合首次实际执行，不能先行认定通过。
- Android [#221](https://github.com/JasperSage/SagerNote/actions/runs/48881981888)、Windows [#162](https://github.com/JasperSage/SagerNote/actions/runs/48881981829) 与 macOS [#156](https://github.com/JasperSage/SagerNote/actions/runs/48881981916) 正在当前 head 上重跑。
- 上一 workflow head 的 Android #220、Windows #161、macOS #155 均通过；本次只改 iOS CI runner/toolchain，但当前 head 的其他平台结果仍以本轮工作流为准。
- [GitHub macOS 15 镜像](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-Readme.md)包含 Xcode 26.3；本轮敏感模式扫描无命中。覆盖矩阵未升级，iOS 保持 partial，T04/T05 继续 in_progress。PR #1/#2 保持 open、未合并。

## 上一轮接续（2026-12-12 · PR #1 head c8f3385）

- iOS [#173](https://github.com/JasperSage/SagerNote/actions/runs/48813106854) 在 `SagerNote / EmitSwiftModule` 因 Xcode build-service termination 失败，没有 Swift 源码诊断，XCTest 未开始。#174 的 LibraryScreen 拆分仍未验证。
- iOS [#174](https://github.com/JasperSage/SagerNote/actions/runs/48822733149) 与 macOS [#149](https://github.com/JasperSage/SagerNote/actions/runs/48822733158) 均在第一步前取消；Code Review 注释说明 hosted runner 多次未接手。
- 工作流提交 [c8f3385](https://github.com/JasperSage/SagerNote/commit/c8f3385f790235f5f4e5ad71e0b141d4f79bd1b5) 将 iOS CI 调到此前实际接手过 runner 的 `macos-15-intel`，锁定已安装的 Xcode 26.3，继续用 x86_64 模拟器。iOS [#175](https://github.com/JasperSage/SagerNote/actions/runs/48826063070) 已排队。
- Repository Quality [#320](https://github.com/JasperSage/SagerNote/actions/runs/48826062997)、Android [#215](https://github.com/JasperSage/SagerNote/actions/runs/48826063348)、Windows [#156](https://github.com/JasperSage/SagerNote/actions/runs/48826063064) 运行中；macOS [#150](https://github.com/JasperSage/SagerNote/actions/runs/48826063272) 排队。
- workflow 文件敏感数据模式扫描无命中；#320 仓库级扫描待验。覆盖矩阵状态未变化，T04/T05 为 `in_progress`，iOS remains partial。

## 上一轮接续（2026-12-12 · PR #1 head b042fc5）

- [iOS #173](https://github.com/JasperSage/SagerNote/actions/runs/48813106854) 在 macos-26-intel/Xcode 26.6 的 x86_64 `SagerNote / EmitSwiftModule` 阶段遇到 Xcode build-service termination；约 24 分钟后失败，没有 Swift 源码诊断，XCTest 未运行。
- [b042fc5](https://github.com/JasperSage/SagerNote/commit/b042fc511f376650f632afce787efb2a094d9a5f) 将 LibraryScreen 的列表、工具栏、弹层、导入和导出回调拆开，以降低单个 SwiftUI View 的编译负担。此改动是待验证的缓解尝试。
- Repository Quality [#319](https://github.com/JasperSage/SagerNote/actions/runs/48822733350)、Android [#214](https://github.com/JasperSage/SagerNote/actions/runs/48822733274)、Windows [#155](https://github.com/JasperSage/SagerNote/actions/runs/48822733117) 均通过。iOS [#174](https://github.com/JasperSage/SagerNote/actions/runs/48822733149) 与 macOS [#149](https://github.com/JasperSage/SagerNote/actions/runs/48822733158) 排队，尚无步骤。
- 本次 Swift 源码六类敏感数据模式扫描无命中；Quality #319 仓库扫描、共享契约和平台矩阵校验通过。矩阵能力状态没有变化，T04/T05 仍 `in_progress`，iOS 仍 partial。
- 接续检查 #174、#149 的实际结果；iOS 只有 simulator build 和 XCTest 都通过才能更新验收证据。

## 上一轮接续（2026-12-12 · PR #1 head b042fc5）

- iOS [#173](https://github.com/JasperSage/SagerNote/actions/runs/48813106854) 已获得 macos-26-intel/Xcode 26.6 runner，XcodeGen 和工程生成通过；模拟器 App 在 `SagerNote` 主模块 `EmitSwiftModule normal x86_64` 阶段约 24 分钟后因 Xcode build service terminated 失败。没有 Swift 源码诊断，XCTest 被跳过。
- [b042fc5](https://github.com/JasperSage/SagerNote/commit/b042fc511f376650f632afce787efb2a094d9a5f) 将 iOS LibraryScreen 拆为列表、工具栏、弹层和导入/导出回调，目标是降低 SwiftUI 单体视图的编译压力；这是待验证的缓解假设，不能当作已修复。
- Repository Quality [#319](https://github.com/JasperSage/SagerNote/actions/runs/48822733350)、Android [#214](https://github.com/JasperSage/SagerNote/actions/runs/48822733274)、Windows [#155](https://github.com/JasperSage/SagerNote/actions/runs/48822733117) 正在验证；iOS [#174](https://github.com/JasperSage/SagerNote/actions/runs/48822733149) 与 macOS [#149](https://github.com/JasperSage/SagerNote/actions/runs/48822733158) 排队。
- #173 之前的 Quality #318 全仓敏感数据扫描、共享契约和覆盖矩阵通过；本次 Swift 文件六类凭证/私钥模式扫描无命中。文档 JSON 结构有效，矩阵能力状态无变化。
- T04/T05 继续 `in_progress`；iOS 保持 partial。只有 #174 的模拟器 build 和 XCTest 都通过，才登记新的自动化验收证据。

## 上一轮接续（2026-12-12 · PR #1 head 9f9587e）

- iOS #172 的 GitHub 诊断明确指出 arm64 hosted runner 容量不足；它没有运行任何构建步骤。代码提交 [9f9587e](https://github.com/JasperSage/SagerNote/commit/9f9587e7e3658ab83034a19a14424b0f6487dc1e) 将 iOS workflow 改为 macos-26-intel / Xcode 26.6 / x86_64 simulator。
- 当前 iOS [#173](https://github.com/JasperSage/SagerNote/actions/runs/48813106854) 已获得 runner；XcodeGen、工程生成通过，App 编译仍在执行，XCTest 未开始。
- 同一 head 的 [Repository Quality #318](https://github.com/JasperSage/SagerNote/actions/runs/48813106249)、[Android #213](https://github.com/JasperSage/SagerNote/actions/runs/48813106327)、[Windows #154](https://github.com/JasperSage/SagerNote/actions/runs/48813106809)、[macOS #148](https://github.com/JasperSage/SagerNote/actions/runs/48813106459) 均通过；macOS 验证包含 WebKit、MCP/存储、App/DMG、恢复及校验和。
- 六类敏感数据模式扫描与 Quality #318 仓库扫描通过；任务和矩阵 JSON 已解析验证。五端覆盖矩阵状态没有变化；T04/T05 继续 `in_progress`，iOS 仍 partial。
- 接续先等 #173 编译和 XCTest 给出结果。若失败，读取 job log 针对性修复；不得把 runner 接手、工程生成或编译中视作完成。PR #1/#2 保持 open、未合并。

## 上一轮接续（2026-12-11 · PR #1 head 9f9587e）

- GitHub 对 iOS #172 的诊断注释确认：托管 macOS arm64 runner 多次未能接手，受容量限制；任务在第一步前取消，未运行 XcodeGen、编译或 XCTest。用户提供的检查 #48745167611 属于旧 head，也不能作为当前 iOS 验收证据。
- 代码提交 [9f9587e](https://github.com/JasperSage/SagerNote/commit/9f9587e7e3658ab83034a19a14424b0f6487dc1e) 只改 iOS CI：切到 macos-26-intel / Xcode 26.6，模拟器构建和测试指定 x86_64。没有改应用运行逻辑。
- Repository Quality [#318](https://github.com/JasperSage/SagerNote/actions/runs/48813106249) 已通过敏感数据扫描、共享契约和平台矩阵检查。Android [#213](https://github.com/JasperSage/SagerNote/actions/runs/48813106327) 与 Windows [#154](https://github.com/JasperSage/SagerNote/actions/runs/48813106809) 运行中；iOS [#173](https://github.com/JasperSage/SagerNote/actions/runs/48813106854) 和 macOS [#148](https://github.com/JasperSage/SagerNote/actions/runs/48813106459) 在本次记录时排队。
- 敏感信息扫描：修改后的 workflow 针对 token、私钥、访问凭证模式无命中；仓库级扫描由 Quality #318 通过。文档 JSON 结构与覆盖矩阵字段在提交前解析校验；矩阵能力状态没有变化。
- T04/T05 仍为 `in_progress`；iOS 继续标为 partial。队列中的任务不算构建结果；只有 #173 完成 XcodeGen、x86_64 simulator build 和 XCTest 后才能更新证据，真机验收仍单列。
- 接续：先检查 #173 的 runner 是否接手，再按实际失败步骤处理。不要重复提交相同 arm64 零步骤重跑；不合并 PR #1/#2。

## 上一轮审计（2026-12-11 · PR #1 head 5dcc39f）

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

# 跨端迁移进度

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

## 2026-12-11 · T04/T05 iOS runner 切换与跨端复验

- PR head [1b7a763](https://github.com/JasperSage/SagerNote/commit/1b7a76394bcfc03d90724c7328d900a7fe08ac27) 只调整 iOS CI runner；应用源码基线仍为 e21d184。
- iOS #159 的 Code Review 注释说明 hosted runner 多次未接手，并提示 macOS arm64 容量约束。iOS workflow 现使用 macos-15-intel + Xcode 16.4；官方 runner 标签及 Xcode 镜像信息见 [GitHub runner images](https://github.com/actions/runner-images/blob/main/README.md)。
- 当前 Repository Quality #305 和 Android #200 已通过。iOS #160 已获得 runner，XcodeGen/工程生成通过，simulator app build 运行中；Windows #141 全流程通过。macOS #135 在 runner 启动前取消、无 steps；诊断提示 arm64 runner 容量受限。上一轮 #134 对相同 macOS 应用代码的构建/恢复检查通过，本轮没有新 macOS 构建证据；针对 macOS #135 的 retry job 149884459118 也在 runner 启动前取消、0 steps；两次诊断均指出 arm64 hosted runner 容量受限。
- iOS XCTest 尚未执行；不能把 runner 获取成功或 build in progress 记为通过。T04/T05 保持 in_progress，覆盖矩阵不提升。待 #160/#141/#135 结束后按实际结果更新。


## 2026-12-10 · T03 Android/Windows 通过，Apple 等待 runner

- head 75b835d：Android #153 的 JVM/data、APK 和 Android 35 Compose E2E 通过；Repository Quality #258 通过隐私、平台矩阵和共享合同；Windows #94 全流程通过，含 MCP/Web E2E、Tauri/Rust 与 NSIS 安装包。
- iOS #110 的 31 个 XCTest 通过，但 UI 测试因预览按钮 `isHittable` 误判失败；75b835d 加入键盘边界检查/坐标触碰和随机 Keychain 账户删除后读回测试。
- iOS #113、macOS #88 仍 queued、零 steps；T03 保持 in_progress，不升级 Apple 覆盖状态。


## 2026-12-10 · T03 传输测试与 Apple UI 复验进行中

- 当前代码 head [`5cb3b25`](https://github.com/JasperSage/SagerNote/commit/5cb3b25a2305a62f78b06b630499ef228fa4e03d)。Android #151 的 JVM/data、APK、Android 35 Compose E2E 全通过；Repository Quality #256 的隐私、矩阵与共享合同检查通过。
- Windows #92 的 Web/MCP、存储、布局、Tauri 步骤已通过，Rust 单测和安装包尚在执行；iOS #111 与 macOS #86 queued、零步骤，不能提升 Apple 覆盖状态。
- Android 注入 fake HTTPS connection 测试覆盖 Bearer 请求、超限、取消、重定向拒绝；Android Keystore 仪器覆盖地址隔离与凭证删除。iOS #110 的 31 个单测通过，UI 因 XCTest 的 `isHittable` 误判停止；已修改为检查按钮位于键盘上方并坐标触碰，等待 #111 实际复验。
- T03 保持 in_progress；没有更新覆盖矩阵 verified 值。下一步等本轮 Actions 结果，再按 T03 验收记录并接续草稿恢复 T04。


## 2026-12-09 · T01 固定基线与五端证据

- 11×5 共 55 个能力单元都补上源码提交、验证层级、运行环境和证据链接；[覆盖校验](../../scripts/verify_platform_coverage.py) 会拦截无环境/无 Actions 结果的 `verified`。
- 固定合成语料 A 并通过 SQLite 打开、修改、保存、关闭重开及未知字段保留；校验命令见 [基线记录](t01-baseline-2026-12-09.md)。
- Android #98、Windows #39、Repository Quality #203 对应的成功范围和环境已经记录。iOS #58、macOS #33 为取消且无 steps，原因未知；`local_asset_sidecars` 的 Apple 状态已从 `verified` 降为 `partial`。
- 旧性能数据的单位已分开说明：卡片微基准为 40 批 `ms/op`；MCP 附件为字节、页和毫秒，旧 MCP 数据只有单样本，不作为稳定延迟结论。

## 2026-12-09 · 自定义卡片 Markdown 正文：Web、Android、Windows 已验收

- Android [#98](https://github.com/JasperSage/SagerNote/actions/runs/48167566580) 全通过：JVM/data、APK 与 Android 35 Compose E2E。用例编辑自定义正文和 Schema 字段、保存、重开卡片、在详情预览中渲染 Markdown。artifact [16221960539](https://github.com/JasperSage/SagerNote/actions/runs/48167566580/artifacts/16221960539)，SHA-256 31dd124b8a3fd94e25c22074ae0b357cd5c283e89dab2205d5a969168f80c944。
- Windows [#39](https://github.com/JasperSage/SagerNote/actions/runs/48167566577) 全流程通过：浏览器/MCP E2E、布局、Tauri/Rust、NSIS、存储恢复和捆绑 Node/MCP。artifact [16222590413](https://github.com/JasperSage/SagerNote/actions/runs/48167566577/artifacts/16222590413)，SHA-256 0d11bf26ae2bf4416bf72d7ed37ffb5f3b076bc9b0214b4a52ae1da7d32b7d1f。Repository Quality [#203](https://github.com/JasperSage/SagerNote/actions/runs/48167566662) 通过隐私、契约、矩阵和独立 HTML 检查。
- Android #97 的失败来自相同正文出现在画板摘要与详情预览；提交 ba7d06f 为阅读预览添加稳定 testTag，并在预览容器内检查正文后代。#98 已通过。
- 工程维护提交 [3c87ee3](https://github.com/JasperSage/SagerNote/commit/3c87ee33814782f0050944eda1d7341af4781e60) 将两个 Android Kotlin 文件规范为 LF，与仓库 .gitattributes 的 eol=lf 一致；仅调整换行，没有运行逻辑变化。该提交入 PR 后会重跑 Android CI。
- iOS [#58](https://github.com/JasperSage/SagerNote/actions/runs/48167566664) 与 macOS [#33](https://github.com/JasperSage/SagerNote/actions/runs/48167566576) 的重跑仍 queued、0 steps，无构建证据，维持 partial。custom_card_markdown_body：Web/Android/Windows verified，iOS/macOS partial；Android 整体仍 partial。
## 2026-12-09 · 自定义卡片 Markdown 正文跨端对齐（Actions 待验）

- 代码提交 [`8902a09`](https://github.com/JasperSage/SagerNote/commit/8902a095d59cf87d1ea01812bbc8de06d7e3025d) 为 Web/桌面自定义卡片新增 Markdown 正文编辑与阅读渲染；共享 `saveCustom` 在编辑、字段切换和导入升版时保留正文。独立 HTML 已重建。Android Compose E2E 扩展为同时修改正文和字段、保存、重新打开并检查 Markdown 渲染；Web Chromium/WebKit smoke 覆盖新建、编辑、展示及导出往返。
- 本机检查通过：隐私扫描、五端覆盖矩阵（11 项）、standalone pack、Node 语法和 Node 24 + Python 共享契约。浏览器 smoke 未能在本机启动，仓库当前环境没有安装 Playwright；这属于测试依赖缺失，不是产品测试通过。新代码提交后的 GitHub Actions 尚待运行。
- `custom_card_markdown_body` 已加入覆盖矩阵，五端均标 `partial`：Android 自动化回归在当前头等待 CI；Web/Windows 的浏览器 E2E 待新 CI；iOS 新增 XCTest 与编辑器待构建；macOS 共用桌面 UI 但本轮无构建证据。前一轮 iOS #55/macOS #30 因 runner 未启动而取消，不能作为通过。
- 下一步：确认当前 PR head 的 Repository Quality、Android、Windows、iOS、macOS workflows。按失败日志修复并重跑；有构建但缺真机验收的平台继续 partial。成功后仅提升覆盖矩阵中有直接构建/测试证据的条目。

## 2026-12-09 · Schema 自定义字段编辑（Android / Windows 通过，Apple 未构建）

- 代码基线 [`fb6b2de`](https://github.com/JasperSage/SagerNote/commit/fb6b2dee4913467f5d9c8bcc27f9536e469b98d0) 将共享 Schema 自定义卡片编辑接入 Android 与 iOS：字段类型包含文本、数字、布尔、选项、列表和媒体引用；标题、Markdown 正文、字段值按单次 rev 校验提交；未知扩展字段原样保留。Android [run #95](https://github.com/JasperSage/SagerNote/actions/runs/48153263537) 的 JVM/data 测试、APK 与 Android 35 Compose E2E 全通过，artifact [16213080308](https://github.com/JasperSage/SagerNote/actions/runs/48153263537/artifacts/16213080308)，SHA-256 `f8b6e544038093b1d9e6ed1d78a0d4987f3fc0d8b08f740be6a0382c0a86f0ad`。
- Windows [run #36](https://github.com/JasperSage/SagerNote/actions/runs/48153263493) 的浏览器/MCP、布局、存储、Rust 与安装包工作流通过；artifact [16212786303](https://github.com/JasperSage/SagerNote/actions/runs/48153263493/artifacts/16212786303)，SHA-256 `902e1928cbee9a38ce9a6fe4afffa2865777efd5d3eb790229d2af811aa20efc`。Repository Quality [run #200](https://github.com/JasperSage/SagerNote/actions/runs/48153263506) 通过隐私扫描、共享 Schema、standalone HTML 和五端覆盖矩阵。
- iOS [run #55](https://github.com/JasperSage/SagerNote/actions/runs/48153263483) 与 macOS [run #30](https://github.com/JasperSage/SagerNote/actions/runs/48153263458) 已取消，两个 job 都没有步骤，runner 未启动。iOS 对应编辑器和 XCTest 已进代码，但本轮尚未构建；macOS 也没有本轮构建证据。两端继续保持 partial。
- 下一步：检查 Apple runners 是否开始执行；启动后按 Xcode/XCTest 日志修复。随后完成 Android/iOS 类型管理与真实媒体采集，并为 Web/桌面共享 Schema 编辑体验加回归。继续覆盖真机文件提供方、恢复、无障碍和 MCP；不将一端通过外推到其他平台。

## 前序 · Android 附件包 E2E 稳定性修复（#93 已通过）

- 代码提交 [e3de1e9](https://github.com/JasperSage/SagerNote/commit/e3de1e9bd4447440e6e2a029a944b446b0973f42) 修复 Android UI 测试读取附件包的竞态：旧断言只等待输出文件非空，导出仍在 IO dispatcher 写入时就开始遍历 ZIP，偶发看不到附件 entry。现在测试用 `ZipFile` 打开中央目录，并在 `waitUntil` 中等待完整归档和 `manifest.json` 可读后才校验附件哈希 entry。应用导出流程未改。
- Android [run #92](https://github.com/JasperSage/SagerNote/actions/runs/48144315568) 的 JVM/data tests 与 APK 构建通过，仅一项 Compose E2E 因上述读取时序失败。修复后的 Android [run #93](https://github.com/JasperSage/SagerNote/actions/runs/48146973602) 全流程通过：JVM/data tests、APK、Android 35 Compose E2E；artifact [16209951181](https://github.com/JasperSage/SagerNote/actions/runs/48146973602/artifacts/16209951181)，SHA-256 `52457bbcc6c49cedc853a5643e6fb72e7b81696f72ac2cb4825d2fe91de18be6`。
- Repository Quality [run #198](https://github.com/JasperSage/SagerNote/actions/runs/48146973595) 全通过：隐私扫描、共享 Schema、standalone HTML 和五端矩阵。Node 16 的本机直接运行因缺少 `globalThis.crypto` 失败；使用 Codex 随附 Node 24.22.3 重跑 `python packages/contracts/verify.py` 通过。Windows [run #34](https://github.com/JasperSage/SagerNote/actions/runs/48146973630) 的浏览器/MCP、布局、存储和 Tauri 检查通过，当前正在运行 Rust 单元测试。
- iOS [run #53](https://github.com/JasperSage/SagerNote/actions/runs/48146973501) queued，macOS [run #28](https://github.com/JasperSage/SagerNote/actions/runs/48146973565) pending，job 都没有步骤；之前 `macos-26` 的无 runner 取消与本轮 `macos-15` 等待都不是构建结果。Apple 状态维持 partial。
- 该修复的进度已由上方 `fb6b2de` 条目接续；保留本段作为 ZIP 导出竞态的历史根因记录。

## 2026-12-09 · iOS 自定义卡片安全展示与 Apple runner 回退（构建待验）

- iOS 现在按画板 `types` 注册表展示自定义卡片：列表采用 `presentation.preview`，详情按类型字段顺序展示；媒体引用解析为来源标题，URL 只开放带主机名的 HTTP/HTTPS 地址。未知类型仍展示可读字段并保留原始 JSON；`dataUrl`、Base64、bytes、binary 和 payload 不作为文字展示。
- 新增 `CustomCardPresentationTests` 覆盖字段/预览顺序、未知类型、附件载荷隐藏、媒体引用解析和不安全 URL。自定义字段目前只读；iOS 类型导入/管理、字段编辑与原生附件采集仍未完成，所以 `media_and_custom_elements.ios` 只从 planned 提升到 partial。
- iOS [run #51](https://github.com/JasperSage/SagerNote/actions/runs/48137239895) 和 macOS [run #26](https://github.com/JasperSage/SagerNote/actions/runs/48137239970) 在 `macos-26` 队列 15 分钟后被取消：两个 job 都是 `runner_id=0`、`steps=[]`，没有运行源码或测试。这是 runner 未分配，不能归类为代码通过或代码失败。
- 两个 Apple workflow 改为仍受 GitHub 支持的 `macos-15` 标签后随本次提交重跑；该标签变化只是改善调度机会，不代替构建证据。当前开发机无 Xcode，iOS/macOS 仍待 Actions 构建和测试；真机验收仍需单独记录。
- 使用 Node 22.22.1 的本机回归：Chromium/WebKit `file://` 与 HTTP smoke 全部通过；review-smoke 两引擎通过；Windows/macOS 模拟窗口布局、Markdown、桌面资料包闭环通过；共享契约、覆盖矩阵、隐私扫描和 standalone pack check 通过。Node 16 原先缺少 `node:sqlite` 且无法加载 Playwright，已用本机 Node 22 与已安装依赖完成相同检查。
- 下一步读取新提交的 iOS/macOS run。任何 Apple runner 再次无步骤取消时，继续保留 partial 并给出明确缺口；有 runner 才按编译/XCTest 日志修复。

## 历史记录 · 2026-12-09 Markdown 编辑和弹层体验改造（Android/Windows 通过）

- Web、Windows、macOS 共用编辑界面改为四个常用格式直接可用，其余格式收进「更多」菜单；手机保留单屏编辑/预览切换，桌面保留左右即时预览。工具栏不再用八格布局，正文保持无边框 Markdown 输入区。
- Android 将 Agent 操作面板从底部抽屉改成视口居中的 Dialog；Markdown 工具栏改为常用项加菜单，标题输入改成文档标题样式。iOS 将编辑弹层改为居中，并使用相同的工具层级。
- 本机 Chromium 与 WebKit 均通过 `file://` 和 HTTP 完整 smoke；review-smoke 双引擎通过。Windows 三种窗口尺寸和 macOS 三种窗口尺寸的桌面布局模拟通过，含 44px 工具目标、更多格式菜单、Markdown 即时预览和视口居中断言。
- `python apps/web/pack.py --check`、共享数据契约、五端覆盖矩阵、敏感信息扫描和 `git diff --check` 通过。Android Compose E2E 验证 Agent Dialog 可见、Markdown 菜单格式与预览；iOS UI test 覆盖编辑弹层居中及更多格式菜单。Android 使用 Compose `Dialog` 的平台默认居中，不以相对 Dialog 根节点的 bounds 假装屏幕坐标。
- 代码提交 [795d725](https://github.com/JasperSage/SagerNote/commit/795d72583789f88ba1c75c4db19dc12f59bf0ce1) 已推送 PR #1。Repository Quality [#195](https://github.com/JasperSage/SagerNote/actions/runs/48134055636)、Android [#90](https://github.com/JasperSage/SagerNote/actions/runs/48134055659) 和 Windows [#31](https://github.com/JasperSage/SagerNote/actions/runs/48134055662) 全通过；Android artifact [16200163400](https://github.com/JasperSage/SagerNote/actions/runs/48134055659/artifacts/16200163400)。Android #86 缺 `widthIn` import、#88 Compose 查询参数不匹配、#89 两个 UI 语义断言错误，均根据日志修复后由 #90 复验通过。iOS [#50](https://github.com/JasperSage/SagerNote/actions/runs/48134055805) 与 macOS [#25](https://github.com/JasperSage/SagerNote/actions/runs/48134055632) 尚在 `macos-26` 队列，未启动。
- 当前环境没有本机 JDK/Android SDK 或 Xcode；Web/桌面本机回归不能代替 Android、iOS 或平台原生 WebView 构建。**覆盖矩阵状态保持不变，CI 成功也不会自动替代真机验收。**
- 交互参考 EasyMDE 的常用格式按钮、快捷键和源码/预览切换；不引入额外编辑器运行依赖，以保持离线 HTML 和原生端共享标准 Markdown 数据。
- 下一步：继续检查 iOS #50 和 macOS #25 是否分配到 runner；如启动则读取构建/XCTest 结果，失败后按平台日志修复并重跑。未启动或被取消不算通过；不能据此提升 iOS/macOS 覆盖状态。

## 2026-12-09 · Android-09 无障碍导航与 Dialog 切换（Android #84 全通过；真机待验）

- 资料库菜单和画板返回按钮补上 TalkBack 名称；Android [run #83](https://github.com/JasperSage/SagerNote/actions/runs/48112074110) 暴露大纲 Dialog 与来源卡片 Dialog 同帧切换时的 Compose 崩溃。PR head [66be9c3](https://github.com/JasperSage/SagerNote/commit/66be9c3ce1eff87d1cee56f5b0accb684b1db02d) 将两者切换错开一帧。
- Android [run #84](https://github.com/JasperSage/SagerNote/actions/runs/48115312437) 全流程通过，19 tests、0 failures，含资料库菜单/返回可访问名称和大纲切换回归；artifact [16193966346](https://github.com/JasperSage/SagerNote/actions/runs/48115312437/artifacts/16193966346)。Repository Quality [#189](https://github.com/JasperSage/SagerNote/actions/runs/48115312565) 通过敏感扫描、共享契约和五端矩阵。
- Android 的 `canvas_cards_and_gestures` 仍为 `partial`，真机 TalkBack、系统字号、方向/分屏、折叠屏和实体触控尚未验收；其他平台状态不外推。
- Android 的 `canvas_cards_and_gestures` 继续为 `partial`，因为真实 TalkBack、系统字号、方向/分屏、折叠屏尚无设备记录；其余四端状态未外推。

## 2026-12-09 · Android Agent 凭证回归（CI #80 全通过；真机验收待做）

- 为 Android Keystore/API 设置补齐真实应用存储仪器测试：验证明文不会进入 SharedPreferences，API Key 不进入便携资料库备份，自动备份保持关闭；同地址复用、跨地址重输和清除路径纳入回归。清除偏好改为同步提交，ViewModel 对系统 Keystore/写入错误提供可重试反馈。
- 请求传输 HTTPS、仅生成选中卡片上下文、补丁卡片范围和 rev 冲突仍分别由 endpoint 规则、数据层测试约束；Android 原生 stdio MCP 仍是平台限制，模型 API 不是 MCP 主机。
- Repository Quality [#184](https://github.com/JasperSage/SagerNote/actions/runs/48103191534) 与 [#185](https://github.com/JasperSage/SagerNote/actions/runs/48105550907) 通过隐私扫描、共享契约和五端矩阵。Android run [#78](https://github.com/JasperSage/SagerNote/actions/runs/48101041250) 暴露安全仪器测试构造漏传 `seedJson`；已修复。run [#79](https://github.com/JasperSage/SagerNote/actions/runs/48103191596) 的 JVM、APK、AndroidTest 编译均通过，Android 35 报告为 17 tests、0 failures、exit code 0，包含三项 Agent 凭证测试。
- run #79 整体失败于 Emulator Runner 的多行脚本解析：各行会在独立 shell 执行，导致 `result` 未传到退出命令。代码提交 [`755ed36`](https://github.com/JasperSage/SagerNote/commit/755ed3626ce59e660a9df55bff2ddafb2c3321c4) 将 Gradle、退出码捕获、日志输出和退出合并为一行；Android [run #80](https://github.com/JasperSage/SagerNote/actions/runs/48105550895) 已全流程通过，artifact [16189400578](https://github.com/JasperSage/SagerNote/actions/runs/48105550895/artifacts/16189400578) 的 AndroidTest XML 为 17 tests、0 failures，test exit code 0。PR 验证不会发布 main-only preview。
- 本地敏感数据扫描、共享契约、完整 MCP stdio/权限回归、平台矩阵和 `git diff --check` 通过（仅为验证进程把 Node 22.22.1 放到 PATH 前部，默认 Node 16 未切换）。当前机器没有 JDK/Android SDK，Android 构建证据来自 Actions。`agent_api_and_mcp.android` 继续为 `partial`：凭证生命周期已由模拟器验收，但 Android 原生 MCP Host、真实设备和恢复路径仍未完成。iOS、macOS、Windows/Web 状态未因 Android 结果外推。

## 活动目标

持续补齐 Web、Android、iOS、macOS 和 Windows，保持共享数据契约、Agent 权限、安全本地存储、回归测试和自动构建一致。状态以覆盖矩阵为准，执行入口见统一路线。

## 最近主线和验收

- Windows/macOS 桌面资料包 UI 回归已加入共享桌面检查：导入测试附件、导出 .sager.bundle、取消恢复确认原条目仍在、确认后恢复到新文件夹，并从 SQLite sidecar 校验附件原始字节和 SHA-256。代码基线 [974fda0](https://github.com/JasperSage/SagerNote/commit/974fda0cd8105ad2d0e880edd4bef4874b5c4324)；本机 Windows 与 macOS 目标样式模拟通过，Repository Quality [run #155](https://github.com/JasperSage/SagerNote/actions/runs/48062135691) 通过。Windows [run #26](https://github.com/JasperSage/SagerNote/actions/runs/48061577377) 全工作流通过，桌面 UI、Rust 测试、NSIS 安装包、SQLite sidecar 恢复、随包 MCP 与 preview 发布均成功；安装包 artifact [16169540366](https://github.com/JasperSage/SagerNote/actions/runs/48061577377/artifacts/16169540366)，artifact ZIP SHA-256 为 d07f56fadbdfc993d402a394bbee86bb5e0fdbdaae68192d312d2886f3452eaf。macOS [run #20](https://github.com/JasperSage/SagerNote/actions/runs/48061577398) 首次执行在零步骤状态取消、preview 跳过；重试仍 queued。资料包覆盖保持 partial：Chromium 桌面 bridge/SQLite 已测，原生 WebView、系统文件选择器和真实设备迁移尚未验收。iOS 资料包仍 planned。
- iOS Markdown 编辑/预览闭环尚未验收。#42 attempt 2 的模拟器构建和领域/存储单测通过，但 UI 点击「预览」后状态仍为「未选择」，编辑器未切换。#43 的编辑器布局修复已推送；attempt 1–9 均在 macOS runner 分配前取消，0 步骤启动；最近 job `147408654444` 于 11:21 UTC 取消，目前没有运行中的 Apple job。代码提交 [`eff2f03`](https://github.com/JasperSage/SagerNote/commit/eff2f03f3fd5e659474b4fc5ca62ac1c20202807)。对应 Repository Quality [run #111](https://github.com/JasperSage/SagerNote/actions/runs/48024857673) 通过；本机 Chromium `file://`/HTTP、review smoke、浏览器与 MCP E2E、桌面附件存储、隐私扫描、共享契约和覆盖矩阵均通过。iOS 整体保持 `partial`，需等实际 UI 编辑/预览/保存/回读闭环。
- Windows/macOS 桌面共享宿主已加入持久附件侧车，代码提交 [`a529096`](https://github.com/JasperSage/SagerNote/commit/a5290965f9ce68e0a54dddf315635484f2d86505)。SQLite 不再保存非空附件 Base64；附件写入校验后以 SHA-256 文件名存入 `<database>.assets`，加载与 MCP 分页读取验证大小和摘要。迁移旧 inline 附件、重启、JSON 备份恢复、三代恢复点保护、损坏库回退与过期附件回收均有测试。Repository Quality [run #47972778863](https://github.com/JasperSage/SagerNote/actions/runs/47972778863)、Windows [run #47972778910](https://github.com/JasperSage/SagerNote/actions/runs/47972778910) 与 macOS [run #47972779040](https://github.com/JasperSage/SagerNote/actions/runs/47972779040) 全部通过；发布 Windows [preview 0.1.25](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.25-r1) 与 macOS [preview 0.1.18](https://github.com/JasperSage/SagerNote/releases/tag/macos-preview-v0.1.18-r1)。桌面/浏览器附件未做静态加密；跨设备需导出 `.sager.bundle`，手动迁移必须复制数据库与 sidecar 文件夹。
- Web 浏览器本地附件现使用 SHA-256 内容寻址的 IndexedDB `assets` 侧车；快照仅保留附件描述，附件字节、当前快照与恢复点在同一事务写入，旧 inline 数据在下一次保存时迁移。JSON 备份仍可移植，`.sager.bundle` 负责带附件跨设备恢复。草稿附件单独序列化，兼容 WebKit `file://`。代码基线 [`f617a2f`](https://github.com/JasperSage/SagerNote/commit/f617a2f09496e8c56e213a99dac804ecb01b9f39)。Chromium/WebKit 的 `file://`、HTTP 两种传输均通过完整 smoke、review 和浏览器/MCP 桥接 E2E。GitHub Repository Quality [run #47966533218](https://github.com/JasperSage/SagerNote/actions/runs/47966533218)、Windows 全工作流 [run #47966533075](https://github.com/JasperSage/SagerNote/actions/runs/47966533075) 与 macOS 全工作流 [run #47966533057](https://github.com/JasperSage/SagerNote/actions/runs/47966533057) 全部成功；macOS 预览版 [0.1.17](https://github.com/JasperSage/SagerNote/releases/tag/macos-preview-v0.1.17-r1) 已发布。浏览器存储不加密，当前会在启动时 hydrate 全部附件，定期导出备份仍必要。Web `sidecar_bundle_import_export` 已在矩阵标为 verified；Android partial，iOS/macOS/Windows planned。
- Android SAF 媒体导入现以 IO 线程流式写入私有 staging，边写边限额/哈希，校验后直接进入 content-addressed sidecar，再原子提交索引；非空原件不再经历整文件 Base64 双份内存。代码 [提交 `7773f70`](https://github.com/JasperSage/SagerNote/commit/7773f705be7100ea48c30cc2754338be5739ccff)，Android [run #61](https://github.com/JasperSage/SagerNote/actions/runs/47957546961) 的 JVM、APK、Android 35 Compose E2E 与预览 Release 全通过，产物 [android-preview-v0.1.61.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.61.1)，SHA-256 `f1d1282092cff020b2fa86c492d4d0acb47e85cecdcac8920e996859f390b2be`；repository-quality [run #59](https://github.com/JasperSage/SagerNote/actions/runs/47957546981) 全通过。真实 SAF、低存储/强杀未验收，Android 仍 partial；其余四端状态不变。
- Android bundle 现在拒绝超过 38 MiB 的完整 ZIP 输入流（含中央目录和尾随字节）；JVM 虚拟流回归覆盖超限与 staging 清理。提交 [`9b655c0`](https://github.com/JasperSage/SagerNote/commit/9b655c0bd1a87bffbc8c56dd71d82a087f309e07) 的 Android [run #58](https://github.com/JasperSage/SagerNote/actions/runs/47952538965) 全步骤通过并发布 [预览 APK](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.58.1)；repository-quality [run #55](https://github.com/JasperSage/SagerNote/actions/runs/47952538824) 全通过。Android 仍是 `partial`，真实设备与 SAF 验收未完成，其他平台状态不变。
- Android 恢复快照轮换已由 [`be926e6`](https://github.com/JasperSage/SagerNote/commit/be926e6996878d0550426d383c975ed7009e7783) 改为同目录移动，降低低空间保存时的额外占用；Android run #56 因测试夹具未移除已存在的 `.bak2` 文件失败且未发布，夹具修复见 [`0eb5ee2`](https://github.com/JasperSage/SagerNote/commit/0eb5ee2d086fa20a4ddd6406066449c4f5f6eba1)。Android [run #57](https://github.com/JasperSage/SagerNote/actions/runs/47939716818) 的 JVM、APK、Android 35 Compose E2E 与预览 Release 全通过；[android-preview-v0.1.57.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.57.1)，SHA-256 `3a9033ffd319ea21c2dd1b19fa74193af17cc5f15ca147b46101a1140d9c99a6`。repo-quality [run #46](https://github.com/JasperSage/SagerNote/actions/runs/47939716804) 通过。故障用例阻断 `.bak2` 并确认主库/.bak1不变；实际低存储、断电和其它平台仍未验收。
- Android 私有附件目录防符号链接由代码提交 [`12e5461`](https://github.com/JasperSage/SagerNote/commit/12e5461d6f488cb96d95ac1db3bce273d79411d7) 实现：sidecar 根目录和 staging 必须为非链接目录，JVM 回归确认写入被拒绝时快照及链接外部目标均不变。Android [run #55](https://github.com/JasperSage/SagerNote/actions/runs/47936600790) 与 repository-quality [run #43](https://github.com/JasperSage/SagerNote/actions/runs/47936600747) 全通过，预览包 [android-preview-v0.1.55.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.55.1)，SHA-256 `f9e1bc0a54c99760287c278ca3e311bd30d8b0eac6cb284a520dc1c98380ed45`。Android 整体和 sidecar 均保持 `partial`；仍需真机 SAF、低存储、设备中断恢复，并将合同迁移至其他端。
- Android sidecar staging 强杀后清理的代码基线为 [`ea8d55e`](https://github.com/JasperSage/SagerNote/commit/ea8d55e8533ded97022a6feb66957bbb9588afd2)。Android [run #54](https://github.com/JasperSage/SagerNote/actions/runs/47934708614) 全绿，发布 [android-preview-v0.1.54.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.54.1)，APK SHA-256 `71a6454b32d1239740c563b0977e352354cd393624cf87f92b72f1384bf867dd`；repository-quality [run #41](https://github.com/JasperSage/SagerNote/actions/runs/47934708894) 通过隐私和五端契约。GC 与 staging 两项仍属于 Android sidecar 部分验收；真机、低存储及其它四端未验收。
- Android 启动清理只删除应用 staging 直接子级、已知前缀且 `.tmp` 结尾的普通文件；不递归/跟随链接，未知内容保留。实现和测试见 [JsonLibraryStore](../../apps/android/app/src/main/kotlin/com/sagernote/android/data/JsonLibraryStore.kt) 与 [JsonLibraryStoreTest](../../apps/android/app/src/test/kotlin/com/sagernote/android/data/JsonLibraryStoreTest.kt)。

- Android sidecar GC 的最新代码基线为 [`7eafdf5`](https://github.com/JasperSage/SagerNote/commit/7eafdf56df91915ffb60b9f465aba291863670c2)。repository-quality [run #39](https://github.com/JasperSage/SagerNote/actions/runs/47932889157) 与 Android [run #53](https://github.com/JasperSage/SagerNote/actions/runs/47932889033) 全通过；#51 编译失败和 #52 测试夹具失败均记录并修复。#53 完成 JVM、APK、Android 35 Compose E2E 与 [android-preview-v0.1.53.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.53.1)。Android 整体继续 `partial`，其他四端计划状态不变。
- GC 仅在启动加载成功后、持有存储锁期间读取当前索引和三个恢复快照的 sidecar SHA 引用；未知/损坏快照时跳过整轮，且只清理专用目录的普通 SHA 命名文件，不触碰 staging 或链接。源码与两种恢复边界测试见 [Android 存储实现](../../apps/android/app/src/main/kotlin/com/sagernote/android/data/JsonLibraryStore.kt) 和 [JVM 测试](../../apps/android/app/src/test/kotlin/com/sagernote/android/data/JsonLibraryStoreTest.kt)。

- 本轮实现提交 [`4569f12`](https://github.com/JasperSage/SagerNote/commit/4569f12c60d573f1f1b824f580b37ae65776a0e6) 将 bundle 导入改为应用私有文件式 staging → 校验 → 等待确认 → 复制到 sidecar → 原子切换资料库索引。Android [run #48](https://github.com/JasperSage/SagerNote/actions/runs/47920381896) 的 JVM 单测、APK、Android 35 Compose E2E 和预览 Release 全部通过，发布 [android-preview-v0.1.48.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.48.1)，APK SHA-256 `f8915d616316a63243e40d96260ec91735bcc3f017a34b0cf663b96e36a90807`。
- repository-quality [run #31](https://github.com/JasperSage/SagerNote/actions/runs/47920382026) 通过敏感数据扫描、共享契约和覆盖矩阵检查。本机敏感扫描、Web standalone 一致性、覆盖矩阵、Node 24 + Python 合同校验也通过；Windows 主机无 Java/JDK 和 Android SDK，原生验收依赖 GitHub Actions。
- 已实现的导入保护：每附件 8 MiB、附件总量 32 MiB、manifest 4 MiB、最多 4096 项；取消/异常及重启孤儿 staging 清理。运行时仍会将 sidecar 全部 hydrate 为 `dataUrl`，没有 lazy asset API、安全 GC、低存储/强杀/真实 SAF 真机证据。Android `sidecar_bundle_import_export` 仍 `partial`，其他四端仍 `planned`。

- Android [run #47](https://github.com/JasperSage/SagerNote/actions/runs/47913437721) 是上一个完整验收基线 [`b0150eb`](https://github.com/JasperSage/SagerNote/commit/b0150ebb0585342bf4dc4bb077a3cdbb9ab3a062)；本轮文件式 bundle staging 已开发，CI 待 main push。
- Android [run #47](https://github.com/JasperSage/SagerNote/actions/runs/47913437721) 全步骤通过：JVM 数据/存储测试、APK、Android 35 Compose E2E、APK 上传与 main 预览发布。发布 [android-preview-v0.1.47.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.47.1)，APK SHA-256 `096246e91549a70d0d7e6667f20637fe6b3b92cbcad223eae03f03b21f526491`。新测试验证私有 SHA 侧车、旧 inline 迁移、重开读取、损坏回退、stage 失败保留原索引和 0 字节兼容。
- Android 侧车读写仍是阶段性能力：每项 8 MiB；bundle 导入现为有界文件式 staging，再在确认后写入 app-private sidecar；运行时仍会全量 hydrate 成 `dataUrl`，也没有附件 GC/lazy load、低存储/进程强杀和真机 provider 证据。矩阵只将 Android `sidecar_bundle_import_export` 保持 `partial`，其他四端继续 `planned`。
- Android run #45 因加入可选目录参数后破坏 `JsonLibraryStore(file) { seed }` 尾随 lambda 而在编译失败；[`c1a8884`](https://github.com/JasperSage/SagerNote/commit/c1a8884e3213a28bd0eb4cd5c7b7e3f2715816da) 调整构造函数形状后，run #46 编译通过但测试暴露示例 fixture 含其他画板附件、以及内部快照需要允许 sidecar 的测试假设。[`b0150eb`](https://github.com/JasperSage/SagerNote/commit/b0150ebb0585342bf4dc4bb077a3cdbb9ab3a062) 修正后 run #47 全绿；两个失败轮均未发布预览。
- repository-quality [run #28](https://github.com/JasperSage/SagerNote/actions/runs/47912831301) 和实现提交上的 [run #29](https://github.com/JasperSage/SagerNote/actions/runs/47913437482) 通过隐私扫描与共享合同检查。本机 Node 24 下共享合同和 Python JSON Schema、Web 包一致性与五端矩阵脚本也通过；本机无 JDK/Android SDK，原生编译以 Actions 为证。
- 之前的 `.sager.bundle` 基线仍由 [run #44](https://github.com/JasperSage/SagerNote/actions/runs/47904383760) 和 [android-preview-v0.1.44.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.44.1) 作为历史证据。
- 旧 Android 应用代码提交为 [`85b43b2`](https://github.com/JasperSage/SagerNote/commit/85b43b2a0b91a389cb9d63e0f8302c9ca22c2160)；覆盖状态和审计 SHA 见 [五端矩阵](coverage.json)。
- Android [run #41](https://github.com/JasperSage/SagerNote/actions/runs/47901768353) 中新增附件哈希测试错误假设 fixture 只有一个附件；按 payload SHA 精确选取的修复在 [`85b43b2`](https://github.com/JasperSage/SagerNote/commit/85b43b2a0b91a389cb9d63e0f8302c9ca22c2160) 合入后，[run #42](https://github.com/JasperSage/SagerNote/actions/runs/47902985220) 的 JVM、Debug APK、Android 35 Compose E2E 全部成功。仅上传 Actions artifact，手动事件下 Release 步骤跳过。
- 同一代码提交的主干 push 自动触发 Android [run #44](https://github.com/JasperSage/SagerNote/actions/runs/47904383760)，单测、APK、Android 35 Compose E2E 和 [android-preview-v0.1.44.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.44.1) 全部通过。
- Windows [run #18](https://github.com/JasperSage/SagerNote/actions/runs/47896614137) 全步骤通过。交接提交 [`db5b711`](https://github.com/JasperSage/SagerNote/commit/db5b71110c01ffb537685ff9eed2a21d80bd14d2) 的 repository-quality [run #24](https://github.com/JasperSage/SagerNote/actions/runs/47906972252) 与 [`e53d48f`](https://github.com/JasperSage/SagerNote/commit/e53d48f7b08470634a12b77a2914d46c4df60d55) 的 [run #25](https://github.com/JasperSage/SagerNote/actions/runs/47907525595) 均通过隐私扫描与共享契约检查。
- iOS [run #6](https://github.com/JasperSage/SagerNote/actions/runs/47896614163) 与 macOS [run #11](https://github.com/JasperSage/SagerNote/actions/runs/47896614164) 因 macOS runner 容量等待超时而未获得 runner、没有构建步骤；不得记为源码构建失败或通过，Apple 两端保持 partial。
- Android [run #37](https://github.com/JasperSage/SagerNote/actions/runs/47883131476) 的 JVM、APK、Android 35 Compose E2E 和预览发布通过，验证确认 Agent 写回后等待弹层关闭的时序修复；Windows [run #17](https://github.com/JasperSage/SagerNote/actions/runs/47883131469) 全步骤通过，仓库隐私/契约 [run #14](https://github.com/JasperSage/SagerNote/actions/runs/47883131450) 通过。
- iOS [run #5](https://github.com/JasperSage/SagerNote/actions/runs/47883131588) 与 macOS [run #10](https://github.com/JasperSage/SagerNote/actions/runs/47883131410) 仍是 queued，job 没有 runner 或步骤，不作为构建结果。`.md` 负路径过滤已进入四个平台 workflow；纯文档提交是否只触发仓库检查仍待实际验证。
- Android 预览缓存改动提交 [`23322ec`](https://github.com/JasperSage/SagerNote/commit/23322ecf9dc180a38b23e3e30272c968de321690) 的 [run #38](https://github.com/JasperSage/SagerNote/actions/runs/47888451986) 因 `MediaPreview.kt` 缺少图片解码所需的 `Base64` import 而编译失败；修复已加入下一次提交，需由新 run 验证。
- Android 修复提交 [`9598163`](https://github.com/JasperSage/SagerNote/commit/9598163e7d9e73d15b83af2422e07fd47df62048) 的 [run #39](https://github.com/JasperSage/SagerNote/actions/runs/47890150891) 全绿：JVM 数据测试、Debug APK、Android 35 Compose E2E 和预览发布均通过，发布 [android-preview-v0.1.39.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.39.1)。实际设备文件提供者和媒体播放仍未验收。
- 纯文档计划修复提交 [`23e4f31`](https://github.com/JasperSage/SagerNote/commit/23e4f317b86219e2662fa3b49a598db81be3ca08) 只触发仓库隐私/契约 [run #16](https://github.com/JasperSage/SagerNote/actions/runs/47889032976)，Android/Windows/macOS/iOS build 均未触发；文档负路径过滤已获得实际验证。
- iOS [run #5](https://github.com/JasperSage/SagerNote/actions/runs/47883131588) 和 macOS [run #10](https://github.com/JasperSage/SagerNote/actions/runs/47883131410) 首次 attempt 以 `cancelled` 结束，job 没有 runner 和执行步骤；重跑 attempt 2 仍在队列且没有步骤。不是源码构建失败，也不算通过。Apple 平台继续 partial。
- Web 编辑器本轮改为清晰的 Markdown 原文面板与实时预览、触控尺寸完整的格式工具；手机窄屏会重排工具栏，补入 Tab 缩进和列表续写。Android/iOS 同步整理编辑面板层级与工具尺寸。
- Android [run #27](https://github.com/JasperSage/SagerNote/actions/runs/47847194746) 通过 JVM 测试、APK 构建及 Android 35 Compose E2E，并发布 [0.1.27 预览 APK](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.27.1)。
- Windows [run #8](https://github.com/JasperSage/SagerNote/actions/runs/47847194613) 通过 Web/MCP E2E、桌面布局、Rust 检查/单测、NSIS 安装包及随包 MCP、SQLite 恢复检查，并发布 [0.1.8 安装包](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.8-r1)。
- 仓库隐私和契约 [run #4](https://github.com/JasperSage/SagerNote/actions/runs/47847194510) 通过。
- iOS [run #3](https://github.com/JasperSage/SagerNote/actions/runs/47847194405) 的最近 attempt 3 在 `macos-15` 上排队约 15 分钟后取消，`runner_name` 为空且没有执行步骤；iOS 工程、单测仍未取得 runner 证据。
- macOS [run #2](https://github.com/JasperSage/SagerNote/actions/runs/47852896906) 也在 `macos-15` 上排队约 15 分钟后取消，`runner_name` 为空且没有执行步骤。macOS build、app/dmg、随包 MCP 与恢复仍未取得 runner 证据。
- 文档提交对应 Android [run #28](https://github.com/JasperSage/SagerNote/actions/runs/47852896727)、Windows [run #9](https://github.com/JasperSage/SagerNote/actions/runs/47852896809) 与隐私/契约 [run #5](https://github.com/JasperSage/SagerNote/actions/runs/47852896670) 均通过。Windows run #9 包含完整安装包、浏览器/MCP、SQLite 恢复和随包 Agent 检查。
- 共享 host 已在 Windows 本机通过 cargo check/test；Windows CI 也通过显式共享 crate 单测。Mac Tauri crate 在 Windows host 的检查不视为 macOS 构建。

### `baae06a` 自定义卡片首片的 CI 反馈

- Android [run #29](https://github.com/JasperSage/SagerNote/actions/runs/47858107629)：Kotlin/JVM 编译与数据单测、APK 构建成功；Android 35 Compose E2E 失败。runner 日志中模拟器先出现 `adb device offline`，约 20 秒后正常启动；Gradle 只留下 HTML 报告，job 日志没有列出具体失败用例，因此本次不判源码断言或模拟器根因。已在后续提交的工作流加上 JUnit 失败摘要输出，并让自定义卡片 E2E 在点击前主动滚入可视区。
- Windows [run #10](https://github.com/JasperSage/SagerNote/actions/runs/47858107902)：Repository/MCP 验证成功，浏览器 E2E 在 `smoke.cjs:71` 立即读取笔记搜索计数时得到 5 而预期 1；本机 Chromium file/http 双传输复跑通过。测试现已改为等待搜索列表更新到预期数量再断言，下一轮必须确认 Windows 全工作流通过。
- Android custom renderer 仍为进行中：`run #29` 的 JVM 单测和 APK 构建证明 Kotlin 编译与静态行为检查通过，但 Compose E2E 尚未过；不得发布成功预览或把 ANDROID-07 标记完成。隐私/共享契约 [run #6](https://github.com/JasperSage/SagerNote/actions/runs/47858107684) 已通过。
- macOS [run #3](https://github.com/JasperSage/SagerNote/actions/runs/47858107892) 当时仍在 `macos-15` 队列。它必须实际分配 runner 并执行 app/dmg/MCP/恢复步骤才可计为验收；若没有步骤仍被取消，维持 partial。

### `41a5a57` 的 CI 诊断

- Android [run #30](https://github.com/JasperSage/SagerNote/actions/runs/47860882824) 的 Kotlin 编译、JVM 数据/存储测试和 APK 构建成功；Compose E2E 只有新增自定义卡片用例失败。JUnit 摘要定位为测试查找不存在的字段标签「迁移附注」：fixture 的扩展 key 实际为 `migration_note`，未知字段渲染按契约保留原 key。断言已修正；不是产品渲染回归。
- Windows [run #11](https://github.com/JasperSage/SagerNote/actions/runs/47860882820) 已通过浏览器/MCP E2E 与桌面布局检查，仍在执行 Tauri 检查/安装包阶段；完成后再记最终状态。
- iOS run #3 attempt 4 与 macOS run #4 当时仍在 `macos-15` 队列，尚未取得 runner 执行证据。
- 复核 Android 自定义媒体值后，显示逻辑改为用媒体卡片引用的 `id` 与 `rev` 找到原件卡标题；文件名仅作为缺少标题时的回退。附件 dataUrl 与字节仍不进入 UI。该调整和修正后的 Compose 断言进入下一次 Android 构建。

### Apple runner 调度调整

- iOS run #3 attempt 4 与 macOS run #4 均在 `macos-15` 上等待 15 分钟后被取消，job 无步骤且 `runner_name` 为空。根据 [GitHub-hosted runners 文档](https://docs.github.com/en/actions/reference/runners/github-hosted-runners)，公开仓库目前可使用 `macos-26` ARM64 标准 runner；iOS/macOS workflow 已切换到该受支持标签，并新增同分支并发组，让更新提交取消旧的排队构建。下一轮要观察 runner 是否开始执行，再按真实编译结果验收；切换标签本身不是通过证据。

### `5b5d674` Android renderer 首片通过

- Android [run #31](https://github.com/JasperSage/SagerNote/actions/runs/47863147359) 的 Kotlin/JVM、APK、Android 35 Compose E2E 均通过，自动生成 [android-preview-v0.1.31.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.31.1)。本轮 Compose 路径验证自定义类型预览、详情字段、未知 key 与值。
- 这只验收了 ANDROID-07 的 schema 显示首片；SAF 权限生命周期、原件媒体读取/播放、大文件存储和自定义字段手动编辑仍是 partial。
- Windows [run #11](https://github.com/JasperSage/SagerNote/actions/runs/47860882820) 已通过 Windows desktop 全步骤，覆盖浏览器/MCP E2E、布局、Tauri、NSIS 安装包、SQLite 恢复与随包 MCP。`5b5d674` 对应的 [run #12](https://github.com/JasperSage/SagerNote/actions/runs/47863147231) 也全步骤通过，发布 [windows-preview-v0.1.12-r1](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.12-r1)，包含 NSIS 安装包及 SHA-256。

### `a7af434` Apple runner 与端到端基线

- 仓库隐私/契约 [run #9](https://github.com/JasperSage/SagerNote/actions/runs/47866346873)、Windows [run #13](https://github.com/JasperSage/SagerNote/actions/runs/47866346552) 与 Android [run #32](https://github.com/JasperSage/SagerNote/actions/runs/47866346509) 全部通过。Android #32 只覆盖此前代码，不包含本轮 SAF 媒体新增功能。
- iOS [run #4](https://github.com/JasperSage/SagerNote/actions/runs/47866346391) 和 macOS [run #6](https://github.com/JasperSage/SagerNote/actions/runs/47866346896) 结束为 cancelled，runner 未启动且无步骤日志；不能判断为源码失败，也不能当作编译通过。两项 job 已发起重跑，目前等待 runner。
- macOS workflow 配置现用 `macos-26` 和同分支并发取消。为触发 macOS 专属路径，本轮同时更新 `apps/macos/README.md`；推送后要确认新 run 是否真正分配 runner 并执行到 `.app`/`.dmg`、MCP 和恢复步骤。runner 标签与配置不是验收结果。

### `8064e3d` SAF 媒体首片与五端当前状态

- Android [run #33](https://github.com/JasperSage/SagerNote/actions/runs/47871731970) 因测试把 `JsonObject.arrayAt` 写成不存在的 `array` 而在 test Kotlin 编译失败。修正提交 [`8064e3d`](https://github.com/JasperSage/SagerNote/commit/8064e3d2ad3a1446cf41c8eee8cc1de0cc25b846) 后，[run #34](https://github.com/JasperSage/SagerNote/actions/runs/47872999237) 的 JVM 数据/存储测试、APK、Android 35 Compose E2E 与预览发布全通过；产物是 [android-preview-v0.1.34.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.34.1)。该证据覆盖单附件 8 MiB 导入边界、数据模型、备份往返和上下文过滤的 JVM 测试，以及现有 Compose 主路径；没有真实文件选择/播放/重启恢复设备验收。
- Android [run #33](https://github.com/JasperSage/SagerNote/actions/runs/47871731970) 同步暴露的错误已修复；隐私与契约 [run #11](https://github.com/JasperSage/SagerNote/actions/runs/47872999317) 通过，coverage matrix 更新到 `8064e3d`。Android 媒体和自定义组件仍为 `partial`，大附件侧车、便携打包、删除回收及真机权限路径尚未完成。
- Windows [run #14](https://github.com/JasperSage/SagerNote/actions/runs/47871731947) 在媒体功能提交 `cd6b491` 上完整通过浏览器/MCP E2E、布局、Tauri、Rust、NSIS、SQLite 关闭重开/恢复及随包 Node/MCP 检查，发布 [windows-preview-v0.1.14-r1](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.14-r1)。这次更新没有改变 Windows 代码。
- 文档交接提交 [`a8375b3`](https://github.com/JasperSage/SagerNote/commit/a8375b3634878b0981486e2ec19c65d60d73d90f) 也触发了 Android [run #35](https://github.com/JasperSage/SagerNote/actions/runs/47875996530) 与 Windows [run #15](https://github.com/JasperSage/SagerNote/actions/runs/47875996455)，二者均全步骤通过并分别发布 [android-preview-v0.1.35.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.35.1) 和 [windows-preview-v0.1.15-r1](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.15-r1)。应用代码未变化；该重复发布暴露了文档路径触发安装包构建的问题。当前工作区已收窄 Android/Windows/macOS push path filter；本次 workflow CI 要验证代码触发仍正常，下一个 docs-only push 要验证只跑 repository-quality。
- workflow/path 改动提交 [`0edf627`](https://github.com/JasperSage/SagerNote/commit/0edf627ba0bed8cbe383296b0b7cc013faf443cf) 的隐私/契约 [run #13](https://github.com/JasperSage/SagerNote/actions/runs/47879759841) 通过。Windows [run #16](https://github.com/JasperSage/SagerNote/actions/runs/47879760045) 全步骤通过并发布 [windows-preview-v0.1.16-r1](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.16-r1)。
- Android [run #36](https://github.com/JasperSage/SagerNote/actions/runs/47879759797) 的 Kotlin/JVM、APK 和首次 Compose E2E 编译成功，但 E2E 的 Agent 写回用例在 `SagerAppTest.kt:168` 等待画板文本时遇到 `performMeasureAndLayout called during measure layout`；失败发生在确认弹层刚关闭后立即触发 BackHandler。对同一 job 仅重跑失败项后通过，发布 [android-preview-v0.1.36.2](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.36.2)，说明是时序敏感风险但还需要消除。
- 当前工作区已在该用例中等待「应用到画板」确认弹层从语义树移除并等 Compose 空闲，再触发返回；同时 Android、Windows、macOS、iOS 的 push/PR filters 均在路径规则末尾加入 `!**/*.md`，避免 app 内 README 触发构建。依据 [GitHub Actions 路径过滤语法](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)：负模式必须位于正模式之后。下一轮 CI 验证修改后的 Android E2E；随后用 docs-only 更新确认只触发 repository-quality。
- iOS [run #4](https://github.com/JasperSage/SagerNote/actions/runs/47866346391) 当前 attempt 仍排队且无 runner 步骤；macOS [run #7](https://github.com/JasperSage/SagerNote/actions/runs/47871731806) 零步骤取消，workflow 更新触发的 [run #9](https://github.com/JasperSage/SagerNote/actions/runs/47879759907) 仍排队。不能把 workflow 配置、排队或取消状态记作 Apple 构建通过。

## 本轮本地验证结果

| 检查 | 状态 |
| --- | --- |
| 隐私扫描、五端证据矩阵 | 通过；当前工作树没有扫描器识别的凭证或私钥，10 项能力均有五端状态和现存证据。 |
| Web 单文件打包与共享契约 | 通过；Node 24 合约检查、Draft 2020-12 JSON Schema 检查均通过。 |
| Web/MCP 浏览器 E2E | Chromium 与 WebKit 均通过 `file://`、HTTP 的 smoke、review 和浏览器/MCP 桥接；覆盖画板/手势、Markdown、目录、Agent 修改、媒体、PDF、恢复、并发冲突、损坏回退与多视图；编辑器覆盖 390px/320px 触控布局。 |
| Windows/macOS 桌面布局 | Chromium 通过；Windows 1000/1366/1920 窗口尺寸、居中弹层、Markdown 双栏和缩进。macOS 800/1024/1440 宽度通过样式回归，不能替代真实 Mac 编译。 |
| Rust 共享 host 与桌面入口 | Windows 本机 cargo fmt/check/test 通过；共享 crate 的路径单测通过。Mac Tauri crate 在 Windows host 完成 cargo check/test，不能视为 MacOS 编译。 |
| SQLite、MCP 与恢复 | 使用随包 Node 24.23.0 通过隔离读/写、SQLite 关闭重开、上一个恢复点、整库备份导入和损坏库保护。 |
| Android JVM/Compose runner | run #61 的 JVM、APK、Android 35 Compose E2E 与预览 Release 通过。真实 SAF、低存储、强杀恢复、屏幕阅读和大屏待验收。 |
| iOS 模拟器构建和 UI 测试 | #42 attempt 2 的模拟器构建和领域/存储单测通过，但预览按钮状态未更新且渲染内容未出现。#43 代码 `eff2f03` 修复布局与键盘切换；attempt 1–9 均在 runner 分配前取消且没有执行步骤。最近 job `147408654444` 于 11:21 UTC 取消。此版本尚无构建/UI 验收证据，平台保持 partial。 |
| macOS app/dmg 与真实权限测试 | run #47972779040 的 Tauri/Rust、App/DMG、随包恢复和共享 MCP 流程通过；preview 0.1.18。真实 Mac 手工体验、签名/公证和 bundle 仍待验收。 |
| Windows 安装包与本机 Agent | run #47972778910 的 Chromium/MCP E2E、Tauri/Rust、安装包、SQLite 恢复和随包 MCP 通过；preview 0.1.25。原生 DPI/多尺寸人工验收及 bundle 仍待完成。 |

## 下一步

1. 等待 Apple runner 可用后重跑 iOS run #43；实际启动后核验构建、Markdown 编辑/预览、保存回读和 Agent 圈选。闭环通过后再实现 iOS `.sager.bundle`、原生媒体和真实 API/Agent 请求；零步骤取消不算验收。
2. Android 补真机 SAF、低存储/强杀恢复、读屏与大屏；macOS 补真实设备手工验收、签名/公证和资料包导入；Windows 补原生 DPI/多尺寸体验与资料包导入。
3. 每次跨端修改先映射到覆盖矩阵中的功能 ID，再分别跑目标平台构建/E2E。docs-only 提交仍跑 repository-quality；没有真实 runner 步骤的 Apple job 不能作为构建证据。
4. 同步更新矩阵、本页、对应移动任务、数据设计和接手摘要，记录 SHA、CI 链接、隐私扫描结果与未完成边界。

所有分享资料只使用 examples/ 中的虚构内容。iOS 数据库、API Key、用户导出的 .sager.json、Android 签名材料、Apple 证书和本机路径不得提交。敏感数据扫描只报告路径和规则，不输出秘密。


## 2026-12-08 · Android `.sager.bundle` partial integration (CI pending)

- Android can now export and import the shared ZIP contract through SAF. Import validates the manifest, exact member set, safe paths, IDs, asset references, byte lengths and SHA-256 before presenting the existing restore confirmation. Confirmed restore reuses the local atomic JSON snapshot and its three recovery copies.
- This is bounded compatibility support, not persistent sidecar storage: Android caps one asset at 8 MiB and payloads at 32 MiB, buffers import payloads, and hydrates them into legacy inline Base64 after verification. No Android per-file sidecar store or large-file streaming/recovery staging exists yet; ANDROID-07 stays partial.
- `coverage.json` marks only Android as partial for `sidecar_bundle_import_export`; Web, iOS, macOS and Windows remain planned. This change touches Android code and repository documentation, so Android and repository-quality workflows are expected; path filters do not trigger Windows/iOS/macOS builds. Apple queue-without-runner history is not evidence of a build.
- Local privacy scan, 9×5 coverage, standalone Web pack, Node 24 shared behavior checks, Python Draft 2020-12/ZIP validation, JSON parse and `git diff --check` pass. This host has no JDK/Android SDK or Xcode, so Android native tests/build are not local evidence. GitHub checks are pending; keep status partial until Android JVM tests, APK and Compose E2E pass. Do not mark Apple jobs complete without runner steps.

## 2026-12-08 · Web `.sager.bundle` 跨设备导入导出（Web partial）

- 功能提交 [`9169fb6`](https://github.com/JasperSage/SagerNote/commit/9169fb673a1a5d2037e8e72ad42055ecc6df81b0) 增加 `apps/web/bundle.js`，基于共享 `sagernote.bundle` v1 ZIP 清单把现有内联媒体封装为 SHA-256 侧车成员；资料库「备份与恢复」提供完整资料包和 JSON 两种导出，bundle 导入会先校验、再显示恢复预览，确认后恢复为新文件夹。
- ZIP 导入拒绝路径穿越、重复/未声明成员、ZIP64、加密、符号链接、不支持的压缩方法、CRC/SHA 不符和超限附件。限制为单附件 8 MiB、去重后附件总量 32 MiB、4096 附件、清单 4 MiB、压缩包 38 MiB。fflate `0.8.3` 和 MIT 许可固定在 `apps/web/vendor/`，由 `apps/web/pack.py` 嵌入可离线打开的独立 HTML。
- 这是跨设备搬运，不等于 Web 本地侧车存储：浏览器 IndexedDB 仍保存内联 Base64；本轮没有 lazy read、文件系统目录访问、分块恢复或云同步。因此 `sidecar_bundle_import_export.web` 只标 `partial`。
- 本机 Node 24 验证 Android fixture 可导入并能完成附件导出/再导入；Chromium file:// 与 localhost 全量 `apps/web/smoke.cjs` 通过，覆盖 ZIP 去重、损坏附件拒绝、路径穿越拒绝、新副本恢复与刷新保存。Repository-quality [run #51](https://github.com/JasperSage/SagerNote/actions/runs/47948344255) 通过。Windows [run #22](https://github.com/JasperSage/SagerNote/actions/runs/47948344246) 全工作流通过：浏览器/MCP E2E、共享契约、存储检查、桌面布局、Tauri、Rust 单测、NSIS 安装包、重启恢复和随包 MCP；发布 [windows-preview-v0.1.22-r1](https://github.com/JasperSage/SagerNote/releases/tag/windows-preview-v0.1.22-r1)，安装包 SHA-256 `41a7c6ca5f0d9d5213307f1d3ecf66f92feff1c2b67376e25398cc2166bade26`。
- CI 反馈修正了旧 JSON 导出按钮名、资料库含多类附件时的去重断言、异步摘要校验后的等待，以及整库恢复后数量的期望。最终测试提交 [`35f1ace`](https://github.com/JasperSage/SagerNote/commit/35f1ace15b45ac7577e9363848452deb67028b68)。
- Android `.sager.bundle` 仍是有限缓冲导入并转回内联，Android 整体仍 partial；iOS/macOS/Windows 的侧车导入导出仍 planned。Repository-quality [run #52](https://github.com/JasperSage/SagerNote/actions/runs/47950348616) 通过 docs-only 的隐私和矩阵检查。下一步按同一 Schema 推进 Android 持久侧车、iOS 文件式导入、macOS/Windows 共用 host 接入；macOS [run #15](https://github.com/JasperSage/SagerNote/actions/runs/47948344196) 在 runner 启动前取消、无执行步骤，不视为构建证据。

## 2026-12-08 · Android 资料包 SAF 界面闭环（CI #65 通过）

- 提交 [0ca53a2](https://github.com/JasperSage/SagerNote/commit/0ca53a264581f2a89ba68c469c26ec00d7eb6530) 新增两个 Compose E2E：通过系统保存选择器导出 ZIP 并核对共享 manifest/SHA 附件成员；通过系统打开选择器导入 ZIP，验证确认前旧资料库保留、确认后切换到备份库。
- 调试闭环保留了真实失败原因：run #62/#63 暴露 picker IntentFilter 缺少 OPENABLE 类别和 MIME 匹配；run #64 的导入路径通过，导出成功提示在测试 dispatcher 上触发 Toast 线程异常。[7e12e2a](https://github.com/JasperSage/SagerNote/commit/7e12e2a4e6f166464a8f51ca84baa5aed9680247) 将成功提示明确派发到 Android Main dispatcher。
- Android [run #65](https://github.com/JasperSage/SagerNote/actions/runs/48054945258) 的 JVM 单测、APK、Android 35 Compose E2E、artifact 和主干 preview release 全通过；预览包 [android-preview-v0.1.65.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.65.1)。Repository Quality [run #139](https://github.com/JasperSage/SagerNote/actions/runs/48054945255) 的敏感数据扫描、平台矩阵和共享 Schema 检查通过。
- 新 E2E 验证的是模拟器里的系统 picker 调用/结果与应用数据闭环；它不替代真机 SAF provider、撤销 URI、低存储、进程强杀、真实文件管理器与媒体播放验收。ANDROID-07 和 sidecar_bundle_import_export.android 仍为 partial。接续继续设备故障恢复验收，再做 Android-08 投影，并以 iOS 真实 runner 状态推进后续端。

## 2026-12-08 · Android 附件包取消保护 E2E（CI #66 通过）

- Compose 流程现在先导入附件包并取消恢复确认，断言原画板仍可见且备份内容未写入；随后再次选择同一附件包并确认，断言切换到备份中的画板。与 #65 的保存/打开选择器和 ZIP 成员检查合并，覆盖导出、预览前保护、取消和确认恢复。
- Android [run #66](https://github.com/JasperSage/SagerNote/actions/runs/48057738905) 的 Kotlin/JVM、APK、Android 35 Compose E2E 和 main preview 全通过，发布 [android-preview-v0.1.66.1](https://github.com/JasperSage/SagerNote/releases/tag/android-preview-v0.1.66.1)。Repository Quality [run #145](https://github.com/JasperSage/SagerNote/actions/runs/48057738826) 的隐私扫描与矩阵/共享合同通过。
- 模拟器测试不覆盖真机 SAF provider、URI 撤销、低存储、进程强杀和实际媒体播放；Android bundle 覆盖仍为 partial。下一步仍是设备故障恢复，再推进 Android-08 投影和 iOS runner 验收。

## 2026-12-08 · iOS .sager.bundle 跨端导入导出（CI 待验收）

- 对应跨端附件包实现提交 [0d3f7bf](https://github.com/JasperSage/SagerNote/commit/0d3f7bff1ade7834a99c5fef0a865313042931ca)，隐私和共享 Schema 检查 [Repository Quality #162](https://github.com/JasperSage/SagerNote/actions/runs/48068588121) 通过；iOS simulator [run #44](https://github.com/JasperSage/SagerNote/actions/runs/48068588065) 仍 queued、0 steps，尚无本轮编译或测试证据。
- iOS 新增 ZIP bundle codec，导出与 Web/Android 相同的 `sagernote.bundle` v1 清单和 `assets/<sha256>` 内容寻址附件；导入限制 38 MiB 完整归档、4 MiB 清单、8 MiB 单附件、32 MiB 附件总量和 4096 项，并检查路径、成员映射、ZIP CRC 与 SHA-256。
- 系统文件入口接受 `.json` 和 `.sager.bundle`；默认提供完整 bundle，同时保留 JSON 兼容备份。导入成功后显示现有确认恢复弹层，取消不写库；确认仍走本机加密快照/恢复点路径。
- 新增 XCTest 覆盖共享附件去重、bundle 往返、Web/Android 样例读取、路径穿越与附件篡改。当前环境没有 Xcode；iOS simulator workflow 结果出来前，`sidecar_bundle_import_export.ios` 仅标 partial，不能宣称平台通过。真实 iPhone 文件提供方和低存储恢复仍需手工验收。

## 2026-12-08 · iOS ZIP CRC 校验与最新 runner 状态

- iOS bundle 解压现在显式比较 ZIPFoundation 返回的 CRC32 与 central directory；XCTest 分别验证原始 ZIP 字节损坏时 CRC 被拒绝，以及重新打包但 SHA-256 与 manifest 不符时附件被拒绝。实现提交 [82e9cfa](https://github.com/JasperSage/SagerNote/commit/82e9cfa74b1d6b0851154c08bc3e248e1a15f451)。
- 隐私扫描与共享 Schema 检查 [Repository Quality #163](https://github.com/JasperSage/SagerNote/actions/runs/48070170157) 和 docs-only 检查 [#164](https://github.com/JasperSage/SagerNote/actions/runs/48070609669) 均通过。iOS simulator [run #45](https://github.com/JasperSage/SagerNote/actions/runs/48070170128) 仍 queued、0 steps，当前平台覆盖保持 partial。iOS 构建、单测和 UI 测试尚未由本轮 runner 验收。
