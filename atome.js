/* Atome v2: the Claude round trip, atoms, the hint ladder and the shared mistake-pattern list.
   Loaded after aktiv.js. Uses DB, save, shell, L, EN, esc, $, toast, today, addDays, shuffle,
   TTS, ICON from index.html and inputBox, bindInput, copyText, shareText, diffHtml, recStop,
   ATOM_INT, DEFAULT_TR, T from aktiv.js.

   Data
   DB.pats  = { id: { name, made, ev: [{ d, r }] } }   r = "ok" | "hint" | "fail"
   atom     = { id, t, k, task, cue, orig, corr, sents: [{ de, en, kw, fp: [patId], box }],
                tr, up, box, due, made, hist, ti, done, v: 2 }
   In sents[].de the corrected spots stand in [square brackets]. */

/* ---------- styles ---------- */
(function addAtomStyles() {
  const css = `
  .ladder{display:flex;gap:4px;margin:12px 0 4px}
  .ladder i{flex:1;height:6px;border-radius:99px;background:var(--surface-2)}
  .ladder i.on{background:var(--amber)} .ladder i.top{background:var(--bad)}
  .ladder i.cur{box-shadow:inset 0 0 0 2px var(--petrol-soft)} .ladder i.on.cur{box-shadow:none}
  .legend{margin:6px 2px 0;font-size:13.5px;line-height:1.9;color:var(--muted)}
  .legend span{border-radius:4px;padding:0 4px;font-weight:800}
  .legend .g{background:var(--good-tint);color:var(--good)} .legend .r{background:var(--bad-tint);color:var(--bad);text-decoration:line-through}
  .lad-l{display:flex;justify-content:space-between;font-size:12px;font-weight:800;color:var(--muted)}
  .hl{margin-top:10px;background:var(--surface);border-radius:var(--r-md);box-shadow:var(--shadow);padding:12px 14px}
  .hl .lab{font-size:11.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);display:block;margin-bottom:4px}
  .hl .en{font-size:18px;font-weight:700;line-height:1.35}
  .hl .kw{display:flex;flex-wrap:wrap;gap:6px}
  .hl .kw span{background:var(--amber-tint);border-radius:8px;padding:4px 9px;font-weight:800}
  .hl .gapS{font-size:18px;font-weight:700;line-height:1.6}
  .hl .gapS u{display:inline-block;min-width:44px;border-bottom:3px solid var(--amber);text-decoration:none;color:transparent}
  .hl .cloze{font-size:18px;font-weight:700;letter-spacing:.04em;line-height:1.6}
  .hl .tok.used{opacity:.35}
  .hl .tokens{justify-content:flex-start;margin-top:4px}
  .prev{margin-top:10px;font-size:14.5px;color:var(--muted);line-height:1.45}
  .prev b{color:var(--ink);font-weight:700}
  .gr{background:var(--surface);border-radius:var(--r-md);box-shadow:var(--shadow);padding:12px 14px;margin-top:10px}
  .gr .tgt{font-size:17px;font-weight:700;line-height:1.4;display:flex;gap:10px;justify-content:space-between;align-items:flex-start}
  .gr .tgt mark{background:var(--amber-tint);color:inherit;border-radius:4px;padding:0 2px}
  .gr .en2{color:var(--muted);font-size:14px;margin-top:2px}
  .g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:10px}
  .g3 button{padding:11px 4px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);font-size:13.5px;font-weight:800;line-height:1.2}
  .g3 button.on.ok{background:var(--good);border-color:var(--good);color:#fff}
  .g3 button.on.kn{background:var(--bad);border-color:var(--bad);color:#fff}
  .g3 button.on.nw{background:var(--amber);border-color:var(--amber);color:var(--amber-ink)}
  .pchips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
  .pchip{font-size:12.5px;font-weight:800;padding:5px 10px;border-radius:99px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);text-align:left}
  .pchip[aria-pressed="true"]{background:var(--petrol);border-color:var(--petrol);color:var(--on-petrol)}
  .pchip.st{cursor:default}
  .pick{margin-top:8px;background:var(--bg);border-radius:12px;padding:10px}
  .pick .tin{font-size:15px;font-weight:600;margin-top:8px}
  .scard{background:var(--surface);border-radius:var(--r-md);box-shadow:var(--shadow);padding:12px 14px;margin-top:10px}
  .scard.guess{border:2px solid var(--amber)}
  .scard .no{font-size:12px;font-weight:800;color:var(--muted);display:flex;justify-content:space-between;align-items:center}
  .scard .tin{font-size:15px;font-weight:600}
  .scard .ta2{min-height:60px;font-size:15.5px;font-weight:600}
  .gban{background:var(--amber-tint);border-radius:10px;padding:8px 10px;font-size:14px;margin:6px 0}
  .gban .row2{margin-top:8px}
  .pbar{display:flex;height:8px;border-radius:99px;overflow:hidden;background:var(--surface-2);margin-top:6px}
  .pbar i{display:block;height:100%}
  .pbar .o{background:var(--good)} .pbar .h{background:var(--amber)} .pbar .f{background:var(--bad)}
  .prow{display:block;width:100%;text-align:left;padding:12px 14px;border-bottom:1px solid var(--line)}
  .prow:last-child{border-bottom:none}
  .prow-w{display:flex;align-items:stretch;border-bottom:1px solid var(--line)} .prow-w:last-child{border-bottom:none}
  .prow-w .prow{border-bottom:none;flex:1;min-width:0}
  .pdet{flex:0 0 46px;font-size:26px;font-weight:700;color:var(--muted);border-left:1px solid var(--line)}
  .prow .top{display:flex;justify-content:space-between;gap:10px;font-weight:800;font-size:15px}
  .prow .top span{color:var(--muted);font-size:13px;white-space:nowrap}
  .prow .sub{font-size:12.5px;color:var(--muted);margin-top:4px}
  .sbox{font-size:11px;font-weight:800;border-radius:99px;padding:2px 7px;background:var(--surface-2);color:var(--muted);white-space:nowrap}
  .slist{margin-top:6px}
  .slist .s{padding:9px 0;border-top:1px solid var(--line)}
  .slist .s:first-child{border-top:none}
  .slist .s .de{display:flex;justify-content:space-between;gap:10px;font-weight:700}
  .slist .s .en{color:var(--muted);font-size:13.5px}
  .seg{display:flex;background:var(--surface-2);border-radius:99px;padding:3px;margin-top:12px}
  .seg button{flex:1;padding:8px 6px;border-radius:99px;font-weight:800;font-size:13.5px;color:var(--muted)}
  .seg button[aria-pressed="true"]{background:var(--surface);color:var(--ink);box-shadow:var(--shadow)}
  .g5{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-top:10px}
  .g5 button{padding:9px 2px 8px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);font-weight:800;line-height:1.15;display:flex;flex-direction:column;align-items:center;gap:2px}
  .g5 button b{font-size:18px} .g5 button span{font-size:11px;color:var(--muted);font-weight:800}
  .g5 button.on b,.g5 button.on span{color:#fff}
  .g5 button.on[data-g="1"]{background:var(--bad);border-color:var(--bad)}
  .g5 button.on[data-g="2"]{background:#d9733f;border-color:#d9733f}
  .g5 button.on[data-g="3"]{background:var(--amber);border-color:var(--amber)} .g5 button.on[data-g="3"] b,.g5 button.on[data-g="3"] span{color:var(--amber-ink)}
  .g5 button.on[data-g="4"]{background:var(--petrol-soft);border-color:var(--petrol-soft)}
  .g5 button.on[data-g="5"]{background:var(--good);border-color:var(--good)}
  .g5.g3{grid-template-columns:repeat(3,1fr)}
  .g5.g3 button.on[data-g="2"]{background:var(--amber);border-color:var(--amber)} .g5.g3 button.on[data-g="2"] b,.g5.g3 button.on[data-g="2"] span{color:var(--amber-ink)}
  .g5.g3 button.on[data-g="3"]{background:var(--good);border-color:var(--good)} .g5.g3 button.on[data-g="3"] b,.g5.g3 button.on[data-g="3"] span{color:#fff}
  .g5.picked button:not(.on){opacity:.45}
  .boxes{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:4px 0 6px}
  .boxes div{background:var(--surface);border-radius:12px;box-shadow:var(--shadow);padding:8px 4px;text-align:center;cursor:pointer}
  .boxes div:active{transform:scale(.96)}
  .bx-row{padding:11px 14px;border-bottom:1px solid var(--line);display:block;width:100%;text-align:left}
  .bx-row:last-child{border-bottom:none}
  .bx-row .de{font-weight:700;font-size:15.5px;line-height:1.4}
  .bx-row .en{color:var(--muted);font-size:13.5px;margin-top:2px}
  .bx-row .sub{display:flex;justify-content:space-between;gap:8px;font-size:12px;font-weight:700;color:var(--muted);margin-top:5px}
  .boxes b{display:block;font-size:17px;font-weight:800;font-variant-numeric:tabular-nums}
  .boxes span{font-size:11px;font-weight:800;color:var(--muted)}
  .boxes .full b{color:var(--bad)}
  .boxes i{display:block;height:4px;border-radius:99px;background:var(--surface-2);margin:5px 6px 0;overflow:hidden}
  .boxes i em{display:block;height:100%;background:var(--petrol-soft)}
  .boxes .full i em{background:var(--bad)}
  .up{margin-top:10px;background:var(--good-tint);border-radius:12px;padding:10px 12px;font-size:15px;white-space:pre-wrap}
  .up .lab{font-size:12px;font-weight:800;color:var(--good);text-transform:uppercase;letter-spacing:.05em;display:flex;justify-content:space-between;align-items:center;margin-bottom:4px}
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();

/* ---------- small helpers ---------- */
function fmtDay(d) { return d <= today() ? L("heute", "today") : d === addDays(today(), 1) ? L("morgen", "tomorrow") : new Date(d + "T12:00").toLocaleDateString(EN() ? "en-GB" : "de-DE", { day: "numeric", month: "short" }); }
const plain = s => String(s || "").replace(/[\[\]]/g, "");
const markedHtml = s => esc(String(s || "")).replace(/\[([^\]]*)\]/g, "<mark>$1</mark>");
const RUNGS = [null, ["Thema", "Topic"], ["Englisch", "English"], ["Stichwörter", "Key words"], ["Wortbank", "Word bank"], ["Lückensatz", "Gap sentence"], ["Lösung", "Answer"]];
const STOP = new Set(("der die das den dem des ein eine einen einem einer eines und oder aber denn sondern weil dass wenn als ob obwohl damit " +
  "ich du er sie es wir ihr mich dich sich mir dir uns euch ihn ihm ihnen mein meine meinen meinem meiner meines dein deine deinen deinem deiner " +
  "sein seine seinen seinem seiner ihre ihren ihrem ihrer unser unsere unseren unserem euer eure " +
  "in im ins an am ans auf aus bei beim mit nach von vom zu zum zur für über unter vor hinter neben zwischen durch gegen ohne um bis seit " +
  "nicht kein keine keinen keinem keiner noch schon auch sehr so ja nein doch nur mal dann da hier dort wie was wer wo wann warum " +
  "ist bin bist sind seid war warst waren wart hat habe hast haben habt hatte hatten wird werde wirst werden wurde " +
  "kann kannst können will willst wollen möchte möchtest möchten muss musst müssen soll sollst sollen darf darfst dürfen " +
  "man es gibt alle viel viele etwas nichts heute jetzt gern gerne").split(/\s+/));
const keyOf = w => w.toLowerCase().replace(/[.,!?;:"„“'()«»…–-]/g, "");

function splitSents(t) {
  return String(t || "").split(/\n+/).flatMap(line => line.split(/(?<=[.!?…])\s+(?=[A-ZÄÖÜ„"(\[])/))
    .map(s => s.replace(/^\s*(?:[-–•*]|\d+[.)])\s+/, "").trim()).filter(Boolean);
}
function autoKw(de) {
  const outside = String(de).replace(/\[[^\]]*\]/g, " ");
  const seen = new Set(), out = [];
  outside.split(/\s+/).forEach(w => { const k = keyOf(w), c = w.replace(/[.,!?;:"„“'()«»…]/g, ""); if (k.length >= 3 && !STOP.has(k) && !seen.has(k)) { seen.add(k); out.push(c); } });
  return out.sort((a, b) => a.localeCompare(b, "de")).slice(0, 5);
}
function kwList(s) { const k = String(s.kw || "").split(/\s*[·,;|]\s*/).map(x => x.trim()).filter(Boolean); return k.length ? k : autoKw(s.de); }
function gapHtml(de) {
  if (/\[[^\]]+\]/.test(de)) return `<div class="gapS">${esc(de).replace(/\[([^\]]*)\]/g, (m, x) => x.trim().split(/\s+/).map(() => "<u>____</u>").join(" "))}</div>`;
  return `<div class="cloze">${esc(String(de).split(/\s+/).map(w => w.replace(/[A-Za-zÄÖÜäöüß]+/, m => m[0] + "_".repeat(Math.max(0, m.length - 1)))).join("  "))}</div>`;
}

/* ---------- boxes: every sentence has its own box and due date; no box holds more than BOX_CAP ---------- */
const BOX_CAP = 13;
/* RATE: 1–5 labels, still used by Sag's schnell (fluency.js). ARATE: the 3 atom ratings */
const RATE = [null, ["Keine Ahnung", "No idea"], ["Schwer", "Hard"], ["Okay", "OK"], ["Gut", "Good"], ["Leicht", "Easy"]];
const ARATE = [null, ["Nochmal", "Again"], ["Okay", "OK"], ["Leicht", "Easy"]];
function allSents() { const out = []; DB.atoms.forEach(a => a.sents.forEach((x, si) => out.push({ a, s: x, si }))); return out; }
/* paused sentences keep their box number but don't sit in the box: they free their space */
function inBox(x, b) { return !x.wait && !x.paused && x.box === b; }
function boxCount(b, except) { let n = 0; DB.atoms.forEach(a => a.sents.forEach(x => { if (x !== except && inBox(x, b)) n++; })); return n; }
function waitingCount() { let n = 0; DB.atoms.forEach(a => a.sents.forEach(x => { if (x.wait && !x.paused) n++; })); return n; }
function pausedCount() { return DB.atoms.filter(a => a.paused).length; }
/* put a sentence into box b; if b is full, its strongest sentence (best last rating; on a tie, the one waiting longest) moves up one box to make room */
function place(x, b, depth) {
  x.wait = false; delete x.wb;
  if (b > 5) { x.box = 6; x.due = ""; return; }
  if (boxCount(b, x) >= BOX_CAP && (depth || 0) < 8) {
    const cand = allSents().filter(y => y.s !== x && inBox(y.s, b)).sort((p, q) => (q.s.last || 0) - (p.s.last || 0) || String(p.s.due || "").localeCompare(String(q.s.due || "")));
    if (cand.length) place(cand[0].s, b + 1, (depth || 0) + 1);
  }
  x.box = b; x.due = addDays(today(), ATOM_INT[b]);
}
/* waiting sentences go in when their box has room: new ones wait for box 1, resumed ones (x.wb) for their old box */
function admitWaiting() {
  const room = [0, 1, 2, 3, 4, 5].map(b => b ? BOX_CAP - boxCount(b) : 0);
  let changed = false;
  const wait = DB.atoms.filter(a => !a.paused).sort((p, q) => String(p.made || "").localeCompare(String(q.made || ""))).flatMap(a => a.sents.filter(x => x.wait && !x.paused).map(x => ({ a, x })));
  for (const w of wait) {
    const b = Math.max(1, Math.min(5, w.x.wb || 1)); if (room[b] <= 0) continue;
    w.x.wait = false; w.x.box = b;
    w.x.due = w.x.wb ? (w.x.due && w.x.due > today() ? w.x.due : today()) : w.a.made === today() ? addDays(today(), 1) : today();
    delete w.x.wb; room[b]--; changed = true;
  }
  return changed;
}
/* pause a whole atom: its sentences leave their boxes, so waiting sentences can take the space */
function pauseAtom(a) {
  a.paused = true;
  a.sents.forEach(x => { if (x.box >= 1 && x.box <= 5 || x.wait) x.paused = true; });
  admitWaiting(); DB.atoms.forEach(syncAtom); save();
}
/* resume: each sentence goes back to its old box if there's room, otherwise it waits for room in that box */
function resumeAtom(a) {
  delete a.paused;
  a.sents.forEach(x => {
    if (!x.paused) return; delete x.paused;
    if (x.wait) return;
    if (boxCount(x.box, x) >= BOX_CAP) { x.wb = x.box; x.wait = true; x.box = 0; }
    else if (!x.due || x.due < today()) x.due = today();
  });
  admitWaiting(); DB.atoms.forEach(syncAtom); save();
}
function isLive(x) { return !x.wait && !x.paused && x.box >= 1 && x.box <= 5; }
function syncAtom(a) {
  const live = a.sents.filter(isLive), waiting = a.sents.some(x => x.wait);
  if (a.paused) { a.done = false; a.box = -1; a.due = "9999-12-31"; return; }
  a.done = !live.length && !waiting && a.sents.length > 0 && a.sents.every(x => x.box >= 6);
  a.box = live.length ? Math.min(...live.map(x => x.box)) : waiting ? 0 : 5;
  const dues = live.filter(x => !x.pend).map(x => x.due).filter(Boolean).sort();
  a.due = dues[0] || "9999-12-31";
}
function dueSents(a) { const t = today(); return a.sents.map((x, i) => i).filter(i => { const x = a.sents[i]; return isLive(x) && !x.pend && x.due <= t; }); }
function atomsDue() { atomsReady(); return DB.atoms.filter(a => !a.done && dueSents(a).length); }
function stripGuess(t) { return String(t || "").replace(GUESS_RE, " ").replace(/\s+/g, " ").trim(); }
function boxLine(x) { return x.wait ? L("wartet", "waiting") : x.box >= 6 ? L("fertig", "done") : "Box " + x.box; }

/* ---------- shared mistake patterns ---------- */
function pNorm(s) { return String(s || "").toLowerCase().replace(/ß/g, "ss").replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/[^a-z0-9+]+/g, " ").trim(); }
function atomsReady() {
  if (!Array.isArray(DB.atoms)) DB.atoms = [];
  if (!DB.pats || typeof DB.pats !== "object") DB.pats = {};
  if (DB.atomMode !== "satz" && DB.atomMode !== "text") DB.atomMode = "satz";
  let changed = false;
  // shorter gaps (max 7 days): pull in sentences that were scheduled further out under the old 16/35-day gaps
  if (DB.atomInt !== ATOM_INT.join()) {
    const now = today();
    DB.atoms.forEach(a => (a.sents || []).forEach(x => { if (x.box >= 1 && x.box <= 5 && x.due && x.due > addDays(now, ATOM_INT[x.box])) x.due = addDays(now, ATOM_INT[x.box]); }));
    DB.atomInt = ATOM_INT.join(); changed = true;
  }
  DB.atoms.forEach(a => {
    if (a.v >= 2 && Array.isArray(a.sents)) return;
    const ids = (a.fp || []).map(n => patFind(n)).filter(Boolean);
    a.sents = splitSents(a.corr).map(de => ({ de, en: "", kw: "", fp: ids.slice(), box: a.box || 1 }));
    if (!a.sents.length) a.sents = [{ de: a.corr || "", en: "", kw: "", fp: ids.slice(), box: a.box || 1 }];
    a.tr = a.tr || []; a.up = a.up || ""; a.hist = a.hist || []; a.v = 2; delete a.fp; changed = true;
  });
  // v3: a due date per sentence, no leftover "(Guess:)", boxes capped
  const old = DB.atoms.filter(a => a.v < 3);
  if (old.length) {
    old.forEach(a => {
      a.sents.forEach(x => { x.de = stripGuess(x.de); x.last = x.last || 0; x.wait = false;
        if (a.done || x.box >= 6) { x.box = 6; x.due = ""; } else { x.box = Math.max(1, Math.min(5, x.box || 1)); x.due = a.due || today(); } });
      a.v = 3;
    });
    // box 1 too full: the newest sentences wait; boxes 2-5 too full: the strongest move up
    const b1 = allSents().filter(y => inBox(y.s, 1)).sort((p, q) => String(q.a.made || "").localeCompare(String(p.a.made || "")));
    b1.slice(0, Math.max(0, b1.length - BOX_CAP)).forEach(y => { y.s.wait = true; y.s.box = 0; y.s.due = ""; });
    for (let b = 2; b <= 5; b++) { let guard = 200; while (boxCount(b) > BOX_CAP && guard--) { const c = allSents().filter(y => inBox(y.s, b)).sort((p, q) => String(q.s.due).localeCompare(String(p.s.due)))[0]; place(c.s, b + 1); } }
    changed = true;
  }
  // 3 ratings instead of 5: old 1-2 -> 1 Again, 3 -> 2 OK, 4-5 -> 3 Easy
  if (DB.atomRate !== 3) {
    DB.atoms.forEach(a => (a.sents || []).forEach(x => { if (x.last) x.last = x.last <= 2 ? 1 : x.last === 3 ? 2 : 3; }));
    DB.atomRate = 3; changed = true;
  }
  // smaller boxes (BOX_CAP): when a box is too full, its strongest sentences move up one box
  if (DB.atomCap !== BOX_CAP) {
    for (let b = 1; b <= 5; b++) {
      let guard = 500;
      while (boxCount(b) > BOX_CAP && guard--) {
        const c = allSents().filter(y => inBox(y.s, b)).sort((p, q) => (q.s.last || 0) - (p.s.last || 0) || String(q.s.due || "").localeCompare(String(p.s.due || "")))[0];
        place(c.s, b + 1, 8);
      }
    }
    DB.atomCap = BOX_CAP; changed = true;
  }
  if (admitWaiting()) changed = true;
  DB.atoms.forEach(syncAtom);
  if (changed) save();
}
function patFind(name, noCreate, en, rung) {
  const n = pNorm(name); if (!n) return null;
  const setR = id => { if (rung != null && rung >= 0 && rung <= 5) DB.pats[id].rung = rung; };
  for (const id in DB.pats) if (pNorm(DB.pats[id].name) === n) { if (en && !DB.pats[id].en) DB.pats[id].en = en; setR(id); return id; }
  if (noCreate) return null;
  const id = "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  DB.pats[id] = { name: String(name).trim(), made: today(), ev: [] };
  if (en) DB.pats[id].en = en;
  setR(id);
  return id;
}
function patName(id) { return DB.pats[id] ? DB.pats[id].name : ""; }
function patLabel(id) { const p = DB.pats[id]; return p ? (EN() && p.en ? p.en : p.name) : ""; }
function patEvent(id, r) { const p = DB.pats[id]; if (!p) return; p.ev.push({ d: today(), r }); if (p.ev.length > 200) p.ev = p.ev.slice(-200); }
function patStats(id) {
  const p = DB.pats[id], ev = p ? p.ev.slice(-12) : [];
  const o = ev.filter(e => e.r === "ok").length, h = ev.filter(e => e.r === "hint").length, f = ev.filter(e => e.r === "fail").length, n = ev.length;
  const atoms = DB.atoms.filter(a => a.sents.some(s => s.fp.includes(id)));
  return { o, h, f, n, score: n ? (o + h * 0.5) / n : -1, atoms: atoms.length, act: atoms.filter(a => !a.done).length };
}
function patsSorted() {
  return Object.keys(DB.pats).map(id => Object.assign({ id, name: DB.pats[id].name, label: patLabel(id) }, patStats(id))).filter(p => p.atoms || p.n)
    .sort((a, b) => (a.n ? 0 : 1) - (b.n ? 0 : 1) || a.score - b.score || b.atoms - a.atoms);
}
function patBar(p) { return p.n ? `<div class="pbar"><i class="o" style="width:${p.o / p.n * 100}%"></i><i class="h" style="width:${p.h / p.n * 100}%"></i><i class="f" style="width:${p.f / p.n * 100}%"></i></div>` : `<div class="pbar"></div>`; }
function patLine(p) { return p.n ? L(`${Math.round(p.score * 100)} % · ${p.o} ✓ · ${p.h} mit Hilfe · ${p.f} ✗`, `${Math.round(p.score * 100)}% · ${p.o} ✓ · ${p.h} with hints · ${p.f} ✗`) : L("noch nicht geübt", "not practised yet"); }
function atomPats(a) { const s = new Set(); a.sents.forEach(x => x.fp.forEach(id => { if (DB.pats[id]) s.add(id); })); return [...s]; }

/* ---------- the request for Claude ---------- */
function claudePrompt(ctx) {
  atomsReady();
  const known = patsSorted().map(p => p.name).filter(Boolean).slice(0, 25);
  const P = [];
  P.push("Bitte korrigiere meinen deutschen Text. Mein Ziel: flüssig Deutsch sprechen und schreiben (B1).");
  P.push("Art: " + ctx.kindDe + (ctx.title ? " – " + ctx.title : ""));
  if (ctx.spoken) P.push("Ich habe gesprochen. Der Text kommt aus der Spracherkennung: offensichtliche Erkennungsfehler (z. B. falsche Großschreibung oder fehlende Satzzeichen) bitte nicht als meine Fehler zählen. Wenn du raten musst, was ich gemeint habe, markiere den Satz mit (?).");
  if (ctx.dialog) P.push("Es ist ein Gespräch. Korrigiere nur meine Sätze (Ich:).");
  if (ctx.task) P.push("Aufgabe: " + ctx.task);
  if (known.length) P.push("Meine bekannten Fehlermuster (benutze genau diese Namen, wenn eins passt): " + known.join("; "));
  if (shkLine()) P.push(shkLine());
  P.push("", "---", ctx.text.trim(), "---", "");
  P.push("Erkläre die wichtigsten Korrekturen kurz auf Englisch. Schreib danach genau diesen Block:");
  P.push("KORREKTUR:");
  P.push(ctx.dialog ? "(nur meine Sätze, korrigiert, so nah wie möglich an meinem Original)" : "(mein Text korrigiert, so nah wie möglich an meinem Original)");
  P.push("SÄTZE:");
  P.push("1. (korrigierter Satz mit den korrigierten Stellen in [eckigen Klammern]) | (englische Bedeutung) | (2–4 Stichwörter in der Grundform, ohne die korrigierten Stellen)");
  P.push("(ein Satz pro Zeile, nummeriert; geratene Sätze mit (?) am Ende des deutschen Satzes)");
  P.push("FEHLERMUSTER:");
  P.push("- (ein Muster pro Zeile: deutscher Name | englischer Name | Stufe (Satznummern), z. B. „Verb an Position 2 | Verb in second position | 2 (Sätze 1, 3)“)");
  P.push(LADDER_PROMPT);
  P.push("UMFORMEN:");
  P.push("- (3 kurze Aufgaben zum Umformen für spätere Wiederholungen, z. B. „im Perfekt“ oder „aus Sicht von Anna“)");
  P.push("B1-VERSION:");
  P.push("(derselbe Inhalt eine Stufe besser, natürlich und auf B1-Niveau)");
  satzmusterPromptLines(P);
  if (ctx.spTask && typeof spPhPromptLines === "function") spPhPromptLines(P, ctx.spTask.id);
  P.push("TITEL:");
  P.push("(ein kurzer deutscher Titel für den Text, 2–4 Wörter)");
  return P.join("\n");
}

/* ---------- reading Claude's reply ---------- */
const GUESS_RE = /\s*\((?:\?|guess(?:ed)?|vermutung|geraten)\s*:?\)\s*/gi;
function takeGuess(s) { let g = false; const t = String(s).replace(GUESS_RE, () => { g = true; return " "; }).replace(/\s+/g, " ").trim(); return { t, g }; }
function parseNums(t) {
  const out = new Set();
  String(t).replace(/(\d+)\s*[–-]\s*(\d+)/g, (m, a, b) => { for (let i = +a; i <= +b && i - a < 40; i++) out.add(i); return " "; })
    .replace(/\d+/g, m => { out.add(+m); return " "; });
  return [...out];
}
function parseClaude(raw) {
  const s = String(raw || "").replace(/\r/g, "").replace(/\*\*|__/g, "").split("\n").filter(l => !/^\s*```/.test(l)).join("\n");
  const re = /^[ \t>#]*(KORREKTUR|SÄTZE|SAETZE|ENGLISCH|FEHLERMUSTER|SATZMUSTER|MUSTER|UMFORMEN|B1[- ]VERSION|PHRASEN|TITEL)\b[ \t]*:?[ \t]*/gim;
  const marks = []; let m;
  while ((m = re.exec(s))) marks.push({ k: m[1].toUpperCase().replace("SAETZE", "SÄTZE").replace("B1 VERSION", "B1-VERSION"), start: m.index, body: m.index + m[0].length });
  // the last KORREKTUR wins (a quoted prompt may contain one too); without one, the first SÄTZE
  let k0 = -1; marks.forEach((mk, i) => { if (mk.k === "KORREKTUR") k0 = i; });
  if (k0 < 0) marks.forEach((mk, i) => { if (mk.k === "SÄTZE") k0 = i; });
  if (k0 < 0) return null;
  const use = marks.slice(k0), out = {};
  use.forEach((mk, i) => { const end = i + 1 < use.length ? use[i + 1].start : s.length; if (!(mk.k in out)) out[mk.k] = s.slice(mk.body, end).trim(); });
  const isPh = t => /^\([\s\S]*\)$/.test(String(t || "").trim());
  const lines = t => String(t || "").split("\n").map(x => x.replace(/^\s*>\s?/, "").trim()).filter(x => x && !isPh(x));
  const list = t => lines(t).map(x => x.replace(/^\s*(?:[-–•*]|\d+[.)])\s*/, "").trim()).filter(Boolean);
  let sents = [];
  if (out["SÄTZE"] && !isPh(out["SÄTZE"])) {
    lines(out["SÄTZE"]).forEach(l => {
      const parts = l.replace(/^\s*(?:\d+[.)]|[-–•*])\s*/, "").split(/\s+\|\s+|\s*\|\s*/);
      const g = takeGuess(parts[0] || ""); if (!g.t) return;
      sents.push({ de: g.t, en: (parts[1] || "").trim(), kw: (parts[2] || "").trim(), g: g.g });
    });
  }
  const korr = out.KORREKTUR && !isPh(out.KORREKTUR) ? lines(out.KORREKTUR).join("\n") : "";
  if (!sents.length && korr) {
    const en = list(out.ENGLISCH);
    sents = splitSents(korr).map(x => { const g = takeGuess(x); return { de: g.t, en: "", kw: "", g: g.g }; }).filter(x => x.de);
    if (en.length === sents.length) sents.forEach((x, i) => x.en = en[i]);
  }
  if (!sents.length) return null;
  const fp = list(out.FEHLERMUSTER).map(x => {
    const mm = x.match(/\s*\(([^()]*\d[^()]*)\)\s*$/);
    const nums = mm ? parseNums(mm[1]).filter(n => n >= 1 && n <= sents.length) : [];
    let name = (mm ? x.slice(0, mm.index) : x).trim(), en = "";
    if (/^[„“"].*[“”"]$/.test(name)) name = name.slice(1, -1).trim();
    const bar = name.split(/\s+\|\s+|\s*\|\s*/);
    let rung = null;
    if (bar.length > 1) {
      name = bar[0].trim();
      const rest = bar.slice(1).map(t => t.trim()).filter(t => { const m = t.match(/^(?:stufe|step|leiter)?\s*([0-5])$/i); if (m && rung == null) { rung = +m[1]; return false; } return true; });
      en = rest.join(" ").trim();
    }
    return { name, en, nums, rung };
  }).filter(x => x.name);
  const up = out["B1-VERSION"] && !isPh(out["B1-VERSION"]) ? lines(out["B1-VERSION"]).join("\n") : "";
  const title = out.TITEL && !isPh(out.TITEL) ? lines(out.TITEL)[0].replace(/^[„“"]|[“”"]$/g, "").trim() : "";
  return { sents, fp, hasFp: "FEHLERMUSTER" in out, tr: list(out.UMFORMEN), up, title, muster: list(out.MUSTER), pm: out.SATZMUSTER ? smParse(out.SATZMUSTER) : [], phr: out.PHRASEN && typeof spPhParse === "function" ? spPhParse(out.PHRASEN) : [], corr: korr ? plain(takeGuess(korr).t) : sents.map(x => plain(x.de)).join(" ") };
}

/* ---------- the atom editor (after a correction, and for "Bearbeiten") ---------- */
/* st = { t, sents:[{de,en,kw,g,pn:[names]}], pats:[names], tr:[], up } */
const PAT_EN = {}, PAT_RUNG = {};
/* the word-order ladder (natural order of German word order): every mistake pattern gets a step, 0 = not word order */
const LADDER_PROMPT = "(Stufe = Wortstellungs-Leiter: 1 einfache Sätze, Subjekt–Verb–Objekt · 2 etwas anderes vorne, Verb bleibt auf Position 2 · 3 Perfekt: Partizip ans Ende · 4 Modalverb oder trennbares Verb: zweiter Teil ans Ende · 5 Nebensatz mit weil, dass, wenn …: Verb ganz ans Ende · 0 keine Wortstellung, z. B. Endungen, Artikel, Kasus, Wortwahl)";
function stateFromParse(p, title) {
  const names = p.fp.map(x => x.name);
  p.fp.forEach(x => { if (x.en) PAT_EN[pNorm(x.name)] = x.en; if (x.rung != null) PAT_RUNG[pNorm(x.name)] = x.rung; });
  return {
    t: title || p.title || autoTitle(p.sents), pm: p.pm || [], tr: p.tr.slice(), up: p.up || "", pats: names.slice(),
    sents: p.sents.map((s, i) => ({ de: s.de, o: plain(s.de), en: s.en, kw: s.kw, g: !!s.g, pn: p.fp.filter(f => !f.nums.length || f.nums.includes(i + 1)).map(f => f.name) }))
  };
}
function autoTitle(sents) {
  const w = plain((sents[0] || {}).de || "").replace(/[.,!?;:"„“]/g, "").split(/\s+/).filter(Boolean);
  return w.length ? w.slice(0, 4).join(" ") + (w.length > 4 ? " …" : "") : "";
}
function stateFromAtom(a) {
  const pats = atomPats(a).map(patName);
  return { t: a.t, tr: (a.tr || []).slice(), up: a.up || "", pats, sents: a.sents.map(s => ({ de: s.de, en: s.en, kw: s.kw, g: false, pend: s.pend || "", pn: s.fp.map(patName).filter(Boolean), box: s.box, due: s.due, last: s.last, wait: s.wait, paused: s.paused, wb: s.wb })) };
}

function atomEditor(host, st, opt) {
  const open = {};
  const draw = () => {
    const guesses = st.sents.filter(s => s.g).length;
    host.innerHTML = `
      <label class="lab2" for="edT">${L("Titel", "Title")}</label><input class="tin" id="edT" value="${esc(st.t)}">
      <p class="muted small" style="margin:12px 2px 0">${guesses ? L(`Prüf kurz, ob das Englisch stimmt. Bei ${guesses === 1 ? "einem Satz" : guesses + " Sätzen"} musste Claude raten: Sag, ob es stimmt.`, `Check the English is what you meant. Claude had to guess ${guesses === 1 ? "one sentence" : guesses + " sentences"}: say whether it's right.`) : L("Prüf kurz, ob das Englisch stimmt. So wirst du später abgefragt: Englisch sehen, Deutsch sagen.", "Check the English is what you meant. That's how you'll be tested later: see the English, say the German.")}</p>
      ${st.sents.map((s, i) => `<div class="scard ${s.g ? "guess" : ""}">
        <div class="no"><span>${i + 1}</span>${s.g ? "" : `<button class="pchip" data-ed="${i}">${open[i] ? L("Fertig", "Done") : L("Ändern", "Change")}</button>`}</div>
        ${open[i] ? `<textarea class="ta2" data-f="de" data-i="${i}" aria-label="${L("Deutscher Satz", "German sentence")}">${esc(s.de)}</textarea>
          <input class="tin" data-f="en" data-i="${i}" value="${esc(s.en)}" placeholder="${L("Englische Bedeutung", "English meaning")}">
          <button class="pchip" data-del="${i}" style="margin-top:8px">${L("Satz löschen", "Delete sentence")}</button>`
        : `<div style="font-size:17px;font-weight:700;line-height:1.4">${esc(plain(s.de))}</div>${s.en ? `<div class="muted" style="margin-top:2px">${esc(s.en)}</div>` : ""}`}
        ${s.g ? `<div class="gban"><b>${L("Geraten. Meintest du das?", "Guessed. Is this what you meant?")}</b>
          ${s.no ? `<p class="muted small" style="margin:6px 0 0">${L("Ändere nur, was falsch ist: das Deutsche, das Englische oder beides.", "Just fix what's wrong: the German, the English, or both.")}</p>
            <label class="lab2">${L("Deutsch", "German")}</label><textarea class="ta2" data-f="de" data-i="${i}" aria-label="${L("Deutscher Satz", "German sentence")}">${esc(s.de)}</textarea>
            <label class="lab2">${L("Englisch", "English")}</label><input class="tin" data-f="en" data-i="${i}" value="${esc(s.en)}" aria-label="${L("Englische Bedeutung", "English meaning")}">
            <div class="row2"><button class="btn ghost" data-fix="${i}">${L("So speichern", "Save as is")}</button><button class="btn petrol" data-keep="${i}">${L("Claude prüfen lassen", "Have Claude check")}</button></div>
            <button class="pchip" data-back="${i}" style="margin-top:8px">${L("Doch, es stimmte", "Actually, it was right")}</button>`
          : `<div class="row2"><button class="btn petrol" data-ok="${i}">${L("Ja, stimmt", "Yes, right")}</button><button class="btn ghost" data-no="${i}">${L("Nein", "No")}</button></div>`}</div>` : ""}
        ${s.pend && !s.g ? `<div class="gban">${L("Wird von Claude geprüft: ", "Claude will check: ")}<b>${esc(s.pend)}</b></div>` : ""}
      </div>`).join("")}
      <button class="btn primary" id="edSave">${esc(opt.saveLabel)}</button>
      ${opt.cancel ? `<button class="btn ghost" id="edCancel" style="margin-top:8px">${L("Abbrechen", "Cancel")}</button>` : ""}`;
    host.querySelectorAll("[data-f]").forEach(el => el.addEventListener("input", () => { st.sents[+el.dataset.i][el.dataset.f] = el.value; }));
    $("#edT", host).addEventListener("input", e => { st.t = e.target.value; });
    const redo = () => { const y = window.scrollY; draw(); window.scrollTo(0, y); };
    host.querySelectorAll("[data-ed]").forEach(b => b.onclick = () => { const i = +b.dataset.ed; open[i] = !open[i]; redo(); });
    host.querySelectorAll("[data-ok]").forEach(b => b.onclick = () => { const s = st.sents[+b.dataset.ok]; s.g = false; s.no = false; s.pend = ""; redo(); });
    // "No" on a guessed sentence: the German and the English come up filled in, so only the wrong part needs fixing
    host.querySelectorAll("[data-no]").forEach(b => b.onclick = () => { const s = st.sents[+b.dataset.no]; s.no = true; s.de0 = s.de; s.en0 = s.en || ""; s.de = stripGuess(s.de); redo(); const t = host.querySelector(`[data-f="de"][data-i="${b.dataset.no}"]`); if (t) t.focus(); });
    host.querySelectorAll("[data-back]").forEach(b => b.onclick = () => { const s = st.sents[+b.dataset.back]; if (s.de0 != null) { s.de = s.de0; s.en = s.en0; } s.no = false; s.pend = ""; redo(); });
    const changed = s => { const de = stripGuess(s.de).replace(/\s+/g, " ").trim(), en = (s.en || "").trim(); return { de, en, deCh: de !== stripGuess(s.de0 || "").replace(/\s+/g, " ").trim(), enCh: en !== (s.en0 || "").trim() }; };
    host.querySelectorAll("[data-fix]").forEach(b => b.onclick = () => { const s = st.sents[+b.dataset.fix], c = changed(s); if (!c.de) { toast(L("Der deutsche Satz fehlt.", "The German sentence is missing.")); return; } s.de = c.de; s.en = c.en; s.g = false; s.no = false; s.pend = ""; redo(); });
    host.querySelectorAll("[data-keep]").forEach(b => b.onclick = () => { const s = st.sents[+b.dataset.keep], c = changed(s); if (!c.deCh && !c.enCh) { toast(L("Ändere zuerst, was falsch ist.", "First change what's wrong.")); return; } s.de = c.de || stripGuess(s.de0 || ""); s.en = c.en; s.pend = c.enCh && c.en ? c.en : c.de; s.g = false; s.no = false; redo(); });
    let armed = -1;
    host.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { const i = +b.dataset.del; if (armed !== i) { armed = i; b.textContent = L("Wirklich?", "Sure?"); return; } st.sents.splice(i, 1); delete open[i]; redo(); });
    if (opt.cancel) $("#edCancel", host).onclick = opt.cancel;
    $("#edSave", host).onclick = () => {
      st.sents.forEach(s => { s.de = s.de.replace(/\s+/g, " ").trim(); });
      const real = st.sents.filter(s => s.de);
      if (!real.length) { toast(L("Es fehlt mindestens ein Satz.", "At least one sentence is needed.")); return; }
      const gi = st.sents.findIndex(s => s.de && s.g);
      if (gi >= 0) { toast(L("Sag zuerst bei den geratenen Sätzen, ob sie stimmen.", "First say whether the guessed sentences are right.")); const c = host.querySelectorAll(".scard")[gi]; if (c) c.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
      if (!st.t.trim()) st.t = autoTitle(real);
      opt.onSave(Object.assign({}, st, { sents: real }));
    };
  };
  draw();
}

function buildSents(st, oldSents) {
  return st.sents.map((s, i) => {
    const o = s.box != null ? s : oldSents && oldSents[i] ? oldSents[i] : null;
    const x = {
      de: stripGuess(s.de), en: (s.en || "").trim(), kw: (s.kw || "").trim(),
      fp: [...new Set(s.pn.filter(n => st.pats.some(p => pNorm(p) === pNorm(n))).map(n => patFind(n, false, PAT_EN[pNorm(n)], PAT_RUNG[pNorm(n)])))].filter(Boolean),
      box: o ? o.box : 0, due: o ? o.due || "" : "", last: o ? o.last || 0 : 0, wait: o ? !!o.wait : true, paused: o ? !!o.paused : false,
      pend: (s.pend || "").trim()
    };
    if (!x.pend) delete x.pend;
    if (!x.paused) delete x.paused;
    if (o && o.wb) x.wb = o.wb;
    if (s.o != null && !x.pend && plain(x.de) !== s.o) x.chk = true;
    return x;
  });
}

function newAtomFrom(st, ctx) {
  atomsReady();
  const sents = buildSents(st);
  st.pats.forEach(n => patFind(n, false, PAT_EN[pNorm(n)], PAT_RUNG[pNorm(n)]));
  const a = { id: "a" + Date.now().toString(36), t: st.t.trim() || ctx.title || L("Mein Text", "My text"), k: ctx.kindKey || "frei", task: ctx.task || "", cue: ctx.cue || "", orig: ctx.text || "",
    corr: sents.map(s => plain(s.de)).join(" "), sents, tr: st.tr, up: st.up, pm: smStamp(st.pm || []), box: 0, due: "9999-12-31", made: today(), hist: [], ti: 0, done: false, v: 3 };
  DB.atoms.push(a); admitWaiting(); syncAtom(a); save();
  return a;
}
function savedNote(host, a) {
  const w = a.sents.filter(x => x.wait).length;
  host.innerHTML = `<div class="fb good"><b>${L("Gespeichert.", "Saved.")}</b> ${w === a.sents.length ? L(`„${esc(a.t)}“ ist ein Atom mit ${a.sents.length} Sätzen. Box 1 ist voll: Die Sätze warten, bis Platz ist.`, `“${esc(a.t)}” is an atom with ${a.sents.length} sentences. Box 1 is full, so they wait until there's room.`) : w ? L(`„${esc(a.t)}“ ist ein Atom mit ${a.sents.length} Sätzen. ${a.sents.length - w} kommen morgen dran, ${w} warten auf Platz in Box 1.`, `“${esc(a.t)}” is an atom with ${a.sents.length} sentences. ${a.sents.length - w} come up tomorrow, ${w} wait for room in box 1.`) : L(`„${esc(a.t)}“ ist jetzt ein Atom mit ${a.sents.length} Sätzen. Erste Wiederholung: morgen.`, `“${esc(a.t)}” is now an atom with ${a.sents.length} sentences. First review: tomorrow.`)}</div><div id="fixHost"></div><button class="btn petrol" id="toAtoms">${L("Zu meinen Atomen", "Go to my atoms")}</button>`;
  fixBlock($("#fixHost", host), a, () => savedNote(host, a));
  $("#toAtoms").onclick = () => atomsHub();
}

/* turn the B1 version into the atom: its sentences replace the old ones and start fresh in box 1.
   They wait for Claude (English, keywords, patterns …) before they come up in reviews. */
function promoteUp(a) {
  const de = splitSents(a.up || "");
  if (!de.length) return false;
  a.upPats = [...new Set(atomPats(a).map(patName).filter(Boolean).concat(a.upPats || []))];
  a.sents = de.map(d => { const x = { de: d, en: "", kw: "", fp: [], box: 0, due: "", last: 0, wait: true, pend: plain(d) }; if (a.paused) x.paused = true; return x; });
  a.corr = de.map(plain).join(" ");
  a.up = ""; a.upOld = false; a.tr = []; a.pm = []; a.fromUp = true; a.done = false;
  admitWaiting(); DB.atoms.forEach(syncAtom); save();
  return true;
}
function pendingOf(a) { return a.sents.map((s, i) => i).filter(i => a.sents[i].pend); }
function checkOf(a) { return a.sents.map((s, i) => i).filter(i => a.sents[i].pend || a.sents[i].chk); }
function needsClaude(a) { return checkOf(a).length > 0 || !!a.upOld; }
function fixPrompt(a) {
  const todo = checkOf(a), known = patsSorted().map(p => p.name).filter(Boolean).slice(0, 25), P = [];
  P.push(`Ich arbeite an meinem deutschen Text „${a.t}“ (Ziel B1). Bitte bring alles zu diesem Text auf den neuesten Stand.`);
  if (a.fromUp) P.push("Diese Sätze waren die B1-Version meines alten Texts und sind jetzt mein neuer Text. Lass sie genau so und korrigiere nur echte Fehler. Gib zu jedem Satz die englische Bedeutung und Stichwörter.");
  else if (todo.length) P.push("Prüf die markierten Sätze und schreib jeden richtig auf Deutsch, so nah wie möglich an meiner Version. Bei „Ich meinte“ musstest du vorher raten: schreib, was ich wirklich sagen wollte. Sätze ohne Markierung bleiben genau so.");
  else P.push("Die Sätze bleiben genau so. Erstelle alles andere passend zu diesen Sätzen neu.");
  P.push("", "Mein ganzer Text im Moment:");
  a.sents.forEach((x, i) => P.push(`${i + 1}. ${a.fromUp ? plain(x.de) : x.pend ? `Geraten: ${plain(x.de)} — Ich meinte: ${x.pend}` : x.chk ? `Von mir geändert: ${plain(x.de)}` : plain(x.de)}`));
  P.push("");
  if ((a.orig || "").trim()) P.push("Was ich ursprünglich geschrieben oder gesagt habe (für meine echten Fehler):", a.orig.trim(), "");
  const old = atomPats(a).map(id => `${patName(id)} (Sätze ${a.sents.map((x, i) => x.fp.includes(id) ? i + 1 : 0).filter(Boolean).join(", ")})`);
  if (old.length) P.push("Bisherige Fehlermuster (behalte nur, was noch stimmt): " + old.join("; "), "");
  if (a.fromUp && (a.upPats || []).length) P.push("Fehlermuster aus meinem alten Text (ordne sie den neuen Sätzen zu, wo diese Grammatik vorkommt): " + a.upPats.join("; "), "");
  if (known.length) P.push("Meine bekannten Fehlermuster (benutze genau diese Namen, wenn eins passt): " + known.join("; "), "");
  if (shkLine()) P.push(shkLine(), "");
  P.push("Antworte am Ende mit genau diesen Blöcken, in dieser Reihenfolge und ohne Text danach:");
  P.push("SÄTZE:", "1. (Satz, korrigierte Stellen in [eckigen Klammern]) | (englische Bedeutung) | (2–4 Stichwörter in der Grundform, ohne die korrigierten Stellen)", `(genau ${a.sents.length} Zeilen, gleiche Nummern und Reihenfolge wie oben)`);
  P.push("FEHLERMUSTER:", "- (ein Muster pro Zeile: deutscher Name | englischer Name | Stufe (Satznummern))", LADDER_PROMPT);
  P.push("UMFORMEN:", "- (3 kurze Aufgaben zum Umformen für spätere Wiederholungen, passend zu den neuen Sätzen)");
  P.push("B1-VERSION:", a.fromUp ? "(der ganze Text noch eine Stufe höher: natürlich, gutes B1, gern mit etwas reicheren Verbindungen und Wörtern)" : "(der ganze Text mit den neuen Sätzen, eine Stufe besser, natürlich und auf B1-Niveau)");
  satzmusterPromptLines(P);
  return P.join("\n");
}
function fixBlock(host, a, after, opt) {
  if (!host) return;
  opt = opt || {};
  const todo = checkOf(a), pend = pendingOf(a), manual = !needsClaude(a);
  if (manual && !opt.allow) { host.innerHTML = ""; return; }
  if (manual && !opt.open) {
    host.innerHTML = `<button class="btn ghost" id="fxOpen">${L("Mit Claude aktualisieren", "Update with Claude")}</button>`;
    $("#fxOpen", host).onclick = () => fixBlock(host, a, after, { allow: true, open: true });
    return;
  }
  const rest = L("Claude bringt auch Fehlermuster, Umformen, B1-Version und Satzmuster auf den neuesten Stand, in einem Schritt.", "Claude also updates the mistake patterns, Umformen, B1 version and pattern drills, in one step.");
  const what = a.fromUp ? L("Deine B1-Version ist jetzt das Atom. Claude gibt dazu Englisch, Stichwörter, Fehlermuster, Umformen, eine neue B1-Version (noch eine Stufe höher) und Satzmuster, in einem Schritt. Bis dahin kommen die neuen Sätze nicht in deine Wiederholung.", "Your B1 version is now the atom. Claude adds the English, keywords, mistake patterns, Umformen, a new B1 version (one more step up) and pattern drills, in one step. Until then the new sentences stay out of your reviews.")
    : pend.length ? L(`${pend.length === 1 ? "1 geratener Satz wartet" : pend.length + " geratene Sätze warten"} auf Claude. Bis dahin kommen sie nicht in deine Wiederholung.`, `${pend.length === 1 ? "1 guessed sentence is" : pend.length + " guessed sentences are"} waiting for Claude. Until then they stay out of your reviews.`) + " " + rest
    : todo.length ? L(`Du hast ${todo.length === 1 ? "einen Satz" : todo.length + " Sätze"} geändert.`, `You changed ${todo.length === 1 ? "a sentence" : todo.length + " sentences"}.`) + " " + rest
    : manual ? L("Deine Sätze bleiben gleich. Claude macht Fehlermuster, Umformen, B1-Version und Satzmuster neu. Der Fortschritt bei den alten Satzmustern geht dabei verloren, deine Boxen bleiben.", "Your sentences stay the same. Claude remakes the mistake patterns, Umformen, B1 version and pattern drills. Progress on the old pattern drills is lost, your boxes stay.")
    : L("Die B1-Version passt nicht mehr zu deinen Sätzen.", "The B1 version no longer matches your sentences.") + " " + rest;
  host.innerHTML = `<div class="cb"><h3>${manual ? L("Mit Claude aktualisieren", "Update with Claude") : L("Von Claude prüfen lassen", "Check with Claude")}</h3>
    <div class="muted small">${what}</div>
    <div class="step"><span class="n">1</span><div class="b"><button class="btn petrol" id="fxCopy" style="margin-top:0">${L("Anfrage kopieren", "Copy the request")}</button></div></div>
    <div class="step"><span class="n">2</span><div class="b"><textarea class="ta2" id="fxPaste" style="margin-top:0" placeholder="${L("Claudes Antwort hier einfügen", "Paste Claude's reply here")}"></textarea><button class="btn primary" id="fxGo">${L("Übernehmen", "Use it")}</button>
    ${pend.length ? "" : `<button class="btn ghost" id="fxSkip" style="margin-top:8px">${manual ? L("Abbrechen", "Cancel") : L("Nicht nötig", "Not needed")}</button>`}</div></div></div>`;
  const p = fixPrompt(a);
  $("#fxCopy", host).onclick = () => { if (!shareText(p)) copyText(p, ok => toast(ok ? L("Kopiert. Jetzt bei Claude einfügen.", "Copied. Now paste it to Claude.") : L("Kopieren ging nicht", "Couldn't copy"))); };
  const sk = $("#fxSkip", host); if (sk) sk.onclick = () => { a.sents.forEach(x => delete x.chk); a.upOld = false; save(); after(); };
  $("#fxGo", host).onclick = () => {
    const raw = $("#fxPaste", host).value;
    const r = parseClaude(raw) || { sents: [], up: "", fp: [], tr: [], pm: [] };
    if (!r.up) { const m = String(raw).replace(/\*\*|__/g, "").match(/B1[- ]VERSION\s*:?\s*([\s\S]+)$/i); if (m) r.up = m[1].split("\n").map(x => x.trim()).filter(x => x && !/^```/.test(x)).join(" "); }
    const whole = r.sents.length === a.sents.length;
    if (todo.length && !whole) { toast(L(`Ich brauche genau ${a.sents.length} Sätze. Bitte die ganze Antwort einfügen.`, `I need exactly ${a.sents.length} sentences. Please paste the whole reply.`)); return; }
    if (!todo.length && !r.up && !r.hasFp && !r.pm.length) { toast(L("Ich finde die Blöcke nicht. Bitte die ganze Antwort einfügen.", "I can't find the blocks. Please paste the whole reply.")); return; }
    todo.forEach(i => { const s = a.sents[i], x = r.sents[i]; const changed = plain(x.de) !== plain(s.de); s.de = x.de; s.en = x.en || s.en; s.kw = x.kw || s.kw; delete s.pend; delete s.chk; if (changed && isLive(s)) { place(s, 1); s.last = 0; } else if (changed && s.paused && s.box >= 1 && s.box <= 5) { s.box = 1; s.last = 0; } });
    if (r.hasFp) a.sents.forEach((s, i) => { s.fp = [...new Set(r.fp.filter(f => !f.nums.length || f.nums.includes(i + 1)).map(f => patFind(f.name, false, f.en, f.rung)))].filter(Boolean); });
    if (r.tr.length) a.tr = r.tr.slice();
    if (r.pm.length) a.pm = smStamp(r.pm);
    a.corr = a.sents.map(x => plain(x.de)).join(" ");
    if (r.up) { a.up = r.up; a.upOld = false; }
    delete a.fromUp; delete a.upPats;
    admitWaiting(); DB.atoms.forEach(syncAtom);
    save(); toast(L("Übernommen", "Done")); after();
  };
}

/* ---------- the Claude block on task screens ---------- */
/* ctx: {kindDe, kindKey, title, task, text, spoken, dialog, cue, onSaved} */
function claudeBlock(ctx, host) {
  atomsReady();
  const prompt = claudePrompt(ctx);
  host.innerHTML = `<div class="cb"><h3>${L("Korrektur von Claude", "Correction from Claude")}</h3>
    <div class="muted small">${L("Die App kann nicht selbst korrigieren. So geht's in zwei Schritten:", "The app can't correct you by itself. It takes two steps:")}</div>
    <div class="step"><span class="n">1</span><div class="b"><b>${L("An Claude senden", "Send to Claude")}</b><div class="muted small">${L("Kopiere die fertige Anfrage und füge sie in einen Chat mit Claude ein.", "Copy the ready-made request and paste it into a chat with Claude.")}</div>
      <button class="btn petrol" id="cbCopy" style="margin-top:10px">${L("Kopieren", "Copy")}</button></div></div>
    <div class="step"><span class="n">2</span><div class="b"><b>${L("Antwort einfügen", "Paste the reply")}</b><div class="muted small">${L("Kopiere Claudes ganze Antwort und füge sie hier ein.", "Copy Claude's whole reply and paste it here.")}</div>
      <textarea class="ta2" id="cbPaste" placeholder="${L("Claudes Antwort hier einfügen", "Paste Claude's reply here")}"></textarea>
      <button class="btn primary" id="cbRead">${L("Korrektur übernehmen", "Use this correction")}</button>
      <button class="btn ghost" id="cbSelf" style="margin-top:8px">${L("Ohne Claude: selbst korrigieren", "Without Claude: correct it myself")}</button></div></div>
    <div id="cbPh"></div>
    <div id="cbOut"></div></div>`;
  $("#cbCopy").onclick = () => copyText(prompt, ok => toast(ok ? L("Kopiert. Jetzt bei Claude einfügen.", "Copied. Now paste it to Claude.") : L("Kopieren ging nicht", "Couldn't copy")));
  const out = $("#cbOut");
  const edit = (st, fromClaude) => {
    out.innerHTML = `<div class="sec-h">${L("Dein neues Atom", "Your new atom")}</div>${fromClaude ? "" : `<p class="muted small">${L("Schreib die richtige Version selbst auf, setz deine korrigierten Stellen in [eckige Klammern] und notiere deine Fehlermuster.", "Write the correct version yourself, put your corrected spots in [square brackets] and note your mistake patterns.")}</p>`}<div id="cbEd"></div>`;
    atomEditor($("#cbEd"), st, { saveLabel: L("Als Atom speichern", "Save as an atom"), note: L("Morgen kommt das Atom zum ersten Mal dran. Du baust es dann Satz für Satz neu, mit Hinweisen, wenn du sie brauchst.", "The atom first comes up tomorrow. You rebuild it sentence by sentence, with hints when you need them."),
      onSave: s => { const a = newAtomFrom(s, ctx); if (ctx.onSaved) ctx.onSaved(a); save(); savedNote(out, a); } });
  };
  $("#cbRead").onclick = () => {
    const p = parseClaude($("#cbPaste").value);
    if (!p) { toast(L("Ich finde den Block „KORREKTUR:“ nicht. Bitte die ganze Antwort einfügen.", "I can't find the “KORREKTUR:” block. Please paste the whole reply.")); return; }
    edit(stateFromParse(p, ctx.title), true);
    if (ctx.spTask && p.phr && p.phr.length) spPhPicker($("#cbPh"), ctx.spTask, p.phr);
  };
  $("#cbSelf").onclick = () => {
    const base = ctx.dialog ? ctx.text.split("\n").filter(l => /^Ich:/.test(l)).map(l => l.replace(/^Ich:\s*/, "")).join("\n") : ctx.text;
    edit({ t: ctx.title || "", tr: [], up: "", pats: [], sents: splitSents(base).map(de => ({ de, en: "", kw: "", g: false, pn: [] })) }, false);
  };
}

/* ---------- paste a reply from any chat ---------- */
function pasteImport() {
  recStop(); atomsReady();
  const body = `<p class="muted" style="margin-top:4px">${L("Du hast direkt im Chat mit Claude geschrieben? Füge Claudes Antwort hier ein. Die App macht daraus ein Atom.", "Wrote straight into a chat with Claude? Paste Claude's reply here and the app turns it into an atom.")}</p>
    <label class="lab2" for="piT">${L("Titel", "Title")}</label><input class="tin" id="piT" placeholder="${L("z. B. Stell dich vor", "e.g. Introduce yourself")}">
    <div class="lab2">${L("Art", "Type")}</div><div class="seg" id="piK"><button data-k="sw" aria-pressed="true">${L("Geschrieben", "Written")}</button><button data-k="sp" aria-pressed="false">${L("Gesprochen", "Spoken")}</button></div>
    <label class="lab2" for="piO">${L("Dein Original (optional)", "Your original (optional)")}</label><textarea class="ta2" id="piO"></textarea>
    <label class="lab2" for="piP">${L("Claudes Antwort", "Claude's reply")}</label><textarea class="ta2" id="piP" style="min-height:150px" placeholder="${L("Ganze Antwort mit KORREKTUR: einfügen", "Paste the whole reply with KORREKTUR:")}"></textarea>
    <button class="btn primary" id="piGo">${L("Weiter", "Next")}</button>
    <div id="piOut"></div>`;
  shell(L("Antwort einfügen", "Paste a reply"), body, { back: L("Atome", "Atoms"), backTo: "aktiv" });
  $("#back").onclick = () => atomsHub();
  let kind = "sw";
  document.querySelectorAll("#piK button").forEach(b => b.onclick = () => { kind = b.dataset.k; document.querySelectorAll("#piK button").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  $("#piGo").onclick = () => {
    const p = parseClaude($("#piP").value);
    if (!p) { toast(L("Ich finde den Block „KORREKTUR:“ nicht. Bitte die ganze Antwort einfügen.", "I can't find the “KORREKTUR:” block. Please paste the whole reply.")); return; }
    const out = $("#piOut"), ctx = { kindKey: kind, title: $("#piT").value.trim(), text: $("#piO").value.trim() };
    out.innerHTML = `<div class="sec-h">${L("Dein neues Atom", "Your new atom")}</div><div id="piEd"></div>`;
    atomEditor($("#piEd"), stateFromParse(p, ctx.title), { saveLabel: L("Als Atom speichern", "Save as an atom"), onSave: s => { const a = newAtomFrom(s, ctx); savedNote(out, a); } });
    out.scrollIntoView({ behavior: "smooth", block: "start" });
  };
}

/* =================================================================== ATOMS HUB */
function atomById(id) { return DB.atoms.find(a => a.id === id); }
function atomsHub() {
  recStop(); atomsReady();
  const due = atomsDue(), act = DB.atoms.filter(a => !a.done).sort((a, b) => a.due < b.due ? -1 : 1), grad = DB.atoms.filter(a => a.done);
  const pats = patsSorted(), weak = pats.find(p => p.n && p.score < 1 && p.atoms);
  const row = a => { const dn = dueSents(a).length; return `<button class="li" data-at="${a.id}"><span class="tx"><span class="d">${esc(a.t)}</span><span class="e">${needsClaude(a) ? L("von Claude prüfen lassen · ", "check with Claude · ") : ""}${a.done ? L("abgeschlossen", "graduated") : a.paused ? L(`pausiert · ${a.sents.length} Sätze`, `paused · ${a.sents.length} sentences`) : a.box === 0 ? L(`${a.sents.length} Sätze warten auf Platz`, `${a.sents.length} sentences waiting for room`) : dn ? L(`${dn} von ${a.sents.length} Sätzen fällig`, `${dn} of ${a.sents.length} sentences due`) : L(`${a.sents.length} Sätze · nächste ${fmtDay(a.due)}`, `${a.sents.length} sentences · next ${fmtDay(a.due)}`)}</span></span>${a.done ? `<span class="badge ok">✓</span>` : a.paused ? `<span class="badge">⏸</span>` : dn ? `<span class="badge due">${dn}</span>` : a.box === 0 ? `<span class="badge">…</span>` : `<span class="badge">${a.box}</span>`}</button>`; };
  const dueN = due.reduce((n, a) => n + dueSents(a).length, 0), waitN = waitingCount();
  const boxes = [1, 2, 3, 4, 5].map(b => { const n = boxCount(b); return `<div class="${n >= BOX_CAP ? "full" : ""}" data-box="${b}" role="button" tabindex="0"><b>${n}</b><span>Box ${b}</span><i><em style="width:${Math.min(100, n / BOX_CAP * 100)}%"></em></i></div>`; }).join("");
  const body = `<div class="boxes">${boxes}</div>
    <p class="muted small" style="margin:0 2px 10px">${L(`Höchstens ${BOX_CAP} Sätze pro Box.`, `At most ${BOX_CAP} sentences per box.`)}${waitN ? " " + L(`${waitN} Sätze warten auf Platz.`, `${waitN} sentences are waiting for room.`) : ""}${pausedCount() ? " " + L(`${pausedCount()} ${pausedCount() === 1 ? "Atom pausiert" : "Atome pausiert"}.`, `${pausedCount()} ${pausedCount() === 1 ? "atom" : "atoms"} paused.`) : ""}</p>
    <button class="hero" id="rev" ${dueN ? "" : "disabled"}><span class="ic">${dueN}</span><span><span class="tt">${L("Wiederholen", "Review")}</span><span class="ss">${dueN ? L(`${dueN} Sätze aus ${due.length} Atomen.`, `${dueN} sentences from ${due.length} atoms.`) : L("Heute ist nichts fällig.", "Nothing is due today.")}</span></span></button>
    <button class="hero alt" id="drill"><span class="ic">✦</span><span><span class="tt">${L("Gemischt üben", "Mixed practice")}</span><span class="ss">${L("Lücke, Auswahl, Satzbau, Umformen mit deinen Sätzen", "Gap, choice, word order and transform with your sentences")}</span></span></button>
    <button class="hero ghosty" id="smHub"><span class="ic">⇄</span><span><span class="tt">${L("Satzmuster", "Pattern drills")}</span><span class="ss">${smCount() ? L(`${smCount()} Muster: ein Teil wechselt, du sagst den ganzen Satz`, `${smCount()} patterns: one part changes, you say the whole sentence`) : L("Ein Teil wechselt, du sagst den ganzen Satz", "One part changes, you say the whole sentence")}</span></span></button>
    ${weak ? `<button class="hero alt" id="weak"><span class="ic">!</span><span><span class="tt">${L("Schwächstes Muster üben", "Practise your weakest pattern")}</span><span class="ss">${esc(weak.label)} · ${Math.round(weak.score * 100)} %</span></span></button>` : ""}
    <div class="seg" id="mode"><button data-m="satz" aria-pressed="${DB.atomMode === "satz"}">${L("Satz für Satz", "Sentence by sentence")}</button><button data-m="text" aria-pressed="${DB.atomMode === "text"}">${L("Ganzer Text", "Whole text")}</button></div>
    <div class="menu" style="margin-top:12px">
      ${missingEn().n ? `<button class="item" id="mEn"><span class="ic">EN</span><span class="tx"><span class="tt">${L("Englisch ergänzen", "Add the English")}</span><span class="ss">${L(`${missingEn().n} Sätze oder Muster ohne Englisch`, `${missingEn().n} sentences or patterns have no English`)}</span></span></button>` : ""}
      <button class="item" id="mPats"><span class="ic">${pats.length || "0"}</span><span class="tx"><span class="tt">${L("Meine Fehlermuster", "My mistake patterns")}</span><span class="ss">${pats.length ? L("Was klappt, was nur mit Hilfe, was noch nicht", "What works, what needs hints, what doesn't yet") : L("Kommen mit deinem ersten Atom", "They arrive with your first atom")}</span></span></button>
      <button class="item" id="new"><span class="ic">+</span><span class="tx"><span class="tt">${L("Neues Atom", "New atom")}</span><span class="ss">${L("Schreiben oder sprechen, korrigieren lassen, speichern.", "Write or speak, get corrected, save.")}</span></span></button>
      <button class="item" id="paste"><span class="ic">⇩</span><span class="tx"><span class="tt">${L("Claude-Antwort einfügen", "Paste a Claude reply")}</span><span class="ss">${L("Für Texte, die du direkt im Chat geschrieben hast", "For texts you wrote straight into a chat")}</span></span></button>
    </div>
    ${act.length ? `<div class="sec-h">${L("Aktive Atome", "Active atoms")}</div><div class="list">${act.map(row).join("")}</div>` : `<p class="empty">${L("Noch keine Atome. Jeder Text, den du korrigieren lässt, kann ein Atom werden.", "No atoms yet. Any text you get corrected can become an atom.")}</p>`}
    ${grad.length ? `<details class="fold"><summary>${L("Abgeschlossen", "Graduated")} (${grad.length})</summary><div class="in"><div class="list">${grad.map(row).join("")}</div></div></details>` : ""}
    <details class="fold"><summary>${L("So funktionieren Atome", "How atoms work")}</summary><div class="in small">
      <p style="margin-top:0">${L("Ein Atom ist ein eigener, korrigierter Text. Jeder Satz hat seine eigene Box. Wiederholt wird nach 1, 2, 3, 5 und 7 Tagen. Länger als eine Woche wartet kein Satz.", "An atom is one of your own corrected texts. Every sentence has its own box. Reviews come after 1, 2, 3, 5 and 7 days. No sentence waits longer than a week.")}</p>
      <p>${L("Du siehst die englische Bedeutung und sagst den Satz auf Deutsch. Hängst du fest, holst du dir Hinweise: Stichwörter, dann eine Wortbank, dann einen Lückensatz, am Ende die Lösung. Die Hinweise verraten nie die Grammatik, die du übst.", "You see the English meaning and say the sentence in German. If you're stuck, take hints: key words, then a word bank, then a gap sentence, and finally the answer. Hints never give away the grammar you're practising.")}</p>
      <p>${L("Danach bewertest du jeden Satz: 1 Nochmal (zurück in Box 1), 2 Okay (bleibt in seiner Box), 3 Leicht (eine Box höher). Jeder Satz kommt einzeln wieder, wenn er fällig ist.", "Then you rate each sentence: 1 Again (back to box 1), 2 OK (stays in its box), 3 Easy (up one box). Each sentence comes back on its own when it's due.")}</p>
      <p style="margin-bottom:0">${L(`Keine Box hat mehr als ${BOX_CAP} Sätze. Ist eine Box voll, rückt ihr stärkster Satz eine Box höher. Neue Sätze warten, bis in Box 1 Platz ist. Nach Box 5 ist ein Satz fertig. Ein pausiertes Atom macht seine Plätze frei und kommt beim Fortsetzen in seine alten Boxen zurück (oder wartet, bis dort Platz ist).`, `No box holds more than ${BOX_CAP} sentences. When a box is full, its strongest sentence moves up one box. New sentences wait until box 1 has room. After box 5 a sentence is done. A paused atom frees its space and goes back to its old boxes when you resume it (or waits until there's room).`)}</p></div></details>`;
  shell(L("Atome", "Atoms"), body, { back: L("Aktiv", "Active"), backTo: "aktiv", redraw: atomsHub });
  $("#rev").onclick = () => { if (dueN) startAtomReview(due.map(a => a.id)); };
  $("#drill").onclick = () => drillHub();
  $("#smHub").onclick = () => smHub();
  document.querySelectorAll(".boxes [data-box]").forEach(el => el.onclick = () => boxView(+el.dataset.box));
  const w = $("#weak"); if (w) w.onclick = () => patSmGo(weak.id, atomsHub);
  document.querySelectorAll("#mode button").forEach(b => b.onclick = () => { DB.atomMode = b.dataset.m; save(); document.querySelectorAll("#mode button").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  $("#mPats").onclick = () => patsHub();
  const mEn = $("#mEn"); if (mEn) mEn.onclick = () => enFill();
  $("#new").onclick = () => freeWrite();
  $("#paste").onclick = () => pasteImport();
  document.querySelectorAll("[data-at]").forEach(b => b.onclick = () => atomDetail(b.dataset.at));
}

function atomDetail(id, editing) {
  recStop(); atomsReady();
  const a = atomById(id); if (!a) { atomsHub(); return; }
  if (editing) {
    shell(a.t, `<div id="adEd"></div>`, { back: L("Atom", "Atom"), backTo: "aktiv", redraw: () => atomDetail(id, true) });
    $("#back").onclick = () => atomDetail(id);
    atomEditor($("#adEd"), stateFromAtom(a), { saveLabel: L("Speichern", "Save"), cancel: () => atomDetail(id),
      onSave: s => { s.pats.forEach(n => patFind(n)); a.t = s.t.trim() || a.t; const oldDe = a.sents.map(x => plain(x.de)); const oldChk = a.sents.map(x => !!x.chk); a.sents = buildSents(s, a.sents); a.sents.forEach((x, i) => { if (!x.pend && (oldChk[i] || oldDe[i] !== plain(x.de))) x.chk = true; }); const before = oldDe.join(" "); a.corr = a.sents.map(x => plain(x.de)).join(" "); a.tr = s.tr; if (s.up !== a.up) { a.up = s.up; a.upOld = false; } else if (a.up && a.corr !== before) a.upOld = true; admitWaiting(); DB.atoms.forEach(syncAtom); save(); toast(L("Gespeichert", "Saved")); atomDetail(id); } });
    return;
  }
  const hist = a.hist.slice(-8).map(h => `${fmtDay(h.d)}: ${typeof h.ok === "boolean" ? (h.ok ? "✓" : "✗") : `${h.ok}/${h.n}`}`).join(" · ");
  const body = `<div class="sit"><span class="lab">${a.done ? L("Abgeschlossen", "Graduated") : a.paused ? L("Pausiert: kommt nicht in deine Wiederholungen", "Paused: stays out of your reviews") : a.box === 0 ? L("Wartet auf Platz in Box 1", "Waiting for room in box 1") : L(`Nächste Wiederholung ${fmtDay(a.due)}`, `Next review ${fmtDay(a.due)}`)}</span></div>
    <div class="sec-h">${L("Sätze", "Sentences")}</div>
    <div class="hl"><div class="slist">${a.sents.map(s => `<div class="s"><div class="de"><span>${markedHtml(s.de)}</span><span class="sbox">${a.paused && s.paused ? "⏸ " : ""}${boxLine(s)}</span></div>${s.en ? `<div class="en">${esc(s.en)}</div>` : ""}${s.pend ? `<div class="en" style="color:var(--amber)">${L("wartet auf Claude", "waiting for Claude")}</div>` : s.chk ? `<div class="en" style="color:var(--amber)">${L("geändert, noch nicht geprüft", "changed, not checked yet")}</div>` : ""}</div>`).join("")}</div></div>
    <div id="fixHost"></div>
    ${TTS ? `<button class="btn ghost" data-say="${esc(a.corr)}">${L("Ganzen Text anhören", "Play the whole text")}</button>` : ""}
    ${a.up ? `<div class="up"><div class="lab"><span>${L("Eine Stufe höher (B1)", "One step up (B1)")}</span>${TTS ? `<button class="spk" data-say="${esc(a.up)}">${ICON.spk}</button>` : ""}</div>${esc(a.up)}<button class="btn ghost" id="upMake" style="margin-top:10px">${L("Als Atom übernehmen", "Make this the atom")}</button></div>` : ""}
    <div id="mp3Host"></div>
    ${hist ? `<p class="muted small">${hist}</p>` : ""}
    ${a.sents.some(x => isLive(x) && !x.pend) ? `<button class="btn primary" id="now">${L("Jetzt wiederholen", "Review now")}</button>` : ""}
    ${a.done ? "" : `<button class="btn ${a.paused ? "primary" : "ghost"}" id="pz">${a.paused ? L("Fortsetzen", "Resume") : L("Pausieren", "Pause")}</button>`}
    ${typeof sdForAtom === "function" && a.sents.some(x => !x.pend) ? `<button class="btn petrol" id="sdA">${L("Dieses Atom laut sprechen", "Speak this atom out loud")}</button>` : ""}
    <button class="btn petrol" id="drA">${L("Dieses Atom gemischt üben", "Mixed practice for this atom")}</button>
    <button class="btn ghost" id="smA">${(a.pm || []).length ? L(`Satzmuster üben (${a.pm.length})`, `Pattern drills (${a.pm.length})`) : L("Satzmuster von Claude holen", "Get pattern drills from Claude")}</button>
    <div class="row2"><button class="btn ghost" id="edit">${L("Bearbeiten", "Edit")}</button><button class="btn ghost" id="del">${L("Löschen", "Delete")}</button></div>`;
  shell(a.t, body, { back: L("Atome", "Atoms"), backTo: "aktiv", redraw: () => atomDetail(id) });
  $("#back").onclick = () => atomsHub();
  fixBlock($("#fixHost"), a, () => atomDetail(id), { allow: true });
  if (typeof mp3Block === "function") mp3Block($("#mp3Host"), a);

  const nw = $("#now"); if (nw) nw.onclick = () => startAtomReview([id], true);
  const pz = $("#pz"); if (pz) pz.onclick = () => { if (a.paused) { resumeAtom(a); toast(a.box === 0 ? L("Fortgesetzt. Die Boxen sind voll: die Sätze warten auf Platz.", "Resumed. The boxes are full, so the sentences wait for room.") : L("Fortgesetzt", "Resumed")); } else { pauseAtom(a); toast(L("Pausiert", "Paused")); } atomDetail(id); };
  $("#drA").onclick = () => drillHub(id);
  const sdA = $("#sdA"); if (sdA) sdA.onclick = () => sdForAtom(id);
  $("#smA").onclick = () => (a.pm || []).length ? smHub(id) : smFetch([id], () => atomDetail(id));
  $("#edit").onclick = () => atomDetail(id, true);
  const um = $("#upMake");
  if (um) { let arm = false; um.onclick = () => {
    if (!arm) { arm = true; um.textContent = L("Sicher? Deine alten Sätze werden ersetzt, Neustart in Box 1. Nochmal tippen.", "Sure? Your old sentences are replaced and start again in box 1. Tap again."); um.classList.add("bad"); return; }
    if (promoteUp(a)) { toast(L("Die B1-Version ist jetzt das Atom", "The B1 version is now the atom")); atomDetail(id); const f = $("#fixHost"); if (f) f.scrollIntoView({ behavior: "smooth", block: "start" }); }
  }; }
  let armed = false;
  $("#del").onclick = e => { if (!armed) { armed = true; e.target.textContent = L("Nochmal tippen zum Löschen", "Tap again to delete"); e.target.classList.add("bad"); return; } DB.atoms = DB.atoms.filter(x => x.id !== id); save(); if (typeof vnDelAtom === "function") vnDelAtom(id); toast(L("Gelöscht", "Deleted")); atomsHub(); };
}

/* =================================================================== PATTERNS */
function patsHub() {
  recStop(); atomsReady();
  const pats = patsSorted();
  const body = `<p class="muted" style="margin-top:4px">${L("Tippe ein Muster an und übe es mit Satzmustern: Ein Teil wechselt, du sagst den ganzen Satz. Grün = richtig, gelb = nur mit Hilfe, rot = Fehler kam wieder. Die schwächsten stehen oben. › zeigt Details.", "Tap a pattern to practise it with swap drills: one part changes, you say the whole sentence. Green = right, amber = only with help, red = the mistake came back. The weakest are at the top. › shows details.")}</p>
    ${pats.length ? `<div class="hl" style="padding:0">${pats.map(p => `<div class="prow-w"><button class="prow" data-p="${p.id}"><div class="top"><b>${esc(p.label)}</b><span>${patPm(p.id).length ? "⇄ " + L("üben", "practise") : L("Satzmuster holen", "get drills")}</span></div>${patBar(p)}<div class="sub">${patLine(p)} · ${L(`${p.atoms} ${p.atoms === 1 ? "Atom" : "Atome"}`, `${p.atoms} ${p.atoms === 1 ? "atom" : "atoms"}`)}</div></button><button class="pdet" data-pd="${p.id}" aria-label="${L("Details", "Details")}">›</button></div>`).join("")}</div>
    ${patsWithoutSm().length > 1 ? `<button class="btn ghost" id="psAll" style="margin-top:10px">${L(`Satzmuster für ${Math.min(6, patsWithoutSm().length)} Fehlermuster auf einmal holen`, `Get swap drills for ${Math.min(6, patsWithoutSm().length)} mistake patterns at once`)}</button>` : ""}`
      : `<p class="empty">${L("Noch keine Muster. Sie kommen mit deinem ersten korrigierten Text.", "No patterns yet. They arrive with your first corrected text.")}</p>`}`;
  shell(L("Fehlermuster", "Mistake patterns"), body, { back: L("Atome", "Atoms"), backTo: "aktiv", redraw: patsHub });
  $("#back").onclick = () => atomsHub();
  document.querySelectorAll("[data-p]").forEach(b => b.onclick = () => patSmGo(b.dataset.p, patsHub));
  document.querySelectorAll("[data-pd]").forEach(b => b.onclick = () => patDetail(b.dataset.pd));
  const pa = $("#psAll"); if (pa) pa.onclick = () => patSmFetch(patsWithoutSm().slice(0, 6), patsHub);
}
function patSentences(id) { const out = []; DB.atoms.forEach(a => a.sents.forEach((s, si) => { if (s.fp.includes(id)) out.push({ a, si }); })); return out; }
function patDetail(id) {
  recStop(); atomsReady();
  const p = DB.pats[id]; if (!p) { patsHub(); return; }
  const st = Object.assign({ id, name: p.name }, patStats(id)), list = patSentences(id);
  const others = Object.keys(DB.pats).filter(x => x !== id).sort((a, b) => patName(a).localeCompare(patName(b), "de"));
  const body = `<div class="hl"><span class="lab">${L("Letzte 12 Versuche", "Last 12 attempts")}</span>${patBar(st)}<div class="sub muted small" style="margin-top:6px">${patLine(st)}</div></div>
    <button class="btn primary" id="smGo">${patPm(id).length ? L(`Mit Satzmustern üben (${patPm(id).length})`, `Practise with swap drills (${patPm(id).length})`) : L("Satzmuster von Claude holen", "Get swap drills from Claude")}</button>
    ${patPm(id).length ? `<button class="btn ghost" id="smMoreP" style="margin-top:8px">${L("Mehr Satzmuster von Claude holen", "Get more swap drills from Claude")}</button>` : ""}
    ${typeof skFromPat === "function" ? `<button class="btn ghost" id="skP" ${list.length ? "" : "disabled"} style="margin-top:8px">${L("Im Satzkreis üben (alle Formen)", "Practise in Satzkreis (all forms)")}</button>` : ""}
    <button class="btn ghost" id="go" ${list.length ? "" : "disabled"} style="margin-top:8px">${L(`Deine Sätze wiederholen (${Math.min(list.length, 10)})`, `Review your sentences (${Math.min(list.length, 10)})`)}</button>
    <p class="muted small">${L("Freies Üben: zählt für dein Muster, ändert aber nicht die Boxen deiner Atome.", "Free practice: it counts for the pattern but doesn't change your atoms' boxes.")}</p>
    <div class="sec-h">${L("Sätze mit diesem Muster", "Sentences with this pattern")}</div>
    <div class="hl"><div class="slist">${list.map(x => `<div class="s"><div class="de"><span>${markedHtml(x.a.sents[x.si].de)}</span></div><div class="en">${esc(x.a.t)}</div></div>`).join("") || `<span class="muted small">${L("Keine.", "None.")}</span>`}</div></div>
    <details class="fold"><summary>${L("Umbenennen oder zusammenführen", "Rename or merge")}</summary><div class="in">
      <label class="lab2" for="pnN">${L("Name", "Name")}</label><input class="tin" id="pnN" value="${esc(p.name)}"><button class="btn petrol" id="pnS">${L("Umbenennen", "Rename")}</button>
      ${others.length ? `<label class="lab2" for="pnM">${L("Gleiches Muster wie …", "Same pattern as …")}</label><select class="tin" id="pnM">${others.map(o => `<option value="${o}">${esc(patLabel(o))}</option>`).join("")}</select><button class="btn ghost" id="pnG">${L("Zusammenführen", "Merge")}</button>` : ""}
      <button class="btn ghost" id="pnD" style="margin-top:8px">${L("Muster löschen", "Delete pattern")}</button></div></details>`;
  shell(patLabel(id), body, { back: L("Muster", "Patterns"), backTo: "aktiv", redraw: () => patDetail(id) });
  $("#back").onclick = () => patsHub();
  $("#go").onclick = () => startPatPractice(id);
  $("#smGo").onclick = () => patSmGo(id, () => patDetail(id));
  const skp = $("#skP"); if (skp) skp.onclick = () => skFromPat(id);
  const smp = $("#smMoreP"); if (smp) smp.onclick = () => patSmFetch([id], () => patDetail(id));
  $("#pnS").onclick = () => { const v = $("#pnN").value.trim(); if (!v) return; const ex = patFind(v, true); if (ex && ex !== id) { toast(L("Diesen Namen gibt es schon. Nutze „Zusammenführen“.", "That name exists already. Use “Merge”.")); return; } p.name = v; save(); toast(L("Umbenannt", "Renamed")); patDetail(id); };
  const g = $("#pnG"); if (g) g.onclick = () => { const into = $("#pnM").value; if (!DB.pats[into]) return; DB.pats[into].ev = DB.pats[into].ev.concat(p.ev).sort((x, y) => x.d < y.d ? -1 : 1).slice(-200); if ((p.pm || []).length) DB.pats[into].pm = (DB.pats[into].pm || []).concat(p.pm); DB.atoms.forEach(a => a.sents.forEach(s => { if (s.fp.includes(id)) s.fp = [...new Set(s.fp.map(x => x === id ? into : x))]; })); delete DB.pats[id]; save(); toast(L("Zusammengeführt", "Merged")); patDetail(into); };
  let armed = false;
  $("#pnD").onclick = e => { if (!armed) { armed = true; e.target.textContent = L("Nochmal tippen zum Löschen", "Tap again to delete"); e.target.classList.add("bad"); return; } DB.atoms.forEach(a => a.sents.forEach(s => s.fp = s.fp.filter(x => x !== id))); delete DB.pats[id]; save(); toast(L("Gelöscht", "Deleted")); patsHub(); };
}

/* =================================================================== REVIEW */
/* A session is a list of steps. A step is one atom in "text" mode, or one sentence of an atom in "satz" mode.
   R = { steps:[{aid, sis:[...]}], i, kind:"due"|"pat", pat, res:{ "aid|si": {g, rung, pk:[ids], att} }, attempts:{} } */
let R = null;
function atomPhase(a) { return "rebuild"; }
function startRung(a, s) { return s.en ? 2 : 1; }
function startAtomReview(ids, all) {
  atomsReady();
  const steps = [];
  ids.map(atomById).filter(Boolean).forEach(a => {
    const ok = all ? a.sents.map((_, i) => i).filter(i => isLive(a.sents[i]) && !a.sents[i].pend) : dueSents(a);
    if (!ok.length) return;
    if (DB.atomMode === "text") steps.push({ aid: a.id, sis: ok });
    else ok.forEach(i => steps.push({ aid: a.id, sis: [i] }));
  });
  if (!steps.length) { toast(L("Gerade ist hier nichts zu wiederholen.", "There's nothing to review here right now.")); atomsHub(); return; }
  R = { steps, i: 0, kind: "due", res: {}, rung: {}, att: {}, shown: {}, tr: {} };
  reviewStep();
}
function startPatPractice(pid) {
  atomsReady();
  const list = shuffle(patSentences(pid).filter(x => !x.a.sents[x.si].pend)).slice(0, 10);
  if (!list.length) { toast(L("Keine Sätze für dieses Muster.", "No sentences for this pattern.")); return; }
  R = { steps: list.map(x => ({ aid: x.a.id, sis: [x.si] })), i: 0, kind: "pat", pat: pid, res: {}, rung: {}, att: {}, shown: {}, tr: {} };
  reviewStep();
}
const rk = (aid, si) => aid + "|" + si;
function stepRung(st, a) { const k = st.aid + "#" + st.sis.join(","); if (R.rung[k] == null) R.rung[k] = R.kind === "pat" ? (a.sents[st.sis[0]].en ? 2 : 1) : Math.min(...st.sis.map(si => startRung(a, a.sents[si]))); return k; }
function trFor(a) {
  if (R.tr[a.id] != null) return R.tr[a.id];
  const list = a.tr.length ? a.tr : DEFAULT_TR.map(x => T(x));
  return R.tr[a.id] = list[(a.ti || 0) % list.length];
}
function hintBlock(a, sis, rung, single) {
  const parts = [];
  if (rung >= 2) {
    const en = sis.map(si => a.sents[si].en).filter(Boolean);
    if (en.length) parts.push(`<div class="hl"><span class="lab">${esc(T(RUNGS[2]))}</span>${single ? `<div class="en">${esc(en[0])}</div>` : `<ol class="fp" style="margin:0">${sis.map(si => `<li>${esc(a.sents[si].en || "–")}</li>`).join("")}</ol>`}</div>`);
  }
  if (rung >= 3) parts.push(`<div class="hl"><span class="lab">${esc(T(RUNGS[3]))}</span>${sis.map(si => `<div class="kw" style="margin-top:${single ? 0 : 6}px">${single ? "" : `<b style="margin-right:4px">${si + 1}.</b>`}${kwList(a.sents[si]).map(k => `<span>${esc(k)}</span>`).join("")}</div>`).join("")}</div>`);
  if (rung >= 4 && rung < 6) parts.push(`<div class="hl"><span class="lab">${esc(T(RUNGS[4]))} · ${L("antippen zum Einfügen", "tap to insert")}</span>${sis.map(si => `<div class="tokens">${shuffleSeeded(plain(a.sents[si].de).split(/\s+/).filter(Boolean), a.id + si).map(t => `<button class="tok" data-tok="${esc(t)}">${esc(t)}</button>`).join("")}</div>`).join("")}</div>`);
  if (rung >= 5 && rung < 6) parts.push(`<div class="hl"><span class="lab">${esc(T(RUNGS[5]))}</span>${sis.map(si => gapHtml(a.sents[si].de)).join("")}</div>`);
  return parts.join("");
}
function shuffleSeeded(arr, seed) {
  let h = 0; for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  if (a.length > 2 && a.join(" ") === arr.join(" ")) a.push(a.shift());
  return a;
}
function reviewStep() {
  recStop();
  if (!R) { atomsHub(); return; }
  if (R.i >= R.steps.length) { reviewDone(); return; }
  const st = R.steps[R.i], a = atomById(st.aid);
  if (!a || st.sis.some(si => !a.sents[si])) { R.i++; reviewStep(); return; }
  const single = st.sis.length === 1, si0 = st.sis[0], phase = R.kind === "pat" ? "rebuild" : atomPhase(a);
  const k = stepRung(st, a), rung = R.rung[k], shown = !!R.shown[k];
  const ins = phase === "rebuild" ? (single ? L("Sag diesen Satz auf Deutsch.", "Say this sentence in German.") : L("Bau deinen ganzen Text neu.", "Rebuild your whole text."))
    : phase === "transform" ? L("Sag den Inhalt anders: ", "Say it differently: ") + trFor(a) + "."
    : L("Ganz frei. Hol dir das Englisch nur, wenn du es brauchst.", "Completely free. Only take the English if you need it.");
  const spoken = a.k === "sp";
  const prev = single && R.kind === "due" && si0 > 0 ? `<div class="prev">${a.sents.slice(0, si0).map(s => `<b>${esc(plain(s.de))}</b>`).join(" ")}</div>` : "";
  const nextR = rung + 1;
  const body = `<div class="cnt muted small" style="text-align:center;font-weight:700">${R.i + 1} ${L("von", "of")} ${R.steps.length}${R.kind === "pat" ? " · " + esc(patLabel(R.pat)) : ` · Box ${Math.min(...st.sis.map(si => a.sents[si].box), 5)}`} · ${esc(a.t)}</div>
    ${phase === "rebuild" ? "" : `<div class="sit"><p>${esc(ins)}</p></div>`}
    <div class="ladder" aria-label="${L("Sätze in diesem Text", "Sentences in this text")}">${[...new Set(R.steps.filter(x => x.aid === a.id).flatMap(x => x.sis))].sort((x, y) => x - y).map(i => { const r = R.res[rk(a.id, i)]; return `<i class="${r && r.g ? "on" : ""} ${st.sis.includes(i) ? "cur" : ""}"></i>`; }).join("")}</div>
    ${hintBlock(a, st.sis, Math.min(rung, 5), single)}
    ${shown ? "" : `${inputBox("rv", { value: R.att[k] || "", rows: single ? 3 : 7, draft: false, ph: spoken ? L("Sprich laut, dann tipp auf Stopp …", "Speak out loud, then tap Stop …") : L("Sprich oder schreib auf Deutsch …", "Speak or type in German …") })}
    <div class="row2">${nextR <= 5 ? `<button class="btn ghost" id="more">${L("Hinweis", "Hint")}: ${esc(T(RUNGS[nextR]))}</button>` : ""}<button class="btn primary" id="reveal">${L("Aufdecken", "Reveal")}</button></div>`}
    <div id="cmp"></div>`;
  shell(R.kind === "pat" ? L("Muster üben", "Pattern practice") : L("Atome wiederholen", "Review atoms"), body, { back: R.kind === "pat" ? L("Muster", "Patterns") : L("Atome", "Atoms"), backTo: "aktiv", redraw: reviewStep });
  $("#back").onclick = () => { recStop(); const p = R.kind === "pat" ? R.pat : null; R = null; if (p) patDetail(p); else atomsHub(); };
  if (shown) { drawCompare(st, a, k, phase); return; }
  const ta = bindInput("rv", { draft: false, onInput: v => { R.att[k] = v; } });
  document.querySelectorAll("[data-tok]").forEach(b => b.onclick = () => { const sep = ta.value && !/\s$/.test(ta.value) ? " " : ""; ta.value += sep + b.dataset.tok; R.att[k] = ta.value; b.classList.add("used"); ta.dispatchEvent(new Event("input")); });
  const more = $("#more"); if (more) more.onclick = () => { R.att[k] = ta.value; R.rung[k] = nextR; reviewStep(); };
  $("#reveal").onclick = () => { R.att[k] = ta.value; R.shown[k] = true; if (!(ta.value || "").trim()) R.rung[k] = 6; reviewStep(); const c = $("#cmp"); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" }); };
}
function drawCompare(st, a, k, phase) {
  const att = (R.att[k] || "").trim(), single = st.sis.length === 1;
  const target = st.sis.map(si => plain(a.sents[si].de)).join(" ");
  const rows = st.sis.map(si => gradeRowHtml(a, si)).join("");
  $("#cmp").innerHTML = `${att ? `<div class="sec-h">${L("Dein Versuch", "Your attempt")}</div><div class="model ${phase === "rebuild" ? "diff" : ""}">${phase === "rebuild" ? diffHtml(att, target) : esc(att)}</div>${phase === "rebuild" ? `<div class="legend"><div>${L(`<span class="g">Grün</span> = fehlte bei dir.`, `<span class="g">Green</span> = missing in yours.`)}</div><div>${L(`<span class="r">Rot</span> = zu viel oder anders.`, `<span class="r">Red</span> = extra or different.`)}</div></div>` : ""}` : `<p class="muted small">${L("Ohne Versuch aufgedeckt.", "Revealed without an attempt.")}</p>`}
    <div class="sec-h">${phase === "rebuild" ? L("So ist es richtig", "The correct version") : L("Dein Original zum Vergleich", "Your original, for comparison")} · ${L("wie gut ging es?", "how well did it go?")}</div>
    ${rows}
    ${phase !== "rebuild" && att ? `<button class="btn ghost" id="chk">${L("Unsicher? Von Claude prüfen lassen", "Not sure? Ask Claude to check")}</button>` : ""}
    <button class="btn primary" id="next">${R.i + 1 < R.steps.length ? L("Weiter", "Next") : L("Fertig", "Finish")}</button>`;
  st.sis.forEach(si => bindGradeRow(a, si, k));
  const chk = $("#chk"); if (chk) chk.onclick = () => { const p = checkPrompt([{ a, att, tr: phase === "transform" ? trFor(a) : "", sis: st.sis }]); if (!shareText(p)) copyText(p, ok => toast(ok ? L("Kopiert. Jetzt bei Claude einfügen.", "Copied. Now paste it to Claude.") : L("Kopieren ging nicht", "Couldn't copy"))); };
  $("#next").onclick = () => {
    const miss = st.sis.find(si => !R.res[rk(a.id, si)] || !R.res[rk(a.id, si)].g);
    if (miss != null) { toast(single ? L("Bewerte zuerst den Satz (1–3).", "Rate the sentence first (1–3).") : L("Bewerte zuerst alle Sätze (1–3).", "Rate all sentences first (1–3).")); return; }
    st.sis.forEach(si => { const r = R.res[rk(a.id, si)]; r.rung = R.rung[k]; r.att = att; });
    R.i++;
    const nextSt = R.steps[R.i];
    if (R.kind === "due" && (!nextSt || nextSt.aid !== a.id)) finishAtom(a);
    reviewStep(); window.scrollTo(0, 0);
  };
}
/* tap a box: see which sentences are in it, when each comes back and how you last rated it */
function boxView(b) {
  recStop();
  const days = ATOM_INT[b];
  const list = allSents().filter(y => inBox(y.s, b)).sort((p, q) => String(p.s.due || "").localeCompare(String(q.s.due || "")));
  const row = y => `<button class="bx-row" data-at="${y.a.id}"><div class="de">${esc(plain(y.s.de))}</div>${y.s.en ? `<div class="en">${esc(y.s.en)}</div>` : ""}
    <div class="sub"><span>${esc(y.a.t)}</span><span>${y.s.last && ARATE[y.s.last] ? L(`zuletzt: ${T(ARATE[y.s.last])}`, `last: ${T(ARATE[y.s.last])}`) + " · " : ""}${y.s.pend ? L("wartet auf Claude", "waiting for Claude") : L(`wieder ${fmtDay(y.s.due || today())}`, `back ${fmtDay(y.s.due || today())}`)}</span></div></button>`;
  const body = `<p class="muted" style="margin-top:4px">${L(`Sätze in Box ${b} kommen ${days} ${days === 1 ? "Tag" : "Tage"} nach der letzten Wiederholung wieder.`, `Sentences in box ${b} come back ${days} ${days === 1 ? "day" : "days"} after their last review.`)} ${b === 1 ? L("Hier landen neue und vergessene Sätze.", "New and forgotten sentences land here.") : b === 5 ? L("Noch eine gute Wiederholung, dann ist der Satz fertig.", "One more good review and the sentence is done.") : ""}</p>
    ${list.length ? `<div class="list">${list.map(row).join("")}</div>` : `<p class="empty">${L("Diese Box ist leer.", "This box is empty.")}</p>`}`;
  shell(L(`Box ${b} (${list.length})`, `Box ${b} (${list.length})`), body, { back: L("Atome", "Atoms"), backTo: "aktiv", redraw: () => boxView(b) });
  $("#back").onclick = atomsHub;
  document.querySelectorAll(".bx-row").forEach(el => el.onclick = () => atomDetail(el.dataset.at));
}

function gradeRowHtml(a, si) {
  const s = a.sents[si], r = R.res[rk(a.id, si)] || {};
  return `<div class="gr" id="gr-${si}"><div class="tgt"><span>${markedHtml(s.de)}</span>${TTS ? `<button class="spk" data-say="${esc(plain(s.de))}" aria-label="${L("Anhören", "Play")}">${ICON.spk}</button>` : ""}</div>
    ${s.en ? `<div class="en2">${esc(s.en)}</div>` : ""}
    <div class="g5 g3 ${r.g ? "picked" : ""}">${[1, 2, 3].map(n => `<button data-g="${n}" class="${r.g === String(n) ? "on" : ""}" aria-label="${n} ${esc(T(ARATE[n]))}"><b>${n}</b><span>${esc(T(ARATE[n]))}</span></button>`).join("")}</div></div>`;
}

function bindGradeRow(a, si, k) {
  const box = $("#gr-" + si), key = rk(a.id, si), row = box.querySelector(".g5");
  box.querySelectorAll("[data-g]").forEach(b => b.onclick = () => {
    R.res[key] = { g: b.dataset.g, pk: [] };
    row.classList.add("picked");
    box.querySelectorAll("[data-g]").forEach(x => x.classList.toggle("on", x === b));
  });
}

/* scoring: 1 Again counts as a mistake for the sentence's patterns, 2 OK as needing help, 3 Easy as right */
function scoreSentence(a, si, r) {
  const x = a.sents[si], n = Math.max(1, Math.min(3, +r.g || 2));
  x.fp.filter(id => DB.pats[id]).forEach(id => patEvent(id, n === 1 ? "fail" : n === 2 ? "hint" : "ok"));
  return n;
}

function finishAtom(a) {
  const old = a.box; let good = 0, n = 0;
  a.sents.forEach((x, si) => {
    const r = R.res[rk(a.id, si)]; if (!r) return;
    const g = scoreSentence(a, si, r); n++;
    const b = Math.max(1, Math.min(5, x.box || 1));
    const target = g === 1 ? 1 : g === 2 ? b : b + 1;
    x.last = g; place(x, target);
    if (g === 3) good++;
    if (typeof logDay === "function") { logDay("ar"); if (g >= 2) logDay("ao"); }
  });
  admitWaiting(); DB.atoms.forEach(syncAtom);
  if (typeof remindSync === "function") remindSync();
  a.hist.push({ d: today(), b: old, ok: good, n });
  save();
  toast(a.done ? L("Atom abgeschlossen! 🎉", "Atom graduated! 🎉") : L(`${a.t}: gespeichert · nächste ${fmtDay(a.due)}`, `${a.t}: saved · next ${fmtDay(a.due)}`));
}

function checkPrompt(items) {
  const P = ["Ich wiederhole eigene deutsche Texte (B1). Bitte prüfe meine Versuche. Sag mir kurz auf Englisch, ob ich einen meiner bekannten Fehler wieder gemacht habe, und korrigiere die Versuche.", ""];
  items.forEach(x => {
    P.push("Titel: " + x.a.t);
    if (x.tr) P.push("Aufgabe: Inhalt umformen, " + x.tr);
    P.push("Korrigiertes Original: " + x.sis.map(si => plain(x.a.sents[si].de)).join(" "));
    const pats = [...new Set(x.sis.flatMap(si => x.a.sents[si].fp))].map(patName).filter(Boolean);
    P.push("Meine bekannten Fehler: " + (pats.join("; ") || "–"));
    P.push("Mein Versuch: " + (x.att || "–"), "");
  });
  return P.join("\n");
}
function reviewDone() {
  const s = R; R = null;
  const res = Object.values(s.res), n = res.length;
  const free = res.filter(r => +r.g === 3).length, help = res.filter(r => +r.g === 2).length, bad = n - free - help;
  const touched = [...new Set(Object.keys(s.res).filter(key => +s.res[key].g === 1).flatMap(key => { const [aid, si] = key.split("|"); const a = atomById(aid); return a && a.sents[+si] ? a.sents[+si].fp : []; }))].filter(x => DB.pats[x]);
  if (s.kind === "pat") {
    // free practice: only the patterns change
    s.steps.forEach(st => { const a = atomById(st.aid); if (!a) return; st.sis.forEach(si => { const r = s.res[rk(a.id, si)]; if (r) { R = s; scoreSentence(a, si, r); R = null; } }); });
    save();
  }
  const attempts = [];
  s.steps.forEach(st => { const a = atomById(st.aid); if (!a) return; const k = st.aid + "#" + st.sis.join(","); if ((s.att[k] || "").trim()) attempts.push({ a, att: s.att[k].trim(), tr: atomPhase(a) === "transform" && s.kind === "due" ? (s.tr[a.id] || "") : "", sis: st.sis }); });
  const body = `<div class="result"><div class="pct">${free}/${n}</div><div class="lbl">${L("Sätze leicht", "sentences easy")}</div></div>
    <div class="stats"><div><b>${free}</b><span>${L("leicht", "easy")}</span></div><div><b>${help}</b><span>${L("okay", "OK")}</span></div><div><b>${bad}</b><span>${L("nochmal", "again")}</span></div></div>
    ${touched.length ? `<div class="hint"><b>${L("Diese Muster kamen heute vor:", "These patterns came up today:")}</b><ul class="fp">${touched.map(x => `<li>${esc(patLabel(x))}</li>`).join("")}</ul></div>` : ""}
    ${attempts.length ? `<button class="btn ghost" id="chk">${L("Alle Versuche von Claude prüfen lassen", "Ask Claude to check all attempts")}</button>` : ""}
    ${s.kind === "pat" ? `<button class="btn primary" id="again">${L("Nochmal üben", "Practise again")}</button>` : `<button class="btn primary" id="new">${L("Neues Atom schreiben", "Write a new atom")}</button>`}
    <button class="btn ghost" id="pats" style="margin-top:8px">${L("Meine Fehlermuster", "My mistake patterns")}</button>
    <button class="btn ghost" id="hub" style="margin-top:8px">${L("Zu den Atomen", "Back to atoms")}</button>`;
  shell(L("Geschafft", "Done"), body, { back: L("Atome", "Atoms"), backTo: "aktiv" });
  $("#back").onclick = () => atomsHub();
  const chk = $("#chk"); if (chk) chk.onclick = () => { const p = checkPrompt(attempts); if (!shareText(p)) copyText(p, ok => toast(ok ? L("Kopiert. Jetzt bei Claude einfügen.", "Copied. Now paste it to Claude.") : L("Kopieren ging nicht", "Couldn't copy"))); };
  const ag = $("#again"); if (ag) ag.onclick = () => startPatPractice(s.pat);
  const nw = $("#new"); if (nw) nw.onclick = () => freeWrite();
  $("#pats").onclick = () => patsHub(); $("#hub").onclick = () => atomsHub();
}

/* =================================================================== MISSING ENGLISH */
function missingEn() {
  atomsReady();
  const sents = [];
  DB.atoms.forEach(a => { if (a.done) return; a.sents.forEach((s, si) => { if (!s.en && !s.pend) sents.push({ a, si }); }); });
  const pats = Object.keys(DB.pats).filter(id => !DB.pats[id].en && patStats(id).atoms);
  return { sents, pats, n: sents.length + pats.length };
}
function enPrompt(m) {
  const P = ["Bitte gib mir für diese deutschen Sätze und Fehlermuster die englische Bedeutung. Ändere die deutschen Sätze nicht.",
    "Antworte nur mit diesen Blöcken, gleiche Reihenfolge und Nummern wie unten:"];
  if (m.sents.length) P.push("SÄTZE:", "1. (deutscher Satz unverändert) | (englische Bedeutung) | (2–4 Stichwörter in der Grundform)");
  if (m.pats.length) P.push("MUSTER:", "1. (englischer Name des Musters, kurz)");
  P.push("");
  if (m.sents.length) { P.push("Deutsche Sätze:"); m.sents.forEach((x, i) => P.push(`${i + 1}. ${plain(x.a.sents[x.si].de)}`)); }
  if (m.pats.length) { P.push("", "Deutsche Muster:"); m.pats.forEach((id, i) => P.push(`${i + 1}. ${patName(id)}`)); }
  return P.join("\n");
}
function enFill() {
  recStop();
  const m = missingEn();
  if (!m.n) { toast(L("Alles hat schon Englisch.", "Everything has English already.")); atomsHub(); return; }
  const body = `<p class="muted" style="margin-top:4px">${L(`${m.sents.length} Sätze und ${m.pats.length} Muster haben noch kein Englisch. Claude ergänzt es in einem Schritt.`, `${m.sents.length} sentences and ${m.pats.length} patterns don't have English yet. Claude adds it in one go.`)}</p>
    <div class="cb"><div class="step" style="margin-top:0"><span class="n">1</span><div class="b"><button class="btn petrol" id="enCopy" style="margin-top:0">${L("Anfrage kopieren", "Copy the request")}</button></div></div>
    <div class="step"><span class="n">2</span><div class="b"><textarea class="ta2" id="enPaste" style="margin-top:0" placeholder="${L("Claudes Antwort hier einfügen", "Paste Claude's reply here")}"></textarea><button class="btn primary" id="enGo">${L("Übernehmen", "Use it")}</button></div></div></div>`;
  shell(L("Englisch ergänzen", "Add English"), body, { back: L("Atome", "Atoms"), backTo: "aktiv", redraw: enFill });
  $("#back").onclick = () => atomsHub();
  const p = enPrompt(m);
  $("#enCopy").onclick = () => { if (!shareText(p)) copyText(p, ok => toast(ok ? L("Kopiert. Jetzt bei Claude einfügen.", "Copied. Now paste it to Claude.") : L("Kopieren ging nicht", "Couldn't copy"))); };
  $("#enGo").onclick = () => {
    const r = parseClaude($("#enPaste").value);
    if (!r && m.sents.length) { toast(L("Ich finde den Block „SÄTZE:“ nicht. Bitte die ganze Antwort einfügen.", "I can't find the “SÄTZE:” block. Please paste the whole reply.")); return; }
    let ns = 0, np = 0;
    if (r) {
      m.sents.forEach((x, i) => { const y = r.sents[i], s = x.a.sents[x.si]; if (y && y.en) { s.en = y.en; if (!s.kw && y.kw) s.kw = y.kw; ns++; } });
      m.pats.forEach((id, i) => { const e = (r.muster || [])[i]; if (e) { DB.pats[id].en = e; np++; } });
    }
    save();
    toast(L(`${ns} Sätze und ${np} Muster ergänzt`, `Added ${ns} sentences and ${np} patterns`));
    atomsHub();
  };
}

/* =================================================================== MIXED PRACTICE (drill types on your own sentences)
   Extra practice only: nothing here changes boxes or due dates.
   Types: gap (type the [corrected] spots), mc (pick the right form), sb (word order), uf (transform, checked by Claude). */
(function addDrillStyles() {
  const css = `
  .dr-en{font-size:15px;color:var(--muted);margin-top:4px}
  .dr-sent{font-size:20px;font-weight:700;line-height:1.7;margin:12px 0 4px}
  .dr-sent input{font:inherit;font-weight:800;width:auto;min-width:70px;max-width:100%;padding:2px 8px;border:none;border-bottom:3px solid var(--amber);background:var(--amber-tint);border-radius:8px 8px 0 0;color:var(--ink);outline:none}
  .dr-sent input.ok{border-bottom-color:var(--good);background:var(--good-tint)} .dr-sent input.no{border-bottom-color:var(--bad);background:var(--bad-tint)}
  .dr-sent .blank{display:inline-block;min-width:60px;border-bottom:3px solid var(--amber);color:var(--amber);text-align:center}
  .dr-opts{display:flex;flex-direction:column;gap:8px;margin-top:12px}
  .dr-opts button{padding:14px;border-radius:var(--r-md);border:2px solid var(--line);background:var(--surface);font-size:18px;font-weight:800;text-align:left}
  .dr-opts button.ok{background:var(--good);border-color:var(--good);color:#fff} .dr-opts button.no{background:var(--bad);border-color:var(--bad);color:#fff} .dr-opts button.dim{opacity:.45}
  .dr-ans{min-height:52px}
  .dr-ans .tok{cursor:pointer}
  .dr-pool .tok.used{visibility:hidden}
  .dr-type{display:inline-block;font-size:11.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;background:var(--amber-tint);color:var(--ink);border-radius:99px;padding:3px 9px}
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();
const DTYPES = { gap: ["Lücke tippen", "Type the gap"], mc: ["Auswahl", "Multiple choice"], sb: ["Satzbau", "Word order"], uf: ["Umformen", "Transform"] };
const dNorm = t => numNorm(String(t || "").toLowerCase().replace(/[.,!?;:"„“'()«»…–-]/g, " ").replace(/\s+/g, " ").trim()).replace(/ß/g, "ss");
const gapsOf = de => { const out = []; String(de).replace(/\[([^\]]+)\]/g, (m, x) => { out.push(x.trim()); return m; }); return out; };

/* wrong options for multiple choice: typical confusions, never the right answer */
const DFAM = [["der", "die", "das", "den", "dem", "des"], ["ein", "eine", "einen", "einem", "einer", "eines"], ["kein", "keine", "keinen", "keinem", "keiner"],
  ["mein", "meine", "meinen", "meinem", "meiner"], ["dein", "deine", "deinen", "deinem", "deiner"], ["sein", "seine", "seinen", "seinem", "seiner"],
  ["ihr", "ihre", "ihren", "ihrem", "ihrer"], ["unser", "unsere", "unseren", "unserem", "unserer"], ["dieser", "diese", "dieses", "diesen", "diesem"],
  ["ich", "mich", "mir"], ["du", "dich", "dir"], ["er", "ihn", "ihm"], ["wir", "uns"], ["sie", "ihr", "ihnen"],
  ["in", "im", "ins"], ["an", "am", "ans"], ["zu", "zum", "zur"], ["bei", "beim"], ["von", "vom"], ["weil", "denn", "dass"], ["wenn", "als", "ob"]];
function wordVariants(w) {
  const lw = w.toLowerCase(), cap = w[0] !== w[0].toLowerCase(), fix = v => cap ? v[0].toUpperCase() + v.slice(1) : v;
  const out = new Set();
  DFAM.forEach(f => { if (f.includes(lw)) f.forEach(v => v !== lw && out.add(fix(v))); });
  if (!out.size && !cap && /^[a-zäöüß]{4,}$/.test(lw)) {
    const pm = lw.match(/^(ab|an|auf|aus|ein|mit|nach|vor|weg|zu|zurück)?ge([a-zäöüß]{3,})$/);
    if (pm && /(t|en)$/.test(lw)) {
      // participle: ge…t / ge…en confusions, and the ge- in the wrong place
      out.add(lw.endsWith("t") ? lw.slice(0, -1) + "en" : lw.slice(0, -2) + "t");
      out.add(pm[1] ? "ge" + pm[1] + pm[2] : pm[2]);
    } else if (/(er|es|em)$/.test(lw)) {
      // adjective endings
      const st = lw.slice(0, -2); ["e", "en", "er", "es", "em"].forEach(e => out.add(st + e));
    } else {
      // verb endings: ich -e, du -st, er -t, wir -en (with -e- after d/t/consonant+n)
      const m = lw.match(/^(.+?)(est|et|en|st|e|t|n)$/);
      if (m && m[1].length >= 2) {
        const st = m[1], e = /([dt]|[^aeiouäöülr][nm])$/.test(st);
        [st + "e", st + "en", st + (e ? "et" : "t"), st + (e ? "est" : /[sßzx]$/.test(st) ? "t" : "st")].forEach(v => out.add(v));
      }
    }
  }
  out.delete(w);
  return [...out];
}
function drillWrong(ans) {
  const ws = ans.split(/\s+/), cand = new Set();
  if (ws.length > 1) cand.add(ws.slice().reverse().join(" "));
  ws.forEach((w, i) => wordVariants(w.replace(/[.,!?;:]/g, "")).forEach(v => { const c = ws.slice(); c[i] = v; cand.add(c.join(" ")); }));
  cand.delete(ans);
  return shuffle([...cand].filter(c => dNorm(c) !== dNorm(ans))).slice(0, 2);
}
function drillTypes(x) {
  const g = gapsOf(x.de), t = [];
  if (g.length) t.push("gap");
  if (g.length && drillWrong(g[0]).length >= 2) t.push("mc");
  if (plain(x.de).split(/\s+/).length >= 3) t.push("sb");
  t.push("uf");
  return t;
}
function drillPool(src, aid) {
  atomsReady();
  const out = [];
  DB.atoms.forEach(a => {
    if (aid && a.id !== aid) return;
    a.sents.forEach((x, si) => {
      if (x.pend || !plain(x.de).trim()) return;
      if (aid) { out.push({ a, si }); return; }
      if (src === "due" && !dueSents(a).includes(si)) return;
      if (src === "weak" && !(isLive(x) && x.box <= 2)) return;
      if (src === "all" && (x.box >= 6 || a.paused)) return;
      out.push({ a, si });
    });
  });
  return out;
}
let DP = { src: "weak", n: "20" };
function drillChosen() { const all = Object.keys(DTYPES); const c = Array.isArray(DB.drillT) ? DB.drillT.filter(t => all.includes(t)) : []; return c.length ? c : all; }
function typesFor(x) { const ch = drillChosen(); return drillTypes(x).filter(t => ch.includes(t)); }
function drillHub(aid) {
  recStop(); atomsReady();
  const a0 = aid ? atomById(aid) : null; if (aid && !a0) { atomsHub(); return; }
  const chip = (k, v, l) => `<button class="chip" data-k="${k}" data-v="${v}" aria-pressed="${DP[k] === v}">${esc(l)}</button>`;
  const ch = drillChosen(), allOn = ch.length === Object.keys(DTYPES).length;
  const fit = list => list.filter(it => typesFor(it.a.sents[it.si]).length);
  const cnt = src => fit(drillPool(src)).length;
  const pool = fit(drillPool(DP.src, aid)), n = DP.n === "all" ? pool.length : Math.min(pool.length, +DP.n);
  const body = `<p class="muted" style="margin-top:4px">${a0 ? L(`Nur „${esc(a0.t)}“. `, `Only “${esc(a0.t)}”. `) : ""}${L("Freies Üben: deine Boxen ändern sich nicht.", "Free practice: your boxes don't change.")}</p>
    <div class="h2">${L("Übungsarten", "Drill types")}</div>
    <div class="chips" style="flex-wrap:wrap;overflow:visible"><button class="chip" data-ty="all" aria-pressed="${allOn}">${L("Alle gemischt", "All mixed")}</button>${Object.keys(DTYPES).map(t => `<button class="chip" data-ty="${t}" aria-pressed="${!allOn && ch.includes(t)}">${esc(T(DTYPES[t]))}</button>`).join("")}</div>
    <p class="muted small" style="margin:0 2px">${L("Tippe eine oder mehrere Arten an.", "Tap one or more types.")}</p>
    ${a0 ? "" : `<div class="h2">${L("Welche Sätze", "Which sentences")}</div>
    <div class="chips">${chip("src", "weak", L(`Box 1–2 (${cnt("weak")})`, `Box 1–2 (${cnt("weak")})`))}${chip("src", "due", L(`Heute fällig (${cnt("due")})`, `Due today (${cnt("due")})`))}${chip("src", "all", L(`Alle (${cnt("all")})`, `All (${cnt("all")})`))}</div>`}
    <div class="h2">${L("Wie viele", "How many")}</div>
    <div class="chips">${chip("n", "10", "10")}${chip("n", "20", "20")}${chip("n", "all", L("Alle", "All"))}</div>
    <button class="btn primary" id="go" ${n ? "" : "disabled"}>${n ? L(`${n} Übungen starten`, `Start ${n} drills`) : L("Keine passenden Sätze in dieser Auswahl", "No matching sentences in this selection")}</button>
    ${!n && pool.length === 0 && !allOn && ch.every(t => t === "gap" || t === "mc") ? `<p class="muted small">${L("Lücke und Auswahl brauchen Sätze mit korrigierten Stellen in [Klammern].", "Gap and multiple choice need sentences with corrected spots in [brackets].")}</p>` : ""}`;
  shell(L("Gemischt üben", "Mixed practice"), body, { back: a0 ? L("Atom", "Atom") : L("Atome", "Atoms"), backTo: "aktiv", redraw: () => drillHub(aid) });
  $("#back").onclick = () => a0 ? atomDetail(aid) : atomsHub();
  document.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { DP[b.dataset.k] = b.dataset.v; drillHub(aid); });
  document.querySelectorAll("[data-ty]").forEach(b => b.onclick = () => {
    const t = b.dataset.ty;
    if (t === "all") DB.drillT = [];
    else { let c = allOn ? [] : ch.slice(); c = c.includes(t) ? c.filter(x => x !== t) : c.concat(t); DB.drillT = c; }
    save(); drillHub(aid);
  });
  $("#go").onclick = () => startDrill(shuffle(pool).slice(0, n), () => drillHub(aid));
}
let DR = null;
function startDrill(items, back) {
  if (!items.length) { toast(L("Keine Sätze zum Üben.", "No sentences to practise.")); return; }
  let k = Math.floor(Math.random() * 4);
  const steps = items.map(it => { const t = typesFor(it.a.sents[it.si]); if (!t.length) return null; const type = t[k++ % t.length]; return { aid: it.a.id, si: it.si, type }; }).filter(Boolean);
  if (!steps.length) { toast(L("Keine passenden Sätze für diese Übungsarten.", "No matching sentences for these drill types.")); return; }
  DR = { steps, i: 0, res: [], back, all: items };
  drillStep();
}
function drillStep() {
  recStop();
  if (!DR) return;
  if (DR.i >= DR.steps.length) { drillDone(); return; }
  const st = DR.steps[DR.i], a = atomById(st.aid), x = a && a.sents[st.si];
  if (!x) { DR.i++; drillStep(); return; }
  const target = plain(x.de), gaps = gapsOf(x.de);
  let task = "";
  if (st.type === "gap") {
    let gi = 0;
    task = `<p class="muted small" style="margin:10px 0 0">${L("Tippe die fehlenden Wörter.", "Type the missing words.")}</p><div class="dr-sent">${esc(x.de).replace(/\[([^\]]*)\]/g, () => `<input data-gi="${gi++}" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="${L("Lücke", "Gap")} ${gi}">`)}</div>
      <div class="uml">${["ä", "ö", "ü", "ß"].map(c => `<button type="button" data-c="${c}">${c}</button>`).join("")}</div>
      <button class="btn primary" id="chk">${L("Prüfen", "Check")}</button>`;
  } else if (st.type === "mc") {
    if (!st.opts) st.opts = shuffle([gaps[0]].concat(drillWrong(gaps[0])));
    let first = true;
    task = `<p class="muted small" style="margin:10px 0 0">${L("Was gehört in die Lücke?", "What goes in the gap?")}</p><div class="dr-sent">${esc(x.de).replace(/\[([^\]]*)\]/g, (m, v) => { if (first) { first = false; return `<span class="blank">?</span>`; } return esc(v); })}</div>
      <div class="dr-opts">${st.opts.map((o, i) => `<button data-o="${i}">${esc(o)}</button>`).join("")}</div>`;
  } else if (st.type === "sb") {
    if (!st.pool) { st.pool = shuffleSeeded(target.split(/\s+/), a.id + st.si + DR.i); st.ans = []; }
    task = `<p class="muted small" style="margin:10px 0 0">${L("Tippe die Wörter in der richtigen Reihenfolge an.", "Tap the words in the right order.")}</p>
      <div class="tokens ans dr-ans" id="ans">${st.ans.map((pi, j) => `<button class="tok" data-a="${j}">${esc(st.pool[pi])}</button>`).join("")}</div>
      <div class="tokens dr-pool">${st.pool.map((w, pi) => `<button class="tok ${st.ans.includes(pi) ? "used" : ""}" data-p="${pi}">${esc(w)}</button>`).join("")}</div>
      <button class="btn primary" id="chk" ${st.ans.length === st.pool.length ? "" : "disabled"}>${L("Prüfen", "Check")}</button>`;
  } else {
    if (!st.tr) { const list = a.tr && a.tr.length ? a.tr : DEFAULT_TR.map(z => T(z)); st.tr = list[Math.floor(Math.random() * list.length)]; }
    task = `<div class="dr-sent" style="font-size:18px">${esc(target)}</div>
      <div class="hint"><b>${L("Forme den Satz um:", "Rewrite the sentence:")}</b> ${esc(st.tr)}</div>
      ${inputBox("uf", { rows: 3, draft: false, value: st.att || "" })}
      <button class="btn primary" id="chk">${L("Fertig", "Done")}</button>`;
  }
  const body = `<div class="cnt muted small" style="text-align:center;font-weight:700">${DR.i + 1} ${L("von", "of")} ${DR.steps.length}</div>
    <div class="sit"><span class="dr-type">${esc(T(DTYPES[st.type]))}</span>${x.en ? `<div class="dr-en">${esc(x.en)}</div>` : ""}</div>
    ${task}<div id="fb"></div>`;
  shell(L("Gemischt üben", "Mixed practice"), body, { back: L("Zurück", "Back"), backTo: "aktiv", redraw: drillStep });
  $("#back").onclick = () => { const b = DR.back; DR = null; b(); };
  const done = (ok, extra) => {
    DR.res[DR.i] = { ok, type: st.type, aid: st.aid, si: st.si, att: extra && extra.att, tr: st.tr };
    $("#fb").innerHTML = `<div class="fb ${ok === true ? "good" : ok === false ? "bad" : ""}"><b>${ok === true ? L("Richtig!", "Right!") : ok === false ? L("Nicht ganz.", "Not quite.") : L("Gespeichert.", "Saved.")}</b>
      <div class="tgt" style="display:flex;gap:10px;justify-content:space-between;align-items:center;margin-top:6px;font-size:17px;font-weight:700"><span>${markedHtml(x.de)}</span>${TTS ? `<button class="spk" data-say="${esc(target)}" aria-label="${L("Anhören", "Play")}">${ICON.spk}</button>` : ""}</div>
      ${st.type === "uf" ? `<p class="muted small" style="margin:6px 0 0">${L("Das ist der Originalsatz. Deine Umformung prüft Claude am Ende.", "That's the original sentence. Claude checks your transformation at the end.")}</p>` : ""}</div>
      <button class="btn primary" id="nx">${DR.i + 1 < DR.steps.length ? L("Weiter", "Next") : L("Fertig", "Finish")}</button>`;
    $("#nx").onclick = () => { DR.i++; drillStep(); window.scrollTo(0, 0); };
    $("#fb").scrollIntoView({ behavior: "smooth", block: "nearest" });
  };
  if (st.type === "gap") {
    const ins = [...document.querySelectorAll("[data-gi]")];
    let last = ins[0];
    ins.forEach((el, j) => { el.style.width = Math.max(70, gaps[j].length * 13 + 24) + "px"; el.addEventListener("focus", () => last = el); el.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); (ins[j + 1] || $("#chk")).focus(); } }); });
    if (ins[0]) setTimeout(() => { try { ins[0].focus(); } catch (e) { } }, 50);
    document.querySelectorAll(".uml [data-c]").forEach(b => b.onclick = () => { if (!last) return; const p = last.selectionStart ?? last.value.length; last.value = last.value.slice(0, p) + b.dataset.c + last.value.slice(last.selectionEnd ?? p); last.focus(); try { last.setSelectionRange(p + 1, p + 1); } catch (e) { } });
    $("#chk").onclick = () => {
      let all = true;
      ins.forEach((el, j) => { const ok = dNorm(el.value) === dNorm(gaps[j]); el.classList.add(ok ? "ok" : "no"); el.readOnly = true; if (!ok) all = false; });
      $("#chk").remove(); document.querySelector(".uml").remove(); done(all);
    };
  } else if (st.type === "mc") {
    document.querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
      const pick = st.opts[+b.dataset.o], ok = pick === gaps[0];
      document.querySelectorAll("[data-o]").forEach(o => { const v = st.opts[+o.dataset.o]; o.disabled = true; o.className = v === gaps[0] ? "ok" : o === b ? "no" : "dim"; });
      done(ok);
    });
  } else if (st.type === "sb") {
    document.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { const pi = +b.dataset.p; if (st.ans.includes(pi)) return; st.ans.push(pi); drillStep(); });
    document.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { st.ans.splice(+b.dataset.a, 1); drillStep(); });
    const c = $("#chk"); if (c) c.onclick = () => {
      const ok = dNorm(st.ans.map(pi => st.pool[pi]).join(" ")) === dNorm(target);
      c.remove(); document.querySelectorAll("[data-p],[data-a]").forEach(b => b.onclick = null); $("#ans").style.borderColor = ok ? "var(--good)" : "var(--bad)";
      done(ok);
    };
  } else {
    const ta = bindInput("uf", { draft: false, onInput: v => { st.att = v; } });
    $("#chk").onclick = () => { recStop(); const v = (ta.value || "").trim(); if (!v) { toast(L("Schreib oder sag zuerst deinen Satz.", "Write or say your sentence first.")); return; } st.att = v; $("#chk").remove(); done(null, { att: v }); };
  }
}
function drillDone() {
  const s = DR, res = s.res.filter(Boolean);
  const checked = res.filter(r => r.ok !== null), right = checked.filter(r => r.ok).length;
  const ufs = res.filter(r => r.type === "uf" && r.att);
  const wrong = res.filter(r => r.ok === false).map(r => ({ a: atomById(r.aid), si: r.si })).filter(r => r.a);
  const byType = Object.keys(DTYPES).filter(t => t !== "uf").map(t => { const rs = checked.filter(r => r.type === t); return rs.length ? `<div><b>${rs.filter(r => r.ok).length}/${rs.length}</b><span>${esc(T(DTYPES[t]))}</span></div>` : ""; }).join("");
  const body = `<div class="result"><div class="pct">${right}/${checked.length}</div><div class="lbl">${L("richtig", "right")}</div></div>
    ${byType ? `<div class="stats">${byType}</div>` : ""}
    ${ufs.length ? `<div class="cb"><h3>${L(`${ufs.length} Umformungen prüfen`, `Check ${ufs.length} transformations`)}</h3><div class="muted small">${L("Kopiere sie und füge sie in einen Chat mit Claude ein.", "Copy them and paste them into a chat with Claude.")}</div><button class="btn petrol" id="ufCopy">${L("Anfrage kopieren", "Copy the request")}</button></div>` : ""}
    ${wrong.length ? `<button class="btn primary" id="again">${L(`Fehler nochmal (${wrong.length})`, `Mistakes again (${wrong.length})`)}</button>` : ""}
    <button class="btn ${wrong.length ? "ghost" : "primary"}" id="more">${L("Neue Runde", "New round")}</button>
    <button class="btn ghost" id="hub" style="margin-top:8px">${L("Zu den Atomen", "Back to atoms")}</button>`;
  DR = null;
  shell(L("Geschafft", "Done"), body, { back: L("Atome", "Atoms"), backTo: "aktiv" });
  $("#back").onclick = () => atomsHub();
  const uc = $("#ufCopy"); if (uc) uc.onclick = () => {
    const P = ["Ich übe Umformungen meiner eigenen deutschen Sätze (Ziel B1). Bitte prüf jede Umformung: Ist sie richtig? Wenn nicht, schreib die richtige Version. Erklär die Fehler kurz auf Englisch.", ""];
    ufs.forEach((r, i) => { const a = atomById(r.aid); P.push(`${i + 1}. Original: ${plain(a.sents[r.si].de)}`, `   Aufgabe: ${r.tr}`, `   Mein Satz: ${r.att}`, ""); });
    const p = P.join("\n"); if (!shareText(p)) copyText(p, ok => toast(ok ? L("Kopiert. Jetzt bei Claude einfügen.", "Copied. Now paste it to Claude.") : L("Kopieren ging nicht", "Couldn't copy")));
  };
  const ag = $("#again"); if (ag) ag.onclick = () => startDrill(wrong, s.back);
  $("#more").onclick = () => startDrill(shuffle(s.all), s.back);
  $("#hub").onclick = () => atomsHub();
}

/* first load: migrate and let waiting sentences in */
try { atomsReady(); } catch (e) { }
