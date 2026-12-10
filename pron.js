/* =================================================================== AUSSPRACHE (pronunciation)
   Finds the words you keep saying wrong in the Speaking drill and teaches them.

   - Tracking: every attempt in the Speaking drill where the German was on screen is compared word by word.
     A target word the app heard as a different word (e.g. "Rohren" heard as "Lorenz") is a miss.
     A word left out at the end (you stopped early) counts for nothing. Speech-to-text writing a compound
     in two parts ("Wasser Fluss") counts as right. 3 misses in a row → it goes on your Pronunciation list.
     3 times right in a row (in the drill or on the word's page) → it comes off again.
   - Phonetic spelling: espeak-ng (the phonemizer of the MP3 voice, 1.6 MB, downloaded once) gives the
     sounds; the app splits them into syllables and writes them English-style: Rohren → ROH-ruhn.
   - Voice lesson per word (MP3, offline voice): normal, slow, syllable by syllable, normal twice,
     in your sentence, with gaps to repeat. Plus one MP3 per drill session with all its words.
     Kept in Voice notes.
   - Record me: records you saying the word, then plays the model and you back to back.
     Recordings stay in memory only (gone when you close the app).

   Uses DB, save, shell, L, EN, esc, $, toast, today, TTS, ICON, say, hush, getSynth, deVoice, loadVoices from
   index.html, SRC, recStart, recStop, AICON from aktiv.js, sdKey from sprechen.js, and VOICE, VOICE_CACHE,
   voiceLoad, voiceCached, voiceSentence, vBlobUrl, vScript, voiceProgText, VOICE_MB from tts-mp3.js,
   vnPut, vnGet, vnAll, vnPlay, VN from voicenotes.js.

   DB.pron = { w: { key: { t, run, okRun, miss, prob, s, en, heard, last, ph } }, cleared }
     run = misses in a row, okRun = right in a row while on the list, prob = day it went on the list ("" = not),
     s/en = the sentence it was in, heard = what the app heard instead, ph = its sounds (IPA from espeak).
   Only words with a running miss streak or on the list are kept.                                        */

const PR_MISS = 3, PR_OK = 3, PR_GIVEUP = 5;

(function addPrStyles() {
  const css = `
  .pr-list{background:var(--surface);border-radius:var(--r-md);box-shadow:var(--shadow);padding:2px 14px}
  .pr-row{display:flex;gap:10px;align-items:center;padding:11px 0;border-bottom:1px solid var(--line);cursor:pointer}
  .pr-row:last-child{border-bottom:0}
  .pr-row .tx{flex:1;min-width:0}
  .pr-row .tx b{font-size:18px;font-weight:800}
  .pr-row .sp{display:block;font-size:15px;font-weight:800;color:var(--petrol-soft);letter-spacing:.02em}
  .pr-row .chev{color:var(--muted);font-weight:800;font-size:20px}
  .pr-new{display:inline-block;margin-left:6px;font-size:10.5px;font-weight:800;letter-spacing:.05em;background:var(--amber-tint);color:var(--amber-ink);border-radius:6px;padding:1px 6px;vertical-align:middle}
  .pr-card{background:var(--surface);border-radius:var(--r-md);box-shadow:var(--shadow);padding:16px}
  .pr-big{display:flex;justify-content:space-between;align-items:center;gap:10px}
  .pr-big .w{font-size:30px;font-weight:800;line-height:1.2;word-break:break-word}
  .pr-big .sp{font-size:22px;font-weight:800;color:var(--petrol-soft);margin-top:4px;letter-spacing:.02em}
  .pr-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
  .pr-chips span{background:var(--bg);border:1.5px solid var(--line);border-radius:10px;padding:5px 10px;font-weight:800;font-size:15px}
  .pr-chips span.st{border-color:var(--amber);background:var(--amber-tint);color:var(--amber-ink)}
  .pr-tips{margin-top:12px;font-size:14px;line-height:1.5}
  .pr-tips div{padding:4px 0}
  .pr-tips b{color:var(--petrol-soft)}
  .pr-ex{margin-top:12px;border-top:1px solid var(--line);padding-top:10px;font-size:15px;line-height:1.45}
  .pr-ex .e{color:var(--muted);font-size:13.5px}
  .pr-meter{display:flex;gap:6px;justify-content:center;margin-top:8px}
  .pr-meter i{width:26px;height:8px;border-radius:4px;background:var(--line)}
  .pr-meter i.on{background:var(--good)}
  .pr-rec .big{background:var(--amber);color:var(--amber-ink)}
  .pr-rec .big.on{background:var(--bad);color:#fff;animation:sdPulse 1.2s ease-in-out infinite}
  .pr-note{font-size:13.5px;color:var(--muted);margin:6px 2px 0}`;
  try { const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st); } catch (e) { }
})();

function prDB() {
  if (!DB.pron || typeof DB.pron !== "object") DB.pron = {};
  const p = DB.pron;
  if (!p.w || typeof p.w !== "object") p.w = {};
  if (!(p.cleared >= 0)) p.cleared = 0;
  return p;
}
const prKey = w => sdKey(w);
const prClean = w => String(w || "").replace(/^[^A-Za-zÄÖÜäöüß0-9]+|[^A-Za-zÄÖÜäöüß0-9]+$/g, "");
const prCounts = k => !!k && k.length >= 2 && !/^\d+$/.test(k);
function prList() { const p = prDB(); return Object.keys(p.w).filter(k => p.w[k].prob).sort((a, b) => String(p.w[b].prob).localeCompare(String(p.w[a].prob)) || (p.w[b].miss - p.w[a].miss)); }
function prWatch() { const p = prDB(); return Object.keys(p.w).filter(k => !p.w[k].prob && p.w[k].run > 0); }

/* =================================================================== TRACKING */
/* line the attempt up with the target, word by word: which target words were heard right,
   which were heard as something else (miss), and which simply weren't said (left alone) */
function prAlign(heard, target) {
  const tok = s => String(s || "").replace(/…/g, " ").split(/\s+/).filter(Boolean);
  const A = tok(heard).map(w => ({ w, k: prKey(w) })).filter(x => x.k), B = tok(target).map(w => ({ w, k: prKey(w) })).filter(x => x.k);
  const n = A.length, m = B.length, res = B.map(b => ({ w: prClean(b.w), k: b.k, st: "" }));
  if (!m || n * m > 250000) return res;
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = A[i].k === B[j].k ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const pairs = []; let i = 0, j = 0;
  while (i < n && j < m) {
    if (A[i].k === B[j].k) { pairs.push([i, j]); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
  }
  pairs.forEach(([, jj]) => res[jj].st = "ok");
  // the gaps between matched words: heard extras vs. missing targets
  const anchors = [[-1, -1]].concat(pairs, [[n, m]]);
  for (let g = 0; g + 1 < anchors.length; g++) {
    const ex = []; for (let x = anchors[g][0] + 1; x < anchors[g + 1][0]; x++) ex.push(A[x]);
    const ms = []; for (let y = anchors[g][1] + 1; y < anchors[g + 1][1]; y++) ms.push(y);
    if (!ms.length) continue;
    // a compound written in parts ("Wasser Fluss") is right
    const used = new Set();
    ms.forEach(y => {
      for (let a = 0; a < ex.length; a++) for (let len = 2; len <= 3 && a + len <= ex.length; len++) {
        if (res[y].st) return;
        const run = ex.slice(a, a + len); if (run.some((_, q) => used.has(a + q))) continue;
        if (run.map(x => x.k).join("") === B[y].k) { res[y].st = "ok"; for (let q = 0; q < len; q++) used.add(a + q); }
      }
    });
    // what's left: pair missing targets with heard extras in order; a target with a heard word in its place is a miss
    const left = ex.filter((_, a) => !used.has(a)), mm = ms.filter(y => !res[y].st);
    mm.forEach((y, q) => { if (q < left.length) { res[y].st = "miss"; res[y].as = left[q].w; } });
  }
  return res;
}

/* called by the Speaking drill after every attempt. Returns { flag: [words now on the list], off: [words cleared] } */
function prTrack(heard, target, ctx) {
  const out = { flag: [], off: [], miss: [], seen: [] };
  if (!ctx || !ctx.visible || !heard) return out;
  const p = prDB(), t = today();
  prAlign(heard, target).forEach(r => {
    if (!prCounts(r.k) || !r.st) return;
    let e = p.w[r.k];
    if (r.st === "ok") {
      if (!e) return;
      e.run = 0;
      if (e.prob) {
        out.seen.push(r.k);
        e.okRun = (e.okRun || 0) + 1;
        if (e.okRun >= PR_OK) { delete p.w[r.k]; p.cleared++; out.off.push(r.w); }
      } else delete p.w[r.k];
      return;
    }
    if (!e) e = p.w[r.k] = { t: r.w, run: 0, okRun: 0, miss: 0, prob: "" };
    e.run++; e.miss++; e.okRun = 0; e.last = t; e.heard = r.as || ""; e.s = target; e.en = ctx.en || "";
    if (!e.t) e.t = r.w;
    out.miss.push(r.k); out.seen.push(r.k);
    if (!e.prob && e.run >= PR_MISS) { e.prob = t; out.flag.push(r.k); }
  });
  if (out.flag.length) prFill(out.flag).catch(() => { });
  return out;
}

/* =================================================================== SOUNDS (espeak via the voice's phonemizer) */
const PR_PH_FILES = ["tts/piper_phonemize.js", "tts/piper_phonemize.wasm", "tts/piper_phonemize.data"];
let PRPH = null, PRPH_LOADING = null;
async function prPhonLoad() {
  if (PRPH) return PRPH;
  if (typeof VOICE !== "undefined" && VOICE && VOICE.phon && window.createPiperPhonemize) return (PRPH = VOICE.phon);
  if (PRPH_LOADING) return PRPH_LOADING;
  PRPH_LOADING = (async () => {
    const c = await caches.open(VOICE_CACHE);
    // the three small phonemizer files are part of the MP3 voice; fetch just these if the voice isn't saved yet
    for (const f of PR_PH_FILES) {
      if (await c.match(f)) continue;
      const r = await fetch(f, { cache: "no-store" });
      if (!r.ok) throw new Error("download " + f + " " + r.status);
      await c.put(f, new Response(await r.blob(), { headers: { "Content-Type": r.headers.get("Content-Type") || "application/octet-stream" } }));
    }
    if (!window.createPiperPhonemize) await vScript(await vBlobUrl(c, "tts/piper_phonemize.js", "text/javascript"));
    PRPH = { wasm: await vBlobUrl(c, "tts/piper_phonemize.wasm", "application/wasm"), data: await vBlobUrl(c, "tts/piper_phonemize.data") };
    return PRPH;
  })();
  try { return await PRPH_LOADING; } catch (e) { PRPH_LOADING = null; throw e; }
}
let PRQ = Promise.resolve();
function prPhonemes(text) {
  const run = PRQ.then(async () => {
    const ph = await prPhonLoad();
    return new Promise((ok, bad) => {
      let done = false;
      window.createPiperPhonemize({
        print: d => { if (done) return; try { done = true; ok((JSON.parse(d).phonemes || []).join("")); } catch (e) { bad(e); } },
        printErr: m => { if (!done && /error/i.test(m)) { done = true; bad(new Error(m)); } },
        locateFile: u => u.endsWith(".wasm") ? ph.wasm : u.endsWith(".data") ? ph.data : u
      }).then(m => {
        m.callMain(["-l", "de", "--input", JSON.stringify([{ text }]), "--espeak_data", "/espeak-ng-data"]);
        setTimeout(() => { if (!done) { done = true; bad(new Error("no phonemes")); } }, 15000);
      }, bad);
    });
  });
  PRQ = run.catch(() => { });
  return run;
}
/* get the sounds for words that don't have them yet (needs the phonemizer: online once) */
async function prFill(keys) {
  const p = prDB(); let n = 0;
  for (const k of keys || prList()) {
    const e = p.w[k]; if (!e || e.ph) continue;
    const ph = await prPhonemes(e.t); if (ph) { e.ph = ph; n++; }
  }
  if (n) save();
  return n;
}

/* ---------- sounds → syllables → English-style spelling ---------- */
const PR_V = new Set(Array.from("aɑeɛiɪoɔuʊyʏøœəɐɜæɒʌɨɘɵɤɯɞᵻ"));
const PR_SHORT = new Set(["a", "ɛ", "ɪ", "ɔ", "ʊ", "ʏ", "œ", "y", "ø"]);
function prUnits(ph) {
  const cs = Array.from(String(ph || "")), out = []; let st = 0;
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i];
    if (c === "ˈ") { st = 1; continue; }
    if (c === "ˌ") { st = 2; continue; }
    if (c === "ː" || c === "ˑ") { const u = out[out.length - 1]; if (u) { u.long = true; u.raw += "ː"; } continue; }
    if (/[̀-ͯ]/.test(c)) { const u = out[out.length - 1]; if (u) { u.p = (u.p + c).normalize("NFC"); u.raw += c; } continue; }
    if (c === "ʔ" || /[\s.,!?;:'"()\-]/.test(c)) continue;
    const n = cs[i + 1];
    if (PR_V.has(c)) {
      let p = c;
      if ((c === "a" && (n === "ɪ" || n === "ʊ")) || (c === "ɔ" && (n === "ø" || n === "ʏ" || n === "y"))) { p += n; i++; }
      out.push({ p, raw: p, v: true, long: p.length > 1, st }); st = 0; continue;
    }
    let p = c;
    // affricates (ts, pf, tʃ) are one sound, but not p+f before l/r: Ab-fluss, not Apf-luss
    if ((c === "t" && (n === "s" || n === "ʃ")) || (c === "p" && n === "f" && !PR_LIQ.has(cs[i + 2])) || (c === "d" && n === "ʒ")) { p += n; i++; }
    out.push({ p, raw: p, v: false });
  }
  return out;
}
const PR_LIQ = new Set(["r", "ɾ", "ʁ", "ʀ", "l"]);
const PR_OBS = new Set(["p", "b", "t", "d", "k", "ɡ", "g", "f", "v", "ʃ"]);
function prOnsetOk(cl) {
  if (cl.length === 0) return true;
  if (cl.length === 1) return cl[0] !== "ŋ";
  const [a, b, c] = cl;
  if (cl.length === 2) {
    if (PR_OBS.has(a) && PR_LIQ.has(b)) return !((a === "t" || a === "d") && b === "l");
    if (a === "ʃ" && ["t", "p", "m", "n", "v"].includes(b)) return true;

    if ((a === "k" || a === "ts") && b === "v") return true;
    return false;
  }
  if (cl.length === 3) return a === "ʃ" && (b === "t" || b === "p") && PR_LIQ.has(c);
  return false;
}
function prSyllables(units) {
  const nuc = []; units.forEach((u, i) => { if (u.v) nuc.push(i); });
  if (!nuc.length) return units.length ? [{ on: units, nu: null, co: [], st: 1 }] : [];
  const syl = nuc.map(i => ({ on: [], nu: units[i], co: [], st: units[i].st || 0 }));
  syl[0].on = units.slice(0, nuc[0]);
  for (let k = 0; k + 1 < nuc.length; k++) {
    const cl = units.slice(nuc[k] + 1, nuc[k + 1]); let cut = cl.length;
    for (let n = Math.min(3, cl.length); n >= 0; n--) if (prOnsetOk(cl.slice(cl.length - n).map(u => u.p))) { cut = cl.length - n; break; }
    syl[k].co = cl.slice(0, cut); syl[k + 1].on = cl.slice(cut);
  }
  syl[syl.length - 1].co = units.slice(nuc[nuc.length - 1] + 1);
  if (syl.length === 1) syl[0].st = 1;
  return syl;
}
const PR_VSP = { "a": "a", "aː": "ah", "ɑ": "ah", "ɑː": "ah", "e": "ay", "eː": "ay", "ɛ": "eh", "ɛː": "eh", "ə": "uh", "ɐ": "uh", "ɜ": "uh",
  "i": "ee", "iː": "ee", "ɪ": "i", "o": "oh", "oː": "oh", "ɔ": "o", "u": "oo", "uː": "oo", "ʊ": "oo", "y": "ü", "yː": "ü", "ʏ": "ü",
  "ø": "ö", "øː": "ö", "œ": "ö", "aʊ": "ow", "ɔø": "oy", "ɔʏ": "oy", "ɔy": "oy", "æ": "a", "ʌ": "u", "ɒ": "o" };
const PR_CSP = { "ʃ": "sh", "ʒ": "zh", "ç": "ch", "x": "kh", "χ": "kh", "j": "y", "ŋ": "ng", "r": "r", "ɾ": "r", "ʁ": "r", "ʀ": "r",
  "ɡ": "g", "ts": "ts", "tʃ": "ch", "dʒ": "j", "pf": "pf", "c": "k", "ɲ": "ny", "β": "v", "ɣ": "g", "θ": "th", "ð": "th", "w": "v" };
const prCSp = u => PR_CSP[u.p] != null ? PR_CSP[u.p] : u.p;
function prVSp(u, hasOnset) {
  if (u.p === "aɪ") return hasOnset ? "y" : "eye";
  return PR_VSP[u.p + (u.long ? "ː" : "")] || PR_VSP[u.p] || u.p;
}
/* { sp: "ROH-ruhn", syl: ["ROH","ruhn"], stress: index, raw: ["rˈoː","rən"] } */
function prSpell(ph) {
  const syl = prSyllables(prUnits(ph));
  const parts = syl.map((s, i) => {
    let t = s.on.map(prCSp).join("") + (s.nu ? prVSp(s.nu, s.on.length > 0) : "") + s.co.map(prCSp).join("");
    // a short stressed vowel before one consonant: write that consonant twice (VAS-suh, not VA-suh)
    const nx = syl[i + 1];
    if (s.st === 1 && s.nu && !s.nu.long && PR_SHORT.has(s.nu.p) && !s.co.length && nx && nx.on.length === 1 && !["h", "j"].includes(nx.on[0].p)) t += prCSp(nx.on[0]);
    return s.st === 1 ? t.toUpperCase() : t;
  });
  const raw = syl.map(s => s.on.map(u => u.raw).join("") + (s.st === 1 && s.nu ? "ˈ" : "") + (s.nu ? s.nu.raw : "") + s.co.map(u => u.raw).join(""));
  return { sp: parts.join("-"), syl: parts, stress: syl.findIndex(s => s.st === 1), raw };
}
/* sound tips: only the ones this word needs */
function prTips(ph) {
  const us = prUnits(ph), syl = prSyllables(us), has = f => us.some(f), tips = [];
  if (has(u => ["y", "ʏ"].includes(u.p))) tips.push(["ü", L("Sag „ii“ und mach dabei die Lippen rund wie bei „uu“.", "Say “ee”, then round your lips as if for “oo”.")]);
  if (has(u => ["ø", "œ"].includes(u.p))) tips.push(["ö", L("Sag „ee“ und mach dabei die Lippen rund.", "Say “eh”, then round your lips.")]);
  if (has(u => u.p === "ç")) tips.push(["ch", L("Weich, wie das h in englisch „huge“, nie wie in „church“.", "Soft, like the h in “huge”, never like “church”.")]);
  if (has(u => u.p === "x" || u.p === "χ")) tips.push(["kh", L("Hinten im Hals, wie schottisch „loch“.", "At the back of the throat, like Scottish “loch”.")]);
  if (syl.some(s => s.on.some(u => PR_LIQ.has(u.p) && u.p !== "l"))) tips.push(["r", L("Hinten im Hals, ein leichtes Gurgeln. Die Zunge bleibt unten.", "At the back of the throat, a light gargle. Keep your tongue down.")]);
  if (has(u => u.p === "ɐ" || u.p === "ɜ")) tips.push(["uh (-er)", L("Ein lockeres „a/uh“, ohne englisches r.", "A relaxed “uh”, with no English r.")]);
  if (syl.length && syl[0].on.length && syl[0].on[0].p === "ts") tips.push(["ts", L("Wie das Ende von „cats“, auch am Wortanfang.", "Like the end of “cats”, even at the start of a word.")]);
  return tips;
}

/* =================================================================== AUDIO */
function prIds(raw) {
  const M = VOICE.cfg.phoneme_id_map, o = [1, 0];
  for (const c of Array.from(raw)) { const v = M[c]; if (v) o.push(v[0], 0); }
  o.push(2); return o;
}
async function prSynth(raw, ls) {
  const { ort, sess, cfg } = VOICE, ids = prIds(raw), inf = cfg.inference || {};
  const feeds = {
    input: new ort.Tensor("int64", BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
    input_lengths: new ort.Tensor("int64", BigInt64Array.from([BigInt(ids.length)]), [1]),
    scales: new ort.Tensor("float32", Float32Array.from([inf.noise_scale ?? 0.667, ls || 1, inf.noise_w ?? 0.8]), [3])
  };
  if (cfg.num_speakers > 1) feeds.sid = new ort.Tensor("int64", BigInt64Array.from([0n]), [1]);
  const out = await sess.run(feeds);
  return Float32Array.from((out.output || out[sess.outputNames[0]]).data);
}
function prNorm(pcm, peak) { let m = 0; for (const v of pcm) m = Math.max(m, Math.abs(v)); if (m > 0.01) { const f = peak / m; for (let i = 0; i < pcm.length; i++) pcm[i] *= f; } return pcm; }
const prSil = sec => new Float32Array(Math.round(VOICE.cfg.audio.sample_rate * sec));
function prJoin(list) { const n = list.reduce((k, p) => k + p.length, 0), all = new Float32Array(n); let o = 0; list.forEach(p => { all.set(p, o); o += p.length; }); return all; }
function prMp3(pcm) {
  const sr = VOICE.cfg.audio.sample_rate, all = new Int16Array(pcm.length);
  for (let j = 0; j < pcm.length; j++) { const v = Math.max(-1, Math.min(1, pcm[j])); all[j] = v < 0 ? v * 32768 : v * 32767; }
  const enc = new window.lamejs.Mp3Encoder(1, sr, 64), out = [];
  for (let j = 0; j < all.length; j += 1152) { const b = enc.encodeBuffer(all.subarray(j, j + 1152)); if (b.length) out.push(new Uint8Array(b)); }
  const end = enc.flush(); if (end.length) out.push(new Uint8Array(end));
  return { blob: new Blob(out, { type: "audio/mpeg" }), secs: Math.round(pcm.length / sr) };
}
function prWav(pcm) {
  const sr = VOICE.cfg.audio.sample_rate, n = pcm.length, b = new DataView(new ArrayBuffer(44 + n * 2)), w = (o, s) => { for (let i = 0; i < s.length; i++) b.setUint8(o + i, s.charCodeAt(i)); };
  w(0, "RIFF"); b.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, sr, true); b.setUint32(28, sr * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, "data"); b.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) { const v = Math.max(-1, Math.min(1, pcm[i])); b.setInt16(44 + i * 2, v < 0 ? v * 32768 : v * 32767, true); }
  return new Blob([b], { type: "audio/wav" });
}
/* one word's lesson: normal · slow · syllables · normal ×2 · in your sentence · normal, with gaps to repeat */
async function prLessonPcm(e) {
  const sp = prSpell(e.ph), norm = p => prNorm(p, 0.5);
  const word = norm(await prSynth(e.ph, 1)), slow = norm(await prSynth(e.ph, 1.7));
  const seq = [prSil(0.3), word, prSil(1.5), slow, prSil(1.8)];
  if (sp.raw.length > 1) {
    for (let i = 0; i < sp.raw.length; i++) { seq.push(norm(await prSynth(sp.raw[i], 1.3)), prSil(i + 1 < sp.raw.length ? 0.45 : 1.6)); await new Promise(r => setTimeout(r, 0)); }
  }
  seq.push(word, prSil(1.5), word, prSil(1.8));
  if (e.s) { try { seq.push(norm(Float32Array.from(await voiceSentence(e.s))), prSil(2.2)); } catch (er) { } }
  seq.push(word, prSil(0.6));
  return prJoin(seq);
}
const prNoteId = k => "pr:" + k;
/* make the lessons for these words (one MP3 each) and, with session, one MP3 with all of them */
async function prMakeLessons(keys, opt = {}) {
  const p = prDB(), ok = keys.filter(k => p.w[k] && p.w[k].ph), pcms = [];
  for (let i = 0; i < ok.length; i++) {
    const e = p.w[ok[i]];
    if (opt.onStep) opt.onStep(i, ok.length, e.t);
    const pcm = await prLessonPcm(e); pcms.push(pcm);
    const { blob, secs } = prMp3(pcm);
    await vnPut({ id: prNoteId(ok[i]), atomId: null, which: "pron", title: `${e.t} · ${prSpell(e.ph).sp}`, blob, secs, src: e.ph, at: Date.now() });
    await new Promise(r => setTimeout(r, 0));
  }
  let sid = null;
  if (opt.session && pcms.length > 1) {
    if (opt.onStep) opt.onStep(ok.length, ok.length, "");
    const all = []; pcms.forEach((x, i) => { all.push(x); if (i + 1 < pcms.length) all.push(prSil(1.5)); });
    const { blob, secs } = prMp3(prJoin(all));
    const day = (() => { try { return new Date().toLocaleDateString(EN() ? "en-GB" : "de-DE", { day: "numeric", month: "short" }); } catch (e) { return today(); } })();
    sid = "prs:" + Date.now().toString(36);
    await vnPut({ id: sid, atomId: null, which: "prons", title: L(`Aussprache ${day} · ${ok.length} Wörter`, `Pronunciation ${day} · ${ok.length} words`), blob, secs, src: ok.join(","), at: Date.now() });
  }
  return { ids: ok.map(prNoteId), sid };
}

/* ---------- model voice + your recording ---------- */
const PR_MODEL = {}, PR_MINE = {};
let PR_AU = null, PRR = null;
function prStopAudio() { try { if (PR_AU) PR_AU.pause(); } catch (e) { } hush(); }
function prPlayUrl(url) {
  return new Promise(res => {
    try { if (typeof VN !== "undefined" && VN.au && !VN.au.paused) VN.au.pause(); } catch (e) { }
    if (!PR_AU) PR_AU = new Audio();
    const au = PR_AU, fin = () => { au.onended = au.onerror = null; res(); };
    au.onended = au.onerror = fin; au.src = url; au.play().catch(fin);
  });
}
function prSpeak(text, rate) {
  return new Promise(res => {
    if (text && typeof appVoiceOn === "function" && appVoiceOn()) { try { getSynth() && getSynth().cancel(); } catch (e) { } avSpeak(text, rate || .85).then(() => res(), () => res()); return; }
    const s = getSynth(); if (!s || !text) { res(); return; }
    let done = false; const fin = () => { if (!done) { done = true; res(); } };
    try {
      s.cancel(); if (!deVoice) loadVoices();
      const u = new SpeechSynthesisUtterance(text); u.lang = "de-DE"; if (deVoice) u.voice = deVoice; u.rate = rate || .85;
      u.onend = u.onerror = fin; s.speak(u); setTimeout(fin, 7000);
    } catch (e) { fin(); }
  });
}
/* the model: the offline voice when it's on the phone (same voice as the lessons), else the phone's own voice */
async function prModel(k, onLoad) {
  const e = prDB().w[k]; if (!e) return;
  if (!PR_MODEL[k] && e.ph) {
    try {
      if (!VOICE && await voiceCached()) { if (onLoad) onLoad(); await voiceLoad(); }
      if (VOICE) PR_MODEL[k] = URL.createObjectURL(prWav(prNorm(await prSynth(e.ph, 1), 0.6)));
    } catch (er) { }
  }
  if (PR_MODEL[k]) await prPlayUrl(PR_MODEL[k]); else await prSpeak(e.t, .8);
}
const prCanRec = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
async function prRecord(onState) {
  recStop(); prStopAudio();
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  return new Promise((res, rej) => {
    const chunks = []; let mr;
    try { mr = new MediaRecorder(stream); } catch (e) { stream.getTracks().forEach(t => t.stop()); rej(e); return; }
    mr.ondataavailable = ev => { if (ev.data && ev.data.size) chunks.push(ev.data); };
    mr.onstop = () => {
      stream.getTracks().forEach(t => t.stop()); if (PRR) clearTimeout(PRR.t); PRR = null; onState(false);
      const b = new Blob(chunks, { type: mr.mimeType || "audio/webm" }); res(b.size ? URL.createObjectURL(b) : null);
    };
    PRR = { mr, t: setTimeout(() => { try { mr.stop(); } catch (e) { } }, 6000) };
    mr.start(); onState(true);
  });
}
function prRecStop() { if (PRR && PRR.mr && PRR.mr.state !== "inactive") try { PRR.mr.stop(); } catch (e) { } }

/* =================================================================== PAGES */
function prRowHtml(k, isNew) {
  const e = prDB().w[k]; if (!e) return "";
  const sp = e.ph ? prSpell(e.ph).sp : "…";
  return `<div class="pr-row" data-prw="${esc(k)}"><div class="tx"><b>${esc(e.t)}</b>${isNew ? `<span class="pr-new">${L("NEU", "NEW")}</span>` : ""}<span class="sp">${esc(sp)}</span>
    <span class="muted small">${e.miss ? L(`${e.miss}× falsch gehört`, `misheard ${e.miss}×`) : L("selbst hinzugefügt", "added by you")}${e.okRun ? " · " + L(`${e.okRun}/${PR_OK} richtig`, `${e.okRun}/${PR_OK} right`) : ""}</span></div>
    ${TTS ? `<button class="spk" data-say="${esc(e.t)}" aria-label="${L("Anhören", "Play")}">${ICON.spk}</button>` : ""}<span class="chev">›</span></div>`;
}
function prBindRows(host, back) {
  host.querySelectorAll("[data-prw]").forEach(r => r.onclick = ev => { if (ev.target.closest("[data-say]")) return; prWord(r.dataset.prw, back); });
}

/* voice lessons panel: progress, then play */
async function prLessonCtl(el, keys, opt = {}) {
  if (!el) return;
  const p = prDB();
  keys = keys.filter(k => p.w[k]);
  if (!keys.length) { el.innerHTML = ""; return; }
  const note = t => { const n = el.querySelector(".pr-note"); if (n) n.textContent = t; };
  const idle = async () => {
    const have = (await Promise.all(keys.map(k => vnGet(prNoteId(k)).catch(() => null)))).filter(Boolean);
    if (!el.isConnected) return;
    const stale = have.filter(r => r.src !== (p.w[r.id.slice(3)] || {}).ph).length;
    const all = have.length === keys.length && !stale;
    el.innerHTML = `<div class="row2" style="margin-top:10px">${have.length ? `<button class="btn primary" id="prPlay">${L(`▶ Lektionen (${have.length})`, `▶ Lessons (${have.length})`)}</button>` : ""}
      ${all ? "" : `<button class="btn ${have.length ? "ghost" : "petrol"}" id="prMake">${have.length ? L("Fehlende machen", "Make missing ones") : L(`Sprach-Lektionen machen (${keys.length})`, `Make voice lessons (${keys.length})`)}</button>`}</div>
      <p class="pr-note"></p>`;
    voiceSaved().then(got => { if (!VOICE && got < VOICE_TOTAL && el.isConnected) note(L(`Die Lektionen brauchen die deutsche Stimme (${VOICE_MB} MB, einmalig). Am besten im WLAN.`, `The lessons need the German voice (${VOICE_MB} MB, once). Best on Wi-Fi.`)); });
    const pl = el.querySelector("#prPlay"); if (pl) pl.onclick = () => vnPlay(keys.filter(k => have.some(r => r.id === prNoteId(k))).map(prNoteId), 0);
    const mk = el.querySelector("#prMake"); if (mk) mk.onclick = () => run(keys.filter(k => !have.some(r => r.id === prNoteId(k) && r.src === p.w[k].ph)));
  };
  const run = async list => {
    el.innerHTML = `<p class="pr-note">${L("Wird vorbereitet …", "Getting ready …")}</p>`;
    try {
      await prFill(list);
      await voiceLoad((got, tot) => note(voiceProgText(got, tot)));
      note(L("Lektionen werden erstellt …", "Making the lessons …"));
      const r = await prMakeLessons(list, { session: !!opt.session, onStep: (i, n, w) => note(i < n ? L(`Lektion ${i + 1} von ${n}: ${w}`, `Lesson ${i + 1} of ${n}: ${w}`) : L("Alle zusammen als eine MP3 …", "All together as one MP3 …")) });
      if (!el.isConnected) { toast(L("Lektionen in Sprachnotizen gespeichert", "Lessons saved to Voice notes")); return; }
      await idle();
      if (r.sid) {
        el.insertAdjacentHTML("afterbegin", `<button class="btn primary" id="prSess" style="margin-top:10px">${L(`▶ Alle ${r.ids.length} am Stück`, `▶ All ${r.ids.length} in one go`)}</button>`);
        el.querySelector("#prSess").onclick = () => vnPlay([r.sid], 0);
      }
      note(L("In deinen Sprachnotizen gespeichert ✓", "Saved to your voice notes ✓"));
    } catch (e) {
      if (!el.isConnected) return;
      await idle();
      note(navigator.onLine === false && !VOICE ? L("Für den ersten Download brauchst du Internet. Danach geht es offline.", "You need internet for the first download. After that it works offline.") : L("Das hat nicht geklappt. Versuch es nochmal.", "That didn't work. Please try again.") + " (" + (e && e.message || e) + ")");
    }
  };
  await idle();
  if (opt.auto) { const hasAll = (await Promise.all(keys.map(k => vnGet(prNoteId(k)).catch(() => null)))).every(r => r && r.src === (p.w[k] || {}).ph); if (!hasAll || opt.session) { if (await voiceCached()) run(keys); } }
}

/* at the end of a Speaking drill */
function prDrillEnd(host, sp) {
  if (!host || !sp) return;
  const p = prDB(), seen = Object.keys(sp.seen || {});
  const keys = seen.filter(k => p.w[k] && p.w[k].prob), isNew = new Set(Object.keys(sp.flag || {}));
  const watch = Object.keys(sp.miss || {}).filter(k => p.w[k] && !p.w[k].prob && p.w[k].run > 0);
  const off = sp.off || [];
  if (!keys.length && !watch.length && !off.length) { host.innerHTML = ""; return; }
  host.innerHTML = `${keys.length ? `<div class="sec-h">${L("Wörter zum Üben (Aussprache)", "Words to work on (pronunciation)")}</div>
      <div class="pr-list">${keys.map(k => prRowHtml(k, isNew.has(k))).join("")}</div><div id="prLes"></div>` : ""}
    ${watch.length ? `<p class="muted small" style="margin:10px 2px 0">${L("Im Blick: ", "Watching: ")}${watch.map(k => `<b>${esc(p.w[k].t)}</b> (${p.w[k].run}/${PR_MISS})`).join(", ")}</p>` : ""}
    ${off.length ? `<p class="small" style="margin:8px 2px 0;color:var(--good);font-weight:800">${L("Geschafft, von der Liste: ", "Nailed it, off the list: ")}${off.map(esc).join(", ")} ✓</p>` : ""}
    <button class="linkbtn" id="prOpen" style="margin-top:8px">${L("Alle Aussprache-Wörter ›", "All pronunciation words ›")}</button>`;
  const back = { label: L("Sprechtraining", "Speaking drill"), fn: () => sdHub() };
  prBindRows(host, back);
  host.querySelector("#prOpen").onclick = () => prPage(back);
  if (keys.length) { prFill(keys).then(n => { if (n && host.isConnected) host.querySelectorAll("[data-prw]").forEach(r => { const x = document.createElement("div"); x.innerHTML = prRowHtml(r.dataset.prw, isNew.has(r.dataset.prw)); r.replaceWith(x.firstElementChild); prBindRows(host, back); }); }).catch(() => { }); prLessonCtl(host.querySelector("#prLes"), keys, { session: true, auto: true }); }
}

/* add a word by hand: straight onto the list; uses a sentence from your atoms if one has it */
function prAddWord(text) {
  const t = prClean(String(text || "").trim().split(/\s+/)[0]), k = prKey(t), p = prDB();
  if (!prCounts(k)) { toast(L("Bitte ein Wort eingeben", "Please type a word")); return false; }
  if (p.w[k] && p.w[k].prob) { toast(L("Steht schon auf der Liste", "Already on the list")); return false; }
  const e = p.w[k] || (p.w[k] = { t, run: 0, okRun: 0, miss: 0 });
  e.t = t; e.prob = today(); e.okRun = 0; e.added = 1;
  try {
    const hit = typeof allSents === "function" && allSents().find(({ s: x }) => x && x.de && plain(x.de).split(/\s+/).some(w => prKey(w) === k));
    if (hit) { e.s = plain(stripGuess(hit.s.de)); e.en = hit.s.en || ""; }
  } catch (er) { }
  save(); toast(L(`${t} hinzugefügt`, `${t} added`));
  prFill([k]).catch(() => { });
  return true;
}

/* the list (Active → Pronunciation) */
let PR_BACK = null;
function prPage(back) {
  recStop(); prRecStop(); prStopAudio();
  if (back) PR_BACK = back;
  const p = prDB(), list = prList(), watch = prWatch();
  const body = `<p class="muted" style="margin-top:4px">${L("Wörter, die die App im Sprechtraining dreimal hintereinander falsch gehört hat. Mit Lautschrift, Sprach-Lektion und deiner eigenen Aufnahme zum Vergleichen.", "Words the app heard wrong 3 times in a row in the Speaking drill. With phonetic spelling, a voice lesson and your own recording to compare.")}</p>
    ${list.length ? `<div class="pr-list">${list.map(k => prRowHtml(k, p.w[k].prob === today())).join("")}</div><div id="prLes"></div>`
      : `<div class="note">${L("Noch keine Wörter. Sprich im Sprechtraining (mit sichtbarem Deutsch). Ein Wort, das dreimal hintereinander falsch ankommt, landet hier.", "No words yet. Use the Speaking drill (with the German shown). A word that comes out wrong 3 times in a row lands here.")}</div>`}
    ${list.length && SRC ? `<button class="btn primary" id="prAll" style="margin-top:12px">${L(`Alle üben (${list.length})`, `Practise all (${list.length})`)}</button>` : ""}
    ${watch.length ? `<p class="muted small" style="margin:10px 2px 0">${L("Im Blick: ", "Watching: ")}${watch.map(k => `<b>${esc(p.w[k].t)}</b> (${p.w[k].run}/${PR_MISS})`).join(", ")}</p>` : ""}
    <div class="sec-h">${L("Wort selbst hinzufügen", "Add a word yourself")}</div>
    <div style="display:flex;gap:8px;align-items:center"><input class="tin" id="prIn" style="margin-top:0" placeholder="${L("z. B. Rohren", "e.g. Rohren")}" autocapitalize="off" autocomplete="off" spellcheck="false"><button class="btn petrol" id="prAdd" style="width:auto;margin:0;padding:11px 16px">${L("Hinzufügen", "Add")}</button></div>
    ${p.cleared ? `<p class="small" style="margin:8px 2px 0;color:var(--good);font-weight:800">${L(`${p.cleared} Wörter geschafft ✓`, `${p.cleared} words nailed ✓`)}</p>` : ""}
    <details class="fold"><summary>${L("So funktioniert's", "How it works")}</summary><div class="in small">
      <p style="margin-top:0">${L("Gezählt wird nur, wenn das Deutsch auf dem Bildschirm stand (sonst könnte ein Fehler auch Vergessen sein). Hört die App ein anderes Wort an der Stelle, ist das ein Fehler für dieses Wort. Hörst du vorher auf, zählt das fehlende Ende nicht.", "Only attempts with the German on screen count (otherwise a miss might just be forgetting). If the app hears a different word in its place, that's a miss for the word. If you stop early, the missing end doesn't count.")}</p>
      <p>${L(`${PR_MISS}× hintereinander falsch: auf die Liste. ${PR_OK}× hintereinander richtig (im Sprechtraining oder hier mit „Sag es“): wieder runter.`, `${PR_MISS}× wrong in a row: onto the list. ${PR_OK}× right in a row (in the drill or here with “Say it”): off again.`)}</p>
      <p>${L("Die Lautschrift ist englisch gelesen, die Silbe in GROSSBUCHSTABEN wird betont. Speech-to-text verhört sich manchmal auch bei richtiger Aussprache: Vergleich mit deiner Aufnahme, und lösch ein Wort, wenn du sicher bist.", "Read the spelling as English; the syllable in CAPITALS is stressed. Speech-to-text sometimes mishears even good pronunciation: compare with your own recording, and remove a word if you're sure.")}</p>
      <p style="margin-bottom:0">${L("Jede Lektion: normal, langsam, Silbe für Silbe, zweimal normal, in deinem Satz, mit Pausen zum Nachsprechen. Sie landen in den Sprachnotizen.", "Each lesson: normal, slow, syllable by syllable, normal twice, in your sentence, with gaps to repeat it. They land in Voice notes.")}</p></div></details>`;
  shell(L("Aussprache", "Pronunciation"), body, { back: (PR_BACK && PR_BACK.label) || L("Aktiv", "Active"), backTo: "aktiv", redraw: () => prPage() });
  if (PR_BACK && PR_BACK.fn) { const f = PR_BACK.fn; $("#back").onclick = () => { PR_BACK = null; f(); }; }
  else $("#back").onclick = () => { PR_BACK = null; go("aktiv"); };
  const host = $("#app"), wb = { label: L("Aussprache", "Pronunciation"), fn: () => prPage() };
  prBindRows(host, wb);
  const all = $("#prAll"); if (all) all.onclick = () => prWord(list[0], wb, { keys: list.slice(), i: 0, miss: {} });
  const inp = $("#prIn"), add = () => { if (prAddWord(inp.value)) prPage(); };
  $("#prAdd").onclick = add; inp.onkeydown = ev => { if (ev.key === "Enter") add(); };
  if (list.length) {
    prFill(list).then(n => { if (n && $("#prLes") && !document.querySelector(".pr-card")) prPage(); }).catch(() => { });
    prLessonCtl($("#prLes"), list, { session: false, auto: false });
  }
}

/* one word */
let PR_AUTO = null;
function prWord(k, back, q) {
  recStop(); prRecStop(); prStopAudio(); clearTimeout(PR_AUTO);
  const p = prDB(), e = p.w[k];
  if (!e) { if (q && q.i + 1 < q.keys.length) { prWord(q.keys[q.i + 1], back, Object.assign(q, { i: q.i + 1 })); return; } prPage(); return; }
  // Practise all: on to the next word (right, cleared, or PR_GIVEUP misses in a row)
  const nextWord = () => {
    clearTimeout(PR_AUTO); recStop();
    if (q.i + 1 < q.keys.length) { prWord(q.keys[q.i + 1], back, Object.assign(q, { i: q.i + 1 })); window.scrollTo(0, 0); }
    else { toast(L("Runde fertig", "Round done")); prPage(); }
  };
  const back2 = back || { label: L("Aussprache", "Pronunciation"), fn: () => prPage() };
  const sp = e.ph ? prSpell(e.ph) : null, tips = e.ph ? prTips(e.ph) : [];
  const body = `${q ? `<div class="sd-nav"><span></span><div class="c">${L(`Wort ${q.i + 1} von ${q.keys.length}`, `Word ${q.i + 1} of ${q.keys.length}`)}</div><button id="prSkip">${q.i + 1 < q.keys.length ? "›" : L("Ende", "End")}</button></div><div class="prog"><i style="width:${100 * (q.i + 1) / q.keys.length}%"></i></div>` : ""}<div class="pr-card">
      <div class="pr-big"><div><div class="w">${esc(e.t)}</div><div class="sp">${sp ? esc(sp.sp) : `<span class="muted small">${L("Lautschrift kommt, sobald du einmal online bist.", "Spelling comes once you're online.")}</span>`}</div></div>
        <button class="spk" id="prHear" aria-label="${L("Anhören", "Play")}">${ICON.spk}</button></div>
      ${sp && sp.syl.length > 1 ? `<div class="pr-chips">${sp.syl.map((s, i) => `<span class="${i === sp.stress ? "st" : ""}">${esc(s)}</span>`).join("")}</div>` : ""}
      ${tips.length ? `<div class="pr-tips">${tips.filter(t => t[1]).map(t => `<div><b>${esc(t[0])}</b>: ${esc(t[1])}</div>`).join("")}</div>` : ""}
      ${e.s ? `<div class="pr-ex">${esc(e.s)}<div class="e">${esc(e.en || "")}</div>${e.heard ? `<div class="e" style="margin-top:4px">${L("Zuletzt gehört als:", "Last heard as:")} <b style="color:var(--bad)">${esc(e.heard)}</b></div>` : ""}</div>` : ""}
    </div>
    <div id="prLes"></div>
    ${SRC ? `<div class="sec-h">${L("Sag es", "Say it")}</div>
      <div class="sd-mic"><button class="big" id="prMic" aria-label="${L("Sprechen", "Speak")}">${AICON.mic}</button><span class="st" id="prSt">${L("Tippen und das Wort sagen", "Tap and say the word")}</span></div>
      <div class="sd-heard" id="prHd"></div><div class="pr-meter">${Array.from({ length: PR_OK }, (_, i) => `<i class="${i < (e.okRun || 0) ? "on" : ""}"></i>`).join("")}</div>
      <p class="muted small" style="text-align:center;margin:4px 0 0">${L(`${PR_OK}× hintereinander richtig, dann ist es von der Liste.`, `${PR_OK}× right in a row and it's off the list.`)}</p>` : ""}
    ${prCanRec() ? `<div class="sec-h">${L("Mich aufnehmen und vergleichen", "Record me and compare")}</div>
      <div class="sd-mic pr-rec"><button class="big" id="prRec" aria-label="${L("Aufnehmen", "Record")}">${AICON.mic}</button><span class="st" id="prRSt">${L("Tippen, Wort sagen, Stopp tippen", "Tap, say the word, tap Stop")}</span></div>
      <div id="prCmp"></div>` : ""}
    <div class="msg" id="prMsg"></div>
    <button class="btn ghost" id="prDel" style="margin-top:18px">${L("Von der Liste nehmen", "Remove from the list")}</button>`;
  shell(e.t, body, { back: back2.label, backTo: "aktiv", redraw: () => prWord(k, back2, q) });
  $("#back").onclick = () => { clearTimeout(PR_AUTO); prRecStop(); recStop(); prStopAudio(); back2.fn(); };
  const sk = $("#prSkip"); if (sk) sk.onclick = nextWord;
  const autoNext = (why, ms) => {
    if (!q) return;
    const hd = $("#prHd"); if (!hd) return;
    hd.insertAdjacentHTML("beforeend", `<div class="sd-tries" id="prAutoN">${why} ${q.i + 1 < q.keys.length ? L("Gleich kommt das nächste Wort …", "Next word in a moment …") : L("Gleich fertig …", "Finishing in a moment …")} <button class="linkbtn" id="prStay" style="display:inline;margin:0 0 0 4px">${L("Hierbleiben", "Stay here")}</button></div>`);
    $("#prStay").onclick = () => { clearTimeout(PR_AUTO); const n = $("#prAutoN"); if (n) n.remove(); };
    PR_AUTO = setTimeout(() => { if (hd.isConnected) nextWord(); }, ms);
  };
  const msg = t => { const m = $("#prMsg"); if (m) m.textContent = t; };
  $("#prHear").onclick = () => prModel(k, () => msg(L("Stimme wird geladen …", "Loading the voice …"))).then(() => msg(""));
  prLessonCtl($("#prLes"), [k], { session: false, auto: false });
  if (!e.ph) prFill([k]).then(n => { if (n && $("#prHear") && document.querySelector(".pr-card")) prWord(k, back2); }).catch(() => { });

  // Say it: speech recognition on the single word
  const mic = $("#prMic");
  if (mic) {
    const stEl = $("#prSt"), hd = $("#prHd");
    let fin = "", intr = "", quiet = null, live = false;
    const paint = () => { if (hd && hd.isConnected) hd.innerHTML = esc(fin) + (intr ? ` <span class="int">${esc(intr)}</span>` : ""); };
    const judge = heard => {
      const toks = String(heard).split(/\s+/).map(prKey).filter(Boolean);
      let ok = toks.includes(k);
      for (let a = 0; !ok && a < toks.length; a++) for (let len = 2; len <= 3 && a + len <= toks.length; len++) if (toks.slice(a, a + len).join("") === k) ok = true;
      const x = prDB().w[k]; if (!x) return;
      if (ok) {
        x.okRun = (x.okRun || 0) + 1; x.run = 0;
        if (x.okRun >= PR_OK) { delete prDB().w[k]; prDB().cleared++; save(); hd.innerHTML = `<div class="sd-ok">${L("Geschafft! Von der Liste ✓", "Nailed it! Off the list ✓")}</div>`; mic.disabled = true; autoNext("", 1400); return; }
        if (q) q.miss[k] = 0;
      } else { x.okRun = 0; x.miss++; x.heard = heard; if (q) q.miss[k] = (q.miss[k] || 0) + 1; }
      save();
      if (typeof logDay === "function") logDay("sd");
      hd.innerHTML = `${esc(heard)}<div class="${ok ? "sd-ok" : "sd-no"}" style="margin-top:8px">${ok ? L(`Richtig! ${x.okRun}/${PR_OK}`, `Right! ${x.okRun}/${PR_OK}`) : L("Noch nicht. Hör nochmal zu und versuch es wieder.", "Not yet. Listen again and have another go.")}</div>`;
      document.querySelectorAll(".pr-meter i").forEach((i, n) => i.classList.toggle("on", n < x.okRun));
      if (q) {
        if (ok) autoNext("", 1400);
        else if (q.miss[k] >= PR_GIVEUP) { q.miss[k] = 0; autoNext(L(`${PR_GIVEUP}× hintereinander nicht geklappt.`, `${PR_GIVEUP} misses in a row.`), 2200); }
      }
    };
    const finish = () => { clearTimeout(quiet); if (!live) return; live = false; recStop(); const h = (fin + " " + intr).trim(); if (h) judge(h); };
    mic.onclick = () => {
      clearTimeout(PR_AUTO); const an = $("#prAutoN"); if (an) an.remove();
      if (live) { finish(); return; }
      prStopAudio(); fin = ""; intr = ""; paint(); msg(""); live = true;
      recStart({
        final: t => { if (!live || !t) return; fin += (fin ? " " : "") + t; intr = ""; paint(); clearTimeout(quiet); quiet = setTimeout(finish, 800); },
        interim: t => { if (!live) return; intr = t; paint(); if (t) clearTimeout(quiet); },
        state: (on, m) => {
          if (!mic.isConnected) return;
          mic.classList.toggle("on", on); mic.innerHTML = on ? AICON.stop : AICON.mic;
          stEl.textContent = on ? L("● Ich höre zu …", "● Listening …") : L("Tippen und das Wort sagen", "Tap and say the word");
          if (!on && live) { if (m) { live = false; msg(m); } else finish(); }
        }
      });
    };
  }

  // Record me and compare
  const rb = $("#prRec");
  if (rb) {
    const rs = $("#prRSt"), cmp = $("#prCmp");
    const both = async () => {
      cmp.querySelectorAll("button").forEach(b => b.disabled = true);
      rs.textContent = L("Erst das Vorbild …", "First the model …");
      await prModel(k, () => { rs.textContent = L("Stimme wird geladen …", "Loading the voice …"); });
      await new Promise(r => setTimeout(r, 400));
      if (!cmp.isConnected) return;
      rs.textContent = L("… dann du", "… then you");
      await prPlayUrl(PR_MINE[k]);
      if (!cmp.isConnected) return;
      rs.textContent = L("Nochmal aufnehmen: tippen", "Record again: tap");
      cmp.querySelectorAll("button").forEach(b => b.disabled = false);
    };
    const drawCmp = () => {
      cmp.innerHTML = PR_MINE[k] ? `<div class="row2"><button class="btn ghost" id="prM">${L("▶ Vorbild", "▶ Model")}</button><button class="btn ghost" id="prMe">${L("▶ Ich", "▶ Me")}</button></div>
        <button class="btn petrol" id="prBoth" style="margin-top:8px">${L("▶ Beide nacheinander", "▶ Both, one after the other")}</button>` : "";
      if (!PR_MINE[k]) return;
      cmp.querySelector("#prM").onclick = () => prModel(k);
      cmp.querySelector("#prMe").onclick = () => prPlayUrl(PR_MINE[k]);
      cmp.querySelector("#prBoth").onclick = both;
    };
    drawCmp();
    rb.onclick = async () => {
      if (PRR) { prRecStop(); return; }
      try {
        const url = await prRecord(on => {
          if (!rb.isConnected) return;
          rb.classList.toggle("on", on); rb.innerHTML = on ? AICON.stop : AICON.mic;
          rs.textContent = on ? L("● Nimmt auf … Stopp tippen (max. 6 s)", "● Recording … tap Stop (max 6 s)") : "";
        });
        if (!url || !rb.isConnected) return;
        if (PR_MINE[k]) URL.revokeObjectURL(PR_MINE[k]);
        PR_MINE[k] = url; drawCmp(); both();
      } catch (er) {
        msg(er && er.name === "NotAllowedError" ? L("Das Mikrofon ist blockiert. Erlaube es für diese Seite in Chrome.", "The microphone is blocked. Allow it for this site in Chrome.") : L("Aufnehmen ging nicht.", "Couldn't record."));
      }
    };
  }

  // remove (tap twice)
  const del = $("#prDel"); let armed = false;
  del.onclick = () => {
    if (!armed) { armed = true; del.textContent = L("Wirklich? Nochmal tippen", "Sure? Tap again"); return; }
    delete prDB().w[k]; save(); toast(L("Von der Liste genommen", "Removed from the list")); if (q) nextWord(); else back2.fn();
  };
}

/* the row on the Active page */
function prMenuSub() {
  const n = prList().length;
  return n ? L(`${n} ${n === 1 ? "Wort" : "Wörter"} zum Üben`, `${n} ${n === 1 ? "word" : "words"} to work on`) : L("Wörter, die du oft falsch aussprichst", "Words you often mispronounce");
}
