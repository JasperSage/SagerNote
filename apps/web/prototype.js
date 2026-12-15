"use strict";

const M = window.SagerModel;
const C = window.SagerCanvas;
const F = window.SagerFlow;
const $ = name => document.getElementById(name);
const sheet = $("sheet");
const stage = $("stage");
const board = $("board");
const encoder = new TextEncoder();
const bridgeToken=document.querySelector('meta[name="sager-bridge"]')?.content;
const storage = bridgeToken ? bridgeStorage(bridgeToken) : createSagerStorage();
const uiStorage=bridgeToken?createSagerStorage():storage;
const themes=window.SagerThemes.themes;
let activeTheme=window.SagerThemes.default;
const kinds = { note:"笔记", result:"AI 卡片", summary:"摘要", audio:"录音", image:"图片", video:"视频", file:"文件", link:"网页链接", custom:"自定义卡片" };
const permissions = { read:"只读", add:"可添加卡片", edit:"可编辑卡片" };
const icons = {
  plus:'<path d="M12 5v14M5 12h14"/>',
  note:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 8h7m-7 4h7m-7 4h5"/>',
  result:'<path d="M12 3v5m-2.5-2.5h5M6 9 3 12l3 3m12-6 3 3-3 3M7 20h10"/>',
  board:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h4v4H7zm7 5h3v3h-3z"/>',
  connect:'<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M6 9v4a2 2 0 0 0 2 2h7l2 1"/>',
  folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  more:'<path d="M5 12h.01m7 0h.01m7 0h.01" stroke-width="3"/>',
  cloud:'<path d="M7 17a4 4 0 0 1-1-7.9 6 6 0 0 1 11.7 2.1A3 3 0 1 1 17 17H7z"/>',
  search:'<circle cx="10.5" cy="10.5" r="5.7"/><path d="m15 15 4.2 4.2"/>',
  paperclip:'<path d="M19 11.8 11 20a4.2 4.2 0 1 1-6-6l9.3-9.3a2.8 2.8 0 0 1 4 4l-9 9a1.1 1.1 0 0 1-1.6-1.6l8-8"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  view:'<path d="M4 6h16M4 12h11M4 18h8m9-5 2 2 2-2" transform="translate(-.5)"/>',
  selection:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 2.7 2.7L16 9.5"/>',
  back:'<path d="m14.5 5-7 7 7 7"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  right:'<path d="m9 5 7 7-7 7"/>',
  check:'<path d="m5 12 4.5 4.5L19 7"/>',
  audio:'<path d="M3 11v2M7.5 8v8M12 4v16m4.5-12v8M21 10v4"/>',
  video:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',
  file:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 13h6m-6 4h4"/>',
  custom:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 10h16m-9 0v10"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m4 16 5-5 3.5 3.5 3-3 4.5 4.5"/><circle cx="15.8" cy="8" r=".8"/>',
  link:'<path d="m9.5 15 5-5m-8 9h0a4 4 0 0 1-2.8-6.8l3.3-3.3a4 4 0 0 1 5.6 0m-1.2 5.9a4 4 0 0 0 5.6 0l3.4-3.4a4 4 0 1 0-5.7-5.7l-1.5 1.5"/>',
  heading:'<path d="M5 5v14M19 5v14M5 12h14"/>',
  bold:'<path d="M8 5h5a3.5 3.5 0 0 1 0 7H8zm0 7h6a3.5 3.5 0 0 1 0 7H8z"/>',
  italic:'<path d="M15 5h5M4 19h5m8-14L7 19"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01" stroke-width="3"/>',
  task:'<rect x="3.5" y="4" width="5" height="5" rx="1"/><path d="m4.8 6.4 1.1 1.1 1.7-2M11.5 6.5h9M3.5 15h5v5h-5zM11.5 17.5h9"/>',
  quote:'<path d="M10 11H5.5A2.5 2.5 0 0 1 3 8.5V7a3 3 0 0 1 3-3h4v7Zm11 0h-4.5A2.5 2.5 0 0 1 14 8.5V7a3 3 0 0 1 3-3h4v7ZM3 11v8m11-8v8"/>',
  code:'<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-2-13-4 16"/>'
};
const svg = name => '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name==="summary"?"result":name]+"</svg>";
const brand='<svg class="mark" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 5 30 25 8 31 4 22Z"/><path d="m18 5 2 16 10 4m-10-4L8 31"/><path class="refraction" d="m20 21 12-5m-12 5 12 1m-12-1 10 8"/></svg><span>SagerNote</span>';
const esc = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const btn = (action, text, type="secondary", data="") => '<button type="button" class="'+type+'" data-act="'+action+'"'+data+'>'+esc(text)+"</button>";
const row = (...actions) => '<div class="actions">'+actions.join("")+"</div>";
const menu = (...items) => '<div class="menu-list">'+items.join("")+"</div>";
const menuItem = (action,label,data="") => btn(action,label,"menu-item",data);
const idAttr = id => ' data-id="'+esc(id)+'"';
const sub = text => '<p class="help">'+esc(text)+"</p>";
const error = '<p class="message" id="form-error" role="status"></p>';
const time = value => new Date(value).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});

let model = M.fresh();
let view = "board";
let filter = "all";
let boardSeen = false;
let expandedText = false;
let mode = "idle";
let selected = new Set();
let focused = null;
let connection = null;
let lastFlowEdit = null;
let linkedFlash = null;
let edit = null;
let modal = null;
let nonModalInspector=false;
let trigger = null;
let granted = null;
let agent = agentState();
let saveTicket = 0;
let persisted = false;
let toastTimer = 0;
let quickBoard=null;
let quickVersion=0;
const quickEdits=new Map(), quickSaves=new Map();
let positionTimer=0, restoringPosition=false;
const urls = new Map();
const current = () => model.boards[model.current];
const card = id => M.getCard(current(),id);
const isNote = item => ["note","result","summary"].includes(item.kind);
const kindName = (item,scope=current()) => scope.types[item.type]?.label || kinds[item.kind];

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
  const warning=/未保存|未开启/.test(text);
  $("storage-problem").hidden=!warning;
  $("storage-problem-message").textContent=warning?text:"";
}

function save() {
  if (!persisted) return Promise.resolve(false);
  const ticket = ++saveTicket;
  status("保存中");
  return storage.save(model).then(() => {
    if (ticket===saveTicket) status(bridgeToken?"已保存到本机画板":"已保存在此浏览器");
    return true;
  }).catch(error => {
    if (ticket===saveTicket) {
      persisted=false;status("更改未保存");
      toast(error.conflict?"资料库已在别处更新。请先导出当前资料库，再刷新。":"保存失败。可在资料库中导出备份。");
    }
    return false;
  });
}

function bridgeStorage(token) {
  let generation=0, pending=0, queue=Promise.resolve();
  function snapshotForBridge(state){
    const boards={};
    for(const [id,board] of Object.entries(state.boards||{})){
      const assets={};
      for(const [assetId,asset] of Object.entries(board.assets||{})){
        if(asset.storage==="sidecar"){
          const metadata={...asset};delete metadata.dataUrl;delete metadata.blob;
          assets[assetId]=metadata;
        }else assets[assetId]=asset;
      }
      boards[id]={...board,assets};
    }
    return {...state,boards};
  }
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
    supportsSidecar:false,
    async load(){const initial=await checked(await request("/api/state"));generation=initial.generation;return initial.state;},
    save(state){
      const snapshot=JSON.stringify(snapshotForBridge(state));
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
    async config(grant){return checked(await request("/api/mcp?"+new URLSearchParams(grant)));},
    async startSelection(value){
      await queue;
      const response=await request("/api/selection",{method:"POST",body:JSON.stringify(value)});
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||"暂时无法新建 Agent 请求。");
      return result;
    },
    async selection(id,cancel=false){return checked(await request("/api/selection?id="+encodeURIComponent(id),{method:cancel?"DELETE":"GET"}));},
    async checkpoints(){return (await checked(await request("/api/checkpoints"))).items;},
    async checkpoint(id){return (await checked(await request("/api/checkpoints?generation="+id))).state;}
  };
}

function asset(item,scope=current()) {
  const file=scope.assets[item.assetId];
  if (file?.dataUrl) return file.dataUrl;
  if (file?.storage==="sidecar"&&!file.blob) return "";
  if (!file?.blob) return window.SagerSamples[item.sample] || "";
  if (!urls.has(file.blob)) urls.set(file.blob,URL.createObjectURL(file.blob));
  return urls.get(file.blob);
}

function cleanupAssets() {
  const live=new Set(Object.values(model.boards).flatMap(workspace=>Object.values(workspace.assets)).map(item=>item.blob).filter(Boolean));
  for (const [blob,url] of urls) if (!live.has(blob)) { URL.revokeObjectURL(url); urls.delete(blob); }
}

const shot=(label,large=false)=>'<div class="sample-shot'+(large?' large':'')+'"><span aria-hidden="true"></span><span>✓ '+esc(label)+"</span></div>";

function renderList() {
  const value=$("search").value.trim().normalize("NFKC").toLocaleLowerCase();
  const all=current().cards;
  const matches=all.filter(item=>{
    if (filter==="note"&&!isNote(item) || filter==="later"&&!item.later) return false;
    return !value || [item.title,C.contentText(current(),item)].some(part=>part.normalize("NFKC").toLocaleLowerCase().includes(value));
  }).slice().sort((a,b)=>(b.updated||0)-(a.updated||0) || Number(isNote(b))-Number(isNote(a)));
  $("note-count").textContent=all.length+" 张卡片";
  for (const button of document.querySelectorAll("[data-filter]")) button.setAttribute("aria-pressed",button.dataset.filter===filter);
  $("note-list").innerHTML=matches.length ? matches.map(item=>{
    const description=M.short((isNote(item)?Markdown.plain(item.body||""):C.contentText(current(),item))||kindName(item),88);
    const preview=item.kind==="custom"?customPreview(item,true):esc(description);
    return '<button class="list-item" data-act="open-card"'+idAttr(item.id)+'><span class="list-icon" data-kind="'+item.kind+'">'+svg(item.kind)+'</span><span class="list-copy"><strong>'+esc(item.title)+'</strong><small>'+preview+'</small></span><span class="list-end">'+esc(item.anchor || (item.updated ? time(item.updated) : kindName(item)))+svg("right")+"</span></button>";
  }).join("") : '<div class="empty"><h2>'+(value?"未找到卡片":"暂无卡片")+"</h2><p>"+
    (value?"试试其他关键词。":"新建笔记或导入文件。")+"</p>"+(value?btn("clear-search","清空搜索"):"")+"</div>";
}

function renderBoard() {
  if (view!=="board") return;
  const flow=current().flow, items=new Map(current().cards.map(item=>[item.id,item]));
  const inputs=new Map();
  for(const edge of flow.links)inputs.set(edge.to,(inputs.get(edge.to)||0)+1);
  $("board-title").textContent=L.entry(model,model.current)?.name||current().title;
  $("board-description").textContent=flow.order.length+" 张卡片";
  if(!hasBoardText())expandedText=false;
  $("flow-cards").innerHTML=flow.order.length?flow.order.map(id=>{
    const item=items.get(id);
    const count=inputs.get(id);
    const image=item.kind==="image"&&(item.assetId||item.sampleStatus)
      ? (item.assetId?'<img class="thumb" src="'+esc(asset(item))+'" alt="">':shot(item.sampleStatus)):"";
    const body=item.body||item.filename||item.url||"";
    const firstLine=body.split(/\r?\n/,1)[0];
    const remaining=item.inline&&M.short(Markdown.plain(firstLine),32)===item.title?body.slice(firstLine.length).trim():body;
    const description=isNote(item)?Markdown.plain(remaining):remaining;
    const text=expandedText&&isNote(item)&&item.body?.trim()?'<div class="board-note-text markdown">'+Markdown.cardBody(item)+"</div>":"";
    const preview=item.kind==="custom"?customPreview(item,true):
      !text&&description?'<span class="card-short">'+esc(M.short(description,105))+"</span>":"";
    const accent=item.type&&current().types[item.type]?.presentation?.accent;
    return '<article class="flow-card"'+idAttr(id)+' data-kind="'+item.kind+'"'+(accent?' data-accent="'+esc(accent)+'"':"")+'><button type="button" class="card" data-kind="'+item.kind+'"'+idAttr(id)+
      '><span class="card-content"><span class="card-label">'+svg(item.kind)+esc(kindName(item))+
      (item.later?'<span class="later-label">稍后看</span>':"")+(count?'<span class="card-dependency">'+count+" 张前置卡片</span>":"")+
      '</span><strong>'+esc(item.title)+'</strong>'+preview+'</span>'+image+
      '<span class="card-check" aria-hidden="true">'+svg("check")+'</span><span class="hold-meter" aria-hidden="true"></span></button>'+
      '<button type="button" class="flow-port" data-link-port data-act="connect-from"'+idAttr(id)+
      ' aria-label="'+esc("从「"+item.title+"」连线")+'">'+svg("connect")+'</button>'+
      (count?'<button type="button" class="edge-junction" data-act="incoming-links"'+idAttr(id)+
        ' aria-label="'+esc("查看「"+item.title+"」的前置连线")+'"><span>'+svg("connect")+'</span></button>':"")+
      text+'<span class="drag-hint" aria-hidden="true">可拖动</span></article>';
  }).join(""):'<div class="empty board-empty"><h2>画板是空的</h2><p>记下一个想法，或添加资料。</p>'+btn("quick-text","写文字","primary")+'</div>';
  syncBoardTools();
  selectionUI();
}

function syncBoardTools(){
  const hasCards=current().cards.length>0;
  const hasRequests=Object.values(agentRequests).some(request=>request.board_id===model.current);
  $("board-view-options").hidden=!hasCards;
  $("board-select").hidden=!hasCards;
  $("board-agent-requests").hidden=!hasRequests;
  $("board-tools").hidden=!hasCards&&!hasRequests;
}

function toggleBoardText(){
  const position=board.scrollTop;
  const atTop=[...stage.querySelectorAll(".flow-card")].find(tile=>tile.offsetTop+tile.offsetHeight>position);
  const offset=atTop?position-atTop.offsetTop:0;
  expandedText=!expandedText;
  gestures.clear();
  renderBoard();
  const anchor=atTop&&[...stage.querySelectorAll(".flow-card")].find(tile=>tile.dataset.id===atTop.dataset.id);
  if(anchor)board.scrollTop=anchor.offsetTop+(offset<anchor.offsetHeight?offset:0);
}

function drawLinks() {
  if(view!=="board")return;
  const measured=[...stage.querySelectorAll(".flow-card")].map(tile=>{
    const header=tile.querySelector(".card");
    const center=header.offsetTop+header.offsetHeight/2;
    return {tile,center:center+"px",x:tile.offsetLeft-1,y:tile.offsetTop+center+tile.clientTop};
  });
  const tiles=new Map(measured.map(({tile,center,x,y})=>{
    if(tile.style.getPropertyValue("--header-center")!==center)tile.style.setProperty("--header-center",center);
    return [tile.dataset.id,{x,y}];
  }));
  const paths=current().flow.links.map(({from,to},i)=>{
    const first=tiles.get(from), next=tiles.get(to);
    if(!first||!next)return "";
    const y=first.y, end=next.y, x=next.x, lane=7+(i%4)*4;
    const active=focused===from||focused===to?" active":"";
    const flash=linkedFlash?.board===model.current&&linkedFlash.from===from&&linkedFlash.to===to&&
      performance.now()<linkedFlash.until?" just-linked":"";
    return '<path class="flow-edge'+active+flash+'" data-from="'+esc(from)+'" data-to="'+esc(to)+'" d="M'+x+' '+y+'H'+lane+'V'+end+'H'+x+
      'm-5 -3 5 3 -5 3"/>';
  });
  $("flow-lines").innerHTML=paths.join("");
}

function selectionUI() {
  $("board-select").setAttribute("aria-pressed",mode==="multi");
  for (const item of stage.querySelectorAll(".card")) {
    const selecting=mode==="multi";
    if (!selecting) item.removeAttribute("aria-pressed");
    else item.setAttribute("aria-pressed",selected.has(item.dataset.id));
    const tile=item.closest(".flow-card"), id=item.dataset.id;
    tile.classList.toggle("is-focused",focused===id);
    tile.classList.toggle("link-start",mode==="link"&&(connection?.from===id||connection?.to===id));
    tile.querySelector("[data-link-port]").setAttribute("aria-pressed",mode==="link"&&connection?.from===id);
  }
  const message=mode==="link"?(connection?.to?"选择前置卡片":connection?"选择连线终点":"选两张卡片连线"):
    selected.size?"已选 "+selected.size+" 张":mode==="multi"?"点选卡片":"";
  $("selection").textContent=message;
  $("selection-bar").hidden=!message;
  $("agent-selection").hidden=selected.size===0||mode==="link";
  board.dataset.mode=mode;
  drawLinks();
}

const gestures=createSagerGestures(board,stage,$("ink-path"),$("drop-line"),{
  mode:()=>mode,
  select(ids){
    if(ids.length){selected=new Set([...selected,...ids]);mode="multi";selectionUI();}
    else toast("没圈到卡片");
  },
  lift(id){$("gesture-feedback").textContent=id?"已选中「"+card(id)?.title+"」。拖动卡片调整顺序。":"";},
  link(from,to){commitLink(from,to);},
  reorder(id,before){changeFlow(flow=>F.reorder(flow,id,before),"已调整顺序");}
});
new ResizeObserver(drawLinks).observe(stage);

function clearSelection() { selected.clear(); mode="idle"; connection=null; gestures.clear(); }

function activateCard(id) {
  if(view!=="board"||(sheet.open&&!sheet.classList.contains("side-inspector")))return;
  if(mode==="link")chooseConnection(id);
  else if(mode==="idle"){focused=id;selectionUI();openCard(id);}
  else {
    if(selected.has(id))selected.delete(id);else selected.add(id);
    if(!selected.size)clearSelection();
    else gestures.clear();
    selectionUI();
  }
}

function chooseConnection(id){
  if(!card(id))return;
  if(connection?.to)commitLink(id,connection.to);
  else if(connection)commitLink(connection.from,id);
  else {connection={from:id};focused=id;selectionUI();}
}

function changeFlow(apply,note){
  const flow=current().flow;
  const previous={rev:flow.rev,order:flow.order.slice(),links:flow.links.slice()};
  try{
    if(!apply(flow))return false;
    lastFlowEdit={board:model.current,revision:flow.rev,previous};
    refreshBehind();save();toast(note);
    return true;
  }catch(error){toast(error.message);return false;}
}

function commitLink(from,to){
  if(connection?.replace&&connection.from!==from&&connection.to!==to){
    toast("请从已选卡片继续连线");
    return;
  }
  const before=current().flow.order.slice();
  if(changeFlow(flow=>F.connect(flow,from,to,connection?.replace),"已保存连线")){
    if(before.some((id,index)=>current().flow.order[index]!==id))toast("已连线并调整顺序，可在「排序」中撤销");
    mode="idle";connection=null;
    focused=to;
    linkedFlash={board:model.current,from,to,until:performance.now()+500};
    selectionUI();
  }
}

function beginLink(id,replace,incoming=false){
  if(!card(id))return;
  close();screen("board");clearSelection();
  mode="link";connection=incoming?{to:id,replace}:{from:id,replace};
  focusBoard(id);
}

function showIncomingLinks(id){
  if(!card(id))return;
  const links=current().flow.links.filter(edge=>edge.to===id);
  if(links.length===1)show("edge",links[0]);
  else if(links.length)show("incomingLinks",{id});
}

function shiftCard(id,direction){
  const order=current().flow.order, index=order.indexOf(id);
  if(index<0||index+direction<0||index+direction>=order.length)return;
  const before=direction<0?order[index-1]:order[index+2]||null;
  if(changeFlow(flow=>F.reorder(flow,id,before),"已调整顺序")){
    close();focusBoard(id);
  }
}

function selectCard(id) {
  if(!card(id))return;
  close();screen("board");clearSelection();mode="multi";selected.add(id);selectionUI();
}

function toggleLater(id) {
  const item=card(id);
  if(!item)return;
  item.later=!item.later;
  close();refreshBehind();save();
  toast(item.later?"已添加到「稍后看」":"已从「稍后看」移除");
}

function screen(name) {
  if(name!==view)gestures.clear();
  view=name;
  if(view!=="board")$("quick-text").hidden=true;
  for(const id of ["notes","board","editor","library"]) $(id+"-screen").hidden=id!==view;
  $("bottom-nav").hidden=view==="editor";
  document.querySelector(".side-create").hidden=view==="editor";
  for(const button of document.querySelectorAll("[data-nav]")) {
    if(button.dataset.nav===(view==="notes"?"board":view)) button.setAttribute("aria-current","page");
    else button.removeAttribute("aria-current");
  }
  for(const button of document.querySelectorAll('[data-act="create-menu"]')){
    button.lastChild.textContent=view==="library"?"新建":"添加";
  }
  if(view==="notes") renderList();
  if(view==="library") renderLibrary();
  if(view==="board"){
    renderBoard();
    if(!boardSeen){board.scrollTop=0;boardSeen=true;restoreBoardPosition(model.current);}
  }
}

async function restoreBoardPosition(boardId){
  restoringPosition=true;
  try{
    const saved=await uiStorage.readUI("position:"+boardId);
    if(model.current!==boardId||view!=="board"||!saved||board.scrollTop)return;
    const tile=[...stage.querySelectorAll(".flow-card")].find(item=>item.dataset.id===saved.id);
    if(tile)board.scrollTop=Math.max(0,tile.offsetTop+saved.offset);
  }catch{}finally{restoringPosition=false;}
}

board.addEventListener("scroll",()=>{
  if(restoringPosition||view!=="board")return;
  clearTimeout(positionTimer);
  const boardId=model.current;
  const tile=[...stage.querySelectorAll(".flow-card")].find(item=>item.offsetTop+item.offsetHeight>board.scrollTop);
  if(!tile)return;
  const position={id:tile.dataset.id,offset:board.scrollTop-tile.offsetTop};
  positionTimer=setTimeout(()=>uiStorage.writeUI("position:"+boardId,position).catch(()=>{}),300);
},{passive:true});

function focusBoard(id) {
  const tile=[...stage.querySelectorAll(".flow-card")].find(item=>item.dataset.id===id);
  if(!tile)return;
  focused=id;selectionUI();
  const header=tile.querySelector(".card");
  board.scrollTop=Math.max(0,tile.offsetTop-(board.clientHeight-header.offsetHeight)/2);
  header.focus({preventScroll:true});
}

function draftSnapshot() {
  return JSON.stringify([$("edit-title").value,$("edit-body").value,edit.refs]);
}
function dirty() { return view==="editor"&&edit&&draftSnapshot()!==edit.original; }

function setEditor(record={},from=view,message="") {
  const reader=record.id&&modal?.type==="preview"?{parent:modal.parent,scrollTop:sheet.scrollTop,returnToLibrary:modal.data.returnToLibrary}:null;
  edit={id:record.id||null,rev:record.rev||0,kind:record.kind||"note",type:record.type||null,boardId:model.current,refs:(record.refs||[]).map(item=>({...item})),
    pending:[],from:from==="board"?"board":"notes",original:"",reader,touched:false};
  close();
  screen("editor");
  $("editor-screen").scrollTop=0;
  $("edit-title").value=record.title||"";
  $("edit-body").value=record.body||"";
  noteMode("write");
  edit.original=record.id?draftSnapshot():JSON.stringify(["","",[]]);
  $("editor-status").textContent=message;
  const main=L.entry(model,model.current);
  const remove=main?.primary===record.id?"":btn("confirm-delete","删除笔记","plain danger",idAttr(record.id));
  $("editor-footer").innerHTML=record.id?row(btn("download-note","导出 Markdown"),remove):"";
  renderReferences();
  const input=record.id?$("edit-body"):$("edit-title");
  input.setSelectionRange(0,0);
  input.focus({preventScroll:true});
  restoreEditorDraft(edit);
}

const editorDraftPrefix=editor=>"editor:"+editor.boardId+":"+(editor.id||"new")+":";
const editorDraftKey=editor=>editorDraftPrefix(editor)+editor.rev;
function stableDraftID(identity){
  let hash=2166136261;
  for(const char of identity)hash=Math.imul(hash^char.charCodeAt(0),16777619);
  return "draft_"+(hash>>>0).toString(16).padStart(8,"0");
}
function editorDraftID(editor){
  const identity=[model.library.id,editor.boardId,editor.id||"new:note"].map(value=>encodeURIComponent(String(value))).join(":");
  return stableDraftID(identity);
}
function normalizeEditorDraft(value,editor){
  if(!value||typeof value!=="object")return null;
  if(value.format==="sagernote.editor-draft"&&value.version===1){
    if(value.library_id!==model.library.id||value.board_id!==editor.boardId||value.card_id!==(editor.id||null)||value.draft_id!==editorDraftID(editor)||!Number.isSafeInteger(value.base_rev)||value.base_rev<0||!Number.isSafeInteger(value.saved_at)||value.saved_at<0||!value.content)return null;
    return {...value,content:{...value.content,fields:value.content.fields||{},refs:Array.isArray(value.content.refs)?value.content.refs:[],
      pending:Array.isArray(value.content.pending)?value.content.pending:[]}};
  }
  if(value.boardId!==editor.boardId||value.id!==(editor.id||null)||!Number.isSafeInteger(value.rev)||value.rev<0)return null;
  return {format:"sagernote.editor-draft",version:1,library_id:model.library.id,board_id:editor.boardId,
    card_id:editor.id||null,draft_id:editorDraftID(editor),base_rev:value.rev,saved_at:value.savedAt||Date.now(),
    content:{kind:editor.kind||"note",type:editor.type||null,title:value.title||"",body:value.body||"",fields:{},
      refs:Array.isArray(value.refs)?value.refs:[],pending:Array.isArray(value.pending)?value.pending:[]}};
}

function saveEditorDraft(){
  if(!edit)return;
  const editor=edit, version=(editor.draftSaveVersion||0)+1;
  editor.draftSaveVersion=version;editor.touched=true;
  (async()=>{
    const pending=await Promise.all(editor.pending.map(async item=>{
      const copy=structuredClone(item), file=item.asset.blob;
      if(file instanceof Blob&&!copy.asset.dataUrl){
        let encoded=draftFileData.get(file);
        if(!encoded){encoded=fileAsDataURL(file);draftFileData.set(file,encoded);}
        copy.asset.dataUrl=await encoded;delete copy.asset.blob;
      }
      return copy;
    }));
    if(edit!==editor||editor.draftSaveVersion!==version)return;
    const draft={format:"sagernote.editor-draft",version:1,library_id:model.library.id,board_id:editor.boardId,
      card_id:editor.id||null,draft_id:editorDraftID(editor),base_rev:editor.rev,saved_at:Date.now(),
      content:{kind:editor.kind||"note",type:editor.type||null,title:$("edit-title").value,body:$("edit-body").value,
        fields:{},refs:structuredClone(editor.refs),pending}};
    await uiStorage.writeUI(editorDraftKey(editor),draft);
  })().catch(()=>toast("草稿暂未保存。"));
}

const draftFileData=new WeakMap();

async function restoreEditorDraft(editor){
  try{
    const exactKey=editorDraftKey(editor), raw=await uiStorage.readUI(exactKey);
    const candidate=normalizeEditorDraft(raw,editor);
    const exact=candidate?.base_rev===editor.rev?candidate:null;
    if(exact&&(raw?.format!=="sagernote.editor-draft"||!raw.content?.fields||!Array.isArray(raw.content.refs)||!Array.isArray(raw.content.pending)))
      await uiStorage.writeUI(exactKey,exact);
    if(edit!==editor||editor.touched)return;
    if(exact){
      $("edit-title").value=exact.content.title||"";
      $("edit-body").value=exact.content.body||"";
      editor.refs=exact.content.refs||[];
      editor.pending=exact.content.pending||[];
      renderReferences();
      refreshNotePreview();
      $("editor-status").textContent="已恢复未保存的草稿。";
    }
    const others=(await uiStorage.listUI(editorDraftPrefix(editor))).map(item=>normalizeEditorDraft(item,editor))
      .filter(item=>item&&item.base_rev!==editor.rev).sort((a,b)=>b.saved_at-a.saved_at);
    if(edit===editor&&others.length){
      editor.oldDraft=others[0];
      $("editor-status").textContent="发现基于旧版本的草稿。";
      $("editor-footer").insertAdjacentHTML("afterbegin",btn("old-draft","查看旧草稿"));
    }
  }catch{if(edit===editor)$("editor-status").textContent="草稿暂时无法读取。";}
}

function oldDraftView(){
  const draft=edit?.oldDraft;
  if(!draft)return sub("没有旧草稿。");
  return sub("草稿基于第 "+draft.base_rev+" 版。可以复制内容，核对当前版本后再编辑。")+
    '<label class="field">旧草稿<textarea id="old-draft-copy" readonly>'+esc((draft.content?.title||"")+"\n\n"+(draft.content?.body||""))+'</textarea></label>'+
    btn("copy-old-draft","复制草稿","primary")+error;
}

function reference(item,action,boardId,anchor=item.anchor) {
  return '<button type="button" class="ref-preview" data-act="'+action+'"'+idAttr(item.id)+
    (boardId?' data-board="'+esc(boardId)+'"':"")+(anchor?' data-anchor="'+esc(anchor)+'"':"")+'>'+svg(item.kind)+
    '<span>'+esc((anchor?anchor+" · ":"")+item.title)+'</span>'+svg("right")+"</button>";
}

function sourceRef(item,boardId=model.current){
  let id=item.id;
  if(boardId!==model.current){
    do{id="xref_"+Array.from(crypto.getRandomValues(new Uint32Array(3)),n=>n.toString(16).padStart(8,"0")).join("");}
    while(card(id)||edit?.refs.some(ref=>ref.id===id));
  }
  return {id,rev:item.rev,title:item.title,...(item.anchor?{anchor:item.anchor}:{}),...(item.assetId?{assetId:item.assetId}:{}),
    ...(boardId!==model.current?{board_id:boardId,library_id:model.library.id,target_id:item.id}:{})};
}

function sourceReference(ref,baseBoard=model.current){
  const pending=!ref.board_id&&edit?.pending?.find(item=>item.id===ref.id);
  if(pending)return '<span class="ref-preview">'+esc(pending.asset.title)+" · 待保存</span>";
  const boardId=ref.board_id||baseBoard;
  if(ref.board_id&&(ref.library_id!==model.library.id||!L.visible(model,boardId)))return sub("原资料不可用 · "+(ref.title||ref.id));
  const source=model.boards[boardId];
  const item=source&&M.getCard(source,ref.target_id||ref.id);
  if(!item)return sub("来源已删除 · "+(ref.title||ref.id)+" · 第 "+ref.rev+" 版");
  if(item.rev===ref.rev)return reference(item,"preview-source",boardId,ref.anchor||item.anchor);
  const old=(ref.anchor?ref.anchor+" · ":"")+(ref.title||ref.id);
  const changed=ref.assetId&&ref.assetId!==item.assetId?"原文件已更换":"来源已更新";
  return sub(changed+" · 引用时 "+old+" · 第 "+ref.rev+" 版")+
    btn("preview-source","查看当前版 · "+(item.anchor?item.anchor+" · ":"")+item.title,"ref-preview",idAttr(item.id)+
      ' data-board="'+esc(boardId)+'"'+(ref.assetId&&ref.assetId!==item.assetId?"":' data-anchor="'+esc(ref.anchor||item.anchor||"")+'"'));
}

function renderReferences() {
  const initial=edit.refs;
  $("references").innerHTML=initial.length?initial.map(ref=>{
    const control=sourceReference(ref);
    const remove='<button type="button" class="icon-button" aria-label="移除附件" data-act="remove-ref"'+idAttr(ref.id)+
      ' data-board="'+esc(ref.board_id||"")+'">'+svg("close")+"</button>";
    return '<div class="ref-line">'+control+remove+"</div>";
  }).join(""):'<p class="help">暂无附件。</p>';
}

async function saveEditor() {
  const editor=edit, boardId=model.current, previous=current();
  const libraryRev=model.library.rev, libraryItem={...L.entry(model,boardId)};
  const saveButton=document.querySelector('[data-act="save-note"]');
  saveButton.disabled=true;
  $("editor-screen").inert=true;
  try {
    const next=structuredClone(previous);
    const replacements=new Map();
    for(const pending of editor.pending){
      if(!editor.refs.some(ref=>ref.id===pending.id))continue;
      const item=M.append(next,pending.asset,"导入文件");
      replacements.set(pending.id,sourceRef(item));
    }
    const refs=editor.refs.map(ref=>replacements.get(ref.id)||ref);
    const record=M.saveNote(next,{...editor,refs,title:$("edit-title").value,body:$("edit-body").value});
    model.boards[boardId]=next;
    const active=L.entry(model,model.current);
    if(active.kind==="document"&&active.primary===record.id){
      L.update(model,active.id,{name:record.title});
      edit.reader ||= {parent:null,scrollTop:0};
    }
    if(!await save()){
      model.boards[boardId]=previous;
      Object.assign(L.entry(model,boardId),libraryItem);
      model.library.rev=libraryRev;
      $("editor-status").textContent="更改未保存，草稿仍保留在本机。";
      return;
    }
    await uiStorage.writeUI(editorDraftKey(editor),undefined).catch(()=>toast("草稿状态未保存。"));
    clearSelection();
    finishEditor(record);
    toast("已保存「"+M.short(record.title,24)+"」。");
  } catch(e) { $("editor-status").textContent=e.message; }
  finally{saveButton.disabled=false;$("editor-screen").inert=false;}
}

function finishEditor(savedItem=null,next=null){
  const {id,from,reader}=edit, item=savedItem||card(id);
  edit=null;
  close();
  screen(next||from);
  if(next)return;
  if(from==="board"&&item)focusBoard(item.id);
  if(reader&&item){
    if(from==="notes"){
      [...$("note-list").querySelectorAll(".list-item")].find(button=>button.dataset.id===item.id)?.focus({preventScroll:true});
    }
    show("preview",{id:item.id,returnToLibrary:reader.returnToLibrary},reader.parent);
    if(!savedItem)sheet.scrollTop=reader.scrollTop;
  }
}

function switchBook(value,options={}) {
  if(!Object.hasOwn(model.boards,value)||!L.visible(model,value))return;
  if(value===model.current&&!options.open&&!options.editDocument)return;
  if(dirty()) { show("unsaved",{action:"book",book:value,options});return; }
  doSwitch(value,options);
}
function doSwitch(value,{open=true,editDocument=false,persist=true,returnToLibrary=false}={}) {
  quickBoard=null;
  $("quick-body").value="";
  $("quick-text").hidden=true;
  model.current=value; clearSelection(); boardSeen=false; expandedText=false; focused=null; granted=null; agent=agentState(); filter="all";
  lastFlowEdit=null;
  $("recent-agent").hidden=true;
  $("search").value="";
  edit=null; close(); screen("board");
  if(open)openPrimary(editDocument,returnToLibrary);
  if(persist)save();
}

function openPrimary(editDocument=false,returnToLibrary=false){
  const item=L.entry(model,model.current), primary=card(item?.primary);
  if(!primary)return;
  if(item.kind==="document"&&editDocument)setEditor(primary,"board");
  else show("preview",{id:primary.id,returnToLibrary});
}

const titles={settings:"设置",appearance:"外观",libraryMenu:"资料库",libraryPath:"路径",libraryManage:"资料操作",libraryTrash:"回收站",libraryArchive:"移到回收站？",libraryBackup:"备份与恢复",libraryRestore:"预览恢复",
  import:"导入文件",preview:"卡片详情",attach:"添加附件",createMenu:"新建",cardTypes:"卡片类型",boardMenu:"文件菜单",boardView:"查看",boardExport:"导出",activity:"操作记录",delete:"删除卡片？",unsaved:"更改尚未保存",
  agent:"Agent 演示",bridgeConfig:"连接 Agent",selectionPrompt:"交给 Agent",selectionImport:"导入修改",selectionReview:"预览修改",selectionSent:"Agent 请求",selectionList:"Agent 请求",
  typeImport:"导入卡片 JSON",elementReview:"预览卡片",custom:"编辑卡片",oldDraft:"旧草稿",librarySources:"选择资料",cardActions:"卡片菜单",gestureGuide:"手势",outline:"概览",outlineAi:"用 AI 分析",outlineReview:"预览分析",relations:"连线",incomingLinks:"前置连线",edge:"连线详情",sortMenu:"排序"};
const renderers={settings:settingsView,appearance:appearanceView,libraryMenu:libraryMenuView,libraryPath:libraryPathView,libraryManage:libraryManageView,libraryTrash:()=>libraryItems({trash:true}),libraryForm,libraryArchive:libraryArchiveView,libraryBackup:libraryBackupView,libraryRestore:libraryRestoreView,
  import:importView,preview:previewView,attach:attachView,createMenu:createMenuView,cardTypes:cardTypesView,boardMenu:boardMenuView,boardView:boardViewMenu,boardExport:boardExportView,activity:activityView,delete:deleteView,unsaved:unsavedView,
  agent:agentView,bridgeConfig:bridgeConfigView,selectionPrompt:selectionPromptView,selectionImport:selectionImportView,selectionReview:selectionReviewView,selectionSent:selectionSentView,selectionList:selectionListView,
  typeImport:typeImportView,elementReview:elementReviewView,custom:customView,oldDraft:oldDraftView,librarySources:librarySourcesView,cardActions:cardActionsView,gestureGuide:guideView,outline:outlineView,outlineAi:outlineAiView,outlineReview:outlineReviewView,relations:relationsView,incomingLinks:incomingLinksView,edge:edgeView,sortMenu:sortMenuView};

function stopMedia() { sheet.querySelectorAll("audio,video").forEach(el=>el.pause()); }
function renderModal(focus=true,keep=false) {
  const pos=sheet.scrollTop;
  stopMedia();
  let ancestor=modal, outlinePane=false;
  while(ancestor){if(ancestor.type==="outline")outlinePane=true;ancestor=ancestor.parent;}
  sheet.classList.toggle("side-inspector",outlinePane&&nonModalInspector);
  const previewBoard=modal.data.boardId||model.current;
  const record=modal.type==="preview"&&L.visible(model,previewBoard)&&model.boards[previewBoard]&&M.getCard(model.boards[previewBoard],modal.data.id), note=record&&isNote(record)?record:null;
  sheet.classList.toggle("note-reader",Boolean(note));
  const readerEdit=$("reader-edit");
  readerEdit.hidden=!note||view==="editor"||previewBoard!==model.current;
  readerEdit.dataset.id=note?.id||"";
  const readerMenu=$("reader-menu");
  readerMenu.hidden=!record||view==="editor"||previewBoard!==model.current;
  readerMenu.dataset.id=record?.id||"";
  const {kind,field}=modal.data;
  const formTitle=modal.type==="libraryForm"?(field?{name:"重命名",tags:"标签",parent:"移动到"}[field]:
    kind==="file"?"导入文件":"新建"+libraryKinds[kind]):null;
  const fileTitle=modal.type==="boardMenu"?L.entry(model,modal.data.id)?.name:null;
  $("sheet-title").textContent=note?.title||formTitle||fileTitle||(modal.type==="custom"&&!modal.data.id?"添加卡片":titles[modal.type]);
  $("sheet-back").hidden=!modal.parent;
  $("sheet-body").innerHTML=renderers[modal.type](modal.data);
  sheet.scrollTop=keep?pos:0;
  if(focus)$("sheet-title").focus({preventScroll:true});
}
function show(type,data={},parent=null) {
  if(modal?.type==="custom"&&type!=="custom")persistCustomDraftNow(modal);
  if(parent&&sheet.open)parent.scrollTop=sheet.scrollTop;
  if(!sheet.open) {
    trigger=document.activeElement;
    nonModalInspector=type==="outline"&&matchMedia("(min-width:1100px)").matches&&typeof sheet.show==="function";
    if(nonModalInspector)sheet.show();
    else if (typeof sheet.showModal==="function") sheet.showModal();
    else sheet.setAttribute("open","");
  }
  if(type==="custom"){
    const boardId=data.boardId||model.current;
    const existing=data.id&&model.boards[boardId]?M.getCard(model.boards[boardId],data.id):null;
    data={...data,boardId,libraryId:model.library.id,baseRev:data.restoreDraft?0:(existing?.rev||0)};
    data.draftId=customDraftId(data);
  }
  modal={type,data,parent};
  renderModal();
  if(type==="custom")restoreCustomDraft(modal);
}

function sheetButtons(action,id){
  return Array.from($("sheet-body").querySelectorAll("button[data-act]"))
    .filter(button=>button.dataset.act===action&&button.dataset.id===id);
}

function showOutlineReader(data,button){
  if(modal?.type==="outline"){
    const {act,id}=button.dataset;
    modal.returnFocus={action:act,id,index:sheetButtons(act,id).indexOf(button)};
  }
  show("preview",data,modal);
}

function close() {
  if(!sheet.open)return;
  if(modal?.type==="custom"&&!modal.data.saved){
    const active=modal,form=$("custom-form");
    if(form)form.inert=true;
    persistCustomDraftNow(active).then(saved=>{
      if(modal!==active)return;
      if(!saved){if(form)form.inert=false;return;}
      closeNow();
    });
    return;
  }
  closeNow();
}
function closeNow(){
  if(!sheet.open)return;
  stopMedia();modal=null;
  if(typeof sheet.close==="function")sheet.close();
  else sheet.removeAttribute("open");
  nonModalInspector=false;sheet.classList.remove("side-inspector");
  if(trigger?.isConnected)trigger.focus({preventScroll:true});
}
function back() {
  if(modal?.type==="custom"){
    const active=modal,form=$("custom-form");
    if(form)form.inert=true;
    persistCustomDraftNow(active).then(saved=>{
      if(modal!==active)return;
      if(!saved){if(form)form.inert=false;return;}
      backFrom(active);
    });
    return;
  }
  backFrom(modal);
}
function backFrom(active){
  if(!active?.parent){
    const toLibrary=active?.data.returnToLibrary;
    closeNow();
    if(toLibrary)openLibrary();
    return;
  }
  modal=active.parent;renderModal();
  if(modal.type==="custom")restoreCustomDraft(modal);
  sheet.scrollTop=modal.scrollTop||0;
  if(modal.returnFocus){
    const {action,id,index}=modal.returnFocus;
    sheetButtons(action,id)[index]?.focus({preventScroll:true});
    delete modal.returnFocus;
  }
}

function settingsView() {
  return sub(bridgeToken?"资料保存在本机。":persisted?"资料保存在此浏览器。":"此浏览器暂时无法保存资料。")+menu(
    bridgeToken?menuItem("bridge-config","连接 Agent"):menuItem("agent","Agent 演示"),
    menuItem("appearance","外观"),menuItem("activity","操作记录"),menuItem("type-import","导入卡片 JSON"),menuItem("gesture-guide","手势"));
}

function appearanceView(){
  return '<div class="theme-list">'+themes.map(theme=>{
    const selected=theme.id===activeTheme, color=theme.color;
    const swatches='--swatch-bg:'+color.canvas+';--swatch-surface:'+color.surface+';--swatch-accent:'+color["accent-strong"];
    return '<button type="button" class="theme-choice" data-act="set-theme" data-theme="'+esc(theme.id)+'" aria-pressed="'+selected+'">'+
      '<span class="theme-swatch" style="'+esc(swatches)+'" aria-hidden="true"><i></i><b></b></span>'+
      '<span class="theme-name"><strong>'+esc(theme.name)+'</strong><small>'+(theme.mode==="light"?"浅色":"深色")+'</small></span>'+
      '<span class="theme-selected">'+(selected?"已使用":"")+'</span></button>';
  }).join("")+"</div>";
}

function applyTheme(id){
  const theme=themes.find(item=>item.id===id)||themes.find(item=>item.id===window.SagerThemes.default);
  activeTheme=theme.id;
  document.documentElement.dataset.theme=theme.id;
  document.querySelector('meta[name="theme-color"]').content=theme.color.canvas;
}
function createMenuView({folder}){
  const onBoard=view!=="library"&&L.entry(model,model.current).kind==="canvas";
  const heading=name=>'<h3 class="group-label">'+esc(name)+'</h3>';
  const cards=onBoard?heading("添加到「"+L.entry(model,model.current).name+"」")+menu(
    view==="board"?menuItem("quick-text","写文字"):"",menuItem("import","加文件"),
    menuItem("new","写笔记"),menuItem("card-types","卡片类型…")):"";
  const location=L.entry(model,folder)?.name||"资料库";
  return onBoard?cards:heading("保存到「"+location+"」")+menu(...[["canvas","画板"],["document","文档"],["folder","文件夹"],["file","导入文件"]]
    .map(([kind,label])=>menuItem("library-create",label,' data-kind="'+kind+'"')));
}
function cardTypesView(){
  const specs=Object.values(current().types);
  const types=specs.map(spec=>{
    const name=specs.some(other=>other!==spec&&other.label===spec.label)?spec.label+" · 第 "+spec.version+" 版":spec.label;
    return menuItem("use-type",name,idAttr(C.typeKey(spec)));
  });
  return menu(...types,menuItem("type-import","导入卡片 JSON"));
}
const hasBoardText=()=>current().cards.some(item=>isNote(item)&&item.body?.trim());
function boardMenuView({id}){
  const location=L.lineage(model,id).slice(0,-1).map(item=>item.name);
  return '<p class="file-location">'+esc(["资料库",...location].join(" / "))+'</p>'+menu(
    menuItem("library-edit","重命名",' data-field="name"'),
    menuItem("library-edit","移动到…",' data-field="parent"'),
    menuItem("board-export","导出…"),
    btn("library-archive","移到回收站","menu-item danger",idAttr(id)));
}
function boardViewMenu(){
  return menu(menuItem("notes","卡片列表"),
    hasBoardText()?menuItem("expand-text",expandedText?"收起文字":"展开文字",' aria-controls="flow-cards" aria-expanded="'+expandedText+'"'):"",
    current().cards.length>1?menuItem("sort-menu","排序"):"");
}
function boardExportView(){
  return menu(menuItem("export-board","画板包（JSON）"),menuItem("outline-pdf","画板速览（PDF）"));
}
function bridgeConfigView({scope="board",permission="read",arrange=false,assets=false,manage=false,value="",error=""}) {
  const item=L.entry(model,model.current), folder=L.entry(model,item?.parent);
  const ranges={board:"当前资料 · "+item.name,...(folder?{folder:"当前文件夹 · "+folder.name}:{}),library:"整个资料库"};
  const choices=(options,selected)=>Object.entries(options).map(([id,label])=>'<option value="'+id+'"'+
    (selected===id?" selected":"")+'>'+esc(label)+'</option>').join("");
  return sub("把配置复制到本机 MCP 客户端。「可编辑卡片」可以处理你发出的修改请求。")+
    '<label class="field">访问范围<select id="bridge-scope">'+choices(ranges,scope)+'</select></label>'+
    '<label class="field">卡片权限<select id="bridge-permission">'+choices(permissions,permission)+
    '</select></label><label class="check-field"><input type="checkbox" id="bridge-arrange"'+(arrange?' checked':"")+'>允许调整顺序和连线</label>'+
    '<label class="check-field"><input type="checkbox" id="bridge-assets"'+(assets?' checked':"")+'>允许读取原文件</label>'+
    (scope!=="board"&&permission!=="read"?'<label class="check-field"><input type="checkbox" id="bridge-manage"'+(manage?' checked':"")+'>允许新建和整理目录</label>':"")+
    '<label class="field">MCP 配置<textarea readonly id="bridge-value">'+esc(value)+'</textarea></label>'+
    '<p class="message" role="status">'+esc(error)+'</p>'+row(btn("copy-config","复制配置"));
}
async function configureBridge({permission="read",scope="board",arrange=false,assets=false,manage=false}={}){
  const request=scope==="library"?{library:1}:scope==="folder"?{folder:L.entry(model,model.current).parent}:{board:model.current};
  manage=manage&&scope!=="board"&&permission!=="read";
  const parent=modal?.type==="bridgeConfig"?modal.parent:modal;
  const alreadyOpen=modal?.type==="bridgeConfig", scroll=sheet.scrollTop;
  show("bridgeConfig",{scope,permission,arrange,assets,manage},parent);
  if(alreadyOpen)sheet.scrollTop=scroll;
  const active=modal;
  try{
    const config=await storage.config({...request,permission,arrange:Number(arrange),assets:Number(assets),manage:Number(manage)});
    if(active===modal){active.data.value=JSON.stringify(config,null,2);$("bridge-value").value=active.data.value;}
  }catch(error){if(active===modal){active.data.error=error.message;renderModal(false,true);}}
}
function guideView(){
  return '<dl class="detail-fields"><div><dt>浏览画板</dt><dd>上下滚动，或从概览跳到卡片。</dd></div>'+
    '<div><dt>选择卡片</dt><dd>从画板边缘画圈，也可以点画板上方的「选择」后逐张点选。选中后点「交给 Agent」。</dd></div>'+
    '<div><dt>调整顺序</dt><dd>按住卡片，等进度条走完或出现「可拖动」，再上下拖动。</dd></div>'+
    '<div><dt>连接卡片</dt><dd>点卡片右侧的连线图标，再选另一张卡片。也可以直接拖出连线。点左侧图标查看或修改已有连线。</dd></div></dl>';
}
function relationsView({id}){
  const item=card(id);
  if(!item)return sub("卡片已删除。");
  const links=current().flow.links;
  const groups=[["前置卡片",links.filter(edge=>edge.to===id),"from"],["后续卡片",links.filter(edge=>edge.from===id),"to"]];
  const entries=groups.map(([label,edges,other])=>edges.length?'<h3 class="sheet-subheading">'+label+"</h3>"+
    edges.map(edge=>{
      const target=card(edge[other]), attrs=' data-from="'+esc(edge.from)+'" data-to="'+esc(edge.to)+'"';
      return '<div class="relation-item">'+reference(target,"locate-card")+row(
        btn("replace-link","更换","plain",attrs+(other==="from"?' data-incoming="true"':"")),
        btn("remove-link","移除连线","plain",attrs))+"</div>";
    }).join(""):"").join("");
  return '<h3>'+esc(item.title)+"</h3>"+(entries||sub("暂无关联卡片。"))+row(btn("add-link","添加连线","primary",idAttr(id)));
}
function incomingLinksView({id}){
  const target=card(id);
  if(!target)return sub("卡片已删除。");
  const edges=current().flow.links.filter(edge=>edge.to===id);
  return '<h3>'+esc(target.title)+'</h3><div class="outline-list">'+edges.map(edge=>{
    const source=card(edge.from);
    return '<button type="button" class="ref-preview" data-act="edge-details" data-from="'+esc(edge.from)+'" data-to="'+esc(id)+'">'+
      svg("connect")+'<span>'+esc(source.title)+'</span>'+svg("right")+'</button>';
  }).join("")+'</div>'+(edges.length?"":sub("暂无前置连线。"));
}
function edgeView({from,to}){
  if(!current().flow.links.some(edge=>edge.from===from&&edge.to===to))return sub("连线已移除。");
  const attrs=' data-from="'+esc(from)+'" data-to="'+esc(to)+'"';
  return '<h3 class="sheet-subheading">起点</h3>'+reference(card(from),"locate-card")+
    '<h3 class="sheet-subheading">终点</h3>'+reference(card(to),"locate-card")+row(
      btn("replace-link","更换起点","secondary",attrs+' data-incoming="true"'),
      btn("replace-link","更换终点","secondary",attrs),
      btn("remove-link","移除连线","plain danger",attrs));
}
function canUndoFlow(){
  return lastFlowEdit?.board===model.current&&lastFlowEdit.revision===current().flow.rev;
}
function sortMenuView(){
  return menu(menuItem("auto-sort","按连线排序"),canUndoFlow()?menuItem("undo-flow","撤销上次调整"):"")+
    sub("按住卡片也可以拖动排序。");
}
function cardActionsView({id}){
  const item=card(id);
  if(!item)return sub("卡片已删除。");
  const order=current().flow.order, index=order.indexOf(id);
  return sub(item.title)+menu(
    menuItem("agent-card","交给 Agent",idAttr(id)),menuItem("relations","连线",idAttr(id)),
    menuItem("locate-card","在画板中查看",idAttr(id)),menuItem("later",item.later?"取消稍后看":"稍后看",idAttr(id)),
    index>0?menuItem("move-up","上移",idAttr(id)):"",index<order.length-1?menuItem("move-down","下移",idAttr(id)):"");
}
function importView({kind="file"}) {
  const tabs=row(btn("import-kind","文件","secondary",' data-kind="file" aria-pressed="'+(kind==="file")+'"'),btn("import-kind","网页链接","secondary",' data-kind="link" aria-pressed="'+(kind==="link")+'"'));
  const field=kind==="link"?'<label class="field">网页地址<input name="url" inputmode="url" maxlength="1200" placeholder="https://"></label>':
    '<label class="field">选择文件<input name="file" type="file"></label>';
  return tabs+'<form id="import-form" data-kind="'+kind+'">'+field+'<label class="field">标题（选填）<input name="title" maxlength="70"></label>'+
    '<label class="field">备注（选填）<textarea name="body" maxlength="2400" placeholder="输入备注"></textarea></label>'+
    error+'<button class="primary" type="submit">'+(modal.data.toEditor?"添加附件":"导入")+"</button></form>";
}
function attachView() {
  const choice=current().cards.filter(item=>item.id!==edit.id&&!edit.refs.some(ref=>!ref.board_id&&ref.id===item.id));
  return row(btn("attach-import","导入新文件","primary"),btn("library-sources","从资料库选择"))+sub("或从画板选择")+
    choice.map(item=>reference(item,"use-reference")).join("");
}
function librarySourcesView(){
  const items=Object.values(L.entries(model)).filter(item=>["file","document"].includes(item.kind)&&item.id!==model.current&&L.visible(model,item.id));
  if(!items.length)return sub("资料库还没有文档或原文件。");
  return items.map(item=>menuItem("use-library-reference",L.lineage(model,item.id).map(part=>part.name).join(" / "),idAttr(item.id))).join("");
}
function sourceLink(url) {
  return /^https?:\/\//i.test(url)?'<a class="secondary source-link" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">打开链接</a>':"";
}
function previewView({id,boardId=model.current,anchor=""}) {
  const scope=L.visible(model,boardId)&&model.boards[boardId];
  const item=scope&&M.getCard(scope,id);
  if(!item)return sub("卡片已删除。");
  if(isNote(item)){
    const sources=(item.refs||[]).map(ref=>{
      return sourceReference(ref,boardId);
    });
    return '<p class="reader-kind">'+svg(item.kind)+esc(kindName(item,scope))+'</p><h3 class="reader-full-title">'+esc(item.title)+'</h3><article aria-label="正文" class="read-copy markdown">'+
      (item.body?.trim()?Markdown.cardBody(item):sub("没有正文。"))+'</article>'+
      (sources.length?'<section class="reader-sources"><h3 class="sheet-subheading">附件和来源</h3>'+sources.join("")+"</section>":"");
  }
  let media="", controls="";
  if(item.kind==="audio")media='<audio class="audio-view" controls preload="metadata" data-anchor="'+esc(anchor)+'" src="'+esc(asset(item,scope))+'"></audio><p class="message media-message" role="status"></p>';
  else if(item.kind==="video")media='<video class="video-view" controls playsinline preload="metadata" data-anchor="'+esc(anchor)+'" src="'+esc(asset(item,scope))+'"></video><p class="message media-message" role="status"></p>';
  else if(item.kind==="image")media=item.assetId?'<img class="media-view" alt="'+esc(item.title)+'" src="'+esc(asset(item,scope))+'">':shot(item.sampleStatus,true);
  else if(item.url)media='<p class="codebox">'+esc(item.url)+"</p>"+row(sourceLink(item.url));
  if(item.kind==="custom"){
    media=customPreview(item,false,scope.types[item.type],boardId===model.current,scope,boardId);
    if(boardId===model.current)controls=btn("edit-custom","编辑","primary",idAttr(id))+btn("element-export","导出卡片 JSON","secondary",idAttr(id));
  }
  return '<p class="subline">'+esc(kindName(item,scope)+(item.anchor?" · 时间 "+item.anchor:""))+'</p><h3>'+esc(item.title)+'</h3>'+media+
    (item.kind==="custom"&&item.body?.trim()?'<article class="read-copy markdown">'+Markdown.render(item.body)+"</article>":"")+
    (item.assetId||item.sample?row(btn("download-asset","下载原文件","secondary",idAttr(item.id)+' data-board="'+esc(boardId)+'"')):"")+
    (item.body&&item.kind!=="custom"?'<p class="read-copy">'+esc(item.body)+"</p>":"")+
    (controls?row(controls):"");
}
function activityView() {
  const entries=current().activity;
  if(!entries.length)return sub("暂无操作记录。");
  return entries.slice(0,18).map(item=>{
    const entry=card(item.node);
    const canUndo=!item.undone&&!item.reversal&&(item.removed?!entry:entry?.rev===item.rev);
    const note=item.undone?" · 已撤销":!canUndo&&!item.reversal?" · 卡片已更新":"";
    return '<article class="ledger-item"><strong>'+esc(item.title)+'</strong><p class="subline">'+esc(time(item.at)+" · "+item.node+note)+'</p>'+
      row(entry?btn("preview","查看","secondary",idAttr(item.node)):"",canUndo?btn("undo",item.removed?"恢复":"撤销","secondary",idAttr(item.id)):"")+"</article>";
  }).join("");
}
function deleteView({id}) {return sub("可在「操作记录」中恢复。")+row(btn("close","取消"),btn("delete-now","删除","primary",idAttr(id)));}
function unsavedView(){return sub("放弃本次更改？")+row(btn("close","继续编辑","primary"),btn("leave-now","放弃更改"));}

function agentView() {
  if(!granted)return sub("模拟连接当前画板。")+
    '<form id="authorize"><label class="field">客户端<select name="client"><option>Cursor</option><option>ChatGPT</option><option>自建 AI</option></select></label>'+
    '<label class="field">卡片权限<select name="level">'+Object.entries(permissions).map(([id,text])=>'<option value="'+id+'">'+esc(text)+"</option>").join("")+
    '</select></label><button class="primary" type="submit">连接「'+esc(L.entry(model,model.current).name)+'」</button></form>';
  const hits=agent.hits.map(hit=>reference(hit.card,"agent-open")).join("");
  const outcome=agent.command?'<pre class="codebox">'+esc(agent.command+"\n"+agent.output)+"</pre>":"";
  const target=agent.target&&card(agent.target.id);
  const canEdit=granted.level==="edit"&&target?.owner===granted.id;
  const write=granted.level==="read"?sub("当前为只读。"):
    '<form id="agent-write"><label class="field">卡片内容<textarea name="text" maxlength="700">'+esc(agent.text)+'</textarea></label>'+
    sub(agent.refs.length?"已附上 "+agent.refs.length+" 条来源。":"可从搜索结果添加来源。")+row(canEdit?btn("agent-edit","保存更改"):"",
    '<button class="primary" type="submit">添加卡片</button>')+"</form>";
  return sub(granted.client+" · "+permissions[granted.level])+row(btn("agent-outline","读取大纲"),btn("revoke","断开连接"))+
    '<form id="agent-find"><label class="field">搜索卡片<input name="query" maxlength="80" value="'+esc(agent.query)+'"></label><button class="secondary" type="submit">搜索</button></form>'+
    outcome+hits+write+(agent.written&&card(agent.written)?row(btn("agent-result","查看已添加卡片")):"");
}

function writeAgent(asEdit=false) {
  if(!granted)return;
  const input=agent.text;
  const target=asEdit?agent.target:null;
  const signature=JSON.stringify([input,agent.refs]);
  agent.command=(target?"edit "+target.id+"@"+target.rev+" ":"add note ")+JSON.stringify(M.short(input,75));
  try {
    if(!asEdit&&signature===agent.request&&card(agent.written)) {
      agent.output="已添加这张卡片。";renderModal(false,true);return;
    }
    const result=M.writeFromAgent(current(),granted,input,agent.refs,target);
    if(!asEdit)agent.request=signature;
    agent.written=result.id; agent.target={id:result.id,rev:result.rev};
    agent.output="已写入 "+result.id+"@"+result.rev+"。";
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
  else if(view==="library")renderLibrary();
  else if(edit)renderReferences();
}
function download(blob,filename) {
  const uri=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=uri; a.download=filename;
  a.click();setTimeout(()=>URL.revokeObjectURL(uri),1000);
}
function jsonDownload(value,filename) {
  download(new Blob([JSON.stringify(value,null,2)],{type:"application/json"}),filename);
}

function downloadNote() {
  const title=$("edit-title").value||"笔记";
  const filename=(title.replace(/[<>:"/\\|?*]+/g,"_").slice(0,55)||"笔记")+".md";
  download(new Blob(["# "+title+"\n\n"+$("edit-body").value+"\n"],{type:"text/markdown;charset=utf-8"}),filename);
}

function downloadAsset(item,scope=current()) {
  if(!item)return;
  const file=scope.assets[item.assetId];
  if(file?.blob){download(file.blob,item.filename);return;}
  const parts=/^data:([^,]*?);base64,([\s\S]+)$/.exec(asset(item,scope));
  if(!parts)return;
  const bytes=Uint8Array.from(atob(parts[2]),char=>char.charCodeAt(0));
  download(new Blob([bytes],{type:parts[1]}),item.filename||item.sample);
}

async function downloadBoard() {
  const board=structuredClone(current());
  try {
    await portableAssets(board);
    download(new Blob([JSON.stringify(C.canvasSnapshot(board))],{type:"application/json"}),"sagernote.canvas.json");
  }catch{toast("画板暂时无法导出，请重试。");}
}

async function portableAssets(board){
  for(const file of Object.values(board.assets)){
    if(file.blob&&!file.dataUrl)file.dataUrl=await fileAsDataURL(file.blob);
    if(file.storage==="sidecar"&&!file.dataUrl)throw new Error("本机附件暂时无法读取，请先从最近恢复点恢复或导出完整资料包。");
    delete file.blob;
    if(file.storage==="sidecar"){
      delete file.storage;delete file.byteSize;delete file.sha256;delete file.localPath;
    }
  }
}

function placed(item) {
  clearSelection();close();screen("board");focusBoard(item.id);return save();
}

let customDraftTimer=null;
let customDraftWrites=Promise.resolve();
function customDraftIdentity(data){
  return [data.libraryId,data.boardId,data.id||"new:"+data.key].map(value=>encodeURIComponent(String(value))).join(":");
}
function customDraftPrefix(data){return "custom:"+customDraftIdentity(data)+":";}
function customDraftKey(data,rev=data.baseRev){return customDraftPrefix(data)+rev;}
function customDraftId(data){return stableDraftID(customDraftIdentity(data));}
function customDraftFields(form){
  const fields={};
  for(const control of form.elements){
    if(!control.name||control.name==="card_title"||control.name==="card_body")continue;
    fields[control.name]=control.type==="checkbox"?control.checked:control.value;
  }
  return fields;
}
function normalizeCustomDraft(value,data){
  if(!value||value.format!=="sagernote.editor-draft"||value.version!==1||value.library_id!==data.libraryId||
      value.board_id!==data.boardId||value.card_id!==(data.id||null)||value.draft_id!==data.draftId||
      !Number.isSafeInteger(value.base_rev)||value.base_rev<0||!Number.isSafeInteger(value.saved_at)||value.saved_at<0||
      !value.content||typeof value.content!=="object")return null;
  return {...value,content:{...value.content,fields:value.content.fields||{},
    refs:Array.isArray(value.content.refs)?value.content.refs:[],pending:Array.isArray(value.content.pending)?value.content.pending:[]}};
}
function queueCustomDraftWrite(data,value){
  const key=customDraftKey(data);
  customDraftWrites=customDraftWrites.catch(()=>{}).then(()=>uiStorage.writeUI(key,value));
  return customDraftWrites.then(()=>true,()=>{
    if(modal?.type==="custom"&&modal.data.draftId===data.draftId){
      const status=$("form-error");if(status)status.textContent="草稿暂未保存，请保持此页打开后重试。";
    }
    return false;
  });
}
function persistCustomDraftNow(active=modal){
  clearTimeout(customDraftTimer);customDraftTimer=null;
  if(active?.type!=="custom"||active.data.saved||!active.data.customTouched)return Promise.resolve(true);
  const form=$("custom-form");if(!form)return Promise.resolve(true);
  const draft={format:"sagernote.editor-draft",version:1,library_id:active.data.libraryId,board_id:active.data.boardId,
    card_id:active.data.id||null,draft_id:active.data.draftId,base_rev:active.data.baseRev,saved_at:Date.now(),
    content:{kind:"custom",type:active.data.key,title:form.elements.namedItem("card_title").value,
      body:form.elements.namedItem("card_body").value,fields:customDraftFields(form),refs:[],pending:[]}};
  return queueCustomDraftWrite(active.data,draft);
}
function scheduleCustomDraft(){
  if(modal?.type!=="custom")return;
  modal.data.customTouched=true;
  clearTimeout(customDraftTimer);
  customDraftTimer=setTimeout(()=>persistCustomDraftNow(modal),220);
}
function applyCustomDraft(form,draft){
  const content=draft?.content||{};
  form.elements.namedItem("card_title").value=content.title||"";
  form.elements.namedItem("card_body").value=content.body||"";
  for(const [name,value] of Object.entries(content.fields||{})){
    const control=form.elements.namedItem(name);if(!control)continue;
    if(control.type==="checkbox")control.checked=value===true;
    else if(Array.isArray(value))control.value=value.join("\n");
    else if(value&&typeof value==="object"&&typeof value.id==="string")control.value=value.id;
    else control.value=value==null?"":String(value);
  }
}
async function restoreCustomDraft(active){
  const form=$("custom-form");if(!form)return;
  const status=$("form-error");if(status)status.textContent="正在检查草稿…";
  try{
    await customDraftWrites.catch(()=>{});
    const data=active.data;
    if(modal!==active||data.customTouched)return;
    let exact=data.restoreDraft;
    if(!exact){
      const candidate=normalizeCustomDraft(await uiStorage.readUI(customDraftKey(data)),data);
      if(candidate?.base_rev===data.baseRev)exact=candidate;
    }
    if(modal!==active||data.customTouched)return;
    if(exact){
      applyCustomDraft(form,exact);
      if(status)status.textContent=data.restoreDraft?"旧版本草稿已恢复为新卡片，请核对后保存。":"已恢复未保存的草稿。";
      delete data.restoreDraft;
    }
    const older=(await uiStorage.listUI(customDraftPrefix(data))).map(item=>normalizeCustomDraft(item,data))
      .filter(item=>item&&item.base_rev!==data.baseRev)
      .sort((a,b)=>(b.saved_at||0)-(a.saved_at||0));
    if(modal!==active||data.customTouched)return;
    if(!older.length){if(status&&!exact)status.textContent="";return;}
    data.staleDraft=older[0];
    const notice=document.createElement("div");notice.className="message custom-draft-message";
    const copy=document.createElement("p");copy.textContent=`发现基于第 ${data.staleDraft.base_rev} 版的草稿。可以查看后恢复为新卡片。`;
    const restore=document.createElement("button");restore.type="button";restore.className="secondary";
    restore.dataset.act="custom-restore-old-draft";restore.textContent="用旧草稿新建卡片";
    notice.append(copy,restore);form.before(notice);
  }catch{
    if(modal===active){const status=$("form-error");if(status)status.textContent="草稿暂时无法读取。";}
  }
}
async function clearCustomDraft(active){
  active.data.saved=true;
  const keys=[customDraftKey(active.data),active.data.restoredFromKey].filter((key,index,all)=>key&&all.indexOf(key)===index);
  customDraftWrites=customDraftWrites.catch(()=>{}).then(async()=>{
    for(const key of keys)await uiStorage.writeUI(key,undefined);
  });
  try{await customDraftWrites;return true;}
  catch{
    toast("卡片已保存，但草稿副本未能清理。可在本机存储恢复后再次打开编辑器。");
    return false;
  }
}
window.addEventListener("pagehide",()=>persistCustomDraftNow());

async function openQuickText(){
  const target=model.current;
  quickBoard=target;
  const version=++quickVersion;
  $("quick-body").value="";
  $("quick-text").hidden=false;
  $("quick-body").disabled=true;
  try{
    if(quickSaves.has(target))await quickSaves.get(target);
    const draft=await uiStorage.readUI("quick:"+target);
    if(quickBoard!==target||quickVersion!==version)return;
    $("quick-body").value=typeof draft==="string"?draft:"";
  }catch{toast("无法读取草稿。");}
  finally{
    if(quickBoard===target&&quickVersion===version){$("quick-body").disabled=false;$("quick-body").focus();}
  }
}

function addText(value,fromQuick=false) {
  try{
    if(fromQuick&&quickBoard!==model.current)throw new Error("画板已切换，请重新打开文字输入。");
    const body=C.bodyText(value,18000,"文字");
    if(!body)return;
    const first=body.trimStart().split(/\r?\n/,1)[0];
    const title=M.short(Markdown.plain(first)||Markdown.plain(body),32)||"无标题笔记";
    const item=M.append(current(),{kind:"note",title,body,inline:true},"添加文字");
    const target=model.current, version=quickEdits.get(model.current)||0;
    if(fromQuick){$("quick-body").value="";$("quick-text").hidden=true;}
    const saving=placed(item).then(async saved=>{
      if(saved&&fromQuick&&(quickEdits.get(target)||0)===version)await uiStorage.writeUI("quick:"+target,undefined);
    }).catch(()=>toast("草稿状态未保存。"));
    if(fromQuick){
      quickSaves.set(target,saving);
      saving.finally(()=>{if(quickSaves.get(target)===saving)quickSaves.delete(target);});
    }
    toast("已添加文字");
  }catch(error){toast(error.message);}
}

function act(name,node) {
  if(libraryAction(name,node))return;
  const id=node.dataset.id;
  switch(name) {
    case "notes":
    case "board":
      if(dirty())show("unsaved",{action:"navigate",next:name});
      else if(view==="editor")finishEditor(null,name);
      else {close();screen(name);}
      break;
    case "global-search":
      document.querySelector('[data-nav="library"]')?.click();
      window.setTimeout(()=>{
        const input=$("library-search");
        if(input&&!input.closest("[hidden]"))input.focus({preventScroll:true});
      },80);
      break;
    case "settings": show("settings",{},modal);break;
    case "appearance": show("appearance",{},modal);break;
    case "set-theme":
      applyTheme(node.dataset.theme);
      uiStorage.writeUI("appearance",activeTheme).catch(()=>toast("外观设置暂未保存。"));
      renderModal(false,true);
      sheet.querySelector('[data-theme="'+activeTheme+'"]')?.focus({preventScroll:true});
      break;
    case "board-menu": show("boardMenu",{id:model.current});break;
    case "board-view": show("boardView");break;
    case "board-export": show("boardExport",{},modal);break;
    case "create-menu":
      show("createMenu",{folder:view==="library"?libraryFolder??null:L.entry(model,model.current).parent});
      break;
    case "card-types": show("cardTypes",{},modal);break;
    case "bridge-config": configureBridge();break;
    case "copy-config":{
      const value=$("bridge-value");
      if(value?.value){
        value.select();
        if(navigator.clipboard)navigator.clipboard.writeText(value.value).then(()=>toast("已复制配置"),()=>value.select());
      }
      break;
    }
    case "agent-arrival":
      node.hidden=true;
      if(id){focusBoard(id);openCard(id);}
      else show("outline");
      break;
    case "gesture-guide": show("gestureGuide",{},modal);break;
    case "expand-text": close();toggleBoardText();break;
    case "outline": show("outline");break;
    case "outline-tab":{
      const selectedView=node.dataset.view;
      if(modal?.type!=="outline"||!Object.hasOwn(outlineViews,selectedView))break;
      modal.data.view=selectedView;renderModal(false);
      sheet.querySelector('.insight-views [data-view="'+selectedView+'"]')?.focus({preventScroll:true});
      break;
    }
    case "outline-map-more":{
      const before=(modal.data.mapLimit||8);
      modal.data.mapLimit=before+8;renderModal(false,true);
      sheet.querySelectorAll(".mind-branch .outline-source")[before]?.focus({preventScroll:true});
      break;
    }
    case "flow-focus":
      modal.data.flowFocus=id;renderModal(false,true);
      $("workflow-focus")?.focus({preventScroll:true});break;
    case "outline-preview":
      if(card(id))showOutlineReader({id},node);
      break;
    case "outline-ai": show("outlineAi",{},modal);break;
    case "outline-context": outlineContext();break;
    case "outline-pdf": outlinePdf(node);break;
    case "outline-adopt":
      try {
        current().insight=I.validate(current(),model.current,modal.data.analysis);
        save();show("outline");toast("已更新要点和思维导图");
      }catch(error){$("form-error").textContent=error.message;}
      break;
    case "outline-all":
    case "outline-related":
      modal.data.related=name==="outline-related";renderModal(false,true);
      sheet.querySelector('[data-act="'+name+'"]')?.focus({preventScroll:true});break;
    case "sort-menu": show("sortMenu",{},modal);break;
    case "auto-sort":
      if(!changeFlow(F.arrange,"已按依赖关系排序"))toast("当前顺序符合依赖关系");
      close();if(focused)focusBoard(focused);
      break;
    case "undo-flow":
      if(canUndoFlow()){
        const flow=current().flow,{previous}=lastFlowEdit;
        Object.assign(flow,{order:previous.order,links:previous.links,rev:flow.rev+1});
        lastFlowEdit=null;close();refreshBehind();save();toast("已撤销");
      }
      break;
    case "new": setEditor();break;
    case "open-card": openCard(id);break;
    case "clear-search": $("search").value="";renderList();break;
    case "filter": filter=node.dataset.filter;renderList();break;
    case "close":
      if(modal?.data.returnToLibrary||["outline","preview"].includes(modal?.parent?.type))back();
      else close();
      break;
    case "back": back();break;
    case "multi":{
      const enable=mode!=="multi";
      clearSelection();
      if(enable)mode="multi";
      selectionUI();
      break;
    }
    case "clear-selection": clearSelection();selectionUI();break;
    case "card-actions":
      if(card(id))show("cardActions",{id},modal);
      break;
    case "connect-from":
      if(mode==="link"&&connection){
        if(connection.from===id||connection.to===id){clearSelection();selectionUI();}
        else chooseConnection(id);
      }else beginLink(id);
      break;
    case "incoming-links": showIncomingLinks(id);break;
    case "edge-details": show("edge",{from:node.dataset.from,to:node.dataset.to},modal);break;
    case "relations": if(card(id))show("relations",{id},modal);break;
    case "add-link": beginLink(id);break;
    case "replace-link": {
      const {from,to,incoming}=node.dataset;
      beginLink(incoming?to:from,{from,to},Boolean(incoming));break;
    }
    case "remove-link":
      if(changeFlow(flow=>F.disconnect(flow,node.dataset.from,node.dataset.to),"已移除连线")){
        if(modal?.type==="edge")back();
        else renderModal(false,true);
      }
      break;
    case "move-up": shiftCard(id,-1);break;
    case "move-down": shiftCard(id,1);break;
    case "quick-text":
      close();openQuickText();break;
    case "close-text": $("quick-text").hidden=true;break;
    case "clear-quick":
      if(quickBoard){quickVersion++;quickEdits.set(quickBoard,(quickEdits.get(quickBoard)||0)+1);$("quick-body").value="";
        uiStorage.writeUI("quick:"+quickBoard,undefined).catch(()=>toast("草稿状态未保存。"));}
      $("quick-body").focus();break;
    case "agent-card": selectCard(id);openSelection();break;
    case "agent-selection": openSelection();break;
    case "selection-list": openAgentRequests();break;
    case "selection-resume": resumeSelection(id);break;
    case "selection-copy":{
      const active=modal, field=$("selection-copy");
      copySelection(field.value,field).then(copied=>markCopied(active,copied));
      break;
    }
    case "selection-apply": applySelection();break;
    case "selection-cancel": cancelSelectionRequest();break;
    case "selection-local-cancel": cancelLocalSelection();break;
    case "selection-done": close();screen("board");break;
    case "later": toggleLater(id);break;
    case "type-import": show("typeImport",{},modal);break;
    case "element-schema": jsonDownload(window.SagerSchemas.element,"sagernote.element.schema.json");break;
    case "element-export":{
      const item=card(id);
      if(item?.kind==="custom")jsonDownload({format:"sagernote.element",version:1,type:current().types[item.type],
        card:{title:item.title,values:item.values},target:{id:item.id,rev:item.rev}},"sagernote.element.json");
      break;
    }
    case "element-adopt":
      try{
        const scope=current(), prepared=C.prepareElement(scope,modal.data.raw);
        C.installType(scope,prepared.spec);
        placed(M.saveCustom(scope,prepared.key,prepared.title,prepared.values,prepared.prior));
        toast(prepared.prior?"已更新卡片":"已添加到画板");
      }catch(error){$("form-error").textContent=error.message;}
      break;
    case "use-type": show("custom",{key:id},modal);break;
    case "edit-custom": if(card(id))show("custom",{key:card(id).type,id},modal);break;
    case "custom-restore-old-draft":
      if(modal?.type==="custom"&&modal.data.staleDraft){
        const stale=modal.data.staleDraft;
        show("custom",{key:modal.data.key,restoreDraft:stale,restoredFromKey:customDraftKey(modal.data,stale.base_rev)});
      }
      break;
    case "custom-toggle": toggleField(id,node.dataset.field);break;
    case "edit-note": if(view!=="editor"&&card(id)&&isNote(card(id)))setEditor(card(id));break;
    case "note-mode": noteMode(node.dataset.noteMode,true);break;
    case "format-note": formatNote(node.dataset.format);break;
    case "locate-card": close();screen("board");focusBoard(id);break;
    case "export-board": downloadBoard();break;
    case "leave-editor":
      if(dirty())show("unsaved",{action:"leave"});
      else finishEditor();
      break;
    case "leave-now":
      if(edit)uiStorage.writeUI(editorDraftKey(edit),undefined).catch(()=>toast("草稿状态未保存。"));
      if(modal.data.action==="book")doSwitch(modal.data.book,modal.data.options);
      else if(modal.data.action==="archive")archiveLibraryItem(modal.data.id);
      else if(modal.data.action==="navigate")finishEditor(null,modal.data.next);
      else finishEditor();
      break;
    case "save-note": saveEditor();break;
    case "old-draft": show("oldDraft");break;
    case "copy-old-draft":{
      const active=modal, field=$("old-draft-copy");
      copySelection(field.value,field).then(copied=>markCopied(active,copied));break;
    }
    case "confirm-delete": show("delete",{id});break;
    case "delete-now": {
      if(L.entry(model,model.current).primary===id)break;
      const from=edit?.from||"board";
      M.removeCard(current(),id);cleanupAssets();edit=null;close();save();screen(from);toast("已删除，可在「操作记录」恢复");break;
    }
    case "download-note": downloadNote();break;
    case "download-asset":{
      const scope=model.boards[node.dataset.board||model.current];
      if(scope&&L.visible(model,node.dataset.board||model.current))downloadAsset(M.getCard(scope,id),scope);
      break;
    }
    case "import": show("import",{kind:"file",toEditor:false},modal);break;
    case "import-kind": modal.data.kind=node.dataset.kind;renderModal();break;
    case "attach": show("attach");break;
    case "attach-import": show("import",{kind:"file",toEditor:true},modal);break;
    case "library-sources": show("librarySources",{},modal);break;
    case "use-library-reference":{
      const resource=L.entry(model,id), source=L.visible(model,id)&&model.boards[id];
      const item=source&&M.getCard(source,resource.primary);
      if(item&&!edit.refs.some(ref=>ref.board_id===id&&(ref.target_id||ref.id)===item.id))edit.refs.push(sourceRef(item,id));
      close();renderReferences();saveEditorDraft();break;
    }
    case "use-reference":
      if(card(id))edit.refs.push(sourceRef(card(id)));
      close();renderReferences();saveEditorDraft();break;
    case "remove-ref": edit.refs=edit.refs.filter(ref=>ref.id!==id||(ref.board_id||"")!==node.dataset.board);renderReferences();saveEditorDraft();break;
    case "preview-source":{
      const boardId=node.dataset.board||model.current;
      if(L.visible(model,boardId)&&model.boards[boardId]&&M.getCard(model.boards[boardId],id))showOutlineReader({id,boardId,anchor:node.dataset.anchor||""},node);
      break;
    }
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
      agent.output=M.projection(current().flow.order.slice(0,8).map(id=>id+"  "+card(id).title))||"暂无卡片。";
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

const quickActions=new Set(["board","notes","agent-selection","connect-from","incoming-links"]);
let touchAction=null;
let touchCommit=0;
document.addEventListener("pointerdown",event=>{
  touchCommit=0;
  if(event.pointerType==="touch"&&!event.isPrimary&&board.contains(event.target)){touchAction=null;return;}
  const button=event.target.closest("button[data-act],button.card");
  if(event.pointerType==="touch"&&event.isPrimary&&button&&!button.disabled&&
      (quickActions.has(button.dataset.act)||button.classList.contains("card"))){
    touchAction={button,id:event.pointerId,x:event.clientX,y:event.clientY};
  }
});
document.addEventListener("pointercancel",event=>{if(touchAction?.id===event.pointerId)touchAction=null;});
document.addEventListener("pointerup",event=>{
  if(touchAction?.id!==event.pointerId)return;
  const start=touchAction;touchAction=null;
  if(!start.button.isConnected||start.button.disabled||Math.hypot(start.x-event.clientX,start.y-event.clientY)>=9)return;
  if(board.contains(start.button)&&gestures.ignoreClick())return;
  touchCommit=performance.now();
  if(start.button.classList.contains("card"))activateCard(start.button.dataset.id);
  else act(start.button.dataset.act,start.button);
});
document.addEventListener("click",event=>{
  if(event.detail&&((touchCommit&&performance.now()-touchCommit<450)||(board.contains(event.target)&&gestures.ignoreClick()))){
    // Consume duplicate touch clicks and prevent links from opening at the end of a swipe.
    touchCommit=0;
    event.preventDefault();
    event.stopImmediatePropagation();
  }
},true);
document.addEventListener("click", event=>{
  const button=event.target.closest("[data-act]");
  if(button){
    if(event.detail&&board.contains(button)&&gestures.ignoreClick())return;
    act(button.dataset.act,button);
    return;
  }
  const item=event.target.closest(".card");
  if(item&&(!event.detail||!gestures.ignoreClick()))activateCard(item.dataset.id);
});
document.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&sheet.open&&sheet.classList.contains("side-inspector")){event.preventDefault();back();return;}
  if(event.key==="Escape"&&view==="board"&&!sheet.open&&mode!=="idle"){clearSelection();selectionUI();}
});

$("quick-text").addEventListener("submit",event=>{event.preventDefault();addText($("quick-body").value,true);});
$("quick-body").addEventListener("input",()=>{
  quickVersion++;
  if(quickBoard){
    quickEdits.set(quickBoard,(quickEdits.get(quickBoard)||0)+1);
    uiStorage.writeUI("quick:"+quickBoard,$("quick-body").value).catch(()=>toast("草稿暂未保存。"));
  }
});
$("editor-screen").addEventListener("input",event=>{
  if(event.target.id==="edit-title"||event.target.id==="edit-body"){
    saveEditorDraft();refreshNotePreview();
  }
});
$("edit-body").addEventListener("keydown",event=>{
  if(event.key==="Tab"){
    event.preventDefault();changeIndent(event.currentTarget,event.shiftKey);return;
  }
  if(event.key==="Enter"&&continueMarkdownLine(event,event.currentTarget))return;
  if(!(event.ctrlKey||event.metaKey)||event.altKey)return;
  const format={b:"bold",i:"italic",k:"link"}[event.key.toLowerCase()];
  if(!format)return;
  event.preventDefault();formatNote(format);
});
document.addEventListener("paste",event=>{
  if(view!=="board"||sheet.open||event.target.closest("input,textarea,[contenteditable]"))return;
  const value=event.clipboardData?.getData("text/plain");
  if(value?.trim()){event.preventDefault();addText(value);}
});

$("search").addEventListener("input",renderList);
$("library-search").addEventListener("input",event=>{libraryQuery=event.target.value;renderLibraryItems();});
sheet.addEventListener("change",event=>{
  if(event.target.form?.id==="custom-form")scheduleCustomDraft();
  if(event.target.id==="workflow-focus"&&modal?.type==="outline"){
    modal.data.flowFocus=event.target.value;renderModal(false,true);$("workflow-focus")?.focus({preventScroll:true});
  }
  if(event.target.name==="targets"&&event.target.form?.id==="selection-prompt"){
    const count=event.target.form.querySelectorAll('input[name="targets"]:checked').length;
    event.target.closest("details").querySelector("summary").textContent="可修改 "+count+" 张";
  }
  if(["bridge-permission","bridge-scope","bridge-arrange","bridge-assets","bridge-manage"].includes(event.target.id)){
    configureBridge({permission:$("bridge-permission").value,scope:$("bridge-scope").value,arrange:$("bridge-arrange").checked,
      assets:$("bridge-assets").checked,manage:$("bridge-manage")?.checked});
  }
});
sheet.addEventListener("cancel",event=>{event.preventDefault();back();});
const mediaUnavailable="无法播放。请下载原文件。";
const isPlayer=node=>node.matches?.(".audio-view,.video-view");
sheet.addEventListener("stalled",event=>{
  if(isPlayer(event.target)&&!event.target.readyState)event.target.nextElementSibling.textContent=mediaUnavailable;
},true);
sheet.addEventListener("loadedmetadata",event=>{
  if(isPlayer(event.target)){
    event.target.nextElementSibling.textContent="";
    const parts=(event.target.dataset.anchor||"").split(":");
    if(parts.length>1&&parts.every(part=>/^\d+$/.test(part))){
      const seconds=parts.reduce((sum,part)=>sum*60+Number(part),0);
      if(seconds<event.target.duration)event.target.currentTime=seconds;
    }
  }
},true);
sheet.addEventListener("error",event=>{
  if(isPlayer(event.target)){event.target.nextElementSibling.textContent=mediaUnavailable;return;}
  if(!event.target.matches?.(".media-view"))return;
  const message=document.createElement("p");
  message.className="message";
  message.setAttribute("role","status");
  message.textContent="无法预览。请下载原文件。";
  event.target.replaceWith(message);
},true);
sheet.addEventListener("input",event=>{
  if(event.target.form?.id==="custom-form")scheduleCustomDraft();
  if(event.target.form?.id==="selection-import"&&modal?.data.id){
    const item=agentRequests[modal.data.id];
    if(item){modal.data.draft=event.target.value;rememberAgentRequest({...item,draft:event.target.value}).catch(()=>toast("修改内容暂未保存。"));}
  }
  if(event.target.id==="outline-search"&&modal?.type==="outline"){
    modal.data.query=event.target.value;
    $("outline-items").innerHTML=outlineItems(modal.data);
  }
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
    reader.onerror=()=>reject(new Error("无法读取文件，请重新选择。"));
    reader.onabort=()=>reject(new Error("读取已取消。"));
    reader.readAsDataURL(file);
  });
}

async function importJSON(values) {
  const max=24*1024, file=values.get("manifest");
  if(file?.size>max)throw new Error("JSON 文件最多 24 KiB。");
  const input=file?.size?await file.text():String(values.get("definition")||"");
  if(encoder.encode(input).length>max)throw new Error("JSON 内容最多 24 KiB。");
  try{return JSON.parse(input);}catch{throw new Error("JSON 格式无效。");}
}

sheet.addEventListener("submit",async event=>{
  event.preventDefault();
  const form=event.target;
  const values=new FormData(form);
  if(form.id==="library-form"||form.id==="library-restore-form"){
    await submitLibrary(form,values);
  }else if(form.id==="selection-prompt"||form.id==="selection-import"){
    await submitSelection(form,values);
  }else if(form.id==="type-form"||form.id==="insight-form"){
    const active=modal, scope=current();
    try{
      const raw=await importJSON(values);
      if(modal!==active||current()!==scope)return;
      if(form.id==="insight-form"){
        show("outlineReview",{analysis:I.validate(scope,model.current,raw)},active);
        return;
      }
      if(raw?.format==="sagernote.element"){
        show("elementReview",{raw,prepared:C.prepareElement(scope,raw)},active);
        return;
      }
      const spec=C.installType(scope,raw);
      save();show("cardTypes");toast("已导入「"+spec.label+"」");
    }catch(error){if(modal===active)$("form-error").textContent=error.message;}
  }else if(form.id==="custom-form"){
    const active=modal, submit=form.querySelector('[type="submit"]');
    submit.disabled=true;form.inert=true;
    try{
      await persistCustomDraftNow(active);
      if(modal!==active)return;
      const {key,id,boardId,baseRev}=active.data, scope=model.boards[boardId];
      if(!scope||!L.visible(model,boardId))throw new Error("画板已不可用，请先保存草稿再重试。");
      const type=scope.types[key];if(!type)throw new Error("卡片类型已更新，请重新打开编辑器。");
      const fields=Object.fromEntries(type.fields.flatMap(field=>{
        if(field.type==="flag")return [[field.key,values.has(field.key)]];
        const value=values.get(field.key);
        if(!value)return [];
        if(field.type==="number")return [[field.key,Number(value)]];
        if(field.type==="list"){
          const items=value.split(/\r?\n/u).map(item=>item.trim()).filter(Boolean);
          return items.length?[[field.key,items]]:[];
        }
        if(field.type==="media"){
          const item=M.getCard(scope,value);
          if(!item)throw new Error("附件已删除。");
          return [[field.key,{id:item.id,rev:item.rev}]];
        }
        return [[field.key,value]];
      }));
      const existing=id?M.getCard(scope,id):null;
      if(id&&!existing)throw new Error("卡片已删除。");
      if(existing&&existing.rev!==baseRev)throw new Error("卡片已在其他位置更新。草稿已保留，请重新打开并核对新版本。");
      const previous=scope,next=structuredClone(scope);
      const item=M.saveCustom(next,key,String(values.get("card_title")||""),fields,existing?M.getCard(next,id):null,String(values.get("card_body")||""));
      model.boards[boardId]=next;
      if(!await save()){
        model.boards[boardId]=previous;
        throw new Error("保存失败，卡片和草稿仍保留在本机；检查存储空间后重试。");
      }
      if(modal!==active)return;
      await clearCustomDraft(active);
      clearSelection();close();screen("board");focusBoard(item.id);
      toast(id?"卡片已保存。":"卡片已添加。");
    }catch(error){if(modal===active){const status=$("form-error");if(status)status.textContent=error.message;}}
    finally{if(modal===active){submit.disabled=false;form.inert=false;}}
  }else if(form.id==="import-form"){
    const scope=current();
    const active=modal;
    const attachmentEditor=active.data.toEditor?edit:null;
    const submit=form.querySelector('[type="submit"]');
    submit.disabled=true;
    try {
      const asset=M.capture(values,form.dataset.kind);
      if(asset.blob&&!storage.supportsSidecar){
        // A plain data URL persists across WebKit file origins that reject storing File objects.
        asset.dataUrl=await fileAsDataURL(asset.blob);
        delete asset.blob;
      }
      if(modal!==active||current()!==scope||(attachmentEditor&&edit!==attachmentEditor))return;
      if(attachmentEditor){
        const id="draft_"+Array.from(crypto.getRandomValues(new Uint32Array(3)),n=>n.toString(16).padStart(8,"0")).join("");
        attachmentEditor.pending.push({id,asset});
        attachmentEditor.refs.push({id,rev:1,title:asset.title});
        close();renderReferences();saveEditorDraft();toast("附件将在保存笔记时添加。");
        return;
      }
      const item=M.append(scope,asset,"导入文件");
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
    agent.output=agent.hits.length?"找到 "+agent.hits.length+" 条 · "+encoder.encode(summary).length+" 字节":"未找到卡片。";
    renderModal(false,true);
  }else if(form.id==="agent-write")writeAgent();
});

function fitKeyboard() {
  const viewport=window.visualViewport;
  if(!viewport)return;
  document.documentElement.style.setProperty("--viewport-center",Math.round(viewport.offsetTop+viewport.height/2)+"px");
  if(viewport.scale!==1)return;
  document.documentElement.style.setProperty("--app-height",Math.round(viewport.height)+"px");
  document.documentElement.style.setProperty("--keyboard-inset",Math.max(0,Math.round(innerHeight-viewport.height-viewport.offsetTop))+"px");
}
window.visualViewport?.addEventListener("resize",fitKeyboard);
window.visualViewport?.addEventListener("scroll",fitKeyboard);
fitKeyboard();

document.querySelectorAll("[data-brand]").forEach(el=>{el.innerHTML=brand;});
document.querySelectorAll("[data-icon]").forEach(el=>{el.innerHTML=svg(el.dataset.icon);});

function desktopAction(action){
  switch(action){
    case "new":document.querySelector(".side-create")?.click();break;
    case "search":document.querySelector(".global-search")?.click();break;
    case "board":document.querySelector('.side-nav [data-nav="board"]')?.click();break;
    case "library":document.querySelector('.side-nav [data-nav="library"]')?.click();break;
    case "save":
      if(view==="editor")document.querySelector('[data-act="save-note"]')?.click();
      else toast("更改会自动保存在本机。");
      break;
    case "backup":show("libraryBackup",{},modal);break;
    case "settings":show("settings",{},modal);break;
    case "connect-agent":
      show("settings",{},modal);
      queueMicrotask(()=>sheet.querySelector('[data-act="bridge-config"]')?.click());
      break;
  }
}

window.addEventListener("sagernote:desktop-action",event=>desktopAction(event.detail));
window.addEventListener("keydown",event=>{
  const shell=document.body.dataset.appShell;
  const primary=shell==="macos"?event.metaKey:event.ctrlKey;
  if(!["windows","macos"].includes(shell)||!primary||event.altKey||event.shiftKey)return;
  if(event.key.toLowerCase()==="k"){
    event.preventDefault();desktopAction("search");
  }
});

(async()=>{
  try {
    const value=await storage.load();
    model=M.restore(value);persisted=true;status(bridgeToken?"已保存到本机画板":"已保存在此浏览器");
    if(!value&&L.visible(model,"P"))model.current="P";
    await restoreAgentRequests();
    applyTheme(await uiStorage.readUI("appearance"));
    if(!value||storage.recovered?.()||storage.migrated?.()||storage.mediaMigrationPending?.()){
      if(value)toast("已打开最近可读取的恢复点。");
      save();
    }
  }catch(error){status("本地资料库未开启");toast(error.code==="SAGER_VERSION"?error.message:"无法打开本地资料库。可在备份与恢复中查看备份。");}
  $("startup").hidden=true;
  $("app").hidden=false;
  screen("board");
  openPrimary();
  if(bridgeToken)window.setInterval(()=>{updateFromBridge();pollSelection();},1600);
})();

let checkingBridge=false;
function canRefresh() {
  return persisted&&!storage.busy()&&(!sheet.open||modal?.type==="selectionSent")&&view!=="editor"&&$("quick-text").hidden&&!gestures.busy();
}
async function updateFromBridge() {
  if(checkingBridge||!canRefresh())return;
  checkingBridge=true;
  const ticket=saveTicket;
  try{
    const latest=await storage.check();
    if(!latest||!canRefresh()||ticket!==saveTicket)return;
    const prior=new Map(current().cards.map(item=>[item.id,item.rev]));
    const flowVersion=current().flow.rev;
    const priorId=model.current;
    if(L.visible(latest.state,priorId))latest.state.current=priorId;
    model=M.restore(latest.state);
    storage.adopt(latest);
    if(priorId!==model.current){clearSelection();boardSeen=false;expandedText=false;focused=null;screen("board");}
    for(const id of selected)if(!card(id))selected.delete(id);
    refreshBehind();
    const incoming=current().cards.findLast(item=>prior.get(item.id)!==item.rev);
    if(incoming||current().flow.rev!==flowVersion){
      const button=$("recent-agent");
      button.dataset.id=incoming?.id||"";button.hidden=false;
      toast("画板已更新");
    }
  }catch{}finally{checkingBridge=false;}
}
