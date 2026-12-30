/* The excavation's surroundings: banded canyon walls (the same rock order as the dig), boulders, grass tufts, camp kit and birds. */
import { shade } from "../../engine/pl-detail.js?v=1";

import { bake } from "../../engine/pl-bake.js?v=1";

export function site(THREE, scene, { y = -0.72, rock, soil }) {
  let s = 17; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, ran = (a, b) => a + R() * (b - a);
  const mats = new Map(), M = (c, o = {}) => { const k = c + JSON.stringify(Object.keys(o)) + (o.metalness || 0); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: 0.92, flatShading: true, ...o })); return mats.get(k); };
  const root = new THREE.Group(); scene.add(root);
  const put = (geo, m, x, yy, z, p = root) => { const o = new THREE.Mesh(geo, m); o.position.set(x, yy, z); p.add(o); return o; };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);

  const floorTex = soil.clone(); floorTex.repeat.set(16, 16); floorTex.needsUpdate = true;
  const floor = put(new THREE.CircleGeometry(75, 48), M(0xc98a4e, { map: floorTex }), 5, y + 0.03, 4); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;

  /* canyon walls: youngest sand on top, oldest dark shale at the bottom */
  const bandTex = rock.clone(); bandTex.repeat.set(5, 1); bandTex.needsUpdate = true;
  const BANDS = [[0x4b5a86, 0.2], [0xd9d2bc, 0.26], [0xe0424a, 0.07], [0xc8694a, 0.25], [0xe9c987, 0.22]];
  for (let k = 0; k < 26; k++) {
    const a = (k / 26) * 6.2832 + ran(-0.08, 0.08), d = ran(52, 68), h = ran(9, 19), r = ran(7, 11), g = new THREE.Group(); g.position.set(5 + Math.cos(a) * d, y, 4 + Math.sin(a) * d); g.rotation.y = R() * 6; root.add(g);
    let base = 0; BANDS.forEach(([c, f], i) => { const bh = h * f, lip = i % 2 ? 0.93 : 1; put(cyl(r * (1 - (base + bh) / h * 0.28) * lip, r * (1.04 - base / h * 0.28) * lip, bh, 9), M(c, { map: bandTex }), 0, base + bh / 2, 0, g); base += bh; });
    for (let j = 0; j < 4; j++) { const b = put(new THREE.DodecahedronGeometry(ran(1, 2.6), 0), M(j % 2 ? 0xc8694a : 0xb9783e), Math.cos(j * 1.6) * r * 1.1, 0.8, Math.sin(j * 1.6) * r * 1.1, g); b.rotation.set(R() * 3, R() * 3, 0); }
  }
  for (let i = 0; i < 130; i++) { const a = R() * 6.2832, d = ran(13, 46), x = 5 + Math.cos(a) * d, z = 4 + Math.sin(a) * d;
    if (i % 3) { const b = put(new THREE.DodecahedronGeometry(ran(0.15, 0.7), 0), M([0xb9783e, 0xc8694a, 0xd9d2bc, 0x9a6a44][i % 4]), x, y + 0.2, z); b.scale.y = 0.6; b.rotation.set(R() * 3, R() * 3, 0); b.castShadow = true; }
    else for (let j = 0; j < 5; j++) { const t = put(new THREE.ConeGeometry(0.09, ran(0.4, 0.9), 4), M(j % 2 ? 0x8a9a48 : 0xb0a85a), x + ran(-0.3, 0.3), y + 0.3, z + ran(-0.3, 0.3)); t.rotation.z = ran(-0.4, 0.4); } }

  const birds = [...Array(5)].map((_, i) => { const g = new THREE.Group(); root.add(g); const w = [-1, 1].map((q) => put(box(1.5, 0.08, 0.5), M(0x3a2a22), q * 0.8, 0, 0, g)); put(new THREE.IcosahedronGeometry(0.34, 0), M(0x2a1c18), 0, 0, 0, g); return { g, w, i }; });

  bake(THREE, root);

  return {
    /* camp kit that sits just outside the dig, sized to it */
    fit(world, W, D) {
      const g = new THREE.Group(); world.add(g);
      const at = (x, z) => { const o = new THREE.Group(); o.position.set(x, y + 0.05, z); g.add(o); return o; };
      const wood = M(0x9a6a3a), steel = M(0xc4ccd4, { metalness: 0.7, roughness: 0.3 }), string = M(0xfff1c0);
      const xs = [-1.2, W + 1.2], zs = [-1.2, D + 1.2];
      xs.forEach((x) => zs.forEach((z) => { const o = at(x, z); put(cyl(0.11, 0.08, 1.5, 6), wood, 0, 0.75, 0, o); put(box(0.5, 0.3, 0.04), M(0xff5a3a), 0.26, 1.32, 0, o); }));
      for (const z of zs) put(box(W + 2.4, 0.04, 0.04), string, W / 2, y + 1.15, z, g);
      for (const x of xs) put(box(0.04, 0.04, D + 2.4), string, x, y + 1.15, D / 2, g);
      { const o = at(W + 2.6, D - 1); put(cyl(0.6, 0.45, 0.9, 16), M(0x2a7ab8), 0, 0.45, 0, o); put(new THREE.TorusGeometry(0.58, 0.05, 6, 20, Math.PI), steel, 0, 0.9, 0, o); put(new THREE.ConeGeometry(0.55, 0.4, 10), M(0xc8694a), 0, 1.02, 0, o); }
      { const o = at(-2.6, D * 0.55); o.rotation.z = 0.28; put(cyl(0.09, 0.09, 2.6, 8), wood, 0, 1.6, 0, o); put(box(0.62, 0.72, 0.08), steel, 0, 0.3, 0, o); put(cyl(0.09, 0.09, 0.6, 8), wood, 0, 2.9, 0, o).rotation.z = Math.PI / 2; }
      { const o = at(W * 0.25, D + 2.8); o.rotation.y = 0.4; put(box(2.4, 0.14, 1.4), wood, 0, 0.9, 0, o); for (const x of [-1, 1]) for (const z of [-0.5, 0.5]) put(box(0.12, 0.9, 0.12), wood, x, 0.45, z, o); put(box(0.9, 0.05, 0.7), M(0xf4ecd8), -0.5, 1, 0, o); const bone = M(0xf2e8d0); put(cyl(0.09, 0.09, 0.9, 8), bone, 0.55, 1.06, 0.1, o).rotation.z = Math.PI / 2; for (const x of [0.1, 1]) put(new THREE.SphereGeometry(0.15, 8, 6), bone, x, 1.06, 0.1, o); put(new THREE.TorusGeometry(0.2, 0.06, 6, 16), steel, 0.3, 1.05, -0.4, o).rotation.x = Math.PI / 2; }
      { const o = at(W + 3, 1); for (let i = 0; i < 3; i++) { put(box(1.2, 0.8, 1), M(0xb07a3a), i === 2 ? 0.2 : i * 1.3, i === 2 ? 1.2 : 0.4, 0, o); put(box(1.24, 0.12, 1.04), wood, i === 2 ? 0.2 : i * 1.3, i === 2 ? 1.5 : 0.7, 0, o); } }
      { const o = at(-2.8, -0.4); put(box(1.5, 0.3, 1.1), wood, 0, 0.9, 0, o).rotation.x = 0.25; for (const x of [-0.65, 0.65]) put(cyl(0.06, 0.06, 1.2, 6), wood, x, 0.6, 0, o).rotation.x = -0.2; put(new THREE.ConeGeometry(0.8, 0.45, 12), M(0xc98a4e), 0, 0.22, 0.9, o); }
      shade(g); bake(THREE, g);
    },
    tick(t) { for (const b of birds) { const u = t * 0.16 + b.i * 1.26; b.g.position.set(5 + Math.cos(u) * (20 + b.i * 2), 17 + b.i + Math.sin(u * 2) * 1.2, 4 + Math.sin(u) * (20 + b.i * 2)); b.g.rotation.y = -u; b.w.forEach((w, j) => (w.rotation.z = Math.sin(t * 2.4 + b.i) * (j ? -0.3 : 0.3))); } }
  };
}
