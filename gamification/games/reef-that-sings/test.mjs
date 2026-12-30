import * as M from "./sim.js";
const ok = (c, m) => { if (!c) throw new Error(m); };
ok(M.total(M.SILENT) === 36 && M.total(M.SONG) === 42 && M.mean(M.SILENT) === 6 && M.mean(M.SONG) === 7, "means");
ok(M.range(M.SILENT) === 4 && M.range(M.SONG) === 2, "ranges");
ok(M.SONG[2] < M.SILENT[2] && M.SONG[4] === M.SILENT[4], "C drops, E stays");
const p = M.practice(); ok(M.total(p.map((r) => r.silent)) === 39 && M.total(p.map((r) => r.song)) === 39, "practice totals");
ok(M.better.join() === "0,1,3,5", "highlight reel");
for (const src of [M.SILENT, M.SONG]) { const s = src.slice(); let n = 0; while (M.range(s) && n++ < 50) M.share(s, s.indexOf(Math.max(...s))); ok(s.every((v) => v === M.mean(src)), "sharing reaches the mean"); }
for (let i = 0; i < 200; i++) { const s = M.songOf(5); ok(s.every((v, k) => v !== s[k - 1] && v >= 0 && v < 4), "song"); }
console.log("reef sim ok");
