/* Las trajineras: row the canals of Xochimilco and find your friends with ser. Listen to a description and row to
   the right person, or shout one clue at a time ("Es alta.") and watch everyone it fits stand up. */
import { createGame } from "../../engine/pl-kit.js?v=9";
import { createMusic } from "../../engine/pl-music.js?v=4";
import { stage3d, keys } from "../../engine/pl-3d.js?v=1";
import { createSpeaker, chooseVariant, variantChip, chosen, getVariant, onVariant } from "../../engine/es-kit.js?v=6";
import { softShadows, glow } from "../../engine/pl-detail.js";
import { unbox } from "../../engine/pl-mystery.js";
import { bake } from "../../engine/pl-bake.js?v=1";
import { TRAITS, PRONS, LEVELS, SAYS, form, slotOf, sentence, english, notMe, fits, cluesFor, wordsOf, tx } from "./words.js?v=1";
import { kit, makePerson, makeBoat } from "./people.js?v=1";
import { canalWorld, AREA } from "./world.js?v=2";

const G = createGame({ id: "las-trajineras", name: { en: "Las trajineras", es: "Las trajineras" }, levels: LEVELS.length, theme: { bg: "#14605c", sig: "#ffd23f" }, only: "en" });
const music = createMusic(G, {}); addEventListener("pointerdown", () => music.start(), { once: true });
const sp = createSpeaker(G, music);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

document.head.insertAdjacentHTML("beforeend", `<style>
.lt{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:EsSans,system-ui;overflow:hidden}
.lt-goal{position:absolute;left:8px;right:8px;top:8px;margin:auto;max-width:560px;background:linear-gradient(165deg,rgba(38,31,66,.94),rgba(14,11,28,.95));border:1px solid #c99a3bcc;border-radius:18px;padding:8px 14px;color:#fbe7b0;font:600 14px/1.35 EsSans,system-ui;text-align:center;box-shadow:0 14px 34px #0008}
.lt-score{position:absolute;left:10px;top:70px;background:rgba(20,14,34,.82);border:1px solid #c99a3b99;border-radius:999px;color:#ffe08a;font:800 14px system-ui;padding:6px 12px}
.lt-box{position:absolute;left:6px;right:6px;bottom:6px;margin:auto;max-width:600px;max-height:58%;overflow:auto;background:linear-gradient(180deg,#fffaf0,#f4e2c0);color:#2e1c0c;border:1px solid #c99a3b;border-radius:22px;padding:9px;pointer-events:auto;box-shadow:0 20px 46px #000a,inset 0 0 0 4px #fff8}
.lt-top{display:flex;gap:8px;align-items:center}.lt-top>div{flex:1;min-width:0}.lt-top small{display:block;font:800 10px system-ui;letter-spacing:.08em;text-transform:uppercase;color:#a0461c}.lt-top b{font:700 19px/1.15 EsSerif,Georgia,serif}.lt-top i{display:block;font:600 12px system-ui;opacity:.75;font-style:normal}
.lt-top img{width:62px;height:76px;border-radius:14px;border:2px solid #c99a3b;background:linear-gradient(#bfe6ff,#8fd0c0);flex:none}
.lt-link{border:0;background:none;text-decoration:underline;font:700 12px system-ui;color:#8a4a22;padding:2px 0;margin-right:12px;cursor:pointer}
.lt-row{display:flex;gap:5px;margin-top:6px;justify-content:center;flex-wrap:wrap}
.lt-row button{min-height:42px;min-width:62px;border-radius:14px;border:2px solid #c99a3b66;background:#fff;color:#2e1c0c;font:800 15px EsSans,system-ui;padding:2px 10px;cursor:pointer;line-height:1.1}
.lt-row button small{display:block;font:600 10px system-ui;opacity:.6}
.lt-row button.on{border-color:#2e1c0c;background:#ffe08a;box-shadow:0 0 0 3px #ffb81e66}
.lt-said{margin-top:6px;text-align:center;font:700 16px/1.3 EsSerif,Georgia,serif}
.lt-note{margin-top:5px;font:800 13px/1.35 system-ui;color:#a02a1a;text-align:center}
.lt-big{position:absolute;left:8px;right:8px;top:24%;text-align:center;font:900 clamp(30px,9vw,58px)/1.1 EsSerif,Georgia,serif;color:#fff;text-shadow:0 4px 0 #a0261c,0 8px 26px #000a;animation:ltpop .5s cubic-bezier(.2,1.6,.4,1)}@keyframes ltpop{from{transform:scale(.2);opacity:0}}
.lt-say{position:absolute;transform:translate(-50%,-100%);max-width:240px;background:#fff;color:#2e1c0c;border-radius:16px;padding:7px 12px;font:700 16px/1.2 EsSerif,Georgia,serif;text-align:center;box-shadow:0 10px 24px #0007;white-space:normal;width:max-content}.lt-say small{display:block;font:600 11px system-ui;opacity:.65}
.lt-conf{position:absolute;top:-14px;width:9px;height:13px;animation:ltfall 2.2s linear forwards}@keyframes ltfall{to{transform:translateY(110vh) rotate(760deg)}}
@media(min-aspect-ratio:11/10){.lt-box{left:auto;right:8px;margin:0;width:340px;max-height:74%}}
@media(max-height:700px){.lt-box{padding:6px;max-height:62%}.lt-row{margin-top:4px;gap:4px}.lt-row button{min-height:36px;min-width:54px;font-size:14px}.lt-row button small{display:none}.lt-top img{width:48px;height:58px}.lt-top b{font-size:16px}.lt-said{font-size:14px;margin-top:3px}}</style>`);

const UI = G.el("", "lt"); G.stage.append(UI);
const goal = G.el("", "lt-goal"), score = G.el("", "lt-score"), box = G.el("", "lt-box"), bubble = G.el("", "lt-say"); UI.append(goal, score, box, bubble);
goal.hidden = score.hidden = box.hidden = bubble.hidden = true;
const setGoal = (t) => { goal.hidden = !t; goal.textContent = t || ""; };
const shout = (text) => { UI.querySelectorAll(".lt-big").forEach((e) => e.remove()); const d = G.el(text, "lt-big"); UI.append(d); setTimeout(() => d.remove(), 1600); };
function confetti(n = 60) { if (still) return; for (let i = 0; i < n; i++) { const c = G.el("", "lt-conf"); c.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360},90%,60%);animation-delay:${Math.random() * 0.6}s`; UI.append(c); setTimeout(() => c.remove(), 3000); } }

let S, T, K, W, me, trail = [], band, lvl = 0, st = null, phase = "menu", phaseT = 0, boats = [], flowers = [], axo, ripples = [], booms = [], timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const level = () => LEVELS[lvl];
const target = () => st.targets[st.n];
const clues = () => (level().kind === "listen" ? target().clues : target().p.t);

/* ---------- portraits of the friends ---------- */
let studio = null; const shots = {};
function portrait(p) {
  if (shots[p.id]) return shots[p.id];
  if (!studio) {
    const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(186, 228);
    const s = new T.Scene(), d = new T.DirectionalLight(0xffffff, 0.75); d.position.set(3, 5, 6); s.add(d, new T.HemisphereLight(0xffffff, 0x886644, 0.75));
    studio = { r, s, c: new T.PerspectiveCamera(30, 186 / 228, 0.1, 50) };
  }
  const g = new T.Group(); for (let i = 0; i < p.n; i++) { const m = makePerson(K, p.t, p.g, i + p.id.charCodeAt(1)); m.position.x = p.n > 1 ? (i - 0.5) * 1.5 : 0; m.userData.tick(0.3); g.add(m); }
  studio.s.add(g);
  /* one fixed frame, so tall really looks tall and short really looks short */
  studio.c.position.set(0, 1.7, p.n > 1 ? 8 : 6.6); studio.c.lookAt(0, 1.55, 0); studio.r.render(studio.s, studio.c); studio.s.remove(g);
  return (shots[p.id] = studio.r.domElement.toDataURL());
}

/* ---------- the crowd ---------- */
const SPOTS = [[-4.5, -3], [4.8, -5], [0, -10.5], [-7, -15], [7, -16], [0.5, -20], [-5, -25], [5.5, -27], [-0.5, -32], [8, -36]];
function dropBoat(b) { S.scene.remove(b.g); }
function buildCrowd() {
  boats.forEach(dropBoat);
  const lv = level(), spots = shuffle(SPOTS.slice(0, lv.crowd.length));
  boats = lv.crowd.map((p, i) => {
    const g = makeBoat(T, K, i + 1, { len: 3.4, wide: 2.9, arch: "none" }); for (let j = 0; j < 9; j++) K.ball(0.16, [0xff5a7a, 0xffc81e, 0xffffff, 0xff8a2a][j % 4], -1.2 + j * 0.3, 0.72, -1.75, g); bake(T, g);
    const folk = Array.from({ length: p.n }, (_, j) => { const m = makePerson(K, p.t, p.g, i + j); m.scale.setScalar(1.55); m.position.set(p.n > 1 ? (j - 0.5) * 1.5 : 0, 0.62, -0.1); bake(T, m); g.add(m); return m; });
    const ring = new T.Mesh(new T.TorusGeometry(2.7, 0.14, 8, 40), new T.MeshBasicMaterial({ color: 0xffd23f })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.2; ring.visible = false; g.add(ring);
    const beam = glow(T, 0xffd860, 7, 0.8); beam.position.y = 3.6; beam.visible = false; g.add(beam);
    const [x, z] = spots[i]; g.position.set(x, 0, z); S.scene.add(g);
    return { p, g, folk, ring, beam, x, z, up: false, k: i * 1.7, met: 0 };
  });
}

/* ---------- your boat, your rower, your parrot, the band that follows ---------- */
function buildMe() {
  const g = makeBoat(T, K, 0, { len: 6.2, wide: 3, arch: "none" }); S.scene.add(g);
  const rower = makePerson(K, ["moreno"], "m", 1); rower.position.set(-0.75, 0.62, -2.5); rower.scale.setScalar(1.05); g.add(rower);
  K.cyl(0.62, 0.62, 0.07, 0xe8c070, 0, 0.5, 0, rower.userData.head, {}, 20); K.cyl(0.2, 0.3, 0.3, 0xe8c070, 0, 0.66, 0, rower.userData.head);
  const pole = K.grp(g, -1.6, 1.8, -2.4); K.cyl(0.07, 0.07, 5.4, 0xb8884a, 0, -0.5, 0, pole);
  const parrot = K.grp(g, 0.7, 0.62, 2.3); K.cyl(0.05, 0.05, 0.7, 0x6a4a2a, 0, 0.35, 0, parrot); K.ball(0.3, 0x2fbf4a, 0, 0.95, 0, parrot).scale.set(0.85, 1.15, 0.85); const ph = K.grp(parrot, 0, 1.42, 0.04); K.ball(0.22, 0x2fbf4a, 0, 0, 0, ph); K.ball(0.1, 0xffe040, 0, 0.14, 0.04, ph); K.cone(0.09, 0.22, 0xf09018, 0, -0.03, 0.27, ph).rotation.x = Math.PI / 2 + 0.4; for (const s of [-1, 1]) { K.ball(0.055, 0x14141c, s * 0.13, 0.05, 0.16, ph); K.ball(0.18, 0x1c8a5a, s * 0.24, 0.92, -0.05, parrot).scale.set(0.4, 1.1, 0.8); } K.cone(0.1, 0.55, 0xe0342c, 0, 0.55, -0.22, parrot).rotation.x = -2.7;
  bake(T, g);
  return { g, rower, pole, parrot, ph, x: 0, z: 9, h: Math.PI, v: 0, aim: null, squawk: 0, seats: [] };
}
function buildBand() {
  const g = makeBoat(T, K, 4, { len: 3.6, wide: 2.3, arch: "back", name: "Mariachi" }); bake(T, g);
  const folk = [0, 1].map((i) => { const m = makePerson(K, ["mariachi", "alegre", i ? "rubio" : "moreno"], i ? "f" : "m", i); m.position.set(0, 0.62, i ? 0.9 : -0.6); bake(T, m); g.add(m); return m; });
  g.visible = false; S.scene.add(g); return { g, folk };
}

/* ---------- flowers to gather and axolotls that leap ---------- */
function buildToys() {
  flowers = Array.from({ length: 16 }, () => {
    const g = new T.Group(); K.cyl(0.5, 0.5, 0.05, 0x2f8a3a, 0, 0.05, 0, g); for (let i = 0; i < 9; i++) K.ball(0.17, i % 2 ? 0xffa010 : 0xffc81e, Math.cos(i * 0.7) * 0.24, 0.2, Math.sin(i * 0.7) * 0.24, g); K.ball(0.22, 0xff8a10, 0, 0.3, 0, g); g.add(glow(T, 0xffb020, 1.8, 0.45)); bake(T, g); S.scene.add(g); return g;
  });
  flowers.forEach(seed);
  const g = new T.Group(); K.ball(0.34, 0xff9ab8, 0, 0, 0, g).scale.set(0.8, 0.7, 1.7); K.ball(0.32, 0xff9ab8, 0, 0.06, 0.6, g);
  for (const s of [-1, 1]) { K.ball(0.05, 0x14141c, s * 0.17, 0.18, 0.84, g); for (let i = 0; i < 3; i++) { const f = K.cone(0.06, 0.34, 0xe8307a, s * 0.36, 0.1 + i * 0.12, 0.45 - i * 0.05, g); f.rotation.z = -s * (1.1 + i * 0.25); } for (const z of [-0.2, 0.3]) K.ball(0.09, 0xff9ab8, s * 0.3, -0.16, z, g); }
  K.cone(0.2, 0.9, 0xff86aa, 0, 0, -0.95, g).rotation.x = -Math.PI / 2; g.visible = false; S.scene.add(g); axo = { g, t: 3, x: 0, z: 0, got: false };
  const rg = new T.TorusGeometry(0.6, 0.06, 6, 28);
  ripples = Array.from({ length: 14 }, () => { const m = new T.Mesh(rg, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.06; S.scene.add(m); return { m, a: 1 }; });
  booms = Array.from({ length: 70 }, () => { const h = glow(T, 0xffffff, 1.6, 0); S.scene.add(h); return { h, a: 1, v: new T.Vector3() }; });
}
function seed(f) { f.position.set((Math.random() - 0.5) * AREA.x * 1.8, 0, AREA.z0 - 6 - Math.random() * (AREA.z0 - AREA.z1 - 10)); }
const ripple = (x, z) => { const r = ripples.reduce((a, b) => (b.a > a.a ? b : a)); r.a = 0; r.m.position.x = x; r.m.position.z = z; };
function firework() { const x = (Math.random() - 0.5) * 30, y = 10 + Math.random() * 8, z = -16 - Math.random() * 26, hue = Math.random(); let n = 0; for (const b of booms) { if (b.a < 1 || n > 22) continue; n++; b.a = 0; b.h.position.set(x, y, z); b.h.material.color.setHSL(hue, 1, 0.6); b.v.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(5 + Math.random() * 3); } G.sfx.play("pickup"); }

/* ---------- speech bubbles that stay over whoever is talking ---------- */
let talker = null;
function talk(at, text, en, ms = 2400) { talker = { at, until: performance.now() + ms }; bubble.innerHTML = `${text}${en ? `<small>${en}</small>` : ""}`; bubble.hidden = false; }

/* ---------- a level ---------- */
const paintScore = () => { score.hidden = false; score.textContent = `🧑‍🤝‍🧑 ${st.n}/${st.targets.length}  ·  🌼 ${st.flowers}  ·  🦎 ${st.axo}`; };
function start(i) {
  lvl = i; const lv = LEVELS[i]; timers.forEach(clearTimeout); timers = [];
  W.mood(i); buildCrowd();
  me.seats.forEach((m) => me.g.remove(m)); Object.assign(me, { x: 0, z: 9, h: Math.PI, v: 0, aim: null, seats: [] }); trail = []; band.g.visible = false;
  const list = lv.random ? shuffle(lv.crowd).slice(0, lv.random).map((p) => [p.id, cluesFor(lv.crowd, p).join(" ")]) : lv.targets;
  st = { n: 0, errors: 0, flowers: 0, axo: 0, targets: list.map(([id, c]) => ({ p: lv.crowd.find((x) => x.id === id), clues: c ? c.split(" ") : null })), seen: false, camH: Math.PI };
  box.hidden = true; bubble.hidden = true; talker = null; setGoal(""); score.hidden = true; phase = "card";
  const s = G.screen(`<h2>${lv.title}</h2><p>${lv.sub}</p><button type="button" class="pk-btn">▶ Play</button>`);
  s.querySelector("button").onclick = () => { G.closeScreen(); G.sfx.play("click"); music.start(); seek(); };
}
function seek() {
  phase = "seek"; st.kept = []; st.pron = level().crowd.some((p) => p.n > 1) ? null : null; st.trait = null; st.one = null; st.seen = false;
  boats.forEach((b) => { b.up = false; b.ring.visible = b.beam.visible = false; b.met = 0; }); paintScore();
  if (level().kind === "listen") { setGoal("Listen. Then touch the water to row to that friend."); listenCard(); later(() => phase === "seek" && sayClue(), 450); }
  else { setGoal("Look at the picture. Shout one clue at a time."); shoutCard(); later(() => phase === "seek" && sp.say(SAYS.busco), 450); }
}

/* ---------- the two cards ---------- */
const clueText = () => sentence(slotOf(target().p), target().clues);
const sayClue = (slow) => sp.say(clueText(), { slow });
function sayBtn(parent, slow, fn) { const b = document.createElement("button"); b.type = "button"; b.className = "es-say"; b.textContent = slow ? "🐢" : "🔊"; b.setAttribute("aria-label", slow ? "Hear it slowly" : "Hear it"); b.onclick = () => fn(slow); parent.append(b); }
function listenCard() {
  const lv = level(), p = target().p; box.hidden = false; box.innerHTML = "";
  const head = G.el("", "lt-top"), words = G.el("<small></small><b></b><i></i>");
  words.querySelector("small").textContent = p.n > 1 ? "Find these two friends" : "Find this friend";
  const b = words.querySelector("b"), en = words.querySelector("i"), text = clueText();
  const link = (label, fn) => { const l = document.createElement("button"); l.type = "button"; l.className = "lt-link"; l.textContent = label; l.onclick = () => { fn(); l.remove(); }; words.append(l); };
  if (lv.ear && !st.seen) { b.textContent = "🎧 …"; link("Show the words", () => { b.textContent = text; st.seen = true; st.errors += 0.5; }); } else b.textContent = text;
  if (lvl === 0) en.textContent = english(slotOf(p), target().clues); else link("Show English", () => (en.textContent = english(slotOf(p), target().clues)));
  head.append(words); sayBtn(head, false, sayClue); sayBtn(head, true, sayClue); box.append(head);
}
function shoutCard(note = "") {
  const lv = level(), p = target().p, pairs = lv.crowd.some((x) => x.n > 1); box.hidden = false; box.innerHTML = "";
  const head = G.el("", "lt-top"), img = document.createElement("img"); img.src = portrait(p); img.alt = "The friend you are looking for"; head.append(img);
  const words = G.el("<small></small><b></b><i></i>"), n = st.kept.length ? standing().length : 0;
  words.querySelector("small").textContent = st.one ? "There! Row to them" : p.n > 1 ? "Busco a mis amigos" : "Busco a…";
  words.querySelector("b").textContent = st.kept.length ? sentence(st.slot, st.kept) : "…";
  words.querySelector("i").textContent = st.kept.length ? (st.one ? "Only one left. Touch the water next to them." : `${n} standing. Shout another clue.`) : "1. Who?  2. Shout what you see.";
  head.append(words); if (st.kept.length) sayBtn(head, false, () => sp.say(sentence(st.slot, st.kept.slice(-1)))); box.append(head);
  if (st.one) return;
  const row = () => { const r = G.el("", "lt-row"); box.append(r); return r; };
  const btn = (parent, html, on, fn) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = html; b.className = on ? "on" : ""; b.setAttribute("aria-pressed", !!on); b.onclick = fn; parent.append(b); };
  const r1 = row(); PRONS.slice(0, pairs ? 4 : 2).forEach((q, i) => btn(r1, `${q.pron}<small>${["he", "she", "they", "they (women)"][i]}</small>`, st.pron === i, () => { G.sfx.play("click"); st.pron = i; st.trait = null; shoutCard(); }));
  if (st.pron !== null) {
    const r2 = row(); for (const t of wordsOf(lv)) btn(r2, `${lv.ends ? TRAITS[t].f[0].replace(/(o|jóvenes)$/, "…") : form(t, st.pron)}<small>${TRAITS[t].en}</small>`, st.trait === t || st.kept.includes(t), () => { G.sfx.play("click"); if (lv.ends && new Set(TRAITS[t].f.slice(0, pairs ? 4 : 2)).size > 1) { st.trait = t; shoutCard(); } else { st.trait = null; call(t, form(t, st.pron)); } });
    if (st.trait) { const r3 = row(); for (const f of [...new Set(TRAITS[st.trait].f)].filter((f) => pairs || TRAITS[st.trait].f.indexOf(f) < 2)) btn(r3, f, false, () => call(st.trait, f)); }
  }
  if (note) box.append(G.el(note, "lt-note"));
}
const standing = () => boats.filter((b) => b.up);
function squawk(why, say) { st.errors++; me.squawk = 1.6; G.sfx.play("wrong"); talk(me.parrot, "¡Cuac!", "", 1600); if (say) later(() => sp.say(say, { slow: true, pitch: 1.5 }), 250); shoutCard(why); }
function raise(list) { boats.forEach((b) => { b.up = list.includes(b); b.ring.visible = b.beam.visible = b.up; b.beam.scale.setScalar(5); b.beam.position.y = 5.2; }); }
/* one shouted clue */
function call(t, said) {
  const p = target().p, slot = st.pron, right = form(t, slot);
  if (said !== right) return squawk(`With “${PRONS[slot].pron.toLowerCase()}” it is “${right}”.`, sentence(slot, [t]));
  const line = sentence(slot, [t]); sp.say(line); shout("¡" + line.slice(0, -1) + "!"); st.trait = null;
  const want = slotOf(p), truth = slot === want && p.t.includes(t);
  if (!truth) {
    raise(fits(level().crowd, slot, [t]).map((q) => boats.find((b) => b.p === q)).filter(Boolean));
    const why = slot !== want ? `Look at the picture: say “${PRONS[want].pron}”.` : `Look again: your friend is not “${right}”.`;
    later(() => phase === "seek" && (raise(st.kept.length ? matching() : []), squawk(why)), 1500); return;
  }
  st.slot = slot; if (!st.kept.includes(t)) st.kept.push(t);
  const m = matching(); raise(m); G.sfx.play("pickup");
  if (m.length === 1) { st.one = m[0]; st.one.beam.scale.setScalar(10); setGoal("There they are! Row over to them."); G.sfx.play("levelup"); }
  shoutCard();
}
const matching = () => boats.filter((b) => slotOf(b.p) === st.slot && st.kept.every((t) => b.p.t.includes(t)));

/* ---------- pulling alongside ---------- */
function meet(b) {
  const lv = level(), p = target().p, v = getVariant();
  if (lv.kind === "shout" && !st.one) { talk(me.parrot, "Shout first!", "Narrow it down to one boat.", 1800); return; }
  const ask = b.p.n > 1 ? tx(SAYS.sois, v) : SAYS.eres; talk(me.rower, ask, b.p.n > 1 ? "Is it you two?" : "Is it you?", 1300); sp.say(ask);
  const mine = b.p === p; phase = "greet"; me.aim = null;
  later(() => {
    if (mine) {
      const yes = p.n > 1 ? SAYS.siPl : SAYS.si; talk(b.folk[0], yes, p.n > 1 ? "Yes, it's us!" : "Yes, it's me!", 2200); sp.say(yes, { female: p.g === "f" }); b.up = true; G.sfx.play("levelup"); confetti(50);
      later(() => board(b), 1100);
    } else {
      st.errors++; const no = notMe(b.p, clues()); talk(b.folk[0], no.es, no.en, 3200); sp.say(no.es, { female: b.p.g === "f" }); G.sfx.play("wrong");
      later(() => { if (phase === "greet") { phase = "seek"; if (level().kind === "listen") listenCard(); } }, 900);
    }
  }, 1300);
}
function board(b) {
  const p = b.p, v = getVariant();
  box.hidden = true; setGoal(p.n > 1 ? "They are coming aboard!" : "Your friend is coming aboard!");
  for (const m of b.folk) {
    b.g.remove(m); const i = me.seats.length, seat = new T.Vector3((i % 2 ? 0.75 : -0.75), 0.62, 1.4 - Math.floor(i / 2) * 0.95);
    m.userData.from = new T.Vector3(b.g.position.x - me.x, 0.62, b.g.position.z - me.z).applyAxisAngle(new T.Vector3(0, 1, 0), -me.h); m.userData.seat = seat; m.userData.hop = 0;
    m.position.copy(m.userData.from); m.scale.setScalar(0.85); me.g.add(m); me.seats.push(m);
  }
  b.folk = []; b.ring.visible = b.beam.visible = false; b.gone = true; shout(tx(SAYS.vale, v)); sp.say(tx(SAYS.vale, v));
  /* the whole sentence once more, so the finished description is the last thing heard */
  later(() => { const all = sentence(slotOf(p), p.t); talk(me.seats[me.seats.length - 1], all, english(slotOf(p), p.t), 2600); sp.say(all, { female: p.g === "f" }); }, 1500);
  st.n++; st.one = null; paintScore(); if (me.seats.length >= 2) band.g.visible = true;
  later(() => { boats = boats.filter((x) => x !== b); dropBoat(b); if (st.n < st.targets.length) seek(); else fiesta(); }, 4300);
}
function fiesta() {
  phase = "fiesta"; phaseT = 0; box.hidden = bubble.hidden = true; setGoal(""); score.hidden = true; confetti(130); G.sfx.play("levelup"); shout("¡Bravo!"); sp.say(SAYS.bravo); boats.forEach((b) => (b.up = true));
}
function finish() {
  phase = "done";
  const stars = st.errors <= 1 ? 3 : st.errors <= 4 ? 2 : 1;
  const msg = `${st.flowers} marigolds, ${st.axo} axolotls. ${["You know tall from short.", "Dark, fair or red: you hear it.", "Your shouts find people.", "Alto, alta: the parrot is proud.", "Ellos son, ellas son. ¡Perfecto!", "Every friend is aboard. ¡Qué fiesta!"][lvl]}`;
  unbox(G, T, () => G.win(lvl, stars, msg, start));
}

(async () => {
  S = await stage3d(G, { sky: 0xffe2c4, fov: 48, sun: 0.95, amb: 0.75, shadow: 24 }); if (!S) return; T = S.THREE;
  S.camera.far = 900; S.camera.updateProjectionMatrix();
  K = kit(T); W = canalWorld(S, K, still); me = buildMe(); band = buildBand(); buildToys();
  softShadows(T, S.renderer, S.sun, 24, 2048);
  const rc = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3(); let holding = false;
  const marker = new T.Mesh(new T.TorusGeometry(0.7, 0.11, 8, 32), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })); marker.rotation.x = Math.PI / 2; marker.visible = false; S.scene.add(marker);
  const steer = (e) => {
    const r = S.el.getBoundingClientRect(); rc.setFromCamera({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 }, S.camera);
    /* a touch on a boat or its people means "go to them", wherever the water behind them would be */
    const b = boats.find((x) => !x.gone && rc.ray.distanceSqToPoint(new T.Vector3(x.g.position.x, 2, x.g.position.z)) < 5.5);
    if (b) return (me.aim = { x: b.g.position.x, z: b.g.position.z, boat: b });
    if (rc.ray.intersectPlane(plane, hit)) me.aim = { x: Math.max(-AREA.x, Math.min(AREA.x, hit.x)), z: Math.max(AREA.z1, Math.min(AREA.z0, hit.z)) };
  };
  S.el.addEventListener("pointerdown", (e) => { if (G.paused) return; if (phase === "fiesta" && phaseT > 1.5) return finish(); if (phase !== "seek") return; holding = true; S.el.setPointerCapture(e.pointerId); steer(e); if (me.aim) ripple(me.aim.x, me.aim.z); });
  S.el.addEventListener("pointermove", (e) => { if (holding && phase === "seek" && !G.paused) steer(e); });
  ["pointerup", "pointercancel"].forEach((n) => S.el.addEventListener(n, () => (holding = false)));
  const down = keys({});
  onVariant(() => { if (phase === "seek") level().kind === "listen" ? listenCard() : shoutCard(); });

  const cam = new T.Vector3(), look = new T.Vector3(), now = new T.Vector3(), v3 = new T.Vector3(); let first = true, offset = 0, sideOff = 0, wake = 0, boom = 0;
  S.run((dt, t) => {
    const run = !G.paused; if (run) phaseT += dt;
    W.tick(t);
    /* rowing */
    if (run && phase === "seek") {
      let want = 0;
      const turn = (down.ArrowLeft || down.a ? 1 : 0) - (down.ArrowRight || down.d ? 1 : 0), push = (down.ArrowUp || down.w ? 1 : 0) - (down.ArrowDown || down.s ? 0.6 : 0);
      if (turn || push) { me.aim = null; me.h += turn * dt * 2.2; want = push * 8; }
      else if (me.aim) {
        const dx = me.aim.x - me.x, dz = me.aim.z - me.z, d = Math.hypot(dx, dz), diff = Math.atan2(Math.sin(Math.atan2(dx, dz) - me.h), Math.cos(Math.atan2(dx, dz) - me.h));
        me.h += Math.max(-dt * 2.8, Math.min(dt * 2.8, diff)); want = Math.min(8.5, d * 1.8) * Math.max(0.25, Math.cos(diff)); if (d < 1.2) me.aim = null;
      }
      me.v += (want - me.v) * Math.min(1, dt * 2.5);
    } else me.v *= Math.max(0, 1 - dt * 3);
    if (run) {
      me.x = Math.max(-AREA.x, Math.min(AREA.x, me.x + Math.sin(me.h) * me.v * dt)); me.z = Math.max(AREA.z1, Math.min(AREA.z0, me.z + Math.cos(me.h) * me.v * dt));
      for (const b of boats) {
        if (b.gone) continue;
        if (!b.up) { b.g.position.x = b.x + Math.sin(t * 0.3 + b.k) * 0.5; b.g.position.z = b.z + Math.cos(t * 0.23 + b.k) * 0.4; }
        const dx = me.x - b.g.position.x, dz = me.z - b.g.position.z, d = Math.hypot(dx, dz) || 1;
        /* gentle bump */
        if (d < 3.6) { me.x = b.g.position.x + (dx / d) * 3.6; me.z = b.g.position.z + (dz / d) * 3.6; if (me.v > 3) { G.sfx.play("click"); ripple(me.x - dx / 2, me.z - dz / 2); } me.v *= 0.9; }
        if (phase === "seek" && d < 4.3 && t - b.met > 5) { b.met = t; if (me.aim?.boat === b) me.aim = null; meet(b); }
      }
      wake += dt * Math.abs(me.v); if (wake > 1.7) { wake = 0; ripple(me.x - Math.sin(me.h) * 3.4, me.z - Math.cos(me.h) * 3.4); }
    }
    me.g.position.set(me.x, Math.sin(t * 2) * 0.04, me.z); me.g.rotation.set(0, me.h, still ? 0 : Math.sin(t * 1.4) * 0.012);
    me.pole.rotation.x = 0.35 + (me.v > 0.5 ? Math.sin(t * 2.6) * 0.45 : 0); me.rower.userData.tick(t, false); me.rower.userData.body.rotation.x = me.v > 0.5 ? 0.12 + Math.sin(t * 2.6) * 0.12 : 0;
    me.squawk = Math.max(0, me.squawk - dt); me.ph.rotation.y = Math.sin(t * (me.squawk ? 16 : 1.1)) * (me.squawk ? 0.7 : 0.5); me.parrot.position.y = 0.62 + (me.squawk ? Math.abs(Math.sin(t * 14)) * 0.3 : 0);
    for (const m of me.seats) { const u = m.userData; if (u.hop < 1) { u.hop = Math.min(1, u.hop + dt * 1.1); m.position.lerpVectors(u.from, u.seat, u.hop); m.position.y += Math.sin(u.hop * Math.PI) * 3; } u.tick(t + m.id, phase === "fiesta"); }
    for (const b of boats) { for (const m of b.folk) m.userData.tick(t + b.k, b.up); if (b.ring.visible) b.ring.scale.setScalar(1 + Math.sin(t * 6) * 0.05); if (b.beam.visible) b.beam.material.opacity = 0.55 + Math.sin(t * 5) * 0.3; }
    marker.visible = !!me.aim && phase === "seek"; if (me.aim) { marker.position.set(me.aim.x, 0.12, me.aim.z); marker.scale.setScalar(1 + Math.sin(t * 7) * 0.12); }
    /* the mariachi boat follows your wake */
    if (run) { const last = trail[trail.length - 1]; if (!last || Math.hypot(last.x - me.x, last.z - me.z) > 0.5) { trail.push({ x: me.x, z: me.z, h: me.h }); if (trail.length > 15) trail.shift(); } }
    if (band.g.visible && trail.length) { const q = trail[0]; v3.set(trail.length > 12 ? q.x : me.x - Math.sin(me.h) * 7.5, 0, trail.length > 12 ? q.z : me.z - Math.cos(me.h) * 7.5); band.g.position.lerp(v3, Math.min(1, dt * 2)); band.g.rotation.y += Math.atan2(Math.sin(q.h - band.g.rotation.y), Math.cos(q.h - band.g.rotation.y)) * Math.min(1, dt * 2); band.folk.forEach((m, i) => m.userData.tick(t + i * 2, false)); }
    /* flowers and axolotls */
    for (const f of flowers) { f.rotation.y = t * 0.6; f.position.y = Math.sin(t * 2 + f.position.x) * 0.04; if (phase === "seek" && Math.hypot(f.position.x - me.x, f.position.z - me.z) < 2.3) { st.flowers++; G.sfx.play("pickup"); ripple(f.position.x, f.position.z); seed(f); paintScore(); } }
    if (run) axo.t -= dt;
    if (axo.t <= 0) { axo.t = 5 + Math.random() * 4; axo.got = false; axo.age = 0; axo.x = Math.max(-AREA.x, Math.min(AREA.x, me.x + Math.sin(me.h) * 5 + (Math.random() - 0.5) * 5)); axo.z = Math.max(AREA.z1, Math.min(AREA.z0, me.z + Math.cos(me.h) * 5)); ripple(axo.x, axo.z); }
    if (axo.age !== undefined && axo.age < 1.6) { if (run) axo.age += dt; const k = axo.age / 1.6; axo.g.visible = !axo.got && k < 1; axo.g.position.set(axo.x + (k - 0.5) * 2, Math.sin(k * Math.PI) * 2.4 - 0.2, axo.z); axo.g.rotation.set(-Math.cos(k * Math.PI) * 0.8, Math.PI / 2, 0); if (phase === "seek" && !axo.got && k > 0.1 && Math.hypot(axo.g.position.x - me.x, axo.z - me.z) < 3.2) { axo.got = true; st.axo++; G.sfx.play("pickup"); talk(me.g, "¡Un ajolote!", "An axolotl", 1300); paintScore(); } } else axo.g.visible = false;
    for (const r of ripples) { if (r.a >= 1) continue; r.a += dt * 0.8; r.m.scale.setScalar(1 + r.a * 3); r.m.material.opacity = Math.max(0, 0.5 * (1 - r.a)); }
    for (const b of booms) { if (b.a >= 1) continue; b.a += dt * 0.7; b.v.y -= dt * 3; b.h.position.addScaledVector(b.v, dt); b.v.multiplyScalar(1 - dt * 1.2); b.h.material.opacity = Math.max(0, 1 - b.a); }

    /* camera: behind your boat while you row, round the party at the end */
    let wantOffset = 0, fast = 3;
    /* on a wide screen the card stands at the side, on a phone it sits along the bottom */
    const side = !box.hidden && S.aspect > 1.1 ? box.offsetWidth + 8 : 0, uiH = !box.hidden && !side ? box.offsetHeight + 8 : 0;
    if (phase === "seek" || phase === "greet") {
      st.camH += Math.atan2(Math.sin(me.h - st.camH), Math.cos(me.h - st.camH)) * Math.min(1, dt * 1.6);
      const back = S.aspect < 1 ? 9.5 : 10.5, up = S.aspect < 1 ? 7.6 : 6.6;
      cam.set(me.x - Math.sin(st.camH) * back, up, me.z - Math.cos(st.camH) * back); look.set(me.x + Math.sin(st.camH) * 6.5, 1.2, me.z + Math.cos(st.camH) * 6.5); wantOffset = uiH / 2 - 20;
    } else if (phase === "fiesta" || phase === "done") {
      const a = still ? 0.6 : phaseT * 0.45; cam.set(me.x + Math.sin(a) * 14, 7 + Math.sin(phaseT * 0.6) * 2, me.z + Math.cos(a) * 14); look.set(me.x, 2.5, me.z - 2); fast = 2.5;
      if (phase === "fiesta") { setGoal(phaseT > 1.5 ? "The whole party! Tap to go on." : ""); if (run) { boom -= dt; if (boom <= 0 && !still) { boom = 0.55; firework(); } } if (phaseT > 9) finish(); }
    } else { const a = still ? 0.2 : Math.sin(t * 0.08) * 0.9; cam.set(Math.sin(a) * 14, 9, 17 + Math.cos(a) * 3); look.set(0, 1.5, -12); }
    offset = first ? wantOffset : offset + (wantOffset - offset) * Math.min(1, dt * 6);
    sideOff += (side / 2 - sideOff) * Math.min(1, dt * 6); S.camera.setViewOffset(S.w, S.h, sideOff, offset, S.w, S.h);
    const k = first ? 1 : Math.min(1, dt * fast); first = false;
    S.camera.position.lerp(cam, k); now.lerp(look, k); S.camera.lookAt(now);
    S.sun.position.set(me.x - 14, 28, me.z + 16); S.sun.target.position.set(me.x, 0, me.z - 8);
    /* the bubble sits over whoever is speaking */
    if (talker) { if (performance.now() > talker.until || !talker.at.parent) { bubble.hidden = true; talker = null; } else { talker.at.getWorldPosition(v3); v3.y += talker.at === me.g ? 3.4 : talker.at.userData?.top ? talker.at.userData.top * 1.1 : 2.4; v3.project(S.camera); const w = bubble.offsetWidth / 2 + 8; bubble.style.left = Math.max(w, Math.min(S.w - w, (v3.x * 0.5 + 0.5) * S.w)) + "px"; bubble.style.top = Math.max(130, Math.min(S.h - uiH - 6, (-v3.y * 0.5 + 0.5) * S.h)) + "px"; } }
  });

  window.__pl = () => ({ st, phase, lvl, boats, me, S, go: (i) => { G.closeScreen(); start(i); }, seek: () => seek(), near: (i) => { const b = boats[i]; me.x = b.g.position.x; me.z = b.g.position.z + 4.1; me.h = Math.PI; b.met = 0; }, finish: () => finish() });
  const menu = () => { phase = "menu"; setGoal(""); box.hidden = score.hidden = bubble.hidden = true; G.menu(start, { en: "Row the canals of Mexico City and find your friends in Spanish." }); };
  variantChip(G, sp).style.cssText = "bottom:auto;top:66px;right:8px";
  if (chosen()) menu(); else chooseVariant(G, sp, menu);
})();
