"use strict";

const modelApi = window.SagerModel;
const byId = id => document.getElementById(id);
const phone = byId("phone");
const board = byId("board");
const stage = byId("stage");
const sheet = byId("sheet");
const sheetBody = byId("sheet-body");
const encoder = new TextEncoder();
const local = modelApi.storage();
const icons = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  lasso: '<path d="M10.5 19C5 18.5 2.5 15 3.4 11.1 4.5 6.5 10 3 15.2 4.1c4.3.9 6.4 4 5 7.8-1.6 4.4-7.9 6.8-11 4.7-1.9-1.3-.8-3.1 1.5-2.8 2.2.3 2 4.5-1 6.5l-2 1"/>',
  multi: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 2.7 2.7L16 9.5"/>',
  spark: '<path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  connect: '<path d="M8 6v5m8-5v5M6 11h12v3a6 6 0 0 1-6 6v1m-6-7v-3"/>',
  book: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 16h14M9 8h6"/>',
  fit: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/><circle cx="12" cy="12" r="2"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="m14.5 5-7 7 7 7"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  audio: '<path d="M3 11v2M7.5 8v8M12 4v16m4.5-12v8M21 10v4"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m4 16 5-5 3.5 3.5 3-3 4.5 4.5"/><circle cx="15.8" cy="8" r=".8"/>',
  note: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 8h7m-7 4h7m-7 4h5"/>',
  link: '<path d="m9.5 15 5-5m-8 9h0a4 4 0 0 1-2.8-6.8l3.3-3.3a4 4 0 0 1 5.6 0m-1.2 5.9a4 4 0 0 0 5.6 0l3.4-3.4a4 4 0 1 0-5.7-5.7l-1.5 1.5"/>',
  result: '<path d="m5 6 2 1 1 2m8-4v5m-2-2h5M5 14l3 3 5-5"/><path d="M6 20h12"/>'
};
const icon = name => '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
const mark = '<svg class="mark" viewBox="0 0 38 38" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" aria-hidden="true"><path d="M12 28c-7-1-9-6-5-12 4-5 13-9 19-6 7 3 5 10 0 14-4 3-12 5-14 1-1-3 5-4 4-1-1 5-6 8-12 9"/><path d="M20 19c3-2 6-5 7-9m-8 10c3 0 6 1 8 2"/></svg><span>SagerNote</span>';
const safe = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const button = (action, label, type = "secondary", extra = "") =>
  '<button type="button" class="' + type + '" data-action="' + action + '"' + extra + ">" + safe(label) + "</button>";
const actions = (...buttons) => '<div class="actions">' + buttons.join("") + "</div>";
const kindLabels = { audio: "录音", image: "图片", note: "短记", link: "链接", result: "已写入" };
const agentLevels = { read: "只读", add: "读＋允许追加", edit: "读＋追加＋编辑自己的卡" };
const wave = () => '<div class="wave" aria-hidden="true">' + [10,16,25,17,9,21,12,6,11,23,19,9,14,24,26,16,7,13,19,23,13,6,15,21,11,6]
  .map(level => '<i style="--level:' + level + 'px"></i>').join("") + "</div>";

let model = modelApi.fresh();
let mode = "idle";
let selected = new Set();
let checked = new Set();
let draft = null;
let view = null;
let trigger = null;
let storageAvailable = false;
let ready = false;
let savingId = 0;
let noticeTimer = 0;
let captures = {};
let agent = newAgent();
const uploads = new Map();

const currentBoard = () => model.boards[model.current];
const cardById = id => modelApi.getCard(currentBoard(), id);

function newAgent() {
  return { client: "Cursor", level: "read", grant: null, query: "提交", input: "", rows: [], refs: [],
    command: "", result: "", kind: "", target: null, written: null, priorWrite: "" };
}

function notify(text) {
  byId("notice").textContent = text;
  window.clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => { byId("notice").textContent = ""; }, 2700);
}

function saveModel() {
  if (!storageAvailable) return;
  const ticket = ++savingId;
  byId("saving").textContent = "保存中";
  local.save(model).then(() => {
    if (ticket === savingId) byId("saving").textContent = "本机已保存";
  }).catch(() => {
    if (ticket === savingId) {
      byId("saving").textContent = "本次会话";
      storageAvailable = false;
    }
  });
}

function urlFor(blob) {
  if (!uploads.has(blob)) uploads.set(blob, URL.createObjectURL(blob));
  return uploads.get(blob);
}

function cleanMedia() {
  const visible = new Set(Object.values(model.boards).flatMap(b => b.cards).map(c => c.blob).filter(Boolean));
  for (const [asset, url] of uploads) {
    if (visible.has(asset)) continue;
    URL.revokeObjectURL(url);
    uploads.delete(asset);
  }
}

function mockShot(label, large = false) {
  return '<div class="thumb-example' + (large ? " large-shot" : "") + '"><div class="shot-lines" aria-hidden="true"><i></i><i></i></div><span class="shot-status">' +
    icon("check") + safe(label) + "</span></div>";
}

function drawCard(card) {
  const kind = card.kind;
  const isAgent = kind === "result" && card.by && card.by !== "我";
  const label = isAgent ? card.by + (card.taken ? " · 已接管" : " 写入") :
    kind === "result" ? (card.outcome === "question" ? "存疑" : "已采纳") : kindLabels[kind];
  let preview = "";
  if (kind === "audio") preview = wave() + '<span class="card-number">' + safe(card.duration || card.filename || "已导入音频") + "</span>";
  else if (kind === "image" && card.sampleStatus) preview = mockShot(card.sampleStatus);
  else if (kind === "image" && card.blob) preview = '<img class="thumb" src="' + safe(urlFor(card.blob)) + '" alt="">';
  else if (card.body) preview = '<span class="card-snippet">' + safe(card.body) + "</span>";
  const pressed = mode === "idle" ? "" : ' aria-pressed="' + selected.has(card.id) + '"';
  return '<button type="button" class="card" data-id="' + safe(card.id) + '" data-kind="' + kind + '"' + pressed +
    ' style="left:' + card.x + "px;top:" + card.y + "px;width:" + card.width + 'px"><span class="card-kicker">' + icon(kind) + safe(label) +
    '</span><strong>' + safe(card.title) + '</strong>' + preview + '<span class="card-check" aria-hidden="true">' + icon("check") + "</span></button>";
}

function refreshUI(redraw = true) {
  const data = currentBoard();
  if (redraw) {
    cleanMedia();
    stage.innerHTML = data.cards.map(drawCard).join("");
  } else {
    for (const el of stage.querySelectorAll(".card")) {
      if (mode === "idle") el.removeAttribute("aria-pressed");
      else el.setAttribute("aria-pressed", selected.has(el.dataset.id));
    }
  }
  board.dataset.mode = mode;
  byId("board-subtitle").textContent = data.title + " · 样例 " + model.current;
  byId("board-tip").textContent = mode === "lasso" ? "沿材料外围画圈，松手后可点按增减" :
    mode === "multi" ? "点材料加入选区，再点一次移出" : "长按空白圈选 · 双指缩放";
  byId("count").textContent = selected.size ? "已选 " + selected.size + " 张卡" : data.cards.length + " 张卡";
  byId("run").disabled = !selected.size;
  byId("agent-dot").hidden = !agent.grant;
  byId("activity-dot").hidden = !data.activity.length;
  for (const selector of ["lasso", "multi"]) {
    phone.querySelector('[data-action="' + selector + '"]').setAttribute("aria-pressed", mode === selector);
  }
}

const gestures = createSagerGestures(board, stage, byId("ink-path"), {
  mode: () => mode,
  armLasso() { mode = "lasso"; refreshUI(false); },
  cancelArm() { mode = "idle"; refreshUI(false); },
  select(ids) {
    selected = new Set(ids);
    refreshUI(false);
    if (!ids.length) notify("没有圈住卡片中心，试试画大一点。");
  },
  move(id, x, y) {
    const card = cardById(id);
    if (!card) return;
    Object.assign(card, { x, y });
    saveModel();
  }
});

function focusCard(id) {
  const element = Array.from(stage.querySelectorAll(".card")).find(card => card.dataset.id === id);
  if (!element) return;
  gestures.scrollTo(element);
  element.focus({ preventScroll: true });
}

function clearSelection() {
  mode = "idle";
  selected.clear();
  gestures.clear();
}

function dimensions() {
  const rect = phone.getBoundingClientRect();
  const available = window.visualViewport;
  const bottom = Math.min(rect.bottom, available ? available.height + available.offsetTop : window.innerHeight);
  sheet.style.setProperty("--sheet-left", rect.left + "px");
  sheet.style.setProperty("--sheet-width", rect.width + "px");
  sheet.style.setProperty("--sheet-bottom", Math.max(0, window.innerHeight - bottom) + "px");
  sheet.style.setProperty("--sheet-height", Math.max(228, Math.min((bottom - rect.top)*.86, bottom - rect.top - 42)) + "px");
}

function stopAudio() {
  sheet.querySelectorAll("audio").forEach(element => element.pause());
}

function redrawSheet(focus = false, keepScroll = false) {
  if (!view) return;
  const previous = sheet.scrollTop;
  stopAudio();
  const titles = { collect: "收进画布", review: "审阅建议", detail: "查看素材", recipe: "访谈方子", agent: "连接 Agent", activity: "画布活动" };
  byId("sheet-title").textContent = view.data.title || titles[view.name];
  byId("sheet-back").hidden = !view.parent;
  const render = { collect: renderCollector, review: renderReview, detail: renderDetail, recipe: renderRecipe, agent: renderAgent, activity: renderActivity };
  sheetBody.innerHTML = render[view.name](view.data);
  dimensions();
  sheet.scrollTop = keepScroll ? previous : 0;
  if (focus) byId("sheet-title").focus({ preventScroll: true });
}

function show(name, data = {}, parent = null) {
  if (!sheet.open) {
    trigger = document.activeElement;
    dimensions();
    sheet.showModal();
  }
  view = { name, data, parent };
  redrawSheet(true);
}

function closeSheet() {
  if (view?.name === "collect" && byId("collect-form")) collectFields();
  stopAudio();
  view = null;
  sheet.close();
  if (trigger?.isConnected) trigger.focus({ preventScroll: true });
  else phone.focus({ preventScroll: true });
}

function goBack() {
  if (!view?.parent) return closeSheet();
  view = view.parent;
  redrawSheet(true);
}

function renderCollector({ type = "note" }) {
  const names = { note: "短记", link: "链接", file: "图片 / 音频" };
  const tabs = '<div class="tabs" aria-label="素材类型">' + Object.entries(names).map(([kind,label]) =>
    button("capture-type",label,"secondary",' data-type="' + kind + '" aria-pressed="' + (type === kind) + '"')).join("") + "</div>";
  const title = '<label class="field">名称（可选）<input name="title" maxlength="70" value="' + safe(captures.title) + '"></label>';
  const file = '<label class="field">选择图片或音频<input name="file" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif,audio/*,.m4a,.caf"></label>';
  const url = '<label class="field">网页链接<input name="url" inputmode="url" value="' + safe(captures.url) + '" maxlength="1000" placeholder="https://"></label>';
  const text = '<label class="field">' + (type === "note" ? "短记内容" : "摘录（可选）") +
    '<textarea name="body" maxlength="2600" placeholder="' + (type === "note" ? "贤者也会忘，先记下。" : "留一段能检索的文字") + '">' + safe(captures.body) + "</textarea></label>";
  return tabs + '<form id="collect-form" class="form" data-type="' + type + '">' + title +
    (type === "link" ? url : type === "file" ? file + (captures.file ? '<p class="help">已选 ' + safe(captures.file.name) + "</p>" : "") : "") +
    text + '<p class="error" id="collect-error" role="status"></p><button class="primary" type="submit">放到画布</button></form>';
}

function evidenceRow(card, action = "open", detail = "") {
  return '<button class="evidence" type="button" data-action="' + action + '" data-id="' + safe(card.id) + '">' + icon(card.kind) +
    '<span><strong>' + safe(card.anchor ? "录音 " + card.anchor : card.title) + '</strong><small>' +
    safe(detail || (checked.has(card.id) ? "已打开出处" : card.id + "@" + card.rev)) + "</small></span>" + icon("right") + "</button>";
}

function renderReview() {
  const refs = modelApi.locateCards(currentBoard(), draft.refs);
  const canAdopt = draft.sufficient && refs.length > 0 && refs.length === draft.refs.length && refs.some(card => checked.has(card.id));
  return '<p class="kicker">离线模拟 · 读取 ' + draft.selected.length + ' 张选中的卡</p><h3 class="sheet-title">' +
    safe(draft.sufficient ? draft.body : "这组材料还缺依据") + '</h3>' +
    (refs.length ? '<div class="evidence-list">' + refs.map(card => evidenceRow(card,"review-source")).join("") + "</div>" : "") +
    '<p class="question"><strong>待追问</strong>　' + safe(draft.question) + "</p>" +
    '<p class="help">' + (canAdopt ? "采纳会写回当前画布。" : draft.sufficient ? "先打开一条出处，确认后再采纳。" : "可加选录音或截图，也可以先保留这个问题。") + "</p>" +
    actions(button("doubt","存疑"), button("adopt","采纳发现","primary",canAdopt ? "" : " disabled"));
}

function renderDetail({ id }) {
  const card = cardById(id);
  if (!card) return '<p class="help">这张卡已从画布移除。</p>';
  const kind = card.kind;
  let media = "";
  if (kind === "audio") {
    const src = card.blob ? urlFor(card.blob) : card.sample;
    media = '<audio class="audio-player" controls preload="metadata" src="' + safe(src) + '"></audio>' +
      (card.anchor ? '<p class="help">合成录音片段，原访谈位置 ' + safe(card.anchor) + "。</p>" : "");
  } else if (kind === "image") {
    media = card.blob ? '<img class="media-preview" src="' + safe(urlFor(card.blob)) + '" alt="' + safe(card.title) + '">' :
      mockShot(card.sampleStatus, true);
  } else if (card.url) {
    media = '<p class="inline-code">' + safe(card.url) + "</p>";
  }
  const heading = (card.anchor ? "证据位置 " + card.anchor + " · " : "") + card.id + "@" + card.rev;
  const refs = modelApi.locateCards(currentBoard(), card.refs);
  return '<p class="kicker">' + safe(heading) + '</p><h3 class="sheet-title">' + safe(card.title) + '</h3>' + media +
    (card.body ? '<div class="' + (card.anchor ? "quote" : "sheet-text") + '">' + safe(card.body) + "</div>" : "") +
    (card.by ? '<p class="help">写入者 ' + safe(card.by) + (card.taken ? " · 已由我接管" : "") + "</p>" : "") +
    (card.refs?.length > refs.length ? '<p class="question">部分出处已变化或被撤销。</p>' : "") +
    (refs.length ? '<div class="evidence-list">' + refs.map(item => evidenceRow(item)).join("") + "</div>" : "") +
    (card.owner ? actions(button("take","接管这张卡","secondary",' data-id="' + safe(card.id) + '"')) : "");
}

function renderRecipe() {
  return '<p class="kicker">' + (model.savedRecipe ? "已保存到本机" : "内置公开方子") + '</p><h3 class="sheet-title">访谈提炼</h3>' +
    '<ol class="steps"><li>读取这次圈住的素材</li><li>生成带出处的发现与追问</li><li>核对后采纳，证据不足就存疑</li></ol>' +
    '<p class="help">方子包含步骤和输出格式。材料保存在各自的画布。</p>' +
    actions(button("export","导出 JSON"),button("save-recipe",model.savedRecipe ? "已保存" : "保存方子","primary",model.savedRecipe ? " disabled" : "")) +
    actions(button("next-example","用样例 " + (model.current === "A" ? "B" : "A") + " 再跑"));
}

function renderAgent() {
  if (!agent.grant) {
    return '<p class="kicker">授权当前画布 · 样例 ' + model.current + '</p><p class="help">演示在本页模拟 ChatGPT、Cursor 或 API 的读写。授权范围只包含这张板，连接随当前页面会话结束。</p>' +
      '<form class="form" id="grant-form"><label class="field">客户端<select name="client">' +
      ["Cursor","ChatGPT","API"].map(name => '<option' + (name === agent.client ? " selected" : "") + ">" + name + "</option>").join("") +
      '</select></label><label class="field">画布权限<select name="level">' +
      Object.entries(agentLevels).map(([id,name]) => '<option value="' + id + '"' + (id === agent.level ? " selected" : "") + ">" + name + "</option>").join("") +
      '</select></label><button class="primary" type="submit">授权这张画布</button></form>';
  }
  const target = agent.target && cardById(agent.target.id);
  const allowedEdit = agent.grant.level === "edit" && target && target.owner === agent.grant.id;
  const status = '<p class="kicker">' + safe(agent.grant.client) + " · " + agentLevels[agent.grant.level] + '</p>' +
    actions(button("outline","读提要"),button("disconnect","断开授权")) +
    '<form class="form" id="agent-find"><label class="field">查找正文和标题<input name="query" maxlength="80" value="' + safe(agent.query) +
    '"></label><button class="secondary" type="submit">查找片段</button></form>';
  const terminal = agent.command ? '<div class="console"><strong>' + safe(agent.command) + "</strong>\n" + safe(agent.result) + "</div>" : "";
  const rows = agent.rows.length ? '<div class="evidence-list">' + agent.rows.map(row => evidenceRow(row.card,"agent-open",row.excerpt)).join("") + "</div>" : "";
  const editor = agent.grant.level === "read" ? '<p class="help">已授权读取。要写回，断开并选择「读＋允许追加」。</p>' :
    '<form class="form" id="agent-write"><label class="field">要写回的内容<textarea name="input" maxlength="600">' + safe(agent.input) + '</textarea></label>' +
    '<p class="credential-note">' + (agent.refs.length ? "已打开 " + agent.refs.length + " 条出处，将随建议写回。" : "先打开证据可附带引用。") + "</p>" +
    actions(allowedEdit ? button("edit-agent","更新这张卡") : "",'<button class="primary" type="submit">写回新卡</button>') + "</form>";
  const jump = agent.written && cardById(agent.written) ? actions(button("show-written","回到画布看写入")) : "";
  return status + terminal + rows + editor + jump + actions(button("activity","查看画布活动"));
}

function renderActivity() {
  const activity = currentBoard().activity;
  if (!activity.length) return '<p class="help">写入、采纳和撤销会出现在这里。</p>';
  return '<div class="ledger">' + activity.slice(0,12).map(item => {
    const card = cardById(item.node);
    const isUnchanged = card && card.rev === item.rev;
    const note = item.undone ? " · 已撤销" : item.reversal ? "" : !isUnchanged ? " · 版本已变化" : "";
    return '<article class="ledger-item"><strong>' + safe(item.title) + '</strong><p class="muted">' +
      safe(item.node + "@" + item.rev + " · " + new Date(item.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + note) +
      '</p>' + (card ? actions(button("open","打开卡片","secondary",' data-id="' + item.node + '"'),
      isUnchanged && !item.reversal && !item.undone ? button("undo","撤销","secondary",' data-id="' + item.id + '"') : "") : "") + "</article>";
  }).join("") + "</div>";
}

function collectFields() {
  const form = byId("collect-form");
  const fields = new FormData(form);
  captures.type = form.dataset.type;
  for (const name of ["title","url","body"]) {
    if (fields.has(name)) captures[name] = fields.get(name);
  }
  const file = fields.get("file");
  if (file?.size) captures.file = file;
  if (form.dataset.type === "file" && captures.file) fields.set("file", captures.file);
  return fields;
}

function authorGrant(fields) {
  agent.client = fields.get("client");
  agent.level = fields.get("level");
  agent.grant = { id: "g_" + Date.now() + "_" + Math.random().toString(16).slice(2), client: agent.client, level: agent.level };
  agent.command = "outline 8";
  agent.result = "已授权当前画布。可以读提要或查找证据。";
  if (!agent.input) agent.input = modelApi.topics[model.current].finding;
  refreshUI(false);
  redrawSheet(true);
}

function outlineAgent() {
  if (!agent.grant) return;
  agent.command = "outline 8";
  const data = currentBoard();
  agent.result = modelApi.projection([
    "样例 " + model.current + " · " + data.title,
    data.cards.length + " 张卡 · 写入 " + data.cards.filter(card => card.kind === "result").length + " 张",
    ...data.cards.slice(0,8).map(card => card.id + "@" + card.rev + "  " + card.title)
  ]);
  agent.rows = [];
  redrawSheet(false, true);
}

function findAgent(query) {
  if (!agent.grant) return;
  agent.query = query.trim();
  agent.command = "find " + JSON.stringify(agent.query) + " 8";
  agent.rows = modelApi.search(currentBoard(), agent.query);
  const summary = modelApi.projection(agent.rows.map(row => row.card.id + "@" + row.card.rev + " " + row.excerpt));
  agent.result = !agent.query ? "输入关键词后查找。" : agent.rows.length ? agent.rows.length + " 条命中 · " + encoder.encode(summary).length + " B" : "没有匹配片段，试试别的词。";
  redrawSheet(false, true);
}

function showEvidence(id, source = "") {
  const card = cardById(id);
  if (!card) return;
  if (source === "review") checked.add(id);
  if (source === "agent") {
    if (!agent.grant) return;
    if (card.kind === "result") agent.target = { id, rev: card.rev };
    else if (card.body && !agent.refs.some(ref => ref.id === id && ref.rev === card.rev)) {
      agent.refs = agent.refs.filter(ref => ref.id !== id).concat({ id, rev: card.rev }).slice(-8);
    }
    agent.command = "open " + id;
    agent.result = "打开 " + id + "@" + card.rev + (card.anchor ? " · " + card.anchor : "");
  }
  show("detail", { id, title: source ? "证据票" : "查看素材" }, view);
}

function agentWrite(edit = false) {
  const content = agent.input.trim();
  const old = edit ? agent.target : null;
  const signature = JSON.stringify([old, content, agent.refs]);
  agent.command = old ? "edit " + old.id + "@" + old.rev + " " + JSON.stringify(modelApi.short(content,66)) :
    "add draft " + JSON.stringify(modelApi.short(content,66));
  if (agent.refs.length) agent.command += " refs=" + agent.refs.map(ref => ref.id).join(",");
  if (!edit && signature === agent.priorWrite && cardById(agent.written)) {
    agent.result = "已写入 " + agent.written + "。这个请求已处理。";
  } else {
    try {
      const card = modelApi.writeFromAgent(currentBoard(), agent.grant, content, agent.refs, old);
      if (!edit) agent.priorWrite = signature;
      agent.written = card.id;
      agent.target = { id: card.id, rev: card.rev };
      agent.result = "已写入 " + card.id + "@" + card.rev + " · 可立即查到";
      agent.rows = [];
      refreshUI();
      saveModel();
    } catch (error) {
      agent.result = error.message;
    }
  }
  redrawSheet(false, true);
}

function useNextExample() {
  model.current = model.current === "A" ? "B" : "A";
  agent = newAgent();
  agent.query = model.current === "A" ? "提交" : "收藏";
  clearSelection();
  gestures.fit();
  refreshUI();
  saveModel();
  closeSheet();
  notify("样例 " + model.current + " 已打开。原来的画布仍可切回。");
}

function exportRecipe() {
  const file = new Blob([JSON.stringify(modelApi.recipe,null,2) + "\n"], { type: "application/json" });
  const url = URL.createObjectURL(file);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "interview-review.sagerrecipe.json";
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function selectExample() {
  gestures.fit();
  mode = "lasso";
  selected = new Set(currentBoard().cards.filter(card => card.sample || card.sampleStatus).map(card => card.id));
  refreshUI(false);
  gestures.enclose(Array.from(stage.querySelectorAll('.card[aria-pressed="true"]')));
  byId("run").focus({ preventScroll: true });
}

function finishReview(doubt) {
  if (!draft || !doubt && (!draft.sufficient || !checked.size)) return;
  try {
    const card = modelApi.appendFinding(currentBoard(), draft, doubt);
    clearSelection();
    draft = null;
    refreshUI();
    saveModel();
    closeSheet();
    focusCard(card.id);
    notify(doubt ? "已留下一个待追问。" : "发现已写回画布。");
  } catch (error) {
    closeSheet();
    notify(error.message);
  }
}

function process(action, node) {
  const id = node.dataset.id;
  switch (action) {
    case "collect": show("collect", { type: captures.type || "note" }); break;
    case "capture-type": collectFields(); view.data.type = node.dataset.type; redrawSheet(true); break;
    case "lasso":
    case "multi":
      if (mode === action) clearSelection();
      else { mode = action; gestures.clear(); }
      refreshUI(false);
      break;
    case "example-select": selectExample(); break;
    case "fit": gestures.fit(); break;
    case "run":
      if (!selected.size || sheet.open) break;
      draft = modelApi.composeDraft(currentBoard(),model.current,Array.from(selected));
      checked = new Set();
      show("review");
      break;
    case "adopt": finishReview(false); break;
    case "doubt": finishReview(true); break;
    case "open": showEvidence(id); break;
    case "review-source": showEvidence(id,"review"); break;
    case "agent-open": showEvidence(id,"agent"); break;
    case "close": closeSheet(); break;
    case "back": goBack(); break;
    case "recipe": show("recipe"); break;
    case "save-recipe": model.savedRecipe = true; saveModel(); redrawSheet(false); break;
    case "export": exportRecipe(); break;
    case "next-example": useNextExample(); break;
    case "agent": show("agent"); break;
    case "outline": outlineAgent(); break;
    case "disconnect":
      agent = { ...newAgent(), query: agent.query };
      refreshUI(false);
      redrawSheet(true);
      break;
    case "edit-agent": agentWrite(true); break;
    case "show-written": closeSheet(); focusCard(agent.written); break;
    case "activity": show("activity", {}, view?.name === "agent" ? view : null); break;
    case "take":
      modelApi.takeCard(currentBoard(),id);
      refreshUI();
      saveModel();
      redrawSheet(false,true);
      break;
    case "undo":
      try { modelApi.undo(currentBoard(),id); }
      catch (error) { closeSheet(); notify(error.message); break; }
      for (const key of selected) if (!cardById(key)) selected.delete(key);
      refreshUI();
      saveModel();
      redrawSheet(false,true);
      break;
  }
}

// A fresh tap can lose its compatibility click immediately after a captured touch gesture.
const refine = byId("run");
let refineTouch = null;
refine.addEventListener("pointerdown", event => {
  if (event.pointerType === "touch" && event.isPrimary) {
    refineTouch = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }
});
refine.addEventListener("pointercancel", () => { refineTouch = null; });
refine.addEventListener("pointerup", event => {
  const press = refineTouch;
  refineTouch = null;
  if (ready && press?.id === event.pointerId && Math.hypot(press.x - event.clientX, press.y - event.clientY) < 9) {
    process("run", refine);
  }
});

document.addEventListener("click", event => {
  const buttonNode = event.target.closest("[data-action]");
  if (!ready) return;
  if (buttonNode) {
    process(buttonNode.dataset.action,buttonNode);
    return;
  }
  const item = event.target.closest(".card");
  if (!item || gestures.ignoredTap()) return;
  const id = item.dataset.id;
  if (mode !== "idle") {
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    gestures.clear();
    refreshUI(false);
  } else showEvidence(id);
});

sheet.addEventListener("submit", event => {
  event.preventDefault();
  const form = event.target;
  if (form.id === "collect-form") {
    try {
      const values = modelApi.capture(collectFields(),form.dataset.type);
      const item = modelApi.append(currentBoard(),values,"收进一份材料");
      clearSelection();
      refreshUI();
      saveModel();
      closeSheet();
      captures = {};
      focusCard(item.id);
      notify("已放到画布。");
    } catch (error) {
      byId("collect-error").textContent = error.message;
    }
  } else if (form.id === "grant-form") authorGrant(new FormData(form));
  else if (form.id === "agent-find") findAgent(String(new FormData(form).get("query")));
  else if (form.id === "agent-write") agentWrite();
});

sheet.addEventListener("input", event => {
  if (event.target.name === "query") agent.query = event.target.value;
  if (event.target.name === "input") agent.input = event.target.value;
});
sheet.addEventListener("cancel", event => { event.preventDefault(); goBack(); });
sheet.addEventListener("click", event => {
  if (event.target !== sheet) return;
  const box = sheet.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeSheet();
});
window.addEventListener("resize", dimensions);
window.visualViewport?.addEventListener("resize", dimensions);
window.visualViewport?.addEventListener("scroll", dimensions);

document.querySelectorAll("[data-brand]").forEach(node => { node.innerHTML = mark; });
document.querySelectorAll("[data-icon]").forEach(node => { node.innerHTML = icon(node.dataset.icon); });
refreshUI();
dimensions();

(async () => {
  try {
    const saved = await Promise.race([
      local.load(),
      new Promise((_,reject) => setTimeout(() => reject(new Error("Storage timed out")),1700))
    ]);
    if (saved?.version === 1 && saved.boards?.A && saved.boards?.B && ["A","B"].includes(saved.current)) model = saved;
    agent.query = model.current === "A" ? "提交" : "收藏";
    storageAvailable = true;
    byId("saving").textContent = "本机已保存";
    if (!saved) saveModel();
  } catch {
    byId("saving").textContent = "本次会话";
  } finally {
    ready = true;
    refreshUI();
  }
})();
