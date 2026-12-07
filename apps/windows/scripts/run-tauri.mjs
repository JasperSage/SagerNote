import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoDir = path.resolve(appDir, "..", "..");
const mode = process.argv[2];
if (!["dev", "build"].includes(mode)) throw new Error("Use dev or build.");

function run(command, args, env = process.env) {
  const result = spawnSync(command, args, { cwd: appDir, env, stdio: "inherit", windowsHide: true });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run(process.env.PYTHON || "python", [path.join(repoDir, "apps", "web", "pack.py")]);
run(process.execPath, [path.join(appDir, "scripts", "prepare-resources.mjs")]);
if (mode === "build") run(process.execPath, [path.join(appDir, "scripts", "prepare-runtime.mjs")]);

const cli = path.join(appDir, "node_modules", "@tauri-apps", "cli", "tauri.js");
const env = { ...process.env };
if (mode === "dev") {
  env.SAGERNOTE_RESOURCE_ROOT = repoDir;
  env.SAGER_NODE_BINARY = process.execPath;
  env.SAGERNOTE_DB_PATH = path.join(appDir, ".cache", "development.sqlite");
  env.SAGERNOTE_LOG_PATH = path.join(appDir, ".cache", "windows-app.log");
}
const args = [cli, mode];
if (mode === "build" && env.SAGER_BUILD_VERSION) {
  args.push("--config", JSON.stringify({ version: env.SAGER_BUILD_VERSION }));
}
run(process.execPath, args, env);
