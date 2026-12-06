"use strict";

const SAGER_HOLD_MS=320;
const SAGER_TAP_SLOP=8;

function createSagerGestures(board,stage,ink,guide,actions){
  let drag=null, suppress=0, scrollFrame=0, coastFrame=0;
  const tiles=()=>[...stage.querySelectorAll(".flow-card")];
  const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
  board.style.setProperty("--hold-time",SAGER_HOLD_MS+"ms");

  function local(x,y){
    const bounds=stage.getBoundingClientRect();
    return [x-bounds.left,y-bounds.top];
  }

  function draw(points,close=false){
    ink.setAttribute("d",points.length>1?points.map(([x,y],i)=>(i?"L":"M")+x.toFixed(1)+" "+y.toFixed(1)).join(" ")+(close?" Z":""):"");
  }

  function enclosesArea(points){
    let area=0;
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      area+=points[j][0]*points[i][1]-points[i][0]*points[j][1];
    }
    return points.length>=4&&Math.abs(area)>=1000;
  }

  function inside(points,x,y){
    let found=false;
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const [a,b]=points[i], [c,d]=points[j];
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)found=!found;
    }
    return found;
  }

  function capturePointer(id){
    try{board.setPointerCapture(id);}catch{}
  }

  function start(event){
    if(event.button!==0)return;
    cancelAnimationFrame(coastFrame);
    if(drag){
      if(event.pointerId!==drag.id){
        clear();
        suppress=performance.now()+300;
      }
      return;
    }
    if(!event.isPrimary)return;
    suppress=0;
    const port=event.target.closest("[data-link-port]");
    const reading=Boolean(event.target.closest(".board-note-text")), mode=actions.mode();
    if((!port&&event.target.closest("[data-act]"))||(reading&&event.pointerType!=="touch"))return;
    draw([]);
    const card=port||event.target.closest(".card");
    drag={
      id:event.pointerId, kind:port?"link":"press", mode, reading, tile:card?.closest(".flow-card"),
      x:event.clientX, y:event.clientY, lastY:event.clientY, lastTime:performance.now(), velocity:0, scrollTop:board.scrollTop,
      edgeStart:!port&&!reading&&(event.clientX-board.getBoundingClientRect().left<44||board.getBoundingClientRect().right-event.clientX<12),
      points:[local(event.clientX,event.clientY)]
    };
    if(!port&&drag.tile&&mode!=="link"){
      const press=drag;
      press.tile.classList.add("is-pressing");
      press.holdTimer=setTimeout(()=>{
        if(drag!==press||drag.kind!=="press")return;
        drag.kind="order";
        board.dataset.gesture="hold";
        drag.tile.classList.replace("is-pressing","is-held");
        actions.lift(drag.tile.dataset.id);
        capturePointer(drag.id);
      },SAGER_HOLD_MS);
    }
  }

  function drawDrag(x,y){
    if(drag.kind==="lasso"){
      const point=local(x,y), last=drag.points.at(-1);
      if(Math.hypot(point[0]-last[0],point[1]-last[1])>2)drag.points.push(point);
      draw(drag.points);
      return;
    }
    if(drag.kind==="link"){
      const box=drag.tile.querySelector("[data-link-port]").getBoundingClientRect();
      const [sx,sy]=local(box.left+box.width/2,box.top+box.height/2);
      const [ex,ey]=local(x,y);
      const middle=(sy+ey)/2;
      ink.setAttribute("d","M"+sx+" "+sy+" C"+sx+" "+middle+" "+ex+" "+middle+" "+ex+" "+ey);
      const hit=document.elementFromPoint(x,y)?.closest(".flow-card");
      const target=hit!==drag.tile&&stage.contains(hit)?hit:null;
      if(target!==drag.target){
        drag.target?.classList.remove("is-link-target");
        drag.target=target;
        drag.target?.classList.add("is-link-target");
      }
      return;
    }
    drag.tile.style.setProperty("--drag-y",(y-drag.y+board.scrollTop-drag.scrollTop)+"px");
    const others=tiles().filter(tile=>tile!==drag.tile);
    const next=others.find(tile=>{
      const rect=tile.getBoundingClientRect();
      return y<rect.top+rect.height/2;
    });
    drag.before=next?.dataset.id||null;
    const box=next?.getBoundingClientRect()||others.at(-1)?.getBoundingClientRect();
    if(box){
      guide.style.top=local(x,next?box.top-5:box.bottom+5)[1]+"px";
      guide.hidden=false;
    }
  }

  function scrollWithFinger(y){
    const now=performance.now(), elapsed=now-drag.lastTime, delta=drag.lastY-y;
    board.scrollTop+=delta;
    const speed=Math.max(-2.6,Math.min(2.6,delta/Math.max(8,elapsed)));
    drag.velocity=elapsed>95?0:drag.velocity*.3+speed*.7;
    drag.lastY=y;
    drag.lastTime=now;
  }

  function coast(speed){
    if(reducedMotion.matches||Math.abs(speed)<.08)return;
    let previous=performance.now(), offset=board.scrollTop;
    function frame(now){
      const elapsed=Math.min(now-previous,32);
      previous=now;
      offset+=speed*elapsed;
      board.scrollTop=offset;
      speed*=Math.exp(-elapsed/140);
      if(Math.abs(speed)>.06&&Math.abs(board.scrollTop-offset)<2)coastFrame=requestAnimationFrame(frame);
    }
    coastFrame=requestAnimationFrame(frame);
  }

  function scrollNearEdge(){
    if(!drag?.active||!["link","order","lasso"].includes(drag.kind))return;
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
      const dx=Math.abs(event.clientX-drag.x), dy=Math.abs(event.clientY-drag.y);
      if(Math.hypot(dx,dy)<SAGER_TAP_SLOP)return;
      clearTimeout(drag.holdTimer);
      drag.tile?.classList.remove("is-pressing");
      if(drag.kind==="press"){
        // Wait for a clear vertical swipe before locking scrolling. A sideways start draws a selection.
        if(dx<13&&dy<19)return;
        drag.kind=drag.mode==="link"||drag.reading?"scroll":drag.edgeStart?"lasso":dx<dy*.66?"scroll":"lasso";
      }
      drag.active=true;
      board.dataset.gesture=drag.kind;
      if(drag.kind==="order")drag.tile.classList.add("is-dragging");
      capturePointer(drag.id);
      if(drag.kind==="order"||drag.kind==="link"||drag.kind==="lasso")scrollFrame=requestAnimationFrame(scrollNearEdge);
    }
    if(drag.kind==="scroll")scrollWithFinger(event.clientY);
    else{
      drag.lastX=event.clientX;drag.lastY=event.clientY;
      drawDrag(drag.lastX,drag.lastY);
    }
  }

  function clear(){
    cancelAnimationFrame(scrollFrame);
    cancelAnimationFrame(coastFrame);
    clearTimeout(drag?.holdTimer);
    const previous=drag;
    drag=null;
    if(previous&&board.hasPointerCapture?.(previous.id))board.releasePointerCapture(previous.id);
    previous?.tile?.classList.remove("is-pressing","is-held","is-dragging");
    previous?.tile?.style.removeProperty("--drag-y");
    previous?.target?.classList.remove("is-link-target");
    if(previous?.kind==="order")actions.lift(null);
    guide.hidden=true;
    delete board.dataset.gesture;
    draw([]);
  }

  function stop(event,cancelled=false){
    if(!drag||event.pointerId!==drag.id)return;
    const action=drag;
    clear();
    if(action.active||action.kind==="order"||Math.hypot(event.clientX-action.x,event.clientY-action.y)>=SAGER_TAP_SLOP){
      suppress=performance.now()+250;
    }
    if(!action.active||cancelled)return;
    if(action.kind==="scroll"){
      if(performance.now()-action.lastTime<90)coast(action.velocity);
    }else if(action.kind==="link"){
      const target=document.elementFromPoint(event.clientX,event.clientY)?.closest(".flow-card");
      if(target&&target!==action.tile&&stage.contains(target))actions.link(action.tile.dataset.id,target.dataset.id);
    }else if(action.kind==="order")actions.reorder(action.tile.dataset.id,action.before);
    else if(enclosesArea(action.points)){
      const picked=tiles().filter(tile=>{
        const bounds=tile.getBoundingClientRect();
        const header=tile.querySelector(".card").getBoundingClientRect();
        return inside(action.points,...local(bounds.left+bounds.width/2,header.top+header.height/2));
      }).map(tile=>tile.dataset.id);
      if(picked.length)draw(action.points,true);
      actions.select(picked);
    }
  }

  board.addEventListener("pointerdown",start);
  board.addEventListener("pointermove",move);
  board.addEventListener("pointerup",event=>stop(event));
  board.addEventListener("pointercancel",event=>stop(event,true));
  board.addEventListener("lostpointercapture",event=>{if(event.target===board)stop(event,true);});
  board.addEventListener("pointerleave",event=>{
    if(drag&&!drag.active&&drag.kind!=="order"&&event.pointerType==="mouse")stop(event,true);
  });
  board.addEventListener("wheel",()=>cancelAnimationFrame(coastFrame),{passive:true});
  board.addEventListener("contextmenu",event=>{if(event.target.closest(".card"))event.preventDefault();});
  return {clear,busy:()=>!!drag,ignoreClick:()=>performance.now()<suppress};
}
