/* Reaction Rush: you are the young chemist inside the Grand Atom Lab. Tap a tank and your chemist runs there, carry
   molecules to the reactor, and watch every atom fly apart and rejoin. Only a real, balanced reaction works, so the
   learning is the rule of the game: no atom is ever made or lost. Rules in chem.js (atoms checked for every reaction). */
import { lookAround } from "../../engine/pl-view.js?v=1";
import { loadThree } from "../../engine/game/assets.js?v=29";
import { createGame } from "../../engine/pl-kit.js?v=8";
import { science } from "../../engine/pl-science.js?v=1";
import { createMusic } from "../../engine/pl-music.js?v=2";
import { unbox } from "../../engine/pl-mystery.js?v=1";
import { firstTime } from "../../engine/pl-story3d.js?v=1";
import { ATOM, NAME, fmt, RECIPES, LEVELS, match, tally, plan } from "./chem.js?v=1";
import { kit, hall, tank, reactor, scientist, molMesh, layout, morph } from "./world.js?v=1";
import { atomStory } from "./story.js?v=1";

const G = createGame({ id: "reaction-rush", name: { en: "Reaction Rush", es: "Prisa química" }, levels: LEVELS.length, theme: { bg: "#140a3a", sig: "#7affc8" } });
const music = createMusic(G, { root: 57, bpm: 118, scale: [0, 2, 4, 7, 9], prog: [[0, [0, 4, 7]], [5, [0, 4, 7]], [7, [0, 4, 7]], [9, [0, 3, 7]]], pad: 0.03, bass: 0.08, bassType: "square", arp: { p: 0.7, every: 1, pattern: [0, 2, 1, 3, 2, 4, 3, 1], type: "triangle", vol: 0.04 }, hat: 0.016, reverb: 0.3, vol: 0.5 });
const TX = {
  en: { go: "Open the lab", lesson: "Show me how", intro: "Make molecules. No atom is ever lost.", book: "Recipes", close: "Close", orders: "Made", skip: "Tap to skip",
    take: "Take", drop: "Pour in", heat: "Heat it!", zap: "Zap it!", collect: "Collect", serve: "Send", bin: "Bin it", empty: "Empty",
    tapT: (m) => `Tap the ${m} tank`, again: (m) => `Tap ${m} again`, pour: "Tap the reactor", fire: "Tap the reactor: react!", get: "Collect what you made", send: "Tap the green hatch", trash: "Tap the bin", clean: "Wrong mix. Tap the reactor", watch: "Watch the atoms!",
    needMore: "Not enough yet", spill: "Those atoms don't fit. Emptied.", taken: "Collect first", full: "Hands are full", own: "Make it in the reactor", nobody: "Nobody ordered that", ok: "Sent!", made: "A perfect reaction!",
    l: ["First reactions", "Balance it", "Split it", "Burn it", "Metal and acid", "Rush hour"],
    b: ["Fill the orders", "Double up: 4 waters", "Split water apart", "Methane burns", "Metal meets acid", "Every tank is open"],
    ls: ["Atoms are never created or destroyed in a reaction, only rearranged.", "A balanced equation has the same number of each atom before and after.", "Decomposition breaks a compound into simpler substances, using the very same atoms.", "In burning, the carbon and hydrogen end up as carbon dioxide and water.", "A reactive metal pushes hydrogen out of an acid, leaving a salt.", "Chemists plan reactions so that nothing is wasted."] },
  es: { go: "Abrir el laboratorio", lesson: "Enséñame", intro: "Fabrica moléculas. Ningún átomo se pierde.", book: "Recetas", close: "Cerrar", orders: "Hechos", skip: "Toca para saltar",
    take: "Coger", drop: "Echar", heat: "¡Calentar!", zap: "¡Electrizar!", collect: "Recoger", serve: "Enviar", bin: "Tirar", empty: "Vaciar",
    tapT: (m) => `Toca el tanque de ${m}`, again: (m) => `Toca ${m} otra vez`, pour: "Toca el reactor", fire: "Toca el reactor: ¡reacciona!", get: "Recoge lo que has hecho", send: "Toca la ventanilla verde", trash: "Toca la papelera", clean: "Mezcla mala. Toca el reactor", watch: "¡Mira los átomos!",
    needMore: "Aún faltan", spill: "Esos átomos no encajan. Vaciado.", taken: "Recoge primero", full: "Manos llenas", own: "Fabrícalo en el reactor", nobody: "Nadie pidió eso", ok: "¡Enviado!", made: "¡Reacción perfecta!",
    l: ["Primeras reacciones", "Equilíbralo", "Sepáralo", "Quémalo", "Metal y ácido", "Hora punta"],
    b: ["Completa los pedidos", "Dobla: 4 aguas", "Separa el agua", "El metano arde", "Metal con ácido", "Todos los tanques"],
    ls: ["Los átomos no se crean ni se destruyen en una reacción, solo se reordenan.", "Una ecuación equilibrada tiene los mismos átomos antes y después.", "La descomposición separa un compuesto en sustancias más simples, con los mismos átomos.", "Al arder, el carbono y el hidrógeno acaban como dióxido de carbono y agua.", "Un metal reactivo saca el hidrógeno de un ácido y deja una sal.", "Los químicos planean las reacciones para no desperdiciar nada."] }
};
const T = (k) => TX[G.lang][k];
const MASS = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24.3, Cl: 35.5 };
const grams = (contents) => Object.entries(tally(contents)).reduce((s, [a, n]) => s + MASS[a] * n, 0);
const hex = (a) => "#" + ATOM[a].col.toString(16).padStart(6, "0");
/* a little flat picture of a molecule for the order cards and the recipe book */
const pic = (m) => `<span class="rr-mol">${layout(m).map(({ a }) => `<i style="background:${hex(a)}"></i>`).join("")}</span>`;

document.head.insertAdjacentHTML("beforeend", `<style>
.rr-top{position:absolute;left:6px;right:6px;top:6px;z-index:8;display:flex;flex-direction:column;gap:5px;align-items:center;pointer-events:none}
.rr-row{display:flex;gap:6px;width:100%;justify-content:center}
.rr-o{background:linear-gradient(#2b1f66,#1a1244);border:2px solid #7affc8;border-radius:14px;padding:5px 10px;font:900 15px system-ui;color:#fff;text-align:center;min-width:86px;animation:rr-in .4s}
.rr-o small{display:block;font:700 10px system-ui;color:#bfd0ff}
.rr-mol{display:flex;justify-content:center;margin:2px 0}.rr-mol i{width:11px;height:11px;border-radius:50%;margin:0 -1px;border:1px solid #0006}
.rr-meta{font:800 12px system-ui;color:#fff;background:rgba(10,8,34,.7);border-radius:20px;padding:3px 12px}
.rr-say{font:900 16px system-ui;color:#141026;background:#ffd23f;border-radius:22px;padding:7px 16px;box-shadow:0 5px 16px #0008;text-align:center;max-width:96%}
.rr-bot{position:absolute;left:8px;right:8px;bottom:8px;z-index:9;display:flex;align-items:flex-end;justify-content:space-between;pointer-events:none}
.rr-bot button{pointer-events:auto;min-height:54px;border-radius:28px;font:900 15px system-ui;touch-action:manipulation;cursor:pointer}
.rr-book{border:2px solid #ffffff66;background:rgba(16,10,48,.85);color:#fff;padding:0 16px}
.rr-act{border:0;background:#7affc8;color:#0c1030;padding:0 26px;box-shadow:0 6px 18px #0009}.rr-act[hidden]{display:none}
.rr-panel{position:absolute;inset:0;z-index:20;background:rgba(16,9,46,.97);color:#fff;font:800 16px system-ui;padding:16px;overflow:auto;display:none;text-align:center}
.rr-panel .eq{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;padding:10px 0;border-bottom:1px solid #ffffff22}
.rr-panel button{margin-top:14px;min-height:50px;width:100%;border-radius:26px;border:0;background:#ffd23f;color:#141026;font:900 16px system-ui}
.rr-skip{position:absolute;left:0;right:0;bottom:16px;z-index:15;text-align:center;font:800 14px system-ui;color:#fff;text-shadow:0 2px 8px #000;pointer-events:none}
.pk-stage .pk-toast{top:150px}
.pk-stage .pl-view{left:auto!important;right:8px;top:auto!important;bottom:74px}
@keyframes rr-in{from{transform:translateY(-16px) scale(.7);opacity:0}}
</style>`);
const top = G.el("", "rr-top"), ord = G.el("", "rr-row"), meta = G.el("", "rr-meta"), say = G.el("", "rr-say"); top.append(ord, meta, say);
const bot = G.el("", "rr-bot"), bBook = document.createElement("button"), bAct = document.createElement("button"); bBook.className = "rr-book"; bAct.className = "rr-act"; bot.append(bBook, bAct);
const panel = G.el("", "rr-panel"), skip = G.el("", "rr-skip"); G.stage.append(top, bot, panel, skip);
const showUI = (on) => { top.style.display = bot.style.display = on ? "" : "none"; }; showUI(false);

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let THREE, K, renderer, scene, camera, world, room, arrow, running = false, looping = false, S = null, lvl = 0, drag = null, lesson = null;
const key = {};
const RPOS = { x: 0, z: -0.6 }, SPOTS = { reactor: [-1.8, 1.25], window: [2.7, 1.5], bin: [-2.7, 1.5] };
addEventListener("keydown", (e) => { const k = e.key.toLowerCase(); key[k] = 1; if (!running || !S) return; if (k === " " || k === "e") { e.preventDefault(); act(); } if (/^[0-9]$/.test(k)) { const o = S.st.filter((q) => q.kind === "crate")[(+k + 9) % 10]; if (o) go(o); } });
addEventListener("keyup", (e) => (key[e.key.toLowerCase()] = 0));

/* ---------- build a level ---------- */
function build(i) {
  if (world) scene.remove(world); world = new THREE.Group(); scene.add(world);
  const L = LEVELS[i], st = [], add = (o) => (st.push(o), o), many = L.crates.length > 5;
  L.crates.forEach((mol, k) => {
    const back = k >= 5, col = back ? k - 5 : k, n = back ? L.crates.length - 5 : Math.min(5, L.crates.length);
    const x = (col - (n - 1) / 2) * 1.75, z = back ? -6.6 : -4.4, lift = back ? 1.9 : 0, g = tank(K, mol, many ? "" : NAME[G.lang][mol], x, z, lift);
    world.add(g); add({ kind: "crate", mol, x, z, y: lift + 1.2, sx: x, sz: -2.9, back, g });
  });
  const R = reactor(K); R.position.set(RPOS.x, 0, RPOS.z); world.add(R);
  add({ kind: "reactor", x: RPOS.x, z: RPOS.z, y: 1.4, sx: SPOTS.reactor[0], sz: SPOTS.reactor[1], g: R });
  /* the delivery hatch: a little rocket pad */
  const W = new THREE.Group(); W.position.set(3.55, 0, 0.7); K.at(W, K.cyl(0.95, 1.05, 0.25), K.E(0x2ae07a, 0.8)); K.at(W, K.tor(0.9, 0.08), K.M(0xd9a441, { metalness: 0.8 }), 0, 0.18, 0).rotation.x = Math.PI / 2;
  const pod = new THREE.Group(); K.at(pod, K.cyl(0.34, 0.34, 0.8), K.M(0xf4f8ff, { metalness: 0.5 }), 0, 0.75, 0); K.at(pod, new THREE.ConeGeometry(0.34, 0.5, 24), K.E(0xff4a6a, 0.5), 0, 1.4, 0); K.at(pod, K.sph(0.13), K.E(0x8ae8ff, 1), 0, 0.85, 0.32);
  W.add(pod); const wl = K.label(["\uD83D\uDCE6"], 0.6, "#3ad06a"); wl.position.y = 2.2; W.add(wl); world.add(W); add({ kind: "window", x: 3.55, z: 0.7, y: 1, sx: SPOTS.window[0], sz: SPOTS.window[1], g: W, pod, fly: 0 });
  const B = new THREE.Group(); B.position.set(-3.55, 0, 0.7); K.at(B, K.cyl(0.62, 0.48, 1.1), K.M(0x8a94b8, { metalness: 0.7, roughness: 0.3 }), 0, 0.55, 0); K.at(B, K.tor(0.62, 0.07), K.M(0xd9a441, { metalness: 0.8 }), 0, 1.1, 0).rotation.x = Math.PI / 2;
  const bl = K.label(["\uD83D\uDDD1"], 0.55, "#9fb4ff"); bl.position.y = 1.85; B.add(bl); world.add(B); add({ kind: "bin", x: -3.55, z: 0.7, y: 0.9, sx: SPOTS.bin[0], sz: SPOTS.bin[1], g: B });
  const chef = scientist(K); chef.scale.setScalar(1); world.add(chef);
  const items = new THREE.Group(); R.add(items);
  S = { i, L, st, R, items, chef, x: 0, z: 3.8, face: Math.PI, hand: null, contents: {}, out: [], morph: null, goal: null, orders: [], oi: 0, nextO: 0.3, done: 0, time: 0, idle: 0, over: false, flash: 0, shake: 0, fly: [] };
  chef.position.set(S.x, 0, S.z); chef.rotation.y = S.face;
  room.party(false); room.lamps(0, L.goal);
}

/* ---------- what the reactor holds ---------- */
function fill() {
  const items = S.items; while (items.children.length) items.remove(items.children[0]);
  const list = []; Object.entries(S.contents).forEach(([m, n]) => { for (let j = 0; j < n; j++) list.push(m); }); S.out.forEach((o) => { for (let j = 0; j < o.n; j++) list.push(o.mol); });
  list.forEach((m, j) => { const q = molMesh(K, m), a = (j / list.length) * Math.PI * 2; q.position.set(Math.cos(a) * (list.length > 1 ? 0.65 : 0), 1.35 + (j % 2) * 0.4, Math.sin(a) * (list.length > 1 ? 0.55 : 0)); q.userData = { y: q.position.y, j }; q.scale.setScalar(list.length > 8 ? 0.65 : 0.85); items.add(q); });
}
function setHand(h) { S.hand = h; const hold = S.chef.userData.hold; while (hold.children.length) hold.remove(hold.children[0]); if (!h) return; for (let j = 0; j < h.n; j++) { const q = molMesh(K, h.mol); q.position.x = (j - (h.n - 1) / 2) * 0.55; hold.add(q); } }

/* ---------- what to do next (standards 3o) ---------- */
function target() { for (const q of S.orders) { const p = plan(S.L, q.mol, q.n); if (p) return { q, ...p }; } return null; }
const fits = (contents) => RECIPES.some((rc) => S.L.rec.includes(rc.id) && Object.keys(contents).every((m) => rc.r[m]));
function guide() {
  if (!S || S.over) return null;
  const find = (kind, mol) => S.st.find((o) => o.kind === kind && (!mol || o.mol === mol)), h = S.hand, t = target();
  if (S.morph) return { text: T("watch") };
  const need = (m) => (t ? (t.rc.r[m] || 0) * t.k - (S.contents[m] || 0) : 0);
  if (h) {
    if (h.made) return S.orders.some((q) => q.mol === h.mol && q.n <= h.n) ? { at: find("window"), text: T("send") } : { at: find("bin"), text: T("trash") };
    const n = need(h.mol); if (n > h.n && h.n < 4) return { at: find("crate", h.mol), text: T("again")(fmt(h.mol)) };
    return n > 0 ? { at: find("reactor"), text: T("pour") } : { at: find("bin"), text: T("trash") };
  }
  if (S.out.length) return { at: find("reactor"), text: T("get") };
  if (!t) return null;
  if (Object.keys(S.contents).some((m) => need(m) < 0)) return { at: find("reactor"), text: T("clean") };
  const miss = Object.keys(t.rc.r).find((m) => need(m) > 0);
  return miss ? { at: find("crate", miss), text: T("tapT")(G.lang === "es" ? NAME.es[miss].toLowerCase() : NAME.en[miss].toLowerCase()) } : { at: find("reactor"), text: T("fire") };
}

/* ---------- actions ---------- */
const verb = (o) => { if (!o) return ""; const h = S.hand; if (o.kind === "crate") return `${T("take")} ${fmt(o.mol)}`; if (o.kind === "window") return T("serve"); if (o.kind === "bin") return T("bin"); if (h) return T("drop"); if (S.out.length) return T("collect"); const m = match(S.contents); return m ? T(m.rc.id === "split" ? "zap" : "heat") : Object.keys(S.contents).length ? T("empty") : ""; };
function near() { let best = null, bd = 1.15; for (const o of S.st) { if (o.back) continue; const d = Math.hypot(o.sx - S.x, o.sz - S.z); if (d < bd) { bd = d; best = o; } } return best; }
function go(o) { if (!S || S.over || S.morph || !o) return; S.idle = 0; if (Math.hypot(o.sx - S.x, o.sz - S.z) < 0.35) { S.goal = null; return act(o); } S.goal = o; }
function fling(mesh, from, to, after) { mesh.position.copy(from); world.add(mesh); S.fly.push({ mesh, from: from.clone(), to: to.clone(), t: 0, after }); }
const over = () => new THREE.Vector3(S.x, 2.9, S.z);
function act(o = near()) {
  if (!S || S.over || S.morph || !o) return;
  const h = S.hand;
  if (o.kind === "crate") {
    if (h && (h.mol !== o.mol || h.made)) return (G.sfx.play("wrong"), G.toast(T("full"), 900));
    if (h && h.n >= 4) return G.toast(T("full"), 900);
    setHand({ mol: o.mol, n: h ? h.n + 1 : 1 }); G.sfx.play("pickup"); fling(molMesh(K, o.mol), new THREE.Vector3(o.x, o.y + 0.4, o.z), over());
  } else if (o.kind === "reactor") {
    if (h) { if (S.out.length) return G.toast(T("taken"), 1100); if (h.made) return G.toast(T("trash"), 1100); S.contents[h.mol] = (S.contents[h.mol] || 0) + h.n; setHand(null); G.sfx.play("click"); fill(); }
    else if (S.out.length) { const p = S.out.shift(); setHand({ ...p, made: true }); G.sfx.play("pickup"); fill(); }
    else if (Object.keys(S.contents).length) {
      const m = match(S.contents);
      if (m) return react(m);
      const t = target(), short = fits(S.contents) && (!t || Object.keys(S.contents).every((q) => (t.rc.r[q] || 0) * t.k >= S.contents[q]));
      if (short) return G.toast(T("needMore"), 1200);
      S.contents = {}; fill(); S.shake = 0.5; G.sfx.play("wrong"); G.toast(T("spill"), 2000);
    }
  } else if (o.kind === "window") {
    if (!h) return;
    if (!h.made) return (G.sfx.play("wrong"), G.toast(T("own"), 1300));
    const k = S.orders.findIndex((q) => q.mol === h.mol && q.n <= h.n); if (k < 0) return (G.sfx.play("wrong"), G.toast(T("nobody"), 1200));
    const q = S.orders.splice(k, 1)[0]; S.done++; setHand(h.n > q.n ? { ...h, n: h.n - q.n } : null); o.fly = 0.001; G.sfx.play("correct"); G.toast(T("ok"), 800); room.lamps(S.done, S.L.goal); S.nextO = Math.min(S.nextO, 0.8); hud();
    if (S.done >= S.L.goal) finish();
  } else if (h) { setHand(null); G.sfx.play("click"); }
}
function react({ rc, k }) {
  const expand = (side) => Object.entries(side).flatMap(([m, n]) => Array(n * k).fill(m));
  while (S.items.children.length) S.items.remove(S.items.children[0]);
  const m = morph(K, S.R, expand(rc.r), expand(rc.p), still ? 1.2 : 2.8); m.group.scale.setScalar(1.4); m.group.position.y = -0.55; m.tick(0); S.morph = { m, rc, k };
  G.sfx.play("levelup"); hud();
}
function reacted() {
  const { m, rc, k } = S.morph; S.R.remove(m.group); S.morph = null; S.contents = {};
  S.out = Object.entries(rc.p).flatMap(([mol, n]) => { const list = []; for (let tot = n * k; tot > 0; tot -= 4) list.push({ mol, n: Math.min(4, tot) }); return list; });
  S.flash = 1; G.sfx.play("win"); G.toast(T("made"), 1100); fill();
}

/* ---------- the top of the screen ---------- */
let last = "";
function hud() {
  const g = guide(), html = S.orders.map((q) => `<div class="rr-o">${q.n}\u00D7 ${fmt(q.mol)}${pic(q.mol)}<small>${NAME[G.lang][q.mol]}</small></div>`).join("");
  if (html !== last) { last = html; ord.innerHTML = html; }
  const min = Math.floor(S.time / 60), sec = String(Math.floor(S.time % 60)).padStart(2, "0");
  meta.textContent = `${S.i + 1}/${LEVELS.length} ${S.time < 5 ? T("b")[S.i] : T("l")[S.i]} \u00B7 ${T("orders")} ${S.done}/${S.L.goal} \u00B7 \u23F1 ${min}:${sec}`;
  /* levels 1 and 2 always point the way; later ones only when you are stuck */
  const help = g && (S.i < 2 || S.idle > 9 || S.morph);
  say.style.display = help ? "" : "none"; if (help) say.textContent = g.text;
  arrow.visible = !!(help && g.at); if (arrow.visible) { arrow.userData.x = g.at.x; arrow.userData.z = g.at.z; arrow.userData.y = g.at.y + 1.9; }
  const n = near(), v = S.morph ? "" : verb(n); bAct.hidden = !v; bAct.textContent = v; bBook.textContent = "\uD83D\uDCD6 " + T("book");
}
function openBook() {
  panel.style.display = "block"; running = false;
  panel.innerHTML = `<h3>${T("book")}</h3>` + RECIPES.filter((r) => S.L.rec.includes(r.id)).map((r) => { const f = (s) => Object.entries(s).map(([m, n]) => `<span>${n > 1 ? n + "\u00D7 " : ""}${fmt(m)}${pic(m)}</span>`).join("+"); return `<div class="eq">${f(r.r)} <span>\u2192</span> ${f(r.p)}</div>`; }).join("") + `<button type="button">${T("close")}</button>`;
  panel.querySelector("button").onclick = () => { panel.style.display = "none"; running = true; };
}
bBook.onclick = () => S && !S.over && openBook(); bAct.onclick = () => act();

/* ---------- the end of a shift: the whole lab celebrates, then a mystery box ---------- */
function finish() {
  S.over = true; S.goal = null; drag = null; showUI(false); arrow.visible = false; const me = S;
  const stars = S.time <= S.L.dur * 0.6 ? 3 : S.time <= S.L.dur ? 2 : 1;
  room.party(true); G.sfx.play("win"); S.flight = 0; skip.textContent = T("skip");
  S.endShow = () => { if (S !== me || !me.endShow) return; me.endShow = null; skip.textContent = ""; unbox(G, THREE, () => G.win(me.i, stars, T("ls")[me.i], (n) => startLevel(n === undefined ? me.i : n))); };
  setTimeout(() => S === me && me.endShow?.(), still ? 900 : 6500);
}

/* ---------- every frame ---------- */
function update(dt) {
  if (!S) return;
  const chef = S.chef, R = S.R.userData; let ix = 0, iz = 0;
  if (!S.over) {
    S.time += dt; S.idle += dt;
    ix = (key.d || key.arrowright ? 1 : 0) - (key.a || key.arrowleft ? 1 : 0); iz = (key.s || key.arrowdown ? 1 : 0) - (key.w || key.arrowup ? 1 : 0);
    if (drag?.moved) { ix = drag.dx; iz = drag.dz; }
    if (ix || iz) { S.goal = null; S.idle = 0; }
    else if (S.goal) { let dx = S.goal.sx - S.x, dz = S.goal.sz - S.z; const d = Math.hypot(dx, dz), u = Math.max(0, Math.min(1, ((RPOS.x - S.x) * dx + (RPOS.z - S.z) * dz) / (d * d || 1))); if (Math.hypot(S.x + dx * u - RPOS.x, S.z + dz * u - RPOS.z) < 1.95) { const at = Math.atan2(S.z - RPOS.z, S.x - RPOS.x), to = Math.atan2(S.goal.sz - RPOS.z, S.goal.sx - RPOS.x), turn = Math.atan2(Math.sin(to - at), Math.cos(to - at)), next = at + Math.sign(turn || 1) * Math.min(0.7, Math.abs(turn)); dx = RPOS.x + Math.cos(next) * 2.5 - S.x; dz = RPOS.z + Math.sin(next) * 2.5 - S.z; const w = Math.hypot(dx, dz) || 1; ix = dx / w; iz = dz / w; } else if (d < 0.25) { const o = S.goal; S.goal = null; act(o); } else { ix = dx / d; iz = dz / d; if (d < 0.6) { ix *= d / 0.6 + 0.2; iz *= d / 0.6 + 0.2; } } }
    const m = Math.hypot(ix, iz); if (m > 1) { ix /= m; iz /= m; }
    let nx = Math.max(-4.2, Math.min(4.2, S.x + ix * 8 * dt)), nz = Math.max(-3.2, Math.min(4.4, S.z + iz * 8 * dt));
    /* slide round the reactor */
    const rx = nx - RPOS.x, rz = nz - RPOS.z, rd = Math.hypot(rx, rz); if (rd < 2.05) { const side = rx >= 0 ? 1 : -1; nx = RPOS.x + (rx / (rd || 1)) * 2.05 + (Math.abs(rx) < 0.5 ? side * 4 * dt : 0); nz = RPOS.z + (rz / (rd || 1)) * 2.05; }
    S.x = nx; S.z = nz;
    if (m > 0.1) S.face = Math.atan2(ix, iz);
    S.nextO -= dt; if (S.nextO <= 0 && S.orders.length < (S.i === 0 ? 2 : 3) && S.done + S.orders.length < S.L.goal) { const [mol, n] = S.L.orders[S.oi++ % S.L.orders.length]; S.orders.push({ mol, n }); S.nextO = 9; G.sfx.play("pickup"); }
  } else if (S.flight !== undefined) S.flight += dt;
  chef.position.set(S.x, 0, S.z); let turn = S.face - chef.rotation.y; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); chef.rotation.y += turn * Math.min(1, dt * 12);
  const t = performance.now() / 1000; chef.userData.tick(t, Math.min(1, Math.hypot(ix, iz)));
  room.tick(t, dt);
  for (const o of S.st) { o.g.userData.tick?.(t); if (o.kind === "window" && o.fly) { o.fly += dt; o.pod.position.y = o.fly * o.fly * 14; if (o.fly > 1.1) { o.fly = 0; o.pod.position.y = 0; } } }
  S.fly = S.fly.filter((f) => { f.t += dt * 2.4; const u = Math.min(1, f.t); f.mesh.position.lerpVectors(f.from, f.to, u); f.mesh.position.y += Math.sin(u * Math.PI) * 1.6; if (u < 1) return true; world.remove(f.mesh); return false; });
  /* the reactor: idle bobbing, or the reaction itself */
  S.flash = Math.max(0, S.flash - dt * 1.2);
  const zap = S.morph?.rc.id === "split";
  if (S.morph) { S.morph.m.tick(dt); R.ring.material.emissiveIntensity = 1.8; R.aura.material.color.set(zap ? 0x4aa8ff : 0xff9a20); R.aura.material.opacity = 0.45 + Math.random() * 0.2; if (S.morph.m.done) reacted(); }
  else { R.ring.material.emissiveIntensity = 0.3; R.aura.material.opacity = S.flash; S.items.children.forEach((c) => { c.position.y = c.userData.y + Math.sin(t * 2 + c.userData.j) * 0.08; c.rotation.y += dt; }); }
  R.bolts.forEach((l) => { l.visible = !!(S.morph && zap); if (!l.visible) return; const p = l.geometry.attributes.position, a = Math.random() * Math.PI * 2; for (let j = 0; j < p.count; j++) { const u = j / (p.count - 1); p.setXYZ(j, Math.cos(a) * u * 1.1 + (Math.random() - 0.5) * 0.3, 2.3 - u * 1.6 + (Math.random() - 0.5) * 0.3, Math.sin(a) * u * 1.1); } p.needsUpdate = true; });
  if (arrow.visible) arrow.position.set(arrow.userData.x, arrow.userData.y + Math.abs(Math.sin(t * 4)) * 0.35, arrow.userData.z);
  /* camera: inside the lab, behind the chemist */
  S.shake = Math.max(0, S.shake - dt); const sh = still ? 0 : S.shake * 0.25 + (S.morph && !zap ? 0.02 : 0);
  if (S.over && S.flight !== undefined && !still) { const a = Math.min(1, S.flight / 6), ang = Math.sin(a * Math.PI * 2) * 0.55; camera.position.set(Math.sin(ang) * 12, 6 + Math.sin(a * Math.PI) * 3.5, -2 + Math.cos(ang) * 13); camera.lookAt(0, 3 + Math.sin(a * Math.PI) * 1.5, -5); }
  else { camera.position.set(S.x * 0.16 + (Math.random() - 0.5) * sh, 7.2 + (Math.random() - 0.5) * sh, 10.6 + S.z * 0.12); camera.lookAt(S.x * 0.1, 1.9, -2.4); }
}
let prev = 0, hudT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min(0.05, (now - (prev || now)) / 1000)); prev = now;
  if (lesson?.open) return;
  if (running) { update(dt); if (!S.over && (hudT -= dt) <= 0) { hudT = 0.15; hud(); } }
  else if (!S) return;
  else if (panel.style.display !== "block") { const t = now / 1000; room.tick(t, dt); for (const o of S.st) o.g.userData.tick?.(t); S.chef.userData.tick(t, 0); camera.position.set(still ? 0 : Math.sin(t * 0.18) * 3, 6.5, 12); camera.lookAt(0, 2, -4); }
  renderer.render(scene, camera);
}
function startLevel(i) {
  lvl = i; G.closeScreen?.(); panel.style.display = "none"; skip.textContent = ""; lesson?.close(); music.start();
  build(i); last = ""; running = true; showUI(true); hud();
  if (i === 0 && firstTime("reaction-rush")) lesson = atomStory(G, THREE, () => (lesson = null));
}

/* ---------- start ---------- */
async function init() {
  THREE = await loadThree();
  try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { G.screen("<h2>3D</h2><p>WebGL is needed for this game.</p>"); return false; }
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); renderer.outputEncoding = THREE.sRGBEncoding;
  G.stage.prepend(renderer.domElement); lookAround(G, renderer); const cv = renderer.domElement; cv.style.cssText = "width:100%;height:100%;display:block;touch-action:none";
  K = kit(THREE); scene = new THREE.Scene(); room = hall(K, scene, still);
  camera = new THREE.PerspectiveCamera(60, 1, 0.5, 200);
  scene.add(new THREE.HemisphereLight(0xcfdcff, 0x4a2a5a, 0.85)); const sun = new THREE.DirectionalLight(0xffe2c0, 0.8); sun.position.set(5, 12, 9); scene.add(sun); const rim = new THREE.DirectionalLight(0xff8ac0, 0.45); rim.position.set(-6, 6, -10); scene.add(rim);
  arrow = new THREE.Group(); const am = K.E(0xffd23f, 0.9); K.at(arrow, new THREE.ConeGeometry(0.34, 0.55, 4), am, 0, 0, 0).rotation.x = Math.PI; K.at(arrow, K.box(0.2, 0.45, 0.2), am, 0, 0.48, 0); arrow.visible = false; scene.add(arrow);
  const rs = () => { const r = G.stage.getBoundingClientRect(); if (!r.width || !r.height) return; renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.fov = Math.max(42, Math.min(70, (2 * Math.atan(4.3 / (13 * camera.aspect)) * 180) / Math.PI)); camera.updateProjectionMatrix(); };
  new ResizeObserver(rs).observe(G.stage); rs();
  /* tap a thing to run there, or drag anywhere to steer */
  cv.addEventListener("pointerdown", (e) => { if (S?.over) return S.endShow?.(); drag = { x: e.clientX, y: e.clientY, dx: 0, dz: 0, moved: false }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, d = Math.hypot(dx, dy); if (d > 14) drag.moved = true; const m = Math.min(1, d / 50), a = Math.atan2(dy, dx); drag.dx = Math.cos(a) * m; drag.dz = Math.sin(a) * m; });
  cv.addEventListener("pointerup", (e) => { const tap = drag && !drag.moved; drag = null; if (tap && running && S && !S.over) pick(e.clientX, e.clientY); });
  cv.addEventListener("pointercancel", () => (drag = null));
  return true;
}
function pick(cx, cy) {
  const r = renderer.domElement.getBoundingClientRect(), v = new THREE.Vector3(); let best = null, bd = 75;
  for (const o of S.st) { v.set(o.x, o.y, o.z).project(camera); const d = Math.hypot(((v.x + 1) / 2) * r.width - (cx - r.left), ((1 - v.y) / 2) * r.height - (cy - r.top)); if (d < bd) { bd = d; best = o; } }
  if (best) go(best);
}
science(G, () => {
  if (!running || !S || S.over) return null;
  const list = S.morph ? Object.fromEntries(Object.entries(S.morph.rc.r).map(([m, n]) => [m, n * S.morph.k])) : S.out.length ? S.out.reduce((o, p) => ((o[p.mol] = (o[p.mol] || 0) + p.n), o), {}) : S.contents;
  const atoms = Object.entries(tally(list)), g = grams(list), rc = S.morph?.rc || match(S.contents)?.rc;
  return [
    { k: { en: "Atoms inside", es: "Átomos dentro" }, v: atoms.length ? atoms.map(([a, n]) => `${a}${n}`).join(" ") : "0", f: { en: "in the reactor", es: "en el reactor" }, why: { en: "Count each kind. A reaction moves them around, and the count stays the same", es: "Cuenta cada tipo. La reacción los reordena y el número no cambia" } },
    { k: { en: "Mass", es: "Masa" }, v: `${Math.round(g)} g`, f: { en: "same before and after", es: "igual antes y después" }, why: { en: "Chemists count atoms in huge packs called moles: 1 H weighs 1 g a pack, 1 O weighs 16 g", es: "Los químicos cuentan átomos en paquetes llamados moles: el paquete de H pesa 1 g y el de O 16 g" } },
    { k: { en: "Energy", es: "Energía" }, v: rc ? (rc.id === "split" ? { en: "goes in", es: "entra" }[G.lang] : { en: "comes out", es: "sale" }[G.lang]) : "\u2013", f: { en: "heat or electricity", es: "calor o electricidad" }, why: { en: "Burning gives out heat. Splitting water needs electricity put in", es: "Arder desprende calor. Separar el agua necesita electricidad" } },
  ];
});
(async () => {
  if (!(await init())) return;
  build(0); requestAnimationFrame(frame);
  G.lesson = (back) => { lesson = atomStory(G, THREE, () => { lesson = null; back(); }); };
  const s = G.screen(`<h2>${G.t({ en: "Reaction Rush", es: "Prisa química" })}</h2><p>${T("intro")}</p><button class="pk-btn" id="rr-go">${T("go")}</button> <button class="pk-btn" id="rr-how">${T("lesson")}</button>`);
  s.querySelector("#rr-go").onclick = () => { G.sfx.play("levelup"); music.start(); G.menu((n) => startLevel(n), T("intro")); };
  s.querySelector("#rr-how").onclick = () => { music.start(); lesson = atomStory(G, THREE, () => (lesson = null)); };
})();
window.__rr = { get S() { return S; }, startLevel, update, act, go, guide, hud, finish, LEVELS };
