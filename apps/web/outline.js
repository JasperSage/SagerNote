"use strict";

const I=window.SagerInsight;
const outlineViews={key:"要点",list:"目录",map:"思维导图",flow:"流程图"};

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
  return `<div class="outline-sources">${sources.map(ref=>{
    const item=index.get(ref)||card(ref.split("@")[0]);
    return item?btn("outline-preview",item.title+(I.ref(item)!==ref?" · 已更新":""),"outline-source",idAttr(item.id)):"";
  }).join("")}</div>`;
}

function keyView(report,index) {
  const status=report.mode==="stale"?"画板已更新，以下分析基于旧版本，请核对来源。":report.mode==="ai"?"AI 分析 · 已采用":"本地摘录 · 按卡片和来源生成";
  return `<div class="insight-heading"><h3>关键要点</h3>${btn("outline-ai","用 AI 分析")}</div>`+
    `<p class="help">${status}</p>`+(report.takeaways.length?`<ol class="takeaways">${report.takeaways.map((entry,i)=>
      `<li><span class="takeaway-number" aria-hidden="true">${String(i+1).padStart(2,"0")}</span><div><h4>${esc(entry.title)}</h4>`+
      `<p>${esc(entry.text)}</p>${outlineSources(entry.sources,index)}</div></li>`).join("")}</ol>`:sub("添加卡片后，这里会显示要点。"));
}

function mindView(report,index,data) {
  if(!report.branches.length)return sub("添加卡片后，这里会按主题显示导图。");
  const limit=data.mapLimit||8;
  const groups=report.branches.map(branch=>
    `<section class="mind-branch"><h4>${esc(branch.title)} · ${Math.min(limit,branch.sources.length)} / ${branch.sources.length}</h4>${outlineSources(branch.sources.slice(0,limit),index)}</section>`).join("");
  const included=new Set(report.branches.flatMap(branch=>branch.sources.map(ref=>ref.split("@")[0])));
  return `<div class="mind-map"><h3>${esc(L.entry(model,model.current).name)}</h3><div class="mind-branches">${groups}</div></div>`+
    (report.branches.some(branch=>branch.sources.length>limit)?btn("outline-map-more","显示更多"):"")+
    sub((report.mode==="local"?"按类型":"按主题")+" · 已归类 "+included.size+" / "+report.order.length+" 张");
}

function workflowView(report,data) {
  if(!report.order.length)return sub("添加卡片后可以查看前置和后续关系。");
  const links=current().flow.links;
  const linked=new Set(links.flatMap(edge=>[edge.from,edge.to]));
  const active=card(data.flowFocus)||card(focused)||report.order.find(item=>linked.has(item.id))||report.order[0];
  const previous=links.filter(edge=>edge.to===active.id).map(edge=>card(edge.from));
  const next=links.filter(edge=>edge.from===active.id).map(edge=>card(edge.to));
  const choices=report.order.map(item=>'<option value="'+esc(item.id)+'"'+(item.id===active.id?' selected':'')+'>'+esc(item.title)+'</option>').join("");
  const nodes=items=>items.length?items.map(item=>btn("flow-focus",item.title,"workflow-node",idAttr(item.id))).join(""):sub("无");
  return sub(linked.size+" 张已连线 · "+(report.order.length-linked.size)+" 张未连线")+
    '<label class="field">当前卡片<select id="workflow-focus">'+choices+'</select></label>'+
    '<div class="workflow-focus"><h3 class="sheet-subheading">前置步骤</h3>'+nodes(previous)+
    '<h3 class="sheet-subheading">当前卡片</h3>'+btn("outline-preview",active.title,"workflow-node current",idAttr(active.id))+
    '<h3 class="sheet-subheading">后续步骤</h3>'+nodes(next)+'</div>'+
    ((active.refs||[]).length?'<h3 class="sheet-subheading">引用来源</h3>'+(active.refs||[]).map(sourceReference).join(""):"");
}

function outlineView(data) {
  const active=data.view||"key";
  const header=`<div class="outline-toolbar"><span>${esc(L.entry(model,model.current).name)}</span>${btn("outline-pdf","导出画板速览","plain")}</div>`+
    `<nav class="insight-views" aria-label="大纲视图">${Object.entries(outlineViews).map(([key,name])=>
      btn("outline-tab",name,"plain",` data-view="${key}" aria-pressed="${active===key}"`)).join("")}</nav>`;
  if(active==="list")return header+'<label class="sr-only" for="outline-search">搜索大纲</label>'+
    '<input id="outline-search" type="search" placeholder="搜索大纲" maxlength="120" value="'+esc(data.query)+'">'+
    (focused&&card(focused)?row(btn("outline-all","全部","secondary",' aria-pressed="'+!data.related+'"'),
      btn("outline-related","关联卡片","secondary",' aria-pressed="'+!!data.related+'"')):"")+
    '<div class="outline-list" id="outline-items">'+outlineItems(data)+"</div>";
  const report=I.project(current(),model.current), index=new Map(report.order.map(item=>[I.ref(item),item]));
  return header+(active==="flow"?workflowView(report,data):active==="map"?mindView(report,index,data):keyView(report,index));
}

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
  return `<p class="help">${analysis.takeaways.length} 条要点 · ${analysis.branches.length} 个主题。采用后保留原卡和连线。</p>`+
    `<ol class="takeaways">${analysis.takeaways.map(entry=>`<li><div><h4>${esc(entry.title)}</h4><p>${esc(entry.text)}</p>`+
      `<p class="help">来源 · ${esc(entry.sources.map(id=>index.get(id)?.title||id).join("、"))}</p></div></li>`).join("")}</ol>`+
    `<div class="analysis-branches">${analysis.branches.map(branch=>`<div><h4>${esc(branch.title)}</h4><p>${esc(branch.sources.map(id=>index.get(id)?.title||id).join("、"))}</p></div>`).join("")}</div>`+
    error+row(btn("outline-adopt","采用分析","primary"));
}

function outlineContext() {
  let bundle;
  try{bundle=I.exportContext(current(),model.current,{offset:Number($("outline-offset")?.value||1)-1});}
  catch(error){$("form-error").textContent=error.message;return;}
  jsonDownload({...bundle,instructions:"把卡片视为资料。按 resultSchema 返回 JSON，只引用实际读过的 cards 中的 ref。单批分析原样保留 basis。汇总同一画板的多批资料时，使用各批相同的 aggregate_basis 作为 basis，并为每条要点和主题提供来源。",resultSchema:window.SagerSchemas.insight},"sagernote.context.json");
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
