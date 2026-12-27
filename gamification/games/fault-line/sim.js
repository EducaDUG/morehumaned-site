/* Fault Line rules (pure). Map 20 x 12 km units. Quakes send P waves (8 km/s) then slower S waves (4.5 km/s): three sensors measure the S-P gap, which gives their
   distance to the epicentre (distance = gap x 8*4.5/(8-4.5) = gap x 10.3). Three circles meet at the epicentre. You spend a budget before the event (retrofit buildings, sea walls)
   and then locate the epicentre in time: towns within the danger radius of your estimate are evacuated. Soft sediment shakes harder; a deep offshore thrust quake can raise a tsunami. */
export const VP = 8, VS = 4.5, KD = (VP * VS) / (VP - VS);
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const gapFor = (d) => d / VS - d / VP; // S minus P arrival
export const dangerR = (M) => Math.min(6.5, Math.pow(10, (1.2 * M - 4.5) / 4) - 1);
export const intensity = (M, d, soil, ret) => { let I = 1.2 * M - 4.0 * Math.log10(d + 1) - 1.5; if (soil === "sed") I += 1.0; return I - ret * 1.4; };
export const damage = (I) => Math.max(0, Math.min(1, (I - 3.2) * 0.25)); // fraction of buildings lost
export const TSU_SPEED = 0.8, TSU_H = (M) => Math.max(0, (M - 6.8) * 4);
const T = (id, x, y, soil, pop, coast) => ({ id, x, y, soil, pop, coast: !!coast });
export const SENS = [{ x: 3, y: 2 }, { x: 15, y: 2.5 }, { x: 9, y: 11 }];
export const LEVELS = [
  { id: "waves", budget: 0, win: { surv: 0.985, build: 0 }, towns: [T("Ash", 6, 4, "sed", 800), T("Bay", 12, 8, "sed", 1200), T("Cove", 8, 10, "rock", 600)], events: [{ x: 9, y: 5, M: 7.6, tsu: false }] },
  { id: "soil", budget: 2, win: { surv: 0.98, build: 0.48 }, towns: [T("Ash", 4, 4, "rock", 800), T("Bay", 12, 7, "sed", 1200), T("Cove", 8, 9, "sed", 700), T("Dune", 16, 4, "rock", 500)], events: [{ x: 9, y: 6, M: 7.9, tsu: false }] },
  { id: "tsunami", budget: 4, win: { surv: 0.98, build: 0.6 }, towns: [T("Ash", 3, 5, "rock", 700), T("Bay", 12, 4, "rock", 1000, 1), T("Cove", 13, 9, "sed", 900, 1), T("Dune", 7, 10, "rock", 500)], events: [{ x: 18, y: 6, M: 8.0, tsu: true }] },
  { id: "aftershock", budget: 4, win: { surv: 0.97, build: 0.5 }, towns: [T("Ash", 4, 3, "rock", 800), T("Bay", 10, 5, "sed", 1100), T("Cove", 6, 9, "sed", 800), T("Dune", 15, 8, "rock", 600)], events: [{ x: 8, y: 4, M: 7.6, tsu: false }, { x: 9, y: 6, M: 6.9, tsu: false }, { x: 8, y: 5, M: 6.7, tsu: false }] },
  { id: "swarm", budget: 4, win: { surv: 0.97, build: 0.5 }, hint: { x: 14, y: 6, n: 4 }, towns: [T("Ash", 3, 4, "sed", 700), T("Bay", 13, 4, "sed", 1000), T("Cove", 15, 8, "sed", 900), T("Dune", 8, 10, "rock", 600)], events: [{ x: 14.5, y: 6, M: 7.9, tsu: false }] },
  { id: "bigone", budget: 6, win: { surv: 0.93, build: 0.4 }, towns: [T("Ash", 3, 5, "sed", 700), T("Bay", 11, 3, "sed", 1000, 1), T("Cove", 14, 9, "sed", 900, 1), T("Dune", 7, 9, "rock", 700), T("Eden", 16, 3, "rock", 500, 1)], events: [{ x: 17.5, y: 6, M: 8.1, tsu: true }, { x: 15, y: 7, M: 6.8, tsu: false }] }
];
export function create(L) { return { L, towns: L.towns.map((t) => ({ ...t, ret: 0, wall: 0, hp: 1, alive: t.pop, lost: 0 })), budget: L.budget, ev: 0, log: [], over: null }; }
export function buy(S, i, what) { const t = S.towns[i]; if (what === "ret" && t.ret < 1 && S.budget >= 2) { t.ret = 1; S.budget -= 2; return true; } if (what === "wall" && t.coast && !t.wall && S.budget >= 2) { t.wall = 1; S.budget -= 2; return true; } if (what === "ret" && t.ret) { t.ret = 0; S.budget += 2; return true; } if (what === "wall" && t.wall) { t.wall = 0; S.budget += 2; return true; } return false; }
// sensor readings for event e: S-P gaps
export const readings = (e, sens = SENS) => sens.map((s) => ({ ...s, gap: gapFor(dist(s, e)), r: dist(s, e) }));
export function locateError(est, e) { return dist(est, e); }
// resolve an event given the player's estimate: returns report
export function resolve(S, est) { const e = S.L.events[S.ev], R = dangerR(e.M), out = []; S.ev++;
  S.towns.forEach((t) => { const evac = dist(t, est) <= R, d = dist(t, e), I = intensity(e.M, d, t.soil, t.ret), dmg = damage(I); t.hp = Math.max(0, t.hp - dmg * t.hp * 1.0 - dmg * 0.0);
    let dead = 0; const quakeDead = t.pop * Math.max(0, dmg - 0.15) * 0.3 * (evac ? 0.05 : 1); dead += quakeDead; let tsu = 0; if (e.tsu && t.coast) { const h = TSU_H(e.M), covered = t.wall ? 1 : 0, rate = covered ? 0.02 : Math.min(0.9, 0.25 + h * 0.08); tsu = t.pop * rate * (evac ? 0.03 : 1); dead += tsu; if (!t.wall) t.hp = Math.max(0, t.hp - 0.4); }
    t.alive = Math.max(0, t.alive - dead); out.push({ id: t.id, evac, I, dmg, dead: Math.round(dead), tsu: Math.round(tsu) }); });
  if (S.ev >= S.L.events.length) { const pop = S.towns.reduce((a, t) => a + t.pop, 0), alive = S.towns.reduce((a, t) => a + t.alive, 0), build = S.towns.reduce((a, t) => a + t.hp, 0) / S.towns.length; S.score = { surv: alive / pop, build }; S.over = S.score.surv >= S.L.win.surv && S.score.build >= S.L.win.build ? "win" : "lose"; } return out; }
