import assert from "node:assert/strict";
import * as M from "./sim.js";
const wins = (h) => M.pairs().filter((p) => M.storm(h, p).ok).map((p) => p.join("+"));
for (const h of Object.keys(M.HOUSE)) { console.log(h, wins(h).join("  ")); assert.ok(wins(h).length >= 2 && wins(h).length <= 4, h); assert.equal(M.storm(h, []).ok, false, h + " baseline must not pass"); }
assert.equal(M.cost(["low", "ribs"]), M.BUDGET);
assert.ok(wins("ledge").every((p) => /anchors|low/.test(p)), "ledge favours anchoring or a low roof");
assert.ok(wins("crossing").every((p) => /ribs|joints/.test(p)), "crossing favours ribs or joints");
assert.ok(M.sag(1) < M.sag(0) && M.tunnel(10, true) < M.tunnel(10, false));
console.log("roofs sim ok");
