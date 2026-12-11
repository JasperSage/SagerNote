"use strict";

const assert=require("node:assert/strict");
const fs=require("node:fs/promises");
const fsSync=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const {spawn}=require("node:child_process");
const {once}=require("node:events");
const {createInterface}=require("node:readline");
const {DatabaseSync}=require("node:sqlite");
const {createHash}=require("node:crypto");
const M=require("../../packages/canvas/model.js");
const F=require("../../packages/canvas/flow.js");
const D=require("../../packages/canvas/commands.js");
const L=require("../../packages/canvas/library.js");
const S=require("../../packages/canvas/selection.js");
const {Store}=require("./store.cjs");

const entry=path.join(__dirname,"bridge.cjs");

function verifyCrossResourcePermissions(){
  const store=new Store(":memory:");
  try{
    const state=store.load().state;
    const source=L.create(state,{kind:"file",name:"受限原件",asset:{kind:"file",title:"原件",filename:"source.txt",dataUrl:"data:text/plain;base64,aGVsbG8="}});
    const note=M.append(state.boards.P,{kind:"note",title:"引用",body:"核对来源",
      refs:[{id:"xref_test",target_id:source.primary,rev:1,board_id:source.id,library_id:state.library.id,title:"原件"}]});
    store.save(2,state);
    const boardGrant={scope:"board",board:"P",permission:"edit",client:"test"};
    const fullGrant={scope:"library",permission:"edit",client:"test"};
    const command={op:"open",ref:{id:note.id,rev:note.rev},offset:0};
    assert.deepEqual(store.read("P",command,boardGrant).external_refs,[{unavailable:true}]);
    assert.equal(store.read("P",command,fullGrant).external_refs[0].board_id,source.id);
    const request=S.requestFor(state,"P",new Set([note.id]),"核对笔记");
    const receipt=store.createSelection(request);
    assert.deepEqual(store.editSelection(boardGrant,{op:"read",task_id:receipt.id}).cards[0].refs,[{unavailable:true}]);
    assert.equal(store.editSelection(fullGrant,{op:"read",task_id:receipt.id}).cards[0].refs[0].board_id,source.id);
    const writeCommand={op:"add",value:{kind:"note",title:"跨资料引用",text:"核对原件",
      refs:[{board_id:source.id,id:source.primary,rev:1}]}};
    assert.throws(()=>store.write(boardGrant,writeCommand,"denied-cross",JSON.stringify(writeCommand),"P"),/未获授权/);
    const created=store.write(fullGrant,writeCommand,"allowed-cross",JSON.stringify(writeCommand),"P");
    const opened=store.read("P",{op:"open",ref:{id:created.id,rev:created.rev},offset:0},fullGrant);
    assert.equal(opened.external_refs[0].ref,source.primary+"@1");
    const saved=store.load().state.boards.P.cards.find(item=>item.id===created.id);
    assert.match(saved.refs[0].id,/^xref_/);
    assert.equal(saved.refs[0].target_id,source.primary);
  }finally{store.close();}
}

function localProcess(args){
  return spawn(process.execPath,[entry,...args],{stdio:["pipe","pipe","inherit"],windowsHide:true});
}

async function connect(command,args) {
  const child=spawn(command,args,{stdio:["pipe","pipe","inherit"],windowsHide:true});
  const pending=new Map();
  const input=createInterface({input:child.stdout,crlfDelay:Infinity});
  let id=0;
  input.on("line",line=>{
    const value=JSON.parse(line);
    pending.get(value.id)?.(value);
    pending.delete(value.id);
  });
  function rpc(method,params={}){
    const key=++id;
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{pending.delete(key);reject(new Error("MCP timeout: "+method));},7000);
      pending.set(key,result=>{clearTimeout(timer);resolve(result);});
      child.stdin.write(JSON.stringify({jsonrpc:"2.0",id:key,method,params})+"\n");
    });
  }
  async function close(){
    if(child.exitCode!==null||child.signalCode!==null)return;
    const finished=once(child,"exit");
    child.stdin.end();
    await finished;
  }
  try{
    const hello=await rpc("initialize",{protocolVersion:"2025-11-25",capabilities:{},clientInfo:{name:"sager-verify",version:"1.0"}});
    assert.equal(hello.result.protocolVersion,"2025-11-25");
    child.stdin.write(JSON.stringify({jsonrpc:"2.0",method:"notifications/initialized"})+"\n");
    const list=(await rpc("tools/list")).result.tools.map(tool=>tool.name);
    return {rpc,list,close,
      async call(name,command,id){
        const args=typeof command==="object"?command:{command,...(id?{request_id:id}:{})};
        const response=await rpc("tools/call",{name,arguments:args});
        if(response.result?.isError)throw new Error(response.result.content[0].text);
        if(response.error)throw new Error(response.error.message);
        return response.result.structuredContent;
      }};
  }catch(error){await close();throw error;}
}

function verifyMigration(){
  const value=M.fresh(), board=value.boards.A;
  value.version=1;
  const old=board.cards[0];
  Object.assign(old,board.layout[old.id],{dataUrl:"data:audio/wav;base64,UklGRg=="});
  delete board.layout; delete board.assets; delete board.types; delete board.flow;
  M.restore(value);
  assert.equal(value.version,2);
  assert.deepEqual(board.layout.e_12,{x:18,y:55,width:172});
  assert.equal(board.cards[0].assetId,"e_12");
  assert.equal(board.assets.e_12.dataUrl,"data:audio/wav;base64,UklGRg==");
  assert.equal(board.cards.find(item=>item.id==="n_10").refs[0].id,"e_12");
  assert.equal(Object.hasOwn(board.cards[0],"x"),false);
  assert.ok(board.flow.links.some(edge=>edge.from==="e_12"&&edge.to==="n_10"));
  const ordered=board.flow.order.slice();
  assert.throws(()=>F.reorder(board.flow,"e_12",null),/前置/);
  assert.deepEqual(board.flow.order,ordered);
}

function verifyAdjacentMoveAvailability(){
  const flow={rev:1,order:["A","B","C"],links:[{from:"A",to:"C"}]};
  assert.equal(F.canMove(flow,"C",-1),true,"C may cross unrelated B while staying after A");
  assert.equal(F.canMove(flow,"A",-1),false,"A cannot move before the start of the order");
  assert.equal(F.canMove(flow,"C",1),false,"C cannot move past the end");
  assert.equal(F.canMove(flow,"A",1),true,"A may move across unrelated B");
  F.reorder(flow,"C","B");
  assert.deepEqual(flow.order,["A","C","B"]);
  assert.equal(F.canMove(flow,"C",-1),false,"C cannot cross its predecessor A");
  const before=JSON.stringify(flow);
  assert.throws(()=>F.reorder(flow,"C","A"),/前置/);
  assert.equal(JSON.stringify(flow),before,"rejected reorder must leave revision and order unchanged");
}

function verifyLegacyDatabase(db){
  const seeded=new Store(db), {state,generation}=seeded.load();
  seeded.close();
  const raw=new DatabaseSync(db);
  delete state.library;
  for(const board of Object.values(state.boards))delete board.flow;
  raw.prepare("UPDATE snapshot SET document=?").run(JSON.stringify(state));
  raw.exec("DROP TABLE canvas_flow");
  raw.close();
  const migrated=new Store(db);
  try{
    assert.equal(migrated.generation(),generation+1);
    const first=migrated.read("A",D.parse("outline 2"));
    assert.deepEqual(first.cards.map(card=>card.id),["e_12@1","e_13@1"]);
    assert.equal(first.next_offset,2);
    assert.ok(migrated.read("A",D.parse("open n_10@1")).before.includes("e_12"));
  }finally{migrated.close();}
}

function verifyRecovery(db){
  const store=new Store(db), {state,generation}=store.load();
  const folder=L.create(state,{kind:"folder",name:"可恢复的资料"});
  assert.equal(store.replace(generation,state).generation,generation+1);
  L.create(state,{kind:"canvas",name:"下一份",parent:folder.id});
  assert.equal(store.replace(generation+1,state).generation,generation+2);
  store.close();
  const raw=new DatabaseSync(db);
  raw.prepare("UPDATE snapshot SET document=? WHERE id=1").run("null");
  raw.close();
  const repaired=new Store(db);
  try{
    const recovered=repaired.load();
    assert.ok(recovered.state.library.entries[folder.id]);
    assert.equal(repaired.sql("SELECT document FROM damaged_snapshot WHERE id=1").get().document,"null");
    assert.equal(repaired.generation(),generation+3);
    assert.ok(repaired.checkpoints().length<=3);
    assert.throws(()=>repaired.replace(repaired.generation(),null),/缺少资料库内容/);
  }finally{repaired.close();}
}

function verifyAssetSidecars(db){
  const bytes=Buffer.from(Array.from({length:32771},(_,index)=>(index*37+11)&255));
  const sha=require("node:crypto").createHash("sha256").update(bytes).digest("hex");
  let store=new Store(db), {state,generation}=store.load();
  const card=M.append(state.boards.P,{kind:"file",title:"侧车原件",filename:"source.bin",
    dataUrl:"data:application/octet-stream;base64,"+bytes.toString("base64")});
  const charsetCard=M.append(state.boards.P,{kind:"file",title:"旧 MIME 原件",filename:"legacy.txt",
    dataUrl:"data:text/plain;charset=utf-8;base64,bGVnYWN5"});
  assert.equal(store.replace(generation,state).generation,generation+1);
  const snapshot=JSON.parse(store.sql("SELECT document FROM snapshot WHERE id=1").get().document);
  const media=snapshot.boards.P.assets[card.id];
  assert.equal(media.storage,"sidecar");
  assert.equal(media.sha256,sha);
  assert.equal(media.byteSize,bytes.length);
  assert.equal(Object.hasOwn(media,"dataUrl"),false,"Persistent SQLite snapshots must not embed attachment bytes.");
  assert.equal(snapshot.boards.P.assets[charsetCard.id].mimeType,"text/plain","Existing charset parameters should survive migration.");
  assert.deepEqual(fsSync.readFileSync(path.join(db+".assets",sha)),bytes);
  const page=store.read("P",D.parse(`asset ${card.id}@1 0`),{board:"P",permission:"read",assets:true});
  assert.deepEqual(Buffer.from(page.data_base64,"base64"),bytes.subarray(0,24576));
  assert.equal(store.read("P",D.parse(`asset ${charsetCard.id}@1 0`),{board:"P",permission:"read",assets:true}).media_type,"text/plain");
  assert.throws(()=>store.read("P",D.parse(`asset ${card.id}@1 24576`),{board:"P",permission:"read",assets:false}),/原件的权限/);
  assert.throws(()=>store.read("P",D.parse(`asset ${card.id}@2 24576`),{board:"P",permission:"read",assets:true}),/版本已变化/);
  store.close();
  assert.equal(store.assetHandles.size,0,"Closing the store must release cached file handles.");

  store=new Store(db);
  try{
    const reopened=store.load();
    assert.ok(store.assetHandles.size<=8,"Startup verification must keep a bounded number of handles.");
    assert.equal(reopened.state.boards.P.assets[card.id].dataUrl,"data:application/octet-stream;base64,"+bytes.toString("base64"));
    const full=store.read("P",D.parse(`asset ${card.id}@1 24576`),{board:"P",permission:"read",assets:true});
    assert.deepEqual(Buffer.from(full.data_base64,"base64"),bytes.subarray(24576));
    assert.equal(full.next_offset,null);
    const nextState=reopened.state;
    M.removeCard(nextState.boards.P,card.id);
    delete nextState.boards.P.assets[card.id];
    store.replace(reopened.generation,nextState);
    assert.ok(fsSync.existsSync(path.join(db+".assets",sha)),"An attachment referenced by a recovery point must be retained.");
  }finally{store.close();}

  const raw=new DatabaseSync(db);
  raw.prepare("UPDATE snapshot SET document=? WHERE id=1").run("null");
  raw.close();
  store=new Store(db);
  try{
    const recovered=store.load();
    assert.ok(recovered.state.boards.P.cards.some(item=>item.id===card.id),"A valid recovery point must restore its attachment card.");
    assert.equal(recovered.state.boards.P.assets[card.id].dataUrl,"data:application/octet-stream;base64,"+bytes.toString("base64"));
    assert.equal(store.sql("SELECT document FROM damaged_snapshot WHERE id=1").get().document,"null");
  }finally{store.close();}

  const gcDb=db+"-gc", collected=new Store(gcDb);
  try{
    let current=collected.load();
    const gcCard=M.append(current.state.boards.P,{kind:"file",title:"待回收原件",filename:"gc.bin",
      dataUrl:"data:application/octet-stream;base64,"+bytes.toString("base64")});
    collected.replace(current.generation,current.state);
    const gcSnapshot=JSON.parse(collected.sql("SELECT document FROM snapshot WHERE id=1").get().document);
    const gcSha=gcSnapshot.boards.P.assets[gcCard.id].sha256;
    current=collected.load();
    M.removeCard(current.state.boards.P,gcCard.id);
    delete current.state.boards.P.assets[gcCard.id];
    collected.replace(current.generation,current.state);
    for(let index=0;index<4;index++){
      current=collected.load();
      collected.replace(current.generation,current.state);
    }
    assert.equal(fsSync.existsSync(path.join(gcDb+".assets",gcSha)),false,"Unreferenced attachments should be collected after recovery points expire.");
  }finally{collected.close();}
  console.log("PASS desktop attachment sidecars: SQLite metadata only, verified MCP paging, restart hydration, recovery retention, and safe collection");
}

function verifyAssetHandleLimits(db){
  const store=new Store(db);
  try{
    const {state,generation}=store.load(),created=[];
    for(let index=0;index<10;index++){
      const byte=Buffer.alloc(4096,index+1);
      const card=M.append(state.boards.P,{kind:"file",title:"缓存夹具 "+index,filename:"fixture-"+index+".bin",
        dataUrl:"data:application/octet-stream;base64,"+byte.toString("base64")});
      created.push({card,sha:createHash("sha256").update(byte).digest("hex"),size:byte.length});
    }
    assert.equal(store.replace(generation,state).generation,generation+1);
    for(const entry of created)store.verifySidecar(entry.sha,entry.size);
    assert.equal(store.assetHandles.size,8,"The LRU cache must cap open sidecar handles at eight.");
    assert.ok([...store.assetHandles.values()].every(entry=>!Buffer.isBuffer(entry.bytes)),"The cache must retain handles, never whole attachment payloads.");
    store.verifySidecar(created[0].sha,created[0].size);
    assert.equal(store.assetHandles.size,8,"Reading an evicted item must replace the least recently used handle.");
    store.evictExpiredAssetHandles(Date.now()+120001);
    assert.equal(store.assetHandles.size,0,"Idle cached handles must expire and close.");
  }finally{store.close();}

  const corruptDb=db+"-corrupt",corrupt=new Store(corruptDb);
  let replacementMode="path-identity";
  try{
    const {state,generation}=corrupt.load(),content=Buffer.from("validated before tamper");
    const card=M.append(state.boards.P,{kind:"file",title:"篡改检测",filename:"tamper.txt",
      dataUrl:"data:text/plain;base64,"+content.toString("base64")});
    corrupt.replace(generation,state);
    const media=JSON.parse(corrupt.sql("SELECT document FROM snapshot WHERE id=1").get().document).boards.P.assets[card.id];
    corrupt.verifySidecar(media.sha256,media.byteSize);
    const target=path.join(corrupt.assetRoot,media.sha256);
    const displaced=target+".displaced",replacement=target+".replacement",tampered=Buffer.alloc(content.length,0x58);
    fsSync.writeFileSync(replacement,tampered);
    try{
      fsSync.renameSync(target,displaced);
      fsSync.renameSync(replacement,target);
      assert.throws(()=>corrupt.readSidecarRange(media.sha256,media.byteSize,0,content.length),/SHA-256|变化/,
        "Replacing a cached sidecar path must not return bytes from the stale handle.");
    }catch(error){
      if(error.code!=="EPERM"&&error.code!=="EBUSY"&&error.code!=="EACCES")throw error;
      if(!fsSync.existsSync(target)&&fsSync.existsSync(displaced))fsSync.renameSync(displaced,target);
      if(fsSync.existsSync(replacement))fsSync.unlinkSync(replacement);
      corrupt.closeAssetHandle(media.sha256);
      fsSync.writeFileSync(target,tampered);
      fsSync.utimesSync(target,new Date("2035-01-01T00:00:00.000Z"),new Date("2035-01-01T00:00:00.000Z"));
      replacementMode="platform-disallows-open-path-swap; checked-in-place-corruption";
    }
    assert.ok(replacementMode.length>0);
    assert.throws(()=>corrupt.readSidecarRange(media.sha256,media.byteSize,0,content.length),/SHA-256|变化/,
      "Changing a cached sidecar must be detected before modified bytes are returned.");
  }finally{corrupt.close();}
  console.log("PASS bounded sidecar handle cache: LRU cap, expiry, close, "+replacementMode+" replacement, and corruption detection");
}

function verifyAssetCacheFallback(db){
  const prior=process.env.SAGER_ASSET_CACHE;
  process.env.SAGER_ASSET_CACHE="0";
  const store=new Store(db);
  try{
    const {state,generation}=store.load();
    const content=Buffer.alloc(32771,0x43);
    const card=M.append(state.boards.P,{kind:"file",title:"逐页校验回退",filename:"fallback.txt",
      dataUrl:"data:application/octet-stream;base64,"+content.toString("base64")});
    store.replace(generation,state);
    const page=store.read("P",D.parse(`asset ${card.id}@${card.rev} 0`),{board:"P",permission:"read",assets:true});
    assert.deepEqual(Buffer.from(page.data_base64,"base64"),content.subarray(0,24576));
    const media=JSON.parse(store.sql("SELECT document FROM snapshot WHERE id=1").get().document).boards.P.assets[card.id];
    const altered=Buffer.from(content);altered[0]^=0xff;
    fsSync.writeFileSync(path.join(store.assetRoot,media.sha256),altered);
    assert.throws(()=>store.read("P",D.parse(`asset ${card.id}@${card.rev} 24576`),{board:"P",permission:"read",assets:true}),/SHA-256/,
      "The fallback must hash again before serving the next page.");
    assert.equal(store.assetHandles.size,0,"The fallback mode must hash each page without retaining file handles.");
  }finally{
    store.close();
    if(prior===undefined)delete process.env.SAGER_ASSET_CACHE;
    else process.env.SAGER_ASSET_CACHE=prior;
  }
  console.log("PASS SAGER_ASSET_CACHE=0 compatibility fallback");
}

async function verifyLibraryScopes(open,stateURL,headers){
  const snapshot=await (await fetch(stateURL,{headers})).json();
  const {state}=snapshot;
  const folder=L.create(state,{kind:"folder",name:"项目甲"});
  const other=L.create(state,{kind:"folder",name:"项目乙"});
  const foreign=L.create(state,{kind:"document",name:"未授权访谈",parent:other.id});
  const foreignNote=M.getCard(state.boards[foreign.id],foreign.primary);
  foreignNote.body="首发访谈的外部内容不能泄露";
  const binary=Buffer.alloc(24650,66);
  const file=L.create(state,{kind:"file",name:"现场资料",parent:folder.id,
    asset:{kind:"file",title:"现场资料",filename:"source.bin",dataUrl:"data:application/octet-stream;base64,"+binary.toString("base64")}});
  assert.equal((await fetch(stateURL,{method:"PUT",headers,body:JSON.stringify(snapshot)})).status,200);
  const wide=await open(["--library"],"read","research");
  const reader=await open(["--folder",folder.id],"read","folder-reader");
  const assistant=await open(["--folder",folder.id,"--assets","--manage"],"edit","folder-editor");
  assert.deepEqual(reader.list,["sager_library","sager_read"]);
  const catalogue=await reader.call("sager_library",{});
  assert.deepEqual(catalogue.items.map(item=>item.id).sort(),[folder.id,file.id].sort());
  assert.ok((await wide.call("sager_library",{})).items.some(item=>item.id===foreign.id));
  assert.equal((await reader.call("sager_library",{query:"外部内容"})).hits.length,0);
  assert.ok((await wide.call("sager_library",{query:"外部内容"})).hits.some(item=>item.board_id===foreign.id));
  await assert.rejects(reader.call("sager_read",{board_id:foreign.id,command:"outline"}),/获准/);
  await assert.rejects(reader.call("sager_read",{board_id:file.id,command:"asset "+file.primary+"@1"}),/原件.*权限/);
  const bytes=[];let offset=0;
  do{
    const chunk=await assistant.call("sager_read",{board_id:file.id,command:`asset ${file.primary}@1 ${offset}`});
    assert.equal(chunk.total_bytes,binary.length);bytes.push(Buffer.from(chunk.data_base64,"base64"));offset=chunk.next_offset;
  }while(offset!==null);
  assert.deepEqual(Buffer.concat(bytes),binary);
  const create={op:"create",kind:"document",name:"首发访谈",tags:["结论"],text:"## 访谈\n\n需要复核首发访谈的证据。",
    library_rev:catalogue.library_rev,request_id:"new-doc"};
  const doc=await assistant.call("sager_organize",create);
  assert.deepEqual(await assistant.call("sager_organize",create),doc);
  await assert.rejects(assistant.call("sager_organize",{...create,request_id:"new-stale"}),/目录已更新/);
  await assert.rejects(assistant.call("sager_organize",{op:"update",id:doc.id,parent_id:other.id,
    library_rev:doc.library_rev,request_id:"out-of-scope"}),/范围/);
  const context=await assistant.call("sager_read",{board_id:doc.id,command:"context 8"});
  assert.equal(context.cards[0].ref,doc.primary_id+"@1");
  assert.match(context.cards[0].excerpt,/复核首发访谈/);
  await assistant.call("sager_write",{board_id:doc.id,command:`edit ${doc.primary_id}@1 {"text":"确认首发访谈内容。"}`,request_id:"write-doc"});
  assert.ok((await reader.call("sager_library",{query:"确认首发",tag:"结论"})).hits.some(item=>item.board_id===doc.id));
  const external=source=>`edit ${doc.primary_id}@2 `+JSON.stringify({refs:[{board_id:source.id,id:source.primary,rev:1}]});
  await assert.rejects(assistant.call("sager_write",{board_id:doc.id,command:external(foreign),request_id:"foreign-ref"}),/未获授权/);
  await assistant.call("sager_write",{board_id:doc.id,command:external(file),request_id:"allowed-ref"});
  const cited=await reader.call("sager_read",{board_id:doc.id,command:`open ${doc.primary_id}@3`});
  assert.equal(cited.external_refs[0].board_id,file.id);
  const latest=await (await fetch(stateURL,{headers})).json();
  L.archive(latest.state,doc.id);
  assert.equal((await fetch(stateURL,{method:"PUT",headers,body:JSON.stringify(latest)})).status,200);
  await assert.rejects(assistant.call("sager_read",{board_id:doc.id,command:"outline"}),/获准/);
  const history=await (await fetch(new URL("/api/checkpoints",stateURL),{headers})).json();
  assert.ok(history.items.length>0&&history.items.length<=3);
  console.log("PASS library MCP: folder scopes, tagged cross-resource search, paged originals, context, management revisions, and trash privacy");
}

async function verifySelections({url,headers,stateURL,reader,writer,outside,arranger}){
  const endpoint=new URL("/api/selection",url);
  const getState=async()=>await (await fetch(stateURL,{headers})).json();
  const saveState=async value=>assert.equal((await fetch(stateURL,{method:"PUT",headers,body:JSON.stringify(value)})).status,200);
  const basis=await getState();
  const board=basis.state.boards.P;
  const first=M.append(board,{kind:"note",title:"选中的第一张",body:"保留原文"});
  const second=M.append(board,{kind:"note",title:"选中的第二张",body:"统一术语"});
  const third=M.append(board,{kind:"note",title:"未选中的卡片",body:"维持原样"});
  await saveState(basis);
  const request=S.requestFor(basis.state,"P",new Set([first.id,second.id]),"调换顺序并统一术语");
  const egressState=JSON.parse(JSON.stringify(basis.state));
  const egressCard=egressState.boards.P.cards.find(item=>item.id===first.id);
  Object.assign(egressCard,{filename:"private-original.wav",url:"https://private.example/source",opaqueFutureField:"opaque-private-field"});
  const egressContext=S.context(egressState,request,{canReadBoard:()=>true});
  const egressItem=egressContext.cards.find(item=>item.id===first.id);
  for(const field of ["filename","url","opaqueFutureField"]){
    assert.equal(Object.hasOwn(egressItem,field),false,"Agent context must omit "+field);
  }
  async function create(input=request){
    const response=await fetch(endpoint,{method:"POST",headers,body:JSON.stringify(input)});
    assert.equal(response.status,200);
    return (await response.json()).id;
  }
  const task_id=await create();
  const read={op:"read",task_id};
  assert.equal((await fetch(endpoint+"?id="+task_id)).status,403);
  await assert.rejects(reader.call("sager_selection",read),/unavailable/);
  await assert.rejects(outside.call("sager_selection",read),/获准访问/);
  const context=await writer.call("sager_selection",read);
  assert.deepEqual(context.cards.map(item=>item.id),[first.id,second.id]);
  assert.equal(context.prompt,request.prompt);
  const patch={format:"sagernote.selection-edit",version:1,board_id:"P",
    changes:[{id:first.id,rev:1,text:"术语已统一。"}],
    flow:{rev:request.flow_rev,order:[second.id,first.id],links:[{from:second.id,to:first.id}]}};
  const apply={op:"apply",task_id,patch};
  await assert.rejects(writer.call("sager_selection",apply),/没有调整/);
  await assert.rejects(arranger.call("sager_selection",{...apply,patch:{...patch,changes:[...patch.changes,{id:third.id,rev:1,title:"越界"}]}}),/未选中/);
  assert.equal((await writer.call("sager_read","open "+first.id+"@1")).text,"保留原文");
  const cancelled=await create();
  assert.equal((await (await fetch(endpoint+"?id="+cancelled,{method:"DELETE",headers})).json()).status,"closed");
  await assert.rejects(writer.call("sager_selection",{...read,task_id:cancelled}),/请求已取消/);
  const result=await arranger.call("sager_selection",apply);
  assert.deepEqual(result.changed,[{id:first.id,rev:2}]);
  assert.deepEqual(await arranger.call("sager_selection",apply),result);
  await assert.rejects(arranger.call("sager_selection",{...apply,patch:{...patch,changes:[]}}),/已.*写入/);
  const confirmed=await (await fetch(endpoint+"?id="+task_id,{headers})).json();
  assert.equal(confirmed.status,"applied");
  assert.equal((await writer.call("sager_read","open "+first.id+"@2")).text,"术语已统一。");
  assert.equal((await writer.call("sager_read","open "+third.id+"@1")).text,"维持原样");
  const current=await getState();
  const currentBoard=current.state.boards.P;
  assert.deepEqual(currentBoard.flow.order.slice(-3),[second.id,first.id,third.id]);
  const stale=await create(S.requestFor(current.state,"P",new Set([second.id]),"改成行动项"));
  M.saveNote(currentBoard,{id:second.id,rev:1,body:"用户刚修改。",title:second.title,refs:[]});
  await saveState(current);
  await assert.rejects(arranger.call("sager_selection",{op:"apply",task_id:stale,patch:{...patch,flow:undefined,
    changes:[{id:second.id,rev:1,text:"覆盖新内容"}]}}),/卡片已更新/);
  assert.equal((await writer.call("sager_read","open "+second.id+"@2")).text,"用户刚修改。");
  console.log("PASS selection MCP: scoped originals, allowed flow, atomic rejection, replay, cancellation and stale versions");
}

async function browserFlow(url){
  const {chromium,webkit,devices}=require(process.env.PLAYWRIGHT_MODULE||"playwright");
  const useWebKit=process.env.SAGER_ENGINE==="WebKit";
  const browserType=useWebKit?webkit:chromium;
  const launchOptions=!useWebKit&&process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{};
  const browser=await browserType.launch(launchOptions);
  let client;
  try{
    const page=await browser.newPage({...devices["iPhone 13"]}), sheet=page.locator("#sheet");
    await page.goto(url);
    await page.locator("#board-screen").waitFor({state:"visible"});
    await page.locator("#bottom-nav").getByRole("button",{name:"资料库",exact:true}).tap();
    await page.getByRole("button",{name:"资料库菜单"}).tap();
    await sheet.getByRole("button",{name:"设置",exact:true}).tap();
    await sheet.getByRole("button",{name:"连接 Agent"}).tap();
    await sheet.getByLabel("访问范围").selectOption("library");
    await page.waitForFunction(()=>document.querySelector("#bridge-value").value.includes('"--library"'));
    await sheet.getByLabel("访问范围").selectOption("board");
    await sheet.getByLabel("卡片权限").selectOption("edit");
    await sheet.getByLabel("允许调整顺序和连线").check();
    await page.waitForFunction(()=>document.querySelector("#bridge-value").value.includes('"--arrange"'));
    const {command,args}=JSON.parse(await sheet.getByLabel("MCP 配置").inputValue()).mcpServers.sagernote;
    assert.equal(args[args.indexOf("--board")+1],"A");
    client=await connect(command,args);
    assert.ok(client.list.includes("sager_arrange"));
    await sheet.getByRole("button",{name:"关闭"}).tap();
    await page.locator("#bottom-nav").getByRole("button",{name:"画板",exact:true}).tap();
    const write='add {"kind":"summary","title":"MCP 当场写入","text":"画板读到这条证据。","refs":["e_12@1"]}';
    const item=await client.call("sager_write",write,"web-first");
    await page.getByRole("button",{name:"查看更新"}).tap();
    assert.match(await sheet.innerText(),/MCP 当场写入/);
    await sheet.getByRole("button",{name:/01:42/}).tap();
    assert.match(await sheet.innerText(),/我得回列表看有没有交上去/);
    await sheet.getByRole("button",{name:"关闭"}).tap();
    await sheet.getByRole("button",{name:"关闭"}).tap();
    const edit='edit '+item.id+'@1 {"text":"画板读到更新后的证据。"}';
    await client.call("sager_write",edit,"web-second");
    await page.getByRole("button",{name:"查看更新"}).tap();
    assert.match(await sheet.innerText(),/更新后的证据/);
    await sheet.getByRole("button",{name:"关闭"}).tap();
    const {flow_rev,seq}=await client.call("sager_read","outline 8");
    const linked=await client.call("sager_arrange","link e_12 e_13 @"+flow_rev,"new-link");
    await assert.rejects(client.call("sager_arrange","sort @"+flow_rev,"stale-flow"),/顺序或连线已更新/);
    await assert.rejects(client.call("sager_arrange","link e_13 e_12 @"+linked.flow_rev,"cycle"),/循环/);
    const changed=await client.call("sager_arrange","sort @"+linked.flow_rev,"sort");
    assert.equal(changed.seq,seq);
    assert.equal((await client.call("sager_read","open e_13@1")).before[0],"e_12");
    await page.locator('.flow-edge[data-from="e_12"][data-to="e_13"]').waitFor({state:"attached"});
    const rows=await page.locator(".flow-card").evaluateAll(cards=>cards.map(card=>card.dataset.id));
    assert.ok(rows.indexOf("e_12")<rows.indexOf("e_13"));
    assert.ok(rows.indexOf("e_13")<rows.indexOf("n_11"));
    await client.call("sager_arrange","unlink e_12 e_13 @"+changed.flow_rev,"remove-link");
    await page.locator('.flow-edge[data-from="e_12"][data-to="e_13"]').waitFor({state:"detached"});
    await page.locator("#bottom-nav").getByRole("button",{name:"添加",exact:true}).tap();
    await sheet.getByRole("button",{name:"写文字"}).tap();
    await page.locator("#quick-body").fill("屏幕端盖章测试");
    await page.locator("#quick-text").getByRole("button",{name:"添加",exact:true}).tap();
    await page.waitForFunction(()=>[...document.querySelectorAll(".storage-label")].some(node=>node.textContent==="已保存到本机画板"));
    assert.equal((await client.call("sager_read",'find "盖章" 5')).cards.length,1);
    console.log("PASS browser + MCP: add/edit with sources, authorize and arrange links and order, refresh in browser, and immediately search browser writes");
    await page.getByRole("button",{name:"选择卡片"}).tap();
    await page.locator('.card[data-id="n_10"]').tap();
    await page.locator("#agent-selection").tap();
    await sheet.getByLabel("想改什么？").fill("把访谈结论改成可执行的下一步。");
    await sheet.getByRole("button",{name:"生成请求"}).tap();
    await sheet.getByLabel("Agent 指令").waitFor();
    const task_id=(await sheet.getByLabel("Agent 指令").inputValue()).match(/sel_[a-f0-9]{36}/)[0];
    const task=await client.call("sager_selection",{op:"read",task_id});
    assert.match(task.prompt,/可执行的下一步/);
    assert.deepEqual(task.cards.map(card=>card.id),["n_10"]);
    await client.call("sager_selection",{op:"apply",task_id,patch:{
      format:"sagernote.selection-edit",version:1,board_id:task.board_id,
      changes:[{id:"n_10",rev:task.cards[0].rev,text:"## 下一步\n\n复测提交状态提示。"}]}});
    await sheet.getByText(/Agent 已保存修改。/).waitFor();
    await sheet.getByRole("button",{name:"回到画板"}).tap();
    await page.locator('.card[data-id="n_10"]').tap();
    assert.match(await sheet.locator(".read-copy").innerText(),/复测提交状态提示/);
    assert.ok((await sheet.locator(".reader-sources .ref-preview").count())>0);
    console.log("PASS selection handoff from phone UI to local MCP and back to the original card");
  }finally{if(client)await client.close();await browser.close();}
}

async function main(){
  verifyCrossResourcePermissions();
  verifyMigration();
  verifyAdjacentMoveAvailability();
  const temp=await fs.mkdtemp(path.join(os.tmpdir(),"sager-bridge-test-"));
  verifyLegacyDatabase(path.join(temp,"legacy.sqlite"));
  verifyRecovery(path.join(temp,"recovery.sqlite"));
  verifyAssetSidecars(path.join(temp,"assets.sqlite"));
  verifyAssetHandleLimits(path.join(temp,"asset-cache.sqlite"));
  verifyAssetCacheFallback(path.join(temp,"asset-cache-fallback.sqlite"));
  const db=path.join(temp,"canvas.sqlite");
  const server=localProcess(["serve","--db",db,"--port","0"]);
  const clients=[];
  try{
    const lines=createInterface({input:server.stdout});
    const [line]=await Promise.race([once(lines,"line"),once(server,"exit").then(()=>{throw new Error("Bridge did not start.");})]);
    const url=line.split(" ").at(-1);
    const page=await (await fetch(url)).text();
    const session=page.match(/name="sager-bridge" content="([^"]+)"/)[1];
    const headers={"Content-Type":"application/json","X-Sager-Session":session};
    const stateURL=new URL("/api/state",url);
    assert.equal((await fetch(stateURL)).status,403);
    assert.equal((await fetch(stateURL,{headers:{...headers,Origin:"https://example.org"}})).status,403);
    const initial=await (await fetch(stateURL,{headers})).json();
    assert.equal((await fetch(stateURL+"?after="+initial.generation,{headers})).status,304);
    async function open(board,permission,client) {
      const processClient=await connect(process.execPath,[entry,"mcp","--db",db,"--board",board,"--permission",permission,"--client",client]);
      clients.push(processClient);
      return processClient;
    }
    const reader=await open("P","read","reader"), writer=await open("P","edit","cursor");
    assert.deepEqual(reader.list,["sager_read"]);
    assert.deepEqual(writer.list,["sager_read","sager_write","sager_selection"]);
    await assert.rejects(reader.call("sager_write",'add {}',"denied"),/unavailable/);
    await assert.rejects(reader.call("sager_read","open e_12@1"),/找不到/);
    assert.equal((await writer.call("sager_read","type sager.observation@1")).type.fields.length,3);
    const add='add {"kind":"custom","title":"现场测试","type":"sager.observation@1","values":{"finding":"通道堆放","verified":false}}';
    const first=await writer.call("sager_write",add,"same");
    assert.deepEqual(await writer.call("sager_write",add,"same"),first);
    await assert.rejects(writer.call("sager_write",add.replace("通道堆放","空地"),"same"),/同一个/);
    const before=await reader.call("sager_read",'find "通道" 5');
    assert.equal(before.cards[0].id,first.id+"@1");
    const edit='edit '+first.id+'@1 {"values":{"finding":"通道疏通","verified":true}}';
    const next=await writer.call("sager_write",edit,"update");
    assert.equal(next.rev,2);
    await assert.rejects(writer.call("sager_write",edit,"stale"),/卡片已更新/);
    const other=await open("P","edit","vendor");
    await assert.rejects(other.call("sager_write",edit.replace("@1","@2"),"owned"),/只能编辑/);
    const still=await reader.call("sager_read",'find "堆放" 5');
    assert.equal(still.cards.length,0);
    assert.equal((await reader.call("sager_read",'find "疏通" 5')).cards[0].id,first.id+"@2");
    assert.equal((await fetch(stateURL,{method:"PUT",headers,body:JSON.stringify(initial)})).status,409);
    const latest=await (await fetch(stateURL,{headers})).json();
    assert.equal(latest.state.boards.P.cards[0].values.verified,true);
    assert.equal(latest.state.boards.P.cards.length,1);
    const seq=next.seq;
    latest.state.boards.P.layout[first.id].x+=49;
    assert.equal((await fetch(stateURL,{method:"PUT",headers,body:JSON.stringify(latest)})).status,200);
    assert.equal((await reader.call("sager_read","outline")).seq,seq);

    const text="长内容🚉".repeat(3000)+"末尾片段";
    const snapshot=await (await fetch(stateURL,{headers})).json();
    const node=M.append(snapshot.state.boards.P,{kind:"note",title:"长卡片",body:text});
    assert.equal((await fetch(stateURL,{method:"PUT",headers,body:JSON.stringify(snapshot)})).status,200);
    assert.equal((await reader.call("sager_read",'find "末尾" 5')).cards[0].id,node.id+"@1");
    let loaded="", offset=0;
    do {
      const chunk=await reader.call("sager_read","open "+node.id+"@1 "+offset);
      assert.ok(Buffer.byteLength(chunk.text)<=2400);
      loaded+=chunk.text; offset=chunk.next_offset;
    }while(offset!==null);
    assert.equal(loaded,text);
    const markdown="    keep indentation\n\n## 下一步\n\n- [ ] 回查来源\n";
    const markdownCard=await writer.call("sager_write","add "+JSON.stringify({kind:"note",title:"Markdown 原文",text:markdown}),"markdown");
    assert.equal((await reader.call("sager_read","open "+markdownCard.id+"@1")).text,markdown);
    await verifyLibraryScopes(async(scope,permission,client)=>{
      const connection=await connect(process.execPath,[entry,"mcp","--db",db,...scope,"--permission",permission,"--client",client]);
      clients.push(connection);return connection;
    },stateURL,headers);
    const outside=await open("A","edit","other-board");
    const arranger=await connect(process.execPath,[entry,"mcp","--db",db,"--board","P","--permission","edit","--client","arranger","--arrange"]);
    clients.push(arranger);
    await verifySelections({url,headers,stateURL,reader,writer,outside,arranger});
    console.log("PASS migration, real MCP stdio, scoped read/edit, retry, immediate FTS, byte paging, and conflict-safe shared state");
    if(process.argv.includes("--browser"))await browserFlow(url);
  }finally{
    await Promise.all(clients.map(client=>client.close()));
    if(server.exitCode===null&&server.signalCode===null){const done=once(server,"exit");server.kill();await done;}
    await fs.rm(temp,{recursive:true,force:true});
  }
}

main().catch(error=>{console.error(error);process.exitCode=1;});
