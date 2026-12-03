"use strict";

(() => {
  const C = typeof module === "object" && module.exports ? require("../../core/canvas.js") : window.SagerCanvas;
  const F = typeof module === "object" && module.exports ? require("../../core/flow.js") : window.SagerFlow;
  const topics = {
    A: {
      title: "表单提交", time: "01:42", duration: "03:18", file: "sample-a.wav",
      quote: "我得回列表看有没有交上去。", status: "已提交",
      note: "完成任务后，又开始找提交记录。", source: "表单提交访谈",
      picture: "提交结果页", linkTitle: "访谈提纲", letter: "1",
      finding: "页面已显示提交成功，受访者仍想确认。",
      question: "受访者看见了「已提交」提示吗？"
    },
    B: {
      title: "稍后阅读", time: "00:37", duration: "02:06", file: "sample-b.wav",
      quote: "我想过会儿再看，但我没找到收藏夹。", status: "已收藏",
      note: "受访者想稍后读这篇内容，随后去找收藏夹。", source: "收藏入口访谈",
      picture: "文章收藏页", linkTitle: "阅读任务", letter: "2",
      finding: "受访者想稍后阅读，却没有找到收藏夹。",
      question: "收藏夹的入口是否符合预期？"
    }
  };
  const recipe = {
    schema_version: 1, recipe_version: "1.0.0", name: "访谈提炼",
    input_types: ["audio", "image", "text"],
    steps: ["read_selection", "propose_with_evidence", "review"],
    output_fields: ["finding", "evidence_ids", "follow_up"], capabilities: []
  };
  const fileLimit = 12 * 1024 * 1024;
  const images = new Set(["png", "jpg", "jpeg", "gif", "webp", "avif"]);
  const sounds = new Set(["wav", "mp3", "m4a", "aac", "ogg", "opus", "flac", "webm", "caf"]);
  const videos = new Set(["mp4", "m4v", "mov", "webm", "ogv"]);

  function seed(example) {
    const t = topics[example];
    const uid = t.letter;
    const card = (id, kind, title, body, x, y, width, extra = {}) => (
      { id, kind, title, body, x, y, width, rev: 1, ...extra }
    );
    return prepare({
      title: t.title, next: 1, activity: [], cards: [
        card("e_" + uid + "2", "audio", t.source, t.quote, 18, 55, 172,
          { sample: t.file, anchor: t.time, duration: t.duration }),
        card("e_" + uid + "3", "image", t.picture, "页面显示「" + t.status + "」。", 207, 95, 134,
          { sampleStatus: t.status }),
        card("n_" + uid + "1", "note", "现场速记", t.note, 26, 225, 168),
        card("l_" + uid + "1", "link", t.linkTitle, "本次访谈的任务说明与提问顺序。", 209, 300, 130),
        card("n_" + uid + "0", "note", t.title + "：访谈记录", t.finding + "\n\n下次访谈问问：" + t.question, 18, 393, 311,
          { refs: [{ id: "e_" + uid + "2", rev: 1 }, { id: "e_" + uid + "3", rev: 1 }] })
      ]
    });
  }

  function prepare(board) {
    C.migrateBoard(board);
    F.ensure(board);
    return board;
  }

  function personal() { return prepare({ title: "我的画板", next: 1, activity: [], cards: [] }); }

  function fresh() {
    return { version: C.version, current: "A", boards: { A: seed("A"), B: seed("B"), P: personal() } };
  }

  function getCard(board, id) {
    return board.cards.find(card => card.id === id);
  }

  function locateCards(board, refs = []) {
    return refs.map(ref => getCard(board, ref.id)).filter((card, index) => {
      return card && card.rev === refs[index].rev;
    });
  }

  const short = (s, max = 100) => {
    const chars = Array.from((s || "").replace(/\s+/gu, " ").trim());
    return chars.length > max ? chars.slice(0, max).join("") + "…" : chars.join("");
  };

  function log(board, label, card, prior = null) {
    const event = { id: "a_" + board.next++, title: label, node: card.id, rev: card.rev, at: Date.now(), prior };
    board.activity.unshift(event);
    if (board.activity.length > 40) board.activity.pop();
    return event;
  }

  function append(board, values, label = null) {
    const nextY = board.cards.reduce((y,item) => Math.max(y, board.layout[item.id].y + 180),63);
    const {blob,dataUrl,filename,...content} = values;
    let id;
    do {id="n_"+String(board.next++).padStart(3,"0");}
    while(Object.hasOwn(board.layout,id));
    const card = {
      id, rev: 1, updated: Date.now(), ...content
    };
    board.layout[card.id] = {x:19,y:nextY,width:311};
    if (blob || dataUrl) {
      board.assets[card.id] = {filename,blob,dataUrl};
      Object.assign(card,{assetId:card.id,filename});
    }
    board.cards.push(card);
    F.insert(board,card);
    if (label) log(board, label, card);
    return card;
  }

  function writeFromAgent(board, grant, content, refs, target = null) {
    if (!grant || grant.level === "read") throw new Error("当前连接为只读。");
    if (!content.trim()) throw new Error("请输入卡片内容。");
    if (locateCards(board, refs).length !== refs.length) throw new Error("来源已更新。请重新打开。");
    if (target) {
      const card = getCard(board, target.id);
      if (grant.level !== "edit" || !card || card.owner !== grant.id) {
        throw new Error("仅能编辑此连接写入、尚未接管的卡片。");
      }
      if (card.rev !== target.rev) throw new Error("卡片已更新，请重新打开后编辑。");
      const prior = { body: card.body, refs: card.refs, owner: card.owner, taken: card.taken };
      card.body = content;
      card.updated = Date.now();
      if (refs.length) card.refs = refs;
      card.rev++;
      log(board, grant.client + " 编辑了卡片", card, prior);
      return card;
    }
    return append(board, {
      kind: "result", title: "AI 建议", body: content, refs, by: grant.client, owner: grant.id, outcome: "draft"
    }, grant.client + " 添加了卡片");
  }

  function takeCard(board, id) {
    const card = getCard(board, id);
    if (!card?.owner) return;
    const prior = { body: card.body, refs: card.refs, owner: card.owner, taken: card.taken };
    card.owner = null;
    card.taken = true;
    card.rev++;
    log(board, "我接管了一张卡", card, prior);
  }

  function undo(board, entryId) {
    const entry = board.activity.find(item => item.id === entryId);
    if (!entry || entry.undone || entry.reversal) throw new Error("这项操作已结束。");
    if (entry.removed) {
      if (getCard(board,entry.node)) throw new Error("卡片已恢复。");
      board.cards.push(entry.removed);
      F.restore(board,entry.removed.id,entry.flow);
      entry.undone = true;
      log(board, "恢复卡片", entry.removed).reversal = true;
      return;
    }
    const card = getCard(board, entry.node);
    if (!card || card.rev !== entry.rev) throw new Error("卡片已有更新，撤销会覆盖新内容。");
    if (entry.prior) Object.assign(card, entry.prior, { rev: card.rev + 1 });
    else {board.cards.splice(board.cards.indexOf(card), 1); F.remove(board,card.id);}
    entry.undone = true;
    log(board, "撤销编辑", card).reversal = true;
  }

  function restore(existing) {
    if (!existing?.boards?.A || !existing?.boards?.B || ![1,C.version].includes(existing.version)) return fresh();
    existing.boards.P ||= personal();
    if (!Object.hasOwn(existing.boards,existing.current)) existing.current = "A";
    for (const board of Object.values(existing.boards)) prepare(board);
    existing.version = C.version;
    return existing;
  }

  function draftNote(board, ids, example) {
    const cards = ids.map(id => getCard(board,id)).filter(Boolean);
    const topic = topics[example];
    const known = topic && cards.some(card => card.sample === topic.file) &&
      cards.some(card => card.sampleStatus === topic.status);
    const sources = cards.map(card => ({ id: card.id, rev: card.rev }));
    let body;
    if (known) body = topic.finding + "\n\n原话\n「" + topic.quote + "」\n\n下次确认\n" + topic.question;
    else body = cards.map(card => {
      const description=short(C.contentText(board,card),180);
      return "• " + card.title + (description ? "\n" + description : "");
    }).slice(0,28).join("\n\n");
    return { title: (known ? topic.title : cards[0]?.title || "笔记") + "摘要", body, refs: sources };
  }

  function saveCustom(board, key, title, fields, prior) {
    const values = C.customValues(board,key,fields);
    const oldMedia = new Set(Object.values(prior?.values || {}).filter(value=>value && typeof value==="object").map(value=>value.id));
    const refs = new Map((prior?.refs || []).filter(ref=>!oldMedia.has(ref.id)).map(ref=>[ref.id,ref]));
    for(const ref of C.mediaRefs(board,values))refs.set(ref.id,ref);
    const data = {kind:"custom",title:C.text(title,90,"标题") || board.types[key].label,type:key,values,refs:[...refs.values()]};
    if (!prior) return append(board,data,"添加卡片");
    const previous = {title:prior.title,values:prior.values,refs:prior.refs,owner:prior.owner,updated:prior.updated};
    Object.assign(prior,data,{rev:prior.rev+1,updated:Date.now(),owner:null});
    log(board,"编辑卡片",prior,previous);
    return prior;
  }

  function saveNote(board, editor) {
    const title = editor.title.trim() || "无标题笔记";
    const body = editor.body.trim();
    if (!editor.id && !editor.title.trim() && !body && !editor.refs.length) throw new Error("请填写标题或正文。");
    const record = { title, body, refs: editor.refs.slice() };
    if (!editor.id) return append(board, { kind: "note", ...record }, "新建笔记");
    const card = getCard(board,editor.id);
    if (!card || card.rev !== editor.rev) throw new Error("这条笔记刚被改过。请重新打开。");
    if (card.title === title && card.body === body && JSON.stringify(card.refs || []) === JSON.stringify(record.refs)) return card;
    const prior = { title: card.title, body: card.body, refs: card.refs, owner: card.owner, taken: card.taken, updated: card.updated };
    Object.assign(card, record, { updated: Date.now(), rev: card.rev + 1 });
    if (card.owner) {
      card.owner = null;
      card.taken = true;
    }
    log(board,"编辑笔记",card,prior);
    return card;
  }

  function removeCard(board, id) {
    const card = getCard(board,id);
    if (!card) return;
    Object.assign(log(board,"删除卡片",card),{removed:card,flow:F.remove(board,id)});
    board.cards.splice(board.cards.indexOf(card),1);
  }

  function capture(fields, kind) {
    const body = String(fields.get("body") || "").trim();
    const title = String(fields.get("title") || "").trim();
    if (kind === "note") {
      if (!body) throw new Error("请输入正文。");
      return { kind, body, title: title || short(body, 22) };
    }
    if (kind === "link") {
      const url = C.webURL(String(fields.get("url") || ""));
      return { kind, body, title: title || new URL(url).hostname, url };
    }
    const file = fields.get("file");
    if (!(file instanceof File) || !file.size) throw new Error("请选择文件。");
    const ext = file.name.split(".").at(-1)?.toLowerCase();
    const media = images.has(ext) && (!file.type || file.type.startsWith("image/")) ? "image" :
      sounds.has(ext) && (!file.type || file.type.startsWith("audio/")) ? "audio" :
      videos.has(ext) && (!file.type || file.type.startsWith("video/")) ? "video" : "file";
    if (file.size > fileLimit) throw new Error("请选择不超过 12 MB 的文件。");
    return { kind: media, title: title || short(file.name, 64), body, blob: file, filename: file.name };
  }

  function search(board, query) {
    const clean = s => s.normalize("NFKC").toLocaleLowerCase();
    const terms = clean(query.trim()).split(/\s+/u).filter(Boolean);
    if (!terms.length) return [];
    const matches = board.cards.filter(card => {
      const value = clean([card.title, C.contentText(board,card)].filter(Boolean).join(" "));
      return terms.every(term => value.includes(term));
    }).slice(0, 8).map(card => {
      const content = C.contentText(board,card);
      const body = clean(content);
      const firstHit = body.indexOf(terms[0]);
      return { card, excerpt: short(content.slice(Math.max(0, firstHit - 20)) || card.title, 54) };
    });
    const encoder = new TextEncoder();
    let bytes = 0;
    return matches.filter(row => {
      bytes += encoder.encode(row.card.id + "@" + row.card.rev + " " + row.excerpt + "\n").length;
      return bytes <= 1200;
    });
  }

  function projection(rows, bytes = 1200) {
    const encoder = new TextEncoder();
    const all = rows.join("\n");
    const serialized = encoder.encode(all);
    if (serialized.length <= bytes) return all;
    return new TextDecoder("utf-8", { fatal: false }).decode(serialized.slice(0, bytes - 4)).replace(/\uFFFD$/u, "") + "…";
  }

  function storage() {
    let db = null;
    let ready = null;
    const open = () => {
      if (ready) return ready;
      ready = new Promise((resolve, reject) => {
        const request = indexedDB.open("sagernote-mobile-web", 1);
        request.onupgradeneeded = () => request.result.createObjectStore("boards");
        request.onsuccess = () => { db = request.result; resolve(db); };
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(new Error("本地画布存储暂不可用。"));
      });
      return ready;
    };
    return {
      async load() {
        const connection = await open();
        return new Promise((resolve, reject) => {
          const result = connection.transaction("boards").objectStore("boards").get("current");
          result.onsuccess = () => resolve(result.result);
          result.onerror = () => reject(result.error);
        });
      },
      async save(model) {
        if (!db) await open();
        return new Promise((resolve, reject) => {
          const tx = db.transaction("boards", "readwrite");
          tx.objectStore("boards").put(model, "current");
          tx.oncomplete = () => resolve();
          tx.onabort = tx.onerror = () => reject(tx.error);
        });
      }
    };
  }

  const api = {
    topics, recipe, fresh, restore, getCard, locateCards, short, draftNote, saveNote, saveCustom, removeCard, append, capture,
    writeFromAgent, takeCard, undo, search, projection, storage, log
  };
  if (typeof module === "object" && module.exports) module.exports=api;
  else window.SagerModel = api;
})();
