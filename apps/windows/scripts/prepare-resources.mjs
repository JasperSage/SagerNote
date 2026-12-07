import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const sharedScript = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "desktop", "scripts", "prepare-resources.mjs");
const result = spawnSync(process.execPath, [sharedScript, "windows"], { stdio: "inherit", windowsHide: true });
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);
