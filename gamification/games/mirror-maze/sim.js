/* Mirror Maze rules (pure). 7x7 grid. Light travels cell to cell. Colours R,G,B (white = R+G+B together).
   '/' and '\' mirrors reflect; a prism splits white light into red (turns left), green (straight) and blue (turns right); a filter passes only its own colour;
   walls absorb. A crystal wants certain colours at once: 'R','G','B','Y' (R+G), 'M' (R+B), 'C' (G+B) or 'W' (all three). */
export const N = 7, DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // 0 up,1 right,2 down,3 left
export const NEED = { R: "R", G: "G", B: "B", Y: "RG", M: "RB", C: "GB", W: "RGB" };
const mir = { "/": [1, 0, 3, 2], "\\": [3, 2, 1, 0] }; // incoming dir -> outgoing dir
export const LEVELS = [
  { id: "bounce", emit: { x: 0, y: 3, d: 1, c: "RGB" }, fixed: [{ t: "wall", x: 3, y: 3 }], crystals: [{ x: 6, y: 3, k: "W" }], mirrors: 4 },
  { id: "angle", emit: { x: 0, y: 6, d: 1, c: "RGB" }, fixed: [{ t: "wall", x: 3, y: 6 }, { t: "wall", x: 3, y: 4 }, { t: "wall", x: 3, y: 2 }], crystals: [{ x: 6, y: 0, k: "W" }], mirrors: 3 },
  { id: "filter", emit: { x: 0, y: 3, d: 1, c: "RGB" }, fixed: [{ t: "filter", x: 1, y: 3, c: "R" }, { t: "wall", x: 4, y: 3 }], crystals: [{ x: 6, y: 1, k: "R" }], mirrors: 3 },
  { id: "prism", emit: { x: 0, y: 3, d: 1, c: "RGB" }, fixed: [{ t: "prism", x: 2, y: 3 }], crystals: [{ x: 5, y: 6, k: "G" }, { x: 6, y: 1, k: "R" }, { x: 0, y: 5, k: "B" }], mirrors: 4 },
  { id: "mix", emit: { x: 0, y: 3, d: 1, c: "RGB" }, fixed: [{ t: "prism", x: 1, y: 3 }, { t: "wall", x: 4, y: 2 }, { t: "wall", x: 4, y: 4 }], crystals: [{ x: 5, y: 3, k: "Y" }, { x: 3, y: 0, k: "B" }], mirrors: 5 },
  { id: "spectrum", emit: { x: 0, y: 3, d: 1, c: "RGB" }, fixed: [{ t: "prism", x: 1, y: 3 }], crystals: [{ x: 5, y: 3, k: "W" }], mirrors: 5 }
];
export function create(L) { return { L, m: {}, over: false }; } // m["x,y"] = "/" or "\\"
const cellAt = (L, x, y) => L.fixed.find((f) => f.x === x && f.y === y);
// trace: returns {segs:[{x1,y1,x2,y2,c}], got:{ "x,y": Set of colours }, cells:Set}
export function trace(L, m) { const segs = [], got = {}, cells = new Set(), seen = new Set(); const queue = [{ x: L.emit.x, y: L.emit.y, d: L.emit.d, c: L.emit.c }];
  while (queue.length) { let { x, y, d, c } = queue.pop(); let guard = 0; while (guard++ < 60) { const key = x + "," + y + "," + d + c; if (seen.has(key)) break; seen.add(key); const f = cellAt(L, x, y); cells.add(x + "," + y); const cr = L.crystals.find((q) => q.x === x && q.y === y); if (cr) { (got[x + "," + y] = got[x + "," + y] || new Set()); for (const ch of c) got[x + "," + y].add(ch); break; }
      if (f && f.t === "wall") break; if (f && f.t === "filter") { c = [...c].filter((ch) => ch === f.c).join(""); if (!c) break; } const mm = m[x + "," + y]; if (mm) d = mir[mm][d];
      if (f && f.t === "prism" && c.length > 1) { const outs = { R: (d + 3) % 4, G: d, B: (d + 1) % 4 }; for (const ch of c) { const nd = outs[ch], [dx, dy] = DIRS[nd]; segs.push({ x1: x, y1: y, x2: x + dx, y2: y + dy, c: ch }); queue.push({ x: x + dx, y: y + dy, d: nd, c: ch }); } break; }
      const [dx, dy] = DIRS[d]; const nx = x + dx, ny = y + dy; segs.push({ x1: x, y1: y, x2: nx, y2: ny, c }); if (nx < 0 || ny < 0 || nx >= N || ny >= N) break; x = nx; y = ny; } }
  return { segs, got, cells }; }
export function solved(L, m) { const { got } = trace(L, m); return L.crystals.every((q) => { const g = got[q.x + "," + q.y]; return g && [...NEED[q.k]].every((ch) => g.has(ch)); }); }
export const blocked = (L, x, y) => !!cellAt(L, x, y) || L.crystals.some((q) => q.x === x && q.y === y) || (x === L.emit.x && y === L.emit.y);
export function solve(L, maxM) { let found = null; function dfs(m, left) { if (found) return; if (solved(L, m)) { found = { ...m }; return; } if (left <= 0) return; const { cells } = trace(L, m); for (const k of cells) { if (m[k]) continue; const [x, y] = k.split(",").map(Number); if (blocked(L, x, y)) continue; for (const o of ["/", "\\"]) { m[k] = o; dfs(m, left - 1); delete m[k]; if (found) return; } } } dfs({}, maxM); return found; }
export function minMirrors(L) { for (let k = 0; k <= L.mirrors + 1; k++) if (solve(L, k)) return k; return -1; }
