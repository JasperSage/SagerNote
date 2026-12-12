"use strict";

const {DatabaseSync}=require("node:sqlite");
const {createHash,randomBytes}=require("node:crypto");
const fs=require("node:fs");
const path=require("node:path");
const C=require("../../packages/canvas/canvas.js");
const D=require("../../packages/canvas/commands.js");
const F=require("../../packages/canvas/flow.js");
const M=require("../../packages/canvas/model.js");
const L=require("../../packages/canvas/library.js");
const S=require("../../packages/canvas/selection.js");

const schema = [
  "CREATE TABLE IF NOT EXISTS snapshot (id INTEGER PRIMARY KEY CHECK(id=1), generation INTEGER, document TEXT)",
  "CREATE TABLE IF NOT EXISTS library_catalog (id INTEGER PRIMARY KEY CHECK(id=1), document TEXT)",
  "CREATE TABLE IF NOT EXISTS checkpoints (generation INTEGER PRIMARY KEY, saved_at INTEGER, document TEXT)",
  "CREATE TABLE IF NOT EXISTS damaged_snapshot (id INTEGER PRIMARY KEY CHECK(id=1), generation INTEGER, document TEXT)",
  "CREATE TABLE IF NOT EXISTS canvases (id TEXT PRIMARY KEY, title TEXT, seq INTEGER, types TEXT)",
  "CREATE TABLE IF NOT EXISTS canvas_flow (board TEXT PRIMARY KEY, document TEXT)",
  "CREATE TABLE IF NOT EXISTS nodes (rowid INTEGER PRIMARY KEY, board TEXT, id TEXT, title TEXT, payload TEXT, plain TEXT, UNIQUE(board,id))",
  "CREATE VIRTUAL TABLE IF NOT EXISTS search USING fts5(scope, tokens)",
  "CREATE TABLE IF NOT EXISTS receipts (board TEXT, client TEXT, request_id TEXT, command TEXT, response TEXT, PRIMARY KEY(board,client,request_id))",
  "CREATE TABLE IF NOT EXISTS selection_requests (id TEXT PRIMARY KEY, board TEXT NOT NULL, request TEXT NOT NULL, expires INTEGER NOT NULL, applied_by TEXT, patch TEXT, response TEXT)"
].join(";\n");

const cardRef = item => item.id+"@"+item.rev;
const historyLimit=3;
const assetChunk=24576;
const assetReadChunk=64*1024;
const maxAssetBytes=8*1024*1024;
const maxAssetHandles=8;
const assetHandleTtlMs=2*60*1000;
const assetHash=/^[a-f0-9]{64}$/;
const assetMime=/^[a-z0-9][a-z0-9.+-]*\/[a-z0-9][a-z0-9.+-]*$/;
const assetIdentity=stat=>[stat.dev,stat.ino,stat.size,stat.mtimeNs,stat.ctimeNs,stat.mode].map(String).join(":");
function lens(item) {
  const { id, rev, kind, title, refs, type, values, anchor, assetId, filename }=item;
  return { id, rev, kind, title, refs, type, values, anchor, assetId, filename };
}

class Store {
  constructor(dbPath, seed) {
    this.dbPath=dbPath;
    this.assetRoot=dbPath!==":memory:"?dbPath+".assets":null;
    this.assetCacheEnabled=process.env.SAGER_ASSET_CACHE!=="0";
    this.assetHandles=new Map();
    this.assetExpiryTimer=null;
    this.db=new DatabaseSync(dbPath);
    try{
      this.db.exec("PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL;");
      this.db.exec(schema);
      this.transaction(true,()=>{
        const existing=this.sql("SELECT generation, document FROM snapshot WHERE id=1").get();
        if(existing && seed)throw new Error("请为导入选择一个新数据库文件。");
        if(existing){this.upgrade(existing);return;}
        const backup=seed?L.unpack(seed):null;
        const state=backup?.kind==="library"?backup.state:M.fresh();
        if(backup?.kind==="canvas"){
          state.boards.P=backup.board;state.library.entries.P.name=backup.board.title;state.current="P";
        }
        this.save(1,state);
      });
      this.cleanAssetStaging();
      this.gcAssets();
    }catch(error){
      this.closeAssetHandles();
      try{this.db.close();}catch{}
      throw error;
    }
  }

  sql(query) {return this.db.prepare(query);}
  close(){this.closeAssetHandles();this.db.close();}

  upgrade(existing){
    let source, state, recovered=false;
    try{
      source=JSON.parse(existing.document);
      if(source==null)throw new Error("本机资料库记录为空。");
      state=M.restore(source);
      this.verifyAssets(state);
    }
    catch(error){
      if(error.code==="SAGER_VERSION")throw error;
      for(const checkpoint of this.sql("SELECT document FROM checkpoints ORDER BY generation DESC").all()){
        try{const prior=JSON.parse(checkpoint.document);if(prior!=null){state=M.restore(prior);this.verifyAssets(state);recovered=true;break;}}
        catch{ /* Try the next checkpoint. */ }
      }
      if(!state)throw error;
    }
    const files=Object.keys(state.boards).length;
    const flows=this.sql("SELECT COUNT(*) AS count FROM canvas_flow").get().count;
    const catalog=this.sql("SELECT 1 FROM library_catalog WHERE id=1").get();
    const migrateInline=this.hasInlineAssets(state);
    if(recovered||flows!==files||!catalog||migrateInline||existing.document!==JSON.stringify(state)){
      if(recovered)this.sql("INSERT OR REPLACE INTO damaged_snapshot VALUES(1,?,?)").run(existing.generation,existing.document);
      this.save(existing.generation+1,state,{checkpoint:!recovered});
    }
  }

  transaction(write, run) {
    this.db.exec(write?"BEGIN IMMEDIATE":"BEGIN");
    try {
      const result=run();
      this.db.exec("COMMIT");
      if(write)this.gcAssets();
      return result;
    } catch(error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }

  generation() {
    return this.sql("SELECT generation FROM snapshot WHERE id=1").get().generation;
  }

  load() {
    const {generation, document}=this.sql("SELECT generation,document FROM snapshot WHERE id=1").get();
    return {generation,state:this.hydrateAssets(M.restore(JSON.parse(document)))};
  }

  save(generation,state,{checkpoint=true}={}) {
    this.prepareAssets(state);
    L.check(state);
    if(checkpoint){
      this.sql("INSERT OR REPLACE INTO checkpoints SELECT generation, ?, document FROM snapshot WHERE id=1").run(Date.now());
      this.sql("DELETE FROM checkpoints WHERE generation NOT IN (SELECT generation FROM checkpoints ORDER BY generation DESC LIMIT ?)").run(historyLimit);
    }
    for(const [id,board] of Object.entries(state.boards)){
      this.index(id,board);
      this.sql("INSERT OR REPLACE INTO canvas_flow VALUES(?,?)").run(id,JSON.stringify(board.flow));
    }
    this.sql("INSERT OR REPLACE INTO library_catalog VALUES(1,?)").run(JSON.stringify(state.library));
    this.sql("INSERT OR REPLACE INTO snapshot VALUES (1,?,?)").run(generation,JSON.stringify(state));
  }

  ensureAssetDirectories(){
    if(!this.assetRoot)return null;
    const staging=path.join(this.assetRoot,"staging");
    for(const directory of [this.assetRoot,staging]){
      try{fs.mkdirSync(directory,{mode:0o700});}
      catch(error){if(error.code!=="EEXIST")throw new Error("无法创建附件侧车目录："+error.message);}
      let stat;
      try{stat=fs.lstatSync(directory);}catch(error){throw new Error("无法检查附件侧车目录："+error.message);}
      if(!stat.isDirectory()||stat.isSymbolicLink())throw new Error("附件侧车目录不是安全的普通目录。");
      if(process.platform!=="win32")try{fs.chmodSync(directory,0o700);}catch(error){throw new Error("无法限制附件侧车目录权限："+error.message);}
    }
    return staging;
  }

  assetPath(sha){
    if(!this.assetRoot||!assetHash.test(sha||""))throw new Error("附件侧车摘要无效。");
    return path.join(this.assetRoot,sha);
  }

  assertAssetStat(stat,byteSize){
    if(!stat.isFile()||stat.isSymbolicLink())throw new Error("附件侧车原件不是普通文件。");
    if(!Number.isSafeInteger(byteSize)||byteSize<1||stat.size!==BigInt(byteSize)||byteSize>maxAssetBytes)
      throw new Error("附件侧车字节数校验失败。");
  }

  assetStat(target,byteSize){
    let stat;
    try{stat=fs.lstatSync(target,{bigint:true});}catch(error){throw new Error("找不到附件侧车原件："+error.message);}
    this.assertAssetStat(stat,byteSize);
    return stat;
  }

  closeAssetHandle(sha){
    const entry=this.assetHandles.get(sha);
    if(!entry)return;
    this.assetHandles.delete(sha);
    try{fs.closeSync(entry.fd);}catch{}
    if(!this.assetHandles.size&&this.assetExpiryTimer){clearTimeout(this.assetExpiryTimer);this.assetExpiryTimer=null;}
  }

  closeAssetHandles(){
    if(this.assetExpiryTimer){clearTimeout(this.assetExpiryTimer);this.assetExpiryTimer=null;}
    for(const sha of this.assetHandles.keys())this.closeAssetHandle(sha);
  }

  evictExpiredAssetHandles(now=Date.now()){
    for(const [sha,entry] of this.assetHandles){
      if(now-entry.lastUsedAt>=assetHandleTtlMs)this.closeAssetHandle(sha);
    }
    this.scheduleAssetExpiry();
  }

  scheduleAssetExpiry(){
    if(this.assetExpiryTimer||!this.assetHandles.size)return;
    const expiresAt=Math.min(...[...this.assetHandles.values()].map(entry=>entry.lastUsedAt+assetHandleTtlMs));
    this.assetExpiryTimer=setTimeout(()=>{this.assetExpiryTimer=null;this.evictExpiredAssetHandles();},Math.max(1,expiresAt-Date.now()));
    this.assetExpiryTimer.unref?.();
  }

  verifySidecar(sha,byteSize){
    const target=this.assetPath(sha);
    const cacheEnabled=this.assetCacheEnabled;
    const pathStat=this.assetStat(target,byteSize),identity=assetIdentity(pathStat);
    const cached=this.assetHandles.get(sha);
    if(!cacheEnabled)this.closeAssetHandle(sha);
    if(cacheEnabled&&cached&&cached.byteSize===byteSize&&cached.identity===identity){
      let fdStat;
      try{fdStat=fs.fstatSync(cached.fd,{bigint:true});}catch{fdStat=null;}
      if(fdStat&&fdStat.isFile()&&assetIdentity(fdStat)===identity){
        cached.lastUsedAt=Date.now();
        this.assetHandles.delete(sha);this.assetHandles.set(sha,cached);
        return cached;
      }
    }
    this.closeAssetHandle(sha);
    let fd;
    try{
      fd=fs.openSync(target,"r");
      const opened=fs.fstatSync(fd,{bigint:true}),afterOpen=this.assetStat(target,byteSize);
      if(!opened.isFile()||assetIdentity(opened)!==assetIdentity(afterOpen))
        throw new Error("附件原件在打开时发生变化，请重试。");
      const digest=createHash("sha256"),scratch=Buffer.allocUnsafe(assetReadChunk);
      let position=0;
      while(position<byteSize){
        const length=Math.min(scratch.length,byteSize-position);
        const count=fs.readSync(fd,scratch,0,length,position);
        if(count!==length)throw new Error("附件侧车原件读取不完整。");
        digest.update(scratch.subarray(0,count));position+=count;
      }
      const afterRead=fs.fstatSync(fd,{bigint:true}),afterPath=this.assetStat(target,byteSize);
      if(assetIdentity(afterRead)!==assetIdentity(opened)||assetIdentity(afterPath)!==assetIdentity(opened))
        throw new Error("附件原件在校验时发生变化，请重试。");
      if(digest.digest("hex")!==sha)throw new Error("附件侧车 SHA-256 校验失败。");
      const entry={fd,byteSize,identity:assetIdentity(opened),lastUsedAt:Date.now(),temporary:!cacheEnabled};
      fd=undefined;
      if(cacheEnabled){
        this.assetHandles.set(sha,entry);
        while(this.assetHandles.size>maxAssetHandles)this.closeAssetHandle(this.assetHandles.keys().next().value);
        this.scheduleAssetExpiry();
      }
      return entry;
    }catch(error){
      if(fd!==undefined)try{fs.closeSync(fd);}catch{}
      throw error;
    }
  }

  readSidecarRange(sha,byteSize,offset,length){
    if(!Number.isSafeInteger(offset)||offset<0||offset>byteSize||!Number.isSafeInteger(length)||length<0||length>byteSize-offset)
      throw new Error("原件位置超出范围。");
    const entry=this.verifySidecar(sha,byteSize),bytes=Buffer.allocUnsafe(length);
    try{
      const before=fs.fstatSync(entry.fd,{bigint:true});
      if(assetIdentity(before)!==entry.identity)throw new Error("附件原件在读取时发生变化，请重试。");
      let position=0;
      while(position<length){
        const count=fs.readSync(entry.fd,bytes,position,length-position,offset+position);
        if(count<=0)break;
        position+=count;
      }
      const after=fs.fstatSync(entry.fd,{bigint:true});
      if(position!==length||assetIdentity(after)!==entry.identity)
        throw new Error("附件原件在读取时发生变化，请重试。");
      if(!entry.temporary)entry.lastUsedAt=Date.now();
      return bytes;
    }catch(error){
      if(!entry.temporary)this.closeAssetHandle(sha);
      throw error;
    }finally{
      if(entry.temporary)try{fs.closeSync(entry.fd);}catch{}
    }
  }

  readSidecar(sha,byteSize,mimeType="application/octet-stream"){
    const bytes=this.readSidecarRange(sha,byteSize,0,byteSize);
    return bytes;
  }

  verifyAssets(state){
    for(const board of Object.values(state?.boards||{}))for(const asset of Object.values(board.assets||{})){
      if(asset.storage!=="sidecar")continue;
      if(!assetHash.test(asset.sha256||"")||!Number.isSafeInteger(asset.byteSize)||
        !assetMime.test((asset.mimeType||"").toLowerCase()))throw new Error("资料库含无效的附件侧车索引。");
      this.verifySidecar(asset.sha256,asset.byteSize);
    }
  }

  hasInlineAssets(state){
    for(const board of Object.values(state?.boards||{}))for(const asset of Object.values(board.assets||{})){
      if(typeof asset.dataUrl==="string"&&asset.dataUrl.length>asset.dataUrl.indexOf(",")+1)return true;
    }
    return false;
  }

  writeSidecar(sha,bytes){
    const staging=this.ensureAssetDirectories(), target=this.assetPath(sha);
    if(fs.existsSync(target)){
      const existing=this.readSidecar(sha,bytes.length);
      if(!existing.equals(bytes))throw new Error("附件摘要重复但原件内容不一致。");
      return;
    }
    const temporary=path.join(staging,"asset-stage-"+randomBytes(16).toString("hex")+".tmp");
    let fd;
    try{
      fd=fs.openSync(temporary,"wx",0o600);
      fs.writeFileSync(fd,bytes);
      fs.fsyncSync(fd);
      fs.closeSync(fd);fd=undefined;
      if(process.platform!=="win32")try{fs.chmodSync(temporary,0o600);}catch{}
      try{fs.renameSync(temporary,target);}
      catch(error){
        if(!fs.existsSync(target))throw error;
        const existing=this.readSidecar(sha,bytes.length);
        if(!existing.equals(bytes))throw new Error("附件摘要重复但原件内容不一致。");
        fs.unlinkSync(temporary);
      }
      if(process.platform!=="win32")try{const dir=fs.openSync(this.assetRoot,"r");try{fs.fsyncSync(dir);}finally{fs.closeSync(dir);}}catch{}
    }finally{
      if(fd!==undefined)try{fs.closeSync(fd);}catch{}
      if(fs.existsSync(temporary))try{fs.unlinkSync(temporary);}catch{}
    }
  }

  prepareAssets(state){
    if(!this.assetRoot)return;
    for(const board of Object.values(state?.boards||{}))for(const asset of Object.values(board.assets||{})){
      if(asset.dataUrl===undefined){
        if(asset.storage==="sidecar"){
          if(!assetHash.test(asset.sha256||"")||!Number.isSafeInteger(asset.byteSize)||
            !assetMime.test((asset.mimeType||"").toLowerCase()))throw new Error("资料库含无效的附件侧车索引。");
          this.verifySidecar(asset.sha256,asset.byteSize);
        }else if(asset.storage!==undefined)throw new Error("不支持的附件存储格式。");
        continue;
      }
      if(typeof asset.dataUrl!=="string")throw new Error("附件内容无效，未保存资料库。");
      const comma=asset.dataUrl.indexOf(","), header=comma>0&&/^data:(.*);base64$/i.exec(asset.dataUrl.slice(0,comma));
      const [declaredMime,...parameters]=header?.[1]?.split(";")||[];
      const mimeType=(declaredMime||"application/octet-stream").toLowerCase();
      if(!header||!assetMime.test(mimeType)||parameters.some(value=>! /^[a-z0-9!#$&^_.+-]+=[a-z0-9!#$&^_.+-]+$/i.test(value)))
        throw new Error("附件格式无效，未保存资料库。");
      const encoded=asset.dataUrl.slice(comma+1);
      if(encoded.length>Math.ceil(maxAssetBytes/3)*4)throw new Error("单个附件超过 8 MiB。");
      const bytes=Buffer.from(encoded,"base64");
      if(bytes.toString("base64")!==encoded)throw new Error("附件内容损坏，未保存资料库。");
      if(bytes.length>maxAssetBytes)throw new Error("单个附件超过 8 MiB。");
      if(bytes.length===0){
        delete asset.storage;delete asset.sha256;delete asset.byteSize;delete asset.localPath;
        asset.mimeType=mimeType;
        continue;
      }
      const sha=createHash("sha256").update(bytes).digest("hex");
      if(asset.storage==="sidecar"&&((asset.sha256&&asset.sha256!==sha)||
        (asset.byteSize!=null&&asset.byteSize!==bytes.length)))throw new Error("附件校验失败，未保存资料库。");
      if(asset.storage!==undefined&&asset.storage!=="sidecar")throw new Error("不支持的附件存储格式。");
      const filename=String(asset.filename||"attachment.bin");
      if(filename.length>255)throw new Error("附件文件名超过 255 个字符。");
      this.writeSidecar(sha,bytes);
      asset.storage="sidecar";asset.filename=filename;asset.mimeType=mimeType;asset.byteSize=bytes.length;asset.sha256=sha;
      delete asset.dataUrl;delete asset.blob;delete asset.localPath;
    }
  }

  hydrateAssets(state){
    if(!this.assetRoot)return state;
    for(const board of Object.values(state?.boards||{}))for(const asset of Object.values(board.assets||{})){
      if(asset.storage!=="sidecar")continue;
      const bytes=this.readSidecar(asset.sha256,asset.byteSize,asset.mimeType);
      asset.dataUrl="data:"+asset.mimeType+";base64,"+bytes.toString("base64");
    }
    return state;
  }

  cleanAssetStaging(){
    if(!this.assetRoot)return;
    try{
      const staging=this.ensureAssetDirectories();
      for(const entry of fs.readdirSync(staging,{withFileTypes:true})){
        if(!/^asset-stage-[a-f0-9]{32}\.tmp$/.test(entry.name)||!entry.isFile()||entry.isSymbolicLink())continue;
        const target=path.join(staging,entry.name),stat=fs.lstatSync(target);
        if(stat.isFile()&&!stat.isSymbolicLink())fs.unlinkSync(target);
      }
    }catch{ /* A cleanup problem must not replace the last committed library. */ }
  }

  gcAssets(){
    if(!this.assetRoot)return;
    try{
      this.ensureAssetDirectories();
      const current=this.sql("SELECT document FROM snapshot WHERE id=1").get();
      if(!current)return;
      const documents=[current.document,...this.sql("SELECT document FROM checkpoints").all().map(row=>row.document)];
      const damaged=this.sql("SELECT document FROM damaged_snapshot WHERE id=1").get();
      if(damaged)documents.push(damaged.document);
      const keep=new Set();
      for(const document of documents){
        const state=M.restore(JSON.parse(document));
        for(const board of Object.values(state.boards||{}))for(const asset of Object.values(board.assets||{})){
          if(asset.storage!=="sidecar")continue;
          if(!assetHash.test(asset.sha256||"")||!Number.isSafeInteger(asset.byteSize)||asset.byteSize<1)return;
          keep.add(asset.sha256);
        }
      }
      for(const entry of fs.readdirSync(this.assetRoot,{withFileTypes:true})){
        if(!assetHash.test(entry.name)||!entry.isFile()||entry.isSymbolicLink()||keep.has(entry.name))continue;
        const target=path.join(this.assetRoot,entry.name),stat=fs.lstatSync(target);
        if(stat.isFile()&&!stat.isSymbolicLink()){
          this.closeAssetHandle(entry.name);
          fs.unlinkSync(target);
        }
      }
    }catch{ /* Unknown or damaged snapshots disable collection so recovery files remain safe. */ }
  }

  replace(expected,state) {
    return this.transaction(true,()=>{
      const current=this.generation();
      if(expected!==current)return {conflict:true,generation:current};
      if(state==null)throw new Error("保存请求缺少资料库内容。");
      this.save(current+1,M.restore(state));
      return {generation:current+1};
    });
  }

  checkpoints(){
    return this.sql("SELECT generation,saved_at AS savedAt FROM checkpoints ORDER BY generation DESC").all();
  }

  checkpoint(id){
    const item=this.sql("SELECT document FROM checkpoints WHERE generation=?").get(id);
    if(!item)throw new Error("这个恢复点已不可用。");
    return this.hydrateAssets(M.restore(JSON.parse(item.document)));
  }

  catalogState(){
    return {library:JSON.parse(this.sql("SELECT document FROM library_catalog WHERE id=1").get().document)};
  }

  authorize(grant,id,state=this.catalogState()){
    if(!L.validId(id)||!L.allowed(state,grant,id)||L.entry(state,id).kind==="folder")throw new Error("找不到获准访问的资料。");
    return id;
  }

  createSelection(input){
    return this.transaction(true,()=>{
      const {state}=this.load();
      const request=S.normalize(state,input);
      if(state.boards[request.board_id].flow.rev!==request.flow_rev)throw new Error("画板已更新，请重新选择。");
      const id="sel_"+randomBytes(18).toString("hex"), now=Date.now(), expires=now+24*60*60*1000;
      this.sql("DELETE FROM selection_requests WHERE expires<=?").run(now);
      this.sql("INSERT INTO selection_requests(id,board,request,expires) VALUES(?,?,?,?)")
        .run(id,request.board_id,JSON.stringify(request),expires);
      return {id,expires};
    });
  }

  selectionRecord(id){
    if(typeof id!=="string"||!/^sel_[a-f0-9]{36}$/.test(id))throw new Error("请求编号无效。");
    return this.sql("SELECT * FROM selection_requests WHERE id=? AND expires>?").get(id,Date.now());
  }

  selectionStatus(id,{cancel=false}={}){
    return this.transaction(cancel,()=>{
      const record=this.selectionRecord(id);
      if(!record)return {status:"closed"};
      if(record.response)return {status:"applied",...JSON.parse(record.response)};
      if(!cancel)return {status:"pending"};
      this.sql("DELETE FROM selection_requests WHERE id=?").run(id);
      return {status:"closed"};
    });
  }

  editSelection(grant,{op,task_id,offset=0,patch}={}){
    if(grant.permission!=="edit"||!["read","apply"].includes(op))throw new Error("此连接没有选中卡片的编辑权限。");
    if(!Number.isSafeInteger(offset)||offset<0)throw new Error("卡片分页位置无效。");
    return this.transaction(op==="apply",()=>{
      const record=this.selectionRecord(task_id);
      if(!record)throw new Error("找不到这个请求，或请求已取消、过期。");
      this.authorize(grant,record.board);
      const digest=op==="apply"&&patch!==undefined?createHash("sha256").update(JSON.stringify(patch)).digest("hex"):null;
      if(record.response){
        if(op==="read")return {status:"applied",...JSON.parse(record.response)};
        if(record.applied_by===grant.client&&record.patch===digest)return JSON.parse(record.response);
        throw new Error("这个请求已经写入，请从画板重新发起。");
      }
      const request=JSON.parse(record.request);
      const {state,generation}=this.load();
      if(op==="read")return {status:"pending",...S.context(state,request,{offset,limit:8,excerpt:text=>D.pageText(text,0,700),
        canReadBoard:ref=>ref.library_id===state.library.id&&L.allowed(state,grant,ref.board_id)})};
      const result=S.apply(state,request,patch,{allowFlow:grant.arrange});
      this.save(generation+1,state);
      this.sql("UPDATE selection_requests SET applied_by=?,patch=?,response=? WHERE id=?")
        .run(grant.client,digest,JSON.stringify(result),task_id);
      return result;
    });
  }

  catalog(grant,{query="",tag="",offset=0,limit=12}={}){
    query=C.text(query,120,"搜索词");tag=C.text(tag,32,"标签");
    if(!Number.isSafeInteger(offset)||offset<0||!Number.isSafeInteger(limit)||limit<1||limit>20)throw new Error("目录分页参数无效。");
    return this.transaction(false,()=>{
      const state=this.catalogState(), clean=value=>value.normalize("NFKC").toLowerCase();
      const q=clean(query), chosen=clean(tag);
      const allowed=Object.values(L.entries(state)).filter(item=>L.allowed(state,grant,item.id)&&
        (!chosen||item.tags?.some(value=>clean(value)===chosen)));
      const describe=item=>{
        const trail=L.lineage(state,item.id).filter(node=>L.allowed(state,grant,node.id));
        return {id:item.id,kind:item.kind,name:item.name,parent_id:trail.at(-2)?.id||null,
          path:trail.map(node=>node.name).join(" / "),tags:item.tags||[],primary_id:item.primary};
      };
      const matches=allowed.filter(item=>!q||clean([item.name,...(item.tags||[])].join(" ")).includes(q))
        .sort((a,b)=>Number(b.kind==="folder")-Number(a.kind==="folder")||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
      const items=matches.slice(offset,offset+limit).map(describe);
      const queryTerms=D.queryTerms(query);
      const scopes=allowed.filter(item=>item.kind!=="folder").map(item=>item.id);
      let hits=[], nextHit=null;
      if(queryTerms&&scopes.length){
        const indexed=this.sql("SELECT n.board,n.payload,n.plain FROM search JOIN nodes n ON search.rowid=n.rowid "+
          "WHERE search MATCH ? AND n.board IN (SELECT value FROM json_each(?)) ORDER BY rank,n.rowid DESC LIMIT ? OFFSET ?")
          .all(queryTerms,JSON.stringify(scopes),limit+1,offset);
        hits=D.compactRows(indexed.slice(0,limit).map(row=>{
          const item=JSON.parse(row.payload);
          return {board_id:row.board,ref:cardRef(item),kind:item.kind,title:D.pageText(item.title,0,90).text,excerpt:D.excerpt(row.plain,query)};
        }),2800);
        if(indexed.length>hits.length)nextHit=offset+hits.length;
      }
      return {library_rev:state.library.rev,items,hits,next_offset:offset+items.length<matches.length?offset+items.length:null,next_hit_offset:nextHit};
    });
  }

  index(id,board) {
    const encodedTypes=JSON.stringify(board.types);
    const current=this.sql("SELECT title,seq,types FROM canvases WHERE id=?").get(id);
    const old=new Map(this.sql("SELECT rowid,id,payload,plain FROM nodes WHERE board=?").all(id).map(row=>[row.id,row]));
    const removeFts=this.sql("DELETE FROM search WHERE rowid=?");
    const insertFts=this.sql("INSERT INTO search(rowid,scope,tokens) VALUES (?,?,?)");
    const upsertNode=this.sql("INSERT INTO nodes(board,id,title,payload,plain) VALUES(?,?,?,?,?) "+
      "ON CONFLICT(board,id) DO UPDATE SET title=excluded.title,payload=excluded.payload,plain=excluded.plain RETURNING rowid");
    let changed=!current || current.title!==board.title || current.types!==encodedTypes;
    for(const item of board.cards) {
      const before=old.get(item.id);
      old.delete(item.id);
      const plain=C.contentText(board,item), payload=JSON.stringify(lens(item));
      if(before?.payload===payload && before.plain===plain)continue;
      changed=true;
      const {rowid}=upsertNode.get(id,item.id,item.title,payload,plain);
      if(before)removeFts.run(rowid);
      insertFts.run(rowid,id,D.tokens(item.title+"\n"+plain));
    }
    for (const item of old.values()){
      changed=true; removeFts.run(item.rowid);
      this.sql("DELETE FROM nodes WHERE rowid=?").run(item.rowid);
    }
    if(changed)this.sql("INSERT OR REPLACE INTO canvases VALUES(?,?,?,?)").run(id,board.title,(current?.seq||0)+1,encodedTypes);
  }

  read(board, command, grant={board}) {
    return this.transaction(false,()=>{
      this.authorize(grant,board);
      const meta=this.sql("SELECT title,seq,types FROM canvases WHERE id=?").get(board);
      if(!meta)throw new Error("找不到获准访问的画板。");
      const types=JSON.parse(meta.types), result={v:2,board,seq:meta.seq,index_seq:meta.seq};
      if(command.op==="context")return {...result,...this.context(board,command,grant)};
      if(command.op==="outline"){
        const flow=this.flow(board);
        const count=flow.order.length, offset=command.offset;
        const lookup=this.sql("SELECT payload FROM nodes WHERE board=? AND id=?");
        const cards=D.compactRows(flow.order.slice(offset,offset+command.limit).map(id=>{
          const item=JSON.parse(lookup.get(board,id).payload);
          return {id:cardRef(item),kind:item.kind,title:D.pageText(item.title,0,84).text};
        }));
        return {...result,title:meta.title,count,cards,flow_rev:flow.rev,
          next_offset:offset+cards.length<count?offset+cards.length:null,types:D.compactRows(Object.keys(types),250)};
      }
      if(command.op==="type"){
        if(!Object.hasOwn(types,command.key))throw new Error("画板中没有这个版本的类型。");
        return {...result,type:types[command.key]};
      }
      if(command.op==="find"){
        const query=D.queryTerms(command.query);
        if(!query)return {...result,cards:[]};
        const rows=this.sql("SELECT n.payload,n.plain FROM search JOIN nodes n ON search.rowid=n.rowid "+
          "WHERE search MATCH ? AND n.board=? ORDER BY rank,n.rowid DESC LIMIT ?").all('scope:"'+board+'" AND '+query,board,command.limit);
        return {...result,cards:D.compactRows(rows.map(row=>{
          const item=JSON.parse(row.payload);
          return {id:cardRef(item),kind:item.kind,title:D.pageText(item.title,0,84).text,excerpt:D.excerpt(row.plain,command.query)};
        }))};
      }
      if(!["open","asset"].includes(command.op))throw new Error("请使用读取指令。");
      const row=this.sql("SELECT payload,plain FROM nodes WHERE board=? AND id=?").get(board,command.ref.id);
      if(!row)throw new Error("找不到此卡片。");
      const item=JSON.parse(row.payload);
      if(command.ref.rev!==null && item.rev!==command.ref.rev)throw new Error("卡片版本已变化。请重新打开："+cardRef(item));
      if(command.op==="asset"){
        if(!grant.assets)throw new Error("此连接没有读取原件的权限。");
        return {...result,...this.asset(board,item,command.offset)};
      }
      const flow=this.flow(board);
      const before=flow.links.filter(edge=>edge.to===item.id).map(edge=>edge.from);
      const after=flow.links.filter(edge=>edge.from===item.id).map(edge=>edge.to);
      return {...result,...item,flow_rev:flow.rev,before:before.slice(0,20),after:after.slice(0,20),
        ...this.exposedRefs(item,grant,20),...D.pageText(row.plain,command.offset,2400)};
    });
  }

  exposedRefs(item,grant,limit){
    const refs=(item.refs||[]).slice(0,limit), catalog=this.catalogState();
    return {refs:refs.filter(ref=>!ref.board_id).map(cardRef),external_refs:refs.filter(ref=>ref.board_id).map(ref=>
      ref.library_id===catalog.library.id&&L.allowed(catalog,grant,ref.board_id)?
        {board_id:ref.board_id,ref:ref.target_id+"@"+ref.rev}:{unavailable:true})};
  }

  context(board,{limit,offset},grant){
    const flow=this.flow(board);
    const lookup=this.sql("SELECT payload,plain FROM nodes WHERE board=? AND id=?");
    const cards=D.compactRows(flow.order.slice(offset,offset+limit).map(id=>{
      const row=lookup.get(board,id), item=JSON.parse(row.payload);
      return {ref:cardRef(item),kind:item.kind,title:D.pageText(item.title,0,110).text,
        excerpt:D.pageText(row.plain,0,300).text,...this.exposedRefs(item,grant,8),has_asset:Boolean(item.assetId)};
    }),5200);
    const included=new Set(cards.map(item=>item.ref.split("@")[0]));
    const links=D.compactRows(flow.links.filter(({from,to})=>included.has(from)||included.has(to)),1500);
    return {flow_rev:flow.rev,count:flow.order.length,cards,links,next_offset:offset+cards.length<flow.order.length?offset+cards.length:null};
  }

  asset(board,item,offset){
    if(!L.validId(item.assetId))throw new Error("此卡没有已保存的原件。");
    const document=this.sql("SELECT document FROM snapshot WHERE id=1").get()?.document;
    const media=document&&JSON.parse(document).boards?.[board]?.assets?.[item.assetId];
    if(!media)throw new Error("此卡没有可读的原件。");
    let bytes,mimeType;
    if(media.storage==="sidecar"){
      mimeType=media.mimeType||"application/octet-stream";
      if(offset>media.byteSize)throw new Error("原件位置超出范围。");
      const end=Math.min(offset+assetChunk,media.byteSize);
      bytes=this.readSidecarRange(media.sha256,media.byteSize,offset,end-offset);
      return {ref:cardRef(item),filename:media.filename||item.filename||"附件",media_type:mimeType,
        total_bytes:media.byteSize,offset,data_base64:bytes.toString("base64"),next_offset:end<media.byteSize?end:null};
    }else{
      const match=/^data:([^,]*);base64,([A-Za-z0-9+/]*={0,2})$/i.exec(media.dataUrl||"");
      if(!match)throw new Error("此卡没有可读的原件。");
      mimeType=match[1].split(";")[0]||"application/octet-stream";bytes=Buffer.from(match[2],"base64");
    }
    if(offset>bytes.length)throw new Error("原件位置超出范围。");
    const end=Math.min(offset+assetChunk,bytes.length);
    return {ref:cardRef(item),filename:media.filename||item.filename||"附件",media_type:mimeType,
      total_bytes:bytes.length,offset,data_base64:bytes.subarray(offset,end).toString("base64"),next_offset:end<bytes.length?end:null};
  }

  flow(board){
    return JSON.parse(this.sql("SELECT document FROM canvas_flow WHERE board=?").get(board).document);
  }

  write(grant, command, requestId, raw, target=grant.board) {
    const arrange=D.flowOp(command.op);
    if(arrange?!grant.arrange:grant.permission==="read"||(command.op==="edit"&&grant.permission!=="edit")) {
      throw new Error("此连接没有所需权限。");
    }
    if(!arrange&&!["add","edit"].includes(command.op))throw new Error("请使用写入指令。");
    if(typeof requestId!=="string" || !/^[a-zA-Z0-9._-]{1,100}$/.test(requestId))throw new Error("写操作需要唯一的 request_id。");
    return this.transaction(true,()=>{
      const id=this.authorize(grant,target);
      const receipt=this.sql("SELECT command,response FROM receipts WHERE board=? AND client=? AND request_id=?")
        .get(id,grant.client,requestId);
      if(receipt){
        if(receipt.command!==raw)throw new Error("同一个 request_id 已用于另一条命令。");
        return JSON.parse(receipt.response);
      }
      const {state,generation}=this.load(), board=state.boards[id];
      if(!board)throw new Error("找不到获准访问的画板。");
      let item;
      if(arrange){
        const {flow}=board;
        if(flow.rev!==command.flowRev)throw new Error("顺序或连线已更新。请重新读取大纲。");
        let changed;
        if(command.op==="sort")changed=F.arrange(flow);
        else if(command.op==="link")changed=F.connect(flow,command.from,command.to);
        else changed=F.disconnect(flow,command.from,command.to);
        if(changed)this.save(generation+1,state);
      }else{
        item=this.writeCard(board,grant,command,state,id);
        const resource=L.entry(state,id);
        if(resource.kind==="document"&&resource.primary===item.id&&resource.name!==item.title){
          L.update(state,id,{name:item.title});
        }
        this.save(generation+1,state);
      }
      const {seq}=this.sql("SELECT seq FROM canvases WHERE id=?").get(id);
      const result={v:2,board:id,...(item?{id:item.id,rev:item.rev}:{}),seq,index_seq:seq,flow_rev:board.flow.rev};
      this.sql("INSERT INTO receipts VALUES(?,?,?,?,?)").run(id,grant.client,requestId,raw,JSON.stringify(result));
      return result;
    });
  }

  organize(grant,args){
    const {op,id,kind,name,tags,text,parent_id,library_rev,request_id}=args||{};
    if(!grant.manage||grant.scope==="board"||grant.permission==="read"||
      !["create","update"].includes(op)||(op==="update"&&grant.permission!=="edit"))throw new Error("此连接没有管理目录的权限。");
    if(!Number.isSafeInteger(library_rev)||library_rev<1||typeof request_id!=="string"||!/^[a-zA-Z0-9._-]{1,100}$/.test(request_id)){
      throw new Error("请提供目录版本和唯一的 request_id。");
    }
    if(op==="create"&&!["folder","canvas","document"].includes(kind))throw new Error("可创建文件夹、画板或文档。");
    if(text!==undefined&&(op!=="create"||kind!=="document"))throw new Error("正文只能用于新建文档。");
    const scopeKey="@"+grant.scope+":"+(grant.folder||""), raw=JSON.stringify({op,id,kind,name,tags,text,parent_id,library_rev});
    return this.transaction(true,()=>{
      const {state,generation}=this.load();
      if(grant.scope==="folder"&&!L.allowed(state,grant,grant.folder))throw new Error("这个授权文件夹已不可用。");
      if(op==="update"&&(!L.allowed(state,grant,id)||id===grant.folder))throw new Error("找不到获准管理的资料。");
      const destination=parent_id===undefined&&op==="create"?grant.folder||null:parent_id;
      if(destination!==undefined&&((destination===null&&grant.scope!=="library")||
        (destination!==null&&(!L.allowed(state,grant,destination)||L.entry(state,destination).kind!=="folder")))){
        throw new Error("目标文件夹不在授权范围内。");
      }
      const receipt=this.sql("SELECT command,response FROM receipts WHERE board=? AND client=? AND request_id=?").get(scopeKey,grant.client,request_id);
      if(receipt){
        if(receipt.command!==raw)throw new Error("同一个 request_id 已用于另一项操作。");
        const prior=JSON.parse(receipt.response);
        if(!L.allowed(state,grant,prior.id))throw new Error("该条目已离开授权范围。");
        return prior;
      }
      if(state.library.rev!==library_rev)throw new Error("目录已更新，请重新读取资料库。");
      const item=op==="create"?L.create(state,{name,kind,tags,parent:destination}):L.update(state,id,{name,tags,parent:destination});
      if(op==="create"&&kind==="document"){
        const note=M.getCard(state.boards[item.id],item.primary);
        Object.assign(note,{owner:grant.client,by:grant.client,body:C.bodyText(text??"")});
      }
      if(state.library.rev!==library_rev)this.save(generation+1,state);
      const result={id:item.id,kind:item.kind,name:item.name,primary_id:item.primary,library_rev:state.library.rev};
      this.sql("INSERT INTO receipts VALUES(?,?,?,?,?)").run(scopeKey,grant.client,request_id,raw,JSON.stringify(result));
      return result;
    });
  }

  writeCard(board,grant,command,state,boardId){
    const prior=command.op==="edit"?M.getCard(board,command.ref.id):null;
    if(command.op==="edit"){
      if(!prior||prior.owner!==grant.client)throw new Error("只能编辑此连接创建的卡片。");
      if(prior.rev!==command.ref.rev)throw new Error("卡片已更新。请重新打开。");
    }
    const resolveExternal=input=>{
      if(!input||typeof input!=="object"||Array.isArray(input)||
        Object.keys(input).some(key=>!["board_id","id","rev"].includes(key))||
        !L.validId(input.board_id)||input.board_id===boardId||!L.validId(input.id)||
        !Number.isSafeInteger(input.rev)||input.rev<1||!L.allowed(state,grant,input.board_id)){
        throw new Error("跨资料来源不可用或未获授权。");
      }
      const sourceBoard=state.boards[input.board_id];
      const source=sourceBoard&&M.getCard(sourceBoard,input.id);
      if(!source||source.rev!==input.rev)throw new Error("跨资料来源已更新或不存在。");
      const previous=prior?.refs?.find(ref=>ref.board_id===input.board_id&&ref.target_id===input.id&&ref.rev===input.rev);
      let id=previous?.id;
      if(!id){
        do{id="xref_"+randomBytes(12).toString("hex");}
        while(M.getCard(board,id)||prior?.refs?.some(ref=>ref.id===id));
      }
      return {id,target_id:source.id,rev:source.rev,board_id:input.board_id,library_id:state.library.id,title:source.title,
        ...(source.anchor?{anchor:source.anchor}:{}),...(source.assetId?{assetId:source.assetId}:{})};
    };
    const data=D.toPatch(board,command.value,prior,{resolveExternal});
    if(!prior)return M.append(board,{...data,owner:grant.client,by:grant.client},grant.client+" 添加了卡片");
    const previous=Object.fromEntries(Object.keys(data).map(key=>[key,prior[key]]));
    Object.assign(prior,data,{rev:prior.rev+1,updated:Date.now()});
    M.log(board,grant.client+" 编辑了卡片",prior,previous);
    return prior;
  }
}

module.exports={Store};
