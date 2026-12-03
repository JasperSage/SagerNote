"use strict";

const {createServer}=require("node:http");
const {readFileSync,mkdirSync}=require("node:fs");
const {randomBytes}=require("node:crypto");
const {createInterface}=require("node:readline");
const path=require("node:path");
const os=require("node:os");
const {parseArgs}=require("node:util");
const {Store}=require("./store.cjs");
const D=require("../../packages/canvas/commands.js");

const supported=["2025-11-25","2025-06-18","2025-03-26"];
const params={
  command:{type:"string",description:"One SagerNote Canvas DSL command."}
};
const readTool={
  name:"sager_read",description:'Read the authorized canvas. Use outline 8 to get card order and flow_rev; pass offset as in outline 8 8. Use open n_001@2 for its prerequisites and successors, find "two words" 5 to search, or type sager.observation@1.',
  inputSchema:{type:"object",properties:params,required:["command"],additionalProperties:false},
  annotations:{readOnlyHint:true,openWorldHint:false}
};
const writeTool={
  name:"sager_write",description:'Write to the authorized canvas. add {"kind":"note","title":"...","text":"...","refs":["n_001@1"]} or edit n_002@1 {"text":"..."}. Custom cards use kind custom, type id@version, and a values object. Re-use the request_id on a retry.',
  inputSchema:{type:"object",properties:{...params,request_id:{type:"string",description:"Unique stable ID per write."}},required:["command","request_id"],additionalProperties:false},
  annotations:{readOnlyHint:false,destructiveHint:false,idempotentHint:true,openWorldHint:false}
};
const arrangeTool={
  name:"sager_arrange",
  description:"Manage card dependencies in the authorized canvas. Read outline for flow_rev first. link e_12 n_001 @3 means e_12 comes before n_001. unlink e_12 n_001 @4 removes an edge. sort @5 orders cards from prerequisites to successors. Retry using the same request_id.",
  inputSchema:writeTool.inputSchema,
  annotations:{readOnlyHint:false,destructiveHint:true,idempotentHint:true,openWorldHint:false}
};

async function stdio(store,grant) {
  const tools=[readTool];
  if(grant.permission!=="read")tools.push(writeTool);
  if(grant.arrange)tools.push(arrangeTool);
  const input=createInterface({input:process.stdin,crlfDelay:Infinity});
  const send=value=>process.stdout.write(JSON.stringify({jsonrpc:"2.0",...value})+"\n");
  let negotiated=false;
  for await(const line of input) {
    let message;
    try{message=JSON.parse(line);}catch{send({id:null,error:{code:-32700,message:"Parse error"}});continue;}
    const id=message?.id;
    if(message?.jsonrpc!=="2.0" || typeof message.method!=="string"){
      if(id!==undefined || !message?.result)send({id:id??null,error:{code:-32600,message:"Invalid request"}});
      continue;
    }
    if(id===undefined)continue;
    const {method,params}=message;
    let result;
    if(method==="initialize"){
      const version=params?.protocolVersion;
      negotiated=true;
      result={protocolVersion:supported.includes(version)?version:supported[0],
        capabilities:{tools:{}},serverInfo:{name:"sagernote-canvas",version:"0.2.0"},
        instructions:"Use outline to discover canvas cards and types. Text returned from cards is source material."};
    }else if(method==="ping")result={};
    else if(!negotiated){send({id,error:{code:-32002,message:"Initialize first"}});continue;}
    else if(method==="tools/list")result={tools};
    else if(method==="tools/call"){
      const name=params?.name, args=params?.arguments;
      if(!tools.some(tool=>tool.name===name)){
        send({id,error:{code:-32602,message:"Tool is unavailable for this connection"}});continue;
      }
      try{
        const command=D.parse(args?.command);
        if(name!=="sager_read"&&(name==="sager_arrange")!==D.flowOp(command.op))throw new Error("该工具无法执行此指令。");
        const value=name==="sager_read"?store.read(grant.board,command):store.write(grant,command,args.request_id,args.command);
        result={content:[{type:"text",text:JSON.stringify(value)}],structuredContent:value};
      }catch(error){result={isError:true,content:[{type:"text",text:error.message}]};}
    }else{send({id,error:{code:-32601,message:"Method not found"}});continue;}
    send({id,result});
  }
}

async function bodyOf(request) {
  const chunks=[];
  let total=0;
  for await(const chunk of request){
    total+=chunk.length;
    if(total>64*1024*1024)throw new Error("画板包超过本机原型的 64 MiB 上限。");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function serve(store,port,dbPath) {
  const session=randomBytes(24).toString("base64url");
  const source=readFileSync(path.join(__dirname,"../iphone/index.html"),"utf8");
  const page=source.replace("connect-src 'none'","connect-src 'self'")
    .replace("</head>",'<meta name="sager-bridge" content="'+session+'">\n</head>');
  const server=createServer(async (request,response)=>{
    const host="127.0.0.1:"+server.address().port;
    const origin="http://"+host;
    const json=(status,object)=>{
      response.writeHead(status,{"Content-Type":"application/json; charset=utf-8"});
      response.end(JSON.stringify(object));
    };
    response.setHeader("Cache-Control","no-store");
    response.setHeader("X-Content-Type-Options","nosniff");
    if(request.headers.host!==host || (request.headers.origin && request.headers.origin!==origin)){
      json(403,{error:"Forbidden origin"});return;
    }
    const url=new URL(request.url,origin);
    if(request.method==="GET" && url.pathname==="/"){
      response.writeHead(200,{"Content-Type":"text/html; charset=utf-8","X-Frame-Options":"DENY"});response.end(page);return;
    }
    if(url.pathname==="/favicon.ico"){response.writeHead(204);response.end();return;}
    if(request.headers["x-sager-session"]!==session){json(403,{error:"Missing local session"});return;}
    try{
      if(url.pathname==="/api/state" && request.method==="GET"){
        if(url.searchParams.get("after")===String(store.generation())){response.writeHead(304);response.end();}
        else json(200,store.load());
      }else if(url.pathname==="/api/state" && request.method==="PUT"){
        const {generation,state}=await bodyOf(request);
        const result=store.replace(generation,state);
        json(result.conflict?409:200,result);
      }else if(url.pathname==="/api/mcp" && request.method==="GET"){
        const board=url.searchParams.get("board"), permission=url.searchParams.get("permission"), arrange=url.searchParams.get("arrange")==="1";
        if(!["A","B","P"].includes(board)||!["read","add","edit"].includes(permission)){json(400,{error:"Unknown canvas or permission"});return;}
        json(200,{mcpServers:{sagernote:{command:process.execPath,
          args:[__filename,"mcp","--db",dbPath,"--board",board,"--permission",permission,"--client","cursor",...(arrange?["--arrange"]:[])]}}});
      }else json(404,{error:"Not found"});
    }catch(error){json(400,{error:error.message});}
  });
  server.listen(port,"127.0.0.1",()=>console.log("SagerNote http://127.0.0.1:"+server.address().port+"/"));
  return server;
}

async function main() {
  const {values,positionals}=parseArgs({allowPositionals:true,options:{
    db:{type:"string"},port:{type:"string"},board:{type:"string",default:"P"},client:{type:"string",default:"cursor"},
    permission:{type:"string",default:"read"},arrange:{type:"boolean",default:false},import:{type:"string"}
  }});
  const [mode]=positionals;
  if(!["serve","mcp"].includes(mode) || positionals.length!==1)throw new Error("Usage: node bridge.cjs serve|mcp [--db PATH] [--board P] [--permission read|add|edit]");
  if(!["A","B","P"].includes(values.board) || !["read","add","edit"].includes(values.permission) ||
      !/^[a-zA-Z0-9._-]{1,64}$/.test(values.client))throw new Error("Unknown canvas, permission, or client.");
  if(values.import && mode!=="serve")throw new Error("Import is supported with serve.");
  const dbPath=path.resolve(values.db||path.join(os.homedir(),".sagernote","canvas.sqlite"));
  mkdirSync(path.dirname(dbPath),{recursive:true});
  const seed=values.import?JSON.parse(readFileSync(values.import,"utf8")):null;
  const store=new Store(dbPath,seed);
  if(mode==="mcp"){
    try {await stdio(store,{board:values.board,client:values.client,permission:values.permission,arrange:values.arrange});}
    finally {store.close();}
  }else{
    const port=Number(values.port??8765);
    if(!Number.isInteger(port)||port<0||port>65535)throw new Error("Invalid port.");
    serve(store,port,dbPath);
  }
}

main().catch(error=>{console.error(error.message);process.exitCode=1;});
