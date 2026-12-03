"use strict";

const L=window.SagerLibrary;
const libraryKinds={folder:"文件夹",canvas:"画板",document:"文档",file:"文件"};
const libraryIcons={folder:"folder",canvas:"board",document:"note",file:"file"};

function libraryItems({folder=null,query="",trash=false}){
  const needle=query.trim().normalize("NFKC").toLowerCase();
  const items=Object.values(L.entries(model)).filter(item=>{
    if(trash)return Boolean(item.trashedAt);
    if(!L.visible(model,item.id))return false;
    if(!needle)return item.parent===folder;
    return [item.name,...(item.tags||[]),...L.lineage(model,item.id).slice(0,-1).map(node=>node.name)]
      .some(value=>value.normalize("NFKC").toLowerCase().includes(needle));
  }).sort((a,b)=>Number(b.kind==="folder")-Number(a.kind==="folder")||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
  if(!items.length)return sub(trash?"回收站为空。":needle?"没有符合搜索的资料。":"这个文件夹还没有资料。");
  return items.map(item=>{
    const location=needle?L.lineage(model,item.id).slice(0,-1).map(node=>node.name).join(" / "):"";
    const details=[libraryKinds[item.kind],...(item.tags||[]),location].filter(Boolean).join(" · ");
    const icon=svg(libraryIcons[item.kind]);
    const label=`<span class="library-icon">${icon}</span><span class="library-label"><strong>${esc(item.name)}</strong><small>${esc(details)}</small></span>`;
    const main=trash?`<span class="library-item">${label}</span>`:
      `<button type="button" class="library-item" data-act="library-open"${idAttr(item.id)}${item.id===model.current?' aria-current="location"':''}>${label}${svg("right")}</button>`;
    const extra=trash?btn("library-recover","恢复","plain",idAttr(item.id)):
      `<button type="button" class="icon-button" data-act="library-manage"${idAttr(item.id)} aria-label="${esc("管理「"+item.name+"」")}">${svg("more")}</button>`;
    return `<div class="library-row">${main}${extra}</div>`;
  }).join("");
}

function libraryView(data){
  const {folder=null,trash=false}=data;
  const trail=L.lineage(model,folder);
  const breadcrumb=btn("library-folder","资料库","plain")+(trash?'<span class="library-crumb">回收站</span>':trail.map(item=>
    btn("library-folder",M.short(item.name,20),"plain",idAttr(item.id))).join(""));
  const tools=trash?"":row(btn("library-create","新建画板","primary",' data-kind="canvas"'),
    btn("library-create","新建文档","secondary",' data-kind="document"'),btn("library-create","新建文件夹","secondary",' data-kind="folder"'),
    btn("library-create","添加文件","secondary",' data-kind="file"'))+
    '<label class="search library-search"><span>'+svg("search")+'</span><span class="sr-only">搜索资料库</span>'+
    `<input type="search" id="library-search" maxlength="120" placeholder="搜名称、文件夹或标签" value="${esc(data.query)}"></label>`;
  return `<nav class="library-path" aria-label="资料路径">${breadcrumb}</nav>${tools}`+
    `<div id="library-items" class="library-items">${libraryItems(data)}</div>`+
    (!trash?'<div class="library-footer">'+row(btn("library-trash","回收站","plain"),btn("library-backup","备份与恢复","plain"))+"</div>":"");
}

function libraryForm({id,kind,folder=null}){
  const item=L.entry(model,id), type=item?.kind||kind;
  const name='<label class="field">名称'+(type==="file"&&!item?"（选填）":"")+
    `<input name="name" maxlength="90" value="${esc(item?.name)}" ${type==="file"&&!item?"":"required"}></label>`;
  const contents=type==="file"&&!item?'<label class="field">原文件<input name="file" type="file" required></label>':"";
  const available=Object.values(L.entries(model)).filter(node=>node.kind==="folder"&&L.visible(model,node.id)&&(!item||!L.inside(model,node.id,id)));
  const path=available.map(node=>`<option value="${esc(node.id)}"${node.id===(item?.parent??folder)?" selected":""}>${
    esc(L.lineage(model,node.id).map(part=>part.name).join(" / "))}</option>`).join("");
  const destination='<label class="field">文件夹<select name="parent"><option value="">资料库</option>'+path+"</select></label>";
  const tags='<label class="field">标签（选填）<input name="tags" maxlength="395" placeholder="用逗号分开" value="'+esc(item?.tags?.join("，"))+'"></label>';
  return '<form id="library-form">'+contents+name+destination+tags+error+
    `<button type="submit" class="primary">${item?"保存":"创建"}</button></form>`+
    (item?row(btn("library-archive","移到回收站","plain danger",idAttr(id))):"");
}

function libraryArchiveView({id}){
  const item=L.entry(model,id);
  return sub(item?.kind==="folder"?"这个文件夹及其下的资料可在回收站恢复。":"可在回收站恢复「"+(item?.name||"")+"」。")+
    row(btn("back","取消"),btn("library-archive-now","移到回收站","primary",idAttr(id)));
}

function libraryBackupView({items=[],message=""}){
  const checkpoints=items.map(item=>btn("library-checkpoint",new Date(item.savedAt).toLocaleString(),"ref-preview",` data-generation="${item.generation}"`)).join("");
  return sub(bridgeToken?"资料库存储在本机。将备份文件另存到其他磁盘可以跨设备恢复。":
    "资料库存储在当前浏览器和地址下。清除站点数据前请导出备份。")+row(btn("export-library","导出资料库","primary"),
    ...(!bridgeToken&&navigator.storage?.persist?[btn("persist-library","申请持久存储","plain")]:[]))+
    '<form id="library-restore-form"><label class="field">备份或画板包<input name="file" type="file" accept=".json,application/json" required></label>'+
    error+'<button class="secondary" type="submit">预览恢复</button></form>'+
    '<h3 class="sheet-subheading">本机恢复点</h3>'+(checkpoints||sub(message||"暂无恢复点。"));
}

function libraryRestoreView({backup}){
  const counts=backup.kind==="canvas"?"1 张画板 · "+backup.board.cards.length+" 张卡片":
    Object.entries(libraryKinds).map(([kind,label])=>Object.values(L.entries(backup.state)).filter(item=>item.kind===kind).length+" 个"+label).join(" · ");
  return sub(counts)+sub(backup.kind==="canvas"?"导入一张新画板。":"从备份恢复到新的文件夹，原资料会留在原处。")+
    error+row(btn("library-restore-now",backup.kind==="canvas"?"导入画板":"恢复到新文件夹","primary"));
}

function openLibrary(folder=L.entry(model,model.current)?.parent??null){
  show("library",{folder,query:""});
}

function refreshLibraryMenu(){
  const active=L.entry(model,model.current);
  $("active-book").textContent=active?.name||current().title;
  const selector=$("notebook");
  selector.innerHTML=libraryOptions();selector.value=model.current;
}

function libraryOptions(){
  return Object.keys(model.boards).filter(id=>L.visible(model,id)).map(id=>{
    const text=L.lineage(model,id).map(item=>item.name).join(" / ");
    return `<option value="${esc(id)}" ${model.current===id?"selected":""}>${esc(text)}</option>`;
  }).join("");
}

async function fillCheckpoints(){
  const active=modal;
  try{active.data.items=await storage.checkpoints();}
  catch{active.data.message="无法读取恢复点。可以导入已另存的备份。";}
  if(modal===active)renderModal(false,true);
}

async function saveLibraryChange(message){
  if(await save())toast(message);
  else toast("更改还在当前页面。请先导出资料库备份。");
}

async function exportLibrary(){
  const snapshot=structuredClone(model);
  try{
    for(const board of Object.values(snapshot.boards))await portableAssets(board);
    download(new Blob([JSON.stringify(L.pack(snapshot))],{type:"application/json"}),"SagerNote-资料库-"+new Date().toISOString().slice(0,10)+".sager.json");
  }catch{toast("资料库暂时无法导出，请重试。");}
}

async function submitLibrary(form,values){
  const active=modal;
  const submit=form.querySelector('[type="submit"]');submit.disabled=true;
  try{
    if(form.id==="library-restore-form"){
      const file=values.get("file");
      if(!file?.size)throw new Error("请选择备份文件。");
      const backup=L.unpack(JSON.parse(await file.text()));
      if(modal===active)show("libraryRestore",{backup,folder:active.data.folder},active);
      return;
    }
    let asset;
    if(!active.data.id&&active.data.kind==="file"){
      asset=M.capture(new FormData(form),"file");
      asset.dataUrl=await fileAsDataURL(asset.blob);delete asset.blob;
    }
    if(modal!==active)return;
    const name=String(values.get("name")||asset?.title||""), parent=String(values.get("parent")||"")||null;
    const tags=String(values.get("tags")||"").split(/[,，\n]/).map(value=>value.trim()).filter(Boolean);
    const item=active.data.id?L.update(model,active.data.id,{name,parent,tags}):L.create(model,{kind:active.data.kind,name,parent,tags,asset});
    refreshLibraryMenu();
    if(!active.data.id&&item.kind!=="folder"){
      switchBook(item.id,{editDocument:item.kind==="document",persist:false});
    }else openLibrary(item.kind==="folder"&&!active.data.id?item.id:parent);
    await saveLibraryChange(active.data.id?"已更新资料":"已创建「"+M.short(item.name,24)+"」");
  }catch(error){if(modal===active)$("form-error").textContent=error.message;}
  finally{submit.disabled=false;}
}

function archiveLibraryItem(id){
  const prior=model.current, parent=L.entry(model,id)?.parent??null;
  L.archive(model,id);
  if(model.current!==prior)doSwitch(model.current,{open:false,persist:false});
  refreshLibraryMenu();openLibrary(parent&&L.visible(model,parent)?parent:null);
  saveLibraryChange("已移到回收站");
}

function libraryAction(name,node){
  const id=node.dataset.id;
  try{
    switch(name){
      case "library": openLibrary();return true;
      case "library-folder": openLibrary(id||null);return true;
      case "library-open":
        if(L.entry(model,id)?.kind==="folder")openLibrary(id);
        else switchBook(id,{open:true});
        return true;
      case "library-create": show("libraryForm",{kind:node.dataset.kind,folder:modal.data.folder},modal);return true;
      case "library-manage": show("libraryForm",{id},modal);return true;
      case "library-trash": show("library",{trash:true},modal);return true;
      case "library-archive": show("libraryArchive",{id},modal);return true;
      case "library-archive-now":
        if(dirty()&&L.inside(model,model.current,id))show("unsaved",{action:"archive",id},modal);
        else archiveLibraryItem(id);
        return true;
      case "library-recover":
        L.recover(model,id);refreshLibraryMenu();renderModal(false,true);saveLibraryChange("已恢复资料");return true;
      case "library-backup": show("libraryBackup",{folder:modal?.data.folder??null},modal);fillCheckpoints();return true;
      case "export-library": exportLibrary();return true;
      case "persist-library":
        navigator.storage.persist().then(value=>toast(value?"浏览器已授予持久存储。":"浏览器未授予持久存储，请保留备份。"),()=>toast("当前浏览器无法申请持久存储。"));
        return true;
      case "library-checkpoint":{
        const active=modal;
        storage.checkpoint(Number(node.dataset.generation)).then(state=>{
          if(modal===active&&state)show("libraryRestore",{backup:{kind:"library",state:M.restore(state)},folder:active.data.folder},active);
        }).catch(error=>toast(error.message));
        return true;
      }
      case "library-restore-now":{
        const item=L.merge(model,modal.data.backup,modal.data.folder);
        refreshLibraryMenu();openLibrary(item.kind==="folder"?item.id:item.parent);saveLibraryChange("已恢复资料");return true;
      }
    }
  }catch(error){toast(error.message);return true;}
  return false;
}
