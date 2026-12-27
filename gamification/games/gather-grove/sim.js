/* Gather Grove rules (pure). Forage for the village over several days without emptying the forest.
   Each patch regrows each night by logistic growth: n + r·n·(1 − n/K). A patch picked to zero never comes back.
   Growth is fastest at half full, so the biggest harvest you can take forever leaves about half behind. */
export const KINDS = {
  berry: { en: "Berries", es: "Bayas", r: 0.7, K: 10, icon: "🫐" },
  apple: { en: "Apples", es: "Manzanas", r: 0.45, K: 8, icon: "🍎" },
  nut: { en: "Hazelnuts", es: "Avellanas", r: 0.35, K: 12, icon: "🌰" },
  mushroom: { en: "Chanterelles", es: "Rebozuelos", r: 0.8, K: 8, icon: "🍄" },
};
export const LEVELS = [
  { days: 1, patches: ["berry", "berry", "berry"], want: { berry: 8 }, basket: 12, day: 70 },
  { days: 3, patches: ["berry", "berry"], want: { berry: 3 }, basket: 10, day: 55, counts: true },
  { days: 4, patches: ["berry", "berry", "apple", "apple"], want: { berry: 3, apple: 1 }, basket: 12, day: 55, counts: true },
  { days: 4, patches: ["apple", "apple", "nut", "nut", "berry"], want: { apple: 1, nut: 2, berry: 1 }, basket: 10, day: 60, counts: true },
  { days: 5, patches: ["mushroom", "mushroom", "berry", "nut", "apple"], want: { mushroom: 2, berry: 1, nut: 1 }, basket: 12, day: 60, decoys: 3, counts: true },
  { days: 6, patches: ["mushroom", "mushroom", "nut", "nut", "apple", "berry"], want: { mushroom: 3, nut: 2, apple: 1 }, basket: 14, day: 65, decoys: 4 },
  { days: 6, patches: ["berry", "berry", "apple", "apple", "nut", "nut", "mushroom", "mushroom"], want: { berry: 3, apple: 1, nut: 2, mushroom: 3 }, basket: 14, day: 70, decoys: 5 },
  { days: 8, patches: ["berry", "apple", "nut", "mushroom", "berry", "mushroom"], want: { berry: 3, nut: 1, mushroom: 3 }, basket: 16, day: 70, decoys: 5 },
];
export function newForest(L) {
  const patches = L.patches.map((kind, i) => { const a = (i / L.patches.length) * Math.PI * 2 + 0.6, d = 13 + (i % 3) * 3.5; return { kind, x: Math.cos(a) * d, z: Math.sin(a) * d, n: KINDS[kind].K * 0.8, gone: false }; });
  const decoys = []; for (let i = 0; i < (L.decoys || 0); i++) { const a = i * 2.4 + 1.9, d = 7 + ((i * 5) % 13); decoys.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, taken: false }); }
  return { patches, decoys, basket: {}, stored: {}, day: 1, time: L.day, fed: 0, hungry: 0, sick: 0, done: false };
}
export const load = (s) => Object.values(s.basket).reduce((a, b) => a + b, 0);
export function pick(L, s, i) {
  const p = s.patches[i]; if (!p || p.n < 1 || load(s) >= L.basket) return false;
  p.n -= 1; if (p.n < 1) { p.n = 0; p.gone = true; } s.basket[p.kind] = (s.basket[p.kind] || 0) + 1; return true;
}
export function pickDecoy(L, s, i) { const d = s.decoys[i]; if (!d || d.taken || load(s) >= L.basket) return false; d.taken = true; s.sick++; return true; }
export function deposit(s) { let n = 0; for (const k in s.basket) { s.stored[k] = (s.stored[k] || 0) + s.basket[k]; n += s.basket[k]; } s.basket = {}; return n; }
export const short = (L, s) => Object.entries(L.want).filter(([k, v]) => (s.stored[k] || 0) < v).map(([k, v]) => [k, v - (s.stored[k] || 0)]);
export const grow = (kind, n) => { const { r, K } = KINDS[kind]; return Math.min(K, n + r * n * (1 - n / K)); };
export function endDay(L, s) {
  if (s.done) return null; const miss = short(L, s); if (miss.length) s.hungry++; else s.fed++;
  for (const k in L.want) s.stored[k] = Math.max(0, (s.stored[k] || 0) - L.want[k]); // the village eats
  const before = s.patches.map((p) => p.n); s.patches.forEach((p) => (p.n = p.gone ? 0 : grow(p.kind, p.n)));
  const report = { miss, grew: s.patches.map((p, i) => p.n - before[i]) };
  if (s.day >= L.days) s.done = true; else { s.day++; s.time = L.day; }
  return report;
}
export const alive = (s) => s.patches.filter((p) => !p.gone).length;
export function stars(L, s) { if (s.fed < Math.ceil(L.days * 0.6)) return 0; const lost = s.patches.length - alive(s); return s.hungry === 0 && !lost && !s.sick ? 3 : s.hungry <= 1 && lost <= 1 ? 2 : 1; }
/* test forager: take from the fullest patch of each needed kind, never below `floor` of capacity */
export function autoForage(L, floor = 0.4) {
  const s = newForest(L);
  while (!s.done) {
    for (const [k, v] of Object.entries(L.want)) { let need = v - (s.stored[k] || 0); while (need > 0) { const c = s.patches.map((p, i) => [p, i]).filter(([p]) => p.kind === k && p.n >= 1 && p.n - 1 >= KINDS[k].K * floor).sort((a, b) => b[0].n - a[0].n)[0]; if (!c) break; if (!pick(L, s, c[1])) deposit(s); else need--; } deposit(s); }
    endDay(L, s);
  }
  return s;
}
