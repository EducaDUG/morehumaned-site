/* Trail Rider rules (pure). A motorbike trail with gorges. Before each gorge the rider picks up word pieces that float at two heights
   (ride through the low one, or JUMP for the high one). The right piece finishes the word and charges the turbo that clears the gorge.
   In the air you keep the bike level so you land on two wheels. A wrong piece means a splash, the answer, and another go. */
// pieces: [stem, right ending, wrong endings], shown with a cue. Learner language is the OTHER one from the interface.
export const SETS = {
  es: [ // interface in English, learning Spanish
    { rule: "-AR verbs: yo takes -o, tú takes -as.", items: [["yo habl", "o", "as", "a"], ["tú habl", "as", "o", "an"], ["yo cant", "o", "a", "as"], ["tú salt", "as", "o", "a"]] },
    { rule: "él and ella take -a. ellos take -an.", items: [["ella habl", "a", "o", "an"], ["ellos cant", "an", "a", "as"], ["él mir", "a", "as", "o"], ["ellas salt", "an", "o", "a"]] },
    { rule: "-ER verbs: -o, -es, -e, -en.", items: [["yo com", "o", "e", "es"], ["tú beb", "es", "as", "o"], ["ella corr", "e", "a", "en"], ["ellos le", "en", "an", "es"]] },
    { rule: "nosotros: -amos for -AR, -emos for -ER.", items: [["nosotros habl", "amos", "emos", "an"], ["nosotros com", "emos", "amos", "en"], ["nosotros cant", "amos", "as", "emos"], ["nosotros beb", "emos", "amos", "es"]] },
    { rule: "el goes with masculine words, la with feminine.", items: [["__ casa", "la", "el", "los"], ["__ perro", "el", "la", "las"], ["__ mesa", "la", "el", "los"], ["__ libro", "el", "la", "las"]] },
    { rule: "Plurals: add -s after a vowel, -es after a consonant.", items: [["gato", "s", "es", "n"], ["árbol", "es", "s", "as"], ["moto", "s", "es", "n"], ["flor", "es", "s", "as"]] },
  ],
  en: [ // interface in Spanish, learning English
    { rule: "Con he, she, it el verbo añade -s.", items: [["she run", "s", "ing", "ed"], ["he jump", "s", "ing", "ed"], ["it rain", "s", "ed", "ing"], ["she sing", "s", "ed", "ing"]] },
    { rule: "Terminados en ch, sh, o: añade -es.", items: [["he watch", "es", "s", "ing"], ["she go", "es", "s", "ed"], ["it wash", "es", "s", "ing"], ["he teach", "es", "s", "ed"]] },
    { rule: "Ahora mismo: am, is, are + -ing.", items: [["I am rid", "ing", "es", "ed"], ["we are play", "ing", "s", "ed"], ["he is read", "ing", "ed", "s"], ["they are swimm", "ing", "s", "ed"]] },
    { rule: "Pasado regular: añade -ed.", items: [["yesterday I walk", "ed", "s", "ing"], ["last week we play", "ed", "ing", "s"], ["yesterday she clean", "ed", "s", "ing"], ["last night he call", "ed", "ing", "s"]] },
    { rule: "Plurales: -s, o -es tras x, ch, sh.", items: [["two bike", "s", "es", "ing"], ["two box", "es", "s", "ed"], ["two car", "s", "es", "ed"], ["two brush", "es", "s", "ing"]] },
    { rule: "Comparar: corto + -er, superlativo + -est.", items: [["fast__ than me", "er", "est", "ed"], ["the tall__ of all", "est", "er", "ing"], ["cold__ than ice", "er", "est", "s"], ["the big__g of all", "est", "er", "s"]] },
  ],
};
export const LEVELS = [
  { set: 0, speed: 11, gaps: 3, choices: 2, show: true }, { set: 0, speed: 12, gaps: 4, choices: 3 }, { set: 1, speed: 12, gaps: 4, choices: 2, show: true },
  { set: 1, speed: 13.5, gaps: 5, choices: 3, mix: 1 }, { set: 2, speed: 13, gaps: 5, choices: 3, show: true }, { set: 3, speed: 14, gaps: 5, choices: 3, mix: 3 },
  { set: 4, speed: 15, gaps: 6, choices: 3, mix: 2 }, { set: 5, speed: 16, gaps: 7, choices: 3, mix: 5 },
];
export const SEG = 64, PICK = 10, GAP = 48, GRAV = 34, JUMP = 13, HIGH_Y = 2.6;
export function question(L, lang, i, rnd = Math.random) {
  const sets = SETS[lang], set = L.mix && i % 2 ? sets[Math.floor(rnd() * (L.set + 1))] : sets[L.set];
  const it = set.items[(i + (L.mix || 0)) % set.items.length], [stem, right, ...wrong] = it, opts = [right, ...wrong.slice(0, L.choices - 1)];
  // one piece after another along the trail: ground, high, ground. Ride into it, or jump to take or skip it
  const order = opts.map((o) => [rnd(), o]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
  const slots = [{ dx: 0, y: 0 }, { dx: 14, y: HIGH_Y }, { dx: 28, y: 0 }];
  return { stem, right, rule: set.rule, picks: order.map((o, k) => ({ text: o, ...slots[k], taken: false })) };
}
export function newRide(L, lang, rnd = Math.random) { const qs = []; for (let i = 0; i < L.gaps; i++) qs.push(question(L, lang, i, rnd)); return { x: 0, y: 0, vy: 0, tilt: 0, air: false, qs, i: 0, got: null, splashes: 0, wobbles: 0, coins: 0, t: 0, done: false, respawn: 0, turbo: false }; }
export const gapStart = (i) => i * SEG + GAP;
export function jump(s) { if (s.air || s.respawn > 0 || s.done) return false; s.vy = JUMP; s.air = true; return true; }
export function step(L, s, lean, dt) {
  const ev = []; if (s.done) return ev; s.t += dt;
  if (s.respawn > 0) { s.respawn -= dt; if (s.respawn <= 0) { s.x = s.i * SEG + 6; s.y = 0; s.vy = 0; s.tilt = 0; s.air = false; s.got = null; s.turbo = false; s.qs[s.i].picks.forEach((p) => (p.taken = false)); ev.push("retry"); } return ev; }
  const q = s.qs[s.i], base = s.i * SEG, g0 = gapStart(s.i), sp = L.speed * (s.turbo ? 1.45 : 1);
  const prev = s.x; s.x += sp * dt;
  if (s.air) { s.vy -= GRAV * dt; s.y += s.vy * dt; s.tilt += (lean * 2.4 - (s.vy > 0 ? -0.35 : 0.55)) * dt; }
  else s.tilt *= Math.pow(0.02, dt);
  if (q && !s.got) for (const p of q.picks) { const px = base + PICK + p.dx; if (!p.taken && prev < px + 0.9 && s.x >= px - 0.9 && Math.abs(s.y - p.y) < 1.3) { p.taken = true; s.got = p.text; ev.push(p.text === q.right ? "right" : "wrong"); break; } }
  if (q && !s.turbo && prev < g0 && s.x >= g0) { // lip of the gorge
    const ok = s.got === q.right; s.turbo = true; s.boost = ok; s.air = true; s.vy = ok ? (GRAV * (SEG - GAP + 3)) / (2 * L.speed * 1.45) : 5.5; s.y = Math.max(s.y, 0.1); s.tilt = 0.45; ev.push(ok ? "launch" : "weak");
  }
  if (s.turbo && s.y <= 0 && s.vy < 0) {
    if (!s.boost) { if (s.y < -6) { s.splashes++; s.respawn = 2.4; ev.push("splash"); } return ev; }
    s.y = 0; s.vy = 0; s.air = false; s.turbo = false; if (Math.abs(s.tilt) > 0.5) { s.wobbles++; ev.push("wobble"); } else { s.coins += 1; ev.push("clean"); } s.tilt = 0; s.got = null; s.i++;
  } else if (!s.turbo && s.y <= 0 && s.air) { s.y = 0; s.vy = 0; s.air = false; if (Math.abs(s.tilt) > 0.9) { s.wobbles++; ev.push("wobble"); } s.tilt = 0; }
  if (s.i >= s.qs.length && s.x >= s.qs.length * SEG + 12) { s.done = true; ev.push("finish"); }
  return ev;
}
export const stars = (s) => (s.splashes === 0 && s.wobbles <= 1 ? 3 : s.splashes <= 1 ? 2 : 1);
export function autoRide(L, lang) {
  const s = newRide(L, lang); let guard = 0;
  while (!s.done && guard++ < 40000) {
    const q = s.qs[s.i], p = q && q.picks.find((p) => p.text === q.right);
    if (p && !s.got && !s.air) { // apex over the high piece we want, or over any ground piece we want to skip
      for (const o of q.picks) { const d = s.i * SEG + PICK + o.dx - s.x, lead = (L.speed * JUMP) / GRAV; if (o.dx <= p.dx && (o === p ? p.y > 0 : o.y === 0) && d > 0 && d <= lead) jump(s); } }
    step(L, s, s.tilt < -0.05 ? 1 : s.tilt > 0.05 ? -1 : 0, 1 / 60);
  }
  return s;
}
