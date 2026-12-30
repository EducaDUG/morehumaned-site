/* Seam Riders rules, no drawing: swinging, water across a selective mesh, the salt graph, cell division, repair order. */
export const BOUNDS = { x: 4.4 };
export const SWING = { amp: 0.9, w: 2.4 };
export const swingAngle = (t) => -SWING.amp * Math.cos(SWING.w * t);
export const swingPhase = (t) => (SWING.w * t) % (Math.PI * 2);
/* let go while moving forward, past the middle: generous on purpose */
export const inWindow = (t) => { const p = swingPhase(t); return p >= 1.75 && p <= 3.7; };

/* Water and salt. Inside this sample the cells match 1.5% salt. Outside starts at 3%. */
export const INSIDE = 1.5, SALTY = 3;
export const outside = (buckets, pool) => (SALTY * pool) / (pool + buckets);
/* +1 net water into the cells, -1 net out, 0 balanced (beads still cross both ways) */
export const netFlow = (cOut, cIn = INSIDE) => (Math.abs(cOut - cIn) < 0.05 ? 0 : cOut > cIn ? -1 : 1);
export const beadsPerSecond = (cOut, cIn = INSIDE) => Math.round(Math.abs(cOut - cIn) * 4);
/* two roads, the same six buckets: one big pool, or three small ones */
export const ROADS = { tall: { pools: [6] }, pads: { pools: [2, 2, 2] } };
export const SUPPLY = 6;
export const used = (fill) => fill.reduce((a, b) => a + b, 0);
export function pour(road, fill, i, d) {
  const next = fill.slice(), need = ROADS[road].pools[i], v = next[i] + d;
  if (v < 0 || v > need || (d > 0 && used(fill) >= SUPPLY)) return fill;
  next[i] = v; return next;
}
export const firm = (road, fill) => ROADS[road].pools.every((need, i) => netFlow(outside(fill[i], need)) === 0);

/* illustrated potato data: salt %, mass change % */
export const DATA = [[0, 10], [1, 5], [2, -5], [3, -10]];
export function massChange(c) {
  if (c <= DATA[0][0]) return DATA[0][1];
  for (let i = 1; i < DATA.length; i++) if (c <= DATA[i][0]) { const [a, ya] = DATA[i - 1], [b, yb] = DATA[i]; return ya + ((yb - ya) * (c - a)) / (b - a); }
  return DATA[DATA.length - 1][1];
}
export const mass = (c, start = 10) => start * (1 + massChange(c) / 100);
/* the salt strip under the rider: x -4 is 0%, x 2 is 3% */
export const saltAt = (x) => Math.max(0, Math.min(3, (x + 4) / 2));
export const laneX = (c) => c * 2 - 4;
export const SCOUTS = { potato: [1.4, 1.5, 1.6], sweet: [1.9, 2.3, 2.8] };
export const spread = (a) => Math.round((Math.max(...a) - Math.min(...a)) * 10) / 10;

/* a cell may split only after the instructions are copied and one set sits on each side */
export const canSplit = (s) => !!(s.copied && s.left >= 1 && s.right >= 1);
export const repairOrder = (how, n = 6) => (how === "both" ? Array.from({ length: n }, (_, i) => (i % 2 ? n - 1 - (i >> 1) : i >> 1)) : Array.from({ length: n }, (_, i) => i));
export const stars = (got, all) => (all && got / all >= 0.8 ? 3 : all && got / all >= 0.45 ? 2 : 1);
