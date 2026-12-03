"use strict";

// Run against the bundled standalone page. Playwright is only a development dependency.
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit, devices } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const here = __dirname;
const clip = Buffer.from("AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAANebW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAAlgAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAol0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAAlgAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAACAAAAAYAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAJYAAAQAAABAAAAAAIBbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAAAoAAAAGABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABrG1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAWxzdGJsAAAAwHN0c2QAAAAAAAAAAQAAALBhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAACAAGABIAAAASAAAAAAAAAABFUxhdmM2MS4xOS4xMDAgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAANmF2Y0MBZAAK/+EAGWdkAAqs2Ul+XARAAAADAEAAAAMCg8SJZYABAAZo6+PLIsD9+PgAAAAAEHBhc3AAAAABAAAAAQAAABRidHJ0AAAAAAAAKFAAAChQAAAAGHN0dHMAAAAAAAAAAQAAAAMAAAgAAAAAFHN0c3MAAAAAAAAAAQAAAAEAAAAoY3R0cwAAAAAAAAADAAAAAQAAEAAAAAABAAAYAAAAAAEAAAgAAAAAHHN0c2MAAAAAAAAAAQAAAAEAAAADAAAAAQAAACBzdHN6AAAAAAAAAAAAAAADAAAC7gAAAAwAAAAMAAAAFHN0Y28AAAAAAAAAAQAAA44AAABhdWR0YQAAAFltZXRhAAAAAAAAACFoZGxyAAAAAAAAAABtZGlyYXBwbAAAAAAAAAAAAAAAACxpbHN0AAAAJKl0b28AAAAcZGF0YQAAAAEAAAAATGF2ZjYxLjcuMTAwAAAACGZyZWUAAAMObWRhdAAAAq0GBf//qdxF6b3m2Ui3lizYINkj7u94MjY0IC0gY29yZSAxNjQgcjMxOTIgYzI0ZTA2YyAtIEguMjY0L01QRUctNCBBVkMgY29kZWMgLSBDb3B5bGVmdCAyMDAzLTIwMjQgLSBodHRwOi8vd3d3LnZpZGVvbGFuLm9yZy94MjY0Lmh0bWwgLSBvcHRpb25zOiBjYWJhYz0xIHJlZj0zIGRlYmxvY2s9MTowOjAgYW5hbHlzZT0weDM6MHgxMTMgbWU9aGV4IHN1Ym1lPTcgcHN5PTEgcHN5X3JkPTEuMDA6MC4wMCBtaXhlZF9yZWY9MSBtZV9yYW5nZT0xNiBjaHJvbWFfbWU9MSB0cmVsbGlzPTEgOHg4ZGN0PTEgY3FtPTAgZGVhZHpvbmU9MjEsMTEgZmFzdF9wc2tpcD0xIGNocm9tYV9xcF9vZmZzZXQ9LTIgdGhyZWFkcz0xIGxvb2thaGVhZF90aHJlYWRzPTEgc2xpY2VkX3RocmVhZHM9MCBucj0wIGRlY2ltYXRlPTEgaW50ZXJsYWNlZD0wIGJsdXJheV9jb21wYXQ9MCBjb25zdHJhaW5lZF9pbnRyYT0wIGJmcmFtZXM9MyBiX3B5cmFtaWQ9MiBiX2FkYXB0PTEgYl9iaWFzPTAgZGlyZWN0PTEgd2VpZ2h0Yj0xIG9wZW5fZ29wPTAgd2VpZ2h0cD0yIGtleWludD0yNTAga2V5aW50X21pbj01IHNjZW5lY3V0PTQwIGludHJhX3JlZnJlc2g9MCByY19sb29rYWhlYWQ9NDAgcmM9Y3JmIG1idHJlZT0xIGNyZj0yMy4wIHFjb21wPTAuNjAgcXBtaW49MCBxcG1heD02OSBxcHN0ZXA9NCBpcF9yYXRpbz0xLjQwIGFxPTE6MS4wMACAAAAAOWWIhACfjg1/8JAfqa1dYRMydWO6wvQ7LfN6+/ZAj6zEaYw57MpfjpPJEAIVtNiZ3Dzium0p4FrvwQAAAAhBmiJsRX9EQAAAAAgBnkF5Ff+rgQ==", "base64"); // 0.6 s, 32×24 H.264 test fixture.
const image = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAACAAAAAYCAIAAAAUMWhjAAAAQUlEQVR4nGN8+e4hAy0BE01NZxi1YDDEAQumUPuS2ZSYWBmTiswdTUUEwWgQEQSjQUQQjAYRQcA4WmUSAkM/FQEAs8cIodx5tmwAAAAASUVORK5CYII=", "base64");
const button = (p, label, root="body") => p.locator(root).getByRole("button", { name: label, exact: true });
const nav = (p,label) => button(p,label,"#bottom-nav").tap();
const list = p => p.locator("#note-list");
const shown = p => p.locator("#sheet");
const say = text => console.log("  PASS " + text);

async function close(p) { await button(p,"关闭","#sheet").tap(); }
async function switchTo(p, id) {
  await nav(p,"设置");
  await p.locator("#modal-notebook").selectOption(id);
}
async function openNote(p,name){
  await list(p).getByRole("button",{name}).tap();
  await button(p,"精修文字","#sheet").tap();
}
async function ready(p) { await p.locator("#app").waitFor({state:"visible"}); }
async function capture(p,name) {
  if (!process.env.SAGER_SHOTS) return;
  await p.screenshot({path:path.join(process.env.SAGER_SHOTS,name+".png"),animations:"disabled"});
}

async function noteFlow(p,tag) {
  await nav(p,"列表");
  await p.locator("#search").fill("访谈记录");
  assert.equal(await list(p).locator(".list-item").count(),1);
  await p.locator("#search").fill("");
  await capture(p,tag+"-notes");
  await switchTo(p,"P");
  await nav(p,"列表");
  assert.equal(await list(p).locator(".list-item").count(),0);
  await button(p,"新建笔记","#notes-screen").tap();
  await p.getByLabel("标题",{exact:true}).fill("研发周记");
  await p.getByLabel("正文",{exact:true}).fill("检查提交状态时需要保留原话。");
  await button(p,"返回","#editor-screen").tap();
  assert.equal(await p.locator("#sheet-title").innerText(),"这次改动还没保存");
  await button(p,"继续编辑","#sheet").tap();
  await button(p,"保存笔记","#editor-screen").tap();
  await openNote(p,/研发周记/);
  await p.getByLabel("正文",{exact:true}).fill("检查提交状态时需要保留原话。更新版本。");
  await button(p,"保存笔记","#editor-screen").tap();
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
  await button(p,"最近操作","#sheet").tap();
  await button(p,"恢复","#sheet").tap();
  await close(p);
  assert.equal(await list(p).locator(".list-item").count(),1);
  say("笔记：新建、修改、正文搜索、未保存保护、Markdown 导出、删除和恢复");
}

async function attach(p,type,name,data) {
  await button(p,"添加附件","#editor-screen").tap();
  await button(p,"导入新文件","#sheet").tap();
  if (type==="link") {
    await button(p,"网页链接","#sheet").tap();
    await p.getByLabel("网页地址").fill("javascript:alert(1)");
    await button(p,"添加到这条笔记","#sheet").tap();
    assert.match(await p.locator("#form-error").innerText(),/只保存普通网页/);
    await p.getByLabel("网页地址").fill("https://example.org/check");
  } else await p.locator('input[type="file"]').setInputFiles(data);
  await p.getByLabel("文件名或标题（可选）").fill(name);
  await button(p,"添加到这条笔记","#sheet").tap();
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
  assert.ok(engine==="WebKit"&&process.platform==="win32","The audio fallback is expected only for this Windows WebKit build");
  assert.match(await p.locator(".media-message").innerText(),/可以下载原文件/);
  return false;
}

async function mediaFlow(p,engine,tag) {
  const source=path.join(here,"sample-a.wav");
  const audio=await fs.readFile(source);
  await openNote(p,/研发周记/);
  await attach(p,"image","工单截图",{name:"issue.png",mimeType:"image/png",buffer:image});
  await attach(p,"audio","现场录音",source);
  await attach(p,"link","参考网页");
  assert.equal(await p.locator("#references button.ref-preview").count(),3);
  await button(p,"保存笔记","#editor-screen").tap();
  await p.waitForFunction(()=>document.querySelector(".storage-label").textContent==="已保存在此浏览器");
  await p.reload();
  await ready(p);
  assert.match(await p.locator("#active-book").innerText(),/我的画板/);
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
  assert.equal(await shown(p).getByRole("link",{name:"打开网页"}).getAttribute("href"),"https://example.org/check");
  await close(p);
  await capture(p,tag+"-editor");
  await button(p,"返回","#editor-screen").tap();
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
            hit?.dispatchEvent(new PointerEvent(name,{bubbles:true,pointerType:"touch",pointerId:id,button:0,clientX:x,clientY:y,isPrimary:id===1}));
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
  await nav(p,"画板");
  const bounds=await p.locator("#board").boundingBox();
  const s=Number(await p.locator("#board").getAttribute("data-scale"));
  const pos=(x,y,id=1)=>[bounds.x+x*s,bounds.y+y*s,id];
  const touch=await rawTouch(context,p,engine);
  try {
    const before=await p.locator("#stage").getAttribute("style");
    await touch.send("touchStart",[pos(8,192)]);
    await touch.send("touchMove",[pos(46,202)]);
    await touch.send("touchEnd",[]);
    assert.notEqual(await p.locator("#stage").getAttribute("style"),before);
    await button(p,"回到起始视野","#board").tap();

    await touch.send("touchStart",[pos(8,160)]);
    await p.waitForTimeout(392);
    await touch.send("touchMove",[pos(15,172,1)]);
    await touch.send("touchStart",[pos(15,172,1),pos(137,172,2)]);
    await touch.send("touchMove",[pos(10,147,1),pos(192,220,2)]);
    await touch.send("touchEnd",[]);
    assert.ok(Number(await p.locator("#board").getAttribute("data-scale"))>s);
    assert.equal(await p.locator(".card[aria-pressed=true]").count(),0);
    assert.equal(await p.locator("#ink-path").getAttribute("d"),"");
    await button(p,"回到起始视野","#board").tap();

    const points=[[8,48],[30,39],[125,34],[241,41],[335,49],[351,74],[350,162],[340,212],[231,210],[144,188],[48,187],[10,163],[8,48]];
    await touch.send("touchStart",[pos(...points[0])]);
    await p.waitForTimeout(392);
    for(const xy of points.slice(1)) await touch.send("touchMove",[pos(...xy)]);
    await touch.send("touchEnd",[]);
    assert.deepEqual(await p.locator(".card[aria-pressed=true]").evaluateAll(cards=>cards.map(card=>card.dataset.id).sort()),["e_12","e_13"]);
    await capture(p,tag+"-board");
    await button(p,"汇总选区","#board-screen").tap();
    await p.locator('.card[data-kind="summary"]').waitFor({state:"visible"});
    assert.equal(await p.locator("#editor-screen").isHidden(),true);
  } finally {await touch.close();}
  say("画板：平移、双指缩放打断圈选、长按圈中两张卡、松手后可立即操作");

  await p.locator('.card[data-kind="summary"]').tap();
  assert.match(await shown(p).locator(".read-copy").innerText(),/仍想确认/);
  assert.equal(await shown(p).locator(".ref-preview").count(),2);
  await capture(p,tag+"-summary");
  await button(p,"精修文字","#sheet").tap();
  await p.getByLabel("标题",{exact:true}).fill("提交反馈观察");
  await p.getByLabel("正文",{exact:true}).fill("用户提交后仍要验证。下次确认提示语。");
  await button(p,"保存笔记","#editor-screen").tap();
  await nav(p,"列表");
  await p.locator("#search").fill("提交反馈观察");
  await p.getByRole("button",{name:/提交反馈观察/}).tap();
  await shown(p).getByRole("button",{name:/01:42/}).tap();
  assert.match(await shown(p).innerText(),/我得回列表看有没有交上去/);
  if(!await audioReady(p,engine))await verifyOriginal(p,"sample-a.wav",await fs.readFile(path.join(here,"sample-a.wav")));
  await close(p);
  await p.locator("#search").fill("");
  say("汇总：选区一键生成汇总卡，精修后从列表重开并回查带时间的原件");
  await nav(p,"画板");
  await button(p,"回到起始视野","#board").tap();
  const moving = p.locator('.card[data-id="e_12"]');
  const left = await moving.evaluate(el=>el.style.left);
  const box = await moving.boundingBox();
  const boardBox = await p.locator("#board").boundingBox();
  assert.ok(box.y >= boardBox.y && box.y + box.height <= boardBox.y + boardBox.height,"Reset must make this sample card visible again");
  const moveTouch = await rawTouch(context,p,engine);
  try {
    const x=box.x+box.width/2, y=box.y+box.height/2;
    await moveTouch.send("touchStart",[[x,y,1]]);
    await p.waitForFunction(()=>document.querySelector("#board").dataset.gesture==="move");
    for(const off of [8,17,27])await moveTouch.send("touchMove",[[x+off,y+off*.55,1]]);
    await p.waitForFunction(previous=>document.querySelector('.card[data-id="e_12"]').style.left!==previous,left);
    await moveTouch.send("touchEnd",[]);
    assert.notEqual(await moving.evaluate(el=>el.style.left),left);
  }finally{await moveTouch.close();}
  await p.waitForFunction(()=>document.querySelector(".storage-label").textContent==="已保存在此浏览器");
  await p.reload();
  await ready(p);
  await nav(p,"画板");
  assert.notEqual(await moving.evaluate(el=>el.style.left),left);
  await nav(p,"列表");
  say("长按拖卡：移动后的坐标刷新可恢复");
}

async function agentFlow(p,tag) {
  await nav(p,"设置");
  await button(p,"连接其他 AI","#sheet").tap();
  await button(p,"允许访问「访谈示例」","#sheet").tap();
  assert.match(await shown(p).innerText(),/只能读/);
  assert.equal(await p.locator("#agent-write").count(),0);
  await button(p,"看有哪些笔记","#sheet").tap();
  assert.match(await p.locator(".codebox").innerText(),/outline 8/);
  await button(p,"断开连接","#sheet").tap();
  await p.getByLabel("这次允许").selectOption("edit");
  await button(p,"允许访问「访谈示例」","#sheet").tap();
  await shown(p).getByLabel("搜索标题或正文").fill("结果页");
  await button(p,"搜索","#sheet").tap();
  await shown(p).getByRole("button",{name:/提交结果页/}).tap();
  assert.match(await shown(p).innerText(),/已提交/);
  await button(p,"返回上一级","#sheet").tap();
  await p.getByLabel("要写到笔记里的内容").fill("访谈找到了提交反馈证据。");
  await button(p,"写成新笔记","#sheet").tap();
  assert.match(await p.locator(".codebox").innerText(),/现在可以搜到/);
  await button(p,"写成新笔记","#sheet").tap();
  assert.match(await p.locator(".codebox").innerText(),/已经写入/);
  await p.getByLabel("要写到笔记里的内容").fill("访谈更新了反馈证据。");
  await button(p,"更新这条笔记","#sheet").tap();
  assert.match(await p.locator(".codebox").innerText(),/@2/);
  await capture(p,tag+"-agent");
  await button(p,"断开连接","#sheet").tap();
  assert.equal(await p.locator("#agent-write").count(),0);
  await close(p);
  await p.locator("#search").fill("访谈更新了反馈证据");
  assert.equal(await list(p).locator(".list-item").count(),1);
  await p.locator("#search").fill("");
  say("AI 授权模拟：只读、查找和打开原件、允许后写入、去重、编辑、断开及笔记列表可见");
  await switchTo(p,"P");
  await nav(p,"列表");
  assert.equal(await list(p).locator(".list-item").count(),4);
  assert.equal(await list(p).getByRole("button",{name:/AI 笔记/}).count(),0);
  say("工作区：示例和自己的笔记分开，切换回来后写入与附件各自保留");
}

async function canvasFlow(p,context,engine,tag) {
  await switchTo(p,"B");
  const board=p.locator("#board");
  const sample=board.locator('.card[data-id="e_22"]');
  const touch=await rawTouch(context,p,engine);
  try{
    async function at(point) {
      await touch.send("touchStart",[[...point,1]]);
      await touch.send("touchEnd",[]);
    }
    const bounds=await board.boundingBox();
    const blank=[bounds.x+55,bounds.y+24];
    const scale=await board.getAttribute("data-scale");
    await at(blank);await at(blank);
    assert.ok(Number(await board.getAttribute("data-scale"))>Number(scale));
    assert.equal(await shown(p).isHidden(),true);
    await button(p,"回到起始视野","#board").tap();

    const box=await sample.boundingBox();
    const center=[box.x+box.width/2,box.y+box.height/2];
    await at(center);await at(center);
    assert.ok(Number(await board.getAttribute("data-scale"))>Number(scale));
    assert.equal(await shown(p).isHidden(),true);
    await button(p,"回到起始视野","#board").tap();

    const before=await sample.evaluate(el=>el.style.left);
    for(const [direction,dx] of [["left",-89],["right",89]]){
      await touch.send("touchStart",[[...center,1]]);
      await p.waitForFunction(()=>document.querySelector("#board").dataset.gesture==="move");
      await touch.send("touchMove",[[center[0]+dx/3,center[1],1]]);
      await touch.send("touchMove",[[center[0]+dx,center[1],1]]);
      await p.waitForFunction(dir=>document.querySelector("#board").dataset.swipe===dir,direction);
      await touch.send("touchEnd",[]);
    }
    assert.match(await sample.innerText(),/稍后看/);
    assert.equal(await sample.getAttribute("aria-pressed"),"true");
    assert.equal(await sample.evaluate(el=>el.style.left),before);
  } finally{await touch.close();}
  await nav(p,"列表");
  await button(p,"稍后看","#notes-screen").tap();
  assert.equal(await list(p).locator(".list-item").count(),1);
  say("手势：双击空白缩放、双击卡片聚焦，长按左划稍后看、右划加入选区");

  await switchTo(p,"P");
  await button(p,"添加","#board-screen").tap();
  await button(p,"放一段文字","#sheet").tap();
  await p.locator("#quick-body").fill("现场文字第一行\n下一次在这里回访。");
  await button(p,"放上画板","#quick-text").tap();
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
  await board.getByRole("button",{name:/贴到画板的复诊要点/}).waitFor();
  await capture(p,tag+"-text");

  await button(p,"添加","#board-screen").tap();
  await button(p,"导入文件","#sheet").tap();
  await shown(p).locator('input[type="file"]').setInputFiles({name:"preview.mp4",mimeType:"video/mp4",buffer:clip});
  await shown(p).getByLabel("文件名或标题（可选）").fill("现场视频");
  await button(p,"保存文件","#sheet").tap();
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

  await button(p,"添加","#board-screen").tap();
  await button(p,"添加卡片类型","#sheet").tap();
  await shown(p).getByLabel("JSON 文件（可选）").setInputFiles(path.join(here,"../../examples/site-visit-card.json"));
  await button(p,"添加类型","#sheet").tap();
  await button(p,"现场记录卡 · v1","#sheet").tap();
  await shown(p).getByLabel("卡片标题").fill("车站现场记录");
  await shown(p).getByLabel("观察",{exact:true}).fill("入口路牌挡住了指示");
  await shown(p).getByLabel("优先级").fill("2");
  await shown(p).getByLabel("参考地址").fill("https://example.org/location");
  await shown(p).getByLabel("现场照片").selectOption({label:"工单截图"});
  await button(p,"保存卡片","#sheet").tap();
  const custom=board.locator('.card[data-kind="custom"]');
  assert.match(await custom.innerText(),/入口路牌挡住了指示/);
  await capture(p,tag+"-custom");
  await custom.tap();
  await button(p,"勾选","#sheet").tap();
  assert.equal(await button(p,"取消勾选","#sheet").count(),1);
  await shown(p).getByRole("button",{name:/工单截图/}).tap();
  await shown(p).locator("img").evaluate(img=>img.decode());
  await close(p);
  await nav(p,"设置");
  const download=p.waitForEvent("download");
  await button(p,"下载画板数据","#sheet").tap();
  const bundle=JSON.parse(await fs.readFile(await (await download).path(),"utf8"));
  assert.equal(bundle.version,2);
  const item=bundle.board.cards.find(item=>item.title==="车站现场记录");
  assert.equal(item.values.verified,true);
  assert.equal(item.values.score,2);
  assert.equal(item.type,"local.site-visit@1");
  assert.deepEqual(Object.keys(bundle.board.layout[item.id]).sort(),["width","x","y"]);
  assert.equal(Object.hasOwn(item,"x"),false);
  assert.equal(bundle.board.cards.filter(item=>item.assetId).length,Object.keys(bundle.board.assets).length);
  await close(p);
  await p.reload();
  await ready(p);
  await nav(p,"列表");
  await p.locator("#search").fill("入口路牌");
  assert.equal(await list(p).getByRole("button",{name:/车站现场记录/}).count(),1);
  say("Canvas 数据：直接放文字，导入类型，原件引用和勾选状态可导出，刷新后还能按自定义字段搜索");
}

async function suite(browser,engine,url,transport) {
  const context=await browser.newContext({...devices["iPhone 13"],acceptDownloads:true,reducedMotion:"reduce"});
  const p=await context.newPage();
  p.setDefaultTimeout(8000);
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  p.on("console",m=>{if(m.type()==="error") errors.push(m.text());});
  p.on("request",req=>{
    const target=new URL(req.url());
    if(/^https?:$/.test(target.protocol)&&target.origin!==new URL(url).origin)errors.push(req.url());
  });
  try{
    await p.goto(url);
    await ready(p);
    assert.equal(await p.locator("#board-title").innerText(),"画板");
    assert.equal(await p.locator("#board-screen").isVisible(),true);
    assert.equal(await p.locator("#startup").isHidden(),true);
    const tag=engine.toLowerCase()+"-"+transport;
    await noteFlow(p,tag);
    await mediaFlow(p,engine,tag);
    await boardFlow(p,context,engine,tag);
    await agentFlow(p,tag);
    await canvasFlow(p,context,engine,tag);
    assert.deepEqual(errors,[]);
    console.log(engine+" ✓ "+transport+" · canvas and notes workflows complete");
  }catch(e){await capture(p,engine.toLowerCase()+"-"+transport+"-failure");throw e;}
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
        assert.match(await disabled.locator("#startup").innerText(),/当前预览未执行 JavaScript/);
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
