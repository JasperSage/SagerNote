import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createInterface } from "node:readline";
import { access, mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const resources = path.resolve(process.argv[2] || "");
if (!process.argv[2]) throw new Error("Pass the packaged resources directory.");
const node = path.join(resources, "runtime", process.platform === "win32" ? "node.exe" : "node");
const license = path.join(resources, "runtime", "NODE-LICENSE.txt");
const bridge = path.join(resources, "prototype", "bridge", "bridge.cjs");
const canvas = path.join(resources, "packages", "canvas", "commands.js");
const page = path.join(resources, "prototype", "iphone", "index.html");

for (const file of [node, license, bridge, canvas, page]) await access(file);
const runtime = spawnSync(node, ["--version"], { encoding: "utf8" });
if (runtime.status !== 0) throw new Error("The packaged Node runtime cannot start.");
assert.match(runtime.stdout.trim(), /^v24\./, "The app bundle must contain Node 24.");

const tempRoot = await mkdtemp(path.join(os.tmpdir(), "sagernote-desktop-mcp-"));
const child = spawn(node, [bridge, "mcp", "--db", path.join(tempRoot, "canvas.sqlite"), "--board", "A", "--permission", "edit", "--client", "desktop-bundle-check"], {
  cwd: resources,
  stdio: ["pipe", "pipe", "pipe"],
});
const pending = new Map();
const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
let requestId = 0;
let stderr = "";
child.stderr.setEncoding("utf8");
child.stderr.on("data", (chunk) => { stderr = (stderr + chunk).slice(-4000); });
lines.on("line", (line) => {
  const message = JSON.parse(line);
  if (message.id === undefined) return;
  const resolve = pending.get(message.id);
  if (!resolve) return;
  pending.delete(message.id);
  resolve(message);
});

function rpc(method, params = {}) {
  const id = ++requestId;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`Packaged MCP timed out: ${method}. ${stderr}`));
    }, 10000);
    pending.set(id, (message) => {
      clearTimeout(timer);
      resolve(message);
    });
    child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`);
  });
}

async function call(name, args) {
  const response = await rpc("tools/call", { name, arguments: args });
  if (response.error) throw new Error(response.error.message);
  if (response.result?.isError) throw new Error(response.result.content?.[0]?.text || "Packaged MCP tool failed.");
  return response.result?.structuredContent;
}

try {
  const initialized = await rpc("initialize", {
    protocolVersion: "2025-11-25",
    capabilities: {},
    clientInfo: { name: "sagernote-desktop-bundle-check", version: "1.0.0" },
  });
  assert.equal(initialized.result?.protocolVersion, "2025-11-25");
  child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })}\n`);
  const listed = await rpc("tools/list");
  const names = listed.result?.tools?.map((tool) => tool.name) || [];
  assert.ok(names.includes("sager_read") && names.includes("sager_write"), "The edit grant must expose read and write tools.");
  const before = await call("sager_read", { board_id: "A", command: "outline 8" });
  assert.ok(Array.isArray(before?.cards) && before.cards.length > 0, "The packaged MCP must read the isolated library.");
  const created = await call("sager_write", {
    board_id: "A",
    command: 'add {"kind":"note","title":"Packaged MCP check","text":"The bundled Node writes to the local canvas."}',
    request_id: "desktop-bundle-add",
  });
  assert.ok(created?.id, "The packaged MCP should create a card.");
  await call("sager_write", {
    board_id: "A",
    command: `edit ${created.id}@1 {"text":"The bundled Node edited the local canvas."}`,
    request_id: "desktop-bundle-edit",
  });
  const opened = await call("sager_read", { board_id: "A", command: `open ${created.id}@2` });
  assert.equal(opened.text, "The bundled Node edited the local canvas.");
  child.stdin.end();
  const result = await new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("close", (code, signal) => resolve({ code, signal }));
  });
  assert.equal(result.code, 0, `Packaged MCP exited unexpectedly (${result.signal || result.code}).`);
  console.log(`PASS packaged MCP: ${runtime.stdout.trim()}, scoped local read, add/edit and readback.`);
} finally {
  if (child.exitCode === null && child.signalCode === null) child.kill();
  lines.close();
  const tempBase = path.resolve(os.tmpdir());
  const target = path.resolve(tempRoot);
  if (!target.startsWith(`${tempBase}${path.sep}`)) throw new Error("Refusing to remove an MCP test directory outside the system temp directory.");
  await rm(target, { recursive: true, force: true });
}
