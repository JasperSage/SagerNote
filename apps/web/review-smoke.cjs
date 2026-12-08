"use strict";

const assert=require("node:assert/strict");
const path=require("node:path");
const {pathToFileURL}=require("node:url");
const {chromium,webkit,devices}=require(process.env.PLAYWRIGHT_MODULE||"playwright");

const url=pathToFileURL(path.resolve(__dirname,"../../prototype/iphone/index.html")).href;
const button=(page,name,root="body")=>page.locator(root).getByRole("button",{name,exact:true});
const sheet=page=>page.locator("#sheet");
const tap=(page,name,root)=>button(page,name,root).tap();
async function assertCenteredSheet(page){
  const bounds=await sheet(page).boundingBox(), viewport=page.viewportSize();
  assert.ok(bounds,"The modal should be visible.");
  assert.ok(Math.abs(bounds.x+bounds.width/2-viewport.width/2)<2,"The modal should stay centered horizontally.");
  assert.ok(Math.abs(bounds.y+bounds.height/2-viewport.height/2)<2,"The modal should stay centered in the current viewport.");
}

async function openPage(browser){
  const context=await browser.newContext({...devices["iPhone 13"],acceptDownloads:true,reducedMotion:"reduce"});
  const page=await context.newPage();
  page.setDefaultTimeout(12000);
  await page.goto(url);
  await page.locator("#app").waitFor({state:"visible"});
  return {page,context};
}

async function waitUI(page,key,expected){
  await page.waitForFunction(async ({key,expected})=>{
    const db=await new Promise((resolve,reject)=>{
      const request=indexedDB.open("sagernote-mobile-web",2);
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
    });
    const result=await new Promise((resolve,reject)=>{
      const tx=db.transaction("boards"), request=tx.objectStore("boards").get("ui:"+key);
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
    });
    db.close();
    return result===expected;
  },{key,expected});
}

async function close(page){
  while(await sheet(page).isVisible())await tap(page,"关闭","#sheet");
}

async function openBoard(page,id){
  await tap(page,"资料库","#bottom-nav");
  const root=page.locator("#library-screen");
  if(await root.getByRole("button",{name:"资料库",exact:true}).isVisible())await root.getByRole("button",{name:"资料库",exact:true}).tap();
  else if(await root.getByRole("button",{name:"路径",exact:true}).isVisible()){
    await root.getByRole("button",{name:"路径",exact:true}).tap();
    await tap(page,"资料库","#sheet");
  }
  await root.locator("#library-search").fill("");
  await root.locator('[data-act="library-open"][data-id="'+id+'"]').tap();
}

async function addMenu(page,label){
  await tap(page,"添加","#bottom-nav");
  await assertCenteredSheet(page);
  await tap(page,label,"#sheet");
  if(label==="写文字")await page.waitForFunction(()=>!document.querySelector("#quick-body").disabled);
}

async function drafts(browser){
  const {page,context}=await openPage(browser);
  try{
    assert.equal(await page.locator("#board-title").innerText(),"我的画板");
    await tap(page,"写文字","#board");
    await page.waitForFunction(()=>!document.querySelector("#quick-body").disabled);
    await page.locator("#quick-body").fill("个人画板草稿");
    await waitUI(page,"quick:P","个人画板草稿");
    await openBoard(page,"A");
    await addMenu(page,"写文字");
    assert.equal(await page.locator("#quick-body").inputValue(),"");
    await page.locator("#quick-body").fill("访谈画板草稿");
    await waitUI(page,"quick:A","访谈画板草稿");
    await page.reload();await page.locator("#app").waitFor({state:"visible"});
    await addMenu(page,"写文字");
    assert.equal(await page.locator("#quick-body").inputValue(),"访谈画板草稿");
    await openBoard(page,"P");
    await addMenu(page,"写文字");
    assert.equal(await page.locator("#quick-body").inputValue(),"个人画板草稿");
    await tap(page,"添加","#quick-text");
    await page.locator("#board .card").filter({hasText:"个人画板草稿"}).waitFor();
    await waitUI(page,"quick:P",undefined);
    await openBoard(page,"A");await addMenu(page,"写文字");
    assert.equal(await page.locator("#quick-body").inputValue(),"访谈画板草稿");
    await tap(page,"清空","#quick-text");
    await waitUI(page,"quick:A",undefined);
    console.log("PASS per-board drafts survive reload and cannot cross boards");
  }finally{await context.close();}
}

async function libraryAndAttachments(browser){
  const {page,context}=await openPage(browser);
  try{
    await tap(page,"资料库","#bottom-nav");
    await tap(page,"新建","#bottom-nav");await tap(page,"文档","#sheet");
    await sheet(page).getByLabel("名称",{exact:true}).fill("归档前");
    await tap(page,"创建","#sheet");
    await page.locator("#edit-body").fill("正文中的独有词 珊瑚之角。");
    await tap(page,"保存","#editor-screen");
    await page.locator("#editor-screen").waitFor({state:"hidden"});
    await close(page);
    await tap(page,"资料库","#bottom-nav");
    await page.getByRole("button",{name:"管理「归档前」"}).tap();
    await tap(page,"重命名","#sheet");
    await sheet(page).getByLabel("名称",{exact:true}).fill("归档后");
    await tap(page,"保存","#sheet");
    await page.locator("#library-screen").getByRole("button",{name:/归档后/}).first().tap();
    assert.equal(await page.locator("#sheet-title").innerText(),"归档后");
    await tap(page,"编辑","#sheet");
    await page.locator("#edit-body").fill("更新后的珊瑚之角。");
    await tap(page,"保存","#editor-screen");
    await page.locator("#editor-screen").waitFor({state:"hidden"});
    await close(page);
    assert.ok(await page.locator("#library-screen").isVisible());
    assert.ok(await page.locator("#library-screen").getByRole("button",{name:/归档后/}).count());
    await page.locator("#library-search").fill("珊瑚之角");
    assert.match(await page.locator("#library-items").innerText(),/归档后/);
    await page.locator("#library-search").fill("");

    await tap(page,"新建","#bottom-nav");await tap(page,"导入文件","#sheet");
    await sheet(page).locator('input[type="file"]').setInputFiles({name:"原始资料.txt",mimeType:"text/plain",buffer:Buffer.from("真实原件")});
    await tap(page,"导入","#sheet");await close(page);
    await openBoard(page,"P");
    await addMenu(page,"写笔记");
    await page.locator("#edit-title").fill("引用资料");
    await page.locator("#edit-body").fill("从资料库引用原件。");
    await tap(page,"添加附件","#editor-screen");
    await tap(page,"从资料库选择","#sheet");
    await sheet(page).getByRole("button",{name:/原始资料\.txt/}).tap();
    assert.match(await page.locator("#references").innerText(),/原始资料/);
    await tap(page,"保存","#editor-screen");
    await page.locator("#editor-screen").waitFor({state:"hidden"});
    assert.equal(await page.locator(".flow-edge").count(),0);
    await page.locator("#board .card").filter({hasText:"引用资料"}).tap();
    await sheet(page).getByRole("button",{name:/原始资料/}).tap();
    const download=page.waitForEvent("download");
    await tap(page,"下载原文件","#sheet");
    const file=await download;
    assert.equal(file.suggestedFilename(),"原始资料.txt");
    await close(page);

    await addMenu(page,"写笔记");
    await page.locator("#edit-title").fill("尚未保存的笔记");
    await page.locator("#edit-body").fill("需要恢复的草稿正文");
    await tap(page,"添加附件","#editor-screen");await tap(page,"导入新文件","#sheet");
    await sheet(page).locator('input[type="file"]').setInputFiles({name:"暂存.txt",mimeType:"text/plain",buffer:Buffer.from("暂存附件")});
    await tap(page,"添加附件","#sheet");
    await page.waitForFunction(async ()=>{
    const db=await new Promise(resolve=>{const request=indexedDB.open("sagernote-mobile-web",2);request.onsuccess=()=>resolve(request.result);});
      const draft=await new Promise(resolve=>{const request=db.transaction("boards").objectStore("boards").get("ui:editor:P:new:0");request.onsuccess=()=>resolve(request.result);});
      db.close();
      return draft?.pending?.length===1;
    });
    await page.reload();await page.locator("#app").waitFor({state:"visible"});
    await addMenu(page,"写笔记");
    await page.waitForFunction(()=>document.querySelector("#editor-status").textContent.includes("已恢复"));
    assert.equal(await page.locator("#edit-body").inputValue(),"需要恢复的草稿正文");
    assert.match(await page.locator("#references").innerText(),/暂存/);
    await tap(page,"返回","#editor-screen");await tap(page,"放弃更改","#sheet");
    await page.locator("#editor-screen").waitFor({state:"hidden"});
    await waitUI(page,"editor:P:new:0",undefined);
    await page.reload();await page.locator("#app").waitFor({state:"visible"});
    assert.equal(await page.locator("#board .card").filter({hasText:"暂存"}).count(),0);
    console.log("PASS rename, content search, directory return and cross-resource original");
  }finally{await context.close();}
}

async function lasso(browser,name){
  const {page,context}=await openPage(browser);
  let cdp;
  try{
    await openBoard(page,"A");
    if(name==="Chromium")cdp=await context.newCDPSession(page);
    let previous=[];
    async function touch(type,points){
      if(cdp)await cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points.map(([x,y])=>({x,y}))});
      else await page.evaluate(({type,points,previous})=>{
        const board=document.querySelector("#board");
        const targets=type==="touchEnd"?previous:points;
        for(const [x,y] of targets){
          const target=type==="touchStart"?document.elementFromPoint(x,y):board;
          target.dispatchEvent(new PointerEvent(type==="touchStart"?"pointerdown":type==="touchMove"?"pointermove":"pointerup",
            {bubbles:true,pointerType:"touch",pointerId:407,button:0,clientX:x,clientY:y,isPrimary:true}));
        }
      },{type,points,previous});
      previous=points;
    }
    const board=await page.locator("#board").boundingBox();
    for(const id of ["e_12","e_13"]){
      const tile=await page.locator('.flow-card[data-id="'+id+'"]').boundingBox();
      const left=board.x+5,right=board.x+board.width-8,top=tile.y-3,bottom=tile.y+tile.height+3;
      const points=[[left,top],[left,bottom],[right,bottom],[right,top],[left,top]];
      await touch("touchStart",[points[0]]);
      for(const point of points.slice(1))await touch("touchMove",[point]);
      await touch("touchEnd",[]);
    }
    assert.deepEqual(await page.locator('.card[aria-pressed="true"]').evaluateAll(items=>items.map(item=>item.dataset.id)),["e_12","e_13"]);
    console.log("PASS edge-start lasso accepts downward starts and extends selection");
  }finally{if(cdp)await cdp.detach();await context.close();}
}

async function desktopInspector(browser){
  const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
  const page=await context.newPage();
  try{
    await page.goto(url);await page.locator("#app").waitFor({state:"visible"});
    await page.locator(".sidebar").getByRole("button",{name:"资料库",exact:true}).click();
    await page.locator('[data-act="library-open"][data-id="A"]').click();
    await page.locator("#board-screen").getByRole("button",{name:"概览",exact:true}).click();
    await sheet(page).getByRole("button",{name:"流程",exact:true}).click();
    assert.equal(await sheet(page).evaluate(el=>el.classList.contains("side-inspector")),true);
    const board=await page.locator("#board").boundingBox(), panel=await sheet(page).boundingBox();
    assert.ok(board.x+board.width<=panel.x);
    await page.locator('.card[data-id="n_10"]').click();
    assert.match(await sheet(page).locator(".reader-full-title").innerText(),/访谈记录/);
    await sheet(page).getByRole("button",{name:"关闭",exact:true}).click();
    assert.equal(await sheet(page).locator('[data-view="flow"]').getAttribute("aria-pressed"),"true");
    console.log("PASS desktop graph and card reader remain side by side");
  }finally{await context.close();}
}

async function appearance(browser){
  const {page,context}=await openPage(browser);
  try{
    assert.equal(await page.locator("html").getAttribute("data-theme"),"cloud");
    await tap(page,"资料库","#bottom-nav");
    await tap(page,"资料库菜单","#library-screen");
    await tap(page,"设置","#sheet");
    await tap(page,"外观","#sheet");
    const choices=[["cloud","light"],["sage","light"],["prism-dark","dark"],["night","dark"]];
    for(const [id,scheme] of choices){
      const choice=sheet(page).locator('.theme-choice[data-theme="'+id+'"]');
      await choice.tap();
      assert.equal(await page.locator("html").getAttribute("data-theme"),id);
      assert.equal(await page.locator("html").evaluate(el=>getComputedStyle(el).colorScheme),scheme);
      assert.equal(await sheet(page).locator('.theme-choice[data-theme="'+id+'"]').getAttribute("aria-pressed"),"true");
      const expected=await page.evaluate(theme=>window.SagerThemes.themes.find(item=>item.id===theme).color.canvas,id);
      assert.equal(await page.locator('meta[name="theme-color"]').getAttribute("content"),expected);
      for(const width of [320,390]){
        await page.setViewportSize({width,height:width===320?667:844});
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      }
      await waitUI(page,"appearance",id);
    }
    await page.reload();await page.locator("#app").waitFor({state:"visible"});
    assert.equal(await page.locator("html").getAttribute("data-theme"),"night");
    await openBoard(page,"A");
    for(const width of [320,390,768,1024,1440]){
      await page.setViewportSize({width,height:844});
      const metrics=await page.evaluate(()=>({
        overflow:document.documentElement.scrollWidth-innerWidth,
        card:document.querySelector(".card").getBoundingClientRect().width,
        port:document.querySelector(".flow-port").getBoundingClientRect().width
      }));
      assert.ok(metrics.overflow<=0,"horizontal overflow at "+width);
      assert.ok(metrics.card>100&&metrics.port>=44,"card controls at "+width);
    }
    console.log("PASS four themes, persistence, color scheme and responsive layout");
  }finally{await context.close();}
}

async function agentRequests(browser){
  const {page,context}=await openPage(browser);
  try{
    await openBoard(page,"A");
    await tap(page,"选择卡片","#board-screen");
    await page.locator('.card[data-id="e_12"]').tap();
    await page.locator('.card[data-id="e_13"]').tap();
    await tap(page,"交给 Agent","#board-screen");
    await sheet(page).getByRole("checkbox",{name:"提交结果页"}).uncheck();
    await sheet(page).getByLabel("想改什么？").fill("修改录音标题");
    await tap(page,"复制指令","#sheet");
    const first=JSON.parse((await page.locator("#selection-copy").inputValue()).split("\n\n").at(-1));
    assert.deepEqual(first.targets,["e_12"]);
    const patch={format:"sagernote.selection-edit",version:1,board_id:"A",changes:[{id:"e_13",rev:1,title:"不可修改"}]};
    await sheet(page).locator('[name="patch"]').fill(JSON.stringify(patch));
    await tap(page,"预览修改","#sheet");
    assert.match(await page.locator("#form-error").innerText(),/仅参考/);
    await close(page);
    await page.locator('.card[data-id="e_13"]').tap();
    await tap(page,"交给 Agent","#board-screen");
    await sheet(page).getByLabel("想改什么？").fill("第二项修改");
    await tap(page,"复制指令","#sheet");await close(page);
    await page.reload();await page.locator("#app").waitFor({state:"visible"});
    await tap(page,"Agent 请求","#board-screen");
    await page.waitForFunction(()=>document.querySelector("#sheet-title").textContent==="Agent 请求");
    assert.match(await sheet(page).innerText(),/修改录音标题/);
    assert.match(await sheet(page).innerText(),/第二项修改/);
    await sheet(page).getByRole("button",{name:/修改录音标题/}).tap();
    patch.changes=[{id:"e_12",rev:1,title:"已改名的录音"}];
    await sheet(page).locator('[name="patch"]').fill(JSON.stringify(patch));
    await tap(page,"预览修改","#sheet");await tap(page,"应用修改","#sheet");
    await page.locator('.card[data-id="e_12"]').filter({hasText:"已改名的录音"}).waitFor();
    await page.locator('.card[data-id="n_10"]').tap();
    assert.match(await sheet(page).innerText(),/来源已更新/);
    await sheet(page).getByRole("button",{name:/查看当前版 · 01:42/}).tap();
    assert.match(await sheet(page).innerText(),/已改名的录音/);
    await tap(page,"关闭","#sheet");
    assert.match(await sheet(page).innerText(),/来源已更新/);
    await close(page);
    console.log("PASS multiple agent requests, read-only references and updated source access");
  }finally{await context.close();}
}

async function main(){
  const engines=[["Chromium",chromium],["WebKit",webkit]].filter(([name])=>!process.env.SAGER_ENGINE||name===process.env.SAGER_ENGINE);
  for(const [name,engine] of engines){
    const browser=await engine.launch(name==="Chromium"&&process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{});
    try{await drafts(browser);await libraryAndAttachments(browser);await agentRequests(browser);await lasso(browser,name);await desktopInspector(browser);await appearance(browser);console.log(name+" review regressions passed");}
    finally{await browser.close();}
  }
}

main().catch(error=>{console.error(error);process.exitCode=1;});

