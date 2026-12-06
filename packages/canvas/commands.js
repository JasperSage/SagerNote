"use strict";

const C = require("./canvas.js");

function parseRef(value,required = true) {
  if (typeof value !== "string") throw new Error("需要卡片引用，例如 n_001@1。");
  const [id, revision, ...rest] = value.split("@");
  if (!C.idPattern.test(id) || rest.length || (required && !revision) ||
      (revision !== undefined && (!/^[1-9]\d*$/.test(revision) || !Number.isSafeInteger(Number(revision))))) {
    throw new Error("需要卡片引用，例如 n_001@1。");
  }
  return {id,rev:revision ? Number(revision) : null};
}

function limit(value, fallback = 8) {
  if (!value) return fallback;
  if (Number(value)<1 || Number(value)>20) throw new Error("条数须在 1–20 之间。");
  return Number(value);
}

const flowOp=op=>["link","unlink","sort"].includes(op);
function flowVersion(value){
  const revision=Number(value);
  if(!Number.isSafeInteger(revision)||revision<1)throw new Error("画板顺序版本无效。");
  return revision;
}

function parse(command) {
  if (typeof command !== "string" || Buffer.byteLength(command,"utf8")>8192) throw new Error("命令需要是 8 KiB 以内的短字符串。");
  const line=command.trim();
  let match;
  if ((match=/^(outline|context)(?: (\d+)(?: (\d+))?)?$/.exec(line))) {
    const offset=Number(match[3]||0);
    if(!Number.isSafeInteger(offset))throw new Error("大纲位置超出范围。");
    return {op:match[1],limit:limit(match[2]),offset};
  }
  if ((match=/^(link|unlink) (\S+) (\S+) @(\d+)$/.exec(line))&&C.idPattern.test(match[2])&&C.idPattern.test(match[3])) {
    return {op:match[1],from:match[2],to:match[3],flowRev:flowVersion(match[4])};
  }
  if ((match=/^sort @(\d+)$/.exec(line)))return {op:"sort",flowRev:flowVersion(match[1])};
  if ((match=/^find ("(?:[^"\\]|\\.)*")(?: (\d+))?$/.exec(line))) {
    const query=C.text(JSON.parse(match[1]),120,"检索词");
    if (!query) throw new Error("请提供检索词。");
    return {op:"find",query,limit:limit(match[2])};
  }
  if ((match=/^open (\S+)(?: (\d+))?$/.exec(line))) {
    const offset=Number(match[2] || 0);
    if (!Number.isSafeInteger(offset) || offset>30000) throw new Error("续读位置超出范围。");
    return {op:"open",ref:parseRef(match[1],false),offset};
  }
  if ((match=/^asset (\S+)(?: (\d+))?$/.exec(line))) {
    const offset=Number(match[2]||0);
    if(!Number.isSafeInteger(offset))throw new Error("原件位置超出范围。");
    return {op:"asset",ref:parseRef(match[1]),offset};
  }
  if ((match=/^type ([a-z][a-z0-9.-]{1,63}@[1-9]\d*)$/.exec(line))) return {op:"type",key:match[1]};
  if ((match=/^add (\{[\s\S]*\})$/.exec(line))) return {op:"add",value:JSON.parse(match[1])};
  if ((match=/^edit (\S+) (\{[\s\S]*\})$/.exec(line))) return {op:"edit",ref:parseRef(match[1]),value:JSON.parse(match[2])};
  throw new Error("可用指令为 outline、context、find、open、asset、type、add、edit、link、unlink 和 sort。");
}

function toPatch(board, input, previous, {resolveExternal}={}) {
  const allowed=new Set(["title","text","refs","values",...(previous?[]:["kind","type"]),
    ...((previous?.kind||input.kind)==="link"?["url"]:[])]);
  for (const key of Object.keys(input)) {
    if (!allowed.has(key)) throw new Error("不支持修改字段 "+key+"。");
  }
  const kind=previous?.kind||input.kind;
  if (!["note","summary","link","custom"].includes(kind)) throw new Error("kind 须为 note、summary、link 或 custom。");
  const next = { kind };
  next.title = Object.hasOwn(input,"title") ? C.text(input.title,90,"标题") : previous?.title || "";
  next.body = Object.hasOwn(input,"text") ? C.bodyText(input.text,18000,"文字") : previous?.body || "";
  if (!next.title) throw new Error("请填写卡片标题。");
  if (kind==="link") next.url=Object.hasOwn(input,"url")?C.webURL(input.url):previous?.url||C.webURL(input.url);
  if (kind==="custom") {
    next.type=previous?.type||C.text(input.type,84,"类型");
    next.values=C.customValues(board,next.type,Object.hasOwn(input,"values")?input.values:previous?.values || {});
  }else if (Object.hasOwn(input,"values") || Object.hasOwn(input,"type")) throw new Error("只有自定义卡片才有类型和自定义字段。");
  const provided = Object.hasOwn(input,"refs") ? input.refs : null;
  if (Object.hasOwn(input,"refs") && (!Array.isArray(provided) || provided.length>8)) {
    throw new Error("refs 须是至多 8 个 id@rev 的列表。");
  }
  const refs = provided ? provided.map(ref=>{
    if(typeof ref==="string")return parseRef(ref);
    if(!resolveExternal)throw new Error("跨资料来源需要获准的资料库连接。");
    return resolveExternal(ref);
  }) : previous?.refs || [];
  const sources=new Map();
  if(!provided)for(const ref of refs)sources.set((ref.board_id||"")+":"+ref.id,ref);
  for (const ref of [...(provided?refs:[]),...C.mediaRefs(board,next.values)]) {
    if(ref.board_id){sources.set(ref.board_id+":"+ref.target_id,ref);continue;}
    if (previous?.id===ref.id || !board.cards.some(item=>item.id===ref.id && item.rev===ref.rev)) {
      throw new Error("出处已修改或无权读取，请重新打开这张原件。");
    }
    sources.set(":"+ref.id,ref);
  }
  next.refs = [...sources.values()];
  if ((kind==="note" || kind==="summary") && !next.body && !next.refs.length) throw new Error("请填写文字或引用原件。");
  return next;
}

const clean = text => text.normalize("NFKC").toLowerCase();
function words(text) {
  const runs=clean(text).match(/\p{Script=Han}+|(?:(?!\p{Script=Han})[\p{L}\p{N}])+/gu)||[];
  return runs.map(run=>{
    const chars=Array.from(run);
    return /^\p{Script=Han}/u.test(run)&&chars.length>1
      ?chars.slice(1).map((char,index)=>chars[index]+char).join(" "):run;
  });
}
const tokens = text => words(text).join(" ");
const queryTerms = text => words(text).map(word=>'"'+word+'"').join(" AND ");

function pageText(value, offset, maxBytes) {
  const chars=Array.from(value);
  let end=Math.min(offset,chars.length), bytes=0;
  for(;end<chars.length;end++){
    const size=Buffer.byteLength(chars[end],"utf8");
    if(bytes+size>maxBytes)break;
    bytes+=size;
  }
  return {text:chars.slice(offset,end).join(""), next_offset:end<chars.length?end:null};
}

function excerpt(value,query) {
  const first=clean(value).indexOf(clean(query).split(/\s/u)[0]);
  const start=Math.max(0,first-18);
  return pageText(value.slice(start),0,240).text;
}

function compactRows(rows,maxBytes=1200) {
  const results=[];
  let used=0;
  for(const row of rows){
    used+=Buffer.byteLength(JSON.stringify(row),"utf8")+1;
    if(used>maxBytes)break;
    results.push(row);
  }
  return results;
}

module.exports={parse, parseRef, toPatch, tokens, queryTerms, pageText, excerpt, compactRows, flowOp};
