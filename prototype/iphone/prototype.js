"use strict";

const M = window.SagerModel;
const $ = name => document.getElementById(name);
const sheet = $("sheet");
const stage = $("stage");
const board = $("board");
const encoder = new TextEncoder();
const storage = M.storage();
const names = { A:"访谈示例", B:"阅读示例", P:"我的笔记" };
const kinds = { note:"笔记", result:"AI 笔记", audio:"录音", image:"图片", link:"网页链接" };
const permissions = { read:"只能读", add:"可以读和新建笔记", edit:"也可修改自己写的笔记" };
const icons = {
  plus:'<path d="M12 5v14M5 12h14"/>',
  note:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 8h7m-7 4h7m-7 4h5"/>',
  result:'<path d="M12 3v5m-2.5-2.5h5M6 9 3 12l3 3m12-6 3 3-3 3M7 20h10"/>',
  board:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h4v4H7zm7 5h3v3h-3z"/>',
  book:'<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 16h14M9 8h6"/>',
  settings:'<path d="M4 8h16M4 16h16"/><circle cx="9" cy="8" r="2" fill="#f9f8f2"/><circle cx="15" cy="16" r="2" fill="#f9f8f2"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
  cloud:'<path d="M7 17a4 4 0 0 1-1-7.9 6 6 0 0 1 11.7 2.1A3 3 0 1 1 17 17H7z"/>',
  search:'<circle cx="10.5" cy="10.5" r="5.7"/><path d="m15 15 4.2 4.2"/>',
  paperclip:'<path d="M19 11.8 11 20a4.2 4.2 0 1 1-6-6l9.3-9.3a2.8 2.8 0 0 1 4 4l-9 9a1.1 1.1 0 0 1-1.6-1.6l8-8"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  fit:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/><circle cx="12" cy="12" r="2"/>',
  lasso:'<path d="M10.5 19C5 18.5 2.5 15 3.4 11.1 4.5 6.5 10 3 15.2 4.1c4.3.9 6.4 4 5 7.8-1.6 4.4-7.9 6.8-11 4.7-1.9-1.3-.8-3.1 1.5-2.8 2.2.3 2 4.5-1 6.5l-2 1"/>',
  multi:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 2.7 2.7L16 9.5"/>',
  back:'<path d="m14.5 5-7 7 7 7"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  right:'<path d="m9 5 7 7-7 7"/>',
  check:'<path d="m5 12 4.5 4.5L19 7"/>',
  audio:'<path d="M3 11v2M7.5 8v8M12 4v16m4.5-12v8M21 10v4"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m4 16 5-5 3.5 3.5 3-3 4.5 4.5"/><circle cx="15.8" cy="8" r=".8"/>',
  link:'<path d="m9.5 15 5-5m-8 9h0a4 4 0 0 1-2.8-6.8l3.3-3.3a4 4 0 0 1 5.6 0m-1.2 5.9a4 4 0 0 0 5.6 0l3.4-3.4a4 4 0 1 0-5.7-5.7l-1.5 1.5"/>'
};
const svg = name => '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+"</svg>";
const brand='<svg class="mark" viewBox="0 0 38 38" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" aria-hidden="true"><path d="M12 28c-7-1-9-6-5-12 4-5 13-9 19-6 7 3 5 10 0 14-4 3-12 5-14 1-1-3 5-4 4-1-1 5-6 8-12 9"/><path d="M20 19c3-2 6-5 7-9m-8 10c3 0 6 1 8 2"/></svg><span>SagerNote</span>';
const esc = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const btn = (action, text, type="secondary", data="") => '<button type="button" class="'+type+'" data-act="'+action+'"'+data+'>'+esc(text)+"</button>";
const row = (...actions) => '<div class="actions">'+actions.join("")+"</div>";
const idAttr = id => ' data-id="'+esc(id)+'"';
const sub = text => '<p class="help">'+esc(text)+"</p>";
const error = '<p class="message" id="form-error" role="status"></p>';
const time = value => new Date(value).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});

let model = M.fresh();
let view = "notes";
let filter = "all";
let boardSeen = false;
let mode = "idle";
let selected = new Set();
let edit = null;
let modal = null;
let trigger = null;
let granted = null;
let agent = agentState();
let saveTicket = 0;
let persisted = false;
let toastTimer = 0;
const urls = new Map();
const current = () => model.boards[model.current];
const card = id => M.getCard(current(),id);
const isNote = item => item.kind === "note" || item.kind === "result";

function agentState() {
  return { client:"Cursor", level:"read", query:"", text:"", output:"", command:"", hits:[], refs:[], target:null, written:null, request:"" };
}

function toast(text) {
  $("toast").textContent=text;
  $("toast").hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$("toast").hidden=true,2800);
}

function status(text) {
  for (const label of document.querySelectorAll(".storage-label")) label.textContent=text;
}

function save() {
  if (!persisted) return;
  const ticket = ++saveTicket;
  status("保存中");
  storage.save(model).then(() => {
    if (ticket===saveTicket) status("已保存在此浏览器");
  }).catch(() => {
    if (ticket===saveTicket) { persisted=false; status("本次会话"); toast("浏览器未能保存。重要文字可导出为 Markdown。"); }
  });
}

function asset(item) {
  if (item.dataUrl) return item.dataUrl;
  if (!item.blob) return window.SagerSamples[item.sample] || "";
  if (!urls.has(item.blob)) urls.set(item.blob,URL.createObjectURL(item.blob));
  return urls.get(item.blob);
}

function cleanupAssets() {
  const live=new Set(Object.values(model.boards).flatMap(workspace=>workspace.cards).map(item=>item.blob).filter(Boolean));
  for (const [blob,url] of urls) if (!live.has(blob)) { URL.revokeObjectURL(url); urls.delete(blob); }
}

const shot=(label,large=false)=>'<div class="sample-shot'+(large?' large':'')+'"><span aria-hidden="true"></span><span>✓ '+esc(label)+"</span></div>";
const wave=()=>'<div class="wave" aria-hidden="true">'+[11,17,24,19,10,23,15,7,17,24,15,21,25,14,8,18,22,12,16,8].map(n=>'<i style="--height:'+n+'px"></i>').join("")+"</div>";

function renderList() {
  const value=$("search").value.trim().normalize("NFKC").toLocaleLowerCase();
  const all=current().cards;
  const matches=all.filter(item=>{
    if (filter==="note"&&!isNote(item) || filter==="file"&&isNote(item)) return false;
    return !value || [item.title,item.body,item.url].filter(Boolean).some(part=>part.normalize("NFKC").toLocaleLowerCase().includes(value));
  }).slice().sort((a,b)=>(b.updated||0)-(a.updated||0) || Number(isNote(b))-Number(isNote(a)));
  $("note-count").textContent=all.filter(isNote).length+" 条笔记 · "+all.filter(item=>!isNote(item)).length+" 个文件或链接";
  for (const button of document.querySelectorAll("[data-filter]")) button.setAttribute("aria-pressed",button.dataset.filter===filter);
  $("note-list").innerHTML=matches.length ? matches.map(item=>{
    const description=M.short(item.body || item.url || item.filename || kinds[item.kind],88);
    return '<button class="list-item" data-act="open-card"'+idAttr(item.id)+'><span class="list-icon" data-kind="'+item.kind+'">'+svg(item.kind)+'</span><span class="list-copy"><strong>'+esc(item.title)+'</strong><small>'+esc(description)+'</small></span><span class="list-end">'+esc(item.anchor || (item.updated ? time(item.updated) : kinds[item.kind]))+svg("right")+"</span></button>";
  }).join("") : '<div class="empty"><h2>'+(value?"找不到匹配的记录":"这里还没有内容")+"</h2><p>"+
    (value?"换个词，或清空搜索。":"写一条笔记，或导入一张图片、一段录音。")+"</p>"+(value?btn("clear-search","清空搜索"):btn("new","写第一条笔记","primary"))+"</div>";
}

function renderBoard() {
  if (view!=="board") return;
  stage.innerHTML=current().cards.map(item=>{
    let preview=item.kind==="audio"?wave():item.sampleStatus?shot(item.sampleStatus):
      item.kind==="image"&&(item.blob||item.dataUrl)?'<img class="thumb" src="'+esc(asset(item))+'" alt="">':
      '<span class="card-short">'+esc(M.short(item.body||item.url,103))+"</span>";
    return '<button type="button" class="card" data-kind="'+item.kind+'"'+idAttr(item.id)+' style="left:'+item.x+'px;top:'+item.y+'px;width:'+item.width+
      'px"><span class="card-label">'+svg(item.kind)+esc(kinds[item.kind])+'</span><strong>'+esc(item.title)+'</strong>'+preview+
      '<span class="card-check" aria-hidden="true">'+svg("check")+"</span></button>";
  }).join("");
  selectionUI();
}

function selectionUI() {
  for (const item of stage.querySelectorAll(".card")) {
    if (mode==="idle") item.removeAttribute("aria-pressed");
    else item.setAttribute("aria-pressed",selected.has(item.dataset.id));
  }
  for (const name of ["lasso","multi"]) {
    document.querySelector('.board-bar [data-act="'+name+'"]').setAttribute("aria-pressed",mode===name);
  }
  $("selection").textContent=selected.size ? "选中了 "+selected.size+" 张卡" : "还没选中卡片";
  $("organize").disabled=selected.size===0;
  board.dataset.mode=mode;
  $("board-hint").textContent=mode==="lasso"?"沿卡片外围画一圈":mode==="multi"?"点卡片选中，再点一次取消":
    current().cards.length?"":"画板为空，点下方「添加」开始";
}

const gestures=createSagerGestures(board,stage,$("ink-path"),{
  mode:()=>mode,
  armLasso(){mode="lasso";selectionUI();},
  cancelArm(){mode="idle";selectionUI();},
  select(ids){selected=new Set(ids);selectionUI();if(!ids.length)toast("圈里没有卡片中心，试试画大一点。");},
  move(id,x,y){const item=card(id);if(item){Object.assign(item,{x,y});save();}}
});

function clearSelection() { selected.clear(); mode="idle"; gestures.clear(); }

function screen(name) {
  view=name;
  for(const id of ["notes","board","editor"]) $(id+"-screen").hidden=id!==view;
  $("bottom-nav").hidden=view==="editor";
  $("active-book").textContent=names[model.current];
  $("notebook").value=model.current;
  for(const button of document.querySelectorAll("[data-nav]")) {
    if(button.dataset.nav===view) button.setAttribute("aria-current","page");
    else button.removeAttribute("aria-current");
  }
  if(view==="notes") renderList();
  if(view==="board"){
    renderBoard();
    if(!boardSeen){gestures.fit();boardSeen=true;}
  }
}

function focusBoard(id) {
  const element=Array.from(stage.querySelectorAll(".card")).find(item=>item.dataset.id===id);
  gestures.scrollTo(element);
}

function draftSnapshot() {
  return JSON.stringify([$("edit-title").value,$("edit-body").value,edit.refs]);
}
function dirty() { return view==="editor"&&edit&&draftSnapshot()!==edit.original; }

function setEditor(record={},from=view,message="") {
  edit={id:record.id||null,rev:record.rev||0,refs:(record.refs||[]).map(item=>({...item})),from:from==="board"?"board":"notes",original:""};
  close();
  screen("editor");
  $("editor-screen").scrollTop=0;
  $("edit-title").value=record.title||"";
  $("edit-body").value=record.body||"";
  edit.original=record.id?draftSnapshot():JSON.stringify(["","",[]]);
  $("editor-status").textContent=message;
  $("editor-footer").innerHTML=record.id?row(btn("download-note","导出 Markdown"),btn("confirm-delete","删除笔记","plain danger",idAttr(record.id))):"";
  renderReferences();
  $("edit-title").focus({preventScroll:true});
}

function reference(item,action) {
  return '<button type="button" class="ref-preview" data-act="'+action+'"'+idAttr(item.id)+'>'+svg(item.kind)+
    '<span>'+esc((item.anchor?item.anchor+" · ":"")+item.title)+'</span>'+svg("right")+"</button>";
}

function renderReferences() {
  const initial=edit.refs;
  $("references").innerHTML=initial.length?initial.map(ref=>{
    const item=card(ref.id);
    const control=!item||item.rev!==ref.rev
      ?'<span class="ref-preview">出处缺失或已更新</span>':reference(item,"preview");
    const remove='<button type="button" class="icon-button" aria-label="移除附件" data-act="remove-ref"'+idAttr(ref.id)+'>'+svg("close")+"</button>";
    return '<div class="ref-line">'+control+remove+"</div>";
  }).join(""):'<p class="help">可以把图片、录音、链接或已有笔记加到这里。</p>';
}

function saveEditor() {
  try {
    const record=M.saveNote(current(),{...edit,title:$("edit-title").value,body:$("edit-body").value});
    const from=edit.from;
    edit=null;
    clearSelection();
    screen(from);
    if(from==="board")focusBoard(record.id);
    save();
    toast("已保存「"+M.short(record.title,24)+"」。");
  } catch(e) { $("editor-status").textContent=e.message; }
}

function switchBook(value) {
  if(!model.boards[value]||value===model.current)return;
  if(dirty()) { $("notebook").value=model.current; show("unsaved",{action:"book",book:value});return; }
  doSwitch(value);
}
function doSwitch(value) {
  model.current=value; clearSelection(); boardSeen=false; granted=null; agent=agentState(); filter="all";
  $("search").value="";
  edit=null; close(); screen("notes"); save();
}

const titles={settings:"设置",import:"导入文件",preview:"查看原件",attach:"添加附件",boardAdd:"添加到画板",activity:"最近操作",delete:"删除这条笔记？",unsaved:"这次改动还没保存",agent:"连接其他 AI"};
const renderers={settings:settingsView,import:importView,preview:previewView,attach:attachView,boardAdd:boardAddView,activity:activityView,delete:deleteView,unsaved:unsavedView,agent:agentView};

function stopAudio() { sheet.querySelectorAll("audio").forEach(el=>el.pause()); }
function renderModal(focus=true,keep=false) {
  const pos=sheet.scrollTop;
  stopAudio();
  $("sheet-title").textContent=titles[modal.type];
  $("sheet-back").hidden=!modal.parent;
  $("sheet-body").innerHTML=renderers[modal.type](modal.data);
  sheet.scrollTop=keep?pos:0;
  if(focus)$("sheet-title").focus({preventScroll:true});
}
function show(type,data={},parent=null) {
  if(!sheet.open) {
    trigger=document.activeElement;
    if (typeof sheet.showModal==="function") sheet.showModal();
    else sheet.setAttribute("open","");
  }
  modal={type,data,parent};
  renderModal();
}
function close() {
  if(!sheet.open)return;
  stopAudio();modal=null;
  if(typeof sheet.close==="function")sheet.close();
  else sheet.removeAttribute("open");
  if(trigger?.isConnected)trigger.focus({preventScroll:true});
}
function back() {
  if(!modal?.parent)return close();
  modal=modal.parent;renderModal();
}

function settingsView() {
  return '<label class="field">工作区<select id="modal-notebook">'+Object.entries(names).map(([id,title])=>'<option value="'+id+'"'+(model.current===id?" selected":"")+">"+esc(title)+"</option>").join("")+
    '</select></label><p class="help">'+(persisted?"笔记与导入文件保存在这个浏览器。打开方式换成其他网址时，使用的是另一份本地记录。":"这个浏览器暂未开放本地保存。重要文字可导出为 Markdown。")+
    "</p>"+row(btn("agent","连接其他 AI"),btn("activity","最近操作"))+
    (model.current!=="P"?row(btn("personal","打开我的笔记","primary")):"");
}
function boardAddView(){return row(btn("new","新建笔记","primary"),btn("import","导入文件"));}
function importView({kind="file"}) {
  const tabs=row(btn("import-kind","图片 / 录音","secondary",' data-kind="file" aria-pressed="'+(kind==="file")+'"'),btn("import-kind","网页链接","secondary",' data-kind="link" aria-pressed="'+(kind==="link")+'"'));
  const field=kind==="link"?'<label class="field">网页地址<input name="url" inputmode="url" maxlength="1200" placeholder="https://"></label>':
    '<label class="field">选择图片或音频<input name="file" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif,audio/*,.m4a"></label>';
  return tabs+'<form id="import-form" data-kind="'+kind+'">'+field+'<label class="field">文件名或标题（可选）<input name="title" maxlength="70"></label>'+
    '<label class="field">备注（可选）<textarea name="body" maxlength="2400" placeholder="给这份材料留一段可搜索的文字"></textarea></label>'+
    error+'<button class="primary" type="submit">'+(modal.data.toEditor?"添加到这条笔记":"保存文件")+"</button></form>";
}
function attachView() {
  const choice=current().cards.filter(item=>item.id!==edit.id&&!edit.refs.some(ref=>ref.id===item.id));
  return row(btn("attach-import","导入新文件","primary"))+sub("也可以引用这张画板上已有的资料。")+
    choice.map(item=>reference(item,"use-reference")).join("");
}
function previewView({id}) {
  const item=card(id);
  if(!item)return sub("这条记录已删除。");
  let media="";
  if(item.kind==="audio")media='<audio class="audio-view" controls preload="metadata" src="'+esc(asset(item))+'"></audio><p class="message media-message" role="status"></p>';
  else if(item.kind==="image")media=(item.blob||item.dataUrl)?'<img class="media-view" alt="'+esc(item.title)+'" src="'+esc(asset(item))+'">':shot(item.sampleStatus,true);
  else if(item.url)media='<p class="codebox">'+esc(item.url)+"</p>"+
    (/^https?:\/\//i.test(item.url)?row('<a class="secondary source-link" target="_blank" rel="noopener noreferrer" href="'+esc(item.url)+'">打开网页</a>'):"");
  return '<p class="subline">'+esc(kinds[item.kind]+(item.anchor?" · 原录音位置 "+item.anchor:""))+'</p><h3>'+esc(item.title)+'</h3>'+media+
    (item.blob||item.dataUrl||item.sample?row(btn("download-asset","下载原文件","secondary",idAttr(item.id))):"")+
    (item.body?'<p class="read-copy">'+esc(item.body)+"</p>":"")+
    (item.kind==="audio"&&item.sample?sub("这是可播放的示例片段。"):"");
}
function activityView() {
  const entries=current().activity;
  if(!entries.length)return sub("新建、编辑和删除笔记后，可以在这里查看记录。");
  return entries.slice(0,18).map(item=>{
    const entry=card(item.node);
    const canUndo=!item.undone&&!item.reversal&&(item.removed?!entry:entry?.rev===item.rev);
    const note=item.undone?" · 已撤销":!canUndo&&!item.reversal?" · 此项已变化":"";
    return '<article class="ledger-item"><strong>'+esc(item.title)+'</strong><p class="subline">'+esc(time(item.at)+" · "+item.node+note)+'</p>'+
      row(entry?btn("preview","查看","secondary",idAttr(item.node)):"",canUndo?btn("undo",item.removed?"恢复":"撤销","secondary",idAttr(item.id)):"")+"</article>";
  }).join("");
}
function deleteView({id}) {return sub("你可以在「最近操作」恢复这条笔记。")+row(btn("close","取消"),btn("delete-now","删除","primary",idAttr(id)));}
function unsavedView(){return sub("返回会丢失本次编辑。")+row(btn("close","继续编辑","primary"),btn("leave-now","放弃这次改动"));}

function agentView() {
  if(!granted)return sub("这是浏览器里的连接演示。它只访问当前工作区，刷新后要重新授权。")+
    '<form id="authorize"><label class="field">给谁使用<select name="client"><option>Cursor</option><option>ChatGPT</option><option>自建 AI</option></select></label>'+
    '<label class="field">这次允许<select name="level">'+Object.entries(permissions).map(([id,text])=>'<option value="'+id+'">'+esc(text)+"</option>").join("")+
    '</select></label><button class="primary" type="submit">允许访问「'+esc(names[model.current])+'」</button></form>';
  const hits=agent.hits.map(hit=>reference(hit.card,"agent-open")).join("");
  const outcome=agent.command?'<pre class="codebox">'+esc(agent.command+"\n"+agent.output)+"</pre>":"";
  const target=agent.target&&card(agent.target.id);
  const canEdit=granted.level==="edit"&&target?.owner===granted.id;
  const write=granted.level==="read"?sub("你只允许它读。断开后，可以重新选择是否允许写。"):
    '<form id="agent-write"><label class="field">要写到笔记里的内容<textarea name="text" maxlength="700">'+esc(agent.text)+'</textarea></label>'+
    sub(agent.refs.length?"已附上 "+agent.refs.length+" 条来源。":"打开一条原件即可附上它。")+row(canEdit?btn("agent-edit","更新这条笔记"):"",
    '<button class="primary" type="submit">写成新笔记</button>')+"</form>";
  return sub(granted.client+" · "+permissions[granted.level])+row(btn("agent-outline","看有哪些笔记"),btn("revoke","断开连接"))+
    '<form id="agent-find"><label class="field">搜索标题或正文<input name="query" maxlength="80" value="'+esc(agent.query)+'"></label><button class="secondary" type="submit">搜索</button></form>'+
    outcome+hits+write+(agent.written&&card(agent.written)?row(btn("agent-result","打开已写入的笔记")):"");
}

function writeAgent(asEdit=false) {
  if(!granted)return;
  const input=agent.text.trim();
  const target=asEdit?agent.target:null;
  const signature=JSON.stringify([input,agent.refs]);
  agent.command=(target?"edit "+target.id+"@"+target.rev+" ":"add note ")+JSON.stringify(M.short(input,75));
  try {
    if(!asEdit&&signature===agent.request&&card(agent.written)) {
      agent.output="这条笔记已经写入。";renderModal(false,true);return;
    }
    const result=M.writeFromAgent(current(),granted,input,agent.refs,target);
    if(!asEdit)agent.request=signature;
    agent.written=result.id; agent.target={id:result.id,rev:result.rev};
    agent.output="已写入 "+result.id+"@"+result.rev+"。现在可以搜到这条笔记。";
    agent.hits=[];save();refreshBehind();
  } catch(e){agent.output=e.message;}
  renderModal(false,true);
}

function openCard(id) {
  const item=card(id);
  if(!item)return;
  if(isNote(item))setEditor(item);
  else show("preview",{id},modal);
}
function refreshBehind() {
  if(view==="notes")renderList();
  else if(view==="board")renderBoard();
  else if(edit)renderReferences();
}
function download(blob,filename) {
  const uri=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=uri; a.download=filename;
  a.click();setTimeout(()=>URL.revokeObjectURL(uri),1000);
}

function downloadNote() {
  const title=$("edit-title").value||"笔记";
  const filename=(title.replace(/[<>:"/\\|?*]+/g,"_").slice(0,55)||"笔记")+".md";
  download(new Blob(["# "+title+"\n\n"+$("edit-body").value+"\n"],{type:"text/markdown;charset=utf-8"}),filename);
}

function downloadAsset(item) {
  if(!item)return;
  if(item.blob){download(item.blob,item.filename);return;}
  const parts=/^data:([^,]*?);base64,([\s\S]+)$/.exec(asset(item));
  if(!parts)return;
  const bytes=Uint8Array.from(atob(parts[2]),char=>char.charCodeAt(0));
  download(new Blob([bytes],{type:parts[1]}),item.filename||item.sample);
}

function act(name,node) {
  const id=node.dataset.id;
  switch(name) {
    case "notes":
    case "board": screen(name);break;
    case "settings": show("settings");break;
    case "personal": switchBook("P");break;
    case "new": setEditor();break;
    case "open-card": openCard(id);break;
    case "clear-search": $("search").value="";renderList();break;
    case "filter": filter=node.dataset.filter;renderList();break;
    case "close": close();break;
    case "back": back();break;
    case "fit": gestures.fit();break;
    case "lasso":
    case "multi":
      if(mode===name)clearSelection();
      else {mode=name;gestures.clear();}
      selectionUI();break;
    case "add-to-board": show("boardAdd");break;
    case "organize":
      if(selected.size&&view==="board"&&!sheet.open)setEditor(M.draftNote(current(),Array.from(selected),model.current),"board","已生成草稿，可编辑再保存");
      break;
    case "leave-editor":
      if(dirty())show("unsaved",{action:"leave"});
      else {const from=edit.from;edit=null;screen(from);}
      break;
    case "leave-now":
      if(modal.data.action==="book")doSwitch(modal.data.book);
      else {const from=edit.from;edit=null;close();screen(from);}
      break;
    case "save-note": saveEditor();break;
    case "confirm-delete": show("delete",{id});break;
    case "delete-now": M.removeCard(current(),id);cleanupAssets();edit=null;close();save();screen("notes");toast("已删除。可以在「最近操作」恢复。");break;
    case "download-note": downloadNote();break;
    case "download-asset": downloadAsset(card(id));break;
    case "import": show("import",{kind:"file",toEditor:false},modal);break;
    case "import-kind": modal.data.kind=node.dataset.kind;renderModal();break;
    case "attach": show("attach");break;
    case "attach-import": show("import",{kind:"file",toEditor:true},modal);break;
    case "use-reference":
      if(card(id))edit.refs.push({id,rev:card(id).rev});
      close();renderReferences();break;
    case "remove-ref": edit.refs=edit.refs.filter(ref=>ref.id!==id);renderReferences();break;
    case "preview": show("preview",{id},modal);break;
    case "activity": show("activity",{},modal);break;
    case "undo":
      try {M.undo(current(),id); if(!current().cards.length)clearSelection(); else for(const key of selected)if(!card(key))selected.delete(key);
        cleanupAssets();refreshBehind();save();renderModal(false,true);}
      catch(e){close();toast(e.message);}
      break;
    case "agent": show("agent",{},modal);break;
    case "agent-outline":
      agent.command="outline 8";
      agent.output=M.projection(current().cards.slice(0,8).map(item=>item.id+"  "+item.title))||"还没有笔记。";
      agent.hits=[];renderModal(false,true);break;
    case "agent-open": {
      const item=card(id);
      if(!item||!granted)break;
      if(!agent.refs.some(ref=>ref.id===id)&&item.owner!==granted.id)agent.refs=agent.refs.concat({id,rev:item.rev}).slice(-8);
      if(item.owner===granted.id)agent.target={id,rev:item.rev};
      agent.command="open "+id;agent.output=item.title;
      show("preview",{id},modal);break;
    }
    case "agent-edit": writeAgent(true);break;
    case "agent-result": openCard(agent.written);break;
    case "revoke": granted=null;agent=agentState();renderModal();break;
  }
}

document.addEventListener("click", event=>{
  const button=event.target.closest("[data-act]");
  if(button){act(button.dataset.act,button);return;}
  const item=event.target.closest(".card");
  if(!item||gestures.ignoredTap())return;
  const id=item.dataset.id;
  if(mode==="idle")openCard(id);
  else {if(selected.has(id))selected.delete(id);else selected.add(id);gestures.clear();selectionUI();}
});

const organize=$("organize");
let touch=null;
organize.addEventListener("pointerdown",event=>{
  if(event.pointerType==="touch"&&event.isPrimary)touch={id:event.pointerId,x:event.clientX,y:event.clientY};
});
organize.addEventListener("pointercancel",()=>{touch=null;});
organize.addEventListener("pointerup",event=>{
  const start=touch;touch=null;
  if(start?.id===event.pointerId&&Math.hypot(start.x-event.clientX,start.y-event.clientY)<9)act("organize",organize);
});

$("search").addEventListener("input",renderList);
$("notebook").addEventListener("change",event=>switchBook(event.target.value));
sheet.addEventListener("change",event=>{if(event.target.id==="modal-notebook")switchBook(event.target.value);});
sheet.addEventListener("cancel",event=>{event.preventDefault();back();});
const audioUnavailable="录音暂时无法播放，可以下载原文件打开。";
sheet.addEventListener("stalled",event=>{
  if(event.target.matches?.(".audio-view")&&!event.target.readyState)event.target.nextElementSibling.textContent=audioUnavailable;
},true);
sheet.addEventListener("loadedmetadata",event=>{
  if(event.target.matches?.(".audio-view"))event.target.nextElementSibling.textContent="";
},true);
sheet.addEventListener("error",event=>{
  if(event.target.matches?.(".audio-view")){event.target.nextElementSibling.textContent=audioUnavailable;return;}
  if(!event.target.matches?.(".media-view,.audio-view"))return;
  const message=document.createElement("p");
  message.className="message";
  message.setAttribute("role","status");
  message.textContent="这个浏览器无法打开该文件。笔记和文件仍然保存在这里。";
  event.target.replaceWith(message);
},true);
sheet.addEventListener("input",event=>{
  if(event.target.form?.id==="agent-write")agent.text=event.target.value;
  if(event.target.form?.id==="agent-find")agent.query=event.target.value;
});
sheet.addEventListener("click",event=>{
  if(event.target!==sheet)return;
  const box=sheet.getBoundingClientRect();
  if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)close();
});
function fileAsDataURL(file) {
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(String(reader.result));
    reader.onerror=()=>reject(new Error("读取文件失败，请重新选一次。"));
    reader.onabort=()=>reject(new Error("读取已取消。"));
    reader.readAsDataURL(file);
  });
}

sheet.addEventListener("submit",async event=>{
  event.preventDefault();
  const form=event.target;
  const values=new FormData(form);
  if(form.id==="import-form"){
    const scope=current();
    const active=modal;
    const attachmentEditor=active.data.toEditor?edit:null;
    const submit=form.querySelector('[type="submit"]');
    submit.disabled=true;
    try {
      const asset=M.capture(values,form.dataset.kind);
      if(asset.blob){
        // A plain data URL persists across WebKit file origins that reject storing File objects.
        asset.dataUrl=await fileAsDataURL(asset.blob);
        delete asset.blob;
      }
      if(modal!==active||current()!==scope||(attachmentEditor&&edit!==attachmentEditor))return;
      const item=M.append(scope,asset,"导入文件");
      if(attachmentEditor) attachmentEditor.refs.push({id:item.id,rev:item.rev});
      close();save();refreshBehind();
      if(view==="board")focusBoard(item.id);
      toast("已添加「"+M.short(item.title,25)+"」。");
    }catch(e){if(modal===active)$("form-error").textContent=e.message;}
    finally{submit.disabled=false;}
  }else if(form.id==="authorize"){
    granted={id:"g_"+Date.now()+"_"+Math.random().toString(16).slice(2),client:values.get("client"),level:values.get("level")};
    renderModal();
  }else if(form.id==="agent-find"&&granted){
    agent.query=String(values.get("query")).trim();
    agent.hits=M.search(current(),agent.query);
    agent.command="find "+JSON.stringify(agent.query)+" 8";
    const summary=M.projection(agent.hits.map(hit=>hit.card.id+" "+hit.excerpt));
    agent.output=agent.hits.length?"找到 "+agent.hits.length+" 条 · "+encoder.encode(summary).length+" 字节":"没有匹配项，换个词试试。";
    renderModal(false,true);
  }else if(form.id==="agent-write")writeAgent();
});

function fitKeyboard() {
  const viewport=window.visualViewport;
  if(!viewport||viewport.scale!==1)return;
  document.documentElement.style.setProperty("--app-height",Math.round(viewport.height)+"px");
  document.documentElement.style.setProperty("--keyboard-inset",Math.max(0,Math.round(innerHeight-viewport.height-viewport.offsetTop))+"px");
}
window.visualViewport?.addEventListener("resize",fitKeyboard);
window.visualViewport?.addEventListener("scroll",fitKeyboard);
fitKeyboard();

document.querySelectorAll("[data-brand]").forEach(el=>{el.innerHTML=brand;});
document.querySelectorAll("[data-icon]").forEach(el=>{el.innerHTML=svg(el.dataset.icon);});

(async()=>{
  try {
    const value=await Promise.race([storage.load(),new Promise((_,reject)=>setTimeout(()=>reject(new Error("Timeout")),1300))]);
    model=M.restore(value);persisted=true;status("已保存在此浏览器");if(!value)save();
  }catch{status("本次会话");}
  $("startup").hidden=true;
  $("app").hidden=false;
  screen("notes");
})();
