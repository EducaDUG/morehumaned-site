/* The living island: beaches, fields, forests, roads, houses, sensor stations, boats and a far volcano on a rippling sea.
   The middle stays flat so the distance rings the player reads are never hidden. */
import { grain, water, shade } from "../../engine/pl-detail.js?v=1";

import { bake } from "../../engine/pl-bake.js?v=1";

const hash = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); };

export function island(THREE, parent, { ix, rx, rz, towns, sensors, crack, seed = 2 }) {
  const mats = new Map(), col = (c) => new THREE.Color(c).convertSRGBToLinear();
  const M = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ roughness: 0.85, flatShading: true, ...o, color: col(c) })); return mats.get(k); };
  const root = new THREE.Group(); parent.add(root);
  const put = (geo, m, x, y, z, p = root) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), cone = (a, h, n = 8) => new THREE.ConeGeometry(a, h, n), ball = (r) => new THREE.IcosahedronGeometry(r, 1);

  /* ---------- the land ---------- */
  const coast = (a) => 1.03 + 0.035 * (1 + Math.sin(a * 5 + seed)) + 0.022 * (1 + Math.sin(a * 11 + seed * 3));
  const NR = 34, NA = 120, pos = [], colr = [], idx = [], uv = [];
  const grass = col(0x58a640), meadow = col(0x8cc24c), field = col(0xd8c45a), soil = col(0xb99a5a), sand = col(0xf0dca0), wet = col(0xc4a870), tmp = new THREE.Color();
  for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) {
    const f = (i / NR) * 1.2, a = (j / NA) * 6.2832, c = coast(a), x = ix + Math.cos(a) * rx * f * c, z = Math.sin(a) * rz * f * c;
    const y = f < 0.9 ? 0.2 : f < 1 ? 0.2 - (f - 0.9) * 2.6 : -0.06 - (f - 1) * 3;
    pos.push(x, y, z); uv.push(x / 7, z / 7);
    const patch = Math.sin(x / 2.6 + Math.sin(z / 3.1) * 1.6) * Math.sin(z / 2.2 + 1);
    tmp.copy(grass).lerp(meadow, Math.max(0, patch));
    const cell = hash(Math.floor(x / 3), Math.floor(z / 2.4)); if (cell > 0.8 && f < 0.8) tmp.copy(cell > 0.9 ? field : soil).lerp(grass, (Math.floor(x * 2.4) & 1) * 0.35);
    if (f > 0.915) tmp.copy(sand); if (f > 1.03) tmp.copy(wet);
    colr.push(tmp.r, tmp.g, tmp.b);
    if (i && j) { const k = i * (NA + 1) + j, p = k - NA - 1; idx.push(p - 1, p, k - 1, p, k, k - 1); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(colr, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const land = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, map: grain(THREE, "ground"), roughness: 0.95, side: THREE.DoubleSide })); land.receiveShadow = true; root.add(land);
  /* surf line */
  const surf = []; { const p = [], n = 160, ix2 = []; for (let j = 0; j <= n; j++) { const a = (j / n) * 6.2832, c = coast(a); for (const f of [1.045, 1.085]) p.push(ix + Math.cos(a) * rx * f * c, -0.17, Math.sin(a) * rz * f * c); if (j) { const k = j * 2; ix2.push(k - 2, k - 1, k, k - 1, k + 1, k); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false })); root.add(m); surf.push(m); }
  const sea = water(THREE, { y: -0.22, deep: 0x0a4a7a, light: 0x2aa8c8, fogColor: 0xd4eefd }); sea.mesh.userData.keep = true; root.add(sea.mesh);

  /* ---------- clear ground ---------- */
  const dir = [Math.cos(crack.a), -Math.sin(crack.a)];
  const free = (x, z) => towns.every(([a, b]) => Math.hypot(a - x, b - z) > 2.4) && sensors.every(([a, b]) => Math.hypot(a - x, b - z) > 1.3) && Math.abs((x - crack.x) * dir[1] - z * dir[0]) > 0.8;
  const inside = (x, z, f) => ((x - ix) / rx) ** 2 + (z / rz) ** 2 < f * f;
  /* roads between the towns */
  for (let i = 1; i < towns.length; i++) { const [ax, az] = towns[i - 1], [bx, bz] = towns[i], len = Math.hypot(bx - ax, bz - az), r = put(box(len, 0.02, 0.42), M(0x8a8278), (ax + bx) / 2, 0.215, (az + bz) / 2); r.rotation.y = -Math.atan2(bz - az, bx - ax); r.receiveShadow = true; }
  /* the fault: a jagged dark scar with a warm glow inside */
  for (let i = -12; i < 12; i++) { const off = (k) => (hash(k, seed) - 0.5) * 0.5, a = i, b = i + 1, ax = crack.x + dir[0] * a - dir[1] * off(a), az = dir[1] * a + dir[0] * off(a), bx = crack.x + dir[0] * b - dir[1] * off(b), bz = dir[1] * b + dir[0] * off(b), len = Math.hypot(bx - ax, bz - az);
    if (!inside((ax + bx) / 2, (az + bz) / 2, 0.93)) continue;
    for (const [w, h, m] of [[0.3, 0.02, M(0x3a1c0c)], [0.08, 0.03, M(0xff6a20, { emissive: 0x802000, emissiveIntensity: 0.9 })]]) { const sg = put(box(len + 0.08, h, w), m, (ax + bx) / 2, 0.22, (az + bz) / 2); sg.rotation.y = -Math.atan2(bz - az, bx - ax); } }

  /* ---------- forests, rocks, flowers ---------- */
  const inst = (g, c, n) => { const m = new THREE.InstancedMesh(g, M(c), n); m.count = 0; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; root.add(m); return m; };
  const trunk = inst(cyl(0.05, 0.07, 0.3, 5), 0x6b4a2c, 700), pine = inst(cone(0.3, 0.85, 7), 0x1f6a46, 400), oak = inst(ball(0.34), 0x2f8a36, 300), lime = inst(ball(0.3), 0x6ab23c, 300), rocks = inst(new THREE.DodecahedronGeometry(0.2, 0), 0x9b9d94, 90), bloom = inst(ball(0.06), 0xffe066, 260), pink = inst(ball(0.06), 0xff8ab8, 200);
  const d = new THREE.Object3D(), add = (m, x, y, z, k) => { if (m.count >= m.instanceMatrix.count) return; d.position.set(x, y, z); d.scale.setScalar(k); d.rotation.set(0, x * 7 + z, 0); d.updateMatrix(); m.setMatrixAt(m.count++, d.matrix); };
  for (let gx = -rx; gx < rx; gx += 0.72) for (let gz = -rz; gz < rz; gz += 0.72) {
    const x = ix + gx + (hash(gx, gz) - 0.5) * 0.6, z = gz + (hash(gz, gx) - 0.5) * 0.6; if (!inside(x, z, 0.88) || !free(x, z)) continue;
    const wood = Math.sin(x / 2.3 + Math.sin(z / 2.9) * 2 + seed) * Math.sin(z / 2 + x / 6), k = 0.7 + hash(x, z) * 0.55, h = hash(z * 3, x);
    if (wood > 0.34) { add(trunk, x, 0.34, z, k); if (Math.sin(x / 5) + Math.cos(z / 4) > 0.2) add(pine, x, 0.2 + 0.62 * k, z, k); else add(h > 0.5 ? oak : lime, x, 0.2 + 0.5 * k, z, k); }
    else if (h > 0.95) add(rocks, x, 0.24, z, k);
    else if (wood < -0.45 && h > 0.45) add(h > 0.72 ? bloom : pink, x, 0.25, z, k);
  }
  /* palms on the beach */
  for (let k = 0; k < 22; k++) { const a = (k / 22) * 6.2832 + 0.2, f = 0.95 * coast(a), g = new THREE.Group(); g.position.set(ix + Math.cos(a) * rx * f, 0.02, Math.sin(a) * rz * f); g.scale.setScalar(0.5 + hash(k, 3) * 0.25); g.rotation.y = k * 2; root.add(g);
    let px = 0; for (let j = 0; j < 4; j++) { px += j * 0.05; put(cyl(0.09 - j * 0.01, 0.12 - j * 0.01, 0.62, 7), M(j % 2 ? 0x8a6238 : 0x9a7244), px, 0.3 + j * 0.56, 0, g).rotation.z = -j * 0.08; }
    for (let j = 0; j < 7; j++) { const arm = new THREE.Group(); arm.position.set(px, 2.3, 0); arm.rotation.y = (j / 7) * 6.2832; g.add(arm); const leaf = put(cone(0.24, 1.3, 4), M(j % 2 ? 0x2f9a4a : 0x46b45a), 0.6, 0, 0, arm); leaf.rotation.z = -1.8; leaf.scale.z = 0.25; }
    for (let j = 0; j < 3; j++) put(ball(0.11), M(0x7a4a20), px + Math.cos(j * 2) * 0.12, 2.18, Math.sin(j * 2) * 0.12, g); shade(g); }

  /* ---------- boats, a far volcano and gulls ---------- */
  const boats = [...Array(5)].map((_, i) => { const g = new THREE.Group(); root.add(g); put(box(1.3, 0.3, 0.55), M([0xd8483a, 0x2a7ab8, 0xf2b22a][i % 3]), 0, 0.1, 0, g); put(cone(0.29, 0.5, 4), M([0xd8483a, 0x2a7ab8, 0xf2b22a][i % 3]), 0.88, 0.1, 0, g).rotation.z = -Math.PI / 2; put(cyl(0.03, 0.03, 1.3, 5), M(0x6a4a30), 0, 0.85, 0, g); const sail = put(cone(0.55, 1.1, 3), M(0xfff8ea), 0.18, 0.95, 0, g); sail.scale.z = 0.1; put(box(2, 0.02, 0.5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false }), -1.5, -0.02, 0, g); return { g, i }; });
  const isle = (x, z, r, h, c) => { put(cyl(r * 1.25, r * 1.4, 0.7, 20), M(0xf0dca0), x, -0.15, z); put(cone(r, h, 11), M(c), x, h / 2, z); for (let i = 0; i < 40; i++) { const a = i * 2.4, q = r * (0.75 + hash(i, r) * 0.4); put(cone(0.6, 1.7, 6), M(i % 2 ? 0x1f6a46 : 0x3f8a3a), x + Math.cos(a) * q, 0.9 + (r - q) * h / r, z + Math.sin(a) * q); } };
  isle(-30, -36, 9, 14, 0x6a5a62); put(cyl(1.3, 2.2, 1, 11), M(0xff7a20, { emissive: 0xc03000, emissiveIntensity: 0.9 }), -30, 13.6, -36);
  isle(32, -30, 6, 6, 0x5a8a52); isle(40, 18, 4.5, 4, 0x6f9a50); isle(-38, 14, 5, 5, 0x5a8a52); isle(4, -52, 8, 9, 0x5c6f7d);
  const smoke = [...Array(14)].map((_, i) => ({ o: put(ball(1), new THREE.MeshStandardMaterial({ color: col(0xbab4c0), transparent: true, opacity: 0.6, roughness: 1, flatShading: true, depthWrite: false }), -30, 14, -36), p: i / 14 }));
  const gulls = [...Array(8)].map((_, i) => { const g = new THREE.Group(); root.add(g); const w = [-1, 1].map((q) => put(box(0.55, 0.04, 0.18), M(0xfdfdf8), q * 0.28, 0, 0, g)); put(ball(0.1), M(0xfdfdf8), 0, 0, 0, g); return { g, w, i }; });
  const lamps = [];
  bake(THREE, root);   // hundreds of still shapes become a few draws, so phones stay smooth

  return {
    home(soil, j) {
      const sed = soil === "sed", h = 0.5 + ((j * 7) % 5) * 0.13, g = new THREE.Group(); g.position.set(((j % 3) - 1) * 0.8, 0.08, (Math.floor(j / 3) - 0.5) * 0.85);
      put(box(0.62, h, 0.62), M(sed ? [0xf6dcae, 0xf0c890, 0xfce8c4][j % 3] : [0xf2f4f8, 0xd6e4f2, 0xe8e4f0][j % 3]), 0, h / 2, 0, g);
      const roof = put(cone(0.54, 0.38, 4), M(sed ? [0xc8502e, 0xb4432a][j % 2] : [0x39689a, 0x2f7a6a][j % 2]), 0, h + 0.19, 0, g); roof.rotation.y = Math.PI / 4;
      put(box(0.1, 0.26, 0.1), M(0x8a5a48), 0.16, h + 0.24, -0.12, g);
      for (const wx of [-0.16, 0.16]) put(box(0.13, 0.14, 0.03), M(0xffe59a, { emissive: 0xc08020, emissiveIntensity: 0.6 }), wx, h - 0.2, 0.32, g);
      put(box(0.14, 0.24, 0.03), M(0x6a4428), 0, 0.12, 0.32, g);
      bake(THREE, g); return g;
    },
    square(soil) {
      const g = new THREE.Group(); put(cyl(1.55, 1.62, 0.1, 28), M(soil === "sed" ? 0xd8b868 : 0x9a98a0), 0, 0.03, 0, g); put(new THREE.TorusGeometry(1.55, 0.05, 6, 32), M(0xf2ecd8), 0, 0.09, 0, g).rotation.x = Math.PI / 2;
      for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.8, x = Math.cos(a) * 1.28, z = Math.sin(a) * 1.28; put(cyl(0.04, 0.05, 0.22, 5), M(0x6b4a2c), x, 0.18, z, g); put(ball(0.19), M(k % 2 ? 0x2f8a36 : 0x6ab23c), x, 0.42, z, g); }
      bake(THREE, g); return g;
    },
    seawall() { const g = new THREE.Group(); for (let i = -3; i <= 3; i++) { put(box(0.34, 0.7 + (i & 1) * 0.14, 0.42), M(i & 1 ? 0xc4c8d0 : 0xaab0bc), 0, 0.35, i * 0.43, g); put(new THREE.DodecahedronGeometry(0.2, 0), M(0x7a808c), 0.34, 0.08, i * 0.43 + 0.1, g); } bake(THREE, g); return g; },
    station() {
      const g = new THREE.Group(); put(cyl(0.6, 0.7, 0.18, 14), M(0xd8d4cc), 0, 0.09, 0, g); put(box(0.5, 0.36, 0.42), M(0xf2f6fa), 0.12, 0.34, 0.05, g); put(box(0.54, 0.08, 0.46), M(0x1a8ab8), 0.12, 0.55, 0.05, g);
      put(cyl(0.03, 0.05, 1.5, 6), M(0x8a949e), -0.25, 0.9, 0, g); const dish = put(new THREE.SphereGeometry(0.3, 16, 8, 0, 6.3, 0, 1.1), M(0xf2f6fa, { side: THREE.DoubleSide }), -0.25, 1.35, 0.1, g); dish.rotation.x = -2.2;
      const lamp = put(ball(0.13), new THREE.MeshStandardMaterial({ color: 0x40e0ff, emissive: 0x10a8d8, emissiveIntensity: 1 }), -0.25, 1.75, 0, g); lamps.push(lamp);
      put(new THREE.TorusGeometry(0.75, 0.04, 6, 28), M(0x40d8ff, { emissive: 0x108aa8, emissiveIntensity: 0.8 }), 0, 0.06, 0, g).rotation.x = Math.PI / 2;
      bake(THREE, g); return g;
    },
    tick(t) {
      sea.tick(t); surf.forEach((m) => (m.material.opacity = 0.45 + Math.sin(t * 1.3) * 0.18));
      for (const b of boats) { const a = t * 0.035 * (b.i % 2 ? 1 : -1) + b.i * 1.26, x = ix + Math.cos(a) * (rx + 4 + (b.i % 3) * 1.6), z = Math.sin(a) * (rz + 4 + (b.i % 3) * 1.6); b.g.position.set(x, -0.16 + Math.sin(t * 1.8 + b.i) * 0.04, z); b.g.rotation.y = -a + (b.i % 2 ? -Math.PI / 2 : Math.PI / 2); b.g.rotation.x = Math.sin(t * 1.4 + b.i) * 0.05; }
      for (const q of smoke) { const u = (t * 0.07 + q.p) % 1; q.o.position.set(-30 + u * 8 + Math.sin(u * 9) * 0.6, 14 + u * 13, -36); q.o.scale.setScalar(0.6 + u * 2.8); q.o.material.opacity = 0.65 * (1 - u); }
      for (const b of gulls) { const u = t * 0.2 + b.i * 0.8; b.g.position.set(ix + Math.cos(u) * (rx * 0.6 + b.i), 5 + (b.i % 4) * 0.8, Math.sin(u) * (rz * 0.7) - 3); b.g.rotation.y = -u; b.w.forEach((w, j) => (w.rotation.z = Math.sin(t * 6 + b.i) * (j ? -0.55 : 0.55))); }
      lamps.forEach((l, i) => (l.material.emissiveIntensity = 0.8 + Math.sin(t * 2.2 + i) * 0.35));
    }
  };
}
