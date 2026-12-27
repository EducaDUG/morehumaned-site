/* Whale Song: be a sperm whale. Breathe at the surface, dive into the dark, click and watch the echo light up the sea, eat squid, come home. */
import { createGame } from "../../engine/pl-kit.js?v=5";
import { createMusic } from "../../engine/pl-music.js?v=2";
import { createVoice } from "../../engine/pl-voice.js?v=3";
import { stage3d, hud, buttons, keys } from "../../engine/pl-3d.js?v=1";
import { LEVELS, M, zone, newDive, step, click, range, noisy, stars } from "./sim.js?v=1";
const G = createGame({ id: "whale-song", name: { en: "Whale Song", es: "Canto de ballena" }, levels: LEVELS.length, theme: { bg: "#031424", sig: "#5ef2ff" } });
const music = createMusic(G, { root: 45, bpm: 62, scale: [0, 2, 3, 7, 10], prog: [[0, [0, 3, 7]], [-4, [0, 4, 7]], [3, [0, 4, 7]], [-2, [0, 4, 7]]], pad: 0.045, bass: 0.05, bassType: "sine", bell: 0.05, reverb: 0.8, vol: 0.55 });
const voice = createVoice(G, music);
const TX = {
  en: { intro: "You are a sperm whale. Breathe at the top, dive for squid and click to see in the dark.", click: "CLICK", air: "Air", squid: "Squid", deep: "m", hint: "Drag anywhere to swim. Press CLICK to send sound into the dark.", home: "Full tummy. Swim up to breathe.", gasp: "Out of breath! Rising to the surface.", net: "A fishing net! Wriggle free.", noise: "A ship is noisy. Your echo cannot reach far.", echo: (m, t) => `Echo from ${m} m, back in ${t} s`, none: "No echo. Swim closer and try again.", won: "You surfaced with a full tummy.", z: ["Sunlight zone", "Twilight zone", "Midnight zone"],
    l: ["First breath", "Into the twilight", "Watch for nets", "Midnight hunting", "Noisy water", "The long dive", "Deep champion"],
    b: ["Whales are mammals, so they need air. Eat the squid and come back up.", "Below 200 metres the light fades. Your click shows what eyes cannot.", "Nets are hard to see. Click before you dive through.", "Below 1000 metres there is no sunlight at all.", "Ship engines drown out whale sounds. Wait for the ship to pass.", "Plan your breaths. Deep water is a long way from air.", "Sperm whales can dive beyond 1000 metres. So can you."] },
  es: { intro: "Eres un cachalote. Respira arriba, bucea por calamares y chasquea para ver en la oscuridad.", click: "CHASQUIDO", air: "Aire", squid: "Calamares", deep: "m", hint: "Arrastra para nadar. Pulsa CHASQUIDO para enviar sonido a la oscuridad.", home: "Barriga llena. Sube a respirar.", gasp: "¡Sin aire! Subiendo a la superficie.", net: "¡Una red de pesca! Forcejea.", noise: "Un barco hace ruido. Tu eco no llega lejos.", echo: (m, t) => `Eco a ${m} m, vuelve en ${t} s`, none: "Sin eco. Acércate y prueba otra vez.", won: "Has salido a flote con la barriga llena.", z: ["Zona de luz", "Zona de penumbra", "Zona de medianoche"],
    l: ["Primer aliento", "Hacia la penumbra", "Cuidado con las redes", "Caza de medianoche", "Aguas ruidosas", "La gran inmersión", "Campeón de las profundidades"],
    b: ["Las ballenas son mamíferos y necesitan aire. Come los calamares y vuelve a subir.", "Bajo los 200 metros la luz se apaga. Tu chasquido ve lo que los ojos no.", "Las redes casi no se ven. Chasquea antes de bajar.", "Bajo los 1000 metros no llega nada de sol.", "Los motores de los barcos tapan los sonidos. Espera a que pase.", "Planifica la respiración. El aire queda muy lejos.", "Los cachalotes bajan más de 1000 metros. Tú también."] },
};
const T = (k) => TX[G.lang][k];
const h = hud(G); let S3, L, s, lvl = 0, world, whale, tail, jaw, live = false, tm = 0, B, down, ring, pingT = 9, drag = null, squids = [], nets = [], ships = [], bubbles = [], snow, seen = new Map(), lastZone = 0;
function makeWhale() {
  const g = S3.group(0, 0, 0, world), m = { roughness: 0.55, emissive: 0x16324a };
  const body = S3.ball(1, 0x5b7488, -0.2, 0, 0, g, m); body.scale.set(2.3, 0.95, 0.95);
  S3.box(1.9, 1.25, 1.3, 0x5b7488, 1.5, 0.12, 0, g, m); const snout = S3.cyl(0.64, 0.64, 1.3, 0x5b7488, 2.4, 0.12, 0, g, m); snout.rotation.x = Math.PI / 2;
  jaw = S3.box(1.7, 0.18, 0.4, 0xd7e3ea, 1.4, -0.72, 0, g);
  for (const z of [-1, 1]) { S3.ball(0.14, 0xffffff, 1.35, -0.1, z * 0.67, g); S3.ball(0.08, 0x111122, 1.4, -0.1, z * 0.78, g); const f = S3.ball(0.5, 0x4a6074, 0.4, -0.7, z * 0.85, g, m); f.scale.set(1.3, 0.2, 0.8); f.rotation.x = z * 0.5; }
  tail = S3.group(-2.2, 0, 0, g); const st = S3.cyl(0.18, 0.6, 1.6, 0x5b7488, -0.6, 0, 0, tail, m); st.rotation.z = Math.PI / 2;
  for (const z of [-1, 1]) { const fl = S3.ball(0.6, 0x4a6074, -1.55, 0, z * 0.6, tail, m); fl.scale.set(0.8, 0.14, 1.2); fl.rotation.y = z * 0.5; }
  return g;
}
function makeSquid(q) { const g = S3.group(q.x, -q.d, 0, world), o = { emissive: 0xff5a8a, emissiveIntensity: 0.35 }; S3.cone(0.45, 1.3, 0xff8fb0, 0, 0.5, 0, g).material = S3.mat(0xff8fb0, o); S3.ball(0.4, 0xff8fb0, 0, -0.2, 0, g, o); for (const e of [-1, 1]) S3.ball(0.11, 0x101020, e * 0.2, -0.15, 0.36, g); const arms = []; for (let i = 0; i < 6; i++) { const a = S3.cyl(0.04, 0.09, 1, 0xff8fb0, (i - 2.5) * 0.14, -0.85, (i % 2 - 0.5) * 0.2, g, o); arms.push(a); } g.userData = { q, arms }; return g; }
function makeNet(n) { const g = S3.group(n.x, -n.d, 0, world), mat = new S3.THREE.LineBasicMaterial({ color: 0xc8d8a0, transparent: true, opacity: 0.1 }), pts = []; for (let i = -4; i <= 4; i++) pts.push(i, 1, 0, i, -1, 0); for (let j = -1; j <= 1; j += 0.5) pts.push(-4, j, 0, 4, j, 0); const geo = new S3.THREE.BufferGeometry(); geo.setAttribute("position", new S3.THREE.Float32BufferAttribute(pts, 3)); g.add(new S3.THREE.LineSegments(geo, mat)); g.userData = { n, mat }; return g; }
function makeShip(o) { const g = S3.group(o.x, 0.7, -1, world); S3.box(5, 1.1, 2, 0x8a3b3b, 0, 0, 0, g); S3.box(1.6, 1.1, 1.4, 0xeeeeee, -1, 1.1, 0, g); S3.cyl(0.25, 0.3, 1, 0x333333, -1.3, 2, 0, g); const w = S3.label("〰️", { h: 1.2, bg: "rgba(0,0,0,0)" }); w.position.set(0, -2, 1); g.add(w); g.userData = { o }; return g; }
function build(i) {
  if (world) S3.scene.remove(world); world = S3.group(); L = LEVELS[i]; bubbles = []; seen = new Map(); const { THREE } = S3;
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(L.width + 60, 30, 60, 8), new THREE.MeshStandardMaterial({ color: 0x6fd8ff, transparent: true, opacity: 0.45, side: THREE.DoubleSide, emissive: 0x2a88b0 })); surf.rotation.x = -Math.PI / 2; surf.position.z = -6; world.add(surf); world.userData.surf = surf;
  for (let k = 0; k < 9; k++) { const ray = S3.cone(2.5, 22, 0xbfefff, -L.width / 2 + k * (L.width / 8), -11, -9, world); ray.material = S3.mat(0xbfefff, { transparent: true, opacity: 0.07, emissive: 0xbfefff }); ray.castShadow = false; }
  const floor = -(L.depth + 5); S3.box(L.width + 60, 3, 16, 0x1c2b33, 0, floor - 1.5, -4, world);
  for (let k = 0; k < 40; k++) { const x = -L.width / 2 - 10 + Math.random() * (L.width + 20), c = S3.cone(0.5 + Math.random(), 1 + Math.random() * 3, [0x2f5560, 0x40324f, 0x274a3d][k % 3], x, floor + 1, -3 - Math.random() * 6, world, 6); c.castShadow = false; }
  for (const side of [-1, 1]) for (let y = 0; y > floor; y -= 6) { const r = S3.ball(3, 0x0d2533, side * (L.width / 2 + 4), y - 4, -3 - Math.random() * 3, world); r.scale.set(1, 1.4, 1); }
  const n = 500, pos = new Float32Array(n * 3); for (let k = 0; k < n; k++) pos.set([(Math.random() - 0.5) * (L.width + 20), -Math.random() * L.depth - 2, (Math.random() - 0.5) * 8 - 2], k * 3);
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); snow = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0x9fe8ff, size: 0.12, transparent: true, opacity: 0.6 })); world.add(snow);
  whale = makeWhale(); ring = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 72), new THREE.MeshBasicMaterial({ color: 0x5ef2ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); world.add(ring);
  squids = s.squid.map(makeSquid); nets = s.nets.map(makeNet); ships = s.ships.map(makeShip);
}
function ping() {
  if (!live || !click(s)) return; G.sfx.play("click"); setTimeout(() => G.sfx.play("click"), 110); pingT = 0; ring.position.set(s.x, -s.d, 0.2); ring.userData = { r: range(s), x: s.x, d: s.d };
  const near = s.squid.filter((q) => !q.eaten).map((q) => Math.hypot(q.x - s.x, q.d - s.d)).sort((a, b) => a - b)[0];
  if (noisy(s)) G.toast(T("noise"), 1800); else if (near !== undefined && near <= range(s)) G.toast(T("echo")(Math.round(near * M), ((2 * near * M) / 1500).toFixed(2)), 1800); else if (near !== undefined) G.toast(T("none"), 1500);
}
function start(i) {
  lvl = i; G.closeScreen(); s = newDive(LEVELS[i]); build(i); live = true; lastZone = 0; h.show(true); B.show(true); music.start(); voice.speak("l" + i, true); G.toast(`<b>${T("l")[i]}</b><br>${T("b")[i]}`, 5200);
}
function bubble(x, y, r, vy) { const b = S3.ball(r, 0xdff8ff, x, y, 0.4, world, { transparent: true, opacity: 0.55, emissive: 0x6fbfd8 }); b.userData = { a: 0, vy }; bubbles.push(b); }
function update(dt) {
  if (!s || !whale) return; tm += dt; pingT += dt;
  if (live) {
    let ix = (down.ArrowRight || down.d ? 1 : 0) - (down.ArrowLeft || down.a ? 1 : 0), id = (down.ArrowDown || down.s ? 1 : 0) - (down.ArrowUp || down.w ? 1 : 0);
    if (drag) { ix = Math.max(-1, Math.min(1, (drag.x - drag.x0) / 60)); id = Math.max(-1, Math.min(1, (drag.y - drag.y0) / 60)); }
    for (const e of step(L, s, ix, id, dt)) {
      if (e === "blow") { G.sfx.play("jump"); for (let k = 0; k < 14; k++) bubble(s.x + 1.8 + Math.random() * 0.4, 0.5, 0.1 + Math.random() * 0.15, 2 + Math.random() * 4); }
      if (e === "eat") { G.sfx.play("coin"); G.toast(s.eaten >= L.need ? T("home") : `🦑 ${s.eaten}/${L.need}`, 1500); }
      if (e === "gasp") { G.sfx.play("wrong"); G.toast(T("gasp"), 2200); }
      if (e === "net") { G.sfx.play("thud"); G.toast(T("net"), 1600); }
      if (e === "win") { live = false; G.sfx.play("win"); const st = stars(L, s), n = s.eaten; setTimeout(() => { h.show(false); B.show(false); G.win(lvl, st, `${T("won")} 🦑 ${n}/${L.squid}`, start); }, 1100); }
    }
    const z = zone(s.d); if (z !== lastZone) { lastZone = z; G.toast(T("z")[z], 1500); }
    h.set(`🫁 <i style="display:inline-block;width:70px;height:9px;border-radius:5px;background:linear-gradient(90deg,${s.air < 0.3 ? "#ff5a3d" : "#5ef2ff"} ${s.air * 100}%,#0008 0)"></i>`, `🦑 ${s.eaten}/${L.need}`, `↓ ${Math.round(s.d * M)} ${T("deep")}`, T("z")[z]);
    h.tip(noisy(s) && L.ships ? T("noise") : lvl === 0 && s.t < 14 ? T("hint") : s.eaten >= L.need ? T("home") : "");
  }
  const dark = Math.min(1, s.d / 60), bg = S3.scene.background; bg.setRGB(0.05 * (1 - dark) + 0.004, 0.33 * (1 - dark) + 0.012, 0.52 * (1 - dark) + 0.03); S3.scene.fog.color.copy(bg); S3.hemi.intensity = 0.95 - 0.8 * Math.min(1, s.d / 45); S3.sun.intensity = 0.8 * (1 - dark);
  whale.position.set(s.x, -s.d, 0); const face = s.vx < -0.4 ? Math.PI : s.vx > 0.4 ? 0 : whale.userData.face || 0; whale.userData.face = face; whale.rotation.y += (face - whale.rotation.y) * Math.min(1, dt * 5);
  whale.rotation.z = Math.max(-0.7, Math.min(0.7, -s.vd * 0.08)); tail.rotation.z = Math.sin(tm * (3 + Math.hypot(s.vx, s.vd) * 0.5)) * 0.28; jaw.rotation.z = Math.min(0, Math.sin(tm * 2)) * 0.12;
  const r = ring.userData.r || 0, wave = pingT * 22; if (wave < r) { ring.scale.setScalar(wave + 0.01); ring.material.opacity = 0.9 * (1 - wave / r); } else ring.material.opacity = 0;
  const lit = (obj, x, d) => { const dist = Math.hypot(x - (ring.userData.x || 0), d - (ring.userData.d || 0)); if (dist < r && Math.abs(wave - dist) < 2) seen.set(obj, tm); return Math.max(Math.hypot(x - s.x, d - s.d) < 6 ? 1 : 0, 1 - (tm - (seen.get(obj) ?? -99)) / 5); };
  squids.forEach((g) => { const q = g.userData.q; const v = q.d < 16 ? 1 : lit(g, q.x, q.d); g.visible = !q.eaten && v > 0.02; g.scale.setScalar(0.6 + 0.4 * Math.min(1, v)); g.position.set(q.x + Math.sin(tm + q.p) * 0.3, -q.d + Math.sin(tm * 1.7 + q.p) * 0.25, 0); g.userData.arms.forEach((a, i) => (a.rotation.z = Math.sin(tm * 4 + i) * 0.25)); });
  nets.forEach((g) => (g.userData.mat.opacity = 0.08 + 0.85 * Math.max(0, lit(g, g.userData.n.x, g.userData.n.d))));
  ships.forEach((g) => { const o = g.userData.o; g.position.x = o.x; g.rotation.y = o.v < 0 ? Math.PI : 0; });
  for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.userData.a += dt; b.position.y += b.userData.vy * dt; if (b.userData.a > 1) { world.remove(b); bubbles.splice(i, 1); } }
  if (live && Math.random() < dt * 3 && s.d > 1.5) bubble(s.x - 2.6 * Math.cos(whale.rotation.y), -s.d, 0.09, 1.5);
  snow.position.y = Math.sin(tm * 0.3) * 0.5; world.userData.surf.position.y = Math.sin(tm) * 0.15;
  const far = S3.aspect < 1 ? 17 : 19, c = S3.camera; c.position.set(s.x * 0.92, -s.d + 1.5, far); c.lookAt(s.x, -s.d - 0.3, 0);
  S3.sun.position.set(s.x + 6, -s.d + 20, 8); S3.sun.target.position.set(s.x, -s.d, 0);
}
(async () => {
  S3 = await stage3d(G, { sky: 0x0d5485, fog: [26, 62], fov: 52, sun: 0.8, amb: 0.9 }); if (!S3) return;
  S3.sun.castShadow = false;
  B = buttons(G, [{ id: "ping", label: "🔊 " + T("click"), tap: ping }]); B.els.ping.style.minWidth = "200px"; B.show(false); h.show(false); down = keys({ " ": ping });
  S3.el.addEventListener("pointerdown", (e) => { S3.el.setPointerCapture(e.pointerId); drag = { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }; });
  S3.el.addEventListener("pointermove", (e) => { if (drag) { drag.x = e.clientX; drag.y = e.clientY; } });
  ["pointerup", "pointercancel"].forEach((n) => S3.el.addEventListener(n, () => (drag = null)));
  const menu = () => G.menu(start, { en: TX.en.intro, es: TX.es.intro });
  G.onLang = () => { B.els.ping.textContent = "🔊 " + T("click"); if (!live) menu(); };
  s = newDive(LEVELS[0]); build(0); S3.run(update); menu();
  window.__g = { get s() { return s; }, start, update, ping, LEVELS };
})();
