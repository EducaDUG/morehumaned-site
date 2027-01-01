/* Dune Tram rules, no drawing. All numbers are illustrative game data. */
export const LANE = 2.4;
export const lane = (x) => Math.max(-1, Math.min(1, Math.round(x / LANE))) || 0;
/* leaf pores: wider lets more carbon dioxide in and more water out. Roots refill the tank slowly. */
export const leaf = () => ({ water: 6, co2: 0, panels: 0, grow: 0 });
export function pores(s, open, light, dt) {
  const o = s.water <= 0.05 ? 0 : open; /* a thirsty leaf closes its pores */
  s.water = Math.max(0, Math.min(8, s.water + (0.35 - 1.5 * o * o) * dt));
  s.co2 = Math.min(3, s.co2 + o * 0.9 * dt);
  if (light && s.co2 > 0 && s.water > 0.5) { const use = Math.min(s.co2, 0.55 * dt); s.co2 -= use; s.grow += use; while (s.grow >= 0.7) { s.grow -= 0.7; s.panels++; } }
  return o;
}
/* midday: shade cools and saves water, but takes light away */
export const ROUTES = { ridge: { sun: 1, hot: 41 }, valley: { sun: 0.65, hot: 29 } };
export function midday(route, shade) {
  const r = ROUTES[route], light = r.sun * (1 - 0.8 * shade), temp = r.hot - 13 * shade;
  const lightUse = Math.min(1, light / 0.55), heat = temp <= 31 ? 1 : Math.max(0.15, 1 - (temp - 31) / 11);
  return { light: Math.round(light * 100), temp: Math.round(temp), water: +(0.4 + Math.max(0, temp - 22) * 0.06).toFixed(1), growth: +(lightUse * heat).toFixed(2) };
}
/* a separate controlled trial: only the lamp changes */
export const HARVEST = [100, 180, 220, 220], LAMP_KWH = [1, 2, 3, 4];
/* night: every living cell keeps respiring, and no light means no new sugar */
export const night = () => ({ sugar: 5, delivered: 0 });
export function respire(s, dt) { s.sugar = Math.max(0, s.sugar - 0.06 * dt); return s; }
export function deliver(s) { if (s.sugar < 1) return false; s.sugar -= 1; s.delivered++; return true; }
export const PLANS = { A: { water: 5, kwh: 4, grams: 300 }, B: { water: 8, kwh: 6, grams: 400 }, C: { water: 9, kwh: 7, grams: 450 } };
export const perLitre = (p) => Math.round(PLANS[p].grams / PLANS[p].water);
export const fits = (p, have) => PLANS[p].water <= have.water && PLANS[p].kwh <= have.kwh;
export const spare = (p, have) => ({ water: have.water - PLANS[p].water, kwh: have.kwh - PLANS[p].kwh });
