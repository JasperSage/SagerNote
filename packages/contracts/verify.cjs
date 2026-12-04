"use strict";

const assert=require("node:assert/strict");
const C=require("../canvas/canvas.js");
const L=require("../canvas/library.js");
const M=require("../canvas/model.js");
const I=require("../canvas/insight.js");
const F=require("../canvas/flow.js");
const S=require("../canvas/selection.js");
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

const library=M.fresh();
delete library.library;
M.restore(library);
assert.equal(L.entry(library,"A").name,"访谈示例");
const folder=L.create(library,{kind:"folder",name:"用户访谈",tags:["研究","研究"]});
const nested=L.create(library,{kind:"folder",name:"第一期",parent:folder.id});
assert.throws(()=>L.update(library,folder.id,{parent:nested.id}),/下级/);
const doc=L.create(library,{kind:"document",name:"阅读反馈",parent:nested.id});
const docBoard=library.boards[doc.id];
M.saveNote(docBoard,{id:doc.primary,rev:1,title:doc.name,body:"    源码\n\n## 反馈",refs:[]});
const attached=L.create(library,{kind:"file",name:"样例原件",parent:folder.id,asset:{kind:"file",title:"样例",filename:"check.txt",dataUrl:"data:text/plain;base64,aGVsbG8="}});
assert.deepEqual(L.lineage(library,doc.id).map(item=>item.name),["用户访谈","第一期","阅读反馈"]);
assert.deepEqual(L.entry(library,folder.id).tags,["研究"]);
assert.equal(L.allowed(library,{scope:"folder",folder:folder.id},doc.id),true);
assert.equal(L.allowed(library,{scope:"folder",folder:nested.id},attached.id),false);
L.archive(library,folder.id);
assert.equal(L.visible(library,doc.id),false);
L.recover(library,folder.id);
assert.equal(L.visible(library,doc.id),true);
const libraryBackup=L.pack(library);
assert.throws(()=>L.unpack({...libraryBackup,version:2}),/更新版本/);
const restored=M.fresh(), copy=L.merge(restored,L.unpack(structuredClone(libraryBackup)));
const restoredFile=Object.values(L.entries(restored)).find(item=>item.name==="样例原件");
assert.notEqual(restoredFile.id,attached.id);
assert.equal(L.lineage(restored,restoredFile.id)[0].id,copy.id);
assert.equal(restored.boards[restoredFile.id].assets.n_001.dataUrl,"data:text/plain;base64,aGVsbG8=");

const selectionState=M.fresh(), selectionBoard=selectionState.boards.A;
C.installType(selectionBoard,spec);
const selectedCard=M.saveCustom(selectionBoard,key,title,values);
const request=S.requestFor(selectionState,"A",new Set(["n_10",selectedCard.id]),"更新文字和决策");
const selectionEdit={format:"sagernote.selection-edit",version:1,board_id:"A",
  changes:[{id:"n_10",rev:1,text:"## 下一步\n\n复核原话。\n"},{id:selectedCard.id,rev:1,values:{status:"已决定"}}]};
assert.deepEqual(S.context(selectionState,request,{limit:1}).cards.map(item=>item.id),["n_10"]);
assert.equal(S.context(selectionState,request,{limit:1}).next_offset,1);
const untouched=JSON.stringify(selectionBoard);
assert.throws(()=>S.plan(selectionState,request,{...selectionEdit,changes:[...selectionEdit.changes,{id:"e_13",rev:1,title:"范围外"}]}),/未选中/);
assert.equal(JSON.stringify(selectionBoard),untouched);
const result=S.apply(selectionState,request,selectionEdit);
assert.equal(result.changed.length,2);
assert.equal(M.getCard(selectionBoard,"n_10").body,selectionEdit.changes[0].text);
assert.equal(M.getCard(selectionBoard,"n_10").refs.length,2);
assert.equal(selectedCard.values.status,"已决定");
assert.deepEqual(selectedCard.values.criteria,values.criteria);
assert.throws(()=>S.apply(selectionState,request,selectionEdit),/卡片已更新/);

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

if(process.argv.includes("--fixtures"))process.stdout.write(JSON.stringify({portable,insight,libraryBackup,selectionEdit}));
else console.log("PASS cards, selection patches, compact context, contrast, library hierarchy and migration");
