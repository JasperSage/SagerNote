"use strict";

(() => {
  const common = typeof module === "object" && module.exports;
  const C = common ? require("./canvas.js") : window.SagerCanvas;
  const M = common ? require("./model.js") : window.SagerModel;
  const contextLimit=28;
  const ref = item => item.id+"@"+item.rev;

  function basis(board,key) {
    // FNV-1a over UTF-16 code units. Card and flow revisions are the concurrency boundary.
    let hash=2166136261;
    function add(value) {
      const text=JSON.stringify(value);
      for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);
    }
    add(board.title);
    const byId=new Map(board.cards.map(card=>[card.id,card]));
    for(const id of board.flow.order){
      const card=byId.get(id);
      add([id,card.rev,card.title,(card.body||"").slice(0,100),card.type||null]);
    }
    return key+":"+board.flow.rev+":"+(hash>>>0).toString(16).padStart(8,"0");
  }

  function contextCards(index,order) {
    // Keep derived notes and their evidence in a small packet even on a long board.
    const included=new Set();
    for(const id of order){
      const item=index.get(id);
      if(!["summary","result"].includes(item.kind)||included.size>=8)continue;
      included.add(id);
      for(const source of item.refs||[]){
        if(included.size>=12)break;
        if(index.get(source.id)?.rev===source.rev)included.add(source.id);
      }
    }
    for(const id of order){
      if(included.size>=contextLimit)break;
      included.add(id);
    }
    return order.filter(id=>included.has(id)).map(id=>index.get(id));
  }

  function exportContext(board,key) {
    const index=new Map(board.cards.map(item=>[item.id,item]));
    const included=contextCards(index,board.flow.order);
    const ids=new Set(included.map(item=>item.id));
    return {format:"sagernote.context",version:1,basis:basis(board,key),title:board.title,total:board.cards.length,
      cards:included.map(item=>({ref:ref(item),kind:item.kind,title:item.title,
        text:M.short(C.contentText(board,item),180),sources:(item.refs||[]).filter(source=>ids.has(source.id)&&index.get(source.id).rev===source.rev).map(ref)})),
      links:board.flow.links.filter(edge=>ids.has(edge.from)&&ids.has(edge.to)).map(edge=>[edge.from,edge.to])};
  }

  function validate(board,key,data) {
    const only=(value,keys)=>value && typeof value==="object" && !Array.isArray(value) &&
      Object.keys(value).every(key=>keys.includes(key));
    if(!only(data,["format","version","basis","takeaways","branches"])||data.format!=="sagernote.insight"||data.version!==1){
      throw new Error("请导入第 1 版 SagerNote 分析 JSON。");
    }
    if(data.basis!==basis(board,key))throw new Error("画板内容或顺序已更新，请重新导出给 AI。");
    const index=new Map(board.cards.map(item=>[item.id,item]));
    const live=new Set(contextCards(index,board.flow.order).map(ref));
    const list=(values,limit,label)=>{
      if(!Array.isArray(values)||!values.length||values.length>limit)throw new Error(label+"需要 1–"+limit+" 项。");
      return values;
    };
    const required=(value,limit,label)=>{
      const clean=C.text(value,limit,label);
      if(!clean)throw new Error("请填写"+label+"。");
      return clean;
    };
    function entry(value,withText) {
      if(!only(value,withText?["title","text","sources"]:["title","sources"]))throw new Error("分析条目的字段不符合格式。");
      const title=required(value.title,55,"标题");
      const sources=list(value.sources,8,"来源");
      if(new Set(sources).size!==sources.length||sources.some(source=>!live.has(source)))throw new Error("分析引用了重复、过期或未导出的来源。");
      return withText?{title,text:required(value.text,220,"正文"),sources:[...sources]}:{title,sources:[...sources]};
    }
    return {format:data.format,version:1,basis:data.basis,
      takeaways:list(data.takeaways,3,"要点").map(value=>entry(value,true)),
      branches:list(data.branches,6,"主题").map(value=>entry(value,false))};
  }

  function project(board,key) {
    const index=new Map(board.cards.map(item=>[item.id,item]));
    const order=board.flow.order.map(id=>index.get(id));
    const previous=new Map();
    for(const {from,to} of board.flow.links){
      if(!previous.has(to))previous.set(to,[]);
      previous.get(to).push(from);
    }
    const candidates=order.filter(item=>["summary","result"].includes(item.kind)).reverse();
    const cited=order.filter(item=>item.kind==="note"&&item.refs?.length);
    const fallback=order.filter(item=>item.body||item.values);
    const featured=[...new Set([...candidates,...cited,...fallback,...order])].slice(0,3);
    const takeaways=featured.map(item=>({title:item.title,
      text:M.short(C.contentText(board,item).split(/\n\s*\n/u)[0],165)||"打开卡片查看内容。",
      sources:[ref(item),...(item.refs||[]).filter(source=>index.get(source.id)?.rev===source.rev).slice(0,3).map(ref)]}));
    const groups=[["发现与记录",new Set(["summary","result","note","custom"])],
      ["原始材料",new Set(["image","audio","video","file"])],["相关网页",new Set(["link"])]];
    const branches=groups.map(([title,kinds])=>({title,sources:order.filter(item=>kinds.has(item.kind)).slice(0,8).map(ref)})).filter(group=>group.sources.length);
    let adopted=null;
    if(board.insight){
      try{adopted=validate(board,key,board.insight);}catch{/* Keep stale analysis out of the live projection. */}
    }
    const flow=order.filter(item=>previous.has(item.id)).map(item=>({to:item,from:previous.get(item.id).map(id=>index.get(id))}));
    return {title:board.title,order,index,flow,mode:adopted?"ai":board.insight?"stale":"local",takeaways:adopted?.takeaways||takeaways,branches:adopted?.branches||branches};
  }

  const api={exportContext,validate,project,ref};
  if(common)module.exports=api;
  else window.SagerInsight=api;
})();
