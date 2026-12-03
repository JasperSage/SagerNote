"use strict";

const assert=require("node:assert/strict");
const C=require("../canvas/canvas.js");
const M=require("../canvas/model.js");
const I=require("../canvas/insight.js");
const F=require("../canvas/flow.js");
const fixture=require("../../examples/decision-element.json");
const theme=require("../design-tokens/prism.json").color;

const board=M.fresh().boards.A;
const initial=JSON.stringify(board);
const {spec,key,title,values}=C.prepareElement(board,fixture);
assert.equal(JSON.stringify(board),initial,"preview must leave the board unchanged");
assert.equal(values.criteria.length,2);
assert.equal(spec.presentation.preview[0],"status");
assert.throws(()=>C.prepareElement(board,{...fixture,card:{...fixture.card,values:{status:"无效"}}}),/现有选项/);
assert.throws(()=>C.prepareElement(board,{...fixture,type:{...fixture.type,presentation:{preview:["never_defined"]}}}),/已在类型中定义/);
assert.throws(()=>C.prepareElement(board,{...fixture,type:{...fixture.type,presentation:{accent:"url(https://example.org)"}}}),/内置色/);

C.installType(board,spec);
const created=M.saveCustom(board,key,title,values);
const obsolete={...fixture,target:{id:created.id,rev:1},type:{...spec,version:2},card:{title:"升级",values}};
const update=C.prepareElement(board,obsolete);
C.installType(board,update.spec);
M.saveCustom(board,update.key,update.title,update.values,update.prior);
assert.throws(()=>C.prepareElement(board,obsolete),/原卡或版本已变化/);
M.undo(board,board.activity[0].id);
assert.equal(created.type,key);
assert.equal(created.rev,3);

const packet=I.exportContext(board,"A");
const insight={format:"sagernote.insight",version:1,basis:packet.basis,takeaways:[{title:"提交状态",text:"让状态可以复查。",sources:[packet.cards[0].ref]}],
  branches:[{title:"线索",sources:[packet.cards[1].ref]}]};
assert.throws(()=>I.validate(board,"P",insight),/画板内容或顺序/);
assert.throws(()=>I.validate(board,"A",{...insight,branches:[{title:"线索",sources:["unknown@1"]}]}),/未导出的来源/);
board.insight=I.validate(board,"A",insight);
assert.equal(I.project(board,"A").mode,"ai");
assert.ok(I.project(board,"A").flow.some(row=>row.to.id==="n_10"&&row.from.length===2));
const portable=structuredClone(C.canvasSnapshot(board));
M.append(board,{kind:"note",title:"新笔记",body:"用于测试过期分析"});
assert.equal(I.project(board,"A").mode,"stale");
for(let i=0;i<60;i++)M.append(board,{kind:"note",title:`长画板第 ${i} 条`,body:"资料"});
assert.equal(I.exportContext(board,"A").cards.length,28);
assert.ok(I.exportContext(board,"A").total>60);
F.validate(board);

function luminance(hex) {
  const channels=hex.slice(1).match(/../g).map(hex=>parseInt(hex,16)/255);
  const [r,g,b]=channels.map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4);
  return r*.2126+g*.7152+b*.0722;
}
const pairs=[["text","canvas",4.5],["muted","surface",4.5],["text","accent-soft",4.5],
  ["on-accent","accent-strong",4.5],["cyan","cyan-soft",4.5],["focus","surface",3]];
for(const [fore,back,min] of pairs){
  const numbers=[luminance(theme[fore]),luminance(theme[back])].sort((a,b)=>b-a);
  assert.ok((numbers[0]+.05)/(numbers[1]+.05)>=min,`${fore} on ${back} contrast`);
}

if(process.argv.includes("--fixtures"))process.stdout.write(JSON.stringify({portable,insight}));
else console.log("PASS card schemas, versioned updates and undo, evidence, compact context, projection and theme contrast");
