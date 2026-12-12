"use strict";
// Run in the checkout: node PATH/board-baseline.cjs
const os = require("node:os");
const path = require("node:path");
const { performance } = require("node:perf_hooks");
const assert = require("node:assert/strict");
const M = require(path.join(process.cwd(), "packages/canvas/model.js"));
const { Store } = require(path.join(process.cwd(), "prototype/bridge/store.cjs"));
const samples = 40;
let sink = 0;
function bench(fn, batch) {
  const run = () => {
    const start = performance.now();
    for (let i = 0; i < batch; i++) sink += fn();
    return (performance.now() - start) / batch;
  };
  for (let i = 0; i < 8; i++) run();
  const times = Array.from({length: samples}, run).sort((a,b) => a-b);
  return [times[19], times[37]].map(x => +x.toFixed(6));
}
console.log(JSON.stringify({node: process.version, arch:process.arch, os:os.release(),cpu:os.cpus()[0].model, samples,units:"ms/op, p50 and p95 of batch means"}));
for (const n of [1000,10000]) {
  const s = M.fresh();
  const b = s.boards.P;
  for (let i = 0; i < n; i++) {
    const id = "n_" + (i+1);
    b.cards.push({id,rev:1,kind:"note",title:"Design note "+i,body:"Observation sample ".repeat(10)+(i===n-1?"needle9917":""),refs:[]});
    b.layout[id] = { x: 0, y: i, width: 168 };
    b.flow.order.push(id);
  }
  b.next = n+1;
  const refs = Array.from({length:8},(_,i) => ({id:"n_"+(n-i*7),rev:1}));
  const scan = () => M.locateCards(b,refs);
  const build = () => new Map(b.cards.map(card => [card.id,card]));
  const map = build();
  const indexed = () => refs.map(ref => map.get(ref.id)).filter((card,i) => card && card.rev === refs[i].rev);
  assert.deepEqual(scan(), indexed());
  assert.equal(M.search(b,"needle9917")[0].card.id, "n_"+n);
  const db = new Store(":memory:");
  let gen = 1;
  const edit = () => {
    const card = b.cards[n-1];
    card.body = "edited "+(++card.rev);
    db.transaction(true,() => db.save(++gen,s));
    return card.rev;
  };
  const lookup = bench(() => scan().length,16);
  const lookupHotIndex = bench(() => indexed().length,512);
  const buildIndex = bench(() => build().size,4);
  const search = bench(() => M.search(b,"needle9917").length,4);
  const bytes = Buffer.byteLength(JSON.stringify(s));
  const sqliteSaveMemory = bench(edit,1);
  assert.equal(db.load().state.boards.P.cards[n-1].body, b.cards[n-1].body);
  db.close();
  console.log(JSON.stringify({n,bytes,refs:refs.length,lookup,lookupHotIndex,buildIndex,search,sqliteSaveMemory,sink}));
}

