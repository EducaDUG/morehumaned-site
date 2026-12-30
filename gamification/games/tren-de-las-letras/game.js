/* El tren de las letras: drive the night train to Salamanca. The conductor says a Spanish sound or letter; you steer the
   engine under the lantern that carries it. Every letter caught lights a lamp on the train and hangs a word in the sky.
   The sky runs from deep night to dawn as you travel, and the cathedral of Salamanca rises at the end of the line.
   For English speakers, with Spanish from Spain or from Latin America (engine/es-kit.js). No fail state. */
import { createGame } from "../../engine/pl-kit.js?v=9";
import { createMusic } from "../../engine/pl-music.js?v=4";
import { stage3d, buttons, keys } from "../../engine/pl-3d.js?v=1";
import { bake } from "../../engine/pl-bake.js?v=1";
import { landscape } from "../../engine/pl-world.js?v=5";
import { createSpeaker, chooseVariant, variantChip, chosen, getVariant, onVariant } from "../../engine/es-kit.js?v=4";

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
  { title: "The five vowels", sub: "Spanish has five vowel sounds, and they never change.", seq: () => [..."AEIOU", ...shuffle([..."AEIOU"]).slice(0, 3), ...shuffle([..."AEIOU"])], teach: 5, words: 8, pool: [..."AEIOU"] },
  { title: "Tricky letters", sub: "h, j, ll, ñ and r surprise English speakers.", seq: () => ["H", "J", "LL", "Ñ", "R", ...shuffle(["H", "J", "LL", "Ñ", "R"]).slice(0, 3), ...shuffle(["H", "J", "LL", "Ñ", "R"])], teach: 5, words: 8, pool: ["H", "J", "LL", "Ñ", "R"] },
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
let S, T, train, land, stars, station, pieces = [], cars = [], coins = [], wheels = [], smoke = [], cargo = [], lantern = [], st = null, lane = 1, speedI = 0, live = false, lvl = 0, bars, cardT = 0;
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

/* ---------- the coaches ---------- */
const CARS = 3, CAR = 3.75;
function makeCoach(k) {
  const g = new T.Group(), add = (w, h, d, c, x, y, z, o) => S.box(w, h, d, c, x, y, z, g, o);
  add(2.5, 1.7, 3.6, [0x1f5f6a, 0x7a2a5a, 0x2a4a8a][k], 0, 1.95, 0); add(2.7, 0.3, 3.8, 0x23232e, 0, 2.95, 0); add(2.3, 0.28, 3.4, 0xe8b84a, 0, 3.2, 0);
  add(2.54, 0.12, 3.64, 0xf4e6c6, 0, 1.45, 0); add(2.2, 0.45, 3.7, 0x23232e, 0, 0.9, 0); add(0.3, 0.3, 0.7, 0x23232e, 0, 1.1, -2.1);
  const glass = new T.MeshBasicMaterial({ color: 0xffdf8a });
  for (const x of [-1.27, 1.27]) for (const z of [-1.1, 0, 1.1]) { const w = new T.Mesh(new T.PlaneGeometry(0.72, 0.62), glass); w.position.set(x, 2.25, z); w.rotation.y = Math.sign(x) * Math.PI / 2; g.add(w); const head = S.ball(0.2, [0xf0c29a, 0xc88a60, 0xe0a880][(k + Math.round(z) + 3) % 3], x * 0.985, 2.12, z, g); head.scale.x = 0.25; }
  for (const x of [-1.2, 1.2]) for (const z of [-1.1, 1.1]) { const w = new T.Mesh(new T.TorusGeometry(0.42, 0.11, 8, 20), S.mat(0xe8b84a, { metalness: 0.8, roughness: 0.25 })); w.position.set(x, 0.55, z); w.rotation.y = Math.PI / 2; g.add(w); }
  return g;
}

/* ---------- the line: an endless run of countryside in pieces that move ahead of the train as it goes ---------- */
const CH = 160, PIECES = 4;
function makePiece(n) {
  const g = new T.Group(), R = Math.random, side = (i) => (i % 2 ? 1 : -1);
  const inst = (geo, mat, count, fill) => { const m = new T.InstancedMesh(geo, mat, count), d = new T.Object3D(); for (let i = 0; i < count; i++) { d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); fill(d, i); d.updateMatrix(); m.setMatrixAt(i, d.matrix); } m.frustumCulled = false; g.add(m); return m; };
  for (const x of LANES) for (const o of [-1.1, 1.1]) S.box(0.12, 0.14, CH, 0xaab4c8, x + o, 0.14, -CH / 2, g, { metalness: 0.7, roughness: 0.3 });
  inst(new T.BoxGeometry(3.1, 0.1, 0.45), S.mat(0x4a3226), (CH / 2) * 3, (d, i) => d.position.set(LANES[i % 3], 0.05, -Math.floor(i / 3) * 2));
  inst(new T.BoxGeometry(13, 0.04, CH), S.mat(0x57505c, { roughness: 1 }), 1, (d) => d.position.set(0, 0, -CH / 2));
  /* holm oaks (encinas) and golden wheat */
  const oak = Array.from({ length: 30 }, (_, i) => [side(i) * (10 + R() * 50), -R() * CH, 0.7 + R()]);
  inst(new T.CylinderGeometry(0.25, 0.4, 2, 6), S.mat(0x5a3a28), oak.length, (d, i) => { const [x, z, s] = oak[i]; d.position.set(x, s, z); d.scale.setScalar(s); });
  inst(new T.IcosahedronGeometry(1.8, 1), S.mat(0x3f6a45, { flatShading: true }), oak.length, (d, i) => { const [x, z, s] = oak[i]; d.position.set(x, 2.8 * s, z); d.scale.set(s * 1.2, s * 0.85, s * 1.2); });
  inst(new T.ConeGeometry(0.22, 0.8, 5), S.mat(0xd8b050), 220, (d) => d.position.set((R() < 0.5 ? -1 : 1) * (7.4 + R() * 20), 0.4, -R() * CH));
  /* lamp posts beside the line */
  inst(new T.CylinderGeometry(0.1, 0.14, 4, 6), S.mat(0x22222c), 10, (d, i) => d.position.set(side(i) * 7.4, 2, -16 - Math.floor(i / 2) * 32));
  inst(new T.SphereGeometry(0.32, 10, 8), new T.MeshBasicMaterial({ color: 0xffdf8a }), 10, (d, i) => d.position.set(side(i) * 7.4, 4.2, -16 - Math.floor(i / 2) * 32));
  /* a stone village with warm windows and its church tower */
  const vx = side(n) * 14, vz = -36, glass = new T.MeshBasicMaterial({ color: 0xffd97a });
  for (let j = 0; j < 7; j++) { const h = 2 + R() * 1.8, w = 2.4 + R() * 1.4, x = vx + side(n) * (j % 3) * 3.2 + R(), z = vz - j * 3.6; S.box(w, h, w, [0xd9a860, 0xc8925a, 0xe0b878][j % 3], x, h / 2, z, g); S.cone(w * 0.82, 1.4, 0x9a4030, x, h + 0.7, z, g, 4).rotation.y = Math.PI / 4; const win = new T.Mesh(new T.PlaneGeometry(0.55, 0.65), glass); win.position.set(x - side(n) * (w / 2 + 0.02), h * 0.5, z); win.rotation.y = -side(n) * Math.PI / 2; g.add(win); }
  S.box(2.2, 8, 2.2, 0xd9a860, vx + side(n) * 9, 4, vz - 12, g); S.cone(1.8, 2.8, 0x7a3a2a, vx + side(n) * 9, 9.4, vz - 12, g, 4);
  /* people waiting at the village halt, waving lanterns */
  for (let j = 0; j < 5; j++) { const x = side(n) * 8.6, z = -34 - j * 2.2; S.cyl(0.26, 0.42, 1.1, [0xe0443c, 0x2a8ab0, 0xf2b02a, 0x8a3ac0, 0x3f8a46][j], x, 0.9, z, g); S.ball(0.3, 0xe8b088, x, 1.7, z, g); const l = new T.Mesh(new T.SphereGeometry(0.14, 8, 6), glass); l.position.set(x - side(n) * 0.5, 1.9, z); g.add(l); }
  S.box(2, 0.3, 14, 0x8a7a68, side(n) * 8.8, 0.15, -38, g);
  /* the other side: fighting bulls in the meadow, a castle, a river under the line, or vineyards */
  const o = -side(n), z0 = -105;
  if (n % 4 === 0) for (let j = 0; j < 4; j++) { const x = o * (11 + j * 4), z = z0 - R() * 24; S.box(1, 1, 1.9, 0x1c1418, x, 1.1, z, g); S.box(0.7, 0.7, 0.7, 0x1c1418, x, 1.5, z + 1.2, g); for (const h of [-0.45, 0.45]) S.cone(0.1, 0.7, 0xf4ead8, x + h, 2, z + 1.25, g, 6).rotation.z = -h * 1.6; for (const a of [-0.35, 0.35]) for (const b of [-0.7, 0.7]) S.box(0.22, 0.8, 0.22, 0x1c1418, x + a, 0.4, z + b, g); }
  if (n % 4 === 1) { const x = o * 22; S.box(14, 3, 14, 0x3a5a3a, x, 1.5, z0, g); S.box(9, 5, 6, 0xc8a878, x, 5.5, z0, g); for (const a of [-5, 5]) for (const b of [-3.5, 3.5]) { S.cyl(1.3, 1.5, 8, 0xc8a878, x + a, 7, z0 + b, g); S.cone(1.7, 2.4, 0x7a3a2a, x + a, 12.2, z0 + b, g, 10); } }
  if (n % 4 === 2) { S.box(130, 0.05, 16, 0x2a5a9a, 0, 0.03, z0, g, { metalness: 0.4, roughness: 0.15 }); for (const x of [-6.8, 6.8]) { S.box(0.5, 1.1, 20, 0xc8925a, x, 0.55, z0, g); for (let k = -4; k <= 4; k++) S.ball(0.42, 0xc8925a, x, 1.25, z0 + k * 2.4, g); } }
  if (n % 4 === 3) for (let r = 0; r < 6; r++) for (let j = 0; j < 9; j++) S.ball(0.6, (r + j) % 3 ? 0x4f8a3a : 0x6a3a7a, o * (10 + r * 2.6), 0.5, z0 + 14 - j * 3.2, g);
  return g;
}
/* the station of Salamanca: platforms, the sign, friends waving, buffers, and the golden cathedral beyond them */
function makeStation() {
  const g = new T.Group(), gl = { emissive: 0x6a3a10, emissiveIntensity: 0.18 }, gold = 0xe8b260, R = Math.random;
  const b = (w, h, d, x, y, z, c = gold, o = gl) => S.box(w, h, d, c, x, y, z, g, o);
  for (const side of [-1, 1]) {
    b(4, 0.8, 44, side * 8.6, 0.4, 2, 0x9a8a74, {});
    for (let z = -16; z <= 22; z += 7.6) { S.cyl(0.14, 0.18, 4.6, 0x2a3a5a, side * 10.2, 3, z, g); b(0.4, 0.4, 0.4, side * 10.2, 5.4, z, 0xffdf8a, { emissive: 0xffc860, emissiveIntensity: 1 }); }
    b(3.4, 0.22, 40, side * 10, 5.7, 2, 0x8a2a2a, {});
    for (let i = 0; i < 9; i++) { const z = -12 + i * 3.6 + R(), x = side * (7.4 + R() * 1.6); S.cyl(0.28, 0.46, 1.2, [0xe0443c, 0x2a8ab0, 0xf2b02a, 0x8a3ac0, 0x3f8a46][i % 5], x, 1.4, z, g); S.ball(0.34, [0xe8b088, 0xc88a60, 0xf0c29a][i % 3], x, 2.3, z, g); b(0.14, 0.8, 0.14, x - side * 0.45, 2.2, z, 0xe8b088, {}); }
  }
  for (const x of LANES) { b(3, 0.7, 0.5, x, 0.9, -15, 0xc8202a, {}); b(0.3, 1, 0.3, x - 1.2, 0.5, -15, 0x23232e, {}); b(0.3, 1, 0.3, x + 1.2, 0.5, -15, 0x23232e, {}); }
  b(46, 0.9, 36, 0, 0.45, -36, 0xb8946a, {});
  const sign = new T.Mesh(new T.PlaneGeometry(13, 2.4), new T.MeshBasicMaterial({ map: paint((x, w, h) => { x.fillStyle = "#14285a"; x.fillRect(0, 0, w, h); x.strokeStyle = "#fff6dc"; x.lineWidth = 10; x.strokeRect(12, 12, w - 24, h - 24); x.fillStyle = "#fff6dc"; x.font = "900 96px Georgia,serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("SALAMANCA", w / 2, h / 2 + 6); }, 768, 142) })); sign.position.set(0, 4.6, -18); g.add(sign);
  for (const x of [-6, 6]) S.cyl(0.18, 0.22, 4.6, 0x2a3a5a, x, 2.8, -18.1, g);
  b(24, 9, 8, 0, 5, -52); b(15, 14, 7, -2, 7.5, -55);
  for (const [x, h] of [[-12, 26], [11, 20]]) { b(5, h, 5, x, h / 2, -52); S.cone(2.6, 6, 0x9a4030, x, h + 3, -52, g, 8); }
  for (const [x, r, y] of [[-2, 4.6, 14.5], [6, 3, 9.5]]) { S.cyl(r, r, 4, gold, x, y + 2, -55, g, gl, 16); S.ball(r, 0xc9763a, x, y + 4, -55, g, gl).scale.y = 1.15; S.cyl(0.5, 0.7, 2.4, gold, x, y + 4 + r * 1.2, -55, g, gl); }
  for (let i = -5; i <= 5; i++) S.cone(0.45, 2.2, gold, i * 2.2, 10.6, -48, g, 6);
  for (let i = 0; i < 26; i++) { const w = new T.Mesh(new T.PlaneGeometry(0.7, 1.4), new T.MeshBasicMaterial({ color: 0xfff0a0 })); w.position.set(-11 + (i % 13) * 1.83, 3 + Math.floor(i / 13) * 3.4, -47.9); g.add(w); }
  for (let i = 0; i < 24; i++) { const x = (i % 2 ? 1 : -1) * (16 + R() * 26), h = 3 + R() * 6, z = -30 - R() * 34; b(3 + R() * 3, h, 3, x, h / 2, z); S.cone(2.6, 1.6, 0x9a4030, x, h + 0.8, z, g, 4); }
  g.visible = false; return g;
}
function build() {
  if (!pieces.length) { for (let n = 0; n < PIECES; n++) { const p = makePiece(n); pieces.push(p); S.scene.add(p); bake(T, p); } station = makeStation(); S.scene.add(station); bake(T, station); }
  pieces.forEach((p, n) => (p.position.z = CH - n * CH)); station.visible = false;
}
/* night to dawn as the journey goes */
const SKY = [[0x070b24, 0x1d2458], [0x1b2160, 0x6a4a8a], [0x3a5ab0, 0xffb07a], [0x5a9ae8, 0xffe3b0]];
function dawn(p) {
  const i = Math.min(2, Math.floor(p * 3)), f = Math.min(1, p * 3 - i);
  const mix = (k) => C(SKY[i][k]).lerp(C(SKY[i + 1][k]), f).getHex();
  land.setSky(mix(0), mix(1)); S.sun.intensity = 0.45 + p * 0.45; S.hemi.intensity = 0.6 + p * 0.18; stars.material.opacity = Math.max(0, 1 - p * 1.7);
}

/* ---------- play ---------- */
function steer(d) { if (!live) return; const n = Math.max(0, Math.min(2, lane + d)); if (n !== lane) { lane = n; G.sfx.play("tick"); } }
function clearRound() { [...lantern, ...coins].forEach((o) => S.scene.remove(o)); lantern = []; coins = []; }
const byWord = () => LEVELS[lvl].words !== undefined && st.i >= LEVELS[lvl].words;
const INSIDE = { "Ñ": 1, R: 1 };
const prompt = (x) => (st.teach ? sp.say(`${nameOf(x)}, de ${x.word}.`) : byWord() ? sayWord(x) : sayLetter(x));
function nextRound() {
  clearRound(); if (st.i >= st.seq.length) return arrive();
  const x = BY[st.seq[st.i]], lv = LEVELS[lvl], others = shuffle(lv.pool.filter((c) => c !== x.ch)).slice(0, 2), set = shuffle([x.ch, ...others]);
  st.target = x; st.teach = st.i < lv.teach; st.z = st.pos - (still ? 56 : 62); st.done = false;
  set.forEach((ch, k) => {
    const g = new T.Group(); g.position.set(LANES[k], 0, st.z); g.userData = { ch, lane: k };
    const s = sprite(letterTex(ch), 7); s.position.y = 3.8; g.add(s); S.cyl(0.07, 0.07, 1.6, 0x8a6a3a, 0, 6.2, 0, g); S.box(3.9, 0.18, 0.18, 0x6a4a2a, 0, 7, 0, g);
    for (const px of [-1.9, 1.9]) S.cyl(0.08, 0.1, 7, 0x6a4a2a, px, 3.5, 0, g);
    g.userData.s = s; S.scene.add(g); lantern.push(g);
  });
  /* golden tickets on the way: something to steer for between the lanterns */
  let cl = lane;
  for (let k = 0; k < 4; k++) { if (k === 2) cl = (cl + 1 + ((Math.random() * 2) | 0)) % 3; const c = new T.Mesh(new T.OctahedronGeometry(0.55), new T.MeshBasicMaterial({ color: 0xffd23f })); c.position.set(LANES[cl], 2, st.pos - 18 - k * 14); c.userData.lane = cl; S.scene.add(c); coins.push(c); }
  showCall(); setTimeout(() => st && st.target === x && prompt(x), 30);
}
function showCall() {
  const x = st.target, spell = LEVELS[lvl].spell, word = byWord() && !st.teach; call.hidden = false; $("tl-big").textContent = st.teach ? x.emoji : st.misses > 0 ? x.ch : "?";
  $("tl-text").innerHTML = st.teach ? `<u>${x.ch}</u> is for <u>${x.word}</u> (${x.en}). Drive under its lantern.` : st.misses > 0 ? `This is “${word ? x.word : nameOf(x)}”. Steer to ${x.ch}.` : word ? (INSIDE[x.ch] ? "Listen to the word. Which special letter is inside it?" : "Listen to the word. Which letter does it start with?") : "Listen. Which letter did you hear?";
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
    G.sfx.play("correct"); wordCard(x); G.sfx.play("pickup"); setTimeout(() => sayWord(x), 150); st.i++; st.misses = 0; st.got++;
    /* the word comes to life in the sky, and a lamp joins the train */
    for (let k = 0; k < 7; k++) { const s = sprite(emojiTex(x.emoji), 2 + Math.random() * 3); s.position.set((k % 2 ? 1 : -1) * (8 + Math.random() * 14), 4 + Math.random() * 10, st.pos - 22 - k * 7); s.userData.born = performance.now(); S.scene.add(s); cargo.push(s); }
    const bulb = new T.Mesh(new T.SphereGeometry(0.2, 10, 8), new T.MeshBasicMaterial({ color: [0xff6a6a, 0xffd23f, 0x6ae08a, 0x6ac8ff, 0xd08aff][st.got % 5] })); const n = st.got - 1; bulb.position.set((n % 2 ? 1 : -1) * 0.9, 3.5, -1.4 + (Math.floor(n / 6) % 6) * 0.55); cars[Math.floor(n / 2) % CARS].add(bulb); st.bulbs.push(bulb);
    showCall(); call.hidden = true;
  } else {
    const picked = BY[hit.userData.ch]; G.sfx.play("wrong"); st.misses++; st.errors++;
    G.toast(`That lantern was ${picked.ch}, “${nameOf(picked)}”. Here it comes again.`, 2600); sayLetter(picked);
  }
  setTimeout(() => live && nextRound(), 2100);
}
function arrive() {
  live = false; st.stop = { from: st.pos, to: st.pos - 60, t: 0 }; clearRound(); station.position.z = st.stop.to; station.visible = true; call.hidden = card.hidden = tipBox.hidden = true; bars.show(false); G.sfx.play("levelup");
  const lv = LEVELS[lvl], stars3 = st.errors === 0 ? 3 : st.errors <= 2 ? 2 : 1;
  const line = lv.spell === "name" ? `¡Hola! Me llamo ${myName}.` : lv.spell ? "¡Salamanca!" : "¡Muy bien!";
  setTimeout(() => sp.say(line), 2400);
  setTimeout(() => G.win(lvl, stars3, lv.spell === "name" ? `“${line}” means “Hello! My name is ${myName}.” You are in Salamanca.` : `${line} You reached Salamanca with ${st.got} letters and ${st.tickets} golden tickets.`, start), 5200);
}
function start(i) {
  lvl = i; const lv = LEVELS[i];
  if (lv.spell === "name" && !spellOf(myName).length) return askName(i);
  const seq = lv.seq(); st?.bulbs.forEach((b) => b.parent?.remove(b)); cargo.forEach((c) => S.scene.remove(c)); cargo = [];
  st = { seq, i: 0, pos: 0, errors: 0, misses: 0, got: 0, tickets: 0, bulbs: [], done: true, stop: null, z: 0 };
  clearRound(); build(); lane = 1; train.position.set(0, 0, 0); cars.forEach((c) => (c.position.x = 0)); board.hidden = true; card.hidden = true;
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
  train = makeTrain(); S.scene.add(train); for (let k = 0; k < CARS; k++) { const c = makeCoach(k); c.scale.set(0.88, 0.88, 0.88); cars.push(c); S.scene.add(c); bake(T, c); } build();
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
      if (live) { v = SPEEDS[speedI][1]; st.pos -= v * dt; }
      else if (st.stop) { const q = st.stop; q.t = Math.min(1, q.t + dt / 4.2); const at = q.from + (q.to - q.from) * (1 - (1 - q.t) ** 2.4); v = (st.pos - at) / Math.max(dt, 0.001); st.pos = at; }
      if (live && !st.done && st.pos - 3 <= st.z) pass();
      coins = coins.filter((c) => { if (st.pos - 3 > c.position.z) return true; if (c.userData.lane === lane) { st.tickets++; G.sfx.play("pickup"); } S.scene.remove(c); return false; });
      dawn(st.stop ? 1 : Math.min(0.95, st.i / Math.max(1, st.seq.length)));
    } else if (!st) dawn(0.25);
    for (const p of pieces) if (p.position.z - CH > (st ? st.pos : 0) + 40) p.position.z -= CH * PIECES;
    coins.forEach((c, i) => { c.rotation.y = t * 3 + i; });
    const tx = LANES[lane], pz = st ? st.pos : 0;
    train.position.x += (tx - train.position.x) * Math.min(1, dt * 5); train.position.z = pz;
    train.rotation.z = still ? 0 : (tx - train.position.x) * -0.02; train.position.y = v && !still ? Math.sin(t * 16) * 0.02 : 0;
    wheels.forEach((w) => (w.rotation.x -= v * dt * 1.6));
    smoke.forEach((p) => { p.userData.age = (p.userData.age + dt * (0.35 + v * 0.02)) % 1; const a = p.userData.age; if (a < dt) p.userData.x0 = train.position.x; p.position.set((p.userData.x0 ?? train.position.x) - a * 6 + Math.sin(a * 9 + t) * 0.3, 4.2 + a * 3, pz - 2.6 + a * 9); p.scale.setScalar(0.35 + a * 1.1); p.material.opacity = v ? 0.22 * (1 - a) : 0.1 * (1 - a); });
    lantern.forEach((g, i) => { g.userData.s.position.y = 3.8 + (still ? 0 : Math.sin(t * 2 + i) * 0.2); });
    cargo.forEach((c, i) => { if (!still) c.position.y += Math.sin(t * 2 + i) * dt * 0.6; });
    let ahead = train.position.x;
    cars.forEach((c, k) => { c.position.x += (ahead - c.position.x) * Math.min(1, dt * 7); c.rotation.y = still ? 0 : (ahead - c.position.x) * -0.07; c.position.z = pz + 4.7 + k * CAR; c.position.y = v && !still ? Math.sin(t * 16 + k) * 0.02 : 0; ahead = c.position.x; });
    stars.position.z = pz; land.grp.position.z = pz; land.tick(t);
    if (cardT > 0) { cardT -= dt; if (cardT <= 0) card.hidden = true; }
    const cx = train.position.x * 0.45, a = st?.stop ? Math.min(1, st.stop.t * 1.3) : 0;
    const tall = S.aspect < 1; S.camera.position.set(cx + (tall ? 3.6 : 8) + a * 2, (tall ? 9 : 8) + a * 7, pz + (tall ? 21 : 19) + a * 9); S.camera.lookAt(cx * 0.7, a * 5.5 - 0.8 * (1 - a), pz - (tall ? 5 : 6) - a * 18);
    S.sun.position.set(12, 24, pz + 10); S.sun.target.position.set(0, 0, pz - 6);
  });

  window.__pl = () => ({ st, lane, target: lantern.find((g) => g.userData.ch === st?.target?.ch)?.userData.lane, skip: () => st && (st.pos = st.z + 12) });
  const menu = () => G.menu(start, { en: "Drive the night train to Salamanca and learn Spanish sounds by ear." });
  variantChip(G, sp);
  if (chosen()) menu(); else chooseVariant(G, sp, menu);
})();
