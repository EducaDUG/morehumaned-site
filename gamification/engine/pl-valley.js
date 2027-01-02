/* Living countryside in the Nature Positive style, for games that play on a flat patch of land:
   hills, forests, flower meadows, a river, snow peaks, farmhouses, deer and birds all round the patch, plus detailed
   houses and power stations to stand on it. Engineering only: each game keeps its own rules and layout.
   valley(THREE, scene, { w, d, cz, s }) -> { tick(t), house(x, z, opts), station(kind, x, z), finish() }
     w, d   half size of the flat patch, cz its middle      s   size of trees and scenery
     lin    true when the renderer outputs sRGB (colours are converted so they do not wash out)                  */
const hash = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function valley(THREE, scene, { w = 14, d = 13, cz = 0, s = 1, lin = false, ground = 0x6fae45, town = true, tone = 1 } = {}) {
  const mats = new Map();
  const col = (c) => (lin ? new THREE.Color(c).convertSRGBToLinear() : new THREE.Color(c)).multiplyScalar(tone);   // tone < 1 for brightly lit games
  const M = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true, ...o, color: col(c) })); return mats.get(k); };
  const G = { box: new THREE.BoxGeometry(1, 1, 1), ball: new THREE.IcosahedronGeometry(1, 0), cyl: new THREE.CylinderGeometry(1, 1, 1, 10), cone: new THREE.ConeGeometry(1, 1, 7), roof: new THREE.CylinderGeometry(0.62, 0.62, 1, 3), rock: new THREE.DodecahedronGeometry(1, 0) };
  const root = new THREE.Group(); scene.add(root);
  const part = (g, c, sx, sy, sz, x, y, z, p = root, o) => { const m = new THREE.Mesh(G[g], M(c, o)); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const group = (x = 0, y = 0, z = 0, p = root) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };

  /* ---------- the land: flat where the game is played, rolling hills beyond ---------- */
  const riverZ = (x) => cz - d - 6 * s + Math.sin(x / (9 * s)) * 2.4 * s;
  const out = (x, z) => Math.max(0, Math.abs(x) - w, Math.abs(z - cz) - d);
  const height = (x, z) => {
    const e = Math.min(out(x, z), 70 * s); if (!e) return 0;
    const near = clamp(Math.abs(z - riverZ(x)) / (7 * s), 0, 1);
    /* hills stay low in front so they never hide the patch from the camera */
    const front = z > cz + d ? 0.3 : 1;
    const h = (e * 0.16 + Math.sin(x / (7 * s)) * Math.sin(z / (8 * s)) * e * 0.14) * front * near;
    return Math.max(0, h) - (1 - near) * 0.9 * s * clamp(e / (2 * s), 0, 1);
  };
  const size = (Math.max(w, d) + 80 * s) * 2, seg = 150;
  const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, colours = new Float32Array(pos.count * 3), c0 = col(ground), meadow = col(0x8fbf4a), wood = col(0x3f7a34), sand = col(0xd8c48c), tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i) + cz; pos.setZ(i, z); pos.setY(i, height(x, z) - 0.06);
    const patch = Math.sin(x / (6 * s) + Math.sin(z / (9 * s)) * 2) * Math.sin(z / (5.5 * s) + 1);
    tmp.copy(c0).lerp(patch > 0 ? wood : meadow, Math.min(1, Math.abs(patch)) * (out(x, z) ? 0.75 : 0.3));
    if (out(x, z) && Math.abs(z - riverZ(x)) < 3.4 * s) tmp.copy(sand);
    const n = 0.92 + hash(x, z) * 0.16; colours.set([tmp.r * n, tmp.g * n, tmp.b * n], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colours, 3)); geo.computeVertexNormals();
  const land = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.98, flatShading: true })); land.receiveShadow = true; root.add(land);
  /* the river */
  {
    const p = [], ix = [], n = 120;
    for (let i = 0; i <= n; i++) { const x = -size / 2 + (size * i) / n, z = riverZ(x); p.push(x, -0.3 * s, z - 2.4 * s, x, -0.3 * s, z + 2.4 * s); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
    root.add(new THREE.Mesh(g, M(0x2f9fd6, { roughness: 0.2, metalness: 0.25, side: THREE.DoubleSide, flatShading: false })));
  }

  /* ---------- forests, bushes, rocks and flowers ---------- */
  const inst = (g, c, max) => { const m = new THREE.InstancedMesh(g, M(c), max); m.count = 0; m.frustumCulled = false; root.add(m); return m; };
  const V = { trunk: inst(G.cyl, 0x6b4a2c, 1500), oak: inst(G.ball, 0x2f7d32, 600), lime: inst(G.ball, 0x5da23a, 600), gold: inst(G.ball, 0x93b83e, 350), pine: inst(G.cone, 0x1f5a42, 900), bush: inst(G.ball, 0x357a3b, 500),
    rock: inst(G.rock, 0x9b9d94, 160), white: inst(G.ball, 0xffffff, 300), yellow: inst(G.ball, 0xffd23f, 300), pink: inst(G.ball, 0xff7fb0, 300) };
  const o = new THREE.Object3D();
  const add = (m, x, y, z, sx, sy, sz, ry = 0) => { if (m.count >= m.instanceMatrix.count) return; o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(0, ry, 0); o.updateMatrix(); m.setMatrixAt(m.count++, o.matrix); };
  const R = Math.max(w, d) + 62 * s;
  for (let gx = -R; gx < R; gx += 3.1 * s) for (let gz = cz - R; gz < cz + R; gz += 3.1 * s) {
    const x = gx + (hash(gx, gz) - 0.5) * 2.6 * s, z = gz + (hash(gz, gx) - 0.5) * 2.6 * s, e = out(x, z);
    if (e < 1.6 * s || Math.abs(z - riverZ(x)) < 3.6 * s) continue;
    const patch = Math.sin(x / (6 * s) + Math.sin(z / (9 * s)) * 2) * Math.sin(z / (5.5 * s) + 1), k = hash(x, z), h = height(x, z), sz = s * (0.55 + hash(x * 2, z) * 0.55);
    if (z > cz + d && e < 9 * s && k > 0.35) continue;                       // keep the view in open
    if (patch > 0.05 && k < 0.75) {
      if (Math.sin(x / (15 * s)) + Math.cos(z / (12 * s)) > 0.3) { add(V.trunk, x, h + 0.35 * sz, z, 0.16 * sz, 0.8 * sz, 0.16 * sz); add(V.pine, x, h + 1.8 * sz, z, 0.85 * sz, 3 * sz, 0.85 * sz); }
      else { add(V.trunk, x, h + 0.6 * sz, z, 0.18 * sz, 1.3 * sz, 0.18 * sz); add([V.oak, V.lime, V.gold][(hash(z, x * 3) * 3) | 0], x, h + 1.8 * sz, z, 1.25 * sz, 1.1 * sz, 1.25 * sz, k * 6); }
    } else if (k < 0.2) add(V.bush, x, h + 0.2 * s, z, 0.5 * sz, 0.4 * sz, 0.5 * sz, k * 9);
    else if (k > 0.97) add(V.rock, x, h + 0.3 * sz, z, sz, 0.7 * sz, 0.8 * sz, k * 9);
    else if (patch < -0.2 && e < 30 * s) { const f = [V.white, V.yellow, V.pink][Math.abs(Math.floor(x / (11 * s)) + Math.floor(z / (11 * s))) % 3]; for (let j = 0; j < 3; j++) add(f, x + Math.cos(j * 2.1) * s, height(x + Math.cos(j * 2.1) * s, z + Math.sin(j * 2.1) * s) + 0.14 * s, z + Math.sin(j * 2.1) * s, 0.14 * s, 0.14 * s, 0.14 * s); }
  }

  /* ---------- snow peaks with firs on their feet ---------- */
  const firs = inst(G.cone, 0x23533a, 900), D = Math.max(w, d) + 72 * s;
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * 6.2832, dist = D + (k % 3) * 8 * s, h = (15 + ((k * 37) % 17)) * s, r = (14 + (k % 5) * 2.4) * s, x = Math.cos(a) * dist, z = cz + Math.sin(a) * dist;
    if (Math.sin(a) > 0.55) continue;                                          // none behind the camera
    part("cone", [0x4f7a5a, 0x5c6f7d, 0x3f7048][k % 3], r, h, r, x, h / 2 - s, z);
    if (h > 21 * s) part("cone", 0xf4f8fb, r * 0.3, h * 0.29, r * 0.3, x, h - h * 0.14 - s, z);
    for (let j = 0; j < 46; j++) { const f = 0.04 + (((j * 29 + k * 7) % 46) / 46) * 0.4, wa = a + Math.PI + ((((j * 17) % 46) / 46) - 0.5) * 2.8, sz = (0.7 + (j % 4) * 0.2) * s;
      add(firs, x + Math.cos(wa) * r * (1 - f), f * h - s + sz, z + Math.sin(wa) * r * (1 - f), sz, sz * 3, sz); }
  }

  /* ---------- houses ---------- */
  const house = (x, z, { wall = 0xf0e2c4, roof = 0xb5482e, size: k = 1, ry = 0, floors = 1, parent = root, y } = {}) => {
    const g = group(x, y ?? height(x, z), z, parent); g.rotation.y = ry; g.scale.setScalar(k);
    const ht = 0.9 * floors;
    part("box", wall, 1.5, ht, 1.1, 0, ht / 2, 0, g);
    part("roof", roof, 1.02, 1.72, 0.66, 0, ht + 0.3, 0, g).rotation.z = Math.PI / 2;
    for (const bx of [-0.74, -0.25, 0.25, 0.74]) part("box", 0x6a4428, 0.06, ht, 0.04, bx, ht / 2, 0.56, g);
    part("box", 0x6a4428, 1.54, 0.07, 0.05, 0, ht, 0.56, g);
    const glass = [];
    for (let f = 0; f < floors; f++) for (const bx of [-0.5, 0.5]) glass.push(part("box", 0xffe7a0, 0.26, 0.3, 0.05, bx, 0.52 + f * 0.9, 0.57, g, { emissive: 0xffb640, emissiveIntensity: 0.25 }));
    part("box", 0x7a4a28, 0.28, 0.55, 0.05, 0, 0.27, 0.57, g);
    part("box", 0x9a6a55, 0.18, 0.55, 0.18, 0.45, ht + 0.65, -0.15, g);
    return { g, glass };
  };
  if (town) [[-w - 4 * s, cz - d * 0.2], [-w - 7 * s, cz + d * 0.35], [w + 4 * s, cz - d * 0.35], [w + 6.5 * s, cz + d * 0.2], [-w * 0.6, cz - d - 12 * s], [w * 0.55, cz - d - 13 * s]]
    .forEach(([x, z], i) => house(x, z, { size: 1.25 * s, ry: (i % 2 ? -1 : 1) * 0.35, roof: [0xb5482e, 0x39587a, 0x8a5a2a][i % 3], floors: 1 + (i % 2) }));

  /* ---------- power stations, about 2 to 4 units tall ---------- */
  const spin = [], puffs = [];
  const smoke = (g, x, y, z, c, n = 6) => { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(G.ball, new THREE.MeshBasicMaterial({ color: col(c), transparent: true, opacity: 0.6, depthWrite: false })); g.add(m); puffs.push({ m, x, y, z, o: i / n }); } };
  const station = (kind, x, z, parent = root) => {
    const g = group(x, 0, z, parent);
    part("cyl", 0xb9b3a4, 1.35, 0.08, 1.35, 0, 0.04, 0, g);
    if (kind === "coal" || kind === "gas") {
      const coal = kind === "coal";
      house(-0.25, 0.1, { wall: coal ? 0x8d6a5a : 0xc9d2da, roof: coal ? 0x3a3f47 : 0x5a7486, size: 0.95, parent: g, y: 0.08 });
      for (const cx of coal ? [0.55, 0.95] : [0.75]) { part("cyl", coal ? 0x7a4038 : 0xdfe5ea, 0.17, 2.2, 0.17, cx, 1.1, -0.25, g); for (const y of [1.6, 1.95]) part("cyl", coal ? 0xf0ece2 : 0xd9433a, 0.19, 0.14, 0.19, cx, y, -0.25, g); smoke(g, cx, 2.3, -0.25, coal ? 0x3b3b40 : 0xd8dde2); }
      if (coal) for (let i = 0; i < 4; i++) part("rock", 0x222428, 0.3, 0.22, 0.3, -0.8 + i * 0.22, 0.2, 0.9 - (i % 2) * 0.2, g);
      else { part("cyl", 0xf2b22a, 0.42, 0.7, 0.42, 0.75, 0.4, 0.65, g); part("ball", 0xf2b22a, 0.42, 0.25, 0.42, 0.75, 0.75, 0.65, g); }
    } else if (kind === "nuclear") {
      const t = new THREE.Mesh(new THREE.LatheGeometry([[0.95, 0], [0.72, 0.8], [0.58, 1.6], [0.62, 2.1], [0.72, 2.5]].map(([a, b]) => new THREE.Vector2(a, b)), 18), M(0xdcd8cc, { side: THREE.DoubleSide, flatShading: false })); t.position.set(-0.3, 0.08, 0); t.castShadow = true; g.add(t);
      part("cyl", 0xc9c5b8, 0.45, 0.9, 0.45, 0.85, 0.5, 0.4, g); part("ball", 0xc9c5b8, 0.45, 0.4, 0.45, 0.85, 0.95, 0.4, g); smoke(g, -0.3, 2.6, 0, 0xffffff, 7);
    } else if (kind === "solar") {
      for (const pz of [-0.55, 0.35]) { const p = group(0, 0.55, pz, g); p.rotation.x = -0.55; part("box", 0xdfe5ea, 1.9, 0.05, 0.72, 0, -0.04, 0, p); for (let i = 0; i < 4; i++) part("box", 0x1f3f9a, 0.43, 0.05, 0.64, -0.69 + i * 0.46, 0, 0, p, { metalness: 0.6, roughness: 0.2 }); for (const px of [-0.8, 0.8]) part("box", 0x7d8790, 0.07, 0.55, 0.07, px, 0.27, pz + 0.05, g); }
    } else if (kind === "wind") {
      part("cyl", 0xf2f5f8, 0.1, 3.4, 0.1, 0, 1.7, 0, g); part("cyl", 0xf2f5f8, 0.17, 0.9, 0.17, 0, 0.45, 0, g); part("box", 0xdfe5ec, 0.3, 0.28, 0.65, 0, 3.45, 0.08, g);
      const rot = group(0, 3.45, 0.45, g); part("ball", 0xd9433a, 0.15, 0.15, 0.2, 0, 0, 0, rot);
      for (let b = 0; b < 3; b++) { const h = group(0, 0, 0, rot); h.rotation.z = (b / 3) * 6.2832; part("box", 0xffffff, 0.2, 1.6, 0.04, 0.02, 0.85, 0, h); part("box", 0xd9433a, 0.17, 0.3, 0.05, 0.02, 1.55, 0, h); }
      spin.push(rot);
    } else {   // battery
      for (const px of [-0.5, 0.5]) { part("box", 0xeef2f4, 0.8, 0.9, 1.2, px, 0.53, 0, g); part("box", 0x2fbf6a, 0.82, 0.14, 1.22, px, 0.7, 0, g, { emissive: 0x118840, emissiveIntensity: 0.5 }); for (let i = 0; i < 4; i++) part("box", 0x8a959e, 0.05, 0.45, 0.02, px - 0.24 + i * 0.16, 0.36, 0.61, g); }
    }
    return g;
  };

  /* ---------- deer and birds ---------- */
  const herd = [];
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? 1 : -1, x = side * (w + (3 + hash(i, 4) * 9) * s), z = cz + (hash(i, 9) - 0.6) * d * 1.6, g = group(x, 0, z); g.scale.setScalar(0.5 * s);
    part("ball", 0xb57a48, 0.7, 0.65, 1.3, 0, 1.2, 0, g); part("ball", 0xb57a48, 0.45, 0.5, 0.5, 0, 1.9, 1.15, g); part("ball", 0xf4ead8, 0.2, 0.2, 0.28, 0, 1.75, 1.6, g);
    for (const lx of [-0.4, 0.4]) for (const lz of [-0.8, 0.8]) part("box", 0x8a5a34, 0.18, 0.9, 0.18, lx, 0.45, lz, g);
    for (const ax of [-0.25, 0.25]) part("box", 0xe8d9b8, 0.08, 0.6, 0.08, ax, 2.55, 1.1, g);
    herd.push({ g, x, z, ph: i * 1.7 });
  }
  const birds = Array.from({ length: 12 }, (_, i) => { const g = group(); const wings = [-1, 1].map((q) => { const p = group(0, 0, 0, g); part("box", 0xfdfdf8, 0.34 * s, 0.05, 0.22 * s, q * 0.17 * s, 0, 0, p); const tip = group(q * 0.34 * s, 0, 0, p); part("box", 0xfdfdf8, 0.34 * s, 0.04, 0.15 * s, q * 0.17 * s, 0, 0.02 * s, tip); p.userData.tip = tip; return p; }); part("ball", 0xfdfdf8, 0.14 * s, 0.12 * s, 0.3 * s, 0, 0, 0, g); return { g, wings, i }; });
  for (const m of Object.values(V)) m.instanceMatrix.needsUpdate = true; firs.instanceMatrix.needsUpdate = true;

  let last = 0;
  return {
    height, house, station,
    /* call before rebuilding the stations */
    clear() { spin.length = 0; puffs.length = 0; },
    tick(t) {
      const dt = clamp(t - last, 0, 0.05); last = t;
      spin.forEach((r) => (r.rotation.z += dt * 2.2));
      for (const p of puffs) { const u = (t * 0.28 + p.o) % 1; p.m.position.set(p.x + u * 1.3 + Math.sin(t + p.o * 9) * 0.1, p.y + u * 2.2, p.z); p.m.scale.setScalar(0.18 + u * 0.55); p.m.material.opacity = 0.65 * (1 - u); }
      for (const a of herd) { const u = t * 0.2 + a.ph, x = a.x + Math.cos(u) * 1.6 * s, z = a.z + Math.sin(u) * 1.6 * s; a.g.position.set(x, height(x, z), z); a.g.rotation.y = -u; }
      for (const b of birds) { const u = t * 0.14 + b.i * 0.13 + (b.i > 5 ? 2.6 : 0); b.g.position.set(Math.cos(u) * (w + 9 * s), (9 + (b.i % 4)) * s, cz - d - 4 * s + Math.sin(u) * 7 * s - (b.i > 5 ? 6 * s : 0)); b.g.rotation.y = -u; b.wings.forEach((q, j) => { const e = j ? 1 : -1; q.rotation.z = e * Math.sin(t * 7 + b.i) * 0.5; q.userData.tip.rotation.z = e * Math.sin(t * 7 + b.i - 1.1) * 0.65; }); }
    }
  };
}
