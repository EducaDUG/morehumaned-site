/* Fuel Run rules (pure, testable). A car on a hilly road. The engine burns fuel for the work it does:
   rolling resistance (mass), air drag (speed squared, plus headwind), and climbing (mass x g x slope). Coasting burns nothing. */
export const CAN = 25; // litres in a tow-truck jerrycan (game units)
export const LEVELS = [
  { len: 300, fuel: 25, hills: [], par: 36 },
  { len: 380, fuel: 31, hills: [[2.2, 95]], par: 46 },
  { len: 420, fuel: 42, hills: [[4, 120]], par: 46 },
  { len: 440, fuel: 77, hills: [[2.5, 100]], wind: 7, par: 54 },
  { len: 440, fuel: 49, hills: [[3.5, 110]], cargo: 0.6, par: 49 },
  { len: 520, fuel: 28, hills: [[4, 130], [1.2, 47]], stations: [260], par: 63 },
  { len: 560, fuel: 40, hills: [[5, 140]], wind: 5, cargo: 0.4, stations: [200, 390], par: 73 },
  { len: 640, fuel: 66, hills: [[5.5, 150], [1.5, 55]], wind: 6, cargo: 0.5, stations: [300], par: 80 },
];
export function height(L, x) { let h = 0; for (const [a, wl] of L.hills) h += a * (1 - Math.cos((x / wl) * Math.PI * 2)) * 0.5; return h; }
export const slope = (L, x) => (height(L, x + 0.5) - height(L, x - 0.5));
export function newRun(L) { return { x: 0, v: 0, fuel: L.fuel, t: 0, tows: 0, used: { roll: 0, air: 0, climb: 0 }, stations: (L.stations || []).map((x) => ({ x, done: false })), done: false, tow: 0, braking: false }; }
/* pedal: "gas" | "brake" | null */
export function step(L, s, pedal, dt) {
  const ev = [];
  if (s.done) return ev;
  s.t += dt;
  if (s.tow > 0) { s.tow -= dt; if (s.tow <= 0) { s.fuel += CAN; s.tows++; ev.push("refuelled"); } return ev; }
  const m = 1 + (L.cargo || 0), rel = s.v + (L.wind || 0), sl = slope(L, s.x);
  const roll = 0.55 * m, air = 0.012 * rel * Math.abs(rel), climb = 9.8 * sl * m * 0.62;
  const engine = pedal === "gas" && s.fuel > 0 ? 9.5 : 0;
  let force = engine - climb - (s.v > 0.05 ? roll + air : 0) - (pedal === "brake" ? 9 : 0);
  s.v = Math.max(0, Math.min(34, s.v + (force / m) * dt));
  if (engine) {
    // fuel = engine work (force x distance), shared out to what that work is fighting
    const work = engine * s.v * dt * 0.026 + 0.35 * dt, parts = { roll, air: Math.max(0, air), climb: Math.max(0, climb) }, tot = parts.roll + parts.air + parts.climb || 1;
    s.fuel = Math.max(0, s.fuel - work); for (const k in parts) s.used[k] += (work * parts[k]) / tot;
  }
  s.x += s.v * dt;
  for (const st of s.stations) if (!st.done && Math.abs(s.x - st.x) < 4) { if (s.v < 9) { st.done = true; s.fuel = Math.min(L.fuel, s.fuel + 40); ev.push("station"); } }
  if (s.fuel <= 0 && s.v < 0.6 && s.x < L.len) { s.tow = 2.2; ev.push("empty"); }
  if (s.x >= L.len) { s.done = true; ev.push("finish"); }
  return ev;
}
export const stars = (L, s) => (s.tows === 0 && s.t <= L.par ? 3 : s.tows === 0 ? 2 : 1);
/* a sensible driver: hold a cruise speed, ease off downhill, stop at stations when low. Used by tests. */
export function autoDrive(L, cruise = 15) {
  const s = newRun(L); let guard = 0;
  while (!s.done && guard++ < 30000) {
    const st = s.stations.find((q) => !q.done && q.x > s.x - 4);
    let pedal = s.v < cruise + (slope(L, s.x + 18) > 0.08 ? 6 : 0) && !(slope(L, s.x) < -0.09 && s.v > 8) ? "gas" : null;
    if (st && st.x - s.x < 22 && s.v > 7) pedal = "brake"; else if (st && Math.abs(st.x - s.x) < 22) pedal = s.v < 6 ? "gas" : null;
    step(L, s, pedal, 1 / 30);
  }
  return s;
}
