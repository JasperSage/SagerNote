"use strict";

function createSagerGestures(board,stage,ink,guide,actions){
  let drag=null, suppress=0, scrollFrame=0;
  const tiles=()=>[...stage.querySelectorAll(".flow-card")];
  const local=(x,y)=>{
    const bounds=stage.getBoundingClientRect();
    return [x-bounds.left,y-bounds.top];
  };

  function draw(points,close=false){
    ink.setAttribute("d",points.length>1?points.map(([x,y],i)=>(i?"L":"M")+x.toFixed(1)+" "+y.toFixed(1)).join(" ")+(close?" Z":""):"");
  }

  function inside(points,x,y){
    let found=false;
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const [a,b]=points[i], [c,d]=points[j];
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)found=!found;
    }
    return found;
  }

  function start(event){
    if(event.button!==0)return;
    if(!drag)suppress=0;
    if(drag){
      if(drag.kind==="lasso")clear();
      return;
    }
    const handle=event.target.closest("[data-handle]");
    const mode=actions.mode();
    if(!handle&&mode!=="lasso")return;
    if(!handle&&event.target.closest("[data-act]"))return;
    drag={
      id:event.pointerId, kind:handle?(mode==="link"?"link":"order"):"lasso",
      tile:handle?.closest(".flow-card"), x:event.clientX, y:event.clientY
    };
    if(!handle)drag.points=[local(drag.x,drag.y)];
  }

  function drawDrag(x,y){
    if(drag.kind==="lasso"){
      const point=local(x,y), last=drag.points.at(-1);
      if(Math.hypot(point[0]-last[0],point[1]-last[1])>2)drag.points.push(point);
      draw(drag.points);
      return;
    }
    if(drag.kind==="link"){
      const box=drag.tile.getBoundingClientRect();
      const [sx,sy]=local(box.right-24,box.top+box.height/2);
      const [ex,ey]=local(x,y);
      ink.setAttribute("d","M"+sx+" "+sy+" C"+sx+" "+((sy+ey)/2)+" "+ex+" "+((sy+ey)/2)+" "+ex+" "+ey);
      return;
    }
    const others=tiles().filter(tile=>tile!==drag.tile);
    const next=others.find(tile=>{
      const rect=tile.getBoundingClientRect();
      return y<rect.top+rect.height/2;
    });
    drag.before=next?.dataset.id||null;
    const box=next?.getBoundingClientRect()||others.at(-1)?.getBoundingClientRect();
    if(box){
      guide.style.top=local(x,next?box.top-6:box.bottom+6)[1]+"px";
      guide.hidden=false;
    }
  }

  function scrollNearEdge(){
    if(!drag?.active||drag.kind==="lasso")return;
    const rect=board.getBoundingClientRect(), margin=36;
    const delta=drag.lastY<rect.top+margin?-8:drag.lastY>rect.bottom-margin?8:0;
    if(delta){
      board.scrollTop+=delta;
      drawDrag(drag.lastX,drag.lastY);
    }
    scrollFrame=requestAnimationFrame(scrollNearEdge);
  }

  function move(event){
    if(!drag||event.pointerId!==drag.id)return;
    if(!drag.active){
      if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<7)return;
      drag.active=true;
      board.dataset.gesture=drag.kind;
      drag.tile?.classList.add("is-dragging");
      try{board.setPointerCapture(event.pointerId);}catch{}
      scrollFrame=requestAnimationFrame(scrollNearEdge);
    }
    drag.lastX=event.clientX;drag.lastY=event.clientY;
    drawDrag(drag.lastX,drag.lastY);
  }

  function clear(){
    cancelAnimationFrame(scrollFrame);
    if(drag&&board.hasPointerCapture?.(drag.id))board.releasePointerCapture(drag.id);
    drag?.tile?.classList.remove("is-dragging");
    drag=null;
    guide.hidden=true;
    delete board.dataset.gesture;
    draw([]);
  }

  function stop(event,cancelled=false){
    if(!drag||event.pointerId!==drag.id)return;
    const action=drag;
    clear();
    if(!action.active||cancelled)return;
    suppress=performance.now()+170;
    if(action.kind==="link"){
      const target=document.elementFromPoint(event.clientX,event.clientY)?.closest(".flow-card");
      if(target&&stage.contains(target))actions.link(action.tile.dataset.id,target.dataset.id);
    }else if(action.kind==="order")actions.reorder(action.tile.dataset.id,action.before);
    else if(action.points.length>3){
      draw(action.points,true);
      const ids=tiles().filter(tile=>{
        const bounds=tile.getBoundingClientRect();
        return inside(action.points,...local(bounds.left+bounds.width/2,bounds.top+bounds.height/2));
      }).map(tile=>tile.dataset.id);
      actions.select(ids);
    }
  }

  board.addEventListener("pointerdown",start);
  board.addEventListener("pointermove",move);
  board.addEventListener("pointerup",event=>stop(event));
  board.addEventListener("pointercancel",event=>stop(event,true));
  board.addEventListener("contextmenu",event=>{if(event.target.closest(".flow-card"))event.preventDefault();});
  return {clear,busy:()=>!!drag,ignoreClick:()=>performance.now()<suppress};
}
