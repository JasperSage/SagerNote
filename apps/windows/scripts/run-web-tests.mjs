import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoDir = path.resolve(appDir, "..", "..");
const env = {
  ...process.env,
  PLAYWRIGHT_MODULE: path.join(appDir, "node_modules", "playwright"),
  SAGER_ENGINE: process.env.SAGER_ENGINE || "Chromium",
};
const suites = [
  ["apps/web/smoke.cjs"],
  ["apps/web/review-smoke.cjs"],
  ["prototype/bridge/verify.cjs", "--browser"],
];

for (const suite of suites) {
  const file = path.join(repoDir, ...suite[0].split("/"));
  console.log(`\nRunning ${path.relative(repoDir, file)} ${suite.slice(1).join(" ")}`);
  const result = spawnSync(process.execPath, [file, ...suite.slice(1)], {
    cwd: repoDir,
    env,
    stdio: "inherit",
    windowsHide: true,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
