/* The temple of light: stone floor, colonnade, a spectrum window, braziers, quiet crystals and drifting dust, all behind the board. */
import { glow, shade } from "../../engine/pl-detail.js?v=1";

import { bake } from "../../engine/pl-bake.js?v=1";

export function temple(THREE, scene, { y = -0.42, stone }) {
  let s = 29; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, ran = (a, b) => a + R() * (b - a);
  const mats = new Map(), col = (c) => new THREE.Color(c).convertSRGBToLinear();
  const M = (c, o = {}) => { const k = c + Object.keys(o).join(); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: col(c), roughness: 0.75, flatShading: true, ...o })); return mats.get(k); };
  const root = new THREE.Group(); root.position.y = y; scene.add(root);
  const put = (geo, m, x, yy, z, p = root) => { const o = new THREE.Mesh(geo, m); o.position.set(x, yy, z); p.add(o); return o; };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);

  const tex = stone.clone(); tex.repeat.set(14, 14); tex.needsUpdate = true;
  const floor = put(new THREE.CircleGeometry(48, 56), M(0x5a5088, { map: tex, roughness: 0.6 }), 0, -0.04, -4); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  for (const [r, c] of [[9.4, 0xd8a838], [11.6, 0x4ad8ff], [15, 0x8a6aff]]) put(new THREE.RingGeometry(r, r + 0.16, 72), new THREE.MeshBasicMaterial({ color: col(c), transparent: true, opacity: 0.55, depthWrite: false }), 0, 0.0, 0).rotation.x = -Math.PI / 2;

  const sand = () => M(0xb8a088, { map: stone });
  const column = (x, z, h, broken) => {
    put(box(2.4, 0.6, 2.4), sand(), x, 0.3, z); put(cyl(1.05, 1.15, 0.5), sand(), x, 0.85, z); put(cyl(0.72, 0.86, h, 10), sand(), x, 1.1 + h / 2, z);
    if (broken) { const c = put(new THREE.DodecahedronGeometry(0.75, 0), sand(), x, 1.1 + h, z); c.scale.y = 0.6; for (let i = 0; i < 3; i++) put(new THREE.DodecahedronGeometry(ran(0.35, 0.7), 0), sand(), x + ran(-2, 2), 0.3, z + ran(0.8, 2)); }
    else { put(cyl(1.15, 0.75, 0.6), sand(), x, 1.4 + h, z); put(box(2.5, 0.5, 2.5), sand(), x, 1.95 + h, z); put(new THREE.TorusGeometry(0.82, 0.12, 8, 20), M(0xd8a838, { metalness: 0.8 }), x, 1.3, z).rotation.x = Math.PI / 2; }
  };
  for (const x of [-15, -9, 9, 15]) column(x, -15, 9, false);
  for (const x of [-12, 12]) { put(box(8.6, 1.2, 2.6), sand(), x, 11.8, -15); put(box(9, 0.35, 2.8), M(0xd8a838, { metalness: 0.8 }), x, 12.55, -15); }
  for (const [x, z, h] of [[-13, -5, 3.4], [13, -5, 2.4], [-14.5, 4, 1.6], [14.5, 4, 2.8]]) column(x, z, h, true);
  for (let x = -22; x <= 22; x += 4.4) { if (Math.abs(x) < 7) continue; put(box(4.3, ran(4, 7), 1.4), M(0x6a5a80, { map: stone }), x, 2.4, -20); }
  /* steps up to the window */
  for (let i = 0; i < 4; i++) put(box(13 - i * 1.6, 0.45, 4 - i * 0.8), sand(), 0, 0.22 + i * 0.45, -16.5 - i * 0.4);

  /* the window: white light split into its colours */
  const win = new THREE.Group(); win.position.set(0, 7.6, -19); root.add(win);
  put(new THREE.TorusGeometry(5.4, 0.55, 12, 48), sand(), 0, 0, 0, win); put(new THREE.TorusGeometry(4.85, 0.14, 8, 48), M(0xd8a838, { metalness: 0.8 }), 0, 0, 0.25, win);
  const panes = [0xff4a4a, 0xff9a3a, 0xffe04a, 0x4ae06a, 0x3ac8ff, 0x4a6aff, 0x9a5aff, 0xff5ac8];
  panes.forEach((c, i) => { put(new THREE.CircleGeometry(4.8, 10, (i / 8) * 6.2832 + 0.03, 6.2832 / 8 - 0.06), new THREE.MeshBasicMaterial({ color: col(c), transparent: true, opacity: 0.6 }), 0, 0, 0, win); });
  put(new THREE.CircleGeometry(1.4, 24), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 0, 0.1, win);
  const halo = glow(THREE, 0xc8b8ff, 17, 0.55); halo.position.z = -0.4; win.add(halo);

  /* braziers with a slow, soft flame */
  const flames = [];
  for (const [x, z] of [[-9.6, -8.6], [9.6, -8.6], [-10.5, 7], [10.5, 7]]) {
    put(cyl(0.5, 0.8, 0.4), sand(), x, 0.2, z); put(cyl(0.18, 0.24, 1.6, 8), M(0xd8a838, { metalness: 0.8 }), x, 1.1, z); put(cyl(0.8, 0.35, 0.55, 10), M(0xd8a838, { metalness: 0.8 }), x, 2.1, z);
    const parts = [[0.5, 1.3, 0xff6a1a], [0.32, 0.95, 0xffb020], [0.16, 0.6, 0xfff2a0]].map(([r, h, c]) => put(new THREE.ConeGeometry(r, h, 7), new THREE.MeshBasicMaterial({ color: col(c) }), x, 2.35 + h / 2, z));
    parts.forEach((p) => (p.userData.keep = true));
    const g = glow(THREE, 0xff9a3a, 4.6, 0.55); g.position.set(x, 3, z); root.add(g); flames.push({ parts, g, x });
  }
  /* a few clusters of crystal in the shadows */
  for (const [x, z, c] of [[-19, -9, 0x3ac8ff], [19, -11, 0xb06aff], [-18, 7, 0x6affb0], [18, 8, 0xff6ad0], [-6.5, -20, 0xffc83a], [7, -21, 0x3ac8ff]]) {
    for (let i = 0; i < 6; i++) { const h = ran(1.2, 3.8), k = put(new THREE.OctahedronGeometry(0.55, 0), M(c, { emissive: col(c).multiplyScalar(0.35), roughness: 0.15, metalness: 0.3 }), x + ran(-1.4, 1.4), h * 0.4, z + ran(-1.4, 1.4)); k.scale.set(0.8, h, 0.8); k.rotation.set(ran(-0.3, 0.3), R() * 3, ran(-0.35, 0.35)); }
    const g = glow(THREE, c, 7, 0.3); g.position.set(x, 1.6, z); root.add(g);
  }
  shade(root); bake(THREE, root);
  const motes = [...Array(60)].map(() => { const g = glow(THREE, R() < 0.5 ? 0xfff0c0 : 0xa8e8ff, ran(0.14, 0.36), 0.8); root.add(g); return { g, x: ran(-15, 15), y: ran(0.8, 10), z: ran(-14, 3), p: ran(0, 6) }; });

  const tick = (t) => {
    for (const f of flames) { f.parts.forEach((p, i) => { p.scale.set(1, 1 + Math.sin(t * 5 + i * 2 + f.x) * 0.14, 1); p.rotation.y = t * (i + 1); }); f.g.material.opacity = 0.5 + Math.sin(t * 3 + f.x) * 0.07; }
    halo.material.opacity = 0.5 + Math.sin(t * 0.8) * 0.08;
    for (const m of motes) m.g.position.set(m.x + Math.sin(t * 0.3 + m.p) * 1.2, m.y + Math.sin(t * 0.5 + m.p * 2) * 0.7, m.z);
  };
  tick(0); return { tick };
}
