/* Golazo Global Cup: the rules with no graphics. Teams, ball physics, keeper, the match director and the maths stops.
   Pure functions, tested with `node games/golazo-cup/test.mjs`.
   Set-piece frame: x = metres to the shooter's right of the goal centre, y = height, z = distance from the goal line. */

export const BALL = { m: 0.43, r: 0.11 };
export const GOAL = { w: 7.32, h: 2.44 };
export const WALL_AT = 9.15, WALL_H = 1.85, JUMP = 0.45, G = 9.81;

/* rating = game strength, in the order Diego asked: Spain, Germany, France, Argentina, Brazil first */
const T = (id, en, es, rating, kit, trim, shorts, flag, look, names) => ({ id, en, es, rating, kit, trim, shorts, flag, look, names: names.split("|") });
export const TEAMS = [
  T("ESP", "Spain", "España", 96, "#f4ecd2", "#8c1f2f", "#1d2a4d", ["h", "#c60b1e", "#ffc400", "#ffc400", "#c60b1e"], "med", "Simón|Porro|Cubarsí|Laporte|Cucurella|Zubimendi|Pedri|Fabián|Merino|Oyarzabal|Yamal"),
  T("GER", "Germany", "Alemania", 93, "#14563f", "#e9e4d2", "#f2f2f2", ["h", "#111111", "#dd0000", "#ffce00"], "fair", "ter Stegen|Mittelstädt|Tah|Schlotterbeck|Brown|Kimmich|Pavlović|Nmecha|Wirtz|Füllkrug|Havertz"),
  T("FRA", "France", "Francia", 92, "#eef1f6", "#c8334a", "#eef1f6", ["v", "#0055a4", "#ffffff", "#ef4135"], "mix", "Maignan|Gusto|Upamecano|Konaté|Truffert|Camavinga|Zaïre-Emery|Rabiot|Cherki|Barcola|Mbappé"),
  T("ARG", "Argentina", "Argentina", 91, "#3b2a78", "#e9d27a", "#2a1f5a", ["h", "#74acdf", "#ffffff", "#74acdf"], "med", "Martínez|Montiel|Balerdi|Lisandro|Tagliafico|Palacios|Enzo|Mac Allister|Nico Paz|Almada|Alvarez"),
  T("BRA", "Brazil", "Brasil", 90, "#1c49b8", "#ffd617", "#ffffff", ["d", "#009c3b", "#ffdf00", "#002776"], "mix", "Bento|Vanderson|Gabriel|Vitor Reis|Douglas Santos|Bruno G.|João Gomes|Andrey Santos|Estêvão|Raphinha|Vini Jr"),
  T("ENG", "England", "Inglaterra", 87, "#b3172f", "#ffffff", "#ffffff", ["x", "#ffffff", "#ce1124"], "mix", "Pickford|Alexander-Arnold|Konsa|Quansah|Hall|Rice|Anderson|Bellingham|Rogers|Gordon|Kane"),
  T("POR", "Portugal", "Portugal", 86, "#e9efe9", "#0b6b4a", "#e9efe9", ["v", "#046a38", "#da291c", "#da291c"], "med", "Diogo Costa|Cancelo|Inácio|A. Silva|Dalot|Rúben Neves|Vitinha|João Neves|B. Fernandes|G. Ramos|João Félix"),
  T("URU", "Uruguay", "Uruguay", 83, "#f4f4f4", "#3b7fd1", "#f4f4f4", ["h", "#ffffff", "#0038a8", "#ffffff", "#0038a8"], "med", "Mele|Varela|Giménez|Araújo|Olivera|Bentancur|Valverde|De Arrascaeta|De la Cruz|Pellistri|Núñez"),
  T("ECU", "Ecuador", "Ecuador", 80, "#14306e", "#ffdd00", "#14306e", ["h", "#ffd100", "#ffd100", "#0072ce", "#ef3340"], "mix", "Galíndez|Preciado|Pacho|Hincapié|Estupiñán|Caicedo|Páez|Sarmiento|Vite|Rodríguez|Yeboah"),
  T("JPN", "Japan", "Japón", 80, "#f2f2ee", "#1b2a6b", "#f2f2ee", ["o", "#ffffff", "#bc002d"], "east", "Suzuki|Sugawara|Itakura|H. Ito|Seko|Tanaka|Doan|Minamino|Kubo|Maeda|J. Ito"),
  T("USA", "United States", "Estados Unidos", 79, "#16213f", "#c8334a", "#16213f", ["h", "#b22234", "#ffffff", "#3c3b6e", "#ffffff", "#b22234"], "mix", "Freese|Dest|Richards|Ream|Robinson|Adams|McKennie|Tillman|Reyna|Balogun|Pulisic"),
  T("MEX", "Mexico", "México", 78, "#f3efe4", "#8a1f3c", "#8a1f3c", ["v", "#006847", "#ffffff", "#ce1126"], "med", "Rangel|Reyes|Montes|Vásquez|Gallardo|Romo|Lira|Mora|Vega|Quiñones|Giménez"),
  T("KOR", "South Korea", "Corea del Sur", 76, "#e8ebf2", "#1d1d2b", "#1d1d2b", ["o", "#ffffff", "#cd2e3a"], "east", "Kim S.G.|Seol Y.W.|Kim Min-jae|Lee H.B.|Lee M.J.|Hwang I.B.|Lee J.S.|Hwang H.C.|Lee Kang-in|Oh H.G.|Son"),
  T("PAR", "Paraguay", "Paraguay", 74, "#1b3f8f", "#ffffff", "#1b3f8f", ["h", "#d52b1e", "#ffffff", "#0038a8"], "med", "Gill|Cáceres|Gómez|Alderete|Alonso|Villasanti|Diego Gómez|Bobadilla|Almirón|Caballero|Enciso"),
  T("AUS", "Australia", "Australia", 73, "#0f3b32", "#ffcd00", "#0f3b32", ["o", "#012169", "#ffffff"], "fair", "Beach|Italiano|Souttar|Circati|Behich|Metcalfe|Okon-Engstler|McGree|Arzani|Yengi|Irankunda"),
  T("CRC", "Costa Rica", "Costa Rica", 68, "#f4f4f4", "#ce1126", "#002b7f", ["h", "#002b7f", "#ffffff", "#ce1126", "#ffffff", "#002b7f"], "med", "Sequeira|Quirós|Mitchell|Faerrón|Salazar|Galo|C. Mora|Núñez|Zamora|Alcócer|Ugalde"),
  T("QAT", "Qatar", "Catar", 63, "#f4f1ea", "#8a1538", "#f4f1ea", ["v", "#ffffff", "#8a1538", "#8a1538"], "gulf", "Barsham|Pedro Miguel|Khoukhi|Salman|Homam|Hatem|Boudiaf|Madibo|Al-Haydos|Almoez Ali|Afif"),
  T("UAE", "United Arab Emirates", "Emiratos Árabes", 60, "#20242b", "#c8334a", "#20242b", ["h", "#00732f", "#ffffff", "#000000"], "gulf", "Eisa|Al Hammadi|Khaled|Meloni|Zayed|Harib|Al-Ghassani|N. Giménez|Fábio Lima|Sultan Adil|Ali Saleh"),
  T("NZL", "New Zealand", "Nueva Zelanda", 58, "#17181c", "#ffffff", "#17181c", ["o", "#00247d", "#cc142b"], "fair", "Paulsen|Elliot|Boxall|Surman|De Vries|Garbett|Rufer|McCowatt|Bayliss|Randall|Wood"),
  T("CHN", "China", "China", 56, "#f2f0ea", "#d6001c", "#f2f0ea", ["o", "#de2910", "#ffde00"], "east", "Yan Junling|Hu Hetao|Jiang S.L.|Browning|Liu Yang|Wu Xi|Wang S.Y.|Huang J.H.|Serginho|Lin L.M.|Zhang Y.N."),
  T("IDN", "Indonesia", "Indonesia", 52, "#f5f5f0", "#ce1126", "#0e5a43", ["h", "#ce1126", "#ffffff"], "sea", "Paes|Diks|Ridho|Baggott|Verdonk|Haye|Jenner|Pelupessy|Egy|Oratmangoen|Romeny"),
  T("PHI", "Philippines", "Filipinas", 50, "#f4f6fb", "#0038a8", "#0038a8", ["t", "#0038a8", "#ce1126", "#ffffff"], "sea", "Mendoza|Sato|Aguinaldo|Tabinas|Nyholm|Ott|Reyes|Rontini|Schneider|Gayoso|Kristensen"),
  T("IND", "India", "India", 48, "#f28c28", "#14306e", "#14306e", ["h", "#ff9933", "#ffffff", "#138808"], "south", "Kaith|Roshan|Mehtab|Akash|Abhishek|Thapa|Ashique|Sanan|Jithin|Liston|Manvir"),
];
/* Real home and away colours (checked against each team's Wikipedia kit, 2026-12-31), no crests or sponsors.
   [shirt, trim, shorts, socks, pattern?]. Patterns: v upright stripes, h hoops, band chest stripes */
const KITS = {
  ESP: [["d40b12", "ffc400", "0b1a5c", "d40b12"], ["f2efe4", "6a2335", "6a2335", "6a2335"]],
  GER: [["ffffff", "111111", "111111", "ffffff", ["band", "111111", "dd0000", "ffce00"]], ["0d1533", "5fd0d0", "241e76", "241e76"]],
  FRA: [["1d3f8f", "ffffff", "ffffff", "e1141f"], ["cdeadd", "1d3f8f", "cdeadd", "cdeadd"]],
  ARG: [["ffffff", "14182a", "ffffff", "ffffff", ["v", "75aadb"]], ["1b1e5a", "6f7bd8", "111133", "1b1e5a"]],
  BRA: [["ffe540", "0a8a3a", "2f66e0", "ffffff"], ["11183d", "3ad07a", "2a4a9f", "0f0f14"]],
  ENG: [["ffffff", "101250", "000040", "ffffff"], ["f01018", "ffffff", "000040", "f01018"]],
  POR: [["c4121f", "046a38", "a73737", "2d7f7b"], ["e9f7f4", "3fb8a8", "ffffff", "ffffff"]],
  URU: [["80bbff", "ffffff", "0a0216", "0a0216"], ["150a28", "7a6ad8", "0a0216", "0a0216"]],
  ECU: [["ffdb0b", "253167", "253167", "1a1a1a"], ["0d183b", "ffdb0b", "ffffff", "1a1a1a"]],
  JPN: [["0b1480", "ffffff", "ffffff", "0b1480"], ["ffffff", "14182a", "111111", "ffffff"]],
  USA: [["ffffff", "212d45", "212d45", "ffffff", ["h", "d4141c"]], ["121410", "b8202c", "0c0e0a", "0c0e0a"]],
  MEX: [["1f7a52", "ffffff", "ffffff", "d40d12"], ["f6f4ee", "6a1020", "0d392d", "ffffff"]],
  KOR: [["d20010", "ffffff", "101010", "d20010"], ["8f74cd", "ffffff", "8f74cd", "8f74cd"]],
  PAR: [["ffffff", "0038a8", "1420e0", "1420e0", ["v", "e01018"]], ["000060", "4fb3c8", "000060", "232532"]],
  AUS: [["ffc20e", "07563e", "07563e", "ffffff"], ["07563e", "f08a70", "07563e", "07563e"]],
  CRC: [["d8101c", "ffffff", "000066", "d8101c"], ["9cc6ee", "000066", "ffffff", "ffffff"]],
  QAT: [["7c202b", "ffffff", "7c202b", "7c202b"], ["f6f3ec", "7c202b", "ffffff", "7c202b"]],
  UAE: [["ffffff", "ba001d", "ba001d", "ffffff"], ["ba001d", "ffffff", "111111", "ba001d"]],
  NZL: [["ffffff", "111111", "ffffff", "ffffff"], ["101010", "ffffff", "101010", "101010"]],
  CHN: [["ee0c10", "ffde00", "ee0c10", "ee0c10"], ["ffe900", "ee0c10", "ffe900", "ffe900"]],
  IDN: [["e60a06", "ffffff", "e60a06", "e60a06"], ["ffffff", "e60a06", "ffffff", "ffffff"]],
  PHI: [["0044ff", "ffffff", "0044ff", "0044ff", ["band", "ffffff", "d4141c", "ffffff"]], ["ffffff", "0038a8", "ffffff", "ffffff"]],
  IND: [["00a9ff", "ffffff", "00a9ff", "00a9ff"], ["ff6607", "14306e", "ff6607", "ff6607"]],
};
const kitOf = ([kit, trim, shorts, socks, pat]) => ({ kit: "#" + kit, trim: "#" + trim, shorts: "#" + shorts, socks: "#" + socks, pat: pat ? [pat[0], ...pat.slice(1).map((c) => "#" + c)] : null });
for (const t of TEAMS) { const [home, away] = KITS[t.id].map(kitOf); Object.assign(t, home, { home, away }); }
/* how different two shirts look from the stands (stripes count as a blend of both colours) */
export function contrast(a, b) {
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const seen = (k) => (k.pat && k.pat[0] !== "band" ? rgb(k.kit).map((v, i) => (v + rgb(k.pat[1])[i]) / 2) : rgb(k.kit));
  return seen(a).reduce((s, v, i) => s + Math.abs(v - seen(b)[i]), 0);
}
/* you wear the kit you chose; the rival wears home unless the two would be confused */
export function matchKits(you, opp, choice = "home") {
  let mine = you[choice];
  if (Math.max(contrast(mine, opp.home), contrast(mine, opp.away)) < 150) mine = you[choice === "home" ? "away" : "home"]; /* neither rival shirt would do, so you change */
  const h = contrast(mine, opp.home), a = contrast(mine, opp.away);
  return { you: mine, opp: h >= 170 || h >= a ? opp.home : opp.away };
}
/* first colour that nobody else is wearing, for keepers and the referee */
export const spare = (options, worn) => options.find((c) => worn.every((w) => contrast({ kit: c }, w) >= 170)) || options[0];

export const team = (id) => TEAMS.find((t) => t.id === id);

export function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (r, a) => a[Math.floor(r() * a.length)];

/* ---------- tournament ---------- */
export const ROUNDS = [{ en: "Round of 16", es: "Octavos de final" }, { en: "Quarter-final", es: "Cuartos de final" }, { en: "Semi-final", es: "Semifinal" }, { en: "Final", es: "Final" }];
export function newCup(youId, rng) {
  const others = TEAMS.filter((t) => t.id !== youId).map((t) => [rng() + t.rating / 250, t.id]).sort((a, b) => b[0] - a[0]).slice(0, 15).map((x) => x[1]);
  for (let i = others.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [others[i], others[j]] = [others[j], others[i]]; }
  return { you: youId, round: 0, alive: [youId, ...others], beaten: [] };
}
export const opponentOf = (cup) => cup.alive[1];
/* you won: play the other ties (stronger teams usually go through) and draw the next round */
export function advance(cup, rng) {
  const next = [cup.you];
  for (let i = 2; i < cup.alive.length; i += 2) { const a = team(cup.alive[i]), b = team(cup.alive[i + 1]); next.push(rng() < 0.5 + (a.rating - b.rating) / 50 ? a.id : b.id); }
  const rest = next.slice(1);
  for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
  return { you: cup.you, round: cup.round + 1, alive: [cup.you, ...rest], beaten: [...cup.beaten, cup.alive[1]] };
}

/* ---------- ball ---------- */
/* aim = the point on the goal plane the launch direction points at. Gravity then pulls the ball below it. */
export function launch(dist, x0, speed, aimX, aimY, curve = 0) {
  const dx = aimX - x0, flat = Math.hypot(dx, dist), az = Math.atan2(dx, dist), el = Math.atan2(aimY - BALL.r, flat);
  return { speed, az, el, curve, x0, dist };
}
export function flight(s) {
  const dt = 1 / 240; let x = s.x0, y = BALL.r, z = s.dist, t = 0, az = s.az;
  let vh = s.speed * Math.cos(s.el), vy = s.speed * Math.sin(s.el);
  const pts = [{ t, x, y, z, v: s.speed }];
  while (t < 4 && z > -1.6 && vh > 1) {
    const v = Math.hypot(vh, vy), drag = 0.011 * v;
    vh -= drag * vh * dt; vy -= (G + drag * vy) * dt;
    az += s.curve * 0.3 * dt; /* spin turns the direction of the velocity, not its size */
    x += vh * Math.sin(az) * dt; z -= vh * Math.cos(az) * dt; y += vy * dt; t += dt;
    if (y < BALL.r) { y = BALL.r; if (vy < -1.5) { vy = -vy * 0.55; vh *= 0.85; } else { vy = 0; vh -= 2.2 * dt; } }
    pts.push({ t, x, y, z, v: Math.hypot(vh, vy) });
  }
  return pts;
}
export const at = (pts, z) => { for (let i = 1; i < pts.length; i++) if (pts[i].z <= z) return pts[i]; return null; };
export function wallSpan(dist, x0, n) {
  /* the wall stands on the line from the ball to the near post */
  const side = x0 >= 0 ? 1 : -1, k = WALL_AT / dist, cx = x0 + (side * 2.6 - x0) * k;
  return { z: dist - WALL_AT, cx, half: (n * 0.55) / 2 };
}
export const energy = (v) => 0.5 * BALL.m * v * v;
export const scatter = (speed, rng) => (rng() - 0.5) * 2 * (0.1 + 1.7 * Math.pow(Math.max(0, speed - 24) / 11, 2)) * (Math.PI / 180);

/* result of a shot: goal | wall | save | post | wide | over | short */
export function judge(shot, { wall = 0, keeper, penalty = false }) {
  const pts = flight(shot);
  if (wall) {
    const w = wallSpan(shot.dist, shot.x0, wall), p = at(pts, w.z);
    if (p && Math.abs(p.x - w.cx) < w.half + BALL.r && p.y < WALL_H + JUMP) return { res: "wall", pts, hit: p };
  }
  const p = at(pts, 0);
  if (!p || (p.y <= BALL.r + 0.01 && p.v < 8)) return { res: "short", pts, hit: p || pts[pts.length - 1] };
  const ax = Math.abs(p.x), half = GOAL.w / 2;
  if (Math.abs(ax - half) < 0.19 && p.y < GOAL.h + 0.14) return { res: "post", pts, hit: p };
  if (Math.abs(p.y - GOAL.h) < 0.17 && ax < half) return { res: "post", pts, hit: p };
  if (ax > half) return { res: "wide", pts, hit: p };
  if (p.y > GOAL.h) return { res: "over", pts, hit: p };
  /* a man can only stretch so far, however long the ball takes */
  let reach = Math.min(3.2, 0.85 + keeper.dive * Math.max(0, p.t - keeper.react)), needs;
  if (penalty && keeper.guess && Math.sign(p.x) !== keeper.guess && Math.abs(p.x) > 0.9) reach = 0.7;
  const d = Math.hypot(p.x - keeper.x, (p.y - 1.1) * 1.1);
  needs = keeper.react + Math.max(0, d - 0.85) / keeper.dive;
  return { res: d < reach ? "save" : "goal", pts, hit: p, needs, time: p.t };
}
export function keeperFor(rating, round, penalty, kind, rng) {
  const skill = clamp((rating - 48) / 48, 0, 1) * 0.6 + round * 0.05 + (kind ? -0.16 : 0.08);
  return penalty
    ? { x: 0, react: 0.27 - 0.06 * skill, dive: 4 + 1.6 * skill, guess: rng() < 0.5 ? -1 : 1 }
    : { x: 0, react: 0.52 - 0.14 * skill, dive: 3.4 + 1.6 * skill };
}

/* ---------- match director: keeps games tight and thrilling ---------- */
export function newMatch(youId, oppId, round, rng) {
  const you = team(youId), opp = team(oppId);
  /* about 6 matches in 10 lean your way, more if you are much stronger */
  const kind = rng() < clamp(0.62 + (you.rating - opp.rating) * 0.006, 0.4, 0.9);
  return { you, opp, round, kind, comfort: kind && rng() < 0.14, goals: { you: 0, opp: 0 }, men: { you: 11, opp: 11 }, period: 0, log: [] };
}
/* 45 minutes of football in 30 seconds */
export const PERIODS = [
  { from: 0, to: 45, secs: 30, stop: [2, 3] }, { from: 45, to: 90, secs: 30, stop: [5, 9] },
  { from: 90, to: 105, secs: 10, stop: [1, 2] }, { from: 105, to: 120, secs: 10, stop: [1, 3] },
];
/* handballs: what the arm was doing, how far away and how fast the ball was. "hot" ones can go either way */
export const HANDS = [
  { id: "wide", arm: "out", metres: 10, speed: 20, pen: true, why: ["Arm out wide, with time to move it.", "Brazo muy abierto, y tuvo tiempo de quitarlo."] },
  { id: "high", arm: "high", metres: 8, speed: 16, pen: true, why: ["The arm was above the shoulder.", "El brazo estaba por encima del hombro."] },
  { id: "body", arm: "in", metres: 6, speed: 18, pen: false, why: ["The arm was tight against the body.", "El brazo iba pegado al cuerpo."] },
  { id: "close", arm: "out", metres: 2, speed: 20, hot: true, why: ["Arm out, but no time to move it.", "Brazo abierto, pero sin tiempo de quitarlo."] },
  { id: "half", arm: "half", metres: 4, speed: 20, hot: true, why: ["Arm a little away from the body.", "El brazo algo separado del cuerpo."] },
];
export function handball(rng, side) {
  const h = HANDS[Math.floor(rng() * HANDS.length)], pen = h.hot ? rng() < 0.5 : h.pen;
  /* what the referee gives on the pitch, before looking again */
  return { k: "hand", side, id: h.id, pen, first: rng() < (h.hot ? 0.5 : 0.35) ? !pen : pen };
}
/* ---------- open play you take part in ---------- */
export const PASSES = ["through", "cross", "cutback", "onetwo", "long", "flick"];
export const HIGH_PASS = ["cross", "long"];
export const DRIBBLES = ["none", "stepover", "inside", "nutmeg", "roulette", "burst", "sombrero"];
export const finishesFor = (pass) => (HIGH_PASS.includes(pass) ? ["header", "volley", "bicycle", "diving"] : ["place", "power", "curl", "chip", "round", "megs", "backheel"]);
/* a marked man may lose the pass */
export const cutOut = (open) => (open <= 1 ? 0.35 : open === 2 ? 0.15 : 0);
/* keeper: line | rush | left | right. zone: x -1 0 1 as you see it, high true/false */
export function finishResult(m, { finish, zone, speed, keeper, open, dist }, rng) {
  const lean = keeper === "left" ? -1 : keeper === "right" ? 1 : 0, rush = keeper === "rush";
  let p = 0.66 + (m.kind ? 0.08 : 0) - m.round * 0.03 + (open - 3) * 0.04 - Math.max(0, dist - 12) * 0.012 + (11 - m.men.opp) * 0.06 - (11 - m.men.you) * 0.05;
  if (finish === "chip" || finish === "round") p += rush ? 0.22 : -0.28;
  else if (rush) p -= finish === "megs" ? -0.08 : 0.12;
  else if (finish === "megs") p -= 0.18;
  if (finish === "bicycle") p -= 0.12; if (finish === "backheel") p -= 0.15; if (finish === "header") p += 0.04;
  if (finish !== "megs" && finish !== "round") p += lean ? (zone.x === -lean ? 0.18 : zone.x === lean ? -0.32 : -0.08) : zone.x === 0 ? -0.22 : 0.06;
  p += (speed - 24) * 0.012;
  /* the harder you hit it, the easier it is to miss the goal altogether */
  const miss = speed >= 32 ? 0.16 : speed >= 24 ? 0.06 : 0.02;
  if (rng() < miss) return zone.high ? "over" : "wide";
  if (rng() < clamp(p, 0.1, 0.94)) return "goal";
  return rng() < 0.18 ? "post" : "save";
}
export function theirFinish(m, pass, rng) {
  const finish = pick(rng, finishesFor(pass)), x = finish === "megs" ? 0 : pick(rng, [-1, -1, 1, 1, 0]), high = rng() < 0.35 && finish !== "megs" && finish !== "round";
  return { finish, x, high, speed: finish === "chip" ? 16 : pick(rng, [20, 24, 28]), tell: rng() < (m.kind ? 0.9 : 0.75) ? x : pick(rng, [-1, 0, 1].filter((v) => v !== x)), lofty: finish === "chip" && rng() < 0.85 };
}
/* move: "rush" or {x, high} */
export function saveChance(m, shot, move) {
  const help = (m.kind ? 0.06 : 0) - m.round * 0.02;
  if (move === "rush") return shot.finish === "chip" ? 0.08 : (shot.finish === "round" ? 0.45 : 0.72) + help;
  if (move.x !== shot.x) return 0; /* the wrong side never saves it */
  if (shot.finish === "chip") return move.high ? 0.85 : 0.4;
  return (move.high === shot.high ? 0.92 : 0.68) + help;
}

export function periodPlan(m, rng) {
  const P = PERIODS[m.period], stop = P.stop[0] + Math.floor(rng() * (P.stop[1] - P.stop[0] + 1)), j = () => Math.floor(rng() * 4);
  const s = m.period === 0 ? [[8 + j(), "chance"], [16 + j(), "us"], [24 + j(), "maths"], [32 + j(), rng() < 0.5 ? "them" : "swing"], [39 + j(), "theirchance"]]
    : m.period === 1 ? [[49 + j(), "maths"], [55 + j(), "them"], [63 + j(), "chance"], [72 + j(), "theirchance"], [78 + j(), "swing"], [84 + j(), "offside"], [90 + stop - 1, "last"]]
    : [[P.from + 6 + j(), m.period === 2 ? "us" : "them"], ...(m.period === 2 ? [[P.from + 11, "maths"]] : []), [P.to, "swing"]];
  /* a shout for handball now and then */
  if (m.period < 2 && rng() < 0.45) s.splice(s.findIndex(([min]) => min > (m.period ? 66 : 38) + 3) >>> 0, 0, [(m.period ? 66 : 38) + j(), "hand"]);
  return { stop, end: P.to + stop, slots: s.map(([min, kind]) => ({ min, kind })) };
}
const ourKick = (m, rng, pen) => (pen ? { k: "pen", side: "you" } : { k: "fk", side: "you", dist: 18 + Math.floor(rng() * 9), x: Math.round((rng() * 24 - 12) * 2) / 2 });
const theirKick = (m, rng, pen) => (pen ? { k: "pen", side: "opp" } : { k: "fk", side: "opp", dist: 19 + Math.floor(rng() * 7), x: Math.round((rng() * 20 - 10) * 2) / 2 });
const theirRun = () => ({ k: "attack", side: "opp" });
const ourRun = () => ({ k: "attack", side: "you" }); /* a goal from open play, no foul needed */
const red = (side) => ({ k: "card", side, colour: "red" });
/* what happens when the whistle goes: a list of events for this slot */
/* a bad foul can cost a player: theirs more often than yours */
export function decide(m, slot, rng) {
  const events = plan(m, slot, rng), kick = events.find((e) => e.k === "fk" || e.k === "pen");
  if (kick && !events.some((e) => e.colour === "red")) {
    const side = kick.side === "you" ? "opp" : "you";
    if (m.men[side] > 9 && rng() < (side === "opp" ? 0.34 : 0.15) * (kick.k === "pen" ? 1.5 : 1)) return [{ k: "card", side, colour: "red" }, ...events.filter((e) => e.k !== "card")];
  }
  return events;
}
/* a second ball in the area after a block: how often the attacker scores from it */
export const reboundChance = (m, side) => (side === "you" ? (m.kind ? 0.28 : 0.12) : m.kind ? 0.08 : 0.18);
function plan(m, slot, rng) {
  const d = m.goals.you - m.goals.opp, late = slot.min >= 70;
  if (slot.kind === "maths") return [{ k: "maths" }];
  if (slot.kind === "chance") return [ourRun()];
  if (slot.kind === "theirchance") return [theirRun()];
  /* the biggest goal there could be: the side that is behind levels, or a level match gets a "winner" */
  if (slot.kind === "offside") return [{ k: "offside", side: d < 0 ? "you" : d > 0 ? "opp" : rng() < 0.5 ? "you" : "opp" }];
  if (slot.kind === "hand") return [handball(rng, rng() < 0.5 ? "you" : "opp")];
  if (slot.kind === "us") return [rng() < 0.4 ? ourRun() : ourKick(m, rng, rng() < (m.kind ? 0.5 : 0.18))];
  if (slot.kind === "them" && m.comfort) return [ourKick(m, rng, rng() < 0.45)];
  if (slot.kind === "them") {
    const out = rng() < 0.3 ? [{ k: "card", side: "you", colour: "yellow" }] : [];
    return [...out, rng() < 0.7 ? theirKick(m, rng, false) : theirRun()];
  }
  if (m.comfort) return slot.kind === "last" ? [] : [rng() < 0.75 ? ourKick(m, rng, false) : theirKick(m, rng, false)];
  if (d >= 2) return m.men.you > 9 ? [red("you"), rng() < 0.5 ? theirRun() : theirKick(m, rng, rng() < 0.5)] : [theirRun()];
  if (d === 1) {
    if (!late) return [rng() < 0.5 ? ourKick(m, rng, false) : theirKick(m, rng, false)];
    if (!m.kind) return [rng() < 0.45 ? theirKick(m, rng, true) : theirRun()];
    return rng() < 0.4 ? [theirKick(m, rng, false)] : [];
  }
  if (d === 0) {
    if (slot.kind === "last") return m.kind ? [ourKick(m, rng, rng() < 0.55)] : [theirRun()];
    return [m.kind ? (rng() < 0.35 ? ourRun() : ourKick(m, rng, late && rng() < 0.3)) : rng() < 0.55 ? theirRun() : theirKick(m, rng, false)];
  }
  const out = m.men.opp > 9 && late && rng() < (m.kind ? 0.6 : 0.2) ? [red("opp")] : [];
  return [...out, ourKick(m, rng, m.kind ? late && rng() < 0.55 : rng() < 0.12)];
}
/* chance that an open-play or passed-free-kick attack of theirs ends in a goal */
export function attackChance(m, wall = 0) {
  let p = 0.27 + (m.opp.rating - m.you.rating) * 0.004 + (11 - m.men.you) * 0.11 - (11 - m.men.opp) * 0.1 + (m.kind ? -0.14 : 0.16);
  if (wall >= 5) p = 0.56 + (wall - 5) * 0.14 + (m.kind ? -0.06 : 0.08);
  return clamp(p, 0.08, 0.92);
}
/* chance that one of your open-play attacks ends in a goal */
export const runChance = (m) => clamp(0.62 + (m.you.rating - m.opp.rating) * 0.004 + (11 - m.men.opp) * 0.11 - (11 - m.men.you) * 0.1 + (m.kind ? 0.14 : -0.14), 0.08, 0.85);
/* their direct free kick: how likely it beats your wall of n */
export const directChance = (m, n) => clamp([0, 0.48, 0.34, 0.22, 0.15][Math.min(4, n)] + (m.opp.rating - m.you.rating) * 0.003 + (m.kind ? -0.08 : 0.1), 0.06, 0.8);
/* a real, physical shot that ends the way the director rolled it */
export function theirShot(dist, x0, wall, keeper, wantGoal, penalty, rng) {
  /* a miss of theirs often rattles the frame */
  const wood = !wantGoal && rng() < 0.3;
  let last = null, miss = null;
  for (let i = 0; i < 1500; i++) {
    const s = launch(dist, x0, penalty ? 21 + rng() * 9 : 22 + rng() * 10, rng() * 9 - 4.5, penalty ? rng() * 3.4 : 2 + rng() * 6, penalty ? 0 : rng() * 1.6 - 0.8);
    const r = judge(s, { wall, keeper, penalty }); r.shot = s;
    const near = r.res === "save" || r.res === "wall" || r.res === "post" || r.res === "over";
    if (wantGoal ? r.res === "goal" : wood ? r.res === "post" : near) return r;
    if (!wantGoal && near) { miss = miss || r; if (wood && i > 1200) return miss; }
    last = r;
  }
  return miss || last;
}
/* 6 zones: side -1 0 1, high true/false. Dive the right way to save. */
export const penaltySaved = (shot, dive) => shot.side === dive.side && (shot.high === dive.high || shot.side === 0 || !dive.high);
export function theirPenalty(m, rng) {
  const side = pick(rng, [-1, -1, 1, 1, 0]), high = rng() < 0.3, speed = 22 + Math.floor(rng() * 8);
  return { side, high, speed, tell: rng() < (m.kind ? 0.85 : 0.55) ? side : pick(rng, [-1, 0, 1].filter((s) => s !== side)) };
}
export function shootoutOver(a, b, ka, kb) {
  const left = (k) => Math.max(0, 5 - k);
  if (a > b + left(kb) || b > a + left(ka)) return true;
  return ka >= 5 && ka === kb && a !== b;
}

/* ---------- maths stops: the answer is typed, never picked ---------- */
/* the pitch as a maths problem: round whole numbers only, so a child can do each one in their head or on paper */
export const PITCH = [
  { id: "box", half: 0, answer: 600, unit: "m²", q: ["The penalty area is a rectangle about 40 metres wide and 15 metres deep. What is its area?", "El área de penalti es un rectángulo de unos 40 metros de ancho y 15 de fondo. ¿Cuál es su área?"], rule: ["area = width × depth", "área = ancho × fondo"], how: "40 × 15 = 600 m²" },
  { id: "goalbox", half: 0, answer: 100, unit: "m²", q: ["The small goal box is about 20 metres wide and 5 metres deep. What is its area?", "El área pequeña mide unos 20 metros de ancho y 5 de fondo. ¿Cuál es su área?"], rule: ["area = width × depth", "área = ancho × fondo"], how: "20 × 5 = 100 m²" },
  { id: "mouth", half: 0, answer: 14, unit: "m²", q: ["The goal is about 7 metres wide and 2 metres high. What is the area of the goal?", "La portería mide unos 7 metros de ancho y 2 de alto. ¿Cuál es el área de la portería?"], rule: ["area = width × height", "área = ancho × alto"], how: "7 × 2 = 14 m²" },
  { id: "frame", half: 0, answer: 11, unit: "m", q: ["Each post is about 2 metres and the crossbar is about 7 metres. How long are both posts and the bar together?", "Cada poste mide unos 2 metros y el larguero unos 7. ¿Cuánto miden juntos los dos postes y el larguero?"], rule: ["post + bar + post", "poste + larguero + poste"], how: "2 + 7 + 2 = 11 m" },
  { id: "half", half: 1, answer: 3500, unit: "m²", q: ["One half of the pitch is about 70 metres wide and 50 metres long. What is its area?", "Media cancha mide unos 70 metros de ancho y 50 de largo. ¿Cuál es su área?"], rule: ["area = width × length", "área = ancho × largo"], how: "70 × 50 = 3500 m²" },
  { id: "pitch", half: 1, answer: 7000, unit: "m²", q: ["The whole pitch is about 100 metres long and 70 metres wide. What is its area?", "Toda la cancha mide unos 100 metros de largo y 70 de ancho. ¿Cuál es su área?"], rule: ["area = length × width", "área = largo × ancho"], how: "100 × 70 = 7000 m²" },
  { id: "circle", half: 1, answer: 18, unit: "m", q: ["The centre circle has a radius of about 9 metres. What is its diameter, all the way across?", "El círculo central tiene un radio de unos 9 metros. ¿Cuál es su diámetro, de lado a lado?"], rule: ["diameter = 2 × radius", "diámetro = 2 × radio"], how: "2 × 9 = 18 m" },
];
export function mathsStop(m, minute, round, rng, asked = []) {
  /* one question about the pitch in each half; extra time asks about the ball */
  if (m.period < 2) {
    const all = PITCH.filter((p) => p.half === m.period), fresh = all.filter((p) => !asked.includes(p.id));
    return { ...pick(rng, fresh.length ? fresh : all) };
  }
  const n = (a, b) => a + Math.floor(rng() * (b - a + 1));
  const list = [
    () => { const v = n(2, 6) * 5, t = n(1, 3); return { id: "speed", answer: v, unit: "m/s", q: [`The ball travels ${v * t} metres in ${t} seconds. What is its speed?`, `El balón recorre ${v * t} metros en ${t} segundos. ¿Cuál es su rapidez?`], how: `speed = distance ÷ time = ${v * t} ÷ ${t} = ${v} m/s` }; },
  ];
  if (round >= 1) list.push(() => { const v = n(2, 5) * 5, d = v * 2; return { id: "time", answer: 2, unit: "s", q: [`The goal is ${d} metres away and the ball moves at ${v} metres per second. How many seconds does it take?`, `La portería está a ${d} metros y el balón va a ${v} metros por segundo. ¿Cuántos segundos tarda?`], how: `time = distance ÷ speed = ${d} ÷ ${v} = 2 s` }; });
  if (round >= 2) list.push(() => { const v = n(1, 3) * 10; return { id: "ke", answer: (2 * v * v) / 2, unit: "J", q: [`A heavy training ball has a mass of 2 kilograms and moves at ${v} metres per second. What is its kinetic energy, half times mass times speed squared?`, `Un balón pesado tiene 2 kilos y va a ${v} metros por segundo. ¿Cuál es su energía cinética, un medio por masa por rapidez al cuadrado?`], how: `½ × 2 × ${v}² = ${v * v} J` }; });
  return pick(rng, list)();
}
