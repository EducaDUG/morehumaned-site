/* Sky Courier rules (pure). Vectors: ground velocity = the plane's velocity through the air + the wind.
   A dropped parcel falls for t = sqrt(2h/g) and keeps the plane's ground velocity, so it lands ahead of where you let go.
   Units: map units (u), seconds. Angles in radians, 0 = east, +y = north. */
export const AIR = 8, GRAV = 6, LOW = 6, HIGH = 14, RADIUS = 4.2;
export const LEVELS = [
  { wind: [0, 0], towns: [[34, 0]], fuel: 40, aim: true, path: true },
  { wind: [0, 0], towns: [[28, 14], [46, -16]], fuel: 60, aim: true, path: true },
  { wind: [0, 3], towns: [[40, 0], [10, 28]], fuel: 62, aim: true, path: true },
  { wind: [-3, 2], towns: [[34, 18], [-24, 24]], fuel: 68, aim: true },
  { wind: [2, -4], towns: [[-30, 8], [16, -34], [40, 12]], fuel: 85 },
  { wind: [-4, -2], towns: [[38, -20], [-6, -36], [-38, 6]], fuel: 92 },
  { wind: [3, 3], towns: [[40, 30], [-36, 26], [-20, -34], [34, -28]], fuel: 120, shift: 14 },
  { wind: [5, -2], towns: [[-40, -24], [30, 34], [42, -30], [-34, 30]], fuel: 125, shift: 11 },
];
export const fallTime = (alt) => Math.sqrt((2 * alt) / GRAV);
export const windAt = (L, t) => { if (!L.shift) return L.wind; const a = Math.floor(t / L.shift) % 2 ? Math.PI / 2 : 0, [x, y] = L.wind; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
export function newFlight(L) { return { x: 0, y: 0, hd: 0, alt: HIGH, low: false, fuel: L.fuel, t: 0, towns: L.towns.map(([x, y]) => ({ x, y, done: false })), parcels: [], drops: 0, landings: 0, done: false }; }
export const ground = (L, s) => { const w = windAt(L, s.t); return [Math.cos(s.hd) * AIR + w[0], Math.sin(s.hd) * AIR + w[1]]; };
export function landing(L, s) { const [vx, vy] = ground(L, s), t = fallTime(s.alt); return { x: s.x + vx * t, y: s.y + vy * t }; }
export function drop(L, s) { if (s.done || s.parcels.length) return false; const [vx, vy] = ground(L, s); s.parcels.push({ x: s.x, y: s.y, z: s.alt, vx, vy, vz: 0 }); s.drops++; return true; }
export function step(L, s, turn, dt) {
  const ev = []; if (s.done) return ev; s.t += dt;
  s.hd += turn * 1.6 * dt; s.alt += ((s.low ? LOW : HIGH) - s.alt) * Math.min(1, dt * 1.5);
  const [vx, vy] = ground(L, s); s.x += vx * dt; s.y += vy * dt;
  s.fuel -= dt * (s.low ? 1.25 : 1); if (s.fuel <= 0) { s.fuel = L.fuel * 0.5; s.landings++; s.x = 0; s.y = 0; ev.push("refuel"); }
  if (Math.hypot(s.x, s.y) > 62) { s.hd = Math.atan2(-s.y, -s.x); ev.push("edge"); }
  for (let i = s.parcels.length - 1; i >= 0; i--) {
    const p = s.parcels[i]; p.vz -= GRAV * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.z <= 0) {
      s.parcels.splice(i, 1); const t = s.towns.find((t) => !t.done && Math.hypot(t.x - p.x, t.y - p.y) < RADIUS);
      if (t) { t.done = true; ev.push("hit"); } else { const n = s.towns.filter((t) => !t.done).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; s.miss = { dx: p.x - n.x, dy: p.y - n.y }; ev.push("miss"); }
      if (s.towns.every((t) => t.done)) { s.done = true; ev.push("win"); }
    }
  }
  return ev;
}
export const stars = (L, s) => (s.landings ? 1 : s.drops <= L.towns.length ? 3 : s.drops <= L.towns.length + 2 ? 2 : 1);
/* test pilot: aim the nose so the ground track points at the drop spot, release when the predicted landing is on target */
export function autoFly(L) {
  const s = newFlight(L); let guard = 0;
  while (!s.done && guard++ < 40000) {
    const t = s.towns.find((t) => !t.done); if (!t) break; const w = windAt(L, s.t), want = Math.atan2(t.y - s.y, t.x - s.x);
    const cross = -Math.sin(want) * w[0] + Math.cos(want) * w[1], tgt = want - Math.asin(Math.max(-0.95, Math.min(0.95, cross / AIR)));
    let d = Math.atan2(Math.sin(tgt - s.hd), Math.cos(tgt - s.hd));
    const lp = landing(L, s), far = Math.hypot(t.x - s.x, t.y - s.y);
    if (Math.hypot(lp.x - t.x, lp.y - t.y) < RADIUS * 0.6 && !s.parcels.length) drop(L, s);
    if (far < 9 && Math.abs(d) > 1.2) d = 0; // fly past before turning back
    step(L, s, Math.max(-1, Math.min(1, d * 4)), 1 / 30);
  }
  return s;
}
