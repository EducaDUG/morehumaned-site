/* Ant Trails (from Bug Patrol): swipe a pheromone trail from an ant to a job. Foragers fetch food, soldiers fight beetles, nurses
   rescue eggs; the wrong job refuses. Ants walk home along the SAME trail (as real ants follow their own scent), so you must plan
   a route that is safe both ways. Spider webs trap ants. Perspective 3D garden with a horizon (drag empty ground to look around), 12 levels, every level changes the planning problem. */
import { createGame, clamp } from "../../engine/pl-kit.js?v=8";
import { stage3d } from "../../engine/pl-3d.js?v=1";
import { gardenFloor } from "./garden.js?v=1";
const G = createGame({ id: "ant-trails", name: { en: "Ant Trails", es: "Senderos de hormigas" }, levels: 12, theme: { bg: "#27492b", sig: "#FFC83D" } });
const TXT = { en: { intro: "Swipe from an ant to its job. Ants follow the trail you draw.", forager: "Foragers carry food home", soldier: "Soldiers fight beetles", nurse: "Nurses rescue eggs", web: "Webs trap ants. Draw around them!", look: "Drag empty ground to look around", wrong: "Wrong job!", food: "Food", lost: "Lost", done: "Colony fed!" },
  es: { look: "Arrastra el suelo vacío para mirar", intro: "Desliza desde una hormiga hasta su trabajo. Las hormigas siguen el sendero que dibujas.", forager: "Las obreras recolectoras llevan comida", soldier: "Las soldado luchan contra escarabajos", nurse: "Las nodrizas rescatan huevos", web: "¡Las telarañas atrapan! Rodéalas.", wrong: "¡Otro trabajo!", food: "Comida", lost: "Perdidos", done: "¡Colonia alimentada!" } };
const T = (k) => TXT[G.lang][k];
/* learning pop-ups: two to four words, about 3 s, no tap. Each is shown once or twice then rests. */
const FACT = { trail: [["Scent trails guide ants", "Las huellas de olor guían"]], crumb: [["Foragers feed the colony", "Las obreras alimentan la colonia"], ["Ants find food by scent", "Hallan comida por el olor"]], home: [["Food is shared at home", "La comida se comparte en el nido"], ["Ants recycle scraps", "Las hormigas reciclan restos"]],
  soldier: [["Soldiers guard the nest", "Las soldados guardan el nido"]], pests: [["Ants eat garden pests", "Las hormigas comen plagas"], ["Fewer pests, healthier plants", "Menos plagas, plantas sanas"]], egg: [["Nurses raise new ants", "Las nodrizas crían hormigas"]], eggHome: [["Eggs become new workers", "Los huevos serán obreras"]],
  web: [["Spiders hunt ants too", "Las arañas también cazan"]], role: [["Each ant has a role", "Cada hormiga tiene su rol"]], stole: [["Beetles raid food stores", "Los escarabajos roban comida"]] };
const seen = {}; const say = (k) => { const n = seen[k] || 0, l = FACT[k]; if (n < l.length && G.fact(l[n], "ant-" + k + n, 1)) seen[k] = n + 1; };
const LV = [ // ants by job, task counts, webs, speed
  { a: { f: 1 }, n: 4, mix: ["f"], web: 0, gap: 6, hint: ["intro", "forager"] }, { a: { f: 2 }, n: 7, mix: ["f"], web: 0, gap: 4.5 }, { a: { f: 1, s: 1 }, n: 7, mix: ["f", "b"], web: 0, gap: 4.5, hint: ["soldier"] },
  { a: { f: 1, s: 1, n: 1 }, n: 8, mix: ["f", "b", "e"], web: 0, gap: 4.2, hint: ["nurse"] }, { a: { f: 2, s: 1, n: 1 }, n: 11, mix: ["f", "f", "b", "e"], web: 0, gap: 3.6 }, { a: { f: 2, s: 1, n: 1 }, n: 10, mix: ["f", "b", "e"], web: 2, gap: 4, hint: ["web"] },
  { a: { f: 2, s: 2, n: 1 }, n: 13, mix: ["f", "f", "b", "e"], web: 2, gap: 3.4 }, { a: { f: 2, s: 2, n: 2 }, n: 14, mix: ["f", "b", "e"], web: 3, gap: 3.2 }, { a: { f: 3, s: 2, n: 2 }, n: 16, mix: ["f", "f", "b", "e"], web: 3, gap: 2.8 },
  { a: { f: 3, s: 2, n: 2 }, n: 18, mix: ["f", "b", "e"], web: 4, gap: 2.6 }, { a: { f: 3, s: 3, n: 2 }, n: 20, mix: ["f", "f", "b", "e"], web: 4, gap: 2.3 }, { a: { f: 3, s: 3, n: 3 }, n: 24, mix: ["f", "b", "e"], web: 5, gap: 2.0 }];
const JOB = { f: { col: "#3fae49", dark: "#1f6b2c", icon: "\uD83C\uDF3F", acc: "crumb" }, s: { col: "#d6453a", dark: "#7d1f1a", icon: "\u2694\uFE0F", acc: "beetle" }, n: { col: "#f08ab5", dark: "#a33d6a", icon: "\uD83E\uDD5A", acc: "egg" } };
const rnd = (a, b) => a + Math.random() * (b - a), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/* ---------- 3D garden (Diego 2026-12-26: never a flat top-down view; depth, horizon, landscape) ----------
   The simulation still runs on a flat ground plane (x right, y toward the camera, 60 by 84 units).
   The camera is a low perspective camera behind the nest, so you see the field, hills, trees and sky. Drag empty ground to look around. */
let W = 60, H = 84, S = 60, st = null, drawing = null, nest = { x: 30, y: 72 };
const S3 = await stage3d(G, { sky: 0xa6dcff, fog: [75, 215], fov: 58, sun: 0.85, amb: 0.55, shadow: 52 });
if (!S3) throw new Error("WebGL needed");
const { THREE, scene, camera } = S3;
const wx = (x) => x - W / 2, wz = (y) => y - H / 2;
let sd = 11; const r01 = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
const noShadow = (m) => { m.castShadow = false; return m; };
(function dress() {
  const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d"); x.fillStyle = "#5fae4d"; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) { x.strokeStyle = `hsl(${88 + r01() * 38} 52% ${27 + r01() * 30}%)`; x.lineWidth = 1.4; const px = r01() * 512, py = r01() * 512; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r01() - 0.5) * 5, py - 4 - r01() * 9); x.stroke(); }
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(26, 26); tex.anisotropy = 4;
  const ground = new THREE.Mesh(new THREE.CircleGeometry(300, 48), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // rolling hills and a tree line far away, so the eye has somewhere to go
  [[-120, -170, 70, "#4f9a49"], [30, -200, 95, "#46904a"], [150, -150, 60, "#5aa650"], [-210, -60, 62, "#4c9548"], [215, -40, 70, "#4b9348"]].forEach(([hx, hz, hr, col]) => { const h = S3.ball(hr, col, hx, -hr * 0.62, hz); h.scale.y = 0.55; noShadow(h); });
  const D = new THREE.Object3D(), C = new THREE.Color(), inst = (geo, items) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.9 }), items.length); items.forEach((it, i) => { D.position.set(...it.p); D.rotation.set(0, it.ry || 0, 0); D.scale.set(...it.s); D.updateMatrix(); m.setMatrixAt(i, D.matrix); m.setColorAt(i, C.set(it.c)); }); m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; scene.add(m); return m; };
  const trunks = [], cones = [], balls = [];
  for (let i = 0; i < 40; i++) { const a = -Math.PI * (0.05 + r01() * 0.9), d = 165 + r01() * 70, tx = Math.cos(a) * d, tz = Math.sin(a) * d - 20, s = 3.2 + r01() * 2.6; /* true scale from an ant: see standards 3s */
    trunks.push({ p: [tx, 3.5 * s, tz], s: [1.1 * s, 7 * s, 1.1 * s], c: "#6b4a2b" });
    if (r01() > 0.5) for (let k = 0; k < 3; k++) cones.push({ p: [tx, (7 + k * 3.4) * s + 3, tz], s: [(5 - k * 1.2) * s, 6.5 * s, (5 - k * 1.2) * s], c: k % 2 ? "#2f7a3d" : "#36873f" });
    else { balls.push({ p: [tx, 10 * s, tz], s: [5.2 * s, 5.2 * s, 5.2 * s], c: "#3f9a3e" }); balls.push({ p: [tx + 2.6 * s, 12 * s, tz + 1], s: [3.6 * s, 3.6 * s, 3.6 * s], c: "#52ad47" }); } }
  inst(new THREE.CylinderGeometry(1, 1, 1, 7), trunks); inst(new THREE.ConeGeometry(1, 1, 10), cones); inst(new THREE.SphereGeometry(1, 10, 8), balls);
  // tall grass blades (instanced) in a ring around the play field, sparse inside it
  const blades = new THREE.InstancedMesh(new THREE.ConeGeometry(0.32, 3, 4), new THREE.MeshStandardMaterial({ roughness: 1 }), 2400), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
  for (let i = 0; i < 2400; i++) { let px, pz; do { px = (r01() - 0.5) * 150; pz = -130 + r01() * 175; } while (Math.abs(px) < 32 && Math.abs(pz) < 46 && r01() > 0.012);
    const sc = Math.abs(px) < 34 && Math.abs(pz) < 48 ? 0.6 + r01() * 0.9 : 2 + r01() * 3.2; e.set((r01() - 0.5) * 0.3, r01() * 6, (r01() - 0.5) * 0.3); q.setFromEuler(e); m4.compose(new THREE.Vector3(px, 1.4 * sc, pz), q, new THREE.Vector3(sc, sc, sc)); blades.setMatrixAt(i, m4); col.setHSL(0.24 + r01() * 0.1, 0.55, 0.28 + r01() * 0.22); blades.setColorAt(i, col); }
  scene.add(blades);
  const stems = [], heads = [];
  for (let i = 0; i < 24; i++) { let px, pz; do { px = (r01() - 0.5) * 170; pz = -125 + r01() * 130; } while (Math.abs(px) < 42 && pz > -52); const cc = ["#ffffff", "#ffd54a", "#ff9bc2", "#c7a7ff"][i % 4], hgt = 13 + r01() * 11;
    stems.push({ p: [px, hgt / 2, pz], s: [3.4, hgt, 3.4], c: "#2f8a3a" }); for (let k = 0; k < 6; k++) { const a = k * 1.047; heads.push({ p: [px + Math.cos(a) * 3, hgt, pz + Math.sin(a) * 3], s: [2.2, 0.8, 2.2], c: cc }); } heads.push({ p: [px, hgt + 0.5, pz], s: [1.9, 1.2, 1.9], c: "#f6a21e" }); }
  inst(new THREE.CylinderGeometry(0.11, 0.13, 1, 5), stems); inst(new THREE.SphereGeometry(1, 8, 6), heads);
  for (let i = 0; i < 13; i++) { let px, pz; do { px = (r01() - 0.5) * 90; pz = -70 + r01() * 100; } while (Math.abs(px) < 28 && Math.abs(pz) < 40); const k = S3.ball(3 + r01() * 4, "#a39e94", px < 0 ? px - 8 : px + 8, 0.6, pz); k.scale.y = 0.62; }
  for (let i = 0; i < 6; i++) { const cl = S3.group((r01() - 0.5) * 300, 70 + r01() * 25, -150 - r01() * 80); for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(9 + r01() * 6, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false })); b.position.set(k * 11 - 16, r01() * 4, r01() * 5); b.scale.y = 0.6; cl.add(b); } }
  // the nest: a mound with a dark entrance
  const mound = S3.ball(8.5, "#8a6240", wx(nest.x), -3.7, wz(nest.y) + 1); mound.scale.y = 0.42; noShadow(S3.cyl(3.4, 3.7, 0.5, "#24160d", wx(nest.x), 2.8, wz(nest.y) + 1, undefined, undefined, 18));
  for (let k = 0; k < 9; k++) { const a = k * 0.7; const s = S3.ball(0.7 + (k % 3) * 0.2, "#a8a39a", wx(nest.x) + Math.cos(a) * 4.4, 2.6, wz(nest.y) + 1 + Math.sin(a) * 4.4); s.scale.y = 0.6; }
})();
const floor = gardenFloor(S3, wz(nest.y) + 1);
/* meshes for ants, tasks, webs, effects */
function mkAnt(a) {
  const j = JOB[a.job], k = a.job === "s" ? 1.2 : 1, g = S3.group(), mat = j.col, dk = j.dark;
  const abd = S3.ball(1.3, mat, -2.3, 1.9, 0, g); abd.scale.set(1.35, 1, 1); S3.ball(0.95, dk, 0, 1.8, 0, g); const head = S3.ball(1.0, mat, 1.9, 2, 0, g); head.scale.set(1.05, 0.95, 1);
  [0.45, -0.45].forEach((z) => { S3.ball(0.32, "#ffffff", 2.65, 2.35, z * 1.7, g); S3.ball(0.16, "#111", 2.9, 2.35, z * 1.7, g); });
  [0.4, -0.4].forEach((z) => { const an = S3.box(0.12, 0.12, 2, dk, 3.0, 3.2, z * 2.2, g); an.rotation.set(0, z * 0.8, 0); an.rotation.z = 0.7; });
  if (a.job === "s") [0.5, -0.5].forEach((z) => { const mn = S3.box(1.1, 0.25, 0.25, "#f3e1b8", 3.1, 1.6, z * 1.2, g); mn.rotation.y = z * 0.9; });
  if (a.job === "n") S3.ball(0.5, "#ffe3ef", -0.4, 3.1, 0, g);
  const legs = []; for (let i = 0; i < 6; i++) { const pv = S3.group((i % 3 - 1) * 1.1, 1.3, 0, g), side = i < 3 ? 1 : -1, lg = S3.box(0.2, 0.2, 2.6, dk, 0, -0.3, side * 1.2, pv); lg.rotation.x = side * 0.9; legs.push(pv); }
  floor.gloss(g); g.scale.setScalar(k * 1.25); g.userData.legs = legs; g.userData.abd = abd;
  const ic = S3.label(j.icon, { bg: "rgba(0,0,0,0)", h: 3.4 }); ic.position.set(0, 7.5, 0); g.add(ic); g.userData.icon = ic; return g;
}
const MARK = { crumb: "#ffd54a", egg: "#ff9bc2", beetle: "#ff5a46" };
function mkTask(t) {
  const g = S3.group(); let body;
  if (t.type === "crumb") { body = S3.group(0, 0, 0, g); const b1 = S3.box(2.6, 1.4, 2.1, "#f0c46a", 0, 0.8, 0, body); b1.rotation.y = 0.5; S3.box(1.5, 1, 1.4, "#e0a94b", 1.1, 0.6, 0.8, body).rotation.y = -0.4; S3.ball(0.35, "#c98a2e", -0.6, 1.6, 0.2, body); }
  else if (t.type === "egg") { body = S3.ball(1.35, "#fff6e0", 0, 1.9, 0, g); body.scale.set(1, 1.4, 1); }
  else { body = S3.group(0, 0, 0, g); const b = S3.ball(2.2, "#2c4585", 0, 1.9, 0, body); b.scale.set(1.35, 0.8, 1); S3.ball(1.05, "#1d2c57", 2.7, 1.8, 0, body); S3.ball(0.9, "#7da0ee", 0.2, 3.1, 0, body).scale.set(1.4, 0.35, 0.9);
    [0.5, -0.5].forEach((z) => { const h = S3.cone(0.35, 1.8, "#e3e3e3", 3.9, 2.5, z * 1.2, body); h.rotation.z = -1.2; });
    const legs = []; for (let i = 0; i < 6; i++) { const pv = S3.group((i % 3 - 1) * 1.3, 1.2, 0, body), side = i < 3 ? 1 : -1, lg = S3.box(0.22, 0.22, 3, "#161f3d", 0, -0.2, side * 1.5, pv); lg.rotation.x = side * 0.9; legs.push(pv); } g.userData.legs = legs; }
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.6, 4.3, 36), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.12; g.add(ring);
  const mk = S3.cone(1.1, 2.2, MARK[t.type], 0, 8, 0, g); mk.rotation.x = Math.PI; noShadow(mk);
  g.userData = { ...g.userData, body, ring, mk }; if (t.type !== "beetle") body.scale.multiplyScalar(1.6); floor.gloss(body); return g;
}
function mkWeb(w) {
  const g = S3.group(); const pos = []; const N = 10;
  for (let k = 0; k < N; k++) { const a = k * (Math.PI * 2 / N); pos.push(0, 0, 0, Math.cos(a) * w.r, 0, Math.sin(a) * w.r); }
  for (let ring = 1; ring <= 4; ring++) { const rr = w.r * ring / 4; for (let k = 0; k < N; k++) { const a0 = k * (Math.PI * 2 / N), a1 = (k + 1) * (Math.PI * 2 / N); pos.push(Math.cos(a0) * rr, 0, Math.sin(a0) * rr, Math.cos(a1) * rr, 0, Math.sin(a1) * rr); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); const ln = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xffffff })); ln.position.y = 0.25; g.add(ln);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(w.r, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, depthWrite: false })); disc.rotation.x = -Math.PI / 2; disc.position.y = 0.15; g.add(disc);
  for (let k = 0; k < 4; k++) { const a = 0.4 + k * 1.57, s = noShadow(S3.cyl(0.18, 0.26, 7, "#3c8a3c", Math.cos(a) * w.r * 1.02, 3.5, Math.sin(a) * w.r * 1.02, g, undefined, 5)); s.rotation.z = Math.cos(a) * 0.18; s.rotation.x = Math.sin(a) * 0.18; }
  g.position.set(wx(w.x), 0, wz(w.y)); return g;
}
const labelCache = {}; const fxLabel = (txt, color) => { const k = txt + color; if (!labelCache[k]) labelCache[k] = S3.label(txt, { color, bg: "rgba(0,0,0,0)", h: 3.2 }); const sp = labelCache[k].clone(); sp.material = labelCache[k].material.clone(); return sp; };
function mkFx(f) {
  if (f.k === "plus") return fxLabel("+1", "#ffffff"); if (f.k === "lost" || f.k === "wrong") return fxLabel(f.k === "wrong" ? "?" : "!", "#ffc04d");
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false })); return m;
}
const reg = new Map(), trailMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff078 }), 900), dummy = new THREE.Object3D(); trailMesh.frustumCulled = false; scene.add(trailMesh);
const cam = { yaw: 0, pitch: 0.46, dist: 74, ty: 0 }; let camDrag = null;
/* ant's-eye view: ride behind the ant you just sent */
let follow = null, antView = false; /* the ride behind an ant is a choice: by default the view stays calm */ try { antView = localStorage.getItem("pl-ant-view") === "1"; } catch {}
const eyeP = new THREE.Vector3(), eyeT = new THREE.Vector3(); let eyeSet = false;
const eyeBtn = document.createElement("button"); eyeBtn.type = "button"; eyeBtn.style.cssText = "position:absolute;right:8px;top:54px;z-index:7;min-height:44px;padding:0 12px;border-radius:14px;border:2px solid #FFC83D;background:rgba(20,45,24,.85);color:#fff;font:800 13px system-ui";
const paintEye = () => { eyeBtn.textContent = "\uD83D\uDC1C " + (G.lang === "es" ? "Vista hormiga" : "Ant view") + (antView ? " \u2713" : ""); eyeBtn.setAttribute("aria-pressed", String(antView)); };
eyeBtn.onclick = () => { antView = !antView; if (!antView) follow = null; try { localStorage.setItem("pl-ant-view", antView ? "1" : "0"); } catch {} paintEye(); G.sfx.play("click"); }; paintEye(); G.stage.append(eyeBtn);
/* life in the garden */
const flutter = [];
(function life() {
  for (let i = 0; i < 7; i++) { const g = S3.group(), c = ["#ffb02a", "#8fd3ff", "#ff9bc2", "#ffffff"][i % 4], w = [-1, 1].map((q) => { const p = S3.group(0, 0, 0, g); noShadow(S3.box(5, 0.2, 5.6, c, q * 2.7, 0, 0, p)); return p; }), x = (r01() - 0.5) * 110, z = (r01() - 0.5) * 100 - 20, y = 24 + r01() * 16;
    flutter.push((t) => { g.position.set(x + Math.sin(t * 0.4 + i) * 9, y + Math.sin(t * 1.7 + i) * 1.6, z + Math.cos(t * 0.31 + i * 2) * 9); g.rotation.y = t * 0.4 + i; w[0].rotation.z = Math.sin(t * 14 + i) * 0.9; w[1].rotation.z = -w[0].rotation.z; }); }
  for (let i = 0; i < 13; i++) { const s = 7 + r01() * 5, back = i < 5, x = back ? -72 + i * 36 + r01() * 10 : (i % 2 ? 1 : -1) * (47 + r01() * 26), z = back ? -70 - r01() * 8 : -55 + r01() * 62; noShadow(S3.cyl(0.36 * s, 0.55 * s, 2.6 * s, "#f4ead8", x, 1.3 * s, z)); const cap = noShadow(S3.ball(1.55 * s, i % 3 ? "#e0463a" : "#e8a53a", x, 2.6 * s, z)); cap.scale.y = 0.55; noShadow(S3.cyl(1.4 * s, 1.4 * s, 0.14 * s, "#e8d8bc", x, 2.52 * s, z, undefined, undefined, 20)); for (let k = 0; k < 6; k++) noShadow(S3.ball(0.2 * s, "#ffffff", x + Math.cos(k * 1.05) * s * 0.95, 2.6 * s + 0.66 * s, z + Math.sin(k * 1.05) * s * 0.95)); }
  for (let i = 0; i < 90; i++) { const x = (r01() - 0.5) * 62, z = (r01() - 0.5) * 86, d = noShadow(S3.ball(0.22 + r01() * 0.3, "#d8f4ff", x, 0.25, z)); d.material = new THREE.MeshStandardMaterial({ color: 0xd8f4ff, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.7 }); }
  for (let x = -240; x <= 240; x += 22) { noShadow(S3.box(9, 62, 3, "#fff4e0", x, 31, -150)); noShadow(S3.cone(6.4, 11, "#fff4e0", x, 67, -150, undefined, 4)); } [20, 46].forEach((y) => noShadow(S3.box(500, 4, 2, "#f4e4c8", 0, y, -150)));
})();
function sync(dt, tm) {
  flutter.forEach((f) => f(tm));
  if (follow && (!st || st.over || !st.ants.includes(follow) || (follow.state === "idle"))) follow = null;
  eyeBtn.style.display = st && !st.over ? "" : "none";
  const seen = new Set(); const get = (o, make) => { let m = reg.get(o); if (!m) { m = make(o); reg.set(o, m); scene.add(m); } seen.add(o); return m; };
  if (st) {
    st.webs.forEach((w) => get(w, mkWeb));
    for (const a of st.ants) { const m = get(a, mkAnt), moving = a.state === "go" || a.state === "back"; let yo = 0;
      if (a.state === "act") yo = Math.abs(Math.sin(tm * 18)) * 0.9; m.position.set(wx(a.x) + (a.state === "shake" ? Math.sin(tm * 40) * 0.5 : 0), yo, wz(a.y)); m.rotation.y = -a.face + (a.stuck > 0 ? Math.sin(tm * 30) * 0.25 : 0);
      m.userData.legs.forEach((l, i) => { l.rotation.y = moving ? Math.sin(a.phase * 0.9 + i * 1.6) * 0.55 : 0; }); const ic = m.userData.icon; ic.visible = a !== follow && (a.state === "idle" || drawing?.ant === a); ic.position.y = 7.5 + Math.sin(tm * 3 + a.phase) * 0.5; }
    for (const t of st.tasks) { const m = get(t, mkTask), u = m.userData; m.position.set(wx(t.x), t.taken ? 2.2 : 0, wz(t.y));
      if (t.type === "beetle") { m.rotation.y = -t.ang; u.legs.forEach((l, i) => { l.rotation.y = t.fight ? 0 : Math.sin(tm * 9 + i * 1.7) * 0.5; }); if (t.fight) m.position.x += Math.sin(tm * 40) * 0.5; }
      u.ring.visible = u.mk.visible = !t.taken;
      if (!t.taken) { const f = t.type === "beetle" ? 1 : Math.min(1, t.life / t.max); u.ring.material.color.set(t.type === "beetle" ? 0xff5a46 : f > 0.2 ? 0xffffff : 0xffc04d); u.ring.scale.setScalar(1 + Math.sin(t.pulse) * 0.07 + (f < 0.35 ? Math.sin(tm * 12) * 0.08 : 0)); u.mk.position.y = 8 + Math.sin(tm * 4 + t.pulse) * 0.7; u.mk.rotation.y = tm * 2; if (t.type !== "beetle") u.body.rotation.y += dt * 0.6; } }
    for (const f of st.fx) { const m = get(f, mkFx), k = f.t / 0.9; if (f.k === "plus" || f.k === "lost" || f.k === "wrong") { m.position.set(wx(f.x), 5 + k * 6, wz(f.y)); m.material.opacity = 1 - k; } else { m.position.set(wx(f.x), 2, wz(f.y)); m.scale.setScalar(1 + k * (f.k === "web" ? 3 : 4)); m.material.opacity = 0.7 * (1 - k); } }
  }
  for (const [o, m] of reg) if (!seen.has(o)) { scene.remove(m); reg.delete(o); }
  // scent trails: small glowing dots laid along each path
  let n = 0; const lay = (pts) => { let carry = 0; for (let i = 1; i < pts.length && n < 899; i++) { const p0 = pts[i - 1], p1 = pts[i], d = dist(p0, p1); let at = carry; while (at < d && n < 899) { const u = at / (d || 1); dummy.position.set(wx(p0.x + (p1.x - p0.x) * u), 0.35, wz(p0.y + (p1.y - p0.y) * u)); dummy.scale.set(1, 0.4, 1); dummy.updateMatrix(); trailMesh.setMatrixAt(n++, dummy.matrix); at += 1.5; } carry = at - d; } };
  if (st) for (const a of st.ants) { const pts = drawing && drawing.ant === a ? drawing.pts : a.state === "go" ? [a, ...a.path] : a.state === "back" ? [a, ...a.trail] : null; if (pts && pts.length > 1) lay(pts); }
  trailMesh.count = n; trailMesh.instanceMatrix.needsUpdate = true;
  // camera: low and behind the nest. Idle menus drift slowly so the garden always feels alive.
  const portrait = S3.aspect < 1; const goalDist = portrait ? 66 : 74; if (!camDrag && (!st || st.over)) cam.yaw += (Math.sin(tm * 0.18) * 0.28 - cam.yaw) * Math.min(1, dt * 0.8);
  cam.dist += (goalDist - cam.dist) * Math.min(1, dt * 3); const cp = Math.cos(cam.pitch);
  const gp = new THREE.Vector3(Math.sin(cam.yaw) * cam.dist * cp, 4 + Math.sin(cam.pitch) * cam.dist, -4 + Math.cos(cam.yaw) * cam.dist * cp), gt = new THREE.Vector3(0, 1, 0);
  if (follow) { const fx = Math.cos(follow.face), fz = Math.sin(follow.face); gp.set(wx(follow.x) - fx * 17, 11, wz(follow.y) - fz * 17); gt.set(wx(follow.x) + fx * 9, 1.5, wz(follow.y) + fz * 9); }
  if (!eyeSet || camDrag) { eyeP.copy(gp); eyeT.copy(gt); eyeSet = true; } else { const k = Math.min(1, dt * (follow ? 1.8 : 4.5)); eyeP.lerp(gp, k); eyeT.lerp(gt, k); }
  camera.position.copy(eyeP); camera.lookAt(eyeT);
}
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function groundAt(px, py) { ndc.set((px / S3.w) * 2 - 1, -(py / S3.h) * 2 + 1); camera.updateMatrixWorld(); ray.setFromCamera(ndc, camera); const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -1e-4) return null; const t = -o.y / d.y; return { x: o.x + d.x * t + W / 2, y: o.z + d.z * t + H / 2 }; }
function startLevel(i) {
  G.closeScreen(); const L = LV[i];
  st = { i, L, t: 0, ants: [], tasks: [], webs: [], fx: [], spawned: 0, done: 0, lost: 0, food: 0, nextSpawn: 2.5, over: false };
  let k = 0; for (const [j, c] of Object.entries(L.a)) for (let q = 0; q < c; q++) { const n = Object.values(L.a).reduce((a, b) => a + b, 0), a = { job: j, x: nest.x + (k - (n - 1) / 2) * S * 0.095, y: nest.y + S * 0.12, state: "idle", path: [], trail: [], home: null, carry: null, stuck: 0, face: -Math.PI / 2, phase: Math.random() * 6 }; a.home = { x: a.x, y: a.y }; st.ants.push(a); k++; }
  for (let q = 0; q < L.web; q++) { let p; for (let tries = 0; tries < 30; tries++) { p = { x: rnd(0.15, 0.85) * W, y: rnd(0.2, 0.6) * H, r: S * rnd(0.07, 0.11) }; if (st.webs.every((w) => dist(w, p) > w.r + p.r + S * 0.12)) break; } st.webs.push(p); }
  [...(L.hint || []), ...(i === 0 ? ["look"] : [])].forEach((h, n) => setTimeout(() => st && st.i === i && G.toast(T(h), 3600), 500 + n * 3800)); startHud();
}
function hudHtml() { return `<span>\uD83C\uDF3E ${st.done} / ${st.L.n}</span><span>\u26A0 ${T("lost")} ${st.lost}</span>`; }
function startHud() { let h = G.stage.querySelector(".pk-hud"); if (!h) { h = G.el("", "pk-hud"); G.stage.append(h); } h.innerHTML = hudHtml(); }
/* children need time to think and swipe (standards 3u) */
const PACE = 1.6, LIFE = { f: 70, e: 60 };
function spawnTask() {
  const L = st.L, kind = L.mix[Math.floor(Math.random() * L.mix.length)]; let p;
  for (let tries = 0; tries < 40; tries++) { p = { x: rnd(0.1, 0.9) * W, y: rnd(0.08, 0.66) * H }; if (st.webs.every((w) => dist(w, p) > w.r + S * 0.043) && st.tasks.every((t) => dist(t, p) > S * 0.1)) break; }
  const base = { x: p.x, y: p.y, taken: false, born: st.t, pulse: Math.random() * 6 };
  if (kind === "b") { const ang = Math.atan2(nest.y - p.y, nest.x - p.x); st.tasks.push({ ...base, type: "beetle", life: 99, hp: 1, ang, sp: S * 0.026, wait: 4 }); }
  else st.tasks.push({ ...base, type: kind === "f" ? "crumb" : "egg", max: LIFE[kind], life: st.i < 2 ? 1e9 : LIFE[kind] });
  st.spawned++;
}
function inWeb(p) { return st.webs.find((w) => dist(w, p) < w.r * 0.92); }
function update(dt, tm) {
  if (!st) return; const L = st.L; if (!st.over) st.t += dt;
  if (!st.over && st.spawned < L.n && st.tasks.filter((t) => !t.taken).length < (st.i < 2 ? st.ants.length : st.ants.length + 1)) { st.nextSpawn -= dt; if (st.nextSpawn <= 0) { spawnTask(); st.nextSpawn = L.gap * PACE * rnd(0.85, 1.15); } }
  // ants
  for (const a of st.ants) {
    a.phase += dt * 14; if (a.stuck > 0) { a.stuck -= dt; continue; }
    if (a.state === "go" || a.state === "back") {
      const speed = S * 0.4; let left = speed * dt; const list = a.state === "go" ? a.path : a.trail;
      while (left > 0 && list.length) { const tgt = list[0], d = dist(a, tgt); if (d <= left) { a.x = tgt.x; a.y = tgt.y; left -= d; list.shift(); } else { a.face = Math.atan2(tgt.y - a.y, tgt.x - a.x); a.x += Math.cos(a.face) * left; a.y += Math.sin(a.face) * left; left = 0; } }
      const w = inWeb(a); if (w && !a.freed?.has(w)) { a.stuck = 2.6; (a.freed ||= new Set()).add(w); G.sfx.play("wrong"); say("web"); st.fx.push({ k: "web", x: a.x, y: a.y, t: 0 }); }
      if (!list.length) { if (a.state === "go") arrive(a); else home(a); }
    } else if (a.state === "act") { a.act -= dt; if (a.act <= 0) { finishAct(a); } }
    else if (a.state === "shake") { a.act -= dt; if (a.act <= 0) a.state = "back"; }
    if (a.carry) { a.carry.x = a.x + Math.cos(a.face) * S * 0.035; a.carry.y = a.y + Math.sin(a.face) * S * 0.035; }
  }
  // tasks
  for (const t of st.tasks) { t.pulse += dt * 4;
    if (t.type === "beetle") { if ((t.wait -= dt) <= 0 && !t.taken && !t.fight) { t.x += Math.cos(t.ang) * t.sp * dt; t.y += Math.sin(t.ang) * t.sp * dt; if (dist(t, nest) < S * 0.09) { t.dead = "stole"; say("stole"); lose(t.x, t.y); } } }
    else if (!t.taken) { t.life -= dt; if (t.life <= 0) { t.dead = "gone"; st.spawned--; st.fx.push({ k: "puff", x: t.x, y: t.y, t: 0 }); } /* it blows away and comes back later: no penalty */ } }
  st.tasks = st.tasks.filter((t) => !t.dead); st.fx = st.fx.filter((f) => ((f.t += dt) < 0.9));
  for (const f of st.fx) { f.t += 0; }
  if (!st.over && st.spawned >= L.n && st.tasks.length === 0 && st.ants.every((a) => a.state === "idle")) finish();
  }
function lose(x, y) { st.lost++; G.sfx.play("wrong"); st.fx.push({ k: "lost", x, y, t: 0 }); refreshHud(); }
function refreshHud() { const h = G.stage.querySelector(".pk-hud"); if (h) h.innerHTML = hudHtml(); }
function home(a) { if (a.carry) { const c = a.carry; if (c.type === "crumb" || c.type === "egg") { st.done++; st.food++; G.sfx.play("pickup"); say(c.type === "egg" ? "eggHome" : "home"); st.fx.push({ k: "plus", x: nest.x, y: nest.y - S * 0.05, t: 0 }); } c.dead = "delivered"; a.carry = null; refreshHud(); }
  a.state = "idle"; a.freed = null; a.path = []; a.trail = []; a.x = a.home.x; a.y = a.home.y; a.face = -Math.PI / 2; }
function arrive(a) {
  const end = { x: a.x, y: a.y }; const t = st.tasks.filter((q) => !q.taken && !q.fight).sort((p, q) => dist(p, end) - dist(q, end))[0];
  if (!t || dist(t, end) > S * 0.075) { a.state = "shake"; a.act = 0.5; return; }
  const ok = (a.job === "f" && t.type === "crumb") || (a.job === "s" && t.type === "beetle") || (a.job === "n" && t.type === "egg");
  if (!ok) { a.state = "shake"; a.act = 0.9; G.sfx.play("wrong"); say("role"); st.fx.push({ k: "wrong", x: a.x, y: a.y - 20, t: 0 }); G.toast(T("wrong") + " " + T({ f: "forager", s: "soldier", n: "nurse" }[a.job]), 1800); return; }
  if (t.type === "beetle") { t.fight = true; a.state = "act"; a.act = 1.1; a.target = t; G.sfx.play("thud"); say("soldier"); }
  else { t.taken = true; a.carry = t; a.state = "back"; G.sfx.play("click"); say(t.type === "egg" ? "egg" : "crumb"); }
}
function finishAct(a) { const t = a.target; if (t) { t.dead = "beaten"; st.done++; st.fx.push({ k: "puff", x: t.x, y: t.y, t: 0 }); G.sfx.play("pickup"); say("pests"); refreshHud(); } a.target = null; a.state = "back"; }
function finish(failed) { if (st.over) return; st.over = true; const L = st.L, l = st.lost; const stars = failed ? 0 : l === 0 ? 3 : l <= 2 ? 2 : l <= 5 ? 1 : 0; setTimeout(() => { G.win(st.i, stars, T("done") + `  \uD83C\uDF3E ${st.done}/${L.n}`, startLevel); }, 700); }

S3.run((dt, tm) => { if (st && !G.paused) update(dt, tm); sync(dt, tm); });
G.pointer(S3.el, {
  down(px, py) { if (follow) { follow = null; return; } if (!st || st.over) { camDrag = { px, py, yaw: cam.yaw, pitch: cam.pitch }; return; } const p = groundAt(px, py); if (!p) return; const a = st.ants.filter((q) => q.state === "idle" && dist(q, p) < S * 0.12).sort((u, v) => dist(u, p) - dist(v, p))[0];
    if (!a) { camDrag = { px, py, yaw: cam.yaw, pitch: cam.pitch }; return; } drawing = { ant: a, pts: [{ x: a.x, y: a.y }, p] }; G.sfx.play("click"); },
  move(px, py) { if (camDrag) { cam.yaw = clamp(camDrag.yaw - (px - camDrag.px) * 0.006, -0.8, 0.8); cam.pitch = clamp(camDrag.pitch + (py - camDrag.py) * 0.004, 0.22, 0.85); return; } if (!drawing) return; const p = groundAt(px, py); if (!p) return; const l = drawing.pts[drawing.pts.length - 1]; if (dist(l, p) > S * 0.02) drawing.pts.push(p); },
  up() { if (camDrag) { camDrag = null; return; } if (!drawing) return; const d = drawing; drawing = null; if (d.pts.length < 3 || dist(d.pts[0], d.pts[d.pts.length - 1]) < S * 0.06) return; const a = d.ant; a.path = d.pts.slice(1); a.trail = [...d.pts].reverse(); a.state = "go"; a.freed = null; if (antView) follow = a; G.sfx.play("whoosh"); say("trail"); },
});
G.onLang = () => { paintEye(); if (st) refreshHud(); };
G.menu(startLevel, { en: "Run the colony. Draw trails. Keep the nest fed and safe.", es: "Dirige la colonia. Dibuja senderos. Mantén el nido alimentado y a salvo." });
window.__at = { send(i, x, y) { const a = st.ants[i]; a.path = [{ x, y }]; a.trail = [{ x: a.x, y: a.y }]; a.state = "go"; if (antView) follow = a; }, startLevel, get st() { return st; }, update, cam, S3, scene };
