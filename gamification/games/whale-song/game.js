/* Whale Song: swim forward, seen from behind your whale, through a living ocean. Four species, each with its own body,
   food and way of hunting. Level 1 explains the two kinds of mouth. No fail state: out of air, the whale simply rises. */
import { lookAround } from "../../engine/pl-view.js?v=2";
import { createSurface } from "./surface.js?v=1";
import { aquarium } from "../../engine/pl-aquarium.js?v=1";
import { loadThree } from "../../engine/game/assets.js?v=29";
import { createGame } from "../../engine/pl-kit.js?v=8";
import { createMusic } from "../../engine/pl-music.js?v=3";
import { createVoice } from "../../engine/pl-voice.js?v=4";
import { SPECIES, ORDER, buildWhale } from "./whales.js?v=2";
import { createExplorer } from "./explore.js?v=4";

const G = createGame({ id: "whale-song", name: { en: "Whale Song", es: "Canto de ballena" }, levels: 5, theme: { bg: "#031424", sig: "#5ef2ff" }, help: {
  en: { title: "How to play", ok: "Got it", items: [["Goal", "Feed your whale. Each species eats its own food."], ["Do this", "Drag to steer while you swim forward. Press the big button to hunt. Swim up to breathe."], ["Tip", "The arrow points to the nearest food."]] },
  es: { title: "Cómo se juega", ok: "Entendido", items: [["Objetivo", "Alimenta a tu ballena. Cada especie come lo suyo."], ["Qué hacer", "Arrastra para dirigir mientras nadas. Pulsa el botón grande para cazar. Sube a respirar."], ["Pista", "La flecha señala la comida más cercana."]] } } });
const music = createMusic(G, { root: 43, bpm: 52, scale: [0, 2, 4, 7, 9], prog: [[0, [0, 4, 7]]], vol: 0.55 });
const voice = createVoice(G, music);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TX = {
  en: { intro: "Swim as four real whales. Each one eats something different.", lunge: "LUNGE", bubbles: "BUBBLE NET", click: "CLICK", dash: "DASH", air: "Air", breathe: "Swim UP to breathe", gasp: "Out of air. Rising to breathe.", blow: "Whoosh! Fresh air.", oxy: "Oxygenating blood at the surface\u2026", food: { krill: "krill cloud", fish: "school of fish", squid: "squid", salmon: "salmon" },
    go: (f) => `Follow the arrow to the ${f}`, now: (a) => `Now press ${a}!`, deep: "Squid live deep. Swim DOWN into the dark", echo: "Press CLICK to find squid", miss: "Get closer first", net: "Bubbles are trapping the fish. Press LUNGE!", won: (n) => `Well fed. ${n}` },
  es: { intro: "Nada como cuatro ballenas reales. Cada una come algo distinto.", lunge: "EMBESTIR", bubbles: "RED DE BURBUJAS", click: "CHASQUIDO", dash: "ACELERAR", air: "Aire", breathe: "Sube a respirar", gasp: "Sin aire. Subiendo a respirar.", blow: "¡Fuuu! Aire fresco.", oxy: "Oxigenando la sangre en la superficie\u2026", food: { krill: "nube de kril", fish: "banco de peces", squid: "calamar", salmon: "salmón" },
    go: (f) => `Sigue la flecha: ${f}`, now: (a) => `¡Ahora pulsa ${a}!`, deep: "Los calamares viven abajo. Baja a la oscuridad", echo: "Pulsa CHASQUIDO para hallar calamares", miss: "Acércate primero", net: "Las burbujas atrapan los peces. ¡EMBESTIR!", won: (n) => `Bien alimentada. ${n}` }
};
const T = (k) => TX[G.lang][k];

let THREE, renderer, scene, camera, lin, S = null, running = false, keys = {}, drag = null, W = null, U, seat = { i: 0 };
const css = document.createElement("style"); css.textContent = `
.ws-top{position:absolute;left:8px;right:8px;top:8px;z-index:6;pointer-events:none;color:#fff;font:600 12.5px/1.35 system-ui;background:rgba(3,18,34,.78);border:1px solid #5ef2ff55;border-radius:16px;padding:8px 12px}.ws-top b{font:900 17px system-ui;color:#5ef2ff}.ws-top em{font-style:normal;opacity:.8}
.ws-bars{display:flex;align-items:center;gap:10px;margin-top:6px;font:800 13px system-ui}.ws-air{flex:1;height:10px;border-radius:6px;background:#ffffff22;overflow:hidden}.ws-air i{display:block;height:100%;background:linear-gradient(90deg,#5ef2ff,#b8fbff)}
.ws-coach{position:absolute;left:12px;right:12px;bottom:112px;z-index:6;pointer-events:none;text-align:center;font:800 15px system-ui;color:#fff;background:rgba(3,18,34,.85);border:2px solid #ffd23f;border-radius:16px;padding:8px}.ws-coach:empty{display:none}
.ws-act{position:absolute;left:50%;transform:translateX(-50%);bottom:14px;z-index:7;min-width:220px;height:84px;border-radius:42px;border:4px solid #fff;background:radial-gradient(circle at 40% 25%,#9ffaff,#108bb0);color:#032030;font:900 20px system-ui;cursor:pointer;touch-action:none;user-select:none;box-shadow:0 8px 24px #0009}.ws-act.ready{animation:ws-p .8s infinite alternate}@keyframes ws-p{to{box-shadow:0 0 34px 8px #ffd23f}}.ws-act:active{transform:translateX(-50%) scale(.95)}
.ws-arrow{position:absolute;left:0;top:0;z-index:5;pointer-events:none;width:44px;height:44px;margin:-22px 0 0 -22px;font:900 34px/44px system-ui;text-align:center;color:#ffd23f;text-shadow:0 0 8px #000,0 0 14px #000}
.ws-lesson{position:absolute;inset:0;z-index:15;overflow:auto;padding:14px;text-align:center;color:#fff;font:600 15px/1.45 system-ui;background:radial-gradient(120% 80% at 50% 0,#0e5a80,#02101f 75%)}.ws-lesson h2{color:#5ef2ff;margin:4px 0 8px}
.ws-card{display:block;width:100%;max-width:420px;margin:8px auto;text-align:left;border:2px solid #5ef2ff66;border-radius:16px;background:#04243a;color:#fff;padding:10px 12px;font:600 14px/1.4 system-ui;cursor:pointer}.ws-card b{display:block;font:900 17px system-ui}.ws-card span{display:none}.ws-card.open{border-color:#ffd23f}.ws-card.open span{display:block;margin-top:4px}
.ws-mouth{width:min(320px,90%);height:auto;display:block;margin:6px auto}.pl-cap{top:auto!important;bottom:170px}`; document.head.append(css);
const top = G.el("", "ws-top"), coach = G.el("", "ws-coach"), arrow = G.el("\u27A4", "ws-arrow"), act = document.createElement("button"); act.type = "button"; act.className = "ws-act";
G.stage.append(top, coach, arrow, act);
const hudShow = (on) => [top, coach, arrow, act].forEach((e) => (e.style.display = on ? "" : "none")); hudShow(false);

/* ---------- the ocean ---------- */
const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
const dot = (col) => canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 1, 32, 32, 31); r.addColorStop(0, col); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
function makeOcean(depth) {
  const g = new THREE.Group(); scene.add(g);
  const caustic = canvasTex(256, 256, (x) => { x.fillStyle = "#000"; x.fillRect(0, 0, 256, 256); x.strokeStyle = "rgba(190,245,255,.55)"; x.lineWidth = 3; const pts = [...Array(30)].map(() => [Math.random() * 256, Math.random() * 256]); pts.forEach(([a, b]) => [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]].forEach(([ox, oy]) => pts.map(([c, d]) => [Math.hypot(c - a, d - b), c, d]).sort((p, q) => p[0] - q[0]).slice(1, 4).forEach(([, c, d]) => { x.beginPath(); x.moveTo(a + ox, b + oy); x.quadraticCurveTo((a + c) / 2 + 12 + ox, (b + d) / 2 - 8 + oy, c + ox, d + oy); x.stroke(); }))); });
  caustic.wrapS = caustic.wrapT = THREE.RepeatWrapping;
  const surfTex = caustic.clone(); surfTex.needsUpdate = true; surfTex.repeat.set(9, 9);
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), new THREE.MeshBasicMaterial({ map: surfTex, color: 0x9fe8ff, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })); surf.rotation.x = Math.PI / 2; surf.position.y = 0.6; g.add(surf);
  const floorTex = caustic.clone(); floorTex.needsUpdate = true; floorTex.repeat.set(12, 12);
  const fgeo = new THREE.PlaneGeometry(160, 160, 60, 60); fgeo.rotateX(-Math.PI / 2); const p = fgeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 0.19) * 1.2 + Math.cos(p.getZ(i) * 0.23) * 1.4 + Math.random() * 0.4); fgeo.computeVertexNormals();
  const floor = new THREE.Mesh(fgeo, new THREE.MeshStandardMaterial({ color: lin(0x6f7f6a), roughness: 0.95, emissive: lin(0x88d8e8), emissiveMap: floorTex, emissiveIntensity: 0.3 })); floor.position.y = -depth - 4; g.add(floor);
  const rayTex = canvasTex(64, 256, (x) => { const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(200,245,255,.5)"); gr.addColorStop(1, "rgba(200,245,255,0)"); x.fillStyle = gr; for (let i = 0; i < 64; i++) { x.globalAlpha = Math.pow(Math.sin((i / 63) * Math.PI), 2); x.fillRect(i, 0, 1, 256); } });
  const rays = [...Array(11)].map((_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2 + Math.random() * 4, 34), new THREE.MeshBasicMaterial({ map: rayTex, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.userData = { x: (Math.random() - 0.5) * 50, z: -i * 7 - 8, p: Math.random() * 6 }; m.rotation.z = 0.22; g.add(m); return m; });
  /* drifting specks: the thing that makes you feel you are moving */
  const n = 1400, sp = new Float32Array(n * 3); for (let i = 0; i < n; i++) sp.set([(Math.random() - 0.5) * 44, (Math.random() - 0.5) * 30, -Math.random() * 60], i * 3);
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); const snow = new THREE.Points(sg, new THREE.PointsMaterial({ map: dot("rgba(220,250,255,.9)"), size: 0.16, transparent: true, depthWrite: false })); snow.frustumCulled = false; g.add(snow);
  /* rocks and kelp that slide past */
  const rockMat = new THREE.MeshStandardMaterial({ color: lin(0x3d5a55), roughness: 1, flatShading: true }), kelpMat = new THREE.MeshStandardMaterial({ color: lin(0x3f8a4a), roughness: 0.8, side: THREE.DoubleSide, emissive: lin(0x0c2a14) });
  const props = [...Array(46)].map((_, i) => { const o = new THREE.Group(); if (i % 3) { const r = new THREE.Mesh(new THREE.IcosahedronGeometry(1 + Math.random() * 3, 1), rockMat); r.scale.y = 0.6 + Math.random() * 1.6; o.add(r); } else for (let k = 0; k < 5; k++) { const h = 5 + Math.random() * 9, blade = new THREE.PlaneGeometry(0.45, h, 1, 14); const q = blade.attributes.position; for (let j = 0; j < q.count; j++) q.setX(j, q.getX(j) + Math.sin(q.getY(j) * 1.1 + k) * 0.35); blade.computeVertexNormals(); const m = new THREE.Mesh(blade, kelpMat); m.position.set(Math.random() * 2 - 1, h / 2, Math.random() * 2 - 1); o.add(m); } o.position.set((Math.random() < 0.5 ? -1 : 1) * (7 + Math.random() * 22), -depth - 3, -i * 3); g.add(o); return o; });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(150, 24, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { mid: { value: new THREE.Color() } }, vertexShader: "varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }", fragmentShader: "uniform vec3 mid; varying vec3 v; void main(){ float up = smoothstep(0.0, 0.8, v.y); float down = smoothstep(0.0, 0.7, -v.y); vec3 c = mid * (1.0 - 0.6 * down) + mid * 2.2 * up; gl_FragColor = linearToOutputTexel(vec4(c,1.0)); }" })); dome.renderOrder = -1; g.add(dome);
  return { g, surf, surfTex, floor, floorTex, rays, snow, props, dome };
}

/* ---------- food ---------- */
function makeFood(kind) {
  const g = new THREE.Group(); g.userData.kind = kind;
  if (kind === "krill") { const n = 800, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const r = Math.cbrt(Math.random()) * 2.2, a = Math.random() * 6.28, b = Math.acos(2 * Math.random() - 1); p.set([r * Math.sin(b) * Math.cos(a) * 1.3, r * Math.cos(b) * 0.8, r * Math.sin(b) * Math.sin(a)], i * 3); } const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
    const shrimp = canvasTex(64, 64, (x) => { x.strokeStyle = "#ff8a70"; x.lineWidth = 11; x.lineCap = "round"; x.beginPath(); x.arc(32, 30, 17, 3.4, 6.9); x.stroke(); x.lineWidth = 2.5; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(18 + i * 6, 30); x.lineTo(14 + i * 6, 54); x.stroke(); } x.fillStyle = "#200"; x.beginPath(); x.arc(47, 25, 3.5, 0, 7); x.fill(); });
    g.add(new THREE.Points(geo, new THREE.PointsMaterial({ map: shrimp, size: 0.6, transparent: true, alphaTest: 0.15 }))); const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot("rgba(255,120,110,.8)"), transparent: true, depthWrite: false })); glow.scale.set(7, 4.5, 1); g.add(glow); }
  else if (kind === "squid") { const m = new THREE.MeshStandardMaterial({ color: lin(0xd9566a), roughness: 0.35, emissive: lin(0x50121c) });
    const mantle = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 1.5], [0.22, 1.2], [0.4, 0.6], [0.36, -0.1], [0.24, -0.3]].map(([x, y]) => new THREE.Vector2(x, y)), 20), m); g.add(mantle);
    [-1, 1].forEach((s) => { const f = new THREE.Mesh(new THREE.CircleGeometry(0.42, 3), m.clone()); f.material.side = THREE.DoubleSide; f.position.set(s * 0.34, 1, 0); f.rotation.z = s < 0 ? Math.PI : 0; g.add(f); const e = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x335566 })); e.position.set(s * 0.27, -0.2, 0.15); g.add(e); const pu = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0x000000 })); pu.position.set(s * 0.37, -0.2, 0.2); g.add(pu); });
    g.userData.arms = [...Array(10)].map((_, i) => { const a = (i / 10) * 6.28, len = i < 2 ? 2.6 : 1.5, curve = new THREE.CatmullRomCurve3([[0, 0, 0], [0.12, -len * 0.4, 0], [-0.05, -len * 0.75, 0], [0.14, -len, 0]].map((v) => new THREE.Vector3(...v))); const arm = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.055, 6), m), h = new THREE.Group(); h.add(arm); h.position.set(Math.cos(a) * 0.17, -0.3, Math.sin(a) * 0.17); h.rotation.y = -a; g.add(h); return h; });
    g.scale.setScalar(1.15); g.userData.mat = m; }
  else { const big = kind === "salmon", n = big ? 1 : 140;
    const body = new THREE.SphereGeometry(0.2, 10, 8); body.scale(0.45, 0.75, 1.9); const tail = new THREE.ConeGeometry(0.17, 0.26, 3); tail.rotateX(-Math.PI / 2); tail.scale(0.2, 1, 1); tail.translate(0, 0, 0.46);
    const mat = new THREE.MeshStandardMaterial({ color: lin(big ? 0xd98a7a : 0xbfd8e6), roughness: 0.25, metalness: 0.55, emissive: lin(big ? 0x3a1410 : 0x1c3644) });
    const a = new THREE.InstancedMesh(body, mat, n), b = new THREE.InstancedMesh(tail, mat, n); a.frustumCulled = b.frustumCulled = false; g.add(a, b);
    g.userData.fish = [...Array(n)].map(() => ({ a: Math.random() * 6.28, r: 0.5 + Math.random() * 1.9, h: (Math.random() - 0.5) * 2.2, v: 0.8 + Math.random() * 1.2 })); g.userData.meshes = [a, b]; g.userData.size = big ? 2.4 : 0.85; }
  return g;
}
/* prey shows as a tiny glint long before you reach it, so there is time to line up (standards 3t) */
function foodZ(f, first) { const k = f.userData.kind, near = k === "squid", slow = k === "salmon"; if (near) return S.z - (first !== undefined ? 26 + first * 20 : 62 + Math.random() * 30);
  if (first !== undefined) return S.z - (slow ? 30 + first * 28 : 45 + first * 42);
  const far = Math.min(S.z - (slow ? 70 : 110), ...S.food.filter((q) => q !== f).map((q) => q.position.z - (slow ? 28 : 42))); return Math.max(far, S.z - 190); }
function beacon(f) { if (f.userData.kind === "squid") return f; f.traverse((o) => { if (o.material) { o.material.fog = false; o.material.needsUpdate = true; } });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, "rgba(255,214,190,.95)"); g.addColorStop(1, "rgba(255,150,120,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); glow.scale.setScalar(6); f.add(glow); f.userData.glow = glow; return f; }
function place(f, first) { const sp = S.sp; f.userData.eaten = 0; f.userData.net = 0; f.userData.seen = 0; f.visible = true; f.scale.setScalar(f.userData.kind === "squid" ? 1.15 : 1);
  const low = f.userData.kind === "squid" ? sp.depth * 0.45 : 3, high = f.userData.kind === "squid" ? sp.depth - 3 : Math.min(sp.depth - 6, 14);
  f.position.set((Math.random() - 0.5) * 12, -(low + Math.random() * (high - low)), foodZ(f, first)); if (f.userData.kind === "squid" && first === 0) f.position.set(2, -low - 2, S.z - 42); }

/* ---------- a swim ---------- */
function startLevel(n) {
  G.closeScreen(); if (lessonBox) { lessonBox.remove(); lessonBox = null; } stop();
  if (n === 0) return lesson();
  const id = ORDER[n - 1], sp = SPECIES[id];
  S = { n, id, sp, x: 0, y: -7, z: 0, vx: 0, vy: 0, air: 1, eaten: 0, t: 0, lunge: 0, boost: 0, gulp: 0, ping: -9, gasp: false, over: false, breaths: 0, gasps: 0, food: [], bubbles: [] };
  S.ocean = makeOcean(sp.depth); U = { uPhase: { value: 0 }, uAmp: { value: 0.5 }, uGulp: { value: 0 } }; W = buildWhale(THREE, id, U, lin); scene.add(W);
  S.food = [0, 1, 2, 3].map((i) => { const f = beacon(makeFood(sp.food)); scene.add(f); place(f, i); return f; });
  S.ring = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshBasicMaterial({ color: 0x5ef2ff, wireframe: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(S.ring);
  S.sky = createSurface(THREE, scene, { krill: "gulf", fish: "arctic", squid: "nz", salmon: "nz" }[sp.food], lin); camera.far = 900; camera.updateProjectionMatrix();
  camera.position.set(0, -2, 15); running = true; hudShow(true); music.start(); voice.speak("sp-" + id, true); paint(); G.toast(sp[G.lang].how, 4800); frame.l = 0; requestAnimationFrame(frame);
}
function stop() { running = false; if (S) { S.sky.view(scene, false); S.sky.remove(); scene.remove(S.ocean.g, S.ring, ...S.food, ...S.bubbles); scene.remove(W); S = null; } hudShow(false); }
function paint() { const s = S.sp[G.lang];
  top.innerHTML = `<b>${s.name}</b> \u00B7 <em>${s.kind}</em><br>${s.eats}<div class="ws-bars">${T("air")}<div class="ws-air"><i></i></div><span class="ws-d"></span><span>\u2605 ${S.eaten}/${S.sp.need}</span></div>`; }
const actLabel = () => (S.sp.act === "bubbles" && S.netted ? T("lunge") : T(S.sp.act));
function puff(x, y, z, n, spread, vy) { for (let i = 0; i < n; i++) { const b = new THREE.Sprite(S.bubMat || (S.bubMat = new THREE.SpriteMaterial({ map: canvasTex(64, 64, (c) => { c.strokeStyle = "rgba(235,255,255,.95)"; c.lineWidth = 4; c.beginPath(); c.arc(32, 32, 27, 0, 7); c.stroke(); c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(23, 22, 6, 0, 7); c.fill(); }), transparent: true, depthWrite: false }))); b.scale.setScalar(0.1 + Math.random() * 0.35); b.position.set(x + (Math.random() - 0.5) * spread, y + (Math.random() - 0.5) * spread, z + (Math.random() - 0.5) * spread); b.userData = { a: -Math.random() * 0.4, vy: vy * (0.6 + Math.random()) }; scene.add(b); S.bubbles.push(b); } }
function nearest(max = 999) { let best = null, bd = max; S.food.forEach((f) => { if (f.userData.eaten || f.position.z > S.z - 1) return; const d = Math.hypot(f.position.x - S.x, f.position.y - S.y, (f.position.z - (S.z - S.sp.L / 2)) * 0.6); if (d < bd) { bd = d; best = f; } }); return best; }
function doAct() {
  if (!running || !S || S.over) return; const a = S.sp.act;
  if (a === "click") { G.sfx.play("click"); setTimeout(() => G.sfx.play("click"), 130); S.ping = S.t; return; }
  if (a === "dash") { S.boost = 1.3; G.sfx.play("whoosh"); return; }
  if (a === "bubbles" && !S.netted) { const f = nearest(20); if (!f) return G.toast(T("miss"), 1200); f.userData.net = S.t; S.netted = f; act.textContent = actLabel(); G.sfx.play("whoosh"); G.fact(G.lang === "es" ? "Red de burbujas: atrapa peces" : "Bubble net traps fish", "net"); return; }
  if (S.lunge > 0) return; S.lunge = 2.2; S.boost = 1.6; G.sfx.play("whoosh");
}
function eat(f) { f.userData.eaten = S.t; S.eaten++; G.sfx.play("coin"); navigator.vibrate && navigator.vibrate(30); paint();
  G.fact({ krill: G.lang === "es" ? "Las barbas filtran kril" : "Baleen filters out krill", fish: G.lang === "es" ? "Boca enorme, muchos peces" : "One gulp, many fish", squid: G.lang === "es" ? "Cachalotes comen calamar" : "Sperm whales eat squid", salmon: G.lang === "es" ? "Estas orcas comen salmón" : "These orcas eat salmon" }[S.sp.food], "eat");
  if (S.netted === f) { S.netted = null; act.textContent = actLabel(); }
  if (S.eaten >= S.sp.need) { S.over = true; const n = S.n, sp = S.sp, stars = S.gasps === 0 ? 3 : S.gasps === 1 ? 2 : 1; G.sfx.play("win"); setTimeout(() => { stop(); voice.speak("w-" + ORDER[n - 1], true); G.win(n, stars, T("won")(sp[G.lang].fact), startLevelWithLights); }, 1800); } }

const dummy = () => (dummy.o || (dummy.o = new THREE.Object3D()));
function update(dt) {
  if (!S) return; const sp = S.sp; S.t += dt;
  let ix = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), iy = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0);
  if (drag) { ix = Math.max(-1, Math.min(1, (drag.x - drag.x0) / 80)); iy = Math.max(-1, Math.min(1, -(drag.y - drag.y0) / 80)); }
  if (Math.abs(ix) < 0.12 && Math.abs(iy) < 0.12 && !S.over && !S.breath && S.air > 0.3 && sp.food !== "squid") { const f = nearest(70); if (f) { ix = Math.max(-0.45, Math.min(0.45, (f.position.x - S.x) / 7)); iy = Math.max(-0.4, Math.min(0.4, (f.position.y - S.y + sp.W * 0.3) / 7)); } }
  if (S.air <= 0 && !S.gasp) { S.gasp = true; S.gasps++; G.toast(T("gasp"), 2400); } if (S.gasp) iy = 1;
  S.vx += (ix * 7 - S.vx) * Math.min(1, dt * 5); S.vy += (iy * 6 - S.vy) * Math.min(1, dt * 5);
  S.boost = Math.max(0, S.boost - dt); S.lunge = Math.max(0, S.lunge - dt);
  const speed = sp.speed * 0.85 * (S.boost > 0 ? 1.9 : 1) * (S.over ? 0.5 : 1); S.z -= speed * dt;
  S.x = Math.max(-13, Math.min(13, S.x + S.vx * dt)); if (!S.breath) S.y = Math.max(-sp.depth, Math.min(-1.2, S.y + S.vy * dt));
  /* a real breath takes six seconds at the top */
  if (!S.breath && !S.dive && !S.over && S.y > -2.2 && S.air < 0.88) { S.breath = { t0: S.t, from: S.air, blows: 0 }; S.breaths++; G.fact(G.lang === "es" ? "Las ballenas respiran aire" : "Whales breathe air", "air"); }
  if (S.breath) { const u = (S.t - S.breath.t0) / 6; S.y += (sp.W * 0.14 - S.y) * Math.min(1, dt * 3); S.vy = 0; S.air = Math.min(1, S.breath.from + (1 - S.breath.from) * u); S.gasp = false;
    if (S.breath.blows < 2 && u > (S.breath.blows ? 0.52 : 0.1)) { S.breath.blows++; S.sky.blow(S.x, S.z - sp.L * 0.22, S.id === "sperm"); G.sfx.play("jump"); }
    if (u >= 1) { S.air = 1; S.breath = null; S.dive = true; G.toast(T("blow"), 1300); } }
  else S.air = Math.max(0, S.air - dt / (sp.food === "squid" ? 75 : 45));
  if (S.dive) { S.y -= dt * 4; if (S.y < -5 || iy > 0.5) S.dive = false; }
  /* the body */
  S.gulp += ((S.lunge > 0.5 && sp.group === "baleen" ? 1 : 0) - S.gulp) * Math.min(1, dt * 4); U.uGulp.value = S.gulp;
  U.uPhase.value += dt * (still ? 1.6 : 3 + speed * 0.25); U.uAmp.value = still ? 0.25 : 0.55 + (S.boost > 0 ? 0.3 : 0); W.userData.swim(S.t);
  W.position.set(S.x, S.y, S.z); W.rotation.set(S.vy * 0.055, -S.vx * 0.055, -S.vx * 0.045);
  const mouth = new THREE.Vector3(S.x, S.y - sp.W * 0.3, S.z - sp.L / 2);
  /* food */
  const pingAge = S.t - S.ping, ringR = pingAge * 26; S.ring.position.copy(mouth); S.ring.scale.setScalar(Math.max(0.1, ringR)); S.ring.material.opacity = pingAge < 1.8 ? 0.35 * (1 - pingAge / 1.8) : 0;
  S.food.forEach((f, i) => { const u = f.userData, d = f.position.distanceTo(mouth); if (u.glow) u.glow.material.opacity = Math.max(0, Math.min(0.85, (d - 14) / 40));
    if (u.kind === "squid") { if (pingAge < 1.8 && Math.abs(d - ringR) < 4) u.seen = S.t; const lit = Math.max(0, 1 - (S.t - (u.seen || -99)) / 7); u.mat.emissive.copy(lin(0x50121c)).lerp(lin(0xff5a7a), lit); f.visible = !u.eaten && (lit > 0.02 || d < 9 || f.position.y > -10); f.rotation.z = Math.sin(S.t * 1.3 + i) * 0.3; u.arms.forEach((h, k) => (h.rotation.z = Math.sin(S.t * 3 + k) * 0.22)); f.position.y += Math.sin(S.t * 1.4 + i) * dt * 0.4; }
    if (u.meshes) { const o = dummy(), tight = u.net ? Math.max(0.3, 1 - (S.t - u.net) * 0.5) : 1; if (u.kind === "salmon") { f.position.z -= sp.speed * 0.62 * dt; f.position.x += Math.sin(S.t * 1.7 + i * 2) * dt * 2.4; }
      u.fish.forEach((q, k) => { const a = q.a + S.t * q.v * (u.net ? 2 : 1); o.position.set(Math.cos(a) * q.r * tight * (u.kind === "salmon" ? 0.2 : 1), q.h * tight * (u.kind === "salmon" ? 0.2 : 1), Math.sin(a) * q.r * tight * (u.kind === "salmon" ? 0.2 : 1)); o.rotation.set(0, u.kind === "salmon" ? Math.sin(S.t * 9) * 0.18 : -a, 0); o.scale.setScalar(u.size); o.updateMatrix(); u.meshes.forEach((m) => m.setMatrixAt(k, o.matrix)); }); u.meshes.forEach((m) => (m.instanceMatrix.needsUpdate = true));
      if (u.net && Math.random() < dt * 40 && !u.eaten) { const a = S.t * 4; puff(f.position.x + Math.cos(a) * 3, f.position.y - 3 + Math.random() * 2, f.position.z + Math.sin(a) * 3, 1, 0.4, 2.4); } }
    if (u.kind === "krill") f.rotation.y += dt * 0.25;
    if (u.eaten) { const k = S.t - u.eaten; f.position.lerp(mouth, Math.min(1, dt * 7)); f.scale.multiplyScalar(Math.max(0, 1 - dt * 3.5)); if (k > 1.4) { if (S.netted === f) S.netted = null; place(f); } return; }
    const reach = sp.food === "krill" ? 3.6 : sp.food === "fish" ? 3.8 : sp.food === "squid" ? 2.6 : 2.4;
    if (!S.over && d < reach && (sp.group !== "baleen" || S.lunge > 0.3) && (sp.food !== "salmon" || S.boost > 0)) eat(f);
    else if (f.position.z > S.z + 6) { if (S.netted === f) { S.netted = null; act.textContent = actLabel(); } place(f); }
  });
  /* bubbles */
  for (let i = S.bubbles.length - 1; i >= 0; i--) { const b = S.bubbles[i]; b.userData.a += dt; b.position.y += b.userData.vy * dt; if (b.userData.a > 1.6 || b.position.y > 0.5) { scene.remove(b); S.bubbles.splice(i, 1); } }
  if (Math.random() < dt * (S.boost > 0 ? 30 : 5)) puff(S.x, S.y, S.z + sp.L * 0.55, 1, 1.2, 1.2);
  /* the ocean moves with you */
  const O = S.ocean, depth = -S.y, dark = Math.min(1, depth / (sp.food === "squid" ? 16 : 34));
  const c = lin(0x1479a8).lerp(lin(sp.food === "squid" ? 0x01040d : 0x04263f), dark); scene.background = c; scene.fog.color.copy(c); O.dome.position.copy(camera.position); O.dome.material.uniforms.mid.value.copy(c);
  O.surf.position.set(0, 0.6, S.z - 40); O.surfTex.offset.set(S.t * 0.02, -S.z / 24 + S.t * 0.015); O.floor.position.set(0, -sp.depth - 4, S.z - 40); O.floorTex.offset.set(S.t * 0.01, -S.z / 13);
  O.rays.forEach((r) => { if (r.userData.z > S.z + 10) r.userData.z -= 80; r.position.set(r.userData.x + Math.sin(S.t * 0.4 + r.userData.p) * 2, -15, r.userData.z); r.material.opacity = 0.24 * (1 - dark) * (0.6 + 0.4 * Math.sin(S.t + r.userData.p)); });
  const a = O.snow.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let z = a.getZ(i); if (z > S.z + 14) z -= 62; else if (z < S.z - 50) z += 62; let y = a.getY(i); if (y > S.y + 15) y -= 30; else if (y < S.y - 15) y += 30; a.setY(i, Math.min(0.3, y)); a.setZ(i, z); } a.needsUpdate = true; O.snow.position.x = 0;
  O.props.forEach((o, i) => { if (o.position.z > S.z + 16) o.position.z -= 140; o.rotation.z = i % 3 ? 0 : Math.sin(S.t * 0.8 + i) * 0.07; });
  /* camera: straight behind the whale, or the seat the player picked with the eye button */
  const back = sp.L * 1.05 + 3.6, mode = seat.i;
  const want = mode === 1 ? new THREE.Vector3(S.x, Math.min(0.2, S.y + sp.W * 0.55), S.z - sp.L * 0.55) : mode === 2 ? new THREE.Vector3(S.x, Math.min(0.2, S.y + back * 0.9), S.z + back * 0.55) : mode === 3 ? new THREE.Vector3(S.x + back * 2.1, Math.min(0.2, S.y + 1.6), S.z) : new THREE.Vector3(S.x, Math.min(0.2, S.y + 3.6), S.z + back);
  const k = Math.min(1, dt * (mode === 1 ? 14 : 6)); camera.position.x += (want.x - camera.position.x) * k; camera.position.y += (want.y - camera.position.y) * k; camera.position.z += (want.z - camera.position.z) * Math.min(1, dt * (Math.abs(want.z - camera.position.z) > 8 ? 12 : 6)); camera.position.z -= speed * dt;
  if (mode === 3) camera.lookAt(S.x, S.y, S.z - sp.L * 0.15); else if (mode === 2) camera.lookAt(camera.position.x, S.y - 3, S.z - sp.L * 0.7); else camera.lookAt(camera.position.x, S.y + (mode === 1 ? 0.7 : -1.6), S.z - sp.L - 12);
  W.visible = mode !== 1 || !!S.breath;
  if (S.breath) { camera.position.set(S.x + sp.L * 0.75 + 3, 3.6 + sp.L * 0.12, S.z + sp.L * 0.8 + 6); camera.lookAt(S.x - 0.5, 1.2, S.z - sp.L * 0.4); }
  const up = camera.position.y > 0.75; S.sky.view(scene, up); S.sky.tick(dt, S.t, S.x, S.z); O.surf.visible = O.snow.visible = O.dome.visible = !up; O.rays.forEach((r) => (r.visible = !up));
  S.lamp.position.set(S.x, S.y + 5, S.z + 3); S.sun.intensity = 1.0 * (1 - dark) + 0.12;
  guide(mouth);
}
function guide(mouth) {
  const sp = S.sp, f = nearest(), air = S.air < 0.28, bar = top.querySelector(".ws-air i"); if (bar) { bar.style.width = S.air * 100 + "%"; bar.style.background = air ? "#ff7a4d" : ""; top.querySelector(".ws-d").textContent = `\u2193 ${Math.round(-S.y * sp.metres)} m`; }
  const close = f && f.position.distanceTo(mouth) < (sp.act === "bubbles" && !S.netted ? 20 : 11), hidden = sp.food === "squid" && f && !f.visible;
  let text = "", target = f ? f.position : null;
  if (S.breath) { text = `${T("oxy")} O\u2082 ${Math.round(S.air * 100)}%`; target = null; }
  else if (air || S.gasp) { text = T("breathe"); target = new THREE.Vector3(S.x, 1, S.z - 8); }
  else if (sp.food === "squid" && -S.y < sp.depth * 0.35) { text = T("deep"); target = new THREE.Vector3(S.x, -sp.depth * 0.6, S.z - 14); }
  else if (hidden) { text = T("echo"); target = null; }
  else if (S.netted) text = T("net");
  else if (f && close && sp.act !== "click") text = T("now")(actLabel());
  else if (f) text = T("go")(T("food")[sp.food]);
  if (S.over) { text = ""; target = null; }
  coach.textContent = text; act.classList.toggle("ready", !!(hidden || (close && sp.act !== "click") || S.netted)); if (act.textContent !== actLabel()) act.textContent = actLabel();
  if (!target) { arrow.style.display = "none"; return; }
  const v = target.clone().project(camera), w = G.stage.clientWidth, h = G.stage.clientHeight; let x = v.x, y = v.y; if (v.z > 1) { x = -x; y = -y; }
  const off = Math.abs(x) > 0.82 || y > 0.5 || y < -0.55 || v.z > 1; arrow.style.display = "block";
  if (off) { const ang = Math.atan2(-y * h, x * w); arrow.style.transform = `translate(${w / 2 + Math.cos(ang) * w * 0.4}px,${h * 0.5 + Math.sin(ang) * h * 0.24}px) rotate(${ang}rad)`; arrow.textContent = "\u27A4"; }
  else { arrow.style.transform = `translate(${(x * 0.5 + 0.5) * w}px,${(-y * 0.5 + 0.5) * h - 46 + Math.sin(S.t * 5) * 5}px) rotate(90deg)`; arrow.textContent = "\u27A4"; }
}

/* ---------- level 1: two kinds of mouth ---------- */
let lessonBox = null, startLevelWithLights = null;
function lesson() {
  const es = G.lang === "es"; let step = 0; const box = (lessonBox = G.el("", "ws-lesson")); G.stage.append(box); music.start();
  const water = `<rect width="320" height="170" rx="18" fill="#0b4d70"/>`;
  const krill = (n, x0, w) => [...Array(n)].map((_, i) => `<circle cx="${x0 + ((i * 47) % w)}" cy="${40 + ((i * 29) % 95)}" r="3.5" fill="#ff8a70"/>`).join("");
  const next = (label, fn) => { const b = document.createElement("button"); b.type = "button"; b.className = "pk-btn"; b.textContent = label; b.onclick = () => { G.sfx.play("click"); fn(); }; box.append(b); };
  function baleen() {
    box.innerHTML = `<h2>${es ? "Boca 1: barbas" : "Mouth 1: baleen"}</h2><p>${es ? "Algunas ballenas <b>no tienen dientes</b>. Tienen <b>barbas</b>: como un peine gigante. Tragan agua llena de comida." : "Some whales have <b>no teeth</b>. They have <b>baleen</b>, like a giant comb. They take in water full of food."}<br><b>${es ? "Toca la boca para empujar el agua fuera." : "Tap the mouth to push the water out."}</b></p>
    <svg class="ws-mouth" viewBox="0 0 320 170" role="button" tabindex="0">${water}<path d="M20 45 Q150 0 250 60 L250 75 Q150 45 20 60 Z" fill="#4d7894"/><g stroke="#e8d9b0" stroke-width="3">${[...Array(18)].map((_, i) => `<path d="M${40 + i * 12} ${50 + Math.abs(i - 9) * 0.8} l4 45"/>`).join("")}</g><path class="low" d="M25 100 Q130 190 262 90 Q150 135 25 100 Z" fill="#8fb4c6" style="transition:transform .7s;transform-origin:262px 90px"/><g class="k">${krill(36, 50, 190)}</g><g class="w" style="opacity:0;transition:opacity .4s">${[0, 1, 2, 3].map((i) => `<path d="M258 ${50 + i * 22} q22 -6 46 4" stroke="#9fe8ff" stroke-width="4" fill="none"/>`).join("")}</g></svg><p class="say"></p>`;
    const svg = box.querySelector("svg"), go = () => { svg.onclick = null; svg.querySelector(".low").style.transform = "rotate(-13deg)"; svg.querySelector(".w").style.opacity = 1; G.sfx.play("whoosh"); box.querySelector(".say").innerHTML = es ? "El agua sale entre las barbas. <b>El kril se queda dentro.</b> Así comen la ballena azul y la jorobada." : "Water leaves through the comb. <b>The krill stay inside.</b> Blue whales and humpbacks eat like this."; next(es ? "Siguiente" : "Next", teeth); };
    svg.onclick = go; svg.onkeydown = (e) => e.key === "Enter" && svg.onclick && go();
  }
  function teeth() {
    box.innerHTML = `<h2>${es ? "Boca 2: dientes" : "Mouth 2: teeth"}</h2><p>${es ? "Otras ballenas <b>tienen dientes</b>. Cazan un animal cada vez y lo buscan con el <b>eco</b> de sus chasquidos." : "Other whales <b>have teeth</b>. They hunt one animal at a time and find it with the <b>echo</b> of their clicks."}<br><b>${es ? "Toca para chasquear." : "Tap to click."}</b></p>
    <svg class="ws-mouth" viewBox="0 0 320 170" role="button" tabindex="0">${water}<path d="M10 55 Q20 40 90 42 Q120 60 110 92 L20 100 Q8 80 10 55 Z" fill="#59585c"/><path d="M25 108 L112 100 L112 112 L30 118 Z" fill="#cfc9c6"/><g fill="#fff">${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${36 + i * 12} 108 l4 -9 l4 9z"/>`).join("")}</g><circle cx="86" cy="76" r="4" fill="#000"/><g class="waves" fill="none" stroke="#5ef2ff" stroke-width="3" style="opacity:0;transition:opacity .3s">${[0, 1, 2].map((i) => `<path d="M${135 + i * 32} ${55 - i * 8} q20 ${33 + i * 8} 0 ${66 + i * 16}"/>`).join("")}</g><text class="sq" x="262" y="102" font-size="52" style="opacity:.08;transition:opacity 1s">\uD83E\uDD91</text></svg><p class="say"></p>`;
    const svg = box.querySelector("svg"), go = () => { svg.onclick = null; G.sfx.play("click"); svg.querySelector(".waves").style.opacity = 1; setTimeout(() => { svg.querySelector(".sq").style.opacity = 1; G.sfx.play("pickup"); }, 700); box.querySelector(".say").innerHTML = es ? "El eco vuelve: <b>¡hay un calamar!</b> El cachalote come sobre todo calamares. Las orcas, peces o focas." : "The echo comes back: <b>a squid!</b> Sperm whales eat mostly squid. Orcas eat fish or seals."; next(es ? "Siguiente" : "Next", meet); };
    svg.onclick = go; svg.onkeydown = (e) => e.key === "Enter" && svg.onclick && go();
  }
  function meet() {
    box.innerHTML = `<h2>${es ? "Conoce a las cuatro" : "Meet the four"}</h2><p><b>${es ? "Toca cada ballena para ver qué come." : "Tap each whale to see what it eats."}</b></p>${ORDER.map((id) => { const s = SPECIES[id][G.lang]; return `<button type="button" class="ws-card"><b>${s.name}</b>${s.kind}<span>${s.eats}</span></button>`; }).join("")}`;
    let seen = 0; box.querySelectorAll(".ws-card").forEach((b) => (b.onclick = () => { if (b.classList.contains("open")) return; b.classList.add("open"); G.sfx.play("pickup"); if (++seen === ORDER.length) next(es ? "¡Al agua!" : "Dive in!", () => { box.remove(); lessonBox = null; G.win(0, 3, es ? "Barbas filtran. Dientes cazan." : "Baleen filters. Teeth hunt.", startLevelWithLights); }); }));
  }
  baleen();
}

/* ---------- start ---------- */
function frame(t) { if (!running) return; requestAnimationFrame(frame); const dt = Math.max(0, Math.min(0.05, (t - (frame.l || t)) / 1000)); frame.l = t; update(dt); if (S) renderer.render(scene, camera); }
act.addEventListener("pointerdown", (e) => { e.preventDefault(); doAct(); }); act.addEventListener("keydown", (e) => { if (e.key === "Enter") doAct(); });
addEventListener("keydown", (e) => { keys[e.key.toLowerCase()] = 1; if (running && e.key === " ") { e.preventDefault(); doAct(); } }); addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = 0));
(async () => {
  THREE = await loadThree(); try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { G.screen("<h2>3D</h2><p>WebGL is needed for this game.</p>"); return; }
  lin = (hex) => new THREE.Color(hex).convertSRGBToLinear();
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); renderer.outputEncoding = THREE.sRGBEncoding; 
  const cv = renderer.domElement; cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;touch-action:none"; G.stage.prepend(cv), (seat = lookAround(G, renderer, { modes: [{ en: "Behind the whale", es: "Detrás de la ballena" }, { en: "Through the whale's eyes", es: "Con los ojos de la ballena" }, { en: "From above", es: "Desde arriba" }, { en: "From the side", es: "De lado" }] }));
  scene = new THREE.Scene(); scene.background = lin(0x1479a8); scene.fog = new THREE.Fog(lin(0x1479a8), 10, 58); camera = new THREE.PerspectiveCamera(66, 1, 0.1, 220);
  const sun = new THREE.DirectionalLight(0xdff6ff, 1); sun.position.set(4, 12, 6); const lamp = new THREE.PointLight(0x9fdcff, 0.55, 30, 1.5); const rim = new THREE.DirectionalLight(0x5ef2ff, 0.45); rim.position.set(-8, 2, -6);
  scene.add(new THREE.HemisphereLight(0x9fdcff, 0x0a2233, 0.62), sun, rim, lamp);
  const rs = () => { const r = G.stage.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.fov = camera.aspect < 0.8 ? 68 : 55; camera.updateProjectionMatrix(); }; new ResizeObserver(rs).observe(G.stage); rs();
  cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }; });
  cv.addEventListener("pointermove", (e) => { if (drag && drag.id === e.pointerId) { drag.x = e.clientX; drag.y = e.clientY; } });
  ["pointerup", "pointercancel"].forEach((n) => cv.addEventListener(n, () => (drag = null)));
  const begin = (n) => { startLevel(n); if (S) { S.lamp = lamp; S.sun = sun; act.textContent = actLabel(); } };
  startLevelWithLights = begin;
  const explorer = createExplorer(G, { THREE, renderer, lin, music, seat });
  const menu = () => { stop(); explorer.stop(); if (lessonBox) { lessonBox.remove(); lessonBox = null; } G.menu(begin, { en: TX.en.intro, es: TX.es.intro }); };
  /* two ways to play: the whale missions, or a free dive round the world's seas */
  const home = () => { stop(); explorer.stop(); if (lessonBox) { lessonBox.remove(); lessonBox = null; } const es = G.lang === "es", sc = G.screen(`<h2>${es ? "Canto de ballena" : "Whale Song"}</h2><p>${es ? "¿Qué quieres hacer?" : "What would you like to do?"}</p><button type="button" class="pk-btn" data-a>\uD83D\uDC0B ${es ? "Misiones de ballenas" : "Whale missions"}</button> <button type="button" class="pk-btn" data-b>\uD83C\uDF0D ${es ? "Explora los mares" : "Explore the seas"}</button>`); sc.querySelector("[data-a]").onclick = () => { G.sfx.play("click"); menu(); }; sc.querySelector("[data-b]").onclick = () => { G.sfx.play("click"); explorer.menu(home); }; };
  aquarium(G.stage, ".pk-screen,.ex-pick");
  G.onLang = home; home(); window.__x = explorer;
  window.__g = { get S() { return S; }, start: begin, update, act: doAct, render: () => renderer.render(scene, camera) };
})();
