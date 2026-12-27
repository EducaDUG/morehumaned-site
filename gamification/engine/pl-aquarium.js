/* A living aquarium behind a game's menus: sun rays through the water, rippling light on the sand, corals, kelp, fish, a turtle, jellyfish,
   bubbles and a whale passing far away. aquarium(stage, selector) shows itself whenever an element matching selector is on the stage. */
export function aquarium(stage, selector = ".pk-screen") {
  const cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;z-index:7;pointer-events:none;display:none"; stage.append(cv);
  const css = document.createElement("style"); css.textContent = `.pl-aqua .pk-screen{background:none}.pl-aqua .pk-screen .pk-card{background:rgba(4,30,52,.62);border:1px solid rgba(190,240,255,.28);border-radius:22px;padding:18px 14px;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);box-shadow:0 12px 40px rgba(0,10,30,.45)}.pl-aqua .pk-screen .pk-card>.pk-btn{margin:6px 4px}.pl-aqua .ex-pick{background:none}.pl-aqua .ex-sea{background:rgba(4,36,58,.82);backdrop-filter:blur(3px)}.pl-aqua .ex-pick h2,.pl-aqua .ex-pick p{text-shadow:0 2px 8px #001020}`; document.head.append(css);
  const x = cv.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 0, H = 0, raf = 0, on = false, r = 5; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const fish = [...Array(34)].map((_, i) => ({ school: i % 3, ox: rnd() * 90 - 45, oy: rnd() * 60 - 30, s: 0.7 + rnd() * 0.6, ph: rnd() * 6 }));
  const bubbles = [...Array(46)].map(() => ({ x: rnd(), y: rnd(), s: 1 + rnd() * 4, v: 0.02 + rnd() * 0.06, ph: rnd() * 6 }));
  const specks = [...Array(70)].map(() => ({ x: rnd(), y: rnd(), v: 0.004 + rnd() * 0.01 }));
  const size = () => { const b = stage.getBoundingClientRect(), d = Math.min(1.5, devicePixelRatio || 1); W = b.width || 1; H = b.height || 1; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
  const oval = (cx, cy, a, b, fill, rot = 0) => { x.fillStyle = fill; x.beginPath(); x.ellipse(cx, cy, a, b, rot, 0, 7); x.fill(); };
  function swimmer(cx, cy, s, dir, body, fin, t, stripes) {
    x.save(); x.translate(cx, cy); x.scale(dir * s, s); const w = Math.sin(t * 9) * 3;
    x.fillStyle = fin; x.beginPath(); x.moveTo(-9, 0); x.lineTo(-19, -7 + w); x.lineTo(-19, 7 + w); x.fill(); x.beginPath(); x.moveTo(-3, -5); x.lineTo(2, -11); x.lineTo(6, -4); x.fill();
    oval(0, 0, 12, 7, body); if (stripes) { x.fillStyle = "#fff"; x.fillRect(-4, -6, 2.5, 12); x.fillRect(4, -6, 2.5, 12); } oval(7, -1.5, 2.2, 2.2, "#fff"); oval(7.6, -1.5, 1.2, 1.2, "#06121c"); x.restore();
  }
  function branch(px, py, len, a, depth, t) { if (depth <= 0) return; const sway = Math.sin(t * 1.1 + px) * 0.02, ex = px + Math.cos(a + sway) * len, ey = py + Math.sin(a + sway) * len; x.lineWidth = depth * 2.1; x.beginPath(); x.moveTo(px, py); x.lineTo(ex, ey); x.stroke(); branch(ex, ey, len * 0.76, a - 0.5, depth - 1, t); branch(ex, ey, len * 0.72, a + 0.46, depth - 1, t); }
  function kelp(px, base, h, col, t, ph) { x.strokeStyle = col; x.lineWidth = 6; x.lineCap = "round"; x.beginPath(); x.moveTo(px, base); const pts = []; for (let i = 1; i <= 10; i++) { const u = i / 10, q = px + Math.sin(t * 0.9 + ph + u * 3) * 18 * u; x.lineTo(q, base - h * u); pts.push([q, base - h * u, i]); } x.stroke(); x.fillStyle = col; pts.forEach(([q, y, i]) => { const s = i % 2 ? 1 : -1; x.beginPath(); x.ellipse(q + s * 11, y, 13, 4.5, s * (-0.5 + Math.sin(t + ph + i) * 0.15), 0, 7); x.fill(); }); }
  function draw(ms) {
    const t = ms / 1000, floor = H * 0.8;
    let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#5fe0e8"); g.addColorStop(0.18, "#1fa6cc"); g.addColorStop(0.55, "#0b5c92"); g.addColorStop(1, "#052848"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    /* far reef silhouettes and a whale crossing */
    for (const [base, col, amp, k] of [[floor - 40, "rgba(6,62,104,.55)", 70, 0.013], [floor - 8, "rgba(5,48,84,.75)", 46, 0.021]]) { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W + 12; i += 12) x.lineTo(i, base - Math.abs(Math.sin(i * k + base)) * amp - Math.sin(i * k * 3.1) * 9); x.lineTo(W, H); x.fill(); }
    const wx = ((t * 14 + 140) % (W + 420)) - 210, wy = H * 0.3 + Math.sin(t * 0.3) * 18, tail = Math.sin(t * 1.3) * 9;
    x.save(); x.globalAlpha = 0.5; x.translate(wx, wy); oval(0, 0, 92, 27, "#063a66"); oval(34, 7, 56, 17, "#0a4a78"); x.fillStyle = "#063a66"; x.beginPath(); x.moveTo(-76, -8); x.quadraticCurveTo(-120, -4, -138, tail - 22); x.quadraticCurveTo(-126, tail, -142, tail + 20); x.quadraticCurveTo(-116, 8, -74, 12); x.fill(); oval(14, 25, 30, 7, "#063a66", 0.5); oval(62, -4, 3, 3, "#bfefff"); x.restore();
    /* sun rays */
    x.save(); x.globalCompositeOperation = "lighter"; for (let i = 0; i < 9; i++) { const top = W * (i / 8) + Math.sin(t * 0.33 + i * 2.1) * 30, lean = 60 + i * 9 + Math.sin(t * 0.21 + i) * 34, wdt = 12 + 20 * Math.abs(Math.sin(i * 7.3)), a = 0.07 + 0.06 * Math.sin(t * 0.8 + i * 1.9); const rg = x.createLinearGradient(0, 0, 0, floor); rg.addColorStop(0, `rgba(215,255,255,${a + 0.07})`); rg.addColorStop(1, "rgba(160,240,255,0)"); x.fillStyle = rg; x.beginPath(); x.moveTo(top - wdt / 2, -10); x.lineTo(top + wdt / 2, -10); x.lineTo(top + lean + wdt * 1.9, floor + 40); x.lineTo(top + lean - wdt * 1.3, floor + 40); x.fill(); }
    /* the rippling surface */
    x.strokeStyle = "rgba(230,255,255,.35)"; for (let k = 0; k < 4; k++) { x.lineWidth = 3 - k * 0.6; x.beginPath(); for (let i = 0; i <= W; i += 10) x.lineTo(i, 6 + k * 9 + Math.sin(i * 0.035 + t * (1.4 - k * 0.2) + k * 2) * 4 + Math.sin(i * 0.011 - t + k) * 3); x.stroke(); }
    x.restore();
    /* sand, with the net of light that dances on it */
    g = x.createLinearGradient(0, floor - 14, 0, H); g.addColorStop(0, "#b9a878"); g.addColorStop(1, "#5a5a54"); x.fillStyle = g; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W + 16; i += 16) x.lineTo(i, floor + Math.sin(i * 0.017) * 10 + Math.sin(i * 0.05) * 3); x.lineTo(W, H); x.fill();
    x.save(); x.beginPath(); x.rect(0, floor + 6, W, H - floor); x.clip(); x.globalCompositeOperation = "lighter"; x.strokeStyle = "rgba(190,255,240,.2)";
    for (let j = 0; j < 9; j++) { const d = j / 8, y = floor + 10 + d * d * (H - floor - 6), cell = 24 + d * 36; x.lineWidth = 1 + d * 2.2; for (const dir of [1, -1]) { x.beginPath(); for (let i = -cell; i <= W + cell; i += cell / 4) x.lineTo(i, y + dir * Math.sin((i / cell) * Math.PI + t * 1.3 * dir + j * 1.7) * cell * 0.2 + Math.sin(i * 0.02 + t + j) * 5); x.stroke(); } }
    x.restore();
    /* rocks, corals, anemone and kelp */
    kelp(W * 0.05, floor + 22, H * 0.36, "#2f8a4a", t, 0); kelp(W * 0.12, floor + 30, H * 0.24, "#4aa84a", t, 2); kelp(W * 0.95, floor + 20, H * 0.4, "#2f8a4a", t, 4); kelp(W * 0.87, floor + 34, H * 0.22, "#8a9a30", t, 1);
    for (const [u, dy, a, b] of [[0.14, 46, 62, 30], [0.83, 52, 74, 36], [0.52, 92, 40, 17]]) { oval(W * u, floor + dy, a, b, "#4a5662"); oval(W * u - a * 0.22, floor + dy - b * 0.4, a * 0.55, b * 0.45, "#66747e"); }
    x.lineCap = "round"; x.strokeStyle = "#ff6f8a"; branch(W * 0.2, floor + 30, 30, -1.6, 5, t); x.strokeStyle = "#ff9a3a"; branch(W * 0.76, floor + 36, 27, -1.45, 5, t); x.strokeStyle = "#b06ae0"; branch(W * 0.91, floor + 44, 20, -1.9, 4, t);
    for (let i = 0; i < 15; i++) { const a = -Math.PI + (i / 14) * Math.PI; x.strokeStyle = i % 2 ? "#e85ab0" : "#f878c8"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(W * 0.66, floor + 40); x.quadraticCurveTo(W * 0.66 + Math.cos(a) * 26, floor + 40 + Math.sin(a) * 34, W * 0.66 + Math.cos(a) * 46 + Math.sin(t * 1.4 + i) * 5, floor + 40 + Math.sin(a) * 52); x.stroke(); }
    for (let i = 0; i < 4; i++) { oval(W * 0.38 + i * 17 - (i % 2) * 4, floor + 56 - (i % 2) * 7, 14, 10, ["#ffd54a", "#ffb03a", "#ff8a5a", "#ffd54a"][i]); }
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.2 + Math.sin(t * 2 + i) * 0.08; x.strokeStyle = "#7af0c0"; x.lineWidth = 6; x.beginPath(); x.moveTo(W * 0.3, floor + 72); x.lineTo(W * 0.3 + Math.cos(a) * 30, floor + 72 + Math.sin(a) * 30); x.stroke(); }
    swimmer(W * 0.3 + Math.sin(t * 0.8) * 34, floor + 42 + Math.sin(t * 1.6) * 7, 1.05, Math.cos(t * 0.8) > 0 ? 1 : -1, "#ff7a1a", "#ff9a3a", t, true);
    /* schools of fish */
    const paint = [["#ffd23a", "#ff9a1a"], ["#5ad8ff", "#2a8ae8"], ["#ff8ab0", "#e85a8a"]];
    fish.forEach((f) => { const dir = f.school === 1 ? -1 : 1, speed = 22 + f.school * 11, span = W + 260, px = ((t * speed + f.school * 190) % span) - 130, cx = (dir > 0 ? px : W - px) + f.ox, cy = H * [0.2, 0.5, 0.66][f.school] + f.oy + Math.sin(t * 1.5 + f.ph) * 7 + Math.sin(t * 0.25 + f.school) * 24; swimmer(cx, cy, f.s, dir, paint[f.school][0], paint[f.school][1], t + f.ph, false); });
    /* turtle */
    const tx = W + 120 - ((t * 19 + 40) % (W + 260)), ty = H * 0.42 + Math.sin(t * 0.6) * 22, flap = Math.sin(t * 2.4) * 0.5;
    oval(tx - 14, ty - 16, 8, 22, "#4a9a6a", -0.7 + flap); oval(tx - 14, ty + 16, 8, 22, "#4a9a6a", 0.7 - flap); oval(tx + 24, ty + 8, 6, 12, "#3f8a5a", 1); oval(tx - 33, ty - 1, 12, 9, "#5ab07a"); oval(tx, ty, 29, 19, "#7a6a2a"); oval(tx, ty - 2, 23, 14, "#9a8a36"); for (let i = -1; i <= 1; i++) oval(tx + i * 13, ty - 3, 5, 7, "#7a6a2a"); oval(tx - 38, ty - 4, 1.8, 1.8, "#06121c");
    /* jellyfish */
    for (const [u, v, ph, col] of [[0.14, 0.34, 0, "255,160,230"], [0.86, 0.58, 2.4, "160,200,255"], [0.72, 0.14, 4.1, "200,170,255"]]) { const beat = Math.sin(t * 2 + ph), jx = W * u + Math.sin(t * 0.3 + ph) * 16, jy = H * v + Math.sin(t * 0.5 + ph) * 20; x.fillStyle = `rgba(${col},.55)`; x.beginPath(); x.ellipse(jx, jy, 17 + beat * 3, 15 - beat * 2, 0, Math.PI, 0); x.fill(); x.strokeStyle = `rgba(${col},.45)`; x.lineWidth = 2; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(jx + i * 4.5, jy); for (let k = 1; k <= 5; k++) x.lineTo(jx + i * 4.5 + Math.sin(t * 3 + k + i + ph) * 4, jy + k * (7 - beat)); x.stroke(); } }
    specks.forEach((p) => { x.fillStyle = "rgba(220,250,255,.35)"; x.fillRect((p.x * W + Math.sin(t * 0.3 + p.y * 9) * 12 + W) % W, ((p.y + t * p.v) % 1) * H, 1.6, 1.6); });
    x.strokeStyle = "rgba(225,252,255,.65)"; x.lineWidth = 1.2; bubbles.forEach((b) => { const u = (((b.y - t * b.v) % 1) + 1) % 1; x.beginPath(); x.arc(b.x * W + Math.sin(t * 2 + b.ph) * 5, u * H, b.s, 0, 7); x.stroke(); });
  }
  const loop = (ms) => { if (!on) return; draw(ms); if (!calm) raf = requestAnimationFrame(loop); };
  const check = () => { const want = !!stage.querySelector(selector); if (want === on) return; on = want; cv.style.display = on ? "block" : "none"; stage.classList.toggle("pl-aqua", on); cancelAnimationFrame(raf); if (on) { size(); raf = requestAnimationFrame(loop); } };
  new MutationObserver(check).observe(stage, { childList: true }); new ResizeObserver(() => { if (on) { size(); if (calm) draw(0); } }).observe(stage); check();
}
