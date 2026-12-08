"use strict";

function createSagerStorage() {
  const historyKeys=["recovery:0","recovery:1","recovery:2"];
  const MAX_ASSET_BYTES=8*1024*1024;
  const SHA_PATTERN=/^[a-f0-9]{64}$/;
  const MIME_PATTERN=/^[A-Za-z0-9][A-Za-z0-9.+-]*\/[A-Za-z0-9][A-Za-z0-9.+-]*$/;
  let ready, generation=0, queue=Promise.resolve(), recovered=false, migrated=false, mediaMigrationPending=false;

  function open() {
    if(ready)return ready;
    ready=new Promise((resolve,reject)=>{
      const request=indexedDB.open("sagernote-mobile-web",2);
      let blocked=false;
      request.onupgradeneeded=()=>{
        const db=request.result;
        if(!db.objectStoreNames.contains("boards"))db.createObjectStore("boards");
        if(!db.objectStoreNames.contains("assets"))db.createObjectStore("assets");
      };
      request.onsuccess=()=>{
        const db=request.result;
        db.onversionchange=()=>db.close();
        if(blocked){db.close();return;}
        resolve(db);
      };
      request.onerror=()=>reject(request.error);
      request.onblocked=()=>{blocked=true;reject(new Error("请先关闭其他打开的 SagerNote 页面，再重新打开本地资料库。"));};
    }).catch(error=>{ready=null;throw error;});
    return ready;
  }

  async function read(keys) {
    const db=await open();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction("boards"), docs=keys.map(key=>tx.objectStore("boards").get(key));
      tx.oncomplete=()=>resolve(docs.map(item=>item.result));
      tx.onabort=tx.onerror=()=>reject(tx.error);
    });
  }

  async function history() {
    return (await read(historyKeys)).filter(Boolean).sort((a,b)=>b.generation-a.generation);
  }

  async function uiWrite(key,value) {
    const db=await open();
    await new Promise((resolve,reject)=>{
      const tx=db.transaction("boards","readwrite"), store=tx.objectStore("boards");
      if(value===undefined)store.delete("ui:"+key);
      else store.put(value,"ui:"+key);
      tx.oncomplete=resolve;
      tx.onabort=tx.onerror=()=>reject(tx.error);
    });
  }

  function dataUrlBlob(dataUrl) {
    if(typeof dataUrl!=="string")throw new Error("附件内容无法读取。");
    const comma=dataUrl.indexOf(","), match=comma>0&&/^data:([^;,]+);base64$/i.exec(dataUrl.slice(0,comma));
    if(!match||!MIME_PATTERN.test(match[1]))throw new Error("附件格式无效，未保存资料库。");
    const encoded=dataUrl.slice(comma+1);
    if(encoded.length>Math.ceil(MAX_ASSET_BYTES/3)*4)throw new Error("单个附件超过 8 MiB。");
    let binary;
    try{binary=atob(encoded);}catch{throw new Error("附件内容损坏，未保存资料库。");}
    if(binary.length>MAX_ASSET_BYTES)throw new Error("单个附件超过 8 MiB。");
    const bytes=new Uint8Array(binary.length);
    for(let index=0;index<binary.length;index++)bytes[index]=binary.charCodeAt(index);
    return new Blob([bytes],{type:match[1].toLowerCase()});
  }

  async function digest(blob) {
    if(!globalThis.crypto?.subtle)throw new Error("当前浏览器无法校验附件，未保存资料库。");
    const bytes=await blob.arrayBuffer();
    const hash=new Uint8Array(await crypto.subtle.digest("SHA-256",bytes));
    return [...hash].map(value=>value.toString(16).padStart(2,"0")).join("");
  }

  async function prepareAssets(state) {
    const pending=new Map();
    for(const board of Object.values(state.boards||{}))for(const asset of Object.values(board.assets||{})){
      let source=asset.blob instanceof Blob?asset.blob:asset.dataUrl?dataUrlBlob(asset.dataUrl):null;
      if(!source)continue;
      const mimeType=(source.type||asset.mimeType||"application/octet-stream").toLowerCase();
      if(!MIME_PATTERN.test(mimeType))throw new Error("附件 MIME 类型无效，未保存资料库。");
      const filename=String(asset.filename||"attachment.bin");
      if(filename.length>255)throw new Error("附件文件名超过 255 个字符。");
      if(source.size>MAX_ASSET_BYTES)throw new Error("单个附件超过 8 MiB。");
      if(source.size===0){
        asset.dataUrl="data:"+mimeType+";base64,";
        delete asset.blob;delete asset.storage;delete asset.byteSize;delete asset.sha256;delete asset.localPath;
        continue;
      }
      const sha=await digest(source);
      if(asset.storage==="sidecar"&&((asset.sha256&&asset.sha256!==sha)||
          (asset.byteSize!=null&&asset.byteSize!==source.size)))throw new Error("附件校验失败，未保存资料库。");
      // Store bytes, not Blob objects. Safari/WebKit can reject Blob values in
      // IndexedDB on file origins even when ordinary records work correctly.
      // Uint8Array keeps the sidecar binary and portable on every supported web engine.
      pending.set(sha,new Uint8Array(await source.arrayBuffer()));
      asset.storage="sidecar";asset.filename=filename;asset.mimeType=mimeType;asset.byteSize=source.size;asset.sha256=sha;
      delete asset.dataUrl;delete asset.blob;delete asset.localPath;
    }
    return pending;
  }

  function mediaReferences(raw,into) {
    if(!raw||typeof raw!=="object")return false;
    let state;
    try{state=M.restore(structuredClone(raw));}catch{return false;}
    for(const board of Object.values(state.boards||{}))for(const asset of Object.values(board.assets||{})){
      if(asset.storage!=="sidecar")continue;
      if(!SHA_PATTERN.test(asset.sha256||"")||!Number.isSafeInteger(asset.byteSize)||asset.byteSize<1)return false;
      into.add(asset.sha256);
    }
    return true;
  }

  async function hydrateAssets(state) {
    const refs=[];
    for(const board of Object.values(state?.boards||{}))for(const asset of Object.values(board.assets||{})){
      if(asset.storage==="sidecar"&&SHA_PATTERN.test(asset.sha256||"")&&Number.isSafeInteger(asset.byteSize))refs.push(asset);
    }
    if(!refs.length)return state;
    const db=await open();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction("assets"), store=tx.objectStore("assets");
      const requests=refs.map(asset=>store.get(asset.sha256));
      tx.oncomplete=()=>{
        refs.forEach((asset,index)=>{
          const stored=requests[index].result;
          const bytes=stored instanceof Uint8Array?stored:
            stored instanceof ArrayBuffer?new Uint8Array(stored):
            ArrayBuffer.isView(stored)?new Uint8Array(stored.buffer,stored.byteOffset,stored.byteLength):null;
          if(bytes&&bytes.byteLength===asset.byteSize)
            asset.blob=new Blob([bytes],{type:asset.mimeType||"application/octet-stream"});
        });
        resolve(state);
      };
      tx.onabort=tx.onerror=()=>reject(tx.error);
    });
  }

  function hasInlineMedia(state) {
    for(const board of Object.values(state?.boards||{}))for(const asset of Object.values(board.assets||{})){
      if(typeof asset.dataUrl!=="string")continue;
      const comma=asset.dataUrl.indexOf(",");
      if(comma>=0&&asset.dataUrl.length>comma+1)return true;
    }
    return false;
  }

  async function commit(state) {
    const pending=await prepareAssets(state);
    const db=await open();
    await new Promise((resolve,reject)=>{
      let tx;
      try{tx=db.transaction(["boards","assets"],"readwrite",{durability:"strict"});}
      catch{tx=db.transaction(["boards","assets"],"readwrite");}
      const store=tx.objectStore("boards"), assets=tx.objectStore("assets");
      let keys,values,meta,reads=0,reason,started=false;
      const fail=message=>{reason=message;try{tx.abort();}catch{reject(message);}};
      const watch=(request,label)=>{request.onerror=()=>{if(!reason)reason=new Error(label+": "+(request.error?.name||"Error")+" "+(request.error?.message||""));};return request;};
      function begin(){
        if(reads!==3||started)return;
        started=true;
        if((meta?.generation??0)!==generation){fail(Object.assign(new Error("这个资料库已在另一处更新。"),{conflict:true}));return;}
        const records=new Map(keys.map((key,index)=>[key,values[index]]));
        const previous=records.get("current");
        const recoveryKey=recovered?"recovery:damaged":historyKeys[generation%historyKeys.length];
        const keep=new Set();
        let canCollect=mediaReferences(state,keep);
        if(previous!==undefined)canCollect=mediaReferences(previous,keep)&&canCollect;
        for(const [key,value] of records){
          if(typeof key!=="string"||!key.startsWith("recovery:")||key===recoveryKey)continue;
          if(value?.state!=null)canCollect=mediaReferences(value.state,keep)&&canCollect;
          else if(value!=null)canCollect=false;
        }
        try{
          for(const [sha,blob] of pending){
            watch(assets.put(blob,sha),"附件写入失败");
          }
          if(previous!==undefined){
            const priorMeta=meta;
            watch(store.put({generation,savedAt:priorMeta?.savedAt??Date.now(),state:previous},recoveryKey),"恢复点写入失败");
          }
          watch(store.put(state,"current"),"资料库索引写入失败");
          watch(store.put({generation:generation+1,savedAt:Date.now()},"current:meta"),"资料库版本写入失败");
          if(canCollect){
            const listed=watch(assets.getAllKeys(),"附件回收查询失败");
            listed.onsuccess=()=>{for(const key of listed.result)if(!keep.has(key))assets.delete(key);};
          }
        }catch(error){fail(error);}
      }
      const allKeys=watch(store.getAllKeys(),"索引读取失败");
      allKeys.onsuccess=()=>{keys=allKeys.result;reads++;begin();};
      const allValues=watch(store.getAll(),"索引快照读取失败");
      allValues.onsuccess=()=>{values=allValues.result;reads++;begin();};
      const metaRequest=watch(store.get("current:meta"),"资料库版本读取失败");
      metaRequest.onsuccess=()=>{meta=metaRequest.result;reads++;begin();};
      tx.oncomplete=()=>{generation++;recovered=false;mediaMigrationPending=false;resolve();};
      tx.onerror=event=>{if(!reason&&tx.error?.name!=="AbortError")reason=tx.error||event.target?.error||new Error("IndexedDB 写入事务失败。");};
      tx.onabort=()=>reject(reason||tx.error||new Error("本地附件和资料库索引未能一起保存。"));
    });
  }

  return {
    supportsSidecar:true,
    async load(){
      const [state,meta]=await read(["current","current:meta"]);
      generation=meta?.generation??0;
      if(state===undefined)return;
      try{
        if(state===null)throw new Error("本地资料库记录为空。");
        migrated=!state.library?.id;
        const restored=M.restore(state);
        mediaMigrationPending=hasInlineMedia(restored);
        return await hydrateAssets(restored);
      }
      catch(error){
        if(error.code==="SAGER_VERSION")throw error;
        for(const prior of await history()){
          try{if(prior.state!=null){
            const restored=M.restore(prior.state);recovered=true;migrated=!prior.state.library?.id;
            mediaMigrationPending=hasInlineMedia(restored);
            return await hydrateAssets(restored);
          }}catch{ /* Try the next saved snapshot. */ }
        }
        throw error;
      }
    },
    save(state){
      const snapshot=structuredClone(state);
      const next=queue.then(()=>commit(snapshot));
      queue=next.catch(()=>{});
      return next;
    },
    async checkpoints(){return (await history()).map(({generation,savedAt})=>({generation,savedAt}));},
    async checkpoint(id){
      await queue;
      const state=(await history()).find(item=>item.generation===id)?.state;
      return state?hydrateAssets(state):state;
    },
    async readUI(key){await queue;return (await read(["ui:"+key]))[0];},
    async listUI(prefix){
      await queue;
      const db=await open();
      return new Promise((resolve,reject)=>{
        const tx=db.transaction("boards"), result=[], cursor=tx.objectStore("boards").openCursor();
        cursor.onsuccess=()=>{
          const item=cursor.result;
          if(!item)return;
          if(typeof item.key==="string"&&item.key.startsWith("ui:"+prefix))result.push(item.value);
          item.continue();
        };
        tx.oncomplete=()=>resolve(result);
        tx.onabort=tx.onerror=()=>reject(tx.error);
      });
    },
    writeUI(key,value){
      const next=queue.then(()=>uiWrite(key,value));
      queue=next.catch(()=>{});
      return next;
    },
    recovered:()=>recovered,
    migrated:()=>migrated,
    mediaMigrationPending:()=>mediaMigrationPending
  };
}

