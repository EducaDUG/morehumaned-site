/* Selection Pressure: the living-world simulation (no DOM). Beetles carry two heritable genes: colour (0 dark .. 1 light) and
   speed. Hawks hunt by SIGHT: how easily they spot a beetle depends on the contrast between its colour and the ground under it.
   Beetles eat plants, breed with small random mutations, and die of hunger, age or hawks. Nothing is scripted: when the player
   changes the habitat, natural selection happens by itself (variation + inheritance + differential survival). */
export const W = 1000, H = 700, GW = 40, GH = 28;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

export function createWorld(o = {}) {
  const w = { t: 0, nextId: 1, beetles: [], plants: [], hawks: [], events: [], tone: new Float32Array(GW * GH).fill(o.tone ?? 0.8),
    levers: { hawks: o.hawks ?? 1, food: o.food ?? 0.55, droughtUntil: 0 }, stats: { births: 0, eaten: 0, starved: 0, aged: 0, maxGen: 0 }, history: [], lastSample: -99 };
  for (let i = 0; i < (o.pop ?? 70); i++) w.beetles.push(newBeetle(w, Math.random() * W, Math.random() * H, clamp(0.5 + gauss() * 0.27, 0.04, 0.96), clamp(1 + gauss() * 0.18, 0.55, 1.5), 0, 20 + Math.random() * 14));
  for (let i = 0; i < 70; i++) addPlant(w);
  syncHawks(w);
  return w;
}
function newBeetle(w, x, y, colour, speed, gen, energy) { return { id: w.nextId++, x, y, a: Math.random() * 6.283, colour, speed, gen, energy, age: Math.random() * 10, hit: 0, born: w.t }; }
function addPlant(w) { if (w.plants.length < 220) w.plants.push({ x: 30 + Math.random() * (W - 60), y: 30 + Math.random() * (H - 60), g: 0 }); }
/* the food slider and drought change the plants on the ground straight away */
export function addPlants(w, target) { while (w.plants.length > target) w.plants.splice(Math.floor(Math.random() * w.plants.length), 1); while (w.plants.length < Math.min(220, target)) addPlant(w); }
export const toneAt = (w, x, y) => w.tone[clamp(Math.floor(y / H * GH), 0, GH - 1) * GW + clamp(Math.floor(x / W * GW), 0, GW - 1)];
export function paint(w, x, y, r, target, strength = 0.35) {
  const cx = x / W * GW, cy = y / H * GH, rr = r / W * GW;
  for (let j = Math.max(0, Math.floor(cy - rr)); j <= Math.min(GH - 1, Math.ceil(cy + rr)); j++) for (let i = Math.max(0, Math.floor(cx - rr)); i <= Math.min(GW - 1, Math.ceil(cx + rr)); i++) {
    const d = Math.hypot(i + 0.5 - cx, j + 0.5 - cy); if (d <= rr) { const k = j * GW + i, f = strength * (1 - d / (rr + 0.001) * 0.6); w.tone[k] += (target - w.tone[k]) * f; }
  }
}
export function setAllTone(w, target) { for (let i = 0; i < w.tone.length; i++) w.tone[i] = target; }
export function syncHawks(w) { const n = Math.round(w.levers.hawks); while (w.hawks.length < n) w.hawks.push({ cd: 1.5 + Math.random() * 2, state: "idle", t: 0, target: null, x: -80, y: Math.random() * H, tx: 0, ty: 0, fromX: 0, fromY: 0 }); while (w.hawks.length > n) w.hawks.pop(); }
/* how easy a beetle is to SEE: contrast against the ground is the main cue, movement adds a little */
export function conspicuity(w, b) { const c = Math.abs(b.colour - toneAt(w, b.x, b.y)); return clamp(0.03 + 3.4 * Math.pow(c, 1.6) + 0.05 * (b.speed - 1), 0.04, 1); }

export function step(w, dt) {
  w.t += dt; const food = w.t < w.levers.droughtUntil ? 0.06 : w.levers.food;
  if (Math.random() < (4 + food * 15) * dt) addPlant(w);
  // beetles
  for (let i = w.beetles.length - 1; i >= 0; i--) {
    const b = w.beetles[i]; b.age += dt; b.hit = Math.max(0, b.hit - dt);
    let best = null, bd = 150 * 150; for (const p of w.plants) { const dx = p.x - b.x, dy = p.y - b.y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = p; } }
    if (best) { const ta = Math.atan2(best.y - b.y, best.x - b.x); let da = ta - b.a; da = Math.atan2(Math.sin(da), Math.cos(da)); b.a += da * Math.min(1, dt * 4); } else b.a += gauss() * 1.6 * dt;
    const v = 38 * b.speed; b.x += Math.cos(b.a) * v * dt; b.y += Math.sin(b.a) * v * dt;
    if (b.x < 8 || b.x > W - 8) { b.a = Math.PI - b.a; b.x = clamp(b.x, 8, W - 8); } if (b.y < 8 || b.y > H - 8) { b.a = -b.a; b.y = clamp(b.y, 8, H - 8); }
    b.energy -= (0.25 + 2.0 * b.speed * b.speed) * dt;
    if (best && bd < 100) { b.energy += 15; w.plants.splice(w.plants.indexOf(best), 1); w.stats.eaten++; w.events.push({ k: "eat", x: best.x, y: best.y }); }
    if (b.energy >= 38 && b.age > 7 && w.beetles.length < 260) {
      b.energy -= 18; const c = newBeetle(w, b.x + gauss() * 6, b.y + gauss() * 6, clamp(b.colour + gauss() * 0.07, 0.02, 0.98), clamp(b.speed + gauss() * 0.06, 0.5, 1.55), b.gen + 1, 14);
      w.beetles.push(c); w.stats.births++; w.stats.maxGen = Math.max(w.stats.maxGen, c.gen); w.events.push({ k: "birth", x: c.x, y: c.y, colour: c.colour });
    }
    if (b.energy <= 0) { w.beetles.splice(i, 1); w.stats.starved++; } else if (b.age > 48) { w.beetles.splice(i, 1); w.stats.aged++; }
  }
  // hawks hunt by sight
  syncHawks(w);
  for (const h of w.hawks) {
    if (h.state === "idle") { h.cd -= dt; if (h.cd <= 0) {
      let pick = null; const sx = 120 + Math.random() * (W - 240), sy = 100 + Math.random() * (H - 200);
      const cand = w.beetles.filter((b) => Math.hypot(b.x - sx, b.y - sy) < 300).sort(() => Math.random() - 0.5);
      for (const b of cand) if (Math.random() < conspicuity(w, b) * 0.85) { pick = b; break; }
      if (pick) { h.state = "swoop"; h.t = 0; h.target = pick; h.fromX = h.x; h.fromY = h.y; h.cd = 2.3 + Math.random() * 1.4; w.events.push({ k: "swoop" }); } else h.cd = 0.8;
    } } else if (h.state === "swoop") {
      h.t += dt; const k = Math.min(1, h.t / 0.85), b = h.target; if (b) { h.tx = b.x; h.ty = b.y; } h.x = h.fromX + (h.tx - h.fromX) * k; h.y = h.fromY + (h.ty - h.fromY) * k;
      if (h.t >= 0.85) {
        h.state = "leave"; h.t = 0; const idx = w.beetles.indexOf(b);
        if (idx >= 0) { const escape = clamp(0.12 + 0.25 * (b.speed - 0.5), 0, 0.55); if (Math.random() > escape) { w.beetles.splice(idx, 1); w.events.push({ k: "kill", x: b.x, y: b.y, colour: b.colour }); w.stats.eaten += 0; } else { b.hit = 0.6; w.events.push({ k: "miss", x: b.x, y: b.y }); } }
      }
    } else { h.t += dt; h.x += (h.x < W / 2 ? -1 : 1) * 700 * dt; h.y -= 220 * dt; if (h.t > 0.9) { h.state = "idle"; h.x = -80; h.y = Math.random() * H; } }
  }
  if (w.t - w.lastSample >= 2) { w.lastSample = w.t; w.history.push(sample(w)); if (w.history.length > 400) w.history.shift(); }
}
export function sample(w) {
  const n = w.beetles.length; let mc = 0, ms = 0, gen = 0; for (const b of w.beetles) { mc += b.colour; ms += b.speed; gen += b.gen; }
  return { t: w.t, n, colour: n ? mc / n : 0.5, speed: n ? ms / n : 1, gen: n ? gen / n : 0 };
}
export function histogram(w, bins = 12) { const h = new Array(bins).fill(0); for (const b of w.beetles) h[Math.min(bins - 1, Math.floor(b.colour * bins))]++; return h; }
