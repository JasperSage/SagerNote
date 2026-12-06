"use strict";

(() => {
  const common=typeof module==="object"&&module.exports;
  const C=common?require("./canvas.js"):window.SagerCanvas;
  const F=common?require("./flow.js"):window.SagerFlow;
  const version=1;
  const kinds=new Set(["folder","canvas","document","file"]);
  const cardKinds=new Set(["note","result","summary","image","audio","video","file","link","custom"]);
  const legacy={A:"访谈示例",B:"阅读示例",P:"我的画板"};
  const own=(record,key)=>record&&Object.hasOwn(record,key)?record[key]:null;
  const record=value=>value&&typeof value==="object"&&!Array.isArray(value);
  const validId=id=>typeof id==="string"&&C.idPattern.test(id)&&!["constructor","prototype","__proto__"].includes(id);
  const entries=state=>state.library.entries;
  const entry=(state,id)=>own(entries(state),id);

  function unsupported(message){
    const error=new Error(message);
    error.code="SAGER_VERSION";
    throw error;
  }

  function nameOf(value){
    const name=C.text(value,90,"名称");
    if(!name)throw new Error("请填写名称。");
    return name;
  }

  function tagsOf(values){
    if(!Array.isArray(values)||values.length>12)throw new Error("标签最多 12 个。");
    return [...new Set(values.map(value=>C.text(value,32,"标签")).filter(Boolean))];
  }

  function lineage(state,id){
    const chain=[], seen=new Set();
    let node=entry(state,id);
    while(node&&!seen.has(node.id)){
      chain.push(node);seen.add(node.id);
      node=entry(state,node.parent);
    }
    return chain.reverse();
  }

  const visible=(state,id)=>Boolean(entry(state,id))&&lineage(state,id).every(item=>!item.trashedAt);
  const inside=(state,id,folder)=>folder===null||lineage(state,id).some(item=>item.id===folder);

  function allowed(state,grant,id){
    if(!visible(state,id))return false;
    if(grant.scope==="library")return true;
    if(grant.scope==="folder")return entry(state,grant.folder)?.kind==="folder"&&visible(state,grant.folder)&&inside(state,id,grant.folder);
    return id===grant.board;
  }

  function checkBoard(board){
    if(!record(board)||typeof board.title!=="string"||!Array.isArray(board.cards)||!Array.isArray(board.activity)||
      !record(board.layout)||!record(board.assets)||!record(board.types)||!Number.isSafeInteger(board.next)||board.next<1){
      throw new Error("画板数据格式无效。");
    }
    const ids=new Set();
    for(const item of board.cards){
      if(!record(item)||!validId(item.id)||ids.has(item.id)||!Number.isSafeInteger(item.rev)||item.rev<1||
        typeof item.title!=="string"||!cardKinds.has(item.kind)||(item.body!=null&&typeof item.body!=="string")){
        throw new Error("画板中有格式无效或重复的卡片。");
      }
      ids.add(item.id);
      const position=own(board.layout,item.id);
      if(!position||![position.x,position.y,position.width].every(Number.isFinite)||position.width<10||
        ![position.x,position.y].every(value=>Math.abs(value)<=1e9))throw new Error("画板中有无效的位置。");
    }
    for(const [key,type] of Object.entries(board.types)){
      if(C.typeKey(C.manifest(type))!==key)throw new Error("画板中有无效的类型。");
    }
    for(const item of board.cards){
      if(item.kind==="custom"&&Object.hasOwn(board.types,item.type))C.customValues(board,item.type,item.values,{allowStaleMedia:true});
      for(const ref of item.refs||[]){
        if(ref.board_id&&(!validId(ref.id)||ids.has(ref.id)||!validId(ref.board_id)||!validId(ref.library_id)||!validId(ref.target_id)||
          !Number.isSafeInteger(ref.rev)||ref.rev<1))throw new Error("跨资料来源格式无效。");
      }
    }
    for(const [id,asset] of Object.entries(board.assets)){
      if(!validId(id)||!record(asset)|| (asset.dataUrl!=null&&(typeof asset.dataUrl!=="string"||
        !/^data:[^,\r\n]*;base64,[A-Za-z0-9+/]*={0,2}$/i.test(asset.dataUrl))))throw new Error("画板中有无效的附件数据。");
    }
    F.validate(board);
  }

  function check(state){
    if(!record(state)||state.version!==C.version||!record(state.boards)||!record(state.library)||
      state.library.version!==version||!Number.isSafeInteger(state.library.rev)||state.library.rev<1||!record(entries(state))){
      throw new Error("资料库数据格式无效。");
    }
    if(state.library.id!=null&&!validId(state.library.id))throw new Error("资料库标识无效。");
    const verified=new Set();
    for(const [id,item] of Object.entries(entries(state))){
      if(!validId(id)||!record(item)||item.id!==id||!kinds.has(item.kind)||!nameOf(item.name)||
          (item.parent!==null&&entry(state,item.parent)?.kind!=="folder")||
          (item.trashedAt!=null&&(!Number.isSafeInteger(item.trashedAt)||item.trashedAt<1)))throw new Error("资料库中有无效条目。");
      tagsOf(item.tags||[]);
      const board=own(state.boards,id);
      if(item.kind==="folder"?board:!board)throw new Error("资料库目录和内容对不上。");
      if(board){
        checkBoard(board);
        if(["document","file"].includes(item.kind)&&!board.cards.some(card=>card.id===item.primary)){
          throw new Error("资料库条目缺少正文或原件。");
        }
      }
      const ancestry=new Set();
      let cursor=item;
      while(cursor&&!verified.has(cursor.id)){
        if(ancestry.has(cursor.id))throw new Error("文件夹之间形成了循环。");
        ancestry.add(cursor.id);
        cursor=entry(state,cursor.parent);
      }
      for(const ancestor of ancestry)verified.add(ancestor);
    }
    if(Object.keys(state.boards).some(id=>!entry(state,id))||!own(state.boards,state.current)||!visible(state,state.current)){
      throw new Error("找不到当前打开的资料。");
    }
    return state;
  }

  function prepare(board){
    if(!record(board)||!Array.isArray(board.cards)||!Array.isArray(board.activity))throw new Error("无法读取画板内容。");
    C.migrateBoard(board);F.ensure(board);
    return board;
  }

  function blank(title,initial){
    const cards=[], assets={};
    if(initial){
      const {blob,dataUrl,filename,...fields}=initial;
      const item={...fields,rev:1,id:"n_001"};
      if(filename)item.filename=filename;
      if(blob||dataUrl){item.assetId=item.id;assets[item.id]={filename,blob,dataUrl};}
      cards.push(item);
    }
    return prepare({title,next:initial?2:1,activity:[],cards,assets});
  }

  function migrate(state){
    if(state?.version>C.version||state?.library?.version>version)unsupported("资料库由更新版本创建，请升级 SagerNote。");
    if(!record(state)||![1,C.version].includes(state.version)||!record(state.boards))throw new Error("无法读取本地资料库。");
    if(!state.library){
      if(!Object.keys(state.boards).length)throw new Error("资料库内没有可读取的画板。");
      if(!own(state.boards,"P")&&own(state.boards,"A")&&own(state.boards,"B"))state.boards.P=blank(legacy.P);
      state.library={version,rev:1,entries:Object.fromEntries(Object.entries(state.boards).map(([id,board])=>
        [id,{id,kind:"canvas",name:legacy[id]||board.title,parent:null,tags:[]}]))};
      if(!own(state.boards,state.current))state.current=Object.keys(state.boards)[0];
    }
    state.version=C.version;
    if(!state.library.id)state.library.id=unique({});
    for(const [id,board] of Object.entries(state.boards)){
      prepare(board);
      const item=entry(state,id);
      if(item)board.title=item.name;
      if(["document","file"].includes(item?.kind))syncPrimaryTitle(board,item);
    }
    return check(state);
  }

  function unique(entries){
    let id;
    do{id="r_"+Array.from(globalThis.crypto.getRandomValues(new Uint32Array(3)),n=>n.toString(16).padStart(8,"0")).join("");}
    while(Object.hasOwn(entries,id));
    return id;
  }

  function folder(state,id){
    if(id!==null&&(entry(state,id)?.kind!=="folder"||!visible(state,id)))throw new Error("这个文件夹已不可用。");
    return id;
  }

  function syncPrimaryTitle(board,item){
    const primary=board.cards.find(card=>card.id===item.primary);
    if(primary&&primary.title!==item.name){
      primary.title=item.name;
      primary.rev++;
      primary.updated=Date.now();
    }
  }

  function create(state,{kind,name,parent=null,tags=[],asset,canvas}){
    if(!kinds.has(kind))throw new Error("请选一种资料类型。");
    name=nameOf(name);parent=folder(state,parent);tags=tagsOf(tags);
    if(kind==="file"&&!asset)throw new Error("请选择原文件。");
    const id=unique(entries(state)), item={id,kind,name,parent,tags};
    if(kind!=="folder"){
      const initial=kind==="document"?{kind:"note",title:name,body:""}:asset?{...asset,title:name}:asset;
      const board=canvas?prepare(canvas):blank(name,initial);
      checkBoard(board);
      if(initial)item.primary="n_001";
      state.boards[id]=board;
    }
    entries(state)[id]=item;
    state.library.rev++;
    return item;
  }

  function update(state,id,{name,parent,tags}){
    const item=entry(state,id);
    if(!visible(state,id))throw new Error("这个资料已不可用。");
    const nextParent=parent===undefined?item.parent:folder(state,parent);
    if(nextParent&&inside(state,nextParent,id))throw new Error("无法移动到自己的下级文件夹。");
    const nextName=name===undefined?item.name:nameOf(name), nextTags=tags===undefined?item.tags:tagsOf(tags);
    if(item.name!==nextName||item.parent!==nextParent||JSON.stringify(item.tags)!==JSON.stringify(nextTags)){
      Object.assign(item,{name:nextName,parent:nextParent,tags:nextTags});
      if(own(state.boards,id))state.boards[id].title=nextName;
      if(["document","file"].includes(item.kind))syncPrimaryTitle(state.boards[id],item);
      state.library.rev++;
    }
    return item;
  }

  function fallback(state){
    if(own(state.boards,state.current)&&visible(state,state.current))return state.current;
    state.current=Object.keys(state.boards).find(id=>visible(state,id))||create(state,{kind:"canvas",name:"我的画板"}).id;
    return state.current;
  }

  function archive(state,id){
    if(!visible(state,id))throw new Error("这个资料已不可用。");
    entry(state,id).trashedAt=Date.now();state.library.rev++;
    fallback(state);
  }

  function recover(state,id){
    const item=entry(state,id);
    if(!item?.trashedAt)throw new Error("没有可恢复的条目。");
    if(item.parent&&!visible(state,item.parent))item.parent=null;
    delete item.trashedAt;state.library.rev++;
    return item;
  }

  function pack(state){
    return {format:"sagernote.library",version,savedAt:new Date().toISOString(),state};
  }

  function unpack(raw){
    if(raw?.format==="sagernote.library"){
      if(raw.version>version)unsupported("备份来自更新版本，请升级 SagerNote。");
      if(raw.version!==version)throw new Error("无法识别这份资料库备份。");
      return {kind:"library",state:migrate(raw.state)};
    }
    if(raw?.format==="sagernote.canvas"){
      if(raw.version>C.version)unsupported("画板包来自更新版本，请升级 SagerNote。");
      if([1,C.version].includes(raw.version)){
        const board=prepare(raw.board);checkBoard(board);
        return {kind:"canvas",board};
      }
    }
    throw new Error("请选择 SagerNote 资料库备份或画板包。");
  }

  function merge(state,backup,parent=null){
    if(backup.kind==="canvas")return create(state,{kind:"canvas",name:backup.board.title,parent,canvas:backup.board});
    const source=check(backup.state), destination=folder(state,parent);
    const pending={...entries(state)}, boards={...state.boards};
    const root={id:unique(pending),kind:"folder",name:"恢复的资料库",parent:destination,tags:[]};
    pending[root.id]=root;
    const map=new Map();
    for(const old of Object.values(entries(source))){
      const id=unique(pending);map.set(old.id,id);
      pending[id]={...old,id,tags:[...(old.tags||[])]};
    }
    for(const old of Object.values(entries(source))){
      const id=map.get(old.id), oldBoard=own(source.boards,old.id);
      pending[id].parent=map.get(old.parent)||root.id;
      if(!oldBoard)continue;
      const board=structuredClone(oldBoard);
      function remapReferences(value){
        if(!value||typeof value!=="object")return;
        if(value.library_id===source.library.id&&map.has(value.board_id)){
          value.library_id=state.library.id;
          value.board_id=map.get(value.board_id);
        }
        for(const child of Object.values(value))remapReferences(child);
      }
      remapReferences(board);
      if(board.insight?.basis?.startsWith(old.id+":"))board.insight.basis=id+board.insight.basis.slice(old.id.length);
      boards[id]=board;
    }
    const next={...state,boards,library:{...state.library,entries:pending,rev:state.library.rev+1}};
    check(next);Object.assign(state,next);
    return root;
  }

  const api={version,kinds,validId,entries,entry,lineage,visible,inside,allowed,check,checkBoard,migrate,create,update,fallback,archive,recover,pack,unpack,merge};
  if(common)module.exports=api;
  else window.SagerLibrary=api;
})();
