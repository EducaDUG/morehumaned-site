/* Volt Courier: an isometric night city with real hills. Trace a route with your finger, pick a ride mode, and send the e-bike. */
import { createGame } from "../../engine/pl-kit.js?v=5";
import { createMusic } from "../../engine/pl-music.js?v=2";
import { createVoice } from "../../engine/pl-voice.js?v=3";
import { stage3d, hud, buttons, keys } from "../../engine/pl-3d.js?v=1";
import { LEVELS, N, MODES, city, adjacent, leg, plan, stars } from "./sim.js?v=1";
const G = createGame({ id: "volt-courier", name: { en: "Volt Courier", es: "Repartidor eléctrico" }, levels: LEVELS.length, theme: { bg: "#10122b", sig: "#34d399" } });
const music = createMusic(G, { root: 48, bpm: 90, scale: [0, 3, 5, 7, 10], prog: [[0, [0, 3, 7, 10]], [-4, [0, 4, 7, 11]], [3, [0, 4, 7]], [-2, [0, 4, 7]]], pad: 0.035, bass: 0.09, bassType: "sine", arp: { p: 0.55, every: 2, pattern: [0, 2, 1, 3], type: "triangle", vol: 0.035 }, hat: 0.014, reverb: 0.45, vol: 0.5 });
const voice = createVoice(G, music);
const TX = {
  en: { intro: "Deliver every parcel before the battery runs out. Draw your route through the city, then ride it.", ride: "RIDE", undo: "Undo", clear: "Clear", mode: { eco: "Eco", normal: "Normal", boost: "Boost" }, hint: "Tap the next corner, or drag along the streets. Green costs little, red costs a lot.", need: "Parcels on route", dead: "The battery would run out there.", flat: "Battery flat. Change your route or your mode.", miss: "Some homes are not on your route.", used: "Energy used on", roll: "rolling", air: "air", climb: "climbing", back: "won back downhill", time: "Time", done: "All delivered.",
    l: ["First round", "Pick your pace", "Over the hill", "Which order?", "Heavy load", "Charge point", "Steep city", "The big shift"],
    b: ["Every metre costs energy: tyres roll and air pushes back.", "Faster riding meets much more air. Air drag grows with speed squared.", "Climbing stores energy as height. Going round a hill can beat going over it.", "Plan the order. Ride downhill with a heavy load and climb when it is light.", "More mass means more energy to roll and to climb.", "A charger refills the battery but takes time.", "Downhill, the motor works as a generator and returns some energy.", "Mass, hills, speed and chargers. You know them all."] },
  es: { intro: "Entrega todos los paquetes antes de quedarte sin batería. Dibuja tu ruta por la ciudad y recórrela.", ride: "¡EN MARCHA!", undo: "Deshacer", clear: "Borrar", mode: { eco: "Eco", normal: "Normal", boost: "Turbo" }, hint: "Toca la siguiente esquina o arrastra por las calles. Verde gasta poco, rojo gasta mucho.", need: "Paquetes en ruta", dead: "La batería se agotaría ahí.", flat: "Batería vacía. Cambia la ruta o el modo.", miss: "Faltan casas en tu ruta.", used: "Energía gastada en", roll: "rodar", air: "aire", climb: "subir", back: "recuperada bajando", time: "Tiempo", done: "Todo entregado.",
    l: ["Primera ronda", "Elige tu ritmo", "Por la colina", "¿En qué orden?", "Carga pesada", "Punto de carga", "Ciudad empinada", "El gran turno"],
    b: ["Cada metro cuesta energía: las ruedas ruedan y el aire empuja.", "Ir rápido choca con mucho más aire. La resistencia crece con la velocidad al cuadrado.", "Subir guarda energía en forma de altura. Rodear puede ganar a pasar por encima.", "Planifica el orden. Baja con carga y sube ligero.", "Más masa exige más energía para rodar y subir.", "Un cargador llena la batería pero lleva tiempo.", "Cuesta abajo el motor hace de generador y devuelve algo de energía.", "Masa, cuestas, velocidad y cargadores. Ya lo sabes todo."] },
};
const T = (k) => TX[G.lang][k];
const h = hud(G); let S3, L, C, lvl = 0, world, bike, route = [0], mode = 1, pads = [], segs = [], stopM = [], live = false, riding = null, tm = 0, B, est;
const STEP = 4, HS = 0.085, pos = (i) => [((i % N) - (N - 1) / 2) * STEP, C.h[i] * HS, (Math.floor(i / N) - (N - 1) / 2) * STEP];
function bar(a, b, w, t, color, lift, o) { const A = new S3.THREE.Vector3(...pos(a)), Bv = new S3.THREE.Vector3(...pos(b)), len = A.distanceTo(Bv), m = S3.box(1, 1, 1, color, 0, 0, 0, world, o); m.scale.set(w, t, len); m.position.copy(A).add(Bv).multiplyScalar(0.5); m.position.y += lift; m.lookAt(Bv.x, Bv.y + lift, Bv.z); return m; }
function build(i) {
  if (world) S3.scene.remove(world); world = S3.group(); L = LEVELS[i]; C = city(L); pads = []; segs = []; stopM = [];
  S3.box(STEP * N + 6, 1, STEP * N + 6, 0x1b2046, 0, -0.9, 0, world);
  for (let a = 0; a < N * N; a++) for (const b of [a + 1, a + N]) if (b < N * N && adjacent(a, b)) bar(a, b, 0.9, 0.18, 0x3a4270, 0);
  let r = L.seed * 7 + 1; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let a = 0; a < N * N; a++) { const [x, y, z] = pos(a); S3.cyl(0.7, 0.7, y + 0.5, 0x262c58, x, (y - 0.5) / 2, z, world); pads.push(S3.cyl(0.62, 0.62, 0.22, 0x59649c, x, y + 0.05, z, world));
    if (a % N < N - 1 && a < N * (N - 1)) { const q = [a, a + 1, a + N, a + N + 1], by = q.reduce((s, k) => s + C.h[k], 0) * HS / 4, bx = x + STEP / 2, bz = z + STEP / 2, th = 0.6 + rnd() * 2.2, col = [0x3b4a8c, 0x5b3f8c, 0x2f6f7f, 0x8c3f62][Math.floor(rnd() * 4)];
      S3.box(2.1, by + th + 0.5, 2.1, col, bx, (by + th - 0.5) / 2, bz, world); for (let f = 0.35; f < th; f += 0.55) S3.box(2.14, 0.14, 1.5, 0xffe9a0, bx, by + f, bz, world, { emissive: 0xc9a23a }); } }
  C.stops.forEach((n) => { const [x, y, z] = pos(n), g = S3.group(x, y, z, world); S3.box(0.9, 0.9, 0.9, 0xffb84d, 0, 0.65, 0, g); const l = S3.label("📦", { h: 1.5 }); l.position.y = 2.3; g.add(l); stopM.push({ n, g, l }); });
  C.chargers.forEach((n) => { const [x, y, z] = pos(n), g = S3.group(x, y, z, world); S3.box(0.5, 1.4, 0.5, 0x34d399, 0, 0.8, 0, g, { emissive: 0x11664a }); const l = S3.label("⚡", { h: 1.3 }); l.position.y = 2.2; g.add(l); });
  { const [x, y, z] = pos(0), l = S3.label("🏠", { h: 1.5 }); l.position.set(x, y + 2.2, z); world.add(l); }
  C.h.forEach((v, a) => { if (L.hills && (a % N) % 2 === 0 && Math.floor(a / N) % 2 === 0) { const [x, y, z] = pos(a), l = S3.label(Math.round(v) + " m", { h: 0.6, color: "#bcd", bg: "rgba(16,18,43,.7)" }); l.position.set(x - 0.9, y + 0.8, z + 0.9); world.add(l); } });
  bike = S3.group(0, 0, 0, world); for (const x of [-0.45, 0.45]) S3.cyl(0.28, 0.28, 0.14, 0x111111, 0, 0.3, x, bike).rotation.z = Math.PI / 2; S3.box(0.2, 0.22, 0.95, 0x34d399, 0, 0.55, 0, bike, { emissive: 0x11664a }); S3.box(0.34, 0.6, 0.3, 0xffffff, 0, 1, -0.1, bike); S3.ball(0.24, 0xffd9a8, 0, 1.5, 0, bike); S3.box(0.5, 0.4, 0.4, 0xffb84d, 0, 0.95, -0.55, bike);
}
function redraw() {
  segs.forEach((m) => world.remove(m)); segs = []; est = plan(L, C, route, mode); let left = C.stops.length; const seen = new Set();
  for (let k = 1; k < route.length; k++) { const a = route[k - 1], b = route[k], g = leg(C, a, b, L.mass * (left / C.stops.length), mode), flat = leg({ h: new Array(N * N).fill(0) }, 0, 1, L.mass, 1).wh; if (C.stops.includes(b) && !seen.has(b)) { seen.add(b); left--; }
    const col = est.dead >= 0 && k >= est.dead ? 0xff2244 : g.wh < 0 ? 0x5ef2ff : g.wh < flat * 1.25 ? 0x34d399 : g.wh < flat * 2.2 ? 0xffd54a : 0xff7a3d; segs.push(bar(a, b, 0.42, 0.2, col, 0.22 + k * 0.004, { emissive: col, emissiveIntensity: 0.4 })); }
  pads.forEach((p, i) => (p.material = S3.mat(i === route[route.length - 1] ? 0xffffff : adjacent(i, route[route.length - 1]) ? 0x8fa0ff : 0x59649c)));
  hudUp(est.wh);
}
function hudUp(wh) { const pct = Math.max(0, wh / L.wh); h.set(`🔋 ${Math.max(0, wh).toFixed(1)} Wh <i style="display:inline-block;width:60px;height:9px;border-radius:5px;background:linear-gradient(90deg,${pct < 0.2 ? "#ff5a3d" : "#34d399"} ${pct * 100}%,#0008 0)"></i>`, `📦 ${est.done.length}/${C.stops.length}`, `⏱ ${Math.round(est.t)}/${L.time}s`, L.hills ? "⛰" : ""); }
function add(i) {
  if (!live || riding) return; const last = route[route.length - 1];
  if (route.length > 1 && i === route[route.length - 2]) route.pop(); else if (adjacent(last, i)) route.push(i); else return;
  G.sfx.play("click"); redraw(); h.tip(est.dead >= 0 ? T("dead") : "");
}
function ride() {
  if (!live || riding) return; if (C.stops.some((n) => !route.includes(n))) { G.sfx.play("wrong"); G.toast(T("miss")); return; }
  riding = { k: 1, u: 0, r: plan(L, C, route, mode) }; G.sfx.play("jump");
}
function arrive() {
  const r = riding.r; riding = null;
  if (!r.complete) { G.sfx.play("wrong"); G.toast(T("flat"), 2600); redraw(); return; }
  live = false; G.sfx.play("win"); const p = r.parts, st = stars(L, r);
  setTimeout(() => { h.show(false); B.show(false); G.win(lvl, st, `${T("done")} ${T("used")}: ${T("roll")} ${p.roll.toFixed(1)}, ${T("air")} ${p.air.toFixed(1)}, ${T("climb")} ${p.climb.toFixed(1)} Wh; ${r.back.toFixed(1)} Wh ${T("back")}. ${T("time")} ${Math.round(r.t)}/${L.time}s. ★★★: 🔋 20%`, start); }, 900);
}
const paintMode = () => { B.els.mode.textContent = "⚙ " + T("mode")[MODES[mode].id]; B.els.mode.hidden = L.modes < 2; B.els.ride.textContent = T("ride"); B.els.undo.textContent = T("undo"); };
function start(i) { lvl = i; G.closeScreen(); build(i); route = [0]; mode = 1; riding = null; live = true; h.show(true); B.show(true); paintMode(); redraw(); h.tip(i === 0 ? T("hint") : ""); music.start(); voice.speak("l" + i, true); G.toast(`<b>${T("l")[i]}</b><br>${T("b")[i]}`, 5200); }
function update(dt) {
  if (!C || !bike) return; tm += dt;
  if (riding) {
    const a = route[riding.k - 1], b = route[riding.k], p = pos(a), q = pos(b); riding.u += (dt * MODES[mode].v) / 3.6;
    const u = Math.min(1, riding.u); bike.position.set(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u + 0.15, p[2] + (q[2] - p[2]) * u); bike.rotation.y = Math.atan2(q[0] - p[0], q[2] - p[2]);
    const w0 = riding.r.trace[riding.k - 1], w1 = riding.r.trace[riding.k]; const wh = w0 + (w1 - w0) * u; est = { ...est, done: riding.r.done.filter((n) => route.slice(0, riding.k).includes(n)), t: (riding.r.t * (riding.k - 1 + u)) / (route.length - 1) }; hudUp(wh);
    if (wh <= 0) { arrive(); return; }
    if (u >= 1) { if (C.stops.includes(b)) G.sfx.play("coin"); if (C.chargers.includes(b)) G.sfx.play("pickup"); riding.k++; riding.u = 0; if (riding.k >= route.length) arrive(); }
  } else { const p = pos(route[route.length - 1]); bike.position.set(p[0], p[1] + 0.15 + Math.sin(tm * 3) * 0.05, p[2]); }
  stopM.forEach(({ n, g, l }) => { g.children[0].visible = l.visible = !(riding && route.slice(0, riding.k).includes(n)); l.position.y = 2.3 + Math.sin(tm * 3 + n) * 0.15; });
  const c = S3.camera; c.position.set(22, 26, 28); c.lookAt(0, 1, 0);
}
(async () => {
  S3 = await stage3d(G, { sky: 0x10122b, ortho: STEP * N + 4, sun: 0.7, amb: 0.85, shadow: 20 }); if (!S3) return;
  S3.hemi.groundColor.set(0x33305a);
  B = buttons(G, [{ id: "mode", label: "⚙", tap: () => { if (riding) return; mode = (mode + 1) % 3; paintMode(); redraw(); h.tip(est.dead >= 0 ? T("dead") : ""); G.sfx.play("click"); }, alt: true }, { id: "undo", label: T("undo"), tap: () => { if (!riding && route.length > 1) { route.pop(); redraw(); } }, alt: true }, { id: "ride", label: T("ride"), tap: ride }]);
  B.show(false); h.show(false);
  const ray = new S3.THREE.Raycaster(), v = new S3.THREE.Vector2(); let drawing = false;
  const pick = (e) => { if (!live) return; const r = S3.el.getBoundingClientRect(); v.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); S3.camera.updateMatrixWorld(); ray.setFromCamera(v, S3.camera);
    let best = -1, bd = 1.7; for (let i = 0; i < N * N; i++) { const d = ray.ray.distanceToPoint(new S3.THREE.Vector3(...pos(i))); if (d < bd) { bd = d; best = i; } } if (best >= 0 && best !== route[route.length - 1]) add(best); };
  S3.el.addEventListener("pointerdown", (e) => { drawing = true; S3.el.setPointerCapture(e.pointerId); pick(e); }); S3.el.addEventListener("pointermove", (e) => drawing && pick(e)); ["pointerup", "pointercancel"].forEach((n) => S3.el.addEventListener(n, () => (drawing = false)));
  const step = (dx, dy) => { const c = route[route.length - 1], x = (c % N) + dx, y = Math.floor(c / N) + dy; if (x >= 0 && x < N && y >= 0 && y < N) add(y * N + x); };
  keys({ ArrowLeft: () => step(-1, 0), ArrowRight: () => step(1, 0), ArrowUp: () => step(0, -1), ArrowDown: () => step(0, 1), " ": ride, Backspace: () => { if (!riding && route.length > 1) { route.pop(); redraw(); } } });
  const menu = () => G.menu(start, { en: TX.en.intro, es: TX.es.intro });
  G.onLang = () => { if (live) paintMode(); else menu(); };
  build(0); est = plan(L, C, route, mode); S3.run(update); menu();
  window.__g = { get s() { return { route, mode, est, riding }; }, start, update, add, ride, LEVELS };
})();
