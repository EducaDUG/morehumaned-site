/* Nature Positive model. Pure data, no drawing: a 16x16 valley (one plot = one hectare), a town and three species, one year at a time. */
export const N = 24, O = 4, YEARS = 50, STEP = 5;   // the town's old 16x16 sits in the middle (offset O), wild country all round
const TREES = 100;            // trees on a full hectare
export const PRICE = { timber: 2, planks: 5, stone: 3, clay: 1.5, bricks: 5, iron: 4, tools: 12, food: 2 };

/* coins to build, materials, yearly upkeep, workers, and which ground it can stand on */
export const B = {
  house:  { cost: 40, mat: { planks: 8 }, up: 1, work: 0, on: ["grass", "stump"] },
  farm:   { cost: 40, mat: { planks: 4 }, up: 2, work: 2, on: ["grass", "stump"] },
  camp:   { cost: 30, mat: {}, up: 2, work: 2, on: ["grass", "stump"] },
  sawmill:{ cost: 80, mat: { stone: 6 }, up: 3, work: 2, on: ["grass", "stump"] },
  market: { cost: 100, mat: { planks: 10 }, up: 3, work: 2, on: ["grass", "stump"] },
  quarry: { cost: 60, mat: {}, up: 3, work: 2, on: ["rock"] },
  claypit:{ cost: 50, mat: {}, up: 2, work: 2, on: ["clay"] },
  brick:  { cost: 90, mat: { stone: 8 }, up: 3, work: 2, on: ["grass", "stump"] },
  mine:   { cost: 120, mat: { planks: 8 }, up: 4, work: 3, on: ["iron"] },
  smithy: { cost: 110, mat: { bricks: 8 }, up: 3, work: 2, on: ["grass", "stump"] },
  filter: { cost: 90, mat: { stone: 6 }, up: 2, work: 1, on: ["grass", "stump", "scar"] },
  lodge:  { cost: 140, mat: { planks: 12, bricks: 6 }, up: 4, work: 3, on: ["grass", "stump"] },
  hall:   { cost: 0, mat: {}, up: 0, work: 0, on: [] },
  bridge: { cost: 150, mat: { stone: 14 }, up: 2, work: 0, on: ["road"] }
};

export const VALLEYS = [
  { id: "green", seed: 11, cash: 420, water: 0, dry: 1 },
  { id: "scarred", seed: 29, cash: 380, water: -8, dry: 1, scarred: true },
  { id: "dry", seed: 47, cash: 340, water: -4, dry: 0.8, scarred: true }
];

export const idx = (x, y) => y * N + x;
export const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
export const riverX = (y) => Math.round(10 + O + Math.sin((y - O) * 0.55) * 1.3);
export const ROAD = 5 + O;
const near = (s, x, y, r, fn) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if ((i || j) && inside(x + i, y + j)) fn(s.cells[idx(x + i, y + j)], x + i, y + j); };
const count = (s, x, y, r, test) => { let n = 0; near(s, x, y, r, (c) => { if (test(c)) n++; }); return n; };

export function create(level = 0) {
  const V = VALLEYS[level] || VALLEYS[0]; let seed = V.seed; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const cells = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const c = { t: "grass", age: 0, r: rnd() };
    const rx = riverX(y), lx = x - O, ly = y - O, core = lx >= 0 && ly >= 0 && lx < 16 && ly < 16;
    const wood = (a, span) => { c.t = "native"; c.age = a + Math.floor(rnd() * span); };
    if (x === rx) c.t = "river";
    else if (y === ROAD) c.t = "road";
    else if (core) {
      if (ly < 5 && lx < 8) wood(30, 45);                        // old wood north of the road
      else if (ly > 9 && x > rx && lx < 15) wood(22, 40);        // wood beyond the river
      else if (ly > 12 && lx < 5) wood(14, 30);
      else if (ly < 3 && x > rx + 1) c.t = "rock";
      else if (lx < 2 && ly > 6 && ly < 10) c.t = "iron";
      else if (ly > 10 && x === rx - 1) c.t = "clay";
    } else {                                                     // the wild country round the town's land
      const patch = Math.sin(x * 0.75 + V.seed) * Math.cos(y * 0.6) + Math.sin((x + y) * 0.42);
      if (ly < 0 && lx < 9) wood(61, 30);
      else if (x > N - 3 && y < 7) c.t = "rock";
      else if (patch > 0.35) wood(61, 26);
    }
    cells.push(c);
  }
  const set = (x, y, t, extra) => Object.assign(cells[idx(x + O, y + O)], { t, age: 0, ...extra });
  const bank = (ly) => riverX(ly + O) - 1 - O;
  set(bank(14), 14, "wet"); set(bank(15), 15, "wet"); set(bank(1), 1, "wet"); set(12, 6, "rock"); set(13, 6, "rock");
  for (const [x, y] of [[1, 17], [2, 17], [3, 17], [1, 18], [2, 18], [3, 18], [4, 18]]) set(x, y, "wet", { age: 12 });   // the far marsh
  for (const [x, y] of [[-3, 11], [-2, 11], [-3, 12], [-2, 12], [-2, 13], [17, 9], [18, 9], [17, 10]]) set(x, y, "stump");  // old felling, waiting to be healed
  for (const [x, y] of [[16, -2], [17, -2], [16, -1]]) set(x, y, "scar");
  if (V.scarred) { [[6, 3], [7, 3], [7, 2], [6, 4], [13, 11], [14, 11], [13, 12]].forEach(([x, y]) => set(x, y, "stump")); set(bank(8), 8, "scar"); set(bank(9), 9, "scar"); }
  for (const c of cells) if ((c.t === "native" && c.age >= 55) || c.t === "wet") c.irr = true;   // ancient wood and natural wetland: once gone, gone
  if (V.scarred) { [[6, 3], [7, 3], [7, 2], [6, 4], [13, 11], [14, 11], [13, 12]].forEach(([x, y]) => set(x, y, "stump")); set(riverX(8) - 1, 8, "scar"); set(riverX(9) - 1, 9, "scar"); }
  const s = { level, year: 0, cells, cash: V.cash, pop: 10, grow: 0, felled: 0, planted: 0, water: 70, nets: [], res: { timber: 10, planks: 30, stone: 14, clay: 0, bricks: 0, iron: 0, tools: 0, food: 8 }, stats: {}, seed };
  const pre = (x, y, type) => { const c = cells[idx(x + O, y + O)]; c.t = "grass"; c.b = type; c.left = 0; };
  pre(5, 8, "house"); pre(6, 8, "house"); pre(5, 10, "farm"); pre(7, 9, "market"); pre(6, 7, "hall");
  s.species = { otter: 4, lynx: 4, wood: 5 };
  measure(s);
  /* what one animal needs, tuned to this valley's own starting land */
  s.k = { lynx: Math.max(1, (s.stats.connected - 12) / 5.6), wood: Math.max(1, s.stats.old / 5.8), join: Math.max(40, s.stats.connected * 1.65), habitat: s.stats.habitat };
  s.water = 0; s.year = 0; measure(s);
  s.start = { habitat: s.stats.habitat, stock: s.stats.stock, species: { ...s.species }, water: s.water, connected: s.stats.connected, life: s.stats.life, resilience: s.stats.resilience };
  s.broken = [];
  measure(s);
  return s;
}

/* ---------- what the land is worth to wildlife ---------- */
export function habitatOf(c) {
  if (c.b) return 0;
  if (c.t === "native") return c.age >= 60 ? 1.2 : c.age >= 25 ? 1 : c.age >= 15 ? 0.6 : c.age >= 5 ? 0.25 : 0;
  if (c.t === "wet") return c.age >= 5 || c.r !== undefined && !c.planted ? 1.2 : 0.4;
  if (c.t === "plant") return c.age >= 15 ? 0.15 : 0;
  return 0;
}
const linkable = (c) => c.b === "bridge" || (!c.b && ((c.t === "native" && c.age >= 10) || c.t === "wet" || c.t === "river"));
function largestNet(s) {
  const seen = new Uint8Array(N * N); let best = [], bestH = 0;
  for (let i = 0; i < N * N; i++) {
    if (seen[i] || !linkable(s.cells[i])) continue; const q = [i], group = []; seen[i] = 1; let h = 0;
    while (q.length) { const k = q.pop(), x = k % N, y = (k / N) | 0; group.push(k); h += habitatOf(s.cells[k]);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (!inside(a, b)) continue; const j = idx(a, b); if (!seen[j] && linkable(s.cells[j])) { seen[j] = 1; q.push(j); } } }
    if (h > bestH) { bestH = h; best = group; }
  }
  return { cells: best, hectares: bestH };
}

export function measure(s) {
  const V = VALLEYS[s.level]; let habitat = 0, stock = 0, old = 0, banks = 0, covered = 0, dirt = 0, clean = 0, deposit = 0, depositMax = 0, stumps = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const c = s.cells[idx(x, y)]; habitat += habitatOf(c);
    if (!c.b && (c.t === "native" || c.t === "plant") && c.age >= 20) stock++;
    if (!c.b && c.t === "native" && c.age >= 40) old++;
    if (c.t === "stump") stumps++;
    if (c.b === "quarry" || c.b === "claypit" || c.b === "mine") { deposit += c.left; depositMax += c.full; }
    if (c.b === "filter") clean += 12;
    if (c.t === "river") continue;
    const bank = Math.abs(x - riverX(y)) === 1;
    if (bank) { banks++; if (!c.b && (c.t === "wet" || (c.t === "native" && c.age >= 5))) covered++; }
    if (c.b === "mine") dirt += 24; else if (c.b === "claypit" && bank) dirt += 6;
    else if (c.b === "farm" && count(s, x, y, 1, (o) => o.t === "river")) dirt += 6;
    else if (c.t === "stump" || c.t === "scar") dirt += bank ? 4 : 0.6;
  }
  const bankCover = banks ? covered / banks : 0;
  const target = Math.max(5, Math.min(100, 62 + V.water + bankCover * 45 + clean - dirt - s.pop * 0.25));
  s.water = s.year === 0 ? target : s.water + (target - s.water) * 0.25;
  const net = largestNet(s); s.nets = net.cells;
  const depositLeft = depositMax ? deposit / depositMax : 1;
  s.stats = { ...s.stats, habitat, stock, old, bankCover, stumps, connected: net.hectares, depositLeft };
  const sp = s.species, base = (s.start && s.start.species) || sp;
  const eco = (s.start ? Math.min(1, habitat / (s.start.habitat * 1.35)) : 0.7) * 40 + s.water / 100 * 30 + (["otter", "lynx", "wood"].reduce((a, k) => a + Math.min(1, sp[k] / (base[k] * 1.6)), 0) / 3) * 30;
  s.stats.eco = Math.round(eco);
  /* abundance and variety of native wildlife, and how well the valley can take a knock */
  s.stats.life = sp.otter + sp.lynx + sp.wood + habitat * 13 / (s.k ? s.k.habitat : habitat || 1) + s.water / 8;
  let nativeN = 0, rows = 0; for (const c of s.cells) if (!c.b) { if (c.t === "native" && c.age >= 5) nativeN++; else if (c.t === "plant") rows++; }
  s.stats.resilience = Math.round(Math.max(0, Math.min(100, bankCover * 35 + (nativeN / Math.max(1, nativeN + rows)) * 20 + Math.min(1, net.hectares / (s.k ? s.k.join : 70)) * 25 + s.water / 100 * 20)));
  wellbeing(s);
}

export const capacity = (s) => ({
  otter: Math.max(0, (s.water - 35) / 65) * 16 * (0.55 + s.stats.bankCover * 0.9),
  lynx: Math.max(0, s.stats.connected - 12) / (s.k ? s.k.lynx : 5.2),
  wood: s.stats.old / (s.k ? s.k.wood : 8.5)
});

export const jobs = (s) => s.cells.reduce((a, c) => a + (c.b ? B[c.b].work : 0), 0);
export const housing = (s) => s.cells.reduce((a, c) => a + (c.b === "house" ? 6 : 0), 0);
export const workers = (s) => Math.round(s.pop * 0.8);

function wellbeing(s) {
  const home = Math.min(1, housing(s) / s.pop), j = jobs(s), w = workers(s), work = w ? Math.min(1, j / w) : 1, fed = s.stats.fed ?? 1;
  s.stats.home = home; s.stats.work = work; s.stats.jobs = j;
  s.stats.well = Math.round(Math.max(0, home * 35 + fed * 35 + work * 30 - (s.water < 40 ? 10 : 0)));
}

/* ---------- orders from the founder ---------- */
export function cost(s, type) {
  const d = B[type]; let coins = d.cost, imported = 0;
  for (const [k, n] of Object.entries(d.mat)) imported += Math.max(0, n - s.res[k]) * PRICE[k] * 2;
  return { coins: coins + Math.ceil(imported), imported: Math.ceil(imported) };
}
export function canBuild(s, x, y, type) { const c = s.cells[idx(x, y)]; return !c.b && B[type].on.includes(c.t); }
export function build(s, x, y, type) {
  if (!canBuild(s, x, y, type)) return "ground";
  const c = s.cells[idx(x, y)], price = cost(s, type); if (s.cash < price.coins) return "money";
  s.cash -= price.coins; for (const [k, n] of Object.entries(B[type].mat)) s.res[k] = Math.max(0, s.res[k] - n);
  c.ground = c.t; c.b = type; c.age = 0;
  if (type === "quarry") c.full = c.left = 180; if (type === "claypit") c.full = c.left = 200; if (type === "mine") c.full = c.left = 140;
  if (type === "camp") c.mode = "careful";
  measure(s); return "ok";
}
export function remove(s, x, y) {
  const c = s.cells[idx(x, y)]; if (!c.b || c.b === "hall" || s.cash < 15) return false; s.cash -= 15;
  const pit = c.b === "quarry" || c.b === "claypit" || c.b === "mine";
  c.t = c.b === "bridge" ? "road" : pit ? "scar" : "grass"; c.age = 0; delete c.b; delete c.left; delete c.full; delete c.mode; measure(s); return true;
}
export function plant(s, x, y, kind) {          // kind: native | plant | wet
  const c = s.cells[idx(x, y)]; if (c.b || !["grass", "stump", "scar"].includes(c.t)) return "ground";
  if (kind === "wet" && !count(s, x, y, 1, (o) => o.t === "river" || o.t === "wet")) return "water";
  const price = kind === "native" ? 18 : kind === "plant" ? 12 : 25; if (s.cash < price) return "money";
  s.cash -= price; c.was = c.t; c.t = kind; c.age = 0; c.planted = true; if (kind !== "wet") s.planted += TREES * 1.2; measure(s); return "ok";
}
export function setMode(s, x, y) { const c = s.cells[idx(x, y)]; if (c.b === "camp") c.mode = c.mode === "careful" ? "clear" : "careful"; }
export function protect(s, x, y) { const c = s.cells[idx(x, y)]; if (c.t === "native" || c.t === "wet") c.safe = !c.safe; return !!c.safe; }
export const reachable = (s, x, y, careful) => { const list = []; near(s, x, y, 3, (c, a, b) => { if (!c.b && !c.safe && (c.t === "native" || c.t === "plant") && c.age >= 20) list.push([Math.hypot(a - x, b - y), c, a, b]); }); return list.filter((q) => !(careful && q[1].irr)).sort((p, q) => (p[1].t === "plant" ? 0 : 1) - (q[1].t === "plant" ? 0 : 1) || p[0] - q[0]); };

/* ---------- one year ---------- */
function year(s, events) {
  const V = VALLEYS[s.level]; s.year++;
  const rnd = () => ((s.seed = (s.seed * 16807) % 2147483647) / 2147483647);
  const R = s.res, flow = { sales: 0, visitors: 0, taxes: 0, wages: 0, upkeep: 0, imports: 0 };
  const need = jobs(s), staff = need ? Math.min(1, workers(s) / need) : 1;
  const all = []; s.cells.forEach((c, i) => c.b && all.push([c, i % N, (i / N) | 0]));
  const has = (t) => all.filter(([c]) => c.b === t).length;
  const tools = has("smithy") && R.tools >= 0 ? 1.2 : 1;
  /* nature throws something at the valley now and then: a healthy one takes the knock */
  const shock = SHOCKS[s.year]; let dry = 1;
  if (shock) {
    const before = s.stats.resilience;
    if (shock === "flood") { const harm = Math.max(0, 1 - s.stats.bankCover * 1.5); const lost = Math.round(harm * 110); s.cash -= lost; events.push({ k: "flood", lost }); }
    if (shock === "drought") { const harm = Math.max(0, (80 - s.water) / 60); dry = 1 - Math.min(0.6, harm); events.push({ k: "drought", lost: Math.round((1 - dry) * 100) }); }
    if (shock === "fire") { let burnt = 0; s.cells.forEach((c) => { if (!c.b && c.t === "plant" && rnd() < 0.7) { c.t = "stump"; c.age = 0; burnt++; } else if (!c.b && c.t === "native" && !c.irr && c.age < 25 && rnd() < Math.max(0, (60 - before) / 400)) { c.t = "stump"; c.age = 0; burnt++; } }); events.push({ k: "fire", lost: burnt }); }
  }
  let certified = 0;
  for (const [c, x, y] of all) {
    flow.upkeep += B[c.b].up;
    if (c.b === "farm") { const pollen = count(s, x, y, 2, (o) => !o.b && (o.t === "wet" || (o.t === "native" && o.age >= 15))) >= 2; c.pollen = pollen; R.food += 11 * staff * tools * V.dry * dry * (pollen ? 1.3 : 1); }
    if (c.b === "quarry" || c.b === "claypit" || c.b === "mine") {
      const rate = c.b === "quarry" ? 5 : c.b === "claypit" ? 6 : 4, got = Math.min(c.left, rate * staff * tools); c.left -= got; R[c.b === "quarry" ? "stone" : c.b === "claypit" ? "clay" : "iron"] += got;
      if (c.left <= 0) { events.push({ k: "empty", x, y, b: c.b }); c.t = "scar"; delete c.b; delete c.left; delete c.full; }
    }
    if (c.b === "camp") {
      const trees = reachable(s, x, y, c.mode === "careful");
      if (c.mode === "careful") {
        if (trees.length) {
          const k = Math.min(1, trees.length / 5), [, o, a, b] = trees[0];
          if (o.t === "plant") { if (rnd() < 0.45) { o.age = 0; R.timber += 14 * staff; s.felled += TREES; s.planted += TREES * 1.2; events.push({ k: "fell", x: a, y: b }); } }
          else { const got = 5 * k * staff; R.timber += got; certified += got; s.felled += 20 * k; s.planted += 45 * k; }
        } else events.push({ k: "bare", x, y });
      } else {
        const take = trees.slice(0, rnd() < 0.5 ? 1 : 0);
        for (const [, o, a, b] of take) { if (o.irr) { o.irr = false; s.broken.push({ k: "ancient", year: s.year }); events.push({ k: "ancient", x: a, y: b }); } o.t = "stump"; o.age = 0; o.planted = false; R.timber += 26 * staff; s.felled += TREES; events.push({ k: "fell", x: a, y: b }); }
        if (!trees.length) events.push({ k: "bare", x, y });
      }
    }
  }
  /* workshops turn raw materials into things worth more */
  const make = (n, inputs, out) => { let k = n; for (const [r, per] of Object.entries(inputs)) k = Math.min(k, R[r] / per); if (k <= 0) return; for (const [r, per] of Object.entries(inputs)) R[r] -= k * per; R[out] += k; };
  make(has("sawmill") * 7 * staff, { timber: 1 }, "planks");
  make(has("brick") * 6 * staff, { clay: 1, timber: 0.2 }, "bricks");
  make(has("smithy") * 3 * staff, { iron: 1, timber: 0.5 }, "tools");
  /* eating */
  const eat = s.pop, own = Math.min(eat, R.food); R.food -= own; const buy = eat - own, paid = Math.min(buy, Math.max(0, s.cash + 40) / 4); flow.imports += paid * 4; s.stats.fed = eat ? (own + paid) / eat : 1; s.stats.ownFood = eat ? own / eat : 1;
  /* selling: the market buys what is above the town's own store */
  let room = has("market") ? has("market") * 34 * staff : 8; const half = has("market") ? 1 : 0.5;
  for (const k of ["tools", "bricks", "planks", "iron", "stone", "timber", "clay", "food"]) {
    const keep = k === "planks" ? 24 : k === "stone" || k === "bricks" ? 16 : k === "tools" ? 0 : k === "food" ? 6 : 8; const sell = Math.max(0, Math.min(room, R[k] - keep)); if (sell <= 0) continue;
    const green = (k === "timber" || k === "planks") && certified > 0 ? 1.35 : 1; R[k] -= sell; room -= sell; flow.sales += sell * PRICE[k] * half * green;
    R[k] = Math.min(R[k], 120);
  }
  /* visitors pay to see a living valley */
  const seen = Object.values(s.species).reduce((a, b) => a + b, 0);
  flow.visitors = Math.min(2, has("lodge")) * staff * (Math.max(0, s.stats.eco - 45) * 1.5 + seen * 0.6);
  flow.taxes = Math.min(s.pop, housing(s)) * 1.5;
  flow.wages = Math.min(workers(s), need) * 2.5;
  const net = flow.sales + flow.visitors + flow.taxes - flow.wages - flow.upkeep - flow.imports;
  s.cash = Math.round(s.cash + net); s.stats.net = net; s.stats.flow = flow; (s.stats.history ||= []).push(net); if (s.stats.history.length > 10) s.stats.history.shift();
  /* trees grow, seeds spread from old woods, stumps slowly green over */
  s.cells.forEach((c, i) => {
    if (c.b) return; const x = i % N, y = (i / N) | 0;
    if (c.t === "native" || c.t === "plant" || c.t === "wet") c.age++;
    else if (c.t === "stump" || c.t === "scar") { c.age++; if (c.age > 6 && count(s, x, y, 1, (o) => !o.b && o.t === "native" && o.age >= 25) >= 2 && rnd() < 0.05) { c.t = "native"; c.age = 0; s.planted += TREES; } else if (c.t === "stump" && c.age > 14) { c.t = "grass"; c.age = 0; } }
  });
  /* people move in when life is good */
  wellbeing(s);
  if (s.stats.well >= 62 && s.pop < housing(s)) s.grow += 0.85; else if (s.stats.well < 45) s.grow -= 0.6;
  while (s.grow >= 1) { s.pop++; s.grow--; } while (s.grow <= -1 && s.pop > 4) { s.pop--; s.grow++; }
  measure(s);
  /* wildlife follows what the land can carry: slow to return */
  const K = capacity(s);
  for (const k of Object.keys(s.species)) {
    const p = s.species[k], cap = K[k]; let q = p + (cap - p) * (cap > p ? 0.07 : 0.1);
    if (q < 0.6) q = cap > 2.5 ? 1 : 0;
    if (q === 0 && p > 0) s.broken.push({ k: k, year: s.year });
    s.species[k] = Math.min(24, q);
    if (Math.floor(q) > Math.floor(p)) events.push({ k: "born", sp: k });
    if (Math.round(q) < Math.round(p)) events.push({ k: "lost", sp: k });
  }
}

export function advance(s, n = STEP) { const events = []; for (let i = 0; i < n && s.year < YEARS; i++) year(s, events); return events; }

/* ---------- the reckoning: seven signs of nature, then economy, community and nature together ---------- */
export const SHOCKS = { 14: "flood", 27: "drought", 39: "fire" };
export const INDICATORS = ["vegetation", "biodiversity", "threatened", "connectivity", "water", "resources", "resilience"];
/* each sign: [value at year 0, value now, met?] */
export function indicators(s) {
  const st = s.start, t = s.stats, sp = Object.keys(st.species), up = sp.filter((k) => Math.round(s.species[k]) >= Math.round(st.species[k])).length;
  return {
    vegetation: [st.habitat, t.habitat, t.habitat >= st.habitat + 20],
    biodiversity: [st.life, t.life, t.life >= st.life * 1.12],
    threatened: [sp.length, up, up === sp.length],
    connectivity: [st.connected, t.connected, t.connected >= st.connected + 3],
    water: [st.water, s.water, s.water >= st.water + 1],
    resources: [st.stock, t.stock, t.stock >= st.stock * 0.92 && t.depositLeft >= 0.25],
    resilience: [st.resilience, t.resilience, t.resilience >= st.resilience + 2]
  };
}
export function seals(s) {
  const h = s.stats.history || [], avg = h.length ? h.reduce((a, b) => a + b, 0) / h.length : 0, ind = indicators(s);
  return {
    money: s.cash > 0 && avg > 0,
    people: s.pop >= 26 && s.stats.well >= 70,
    nature: !s.broken.length && Object.values(ind).every((v) => v[2])
  };
}
/* no win unless all three together. More stars for a bigger gain for nature */
export function stars(s) {
  if (!Object.values(seals(s)).every(Boolean)) return 0;
  const i = indicators(s), big = i.vegetation[1] >= i.vegetation[0] + 30, thriving = Object.keys(s.species).every((k) => s.species[k] >= s.start.species[k] * 1.4) && s.water >= 80;
  return 1 + (big ? 1 : 0) + (thriving ? 1 : 0);
}
/* what the player has done under each conservation principle */
export function principles(s) {
  const n = (f) => s.cells.filter(f).length;
  return {
    avoid: n((c) => c.safe),
    minimise: n((c) => (c.b === "camp" && c.mode === "careful") || c.b === "filter"),
    restore: n((c) => c.planted && (c.t === "wet" || c.ground === "stump" || c.was === "stump" || c.was === "scar") && !c.b),
    compensate: Math.round(s.planted / 100 - s.felled / 100),
    enhance: Math.max(0, Math.round(s.stats.habitat - s.start.habitat))
  };
}
export const prosperity = (s) => Math.round(Math.max(0, Math.min(100, 50 + (s.stats.net || 0) * 0.6 + Math.min(20, s.cash / 40) - (s.cash < 0 ? 40 : 0))));
