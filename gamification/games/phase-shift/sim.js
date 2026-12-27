/* Phase Shift rules (pure). Each particle has its own temperature that follows the chamber temperature with a lag. Phase from its own temperature:
   solid below melting point Tm, liquid up to the boiling point, gas above. Boiling point rises with pressure: Tb_eff = Tb x (1 + 0.3 x (P - 1)). */
export const SUBS = { A: { name: "A", Tm: 10, Tb: 40, lag: 1.6, col: 0xff6a4a }, B: { name: "B", Tm: 30, Tb: 90, lag: 1.0, col: 0x4aa0ff }, C: { name: "C", Tm: 60, Tb: 130, lag: 0.6, col: 0x6aff8a }, W: { name: "Water", Tm: 0, Tb: 100, lag: 1.2, col: 0x6ad8ff }, L: { name: "L", Tm: -20, Tb: 55, lag: 1.2, col: 0xffd24a } };
export const tbEff = (s, P) => SUBS[s].Tb * (1 + 0.3 * (P - 1));
export const phase = (s, T, P) => (T < SUBS[s].Tm ? "solid" : T < tbEff(s, P) ? "liquid" : "gas");
export const LEVELS = [
  { id: "melt", subs: { W: 24 }, T0: -20, P: 1, pressure: false, goal: { W: "liquid" }, hold: 5, rate: 14, tmax: [-40, 160] },
  { id: "boil", subs: { W: 24 }, T0: 20, P: 1, pressure: false, goal: { W: "gas" }, hold: 5, rate: 14, tmax: [-40, 160] },
  { id: "sort", subs: { A: 12, B: 12 }, T0: 0, P: 1, pressure: false, goal: { A: "gas", B: "liquid" }, hold: 5, rate: 14, tmax: [-40, 160] },
  { id: "pressure", subs: { A: 12, C: 12 }, T0: 20, P: 1, pressure: true, goal: { A: "liquid", C: "liquid" }, hold: 5, rate: 14, tmax: [-40, 160], note: "pressure" },
  { id: "three", subs: { A: 8, B: 8, C: 8 }, T0: 0, P: 1, pressure: false, goal: { A: "gas", B: "liquid", C: "solid" }, hold: 5, rate: 14, tmax: [-40, 160] },
  { id: "lab", subs: { A: 8, B: 8, C: 8 }, T0: 0, P: 1, pressure: true, goal: { A: "liquid", B: "liquid", C: "liquid" }, hold: 8, rate: 9, tmax: [-40, 180] }
];
export function create(L) { const ps = []; for (const [s, n] of Object.entries(L.subs)) for (let i = 0; i < n; i++) ps.push({ s, T: L.T0, id: ps.length }); return { L, ps, Tc: L.T0, Tt: L.T0, P: L.P, t: 0, ok: 0, over: null }; }
export function frac(S) { const r = {}; for (const [s] of Object.entries(S.L.goal)) { const mine = S.ps.filter((p) => p.s === s); r[s] = mine.filter((p) => phase(s, p.T, S.P) === S.L.goal[s]).length / mine.length; } return r; }
export function step(S, dt) { if (S.over) return; const d = S.Tt - S.Tc, m = S.L.rate * dt; S.Tc += Math.abs(d) < m ? d : Math.sign(d) * m; S.ps.forEach((p) => (p.T += (S.Tc - p.T) * Math.min(1, dt / SUBS[p.s].lag))); S.t += dt; const f = frac(S); if (Object.values(f).every((v) => v >= 0.9)) S.ok += dt; else S.ok = 0; if (S.ok >= S.L.hold) S.over = "win"; }
