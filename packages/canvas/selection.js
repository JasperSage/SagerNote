"use strict";

(() => {
  const common=typeof module==="object"&&module.exports;
  const C=common?require("./canvas.js"):window.SagerCanvas;
  const F=common?require("./flow.js"):window.SagerFlow;
  const L=common?require("./library.js"):window.SagerLibrary;
  const M=common?require("./model.js"):window.SagerModel;
  const patchFormat="sagernote.selection-edit";
  const isRecord=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);
  const only=(value,keys)=>isRecord(value)&&Object.keys(value).every(key=>keys.includes(key));
  const refOf=({id,rev})=>({id,rev});
  const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

  function scope(state,request){
    if(!L.validId(request?.board_id)||!L.visible(state,request.board_id)||!Object.hasOwn(state.boards,request.board_id)){
      throw new Error("原画板已不可用。");
    }
    const board=state.boards[request.board_id];
    if(!Array.isArray(request.refs)||!request.refs.length||!Number.isSafeInteger(request.flow_rev)||request.flow_rev<1){
      throw new Error("请选择要交给 Agent 的卡片。");
    }
    const index=new Map(board.cards.map(item=>[item.id,item]));
    const items=new Map();
    for(const ref of request.refs){
      const item=index.get(ref?.id);
      if(!item||ref.rev!==item.rev||items.has(item.id))throw new Error("选中的卡片已更新，请重新选择。");
      items.set(item.id,item);
    }
    return {board,items};
  }

  function requestFor(state,board_id,ids,prompt=""){
    const board=state.boards[board_id], index=new Map(board.cards.map(item=>[item.id,item]));
    const refs=board.flow.order.filter(id=>ids.has(id)).map(id=>refOf(index.get(id)));
    return {board_id,flow_rev:board.flow.rev,refs,targets:refs.map(ref=>ref.id),prompt};
  }

  function normalize(state,input){
    const {board_id,flow_rev,refs}=input||{};
    const prompt=C.text(input?.prompt,2400,"修改要求");
    if(!prompt)throw new Error("写下你想改什么。");
    const request={board_id,flow_rev,refs,prompt};
    const {items}=scope(state,request);
    const targets=input.targets??[...items.keys()];
    if(!Array.isArray(targets)||!targets.length||new Set(targets).size!==targets.length||targets.some(id=>!items.has(id))){
      throw new Error("请选择至少一张可修改的卡片。");
    }
    return {...request,refs:[...items.values()].map(refOf),targets:[...targets]};
  }

  function context(state,request,{offset=0,limit,excerpt,canReadBoard}={}){
    const {board,items}=scope(state,request);
    const all=[...items.values()];
    const cards=all.slice(offset,limit===undefined?undefined:offset+limit).map(item=>{
      const {id,rev,kind,title,body,filename,url,type,values}=item;
      const refs=(item.refs||[]).map(ref=>ref.board_id&&canReadBoard&&!canReadBoard(ref)?{unavailable:true}:ref);
      const text=body||"";
      const snippet=excerpt?excerpt(text):null;
      return {id,rev,kind,title,text:snippet?.text??text,...(snippet?.next_offset!=null?{text_truncated:true}:{}),refs,filename,url,type,values};
    });
    const next=offset+cards.length;
    const types=Object.fromEntries([...new Set(cards.map(item=>item.type).filter(Boolean))]
      .filter(key=>board.types[key]).map(key=>[key,board.types[key]]));
    return {format:"sagernote.selection",version:1,board_id:request.board_id,board_title:board.title,
      prompt:request.prompt,flow_rev:request.flow_rev,card_count:all.length,cards,
      targets:request.targets??[...items.keys()],types,
      ...(offset===0?{links:board.flow.links.filter(({from,to})=>items.has(from)&&items.has(to))}:{}),
      next_offset:next<all.length?next:null};
  }

  function planFlow(board,items,request,flow){
    const previous=board.flow;
    if(!only(flow,["rev","order","links"])||!Object.hasOwn(flow,"order")&&!Object.hasOwn(flow,"links"))throw new Error("排序或连线格式无效。");
    if(flow.rev!==request.flow_rev||flow.rev!==previous.rev)throw new Error("顺序或连线已更新，请重新选择。");
    let order=previous.order, links=previous.links;
    if(Object.hasOwn(flow,"order")){
      const selected=flow.order;
      if(!Array.isArray(selected)||selected.length!==items.size||new Set(selected).size!==items.size||!selected.every(id=>items.has(id))){
        throw new Error("新顺序须包含全部选中的卡片。");
      }
      let index=0;
      order=previous.order.map(id=>items.has(id)?selected[index++]:id);
    }
    if(Object.hasOwn(flow,"links")){
      if(!Array.isArray(flow.links)||!flow.links.every(edge=>only(edge,["from","to"])&&items.has(edge.from)&&items.has(edge.to))){
        throw new Error("只能调整选中卡片之间的连线。");
      }
      links=previous.links.filter(({from,to})=>!items.has(from)||!items.has(to)).concat(flow.links);
    }
    if(equal(order,previous.order)&&equal(links,previous.links))return null;
    const next={rev:previous.rev+1,order,links};
    F.validate({cards:board.cards,flow:next});
    return next;
  }

  function plan(state,request,patch,{allowFlow=true}={}){
    const {board,items}=scope(state,request);
    const targetIds=new Set(request.targets??items.keys());
    if(!targetIds.size||[...targetIds].some(id=>!items.has(id)))throw new Error("修改范围无效。");
    if(!only(patch,["format","version","board_id","changes","flow"])||patch.format!==patchFormat||patch.version!==1||patch.board_id!==request.board_id||
      (Object.hasOwn(patch,"changes")&&!Array.isArray(patch.changes))){
      throw new Error("请选择本次请求的修改 JSON。");
    }
    const edits=[];
    const seen=new Set();
    const resource=L.entry(state,request.board_id);
    for(const change of patch.changes||[]){
      const fields=["title","text","values"];
      if(!only(change,["id","rev",...fields])||!fields.some(key=>Object.hasOwn(change,key))){
        throw new Error("请填写要修改的标题、正文或自定义字段。");
      }
      const item=items.get(change.id);
      if(!item||change.rev!==item.rev||seen.has(item.id))throw new Error("修改包含未选中的卡片、重复卡片或旧版本。");
      if(!targetIds.has(change.id))throw new Error("仅参考的卡片不能修改。");
      seen.add(item.id);
      const data={};
      if(Object.hasOwn(change,"title")){
        const title=C.text(change.title,90,"标题");
        if(!title)throw new Error("标题不能为空。");
        if(resource.kind!=="canvas"&&resource.primary===item.id&&title!==item.title)throw new Error("请在资料库中为文档或文件重命名。");
        if(title!==item.title)data.title=title;
      }
      if(Object.hasOwn(change,"text")){
        const body=C.bodyText(change.text);
        if(body!==(item.body||""))data.body=body;
      }
      if(Object.hasOwn(change,"values")){
        if(item.kind!=="custom"||!isRecord(change.values))throw new Error("这张卡片没有可修改的自定义字段。");
        for(const field of board.types[item.type]?.fields||[]){
          if(field.type==="media"&&Object.hasOwn(change.values,field.key)&&!equal(change.values[field.key],item.values?.[field.key])){
            throw new Error("原件引用可在卡片详情中修改。");
          }
        }
        const fields=new Set((board.types[item.type]?.fields||[]).map(field=>field.key));
        const existing=item.values||{};
        const opaque=Object.fromEntries(Object.entries(existing).filter(([key])=>!fields.has(key)));
        const known=Object.fromEntries(Object.entries(existing).filter(([key])=>fields.has(key)));
        const values={...opaque,...C.customValues(board,item.type,{...known,...change.values},{allowStaleMedia:true})};
        if(!equal(values,item.values))data.values=values;
      }
      if(Object.keys(data).length)edits.push({item,data});
    }
    let flow=null;
    if(Object.hasOwn(patch,"flow")){
      if(!allowFlow)throw new Error("此连接没有调整顺序和连线的权限。");
      flow=planFlow(board,new Map([...items].filter(([id])=>targetIds.has(id))),request,patch.flow);
    }
    return {board,edits,flow};
  }

  function apply(state,request,patch,options){
    const {board,edits,flow}=plan(state,request,patch,options);
    const changed=edits.map(({item,data})=>{
      const prior=Object.fromEntries(Object.keys(data).map(key=>[key,item[key]]));
      prior.updated=item.updated;
      Object.assign(item,data,{updated:Date.now(),rev:item.rev+1});
      M.log(board,"Agent 修改了卡片",item,prior);
      return refOf(item);
    });
    if(flow)board.flow=flow;
    return {board_id:request.board_id,changed,flow_rev:board.flow.rev};
  }

  const api={requestFor,normalize,context,plan,apply};
  if(common)module.exports=api;
  else window.SagerSelection=api;
})();
