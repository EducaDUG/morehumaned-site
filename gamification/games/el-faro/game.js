/* El faro: sail San Juan bay at night. A ship asks for a number and you make it, lantern by lantern, hearing every
   one counted; or you count what the beam finds and signal it with the brass dial. */
import { createGame } from "../../engine/pl-kit.js?v=9";
import { createMusic } from "../../engine/pl-music.js?v=5";
import { stage3d, keys } from "../../engine/pl-3d.js?v=1";
import { createSpeaker, chooseVariant, variantChip, chosen, getVariant, onVariant } from "../../engine/es-kit.js?v=6";
import { softShadows, glow } from "../../engine/pl-detail.js?v=2";
import { unbox } from "../../engine/pl-mystery.js";
import { bake } from "../../engine/pl-bake.js?v=1";
import { LEVELS, SAYS, ITEMS, MAX, word, cap, need, there, howMany, age, gap, phoneLine, tx } from "./words.js?v=1";
import { kit, captain, bayWorld, AREA } from "./world.js?v=2";

const G = createGame({ id: "el-faro", name: { en: "El faro", es: "El faro" }, levels: LEVELS.length, theme: { bg: "#0b1238", sig: "#ffd23f" }, only: "en" });
const music = createMusic(G, {}); addEventListener("pointerdown", () => music.start(), { once: true });
const sp = createSpeaker(G, music);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

document.head.insertAdjacentHTML("beforeend", `<style>
.ef{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:EsSans,system-ui;overflow:hidden}
.ef-goal{position:absolute;left:8px;right:8px;top:8px;margin:auto;max-width:560px;background:linear-gradient(165deg,rgba(38,31,66,.94),rgba(14,11,28,.95));border:1px solid #c99a3bcc;border-radius:18px;padding:8px 14px;color:#fbe7b0;font:600 14px/1.35 EsSans,system-ui;text-align:center;box-shadow:0 14px 34px #0008}
.ef-score{position:absolute;left:10px;top:70px;background:rgba(20,14,34,.82);border:1px solid #c99a3b99;border-radius:999px;color:#ffe08a;font:800 14px system-ui;padding:6px 12px}
.ef-box{position:absolute;left:6px;right:6px;bottom:6px;margin:auto;max-width:560px;max-height:56%;overflow:auto;background:linear-gradient(165deg,rgba(40,32,72,.96),rgba(12,10,28,.97));color:#f4eefc;border:1px solid #c99a3bcc;border-radius:22px;padding:10px;pointer-events:auto;box-shadow:0 20px 46px #000a,inset 0 1px 0 #ffffff24}
.ef-top{display:flex;gap:8px;align-items:center}.ef-top>div{flex:1;min-width:0}.ef-top small{display:block;font:800 10px system-ui;letter-spacing:.14em;text-transform:uppercase;color:#d9b660}.ef-top b{display:block;font:700 19px/1.2 EsSerif,Georgia,serif;color:#fbe7b0}.ef-top i{display:block;font:600 12px system-ui;opacity:.75;font-style:normal}
.ef-link{border:0;background:none;text-decoration:underline;font:700 12px system-ui;color:#e9c46a;padding:4px 0;margin-right:12px;cursor:pointer}
.ef-count{display:flex;align-items:center;gap:10px;justify-content:center;margin-top:7px}
.ef-count strong{font:700 38px/1 EsSerif,Georgia,serif;color:#fff;min-width:56px;text-align:center}.ef-count span{font:700 18px/1.2 EsSerif,Georgia,serif;color:#ffe08a;min-width:120px}
.ef-row{display:flex;gap:7px;margin-top:8px;justify-content:center;flex-wrap:wrap}
.ef-row button{min-height:46px;min-width:52px;border-radius:999px;border:1px solid #c99a3baa;background:linear-gradient(180deg,#3a305e,#1d1736);color:#f6e3b4;font:800 16px EsSans,system-ui;padding:0 14px;cursor:pointer;box-shadow:0 6px 14px #0007}
.ef-row button.gold{background:linear-gradient(180deg,#fbe7b0,#c99a3b);color:#2a1a06;border-color:#fff3cf}
.ef-row button:active{transform:scale(.93)}
.ef-note{margin-top:6px;font:800 14px/1.35 system-ui;color:#ffb0a0;text-align:center}
.ef-big{position:absolute;left:8px;right:8px;top:22%;text-align:center;font:900 clamp(34px,11vw,72px)/1.1 EsSerif,Georgia,serif;color:#fff;text-shadow:0 4px 0 #8a4a10,0 0 30px #ffb82e,0 8px 26px #000a;animation:efpop .45s cubic-bezier(.2,1.6,.4,1)}@keyframes efpop{from{transform:scale(.3);opacity:0}}
.ef-big small{display:block;font:700 .42em EsSans,system-ui;text-shadow:0 2px 6px #000}
.ef-say{position:absolute;transform:translate(-50%,-100%);max-width:250px;width:max-content;background:#fff;color:#1c1636;border-radius:16px;padding:7px 12px;font:700 16px/1.25 EsSerif,Georgia,serif;text-align:center;box-shadow:0 10px 24px #0007}.ef-say small{display:block;font:600 11px system-ui;opacity:.65}
.ef-conf{position:absolute;top:-14px;width:9px;height:13px;animation:effall 2.2s linear forwards}@keyframes effall{to{transform:translateY(110vh) rotate(760deg)}}
@media(min-aspect-ratio:11/10){.ef-box{left:auto;right:8px;margin:0;width:340px;max-height:74%}}
@media(max-height:700px){.ef-box{padding:7px}.ef-count{margin-top:3px}.ef-count strong{font-size:28px}.ef-row{margin-top:5px;gap:5px}.ef-row button{min-height:40px;min-width:46px;font-size:14px;padding:0 11px}.ef-top b{font-size:16px}}</style>`);

const UI = G.el("", "ef"); G.stage.append(UI);
const goal = G.el("", "ef-goal"), score = G.el("", "ef-score"), box = G.el("", "ef-box"), bubble = G.el("", "ef-say"); UI.append(goal, score, box, bubble);
goal.hidden = score.hidden = box.hidden = bubble.hidden = true;
const setGoal = (t) => { goal.hidden = !t; if (goal.textContent !== (t || "")) goal.textContent = t || ""; };
const big = (text, small = "") => { UI.querySelectorAll(".ef-big").forEach((e) => e.remove()); const d = G.el(`${text}${small ? `<small>${small}</small>` : ""}`, "ef-big"); UI.append(d); setTimeout(() => d.remove(), 1300); };
function confetti(n = 60) { if (still) return; for (let i = 0; i < n; i++) { const c = G.el("", "ef-conf"); c.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360},90%,62%);animation-delay:${Math.random() * 0.6}s`; UI.append(c); setTimeout(() => c.remove(), 3000); } }

let atShip = false, S, T, K, W, me, ships = [], lanterns = [], show = [], ripples = [], booms = [], wakeDots = [], dolphin, marker, lvl = 0, st = null, phase = "menu", phaseT = 0, timers = [], talker = null;
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const level = () => LEVELS[lvl];
const task = () => st.tasks[st.n];
const SHIP_SPOTS = [[-13, -22], [12, -27], [1, -38]];
const COATS = [0xc8323a, 0x2a8a8a, 0x6a4ab0];

/* ---------- boats ---------- */
function hull(color, len, wide) {
  const g = new T.Group(), sh = new T.Shape(), a = len / 2, w = wide / 2;
  sh.moveTo(-w * 0.8, -a); sh.lineTo(w * 0.8, -a); sh.quadraticCurveTo(w * 1.15, 0, 0, a); sh.quadraticCurveTo(-w * 1.15, 0, -w * 0.8, -a);
  const solid = (depth, y, c, s) => { const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth, bevelEnabled: false }), K.M(c)); m.rotation.x = Math.PI / 2; m.position.y = y; m.scale.set(s, s, 1); m.castShadow = m.receiveShadow = true; g.add(m); };
  solid(0.75, 0.85, color, 1); solid(0.14, 0.98, 0xf4ead6, 1.05); solid(0.08, 1.02, 0xa87844, 0.9);
  return g;
}
/* your boat: a sail, a mast, and a deck where the lanterns sit, a sailor at the helm */
function buildMe() {
  const g = hull(0x1f5a9a, 5.4, 2.5); S.scene.add(g);
  K.cyl(0.08, 0.1, 5.6, 0x8a6a44, 0, 3.8, 0.4, g); K.cyl(0.05, 0.05, 2.6, 0x8a6a44, 0, 2.2, -0.9, g).rotation.x = Math.PI / 2;
  const sail = new T.Shape(); sail.moveTo(0, 0); sail.lineTo(2.5, 0); sail.quadraticCurveTo(0.9, 2.3, 0, 4.1); sail.lineTo(0, 0);
  const sm = new T.Mesh(new T.ShapeGeometry(sail, 10), new T.MeshStandardMaterial({ color: 0xfff0d8, side: T.DoubleSide, roughness: 0.9, emissive: 0x3a2a18, transparent: true, opacity: 0.5, depthWrite: false }));
  sm.rotation.y = Math.PI / 2 - 0.75; sm.position.set(0, 2.3, 0.3); sm.castShadow = true; g.add(sm);
  K.box(0.9, 0.5, 0.05, 0xd8323a, 0, 6.5, -0.08, g).rotation.y = Math.PI / 2;
  const sailor = captain(K, T, 0xf2b030, 0xc98a5c, true); sailor.position.set(0.5, 0.98, -1.9); sailor.scale.setScalar(0.85); g.add(sailor);
  const held = K.grp(g); held.userData.keep = true;
  const front = glow(T, 0xfff0b0, 2.2, 0.7); front.position.set(0, 1.4, 2.8); g.add(front);
  return { g, sailor, held, x: 0, z: 8, h: Math.PI, v: 0, aim: null };
}
/* one lantern: small amber (worth 1) or big golden (worth 10, with ten little lights round it) */
function lantern(value, candle) {
  const g = new T.Group(), gold = value === 10, r = gold ? 0.62 : 0.36;
  if (candle) { K.cyl(r * 0.55, r * 0.55, r * 2.4, gold ? 0xf2c040 : 0xf0a0c0, 0, 0, 0, g); K.cone(r * 0.28, r * 0.8, 0xffb020, 0, r * 1.75, 0, g).material = K.M(0xffd060, { emissive: 0xff8a10, emissiveIntensity: 1.4 }); }
  else { K.ball(r, gold ? 0xffd23f : 0xff8a3a, 0, 0, 0, g, { emissive: gold ? 0xffb000 : 0xff5a10, emissiveIntensity: 0.85 }); for (const y of [-r, r]) K.cyl(r * 0.45, r * 0.45, r * 0.22, 0x4a2a10, 0, y, 0, g); }
  if (gold) for (let i = 0; i < 10; i++) K.ball(0.1, 0xfff6c0, Math.cos(i * 0.628) * 0.98, 0, Math.sin(i * 0.628) * 0.98, g, { emissive: 0xffe060, emissiveIntensity: 1 });
  g.add(glow(T, gold ? 0xffc830 : 0xff8a30, gold ? 3.8 : 2, 0.6)); bake(T, g);
  return g;
}
/* lanterns aboard sit on deck in rows of five, tens behind the mast, so the number can be seen */
function hang() {
  const h = me.held; while (h.children.length) h.remove(h.children[0]);
  const tens = Math.floor(st.have / 10), ones = st.have % 10, candle = task()?.item === "vela";
  for (let i = 0; i < tens; i++) { const l = lantern(10, candle); l.scale.setScalar(0.5); l.position.set((i - (tens - 1) / 2) * 0.72, 1.45, -0.75); h.add(l); }
  for (let i = 0; i < ones; i++) { const l = lantern(1, candle); l.scale.setScalar(0.55); const row = Math.floor(i / 5), col = i % 5; l.position.set((col - 2) * 0.44, 1.3, 0.75 + row * 0.62); h.add(l); }
}
function buildShips() {
  ships = SHIP_SPOTS.map(([x, z], i) => {
    const g = hull([0x8a2a3a, 0x2a6a5a, 0x4a3a8a][i], 6.4, 3.2); g.position.set(x, 0, z); g.rotation.y = [0.5, -0.6, 0.05][i]; S.scene.add(g);
    K.cyl(0.09, 0.12, 6, 0x8a6a44, 0, 4, -1, g); K.box(2.6, 1.9, 0.08, 0xf4ead6, 0, 4.8, -0.95, g); K.box(2.6, 0.18, 0.12, COATS[i], 0, 4.8, -0.89, g);
    for (const s of [-1, 1]) for (const pz of [-1.4, 0, 1.4]) K.cyl(0.16, 0.16, 0.06, 0xffd890, s * 1.62, 0.55, pz, g, { emissive: 0xffb040, emissiveIntensity: 0.9 }).rotation.z = Math.PI / 2;
    bake(T, g);
    const cap_ = captain(K, T, COATS[i], [0x8a5a38, 0xe0ac7c, 0xc98a5c][i], i === 1); cap_.position.set(0, 0.98, 0.9); cap_.scale.setScalar(1.25); g.add(cap_);
    const ring = new T.Mesh(new T.TorusGeometry(4.2, 0.13, 8, 48), new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.9 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.2; ring.visible = false; g.add(ring);
    const beam = glow(T, 0xffd860, 5, 0.7); beam.position.set(0, 7.6, 0); beam.visible = false; g.add(beam);
    return { g, cap: cap_, ring, beam, x, z };
  });
}
const nearShip = (x, z, r) => ships.some((s) => Math.hypot(s.x - x, s.z - z) < r);
function place(l) {
  for (let i = 0; i < 30; i++) { l.x = (Math.random() - 0.5) * (AREA.x - 3) * 2; l.z = AREA.z0 - 3 - Math.random() * (AREA.z0 - AREA.z1 - 9); if (!nearShip(l.x, l.z, 7.5) && Math.hypot(l.x - me.x, l.z - me.z) > 5 && !lanterns.some((o) => o !== l && o.g.visible && Math.hypot(o.x - l.x, o.z - l.z) < 2.6)) break; }
  l.g.position.set(l.x, 0.6, l.z); l.g.visible = true;
}
function float(tk) {
  lanterns.forEach((l) => S.scene.remove(l.g)); lanterns = [];
  if (tk.type !== "gather") return;
  const add = (value) => { const g = lantern(value, tk.item === "vela"); g.visible = false; S.scene.add(g); const l = { g, value, x: 0, z: 0, back: 0 }; lanterns.push(l); place(l); };
  for (let i = 0; i < 20; i++) add(1);
  if (level().ten) for (let i = 0; i < 4; i++) add(10);
}
const ripple = (x, z) => { const r = ripples.reduce((a, b) => (b.a > a.a ? b : a)); r.a = 0; r.m.position.x = x; r.m.position.z = z; };
function firework() { const x = (Math.random() - 0.5) * 44, y = 20 + Math.random() * 14, z = -50 - Math.random() * 20, hue = Math.random(); let n = 0; for (const b of booms) { if (b.a < 1 || n > 24) continue; n++; b.a = 0; b.h.position.set(x, y, z); b.h.material.color.setHSL(hue, 1, 0.65); b.v.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(7 + Math.random() * 3); } G.sfx.play("pickup"); }

/* ---------- things to count ---------- */
function critter(item) {
  const g = new T.Group(), { box, ball, cyl, cone } = K;
  if (item === "gato") {
    const c = [0xf0a050, 0xf4ead6, 0x8a8a9a, 0x3a3040][(Math.random() * 4) | 0];
    ball(0.42, c, 0, 0.45, 0, g).scale.set(0.85, 1.1, 1); ball(0.3, c, 0, 1.08, 0.12, g);
    for (const s of [-1, 1]) { cone(0.11, 0.24, c, s * 0.18, 1.38, 0.1, g, 6); ball(0.055, 0xd8ff60, s * 0.11, 1.12, 0.39, g, { emissive: 0x90c020, emissiveIntensity: 0.9 }); cyl(0.09, 0.09, 0.28, c, s * 0.18, 0.14, 0.34, g); }
    ball(0.05, 0xe06a7a, 0, 1.01, 0.42, g); const tl = cyl(0.07, 0.1, 0.9, c, 0.32, 0.4, -0.3, g); tl.rotation.z = -1;
  } else if (item === "delfin") {
    const b = K.grp(g, 0, 0.6, 0); ball(0.5, 0x7a9ad0, 0, 0, 0, b).scale.set(0.75, 0.8, 1.9); ball(0.42, 0xd8e4f8, 0, -0.13, 0.15, b).scale.set(0.7, 0.6, 1.6); cone(0.13, 0.55, 0x7a9ad0, 0, -0.02, 1.15, b).rotation.x = Math.PI / 2; cone(0.18, 0.5, 0x6080b8, 0, 0.5, -0.1, b).rotation.x = -0.6; for (const s of [-1, 1]) { ball(0.05, 0x101018, s * 0.3, 0.1, 0.68, b); }
  } else {
    const h = hull([0xe8504a, 0x30a8c0, 0xf0b030, 0x8060d0][(Math.random() * 4) | 0], 1.7, 0.85); h.position.y = -0.2; g.add(h); cyl(0.04, 0.04, 1.4, 0x8a6a44, 0, 1.4, 0, g); cone(0.45, 1.1, 0xfff4e0, 0, 1.5, 0.05, g, 4).scale.z = 0.15; ball(0.12, 0xffd890, 0, 2.2, 0, g, { emissive: 0xffb040, emissiveIntensity: 1.2 });
  }
  bake(T, g);
  if (item === "delfin") { /* the tail is its own joint, so it can beat after the body */
    const tail = K.grp(g, 0, 0.6, -0.75); cone(0.2, 0.55, 0x7a9ad0, 0, 0, -0.18, tail).rotation.x = -Math.PI / 2; for (const s of [-1, 1]) box(0.55, 0.06, 0.28, 0x6080b8, s * 0.3, 0, -0.45, tail).rotation.y = s * 0.5; g.userData.tail = tail;
  }
  return g;
}
function clearShow() { show.forEach((o) => S.scene.remove(o.g)); show = []; }
function buildShow(tk) {
  clearShow();
  const per = tk.n <= 5 ? tk.n : tk.n <= 12 ? 4 : 5, rows = Math.ceil(tk.n / per), fx = Math.sin(me.h), fz = Math.cos(me.h);
  const stage = new T.Group(); stage.position.set(me.x + fx * 10, 0, me.z + fz * 10); stage.rotation.y = me.h + Math.PI; S.scene.add(stage); show.push({ g: stage });
  for (let i = 0; i < tk.n; i++) {
    const row = Math.floor(i / per), inRow = row === rows - 1 ? tk.n - row * per : per, x = (i % per - (inRow - 1) / 2) * 1.75, z = -row * 1.9, y = tk.item === "gato" ? 0.5 + row * 0.95 : tk.item === "barco" ? 0.35 : 0.05;
    const c = critter(tk.item); c.position.set(x, y, z); stage.add(c);
    if (tk.item === "gato") K.box(1.6, 0.5 + row * 0.95, 1.5, 0xb89468, x, (0.5 + row * 0.95) / 2, z, stage);
    const halo = glow(T, 0xfff0b0, 2.6, 0); halo.position.set(x, y + 0.7, z); stage.add(halo);
    show.push({ g: c, y, halo, counted: 0, p: i * 0.7, item: tk.item });
  }
}
function countOne(o) {
  if (o.counted || !o.halo) return;
  o.counted = ++st.counted; o.halo.material.opacity = 0.85; G.sfx.play("pickup");
  if (lvl < 4) { sp.say(cap(word(o.counted)) + "."); big(String(o.counted), word(o.counted)); } else big("✓");
  dialCard();
}

/* ---------- speech bubble over whoever is talking ---------- */
function talk(at, text, en, ms = 2600) { talker = { at, until: performance.now() + ms }; bubble.innerHTML = `${text}${en ? `<small>${en}</small>` : ""}`; bubble.hidden = false; }

/* ---------- the cards ---------- */
const paintScore = () => { score.hidden = false; score.textContent = `⚓ ${st.n}/${st.tasks.length}  ·  🐬 ${st.dolphins}`; };
const asker = () => ships[st.n % 3];
function line() { const tk = task(); return tk.type === "count" ? howMany(tk.item) : tk.type === "phone" ? phoneLine(tk.digits) : tk.age ? age(tk.n) : need(tk.n, tk.item); }
function english() {
  const tk = task(), it = ITEMS[tk.item];
  return tk.type === "count" ? `How many ${it.en[1]} are there?` : tk.type === "phone" ? `My number is ${tk.digits.join(" ")}.` : tk.age ? `I am ${tk.n} year${tk.n > 1 ? "s" : ""} old.` : `I need ${tk.n} ${it.en[tk.n > 1 ? 1 : 0]}.`;
}
const say = (slow) => sp.say(line(), { slow, female: st.n % 3 === 1 });
const button = (parent, html, cls, fn, label) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = html; if (cls) b.className = cls; if (label) b.setAttribute("aria-label", label); b.onclick = (e) => { e.stopPropagation(); fn(); }; parent.append(b); return b; };
const row = () => { const r = G.el("", "ef-row"); box.append(r); return r; };
/* the captain's line, with listen buttons and, by ear, the words only if asked for */
function head(kicker) {
  const ear = level().ear || (lvl > 0 && task().type === "gather" && st.errors > 99), top = G.el("", "ef-top"), words = G.el("<small></small><b></b><i></i>");
  words.querySelector("small").textContent = kicker;
  words.querySelector("b").textContent = ear && !st.seen ? "🎧 …" : line();
  words.querySelector("i").textContent = st.en ? english() : "";
  if (ear && !st.seen) button(words, "Show the words", "ef-link", () => { st.seen = true; st.errors += 0.5; redraw(); });
  if (!st.en && (lvl > 0 || st.n > 0) && (!ear || st.seen)) button(words, "Show English", "ef-link", () => { st.en = true; redraw(); });
  top.append(words); button(top, "🔊", "es-say", () => say(false), "Hear it"); button(top, "🐢", "es-say", () => say(true), "Hear it slowly"); box.append(top);
}
function gatherCard() {
  box.hidden = false; box.innerHTML = ""; const tk = task();
  head(tk.age ? `The birthday captain · candles for each year` : "The captain asks");
  const c = G.el("<strong></strong><span></span>", "ef-count"); c.querySelector("strong").textContent = st.have; c.querySelector("span").textContent = `${word(st.have)}`; box.append(c);
  const r = row();
  if (st.have > 0) button(r, "− 1", "", () => drop(1), "Let one go");
  if (st.have >= 10 && level().ten) button(r, "− 10", "", () => drop(10), "Let ten go");
  if (st.note) box.append(G.el(st.note, "ef-note"));
}
function dialCard() {
  box.hidden = false; box.innerHTML = ""; const tk = task(), phone = tk.type === "phone";
  head(phone ? `Send it back · ${st.sent.length + 1} of ${tk.digits.length}` : "Touch each one to count, then signal");
  if (phone) box.append(G.el(`<strong style="letter-spacing:.2em;min-width:0">${tk.digits.map((_, i) => st.sent[i] ?? "·").join("")}</strong>`, "ef-count"));
  const c = G.el("<strong></strong><span></span>", "ef-count"); c.querySelector("strong").textContent = st.dial; c.querySelector("span").textContent = word(st.dial); box.append(c);
  const r = row(), top = phone ? 9 : MAX;
  const turn = (d) => { const v = Math.max(0, Math.min(top, st.dial + d)); if (v === st.dial) return; st.dial = v; G.sfx.play("tick"); sp.say(cap(word(v)) + "."); st.note = ""; dialCard(); };
  if (!phone && tk.n > 9) button(r, "−10", "", () => turn(-10));
  button(r, "◀", "", () => turn(-1), "One less"); button(r, "▶", "", () => turn(1), "One more");
  if (!phone && tk.n > 9) button(r, "+10", "", () => turn(10));
  button(r, "📣 Signal", "gold", phone ? sendDigit : sendCount);
  if (st.note) box.append(G.el(st.note, "ef-note"));
}
const redraw = () => { if (phase === "gather") gatherCard(); else if (phase === "count" || phase === "phone") dialCard(); };

/* ---------- gathering ---------- */
function take(l) {
  if (st.have + l.value > MAX) return;
  st.have += l.value; l.g.visible = false; l.back = 2.5; st.note = "";
  G.sfx.play("pickup"); ripple(l.x, l.z); hang(); gatherCard();
  sp.say(cap(word(st.have)) + "."); big(String(st.have), word(st.have));
}
function drop(v) { st.have = Math.max(0, st.have - v); st.note = ""; G.sfx.play("click"); hang(); gatherCard(); sp.say(cap(word(st.have)) + "."); if (atShip && st.have === task().n) deliver(); }
function deliver() {
  const tk = task(), s = asker(), d = tk.n - st.have;
  if (d !== 0) {
    st.errors++; G.sfx.play("wrong"); const g = gap(d);
    st.note = `${g} ${d > 0 ? `${d} missing.` : `${-d} too many.`}`; talk(s.cap, g, d > 0 ? `${d} missing` : `${-d} too many`); sp.say(g, { female: st.n % 3 === 1 }); gatherCard(); return;
  }
  phase = "done1"; box.hidden = true; me.aim = null; me.v = 0;
  lanterns.forEach((l) => (l.g.visible = false));
  talk(s.cap, SAYS.gracias.es, SAYS.gracias.en); sp.say(SAYS.gracias.es, { female: st.n % 3 === 1 }); G.sfx.play("levelup"); confetti(45);
  later(() => next(), 2300);
}

/* ---------- signalling ---------- */
function sendCount() {
  const tk = task(), s = asker();
  if (st.dial === tk.n) {
    phase = "done1"; box.hidden = true; const t = there(tk.n, tk.item);
    talk(s.cap, t, `There are ${tk.n} ${ITEMS[tk.item].en[1]}.`, 3400); sp.say(t, { female: st.n % 3 === 1 }); big(String(tk.n), word(tk.n)); G.sfx.play("levelup"); confetti(45);
    later(() => next(), 3000); return;
  }
  /* not yet: count them together, one by one, then try again */
  st.errors++; G.sfx.play("wrong"); phase = "teach"; box.hidden = true; st.counted = 0; const things = show.slice(1);
  things.forEach((o) => { o.counted = 0; o.halo.material.opacity = 0; });
  talk(s.cap, SAYS.mira.es, SAYS.mira.en, 1800); sp.say(SAYS.mira.es, { female: st.n % 3 === 1 });
  const step = tk.n > 12 ? 750 : 950;
  things.forEach((o, i) => later(() => { o.counted = ++st.counted; o.halo.material.opacity = 0.85; sp.say(cap(word(o.counted)) + "."); big(String(o.counted), word(o.counted)); }, 1900 + i * step));
  later(() => { phase = "count"; st.note = `${there(tk.n, tk.item)} Set the dial and signal.`; sp.say(there(tk.n, tk.item)); dialCard(); }, 2100 + tk.n * step);
}
function sendDigit() {
  const tk = task(), want = +tk.digits[st.sent.length], s = asker();
  if (st.dial !== want) { st.errors++; G.sfx.play("wrong"); st.note = "Listen once more, slowly."; talk(s.cap, "¿Cómo?", "Sorry?", 1500); say(true); dialCard(); return; }
  st.sent.push(st.dial); G.sfx.play("pickup"); big(String(st.dial), word(st.dial)); st.note = ""; st.dial = 0;
  if (st.sent.length < tk.digits.length) return dialCard();
  phase = "done1"; box.hidden = true; talk(s.cap, SAYS.listo.es, SAYS.listo.en); later(() => sp.say(SAYS.listo.es), 500); G.sfx.play("levelup"); confetti(45);
  later(() => next(), 2400);
}

/* ---------- the flow of a level ---------- */
function begin() {
  const tk = task(), s = asker(); Object.assign(st, { have: 0, counted: 0, dial: 0, sent: [], note: "", seen: false, en: lvl === 0 && st.n === 0 });
  hang(); clearShow(); float(tk); ships.forEach((o) => (o.ring.visible = o.beam.visible = false)); paintScore();
  s.ring.visible = s.beam.visible = tk.type === "gather";
  if (tk.type === "gather") {
    phase = "gather"; setGoal(st.n === 0 && lvl === 0 ? "Touch the water to sail. Gather lanterns, then sail to the golden ring." : "Gather them, then sail to the ship in the ring.");
    if (tk.age) { talk(s.cap, SAYS.cumple.es, SAYS.cumple.en, 2000); sp.say(SAYS.cumple.es, { female: st.n % 3 === 1 }); later(() => phase === "gather" && say(), 2300); } else later(() => phase === "gather" && say(), 400);
    gatherCard();
  } else {
    me.aim = null; me.v = 0;
    if (tk.type === "count") { me.x = 0; me.z = -6; me.h = Math.PI; buildShow(tk); phase = "count"; setGoal(`The beam found something. ${howMany(tk.item)}`); }
    else { me.x = 0; me.z = -6; me.h = st.camH = Math.PI; phase = "phone"; setGoal("A captain gives you a telephone number. Send it back."); }
    dialCard(); later(() => phase === tk.type && say(), 400);
  }
}
function next() { st.n++; W.wake(st.n / st.tasks.length); if (st.n < st.tasks.length) begin(); else fiesta(); }
function fiesta() {
  phase = "fiesta"; phaseT = 0; box.hidden = bubble.hidden = true; talker = null; setGoal(""); score.hidden = true; clearShow(); W.wake(1); confetti(130); G.sfx.play("levelup"); big("¡Bravo!"); sp.say(tx(SAYS.fiesta, getVariant()));
}
function finish() {
  phase = "done";
  const stars = st.errors <= 1 ? 3 : st.errors <= 4 ? 2 : 1;
  const msg = `${st.dolphins} dolphins sailed with you. ${["Uno a cinco: yours.", "You can count to ten.", "Hay… and you know how many.", "Diez and three make trece.", "Veinte, treinta: no problem.", "Happy birthday, and your call got through."][lvl]}`;
  unbox(G, T, () => G.win(lvl, stars, msg, start));
}
function start(i) {
  lvl = i; timers.forEach(clearTimeout); timers = []; UI.querySelectorAll(".ef-big,.ef-conf").forEach((e) => e.remove());
  const lv = LEVELS[i];
  Object.assign(me, { x: 0, z: 8, h: Math.PI, v: 0, aim: null });
  st = { n: 0, errors: 0, dolphins: 0, have: 0, tasks: lv.tasks, camH: Math.PI };
  hang(); clearShow(); lanterns.forEach((l) => S.scene.remove(l.g)); lanterns = []; W.wake(0);
  box.hidden = bubble.hidden = score.hidden = true; talker = null; setGoal(""); phase = "card";
  const s = G.screen(`<h2>${lv.title}</h2><p>${lv.sub}</p><button type="button" class="pk-btn">▶ Play</button>`);
  s.querySelector("button").onclick = () => { G.closeScreen(); G.sfx.play("click"); music.start(); begin(); };
}

(async () => {
  S = await stage3d(G, { sky: 0x0b1238, fov: 50, sun: 0.75, amb: 0.85, shadow: 26 }); if (!S) return; T = S.THREE;
  S.camera.far = 900; S.camera.updateProjectionMatrix();
  S.sun.color.set(0xb8c8ff); S.hemi.color.set(0x8a9aff); S.hemi.groundColor.set(0x5a3a5a);
  K = kit(T); W = bayWorld(S, K, still); me = buildMe(); buildShips(); softShadows(T, S.renderer, S.sun, 26, 2048);
  { const town = new T.DirectionalLight(0xff9a4a, 0.24); town.position.set(30, 9, -40); S.scene.add(town); }
  const rg = new T.TorusGeometry(0.6, 0.06, 6, 28);
  ripples = Array.from({ length: 16 }, () => { const m = new T.Mesh(rg, new T.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.06; S.scene.add(m); return { m, a: 1 }; });
  booms = Array.from({ length: 100 }, () => { const h = glow(T, 0xffffff, 3.8, 0); h.material.fog = false; S.scene.add(h); return { h, a: 1, v: new T.Vector3() }; });
  wakeDots = Array.from({ length: 60 }, () => { const h = glow(T, 0x50ffe0, 0.7, 0); S.scene.add(h); return { h, a: 1 }; });
  { const g = critter("delfin"); g.scale.setScalar(1.3); g.visible = false; S.scene.add(g); dolphin = { g, t: 5, age: 9, x: 0, z: 0, got: false }; }
  marker = new T.Mesh(new T.TorusGeometry(0.75, 0.11, 8, 32), new T.MeshBasicMaterial({ color: 0x9fffe8, transparent: true, opacity: 0.9 })); marker.rotation.x = Math.PI / 2; marker.visible = false; S.scene.add(marker);

  const rc = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3(); let holding = false, dotAt = 0, dotN = 0;
  const ray = (e) => { const r = S.el.getBoundingClientRect(); rc.setFromCamera({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 }, S.camera); };
  const steer = (e) => {
    ray(e);
    const s = ships.find((x) => rc.ray.distanceSqToPoint(new T.Vector3(x.x, 2.5, x.z)) < 9);
    if (s) return (me.aim = { x: s.x, z: s.z, ship: s });
    if (rc.ray.intersectPlane(plane, hit)) me.aim = { x: Math.max(-AREA.x, Math.min(AREA.x, hit.x)), z: Math.max(AREA.z1, Math.min(AREA.z0, hit.z)) };
  };
  const v3 = new T.Vector3();
  const touchShow = (e) => { ray(e); let best = null, d = 1.6; for (const o of show.slice(1)) { o.g.getWorldPosition(v3); v3.y += 0.7; const q = rc.ray.distanceSqToPoint(v3); if (q < d && !o.counted) { d = q; best = o; } } if (best) countOne(best); };
  S.el.addEventListener("pointerdown", (e) => { if (G.paused) return; if (phase === "fiesta" && phaseT > 1.5) return finish(); if (phase === "count") return touchShow(e); if (phase !== "gather") return; holding = true; S.el.setPointerCapture(e.pointerId); steer(e); if (me.aim) ripple(me.aim.x, me.aim.z); });
  S.el.addEventListener("pointermove", (e) => { if (holding && phase === "gather" && !G.paused) steer(e); });
  ["pointerup", "pointercancel"].forEach((n) => S.el.addEventListener(n, () => (holding = false)));
  const down = keys({});
  onVariant(redraw);

  const camP = new T.Vector3(), look = new T.Vector3(), now = new T.Vector3(); let first = true, offset = 0, sideOff = 0, boom = 0;
  S.run((dt, t) => {
    const run = !G.paused; if (run) phaseT += dt;
    W.tick(t);
    if (run && phase === "gather") {
      let want = 0;
      const turn = (down.ArrowLeft || down.a ? 1 : 0) - (down.ArrowRight || down.d ? 1 : 0), push = (down.ArrowUp || down.w ? 1 : 0) - (down.ArrowDown || down.s ? 0.6 : 0);
      if (turn || push) { me.aim = null; me.h += turn * dt * 2.2; want = push * 9; }
      else if (me.aim) {
        const dx = me.aim.x - me.x, dz = me.aim.z - me.z, d = Math.hypot(dx, dz), diff = Math.atan2(Math.sin(Math.atan2(dx, dz) - me.h), Math.cos(Math.atan2(dx, dz) - me.h));
        me.h += Math.max(-dt * 2.8, Math.min(dt * 2.8, diff)); want = Math.min(9, d * 1.8) * Math.max(0.25, Math.cos(diff)); if (d < 1.1) me.aim = null;
      }
      me.v += (want - me.v) * Math.min(1, dt * 2.5);
    } else me.v *= Math.max(0, 1 - dt * 3);
    if (run) {
      me.x = Math.max(-AREA.x, Math.min(AREA.x, me.x + Math.sin(me.h) * me.v * dt)); me.z = Math.max(AREA.z1, Math.min(AREA.z0, me.z + Math.cos(me.h) * me.v * dt));
      let close = false;
      ships.forEach((s) => {
        const dx = me.x - s.x, dz = me.z - s.z, d = Math.hypot(dx, dz) || 1;
        if (d < 4.6) { me.x = s.x + (dx / d) * 4.6; me.z = s.z + (dz / d) * 4.6; me.v *= 0.9; }
        if (phase === "gather" && s === asker() && d < 5.6) { close = true; if (!atShip && st.have > 0) { if (me.aim?.ship === s) me.aim = null; deliver(); } }
      });
      atShip = close;
      if (phase === "gather") for (const l of lanterns) { if (l.g.visible) { if (Math.hypot(l.x - me.x, l.z - me.z) < 2) take(l); } else if ((l.back -= dt) <= 0) place(l); }
      dotAt += dt * Math.abs(me.v); if (dotAt > 0.45) { dotAt = 0; const d = wakeDots[dotN++ % wakeDots.length]; d.a = 0; d.h.position.set(me.x - Math.sin(me.h) * 2.8 + (Math.random() - 0.5) * 1.6, 0.15, me.z - Math.cos(me.h) * 2.8 + (Math.random() - 0.5) * 1.6); if (dotN % 4 === 0) ripple(d.h.position.x, d.h.position.z); }
    }
    me.g.position.set(me.x, Math.sin(t * 1.8) * 0.06, me.z); me.g.rotation.set(0, me.h, still ? 0 : Math.sin(t * 1.3) * 0.02);
    me.g.visible = !(phase === "count" || phase === "teach");
    me.sailor.userData.wave(t, phase === "fiesta" || phase === "done1");
    me.held.children.forEach((l, i) => (l.rotation.z = still ? 0 : Math.sin(t * 2.4 + i) * 0.1));
    for (const l of lanterns) if (l.g.visible) { l.g.position.y = 0.62 + Math.sin(t * 2 + l.x) * 0.1; l.g.rotation.y = t * 0.5; }
    ships.forEach((s, i) => { s.g.position.y = Math.sin(t * 1.2 + i * 2) * 0.08; s.cap.userData.wave(t + i, s.beam.visible || phase === "fiesta"); if (s.ring.visible) { s.ring.scale.setScalar(1 + Math.sin(t * 4) * 0.04); s.beam.material.opacity = 0.55 + Math.sin(t * 3) * 0.2; } });
    for (const o of show.slice(1)) {
      if (o.item === "delfin") { o.g.position.y = o.y + Math.sin(t * 1.6 + o.p) * 0.22; o.g.rotation.x = Math.cos(t * 1.6 + o.p) * 0.14; o.g.userData.tail.rotation.x = Math.sin(t * 5 + o.p) * 0.35; } else if (o.item === "barco") o.g.rotation.z = Math.sin(t * 1.5 + o.p) * 0.07; else o.g.rotation.y = Math.sin(t * 0.8 + o.p) * 0.3;
      o.g.scale.setScalar(o.counted ? 1.15 : 1);
    }
    /* a dolphin leaps ahead now and then: sail close to greet it */
    if (run && phase === "gather") dolphin.t -= dt;
    if (dolphin.t <= 0) { dolphin.t = 7 + Math.random() * 5; dolphin.got = false; dolphin.age = 0; dolphin.x = Math.max(-AREA.x, Math.min(AREA.x, me.x + Math.sin(me.h) * 7 + (Math.random() - 0.5) * 6)); dolphin.z = Math.max(AREA.z1, Math.min(AREA.z0, me.z + Math.cos(me.h) * 7)); ripple(dolphin.x, dolphin.z); }
    if (dolphin.age < 1.7) { if (run) dolphin.age += dt; const k = dolphin.age / 1.7; dolphin.g.visible = k < 1; dolphin.g.userData.tail.rotation.x = Math.sin(dolphin.age * 11) * 0.45; dolphin.g.position.set(dolphin.x + (k - 0.5) * 5, Math.sin(k * Math.PI) * 3 - 0.9, dolphin.z); dolphin.g.rotation.set(-Math.cos(k * Math.PI) * 0.9, Math.PI / 2, 0, "YXZ"); if (phase === "gather" && !dolphin.got && Math.hypot(dolphin.x - me.x, dolphin.z - me.z) < 5) { dolphin.got = true; st.dolphins++; G.sfx.play("splash"); paintScore(); } } else dolphin.g.visible = false;
    marker.visible = !!me.aim && phase === "gather"; if (me.aim) { marker.position.set(me.aim.x, 0.12, me.aim.z); marker.scale.setScalar(1 + Math.sin(t * 6) * 0.1); }
    for (const r of ripples) { if (r.a >= 1) continue; r.a += dt * 0.7; r.m.scale.setScalar(1 + r.a * 3.4); r.m.material.opacity = Math.max(0, 0.4 * (1 - r.a)); }
    for (const d of wakeDots) { if (d.a >= 1) continue; d.a += dt * 0.6; d.h.material.opacity = Math.max(0, 0.75 * (1 - d.a)); }
    for (const b of booms) { if (b.a >= 1) continue; b.a += dt * 0.6; b.v.y -= dt * 3; b.h.position.addScaledVector(b.v, dt); b.v.multiplyScalar(1 - dt * 1.1); b.h.material.opacity = Math.max(0, 1 - b.a); }

    /* camera: behind your boat; a wider sweep for the festival */
    let wantOffset = 0, fast = 3;
    const side = !box.hidden && S.aspect > 1.1 ? box.offsetWidth + 8 : 0, uiH = !box.hidden && !side ? box.offsetHeight + 8 : 0;
    if (phase === "gather" || phase === "done1" || phase === "phone") {
      st.camH += Math.atan2(Math.sin(me.h - st.camH), Math.cos(me.h - st.camH)) * Math.min(1, dt * 1.6);
      const back = S.aspect < 1 ? 11 : 12, up = S.aspect < 1 ? 7.4 : 7;
      camP.set(me.x - Math.sin(st.camH) * back, up, me.z - Math.cos(st.camH) * back); look.set(me.x + Math.sin(st.camH) * 8, 3.2, me.z + Math.cos(st.camH) * 8); wantOffset = uiH / 2 + 20;
    } else if (phase === "count" || phase === "teach") {
      /* seen from your own deck: your boat steps out of the way of what you are counting */
      const ahead = 0.5; st.camH = me.h;
      camP.set(me.x + Math.sin(me.h) * ahead, S.aspect < 1 ? 7 : 5.6, me.z + Math.cos(me.h) * ahead); look.set(me.x + Math.sin(me.h) * 11, 0.9, me.z + Math.cos(me.h) * 11); wantOffset = uiH / 2 - 20;
    } else if (phase === "fiesta" || phase === "done") {
      const a = still ? 0 : Math.sin(phaseT * 0.25) * 0.5; camP.set(me.x + Math.sin(a) * 22, 9 + phaseT * 0.5, me.z + Math.cos(a) * 22); look.set(-3, 14, AREA.z1 - 8); fast = 1.5;
      if (phase === "fiesta") { setGoal(phaseT > 1.5 ? "All of San Juan is awake! Tap to go on." : ""); if (run) { boom -= dt; if (boom <= 0 && !still) { boom = 0.55; firework(); } } if (phaseT > 10) finish(); }
    } else { const a = still ? 0.15 : Math.sin(t * 0.07) * 0.7; camP.set(Math.sin(a) * 16, 11, 20); look.set(0, 7, -34); }
    offset = first ? wantOffset : offset + (wantOffset - offset) * Math.min(1, dt * 6);
    sideOff += (side / 2 - sideOff) * Math.min(1, dt * 6); S.camera.setViewOffset(S.w, S.h, sideOff, offset, S.w, S.h);
    const k = first ? 1 : Math.min(1, dt * fast); first = false;
    S.camera.position.lerp(camP, k); now.lerp(look, k); S.camera.lookAt(now);
    S.sun.position.set(me.x - 16, 26, me.z + 8); S.sun.target.position.set(me.x, 0, me.z - 8);
    if (talker) { if (performance.now() > talker.until) { bubble.hidden = true; talker = null; } else { talker.at.getWorldPosition(v3); v3.y += 3.4; v3.project(S.camera); const w = bubble.offsetWidth / 2 + 8; bubble.style.left = Math.max(w, Math.min(S.w - side - w, (v3.x * 0.5 + 0.5) * S.w)) + "px"; bubble.style.top = Math.max(135, Math.min(S.h - uiH - 6, (-v3.y * 0.5 + 0.5) * S.h)) + "px"; } }
  });

  window.__pl = () => ({ st, phase, lvl, me, S, ships, lanterns, show, go: (i) => { G.closeScreen(); start(i); }, begin: () => { G.closeScreen(); begin(); }, take: (v = 1) => { const l = lanterns.find((x) => x.g.visible && x.value === v); l && take(l); }, deliver: () => deliver(), count: () => show.slice(1).forEach(countOne), finish: () => finish() });
  const menu = () => { phase = "menu"; setGoal(""); clearShow(); box.hidden = score.hidden = bubble.hidden = true; G.menu(start, { en: "Sail San Juan bay at night and learn your Spanish numbers." }); };
  variantChip(G, sp).style.cssText = "bottom:auto;top:66px;right:8px";
  if (chosen()) menu(); else chooseVariant(G, sp, menu);
})();
