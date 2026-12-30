/* Deeper sea around the reef: textured rock and sand, starfish, urchins and shells, glowing jellyfish, a manta gliding past,
   drop-offs in the blue and an old anchor. Nothing here looks like coral, weed or the counted fish, so the reef's numbers stay readable. */
import { grain, glow, shade, reflections } from "../../engine/pl-detail.js?v=1";

/* one smooth fish body, nose towards +x, half length 1, built from a tapering profile */
export function fishBody(THREE) {
  const g = new THREE.LatheGeometry([[0.001, -1], [0.14, -0.9], [0.24, -0.68], [0.62, -0.3], [0.92, 0.12], [0.96, 0.42], [0.78, 0.68], [0.5, 0.86], [0.22, 0.97], [0.001, 1]].map(([r, y]) => new THREE.Vector2(r, y)), 20);
  g.rotateZ(-Math.PI / 2); g.computeVertexNormals(); return g;
}

export function sea(THREE, scene, renderer, hill) {
  const C = (h) => new THREE.Color(h).convertSRGBToLinear();
  const env = reflections(THREE, renderer, { top: 0xbff8ff, hor: 0x2a90b8, floor: 0x102838 });
  let s = 91; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, ran = (a, b) => a + rnd() * (b - a);
  const mats = new Map(), M = (h, o = {}) => { const k = h + Object.keys(o).join(); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: C(h), roughness: 0.7, ...o })); return mats.get(k); };
  const put = (geo, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
  const ball = new THREE.SphereGeometry(1, 14, 10), cone = new THREE.ConeGeometry(1, 1, 8);
  const spot = (r0, r1) => { const a = rnd() * 6.283, d = ran(r0, r1), x = Math.cos(a) * d, z = Math.sin(a) * d; return [x, hill(x, z), z]; };
  const still = new THREE.Group(); scene.add(still);

  for (let i = 0; i < 260; i++) { const [x, y, z] = spot(1, 24), o = put(new THREE.DodecahedronGeometry(1, 0), M([0xd8c8a0, 0x8a9a9a, 0xf0e4c8][i % 3], { flatShading: true }), still, x, y + 0.02, z); o.scale.setScalar(ran(0.05, 0.2)); o.scale.y *= 0.6; }
  for (let i = 0; i < 14; i++) { const [x, y, z] = spot(3, 15), g = new THREE.Group(); g.position.set(x, y + 0.12, z); g.rotation.y = rnd() * 6; still.add(g); const c = [0xff7a3a, 0xe8485a, 0x7a6aff][i % 3]; for (let k = 0; k < 5; k++) { const a = put(cone, M(c, { roughness: 0.5 }), g, Math.sin(k * 1.2566) * 0.24, 0, Math.cos(k * 1.2566) * 0.24); a.scale.set(0.13, 0.55, 0.07); a.rotation.set(Math.PI / 2, 0, -k * 1.2566, "YXZ"); a.rotation.y = k * 1.2566; } put(ball, M(c), g).scale.set(0.16, 0.1, 0.16); }
  for (let i = 0; i < 9; i++) { const [x, y, z] = spot(4, 14), g = new THREE.Group(); g.position.set(x, y + 0.22, z); still.add(g); put(ball, M(0x241438, { roughness: 0.4 }), g).scale.setScalar(0.22); for (let k = 0; k < 26; k++) { const n = new THREE.Vector3(ran(-1, 1), ran(-0.2, 1), ran(-1, 1)).normalize(), p = put(cone, M(0x4a2a6a), g, n.x * 0.34, n.y * 0.34, n.z * 0.34); p.scale.set(0.018, 0.34, 0.018); p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); } }
  for (let i = 0; i < 16; i++) { const [x, y, z] = spot(2, 16), o = put(new THREE.SphereGeometry(1, 16, 8, 0, 6.283, 0, 1.5), M([0xffd8c0, 0xfff0e0, 0xf0b0c8][i % 3], { roughness: 0.3, side: THREE.DoubleSide, envMap: env }), still, x, y + 0.03, z); o.scale.set(0.3, 0.16, 0.24); o.rotation.y = rnd() * 6; }
  /* anchor, half buried */
  { const g = new THREE.Group(); g.position.set(-10.5, hill(-10.5, 6) + 0.6, 6); g.rotation.set(0.1, 0.7, -0.5); still.add(g); const iron = M(0x6a5a50, { metalness: 0.7, roughness: 0.55, envMap: env }); put(new THREE.CylinderGeometry(0.16, 0.16, 3.2, 10), iron, g, 0, 1.2, 0); put(new THREE.TorusGeometry(0.34, 0.09, 8, 18), iron, g, 0, 3, 0); put(new THREE.BoxGeometry(1.5, 0.16, 0.16), iron, g, 0, 2.4, 0); put(new THREE.TorusGeometry(1.1, 0.15, 8, 24, Math.PI), iron, g, 0, 0.7, 0).rotation.z = Math.PI; for (const q of [-1, 1]) put(cone, iron, g, q * 1.1, 0.95, 0).scale.set(0.3, 0.55, 0.12); }
  /* cliffs far off in the blue */
  for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283, d = ran(27, 33), h = ran(3, 9), o = put(new THREE.DodecahedronGeometry(1, 1), M(0x2a5a78, { flatShading: true, roughness: 1 }), still, Math.cos(a) * d, h * 0.35, Math.sin(a) * d); o.scale.set(ran(2, 4.5), h, ran(2, 4.5)); o.rotation.y = rnd() * 6; }
  shade(still);

  const jellies = [...Array(6)].map((_, i) => { const g = new THREE.Group(), c = [0xff9ad8, 0x9ad8ff, 0xd0a8ff][i % 3], skin = new THREE.MeshStandardMaterial({ color: C(c), emissive: C(c), emissiveIntensity: 0.55, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, roughness: 0.2 }); scene.add(g); const bell = put(new THREE.SphereGeometry(0.6, 20, 10, 0, 6.283, 0, 1.75), skin, g); const tails = [...Array(8)].map((_, k) => put(new THREE.CylinderGeometry(0.02, 0.006, 1.5, 5), skin, g, Math.cos(k * 0.785) * 0.36, -0.75, Math.sin(k * 0.785) * 0.36)); const halo = glow(THREE, c, 2.2, 0.22); g.add(halo); return { g, bell, tails, a: i * 1.05, r: ran(11, 17), y: ran(5, 9.5), p: rnd() * 6 }; });
  const manta = new THREE.Group(); scene.add(manta); const wings = [];
  { const skin = M(0x1c3050, { roughness: 0.4, envMap: env, side: THREE.DoubleSide }); put(ball, skin, manta).scale.set(1.5, 0.28, 0.75); put(ball, M(0xdfeaf8), manta, 0.1, -0.08, 0).scale.set(1.3, 0.24, 0.65);
    for (const q of [-1, 1]) { const w = new THREE.Group(); manta.add(w); wings.push(w); const sh = new THREE.Shape(); sh.moveTo(0.9, 0); sh.quadraticCurveTo(0.4, q * 1.8, -0.4, q * 3.1); sh.quadraticCurveTo(-0.5, q * 1.2, -1.1, 0); const geo = new THREE.ShapeGeometry(sh, 16); geo.rotateX(Math.PI / 2); put(geo, skin, w); put(cone, skin, manta, 1.55, 0, q * 0.3).scale.set(0.1, 0.5, 0.06); manta.children[manta.children.length - 1].rotation.z = -Math.PI / 2; }
    const tail = put(cone, skin, manta, -2.2, 0, 0); tail.scale.set(0.07, 2.4, 0.07); tail.rotation.z = Math.PI / 2; }

  return {
    env, still, rockMap: grain(THREE, "rock", { repeat: [2, 2] }), sandMap: grain(THREE, "ground", { repeat: [22, 22] }),
    tick(t) {
      for (const j of jellies) { const a = j.a + t * 0.035, beat = Math.sin(t * 1.8 + j.p); j.g.position.set(Math.cos(a) * j.r, j.y + Math.sin(t * 0.9 + j.p) * 0.6 + beat * 0.15, Math.sin(a) * j.r); j.bell.scale.set(1 - beat * 0.14, 1 + beat * 0.18, 1 - beat * 0.14); j.tails.forEach((l, k) => { l.rotation.z = Math.sin(t * 2 + k + j.p) * 0.16; l.rotation.x = Math.cos(t * 1.7 + k) * 0.16; }); }
      const m = -t * 0.06; manta.position.set(Math.cos(m) * 18, 8.5 + Math.sin(t * 0.3) * 0.8, Math.sin(m) * 15 - 4); manta.rotation.y = -m + Math.PI / 2; wings.forEach((w, i) => (w.rotation.x = Math.sin(t * 1.3) * 0.35 * (i ? -1 : 1)));
    }
  };
}
