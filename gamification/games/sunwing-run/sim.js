/* Sunwing Run rules, no drawing: the sail (hold to dive, release to rise), making sugar, seed mass, routes. */
export const BOUNDS = { x: 5, lo: 0, hi: 8 };
/* holding folds the sail: you sink and gather speed. Letting go opens it: speed turns back into height. */
export function glide(s, fold, dt) {
  const aim = fold ? -7 : 2.6 + Math.max(0, s.speed - 9) * 0.45;
  s.vy += (aim - s.vy) * Math.min(1, dt * (fold ? 3.2 : 2.4));
  s.speed += ((fold ? 17 : 9) - s.speed) * Math.min(1, dt * (fold ? 1.6 : 0.55));
  s.y += s.vy * dt;
  if (s.y < BOUNDS.lo) { s.y = BOUNDS.lo; s.vy = Math.max(0, s.vy); }
  if (s.y > BOUNDS.hi) { s.y = BOUNDS.hi; s.vy = Math.min(0, s.vy); }
  return s;
}
/* sugar needs all three: carbon dioxide, water and light. Oxygen is let go. */
export const stock = () => ({ co2: 0, water: 0, sugar: 0, oxygen: 0 });
export function shine(s, light) {
  if (!light || s.co2 < 1 || s.water < 1) return false;
  s.co2--; s.water--; s.sugar++; s.oxygen++; return true;
}
export const CAP = 3;
export const gather = (s, what) => { if (s[what] >= CAP) return false; s[what]++; return true; };
/* illustrated germination numbers, grams: water swells the seed, while stored food is being used up */
export const seed = (k) => ({ fresh: +(0.5 + 0.7 * k).toFixed(2), dry: +(0.45 - 0.03 * k).toFixed(2) });
/* two ways to feed a neighbourhood: many drops and short light, or strong light and few drops */
export const ROUTES = { shelter: { drops: 14, window: 2, gap: 2 }, ridge: { drops: 5, window: 9, gap: 0.4 } };
export const lit = (route, t) => t % (ROUTES[route].window + ROUTES[route].gap) < ROUTES[route].window;
export const stars = (got, all) => (all && got / all >= 0.75 ? 3 : all && got / all >= 0.4 ? 2 : 1);
