import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { DatabaseSync } from "node:sqlite";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const resources = path.resolve(process.argv[2] || path.join(appDir, "src-tauri", "resources"));
const node = path.join(resources, "runtime", process.platform === "win32" ? "node.exe" : "node");
const bridge = path.join(resources, "prototype", "bridge", "bridge.cjs");
const require = createRequire(import.meta.url);
const L = require(path.join(resources, "packages", "canvas", "library.js"));
const M = require(path.join(resources, "packages", "canvas", "model.js"));
const tempBase = path.resolve(process.env.SAGER_DESKTOP_STORAGE_TMP || process.env.SAGER_WINDOWS_STORAGE_TMP || os.tmpdir());
await mkdir(tempBase, { recursive: true });
const tempRoot = await mkdtemp(path.join(tempBase, "sagernote-desktop-storage-"));
const children = new Set();

function spawnBridge(db, importFile) {
  const args = [bridge, "serve", "--db", db, "--port", "0"];
  if (importFile) args.push("--import", importFile);
  const child = spawn(node, args, { cwd: resources, stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
  children.add(child);
  const closed = new Promise((resolve) => child.once("close", (code, signal) => resolve({ code, signal })));
  let stderr = "";
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (chunk) => { stderr = (stderr + chunk).slice(-4000); });
  const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
  let settled = false;

  const ready = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => finish(new Error("Timed out waiting for the packaged local library service.")), 8000);
    function finish(error, value) {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      if (error) reject(error);
      else resolve(value);
    }
    lines.on("line", (line) => {
      const match = line.match(/^SagerNote (http:\/\/127\.0\.0\.1:\d+\/)$/);
      if (match) finish(null, match[1]);
    });
    child.once("error", (error) => finish(error));
    closed.then(({ code, signal }) => finish(new Error(`Packaged library service exited before startup (${signal || code}): ${stderr}`)));
  });
  void ready.catch(() => {});

  async function stop() {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill();
      await closed;
    }
    lines.close();
    children.delete(child);
  }

  return { child, ready, closed, stderr: () => stderr, stop, closeLines: () => lines.close() };
}

async function verifySidecar(db, boardId, cardId, bytes, sha256) {
  const sqlite = new DatabaseSync(db, { readOnly: true });
  let document;
  try {
    document = JSON.parse(sqlite.prepare("SELECT document FROM snapshot WHERE id=1").get().document);
  } finally {
    sqlite.close();
  }
  const asset = document.boards[boardId]?.assets?.[cardId];
  assert.equal(asset.storage, "sidecar", "Desktop SQLite should store binary data in an adjacent sidecar.");
  assert.equal(asset.sha256, sha256);
  assert.equal(asset.byteSize, bytes.length);
  assert.equal(Object.hasOwn(asset, "dataUrl"), false, "Desktop snapshots must contain metadata rather than embedded attachment bytes.");
  const persisted = await readFile(path.join(`${db}.assets`, sha256));
  assert.deepEqual(persisted, bytes, "The sidecar bytes must match the original attachment.");
}

async function connect(server) {
  const url = await server.ready;
  const page = await (await fetch(url)).text();
  const session = page.match(/name="sager-bridge" content="([^"]+)"/)?.[1];
  assert.ok(session, "The packaged app page must issue a local session token.");
  const headers = { "X-Sager-Session": session, "Content-Type": "application/json" };
  const stateUrl = new URL("/api/state", url);
  async function state() {
    const response = await fetch(stateUrl, { headers });
    assert.equal(response.status, 200, "The local library should remain readable.");
    return response.json();
  }
  return { headers, stateUrl, state };
}

async function waitForFailure(server) {
  let timeout;
  const result = await Promise.race([
    server.closed,
    new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error("A damaged database did not fail clearly.")), 8000); }),
  ]).finally(() => clearTimeout(timeout));
  assert.notEqual(result.code, 0, "A damaged SQLite file must not be treated as an empty library.");
  assert.match(server.stderr(), /database|sqlite|not a database|file/i, "Startup diagnostics should explain that the library could not be read.");
}

try {
  const db = path.join(tempRoot, "canvas.sqlite");
  let server = spawnBridge(db);
  let client = await connect(server);
  const initial = await client.state();
  const boardId = initial.state.current;
  const board = initial.state.boards[boardId];
  assert.ok(board, "The new local library should have an active canvas.");

  const attachment = Buffer.from("SagerNote desktop sidecar restart and backup fixture.");
  const attachmentSha = createHash("sha256").update(attachment).digest("hex");
  const note = M.append(board, {
    kind: "note",
    title: "Desktop restart check",
    body: "Saved before closing SagerNote.",
    filename: "restart-check.txt",
    dataUrl: `data:text/plain;base64,${attachment.toString("base64")}`,
  });
  const write = await fetch(client.stateUrl, {
    method: "PUT",
    headers: client.headers,
    body: JSON.stringify({ generation: initial.generation, state: initial.state }),
  });
  assert.equal(write.status, 200, "The test note should save to the packaged SQLite library.");
  const written = await write.json();
  await verifySidecar(db, boardId, note.id, attachment, attachmentSha);
  await server.stop();

  server = spawnBridge(db);
  client = await connect(server);
  let reopened = await client.state();
  assert.equal(reopened.generation, written.generation, "The saved generation should survive process exit.");
  assert.equal(reopened.state.boards[boardId].cards.find((item) => item.id === note.id)?.body, "Saved before closing SagerNote.");
  assert.equal(reopened.state.boards[boardId].assets[note.id].dataUrl, `data:text/plain;base64,${attachment.toString("base64")}`);
  await verifySidecar(db, boardId, note.id, attachment, attachmentSha);

  const metadataOnly = structuredClone(reopened.state);
  delete metadataOnly.boards[boardId].assets[note.id].dataUrl;
  metadataOnly.boards[boardId].cards.find((item) => item.id === note.id).body = "Updated without resending attachment bytes.";
  const metadataWrite = await fetch(client.stateUrl, {
    method: "PUT",
    headers: client.headers,
    body: JSON.stringify({ generation: reopened.generation, state: metadataOnly }),
  });
  assert.equal(metadataWrite.status, 200, "A metadata-only update should reuse the verified sidecar file.");
  reopened = await client.state();
  assert.equal(reopened.state.boards[boardId].cards.find((item) => item.id === note.id)?.body, "Updated without resending attachment bytes.");
  assert.equal(reopened.state.boards[boardId].assets[note.id].dataUrl, `data:text/plain;base64,${attachment.toString("base64")}`);
  await verifySidecar(db, boardId, note.id, attachment, attachmentSha);

  const recoveryResponse = await fetch(new URL(`/api/checkpoints?generation=${initial.generation}`, await server.ready), { headers: client.headers });
  assert.equal(recoveryResponse.status, 200, "The last committed state should remain available as a recovery point.");
  const recovery = await recoveryResponse.json();
  assert.ok(recovery.state.boards[boardId], "The recovery point should contain a valid canvas.");
  assert.equal(recovery.state.boards[boardId].cards.some((item) => item.id === note.id), false, "The recovery point should be the previous committed generation.");

  const backupFile = path.join(tempRoot, "library.sager.json");
  await writeFile(backupFile, JSON.stringify(L.pack(reopened.state)), "utf8");
  await server.stop();

  const restoredDb = path.join(tempRoot, "restored.sqlite");
  server = spawnBridge(restoredDb, backupFile);
  client = await connect(server);
  reopened = await client.state();
  assert.equal(reopened.state.boards[boardId].cards.find((item) => item.id === note.id)?.body, "Updated without resending attachment bytes.");
  assert.equal(reopened.state.boards[boardId].assets[note.id].dataUrl, `data:text/plain;base64,${attachment.toString("base64")}`);
  await verifySidecar(restoredDb, boardId, note.id, attachment, attachmentSha);
  await server.stop();

  const corruptDb = path.join(tempRoot, "damaged.sqlite");
  const damagedContent = "this is not a SQLite database";
  await writeFile(corruptDb, damagedContent, "utf8");
  server = spawnBridge(corruptDb);
  await waitForFailure(server);
  server.closeLines();
  children.delete(server.child);
  assert.equal(await readFile(corruptDb, "utf8"), damagedContent, "A startup failure must not replace the damaged database with an empty library.");

  console.log("PASS desktop storage: sidecar bytes survive close/reopen and .sager.json restore, the prior recovery point remains, and damaged data fails with a diagnostic.");
} finally {
  for (const child of children) {
    if (child.exitCode === null && child.signalCode === null) child.kill();
  }
  const target = path.resolve(tempRoot);
  if (!target.startsWith(`${tempBase}${path.sep}`)) throw new Error("Refusing to remove a desktop storage test database outside its dedicated temporary folder.");
  await rm(target, { recursive: true, force: true });
}
