"use strict";

const M = window.SagerModel;
const C = window.SagerCanvas;
const $ = name => document.getElementById(name);
const sheet = $("sheet");
const stage = $("stage");
const board = $("board");
const encoder = new TextEncoder();
const bridgeToken=document.querySelector('meta[name="sager-bridge"]')?.content;
const storage = bridgeToken ? bridgeStorage(bridgeToken) : M.storage();
const names = { A:"访谈示例", B:"阅读示例", P:"我的画板" };
const kinds = { note:"文字", result:"AI 卡片", summary:"汇总", audio:"录音", image:"图片", video:"视频", file:"文件", link:"网页链接", custom:"自定义卡" };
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
  video:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',
  file:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 13h6m-6 4h4"/>',
  custom:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 10h16m-9 0v10"/>',
  help:'<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5a2.55 2.55 0 1 1 3.2 2.5c-.7.3-.7 1.1-.7 1.5M12 16.7h.01"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m4 16 5-5 3.5 3.5 3-3 4.5 4.5"/><circle cx="15.8" cy="8" r=".8"/>',
  link:'<path d="m9.5 15 5-5m-8 9h0a4 4 0 0 1-2.8-6.8l3.3-3.3a4 4 0 0 1 5.6 0m-1.2 5.9a4 4 0 0 0 5.6 0l3.4-3.4a4 4 0 1 0-5.7-5.7l-1.5 1.5"/>'
};
const svg = name => '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name==="summary"?"result":name]+"</svg>";
const brand='<svg class="mark" viewBox="0 0 38 38" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" aria-hidden="true"><path d="M12 28c-7-1-9-6-5-12 4-5 13-9 19-6 7 3 5 10 0 14-4 3-12 5-14 1-1-3 5-4 4-1-1 5-6 8-12 9"/><path d="M20 19c3-2 6-5 7-9m-8 10c3 0 6 1 8 2"/></svg><span>SagerNote</span>';
const esc = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const btn = (action, text, type="secondary", data="") => '<button type="button" class="'+type+'" data-act="'+action+'"'+data+'>'+esc(text)+"</button>";
const row = (...actions) => '<div class="actions">'+actions.join("")+"</div>";
const idAttr = id => ' data-id="'+esc(id)+'"';
const sub = text => '<p class="help">'+esc(text)+"</p>";
const error = '<p class="message" id="form-error" role="status"></p>';
const time = value => new Date(value).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});

let model = M.fresh();
let view = "board";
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
const isNote = item => ["note","result","summary"].includes(item.kind);
const kindName = item => current().types[item.type]?.label || kinds[item.kind];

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
    if (ticket===saveTicket) status(bridgeToken?"已保存到本机画板":"已保存在此浏览器");
  }).catch(error => {
    if (ticket===saveTicket) {
      persisted=false;status("更改未保存");
      toast(error.conflict?"Agent 已更新画板。请先下载当前画板副本，再刷新。":"暂时无法保存。可在设置中下载画板数据。");
    }
  });
}

function bridgeStorage(token) {
  let generation=0, pending=0, queue=Promise.resolve();
  function request(url,options={}) {
    return fetch(url,{...options,headers:{"X-Sager-Session":token,"Content-Type":"application/json"},cache:"no-store"});
  }
  async function checked(response) {
    if(response.ok)return response.json();
    const error=new Error("无法同步本机画板。");
    error.conflict=response.status===409;
    throw error;
  }
  return {
    async load(){const initial=await checked(await request("/api/state"));generation=initial.generation;return initial.state;},
    save(state){
      const snapshot=JSON.stringify(state);
      pending++;
      queue=queue.then(async()=>{
        const result=await checked(await request("/api/state",{method:"PUT",body:'{"generation":'+generation+',"state":'+snapshot+'}'}));
        generation=result.generation;
      });
      return queue.finally(()=>{pending--;});
    },
    busy:()=>pending>0,
    async check(){
      const response=await request("/api/state?after="+generation);
      return response.status===304?null:checked(response);
    },
    adopt(result){generation=result.generation;},
    async config(board,permission){return checked(await request("/api/mcp?board="+board+"&permission="+permission));}
  };
}

function asset(item) {
  const file=current().assets[item.assetId];
  if (file?.dataUrl) return file.dataUrl;
  if (!file?.blob) return window.SagerSamples[item.sample] || "";
  if (!urls.has(file.blob)) urls.set(file.blob,URL.createObjectURL(file.blob));
  return urls.get(file.blob);
}

function cleanupAssets() {
  const live=new Set(Object.values(model.boards).flatMap(workspace=>Object.values(workspace.assets)).map(item=>item.blob).filter(Boolean));
  for (const [blob,url] of urls) if (!live.has(blob)) { URL.revokeObjectURL(url); urls.delete(blob); }
}

const shot=(label,large=false)=>'<div class="sample-shot'+(large?' large':'')+'"><span aria-hidden="true"></span><span>✓ '+esc(label)+"</span></div>";
const wave=()=>'<div class="wave" aria-hidden="true">'+[11,17,24,19,10,23,15,7,17,24,15,21,25,14,8,18,22,12,16,8].map(n=>'<i style="--height:'+n+'px"></i>').join("")+"</div>";

function renderList() {
  const value=$("search").value.trim().normalize("NFKC").toLocaleLowerCase();
  const all=current().cards;
  const matches=all.filter(item=>{
    if (filter==="note"&&!isNote(item) || filter==="later"&&!item.later) return false;
    return !value || [item.title,C.contentText(current(),item)].some(part=>part.normalize("NFKC").toLocaleLowerCase().includes(value));
  }).slice().sort((a,b)=>(b.updated||0)-(a.updated||0) || Number(isNote(b))-Number(isNote(a)));
  $("note-count").textContent=all.length+" 张卡 · "+all.filter(item=>item.later).length+" 张稍后看";
  for (const button of document.querySelectorAll("[data-filter]")) button.setAttribute("aria-pressed",button.dataset.filter===filter);
  $("note-list").innerHTML=matches.length ? matches.map(item=>{
    const description=M.short(C.contentText(current(),item) || kindName(item),88);
    return '<button class="list-item" data-act="open-card"'+idAttr(item.id)+'><span class="list-icon" data-kind="'+item.kind+'">'+svg(item.kind)+'</span><span class="list-copy"><strong>'+esc(item.title)+'</strong><small>'+esc(description)+'</small></span><span class="list-end">'+esc(item.anchor || (item.updated ? time(item.updated) : kindName(item)))+svg("right")+"</span></button>";
  }).join("") : '<div class="empty"><h2>'+(value?"找不到匹配的记录":"这里还没有内容")+"</h2><p>"+
    (value?"换个词，或清空搜索。":"写一条笔记，或导入一张图片、一段录音。")+"</p>"+(value?btn("clear-search","清空搜索"):btn("new","写第一条笔记","primary"))+"</div>";
}

function renderBoard() {
  if (view!=="board") return;
  stage.innerHTML=current().cards.map(item=>{
    const {x,y,width}=current().layout[item.id];
    let preview=item.kind==="audio"?wave():item.sampleStatus?shot(item.sampleStatus):
      item.kind==="image"&&item.assetId?'<img class="thumb" src="'+esc(asset(item))+'" alt="">':
      item.kind==="custom"?customPreview(item,true):
      '<span class="card-short">'+esc(isNote(item)?item.body?.slice(0,540):M.short(item.body||item.url||item.filename,103))+"</span>";
    return '<button type="button" class="card" data-kind="'+item.kind+'"'+idAttr(item.id)+' style="left:'+x+'px;top:'+y+'px;width:'+width+
      'px"><span class="card-label">'+svg(item.kind)+esc(kindName(item))+(item.later?'<span class="later-label">稍后看</span>':"")+
      '</span>'+(item.inline?"":'<strong>'+esc(item.title)+'</strong>')+preview+
      (item.kind==="summary"?'<span class="source-count">'+(item.refs?.length||0)+' 条出处</span>':"")+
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
    current().cards.length?"":"点「添加」或直接粘贴，把资料放上画板。";
}

const gestures=createSagerGestures(board,stage,$("ink-path"),{
  mode:()=>mode,
  zoomStatus(percent){$("zoom-value").textContent=percent+"%";},
  armLasso(){mode="lasso";selectionUI();},
  cancelArm(){mode="idle";selectionUI();},
  select(ids){selected=new Set(ids);selectionUI();if(!ids.length)toast("圈里没有卡片中心，试试画大一点。");},
  activate:activateCard,
  hold(id){show("cardActions",{id});},
  swipe(id,direction){if(direction==="left")toggleLater(id);else selectCard(id);},
  move(id,x,y){const position=current().layout[id];if(position){Object.assign(position,{x,y});save();}}
});

function clearSelection() { selected.clear(); mode="idle"; gestures.clear(); }

function activateCard(id) {
  if(view!=="board"||sheet.open)return;
  if(mode==="idle")openCard(id);
  else {
    if(selected.has(id))selected.delete(id);else selected.add(id);
    gestures.clear();selectionUI();
  }
}

function selectCard(id) {
  if(!card(id))return;
  close();mode="multi";selected.add(id);gestures.clear();selectionUI();
}

function toggleLater(id) {
  const item=card(id);
  if(!item)return;
  item.later=!item.later;
  close();refreshBehind();save();
  toast(item.later?"已放进「稍后看」":"已从「稍后看」移除");
}

function screen(name) {
  if(name!==view)gestures.clear();
  view=name;
  if(view!=="board")$("quick-text").hidden=true;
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
  $("recent-agent").hidden=true;
  $("search").value="";
  edit=null; close(); screen("board"); save();
}

const titles={settings:"设置",import:"导入文件",preview:"查看卡片",attach:"添加附件",boardAdd:"添加到画板",activity:"最近操作",delete:"删除这条笔记？",unsaved:"这次改动还没保存",agent:"连接其他 AI",bridgeConfig:"本机 MCP",typeImport:"添加卡片类型",custom:"自定义卡片",cardActions:"卡片操作",gestureGuide:"画板手势"};
const renderers={settings:settingsView,import:importView,preview:previewView,attach:attachView,boardAdd:boardAddView,activity:activityView,delete:deleteView,unsaved:unsavedView,agent:agentView,bridgeConfig:bridgeConfigView,typeImport:typeImportView,custom:customView,cardActions:cardActionsView,gestureGuide:guideView};

function stopMedia() { sheet.querySelectorAll("audio,video").forEach(el=>el.pause()); }
function renderModal(focus=true,keep=false) {
  const pos=sheet.scrollTop;
  stopMedia();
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
  stopMedia();modal=null;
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
    '</select></label><p class="help">'+(bridgeToken?"这个画板与本机 MCP 共用数据库。":persisted?"画板和原件保存在当前浏览器。":"本次会话可以下载画板数据。")+
    "</p>"+row(bridgeToken?btn("bridge-config","本机 MCP"):btn("agent","连接其他 AI"),btn("activity","最近操作"))+
    row(btn("export-board","下载画板数据"),btn("type-import","添加卡片类型"))+
    (model.current!=="P"?row(btn("personal","打开我的画板","primary")):"");
}
function boardAddView(){
  const types=Object.values(current().types).map(spec=>btn("use-type",spec.label+" · v"+spec.version,"secondary",idAttr(C.typeKey(spec)))).join("");
  return row(btn("quick-text","放一段文字","primary"),btn("import","导入文件"))+
    '<h3 class="sheet-subheading">卡片类型</h3>'+row(types,btn("type-import","添加卡片类型"));
}
function bridgeConfigView({permission="read",value="",error=""}) {
  return sub("将下面的配置加入 Cursor 或其他本机 MCP 客户端。当前开放「"+names[model.current]+"」。")+
    '<label class="field">授予权限<select id="bridge-permission">'+Object.entries(permissions).map(([id,title])=>'<option value="'+id+'"'+(id===permission?" selected":"")+">"+esc(title)+"</option>").join("")+
    '</select></label><label class="field">MCP 配置<textarea readonly id="bridge-value">'+esc(value)+'</textarea></label>'+
    '<p class="message" role="status">'+esc(error)+'</p>'+row(btn("copy-config","复制配置"));
}
async function configureBridge(permission){
  const scope=model.current;
  const parent=modal?.type==="bridgeConfig"?modal.parent:modal;
  show("bridgeConfig",{permission},parent);
  const active=modal;
  try{
    const config=await storage.config(scope,permission);
    if(active===modal){active.data.value=JSON.stringify(config,null,2);$("bridge-value").value=active.data.value;}
  }catch(error){if(active===modal){active.data.error=error.message;renderModal(false,true);}}
}
function typeImportView(){
  return sub("添加一份 JSON 类型定义。选好字段后，所有卡片都由画板显示。")+
    '<form id="type-form"><label class="field">JSON 文件（可选）<input name="manifest" type="file" accept=".json,application/json"></label>'+
    '<label class="field">或粘贴类型 JSON<textarea name="definition" maxlength="6500" placeholder=\'{"id":"local.demo","version":1,"label":"示例","fields":[{"key":"text","label":"内容","type":"text"}]}\'></textarea></label>'+
    error+'<button class="primary" type="submit">添加类型</button></form>';
}
function customView({key,id}){
  const item=card(id), spec=current().types[key];
  if(!spec)return sub("这个卡片类型暂时不可用。");
  const fields=spec.fields.map(field=>{
    const name=' name="'+field.key+'"', value=item?.values?.[field.key];
    const label='<label class="field">'+esc(field.label);
    if(field.type==="flag")return '<label class="check-field"><input type="checkbox"'+name+(value?" checked":"")+">"+esc(field.label)+"</label>";
    if(field.type==="media"){
      const items=current().cards.filter(node=>C.mediaKinds.has(node.kind));
      return label+'<select'+name+'><option value="">选择画板上的原件</option>'+
        items.map(node=>'<option value="'+esc(node.id)+'"'+(value?.id===node.id?" selected":"")+">"+esc(node.title)+"</option>").join("")+"</select></label>";
    }
    const type=field.type==="number"?'type="number" step="any"':field.type==="url"?'inputmode="url" maxlength="1200"':'maxlength="1000"';
    return label+'<input '+type+name+' value="'+esc(value)+'"></label>';
  }).join("");
  return '<h3>'+esc(spec.label)+'</h3><form id="custom-form"><label class="field">卡片标题<input name="card_title" maxlength="90" value="'+esc(item?.title)+'"></label>'+
    fields+error+'<button class="primary" type="submit">保存卡片</button></form>';
}
function customPreview(item, compact){
  const spec=current().types[item.type];
  if(!spec)return sub("可导入此卡片的类型定义："+item.type);
  const lines=spec.fields.filter(field=>Object.hasOwn(item.values||{},field.key)).slice(0,compact?4:8).map(field=>{
    const value=item.values[field.key];
    let display=esc(value);
    if(field.type==="flag"){
      display=compact?(value?"已勾选":"未勾选"):btn("custom-toggle",value?"取消勾选":"勾选","secondary",idAttr(item.id)+' data-field="'+field.key+'"');
    }
    if(field.type==="url"&&!compact)display=sourceLink(value);
    if(field.type==="media"){
      const source=card(value.id);
      display=source?.rev===value.rev?(compact?esc(source.title):reference(source,"preview")):"原件已更新";
    }
    return compact?'<span><b>'+esc(field.label)+'</b> '+display+'</span>':'<div><dt>'+esc(field.label)+'</dt><dd>'+display+'</dd></div>';
  }).join("");
  return compact?'<span class="card-fields">'+lines+'</span>':'<dl class="detail-fields">'+lines+'</dl>';
}
function guideView(){
  return '<dl class="detail-fields"><div><dt>移动和缩放</dt><dd>拖动空白平移。双指捏合缩放，也可双击空白放大。</dd></div>'+
    '<div><dt>聚焦一张卡</dt><dd>单击查看，双击居中放大。按住拖动可摆放卡片。</dd></div>'+
    '<div><dt>圈住几张卡</dt><dd>按住空白画圈，也可从下方点「圈选」或「多选」。选好后点「汇总选区」。</dd></div>'+
    '<div><dt>快速整理</dt><dd>按住卡片后左划，放进或移出「稍后看」。按住后右划，加入当前选区。按住原处松手也能打开操作。</dd></div></dl>';
}
function cardActionsView({id}){
  const item=card(id);
  if(!item)return sub("这张卡已删掉。");
  return '<h3>'+esc(item.title)+'</h3>'+row(btn("later",item.later?"移出稍后看":"放进稍后看","secondary",idAttr(id)),btn("select-card","加入选区","primary",idAttr(id)))+
    row(btn("preview","查看卡片","secondary",idAttr(id)));
}
function importView({kind="file"}) {
  const tabs=row(btn("import-kind","本机文件","secondary",' data-kind="file" aria-pressed="'+(kind==="file")+'"'),btn("import-kind","网页链接","secondary",' data-kind="link" aria-pressed="'+(kind==="link")+'"'));
  const field=kind==="link"?'<label class="field">网页地址<input name="url" inputmode="url" maxlength="1200" placeholder="https://"></label>':
    '<label class="field">选择文件<input name="file" type="file"></label>';
  return tabs+'<form id="import-form" data-kind="'+kind+'">'+field+'<label class="field">文件名或标题（可选）<input name="title" maxlength="70"></label>'+
    '<label class="field">备注（可选）<textarea name="body" maxlength="2400" placeholder="给这份材料留一段可搜索的文字"></textarea></label>'+
    error+'<button class="primary" type="submit">'+(modal.data.toEditor?"添加到这条笔记":"保存文件")+"</button></form>";
}
function attachView() {
  const choice=current().cards.filter(item=>item.id!==edit.id&&!edit.refs.some(ref=>ref.id===item.id));
  return row(btn("attach-import","导入新文件","primary"))+sub("也可以引用这张画板上已有的资料。")+
    choice.map(item=>reference(item,"use-reference")).join("");
}
function sourceLink(url) {
  return /^https?:\/\//i.test(url)?'<a class="secondary source-link" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">打开网页</a>':"";
}
function previewView({id}) {
  const item=card(id);
  if(!item)return sub("这条记录已删除。");
  let media="", controls="", sources="";
  if(item.kind==="audio")media='<audio class="audio-view" controls preload="metadata" src="'+esc(asset(item))+'"></audio><p class="message media-message" role="status"></p>';
  else if(item.kind==="video")media='<video class="video-view" controls playsinline preload="metadata" src="'+esc(asset(item))+'"></video><p class="message media-message" role="status"></p>';
  else if(item.kind==="image")media=item.assetId?'<img class="media-view" alt="'+esc(item.title)+'" src="'+esc(asset(item))+'">':shot(item.sampleStatus,true);
  else if(item.url)media='<p class="codebox">'+esc(item.url)+"</p>"+row(sourceLink(item.url));
  if(isNote(item)){
    controls=row(btn("precise-edit","精修文字","secondary",idAttr(id)),btn("locate-card","在画板上查看","secondary",idAttr(id)));
    if(item.refs?.length)sources='<h3 class="sheet-subheading">出处</h3>'+item.refs.map(ref=>{
      const source=card(ref.id);
      return source?.rev===ref.rev?reference(source,"preview"):sub("出处缺失或已更新 · "+ref.id+"@"+ref.rev);
    }).join("");
  }else if(item.kind==="custom"){
    media=customPreview(item,false);
    controls=row(btn("edit-custom","编辑字段","secondary",idAttr(id)),btn("locate-card","在画板上查看","secondary",idAttr(id)));
  }
  return '<p class="subline">'+esc(kindName(item)+(item.anchor?" · 原录音位置 "+item.anchor:""))+'</p><h3>'+esc(item.title)+'</h3>'+media+
    (item.assetId||item.sample?row(btn("download-asset","下载原文件","secondary",idAttr(item.id))):"")+
    (item.body?'<p class="read-copy">'+esc(item.body)+"</p>":"")+
    (item.kind==="audio"&&item.sample?sub("这是可播放的示例片段。"):"")+sources+controls;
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
  show("preview",{id},modal);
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
  const file=current().assets[item.assetId];
  if(file?.blob){download(file.blob,item.filename);return;}
  const parts=/^data:([^,]*?);base64,([\s\S]+)$/.exec(asset(item));
  if(!parts)return;
  const bytes=Uint8Array.from(atob(parts[2]),char=>char.charCodeAt(0));
  download(new Blob([bytes],{type:parts[1]}),item.filename||item.sample);
}

async function downloadBoard() {
  const board=structuredClone(current());
  try {
    for(const file of Object.values(board.assets)){
      if(file.blob&&!file.dataUrl)file.dataUrl=await fileAsDataURL(file.blob);
      delete file.blob;
    }
    download(new Blob([JSON.stringify(C.canvasSnapshot(board))],{type:"application/json"}),"sagernote.canvas.json");
  }catch{toast("画板暂时无法导出，请重试。");}
}

function placed(item) {
  clearSelection();close();screen("board");focusBoard(item.id);save();
}

function addText(value) {
  try{
    const body=C.text(value,18000,"文字");
    if(!body)return;
    const title=M.short(body.split(/\r?\n/)[0],32);
    const item=M.append(current(),{kind:"note",title,body,inline:true},"把文字放上画板");
    $("quick-body").value="";$("quick-text").hidden=true;
    placed(item);toast("文字已放上画板");
  }catch(error){toast(error.message);}
}

function summarizeSelection() {
  const ids=[...selected].filter(id=>card(id));
  if(!ids.length||view!=="board"||sheet.open)return;
  const summary=M.draftNote(current(),ids,model.current);
  const item=M.append(current(),{...summary,kind:"summary"},"生成一张汇总卡");
  placed(item);
  toast("汇总已放上画板 · "+ids.length+" 条出处");
}

function toggleField(id, key) {
  const item=card(id);
  const field=current().types[item?.type]?.fields.find(field=>field.key===key);
  if(field?.type!=="flag")return;
  try{
    M.saveCustom(current(),item.type,item.title,{...item.values,[key]:!item.values[key]},item);
    save();refreshBehind();renderModal(false,true);
  }catch(error){toast(error.message);}
}

function act(name,node) {
  const id=node.dataset.id;
  switch(name) {
    case "notes":
    case "board": screen(name);break;
    case "settings": show("settings");break;
    case "bridge-config": configureBridge("read");break;
    case "copy-config":{
      const value=$("bridge-value");
      if(value?.value){
        value.select();
        if(navigator.clipboard)navigator.clipboard.writeText(value.value).then(()=>toast("已复制配置"),()=>value.select());
      }
      break;
    }
    case "agent-arrival": node.hidden=true;focusBoard(id);openCard(id);break;
    case "gesture-guide": show("gestureGuide");break;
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
    case "quick-text":
      close();$("quick-text").hidden=false;$("quick-body").focus();break;
    case "close-text": $("quick-text").hidden=true;break;
    case "organize": summarizeSelection();break;
    case "select-card": selectCard(id);break;
    case "later": toggleLater(id);break;
    case "type-import": show("typeImport",{},modal);break;
    case "use-type": show("custom",{key:id},modal);break;
    case "edit-custom": if(card(id))show("custom",{key:card(id).type,id},modal);break;
    case "custom-toggle": toggleField(id,node.dataset.field);break;
    case "precise-edit": if(card(id)&&isNote(card(id)))setEditor(card(id));break;
    case "locate-card": close();screen("board");focusBoard(id);break;
    case "export-board": downloadBoard();break;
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
    case "delete-now": {
      const from=edit?.from||"board";
      M.removeCard(current(),id);cleanupAssets();edit=null;close();save();screen(from);toast("已删除。可以在「最近操作」恢复。");break;
    }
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

const quickActions=new Set(["notes","board","organize","fit"]);
let touchAction=null;
let touchCommit=null;
document.addEventListener("pointerdown",event=>{
  const button=event.target.closest("button[data-act]");
  if(event.pointerType==="touch"&&event.isPrimary&&quickActions.has(button?.dataset.act)&&!button.disabled){
    touchAction={button,id:event.pointerId,x:event.clientX,y:event.clientY};
  }
});
document.addEventListener("pointercancel",event=>{if(touchAction?.id===event.pointerId)touchAction=null;});
document.addEventListener("pointerup",event=>{
  if(touchAction?.id!==event.pointerId)return;
  const start=touchAction;touchAction=null;
  if(start.button.disabled||Math.hypot(start.x-event.clientX,start.y-event.clientY)>=9)return;
  touchCommit={button:start.button,at:performance.now()};
  act(start.button.dataset.act,start.button);
});
document.addEventListener("click", event=>{
  const button=event.target.closest("[data-act]");
  if(button){
    if(!(event.detail&&touchCommit?.button===button&&performance.now()-touchCommit.at<400))act(button.dataset.act,button);
    return;
  }
  if(event.detail===0){
    const item=event.target.closest(".card");
    if(item)activateCard(item.dataset.id);
  }
});

$("quick-text").addEventListener("submit",event=>{event.preventDefault();addText($("quick-body").value);});
document.addEventListener("paste",event=>{
  if(view!=="board"||sheet.open||event.target.closest("input,textarea,[contenteditable]"))return;
  const value=event.clipboardData?.getData("text/plain");
  if(value?.trim()){event.preventDefault();addText(value);}
});

$("search").addEventListener("input",renderList);
$("notebook").addEventListener("change",event=>switchBook(event.target.value));
sheet.addEventListener("change",event=>{
  if(event.target.id==="modal-notebook")switchBook(event.target.value);
  if(event.target.id==="bridge-permission")configureBridge(event.target.value);
});
sheet.addEventListener("cancel",event=>{event.preventDefault();back();});
const mediaUnavailable="当前浏览器暂时无法播放，可以下载原文件打开。";
const isPlayer=node=>node.matches?.(".audio-view,.video-view");
sheet.addEventListener("stalled",event=>{
  if(isPlayer(event.target)&&!event.target.readyState)event.target.nextElementSibling.textContent=mediaUnavailable;
},true);
sheet.addEventListener("loadedmetadata",event=>{
  if(isPlayer(event.target))event.target.nextElementSibling.textContent="";
},true);
sheet.addEventListener("error",event=>{
  if(isPlayer(event.target)){event.target.nextElementSibling.textContent=mediaUnavailable;return;}
  if(!event.target.matches?.(".media-view"))return;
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
  if(form.id==="type-form"){
    const active=modal, scope=current();
    try{
      const file=values.get("manifest");
      if(file?.size>6500)throw new Error("类型文件太大，最多 6.5 KB。");
      const json=file?.size?await file.text():String(values.get("definition")||"");
      if(modal!==active||current()!==scope)return;
      let raw;
      try{raw=JSON.parse(json);}catch{throw new Error("无法读取类型 JSON，请检查格式。");}
      const spec=C.installType(scope,raw);
      save();show("boardAdd");toast("已添加「"+spec.label+"」类型");
    }catch(error){if(modal===active)$("form-error").textContent=error.message;}
  }else if(form.id==="custom-form"){
    try{
      const {key,id}=modal.data;
      const fields=Object.fromEntries(current().types[key].fields.flatMap(field=>{
        if(field.type==="flag")return [[field.key,values.has(field.key)]];
        const value=values.get(field.key);
        if(!value)return [];
        if(field.type==="number")return [[field.key,Number(value)]];
        if(field.type==="media"){
          const item=card(value);
          if(!item)throw new Error("该原件已删除。");
          return [[field.key,{id:item.id,rev:item.rev}]];
        }
        return [[field.key,value]];
      }));
      const existing=card(id);
      if(id&&!existing)throw new Error("这张卡已被删除。");
      placed(M.saveCustom(current(),key,String(values.get("card_title")||""),fields,existing));
    }catch(error){$("form-error").textContent=error.message;}
  }else if(form.id==="import-form"){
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
    model=M.restore(value);persisted=true;status(bridgeToken?"已保存到本机画板":"已保存在此浏览器");if(!value)save();
  }catch{status("本次会话");}
  $("startup").hidden=true;
  $("app").hidden=false;
  screen("board");
  if(bridgeToken)window.setInterval(updateFromBridge,1600);
})();

let checkingBridge=false;
function canRefresh() {
  return persisted&&!storage.busy()&&!sheet.open&&view!=="editor"&&$("quick-text").hidden&&!gestures.busy();
}
async function updateFromBridge() {
  if(checkingBridge||!canRefresh())return;
  checkingBridge=true;
  const ticket=saveTicket;
  try{
    const latest=await storage.check();
    if(!latest||!canRefresh()||ticket!==saveTicket)return;
    const prior=new Map(current().cards.map(item=>[item.id,item.rev]));
    latest.state.current=model.current;
    model=M.restore(latest.state);
    storage.adopt(latest);
    for(const id of selected)if(!card(id))selected.delete(id);
    refreshBehind();
    const incoming=current().cards.findLast(item=>item.owner&&prior.get(item.id)!==item.rev);
    if(incoming){
      const button=$("recent-agent");
      button.dataset.id=incoming.id;button.hidden=false;
      toast("Agent 改动了画板");
    }
  }catch{}finally{checkingBridge=false;}
}
