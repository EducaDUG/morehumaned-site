/* Ant Trails (from Bug Patrol): swipe a pheromone trail from an ant to a job. Foragers fetch food, soldiers fight beetles, nurses
   rescue eggs; the wrong job refuses. Ants walk home along the SAME trail (as real ants follow their own scent), so you must plan
   a route that is safe both ways. Spider webs trap ants. Top-down garden, 12 levels, every level changes the planning problem. */
import { createGame, clamp } from "../../engine/pl-kit.js?v=4";
const G = createGame({ id: "ant-trails", name: { en: "Ant Trails", es: "Senderos de hormigas" }, levels: 12, theme: { bg: "#27492b", sig: "#FFC83D" } });
const TXT = { en: { intro: "Swipe from an ant to its job. Ants follow the trail you draw.", forager: "Foragers carry food home", soldier: "Soldiers fight beetles", nurse: "Nurses rescue eggs", web: "Webs trap ants. Draw around them!", wrong: "Wrong job!", food: "Food", lost: "Lost", done: "Colony fed!" },
  es: { intro: "Desliza desde una hormiga hasta su trabajo. Las hormigas siguen el sendero que dibujas.", forager: "Las obreras recolectoras llevan comida", soldier: "Las soldado luchan contra escarabajos", nurse: "Las nodrizas rescatan huevos", web: "¡Las telarañas atrapan! Rodéalas.", wrong: "¡Otro trabajo!", food: "Comida", lost: "Perdidos", done: "¡Colonia alimentada!" } };
const T = (k) => TXT[G.lang][k];
const LV = [ // ants by job, task counts, webs, speed
  { a: { f: 1 }, n: 4, mix: ["f"], web: 0, gap: 6, hint: ["intro", "forager"] }, { a: { f: 2 }, n: 7, mix: ["f"], web: 0, gap: 4.5 }, { a: { f: 1, s: 1 }, n: 7, mix: ["f", "b"], web: 0, gap: 4.5, hint: ["soldier"] },
  { a: { f: 1, s: 1, n: 1 }, n: 8, mix: ["f", "b", "e"], web: 0, gap: 4.2, hint: ["nurse"] }, { a: { f: 2, s: 1, n: 1 }, n: 11, mix: ["f", "f", "b", "e"], web: 0, gap: 3.6 }, { a: { f: 2, s: 1, n: 1 }, n: 10, mix: ["f", "b", "e"], web: 2, gap: 4, hint: ["web"] },
  { a: { f: 2, s: 2, n: 1 }, n: 13, mix: ["f", "f", "b", "e"], web: 2, gap: 3.4 }, { a: { f: 2, s: 2, n: 2 }, n: 14, mix: ["f", "b", "e"], web: 3, gap: 3.2 }, { a: { f: 3, s: 2, n: 2 }, n: 16, mix: ["f", "f", "b", "e"], web: 3, gap: 2.8 },
  { a: { f: 3, s: 2, n: 2 }, n: 18, mix: ["f", "b", "e"], web: 4, gap: 2.6 }, { a: { f: 3, s: 3, n: 2 }, n: 20, mix: ["f", "f", "b", "e"], web: 4, gap: 2.3 }, { a: { f: 3, s: 3, n: 3 }, n: 24, mix: ["f", "b", "e"], web: 5, gap: 2.0 }];
const JOB = { f: { col: "#3fae49", dark: "#1f6b2c", icon: "\uD83C\uDF3F", acc: "crumb" }, s: { col: "#d6453a", dark: "#7d1f1a", icon: "\u2694\uFE0F", acc: "beetle" }, n: { col: "#f08ab5", dark: "#a33d6a", icon: "\uD83E\uDD5A", acc: "egg" } };
const cv = G.canvas(), g = cv.g; let W = 0, H = 0, S = 0, bg = null, st = null, stopLoop = null, drawing = null, nest = { x: 0, y: 0 };
const rnd = (a, b) => a + Math.random() * (b - a), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function layout() { const ow = W, oh = H; W = cv.w; H = cv.h; S = Math.min(W, H); nest = { x: W / 2, y: H * 0.86 }; buildBg();
  if (st && ow) { const fx = W / ow, fy = H / oh, mv = (p) => { p.x *= fx; p.y *= fy; }; [...st.ants, ...st.tasks, ...st.webs].forEach(mv); st.ants.forEach((a) => { a.path.forEach(mv); mv(a.home); a.trail.forEach(mv); }); } }
cv.onResize = layout; layout();
function buildBg() { if (!W) return; bg = document.createElement("canvas"); bg.width = W * cv.dpr; bg.height = H * cv.dpr; const x = bg.getContext("2d"); x.scale(cv.dpr, cv.dpr);
  const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#7fc66a"); gr.addColorStop(1, "#4d9a47"); x.fillStyle = gr; x.fillRect(0, 0, W, H);
  let seed = 7; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < W * H / 260; i++) { const px = r() * W, py = r() * H, h = 5 + r() * 9; x.strokeStyle = `hsl(${95 + r() * 30} 55% ${30 + r() * 25}%)`; x.lineWidth = 1.3; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + (r() - 0.5) * 6, py - h * 0.6, px + (r() - 0.5) * 9, py - h); x.stroke(); }
  for (let i = 0; i < 14; i++) { const px = r() * W, py = r() * H * 0.78, col = ["#fff", "#ffd54a", "#ff9bc2", "#c7a7ff"][i % 4]; for (let k = 0; k < 5; k++) { x.fillStyle = col; x.beginPath(); x.ellipse(px + Math.cos(k * 1.256) * 7, py + Math.sin(k * 1.256) * 7, 5, 4, k * 1.256, 0, 7); x.fill(); } x.fillStyle = "#f6a21e"; x.beginPath(); x.arc(px, py, 3.5, 0, 7); x.fill(); }
  for (let i = 0; i < 9; i++) { const px = r() * W, py = r() * H * 0.8, s = 6 + r() * 10; x.fillStyle = "rgba(0,0,0,.22)"; x.beginPath(); x.ellipse(px + 3, py + 4, s * 1.1, s * 0.7, 0, 0, 7); x.fill(); x.fillStyle = "#a8a39a"; x.beginPath(); x.ellipse(px, py, s, s * 0.7, 0, 0, 7); x.fill(); x.fillStyle = "rgba(255,255,255,.25)"; x.beginPath(); x.ellipse(px - s * 0.3, py - s * 0.25, s * 0.4, s * 0.2, 0, 0, 7); x.fill(); }
  const hr = S * 0.2, hg = x.createRadialGradient(nest.x, nest.y - hr * 0.2, hr * 0.2, nest.x, nest.y, hr * 1.2); hg.addColorStop(0, "#6b4a30"); hg.addColorStop(0.6, "#8d6540"); hg.addColorStop(1, "rgba(120,86,50,0)"); x.fillStyle = hg; x.beginPath(); x.ellipse(nest.x, nest.y, hr * 1.25, hr * 0.95, 0, 0, 7); x.fill();
  x.fillStyle = "#24160d"; x.beginPath(); x.ellipse(nest.x, nest.y - 4, hr * 0.28, hr * 0.2, 0, 0, 7); x.fill(); x.strokeStyle = "#a07a50"; x.lineWidth = 3; x.stroke();
  const vg = x.createRadialGradient(W / 2, H / 2, S * 0.4, W / 2, H / 2, S * 1.1); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,20,0,.35)"); x.fillStyle = vg; x.fillRect(0, 0, W, H); }

function startLevel(i) {
  G.closeScreen(); stopLoop && stopLoop(); const L = LV[i];
  st = { i, L, t: 0, ants: [], tasks: [], webs: [], fx: [], spawned: 0, done: 0, lost: 0, food: 0, nextSpawn: 1.2, over: false };
  let k = 0; for (const [j, c] of Object.entries(L.a)) for (let q = 0; q < c; q++) { const n = Object.values(L.a).reduce((a, b) => a + b, 0), a = { job: j, x: nest.x + (k - (n - 1) / 2) * S * 0.095, y: nest.y + S * 0.03, state: "idle", path: [], trail: [], home: null, carry: null, stuck: 0, face: -Math.PI / 2, phase: Math.random() * 6 }; a.home = { x: a.x, y: a.y }; st.ants.push(a); k++; }
  for (let q = 0; q < L.web; q++) { let p; for (let tries = 0; tries < 30; tries++) { p = { x: rnd(0.15, 0.85) * W, y: rnd(0.2, 0.6) * H, r: S * rnd(0.07, 0.11) }; if (st.webs.every((w) => dist(w, p) > w.r + p.r + S * 0.12)) break; } st.webs.push(p); }
  (L.hint || []).forEach((h, n) => setTimeout(() => st && st.i === i && G.toast(T(h), 3600), 500 + n * 3800)); startHud(); stopLoop = G.loop(update);
}
function hudHtml() { return `<span>\uD83C\uDF3E ${st.done} / ${st.L.n}</span><span>\u26A0 ${T("lost")} ${st.lost}</span>`; }
function startHud() { let h = G.stage.querySelector(".pk-hud"); if (!h) { h = G.el("", "pk-hud"); G.stage.append(h); } h.innerHTML = hudHtml(); }
function spawnTask() {
  const L = st.L, kind = L.mix[Math.floor(Math.random() * L.mix.length)]; let p;
  for (let tries = 0; tries < 40; tries++) { p = { x: rnd(0.1, 0.9) * W, y: rnd(0.08, 0.66) * H }; if (st.webs.every((w) => dist(w, p) > w.r + 26) && st.tasks.every((t) => dist(t, p) > 60)) break; }
  const base = { x: p.x, y: p.y, taken: false, born: st.t, pulse: Math.random() * 6 };
  if (kind === "b") { const ang = Math.atan2(nest.y - p.y, nest.x - p.x); st.tasks.push({ ...base, type: "beetle", life: 99, hp: 1, ang, sp: S * 0.055 }); }
  else st.tasks.push({ ...base, type: kind === "f" ? "crumb" : "egg", life: kind === "f" ? 26 : 20 });
  st.spawned++;
}
function inWeb(p) { return st.webs.find((w) => dist(w, p) < w.r * 0.92); }
function update(dt, tm) {
  if (!st) return; const L = st.L; if (!st.over) st.t += dt;
  if (!st.over && st.spawned < L.n) { st.nextSpawn -= dt; if (st.nextSpawn <= 0) { spawnTask(); st.nextSpawn = L.gap * rnd(0.75, 1.15); } }
  // ants
  for (const a of st.ants) {
    a.phase += dt * 14; if (a.stuck > 0) { a.stuck -= dt; continue; }
    if (a.state === "go" || a.state === "back") {
      const speed = S * 0.34; let left = speed * dt; const list = a.state === "go" ? a.path : a.trail;
      while (left > 0 && list.length) { const tgt = list[0], d = dist(a, tgt); if (d <= left) { a.x = tgt.x; a.y = tgt.y; left -= d; list.shift(); } else { a.face = Math.atan2(tgt.y - a.y, tgt.x - a.x); a.x += Math.cos(a.face) * left; a.y += Math.sin(a.face) * left; left = 0; } }
      const w = inWeb(a); if (w && !a.freed?.has(w)) { a.stuck = 2.6; (a.freed ||= new Set()).add(w); G.sfx.play("wrong"); st.fx.push({ k: "web", x: a.x, y: a.y, t: 0 }); }
      if (!list.length) { if (a.state === "go") arrive(a); else home(a); }
    } else if (a.state === "act") { a.act -= dt; if (a.act <= 0) { finishAct(a); } }
    else if (a.state === "shake") { a.act -= dt; if (a.act <= 0) a.state = "back"; }
    if (a.carry) { a.carry.x = a.x + Math.cos(a.face) * S * 0.035; a.carry.y = a.y + Math.sin(a.face) * S * 0.035; }
  }
  // tasks
  for (const t of st.tasks) { t.pulse += dt * 4;
    if (t.type === "beetle") { if (!t.taken && !t.fight) { t.x += Math.cos(t.ang) * t.sp * dt; t.y += Math.sin(t.ang) * t.sp * dt; if (dist(t, nest) < S * 0.09) { t.dead = "stole"; lose(t.x, t.y); } } }
    else if (!t.taken) { t.life -= dt; if (t.life <= 0) { t.dead = "gone"; lose(t.x, t.y); } } }
  st.tasks = st.tasks.filter((t) => !t.dead); st.fx = st.fx.filter((f) => ((f.t += dt) < 0.9));
  for (const f of st.fx) { f.t += 0; }
  if (!st.over && st.spawned >= L.n && st.tasks.length === 0 && st.ants.every((a) => a.state === "idle")) finish();
  if (!st.over && st.lost > 6) finish(true);
  draw(tm);
}
function lose(x, y) { st.lost++; G.sfx.play("wrong"); st.fx.push({ k: "lost", x, y, t: 0 }); refreshHud(); }
function refreshHud() { const h = G.stage.querySelector(".pk-hud"); if (h) h.innerHTML = hudHtml(); }
function home(a) { if (a.carry) { const c = a.carry; if (c.type === "crumb" || c.type === "egg") { st.done++; st.food++; G.sfx.play("pickup"); st.fx.push({ k: "plus", x: nest.x, y: nest.y - S * 0.05, t: 0 }); } c.dead = "delivered"; a.carry = null; refreshHud(); }
  a.state = "idle"; a.freed = null; a.path = []; a.trail = []; a.x = a.home.x; a.y = a.home.y; a.face = -Math.PI / 2; }
function arrive(a) {
  const end = { x: a.x, y: a.y }; const t = st.tasks.filter((q) => !q.taken && !q.fight).sort((p, q) => dist(p, end) - dist(q, end))[0];
  if (!t || dist(t, end) > S * 0.075) { a.state = "shake"; a.act = 0.5; return; }
  const ok = (a.job === "f" && t.type === "crumb") || (a.job === "s" && t.type === "beetle") || (a.job === "n" && t.type === "egg");
  if (!ok) { a.state = "shake"; a.act = 0.9; G.sfx.play("wrong"); st.fx.push({ k: "wrong", x: a.x, y: a.y - 20, t: 0 }); G.toast(T("wrong") + " " + T({ f: "forager", s: "soldier", n: "nurse" }[a.job]), 1800); return; }
  if (t.type === "beetle") { t.fight = true; a.state = "act"; a.act = 1.1; a.target = t; G.sfx.play("thud"); }
  else { t.taken = true; a.carry = t; a.state = "back"; G.sfx.play("click"); }
}
function finishAct(a) { const t = a.target; if (t) { t.dead = "beaten"; st.done++; st.fx.push({ k: "puff", x: t.x, y: t.y, t: 0 }); G.sfx.play("pickup"); refreshHud(); } a.target = null; a.state = "back"; }
function finish(failed) { if (st.over) return; st.over = true; const L = st.L, l = st.lost; const stars = failed ? 0 : l === 0 ? 3 : l <= 2 ? 2 : l <= 5 ? 1 : 0; setTimeout(() => { stopLoop && stopLoop(); G.win(st.i, stars, T("done") + `  \uD83C\uDF3E ${st.done}/${L.n}`, startLevel); }, 700); }

function drawAnt(a, tm) {
  const j = JOB[a.job], s = S * 0.022 * (a.job === "s" ? 1.15 : 1); g.save(); g.translate(a.x, a.y); g.rotate(a.face + Math.PI / 2);
  g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(2, 3, s * 1.2, s * 2.6, 0, 0, 7); g.fill();
  g.strokeStyle = j.dark; g.lineWidth = Math.max(1.2, s * 0.22); const moving = a.state === "go" || a.state === "back" ? 1 : 0.15;
  for (let k = -1; k <= 1; k++) for (const sd of [-1, 1]) { const sw = Math.sin(a.phase * 1.2 + k * 2 + (sd > 0 ? 0 : 3.1)) * s * 0.7 * moving; g.beginPath(); g.moveTo(0, k * s * 0.75); g.lineTo(sd * s * 1.4, k * s * 0.75 + sw - s * 0.3); g.lineTo(sd * s * 2.1, k * s * 0.9 + sw + s * 0.6); g.stroke(); }
  const body = (y, rx, ry) => { const gr = g.createRadialGradient(-rx * 0.3, y - ry * 0.3, 1, 0, y, Math.max(rx, ry)); gr.addColorStop(0, j.col); gr.addColorStop(1, j.dark); g.fillStyle = gr; g.beginPath(); g.ellipse(0, y, rx, ry, 0, 0, 7); g.fill(); };
  body(s * 1.7, s * 1.1, s * 1.5); body(0, s * 0.8, s * 0.9); body(-s * 1.35, s * (a.job === "s" ? 1.05 : 0.8), s * 0.85);
  g.strokeStyle = j.dark; g.beginPath(); g.moveTo(-s * 0.3, -s * 2); g.lineTo(-s * 0.9, -s * 3); g.moveTo(s * 0.3, -s * 2); g.lineTo(s * 0.9, -s * 3); g.stroke();
  if (a.job === "s") { g.strokeStyle = "#f3e1b8"; g.lineWidth = s * 0.35; g.beginPath(); g.moveTo(-s * 0.5, -s * 2.1); g.lineTo(-s * 0.2, -s * 2.8); g.moveTo(s * 0.5, -s * 2.1); g.lineTo(s * 0.2, -s * 2.8); g.stroke(); }
  g.fillStyle = "#fff"; g.beginPath(); g.arc(-s * 0.35, -s * 1.5, s * 0.22, 0, 7); g.arc(s * 0.35, -s * 1.5, s * 0.22, 0, 7); g.fill(); g.fillStyle = "#111"; g.beginPath(); g.arc(-s * 0.35, -s * 1.55, s * 0.1, 0, 7); g.arc(s * 0.35, -s * 1.55, s * 0.1, 0, 7); g.fill();
  g.restore();
  if (a.state === "idle" || drawing?.ant === a) { g.font = `${S * 0.04}px system-ui`; g.textAlign = "center"; g.fillText(j.icon, a.x, a.y - S * 0.065 + Math.sin(tm * 3 + a.phase) * 2); }
  if (a.stuck > 0) { g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 1.5; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(a.x, a.y, s * (2 + k * 0.7), k, k + 1.2); g.stroke(); } }
}
function drawTask(t, tm) {
  const r = S * 0.022; g.save(); g.translate(t.x, t.y);
  if (t.type === "crumb") { g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(2, 4, r * 1.6, r, 0, 0, 7); g.fill(); g.fillStyle = "#f0c46a"; g.beginPath(); g.moveTo(-r * 1.4, 0); g.lineTo(-r * 0.3, -r * 1.2); g.lineTo(r * 1.3, -r * 0.4); g.lineTo(r * 0.9, r * 1); g.lineTo(-r * 0.7, r * 0.9); g.fill(); g.fillStyle = "#c98f2e"; g.beginPath(); g.arc(-r * 0.2, 0, r * 0.25, 0, 7); g.arc(r * 0.5, r * 0.2, r * 0.18, 0, 7); g.fill(); }
  else if (t.type === "egg") { g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.ellipse(2, 4, r, r * 0.6, 0, 0, 7); g.fill(); const gr = g.createRadialGradient(-r * 0.3, -r * 0.4, 1, 0, 0, r * 1.2); gr.addColorStop(0, "#fffdf2"); gr.addColorStop(1, "#e7dcc0"); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, r * 0.8, r * 1.1, 0, 0, 7); g.fill(); }
  else { g.rotate(t.ang + Math.PI / 2); const s = r * 1.3; g.fillStyle = "rgba(0,0,0,.28)"; g.beginPath(); g.ellipse(3, 4, s * 1.1, s * 1.7, 0, 0, 7); g.fill(); const gr = g.createLinearGradient(-s, 0, s, 0); gr.addColorStop(0, "#1e2b4a"); gr.addColorStop(0.5, "#4b6cb7"); gr.addColorStop(1, "#1e2b4a"); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, s, s * 1.6, 0, 0, 7); g.fill(); g.strokeStyle = "#0b1022"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -s * 1.5); g.lineTo(0, s * 1.5); g.stroke(); g.fillStyle = "#111"; g.beginPath(); g.ellipse(0, -s * 1.7, s * 0.55, s * 0.45, 0, 0, 7); g.fill(); g.strokeStyle = "#111"; for (let k = -1; k <= 1; k++) for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, k * s * 0.8); g.lineTo(sd * s * 1.7, k * s * 0.8 + Math.sin(tm * 14 + k) * 3); g.stroke(); } }
  g.restore();
  if (t.type !== "beetle" && !t.taken) { const f = t.life / (t.type === "crumb" ? 26 : 20); g.strokeStyle = f > 0.35 ? "rgba(255,255,255,.75)" : "#ff6a4d"; g.lineWidth = 3; g.beginPath(); g.arc(t.x, t.y, r * 2.2 + Math.sin(t.pulse) * 1.2, -Math.PI / 2, -Math.PI / 2 + f * 6.283); g.stroke(); }
  if (t.type === "beetle" && !t.fight) { g.strokeStyle = "rgba(255,90,70,.8)"; g.lineWidth = 2; g.setLineDash([5, 5]); g.beginPath(); g.arc(t.x, t.y, r * 2.8 + Math.sin(t.pulse) * 2, 0, 7); g.stroke(); g.setLineDash([]); }
}
function drawWeb(w, tm) { g.save(); g.translate(w.x, w.y); g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 1.3; g.fillStyle = "rgba(255,255,255,.12)"; g.beginPath(); g.arc(0, 0, w.r, 0, 7); g.fill(); for (let k = 0; k < 10; k++) { const a = k * 0.628; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * w.r, Math.sin(a) * w.r); g.stroke(); } for (let k = 1; k <= 4; k++) { g.beginPath(); for (let q = 0; q <= 10; q++) { const a = q * 0.628, rr = w.r * k / 4 * (1 - 0.06 * Math.sin(a * 3 + k)); q ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.stroke(); } g.fillStyle = "#222"; g.beginPath(); g.arc(w.r * 0.2, -w.r * 0.15, S * 0.012, 0, 7); g.fill(); g.restore(); }
function draw(tm) {
  g.clearRect(0, 0, W, H); if (bg) g.drawImage(bg, 0, 0, W, H);
  st.webs.forEach((w) => drawWeb(w, tm));
  // trails
  for (const a of st.ants) { const pts = drawing && drawing.ant === a ? drawing.pts : a.state === "go" ? [a, ...a.path] : a.state === "back" ? [a, ...a.trail] : null; if (pts && pts.length > 1) { g.strokeStyle = "rgba(255,240,120,.9)"; g.lineWidth = 4; g.lineCap = "round"; g.lineJoin = "round"; g.setLineDash([2, 9]); g.lineDashOffset = -tm * 20; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.stroke(); g.setLineDash([]); } }
  st.tasks.forEach((t) => !t.taken && drawTask(t, tm)); [...st.ants].sort((a, b) => a.y - b.y).forEach((a) => drawAnt(a, tm)); st.tasks.forEach((t) => t.taken && drawTask(t, tm));
  for (const f of st.fx) { const k = f.t / 0.9; g.globalAlpha = 1 - k; g.textAlign = "center"; g.font = `800 ${S * 0.04}px system-ui`; g.fillStyle = "#fff"; if (f.k === "plus") g.fillText("+1", f.x, f.y - k * 30); else if (f.k === "lost") { g.fillStyle = "#ff6a4d"; g.fillText("\u2716", f.x, f.y - k * 20); } else if (f.k === "wrong") g.fillText("?", f.x, f.y - k * 20); else if (f.k === "puff") { g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.arc(f.x, f.y, 10 + k * 40, 0, 7); g.stroke(); } else if (f.k === "web") { g.strokeStyle = "#fff"; g.beginPath(); g.arc(f.x, f.y, 6 + k * 24, 0, 7); g.stroke(); } g.globalAlpha = 1; }
  // food store meter at nest
  g.fillStyle = "rgba(10,14,18,.7)"; const bw = S * 0.32; g.beginPath(); g.roundRect(nest.x - bw / 2, nest.y + S * 0.115, bw, S * 0.03, 8); g.fill(); g.fillStyle = "#ffd54a"; g.beginPath(); g.roundRect(nest.x - bw / 2 + 3, nest.y + S * 0.115 + 3, Math.max(0, (bw - 6) * (st.done / st.L.n)), S * 0.03 - 6, 6); g.fill();
}
G.pointer(cv.c, {
  down(x, y) { if (!st || st.over) return; const p = { x, y }; const a = st.ants.filter((q) => q.state === "idle" && dist(q, p) < S * 0.09).sort((u, v) => dist(u, p) - dist(v, p))[0]; if (!a) return; drawing = { ant: a, pts: [{ x: a.x, y: a.y }, p] }; G.sfx.play("click"); },
  move(x, y) { if (!drawing) return; const l = drawing.pts[drawing.pts.length - 1]; if (dist(l, { x, y }) > S * 0.018) drawing.pts.push({ x, y }); },
  up(x, y) { if (!drawing) return; const d = drawing; drawing = null; if (d.pts.length < 3 || dist(d.pts[0], d.pts[d.pts.length - 1]) < S * 0.06) return; const a = d.ant; a.path = d.pts.slice(1); a.trail = [...d.pts].reverse(); a.state = "go"; a.freed = null; G.sfx.play("whoosh"); },
});
G.onLang = () => { if (st) refreshHud(); };
G.menu(startLevel, { en: "Run the colony. Draw trails. Keep the nest fed and safe.", es: "Dirige la colonia. Dibuja senderos. Mantén el nido alimentado y a salvo." });
window.__at = { get st() { return st; }, update, draw };
