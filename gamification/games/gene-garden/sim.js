/* Gene Garden rules (pure). Plants carry two alleles per gene (R: colour, T: height). Colour is either complete dominance (R red over r white) or incomplete (RR red, Rr pink, rr white).
   A cross gives 2 seedlings, each inheriting one random allele from each parent. Fill the customers' orders before you run out of crosses. */
export const sort = (s) => (s[0] === s[0].toUpperCase() ? s : s[1] + s[0]);
export function pheno(g, mode) { const c = g.R; const col = mode === "inc" ? (c === "RR" ? "red" : c === "Rr" ? "pink" : "white") : c.includes("R") ? "red" : "white"; return { col, h: g.T ? (g.T.includes("T") ? "tall" : "short") : null }; }
export const label = (p) => p.col + (p.h ? " " + p.h : "");
export function cross(a, b, rng) { const g = {}; for (const k of Object.keys(a.g)) g[k] = sort(a.g[k][Math.floor(rng() * 2)] + b.g[k][Math.floor(rng() * 2)]); return { g, known: false }; }
const P = (R, T, known = true) => ({ g: T ? { R, T } : { R }, known });
export const LEVELS = [
  { id: "dominant", mode: "dom", crosses: 9, seq: 2, start: [P("Rr"), P("Rr")], orders: [{ col: "white", n: 2 }] },
  { id: "pure", mode: "dom", crosses: 5, seq: 2, start: [P("RR"), P("rr"), P("Rr")], orders: [{ col: "red", n: 4 }, { col: "white", n: 1 }] },
  { id: "pink", mode: "inc", crosses: 7, seq: 2, start: [P("RR"), P("rr")], orders: [{ col: "pink", n: 4 }, { col: "red", n: 1 }, { col: "white", n: 1 }] },
  { id: "two", mode: "dom", crosses: 10, seq: 2, start: [P("RR", "tt"), P("rr", "TT")], orders: [{ col: "red", h: "tall", n: 2 }, { col: "white", h: "short", n: 1 }] },
  { id: "testcross", mode: "dom", crosses: 8, seq: 0, start: [P("Rr", null, false), P("RR", null, false), P("Rr", null, false), P("rr")], orders: [{ col: "white", n: 2 }, { col: "red", n: 3 }] },
  { id: "market", mode: "inc", crosses: 11, seq: 1, start: [P("RR", "Tt"), P("rr", "Tt"), P("Rr", "tt")], orders: [{ col: "pink", h: "tall", n: 2 }, { col: "white", h: "short", n: 2 }, { col: "red", h: "short", n: 1 }] }
];
export function create(L, rng) { return { L, plants: L.start.map((p) => ({ g: { ...p.g }, known: p.known })), left: L.crosses, seq: L.seq, orders: L.orders.map((o) => ({ ...o, got: 0 })), rng, over: null, log: [] }; }
export const ph = (S, p) => pheno(p.g, S.L.mode);
export const matches = (S, p, o) => { const f = ph(S, p); return f.col === o.col && (!o.h || f.h === o.h); };
export function doCross(S, i, j) { if (S.left <= 0 || i === j) return null; const a = S.plants[i], b = S.plants[j]; S.left--; const kids = [cross(a, b, S.rng), cross(a, b, S.rng)]; S.plants.push(...kids); check(S); return kids; }
export function deliver(S, i) { const p = S.plants[i], o = S.orders.find((q) => q.got < q.n && matches(S, p, q)); if (!o) return false; o.got++; S.plants.splice(i, 1); check(S); return true; }
export function sequence(S, i) { if (S.seq <= 0 || S.plants[i].known) return false; S.seq--; S.plants[i].known = true; return true; }
export function check(S) { if (S.orders.every((o) => o.got >= o.n)) S.over = "win"; else if (S.left <= 0 && !canFinish(S)) S.over = "lose"; }
function canFinish(S) { const pool = S.plants.slice(); return S.orders.every((o) => { let need = o.n - o.got; for (let k = pool.length - 1; k >= 0 && need > 0; k--) if (matches(S, pool[k], o)) { pool.splice(k, 1); need--; } return need <= 0; }); }
