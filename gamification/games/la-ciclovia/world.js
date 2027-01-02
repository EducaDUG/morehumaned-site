/* A Bogotá morning: the green ciclovía between coloured houses and brick towers, wax palms, juice carts, and the
   hill of Monserrate with its white church. The street scrolls past; you and two friends ride. */
import { bake } from "../../engine/pl-bake.js?v=1";

export function kit(T) {
  const mats = new Map();
  const M = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: c, roughness: 0.7, ...o })); return mats.get(k); };
  const put = (m, x, y, z, p) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const box = (w, h, d, c, x, y, z, p) => put(new T.Mesh(new T.BoxGeometry(w, h, d), M(c)), x, y, z, p);
  const ball = (r, c, x, y, z, p) => put(new T.Mesh(new T.SphereGeometry(r, 14, 10), M(c)), x, y, z, p);
  const cyl = (a, b, h, c, x, y, z, p, n = 14) => put(new T.Mesh(new T.CylinderGeometry(a, b, h, n), M(c)), x, y, z, p);
  const ring = (r, t, c, x, y, z, p, arc = Math.PI * 2) => put(new T.Mesh(new T.TorusGeometry(r, t, 8, 28, arc), M(c)), x, y, z, p);
  const grp = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  return { M, box, ball, cyl, ring, grp };
}

/* the school things, each recognisable by shape alone */
export function model(T, K, key) {
  const { box, ball, cyl, ring, grp } = K, g = new T.Group();
  if (key === "calculadora") { box(0.8, 1.1, 0.16, 0x2a3050, 0, 0, 0, g); box(0.62, 0.26, 0.06, 0xa8e0a0, 0, 0.32, 0.1, g); for (let i = 0; i < 12; i++) box(0.15, 0.13, 0.06, i % 4 === 3 ? 0xff9a30 : 0xf0f0f4, -0.22 + (i % 3) * 0.22, 0.04 - Math.floor(i / 3) * 0.17, 0.1, g); }
  else if (key === "regla") { const r = grp(g); r.rotation.z = 0.7; box(1.6, 0.34, 0.07, 0xffd23f, 0, 0, 0, r); for (let i = 0; i < 13; i++) box(0.025, i % 3 ? 0.08 : 0.15, 0.02, 0x3a2a10, -0.72 + i * 0.12, 0.11, 0.05, r); }
  else if (key === "pincel") { const r = grp(g); r.rotation.z = -0.6; cyl(0.08, 0.1, 1.1, 0xc0392b, 0, -0.15, 0, r); cyl(0.11, 0.11, 0.22, 0xc8c8d8, 0, 0.5, 0, r); cyl(0, 0.16, 0.42, 0x2a6ae0, 0, 0.82, 0, r); }
  else if (key === "tijeras") { for (const e of [-1, 1]) { const r = grp(g); r.rotation.z = e * 0.38; box(0.13, 0.9, 0.06, 0xd0d4e0, 0, 0.3, e * 0.04, r); ring(0.2, 0.07, 0xe0304a, e * 0.04, -0.38, 0, r); } ball(0.08, 0x505868, 0, 0, 0.1, g); }
  else if (key === "lupa") { ring(0.44, 0.09, 0x303848, 0.08, 0.2, 0, g); const l = cyl(0.42, 0.42, 0.03, 0xbfe8ff, 0.08, 0.2, 0, g, 28); l.rotation.x = Math.PI / 2; const h = cyl(0.09, 0.09, 0.7, 0x8a4a20, -0.4, -0.42, 0, g); h.rotation.z = -0.65; }
  else if (key === "cuaderno") { box(0.85, 1.1, 0.14, 0x2aa86a, 0, 0, 0, g); box(0.5, 0.24, 0.04, 0xffffff, 0.05, 0.22, 0.1, g); for (let i = 0; i < 8; i++) ring(0.08, 0.025, 0xd0d4e0, -0.43, 0.44 - i * 0.125, 0, g); }
  else if (key === "flauta") { const r = grp(g); r.rotation.z = -0.75; cyl(0.11, 0.15, 1.4, 0xe8d8b0, 0, 0, 0, r); cyl(0.07, 0.11, 0.22, 0x8a5a30, 0, 0.8, 0, r); for (let i = 0; i < 6; i++) ball(0.045, 0x3a2410, 0, 0.35 - i * 0.16, 0.12, r); }
  else if (key === "pelota") { ball(0.55, 0xf4f4f4, 0, 0, 0, g); for (const [x, y, z] of [[0, 0, 1], [0.8, 0.5, 0.35], [-0.8, 0.5, 0.35], [0, -0.85, 0.5], [0.2, 0.95, 0.2], [-0.6, -0.4, -0.7], [0.7, -0.35, -0.6]]) { const d = Math.hypot(x, y, z); ball(0.17, 0x202028, x / d * 0.45, y / d * 0.45, z / d * 0.45, g); } }
  else if (key === "mapa") { for (let i = 0; i < 3; i++) { const p = box(0.46, 1, 0.05, i % 2 ? 0xbfe0f8 : 0xa8d4f0, -0.44 + i * 0.44, 0, i % 2 ? 0.08 : 0, g); p.rotation.y = i % 2 ? -0.35 : 0.35; } ball(0.2, 0x4aa85a, -0.35, 0.15, 0.12, g).scale.z = 0.2; ball(0.16, 0x4aa85a, 0.3, -0.2, 0.14, g).scale.set(1, 1.5, 0.2); ball(0.09, 0xe0304a, 0.1, 0.2, 0.2, g); }
  else if (key === "libro") { box(0.95, 1.15, 0.08, 0xa8243a, 0, 0, 0.14, g); box(0.95, 1.15, 0.08, 0xa8243a, 0, 0, -0.14, g); box(0.1, 1.15, 0.34, 0xa8243a, -0.46, 0, 0, g); box(0.84, 1.05, 0.22, 0xfff4dc, 0.03, 0, 0, g); box(0.4, 0.1, 0.03, 0xffd23f, 0.05, 0.25, 0.2, g); }
  else if (key === "lapiz") { const r = grp(g); r.rotation.z = -0.65; cyl(0.15, 0.15, 1.1, 0xffc020, 0, 0, 0, r, 6); cyl(0, 0.15, 0.32, 0xe8c090, 0, 0.71, 0, r, 6); cyl(0, 0.05, 0.11, 0x202028, 0, 0.84, 0, r, 6); cyl(0.16, 0.16, 0.18, 0xf08098, 0, -0.66, 0, r); cyl(0.165, 0.165, 0.09, 0xc8c8d8, 0, -0.54, 0, r); }
  else if (key === "portatil") { box(1.2, 0.08, 0.85, 0xb8bcc8, 0, -0.35, 0.2, g); box(1.2, 0.8, 0.07, 0xb8bcc8, 0, 0.08, -0.22, g).rotation.x = -0.14; box(1.04, 0.64, 0.02, 0x3ac0ff, 0, 0.08, -0.17, g).rotation.x = -0.14; for (let i = 0; i < 4; i++) box(0.94, 0.02, 0.1, 0x404858, 0, -0.3, -0.02 + i * 0.15, g); }
  bake(T, g);
  return g;
}

function cyclist(T, K, root, x, z, shirt, skin, hair, frame, basket) {
  const { box, ball, cyl, ring, grp } = K, g = grp(root, x, 0, z), body = grp(g);
  const wheels = [-0.75, 0.75].map((wz) => { const w = grp(g, 0, 0.55, wz); ring(0.52, 0.08, 0x1c1c24, 0, 0, 0, w).rotation.y = Math.PI / 2; for (let i = 0; i < 4; i++) box(0.03, 0.96, 0.03, 0xc8c8d8, 0, 0, 0, w).rotation.x = i * Math.PI / 4; bake(T, w); return w; });
  box(0.1, 0.1, 1.2, frame, 0, 0.85, 0.05, body); box(0.1, 0.7, 0.1, frame, 0, 0.75, -0.65, body); box(0.1, 0.65, 0.1, frame, 0, 0.8, 0.45, body); box(0.8, 0.07, 0.07, 0x30303a, 0, 1.2, -0.65, body); box(0.24, 0.1, 0.4, 0x30303a, 0, 1.18, 0.45, body);
  const torso = cyl(0.24, 0.3, 0.8, shirt, 0, 1.7, 0.2, body); torso.rotation.x = -0.35; ball(0.32, skin, 0, 2.35, -0.05, body); ball(0.33, hair, 0, 2.4, 0.02, body); ball(0.35, frame, 0, 2.5, -0.02, body).scale.set(1, 0.6, 1.15);
  for (const e of [-0.32, 0.32]) { const a = cyl(0.07, 0.07, 0.9, shirt, e, 1.65, -0.3, body); a.rotation.x = 1.05; }
  box(0.55, 0.65, 0.3, basket, 0, 1.75, 0.58, body).rotation.x = -0.35;
  const legs = [-0.2, 0.2].map((e) => { const l = grp(g, e, 1.15, 0.35); cyl(0.11, 0.09, 0.8, 0x2a3458, 0, -0.35, 0, l); box(0.18, 0.12, 0.3, 0xf0f0f4, 0, -0.75, -0.06, l); return l; });
  bake(T, body);
  g.userData.tick = (t, speed, nod) => { wheels.forEach((w) => (w.rotation.x = -t * speed)); legs.forEach((l, i) => (l.rotation.x = -0.25 + Math.sin(t * speed * 0.7 + i * Math.PI) * 0.45)); body.position.y = Math.abs(Math.sin(t * speed * 0.7)) * 0.04; body.rotation.z = nod ? Math.sin(t * 14) * 0.12 : 0; };
  return g;
}

export function city(S, K) {
  const T = S.THREE, root = K.grp(S.scene), { box, ball, cyl, grp } = K;
  box(140, 0.1, 160, 0x74a85a, 0, -0.12, -40, root).castShadow = false;
  box(8.4, 0.1, 160, 0x4a5060, 0, -0.05, -40, root).castShadow = false;
  for (const e of [-4.5, 4.5]) box(0.6, 0.18, 160, 0xd8d4c8, e, 0.02, -40, root);
  for (const e of [-3.7, 3.7]) box(0.22, 0.02, 160, 0x3ac06a, e, 0.02, -40, root);
  const LEN = 96, moving = [];
  const dash = grp(root); for (let z = 0; z < LEN + 24; z += 4) box(0.14, 0.02, 1.8, 0xf4e8a0, 0, 0.02, -z + 12, dash); bake(T, dash);
  const paints = [0xe8604a, 0xf0b030, 0x3a9ad0, 0x58b870, 0xd85a90, 0x8a6ac8, 0xf4e2c0];
  const piece = (z, build) => { const g = grp(root, 0, 0, z); build(g); bake(T, g); moving.push(g); };
  for (let i = 0; i < 16; i++) for (const side of [-1, 1]) piece(10 - i * 6, (g) => {
    const x = side * 8.6, k = i * 3 + (side > 0 ? 2 : 0);
    if ((i + (side > 0 ? 1 : 0)) % 4 === 3) { const h = 7 + (k % 5); box(4, h, 4.6, 0xb0523a, x + side, h / 2, 0, g); for (let y = 1.2; y < h - 0.6; y += 1.3) for (const dz of [-1.3, 0, 1.3]) box(0.1, 0.7, 0.8, 0xbfe0f8, x - side, y, dz, g); }
    else { const h = 3 + (k % 3) * 0.6, c = paints[k % paints.length]; box(3.4, h, 5.2, c, x, h / 2, 0, g); const roof = box(4.1, 0.25, 5.6, 0xa84a30, x - side * 0.1, h + 0.3, 0, g); roof.rotation.z = side * 0.18;
      box(0.12, 1.9, 0.9, 0x5a3420, x - side * 1.72, 0.95, -1.2, g); for (const dz of [0.4, 1.8]) { box(0.14, 1.1, 0.9, 0xfff4dc, x - side * 1.7, 1.9, dz, g); box(0.16, 0.85, 0.65, 0x3a6a8a, x - side * 1.72, 1.9, dz, g); box(0.5, 0.14, 1.1, 0x5a3420, x - side * 1.9, 1.25, dz, g); ball(0.18, 0xff5a7a, x - side * 2, 1.42, dz - 0.25, g); ball(0.18, 0xffd23f, x - side * 2, 1.42, dz + 0.25, g); } }
    if (i % 3 === 1) { const px = side * 5.6; cyl(0.12, 0.18, 7, 0xd8c8a0, px, 3.5, 2.6, g); for (let f = 0; f < 7; f++) { const leaf = grp(g, px, 7, 2.6); leaf.rotation.y = f * 0.9; box(0.3, 0.06, 2, 0x2a8a4a, 0, -0.2, 0.9, leaf).rotation.x = 0.45; } ball(0.3, 0x3a9a50, px, 7.1, 2.6, g); }
    if (i % 5 === 2) { const cx = side * 5.5; box(1.2, 0.9, 1.8, 0xffffff, cx, 0.75, -1, g); for (let f = 0; f < 4; f++) ball(0.22, [0xff9a20, 0xffd23f, 0x70c040, 0xe0304a][f], cx, 1.4, -1.6 + f * 0.4, g); cyl(0.05, 0.05, 1.6, 0x808890, cx, 1.9, -1, g); cyl(0, 1.3, 0.6, 0xe0304a, cx, 2.9, -1, g, 10); }
  });
  /* the hills stay put: Monserrate with its church and cable */
  const far = grp(root);
  for (const [x, h, r, c] of [[-34, 24, 26, 0x3a7a58], [4, 20, 30, 0x4a8a60], [30, 30, 26, 0x2f6a50], [-62, 18, 24, 0x5a9468], [62, 20, 26, 0x5a9468]]) cyl(1.5, r, h, c, x, h / 2 - 1, -104, far, 9);
  box(5, 2.6, 3, 0xffffff, 30, 30.2, -104, far); box(1.6, 4.4, 1.6, 0xffffff, 33, 31.2, -104, far); cyl(0, 1.3, 1.8, 0xc0503a, 33, 34.4, -104, far, 4); cyl(0, 2.4, 1.5, 0xc0503a, 29.6, 32.2, -104, far, 4);
  const clouds = [[-24, 34], [12, 40], [40, 36]].map(([x, y]) => { const c = grp(root, x, y, -100); for (let i = 0; i < 4; i++) ball(2.2 - Math.abs(i - 1.5) * 0.6, 0xffffff, i * 2.4 - 3.6, Math.sin(i) * 0.4, 0, c); bake(T, c); return c; });
  bake(T, far);
  const riders = {
    yo: cyclist(T, K, root, 0, 0, 0x2a7ae0, 0xd8a070, 0x2a1a14, 0xe0304a, 0xffd23f),
    tu: cyclist(T, K, root, -3.3, -5, 0xe0408a, 0xe8b890, 0x140c10, 0x8a4ac0, 0x3ac0b0),
    el: cyclist(T, K, root, 3.3, -5, 0xf0a020, 0xa8704a, 0x100c10, 0x2a9a5a, 0xe86030)
  };
  /* the school that arrives at the end of the ride */
  const school = grp(root, 0, 0, -80);
  box(16, 7, 3, 0xf0d890, 0, 3.5, -3, school); box(5, 2.5, 3.2, 0xb0523a, 0, 8.2, -3, school); cyl(1.4, 1.4, 0.3, 0xffffff, 0, 8.2, -1.3, school, 28).rotation.x = Math.PI / 2; box(0.14, 1, 0.1, 0x202028, 0, 8.6, -1.1, school); box(0.7, 0.14, 0.1, 0x202028, 0.3, 8.2, -1.1, school);
  box(3.4, 4, 0.4, 0x5a3420, 0, 2, -1.4, school); for (const x of [-6, -3.6, 3.6, 6]) for (const y of [2, 5]) box(1.4, 1.5, 0.2, 0x3a6a8a, x, y, -1.45, school);
  for (let i = 0; i < 9; i++) ball(0.5, [0xffd23f, 0x2a5ac0, 0xe0304a][Math.min(2, i < 4 ? 0 : i < 7 ? 1 : 2)], -4 + i, 6.1, -1.2, school);
  bake(T, school); school.visible = false;
  function tick(dist, t, dt) {
    for (const g of moving) { g.position.z += dist; if (g.position.z > 16) g.position.z -= LEN; }
    dash.position.z = (dash.position.z + dist) % 4;
    clouds.forEach((c, i) => { c.position.x += dt * (0.5 + i * 0.2); if (c.position.x > 70) c.position.x = -70; });
  }
  return { riders, school, tick };
}
