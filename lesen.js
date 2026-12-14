/* Lesen: 15 minutes of reading and comprehension.
   Stories come from Claude (the app copies a request for 3 stories at a time; you paste the reply back, like atoms)
   plus 21 built-in stories in lesen-data.js. Read with tap-a-word for English, then answer about 6 questions:
   richtig/falsch and multiple choice are checked by the app, spoken answers (SAG) by their key words.
   A story you score under 70 % on comes back after 3 days.

   Data
   DB.lesen = { mine: [story], st: { id: { hist: [{ d, ok, n, secs }], due, taps: [word forms] } },
                lvl: "A1"|"A2"|"B1", filt: "all"|lvl, topic: "" }
   story    = { id, lvl, t, te, topic, src: "claude", made, p: [[de, en]], tr, gl: { form: [base, en] }, q: [...] }
   (q as described in lesen-data.js)
   DB.log[day]: lr stories finished, lq questions, lo right, lm minutes. Uses helpers from index.html, aktiv.js, atome.js. */

(function addLesenStyles() {
  const css = `
  .lsp{background:var(--surface);border-radius:var(--r-md);box-shadow:var(--shadow);padding:14px 14px 12px;margin-top:10px;font-size:18.5px;line-height:1.75;position:relative}
  .lsp .spk{float:right;margin:2px 0 4px 10px}
  .lw{border-radius:5px;cursor:pointer;padding:1px 0}
  .lw.tp{background:var(--amber-tint);box-shadow:0 0 0 2px var(--amber-tint)}
  .lw.on{background:var(--amber);color:var(--amber-ink);box-shadow:0 0 0 2px var(--amber)}
  .lsen{display:block;color:var(--muted);font-size:15px;line-height:1.5;margin-top:8px;padding-top:8px;border-top:1px dashed var(--line)}
  .lstop{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 2px 2px}
  .lstop h2{font-size:24px;line-height:1.15;margin:0;font-weight:800;letter-spacing:-.01em;flex-basis:100%}
  .lvb{font-size:11.5px;font-weight:800;padding:3px 8px;border-radius:99px;background:var(--petrol);color:var(--on-petrol)}
  .lvb.A1{background:var(--good)} .lvb.A2{background:var(--petrol-soft)} .lvb.B1{background:var(--amber);color:var(--amber-ink)}
  .lsclk{font-size:14px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--muted);white-space:nowrap}
  .lsclk.done{color:var(--good)}
  .lspop{position:fixed;left:10px;right:10px;bottom:calc(80px + env(safe-area-inset-bottom,0px));z-index:40;max-width:580px;margin:0 auto;background:var(--surface);border-radius:18px;
    box-shadow:0 10px 40px rgba(0,0,0,.28);padding:14px 14px 12px;border:1.5px solid var(--line)}
  body.vn-on .lspop{bottom:calc(136px + env(safe-area-inset-bottom,0px))}
  .lspop .w1{display:flex;align-items:flex-start;gap:10px}
  .lspop .w1 .tx{flex:1;min-width:0}
  .lspop .fm{font-size:13px;font-weight:700;color:var(--muted)}
  .lspop .bs{font-size:22px;font-weight:800;line-height:1.2;overflow-wrap:anywhere}
  .lspop .en{font-size:17px;font-weight:600;margin-top:2px}
  .lspop .x{width:34px;height:34px;border-radius:10px;background:var(--surface-2);font-weight:800;color:var(--muted);flex:0 0 auto}
  .lspop .row2 .btn{padding:11px 8px;font-size:14px}
  .lspop .pe{margin-top:10px;font-size:14.5px;color:var(--muted);background:var(--bg);border-radius:10px;padding:8px 10px}
  .lsq{background:var(--surface);border-radius:20px;box-shadow:var(--shadow);padding:18px 16px;margin-top:10px}
  .lsq .mode{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);display:flex;justify-content:space-between;align-items:center;gap:8px}
  .lsq .qq{font-size:20px;font-weight:800;line-height:1.3;margin:8px 0 2px}
  .lsq .qe{color:var(--muted);font-size:15px;margin-top:4px}
  .enb{font-size:12px;font-weight:800;padding:5px 10px;border-radius:99px;background:var(--surface-2);color:var(--petrol-soft);letter-spacing:0;text-transform:none}
  .enb[aria-pressed="true"]{background:var(--petrol);color:var(--on-petrol)}
  .rfb{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
  .rfb button{padding:16px 0;border-radius:var(--r-md);border:2px solid var(--line);background:var(--surface);font-size:18px;font-weight:800}
  .rfb button.ok{background:var(--good);border-color:var(--good);color:#fff} .rfb button.no{background:var(--bad);border-color:var(--bad);color:#fff}
  .rfb button.dim{opacity:.45}
  .lsfold{margin-top:12px}
  .lsfold .in{padding:0 14px 12px;font-size:16px;line-height:1.65}
  .lsfold .in p{margin:0 0 10px}
  .lsrev{padding:11px 14px;border-bottom:1px solid var(--line);font-size:14.5px}
  .lsrev:last-child{border-bottom:none}
  .lsrev b{display:block;font-size:15.5px}
  .lsrev .y{color:var(--good);font-weight:800} .lsrev .n{color:var(--bad);font-weight:800}
  .lsrev .m{color:var(--muted)}
  .lsw{display:flex;align-items:center;gap:10px;padding:10px 12px 10px 14px;border-bottom:1px solid var(--line)}
  .lsw:last-child{border-bottom:none}
  .lsw .tx{flex:1;min-width:0} .lsw .tx b{display:block;overflow-wrap:anywhere} .lsw .tx span{color:var(--muted);font-size:13.5px}
  .lsw .add{font-size:12.5px;font-weight:800;padding:7px 10px;border-radius:10px;background:var(--surface-2);color:var(--petrol-soft);white-space:nowrap}
  .lsw .add.on{background:var(--good-tint);color:var(--good)}
  .lsinc{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
  .lsinc span{font-size:13px;font-weight:700;background:var(--surface-2);border-radius:8px;padding:4px 8px}
  .lsmeta{font-size:13px;color:var(--muted);font-weight:600}
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();

/* ---------- data ---------- */
const LS_LEVELS = ["A1", "A2", "B1"];
const LS_MIN = 15;           // the session guide, in minutes
const LS_PASS = 0.7;         // under this a story comes back
const LS_BACK_DAYS = 3;
function lsReady() {
  if (!DB.lesen || typeof DB.lesen !== "object") DB.lesen = {};
  const d = DB.lesen;
  if (!Array.isArray(d.mine)) d.mine = [];
  if (!d.st || typeof d.st !== "object") d.st = {};
  if (!LS_LEVELS.includes(d.lvl)) d.lvl = LS_LEVELS.includes(DB.level) ? DB.level : "B1";
  if (d.filt !== "all" && !LS_LEVELS.includes(d.filt)) d.filt = d.lvl;
  if (typeof d.topic !== "string") d.topic = "";
  return d;
}
function lsBuilt() { return (typeof LESEN_BUILT !== "undefined" ? LESEN_BUILT : []).map(s => Object.assign({ src: "app" }, s)); }
let LS_BUILT_C = null;
function lsAll() { lsReady(); if (!LS_BUILT_C) LS_BUILT_C = lsBuilt(); return DB.lesen.mine.concat(LS_BUILT_C); }
function lsById(id) { return lsAll().find(s => s.id === id); }
function lsSt(id) { const d = lsReady(); return d.st[id] || (d.st[id] = { hist: [], due: null, taps: [] }); }
function lsPeek(id) { return lsReady().st[id] || null; }
function lsLast(id) { const st = lsPeek(id); return st && st.hist.length ? st.hist[st.hist.length - 1] : null; }
// new · due (comes back today or earlier) · later (comes back on a later day) · done
function lsStatus(s) {
  const st = lsPeek(s.id); if (!st || !st.hist.length) return "new";
  if (st.due) return st.due <= today() ? "due" : "later";
  return "done";
}
function lsText(s) { return s.p.map(x => x[0]).join("\n\n"); }
function lsWordCount(s) { return (lsText(s).match(/[A-Za-zÄÖÜäöüß]+/g) || []).length; }
// next to read: anything due first, then new stories at the chosen level (yours before the built-in ones)
function lsNext(lvl) {
  lvl = lvl || lsReady().lvl;
  const all = lsAll();
  const due = all.filter(s => lsStatus(s) === "due").sort((a, b) => (lsPeek(a.id).due < lsPeek(b.id).due ? -1 : 1));
  if (due.length) return due[0];
  const fresh = all.filter(s => s.lvl === lvl && lsStatus(s) === "new");
  const mine = fresh.filter(s => s.src === "claude").sort((a, b) => (a.made || "") < (b.made || "") ? -1 : 1);
  return mine[0] || fresh[0] || null;
}

/* ---------- navigation ---------- */
const LS = { back: null, clock: null, timer: null };
function lsGoBack() { if (LS.back && LS.back.fn) LS.back.fn(); else go("home"); }
function lsBackLbl() { return LS.back && LS.back.label ? LS.back.label : L("Heute", "Today"); }
function lsOpen(fn, back) { if (back) LS.back = back; recStop(); lsPopClose(); fn(); window.scrollTo(0, 0); setTimeout(syncGuard, 0); }

/* ---------- the 15-minute clock (a guide, never a stop) ---------- */
function lsClockStart(id) {
  const c = LS.clock;
  if (c && c.id === id) { if (!c.t0 && document.visibilityState !== "hidden") c.t0 = Date.now(); return; }
  LS.clock = { id, acc: 0, t0: Date.now(), told: false };
}
function lsSecs() { const c = LS.clock; if (!c) return 0; return Math.round(c.acc + (c.t0 ? (Date.now() - c.t0) / 1000 : 0)); }
function lsClockStop() { const s = lsSecs(); LS.clock = null; return s; }
function lsClockHtml() { return `<span class="lsclk" id="lsClk"></span>`; }
function lsClockTick() {
  const el = document.getElementById("lsClk"), c = LS.clock; if (!c) return;
  // only reading and question pages count: anywhere else the clock pauses
  if (!el) { if (c.t0) { c.acc += (Date.now() - c.t0) / 1000; c.t0 = 0; } return; }
  if (!c.t0 && document.visibilityState !== "hidden") c.t0 = Date.now();
  const s = lsSecs(), m = Math.floor(s / 60);
  el.textContent = `⏱ ${m}:${String(s % 60).padStart(2, "0")} / ${LS_MIN}:00`;
  el.classList.toggle("done", s >= LS_MIN * 60);
  if (s >= LS_MIN * 60 && !LS.clock.told) { LS.clock.told = true; toast(L(`${LS_MIN} Minuten geschafft. Mach weiter, wenn du magst.`, `${LS_MIN} minutes done. Keep going if you like.`)); }
}
setInterval(lsClockTick, 1000);
document.addEventListener("visibilitychange", () => {
  const c = LS.clock; if (!c) return;
  if (document.visibilityState === "hidden") { if (c.t0) { c.acc += (Date.now() - c.t0) / 1000; c.t0 = 0; } }
  else if (!c.t0 && document.getElementById("lsClk")) c.t0 = Date.now();
});

/* ---------- Today and Aktiv ---------- */
function lesenHome() {
  lsReady();
  const n = lsNext(), dueN = lsAll().filter(s => lsStatus(s) === "due").length;
  const ss = n ? (lsStatus(n) === "due" ? L(`Wiederholen: ${n.t}`, `Read again: ${n.t}`) : `${n.lvl} · ${n.t}`)
    : L("Neue Geschichten von Claude holen", "Get new stories from Claude");
  return `<button class="hero ghosty" id="goLesen"><span class="ic">${dueN || "📖"}</span><span><span class="tt">${L(`Lesen · ${LS_MIN} Min.`, `Reading · ${LS_MIN} min`)}</span><span class="ss">${esc(ss)}</span></span></button>`;
}
function bindLesenHome() {
  const b = $("#goLesen"); if (!b) return;
  b.onclick = () => {
    const back = { fn: () => go("home"), label: L("Heute", "Today") };
    const n = lsNext();
    if (n) lsOpen(() => lsRead(n.id), back); else lsOpen(() => lsHub(), back);
  };
}
function lsMenuSub() {
  lsReady();
  const all = lsAll(), read = all.filter(s => lsStatus(s) !== "new").length, due = all.filter(s => lsStatus(s) === "due").length;
  return L(`${all.length} Geschichten · ${read} gelesen${due ? ` · ${due} wiederholen` : ""}`, `${all.length} stories · ${read} read${due ? ` · ${due} to reread` : ""}`);
}
function lsFromAktiv() { lsOpen(() => lsHub(), { fn: () => go("aktiv"), label: L("Aktiv", "Active") }); }

/* ---------- the Lesen hub: your stories ---------- */
function lsHub() {
  recStop(); lsPopClose();
  const d = lsReady(), all = lsAll(), n = lsNext();
  const show = all.filter(s => d.filt === "all" || s.lvl === d.filt);
  const row = s => {
    const stt = lsStatus(s), last = lsLast(s.id), st = lsPeek(s.id);
    const badge = stt === "due" ? `<span class="badge due">${L("wiederholen", "reread")}</span>`
      : stt === "new" ? `<span class="badge">${L("neu", "new")}</span>`
      : `<span class="badge ${stt === "done" ? "ok" : ""}">${Math.round(last.ok / last.n * 100)} %</span>`;
    const sub = [s.src === "claude" ? L("von Claude", "from Claude") : L("eingebaut", "built in"), `${lsWordCount(s)} ${L("Wörter", "words")}`,
      stt === "later" ? L(`wieder am ${fmtDay(st.due)}`, `back ${fmtDay(st.due)}`) : ""].filter(Boolean).join(" · ");
    return `<button class="li" data-ls="${esc(s.id)}"><span class="lvb ${s.lvl}">${s.lvl}</span><span class="tx"><span class="d">${esc(s.t)}</span><span class="e">${esc(sub)}</span></span>${badge}</button>`;
  };
  const group = (title, list) => list.length ? `<div class="sec-h">${title} (${list.length})</div><div class="list">${list.map(row).join("")}</div>` : "";
  const due = show.filter(s => lsStatus(s) === "due"), fresh = show.filter(s => lsStatus(s) === "new"), read = show.filter(s => ["later", "done"].includes(lsStatus(s)));
  fresh.sort((a, b) => (a.src === "claude" ? 0 : 1) - (b.src === "claude" ? 0 : 1) || LS_LEVELS.indexOf(a.lvl) - LS_LEVELS.indexOf(b.lvl));
  const body = `<p class="muted" style="margin-top:4px">${L(`Etwa ${LS_MIN} Minuten: Geschichte lesen (tippe auf ein Wort für die Bedeutung), dann Fragen beantworten.`, `About ${LS_MIN} minutes: read a story (tap any word for its meaning), then answer the questions.`)}</p>
    ${n ? `<button class="hero" id="lsNextBtn"><span class="ic">▶</span><span><span class="tt">${lsStatus(n) === "due" ? L("Wieder lesen", "Read again") : L("Nächste Geschichte", "Next story")}</span><span class="ss">${n.lvl} · ${esc(n.t)}</span></span></button>` : ""}
    <div class="row2"><button class="btn primary" id="lsNew">${L("Neue Geschichten", "New stories")}</button><button class="btn ghost" id="lsPaste">${L("Antwort einfügen", "Paste a reply")}</button></div>
    <div class="chips" style="margin-top:14px" role="group" aria-label="${L("Stufe", "Level")}">${["all"].concat(LS_LEVELS).map(l => `<button class="chip" data-lsf="${l}" aria-pressed="${d.filt === l}">${l === "all" ? L("Alle", "All") : l}</button>`).join("")}</div>
    ${group(L("Wiederholen", "Read again"), due)}${group(L("Neu", "New"), fresh)}${group(L("Gelesen", "Read"), read)}
    ${show.length ? "" : `<div class="empty">${L("Noch keine Geschichten auf dieser Stufe. Tipp auf „Neue Geschichten“.", "No stories at this level yet. Tap “New stories”.")}</div>`}
    <p class="muted small" style="margin-top:14px">${L(`Unter ${Math.round(LS_PASS * 100)} % richtig: Die Geschichte kommt nach ${LS_BACK_DAYS} Tagen wieder. Jede Geschichte kannst du jederzeit nochmal lesen.`, `Under ${Math.round(LS_PASS * 100)} % right: the story comes back after ${LS_BACK_DAYS} days. You can reread any story at any time.`)}</p>`;
  shell(L("Lesen", "Reading"), body, { back: lsBackLbl(), noLevel: true, redraw: lsHub });
  $("#back").onclick = () => lsGoBack();
  const nb = $("#lsNextBtn"); if (nb) nb.onclick = () => lsOpen(() => lsRead(n.id));
  $("#lsNew").onclick = () => lsOpen(() => lsNew());
  $("#lsPaste").onclick = () => lsOpen(() => lsPastePage());
  document.querySelectorAll("[data-lsf]").forEach(b => b.onclick = () => { d.filt = b.dataset.lsf; save(); lsHub(); });
  document.querySelectorAll("[data-ls]").forEach(b => b.onclick = () => lsOpen(() => lsRead(b.dataset.ls)));
}

/* ---------- looking words up ---------- */
function lsFindDe(q) {
  const n = norm(String(q || "")).replace(/^(der|die|das)\s+/, ""); if (!n) return null;
  const base = w => norm(w.de.replace(/\s*\(.*?\)\s*/g, " ")).replace(/^sich\s+/, "");
  const exact = w => base(w) === n, ok = w => { const b = base(w); return b === n || b.split("/").map(x => x.trim()).includes(n); };
  for (const f of [exact, ok]) { // a word that is exactly "sein" beats "pensioniert werden/sein"
    const lv = W.find(w => w.lvl === DB.level && f(w)); if (lv) return lv.id;
    const any = W.find(f); if (any) return any.id;
  }
  return null;
}
/* verb forms → base form. A2/B1 verbs bring their own forms ("friert, fror, hat gefroren");
   A1 verbs have none in the word list, so their irregular forms are listed here.
   Regular forms (gesagt, sagte, abgeholt, kontrolliert) are worked out by rules in lsGuessId. */
const LS_A1_FORMS = {
  "abfahren": "fährt ab, fuhr ab, abgefahren", "abgeben": "gibt ab, gibst, gab ab, abgegeben", "anbieten": "bietet an, bot an, angeboten",
  "anfangen": "fängt an, fing an, angefangen", "ankommen": "kommt an, kam an, angekommen", "anrufen": "ruft an, rief an, angerufen",
  "anziehen": "zieht an, zog an, angezogen", "aufstehen": "steht auf, stand auf, aufgestanden", "aussehen": "sieht aus, sah aus, ausgesehen",
  "aussteigen": "steigt aus, stieg aus, ausgestiegen", "ausziehen": "zieht aus, zog aus, ausgezogen", "beginnen": "beginnt, begann, begonnen",
  "bekommen": "bekommt, bekam, bekommen", "bitten": "bittet, bat, gebeten", "bleiben": "bleibt, blieb, geblieben", "bringen": "bringt, brachte, gebracht",
  "dürfen": "darf, darfst, durfte, gedurft", "einladen": "lädt ein, lud ein, eingeladen", "einsteigen": "steigt ein, stieg ein, eingestiegen",
  "empfehlen": "empfiehlt, empfahl, empfohlen", "essen": "isst, aß, gegessen", "fahren": "fährt, fährst, fuhr, gefahren",
  "fernsehen": "sieht fern, sah fern, ferngesehen", "finden": "findet, fand, gefunden", "fliegen": "fliegt, flog, geflogen",
  "abfliegen": "fliegt ab, flog ab, abgeflogen", "geben": "gibt, gibst, gab, gegeben", "gefallen": "gefällt, gefiel, gefallen",
  "gehen": "geht, ging, gegangen", "gewinnen": "gewinnt, gewann, gewonnen", "haben": "hat, hast, habt, hatte, gehabt",
  "halten": "hält, hielt, gehalten", "heißen": "heißt, hieß, geheißen", "helfen": "hilft, hilfst, half, geholfen", "kennen": "kennt, kannte, gekannt",
  "kennenlernen": "lernt kennen, lernte kennen, kennengelernt", "kommen": "kommt, kam, gekommen", "können": "kann, kannst, konnte, gekonnt",
  "laufen": "läuft, lief, gelaufen", "lesen": "liest, las, gelesen", "liegen": "liegt, lag, gelegen", "mitbringen": "bringt mit, brachte mit, mitgebracht",
  "mitkommen": "kommt mit, kam mit, mitgekommen", "mitnehmen": "nimmt mit, nahm mit, mitgenommen", "mögen": "mag, magst, mochte, gemocht",
  "möchten": "möchte, möchtest", "müssen": "muss, musst, musste, gemusst", "nehmen": "nimmt, nimmst, nahm, genommen", "riechen": "riecht, roch, gerochen",
  "scheinen": "scheint, schien, geschienen", "schlafen": "schläft, schlief, geschlafen", "schließen": "schließt, schloss, geschlossen",
  "schreiben": "schreibt, schrieb, geschrieben", "schwimmen": "schwimmt, schwamm, geschwommen", "sehen": "sieht, siehst, sah, gesehen",
  "sein": "bin, bist, ist, sind, seid, war, warst, wart, gewesen", "sitzen": "sitzt, saß, gesessen", "sollen": "soll, sollst, sollte, gesollt",
  "sprechen": "spricht, sprichst, sprach, gesprochen", "stehen": "steht, stand, gestanden", "treffen": "trifft, triffst, traf, getroffen",
  "trinken": "trinkt, trank, getrunken", "tun": "tut, tat, getan", "überweisen": "überweist, überwies, überwiesen", "umziehen": "zieht um, zog um, umgezogen",
  "unterschreiben": "unterschreibt, unterschrieb, unterschrieben", "verstehen": "versteht, verstand, verstanden",
  "werden": "wird, wirst, wurde, geworden, worden", "wissen": "weiß, weißt, wusste, gewusst", "wollen": "will, willst, wollte, gewollt", "weh tun": "tut weh, tat weh, wehgetan"
};
const LS_SEP = ["zurück", "zusammen", "weiter", "kennen", "statt", "fest", "fern", "nach", "frei", "her", "hin", "los", "mit", "vor", "weg", "auf", "aus", "ein", "durch", "um", "an", "ab", "zu", "bei", "da", "dar"];
let LS_FORMS = null;
function lsForms() {
  if (LS_FORMS) return LS_FORMS;
  LS_FORMS = {};
  const add = (conj, id) => String(conj || "").replace(/\(.*?\)/g, " ").split(",").forEach(part => {
    let t = part.trim().split(/\s+/).filter(x => !/^sich$/i.test(x));
    if (t.length > 1 && /^(hat|ist|haben|sein)$/i.test(t[0])) t = t.slice(1); // "hat gefroren" → gefroren; a lone "ist" stays
    if (!t.length) return;
    // "biegt ab" is filed only as "abbiegt" (as in a Nebensatz): a bare "biegt" belongs to biegen, not abbiegen
    const k = norm(t.length === 2 ? t[1] + t[0] : t[0]); if (k.length > 1 && !(k in LS_FORMS)) LS_FORMS[k] = id;
  });
  Object.keys(LS_A1_FORMS).forEach(inf => { const id = lsFindDe(inf); if (id != null) add(LS_A1_FORMS[inf], id); }); // A1 first: "war" is sein
  W.filter(w => w.pos === "v" && w.conj).forEach(w => add(w.conj, w.id));
  return LS_FORMS;
}
/* gesagt → sagen, abgeholt → abholen, kontrolliert → kontrollieren, sagte → sagen, angesehen → ansehen */
function lsVerbTries(f) {
  const out = [], inf = st => { if (st.length > 1) out.push(st + "en", st + "n"); };
  const reg = x => { // what is left after ge-: sag-t, arbeit-et, seh-en
    if (x.endsWith("et")) inf(x.slice(0, -2));
    if (x.endsWith("t")) inf(x.slice(0, -1));
    if (x.endsWith("en")) out.push(x);
  };
  if (f.startsWith("ge") && f.length > 5) reg(f.slice(2));
  LS_SEP.forEach(p => {
    if (!f.startsWith(p) || f.length < p.length + 4) return;
    const rest = f.slice(p.length);
    if (rest.startsWith("ge")) { const n = out.length; reg(rest.slice(2)); for (let i = n; i < out.length; i++) out[i] = p + out[i]; }
    if (rest.endsWith("iert")) out.push(p + rest.slice(0, -1) + "en");
  });
  if (/iert(e|en|est|et)?$/.test(f)) out.push(f.replace(/iert(e|en|est|et)?$/, "ieren"));
  const m = f.match(/^(.{2,}?)(e?te|e?ten|e?test|e?tet)$/); if (m) inf(m[1]); // Präteritum: sagte, arbeiteten
  return out;
}
function lsGuessId(form) {
  const f = form.toLowerCase();
  const fm = lsForms(), hit = t => { const k = norm(t); return k in fm ? fm[k] : null; };
  if (lsFindDe(f) != null) return lsFindDe(f);
  if (hit(f) != null) return hit(f);
  const tries = [f];
  ["innen", "ern", "en", "er", "es", "em", "e", "n", "s", "st", "t", "et"].forEach(e => { if (f.length > e.length + 2 && f.endsWith(e)) tries.push(f.slice(0, -e.length)); });
  tries.slice().forEach(t => { tries.push(t + "en", t + "n"); });
  tries.push(f.replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u"));
  for (const t of tries) { const id = lsFindDe(t); if (id != null) return id; } // word-list words first (warte → warten)
  for (const t of lsVerbTries(f)) { const id = lsFindDe(t) ?? hit(t); if (id != null) return id; } // then verb forms (gesagt → sagen)
  for (const t of tries) { const id = hit(t); if (id != null) return id; } // then endings on verb forms (gingen → ging → gehen)
  return null;
}
function lsLookup(s, form) {
  const k = form.toLowerCase(), g = s.gl && s.gl[k];
  let id = null;
  if (g) id = lsFindDe(g[0]) ?? lsFindDe(String(g[0]).replace(/^sich\s+/, "").split(/\s|,|\(/)[0]);
  if (id == null) id = lsGuessId(form);
  const w = id != null ? BY[id] : null;
  return { form, base: g ? g[0] : (w ? full(w) : ""), en: g ? g[1] : (w ? w.en : ""), id };
}

/* ---------- reading ---------- */
const LS_WORD_RE = /([A-Za-zÄÖÜäöüß]+(?:-[A-Za-zÄÖÜäöüß]+)*)/;
function lsWordsHtml(text, taps) {
  return String(text).split(LS_WORD_RE).map((part, i) => i % 2 ? `<span class="lw${taps.has(part.toLowerCase()) ? " tp" : ""}" data-w="${esc(part)}">${esc(part)}</span>` : esc(part)).join("");
}
let LS_EN = false;
function lsRead(id) {
  recStop(); lsPopClose();
  const s = lsById(id); if (!s) { lsHub(); return; }
  lsClockStart(id);
  const st = lsPeek(id), taps = new Set((st && st.taps) || []);
  const stt = lsStatus(s);
  const paras = s.p.map(([de, en], i) => `<div class="lsp" data-pi="${i}">${TTS || (typeof appVoiceOn === "function" && appVoiceOn()) ? `<button class="spk" data-say="${esc(de)}" aria-label="${L("Vorlesen", "Read aloud")}">${ICON.spk}</button>` : ""}${lsWordsHtml(de, taps)}${LS_EN && en ? `<span class="lsen">${esc(en)}</span>` : ""}</div>`).join("");
  const hasEn = s.p.some(x => x[1]) || !!s.tr;
  const body = `<div class="lstop"><span class="lvb ${s.lvl}">${s.lvl}</span><span class="lsmeta">${s.src === "claude" ? L("von Claude", "from Claude") : L("eingebaut", "built in")} · ${lsWordCount(s)} ${L("Wörter", "words")}${stt === "due" ? " · " + L("Wiederholung", "reread") : ""}</span>
      <h2>${esc(s.t)}</h2>${LS_EN && s.te ? `<span class="muted">${esc(s.te)}</span>` : ""}</div>
    <p class="muted small" style="margin:6px 2px 0">${L("Tippe auf ein Wort, das du nicht kennst. Die Wörter merkt sich die App.", "Tap any word you don't know. The app remembers them.")}</p>
    ${paras}
    ${LS_EN && s.tr ? `<div class="lsp" style="font-size:15px;color:var(--muted)">${esc(s.tr)}</div>` : ""}
    ${hasEn ? `<button class="row-sw" id="lsEnSw" aria-pressed="${LS_EN}"><span class="tx"><b>${L("Englisch zeigen", "Show English")}</b><span class="muted small">${L("Die Übersetzung unter jedem Absatz. Erst selbst versuchen!", "The translation under each paragraph. Try on your own first!")}</span></span><span class="sw ${LS_EN ? "on" : ""}"><i></i></span></button>` : ""}
    <button class="btn primary" id="lsGoQ">${L(`Zu den Fragen (${s.q.length})`, `On to the questions (${s.q.length})`)}</button>
    <div id="lsMp3"></div>
    ${s.src === "claude" ? `<button class="btn ghost" id="lsDel" style="margin-top:22px">${L("Diese Geschichte löschen", "Delete this story")}</button>` : ""}`;
  shell(L("Lesen", "Reading"), body, { back: L("Lesen", "Reading"), noLevel: true, right: lsClockHtml(), redraw: () => lsRead(id) });
  $("#back").onclick = () => { lsPopClose(); lsHub(); };
  lsClockTick();
  document.querySelectorAll(".lsp .lw").forEach(w => w.onclick = e => { e.stopPropagation(); lsPop(s, w); });
  const sw = $("#lsEnSw"); if (sw) sw.onclick = () => { LS_EN = !LS_EN; const y = window.scrollY; lsRead(id); window.scrollTo(0, y); };
  $("#lsGoQ").onclick = () => lsOpen(() => lsQuizStart(id));
  lsMp3($("#lsMp3"), s);
  const del = $("#lsDel");
  if (del) { let armed = false; del.onclick = () => { if (!armed) { armed = true; del.textContent = L("Nochmal tippen: wirklich löschen", "Tap again: really delete"); del.classList.add("bad"); return; } lsDelete(id); toast(L("Gelöscht", "Deleted")); lsHub(); }; }
}
function lsDelete(id) {
  const d = lsReady(); d.mine = d.mine.filter(s => s.id !== id); delete d.st[id]; save();
  if (typeof vnDel === "function") { try { vnDel(vnId("lesen-" + id, "read")).catch(() => { }); } catch (e) { } }
  if (LS.clock && LS.clock.id === id) LS.clock = null;
}

/* the little sheet when you tap a word */
function lsPopClose() { const p = document.getElementById("lsPop"); if (p) p.remove(); document.querySelectorAll(".lw.on").forEach(x => x.classList.remove("on")); }
document.addEventListener("click", e => { const p = document.getElementById("lsPop"); if (p && !p.contains(e.target) && !e.target.closest(".lw")) lsPopClose(); });
function lsPop(s, el) {
  lsPopClose();
  const form = el.dataset.w, r = lsLookup(s, form), st = lsSt(s.id), k = form.toLowerCase();
  if (!st.taps.includes(k)) { st.taps.push(k); if (st.taps.length > 80) st.taps = st.taps.slice(-80); save(); }
  document.querySelectorAll(".lw").forEach(x => { if (x.dataset.w.toLowerCase() === k) x.classList.add("tp"); });
  el.classList.add("on");
  const pi = +el.closest(".lsp").dataset.pi, pen = s.p[pi] && s.p[pi][1];
  const inList = r.id != null && inMyList(r.id), known = r.id != null && isKnown(r.id);
  const pop = document.createElement("div"); pop.className = "lspop"; pop.id = "lsPop"; pop.setAttribute("role", "dialog");
  pop.innerHTML = `<div class="w1"><div class="tx">${r.base && r.base.toLowerCase() !== k ? `<div class="fm">${esc(form)} →</div>` : ""}<div class="bs">${esc(r.base || form)}</div>
      <div class="en">${r.en ? esc(r.en) : `<span class="muted">${L("Nicht in der Wortliste.", "Not in the word list.")}</span>`}</div></div>
      <button class="spk" data-say="${esc(r.base ? String(r.base).replace(/\s*\(.*?\)/g, "") : form)}" aria-label="${L("Anhören", "Listen")}">${ICON.spk}</button><button class="x" id="lsPopX" aria-label="${L("Schließen", "Close")}">✕</button></div>
    <div class="row2" style="margin-top:10px">${r.id != null && !known ? `<button class="btn ${inList ? "ghost" : "petrol"}" id="lsPopAdd">${inList ? L("Auf meiner Liste ✓", "On my list ✓") : L("+ Meine Liste", "+ My list")}</button>` : ""}${pen ? `<button class="btn ghost" id="lsPopEn">${L("Absatz auf Englisch", "Paragraph in English")}</button>` : ""}</div>
    <div id="lsPopEnOut"></div>`;
  document.body.appendChild(pop);
  $("#lsPopX").onclick = () => lsPopClose();
  const add = $("#lsPopAdd");
  if (add) add.onclick = () => { if (inMyList(r.id)) { DB.myList = DB.myList.filter(x => x !== r.id); } else DB.myList.push(r.id); save(); const on = inMyList(r.id); add.textContent = on ? L("Auf meiner Liste ✓", "On my list ✓") : L("+ Meine Liste", "+ My list"); add.className = "btn " + (on ? "ghost" : "petrol"); toast(on ? L("Auf deiner Liste", "On your list") : L("Von deiner Liste genommen", "Removed from your list")); };
  const pe = $("#lsPopEn"); if (pe) pe.onclick = () => { $("#lsPopEnOut").innerHTML = `<div class="pe">${esc(pen)}</div>`; pe.remove(); };
}

/* ---------- MP3 of the story (offline voice, kept in Voice notes) ---------- */
function lsMp3(host, s) {
  if (!host || typeof textToMp3 !== "function" || typeof voiceLoad !== "function") return;
  const vid = typeof vnId === "function" ? vnId("lesen-" + s.id, "read") : null, text = lsText(s);
  const draw = have => {
    host.innerHTML = `<div class="sec-h">${L("Anhören", "Listen")}</div>
      ${have ? `<button class="btn ghost" id="lsPlay">▶ ${L("MP3 abspielen", "Play the MP3")}</button>` : `<button class="btn ghost" id="lsMake">${L("Als MP3 speichern", "Save as MP3")}</button>`}
      <p class="muted small" id="lsMp3Note" style="margin:6px 2px 0">${have ? L("Liegt auch in deinen Sprachnotizen.", "It's in your voice notes too.") : VOICE ? "" : L(`Beim ersten Mal lädt die App eine deutsche Stimme (${VOICE_MB} MB, einmalig).`, `The first time, the app downloads a German voice (${VOICE_MB} MB, once).`)}</p>`;
    const pl = host.querySelector("#lsPlay"); if (pl) pl.onclick = () => vnPlay([vid], 0);
    const mk = host.querySelector("#lsMake"); if (mk) mk.onclick = make;
  };
  const make = async () => {
    const note = host.querySelector("#lsMp3Note"), mk = host.querySelector("#lsMake"); mk.disabled = true;
    try {
      await voiceLoad((got, tot) => { if (note.isConnected) note.textContent = voiceProgText(got, tot); });
      const { blob, secs } = await textToMp3(text, (i, n) => { if (note.isConnected) note.textContent = i < n ? L(`Audio wird erstellt: Satz ${i + 1} von ${n}`, `Making the audio: sentence ${i + 1} of ${n}`) : L("MP3 wird gespeichert …", "Saving the MP3 …"); });
      if (vid && typeof vnPut === "function") {
        await vnPut({ id: vid, atomId: "lesen-" + s.id, which: "read", title: s.t, blob, secs, src: text, at: Date.now() });
        if (host.isConnected) { draw(true); toast(L("In deinen Sprachnotizen gespeichert", "Saved to your voice notes")); }
        vnPlay([vid], 0);
      } else {
        const url = URL.createObjectURL(blob); host.innerHTML += `<audio controls src="${url}" style="width:100%;margin-top:8px"></audio>`;
      }
    } catch (e) {
      if (note.isConnected) note.textContent = navigator.onLine === false && !VOICE ? L("Für den ersten Download brauchst du Internet.", "You need internet for the first download.") : L("Das hat nicht geklappt. Versuch es nochmal.", "That didn't work. Please try again.");
      if (mk.isConnected) mk.disabled = false;
    }
  };
  draw(false);
  if (vid && typeof vnGet === "function") vnGet(vid).then(r => { if (r && host.isConnected) draw(true); }).catch(() => { });
}

/* ---------- questions ---------- */
let LQ = null;
function lsQuizStart(id) {
  const s = lsById(id); if (!s) { lsHub(); return; }
  lsClockStart(id);
  if (LQ && LQ.id === id && !LQ.done) { lsQ(); return; }
  LQ = { id, i: 0, res: s.q.map(() => null), ord: s.q.map(q => q[0] === "mc" ? shuffle(q[3].map((x, j) => j)) : null), en: false };
  lsQ();
}
function lsKeyNorm(t) { return String(t || "").toLowerCase().replace(/ß/g, "ss").replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u"); }
function lsKeyCheck(answer, keys) {
  const ws = lsKeyNorm(answer).split(/[^a-z0-9]+/).filter(Boolean);
  const hit = keys.filter(k => String(k).split("/").some(alt => {
    const a = lsKeyNorm(alt).trim(); if (!a) return false;
    const stem = a.length > 6 ? a.slice(0, a.length - 2) : a.length > 4 ? a.slice(0, a.length - 1) : a;
    return ws.some(w => stem.length >= 5 ? w.includes(stem) : w.startsWith(stem));
  }));
  return { hit, ok: keys.length ? hit.length >= Math.ceil(keys.length * 0.6) : false };
}
function lsQ() {
  recStop();
  const s = lsById(LQ.id); if (!s) { lsHub(); return; }
  const i = LQ.i, q = s.q[i], r = LQ.res[i], N = s.q.length;
  const kind = q[0];
  const modeTxt = kind === "rf" ? L("Richtig oder falsch?", "True or false?") : kind === "mc" ? L("Wähle die Antwort", "Pick the answer") : L("Antworte auf Deutsch", "Answer in German");
  let inner = "";
  if (kind === "rf") {
    const cls = v => !r ? "" : (v === q[3] ? "ok" : (r.given === v ? "no" : "dim"));
    inner = `<div class="rfb"><button data-rf="1" class="${cls(true)}" ${r ? "disabled" : ""}>${L("Richtig", "True")}</button><button data-rf="0" class="${cls(false)}" ${r ? "disabled" : ""}>${L("Falsch", "False")}</button></div>`;
  } else if (kind === "mc") {
    inner = `<div class="opts">${LQ.ord[i].map(j => `<button class="opt ${r ? (j === q[4] ? "ok" : r.given === j ? "no" : "dim") : ""}" data-mc="${j}" ${r ? "disabled" : ""}>${esc(q[3][j])}</button>`).join("")}</div>`;
  } else {
    inner = r ? "" : `${inputBox("lsq", { rows: 3, value: "", ph: L("Sprich oder schreib deine Antwort …", "Speak or type your answer …") })}
      <div class="row2"><button class="btn ghost" id="lsSkip">${L("Weiß ich nicht", "Don't know")}</button><button class="btn primary" id="lsCheck">${L("Prüfen", "Check")}</button></div>`;
  }
  let fb = "";
  if (r) {
    if (kind === "say") {
      fb = `<div class="fb ${r.ok ? "good" : "bad"}"><b>${r.ok ? L("Richtig!", "Right!") : r.given ? L("Noch nicht ganz.", "Not quite.") : L("Die Antwort:", "The answer:")}</b>
        ${r.given ? `<div class="small muted" style="margin-top:6px">${L("Deine Antwort", "Your answer")}: ${esc(r.given)}</div><div class="small muted" style="margin-top:8px">${L("Musterantwort", "Model answer")}:</div><div class="diff" style="margin-top:2px">${diffHtml(r.given, q[3])}</div>` : `<div style="margin-top:6px;font-weight:700">${esc(q[3])}</div>`}
        ${q[5] ? `<div class="small muted" style="margin-top:6px">${esc(q[5])}</div>` : ""}
        ${r.given && q[4] && q[4].length ? `<div class="small" style="margin-top:6px">${L("Schlüsselwörter", "Key words")}: ${q[4].map(k => `<b style="color:${r.hit.includes(k) ? "var(--good)" : "var(--bad)"}">${esc(k.split("/")[0])}</b>`).join(", ")}</div>` : ""}
        ${r.given ? `<div class="row2" style="margin-top:10px"><button class="btn ghost" id="lsFlip">${r.ok ? L("Doch falsch", "Actually wrong") : L("Doch richtig", "Actually right")}</button></div>` : ""}</div>`;
    } else {
      const right = kind === "rf" ? (q[3] ? L("Richtig", "True") : L("Falsch", "False")) : q[3][q[4]];
      fb = `<div class="fb ${r.ok ? "good" : "bad"}"><b>${r.ok ? L("Richtig!", "Right!") : L("Leider nicht.", "Not this time.")}</b> ${r.ok ? "" : L("Die Antwort ist: ", "The answer is: ") + `<b>${esc(right)}</b>`}<div class="small muted" style="margin-top:4px">${esc(q[2])}</div></div>`;
    }
  }
  const body = `<div class="prog"><i style="width:${(i + (r ? 1 : 0)) / N * 100}%"></i></div>
    <div class="lsq"><div class="mode"><span>${L(`Frage ${i + 1} von ${N}`, `Question ${i + 1} of ${N}`)} · ${modeTxt}</span>${q[2] ? `<button class="enb" id="lsEnQ" aria-pressed="${LQ.en}">EN</button>` : ""}</div>
      <div class="qq">${esc(q[1])}</div>${LQ.en && q[2] ? `<div class="qe">${esc(q[2])}</div>` : ""}
      ${inner}${fb}</div>
    ${r ? `<button class="btn primary" id="lsNextQ">${i + 1 < N ? L("Weiter", "Next") : L("Ergebnis", "See result")}</button>` : ""}
    <details class="fold lsfold"><summary>${L("Text ansehen", "Look at the text")}</summary><div class="in">${s.p.map(x => `<p>${esc(x[0])}</p>`).join("")}</div></details>
    <div class="row2" style="margin-top:12px">${i > 0 ? `<button class="btn ghost" id="lsPrevQ">‹ ${L("Zurück", "Back")}</button>` : ""}</div>`;
  shell(s.t, body, { back: L("Text", "Text"), noLevel: true, right: lsClockHtml(), redraw: lsQ });
  $("#back").onclick = () => lsOpen(() => lsRead(s.id));
  lsClockTick();
  const en = $("#lsEnQ"); if (en) en.onclick = () => { LQ.en = !LQ.en; lsQ(); };
  const set = v => { LQ.res[i] = v; lsQ(); };
  document.querySelectorAll("[data-rf]").forEach(b => b.onclick = () => { const v = b.dataset.rf === "1"; set({ ok: v === q[3], given: v }); });
  document.querySelectorAll("[data-mc]").forEach(b => b.onclick = () => { const v = +b.dataset.mc; set({ ok: v === q[4], given: v }); });
  if (kind === "say" && !r) {
    bindInput("lsq", { draft: false });
    $("#lsCheck").onclick = () => { const v = ($("#ib-lsq").value || "").trim(); if (!v) { toast(L("Sag oder schreib zuerst etwas.", "Say or type something first.")); return; } recStop(); const c = lsKeyCheck(v, q[4] || []); set({ ok: c.ok, given: v, hit: c.hit }); };
    $("#lsSkip").onclick = () => { recStop(); set({ ok: false, given: "", hit: [] }); };
  }
  const fl = $("#lsFlip"); if (fl) fl.onclick = () => { r.ok = !r.ok; r.flip = true; lsQ(); };
  const nx = $("#lsNextQ"); if (nx) nx.onclick = () => { if (i + 1 < N) { LQ.i++; lsQ(); window.scrollTo(0, 0); } else lsFinish(); };
  const pv = $("#lsPrevQ"); if (pv) pv.onclick = () => { LQ.i--; lsQ(); };
}

/* ---------- result ---------- */
function lsFinish() {
  const s = lsById(LQ.id); if (!s) { lsHub(); return; }
  const n = s.q.length, ok = LQ.res.filter(r => r && r.ok).length, secs = lsSecs();
  const st = lsSt(s.id), pct = n ? ok / n : 0;
  st.hist.push({ d: today(), ok, n, secs });
  if (st.hist.length > 20) st.hist = st.hist.slice(-20);
  st.due = pct < LS_PASS ? addDays(today(), LS_BACK_DAYS) : null;
  logDay("lr", 1); logDay("lq", n); logDay("lo", ok); logDay("lm", Math.max(1, Math.round(secs / 60)));
  if (typeof touchStreak === "function") touchStreak();
  save();
  lsClockStop();
  LQ.done = { ok, n, pct, secs };
  lsResult();
}
function lsResult() {
  const s = lsById(LQ.id), D = LQ.done; if (!s || !D) { lsHub(); return; }
  const st = lsSt(s.id), mins = Math.floor(D.secs / 60), sec = D.secs % 60;
  const taps = st.taps.map(f => lsLookup(s, f)).filter((r, i, a) => a.findIndex(x => (x.id != null && x.id === r.id) || x.form.toLowerCase() === r.form.toLowerCase()) === i);
  const addable = taps.filter(r => r.id != null && !isKnown(r.id) && !inMyList(r.id) && !(DB.set && DB.set.ids.includes(r.id)));
  const rev = s.q.map((q, i) => {
    const r = LQ.res[i] || { ok: false };
    const right = q[0] === "rf" ? (q[3] ? L("Richtig", "True") : L("Falsch", "False")) : q[0] === "mc" ? q[3][q[4]] : q[3];
    return `<div class="lsrev"><span class="${r.ok ? "y" : "n"}">${r.ok ? "✓" : "✗"}</span> <b style="display:inline">${esc(q[1])}</b>
      ${r.ok ? "" : `<div>${L("Antwort", "Answer")}: <b style="display:inline">${esc(right)}</b></div><div class="m">${esc(q[2])}${q[0] === "say" && q[5] ? " · " + esc(q[5]) : ""}</div>`}</div>`;
  }).join("");
  const wrow = r => {
    const can = r.id != null && !isKnown(r.id), on = r.id != null && inMyList(r.id), inSet = r.id != null && DB.set && DB.set.ids.includes(r.id);
    return `<div class="lsw"><span class="tx"><b>${esc(r.base || r.form)}</b><span>${esc(r.en || L("nicht in der Wortliste", "not in the word list"))}</span></span>
      ${inSet ? `<span class="badge">${L("im Set", "in set")}</span>` : can ? `<button class="add ${on ? "on" : ""}" data-lsadd="${r.id}">${on ? L("Liste ✓", "List ✓") : L("+ Liste", "+ List")}</button>` : r.id != null ? `<span class="badge ok">${L("kann ich", "known")}</span>` : ""}</div>`;
  };
  const body = `<div class="result"><div class="pct">${Math.round(D.pct * 100)} %</div><div class="lbl">${L(`${D.ok} von ${D.n} richtig`, `${D.ok} of ${D.n} right`)}</div>
      <div class="muted small" style="margin-top:4px">${L(`Zeit: ${mins}:${String(sec).padStart(2, "0")} Min.`, `Time: ${mins}:${String(sec).padStart(2, "0")} min`)}</div></div>
    <div class="note">${st.due ? L(`Diese Geschichte kommt am ${fmtDay(st.due)} wieder. Dann liest du sie nochmal und beantwortest die Fragen neu.`, `This story comes back ${fmtDay(st.due)}. You'll read it again and answer the questions afresh.`) : L("Gut gemacht! Diese Geschichte ist erledigt. Du kannst sie trotzdem jederzeit nochmal lesen.", "Well done! This story is done. You can still reread it any time.")}</div>
    <div class="sec-h">${L("Fragen", "Questions")}</div><div class="list">${rev}</div>
    <div class="sec-h">${L("Wörter, die du angetippt hast", "Words you tapped")} (${taps.length})</div>
    ${taps.length ? `<div class="list" id="lsWl">${taps.map(wrow).join("")}</div>
      ${addable.length ? `<button class="btn petrol" id="lsAddAll">${L(`Alle auf meine Liste (${addable.length})`, `Add all to my list (${addable.length})`)}</button>` : ""}
      <p class="muted small" style="margin-top:8px">${DB.set ? L("Wenn dein aktuelles Set fertig ist, wähle „Meine Liste“. Dann werden diese Wörter deine nächsten 10.", "When your current set is finished, choose “My list”. Then these words become your next 10.") : L("Wähle „Meine Liste“ für dein nächstes Set, dann werden diese Wörter deine nächsten 10.", "Choose “My list” for your next set and these words become your next 10.")}</p>
      ${!DB.set && (DB.myList || []).length ? `<button class="btn ghost" id="lsSet">${L("Nächste 10 Wörter wählen", "Pick your next 10 words")}</button>` : ""}`
    : `<p class="muted small">${L("Keine. Beim Lesen tippst du auf Wörter, die du nicht kennst, dann erscheinen sie hier.", "None. While reading, tap words you don't know and they'll show up here.")}</p>`}
    ${(() => { const n2 = lsNext(); return n2 ? `<button class="btn primary" id="lsMore">${L("Nächste Geschichte", "Next story")}: ${esc(n2.t)}</button>` : `<button class="btn primary" id="lsMoreNew">${L("Neue Geschichten holen", "Get new stories")}</button>`; })()}
    <button class="btn ghost" id="lsHubB">${L("Zur Übersicht", "Back to all stories")}</button>`;
  shell(L("Ergebnis", "Result"), body, { back: L("Lesen", "Reading"), noLevel: true, redraw: lsResult });
  $("#back").onclick = () => lsHub();
  document.querySelectorAll("[data-lsadd]").forEach(b => b.onclick = () => { const id = +b.dataset.lsadd; if (inMyList(id)) DB.myList = DB.myList.filter(x => x !== id); else DB.myList.push(id); save(); const y = window.scrollY; lsResult(); window.scrollTo(0, y); });
  const aa = $("#lsAddAll"); if (aa) aa.onclick = () => { addable.forEach(r => { if (!inMyList(r.id)) DB.myList.push(r.id); }); save(); toast(L(`${addable.length} Wörter auf deiner Liste`, `${addable.length} words on your list`)); const y = window.scrollY; lsResult(); window.scrollTo(0, y); };
  const sb = $("#lsSet"); if (sb) sb.onclick = () => { route = "home"; renderTabs(); startNew(); };
  const mo = $("#lsMore"); if (mo) mo.onclick = () => lsOpen(() => lsRead(lsNext().id));
  const mn = $("#lsMoreNew"); if (mn) mn.onclick = () => lsOpen(() => lsNew());
  $("#lsHubB").onclick = () => lsOpen(() => lsHub());
}

/* ---------- getting new stories from Claude ---------- */
const LS_TOPICS = [
  ["farm", "Ein Tag auf meiner Aquaponik-Farm auf Barbados", "A day on my aquaponics farm"],
  ["farm", "Ein Problem auf der Farm und wie ich es löse", "A problem on the farm and how I solve it"],
  ["farm", "Gemüse und Fisch auf dem Markt verkaufen", "Selling vegetables and fish at the market"],
  ["umzug", "Die ersten Wochen in Deutschland", "The first weeks in Germany"],
  ["umzug", "Behörden und Papiere in Deutschland", "Offices and paperwork in Germany"],
  ["umzug", "Eine Wohnung in Deutschland finden und einrichten", "Finding and furnishing a flat in Germany"],
  ["essen", "Einkaufen und Kochen in Deutschland", "Shopping and cooking in Germany"],
  ["umzug", "Freizeit und neue Freunde in einer deutschen Stadt", "Free time and new friends in a German town"],
  ["alltag", "Beim Arzt oder in der Apotheke", "At the doctor's or the pharmacy"],
  ["alltag", "Mit der Bahn unterwegs", "Travelling by train"],
  ["alltag", "Ein Telefonat mit einer Firma oder einem Amt", "A phone call with a company or an office"],
  ["alltag", "Ein Wochenende mit meiner Frau", "A weekend with my wife"],
  ["essen", "Brot backen und gesund kochen", "Baking bread and cooking healthily"],
  ["deutsch", "Deutsch lernen als Erwachsener", "Learning German as an adult"],
  ["shk", "Ein Tag als Praktikant in einem SHK-Betrieb", "A day as an intern at a heating & plumbing firm"],
  ["shk", "Ein Kundentermin: eine Heizung oder ein Bad reparieren", "A customer visit: repairing heating or a bathroom"],
  ["shk", "Wärmepumpe, Klimaanlage oder Lüftung einfach erklärt", "Heat pumps, air conditioning or ventilation explained"],
  ["shk", "Sicherheit und Teamarbeit auf der Baustelle", "Safety and teamwork on site"]
];
let LS_AUTO = null; // the topics shown on the New stories page, reused for the copied request
function lsAutoTopics(force) {
  if (LS_AUTO && !force) return LS_AUTO;
  const used = new Set(lsReady().mine.slice(-6).map(s => s.topic));
  let pool = shuffle(LS_TOPICS.filter(t => !used.has(t[1])));
  if (pool.length < 3) pool = shuffle(LS_TOPICS.slice());
  const out = [];
  if (DB.shk) { const t = pool.find(x => x[0] === "shk"); if (t) out.push(t); }
  const atoms = (DB.atoms || []).filter(a => a.t).slice(-6);
  if (atoms.length && Math.random() < 0.6) { const a = atoms[Math.floor(Math.random() * atoms.length)]; out.push(["atom", `Eine Geschichte zum Thema meines Textes „${a.t}“`, `A story on the topic of my text “${a.t}”`]); }
  for (const t of pool) { if (out.length >= 3) break; if (!out.includes(t) && !out.some(x => x[0] === t[0] && t[0] !== "umzug")) out.push(t); }
  for (const t of pool) { if (out.length >= 3) break; if (!out.includes(t)) out.push(t); }
  LS_AUTO = out.slice(0, 3);
  return LS_AUTO;
}
function lsLvlOk(id, lvl) { const w = BY[id]; return !!w && LS_LEVELS.indexOf(w.lvl) <= LS_LEVELS.indexOf(lvl); }
function lsReqWords(lvl) {
  const setW = DB.set ? DB.set.ids.filter(id => lsLvlOk(id, lvl)).slice(0, 10) : [];
  const miss = Object.keys(DB.miss || {}).map(Number).filter(id => lsLvlOk(id, lvl) && !setW.includes(id)).sort((a, b) => (DB.miss[b] || 0) - (DB.miss[a] || 0)).slice(0, 8);
  return { setW, miss };
}
function lsWeakPat() {
  if (typeof patsSorted !== "function") return null;
  try { const p = patsSorted().find(x => x.n && x.score < 0.85) || patsSorted()[0]; return p ? p.name : null; } catch (e) { return null; }
}
const LS_RULES = {
  A1: ["etwa 120 Wörter. Nur Präsens (und „möchte“), kurze Hauptsätze, Wortschatz A1 (Goethe Start Deutsch 1).", "4× RF und 2× MC, keine SAG-Fragen"],
  A2: ["etwa 180 Wörter. Präsens und Perfekt, auch Nebensätze mit weil, dass und wenn. Wortschatz bis A2.", "3× RF, 2× MC und 1× SAG"],
  B1: ["etwa 250 Wörter. Haupt- und Nebensätze, Konnektoren wie obwohl, trotzdem, deshalb, während und damit, auch Relativsätze und Passiv. Wortschatz bis B1.", "2× RF, 2× MC und 2× SAG"]
};
function lsPrompt(lvl, topic) {
  const { setW, miss } = lsReqWords(lvl), pat = lsWeakPat(), auto = lsAutoTopics();
  const P = [];
  P.push(`Bitte schreib mir 3 kurze Lesetexte zum Leseverstehen. Ich lerne Deutsch, Niveau ${lvl}.`);
  P.push(`Jeder Text: ${LS_RULES[lvl][0]}`);
  if (topic) P.push(`Thema für alle 3 Texte: ${topic} (jeder Text aus einem anderen Blickwinkel oder in einer anderen Situation).`);
  else P.push("Themen:", ...auto.map((t, i) => `${i + 1}. ${t[1]}`));
  P.push("Über mich, damit die Geschichten zu meinem Leben passen: Ich heiße Damian, lebe auf Barbados und habe dort eine Aquaponik-Farm. Ich ziehe nach Deutschland zu meiner Frau und will dort Anlagenmechaniker SHK werden. Die Texte dürfen über mich erzählen (ich, er) oder über andere Personen in ähnlichen Situationen.");
  if (typeof shkLine === "function" && shkLine()) P.push(shkLine());
  if (setW.length) P.push("Diese Wörter lerne ich gerade. Benutze jedes mindestens einmal, natürlich im Text: " + setW.map(id => full(BY[id])).join(", "));
  if (miss.length) P.push("Diese Wörter mache ich oft falsch, bitte auch einbauen: " + miss.map(id => full(BY[id])).join(", "));
  if (typeof planRungLine === "function" && planRungLine()) P.push(planRungLine());
  if (pat) P.push(`Mein schwächstes Fehlermuster: „${pat}“. Bau in jeden Text ein paar Sätze ein, die diese Struktur richtig zeigen.`);
  P.push("Die Texte sollen interessant sein und konkrete Details haben (Zahlen, Zeiten, Orte, Namen), damit man Fragen dazu stellen kann. Wie in der Goethe-Prüfung: Die Fragen folgen der Reihenfolge im Text, bei RF ist etwa die Hälfte falsch, falsche MC-Antworten sind plausibel.");
  P.push(`Fragen pro Text: ${LS_RULES[lvl][1]}.`);
  P.push("", "Antworte NUR in diesem Format, ohne weitere Erklärungen, für jeden der 3 Texte:", "");
  P.push("=== GESCHICHTE 1 ===", `NIVEAU: ${lvl}`, "TITEL: (deutscher Titel)", "TITEL-EN: (English title)", "TEXT:", "(der Text, Absätze mit einer Leerzeile dazwischen)",
    "ENGLISCH:", "(die englische Übersetzung, dieselben Absätze in derselben Reihenfolge)",
    "WÖRTER:", "- (Wort genau wie im Text) | (Grundform, Nomen mit Artikel) | (englische Bedeutung)",
    "(15–30 Zeilen: alle Wörter, die für mich schwer sein könnten, auch Perfekt-Formen und trennbare Verben)",
    "FRAGEN:", "1. RF | (Aussage auf Deutsch) | (English) | R oder F",
    "2. MC | (Frage) | (English) | (Antwort A) | (Antwort B) | (Antwort C) | (richtiger Buchstabe)");
  if (lvl !== "A1") P.push("3. SAG | (Frage, die man in einem Satz beantwortet) | (English) | (Musterantwort, ein Satz) | (2–3 Schlüsselwörter aus der Musterantwort, mit Komma; Alternativen mit /) | (English of the model answer)");
  P.push("", "=== GESCHICHTE 2 ===", "(gleiches Format)", "", "=== GESCHICHTE 3 ===", "(gleiches Format)");
  return P.join("\n");
}

/* ---------- reading Claude's reply ---------- */
const LS_LABEL = /^[ \t#>*\-]*(NIVEAU|LEVEL|TITEL[- ]EN|ENGLISCHER TITEL|ENGLISH TITLE|TITEL|TITLE|TEXT|ENGLISCH|ENGLISH|ÜBERSETZUNG|WÖRTER|WOERTER|WORTLISTE|GLOSSAR|FRAGEN|QUESTIONS)\s*(?::\s*(.*)|\s*)$/i;
function lsParse(raw) {
  const s = String(raw || "").replace(/\r/g, "").replace(/\*\*|__/g, "").split("\n").filter(l => !/^\s*```/.test(l)).join("\n");
  const marker = /^[ \t#>=*\-]*(?:GESCHICHTE|TEXT|STORY)\s*(?:NR\.?\s*)?\d+[ \t=*#:\-]*$/gim;
  let chunks = s.split(marker);
  chunks = chunks.length > 1 ? chunks.slice(1) : [s];
  const out = []; let bad = 0;
  chunks.forEach(c => { const st = lsParseOne(c); if (st) out.push(st); else if (c.trim().length > 40) bad++; });
  return { stories: out, bad };
}
function lsKey(lbl) {
  const u = lbl.toUpperCase().replace(/\s+/g, " ");
  if (/^(TITEL[- ]EN|ENGLISCHER TITEL|ENGLISH TITLE)$/.test(u)) return "te";
  if (/^(TITEL|TITLE)$/.test(u)) return "t";
  if (/^(NIVEAU|LEVEL)$/.test(u)) return "lvl";
  if (u === "TEXT") return "text";
  if (/^(ENGLISCH|ENGLISH|ÜBERSETZUNG)$/.test(u)) return "en";
  if (/^(WÖRTER|WOERTER|WORTLISTE|GLOSSAR)$/.test(u)) return "gl";
  return "q";
}
const lsParas = lines => lines.join("\n").split(/\n\s*\n/).map(x => x.replace(/\s*\n\s*/g, " ").trim()).filter(x => x && !/^\(.*\)$/.test(x));
const lsStripBullet = l => l.replace(/^\s*(?:[-–•*]|\d+[.)])\s*/, "").trim();
function lsParseOne(chunk) {
  const sec = {}; let cur = null;
  chunk.split("\n").forEach(line => {
    const m = line.match(LS_LABEL);
    if (m) { cur = lsKey(m[1]); sec[cur] = sec[cur] || []; if (m[2] && m[2].trim()) sec[cur].push(m[2].trim()); return; }
    if (cur) sec[cur].push(line);
  });
  const de = lsParas(sec.text || []); if (!de.length) return null;
  const en = lsParas(sec.en || []);
  const p = de.map((x, i) => [x, en.length === de.length ? en[i] : ""]);
  const gl = {};
  (sec.gl || []).map(lsStripBullet).filter(Boolean).forEach(l => {
    const parts = l.split(/\s*\|\s*/).map(x => x.trim()); if (parts.length < 2) return;
    const form = parts[0].replace(/^[„“"]|[“”"]$/g, ""), base = parts.length >= 3 ? parts[1] : parts[0], tr = parts.length >= 3 ? parts.slice(2).join(" | ") : parts[1];
    if (!form || !tr) return;
    const k = form.toLowerCase(); gl[k] = [base, tr];
    const first = k.split(/[\s…]+/)[0]; if (first && first !== k && !gl[first] && first.length > 2) gl[first] = [base, tr];
  });
  const q = [];
  (sec.q || []).map(lsStripBullet).filter(l => l.includes("|")).forEach(l => {
    const parts = l.split(/\s*\|\s*/).map(x => x.trim());
    const type = parts[0].toUpperCase().replace(/[^A-ZÄÖÜ]/g, "");
    if (/^(RF|RICHTIGFALSCH|RICHTIG|TF)$/.test(type) && parts.length >= 3) {
      const ans = parts[parts.length - 1], en2 = parts.length >= 4 ? parts[2] : "";
      q.push(["rf", parts[1], en2, /^(r|richtig|true|wahr|ja|t)\b/i.test(ans)]);
    } else if (/^(MC|AUSWAHL|MULTIPLECHOICE)$/.test(type) && parts.length >= 6) {
      const ans = parts[parts.length - 1], opts = parts.slice(3, -1).map(o => o.replace(/^[A-Da-d1-4][).:]\s*/, "").trim()).filter(Boolean);
      if (opts.length < 2) return;
      let k = -1; const a = ans.replace(/^(richtig|antwort|answer)\s*:?\s*/i, "").trim();
      if (/^[A-Da-d][).]?$/.test(a)) k = a.toUpperCase().charCodeAt(0) - 65;
      else if (/^[1-4]$/.test(a)) k = +a - 1;
      else k = opts.findIndex(o => o.toLowerCase() === a.replace(/^[A-Da-d][).:]\s*/, "").toLowerCase());
      if (k < 0 || k >= opts.length) return;
      q.push(["mc", parts[1], parts[2], opts, k]);
    } else if (/^(SAG|SAGEN|ANTWORT|OFFEN|KURZ|SPRECHEN)$/.test(type) && parts.length >= 4) {
      const model = parts[3] || ""; if (!model) return;
      let keys = (parts[4] || "").split(/\s*[,;]\s*/).map(x => x.trim()).filter(Boolean);
      if (!keys.length) keys = (model.match(/[A-Za-zÄÖÜäöüß]{6,}/g) || []).sort((a, b) => b.length - a.length).slice(0, 2);
      q.push(["say", parts[1], parts[2], model, keys, parts[5] || ""]);
    }
  });
  if (q.length < 2) return null;
  const lvlM = String((sec.lvl || []).join(" ")).match(/A1|A2|B1/i);
  const t = ((sec.t || []).map(x => x.trim()).find(Boolean) || de[0].split(/\s+/).slice(0, 4).join(" ")).replace(/^[„“"(]|[“”")]$/g, "");
  const te = ((sec.te || []).map(x => x.trim()).find(Boolean) || "").replace(/^[„“"(]|[“”")]$/g, "");
  return { lvl: lvlM ? lvlM[0].toUpperCase() : null, t, te, p, tr: en.length && en.length !== de.length ? en.join("\n\n") : "", gl, q };
}
function lsImport(raw, lvl, topics) {
  const r = lsParse(raw), d = lsReady();
  let added = 0, dup = 0; const ids = [];
  r.stories.forEach((st, i) => {
    const sig = st.p[0][0].slice(0, 80);
    if (d.mine.some(x => x.p[0][0].slice(0, 80) === sig)) { dup++; return; }
    const id = "c" + Date.now().toString(36) + i;
    d.mine.push(Object.assign(st, { id, lvl: st.lvl || lvl, src: "claude", made: today(), topic: topics[i] || topics[0] || "" }));
    ids.push(id); added++;
  });
  save();
  return { added, dup, bad: r.bad, ids };
}
function lsPasteBlock(host, getLvl, getTopics, after) {
  host.innerHTML = `<textarea class="ta2" id="lsPasteTa" style="min-height:140px" placeholder="${L("Claudes ganze Antwort hier einfügen", "Paste Claude's whole reply here")}"></textarea>
    <button class="btn primary" id="lsPasteGo">${L("Geschichten übernehmen", "Add the stories")}</button><div id="lsPasteOut"></div>`;
  host.querySelector("#lsPasteGo").onclick = () => {
    const v = host.querySelector("#lsPasteTa").value;
    if (!v.trim()) { toast(L("Füge zuerst Claudes Antwort ein.", "Paste Claude's reply first.")); return; }
    const res = lsImport(v, getLvl(), getTopics());
    if (!res.added) { toast(res.dup ? L("Diese Geschichten hast du schon.", "You already have these stories.") : L("Ich finde keine Geschichte. Bitte die ganze Antwort mit TEXT: und FRAGEN: einfügen.", "I can't find a story. Please paste the whole reply with TEXT: and FRAGEN:.")); return; }
    toast(L(`${res.added} ${res.added === 1 ? "Geschichte" : "Geschichten"} gespeichert`, `${res.added} ${res.added === 1 ? "story" : "stories"} saved`) + (res.bad ? L(` · ${res.bad} unvollständig`, ` · ${res.bad} incomplete`) : ""));
    LS_AUTO = null; lsReady().topic = ""; save();
    after(res);
  };
}
function lsNew() {
  recStop();
  const d = lsReady(), lvl = d.lvl, { setW, miss } = lsReqWords(lvl), pat = lsWeakPat(), auto = lsAutoTopics();
  const chip = id => `<span>${esc(full(BY[id]))}</span>`;
  const body = `<p class="muted" style="margin-top:4px">${L("Die App schreibt eine Anfrage für Claude: 3 Geschichten auf einmal, passend zu dem, was du gerade lernst. Wie bei den Atomen: kopieren, bei Claude einfügen, Antwort hier einfügen.", "The app writes a request for Claude: 3 stories at once, fitted to what you're learning now. Like atoms: copy it, paste it to Claude, paste the reply back here.")}</p>
    <div class="ctl"><div class="ctl-t"><b>${L("Stufe", "Level")}</b><span class="muted small">${L("A1 kurz und einfach · A2 mit Perfekt und weil/dass · B1 länger, mit gesprochenen Antworten", "A1 short and simple · A2 with Perfekt and weil/dass · B1 longer, with spoken answers")}</span></div>
      <div class="seg" role="group">${LS_LEVELS.map(l => `<button data-lsl="${l}" aria-pressed="${lvl === l}">${l}</button>`).join("")}</div></div>
    <label class="lab2" for="lsTopic">${L("Thema (optional)", "Topic (optional)")}</label>
    <input class="tin" id="lsTopic" value="${esc(d.topic)}" placeholder="${L("z. B. mein erster Tag im Praktikum", "e.g. my first day on the internship")}">
    <p class="muted small" style="margin:6px 2px 0" id="lsTopicNote"></p>
    <div class="hl" style="margin-top:12px"><span class="lab">${L("Das steckt in der Anfrage", "What goes into the request")}</span>
      ${setW.length ? `<div class="small" style="margin-top:4px"><b>${L("Deine aktuellen Wörter", "Your current words")}</b></div><div class="lsinc">${setW.map(chip).join("")}</div>` : ""}
      ${miss.length ? `<div class="small" style="margin-top:8px"><b>${L("Wörter, die du oft falsch machst", "Words you often get wrong")}</b></div><div class="lsinc">${miss.map(chip).join("")}</div>` : ""}
      ${pat ? `<div class="small" style="margin-top:8px"><b>${L("Schwächstes Fehlermuster", "Weakest mistake pattern")}:</b> ${esc(pat)}</div>` : ""}
      ${DB.shk ? `<div class="small" style="margin-top:8px"><b>${L("Handwerker-Modus", "Handyman mode")}:</b> ${L("an", "on")}</div>` : ""}
      ${!setW.length && !miss.length && !pat ? `<div class="small muted">${L(`Noch keine Wörter oder Fehlermuster auf Stufe ${lvl}. Die Geschichten passen trotzdem zu deinem Leben.`, `No words or mistake patterns at level ${lvl} yet. The stories still fit your life.`)}</div>` : ""}</div>
    <div class="cb" style="margin-top:14px"><div class="step"><span class="n">1</span><div class="b"><b>${L("An Claude senden", "Send to Claude")}</b><div class="muted small">${L("Kopiere die Anfrage und füge sie in einen Chat mit Claude ein.", "Copy the request and paste it into a chat with Claude.")}</div>
      <button class="btn petrol" id="lsCopy" style="margin-top:10px">${L("Anfrage kopieren", "Copy request")}</button></div></div>
    <div class="step"><span class="n">2</span><div class="b"><b>${L("Antwort einfügen", "Paste the reply")}</b><div class="muted small">${L("Kopiere Claudes ganze Antwort und füge sie hier ein. Du kannst das auch später machen: Lesen → Antwort einfügen.", "Copy Claude's whole reply and paste it here. You can also do this later: Reading → Paste a reply.")}</div>
      <div id="lsPasteHost"></div></div></div></div>`;
  shell(L("Neue Geschichten", "New stories"), body, { back: L("Lesen", "Reading"), noLevel: true, redraw: lsNew });
  $("#back").onclick = () => lsHub();
  const ti = $("#lsTopic");
  const note = () => {
    const n = $("#lsTopicNote"); if (!n) return;
    n.innerHTML = ti.value.trim() ? L("Alle 3 Geschichten folgen deinem Thema.", "All 3 stories follow your topic.")
      : L("Leer: Die App wählt: ", "Empty: the app picks: ") + auto.map(t => `<b>${esc(EN() ? t[2] : t[1])}</b>`).join(" · ") + ` <button class="linkbtn" id="lsReTopic" style="display:inline;margin:0 0 0 4px;padding:0">${L("andere", "others")}</button>`;
    const re = $("#lsReTopic"); if (re) re.onclick = () => { lsAutoTopics(true); lsNew(); };
  };
  ti.oninput = () => { d.topic = ti.value; clearTimeout(lsNew.t); lsNew.t = setTimeout(save, 400); note(); };
  note();
  document.querySelectorAll("[data-lsl]").forEach(b => b.onclick = () => { d.lvl = b.dataset.lsl; d.filt = d.lvl; save(); lsNew(); });
  $("#lsCopy").onclick = () => copyText(lsPrompt(d.lvl, ti.value.trim()), ok => toast(ok ? L("Kopiert. Jetzt bei Claude einfügen.", "Copied. Now paste it to Claude.") : L("Kopieren ging nicht", "Couldn't copy")));
  lsPasteBlock($("#lsPasteHost"), () => d.lvl, () => { const t = ti.value.trim(); return t ? [t, t, t] : auto.map(x => x[1]); }, res => { d.filt = "all"; save(); lsAfterImport(res); });
}
function lsPastePage() {
  recStop();
  const d = lsReady();
  const body = `<p class="muted" style="margin-top:4px">${L("Hast du bei Claude neue Geschichten geholt? Füge die ganze Antwort hier ein.", "Got new stories from Claude? Paste the whole reply here.")}</p>
    <div class="ctl"><div class="ctl-t"><b>${L("Stufe, falls die Antwort keine nennt", "Level, if the reply doesn't say")}</b></div>
      <div class="seg" role="group">${LS_LEVELS.map(l => `<button data-lsl="${l}" aria-pressed="${d.lvl === l}">${l}</button>`).join("")}</div></div>
    <div id="lsPasteHost"></div>`;
  shell(L("Antwort einfügen", "Paste a reply"), body, { back: L("Lesen", "Reading"), noLevel: true });
  $("#back").onclick = () => lsHub();
  document.querySelectorAll("[data-lsl]").forEach(b => b.onclick = () => { d.lvl = b.dataset.lsl; save(); document.querySelectorAll("[data-lsl]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  lsPasteBlock($("#lsPasteHost"), () => d.lvl, () => [], res => lsAfterImport(res));
}
function lsAfterImport(res) { lsOpen(() => lsHub()); }
