/* Sky Courier: fly a little mail plane over an island sea. Drag to steer, climb and dive. The wind carries you,
   a parcel keeps flying forward as it falls, some skies are to be avoided, and trouble means finding a runway. */
import { createGame } from "../../engine/pl-kit.js?v=8";
import { createMusic } from "../../engine/pl-music.js?v=2";
import { createVoice } from "../../engine/pl-voice.js?v=5";
import { stage3d, hud, buttons, keys } from "../../engine/pl-3d.js?v=1";
import { science } from "../../engine/pl-science.js?v=1";
import { firstTime } from "../../engine/pl-story3d.js?v=1";
import { LEVELS, RADIUS, METRE, RUNWAYS, windAt, newFlight, step, drop, landing, stars, ground, nearest, air } from "./sim.js?v=3";
import { kit, plane, jet, gull, cumulus, storm, lens, island, pine, tree, palm, runway, cottage, sea, particles, SUN } from "./world.js?v=3";
import { rimLight } from "../../engine/pl-relief.js?v=3";
import { skyStory } from "./story.js?v=2";
import { unbox } from "../../engine/pl-mystery.js?v=1";

const G = createGame({ id: "sky-courier", name: { en: "Sky Courier", es: "Mensajero del cielo" }, levels: LEVELS.length, theme: { bg: "#2a6fb0", sig: "#ffd54a" } });
const music = createMusic(G, { root: 60, bpm: 96, scale: [0, 2, 4, 7, 9], prog: [[0, [0, 4, 7, 11]], [-3, [0, 3, 7]], [5, [0, 4, 7]], [7, [0, 4, 7]]], pad: 0.03, bass: 0.07, arp: { p: 0.5, every: 2, pattern: [0, 1, 2, 3, 2, 1], type: "sine", vol: 0.05 }, bell: 0.03, reverb: 0.5, vol: 0.5 });
const voice = createVoice(G, music);
const TX = {
  en: { intro: "Drag to fly. Drop each parcel early. Stay out of bad weather.", drop: "DROP", up: "Climb", down: "Dive", left: "Turn left", right: "Turn right", wind: "Wind", hint: "Drag your finger: left, right, up, down", miss: "Missed", short: "short", far: "too far", side: "to the side", hit: "Delivered!", shift: "The wind is changing.", won: "Every home has its parcel.",
    "in-light": "Small bumps: safe. Planes are built for them", "in-storm": "STORM! Get out now", "in-wave": "Mountain waves! Get away", "in-wake": "Jet wake! Get out of it",
    birds: "Bird strike! Engine on fire", frame: "Plane damaged by rough air", fuel: "Out of fuel: gliding", mayday: "Land on a runway", saved: "Safe landing! Repaired", landed: "Landed. Refuelled", takeoff: "Taking off", line: "Line up with the runway", crash: "The plane did not reach a runway.",
    l: ["First delivery", "Two homes", "Storm ahead", "Mountain waves", "Big jet", "Rough day", "Changing wind", "Storm mail"] },
  es: { intro: "Arrastra para volar. Suelta antes cada paquete. Evita el mal tiempo.", drop: "SOLTAR", up: "Subir", down: "Bajar", left: "Girar a la izquierda", right: "Girar a la derecha", wind: "Viento", hint: "Arrastra el dedo: izquierda, derecha, arriba, abajo", miss: "Fallo", short: "corto", far: "largo", side: "de lado", hit: "¡Entregado!", shift: "El viento está cambiando.", won: "Todas las casas tienen su paquete.",
    "in-light": "Baches suaves: sin peligro. El avión los aguanta", "in-storm": "¡TORMENTA! Sal ya", "in-wave": "¡Olas de montaña! Aléjate", "in-wake": "¡Estela de avión! Sal de ahí",
    birds: "¡Choque con aves! Motor en llamas", frame: "Avión dañado por turbulencias", fuel: "Sin combustible: planeando", mayday: "Aterriza en una pista", saved: "¡Aterrizaje seguro! Reparado", landed: "En tierra. Depósito lleno", takeoff: "Despegando", line: "Alinéate con la pista", crash: "El avión no llegó a una pista.",
    l: ["Primera entrega", "Dos casas", "Tormenta a la vista", "Olas de montaña", "El gran reactor", "Día movido", "Viento cambiante", "Correo de tormenta"] },
};
const T = (k) => TX[G.lang][k];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const h = hud(G); let S3, K, L, s, lvl = 0, world, craft, ringM, pathPts, targets = [], parcelM = null, live = false, tm = 0, B, down, stick = { x: 0, y: 0 }, lastWind = "", camPos = null, ocean, fx, socks = [], storms = [], lenses = [], flocks = [], airliner = null, shake = 0, said = {};
const rings = [];
const P = (x, y, z = 0) => [x, z, -y]; // map -> world

/* ---------- sound: engine, spray, thunder, bang ---------- */
let ac = null, noiseBuf = null, engine = null;
function audio() {
  if (ac) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C();
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = "sawtooth"; o.frequency.value = 62; f.type = "lowpass"; f.frequency.value = 260; g.gain.value = 0; o.connect(f); f.connect(g); g.connect(ac.destination); o.start(); engine = { o, g };
}
function hiss(dur, vol, from, to, type = "bandpass", delay = 0) {
  if (!ac || !G.sfx.isOn()) return; const t = ac.currentTime + delay, src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = noiseBuf; src.loop = true; f.type = type; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); src.connect(f); f.connect(g); g.connect(ac.destination); src.start(t); src.stop(t + dur + 0.05);
}
const SOUND = { splash: () => { hiss(0.9, 0.5, 2600, 300); hiss(0.5, 0.25, 6000, 1800, "highpass", 0.12); }, thunder: () => hiss(2.2, 0.45, 260, 50, "lowpass", 0.5), bang: () => { hiss(0.9, 0.7, 900, 60, "lowpass"); hiss(0.25, 0.4, 3000, 600); }, squawk: () => { hiss(0.18, 0.3, 2400, 1300); hiss(0.18, 0.3, 2600, 1400, "bandpass", 0.2); } };

function build(i) {
  if (world) S3.scene.remove(world); world = new S3.THREE.Group(); S3.scene.add(world); L = LEVELS[i]; const { THREE } = S3; parcelM = null; camPos = null; socks = []; storms = []; lenses = []; flocks = []; airliner = null; said = {}; rings.length = 0;
  const add = (o, x, y, z = 0) => { o.position.set(...P(x, y, z)); world.add(o); return o; };
  let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  /* plant an island: every tree stands on dry land, palms only on the beach */
  const green = (g, n) => { for (let k = 0; k < n; k++) { const a = rnd() * 6.283, beach = k % 4 === 0, [x, y, z] = g.userData.at(a, beach ? 0.78 : 0.15 + rnd() * 0.55); if (y < 0.08) continue; (beach ? palm : k % 2 ? pine : tree)(K, g, x, y - 0.05, z, 0.7 + rnd() * 0.5); } };
  RUNWAYS.forEach((w, n) => { const land = add(island(K, { r: 9, flat: 0.6, stretch: 1.55, seed: n }), w.x, w.y); land.rotation.y = w.a; const strip = add(runway(K), w.x, w.y); strip.rotation.y = w.a; socks.push({ g: strip.userData.sock, a: w.a }); for (let k = 0; k < 7; k++) pine(K, strip, -9 + k * 3 + rnd(), 0.6, -7.2, 0.8); });
  targets = s.towns.map((t, n) => {
    const g = add(island(K, { r: 8, flat: 0.6, seed: n + 8 }), t.x, t.y);
    [[RADIUS * 0.95, 0xe5484d], [RADIUS * 0.66, 0xffffff], [RADIUS * 0.36, 0xe5484d]].forEach(([rr, c], k) => K.cyl(rr, rr, 0.1, c, 0, 0.6 + k * 0.03, 0, g, undefined, 40));
    const walls = [0xffd54a, 0x8fd3ff, 0xff9bc2, 0x7de0b0, 0xfff1d6]; for (let k = 0; k < 6; k++) { const a = k * 1.047 + n; cottage(K, g, Math.cos(a) * 5.2, 0.6, Math.sin(a) * 5.2, walls[(n + k) % 5], [0x9a3a2a, 0x6a3a8a, 0x2f6f7a][k % 3], -a + Math.PI / 2); tree(K, g, Math.cos(a + 0.52) * 5.6, 0.55, Math.sin(a + 0.52) * 5.6, 0.8); }
    for (let k = 0; k < 4; k++) { const [x, y, z] = g.userData.at(k * 1.7 + 0.4, 0.86); palm(K, g, x, Math.max(0.1, y), z, 0.9); }
    const beam = K.mesh(new THREE.CylinderGeometry(1.2, 1.2, 40, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd54a, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), 0, 20, 0, g, false);
    const flag = S3.label("📦", { h: 2.6 }); flag.position.set(0, 6, 0); g.add(flag); return { g, t, flag, beam };
  });
  const clear = (x, y, d) => RUNWAYS.every((w) => Math.hypot(w.x - x, w.y - y) > d + 8) && s.towns.every((t) => Math.hypot(t.x - x, t.y - y) > d + 4);
  for (let k = 0, n = 0; k < 60 && n < 13; k++) { const x = rnd() * 120 - 60, y = rnd() * 120 - 60, rr = 2.5 + rnd() * 4; if (!clear(x, y, rr + 6)) continue; n++; const g = add(island(K, { r: rr, high: 1 + rnd() * 2.6, seed: k }), x, y); green(g, 6 + Math.floor(rr * 4)); }
  /* far mountains, snow on the tops */
  for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283 + rnd() * 0.3, d = 150 + rnd() * 90; add(island(K, { r: 22 + rnd() * 22, high: 14 + rnd() * 26, snow: 20, seed: k * 3 }), Math.cos(a) * d, Math.sin(a) * d); }
  for (let k = 0; k < 9; k++) { const x = rnd() * 100 - 50, y = rnd() * 100 - 50; if (!clear(x, y, 4)) continue; const g = K.group(); add(g, x, y); const c = [0xc8503c, 0x2f5a9a, 0xfff3d6][k % 3]; K.box(2.6, 0.55, 1, c, 0, 0.1, 0, g); K.cyl(0.06, 0.06, 2.6, 0x6a4a30, 0, 1.5, 0, g); const sail = K.cone(0.95, 2.2, 0xffffff, 0.35, 1.7, 0, g, 3); sail.scale.z = 0.08; }
  /* the sky: fair clouds (some of them bumpy), storms, mountain waves, a jet and birds */
  for (let k = 0; k < 16; k++) add(cumulus(K, { r: 4 + rnd() * 3, seed: k * 31 + 5 }), rnd() * 220 - 110, rnd() * 220 - 110, 36 + rnd() * 10);
  (L.thermals || []).forEach(([x, y], n) => add(cumulus(K, { r: 6, seed: n + 99 }), x, y, 25));
  storms = (L.storms || []).map(([x, y]) => add(storm(K, { r: 9, base: 20, still }), x, y));
  lenses = (L.waves || []).map(([x, y]) => { add(island(K, { r: 7, high: 13, snow: 9, seed: 21 }), x, y); return { g: add(lens(K), x, y, 19), x, y }; });
  flocks = s.birds.map((b) => { const g = new THREE.Group(); world.add(g); const list = [0, 1, 2, 3, 4].map((n) => { const q = gull(K); q.position.set(-n * 0.5 + (n % 2), (n % 3) * 0.35, (n - 2) * 0.9); g.add(q); return q; }); return { g, b, list }; });
  if (s.jet) { airliner = jet(K); world.add(airliner); }
  craft = plane(K); rimLight(S3.THREE, craft.g); world.add(craft.g);
  ringM = K.mesh(new THREE.TorusGeometry(RADIUS * 0.55, 0.22, 8, 36), new THREE.MeshBasicMaterial({ color: 0xffd54a }), 0, 0, 0, world, false); ringM.rotation.x = -Math.PI / 2;
  pathPts = []; for (let k = 0; k < 14; k++) pathPts.push(K.ball(0.18, 0xffffff, 0, 0, 0, world, { emissive: 0x888888, transparent: true, opacity: 0.75 }));
  fx = particles(K, world);
}
function release() { if (live && drop(L, s)) { G.sfx.play("jump"); parcelM = K.group(0, 0, 0, world); K.box(1, 0.8, 1, 0xc98a4b, 0, 0, 0, parcelM); const c = K.ball(1, 0xff7a3d, 0, 1.6, 0, parcelM); c.scale.set(1, 0.55, 1); } }
function start(i) {
  lvl = i; G.closeScreen(); s = newFlight(LEVELS[i]); build(i); live = false; lastWind = windAt(L, 0).join();
  const go = () => { live = true; h.show(true); B.show(true); music.start(); G.toast(`<b>${T("l")[i]}</b>`, 2600); };
  if (firstTime("sky-courier")) skyStory(G, S3.THREE, go); else go();
}
function splash(x, y) {
  SOUND.splash(); for (let k = 0; k < 46; k++) { const a = Math.random() * 6.283, v = 1 + Math.random() * 4; fx.add(...P(x, y, 0.2), { color: 0xeaf8ff, size: 0.35 + Math.random() * 0.5, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 3 + Math.random() * 7, g: 14, life: 1.1 }); }
  for (let k = 0; k < 3; k++) { const ring = K.mesh(new S3.THREE.RingGeometry(0.8, 1, 32), new S3.THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }), ...P(x, y, 0.08), world, false); ring.rotation.x = -Math.PI / 2; ring.userData.a = -k * 0.25; rings.push(ring); }
}
const dust = (x, y, color) => { for (let k = 0; k < 16; k++) fx.add(...P(x, y, 0.9), { color, size: 1, grow: 2.5, vx: Math.random() * 4 - 2, vz: Math.random() * 4 - 2, vy: Math.random() * 2, life: 1.1, opacity: 0.7 }); };
const onLand = (x, y) => RUNWAYS.some((w) => Math.hypot(w.x - x, w.y - y) < 11) || s.towns.some((t) => Math.hypot(t.x - x, t.y - y) < 8);

function handle(e) {
  if (e === "hit") { G.sfx.play("correct"); G.toast(T("hit"), 1300); dust(s.hit.x, s.hit.y, 0xffe9a0); }
  if (e === "miss") { if (onLand(s.hit.x, s.hit.y)) { G.sfx.play("thud"); dust(s.hit.x, s.hit.y, 0xcbb890); } else splash(s.hit.x, s.hit.y);
    const [ax, ay] = ground(L, s), n = Math.hypot(ax, ay) || 1, along = (s.miss.dx * ax + s.miss.dy * ay) / n; G.toast(`${T("miss")}: ${Math.abs(along) < 3 ? T("side") : along < 0 ? T("short") : T("far")}`, 1800); }
  if (e.startsWith("in-") && (e !== "in-light" || !said[e])) { said[e] = 1; G.toast(T(e), 2600); if (e !== "in-light") G.sfx.play("wrong"); }
  if (e === "birds") { SOUND.squawk(); SOUND.bang(); shake = 1; }
  if (e === "mayday") { G.toast(`<b>${T(s.emg.why)}</b><br>${T("mayday")}`, 3400); G.sfx.play("wrong"); if (s.emg.why !== "fuel") SOUND.bang(); }
  if (e === "saved" || e === "landed") { G.toast(T(e), 2200); G.sfx.play("levelup"); dust(s.x, s.y, 0xd8d4cc); }
  if (e === "takeoff") G.toast(T("takeoff"), 1200);
  if (e === "crash") {
    live = false; const wet = !onLand(s.x, s.y); SOUND.bang(); if (wet) splash(s.x, s.y); shake = 1.5;
    for (let k = 0; k < 40; k++) fx.add(...P(s.x, s.y, 0.6), { color: k % 3 ? 0xff8a2a : 0x2a2a2e, size: 1.2, grow: 3, vx: Math.random() * 7 - 3.5, vz: Math.random() * 7 - 3.5, vy: Math.random() * 6, life: 1.6, add: k % 3 > 0 });
    craft.g.visible = false; setTimeout(() => { h.show(false); B.show(false); G.win(lvl, 0, T("crash"), start); }, 2200);
  }
  if (e === "win") { live = false; G.sfx.play("win"); const st = stars(L, s), n = s.drops; setTimeout(() => { h.show(false); B.show(false); unbox(G, S3.THREE, () => G.win(lvl, st, `${T("won")} 📦 ${n}/${L.towns.length}`, start)); }, 1000); }
}

function update(dt) {
  if (!s || !craft) return; tm += dt;
  const clampI = (v) => Math.max(-1, Math.min(1, v));
  const turn = clampI((B.held.left || down.ArrowLeft || down.a ? 1 : 0) - (B.held.right || down.ArrowRight || down.d ? 1 : 0) - stick.x);
  const climb = clampI((B.held.up || down.ArrowUp || down.w ? 1 : 0) - (B.held.down || down.ArrowDown || down.s ? 1 : 0) - stick.y);
  if (live) {
    for (const e of step(L, s, turn, climb, dt)) handle(e);
    const w = windAt(L, s.t), ws = Math.hypot(...w); if (w.join() !== lastWind) { lastWind = w.join(); G.toast(T("shift"), 1600); }
    h.set(ws ? `${T("wind")} <b style="display:inline-block;transform:rotate(${-Math.atan2(w[1], w[0])}rad)">➜</b>` : `${T("wind")} 0`, `🏠 ${s.towns.filter((t) => t.done).length}/${L.towns.length}`, `⛽ ${Math.ceil(s.fuel)}`,
      s.stress > 0.05 ? `⚠️ <i style="display:inline-block;width:46px;height:9px;border-radius:5px;background:linear-gradient(90deg,#ff5a3d ${s.stress * 100}%,#fff3 0)"></i>` : "", s.emg ? `<b style="color:#ff8a7a">🛬 ${Math.max(0, Math.ceil(s.emg.left))} s</b>` : "");
    const goal = s.emg || s.fuel < 20 ? nearest(s).r : s.towns.filter((t) => !t.done).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
    let tip = ""; if (goal) { const a = Math.atan2(goal.y - s.y, goal.x - s.x) - s.hd, d = Math.atan2(Math.sin(a), Math.cos(a)); tip = `${s.emg || s.fuel < 20 ? "🛬" : "🏠"} ${Math.abs(d) < 0.25 ? "⬆" : Math.abs(d) > 2.4 ? "⤵" : d > 0 ? "⬅" : "➡"} ${Math.round(Math.hypot(goal.x - s.x, goal.y - s.y) * METRE)} m`; }
    if (s.emg && !s.final && nearest(s).d < 16) tip = T("line");
    h.tip(lvl === 0 && s.t < 9 ? T("hint") : tip);
  }
  /* the plane: banking, pitching, shaking, burning */
  const rough = s.hz === "light" ? 0.06 : s.hz ? 0.28 : 0, cg = craft.g;
  cg.position.set(...P(s.x, s.y, s.alt + (s.roll ? 1.7 : 0))); cg.rotation.order = "YZX"; cg.rotation.y = s.hd;
  cg.rotation.x += (-turn * 0.6 + Math.sin(tm * 17) * rough - cg.rotation.x) * Math.min(1, dt * 5); cg.rotation.z += ((s.roll ? 0 : climb * 0.3 - (s.emg ? 0.08 : 0)) + Math.sin(tm * 11) * rough * 0.5 - cg.rotation.z) * Math.min(1, dt * 4);
  craft.prop.rotation.x += dt * (s.emg && s.emg.why === "fuel" ? 3 : 30);
  const bx = -Math.cos(s.hd) * 2, bz = Math.sin(s.hd) * 2;
  if (live && s.emg && s.emg.why !== "fuel") { if (Math.random() < 0.5) fx.add(s.x + bx, s.alt, -s.y + bz, { color: 0x33333a, size: 0.5, grow: 1.5, vy: 1, life: 1.1, opacity: 0.55 }); fx.add(s.x - bx * 0.9 + Math.random() - 0.5, s.alt + 0.2, -s.y - bz * 0.9 + Math.random() - 0.5, { color: Math.random() < 0.5 ? 0xff7a1a : 0xffd24a, size: 1, grow: -1.6, vy: 0.8, life: 0.4, add: true }); }
  if (engine) { engine.g.gain.setTargetAtTime(live && G.sfx.isOn() && !(s.emg && s.emg.why === "fuel") ? 0.05 : 0, ac.currentTime, 0.1); engine.o.frequency.setTargetAtTime(62 + climb * 12 + (s.emg ? -14 + Math.sin(tm * 30) * 9 : 0), ac.currentTime, 0.2); }
  const p = s.parcels[0]; if (parcelM) { if (p) parcelM.position.set(...P(p.x, p.y, p.z + 0.8)); else { world.remove(parcelM); parcelM = null; } }
  const lp = landing(L, s); ringM.visible = live && !!L.aim && !s.emg; ringM.position.set(...P(lp.x, lp.y, 1));
  const [vx, vy] = ground(L, s);
  pathPts.forEach((d, k) => { d.visible = live && !!L.path && !s.emg; const t = (k + ((tm * 2) % 1)) * 0.3; d.position.set(...P(s.x + vx * t, s.y + vy * t, s.alt)); });
  targets.forEach(({ t, flag, beam }) => { beam.visible = flag.visible = !t.done; flag.position.y = 6 + Math.sin(tm * 3 + t.x) * 0.4; });
  const w = windAt(L, s.t), wa = Math.atan2(w[1], w[0]);
  socks.forEach((o) => { o.g.rotation.y = wa - o.a; o.g.rotation.z = Math.hypot(...w) ? Math.sin(tm * 6) * 0.06 : -1.2; });
  let gloom = 0; storms.forEach((g) => { const d = Math.hypot(g.position.x - s.x, g.position.z + s.y); g.userData.tick(tm, () => d < 45 && SOUND.thunder()); gloom = Math.max(gloom, Math.min(1, 1 - (d - 9) / 22)); });
  lenses.forEach((o) => { o.g.userData.tick(tm); const wl = Math.hypot(...w) || 1; o.g.position.set(...P(o.x + (w[0] / wl) * 9, o.y + (w[1] / wl) * 9, 19)); });
  flocks.forEach(({ g, b, list }) => { g.visible = !(b.gone > 0); g.position.set(...P(b.x, b.y, b.z)); g.rotation.y = b.ph + Math.PI / 2; list.forEach((q, n) => q.userData.flap(tm * 9 + n)); });
  if (airliner && s.jet) { const j = s.jet; airliner.position.set(...P(j.x, j.y, j.z)); if (live) j.wake.forEach((q, n) => { if (Math.random() < dt * 5) for (const zz of [-4, 4]) fx.add(q.x + Math.cos(tm * 8 + n) * 0.8, j.z + Math.sin(tm * 8 + n) * 0.8, -(q.y + zz * 0.4), { color: 0xdfe8ff, size: 0.8, grow: 1.4, life: 1.2, opacity: 0.5 }); }); }
  if (s.hz === "storm" && Math.random() < dt * 30) fx.add(s.x + Math.random() * 8 - 4, s.alt + Math.random() * 4 - 1, -s.y + Math.random() * 8 - 4, { color: 0xcfd8ea, size: 0.5, vy: -9, life: 0.5, opacity: 0.7 });
  for (let i = rings.length - 1; i >= 0; i--) { const q = rings[i]; q.userData.a += dt; q.visible = q.userData.a > 0; q.scale.setScalar(1 + Math.max(0, q.userData.a) * 4); q.material.opacity = Math.max(0, 0.8 - q.userData.a * 0.6); if (q.userData.a > 1.4) { q.parent && q.parent.remove(q); rings.splice(i, 1); } }
  fx.tick(dt); ocean.tick(tm); ocean.follow(s.x, -s.y); ocean.gloom(Math.max(0, gloom) * 0.85);
  S3.sun.intensity = 1.35 - Math.max(0, gloom) * 0.9; S3.hemi.intensity = 0.6 - Math.max(0, gloom) * 0.12;
  /* chase camera behind the plane */
  const tall = S3.aspect < 1, c = S3.camera, far = tall ? 10 : 11, ux = Math.cos(s.hd), uz = -Math.sin(s.hd), want = new S3.THREE.Vector3(s.x - ux * far, s.alt + (tall ? 4.2 : 3.6) + (s.roll ? 2 : 0), -s.y - uz * far);
  if (!camPos) camPos = want.clone(); else camPos.lerp(want, Math.min(1, dt * 4)); c.position.copy(camPos);
  shake = Math.max(0, shake - dt); const k = still ? 0 : Math.min(0.5, shake + rough * 0.8); c.position.x += Math.sin(tm * 37) * k * 0.5; c.position.y += Math.sin(tm * 29) * k * 0.5;
  c.lookAt(s.x + ux * 13, s.alt * 0.72, -s.y + uz * 13);
  S3.sun.position.set(s.x + SUN[0] * 45, SUN[1] * 45, -s.y + SUN[2] * 45); S3.sun.target.position.set(s.x, 0, -s.y);
}

/* drag anywhere on the sky: the further from where you touched, the harder the plane turns, climbs or dives */
function touchFlying(el) {
  let from = null; const knob = G.el("", "sc-knob"); knob.style.cssText = "position:absolute;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:50%;border:3px solid #ffffff88;pointer-events:none;z-index:6;display:none"; const dot = G.el(""); dot.style.cssText = "position:absolute;left:24px;top:24px;width:30px;height:30px;border-radius:50%;background:#ffffffcc"; knob.append(dot); G.stage.append(knob);
  const end = () => { from = null; stick = { x: 0, y: 0 }; knob.style.display = "none"; };
  el.addEventListener("pointerdown", (e) => { if (!live) return; el.setPointerCapture(e.pointerId); from = [e.clientX, e.clientY]; const r = G.stage.getBoundingClientRect(); knob.style.left = e.clientX - r.left + "px"; knob.style.top = e.clientY - r.top + "px"; knob.style.display = "block"; dot.style.transform = ""; });
  el.addEventListener("pointermove", (e) => { if (!from) return; const dx = Math.max(-60, Math.min(60, e.clientX - from[0])), dy = Math.max(-60, Math.min(60, e.clientY - from[1])); stick = { x: Math.abs(dx) < 8 ? 0 : dx / 60, y: Math.abs(dy) < 8 ? 0 : dy / 60 }; dot.style.transform = `translate(${dx * 0.55}px,${dy * 0.55}px)`; });
  el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
}

(async () => {
  S3 = await stage3d(G, { sky: 0xcfe6f5, fov: 55, sun: 0.95, amb: 0.75, shadow: 36 }); if (!S3) return;
  S3.camera.far = 900; S3.camera.updateProjectionMatrix(); S3.sun.color.set(0xffcf8a); S3.hemi.color.set(0xc4d8ff); S3.hemi.groundColor.set(0x5a5068); K = kit(S3.THREE); ocean = sea(K, S3.scene);
  B = buttons(G, [{ id: "left", label: "◀", aria: T("left"), hold: true, alt: true }, { id: "down", label: "▼", aria: T("down"), hold: true, alt: true }, { id: "drop", label: "📦 " + T("drop"), tap: release }, { id: "up", label: "▲", aria: T("up"), hold: true, alt: true }, { id: "right", label: "▶", aria: T("right"), hold: true, alt: true }]);
  for (const id of ["left", "down", "up", "right"]) B.els[id].style.minWidth = "52px";
  B.show(false); h.show(false); down = keys({ " ": release }); touchFlying(S3.el); addEventListener("pointerdown", () => { audio(); ac && ac.resume(); });
  /* the flying instruments, with real units */
  science(G, (u) => { if (!live || !s) return null; const [vx, vy] = ground(L, s), w = windAt(L, s.t);
    return [
      { k: { en: "Altitude", es: "Altitud" }, v: u.dist(Math.max(0, s.alt) * METRE), f: { en: "height over sea", es: "altura sobre el mar" }, u: 1, why: { en: "Altitude is your height above sea level", es: "La altitud es tu altura sobre el nivel del mar" } },
      { k: { en: "Airspeed", es: "Vel. del aire" }, v: u.speed(air(s) * METRE), f: { en: "through the air", es: "respecto al aire" }, why: { en: "Airspeed: how fast air rushes past the wings. It holds you up", es: "El aire que pasa por las alas es lo que te sostiene" } },
      { k: { en: "Ground speed", es: "Vel. suelo" }, v: u.speed(Math.hypot(vx, vy) * METRE), f: { en: `wind ${u.speed(Math.hypot(...w) * METRE)}`, es: `viento ${u.speed(Math.hypot(...w) * METRE)}` }, why: { en: "Ground speed = airspeed plus the wind", es: "Velocidad sobre el suelo = velocidad del aire más el viento" } },
    ]; });
  G.lesson = (back) => skyStory(G, S3.THREE, back);
const menu = () => G.menu(start, { en: TX.en.intro, es: TX.es.intro });
  G.onLang = () => { B.els.drop.textContent = "📦 " + T("drop"); if (!live) menu(); };
  s = newFlight(LEVELS[0]); build(0); S3.run(update); menu();
  window.__g = { get s() { return s; }, start, update, release, LEVELS };
})();
