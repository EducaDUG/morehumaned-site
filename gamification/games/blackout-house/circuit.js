/* Circuit solver for Blackout House (modified nodal analysis). Terminals joined by unbroken wires share a node. A broken wire or a
   blown bulb is an open gap, so a multimeter across the gap reads the full supply voltage, exactly like the real thing. */
export const VS = 12, RB = 10, RI = 0.2, PN = Math.pow(VS * RB / (RB + RI), 2) / RB;
export function solve(b) {
  const ids = Object.keys(b.terminals), idx = new Map(ids.map((k, i) => [k, i])), p = ids.map((_, i) => i), f = (x) => (p[x] === x ? x : (p[x] = f(p[x])));
  b.wires.forEach((w) => { if (!w.broken) p[f(idx.get(w.a))] = f(idx.get(w.b)); });
  const roots = [...new Set(ids.map((k) => f(idx.get(k))))], ni = new Map(roots.map((r, i) => [r, i])), nn = roots.length, nd = (k) => ni.get(f(idx.get(k)));
  const sup = b.elements.find((e) => e.type === "supply"), N = nn + 1, A = Array.from({ length: N }, () => new Array(N + 1).fill(0));
  const st = (i, j, v) => { A[i][j] += v; }; for (let k = 0; k < nn; k++) st(k, k, 1e-9);
  const res = []; b.elements.forEach((e) => { if (e.type === "bulb" && !e.blown) res.push({ e, r: RB }); else if (e.type === "switch" && e.closed) res.push({ e, r: 0.02 }); });
  res.forEach(({ e, r }) => { const a = nd(e.a), c = nd(e.b), g = 1 / r; st(a, a, g); st(c, c, g); st(a, c, -g); st(c, a, -g); });
  const pn = nd(sup.a), nm = nd(sup.b), r0 = nn; st(pn, r0, 1); st(nm, r0, -1); st(r0, pn, 1); st(r0, nm, -1); A[r0][r0] -= RI; A[r0][N] = VS; st(nm, nm, 1e9);
  for (let c = 0; c < N; c++) { let m = c; for (let r = c + 1; r < N; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r; [A[c], A[m]] = [A[m], A[c]]; const d = A[c][c] || 1e-12; for (let k = c; k <= N; k++) A[c][k] /= d; for (let r = 0; r < N; r++) if (r !== c) { const x = A[r][c]; if (x) for (let k = c; k <= N; k++) A[r][k] -= x * A[c][k]; } }
  const V = {}; ids.forEach((k) => (V[k] = A[nd(k)][N])); const bright = {};
  b.elements.forEach((e) => { if (e.type === "bulb") { const dv = V[e.a] - V[e.b]; bright[e.id] = e.blown ? 0 : (dv * dv / RB) / PN; } });
  return { V, bright };
}
