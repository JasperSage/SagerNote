"use strict";

const icons = {
  right: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="m14.5 5-7 7 7 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  lasso: '<path d="M10.5 19C5 18.5 2.5 15 3.4 11.1 4.5 6.5 10 3 15.2 4.1c4.3.9 6.4 4 5 7.8-1.6 4.4-7.9 6.8-11 4.7-1.9-1.3-.8-3.1 1.5-2.8 2.2.3 2 4.5-1 6.5l-2 1"/>',
  multi: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 2.7 2.7L16 9.5"/>',
  wave: '<path d="M3 11v2M7.5 8v8M12 4v16m4.5-12v8M21 10v4"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m4 16 5-5 3.5 3.5 3-3 4.5 4.5"/><circle cx="15.8" cy="8" r=".8"/>',
  note: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 8h7m-7 4h7m-7 4h5"/>',
  link: '<path d="m9.5 15 5-5m-8 9h0a4 4 0 0 1-2.8-6.8l3.3-3.3a4 4 0 0 1 5.6 0m-1.2 5.9a4 4 0 0 0 5.6 0l3.4-3.4a4 4 0 1 0-5.7-5.7l-1.5 1.5"/>',
  spark: '<path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/>'
};
const icon = (name) => '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
const brand = '<svg class="brand-mark" viewBox="0 0 38 38" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" aria-hidden="true"><path d="M12 28c-7-1-9-6-5-12 4-5 13-9 19-6 7 3 5 10 0 14-4 3-12 5-14 1-1-3 5-4 4-1-1 5-6 8-12 9"/><path d="M20 19c3-2 6-5 7-9m-8 10c3 0 6 1 8 2"/></svg><span>SagerNote</span>';
document.querySelectorAll("[data-brand]").forEach(node => { node.innerHTML = brand; });
document.querySelectorAll("[data-icon]").forEach(node => { node.innerHTML = icon(node.dataset.icon); });

const examples = {
  A: {
    topic: "如何确认表单已提交", audio: "sample-a.wav", time: 102, length: "03:18",
    audioTitle: "可用性访谈", shortNote: "完成任务后，又开始找提交记录。",
    pictureTitle: "提交页面", status: "已提交", linkTitle: "访谈提纲",
    quote: "我得回列表看有没有交上去。",
    claim: "页面已显示提交成功，受访者仍想确认。",
    question: "受访者看见了「已提交」提示吗？",
    context: "录音里说想回列表确认，截图显示页面已有成功提示。"
  },
  B: {
    topic: "如何找回稍后阅读的内容", audio: "sample-b.wav", time: 37, length: "02:06",
    audioTitle: "阅读流程访谈", shortNote: "想留一篇文章，随后去找收藏入口。",
    pictureTitle: "阅读页面", status: "已收藏", linkTitle: "阅读任务",
    quote: "我想过会儿再看，但我没找到收藏夹。",
    claim: "受访者想稍后阅读，却没有找到收藏夹。",
    question: "收藏夹的入口是否符合预期？",
    context: "录音说找不到收藏夹，截图显示这篇文章已经收藏。"
  }
};
const recipe = {
  schema_version: 1, recipe_version: "1.0.0", name: "访谈提炼",
  input_types: ["audio", "image", "text"],
  steps: ["read_selection", "propose_with_evidence", "review"],
  output_fields: ["finding", "evidence_ids", "follow_up"],
  capabilities: []
};

const byId = id => document.getElementById(id);
const board = byId("board");
const inkPath = byId("ink-path");
const sheet = byId("sheet");
const materials = byId("materials");
const audio = byId("audio");
const notice = byId("notice");
const desktopSteps = document.querySelectorAll("[data-stage]");
const selected = new Set();
const checked = new Set();
let state = { example: location.hash === "#sample-b" ? "B" : "A", mode: "none", screen: "board", result: null };
let activeStroke = null;
let finalStroke = null;
let suppressClickUntil = 0;
let timer = 0;
let noticeTimer = 0;
let proofKind = "";
let returnTo = "review";
const scenario = () => examples[state.example];
const hasSources = () => selected.has("audio") && selected.has("shot");
const bars = [9,15,25,17,10,20,14,6,11,27,19,10,14,23,28,20,11,6,16,24,12,20,16,7,12,18,11,7];
const wave = () => '<div class="wave" aria-hidden="true">' + bars.map(value => '<i style="--bar:' + value + 'px"></i>').join("") + '</div>';
const timeLabel = (seconds) => String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(Math.floor(seconds) % 60).padStart(2, "0");

function showNotice(message) {
  notice.textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => { notice.textContent = ""; }, 2100);
}

function miniCapture(label, className) {
  return '<div class="' + className + '"><div class="capture-tabs" aria-hidden="true"><i></i><i></i><i></i></div><div class="capture-lines" aria-hidden="true"><i></i><i></i></div><span class="capture-status">' + icon("check") + label + '</span></div>';
}

function material(id, kind, type, title, content = "") {
  const pressed = id !== "result" && state.mode !== "none" ? ' aria-pressed="' + selected.has(id) + '"' : "";
  return '<button class="material" data-id="' + id + '"' + pressed + '><span class="file-kind">' + icon(kind) + type +
    '</span><strong>' + title + '</strong>' + content + '<span class="select-mark">' + icon("check") + '</span></button>';
}

function updateBoard() {
  const example = scenario();
  byId("board-subtitle").textContent = example.topic + " · 样例 " + state.example;
  byId("board-tip").textContent =
    state.mode === "lasso" ? "沿材料外围画一圈，松手后可点按增减" :
    state.mode === "multi" ? "点材料加入选区，再点一次移出" : "4 份访谈材料";

  let next = material("audio", "wave", "录音", example.audioTitle, wave() + "<small>" + example.length + "</small>");
  next += material("shot", "image", "截图", example.pictureTitle, miniCapture(example.status, "mini-capture"));
  next += material("note", "note", "短记", "现场速记", '<span class="mini-copy">' + example.shortNote + '</span>');
  next += material("link", "link", "链接", example.linkTitle);
  if (state.result) {
    const adopted = state.result === "adopted";
    next += material("result", adopted ? "check" : "note", adopted ? "已采纳" : "待追问", adopted ? example.claim : example.question);
  }
  materials.innerHTML = next;
  board.dataset.mode = state.mode;
  byId("count").textContent = selected.size ? "已选 " + selected.size + " 份材料" : "选中素材后提炼";
  byId("bar-note").textContent = state.result ? "结果已留在画布" : "从录音、截图开始";
  byId("run-button").disabled = selected.size === 0;
  document.querySelectorAll(".tool").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.act === state.mode));
  });
  drawInk(finalStroke, true);
}

function drawInk(points, close) {
  const d = points && points.length > 1 ? points.map(([x, y], i) => (i ? "L" : "M") + x + " " + y).join(" ") + (close ? "Z" : "") : "";
  inkPath.setAttribute("d", d);
}

function proofRow(kind, title, label) {
  return '<button class="evidence" data-act="' + kind + '">' + icon(kind === "audio" ? "wave" : "image") +
    '<div><strong>' + title + '</strong><span>' + label + '</span></div>' + icon("right") + "</button>";
}

function controls(primary, secondary = "") {
  return '<div class="sheet-actions">' + secondary + primary + '</div>';
}
function action(name, label, isPrimary = false, disabled = false) {
  return '<button class="' + (isPrimary ? "primary" : "secondary") + '" data-act="' + name + '"' +
    (disabled ? " disabled" : "") + ">" + label + "</button>";
}
function frame(title, content, closer = "close") {
  return '<section class="sheet-body" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1">' +
    '<div class="sheet-head"><h2 id="sheet-title">' + title + '</h2><button class="close-sheet" data-act="' + closer +
    '" aria-label="' + (closer === "back" ? "返回上一步" : "关闭") + '">' + icon(closer === "back" ? "back" : "close") + "</button></div>" + content + "</section>";
}

function reviewSheet(example) {
  if (!hasSources()) {
    return frame("提炼结果", '<div class="sheet-kicker">已读取 ' + selected.size + ' 份材料</div><h3 class="claim">这组材料还缺依据</h3>' +
      '<div class="question"><strong>待追问</strong>' + example.question + '</div>' +
      '<p>加选访谈录音和截图，可以对照原话与当时的页面。</p>' +
      controls(action("close", "调整选区", true), action("doubt", "存疑")));
  }
  const seen = checked.size > 0;
  return frame("审阅建议", '<div class="sheet-kicker">读取 ' + selected.size + ' 份素材 · ' + (seen ? "已核对出处" : "待核对") +
    '</div><h3 class="claim">' + example.claim + '</h3><p>' + example.context + '</p><div class="evidence-list">' +
    proofRow("audio", "录音 " + timeLabel(example.time), checked.has("audio") ? "已打开原话" : "回听原话") +
    proofRow("shot", "截图 · " + example.status, checked.has("shot") ? "已打开截图" : "核对当时页面") +
    '</div><div class="question"><strong>存疑</strong>' + example.question + '</div>' +
    controls(action("adopt", "采纳发现", true, !seen), action("doubt", "存疑")) +
    '<div class="sheet-foot">' + (seen ? "可采纳到本地画布" : "先打开一条出处，再采纳") + "</div>");
}

function proofSheet(example) {
  const backLabel = returnTo === "saved" ? "返回结论" : "返回审阅";
  if (proofKind === "shot") {
    return frame("证据票 · 截图", '<div class="sheet-kicker">' + example.pictureTitle + '</div><h3 class="claim">当时的页面</h3>' +
      miniCapture(example.status, "expanded-shot") + "<p>标记指向截图中的状态提示。</p>" + controls(action("back", backLabel, true)), "back");
  }
  return frame("证据票 · 录音", '<div class="sheet-kicker">' + example.audioTitle + ' · 已定位 ' + timeLabel(example.time) +
    '</div><blockquote class="proof-quote">「' + example.quote + '」</blockquote><div class="clip">' + wave() +
    '<div class="clip-row"><button data-act="play" id="play-button">播放片段</button><span class="clip-time" id="clip-time">' + timeLabel(example.time) +
    "</span></div></div><p>合成语音示例 · 点击播放可听到这一段。</p>" +
    controls(action("back", backLabel, true)), "back");
}

function recipeSheet() {
  return frame("方子", '<div class="sheet-kicker">可复用 · 访谈复盘</div><h3 class="claim">访谈提炼</h3>' +
    '<ol class="flow-steps"><li>读取圈内录音、截图和短记</li><li>生成带出处的发现与追问</li><li>打开出处，由你核对后采纳</li></ol>' +
    '<p>换一组素材，沿用这套步骤。</p>' + controls(action("next-sample", "用另一组样例再跑", true), action("export", "导出")) +
    '<button class="recipe-share" data-act="share">预览公开方子' + icon("right") + "</button>");
}

function show(screen, focus = true) {
  audio.pause();
  state.screen = screen;
  sheet.hidden = screen === "board";
  for (const node of document.querySelectorAll(".board-head, .board, .action-bar")) node.inert = !sheet.hidden;
  let content = "";
  const example = scenario();
  switch (screen) {
    case "loading":
      content = frame("正在提炼", '<div class="status-box" role="status">读取选中的 ' + selected.size + ' 份素材</div>' +
        "<p>使用本地样例生成建议。</p>" + controls(action("close", "停止")));
      break;
    case "review": content = reviewSheet(example); break;
    case "proof": content = proofSheet(example); break;
    case "saved": {
      const adoption = state.result === "adopted";
      content = frame(adoption ? "已采纳到画布" : "已标记存疑", '<div class="sheet-kicker">' +
        (adoption ? "本地结论" : "下次访谈") + '</div><h3 class="claim">' + (adoption ? example.claim : example.question) + "</h3>" +
        (adoption ? proofRow("audio", "录音 " + timeLabel(example.time), "回听") : "") +
        controls(action("recipe", "方子", true), action("undo", "撤销")));
      break;
    }
    case "recipe": content = recipeSheet(); break;
    case "share":
      content = frame("公开方子预览", '<div class="sheet-kicker">任何人可以打开样例</div><h3 class="claim">访谈提炼</h3>' +
        '<div class="safe-share">随方子分享：名称、版本、三步流程、结果字段。原件留在你的画布。</div>' +
        controls(action("next-sample", "打开公开样例", true), action("recipe", "返回方子")), "back");
      break;
  }
  sheet.innerHTML = content;
  for (const step of desktopSteps) {
    const active = step.dataset.stage === screen || (screen === "share" && step.dataset.stage === "recipe");
    if (active) step.setAttribute("aria-current", "step");
    else step.removeAttribute("aria-current");
  }
  if (focus && !sheet.hidden) sheet.firstElementChild.focus({ preventScroll: true });
}

function reset(example = "A") {
  clearTimeout(timer);
  clearTimeout(noticeTimer);
  notice.textContent = "";
  audio.removeAttribute("src");
  audio.load();
  selected.clear();
  checked.clear();
  activeStroke = null;
  finalStroke = null;
  state = { example, mode: "none", screen: "board", result: null };
  updateBoard();
  show("board");
}

function beginRun() {
  if (!selected.size || state.screen !== "board") return;
  checked.clear();
  show("loading");
  timer = window.setTimeout(() => show("review"), 620);
}

function checkProof(kind) {
  proofKind = kind;
  returnTo = state.screen;
  checked.add(kind);
  show("proof");
  if (kind === "audio") {
    const src = scenario().audio;
    if (audio.getAttribute("src") !== src) audio.src = src;
    audio.currentTime = 0;
  }
}

function closeSheet() {
  clearTimeout(timer);
  show("board");
  byId("run-button").focus({ preventScroll: true });
}

function exportRecipe() {
  const file = new Blob([JSON.stringify(recipe, null, 2) + "\n"], { type: "application/json" });
  const anchor = document.createElement("a");
  const url = URL.createObjectURL(file);
  anchor.href = url;
  anchor.download = "interview-review.sagerrecipe.json";
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 800);
  showNotice("方子 JSON 已导出。");
}

function handleAction(name) {
  switch (name) {
    case "reset": reset(); break;
    case "lasso":
    case "multi":
      state.mode = state.mode === name ? "none" : name;
      if (state.mode === "none") { selected.clear(); finalStroke = null; }
      updateBoard();
      break;
    case "run": beginRun(); break;
    case "close": closeSheet(); break;
    case "audio":
    case "shot": checkProof(name); break;
    case "back": show(state.screen === "share" ? "recipe" : returnTo); break;
    case "play":
      if (audio.paused) {
        if (!audio.duration || audio.ended) audio.currentTime = 0;
        audio.play().catch(() => showNotice("播放不可用，仍可查看片段文字。"));
      } else audio.pause();
      break;
    case "adopt":
    case "doubt":
      if (name === "adopt" && (!hasSources() || !checked.size)) return;
      state.result = name === "adopt" ? "adopted" : "question";
      updateBoard();
      show("saved");
      break;
    case "undo": state.result = null; updateBoard(); show("review"); break;
    case "recipe":
    case "share": show(name); break;
    case "next-sample":
      reset(state.example === "A" ? "B" : "A");
      state.mode = "multi";
      updateBoard();
      materials.querySelector('[data-id="audio"]').focus({ preventScroll: true });
      showNotice("已打开另一份访谈，选中材料即可重跑。");
      break;
    case "export": exportRecipe(); break;
  }
}

function jumpTo(step) {
  reset();
  state.mode = "lasso";
  selected.add("audio");
  selected.add("shot");
  const { width, height } = board.getBoundingClientRect();
  finalStroke = [[.035,.155],[.09,.07],[.27,.055],[.59,.082],[.86,.095],[.967,.17],[.978,.32],
    [.946,.483],[.74,.494],[.555,.442],[.33,.421],[.115,.419],[.037,.34]].map(([x, y]) => [x * width, y * height]);
  updateBoard();
  if (step === "review") show("review");
  if (step === "proof") { show("review", false); checkProof("audio"); }
  if (step === "recipe") show("recipe");
}

document.addEventListener("click", event => {
  const stageButton = event.target.closest("[data-stage]");
  if (stageButton) { jumpTo(stageButton.dataset.stage); return; }
  const actionButton = event.target.closest("[data-act]");
  if (actionButton) { handleAction(actionButton.dataset.act); return; }
  const node = event.target.closest("[data-id]");
  if (!node || performance.now() < suppressClickUntil) return;
  const id = node.dataset.id;
  if (id === "result") { show("saved"); return; }
  if (state.mode === "none") state.mode = "multi";
  if (selected.has(id)) selected.delete(id);
  else selected.add(id);
  finalStroke = null;
  updateBoard();
  materials.querySelector('[data-id="' + id + '"]').focus({ preventScroll: true });
});

function coords(event) {
  const r = board.getBoundingClientRect();
  return [event.clientX - r.left, event.clientY - r.top];
}

function polygonContains(points, x, y) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[j];
    if ((y1 > y) !== (y2 > y) && x < (x2-x1)*(y-y1)/(y2-y1) + x1) inside = !inside;
  }
  return inside;
}

board.addEventListener("pointerdown", event => {
  if (state.mode !== "lasso" || event.button !== 0) return;
  if (activeStroke) { activeStroke = null; drawInk(finalStroke, true); return; }
  activeStroke = { pointer: event.pointerId, points: [coords(event)], drawing: false };
});
board.addEventListener("pointermove", event => {
  const stroke = activeStroke;
  if (!stroke || event.pointerId !== stroke.pointer) return;
  const point = coords(event);
  const last = stroke.points.at(-1);
  if (Math.hypot(point[0] - last[0], point[1] - last[1]) < (stroke.drawing ? 2 : 6)) return;
  if (!stroke.drawing) {
    stroke.drawing = true;
    board.setPointerCapture(event.pointerId);
  }
  stroke.points.push(point);
  drawInk(stroke.points, false);
});
board.addEventListener("pointerup", event => {
  const stroke = activeStroke;
  if (!stroke || event.pointerId !== stroke.pointer) return;
  activeStroke = null;
  if (!stroke.drawing || stroke.points.length < 4) { drawInk(finalStroke, true); return; }
  const area = board.getBoundingClientRect();
  const hits = [...materials.querySelectorAll("[data-id]")].filter(node => {
    const r = node.getBoundingClientRect();
    return node.dataset.id !== "result" &&
      polygonContains(stroke.points, r.left + r.width / 2 - area.left, r.top + r.height / 2 - area.top);
  });
  selected.clear();
  for (const hit of hits) selected.add(hit.dataset.id);
  finalStroke = stroke.points;
  suppressClickUntil = performance.now() + 120;
  updateBoard();
  if (!hits.length) showNotice("没有圈住卡片中心，试着再画大一点。");
});
board.addEventListener("pointercancel", () => { activeStroke = null; drawInk(finalStroke, true); });
board.addEventListener("pointerleave", () => { if (activeStroke && !activeStroke.drawing) activeStroke = null; });

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && state.screen !== "board") {
    if (state.screen === "proof" || state.screen === "share") handleAction("back");
    else closeSheet();
  } else if (event.key === "Escape" && state.mode !== "none") {
    state.mode = "none";
    selected.clear();
    finalStroke = null;
    updateBoard();
  }
  if (event.key === "Tab" && !sheet.hidden) {
    const items = [...sheet.querySelectorAll("button:not([disabled])")];
    if (!items.length) return;
    const first = items[0];
    const last = items.at(-1);
    if (event.shiftKey && (document.activeElement === first || document.activeElement === sheet.firstElementChild)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

const refreshPlayer = () => {
  const time = byId("clip-time");
  const button = byId("play-button");
  if (time && button) {
    time.textContent = timeLabel(scenario().time + audio.currentTime);
    button.textContent = audio.paused ? "播放片段" : "暂停播放";
  }
};
["play", "pause", "timeupdate", "ended"].forEach(name => audio.addEventListener(name, refreshPlayer));
byId("run-button").innerHTML = icon("spark") + "提炼";
updateBoard();
show("board", false);
