"use strict";

function createSagerStorage() {
  const historyKeys=["recovery:0","recovery:1","recovery:2"];
  let ready, generation=0, queue=Promise.resolve(), recovered=false, migrated=false;

  function open() {
    if(ready)return ready;
    ready=new Promise((resolve,reject)=>{
      const request=indexedDB.open("sagernote-mobile-web",1);
      request.onupgradeneeded=()=>request.result.createObjectStore("boards");
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
      request.onblocked=()=>reject(new Error("本地资料库存储暂不可用。"));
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

  async function commit(state) {
    const db=await open();
    await new Promise((resolve,reject)=>{
      let tx;
      try{tx=db.transaction("boards","readwrite",{durability:"strict"});}
      catch{tx=db.transaction("boards","readwrite");}
      const store=tx.objectStore("boards"), previous=store.get("current"), meta=store.get("current:meta");
      let reason;
      meta.onsuccess=()=>{
        const before=meta.result;
        if((before?.generation??0)!==generation){
          reason=Object.assign(new Error("这个资料库已在另一处更新。"),{conflict:true});
          tx.abort();return;
        }
        if(previous.result!==undefined){
          const previousKey=recovered?"recovery:damaged":historyKeys[generation%historyKeys.length];
          store.put({generation,savedAt:before?.savedAt??Date.now(),state:previous.result},previousKey);
        }
        store.put(state,"current");
        store.put({generation:generation+1,savedAt:Date.now()},"current:meta");
      };
      tx.oncomplete=()=>{generation++;recovered=false;resolve();};
      tx.onabort=tx.onerror=()=>reject(reason||tx.error);
    });
  }

  return {
    async load(){
      const [state,meta]=await read(["current","current:meta"]);
      generation=meta?.generation??0;
      if(state===undefined)return;
      try{
        if(state===null)throw new Error("本地资料库记录为空。");
        migrated=!state.library?.id;
        return M.restore(state);
      }
      catch(error){
        if(error.code==="SAGER_VERSION")throw error;
        for(const prior of await history()){
          try{if(prior.state!=null){const restored=M.restore(prior.state);recovered=true;return restored;}}
          catch{ /* Try the next saved snapshot. */ }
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
    async checkpoint(id){return (await history()).find(item=>item.generation===id)?.state;},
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
    migrated:()=>migrated
  };
}
