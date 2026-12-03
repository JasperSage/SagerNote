"use strict";

(() => {
  const version = 2;
  const idPattern = /^[a-z0-9][a-z0-9._-]{0,63}$/i;
  const typePattern = /^[a-z][a-z0-9-]*(?:\.[a-z][a-z0-9-]*)+$/;
  const fieldTypes = new Set(["text", "number", "flag", "url", "media"]);
  const mediaKinds = new Set(["image", "audio", "video", "file"]);
  const record = value => value !== null && typeof value === "object" && !Array.isArray(value);

  function text(value, limit, label) {
    if (typeof value !== "string" || value.length > limit) throw new Error(label + "必须是 " + limit + " 字以内的文字。");
    return value.trim();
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
    if (!record(raw) || typeof raw.id !== "string" || raw.id.length > 64 || !typePattern.test(raw.id) ||
        !Number.isInteger(raw.version) || raw.version < 1) {
      throw new Error("类型需要名称空间 ID 和正整数版本，例如 local.shop 的第 1 版。");
    }
    const label = text(raw.label, 24, "类型名称");
    if (!label || !Array.isArray(raw.fields) || !raw.fields.length || raw.fields.length > 8) {
      throw new Error("请填写类型名称并定义 1–8 个字段。");
    }
    const seen = new Set();
    const fields = raw.fields.map(field => {
      if (!record(field) || typeof field.key !== "string" || !/^[a-z][a-z0-9_]{0,23}$/.test(field.key) ||
          seen.has(field.key) || !fieldTypes.has(field.type)) throw new Error("字段键须唯一，类型可用 text、number、flag、url 或 media。");
      const label = text(field.label, 20, "字段名称");
      if (!label) throw new Error("请填写字段名称。");
      seen.add(field.key);
      return { key:field.key, label, type:field.type };
    });
    return { id:raw.id, version:raw.version, label, fields };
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

  function customValues(board, key, values) {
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
      if (field.type === "media") {
        const item = record(value) && board.cards.find(item => item.id === value.id && item.rev === value.rev);
        if (!item || !mediaKinds.has(item.kind)) throw new Error(field.label + "指向的原件已变更。");
        value = {id:item.id,rev:item.rev};
      }
      return [[field.key,value]];
    }));
  }

  function contentText(board, item) {
    const spec = item.type && board.types[item.type];
    const fields = spec?.fields.flatMap(field => {
      if (!Object.hasOwn(item.values || {},field.key)) return [];
      const value = item.values[field.key];
      if (field.type === "media") return board.cards.find(node => node.id === value.id)?.title || [];
      return [field.label + " " + (field.type === "flag" ? (value ? "已勾选" : "未勾选") : value)];
    }) || [];
    return [item.body,item.url,item.anchor,item.filename,spec?.label,...fields].filter(Boolean).join("\n");
  }

  function canvasSnapshot(board) {
    return { format:"sagernote.canvas", version, board };
  }

  const api = { version, idPattern, mediaKinds, text, webURL, manifest, typeKey, migrateBoard,
    installType, customValues, mediaRefs, contentText, canvasSnapshot };
  if (typeof module === "object" && module.exports) module.exports = api;
  else window.SagerCanvas = api;
})();
