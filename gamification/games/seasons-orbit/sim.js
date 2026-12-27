/* Seasons Orbit rules (pure). Declination = tilt x sin(2pi (day - 80) / 365). Day length from latitude and declination; noon sun elevation = 90 - |lat - declination|.
   A crop grows on days that suit it (day length and noon elevation in range), withers one step on bad days, and is ready after `need` good days. Moon phase cycles every 29.53 days. */
export const rad = Math.PI / 180;
export const decl = (tilt, day) => tilt * Math.sin(2 * Math.PI * (day - 80) / 365);
export function dayLen(lat, dec) { const x = -Math.tan(lat * rad) * Math.tan(dec * rad); if (x >= 1) return 0; if (x <= -1) return 24; return (24 / Math.PI) * Math.acos(x); }
export const noonElev = (lat, dec) => 90 - Math.abs(lat - dec);
export const moon = (day, m0 = 0) => (((day + m0) / 29.53) % 1 + 1) % 1; // 0 new, 0.5 full
export const CROPS = {
  palm: { dmin: 11, dmax: 24, emin: 62, emax: 91, need: 14 }, wheat: { dmin: 13.5, dmax: 24, emin: 55, emax: 91, need: 22 }, kale: { dmin: 0, dmax: 10.5, emin: 10, emax: 91, need: 20 },
  berry: { dmin: 20, dmax: 24, emin: 3, emax: 91, need: 12 }, grain: { dmin: 11.5, dmax: 12.6, emin: 40, emax: 91, need: 25 }, moonflower: { dmin: 9, dmax: 24, emin: 20, emax: 91, need: 15, moon: true }
};
export const LEVELS = [
  { id: "spin", tilt: 0, day0: 1, deadline: 40, lat0: 55, m0: 0, crops: ["palm"] },
  { id: "seasons", tilt: 23.5, day0: 1, deadline: 70, lat0: 45, m0: 0, crops: ["wheat"] },
  { id: "hemispheres", tilt: 23.5, day0: 1, deadline: 90, lat0: 45, m0: 0, crops: ["wheat", "kale"] },
  { id: "midnight", tilt: 23.5, day0: 1, deadline: 230, lat0: 40, m0: 0, crops: ["berry"] },
  { id: "alien", tilt: 55, day0: 1, deadline: 260, lat0: 45, m0: 0, crops: ["grain"] },
  { id: "moon", tilt: 23.5, day0: 1, deadline: 80, lat0: 30, m0: 8, crops: ["moonflower", "palm"] }
];
export function good(L, c, lat, day) { const C = CROPS[c], d = decl(L.tilt, day), dl = dayLen(lat, d), e = noonElev(lat, d); return dl >= C.dmin && dl <= C.dmax && e >= C.emin && e <= C.emax; }
export function create(L) { return { L, day: L.day0, plots: L.crops.map((c) => ({ crop: c, lat: L.lat0, planted: null, grow: 0, done: false })), over: null }; }
export function plant(S, i, lat) { const p = S.plots[i]; if (p.done || p.planted !== null) return false; p.lat = lat; p.planted = S.day; p.grow = 0; p.m = moon(S.day, S.L.m0); return true; }
export function advance(S, n) { for (let k = 0; k < n && !S.over; k++) { S.plots.forEach((p) => { if (p.planted !== null && !p.done) { if (good(S.L, p.crop, p.lat, S.day)) p.grow++; else p.grow = Math.max(0, p.grow - 1); } }); S.day++; if (S.day > S.L.day0 + S.L.deadline) S.over = S.plots.every((p) => p.done) ? "win" : "lose"; } return S.over; }
export const ready = (S, p) => p.planted !== null && !p.done && p.grow >= CROPS[p.crop].need;
export function harvest(S, i) { const p = S.plots[i]; if (!ready(S, p)) return false; const C = CROPS[p.crop]; if (C.moon) { const ph = moon(S.day, S.L.m0); if (Math.abs(ph - 0.5) > 0.07) { p.planted = null; p.grow = 0; return "wilt"; } } p.done = true; if (S.plots.every((q) => q.done)) S.over = "win"; return true; }
