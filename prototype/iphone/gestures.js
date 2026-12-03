"use strict";

function createSagerGestures(board, stage, inkPath, options) {
  const points = new Map();
  let touch = null;
  let pinch = null;
  let timer = 0;
  let tap = null;
  let base = 1;
  let view = { x: 0, y: 0, scale: 1 };

  function showView() {
    stage.style.transform = "translate(" + view.x + "px," + view.y + "px) scale(" + view.scale + ")";
    board.style.setProperty("--grid-x", (view.x % 17) + "px");
    board.style.setProperty("--grid-y", (view.y % 17) + "px");
    board.dataset.scale = view.scale.toFixed(3);
    options.zoomStatus(Math.round(view.scale / base * 100));
  }

  function paint(path, close = false) {
    const geometry = path?.length > 1
      ? path.map(([x,y], i) => (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1)).join(" ") + (close ? " Z" : "")
      : "";
    inkPath.setAttribute("d", geometry);
  }

  function fit() {
    base = Math.min(1.3, board.clientWidth / 360) || 1;
    view = { x: Math.max(0,(board.clientWidth-360*base)/2), y: 0, scale: base };
    paint(null);
    showView();
  }

  function boardPoint(e) {
    const r = board.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }

  function capture(id) {
    try { board.setPointerCapture(id); } catch { /* Pointer can be released by the browser. */ }
  }

  function stopTimer() {
    window.clearTimeout(timer);
  }

  function resetTouch(restore = false) {
    stopTimer();
    if (touch?.card) {
      touch.card.classList.remove("is-dragging");
      delete board.dataset.swipe;
      if (restore && touch.before) {
        touch.card.style.left = touch.before.x + "px";
        touch.card.style.top = touch.before.y + "px";
      }
    }
    touch = null;
    delete board.dataset.gesture;
  }

  function distance(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }

  function geometry() {
    const [a, b] = points.values();
    return { x: (a[0]+b[0])/2, y: (a[1]+b[1])/2, gap: Math.max(1, distance(a, b)) };
  }

  function contains(path, x, y) {
    let inside = false;
    for (let i = 0, j = path.length - 1; i < path.length; j = i++) {
      const [x1, y1] = path[i];
      const [x2, y2] = path[j];
      if ((y1 > y) !== (y2 > y) && x < (x2-x1)*(y-y1)/(y2-y1) + x1) inside = !inside;
    }
    return inside;
  }

  function start(e) {
    if (e.button !== 0 || e.target.closest("[data-act]") || points.size >= 2) return;
    const position = boardPoint(e);
    points.set(e.pointerId, position);
    if (points.size === 2) {
      cancelTap();
      const automatic = touch?.kind === "lasso" && touch.mode === "idle";
      resetTouch(true);
      if (automatic) options.cancelArm();
      paint(null);
      const g = geometry();
      pinch = { gap: g.gap, scale: view.scale, worldX: (g.x-view.x)/view.scale, worldY: (g.y-view.y)/view.scale };
      board.dataset.gesture = "pinch";
      for (const id of points.keys()) capture(id);
      return;
    }

    const mode = options.mode();
    // Mobile engines can retarget a near miss to a button. Keep the actual blank area draggable.
    const candidate = e.target.closest(".card");
    const rect = candidate?.getBoundingClientRect();
    const card = rect && e.clientX >= rect.left && e.clientX <= rect.right &&
      e.clientY >= rect.top && e.clientY <= rect.bottom ? candidate : null;
    touch = { pointer: e.pointerId, origin: position, card, kind: "press", mode };
    if (mode !== "idle" && !(card && mode === "multi")) return;
    timer = window.setTimeout(() => {
      if (!touch || touch.kind !== "press" || points.size !== 1) return;
      cancelTap();
      if (card) {
        touch.kind = "move";
        touch.before = { x: Number.parseFloat(card.style.left), y: Number.parseFloat(card.style.top) };
        card.classList.add("is-dragging");
        board.dataset.gesture = "move";
      } else {
        options.armLasso();
        touch.kind = "lasso";
        touch.path = [touch.origin];
        paint(null);
      }
      capture(e.pointerId);
    }, 360);
  }

  function track(e) {
    if (!points.has(e.pointerId)) return;
    const now = boardPoint(e);
    points.set(e.pointerId, now);
    if (pinch) {
      if (points.size < 2) return;
      const g = geometry();
      const scale = Math.max(base * .58, Math.min(base * 2.65, pinch.scale * g.gap / pinch.gap));
      view = { x: g.x-pinch.worldX*scale, y: g.y-pinch.worldY*scale, scale };
      showView();
      return;
    }
    if (!touch || touch.pointer !== e.pointerId) return;
    const dx = now[0] - touch.origin[0];
    const dy = now[1] - touch.origin[1];
    if (touch.kind === "press" && Math.hypot(dx, dy) >= 7) {
      cancelTap();
      stopTimer();
      if (touch.mode === "lasso") {
        touch.kind = "lasso";
        touch.path = [touch.origin];
      } else if (!touch.card) {
        touch.kind = "pan";
        touch.before = { ...view };
        board.dataset.gesture = "pan";
        paint(null);
      } else {
        touch.kind = "cancelled";
      }
      capture(e.pointerId);
    }
    if (touch.kind === "pan") {
      view.x = touch.before.x + dx;
      view.y = touch.before.y + dy;
      showView();
    } else if (touch.kind === "move") {
      if (Math.abs(dy) > 20) touch.moveOnly = true;
      touch.swipe = e.pointerType === "touch" && !touch.moveOnly && Math.abs(dx) >= 68
        ? (dx < 0 ? "left" : "right") : "";
      board.dataset.swipe = touch.swipe;
      touch.card.style.left = Math.round(touch.before.x + (touch.swipe ? 0 : dx) / view.scale) + "px";
      touch.card.style.top = Math.round(touch.before.y + (touch.swipe ? 0 : dy) / view.scale) + "px";
    } else if (touch.kind === "lasso" && distance(touch.path.at(-1), now) > 2) {
      touch.path.push(now);
      paint(touch.path);
    }
  }

  function end(e, cancelled = false) {
    if (!points.has(e.pointerId)) return;
    points.delete(e.pointerId);
    if (pinch) {
      if (!points.size) {
        pinch = null;
        delete board.dataset.gesture;
      }
      return;
    }
    if (!touch || touch.pointer !== e.pointerId) return;
    const finished = touch;
    resetTouch(cancelled);
    if (cancelled) {
      cancelTap();
      paint(null);
      return;
    }
    if (finished.kind === "move") {
      if (finished.swipe) options.swipe(finished.card.dataset.id,finished.swipe);
      else if (finished.card.style.left !== finished.before.x + "px" || finished.card.style.top !== finished.before.y + "px") {
        options.move(finished.card.dataset.id, parseFloat(finished.card.style.left), parseFloat(finished.card.style.top));
      } else options.hold(finished.card.dataset.id);
    }
    if (finished.kind === "press") handleTap(finished);
    if (finished.kind === "lasso" && finished.path.length > 3) {
      const rect = board.getBoundingClientRect();
      const hits = Array.from(stage.querySelectorAll(".card")).filter(card => {
        const r = card.getBoundingClientRect();
        return contains(finished.path, r.left + r.width/2 - rect.left, r.top + r.height/2 - rect.top);
      }).map(card => card.dataset.id);
      paint(finished.path, true);
      options.select(hits);
    }
    if (finished.kind === "lasso" && finished.mode === "idle" && finished.path.length <= 3) options.cancelArm();
  }

  function cancelTap() {
    if(tap) window.clearTimeout(tap.timer);
    tap = null;
  }

  function handleTap(press) {
    const id = press.card?.dataset.id;
    if(press.mode!=="idle") {
      cancelTap();
      if(id)options.activate(id);
      return;
    }
    if(tap && tap.id === id && distance(tap.point,press.origin) < 32) {
      cancelTap();
      if(press.card) {
        const r=board.getBoundingClientRect(), c=press.card.getBoundingClientRect();
        zoomAt([c.left+c.width/2-r.left,c.top+c.height/2-r.top],true);
      } else zoomAt(press.origin,false);
      return;
    }
    cancelTap();
    tap = { id, point:press.origin, timer:window.setTimeout(()=>{
      cancelTap();
      if(id)options.activate(id);
    },250) };
  }

  function zoomAt(point,center) {
    const [x,y]=point;
    const scale = view.scale >= base*1.48 ? base : Math.min(base*2.65,view.scale*1.55);
    view = {
      x:(center?board.clientWidth/2:x)-(x-view.x)*scale/view.scale,
      y:(center?board.clientHeight/2:y)-(y-view.y)*scale/view.scale,
      scale
    };
    paint(null);
    showView();
  }

  function scrollTo(card) {
    if (!card) return;
    const r = board.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    if (!r.width || !c.width) return;
    if (c.top < r.top+41 || c.bottom > r.bottom-25) view.y += r.top+(.65*r.height)-c.top-c.height/2;
    if (c.left < r.left+7 || c.right > r.right-7) view.x += r.left+r.width/2-c.left-c.width/2;
    paint(null);
    showView();
  }

  function enclose(cards) {
    if (!cards.length) return;
    const area = board.getBoundingClientRect();
    const bounds = cards.map(card => card.getBoundingClientRect());
    const x1 = Math.max(5, Math.min(...bounds.map(r => r.left-area.left))-9);
    const y1 = Math.max(27, Math.min(...bounds.map(r => r.top-area.top))-9);
    const x2 = Math.min(area.width-4, Math.max(...bounds.map(r => r.right-area.left))+9);
    const y2 = Math.max(...bounds.map(r => r.bottom-area.top))+10;
    paint([[x1+9,y1],[x2-7,y1+3],[x2,y1+14],[x2-1,y2-11],[x2-11,y2],[x1+6,y2-3],[x1,y2-17],[x1+1,y1+13]],true);
  }

  board.addEventListener("pointerdown", start);
  board.addEventListener("pointermove", track);
  board.addEventListener("pointerup", e => end(e));
  board.addEventListener("pointercancel", e => end(e,true));
  board.addEventListener("contextmenu", e => e.preventDefault());
  board.addEventListener("pointerleave", e => {
    if (e.pointerType === "mouse" && touch?.kind === "press" && points.has(e.pointerId)) end(e, true);
  });
  new ResizeObserver(() => {
    const next = Math.min(1.3, board.clientWidth / 360);
    if (!next || Math.abs(next-base) < .001) return;
    view.scale *= next/base;
    base = next;
    paint(null);
    showView();
  }).observe(board);
  fit();
  return { fit, scrollTo, enclose, clear: () => { cancelTap(); paint(null); }, busy: () => points.size > 0 || !!tap };
}
