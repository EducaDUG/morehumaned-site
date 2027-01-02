/* The valley in 3D: ground, river, trees that mature, buildings, people, wildlife, the founder on horseback and a hawk.
   It only reads the model (sim.js) and draws it; sync() is called whenever the model changes. */
import { N, O, ROAD, idx, inside, riverX } from "./sim.js?v=2";
import { mirrorWater } from "../../engine/pl-water.js?v=3";
import { wildWater, plantWilds } from "./wilds.js?v=1";

export const CELL = 11, HALF = (N * CELL) / 2;
export const centre = (x, y) => [(x + 0.5) * CELL - HALF, (y + 0.5) * CELL - HALF];
export const cellAt = (wx, wz) => [Math.floor((wx + HALF) / CELL), Math.floor((wz + HALF) / CELL)];
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const hash = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

export function valley(S, sim) {
  const { THREE, scene } = S; let s = sim;
  const mats = new Map();
  const M = (c, o) => { const k = c + (o ? JSON.stringify(o) : ""); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true, ...o })); return mats.get(k); };
  const G_ = { box: new THREE.BoxGeometry(1, 1, 1), ball: new THREE.IcosahedronGeometry(1, 1), cyl: new THREE.CylinderGeometry(1, 1, 1, 9), cone: new THREE.ConeGeometry(1, 1, 8), rock: new THREE.DodecahedronGeometry(1, 0), leaf: new THREE.IcosahedronGeometry(1, 0) };
  const part = (g, c, sx, sy, sz, x, y, z, p, o) => { const m = new THREE.Mesh(G_[g], M(c, o)); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const group = (x = 0, y = 0, z = 0, p = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };

  /* ---------- height and ground ---------- */
  const riverAt = (z) => { const fy = (z + HALF) / CELL - 0.5; return (10 + Math.sin(fy * 0.55) * 1.3 + 0.5) * CELL - HALF; };
  /* the drawn river follows the model's plots, blending between rows */
  const riverW = (z) => { const fy = clamp((z + HALF) / CELL - 0.5, -3, N + 2), a = Math.floor(fy), t = fy - a, q = (r) => (riverX(r) + 0.5) * CELL - HALF, k = t * t * (3 - 2 * t); return lerp(q(a), q(a + 1), k); };
  const wild = wildWater(HALF, riverW);
  const height = (x, z) => {
    const d = Math.abs(x - riverW(z)), out = Math.max(0, Math.max(Math.abs(x), Math.abs(z)) - HALF);
    let h = Math.sin(x * 0.07) * Math.cos(z * 0.06) * 0.8 + Math.sin(x * 0.19 + z * 0.13) * 0.25 + (Math.min(out, 95) * 0.22 + (out > 4 ? Math.sin(x * 0.045) * Math.sin(z * 0.05) * Math.min(out, 95) * 0.16 : 0)) * clamp((d - 8) / 24, 0, 1);   // the river keeps its own gorge
    h = wild.carve(x, z, h);
    if (d < 8) h -= (1 - clamp((d - 3.5) / 4.5, 0, 1)) * 2.2;
    return h;
  };
  const SIZE = HALF * 2 + 340, SEG = 280;
  const gg = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG); gg.rotateX(-Math.PI / 2);
  const pos = gg.attributes.position, col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) pos.setY(i, height(pos.getX(i), pos.getZ(i)));
  gg.setAttribute("color", new THREE.BufferAttribute(col, 3)); gg.computeVertexNormals();
  const ground = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.98, flatShading: true })); ground.receiveShadow = true; scene.add(ground);
  const C = (h) => new THREE.Color(h);
  const tones = { grass: C(0x5c8a36), native: C(0x335f2b), plant: C(0x5b6b34), wet: C(0x3f8b64), river: C(0x8a7a55), rock: C(0x9a9a8c), iron: C(0x9c6a4a), clay: C(0xc07a4c), road: C(0x5c8a36), stump: C(0x93714c), scar: C(0x8b5f45), build: C(0xa9a066), wild: C(0x3f6f30) };
  const tmp = new THREE.Color(), tmp2 = new THREE.Color();
  const toneOf = (cx, cy) => { if (!inside(cx, cy)) return tones.wild; const c = s.cells[idx(cx, cy)]; return c.b ? (c.b === "farm" ? tones.stump : c.b === "bridge" ? tones.road : tones.build) : tones[c.t] || tones.grass; };
  const shore = new Float32Array(pos.count);   // distance to wild water, worked out once per point
  function paint() {
    const hub = centre(6 + O, 7 + O), paths = []; s.cells.forEach((c, i) => { if (c.b && c.b !== "bridge" && c.b !== "hall") paths.push(centre(i % N, (i / N) | 0)); });
    const nearPath = (x, z) => { for (const [ax, az] of paths) { const ex = ax + 3, ez = az + 5, dx = hub[0] - ex, dz = hub[1] + 6 - ez, u = clamp(((x - ex) * dx + (z - ez) * dz) / (dx * dx + dz * dz || 1), 0, 1), w = Math.sin(u * 9) * 1.2; if (Math.hypot(x - ex - dx * u - w, z - ez - dz * u) < 1.5) return true; } return Math.hypot(x - hub[0], z - hub[1] - 6) < 6.5; };
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), fx = (x + HALF) / CELL - 0.5, fz = (z + HALF) / CELL - 0.5, a = Math.floor(fx), b = Math.floor(fz);
      const wob = (hash(x, z) - 0.5) * 0.35, tx = clamp((fx - a - 0.5) * 2.2 + 0.5 + wob, 0, 1), tz = clamp((fz - b - 0.5) * 2.2 + 0.5 + wob, 0, 1);
      tmp.copy(toneOf(a, b)).lerp(toneOf(a + 1, b), tx); tmp2.copy(toneOf(a, b + 1)).lerp(toneOf(a + 1, b + 1), tx); tmp.lerp(tmp2, tz);
      const roadZ = centre(0, ROAD)[1] + Math.sin(x * 0.05) * 1.1;
      if (Math.abs(z - roadZ) < 2.3) tmp.set(0xd2b486);
      const d = Math.abs(x - riverW(z)); if (d < 6.6) tmp.lerp(tmp2.set(d < 4.6 ? 0x6b6044 : 0xc9b684), 0.85);
      if (d > 7 && (Math.abs(x) > HALF + 4 || Math.abs(z) > HALF + 4)) { tmp.lerp(tmp2.set(0x78a640), clamp(0.5 - Math.sin(x * 0.045 + Math.sin(z * 0.03) * 2) * Math.sin(z * 0.05 + 1), 0, 1) * 0.8); const wd = shore[i] || (shore[i] = Math.min(wild.nearStream(x, z), wild.nearLake(x, z)) || 0.01); if (wd < 6) tmp.set(0xc9b684); }
      if (d > 7 && Math.abs(x) < HALF && Math.abs(z) < HALF && nearPath(x, z)) tmp.lerp(tmp2.set(0xb99a6a), 0.82);
      const n = 0.9 + hash(x * 3.1, z * 1.7) * 0.2 + Math.sin(x * 0.23 + Math.sin(z * 0.17) * 2) * Math.sin(z * 0.21) * 0.09; col[i * 3] = tmp.r * n; col[i * 3 + 1] = tmp.g * n; col[i * 3 + 2] = tmp.b * n;
    }
    gg.attributes.color.needsUpdate = true;
  }

  /* ---------- water ---------- */
  const water = (() => {
    const n = 150, len = SIZE - 10, p = [], u = [], ix = [];
    for (let i = 0; i <= n; i++) { const z = -len / 2 + (len * i) / n, x = riverW(z); for (let j = 0; j <= 4; j++) { p.push(x + (j - 2) * 2.45, -1.15, z); u.push(j / 4, z * 0.1); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j, b = a + 5; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix);
    const m = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, c: { value: C(0x2e8fc4) } },
      vertexShader: "varying vec2 v; uniform float t; void main(){ v=uv; vec3 p=position; p.y+=sin(p.z*0.35+t*1.6)*0.08+sin(p.x*0.9+t*2.3)*0.06; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0); }",
      fragmentShader: "varying vec2 v; uniform float t; uniform vec3 c; void main(){ float r=sin((v.y*6.0-t*1.4)+sin(v.x*9.0)*2.0)*sin(v.x*14.0+v.y*2.0+t*0.6); float foam=smoothstep(0.38,0.5,abs(v.x-0.5)); vec3 k=c+smoothstep(0.72,1.0,r)*0.5+foam*0.25; gl_FragColor=vec4(k,0.9); }" });
    const w = new THREE.Mesh(g, m); w.position.y = -1.15; g.translate(0, 1.15, 0); scene.add(w); mirrorWater(THREE, w, { colour: "k", wobble: 0.014, ripple: "vec2(r, sin(v.y*23.0-t*2.0))" }); return m.uniforms;
  })();
  const fish = []; for (let i = 0; i < 14; i++) { const f = group(); part("ball", 0xf2a23a, 0.16, 0.16, 0.5, 0, 0, 0, f); part("cone", 0xf2a23a, 0.22, 0.35, 0.06, 0, 0, -0.55, f).rotation.x = Math.PI / 2; f.userData = { z: -HALF + i * 12, k: hash(i, 2) }; fish.push(f); }

  /* ---------- instanced vegetation ---------- */
  const inst = (geo, color, max, o) => { const m = new THREE.InstancedMesh(geo, M(color, o), max); m.count = 0; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
  const V = {
    trunk: inst(new THREE.CylinderGeometry(0.22, 0.38, 1, 7), 0x6b4a2c, 4200), birchTrunk: inst(new THREE.CylinderGeometry(0.14, 0.24, 1, 7), 0xe8e4d8, 1200),
    oakA: inst(G_.leaf, 0x2f7d32, 3600), oakB: inst(G_.leaf, 0x4c9a36, 3600), oakC: inst(G_.leaf, 0x77ac3d, 2400), birch: inst(G_.ball, 0xa6c94a, 1200),
    spruce: inst(new THREE.ConeGeometry(1, 1, 7), 0x1f5a42, 2400), stake: inst(G_.cyl, 0xdff0c8, 900), sprout: inst(G_.leaf, 0x9be05a, 900),
    stump: inst(new THREE.CylinderGeometry(0.42, 0.55, 0.55, 8), 0xa47c4e, 900), log: inst(G_.cyl, 0x7a5532, 400),
    grass: inst(new THREE.ConeGeometry(0.14, 0.8, 4), 0x79ad3c, 7000), reed: inst(new THREE.CylinderGeometry(0.06, 0.09, 1.8, 4), 0xb6b055, 1600),
    tip: inst(G_.ball, 0x7a4a24, 700), white: inst(G_.ball, 0xffffff, 1500), yellow: inst(G_.ball, 0xffd23f, 1500), pink: inst(G_.ball, 0xff7fb0, 1500),
    boulder: inst(G_.rock, 0x9b9d94, 1200), ore: inst(G_.rock, 0xb4603a, 200), clayl: inst(G_.rock, 0xcb7f4d, 200), bush: inst(G_.leaf, 0x357a3b, 2200)
  };
  const d = new THREE.Object3D();
  const add = (m, x, y, z, sx, sy, sz, ry = 0, rz = 0) => { if (m.count >= m.instanceMatrix.count) return; d.position.set(x, y, z); d.scale.set(sx, sy, sz); d.rotation.set(0, ry, rz); d.updateMatrix(); m.setMatrixAt(m.count++, d.matrix); };
  let trunks = [];                       // collision circles, by plot
  const shown = new Float32Array(N * N); // the age each plot is drawn at, eases towards the real one so trees are seen to grow
  s.cells.forEach((c, i) => (shown[i] = c.age));
  const sizeOf = (a) => a < 5 ? 0.18 + a * 0.03 : a < 25 ? 0.33 + (a - 5) * 0.033 : Math.min(1.35, 1 + (a - 25) * 0.008);
  function vegetate() {
    for (const m of Object.values(V)) m.count = 0; trunks = new Array(N * N).fill(null).map(() => []);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = idx(x, y), c = s.cells[i], [cx, cz] = centre(x, y), R = (k) => hash(i + 1, k);
      const at = (k, spread = 0.9) => { const px = cx + (R(k) - 0.5) * CELL * spread, pz = cz + (R(k + 50) - 0.5) * CELL * spread; return [px, height(px, pz), pz]; };
      if (c.b) continue;
      const far = x < O - 1 || y < O - 1 || x > O + 16 || y > O + 16;
      if (c.t === "native") {
        const age = shown[i];
        for (let k = 0; k < (far ? 3 : 6); k++) {
          const [px, h, pz] = at(k * 3), sz = sizeOf(age) * (0.75 + R(k + 7) * 0.5) * (far ? 1.2 : 1);
          if (age < 5) { add(V.stake, px, h + 0.55, pz, 0.28, 1.1, 0.28); add(V.sprout, px, h + 0.5 + age * 0.1, pz, 0.32 + age * 0.05, 0.4 + age * 0.06, 0.32 + age * 0.05, R(k) * 6); continue; }
          if (R(k + 9) < 0.22) { add(V.birchTrunk, px, h + 2.1 * sz, pz, sz, 4.2 * sz, sz); add(V.birch, px, h + 4.9 * sz, pz, 1.25 * sz, 1.9 * sz, 1.25 * sz, R(k) * 6); }
          else {
            add(V.trunk, px, h + 1.5 * sz, pz, sz, 3 * sz, sz); const leaf = [V.oakA, V.oakB, V.oakC][(R(k + 11) * 3) | 0];
            add(leaf, px, h + 3.9 * sz, pz, 2.1 * sz, 1.7 * sz, 2.1 * sz, R(k) * 6); add(k % 2 ? V.oakA : V.oakB, px + 1.1 * sz, h + 3.2 * sz, pz + 0.4 * sz, 1.3 * sz, 1.1 * sz, 1.3 * sz, k); add(leaf, px - 0.8 * sz, h + 4.7 * sz, pz - 0.5 * sz, 1.2 * sz, 1.1 * sz, 1.2 * sz, k + 2);
          }
          if (sz > 0.5) trunks[i].push([px, pz, 0.6 * sz]);
        }
        for (let k = 0; k < (far ? 1 : 4); k++) { const [px, h, pz] = at(k + 30); add(V.bush, px, h + 0.3, pz, 0.7 + R(k), 0.55, 0.7 + R(k), k); }
        if (age >= 62 && R(77) < 0.35) { const [px, h, pz] = at(88, 0.3); add(V.trunk, px, h + 4.5, pz, 3.4, 9, 3.4); for (let k = 0; k < 7; k++) add(k % 2 ? V.oakA : V.oakC, px + Math.cos(k) * 3.4, h + 9.5 + (k % 3) * 1.3, pz + Math.sin(k * 1.7) * 3.4, 3.4, 2.5, 3.4, k); trunks[i].push([px, pz, 1.5]); }
        if (age >= 40) { const [px, h, pz] = at(21, 0.7); add(V.log, px, h + 0.4, pz, 0.4, 3.2, 0.4, R(2) * 6, Math.PI / 2); }
      } else if (c.t === "plant") {   // the same tree in straight rows: you can see it is not a forest
        const sz = sizeOf(shown[i]) * 1.05;
        for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const px = cx + (a - 1) * 3.4, pz = cz + (b - 1) * 3.4, h = height(px, pz); add(V.trunk, px, h + 0.6 * sz, pz, 0.6 * sz, 1.2 * sz, 0.6 * sz); add(V.spruce, px, h + 3.4 * sz, pz, 1.35 * sz, 5 * sz, 1.35 * sz); if (sz > 0.5) trunks[i].push([px, pz, 0.5]); }
      } else if (c.t === "stump") {
        for (let k = 0; k < 7; k++) { const [px, h, pz] = at(k * 2); add(V.stump, px, h + 0.25, pz, 0.8 + R(k) * 0.7, 1, 0.8 + R(k) * 0.7, k); }
        for (let k = 0; k < 2; k++) { const [px, h, pz] = at(k + 40); add(V.log, px, h + 0.3, pz, 0.28, 3, 0.28, R(k) * 6, Math.PI / 2); }
      } else if (c.t === "wet") {
        for (let k = 0; k < 44; k++) { const [px, h, pz] = at(k, 1); const hh = 0.6 + R(k + 3) * 0.6 * Math.min(1, 0.4 + shown[i] / 8); add(V.reed, px, h + 0.9 * hh, pz, 1, hh, 1, 0, (R(k) - 0.5) * 0.3); if (k % 5 === 0) add(V.tip, px, h + 1.9 * hh, pz, 0.14, 0.35, 0.14); }
        for (let k = 0; k < 8; k++) { const [px, h, pz] = at(k + 60); add(V.white, px, h + 0.35, pz, 0.22, 0.14, 0.22); }
      } else if (c.t === "grass" || c.t === "road") {
        if (c.t === "grass") { for (let k = 0; k < (far ? 8 : 16); k++) { const [px, h, pz] = at(k, 1); add(V.grass, px, h + 0.3, pz, 1.2, 0.6 + R(k), 1.2, k); }
          for (let k = 0; k < 2; k++) { const [px, h, pz] = at(k + 120); add(k ? V.boulder : V.bush, px, h + (k ? 0.1 : 0.25), pz, k ? 0.5 : 0.8, k ? 0.35 : 0.6, k ? 0.5 : 0.8, R(k) * 6); }
          const bloom = (s.stats.eco || 50) > 60 ? 6 : (s.stats.eco || 50) > 45 ? 2 : 0; const fl = [V.white, V.yellow, V.pink][(R(91) * 3) | 0];
          for (let k = 0; k < bloom; k++) { const [px, h, pz] = at(k + 70, 0.8); add(fl, px, h + 0.45, pz, 0.2, 0.2, 0.2); } }
      } else if (c.t === "rock") { for (let k = 0; k < 8; k++) { const [px, h, pz] = at(k * 2, 0.85), sz = 0.6 + R(k) * 1.7; add(V.boulder, px, h + sz * 0.35, pz, sz, sz * 0.75, sz, k); if (sz > 1.2) trunks[i].push([px, pz, sz * 0.8]); } }
      else if (c.t === "iron") { for (let k = 0; k < 7; k++) { const [px, h, pz] = at(k * 2, 0.85), sz = 0.5 + R(k) * 1.3; add(k % 2 ? V.ore : V.boulder, px, h + sz * 0.35, pz, sz, sz * 0.8, sz, k); } }
      else if (c.t === "clay") { for (let k = 0; k < 6; k++) { const [px, h, pz] = at(k * 2, 0.8), sz = 0.6 + R(k); add(V.clayl, px, h + 0.1, pz, sz * 1.4, sz * 0.4, sz, k); } }
      else if (c.t === "scar") { for (let k = 0; k < 9; k++) { const [px, h, pz] = at(k * 2), sz = 0.3 + R(k) * 0.8; add(k % 3 ? V.clayl : V.boulder, px, h + 0.15, pz, sz, sz * 0.5, sz, k); } }
    }
    for (let k = 0; k < 420; k++) { const z = hash(k, 41) * HALF * 2 - HALF, x = riverW(z) + (k % 2 ? 1 : -1) * (5 + hash(k, 42) * 2.6), [a, b] = cellAt(x, z), c = inside(a, b) && s.cells[idx(a, b)]; if (c && c.b) continue; const h = height(x, z);
      add(V.grass, x, h + 0.4, z, 1.3, 1.1 + hash(k), 1.3, k); if (s.water > 55 && k % 3 === 0) add([V.pink, V.yellow, V.white, V.tip][k % 4], x + 0.4, h + 0.8, z, 0.2, 0.26, 0.2); }
    /* forest beyond the town's land, so the valley never ends in bare ground */
    for (let k = 0; k < 420; k++) {
      const side = k % 4, a = hash(k, 1) * (HALF * 2 + 90) - HALF - 45, out = HALF + 5 + hash(k, 2) * 55, x = side < 2 ? a : side === 2 ? out : -out, z = side === 0 ? out : side === 1 ? -out : a;
      if (Math.abs(x - riverW(z)) < 9 || Math.abs(z - centre(0, ROAD)[1]) < 6) continue; const h = height(x, z), sz = 0.8 + hash(k, 3) * 0.8;
      if (k % 3) { add(V.trunk, x, h + 1.2 * sz, z, sz, 2.4 * sz, sz); add(k % 2 ? V.oakA : V.oakB, x, h + 3.5 * sz, z, 2.4 * sz, 2 * sz, 2.4 * sz, k); } else { add(V.spruce, x, h + 3 * sz, z, 1.6 * sz, 6 * sz, 1.6 * sz); }
    }
    for (const m of Object.values(V)) m.instanceMatrix.needsUpdate = true;
  }

  /* ---------- buildings ---------- */
  const tex = (draw, rx = 1, ry = 1) => { const c = document.createElement("canvas"); c.width = c.height = 128; draw(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; };
  const css = (h) => "#" + h.toString(16).padStart(6, "0");
  const shade = (x, n, a) => { for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${hash(i, 1) < 0.5 ? "0,0,0" : "255,255,255"},${a * hash(i, 2)})`; x.fillRect(hash(i, 3) * 128, hash(i, 4) * 128, 3 + hash(i, 5) * 9, 2 + hash(i, 6) * 6); } };
  const textured = new Map(), skin = (key, draw, rx, ry) => { if (!textured.has(key)) textured.set(key, new THREE.MeshStandardMaterial({ map: tex(draw, rx, ry), roughness: 0.92 })); return textured.get(key); };
  /* plaster between dark oak beams */
  const timber = (wall) => skin("t" + wall, (x) => { x.fillStyle = css(wall); x.fillRect(0, 0, 128, 128); shade(x, 220, 0.12); x.strokeStyle = "#4a2f1c"; x.lineWidth = 9; x.strokeRect(2, 2, 124, 124); x.beginPath(); x.moveTo(0, 62); x.lineTo(128, 62); for (const px of [40, 88]) { x.moveTo(px, 0); x.lineTo(px, 128); } x.stroke(); x.lineWidth = 6; x.beginPath(); x.moveTo(4, 124); x.lineTo(40, 66); x.moveTo(124, 124); x.lineTo(88, 66); x.moveTo(4, 58); x.lineTo(40, 8); x.moveTo(124, 58); x.lineTo(88, 8); x.stroke(); });
  const tiles = (c, rows = 8) => skin("r" + c, (x) => { x.fillStyle = css(c); x.fillRect(0, 0, 128, 128); for (let r = 0; r < rows; r++) for (let k = -1; k < 9; k++) { const w = 16, h = 128 / rows, px = k * w + (r % 2) * 8; x.fillStyle = `rgba(${hash(r, k) < 0.5 ? "0,0,0" : "255,255,255"},${hash(k, r) * 0.22})`; x.fillRect(px, r * h, w - 1.5, h); x.fillStyle = "rgba(0,0,0,.45)"; x.fillRect(px, r * h + h - 2.5, w, 2.5); x.fillRect(px + w - 1.5, r * h, 1.5, h); } }, 2, 1);
  const stone = (c, rx = 1, ry = 1) => skin("s" + c + rx + ry, (x) => { x.fillStyle = "#5d574e"; x.fillRect(0, 0, 128, 128); for (let r = 0; r < 6; r++) { let px = -((r % 2) * 14); let k = 0; while (px < 128) { const w = 22 + hash(r, k++) * 18; x.fillStyle = css(c); x.fillRect(px + 2, r * 21.4 + 2, w - 3, 19); x.fillStyle = `rgba(${hash(k, r) < 0.5 ? "0,0,0" : "255,255,255"},${hash(k, r + 7) * 0.25})`; x.fillRect(px + 2, r * 21.4 + 2, w - 3, 19); px += w; } } }, rx, ry);
  const block = (mat, sx, sy, sz, x, y, z, p) => { const m = new THREE.Mesh(G_.box, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const gableGeo = (() => { const sh = new THREE.Shape(); sh.moveTo(-0.5, 0); sh.lineTo(0, 1); sh.lineTo(0.5, 0); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); return g; })();
  /* two tiled slopes with eaves, a ridge beam and a filled gable */
  const roof = (c, w, h, dpt, y, p, x = 0, z = 0) => { const gm = new THREE.Mesh(gableGeo, M(0x6a4a30)); gm.scale.set(w - 0.55, h - 0.2, dpt - 0.55); gm.position.set(x, y, z); gm.castShadow = true; p.add(gm);
    const len = Math.hypot(w / 2, h) + 0.25, a = Math.atan2(h, w / 2); for (const d of [-1, 1]) block(tiles(c), len, 0.24, dpt, x + (d * w) / 4, y + h / 2 + 0.06, z, p).rotation.z = -d * a; part("box", 0x3a2a1c, 0.32, 0.26, dpt + 0.2, x, y + h + 0.12, z, p); };
  const glass = { emissive: 0xd9952a, emissiveIntensity: 0.65 };
  const window_ = (p, x, y, z, side) => { part("box", 0x4a2f1c, side ? 0.14 : 1, 1.05, side ? 1 : 0.14, x, y, z, p); part("box", 0xffd98a, side ? 0.18 : 0.74, 0.8, side ? 0.74 : 0.18, x, y, z, p, glass); part("box", 0x4a2f1c, side ? 0.2 : 0.08, 0.82, side ? 0.08 : 0.2, x, y, z, p); part("box", 0x4a2f1c, side ? 0.2 : 0.76, 0.08, side ? 0.76 : 0.2, x, y, z, p); };
  const house = (p, w, h, dp, wall, top, x = 0, z = 0, lit = true) => {
    block(stone(0x9a9287, 2, 0.4), w + 0.3, 0.8, dp + 0.3, x, 0.4, z, p); block(timber(wall), w, h, dp, x, h / 2 + 0.8, z, p); roof(top, w + 1.1, h * 0.85, dp + 0.9, h + 0.8, p, x, z);
    part("box", 0x4a2a16, 1.05, 1.75, 0.16, x, 1.35, z + dp / 2 + 0.05, p); part("ball", 0xe8c24a, 0.08, 0.08, 0.08, x + 0.3, 1.3, z + dp / 2 + 0.16, p);
    for (const dx of [-w * 0.32, w * 0.32]) { window_(p, x + dx, h * 0.55 + 0.8, z + dp / 2 + 0.03); if (lit) part("box", 0x6a4a2a, 1.1, 0.24, 0.3, x + dx, h * 0.55 + 0.14, z + dp / 2 + 0.2, p); if (lit) for (let k = -1; k <= 1; k++) part("ball", [0xe8506a, 0xffd23f, 0xb06ad8][k + 1], 0.16, 0.16, 0.16, x + dx + k * 0.32, h * 0.55 + 0.34, z + dp / 2 + 0.2, p); }
    for (const dz of [-dp * 0.22, dp * 0.22]) window_(p, x + w / 2 + 0.02, h * 0.55 + 0.8, z + dz, true);
    block(stone(0x8f877c, 1, 2), 0.75, h * 1.2, 0.75, x + w * 0.3, h * 1.45 + 0.6, z - dp * 0.2, p); part("box", 0x3a3530, 0.95, 0.18, 0.95, x + w * 0.3, h * 2.05 + 0.62, z - dp * 0.2, p);
  };
  const spin = [], smoke = [];
  const chimney = (g, x, y, z, col) => smoke.push({ g, x, y, z, col });
  const logs = (p, x, z, n) => { for (let i = 0; i < n; i++) { const m = part("cyl", 0x8a5f38, 0.32, 3, 0.32, x + (i % 3) * 0.66 + (i > 2 ? 0.33 : 0), 0.34 + (i > 2 ? 0.55 : 0), z, p); m.rotation.x = Math.PI / 2; const e = part("cyl", 0xdcb37a, 0.26, 3.04, 0.26, m.position.x, m.position.y, z, p); e.rotation.x = Math.PI / 2; } };
  const pitStep = (g, c) => { for (let i = 0; i < 3; i++) { const r = 4.6 - i * 1.3; const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.55, 5, 9), M(c)); t.rotation.x = -Math.PI / 2; t.position.y = 0.5 - i * 0.18; t.castShadow = true; g.add(t); } };
  const BUILD = {
    house: (g, i) => { const walls = [0xf1e3c4, 0xe9d3b0, 0xe4e1d0, 0xf0d8c0], tops = [0x56606e, 0x9a4632, 0x4b5866, 0x8a5a36]; house(g, 4.6, 2.8, 3.9, walls[i % 4], tops[(i >> 1) % 4], -0.6, -0.8); chimney(g, 0.8, 6.4, -1.6, 0xdddddd);
      for (let k = -4; k <= 4; k++) { part("box", 0xf5f0e0, 0.18, 0.9, 0.18, k, 0.45, 3.9, g); } part("box", 0xf5f0e0, 8.2, 0.14, 0.1, 0, 0.7, 3.9, g);
      for (let k = 0; k < 7; k++) part("ball", [0xff6f91, 0xffd23f, 0xffffff][k % 3], 0.22, 0.22, 0.22, -3.4 + k * 0.5, 0.35, 2.2, g); part("cyl", 0x8a5f38, 0.5, 0.9, 0.5, 3.2, 0.45, 0.6, g); },
    farm: (g, i, c) => { for (let r = 0; r < 7; r++) { part("box", 0x7a5233, 6.6, 0.25, 0.8, -1.4, 0.12, -3.8 + r * 1.25, g); for (let k = 0; k < 11; k++) part(r % 3 === 0 ? "ball" : "cone", [0xe8c64a, 0x5fae3a, 0xd9582f][r % 3], 0.24, r % 3 === 0 ? 0.24 : 0.8, 0.24, -4.3 + k * 0.58, 0.55, -3.8 + r * 1.25, g); }
      house(g, 2.6, 2.4, 3, 0xb23b2e, 0x5a2c22, 3.6, -2.6, false); part("cyl", 0xd9c08a, 0.9, 1.6, 0.9, 3.8, 0.8, 1.2, g); part("cone", 0xc9a85a, 1.1, 0.9, 1.1, 3.8, 2.05, 1.2, g);
      if (c.pollen) for (let k = 0; k < 10; k++) part("ball", 0xff8fc0, 0.2, 0.2, 0.2, -4.8 + k * 1.05, 0.5, 4.6, g); },
    camp: (g, i, c) => { house(g, 3.4, 2.2, 3, 0x8a5f38, c.mode === "clear" ? 0x8a2f22 : 0x2f6a44, -2, -2, false); logs(g, 1, -1, 5); part("cyl", 0xa47c4e, 0.6, 0.7, 0.6, -1, 0.35, 2.4, g); part("box", 0x8d929a, 0.7, 0.35, 0.12, -1, 0.9, 2.4, g);
      part("cyl", 0x6b4a2c, 0.12, 3.4, 0.12, 3.6, 1.7, 2.6, g); part("box", c.mode === "clear" ? 0xd83b30 : 0x35b45a, 2, 1.1, 0.14, 4.5, 3, 2.6, g); },
    sawmill: (g) => { house(g, 4.6, 2.8, 4, 0xb98a55, 0x6d4a35, -1.4, -1.2, false); const b = part("cyl", 0xcfd4da, 1.3, 0.16, 1.3, 2.4, 1.5, 0.4, g, { metalness: 0.6, roughness: 0.3 }); b.rotation.x = Math.PI / 2; const hub = group(2.4, 1.5, 0.52, g); for (let k = 0; k < 4; k++) { const t = part("box", 0x55585f, 0.16, 2.4, 0.06, 0, 0, 0, hub); t.rotation.z = (k * Math.PI) / 4; } spin.push(hub);
      logs(g, 1, 3.2, 5); for (let k = 0; k < 5; k++) part("box", 0xe3bd82, 2.6, 0.16, 0.7, -3.2, 0.2 + k * 0.2, 2.8, g); },
    market: (g) => { part("box", 0xcdbb96, 9.6, 0.14, 9.6, 0, 0.1, 0, g); [[-2.6, -2.4, 0xd9433a], [2.6, -2.4, 0x2f7fd0], [-2.6, 2.4, 0xe8a82f], [2.6, 2.4, 0x3a9a58]].forEach(([x, z, c]) => { part("box", 0x8a5f38, 2.8, 1, 1.6, x, 0.6, z, g); for (const a of [-1.3, 1.3]) part("cyl", 0x6b4a2c, 0.09, 2.8, 0.09, x + a, 1.5, z - 0.6, g); for (let k = 0; k < 6; k++) part("box", k % 2 ? 0xfaf4e4 : c, 0.52, 0.14, 2.2, x - 1.3 + k * 0.52, 2.95, z, g).rotation.x = 0.22; for (let k = 0; k < 6; k++) part("ball", [0xd9582f, 0xe8c64a, 0x5fae3a][k % 3], 0.26, 0.26, 0.26, x - 1 + k * 0.4, 1.3, z + 0.2, g); });
      part("cyl", 0x9aa0a6, 1.3, 0.7, 1.3, 0, 0.45, 0, g); part("cyl", 0x3fa7dc, 1.05, 0.72, 1.05, 0, 0.47, 0, g); part("cyl", 0x9aa0a6, 0.2, 1.8, 0.2, 0, 1.4, 0, g); },
    quarry: (g) => { pitStep(g, 0xb9b7aa); for (let k = 0; k < 9; k++) part("box", 0xd6d3c4, 0.9, 0.6, 0.7, 2 + (k % 3) * 1, 0.4 + ((k / 3) | 0) * 0.62, -3, g); part("cyl", 0x8a5f38, 0.18, 6, 0.18, -3, 3, -2, g); part("box", 0x8a5f38, 4.2, 0.2, 0.2, -1.3, 5.9, -2, g); part("cyl", 0x333333, 0.04, 2.6, 0.04, 0.5, 4.6, -2, g); part("box", 0xd6d3c4, 1, 0.8, 0.8, 0.5, 3, -2, g); },
    claypit: (g) => { pitStep(g, 0xc4764a); part("cyl", 0x9a5636, 2.2, 0.15, 2.2, 0, 0.15, 0, g); for (let k = 0; k < 6; k++) part("cyl", 0xd58a58, 0.4, 0.9, 0.4, 3.2 + (k % 2) * 0.9, 0.45, -3 + k * 0.6, g); house(g, 2.2, 1.6, 2, 0xd6a77a, 0x8a4a30, -3.4, -3, false); },
    brick: (g) => { house(g, 4, 2.4, 3.4, 0xc26a4a, 0x6a3526, -1.8, -1.4, false); part("cyl", 0xa9523a, 1.7, 2.4, 1.7, 2.4, 1.2, 0, g); part("ball", 0xa9523a, 1.7, 1.2, 1.7, 2.4, 2.4, 0, g); part("cyl", 0x8a3f2c, 0.55, 3.6, 0.55, 2.4, 4.4, -0.6, g); part("box", 0xff8a2a, 0.8, 0.9, 0.2, 2.4, 0.7, 1.7, g, { emissive: 0xff5a00, emissiveIntensity: 1 }); chimney(g, 2.4, 6.4, -0.6, 0xbbbbbb); for (let k = 0; k < 12; k++) part("box", 0xc4563a, 0.8, 0.35, 0.45, -3 + (k % 4) * 0.85, 0.2 + ((k / 4) | 0) * 0.37, 3, g); },
    mine: (g) => { for (let k = 0; k < 7; k++) part("rock", 0x8f6a52, 2.2 + hash(k) * 1.4, 2.4, 2.2, -3.4 + k * 1.15, 1, -3 - (k % 2), g); part("box", 0x15100c, 2.6, 2.6, 0.5, 0, 1.3, -1.6, g); for (const x of [-1.5, 1.5]) part("box", 0x8a5f38, 0.4, 3, 0.6, x, 1.5, -1.4, g); part("box", 0x8a5f38, 3.8, 0.45, 0.6, 0, 3.1, -1.4, g); for (const x of [-0.5, 0.5]) part("box", 0x55585f, 0.14, 0.12, 6, x, 0.12, 1.4, g); part("box", 0x6a5248, 1.6, 0.9, 1.8, 0, 0.85, 2.4, g); for (let k = 0; k < 6; k++) part("rock", 0xb4603a, 0.35, 0.3, 0.35, -0.45 + (k % 3) * 0.45, 1.4, 1.9 + ((k / 3) | 0) * 0.7, g); },
    smithy: (g) => { house(g, 4, 2.6, 3.6, 0x7d7a74, 0x39434f, -0.8, -1.2, false); part("box", 0x555a61, 1.6, 0.5, 0.7, 2.6, 1.05, 1.4, g, { metalness: 0.6 }); part("cyl", 0x6b4a2c, 0.5, 0.8, 0.5, 2.6, 0.4, 1.4, g); part("box", 0xff8a2a, 1.2, 0.8, 0.2, -0.8, 1, 0.65, g, { emissive: 0xff6a10, emissiveIntensity: 1.2 }); chimney(g, 0.3, 5, -1.9, 0x999999); },
    filter: (g) => { for (let k = 0; k < 3; k++) { part("cyl", 0x8d8f86, 1.9, 0.5, 1.9, -3 + k * 3, 0.3, k % 2 ? 1 : -1, g); part("cyl", [0x7f7550, 0x5f9a86, 0x49b6e0][k], 1.65, 0.55, 1.65, -3 + k * 3, 0.32, k % 2 ? 1 : -1, g); for (let j = 0; j < 12; j++) part("cyl", 0xb6b055, 0.05, 1.5, 0.05, -3 + k * 3 + Math.cos(j) * 1.2, 1.1, (k % 2 ? 1 : -1) + Math.sin(j) * 1.2, g); } },
    lodge: (g) => { for (const x of [-3, 0, 3]) for (const z of [-2.4, 0.6]) part("cyl", 0x6b4a2c, 0.18, 1.4, 0.18, x, 0.7, z, g); part("box", 0xb98a55, 7.6, 0.25, 4.4, 0, 1.45, -0.9, g); const up = group(0, 1.4, 0, g); house(up, 4.6, 2.4, 3, 0xd9b77a, 0x2f6a44, -0.8, -1.3);
      part("box", 0xb98a55, 2.2, 0.2, 2.4, 1.8, 0.7, 2.4, g).rotation.x = 0.55; for (let k = 0; k < 8; k++) part("box", 0x8a5f38, 0.14, 1, 0.14, -3.6 + k * 1.02, 2.1, 1.2, g); part("box", 0x8a5f38, 7.4, 0.12, 0.12, 0, 2.6, 1.2, g); const t = part("cyl", 0x333a44, 0.16, 1.1, 0.16, 2.8, 2.7, 0.6, g, { metalness: 0.5 }); t.rotation.x = 1.3; },
    hall: (g) => { block(stone(0xb5aa98, 3, 1), 6.4, 4.6, 4.6, 0.8, 2.3, -0.8, g); roof(0x49545f, 7.4, 3.2, 5.6, 4.6, g, 0.8, -0.8); block(stone(0xb5aa98, 1, 3), 2.6, 9.4, 2.6, -3.4, 4.7, 0, g); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) part("box", 0x9a9082, 0.45, 2, 0.45, -3.4 + x, 10.4, z, g); part("ball", 0xc99a3a, 0.6, 0.7, 0.6, -3.4, 10.2, 0, g, { metalness: 0.7, roughness: 0.3 }); const c = part("cone", 0x49545f, 2.3, 3.6, 2.3, -3.4, 13.2, 0, g); c.rotation.y = Math.PI / 8; part("ball", 0xe8c24a, 0.28, 0.28, 0.28, -3.4, 15.2, 0, g);
      part("box", 0x4a2a16, 1.5, 2.4, 0.2, 0.8, 1.3, 1.55, g); part("cyl", 0x4a2a16, 0.75, 0.2, 0.75, 0.8, 2.5, 1.55, g).rotation.x = Math.PI / 2; for (const x of [-0.9, 2.5]) { window_(g, x, 2.9, 1.55); part("box", 0x2f6a44, 0.8, 2.2, 0.08, x + 0.75, 3, 1.6, g); part("cone", 0xe8d07a, 0.22, 0.6, 0.05, x + 0.75, 3.3, 1.66, g); }
      for (let k = 0; k < 14; k++) part("leaf", 0x3f8a36, 0.45, 0.45, 0.25, 3.4 + hash(k) * 0.7, 0.5 + k * 0.3, 1.6, g); },
    bridge: (g) => { /* a green bridge: the wood carries on over the road */
      for (const z of [-3.4, 3.4]) { for (const x of [-3.4, 3.4]) part("box", 0x9a9d94, 1.4, 4, 1.4, x, 2, z, g); } part("box", 0x9a9d94, 8.6, 0.6, 8.4, 0, 4.2, 0, g); part("box", 0x5f9a3c, 8.2, 0.7, 12, 0, 4.7, 0, g);
      for (const z of [-7.4, 7.4]) part("box", 0x5f9a3c, 8.2, 0.7, 5.6, 0, 2.6, z, g).rotation.x = z > 0 ? 0.74 : -0.74;
      for (let k = 0; k < 18; k++) part("leaf", k % 2 ? 0x2f7d32 : 0x4c9a36, 0.9, 0.9 + hash(k), 0.9, (k % 2 ? -3.4 : 3.4) + hash(k, 2) - 0.5, 5.6, -5.4 + (k >> 1) * 1.35, g); }
  };
  /* ---------- landmarks that are always there ---------- */
  const foam = new THREE.MeshBasicMaterial({ color: 0xeaf8ff, transparent: true, opacity: 0.6, depthWrite: false });
  const foams = [];
  for (let k = 0; k < 90; k++) { const z = hash(k, 31) * (HALF * 2 + 30) - HALF - 15, side = k % 3 ? (k % 2 ? 1 : -1) * (3.6 + hash(k, 32) * 2) : (hash(k, 33) - 0.5) * 6, x = riverW(z) + side, r = 0.5 + hash(k, 34) * (k % 3 ? 1.4 : 0.8);
    part("rock", [0x8f9186, 0xa7a495, 0x767a72][k % 3], r, r * 0.65, r * 0.9, x, k % 3 ? height(x, z) + r * 0.3 : -1.25, z, scene).rotation.set(k, k * 2, 0);
    if (!(k % 3)) { const f = new THREE.Mesh(new THREE.TorusGeometry(r * 1.05, r * 0.22, 5, 12), foam); f.rotation.x = -Math.PI / 2; f.position.set(x, -1.05, z + r * 0.3); scene.add(f); foams.push(f); } }
  { /* the old stone bridge where the trade road crosses */
    const z = centre(0, ROAD)[1], x = riverW(z), g = group(x, 0, z);
    for (let k = -5; k <= 5; k++) { const u = k / 5, y = 1.7 * (1 - u * u) + 0.1; block(stone(0xb0a690, 1, 1), 1.55, 0.6, 5, k * 1.45, y, 0, g).rotation.z = -u * 0.42; for (const d of [-2.4, 2.4]) block(stone(0x9a927e, 1, 1), 1.55, 0.9, 0.45, k * 1.45, y + 0.65, d, g).rotation.z = -u * 0.42; }
    for (const px of [-5.6, 5.6]) block(stone(0x8a8272, 1, 1), 2, 3, 5.6, px, -0.5, 0, g);
  }
  const mill = group(-HALF - 18, 0, -18); mill.position.y = height(-HALF - 18, -18);
  block(stone(0xc2b7a2, 3, 3), 6, 11, 6, 0, 5.5, 0, mill).rotation.y = 0.4; part("cone", 0x7a4a30, 4.8, 4, 4.8, 0, 13, 0, mill);
  const sails = group(3.6, 10.4, 0, mill); sails.rotation.y = Math.PI / 2; const vanes = group(0, 0, 0, sails);
  for (let k = 0; k < 4; k++) { const v = group(0, 0, 0, vanes); v.rotation.z = (k * Math.PI) / 2; part("box", 0x6a4a2c, 0.3, 9, 0.2, 0, 4.5, 0, v); part("box", 0xf2ead2, 1.7, 6.4, 0.08, 0.95, 5.4, 0, v); }
  const fallsU = { t: { value: 0 } }; const spray = [];
  { /* a waterfall where the river comes down from the peaks */
    const z = -HALF - 52, x = riverW(z), rock = group(x, 0, z - 4);
    for (let k = 0; k < 26; k++) { const side = k % 2 ? 1 : -1; part("rock", [0x6f7a70, 0x848c7e, 0x5c665e][k % 3], 7 + hash(k, 8) * 5, 8 + hash(k, 9) * 8, 6, side * (9 + hash(k, 6) * 16), 4 + hash(k, 7) * 16, -hash(k, 5) * 8, rock); }
    part("rock", 0x5c665e, 16, 15, 7, 0, 9, -9, rock);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(9, 27, 8, 24), new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: fallsU, vertexShader: "varying vec2 v; void main(){ v=uv; vec3 p=position; p.z+=(1.0-uv.y)*(1.0-uv.y)*6.0; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0); }",
      fragmentShader: "varying vec2 v; uniform float t; void main(){ float s=sin(v.x*38.0+sin(v.x*9.0)*3.0)*sin(v.y*14.0+t*7.0+v.x*21.0); vec3 c=mix(vec3(0.45,0.74,0.9),vec3(1.0),smoothstep(0.0,0.8,s)+smoothstep(0.25,0.0,v.y)); gl_FragColor=vec4(c,0.92*smoothstep(0.0,0.12,v.x)*smoothstep(1.0,0.88,v.x)); }" }));
    f.position.set(x, 11, z + 1); scene.add(f);
    /* spray where it lands: puffs that rise, spread and fade */
    const pc = document.createElement("canvas"); pc.width = pc.height = 64; const px = pc.getContext("2d"), pg = px.createRadialGradient(32, 32, 0, 32, 32, 32); pg.addColorStop(0, "rgba(255,255,255,.9)"); pg.addColorStop(1, "rgba(255,255,255,0)"); px.fillStyle = pg; px.fillRect(0, 0, 64, 64);
    const puffT = new THREE.CanvasTexture(pc);
    for (let i = 0; i < 12; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false, opacity: 0 })); scene.add(m); spray.push({ m, x: x + (hash(i, 3) - 0.5) * 11, z: z + 5 + hash(i, 5) * 4, o: i / 12 }); }
  }

  const blocks = new Map();   // plot -> { g, key, rise }
  function construct() {
    s.cells.forEach((c, i) => {
      const have = blocks.get(i), key = c.b ? c.b + (c.mode || "") + (c.pollen ? "p" : "") : "";
      if (have && have.key === key) return;
      if (have) { scene.remove(have.g); blocks.delete(i); for (let k = smoke.length - 1; k >= 0; k--) if (smoke[k].g === have.g) smoke.splice(k, 1); }
      if (!key) return;
      const [cx, cz] = centre(i % N, (i / N) | 0), g = group(cx, c.b === "bridge" ? 0 : height(cx, cz), cz); BUILD[c.b](g, i, c);
      const fresh = !have || have.key.slice(0, 3) !== key.slice(0, 3); g.scale.y = fresh && ready ? 0.02 : 1; blocks.set(i, { g, key, rise: fresh && ready });
    });
  }

  /* ---------- people, carts, wildlife ---------- */
  const person = (shirt) => { const g = group(); part("cyl", shirt, 0.34, 0.9, 0.34, 0, 1.05, 0, g); part("ball", 0xf0c29a, 0.3, 0.3, 0.3, 0, 1.75, 0, g); part("cone", 0xc9a85a, 0.5, 0.3, 0.5, 0, 2.05, 0, g); g.userData.legs = [-0.17, 0.17].map((x) => part("box", 0x4a3a2c, 0.2, 0.62, 0.2, x, 0.31, 0, g)); return g; };
  const cart = () => { const g = group(); part("box", 0x9a6a3a, 1.5, 0.6, 2.2, 0, 1, 0, g); g.userData.load = [0, 1, 2].map((k) => part("cyl", 0xdcb37a, 0.26, 1.9, 0.26, -0.45 + k * 0.45, 1.5, 0, g)); g.userData.load.forEach((m) => (m.rotation.x = Math.PI / 2)); for (const x of [-0.85, 0.85]) part("cyl", 0x4a3320, 0.55, 0.18, 0.55, x, 0.55, 0, g).rotation.z = Math.PI / 2; const h = person(0x7a5cc0); h.position.set(0, 0, 1.9); g.add(h); return g; };
  const folk = [], carts = [];
  const quad = (col, len, high, o = {}) => { const g = group(); part("ball", col, len * 0.3, len * 0.3, len * 0.6, 0, high, 0, g); part("ball", col, len * 0.22, len * 0.24, len * 0.24, 0, high + len * 0.3, len * 0.6, g); part("ball", o.muzzle || 0xf4ead8, len * 0.11, len * 0.1, len * 0.14, 0, high + len * 0.24, len * 0.8, g); for (const x of [-1, 1]) { part("cone", col, len * 0.08, len * 0.24, len * 0.08, x * len * 0.14, high + len * 0.55, len * 0.55, g); part("ball", 0x14100c, len * 0.04, len * 0.04, len * 0.04, x * len * 0.11, high + len * 0.34, len * 0.79, g); } g.userData.legs = []; for (const x of [-1, 1]) for (const z of [-1, 1]) g.userData.legs.push(part("box", col, len * 0.11, high, len * 0.11, x * len * 0.2, high / 2, z * len * 0.38, g)); return g; };
  const MAKE = {
    deer: () => { const g = quad(0xb57a48, 2.4, 1.3); for (const x of [-1, 1]) { const a = part("cyl", 0xe8d9b8, 0.05, 0.9, 0.05, x * 0.35, 2.9, 1.35, g); a.rotation.z = -x * 0.5; part("cyl", 0xe8d9b8, 0.04, 0.45, 0.04, x * 0.6, 3.1, 1.35, g); } return g; },
    lynx: () => { const g = quad(0xd39a55, 1.9, 0.9); for (let k = 0; k < 16; k++) part("ball", 0x5a3a20, 0.09, 0.09, 0.09, (k % 2 ? 0.52 : -0.52) * (k % 4 < 2 ? 1 : 0.7), 0.9 + (k % 3) * 0.18, -0.9 + (k % 8) * 0.24, g); for (const x of [-1, 1]) { part("cone", 0x1c120a, 0.07, 0.34, 0.07, x * 0.27, 2.2, 1.04, g); part("cone", 0xf4ead8, 0.14, 0.45, 0.14, x * 0.4, 1.35, 1.2, g).rotation.z = x * 2.2; } part("ball", 0x1c120a, 0.14, 0.14, 0.2, 0, 1.2, -1.25, g); return g; },
    otter: () => { const g = quad(0x6b4428, 1.6, 0.35, { muzzle: 0xd9c4a0 }); part("cone", 0x5a3820, 0.18, 1.4, 0.18, 0, 0.35, -1.5, g).rotation.x = -Math.PI / 2; return g; },
    wood: () => { const g = group(); part("ball", 0x1a1a1f, 0.34, 0.5, 0.34, 0, 0, 0, g); part("ball", 0xffffff, 0.24, 0.3, 0.3, 0, -0.1, 0.12, g); part("ball", 0xd8332b, 0.24, 0.22, 0.24, 0, 0.55, 0.05, g); part("cone", 0x6a6a72, 0.08, 0.5, 0.08, 0, 0.5, 0.4, g).rotation.x = Math.PI / 2; g.userData.wings = [-1, 1].map((x) => part("box", 0x2a2a30, 0.9, 0.06, 0.45, x * 0.6, 0.1, 0, g)); return g; },
    rabbit: () => { const g = quad(0xc9b79a, 0.8, 0.3); for (const x of [-1, 1]) part("box", 0xc9b79a, 0.09, 0.5, 0.07, x * 0.12, 1, 0.45, g); return g; }
  };
  const herd = [];
  function wildlife() {
    const natives = [], banks = [], olds = [], meadows = [];
    s.cells.forEach((c, i) => { const x = i % N, y = (i / N) | 0; if (c.b) return; if (s.nets.includes(i) && c.t === "native") natives.push(i); if (c.t === "native" && c.age >= 40) olds.push(i); if (c.t === "grass") meadows.push(i); if (Math.abs(x - riverX(y)) === 1 && (c.t === "wet" || c.t === "native")) banks.push(i); });
    const want = { otter: [Math.min(8, Math.round(s.species.otter)), banks.length ? banks : meadows], lynx: [Math.min(8, Math.round(s.species.lynx)), natives.length ? natives : meadows], wood: [Math.min(8, Math.round(s.species.wood)), olds.length ? olds : meadows], deer: [Math.min(9, Math.floor(s.stats.habitat / 14)), meadows], rabbit: [Math.min(12, Math.floor(s.stats.eco / 8)), meadows] };
    for (const [kind, [n, spots]] of Object.entries(want)) {
      const mine = herd.filter((a) => a.kind === kind);
      while (mine.length < n && spots.length) { const i = spots[(hash(mine.length + 3, kind.length + s.year) * spots.length) | 0], [x, z] = centre(i % N, (i / N) | 0), g = MAKE[kind](); g.position.set(x, 0, z); const a = { kind, g, hx: x, hz: z, ph: hash(mine.length, 5) * 6 }; herd.push(a); mine.push(a); }
      while (mine.length > n) { const a = mine.pop(); scene.remove(a.g); herd.splice(herd.indexOf(a), 1); }
      mine.forEach((a, k) => { if (!spots.length) return; const i = spots[(hash(k + 11, kind.length) * spots.length) | 0]; [a.hx, a.hz] = centre(i % N, (i / N) | 0); });
    }
    /* people walk between home and work, carts carry goods to market */
    const homes = [], works = [], shops = [], markets = [];
    s.cells.forEach((c, i) => { if (!c.b) return; const p = centre(i % N, (i / N) | 0); if (c.b === "house") homes.push(p); else if (c.b !== "bridge") works.push(p); if (c.b === "market") markets.push(p); if (["sawmill", "brick", "smithy", "camp", "quarry"].includes(c.b)) shops.push(p); });
    const nf = Math.min(22, Math.round(s.pop * 0.6));
    while (folk.length < nf && homes.length) folk.push({ g: person([0xd9433a, 0x2f7fd0, 0xe8a82f, 0x3a9a58, 0xb05ac0][folk.length % 5]), t: hash(folk.length, 9) * 2, sp: 0.6 + hash(folk.length, 3) * 0.5 });
    while (folk.length > nf) scene.remove(folk.pop().g);
    folk.forEach((f, k) => { f.a = homes[k % homes.length]; f.b = works.length ? works[(k * 3 + 1) % works.length] : homes[(k + 1) % homes.length]; });
    const nc = markets.length ? Math.min(6, shops.length) : 0;
    while (carts.length < nc) carts.push({ g: cart(), t: carts.length * 0.37 });
    while (carts.length > nc) scene.remove(carts.pop().g);
    carts.forEach((c, k) => { c.a = shops[k % shops.length]; c.b = markets[k % markets.length]; });
  }

  /* ---------- the founder and the horse ---------- */
  const rider = group(); const horse = group(0, 0, 0, rider);
  part("ball", 0x8a4f2a, 0.8, 0.85, 1.55, 0, 2.05, 0, horse); part("ball", 0x8a4f2a, 0.72, 0.8, 0.75, 0, 2.15, -0.9, horse);
  const neck = part("cyl", 0x8a4f2a, 0.42, 1.6, 0.42, 0, 2.85, 1.35, horse); neck.rotation.x = 0.65;
  part("ball", 0x8a4f2a, 0.4, 0.42, 0.7, 0, 3.55, 2.05, horse); part("ball", 0x4a2a16, 0.3, 0.3, 0.3, 0, 3.4, 2.62, horse);
  for (const x of [-0.2, 0.2]) { part("cone", 0x8a4f2a, 0.13, 0.45, 0.13, x, 4.05, 1.85, horse); part("ball", 0x0c0806, 0.07, 0.07, 0.07, x * 1.7, 3.68, 2.35, horse); }
  for (let k = 0; k < 7; k++) part("box", 0x2a180c, 0.2, 0.5, 0.3, 0, 3.85 - k * 0.2, 1.55 - k * 0.14, horse).rotation.x = 0.65;
  const tail = group(0, 2.45, -1.55, horse); part("cone", 0x2a180c, 0.34, 1.7, 0.34, 0, -0.75, -0.25, tail).rotation.x = 0.3 + Math.PI;
  const legs = []; for (const z of [0.95, -0.95]) for (const x of [-0.45, 0.45]) { const hip = group(x, 1.75, z, horse); part("cyl", 0x8a4f2a, 0.19, 1.1, 0.19, 0, -0.45, 0, hip); part("cyl", 0x6a3a1e, 0.14, 0.75, 0.14, 0, -1.25, 0, hip); part("cyl", 0x1c120a, 0.2, 0.22, 0.2, 0, -1.65, 0, hip); legs.push(hip); }
  part("box", 0xc9402f, 1.75, 0.16, 1.5, 0, 2.86, 0, horse); part("box", 0xe8b840, 1.8, 0.12, 0.2, 0, 2.86, -0.65, horse);
  const man = group(0, 2.9, 0, rider);
  part("cyl", 0x2f6a8a, 0.48, 1.25, 0.48, 0, 0.75, 0, man); part("ball", 0xe8b48c, 0.4, 0.4, 0.4, 0, 1.72, 0, man);
  part("cyl", 0x5a3a20, 0.78, 0.1, 0.78, 0, 1.98, 0, man); part("cyl", 0x5a3a20, 0.42, 0.45, 0.42, 0, 2.2, 0, man); part("cyl", 0xe8b840, 0.43, 0.1, 0.43, 0, 2.06, 0, man);
  for (const x of [-0.72, 0.72]) { part("box", 0x3a2c22, 0.3, 1.1, 0.4, x, -0.1, 0.25, man).rotation.x = -0.35; part("box", 0x2f6a8a, 0.2, 0.9, 0.22, x * 0.75, 0.85, 0.3, man).rotation.x = -0.9; }
  const cape = part("box", 0xd9432f, 1.05, 1.5, 0.08, 0, 0.7, -0.55, man); cape.rotation.x = 0.3;

  /* ---------- the plot marker, the guide's beacon, rewards ---------- */
  const marker = group(); const edge = [];
  for (let k = 0; k < 4; k++) edge.push(part("box", 0xfff2a0, k < 2 ? CELL - 0.8 : 0.35, 0.3, k < 2 ? 0.35 : CELL - 0.8, k < 2 ? 0 : (k === 2 ? 1 : -1) * (CELL / 2 - 0.4), 0, k < 2 ? (k === 0 ? 1 : -1) * (CELL / 2 - 0.4) : 0, marker, { emissive: 0xffd040, emissiveIntensity: 0.9 }));
  const beacon = group(); const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.6, 46, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })); beam.position.y = 23; beacon.add(beam);
  const arrow = part("cone", 0xffd23f, 1.6, 2.8, 1.6, 0, 12, 0, beacon, { emissive: 0xc98a10, emissiveIntensity: 0.8 }); arrow.rotation.x = Math.PI; beacon.visible = false;
  const bits = []; const burst = (x, z, col, n = 14, up = 9) => { const y = height(x, z) + 2; for (let k = 0; k < n; k++) { const m = part("box", col, 0.35, 0.35, 0.1, x, y, z, scene, { emissive: col, emissiveIntensity: 0.5 }); m.castShadow = false; bits.push({ m, vx: (Math.random() - 0.5) * 8, vy: up * (0.5 + Math.random()), vz: (Math.random() - 0.5) * 8, life: 1.3 }); } };
  const falling = []; const fell = (x, z) => { const g = group(x, height(x, z), z); part("cyl", 0x6b4a2c, 0.35, 5, 0.35, 0, 2.5, 0, g); part("leaf", 0x2f7d32, 2.2, 2, 2.2, 0, 6, 0, g); falling.push({ g, t: 0 }); };
  const puffs = []; const puffMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false }); for (let k = 0; k < 40; k++) { const m = new THREE.Mesh(G_.ball, puffMat); scene.add(m); puffs.push({ m, t: k / 40 }); }
  /* birds over a healthy valley */
  const flock = []; for (let k = 0; k < 14; k++) { const g = group(); g.userData.w = [-1, 1].map((x) => part("box", 0xfdfdf8, 1, 0.07, 0.34, x * 0.55, 0, 0, g)); part("ball", 0xfdfdf8, 0.18, 0.18, 0.5, 0, 0, 0, g); flock.push(g); }
  const hawk = group(); part("ball", 0x7a4a26, 0.55, 0.45, 1.3, 0, 0, 0, hawk); part("ball", 0xf0e6d2, 0.36, 0.34, 0.4, 0, 0.15, 1.3, hawk); part("cone", 0xf2b22a, 0.16, 0.45, 0.16, 0, 0.08, 1.78, hawk).rotation.x = Math.PI / 2; part("box", 0x5a341a, 1, 0.1, 1.2, 0, 0, -1.6, hawk);
  const wings = [-1, 1].map((x) => { const w = group(x * 0.4, 0.1, 0.1, hawk); part("box", 0x8a5830, 2.2, 0.1, 1.1, x * 1.1, 0, 0, w); for (let k = 0; k < 4; k++) part("box", 0x4a2c14, 1.1, 0.08, 0.2, x * 2.6, 0, 0.42 - k * 0.3, w); return w; }); hawk.visible = false;

  /* the joined wild area, glowing: what the lynx can actually walk */
  const corridor = group(); corridor.visible = false;
  const glow = new THREE.MeshBasicMaterial({ color: 0x55ffb0, transparent: true, opacity: 0.26, depthWrite: false }), rim = new THREE.MeshBasicMaterial({ color: 0xb8ffd8, transparent: true, opacity: 0.9, depthWrite: false });
  const tileGeo = new THREE.PlaneGeometry(CELL, CELL); tileGeo.rotateX(-Math.PI / 2);
  const pinTex = (draw) => tex((x) => { x.clearRect(0, 0, 128, 128); x.fillStyle = "#123a28"; x.strokeStyle = "#8dffc4"; x.lineWidth = 6; x.beginPath(); x.arc(64, 52, 46, 0.72 * Math.PI, 0.28 * Math.PI); x.lineTo(64, 124); x.closePath(); x.fill(); x.stroke(); x.fillStyle = "#eafff3"; draw(x); });
  const paw = pinTex((x) => { x.beginPath(); x.ellipse(64, 66, 19, 15, 0, 0, 7); x.fill(); [[38, 46], [53, 30], [75, 30], [90, 46]].forEach(([a, b]) => { x.beginPath(); x.ellipse(a, b, 8, 11, 0, 0, 7); x.fill(); }); });
  const pins = []; for (let k = 0; k < 3; k++) { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: paw, depthTest: false })); p.scale.set(7, 7, 1); p.renderOrder = 20; corridor.add(p); pins.push(p); }
  const sheet = new THREE.InstancedMesh(tileGeo, glow, N * N), border = new THREE.InstancedMesh(G_.box, rim, N * N * 2), o = new THREE.Object3D(); sheet.frustumCulled = border.frustumCulled = false; corridor.add(sheet, border);
  let lit = "";
  function drawCorridor() {
    const key = s.nets.join(); if (key === lit) return; lit = key; let n = 0, m = 0;
    const on = new Set(s.nets);
    for (const i of s.nets) { const x = i % N, y = (i / N) | 0, [cx, cz] = centre(x, y), h = Math.max(0, height(cx, cz)) + 1.4; o.position.set(cx, h, cz); o.scale.set(1, 1, 1); o.updateMatrix(); sheet.setMatrixAt(n++, o.matrix);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!inside(x + dx, y + dy) || !on.has(idx(x + dx, y + dy))) { o.position.set(cx + (dx * CELL) / 2, h, cz + (dy * CELL) / 2); o.scale.set(dx ? 0.45 : CELL, 0.45, dx ? CELL : 0.45); o.updateMatrix(); border.setMatrixAt(m++, o.matrix); } }
    sheet.count = n; border.count = m; sheet.instanceMatrix.needsUpdate = border.instanceMatrix.needsUpdate = true;
    pins.forEach((p, k) => { const i = s.nets[((k + 0.5) / 3 * s.nets.length) | 0]; p.visible = i !== undefined; if (p.visible) { const [cx, cz] = centre(i % N, (i / N) | 0); p.position.set(cx, 15, cz); } });
  }

  const wildTick = plantWilds({ THREE, scene, HALF, height, riverW, roadZ: centre(0, ROAD)[1], water: wild, make: MAKE });

  let ready = false, quality = 0;
  function sync(model) { if (model) { s = model; herd.splice(0).forEach((a) => scene.remove(a.g)); blocks.forEach((b) => scene.remove(b.g)); blocks.clear(); smoke.length = 0; s.cells.forEach((c, i) => (shown[i] = c.age)); ready = false; }
    paint(); vegetate(); construct(); wildlife(); drawCorridor(); const q = s.water / 100; quality = q; water.c.value.set(0x7a5a34).lerp(C(0x1f9fd8), clamp((q - 0.25) / 0.6, 0, 1)); ready = true; }

  function tick(dt, t) {
    water.t.value = t; wildTick(t);
    let grew = false; s.cells.forEach((c, i) => { const want = c.age; if (Math.abs(shown[i] - want) > 0.05) { if (want < shown[i]) shown[i] = want; else shown[i] = Math.min(want, shown[i] + dt * 2.2); grew = true; } });
    if (grew && (tick.at || 0) < t) { vegetate(); tick.at = t + 0.4; }
    blocks.forEach((b) => { if (b.rise) { b.g.scale.y = Math.min(1, b.g.scale.y + dt * 1.6); if (b.g.scale.y >= 1) b.rise = false; } });
    spin.forEach((h) => (h.rotation.z += dt * 7)); vanes.rotation.z += dt * 0.5; fallsU.t.value = t; spray.forEach((p) => { const u = (t * 0.3 + p.o) % 1; p.m.position.set(p.x + Math.sin(t + p.o * 9) * u, -0.5 + u * 6, p.z + u * 2); p.m.scale.setScalar(2 + u * 6); p.m.material.opacity = 0.6 * Math.sin(u * Math.PI); }); foams.forEach((f, k) => f.scale.setScalar(1 + Math.sin(t * 3 + k) * 0.09));
    puffs.forEach((p, k) => { const src = smoke[k % Math.max(1, smoke.length)]; p.m.visible = !!src; if (!src) return; p.t = (p.t + dt * 0.3) % 1; p.m.position.set(src.g.position.x + src.x + Math.sin(t + k) * 0.4 + p.t * 2.4, src.g.position.y + src.y + p.t * 5, src.g.position.z + src.z); p.m.scale.setScalar(0.25 + p.t * 0.9); });
    fish.forEach((f, k) => { f.visible = k < Math.round((quality - 0.45) * 30); const z = ((f.userData.z + t * (3 + f.userData.k * 3) + HALF) % (HALF * 2)) - HALF, jump = Math.max(0, Math.sin(t * 0.7 + k * 1.9) - 0.9) * 22; f.position.set(riverW(z) + Math.sin(t + k) * 2.4, -1.25 + jump, z); f.rotation.x = jump > 0 ? -Math.cos(t * 0.7 + k * 1.9) : 0; });
    herd.forEach((a, k) => { const water_ = a.kind === "otter", r = a.kind === "rabbit" ? 3 : 4.5, sp = a.kind === "rabbit" ? 0.9 : 0.35, u = t * sp + a.ph;
      if (a.kind === "wood") { a.g.position.set(a.hx + Math.cos(u * 1.6) * 6, height(a.hx, a.hz) + 7 + Math.sin(u * 3) * 1.2, a.hz + Math.sin(u * 1.6) * 6); a.g.rotation.y = -u * 1.6; a.g.userData.wings.forEach((w, j) => (w.rotation.z = Math.sin(t * 13 + k) * (j ? -0.8 : 0.8))); return; }
      const x = water_ ? riverW(a.hz + Math.sin(u) * 9) + Math.sin(u * 2.3) * 4.6 : a.hx + Math.cos(u) * r, z = water_ ? a.hz + Math.sin(u) * 9 : a.hz + Math.sin(u * 0.8) * r, dx = x - a.g.position.x, dz = z - a.g.position.z;
      a.g.position.set(x, water_ ? Math.max(-1.5, height(x, z)) : height(x, z) + (a.kind === "rabbit" ? Math.abs(Math.sin(t * 6 + k)) * 0.5 : 0), z); if (dx * dx + dz * dz > 1e-5) a.g.rotation.y = Math.atan2(dx, dz); a.g.userData.legs.forEach((l, j) => (l.rotation.x = Math.sin(t * 6 * sp + j * 1.7) * 0.5)); });
    const walk = (o, sp, road) => { o.t = (o.t + dt * sp) % 2; const u = o.t < 1 ? o.t : 2 - o.t, x = lerp(o.a[0], o.b[0], u) + (road ? 3 : 4), z = lerp(o.a[1], o.b[1], u) + 4, px = o.g.position.x, pz = o.g.position.z; o.g.position.set(x, Math.max(0, height(x, z)), z); o.g.rotation.y = Math.atan2(x - px, z - pz); };
    folk.forEach((f, k) => { walk(f, 0.06 * f.sp); (f.g.userData.legs || []).forEach((l, j) => (l.rotation.x = Math.sin(t * 8 + j * Math.PI + k) * 0.6)); });
    carts.forEach((c) => walk(c, 0.07, true));
    const nb = Math.round(clamp((s.stats.eco - 40) / 4, 0, 14)); flock.forEach((b, k) => { b.visible = k < nb; const u = t * 0.16 + (k % 7) * 0.09 + (k > 6 ? 3 : 0); b.position.set(Math.cos(u) * 90, 30 + (k % 3) * 1.6 + (k > 6 ? 12 : 0), Math.sin(u) * 70 - (k > 6 ? 45 : 0)); b.rotation.y = -u; b.userData.w.forEach((w, j) => (w.rotation.z = Math.sin(t * 7 + k) * (j ? -0.6 : 0.6))); });
    for (let k = bits.length - 1; k >= 0; k--) { const b = bits[k]; b.life -= dt; b.vy -= dt * 16; b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; b.m.position.z += b.vz * dt; b.m.rotation.x += dt * 9; b.m.rotation.y += dt * 7; if (b.life <= 0) { scene.remove(b.m); bits.splice(k, 1); } }
    for (let k = falling.length - 1; k >= 0; k--) { const f = falling[k]; f.t += dt; f.g.rotation.z = Math.min(Math.PI / 2, f.t * f.t * 1.6); if (f.t > 1.8) { scene.remove(f.g); falling.splice(k, 1); } }
    arrow.position.y = 12 + Math.sin(t * 4) * 1.2; arrow.rotation.y = t * 2;
  }

  /* little pictures of each building for the build bar, rendered once from the same models */
  function thumbs(kinds) {
    const out = {}; let r; try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch { return out; }
    r.setSize(128, 100, false); const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1.28, 0.1, 200), sun = new THREE.DirectionalLight(0xfff0d0, 1.1); sun.position.set(8, 14, 10); sc.add(sun, new THREE.HemisphereLight(0xffffff, 0x506040, 0.85));
    const keep = [spin.length, smoke.length];
    for (const k of kinds) { const g = new THREE.Group(); sc.add(g); BUILD[k](g, 0, { mode: "careful" }); const box = new THREE.Box3().setFromObject(g), c = box.getCenter(new THREE.Vector3()), d = box.getSize(new THREE.Vector3()).length() * 1.35; cam.position.set(c.x + d * 0.55, c.y + d * 0.5, c.z + d * 0.7); cam.lookAt(c); r.render(sc, cam); out[k] = r.domElement.toDataURL(); sc.remove(g); }
    spin.length = keep[0]; smoke.length = keep[1]; r.dispose(); r.forceContextLoss(); return out;
  }

  return { sync, tick, height, riverW, corridor, thumbs, rider, legs, tail, cape, marker, beacon, hawk, wings, burst, fell,
    blocked(x, z) { const [cx, cy] = cellAt(x, z); if (!inside(cx, cy)) return null; const c = s.cells[idx(cx, cy)]; if (c.b && c.b !== "bridge") { const [bx, bz] = centre(cx, cy); if (Math.hypot(x - bx, z - bz) < 3.6) return [bx, bz, 3.6]; } return trunks[idx(cx, cy)].find(([px, pz, r]) => Math.hypot(x - px, z - pz) < r + 0.8) || null; } };
}
