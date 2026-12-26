/* Dein Plan heute: a daily coach on Today.
   You pick how much time you have (15 / 30 / 60 / 120 min or your own); the app splits it by percentages over
   focus (your step on the word-order ladder), reading, writing, reviews and speaking, adjusts the split from your data,
   and fills each slice with the minutes you actually spend in that part of the app.

   The word-order ladder (natural order of German word order, ZISA research):
     1 simple sentences · 2 something in front, verb stays 2nd · 3 Perfekt, participle at the end
     4 modal / separable verb, 2nd part at the end · 5 weil/dass/wenn, verb at the very end · 0 not word order
   Each mistake pattern gets its step from Claude (FEHLERMUSTER lines, or one sorting request for old patterns).
   Your step = the lowest step under 80 % right (last 14 days). You move up when it is 80 %+ over the last 7 days
   with at least 20 tries; a lower step that drops under 70 % pulls you back.

   Data: DB.plan = { day, mins, rung }, DB.log[day].tm = { focus, read, write, review, speak, and xsk/xfs/xpp/xgr/xgl for the Extra } (seconds).
   Loaded last: wraps the app's page functions to know which area you are in. */

(function addPlanStyles() {
  const css = `
  .pl{background:var(--surface);border-radius:var(--r-lg);box-shadow:var(--shadow);padding:16px;margin:10px 0 0;border-top:4px solid var(--amber)}
  .pl .top{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
  .pl .tt{font-weight:800;font-size:19px;letter-spacing:-.01em}
  .pl .sub{font-size:13px;font-weight:700;color:var(--muted)}
  .pl .tbtn{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}
  .pl .tbtn button{padding:13px 0;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);font-weight:800;font-size:15px}
  .pl .tbtn button.on{background:var(--petrol);border-color:var(--petrol);color:var(--on-petrol)}
  .pl .own{display:flex;gap:8px;margin-top:8px;align-items:center}
  .pl .own input{flex:1;min-width:0;background:var(--surface);border:1.5px solid var(--line);border-radius:12px;padding:10px 12px;font-size:16px;font-weight:700;outline:none}
  .pl .own button{padding:11px 14px;border-radius:12px;background:var(--amber);color:var(--amber-ink);font-weight:800}
  .pl .tot{margin-top:10px}
  .pl .tot .bar{height:10px}
  .pl .tot .tl{display:flex;justify-content:space-between;font-size:14px;font-weight:800}
  .pl .tot .tl span{color:var(--muted);font-weight:700}
  .psl{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:11px 0;border-top:1px solid var(--line)}
  .psl:first-of-type{border-top:none}
  .psl .ic{width:38px;height:38px;flex:0 0 auto;border-radius:12px;background:var(--surface-2);display:grid;place-items:center;font-size:17px}
  .psl.done .ic{background:var(--good-tint);color:var(--good);font-weight:800}
  .psl .tx{flex:1;min-width:0}
  .psl .l1{display:flex;justify-content:space-between;gap:8px;font-weight:800;font-size:15px}
  .psl .l1 span{font-weight:700;color:var(--muted);font-variant-numeric:tabular-nums;white-space:nowrap;font-size:13.5px}
  .psl .l2{font-size:12.5px;color:var(--muted);margin-top:1px}
  .psl .bar{height:6px;margin-top:5px}
  .psl .bar i{background:var(--petrol-soft)} .psl.done .bar i{background:var(--good)}
  .psl .go{color:var(--petrol-soft);font-weight:800;font-size:20px;flex:0 0 auto}
  .px{border-top-color:var(--violet)} .px .bar i{background:var(--violet)} .px .psl .ic{background:var(--violet-tint);color:var(--violet-soft);font-weight:800} .px .psl .go,.px .top .sub{color:var(--violet-soft)}
  .pl .imp{margin-top:10px;background:var(--amber-tint);border-radius:12px;padding:9px 12px;font-size:14px}
  .pl .lad{display:flex;gap:4px;margin-top:8px}
  .pl .lad i{flex:1;height:7px;border-radius:99px;background:var(--surface-2)}
  .pl .lad i.ok{background:var(--good)} .pl .lad i.cur{background:var(--amber)}
  .pl .lnk{display:inline;color:var(--petrol-soft);font-weight:800;font-size:13.5px;padding:0}
  .pl .row3{display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:10px}
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();

/* ---------- the ladder ---------- */
const LADDER = [null,
  ["Einfache Sätze", "Simple sentences", "Ich arbeite heute.", "Schreib 4 einfache Sätze über deinen Tag.", "Write 4 simple sentences about your day."],
  ["Etwas vorne, Verb auf Position 2", "Something in front, verb stays 2nd", "Heute arbeite ich.", "Schreib 4 Sätze, die mit heute, dann oder am Morgen anfangen.", "Write 4 sentences that start with heute, dann or am Morgen."],
  ["Perfekt: Partizip ans Ende", "Perfekt: participle at the end", "Ich habe das Rohr repariert.", "Schreib 4 Sätze im Perfekt über gestern.", "Write 4 sentences in the Perfekt about yesterday."],
  ["Modalverb / trennbares Verb: zweiter Teil ans Ende", "Modal or separable verb: 2nd part at the end", "Ich muss den Kunden anrufen.", "Schreib 4 Sätze mit müssen, können oder einem trennbaren Verb.", "Write 4 sentences with müssen, können or a separable verb."],
  ["Nebensatz: Verb ganz ans Ende", "Subordinate clause: verb at the very end", "…, weil ich das Rohr repariert habe.", "Schreib 4 Sätze mit weil, dass oder wenn.", "Write 4 sentences with weil, dass or wenn."]];
const rungName = r => LADDER[r] ? (EN() ? LADDER[r][1] : LADDER[r][0]) : "";
function planReady() {
  if (!DB.plan || typeof DB.plan !== "object") DB.plan = {};
  if (typeof atomsReady === "function") { try { atomsReady(); } catch (e) { } }
  if (!DB.pats) DB.pats = {};
  return DB.plan;
}
const evScore = e => e.r === "ok" ? 1 : e.r === "hint" ? 0.5 : 0;
function rungStats() {
  const t = today(), d7 = addDays(t, -6), d14 = addDays(t, -13), out = {};
  for (let r = 1; r <= 5; r++) out[r] = { n7: 0, s7: 0, n14: 0, s14: 0, pats: [] };
  for (const id in DB.pats) {
    const p = DB.pats[id], r = p.rung; if (!(r >= 1 && r <= 5)) continue;
    out[r].pats.push(id);
    (p.ev || []).forEach(e => { if (e.d >= d14) { out[r].n14++; out[r].s14 += evScore(e); if (e.d >= d7) { out[r].n7++; out[r].s7 += evScore(e); } } });
  }
  for (let r = 1; r <= 5; r++) { const o = out[r]; o.a14 = o.n14 ? o.s14 / o.n14 : null; o.a7 = o.n7 ? o.s7 / o.n7 : null; }
  return out;
}
// decide (and remember) your current step: null = no data yet, 6 = every step above 80 %
function curRung() {
  const P = planReady(), S = rungStats();
  const weak = r => S[r].n14 >= 3 && S[r].a14 < 0.8;
  const lowestWeak = from => { for (let r = from; r <= 5; r++) if (weak(r)) return r; return null; };
  const anyData = [1, 2, 3, 4, 5].some(r => S[r].n14 > 0);
  let cur = P.rung >= 1 && P.rung <= 6 ? P.rung : null;
  if (cur == null) cur = lowestWeak(1) ?? (anyData ? 6 : null);
  else {
    for (let r = 1; r < Math.min(cur, 6); r++) if (S[r].n14 >= 5 && S[r].a14 < 0.7) { cur = r; break; }
    if (cur <= 5 && S[cur].n7 >= 20 && S[cur].a7 >= 0.8) cur = lowestWeak(cur + 1) ?? 6;
    if (cur === 6) { const w = lowestWeak(1); if (w) cur = w; }
  }
  if (cur !== P.rung) { P.rung = cur; save(); }
  return { cur, S };
}
function unsortedPats() { return Object.keys(DB.pats || {}).filter(id => DB.pats[id].rung == null && (DB.pats[id].ev || []).length + (typeof patStats === "function" ? patStats(id).atoms : 0) > 0); }
function weakestPatIn(ids) {
  let best = null, bs = 2;
  ids.forEach(id => { const ev = (DB.pats[id].ev || []).slice(-12); const s = ev.length ? ev.reduce((k, e) => k + evScore(e), 0) / ev.length : 0.5; if (s < bs) { bs = s; best = id; } });
  return best;
}
// for the reading request: lean the stories on your step
function planRungLine() {
  try { const { cur } = curRung(); if (!(cur >= 1 && cur <= 5)) return ""; return `Ich übe gerade diese Wortstellung: ${LADDER[cur][0]} (z. B. „${LADDER[cur][2]}“). Benutze sie in jedem Text oft und richtig.`; } catch (e) { return ""; }
}

/* ---------- time spent per area ---------- */
const AREAS = ["focus", "read", "listen", "write", "review", "speak"];
const AREA_TXT = {
  focus: ["Fokus", "Focus", "◎"], read: ["Lesen", "Reading", "📖"], listen: ["Hören", "Listening", "🎧"], write: ["Schreiben (Atom)", "Writing (atom)", "✎"],
  review: ["Wiederholen", "Reviews", "↻"], speak: ["Sprechen", "Speaking", "🎙"], extra: ["Extra", "Extra", "⚡"]
};
let AREA = null, lastAct = Date.now(), tmDirty = 0;
/* Extra: only time started from the violet card counts, one clock per part (tm.xsk, xfs, xpp, xgr, xgl).
   Extra time never counts for the plan and plan time never counts for the Extra.
   The Extra target = the plan minutes you actually did today, split by the percentages below. */
const XPARTS = {
  sk: [25, "Satzkreis", "Satzkreis", "◎"], fs: [20, "Sag's schnell", "Sag's schnell", "⚡"], pp: [20, "Frage-Pingpong", "Frage-Pingpong", "🏓"],
  gr: [20, "Grammatik", "Grammar", "Gr"], gl: [15, "Gesprächskleber", "Conversation glue", "🧩"]
};
const XFLU = ["sk", "fs", "pp", "gl"];
let XP = null; // the Extra part you are in now
const IDLE_MS = 3 * 60 * 1000;
const touch = () => { lastAct = Date.now(); };
["pointerdown", "keydown", "touchstart", "scroll", "input"].forEach(ev => document.addEventListener(ev, touch, { capture: true, passive: true }));
function tmToday() { const d = today(); if (!DB.log || typeof DB.log !== "object") DB.log = {}; const o = DB.log[d] || (DB.log[d] = {}); return o.tm || (o.tm = {}); }
setInterval(() => {
  if (!(AREA || XP) || document.visibilityState === "hidden") return;
  const speaking = typeof REC !== "undefined" && REC.on;
  if (!speaking && Date.now() - lastAct > IDLE_MS) return;
  const tm = tmToday(), key = XP ? "x" + XP : AREA; tm[key] = (tm[key] || 0) + 1;
  if (++tmDirty >= 15) { tmDirty = 0; save(); }
  const el = document.querySelector(`[data-pltm="${AREA}"]`) || document.querySelector("[data-plx]"); if (el && route === "home") planLive();
}, 1000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && tmDirty) { tmDirty = 0; save(); } });
// which page belongs to which area: wrap the page functions (all global function declarations)
(function wrapAreas() {
  const map = {
    review: "ueben liste detail startReview startQuiz startPairs wordBoxes myListPage startAtomReview reviewStep boxView drillHub startDrill drillStep deckHub startDeck deckStudy",
    focus: "gram patsHub patDetail startPatPractice smHub smStartPattern smStartMix smStep patSmGo patSmStart patSmFetch",
    read: "lsHub lsRead lsQuizStart lsQ lsResult lsNew lsPastePage",
    listen: "hoHub hoListen hoAsk hoText",
    write: "swHub swTask freeWrite pasteImport",
    speak: "spHub startDialog dialogTurn monoTask sdHub sdStart sdStep fsHub fsAsk ppHub ppStart ppAsk prPage prWord skHub skStart skStep skAdd",
    none: "vocOpen vocStart vocPreview vocSession vocAsk vocEnd vocSettings flPage home aktiv mehr atomsHub atomDetail weekPage vnPage planSortPage"
  };
  Object.keys(map).forEach(area => map[area].split(" ").forEach(fn => {
    const orig = window[fn]; if (typeof orig !== "function") return;
    window[fn] = function () { AREA = area === "none" ? null : area; touch(); return orig.apply(this, arguments); };
  }));
  // the grammar trainer runs in a frame: count taps inside it too
  const g = window.gram;
  window.gram = function () { const r = g.apply(this, arguments); const f = document.querySelector(".gframe"); if (f) f.addEventListener("load", () => { try { ["pointerdown", "keydown", "input"].forEach(ev => f.contentDocument.addEventListener(ev, touch, { capture: true, passive: true })); } catch (e) { } }); return r; };
})();

/* the Extra (fluency + grammar): goal = plan minutes done today, have = Extra minutes, parts = the same per part */
function planExtra() {
  const tm = tmToday(), P = DB.plan, on = !!(P && P.day === today() && P.mins > 0), parts = {};
  const goal = on ? Math.floor(planSplit(P.mins).keep.reduce((k, a) => k + (tm[a] || 0), 0) / 60) : 0;
  const ks = Object.keys(XPARTS), raw = k => goal * XPARTS[k][0] / 100;
  ks.forEach(k => parts[k] = { goal: Math.floor(raw(k)), sec: tm["x" + k] || 0 });
  // hand out the left-over minutes, biggest remainder first, so the parts add up to the target
  let left = goal - ks.reduce((k, x) => k + parts[x].goal, 0);
  ks.slice().sort((a, b) => (raw(b) % 1) - (raw(a) % 1) || XPARTS[b][0] - XPARTS[a][0]).forEach(k => { if (left > 0) { parts[k].goal++; left--; } });
  return { on, goal, parts, all: xSum({ parts }, ks) };
}
const xSum = (x, ks) => { const goal = ks.reduce((k, a) => k + (x.parts[a].goal || 0), 0), have = Math.floor(ks.reduce((k, a) => k + x.parts[a].sec, 0) / 60); return { goal, have, ok: goal > 0 && have >= goal, pct: goal ? Math.min(100, have / goal * 100) : 0 }; };
const xTxt = z => z.goal ? `${z.have} / ${z.goal} Min.` : `${z.have} Min.`;
function xRow(id, ic, tt, ss, keys, x, noPc) {
  const z = xSum(x, keys), pc = keys.reduce((k, a) => k + XPARTS[a][0], 0);
  return `<button class="psl ${z.ok ? "done" : ""}" id="${id}"><span class="ic">${z.ok ? "✓" : ic}</span><span class="tx"><span class="l1">${tt}${noPc ? "" : ` · ${pc} %`}<span data-plx="${keys.join(" ")}">${xTxt(z)}</span></span>
    <span class="l2">${ss}</span><span class="bar"><i style="width:${z.pct}%"></i></span></span><span class="go">›</span></button>`;
}
const xHint = x => !x.on ? L("Wähle zuerst im Plan deine Zeit für heute.", "Pick your time in today's plan first.") : x.goal ? L("So viel wie du heute vom Plan geschafft hast", "As much as you did of today's plan") : L("Mach erst etwas vom Plan, das Extra zieht dann gleich", "Do some of your plan first, the Extra then matches it");
const xHead = (x, tt) => `<div class="top"><span class="tt">${tt}</span><span class="sub"><span data-plx="${Object.keys(XPARTS).join(" ")}">${xTxt(x.all)}</span>${x.all.ok ? " ✓" : ""}</span></div>
      <div class="bar" style="height:10px;margin-top:10px"><i id="pxBar" style="width:${x.all.pct}%"></i></div>
      <div class="sub" style="margin-top:8px">${xHint(x)}</div>`;
function extraCard() {
  try {
    const x = planExtra();
    return `<div class="pl px" id="pxCard">${xHead(x, L("Extra: Sprechen & Grammatik", "Extra: fluency & grammar"))}
      <div style="margin-top:6px">${xRow("pxFl", "⚡", L("Flüssig sprechen", "Speaking fluency"), XFLU.map(k => EN() ? XPARTS[k][2] : XPARTS[k][1]).join(" · "), XFLU, x, true)}${xRow("pxGr", "Gr", L("Grammatik", "Grammar"), L("Alle Regeln, einzeln oder gemischt", "All rules, one at a time or mixed"), ["gr"], x, true)}</div></div>`;
  } catch (e) { return ""; }
}
/* Speaking fluency, opened from the violet card: the four drills with their share of the Extra */
function flPage() {
  XP = null;
  const x = planExtra(), z = xSum(x, XFLU), row = (id, k, ss) => xRow(id, XPARTS[k][3], EN() ? XPARTS[k][2] : XPARTS[k][1], ss, [k], x);
  const body = `<div class="pl px"><div class="top"><span class="tt">${L("Deine Zeit", "Your time")}</span><span class="sub">${xTxt(z)}${z.ok ? " ✓" : ""}</span></div>
      <div class="bar" style="height:10px;margin-top:10px"><i style="width:${z.pct}%"></i></div>
      <div class="sub" style="margin-top:8px">${x.goal ? L("Aufgeteilt auf die vier Übungen", "Split across the four drills") : xHint(x)}</div>
      <div style="margin-top:6px">${row("mSk", "sk", L("Ein Satz, 8 Formen", "One sentence, 8 forms"))}${row("mFs", "fs", L("Englisch sehen, Deutsch sagen, gegen die Uhr", "See English, say German, against the clock"))}${row("mPp", "pp", L("Fragen sofort beantworten", "Answer questions straight away"))}${row("mGk", "gl", L("Wendungen zum Reagieren und Weiterreden", "Phrases to react and keep talking"))}</div></div>`;
  shell(L("Flüssig sprechen", "Speaking fluency"), body, { back: L("Heute", "Today"), backTo: "home", noLevel: true, redraw: flPage });
  bindFluencyMenu();
  [["mSk", "sk"], ["mFs", "fs"], ["mPp", "pp"], ["mGk", "gl"]].forEach(([id, k]) => { const b = $("#" + id), open = b && b.onclick; if (open) b.onclick = () => { XP = k; open(); window.scrollTo(0, 0); }; });
}
/* leaving an Extra drill: "Active" becomes the fluency page; any other page or tab ends the Extra clock */
(function wrapExtra() {
  document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-tab]")) XP = null; }, true);
  const g = window.go, sh = window.shell;
  window.go = function (r) {
    const back = XP && XP !== "gr" && r === "aktiv"; XP = null;
    const out = g.apply(this, arguments);
    if (back) { flPage(); window.scrollTo(0, 0); }
    return out;
  };
  window.shell = function (t, body, o) {
    if (XP && XP !== "gr" && o && o.back === L("Aktiv", "Active")) o = Object.assign({}, o, { back: L("Flüssig sprechen", "Fluency") });
    return sh.call(this, t, body, o);
  };
})();
/* ---------- the split ---------- */
const BASE_SPLIT = { focus: 25, read: 20, listen: 15, write: 15, review: 15, speak: 10 };
function planSplit(mins) {
  const { cur, S } = curRung(), sp = Object.assign({}, BASE_SPLIT), why = [];
  // reviews: grow with what is due
  let due = 0; // atoms only: due words come up in Vocabulary, outside the timer
  try { due = (typeof atomsDue === "function" ? atomsDue().reduce((k, a) => k + dueSents(a).length, 0) : 0); } catch (e) { }
  if (due > 40) { sp.review = 30; why.push(L(`${due} Wiederholungen fällig`, `${due} reviews due`)); }
  else if (due > 20) { sp.review = 22; why.push(L(`${due} Wiederholungen fällig`, `${due} reviews due`)); }
  else if (due === 0) sp.review = 8;
  // reading: more when your last scores were low
  try {
    const hs = []; for (const id in (DB.lesen && DB.lesen.st) || {}) (DB.lesen.st[id].hist || []).forEach(h => hs.push(h));
    hs.sort((a, b) => a.d < b.d ? -1 : 1); const last = hs.slice(-3);
    if (last.length && last.reduce((k, h) => k + h.ok / h.n, 0) / last.length < 0.7) { sp.read += 10; why.push(L("Lesen zuletzt unter 70 %", "reading under 70 % lately")); }
  } catch (e) { }
  // focus: less once your step is getting strong (more input instead), less when there is nothing to focus on yet
  if (cur >= 1 && cur <= 5 && S[cur].a14 != null && S[cur].a14 >= 0.7) { sp.focus -= 10; sp.read += 5; sp.speak += 5; why.push(L("deine Stufe wird stärker", "your step is getting stronger")); }
  if (cur == null || cur === 6) { sp.focus = Object.keys(DB.pats || {}).length ? 20 : 15; }
  const tot = AREAS.reduce((k, a) => k + sp[a], 0);
  const pct = {}; AREAS.forEach(a => pct[a] = sp[a] / tot);
  // minutes, dropping slices under 3 minutes (listening always stays: a little every day)
  let keep = AREAS.slice();
  for (;;) {
    const sum = keep.reduce((k, a) => k + pct[a], 0);
    const small = keep.filter(a => a !== "listen" && pct[a] / sum * mins < 3);
    if (!small.length || keep.length <= 1) break;
    small.sort((a, b) => pct[a] - pct[b]); keep = keep.filter(a => a !== small[0]);
  }
  const sum = keep.reduce((k, a) => k + pct[a], 0), out = {};
  keep.forEach(a => out[a] = Math.max(a === "listen" ? Math.min(3, mins) : 1, Math.round(pct[a] / sum * mins)));
  const diff = mins - keep.reduce((k, a) => k + out[a], 0);
  if (diff) { const big = keep.slice().sort((a, b) => out[b] - out[a])[0]; out[big] += diff; }
  return { mins: out, pct, keep, why, cur, S, due };
}

/* ---------- the card on Today ---------- */
const TIMES = [15, 30, 60, 120];
const fmtMin = m => m >= 60 ? (m % 60 ? `${Math.floor(m / 60)} h ${m % 60}` : `${m / 60} h`) : `${m} Min.`;
function planImprove(sp) {
  const { cur, S } = sp;
  if (cur >= 1 && cur <= 5 && S[cur].n14) {
    const w = weakestPatIn(S[cur].pats);
    return L(`Hier wirst du besser: <b>${esc(rungName(cur))}</b> · ${Math.round(S[cur].a14 * 100)} % richtig (14 Tage)`, `Where to improve: <b>${esc(rungName(cur))}</b> · ${Math.round(S[cur].a14 * 100)} % right (14 days)`)
      + (w ? `<br><span class="muted small">${L("Schwächstes Muster", "Weakest pattern")}: ${esc(patLabel(w))}</span>` : "");
  }
  const all = Object.keys(DB.pats || {}).filter(id => (DB.pats[id].ev || []).length);
  const w = weakestPatIn(all);
  if (w) return L(`Hier wirst du besser: <b>${esc(patLabel(w))}</b>`, `Where to improve: <b>${esc(patLabel(w))}</b>`);
  return L("Noch zu wenig Daten. Schreib und wiederhole ein paar Atome, dann zeigt dir die App deine Schwachstelle.", "Not enough data yet. Write and review a few atoms, then the app shows your weak spot.");
}
function planCard() {
  try {
    const P = planReady(), t = today(), chosen = P.day === t && P.mins > 0;
    if (!chosen) {
      return `<div class="pl" id="plCard"><div class="top"><span class="tt">${L("Dein Plan heute", "Your plan today")}</span></div>
        <div class="sub" style="margin-top:4px">${L("Wie viel Zeit hast du heute? Die App teilt sie für dich auf.", "How much time do you have today? The app splits it up for you.")}</div>
        <div class="tbtn">${TIMES.map(m => `<button data-plm="${m}" class="${P.mins === m ? "on" : ""}">${fmtMin(m)}</button>`).join("")}</div>
        <div class="own"><input id="plOwn" type="number" inputmode="numeric" min="5" max="600" placeholder="${L("Eigene Minuten, z. B. 300", "Your own minutes, e.g. 300")}"><button id="plOwnGo">OK</button></div>
        <div style="margin-top:10px">${vocRow()}</div></div>`;
    }
    const sp = planSplit(P.mins), tm = tmToday();
    const done = sp.keep.reduce((k, a) => k + Math.min(sp.mins[a] * 60, tm[a] || 0), 0) / 60, all = sp.keep.reduce((k, a) => k + (tm[a] || 0), 0) / 60;
    const pctDone = Math.min(100, Math.round(done / P.mins * 100));
    const sub = {
      focus: sp.cur >= 1 && sp.cur <= 5 ? L(`Stufe ${sp.cur}: ${rungName(sp.cur)}`, `Step ${sp.cur}: ${rungName(sp.cur)}`) : L("Dein schwächstes Fehlermuster", "Your weakest mistake pattern"),
      read: (() => { const n = typeof lsNext === "function" ? lsNext() : null; return n ? `${n.lvl} · ${n.t}` : L("Neue Geschichten holen", "Get new stories"); })(),
      listen: (() => { const n = typeof hoNext === "function" ? hoNext() : null; return n ? L(`${n.lvl} · ${n.t}, ohne Text`, `${n.lvl} · ${n.t}, by ear`) : L("Echte Deutsche hören", "Listen to real Germans"); })(),
      write: sp.cur >= 1 && sp.cur <= 5 ? (EN() ? LADDER[sp.cur][4] : LADDER[sp.cur][3]) : L("Ein neues Atom schreiben", "Write a new atom"),
      review: sp.due ? L(`${sp.due} fällig`, `${sp.due} due`) : L("Nichts fällig: Wörter üben", "Nothing due: practise words"),
      speak: L("Sag's schnell", "Say it fast")
    };
    const rows = sp.keep.map(a => {
      const goal = sp.mins[a], have = Math.floor((tm[a] || 0) / 60), ok = have >= goal;
      return `<button class="psl ${ok ? "done" : ""}" data-pla="${a}"><span class="ic">${ok ? "✓" : AREA_TXT[a][2]}</span><span class="tx">
        <span class="l1">${EN() ? AREA_TXT[a][1] : AREA_TXT[a][0]} · ${Math.round(sp.pct[a] / sp.keep.reduce((k, x) => k + sp.pct[x], 0) * 100)} %<span data-pltm="${a}">${have} / ${goal} Min.</span></span>
        <span class="l2">${esc(sub[a])}</span><span class="bar"><i style="width:${Math.min(100, have / goal * 100)}%"></i></span></span><span class="go">›</span></button>`;
    }).join("");
    const lad = sp.cur >= 1 && sp.cur <= 6 ? `<div class="lad" aria-label="${L("Wortstellungs-Leiter", "Word-order ladder")}">${[1, 2, 3, 4, 5].map(r => `<i class="${r < sp.cur ? "ok" : r === sp.cur ? "cur" : ""}"></i>`).join("")}</div>` : "";
    const uns = unsortedPats().length;
    return `<div class="pl" id="plCard"><div class="top"><span class="tt">${L("Dein Plan heute", "Your plan today")}</span><span class="sub">${sp.cur >= 1 && sp.cur <= 5 ? L(`Stufe ${sp.cur} von 5`, `Step ${sp.cur} of 5`) : sp.cur === 6 ? L("Alle Stufen ✓", "All steps ✓") : ""}</span></div>
      ${lad}
      <div class="tot"><div class="tl">${L(`${Math.round(all)} von ${P.mins} Min.`, `${Math.round(all)} of ${P.mins} min`)}<span id="plPct">${pctDone} %</span></div><div class="bar"><i class="m" style="width:${pctDone}%"></i></div></div>
      <div style="margin-top:6px">${rows}${vocRow()}</div>
      <div class="imp">${planImprove(sp)}</div>
      ${sp.why.length ? `<div class="muted small" style="margin-top:8px">${L("Angepasst", "Adjusted")}: ${esc(sp.why.join(" · "))}</div>` : ""}
      ${uns ? `<div class="muted small" style="margin-top:8px">${L(`${uns} Fehlermuster haben noch keine Stufe.`, `${uns} mistake patterns have no step yet.`)} <button class="lnk" id="plSort">${L("Von Claude sortieren lassen ›", "Have Claude sort them ›")}</button></div>` : ""}
      <div class="row3"><button class="lnk" id="plTime">${L(`Zeit ändern (${fmtMin(P.mins)})`, `Change time (${fmtMin(P.mins)})`)}</button><button class="lnk" id="plHow">${L("Wie funktioniert's?", "How does it work?")}</button></div></div>`;
  } catch (e) { return ""; }
}
// refresh only the minutes while Today is open
function planLive() {
  const P = DB.plan; if (!P || P.day !== today() || !document.getElementById("plCard")) return;
  const tm = tmToday();
  const x = planExtra(), xb = document.getElementById("pxBar"); if (xb) xb.style.width = x.all.pct + "%";
  document.querySelectorAll("[data-plx]").forEach(el => el.textContent = xTxt(xSum(x, el.dataset.plx.split(" "))));
  document.querySelectorAll("[data-pltm]").forEach(el => { const a = el.dataset.pltm, goal = +(el.textContent.split("/")[1] || "0").replace(/\D/g, ""); el.textContent = `${Math.floor((tm[a] || 0) / 60)} / ${goal} Min.`; });
}
function bindPlanCard() {
  const P = planReady(), sub = (r, fn) => { route = r; renderTabs(); fn(); window.scrollTo(0, 0); setTimeout(syncGuard, 0); };
  const pick = m => { if (!(m >= 5)) return; P.day = today(); P.mins = Math.min(600, Math.round(m)); save(); home(); };
  document.querySelectorAll("[data-plm]").forEach(b => b.onclick = () => pick(+b.dataset.plm));
  const og = $("#plOwnGo"); if (og) og.onclick = () => pick(+$("#plOwn").value);
  const pf = $("#pxFl"); if (pf) pf.onclick = () => sub("aktiv", flPage);
  const pg = $("#pxGr"); if (pg) pg.onclick = () => { go("gram"); XP = "gr"; };
  const vb = $("#plVoc"); if (vb) vb.onclick = () => vocOpen("home");
  const tb = $("#plTime"); if (tb) tb.onclick = () => { P.day = ""; save(); home(); };
  const so = $("#plSort"); if (so) so.onclick = () => sub("aktiv", planSortPage);
  const hw = $("#plHow"); if (hw) hw.onclick = () => sub("home", planHow);
  document.querySelectorAll("[data-pla]").forEach(b => b.onclick = () => {
    const a = b.dataset.pla, homeBack = { fn: () => go("home"), label: L("Heute", "Today") };
    if (a === "focus") {
      const { cur, S } = curRung();
      const pool = cur >= 1 && cur <= 5 ? S[cur].pats : Object.keys(DB.pats || {}).filter(id => (DB.pats[id].ev || []).length);
      const w = weakestPatIn(pool);
      if (w && typeof patSmGo === "function") sub("aktiv", () => patSmGo(w, () => go("home")));
      else go("gram");
    } else if (a === "read") {
      if (typeof lsOpen === "function") { const n = lsNext(); lsOpen(() => n ? lsRead(n.id) : lsHub(), homeBack); }
    } else if (a === "listen") sub("home", () => hoOpen(hoHub, homeBack));
    else if (a === "write") sub("aktiv", swHub);
    else if (a === "review") {
      const due = typeof atomsDue === "function" ? atomsDue() : [];
      if (due.length) sub("aktiv", () => startAtomReview(due.map(x => x.id)));
      else go("ueben");
    } else if (a === "speak") sub("aktiv", typeof fsHub === "function" ? fsHub : spHub);
  });
}

/* ---------- explanation page ---------- */
function planHow() {
  const { cur, S } = curRung();
  const row = r => { const s = S[r]; return `<div class="wpat"><div><b>${r}.</b> ${esc(rungName(r))}<div class="muted small">${esc(LADDER[r][2])}</div></div><span>${s.n14 ? Math.round(s.a14 * 100) + " %" : "–"}${r === cur ? " ◀" : ""}</span></div>`; };
  const body = `<p class="muted" style="margin-top:4px">${L("Du sagst, wie viel Zeit du hast. Die App teilt sie in Prozent auf und passt das jeden Tag an deine Daten an. Alles in der App bleibt offen: Der Plan ist nur ein Vorschlag.", "You say how much time you have. The app splits it in percentages and adjusts that every day to your data. Everything in the app stays open: the plan is only a suggestion.")}</p>
    <div class="sec-h">${L("Start-Aufteilung", "Starting split")}</div>
    <div class="hl">${AREAS.map(a => `<div class="wpat"><div>${EN() ? AREA_TXT[a][1] : AREA_TXT[a][0]}</div><span>${BASE_SPLIT[a]} %</span></div>`).join("")}</div>
    <p class="muted small">${L("Viele Wiederholungen fällig → mehr Wiederholen (bis 30 %). Lesen zuletzt unter 70 % → mehr Lesen. Deine Stufe über 70 % → weniger Fokus, mehr Lesen und Sprechen. Teile unter 3 Minuten fallen weg, nur Hören bleibt immer drin.", "Lots of reviews due → more reviews (up to 30 %). Reading under 70 % lately → more reading. Your step above 70 % → less focus, more reading and speaking. Slices under 3 minutes are dropped, except listening, which always stays.")}</p>
    <div class="sec-h">${L("Die Wortstellungs-Leiter", "The word-order ladder")}</div>
    <div class="hl">${[1, 2, 3, 4, 5].map(row).join("")}</div>
    <p class="muted small">${L("Prozent = richtig in den letzten 14 Tagen (Atom-Wiederholungen und Fehlermuster-Übungen). Deine Stufe ist die niedrigste unter 80 %. Du steigst auf, wenn sie in den letzten 7 Tagen bei mindestens 20 Versuchen 80 % oder mehr hat. Fällt eine niedrigere Stufe unter 70 %, gehst du dorthin zurück. Die Stufe jedes Fehlermusters kommt von Claude.", "Percent = right in the last 14 days (atom reviews and mistake-pattern drills). Your step is the lowest one under 80 %. You move up when it has 80 % or more over the last 7 days with at least 20 tries. If a lower step drops under 70 %, you go back to it. Each mistake pattern's step comes from Claude.")}</p>
    <div class="sec-h">${L("Zeit", "Time")}</div>
    <p class="muted small">${L("Die App zählt die Minuten, in denen du wirklich in einem Bereich übst. Nach 3 Minuten ohne Tippen oder wenn das Handy aus ist, pausiert sie.", "The app counts the minutes you actually practise in each area. It pauses after 3 minutes without a tap, or when the phone is off.")}</p>
    ${unsortedPats().length ? `<button class="btn primary" id="plSort2">${L("Fehlermuster von Claude sortieren lassen", "Have Claude sort my mistake patterns")}</button>` : ""}`;
  shell(L("Dein Plan", "Your plan"), body, { back: L("Heute", "Today"), backTo: "home", redraw: planHow });
  const s2 = $("#plSort2"); if (s2) s2.onclick = () => planSortPage();
}

/* ---------- one Claude request to put old mistake patterns on the ladder ---------- */
function planSortPrompt(ids) {
  const P = ["Ich lerne Deutsch (Ziel: flüssig auf B1). Ordne jedes meiner Fehlermuster einer Stufe der Wortstellungs-Leiter zu.", LADDER_PROMPT, "",
    "Antworte nur mit diesem Block, eine Zeile pro Muster, den Namen genau wie unten:", "STUFEN:", "- (Name) | (Zahl 0–5)", "", "Meine Fehlermuster:"];
  ids.forEach(id => P.push("- " + DB.pats[id].name + (DB.pats[id].en ? ` (${DB.pats[id].en})` : "")));
  return P.join("\n");
}
function planSortRead(raw) {
  const s = String(raw || "").replace(/\r/g, "").replace(/\*\*|__/g, "");
  const i = s.search(/STUFEN\s*:/i), body = i >= 0 ? s.slice(i) : s;
  let n = 0;
  body.split("\n").forEach(l => {
    const m = l.replace(/^\s*(?:[-–•*]|\d+[.)])\s*/, "").match(/^(.+?)\s*\|\s*(?:stufe\s*)?([0-5])\b/i); if (!m) return;
    // names can end in their own brackets ("„mit“ + Dativ (meiner Frau)"), and Claude may add the English in brackets:
    // try the name as given first, then with one or two bracket groups taken off the end
    const raw = m[1].trim(), cut = t => t.replace(/\s*\((?:[^()]|\([^()]*\))*\)\s*$/, "").trim();
    let id = null;
    for (const t of [raw, cut(raw), cut(cut(raw))]) { id = patFind(t, true) || patFind(t.replace(/^[„“"]|[“”"]$/g, ""), true); if (id) break; }
    if (id) { DB.pats[id].rung = +m[2]; n++; }
  });
  if (n) { delete DB.plan.rung; save(); }
  return n;
}
function planSortPage() {
  planReady();
  const ids = unsortedPats(), all = Object.keys(DB.pats || {});
  const body = `<p class="muted" style="margin-top:4px">${L("Damit die App deine Stufe kennt, braucht jedes Fehlermuster eine Stufe auf der Wortstellungs-Leiter. Neue Muster bekommen sie automatisch mit jeder Korrektur. Für deine alten Muster: einmal Claude fragen.", "For the app to know your step, every mistake pattern needs a step on the word-order ladder. New patterns get one automatically with every correction. For your old patterns: ask Claude once.")}</p>
    <div class="hl"><span class="lab">${L(`${ids.length} ohne Stufe`, `${ids.length} without a step`)}</span>${ids.slice(0, 12).map(id => `<div class="small">${esc(patLabel(id))}</div>`).join("")}${ids.length > 12 ? `<div class="small muted">…</div>` : ""}</div>
    <div class="cb"><div class="step"><span class="n">1</span><div class="b"><b>${L("An Claude senden", "Send to Claude")}</b>
      <button class="btn petrol" id="psCopy" style="margin-top:10px">${L("Anfrage kopieren", "Copy request")}</button>
      ${ids.length < all.length ? `<button class="linkbtn" id="psAllC">${L(`Alle ${all.length} Muster neu sortieren lassen`, `Have all ${all.length} patterns re-sorted`)}</button>` : ""}</div></div>
    <div class="step"><span class="n">2</span><div class="b"><b>${L("Antwort einfügen", "Paste the reply")}</b>
      <textarea class="ta2" id="psPaste" placeholder="${L("Claudes Antwort mit STUFEN: hier einfügen", "Paste Claude's reply with STUFEN: here")}"></textarea>
      <button class="btn primary" id="psRead">${L("Stufen übernehmen", "Use these steps")}</button></div></div></div>`;
  shell(L("Fehlermuster sortieren", "Sort mistake patterns"), body, { back: L("Heute", "Today"), backTo: "home", noLevel: true, redraw: planSortPage });
  $("#psCopy").onclick = () => copyText(planSortPrompt(ids.length ? ids : all), ok => toast(ok ? L("Kopiert. Jetzt bei Claude einfügen.", "Copied. Now paste it to Claude.") : L("Kopieren ging nicht", "Couldn't copy")));
  const ac = $("#psAllC"); if (ac) ac.onclick = () => copyText(planSortPrompt(all), ok => toast(ok ? L("Kopiert", "Copied") : L("Kopieren ging nicht", "Couldn't copy")));
  $("#psRead").onclick = () => {
    const n = planSortRead($("#psPaste").value);
    if (!n) { toast(L("Ich finde keine Zeilen wie „Name | 3“. Bitte die ganze Antwort einfügen.", "I can't find lines like “Name | 3”. Please paste the whole reply.")); return; }
    toast(L(`${n} Fehlermuster sortiert`, `${n} mistake patterns sorted`)); go("home");
  };
}
