/* =================================================================== APP VOICE
   Reading aloud with the app's own German voice (Piper "Thorsten", the one saved for MP3s)
   instead of the phone's text-to-speech. The phone's voice can vanish (updates, full storage,
   Samsung engine speaking only the phone's language); this one lives in the app's own cache.
   DB.voice = "app" (default) | "phone". If the app voice isn't downloaded yet, the phone voice is used.
   Loaded after tts-mp3.js. Uses VOICE, voiceLoad, voiceCached, voiceSentence, splitSents, DB, save, L, toast. */

const AV = { ok: false, ctx: null, src: null, tok: 0, busy: false, cache: new Map(), loadT: null };
(async () => { try { AV.ok = await voiceCached(); } catch (e) { } })();

function appVoiceOn() { return DB.voice !== "phone" && AV.ok; }
function avBusy() { return AV.busy; }
function avStop() { AV.tok++; AV.busy = false; try { if (AV.src) { AV.src.onended = null; AV.src.stop(); } } catch (e) { } AV.src = null; }
function avCtx() {
  try {
    if (!AV.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AV.ctx = new C(); }
    if (AV.ctx.state === "suspended") AV.ctx.resume().catch(() => { });
    return AV.ctx;
  } catch (e) { return null; }
}
/* text -> samples, sentence by sentence; slower rate = longer length_scale (no pitch change) */
let AV_LINE = Promise.resolve();
/* the voice engine can only make one text at a time: callers queue up */
function avPcm(text, rate) { const p = AV_LINE.then(() => avMake(text, rate)); AV_LINE = p.catch(() => { }); return p; }
async function avMake(text, rate) {
  const ls = Math.max(0.85, Math.min(1.8, 0.92 / (rate || 0.92)));
  const key = ls.toFixed(2) + "|" + text;
  if (AV.cache.has(key)) { const v = AV.cache.get(key); AV.cache.delete(key); AV.cache.set(key, v); return v; }
  await voiceLoad();
  const sr = VOICE.cfg.audio.sample_rate, gap = new Float32Array(Math.round(sr * 0.25));
  const sents = splitSents(text).filter(s => /[A-Za-zÄÖÜäöüß0-9]/.test(s));
  const parts = [];
  for (let i = 0; i < sents.length; i++) { parts.push(await voiceSentence(sents[i], ls)); if (i + 1 < sents.length) parts.push(gap); }
  const n = parts.reduce((k, p) => k + p.length, 0), all = new Float32Array(n); let o = 0;
  parts.forEach(p => { all.set(p, o); o += p.length; });
  AV.cache.set(key, all); if (AV.cache.size > 150) AV.cache.delete(AV.cache.keys().next().value);
  return all;
}
/* speak; resolves when done (or stopped). Falls back to the phone voice if the app voice fails. */
function avSpeak(text, rate) {
  avStop();
  const tok = ++AV.tok, ctx = avCtx();
  if (!ctx) return Promise.resolve(false);
  AV.busy = true;
  return (async () => {
    try {
      const pcm = await avPcm(String(text).replace(/…/g, "").trim(), rate);
      if (tok !== AV.tok) return true;
      const buf = ctx.createBuffer(1, pcm.length, VOICE.cfg.audio.sample_rate);
      buf.copyToChannel(pcm, 0);
      const src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination);
      AV.src = src;
      await new Promise(res => { src.onended = res; src.start(); setTimeout(res, buf.duration * 1000 + 1500); });
      if (tok === AV.tok) { AV.busy = false; AV.src = null; }
      return true;
    } catch (e) {
      if (tok === AV.tok) AV.busy = false;
      phoneSay(text, rate);
      return false;
    }
  })();
}
/* load the voice in the background on the first tap, so the first word comes quickly */
function avWarm() { if (!appVoiceOn() || VOICE) return; clearTimeout(AV.loadT); AV.loadT = setTimeout(() => { voiceLoad().catch(() => { }); }, 300); }
document.addEventListener("pointerdown", () => { avCtx(); avWarm(); }, { once: true, capture: true });

/* the switch in More → Sound */
function avRow() {
  const app = DB.voice !== "phone";
  return `<div class="pick-l" style="margin-top:4px">${L("Stimme", "Voice")}</div>
   <div class="chips" style="margin-bottom:4px"><button class="chip" data-av="app" aria-pressed="${app}">${L("App-Stimme", "App voice")}</button><button class="chip" data-av="phone" aria-pressed="${!app}">${L("Handy-Stimme", "Phone voice")}</button></div>
   <p class="muted small" style="margin:2px 2px 10px">${app
      ? (AV.ok ? L("Die deutsche Stimme der App (wie in deinen MP3s). Geht offline, Handy-Einstellungen ändern nichts. Das erste Wort nach dem Öffnen dauert 2–3 Sekunden.", "The app's own German voice (as in your MP3s). Works offline, your phone settings can't change it. The first word after opening takes 2–3 seconds.")
        : L("Die App-Stimme ist noch nicht geladen (unten). Bis dahin spricht die Handy-Stimme.", "The app voice isn't downloaded yet (below). Until then the phone voice speaks."))
      : L("Die Sprachausgabe deines Handys. Braucht eine deutsche Stimme in den Handy-Einstellungen.", "Your phone's text-to-speech. Needs a German voice in the phone's settings.")}</p>`;
}
function bindAvRow(redraw) {
  document.querySelectorAll("[data-av]").forEach(b => b.onclick = () => { DB.voice = b.dataset.av; save(); avStop(); hush(); if (appVoiceOn()) avWarm(); redraw(); });
}
