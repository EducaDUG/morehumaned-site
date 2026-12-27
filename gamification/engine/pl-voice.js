/* Play Lab narration player: plays audio/<lang>-<key>.mp3 next to the game page (Diego's ElevenLabs voice), shows the caption from
   audio/captions.json, ducks the music while speaking, stops on mute. createVoice(G, music) -> { speak(key, force), once(key) } */
export function createVoice(G, music) {
  const cap = G.el("", "pl-cap"); cap.style.cssText = "position:absolute;left:8px;right:8px;top:6px;z-index:12;text-align:center;font:700 13px system-ui;color:#fff;background:rgba(5,8,14,.97);min-height:58px;display:flex;align-items:center;justify-content:center;border-radius:12px;padding:8px 12px;opacity:0;transition:opacity .4s;pointer-events:none"; G.stage.append(cap);
  let CAPS = null, cur = null; const seen = new Set();
  fetch("audio/captions.json").then((r) => r.json()).then((j) => (CAPS = j)).catch(() => {});
  const SS = typeof speechSynthesis !== "undefined" ? speechSynthesis : null;
  /* a caption only when the words are not already on screen, and always up top, never over what you tap (standards 3x) */
  const flat = (x) => (x || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  function show(t) {
    cap.textContent = ""; if (!t || flat(G.stage.textContent).includes(flat(t).slice(0, 40))) { cap.style.opacity = 0; return; }
    const box = G.stage.getBoundingClientRect(); let top = 6;
    G.stage.querySelectorAll(":scope > *:not(canvas):not(.pl-cap)").forEach((e) => { const q = e.getBoundingClientRect(), y = q.top - box.top; if (q.height && q.width > box.width * 0.4 && y < box.height * 0.3 && q.height < box.height * 0.3 && getComputedStyle(e).visibility !== "hidden") top = Math.max(top, q.bottom - box.top + 6); });
    cap.style.setProperty("top", Math.min(top, box.height * 0.3) + "px", "important"); cap.style.setProperty("bottom", "auto", "important");
    cap.textContent = t; cap.style.opacity = 1;
  }
  // Free fallback while a clip has not been recorded yet: the device's own voice reads the caption.
  function say(k) {
    const t = CAPS && CAPS[G.lang] && CAPS[G.lang][k]; if (!t || !SS) return false;
    const u = new SpeechSynthesisUtterance(t); u.lang = G.lang === "es" ? "es-ES" : "en-GB"; u.rate = 0.97;
    const vs = SS.getVoices().filter((v) => v.lang.toLowerCase().startsWith(G.lang)); if (vs.length) u.voice = vs.find((v) => /natural|online|google/i.test(v.name)) || vs[0];
    const tok = (cur = { pause() { SS.cancel(); }, tts: true }); u.onend = u.onerror = () => { if (cur === tok) stop(); };
    SS.cancel(); SS.speak(u); show(t); return true;
  }
  const stop = () => { if (cur) { cur.pause(); cur = null; } cap.style.opacity = 0; music && music.duck && music.duck(false); };
  G.sfx.onChange((on) => { if (!on) stop(); });
  function speak(k, force) {
    if (!G.sfx.isOn()) return false; if (cur) { if (!force) return false; cur.pause(); cur = null; }
    const a = new Audio(`audio/${G.lang}-${k}.mp3`); cur = a; music && music.duck && music.duck(true);
    const done = () => { if (cur === a) stop(); }; a.onended = done; a.onerror = () => { if (cur === a && !say(k)) done(); };
    a.play().then(() => { show(CAPS && CAPS[G.lang] && CAPS[G.lang][k]); }).catch(() => { if (cur === a && !say(k)) done(); }); return true;
  }
  return { speak, once(k) { if (!seen.has(k) && speak(k)) seen.add(k); } };
}
