"use strict";

(() => {
  const version = 2;
  const idPattern = /^[a-z0-9][a-z0-9._-]{0,63}$/i;
  const typePattern = /^[a-z][a-z0-9-]*(?:\.[a-z][a-z0-9-]*)+$/;
  const fieldTypes = new Set(["text", "number", "flag", "url", "media", "choice", "list"]);
  const accents = new Set(["violet", "cyan", "mint", "amber"]);
  const mediaKinds = new Set(["image", "audio", "video", "file"]);
  const record = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const only = (value, keys) => record(value) && Object.keys(value).every(key => keys.includes(key));

  function text(value, limit, label) {
    const invalid=()=>new Error(label + "必须是 " + limit + " 字以内的文字。");
    if (typeof value !== "string") throw invalid();
    if (value.length>limit) {
      let remaining=limit;
      for (const character of value) if (--remaining<0) throw invalid();
    }
    return value.trim();
  }

  function bodyText(value,limit=18000,label="正文") {
    return text(value,limit,label)?value:"";
  }

  function webURL(value) {
    let url;
    try { url = new URL(text(value, 1200, "网址")); }
    catch { throw new Error("请输入完整的 http 或 https 链接。"); }
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
      throw new Error("只保存普通网页链接。");
    }
    return url.href;
  }

  const typeKey = spec => spec.id + "@" + spec.version;

  function manifest(raw) {
    if (!only(raw,["id","version","label","fields","presentation"]) || typeof raw.id !== "string" || raw.id.length > 64 || !typePattern.test(raw.id) ||
        !Number.isSafeInteger(raw.version) || raw.version < 1) {
      throw new Error("类型需要名称空间 ID 和正整数版本，例如 local.shop 的第 1 版。");
    }
    const label = text(raw.label, 24, "类型名称");
    if (!label || !Array.isArray(raw.fields) || !raw.fields.length || raw.fields.length > 8) {
      throw new Error("请填写类型名称并定义 1–8 个字段。");
    }
    const seen = new Set();
    const fields = raw.fields.map(field => {
      if (!only(field,["key","label","type","options"]) || typeof field.key !== "string" || !/^[a-z][a-z0-9_]{0,23}$/.test(field.key) ||
          field.key==="card_title" || seen.has(field.key) || !fieldTypes.has(field.type)) throw new Error("字段键须唯一，并使用已支持的字段类型。");
      const label = text(field.label, 20, "字段名称");
      if (!label) throw new Error("请填写字段名称。");
      seen.add(field.key);
      const next={key:field.key,label,type:field.type};
      if (field.type==="choice") next.options=itemsOf(field.options,12,32,"选项");
      else if (Object.hasOwn(field,"options")) throw new Error("只有选择字段可以声明选项。");
      return next;
    });
    const spec={id:raw.id,version:raw.version,label,fields};
    if (Object.hasOwn(raw,"presentation")) {
      const options=raw.presentation;
      if (!only(options,["accent","preview"]) || (Object.hasOwn(options,"accent") && !accents.has(options.accent))) {
        throw new Error("卡片配色需要使用内置色。");
      }
      spec.presentation={};
      if (options.accent) spec.presentation.accent=options.accent;
      if (Object.hasOwn(options,"preview")) {
        const preview=itemsOf(options.preview,4,24,"预览字段");
        if (!preview.every(key=>seen.has(key))) throw new Error("预览字段必须已在类型中定义。");
        spec.presentation.preview=preview;
      }
    }
    return spec;
  }

  function itemsOf(value,max,width,label) {
    if (!Array.isArray(value)||!value.length||value.length>max) throw new Error(label+"需要 1–"+max+" 项。");
    const clean=value.map(item=>text(item,width,label));
    if (clean.some(item=>!item)||new Set(clean).size!==clean.length) throw new Error(label+"需要填写内容，且不能重复。");
    return clean;
  }

  const starter = {
    id:"sager.observation", version:1, label:"观察卡", fields:[
      {key:"finding", label:"发现", type:"text"},
      {key:"verified", label:"已核对", type:"flag"},
      {key:"source", label:"原件", type:"media"}
    ]
  };

  function migrateBoard(board) {
    board.layout ||= {};
    board.assets ||= {};
    board.types ||= { [typeKey(starter)]:starter };
    for (const item of board.cards) {
      if (!Object.hasOwn(board.layout,item.id)) {
        board.layout[item.id] = { x:item.x ?? 19, y:item.y ?? 63, width:item.width ?? 311 };
      }
      delete item.x;
      delete item.y;
      delete item.width;
      if (item.blob || item.dataUrl) {
        board.assets[item.id] = { filename:item.filename, blob:item.blob, dataUrl:item.dataUrl };
        item.assetId = item.id;
        delete item.blob;
        delete item.dataUrl;
      }
    }
    // Earlier history can contain a deleted card with its old coordinates and File.
    for (const entry of board.activity) {
      if (entry.removed) migrateBoard({ cards:[entry.removed], layout:board.layout, assets:board.assets, types:board.types, activity:[] });
    }
    return board;
  }

  function installType(board, document) {
    const spec = manifest(document);
    const key = typeKey(spec);
    if (Object.hasOwn(board.types,key) && JSON.stringify(board.types[key]) !== JSON.stringify(spec)) {
      throw new Error("这个 ID 和版本已被使用。请提高版本号。");
    }
    board.types[key] = spec;
    return spec;
  }

  function mediaRefs(board, values) {
    const sources = new Map();
    for (const value of Object.values(values || {})) {
      if (!record(value)) continue;
      const item = board.cards.find(item => item.id === value.id && item.rev === value.rev);
      if (item) sources.set(item.id,{id:item.id,rev:item.rev});
    }
    return [...sources.values()];
  }

  function customValues(board, key, values, {allowStaleMedia=false}={}) {
    const spec = Object.hasOwn(board.types,key) && board.types[key];
    if (!spec || !record(values)) throw new Error("请先添加对应版本的卡片类型。");
    for (const field of Object.keys(values)) {
      if (!spec.fields.some(value => value.key === field)) throw new Error("卡片类型里没有这个字段：" + field);
    }
    return Object.fromEntries(spec.fields.flatMap(field => {
      if (!Object.hasOwn(values,field.key) || values[field.key] === "" || values[field.key] === null) return [];
      let value = values[field.key];
      if (field.type === "text") value = text(value, 1000, field.label);
      if (field.type === "url") value = webURL(value);
      if (field.type === "number" && !Number.isFinite(value)) throw new Error(field.label + "需要填写数字。");
      if (field.type === "flag" && typeof value !== "boolean") throw new Error(field.label + "需要是勾选或未勾选。");
      if (field.type === "choice" && !field.options.includes(value)) throw new Error(field.label + "需要从现有选项中选择。");
      if (field.type === "list") value=itemsOf(value,12,160,field.label);
      if (field.type === "media") {
        if (!only(value,["id","rev"])||typeof value.id!=="string"||!idPattern.test(value.id)||
            !Number.isSafeInteger(value.rev)||value.rev<1) throw new Error(field.label + "需要原件 ID 和版本。");
        const item=board.cards.find(item => item.id === value.id && item.rev === value.rev);
        if ((!item&&!allowStaleMedia)||(item&&!mediaKinds.has(item.kind))) throw new Error(field.label + "指向的原件已变更。");
        value = {id:value.id,rev:value.rev};
      }
      return [[field.key,value]];
    }));
  }

  function prepareElement(board, raw) {
    if (!only(raw,["format","version","type","card","target"]) || raw.format!=="sagernote.element" || raw.version!==1 ||
        !only(raw.card,["title","values"])) throw new Error("需要第 1 版 SagerNote 卡片 JSON。");
    const sandbox={cards:board.cards,types:{...board.types}};
    const spec=installType(sandbox,raw.type), key=typeKey(spec);
    const title=text(raw.card.title,90,"标题") || spec.label;
    const values=customValues(sandbox,key,raw.card.values);
    let prior=null;
    if (Object.hasOwn(raw,"target")) {
      if (!only(raw.target,["id","rev"])) throw new Error("更新需要原卡 ID 和版本。");
      prior=board.cards.find(item=>item.id===raw.target.id&&item.rev===raw.target.rev);
      if (prior?.kind!=="custom"||typeof prior.type!=="string"||!prior.type.startsWith(spec.id+"@")) {
        throw new Error("原卡或版本已变化，请重新读取卡片。");
      }
      if (spec.version<board.types[prior.type]?.version) throw new Error("卡片类型版本不能降级。");
    }
    return {spec,key,title,values,prior};
  }

  function contentText(board, item) {
    const spec = item.type && board.types[item.type];
    const fields = spec?.fields.flatMap(field => {
      if (!Object.hasOwn(item.values || {},field.key)) return [];
      const value = item.values[field.key];
      if (field.type === "media") return board.cards.find(node => node.id === value.id)?.title || [];
      const display=field.type === "flag" ? (value ? "已勾选" : "未勾选") : Array.isArray(value) ? value.join("、") : value;
      return [field.label + " " + display];
    }) || [];
    return [item.body,item.url,item.anchor,item.filename,spec?.label,...fields].filter(Boolean).join("\n");
  }

  function canvasSnapshot(board) {
    return { format:"sagernote.canvas", version, board };
  }

  const api = { version, idPattern, mediaKinds, text, bodyText, webURL, manifest, typeKey, migrateBoard,
    installType, customValues, mediaRefs, prepareElement, contentText, canvasSnapshot };
  if (typeof module === "object" && module.exports) module.exports = api;
  else window.SagerCanvas = api;
})();
