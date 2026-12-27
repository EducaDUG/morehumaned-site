/* Cell Squad rules (pure logic, no rendering, so a bot can prove the lessons matter).
   Germs walk a capillary toward the tissue. Macrophages eat anything, but encapsulated germs are mostly immune until antibodies tag them.
   B-cells make antibodies for ONE antigen at a time only after they have met it (primary response: slow). Once learned, the squad responds at once
   (immune memory). A vaccine teaches an antigen before the invasion. A mutant germ has a new antigen, so old memory does not help. */
export const GERM = {
  A: { hp: 60, speed: 2.2, dmg: 1, caps: false, col: 0xff5a5a, shape: "tri" },
  B: { hp: 90, speed: 1.6, dmg: 2, caps: true, col: 0xffd24a, shape: "cube" },
  C: { hp: 35, speed: 3.2, dmg: 1, caps: true, col: 0x5ae07a, shape: "ball" },
  B2: { hp: 90, speed: 1.6, dmg: 2, caps: true, col: 0xff9a3a, shape: "cube2" }
};
export const TOWER = { mac: { cost: 3, range: 4.2, dps: 6 }, bcell: { cost: 4, range: 4.4, dps: 2.5 } };
export const LEARN = 7, TAG = 3, VACC = 2, REGEN = 0.5, EMAX = 14;
export const PATH = [[3, 0], [3, 12], [13, 12], [13, 24], [3, 24], [3, 36], [13, 36], [13, 48]];
const SEG = []; let TOTAL = 0; for (let i = 0; i < PATH.length - 1; i++) { const a = PATH[i], b = PATH[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); SEG.push([TOTAL, l]); TOTAL += l; }
export const PATH_LEN = TOTAL;
export function pathPos(d) { d = Math.max(0, Math.min(TOTAL, d)); for (let i = 0; i < SEG.length; i++) if (d <= SEG[i][0] + SEG[i][1] || i === SEG.length - 1) { const t = (d - SEG[i][0]) / SEG[i][1], a = PATH[i], b = PATH[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; } }
const dseg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const pdist = (p) => { let m = 99; for (let i = 0; i < PATH.length - 1; i++) m = Math.min(m, dseg(p, PATH[i], PATH[i + 1])); return m; };
// slots: candidate grid points 2.6 to 3.8 from the path, spread out greedily from the entry downward
export const SLOTS = (() => { const c = []; for (let x = -2; x <= 18; x += 1) for (let y = 2; y <= 46; y += 1) { const d = pdist([x, y]); if (d >= 2.6 && d <= 3.8) c.push([x, y]); } const out = []; for (let y = 3; y <= 46 && out.length < 12; y += 1) c.filter((p) => Math.abs(p[1] - y) < 0.5).forEach((p) => { if (out.length < 12 && out.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) >= 5.2)) out.push(p); }); return out; })();
// waves: [startTime, germ, count, gap]
export const LEVELS = [
  { id: "first", slots: 6, tools: ["mac"], energy: 12, hp: 10, waves: [[4, "A", 7, 3]] },
  { id: "capsule", slots: 7, tools: ["mac", "bcell"], energy: 12, hp: 10, hpMul: 1.4, waves: [[4, "B", 2, 7], [52, "B", 7, 3.2]] },
  { id: "memory", slots: 8, tools: ["mac", "bcell"], energy: 12, hp: 10, hpMul: 1.8, waves: [[4, "C", 3, 6], [60, "C", 12, 1.4]] },
  { id: "vaccine", slots: 8, tools: ["mac", "bcell", "vacc"], energy: 14, hp: 10, hpMul: 1.6, waves: [[14, "B", 5, 2.8], [14, "C", 7, 2.0]], prep: 14 },
  { id: "mutant", slots: 9, tools: ["mac", "bcell", "vacc"], energy: 12, hp: 10, hpMul: 1.6, waves: [[4, "B", 5, 3.2], [58, "B2", 7, 3]], announce: { B2: 40 } },
  { id: "outbreak", slots: 10, tools: ["mac", "bcell", "vacc"], energy: 14, hp: 12, hpMul: 1.7, waves: [[4, "A", 6, 2.2], [28, "B", 6, 2.8], [60, "C", 12, 1.3], [96, "B2", 8, 2.6], [96, "A", 8, 2]], announce: { B2: 80 } }
];
export function create(L) { return { L, t: 0, hp: L.hp, energy: L.energy, germs: [], towers: [], learned: new Set(), learning: {}, queue: L.waves.flatMap(([t0, g, n, gap]) => Array.from({ length: n }, (_, i) => ({ t: t0 + i * gap, g }))).sort((a, b) => a.t - b.t), id: 1, over: null, kills: 0, leaks: 0, ev: [] }; }
export const slotsOf = (S) => SLOTS.slice(0, S.L.slots);
export function place(S, slot, type) { if (!S.L.tools.includes(type) || slot >= S.L.slots || S.towers.some((t) => t.slot === slot)) return false; const c = TOWER[type].cost; if (S.energy < c) return false; S.energy -= c; S.towers.push({ slot, type, x: SLOTS[slot][0], y: SLOTS[slot][1] }); return true; }
export function sell(S, slot) { const i = S.towers.findIndex((t) => t.slot === slot); if (i < 0) return false; S.energy = Math.min(EMAX, S.energy + TOWER[S.towers[i].type].cost * 0.5); S.towers.splice(i, 1); return true; }
export function vaccinate(S, ag) { if (!S.L.tools.includes("vacc") || S.learned.has(ag) || S.energy < VACC) return false; S.energy -= VACC; S.learned.add(ag); S.ev.push(["vaccine", ag]); return true; }
export function step(S, dt) { if (S.over) return S; S.t += dt; S.energy = Math.min(EMAX, S.energy + REGEN * dt);
  while (S.queue.length && S.queue[0].t <= S.t) { const q = S.queue.shift(), g = GERM[q.g]; S.germs.push({ id: S.id++, ag: q.g, hp: g.hp * (S.L.hpMul || 1), d: 0, tag: 0 }); }
  const bcells = S.towers.filter((t) => t.type === "bcell"), macs = S.towers.filter((t) => t.type === "mac");
  S.germs.forEach((g) => { g.tag = Math.max(0, g.tag - dt); g.pos = pathPos(g.d); });
  // B-cells: learn unknown antigens in range, tag known ones
  bcells.forEach((b) => { const R = TOWER.bcell.range; const inr = S.germs.filter((g) => Math.hypot(g.pos[0] - b.x, g.pos[1] - b.y) <= R);
    const known = inr.filter((g) => S.learned.has(g.ag)); known.forEach((g) => { g.tag = TAG; g.hp -= TOWER.bcell.dps * dt; });
    if (!b.learn) { const unk = inr.find((g) => !S.learned.has(g.ag) && !S.learning[g.ag]); if (unk) { b.learn = { ag: unk.ag, t: 0 }; S.learning[unk.ag] = true; } } else { b.learn.t += dt; if (b.learn.t >= LEARN) { S.learned.add(b.learn.ag); delete S.learning[b.learn.ag]; S.ev.push(["learned", b.learn.ag]); b.learn = null; } } });
  macs.forEach((m) => { const R = TOWER.mac.range; let best = null, bd = 1e9; S.germs.forEach((g) => { const d = Math.hypot(g.pos[0] - m.x, g.pos[1] - m.y); if (d <= R && g.d > (best ? best.d : -1)) { best = g; bd = d; } }); if (best) { const caps = GERM[best.ag].caps && best.tag <= 0; best.hp -= TOWER.mac.dps * dt * (caps ? 0.25 : 1) * (best.tag > 0 ? 2 : 1); } });
  S.germs.forEach((g) => { const sp = GERM[g.ag].speed * (g.tag > 0 ? 0.6 : 1); g.d += sp * dt; });
  S.germs = S.germs.filter((g) => { if (g.hp <= 0) { S.kills++; S.energy = Math.min(EMAX, S.energy + 0.3); S.ev.push(["kill", g.ag]); return false; } if (g.d >= PATH_LEN) { S.hp -= GERM[g.ag].dmg; S.leaks++; S.ev.push(["leak", g.ag]); return false; } return true; });
  if (S.hp <= 0) S.over = "lose"; else if (!S.queue.length && !S.germs.length) S.over = "win"; return S; }
