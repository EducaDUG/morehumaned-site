/* Gut Run rules (pure). A hero nutrient-capsule travels mouth > stomach > small intestine > large intestine. Each organ has a pH. Food enemies (starch, protein, fat, fibre) must be broken down with the
   right enzyme working in the right pH. Abilities: amylase (starch, pH>=6), pepsin (protein, pH<=3), trypsin (protein, pH>=7), bile (emulsifies fat, no damage), lipase (fat, pH>=7 and emulsified),
   flora (ferments fibre, pH>=6). Wrong enzyme or wrong pH does 1 damage. Energy 4 max, +2 per turn, each ability costs 1. */
export const PH = { mouth: 7, stomach: 2, small: 8, large: 6.5 };
export const ABIL = { amylase: { kind: "starch", ok: (p) => p >= 6 }, pepsin: { kind: "protein", ok: (p) => p <= 3 }, trypsin: { kind: "protein", ok: (p) => p >= 7 }, lipase: { kind: "fat", ok: (p) => p >= 7, emul: true }, flora: { kind: "fibre", ok: (p) => p >= 6 }, bile: {} };
const E = (kind, hp, atk) => ({ kind, hp, max: hp, atk, emul: false });
export const LEVELS = [
  { id: "mouth", hp: 20, stages: [{ organ: "mouth", foes: [E("starch", 10, 2), E("starch", 10, 2), E("starch", 10, 2)] }], abil: ["amylase", "pepsin"] },
  { id: "stomach", hp: 22, stages: [{ organ: "stomach", foes: [E("protein", 22, 4), E("protein", 22, 4), E("starch", 2, 2)] }], abil: ["amylase", "pepsin"] },
  { id: "fat", hp: 22, stages: [{ organ: "small", foes: [E("fat", 14, 3), E("fat", 14, 3), E("fat", 14, 3)] }], abil: ["lipase", "bile", "trypsin"] },
  { id: "pancreas", hp: 24, stages: [{ organ: "small", foes: [E("protein", 14, 3), E("fat", 14, 3), E("starch", 8, 2), E("protein", 14, 3)] }], abil: ["amylase", "pepsin", "trypsin", "lipase", "bile"] },
  { id: "flora", hp: 22, stages: [{ organ: "large", foes: [E("fibre", 12, 3), E("fibre", 12, 3), E("fibre", 12, 3)] }], abil: ["amylase", "flora", "trypsin"] },
  { id: "journey", hp: 30, stages: [{ organ: "mouth", foes: [E("starch", 10, 2), E("starch", 10, 2)] }, { organ: "stomach", foes: [E("protein", 14, 3), E("protein", 14, 3), E("starch", 2, 2)] }, { organ: "small", foes: [E("fat", 14, 3), E("starch", 8, 2), E("protein", 14, 3)] }, { organ: "large", foes: [E("fibre", 12, 3), E("fibre", 12, 3)] }], abil: ["amylase", "pepsin", "trypsin", "lipase", "bile", "flora"] }
];
export function create(L) { const S = { L, hp: L.hp, maxHp: L.hp, en: 4, st: 0, foes: [], turn: 0, over: null, log: [] }; load(S); return S; }
function load(S) { S.foes = S.L.stages[S.st].foes.map((f) => ({ ...f })); S.ph = PH[S.L.stages[S.st].organ]; }
export function act(S, ab, ti) { if (S.over || S.en < 1) return false; const A = ABIL[ab], foes = S.foes.filter((f) => f.hp > 0); S.en--; if (ab === "bile") { foes.forEach((f) => { if (f.kind === "fat") f.emul = true; }); } else { const f = S.foes[ti]; if (!f || f.hp <= 0) { S.en++; return false; } let d = 1; if (A.kind === f.kind && A.ok(S.ph) && (!A.emul || f.emul)) d = 8; f.hp -= d; if (f.hp <= 0) S.hp = Math.min(S.maxHp, S.hp + 2); }
  if (S.foes.every((f) => f.hp <= 0)) { if (S.st + 1 < S.L.stages.length) { S.st++; load(S); S.en = 4; } else S.over = "win"; } return true; }
export function endTurn(S) { if (S.over) return; S.foes.forEach((f) => { if (f.hp > 0) S.hp -= f.atk; }); S.turn++; S.en = Math.min(4, S.en + 2); if (S.hp <= 0) S.over = "lose"; }
