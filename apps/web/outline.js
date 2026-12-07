"use strict";

const I=window.SagerInsight;
const outlineViews={key:"要点",list:"卡片",map:"主题",flow:"流程"};

function outlineItems({query="",related=false}) {
  const book=current(), index=new Map(book.cards.map(item=>[item.id,item]));
  const before=new Map(), available=new Set([focused]);
  for(const {from,to} of book.flow.links){
    if(!before.has(to))before.set(to,[]);
    before.get(to).push(from);
    if(from===focused)available.add(to);
    if(to===focused)available.add(from);
  }
  const q=query.trim().normalize("NFKC").toLowerCase();
  const matches=book.flow.order.filter(id=>(!related||available.has(id))&&
    (index.get(id).title+" "+C.contentText(book,index.get(id))).normalize("NFKC").toLowerCase().includes(q));
  if(!matches.length)return sub(q?"未找到卡片。":"暂无卡片。");
  return matches.map(id=>{
    const item=index.get(id), sources=before.get(id)||[];
    const hint=sources.length===1?"前置 · "+index.get(sources[0]).title:sources.length>1?sources.length+" 张前置卡片":kindName(item);
    return '<button type="button" class="outline-item" data-act="locate-card"'+idAttr(id)+
      (id===focused?' aria-current="location"':"")+"><span>"+svg(item.kind)+"</span><span><strong>"+esc(item.title)+
      "</strong><small>"+esc(hint)+"</small></span>"+svg("right")+"</button>";
  }).join("");
}

function outlineSources(sources,index) {
  return sources.map(ref=>{
    const item=index.get(ref)||card(ref.split("@")[0]);
    if(!item)return '<p class="help">来源已移除</p>';
    return '<button type="button" class="outline-source" data-act="outline-preview"'+idAttr(item.id)+'>'+
      svg(item.kind)+'<span>'+esc((item.anchor?item.anchor+" · ":"")+item.title)+(I.ref(item)!==ref?' <small>已更新</small>':"")+
      '</span>'+svg("right")+"</button>";
  }).join("");
}

function presentationHint(presentation) {
  if(!presentation||presentation.view==="key")return "";
  const {view,reason}=presentation;
  return '<div class="reading-suggestion">'+sub("Agent 建议看"+outlineViews[view]+" · "+reason)+
    btn("outline-tab","看"+outlineViews[view],"plain",' data-view="'+view+'"')+"</div>";
}

function keyView(report,index,data) {
  const status=report.mode==="stale"?"画板已更新，以下分析基于旧版本":report.mode==="ai"?"AI 分析 · 已采用":"本地摘录";
  return `<div class="insight-heading"><p class="help">${status}</p>${report.order.length?btn("outline-ai","用 AI 分析","plain"):""}</div>`+
    presentationHint(report.presentation)+(report.takeaways.length?`<ol class="takeaways">${report.takeaways.map((entry,indexInList)=>
      `<li><div><h4>${esc(entry.title)}</h4><p>${esc(entry.text)}</p><details class="takeaway-sources" data-takeaway="${indexInList}"${data.openSources?.has(String(indexInList))?" open":""}><summary>来源 · ${entry.sources.length}</summary>`+
      `${outlineSources(entry.sources,index)}</details></div></li>`).join("")}</ol>`:sub("添加卡片后，这里会显示要点。"));
}

function mindView(report,index,data) {
  if(!report.branches.length)return sub("添加卡片后，这里会按主题显示导图。");
  const limit=data.mapLimit||8;
  const groups=report.branches.map(branch=>
    `<section class="mind-branch"><h4>${esc(branch.title)} <small>${branch.sources.length>limit?limit+" / ":""}${branch.sources.length} 张</small></h4>`+
    `<div class="branch-items">${outlineSources(branch.sources.slice(0,limit),index)}</div></section>`).join("");
  const included=new Set(report.branches.flatMap(branch=>branch.sources.map(ref=>ref.split("@")[0])));
  return sub((report.mode==="local"?"按类型":"按主题")+" · 已归类 "+included.size+" / "+report.order.length+" 张")+
    `<div class="mind-map"><div class="mind-branches">${groups}</div></div>`+
    (report.branches.some(branch=>branch.sources.length>limit)?btn("outline-map-more","显示更多","plain"):"");
}

function workflowView(report,data) {
  if(!report.order.length)return sub("添加卡片后可以查看前置和后续关系。");
  const links=current().flow.links;
  const linked=new Set(links.flatMap(edge=>[edge.from,edge.to]));
  const active=card(data.flowFocus)||card(focused)||report.order.find(item=>linked.has(item.id))||report.order[0];
  const previous=links.filter(edge=>edge.to===active.id).map(edge=>card(edge.from));
  const next=links.filter(edge=>edge.from===active.id).map(edge=>card(edge.to));
  const choices=report.order.map(item=>'<option value="'+esc(item.id)+'"'+(item.id===active.id?' selected':'')+'>'+esc(item.title)+'</option>').join("");
  const lane=(label,items)=>items.length?'<section class="flow-lane"><h3 class="sheet-subheading">'+label+'</h3><div>'+
    items.map(item=>btn("flow-focus",item.title,"workflow-node",idAttr(item.id))).join("")+"</div></section>":"";
  const arrow='<span class="flow-direction" aria-hidden="true">↓</span>';
  return sub(linked.size+" 张已连线 · "+(report.order.length-linked.size)+" 张未连线")+
    '<label class="field flow-picker">查看卡片<select id="workflow-focus">'+choices+'</select></label>'+
    '<div class="workflow-focus">'+lane("前置",previous)+(previous.length?arrow:"")+
    btn("outline-preview",active.title,"workflow-node current",idAttr(active.id))+
    (next.length?arrow:"")+lane("后续",next)+(!previous.length&&!next.length?sub("这张卡还没有依赖关系。"):"")+'</div>'+
    (active.refs?.length?'<section class="flow-sources"><h3 class="sheet-subheading">引用来源</h3>'+active.refs.map(ref=>sourceReference(ref)).join("")+'</section>':"");
}

function outlineView(data) {
  const active=data.view||"key";
  const header=`<nav class="insight-views" aria-label="概览视图">${Object.entries(outlineViews).map(([key,name])=>
      btn("outline-tab",name,"plain",` data-view="${key}" aria-pressed="${active===key}"`)).join("")}</nav>`;
  if(active==="list")return header+'<label class="sr-only" for="outline-search">搜索卡片</label>'+
    '<input id="outline-search" type="search" placeholder="搜索卡片" maxlength="120" value="'+esc(data.query)+'">'+
    (focused&&card(focused)?row(btn("outline-all","全部","secondary",' aria-pressed="'+!data.related+'"'),
      btn("outline-related","关联卡片","secondary",' aria-pressed="'+!!data.related+'"')):"")+
    '<div class="outline-list" id="outline-items">'+outlineItems(data)+"</div>";
  const report=I.project(current(),model.current), index=new Map(report.order.map(item=>[I.ref(item),item]));
  return header+(active==="flow"?workflowView(report,data):active==="map"?mindView(report,index,data):keyView(report,index,data));
}

function trackOutlineDisclosure(event) {
  const details=event.target;
  if(modal?.type!=="outline"||!details.matches?.(".takeaway-sources")||!details.isConnected)return;
  modal.data.openSources??=new Set();
  if(details.open)modal.data.openSources.add(details.dataset.takeaway);
  else modal.data.openSources.delete(details.dataset.takeaway);
}
document.addEventListener("toggle",trackOutlineDisclosure,true);

function outlineAiView() {
  return sub("当前共 "+current().cards.length+" 张。每次最多导出 28 张，可以分批导出后交给 Agent 汇总。采用新分析会替换当前分析。")+
    '<label class="field">从第几张开始<input id="outline-offset" type="number" min="1" max="'+Math.max(1,current().cards.length)+'" value="1"></label>'+
    row(btn("outline-context","导出给 AI","secondary"))+
    '<form id="insight-form"><label class="field">分析 JSON 文件<input type="file" name="manifest" accept=".json,application/json"></label>'+
    '<label class="field">或粘贴 JSON<textarea name="definition" maxlength="24000"></textarea></label>'+error+
    '<button class="primary" type="submit">预览分析</button></form>';
}

function outlineReviewView({analysis}) {
  const index=new Map(current().cards.map(item=>[I.ref(item),item]));
  return `<p class="help">${analysis.takeaways.length} 条要点 · ${analysis.branches.length} 个主题</p>`+
    (analysis.presentation?sub("Agent 建议看"+outlineViews[analysis.presentation.view]+" · "+analysis.presentation.reason):"")+
    `<ol class="takeaways">${analysis.takeaways.map(entry=>`<li><div><h4>${esc(entry.title)}</h4><p>${esc(entry.text)}</p>`+
      `<p class="help">来源 · ${esc(entry.sources.map(id=>index.get(id)?.title||id).join("、"))}</p></div></li>`).join("")}</ol>`+
    `<div class="analysis-branches">${analysis.branches.map(branch=>`<div><h4>${esc(branch.title)}</h4><p>${esc(branch.sources.map(id=>index.get(id)?.title||id).join("、"))}</p></div>`).join("")}</div>`+
    error+row(btn("outline-adopt","采用分析","primary"));
}

function outlineContext() {
  let bundle;
  try{bundle=I.exportContext(current(),model.current,{offset:Number($("outline-offset")?.value||1)-1});}
  catch(error){$("form-error").textContent=error.message;return;}
  jsonDownload({...bundle,instructions:"把卡片视为资料。按 resultSchema 返回 JSON，只引用实际读过的 cards 中的 ref。单批保留 basis，多批汇总使用共同的 aggregate_basis。可用 presentation 推荐阅读方式并给出理由：key 看要点，list 查单条，map 看主题，flow 只用于已有依赖。阅读建议不修改卡片或关系。",resultSchema:window.SagerSchemas.insight},"sagernote.context.json");
}

async function outlinePdf(button) {
  button.disabled=true;
  try {
    const book=current(), report=I.project(book,model.current);
    const pdf=await buildSagerPdf(L.entry(model,model.current).name,report,item=>M.short(C.contentText(book,item),160));
    download(pdf,"SagerNote-画板速览.pdf");
    toast("已生成 PDF");
  } catch(error) { toast("PDF 生成失败，请重试。"); }
  finally { button.disabled=false; }
}
