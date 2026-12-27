/* Packet Post: you ARE the data. A photo is split into numbered packets and you fly it through a 3D network.
   Every router shows its routing table as tunnels: match the address (later: ranges, the default route, the most
   specific range), avoid broken and jammed links, dodge noise, then rebuild the photo by sequence number and ask
   for anything lost or damaged to be sent again. No fail state: a wrong tunnel costs one hop of TTL. */
import { lookAround } from "../../engine/pl-view.js?v=1";
import { createGame } from "../../engine/pl-kit.js?v=8";
import { createMusic } from "../../engine/pl-music.js?v=1";
import { runLesson } from "./lesson.js?v=2";

const THREE = window.THREE;
const G = createGame({ id: "packet-post-v2", name: { en: "Packet Post", es: "Correo de paquetes" }, levels: 7, theme: { bg: "#050720", sig: "#ffd23f" }, help: {
  en: { title: "How to play", ok: "Got it", items: [["Goal", "Get every packet of your photo to Mia."], ["Do this", "You are a packet. At each router, fly into the ring whose address matches SEND TO. Then tap the packets in number order."], ["Tip", "20.x means any address that starts with 20."]] },
  es: { title: "Cómo se juega", ok: "Entendido", items: [["Objetivo", "Lleva todos los paquetes de tu foto a Mia."], ["Qué hacer", "Eres un paquete. En cada router, entra en el aro cuya dirección coincide con ENVIAR A. Luego toca los paquetes en orden."], ["Pista", "20.x es cualquier dirección que empieza por 20."]] } } });
/* level 1 is the lesson; the flights are levels 2 to 7 */
let closeLesson = null;
const music = createMusic(G, { root: 45, bpm: 112, vol: 0.45, reverb: 0.45, scale: [0, 3, 5, 7, 10], prog: [[0, [0, 3, 7]], [-4, [0, 4, 7]], [3, [0, 4, 7]], [-2, [0, 4, 7]]], pad: 0.05, bass: 0.11, arp: { p: 0.75, every: 2, pattern: [0, 2, 1, 3, 2, 4, 3, 5], vol: 0.035 }, hat: 0.014, bell: 0.03 });
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* not supported */ } };

const TXT = {
  en: { send: "SEND TO", hops: "Router", ttl: "Tries left", steer: "Drag: fly into the ring with your address", table: "You are a packet now. Each ring is a cable out of the router, labelled with the addresses it reaches.",
    broken: "BROKEN", jam: "JAMMED", other: "anything else", ok: "Right way", resent: "Out of hops. The packet was dropped, so your phone sent a fresh copy.",
    noise: "Noise damaged a packet", miss: "Missed the tunnel", arrive: "Arrived", build: "Rebuild the photo", order: "Packets take different paths, so they arrive mixed up. Their numbers show how to rebuild the photo. Tap 1 first.", coach: "Fly into the ring that matches",
    lost: "is missing", bad: "is damaged. Its checksum is wrong.", again: "Ask to send again", done: "Photo delivered", start: "Launch", nowebgl: "This game needs 3D graphics, which this browser could not start.",
    why: { exact: "goes where the address matches.", range: "starts with the same numbers as the range.", def: "No range matches, so it takes the default tunnel.", spec: "Two ranges match. The longer, more exact one wins.", broken: "That cable is cut. Networks keep a second path.", jam: "That link is jammed. Another path is quicker." } },
  es: { send: "ENVIAR A", hops: "Router", ttl: "Intentos", steer: "Arrastra: entra en el aro con tu dirección", table: "Ahora eres un paquete. Cada aro es un cable del router, con las direcciones a las que llega.",
    broken: "ROTO", jam: "ATASCADO", other: "todo lo demás", ok: "Buen camino", resent: "Sin saltos. El paquete se descartó y tu móvil envió una copia nueva.",
    noise: "El ruido dañó un paquete", miss: "Fallaste el túnel", arrive: "Has llegado", build: "Reconstruye la foto", order: "Los paquetes van por caminos distintos y llegan mezclados. Sus números permiten reconstruir la foto. Toca primero el 1.", coach: "Entra en el aro que coincide con",
    lost: "se ha perdido", bad: "está dañado. Su suma de control no coincide.", again: "Pedir que lo reenvíen", done: "Foto entregada", start: "Despegar", nowebgl: "Este juego necesita gráficos 3D y este navegador no pudo iniciarlos.",
    why: { exact: "va donde la dirección coincide.", range: "empieza con los mismos números que el rango.", def: "Ningún rango coincide, así que va por el túnel por defecto.", spec: "Dos rangos coinciden. Gana el más largo y exacto.", broken: "Ese cable está cortado. Las redes tienen otro camino.", jam: "Ese enlace está atascado. Otro camino es más rápido." } },
};
const T = (k) => TXT[G.lang][k];

/* ---- levels: each hop is one router. p = tunnels [label, flag], a = index of a good tunnel, w = why ---- */
const H = (p, a, w = "range") => ({ p, a, w });
const LV = [
  { t: { en: "Your first hop", es: "Tu primer salto" }, i: { en: "Your photo is cut into small packets. Every packet carries the address it is going to.", es: "Tu foto se corta en paquetes pequeños. Cada paquete lleva la dirección a la que va." }, pic: 0, to: "20.5.1.8", pk: 4, speed: 9, noise: 0, guide: 2,
    hops: [H([["20.5.1.8"], ["31.9.4.2"]], 0, "exact"), H([["64.2.2.6"], ["20.5.1.8"]], 1, "exact"), H([["20.5.1.8"], ["20.5.9.9"]], 0, "exact")] },
  { t: { en: "Ranges", es: "Rangos" }, i: { en: "Routers do not know every computer. They know ranges: 20.x means every address that starts with 20.", es: "Los routers no conocen cada ordenador. Conocen rangos: 20.x es cualquier dirección que empieza por 20." }, pic: 1, to: "72.14.3.9", pk: 6, speed: 10, noise: 0, guide: 1, lose: 1,
    hops: [H([["72.x"], ["27.x"]], 0), H([["14.x"], ["72.x"], ["91.x"]], 1), H([["72.41.x"], ["72.14.x"]], 1), H([["72.14.8.x"], ["72.14.3.x"], ["72.14.9.x"]], 1)] },
  { t: { en: "The default route", es: "La ruta por defecto" }, i: { en: "If no range matches, the router uses its default tunnel, usually towards the wider Internet.", es: "Si ningún rango coincide, el router usa su túnel por defecto, normalmente hacia Internet." }, pic: 2, to: "142.250.7.4", pk: 6, speed: 11, noise: 5, guide: 0, lose: 1,
    hops: [H([["192.168.x"], ["*"]], 1, "def"), H([["10.x"], ["*"], ["100.x"]], 1, "def"), H([["142.250.x"], ["142.205.x"], ["*"]], 0), H([["142.250.9.x"], ["*"]], 1, "def"), H([["142.250.7.x"], ["142.250.1.x"]], 0)] },
  { t: { en: "Cut cables", es: "Cables cortados" }, i: { en: "The Internet has many paths. When a cable is cut, packets go another way.", es: "Internet tiene muchos caminos. Si un cable se corta, los paquetes van por otro." }, pic: 3, to: "88.6.30.2", pk: 9, speed: 12, noise: 8, guide: 0, lose: 2,
    hops: [H([["88.x", "broken"], ["88.x"], ["80.x"]], 1, "broken"), H([["88.6.x"], ["88.9.x"], ["*"]], 0), H([["88.6.x", "broken"], ["*"], ["88.60.x"]], 1, "broken"), H([["88.6.30.x"], ["88.6.3.x"]], 0), H([["88.6.30.2", "broken"], ["88.6.30.2"]], 1, "broken")] },
  { t: { en: "Traffic jams and noise", es: "Atascos y ruido" }, i: { en: "A jammed link is slow. Electrical noise can flip bits, so every packet carries a checksum to catch damage.", es: "Un enlace atascado es lento. El ruido puede cambiar bits, así que cada paquete lleva una suma de control." }, pic: 1, to: "203.0.44.7", pk: 9, speed: 13, noise: 14, guide: 0, lose: 1,
    hops: [H([["203.x", "jam"], ["203.x"], ["230.x"]], 1, "jam"), H([["203.0.x"], ["203.10.x"]], 0), H([["203.0.4.x"], ["203.0.44.x"], ["*"]], 1), H([["203.0.44.x"], ["203.0.44.x", "jam"], ["*"]], 0, "jam"), H([["203.0.44.7"], ["203.0.44.70"], ["203.0.44.77"]], 0, "exact")] },
  { t: { en: "The most exact wins", es: "Gana el más exacto" }, i: { en: "Sometimes two ranges match. A real router picks the longest match, the most exact one.", es: "A veces coinciden dos rangos. Un router real elige la coincidencia más larga, la más exacta." }, pic: 2, to: "10.7.7.21", pk: 9, speed: 14, noise: 16, guide: 0, lose: 2,
    hops: [H([["10.x"], ["10.7.x"], ["*"]], 1, "spec"), H([["10.7.x"], ["10.7.7.x"]], 1, "spec"), H([["10.7.7.x", "broken"], ["10.7.x"], ["10.x"]], 1, "spec"), H([["10.7.7.x"], ["10.7.x"], ["10.77.x"], ["*"]], 0, "spec"), H([["10.7.7.2"], ["10.7.7.21"], ["10.7.7.12"]], 1, "exact")] },
];

/* ---- scene ---- */
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }); } catch { G.screen(`<p>${T("nowebgl")}</p>`); throw new Error("no webgl"); }
renderer.setPixelRatio(Math.min(1.6, devicePixelRatio || 1));
const canvas = renderer.domElement; canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;touch-action:none";
G.stage.prepend(canvas), lookAround(G, renderer);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x050720); scene.fog = new THREE.Fog(0x050720, 25, 95);
const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 200);
scene.add(new THREE.HemisphereLight(0x9fb4ff, 0x120a2a, 0.8));
const sun = new THREE.DirectionalLight(0xffffff, 0.7); sun.position.set(3, 8, 6); scene.add(sun);

const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); return new THREE.CanvasTexture(c); };
const glowTex = tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "#fff"); r.addColorStop(0.25, "#ffffff88"); r.addColorStop(1, "#ffffff00"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const glow = (color, size, opacity = 0.8) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.set(size, size, 1); return s; };
const basic = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, ...extra });

// the cable we fly through: hexagonal light rings and streaks
const rings = [], ringGeo = new THREE.TorusGeometry(7.5, 0.05, 4, 6);
for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(ringGeo, basic(i % 3 ? 0x2440a8 : 0x21d4c5)); m.position.z = -i * 6; m.rotation.z = i * 0.13; scene.add(m); rings.push(m); }
const N = 260, streakPos = new Float32Array(N * 6), streakCol = new Float32Array(N * 6), seeds = [];
for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, r = 4.5 + Math.random() * 6, c = new THREE.Color([0x3fd8ff, 0x8a6bff, 0xff5fd2, 0x3fd8ff][i % 4]);
  seeds.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: -Math.random() * 100, l: 1 + Math.random() * 3 }); for (let k = 0; k < 2; k++) streakCol.set([c.r * (k ? 0.15 : 1), c.g * (k ? 0.15 : 1), c.b * (k ? 0.15 : 1)], i * 6 + k * 3); }
const streakGeo = new THREE.BufferGeometry(); streakGeo.setAttribute("position", new THREE.BufferAttribute(streakPos, 3)); streakGeo.setAttribute("color", new THREE.BufferAttribute(streakCol, 3));
scene.add(new THREE.LineSegments(streakGeo, new THREE.LineBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true })));
// data-centre towers far below and beside the cable
const towerTex = tex(64, 256, (g, w, h) => { g.fillStyle = "#0b1033"; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 12) for (let x = 6; x < w - 6; x += 10) if (Math.random() < 0.55) { g.fillStyle = ["#3fd8ff", "#35e07a", "#ffd23f", "#8a6bff"][Math.floor(Math.random() * 4)]; g.fillRect(x, y, 5, 4); } });
const towers = [];
for (let i = 0; i < 36; i++) { const h = 8 + Math.random() * 18, m = new THREE.Mesh(new THREE.BoxGeometry(2.5, h, 2.5), basic(0xffffff, { map: towerTex })); m.position.set((i % 2 ? 1 : -1) * (12 + Math.random() * 14), -16 + h / 2, -Math.random() * 100); scene.add(m); towers.push(m); }

// you: the lead packet, followed by the rest of the photo
const packetTex = tex(128, 128, (g) => { g.fillStyle = "#fff7df"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#e3a21f"; g.lineWidth = 8; g.strokeRect(4, 4, 120, 120); g.beginPath(); g.moveTo(10, 30); g.lineTo(64, 76); g.lineTo(118, 30); g.stroke(); });
const me = new THREE.Group(), box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.45, 0.62), new THREE.MeshLambertMaterial({ map: packetTex, emissive: 0x554018 }));
me.add(box, glow(0xffd23f, 2.2, 0.55)); scene.add(me);
let swarm = [], trail = [];
const pos = { x: 0, y: -1.9 }, aim = { x: 0, y: -1.9 };

const gate = new THREE.Group(); scene.add(gate);
const noise = []; const noiseGeo = new THREE.IcosahedronGeometry(0.42, 0);
const bursts = [];
function burst(x, y, z, color, n = 26) { if (still) n = 6; for (let i = 0; i < n; i++) { const s = glow(color, 0.5, 1); s.position.set(x, y, z); const a = Math.random() * 7, v = 2 + Math.random() * 6; scene.add(s); bursts.push({ s, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: (Math.random() - 0.5) * 5, t: 0 }); } }

const hud = G.el("", "pp-hud"), labels = G.el("", "pp-labels"), flash = G.el("", "pp-flash"); G.stage.append(labels, flash, hud);
const coach = G.el("", "pp-coach"); G.stage.append(coach);
const css = document.createElement("style"); css.textContent = `
.pp-coach{position:absolute;left:12px;right:12px;bottom:14px;z-index:5;pointer-events:none;text-align:center;font:700 1rem "Chakra Petch",system-ui;color:#fff;background:#0b1033e6;border:2px solid #ffd23f;border-radius:16px;padding:.55rem}.pp-coach b{color:#ffd23f}.pp-coach:empty{display:none}
.pp-hud{position:absolute;left:0;right:0;top:0;display:flex;gap:.5rem;justify-content:space-between;padding:.6rem .7rem;pointer-events:none;font:700 .8rem "Chakra Petch",system-ui;color:#fff}
.pp-hud div{background:#0b1033d9;border:1px solid #ffffff30;border-radius:14px;padding:.35rem .7rem;text-align:center}
.pp-hud b{display:block;font-size:1.15rem;color:#ffd23f;letter-spacing:.03em}
.pp-hud i{display:inline-block;width:.55rem;height:.9rem;margin:0 1px;border-radius:3px;background:#35e07a;font-style:normal}.pp-hud i.off{background:#ffffff26}
.pp-labels{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.pp-tag{position:absolute;transform:translate(-50%,0);background:#050720ee;border:2px solid var(--c);border-radius:12px;padding:.15rem .55rem;font:700 clamp(.85rem,3.8vw,1.25rem) "Chakra Petch",ui-monospace,monospace;color:#fff;white-space:nowrap;text-align:center;box-shadow:0 0 14px var(--c)}
.pp-tag small{display:block;font-size:.68em;color:var(--c)}
.pp-flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .5s}
.pp-build{display:grid;justify-items:center;gap:.6rem}
.pp-photo{display:grid;gap:3px;width:min(15rem,62vw);aspect-ratio:1}
.pp-photo span{background:#ffffff14;border:1px dashed #ffffff44;border-radius:6px;display:grid;place-items:center;font-weight:700;color:#ffffff66;background-repeat:no-repeat}
.pp-photo span.in{border:0;animation:pp-pop .35s}
.pp-tray{display:flex;flex-wrap:wrap;justify-content:center;gap:.4rem;max-width:18rem;min-height:3.4rem}
.pp-tray button{width:3.4rem;height:3.4rem;border-radius:10px;border:2px solid #ffd23f;background-color:#0b1033;background-repeat:no-repeat;color:#fff;font:800 1.1rem "Chakra Petch",system-ui;text-shadow:0 0 4px #000,0 0 8px #000;cursor:pointer}
.pp-tray button.bad{border-color:#ff4d5e;filter:hue-rotate(150deg) contrast(1.6)}.pp-tray button.no{animation:pp-no .3s}
@keyframes pp-pop{from{transform:scale(1.5);filter:brightness(2.5)}}@keyframes pp-no{25%{translate:-6px 0}75%{translate:6px 0}}`; document.head.append(css);

let st = null, stop = null, tags = [];
const SPOTS = { 2: [[-1.35, -0.1], [1.35, -0.1]], 3: [[-1.35, 1.1], [1.35, 1.1], [0, -1.55]], 4: [[-1.35, 1.35], [1.35, 1.35], [-1.35, -1.6], [1.35, -1.6]] };
const FAR = -62;

function resize() { const w = G.stage.clientWidth, h = G.stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  camera.userData.dist = Math.max(7, 3.1 / (Math.tan(35 * Math.PI / 180) * camera.aspect)); if (!st) { camera.position.set(0, 0.8, camera.userData.dist); renderer.render(scene, camera); } }
new ResizeObserver(resize).observe(G.stage); resize();

function buildGate() {
  while (gate.children.length) gate.remove(gate.children[0]); labels.innerHTML = ""; tags = [];
  const hop = st.L.hops[st.hop], spots = SPOTS[hop.p.length];
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), basic(0x8a6bff, { wireframe: true })); core.position.set(0, 3.9, -0.5); core.userData.spin = 1; gate.add(core, Object.assign(glow(0x8a6bff, 4, 0.6), {}));
  gate.children[gate.children.length - 1].position.set(0, 3.9, -0.6);
  hop.p.forEach(([label, flag], i) => {
    const [x, y] = spots[i], color = flag === "broken" ? 0xff4d5e : flag === "jam" ? 0xffa02e : [0x3fd8ff, 0xff5fd2, 0x35e07a, 0xffd23f][i];
    const g = new THREE.Group(); g.position.set(x, y, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.11, 10, flag === "broken" ? 20 : 40, flag === "broken" ? Math.PI * 1.55 : Math.PI * 2), basic(color));
    const inner = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.035, 6, 6), basic(color)); inner.userData.spin = i % 2 ? -1.4 : 1.4;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.95, 30), basic(color, { transparent: true, opacity: flag === "broken" ? 0.06 : 0.17, depthWrite: false }));
    g.add(ring, inner, disc, glow(color, 3.4, 0.3)); gate.add(g);
    if (flag === "jam") for (let k = 0; k < 7; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.3), basic(0xffc46b)); c.position.set((Math.random() - 0.5) * 1.3, (Math.random() - 0.5) * 1.1, 0.1 + k * 0.35); c.userData.jig = Math.random() * 7; g.add(c); }
    const el = G.el(`${label === "*" ? T("other") : label}${flag ? `<small>${T(flag)}</small>` : ""}`, "pp-tag"); el.style.setProperty("--c", "#" + color.toString(16).padStart(6, "0")); labels.append(el);
    tags.push({ el, x, y, ring: g });
  });
  gate.position.z = st.z;
}

function hudPaint() { const L = st.L; coach.innerHTML = `\u261D ${T("coach")} <b>${L.to}</b>`; hud.innerHTML = `<div>${T("hops")}<b>${st.hop + 1}/${L.hops.length}</b></div><div>${T("send")}<b>${L.to}</b></div><div>${T("ttl")}<b>${[0, 1, 2].map((i) => `<i class="${i < st.ttl ? "" : "off"}"></i>`).join("")}</b></div>`; }
function wash(color) { flash.style.transition = "none"; flash.style.background = `radial-gradient(transparent 35%, ${color})`; flash.style.opacity = still ? 0.35 : 0.85; requestAnimationFrame(() => { flash.style.transition = "opacity .7s"; flash.style.opacity = 0; }); }

function startLevel(n) {
  G.closeScreen(); stop && stop(); closeLesson && closeLesson(); closeLesson = null; labels.innerHTML = ""; hud.innerHTML = ""; coach.innerHTML = "";
  if (n === 0) { st = null; gate.visible = false; music.start(); closeLesson = runLesson(G, { THREE, url: photo(0), done: () => { closeLesson = null; G.win(0, 3, G.lang === "es" ? "Ahora vuela como un paquete." : "Now fly as a packet.", startLevel); } }); return; }
  const i = n - 1, L = LV[i];
  const s = G.screen(`<h2>${G.t(L.t)}</h2><p>${G.t(L.i)}</p><p>${i ? T("steer") : T("table")}</p><button type="button" class="pk-btn" id="pp-go">${T("start")}</button>`);
  s.querySelector("#pp-go").onclick = () => { G.closeScreen(); music.start(); fly(i); };
}
function fly(i) {
  const L = LV[i];
  st = { i, L, hop: 0, z: FAR, ttl: 3, wrong: 0, hit: 0, t: 0, over: false, noiseAt: 2, stall: 0 };
  swarm.forEach((m) => scene.remove(m)); noise.splice(0).forEach((n) => scene.remove(n));
  swarm = Array.from({ length: L.pk - 1 }, () => { const m = new THREE.Mesh(box.geometry, box.material); m.scale.setScalar(0.5); scene.add(m); return m; });
  trail = []; pos.x = aim.x = 0; pos.y = aim.y = -1.9; flash.style.opacity = 0;
  gate.visible = true; buildGate(); hudPaint(); G.toast(T("steer"), 2600);
  stop = G.loop(update);
}

function pass() {
  const hop = st.L.hops[st.hop], spots = SPOTS[hop.p.length];
  let best = -1, bd = 1.25; spots.forEach(([x, y], i) => { const d = Math.hypot(pos.x - x, pos.y - y); if (d < bd) { bd = d; best = i; } });
  if (best < 0) { G.sfx.play("click"); G.toast(T("miss"), 1400); st.z = FAR * 0.45; return; }
  const [label, flag] = hop.p[best];
  if (best === hop.a) {
    G.sfx.play("pickup"); buzz(20); burst(pos.x, pos.y, 0, 0x35e07a); wash("#35e07a");
    G.toast(`${T("ok")}. ${hop.w === "def" || hop.w === "spec" || hop.w === "broken" || hop.w === "jam" ? T("why")[hop.w] : `${st.L.to} ${T("why")[hop.w]}`}`, 2800);
    st.hop++; st.ttl = 3;
    if (st.hop >= st.L.hops.length) return arrive();
    st.z = FAR; buildGate();
  } else {
    st.wrong++; st.ttl--; G.sfx.play("wrong"); buzz([60, 40, 60]); burst(pos.x, pos.y, 0, 0xff4d5e); wash("#ff4d5e");
    const right = hop.p[hop.a][0];
    const why = flag === "broken" || flag === "jam" ? T("why")[flag] : `${st.L.to} → ${right === "*" ? T("other") : right}. ${T("why")[hop.w] && (hop.w === "def" || hop.w === "spec") ? T("why")[hop.w] : ""}`;
    if (st.ttl <= 0) { st.ttl = 3; G.toast(T("resent"), 3600); } else G.toast(why, 3600);
    st.z = FAR * 1.1;
  }
  hudPaint();
}

function arrive() {
  st.over = true; labels.innerHTML = ""; coach.innerHTML = ""; gate.visible = false; G.sfx.play("levelup"); buzz([30, 30, 90]); burst(0, 0, -3, 0xffd23f, 60); wash("#ffd23f"); G.toast(T("arrive"), 1200);
  setTimeout(rebuild, 1100);
}

// the four photos are drawn here, so nothing to download
function photo(kind) {
  const c = document.createElement("canvas"); c.width = c.height = 240; const g = c.getContext("2d");
  const disc = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const bg = (a, b) => { const gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 240, 240); };
  const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); };
  if (kind === 0) { bg("#ff9a5a", "#ffe08a"); disc(175, 70, 32, "#fff6c9"); poly([[0, 240], [80, 100], [165, 240]], "#5a4b8a"); poly([[70, 240], [165, 120], [240, 240]], "#3b3266"); poly([[80, 100], [62, 132], [100, 133]], "#fff"); }
  else if (kind === 1) { bg("#0b1033", "#3b2b7a"); for (let i = 0; i < 40; i++) disc((i * 97) % 240, (i * 53) % 240, 1.5, "#fff"); poly([[120, 30], [152, 95], [152, 165], [88, 165], [88, 95]], "#eef2ff"); disc(120, 105, 18, "#3fd8ff"); poly([[88, 130], [58, 185], [88, 165]], "#ff4d5e"); poly([[152, 130], [182, 185], [152, 165]], "#ff4d5e"); poly([[100, 165], [120, 225], [140, 165]], "#ffb02e"); }
  else if (kind === 2) { bg("#7fe3d0", "#b7f5a0"); poly([[55, 95], [62, 35], [105, 68]], "#f29b38"); poly([[185, 95], [178, 35], [135, 68]], "#f29b38"); disc(120, 135, 78, "#ffb24d"); disc(90, 122, 14, "#2b2340"); disc(150, 122, 14, "#2b2340"); disc(95, 117, 5, "#fff"); disc(155, 117, 5, "#fff"); poly([[108, 148], [132, 148], [120, 162]], "#e0567a"); g.strokeStyle = "#7a4a1a"; g.lineWidth = 3; [[40, 150], [40, 172], [200, 150], [200, 172]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x < 120 ? 90 : 150, 160); g.lineTo(x, y); g.stroke(); }); }
  else { bg("#1f7bff", "#12d6c5"); for (let i = 0; i < 9; i++) disc(30 + ((i * 71) % 190), 30 + ((i * 43) % 80), 6, "#ffffff55"); g.fillStyle = "#ff7a3d"; g.beginPath(); g.ellipse(115, 135, 72, 46, 0, 0, 7); g.fill(); poly([[175, 135], [228, 92], [228, 180]], "#ff5f6d"); g.fillStyle = "#fff"; g.fillRect(105, 92, 18, 88); disc(75, 122, 12, "#fff"); disc(72, 122, 6, "#111"); poly([[0, 240], [30, 180], [48, 240], [70, 195], [96, 240]], "#0d8f7a"); }
  return c.toDataURL();
}

function rebuild() {
  stop && stop();
  const L = st.L, n = L.pk, cols = n === 4 ? 2 : 3, rows = n / cols, url = photo(L.pic);
  const bg = (k) => `background-image:url(${url});background-size:${cols * 100}% ${rows * 100}%;background-position:${((k % cols) / (cols - 1)) * 100}% ${rows > 1 ? (Math.floor(k / cols) / (rows - 1)) * 100 : 0}%`;
  const order = [...Array(n).keys()].sort(() => Math.random() - 0.5);
  const missing = new Set(order.slice(0, L.lose || 0));
  const damaged = new Set(order.slice(L.lose || 0, (L.lose || 0) + Math.min(2, st.hit)));
  const s = G.screen(`<div class="pp-build"><h2>${T("build")}</h2><p>${T("order")}</p><div class="pp-photo" style="grid-template-columns:repeat(${cols},1fr)">${[...Array(n).keys()].map((k) => `<span>${k + 1}</span>`).join("")}</div><p class="pp-say" aria-live="polite"></p><div class="pp-tray"></div></div>`);
  const slots = s.querySelectorAll(".pp-photo span"), tray = s.querySelector(".pp-tray"), say = s.querySelector(".pp-say");
  let next = 0, slips = 0;
  const add = (k, bad) => { const b = document.createElement("button"); b.type = "button"; b.textContent = k + 1; b.dataset.k = k; b.style.cssText = bg(k); if (bad) b.className = "bad"; b.onclick = () => tap(b, k); tray.append(b); };
  function resend(k, text) {
    say.textContent = `#${k + 1} ${text}`;
    const b = document.createElement("button"); b.type = "button"; b.className = "pk-btn"; b.textContent = T("again");
    b.onclick = () => { b.remove(); say.textContent = ""; G.sfx.play("click"); add(k); }; say.append(document.createElement("br"), b);
  }
  function check() { if (next < n && missing.has(next)) { missing.delete(next); resend(next, T("lost")); } }
  function tap(b, k) {
    if (b.classList.contains("bad")) { G.sfx.play("wrong"); b.remove(); damaged.delete(k); resend(k, T("bad")); return; }
    if (k !== next) { slips++; b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); G.sfx.play("wrong"); return; }
    b.remove(); slots[k].textContent = ""; slots[k].style.cssText = bg(k); slots[k].classList.add("in"); G.sfx.play("pickup"); buzz(15); next++;
    if (next === n) { const bad = st.wrong + st.hit + slips; setTimeout(() => G.win(st.i + 1, bad <= 1 ? 3 : bad <= 4 ? 2 : 1, `<img src="${url}" alt="" width="160" height="160" style="border-radius:14px;display:block;margin:0 auto .4rem">${T("done")} → ${L.to}`, startLevel), 700); } else check();
  }
  order.filter((k) => !missing.has(k)).forEach((k) => add(k, damaged.has(k)));
  check();
}

const v = new THREE.Vector3();
function update(dt) {
  st.t += dt;
  const jam = st.stall > 0 ? 0.35 : 1; st.stall -= dt;
  // ease off near a router so the addresses can be read
  const speed = st.over ? 26 : st.L.speed * jam * (st.z > -34 ? 0.55 : 1.5), move = speed * dt;
  pos.x += (aim.x - pos.x) * Math.min(1, dt * 9); pos.y += (aim.y - pos.y) * Math.min(1, dt * 9);
  me.position.set(pos.x, pos.y, 0); box.rotation.z = (pos.x - aim.x) * 0.45; box.rotation.x = (aim.y - pos.y) * 0.3; box.rotation.y = Math.sin(st.t * 2) * 0.25;
  trail.unshift([pos.x, pos.y]); if (trail.length > 90) trail.pop();
  swarm.forEach((m, i) => { const p = trail[Math.min(trail.length - 1, (i + 1) * 5)] || [pos.x, pos.y]; m.position.set(p[0] + Math.sin(st.t * 3 + i) * 0.14, p[1] - 0.12 * ((i % 3) - 1), 0.55 * (i + 1) * 0.8); m.rotation.y = st.t * 2 + i; });
  rings.forEach((r) => { r.position.z += move; if (r.position.z > 12) r.position.z -= 108; });
  towers.forEach((m) => { m.position.z += move * 0.6; if (m.position.z > 14) m.position.z -= 110; });
  seeds.forEach((s, i) => { s.z += move * 1.6; if (s.z > 10) s.z -= 105; streakPos.set([s.x, s.y, s.z, s.x, s.y, s.z - s.l * (still ? 0.3 : 1)], i * 6); }); streakGeo.attributes.position.needsUpdate = true;
  if (!st.over) {
    st.z += move; gate.position.z = st.z;
    if (st.L.noise) { st.noiseAt -= dt; if (st.noiseAt <= 0 && st.z < -40) { st.noiseAt = 16 / st.L.noise; const m = new THREE.Mesh(noiseGeo, basic(0xff3355, { wireframe: true })); m.add(glow(0xff3355, 1.7, 0.7)); m.position.set((Math.random() - 0.5) * 3.6, (Math.random() - 0.5) * 3.6, -45); scene.add(m); noise.push(m); } }
    if (st.z >= 0) pass();
  }
  gate.traverse((o) => { if (o.userData.spin) { o.rotation.z += dt * o.userData.spin; o.rotation.y += dt * 0.4 * (o.geometry?.type === "OctahedronGeometry" ? 1 : 0); } if (o.userData.jig !== undefined) o.position.x += Math.sin(st.t * 9 + o.userData.jig) * 0.004; });
  for (let i = noise.length - 1; i >= 0; i--) {
    const m = noise[i]; m.position.z += move; m.rotation.x += dt * 5; m.rotation.y += dt * 4;
    const hit = Math.abs(m.position.z) < 0.6 && Math.hypot(m.position.x - pos.x, m.position.y - pos.y) < 0.65;
    if (hit) { st.hit++; G.sfx.play("wrong"); buzz(80); wash("#ff3355"); G.toast(T("noise"), 1300); }
    if (hit || m.position.z > 8) { scene.remove(m); noise.splice(i, 1); }
  }
  for (let i = bursts.length - 1; i >= 0; i--) { const b = bursts[i]; b.t += dt; b.s.position.x += b.vx * dt; b.s.position.y += b.vy * dt; b.s.position.z += b.vz * dt; b.s.material.opacity = 1 - b.t * 1.4; if (b.t > 0.7) { scene.remove(b.s); b.s.material.dispose(); bursts.splice(i, 1); } }
  music.tension(st.z > -30 && !st.over ? 0.7 : 0.25);
  const D = camera.userData.dist; camera.position.set(pos.x * 0.18, 0.8 + pos.y * 0.18, D); camera.lookAt(pos.x * 0.08, pos.y * 0.08, -6); camera.updateMatrixWorld();
  const w = G.stage.clientWidth, h = G.stage.clientHeight;
  const guide = st.i === 0 ? st.hop < st.L.guide : st.hop < (st.L.guide || 0);
  tags.forEach((tg, i) => {
    v.set(tg.x, tg.y - 1.12, gate.position.z).project(camera);
    const near = Math.max(0, Math.min(1, (gate.position.z + 55) / 30));
    /* far away the rings bunch together: keep their addresses apart so all can be read */
    let sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h; const half = tg.el.offsetWidth / 2;
    if (tg.x < 0) sx = Math.min(sx, w / 2 - half - 6); else if (tg.x > 0) sx = Math.max(sx, w / 2 + half + 6);
    if (tags.length > 2) sy = tg.y > 0 ? Math.min(sy, h * 0.47) : Math.max(sy, h * 0.55);
    tg.el.style.left = Math.max(half + 2, Math.min(w - half - 2, sx)) + "px"; tg.el.style.top = sy + "px";
    tg.el.style.opacity = st.over ? 0 : Math.max(0.55, near); tg.el.style.scale = 0.85 + near * 0.15;
    if (guide && st.L.hops[st.hop]?.a === i) tg.ring.scale.setScalar(1 + Math.sin(st.t * 6) * 0.07);
  });
  renderer.render(scene, camera);
}

/* steer: drag anywhere (relative, so the thumb never covers the packet), or arrow keys */
let grab = null;
const clampAim = () => { aim.x = Math.max(-2.1, Math.min(2.1, aim.x)); aim.y = Math.max(-2.5, Math.min(2.2, aim.y)); };
canvas.addEventListener("pointerdown", (e) => { canvas.setPointerCapture(e.pointerId); grab = { x: e.clientX, y: e.clientY, ax: aim.x, ay: aim.y }; });
canvas.addEventListener("pointermove", (e) => { if (!grab) return; const k = 6.5 / Math.max(280, G.stage.clientWidth); aim.x = grab.ax + (e.clientX - grab.x) * k * 1.3; aim.y = grab.ay - (e.clientY - grab.y) * k * 1.3; clampAim(); });
["pointerup", "pointercancel"].forEach((n) => canvas.addEventListener(n, () => (grab = null)));
addEventListener("keydown", (e) => { const d = { ArrowLeft: [-0.7, 0], ArrowRight: [0.7, 0], ArrowUp: [0, 0.7], ArrowDown: [0, -0.7] }[e.key]; if (d) { e.preventDefault(); aim.x += d[0]; aim.y += d[1]; clampAim(); } });

const menu = () => { stop && stop(); closeLesson && closeLesson(); closeLesson = null; st = null; labels.innerHTML = ""; hud.innerHTML = ""; coach.innerHTML = ""; flash.style.opacity = 0; G.menu(startLevel, { en: "You are the data. Fly your photo across the network and get every packet home.", es: "Tú eres los datos. Lleva tu foto por la red y haz llegar todos los paquetes." }); };
G.onLang = menu;
menu();
window.__pp = { get st() { return st; }, aim, update, spots: SPOTS, fly, levels: LV };
