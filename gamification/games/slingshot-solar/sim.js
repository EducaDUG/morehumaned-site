/* Slingshot Solar physics. A massless probe moves in the plane under the gravity of bodies that travel on circular rails (G = 1).
   Pure maths, no rendering, so a bot can prove every level is solvable. Units are arbitrary but consistent: v_circ = sqrt(M / r), v_esc = sqrt(2) v_circ. */
export const G = 1, ACC = 2.5, VLAND = 1.6;
const star = (m = 300) => ({ n: "Sun", m, R: 3.2, col: 0xffc54a, star: true });
const pl = (n, m, R, col, p, r, ph = 0) => ({ n, m, R, col, orbit: { p, r, ph } });
// goal kinds: collect (orbs [x,y], radius 3.2), land (body, speed relative to body < VLAND), orbit (bound for `t` s within [r0,r1] of body)
export const LEVELS = [
  { id: "fall", bodies: [{ n: "Gaia", m: 120, R: 4, col: 0x3aa0ff }], start: [-46, 0], cap: 7, fuel: 0, goal: { kind: "collect", orbs: [[46, 0]] }, size: 70 },
  { id: "land", bodies: [{ n: "Gaia", m: 40, R: 5, col: 0x3aa0ff }], start: [-42, 0], cap: 6, fuel: 6, goal: { kind: "land", body: 0 }, size: 60 },
  { id: "orbit", bodies: [{ n: "Gaia", m: 150, R: 4, col: 0x3aa0ff }], start: [-30, 0], cap: 5, fuel: 5, goal: { kind: "orbit", body: 0, r0: 9, r1: 36, t: 8 }, size: 60 },
  { id: "escape", bodies: [{ n: "Gaia", m: 150, R: 4, col: 0x3aa0ff }], start: [14, 0], orbitStart: { body: 0 }, cap: 0, fuel: 6, goal: { kind: "collect", orbs: [[60, 8]], orbR: 9 }, size: 70 },
  { id: "sling", bodies: [star(300), pl("Jove", 90, 3.4, 0xe8a060, 0, 34, 0)], start: [-18, -30], cap: 3.4, fuel: 0, goal: { kind: "collect", orbs: [[82, 40]], orbR: 6 }, size: 100 },
  { id: "moon", bodies: [{ n: "Gaia", m: 200, R: 5, col: 0x3aa0ff }, pl("Luna", 6, 1.8, 0xc8c8d0, 0, 22, 1.2)], start: [-42, 8], cap: 5.5, fuel: 12, goal: { kind: "land", body: 1 }, size: 62 },
  { id: "double", bodies: [star(300), pl("Ember", 70, 3, 0xff7a4a, 0, 26, 0.5), pl("Titan", 130, 4.2, 0x9ad07a, 0, 52, 3.4)], start: [-14, 21], cap: 3.1, fuel: 0, goal: { kind: "collect", orbs: [[100, -50]], orbR: 6 }, size: 120 },
  { id: "tour", bodies: [star(300), pl("Gaia", 100, 3.8, 0x3aa0ff, 0, 60, 2.2)], start: [-30, 0], cap: 3.6, fuel: 9, goal: { kind: "collect", orbs: [[-5, -29], [42, -23], [69, 4], [79, 34]], orbR: 6 }, size: 100 }
];
export const period = (r, M) => 2 * Math.PI * Math.sqrt((r * r * r) / (G * M));
export function bodyPos(L, t, out, vel) {
  const B = L.bodies; for (let i = 0; i < B.length; i++) { const b = B[i]; if (!b.orbit) { out[i] = [0, 0]; if (vel) vel[i] = [0, 0]; continue; } const o = b.orbit, P = out[o.p], w = o.w !== undefined ? o.w : Math.sqrt((G * B[o.p].m) / (o.r * o.r * o.r)), a = o.ph + w * t; out[i] = [P[0] + o.r * Math.cos(a), P[1] + o.r * Math.sin(a)]; if (vel) vel[i] = [vel[o.p][0] - o.r * w * Math.sin(a), vel[o.p][1] + o.r * w * Math.cos(a)]; }
  return out;
}
export function bodyVel(L, t, i) { const v = []; bodyPos(L, t, [], v); return v[i]; }
// state: {x,y,vx,vy,fuel,t}; one velocity-Verlet step with optional thrust sign (+1 prograde, -1 retrograde, 0 none)
const tmp = [], tv = [];
export function dominant(L, x, y, P) { let bi = 0, bf = -1; for (let i = 0; i < L.bodies.length; i++) { const d2 = (P[i][0] - x) ** 2 + (P[i][1] - y) ** 2 + 0.5, f = L.bodies[i].m / d2; if (f > bf) { bf = f; bi = i; } } return bi; }
function accel(L, x, y, t, th, vx, vy) { const P = bodyPos(L, t, tmp, tv); let ax = 0, ay = 0; for (let i = 0; i < L.bodies.length; i++) { const dx = P[i][0] - x, dy = P[i][1] - y, d2 = dx * dx + dy * dy + 0.5, d = Math.sqrt(d2), f = (G * L.bodies[i].m) / (d2 * d); ax += dx * f; ay += dy * f; }
  if (th) { const k = dominant(L, x, y, P), rx = vx - tv[k][0], ry = vy - tv[k][1], sp = Math.hypot(rx, ry) || 1; ax += (th * ACC * rx) / sp; ay += (th * ACC * ry) / sp; } return [ax, ay]; }
export function step(L, s, dt, th = 0) { const burn = th && s.fuel > 0 ? th : 0; if (burn) s.fuel = Math.max(0, s.fuel - dt);
  const a0 = accel(L, s.x, s.y, s.t, burn, s.vx, s.vy); const hx = s.vx + a0[0] * dt * 0.5, hy = s.vy + a0[1] * dt * 0.5; s.x += hx * dt; s.y += hy * dt; s.t += dt; const a1 = accel(L, s.x, s.y, s.t, burn, hx, hy); s.vx = hx + a1[0] * dt * 0.5; s.vy = hy + a1[1] * dt * 0.5; return s; }
export function hitBody(L, s) { const P = bodyPos(L, s.t, []); for (let i = 0; i < L.bodies.length; i++) { const d = Math.hypot(s.x - P[i][0], s.y - P[i][1]); if (d < L.bodies[i].R) return i; } return -1; }
export function initState(L, t0 = 0) { const s = { x: L.start[0], y: L.start[1], vx: 0, vy: 0, fuel: L.fuel, t: t0 };
  if (L.orbitStart) { const P = bodyPos(L, t0, []), b = L.bodies[L.orbitStart.body], r = Math.hypot(s.x - P[0][0], s.y - P[0][1]), v = Math.sqrt((G * b.m) / r); s.vx = 0; s.vy = v; } return s; }
export const relTo = (L, s, i) => { const P = [], V = []; bodyPos(L, s.t, P, V); V[i] = V[i]; return { d: Math.hypot(s.x - P[i][0], s.y - P[i][1]), v: Math.hypot(s.vx - V[i][0], s.vy - V[i][1]), M: L.bodies[i].m }; };
// goal tracking: returns {won, crashed, why}; g = per-run goal memory
export function goalStep(L, s, g, dt) { const hit = hitBody(L, s), G0 = L.goal;
  if (G0.kind === "land") { if (hit === G0.body) { const r = relTo(L, s, hit); return r.v < VLAND ? { won: true } : { crashed: true, why: "fast", v: r.v }; } if (hit >= 0) return { crashed: true, why: "hit" }; return {}; }
  if (hit >= 0) return { crashed: true, why: "hit" };
  if (G0.kind === "collect") { g.got = g.got || G0.orbs.map(() => 0); G0.orbs.forEach((o, i) => { if (Math.hypot(s.x - o[0], s.y - o[1]) < (G0.orbR || 3.4)) g.got[i] = 1; }); if (g.got.every((v) => v)) return { won: true }; return {}; }
  if (G0.kind === "orbit") { const r = relTo(L, s, G0.body), E = 0.5 * r.v * r.v - (G * r.M) / r.d; if (E < 0 && r.d > G0.r0 && r.d < G0.r1) g.t = (g.t || 0) + dt; else g.t = 0; return g.t >= G0.t ? { won: true } : {}; }
  return {}; }
