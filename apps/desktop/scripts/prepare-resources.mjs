import { cp, copyFile, mkdir, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const platform = process.argv[2];
if (!["windows", "macos"].includes(platform)) throw new Error("Choose the windows or macos desktop target.");

const appDir = path.join(repoDir, "apps", platform);
const resourceDir = path.join(appDir, "src-tauri", "resources");

async function copyFileTo(source, destination) {
  await mkdir(path.dirname(destination), { recursive: true });
  await copyFile(source, destination);
}

async function exists(file) {
  try { await access(file); return true; } catch { return false; }
}

const standalone = path.join(repoDir, "prototype", "iphone", "index.html");
if (!(await exists(standalone))) throw new Error("Web bundle is missing. Run apps/web/pack.py first.");

await copyFileTo(path.join(repoDir, "prototype", "bridge", "bridge.cjs"), path.join(resourceDir, "prototype", "bridge", "bridge.cjs"));
await copyFileTo(path.join(repoDir, "prototype", "bridge", "store.cjs"), path.join(resourceDir, "prototype", "bridge", "store.cjs"));
await copyFileTo(standalone, path.join(resourceDir, "prototype", "iphone", "index.html"));
await cp(path.join(repoDir, "packages", "canvas"), path.join(resourceDir, "packages", "canvas"), { recursive: true, force: true });
await copyFileTo(path.join(appDir, "desktop.css"), path.join(resourceDir, "apps", platform, "desktop.css"));

console.log(`Prepared ${platform} desktop resources in ${resourceDir}`);
