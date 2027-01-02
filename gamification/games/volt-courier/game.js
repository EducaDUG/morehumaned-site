/* Volt Courier: ride an e-bike through a hilly night city, seen from behind. Choose each turn; every street costs real energy. */
import { createGame } from "../../engine/pl-kit.js?v=8";
import { science } from "../../engine/pl-science.js?v=1";
import { createMusic } from "../../engine/pl-music.js?v=2";
import { createVoice } from "../../engine/pl-voice.js?v=5";
import { stage3d, hud, buttons, keys } from "../../engine/pl-3d.js?v=1";
import { LEVELS, N, MODES, city, adjacent, leg, stars } from "./sim.js?v=1";
import { buildCity } from "./city3d.js?v=2";
import { unbox } from "../../engine/pl-mystery.js?v=1";
const G = createGame({ id: "volt-courier", name: { en: "Volt Courier", es: "Repartidor eléctrico" }, levels: LEVELS.length, theme: { bg: "#10122b", sig: "#34d399" } });
const music = createMusic(G, { root: 48, bpm: 90, scale: [0, 3, 5, 7, 10], prog: [[0, [0, 3, 7, 10]], [-4, [0, 4, 7, 11]], [3, [0, 4, 7]], [-2, [0, 4, 7]]], pad: 0.035, bass: 0.09, bassType: "sine", arp: { p: 0.55, every: 2, pattern: [0, 2, 1, 3], type: "triangle", vol: 0.035 }, hat: 0.014, reverb: 0.45, vol: 0.5 });
const voice = createVoice(G, music);
const TX = {
  en: { intro: "Deliver every parcel before the battery runs out. Ride the night city and choose your way at every corner.", ride: "RIDE", undo: "Undo", clear: "Clear", mode: { eco: "Eco", normal: "Normal", boost: "Boost" }, hint: "Choose a turn. Green costs little, red costs a lot. Follow the 📦 beacons.", pick: "Which way?", next: "Nearest parcel", charged: "Charged!", need: "Parcels on route", dead: "The battery would run out there.", flat: "Battery flat. Change your route or your mode.", miss: "Some homes are not on your route.", used: "Energy used on", roll: "rolling", air: "air", climb: "climbing", back: "won back downhill", time: "Time", done: "All delivered.",
    l: ["First round", "Pick your pace", "Over the hill", "Which order?", "Heavy load", "Charge point", "Steep city", "The big shift"],
    b: ["Every metre costs energy: tyres roll and air pushes back.", "Faster riding meets much more air. Air drag grows with speed squared.", "Climbing stores energy as height. Going round a hill can beat going over it.", "Plan the order. Ride downhill with a heavy load and climb when it is light.", "More mass means more energy to roll and to climb.", "A charger refills the battery but takes time.", "Downhill, the motor works as a generator and returns some energy.", "Mass, hills, speed and chargers. You know them all."] },
  es: { intro: "Entrega todos los paquetes antes de quedarte sin batería. Recorre la ciudad de noche y elige el camino en cada esquina.", ride: "¡EN MARCHA!", undo: "Deshacer", clear: "Borrar", mode: { eco: "Eco", normal: "Normal", boost: "Turbo" }, hint: "Elige un giro. Verde gasta poco, rojo gasta mucho. Sigue las luces 📦.", pick: "¿Por dónde?", next: "Paquete más cercano", charged: "¡Cargado!", need: "Paquetes en ruta", dead: "La batería se agotaría ahí.", flat: "Batería vacía. Cambia la ruta o el modo.", miss: "Faltan casas en tu ruta.", used: "Energía gastada en", roll: "rodar", air: "aire", climb: "subir", back: "recuperada bajando", time: "Tiempo", done: "Todo entregado.",
    l: ["Primera ronda", "Elige tu ritmo", "Por la colina", "¿En qué orden?", "Carga pesada", "Punto de carga", "Ciudad empinada", "El gran turno"],
    b: ["Cada metro cuesta energía: las ruedas ruedan y el aire empuja.", "Ir rápido choca con mucho más aire. La resistencia crece con la velocidad al cuadrado.", "Subir guarda energía en forma de altura. Rodear puede ganar a pasar por encima.", "Planifica el orden. Baja con carga y sube ligero.", "Más masa exige más energía para rodar y subir.", "Un cargador llena la batería pero lleva tiempo.", "Cuesta abajo el motor hace de generador y devuelve algo de energía.", "Masa, cuestas, velocidad y cargadores. Ya lo sabes todo."] },
};
const T = (k) => TX[G.lang][k];
const h = hud(G); let S3, L, C, lvl = 0, world, bike, wheels = [], town, mode = 1, scarf = [], beacons = [], live = false, st = null, tm = 0, B, map, camPos = null;
const STEP = 16, HS = 0.14, pos = (i) => [((i % N) - (N - 1) / 2) * STEP, C.h[i] * HS, (Math.floor(i / N) - (N - 1) / 2) * STEP];
/* headings: 0 north, 1 east, 2 south, 3 west */
const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const nextNode = (a, d) => { const x = (a % N) + DIR[d][0], y = Math.floor(a / N) + DIR[d][1]; return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x; };
const mass = () => L.mass * ((C.stops.length - st.done.length) / C.stops.length);
const cost = (a, b) => leg(C, a, b, mass(), mode).wh;
const tint = (wh) => { const flat = leg({ h: new Array(N * N).fill(0) }, 0, 1, L.mass, 1).wh; return wh < 0 ? "#5ef2ff" : wh < flat * 1.25 ? "#34d399" : wh < flat * 2.2 ? "#ffd54a" : "#ff7a3d"; };
function makeBike() {
  const g = S3.group(0, 0, 0, world);
  wheels = [-0.85, 0.85].map((z) => { const w = S3.group(0, 0.55, z, g); const { THREE } = S3; const t = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.11, 8, 24), S3.mat(0x111118)); t.rotation.y = Math.PI / 2; w.add(t); for (let k = 0; k < 3; k++) S3.box(0.04, 0.95, 0.05, 0xc8ced8, 0, 0, 0, w).rotation.x = (k * Math.PI) / 3; return w; });
  S3.box(0.18, 0.18, 1.6, 0x34d399, 0, 0.82, 0, g, { emissive: 0x11664a }); S3.box(0.3, 0.3, 0.6, 0x222840, 0, 0.65, -0.1, g); S3.box(1.05, 0.08, 0.1, 0x222840, 0, 1.45, 0.75, g); S3.box(0.1, 0.9, 0.1, 0x34d399, 0, 1.0, 0.75, g, { emissive: 0x11664a });
  S3.box(0.95, 0.75, 0.7, 0xffb84d, 0, 1.3, -1.0, g); S3.box(0.97, 0.12, 0.72, 0xffffff, 0, 1.45, -1.0, g); S3.box(0.3, 0.14, 0.08, 0xff2a2a, 0, 1.0, -1.38, g, { emissive: 0xff2020 });
  for (const x of [-0.18, 0.18]) S3.box(0.2, 0.75, 0.24, 0x24314f, x, 1.1, -0.05, g).rotation.x = -0.5;
  S3.box(0.6, 0.85, 0.4, 0x3a7ae8, 0, 1.75, 0.0, g).rotation.x = 0.35; S3.ball(0.31, 0xffd9a8, 0, 2.38, 0.22, g); S3.ball(0.34, 0xff5a6a, 0, 2.46, 0.2, g).scale.y = 0.75;
  for (const x of [-0.38, 0.38]) S3.box(0.13, 0.13, 0.75, 0x3a7ae8, x, 1.75, 0.42, g).rotation.x = 0.35;
  scarf = []; let joint = S3.group(0, 2.12, -0.02, g);
  for (let k = 0; k < 4; k++) { S3.box(0.24 - k * 0.03, 0.05, 0.3, 0xffd54a, 0, 0, -0.15, joint); scarf.push(joint); joint = S3.group(0, 0, -0.3, joint); }
  return g;
}
function beacon(node, color, icon) {
  const { THREE } = S3, [x, y, z] = pos(node), g = S3.group(x, y, z, world);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 34, 14, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); beam.position.y = 17; g.add(beam);
  const l = S3.label(icon, { h: 2.2 }); l.position.y = 4.6; g.add(l); return { g, l, node };
}
function build(i) {
  if (world) S3.scene.remove(world); world = S3.group(); L = LEVELS[i]; C = city(L);
  town = buildCity(S3, C, L, world, pos, STEP);
  beacons = C.stops.map((n) => beacon(n, 0xffb84d, "📦")); C.chargers.forEach((n) => beacon(n, 0x34d399, "⚡")); { const [x, y, z] = pos(0), l = S3.label("🏠", { h: 2 }); l.position.set(x, y + 9, z); world.add(l); }
  bike = makeBike(); st = { at: 0, to: -1, u: 0, head: C.h[1] <= C.h[N] ? 1 : 2, wh: L.wh, t: 0, done: [] }; camPos = null;
}
const headTo = (d) => ((d - st.head + 4) % 4);
/* the four choices at a corner, relative to the way you face */
function options() { return [3, 0, 1, 2].map((rel) => { const d = (st.head + rel) % 4, b = nextNode(st.at, d); return { rel, d, b }; }); }
function paintButtons() {
  const arrows = { 3: "⬅", 0: "⬆", 1: "➡", 2: "⤵" }, ids = { 3: "l", 0: "f", 1: "r", 2: "u" };
  for (const o of options()) { const el = B.els[ids[o.rel]], ok = live && st.to < 0 && o.b >= 0; el.disabled = !ok; el.style.opacity = ok ? 1 : 0.3; const wh = o.b >= 0 ? cost(st.at, o.b) : 0, rise = o.b >= 0 ? Math.round(C.h[o.b] - C.h[st.at]) : 0;
    el.innerHTML = `<span style="font-size:20px">${arrows[o.rel]}</span><br><span style="font-size:11px">${o.b < 0 ? "" : `${wh.toFixed(1)} Wh${L.hills && rise ? ` ${rise > 0 ? "▲" : "▼"}${Math.abs(rise)}m` : ""}`}</span>`; el.style.borderBottom = o.b < 0 ? "" : `6px solid ${tint(wh)}`; }
  B.els.mode.textContent = "⚙ " + T("mode")[MODES[mode].id]; B.els.mode.hidden = L.modes < 2;
}
function go(rel) {
  if (!live || st.to >= 0) return; const d = (st.head + rel) % 4, b = nextNode(st.at, d); if (b < 0) return;
  st.head = d; st.to = b; st.u = 0; st.spent = cost(st.at, b); st.wh0 = st.wh; G.sfx.play("jump"); h.tip(""); paintButtons();
}
function arrive() {
  st.at = st.to; st.to = -1; st.wh = Math.min(L.wh, st.wh0 - st.spent); st.t += 200 / MODES[mode].v;
  if (C.stops.includes(st.at) && !st.done.includes(st.at)) { st.done.push(st.at); st.t += 8; G.sfx.play("coin"); G.toast("📦 ✔", 1100); }
  if (C.chargers.includes(st.at) && st.wh < L.wh - 0.5) { st.wh = L.wh; st.t += 45; G.sfx.play("pickup"); G.toast("⚡ " + T("charged"), 1400); }
  if (st.done.length === C.stops.length) return finish();
  if (st.wh <= 0) { G.sfx.play("wrong"); G.toast(T("flat"), 3000); live = false; setTimeout(() => start(lvl), 2600); }
  paintButtons();
}
function finish() {
  live = false; G.sfx.play("win"); const r = { t: st.t, wh: st.wh }, s = stars(L, r); paintButtons();
  setTimeout(() => { h.show(false); B.show(false); map.style.display = "none"; unbox(G, S3.THREE, () => G.win(lvl, s, `${T("done")} 🔋 ${Math.max(0, st.wh).toFixed(1)}/${L.wh} Wh. ${T("time")} ${Math.round(st.t)}/${L.time}s. ★★★: 🔋 20%`, start)); }, 900);
}
function drawMap() {
  const x = map.getContext("2d"), S = 116, c = (i) => [10 + (i % N) * ((S - 20) / (N - 1)), 10 + Math.floor(i / N) * ((S - 20) / (N - 1))]; x.clearRect(0, 0, S, S);
  x.fillStyle = "rgba(8,10,28,.86)"; x.fillRect(0, 0, S, S); x.strokeStyle = "#5a66a8"; x.lineWidth = 2; for (let k = 0; k < N; k++) { x.beginPath(); x.moveTo(...c(k)); x.lineTo(...c((N - 1) * N + k)); x.moveTo(...c(k * N)); x.lineTo(...c(k * N + N - 1)); x.stroke(); }
  if (L.hills) for (let i = 0; i < N * N; i++) { const [px, py] = c(i); x.fillStyle = `rgba(255,160,80,${Math.min(0.75, C.h[i] / 50)})`; x.beginPath(); x.arc(px, py, 7, 0, 7); x.fill(); }
  x.font = "13px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; C.stops.forEach((n) => !st.done.includes(n) && x.fillText("📦", ...c(n))); C.chargers.forEach((n) => x.fillText("⚡", ...c(n)));
  const a = c(st.at), b = st.to >= 0 ? c(st.to) : a, px = a[0] + (b[0] - a[0]) * Math.min(1, st.u), py = a[1] + (b[1] - a[1]) * Math.min(1, st.u);
  x.save(); x.translate(px, py); x.rotate((st.head * Math.PI) / 2); x.fillStyle = "#fff"; x.beginPath(); x.moveTo(0, -7); x.lineTo(5, 6); x.lineTo(-5, 6); x.fill(); x.restore();
}
function start(i) { lvl = i; G.closeScreen(); build(i); mode = 1; live = true; h.show(true); B.show(true); map.style.display = ""; paintButtons(); h.tip(i === 0 ? T("hint") : T("pick")); music.start(); voice.speak("l" + i, true); G.toast(`<b>${T("l")[i]}</b><br>${T("b")[i]}`, 4600); }
function update(dt) {
  if (!C || !bike) return; tm += dt; town && town(dt, tm);
  const a = pos(st.at); let x = a[0], y = a[1], z = a[2], pitch = 0, wh = st.wh;
  if (st.to >= 0) { const b = pos(st.to); st.u += (dt * MODES[mode].v * 1.5) / STEP; const u = Math.min(1, st.u); x += (b[0] - a[0]) * u; y += (b[1] - a[1]) * u; z += (b[2] - a[2]) * u; pitch = -Math.atan2(b[1] - a[1], STEP); wh = st.wh0 - st.spent * u; wheels.forEach((w) => (w.rotation.x += dt * MODES[mode].v * 2.4)); }
  { const air = st.to >= 0 ? 1 : 0.25; scarf.forEach((j, k) => { j.rotation.x = Math.sin(tm * 9 - k * 1.2) * 0.22 * air - (k ? 0 : 0.15) + (1 - air) * (k ? 0.1 : -0.5); j.rotation.y = Math.sin(tm * 6 - k) * 0.16 * air; }); }
  const yaw = Math.atan2(DIR[st.head][0], DIR[st.head][1]); bike.position.set(x, y, z); let dy = yaw - bike.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); bike.rotation.order = "YXZ"; bike.rotation.y += dy * Math.min(1, dt * 6); bike.rotation.x = pitch; bike.rotation.z = -dy * 0.35;
  /* chase camera */
  const tall = S3.aspect < 1, back = tall ? 8.5 : 9, hy = bike.rotation.y, want = new S3.THREE.Vector3(x - Math.sin(hy) * back, y + (tall ? 5.6 : 4.6), z - Math.cos(hy) * back);
  if (!camPos) camPos = want.clone(); else camPos.lerp(want, Math.min(1, dt * 5)); S3.camera.position.copy(camPos); S3.camera.lookAt(x + Math.sin(hy) * 9, y + 1.6, z + Math.cos(hy) * 9);
  S3.sun.position.set(x + 8, y + 24, z + 6); S3.sun.target.position.set(x, y, z);
  beacons.forEach((q) => { q.g.visible = !st.done.includes(q.node); q.l.position.y = 4.6 + Math.sin(tm * 3 + q.node) * 0.3; });
  if (live) { const pct = Math.max(0, wh / L.wh); h.set(`🔋 ${Math.max(0, wh).toFixed(1)} Wh <i style="display:inline-block;width:56px;height:9px;border-radius:5px;background:linear-gradient(90deg,${pct < 0.2 ? "#ff5a3d" : "#34d399"} ${pct * 100}%,#0008 0)"></i>`, `📦 ${st.done.length}/${C.stops.length}`, `⏱ ${Math.round(st.t)}/${L.time}s`); }
  drawMap(); if (live && st.to >= 0 && st.u >= 1) arrive();
}
(async () => {
  S3 = await stage3d(G, { sky: 0x131640, fog: [50, 190], fov: 55, sun: 0.55, amb: 0.8, shadow: 18 }); if (!S3) return;
  S3.hemi.color.set(0x9aa8ff); S3.hemi.groundColor.set(0x40305a);
  B = buttons(G, [{ id: "l", label: "⬅", tap: () => go(3) }, { id: "f", label: "⬆", tap: () => go(0) }, { id: "r", label: "➡", tap: () => go(1) }, { id: "u", label: "⤵", tap: () => go(2), alt: true }, { id: "mode", label: "⚙", alt: true, tap: () => { if (!live || st.to >= 0) return; mode = (mode + 1) % 3; paintButtons(); G.sfx.play("click"); } }]);
  G.bar.style.cssText += ";gap:6px;flex-wrap:nowrap"; Object.values(B.els).forEach((e) => (e.style.cssText += ";flex:1;min-width:0;padding:6px 2px;line-height:1.1"));
  map = document.createElement("canvas"); map.width = map.height = 116; map.style.cssText = "position:absolute;right:8px;top:56px;width:116px;height:116px;border-radius:14px;border:2px solid #5ef2ff88;z-index:6;pointer-events:none;display:none"; G.stage.append(map);
  B.show(false); h.show(false);
  keys({ ArrowLeft: () => go(3), ArrowUp: () => go(0), ArrowRight: () => go(1), ArrowDown: () => go(2) });
  /* a finger swipe on the street steers too (standards 3mm) */
  let from = null; S3.el.style.touchAction = "none";
  S3.el.addEventListener("pointerdown", (e) => (from = [e.clientX, e.clientY, e.pointerId]));
  addEventListener("pointerup", (e) => { if (!from || e.pointerId !== from[2]) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null; if (Math.max(Math.abs(dx), Math.abs(dy)) > 30) go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy < 0 ? 0 : 2); });
  addEventListener("pointercancel", () => (from = null));
  const menu = () => G.menu(start, { en: TX.en.intro, es: TX.es.intro });
  G.onLang = () => { if (live) paintButtons(); else menu(); };
  build(0); S3.run(update); menu();
  science(G, (u) => { if (!live || !st) return null; const v = MODES[mode].v, moving = st.to >= 0;
  return [
    { k: { en: "Speed", es: "Velocidad" }, v: u.speed(moving ? v : 0), f: { en: `mode ${u.speed(v)}`, es: `modo ${u.speed(v)}` }, u: 1, why: { en: "Speed is distance divided by time", es: "La velocidad es distancia dividida entre tiempo" } },
    { k: { en: "Air pushes back", es: "El aire frena" }, v: `${u.n(0.5 * 1.2 * 0.6 * v * v)} N`, f: { en: "grows with speed²", es: "crece con velocidad²" }, why: { en: "Twice the speed means four times the air drag", es: "Doble velocidad: cuatro veces más resistencia del aire" } },
    { k: { en: "Height", es: "Altura" }, v: u.dist(C.h[st.at]), f: { en: "climbing costs Wh", es: "subir gasta Wh" }, why: { en: "Climbing stores energy as height. Going down gives some back", es: "Subir guarda energía como altura. Bajar devuelve parte" } },
  ]; });
  window.__g = { get s() { return st; }, start, update, go, options, LEVELS };
})();
