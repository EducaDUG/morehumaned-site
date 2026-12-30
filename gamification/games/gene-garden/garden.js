/* The garden: lawn, raised beds, stepping stones, a lily pond, flower borders, butterflies and bees, plus the flower and pot shapes.
   How a plant looks still comes only from its genes (colour and height), passed in by the game. */
import { grain, shade, glow } from "../../engine/pl-detail.js?v=1";
import { bake } from "../../engine/pl-bake.js?v=1";

export function gardenKit(THREE, shine) {
  const mats = new Map(), M = (c, o = {}) => { const k = c + Object.keys(o).join(); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: 0.7, side: THREE.DoubleSide, ...o })); return mats.get(k); };
  const put = (geo, m, x, y, z, p) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), ball = (r) => new THREE.SphereGeometry(r, 12, 9);

  /* a petal: narrow at the heart, round at the tip, cupped upwards; points along +x from the origin */
  const petal = (() => { const g = new THREE.SphereGeometry(1, 14, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = (x + 1) / 2; p.setXYZ(i, u, y * 0.045 + u * u * 0.28 + z * z * 0.09, z * (0.12 + 0.36 * Math.sin(Math.min(1, u * 1.1) * 2.4))); } g.computeVertexNormals(); return g; })();
  const pot = new THREE.LatheGeometry([[0.01, 0], [0.5, 0], [0.56, 0.08], [0.68, 0.6], [0.8, 0.62], [0.8, 0.8], [0.68, 0.8], [0.66, 0.68], [0.01, 0.68]].map(([a, b]) => new THREE.Vector2(a, b)), 22);

  function flower(colour, h) {
    const g = new THREE.Group();
    put(pot, M(0xc8663a, { roughness: 0.75 }), 0, 0, 0, g); put(new THREE.CircleGeometry(0.66, 20), M(0x4a2e1c, { roughness: 1 }), 0, 0.72, 0, g).rotation.x = -Math.PI / 2; put(new THREE.TorusGeometry(0.74, 0.035, 8, 28), M(0xe89060), 0, 0.71, 0, g).rotation.x = Math.PI / 2;
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.7, 0), new THREE.Vector3(0.16, 0.7 + h * 0.55, 0), new THREE.Vector3(0, 0.7 + h, 0));
    put(new THREE.TubeGeometry(curve, 16, 0.07, 8), M(0x2f8a3a), 0, 0, 0, g);
    for (let k = 0; k < 4; k++) { const leaf = put(petal, M(k % 2 ? 0x3fa246 : 0x57b64a), 0.03, 0.78 + h * (0.12 + k * 0.13), 0, g); leaf.scale.set(0.82 - k * 0.08, 0.8, 0.62); leaf.rotation.set(0, k * 2.4, 0.3); }
    const pc = M(colour, { roughness: 0.42, emissive: new THREE.Color(colour).convertSRGBToLinear().multiplyScalar(0.14) });
    const head = new THREE.Group(); head.position.set(0, 0.7 + h, 0); head.rotation.x = 0.22; g.add(head);
    for (let k = 0; k < 8; k++) { const q = put(petal, pc, 0, 0, 0, head); q.scale.set(0.82, 0.9, 0.72); q.rotation.y = (k / 8) * 6.283; }
    for (let k = 0; k < 6; k++) { const q = put(petal, pc, 0, 0.07, 0, head); q.scale.set(0.55, 1.3, 0.55); q.rotation.y = (k / 6) * 6.283 + 0.4; }
    put(ball(0.22), M(0xffc22a, { emissive: new THREE.Color(0x604000), roughness: 0.5 }), 0, 0.09, 0, head).scale.y = 0.6;
    for (let k = 0; k < 9; k++) { const a = k * 2.4, r = 0.05 + (k % 3) * 0.055; put(ball(0.035), M(0x9a5a10), Math.cos(a) * r, 0.23 - r * 0.3, Math.sin(a) * r, head); }
    shade(g); bake(THREE, g);
    return g;
  }

  function scene(parent) {
    let s = 23; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, ran = (a, b) => a + R() * (b - a);
    const root = new THREE.Group(); parent.add(root);
    const lawn = grain(THREE, "ground", { repeat: [7, 7] });
    const f = put(new THREE.CircleGeometry(12.1, 56), M(0x58a83e, { map: lawn, roughness: 0.95 }), 0, 0, 0, root); f.rotation.x = -Math.PI / 2; f.receiveShadow = true;
    const soil = grain(THREE, "ground", { repeat: [4, 1] }), wood = grain(THREE, "wood", { repeat: [3, 1] });
    for (const z of [-3.2, 0, 3.2]) {
      const bed = put(box(12.6, 0.08, 2.3), M(0x6a4228, { map: soil, roughness: 1 }), 0, 0.02, z, root); bed.receiveShadow = true;
      for (const dz of [-1.2, 1.2]) put(box(12.9, 0.24, 0.16), M(0xb9854e, { map: wood }), 0, 0.1, z + dz, root);
      for (const x of [-6.4, 6.4]) put(box(0.18, 0.28, 2.55), M(0x9a6a3a, { map: wood }), x, 0.12, z, root);
    }
    for (let i = 0; i < 14; i++) { const st = put(cyl(0.42, 0.46, 0.08, 10), M(i % 2 ? 0xc8c4b8 : 0xb4b0a6), ran(-0.2, 0.2), 0.04, 5.2 + i * 0.5, root); st.scale.set(1.3, 1, 0.8); st.position.x += i % 2 ? 0.35 : -0.35; }
    /* lily pond */
    const px = 8.8, pz = 3.4;
    put(cyl(2, 2, 0.06, 36), M(0x2a8ac8, { roughness: 0.08, metalness: 0.4, envMap: shine }), px, 0.03, pz, root);
    for (let k = 0; k < 18; k++) { const a = (k / 18) * 6.283, st = put(new THREE.DodecahedronGeometry(ran(0.22, 0.36), 0), M(k % 2 ? 0xa8a498 : 0x8a877e), px + Math.cos(a) * 2.1, 0.1, pz + Math.sin(a) * 2.1, root); st.scale.y = 0.6; }
    for (let k = 0; k < 5; k++) { const x = px + ran(-1.2, 1.2), z = pz + ran(-1.2, 1.2); put(cyl(0.34, 0.34, 0.02, 14), M(0x3f9a3a), x, 0.08, z, root); if (k % 2) for (let j = 0; j < 6; j++) { const q = put(petal, M(0xfff0f6), x, 0.1, z, root); q.scale.set(0.24, 0.8, 0.2); q.rotation.y = j; } }
    /* borders: tufts and little blooms, clear of the beds */
    const clear = (x, z) => Math.hypot(x, z) < 11.6 && !(Math.abs(x) < 7 && Math.abs(z) < 4.8) && Math.hypot(x - px, z - pz) > 2.6 && !(Math.abs(x) < 1.2 && z > 4);
    const tuftG = new THREE.ConeGeometry(0.07, 0.45, 4), bloomG = ball(0.11);
    const inst = (g, c, n) => { const m = new THREE.InstancedMesh(g, M(c), n); m.count = 0; root.add(m); return m; };
    const tufts = [inst(tuftG, 0x3f9a34, 700), inst(tuftG, 0x72bc48, 700)], blooms = [0xffffff, 0xffd23f, 0x8a7aff, 0xff8a3a].map((c) => inst(bloomG, c, 90)), d = new THREE.Object3D();
    const add = (m, x, y, z, k, lean = 0) => { if (m.count >= m.instanceMatrix.count) return; d.position.set(x, y, z); d.scale.setScalar(k); d.rotation.set(lean, x * 3, lean * 0.5); d.updateMatrix(); m.setMatrixAt(m.count++, d.matrix); };
    for (let i = 0; i < 520; i++) { const x = ran(-11.6, 11.6), z = ran(-11.6, 11.6); if (!clear(x, z)) continue; for (let j = 0; j < 3; j++) add(tufts[(i + j) % 2], x + ran(-0.2, 0.2), 0.18, z + ran(-0.2, 0.2), ran(0.6, 1.3), ran(-0.3, 0.3));
      if (Math.hypot(x, z) > 8.6 && i % 2) for (let j = 0; j < 3; j++) add(blooms[Math.abs(Math.floor(x / 3) + Math.floor(z / 3)) % 4], x + ran(-0.35, 0.35), ran(0.25, 0.42), z + ran(-0.35, 0.35), ran(0.7, 1.2)); }
    /* a potting table and a wheelbarrow in the corners */
    { const g = new THREE.Group(); g.position.set(-9, 0, 3.6); g.rotation.y = 0.5; root.add(g); put(box(2.6, 0.16, 1.2), M(0xb9854e, { map: wood }), 0, 1.3, 0, g); for (const x of [-1.15, 1.15]) for (const z of [-0.45, 0.45]) put(box(0.14, 1.3, 0.14), M(0x8a5a30), x, 0.65, z, g); for (let k = 0; k < 4; k++) put(cyl(0.24, 0.18, 0.34, 12), M(0xc8663a), -0.9 + k * 0.55, 1.55, 0, g); put(cyl(0.36, 0.4, 0.6, 14), M(0x3a9ac8, { metalness: 0.6, roughness: 0.3, envMap: shine }), 1.05, 1.68, 0, g); put(cyl(0.06, 0.09, 0.8, 8), M(0x3a9ac8, { metalness: 0.6, envMap: shine }), 1.5, 1.82, 0, g).rotation.z = -0.9; }
    shade(root); f.castShadow = false;
    const still = new THREE.Group(); parent.add(still); [...root.children].filter((o) => o.isMesh && !o.isInstancedMesh && !o.material.map).forEach((o) => still.add(o)); bake(THREE, still);

    const flies = [0xff9a2a, 0x4ab8ff, 0xfff06a, 0xff6ab8, 0xffffff].map((c, i) => { const g = new THREE.Group(); parent.add(g); const w = [-1, 1].map((q) => { const h = new THREE.Group(); g.add(h); const a = put(new THREE.CircleGeometry(0.24, 12), M(c, { emissive: new THREE.Color(c).multiplyScalar(0.25) }), q * 0.2, 0, 0.06, h); a.rotation.x = -Math.PI / 2; put(new THREE.CircleGeometry(0.14, 10), M(c), q * 0.15, 0, -0.2, h).rotation.x = -Math.PI / 2; return h; }); put(cyl(0.035, 0.035, 0.4, 6), M(0x222222), 0, 0, 0, g).rotation.x = Math.PI / 2; return { g, w, i }; });
    const bees = [...Array(4)].map((_, i) => { const g = new THREE.Group(); parent.add(g); put(ball(0.14), M(0xffc22a), 0, 0, 0, g).scale.z = 1.5; put(new THREE.TorusGeometry(0.135, 0.03, 6, 12), M(0x1a1a1a), 0, 0, 0, g); put(ball(0.09), M(0x1a1a1a), 0, 0.02, 0.22, g); const w = [-1, 1].map((q) => { const m = put(new THREE.CircleGeometry(0.13, 8), M(0xffffff, { transparent: true, opacity: 0.6 }), q * 0.13, 0.14, 0, g); m.rotation.x = -Math.PI / 2; return m; }); return { g, w, i }; });
    const sun = glow(THREE, 0xfff0c0, 22, 0.25); sun.position.set(-14, 14, -16); parent.add(sun);
    return {
      tick(t) {
        for (const b of flies) { const u = t * (0.22 + b.i * 0.03) + b.i * 1.3; b.g.position.set(Math.sin(u) * (7 + b.i), 2.4 + Math.sin(u * 3.1) * 0.8 + (b.i % 3) * 0.4, Math.sin(u * 1.7 + b.i) * 6 - 1); b.g.rotation.y = Math.atan2(Math.cos(u), Math.cos(u * 1.7 + b.i)); b.w.forEach((w, j) => (w.rotation.z = Math.sin(t * 9 + b.i) * (j ? 0.9 : -0.9))); }
        for (const b of bees) { const u = t * 0.9 + b.i * 1.6; b.g.position.set((b.i - 1.5) * 3.2 + Math.sin(u) * 1.1, 3 + Math.sin(u * 2.3) * 0.4, Math.cos(u * 0.8) * 2.4); b.g.rotation.y = u; b.w.forEach((w, j) => (w.position.y = 0.14 + Math.sin(t * 40 + j) * 0.03)); }
      }
    };
  }
  return { flower, scene };
}
