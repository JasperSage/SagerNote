"use strict";

const assert=require("node:assert/strict");
const C=require("../canvas/canvas.js");
const L=require("../canvas/library.js");
const M=require("../canvas/model.js");
const I=require("../canvas/insight.js");
const F=require("../canvas/flow.js");
const S=require("../canvas/selection.js");
const fixture=require("../../examples/decision-element.json");
const selectionFixture=require("../../examples/selection-edit-roundtrip.v1.json");
const prism=require("../design-tokens/prism.json");
const themeConfig=require("../design-tokens/themes.json");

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
const presentation={view:"flow",reason:"需要核对提交前的依赖。"};
assert.deepEqual(I.validate(board,"A",{...insight,presentation}).presentation,presentation);
assert.throws(()=>I.validate(board,"A",{...insight,presentation:{view:"grid",reason:"视图"}}),/阅读建议/);
assert.throws(()=>I.validate(board,"A",{...insight,presentation:{...presentation,reason:"字".repeat(81)}}),/阅读建议的理由/);
const noLinks=M.fresh().boards.A;
noLinks.flow.links=[];
const noLinksPacket=I.exportContext(noLinks,"A");
assert.throws(()=>I.validate(noLinks,"A",{...insight,basis:noLinksPacket.basis,presentation}),/已有依赖连线/);
board.insight=I.validate(board,"A",insight);
assert.equal(I.project(board,"A").mode,"ai");
assert.ok(I.project(board,"A").flow.some(row=>row.to.id==="n_10"&&row.from.length===2));
const portable=structuredClone(C.canvasSnapshot(board));
M.append(board,{kind:"note",title:"新笔记",body:"用于测试过期分析"});
assert.equal(I.project(board,"A").mode,"stale");
for(let i=0;i<60;i++)M.append(board,{kind:"note",title:`长画板第 ${i} 条`,body:"资料"});
assert.equal(I.exportContext(board,"A").cards.length,28);
assert.ok(I.exportContext(board,"A").total>60);
const page=I.exportContext(board,"A",{offset:28});
assert.equal(page.cards[0].ref,board.flow.order[28]+"@"+M.getCard(board,board.flow.order[28]).rev);
const paginatedInsight=I.validate(board,"A",{...insight,basis:page.basis,
  takeaways:[{title:"后段",text:"后续内容",sources:[page.cards[0].ref]}],
  branches:[{title:"主题",sources:[page.cards[0].ref]}]});
const aggregateInsight=I.validate(board,"A",{...insight,basis:page.aggregate_basis,presentation,
  takeaways:[{title:"汇总",text:"跨批次",sources:[packet.cards[0].ref,page.cards[0].ref]}],
  branches:[{title:"主题",sources:[page.cards[0].ref]}]});
assert.equal(paginatedInsight.basis,page.basis);
assert.equal(aggregateInsight.basis,page.aggregate_basis);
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
docBoard.cards[0].refs=[{id:"xref_sample",target_id:attached.primary,rev:1,board_id:attached.id,library_id:library.library.id,title:"样例"}];
L.update(library,doc.id,{name:"更新后的文档"});
assert.equal(docBoard.cards[0].title,"更新后的文档");
assert.equal(docBoard.title,"更新后的文档");
assert.deepEqual(L.lineage(library,doc.id).map(item=>item.name),["用户访谈","第一期","更新后的文档"]);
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
const restoredDoc=Object.values(L.entries(restored)).find(item=>item.name==="更新后的文档");
assert.notEqual(restoredFile.id,attached.id);
assert.equal(L.lineage(restored,restoredFile.id)[0].id,copy.id);
assert.equal(restored.boards[restoredFile.id].assets.n_001.dataUrl,"data:text/plain;base64,aGVsbG8=");
assert.equal(restored.boards[restoredDoc.id].cards[0].refs[0].board_id,restoredFile.id);
assert.equal(restored.boards[restoredDoc.id].cards[0].refs[0].library_id,restored.library.id);

const independent=M.fresh().boards.P;
const evidence=M.append(independent,{kind:"image",title:"原件",body:""});
const newNote=M.saveNote(independent,{title:"先引用",body:"内容",refs:[{id:evidence.id,rev:evidence.rev}]});
const later=M.saveNote(independent,{title:"后引用",body:"内容",refs:[]});
M.saveNote(independent,{id:later.id,rev:later.rev,title:later.title,body:later.body,refs:[{id:evidence.id,rev:evidence.rev}]});
assert.deepEqual(independent.flow.links,[]);
F.connect(independent.flow,evidence.id,newNote.id);
assert.equal(independent.flow.links.length,1);
const orderCheck={rev:1,order:["conclusion","unrelated","evidence","later"],links:[]};
F.connect(orderCheck,"evidence","conclusion");
assert.deepEqual(orderCheck.order,["unrelated","evidence","conclusion","later"]);
assert.throws(()=>F.connect(orderCheck,"conclusion","evidence"),/循环/);

const selectionState=M.fresh(), selectionBoard=selectionState.boards.A;
C.installType(selectionBoard,spec);
const selectedCard=M.saveCustom(selectionBoard,key,title,values);
const request=S.requestFor(selectionState,"A",new Set(["n_10",selectedCard.id]),"更新文字和决策");
const restricted=S.normalize(selectionState,{...request,targets:["n_10"]});
const selectionEdit={format:"sagernote.selection-edit",version:1,board_id:"A",
  changes:[{id:"n_10",rev:1,text:"## 下一步\n\n复核原话。\n"},{id:selectedCard.id,rev:1,values:{status:"已决定"}}]};
assert.deepEqual(S.context(selectionState,request,{limit:1}).cards.map(item=>item.id),["n_10"]);
assert.ok(Object.hasOwn(S.context(selectionState,request,{offset:1,limit:1}).types,key));
assert.throws(()=>S.plan(selectionState,restricted,{format:"sagernote.selection-edit",version:1,board_id:"A",
  changes:[{id:selectedCard.id,rev:1,title:"越界"}]}),/仅参考/);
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

const roundtripState=M.fresh(), roundtripBoard=roundtripState.boards.A;
const roundtripType=selectionFixture.types["local.conclusion@1"];
C.installType(roundtripBoard,roundtripType);
roundtripBoard.cards=selectionFixture.cards.map((item,index)=>({
  ...item,x:12,y:index*110,width:240,
  ...(item.kind==="custom"?{
    values:{
      ...C.customValues(roundtripBoard,item.type,{
        owner:item.values.owner,tags:item.values.tags,source:item.values.source
      },{allowStaleMedia:true}),
      future_field:item.values.future_field
    }
  }:{})
}));
roundtripBoard.flow.order=selectionFixture.cards.map(item=>item.id);
roundtripBoard.flow.links=[];
const roundtripRequest=S.normalize(roundtripState,{
  board_id:"A",flow_rev:roundtripBoard.flow.rev,refs:selectionFixture.refs,
  targets:selectionFixture.targets,prompt:"只更新负责人"
});
const roundtripPatch={...selectionFixture.patches.change_owner,board_id:"A"};
const roundtripResult=S.apply(roundtripState,roundtripRequest,roundtripPatch);
const roundtripConclusion=M.getCard(roundtripBoard,"conclusion");
assert.deepEqual(roundtripResult.changed,[{id:"conclusion",rev:4}]);
assert.equal(roundtripConclusion.values.owner,"Agent 建议");
assert.deepEqual(roundtripConclusion.values.tags,["引用","可核对"]);
assert.deepEqual(roundtripConclusion.values.source,{id:"voice_source",rev:1});
assert.deepEqual(roundtripConclusion.values.future_field,{confidence:0.91,label:"新版本字段"});
assert.deepEqual(roundtripConclusion.future_card_field,{vendor:"local-plugin",version:7});
assert.equal(M.getCard(roundtripBoard,"voice_source").body,selectionFixture.cards[0].body);

const noopState=M.fresh(), noopBoard=noopState.boards.A;
C.installType(noopBoard,roundtripType);
noopBoard.cards=selectionFixture.cards.map((item,index)=>({...item,x:12,y:index*110,width:240}));
noopBoard.flow.order=selectionFixture.cards.map(item=>item.id);
noopBoard.flow.links=[];
const noopRequest=S.normalize(noopState,{
  board_id:"A",flow_rev:noopBoard.flow.rev,refs:selectionFixture.refs,
  targets:selectionFixture.targets,prompt:"检查是否需要修改"
});
const noopBefore=JSON.stringify(noopBoard);
const noopResult=S.apply(noopState,noopRequest,{...selectionFixture.patches.no_change,board_id:"A"});
assert.deepEqual(noopResult.changed,[]);
assert.equal(JSON.stringify(noopBoard),noopBefore);

const clearState=M.fresh(), clearBoard=clearState.boards.A;
C.installType(clearBoard,roundtripType);
clearBoard.cards=selectionFixture.cards.map((item,index)=>({
  ...item,x:12,y:index*110,width:240,
  ...(item.kind==="custom"?{values:{...item.values}}:{})
}));
clearBoard.flow.order=selectionFixture.cards.map(item=>item.id);
clearBoard.flow.links=[];
const clearRequest=S.normalize(clearState,{
  board_id:"A",flow_rev:clearBoard.flow.rev,refs:selectionFixture.refs,
  targets:selectionFixture.targets,prompt:"清空负责人"
});
S.apply(clearState,clearRequest,{...selectionFixture.patches.clear_owner,board_id:"A"});
assert.equal(Object.hasOwn(M.getCard(clearBoard,"conclusion").values,"owner"),false);

const rejectionState=M.fresh(), rejectionBoard=rejectionState.boards.A;
C.installType(rejectionBoard,roundtripType);
rejectionBoard.cards=selectionFixture.cards.map((item,index)=>({...item,x:12,y:index*110,width:240}));
rejectionBoard.flow.order=selectionFixture.cards.map(item=>item.id);
rejectionBoard.flow.links=[];
const rejectionRequest=S.normalize(rejectionState,{
  board_id:"A",flow_rev:rejectionBoard.flow.rev,refs:selectionFixture.refs,
  targets:selectionFixture.targets,prompt:"验证拒绝边界"
});
const t02Before=JSON.stringify(rejectionBoard);
for(const name of ["stale","reference_write","unknown_field","media_write","partial_out_of_scope"]){
  const patch={...selectionFixture.patches[name],board_id:"A"};
  assert.throws(()=>S.apply(rejectionState,rejectionRequest,patch));
  assert.equal(JSON.stringify(rejectionBoard),t02Before,name+" must reject the entire patch without writing");
}

function luminance(hex) {
  const channels=hex.slice(1).match(/../g).map(hex=>parseInt(hex,16)/255);
  const [r,g,b]=channels.map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4);
  return r*.2126+g*.7152+b*.0722;
}
const pairs=[["text","canvas",4.5],["text","surface",4.5],["muted","surface",4.5],["muted","raised",4.5],
  ["accent","surface",4.5],["text","accent-soft",4.5],["on-accent","accent-strong",4.5],
  ["on-accent","accent",4.5],["cyan","cyan-soft",4.5],["mint","mint-soft",4.5],
  ["amber","amber-soft",4.5],["focus","surface",3]];
const palettes=[...themeConfig.themes,{id:prism.theme,mode:"dark",color:prism.color}];
assert.equal(new Set(palettes.map(theme=>theme.id)).size,palettes.length);
assert.ok(palettes.some(theme=>theme.id===themeConfig.default));
for(const theme of palettes){
  assert.deepEqual(Object.keys(theme.color).sort(),Object.keys(prism.color).sort(),theme.id+" tokens");
  for(const value of Object.values(theme.color))assert.match(value,/^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$/);
  for(const [fore,back,min] of pairs){
    const numbers=[luminance(theme.color[fore]),luminance(theme.color[back])].sort((a,b)=>b-a);
    assert.ok((numbers[0]+.05)/(numbers[1]+.05)>=min,`${theme.id}: ${fore} on ${back} contrast`);
  }
}

if(process.argv.includes("--fixtures"))process.stdout.write(JSON.stringify({portable,insight,paginatedInsight,aggregateInsight,libraryBackup,selectionEdit}));
else console.log("PASS cards, selection patches, compact context, contrast, library hierarchy and migration");
