import { copyFile, mkdir, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const resourceDir = path.join(appDir, "src-tauri", "resources", "runtime");
const version = Number(process.versions.node.split(".")[0]);
if (version !== 24) {
  throw new Error(`Release builds use Node 24; this process is Node ${process.versions.node}.`);
}

const license = path.join(path.dirname(process.execPath), "LICENSE");
try { await access(license); }
catch { throw new Error(`Node license is missing beside ${process.execPath}.`); }

await mkdir(resourceDir, { recursive: true });
await copyFile(process.execPath, path.join(resourceDir, "node.exe"));
await copyFile(license, path.join(resourceDir, "NODE-LICENSE.txt"));
console.log(`Bundled Node ${process.versions.node} and its license.`);
