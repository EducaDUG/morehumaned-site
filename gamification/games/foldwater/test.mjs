import assert from "node:assert/strict";
import * as M from "./sim.js";
assert.equal(M.fits("dolphin", { test: "lungs", want: true }), true);
assert.equal(M.fits("shark", { test: "lungs", want: true }), false);
assert.equal(M.fits("shark", { test: "backbone", want: true }), true); // cartilage is still a backbone
assert.equal(M.useful(["crab", "shark", "dolphin"], "swims"), false);
const a = M.node(["crab", "shark", "dolphin"]);
assert.equal(M.grow(a, "swims"), false);
assert.equal(M.grow(a, "backbone"), true); M.grow(M.stuck(a), "lungs"); assert.equal(M.stuck(a), null);
const b = M.node(["crab", "shark", "dolphin"]); M.grow(b, "milk"); M.grow(M.stuck(b), "backbone"); assert.equal(M.stuck(b), null);
assert.notEqual(M.signature(a), M.signature(b));
const c = M.node(["crab", "shark", "dolphin", "turtle"]); M.grow(c, "backbone"); M.grow(M.stuck(c), "lungs");
assert.deepEqual(M.stuck(c).group.sort(), ["dolphin", "turtle"]); // the turtle jams a lungs-only gate
M.grow(M.stuck(c), "shell"); assert.equal(M.stuck(c), null);
// every opening question the builder offers can still be finished with the full card set
const cards = ["backbone", "swims", "lungs", "milk"], solvable = (t) => { const n = M.stuck(t); if (!n) return true; return cards.some((c) => { const copy = M.node(n.group); return M.grow(copy, c) && solvable(copy.yes) && solvable(copy.no); }); };
for (const first of ["backbone", "lungs", "milk"]) { const t = M.node(["crab", "shark", "dolphin"]); M.grow(t, first); assert.equal(solvable(t.yes) && solvable(t.no), true, first); }
console.log("foldwater sim ok");
