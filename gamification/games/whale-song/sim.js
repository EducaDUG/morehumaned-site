/* Whale Song rules (pure). A sperm whale: breathes air at the surface, holds its breath, dives, clicks to echolocate, eats squid.
   World units are tens of metres. x across, d = depth (0 = surface). Sound travels 1500 m/s; the game slows it so you can hear the echo return. */
export const M = 10; // metres per unit
export const LEVELS = [
  { depth: 18, width: 40, squid: 3, need: 3, nets: 0, ships: 0, breath: 70 },
  { depth: 30, width: 46, squid: 5, need: 4, nets: 0, ships: 0, breath: 60 },
  { depth: 40, width: 50, squid: 6, need: 5, nets: 2, ships: 0, breath: 58 },
  { depth: 55, width: 54, squid: 7, need: 6, nets: 3, ships: 0, breath: 56 },
  { depth: 70, width: 56, squid: 7, need: 6, nets: 3, ships: 1, breath: 58 },
  { depth: 90, width: 60, squid: 8, need: 6, nets: 4, ships: 1, breath: 62 },
  { depth: 120, width: 64, squid: 8, need: 7, nets: 4, ships: 2, breath: 70 },
];
export const zone = (d) => (d * M < 200 ? 0 : d * M < 1000 ? 1 : 2);
export function newDive(L, rnd = Math.random) {
  const half = L.width / 2 - 3, squid = [], nets = [];
  for (let i = 0; i < L.squid; i++) squid.push({ x: (rnd() * 2 - 1) * half, d: L.depth * (0.35 + 0.65 * ((i + rnd() * 0.6) / L.squid)), eaten: false, p: rnd() * 6 });
  for (let i = 0; i < L.nets; i++) nets.push({ x: (rnd() * 2 - 1) * half * 0.8, d: 6 + (L.depth - 12) * ((i + 0.5) / L.nets), w: 8, hit: 0 });
  const ships = []; for (let i = 0; i < L.ships; i++) ships.push({ x: (i ? -1 : 1) * half, v: (i ? 1 : -1) * 4 });
  return { x: 0, d: 0.3, vx: 0, vd: 0, air: 1, eaten: 0, squid, nets, ships, t: 0, rescues: 0, stuck: 0, click: 0, done: false, breaths: 0, atTop: true };
}
export const noisy = (s) => s.ships.some((h) => Math.abs(h.x - s.x) < 14);
/* range of the echo in units: ship noise drowns most of it */
export const range = (s) => (noisy(s) ? 9 : 24);
export function step(L, s, ix, id, dt) {
  const ev = []; if (s.done) return ev; s.t += dt; s.click = Math.max(0, s.click - dt);
  for (const h of s.ships) { h.x += h.v * dt; if (Math.abs(h.x) > L.width / 2) h.v = -h.v; }
  if (s.stuck > 0) { s.stuck -= dt; ix *= 0.15; id *= 0.15; }
  const sp = 9 * (s.air <= 0 ? 0.45 : 1);
  s.vx += (ix * sp - s.vx) * Math.min(1, dt * 2.5); s.vd += (id * sp - s.vd) * Math.min(1, dt * 2.5);
  s.x = Math.max(-L.width / 2, Math.min(L.width / 2, s.x + s.vx * dt)); s.d = Math.max(0.3, Math.min(L.depth + 2, s.d + s.vd * dt));
  if (s.d < 1.2) { if (!s.atTop) { s.atTop = true; s.breaths++; ev.push("blow"); } s.air = Math.min(1, s.air + dt * 0.7); }
  else { s.atTop = false; const effort = 1 + 0.5 * Math.min(1, Math.hypot(s.vx, s.vd) / 9); s.air = Math.max(0, s.air - (dt * effort) / L.breath); }
  if (s.air <= 0 && s.d > 1.2) { s.rescues += dt > 0 && !s.gasp ? 1 : 0; if (!s.gasp) ev.push("gasp"); s.gasp = true; s.d = Math.max(0.3, s.d - 6 * dt); } else if (s.air > 0.5) s.gasp = false;
  for (const q of s.squid) if (!q.eaten && Math.hypot(q.x - s.x, q.d - s.d) < 2.2) { q.eaten = true; s.eaten++; ev.push("eat"); }
  for (const n of s.nets) { n.hit = Math.max(0, n.hit - dt); if (!n.hit && Math.abs(n.d - s.d) < 1 && Math.abs(n.x - s.x) < n.w / 2) { n.hit = 5; s.stuck = 2.2; s.air = Math.max(0, s.air - 0.12); ev.push("net"); } }
  if (s.eaten >= L.need && s.d < 1.2) { s.done = true; ev.push("win"); }
  return ev;
}
export function click(s) { if (s.click > 0) return false; s.click = 1.1; return true; }
export const stars = (L, s) => (s.eaten >= L.squid && s.rescues === 0 ? 3 : s.rescues === 0 ? 2 : 1);
/* test swimmer: fetch nearest squid while air lasts, else go up */
export function autoSwim(L, rnd) {
  const s = newDive(L, rnd); let up = false, guard = 0;
  while (!s.done && guard++ < 40000) {
    if (s.air < 0.45) up = true; if (up && s.air > 0.97) up = false;
    const q = s.squid.filter((q) => !q.eaten).sort((a, b) => Math.hypot(a.x - s.x, a.d - s.d) - Math.hypot(b.x - s.x, b.d - s.d))[0];
    let tx = s.x, td = 0.3; if (!up && s.eaten < L.need && q) { tx = q.x; td = q.d; }
    const m = Math.hypot(tx - s.x, td - s.d) || 1; step(L, s, (tx - s.x) / m, (td - s.d) / m, 1 / 30);
  }
  return s;
}
