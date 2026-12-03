"use strict";

const {DatabaseSync}=require("node:sqlite");
const C=require("../../packages/canvas/canvas.js");
const D=require("../../packages/canvas/commands.js");
const F=require("../../packages/canvas/flow.js");
const M=require("../../packages/canvas/model.js");

const schema = [
  "CREATE TABLE IF NOT EXISTS snapshot (id INTEGER PRIMARY KEY CHECK(id=1), generation INTEGER, document TEXT)",
  "CREATE TABLE IF NOT EXISTS canvases (id TEXT PRIMARY KEY, title TEXT, seq INTEGER, types TEXT)",
  "CREATE TABLE IF NOT EXISTS canvas_flow (board TEXT PRIMARY KEY, document TEXT)",
  "CREATE TABLE IF NOT EXISTS nodes (rowid INTEGER PRIMARY KEY, board TEXT, id TEXT, title TEXT, payload TEXT, plain TEXT, UNIQUE(board,id))",
  "CREATE VIRTUAL TABLE IF NOT EXISTS search USING fts5(scope, tokens)",
  "CREATE TABLE IF NOT EXISTS receipts (board TEXT, client TEXT, request_id TEXT, command TEXT, response TEXT, PRIMARY KEY(board,client,request_id))"
].join(";\n");

function checkBoard(board){
  if(!board || typeof board.title!=="string" || !Array.isArray(board.cards) || !Array.isArray(board.activity) ||
      !board.layout || !board.assets || !board.types || !Number.isSafeInteger(board.next) || board.next<1) throw new Error("画板数据格式无效。");
  const ids=new Set();
  for(const item of board.cards){
    if(!item || typeof item.id!=="string" || !C.idPattern.test(item.id) || ids.has(item.id) ||
        !Number.isSafeInteger(item.rev) || item.rev<1 || typeof item.title!=="string" ||
        !["note","result","summary","image","audio","video","file","link","custom"].includes(item.kind)){
      throw new Error("画板中有格式无效或重复的卡片。");
    }
    ids.add(item.id);
    const position=board.layout[item.id];
    if(!position || ![position.x,position.y,position.width].every(Number.isFinite) || position.width<10 ||
        ![position.x,position.y].every(value=>Math.abs(value)<=1e9)) throw new Error("画板中有无效的位置。");
  }
  for(const [key,type] of Object.entries(board.types)){
    if(C.typeKey(C.manifest(type))!==key)throw new Error("画板中有无效的类型。");
  }
  for(const item of board.cards){
    if(item.kind==="custom"&&Object.hasOwn(board.types,item.type))C.customValues(board,item.type,item.values,{allowStaleMedia:true});
  }
  F.ensure(board);
  F.validate(board);
}

function checkState(state) {
  if(state?.version!==C.version || !state.boards?.A || !state.boards?.B || !state.boards?.P ||
      !Object.hasOwn(state.boards,state.current))throw new Error("当前画板数据格式无效。");
  for(const [id,board] of Object.entries(state.boards)){
    if(!C.idPattern.test(id))throw new Error("画板 ID 无效。");
    checkBoard(board);
  }
}

const cardRef = item => item.id+"@"+item.rev;
function lens(item) {
  const { id, rev, kind, title, refs, type, values, anchor }=item;
  return { id, rev, kind, title, refs, type, values, anchor };
}

class Store {
  constructor(path, seed) {
    this.db=new DatabaseSync(path);
    this.db.exec("PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;");
    this.db.exec(schema);
    this.transaction(true,()=>{
      const existing=this.sql("SELECT 1 FROM snapshot").get();
      if(existing && seed)throw new Error("请为导入选择一个新数据库文件。");
      if(existing){
        if(!this.sql("SELECT 1 FROM canvas_flow LIMIT 1").get()){
          const snapshot=this.load();
          this.save(snapshot.generation+1,M.restore(snapshot.state));
        }
        return;
      }
      const state=M.fresh();
      if(seed){
        if(seed.format!=="sagernote.canvas" || seed.version!==C.version)throw new Error("需要第 2 版画板导出文件。");
        checkBoard(seed.board);
        state.boards.P=seed.board; state.current="P";
      }
      this.save(1,state);
    });
  }

  sql(query) {return this.db.prepare(query);}
  close(){this.db.close();}

  transaction(write, run) {
    this.db.exec(write?"BEGIN IMMEDIATE":"BEGIN");
    try {
      const result=run();
      this.db.exec("COMMIT");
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
    return {generation,state:JSON.parse(document)};
  }

  save(generation,state) {
    checkState(state);
    for(const [id,board] of Object.entries(state.boards)){
      this.index(id,board);
      this.sql("INSERT OR REPLACE INTO canvas_flow VALUES(?,?)").run(id,JSON.stringify(board.flow));
    }
    this.sql("INSERT OR REPLACE INTO snapshot VALUES (1,?,?)").run(generation,JSON.stringify(state));
  }

  replace(expected,state) {
    return this.transaction(true,()=>{
      const current=this.generation();
      if(expected!==current)return {conflict:true,generation:current};
      this.save(current+1,state);
      return {generation:current+1};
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

  read(board, command) {
    return this.transaction(false,()=>{
      const meta=this.sql("SELECT title,seq,types FROM canvases WHERE id=?").get(board);
      if(!meta)throw new Error("找不到获准访问的画板。");
      const types=JSON.parse(meta.types), result={v:2,board,seq:meta.seq,index_seq:meta.seq};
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
      if(command.op!=="open")throw new Error("请使用读取指令。");
      const row=this.sql("SELECT payload,plain FROM nodes WHERE board=? AND id=?").get(board,command.ref.id);
      if(!row)throw new Error("找不到此卡片。");
      const item=JSON.parse(row.payload);
      if(command.ref.rev!==null && item.rev!==command.ref.rev)throw new Error("卡片版本已变化。请重新打开："+cardRef(item));
      const flow=this.flow(board);
      const before=flow.links.filter(edge=>edge.to===item.id).map(edge=>edge.from);
      const after=flow.links.filter(edge=>edge.from===item.id).map(edge=>edge.to);
      return {...result,...item,flow_rev:flow.rev,before:before.slice(0,20),after:after.slice(0,20),
        refs:item.refs?.slice(0,20).map(cardRef),...D.pageText(row.plain,command.offset,2400)};
    });
  }

  flow(board){
    return JSON.parse(this.sql("SELECT document FROM canvas_flow WHERE board=?").get(board).document);
  }

  write(grant, command, requestId, raw) {
    const arrange=D.flowOp(command.op);
    if(arrange?!grant.arrange:grant.permission==="read"||(command.op==="edit"&&grant.permission!=="edit")) {
      throw new Error("此连接没有所需权限。");
    }
    if(!arrange&&!["add","edit"].includes(command.op))throw new Error("请使用写入指令。");
    if(typeof requestId!=="string" || !/^[a-zA-Z0-9._-]{1,100}$/.test(requestId))throw new Error("写操作需要唯一的 request_id。");
    return this.transaction(true,()=>{
      const receipt=this.sql("SELECT command,response FROM receipts WHERE board=? AND client=? AND request_id=?")
        .get(grant.board,grant.client,requestId);
      if(receipt){
        if(receipt.command!==raw)throw new Error("同一个 request_id 已用于另一条命令。");
        return JSON.parse(receipt.response);
      }
      const {state,generation}=this.load(), board=state.boards[grant.board];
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
        item=this.writeCard(board,grant,command);
        this.save(generation+1,state);
      }
      const {seq}=this.sql("SELECT seq FROM canvases WHERE id=?").get(grant.board);
      const result={v:2,board:grant.board,...(item?{id:item.id,rev:item.rev}:{}),seq,index_seq:seq,flow_rev:board.flow.rev};
      this.sql("INSERT INTO receipts VALUES(?,?,?,?,?)").run(grant.board,grant.client,requestId,raw,JSON.stringify(result));
      return result;
    });
  }

  writeCard(board,grant,command){
    const prior=command.op==="edit"?M.getCard(board,command.ref.id):null;
    if(command.op==="edit"){
      if(!prior||prior.owner!==grant.client)throw new Error("只能编辑此连接创建的卡片。");
      if(prior.rev!==command.ref.rev)throw new Error("卡片已更新。请重新打开。");
    }
    const data=D.toPatch(board,command.value,prior);
    if(!prior)return M.append(board,{...data,owner:grant.client,by:grant.client},grant.client+" 添加了卡片");
    const previous=Object.fromEntries(Object.keys(data).map(key=>[key,prior[key]]));
    Object.assign(prior,data,{rev:prior.rev+1,updated:Date.now()});
    M.log(board,grant.client+" 编辑了卡片",prior,previous);
    return prior;
  }
}

module.exports={Store};
