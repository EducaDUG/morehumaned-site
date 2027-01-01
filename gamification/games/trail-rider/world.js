/* The mountain: road ribbon, rock wall on one side, a long drop on the other, bridges, tunnels, traffic and goats. */
import { mirrorWater, ripples } from "../../engine/pl-water.js?v=3";
import { island, pine, tree, cumulus } from "../sky-courier/world.js?v=2";
import { HALF, STEP, at, sideAt, safeSpeed } from "./sim.js?v=2";

const noise = (a, b) => Math.sin(a * 0.91 + b * 0.37) * 0.5 + Math.sin(a * 0.23 - b * 1.7 + 2) * 0.33 + Math.sin(a * 2.7 + b * 0.9) * 0.17;
export const place = (road, s, d, up = 0) => { const p = at(road, s); return [p.x + Math.cos(p.head) * d, p.h + up, p.z + Math.sin(p.head) * d]; };

function ribbon(K, road, cols, paint, mat) {
  const { THREE, col } = K, pos = [], c = [], idx = [], w = cols.length;
  road.forEach((p, i) => cols.forEach((fn, j) => { const [d, up] = fn(p, i), x = p.x + Math.cos(p.head) * d, z = p.z + Math.sin(p.head) * d; pos.push(x, p.h + up, z); const q = col(paint(p, i, j, up)), v = 0.88 + 0.2 * Math.abs(noise(i * 1.3, j * 2.1)); c.push(q.r * v, q.g * v, q.b * v); }));
  for (let i = 0; i < road.length - 1; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, b = a + 1, d = a + w, e = d + 1; idx.push(a, b, d, b, e, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })); m.receiveShadow = true; return m;
}

export function motorbike(K) {
  const { THREE, group, box, ball, cyl, mesh, mat } = K, g = group(), lean = group(0, 0, 0, g), wheels = [];
  for (const z of [0.85, -0.85]) { const w = group(0, 0.46, z, lean); const t = mesh(new THREE.TorusGeometry(0.34, 0.14, 10, 22), mat(0x15151a), 0, 0, 0, w); t.rotation.y = Math.PI / 2; for (let k = 0; k < 4; k++) box(0.05, 0.05, 0.68, 0xc8ced8, 0, 0, 0, w, { metalness: 0.7 }).rotation.x = (k * Math.PI) / 4; wheels.push(w); }
  const red = { roughness: 0.3, metalness: 0.3 };
  box(0.42, 0.4, 0.8, 0xe8432e, 0, 0.82, -0.2, lean, red); box(0.36, 0.14, 0.75, 0x1c1c22, 0, 0.9, 0.45, lean); box(0.3, 0.34, 0.6, 0x555a66, 0, 0.55, 0, lean, { metalness: 0.7, roughness: 0.3 });
  cyl(0.06, 0.06, 1, 0xc8ced8, 0, 0.9, -0.78, lean, { metalness: 0.8 }).rotation.x = -0.4; cyl(0.04, 0.04, 0.9, 0x1c1c22, 0, 1.33, -0.56, lean).rotation.z = Math.PI / 2; ball(0.16, 0xfff6c0, 0, 1.12, -0.78, lean, { emissive: 0xffd54a });
  cyl(0.09, 0.11, 0.8, 0xc8ced8, 0.25, 0.5, 0.75, lean, { metalness: 0.8, roughness: 0.25 }).rotation.x = Math.PI / 2;
  const rider = group(0, 0.95, 0.25, lean);
  const torso = box(0.56, 0.72, 0.4, 0x2f6fd0, 0, 0.45, -0.12, rider); torso.rotation.x = -0.45; box(0.6, 0.12, 0.42, 0xffd23f, 0, 0.5, -0.14, rider).rotation.x = -0.45;
  const head = group(0, 1.02, -0.36, rider); ball(0.3, 0xffffff, 0, 0, 0, head, { roughness: 0.2, metalness: 0.2 }); box(0.42, 0.14, 0.1, 0x1a2436, 0, 0.02, -0.26, head, { roughness: 0.05, metalness: 0.6 }); box(0.1, 0.62, 0.62, 0xe8432e, 0, 0.02, 0.02, head).scale.set(1, 0.98, 0.98);
  for (const x of [-0.36, 0.36]) { const arm = box(0.14, 0.14, 0.72, 0x2f6fd0, x, 0.55, -0.45, rider); arm.rotation.x = -0.25; box(0.18, 0.2, 0.55, 0x2a2e3c, x * 0.75, 0.05, -0.12, rider); box(0.18, 0.5, 0.2, 0x2a2e3c, x * 0.75, -0.2, -0.34, rider); box(0.2, 0.16, 0.34, 0x15151a, x * 0.75, -0.45, -0.4, rider); }
  g.traverse((o) => o.isMesh && (o.castShadow = true)); return { g, lean, wheels };
}
function wheelsOf(K, g, xs, zs, r) { for (const x of xs) for (const z of zs) K.cyl(r, r, 0.35, 0x15151a, x, r, z, g).rotation.z = Math.PI / 2; }
function bus(K) {
  const g = K.group(); K.box(2.4, 2, 7.6, 0xffc21e, 0, 1.7, 0, g); K.box(2.44, 0.7, 6.6, 0x274a6e, 0, 2.1, 0, g, { roughness: 0.1, metalness: 0.5 }); K.box(2.46, 0.25, 7.62, 0xe8432e, 0, 1.25, 0, g);
  for (let z = -2.8; z <= 2.8; z += 1.1) K.box(2.47, 0.72, 0.12, 0xffc21e, 0, 2.1, z, g);
  wheelsOf(K, g, [-1.15, 1.15], [-2.6, 2.6], 0.55);
  /* roof rack, logs and cheerful passengers */
  for (let i = 0; i < 3; i++) { const log = K.cyl(0.3, 0.3, 6.6, 0x8a5a2a, -0.7 + i * 0.7, 3, 0, g); log.rotation.x = Math.PI / 2; }
  for (let i = 0; i < 6; i++) { const x = i % 2 ? 0.55 : -0.55, z = -2.4 + i; K.box(0.45, 0.6, 0.35, [0xff6ab0, 0x3fd0ff, 0x6fe06f, 0xffffff][i % 4], x, 3.6, z, g); K.ball(0.23, 0xd89a6a, x, 4.1, z, g); }
  return g;
}
function truck(K) { const g = K.group(); K.box(2.2, 1.8, 1.8, 0x2f8f5a, 0, 1.5, 2, g); K.box(2.24, 0.7, 0.9, 0x274a6e, 0, 1.95, 2.5, g); K.box(2.3, 0.3, 3.8, 0x6a4a30, 0, 0.95, -0.9, g); for (let i = 0; i < 9; i++) K.box(0.65, 0.65, 0.65, i % 2 ? 0xc98a4b : 0xb0743a, -0.65 + (i % 3) * 0.65, 1.45 + Math.floor(i / 3) * 0.65, -0.9 - (i % 2) * 0.3, g); wheelsOf(K, g, [-1.05, 1.05], [-2, 2.1], 0.5); return g; }
function goat(K) { const g = K.group(); K.box(0.6, 0.55, 1, 0xf2eee4, 0, 0.75, 0, g); K.box(0.4, 0.45, 0.45, 0xf2eee4, 0, 1.2, 0.6, g); for (const x of [-0.14, 0.14]) { K.cone(0.07, 0.34, 0x8a7a60, x, 1.55, 0.55, g).rotation.x = -0.5; K.ball(0.05, 0x15151a, x, 1.28, 0.84, g); } for (const x of [-0.2, 0.2]) for (const z of [-0.33, 0.33]) K.box(0.13, 0.5, 0.13, 0x6a5a48, x, 0.25, z, g); return g; }
function rock(K, r = 0.8) { const m = K.mesh(new K.THREE.DodecahedronGeometry(r), K.mat(0x8b7d6e, { roughness: 1, flatShading: true }), 0, 0, 0); m.scale.y = 0.75; return m; }

export function mountain(K, road, obs, scene) {
  const { THREE, group, col, mesh, box, cyl } = K, world = group(); scene.add(world);
  const side = (p) => sideAt(road, p.s), bridge = (p) => p.extra === "bridge";
  /* blend which side is the mountain so the walls change over smoothly */
  const mix = road.map((p, i) => { let t = 0, n = 0; for (let j = -10; j <= 10; j++) { const q = road[i + j]; if (q) { t += side(q); n++; } } return t / n; });
  world.add(ribbon(K, road, [(p) => [-HALF - 0.6, 0], (p) => [-HALF, 0.02], (p) => [HALF, 0.02], (p) => [HALF + 0.6, 0]], (p, i, j) => (bridge(p) ? 0x9a6a3a : j === 0 || j === 3 ? 0xb89a6a : 0x565a62)));
  for (const lr of [-1, 1]) {
    const wall = (i) => Math.max(0, Math.min(1, (mix[i] * lr + 0.6) / 1.2)); /* 1 = mountain on this side */
    const profile = [0, 1, 2, 3, 4].map((k) => (p, i) => {
      if (bridge(p)) return [lr * (HALF + 0.6), -k * 0.12];
      const w = wall(i), n = noise(i * 0.35 + lr * 5, k * 3.3);
      const upD = HALF + 0.6 + [0, 1.6, 3.2, 6, 13][k] + n * [0, 0.6, 1.4, 2.4, 3][k], upH = [0, 4 + n * 2, 9 + n * 4, 15 + n * 6, 19 + n * 9][k];
      const dnD = HALF + 0.6 + [0, 0.5, 1.6, 4, 16][k] + n * [0, 0.4, 1, 2, 4][k], dnH = -[0, 6 + n * 2, 18 + n * 5, 38 + n * 8, p.h + 42][k];
      return [lr * (dnD + (upD - dnD) * w), dnH + (upH - dnH) * w];
    });
    world.add(ribbon(K, road, lr < 0 ? profile.slice().reverse() : profile, (p, i, j, up) => (up > 14 ? 0x5f7a44 : up > 1 ? (noise(i * 0.6, j * 5) > 0.25 ? 0x6e8a4a : 0x9a7a5e) : up > -4 ? 0xa08466 : up > -18 ? 0x86705e : 0x5a6a52)));
  }
  const len = (road.length - 1) * STEP; let r = 5; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const put = (o, s, d, up = 0, yaw = 0) => { o.position.set(...place(road, s, d, up)); o.rotation.y = -at(road, s).head + yaw; world.add(o); return o; };
  for (let s = 6; s < len; s += 5) {
    const p = at(road, s), i = Math.min(road.length - 1, Math.round(s / STEP)), m = sideAt(road, s);
    if (p.extra === "bridge") { for (const lr of [-1, 1]) { const g = group(); cyl(0.09, 0.09, 1.2, 0x7a4a2a, 0, 0.6, 0, g); box(0.1, 0.1, 5.2, 0x7a4a2a, 0, 1.1, 0, g); put(g, s, lr * (HALF + 0.4)); } const pier = group(); cyl(0.5, 0.7, p.h + 44, 0x8a7a66, 0, -(p.h + 44) / 2, 0, pier); if (s % 15 < 5) put(pier, s, 0); continue; }
    if (p.extra === "tunnel") { const g = group(); const arch = mesh(new THREE.CylinderGeometry(HALF + 1.2, HALF + 1.2, 5.4, 18, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: col(0x5a4c44), roughness: 1, side: THREE.DoubleSide }), 0, 0, 0, g); arch.rotation.x = -Math.PI / 2; const lamp = box(0.5, 0.15, 0.9, 0xffe9a0, 0, HALF + 1, 0, g, { emissive: 0xffc540 }); lamp.castShadow = false; put(g, s, 0); continue; }
    if (s % 15 < 5) { const post = group(); box(0.16, 0.8, 0.16, 0xffffff, 0, 0.4, 0, post); box(0.18, 0.2, 0.18, 0xe8432e, 0, 0.65, 0, post); put(post, s, -m * (HALF + 0.45)); }
    if (R() < 0.6 && Math.abs(mix[i]) > 0.85) { const g = group(); (R() < 0.6 ? pine : tree)(K, g, 0, 0, 0, 0.9 + R()); const h = 6 + R() * 9; put(g, s, m * (HALF + 3.5 + R() * 2.5 + (h - 6) * 0.35), h - 2); }
    if (R() < 0.2) { const k = rock(K, 0.3 + R() * 0.6); put(k, s, m * (HALF + 1), 0.2); }
    if (R() < 0.5) { const g = group(); pine(K, g, 0, 0, 0, 1 + R()); put(g, s, -m * (HALF + 2.5 + R() * 3), -4 - R() * 9); }
  }
  /* warning signs before the sharp bends, with the speed that is safe */
  const signs = []; let lastSign = -99;
  for (let s = 20; s < len; s += 6) { const b = at(road, s + 28).bend; if (Math.abs(b) < 0.02 || s - lastSign < 70) continue; lastSign = s; signs.push({ s, v: safeSpeed(b), left: b < 0 }); }
  const signAt = (sg, text, sub) => { const t = K.tex(256, 256, (x) => { x.fillStyle = "#ffd23f"; x.beginPath(); x.roundRect ? x.roundRect(8, 8, 240, 240, 28) : x.rect(8, 8, 240, 240); x.fill(); x.lineWidth = 12; x.strokeStyle = "#1a1a22"; x.stroke(); x.fillStyle = "#1a1a22"; x.textAlign = "center"; x.font = "900 90px system-ui"; x.fillText(sg.left ? "\u21B0" : "\u21B1", 128, 104); x.font = "900 64px system-ui"; x.fillText(text, 128, 182); x.font = "800 34px system-ui"; x.fillText(sub, 128, 226); });
    const g = group(); cyl(0.08, 0.08, 2, 0x666a72, 0, 1, 0, g); mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }), 0, 2.6, 0, g, false); put(g, sg.s, sideAt(road, sg.s) * (HALF - 0.1)); return g; };
  const models = obs.map((o) => { const m = o.kind === "bus" ? bus(K) : o.kind === "truck" ? truck(K) : o.kind === "goat" ? goat(K) : rock(K, 0.95); put(m, o.s, o.d, o.kind === "rock" ? 0.5 : 0, o.kind === "goat" ? Math.PI / 2 : o.kind === "truck" ? Math.PI : 0); return { o, m }; });
  /* finish arch */
  { const g = group(); for (const x of [-HALF - 0.3, HALF + 0.3]) box(0.4, 5, 0.4, 0xffffff, x, 2.5, 0, g); for (let i = 0; i < 18; i++) box(0.5, 0.5, 0.2, i % 2 ? 0x15151a : 0xffffff, -HALF + 0.2 + i * 0.47, 5 - (i % 2) * 0.5, 0, g); put(g, len - 6, 0); }
  /* far peaks, a river far below, clouds in the valley */
  const mid = at(road, len / 2), river = mesh(new THREE.CircleGeometry(900, 48), new THREE.MeshStandardMaterial({ color: col(0x2f8f9f), roughness: 0.2, metalness: 0.4, normalMap: ripples(THREE, 90), normalScale: new THREE.Vector2(0.3, 0.3) }), mid.x, -42, mid.z, world, false); river.rotation.x = -Math.PI / 2; mirrorWater(THREE, river);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283, d = len * 0.55 + 90 + R() * 120, g = island(K, { r: 40 + R() * 40, high: 55 + R() * 70, snow: 62, seed: i * 3 }); g.userData.foam.visible = false; g.position.set(mid.x + Math.cos(a) * d, -42, mid.z + Math.sin(a) * d); world.add(g); }
  for (let s = 30; s < len; s += 55) { const c = cumulus(K, { r: 7 + R() * 6, seed: Math.round(s) }); put(c, s, -sideAt(road, s) * (30 + R() * 30), -16 - R() * 12); }
  return { world, models, signs, signAt };
}
