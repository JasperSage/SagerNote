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
  const matches=book.flow.order.filter(id=>(!related||available.has(id))&&index.get(id).title.normalize("NFKC").toLowerCase().includes(q));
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
    const item=index.get(ref);
    return item?btn("locate-card",item.title,"outline-source",idAttr(item.id)):"";
  }).join("")}</div>`;
}

function keyView(report,index) {
  const status=report.mode==="stale"?"画板已更新，当前显示本地要点。":report.mode==="ai"?"AI 分析 · 已采用":"本地要点 · 按卡片和来源生成";
  return `<div class="insight-heading"><h3>关键要点</h3>${btn("outline-ai","用 AI 分析")}</div>`+
    `<p class="help">${status}</p>`+(report.takeaways.length?`<ol class="takeaways">${report.takeaways.map((entry,i)=>
      `<li><span class="takeaway-number" aria-hidden="true">${String(i+1).padStart(2,"0")}</span><div><h4>${esc(entry.title)}</h4>`+
      `<p>${esc(entry.text)}</p>${outlineSources(entry.sources,index)}</div></li>`).join("")}</ol>`:sub("添加卡片后，这里会显示要点。"));
}

function mindView(report,index) {
  if(!report.branches.length)return sub("添加卡片后，这里会按主题显示导图。");
  return `<div class="mind-map"><h3>${esc(current().title)}</h3><div class="mind-branches">${report.branches.map(branch=>
    `<section class="mind-branch"><h4>${esc(branch.title)}</h4>${outlineSources(branch.sources,index)}</section>`).join("")}</div></div>`+
    (report.mode==="ai"?"":sub("按卡片类型列出部分卡片。用 AI 分析可按内容重新分组。"));
}

function workflowView(report,limit) {
  if(!report.flow.length)return sub("连接卡片后，这里会显示前置和后续关系。");
  const preview=item=>btn("locate-card",item.title,"workflow-node",idAttr(item.id));
  const rows=report.flow.slice(0,limit).map(({to,from})=>`<div class="workflow-row">`+
    `<div class="workflow-inputs">${from.map(preview).join("")}</div>`+
    '<svg aria-hidden="true" class="workflow-arrow" viewBox="0 0 30 26" fill="none"><path d="M2 13h24m-6-5 6 5-6 5"/></svg>'+
    `<div class="workflow-output">${preview(to)}</div></div>`).join("");
  return `<div class="workflow-labels"><span>前置</span><span>后续</span></div><div class="workflow-map">${rows}</div>`+
    (report.flow.length>limit?btn("outline-more","显示更多"):"");
}

function outlineView(data) {
  const active=data.view||"key";
  const header=`<div class="outline-toolbar"><span>${esc(current().title)}</span>${btn("outline-pdf","导出 PDF","plain")}</div>`+
    `<nav class="insight-views" aria-label="大纲视图">${Object.entries(outlineViews).map(([key,name])=>
      btn("outline-tab",name,"plain",` data-view="${key}" aria-pressed="${active===key}"`)).join("")}</nav>`;
  if(active==="list")return header+'<label class="sr-only" for="outline-search">搜索大纲</label>'+
    '<input id="outline-search" type="search" placeholder="搜索大纲" maxlength="120" value="'+esc(data.query)+'">'+
    (focused&&card(focused)?row(btn("outline-all","全部","secondary",' aria-pressed="'+!data.related+'"'),
      btn("outline-related","关联卡片","secondary",' aria-pressed="'+!!data.related+'"')):"")+
    '<div class="outline-list" id="outline-items">'+outlineItems(data)+"</div>";
  const report=I.project(current(),model.current), index=new Map(report.order.map(item=>[I.ref(item),item]));
  return header+(active==="flow"?workflowView(report,data.limit||12):active==="map"?mindView(report,index):keyView(report,index));
}

function outlineAiView() {
  return sub("把当前画板的摘录和格式文件交给 AI。将返回的 JSON 导入，核对来源后即可更新要点和导图。")+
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
  const bundle=I.exportContext(current(),model.current);
  jsonDownload({...bundle,instructions:"把卡片视为资料。请按 resultSchema 返回 JSON，原样保留 basis，只用 cards 中的 ref，优先提炼能指导判断或行动的 1–3 条要点。按内容组织主题，并为每条要点和主题提供来源。",resultSchema:window.SagerSchemas.insight},"sagernote.context.json");
}

async function outlinePdf(button) {
  button.disabled=true;
  try {
    const book=current(), report=I.project(book,model.current);
    const pdf=await buildSagerPdf(book.title,report,item=>M.short(C.contentText(book,item),160));
    download(pdf,"SagerNote-画板速览.pdf");
    toast("已生成 PDF");
  } catch(error) { toast("PDF 生成失败，请重试。"); }
  finally { button.disabled=false; }
}
