"use strict";

const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { Store } = require("../prototype/bridge/store.cjs");

const root = path.resolve(__dirname, "..");
const manifestPath = path.join(root, "examples/sagerthread-corpus-a.v1.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const fixturePath = path.join(root, manifest.library.path);
const fixtureBytes = fs.readFileSync(fixturePath);
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");

assert.equal(manifest.format, "sagerthread.synthetic-corpus");
assert.equal(manifest.corpus_id, "A");
assert.equal(manifest.immutable, true);
assert.equal(fixtureBytes.byteLength, manifest.library.bytes, "corpus library byte count changed");
assert.equal(sha256(fixtureBytes), manifest.library.sha256, "corpus library SHA-256 changed");

const asset = Buffer.alloc(manifest.generated_asset.bytes, 0x53);
assert.equal(sha256(asset), manifest.generated_asset.sha256, "generated asset SHA-256 changed");
assert.equal(Math.ceil(asset.byteLength / manifest.generated_asset.page_size_bytes), manifest.generated_asset.page_count);

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "sagerthread-corpus-a-"));
const resolvedTemp = path.resolve(tempRoot);
const allowedTempRoot = path.resolve(os.tmpdir()) + path.sep;
assert.ok(resolvedTemp.startsWith(allowedTempRoot), "temporary database escaped the OS temp directory");
const dbPath = path.join(tempRoot, "corpus.sqlite");
let store;
let reopened;
const startedAt = process.hrtime.bigint();

try {
  store = new Store(dbPath, JSON.parse(fixtureBytes.toString("utf8")));
  const opened = store.load();
  const card = opened.state.boards.A?.cards.find(item => item.id === "n_10");
  assert.ok(card, "corpus A should open its interview conclusion card");
  card.title = "T01 验收后的结论";
  card.body = "已通过统一语料完成打开、编辑、保存和重启恢复。";
  card.t01_unknown_future_field = { preserved: true, schema: 7 };
  const saved = store.replace(opened.generation, opened.state);
  assert.equal(saved.generation, opened.generation + 1, "save should advance the store generation");
  store.close();
  store = null;

  reopened = new Store(dbPath);
  const restored = reopened.load();
  const restoredCard = restored.state.boards.A?.cards.find(item => item.id === "n_10");
  assert.ok(restoredCard, "saved card should exist after restart");
  assert.equal(restoredCard.title, "T01 验收后的结论");
  assert.equal(restoredCard.body, "已通过统一语料完成打开、编辑、保存和重启恢复。");
  assert.deepEqual(restoredCard.t01_unknown_future_field, { preserved: true, schema: 7 });
  assert.equal(restored.generation, opened.generation + 1);

  const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
  process.stdout.write(JSON.stringify({
    result: "pass",
    corpus_id: manifest.corpus_id,
    library_bytes: fixtureBytes.byteLength,
    library_sha256: manifest.library.sha256,
    generated_asset_bytes: asset.byteLength,
    generated_asset_sha256: manifest.generated_asset.sha256,
    page_size_bytes: manifest.generated_asset.page_size_bytes,
    page_count: manifest.generated_asset.page_count,
    store_generation: restored.generation,
    elapsed_ms: Number(elapsedMs.toFixed(3))
  }) + "\n");
} finally {
  store?.close();
  reopened?.close();
  const finalTemp = path.resolve(tempRoot);
  if (!finalTemp.startsWith(allowedTempRoot)) throw new Error("refusing to remove an unexpected temporary path");
  fs.rmSync(finalTemp, { recursive: true, force: true });
}

