/* Cell Squad: you ARE an immune cell, flying forward inside a blood vessel. Germs come at you.
   Swallow the bare ones. Armoured ones (capsule) bounce off until B-cells have met them and made antibodies.
   Six lessons: first defence, capsules, memory, vaccine, mutation, outbreak. No fail state. sim.js (old board) is unused. */
import { lookAround } from "../../engine/pl-view.js?v=1";
import { loadThree } from "../../engine/game/assets.js?v=29";
import { createGame } from "../../engine/pl-kit.js?v=8";
import { createMusic } from "../../engine/pl-music.js?v=3";
import { createVoice } from "../../engine/pl-voice.js?v=5";
import { TIPS, STEPS, WORDS } from "./germs.js?v=2";
import { story3d } from "../../engine/pl-story3d.js?v=1";
import { scenes } from "./story.js?v=1";

const G = createGame({ id: "cell-squad", name: { en: "Cell Squad", es: "Escuadrón celular" }, levels: 6, theme: { bg: "#1a0610", sig: "#ff8aa8" }, help: {
  en: { title: "How to play", ok: "Got it", items: [["Goal", "Stop the germs before they pass you."], ["Do this", "Drag to steer into germs and swallow them. Slimy capsule? Touch it once to take a sample, then fire ANTIBODIES. High fever? Visit the doctor."], ["Tip", "The arrow points to the next germ."]] },
  es: { title: "Cómo se juega", ok: "Entendido", items: [["Objetivo", "Frena a los gérmenes antes de que pasen."], ["Qué hacer", "Arrastra para chocar con los gérmenes y tragarlos. ¿Cápsula viscosa? Tócalo para tomar una muestra y dispara ANTICUERPOS. ¿Mucha fiebre? Ve al médico."], ["Pista", "La flecha señala el siguiente germen."]] } } });
const music = createMusic(G, { root: 50, bpm: 112, scale: [0, 3, 5, 7, 10], prog: [[0, [0, 3, 7]]], vol: 0.5 });
const voice = createVoice(G, music);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
/* col, capsule, shape */
const GERM = { A: { c: 0x8bd13f, caps: false, sh: "rod" }, B: { c: 0xffc23a, caps: true, sh: "pair" }, C: { c: 0x3fd8c8, caps: true, sh: "chain" }, B2: { c: 0xff6a2a, caps: true, sh: "pair" } };
const SLIME = { B: 0x8dffc0, C: 0xd59bff, B2: 0xffa24a };
/* waves: [germ, how many to swallow]. vaccine: germ learnt from a harmless sample before it arrives */
const LEVELS = [
  { waves: [["A", 8]] },
  { waves: [["A", 3], ["B", 6]] },
  { waves: [["C", 4], ["A", 3], ["C", 8]] },
  { vacc: "B", waves: [["B", 6], ["C", 6]] },
  { vacc: "B", waves: [["B", 5], ["B2", 7]] },
  { vacc: "B", waves: [["A", 5], ["B", 5], ["C", 7], ["B2", 6]] }
];
const LEARN = 9, FEVER = 4;
const TX = {
  en: { intro: "You are a white blood cell. Fly through the bloodstream and stop the invaders.", fire: "ANTIBODIES", locked: "NO ANTIBODIES YET", learning: "B-CELLS LEARNING", germ: { A: "Salmonella", B: "Pneumococcus", C: "Strep A", B2: "Pneumococcus, new coat" },
    t: ["First defence", "Capsules", "Memory", "Vaccine", "Mutation", "Outbreak"],
    b: ["Fly into the germs to swallow them.", "These germs wear a slippery capsule. Touch one to take a sample.", "Your body remembers germs it has met. Watch the second wave.", "A vaccine is a harmless sample. Catch it before the germs arrive.", "Pneumococcus has about 100 capsule types. Old antibodies fit only their own.", "Everything at once. Use all you have learnt."],
    end: ["Macrophages swallow anything that does not belong. It is your fast, first defence.", "Antibodies stick to a germ's capsule so that your cells can grab and swallow it.", "The first response is slow. Immune memory makes the second one fast.", "A vaccine trains your immune system before the real germ arrives.", "A different capsule needs different antibodies. That is why vaccines cover many types and get updated.", "Fast general cells, trained antibodies and vaccines work as a team."],
    go: "Fly into the germ", sample: "Capsule! You bounced off. Sample taken", tag: "Press ANTIBODIES", eat: "Tagged! Now swallow it", wait: "Dodge while your B-cells learn", vac: "Catch the glowing VACCINE", learnt: (n) => `Antibodies ready: ${n}`, remember: "Memory! Antibodies ready at once", mutant: "A new capsule type! Old antibodies do not fit", escaped: "A germ got past", left: "to stop", past: "got past" },
  es: { intro: "Eres un glóbulo blanco. Vuela por la sangre y frena a los invasores.", fire: "ANTICUERPOS", locked: "AÚN SIN ANTICUERPOS", learning: "CÉLULAS B APRENDIENDO", germ: { A: "Salmonella", B: "Neumococo", C: "Estreptococo A", B2: "Neumococo, capa nueva" },
    t: ["Primera defensa", "Cápsulas", "Memoria", "Vacuna", "Mutación", "Brote"],
    b: ["Vuela hacia los gérmenes para tragarlos.", "Estos gérmenes llevan una cápsula resbaladiza. Toca uno para tomar muestra.", "Tu cuerpo recuerda los gérmenes que conoce. Mira la segunda oleada.", "Una vacuna es una muestra inofensiva. Atrápala antes de que lleguen.", "El neumococo tiene unos 100 tipos de cápsula. Cada anticuerpo encaja en uno.", "Todo a la vez. Usa lo aprendido."],
    end: ["Los macrófagos tragan todo lo que no es del cuerpo. Es tu primera defensa, rápida.", "Los anticuerpos se pegan a la cápsula para que tus células puedan atrapar el germen.", "La primera respuesta es lenta. La memoria inmunitaria hace rápida la segunda.", "Una vacuna entrena tu sistema inmunitario antes de que llegue el germen.", "Otra cápsula necesita otros anticuerpos. Por eso las vacunas cubren muchos tipos y se actualizan.", "Células rápidas, anticuerpos entrenados y vacunas trabajan en equipo."],
    go: "Vuela hacia el germen", sample: "¡Cápsula! Rebotaste. Muestra tomada", tag: "Pulsa ANTICUERPOS", eat: "¡Marcado! Ahora trágalo", wait: "Esquiva mientras aprenden tus células B", vac: "Atrapa la VACUNA brillante", learnt: (n) => `Anticuerpos listos: ${n}`, remember: "¡Memoria! Anticuerpos al instante", mutant: "¡Una cápsula nueva! Los anticuerpos viejos no encajan", escaped: "Se escapó un germen", left: "por frenar", past: "escaparon" }
};
const T = (k) => TX[G.lang][k];

let THREE, renderer, scene, camera, lin, S = null, running = false, keys = {}, drag = null, lights = {};
const uT = { value: 0 }, uBite = { value: 0 };
const css = document.createElement("style"); css.textContent = `
.cq-top{position:absolute;left:8px;right:8px;top:8px;z-index:6;pointer-events:none;color:#fff;font:600 12.5px/1.35 system-ui;background:rgba(36,6,20,.8);border:1px solid #ff8aa855;border-radius:16px;padding:8px 12px}.cq-top b{font:900 16px system-ui;color:#ff9fb6}.cq-row{display:flex;justify-content:space-between;gap:8px;font:800 13px system-ui;margin-top:4px}.cq-bar{height:9px;border-radius:6px;background:#ffffff22;overflow:hidden;margin-top:5px}.cq-bar i{display:block;height:100%;background:#ffd23f}
.cq-coach{position:absolute;left:12px;right:12px;bottom:110px;z-index:6;pointer-events:none;text-align:center;font:800 15px system-ui;color:#fff;background:rgba(36,6,20,.88);border:2px solid #ffd23f;border-radius:16px;padding:8px}.cq-coach:empty{display:none}
.cq-fire{position:absolute;left:50%;transform:translateX(-50%);bottom:14px;z-index:7;min-width:230px;height:82px;border-radius:41px;border:4px solid #fff;background:radial-gradient(circle at 40% 25%,#cfe6ff,#2f6be0);color:#06163a;font:900 18px system-ui;cursor:pointer;touch-action:none;user-select:none;box-shadow:0 8px 24px #0009}.cq-fire.off{filter:grayscale(1) brightness(.55);color:#fff}.cq-fire.ready{animation:cq-p .7s infinite alternate}@keyframes cq-p{to{box-shadow:0 0 34px 8px #ffd23f}}.cq-fire:active{transform:translateX(-50%) scale(.95)}
.cq-arrow{position:absolute;left:0;top:0;z-index:5;pointer-events:none;width:44px;height:44px;margin:-22px 0 0 -22px;font:900 32px/44px system-ui;text-align:center;color:#ffd23f;text-shadow:0 0 8px #000,0 0 14px #000}
.pl-cap{top:auto!important;bottom:168px}
.cq-tag{position:absolute;left:0;top:0;z-index:5;pointer-events:none;transform:translate(-50%,0);white-space:nowrap;text-align:center;font:800 12px/1.3 system-ui;color:#fff;background:rgba(20,4,14,.85);border:1px solid #ffffff66;border-radius:10px;padding:3px 8px}.cq-tag span{display:block;font-weight:600;color:#9dffd0}.cq-tag.bare span{color:#ffd6a0}
.cq-ask{position:absolute;right:10px;top:104px;z-index:7;min-height:44px;border-radius:22px;border:2px solid #7fb4ff;background:rgba(10,20,52,.9);color:#fff;font:800 13px system-ui;padding:0 14px;cursor:pointer}`; document.head.append(css);
const top = G.el("", "cq-top"), coach = G.el("", "cq-coach"), arrow = G.el("\u27A4", "cq-arrow"), fire = document.createElement("button"); fire.type = "button"; fire.className = "cq-fire";
const ask = document.createElement("button"); ask.type = "button"; ask.className = "cq-ask";
const tags = [0, 1, 2].map(() => G.el("", "cq-tag"));
G.stage.append(top, coach, arrow, fire, ask, ...tags);
const hudShow = (on) => { [top, coach, arrow, fire, ask].forEach((e) => (e.style.display = on ? "" : "none")); if (!on) { tags.forEach((e) => (e.style.display = "none")); closeCard(); } };
/* ---------- picture stories: the game waits while you watch ---------- */
let card = null; const queue = [];
function closeCard() { queue.length = 0; if (card) card.close(); card = null; }
function show(kind, id, o = {}) {
  if (card) return queue.push([kind, id, o]);
  const after = (fn) => () => { card = null; fn && fn(); const next = queue.shift(); if (next) show(...next); };
  const s = scenes({ makeGerm, makeMe, antibody, uT }, G.lang)[kind](id);
  card = story3d(G, { THREE, id: kind + (id || ""), ...s, ok: o.ok, done: after(o.done), bg: 0x2a0a1e });
}
const meet = (id) => show("meet", id, { ok: G.lang === "es" ? "¡A por ella!" : "Get it!" });
const why = () => show("why");
G.lesson = (back) => show("meet", "A", { done: () => show("why", null, { done: back }) });
/* very ill: the doctor visit and the antibiotic are shown, then they clear the germs. Never a fail */
const doctor = () => show("doctor", null, { ok: WORDS[G.lang].take, done: cure });
function cure() {
  if (!S) return; S.cured = 3.2; S.sincePast = 0; G.sfx.play("levelup"); G.toast(WORDS[G.lang].work, 3000);
  S.germs.filter((g) => !g.eaten).forEach((g) => { g.eaten = S.t; if (wave() && g.id === wave()[0]) S.got++; });
  for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.36, 10), std(i % 2 ? 0xffffff : 0xffd23f, { emissive: lin(i % 2 ? 0x446688 : 0x885500) })); m.position.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, 4 + Math.random() * 10); scene.add(m); S.pills.push(m); }
  paint();
}
ask.addEventListener("click", () => why());

/* ---------- materials and shapes ---------- */
const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: lin(c), roughness: 0.35, metalness: 0.08, ...o });
/* a living membrane: it wobbles, is see-through in the middle and glows at the rim */
function membrane(col, rim, opacity, wob, extra = {}) { const m = new THREE.MeshStandardMaterial({ color: lin(col), transparent: true, opacity, roughness: 0.18, metalness: 0.15, emissive: lin(col).multiplyScalar(0.18), depthWrite: false, ...extra });
  m.onBeforeCompile = (sh) => { sh.uniforms.uT = uT; sh.uniforms.uRim = { value: lin(rim) };
    sh.vertexShader = "uniform float uT;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n transformed += normalize(position) * (sin(position.x*3.1+uT*2.4)*sin(position.y*2.7+uT*1.9)*sin(position.z*3.3+uT*2.1)) * ${wob.toFixed(3)};`);
    sh.fragmentShader = "uniform vec3 uRim;\n" + sh.fragmentShader.replace("#include <dithering_fragment>", `#include <dithering_fragment>\n float fr = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.2); gl_FragColor.rgb += uRim * fr * 1.2; gl_FragColor.a = clamp(gl_FragColor.a + fr * 0.65, 0.0, 1.0);`); };
  return m; }
function makeMe() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const skin = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 5), membrane(0xcfd8ff, 0x9fc4ff, 0.42, 0.14)); body.add(skin); skin.renderOrder = 3;
  const nuc = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.24, 16, 24, Math.PI * 1.35), std(0x6b4fd0, { emissive: lin(0x25105a) })); nuc.rotation.set(0.5, 0.3, 1); body.add(nuc);
  for (let i = 0; i < 46; i++) { const p = new THREE.Vector3().randomDirection ? new THREE.Vector3().randomDirection() : new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(); const d = new THREE.Mesh(new THREE.SphereGeometry(0.05 + Math.random() * 0.06, 8, 6), std(i % 3 ? 0xffb6d0 : 0x9ff0ff, { emissive: lin(0x442233) })); d.position.copy(p.multiplyScalar(0.4 + Math.random() * 0.55)); body.add(d); }
  const pods = [...Array(7)].map((_, i) => { const a = (i / 7) * 6.283, h = new THREE.Group(), tube = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.3, 1, 10, 1, true), membrane(0xcfd8ff, 0x9fc4ff, 0.4, 0.05)); tube.position.y = 0.5; h.add(tube); h.userData.dir = new THREE.Vector3(Math.cos(a), Math.sin(a), -0.55).normalize(); h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), h.userData.dir); h.position.copy(h.userData.dir).multiplyScalar(0.8); body.add(h); return h; });
  g.userData = { body, pods }; return g; }
function capsuleShape(r, len, mat) { const g = new THREE.Group(), c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 18, 1, true), mat); c.rotation.z = Math.PI / 2; g.add(c); [-1, 1].forEach((s) => { const e = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), mat); e.position.x = s * len / 2; g.add(e); }); return g; }
function makeGerm(id) {
  const d = GERM[id], g = new THREE.Group(), mat = std(d.c, { roughness: 0.55, emissive: lin(d.c).multiplyScalar(0.16) }), dark = std(d.c, { emissive: lin(d.c).multiplyScalar(0.4) }), inner = new THREE.Group(); g.add(inner);
  const bumps = (cx, r, n) => { for (let i = 0; i < n; i++) { const a = i * 2.4, b = Math.acos(1 - 2 * (i + 0.5) / n), m = new THREE.Mesh(new THREE.SphereGeometry(r * 0.13, 8, 6), dark); m.position.set(cx + r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a)); inner.add(m); } };
  if (d.sh === "rod") { inner.add(capsuleShape(0.36, 0.8, mat)); g.userData.tails = [0, 1, 2].map((k) => { const pts = [...Array(9)].map((_, i) => new THREE.Vector3(-0.75 - i * 0.2, Math.sin(i + k * 2) * 0.14, (k - 1) * 0.12 * i)); const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.028, 5), dark); inner.add(t); return t; }); }
  else if (d.sh === "pair") { [-0.34, 0.34].forEach((x) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 18), mat); s.position.x = x; inner.add(s); bumps(x, 0.46, 18); }); }
  else if (d.sh === "chain") { for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), mat); s.position.set((i - 1.5) * 0.45, Math.sin(i * 1.6) * 0.16, 0); inner.add(s); bumps(s.position.x, 0.31, 8); } }
  else { inner.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 2), mat)); for (let i = 0; i < 26; i++) { const a = i * 2.4, b = Math.acos(1 - 2 * (i + 0.5) / 26), v = new THREE.Vector3(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)), c = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42, 7), dark); c.position.copy(v).multiplyScalar(0.78); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v); inner.add(c); } }
  if (d.caps) { const col = SLIME[id], cap = new THREE.Mesh(new THREE.IcosahedronGeometry(1.14, 5), membrane(col, col, 0.3, 0.17)); cap.renderOrder = 2; g.add(cap); g.userData.cap = cap;
    const goo = membrane(col, 0xffffff, 0.55, 0.04); for (let i = 0; i < 16; i++) { const v = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), o = new THREE.Mesh(new THREE.SphereGeometry(0.1 + Math.random() * 0.16, 12, 9), goo); o.position.copy(v).multiplyScalar(1.12); g.add(o); }
    for (let i = 0; i < 9; i++) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.2 - i * 0.017, 10, 8), goo), k = i % 3; o.position.set((k - 1) * 0.5, -0.35 - (i % 2) * 0.2, -1.2 - Math.floor(i / 3) * 0.42); g.add(o); } }
  else for (let i = 0; i < 34; i++) { const v = new THREE.Vector3((Math.random() - 0.5) * 1.8, Math.random() - 0.5, Math.random() - 0.5).normalize(), h = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 4), dark); h.position.set(v.x * 0.62, v.y * 0.46, v.z * 0.46); h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v); inner.add(h); }
  g.userData.inner = inner; return g; }
function antibody() { const g = new THREE.Group(), m = std(0x7fb4ff, { emissive: lin(0x2a6aff), emissiveIntensity: 0.8 }); const bar = (x, y, rz, len) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, len, 8), m); b.position.set(x, y, 0); b.rotation.z = rz; g.add(b); }; bar(0, -0.16, 0, 0.34); bar(-0.13, 0.12, 0.7, 0.36); bar(0.13, 0.12, -0.7, 0.36); [-0.26, 0.26].forEach((x) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), m); s.position.set(x, 0.26, 0); g.add(s); }); return g; }
function redCell() { const pts = []; for (let i = 0; i <= 20; i++) { const t = -Math.PI / 2 + (Math.PI * i) / 20, x = Math.cos(t), y = Math.sin(t) * (0.12 + 0.3 * x * x - 0.14 * Math.pow(x, 6)) * 1.5; pts.push(new THREE.Vector2(Math.max(0.001, x), y)); } const g = new THREE.LatheGeometry(pts, 24); g.computeVertexNormals(); return g; }
function makeVessel() {
  const wall = canvasTex(512, 512, (x) => { x.fillStyle = "#8f1f3c"; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 300; i++) { const px = Math.random() * 512, py = Math.random() * 512, r = 10 + Math.random() * 34, gr = x.createRadialGradient(px, py, 2, px, py, r); const c = Math.random() < 0.5 ? "255,110,130" : "60,5,25"; gr.addColorStop(0, `rgba(${c},.4)`); gr.addColorStop(1, `rgba(${c},0)`); x.fillStyle = gr; x.fillRect(px - r, py - r, r * 2, r * 2); }
    /* the flat lining cells of a real vessel, long along the flow, each with its nucleus */
    for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) { const cx = col * 64 + (row % 2) * 32, cy = row * 64 + 32; [0, 512].forEach((o) => { x.strokeStyle = "rgba(255,170,180,.34)"; x.lineWidth = 2.5; x.beginPath(); x.ellipse((cx % 512) - o, cy, 27, 40, 0, 0, 7); x.stroke(); x.fillStyle = "rgba(70,0,40,.5)"; x.beginPath(); x.ellipse((cx % 512) - o, cy, 7, 13, 0, 0, 7); x.fill(); }); } });
  wall.wrapS = wall.wrapT = THREE.RepeatWrapping; wall.repeat.set(3, 9);
  const len = 130, geo = new THREE.CylinderGeometry(7.4, 7.4, len, 48, 130, true); geo.rotateX(Math.PI / 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(y, x), k = 1 + Math.sin(z * 0.97) * 0.035 + Math.sin(a * 6 + z * 0.35) * 0.04 - Math.pow(Math.max(0, Math.sin(z * 0.29)), 12) * 0.09; p.setXY(i, x * k, y * k); } geo.computeVertexNormals();
  const tube = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: wall, side: THREE.BackSide, roughness: 0.4, metalness: 0.1, emissive: lin(0x2a0512) })); tube.position.z = -len / 2 + 14; scene.add(tube);
  const reds = new THREE.InstancedMesh(redCell(), std(0xd81f38, { roughness: 0.42, emissive: lin(0x3a0410) }), 70); reds.frustumCulled = false; scene.add(reds);
  const bits = [...Array(70)].map(() => ({ a: Math.random() * 6.283, r: 3.6 + Math.random() * 2.8, z: -Math.random() * 90, s: 0.45 + Math.random() * 0.45, p: Math.random() * 6 }));
  const n = 500, sp = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = Math.random() * 6.5; sp.set([Math.cos(a) * r, Math.sin(a) * r, -Math.random() * 70], i * 3); } const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const dust = new THREE.Points(sg, new THREE.PointsMaterial({ map: canvasTex(32, 32, (x) => { const gr = x.createRadialGradient(16, 16, 0, 16, 16, 15); gr.addColorStop(0, "#ffd9e0"); gr.addColorStop(1, "rgba(255,200,210,0)"); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); }), size: 0.14, transparent: true, depthWrite: false })); dust.frustumCulled = false; scene.add(dust);
  return { tube, wall, reds, bits, dust }; }

/* ---------- a mission ---------- */
let vessel = null;
function clear() { if (!S) return; [...S.germs, ...S.shots].forEach((o) => scene.remove(o.m)); S.pills.forEach((m) => scene.remove(m)); S.vacc && scene.remove(S.vacc); scene.remove(S.me); }
function startLevel(i) {
  G.closeScreen(); closeCard(); clear(); const L = LEVELS[i];
  S = { i, L, x: 0, y: 0, tx: 0, ty: 0, t: 0, wave: 0, got: 0, past: 0, germs: [], shots: [], known: new Set(), met: new Set(), learning: {}, spawnAt: L.vacc ? 6 : 2, over: false, cool: 0, bite: 0, me: makeMe(), vacc: null, note: "", noteT: 0, pills: [], cured: 0, sincePast: 0, seen: new Set(), told: false, tip: 0 };
  scene.add(S.me);
  if (L.vacc) { const v = makeGerm(L.vacc); v.traverse((o) => { if (o.material && !o.userData.kept) { o.material = std(0xffffff, { emissive: lin(0x44ccff), emissiveIntensity: 1.6, fog: false }); } }); v.scale.setScalar(1.25); v.position.set(2, -1, -34); scene.add(v); S.vacc = v; }
  running = true; hudShow(true); music.start(); voice.speak("q" + i, true); G.toast(`<b>${T("t")[i]}</b><br>${T("b")[i]}`, 4600); paint(); frame.l = 0; requestAnimationFrame(frame);
}
const wave = () => S.L.waves[S.wave];
function note(txt, ms = 2) { S.note = txt; S.noteT = ms; }
function paint() { if (!S) return; const w = wave(); if (!w) return; const [id, n] = w, l = Object.keys(S.learning)[0];
  top.innerHTML = `<b>${T("t")[S.i]}</b><div class="cq-row"><span>${n - S.got} ${T("left")}: ${T("germ")[id]}</span><span>\uD83C\uDF21 ${(37 + Math.min(2.8, S.sincePast * 0.5)).toFixed(1)} \u00B0C \u00B7 ${S.past} ${T("past")}</span></div>${l ? `<div class="cq-row"><span>${STEPS[G.lang][Math.min(2, Math.floor((S.learning[l] / LEARN) * 3))]}</span></div><div class="cq-bar"><i style="width:${(S.learning[l] / LEARN) * 100}%"></i></div>` : ""}`; }
function learnt(id, fast) { delete S.learning[id]; S.known.add(id); G.sfx.play("levelup"); G.toast(fast ? T("remember") : T("learnt")(T("germ")[id]), 2200); paint(); }
function spawn(id) { const m = makeGerm(id), a = Math.random() * 6.283, r = 0.8 + Math.random() * 2.2; m.position.set(Math.cos(a) * r, Math.sin(a) * r, -48 - Math.random() * 6); scene.add(m); S.germs.push({ id, m, tag: false, eaten: 0, bounced: 0, p: Math.random() * 6 }); if (!S.seen.has(id)) { S.seen.add(id); meet(id); } }
function shoot() {
  if (!running || !S || S.over || S.cool > 0) return;
  const t = S.germs.filter((g) => GERM[g.id].caps && !g.tag && !g.eaten && S.known.has(g.id) && g.m.position.z < 0 && g.m.position.z > -40).sort((a, b) => b.m.position.z - a.m.position.z)[0];
  if (!t) { const unknown = S.germs.find((g) => GERM[g.id].caps && !S.known.has(g.id)); note(unknown ? (S.learning[unknown.id] !== undefined ? T("wait") : T("go")) : T("go")); G.sfx.play("click"); return; }
  S.cool = 0.35; G.sfx.play("whoosh"); [-0.5, 0, 0.5].forEach((o) => { const m = antibody(); m.position.set(S.x + o, S.y, -1); scene.add(m); S.shots.push({ m, t, o }); });
}
function bump(g) {
  const d = GERM[g.id];
  if (!d.caps || g.tag) { g.eaten = S.t; S.got++; S.bite = 1; G.sfx.play("coin"); navigator.vibrate && navigator.vibrate(25); G.fact(d.caps ? (G.lang === "es" ? "Anticuerpos permiten atraparlo" : "Antibodies let you grab it") : G.lang === "es" ? "Macrófago traga gérmenes" : "Macrophages swallow germs", "eat" + d.caps); paint(); return; }
  if (g.bounced > S.t) return; g.bounced = S.t + 1.2; g.m.position.z -= 7; G.sfx.play("thud"); S.bite = -0.6;
  if (S.known.has(g.id)) { note(T("tag")); return; }
  G.toast(T("sample"), 2000); if (!S.told) { S.told = true; why(); } if (S.learning[g.id] === undefined) { S.learning[g.id] = 0; if (g.id === "B2" && S.known.has("B")) G.toast(T("mutant"), 2600); }
  paint();
}
function finish() { S.over = true; const i = S.i, stars = S.past <= 1 ? 3 : S.past <= 4 ? 2 : 1; G.sfx.play("win"); setTimeout(() => { running = false; hudShow(false); voice.speak("x" + i, true); G.win(i, stars, T("end")[i], startLevel); }, 1400); }

const dum = () => dum.o || (dum.o = new THREE.Object3D());
function update(dt) {
  if (!S) return; S.t += dt; uT.value += dt * (still ? 0.3 : 1);
  const speed = 7; S.cool -= dt; S.noteT -= dt;
  const kx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), ky = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0);
  S.tx += kx * dt * 6; S.ty += ky * dt * 6; const len = Math.hypot(S.tx, S.ty); if (len > 3.8) { S.tx *= 3.8 / len; S.ty *= 3.8 / len; }
  S.x += (S.tx - S.x) * Math.min(1, dt * 7); S.y += (S.ty - S.y) * Math.min(1, dt * 7);
  /* my cell: it stretches its feet towards the nearest germ and gulps */
  S.bite += -S.bite * Math.min(1, dt * 5); const me = S.me; me.position.set(S.x, S.y, 0); me.userData.body.scale.setScalar(0.72 + S.bite * 0.18); me.rotation.set((S.ty - S.y) * 0.25, -(S.tx - S.x) * 0.25, Math.sin(S.t * 1.4) * 0.06);
  const near = S.germs.filter((g) => !g.eaten && g.m.position.z < 1).sort((a, b) => b.m.position.z - a.m.position.z)[0];
  me.userData.pods.forEach((h, k) => { const dir = h.userData.dir, toward = near ? Math.max(0, dir.dot(near.m.position.clone().sub(me.position).normalize())) * Math.max(0, 1 + near.m.position.z / 14) : 0; h.scale.set(1, 0.45 + Math.sin(S.t * 3 + k * 1.7) * 0.12 + toward * 1.1, 1); });
  /* learning takes time the first time */
  for (const id of Object.keys(S.learning)) { S.learning[id] += dt; if (S.learning[id] >= LEARN) { S.met.add(id); learnt(id, false); } }
  if (Object.keys(S.learning).length) paint();
  /* vaccine */
  if (S.vacc) { const v = S.vacc; v.position.z += speed * 0.55 * dt; v.rotation.y += dt * 1.5; if (v.position.z > -1.6 && Math.hypot(v.position.x - S.x, v.position.y - S.y) < 1.9) { scene.remove(v); S.vacc = null; S.spawnAt = S.t + 1.5; learnt(S.L.vacc, false); G.fact(G.lang === "es" ? "La vacuna entrena sin enfermar" : "Vaccines train without illness", "vac"); } else if (v.position.z > 4) v.position.set((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4, -34); }
  /* germs */
  const w = wave();
  if (w && !S.over && !S.vacc && S.t >= S.spawnAt && S.germs.filter((g) => !g.eaten).length < Math.min(4, w[1] - S.got)) { spawn(w[0]); S.spawnAt = S.t + 1.5; }
  if (w && !S.over && S.got >= w[1]) { S.wave++; S.got = 0; const nx = wave(); if (!nx) finish(); else { S.spawnAt = S.t + 2.5; const id = nx[0]; if (GERM[id].caps && S.known.has(id)) G.toast(T("remember"), 2400); else G.toast(T("germ")[id], 2000); } paint(); }
  for (let k = S.germs.length - 1; k >= 0; k--) {
    const g = S.germs[k], m = g.m;
    if (g.eaten) { const a = S.t - g.eaten; m.position.lerp(me.position, Math.min(1, dt * 14)); m.scale.multiplyScalar(Math.max(0, 1 - dt * 6)); if (a > 0.5) { scene.remove(m); S.germs.splice(k, 1); } continue; }
    m.position.z += speed * (g.id === "A" ? 1 : 0.85) * dt; m.position.x += Math.sin(S.t * 1.3 + g.p) * dt * 0.6; m.position.y += Math.cos(S.t * 1.1 + g.p) * dt * 0.6;
    m.userData.inner.rotation.y = Math.sin(S.t + g.p) * 0.7 + (g.id === "A" ? Math.PI / 2 : 0); m.userData.inner.rotation.z = Math.sin(S.t * 0.7 + g.p) * 0.4; if (m.userData.tails) m.userData.tails.forEach((t, j) => (t.rotation.x = Math.sin(S.t * 14 + j * 2) * 0.35));
    if (Math.abs(m.position.z) < 1.2 && Math.hypot(m.position.x - S.x, m.position.y - S.y) < 1.6) bump(g);
    else if (m.position.z > 5) { scene.remove(m); S.germs.splice(k, 1); S.past++; S.sincePast++; G.toast(T("escaped"), 1200); paint(); if (S.sincePast === FEVER) doctor(); }
  }
  /* antibodies home in and stick */
  for (let k = S.shots.length - 1; k >= 0; k--) { const s = S.shots[k], to = s.t.m.position.clone().add(new THREE.Vector3(s.o, 0, 0)); const d = to.distanceTo(s.m.position); s.m.rotation.z += dt * 9;
    if (s.t.eaten || !S.germs.includes(s.t)) { scene.remove(s.m); S.shots.splice(k, 1); continue; }
    if (d < 0.6) { scene.remove(s.m); S.shots.splice(k, 1); if (!s.t.tag) { s.t.tag = true; G.sfx.play("pickup"); [0, 1, 2, 3, 4].forEach((j) => { const a = antibody(), an = (j / 5) * 6.283; a.position.set(Math.cos(an) * 1.15, Math.sin(an) * 1.15, 0.2); a.rotation.z = an + Math.PI / 2; s.t.m.add(a); }); if (s.t.m.userData.cap) s.t.m.userData.cap.material.color.copy(lin(0x3f7cff)); } continue; }
    s.m.position.add(to.sub(s.m.position).normalize().multiplyScalar(Math.min(d, 34 * dt))); }
  /* the river of blood */
  const V = vessel, o = dum(); V.wall.offset.y = (S.t * speed * 9 / 130) % 1;
  V.bits.forEach((b, k) => { b.z += speed * 1.15 * dt; if (b.z > 10) b.z -= 90; o.position.set(Math.cos(b.a) * b.r, Math.sin(b.a) * b.r, b.z); o.rotation.set(b.p + S.t * 0.6, b.p * 2 + S.t * 0.4, b.a); o.scale.setScalar(b.s); o.updateMatrix(); V.reds.setMatrixAt(k, o.matrix); }); V.reds.instanceMatrix.needsUpdate = true;
  const a = V.dust.geometry.attributes.position; for (let k = 0; k < a.count; k++) { let z = a.getZ(k) + speed * 1.8 * dt; if (z > 8) z -= 78; a.setZ(k, z); } a.needsUpdate = true;
  /* antibiotic capsules streaming down the vessel */
  S.cured -= dt; for (let k = S.pills.length - 1; k >= 0; k--) { const m = S.pills[k]; m.position.z -= 16 * dt; m.rotation.x += dt * 5; m.rotation.z += dt * 3; if (m.position.z < -45) { scene.remove(m); S.pills.splice(k, 1); } }
  /* camera just behind and above my cell */
  camera.position.x += (S.x * 0.72 - camera.position.x) * Math.min(1, dt * 5); camera.position.y += (S.y * 0.72 + 2.5 - camera.position.y) * Math.min(1, dt * 5); camera.position.z = camera.aspect < 0.8 ? 7.4 : 6.2; camera.lookAt(S.x * 0.45, S.y * 0.45 - 0.2, -9);
  lights.near.position.set(S.x + 2, S.y + 2, 3); lights.far.position.set(0, 0, -22);
  guide(near);
}
function guide(near) {
  /* name tags on the closest germs */
  const list = S.germs.filter((g) => !g.eaten && g.m.position.z < 0 && g.m.position.z > -30).sort((a, b) => b.m.position.z - a.m.position.z), vw = G.stage.clientWidth, vh = G.stage.clientHeight;
  tags.forEach((el, i) => { const g = list[i]; if (!g) return (el.style.display = "none"); const p = g.m.position.clone(); p.y -= 1.35; p.project(camera); const caps = GERM[g.id].caps; el.style.display = "block"; el.classList.toggle("bare", !caps); el.innerHTML = `${T("germ")[g.id]}<span>${caps ? WORDS[G.lang].slime : WORDS[G.lang].bare}</span>`; el.style.left = Math.max(70, Math.min(vw - 70, (p.x * 0.5 + 0.5) * vw)) + "px"; el.style.top = Math.max(150, Math.min(vh - 190, (-p.y * 0.5 + 0.5) * vh)) + "px"; });
  ask.style.display = S.i === 0 ? "none" : ""; if (ask.textContent !== WORDS[G.lang].ask) ask.textContent = WORDS[G.lang].ask;
  const w = wave(), ready = S.germs.some((g) => GERM[g.id].caps && !g.tag && !g.eaten && S.known.has(g.id) && g.m.position.z > -40);
  const lrn = Object.keys(S.learning)[0];
  fire.textContent = ready || (w && GERM[w[0]].caps && S.known.has(w[0])) ? T("fire") : lrn ? T("learning") : T("locked"); fire.style.display = S.i === 0 ? "none" : "";
  fire.classList.toggle("off", !(w && S.known.has(w[0]))); fire.classList.toggle("ready", ready);
  let text = "", target = near;
  if (S.over) target = null;
  else if (S.vacc) { text = T("vac"); target = { m: S.vacc }; }
  else if (S.noteT > 0) text = S.note;
  else if (near && GERM[near.id].caps && !near.tag && S.known.has(near.id)) text = T("tag");
  else if (near && near.tag) text = TIPS[G.lang][Math.floor(S.t / 4) % TIPS[G.lang].length];
  else if (near && GERM[near.id].caps && lrn === near.id) { text = T("wait"); target = null; }
  else if (near) text = `${T("go")}${GERM[near.id].caps ? " (" + T("germ")[near.id] + ")" : ""}`;
  coach.textContent = text;
  if (!target) { arrow.style.display = "none"; return; }
  const v = target.m.position.clone().project(camera), W = G.stage.clientWidth, H = G.stage.clientHeight; arrow.style.display = v.z < 1 ? "block" : "none";
  arrow.style.transform = `translate(${Math.max(24, Math.min(W - 24, (v.x * 0.5 + 0.5) * W))}px,${Math.max(110, (-v.y * 0.5 + 0.5) * H - 52 + Math.sin(S.t * 6) * 5)}px) rotate(90deg)`;
}

/* ---------- start ---------- */
function frame(t) { if (!running) return; requestAnimationFrame(frame); const dt = Math.max(0, Math.min(0.05, (t - (frame.l || t)) / 1000)); frame.l = t; if (card) return; update(dt); renderer.render(scene, camera); }
fire.addEventListener("pointerdown", (e) => { e.preventDefault(); shoot(); }); fire.addEventListener("keydown", (e) => { if (e.key === "Enter") shoot(); });
addEventListener("keydown", (e) => { keys[e.key.toLowerCase()] = 1; if (running && e.key === " ") { e.preventDefault(); shoot(); } }); addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = 0));
(async () => {
  THREE = await loadThree(); try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { G.screen("<h2>3D</h2><p>WebGL is needed for this game.</p>"); return; }
  lin = (hex) => new THREE.Color(hex).convertSRGBToLinear();
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); renderer.outputEncoding = THREE.sRGBEncoding;
  const cv = renderer.domElement; cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;touch-action:none"; G.stage.prepend(cv), lookAround(G, renderer);
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x2a0614); scene.fog = new THREE.Fog(0x2a0614, 9, 52); camera = new THREE.PerspectiveCamera(70, 1, 0.1, 200);
  lights.near = new THREE.PointLight(0xffe8f0, 0.9, 24, 1.4); lights.far = new THREE.PointLight(0xff7a90, 1.1, 40, 1.3); const key = new THREE.DirectionalLight(0xfff0f4, 0.55); key.position.set(3, 6, 4);
  scene.add(new THREE.HemisphereLight(0xffc4d4, 0x3a0a1a, 0.6), key, lights.near, lights.far);
  vessel = makeVessel();
  const rs = () => { const r = G.stage.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.fov = camera.aspect < 0.8 ? 74 : 60; camera.updateProjectionMatrix(); }; new ResizeObserver(rs).observe(G.stage); rs();
  cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  cv.addEventListener("pointermove", (e) => { if (!drag || drag.id !== e.pointerId || !S) return; const k = 11 / Math.max(280, cv.clientWidth); S.tx += (e.clientX - drag.x) * k; S.ty -= (e.clientY - drag.y) * k; drag.x = e.clientX; drag.y = e.clientY; });
  ["pointerup", "pointercancel"].forEach((n) => cv.addEventListener(n, () => (drag = null)));
  const menu = () => { running = false; clear(); S = null; hudShow(false); G.menu(startLevel, { en: TX.en.intro, es: TX.es.intro }); };
  G.onLang = menu; menu();
  window.__cs = { get S() { return S; }, get card() { return card; }, doctor, startLevel, update, shoot, render: () => renderer.render(scene, camera), LEVELS };
})();
