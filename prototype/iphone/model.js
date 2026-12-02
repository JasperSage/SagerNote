"use strict";

(() => {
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

  function seed(example) {
    const t = topics[example];
    const uid = t.letter;
    const card = (id, kind, title, body, x, y, width, extra = {}) => (
      { id, kind, title, body, x, y, width, rev: 1, ...extra }
    );
    return {
      title: t.title, next: 1, activity: [], cards: [
        card("e_" + uid + "2", "audio", t.source, t.quote, 18, 55, 172,
          { sample: t.file, anchor: t.time, duration: t.duration }),
        card("e_" + uid + "3", "image", t.picture, "页面显示「" + t.status + "」。", 207, 95, 134,
          { sampleStatus: t.status }),
        card("n_" + uid + "1", "note", "现场速记", t.note, 26, 225, 168),
        card("l_" + uid + "1", "link", t.linkTitle, "本次访谈的任务说明与提问顺序。", 209, 300, 130)
      ]
    };
  }

  function fresh() {
    return { version: 1, current: "A", boards: { A: seed("A"), B: seed("B") }, savedRecipe: false };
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

  function composeDraft(board, example, ids) {
    const selected = ids.map(id => getCard(board, id)).filter(Boolean);
    const refs = selected.filter(card => card.body?.trim()).map(card => ({ id: card.id, rev: card.rev }));
    const t = topics[example];
    const audio = selected.find(card => card.sample === t.file);
    const shot = selected.find(card => card.sampleStatus === t.status);
    const sufficient = Boolean(audio && shot) || refs.length >= 2;
    const first = locateCards(board, refs)[0];
    return {
      selected: selected.map(card => ({ id: card.id, rev: card.rev, title: card.title })), refs, sufficient,
      body: audio && shot ? t.finding : first ? "可核对的摘录：「" + short(first.body, 82) + "」" : "",
      question: audio && shot ? t.question : "还需要哪段原话或页面，才能核对这组材料？"
    };
  }

  function log(board, label, card, prior = null) {
    const event = { id: "a_" + board.next++, title: label, node: card.id, rev: card.rev, at: Date.now(), prior };
    board.activity.unshift(event);
    if (board.activity.length > 40) board.activity.pop();
    return event;
  }

  function append(board, values, label = null) {
    const occupied = board.cards.map(card => card.y);
    const nextY = Math.max(382, ...occupied.map(y => y + (y >= 380 ? 126 : 0)));
    const card = {
      id: "n_" + String(board.next++).padStart(3, "0"), x: 19, y: nextY, width: 311, rev: 1, ...values
    };
    board.cards.push(card);
    if (label) log(board, label, card);
    return card;
  }

  function appendFinding(board, draft, doubt) {
    if (locateCards(board, draft.selected).length !== draft.selected.length) {
      throw new Error("选区内容已有变化，请重新提炼。");
    }
    return append(board, {
      kind: "result", title: doubt ? "待追问" : "已采纳发现", body: doubt ? draft.question : draft.body,
      refs: draft.refs, by: "我", outcome: doubt ? "question" : "accepted"
    }, doubt ? "留下一个待追问" : "采纳一条发现");
  }

  function writeFromAgent(board, grant, content, refs, target = null) {
    if (!grant || grant.level === "read") throw new Error("连接当前只有读权限。");
    if (!content.trim()) throw new Error("先写一条要回填的建议。");
    if (locateCards(board, refs).length !== refs.length) throw new Error("出处已变化，请重新打开。");
    if (target) {
      const card = getCard(board, target.id);
      if (grant.level !== "edit" || !card || card.owner !== grant.id) {
        throw new Error("仅能编辑此连接写入、尚未接管的卡片。");
      }
      if (card.rev !== target.rev) throw new Error("卡片已更新，请重新打开后编辑。");
      const prior = { body: card.body, refs: card.refs, owner: card.owner, taken: card.taken };
      card.body = content;
      if (refs.length) card.refs = refs;
      card.rev++;
      log(board, grant.client + " 修改一张卡", card, prior);
      return card;
    }
    return append(board, {
      kind: "result", title: "Agent 建议", body: content, refs, by: grant.client, owner: grant.id, outcome: "draft"
    }, grant.client + " 写回一张卡");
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
    const card = getCard(board, entry.node);
    if (!card || card.rev !== entry.rev) throw new Error("卡片已有更新，撤销会覆盖新内容。");
    if (entry.prior) Object.assign(card, entry.prior, { rev: card.rev + 1 });
    else board.cards.splice(board.cards.indexOf(card), 1);
    entry.undone = true;
    log(board, "我撤销了一次写入", card).reversal = true;
  }

  function capture(fields, kind) {
    const body = String(fields.get("body") || "").trim();
    const title = String(fields.get("title") || "").trim();
    if (kind === "note") {
      if (!body) throw new Error("先写一点要记的内容。");
      return { kind, body, title: title || short(body, 22) };
    }
    if (kind === "link") {
      let url;
      try { url = new URL(String(fields.get("url") || "")); }
      catch { throw new Error("请输入完整的 http 或 https 链接。"); }
      if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
        throw new Error("只保存普通网页链接。");
      }
      return { kind, body, title: title || url.hostname, url: url.href };
    }
    const file = fields.get("file");
    if (!(file instanceof File) || !file.size) throw new Error("先选择一张图片或一段音频。");
    const ext = file.name.split(".").at(-1)?.toLowerCase();
    const media = images.has(ext) && (!file.type || file.type.startsWith("image/")) ? "image" :
      sounds.has(ext) && (!file.type || /^(audio\/|video\/webm$|application\/octet-stream$)/.test(file.type)) ? "audio" : null;
    if (!media) throw new Error("请选择常见图片或音频文件，例如 PNG、JPG、MP3 或 M4A。");
    if (file.size > fileLimit) throw new Error("请选择不超过 12 MB 的文件。");
    return { kind: media, title: title || short(file.name, 64), body, blob: file, filename: file.name };
  }

  function search(board, query) {
    const clean = s => s.normalize("NFKC").toLocaleLowerCase();
    const terms = clean(query.trim()).split(/\s+/u).filter(Boolean);
    if (!terms.length) return [];
    const matches = board.cards.filter(card => {
      const value = clean([card.title, card.body, card.anchor].filter(Boolean).join(" "));
      return terms.every(term => value.includes(term));
    }).slice(0, 8).map(card => {
      const body = clean(card.body || "");
      const firstHit = body.indexOf(terms[0]);
      return { card, excerpt: short(card.body?.slice(Math.max(0, firstHit - 20)) || card.title, 54) };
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

  window.SagerModel = {
    topics, recipe, fresh, getCard, locateCards, short, composeDraft, append, capture, appendFinding,
    writeFromAgent, takeCard, undo, search, projection, storage
  };
})();
