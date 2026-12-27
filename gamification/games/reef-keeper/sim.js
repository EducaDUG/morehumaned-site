/* Reef Keeper rules (pure). Four populations (0..100): algae A, coral C, grazers H (eat algae), predators P (eat grazers). Temperature T stresses coral above 27.
   Fishing F removes grazers and predators. Player adds or removes animals (costs stock), sets a fishing quota, and shades the reef. */
export const SP = ["A", "C", "H", "P"];
export const K = { rA: 0.5, rC: 0.16, gH: 0.25, eH: 1.0, mH: 0.12, gP: 0.35, eP: 0.9, mP: 0.14, bleach: 0.03 };
export const LEVELS = [
  { id: "grazers", init: { A: 80, C: 12, H: 0, P: 0 }, T: 26, fish: 0, tools: ["H"], goal: { C: [35, 100], A: [0, 35] }, hold: 40, stock: 8 },
  { id: "balance", init: { A: 6, C: 20, H: 90, P: 0 }, T: 26, fish: 0, tools: ["H", "A"], goal: { C: [30, 100], H: [4, 45], A: [5, 60] }, hold: 40, stock: 8 },
  { id: "predators", init: { A: 25, C: 30, H: 50, P: 2 }, T: 26, fish: 0, tools: ["H", "P"], goal: { C: [35, 100], P: [3, 40], H: [4, 60] }, hold: 40, stock: 8 },
  { id: "fishing", init: { A: 30, C: 40, H: 25, P: 15 }, T: 26, fish: 0.05, tools: ["H", "P", "quota"], goal: { C: [35, 100], P: [4, 40], H: [4, 60] }, hold: 40, stock: 6 },
  { id: "warming", init: { A: 20, C: 55, H: 30, P: 3 }, T: 29, fish: 0, tools: ["H", "P", "shade"], goal: { C: [30, 100], A: [0, 50], H: [4, 60] }, hold: 40, stock: 6 },
  { id: "reef", init: { A: 50, C: 25, H: 10, P: 12 }, T: 28.6, fish: 0.04, tools: ["H", "P", "quota", "shade"], goal: { C: [35, 100], A: [0, 45], H: [4, 60], P: [3, 40] }, hold: 50, stock: 6 }
];
export function create(L) { return { L, p: { ...L.init }, T: L.T, quota: false, shade: false, stock: L.stock, t: 0, ok: 0, over: null, hist: [], ev: [] }; }
export const inGoal = (S) => Object.entries(S.L.goal).every(([k, [a, b]]) => S.p[k] >= a && S.p[k] <= b);
/* every animal and the algae can be added or removed in every level; adding costs one stock, which refills slowly */
export function add(S, sp, n) { if (!["A", "H", "P"].includes(sp)) return false; if (n > 0) { if (S.stock < 1 || S.p[sp] >= 100) return false; S.stock -= 1; S.p[sp] = Math.min(100, S.p[sp] + 6); return true; } if (S.p[sp] <= 0) return false; S.p[sp] = Math.max(0, S.p[sp] - 6); return true; }
export function step(S, dt) { if (S.over) return; const p = S.p, k = K, T = S.T - (S.shade ? 1.5 : 0), F = S.quota ? 0 : S.L.fish; const crowd = (p.A + 0.6 * p.C) / 100, graze = k.gH * p.H * p.A / (p.A + 20), hunt = k.gP * p.P * p.H / (p.H + 15), stress = Math.max(0, T - 27);
  const dA = k.rA * p.A * (1 - crowd) - graze, dC = k.rC * p.C * (1 - crowd) - stress * 0.09 * p.C + 0.01 * (1 - crowd) * 3, dH = k.eH * graze - k.mH * p.H - hunt - F * 2 * p.H, dP = k.eP * hunt - k.mP * p.P - F * 2.4 * p.P;
  p.A = Math.max(0.5, Math.min(100, p.A + dA * dt)); p.C = Math.max(0, Math.min(100, p.C + dC * dt)); p.H = Math.max(0, Math.min(100, p.H + dH * dt)); p.P = Math.max(0, Math.min(100, p.P + dP * dt)); S.t += dt; S.stock = Math.min(S.L.stock, S.stock + 0.12 * dt);
  if (inGoal(S)) S.ok += dt; else S.ok = Math.max(0, S.ok - dt * 0.5); if (S.ok >= S.L.hold) S.over = "win"; if (S.t > 400) S.over = "lose"; if (p.C <= 0.5) S.over = "lose"; }
