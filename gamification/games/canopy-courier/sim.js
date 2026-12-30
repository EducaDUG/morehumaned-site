/* Canopy Courier: the pure rules and the simulated classroom data. No drawing here, so test.mjs can check every number. */
export const DAYS = [1, 3, 5, 7, 9, 11];
export const LIGHT = [1, 3, 5, 7, 9, 11]; // cm, seedling with daylight
export const DARK = [1, 5, 9, 14, 18, 19]; // cm, seedling in darkness
export const gain = (a) => a[a.length - 1] - a[0];

export const LEAVES6 = [2, 3, 3, 3, 3, 4]; // open leaves after 7 days, 6 hours of light a day
export const LEAVES12 = [3, 4, 4, 4, 4, 5]; // 12 hours of light a day
export const HEIGHT6 = [13.2, 14.1, 14.8, 15.0, 15.9, 16.4];
export const HEIGHT12 = [11.6, 12.3, 13.4, 13.9, 14.3, 15.1];
export const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
export const spread = (a) => Math.max(...a) - Math.min(...a);

const shuffled = (a, rnd) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/* twelve sealed capsules are put into two groups of six by chance */
export function deal(rnd = Math.random) {
  const order = shuffled([...Array(12).keys()], rnd);
  const l6 = shuffled(LEAVES6, rnd), l12 = shuffled(LEAVES12, rnd), h6 = shuffled(HEIGHT6, rnd), h12 = shuffled(HEIGHT12, rnd);
  const plants = [...Array(12).keys()].map((id) => ({ id, reads: [] }));
  order.forEach((id, i) => { const six = i < 6, k = i % 6; Object.assign(plants[id], { hours: six ? 6 : 12, slot: k, leaves: six ? l6[k] : l12[k], cm: six ? h6[k] : h12[k] }); });
  return plants;
}
/* the ruler wobbles a little: reading again steadies the number but never adds a plant */
export const measure = (p, rnd = Math.random) => { const r = Math.round((p.cm + (rnd() - 0.5) * 0.4) * 10) / 10; p.reads.push(r); return r; };
export const sample = (plants) => ({ plants: plants.filter((p) => p.reads.length).length, readings: plants.reduce((s, p) => s + p.reads.length, 0) });

/* the singing garden: two perches, six conditions. Only light changes height in this simulated garden. */
export const FACTORS = ["light", "sound", "water", "seed", "warm", "age"];
export const garden = () => ({ light: [1, 0], sound: [1, 0], water: [2, 1], seed: [1, 1], warm: [1, 1], age: [1, 1] });
export const differs = (g) => FACTORS.filter((k) => g[k][0] !== g[k][1]);
export const fairTest = (g) => { const d = differs(g); return d.length === 1 && (d[0] === "light" || d[0] === "sound") ? d[0] : null; };
export function grow(g, rnd = Math.random) {
  return [0, 1].map((i) => {
    let h = g.light[i] ? 7 : 12; // shaded seedlings stretch
    if (g.water[i] < 2) h -= 2;
    if (!g.seed[i]) h -= 1;
    if (!g.warm[i]) h -= 2;
    if (!g.age[i]) h -= 2;
    return Math.round((h + (rnd() - 0.5) * 1.2) * 10) / 10;
  });
}
