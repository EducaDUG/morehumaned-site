/* Play Lab generative music: a tiny WebAudio step sequencer (pads, bass, arpeggio, bells, hi-hat) that needs no audio files.
   createMusic(G, cfg) -> { start(), tension(0..1), stop() }. Follows the kit's mute button, pauses when the tab is hidden.
   cfg: { root (MIDI note), bpm, prog: [[rootOffset, [intervals]], ...] (each chord lasts 16 steps),
          scale: [semitones], pad, bass, bassType, arp: { p, every, pattern, type, vol, minT }, bell, hat, reverb, vol } */
export function createMusic(G, cfg) {
  let ctx, master, bus, mg, started = false, tens = 0, step = 0, next = 0, timer = null, nbuf;
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const note = (f, t, dur, vol, type = "sine", att = 0.01, lpf = 0) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, att + 0.05));
    let out = o; if (lpf) { const l = ctx.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = lpf + tens * lpf * 1.5; o.connect(l); out = l; }
    out.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.1);
  };
  const hat = (t, vol) => { const s = ctx.createBufferSource(); s.buffer = nbuf; const h = ctx.createBiquadFilter(); h.type = "highpass"; h.frequency.value = 7000; const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); s.connect(h); h.connect(g); g.connect(bus); s.start(t, Math.random(), 0.06); };
  function play(s, t, sd) {
    const [ro, iv] = cfg.prog[Math.floor(s / 16) % cfg.prog.length], r = cfg.root + ro, k = s % 16;
    if (k === 0 && cfg.pad) iv.forEach((i, n) => note(mtof(r + 12 + i), t + n * 0.04, sd * 17, cfg.pad, "sine", 1.1));
    if (cfg.bass && (k % 4 === 0 || (tens > 0.5 && k % 2 === 0))) note(mtof(r - 12), t, sd * 1.8, cfg.bass * (k % 4 ? 0.7 : 1), cfg.bassType || "triangle", 0.01, 420);
    const a = cfg.arp; if (a && tens >= (a.minT || 0) && k % (a.every || 2) === 0 && Math.random() < a.p + tens * 0.25) { const idx = a.pattern[(k / (a.every || 2)) % a.pattern.length | 0], oct = Math.floor(idx / iv.length); note(mtof(r + 24 + iv[idx % iv.length] + 12 * oct), t, sd * 1.4, a.vol, a.type || "triangle", 0.005, 2200); }
    if (cfg.bell && Math.random() < cfg.bell && k % 2 === 0) note(mtof(cfg.root + 24 + cfg.scale[Math.floor(Math.random() * cfg.scale.length)] + (Math.random() < 0.3 ? 12 : 0)), t, 3.2, 0.05, "sine", 0.01);
    if (cfg.hat && (k % 2 === 0 || tens > 0.5)) hat(t, cfg.hat * (k % 4 === 0 ? 1.4 : 1));
  }
  function sched() { if (ctx.state !== "running") return; const sd = 60 / (cfg.bpm * (1 + 0.3 * tens)) / 2; while (next < ctx.currentTime + 0.5) { play(step, Math.max(next, ctx.currentTime), sd); next += sd; step++; } }
  return {
    start() {
      if (started) return; try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } started = true;
      master = ctx.createGain(); master.gain.value = G.sfx.isOn() ? cfg.vol ?? 0.5 : 0; master.connect(ctx.destination); G.sfx.onChange((on) => master.gain.setTargetAtTime(on ? cfg.vol ?? 0.5 : 0, ctx.currentTime, 0.05));
      nbuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const ir = ctx.createBuffer(2, ctx.sampleRate * 2.5, ctx.sampleRate); for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 2.6); }
      const conv = ctx.createConvolver(); conv.buffer = ir; const rv = ctx.createGain(); rv.gain.value = cfg.reverb ?? 0.4; conv.connect(rv); rv.connect(master);
      bus = ctx.createGain(); bus.connect(master); bus.connect(conv); next = ctx.currentTime + 0.3;
      timer = setInterval(sched, 120); sched();
      document.addEventListener("visibilitychange", () => { if (document.hidden) ctx.suspend(); else ctx.resume(); });
    },
    duck(on) { if (master && ctx) master.gain.setTargetAtTime(G.sfx.isOn() ? (on ? (cfg.vol ?? 0.5) * 0.4 : cfg.vol ?? 0.5) : 0, ctx.currentTime, 0.25); },
    tension(x) { tens = Math.max(0, Math.min(1, x)); },
    stop() { if (timer) clearInterval(timer); timer = null; if (ctx) ctx.close(); started = false; }
  };
}
