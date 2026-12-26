/* Vocabulary: one flow instead of "learn" and "practise".
   Today → Vocabulary: a few new words picked at random from your level (default 5) → preview (photo, swap what you know)
   → one mixed session: the new words step by step, with the old words that are due today in between. Then "5 more", as often as you like.
   A new word: card → pick the meaning → hear it → say or type it in German with its article. All three right = learned (box 1).
   A miss takes it one step back. Old words are flashcards in both directions, turn by turn; you rate them:
   don't remember → box 1 · same as before → stays · remember → up one box.
   Not part of the plan's time. The deck is DB.set (see index.html), so you can leave at any point and carry on later.
   Settings: DB.vocN new words per deck, DB.vocCap reviews a day, DB.vocSrc where new words come from. */
(function addVocStyles() {
  const st = document.createElement("style");
  st.textContent = `
  .pv-row .kx{flex:0 0 auto;padding:0 14px 0 6px;font-size:13px;font-weight:800;color:var(--petrol-soft)} .pv-row .kx.arm{color:var(--bad)}
  .vtag{display:inline-block;font-size:12px;font-weight:800;border-radius:99px;padding:3px 10px;background:var(--amber-tint)}
  .vtag.old{background:var(--surface-2);color:var(--muted)}
  .vtop{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:2px 0 8px;font-size:13.5px;font-weight:700;color:var(--muted)}
  .vmic{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:12px;padding:12px;border-radius:14px;border:1.5px solid var(--line);font-weight:800;font-size:15px}
  .vmic.on{border-color:var(--bad);color:var(--bad)}
  .vmsg{min-height:20px;font-size:13.5px;color:var(--muted);margin-top:6px}
  .psl.voc .ic{background:var(--amber-tint);font-weight:800;font-size:15px} .psl.voc.done .ic{background:var(--good-tint)}`;
  document.head.appendChild(st);
})();

/* ---------- numbers ---------- */
const VOC_NS = [5, 10, 15, 20], VOC_CAPS = [10, 25, 50, 100];
const vocCap = () => VOC_CAPS.includes(DB.vocCap) ? DB.vocCap : 25;
const vocSrc = () => DB.vocSrc || "rnd";
const vocSeen = () => ((DB.log || {})[today()] || {}).wr || 0;
const vocDue = () => dueIds().filter(id => BY[id]);
const vocRevs = () => vocDue().slice(0, Math.max(0, vocCap() - vocSeen())); // today's share, longest waiting first
const vocFresh = S => !!S && !S.pv && S.phase !== "drill" && !S.done.length; // still on the preview
function vocLevel() { const ws = LW().filter(w => DB.shk || !String(w.t).startsWith("shk")); return { n: ws.length, k: ws.filter(w => { const c = DB.cards[w.id]; return c && !c.learn; }).length }; }
/* the word as you should learn it: with article, and the plural after it */
function vocSpoken(w) {
  const pl = w.pos === "n" && !w.plOnly ? String(w.pl || "").split("/")[0].replace(/[()]/g, "").trim() : "";
  return full(w) + (pl && !/-(\s|$)|^-/.test(pl) ? ", die " + pl : "");
}

/* ---------- the row in "Your plan today" ---------- */
function vocRow() {
  const S = DB.set, got = newToday(), rev = vocRevs().length, n = setN(), busy = S && !vocFresh(S);
  const ok = !busy && got >= n && !rev;
  const r = L(rev === 1 ? "1 Wiederholung" : `${rev} Wiederholungen`, rev === 1 ? "1 review" : `${rev} reviews`);
  const sub = (busy ? L(`Weiter: ${setOpen().length} Wörter offen`, `Carry on: ${setOpen().length} words to go`) : L(`${S ? S.ids.length : n} neue ${LV()}-Wörter`, `${S ? S.ids.length : n} new ${LV()} words`)) + (rev ? " + " + r : "");
  return `<button class="psl voc ${ok ? "done" : ""}" id="plVoc"><span class="ic">${ok ? "✓" : "Aa"}</span><span class="tx"><span class="l1">${L("Wortschatz", "Vocabulary")}<span>${L(`${got} neu heute`, `${got} new today`)}</span></span>
    <span class="l2">${sub} · ${L("zählt nicht zur Zeit", "not part of your time")}</span><span class="bar"><i style="width:${Math.min(100, got / n * 100)}%"></i></span></span><span class="go">›</span></button>`;
}

/* ---------- in ---------- */
let VOC = null, vocBack = "home";
const vocOpt = o => Object.assign({ back: vocBack === "home" ? L("Heute", "Today") : L("Üben", "Practice"), backTo: vocBack, noLevel: true }, o);
function vocOpen(from) { vocBack = from; route = from; renderTabs(); vocStart(); window.scrollTo(0, 0); }
function vocStart() {
  // level or list changed before you started this deck: deal a new one
  if (vocFresh(DB.set) && (DB.set.lvl !== DB.level || DB.set.src !== vocSrc())) dropSet();
  if (!DB.set && !makeSet(vocSrc()) && vocSrc() !== "rnd") {
    toast(L(`„${srcShort(vocSrc())}“ ist leer. Jetzt wieder zufällige Wörter.`, `“${srcShort(vocSrc())}” is empty. Back to random words.`));
    DB.vocSrc = "rnd"; save(); makeSet("rnd");
  }
  if (vocFresh(DB.set)) vocPreview(); else vocSession();
}

/* ---------- 1. the new words: add a photo, swap what you know ---------- */
let pvOpen = null;
function vocPreview() {
  const S = DB.set; if (!S) { vocStart(); return; }
  const rev = vocRevs().length, n = S.ids.length;
  const rows = S.ids.map(id => { const w = BY[id];
    return `<div class="li-row pv-row"><button class="li" data-w="${id}">${thumb(id)}<span class="tx"><span class="d">${head(w)}</span><span class="e">${esc(w.en)}</span></span></button>
      <button class="kb" data-ph="${id}" aria-label="${L("Foto", "Photo")}">${CAM.replace(/ style="[^"]*"/, "")}</button>
      <button class="kx" data-kx="${id}">${L("Kenn ich", "I know it")}</button></div>
      ${pvOpen === id ? `<div class="pv-act"><button class="btn ghost" id="pvChg">${L("Foto ändern", "Change photo")}</button><button class="btn ghost" id="pvDel">${L("Foto entfernen", "Remove photo")}</button></div>` : ""}`; }).join("");
  const body = `<p class="muted" style="margin:4px 2px 10px">${L("Deine neuen Wörter. Füge ein Foto hinzu, oder tausche ein Wort, das du schon kennst.", "Your new words. Add a photo, or swap a word you already know.")}</p>
    <input type="file" accept="image/*" id="pvIn" hidden>
    <div class="list">${rows}</div>
    <button class="btn primary" id="vGo">${L("Los geht's", "Start")}</button>
    ${rev ? `<p class="muted small" style="text-align:center;margin:8px 0 0">${L(`Dazwischen: ${rev} ${rev === 1 ? "altes Wort" : "alte Wörter"} von früher`, `Mixed in: ${rev} older ${rev === 1 ? "word" : "words"} due today`)}</p>` : ""}
    <button class="btn ghost" id="vSet">${L("Einstellungen", "Settings")} · ${n} · ${esc(S.src === "rnd" ? S.lvl + " " + srcShort("rnd") : srcShort(S.src))}</button>`;
  shell(L(`${n} neue Wörter`, `${n} new words`), body, vocOpt({ redraw: vocPreview }));
  $("#vGo").onclick = () => { pvOpen = null; S.pv = 1; save(); vocSession(); window.scrollTo(0, 0); };
  $("#vSet").onclick = () => vocSettings(vocStart);
  document.querySelectorAll(".pv-row [data-w]").forEach(b => b.onclick = () => detail(+b.dataset.w, vocStart));
  fotoKeys().then(ks => ks.forEach(k => { const b = document.querySelector(`[data-ph="${k}"]`); if (b) b.classList.add("has"); })).catch(() => { });
  listPhotos();
  const inp = $("#pvIn"); let target = null;
  const pick = id => { target = id; inp.click(); };
  inp.onchange = () => { const f = inp.files && inp.files[0]; inp.value = ""; if (!f || target == null) return; const id = target;
    toast(L("Foto wird verkleinert …", "Shrinking photo …"));
    shrinkPhoto(f).then(b => fotoPut(id, b).then(() => { try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
      toast(L(`Foto gespeichert (${kb(b.size)})`, `Photo saved (${kb(b.size)})`)); pvOpen = null; if ($("#vGo")) vocPreview(); }))
      .catch(() => toast(L("Dieses Foto ließ sich nicht öffnen. Versuch ein anderes.", "Couldn't open this photo. Try another one."))); };
  document.querySelectorAll("[data-ph]").forEach(b => b.onclick = () => { const id = +b.dataset.ph; if (!b.classList.contains("has")) { pick(id); return; } pvOpen = pvOpen === id ? null : id; vocPreview(); });
  const chg = $("#pvChg"); if (chg) chg.onclick = () => pick(pvOpen);
  const del = $("#pvDel"); if (del) del.onclick = () => fotoDel(pvOpen).then(() => { toast(L("Foto entfernt", "Photo removed")); pvOpen = null; vocPreview(); }).catch(() => toast(L("Konnte das Foto nicht löschen", "Couldn't remove the photo")));
  document.querySelectorAll("[data-kx]").forEach(b => b.onclick = () => {
    if (!b.classList.contains("arm")) { document.querySelectorAll(".kx.arm").forEach(x => { x.classList.remove("arm"); x.textContent = L("Kenn ich", "I know it"); }); b.classList.add("arm"); b.textContent = L("Sicher?", "Sure?"); return; }
    vocKnow(+b.dataset.kx); vocStart(); });
}
function vocKnow(id) { const had = DB.set ? DB.set.ids.length : 0; pvOpen = null; setKnown(id, true); toast(DB.set && DB.set.ids.length === had ? L("Als bekannt markiert, neues Wort dafür", "Marked as known, swapped for a new word") : L("Als bekannt markiert. Keine weiteren Wörter in dieser Liste.", "Marked as known. No more words in this list.")); }

/* ---------- 2. the session: new words and due words, mixed ---------- */
function vocSession() {
  const nw = shuffle(setOpen()).map(id => ({ id, k: "new" })), rv = vocRevs().map(id => ({ id, k: "rev" })), q = [];
  while (nw.length || rv.length) { if (nw.length) q.push(nw.shift()); if (rv.length) q.push(rv.shift()); }
  VOC = { q, cur: null, learned: 0, rev: 0, rem: 0, rated: {}, missed: {}, noEar: false };
  if (!q.length) { vocEnd(); return; }
  vocAsk();
}
/* a word was swapped mid-session: bring the queue in line with the deck */
function vocSync() {
  const open = setOpen(), s = VOC;
  s.q = s.q.filter(x => x.k !== "new" || open.includes(x.id));
  open.forEach(id => { if (!s.q.some(x => x.k === "new" && x.id === id)) s.q.unshift({ id, k: "new" }); });
}
const vocLater = (it, n) => VOC.q.splice(Math.min(VOC.q.length, n + Math.floor(Math.random() * 2)), 0, it);
function vocStep(id) { // what a new word shows next
  const S = DB.set, st = S.st[id] || 0;
  if (!st && S.phase !== "drill" && !(S.sh || {})[id]) return "card";
  return st === 0 ? "ver" : st === 1 ? (TTS && !VOC.noEar ? "hor" : "ver") : "sch";
}
function vocAsk() {
  const s = VOC; if (!s) return;
  if (typeof recStop === "function") recStop();
  if (!s.q.length) { vocEnd(); return; }
  const it = s.q[0], w = BY[it.id];
  if (!s.cur || s.cur.it !== it || s.cur.over) s.cur = { it, w, mode: it.k === "rev" ? "rev" : vocStep(it.id), dir: it.k === "rev" ? (DB.cards[it.id].pd ? 1 : 0) : 0, open: false, over: false };
  const c = s.cur;
  if (c.mode === "rev") vocFlash(c); else if (c.mode === "card") vocCard(c); else vocTest(c);
  window.scrollTo(0, 0);
}
function vocShell(c, inner, after) {
  const S = DB.set, rv = VOC.q.filter(x => x.k === "rev").length, isNew = c.it.k === "new";
  const body = `<div class="vtop"><span class="vtag ${isNew ? "" : "old"}">${isNew ? L("Neu", "New") : `Box ${Math.max(1, DB.cards[c.w.id].lv)}`}</span><span>${S ? L(`${S.done.length} von ${S.ids.length} gelernt`, `${S.done.length} of ${S.ids.length} learned`) : ""}${S && rv ? " · " : ""}${rv ? L(`${rv} alte`, `${rv} older`) : ""}</span></div>
    <div class="card">${inner}</div><div id="after">${after || ""}</div>`;
  shell(L("Wortschatz", "Vocabulary"), body, vocOpt({ redraw: () => { if (!c.over) vocAsk(); } }));
}
const vocSpk = w => TTS ? `<button class="spk" data-say="${esc(vocSpoken(w))}" aria-label="${L("Wort anhören", "Play word")}">${ICON.spk}</button>` : "";
const vocFace = w => `<div class="w ${full(w).length > 18 ? "sm" : ""}">${head(w)}</div><div class="meta">${esc(metaLine(w))}</div>`;
/* first time you meet the word */
function vocCard(c) {
  const w = c.w;
  vocShell(c, `${vocSpk(w)}${vocFace(w)}<div class="en">${esc(w.en)}</div>${picSlot(w)}${exBlock(w)}`,
    `<button class="btn primary" id="nx">${L("Weiter", "Next")}</button><button class="btn ghost" id="kn">${L("Kenne ich schon", "I know this already")}</button>`);
  if (TTS) autoSay(vocSpoken(w)); showPhoto(w.id);
  $("#nx").onclick = () => { const S = DB.set; (S.sh || (S.sh = {}))[w.id] = 1; save(); VOC.q.shift(); vocLater(c.it, 2); c.over = true; vocAsk(); };
  $("#kn").onclick = () => { vocKnow(w.id); c.over = true; vocSync(); vocAsk(); };
}
/* the three steps of a new word */
function vocTest(c) {
  const w = c.w, dots = `<div style="margin-top:12px">${vocDots(w.id)}</div>`;
  if (c.mode === "sch") {
    const mic = typeof SRC !== "undefined" && SRC;
    vocShell(c, `<div class="mode">${L("Sag oder schreib es auf Deutsch", "Say or type it in German")}</div><div class="en" style="font-size:24px">${esc(w.en)}</div><div class="meta">${w.pos === "n" && w.art ? L("mit Artikel", "with its article") : w.pos === "v" ? L("Infinitiv", "infinitive") : ""}</div>
      <form id="f" autocomplete="off"><input class="inp" id="inp" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${L("Deine Antwort", "Your answer")}" placeholder="${L("auf Deutsch …", "in German …")}">
      <div class="uml">${["ä", "ö", "ü", "ß"].map(x => `<button type="button" data-c="${x}">${x}</button>`).join("")}</div>
      ${mic ? `<button type="button" class="vmic" id="mic">🎙 <span>${L("Sprechen", "Speak")}</span></button>` : ""}<div class="vmsg" id="vm" aria-live="polite"></div>
      <button class="btn petrol" type="submit" style="margin-top:4px">${L("Prüfen", "Check")}</button></form>${dots}`,
      `<button class="btn ghost" id="show">${L("Nicht tippen: laut sagen und aufdecken", "Don't type: say it out loud, then show me")}</button>`);
    const inp = $("#inp"), send = () => { const r = check(w, inp.value); inp.disabled = true; const ok = r === "ok" || r === "uml"; inp.classList.add(ok ? "ok" : "no"); vocAnswer(c, ok, r); };
    document.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const p = inp.selectionStart ?? inp.value.length; inp.value = inp.value.slice(0, p) + b.dataset.c + inp.value.slice(inp.selectionEnd ?? p); inp.focus(); try { inp.setSelectionRange(p + 1, p + 1); } catch (e) { } });
    $("#f").addEventListener("submit", e => { e.preventDefault(); if (c.over || !inp.value.trim()) return; send(); });
    $("#show").onclick = () => { if (c.over) return; recStop(); c.open = true; if (TTS) autoSay(vocSpoken(w));
      $("#f").hidden = true;
      $("#after").innerHTML = `<div class="fb"><b class="${artCls(w)}">${esc(full(w))}</b><div class="muted small">${esc(metaLine(w))}</div></div>${exBlock(w)}<div class="row2"><button class="btn ghost" id="no">${L("Falsch", "I was wrong")}</button><button class="btn primary" id="yes">${L("Richtig", "I was right")}</button></div>`;
      $("#no").onclick = () => vocAnswer(c, false, "self"); $("#yes").onclick = () => vocAnswer(c, true, "self"); };
    if (mic) $("#mic").onclick = () => {
      if (REC.on) { recStop(); return; }
      recStart({
        state: (on, m) => { const b = $("#mic"), v = $("#vm"); if (!b || c.over) return; b.classList.toggle("on", on); b.querySelector("span").textContent = on ? L("Ich höre zu …", "Listening …") : L("Sprechen", "Speak"); if (v && m) v.textContent = m; },
        interim: t => { const v = $("#vm"); if (v && t && !c.over) v.textContent = t; },
        final: t => { if (c.over || c.open || !$("#inp") || !t) return; inp.value = t; const r = check(w, t); recStop();
          if (r === "ok" || r === "uml") send(); else $("#vm").textContent = L("Das habe ich gehört. Nochmal sprechen, oder auf Prüfen tippen.", "That's what I heard. Speak again, or tap Check."); }
      }); };
    return;
  }
  if (!c.opts) c.opts = shuffle([w].concat(distractors(w)));
  const ear = c.mode === "hor";
  vocShell(c, `<div class="mode">${ear ? L("Was hörst du?", "What do you hear?") : L("Was heißt das?", "What does it mean?")}</div>
    ${ear ? `<button class="bigspk" id="rp" aria-label="${L("Nochmal anhören", "Play again")}">${ICON.spk}</button>` : vocFace(w)}
    <div class="opts">${c.opts.map((o, i) => `<button class="opt" data-o="${i}">${esc(o.en)}</button>`).join("")}</div>${dots}`,
    ear ? `<button class="btn ghost" id="ne">${L("Ich kann gerade nicht hören", "I can't listen right now")}</button>` : "");
  if (ear) { setTimeout(() => { if (VOC && VOC.cur === c && !c.over) say(full(w)); }, 150); $("#rp").onclick = () => say(full(w)); $("#ne").onclick = () => { hush(); VOC.noEar = true; c.mode = "ver"; vocAsk(); }; }
  document.querySelectorAll("[data-o]").forEach(b => b.onclick = () => { if (c.over) return; const ok = c.opts[+b.dataset.o].id === w.id;
    document.querySelectorAll("[data-o]").forEach(x => { x.disabled = true; if (c.opts[+x.dataset.o].id === w.id) x.classList.add("ok"); else if (x === b) x.classList.add("no"); else x.classList.add("dim"); });
    vocAnswer(c, ok); });
}
function vocDots(id) { const k = Math.min(SET_STREAK, (DB.set && DB.set.st[id]) || 0); return `<span class="sdots" style="padding:0" aria-label="${k}/${SET_STREAK}">${Array.from({ length: SET_STREAK }, (_, i) => `<i class="${i < k ? "on" : ""}"></i>`).join("")}</span>`; }
function vocAnswer(c, ok, why) {
  const s = VOC, S = DB.set, w = c.w, id = w.id; if (c.over || !S) return; c.over = true; recStop();
  const before = S.st[id] || 0;
  const apply = right => {
    S.st[id] = right ? before + 1 : Math.max(0, before - 1);
    s.q = s.q.filter(x => x !== c.it);
    if (right && S.st[id] >= SET_STREAK) { setLearn(id); s.learned++; if (!s.missed[id]) missDown(id); }
    else vocLater(c.it, right ? 3 : 2);
    if (!right && !s.missed[id]) { s.missed[id] = 1; missUp(id); }
    save();
  };
  if (why === "self") { apply(ok); vocAsk(); return; }
  const note = why === "uml" ? L("Tipp: mit Umlaut schreiben.", "Tip: write it with the umlaut.") : why === "noart" ? L("Der Artikel fehlt.", "The article is missing.") : why === "wrongart" ? L("Falscher Artikel.", "Wrong article.") : "";
  const last = ok && before + 1 >= SET_STREAK;
  if (TTS && c.mode !== "hor") autoSay(vocSpoken(w));
  // a typed miss waits for your tap, because another German word can be right too
  const own = !ok && c.mode === "sch" && why === "no"; if (!own) apply(ok);
  $("#after").innerHTML = `<div class="fb ${ok ? "good" : "bad"}"><b>${last ? L("Gelernt!", "Learned!") : ok ? L("Richtig.", "Correct.") : L("Nicht ganz.", "Not quite.")}</b> ${esc(note)} <span class="${artCls(w)}" style="font-weight:800">${esc(full(w))}</span> = ${esc(w.en)}<div class="muted small">${esc(metaLine(w))}${last ? " · " + L("kommt morgen wieder", "back tomorrow") : ""}</div></div>
    <button class="btn primary" id="nx">${L("Weiter", "Next")}</button>${own ? `<button class="btn ghost" id="mine">${L("Meine Antwort war auch richtig", "My answer was right too")}</button>` : ""}${exBlock(w)}`;
  const nx = $("#nx"); nx.onclick = () => { if (own) apply(false); vocAsk(); };
  if (own) $("#mine").onclick = () => { apply(true); vocAsk(); };
  setTimeout(() => { try { nx.focus({ preventScroll: true }); const over = nx.getBoundingClientRect().bottom - (document.querySelector(".tabs").getBoundingClientRect().top - 12); if (over > 0) window.scrollBy(0, over); } catch (e) { } }, 30);
}
/* an old word: flashcard, German → English one time, English → German the next */
function vocFlash(c) {
  const w = c.w, id = w.id, b = Math.max(1, DB.cards[id].lv);
  if (!c.open) {
    vocShell(c, c.dir ? `<div class="mode">${L("Sag es auf Deutsch", "Say it in German")}</div><div class="en" style="font-size:26px;margin:16px 0 6px">${esc(w.en)}</div><div class="meta">${w.pos === "n" && w.art ? L("mit Artikel und Plural", "with article and plural") : ""}</div>`
      : `${TTS ? `<button class="spk" data-say="${esc(full(w))}" aria-label="${L("Wort anhören", "Play word")}">${ICON.spk}</button>` : ""}<div class="mode">${L("Was heißt das?", "What does it mean?")}</div><div class="w ${full(w).length > 18 ? "sm" : ""}">${head(w)}</div>`,
      `<button class="btn petrol" id="show">${L("Aufdecken", "Show answer")}</button>`);
    if (!c.dir && TTS) autoSay(full(w));
    $("#show").onclick = () => { c.open = true; vocFlash(c); };
    return;
  }
  const again = VOC.rated[id], hint = r => again ? "" : r === 1 ? L("morgen", "tomorrow") : r === 2 ? L(`in ${WINT[b]} T.`, `in ${WINT[b]} d`) : b >= WMAX ? L("fertig", "done") : L(`in ${WINT[b + 1]} T.`, `in ${WINT[b + 1]} d`);
  vocShell(c, `${vocSpk(w)}${vocFace(w)}<div class="en">${esc(w.en)}</div>${picSlot(w)}${exBlock(w)}`,
    `<div class="g3 wrate">${[[1, L("Weiß ich nicht", "Don't remember"), "no"], [2, L("Wie vorher", "Same as before"), ""], [3, L("Weiß ich", "I remember"), "ok"]].map(([r, t, k]) => `<button data-rate="${r}" class="${k}"><b>${t}</b><span>${hint(r)}</span></button>`).join("")}</div>`);
  showPhoto(id); if (c.dir && TTS) autoSay(vocSpoken(w));
  document.querySelectorAll("[data-rate]").forEach(x => x.onclick = () => {
    if (c.over) return; c.over = true; const r = +x.dataset.rate, s = VOC; s.q.shift();
    if (!s.rated[id]) { s.rated[id] = r; s.rev++; if (r > 1) { s.rem++; missDown(id); } else missUp(id); rateWord(id, r); DB.cards[id].pd = c.dir ? 0 : 1; save(); }
    if (r === 1) vocLater(c.it, 4); // forgotten: once more in this session
    vocAsk(); window.scrollTo(0, 0);
  });
}

/* ---------- 3. done: more words, as often as you like ---------- */
function vocEnd() {
  const s = VOC || { learned: 0, rev: 0, rem: 0 }; VOC = null; setMaybeDone(); save();
  const draw = () => {
    const n = Math.min(setN(), srcCount(vocSrc()) || srcCount("rnd")), lv = vocLevel(), wait = vocDue().length;
    const did = s.learned || s.rev;
    const body = `<div class="result"><div class="pct">${did ? "✓" : "0"}</div><div class="lbl">${s.learned ? L(`${s.learned} ${s.learned === 1 ? "neues Wort" : "neue Wörter"} gelernt`, `${s.learned} new ${s.learned === 1 ? "word" : "words"} learned`) : s.rev ? L("Wiederholungen geschafft", "Reviews done") : L("Nichts mehr offen", "Nothing left to do")}</div>
      ${s.rev ? `<p class="muted">${L(`Alte Wörter: ${s.rem} von ${s.rev} gewusst`, `Older words: remembered ${s.rem} of ${s.rev}`)}</p>` : ""}</div>
      <div class="ctl"><div class="meter" style="padding:0"><div class="top">${L(`${LV()}-Wörter begonnen`, `${LV()} words started`)}<span>${lv.k} / ${lv.n}</span></div><div class="bar"><i class="s" style="width:${lv.n ? 100 * lv.k / lv.n : 0}%"></i></div></div></div>
      ${wait ? `<p class="muted small" style="text-align:center">${L(`${wait} weitere Wiederholungen warten bis morgen (höchstens ${vocCap()} am Tag).`, `${wait} more reviews wait until tomorrow (${vocCap()} a day at most).`)}</p>` : ""}
      ${n ? `<button class="btn primary" id="more">${L(`Noch ${n} Wörter`, `${n} more words`)}</button>` : `<p class="muted" style="text-align:center">${L(`Keine neuen ${LV()}-Wörter mehr. Wechsle auf Heute die Stufe.`, `No new ${LV()} words left. Switch level on Today.`)}</p>`}
      <button class="btn ghost" id="fin">${L("Fertig für jetzt", "Done for now")}</button><button class="btn ghost" id="vSet">${L("Einstellungen", "Settings")}</button>`;
    shell(L("Wortschatz", "Vocabulary"), body, vocOpt({ redraw: draw }));
    const m = $("#more"); if (m) m.onclick = () => { vocStart(); window.scrollTo(0, 0); };
    $("#fin").onclick = () => go(vocBack); $("#vSet").onclick = () => vocSettings(draw);
  };
  draw(); window.scrollTo(0, 0);
}

/* ---------- settings ---------- */
function vocSettings(back) {
  const chip = (k, v, l, on, off) => `<button class="chip" data-vs="${k}" data-v="${v}" aria-pressed="${on}" ${off ? "disabled style=opacity:.45" : ""}>${esc(l)}</button>`;
  const src = (v, l) => { const n = srcCount(v); return chip("vocSrc", v, `${l} · ${n}`, vocSrc() === v, !n); };
  const themes = levelThemes().filter(t => t !== "klein").map(t => src("t:" + t, THEME(t))).join("");
  const wrap = `style="flex-wrap:wrap;overflow:visible"`;
  const body = `<div class="h2">${L("Neue Wörter auf einmal", "New words at a time")}</div><div class="chips">${VOC_NS.map(n => chip("vocN", n, n, setN() === n)).join("")}</div>
    <div class="h2">${L("Höchstens so viele Wiederholungen am Tag", "Most reviews in a day")}</div><div class="chips">${VOC_CAPS.map(n => chip("vocCap", n, n, vocCap() === n)).join("")}</div>
    <p class="muted small" style="margin:0 2px">${L("Was darüber liegt, wartet bis zum nächsten Tag.", "Anything over that waits until the next day.")}</p>
    <div class="h2">${L("Neue Wörter aus", "New words from")}</div><div class="chips" ${wrap}>${src("rnd", L(`Zufällig aus ${LV()}`, `Random ${LV()}`))}${src("shk", "SHK")}${src("miss", L("Fehlerwörter", "Words I missed"))}${src("my", L("Meine Liste", "My list"))}${src("klein", L("Kleine Wörter", "Small words"))}${src("auto", L("Themen der Reihe nach", "Themes in order"))}</div>
    <div class="h2">${L("Oder nur ein Thema", "Or just one theme")}</div><div class="chips" ${wrap}>${themes}</div>
    <button class="btn ghost" id="vMy">${L("Meine Liste bearbeiten", "Edit my list")} (${(DB.myList || []).length})</button>
    <button class="btn primary" id="vOk">${L("Fertig", "Done")}</button>`;
  shell(L("Wortschatz-Einstellungen", "Vocabulary settings"), body, { back: L("Zurück", "Back"), noLevel: true, redraw: () => vocSettings(back) });
  $("#back").onclick = $("#vOk").onclick = () => back();
  $("#vMy").onclick = () => myListPage(() => vocSettings(back));
  document.querySelectorAll("[data-vs]").forEach(b => b.onclick = () => {
    const k = b.dataset.vs; DB[k] = k === "vocSrc" ? b.dataset.v : +b.dataset.v;
    // a deck you haven't started follows the new size straight away; the words already in it stay
    const S = DB.set;
    if (k === "vocN" && vocFresh(S)) {
      while (S.ids.length > setN()) { const id = S.ids.pop(); leaveSet(id); if (S.src === "my") DB.myList.unshift(id); }
      srcWords(S.src).slice(0, setN() - S.ids.length).forEach(id => { enterSet(id); S.ids.push(id); });
    }
    save(); const y = window.scrollY; vocSettings(back); window.scrollTo(0, y);
  });
}
