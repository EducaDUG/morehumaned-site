/* Honey Keeper: a beekeeper's year in one valley. Open a hive and find the queen, put hives where the flowers are (and away from spray), harvest by
   smoking, uncapping and spinning, sell at your own stall where taste and price decide, then read the books: family, helpers, nature.
   Every stage is hands-on; the numbers come from sim.js. */
import { createGame } from "../../engine/pl-kit.js?v=8";
import { createMusic } from "../../engine/pl-music.js?v=3";
import { stage3d, buttons } from "../../engine/pl-3d.js?v=1";
import { landscape } from "../../engine/pl-world.js?v=4";
import { lookAround } from "../../engine/pl-view.js?v=3";
import { science, units } from "../../engine/pl-science.js?v=1";
import { unbox } from "../../engine/pl-mystery.js?v=1";
import * as sim from "./sim.js?v=4";
import { kit } from "./world.js?v=4";
import { controls, dress, createFlight } from "./flight.js?v=1";

const { LEVELS, PADS, ORCHARD, FORAGE, FRAMES, LEAVE, HIVE_COST, TREAT, JAR_COST, WAGE, FEE, FAIR, money } = sim, TAU = Math.PI * 2, UPKEEP = 20, STRIP = 30, WHOLESALE = 5;
const G = createGame({ id: "honey-keeper", name: { en: "Honey Keeper", es: "Apicultor" }, levels: LEVELS.length, theme: { bg: "#e8a317", sig: "#ffd24a" } });
const music = createMusic(G, {}); addEventListener("pointerdown", () => music.start(), { once: true });
const TX = {
  en: { intro: "Care for bees, grow the valley, sell great honey.", next: "Next", go: "Go", lift: "Tap a frame to lift it out", queen: "Find the queen: she wears a green dot", honey: "Now lift a frame full of honey", done1: "Well done! You know the hive", pad: "Tap a green pad to put a hive there", hiveLeft: "Hives to place", needNear: "Orchard hives", start: "Start the season", flowers: "Flowers", spray: "Sprayed: bees die here", ring: "Bees fly far, up to about 6 km",
    strip: "Wildflower strips $30", mites: "Treat for mites", helper: "Hire a helper", yes: "Yes", no: "No", season: "Spring to summer…", pollin: "Orchard pollinated", honeyIn: "Honey in the hives", valley: "Valley health", lost: "Bees lost to spray", smoke: "Hold SMOKE to calm the bees", calm: "Calm", frames: "Tap frames to take. Leave 2 for the bees", sealed: "sealed", take: "Take these frames", uncap: "Drag the knife over the wax to uncap", spin: "Hold SPIN to throw the honey out", spinBtn: "SPIN", smokeBtn: "SMOKE", jars: "Filtering and jarring…", jarsDone: "jars of honey", taste: "Offer a taste", dear: "Too dear!", hmm: "Hmm…", ok: "Nice!", deal: "Bargain!", price: "Price", fair: "Fair price is about", soldOut: "Sold out!", close: "Close the stall", bought: "bought", cust: "Customers", eco: "Bee-friendly farm", books: "The books", fee: "Pollination fees", sales: "Stall sales", whole: "Honey sold wholesale", upkeep: "Hive care", treat: "Mite treatment", jarsC: "Jars", wage: "Helper wage", stripC: "Wildflower strips", donate: "Give to nature", profit: "Profit", target: "Target", family: "Family needs", met: "Family fed", short: "Short of family needs", jobs: "Jobs", bio: "Valley life", health: "Colony health", finish: "Finish", level: "Level", starve: "Too little left: the bees go hungry", moist: "Water", capNote: "Unsealed honey is too wet", donLine: "Plant hedges for wild bees", nothing: "Nothing", hives: "Hives", tapQueen: "That's her! The queen lays the eggs", cash: "Cash", stage: "Stage", fine: "Healthy colony", wait: "Wait for the customer", wildNote: "Too many hives crowd out wild bees", drive: "Drive to a glowing spot: hold and drag", unload: "Unload a hive", reload: "Load it back", fGo: "You are a bee! Drag to fly. Sip the flowers", fFull: "Legs full! Fly home to the golden beam", fBloom: "Take pollen to the pink blossoms", fWasp: "Wasp! Press TURBO", fOuch: "Stung! Some pollen fell off", fSpray: "Sprayed field! Fly out", fDance: "Waggle dance! Your sisters help", turbo: "TURBO", apples: "Apples", trips: "Pollen brought home", summer: "Summer", jobsN: "people with work", orchNeed: "needs" },
  es: { intro: "Cuida abejas, haz crecer el valle, vende buena miel.", next: "Siguiente", go: "Ir", lift: "Toca un cuadro para sacarlo", queen: "Busca a la reina: lleva un punto verde", honey: "Ahora saca un cuadro lleno de miel", done1: "¡Bien! Ya conoces la colmena", pad: "Toca una base verde para poner una colmena", hiveLeft: "Colmenas por poner", needNear: "Colmenas en el huerto", start: "Empezar la temporada", flowers: "Flores", spray: "Fumigado: las abejas mueren", ring: "Las abejas vuelan lejos, hasta unos 6 km",
    strip: "Franjas de flores $30", mites: "Tratar los ácaros", helper: "Contratar ayudante", yes: "Sí", no: "No", season: "De primavera a verano…", pollin: "Huerto polinizado", honeyIn: "Miel en las colmenas", valley: "Salud del valle", lost: "Abejas perdidas por veneno", smoke: "Mantén HUMO para calmar a las abejas", calm: "Calma", frames: "Toca cuadros para tomarlos. Deja 2 para las abejas", sealed: "sellado", take: "Tomar estos cuadros", uncap: "Arrastra el cuchillo por la cera para abrir", spin: "Mantén GIRAR para sacar la miel", spinBtn: "GIRAR", smokeBtn: "HUMO", jars: "Filtrando y envasando…", jarsDone: "frascos de miel", taste: "Ofrecer una probada", dear: "¡Muy caro!", hmm: "Mmm…", ok: "¡Bien!", deal: "¡Una ganga!", price: "Precio", fair: "Un precio justo es unos", soldOut: "¡Todo vendido!", close: "Cerrar el puesto", bought: "compró", cust: "Clientes", eco: "Granja amiga de las abejas", books: "Las cuentas", fee: "Pagos por polinizar", sales: "Ventas del puesto", whole: "Miel vendida al por mayor", upkeep: "Cuidado de colmenas", treat: "Tratamiento de ácaros", jarsC: "Frascos", wage: "Sueldo del ayudante", stripC: "Franjas de flores", donate: "Dar a la naturaleza", profit: "Ganancia", target: "Meta", family: "La familia necesita", met: "Familia alimentada", short: "Falta para la familia", jobs: "Empleos", bio: "Vida del valle", health: "Salud de la colonia", finish: "Terminar", level: "Nivel", starve: "Queda muy poca: las abejas pasan hambre", moist: "Agua", capNote: "La miel sin sellar tiene demasiada agua", donLine: "Plantar setos para abejas silvestres", nothing: "Nada", hives: "Colmenas", tapQueen: "¡Es ella! La reina pone los huevos", cash: "Dinero", stage: "Etapa", fine: "Colonia sana", wait: "Espera al cliente", wildNote: "Demasiadas colmenas desplazan a las abejas silvestres", drive: "Conduce a un punto brillante: mantén y arrastra", unload: "Bajar una colmena", reload: "Volver a cargarla", fGo: "¡Eres una abeja! Arrastra para volar. Liba las flores", fFull: "¡Patas llenas! Vuelve a casa, al rayo dorado", fBloom: "Lleva polen a las flores rosas", fWasp: "¡Avispa! Pulsa TURBO", fOuch: "¡Picadura! Se cayó algo de polen", fSpray: "¡Campo fumigado! Sal de ahí", fDance: "¡Danza! Tus hermanas ayudan", turbo: "TURBO", apples: "Manzanas", trips: "Polen traído a casa", summer: "Verano", jobsN: "personas con trabajo", orchNeed: "necesita" }
};
const T = (k) => TX[G.lang][k], N = (o) => o[G.lang] || o.en;
document.head.insertAdjacentHTML("beforeend", `<style>
.hk{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:system-ui}.hk>*{pointer-events:none}.hk .hit,.hk button{pointer-events:auto}
.hk-dash{position:absolute;left:8px;right:60px;top:8px;display:flex;gap:6px;flex-wrap:wrap}
.hk-chip{background:rgba(60,34,8,.88);border:2px solid #ffd24a;border-radius:12px;padding:4px 10px;color:#fff1c4;font:800 14px system-ui}
.hk-coach{position:absolute;left:8px;right:8px;bottom:8px;text-align:center;font:800 15px/1.25 system-ui;color:#fff;background:rgba(60,34,8,.92);border:2px solid #ffd24a;border-radius:14px;padding:8px 12px}
.hk-panel{position:absolute;left:8px;right:8px;top:48px;background:#fff6d8;color:#4a2c08;border:3px solid #c8841a;border-radius:12px;padding:8px 10px;box-shadow:0 6px 16px #0007;font:700 14px/1.3 system-ui}
.hk-panel h3{margin:0 0 4px;font:900 16px system-ui}.hk-panel .row{display:flex;align-items:center;gap:8px;margin:4px 0;flex-wrap:wrap}.hk-panel .sp{flex:1}
.hk-panel button,.hk-b{pointer-events:auto;min-height:44px;min-width:48px;border:0;border-radius:12px;background:#ffb300;color:#3a2000;font:900 15px system-ui;padding:0 12px;box-shadow:0 3px 0 #0005}
.hk-panel button.alt{background:#5a3a12;color:#ffe9a8}.hk-panel button.on{background:#4caf50;color:#fff}.hk-panel button:disabled{opacity:.4}
.hk-meter{height:16px;border-radius:8px;background:#e7d4a0;overflow:hidden;flex:1;min-width:80px;border:2px solid #c8841a}.hk-meter i{display:block;height:100%;background:linear-gradient(90deg,#ffb300,#ffd24a)}
.hk-meter.g i{background:linear-gradient(90deg,#4caf50,#9be06a)}.hk-meter.r i{background:#e5484d}
.hk .sum{display:flex;justify-content:space-between;font:800 14px system-ui;padding:2px 4px;border-bottom:1px dashed #c8841a88}.hk .sum.t{border:0;font-size:16px;font-weight:900}
.hk-stick{position:absolute;width:104px;height:104px;margin:-52px 0 0 -52px;border-radius:50%;border:3px solid #fff9;background:#0002}.hk-stick i{position:absolute;left:30px;top:30px;width:38px;height:38px;border-radius:50%;background:#ffd24a;border:2px solid #fff}
.hk-zoom{position:absolute;right:8px;top:44%;display:flex;flex-direction:column;gap:8px}.hk-zoom button{width:46px;height:46px;border-radius:50%;border:2px solid #ffffffb0;background:rgba(60,34,8,.85);color:#fff;font:900 22px system-ui;padding:0}
.hk-panel.low{top:auto;bottom:8px}.hk-coach.up{bottom:auto;top:92px}
.hk-fly{position:absolute;left:8px;right:8px;top:48px;height:12px;border-radius:8px;background:#0006;border:2px solid #fff8;overflow:hidden}.hk-fly i{display:block;height:100%;background:linear-gradient(90deg,#7ad04a,#ffd23a,#ff9a2a)}
.hk-fade{position:absolute;inset:0;background:#2a1a05;opacity:0;transition:opacity .28s;z-index:8}.hk-fade.on{opacity:1}
.hk-big{font:900 22px system-ui}
</style>`);
const UI = G.el("", "hk"); G.stage.append(UI);
const el = (cls) => { const d = G.el("", cls); UI.append(d); return d; };
const dash = el("hk-dash"), coach = el("hk-coach"), panel = el("hk-panel"), sunbar = el("hk-fly"), fade = el("hk-fade"); [dash, coach, panel, sunbar].forEach((e) => (e.hidden = true));
let ctl, flight, scenery, lastSay = "";
const cut = (fn, ms = 300) => { fade.classList.add("on"); setTimeout(() => { fn(); fade.classList.remove("on"); }, ms); };
let sayId = 0; const say = (t, ms = 0) => { coach.hidden = !t; coach.innerHTML = t || ""; const id = ++sayId; if (ms && t) setTimeout(() => { if (id === sayId) coach.hidden = true; }, ms); };
const meter = (v, cls = "") => `<div class="hk-meter ${cls}"><i style="width:${Math.round(Math.max(0, Math.min(1, v)) * 100)}%"></i></div>`;

/* ---------- state ---------- */
let S3, K, L, lvl = 0, st, phase = "menu", shot = null, look = null, tm = 0, bars = null, world = {}, view, down = false, drag = null;
const V3 = () => S3.THREE.Vector3, ORI = { ins: [0, 0, 70], har: [-48, 0, 48], stl: [62, 0, 38] };
const at = (o, x, y, z) => new (V3())(ORI[o][0] + x, ORI[o][1] + y, ORI[o][2] + z);
const rnd = Math.random;
const setBar = (items) => { bars = buttons(G, items); bars.show(!!items.length); };
const root = (o) => { while (o && !o.userData.tag) o = o.parent; return o && o.userData.tag; };
const tagAll = (obj, tag) => { obj.traverse((o) => { if (o.isMesh) o.userData.tag = tag; }); return obj; };
function pickAt(x, y, objs) { const r = S3.el.getBoundingClientRect(), v = new (S3.THREE.Vector2)((x / r.width) * 2 - 1, -(y / r.height) * 2 + 1), rc = new (S3.THREE.Raycaster)(); rc.setFromCamera(v, S3.camera); const h = rc.intersectObjects(objs, true)[0]; return h; }
const toScreen = (v) => { const p = v.clone().project(S3.camera), r = S3.el.getBoundingClientRect(); return [((p.x + 1) / 2) * r.width, ((1 - p.y) / 2) * r.height]; };
const bubble = (text, pos, ms = 1500, h = 0.9) => { const s = S3.label(text, { h, bg: "rgba(255,246,216,.96)", color: "#4a2c08" }); s.position.copy(pos); S3.scene.add(s); const t0 = tm; world.fx.push({ s, until: tm + ms / 1000, t0 }); return s; };

/* ---------- world ---------- */
function build() {
  const { scene } = S3, sc = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; scene.add(o); return o; };
  world = { fx: [], trees: [], pads: {}, hives: {}, extra: {}, flowers: {}, panels: [] }; world.land = landscape(S3.THREE, scene, "meadow", { inner: 95, seed: 9 });
  for (const x of [-32, -26, -20, -14]) for (const z of [-30, -24, -18]) { const t = K.tree(); sc(t, x + (K.rnd() - 0.5) * 1.5, 0, z, K.rnd() * 6); t.scale.setScalar(1.35); world.trees.push(t); }
  sc(K.field(34, 14, 0xf2d02a), 0, 0, -46); sc(K.field(18, 16, 0x8a6a3a, false), 36, 0, 14); world.sprayer = sc(K.sprayer(), -14, 0, -46, 0.3);
  const stream = new S3.THREE.Mesh(new S3.THREE.PlaneGeometry(36, 4), new S3.THREE.MeshStandardMaterial({ color: 0x4aa8e8, roughness: 0.15, metalness: 0.2 })); stream.rotation.x = -Math.PI / 2; stream.position.set(-34, 0.04, 22); scene.add(stream);
  const hd = K.hedge(9); sc(hd, -42, 0, 11); sc(K.shed(), -2, 0, -24, 0);
  world.ute = sc(K.ute(), 12, 0, 13, 0.35); world.ute.userData.hv.children.forEach((c) => (c.castShadow = true));
  for (const p of PADS) {
    const pm = K.padMark(p.spray && !0 ? 0xe5484d : 0x6fdc6a); sc(pm, p.x, 0, p.z); tagAll(pm, { pad: p.id }); world.pads[p.id] = pm; world.hives[p.id] = []; const ic = S3.label({ yard: "🏡", orchard: "🍎", meadow: "🌼", crop: "🌾☠", bare: "🪨", hedge: "🌿" }[p.id], { h: 3, bg: "rgba(255,246,216,.92)" }); ic.position.set(p.x, 9, p.z); scene.add(ic); pm.userData.icon = ic;
    const fl = K.flowers(Math.round(20 + p.flower * 70), [22, 20], p.id === "meadow" ? [0xff6a8a, 0xffd24a, 0xb98cff, 0xffffff] : p.id === "crop" ? [0xf2d02a] : p.id === "hedge" ? [0xffffff, 0xffa0c0] : [0xffd24a, 0xffffff, 0xff9a4a]); sc(fl, p.x + 4, 0, p.z - 3); world.flowers[p.id] = fl;
    const ex = K.flowers(40, [20, 18], [0xff6a8a, 0xffd24a, 0xb98cff, 0x6ab0ff]); sc(ex, p.x - 3, 0, p.z + 4); ex.visible = false; world.extra[p.id] = ex;
    for (let i = 0; i < 3; i++) { const h = K.hive([0x8fc27a, 0x6ab0e8, 0xc9a8e8, 0xf0e07a][i]); h.scale.setScalar(1.5); sc(h, p.x + (i - 1) * 4.6, 0, p.z - 0.5 + (i === 1 ? -1.6 : 0.4), 0.1 * i); h.visible = false; tagAll(h, { pad: p.id }); world.hives[p.id].push(h); }
  }
  world.ring = K.ring(FORAGE); world.ring.visible = false; scene.add(world.ring); world.swarm = K.swarm(120); scene.add(world.swarm);
  /* inspection corner: a hive on a stand, an observation hive, a beekeeper suit and hexagon panels */
  const stand = S3.group(ORI.ins[0], 0, ORI.ins[2]); S3.box(5.5, 0.4, 7.4, 0xb08850, 0, 2.5, 0, stand); for (const [x, z] of [[-2.4, -3.2], [2.4, -3.2], [-2.4, 3.2], [2.4, 3.2]]) S3.box(0.4, 2.4, 0.4, 0x8a6a3a, x, 1.2, z, stand);
  world.open = K.openHive(); world.open.position.set(ORI.ins[0], 5.1, ORI.ins[2]); scene.add(world.open); world.open.userData.frames.forEach((f) => tagAll(f, { frame: f }));
  const gh = K.glassHive(); sc(gh, ORI.ins[0] - 13, 0, ORI.ins[2] - 8, Math.PI / 2); world.glass = gh; world.suit = sc(K.person(0xc8d0b8, "bee", { skin: 0x6a5a4a }), ORI.ins[0] - 7, 0, ORI.ins[2] + 9, 1.2); world.suit.scale.setScalar(1.8);
  S3.box(0.5, 11, 34, 0xe8a830, ORI.ins[0] - 14.4, 5.5, ORI.ins[2], undefined);
  /* honey shed room */
  const h = ORI.har; S3.box(46, 0.5, 30, 0xb78a55, h[0], -0.2, h[2], undefined); S3.box(46, 14, 0.6, 0xe0a030, h[0], 7, h[2] - 14, undefined); S3.box(0.6, 14, 30, 0xd89a28, h[0] - 23, 7, h[2], undefined); S3.box(0.6, 14, 30, 0xd89a28, h[0] + 23, 7, h[2], undefined);
  world.board = K.uncapBoard(); sc(world.board, h[0] + 3, 0, h[2] + 1); world.extr = K.extractor(); sc(world.extr, h[0] - 18, 0, h[2] + 1); world.smoker = K.smoker(); sc(world.smoker, h[0] - 11, 0, h[2] + 6); world.smoker.scale.setScalar(1.6);
  world.puffs = K.smokePuffs(scene); S3.box(14, 0.4, 3.6, 0xa87a46, h[0] + 12, 3.2, h[2] - 7, undefined); S3.box(14, 3.2, 3.4, 0xc09255, h[0] + 12, 1.6, h[2] - 7, undefined);
  world.shelf = S3.group(h[0] - 1, 0, h[2] + 7); world.jarRow = [];
  /* the stall */
  const s = ORI.stl; world.stall = sc(K.stall(), s[0], 0, s[2], 0); S3.box(60, 0.4, 36, 0x9aa66a, s[0], -0.1, s[2], undefined);
  world.customers = []; S3.box(19, 0.4, 0.8, 0x8a6a3a, ORI.har[0], 7.9, ORI.har[2] - 2.6, undefined); S3.box(0.4, 8, 0.4, 0x8a6a3a, ORI.har[0] - 9.6, 4, ORI.har[2] - 2.6, undefined); S3.box(0.4, 8, 0.4, 0x8a6a3a, ORI.har[0] + 9.6, 4, ORI.har[2] - 2.6, undefined); dressPanels();
}
function dressPanels() {
  world.panels.forEach((p) => p.parent && p.parent.remove(p)); world.panels = []; const es = G.lang === "es", put = (o, x, y, z, t, c, d) => { const p = K.hexPanel(t, c, d); p.position.set(ORI[o][0] + x, y, ORI[o][2] + z); if (o === "ins") p.rotation.y = Math.PI / 2; S3.scene.add(p); world.panels.push(p); };
  put("ins", -14.0, 7, 9, "35 °C", "#d8553a", es ? "la cría|se mantiene|caliente" : "the brood|stays|warm"); put("ins", -14.0, 8.6, 0, "1", "#c0407a", es ? "reina por|colmena|pone huevos" : "queen per|hive lays|the eggs"); put("ins", -14.0, 7, -9, "6 km", "#2f8a8a", es ? "alcance de|vuelo para|buscar flores" : "reach of a|forager|bee");
  put("har", -12, 8, -13.6, "17 %", "#d8553a", es ? "agua en miel|sellada" : "water in|sealed honey"); put("har", 0, 9, -13.6, "9.5 mm", "#c08a1a", es ? "espacio entre|cuadros" : "bee space|between frames"); put("har", 12, 8, -13.6, "54 kg", "#2f8a8a", es ? "miel por|colmena al año" : "honey per|hive a year");
}

/* only the work area in use is drawn, so the valley view stays clean */
function setArea(k) { S3.scene.children.forEach((o) => { for (const a in ORI) { const p = o.position; if (Math.hypot(p.x - ORI[a][0], p.z - ORI[a][2]) < 26) o.visible = a === k; } }); }
/* ---------- camera ---------- */
const aspectK = () => (S3.aspect < 1 ? 1 / Math.pow(S3.aspect, 0.95) : 1);
function frame(dt) {
  tm += dt; if (!world.pads) return;
  scenery.tick(dt);
  if (phase === "fly") return flyTick(dt);
  if (phase === "place" && st && !panelHeld) driveTick(dt);
  if (shot) { const want = shot.at.clone().add(shot.p.clone().sub(shot.at).multiplyScalar(ctl.zoom)), f = snapCam ? 1 : 1 - Math.exp(-5 * dt); snapCam = false; S3.camera.position.lerp(want, f); look = look || shot.at.clone(); look.lerp(shot.at, f); S3.camera.lookAt(look); }
  world.swarm.userData.tick(dt, tm); world.puffs.tick(dt, phase === "harvest" && st && st.smoking, at("har", -11, 4.6, 6));
  world.glass.userData.crowd.forEach((b, i) => { b.position.x += Math.sin(tm * 0.7 + i) * 0.003; b.userData.wings && b.userData.wings.forEach((w, k) => (w.rotation.x = Math.sin(tm * 30 + k) * 0.6)); });
  if (phase === "season" && st.sea) world.land.tick && world.land.tick(tm);
  if (!world.areaSet) { world.areaSet = 1; setArea("stl"); }
  world.fx = world.fx.filter((f) => { if (tm > f.until) { S3.scene.remove(f.s); return false; } f.s.position.y += dt * 0.5; return true; });
  const w = world.ute; if (st && st.drive) { st.drive.t += dt; }
  world.trees.forEach((t, i) => (t.rotation.z = Math.sin(tm * 0.8 + i) * 0.012));
  if (phase === "harvest" && st) harvestTick(dt); if (phase === "stall" && st) stallTick(dt);
  if (phase === "place" || phase === "season") world.ring.material.opacity = 0.35 + Math.sin(tm * 3) * 0.12;
  paintDash();
}
function paintDash() { if (dash.hidden || !st) return; const stg = Math.min(st.si + 1, L.stages.length), h = `<span class="hk-chip">💰 ${money(st.cash)}</span><span class="hk-chip">🍯 ${st.jars.length}</span><span class="hk-chip">${stg}/${L.stages.length}</span>`; if (h !== st.dh) dash.innerHTML = st.dh = h; }

/* ---------- levels and stages ---------- */
const mkState = () => ({ cash: L.cash || 0, cash0: L.cash || 0, jars: Array.from({ length: L.jars || 0 }, () => L.jarQ || 0.7), hives: [], si: 0, rev: 0, fee: 0, strips: 0, treated: false, helper: false, donate: 0, kg: L.kg || 0, q: L.jarQ || 0.7, health: 0.85, bio: 0.5, jarsMade: 0, sold: 0, dh: "" });
function start(i) {
  lvl = i; L = LEVELS[i]; cut(() => { G.closeScreen(); st = mkState(); resetWorld(); dash.hidden = false; music.start(); G.toast(`<b>${N(L.name)}</b>`, 2000); go(0); }, 250);
}
function resetWorld() { flight.stop(); ctl.setSteer(false); sunbar.hidden = true; panel.classList.remove("low"); coach.classList.remove("up"); Object.values(world.hives).forEach((a) => a.forEach((h) => (h.visible = false))); Object.values(world.extra).forEach((e) => (e.visible = false)); world.trees.forEach((t) => { t.userData.blossom.forEach((b) => (b.visible = true)); t.userData.fruit.forEach((b) => (b.visible = false)); }); world.sprayer.visible = !!L.spray; world.swarm.userData.clear(); world.ring.visible = false; Object.values(world.pads).forEach((p) => { p.visible = false; p.userData.icon.visible = false; }); world.customers.forEach((c) => S3.scene.remove(c)); world.customers = []; panel.hidden = true; G.bar.innerHTML = ""; }
let snapCam = false;
function go(i) { st.si = i; ctl.zoom = 1; phase = L.stages[i]; setArea({ inspect: "ins", harvest: "har", stall: "stl", books: "stl" }[phase] || null); STAGE[phase].enter(); snapCam = true; }
const nextStage = () => cut(() => (st.si + 1 < L.stages.length ? go(st.si + 1) : books()), 280);
const nextBtn = (label = T("next")) => setBar([{ id: "n", label, tap: () => { G.sfx.play("click"); nextStage(); } }]);

const STAGE = {}; STAGE.books = { enter() { books(); } };
/* 1. open a hive and learn what is inside */
STAGE.inspect = {
  enter() {
    panel.hidden = true; world.pads && Object.values(world.pads).forEach((p) => { p.visible = false; p.userData.icon.visible = false; });
    shot = { p: at("ins", 13.5, 8.6, 5.5), at: at("ins", 2.6, 5.4, 0) }; const fr = world.open.userData.frames;
    fr.forEach((f) => { f.position.copy(f.userData.slot); f.scale.setScalar(0.95); f.userData.to = null; f.children.filter((c) => c.userData.crowd || c.userData.bees).forEach((c) => f.remove(c)); });
    const host = fr[1 + Math.floor(rnd() * 3)]; st.ins = { lifted: null, queen: false, honey: false, host, q: null, pollen: false };
    fr.forEach((f) => { const n = f === host ? 1 : 0, k = f.userData.kind === "honey" ? 6 : 14; for (let b = 0; b < k; b++) f.add(deck(K.bee(0.6), f, (rnd() - 0.5) * 2, (rnd() - 0.5) * 2.7)); });
    const qp = new (S3.THREE.Group)(), q = K.bee(1.1, true); q.rotation.y = rnd() * TAU; qp.rotation.x = Math.PI / 2; qp.add(q); qp.position.set((rnd() - 0.5) * 1.4, (rnd() - 0.5) * 1.8, 0.4); host.add(qp); st.ins.q = qp; qp.userData.crowd = 1;
    setBar([]); say(T("lift")); G.fact(["Bees keep the brood at 35 degrees", "Las abejas mantienen la cría a 35 grados"], "t35");
  },
  tap(x, y) {
    const I = st.ins; if (I.q && I.lifted === I.host) { const [sx, sy] = toScreen(I.q.getWorldPosition(new (V3())())); if (Math.hypot(sx - x, sy - y) < 52) { I.queen = true; G.sfx.play("correct"); G.fact(["One queen lays the eggs", "Una reina pone los huevos"], "queen"); bubble(T("tapQueen"), I.q.getWorldPosition(new (V3())()).add(new (V3())(1.5, 1.2, 0)), 2600, 1.1); return after(); } }
    const h = pickAt(x, y, world.open.userData.frames); const f = h && root(h.object) && root(h.object).frame; if (!f) return;
    G.sfx.play("pickup"); const was = I.lifted === f; I.lifted && lower(I.lifted); I.lifted = was ? null : f; if (!was) raise(f);
    if (!was && f.userData.kind === "honey") { I.honey = true; G.fact(["Honey is stored on the outside", "La miel se guarda por fuera"], "hon"); } else if (!was) G.fact(["Brood sleeps in the warm middle", "La cría duerme en el centro cálido"], "brd");
    after();
  }
};
const deck = (b, f, x, y) => { const p = new (S3.THREE.Group)(); p.rotation.x = Math.PI / 2; b.rotation.y = rnd() * TAU; p.add(b); p.position.set(x, y, 0.28); p.userData.bees = 1; b.userData.wings && b.userData.wings.forEach((w) => (w.visible = false)); return p; };
const raise = (f) => { f.userData.to = { x: f.userData.slot.x + 7.2, y: f.userData.slot.y + 1.4, s: 1.35 }; }, lower = (f) => { f.userData.to = { x: f.userData.slot.x, y: f.userData.slot.y, s: 0.95 }; };
function after() { const I = st.ins; if (I.queen && I.honey) { say(`${T("done1")}`); nextBtn(); } else if (!I.queen) say(I.lifted ? T("queen") : T("lift")); else say(T("honey")); }

/* 2. drive the hive truck to the spots and unload, then fly the season as a bee */
let panelHeld = false;
STAGE.place = {
  enter() {
    st.left = L.hives; st.counts = {}; st.sel = null; st.at = ""; PADS.forEach((p) => { const on = !L.pads || L.pads.includes(p.id); world.pads[p.id].visible = on; world.pads[p.id].userData.icon.visible = on; world.beams[p.id].visible = on; });
    const w = world.ute; w.position.set(10, 0, 14); w.rotation.y = -Math.PI / 2; this.truck(); panel.classList.add("low"); coach.classList.add("up"); panel.hidden = true; ctl.setSteer(true); shot = driveShot(); say(T("drive")); this.bar();
  },
  truck() { world.ute.userData.hv.children.forEach((c, i) => (c.visible = i < st.left)); },
  bar() {
    const items = []; const opt = (key, on, label, flip) => items.push({ id: key, label: `${on ? "\u2714 " : ""}${label}`, alt: !on, tap: () => { flip(); G.sfx.play("click"); this.bar(); } });
    if (L.strips) opt("strips", st.strips, T("strip"), () => { st.strips = st.strips ? 0 : 1; PADS.forEach((q) => (world.extra[q.id].visible = !!st.strips && (q.id === "yard" || q.id === "bare" || q.id === "hedge"))); });
    if (L.mites) opt("treat", st.treated, T("mites"), () => (st.treated = !st.treated));
    if (L.helper) opt("helper", st.helper, T("helper"), () => (st.helper = !st.helper));
    if (!st.left) items.push({ id: "go", label: `\uD83D\uDC1D ${T("start")}`, tap: () => { G.sfx.play("levelup"); this.run(); } });
    setBar(items);
  },
  ui() {
    const p = st.at && PADS.find((x) => x.id === st.at); if (!p) { panel.hidden = true; return; }
    const n = st.counts[p.id] || 0, fl = L.strips && st.strips ? 0.25 : 0, near = Object.entries(st.counts).reduce((a, [id, c]) => a + (sim.near(PADS.find((x) => x.id === id)) ? c : 0), 0);
    panel.hidden = false; panel.innerHTML = `<div class="row"><b>${N(p.name)}</b><span class="sp"></span><b>\uD83D\uDC1D ${n}</b>${L.orchard ? `<span>\uD83C\uDF4E ${near}/${L.need}</span>` : ""}</div><div class="row">${T("flowers")} ${meter(Math.min(1, p.flower + fl))}</div>${L.spray && p.spray ? `<div class="row" style="color:#b3261e">\u26A0 ${T("spray")}</div>` : ""}${n > 2 ? `<div class="row" style="color:#b3261e">${T("wildNote")}</div>` : ""}<div class="row"><button class="alt hit" data-a="-" ${n ? "" : "disabled"}>${T("reload")}</button><span class="sp"></span><button class="hit" data-a="+" ${st.left && n < 3 ? "" : "disabled"}>\u2B07 ${T("unload")} (${st.left})</button></div>`;
    panel.querySelectorAll("button").forEach((q) => (q.onclick = () => this.add(p.id, q.dataset.a === "+" ? 1 : -1)));
  },
  add(id, d) { const n = (st.counts[id] || 0) + d; if (n < 0 || n > 3 || (d > 0 && !st.left)) return; st.counts[id] = n; st.left -= d; world.hives[id].forEach((h, i) => (h.visible = i < n)); if (d > 0) world.drop = { h: world.hives[id][n - 1], t: 0 }; G.sfx.play(d > 0 ? "pickup" : "click"); this.ring(id); this.truck(); this.ui(); this.bar(); },
  ring(id) { const p = PADS.find((x) => x.id === id); world.ring.position.set(p.x, 0.2, p.z); world.ring.visible = true; },
  run() {
    const list = []; Object.entries(st.counts).forEach(([id, n]) => { for (let i = 0; i < n; i++) list.push(id); }); ctl.setSteer(false); world.ring.visible = false; Object.values(world.beams).forEach((b) => (b.visible = false)); cut(() => season(list), 300);
  },
  blossom(c) { const n = Math.round(world.trees.length * c); world.trees.forEach((t, i) => { t.userData.blossom.forEach((b) => (b.visible = false)); t.userData.fruit.forEach((f) => (f.visible = i < n)); }); },
  result() {
    const r = st.sea, fr = st.flown; panel.classList.remove("low"); panel.hidden = false; const dead = r.lost > 0;
    panel.innerHTML = `<h3>${T("summer")}</h3>${fr ? `<div class="row">\uD83C\uDF3C ${T("trips")} <span class="sp"></span><b>${fr.pollen}</b></div>${L.orchard ? `<div class="row">\uD83C\uDF4E ${T("apples")} <span class="sp"></span><b>${fr.apples}</b></div>` : ""}` : ""}${L.orchard ? `<div class="row">🍎 ${T("pollin")} <span class="sp"></span><b>${r.fruit}%</b></div>${meter(r.coverage, "g")}` : ""}<div class="row">🍯 ${T("honeyIn")} <span class="sp"></span><b>${Math.round(r.kg)} kg</b></div><div class="row">🌼 ${T("valley")} <span class="sp"></span><b>${Math.round(r.bio * 100)}%</b></div>${meter(r.bio, "g")}${dead ? `<div class="row" style="color:#b3261e">⚠ ${T("lost")}: ${Math.round(r.lost * 100)}%</div>` : ""}<div class="row"><span class="sp"></span><button class="hit" data-a="n">${T("next")}</button></div>`;
    panel.querySelector("[data-a=n]").onclick = () => { G.sfx.play("click"); panel.hidden = true; nextStage(); }; say("");
    if (L.orchard && r.coverage >= 1) G.fact(["Every tree got visited", "Cada árbol fue visitado"], "all");
  }
};

const driveShot = () => { const w = world.ute.position; return { p: new (V3())(w.x, 17, w.z + 21), at: new (V3())(w.x, 1.5, w.z - 4) }; };
function driveTick(dt) {
  const w = world.ute, [ax, ay, on] = ctl.axis();
  if (on) { const l = Math.min(1, Math.hypot(ax, ay)), a = Math.atan2(ay, ax), want = Math.atan2(Math.sin(a), -Math.cos(a)), turn = Math.atan2(Math.sin(want - w.rotation.y), Math.cos(want - w.rotation.y)); w.rotation.y += turn * Math.min(1, dt * 7);
    w.position.x = Math.max(-44, Math.min(44, w.position.x + Math.cos(a) * 19 * l * dt)); w.position.z = Math.max(-48, Math.min(24, w.position.z + Math.sin(a) * 19 * l * dt));
    w.userData.wheels.forEach((q) => (q.rotation.y += dt * 12)); w.position.y = Math.abs(Math.sin(tm * 22)) * 0.08; world.puffT = (world.puffT || 0) + dt; }
  const p = PADS.find((q) => world.pads[q.id].visible && Math.hypot(q.x - w.position.x, q.z - w.position.z) < 8.5), id = p ? p.id : "";
  if (id !== st.at) { st.at = id; if (id) { G.sfx.play("pickup"); STAGE.place.ring(id); } else world.ring.visible = false; STAGE.place.ui(); }
  if (world.drop) { const d = world.drop; d.t = Math.min(1, d.t + dt * 3); d.h.position.y = (1 - d.t) * (1 - d.t) * 9; if (d.t >= 1) { world.drop = null; G.sfx.play("thud"); } }
  shot = driveShot();
}

/* the season, flown: you are a forager bee */
function season(list) {
  st.hives = list; const r = sim.season(L, list, { strips: st.strips, treated: st.treated, helper: st.helper }); if (st.helper) r.kg *= 1.2; st.sea = r; phase = "fly"; panel.hidden = true; panel.classList.remove("low"); coach.classList.add("up"); sunbar.hidden = false; st.flyT = 0;
  flight.start({ hives: list, orchard: L.orchard, spray: L.spray, secs: L.secs || 75, wasps: lvl < 1 ? 0 : L.spray ? 2 : 1 }, (res) => {
    const effort = Math.min(1, res.pollen / res.goal); r.kg *= 0.55 + 0.75 * effort; if (L.orchard) { r.coverage = Math.min(1, r.coverage * 0.4 + res.apples / 6); r.fruit = Math.round(r.coverage * 100); }
    st.flown = res; st.kg = r.kg; st.health = r.health; st.bio = r.bio; sunbar.hidden = true; coach.classList.remove("up"); setBar([]); say(""); phase = "season"; world.ring.visible = false; shot = { p: new (V3())(0, 40, 50), at: new (V3())(0, 0, -20) }; snapCam = true;
    list.forEach((id, i) => world.hives[id] && world.hives[id].slice(0, list.filter((x) => x === id).length).forEach((h) => (h.visible = true))); if (L.orchard) STAGE.place.blossom(r.coverage); G.sfx.play("win"); STAGE.place.result();
  });
  setBar([{ id: "boost", label: `\u26A1 ${T("turbo")}`, hold: true }]); say(T("fGo"));
}
function flyTick(dt) {
  st.flyT += dt; flight.tick(dt, bars && bars.held.boost, T); const f = flight.state; if (!f) return;
  const pips = "\uD83D\uDFE1".repeat(f.load) + "\u26AA".repeat(flight.CAP - f.load), h = `<span class="hk-chip">${pips}</span><span class="hk-chip">\uD83C\uDF6F ${f.pollen}</span>${L.orchard ? `<span class="hk-chip">\uD83C\uDF4E ${f.apples}</span>` : ""}`; if (h !== st.dh) dash.innerHTML = st.dh = h;
  sunbar.innerHTML = `<i style="width:${Math.min(100, (f.t / f.cfg.secs) * 100)}%"></i>`;
  const msg = f.msgT > f.t ? f.msg : f.load >= flight.CAP ? T("fFull") : f.t < 7 ? T("fGo") : L.orchard && f.load && f.apples < 2 ? T("fBloom") : ""; if (msg !== lastSay) say((lastSay = msg));
}
STAGE.fly = { enter() { const list = []; for (let i = 0; i < L.hives; i++) list.push((L.pads || ["yard"])[0]); season(list); } };

/* 3. harvest: smoke, choose frames, uncap, spin, jar */
const CAPS = [[1, 1, 0.95, 0.9, 0.45, 0.35, 1, 0.9], [1, 0.6, 1, 0.9, 0.3, 1, 0.95, 0.5], [0.9, 1, 1, 0.4, 0.95, 0.35, 1, 1]];
STAGE.harvest = {
  enter() {
    panel.hidden = true; shot = { p: at("har", -2, 8.2, 13), at: at("har", -2, 8.4, -2) }; st.h = { step: "smoke", calm: 0, take: new Set(), caps: CAPS[lvl % 3], frames: [], uncap: 0, spin: 0, jarsLeft: 0 };
    world.frames && world.frames.forEach((f) => S3.scene.remove(f)); world.frames = st.h.caps.map((c, i) => { const f = K.frame("honey", c); f.position.set(at("har", 0, 0, 0).x - 7.5 + i * 2.15, 6.4, at("har", 0, 0, -2).z); f.rotation.y = 0; f.scale.setScalar(0.62); S3.scene.add(f); tagAll(f, { fr: i }); return f; });
    st.h.frames.length = 0; world.jarRow.forEach((j) => S3.scene.remove(j)); world.jarRow = []; world.board.visible = false; world.extr.userData.setHoney(0);
    setBar([{ id: "smoke", label: `💨 ${T("smokeBtn")}`, hold: true }]); say(T("smoke"));
  },
  tap(x, y) {
    const H = st.h; if (H.step !== "pick") return; const h = pickAt(x, y, world.frames), i = h && root(h.object) && root(h.object).fr; if (i === undefined || i === null) return;
    G.sfx.play("pickup"); H.take.has(i) ? H.take.delete(i) : H.take.add(i); const f = world.frames[i]; f.position.y = H.take.has(i) ? 7.6 : 6.4; this.pickUI();
  },
  pickUI() {
    const H = st.h, n = H.take.size, left = FRAMES - n, bad = left < LEAVE; panel.hidden = false; (world.fl || []).forEach((l) => S3.scene.remove(l)); world.fl = H.caps.map((c, i) => { const l = S3.label(`${Math.round(c * 100)}%${H.take.has(i) ? " ✔" : ""}`, { h: 0.7, bg: H.take.has(i) ? "rgba(42,122,46,.95)" : c < 0.8 ? "rgba(176,60,30,.95)" : "rgba(255,246,216,.95)", color: H.take.has(i) || c < 0.8 ? "#fff" : "#4a2c08" }); l.position.set(world.frames[i].position.x, 5.2 + (H.take.has(i) ? 1.2 : 0), world.frames[i].position.z + 1); S3.scene.add(l); return l; });
    panel.innerHTML = `<h3>${T("frames")}</h3><div class="row">🍯 ${n}/${FRAMES} <span class="sp"></span>${bad ? `<span style="color:#b3261e">${T("starve")}</span>` : ""}</div><div class="row"><span class="sp"></span><button class="hit" data-a="t" ${n ? "" : "disabled"}>${T("take")}</button></div>`;
    panel.querySelector("[data-a=t]").onclick = () => { G.sfx.play("click"); this.toUncap(); }; say("");
  },
  toUncap() { const H = st.h; H.step = "uncap"; panel.hidden = true; H.frames = [...H.take].map((i) => H.caps[i]); world.frames.forEach((f, i) => (f.visible = false)); (world.fl || []).forEach((l) => S3.scene.remove(l)); world.fl = []; world.board.visible = true; world.board.userData.ov.visible = true; world.board.userData.reset(); H.scr = 0; H.grid = new Set(); shot = { p: at("har", 3, 5.6, 17), at: at("har", 3, 3.7, 1) }; setBar([]); say(T("uncap")); drag = null; },
  drag(x, y) { const H = st.h; if (H.step !== "uncap") return; const h = pickAt(x, y, [world.board.userData.ov]); if (!h || !h.uv) return; world.board.userData.scrape(h.uv.x, h.uv.y); H.grid.add(Math.floor(h.uv.x * 7) + "," + Math.floor(h.uv.y * 9)); H.uncap = Math.min(1, H.grid.size / 38); if (H.uncap >= 1) this.toSpin(); },
  toSpin() { const H = st.h; H.step = "spin"; world.board.userData.ov.visible = false; shot = { p: at("har", -12, 8, 14), at: at("har", -18, 3.5, 0) }; setTimeout(() => (world.board.visible = false), 600); setBar([{ id: "spin", label: `🌀 ${T("spinBtn")}`, hold: true }]); say(T("spin")); G.fact(["Spinning keeps the comb whole", "Girar conserva el panal entero"], "spin"); H.kgTotal = 0; },
  toJar() { const H = st.h; H.step = "jar"; setBar([]); const r = sim.harvest(L, st.sea ? st.sea.kg * 0.25 : L.kg, H.frames, { uncap: 1, spin: 1, filter: 1 }); H.res = r; shot = { p: at("har", 7, 7.5, 9), at: at("har", 11, 3.6, -7) }; say(T("jars")); H.jarT = 0; H.jars = Math.min(r.jars, 36); world.extr.userData.setHoney(0.8);
    if (r.starve) G.fact(["Leave honey for the bees", "Deja miel para las abejas"], "starve"); st.hres = r; },
  finish() { const r = st.hres; st.q = r.quality; st.health = r.starve ? Math.min(st.health, 0.6) : st.health; st.jars.push(...Array.from({ length: r.jars }, () => r.quality)); st.jarsMade += r.jars; st.kg = r.kg; panel.hidden = false; panel.innerHTML = `<h3>🍯 ${r.jars} ${T("jarsDone")}</h3><div class="row">${T("moist")} <b>${r.moisture}%</b> ${r.moisture > 19 ? `<span style="color:#b3261e">${T("capNote")}</span>` : ""}</div>${meter(r.quality, "g")}${r.starve ? `<div class="row" style="color:#b3261e">${T("starve")}</div>` : ""}<div class="row"><span class="sp"></span><button class="hit" data-a="n">${T("next")}</button></div>`; panel.querySelector("[data-a=n]").onclick = () => { panel.hidden = true; nextStage(); }; say(""); G.sfx.play("win"); }
};
function harvestTick(dt) {
  const H = st.h; if (!H) return; st.smoking = H.step === "smoke" && bars && bars.held.smoke;
  if (H.step === "smoke") { if (st.smoking) { H.calm = Math.min(1, H.calm + dt / 1.4); } else H.calm = Math.max(0, H.calm - dt * 0.15); world.smoker.rotation.z = st.smoking ? Math.sin(tm * 14) * 0.06 : 0; say(`${T("smoke")}<br>${meter(H.calm, "g")}`); if (H.calm >= 1) { H.step = "pick"; setBar([]); st.smoking = false; G.sfx.play("correct"); G.fact(["Smoke keeps bees calm", "El humo calma a las abejas"], "smoke"); STAGE.harvest.pickUI(); } }
  if (H.step === "spin") { const sp = bars && bars.held.spin; H.v = (H.v || 0) + ((sp ? 9 : 0) - (H.v || 0)) * Math.min(1, dt * 2); world.extr.userData.rot.rotation.y += dt * H.v; if (sp) H.spin = Math.min(1, H.spin + dt / 3); world.extr.userData.setHoney(H.spin * 0.8); say(`${T("spin")}<br>${meter(H.spin, "")}`); if (H.spin >= 1) STAGE.harvest.toJar(); }
  if (H.step === "jar") { H.jarT += dt; const n = Math.floor(H.jarT * 16); while (world.jarRow.length < Math.min(n, H.jars)) { const j = K.jar(1), i = world.jarRow.length; j.position.set(at("har", 0, 0, 0).x + 6 + (i % 12) * 1.15, 3.4 + Math.floor(i / 12) * 0, at("har", 0, 0, 0).z - 7 + Math.floor(i / 12) * 1.2); j.scale.setScalar(1); S3.scene.add(j); world.jarRow.push(j); G.sfx.play("tick"); } if (H.jarT > H.jars / 16 + 0.5) { H.step = "done"; STAGE.harvest.finish(); } }
}

/* 4. the stall */
STAGE.stall = {
  enter() {
    panel.hidden = false; shot = { p: at("stl", 0, 5.8, 15), at: at("stl", 0, 3.4, 0) }; const q = avg(st.jars, st.q), eco = L.eco ? st.bio : 0;
    st.s = { price: FAIR, n: 0, cur: null, tasted: false, timer: 0, wait: 0, list: Array.from({ length: L.customers }, () => rnd()), q, eco, rev: 0, sold: 0, queue: 0, bought: 0, done: false, gap: 1.2 };
    st.jars.length || (st.jars = [q]);
    world.customers.forEach((c) => S3.scene.remove(c)); world.customers = [];
    world.stall.userData.board.material.map.dispose && 0; this.ui(); this.bar(); say(L.hint === 1 ? `${T("fair")} ${money(FAIR)}` : "");
    if (eco >= 0.55) G.toast(`🌿 ${T("eco")}`, 1800);
  },
  ui() { const s = st.s; panel.innerHTML = `<div class="row">🍯 ${st.jars.length} · ${T("cust")} ${s.n}/${L.customers} · ${T("sales")} <b>${money(s.rev)}</b></div><div class="row">${T("price")} <b class="hk-big">${money(s.price)}</b> <span class="sp"></span>${s.cur ? `<span>${s.cur.tasted ? "😋" : ""}</span>` : ""}</div>`; },
  bar() { setBar([{ id: "m", label: "−$1", tap: () => { st.s.price = Math.max(1, st.s.price - 1); G.sfx.play("click"); this.ui(); } }, { id: "t", label: `🥄 ${T("taste")}`, tap: () => this.taste(), alt: true }, { id: "p", label: "+$1", tap: () => { st.s.price = Math.min(40, st.s.price + 1); G.sfx.play("click"); this.ui(); } }]); },
  taste() { const s = st.s, c = s.cur; if (!c || c.tasted || c.state !== "wait") return; c.tasted = true; c.timer = Math.min(c.timer, 1.2); const w = c.want * 1.12; c.want = w; bubble("😋", c.p.position.clone().add(new (V3())(0, 4.2, 0)), 1100, 0.8); G.sfx.play("pickup"); this.ui(); }
};
const avg = (a, d) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : d);
function mkCustomer() { const c = K.person(S3.THREE && K.pick([0xd8553a, 0x3a7ad8, 0x5aa04a, 0xb04aa0, 0xe8b02a]), rnd() < 0.3 ? 0x8a5a2a : null); c.position.copy(at("stl", 22, 0, 5.2)); c.rotation.y = -Math.PI / 2; S3.scene.add(c); return c; }
function stallTick(dt) {
  const s = st.s; if (!s || s.done) return; world.customers.forEach((c) => { const m = c.state === "in" || c.state === "out"; if (m) c.p.userData.legs.forEach((l, i) => (l.rotation.x = Math.sin(tm * 9 + i * 3) * 0.6)); });
  if (!s.cur) { s.gap -= dt; if (s.gap <= 0 && s.n < L.customers && st.jars.length) { const p = mkCustomer(), c = { p, state: "in", want: sim.customer(s.list[s.n], s.q, s.eco, false), tasted: false, timer: 1.3 + (L.hint === 1 ? 0.7 : 0), tx: at("stl", -3 + (s.n % 3) * 3, 0, 5.2).x }; s.n++; s.cur = c; world.customers.push(p); c.p.userData.legs && 0; c.p = p; p.userData.c = c; Object.assign(p, { }); s.cur.p = p; s.cur.ref = c; STAGE.stall.ui(); } else if (s.n >= L.customers && !s.cur || !st.jars.length && !s.cur) { s.done = true; endStall(); } return; }
  const c = s.cur; if (c.state === "in") { const dx = c.tx - c.p.position.x; c.p.position.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 26); if (Math.abs(dx) < 0.1) { c.state = "wait"; c.p.rotation.y = 0; c.p.userData.legs.forEach((l) => (l.rotation.x = 0)); } }
  else if (c.state === "wait") { c.timer -= dt; if (c.timer <= 0) { c.state = "decide"; const m = sim.mood(c.want, s.price), buy = c.want >= s.price; bubble(buy ? (m === "deal" ? T("deal") : T("ok")) : m === "dear" ? T("dear") : T("hmm"), c.p.position.clone().add(new (V3())(0, 4.4, 0)), 1500); if (buy) { st.jars.shift(); s.rev += s.price; s.sold++; st.cash += s.price; G.sfx.play("correct"); if (m === "deal") G.fact(["Too cheap loses money", "Muy barato pierde dinero"], "cheap"); } else { G.sfx.play("thud"); if (m === "dear") G.fact(["Fair prices keep customers", "Un precio justo conserva clientes"], "dear"); } STAGE.stall.ui(); c.timer = 0.6; } }
  else if (c.state === "decide") { c.timer -= dt; if (c.timer <= 0) { c.state = "out"; c.p.rotation.y = Math.PI / 2; } }
  else if (c.state === "out") { c.p.position.x += dt * 26; if (c.p.position.x > at("stl", 22, 0, 0).x) { S3.scene.remove(c.p); s.cur = null; s.gap = 0.3; } }
}
function endStall() { st.rev += st.s.rev; setBar([]); const s = st.s; panel.innerHTML = `<h3>${st.jars.length ? "" : T("soldOut")}</h3><div class="row">${T("sales")} <span class="sp"></span><b>${money(s.rev)}</b></div><div class="row"><span class="sp"></span><button class="hit" data-a="n">${T("close")}</button></div>`; panel.querySelector("[data-a=n]").onclick = () => { panel.hidden = true; nextStage(); }; G.sfx.play("win"); say(""); }

/* 5. the books */
function books() {
  phase = "books"; setArea("stl"); setBar([]); shot = { p: at("stl", 0, 8, 22), at: at("stl", 0, 4, 0) }; say(""); const stalled = L.stages.includes("stall"), hv = st.hives.length || L.hives;
  const fee = st.sea ? st.sea.fee : 0, kgW = st.sea && !L.stages.includes("harvest") ? st.sea.kg * 0.25 : stalled ? st.jars.length * 0.5 : st.kg, whole = Math.round((kgW || 0) * WHOLESALE), sales = st.rev || 0;
  const rows = [[T("fee"), fee], [T("sales"), sales], [T("whole"), whole], [T("upkeep"), -hv * UPKEEP], [T("treat"), st.treated ? -hv * TREAT : 0], [T("jarsC"), -st.jarsMade * JAR_COST], [T("wage"), st.helper ? -WAGE : 0], [T("stripC"), st.strips ? -STRIP : 0]].filter((r) => r[1]);
  const gross = rows.reduce((a, r) => a + r[1], 0); st.gross = gross; st.donate = st.donate || 0; paintBooks(rows, gross);
}
function paintBooks(rows, gross) {
  const don = Math.round(Math.max(0, gross) * st.donate / 100), profit = gross - don, bio = Math.min(1, st.bio + st.donate / 100), famOk = !L.family || profit >= L.family, jobs = 1 + (st.helper ? 1 : 0);
  const line = (k, v) => `<div class="sum"><span>${k}</span><span style="color:${v < 0 ? "#b3261e" : "#2a7a2e"}">${v < 0 ? "-" : "+"}${money(Math.abs(v)).replace("-", "")}</span></div>`;
  panel.hidden = false; panel.innerHTML = `<h3>${T("books")}</h3>${rows.map((r) => line(r[0], r[1])).join("")}${don ? line(T("donate"), -don) : ""}<div class="sum t"><span>${T("profit")}</span><span>${money(profit)} / ${T("target")} ${money(L.target)}</span></div>${meter(profit / L.target, profit >= L.target ? "g" : "")}
  ${L.eco ? `<div class="row">${T("donLine")}: ${[0, 10, 20].map((d) => `<button class="hit ${st.donate === d ? "on" : "alt"}" data-d="${d}">${d ? d + "%" : T("nothing")}</button>`).join("")}</div><div class="row">🌼 ${T("bio")} ${meter(bio, "g")}</div>` : ""}
  ${L.family ? `<div class="row">👪 ${T("family")} ${money(L.family)}: <b style="color:${famOk ? "#2a7a2e" : "#b3261e"}">${famOk ? T("met") : T("short")}</b></div>` : ""}<div class="row">👷 ${T("jobs")}: ${jobs} · 🐝 ${T("health")} ${meter(st.health, st.health >= 0.7 ? "g" : "r")}</div><div class="row"><span class="sp"></span><button class="hit" data-a="f">${T("finish")}</button></div>`;
  panel.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { st.donate = +b.dataset.d; G.sfx.play("click"); paintBooks(rows, gross); }));
  panel.querySelector("[data-a=f]").onclick = () => finish({ profit, bio, famOk, jobs, rows, don });
}
function finish(r) {
  panel.hidden = true; dash.hidden = true; const n = sim.stars(L, { profit: r.profit, bio: r.bio, health: st.health, family: r.famOk }); G.sfx.play("win");
  const msg = `<div style="text-align:left;background:#fff6d8;color:#4a2c08;border-radius:10px;padding:8px 10px;margin:6px 0">${r.rows.map((x) => `<div class="sum"><span>${x[0]}</span><span>${x[1] < 0 ? "-" : "+"}${money(Math.abs(x[1])).replace("-", "")}</span></div>`).join("")}<div class="sum t"><span>${T("profit")}</span><span>${money(r.profit)} / ${money(L.target)}</span></div></div>`;
  setTimeout(() => unbox(G, S3.THREE, () => G.win(lvl, n, msg, start)), 500);
}

/* ---------- input and boot ---------- */
const ptr = { x: 0, y: 0 };
const menu = () => { phase = "menu"; if (flight) { flight.stop(); ctl.setSteer(false); } sunbar.hidden = true; dash.hidden = coach.hidden = panel.hidden = true; G.bar.innerHTML = ""; G.menu(start, { en: TX.en.intro, es: TX.es.intro }); shot = { p: at("stl", 12, 8, 22), at: at("stl", -2, 3, 0) }; if (world.pads) setArea("stl"); };
(async () => {
  S3 = await stage3d(G, { sky: 0x9fd8ff, fov: 56, sun: 1.1, amb: 0.85, shadow: 60 }); if (!S3) return; S3.camera.far = 900; S3.camera.updateProjectionMatrix(); K = kit(S3);
  view = lookAround(G, S3.renderer, {});
  G.pointer(S3.el, { down: (x, y) => { ptr.x = x; ptr.y = y; down = true; drag = { x, y }; }, move: (x, y) => { if (down && phase === "harvest" && !ctl.pinch) STAGE.harvest.drag(x, y); }, up: (x, y) => { down = false; if (!ctl.pinch && Math.hypot(x - ptr.x, y - ptr.y) < 14 && STAGE[phase] && STAGE[phase].tap) STAGE[phase].tap(x, y); } });
  build(); st = null; scenery = dress(S3, K); ctl = controls(S3, UI); flight = createFlight(S3, K, G, ctl);
  world.beams = {}; for (const p of PADS) { const b = new (S3.THREE.Mesh)(new (S3.THREE.CylinderGeometry)(3.4, 3.4, 9, 24, 1, true), new (S3.THREE.MeshBasicMaterial)({ color: p.spray ? 0xff5a4a : 0xffe04a, transparent: true, opacity: 0.22, side: S3.THREE.DoubleSide, depthWrite: false })); b.position.set(p.x, 4.5, p.z); b.visible = false; S3.scene.add(b); world.beams[p.id] = b; }
  science(G, (u) => { if (!st || !L) return null; if (phase === "inspect") return [{ k: { en: "Brood nest", es: "Nido de cría" }, v: u.temp(35), f: { en: "bees shiver to heat it", es: "las abejas tiemblan para calentarlo" }, why: { en: "The brood stays near 35 degrees all year. Bees shiver their flight muscles to make heat.", es: "La cría se mantiene cerca de 35 grados todo el año. Las abejas hacen temblar sus músculos de vuelo para dar calor." } }, { k: { en: "Wings", es: "Alas" }, v: "12 000/min", f: { en: "four wings hook together", es: "cuatro alas enganchadas" }, why: { en: "Wings beat about 12 000 times a minute.", es: "Las alas baten unas 12 000 veces por minuto." } }]; if (phase === "fly" && flight.state) { const f = flight.state; return [{ k: { en: "Flight speed", es: "Velocidad" }, v: "25 km/h", f: { en: "a real forager", es: "una recolectora real" }, why: { en: "A honey bee flies at about 25 km an hour.", es: "Una abeja vuela a unos 25 km por hora." } }, { k: { en: "Pollen", es: "Polen" }, v: `${f.load}/${flight.CAP}`, f: { en: "on its back legs", es: "en las patas traseras" } }]; } if (phase === "place" || phase === "season") return [{ k: { en: "Forage reach", es: "Alcance de vuelo" }, v: u.dist(6000), f: { en: "from the hive", es: "desde la colmena" }, why: { en: "A forager can fly at least 6 km to rich flowers.", es: "Una recolectora vuela al menos 6 km hasta flores ricas." } }, { k: { en: "Hives", es: "Colmenas" }, v: String(L.hives - (st.left || 0)), f: { en: `of ${L.hives}`, es: `de ${L.hives}` } }]; if (phase === "harvest") return [{ k: { en: "Honey", es: "Miel" }, v: `${Math.round(st.kg || L.kg || 0)} kg`, f: { en: "one jar = 0.5 kg", es: "un frasco = 0,5 kg" } }, { k: { en: "Water", es: "Agua" }, v: "17 %", f: { en: "in sealed honey", es: "en miel sellada" } }]; if (phase === "stall" && st.s) return [{ k: { en: "Price per kg", es: "Precio por kg" }, v: `$${st.s.price * 2}`, f: { en: "$ per jar × 2", es: "$ por frasco × 2" } }, { k: { en: "Sold", es: "Vendido" }, v: `${st.s.sold}`, f: { en: "jars", es: "frascos" } }]; return null; });
  S3.run((dt) => { frame(dt); const o = world.open; if (o) o.userData.frames.forEach((f) => { const t = f.userData.to; if (t) { f.position.x += (t.x - f.position.x) * Math.min(1, dt * 7); f.position.y += (t.y - f.position.y) * Math.min(1, dt * 7); f.scale.setScalar(f.scale.x + (t.s - f.scale.x) * Math.min(1, dt * 7)); } }); });
  G.onLang = () => { dressPanels(); if (phase === "menu") menu(); else if (phase === "place") STAGE.place.ui(); };
  menu(); window.__hk = { frame, get st() { return st; }, start, S3, sim, STAGE, go, nextStage, get phase() { return phase; }, books, get world() { return world; }, get flight() { return flight; }, get ctl() { return ctl; }, season };
})();
