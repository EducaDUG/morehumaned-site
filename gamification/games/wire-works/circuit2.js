/* Wire Works solver: modified nodal analysis with any number of cells, resistors, bulbs, switches and fuses.
   Terminals joined by wires share a node. A cell is an ideal 12 V source with 0.2 ohm inside. A bulb is 10 ohm; at 12 V it is "1.0" bright.
   An open switch, a blown fuse or a burnt bulb is an open gap. Returns node voltages, element currents and bulb brightness. */
export const VS = 12, RB = 10, RI = 0.2, PN = Math.pow(VS * RB / (RB + RI), 2) / RB, FUSE_A = 2.0, BURN = 2.2;
export function solve2(b) {
  const ids = Object.keys(b.terminals), idx = new Map(ids.map((k, i) => [k, i])), p = ids.map((_, i) => i), f = (x) => (p[x] === x ? x : (p[x] = f(p[x])));
  b.wires.forEach((w) => { if (idx.has(w.a) && idx.has(w.b)) p[f(idx.get(w.a))] = f(idx.get(w.b)); });
  const roots = [...new Set(ids.map((k) => f(idx.get(k))))], ni = new Map(roots.map((r, i) => [r, i])), nn = roots.length, nd = (k) => ni.get(f(idx.get(k)));
  const sups = b.elements.filter((e) => e.type === "supply"), N = nn + sups.length, A = Array.from({ length: N }, () => new Array(N + 1).fill(0));
  for (let k = 0; k < nn; k++) A[k][k] += 1e-9;
  const res = [];
  b.elements.forEach((e) => { if (e.type === "bulb" && !e.blown) res.push({ e, r: RB }); else if (e.type === "resistor") res.push({ e, r: e.r }); else if (e.type === "switch" && e.closed) res.push({ e, r: 0.02 }); else if (e.type === "fuse" && !e.blown) res.push({ e, r: 0.02 }); });
  res.forEach(({ e, r }) => { const a = nd(e.a), c = nd(e.b), g = 1 / r; A[a][a] += g; A[c][c] += g; A[a][c] -= g; A[c][a] -= g; });
  sups.forEach((s, k) => { const a = nd(s.a), c = nd(s.b), row = nn + k; A[a][row] -= 1; A[c][row] += 1; A[row][a] += 1; A[row][c] -= 1; A[row][row] += RI; A[row][N] = VS; });
  if (sups.length) { const g = nd(sups[0].b); A[g].fill(0); A[g][g] = 1; A[g][N] = 0; }
  for (let c = 0; c < N; c++) { let m = c; for (let r = c + 1; r < N; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r; [A[c], A[m]] = [A[m], A[c]]; const d = A[c][c] || 1e-12; for (let k = c; k <= N; k++) A[c][k] /= d; for (let r = 0; r < N; r++) if (r !== c) { const x = A[r][c]; if (x) for (let k = c; k <= N; k++) A[r][k] -= x * A[c][k]; } }
  const V = {}; ids.forEach((k) => (V[k] = sups.length ? A[nd(k)][N] : 0));
  const I = {}, bright = {};
  res.forEach(({ e, r }) => { I[e.id] = (V[e.a] - V[e.b]) / r; });
  b.elements.forEach((e) => { if (e.type === "bulb") { const dv = V[e.a] - V[e.b]; bright[e.id] = e.blown ? 0 : (dv * dv / RB) / PN; } });
  const sup = sups.map((s, k) => ({ id: s.id, I: A[nn + k][N], vt: V[s.a] - V[s.b] }));
  return { V, I, bright, sup };
}
