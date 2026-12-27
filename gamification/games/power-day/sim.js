/* Power Day: hour-by-hour energy balance for one city day (no DOM). Solar follows the sun and clouds, wind follows a gusty series,
   hydro is steady, batteries shift surplus to deficit, gas fills the gap but emits CO2. Unserved demand is a blackout. */
export const COST = { solar: 3, wind: 3, hydro: 5, gas: 3, bat: 3 };
export const DEMAND = [0.5, 0.45, 0.42, 0.4, 0.42, 0.5, 0.65, 0.8, 0.85, 0.8, 0.75, 0.72, 0.72, 0.7, 0.72, 0.75, 0.82, 0.95, 1.0, 0.95, 0.85, 0.75, 0.62, 0.54];
export const LV = [
  { scale: 20, budget: 9, av: { solar: 4, wind: 0, hydro: 0, gas: 3, bat: 0 }, sun: 1, wind: 0, wv: 0, co2: 200 },
  { scale: 24, budget: 23, av: { solar: 4, wind: 4, hydro: 0, gas: 3, bat: 0 }, sun: 1, wind: 0.5, wv: 0.25, co2: 33 },
  { scale: 30, budget: 21, av: { solar: 6, wind: 4, hydro: 0, gas: 3, bat: 3 }, sun: 1, wind: 0.5, wv: 0.3, co2: 39 },
  { scale: 30, budget: 18, av: { solar: 6, wind: 5, hydro: 0, gas: 3, bat: 3 }, sun: 0.45, wind: 0.6, wv: 0.3, co2: 39 },
  { scale: 34, budget: 23, av: { solar: 7, wind: 5, hydro: 1, gas: 3, bat: 4 }, sun: 0.9, wind: 0.5, wv: 0.35, co2: 45 },
  { scale: 34, budget: 24, av: { solar: 7, wind: 6, hydro: 2, gas: 0, bat: 4 }, sun: 0.9, wind: 0.55, wv: 0.3, co2: 0 },
  { scale: 36, budget: 40, av: { solar: 7, wind: 6, hydro: 2, gas: 3, bat: 4 }, sun: 1, wind: 0.12, wv: 0.1, co2: 38 },
  { scale: 60, budget: 37, av: { solar: 10, wind: 10, hydro: 3, gas: 4, bat: 6 }, sun: 0.9, wind: 0.5, wv: 0.35, co2: 147 },
  { scale: 54, budget: 49, av: { solar: 10, wind: 9, hydro: 3, gas: 4, bat: 6 }, sun: 0.95, wind: 0.4, wv: 0.3, co2: 135, heat: 1.3 },
  { scale: 58, budget: 29, av: { solar: 10, wind: 10, hydro: 3, gas: 3, bat: 7 }, sun: 0.4, wind: 0.7, wv: 0.5, co2: 171 }];
export const windAt = (L, h) => Math.max(0, Math.min(1, L.wind + L.wv * (Math.sin(h * 0.9 + 1) * 0.6 + Math.sin(h * 0.37 + 2) * 0.4)));
export const sunAt = (L, h) => Math.max(0, Math.sin(Math.PI * (h + 0.5 - 6) / 12)) * L.sun;
export const demandAt = (L, h, cut = 0) => DEMAND[h] * L.scale * (L.heat || 1) * (1 - cut);
export const cost = (n) => Object.keys(COST).reduce((s, k) => s + (n[k] || 0) * COST[k], 0);
export function runDay(L, n, hooks = {}) { let bat = 0; const cap = 20 * (n.bat || 0), pw = 8 * (n.bat || 0), out = { hours: [], co2: 0, black: 0, wasted: 0 };
  for (let h = 0; h < 24; h++) { const cut = hooks.cut ? hooks.cut(h) : 0, D = demandAt(L, h, cut), S = (n.solar || 0) * 14 * sunAt(L, h), Wd = (n.wind || 0) * 8 * windAt(L, h) * 1.0, Hy = (n.hydro || 0) * 6, R = S + Wd + Hy;
    let ch = 0, dis = 0, gas = 0, un = 0, waste = 0;
    if (R >= D) { const sur = R - D; ch = Math.min(sur, pw, cap - bat); bat += ch; waste = sur - ch; } else { let def = D - R; dis = Math.min(def, pw, bat); bat -= dis; def -= dis; gas = Math.min(def, 12 * (n.gas || 0)); def -= gas; un = def; }
    out.co2 += gas * 0.5; out.wasted += waste; const bo = un > D * 0.03; if (bo) out.black++; out.hours.push({ h, D, S, W: Wd, Hy, ch, dis, gas, un, bat, bo }); }
  out.co2 = Math.round(out.co2); return out; }
export function stars(L, o) { if (o.black > 1 || o.co2 > L.co2) return 0; if (o.black === 1) return 1; return o.co2 <= L.co2 * 0.6 ? 3 : 2; }
