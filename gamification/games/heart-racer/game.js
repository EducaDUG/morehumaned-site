/* Heart Racer: you ARE a red blood cell. One continuous flight: vena cava, right atrium, tricuspid valve, right ventricle,
   pulmonary valve and artery, lung capillaries (load oxygen), pulmonary vein, left atrium, mitral valve, left ventricle,
   aortic valve, aorta, then the capillaries of the brain, a muscle or the gut (deliver oxygen). Valves open and close with the
   heartbeat, as they really do: the two inlet valves while the heart fills, the two outlet valves while it squeezes.
   A living heart diagram shows where you are, and doubles as an atlas you can travel from. No quiz, no fail state. */
import { intro } from "../../engine/pl-intro.js?v=2";
import { lookAround } from "../../engine/pl-view.js?v=1";
import { loadThree } from "../../engine/game/assets.js?v=29";
import { createGame } from "../../engine/pl-kit.js?v=8";
import { science } from "../../engine/pl-science.js?v=1";
import { createMusic } from "../../engine/pl-music.js?v=2";
import { createVoice } from "../../engine/pl-voice.js?v=5";
import { ORDER, PARTS, diagram, mark } from "./atlas.js?v=2";
import { heartStory } from "./story.js?v=1";
import { firstTime } from "../../engine/pl-story3d.js?v=1";

const G = createGame({ id: "heart-racer", name: { en: "Heart Racer", es: "Carrera cardíaca" }, levels: 6, theme: { bg: "#1a050c", sig: "#ff5a72" } });
const music = createMusic(G, { root: 45, bpm: 110, vol: 0.45, reverb: 0.4, scale: [0, 2, 3, 5, 7, 8, 10], prog: [[0, [0, 3, 7]], [-4, [0, 4, 7]], [-2, [0, 4, 7]], [-5, [0, 3, 7]]], pad: 0.04, bass: 0.13, arp: { p: 0.6, every: 2, pattern: [0, 2, 1, 3, 2, 4], vol: 0.035 }, hat: 0.012 });
const voice = createVoice(G, music);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TX = {
  en: { go: "Jump into the blood", intro: "You are a red blood cell. Fly through the heart, fill up with oxygen in the lungs and deliver it to the body. Drag to steer. Press SURGE to dash.", surge: "SURGE", map: "Heart map", open: "OPEN", shut: "SHUT", wait: "Valve shut. It opens with the next beat.", perfect: "PERFECT BEAT!", o2: "Oxygen", del: "Delivered", bpm: "beats a minute", travel: "Fly there", close: "Back", hit: "Bumped a clot!", full: "Full of oxygen! Bright red.", empty: "Nothing left to give. Back to the lungs.", pick: "Fly into a ring to choose where to go", brain: "Brain", muscle: "Muscle", gut: "Gut", needs: "needs oxygen!", gave: "Oxygen delivered", atlasHint: "Tap any part to learn it. Then fly there.", loop: "Loop",
    lv: [["First heartbeat", "Ride one full loop. Watch the map."], ["On the beat", "Surge through the valves while they are open. Score 3 perfect beats."], ["Oxygen run", "Collect oxygen in the lungs and deliver 3 to the body."], ["Feed the body", "Two loops. Take oxygen to the organ that asks for it."], ["Sprint", "Exercise! The heart beats much faster. Two loops."], ["Clear the pipes", "Clots and fatty plaque block the way. Dodge them for two loops."]],
    end: ["One loop: body, right heart, lungs, left heart, body.", "Inlet valves open while the heart fills. Outlet valves open while it squeezes.", "Blood loads oxygen in the lungs and unloads it in the body's capillaries.", "The aorta branches so that every organ gets fresh blood.", "During exercise the heart beats faster to deliver oxygen sooner.", "Fatty plaque and clots narrow arteries. Active, healthy living helps keep them clear."] },
  es: { go: "Saltar a la sangre", intro: "Eres un glóbulo rojo. Vuela por el corazón, llénate de oxígeno en los pulmones y repártelo por el cuerpo. Arrastra para dirigir. Pulsa IMPULSO para acelerar.", surge: "IMPULSO", map: "Mapa", open: "ABIERTA", shut: "CERRADA", wait: "Válvula cerrada. Se abre con el próximo latido.", perfect: "¡LATIDO PERFECTO!", o2: "Oxígeno", del: "Entregado", bpm: "latidos por minuto", travel: "Volar ahí", close: "Volver", hit: "¡Chocaste con un coágulo!", full: "¡Lleno de oxígeno! Rojo brillante.", empty: "No queda nada que dar. A los pulmones.", pick: "Entra en un aro para elegir destino", brain: "Cerebro", muscle: "Músculo", gut: "Intestino", needs: "¡necesita oxígeno!", gave: "Oxígeno entregado", atlasHint: "Toca una parte para aprenderla. Luego vuela allí.", loop: "Vuelta",
    lv: [["Primer latido", "Da una vuelta completa. Mira el mapa."], ["Al compás", "Cruza las válvulas abiertas con IMPULSO. Logra 3 latidos perfectos."], ["Ruta del oxígeno", "Recoge oxígeno en los pulmones y entrega 3 al cuerpo."], ["Alimenta el cuerpo", "Dos vueltas. Lleva oxígeno al órgano que lo pida."], ["Carrera", "¡Ejercicio! El corazón late mucho más rápido. Dos vueltas."], ["Limpia las tuberías", "Coágulos y placa de grasa bloquean. Esquívalos dos vueltas."]],
    end: ["Una vuelta: cuerpo, corazón derecho, pulmones, corazón izquierdo, cuerpo.", "Las válvulas de entrada se abren al llenarse el corazón. Las de salida, al apretar.", "La sangre carga oxígeno en los pulmones y lo descarga en los capilares.", "La aorta se ramifica para que cada órgano reciba sangre fresca.", "Con ejercicio el corazón late más rápido y lleva oxígeno antes.", "La placa de grasa y los coágulos estrechan las arterias. La vida activa ayuda a evitarlos."] }
};
const T = (k) => TX[G.lang][k];
const part = (id) => PARTS[id][G.lang];
/* per part: length, tunnel radius, wall colour, fog colour */
const SEG = { vena: [55, 3.6, 0x3b4a9a, 0x0b0f2c], ra: [30, 7.2, 0x54488f, 0x130d2b], tv: [10, 3.4, 0x6a4a86, 0x160d26], rv: [32, 7.0, 0x5c3f82, 0x140a22], pv: [10, 3.2, 0x6a4a86, 0x160d26], pa: [40, 3.4, 0x45509e, 0x0d1030], lungs: [75, 3.0, 0xa1609a, 0x2a1638], pvein: [40, 3.4, 0xb23a48, 0x2a0810], la: [30, 7.2, 0xb8384a, 0x2c070e], mv: [10, 3.4, 0xc25560, 0x2c070e], lv: [34, 6.4, 0xa8202f, 0x26040a], av: [10, 3.2, 0xc25560, 0x2c070e], aorta: [55, 4.2, 0xc0303c, 0x2a060c], organs: [70, 2.7, 0xa8486f, 0x22081a] };
const START = {}; let LOOP = 0; ORDER.forEach((id) => { START[id] = LOOP; LOOP += SEG[id][0]; });
const VALVES = { tv: { flaps: 3, inlet: true }, pv: { flaps: 3, inlet: false }, mv: { flaps: 2, inlet: true }, av: { flaps: 3, inlet: false } };
const LEVELS = [
  { loops: 1, speed: 9, bpm: 60, clots: 0 }, { loops: 1, speed: 10, bpm: 62, clots: 0, perfect: 3 }, { loops: 1, speed: 11, bpm: 70, clots: 0, deliver: 3 },
  { loops: 2, speed: 13, bpm: 75, clots: 0, order: true, deliver: 4 }, { loops: 2, speed: 17, bpm: 130, clots: 0, deliver: 4 }, { loops: 2, speed: 14, bpm: 80, clots: 1, deliver: 4 }
];
const ORG = { brain: { c: 0xd98ac8, at: [0, 0.55] }, muscle: { c: 0xd4545e, at: [-0.55, -0.3] }, gut: { c: 0xd9a36a, at: [0.55, -0.3] } };

let THREE, renderer, scene, camera, running = false, S = null, lin, wallTex, keys = {}, drag = null;
const css = document.createElement("style"); css.textContent = `
.hr-map{position:absolute;right:8px;top:8px;width:118px;z-index:8;background:rgba(20,4,10,.82);border:2px solid #ff8d9c;border-radius:14px;padding:4px;cursor:pointer}.hr-map span{display:block;text-align:center;font:800 11px system-ui;color:#ffd4da}
.hr-dia{width:100%;display:block}.hr-dia .hr-room{opacity:.45;stroke:#fff;stroke-opacity:.35;stroke-width:2}.hr-dia .hr-vessel{fill:none;stroke-linecap:round;opacity:.45}.hr-dia .hr-flap{fill:none;stroke:#fff;stroke-width:3;opacity:.6}
.hr-dia .hr-room.on,.hr-dia .hr-vessel.on{opacity:1;filter:drop-shadow(0 0 7px #fff)}.hr-dia .hr-flap.on{opacity:1;stroke:#ffe25a;stroke-width:5}.hr-dia text{fill:#fff;font:700 13px system-ui;paint-order:stroke;stroke:#1a050c;stroke-width:4px}.hr-dia text.on{fill:#ffe25a;font-weight:900}
.hr-dot{fill:#ffe25a;stroke:#1a050c;stroke-width:3}
.hr-place{position:absolute;left:8px;right:136px;top:8px;z-index:8;pointer-events:none;background:rgba(20,4,10,.82);border-radius:14px;border-left:6px solid #ff5a72;padding:8px 10px;color:#fff;font:600 12.5px/1.35 system-ui}.hr-place b{display:block;font:900 17px system-ui}
.hr-stat{position:absolute;left:8px;bottom:12px;z-index:8;pointer-events:none;color:#fff;font:800 12.5px system-ui;background:rgba(20,4,10,.75);border-radius:12px;padding:8px 10px}.hr-o2{display:flex;gap:4px;margin:4px 0}.hr-o2 i{width:15px;height:15px;border-radius:50%;background:#46304a}.hr-o2 i.on{background:#ff3b4e;box-shadow:0 0 9px #ff6a78}
.hr-surge{position:absolute;right:12px;bottom:14px;z-index:9;width:96px;height:96px;border-radius:50%;border:4px solid #fff;background:radial-gradient(circle at 35% 30%,#ff8d9c,#c11f3c);color:#fff;font:900 15px system-ui;touch-action:none;user-select:none;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.5)}.hr-surge.on{transform:scale(.93);filter:brightness(1.25)}
.hr-big{position:absolute;left:0;right:0;top:41%;z-index:9;text-align:center;pointer-events:none;color:#fff;font:900 22px/1.25 system-ui;padding:0 16px;text-shadow:0 2px 14px #000;opacity:0;transition:opacity .3s}.hr-big.on{opacity:1}
.hr-valve{position:absolute;left:50%;top:21%;transform:translateX(-50%);z-index:8;pointer-events:none;font:900 14px system-ui;border-radius:999px;padding:6px 14px;color:#06180d;background:#6dffa0;display:none}.hr-valve.shut{background:#ff6a6a;color:#2a0408}
.hr-atlas{position:absolute;inset:0;z-index:20;background:#14040a;overflow:auto;padding:10px;text-align:center;color:#fff;font:600 13px system-ui}.hr-atlas .hr-dia{max-width:420px;margin:0 auto}.hr-atlas [data-p]{cursor:pointer}.hr-atlas .info{min-height:84px;margin:6px 0}.hr-atlas .info b{display:block;font:900 18px system-ui;color:#ffe25a}
.hr-intro .hr-dia{max-width:270px;margin:6px auto}.pk-toast{top:auto!important;bottom:124px}.pk-top h1{font-size:14px}.pk-top a{white-space:nowrap}.pl-cap{top:auto!important;bottom:180px}.hr-ride .pl-cap{display:none!important}`; document.head.append(css);
const map = G.el("", "hr-map"), place = G.el("", "hr-place"), stat = G.el("", "hr-stat"), big = G.el("", "hr-big"), valveTag = G.el("", "hr-valve");
const surge = document.createElement("button"); surge.type = "button"; surge.className = "hr-surge";
map.setAttribute("role", "button"); map.tabIndex = 0;
G.stage.append(map, place, stat, big, valveTag, surge);
const hudShow = (on) => { [map, place, stat, surge].forEach((e) => (e.style.display = on ? "" : "none")); document.body.classList.toggle("hr-ride", on); }; hudShow(false);
let bigT = 0; const shout = (txt, ms = 1500) => { big.textContent = txt; big.classList.add("on"); clearTimeout(bigT); bigT = setTimeout(() => big.classList.remove("on"), ms); };
const held = (on) => { if (S) S.surgeHeld = on; surge.classList.toggle("on", on); };
surge.addEventListener("pointerdown", (e) => { e.preventDefault(); surge.setPointerCapture(e.pointerId); held(true); });
["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => surge.addEventListener(n, () => held(false)));
addEventListener("keydown", (e) => { keys[e.key.toLowerCase()] = 1; if (e.key === " " && running) { e.preventDefault(); held(true); } });
addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = 0; if (e.key === " ") held(false); });

/* ---------- the path ---------- */
const centre = (s, v = new THREE.Vector3()) => v.set(Math.sin(s * 0.045) * 2.6 + Math.sin(s * 0.013) * 3, Math.cos(s * 0.033) * 1.8, -s);
const smooth = (t) => t * t * (3 - 2 * t);
function segAt(d) { const s = ((d % LOOP) + LOOP) % LOOP; let id = ORDER[ORDER.length - 1]; for (const k of ORDER) if (s >= START[k]) id = k; return { id, f: (s - START[id]) / SEG[id][0], s }; }
function radiusAt(d) { const { id, f } = segAt(d), i = ORDER.indexOf(id), r = SEG[id][1], L = SEG[id][0], edge = Math.min(6, L / 2) / L;
  if (f < edge) { const p = SEG[ORDER[(i + ORDER.length - 1) % ORDER.length]][1]; return p + (r - p) * smooth(0.5 + 0.5 * f / edge); }
  if (f > 1 - edge) { const n = SEG[ORDER[(i + 1) % ORDER.length]][1]; return r + (n - r) * smooth(0.5 * (f - (1 - edge)) / edge); }
  return r; }

/* ---------- world building ---------- */
function makeWall() { const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d"); x.fillStyle = "#c9c0c4"; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const px = Math.random() * 512, py = Math.random() * 512, r = 6 + Math.random() * 26; const g = x.createRadialGradient(px, py, 0, px, py, r); const v = Math.random() < 0.5 ? "255,255,255" : "70,40,50"; g.addColorStop(0, `rgba(${v},.28)`); g.addColorStop(1, `rgba(${v},0)`); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
  x.lineCap = "round"; for (let i = 0; i < 46; i++) { let px = Math.random() * 512, py = Math.random() * 512, w = 5 + Math.random() * 4; x.strokeStyle = "rgba(90,20,40,.38)"; for (let k = 0; k < 7; k++) { x.lineWidth = w; x.beginPath(); x.moveTo(px, py); const nx = px + 10 + Math.random() * 30, ny = py + (Math.random() - 0.5) * 40; x.quadraticCurveTo((px + nx) / 2, py + 14, nx, ny); x.stroke(); px = nx; py = ny; w *= 0.8; } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; }
const beat = { value: 0 };
function wallChunk(id) { const L = SEG[id][0], rings = Math.ceil(L), sides = 36, pos = [], uv = [], pulse = [], col = [], idx = [], c = lin(SEG[id][2]), heart = ["ra", "rv", "la", "lv"].includes(id), cap = id === "lungs" || id === "organs", p = new THREE.Vector3();
  for (let i = 0; i <= rings; i++) { const d = START[id] + (L * i) / rings; centre(d, p); const r = radiusAt(Math.min(d, START[id] + L - 0.001));
    for (let j = 0; j <= sides; j++) { const a = (j / sides) * Math.PI * 2;
      const bump = heart ? Math.pow(Math.abs(Math.sin(a * 7 + Math.sin(d * 0.5) * 2)), 0.5) * 0.55 + Math.sin(d * 1.3 + a * 3) * 0.25 : cap ? Math.sin(d * 2.1) * Math.sin(a * 5) * 0.14 : Math.sin(d * 1.8) * 0.11 + Math.sin(a * 9 + d * 0.3) * 0.05;
      const rr = r - bump, ca = Math.cos(a), sa = Math.sin(a); pos.push(p.x + ca * rr, p.y + sa * rr, p.z);
      const k = (heart ? 0.55 : 0.08) * (r / 4); pulse.push(-ca * k, -sa * k, 0); uv.push((j / sides) * 3, d / 12); const sh = heart ? 0.65 + bump * 0.6 : 1; col.push(c.r * sh, c.g * sh, c.b * sh); } }
  for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) { const a = i * (sides + 1) + j, b = a + sides + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("aPulse", new THREE.Float32BufferAttribute(pulse, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ map: wallTex, vertexColors: true, roughness: 0.42, metalness: 0.08, side: THREE.DoubleSide, emissive: c.clone().multiplyScalar(0.1), transparent: id === "lungs", opacity: id === "lungs" ? 0.5 : 1, depthWrite: id !== "lungs" });
  m.onBeforeCompile = (sh) => { sh.uniforms.uBeat = beat; sh.vertexShader = "attribute vec3 aPulse; uniform float uBeat;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed += aPulse * uBeat;"); };
  return new THREE.Mesh(g, m); }
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: lin(c), roughness: 0.4, metalness: 0.05, ...o });
/* a red cell is a biconcave disc */
function cellGeo(R) { const pts = []; for (let i = 0; i <= 24; i++) { const t = -Math.PI / 2 + (Math.PI * i) / 24, x = Math.cos(t), y = Math.sin(t) * (0.12 + 0.3 * Math.pow(x, 2) - 0.14 * Math.pow(x, 6)) * 1.5; pts.push(new THREE.Vector2(Math.max(0.001, x) * R, y * R)); } const g = new THREE.LatheGeometry(pts, 28); g.computeVertexNormals(); return g; }
function label(text, color, scale = 2.6) { const c = document.createElement("canvas"); c.width = 256; c.height = 80; const x = c.getContext("2d"); x.font = "900 40px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; x.lineWidth = 9; x.strokeStyle = "rgba(20,3,10,.9)"; x.strokeText(text, 128, 42, 244); x.fillStyle = color; x.fillText(text, 128, 42, 244); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(scale, scale * 80 / 256, 1); return s; }
const at = (obj, d, x, y) => { const p = centre(d); obj.position.set(p.x + x, p.y + y, p.z); S.world.add(obj); return obj; };

function buildValve(id, loop) { const d = loop * LOOP + START[id] + SEG[id][0] / 2, r = radiusAt(d), V = VALVES[id], g = new THREE.Group(); at(g, d, 0, 0);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r - 0.15, 0.34, 14, 48), std(0xf3c9c4, { emissive: lin(0x401018) })); g.add(ring);
  const flaps = [], flapMat = std(0xe9a9a8, { side: THREE.DoubleSide, emissive: lin(0x2a0a10), roughness: 0.28, map: wallTex });
  for (let i = 0; i < V.flaps; i++) { const span = (Math.PI * 2) / V.flaps, mid = i * span + Math.PI / 2, pos = [], idx = [], N = 10, M = 6;
    for (let a = 0; a <= N; a++) for (let b = 0; b <= M; b++) { const u = a / N - 0.5, v = b / M, ang = u * span * (1 - v * 0.15), rad = (r - 0.3) * (1 - v * 0.96); pos.push(Math.sin(ang) * rad, r - 0.3 - Math.cos(ang) * rad, -Math.sin(v * Math.PI) * 0.5); }
    for (let a = 0; a < N; a++) for (let b = 0; b < M; b++) { const q = a * (M + 1) + b, w = q + M + 1; idx.push(q, w, q + 1, w, w + 1, q + 1); }
    const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); const uvs = []; for (let a = 0; a <= N; a++) for (let b = 0; b <= M; b++) uvs.push(a / N * 0.5, b / M * 0.5); fg.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); fg.setIndex(idx); fg.computeVertexNormals();
    const holder = new THREE.Group(); holder.rotation.z = mid + Math.PI / 2; const hinge = new THREE.Group(); hinge.position.y = -(r - 0.3); hinge.add(new THREE.Mesh(fg, flapMat)); [0, N, N / 2].forEach((a, k) => { const pts = []; for (let b = 0; b <= M; b++) { const q = (a * (M + 1) + b) * 3; pts.push(new THREE.Vector3(pos[q], pos[q + 1], pos[q + 2] + 0.05)); } hinge.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, k === 2 ? 0.05 : 0.11, 6), std(k === 2 ? 0xd9808a : 0x9a2c44))); }); holder.add(hinge); g.add(holder); flaps.push(hinge);
    if (V.inlet) { const cordMat = std(0xf2e0da), p0 = new THREE.Vector3(Math.cos(mid) * r * 0.35, Math.sin(mid) * r * 0.35, -0.4), wr = radiusAt(d + 7), p1 = new THREE.Vector3(Math.cos(mid) * wr * 0.62, Math.sin(mid) * wr * 0.62, -7), p2 = new THREE.Vector3(Math.cos(mid) * wr * 1.04, Math.sin(mid) * wr * 1.04, -8.2); [-0.5, 0, 0.5].forEach((o) => { const a = p0.clone(); a.x += -Math.sin(mid) * o; a.y += Math.cos(mid) * o; g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a, p1), 1, 0.035, 5), cordMat)); }); const pap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.75, p1.distanceTo(p2), 14), std(0x8c2438, { emissive: lin(0x240408) })); pap.position.copy(p1).lerp(p2, 0.5); pap.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p2).normalize()); g.add(pap); const tipb = new THREE.Mesh(S.geo.atom, std(0x8c2438)); tipb.position.copy(p1); g.add(tipb); } }
  const tag = label(part(id)[0], "#ffe9a0", 3.4); tag.position.set(0, r + 0.1, 0.6); g.add(tag);
  S.valves.push({ id, d, flaps, open: 0, inlet: V.inlet, ring, passed: false }); }

function addO2(d, x, y) { const g = new THREE.Group(); const m = std(0xff3348, { emissive: lin(0xff1830), emissiveIntensity: 0.7, roughness: 0.2 }); [-0.19, 0.19].forEach((o) => { const b = new THREE.Mesh(S.geo.atom, m); b.position.x = o; g.add(b); }); const halo = new THREE.Sprite(S.halo); halo.scale.setScalar(1.5); g.add(halo); at(g, d, x, y); S.pickups.push({ d, x, y, o: g, taken: false }); }

function buildLoop(n) { const base = n * LOOP, W = S.world;
  ORDER.forEach((id) => { const m = wallChunk(id); m.position.z = -base; const p0 = centre(START[id]), p1 = centre(base + START[id]); m.position.x = 0; m.position.y = 0; const dx = p1.x - p0.x, dy = p1.y - p0.y; if (Math.abs(dx) + Math.abs(dy) > 0.001) { /* keep the wall on the path: bend each vertex to the far loop */ const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const d = -a.getZ(i), q = centre(d), f = centre(base + d); a.setXY(i, a.getX(i) - q.x + f.x, a.getY(i) - q.y + f.y); } } W.add(m); });
  Object.keys(VALVES).forEach((id) => buildValve(id, n));
  /* air sacs outside the lung capillary, with breathing */
  for (let i = 0; i < 26; i++) { const d = base + START.lungs + 4 + i * 2.7, a = i * 2.4, r = radiusAt(d) + 1.25 + (i % 3) * 0.4; const sac = new THREE.Group(); const shell = new THREE.Mesh(S.geo.sac, S.sacMat); sac.add(shell); for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(S.geo.sac, S.sacMat); b.scale.setScalar(0.5); b.position.set(Math.cos(k * 1.3) * 1.3, Math.sin(k * 1.3) * 1.3, (k % 2) - 0.5); sac.add(b); } at(sac, d, Math.cos(a) * r, Math.sin(a) * r); S.sacs.push(sac); }
  for (let i = 0; i < 9; i++) addO2(base + START.lungs + 12 + i * 6.5, Math.cos(i * 1.9) * 1.6, Math.sin(i * 1.9) * 1.6);
  /* a few free oxygen for the learner who missed some */
  addO2(base + START.pvein + 16, 1.2, 0.4);
  /* the choice of organ, at the end of the aorta */
  const fd = base + START.aorta + SEG.aorta[0] - 12, fr = radiusAt(fd); const portals = Object.entries(ORG).map(([k, o]) => { const g = new THREE.Group(), ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.2, 12, 40), std(o.c, { emissive: lin(o.c), emissiveIntensity: 0.55 })); g.add(ring); const tag = label(T(k), "#fff", 2.4); tag.position.y = 1.5; g.add(tag); at(g, fd, o.at[0] * fr, o.at[1] * fr); return { k, g, ring, x: o.at[0] * fr, y: o.at[1] * fr }; });
  S.forks.push({ d: fd, portals, done: false, loop: n });
  /* hungry tissue cells on the capillary wall */
  const cellsHere = []; for (let i = 0; i < 5; i++) { const d = base + START.organs + 10 + i * 11.5, a = i * 2.2 + 0.6, r = radiusAt(d) * 0.82; const g = new THREE.Group(), body = new THREE.Mesh(S.geo.tissue, std(0x8a7a90, { emissive: lin(0x201428) })); g.add(body); const nuc = new THREE.Mesh(S.geo.atom, std(0x4a2a6a)); nuc.scale.setScalar(1.8); nuc.position.set(-Math.cos(a) * 0.55, -Math.sin(a) * 0.55, 0.2); g.add(nuc); const ask = label("O\u2082?", "#8fe0ff", 1.6); ask.position.set(-Math.cos(a) * 0.9, -Math.sin(a) * 0.9 + 0.3, 0); g.add(ask); at(g, d, Math.cos(a) * r, Math.sin(a) * r); cellsHere.push({ d, x: Math.cos(a) * r, y: Math.sin(a) * r, g, body, ask, fed: false, loop: n }); }
  S.tissue.push(...cellsHere);
  if (S.L.clots) ["pa", "pvein", "aorta", "aorta", "vena", "lungs"].forEach((id, i) => { const d = base + START[id] + 10 + ((i * 13) % (SEG[id][0] - 20)), a = i * 2.3, r = radiusAt(d) * 0.45; const g = new THREE.Group(); for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(S.geo.clot, std(k % 3 ? 0x5a1420 : 0xd9b45a, { roughness: 0.8 })); b.position.set(Math.cos(k * 2) * 0.5, Math.sin(k * 3) * 0.5, Math.sin(k) * 0.4); b.scale.setScalar(0.6 + (k % 3) * 0.25); g.add(b); } at(g, d, Math.cos(a) * r, Math.sin(a) * r); S.clots.push({ d, x: Math.cos(a) * r, y: Math.sin(a) * r, g, hit: false }); });
}

/* ---------- a run ---------- */
function startLevel(i, from = "vena") { G.closeScreen?.(); closeAtlas(); if (S) scene.remove(S.world);
  const L = LEVELS[i], world = new THREE.Group(); scene.add(world);
  const hc = document.createElement("canvas"); hc.width = hc.height = 64; const hx = hc.getContext("2d"), hg = hx.createRadialGradient(32, 32, 2, 32, 32, 32); hg.addColorStop(0, "rgba(255,150,160,.9)"); hg.addColorStop(1, "rgba(255,60,80,0)"); hx.fillStyle = hg; hx.fillRect(0, 0, 64, 64);
  S = { i, L, world, d: START[from] + 2, x: 0, y: -0.6, tx: 0, ty: -0.6, end: L.loops * LOOP + 4, valves: [], pickups: [], forks: [], tissue: [], clots: [], sacs: [], o2: 0, delivered: 0, perfect: 0, hits: 0, right: 0, surgeHeld: false, t: 0, phase: 0, seg: "", stuck: false, slow: 0, over: false, organ: "brain", want: ["muscle", "brain", "gut"],
    geo: { atom: new THREE.SphereGeometry(0.23, 14, 10), sac: new THREE.SphereGeometry(1.15, 18, 14), tissue: new THREE.SphereGeometry(0.95, 20, 16), clot: new THREE.DodecahedronGeometry(0.55, 0) }, halo: new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }) };
  S.sacMat = std(0xbfe4ff, { transparent: true, opacity: 0.7, roughness: 0.15, emissive: lin(0x3a6aa0) });
  for (let n = 0; n <= L.loops; n++) buildLoop(n);
  /* the player */
  const me = new THREE.Group(); const body = new THREE.Mesh(cellGeo(0.85), std(0x6a4fb0, { roughness: 0.3, emissive: lin(0x140828) })); body.rotation.x = Math.PI / 2.6; me.add(body); world.add(me); S.me = me; S.body = body;
  S.beads = [0, 1, 2, 3].map(() => { const b = new THREE.Mesh(S.geo.atom, std(0xff3348, { emissive: lin(0xff1830), emissiveIntensity: 0.9 })); b.scale.setScalar(0.8); me.add(b); return b; });
  /* the crowd of other cells flowing with you */
  const N = 150, swarm = new THREE.InstancedMesh(cellGeo(0.5), new THREE.MeshStandardMaterial({ roughness: 0.4 }), N); swarm.frustumCulled = false; world.add(swarm); S.swarm = swarm; S.flow = [...Array(N)].map((_, k) => ({ o: Math.random() * 90, a: Math.random() * 6.28, r: 0.45 + Math.random() * 0.45, v: -3 + Math.random() * 5, s: Math.random() * 6 })); for (let k = 0; k < N; k++) swarm.setColorAt(k, lin(0x5a3a9a));
  const white = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.6, 1), std(0xf2ecff, { roughness: 0.9 }), 6); white.frustumCulled = false; world.add(white); S.white = white;
  hudShow(true); map.innerHTML = `${diagram(G.lang, false)}<span>\uD83D\uDD0D ${T("map")}</span>`; surge.textContent = T("surge"); running = true; frame.l = 0; requestAnimationFrame(frame);
  setTimeout(() => S && S.i === i && !S.over && shout(T("lv")[i][0], 1800), 200); G.toast(T("lv")[i][1], 3200);
}

function enter(id) { S.seg = id; const p = part(id); place.innerHTML = `<b>${p[0]}</b>${p[1]}`; place.style.borderLeftColor = PARTS[id].c; G.sfx.play(VALVES[id] ? "click" : "pickup"); voice.speak("s-" + id, true);
  if (id === "aorta") { const want = S.L.order ? S.want[Math.floor(S.d / LOOP) % 3] : null; S.asked = want; setTimeout(() => S && S.seg === "aorta" && shout(want ? `${T(want)} ${T("needs")}` : T("pick"), 2400), 900); } }

function paintStat() { stat.innerHTML = `${T("o2")}<div class="hr-o2">${[0, 1, 2, 3].map((k) => `<i class="${k < S.o2 ? "on" : ""}"></i>`).join("")}</div>\u2764 ${Math.round(S.L.bpm)} ${T("bpm")}<br>${T("del")}: ${S.delivered}${S.L.deliver ? " / " + S.L.deliver : ""}${S.L.perfect ? `<br>\u2605 ${S.perfect} / ${S.L.perfect}` : ""}`; }

function update(dt) {
  if (S.over) return; S.t += dt;
  const L = S.L; S.phase = (S.phase + dt * L.bpm / 60) % 1;
  const filling = S.phase < 0.55; /* diastole, then systole */
  const thump = Math.max(0, Math.sin(((S.phase - 0.55) / 0.45) * Math.PI)); beat.value = still ? 0 : filling ? Math.sin((S.phase / 0.55) * Math.PI) * -0.25 : thump;
  if (!filling && S.wasFilling) { G.sfx.play("thud"); } S.wasFilling = filling;
  /* steering */
  const kx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), ky = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0);
  S.tx += kx * dt * 7; S.ty += ky * dt * 7; const lim = Math.max(1, radiusAt(S.d) - 1.1), len = Math.hypot(S.tx, S.ty); if (len > lim) { S.tx *= lim / len; S.ty *= lim / len; }
  S.x += (S.tx - S.x) * Math.min(1, dt * 7); S.y += (S.ty - S.y) * Math.min(1, dt * 7);
  /* speed: the squeeze pushes you, surge dashes */
  let speed = L.speed * (S.surgeHeld ? 2.1 : 1) * (1 + (["rv", "lv", "pa", "aorta"].includes(S.seg) ? thump * 0.6 : 0)); if (S.seg === "organs" || S.seg === "lungs") speed *= 0.82; if (S.slow > 0) { S.slow -= dt; speed *= 0.35; }
  /* valves */
  let near = null;
  S.valves.forEach((v) => { const open = v.inlet ? filling : !filling; v.open += ((open ? 1 : 0) - v.open) * Math.min(1, dt * 14); v.flaps.forEach((h) => (h.rotation.x = -v.open * 1.25)); v.ring.material.emissive.copy(lin(open ? 0x1c7a40 : 0x7a1424)); const gap = v.d - S.d; if (gap > -0.5 && gap < 14 && !v.passed) near = v; });
  let next = S.d + speed * dt; S.stuck = false;
  if (near && near.d - next < 0.9) { if (near.open > 0.55) { near.passed = true; if (S.surgeHeld) { S.perfect++; shout(T("perfect"), 900); G.sfx.play("correct"); paintStat(); } else G.sfx.play("whoosh"); } else { next = Math.min(next, near.d - 0.9); S.stuck = true; } }
  if (S.stuck && !S.wasStuck) { G.toast(T("wait"), 1400); G.fact(G.lang === "es" ? "Las válvulas evitan el retroceso" : "Valves stop backflow", "valve"); } S.wasStuck = S.stuck;
  valveTag.style.display = near ? "block" : "none"; if (near) { const o = near.open > 0.55; valveTag.classList.toggle("shut", !o); valveTag.textContent = `${part(near.id)[0]}: ${T(o ? "open" : "shut")}`; }
  S.d = Math.max(S.d, next);
  const here = segAt(S.d); if (here.id !== S.seg) enter(here.id); mark(map.querySelector("svg"), here.id, here.f);
  /* oxygen */
  S.pickups.forEach((q) => { q.o.rotation.y += dt * 2.4; q.o.rotation.z += dt; if (q.taken || Math.abs(q.d - S.d) > 1.4) return; if (Math.hypot(q.x - S.x, q.y - S.y) < 1.45 && S.o2 < 4) { q.taken = true; q.o.visible = false; S.o2++; G.sfx.play("coin"); paintStat(); if (S.o2 === 4) shout(T("full"), 1400); G.fact(G.lang === "es" ? "Oxígeno entra, CO₂ sale" : "Oxygen in, CO₂ out", "o2"); } });
  if (here.id === "pvein" && S.o2 === 0 && here.f > 0.3) { S.o2 = 1; paintStat(); }
  /* organ choice */
  S.forks.forEach((f) => { f.portals.forEach((p) => (p.ring.rotation.z += dt * 0.8)); if (f.done || S.d < f.d) return; f.done = true; const best = f.portals.reduce((a, b) => (Math.hypot(b.x - S.x, b.y - S.y) < Math.hypot(a.x - S.x, a.y - S.y) ? b : a)); S.organ = best.k; G.sfx.play("levelup"); shout(T(best.k), 1400); if (S.asked && best.k === S.asked) S.right++; S.tissue.filter((c) => c.loop === f.loop).forEach((c) => { c.body.material.color.copy(lin(ORG[best.k].c)).multiplyScalar(0.45); c.organ = best.k; }); });
  /* deliveries */
  S.tissue.forEach((c) => { if (c.fed) { c.body.scale.setScalar(1 + Math.sin(S.t * 6) * 0.06); return; } if (Math.abs(c.d - S.d) > 1.8) return; if (Math.hypot(c.x - S.x, c.y - S.y) < 2.1) { if (S.o2 > 0) { c.fed = true; S.o2--; S.delivered++; c.ask.visible = false; c.body.material.color.copy(lin(ORG[c.organ || S.organ].c)); c.body.material.emissive.copy(lin(ORG[c.organ || S.organ].c)).multiplyScalar(0.5); G.sfx.play("correct"); paintStat(); shout(T("gave"), 800); } else if (!c.told) { c.told = true; G.toast(T("empty"), 1600); } } });
  /* clots */
  S.clots.forEach((c) => { c.g.rotation.x += dt * 0.6; c.g.rotation.y += dt * 0.4; if (!c.hit && Math.abs(c.d - S.d) < 1 && Math.hypot(c.x - S.x, c.y - S.y) < 1.5) { c.hit = true; S.hits++; S.slow = 0.9; G.sfx.play("wrong"); shout(T("hit"), 900); navigator.vibrate && navigator.vibrate(60); } });
  S.sacs.forEach((s, k) => s.scale.setScalar(1 + Math.sin(S.t * 1.6 + k) * 0.12));
  /* me */
  const c = centre(S.d); S.me.position.set(c.x + S.x, c.y + S.y, c.z); S.body.rotation.z = -(S.tx - S.x) * 0.25; S.body.rotation.y += dt * 1.4; S.body.scale.setScalar(1 + thump * 0.08);
  const red = S.o2 / 4; S.body.material.color.copy(lin(0x6a4fb0)).lerp(lin(0xff2a3c), red); S.body.material.emissive.copy(lin(0x140828)).lerp(lin(0x50040c), red);
  S.beads.forEach((b, k) => { b.visible = k < S.o2; const a = S.t * 2.6 + k * 1.57; b.position.set(Math.cos(a) * 1.15, Math.sin(a) * 1.15, Math.sin(a * 0.7) * 0.3); });
  /* the crowd */
  const o = new THREE.Object3D(), rich = ["pvein", "la", "mv", "lv", "av", "aorta"];
  S.flow.forEach((f, k) => { f.o += (f.v + (S.surgeHeld ? -L.speed : 0) + thump * 4) * dt; const rel = (((f.o % 70) + 70) % 70) - 6, d = S.d + rel, r = Math.max(0.5, radiusAt(d) - 0.7) * f.r + 0.25; centre(d, o.position); o.position.x += Math.cos(f.a) * r; o.position.y += Math.sin(f.a) * r; o.rotation.set(f.s + S.t * 0.7, f.s * 2 + S.t * 0.5, 0); o.scale.setScalar(rel < 5 ? 0.45 : 0.85); o.updateMatrix(); S.swarm.setMatrixAt(k, o.matrix); const id = segAt(d).id; S.swarm.setColorAt(k, lin(rich.includes(id) ? 0xe0233a : id === "lungs" ? 0xb8356a : id === "organs" ? 0x9a3a7a : 0x4a3a9a)); });
  S.swarm.instanceMatrix.needsUpdate = true; S.swarm.instanceColor.needsUpdate = true;
  for (let k = 0; k < 6; k++) { const d = S.d + ((k * 17 - S.d * 0.5) % 80 + 80) % 80 + 6, a = k * 2.1, r = radiusAt(d) * 0.7; centre(d, o.position); o.position.x += Math.cos(a) * r; o.position.y += Math.sin(a) * r; o.rotation.set(S.t * 0.3 + k, S.t * 0.2, 0); o.scale.setScalar(1); o.updateMatrix(); S.white.setMatrixAt(k, o.matrix); }
  S.white.instanceMatrix.needsUpdate = true;
  /* camera and light */
  const back = centre(S.d - 6.2), ahead = centre(S.d + 9); camera.position.lerp(new THREE.Vector3(back.x + S.x * 0.6, back.y + S.y * 0.6 + 1.25, back.z), Math.min(1, dt * 9)); camera.lookAt(ahead.x + S.x * 0.35, ahead.y + S.y * 0.35, ahead.z);
  const wide = camera.aspect < 0.8 ? 80 : 68, fov = wide + (S.surgeHeld && !still ? 12 : 0) + thump * (still ? 0 : 2.5); camera.fov += (fov - camera.fov) * Math.min(1, dt * 8); camera.updateProjectionMatrix();
  const fog = lin(SEG[here.id][3]); scene.fog.color.lerp(fog, Math.min(1, dt * 3)); scene.background.copy(scene.fog.color);
  const wr = radiusAt(S.d + 7); S.lamp.position.set(c.x, c.y + 1, c.z - 7); S.lamp.intensity = Math.min(1.25, 0.12 + wr * 0.17) * (1 + thump * 0.25); S.near.intensity = Math.min(0.55, radiusAt(S.d) * 0.09); S.near.position.set(c.x + S.x, c.y + S.y + 1.5, c.z + 2);
  music.tension?.(Math.min(1, (L.bpm - 60) / 70));
  if (S.d >= S.end) finish();
}
function finish() { S.over = true; const L = S.L, i = S.i;
  const need = (L.deliver ? S.delivered / L.deliver : 1) * (L.perfect ? Math.min(1, S.perfect / L.perfect) : 1) * (L.order ? (1 + S.right) / (1 + L.loops) : 1);
  const stars = need >= 1 && S.hits <= 1 ? 3 : need >= 0.6 ? 2 : 1; G.sfx.play("win");
  setTimeout(() => { running = false; hudShow(false); valveTag.style.display = "none"; voice.speak("w" + i, true); G.win(i, stars, `${T("end")[i]} ${T("del")}: ${S.delivered}.`, (n) => startLevel(n)); }, 700); }

/* ---------- the atlas ---------- */
let atlas = null;
function closeAtlas() { if (!atlas) return; atlas.remove(); atlas = null; if (S && !S.over) { running = true; frame.l = 0; requestAnimationFrame(frame); } }
function openAtlas() { if (!S || atlas) return; running = false; held(false); let pick = S.seg || "ra";
  atlas = G.el(`<div class="info"></div><div>${diagram(G.lang, true)}</div><div style="display:flex;gap:8px;justify-content:center;margin-top:8px"><button type="button" class="pk-btn alt" data-a="close">${T("close")}</button><button type="button" class="pk-btn" data-a="go">\u2708 ${T("travel")}</button></div><p>${T("atlasHint")}</p>`, "hr-atlas"); G.stage.append(atlas);
  const svg = atlas.querySelector("svg"), info = atlas.querySelector(".info");
  const show = () => { const p = part(pick); info.innerHTML = `<b>${p[0]}</b>${p[1]}`; mark(svg, pick, 0.5); }; show();
  svg.addEventListener("click", (e) => { const t = e.target.closest("[data-p]"); if (!t) return; pick = t.dataset.p; show(); G.sfx.play("click"); voice.speak("s-" + pick, true); });
  atlas.querySelector('[data-a="close"]').onclick = closeAtlas;
  atlas.querySelector('[data-a="go"]').onclick = () => { const loop = Math.floor(S.d / LOOP); S.d = Math.min(S.end - 30, loop * LOOP + START[pick] + 1); S.valves.forEach((v) => (v.passed = v.d < S.d)); S.forks.forEach((f) => (f.done = f.d < S.d)); S.seg = ""; const c = centre(S.d - 6.2); camera.position.set(c.x, c.y + 1.2, c.z); closeAtlas(); }; }
map.onclick = openAtlas; map.onkeydown = (e) => (e.key === "Enter" || e.key === " ") && openAtlas();

function frame(t) { if (!running) return; requestAnimationFrame(frame); const dt = Math.max(0, Math.min(0.05, (t - (frame.l || t)) / 1000)); frame.l = t; if (!demo) update(dt); renderer.render(scene, camera); }
async function init() { THREE = await loadThree(); try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { G.screen("<h2>3D</h2><p>WebGL is needed for this game.</p>"); return false; }
  const cache = new Map(); lin = (hex) => { if (!cache.has(hex)) cache.set(hex, new THREE.Color(hex).convertSRGBToLinear()); return cache.get(hex).clone(); };
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  G.stage.prepend(renderer.domElement), lookAround(G, renderer); renderer.domElement.style.cssText = "width:100%;height:100%;display:block;touch-action:none";
  scene = new THREE.Scene(); scene.background = lin(0x0b0f2c); scene.fog = new THREE.Fog(lin(0x0b0f2c), 12, 58); camera = new THREE.PerspectiveCamera(80, 1, 0.1, 140); wallTex = makeWall();
  scene.add(new THREE.AmbientLight(0xffd8e0, 0.26), new THREE.HemisphereLight(0xffe4ea, 0x2a0a20, 0.36));
  const lamp = new THREE.PointLight(0xffc4cc, 1.5, 30, 1.4), near = new THREE.PointLight(0xfff0f4, 0.75, 14, 1.6); scene.add(lamp, near);
  const own = () => { if (S) { S.lamp = lamp; S.near = near; } }; init.own = own;
  const rs = () => { const r = G.stage.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); }; new ResizeObserver(rs).observe(G.stage); rs();
  const cv = renderer.domElement;
  cv.addEventListener("pointerdown", (e) => { if (!S) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", (e) => { if (!drag || drag.id !== e.pointerId || !S) return; const k = 14 / Math.max(280, cv.clientWidth); S.tx += (e.clientX - drag.x) * k; S.ty -= (e.clientY - drag.y) * k; drag.x = e.clientX; drag.y = e.clientY; });
  const up = (e) => { if (drag && drag.id === e.pointerId) drag = null; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  return true; }
let demo = false; /* the blood waits during the opening */
const run = (i, from) => { startLevel(i, from); init.own(); paintStat(); demo = false; if (i === 0) setTimeout(() => (demo = intro(G, "heart-racer", null, null, [{ xy: [0.5, 0.45], r: 80, en: ["You ride the blood", "Drag to steer"], es: ["Viajas con la sangre", "Arrastra para girar"] }, { el: ".hr-surge", en: ["This is your heartbeat", "Each push moves you on"], es: ["Este es tu latido", "Cada empujón te mueve"] }, { el: ".hr-map", r: 60, en: ["The heart map", "See where you are"], es: ["El mapa del corazón", "Mira dónde estás"] }], { done: () => (demo = false) })), 1500); };
(async () => { if (!(await init())) return;
  const s0 = G.screen(`<div class="hr-intro"><h2>${G.t({ en: "Heart Racer", es: "Carrera cardíaca" })}</h2>${diagram(G.lang, true)}<button class="pk-btn" id="hr-go">${T("go")}</button></div>`);
  const svg = s0.querySelector("svg"); let k = 0, f = 0; const tour = setInterval(() => { if (!svg.isConnected) return clearInterval(tour); f += 0.09; if (f > 1) { f = 0; k = (k + 1) % ORDER.length; } mark(svg, ORDER[k], f); }, 90);
  s0.querySelector("#hr-go").onclick = () => { G.sfx.play("levelup"); music.start(); const menu = () => G.menu((n) => run(n), G.t({ en: "Ride the blood round your body", es: "Viaja en la sangre por tu cuerpo" })); if (firstTime("heart-racer")) { G.closeScreen(); heartStory(G, THREE, menu); } else menu(); }; })();
G.lesson = (back) => heartStory(G, THREE, back);
/* menu and win screens call startLevel directly, so give it the lights and the meter too */
const baseStart = startLevel; startLevel = function (i, from) { baseStart(i, from); init.own(); paintStat(); };
science(G, () => { if (!running || !S || S.over) return null; const bpm = S.L.bpm;
  return [
    { k: { en: "Heart rate", es: "Pulso" }, v: `${bpm}`, f: { en: "beats a minute", es: "latidos por minuto" }, why: { en: "Your heart beats faster when your muscles need more oxygen", es: "El corazón late más rápido cuando los músculos piden oxígeno" } },
    { k: { en: "Blood pumped", es: "Sangre bombeada" }, v: `${(bpm * 0.07).toFixed(1)} L`, f: { en: `a minute: ${bpm} × 70 mL`, es: `por minuto: ${bpm} × 70 mL` }, why: { en: "A grown-up heart pushes about 70 mL with each beat", es: "Un corazón adulto empuja unos 70 mL en cada latido" } },
    { k: { en: "One full lap", es: "Una vuelta" }, v: "≈ 1 min", f: { en: "in your body", es: "en tu cuerpo" }, why: { en: "A red blood cell goes all the way round in about a minute", es: "Un glóbulo rojo da la vuelta completa en un minuto" } },
  ]; });
window.__hr = { get S() { return S; }, snap: (id, off) => { S.d = START[id] + off; S.seg = ""; S.valves.forEach((v) => (v.passed = v.d < S.d)); S.forks.forEach((f) => (f.done = f.d < S.d)); const c = centre(S.d - 6.2); camera.position.set(c.x, c.y + 1.2, c.z); update(0.016); scene.fog.color.copy(lin(SEG[S.seg][3])); scene.background.copy(scene.fog.color); renderer.render(scene, camera); return S.seg; }, startLevel: (i, from) => startLevel(i, from), update, openAtlas, START, LOOP };
