# MCP 附件分页基准

在仓库根目录运行：

```sh
node bench/asset-pages.cjs
```

Windows 上可将临时数据库放在仓库内的忽略目录，便于隔离临时产物：

```powershell
$env:SAGER_BENCH_TMP = Join-Path $PWD '.cache\asset-pages'
node bench/asset-pages.cjs
```

脚本只生成确定性的 8 MiB 虚构附件，不读取用户资料。它直接调用生产 `Store.read`，覆盖启动完整性校验、342 页顺序读取、30 次冷进程、30 次热读取、2/8 个并发进程、交错的无原件权限请求和首屏后停止取页。所有侧车读取都通过 `readFileSync`、`readSync` 计数；输出 SHA-256、字节数、首字节、总耗时、吞吐和进程 RSS。真实 MCP stdio 读写由 `node prototype/bridge/verify.cjs` 另外验证。

缓存只保留最多 8 个经哈希验证的只读文件句柄，不缓存附件字节；2 分钟无访问后关闭。设置 `SAGER_ASSET_CACHE=0` 可切回每页完整哈希校验，供排障和回退。当前单页读取是同步操作，客户端可在任一页后停止请求；进程不能中断已经开始的 24 KiB 同步读取。

CI 将 Node 24 的完整 JSON 报告作为独立 artifact 上传。不要用不同 Node/硬件下的墙钟时间计算改进倍数；读量对比必须同时计入启动校验、缓存预填和每页读取。
