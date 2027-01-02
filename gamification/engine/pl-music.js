/* Play Lab generative music: a tiny WebAudio step sequencer (pads, bass, arpeggio, bells, hi-hat) that needs no audio files.
   createMusic(G, cfg) -> { start(), tension(0..1), stop() }. Follows the kit's mute button, pauses when the tab is hidden.
   cfg: { root (MIDI note), bpm, prog: [[rootOffset, [intervals]], ...] (each chord lasts 16 steps),
          scale: [semitones], pad, bass, bassType, arp: { p, every, pattern, type, vol, minT }, bell, hat, reverb, vol } */
/* ONE SOUNDTRACK PER GAME (Diego, 2026-12-27). Each game id gets its own instruments, groove, melody, key and tempo.
   A new game must add its own line here. Tiny Electron keeps the original relaxing sound, so it has no line.
   [bpm, root, chords, lead instrument, melody (32 steps: scale degree 0-9 or .), bass (16 steps: x root, f fifth, o octave), drums, pad] */
import { createPlayer, playlist } from "./music-library.js?v=8";
const C = { calm: [[0, [0, 4, 7]], [5, [0, 4, 7]], [-3, [0, 3, 7]], [7, [0, 4, 7]]], deep: [[0, [0, 3, 7]], [-4, [0, 4, 7]], [-2, [0, 4, 7]], [-5, [0, 3, 7]]], hope: [[0, [0, 4, 7]], [7, [0, 4, 7]], [9, [0, 3, 7]], [5, [0, 4, 7]]], dusk: [[0, [0, 3, 7, 10]], [5, [0, 3, 7]], [-2, [0, 4, 7]], [3, [0, 4, 7, 11]]], drone: [[0, [0, 7, 12]], [0, [0, 5, 12]], [-2, [0, 7, 12]], [0, [0, 7, 14]]] };
const MAJ = [0, 2, 4, 7, 9], MIN = [0, 3, 5, 7, 10], DOR = [0, 2, 3, 7, 9], EGY = [0, 1, 4, 7, 8], JPN = [0, 2, 3, 7, 8], LYD = [0, 4, 6, 7, 11];
const STYLES = {
  "nature-positive": [74, 55, C.hope, "flute", "0...2...4...7.5.4...2...5.......", "x.......f...o...", "soft", "strings", LYD],
  "whale-song": [52, 43, C.drone, "whale", "4.......7.......2.......5.......", "x...............", "none", "choir", LYD],
  "cell-squad": [112, 50, C.deep, "chip", "0.02..4.3.20....0.04..5.4.32....", "x.x...x.x.x...f.", "break", "none", MIN],
  "heart-racer": [126, 45, C.deep, "strings", "0...2...3...4...5...4...3...2...", "x..x..x.x..x..o.", "heart", "strings", JPN],
  "packet-post-v2": [124, 47, C.dusk, "chip", "0.4.7.4.0.4.7.9.2.4.7.4.2.5.7.5.", "x.o.x.o.x.o.x.o.", "four", "none", MIN],
  "wire-works": [88, 60, C.calm, "marimba", "0..2..4.....2...5..4..2.....0...", "x.......f.......", "shaker", "warm", MAJ],
  "overload": [92, 53, C.dusk, "piano", "4...2.3.0.......5...3.4.2.......", "x.....f.x.......", "brush", "warm", DOR],
  "reef-keeper": [76, 52, C.hope, "kalimba", "0.2.4...7...4...2.4.5...4.......", "x.......x.....f.", "none", "choir", LYD],
  "ant-trails": [104, 55, C.calm, "marimba", "0.0.2.0.4.2.0...3.3.5.3.2.......", "x...f...x...f.o.", "tribal", "none", MAJ],
  "carbon-valley": [86, 50, C.hope, "flute", "4.......5...4...2.......0.......", "x.......f.......", "soft", "strings", MAJ],
  "dig-site": [72, 50, C.drone, "flute", "0...1...4.......3...1...0.......", "x.........x.....", "tribal", "warm", EGY],
  "fault-line": [80, 38, C.drone, "strings", "0...............3.......1.......", "x..x............", "tribal", "strings", JPN],
  "fuel-run": [132, 52, C.hope, "pluck", "0.2.4.5.7...5.4.2.4.5.7.9...7...", "x.x.f.x.x.x.f.o.", "four", "none", MAJ],
  "gather-grove": [82, 57, C.calm, "kalimba", "2...4.5.4...2...0...2.4.2.......", "x.......f.......", "shaker", "warm", MAJ],
  "gene-garden": [96, 53, C.hope, "piano", "0.4.2.5.4.7.5.9.7.5.4.2.0.......", "x.....f.........", "soft", "choir", MAJ],
  "gut-run": [118, 46, C.dusk, "pluck", "0..3..5.0..3..6.5..3..0.3.......", "x..x..x.f..x..o.", "break", "none", MIN],
  "lightkeeper": [60, 48, C.deep, "piano", "0.......4.......3.......2.......", "x...............", "none", "choir", DOR],
  "mirror-maze": [70, 56, C.drone, "bell", "0.....4.....7.......2.....5.....", "x...............", "none", "choir", LYD],
  "phase-shift": [128, 55, C.hope, "chip", "0.4.2.4.5.4.2.0.7.5.4.2.4.......", "x.o.x.o.f.o.x.o.", "four", "none", MAJ],
  "reaction-rush": [140, 57, C.hope, "pluck", "0245024502450245.7.5.4.2.0......", "x.x.x.x.f.f.o.o.", "four", "none", MAJ],
  "resonance-run": [108, 55, C.dusk, "bell", "0...0...3...3...5...5...7...5...", "x...x...x...x...", "soft", "strings", JPN],
  "rube-lab": [116, 58, C.calm, "marimba", "0.2.0.4.0.5.0.4.7.5.4.2.0.2.4...", "x...o...f...o...", "brush", "none", MAJ],
  "seasons-orbit": [66, 50, C.hope, "flute", "0...2...4.......7...5...4.......", "x.......f.......", "none", "strings", MAJ],
  "sky-courier": [102, 60, C.hope, "flute", "4.5.7...9.7.5...4.2.4...0.......", "x.....f.x.....o.", "brush", "warm", MAJ],
  "slingshot-solar": [58, 41, C.drone, "bell", "7.......4...........9.......2...", "x...............", "none", "strings", LYD],
  "trail-rider": [148, 40, C.deep, "pluck", "0.0.3.0.5.0.3.0.6.0.5.0.3.0.2.0.", "xxxxxxxxffffxxxx", "break", "none", MIN],
  "power-day": [94, 50, C.hope, "epiano", "0...4...2...5...4...2...0.......", "x.......f...o...", "soft", "warm", MAJ],
  "slice-shop": [112, 55, C.calm, "pluck", "0.4.2.4.5...4.2.3.5.4.2.0.......", "x...f...x...f...", "brush", "none", MAJ],
  "spark-lab": [98, 52, C.hope, "bell", "0...2.4.....5...4.2.....0.......", "x.....f.........", "shaker", "choir", LYD],
  "blackout-house": [64, 45, C.dusk, "piano", "0.......3...2...0.......4.......", "x...............", "none", "warm", DOR],
  "selection-pressure": [78, 53, C.deep, "kalimba", "0..2..3.....5...3..2..0.........", "x.........f.....", "tribal", "choir", DOR],
  "outback-pizza": [104, 50, C.hope, "pluck", "0.2.4...2.4.7...4.2.0...2.4.2...", "x...f...x...o...", "brush", "warm", MAJ],
  "honey-keeper": [92, 52, C.hope, "pluck", "0.4.7.4.9.7.4.2.0.4.7.9.7.4.2.4.", "x...f...o...f...", "brush", "warm", MAJ],
  "volt-courier": [90, 48, C.dusk, "epiano", "..4..2..0.......5..3..2..4......", "x......f.x....o.", "brush", "warm", DOR]
};

/* Every game now plays its own tracks from the 100-song library (engine/music-library.js). STYLES below is retired.
   Only games without a playlist (Tiny Electron) still use the pad synth further down. */
function libraryMusic(G, cfg, list) {
  const VOL = Math.min(0.9, (cfg.vol ?? 0.45) * 1.7);
  let ctx, master, player, timer = null, started = false, tens = 0, step = 0, next = 0, at = 0;
  const level = (duck) => (G.sfx.isOn() ? VOL * (duck ? 0.4 : 1) : 0);
  const key = "pl-song-" + G.id;
  function sched() {
    if (ctx.state !== "running") return;
    const track = () => list[at % list.length], sd = () => 60 / (track().bpm * (1 + 0.2 * tens)) / 2;
    while (next < ctx.currentTime + 0.5) {
      if (step >= 704) { at++; step = 0; player.load(track(), next, 4); } // about four minutes a song, then a soft change
      player.step(step, Math.max(next, ctx.currentTime), sd(), tens); next += sd(); step++;
    }
  }
  return {
    start() {
      if (started) return; try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } started = true;
      master = ctx.createGain(); master.gain.value = level(); master.connect(ctx.destination); G.sfx.onChange(() => { if (started) master.gain.setTargetAtTime(level(), ctx.currentTime, 0.05); });
      try { at = +localStorage.getItem(key) || 0; localStorage.setItem(key, (at + 1) % list.length); } catch {} // each visit opens on the next song
      player = createPlayer(ctx, master); step = 0; next = ctx.currentTime + 0.3; player.load(list[at % list.length], next);
      timer = setInterval(sched, 120); sched();
      document.addEventListener("visibilitychange", () => { if (ctx.state !== "closed") document.hidden ? ctx.suspend() : ctx.resume(); });
    },
    duck(on) { if (master) master.gain.setTargetAtTime(level(on), ctx.currentTime, 0.25); },
    tension(x) { tens = Math.max(0, Math.min(1, x)); },
    stop() { if (timer) clearInterval(timer); timer = null; if (ctx && started) ctx.close(); started = false; }
  };
}

export function createMusic(G, cfg) {
  const list = playlist(G.id);
  if (list) return libraryMusic(G, cfg, list);
  const st = STYLES[G.id];
  if (st) cfg = { ...cfg, bpm: st[0], root: st[1], prog: st[2], lead: st[3], melody: st[4], bassLine: st[5], drums: st[6], padKind: st[7], scale: st[8], pad: 0.035, bass: 0.1, arp: null, bell: 0, hat: 0, reverb: ["none", "soft"].includes(st[6]) ? 0.6 : 0.3, vol: cfg.vol ?? 0.45 };
  let ctx, master, bus, mg, started = false, tens = 0, step = 0, next = 0, timer = null, nbuf;
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const note = (f, t, dur, vol, type = "sine", att = 0.01, lpf = 0) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, att + 0.05));
    let out = o; if (lpf) { const l = ctx.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = lpf + tens * lpf * 1.5; o.connect(l); out = l; }
    out.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.1);
  };
  const hat = (t, vol) => { const s = ctx.createBufferSource(); s.buffer = nbuf; const h = ctx.createBiquadFilter(); h.type = "highpass"; h.frequency.value = 7000; const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); s.connect(h); h.connect(g); g.connect(bus); s.start(t, Math.random(), 0.06); };
  const sweep = (f0, f1, t, dur, vol, type = "sine", vib = 0) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.3, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); if (vib) { const l = ctx.createOscillator(), a = ctx.createGain(); l.frequency.value = 5; a.gain.value = f1 * vib; l.connect(a); a.connect(o.frequency); l.start(t); l.stop(t + dur); } o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.05); };
  const noise = (t, dur, vol, hz, kind = "highpass") => { const s = ctx.createBufferSource(); s.buffer = nbuf; const f = ctx.createBiquadFilter(); f.type = kind; f.frequency.value = hz; const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 0.5, dur + 0.02); };
  const LEAD = {
    marimba: (f, t) => { note(f, t, 0.35, 0.09, "sine", 0.003); note(f * 4, t, 0.07, 0.02, "sine", 0.002); },
    kalimba: (f, t) => { note(f * 2, t, 0.9, 0.05, "sine", 0.002); note(f * 5.4, t, 0.12, 0.012, "sine", 0.002); },
    piano: (f, t) => { note(f, t, 1.3, 0.07, "triangle", 0.004, 1800); note(f * 2, t, 0.6, 0.02, "sine", 0.004); },
    epiano: (f, t) => { note(f, t, 1.6, 0.07, "sine", 0.01); note(f * 1.005, t, 1.6, 0.04, "triangle", 0.02, 900); },
    pluck: (f, t) => note(f, t, 0.22, 0.05, "sawtooth", 0.002, 1500),
    chip: (f, t) => note(f * 2, t, 0.14, 0.025, "square", 0.002, 3200),
    bell: (f, t) => { note(f * 2, t, 3, 0.04, "sine", 0.005); note(f * 5.52, t, 1.2, 0.012, "sine", 0.005); },
    flute: (f, t, sd) => { sweep(f * 1.97, f * 2, t, sd * 3.4, 0.05, "sine", 0.008); noise(t, 0.12, 0.012, f * 4, "bandpass"); },
    strings: (f, t, sd) => [0.996, 1.004].forEach((d) => note(f * d, t, sd * 5, 0.022, "sawtooth", sd * 1.5, 900)),
    whale: (f, t, sd) => { sweep(f * 0.75, f * (Math.random() < 0.5 ? 1.5 : 1), t, sd * 7, 0.07, "sine", 0.02); sweep(f * 1.5, f * 2, t + sd, sd * 5, 0.015, "triangle", 0.03); }
  };
  function drums(kind, k, t) {
    const kick = (v = 0.22) => sweep(120, 42, t, 0.18, v);
    if (kind === "four") { if (k % 4 === 0) kick(); if (k % 4 === 2) noise(t, 0.04, 0.03, 8000); }
    else if (kind === "break") { if (k === 0 || k === 6 || k === 10) kick(); if (k === 4 || k === 12) noise(t, 0.12, 0.06, 1800, "bandpass"); if (k % 2 === 0) noise(t, 0.025, 0.018, 9000); }
    else if (kind === "brush") { if (k === 0) kick(0.1); if (k === 4 || k === 12) noise(t, 0.18, 0.022, 3000, "bandpass"); }
    else if (kind === "shaker") noise(t, 0.05, k % 4 === 2 ? 0.026 : 0.01, 6000);
    else if (kind === "soft") { if (k === 0 || k === 8) kick(0.09); }
    else if (kind === "tribal") { if (k === 0 || k === 3 || k === 8) sweep(150, 90, t, 0.25, 0.12); if (k === 11 || k === 14) sweep(230, 160, t, 0.15, 0.07); }
    else if (kind === "heart") { if (k === 0 || k === 8) kick(0.3); if (k === 2 || k === 10) kick(0.18); }
  }
  function styled(s, t, sd) {
    const [ro, iv] = cfg.prog[Math.floor(s / 16) % cfg.prog.length], r = cfg.root + ro, k = s % 16, sc = cfg.scale;
    if (k === 0 && cfg.padKind !== "none") iv.forEach((i) => { const f = mtof(r + 12 + i); if (cfg.padKind === "strings") note(f, t, sd * 16, 0.012, "sawtooth", sd * 6, 700); else if (cfg.padKind === "choir") [0.997, 1.003].forEach((d) => note(f * 2 * d, t, sd * 17, 0.016, "sine", sd * 5)); else note(f, t, sd * 16, 0.03, "triangle", 0.8, 600); });
    const b = cfg.bassLine[k]; if (b !== ".") note(mtof(r - 12 + (b === "f" ? 7 : b === "o" ? 12 : 0)), t, sd * 1.7, cfg.bass, "triangle", 0.01, 400);
    const m = cfg.melody[s % cfg.melody.length];
    if (m !== "." && Math.floor(s / 64) % 4 !== 3) LEAD[cfg.lead](mtof(cfg.root + 12 + sc[+m % sc.length] + 12 * Math.floor(+m / sc.length) + (tens > 0.7 && k % 4 === 0 ? 12 : 0)), t, sd);
    drums(cfg.drums, k, t);
  }
  function play(s, t, sd) {
    if (cfg.lead) return styled(s, t, sd);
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
