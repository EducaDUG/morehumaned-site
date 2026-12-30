import assert from "node:assert/strict";
import * as M from "./sim.js";
assert(M.speedOf({ fold: 1 }) > M.speedOf({ fold: 0 }), "folded is faster");
assert(M.halfWidth(1) < M.halfWidth(0), "folded is narrower");
assert(M.speedOf({ fold: 0, boost: 1 }) > M.speedOf({ fold: 1 }), "a lit ring boosts");
assert(M.touches({ x: 0, y: 0 }, { x: 1, y: 1, r: 1.5 }) && !M.touches({ x: 0, y: 0 }, { x: 3, y: 0, r: 1.5 }));
for (const k of ["wall", "chloroplast"]) { assert(!M.CELLS.animal.includes(k), "no " + k + " in an animal cell"); assert(M.CELLS.plant.includes(k)); }
assert(M.CELLS.plant.includes("mitochondrion"), "plants have mitochondria too");
const c = M.leaf();
assert(!M.shine(c, { light: false }), "no sugar without light");
assert(!M.shine(c, { light: true, water: false }), "light alone makes no food");
assert(M.shine(c, { light: true }));
assert(M.burn(c) && !M.burn(c), "stored sugar runs out");
assert.equal(M.stars(8, 8), 3); assert.equal(M.stars(4, 8), 2); assert.equal(M.stars(0, 8), 1); assert.equal(M.stars(0, 0), 3);
console.log("lumen sim ok");
