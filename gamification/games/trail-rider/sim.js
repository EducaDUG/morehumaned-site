/* Trail Rider rules (pure): a motorbike on a mountain road. Metres, seconds, kilograms, joules.
   Kinetic energy 1/2 m v^2, potential energy m g h. The engine puts energy in, brakes, air and tyres turn it to heat,
   and going downhill swaps height for speed. Fast bends push you outwards. */
export const MASS = 180, G = 9.81, THRUST = 1000, BRAKE = 1700, ROLL = 30, DRAG = 0.32, HALF = 4, STEP = 2;
export const ke = (v) => 0.5 * MASS * v * v, pe = (h) => MASS * G * Math.max(0, h);

/* road pieces: [length, bend (1/radius, + = left), slope (rise per metre), extra] ; extra: "bridge", "tunnel" */
const S = (l, b = 0, s = 0, x = "") => [l, b, s, x];
export const LEVELS = [
  { fuel: 260, start: 8, road: [S(60), S(60, 0, 0.08), S(50, 0.012, 0.08), S(50), S(120, 0, -0.14), S(50, -0.012, -0.05), S(80), S(60, 0, 0.07), S(100, 0, -0.1), S(50)], rocks: 0, buses: 1, trucks: 0, goats: 0 },
  { fuel: 300, start: 10, road: [S(40), S(90, 0, 0.11), S(45, 0.025, 0.06), S(45, -0.025, 0.06), S(40), S(150, 0, -0.15), S(40, 0, -0.02, "bridge"), S(60, 0.02), S(90, 0, 0.09), S(60, -0.02, -0.11), S(60)], rocks: 3, buses: 1, trucks: 1, goats: 0 },
  { fuel: 330, start: 12, road: [S(40), S(70, 0.018, 0.1), S(70, -0.018, 0.1), S(30), S(50, 0.038), S(180, 0, -0.16), S(50, -0.035, -0.04), S(50, 0, 0, "tunnel"), S(100, 0.012, 0.1), S(120, -0.012, -0.12), S(60)], rocks: 4, buses: 2, trucks: 1, goats: 2 },
  { fuel: 360, start: 14, road: [S(40), S(150, 0, 0.13), S(45, 0.042, 0.04), S(45, -0.042, 0.04), S(200, 0, -0.17), S(60, 0, -0.02, "bridge"), S(120, 0.015, 0.11), S(45, -0.045), S(160, 0, -0.14), S(60, 0.02), S(60)], rocks: 6, buses: 2, trucks: 2, goats: 3 },
  { fuel: 380, start: 16, road: [S(40), S(80, 0.022, 0.12), S(80, -0.022, 0.12), S(80, 0.022, 0.12), S(40, -0.04), S(220, 0, -0.18), S(50, 0.045, -0.03), S(60, 0, 0, "tunnel"), S(80, -0.03, 0.1), S(70, 0, 0.02, "bridge"), S(180, 0.01, -0.16), S(60)], rocks: 8, buses: 3, trucks: 2, goats: 3 },
  { fuel: 420, start: 20, road: [S(40), S(200, 0, 0.15), S(45, 0.05), S(45, -0.05), S(45, 0.05), S(260, 0, -0.19), S(60, -0.03, -0.02, "bridge"), S(120, 0, 0.14), S(50, 0.048), S(50, 0, 0, "tunnel"), S(220, -0.012, -0.17), S(80)], rocks: 10, buses: 3, trucks: 3, goats: 4 },
];

/* turn the pieces into points every STEP metres, with soft joins */
export function buildRoad(L) {
  const raw = []; for (const [len, b, s, x] of L.road) for (let d = 0; d < len; d += STEP) raw.push({ b, s, x });
  const soft = (i, k, w = 7) => { let t = 0, n = 0; for (let j = -w; j <= w; j++) { const q = raw[i + j]; if (q) { t += q[k]; n++; } } return t / n; };
  let x = 0, z = 0, h = L.start, head = 0;
  return raw.map((r, i) => { const bend = soft(i, "b"), slope = soft(i, "s"), p = { x, z, h, head, bend, slope, extra: r.x, s: i * STEP }; head += bend * STEP; x += Math.sin(head) * STEP; z -= Math.cos(head) * STEP; h = Math.max(2, h + slope * STEP); return p; });
}
export const at = (road, s) => { const i = Math.max(0, Math.min(road.length - 1.001, s / STEP)), a = road[Math.floor(i)], b = road[Math.floor(i) + 1] || a, f = i % 1, m = (k) => a[k] + (b[k] - a[k]) * f; return { x: m("x"), z: m("z"), h: m("h"), head: m("head"), bend: m("bend"), slope: m("slope"), extra: a.extra }; };
/* the fastest a bend can be taken while still being able to hold the inside */
export const safeSpeed = (bend) => (Math.abs(bend) < 0.008 ? 99 : Math.sqrt(8 / (Math.abs(bend) * 0.75)));

export function obstacles(L, road) {
  let r = 31 + road.length; const R = () => (r = (r * 16807) % 2147483647) / 2147483647, out = [], len = (road.length - 1) * STEP;
  const spot = () => { for (let k = 0; k < 60; k++) { const s = 90 + R() * (len - 140); if (!out.some((o) => Math.abs(o.s - s) < 28) && Math.abs(at(road, s).bend) < 0.02) return s; } return null; };
  for (const [kind, n, w, l] of [["bus", L.buses, 2.6, 8], ["truck", L.trucks, 2.4, 6], ["rock", L.rocks, 1.4, 1.4], ["goat", L.goats, 1.2, 1.2]]) for (let i = 0; i < n; i++) { const s = spot(); if (s === null) continue; out.push({ kind, s, d: (R() < 0.5 ? -1 : 1) * (kind === "goat" ? 1 : HALF - w / 2 - 0.2), w, l, ph: R() * 6 }); }
  return out;
}

export function newRide(L) { return { s: 4, d: 0, v: 0, fuel: L.fuel * 1000, used: 0, heat: 0, t: 0, falls: 0, bumps: 0, check: 4, fallen: 0, stall: 0, done: false, top: 0 }; }
export function step(road, obs, q, input, dt) {
  const ev = []; if (q.done) return ev; const len = (road.length - 1) * STEP;
  if (q.fallen > 0) { q.fallen -= dt; if (q.fallen <= 0) { q.fallen = 0; q.s = q.check; q.d = 0; q.v = 0; q.fuel = Math.max(q.fuel, 90000); ev.push("back"); } return ev; }
  q.t += dt; const p = at(road, q.s), sin = p.slope / Math.hypot(1, p.slope), gas = input.gas && q.fuel > 0;
  const push = gas ? Math.min(THRUST, 26000 / Math.max(1, q.v)) : 0, brake = input.brake && q.v > 0 ? BRAKE : 0, drag = q.v > 0.05 ? ROLL + DRAG * q.v * q.v : 0;
  let v = q.v + ((push - brake - drag) / MASS - G * sin) * dt; if (v < 0) v = input.brake || q.fuel <= 0 ? 0 : Math.max(-3, v);
  const dist = ((q.v + v) / 2) * dt; q.v = v;
  if (gas) { const w = push * Math.max(0, dist) + 500 * dt; q.fuel = Math.max(0, q.fuel - w); q.used += w; if (!q.fuel) ev.push("empty"); }
  q.heat += (brake + drag) * Math.abs(dist);
  q.s = Math.max(2, Math.min(len, q.s + dist));
  /* steering, and the outward push of a bend */
  const need = p.bend * q.v * q.v;
  q.d += (-(input.steer || 0) * 7 + need * 0.75) * dt * Math.min(1, Math.abs(q.v) / 5);
  const side = sideAt(road, q.s), off = Math.abs(q.d) > HALF;
  if (off) {
    const open = p.extra === "bridge" || Math.sign(q.d) === -side; /* the valley side */
    if (p.extra === "tunnel" || !open) { q.d = Math.sign(q.d) * HALF; if (q.v > 6) { q.v *= 0.55; q.bumps++; ev.push("scrape"); } }
    else if (Math.abs(q.d) > HALF + 0.9) { q.fallen = 2.4; q.falls++; ev.push("fall"); return ev; }
  }
  for (const o of obs) {
    if (o.kind === "goat") o.d = Math.sin(q.t * 0.7 + o.ph) * 2.4;
    if (Math.abs(q.s - o.s) < o.l / 2 + 0.8 && Math.abs(q.d - o.d) < o.w / 2 + 0.45 && !(o.hit > q.t)) { o.hit = q.t + 2; q.heat += ke(q.v) * 0.9; q.v = Math.min(q.v * 0.25, 4); q.s = Math.max(2, o.s - o.l / 2 - 1); q.d += q.d >= o.d ? 0.9 : -0.9; q.d = Math.max(-HALF, Math.min(HALF, q.d)); q.bumps++; ev.push("crash-" + o.kind); }
  }
  if (q.s - q.check > 160 && Math.abs(p.bend) < 0.01 && p.slope < 0.02) { q.check = q.s; ev.push("checkpoint"); }
  if (q.fuel <= 0 && Math.abs(q.v) < 0.6) { q.stall += dt; if (q.stall > 2) { q.stall = 0; q.fuel = 110000; q.s = q.check; q.d = 0; q.falls++; ev.push("refill"); } } else q.stall = 0;
  if (q.s >= len - 6) { q.done = true; ev.push("win"); }
  return ev;
}
/* which side the mountain is on: +1 right, -1 left. It changes only on gentle, straight road */
export function sideAt(road, s) { const i = Math.floor(s / STEP / 90); return i % 2 ? -1 : 1; }
export const stars = (L, q) => (q.falls ? 1 : (q.used / 1000) <= L.fuel * 0.7 && q.bumps <= 1 ? 3 : q.bumps <= 4 ? 2 : 1);
/* test rider: keep to the middle, slow for bends, dodge what is ahead */
export function autoRide(L) {
  const road = buildRoad(L), obs = obstacles(L, road), q = newRide(L); let guard = 0;
  while (!q.done && guard++ < 30000) {
    const p = at(road, q.s), ahead = Math.min(safeSpeed(p.bend), safeSpeed(at(road, q.s + 25).bend), safeSpeed(at(road, q.s + 50).bend) + 4, 19);
    const o = obs.find((o) => o.s > q.s - 4 && o.s - q.s < 30), aim = o ? (o.d > 0 ? -2.6 : 2.6) : 0;
    step(road, obs, q, { gas: q.v < ahead, brake: q.v > ahead + 1.5, steer: Math.max(-1, Math.min(1, (q.d - aim) * 0.8 + (p.bend * q.v * q.v * 0.75) / 7)) }, 1 / 30);
  }
  return q;
}
