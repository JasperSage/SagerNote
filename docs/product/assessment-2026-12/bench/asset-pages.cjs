"use strict";
// Run from any directory with Node 24. Uses only a fresh, synthetic local store.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { performance } = require("node:perf_hooks");
const { Store } = require("../../../../prototype/bridge/store.cjs");
const M = require("../../../../packages/canvas/model.js");
const D = require("../../../../packages/canvas/commands.js");
const corpus = require("../../../../examples/sagerthread-corpus-a.v1.json");
const directory = fs.mkdtempSync(path.join(os.tmpdir(), "sager-asset-bench-"));
const store = new Store(path.join(directory, "fixture.sqlite"));
const originalRead = fs.readFileSync;
try {
  const size = corpus.generated_asset.bytes;
  const pageSizeBytes = corpus.generated_asset.page_size_bytes;
  const content = Buffer.alloc(size, 83);
  const sha = createHash("sha256").update(content).digest("hex");
  assert.equal(sha, corpus.generated_asset.sha256, "generated asset must match corpus A");
  const { state, generation } = store.load();
  const card = M.append(state.boards.P, {kind: "file", title: "Synthetic", filename: "fixture.bin",
    dataUrl: "data:application/octet-stream;base64," + content.toString("base64")});
  store.replace(generation, state);
  const source = store.assetPath(sha);
  let readBytes = 0, pages = 0, returned = 0, offset = 0;
  const digest = createHash("sha256");
  fs.readFileSync = function (file, ...args) {
    const result = originalRead.call(fs, file, ...args);
    if (file === source) readBytes += result.byteLength;
    return result;
  };
  const start = performance.now();
  do {
    const response = store.read("P", D.parse("asset " + card.id + "@1 " + offset),
      {board: "P", permission: "read", assets: true});
    const page = Buffer.from(response.data_base64, "base64");
    assert.equal(response.offset, returned);
    returned += page.length;
    digest.update(page);
    pages++;
    offset = response.next_offset;
    if (offset !== null) assert.equal(offset, returned);
  } while (offset !== null);
  assert.equal(digest.digest("hex"), sha);
  assert.equal(returned, size);
  assert.equal(pages, corpus.generated_asset.page_count);
  console.log(JSON.stringify({node:process.version, corpusId:corpus.corpus_id, fixtureBytes:size,
    pageSizeBytes, pageCount:pages, returnedBytes:returned, readBytes, elapsedMs:Math.round(performance.now()-start),
    sha256:sha, shaVerified:true, samples:1,
    units:{byteFields:"bytes", pageCount:"pages", elapsedMs:"milliseconds"}}));
} finally {
  fs.readFileSync = originalRead;
  store.close();
  fs.rmSync(directory, {recursive:true, force:true});
}
