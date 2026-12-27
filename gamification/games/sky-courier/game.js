/* Sky Courier: fly a little mail plane over an island sea. The wind carries you, and a parcel keeps flying forward as it falls. */
import { createGame } from "../../engine/pl-kit.js?v=5";
import { createMusic } from "../../engine/pl-music.js?v=2";
import { createVoice } from "../../engine/pl-voice.js?v=3";
import { stage3d, hud, buttons, keys } from "../../engine/pl-3d.js?v=1";
import { LEVELS, AIR, RADIUS, windAt, newFlight, step, drop, landing, stars } from "./sim.js?v=1";
const G = createGame({ id: "sky-courier", name: { en: "Sky Courier", es: "Mensajero del cielo" }, levels: LEVELS.length, theme: { bg: "#2a6fb0", sig: "#ffd54a" } });
const music = createMusic(G, { root: 60, bpm: 96, scale: [0, 2, 4, 7, 9], prog: [[0, [0, 4, 7, 11]], [-3, [0, 3, 7]], [5, [0, 4, 7]], [7, [0, 4, 7]]], pad: 0.03, bass: 0.07, arp: { p: 0.5, every: 2, pattern: [0, 1, 2, 3, 2, 1], type: "sine", vol: 0.05 }, bell: 0.03, reverb: 0.5, vol: 0.5 });
const voice = createVoice(G, music);
const TX = {
  en: { intro: "Deliver parcels by air. Steer, then drop early: a falling parcel keeps moving forward.", drop: "DROP", low: "Fly low", high: "Fly high", left: "Turn left", right: "Turn right", wind: "Wind", parcels: "Homes", hint: "Turn with the arrows. Drop when the yellow ring sits on the red target.", hint2: "No ring now. Drop before you reach the target.", miss: "Missed", short: "short", far: "too far", side: "to the side", hit: "Delivered!", refuel: "Out of fuel. Back to the airfield.", shift: "The wind is changing.", won: "Every home has its parcel.",
    l: ["First delivery", "Two homes", "Crosswind", "Mostly on your own", "No ring", "Strong wind", "Changing wind", "Storm mail"],
    b: ["The yellow ring shows where your parcel would land if you dropped it now.", "Turn smoothly. The dotted line shows where the wind will carry you.", "Point a little into the wind, so your path goes straight to the target.", "No path line now. Watch the wind arrow and lean into it.", "The ring is gone. Drop early. Flying low makes the fall shorter.", "A strong wind pushes you a long way. Low flight helps you aim.", "The wind turns every few seconds. Keep checking the arrow.", "Four homes, shifting wind, one steady pilot."] },
  es: { intro: "Reparte paquetes desde el aire. Gira y suelta antes: un paquete sigue avanzando mientras cae.", drop: "SOLTAR", low: "Volar bajo", high: "Volar alto", left: "Girar a la izquierda", right: "Girar a la derecha", wind: "Viento", parcels: "Casas", hint: "Gira con las flechas. Suelta cuando el anillo amarillo esté sobre la diana roja.", hint2: "Ya no hay anillo. Suelta antes de llegar a la diana.", miss: "Fallo", short: "corto", far: "largo", side: "de lado", hit: "¡Entregado!", refuel: "Sin combustible. De vuelta al aeródromo.", shift: "El viento está cambiando.", won: "Todas las casas tienen su paquete.",
    l: ["Primera entrega", "Dos casas", "Viento cruzado", "Casi por tu cuenta", "Sin anillo", "Viento fuerte", "Viento cambiante", "Correo de tormenta"],
    b: ["El anillo amarillo muestra dónde caería el paquete si lo sueltas ahora.", "Gira con suavidad. La línea de puntos muestra adónde te lleva el viento.", "Apunta un poco contra el viento para ir recto a la diana.", "Ya no hay línea de ruta. Mira la flecha del viento y compénsalo.", "El anillo desaparece. Suelta antes. Volar bajo acorta la caída.", "Un viento fuerte te empuja mucho. Volar bajo ayuda a apuntar.", "El viento gira cada pocos segundos. Mira la flecha.", "Cuatro casas, viento variable y un piloto sereno."] },
};
const T = (k) => TX[G.lang][k];
const h = hud(G); let S3, L, s, lvl = 0, world, plane, prop, ringM, pathPts, targets = [], parcelM = null, live = false, tm = 0, B, down, clouds = [], edgeT = 0, lastWind = "";
const P = (x, y, z = 0) => [x, z, -y]; // map -> world
function island(x, y, r, color) { const g = S3.group(...P(x, y), world); S3.cyl(r, r * 1.15, 1, 0xf3dfa0, 0, -0.2, 0, g, undefined, 20); S3.cyl(r * 0.82, r * 0.9, 1.1, color, 0, 0, 0, g, undefined, 20); for (let i = 0; i < r * 1.4; i++) { const a = i * 2.4, d = r * 0.65 * Math.sqrt((i + 1) / (r * 1.6)), tx = Math.cos(a) * d, tz = Math.sin(a) * d; if (Math.hypot(tx, tz) < 2) continue; S3.cone(0.6, 1.8, 0x2f7f4f, tx, 1.4, tz, g, 7); } return g; }
function makeTown(t, i) {
  const g = island(t.x, t.y, 6.2, 0x7cc25a);
  [[RADIUS * 0.95, 0xe5484d], [RADIUS * 0.66, 0xffffff], [RADIUS * 0.36, 0xe5484d]].forEach(([r, c], k) => S3.cyl(r, r, 0.1, c, 0, 0.6 + k * 0.03, 0, g, undefined, 32));
  const house = S3.group(-4.2, 0.6, -1.5, g); S3.box(1.6, 1.3, 1.6, [0xffd54a, 0x8fd3ff, 0xff9bc2, 0x7de0b0][i % 4], 0, 0.65, 0, house); const roof = S3.cone(1.4, 1, 0x9a3a2a, 0, 1.8, 0, house, 4); roof.rotation.y = Math.PI / 4;
  const flag = S3.label("📦", { h: 3 }); flag.position.set(0, 6, 0); g.add(flag); return { g, t, flag };
}
function makePlane() {
  const g = S3.group(0, 0, 0, world), red = { roughness: 0.35, metalness: 0.2 };
  const body = S3.cyl(0.55, 0.3, 3.2, 0xe5484d, 0, 0, 0, g, red); body.rotation.z = -Math.PI / 2;
  S3.box(1.1, 0.18, 5.4, 0xfff3d6, 0.3, 0.25, 0, g); S3.box(0.6, 0.12, 2, 0xfff3d6, -1.4, 0.1, 0, g); S3.box(0.6, 0.9, 0.12, 0xe5484d, -1.45, 0.55, 0, g);
  S3.ball(0.4, 0x8fd3ff, 0.45, 0.5, 0, g, { roughness: 0.1 }); S3.ball(0.22, 0x333333, 1.65, 0, 0, g);
  prop = S3.group(1.8, 0, 0, g); S3.box(0.08, 2, 0.18, 0x222222, 0, 0, 0, prop);
  g.scale.setScalar(1.25); return g;
}
function build(i) {
  if (world) S3.scene.remove(world); world = S3.group(); L = LEVELS[i]; const { THREE } = S3; parcelM = null;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), S3.mat(0x2a86c8, { roughness: 0.25 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -0.4; sea.receiveShadow = true; world.add(sea);
  island(0, 0, 7, 0x93c46a); S3.box(9, 0.12, 2.2, 0x77726c, 0, 0.62, 0, world); for (let k = -3; k <= 3; k += 1.5) S3.box(0.7, 0.14, 0.2, 0xffffff, k, 0.63, 0, world);
  targets = s.towns.map(makeTown);
  let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 14; k++) { const x = rnd() * 110 - 55, y = rnd() * 110 - 55; if (Math.hypot(x, y) > 14 && s.towns.every((t) => Math.hypot(t.x - x, t.y - y) > 13)) island(x, y, 2 + rnd() * 3, 0x86b85e); }
  clouds = []; for (let k = 0; k < 18; k++) { const g = S3.group(rnd() * 120 - 60, 19 + rnd() * 4, rnd() * 120 - 60, world); for (let j = 0; j < 4; j++) { const b = S3.ball(1.2 + (j % 2), 0xffffff, j * 1.6 - 2, rnd() * 0.5, rnd(), g, { transparent: true, opacity: 0.55 }); b.castShadow = false; } clouds.push(g); }
  plane = makePlane();
  ringM = new THREE.Mesh(new THREE.TorusGeometry(RADIUS * 0.55, 0.22, 8, 36), new THREE.MeshBasicMaterial({ color: 0xffd54a })); ringM.rotation.x = -Math.PI / 2; world.add(ringM);
  pathPts = []; for (let k = 0; k < 14; k++) { const d = S3.ball(0.22, 0xffffff, 0, 0, 0, world, { emissive: 0xffffff, transparent: true, opacity: 0.7 - k * 0.04 }); d.castShadow = false; pathPts.push(d); }
}
function release() { if (live && drop(L, s)) { G.sfx.play("jump"); parcelM = S3.group(0, 0, 0, world); S3.box(1, 0.8, 1, 0xc98a4b, 0, 0, 0, parcelM); S3.ball(1, 0xff7a3d, 0, 1.6, 0, parcelM).scale.set(1, 0.55, 1); } }
function altitude() { if (!live) return; s.low = !s.low; B.els.alt.textContent = s.low ? T("high") : T("low"); G.sfx.play("click"); }
function start(i) { lvl = i; G.closeScreen(); s = newFlight(LEVELS[i]); build(i); live = true; lastWind = windAt(L, 0).join(); h.show(true); B.show(true); B.els.alt.textContent = T("low"); music.start(); voice.speak("l" + i, true); G.toast(`<b>${T("l")[i]}</b><br>${T("b")[i]}`, 5200); }
function update(dt) {
  if (!s || !plane) return; tm += dt; const turn = (B.held.left || down.ArrowLeft || down.a ? 1 : 0) - (B.held.right || down.ArrowRight || down.d ? 1 : 0);
  if (live) {
    for (const e of step(L, s, turn, dt)) {
      if (e === "hit") { G.sfx.play("correct"); G.toast(T("hit"), 1300); }
      if (e === "miss") { G.sfx.play("thud"); const v = windAt(L, s.t), ax = Math.cos(s.hd) * AIR + v[0], ay = Math.sin(s.hd) * AIR + v[1], n = Math.hypot(ax, ay) || 1, along = (s.miss.dx * ax + s.miss.dy * ay) / n; G.toast(`${T("miss")}: ${Math.abs(along) < 3 ? T("side") : along < 0 ? T("short") : T("far")}`, 1800); }
      if (e === "refuel") { G.sfx.play("wrong"); G.toast(T("refuel"), 2200); }
      if (e === "win") { live = false; G.sfx.play("win"); const st = stars(L, s), n = s.drops; setTimeout(() => { h.show(false); B.show(false); G.win(lvl, st, `${T("won")} 📦 ${n}/${L.towns.length}`, start); }, 1000); }
    }
    const w = windAt(L, s.t), ws = Math.hypot(...w); if (w.join() !== lastWind) { lastWind = w.join(); G.toast(T("shift"), 1600); }
    h.set(ws ? `${T("wind")} <b style="display:inline-block;transform:rotate(${-Math.atan2(w[1], w[0])}rad)">➜</b> ${ws.toFixed(0)}` : `${T("wind")} 0`, `🏠 ${s.towns.filter((t) => t.done).length}/${L.towns.length}`, `⛽ ${Math.ceil(s.fuel)}`, `↕ ${Math.round(s.alt)}`);
    h.tip(lvl === 0 && s.t < 14 ? T("hint") : !L.aim && s.t < 8 ? T("hint2") : "");
  }
  plane.position.set(...P(s.x, s.y, s.alt)); plane.rotation.y = s.hd; plane.rotation.x += (-turn * 0.6 - plane.rotation.x) * Math.min(1, dt * 4); prop.rotation.x += dt * 30;
  const p = s.parcels[0]; if (parcelM) { if (p) parcelM.position.set(...P(p.x, p.y, p.z + 0.8)); else { world.remove(parcelM); parcelM = null; } }
  const lp = landing(L, s); ringM.visible = live && !!L.aim; ringM.position.set(...P(lp.x, lp.y, 1));
  const w = windAt(L, s.t), vx = Math.cos(s.hd) * AIR + w[0], vy = Math.sin(s.hd) * AIR + w[1];
  pathPts.forEach((d, k) => { d.visible = live && !!L.path; const t = (k + ((tm * 2) % 1)) * 0.3; d.position.set(...P(s.x + vx * t, s.y + vy * t, s.alt)); });
  targets.forEach(({ t, flag }) => { flag.visible = !t.done; flag.position.y = 6 + Math.sin(tm * 3 + t.x) * 0.4; });
  clouds.forEach((c) => { c.position.x += w[0] * dt * 0.5; c.position.z -= w[1] * dt * 0.5; if (c.position.x > 65) c.position.x = -65; if (c.position.x < -65) c.position.x = 65; if (c.position.z > 65) c.position.z = -65; if (c.position.z < -65) c.position.z = 65; });
  const far = S3.aspect < 1 ? 46 : 36, c = S3.camera; c.position.set(s.x, s.alt + far, -s.y + far * 0.55); c.lookAt(s.x, 3, -s.y - 2);
  S3.sun.position.set(s.x + 14, 34, -s.y + 10); S3.sun.target.position.set(s.x, 0, -s.y);
}
(async () => {
  S3 = await stage3d(G, { sky: 0x7cc4ee, fog: [80, 170], fov: 45, sun: 0.9, amb: 0.75, shadow: 36 }); if (!S3) return;
  B = buttons(G, [{ id: "left", label: "◀", aria: T("left"), hold: true, alt: true }, { id: "alt", label: T("low"), tap: altitude, alt: true }, { id: "drop", label: "📦 " + T("drop"), tap: release }, { id: "right", label: "▶", aria: T("right"), hold: true, alt: true }]);
  B.show(false); h.show(false); down = keys({ " ": release, ArrowDown: altitude, ArrowUp: altitude });
  const menu = () => G.menu(start, { en: TX.en.intro, es: TX.es.intro });
  G.onLang = () => { B.els.drop.textContent = "📦 " + T("drop"); B.els.alt.textContent = s.low ? T("high") : T("low"); if (!live) menu(); };
  s = newFlight(LEVELS[0]); build(0); S3.run(update); menu();
  window.__g = { get s() { return s; }, start, update, release, LEVELS };
})();
