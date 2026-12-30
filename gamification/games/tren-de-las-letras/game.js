/* El tren de las letras: drive the night train to Salamanca. The conductor says a Spanish sound or letter; you steer the
   engine under the lantern that carries it. Every letter caught lights a lamp on the train and hangs a word in the sky.
   The sky runs from deep night to dawn as you travel, and the cathedral of Salamanca rises at the end of the line.
   For English speakers, with Spanish from Spain or from Latin America (engine/es-kit.js). No fail state. */
import { createGame } from "../../engine/pl-kit.js?v=9";
import { createMusic } from "../../engine/pl-music.js?v=4";
import { stage3d, buttons, keys } from "../../engine/pl-3d.js?v=1";
import { landscape } from "../../engine/pl-world.js?v=4";
import { createSpeaker, chooseVariant, variantChip, chosen, getVariant, onVariant } from "../../engine/es-kit.js?v=2";

const G = createGame({ id: "tren-de-las-letras", name: { en: "El tren de las letras", es: "El tren de las letras" }, levels: 5, theme: { bg: "#141838", sig: "#ffd98a" }, only: "en" });
const music = createMusic(G, {}); addEventListener("pointerdown", () => music.start(), { once: true });
const sp = createSpeaker(G, music);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- the Spanish ---------- */
/* name: how the letter is called. word/emoji: the thing it brings to life. tip: how to hear it. */
const L = (ch, name, word, en, emoji, tip, x = {}) => ({ ch, name, word, en, emoji, tip, ...x });
const ALL = [
  L("A", "a", "árbol", "tree", "🌳", "Like a in father."), L("E", "e", "estrella", "star", "⭐", "Like e in bet."),
  L("I", "i", "isla", "island", "🏝️", "Like ee in see."), L("O", "o", "oveja", "sheep", "🐑", "A short, round o."), L("U", "u", "uvas", "grapes", "🍇", "Like oo in moon."),
  L("H", "hache", "helado", "ice cream", "🍨", "H is silent: helado sounds like 'elado'."), L("J", "jota", "jamón", "ham", "🍖", "A breathy h, from the throat."),
  L("LL", "elle", "llave", "key", "🔑", "Like y in yes."), L("Ñ", "eñe", "niño", "boy", "👦", "Like ny in canyon."), L("R", "erre", "perro", "dog", "🐕", "Tap it once, roll it when double: perro."),
  L("B", "be", "barco", "boat", "⛵", "B and V sound the same in Spanish."), L("C", "ce", "casa", "house", "🏠", "Before e or i, C changes.", { tip: "" }),
  L("D", "de", "dado", "dice", "🎲", "Soft, with the tongue on the teeth."), L("F", "efe", "flor", "flower", "🌸", "Like English f."), L("G", "ge", "gato", "cat", "🐈", "Hard before a, o, u. Breathy before e, i."),
  L("K", "ka", "koala", "koala", "🐨", "Rare: only in borrowed words."), L("M", "eme", "mano", "hand", "✋", "Like English m."), L("N", "ene", "nube", "cloud", "☁️", "Like English n."),
  L("P", "pe", "pan", "bread", "🍞", "Without the puff of air."), L("Q", "cu", "queso", "cheese", "🧀", "Qu sounds like k."), L("S", "ese", "sol", "sun", "☀️", "Like English s."),
  L("T", "te", "tren", "train", "🚂", "Tongue on the teeth."), L("V", "uve", "vaca", "cow", "🐄", "Sounds like B.", { latam: "ve" }),
  L("W", "uve doble", "wifi", "wifi", "📶", "Borrowed words only.", { latam: "doble ve" }), L("X", "equis", "xilófono", "xylophone", "🎶", "Like ks."),
  L("Y", "i griega", "yate", "yacht", "🛥️", "Like y in yes.", { latam: "ye" }), L("Z", "zeta", "zapato", "shoe", "👞", "")
];
const BY = Object.fromEntries(ALL.map((x) => [x.ch, x]));
const tipOf = (x) => x.ch === "Z" ? (getVariant() === "es" ? "In Spain, like th in think." : "In Latin America, like s.") : x.ch === "C" ? (getVariant() === "es" ? "Before e or i, like th in think." : "Before e or i, like s.") : x.tip;
const nameOf = (x) => (getVariant() === "latam" && x.latam) || x.name;
const sayLetter = (x, slow) => sp.say(nameOf(x), { key: "letter-" + x.ch, slow });
const sayWord = (x) => sp.say(x.word, { key: "word-" + x.ch });
let myName = ""; try { myName = localStorage.getItem("pl-es-name") || ""; } catch {}

const LEVELS = [
  { title: "The five vowels", sub: "Spanish has five vowel sounds, and they never change.", seq: () => [..."AEIOU", ...shuffle([..."AEIOU"])], teach: 5, pool: [..."AEIOU"] },
  { title: "Tricky letters", sub: "h, j, ll, ñ and r surprise English speakers.", seq: () => ["H", "J", "LL", "Ñ", "R", ...shuffle(["H", "J", "LL", "Ñ", "R"])], teach: 5, pool: ["H", "J", "LL", "Ñ", "R"] },
  { title: "The alphabet", sub: "Twelve more letters, by their Spanish names.", seq: () => shuffle([..."BCDFGKMNPQSTVWXYZ"]).slice(0, 12), teach: 4, pool: [..."BCDFGKMNPQSTVWXYZ"] },
  { title: "Spell the city", sub: "Listen and catch the letters of SALAMANCA.", seq: () => [..."SALAMANCA"], teach: 0, pool: [..."SALMNCEOTR"], spell: "SALAMANCA" },
  { title: "Spell your name", sub: "Say hello at Salamanca station.", seq: () => spellOf(myName), teach: 0, pool: [..."AEIOULMNRSTC"], spell: "name" }
];
const spellOf = (n) => (n.toUpperCase().replace(/[^A-ZÑ]/g, (c) => (c === "Ñ" ? c : c.normalize("NFD").replace(/[^A-Z]/g, ""))).split("").filter((c) => BY[c]).slice(0, 12));
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- screen furniture ---------- */
document.head.insertAdjacentHTML("beforeend", `<style>
.tl{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:system-ui;color:#fff}
.tl-call{position:absolute;left:8px;right:8px;top:8px;margin:auto;max-width:560px;display:flex;gap:10px;align-items:center;background:linear-gradient(165deg,rgba(38,31,66,.95),rgba(14,11,28,.96));border:1px solid #c99a3bcc;border-radius:22px;padding:9px 12px;box-shadow:0 14px 34px #000a,inset 0 1px 0 #ffffff22;font-family:EsSans,system-ui}
.tl-call b{flex:1;font:800 15px/1.25 system-ui}.tl-call .big{font:700 38px/1 EsSerif,Georgia,serif;color:#fbe7b0;min-width:42px;text-align:center}.tl-call button{pointer-events:auto}
.tl-board{position:absolute;left:8px;right:8px;top:80px;display:flex;gap:4px;justify-content:center;flex-wrap:wrap}
.tl-board i{font-style:normal;min-width:24px;padding:3px 4px;border-radius:6px;background:rgba(10,10,30,.75);border:1px solid #ffd98a66;text-align:center;font:900 15px Georgia,serif;color:#ffffff55}.tl-board i.on{background:#ffd98a;color:#2a1608}
.tl-card{position:absolute;left:8px;right:8px;bottom:62px;margin:auto;max-width:520px;display:flex;gap:12px;align-items:center;background:linear-gradient(180deg,#fffaf0,#f4e6c6);color:#2e1c0c;border:1px solid #c99a3b;border-radius:22px;padding:10px 14px;box-shadow:0 16px 36px #000a,inset 0 0 0 4px #fff8;font-family:EsSans,system-ui;pointer-events:auto}
.tl-card .e{font-size:38px;line-height:1}.tl-card div{flex:1;font:700 13px/1.3 system-ui}.tl-card div b{font-size:19px;display:block}
.tl-say{position:absolute;left:8px;bottom:10px;max-width:52%;font:600 12px EsSans,system-ui;color:#fbe7b0;background:rgba(20,16,40,.92);border:1px solid #c99a3b80;border-radius:14px;padding:7px 11px}
.tl-name{width:100%;font:800 22px system-ui;text-align:center;min-height:52px;border-radius:12px;border:3px solid #ffd98a;margin:6px 0 10px}
</style>`);
const UI = G.el("", "tl"); G.stage.append(UI);
const el = (cls) => { const d = G.el("", cls); UI.append(d); d.hidden = true; return d; };
const call = el("tl-call"), board = el("tl-board"), card = el("tl-card"), tipBox = el("tl-say");
call.innerHTML = `<span class="big" id="tl-big">?</span><b id="tl-text"></b><button type="button" class="es-say" id="tl-again" aria-label="Hear it again">🔊</button><button type="button" class="es-say" id="tl-slow" aria-label="Hear it slowly">🐢</button>`;
const $ = (id) => document.getElementById(id);

/* ---------- state ---------- */
const LANES = [-4.2, 0, 4.2], SPEEDS = [["Gentle", 11], ["Medium", 16], ["Fast", 22]];
let S, T, train, land, world, stars, skyline, wheels = [], smoke = [], cargo = [], lantern = [], st = null, lane = 1, speedI = 0, live = false, lvl = 0, bars, cardT = 0;
const C = (h) => new T.Color(h);

/* a picture or a letter painted onto a sprite */
function paint(draw, w = 256, h = 256) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); return new T.CanvasTexture(c); }
const sprite = (tex, s) => { const m = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); m.scale.set(s, s, 1); return m; };
const letterTex = (ch) => paint((x) => { const g = x.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, "#fff7d0"); g.addColorStop(0.55, "#ffcf5a"); g.addColorStop(0.62, "rgba(255,180,60,.45)"); g.addColorStop(1, "rgba(255,160,40,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.fillStyle = "#4a1c08"; x.font = `900 ${ch.length > 1 ? 92 : 116}px Georgia,serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ch, 128, 136); });
const emojiTex = (e) => paint((x) => { x.font = "180px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(e, 128, 140); });

/* ---------- the engine ---------- */
function makeTrain() {
  const g = new T.Group(), m = (c, o) => S.mat(c, o), add = (geo, mat, x, y, z, p = g) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  const red = m(0xb3263a, { roughness: 0.35, metalness: 0.3 }), dark = m(0x23232e, { metalness: 0.5, roughness: 0.4 }), gold = m(0xe8b84a, { metalness: 0.8, roughness: 0.25 });
  const boiler = add(new T.CylinderGeometry(1.05, 1.05, 4, 24), red, 0, 2, -1.2); boiler.rotation.x = Math.PI / 2;
  for (const z of [-3.1, -1.6, -0.1]) add(new T.TorusGeometry(1.08, 0.08, 8, 28), gold, 0, 2, z);
  const nose = add(new T.CylinderGeometry(1.12, 1.12, 0.5, 24), dark, 0, 2, -3.45); nose.rotation.x = Math.PI / 2;
  const lamp = add(new T.SphereGeometry(0.34, 16, 12), new T.MeshBasicMaterial({ color: 0xfff2b0 }), 0, 2.55, -3.8);
  const beam = new T.Mesh(new T.ConeGeometry(2.6, 16, 24, 1, true), new T.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.09, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); beam.rotation.x = Math.PI / 2; beam.position.set(0, 2.3, -11.6); g.add(beam);
  add(new T.CylinderGeometry(0.42, 0.28, 1.2, 16), dark, 0, 3.5, -2.6); add(new T.TorusGeometry(0.42, 0.09, 8, 20), gold, 0, 4.1, -2.6).rotation.x = Math.PI / 2;
  add(new T.SphereGeometry(0.45, 16, 12), gold, 0, 3.05, -0.9);
  add(new T.BoxGeometry(2.6, 1.3, 2), red, 0, 1.85, 1.6); for (const x of [-1.2, 1.2]) add(new T.BoxGeometry(0.16, 1.1, 0.16), gold, x, 3, 2.5); add(new T.BoxGeometry(3, 0.2, 0.5), dark, 0, 3.6, 2.5); add(new T.SphereGeometry(0.42, 16, 12), m(0xf0c29a), 0, 2.9, 1.7); add(new T.CylinderGeometry(0.45, 0.45, 0.28, 16), m(0x1e2a6a), 0, 3.3, 1.7);
  for (const x of [-1.31, 1.31]) { add(new T.BoxGeometry(0.06, 0.6, 0.9), new T.MeshBasicMaterial({ color: 0xffdf8a }), x, 2, 1.6); add(new T.BoxGeometry(0.14, 0.18, 6.2), gold, x * 0.96, 1.15, -0.5); }
  add(new T.BoxGeometry(2.3, 0.5, 6.4), dark, 0, 0.95, -0.5);
  const cow = add(new T.ConeGeometry(1.35, 1.1, 4), dark, 0, 0.75, -4.1); cow.rotation.set(-Math.PI / 2, Math.PI / 4, 0); cow.scale.y = 0.8;
  for (const x of [-1.2, 1.2]) for (const [z, r] of [[-2.6, 0.55], [-1.2, 0.55], [0.9, 0.85]]) { const w = new T.Group(); w.position.set(x, r, z); g.add(w); add(new T.TorusGeometry(r - 0.08, 0.1, 8, 22), gold, 0, 0, 0, w).rotation.y = Math.PI / 2; for (let k = 0; k < 4; k++) add(new T.BoxGeometry(0.08, r * 1.8, 0.08), dark, 0, 0, 0, w).rotation.x = (k * Math.PI) / 4; wheels.push(w); }
  g.userData.lamp = lamp;
  return g;
}

/* ---------- the line: rails, sleepers, villages, holm oaks, bridges, the city ---------- */
function build(len) {
  if (world) S.scene.remove(world); world = new T.Group(); S.scene.add(world);
  const inst = (geo, mat, n, fill) => { const m = new T.InstancedMesh(geo, mat, n), d = new T.Object3D(); for (let i = 0; i < n; i++) { d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); fill(d, i); d.updateMatrix(); m.setMatrixAt(i, d.matrix); } m.frustumCulled = false; world.add(m); return m; };
  const end = len - 12, total = end + 190, R = () => Math.random();
  for (const x of LANES) for (const o of [-1.1, 1.1]) { const r = new T.Mesh(new T.BoxGeometry(0.12, 0.14, total), S.mat(0xaab4c8, { metalness: 0.7, roughness: 0.3 })); r.position.set(x + o, 0.14, 40 - total / 2); world.add(r); }
  inst(new T.BoxGeometry(3.1, 0.1, 0.45), S.mat(0x4a3226), Math.floor(total / 2) * 3, (d, i) => d.position.set(LANES[i % 3], 0.05, 40 - Math.floor(i / 3) * 2));
  inst(new T.BoxGeometry(13, 0.04, total), S.mat(0x57505c, { roughness: 1 }), 1, (d) => d.position.set(0, 0.0, 40 - total / 2));
  const side = (i) => (i % 2 ? 1 : -1);
  /* holm oaks (encinas), poplars and golden wheat */
  const oaks = Math.floor(total / 6), oak = Array.from({ length: oaks }, (_, i) => [side(i) * (10 + R() * 55), 30 - R() * total, 0.7 + R()]);
  inst(new T.CylinderGeometry(0.25, 0.4, 2, 6), S.mat(0x5a3a28), oaks, (d, i) => { const [x, z, s] = oak[i]; d.position.set(x, s, z); d.scale.setScalar(s); });
  inst(new T.IcosahedronGeometry(1.8, 1), S.mat(0x3f6a45, { flatShading: true }), oaks, (d, i) => { const [x, z, s] = oak[i]; d.position.set(x, 2.8 * s, z); d.scale.set(s * 1.2, s * 0.85, s * 1.2); });
  inst(new T.ConeGeometry(0.22, 0.8, 5), S.mat(0xd8b050), Math.floor(total * 1.5), (d) => d.position.set((R() < 0.5 ? -1 : 1) * (7.4 + R() * 24), 0.4, 30 - R() * total));
  /* stone villages with warm windows */
  const stone = [0xd9a860, 0xc8925a, 0xe0b878];
  for (let z = -30, k = 0; z > -len; z -= 46, k++) {
    const x = side(k) * (15 + R() * 10);
    for (let j = 0; j < 4; j++) { const h = 2 + R() * 2, w = 2.4 + R() * 1.6, hx = x + side(k) * j * 2.6 + R(), hz = z - j * 3.4; S.box(w, h, w, stone[j % 3], hx, h / 2, hz, world); const roof = S.cone(w * 0.82, 1.4, 0x9a4030, hx, h + 0.7, hz, world, 4); roof.rotation.y = Math.PI / 4; const win = new T.Mesh(new T.PlaneGeometry(0.5, 0.6), new T.MeshBasicMaterial({ color: 0xffd97a })); win.position.set(hx - side(k) * (w / 2 + 0.02), h * 0.5, hz); win.rotation.y = -side(k) * Math.PI / 2; world.add(win); }
    if (k % 2) { S.box(2.2, 7, 2.2, 0xd9a860, x + side(k) * 8, 3.5, z - 8, world); S.cone(1.8, 2.6, 0x7a3a2a, x + side(k) * 8, 8.3, z - 8, world, 4); }
  }
  /* lamp posts beside the line, and stone arches to pass under */
  const posts = Math.floor(total / 24);
  inst(new T.CylinderGeometry(0.1, 0.14, 4, 6), S.mat(0x22222c), posts * 2, (d, i) => d.position.set(side(i) * 7, 2, 10 - Math.floor(i / 2) * 24));
  inst(new T.SphereGeometry(0.32, 10, 8), new T.MeshBasicMaterial({ color: 0xffdf8a }), posts * 2, (d, i) => d.position.set(side(i) * 7, 4.2, 10 - Math.floor(i / 2) * 24));
  for (let z = -90; z > -len; z -= 170) { const a = new T.Mesh(new T.TorusGeometry(10, 0.8, 8, 36, Math.PI), S.mat(0xc8925a, { flatShading: true })); a.position.set(0, 6, z); world.add(a); for (const x of [-10, 10]) S.box(1.8, 6.4, 1.8, 0xc8925a, x, 3.2, z, world); }
  /* the city at the end of the line: the two cathedral domes and towers, golden stone */
  skyline = new T.Group(); skyline.position.set(0, 0, -end - 36); world.add(skyline);
  const gold = 0xe8b260, gl = { emissive: 0x6a3a10, emissiveIntensity: 0.55 };
  const b = (w, h, d, x, y, z) => S.box(w, h, d, gold, x, y, z, skyline, gl);
  b(26, 9, 8, 0, 4.5, 0); b(16, 14, 7, -2, 7, -2);
  for (const [x, h] of [[-12, 26], [11, 20]]) { b(5, h, 5, x, h / 2, 0); S.cone(2.6, 6, 0x9a4030, x, h + 3, 0, skyline, 8); }
  for (const [x, r, y] of [[-2, 4.6, 14], [6, 3, 9]]) { S.cyl(r, r, 4, gold, x, y + 2, -2, skyline, gl, 16); const dome = S.ball(r, 0xc9763a, x, y + 4, -2, skyline, gl); dome.scale.y = 1.15; S.cyl(0.5, 0.7, 2.4, gold, x, y + 4 + r * 1.2, -2, skyline, gl); }
  for (let i = -5; i <= 5; i++) S.cone(0.45, 2.2, gold, i * 2.4, 10, 4, skyline, 6);
  for (let i = 0; i < 26; i++) { const w = new T.Mesh(new T.PlaneGeometry(0.7, 1.4), new T.MeshBasicMaterial({ color: 0xfff0a0 })); w.position.set(-12 + (i % 13) * 2, 2.5 + Math.floor(i / 13) * 3.4, 4.03); skyline.add(w); }
  for (let i = 0; i < 40; i++) { const x = side(i) * (14 + R() * 60), h = 2 + R() * 5; b(3 + R() * 3, h, 3, x, h / 2, -R() * 20); S.cone(2.6, 1.6, 0x9a4030, x, h + 0.8, -10 - R(), skyline, 4); }
}
/* night to dawn as the journey goes */
const SKY = [[0x070b24, 0x1d2458], [0x1b2160, 0x6a4a8a], [0x3a5ab0, 0xffb07a], [0x5a9ae8, 0xffe3b0]];
function dawn(p) {
  const i = Math.min(2, Math.floor(p * 3)), f = Math.min(1, p * 3 - i);
  const mix = (k) => C(SKY[i][k]).lerp(C(SKY[i + 1][k]), f).getHex();
  land.setSky(mix(0), mix(1)); S.sun.intensity = 0.45 + p * 0.75; S.hemi.intensity = 0.6 + p * 0.35; stars.material.opacity = Math.max(0, 1 - p * 1.7);
}

/* ---------- play ---------- */
function steer(d) { if (!live) return; const n = Math.max(0, Math.min(2, lane + d)); if (n !== lane) { lane = n; G.sfx.play("tick"); } }
function clearRound() { lantern.forEach((o) => S.scene.remove(o)); lantern = []; }
function nextRound() {
  clearRound(); if (st.i >= st.seq.length) return arrive();
  const x = BY[st.seq[st.i]], lv = LEVELS[lvl], others = shuffle(lv.pool.filter((c) => c !== x.ch)).slice(0, 2), set = shuffle([x.ch, ...others]);
  st.target = x; st.teach = st.i < lv.teach; st.z = st.pos - (still ? 80 : 90); st.done = false;
  set.forEach((ch, k) => {
    const g = new T.Group(); g.position.set(LANES[k], 0, st.z); g.userData = { ch, lane: k };
    const s = sprite(letterTex(ch), 5.4); s.position.y = 3.6; g.add(s); S.cyl(0.07, 0.07, 1.6, 0x8a6a3a, 0, 6.2, 0, g); S.box(3.9, 0.18, 0.18, 0x6a4a2a, 0, 7, 0, g);
    for (const px of [-1.9, 1.9]) S.cyl(0.08, 0.1, 7, 0x6a4a2a, px, 3.5, 0, g);
    g.userData.s = s; S.scene.add(g); lantern.push(g);
  });
  showCall(); setTimeout(() => st && st.target === x && sayLetter(x), 250);
}
function showCall() {
  const x = st.target, spell = LEVELS[lvl].spell; call.hidden = false; $("tl-big").textContent = st.teach || st.misses > 0 ? x.ch : "?";
  $("tl-text").innerHTML = st.teach ? `Catch <u>${x.ch}</u>. It is called “${nameOf(x)}”.` : st.misses > 0 ? `This is “${nameOf(x)}”. Steer to ${x.ch}.` : "Listen. Which letter did you hear?";
  tipBox.hidden = !st.teach || !tipOf(x); tipBox.textContent = tipOf(x);
  if (spell) { board.hidden = false; board.innerHTML = st.seq.map((c, i) => `<i class="${i < st.i ? "on" : ""}">${i < st.i ? c : "·"}</i>`).join(""); }
}
function wordCard(x) {
  const diff = x.latam ? `<br>${getVariant() === "es" ? "Latin America" : "Spain"} says “${getVariant() === "es" ? x.latam : x.name}”.` : "";
  card.hidden = false; card.innerHTML = `<span class="e">${x.emoji}</span><div><b>${x.ch} · ${x.word}</b>${x.en}${diff}</div><button type="button" class="es-say" aria-label="Hear the word">🔊</button>`;
  card.querySelector("button").onclick = () => sayWord(x); tipBox.hidden = true; cardT = 3.6;
}
function pass() {
  const hit = lantern.find((g) => g.userData.lane === lane), x = st.target; st.done = true;
  if (hit.userData.ch === x.ch) {
    G.sfx.play("correct"); wordCard(x); setTimeout(() => sayWord(x), 450); st.i++; st.misses = 0; st.got++;
    /* the word comes to life in the sky, and a lamp joins the train */
    for (let k = 0; k < 7; k++) { const s = sprite(emojiTex(x.emoji), 2 + Math.random() * 3); s.position.set((k % 2 ? 1 : -1) * (8 + Math.random() * 14), 4 + Math.random() * 10, st.pos - 22 - k * 7); s.userData.born = performance.now(); S.scene.add(s); cargo.push(s); }
    const bulb = new T.Mesh(new T.SphereGeometry(0.2, 10, 8), new T.MeshBasicMaterial({ color: [0xff6a6a, 0xffd23f, 0x6ae08a, 0x6ac8ff, 0xd08aff][st.got % 5] })); const n = st.got - 1; bulb.position.set((n % 2 ? 1 : -1) * 1.38, 2.55, 0.3 - Math.floor(n / 2) * 0.55); train.add(bulb); st.bulbs.push(bulb);
    showCall(); call.hidden = true;
  } else {
    const picked = BY[hit.userData.ch]; G.sfx.play("wrong"); st.misses++; st.errors++;
    G.toast(`That lantern was ${picked.ch}, “${nameOf(picked)}”. Here it comes again.`, 2600); sayLetter(picked);
  }
  setTimeout(() => live && nextRound(), 2100);
}
function arrive() {
  live = false; st.arriving = 1; clearRound(); call.hidden = card.hidden = tipBox.hidden = true; bars.show(false); G.sfx.play("levelup");
  const lv = LEVELS[lvl], stars3 = st.errors === 0 ? 3 : st.errors <= 2 ? 2 : 1;
  const line = lv.spell === "name" ? `¡Hola! Me llamo ${myName}.` : lv.spell ? "¡Salamanca!" : "¡Muy bien!";
  setTimeout(() => sp.say(line), 600);
  setTimeout(() => G.win(lvl, stars3, lv.spell === "name" ? `“${line}” means “Hello! My name is ${myName}.” You are in Salamanca.` : `${line} You caught ${st.got} of ${st.seq.length} by ear.`, start), 3200);
}
function start(i) {
  lvl = i; const lv = LEVELS[i];
  if (lv.spell === "name" && !spellOf(myName).length) return askName(i);
  const seq = lv.seq(); st?.bulbs.forEach((b) => train.remove(b)); cargo.forEach((c) => S.scene.remove(c)); cargo = [];
  st = { seq, i: 0, pos: 0, errors: 0, misses: 0, got: 0, bulbs: [], done: true, len: seq.length * 118 + 40, arriving: 0, z: 0 };
  build(st.len); lane = 1; train.position.set(0, 0, 0); board.hidden = true; card.hidden = true;
  const intro = G.screen(`<h2>${lv.title}</h2><p>${lv.sub}</p><p><b>Swipe left or right</b> (or use the arrows) to drive under the lantern you hear.</p><button type="button" class="pk-btn">All aboard</button>`);
  intro.querySelector("button").onclick = () => { G.closeScreen(); G.sfx.play("click"); music.start(); live = true; bars.show(true); nextRound(); };
}
function askName(i) {
  const s = G.screen(`<h2>${LEVELS[i].title}</h2><p>Type your first name. The conductor will spell it in Spanish. It stays on this device.</p><input class="tl-name" maxlength="12" autocomplete="off" aria-label="Your first name"><br><button type="button" class="pk-btn">Spell it</button>`);
  const inp = s.querySelector("input"), go = () => { const v = inp.value.trim(); if (!spellOf(v).length) return inp.focus(); myName = v.replace(/[<>&"]/g, "").slice(0, 12); try { localStorage.setItem("pl-es-name", myName); } catch {} G.closeScreen(); start(i); };
  s.querySelector("button").onclick = go; inp.addEventListener("keydown", (e) => e.key === "Enter" && go()); inp.focus();
}

(async () => {
  S = await stage3d(G, { sky: 0x1d2458, fov: 58, sun: 0.6, amb: 0.7 }); if (!S) return; T = S.THREE;
  S.camera.far = 900; S.camera.updateProjectionMatrix();
  land = landscape(T, S.scene, "night", { travel: true, seed: 3, y: -0.08 }); S.scene.fog.near = 70; S.scene.fog.far = 420;
  { const n = 420, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, e = 0.08 + Math.random() * 1.4; p.set([Math.cos(a) * Math.cos(e) * 450, Math.sin(e) * 450, Math.sin(a) * Math.cos(e) * 450], i * 3); } const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(p, 3)); stars = new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, fog: false, transparent: true })); S.scene.add(stars); }
  train = makeTrain(); S.scene.add(train); build(400);
  for (let i = 0; i < 26; i++) { const p = new T.Mesh(new T.SphereGeometry(0.5, 8, 6), new T.MeshBasicMaterial({ color: 0xe8e4f0, transparent: true, opacity: 0 })); p.userData.age = i / 26; S.scene.add(p); smoke.push(p); }
  bars = buttons(G, [{ id: "l", label: "◀", aria: "Switch to the left track", tap: () => steer(-1) }, { id: "speed", label: "Speed: Gentle", alt: true, tap: () => { speedI = (speedI + 1) % 3; bars.els.speed.textContent = "Speed: " + SPEEDS[speedI][0]; } }, { id: "r", label: "▶", aria: "Switch to the right track", tap: () => steer(1) }]);
  bars.show(false);
  keys({ ArrowLeft: () => steer(-1), a: () => steer(-1), ArrowRight: () => steer(1), d: () => steer(1) });
  /* swipe, or tap a side of the screen */
  let down = null; S.el.addEventListener("pointerdown", (e) => (down = [e.clientX, e.clientY]));
  S.el.addEventListener("pointerup", (e) => { if (!down) return; const dx = e.clientX - down[0]; down = null; if (Math.abs(dx) > 26) return steer(Math.sign(dx)); const r = S.el.getBoundingClientRect(), f = (e.clientX - r.left) / r.width; if (f < 0.34) steer(-1); else if (f > 0.66) steer(1); });
  $("tl-again").onclick = () => st?.target && sayLetter(st.target); $("tl-slow").onclick = () => st?.target && sayLetter(st.target, true);
  onVariant(() => { if (live && !st.done) showCall(); });

  S.run((dt, t) => {
    let v = 0;
    if (!G.paused && st) {
      if (live) v = SPEEDS[speedI][1]; else if (st.arriving > 0) { v = Math.max(0, 14 * st.arriving); st.arriving = Math.max(0.001, st.arriving - dt * 0.3); }
      st.pos -= v * dt;
      if (live && !st.done && st.pos - 3 <= st.z) pass();
      dawn(st.arriving ? 1 : Math.min(0.95, st.i / Math.max(1, st.seq.length)));
    } else if (!st) dawn(0.25);
    const tx = LANES[lane], pz = st ? st.pos : 0;
    train.position.x += (tx - train.position.x) * Math.min(1, dt * 5); train.position.z = pz;
    train.rotation.z = still ? 0 : (tx - train.position.x) * -0.02; train.position.y = v && !still ? Math.sin(t * 16) * 0.02 : 0;
    wheels.forEach((w) => (w.rotation.x -= v * dt * 1.6));
    smoke.forEach((p) => { p.userData.age = (p.userData.age + dt * (0.35 + v * 0.02)) % 1; const a = p.userData.age; if (a < dt) p.userData.x0 = train.position.x; p.position.set((p.userData.x0 ?? train.position.x) - a * 6 + Math.sin(a * 9 + t) * 0.3, 4.2 + a * 3, pz - 2.6 + a * 9); p.scale.setScalar(0.35 + a * 1.1); p.material.opacity = v ? 0.22 * (1 - a) : 0.1 * (1 - a); });
    lantern.forEach((g, i) => { g.userData.s.position.y = 3.6 + (still ? 0 : Math.sin(t * 2 + i) * 0.2); });
    cargo.forEach((c, i) => { if (!still) c.position.y += Math.sin(t * 2 + i) * dt * 0.6; });
    stars.position.z = pz; land.grp.position.z = pz; land.tick(t);
    if (cardT > 0) { cardT -= dt; if (cardT <= 0) card.hidden = true; }
    const cx = train.position.x * 0.55, far = st?.arriving;
    S.camera.position.set(cx, far ? 10 + (1 - st.arriving) * 9 : 10, pz + (far ? 14 : 12.5)); S.camera.lookAt(cx * 0.8, far ? 6 : 1.4, pz - 16);
    S.sun.position.set(12, 24, pz + 10); S.sun.target.position.set(0, 0, pz - 6);
  });

  window.__pl = () => ({ st, lane, target: lantern.find((g) => g.userData.ch === st?.target?.ch)?.userData.lane, skip: () => st && (st.pos = st.z + 12) });
  const menu = () => G.menu(start, { en: "Drive the night train to Salamanca and learn Spanish sounds by ear." });
  variantChip(G, sp);
  if (chosen()) menu(); else chooseVariant(G, sp, menu);
})();
