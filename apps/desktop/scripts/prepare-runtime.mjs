import { access, chmod, copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const platform = process.argv[2];
if (!["windows", "macos"].includes(platform)) throw new Error("Choose the windows or macos desktop target.");

const appDir = path.join(repoDir, "apps", platform);
const resourceDir = path.join(appDir, "src-tauri", "resources", "runtime");
const version = Number(process.versions.node.split(".")[0]);
if (version !== 24) throw new Error(`Release builds use Node 24; this process is Node ${process.versions.node}.`);

const sourceDir = path.dirname(process.execPath);
const licenseCandidates = [path.join(sourceDir, "LICENSE"), path.resolve(sourceDir, "..", "LICENSE")];
let license;
for (const candidate of licenseCandidates) {
  try { await access(candidate); license = candidate; break; } catch { /* try the next Node distribution layout */ }
}
if (!license) throw new Error(`Node license is missing beside ${process.execPath}.`);

const binaryName = platform === "windows" ? "node.exe" : "node";
const target = path.join(resourceDir, binaryName);
await mkdir(resourceDir, { recursive: true });
await copyFile(process.execPath, target);
await copyFile(license, path.join(resourceDir, "NODE-LICENSE.txt"));
if (platform === "macos") await chmod(target, 0o755);
console.log(`Bundled Node ${process.versions.node} for ${platform} and included its license.`);
