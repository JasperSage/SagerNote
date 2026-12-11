# T06：MCP 附件分页读取

## 结果

`Store.asset` 以前每请求一页都读取并哈希整份侧车。8 MiB 附件分成 342 页，旧基线一次完整读取共碰读 2,868,903,936 字节（2,736 MiB），单样本 6.637 秒。新实现对打开的附件做一次 SHA-256 校验，保留有时限和数量上限的只读文件句柄；每页仍检查资料授权、原件权限和卡片 rev，且只读取当前 24 KiB 区间。

Windows 本机 Node 22.22.1 复测：30 次冷进程各读 16 MiB（8 MiB 启动完整性校验 + 8 MiB 原件分页），30 次热分页各读 8 MiB。冷分页耗时中位数 147.35 ms、p95 157.03 ms；进程启动至完整读取中位数 177.47 ms、p95 186.28 ms；首字节中位数 31.70 ms、p95 37.30 ms。热分页中位数 126.98 ms、p95 156.69 ms；首字节中位数 0.25 ms、p95 0.37 ms。相对旧基线，单次完整读取量从 2,736 MiB 降到 16 MiB，恰为 171 倍；热读取量为 342 倍。时间倍率不跨 Node 版本宣称。

2 个和 8 个并发进程都各自完成 342 页、每次读取量 16 MiB、哈希一致；并发墙钟分别为 412.15 ms 和 974.28 ms。每个 worker 交错发送 171 个无原件权限请求，实际附件读取均为 0。停止在第一页后只读 24 KiB，余下 341 页没有请求。报告记录 Node 进程 RSS；热样本进程峰值约 88.6 MB。缓存本身最多 8 个文件句柄、不保存附件字节；校验时复用 64 KiB 临时缓冲，分页响应最大 24 KiB。

原始 30 次样本与并发数据在 [benchmark JSON](t06-asset-pages-windows-node22.json)。测试脚本为 [asset-pages.cjs](../../bench/asset-pages.cjs)，运行方式见 [bench README](../../bench/README.md)。本机的临时数据库与原始日志不纳入仓库；公开样本只含虚构附件和匿名性能计数。

## 安全与边界

- 首次打开以普通文件校验路径、文件句柄和 SHA-256；分页前后核对打开文件身份，检测替换、截断和内容修改。校验失败拒绝返回该页。
- 缓存最多 8 个文件句柄，2 分钟空闲过期，商店关闭和附件回收时释放句柄。`SAGER_ASSET_CACHE=0` 可切回逐页重新校验。
- `prototype/bridge/verify.cjs` 覆盖哈希、缓存上限与过期、句柄关闭、文件路径替换或平台回退、数据损坏、旧 rev、逐页权限、重启恢复和取消后不再请求下一页。
- 当前页是同步的 24 KiB 文件读取，不能被进程内信号中途打断；取消发生在页与页之间。附件格式和 MCP 分页协议不变。

## CI 复测结果

Windows [run #121](https://github.com/JasperSage/SagerNote/actions/runs/48705860978) 与 macOS [run #115](https://github.com/JasperSage/SagerNote/actions/runs/48705861001) 在 Node 24.23.0 上，完成 30 次冷进程、30 次热分页、2/8 并发验收，并通过分页哈希、越权拒绝与共享存储检查；对应 Windows [run #122](https://github.com/JasperSage/SagerNote/actions/runs/48707756835) 和 macOS [run #116](https://github.com/JasperSage/SagerNote/actions/runs/48707757073) 再次通过。CI 原始 JSON artifacts 已保存在本机 D 盘 `D:\code\_sagernote_ci_artifacts\t06`，基准输入是同一份 8 MiB 虚构附件。

运行期间每个冷新进程的合计读取上限为 16 MiB（初始化完整性校验 8 MiB + 请求页 8 MiB）；热分页读取 8 MiB。对照旧版 2,736 MiB/完整分页，读取量分别减少 171× 与 342×。这是该固定附件用例的读取量结果，不外推为 UI 延迟或整体体验的倍率。T06 的性能工单可标 `verified`；整体 MCP 和真实设备覆盖仍按五端矩阵记录，不随此基准一并升级。
