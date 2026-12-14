import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createInterface } from "node:readline";
import { access, mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const resources = path.resolve(process.argv[2] || path.join(appDir, "src-tauri", "resources"));
const node = path.join(resources, "runtime", "node.exe");
const license = path.join(resources, "runtime", "NODE-LICENSE.txt");
const bridge = path.join(resources, "prototype", "bridge", "bridge.cjs");
const canvas = path.join(resources, "packages", "canvas", "commands.js");
const page = path.join(resources, "prototype", "iphone", "index.html");
const children = new Set();

for (const file of [node, license, bridge, canvas, page]) await access(file);
const runtimeVersion = spawnSync(node, ["--version"], { encoding: "utf8", windowsHide: true });
if (runtimeVersion.status !== 0) throw new Error("The bundled Node runtime cannot start.");
assert.match(runtimeVersion.stdout.trim(), /^v24\./, "Release resources must contain Node 24.");

const tempRoot = await mkdtemp(path.join(os.tmpdir(), "sagernote-bundle-mcp-"));
const db = path.join(tempRoot, "canvas.sqlite");

async function connect(permission) {
  const child = spawn(node, [bridge, "mcp", "--db", db, "--board", "A", "--permission", permission, "--client", "windows-bundle-check"], {
    stdio: ["pipe", "pipe", "inherit"],
    windowsHide: true,
  });
  let resolveClose;
  const closed = new Promise((resolve) => { resolveClose = resolve; });
  child.once("close", (code, signal) => resolveClose({ code, signal }));
  children.set(child, closed);
  const pending = new Map();
  const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
  let requestId = 0;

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
        reject(new Error(`Bundled MCP timed out: ${method}`));
      }, 7000);
      pending.set(id, (message) => {
        clearTimeout(timer);
        resolve(message);
      });
      child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`);
    });
  }

  async function close() {
    if (child.exitCode !== null || child.signalCode !== null) return;
    child.stdin.end();
    const result = await closed;
    lines.close();
    children.delete(child);
    assert.equal(result.code, 0, `Bundled MCP exited unexpectedly (${result.signal || result.code}).`);
  }

  try {
    const hello = await rpc("initialize", {
      protocolVersion: "2025-11-25",
      capabilities: {},
      clientInfo: { name: "sagernote-windows-bundle-check", version: "1.0.0" },
    });
    assert.equal(hello.result?.protocolVersion, "2025-11-25");
    child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })}\n`);
    const listed = await rpc("tools/list");
    assert.ok(Array.isArray(listed.result?.tools), "The bundled MCP server must list its tools.");
    return { child, names: listed.result.tools.map((tool) => tool.name), rpc, close };
  } catch (error) {
    if (child.exitCode === null && child.signalCode === null) child.kill();
    await closed;
    lines.close();
    children.delete(child);
    throw error;
  }
}

async function call(session, name, args) {
  const response = await session.rpc("tools/call", { name, arguments: args });
  if (response.error) throw new Error(response.error.message);
  if (response.result?.isError) throw new Error(response.result.content?.[0]?.text || "Bundled MCP tool call failed.");
  return response.result?.structuredContent;
}

try {
  const reader = await connect("read");
  assert.ok(reader.names.includes("sager_read"), "The read-only canvas tool must be available.");
  assert.ok(!reader.names.includes("sager_write"), "A read-only grant must not expose writes.");
  assert.ok(!reader.names.includes("sager_arrange"), "A read-only grant must not expose arrangement.");
  const outline = await call(reader, "sager_read", { board_id: "A", command: "outline 8" });
  assert.ok(Array.isArray(outline?.cards) && outline.cards.length > 0, "Bundled MCP must read its isolated local canvas.");
  await reader.close();

  const editor = await connect("edit");
  assert.ok(editor.names.includes("sager_write"), "An edit grant must expose direct writes.");
  const created = await call(editor, "sager_write", {
    board_id: "A",
    command: 'add {"kind":"note","title":"Packaged MCP check","text":"Bundled Node writes to the local canvas."}',
    request_id: "bundled-node-add",
  });
  assert.ok(created?.id, "The edit grant should create a card.");
  await call(editor, "sager_write", {
    board_id: "A",
    command: `edit ${created.id}@1 {"text":"Bundled Node edited the local canvas."}`,
    request_id: "bundled-node-edit",
  });
  const opened = await call(editor, "sager_read", { board_id: "A", command: `open ${created.id}@2` });
  assert.equal(opened.text, "Bundled Node edited the local canvas.");
  await editor.close();

  console.log(`PASS bundled MCP: Node ${runtimeVersion.stdout.trim()}, scoped read, direct add/edit and same-library readback`);
} finally {
  const remainingChildren = [...children.entries()];
  for (const [child] of remainingChildren) {
    if (child.exitCode === null && child.signalCode === null) child.kill();
  }
  await Promise.all(remainingChildren.map(([, closed]) => closed));
  const resolvedTempRoot = path.resolve(os.tmpdir());
  const resolvedTarget = path.resolve(tempRoot);
  if (!resolvedTarget.startsWith(`${resolvedTempRoot}${path.sep}`)) {
    throw new Error("Refusing to remove an MCP check directory outside the system temp directory.");
  }
  await rm(resolvedTarget, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 });
}
