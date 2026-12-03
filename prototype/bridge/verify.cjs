"use strict";

const assert=require("node:assert/strict");
const fs=require("node:fs/promises");
const os=require("node:os");
const path=require("node:path");
const {spawn}=require("node:child_process");
const {once}=require("node:events");
const {createInterface}=require("node:readline");
const {DatabaseSync}=require("node:sqlite");
const M=require("../../packages/canvas/model.js");
const F=require("../../packages/canvas/flow.js");
const D=require("../../packages/canvas/commands.js");
const {Store}=require("./store.cjs");

const entry=path.join(__dirname,"bridge.cjs");

function localProcess(args){
  return spawn(process.execPath,[entry,...args],{stdio:["pipe","pipe","inherit"],windowsHide:true});
}

async function connect(command,args) {
  const child=spawn(command,args,{stdio:["pipe","pipe","inherit"],windowsHide:true});
  const pending=new Map();
  const input=createInterface({input:child.stdout,crlfDelay:Infinity});
  let id=0;
  input.on("line",line=>{
    const value=JSON.parse(line);
    pending.get(value.id)?.(value);
    pending.delete(value.id);
  });
  function rpc(method,params={}){
    const key=++id;
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{pending.delete(key);reject(new Error("MCP timeout: "+method));},7000);
      pending.set(key,result=>{clearTimeout(timer);resolve(result);});
      child.stdin.write(JSON.stringify({jsonrpc:"2.0",id:key,method,params})+"\n");
    });
  }
  async function close(){
    if(child.exitCode!==null||child.signalCode!==null)return;
    const finished=once(child,"exit");
    child.stdin.end();
    await finished;
  }
  try{
    const hello=await rpc("initialize",{protocolVersion:"2025-11-25",capabilities:{},clientInfo:{name:"sager-verify",version:"1.0"}});
    assert.equal(hello.result.protocolVersion,"2025-11-25");
    child.stdin.write(JSON.stringify({jsonrpc:"2.0",method:"notifications/initialized"})+"\n");
    const list=(await rpc("tools/list")).result.tools.map(tool=>tool.name);
    return {rpc,list,close,
      async call(name,command,id){
        const response=await rpc("tools/call",{name,arguments:{command,...(id?{request_id:id}:{})}});
        if(response.result?.isError)throw new Error(response.result.content[0].text);
        if(response.error)throw new Error(response.error.message);
        return response.result.structuredContent;
      }};
  }catch(error){await close();throw error;}
}

function verifyMigration(){
  const value=M.fresh(), board=value.boards.A;
  value.version=1;
  const old=board.cards[0];
  Object.assign(old,board.layout[old.id],{dataUrl:"data:audio/wav;base64,UklGRg=="});
  delete board.layout; delete board.assets; delete board.types; delete board.flow;
  M.restore(value);
  assert.equal(value.version,2);
  assert.deepEqual(board.layout.e_12,{x:18,y:55,width:172});
  assert.equal(board.cards[0].assetId,"e_12");
  assert.equal(board.assets.e_12.dataUrl,"data:audio/wav;base64,UklGRg==");
  assert.equal(board.cards.find(item=>item.id==="n_10").refs[0].id,"e_12");
  assert.equal(Object.hasOwn(board.cards[0],"x"),false);
  assert.ok(board.flow.links.some(edge=>edge.from==="e_12"&&edge.to==="n_10"));
  const ordered=board.flow.order.slice();
  assert.throws(()=>F.reorder(board.flow,"e_12",null),/前置/);
  assert.deepEqual(board.flow.order,ordered);
}

function verifyLegacyDatabase(db){
  const seeded=new Store(db), {state,generation}=seeded.load();
  seeded.close();
  const raw=new DatabaseSync(db);
  for(const board of Object.values(state.boards))delete board.flow;
  raw.prepare("UPDATE snapshot SET document=?").run(JSON.stringify(state));
  raw.exec("DROP TABLE canvas_flow");
  raw.close();
  const migrated=new Store(db);
  try{
    assert.equal(migrated.generation(),generation+1);
    const first=migrated.read("A",D.parse("outline 2"));
    assert.deepEqual(first.cards.map(card=>card.id),["e_12@1","e_13@1"]);
    assert.equal(first.next_offset,2);
    assert.ok(migrated.read("A",D.parse("open n_10@1")).before.includes("e_12"));
  }finally{migrated.close();}
}

async function browserFlow(url){
  const {chromium,devices}=require(process.env.PLAYWRIGHT_MODULE||"playwright");
  const browser=await chromium.launch(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{});
  let client;
  try{
    const page=await browser.newPage({...devices["iPhone 13"]}), sheet=page.locator("#sheet");
    await page.goto(url);
    await page.locator("#board-screen").waitFor({state:"visible"});
    await page.locator("#bottom-nav").getByRole("button",{name:"设置"}).tap();
    await sheet.getByRole("button",{name:"连接 AI"}).tap();
    await sheet.getByLabel("卡片权限").selectOption("edit");
    await sheet.getByLabel("允许调整顺序和连线").check();
    await page.waitForFunction(()=>document.querySelector("#bridge-value").value.includes('"--arrange"'));
    const {command,args}=JSON.parse(await sheet.getByLabel("MCP 配置").inputValue()).mcpServers.sagernote;
    assert.equal(args[args.indexOf("--board")+1],"A");
    client=await connect(command,args);
    assert.ok(client.list.includes("sager_arrange"));
    await sheet.getByRole("button",{name:"关闭"}).tap();
    const write='add {"kind":"summary","title":"MCP 当场写入","text":"画板读到这条证据。","refs":["e_12@1"]}';
    const item=await client.call("sager_write",write,"web-first");
    await page.getByRole("button",{name:"查看 AI 更新"}).tap();
    assert.match(await sheet.innerText(),/MCP 当场写入/);
    await sheet.getByRole("button",{name:/01:42/}).tap();
    assert.match(await sheet.innerText(),/我得回列表看有没有交上去/);
    await sheet.getByRole("button",{name:"关闭"}).tap();
    const edit='edit '+item.id+'@1 {"text":"画板读到更新后的证据。"}';
    await client.call("sager_write",edit,"web-second");
    await page.getByRole("button",{name:"查看 AI 更新"}).tap();
    assert.match(await sheet.innerText(),/更新后的证据/);
    await sheet.getByRole("button",{name:"关闭"}).tap();
    const {flow_rev,seq}=await client.call("sager_read","outline 8");
    const linked=await client.call("sager_arrange","link e_12 e_13 @"+flow_rev,"new-link");
    await assert.rejects(client.call("sager_arrange","sort @"+flow_rev,"stale-flow"),/顺序或连线已更新/);
    await assert.rejects(client.call("sager_arrange","link e_13 e_12 @"+linked.flow_rev,"cycle"),/循环/);
    const changed=await client.call("sager_arrange","sort @"+linked.flow_rev,"sort");
    assert.equal(changed.seq,seq);
    assert.equal((await client.call("sager_read","open e_13@1")).before[0],"e_12");
    await page.locator('.flow-edge[data-from="e_12"][data-to="e_13"]').waitFor({state:"attached"});
    const rows=await page.locator(".flow-card").evaluateAll(cards=>cards.map(card=>card.dataset.id));
    assert.ok(rows.indexOf("n_11")<rows.indexOf("e_13"));
    await client.call("sager_arrange","unlink e_12 e_13 @"+changed.flow_rev,"remove-link");
    await page.locator('.flow-edge[data-from="e_12"][data-to="e_13"]').waitFor({state:"detached"});
    await page.getByRole("button",{name:"添加",exact:true}).tap();
    await sheet.getByRole("button",{name:"添加文字"}).tap();
    await page.locator("#quick-body").fill("屏幕端盖章测试");
    await page.locator("#quick-text").getByRole("button",{name:"添加",exact:true}).tap();
    await page.waitForFunction(()=>[...document.querySelectorAll(".storage-label")].some(node=>node.textContent==="已保存到本机画板"));
    assert.equal((await client.call("sager_read",'find "盖章" 5')).cards.length,1);
    console.log("PASS browser + MCP: add/edit with sources, authorize and arrange links and order, refresh in browser, and immediately search browser writes");
  }finally{if(client)await client.close();await browser.close();}
}

async function main(){
  verifyMigration();
  const temp=await fs.mkdtemp(path.join(os.tmpdir(),"sager-bridge-test-"));
  verifyLegacyDatabase(path.join(temp,"legacy.sqlite"));
  const db=path.join(temp,"canvas.sqlite");
  const server=localProcess(["serve","--db",db,"--port","0"]);
  const clients=[];
  try{
    const lines=createInterface({input:server.stdout});
    const [line]=await Promise.race([once(lines,"line"),once(server,"exit").then(()=>{throw new Error("Bridge did not start.");})]);
    const url=line.split(" ").at(-1);
    const page=await (await fetch(url)).text();
    const session=page.match(/name="sager-bridge" content="([^"]+)"/)[1];
    const headers={"Content-Type":"application/json","X-Sager-Session":session};
    const stateURL=new URL("/api/state",url);
    assert.equal((await fetch(stateURL)).status,403);
    assert.equal((await fetch(stateURL,{headers:{...headers,Origin:"https://example.org"}})).status,403);
    const initial=await (await fetch(stateURL,{headers})).json();
    assert.equal((await fetch(stateURL+"?after="+initial.generation,{headers})).status,304);
    async function open(board,permission,client) {
      const processClient=await connect(process.execPath,[entry,"mcp","--db",db,"--board",board,"--permission",permission,"--client",client]);
      clients.push(processClient);
      return processClient;
    }
    const reader=await open("P","read","reader"), writer=await open("P","edit","cursor");
    assert.deepEqual(reader.list,["sager_read"]);
    assert.deepEqual(writer.list,["sager_read","sager_write"]);
    await assert.rejects(reader.call("sager_write",'add {}',"denied"),/unavailable/);
    await assert.rejects(reader.call("sager_read","open e_12@1"),/找不到/);
    assert.equal((await writer.call("sager_read","type sager.observation@1")).type.fields.length,3);
    const add='add {"kind":"custom","title":"现场测试","type":"sager.observation@1","values":{"finding":"通道堆放","verified":false}}';
    const first=await writer.call("sager_write",add,"same");
    assert.deepEqual(await writer.call("sager_write",add,"same"),first);
    await assert.rejects(writer.call("sager_write",add.replace("通道堆放","空地"),"same"),/同一个/);
    const before=await reader.call("sager_read",'find "通道" 5');
    assert.equal(before.cards[0].id,first.id+"@1");
    const edit='edit '+first.id+'@1 {"values":{"finding":"通道疏通","verified":true}}';
    const next=await writer.call("sager_write",edit,"update");
    assert.equal(next.rev,2);
    await assert.rejects(writer.call("sager_write",edit,"stale"),/卡片已更新/);
    const other=await open("P","edit","vendor");
    await assert.rejects(other.call("sager_write",edit.replace("@1","@2"),"owned"),/只能编辑/);
    const still=await reader.call("sager_read",'find "堆放" 5');
    assert.equal(still.cards.length,0);
    assert.equal((await reader.call("sager_read",'find "疏通" 5')).cards[0].id,first.id+"@2");
    assert.equal((await fetch(stateURL,{method:"PUT",headers,body:JSON.stringify(initial)})).status,409);
    const latest=await (await fetch(stateURL,{headers})).json();
    assert.equal(latest.state.boards.P.cards[0].values.verified,true);
    assert.equal(latest.state.boards.P.cards.length,1);
    const seq=next.seq;
    latest.state.boards.P.layout[first.id].x+=49;
    assert.equal((await fetch(stateURL,{method:"PUT",headers,body:JSON.stringify(latest)})).status,200);
    assert.equal((await reader.call("sager_read","outline")).seq,seq);

    const text="长内容🚉".repeat(3000)+"末尾片段";
    const snapshot=await (await fetch(stateURL,{headers})).json();
    const node=M.append(snapshot.state.boards.P,{kind:"note",title:"长卡片",body:text});
    assert.equal((await fetch(stateURL,{method:"PUT",headers,body:JSON.stringify(snapshot)})).status,200);
    assert.equal((await reader.call("sager_read",'find "末尾" 5')).cards[0].id,node.id+"@1");
    let loaded="", offset=0;
    do {
      const chunk=await reader.call("sager_read","open "+node.id+"@1 "+offset);
      assert.ok(Buffer.byteLength(chunk.text)<=2400);
      loaded+=chunk.text; offset=chunk.next_offset;
    }while(offset!==null);
    assert.equal(loaded,text);
    const markdown="    keep indentation\n\n## 下一步\n\n- [ ] 回查来源\n";
    const markdownCard=await writer.call("sager_write","add "+JSON.stringify({kind:"note",title:"Markdown 原文",text:markdown}),"markdown");
    assert.equal((await reader.call("sager_read","open "+markdownCard.id+"@1")).text,markdown);
    console.log("PASS migration, real MCP stdio, scoped read/edit, retry, immediate FTS, byte paging, and conflict-safe shared state");
    if(process.argv.includes("--browser"))await browserFlow(url);
  }finally{
    await Promise.all(clients.map(client=>client.close()));
    if(server.exitCode===null&&server.signalCode===null){const done=once(server,"exit");server.kill();await done;}
    for(const file of await fs.readdir(temp))await fs.unlink(path.join(temp,file));
    await fs.rmdir(temp);
  }
}

main().catch(error=>{console.error(error);process.exitCode=1;});
