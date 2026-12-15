/* Satzkreis (sentence circle): one sentence, said again and again in new forms.
   Loaded after satzmuster.js and sprechen.js (uses SM_ARROW, sdClean, the sd-* styles).
   Rings: 1 swap the describing word · 2 future + modal verb · 3 past · 4 Konjunktiv II ·
          5 dass/wenn/weil clause · 6 zu + infinitive · 7 passive · 8 reported speech.
   You see the base sentence and an instruction ("Put it in the past"), say it, and the phone checks it.
   Without speech recognition (offline, or another browser) you say it aloud, reveal and mark it yourself.
   Built-in everyday sentences live in satzkreis-data.js. Your own sentences (typed, from atoms, from
   mistake patterns) go to Claude with one copy-paste request; the SATZKREIS block comes back.
   Free practice: atom boxes never change here.

   DB.sk = { max: 1–8 (how far round the circle), self: bool (always mark yourself),
             res: { sid: { CODE: { f: 1|0 first try right, d: day, n: times } } },
             own: [{ id, de, en, steps: { CODE: [cue, [answers], en] }, src: "own"|"atom"|"pat", pid, made }] } */

(function addSkStyles() {
  const css = `
  .sk-dots{display:flex;gap:5px;justify-content:center;margin:12px 0 2px}
  .sk-dots i{width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:12px;font-weight:800;background:var(--surface-2);color:var(--muted)}
  .sk-dots i.on{background:var(--amber);color:var(--amber-ink)}
  .sk-dots i.ok{background:var(--petrol-soft);color:var(--on-petrol)}
  .sk-dots i.off{opacity:.3}
  .sk-task{text-align:center;margin:14px 0 4px}
  .sk-task .lab{font-size:11.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
  .sk-task .t{font-size:21px;font-weight:800;line-height:1.35;margin-top:4px}
  .sk-task .w{display:inline-block;margin-top:8px;background:var(--amber);color:var(--amber-ink);font-size:22px;font-weight:800;border-radius:14px;padding:8px 18px}
  .sk-row{display:block;width:100%;text-align:left;padding:12px 14px;border-bottom:1px solid var(--line)}
  .sk-row:last-child{border-bottom:none}
  .sk-row .f{font-weight:700;font-size:15.5px;line-height:1.4}
  .sk-row .sub{display:flex;justify-content:space-between;gap:10px;font-size:12.5px;color:var(--muted);margin-top:4px}
  .sk-row .sub b{white-space:nowrap}
  .sk-rings{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
  .sk-rings button{flex:1 0 38px;padding:9px 0;border-radius:10px;font-weight:800;background:var(--surface-2);color:var(--muted)}
  .sk-rings button[aria-pressed="true"]{background:var(--petrol);color:var(--on-petrol)}
  .sk-pick{display:flex;gap:10px;align-items:flex-start;padding:9px 2px;border-top:1px solid var(--line);font-size:15px;line-height:1.4}
  .sk-pick:first-child{border-top:none}
  .sk-pick input{width:20px;height:20px;flex:0 0 auto;margin-top:2px;accent-color:var(--petrol)}
  .sk-sum{display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid var(--line)}
  .sk-sum:first-child{border-top:none}
  .sk-sum .m{flex:0 0 22px;font-weight:800;font-size:17px}
  .sk-sum .m.ok{color:var(--good)} .sk-sum .m.no{color:var(--bad)}
  .sk-sum .x{flex:1}
  .sk-sum .c{font-size:12px;font-weight:800;color:var(--muted)}
  .sk-self{display:flex;flex-direction:column;align-items:center;gap:8px;margin:18px 0 6px;text-align:center}
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();

/* ---------- the circle ---------- */
const SK_ORDER = ["ADJ", "FUT", "MOD", "VERG", "KONJ", "NS", "ZU", "PASS", "IR"];
const SK_RING = { ADJ: 1, FUT: 2, MOD: 2, VERG: 3, KONJ: 4, NS: 5, ZU: 6, PASS: 7, IR: 8 };
const SK_RINGS = [
  ["Adjektiv tauschen", "Swap the describing word"],
  ["Zukunft und Modalverb", "Future and modal verbs"],
  ["Vergangenheit", "Past"],
  ["Konjunktiv II", "“Would” (Konjunktiv II)"],
  ["Nebensatz: dass, wenn, weil", "Clause: dass, wenn, weil"],
  ["zu + Infinitiv", "zu + infinitive"],
  ["Passiv", "Passive"],
  ["Indirekte Rede", "Reported speech"]
];
function skTask(code, cue) {
  const c = cue ? esc(cue) : "";
  switch (code) {
    case "ADJ": return L("Tausch das Adjektiv", "Swap the describing word");
    case "FUT": return L("Sag es in der Zukunft (mit werden)", "Put it in the future (with werden)");
    case "MOD": return L("Sag es mit einem Modalverb", "Say it with a modal verb");
    case "VERG": return L("Sag es in der Vergangenheit (Perfekt)", "Put it in the past (Perfekt)");
    case "KONJ": return L("Mach daraus „würde“ (Konjunktiv II)", "Make it “would” (Konjunktiv II)");
    case "NS": return c ? L(`Fang so an: „${c} …“`, `Start like this: “${c} …”`) : L("Mach einen Nebensatz (dass, wenn, weil)", "Make it a dass / wenn / weil clause");
    case "ZU": return c ? L(`Fang so an: „${c} … zu …“`, `Start like this: “${c} … zu …”`) : L("Mach einen zu-Infinitiv", "Make it a zu + infinitive");
    case "PASS": return L("Sag es im Passiv (wird … + Partizip)", "Put it in the passive (wird … + participle)");
    case "IR": return c ? L(`Berichte es: „${c} …“`, `Report it: “${c} …”`) : L("Berichte es (indirekte Rede)", "Report it (reported speech)");
  }
  return code;
}
// the cue chip: only where the cue is a word to put in (the start of the sentence is already in the task)
function skChip(code, cue) { return cue && (code === "ADJ" || code === "MOD" || code === "VERG") ? cue : ""; }

/* ---------- data ---------- */
function skDB() {
  if (!DB.sk || typeof DB.sk !== "object") DB.sk = {};
  const k = DB.sk;
  if (!(k.max >= 1 && k.max <= 8)) k.max = 8;
  if (!k.res || typeof k.res !== "object") k.res = {};
  if (!Array.isArray(k.own)) k.own = [];
  return k;
}
function skAll() { return skDB().own.concat(SATZKREIS); }
function skById(id) { return skAll().find(s => s.id === id) || null; }
function skCodes(s) { const max = skDB().max; return SK_ORDER.filter(c => s.steps[c] && s.steps[c][1] && s.steps[c][1].length && SK_RING[c] <= max); }
function skScore(s) {
  const r = skDB().res[s.id] || {}, codes = skCodes(s);
  const seen = codes.filter(c => r[c]), ok = codes.filter(c => r[c] && r[c].f);
  return { n: codes.length, seen: seen.length, ok: ok.length, d: seen.reduce((m, c) => r[c].d > m ? r[c].d : m, "") };
}
// next sentence: never started first, then the weakest, then the oldest
function skNextId(not) {
  const list = skAll().filter(s => s.id !== not && skCodes(s).length).map(s => ({ s, sc: skScore(s) }));
  list.sort((a, b) => {
    if (!a.sc.seen !== !b.sc.seen) return a.sc.seen ? 1 : -1;
    const fa = a.sc.ok / Math.max(1, a.sc.n), fb = b.sc.ok / Math.max(1, b.sc.n);
    if (fa !== fb) return fa - fb;
    return String(a.sc.d).localeCompare(String(b.sc.d));
  });
  return list.length ? list[0].s.id : null;
}
// can the phone listen right now?
function skListen() { return !!SRC && navigator.onLine !== false && !skDB().self; }

/* ---------- matching: same words, same order; "gern"/"gerne" may be left out ---------- */
function skOk(heard, answers) {
  const noGern = t => sdToks(t).filter(w => w !== "gern" && w !== "gerne").join(" ");
  return answers.some(a => sdClean(heard, a) || (noGern(heard) && noGern(heard) === noGern(a)));
}
// the answer to show the diff against: the one closest to what you said
function skClosest(heard, answers) {
  const A = sdToks(heard);
  let best = answers[0], bs = -1;
  answers.forEach(a => { const B = sdToks(a); const s = B.filter(w => A.includes(w)).length - Math.abs(A.length - B.length) * 0.5; if (s > bs) { bs = s; best = a; } });
  return best;
}

/* =================================================================== HUB */
let SK_BACK = null;
function skHub(back) {
  recStop(); hush();
  if (back) SK_BACK = back;
  const k = skDB(), own = k.own, nx = skNextId(), nxs = nx && skById(nx);
  const row = s => { const sc = skScore(s); return `<button class="sk-row" data-s="${s.id}"><div class="f">${esc(s.de)}</div>
    <div class="sub"><span>${esc(s.en || "")}</span><b>${sc.seen ? `${sc.ok}/${sc.n} ✓` : L("neu", "new")}</b></div></button>`; };
  const body = `<p class="muted" style="margin-top:4px">${L("Ein Satz, viele Formen. Du siehst den Grundsatz und eine Aufgabe wie „Sag es in der Vergangenheit“, sagst den neuen Satz laut, und das Handy prüft ihn. Freies Üben: deine Boxen ändern sich nicht.", "One sentence, many forms. You see the base sentence and a task like “Put it in the past”, say the new sentence out loud, and the phone checks it. Free practice: your boxes don't change.")}</p>
    ${nxs ? `<button class="hero" id="skGo"><span class="ic">▶</span><span><span class="tt">${L("Nächster Satz", "Next sentence")}</span><span class="ss">${esc(nxs.de)}</span></span></button>` : ""}
    <div class="cb"><h3>${L("Wie weit im Kreis?", "How far round the circle?")}</h3>
      <div class="muted small">${L("Geh nur so weit, wie es sich gut anfühlt. Später gehst du weiter.", "Only go as far as feels comfortable. Go further later.")}</div>
      <div class="sk-rings" id="skMax">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<button data-n="${n}" aria-pressed="${k.max === n}">${n}</button>`).join("")}</div>
      <div class="small" style="margin-top:8px;font-weight:700">${L(`Bis Ring ${k.max}: ${SK_RINGS[k.max - 1][0]}`, `Up to ring ${k.max}: ${SK_RINGS[k.max - 1][1]}`)}</div>
      <details class="fold" style="margin-top:8px"><summary>${L("Die 8 Ringe", "The 8 rings")}</summary><div class="in">${SK_RINGS.map((r, i) => `<div class="small" style="padding:3px 0"><b>${i + 1}</b> · ${esc(L(r[0], r[1]))}</div>`).join("")}</div></details>
    </div>
    <div class="seg" id="skMd"><button data-v="listen" aria-pressed="${!k.self}" ${SRC ? "" : "disabled"}>${L("Handy hört zu", "Phone listens")}</button><button data-v="self" aria-pressed="${!!k.self || !SRC}">${L("Selbst prüfen", "Mark it myself")}</button></div>
    <p class="muted small" style="margin:6px 2px 0">${!SRC ? L("Spracherkennung gibt es nur in Chrome. Du sagst den Satz laut, deckst auf und prüfst selbst.", "Speech recognition only works in Chrome. You say the sentence out loud, reveal it and mark it yourself.")
      : L("Ohne Internet prüfst du automatisch selbst: laut sagen, aufdecken, Richtig oder Nicht ganz.", "Offline it switches to marking yourself: say it aloud, reveal, Right or Not quite.")}</p>
    <div class="sec-h">${L("Deine Sätze", "Your sentences")} (${own.length})</div>
    ${own.length ? `<div class="list">${own.map(row).join("")}</div>` : `<p class="muted small" style="margin:0 2px">${L("Noch keine. Nimm einen eigenen Satz, einen Atom-Satz oder einen Satz aus deinen Fehlermustern, und Claude baut den ganzen Kreis.", "None yet. Take your own sentence, an atom sentence or a sentence from your mistake patterns, and Claude builds the whole circle.")}</p>`}
    <button class="btn petrol" id="skAdd" style="margin-top:10px">${L("Eigene Sätze in den Kreis", "Put my own sentences in the circle")}</button>
    <div class="sec-h">${L("Alltagssätze", "Everyday sentences")} (${SATZKREIS.length})</div>
    <div class="list">${SATZKREIS.map(row).join("")}</div>`;
  shell("Satzkreis", body, { back: SK_BACK ? SK_BACK.label : L("Aktiv", "Active"), backTo: "aktiv", redraw: () => skHub() });
  $("#back").onclick = () => { const b = SK_BACK; SK_BACK = null; if (b && b.fn) b.fn(); else go("aktiv"); };
  const g = $("#skGo"); if (g) g.onclick = () => skStart(nx);
  document.querySelectorAll("#skMax button").forEach(b => b.onclick = () => { k.max = +b.dataset.n; save(); skHub(); });
  document.querySelectorAll("#skMd button").forEach(b => b.onclick = () => { if (b.disabled) return; k.self = b.dataset.v === "self"; save(); skHub(); });
  document.querySelectorAll(".sk-row").forEach(b => b.onclick = () => skStart(b.dataset.s));
  $("#skAdd").onclick = () => skAdd();
}

/* =================================================================== THE DRILL */
/* SKR = { sid, codes, i, st: { CODE: { tries, res: "ok"|"miss"|"", heard, missRun, shown, auto } }, offline } */
let SKR = null, SK_AUTO = null;
const SK_GIVEUP = 5;
function skStart(sid, codes) {
  const s = skById(sid); if (!s) { skHub(); return; }
  const list = codes && codes.length ? codes : skCodes(s);
  if (!list.length) { toast(L("Dieser Satz hat in deinen Ringen keine Aufgaben.", "This sentence has no tasks in your rings.")); skHub(); return; }
  SKR = { sid, codes: list, i: 0, st: {}, offline: false };
  skStep(); window.scrollTo(0, 0);
}
function skSt(code) { return SKR.st[code] || (SKR.st[code] = { tries: 0, res: "", heard: "", missRun: 0, shown: false }); }
function skRecord(code, ok) {
  // the first try is the score for this step; later tries are just practice
  const z = skSt(code); if (z.tries > 1 || z.scored) return; z.scored = true;
  const r = skDB().res, m = r[SKR.sid] || (r[SKR.sid] = {});
  const e = m[code] || (m[code] = { f: 0, d: "", n: 0 });
  e.f = ok ? 1 : 0; e.d = today(); e.n = (e.n || 0) + 1;
  if (typeof logDay === "function") logDay("sk");
  save();
}
function skMove(d) {
  clearTimeout(SK_AUTO); recStop(); hush();
  const n = SKR.i + d;
  if (n < 0) return;
  if (n >= SKR.codes.length) { skDone(); return; }
  SKR.i = n; skStep(); window.scrollTo(0, 0);
}
function skStep() {
  recStop(); hush(); clearTimeout(SK_AUTO);
  const R = SKR; if (!R) { skHub(); return; }
  const s = skById(R.sid); if (!s) { SKR = null; skHub(); return; }
  const code = R.codes[R.i], [cue, answers, en] = s.steps[code], z = skSt(code), ring = SK_RING[code];
  const listen = skListen() && !R.offline;
  const max = skDB().max;
  const doneRings = new Set(R.codes.filter(c => R.st[c] && R.st[c].res === "ok").map(c => SK_RING[c]));
  const dots = [1, 2, 3, 4, 5, 6, 7, 8].map(n => `<i class="${n === ring ? "on" : doneRings.has(n) ? "ok" : n > max ? "off" : ""}">${n}</i>`).join("");
  const chip = skChip(code, cue);
  const body = `<div class="sd-nav"><button id="skPrev" ${R.i ? "" : "disabled"} aria-label="${L("Zurück", "Previous")}">‹</button>
      <div class="c">${R.i + 1} ${L("von", "of")} ${R.codes.length}<br><span style="font-weight:700">${L(`Ring ${ring}`, `Ring ${ring}`)} · ${esc(L(SK_RINGS[ring - 1][0], SK_RINGS[ring - 1][1]))}</span></div>
      <button id="skNext" aria-label="${L("Weiter", "Next")}">${R.i + 1 < R.codes.length ? "›" : L("Ende", "End")}</button></div>
    <div class="prog"><i style="width:${100 * (R.i + 1) / R.codes.length}%"></i></div>
    <div class="sd-card"><span class="lab">${L("Grundsatz", "Base sentence")}</span>
      <div class="sd-de"><span class="tx">${esc(s.de)}</span>${TTS ? `<button class="spk" data-say="${esc(s.de)}" aria-label="${L("Anhören", "Play")}">${ICON.spk}</button>` : ""}</div>
      ${s.en ? `<div class="muted" style="margin-top:2px">${esc(s.en)}</div>` : ""}</div>
    <div class="sk-dots">${dots}</div>
    <div class="sk-task"><div class="lab">${L("Aufgabe", "Task")}</div><div class="t">${skTask(code, cue)}</div>${chip ? `<div class="w">${esc(chip)}</div>` : ""}</div>
    ${z.res ? "" : listen
      ? `<div class="sd-mic"><button class="big" id="skMic" aria-label="${L("Sprechen", "Speak")}">${AICON.mic}</button><span class="st" id="skSt">${L("Tippen und sprechen", "Tap and speak")}</span></div><div class="sd-heard" id="skHd"></div>`
      : `<div class="sk-self">${z.shown ? "" : `<div class="muted">${L("Sag den neuen Satz laut. Dann aufdecken.", "Say the new sentence out loud. Then reveal it.")}</div><button class="btn petrol" id="skShow" style="max-width:320px">${L("Aufdecken", "Reveal")}</button>`}</div>`}
    <div class="sd-res" id="skRes"></div>
    <div class="msg" id="skMsg">${R.offline ? L("Keine Verbindung zur Spracherkennung: du prüfst jetzt selbst.", "No connection to speech recognition: you're marking it yourself now.") : ""}</div>`;
  shell("Satzkreis", body, { back: L("Ende", "End"), backTo: "aktiv", redraw: skStep });
  $("#back").onclick = () => skDone();
  $("#skPrev").onclick = () => skMove(-1);
  $("#skNext").onclick = () => skMove(1);
  if (z.res || z.shown) { skShowResult(s, code, z); return; }
  if (!listen) { $("#skShow").onclick = () => { z.shown = true; skStep(); }; return; }

  const mic = $("#skMic"), stEl = $("#skSt"), hd = $("#skHd");
  let fin = "", intr = "", quiet = null, live = false;
  const paint = () => { if (hd && hd.isConnected) hd.innerHTML = esc(fin) + (intr ? ` <span class="int">${esc(intr)}</span>` : ""); };
  const longest = Math.max(...answers.map(a => sdToks(a).length));
  const finish = () => {
    clearTimeout(quiet);
    if (!live) return; live = false; recStop();
    const heard = (fin + " " + intr).trim();
    if (heard) skJudge(s, code, heard);
  };
  mic.onclick = () => {
    clearTimeout(SK_AUTO);
    if (live) { finish(); return; }
    fin = ""; intr = ""; paint(); $("#skMsg").textContent = "";
    live = true;
    recStart({
      final: t => { if (!live || !t) return; fin += (fin ? " " : "") + t; intr = ""; paint(); clearTimeout(quiet);
        quiet = setTimeout(finish, sdToks(fin).length >= Math.min(longest, ...answers.map(a => sdToks(a).length)) ? 1000 : 2500); },
      interim: t => { if (!live) return; intr = t; paint(); if (t) clearTimeout(quiet); },
      state: (on, m) => {
        if (!mic.isConnected) return;
        mic.classList.toggle("on", on); mic.innerHTML = on ? AICON.stop : AICON.mic;
        stEl.textContent = on ? L("● Ich höre zu … Stopp antippen, wenn du fertig bist", "● Listening … tap Stop when you're done") : L("Tippen und sprechen", "Tap and speak");
        if (!on && live) {
          if (m) {
            live = false;
            // no internet for speech recognition: carry on by marking yourself
            if (/Internet|internet/.test(m) || navigator.onLine === false) { R.offline = true; skStep(); return; }
            $("#skMsg").textContent = m;
          } else finish();
        }
      }
    });
  };
}
function skJudge(s, code, heard) {
  const z = skSt(code), answers = s.steps[code][1], ok = skOk(heard, answers);
  z.tries++; z.heard = heard; z.res = ok ? "ok" : "miss";
  z.missRun = ok ? 0 : (z.missRun || 0) + 1; z.auto = true;
  skRecord(code, ok);
  skStep();
}
function skShowResult(s, code, z) {
  const R = SKR, r = $("#skRes"); if (!r) return;
  const [, answers, en] = s.steps[code];
  const ok = z.res === "ok", last = R.i + 1 >= R.codes.length;
  const target = z.heard ? skClosest(z.heard, answers) : answers[0];
  const others = answers.filter(a => a !== target);
  const answerBox = `<div style="display:flex;gap:10px;justify-content:space-between;align-items:center;margin-top:6px;font-size:18px;font-weight:700"><span>${esc(target)}</span>${TTS ? `<button class="spk" data-say="${esc(target)}" aria-label="${L("Anhören", "Play")}">${ICON.spk}</button>` : ""}</div>
    ${en ? `<div class="muted" style="margin-top:2px">${esc(en)}</div>` : ""}
    ${others.length ? `<div class="muted small" style="margin-top:6px">${L("Auch richtig:", "Also right:")} ${others.map(esc).join(" · ")}</div>` : ""}`;
  if (z.shown && !z.res) {
    // marking yourself: reveal, then Right / Not quite
    r.innerHTML = `<div class="fb"><b>${L("Die Lösung:", "The answer:")}</b>${answerBox}</div>
      <div class="row2" style="margin-top:10px"><button class="btn ghost" id="skNo">${L("Nicht ganz", "Not quite")}</button><button class="btn primary" id="skYes">${L("Richtig", "Right")}</button></div>`;
    if (TTS && DB.autoSay !== false) say(target);
    $("#skYes").onclick = () => { z.tries++; z.res = "ok"; skRecord(code, true); skMove(1); };
    $("#skNo").onclick = () => { z.tries++; z.res = "miss"; skRecord(code, false); skStep(); };
    return;
  }
  const spoke = !!z.heard;
  r.innerHTML = `${spoke ? `<div class="sec-h">${L("Dein Versuch", "Your attempt")}</div><div class="model diff">${diffHtml(z.heard, target)}</div>` : ""}
    <div class="${ok ? "sd-ok" : "sd-no"}" style="margin-top:10px">${ok ? L("Richtig!", "Right!") : spoke ? L("Noch nicht ganz.", "Not quite yet.") : L("Sag ihn nochmal laut.", "Say it out loud once more.")}</div>
    <div class="fb ${ok ? "good" : ""}" style="margin-top:8px">${answerBox}</div>
    ${spoke ? `<div class="sd-tries">${L(`Versuch ${z.tries}`, `Attempt ${z.tries}`)}</div>` : ""}
    ${ok ? `<div class="row2" style="margin-top:10px"><button class="btn ghost" id="skAgain">${L("Nochmal", "Again")}</button><button class="btn primary" id="skOn">${last ? L("Fertig", "Finish") : L("Weiter", "Next")}</button></div>`
      : `${spoke ? `<button class="btn ghost" id="skFix" style="margin-top:8px">${L("Ich hatte es richtig (Spracherkennung)", "I had it right (speech recognition)")}</button>` : ""}
        <div class="row2" style="margin-top:10px"><button class="btn ghost" id="skSkip">${L("Überspringen", "Skip")}</button>${spoke && skListen() && !R.offline ? `<button class="btn primary" id="skRetry">${L("Nochmal sprechen", "Say it again")}</button>` : `<button class="btn primary" id="skOn2">${last ? L("Fertig", "Finish") : L("Weiter", "Next")}</button>`}</div>`}`;
  if (!ok && TTS && DB.autoSay !== false) say(target);
  const again = () => { clearTimeout(SK_AUTO); z.res = ""; z.heard = ""; z.shown = false; skStep(); const m = $("#skMic"); if (m) m.click(); };
  const b = id => $("#" + id);
  if (b("skAgain")) b("skAgain").onclick = again;
  if (b("skRetry")) b("skRetry").onclick = again;
  if (b("skOn")) b("skOn").onclick = () => skMove(1);
  if (b("skOn2")) b("skOn2").onclick = () => skMove(1);
  if (b("skSkip")) b("skSkip").onclick = () => skMove(1);
  if (b("skFix")) b("skFix").onclick = () => {
    clearTimeout(SK_AUTO); z.res = "ok"; z.missRun = 0;
    // a speech-recognition slip on the first try still counts as right
    if (z.tries === 1) { const e = skDB().res[R.sid] && skDB().res[R.sid][code]; if (e) { e.f = 1; save(); } }
    skMove(1);
  };
  // move on by itself: right, or SK_GIVEUP misses in a row
  clearTimeout(SK_AUTO);
  if (z.auto) {
    z.auto = false;
    const giveUp = !ok && z.missRun >= SK_GIVEUP;
    if (ok || giveUp) {
      if (giveUp) z.missRun = 0;
      r.insertAdjacentHTML("beforeend", `<div class="sd-tries" id="skAutoN">${giveUp ? L(`${SK_GIVEUP}× hintereinander nicht geklappt: weiter.`, `${SK_GIVEUP} misses in a row: moving on.`) + " " : ""}${last ? L("Gleich fertig …", "Finishing in a moment …") : L("Gleich kommt die nächste Aufgabe …", "Next task in a moment …")} <button class="linkbtn" id="skStay" style="display:inline;margin:0 0 0 4px">${L("Hierbleiben", "Stay here")}</button></div>`);
      $("#skStay").onclick = () => { clearTimeout(SK_AUTO); const n = $("#skAutoN"); if (n) n.remove(); };
      SK_AUTO = setTimeout(() => { if (r.isConnected) skMove(1); }, giveUp ? 2400 : 1800);
    }
  }
}
function skDone() {
  recStop(); hush(); clearTimeout(SK_AUTO);
  const R = SKR; SKR = null;
  if (!R) { skHub(); return; }
  const s = skById(R.sid); if (!s) { skHub(); return; }
  const tried = R.codes.filter(c => R.st[c] && R.st[c].res);
  const first = R.codes.filter(c => { const e = skDB().res[R.sid] && skDB().res[R.sid][c]; return R.st[c] && R.st[c].scored && e && e.f; });
  const miss = tried.filter(c => !first.includes(c));
  const nx = skNextId(R.sid), own = !SATZKREIS.some(x => x.id === s.id);
  const sum = R.codes.map(c => {
    const z = R.st[c], [cue, ans] = s.steps[c], good = first.includes(c);
    return `<div class="sk-sum"><span class="m ${z && z.res ? (good ? "ok" : "no") : ""}">${z && z.res ? (good ? "✓" : "✗") : "–"}</span><div class="x"><div class="c">${L(`Ring ${SK_RING[c]}`, `Ring ${SK_RING[c]}`)} · ${skTask(c, cue)}${skChip(c, cue) ? ": " + esc(skChip(c, cue)) : ""}</div><b>${esc(ans[0])}</b></div>${TTS ? `<button class="spk" data-say="${esc(ans[0])}" aria-label="${L("Anhören", "Play")}">${ICON.spk}</button>` : ""}</div>`;
  }).join("");
  const body = `<div class="result"><div class="pct">${first.length}/${R.codes.length}</div><div class="lbl">${L("beim ersten Versuch richtig", "right on the first try")}</div></div>
    <div class="hl"><span class="lab">${esc(s.de)}</span>${sum}</div>
    ${miss.length ? `<button class="btn primary" id="skMiss">${L(`Die ${miss.length} schweren nochmal`, `The ${miss.length} hard ones again`)}</button>` : ""}
    ${nx ? `<button class="btn ${miss.length ? "petrol" : "primary"}" id="skNx" style="margin-top:8px">${L("Nächster Satz", "Next sentence")}</button>` : ""}
    <button class="btn ghost" id="skRe" style="margin-top:8px">${L("Diesen Satz nochmal", "This sentence again")}</button>
    <button class="btn ghost" id="skBackHub" style="margin-top:8px">${L("Zum Satzkreis", "Back to Satzkreis")}</button>
    ${own ? `<button class="btn ghost" id="skDel" style="margin-top:8px">${L("Diesen Satz löschen", "Delete this sentence")}</button>` : ""}`;
  shell(L("Geschafft", "Done"), body, { back: "Satzkreis", backTo: "aktiv" });
  $("#back").onclick = () => skHub();
  const m = $("#skMiss"); if (m) m.onclick = () => skStart(s.id, miss);
  const n = $("#skNx"); if (n) n.onclick = () => skStart(nx);
  $("#skRe").onclick = () => skStart(s.id);
  $("#skBackHub").onclick = () => skHub();
  const del = $("#skDel"); let armed = false;
  if (del) del.onclick = () => {
    if (!armed) { armed = true; del.textContent = L("Nochmal tippen zum Löschen", "Tap again to delete"); del.classList.add("bad"); return; }
    const k = skDB(); k.own = k.own.filter(x => x.id !== s.id); delete k.res[s.id]; save();
    toast(L("Gelöscht", "Deleted")); skHub();
  };
}

/* =================================================================== YOUR OWN SENTENCES → CLAUDE */
const SK_MAXREQ = 6;
function skAtomSents() {
  if (typeof atomsReady === "function") atomsReady();
  const out = [];
  (DB.atoms || []).slice().reverse().forEach(a => (a.sents || []).forEach((x, si) => { const t = plain(x.de || "").trim(); if (!x.pend && t && t.split(/\s+/).length >= 3) out.push({ k: "a:" + a.id + ":" + si, t, en: x.en || "", grp: a.t }); }));
  return out;
}
function skPatSents() {
  if (typeof patsSorted !== "function") return [];
  const out = [];
  patsSorted().forEach(p => patSentences(p.id).forEach(({ a, si }) => { const x = a.sents[si]; const t = x && plain(x.de || "").trim(); if (t && !x.pend) out.push({ k: "p:" + p.id + ":" + a.id + ":" + si, t, en: x.en || "", grp: patLabel(p.id), pid: p.id }); }));
  return out;
}
function skPrompt(list) {
  const P = ["Ich übe Deutsch (Ziel: flüssig auf B1) mit dem Satzkreis: Ich nehme einen Satz und sage ihn immer wieder in einer neuen Form. Bitte bau für jeden Satz unten den ganzen Kreis.", ""];
  list.forEach((x, i) => P.push(`SATZ ${i + 1}: ${x.t}`));
  P.push("", "Regeln:",
    "- Wenn ein Satz einen Fehler hat, korrigiere ihn zuerst und nimm die korrigierte Form als Grundsatz (S:).",
    "- Der Inhalt bleibt gleich; ändere nur, was die Aufgabe verlangt (und was die Grammatik mitändern muss).",
    "- ADJ: ein anderes Adjektiv an einem Nomen. Stichwort = das neue Adjektiv in der Grundform (ohne Endung). Hat der Satz kein Adjektiv, setz eins vor ein Nomen.",
    "- FUT: Futur mit werden. MOD: mit Modalverb, Stichwort = das Modalverb im Infinitiv. VERG: Perfekt, Stichwort = die neue Zeitangabe (z. B. gestern), wenn nötig.",
    "- KONJ: Konjunktiv II (würde / wäre / hätte / könnte). NS: Stichwort = Satzanfang mit dass, wenn oder weil (z. B. „Ich glaube, dass“ oder „Weil ich müde bin,“). ZU: Stichwort = Satzanfang vor dem zu-Infinitiv (z. B. „Ich habe vor,“).",
    "- PASS: Passiv mit werden (ohne „von …“, wenn es natürlicher ist). Geht kein Passiv, lass PASS weg. IR: indirekte Rede, Stichwort = Satzanfang wie „Er sagt,“ oder „Sie sagt,“; Pronomen anpassen.",
    "- Gib nach „ / “ weitere richtige Varianten an (andere Wortstellung, mit oder ohne dass). Die erste Variante ist die beste.",
    "- Einfaches, natürliches Deutsch auf A2/B1-Niveau.");
  if (typeof shkLine === "function" && shkLine()) P.push("", shkLine());
  P.push("", `Schreib zuerst ganz kurz auf Englisch, was du korrigiert hast (wenn überhaupt). Schreib danach genau diesen Block${list.length > 1 ? ", jeder Satz mit seiner Nummer" : ""}:`,
    "SATZKREIS:", "SATZ 1",
    "S: (Grundsatz) | (englische Bedeutung)",
    "ADJ: (Stichwort) → (Satz) / (Variante) | (englisch)",
    "FUT: (Satz) | (englisch)",
    "MOD: (Stichwort) → (Satz) | (englisch)",
    "VERG: (Stichwort) → (Satz) / (Variante) | (englisch)",
    "KONJ: (Satz) / (Variante) | (englisch)",
    "NS: (Stichwort) → (Satz) | (englisch)",
    "ZU: (Stichwort) → (Satz) | (englisch)",
    "PASS: (Satz) / (Variante) | (englisch)",
    "IR: (Stichwort) → (Satz) / (Variante) | (englisch)",
    "(Beispiel:)",
    "(S: Ich kaufe heute ein neues Fahrrad. | I'm buying a new bike today.)",
    "(ADJ: billig → Ich kaufe heute ein billiges Fahrrad. | I'm buying a cheap bike today.)",
    "(VERG: gestern → Ich habe gestern ein neues Fahrrad gekauft. / Gestern habe ich ein neues Fahrrad gekauft. | I bought a new bike yesterday.)",
    "(IR: Er sagt, → Er sagt, er kaufe heute ein neues Fahrrad. / Er sagt, dass er heute ein neues Fahrrad kauft. | He says he's buying a new bike today.)");
  if (list.length > 1) P.push("SATZ 2", "(…)");
  return P.join("\n");
}
// read the SATZKREIS block: [{ n, de, en, steps }]
function skParse(raw) {
  const s = String(raw || "").replace(/\r/g, "").replace(/\*\*|__|`/g, "");
  const re = /^[ \t>#]*SATZKREIS\b[ \t]*:?[ \t]*$/gim; let m, at = -1;
  while ((m = re.exec(s))) at = m.index + m[0].length;
  const out = []; let cur = null;
  const unq = t => String(t || "").trim().replace(/^[„“"«(]+|[“”"»)]+$/g, "").trim();
  const isPh = t => /^\(.*\)$/.test(String(t).trim());
  (at >= 0 ? s.slice(at) : s).split("\n").forEach(rawL => {
    const l = rawL.replace(/^\s*>\s?/, "").replace(/^#+\s*/, "").replace(/^\s*[-–•*]\s*/, "").trim();
    if (!l || isPh(l)) return;
    let mm;
    if ((mm = l.match(/^SATZ\s*(\d+)\s*:?\s*$/i))) { cur = { n: +mm[1], de: "", en: "", steps: {} }; out.push(cur); return; }
    if ((mm = l.match(/^(S|ADJ|FUT|MOD|VERG|KONJ|NS|ZU|PASS|IR)\s*:\s*(.+)$/i))) {
      const code = mm[1].toUpperCase(); let rest = mm[2];
      if (!cur) { cur = { n: out.length + 1, de: "", en: "", steps: {} }; out.push(cur); }
      const bar = rest.split(/\s*\|\s*/); const en = unq(bar.slice(1).join(" | "));
      rest = bar[0];
      if (code === "S") { if (cur.de) { cur = { n: out.length + 1, de: "", en: "", steps: {} }; out.push(cur); } cur.de = unq(rest); cur.en = en; return; }
      let cue = "";
      const ix = rest.search(SM_ARROW);
      if (ix >= 0) { cue = unq(rest.slice(0, ix)); rest = rest.slice(ix).replace(SM_ARROW, ""); }
      const answers = rest.split(/\s+\/\s+/).map(unq).filter(a => a && !isPh(a) && /\s/.test(a));
      if (answers.length) cur.steps[code] = [cue, answers, en];
    }
  });
  return out.filter(x => x.de && Object.keys(x.steps).length >= 4);
}
let skSeq = 0;
function skAdd(pre) {
  recStop(); hush();
  const atomS = skAtomSents(), patS = skPatSents();
  const picked = new Set(pre || []);
  const grouped = (list, max) => {
    const g = new Map(); list.forEach(x => { if (!g.has(x.grp)) g.set(x.grp, []); g.get(x.grp).push(x); });
    return [...g.entries()].slice(0, max).map(([name, xs]) => `<details class="fold"${xs.some(x => picked.has(x.k)) ? " open" : ""}><summary>${esc(name)} (${xs.length})</summary><div class="in">${xs.map(x => `<label class="sk-pick"><input type="checkbox" data-k="${esc(x.k)}" ${picked.has(x.k) ? "checked" : ""}><span>${esc(x.t)}${x.en ? `<span class="muted small" style="display:block">${esc(x.en)}</span>` : ""}</span></label>`).join("")}</div></details>`).join("");
  };
  const body = `<p class="muted" style="margin-top:4px">${L(`Wähl bis zu ${SK_MAXREQ} Sätze. Claude korrigiert sie, wenn nötig, und baut für jeden den ganzen Kreis.`, `Pick up to ${SK_MAXREQ} sentences. Claude corrects them if needed and builds the whole circle for each.`)}</p>
    <div class="sec-h">${L("Eigene Sätze", "My own sentences")}</div>
    ${inputBox("sk", { rows: 3, ph: L("Ein Satz pro Zeile, sprechen oder tippen …", "One sentence per line, speak or type …") })}
    <div class="sec-h">${L("Aus deinen Fehlermustern", "From your mistake patterns")}</div>
    ${patS.length ? grouped(patS, 12) : `<p class="muted small" style="margin:0 2px">${L("Noch keine Fehlermuster.", "No mistake patterns yet.")}</p>`}
    <div class="sec-h">${L("Aus deinen Atomen", "From your atoms")}</div>
    ${atomS.length ? grouped(atomS, 10) : `<p class="muted small" style="margin:0 2px">${L("Noch keine Atome.", "No atoms yet.")}</p>`}
    <div class="cb" style="margin-top:14px">
    <div class="step"><span class="n">1</span><div class="b"><b>${L("An Claude senden", "Send to Claude")}</b> <span class="muted small" id="skCnt"></span>
      <button class="btn petrol" id="skCopy" style="margin-top:10px">${L("Kopieren", "Copy")}</button></div></div>
    <div class="step"><span class="n">2</span><div class="b"><b>${L("Antwort einfügen", "Paste the reply")}</b>
      <textarea class="ta2" id="skPaste" placeholder="${L("Claudes ganze Antwort hier einfügen", "Paste Claude's whole reply here")}"></textarea>
      <button class="btn primary" id="skUse">${L("In den Kreis", "Add to the circle")}</button></div></div></div>`;
  shell(L("Eigene Sätze", "My own sentences"), body, { back: "Satzkreis", backTo: "aktiv" });
  $("#back").onclick = () => skHub();
  const ta = bindInput("sk");
  const byK = new Map(atomS.concat(patS).map(x => [x.k, x]));
  // the request is built when you tap Copy; remember what went in so the reply can be matched to its source
  let sent = [];
  const current = () => {
    const typed = String(ta.value || "").split("\n").map(t => t.trim()).filter(t => t.split(/\s+/).length >= 2).map(t => ({ k: "", t, src: "own" }));
    const ticked = [...document.querySelectorAll(".sk-pick input:checked")].map(i => byK.get(i.dataset.k)).filter(Boolean).map(x => ({ k: x.k, t: x.t, src: x.pid ? "pat" : "atom", pid: x.pid || "" }));
    const seen = new Set(); return typed.concat(ticked).filter(x => { const n = dNorm(x.t); if (seen.has(n)) return false; seen.add(n); return true; });
  };
  const cnt = () => { const n = current().length, el = $("#skCnt"); if (el) el.textContent = n ? `· ${n} ${L(n === 1 ? "Satz" : "Sätze", n === 1 ? "sentence" : "sentences")}${n > SK_MAXREQ ? L(` (nur die ersten ${SK_MAXREQ})`, ` (only the first ${SK_MAXREQ})`) : ""}` : ""; };
  document.querySelectorAll(".sk-pick input").forEach(i => i.onchange = cnt);
  ta.addEventListener("input", cnt); cnt();
  $("#skCopy").onclick = () => {
    const list = current().slice(0, SK_MAXREQ);
    if (!list.length) { toast(L("Wähl zuerst einen Satz oder schreib einen.", "Pick or write a sentence first.")); return; }
    sent = list;
    copyText(skPrompt(list), ok => toast(ok ? L("Kopiert. Jetzt bei Claude einfügen.", "Copied. Now paste it to Claude.") : L("Kopieren ging nicht", "Couldn't copy")));
  };
  $("#skUse").onclick = () => {
    const got = skParse($("#skPaste").value);
    if (!got.length) { toast(L("Ich finde keinen Kreis. Bitte die ganze Antwort mit „SATZKREIS:“ einfügen.", "I can't find a circle. Please paste the whole reply with “SATZKREIS:”.")); return; }
    const k = skDB(), from = sent.length ? sent : current();
    const added = got.map((g, i) => {
      const src = from[(g.n || i + 1) - 1] || {};
      return { id: "o" + Date.now().toString(36) + (skSeq++).toString(36), de: g.de, en: g.en, steps: g.steps, src: src.src || "own", pid: src.pid || "", made: today() };
    });
    k.own = added.concat(k.own.filter(o => !added.some(a => dNorm(a.de) === dNorm(o.de))));
    draftSet("sk", ""); save();
    toast(L(`${added.length} ${added.length === 1 ? "Satz" : "Sätze"} im Kreis`, `${added.length} ${added.length === 1 ? "sentence" : "sentences"} added`));
    skStart(added[0].id);
  };
}
// from a mistake pattern page: its sentences already ticked
function skFromPat(pid) { const keys = skPatSents().filter(x => x.pid === pid).slice(0, SK_MAXREQ).map(x => x.k); SK_BACK = { label: L("Muster", "Pattern"), fn: () => patDetail(pid) }; skAdd(keys); }
