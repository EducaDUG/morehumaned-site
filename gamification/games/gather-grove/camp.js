/* The village edge and the wood floor: a log cabin with lit windows and smoke, a cooking fire, fences and stores, thick grass,
   birches and broad oaks behind the pines, soft light shafts and fireflies. Scenery only: patches, fruit and toadstools are untouched. */
import { grain, glow, shade } from "../../engine/pl-detail.js?v=1";
import { bake } from "../../engine/pl-bake.js?v=1";

export function camp(S3, world, patches) {
  const { THREE } = S3; let s = 41; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, ran = (a, b) => a + R() * (b - a);
  const mats = new Map(), M = (c, o = {}) => { const k = c + Object.keys(o).join(); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o })); return mats.get(k); };
  const put = (geo, m, x, y, z, p) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
  const cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), box = (a, b, c) => new THREE.BoxGeometry(a, b, c), ball = (r) => new THREE.SphereGeometry(r, 12, 9);
  const still = new THREE.Group(); world.add(still);
  const clear = (x, z) => Math.hypot(x, z) > 4 && patches.every((p) => Math.hypot(x - p.x, z - p.z) > 2.2);

  /* mottled meadow floor */
  const floor = put(new THREE.CircleGeometry(27, 64), M(0x74b456, { map: grain(THREE, "ground", { repeat: [14, 14] }), roughness: 1 }), 0, 0.006, 0, world); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;

  /* cabin: logs on the walls, shingled roof, chimney, windows */
  const bark = M(0x8a5a32), end = M(0xd8a868);
  for (let k = 0; k < 8; k++) { const y = 0.16 + k * 0.28; for (const [x, z, len, turn] of [[0, -0.02, 3.6, 0], [0, -2.98, 3.6, 0], [-1.72, -1.5, 3.2, 1], [1.72, -1.5, 3.2, 1]]) {
    if (!turn && z > -1 && k < 5) { for (const side of [-1, 1]) put(cyl(0.15, 0.15, 1.3), bark, side * 1.15, y, z, still).rotation.z = Math.PI / 2; continue; }
    const log = put(cyl(0.15, 0.15, len), bark, x, y, z, still); if (turn) log.rotation.x = Math.PI / 2; else log.rotation.z = Math.PI / 2;
    for (const q of [-1, 1]) put(cyl(0.155, 0.155, 0.04), end, x + (turn ? 0 : (q * len) / 2), y, z + (turn ? (q * len) / 2 : 0), still).rotation[turn ? "x" : "z"] = Math.PI / 2; } }
  for (let k = 0; k < 6; k++) { const tile = put(new THREE.ConeGeometry(3.15 - k * 0.5, 0.42, 4, 1, true), M(k % 2 ? 0x9a4432 : 0x843626, { side: THREE.DoubleSide }), 0, 2.45 + k * 0.29, -1.5, still); tile.rotation.y = Math.PI / 4; }
  for (let k = 0; k < 6; k++) put(box(0.55, 0.24, 0.55), M(k % 2 ? 0x9a958a : 0x827d74), 1.05, 2.6 + k * 0.23, -2, still);
  for (const x of [-1.15, 1.15]) { put(box(0.7, 0.7, 0.08), M(0x5a3418), x, 1.25, 0.14, still); put(box(0.54, 0.54, 0.06), M(0xffd878, { emissive: 0xc88818 }), x, 1.25, 0.18, still); put(box(0.56, 0.06, 0.05), M(0x5a3418), x, 1.25, 0.22, still); put(box(0.06, 0.56, 0.05), M(0x5a3418), x, 1.25, 0.22, still); put(box(0.8, 0.14, 0.2), M(0x6a4024), x, 0.86, 0.2, still); for (let k = 0; k < 4; k++) put(ball(0.08), M([0xff5c8a, 0xffd54a, 0xffffff, 0xb89aff][k]), x - 0.27 + k * 0.18, 0.99, 0.22, still); }
  put(ball(0.07), M(0xffc62a, { metalness: 0.7, roughness: 0.3 }), 0.28, 0.65, 0.14, still);
  /* stores, fence and a woodpile round the back and sides */
  for (const [x, z] of [[-2.7, -1.4], [-2.55, -2.15], [2.7, -2.1]]) { put(cyl(0.34, 0.34, 0.75, 14), M(0x9a6a3a), x, 0.38, z, still); for (const y of [0.18, 0.58]) put(new THREE.TorusGeometry(0.35, 0.03, 6, 18), M(0x5a5a62, { metalness: 0.7, roughness: 0.4 }), x, y, z, still).rotation.x = Math.PI / 2; }
  for (let k = 0; k < 9; k++) put(cyl(0.16, 0.16, 1), k % 2 ? bark : end, 2.55 + (k % 3) * 0.33, 0.17 + Math.floor(k / 3) * 0.28, -0.8, still).rotation.x = Math.PI / 2;
  for (let k = 0; k <= 20; k++) { const a = Math.PI * (1.08 + (k / 20) * 0.84), x = Math.cos(a) * 5.4, z = Math.sin(a) * 4.6 - 0.8; put(box(0.16, 0.8, 0.16), M(0xc8a06a), x, 0.4, z, still); if (k < 20) { const b = Math.PI * (1.08 + ((k + 1) / 20) * 0.84), bx = Math.cos(b) * 5.4, bz = Math.sin(b) * 4.6 - 0.8; for (const y of [0.3, 0.62]) put(box(Math.hypot(bx - x, bz - z), 0.08, 0.06), M(0xc8a06a), (x + bx) / 2, y, (z + bz) / 2, still).rotation.y = -Math.atan2(bz - z, bx - x); } }

  /* cooking fire beside the mat */
  const fx = -3.3, fz = 1.6;
  for (let k = 0; k < 9; k++) put(new THREE.DodecahedronGeometry(0.17), M(0x8a867c), fx + Math.cos(k * 0.7) * 0.55, 0.09, fz + Math.sin(k * 0.7) * 0.55, still);
  for (let k = 0; k < 3; k++) { const l = put(cyl(0.08, 0.08, 0.9), bark, fx, 0.12, fz, still); l.rotation.set(Math.PI / 2, 0, k * 1.05, "YXZ"); l.rotation.y = k * 1.05; }
  const flames = [[0xff6a10, 0.24, 0.8], [0xffb020, 0.17, 0.6], [0xffe870, 0.09, 0.4]].map(([c, r, h]) => { const f = put(new THREE.ConeGeometry(r, h, 10), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.92, depthWrite: false }), fx, 0.2 + h / 2, fz, world); return f; });
  const halo = glow(THREE, 0xff9a30, 3, 0.35); halo.position.set(fx, 0.6, fz); world.add(halo);
  const smoke = [...Array(10)].map((_, i) => put(ball(0.22), new THREE.MeshBasicMaterial({ color: 0xf0ece4, transparent: true, opacity: 0.3, depthWrite: false }), 1.05, 4, -2, world));

  /* broadleaf trees and birches behind the ring of pines */
  const leafM = [0x4a9a3a, 0x63b048, 0x357f3a, 0x86b83c].map((c) => M(c, { map: grain(THREE, "ground", { repeat: [3, 2] }) }));
  for (let k = 0; k < 26; k++) { const a = (k / 26) * 6.283 + 0.1, d = ran(27, 30), t = new THREE.Group(); t.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); t.scale.setScalar(ran(1.1, 1.9)); world.add(t); const birch = k % 3 === 0; put(cyl(birch ? 0.14 : 0.3, birch ? 0.2 : 0.45, 3), M(birch ? 0xf0ead8 : 0x6b4a2e), 0, 1.5, 0, t); if (birch) for (let j = 0; j < 5; j++) put(box(0.2, 0.05, 0.02), M(0x3a342c), 0, 0.5 + j * 0.5, 0.17, t); for (let j = 0; j < 5; j++) put(ball(ran(0.7, 1.15)), leafM[(k + j) % 4], ran(-0.8, 0.8), 3.2 + ran(-0.3, 1.1), ran(-0.6, 0.6), t); }

  /* thick grass, swaying seed heads */
  const blade = new THREE.ConeGeometry(0.045, 0.42, 4); blade.translate(0, 0.21, 0);
  const tufts = new THREE.InstancedMesh(blade, M(0xffffff), 2600), D = new THREE.Object3D(), C = new THREE.Color(); let n = 0;
  for (let i = 0; i < 900 && n < 2597; i++) { const x = ran(-25, 25), z = ran(-25, 25); if (Math.hypot(x, z) > 25 || !clear(x, z)) continue; for (let j = 0; j < 3 && n < 2600; j++) { D.position.set(x + ran(-0.18, 0.18), 0, z + ran(-0.18, 0.18)); D.scale.setScalar(ran(0.5, 1.25)); D.rotation.set(ran(-0.35, 0.35), ran(0, 6), ran(-0.35, 0.35)); D.updateMatrix(); tufts.setMatrixAt(n, D.matrix); tufts.setColorAt(n++, C.setHSL(ran(0.23, 0.31), 0.5, ran(0.46, 0.64))); } }
  tufts.count = n; tufts.receiveShadow = true; world.add(tufts);

  /* light through the branches and a few fireflies */
  for (let k = 0; k < 5; k++) { const a = k * 1.35 + 0.6, ray = put(new THREE.CylinderGeometry(0.4, 1.7, 13, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0.05, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), Math.cos(a) * 15, 6, Math.sin(a) * 15, world); ray.rotation.z = 0.35; }
  const flies = [...Array(18)].map((_, i) => { const g = glow(THREE, 0xfff6a0, 0.35, 0.8); world.add(g); return { g, x: ran(-18, 18), z: ran(-18, 18), p: ran(0, 6) }; });

  shade(still); bake(THREE, still);
  return (t) => {
    flames.forEach((f, i) => { f.scale.set(1 + Math.sin(t * 11 + i * 2) * 0.12, 1 + Math.sin(t * 9 + i) * 0.22, 1 + Math.cos(t * 10 + i) * 0.12); }); halo.material.opacity = 0.3 + Math.sin(t * 8) * 0.07;
    smoke.forEach((p, i) => { const u = (t * 0.16 + i / 10) % 1; p.position.set(1.05 + u * u * 1.8 + Math.sin(t + i) * 0.15, 4 + u * 3.6, -2); p.scale.setScalar(0.5 + u * 1.7); p.material.opacity = 0.34 * (1 - u); });
    for (const f of flies) f.g.position.set(f.x + Math.sin(t * 0.5 + f.p) * 1.4, 0.9 + Math.sin(t * 1.3 + f.p * 2) * 0.5, f.z + Math.cos(t * 0.4 + f.p) * 1.4);
  };
}
