/* Volt Courier rules (pure). Real e-bike energy, per street of 200 m:
   E = [rolling Crr·m·g·d + air ½·ρ·CdA·v²·d + climbing m·g·Δh] / motor efficiency, in watt hours.
   Going down, the motor gives back 50% of the leftover downhill energy (regeneration). Battery chemistry has no free lunch. */
export const N = 6, D = 200, G0 = 9.81, CRR = 0.008, RHO = 1.2, CDA = 0.6, ETA = 0.8, REGEN = 0.5, BIKE = 100;
export const MODES = [{ id: "eco", v: 4.5 }, { id: "normal", v: 6.5 }, { id: "boost", v: 9 }];
export const LEVELS = [
  { seed: 3, hills: 0, stops: 1, mass: 4, wh: 14, time: 300, modes: 1 },
  { seed: 5, hills: 0, stops: 2, mass: 4, wh: 17, time: 420, modes: 3 },
  { seed: 8, hills: 14, stops: 2, mass: 6, wh: 24, time: 460, modes: 3 },
  { seed: 13, hills: 24, stops: 3, mass: 10, wh: 28, time: 620, modes: 3 },
  { seed: 21, hills: 30, stops: 3, mass: 30, wh: 38, time: 640, modes: 3 },
  { seed: 34, hills: 30, stops: 4, mass: 15, wh: 26, time: 700, modes: 3, chargers: 1 },
  { seed: 55, hills: 38, stops: 4, mass: 30, wh: 34, time: 760, modes: 3, chargers: 1 },
  { seed: 89, hills: 45, stops: 5, mass: 30, wh: 40, time: 900, modes: 3, chargers: 2 },
];
export function city(L) {
  let r = L.seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; rnd(); rnd();
  const peaks = [0, 1].map(() => ({ x: 1 + rnd() * (N - 3), y: 1 + rnd() * (N - 3), a: L.hills * (0.6 + rnd() * 0.6) }));
  const h = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h.push(peaks.reduce((s, p) => s + p.a * Math.exp(-((x - p.x) ** 2 + (y - p.y) ** 2) / 2.2), 0));
  const free = [...Array(N * N).keys()].slice(1).map((i) => [rnd(), i]).sort((a, b) => a[0] - b[0]).map((p) => p[1]).filter((i) => (i % N) + Math.floor(i / N) >= 3);
  const stops = [], chargers = []; const apart = (i, list) => list.every((j) => Math.abs((i % N) - (j % N)) + Math.abs(Math.floor(i / N) - Math.floor(j / N)) > 1);
  for (const i of free) { if (stops.length < L.stops && apart(i, stops)) stops.push(i); else if (chargers.length < (L.chargers || 0) && !stops.includes(i)) chargers.push(i); }
  return { h, stops, chargers, depot: 0 };
}
export const adjacent = (a, b) => Math.abs((a % N) - (b % N)) + Math.abs(Math.floor(a / N) - Math.floor(b / N)) === 1;
export function leg(C, a, b, mass, mode) {
  const m = BIKE + mass, v = MODES[mode].v, dh = C.h[b] - C.h[a];
  const roll = CRR * m * G0 * D, air = 0.5 * RHO * CDA * v * v * D, climb = m * G0 * Math.max(0, dh), drop = m * G0 * Math.max(0, -dh);
  const need = roll + air - drop; // what the motor still has to supply after gravity helps
  const J = need + climb > 0 ? (need + climb) / ETA : (need + climb) * REGEN;
  return { wh: J / 3600, sec: D / v, parts: { roll: roll / 3600, air: air / 3600, climb: climb / 3600 } };
}
/* walk a planned route: parcels get lighter as you deliver them; chargers refill */
export function plan(L, C, route, mode) {
  let wh = L.wh, t = 0, left = C.stops.length, at = route[0], dead = -1; const done = [], trace = [wh], parts = { roll: 0, air: 0, climb: 0 }; let back = 0;
  for (let k = 1; k < route.length; k++) {
    const mass = L.mass * (left / C.stops.length), g = leg(C, at, route[k], mass, mode); at = route[k];
    wh = Math.min(L.wh, wh - g.wh); t += g.sec; if (g.wh < 0) back -= g.wh; for (const p in parts) parts[p] += g.parts[p];
    if (wh <= 0 && dead < 0) dead = k;
    if (C.stops.includes(at) && !done.includes(at)) { done.push(at); left--; t += 8; }
    if (C.chargers.includes(at)) { wh = L.wh; t += 45; }
    trace.push(wh);
  }
  return { wh, t, done, dead, trace, parts, back, complete: done.length === C.stops.length && dead < 0 };
}
export const stars = (L, r) => (r.t <= L.time && r.wh >= L.wh * 0.2 ? 3 : r.t <= L.time ? 2 : 1);
/* test planner: cheapest energy path between every stop in the best order, mode by mode */
export function solve(L) {
  const C = city(L);
  const path = (a, b, mass, mode) => { const cost = new Array(N * N).fill(Infinity), prev = []; cost[a] = 0; for (let it = 0; it < N * N; it++) for (let i = 0; i < N * N; i++) for (let j = 0; j < N * N; j++) if (adjacent(i, j)) { const c = cost[i] + leg(C, i, j, mass, mode).wh + 0.05; if (c < cost[j] - 1e-9) { cost[j] = c; prev[j] = i; } } const p = [b]; while (p[0] !== a) p.unshift(prev[p[0]]); return p; };
  const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
  let best = null;
  for (let mode = 0; mode < 3; mode++) {
    const memo = new Map(), P = (a, b) => { const k = a + "," + b; if (!memo.has(k)) memo.set(k, path(a, b, L.mass / 2, mode)); return memo.get(k); };
    const variants = perms(C.stops).flatMap((order) => [order, ...C.chargers.flatMap((c) => order.map((_, i) => [...order.slice(0, i), c, ...order.slice(i)]))]);
    for (const order of variants) { let route = [C.depot]; for (const s of order) route = route.concat(P(route[route.length - 1], s).slice(1)); const r = plan(L, C, route, mode); if (r.complete) { const st = stars(L, r); if (!best || st > best.stars || (st === best.stars && r.wh > best.r.wh)) best = { stars: st, r, route, mode }; } }
  }
  return best;
}
