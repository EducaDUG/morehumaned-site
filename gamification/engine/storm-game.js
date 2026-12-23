/* Storm Chaser: a 90 second game that teaches "3 seconds per kilometre" (light is instant, sound is slow).
   Scaffolded like Play Lab games: R1-2 teach (hint on screen, 2-3 options), R3-4 apply (no hint), R5-6 predict (tap BOOM
   when the thunder should arrive). A miss never ends the run. Mute button, reduced-motion respected, wall-clock timing. */
const TX = {
  en: { mute: "Sound on", unmute: "Sound off", round: "Round", score: "Score", watch: "Watch the sky...", count: "Count the seconds",
    how: "How far away is the storm?", km: "km", hint1: "Sound travels about 1 km every 3 seconds.", hint2: "Seconds divided by 3 = kilometres.",
    pred: (d) => `The storm is ${d} km away. Flash! Tap BOOM when the thunder should arrive.`, boom: "BOOM!", good: "Yes!", close: "Close!", miss: "Not quite.",
    ans: (s, d) => `${s} seconds, so ${s} / 3 = ${d} km.`, predAns: (d) => `${d} km x 3 = ${d * 3} seconds.`, end: "Storm chased!", cont: "Take the quick check", pts: "points",
    combo: "combo", sec: "s" },
  es: { mute: "Sonido activado", unmute: "Sonido apagado", round: "Ronda", score: "Puntos", watch: "Mira el cielo...", count: "Cuenta los segundos",
    how: "¿A qué distancia está la tormenta?", km: "km", hint1: "El sonido viaja unos 1 km cada 3 segundos.", hint2: "Segundos entre 3 = kilómetros.",
    pred: (d) => `La tormenta está a ${d} km. ¡Relámpago! Toca TRUENO cuando deba llegar el sonido.`, boom: "¡TRUENO!", good: "¡Sí!", close: "¡Cerca!", miss: "No del todo.",
    ans: (s, d) => `${s} segundos, así que ${s} / 3 = ${d} km.`, predAns: (d) => `${d} km x 3 = ${d * 3} segundos.`, end: "¡Tormenta perseguida!", cont: "Hacer la prueba rápida", pts: "puntos",
    combo: "combo", sec: "s" }
};
const ROUNDS = [
  { kind: "measure", d: 1, opts: [1, 3], hint: 1 }, { kind: "measure", d: 2, opts: [2, 3, 6], hint: 2 },
  { kind: "measure", d: 3, opts: [1, 3, 9] }, { kind: "measure", d: 2, opts: [2, 4, 6] },
  { kind: "predict", d: 2 }, { kind: "predict", d: 3 }
];

let ac = null;
function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch {} } return ac; }
const muted = () => localStorage.getItem("pl-mute") === "1";
function tone(f, d, type = "sine", g = 0.12, at = 0) {
  const a = audio(); if (!a || muted()) return; const t0 = a.currentTime + at, o = a.createOscillator(), v = a.createGain();
  o.type = type; o.frequency.value = f; v.gain.setValueAtTime(g, t0); v.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(v).connect(a.destination); o.start(t0); o.stop(t0 + d);
}
function noise(d, g, cutoff) {
  const a = audio(); if (!a || muted()) return; const n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain(); s.buffer = b; f.type = "lowpass"; f.frequency.value = cutoff; v.gain.value = g; s.connect(f).connect(v).connect(a.destination); s.start();
}
const sfx = { flash: () => noise(0.12, 0.25, 6000), thunder: () => noise(1.6, 0.7, 400), good: () => { tone(660, 0.12); tone(880, 0.16, "sine", 0.12, 0.1); }, soft: () => tone(220, 0.2, "triangle", 0.1) };

export function mountStormGame(host, { lang = "en", onFinish = () => {} } = {}) {
  const t = TX[lang], reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  host.innerHTML = `<div class="sg"><div class="sg-hud"><span id="sg-r"></span><span id="sg-s"></span><button type="button" class="sg-mute" id="sg-m"></button></div>
    <canvas width="640" height="320" role="img" aria-label="Night sky with a storm cloud, a house, and a truck on the road"></canvas>
    <div class="sg-msg" id="sg-msg" aria-live="polite"></div><div class="sg-ctl" id="sg-ctl"></div></div>`;
  const cv = host.querySelector("canvas"), g = cv.getContext("2d"), $ = (s) => host.querySelector(s);
  const S = { r: -1, score: 0, combo: 0, phase: "idle", t0: 0, flashAt: 0, truck: 0, tapped: null, done: false };
  const paintMute = () => { $("#sg-m").textContent = muted() ? t.unmute : t.mute; $("#sg-m").setAttribute("aria-pressed", String(muted())); };
  $("#sg-m").addEventListener("click", () => { localStorage.setItem("pl-mute", muted() ? "0" : "1"); paintMute(); });
  paintMute();
  const hud = () => { $("#sg-r").textContent = `${t.round} ${Math.min(S.r + 1, ROUNDS.length)}/${ROUNDS.length}`; $("#sg-s").textContent = `${t.score} ${S.score}${S.combo > 1 ? `  x${S.combo} ${t.combo}` : ""}`; };
  const msg = (h) => { $("#sg-msg").innerHTML = h; };
  const ctl = (h) => { $("#sg-ctl").innerHTML = h; };
  const stormX = (d) => 120 + d * 110;

  function draw(now) {
    const el = S.phase === "count" || S.phase === "predict" ? (now - S.flashAt) / 1000 : 0;
    const fl = S.flashAt && now - S.flashAt < 260 ? 1 - (now - S.flashAt) / 260 : 0;
    const R = ROUNDS[Math.max(0, Math.min(S.r, ROUNDS.length - 1))];
    g.fillStyle = "#23282D"; g.fillRect(0, 0, 640, 320);
    const gr = g.createLinearGradient(0, 0, 0, 230); gr.addColorStop(0, "#1b2027"); gr.addColorStop(1, "#3a424b"); g.fillStyle = gr; g.fillRect(0, 0, 640, 230);
    g.fillStyle = "#cfe3e1"; for (let i = 0; i < 24; i++) g.fillRect((i * 97) % 640, (i * 53) % 120, 2, 2);
    const sx = stormX(R ? R.d : 1);
    if (S.r >= 0 && S.r < ROUNDS.length) { g.fillStyle = fl ? "#b8c0c4" : "#4b545d"; [[0, 0, 70, 34], [-46, 12, 44, 26], [44, 14, 50, 26]].forEach(([dx, dy, w, h]) => { g.beginPath(); g.ellipse(sx + dx, 60 + dy, w, h, 0, 0, 7); g.fill(); }); }
    if (fl && S.r >= 0) { g.strokeStyle = `rgba(227,178,48,${fl})`; g.lineWidth = 5; g.beginPath(); g.moveTo(sx, 90); g.lineTo(sx - 14, 140); g.lineTo(sx + 8, 150); g.lineTo(sx - 8, 215); g.stroke(); }
    if (fl) { g.fillStyle = `rgba(255,255,255,${(reduce ? 0.12 : 0.45) * fl})`; g.fillRect(0, 0, 640, 320); }
    g.fillStyle = "#2f3a33"; g.fillRect(0, 230, 640, 90); g.fillStyle = "#555e66"; g.fillRect(0, 262, 640, 28);
    g.strokeStyle = "#E3B230"; g.setLineDash([14, 12]); g.lineWidth = 2; g.beginPath(); g.moveTo(0, 276); g.lineTo(640, 276); g.stroke(); g.setLineDash([]);
    // distance posts
    g.fillStyle = "#cfe3e1"; g.font = "12px sans-serif"; g.textAlign = "center";
    for (let k = 0; k <= 4; k++) { const x = 120 + k * 110; g.fillRect(x - 1, 232, 2, 14); g.fillText(`${k} ${t.km}`, x, 306); }
    // house (you)
    g.fillStyle = "#e9e4d6"; g.fillRect(104, 196, 32, 34); g.fillStyle = "#D9774B"; g.beginPath(); g.moveTo(98, 196); g.lineTo(120, 176); g.lineTo(142, 196); g.fill();
    // truck
    const tx = 150 + S.truck * 60; g.fillStyle = "#2F7F7C"; g.fillRect(tx, 246, 44, 18); g.fillRect(tx + 30, 238, 18, 12); g.fillStyle = "#111"; [tx + 10, tx + 36].forEach((x) => { g.beginPath(); g.arc(x, 266, 6, 0, 7); g.fill(); });
    if (S.phase === "count" || S.phase === "predict") {
      g.fillStyle = "#fff"; g.font = "bold 44px sans-serif"; g.textAlign = "center";
      const hide = S.phase === "predict" && el > 1;
      g.fillText(hide ? "..." : `${el.toFixed(1)} ${t.sec}`, 320, 120);
    }
    if (S.phase === "wait") { g.fillStyle = "#cfe3e1"; g.font = "20px sans-serif"; g.textAlign = "center"; g.fillText(t.watch, 320, 120); }
  }
  let raf = 0; const loop = (n) => { draw(Date.now()); if (!S.done) raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
  const timers = []; const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function award(q, label) { // q: 2 right, 1 close, 0 miss
    if (q === 2) { S.combo++; S.score += 100 * Math.min(S.combo, 3); S.truck++; sfx.good(); }
    else if (q === 1) { S.score += 50; S.combo = 0; S.truck += 0.5; sfx.good(); }
    else { S.combo = 0; sfx.soft(); }
    hud(); msg(label);
  }
  function nextRound() {
    S.r++; hud();
    if (S.r >= ROUNDS.length) return end();
    const R = ROUNDS[S.r]; S.phase = "wait"; S.flashAt = 0; S.tapped = null; ctl(""); msg("");
    later(() => {
      S.flashAt = Date.now(); sfx.flash();
      if (R.kind === "measure") {
        S.phase = "count"; msg(`${t.count}${R.hint ? ` &middot; ${R.hint === 1 ? t.hint1 : t.hint2}` : ""}`);
        later(() => { sfx.thunder(); S.phase = "ask"; ask(R); }, R.d * 3000);
      } else {
        S.phase = "predict"; msg(t.pred(R.d)); ctl(`<button type="button" class="btn sg-boom">${t.boom}</button>`);
        const b = $(".sg-boom"); const tap = () => { if (S.tapped == null) { S.tapped = (Date.now() - S.flashAt) / 1000; b.disabled = true; } };
        b.addEventListener("pointerdown", tap); b.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") tap(); });
        later(() => { sfx.thunder(); const e = S.tapped == null ? 99 : Math.abs(S.tapped - R.d * 3), q = e <= 1 ? 2 : e <= 2 ? 1 : 0;
          S.phase = "show"; ctl(""); award(q, `<b>${q === 2 ? t.good : q === 1 ? t.close : t.miss}</b> ${t.predAns(R.d)}`); later(nextRound, 2600); }, R.d * 3000);
      }
    }, 1200);
  }
  function ask(R) {
    msg(`<b>${t.how}</b>`);
    ctl(R.opts.map((k) => `<button type="button" class="btn ghost sg-opt" data-k="${k}">${k} ${t.km}</button>`).join(""));
    host.querySelectorAll(".sg-opt").forEach((b) => b.addEventListener("click", () => {
      const ok = +b.dataset.k === R.d; host.querySelectorAll(".sg-opt").forEach((x) => { x.disabled = true; if (+x.dataset.k === R.d) x.classList.add("good"); });
      if (!ok) b.classList.add("bad");
      award(ok ? 2 : 0, `<b>${ok ? t.good : t.miss}</b> ${t.ans(R.d * 3, R.d)}`); S.phase = "show"; later(nextRound, 2400);
    }));
  }
  function end() {
    S.phase = "end"; S.done = true; cancelAnimationFrame(raf); draw(Date.now());
    msg(`<b>${t.end}</b> ${S.score} ${t.pts}`); ctl(`<button type="button" class="btn" id="sg-go">${t.cont}</button>`);
    $("#sg-go").addEventListener("click", () => { timers.forEach(clearTimeout); onFinish(S.score); });
  }
  ctl(`<button type="button" class="btn" id="sg-start">${lang === "es" ? "Empezar" : "Start"}</button>`);
  $("#sg-start").addEventListener("click", () => { audio(); if (ac && ac.state === "suspended") ac.resume(); nextRound(); });
  hud();
  return { destroy() { S.done = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); } };
}
