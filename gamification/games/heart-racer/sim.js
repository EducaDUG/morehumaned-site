/* Heart Racer route rules (pure). Blood circulates: body veins -> right atrium -> tricuspid valve -> right ventricle -> pulmonary artery -> lungs (picks up oxygen)
   -> pulmonary vein -> left atrium -> mitral valve -> left ventricle -> aorta -> organs (deliver oxygen) -> veins. At each fork three doors wait; only one is anatomically right. */
export const STEPS = [
  { id: "ra", from: "veins", ok: "ra", bad: ["la", "ao"] },
  { id: "tv", from: "ra", ok: "tv", bad: ["mv", "av"] },
  { id: "pa", from: "rv", ok: "pa", bad: ["ao", "pv"] },
  { id: "lung", from: "pa", ok: "lung", bad: ["organ", "brain"], o2: 1 },
  { id: "pv", from: "lung", ok: "pv", bad: ["vc", "pa"] },
  { id: "mv", from: "la", ok: "mv", bad: ["tv", "av"] },
  { id: "ao", from: "lv", ok: "ao", bad: ["pa", "vc"] },
  { id: "organ", from: "ao", ok: "organ", bad: ["lung", "gut"], o2: -1 }
];
export const LEVELS = [
  { id: "loop", loops: 1, speed: 1, hints: true, clots: 0, lives: 3 },
  { id: "nohints", loops: 1, speed: 1.1, hints: false, clots: 0, lives: 3 },
  { id: "clots", loops: 2, speed: 1.1, hints: false, clots: 1, lives: 3 },
  { id: "o2", loops: 2, speed: 1.2, hints: false, clots: 1, lives: 3, o2: true },
  { id: "exercise", loops: 3, speed: 1.2, hints: false, clots: 2, lives: 3, o2: true, ramp: true },
  { id: "marathon", loops: 3, speed: 1.35, hints: false, clots: 2, lives: 3, o2: true, ramp: true }
];
export function forks(L, rng) { const out = []; for (let lp = 0; lp < L.loops; lp++) for (const s of STEPS) { const opts = [s.ok, ...s.bad].map((id, k) => ({ id, ok: k === 0 })); for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; } out.push({ step: s, opts }); } return out; }
export const pick = (fork, lane) => fork.opts[lane].ok;
