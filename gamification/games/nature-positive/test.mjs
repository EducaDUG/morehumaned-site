/* Balance check: bots play all three valleys. A balanced plan must earn five seals; doing nothing and stripping the valley must not. */
import * as M from "./sim.js";

function place(s, type, pref, n = 1) {
  const spots = [];
  for (let y = 0; y < M.N; y++) for (let x = 0; x < M.N; x++) if (M.canBuild(s, x, y, type)) spots.push([x, y, pref(x, y)]);
  spots.sort((a, b) => a[2] - b[2]);
  let done = 0; for (const [x, y] of spots) { if (done >= n) break; if (M.build(s, x, y, type) === "ok") done++; else break; }
  return done;
}
const Q = M.O, town = (x, y) => Math.hypot(x - 6 - Q, y - 9 - Q) + (Math.abs(x - M.riverX(y)) === 1 ? 20 : 0);
const have = (s, t) => s.cells.filter((c) => c.b === t).length;
const want = (s, t, n, pref = town) => { if (have(s, t) < n && s.cash > M.cost(s, t).coins + 40) place(s, t, pref, 1); };
function plantSome(s, kind, n, pref) {
  const spots = []; for (let y = 0; y < M.N; y++) for (let x = 0; x < M.N; x++) { const c = s.cells[M.idx(x, y)]; if (!c.b && ["grass", "stump", "scar"].includes(c.t)) spots.push([x, y, pref(x, y, c)]); }
  spots.sort((a, b) => a[2] - b[2]); let done = 0; for (const [x, y] of spots) { if (done >= n || s.cash < 90) break; if (M.plant(s, x, y, kind) === "ok") done++; }
}
const bank = (x, y) => (Math.abs(x - M.riverX(y)) === 1 ? 0 : 50) + y * 0.01;
const wild = (x, y, c) => { let n = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const o = M.inside(x + dx, y + dy) && s0.cells[M.idx(x + dx, y + dy)]; if (o && (o.t === "native" || o.t === "wet")) n++; } return -n + (c.t === "stump" ? -1 : 0) + Math.hypot(x - 6 - Q, y - 9 - Q) * -0.02; };
let s0;
const bots = {
  idle() {},
  greedy(s) { want(s, "camp", 3, (x, y) => Math.hypot(x - 5 - Q, y - 6 - Q)); s.cells.forEach((c) => c.b === "camp" && (c.mode = "clear")); want(s, "house", 7); want(s, "farm", 4); want(s, "sawmill", 2); want(s, "quarry", 2); want(s, "claypit", 2); want(s, "brick", 1); want(s, "mine", 1); want(s, "smithy", 1); want(s, "market", 2); },
  balanced(s) {
    want(s, "camp", 1, (x, y) => Math.hypot(x - 4 - Q, y - 6 - Q)); want(s, "sawmill", 1); want(s, "quarry", 1, (x, y) => -x); want(s, "house", 3); want(s, "farm", 2);
    want(s, "house", 4); want(s, "house", 5); want(s, "farm", 3); want(s, "claypit", 1, (x, y) => y); want(s, "brick", 1);
    if (s.year >= 10) { want(s, "lodge", 1); want(s, "filter", 1, bank); want(s, "bridge", 1, (x) => Math.abs(x - 5 - Q)); }
    if (s.year >= 20) { want(s, "lodge", 2); want(s, "filter", 2, bank); want(s, "farm", 4); }
    plantSome(s, "wet", 2, bank); plantSome(s, "native", s.year < 25 ? 5 : 2, wild);
  }
};
let ok = true;
for (let level = 0; level < 3; level++) for (const [name, bot] of Object.entries(bots)) {
  const s = M.create(level); s0 = s; let low = 1e9;
  while (s.year < M.YEARS) { bot(s); M.advance(s); low = Math.min(low, s.cash); }
  const z = M.seals(s), n = Object.values(z).filter(Boolean).length;
  console.log('   ', Object.entries(M.indicators(s)).map(([k, v]) => k.slice(0, 5) + ' ' + Math.round(v[0]) + '>' + Math.round(v[1]) + (v[2] ? '' : '!')).join(' '), 'broken', s.broken.length, 'stars', M.stars(s));
  console.log(level, name.padEnd(8), "seals", n, Object.entries(z).filter(([, v]) => !v).map(([k]) => "no-" + k).join(" "), `| cash ${s.cash} low ${low} net ${s.stats.net.toFixed(0)} pop ${s.pop} well ${s.stats.well} hab ${s.start.habitat.toFixed(0)}->${s.stats.habitat.toFixed(0)} water ${s.water.toFixed(0)} eco ${s.stats.eco} sp`, Object.entries(s.species).map(([k, v]) => `${s.start.species[k]}->${v.toFixed(1)}`).join(" "), `stock ${s.start.stock}->${s.stats.stock}`);
  if (name === "balanced" && !M.stars(s)) ok = false; if (name !== "balanced" && M.stars(s)) ok = false;
}
console.log(ok ? "BALANCE OK" : "BALANCE NEEDS WORK");
