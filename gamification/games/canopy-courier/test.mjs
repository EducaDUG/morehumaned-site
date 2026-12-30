/* node games/canopy-courier/test.mjs */
import assert from "node:assert";
import * as M from "./sim.js";
assert.equal(M.gain(M.LIGHT), 10); assert.equal(M.gain(M.DARK), 18); assert.equal(M.LIGHT.length, M.DAYS.length); assert.equal(M.DARK.length, M.DAYS.length);
assert.equal(M.mean(M.LEAVES6), 3); assert.equal(M.mean(M.LEAVES12), 4); assert.equal(M.spread(M.LEAVES6), 2); assert.equal(M.spread(M.LEAVES12), 2);
for (let n = 0; n < 200; n++) {
  const p = M.deal();
  assert.equal(p.filter((x) => x.hours === 6).length, 6);
  assert.deepEqual(p.filter((x) => x.hours === 6).map((x) => x.leaves).sort(), M.LEAVES6);
  assert.deepEqual(p.filter((x) => x.hours === 12).map((x) => x.leaves).sort(), M.LEAVES12);
}
const p = M.deal(); M.measure(p[0]); M.measure(p[0]); assert.deepEqual(M.sample(p), { plants: 1, readings: 2 });
const g = M.garden(); assert.equal(M.fairTest(g), null);
g.water = [2, 2]; g.sound = [0, 0]; assert.equal(M.fairTest(g), "light");
let [a, b] = M.grow(g); assert.ok(b - a > 3, "shade stretches");
g.sound = [1, 0]; g.light = [1, 1]; assert.equal(M.fairTest(g), "sound");
for (let n = 0; n < 100; n++) { [a, b] = M.grow(g); assert.ok(Math.abs(a - b) <= 1.3, "no clear sound effect"); }
console.log("canopy-courier sim ok");
