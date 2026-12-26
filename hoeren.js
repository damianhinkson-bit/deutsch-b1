/* Hören: listening every day.
   1. A story by ear: the same stories as Lesen, but the text stays hidden. Listen → questions (you can listen again) → then the text,
      sentence by sentence, to hear what you missed. Under 70 % it comes back after 3 days.
   2. Real Germans: links to free podcasts and videos, easiest first. The app can't hear what plays elsewhere, so it asks how long you listened.
   Data: DB.hoer = { st: { storyId: { hist: [{ d, ok, n }], due } }, lvl, filt, rate, voice, out: { k, d } or null }
   DB.log[day]: hr stories heard, hq questions, ho right; time counts in tm.listen (plan.js).
   Uses the stories and word pop-up from lesen.js, the voice from appvoice.js. Loaded before plan.js. */
(function addHoerenStyles() {
  const st = document.createElement("style");
  st.textContent = `
  .hop{text-align:center} .hop .bigspk{width:112px;height:112px;margin-top:20px} .hop .bigspk.on{background:var(--amber);color:var(--amber-ink)} .hop .bigspk svg{fill:none} .hop .bigspk.on svg{stroke:var(--amber-ink)}
  .hodots{display:flex;gap:4px;margin:16px 0 6px} .hodots i{flex:1;height:6px;border-radius:99px;background:var(--surface-2)} .hodots i.on{background:var(--petrol-soft)} .hodots i.now{background:var(--amber)}
  .hosm{display:flex;gap:8px;justify-content:center;margin-top:10px} .hosm button{flex:1;padding:11px 6px;border-radius:12px;border:1.5px solid var(--line);font-weight:800;font-size:14px}
  .hos{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-bottom:1px solid var(--line);font-size:17.5px;line-height:1.6} .hos:last-child{border-bottom:none} .hos.now{background:var(--amber-tint)} .hos .tx{flex:1;min-width:0}
  .hopar .lsen{padding:8px 12px 12px;margin:0;border-top:none}`;
  document.head.appendChild(st);
})();

/* free, by native speakers; easiest first. Checked December 2026 */
const HO_REAL = [
  ["ng", "Nicos Weg", "B1", ["Eine Geschichte in kurzen Videos, mit Übungen", "A story in short videos, with exercises"], "https://learngerman.dw.com/de/nicos-weg/c-36519718"],
  ["sg", "Slow German", "A2–B1", ["Langsam und klar, 8–14 Min., Text dabei", "Slow and clear, 8–14 min, with the text"], "https://slowgerman.com/"],
  ["nl", "Nachrichtenleicht", "A2–B1", ["Nachrichten in einfacher Sprache, mit Text", "News in simple German, with the text"], "https://www.nachrichtenleicht.de/"],
  ["tt", "DW Top-Thema", "B1", ["Kurze Berichte, etwa 3 Min.", "Short reports, about 3 min"], "https://podcastaddict.com/podcast/top-thema-mit-vokabeln-audios-dw-deutsch-lernen/2443085"],
  ["ln", "DW Langsam gesprochene Nachrichten", "B2", ["Nachrichten von heute, langsam, mit Text", "Today's news, spoken slowly, with the text"], "https://learngerman.dw.com/de/langsam-gesprochene-nachrichten/s-60040332"],
  ["eg", "Easy German", "B1–B2", ["Echte Gespräche in normalem Tempo", "Real conversations at normal speed"], "https://www.easygerman.org/"]
];

/* ---------- data ---------- */
const HO_RATES = { slow: 0.72, norm: 0.92, fast: 1.08 };
function hoDB() {
  if (!DB.hoer || typeof DB.hoer !== "object") DB.hoer = {};
  const h = DB.hoer; if (!h.st) h.st = {}; if (!LS_LEVELS.includes(h.lvl)) h.lvl = lsReady().lvl; if (!HO_RATES[h.rate]) h.rate = "norm";
  return h;
}
const hoSt = id => hoDB().st[id] || null;
const hoLast = id => { const s = hoSt(id); return s && s.hist.length ? s.hist[s.hist.length - 1] : null; };
function hoStatus(s) { const st = hoSt(s.id); if (!st || !st.hist.length) return "new"; return st.due ? (st.due <= today() ? "due" : "later") : "done"; }
const hoQs = s => s.q.filter(q => q[0] !== "say"); // listening is checked by tapping, not by speaking
// next to hear: due first, then stories you haven't read yet, then ones you have read (the longest ago first), then the ones heard longest ago
function hoNext(lvl) {
  lvl = lvl || hoDB().lvl; const all = lsAll().filter(s => hoQs(s).length), at = l => l ? l.d : "";
  const due = all.filter(s => hoStatus(s) === "due").sort((a, b) => hoSt(a.id).due < hoSt(b.id).due ? -1 : 1); if (due.length) return due[0];
  const rd = (lsNext() || {}).id; // the story Reading offers now goes last, so you never read it just before hearing it
  const here = all.filter(s => s.lvl === lvl), fresh = here.filter(s => hoStatus(s) === "new").sort((a, b) => (a.id === rd) - (b.id === rd) || at(lsLast(a.id)).localeCompare(at(lsLast(b.id))) || (a.src === "claude" ? 0 : 1) - (b.src === "claude" ? 0 : 1));
  return fresh[0] || here.filter(s => hoStatus(s) === "done").sort((a, b) => at(hoLast(a.id)).localeCompare(at(hoLast(b.id))))[0] || null;
}

/* ---------- the player ---------- */
const HO = { s: null, sents: [], i: 0, tok: 0, on: false, wake: null, res: null, q: 0, ord: null, heard: false };
const hoPhoneVoice = () => { loadVoices(); return !!deVoice; };
const hoUseApp = () => appVoiceOn() && !(hoDB().voice === "phone" && hoPhoneVoice());
const hoCan = () => appVoiceOn() || TTS;
function hoSetStory(s) { if (HO.s && HO.s.id === s.id) return; hoStop(); HO.s = s; HO.i = 0; HO.res = null; HO.q = 0; HO.heard = false; HO.sents = s.p.flatMap(([de], pi) => splitSents(de).map(t => ({ t, pi }))); }
function hoStop() { HO.tok++; if (HO.on) hush(); HO.on = false; try { if (HO.wake) HO.wake.release(); } catch (e) { } HO.wake = null; }
const hoMake = (t, r) => avPcm(t.replace(/…/g, "").trim(), r); // same key as avSpeak uses, so the sound is ready in its cache
function hoPhone(t, r) {
  return new Promise(res => {
    const s = getSynth(); if (!s) { res(false); return; }
    try { if (s.speaking || s.pending) s.cancel(); loadVoices(); const u = new SpeechSynthesisUtterance(t); u.lang = "de-DE"; if (deVoice) u.voice = deVoice; u.rate = r; u.onend = () => res(true); u.onerror = () => res(false); s.speak(u); setTimeout(() => res(true), 4000 + t.length * 160 / r); } catch (e) { res(false); }
  });
}
async function hoSpeak(i, alive) {
  const r = HO_RATES[hoDB().rate], t = HO.sents[i].t;
  if (hoUseApp()) {
    try {
      await hoMake(t, r); if (!alive()) return;
      if (HO.sents[i + 1]) hoMake(HO.sents[i + 1].t, r).catch(() => { }); // get the next one ready
      await avSpeak(t, r); return;
    } catch (e) { if (!alive()) return; }
  }
  await hoPhone(t, r);
}
/* play from sentence i; one = only that sentence. Stops by itself when you leave the page */
async function hoPlay(i, one) {
  hoStop(); const tok = HO.tok, page = $(".view"), alive = () => HO.tok === tok && document.body.contains(page);
  HO.on = true; HO.i = i; hoPaint();
  try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(w => { if (alive()) HO.wake = w; else w.release(); }).catch(() => { }); } catch (e) { }
  while (alive() && HO.i < HO.sents.length) {
    if (typeof touch === "function") touch(); // listening is not idling
    hoPaint(); await hoSpeak(HO.i, alive); if (!alive()) return;
    if (one) break;
    const last = HO.sents[HO.i]; HO.i++;
    if (HO.sents[HO.i]) await new Promise(r => setTimeout(r, HO.sents[HO.i].pi !== last.pi ? 700 : 300));
  }
  if (!alive()) return;
  if (!one) { HO.heard = true; HO.i = 0; }
  hoStop(); hoPaint();
}
const HO_PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>', HO_PAUSE = '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>';
function hoPaint() {
  const b = $("#hoB"); if (b) { b.classList.toggle("on", HO.on); b.innerHTML = HO.on ? HO_PAUSE : HO_PLAY; b.setAttribute("aria-label", HO.on ? L("Pause", "Pause") : L("Abspielen", "Play")); }
  const d = $("#hoD"); if (d) [...d.children].forEach((x, k) => x.className = HO.on || HO.i ? (k < HO.i ? "on" : k === HO.i ? "now" : "") : HO.heard ? "on" : "");
  const n = $("#hoN"); if (n) n.textContent = HO.on || HO.i ? L(`Satz ${HO.i + 1} von ${HO.sents.length}`, `Sentence ${HO.i + 1} of ${HO.sents.length}`) : HO.heard ? L("Zu Ende gehört", "Finished") : L(`${HO.sents.length} Sätze`, `${HO.sents.length} sentences`);
  const go = $("#hoGo"); if (go && HO.heard) go.className = "btn primary";
  document.querySelectorAll("[data-hs]").forEach(x => { const now = HO.on && +x.dataset.hs === HO.i; if (now && !x.classList.contains("now")) x.scrollIntoView({ block: "nearest" }); x.classList.toggle("now", now); });
}
function hoPlayer() {
  const h = hoDB(), two = appVoiceOn() && hoPhoneVoice();
  return `<button class="bigspk" id="hoB">${HO_PLAY}</button><div class="muted small" id="hoN" aria-live="polite"></div><div class="hodots" id="hoD">${HO.sents.map(() => "<i></i>").join("")}</div>
    <div class="hosm"><button id="hoBk">↺ ${L("Satz zurück", "Back a sentence")}</button><button id="hoRs">⏮ ${L("Von vorn", "From the start")}</button></div>
    <div class="seg" role="group" aria-label="${L("Tempo", "Speed")}" style="margin-top:10px">${[["slow", L("Langsam", "Slow")], ["norm", L("Normal", "Normal")], ["fast", L("Schnell", "Fast")]].map(([k, t]) => `<button data-hr="${k}" aria-pressed="${h.rate === k}">${t}</button>`).join("")}</div>
    ${two ? `<div class="seg" role="group" aria-label="${L("Stimme", "Voice")}" style="margin-top:8px">${[["app", L("Stimme 1", "Voice 1")], ["phone", L("Stimme 2", "Voice 2")]].map(([k, t]) => `<button data-hv="${k}" aria-pressed="${(h.voice === "phone" ? "phone" : "app") === k}">${t}</button>`).join("")}</div>` : ""}`;
}
function hoBindPlayer() {
  $("#hoB").onclick = () => { if (HO.on) { hoStop(); hoPaint(); } else hoPlay(HO.i); };
  $("#hoBk").onclick = () => hoPlay(Math.max(0, HO.i - 1)); $("#hoRs").onclick = () => hoPlay(0);
  const set = (k, v, sel, at) => { hoDB()[k] = v; save(); document.querySelectorAll(sel).forEach(x => x.setAttribute("aria-pressed", x.getAttribute(at) === v)); if (HO.on) hoPlay(HO.i); };
  document.querySelectorAll("[data-hr]").forEach(b => b.onclick = () => set("rate", b.dataset.hr, "[data-hr]", "data-hr"));
  document.querySelectorAll("[data-hv]").forEach(b => b.onclick = () => set("voice", b.dataset.hv, "[data-hv]", "data-hv"));
  hoPaint();
}

/* ---------- pages ---------- */
const HOB = { fn: null, label: null };
function hoOpen(fn, back) { if (back) { HOB.fn = back.fn; HOB.label = back.label; } recStop(); hoStop(); lsPopClose(); fn(); window.scrollTo(0, 0); setTimeout(syncGuard, 0); }
function hoMenuSub() { const n = lsAll().filter(s => hoStatus(s) !== "new").length; return L(`Geschichten ohne Text · ${n} gehört · echte Deutsche`, `Stories without the text · ${n} heard · real Germans`); }
function hoHub() {
  hoStop(); lsPopClose();
  const h = hoDB(), n = hoNext(), out = h.out && HO_REAL.find(x => x[0] === h.out.k);
  const row = s => { const st = hoStatus(s), l = hoLast(s.id); return `<button class="li" data-ho="${esc(s.id)}"><span class="lvb ${s.lvl}">${s.lvl}</span><span class="tx"><span class="d">${esc(s.t)}</span><span class="e">${lsLast(s.id) ? L("schon gelesen", "already read") : L("noch nicht gelesen", "not read yet")}</span></span><span class="badge ${st === "due" ? "due" : st === "done" ? "ok" : ""}">${st === "due" ? L("nochmal", "again") : l ? Math.round(l.ok / l.n * 100) + " %" : L("neu", "new")}</span></button>`; };
  const list = lsAll().filter(s => s.lvl === h.lvl && hoQs(s).length);
  const body = `${out ? `<div class="ctl"><div class="ctl-t"><b>${L(`Wie lange hast du „${esc(out[1])}“ gehört?`, `How long did you listen to “${esc(out[1])}”?`)}</b><span class="muted small">${L("Dann zählt es für deinen Plan heute.", "Then it counts for today's plan.")}</span></div><div class="seg">${[3, 5, 10, 20, 30].map(m => `<button data-hm="${m}">${m}</button>`).join("")}</div><button class="linkbtn" id="hoNo" style="margin:0">${L("Gar nicht", "I didn't")}</button></div>` : ""}
    <div class="h2" style="margin-top:8px">${L("Eine Geschichte hören", "Listen to a story")}</div>
    ${hoCan() ? "" : `<div class="tts-note">${L("Hier gibt es keine Stimme. Öffne die App in Chrome oder lade die App-Stimme unter Mehr.", "There's no voice here. Open the app in Chrome, or download the app voice in More.")}</div>`}
    ${n ? `<button class="hero" id="hoNx" style="margin-top:0"><span class="ic">▶</span><span><span class="tt">${hoStatus(n) === "due" ? L("Nochmal hören", "Listen again") : L("Nächste Geschichte", "Next story")}</span><span class="ss">${n.lvl} · ${esc(n.t)}</span></span></button>` : ""}
    <div class="h2">${L("Echte Deutsche hören", "Listen to real Germans")}</div>
    <p class="muted small" style="margin:0 2px 8px">${L("Kostenlos, vom Leichten zum Schweren. Öffnet eine andere Seite. Komm danach zurück und trag deine Minuten ein.", "Free, easiest first. Opens another site. Come back afterwards and log your minutes.")}</p>
    <div class="list">${HO_REAL.map(([k, t, lv, s, u]) => `<a class="li" data-hx="${k}" href="${u}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><span class="tx"><span class="d">${esc(t)}</span><span class="e">${esc(T(s))}</span></span><span class="lv">${lv}</span></a>`).join("")}</div>
    <div class="h2">${L("Alle Geschichten", "All stories")}</div>
    <div class="chips">${LS_LEVELS.map(l => `<button class="chip" data-hl="${l}" aria-pressed="${h.lvl === l}">${l}</button>`).join("")}</div>
    ${list.length ? `<div class="list">${list.map(row).join("")}</div>` : ""}
    <button class="btn ghost" id="hoNew">${L("Neue Geschichten holen", "Get new stories")}</button>`;
  shell(L("Hören", "Listening"), body, { back: HOB.label || L("Heute", "Today"), noLevel: true, redraw: hoHub });
  $("#back").onclick = () => { hoStop(); (HOB.fn || (() => go("home")))(); };
  const start = id => { HO.s = null; hoSetStory(lsById(id)); hoOpen(hoListen); };
  const b = $("#hoNx"); if (b) b.onclick = () => start(n.id);
  document.querySelectorAll("[data-ho]").forEach(x => x.onclick = () => start(x.dataset.ho));
  document.querySelectorAll("[data-hl]").forEach(x => x.onclick = () => { h.lvl = x.dataset.hl; save(); const y = window.scrollY; hoHub(); window.scrollTo(0, y); });
  document.querySelectorAll("[data-hx]").forEach(x => x.addEventListener("click", () => { h.out = { k: x.dataset.hx, d: today() }; save(); setTimeout(() => { hoHub(); window.scrollTo(0, 0); }, 400); }));
  document.querySelectorAll("[data-hm]").forEach(x => x.onclick = () => { const m = +x.dataset.hm, tm = tmToday(); tm.listen = (tm.listen || 0) + m * 60; h.out = null; touchStreak(); save(); toast(L(`${m} Min. eingetragen`, `${m} min logged`)); hoHub(); });
  const no = $("#hoNo"); if (no) no.onclick = () => { h.out = null; save(); hoHub(); };
  $("#hoNew").onclick = () => lsOpen(() => lsNew(), { fn: () => hoOpen(hoHub), label: L("Hören", "Listening") });
}
/* 1. listen, no text */
function hoListen() {
  const s = HO.s; if (!s) { hoHub(); return; }
  const body = `<div class="lstop"><span class="lvb ${s.lvl}">${s.lvl}</span><h2>${esc(s.t)}</h2></div>
    <p class="muted" style="margin:6px 2px 10px">${L("Hör zu, ohne Text. Du musst nicht jedes Wort verstehen. Worum geht es?", "Listen without the text. You don't have to catch every word. What is it about?")}</p>
    <div class="card hop">${hoPlayer()}</div>
    <button class="btn ${HO.heard ? "primary" : "ghost"}" id="hoGo">${L("Zu den Fragen", "On to the questions")}</button>`;
  shell(L("Hören", "Listening"), body, { back: L("Hören", "Listening"), noLevel: true, redraw: () => { hoStop(); hoListen(); } });
  $("#back").onclick = () => hoOpen(hoHub); hoBindPlayer();
  $("#hoGo").onclick = () => hoOpen(hoAsk);
}
/* 2. questions, with the story one tap away */
function hoAsk() {
  const s = HO.s; if (!s) { hoHub(); return; }
  const qs = hoQs(s); if (!HO.res) { HO.res = qs.map(() => null); HO.q = 0; HO.ord = qs.map(q => q[0] === "mc" ? shuffle(q[3].map((x, j) => j)) : null); }
  const i = HO.q, q = qs[i], r = HO.res[i], rf = q[0] === "rf";
  const inner = rf ? `<div class="rfb">${[[true, L("Richtig", "True")], [false, L("Falsch", "False")]].map(([v, t]) => `<button data-hq="${v ? 1 : 0}" class="${!r ? "" : v === q[3] ? "ok" : r.v === v ? "no" : "dim"}" ${r ? "disabled" : ""}>${t}</button>`).join("")}</div>`
    : `<div class="opts">${HO.ord[i].map(j => `<button class="opt ${!r ? "" : j === q[4] ? "ok" : r.v === j ? "no" : "dim"}" data-hq="${j}" ${r ? "disabled" : ""}>${esc(q[3][j])}</button>`).join("")}</div>`;
  const body = `<div class="prog"><i style="width:${(i + (r ? 1 : 0)) / qs.length * 100}%"></i></div>
    <div class="lsq"><div class="mode"><span>${L(`Frage ${i + 1} von ${qs.length}`, `Question ${i + 1} of ${qs.length}`)}</span></div><div class="qq">${esc(q[1])}</div>${r ? `<div class="qe">${esc(q[2])}</div>` : ""}${inner}</div>
    ${r ? `<button class="btn primary" id="hoNxq">${i + 1 < qs.length ? L("Weiter", "Next") : L("Ergebnis und Text", "Result and text")}</button>` : ""}
    <div class="card hop" style="margin-top:14px;padding:6px 18px 18px"><div class="muted small" style="margin-top:10px">${L("Nochmal hören? Gern, so oft du willst.", "Need to hear it again? As often as you like.")}</div>${hoPlayer()}</div>`;
  shell(s.t, body, { back: L("Hören", "Listening"), noLevel: true, redraw: () => { hoStop(); hoAsk(); } });
  $("#back").onclick = () => hoOpen(hoListen); hoBindPlayer();
  document.querySelectorAll("[data-hq]").forEach(b => b.onclick = () => { const v = rf ? b.dataset.hq === "1" : +b.dataset.hq; HO.res[i] = { v, ok: v === (rf ? q[3] : q[4]) }; hoStop(); hoAsk(); });
  const nx = $("#hoNxq"); if (nx) nx.onclick = () => { if (i + 1 < qs.length) { HO.q++; hoOpen(hoAsk); } else { hoSave(); hoOpen(hoText); } };
}
function hoSave() {
  const s = HO.s, h = hoDB(), n = HO.res.length, ok = HO.res.filter(r => r && r.ok).length, st = h.st[s.id] || (h.st[s.id] = { hist: [], due: null });
  st.hist.push({ d: today(), ok, n }); st.hist = st.hist.slice(-20); st.due = ok / n < LS_PASS ? addDays(today(), LS_BACK_DAYS) : null;
  logDay("hr", 1); logDay("hq", n); logDay("ho", ok); touchStreak(); save(); HO.end = { ok, n, due: st.due };
}
/* 3. now the text: hear it again and see what you missed */
let HO_EN = false;
function hoText() {
  const s = HO.s, e = HO.end; if (!s || !e) { hoHub(); return; }
  const taps = new Set((lsPeek(s.id) || { taps: [] }).taps); let k = 0;
  const pars = s.p.map(([de, en], pi) => `<div class="list hopar lsp" data-pi="${pi}" style="padding:0;margin-top:10px">${splitSents(de).map(t => { const i = k++; return `<div class="hos" data-hs="${i}"><span class="tx">${lsWordsHtml(t, taps)}</span><button class="spk" data-h1="${i}" aria-label="${L("Satz anhören", "Play sentence")}">${ICON.spk}</button></div>`; }).join("")}${HO_EN && en ? `<span class="lsen">${esc(en)}</span>` : ""}</div>`).join("");
  const body = `<div class="result"><div class="pct">${Math.round(e.ok / e.n * 100)} %</div><div class="lbl">${L(`${e.ok} von ${e.n} richtig, nur mit den Ohren`, `${e.ok} of ${e.n} right, by ear alone`)}</div>${e.due ? `<p class="muted small">${L(`Diese Geschichte kommt am ${fmtDay(e.due)} wieder.`, `This story comes back ${fmtDay(e.due)}.`)}</p>` : ""}</div>
    <div class="h2">${L("Jetzt mit Text", "Now with the text")}</div><p class="muted small" style="margin:0 2px">${L("Hör noch einmal und lies mit. Tippe auf ein Wort für die Bedeutung, auf 🔊 für einen Satz.", "Listen once more and read along. Tap a word for its meaning, or the speaker for one sentence.")}</p>
    <button class="btn petrol" id="hoAll"></button>${pars}
    ${s.p.some(x => x[1]) ? `<button class="btn ghost" id="hoEn">${HO_EN ? L("Englisch ausblenden", "Hide the English") : L("Englisch zeigen", "Show the English")}</button>` : ""}
    <button class="btn primary" id="hoMore">${L("Fertig", "Done")}</button>`;
  shell(s.t, body, { back: L("Hören", "Listening"), noLevel: true, redraw: () => { hoStop(); hoText(); } });
  $("#back").onclick = $("#hoMore").onclick = () => hoOpen(hoHub);
  const all = $("#hoAll"), lab = () => { if (all.isConnected) all.textContent = HO.on ? L("Pause", "Pause") : L("Ganz anhören", "Play it all"); }; lab();
  all.onclick = () => { if (HO.on) { hoStop(); hoPaint(); lab(); } else { hoPlay(HO.i).then(lab); lab(); } };
  document.querySelectorAll("[data-h1]").forEach(b => b.onclick = ev => { ev.stopPropagation(); const i = +b.dataset.h1; hoPlay(i, true).then(lab); lab(); });
  document.querySelectorAll(".hos .lw").forEach(w => w.onclick = ev => { ev.stopPropagation(); if (HO.on) { hoStop(); hoPaint(); lab(); } lsPop(s, w); });
  const en = $("#hoEn"); if (en) en.onclick = () => { HO_EN = !HO_EN; const y = window.scrollY; hoStop(); hoText(); window.scrollTo(0, y); };
}
