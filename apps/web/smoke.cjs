"use strict";

// Run against the bundled standalone page. Playwright is only a development dependency.
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit, devices } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const here = path.resolve(__dirname, "../../prototype/iphone");
const clip = Buffer.from("AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAANebW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAAlgAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAol0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAAlgAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAACAAAAAYAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAJYAAAQAAABAAAAAAIBbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAAAoAAAAGABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABrG1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAWxzdGJsAAAAwHN0c2QAAAAAAAAAAQAAALBhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAACAAGABIAAAASAAAAAAAAAABFUxhdmM2MS4xOS4xMDAgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAANmF2Y0MBZAAK/+EAGWdkAAqs2Ul+XARAAAADAEAAAAMCg8SJZYABAAZo6+PLIsD9+PgAAAAAEHBhc3AAAAABAAAAAQAAABRidHJ0AAAAAAAAKFAAAChQAAAAGHN0dHMAAAAAAAAAAQAAAAMAAAgAAAAAFHN0c3MAAAAAAAAAAQAAAAEAAAAoY3R0cwAAAAAAAAADAAAAAQAAEAAAAAABAAAYAAAAAAEAAAgAAAAAHHN0c2MAAAAAAAAAAQAAAAEAAAADAAAAAQAAACBzdHN6AAAAAAAAAAAAAAADAAAC7gAAAAwAAAAMAAAAFHN0Y28AAAAAAAAAAQAAA44AAABhdWR0YQAAAFltZXRhAAAAAAAAACFoZGxyAAAAAAAAAABtZGlyYXBwbAAAAAAAAAAAAAAAACxpbHN0AAAAJKl0b28AAAAcZGF0YQAAAAEAAAAATGF2ZjYxLjcuMTAwAAAACGZyZWUAAAMObWRhdAAAAq0GBf//qdxF6b3m2Ui3lizYINkj7u94MjY0IC0gY29yZSAxNjQgcjMxOTIgYzI0ZTA2YyAtIEguMjY0L01QRUctNCBBVkMgY29kZWMgLSBDb3B5bGVmdCAyMDAzLTIwMjQgLSBodHRwOi8vd3d3LnZpZGVvbGFuLm9yZy94MjY0Lmh0bWwgLSBvcHRpb25zOiBjYWJhYz0xIHJlZj0zIGRlYmxvY2s9MTowOjAgYW5hbHlzZT0weDM6MHgxMTMgbWU9aGV4IHN1Ym1lPTcgcHN5PTEgcHN5X3JkPTEuMDA6MC4wMCBtaXhlZF9yZWY9MSBtZV9yYW5nZT0xNiBjaHJvbWFfbWU9MSB0cmVsbGlzPTEgOHg4ZGN0PTEgY3FtPTAgZGVhZHpvbmU9MjEsMTEgZmFzdF9wc2tpcD0xIGNocm9tYV9xcF9vZmZzZXQ9LTIgdGhyZWFkcz0xIGxvb2thaGVhZF90aHJlYWRzPTEgc2xpY2VkX3RocmVhZHM9MCBucj0wIGRlY2ltYXRlPTEgaW50ZXJsYWNlZD0wIGJsdXJheV9jb21wYXQ9MCBjb25zdHJhaW5lZF9pbnRyYT0wIGJmcmFtZXM9MyBiX3B5cmFtaWQ9MiBiX2FkYXB0PTEgYl9iaWFzPTAgZGlyZWN0PTEgd2VpZ2h0Yj0xIG9wZW5fZ29wPTAgd2VpZ2h0cD0yIGtleWludD0yNTAga2V5aW50X21pbj01IHNjZW5lY3V0PTQwIGludHJhX3JlZnJlc2g9MCByY19sb29rYWhlYWQ9NDAgcmM9Y3JmIG1idHJlZT0xIGNyZj0yMy4wIHFjb21wPTAuNjAgcXBtaW49MCBxcG1heD02OSBxcHN0ZXA9NCBpcF9yYXRpbz0xLjQwIGFxPTE6MS4wMACAAAAAOWWIhACfjg1/8JAfqa1dYRMydWO6wvQ7LfN6+/ZAj6zEaYw57MpfjpPJEAIVtNiZ3Dzium0p4FrvwQAAAAhBmiJsRX9EQAAAAAgBnkF5Ff+rgQ==", "base64"); // 0.6 s, 32×24 H.264 test fixture.
const image = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAACAAAAAYCAIAAAAUMWhjAAAAQUlEQVR4nGN8+e4hAy0BE01NZxi1YDDEAQumUPuS2ZSYWBmTiswdTUUEwWgQEQSjQUQQjAYRQcA4WmUSAkM/FQEAs8cIodx5tmwAAAAASUVORK5CYII=", "base64");
const button = (p, label, root="body") => p.locator(root).getByRole("button", { name: label, exact: true });
const bottom = (p,label) => button(p,label,"#bottom-nav").tap();
async function boardMenu(p,label){
  await button(p,"查看","#board-screen").tap();
  await button(p,label,"#sheet").tap();
}
async function nav(p,label){
  if(label==="列表"){
    if(await p.locator("#notes-screen").isHidden()){
      if(await p.locator("#board-screen").isHidden())await bottom(p,"画板");
      await boardMenu(p,"卡片列表");
    }
  }else if(label==="设置"){
    if(await p.locator("#library-screen").isHidden())await bottom(p,"资料库");
    await button(p,"资料库菜单","#library-screen").tap();
    await button(p,"设置","#sheet").tap();
  }else await bottom(p,label);
}
async function addCardMenu(p,label){
  const libraryItems=["画板","文档","文件夹","导入文件"];
  if(libraryItems.includes(label)&&await p.locator("#library-screen").isHidden())await bottom(p,"资料库");
  await bottom(p,await p.locator("#library-screen").isVisible()?"新建":"添加");
  const dialogRect=await shown(p).boundingBox(), viewport=p.viewportSize();
  assert.ok(dialogRect&&Math.abs(dialogRect.x+dialogRect.width/2-viewport.width/2)<3,
    "Mobile menus should stay centered horizontally.");
  assert.ok(Math.abs(dialogRect.y+dialogRect.height/2-viewport.height/2)<3,
    "Mobile menus should stay centered in the visible viewport.");
  const names={"文字卡片":"写文字","导入到画板":"加文件"};
  await button(p,names[label]||label,"#sheet").tap();
}
const list = p => p.locator("#note-list");
const shown = p => p.locator("#sheet");
const say = text => console.log("  PASS " + text);

async function close(p) {
  while(await p.locator("#sheet").isVisible()){
    const customEditor=await p.locator("#custom-form").isVisible().catch(()=>false);
    await button(p,"关闭","#sheet").tap();
    if(customEditor)await p.waitForFunction(()=>!document.querySelector("#sheet")?.open||!document.querySelector("#custom-form"));
  }
}
async function switchTo(p, id) {
  await nav(p,"资料库");
  const root=p.locator("#library-screen");
  const breadcrumb=root.locator("#library-path").getByRole("button",{name:"资料库"});
  if(await breadcrumb.isVisible())await breadcrumb.tap();
  else if(await root.getByRole("button",{name:"路径",exact:true}).isVisible()){
    await root.getByRole("button",{name:"路径",exact:true}).tap();
    await shown(p).getByRole("button",{name:"资料库",exact:true}).tap();
  }
  await root.locator("#library-search").fill("");
  await root.locator('[data-act="library-open"][data-id="'+id+'"]').tap();
}
async function openNote(p,name){
  await list(p).getByRole("button",{name}).tap();
  await button(p,"编辑","#sheet").tap();
}
async function ready(p) { await p.locator("#app").waitFor({state:"visible"}); }
async function capture(p,name) {
  if (!process.env.SAGER_SHOTS) return;
  await p.screenshot({path:path.join(process.env.SAGER_SHOTS,name+".png"),animations:"disabled",scale:"css",timeout:12000});
}

async function noteFlow(p,tag) {
  await nav(p,"列表");
  await p.locator("#search").fill("访谈记录");
  await p.waitForFunction(() => document.querySelectorAll("#note-list .list-item").length === 1, null, { timeout: 5000 });
  assert.equal(await list(p).locator(".list-item").count(),1);
  await p.locator("#search").fill("");
  await capture(p,tag+"-notes");
  await switchTo(p,"P");
  assert.equal(await p.locator(".flow-card").count(),0);
  await addCardMenu(p,"写笔记");
  assert.equal(await p.locator(".live-preview").evaluate(node=>getComputedStyle(node).display),"none","Mobile uses a focused editor and a separate preview mode.");
  const boldTool=await button(p,"粗体","#editor-screen").boundingBox();
  assert.ok(boldTool.width>=44&&boldTool.height>=44,"Markdown tools should have comfortable mobile touch targets.");
  const toolbar=await p.locator(".format-bar").evaluate(node=>({
    scroll:node.scrollWidth,client:node.clientWidth,
    buttons:[...node.querySelectorAll(":scope > .format-tool, :scope > .format-more > summary")].map(item=>item.getBoundingClientRect().width)
  }));
  assert.ok(toolbar.scroll<=toolbar.client+1&&toolbar.buttons.length===5&&toolbar.buttons.every(width=>width>=44),
    "The common Markdown tools and overflow menu should fit without squashing touch targets.");
  const phoneViewport=p.viewportSize();
  await p.setViewportSize({width:320,height:740});
  const compactToolbar=await p.locator(".format-bar").evaluate(node=>({scroll:node.scrollWidth,client:node.clientWidth,buttons:[...node.querySelectorAll(":scope > .format-tool, :scope > .format-more > summary")].map(item=>item.getBoundingClientRect().width)}));
  assert.ok(compactToolbar.scroll<=compactToolbar.client+1&&compactToolbar.buttons.length===5&&compactToolbar.buttons.every(width=>width>=44),"Compact phones should keep the primary toolbar and overflow control within the screen.");
  await p.setViewportSize(phoneViewport);
  await p.getByLabel("标题",{exact:true}).fill("研发周记");
  const body=p.getByRole("textbox",{name:"正文",exact:true});
  await p.locator("#editor-screen .format-more > summary").tap();
  assert.ok(await button(p,"待办列表","#editor-screen").isVisible(),"Less common Markdown actions should stay available from the overflow menu.");
  await button(p,"待办列表","#editor-screen").tap();
  assert.equal(await body.inputValue(),"- [ ] ","The overflow menu must apply the selected Markdown format.");
  await body.fill("检查提交状态时需要保留原话。");
  await body.evaluate(node=>node.setSelectionRange(0,2));
  await button(p,"粗体","#editor-screen").tap();
  assert.equal(await body.inputValue(),"**检查**提交状态时需要保留原话。");
  await button(p,"粗体","#editor-screen").tap();
  assert.equal(await body.inputValue(),"检查提交状态时需要保留原话。","Formatting can be toggled back off without losing the selection.");
  await button(p,"预览","#editor-screen").tap();
  assert.match(await p.locator("#draft-body").innerText(),/检查提交状态/);
  await button(p,"编辑","#editor-screen").tap();
  await button(p,"返回","#editor-screen").tap();
  assert.equal(await p.locator("#sheet-title").innerText(),"更改尚未保存");
  await button(p,"继续编辑","#sheet").tap();
  await button(p,"保存","#editor-screen").tap();
  await nav(p,"列表");
  await openNote(p,/研发周记/);
  await p.getByRole("textbox",{name:"正文",exact:true}).fill("检查提交状态时需要保留原话。更新版本。");
  await p.waitForFunction(async()=> (await uiStorage.listUI("editor:")).some(item=>item?.format==="sagernote.editor-draft"&&item?.version===1&&item?.content?.title==="研发周记"&&item?.content?.body.includes("更新版本。")));
  const noteDraft=await p.evaluate(async()=> (await uiStorage.listUI("editor:")).find(item=>item?.format==="sagernote.editor-draft"&&item?.content?.title==="研发周记"));
  assert.ok(noteDraft&&typeof noteDraft.library_id==="string"&&typeof noteDraft.board_id==="string"&&Number.isInteger(noteDraft.base_rev));
  assert.ok(Array.isArray(noteDraft.content.refs)&&Array.isArray(noteDraft.content.pending));
  await p.reload();
  await ready(p);
  await nav(p,"列表");
  await openNote(p,/研发周记/);
  await p.waitForFunction(()=>document.querySelector("#editor-status")?.textContent.includes("已恢复未保存的草稿"));
  assert.equal(await p.getByRole("textbox",{name:"正文",exact:true}).inputValue(),"检查提交状态时需要保留原话。更新版本。","The shared draft should recover after reload.");
  await button(p,"保存","#editor-screen").tap();
  await p.waitForFunction(()=>document.querySelector("#sheet .read-copy")?.textContent.includes("更新版本。"));
  assert.match(await shown(p).locator(".read-copy").innerText(),/更新版本/);
  const mismatchedDraftKey=await p.evaluate(async()=>{
    const card=model.boards[model.current].cards.find(item=>item.title==="研发周记");
    const identity={id:card.id,boardId:model.current};
    const key=editorDraftKey({...identity,rev:card.rev});
    await uiStorage.writeUI(key,{format:"sagernote.editor-draft",version:1,library_id:model.library.id,board_id:model.current,
      card_id:card.id,draft_id:editorDraftID(identity),base_rev:card.rev-1,saved_at:Date.now(),
      content:{kind:"note",title:"不能覆盖当前版本",body:"过期内容",fields:{},refs:[],pending:[]}});
    return key;
  });
  await button(p,"编辑","#sheet").tap();
  await p.waitForFunction(()=>document.querySelector("#editor-status")?.textContent.includes("发现基于旧版本的草稿"));
  assert.equal(await p.getByRole("textbox",{name:"正文",exact:true}).inputValue(),"检查提交状态时需要保留原话。更新版本。",
    "A draft whose base revision conflicts with its storage key must never replace the current card.");
  await button(p,"返回","#editor-screen").tap();
  await close(p);
  await p.evaluate(key=>uiStorage.writeUI(key,undefined),mismatchedDraftKey);
  await p.locator("#search").fill("更新版本");
  assert.equal(await list(p).locator(".list-item").count(),1);
  await p.locator("#search").fill("");
  await openNote(p,/研发周记/);
  const pending = p.waitForEvent("download");
  await button(p,"导出 Markdown","#editor-screen").tap();
  const exported = await pending;
  assert.match(await fs.readFile(await exported.path(),"utf8"),/更新版本/);
  await button(p,"删除笔记","#editor-screen").tap();
  await button(p,"删除","#sheet").tap();
  assert.equal(await list(p).locator(".list-item").count(),0);
  await nav(p,"设置");
  await button(p,"操作记录","#sheet").tap();
  await button(p,"恢复","#sheet").tap();
  await close(p);
  await nav(p,"列表");
  assert.equal(await list(p).locator(".list-item").count(),1);
  say("笔记：新建、修改、正文搜索、未保存保护、Markdown 导出、删除和恢复");
}

async function attach(p,type,name,data) {
  await button(p,"添加附件","#editor-screen").tap();
  await button(p,"导入新文件","#sheet").tap();
  if (type==="link") {
    await button(p,"网页链接","#sheet").tap();
    await p.getByLabel("网页地址").fill("javascript:alert(1)");
    await button(p,"添加附件","#sheet").tap();
    assert.match(await p.locator("#form-error").innerText(),/只保存普通网页/);
    await p.getByLabel("网页地址").fill("https://example.org/check");
  } else await p.locator('input[type="file"]').setInputFiles(data);
  await p.getByLabel("标题（选填）").fill(name);
  await button(p,"添加附件","#sheet").tap();
}

async function verifyOriginal(p,name,contents) {
  const pending=p.waitForEvent("download");
  await button(p,"下载原文件","#sheet").tap();
  const downloaded=await pending;
  assert.equal(downloaded.suggestedFilename(),name);
  assert.deepEqual(await fs.readFile(await downloaded.path()),contents);
}

async function audioReady(p,engine) {
  await p.waitForFunction(()=>document.querySelector("audio")?.readyState>=1||
    document.querySelector(".media-message")?.textContent);
  if(await p.locator("audio").evaluate(el=>el.readyState>=1))return true;
  assert.ok(engine==="WebKit"&&process.platform==="win32",`${engine}/${process.platform}: audio fallback message was "${await p.locator(".media-message").innerText()}"`);
  assert.match(await p.locator(".media-message").innerText(),/下载原文件/);
  return false;
}

async function mediaFlow(p,engine,tag) {
  const source=path.join(here,"sample-a.wav");
  const audio=await fs.readFile(source);
  await openNote(p,/研发周记/);
  await attach(p,"image","工单截图",{name:"issue.png",mimeType:"image/png",buffer:image});
  await attach(p,"audio","现场录音",source);
  await attach(p,"link","参考网页");
  assert.equal(await p.locator("#references .ref-preview").count(),3);
  await button(p,"保存","#editor-screen").tap();
  await p.waitForFunction(()=>["已保存在此浏览器","更改未保存"].includes(document.querySelector(".storage-label").textContent));
  assert.equal(await p.locator(".storage-label").first().textContent(),"已保存在此浏览器",
    "Media save failed: "+await p.locator("#toast").textContent());
  await p.reload();
  await ready(p);
  assert.match(await p.locator("#board-title").innerText(),/我的画板/);
  await nav(p,"列表");
  await openNote(p,/研发周记/);
  assert.equal(await p.locator("#references button.ref-preview").count(),3);
  await button(p,"工单截图","#references").tap();
  await p.locator(".media-view").evaluate(img=>img.decode());
  await verifyOriginal(p,"issue.png",image);
  await close(p);
  await button(p,"现场录音","#references").tap();
  const playable=await audioReady(p,engine);
  if(playable) {
    await p.evaluate(()=>document.querySelector("audio").play());
    await p.waitForFunction(()=>document.querySelector("audio")?.currentTime>.08);
  }
  await verifyOriginal(p,"sample-a.wav",audio);
  await close(p);
  await button(p,"参考网页","#references").tap();
  assert.equal(await shown(p).getByRole("link",{name:"打开链接"}).getAttribute("href"),"https://example.org/check");
  await close(p);
  await capture(p,tag+"-editor");
  await button(p,"返回","#editor-screen").tap();
  await close(p);
  say("附件：导入图片、音频和链接，拦截不支持的地址，刷新后重开原文件。"+
    (playable?"录音实际播放，下载字节一致":"Windows WebKit 显示播放提示，下载录音与原始文件字节一致"));
}

async function rawTouch(context,p,engine) {
  const cdp=engine==="Chromium"?await context.newCDPSession(p):null;
  let previous=[];
  return {
    async send(type,points) {
      if(cdp) {
        await cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points.map(([x,y,id=1])=>({x:Math.round(x),y:Math.round(y),id}))});
      } else {
        await p.evaluate(({type,points,before})=>{
          const el=document.querySelector("#board");
          const pointer=(name,[x,y,id=1])=>{
            const hit=name==="pointerdown"?document.elementFromPoint(x,y):el;
            // Keep synthetic touches separate from WebKit's real mouse pointer.
            hit?.dispatchEvent(new PointerEvent(name,{bubbles:true,pointerType:"touch",pointerId:id+407,button:0,clientX:x,clientY:y,isPrimary:id===1}));
          };
          if(type==="touchStart") for(const item of points) {if(!before.some(old=>old[2]===item[2])) pointer("pointerdown",item);}
          else if(type==="touchMove") for(const item of points) pointer("pointermove",item);
          else for(const item of before) pointer("pointerup",item);
        },{type,points,before:previous});
      }
      previous=points;
    },
    async close(){if(cdp)await cdp.detach();}
  };
}

async function boardFlow(p,context,engine,tag) {
  await switchTo(p,"A");
  const board=p.locator("#board"), cards=board.locator(".flow-card");
  const order=()=>cards.evaluateAll(rows=>rows.map(row=>row.dataset.id));
  const tile=id=>board.locator('.flow-card[data-id="'+id+'"]');
  const edge=(from,to)=>board.locator('.flow-edge[data-from="'+from+'"][data-to="'+to+'"]');
  const touch=await rawTouch(context,p,engine);
  const selected=()=>board.locator(".card[aria-pressed=true]").evaluateAll(nodes=>nodes.map(node=>node.dataset.id));
  async function pointOf(target){
    const rect=await target.boundingBox();
    return [rect.x+rect.width/2,rect.y+rect.height/2,1];
  }
  async function drag(from,to,hold=false){
    const first=await from.boundingBox(), end=await to.boundingBox();
    const x=first.x+first.width/2,y=first.y+first.height/2;
    const tx=end.x+end.width/2, ty=end.y+Math.min(10,end.height/4);
    await touch.send("touchStart",[[x,y,1]]);
    if(hold)await p.waitForFunction(()=>document.querySelector("#board").dataset.gesture==="hold");
    for(const fraction of [.25,.5,.75,1])await touch.send("touchMove",[[x+(tx-x)*fraction,y+(ty-y)*fraction,1]]);
    if(hold){
      assert.equal(await board.getAttribute("data-gesture"),"order");
      assert.equal(await p.locator("#drop-line").isVisible(),true);
      assert.ok(await board.locator(".is-dragging").evaluate(el=>el.style.getPropertyValue("--drag-y")));
    }else{
      assert.equal(await board.getAttribute("data-gesture"),"link");
      await to.and(board.locator(".is-link-target")).waitFor({state:"visible"});
      assert.match(await p.locator("#ink-path").getAttribute("d"),/C/);
      await capture(p,tag+"-link-drag");
    }
    await touch.send("touchEnd",[]);
  }
  try{
    assert.equal(await board.evaluate(el=>{el.scrollLeft=500;return el.scrollLeft;}),0);
    assert.equal(await edge("e_12","n_10").count(),1);
    assert.ok(await board.evaluate(el=>el.scrollWidth<=el.clientWidth));
    await capture(p,tag+"-board");

    assert.equal(await board.getAttribute("data-mode"),"idle");
    const bounds=await board.boundingBox();
    const top=(await tile("e_12").boundingBox()).y-3;
    const bottom=(await tile("e_13").boundingBox());
    const y2=bottom.y+bottom.height+3, left=bounds.x+5,right=bounds.x+bounds.width-8;
    const points=[[left,top],[right,top],[right,y2],[left,y2],[left,top]];
    await touch.send("touchStart",[[...points[0],1]]);
    for(const xy of points.slice(1))await touch.send("touchMove",[[...xy,1]]);
    assert.equal(await board.getAttribute("data-gesture"),"lasso");
    await touch.send("touchEnd",[]);
    assert.deepEqual(await selected(),["e_12","e_13"]);
    await capture(p,tag+"-lasso");
    await button(p,"交给 Agent","#board-screen").tap();
    await p.getByLabel("想改什么？").fill("检查两张证据卡的用词。");
    await capture(p,tag+"-selection-prompt");
    await button(p,"复制指令","#sheet").tap();
    const prompt=await p.locator("#selection-copy").inputValue();
    assert.match(prompt,/检查两张证据卡的用词/);
    const context=JSON.parse(prompt.split("\n\n").at(-1));
    assert.deepEqual(context.cards.map(item=>item.id),["e_12","e_13"]);
    assert.equal(prompt.includes("data:audio"),false);
    const patch={format:"sagernote.selection-edit",version:1,board_id:"A",
      changes:[{id:"e_13",rev:1,text:"复核截图状态提示。"}]};
    await p.locator('[name="patch"]').fill(JSON.stringify({...patch,changes:[...patch.changes,{id:"n_10",rev:1,title:"越界更改"}]}));
    await button(p,"预览修改","#sheet").tap();
    assert.match(await p.locator("#form-error").innerText(),/未选中/);
    await p.locator('[name="patch"]').fill(JSON.stringify(patch));
    await button(p,"预览修改","#sheet").tap();
    assert.match(await shown(p).locator("ins").innerText(),/复核截图状态提示/);
    await capture(p,tag+"-selection-review");
    await button(p,"应用修改","#sheet").tap();
    assert.match(await tile("e_13").innerText(),/复核截图状态提示/);
    assert.equal(await board.locator('.card[data-kind="summary"]').count(),0);
    await nav(p,"列表");
    await p.locator("#search").fill("访谈记录");
    await list(p).getByRole("button",{name:/访谈记录/}).tap();
    await shown(p).getByRole("button",{name:/01:42/}).tap();
    assert.match(await shown(p).innerText(),/我得回列表看有没有交上去/);
    if(!await audioReady(p,engine))await verifyOriginal(p,"sample-a.wav",await fs.readFile(path.join(here,"sample-a.wav")));
    await close(p);
    await p.locator("#search").fill("");
    await nav(p,"画板");
    say("圈选与 Agent：只打包选中的两张卡片，拒绝越界改动，预览后更新原卡并保留可播放的来源");

    await button(p,"概览","#board-screen").tap();
    await button(p,"卡片","#sheet").tap();
    await shown(p).getByLabel("搜索卡片").fill("提纲");
    assert.equal(await shown(p).locator(".outline-item").count(),1);
    await shown(p).getByRole("button",{name:/访谈提纲/}).tap();
    assert.equal(await tile("l_11").getAttribute("class"),"flow-card is-focused");
    await button(p,"概览","#board-screen").tap();
    await button(p,"卡片","#sheet").tap();
    await capture(p,tag+"-outline");
    await close(p);

    // The five sample cards now fit above the bottom bar. Add rows to exercise a real scroll range.
    await p.evaluate(()=>{
      for(const text of ["第二轮观察","稍后核对数据","准备复测脚本","记录测试结论"]){
        const event=new Event("paste",{bubbles:true,cancelable:true});
        Object.defineProperty(event,"clipboardData",{value:{getData:()=>text}});
        document.querySelector("#board").dispatchEvent(event);
      }
    });
    await board.evaluate(el=>{el.scrollTop=0;});
    const unchanged=await order();
    const [sx,sy]=await pointOf(tile("e_13").locator(".card"));
    await touch.send("touchStart",[[sx,sy,1]]);
    await touch.send("touchMove",[[sx,sy-25,1]]);
    await p.waitForTimeout(520);
    assert.equal(await board.getAttribute("data-gesture"),"scroll");
    assert.equal(await board.locator(".is-held").count(),0);
    await touch.send("touchMove",[[sx,sy-95,1]]);
    await touch.send("touchEnd",[]);
    assert.ok(await board.evaluate(el=>el.scrollTop>0));
    assert.deepEqual(await order(),unchanged);
    assert.deepEqual(await selected(),[]);

    await board.evaluate(el=>{el.scrollTop=0;});
    const holdPoint=await pointOf(tile("l_11").locator(".card"));
    await touch.send("touchStart",[holdPoint]);
    await touch.send("touchStart",[holdPoint,[holdPoint[0]+18,holdPoint[1]+22,2]]);
    await p.waitForTimeout(520);
    assert.equal(await board.locator(".is-held").count(),0);
    await touch.send("touchEnd",[]);
    assert.ok(await shown(p).isHidden());

    await p.emulateMedia({reducedMotion:"no-preference"});
    await touch.send("touchStart",[holdPoint]);
    await tile("l_11").locator(".hold-meter").waitFor({state:"visible"});
    assert.equal(await tile("l_11").locator(".hold-meter").evaluate(el=>getComputedStyle(el,"::before").animationDuration),"0.32s");
    await p.waitForTimeout(105);
    assert.equal(await board.locator(".is-held").count(),0);
    await p.waitForFunction(()=>document.querySelector("#board").dataset.gesture==="hold");
    assert.equal(await tile("l_11").locator(".drag-hint").isVisible(),true);
    assert.equal(await tile("l_11").evaluate(el=>getComputedStyle(el).animationName),"card-lift");
    await capture(p,tag+"-hold");
    await touch.send("touchEnd",[]);
    await p.emulateMedia({reducedMotion:"reduce"});
    assert.ok(await shown(p).isHidden());
    assert.equal(await board.locator(".is-held").count(),0);
    assert.deepEqual(await order(),unchanged);

    await drag(tile("l_11").locator(".card"),tile("n_11"),true);
    assert.ok((await order()).indexOf("l_11")<(await order()).indexOf("n_11"));

    await drag(tile("l_11").locator("[data-link-port]"),tile("n_11"));
    assert.equal(await edge("l_11","n_11").count(),1);
    await tile("n_11").locator("[data-link-port]").tap();
    assert.equal(await board.getAttribute("data-mode"),"link");
    await tile("l_11").locator(".card").tap();
    assert.match(await p.locator("#toast").innerText(),/形成循环/);
    assert.equal(await edge("n_11","l_11").count(),0);
    await button(p,"退出选择或连线","#board-screen").tap();

    await tile("n_11").locator(".edge-junction").tap();
    assert.equal(await p.locator("#sheet-title").innerText(),"连线详情");
    await capture(p,tag+"-edge");
    await button(p,"更换终点","#sheet").tap();
    await tile("e_13").locator(".card").tap();
    assert.equal(await edge("l_11","e_13").count(),1);
    assert.equal(await edge("l_11","n_11").count(),0);
    assert.equal(await board.getAttribute("data-mode"),"idle");

    await tile("n_10").locator(".edge-junction").tap();
    assert.equal(await p.locator("#sheet-title").innerText(),"前置连线");
    await shown(p).getByRole("button",{name:"表单提交访谈",exact:true}).tap();
    await button(p,"移除连线","#sheet").tap();
    assert.equal(await edge("e_12","n_10").count(),0);
    await close(p);
    await boardMenu(p,"排序");
    await button(p,"撤销上次调整","#sheet").tap();
    assert.equal(await edge("e_12","n_10").count(),1);

    await tile("n_11").locator(".card").tap();
    await button(p,"卡片菜单","#sheet").tap();
    const priorIndex=(await order()).indexOf("n_11");
    await button(p,"下移","#sheet").tap();
    assert.equal((await order()).indexOf("n_11"),priorIndex+1);
    await boardMenu(p,"排序");
    await button(p,"按连线排序","#sheet").tap();
    assert.ok((await order()).indexOf("l_11")<(await order()).indexOf("e_13"));
    assert.ok((await order()).indexOf("e_12")<(await order()).indexOf("n_10"));

    const ordered=await order();
    await p.waitForFunction(()=>document.querySelector(".storage-label").textContent==="已保存在此浏览器");
    await p.reload();
    await ready(p);
    assert.deepEqual(await order(),ordered);
    assert.equal(await edge("l_11","e_13").count(),1);
    await nav(p,"列表");
    say("画板手势：直接圈选、直划滚动、长按反馈与拖动、连线图标与改线、撤销和刷新恢复");
  } finally{await touch.close();}
}

async function agentFlow(p,tag) {
  await nav(p,"设置");
  await button(p,"Agent 演示","#sheet").tap();
  await button(p,"连接「访谈示例」","#sheet").tap();
  assert.match(await shown(p).innerText(),/只读/);
  assert.equal(await p.locator("#agent-write").count(),0);
  await button(p,"读取大纲","#sheet").tap();
  assert.match(await p.locator(".codebox").innerText(),/outline 8/);
  await button(p,"断开连接","#sheet").tap();
  await p.getByLabel("卡片权限").selectOption("edit");
  await button(p,"连接「访谈示例」","#sheet").tap();
  await shown(p).getByLabel("搜索卡片").fill("结果页");
  await button(p,"搜索","#sheet").tap();
  await shown(p).getByRole("button",{name:/提交结果页/}).tap();
  assert.match(await shown(p).innerText(),/已提交/);
  await button(p,"返回上一级","#sheet").tap();
  await p.getByLabel("卡片内容").fill("访谈找到了提交反馈证据。");
  await button(p,"添加卡片","#sheet").tap();
  assert.match(await p.locator(".codebox").innerText(),/已写入/);
  await button(p,"添加卡片","#sheet").tap();
  assert.match(await p.locator(".codebox").innerText(),/已添加/);
  await p.getByLabel("卡片内容").fill("访谈更新了反馈证据。");
  await button(p,"保存更改","#sheet").tap();
  assert.match(await p.locator(".codebox").innerText(),/@2/);
  await capture(p,tag+"-agent");
  await button(p,"断开连接","#sheet").tap();
  assert.equal(await p.locator("#agent-write").count(),0);
  await close(p);
  await nav(p,"列表");
  await p.locator("#search").fill("访谈更新了反馈证据");
  assert.equal(await list(p).locator(".list-item").count(),1);
  await p.locator("#search").fill("");
  say("AI 授权模拟：只读、查找和打开原件、允许后写入、去重、编辑、断开及笔记列表可见");
  await switchTo(p,"P");
  await nav(p,"列表");
  assert.equal(await list(p).locator(".list-item").count(),4);
  assert.equal(await list(p).getByRole("button",{name:/AI 建议/}).count(),0);
  say("工作区：示例和自己的笔记分开，切换回来后写入与附件各自保留");
}

async function canvasFlow(p,engine,tag) {
  const board=p.locator("#board");
  await switchTo(p,"P");
  await nav(p,"画板");
  await addCardMenu(p,"文字卡片");
  await p.locator("#quick-body").fill("现场文字第一行\n下一次在这里回访。");
  await button(p,"添加","#quick-text").tap();
  const inline=board.getByRole("button",{name:/下一次在这里回访/});
  await inline.waitFor({state:"visible"});
  assert.equal(await p.locator("#editor-screen").isHidden(),true);
  await inline.tap();
  assert.match(await shown(p).locator(".read-copy").innerText(),/第一行\n下一次/);
  await close(p);
  await p.evaluate(()=>{
    const paste=new Event("paste",{bubbles:true,cancelable:true});
    Object.defineProperty(paste,"clipboardData",{value:{getData:()=>"贴到画板的复诊要点"}});
    document.querySelector("#board").dispatchEvent(paste);
  });
  await board.locator(".card").filter({hasText:"贴到画板的复诊要点"}).waitFor();
  await capture(p,tag+"-text");

  await addCardMenu(p,"导入到画板");
  await shown(p).locator('input[type="file"]').setInputFiles({name:"preview.mp4",mimeType:"video/mp4",buffer:clip});
  await shown(p).getByLabel("标题（选填）").fill("现场视频");
  await button(p,"导入","#sheet").tap();
  const videoTile=board.locator('.card[data-kind="video"]');
  await videoTile.tap();
  await p.waitForFunction(()=>document.querySelector("video")?.readyState>=1||document.querySelector(".media-message")?.textContent);
  const playable=await p.locator("video").evaluate(el=>el.readyState>=1);
  if(playable){
    await p.locator("video").evaluate(el=>el.play());
    await p.waitForFunction(()=>document.querySelector("video")?.currentTime>.08);
  }else assert.ok(engine==="WebKit"&&process.platform==="win32","Expected in-page video playback");
  await verifyOriginal(p,"preview.mp4",clip);
  await close(p);
  say("视频：导入后在画板打开，"+(playable?"实际播放并校验原件下载":"在 Windows WebKit 用字节一致的原件下载"));

  await addCardMenu(p,"卡片类型…");
  await button(p,"导入卡片 JSON","#sheet").tap();
  await shown(p).getByLabel("JSON 文件").setInputFiles(path.join(here,"../../examples/site-visit-card.json"));
  await button(p,"导入","#sheet").tap();
  await button(p,"现场记录卡","#sheet").tap();
  await shown(p).getByLabel("标题").fill("车站现场记录");
  await shown(p).getByLabel("正文（Markdown）").fill("现场判断 **入口方向**，需要回看。");
  await shown(p).getByLabel("观察",{exact:true}).fill("入口路牌挡住了指示（草稿）");
  await close(p);
  await p.waitForFunction(async()=> (await uiStorage.listUI("custom:")).some(item=>item?.content?.title==="车站现场记录"));
  await p.reload();
  await ready(p);
  await addCardMenu(p,"卡片类型…");
  await button(p,"现场记录卡","#sheet").tap();
  await p.waitForFunction(()=>document.querySelector("#form-error")?.textContent.includes("已恢复未保存的草稿"));
  assert.equal(await shown(p).getByLabel("观察",{exact:true}).inputValue(),"入口路牌挡住了指示（草稿）");
  assert.equal(await shown(p).getByLabel("正文（Markdown）").inputValue(),"现场判断 **入口方向**，需要回看。");
  await shown(p).getByLabel("观察",{exact:true}).fill("入口路牌挡住了指示");
  await shown(p).getByLabel("优先级").fill("2");
  await shown(p).getByLabel("参考地址").fill("https://example.org/location");
  await shown(p).getByLabel("现场照片").selectOption({label:"工单截图"});
  await button(p,"保存","#sheet").tap();
  const custom=board.locator('.card[data-kind="custom"]');
  assert.match(await custom.innerText(),/入口路牌挡住了指示/);
  await capture(p,tag+"-custom");
  await custom.tap();
  assert.equal(await shown(p).locator(".read-copy.markdown strong").innerText(),"入口方向");
  await button(p,"编辑","#sheet").tap();
  await shown(p).getByLabel("正文（Markdown）").fill("结论已复核：**指示牌需要移动**。");
  await button(p,"保存","#sheet").tap();
  await custom.tap();
  assert.equal(await shown(p).locator(".read-copy.markdown strong").innerText(),"指示牌需要移动");
  await button(p,"编辑","#sheet").tap();
  await shown(p).getByLabel("观察",{exact:true}).fill("Agent 更新前的本地草稿");
  await close(p);
  await p.waitForFunction(async()=> (await uiStorage.listUI("custom:")).some(item=>item?.content?.fields?.finding==="Agent 更新前的本地草稿"));
  await p.reload();
  await ready(p);
  await custom.tap();
  await button(p,"编辑","#sheet").tap();
  await p.waitForFunction(()=>document.querySelector("#form-error")?.textContent.includes("已恢复未保存的草稿"));
  assert.equal(await shown(p).getByLabel("观察",{exact:true}).inputValue(),"Agent 更新前的本地草稿");
  await shown(p).getByLabel("观察",{exact:true}).fill("草稿恢复后核对完成");
  await button(p,"保存","#sheet").tap();
  await custom.filter({hasText:"草稿恢复后核对完成"}).waitFor();
  assert.match(await custom.innerText(),/草稿恢复后核对完成/);
  const staleCardId=await custom.getAttribute("data-id");
  await custom.tap();
  await button(p,"编辑","#sheet").tap();
  await shown(p).getByLabel("观察",{exact:true}).fill("旧版本待恢复的草稿");
  await close(p);
  await p.waitForFunction(async()=> (await uiStorage.listUI("custom:")).some(item=>item?.card_id&&item?.content?.fields?.finding==="旧版本待恢复的草稿"));
  const staleDraftId=await p.evaluate(async cardId=>(await uiStorage.listUI("custom:")).find(item=>item?.card_id===cardId&&item?.content?.fields?.finding==="旧版本待恢复的草稿")?.draft_id,staleCardId);
  assert.ok(staleDraftId);
  await p.evaluate(async cardId=>{
    const scope=model.boards[model.current], record=scope.cards.find(item=>item.id===cardId);
    M.saveCustom(scope,record.type,record.title,{...record.values,finding:"Agent 后续版本"},record,record.body);
    if(!await save())throw new Error("Could not persist simulated concurrent Agent edit");
    const older=(await uiStorage.listUI("custom:")).find(item=>item?.card_id===cardId&&item?.content?.fields?.finding==="旧版本待恢复的草稿");
    const data={libraryId:model.library.id,boardId:model.current,id:cardId,key:record.type,baseRev:record.rev};
    data.draftId=customDraftId(data);
    await uiStorage.writeUI(customDraftKey(data),older);
  },staleCardId);
  await p.reload();
  await ready(p);
  const updatedCard=board.locator('.card[data-kind="custom"]');
  await updatedCard.tap();
  await button(p,"编辑","#sheet").tap();
  await p.waitForFunction(()=>document.querySelector(".custom-draft-message"));
  assert.equal(await shown(p).getByLabel("观察",{exact:true}).inputValue(),"Agent 后续版本",
    "A custom draft with a mismatched base revision must not overwrite the latest field value.");
  await button(p,"用旧草稿新建卡片","#sheet").tap();
  await p.waitForFunction(()=>document.querySelector("#form-error")?.textContent.includes("旧版本草稿已恢复"));
  assert.equal(await shown(p).getByLabel("观察",{exact:true}).inputValue(),"旧版本待恢复的草稿");
  await button(p,"保存","#sheet").tap();
  await p.waitForFunction(()=>document.querySelectorAll('#board .card[data-kind="custom"]').length===2);
  await p.waitForFunction(async draftId=>!(await uiStorage.listUI("custom:")).some(item=>item?.draft_id===draftId),staleDraftId);
  const customCards=board.locator('.card[data-kind="custom"]');
  assert.equal(await customCards.count(),2);
  assert.equal(await customCards.filter({hasText:"Agent 后续版本"}).count(),1);
  assert.equal(await customCards.filter({hasText:"旧版本待恢复的草稿"}).count(),1);
  await customCards.filter({hasText:"Agent 后续版本"}).tap();
  await button(p,"勾选","#sheet").tap();
  assert.equal(await button(p,"取消勾选","#sheet").count(),1);
  await shown(p).getByRole("button",{name:/工单截图/}).tap();
  await shown(p).locator("img").evaluate(img=>img.decode());
  await close(p);
  const download=p.waitForEvent("download");
  await button(p,"文件菜单","#board-screen").tap();
  await button(p,"导出…","#sheet").tap();
  await button(p,"画板包（JSON）","#sheet").tap();
  await close(p);
  const bundle=JSON.parse(await fs.readFile(await (await download).path(),"utf8"));
  assert.equal(bundle.version,2);
  const item=bundle.board.cards.find(item=>item.title==="车站现场记录");
  assert.equal(item.values.verified,true);
  assert.equal(item.values.score,2);
  assert.equal(item.type,"local.site-visit@1");
  assert.equal(item.body,"结论已复核：**指示牌需要移动**。");
  assert.equal(item.values.finding,"Agent 后续版本");
  assert.deepEqual(Object.keys(bundle.board.layout[item.id]).sort(),["width","x","y"]);
  assert.ok(bundle.board.flow.order.includes(item.id));
  assert.equal(Object.hasOwn(item,"x"),false);
  assert.equal(bundle.board.cards.filter(item=>item.assetId).length,Object.keys(bundle.board.assets).length);
  await close(p);
  await p.reload();
  await ready(p);
  await nav(p,"列表");
  await p.locator("#search").fill("Agent 后续版本");
  assert.equal(await list(p).getByRole("button",{name:/车站现场记录/}).count(),1);
  await p.locator("#search").fill("旧版本待恢复的草稿");
  assert.equal(await list(p).getByRole("button",{name:/车站现场记录/}).count(),1);
  say("Canvas 数据：直接放文字，导入类型，原件引用和勾选状态可导出，刷新后还能按自定义字段搜索");
}

async function analysisFlow(p,tag) {
  await switchTo(p,"A");
  await nav(p,"画板");
  const root=shown(p), boardButton=(label)=>button(p,label,"#board-screen");
  const sheetButton=(label)=>button(p,label,"#sheet");
  const open=()=>boardButton("概览").tap();
  await open();
  assert.equal(await root.locator(".takeaways li").count(),3);
  const tabs=root.locator(".insight-views");
  await root.evaluate(el=>Promise.all(el.getAnimations().map(animation=>animation.finished)));
  const tabsY=(await tabs.boundingBox()).y;
  await capture(p,tag+"-keypoints");
  const disclosure=root.locator(".takeaways details").first();
  await disclosure.locator("summary").tap();
  const firstSource=disclosure.getByRole("button").first();
  const sourceName=await firstSource.innerText();
  await firstSource.tap();
  await root.getByRole("button",{name:"返回上一级"}).tap();
  assert.ok(await disclosure.evaluate(el=>el.open));
  assert.equal(await p.locator(":focus").innerText(),sourceName);
  await sheetButton("主题").tap();
  assert.ok(Math.abs((await tabs.boundingBox()).y-tabsY)<1);
  assert.ok((await root.locator(".mind-branch").count())>=2);
  await capture(p,tag+"-mindmap");
  await root.locator(".mind-map [data-act=outline-preview]").first().tap();
  assert.ok(await root.isVisible());
  await root.getByRole("button",{name:"返回上一级"}).tap();
  assert.equal(await root.locator('[data-view="map"]').getAttribute("aria-pressed"),"true");
  await sheetButton("流程").tap();
  await root.locator("#workflow-focus").selectOption("n_10");
  assert.ok(await root.locator(".workflow-focus [data-id=e_12]").count()>0);
  assert.ok(Math.abs((await tabs.boundingBox()).y-tabsY)<1);
  assert.equal(await root.locator('[data-act="preview-source"][data-id="e_12"]').count(),1);
  assert.equal(await root.locator('[data-act="preview-source"][data-id="e_13"]').count(),1);
  await capture(p,tag+"-workflow");
  await root.locator('[data-act="preview-source"][data-id="e_12"]').tap();
  await root.locator("audio.audio-view").waitFor();
  await root.getByRole("button",{name:"返回上一级"}).tap();
  assert.equal(await root.locator("#workflow-focus").inputValue(),"n_10");

  await close(p);
  await boardButton("文件菜单").tap();
  assert.deepEqual(await root.locator(".menu-item").allTextContents(),["重命名","移动到…","导出…","移到回收站"]);
  await capture(p,tag+"-file-menu");
  await sheetButton("导出…").tap();
  const pdfDownload=p.waitForEvent("download");
  await sheetButton("画板速览（PDF）").tap();
  const pdf=await fs.readFile(await (await pdfDownload).path());
  assert.match(pdf.toString("latin1",0,1024),/^%PDF-1\.4\n[\s\S]*\/Type \/Pages \/Count [1-9]/);
  assert.ok(pdf.includes(Buffer.from("/ActualText <FEFF")),"the PDF must include its Unicode text layer");
  assert.ok(pdf.length>15000);
  if(process.env.SAGER_SHOTS)await fs.writeFile(path.join(process.env.SAGER_SHOTS,tag+"-report.pdf"),pdf);

  await close(p);
  await open();
  await sheetButton("用 AI 分析").tap();
  const packetDownload=p.waitForEvent("download");
  await sheetButton("导出给 AI").tap();
  const packet=JSON.parse(await fs.readFile(await (await packetDownload).path(),"utf8"));
  assert.equal(packet.format,"sagernote.context");
  assert.equal(packet.resultSchema.properties.format.const,"sagernote.insight");
  assert.ok(packet.cards.length<=28);
  const ref=packet.cards[0].ref;
  const result={format:"sagernote.insight",version:1,basis:packet.basis,
    takeaways:[{title:"先解决确认成本",text:"让用户完成提交后能直接看到可信的状态。",sources:[ref]}],
    branches:[{title:"状态反馈",sources:[ref]}],presentation:{view:"map",reason:"需要比较不同主题的来源。"}};
  const input=root.getByLabel("或粘贴 JSON");
  await input.fill(JSON.stringify({...result,branches:[{title:"虚构",sources:["missing@1"]}]}));
  await sheetButton("预览分析").tap();
  assert.match(await p.locator("#form-error").innerText(),/未导出的来源/);
  await input.fill(JSON.stringify(result));
  await sheetButton("预览分析").tap();
  assert.equal(await p.locator("#sheet-title").innerText(),"预览分析");
  assert.match(await root.innerText(),/先解决确认成本/);
  await capture(p,tag+"-ai-review");
  await sheetButton("采用分析").tap();
  assert.match(await root.innerText(),/AI 分析 · 已采用/);
  await p.waitForFunction(()=>document.querySelector(".storage-label").textContent==="已保存在此浏览器");
  await p.reload();await ready(p);await open();
  assert.match(await root.innerText(),/先解决确认成本/);
  await sheetButton("看主题").tap();
  assert.match(await root.locator(".mind-branch").innerText(),/状态反馈/);
  await close(p);

  await addCardMenu(p,"文字卡片");
  await p.locator("#quick-body").fill("这张卡会刷新分析依据。");
  await button(p,"添加","#quick-text").tap();
  await open();
  assert.match(await root.innerText(),/画板已更新，以下分析基于旧版本/);
  assert.equal(await sheetButton("看主题").count(),0);
  await close(p);
  say("多视图大纲：要点回查、思维导图、真实依赖流程、PDF 文件、AI JSON 预览采用、刷新和过期回退");
}

async function elementFlow(p,tag) {
  await switchTo(p,"P");
  await nav(p,"画板");
  const root=shown(p), sheetButton=(label)=>button(p,label,"#sheet");
  const prepare=async data=>{
    await addCardMenu(p,"卡片类型…");
    await sheetButton("导入卡片 JSON").tap();
    if(data)await root.getByLabel("或粘贴 JSON").fill(JSON.stringify(data));
    else await root.getByLabel("JSON 文件").setInputFiles(path.join(here,"../../examples/decision-element.json"));
    await sheetButton("导入").tap();
  };
  await prepare();
  await root.getByRole("heading",{name:"预览卡片",exact:true}).waitFor();
  assert.equal(await p.locator("#sheet-title").innerText(),"预览卡片");
  const colored=p.locator('.flow-card[data-accent="cyan"] .card');
  assert.equal(await colored.count(),0);
  await sheetButton("添加到画板").tap();
  assert.match(await colored.innerText(),/提供回看记录的入口/);
  await capture(p,tag+"-element");
  await colored.tap();
  assert.equal(await root.locator(".value-list li").count(),2);
  const pending=p.waitForEvent("download");
  await sheetButton("导出卡片 JSON").tap();
  const outgoing=JSON.parse(await fs.readFile(await (await pending).path(),"utf8"));
  assert.equal(outgoing.target.rev,1);
  await close(p);

  outgoing.type.version=2;
  outgoing.type.presentation={accent:"mint",preview:["criteria","status"]};
  outgoing.card.title="优化后的提交反馈";
  outgoing.card.values.status="已决定";
  await prepare(outgoing);
  await sheetButton("更新卡片").tap();
  const revised=p.locator('.flow-card[data-accent="mint"] .card');
  assert.match(await revised.innerText(),/优化后的提交反馈/);
  await prepare(outgoing);
  assert.match(await p.locator("#form-error").innerText(),/原卡或版本已变化/);
  await close(p);
  await p.waitForFunction(()=>document.querySelector(".storage-label").textContent==="已保存在此浏览器");
  await p.reload();await ready(p);
  assert.match(await revised.innerText(),/已决定/);
  say("自定义元素：导入、预览、主题字段渲染、导出给 Agent、升版更新、阻止旧版本覆盖和刷新保留");
}

async function markdownFlow(p,tag) {
  await switchTo(p,"P");
  await nav(p,"画板");
  const title="客户访谈笔记", editor=p.locator("#editor-screen"), reader=shown(p);
  const editButton=label=>button(p,label,"#editor-screen");
  const note=p.locator('.flow-card').filter({has:p.getByText(title,{exact:true})});
  const text=editor.getByLabel("正文",{exact:true});
  const raw=["    第一段代码", "", "## 行动清单", "", "- [x] 保留原始反馈", "- [ ] 核对来源", "",
    "| 阶段 | 要点 |", "| --- | --- |", "| 一 | 逐步核实 |", "", "> 记录原话。", "", "`context` 与粗体词。", "",
    "[规范](https://example.org/spec) [屏蔽地址](javascript:alert(1))", "", "![参考图](https://example.org/picture.png)", "",
    '<span data-md-raw="true">原始标签</span>', "", Array.from({length:12},(_,i)=>`第 ${i+1} 段。`).join("\n\n"), ""].join("\n");
  await addCardMenu(p,"写笔记");
  await p.getByLabel("标题",{exact:true}).fill(title);
  await text.fill(raw);
  const mobileEditor=await text.boundingBox();
  assert.ok(mobileEditor.height>300&&mobileEditor.height<600,"The mobile Markdown source should grow to a readable height, then keep long text scrollable.");
  await text.fill("- [x] 完成");
  await text.press("End");await text.press("Enter");await text.type("下一步");
  await text.press("Enter");await text.press("Enter");
  assert.equal(await text.inputValue(),"- [x] 完成\n- [ ] 下一步\n\n","Enter continues a Markdown task with a fresh unchecked marker, and an empty item exits the list.");
  await text.fill("第一行\n第二行");
  await text.evaluate(el=>el.setSelectionRange(0,el.value.length));
  await text.press("Tab");
  assert.equal(await text.inputValue(),"  第一行\n  第二行","Tab should indent selected Markdown lines.");
  await text.press("Shift+Tab");
  assert.equal(await text.inputValue(),"第一行\n第二行","Shift+Tab should remove the editor indentation.");
  await text.fill(raw);
  await text.evaluate(el=>{
    const start=el.value.indexOf("粗体词");
    el.setSelectionRange(start,start+3);
  });
  await editButton("粗体").tap();
  const formatted=raw.replace("粗体词","**粗体词**");
  assert.equal(await text.inputValue(),formatted);
  const selection=()=>text.evaluate(el=>[el.selectionStart,el.selectionEnd]);
  const caret=await selection();
  await capture(p,tag+"-markdown-editor");
  await editButton("预览").tap();
  assert.ok(await text.isHidden());
  const preview=p.locator("#draft-body");
  assert.equal(await preview.locator("h2").innerText(),"行动清单");
  assert.equal(await preview.locator("strong").innerText(),"粗体词");
  assert.equal(await preview.locator("pre code").innerText(),"第一段代码\n");
  assert.equal(await preview.locator("input[type=checkbox][disabled]").count(),2);
  assert.equal(await preview.locator("input:checked").count(),1);
  assert.equal(await preview.locator("td").count(),2);
  assert.equal(await preview.getByRole("link",{name:"规范"}).getAttribute("rel"),"noopener noreferrer");
  assert.equal(await preview.getByRole("link",{name:"屏蔽地址"}).count(),0);
  assert.equal(await preview.locator("[data-md-raw],img").count(),0);
  assert.match(await preview.innerText(),/原始标签/);
  await capture(p,tag+"-markdown-preview");
  await editButton("编辑").tap();
  assert.equal(await text.inputValue(),formatted);
  assert.deepEqual(await selection(),caret);
  await editButton("预览").tap();
  await editButton("保存").tap();
  await editor.waitFor({state:"hidden"});
  assert.ok(await editor.isHidden());
  await note.locator(".card").tap();
  await reader.locator(".read-copy strong").waitFor();
  assert.equal(await p.locator("#sheet-title").innerText(),title);
  assert.ok(await editor.isHidden());
  await capture(p,tag+"-markdown-reader");

  await reader.evaluate(el=>{el.scrollTop=el.scrollHeight;});
  const sticky=await reader.evaluate(el=>[el.scrollTop,el.querySelector("#reader-edit").getBoundingClientRect().top-el.getBoundingClientRect().top]);
  assert.ok(sticky[0]>100&&sticky[1]>=0&&sticky[1]<42);
  await button(p,"编辑","#sheet").tap();
  await text.waitFor();
  assert.equal(await text.inputValue(),formatted);
  await text.fill(formatted+"\n**改好的句子**\n");
  await editButton("保存").tap();
  await p.waitForFunction(()=>document.querySelector("#sheet .read-copy")?.textContent.includes("改好的句子"));
  assert.match(await reader.locator(".read-copy").innerText(),/改好的句子/);
  assert.ok(await editor.isHidden());
  await close(p);

  await boardMenu(p,"展开文字");
  assert.match(await note.locator(".board-note-text").innerText(),/改好的句子/);
  assert.ok(await p.locator(".board-note-text").count()>1);
  assert.ok(await reader.isHidden());
  assert.equal(await p.locator("#board").evaluate(el=>el.scrollWidth-el.clientWidth),0);
  await capture(p,tag+"-expanded-notes");
  await boardMenu(p,"收起文字");
  assert.equal(await p.locator(".board-note-text").count(),0);
  await p.waitForFunction(()=>document.querySelector(".storage-label").textContent==="已保存在此浏览器");
  await p.reload();
  await ready(p);
  await nav(p,"列表");
  await list(p).getByRole("button",{name:new RegExp(title)}).tap();
  assert.match(await reader.locator(".read-copy").innerText(),/改好的句子/);
  await close(p);
  say("Markdown：画板一键展开，单次打开阅读，固定编辑入口，原文和预览来回切换，安全渲染与原样保存");
}

async function libraryFlow(p,tag){
  const root=shown(p), action=name=>button(p,name,"#sheet");
  const open=()=>nav(p,"资料库");
  const library=p.locator("#library-screen");
  const rowFor=name=>library.locator(".library-item").filter({hasText:name});
  const libraryMenu=()=>button(p,"资料库菜单","#library-screen").tap();
  const manage=name=>button(p,"管理「"+name+"」","#library-screen").tap();
  const search=p.locator("#library-search");
  async function create(label,name){
    await addCardMenu(p,label);
    await root.getByLabel("名称",{exact:true}).fill(name);
    await action("创建").tap();
  }
  await open();
  await create("文件夹","客户研究");
  await create("文件夹","一季度");
  await create("文档","访谈结论");
  await p.getByRole("textbox",{name:"正文",exact:true}).fill("## 结论\n\n复核访谈原件与发布记录。");
  await button(p,"保存","#editor-screen").tap();
  await root.locator(".read-copy h2").waitFor();
  assert.match(await root.innerText(),/复核访谈原件/);
  await close(p);
  await open();
  await create("画板","迭代路线");
  assert.equal(await p.locator("#board-title").innerText(),"迭代路线");
  await addCardMenu(p,"文字卡片");
  await p.locator("#quick-body").fill("路线卡片内容已保存");
  await button(p,"添加","#quick-text").tap();
  await open();
  await addCardMenu(p,"导入文件");
  const binary=Buffer.from("record,case\n001,test\n");
  await root.getByLabel("文件",{exact:true}).setInputFiles({name:"采访附件.csv",mimeType:"text/csv",buffer:binary});
  await action("导入").tap();
  await action("下载原文件").waitFor();
  await verifyOriginal(p,"采访附件.csv",binary);
  await close(p);

  await open();
  await capture(p,tag+"-library-folder");
  await manage("访谈结论");
  await action("标签").tap();
  await root.getByLabel("标签",{exact:true}).fill("研究证据");
  await action("保存").tap();
  await manage("访谈结论");
  await action("移动到…").tap();
  await root.getByLabel("文件夹").selectOption({label:"客户研究"});
  await action("移动").tap();
  await search.fill("研究证据");
  assert.equal(await rowFor("访谈结论").count(),1);
  await manage("访谈结论");
  await action("移到回收站").tap();
  await action("移到回收站").tap();
  await search.fill("研究证据");
  assert.equal(await rowFor("访谈结论").count(),0);
  await libraryMenu();await action("回收站").tap();
  assert.equal(await root.locator(".library-item").filter({hasText:"访谈结论"}).count(),1);
  await action("恢复").tap();
  await close(p);
  await search.fill("研究证据");
  assert.equal(await rowFor("访谈结论").count(),1);
  await capture(p,tag+"-library-search");
  await libraryMenu();await action("备份与恢复").tap();
  await capture(p,tag+"-library-backup");
  const pending=p.waitForEvent("download");
  await action("导出 JSON").tap();
  const file=await pending, backup=await fs.readFile(await file.path());
  const bundle=JSON.parse(backup);
  assert.equal(bundle.format,"sagernote.library");
  const attachment=Object.values(bundle.state.library.entries).find(item=>item.name==="采访附件.csv");
  assert.deepEqual(Buffer.from(bundle.state.boards[attachment.id].assets[attachment.primary].dataUrl.split(",")[1],"base64"),binary);
  await root.getByLabel("备份或画板包").setInputFiles({name:"library.sager.json",mimeType:"application/json",buffer:backup});
  await action("预览恢复").tap();
  await action("恢复到新文件夹").tap();
  await search.fill("研究证据");
  assert.equal(await rowFor("访谈结论").count(),2);
  assert.match(await library.locator("#library-items").innerText(),/恢复的资料库/);

  const bundlePending=p.waitForEvent("download");
  await button(p,"资料库菜单","#library-screen").tap();
  await action("备份与恢复").tap();
  await button(p,"导出完整资料包","#sheet").tap();
  const bundleFile=await bundlePending, bundleBytes=await fs.readFile(await bundleFile.path());
  const inspected=await p.evaluate(encoded=>{
    const binary=atob(encoded), bytes=Uint8Array.from(binary,character=>character.charCodeAt(0));
    const entries=window.fflate.unzipSync(bytes), manifest=JSON.parse(new TextDecoder().decode(entries["manifest.json"]));
    return {names:Object.keys(entries).sort(),format:manifest.format,version:manifest.version,
      sidecars:Object.values(manifest.library.state.boards).flatMap(board=>Object.values(board.assets||{}))
        .filter(asset=>asset.storage==="sidecar").map(asset=>({filename:asset.filename,sha256:asset.sha256})),
      descriptors:manifest.assets.length};
  },bundleBytes.toString("base64"));
  assert.equal(inspected.format,"sagernote.bundle");
  assert.equal(inspected.version,1);
  assert.equal(inspected.descriptors,inspected.sidecars.length,"each sidecar attachment has one manifest entry");
  const duplicateCsv=inspected.sidecars.filter(asset=>asset.filename==="采访附件.csv");
  assert.equal(duplicateCsv.length,2,"the original and restored CSV are both preserved");
  assert.equal(new Set(duplicateCsv.map(asset=>asset.sha256)).size,1,"identical CSV bytes share one attachment member");
  assert.equal(inspected.names.filter(name=>name.startsWith("assets/")).length,
    new Set(inspected.sidecars.map(asset=>asset.sha256)).size,"each distinct attachment is stored once");
  const corruptResult=await p.evaluate(async encoded=>{
    const binary=atob(encoded), bytes=Uint8Array.from(binary,character=>character.charCodeAt(0));
    const members=window.fflate.unzipSync(bytes), asset=Object.keys(members).find(name=>name.startsWith("assets/"));
    members[asset][0]^=1;
    try{await window.SagerBundle.unpack(new File([window.fflate.zipSync(members,{level:0})],"corrupt.sager.bundle"));return "";}
    catch(error){return error.message;}
  },bundleBytes.toString("base64"));
  assert.match(corruptResult,/摘要校验/);
  const traversalResult=await p.evaluate(async()=>{
    const archive=window.fflate.zipSync({"manifest.json":new TextEncoder().encode("{}"),"../outside":new Uint8Array([1])});
    try{await window.SagerBundle.unpack(new File([archive],"unsafe.sager.bundle"));return "";}
    catch(error){return error.message;}
  });
  assert.match(traversalResult,/路径/);
  const beforeBundleImport=await rowFor("访谈结论").count();
  await p.locator("#library-restore-form [name=file]").setInputFiles({name:"SagerNote.sager.bundle",mimeType:"application/zip",buffer:bundleBytes});
  await button(p,"预览恢复","#sheet").tap();
  await p.waitForFunction(()=>document.querySelector("#sheet-body")?.innerText.includes("恢复到新文件夹")||
    Boolean(document.querySelector("#form-error")?.textContent),null,{timeout:60000});
  const restorePreview=await p.locator("#sheet").innerText();
  if(!/恢复到新文件夹/.test(restorePreview))throw new Error("Bundle preview failed: "+await p.locator("#form-error").innerText());
  await button(p,"恢复到新文件夹","#sheet").tap();
  await search.fill("研究证据");
  assert.equal(await rowFor("访谈结论").count(),beforeBundleImport*2,"bundle import restores a new copy without replacing the library");

  await p.waitForFunction(()=>document.querySelector(".storage-label").textContent==="已保存在此浏览器");
  await p.reload();await ready(p);
  await action("下载原文件").waitFor();
  await close(p);await open();
  await search.fill("研究证据");
  assert.equal(await rowFor("访谈结论").count(),beforeBundleImport*2);
  say("资料库：多层目录、独立画板与 Markdown 文档、原件、标签、移动、回收恢复、完整备份和刷新验证");
}

async function localRecoveryFlow(p,context){
  const top=page=>nav(page,"资料库");
  await p.locator("#library-search").fill("研究证据");
  const expectedResearchCount=await p.locator("#library-screen .library-item").filter({hasText:"访谈结论"}).count();
  async function folderForm(page,name){
    await top(page);
    await addCardMenu(page,"文件夹");
    await shown(page).getByLabel("名称",{exact:true}).fill(name);
  }
  const second=await context.newPage();
  await second.goto(p.url());await ready(second);
  try{
    await close(second);
    await folderForm(second,"过期页面的更改");
    await folderForm(p,"并发写入依旧安全");
    await button(p,"创建","#sheet").tap();
    await p.waitForFunction(()=>document.querySelector(".storage-label").textContent==="已保存在此浏览器");
    await button(second,"创建","#sheet").tap();
    await second.waitForFunction(()=>document.querySelector(".storage-label").textContent==="更改未保存");
  }finally{await second.close();}
  const sidecarStorage=await p.evaluate(()=>new Promise((resolve,reject)=>{
    const open=indexedDB.open("sagernote-mobile-web",2);
    open.onerror=()=>reject(open.error);
    open.onsuccess=()=>{
      const db=open.result, tx=db.transaction(["boards","assets"],"readwrite");
      const state=tx.objectStore("boards").get("current");
      const keys=tx.objectStore("assets").getAllKeys(), values=tx.objectStore("assets").getAll();
      tx.objectStore("boards").put(null,"current");
      tx.oncomplete=()=>{
        const refs=Object.values(state.result?.boards||{}).flatMap(board=>Object.values(board.assets||{}))
          .filter(asset=>asset.storage==="sidecar");
        const blobs=new Map(keys.result.map((key,index)=>[key,values.result[index]]));
        const portable=refs.every(asset=>asset.dataUrl===undefined&&asset.blob===undefined&&/^[a-f0-9]{64}$/.test(asset.sha256||""));
        const available=refs.every(asset=>{
          const stored=blobs.get(asset.sha256);
          return (stored instanceof Uint8Array&&stored.byteLength===asset.byteSize)||
            (stored instanceof ArrayBuffer&&stored.byteLength===asset.byteSize)||
            (stored instanceof Blob&&stored.size===asset.byteSize);
        });
        db.close();resolve({refs:refs.length,portable,available});
      };
      tx.onerror=()=>reject(tx.error);
    };
  }));
  assert.ok(sidecarStorage.refs>0,"Browser libraries should persist attachments by content hash.");
  assert.equal(sidecarStorage.portable,true,"The saved library index should contain sidecar metadata without Base64 or Blob payloads.");
  assert.equal(sidecarStorage.available,true,"Each live sidecar reference should resolve to matching binary data in IndexedDB.");
  await p.reload();await ready(p);
  assert.match(await p.locator("#toast").textContent(),/恢复点/);
  assert.match(await p.locator("#board-title").innerText(),/采访附件\.csv/);
  await close(p);await top(p);
  await p.locator("#library-search").fill("研究证据");
  assert.equal(await p.locator("#library-screen .library-item").filter({hasText:"访谈结论"}).count(),expectedResearchCount);
  assert.equal(await p.locator("#library-screen .library-item").filter({hasText:"过期页面的更改"}).count(),0);
  say("本地存储：两个页面并发保存，阻止旧页面覆盖，当前记录损坏后自动打开最近有效恢复点");
}

async function suite(browser,engine,url,transport) {
  const context=await browser.newContext({...devices["iPhone 13"],acceptDownloads:true,reducedMotion:"reduce"});
  const p=await context.newPage();
  p.setDefaultTimeout(16000);
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  p.on("console",m=>{
    if(m.type()!=="error")return;
    const message=m.text();
    const nativeWebKitMediaPlacard=/^Button failed to load, iconName = (?:invalid|pip|airplay)-placard, layoutTraits = \[MacOSLayoutTraits Inline\], src = blob:(?:null\/|https?:\/\/127\.0\.0\.1:\d+\/)[^\s]+$/.test(message);
    if(engine!=="WebKit"||!nativeWebKitMediaPlacard)errors.push(message);
  });
  p.on("request",req=>{
    const target=new URL(req.url());
    if(/^https?:$/.test(target.protocol)&&target.origin!==new URL(url).origin)errors.push(req.url());
  });
  try{
    await p.goto(url);
    await ready(p);
    assert.equal(await p.locator("#board-title").innerText(),"我的画板");
    await switchTo(p,"A");
    assert.equal(await p.locator("#board-screen").isVisible(),true);
    assert.equal(await p.locator("#startup").isHidden(),true);
    const tag=engine.toLowerCase()+"-"+transport;
    await noteFlow(p,tag);
    await mediaFlow(p,engine,tag);
    await boardFlow(p,context,engine,tag);
    await agentFlow(p,tag);
    await canvasFlow(p,engine,tag);
    await analysisFlow(p,tag);
    await elementFlow(p,tag);
    await markdownFlow(p,tag);
    await libraryFlow(p,tag);
    await localRecoveryFlow(p,context);
    assert.deepEqual(errors,[]);
    console.log(engine+" ✓ "+transport+" · canvas and notes workflows complete");
  }catch(e){await capture(p,engine.toLowerCase()+"-"+transport+"-failure").catch(()=>{});throw e;}
  finally{await context.close();}
}

async function main() {
  const alone=await fs.mkdtemp(path.join(os.tmpdir(),"sagernote-alone-"));
  const entry=path.join(alone,"SagerNote.html");
  const body=await fs.readFile(path.join(here,"index.html"));
  await fs.writeFile(entry,body);
  const server=http.createServer((req,res)=>{
    if(req.url==="/favicon.ico"){res.writeHead(204);res.end();return;}
    if(req.url!=="/"){res.writeHead(404);res.end();return;}
    res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});
    res.end(body);
  });
  await new Promise((resolve,reject)=>server.once("error",reject).listen(0,"127.0.0.1",resolve));
  try{
    const addr="http://127.0.0.1:"+server.address().port+"/";
    const specs=[["Chromium",chromium],["WebKit",webkit]].filter(([name])=>!process.env.SAGER_ENGINE||process.env.SAGER_ENGINE===name);
    for(const [name,engine] of specs) {
      const options=name==="Chromium"&&process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{};
      const browser=await engine.launch(options);
      try {
        await suite(browser,name,pathToFileURL(entry).href,"file");
        await suite(browser,name,addr,"http");
        const disabled=await browser.newPage({javaScriptEnabled:false});
        await disabled.goto(pathToFileURL(entry).href);
        assert.match(await disabled.locator("#startup").innerText(),/此预览未运行 JavaScript/);
        await disabled.close();
      }finally{await browser.close();}
    }
  }finally {
    await new Promise(resolve=>server.close(resolve));
    await fs.unlink(entry);
    await fs.rmdir(alone);
  }
}

main().catch(e=>{console.error(e);process.exitCode=1;});
