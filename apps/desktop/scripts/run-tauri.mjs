import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoDir = path.resolve(scriptDir, "..", "..", "..");
const platform = process.argv[2];
const mode = process.argv[3];
if (!["windows", "macos"].includes(platform) || !["dev", "build"].includes(mode)) {
  throw new Error("Use: run-tauri.mjs <windows|macos> <dev|build>.");
}

const appDir = path.join(repoDir, "apps", platform);
const cli = path.join(appDir, "node_modules", "@tauri-apps", "cli", "tauri.js");
const python = process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");

function run(command, args, env = process.env) {
  const result = spawnSync(command, args, { cwd: appDir, env, stdio: "inherit", windowsHide: true });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run(python, [path.join(repoDir, "apps", "web", "pack.py")]);
run(process.execPath, [path.join(scriptDir, "prepare-resources.mjs"), platform]);
if (platform === "macos") {
  run(process.execPath, [cli, "icon", path.join(repoDir, "apps", "windows", "assets", "sagernote.svg"), "--output", path.join(appDir, "src-tauri", "icons")]);
}
if (mode === "build") {
  run(process.execPath, [path.join(scriptDir, "prepare-runtime.mjs"), platform]);
}

const env = { ...process.env };
if (mode === "dev") {
  env.SAGERNOTE_RESOURCE_ROOT = repoDir;
  env.SAGER_NODE_BINARY = process.execPath;
  env.SAGERNOTE_DB_PATH = path.join(appDir, ".cache", "development.sqlite");
  env.SAGERNOTE_LOG_PATH = path.join(appDir, ".cache", `${platform}-app.log`);
}
const args = [cli, mode];
if (mode === "build" && env.SAGER_BUILD_VERSION) args.push("--config", JSON.stringify({ version: env.SAGER_BUILD_VERSION }));
run(process.execPath, args, env);
