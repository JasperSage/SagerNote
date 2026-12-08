"use strict";

const L=window.SagerLibrary;
const libraryKinds={folder:"文件夹",canvas:"画板",document:"文档",file:"文件"};
const libraryIcons={folder:"folder",canvas:"board",document:"note",file:"file"};
let libraryFolder, libraryQuery="", libraryScope="all";

function libraryItems({folder=null,query="",trash=false}){
  const needle=query.trim().normalize("NFKC").toLowerCase();
  const items=Object.values(L.entries(model)).filter(item=>{
    if(trash)return Boolean(item.trashedAt);
    if(!L.visible(model,item.id))return false;
    if(!needle)return item.parent===folder;
    if(libraryScope==="folder"&&folder&&!L.inside(model,item.id,folder))return false;
    return [item.name,...(item.tags||[]),...L.lineage(model,item.id).slice(0,-1).map(node=>node.name)]
      .some(value=>value.normalize("NFKC").toLowerCase().includes(needle));
  }).sort((a,b)=>Number(b.kind==="folder")-Number(a.kind==="folder")||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
  const rows=items.map(item=>{
    const location=needle?L.lineage(model,item.id).slice(0,-1).map(node=>node.name).join(" / "):"";
    const details=[libraryKinds[item.kind],...(item.tags||[]),location].filter(Boolean).join(" · ");
    const icon=svg(libraryIcons[item.kind]);
    const label=`<span class="library-icon">${icon}</span><span class="library-label"><strong>${esc(item.name)}</strong><small>${esc(details)}</small></span>`;
    const main=trash?`<span class="library-item">${label}</span>`:
      `<button type="button" class="library-item" data-act="library-open"${idAttr(item.id)}${item.id===model.current?' aria-current="location"':''}>${label}</button>`;
    const extra=trash?btn("library-recover","恢复","plain",idAttr(item.id)):
      `<button type="button" class="icon-button" data-act="library-manage"${idAttr(item.id)} aria-label="${esc("管理「"+item.name+"」")}">${svg("more")}</button>`;
    return `<div class="library-row">${main}${extra}</div>`;
  }).join("");
  if(!needle)return rows||sub(trash?"回收站为空。":"这个文件夹还没有资料。");
  const matches=Object.values(L.entries(model)).flatMap(item=>{
    if(!L.visible(model,item.id)||!model.boards[item.id]||
       (libraryScope==="folder"&&folder&&!L.inside(model,item.id,folder)))return [];
    const board=model.boards[item.id], location=L.lineage(model,item.id).map(node=>node.name).join(" / ");
    return board.cards.filter(card=>{
      const text=[card.title,C.contentText(board,card)].join(" ").normalize("NFKC").toLowerCase();
      return text.includes(needle);
    }).map(card=>{
      const content=C.contentText(board,card)||card.title;
      const position=content.normalize("NFKC").toLowerCase().indexOf(needle);
      const start=Math.max(0,position-25);
      const snippet=(start?"…":"")+M.short(content.slice(start),95);
      return '<div class="library-row"><button class="library-item" data-act="library-open-card"'+idAttr(item.id)+
        ' data-card="'+esc(card.id)+'"><span class="library-icon">'+svg(card.kind)+'</span><span class="library-label"><strong>'+
        esc(card.title)+'</strong><small>'+esc(location+" · "+snippet)+'</small></span></button></div>';
    });
  }).join("");
  return rows+matches||sub("没有符合搜索的资料。");
}

function renderLibrary(){
  if(libraryFolder===undefined)libraryFolder=L.entry(model,model.current)?.parent??null;
  if(libraryFolder&&!L.visible(model,libraryFolder))libraryFolder=null;
  const trail=L.lineage(model,libraryFolder);
  const item=trail.at(-1);
  $("library-title").textContent=item?.name||"资料库";
  const parent=trail.at(-2);
  $("library-path").innerHTML=item?btn("library-folder",parent?.name||"资料库","plain",parent?idAttr(parent.id):"")+
    (trail.length>1?btn("library-path","路径","plain"):""):"";
  $("library-search").value=libraryQuery;
  renderLibraryItems();
}

function renderLibraryItems(){
  $("library-items").innerHTML=libraryItems({folder:libraryFolder,query:libraryQuery});
  $("library-scope").hidden=!libraryFolder||!libraryQuery.trim();
  for(const button of $("library-scope").querySelectorAll("button"))button.setAttribute("aria-pressed",button.dataset.scope===libraryScope);
}

function libraryPathView(){
  return menu(menuItem("library-folder","资料库"),...L.lineage(model,libraryFolder).map(item=>
    menuItem("library-folder",item.name,idAttr(item.id))));
}

function libraryMenuView(){
  return menu(
    libraryFolder?menuItem("library-manage","当前文件夹",idAttr(libraryFolder)):"",
    menuItem("library-trash","回收站"),menuItem("library-backup","备份与恢复"),menuItem("settings","设置"));
}

function libraryManageView({id}){
  const item=L.entry(model,id);
  return sub(item.name)+menu(
    menuItem("library-edit","重命名",' data-field="name"'),
    menuItem("library-edit","标签",' data-field="tags"'),
    menuItem("library-edit","移动到…",' data-field="parent"'),
    btn("library-archive","移到回收站","menu-item danger",idAttr(id)));
}

function libraryForm({id,kind,folder=null,field}){
  const item=L.entry(model,id), type=item?.kind||kind;
  let fields;
  if(field==="parent"){
    const available=Object.values(L.entries(model)).filter(node=>node.kind==="folder"&&L.visible(model,node.id)&&!L.inside(model,node.id,id));
    const path=available.map(node=>`<option value="${esc(node.id)}"${node.id===item.parent?" selected":""}>${
      esc(L.lineage(model,node.id).map(part=>part.name).join(" / "))}</option>`).join("");
    fields='<label class="field">文件夹<select name="parent"><option value="">资料库</option>'+path+"</select></label>";
  }else if(field==="tags"){
    fields='<label class="field">标签<input name="tags" maxlength="395" placeholder="用逗号分开" value="'+esc(item.tags?.join("，"))+'"></label>';
  }else if(type==="file"&&!item){
    fields='<label class="field">文件<input name="file" type="file" required></label>';
  }else{
    fields=`<label class="field">名称<input name="name" maxlength="90" value="${esc(item?.name)}" required></label>`;
  }
  return '<form id="library-form">'+fields+error+
    `<button type="submit" class="primary">${item?field==="parent"?"移动":"保存":type==="file"?"导入":"创建"}</button></form>`;
}

function libraryArchiveView({id}){
  const item=L.entry(model,id);
  return sub(item?.kind==="folder"?"这个文件夹及其下的资料可在回收站恢复。":"可在回收站恢复「"+(item?.name||"")+"」。")+
    row(btn("back","取消"),btn("library-archive-now","移到回收站","primary",idAttr(id)));
}

function libraryBackupView({items=[],message=""}){
  const checkpoints=items.map(item=>btn("library-checkpoint",new Date(item.savedAt).toLocaleString(),"ref-preview",` data-generation="${item.generation}"`)).join("");
  return sub(bridgeToken?"资料库保存在本机。完整资料包包含附件，可在其他设备恢复。":
    "资料库保存在当前浏览器和地址下。清除站点数据前请导出备份。完整资料包包含附件，可在其他设备恢复。")+
    row(btn("export-library-bundle","导出完整资料包","primary"),btn("export-library","导出 JSON","plain"),
    ...(!bridgeToken&&navigator.storage?.persist?[btn("persist-library","申请持久存储","plain")]:[]))+
    '<form id="library-restore-form"><label class="field">备份或画板包<input name="file" type="file" accept=".json,.sager.bundle,.bundle,application/json,application/zip" required></label>'+
    error+'<button class="secondary" type="submit">预览恢复</button></form>'+
    '<h3 class="sheet-subheading">本机恢复点</h3>'+(checkpoints||sub(message||"暂无恢复点。"));
}

function libraryRestoreView({backup}){
  const counts=backup.kind==="canvas"?"1 张画板 · "+backup.board.cards.length+" 张卡片":
    Object.entries(libraryKinds).map(([kind,label])=>Object.values(L.entries(backup.state)).filter(item=>item.kind===kind).length+" 个"+label).join(" · ");
  return sub(counts)+sub(backup.kind==="canvas"?"导入一张新画板。":"从备份恢复到新的文件夹，原资料会留在原处。")+
    error+row(btn("library-restore-now",backup.kind==="canvas"?"导入画板":"恢复到新文件夹","primary"));
}

function openLibrary(folder=libraryFolder===undefined?L.entry(model,model.current)?.parent??null:libraryFolder){
  if(folder!==libraryFolder)libraryQuery="";
  libraryFolder=folder;
  close();screen("library");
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

async function exportLibraryBundle(){
  try{
    const archive=await SagerBundle.pack(model);
    download(new Blob([archive],{type:"application/zip"}),"SagerNote-资料库-"+new Date().toISOString().slice(0,10)+".sager.bundle");
    toast("完整资料包已导出");
  }catch(error){toast(error.message||"资料包暂时无法导出，请重试。");}
}

async function submitLibrary(form,values){
  const active=modal;
  const submit=form.querySelector('[type="submit"]');submit.disabled=true;
  try{
    if(form.id==="library-restore-form"){
      const file=values.get("file");
      if(!file?.size)throw new Error("请选择备份文件。");
      const backup=file.name.toLowerCase().endsWith(".bundle")?
        await SagerBundle.unpack(file,{asBlobs:Boolean(storage.supportsSidecar)}):L.unpack(JSON.parse(await file.text()));
      if(modal===active)show("libraryRestore",{backup,folder:active.data.folder},active);
      return;
    }
    let asset;
    if(!active.data.id&&active.data.kind==="file"){
      asset=M.capture(new FormData(form),"file");
      if(asset.blob&&!storage.supportsSidecar){asset.dataUrl=await fileAsDataURL(asset.blob);delete asset.blob;}
    }
    if(modal!==active)return;
    const {id,kind,field,folder}=active.data;
    const name=String(values.get("name")||asset?.title||"");
    const tags=String(values.get("tags")||"").split(/[,，\n]/).map(value=>value.trim()).filter(Boolean);
    const change=field==="tags"?{tags}:field==="parent"?{parent:String(values.get("parent")||"")||null}:{name};
    const item=id?L.update(model,id,change):L.create(model,{kind,name,parent:folder,asset});
    if(!id&&item.kind!=="folder"){
      if(view==="library")libraryFolder=item.parent;
      switchBook(item.id,{editDocument:item.kind==="document",persist:false});
    }else if(!id)openLibrary(item.id);
    else {close();refreshBehind();}
    await saveLibraryChange(id?"已保存":"已创建「"+M.short(item.name,24)+"」");
  }catch(error){if(modal===active)$("form-error").textContent=error.message;}
  finally{submit.disabled=false;}
}

function archiveLibraryItem(id){
  const prior=model.current, parent=L.entry(model,id)?.parent??null;
  L.archive(model,id);
  if(model.current!==prior)doSwitch(model.current,{open:false,persist:false});
  if(libraryFolder&&!L.visible(model,libraryFolder))libraryFolder=parent&&L.visible(model,parent)?parent:null;
  openLibrary();
  saveLibraryChange("已移到回收站");
}

function libraryAction(name,node){
  const id=node.dataset.id;
  try{
    switch(name){
      case "library":
        if(dirty())show("unsaved",{action:"navigate",next:"library"});
        else openLibrary();
        return true;
      case "library-menu": show("libraryMenu");return true;
      case "library-folder": openLibrary(id||null);return true;
      case "library-path": show("libraryPath");return true;
      case "library-scope": libraryScope=node.dataset.scope;renderLibraryItems();return true;
      case "library-open-card":
        if(!L.visible(model,id)||!model.boards[id])return true;
        doSwitch(id,{open:false});
        focusBoard(node.dataset.card);
        show("preview",{id:node.dataset.card,returnToLibrary:true});
        return true;
      case "library-open":
        if(L.entry(model,id)?.kind==="folder")openLibrary(id);
        else switchBook(id,{open:true,returnToLibrary:["document","file"].includes(L.entry(model,id)?.kind)});
        return true;
      case "library-create": show("libraryForm",{kind:node.dataset.kind,folder:modal.data.folder},modal);return true;
      case "library-manage": show("libraryManage",{id},modal);return true;
      case "library-edit": show("libraryForm",{id:modal.data.id,field:node.dataset.field},modal);return true;
      case "library-trash": show("libraryTrash",{},modal);return true;
      case "library-archive": show("libraryArchive",{id},modal);return true;
      case "library-archive-now":
        if(dirty()&&L.inside(model,model.current,id))show("unsaved",{action:"archive",id},modal);
        else archiveLibraryItem(id);
        return true;
      case "library-recover":
        L.recover(model,id);refreshBehind();renderModal(false,true);saveLibraryChange("已恢复资料");return true;
      case "library-backup": show("libraryBackup",{folder:libraryFolder??null},modal);fillCheckpoints();return true;
      case "export-library": exportLibrary();return true;
      case "export-library-bundle": exportLibraryBundle();return true;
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
        openLibrary(item.kind==="folder"?item.id:item.parent);saveLibraryChange("已恢复资料");return true;
      }
    }
  }catch(error){toast(error.message);return true;}
  return false;
}

