"use strict";

(() => {
  function sortIds(order, links) {
    const pending=new Map(order.map(id=>[id,0]));
    const children=new Map(order.map(id=>[id,[]]));
    for(const {from,to} of links){
      if(!children.has(from)||!children.has(to))throw new Error("关联的卡片不存在。");
      children.get(from).push(to);
      pending.set(to,pending.get(to)+1);
    }
    const ready=order.filter(id=>pending.get(id)===0), sorted=[];
    const position=new Map(order.map((id,index)=>[id,index]));
    function addReady(id){
      ready.push(id);
      let index=ready.length-1;
      while(index>0){
        const parent=Math.floor((index-1)/2);
        if(position.get(ready[parent])<position.get(id))break;
        ready[index]=ready[parent];
        index=parent;
      }
      ready[index]=id;
    }
    function takeReady(){
      const first=ready[0], last=ready.pop();
      if(ready.length){
        let index=0;
        while(index*2+1<ready.length){
          let child=index*2+1;
          if(child+1<ready.length&&position.get(ready[child+1])<position.get(ready[child]))child++;
          if(position.get(last)<position.get(ready[child]))break;
          ready[index]=ready[child];
          index=child;
        }
        ready[index]=last;
      }
      return first;
    }
    while(ready.length){
      const id=takeReady();
      sorted.push(id);
      for(const child of children.get(id)){
        pending.set(child,pending.get(child)-1);
        if(pending.get(child)===0)addReady(child);
      }
    }
    if(sorted.length!==order.length)throw new Error("这条连线会形成循环。");
    return sorted;
  }

  function followsLinks(order,links) {
    const position=new Map(order.map((id,index)=>[id,index]));
    return links.every(({from,to})=>position.get(from)<position.get(to));
  }

  function ensure(board) {
    if(board.flow)return board.flow;
    const order=board.cards.slice().sort((a,b)=>{
      const first=board.layout[a.id], second=board.layout[b.id];
      return first.y-second.y||first.x-second.x;
    }).map(card=>card.id);
    const ids=new Set(order);
    const distinct=new Set();
    const links=board.cards.flatMap(card=>(card.refs||[]).flatMap(ref=>{
      const key=ref.id+">"+card.id;
      if(ref.board_id||ref.id===card.id||!ids.has(ref.id)||distinct.has(key))return [];
      distinct.add(key);
      return [{from:ref.id,to:card.id}];
    }));
    // Older boards could refer to notes in both directions. Keep their citations and start those boards with a clean graph.
    try{board.flow={rev:1,order:followsLinks(order,links)?order:sortIds(order,links),links};}
    catch{board.flow={rev:1,order,links:[]};}
    return board.flow;
  }

  function validate(board) {
    const flow=board.flow;
    const ids=new Set(board.cards.map(card=>card.id));
    if(!flow||!Number.isSafeInteger(flow.rev)||flow.rev<1||!Array.isArray(flow.order)||!Array.isArray(flow.links)||
        flow.order.length!==ids.size||new Set(flow.order).size!==ids.size||!flow.order.every(id=>ids.has(id))){
      throw new Error("画板顺序无效。");
    }
    const keys=new Set();
    for(const link of flow.links){
      if(!link||!ids.has(link.from)||!ids.has(link.to)||keys.has(link.from+">"+link.to))throw new Error("画板连线无效。");
      keys.add(link.from+">"+link.to);
    }
    if(!followsLinks(flow.order,flow.links))throw new Error("画板顺序与连线冲突。");
  }

  function insert(board, item) {
    const flow=board.flow;
    flow.order.push(item.id);
    flow.rev++;
  }

  function remove(board,id) {
    const flow=board.flow;
    const index=flow.order.indexOf(id);
    if(index<0)return null;
    flow.order.splice(index,1);
    const links=flow.links.filter(link=>link.from===id||link.to===id);
    flow.links=flow.links.filter(link=>link.from!==id&&link.to!==id);
    flow.rev++;
    return {index,links};
  }

  function restore(board,id,saved) {
    const flow=board.flow;
    const index=saved?.index??flow.order.length;
    const order=flow.order.slice();
    order.splice(index,0,id);
    const ids=new Set(order);
    const links=flow.links.concat((saved?.links||[]).filter(link=>ids.has(link.from)&&ids.has(link.to)));
    try{
      flow.order=followsLinks(order,links)?order:sortIds(order,links);
      flow.links=links;
    }catch{flow.order=order;}
    flow.rev++;
  }

  function connect(flow,from,to,replace) {
    if(from===to)throw new Error("请选择另一张卡片。");
    if(!flow.order.includes(from)||!flow.order.includes(to))throw new Error("关联的卡片不存在。");
    const links=flow.links.filter(link=>!replace||link.from!==replace.from||link.to!==replace.to);
    if(links.some(link=>link.from===from&&link.to===to))return false;
    links.push({from,to});
    const order=followsLinks(flow.order,links)?flow.order:sortIds(flow.order,links);
    if(links.length===flow.links.length&&replace?.from===from&&replace?.to===to)return false;
    flow.links=links;flow.order=order;flow.rev++;
    return true;
  }

  function disconnect(flow,from,to) {
    const links=flow.links.filter(link=>link.from!==from||link.to!==to);
    if(links.length===flow.links.length)return false;
    flow.links=links;flow.rev++;
    return true;
  }

  function canMove(flow,id,delta) {
    if(delta!==-1&&delta!==1)return false;
    const from=flow.order.indexOf(id), to=from+delta;
    if(from<0||to<0||to>=flow.order.length)return false;
    const order=flow.order.slice();
    [order[from],order[to]]=[order[to],order[from]];
    return followsLinks(order,flow.links);
  }

  function reorder(flow,id,before) {
    if(!flow.order.includes(id)||before===id)return false;
    const order=flow.order.filter(item=>item!==id);
    const index=before===null?order.length:order.indexOf(before);
    if(index<0)return false;
    order.splice(index,0,id);
    if(!followsLinks(order,flow.links))throw new Error("请把前置卡片放在后续卡片前面。");
    if(order.every((item,i)=>item===flow.order[i]))return false;
    flow.order=order;flow.rev++;
    return true;
  }

  function arrange(flow){
    const order=sortIds(flow.order,flow.links);
    if(order.every((id,i)=>id===flow.order[i]))return false;
    flow.order=order;flow.rev++;
    return true;
  }

  const api={ensure,validate,insert,remove,restore,connect,disconnect,canMove,reorder,arrange};
  if(typeof module==="object"&&module.exports)module.exports=api;
  else window.SagerFlow=api;
})();
