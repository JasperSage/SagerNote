import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { TextDecoder } from "node:util";

const textExtensions = new Set([
  ".bat", ".c", ".cc", ".conf", ".cpp", ".cjs", ".css", ".gradle",
  ".h", ".hpp", ".html", ".ini", ".java", ".js", ".json", ".jsonc",
  ".kt", ".kts", ".lock", ".md", ".mdx", ".mjs", ".mm", ".m", ".plist",
  ".properties", ".ps1", ".py", ".rs", ".scss", ".sh", ".sql", ".swift",
  ".toml", ".ts", ".tsx", ".txt", ".xml", ".yaml", ".yml"
]);
const tracked = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0")
  .filter(Boolean);
const decoder = new TextDecoder("utf-8", { fatal: true });
const failures = [];
let checked = 0;

for (const file of tracked) {
  const extension = path.extname(file).toLowerCase();
  if (!textExtensions.has(extension)) continue;
  const bytes = readFileSync(file);
  try {
    const text = decoder.decode(bytes);
    if (text.includes("\0")) throw new Error("contains a NUL byte");
    checked += 1;
  } catch (error) {
    failures.push(`${file}: ${error.message}`);
  }
}

if (failures.length > 0) {
  console.error("Invalid UTF-8 text files:");
  for (const failure of failures) console.error(` - ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Verified UTF-8 encoding for ${checked} tracked source/configuration files.`);
}
