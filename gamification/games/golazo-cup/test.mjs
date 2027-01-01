/* node games/golazo-cup/test.mjs : physics checks plus thousands of simulated matches for an ordinary player */
import assert from "node:assert";
import * as S from "./sim.js";

/* physics: faster ball arrives sooner, gravity pulls below the aim, the wall blocks a low shot, spin turns the ball */
const slow = S.judge(S.launch(22, 0, 20, 3, 8), { keeper: { x: 0, react: 9, dive: 1 } }), fast = S.flight(S.launch(22, 0, 30, 3, 6));
assert(S.at(fast, 0).t < S.at(slow.pts, 0).t);
assert(S.at(fast, 0).y < 6);
assert.equal(S.judge(S.launch(22, 3, 25, 1.5, 1), { wall: 4, keeper: { x: 0, react: 0.4, dive: 4 } }).res, "wall");
assert(S.at(S.flight(S.launch(22, 0, 25, 0, 5, 1)), 0).x > 1);
assert.equal(Math.round(S.energy(20)), 86);

/* free kicks are scorable but not free: share of sensible aims that go in */
const rng = S.mulberry(7); let goals = 0, n = 0;
for (let d = 18; d <= 26; d += 2) for (const x0 of [-6, 0, 6]) for (let v = 20; v <= 32; v += 2) for (let ax = -3.2; ax <= 3.2; ax += 0.8) for (let ay = 3; ay <= 9; ay += 0.5) {
  const r = S.judge(S.launch(d, x0, v, ax, ay), { wall: 4, keeper: S.keeperFor(75, 0, false, true, rng) }); n++; if (r.res === "goal") goals++;
}
console.log("free kick: share of all aims that score", (goals / n).toFixed(3));
assert(goals / n > 0.04, "too hard");

/* whole matches: an ordinary player scores 45% of free kicks, 75% of penalties, dives where the tell points, builds a 3-player wall */
function play(youId, oppId, seed) {
  const r = S.mulberry(seed), m = S.newMatch(youId, oppId, 0, r);
  const score = (s) => m.goals[s]++;
  const run = () => {
    const plan = S.periodPlan(m, r);
    for (const slot of plan.slots) for (const e of S.decide(m, slot, r)) {
      if (e.k === "card" && e.colour === "red") m.men[e.side]--;
      else if (e.k === "fk" && e.side === "you") { if (r() < 0.45) score("you"); }
      else if (e.k === "pen" && e.side === "you") { if (r() < 0.75) score("you"); }
      else if (e.k === "fk") { if (r() < S.directChance(m, 3)) score("opp"); }
      else if (e.k === "pen") { const s = S.theirPenalty(m, r); if (!S.penaltySaved(s, { side: s.tell, high: false })) score("opp"); }
      else if (e.k === "hand") { if (e.pen && r() < 0.75) score(e.side); }
      else if (e.k === "attack" && e.side === "you") { if (r() < S.runChance(m)) score("you"); }
      else if (e.k === "attack") { if (r() < S.attackChance(m)) score("opp"); }
    }
  };
  m.period = 0; run(); m.period = 1; run();
  let et = false, so = false;
  if (m.goals.you === m.goals.opp) { et = true; m.period = 2; run(); m.period = 3; run(); }
  let win = m.goals.you > m.goals.opp;
  if (m.goals.you === m.goals.opp) { so = true; win = r() < 0.55; }
  return { win, et, so, you: m.goals.you, opp: m.goals.opp };
}
const report = (a, b) => {
  const g = Array.from({ length: 6000 }, (_, i) => play(a, b, i * 977 + 3));
  const share = (f) => (g.filter(f).length / g.length).toFixed(2);
  const o = { pair: `${a}-${b}`, win: +share((x) => x.win), extra: share((x) => x.et), shootout: share((x) => x.so), tight: share((x) => Math.abs(x.you - x.opp) <= 1), goals: (g.reduce((t, x) => t + x.you + x.opp, 0) / g.length).toFixed(1), threeNil: share((x) => x.you >= 3 && x.opp === 0) };
  console.log(JSON.stringify(o)); return o;
};
const even = report("URU", "ECU"), strong = report("ESP", "IND"), weak = report("IND", "ESP");
assert(even.win > 0.62 && even.win < 0.82, "an even match should be winnable, about 70%: " + even.win);
assert(strong.win > 0.75 && weak.win < 0.7 && weak.win > 0.3);
assert(even.extra < 0.4, "too many draws");

for (let i = 0; i < 200; i++) { const e = S.handball(S.mulberry(i), "you"), h = S.HANDS.find((x) => x.id === e.id); assert(h.hot || e.pen === h.pen, "clear handballs are judged by the rule"); }
/* tournament and maths stops */
const c = S.newCup("NZL", S.mulberry(2)); assert.equal(c.alive.length, 16);
let cup = c; for (let i = 0; i < 3; i++) cup = S.advance(cup, S.mulberry(i)); assert.equal(cup.alive.length, 2);
for (let i = 0; i < 300; i++) { const q = S.mathsStop({ period: 0 }, 22, i % 4, S.mulberry(i)); assert(Number.isFinite(q.answer) && q.q[0] && q.q[1]); }
assert.equal(S.mathsStop({ period: 0 }, 22, 0, () => 0).answer, 600);
assert(S.PITCH.every((p) => Number.isInteger(p.answer) && !/\d[.,]\d/.test(p.q.join(" ") + p.how)), "maths stays in whole numbers");
assert.equal(S.mathsStop({ period: 1 }, 66, 0, () => 0, ["half", "pitch"]).id, "circle");
for (const p of S.PITCH) assert(Math.abs(Function(`return ${p.how.split("=")[0].replaceAll("×", "*")}`)() - p.answer) < 1e-9, p.id);
/* playable chances: well over a hundred different goals, and a good choice beats a bad one */
const kinds = S.PASSES.flatMap((p) => S.finishesFor(p).map((f) => p + f)).length * S.DRIBBLES.length;
assert(kinds >= 100, "kinds of goal " + kinds);
const m0 = S.newMatch("ESP", "FRA", 0, S.mulberry(1));
const rate = (o) => { const r = S.mulberry(5); let n = 0; for (let i = 0; i < 4000; i++) if (S.finishResult(m0, o, r) === "goal") n++; return n / 4000; };
const good = rate({ finish: "chip", zone: { x: 1, high: true }, speed: 24, keeper: "rush", open: 5, dist: 12 }), bad = rate({ finish: "chip", zone: { x: 0, high: false }, speed: 24, keeper: "line", open: 2, dist: 18 });
assert(good > 0.7 && bad < 0.35, `choices matter: ${good} ${bad}`);
console.log("kinds of goal", kinds, "good", good.toFixed(2), "bad", bad.toFixed(2));
console.log("all checks passed");
/* kits: every team has a real home and away, and no pairing can be confused */
{
  const bad = [];
  for (const a of S.TEAMS) for (const b of S.TEAMS) if (a !== b) for (const c of ["home", "away"]) { const k = S.matchKits(a, b, c); if (S.contrast(k.you, k.opp) < 150) bad.push(`${a.id}(${c}) v ${b.id} ${S.contrast(k.you, k.opp) | 0}`); }
  assert(bad.length === 0, "look-alike kits: " + bad.join(", "));
  console.log("kits: ok");
}
