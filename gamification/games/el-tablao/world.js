/* A night tablao in a Seville patio: boards, brick arches, tiles, orange trees, lanterns, an audience and five
   performers who can dance, sing, play, wave or fold their arms. */
import { glow } from "../../engine/pl-detail.js?v=2";
import { bake } from "../../engine/pl-bake.js?v=1";

export const CAST = {
  yo: { x: -1.2, z: 1.7, dress: 0x2a9ab0, skirt: false, hair: 0x2a1a14, skin: 0xd8a070, tag: "YO" },
  tu: { x: 1.2, z: 1.7, dress: 0xf0a020, skirt: true, hair: 0x6a3a1a, skin: 0xe8b890, tag: "TÚ" },
  el: { x: -2.85, z: -1.9, dress: 0x26222e, skirt: false, hair: 0x100c10, skin: 0xc08860, tag: "PABLO", hat: true },
  ella: { x: 0, z: -2.4, dress: 0xd8222e, skirt: true, hair: 0x140c10, skin: 0xe0a878, tag: "CARMEN" },
  lola: { x: 2.85, z: -1.9, dress: 0x7a2ac0, skirt: true, hair: 0x2a1408, skin: 0xb87848, tag: "LOLA" }
};

export function kit(T) {
  const mats = new Map();
  const M = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: c, roughness: 0.7, ...o })); return mats.get(k); };
  const put = (m, x, y, z, p) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const box = (w, h, d, c, x, y, z, p, o) => put(new T.Mesh(new T.BoxGeometry(w, h, d), M(c, o)), x, y, z, p);
  const ball = (r, c, x, y, z, p, o) => put(new T.Mesh(new T.SphereGeometry(r, 16, 12), M(c, o)), x, y, z, p);
  const cyl = (a, b, h, c, x, y, z, p, o, n = 20) => put(new T.Mesh(new T.CylinderGeometry(a, b, h, n), M(c, o)), x, y, z, p);
  const grp = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  return { M, box, ball, cyl, grp };
}

function performer(T, K, c, root) {
  const g = K.grp(root, c.x, 0.5, c.z), body = K.grp(g), { box, ball, cyl, grp } = K;
  let skirt = null;
  if (c.skirt) {
    skirt = grp(body, 0, 0, 0);
    cyl(0.3, 0.95, 1.25, c.dress, 0, 0.68, 0, skirt, {}, 28);
    for (const [y, r] of [[0.14, 0.99], [0.46, 0.8]]) { const f = new T.Mesh(new T.TorusGeometry(r, 0.09, 8, 36), K.M(0xfff0e0)); f.rotation.x = Math.PI / 2; f.position.y = y; skirt.add(f); }
    for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 0.3 + (i % 5) * 0.2, r = 0.95 - (y / 1.3) * 0.65; ball(0.06, 0xffffff, Math.sin(a) * r, y, Math.cos(a) * r, skirt); }
    cyl(0.27, 0.22, 0.75, c.dress, 0, 1.6, 0, body);
  } else { for (const e of [-0.2, 0.2]) { cyl(0.15, 0.13, 1.15, 0x1c1a26, e, 0.62, 0, body); box(0.3, 0.16, 0.48, 0x100c10, e, 0.08, 0.08, body); } cyl(0.4, 0.3, 0.95, c.dress, 0, 1.66, 0, body); box(0.14, 0.7, 0.05, 0xfff4e4, 0, 1.75, 0.36, body); }
  const head = grp(body, 0, 2.38, 0); ball(0.36, c.skin, 0, 0, 0, head); ball(0.38, c.hair, 0, 0.1, -0.08, head);
  for (const e of [-0.12, 0.12]) ball(0.05, 0x1a1016, e, 0.03, 0.34, head);
  const mouth = ball(0.07, 0x7a1a28, 0, -0.16, 0.32, head);
  if (c.skirt) { ball(0.2, c.hair, 0, 0.24, -0.34, head); ball(0.13, 0xff3a5a, 0.24, 0.3, 0.14, head); }
  if (c.hat) { cyl(0.6, 0.6, 0.07, 0x14101a, 0, 0.32, 0, head); cyl(0.3, 0.34, 0.32, 0x14101a, 0, 0.48, 0, head); }
  const arms = [-1, 1].map((e) => { const a = grp(body, e * 0.36, 1.92, 0); cyl(0.09, 0.08, 0.85, c.skirt ? c.skin : c.dress, 0, -0.4, 0, a); ball(0.11, c.skin, 0, -0.88, 0, a); return a; });
  const guitar = grp(body, 0.05, 1.3, 0.55); guitar.rotation.z = -0.9;
  ball(0.42, 0xd8903a, 0, -0.2, 0, guitar).scale.set(1, 1.05, 0.34); ball(0.31, 0xd8903a, 0, 0.26, 0, guitar).scale.set(1, 1, 0.34); box(0.13, 0.95, 0.09, 0x4a2a16, 0, 0.9, 0.02, guitar); ball(0.12, 0x2a1408, 0, -0.04, 0.13, guitar).scale.z = 0.2;
  guitar.visible = false;
  bake(T, g);
  const light = grp(root, c.x, 0.52, c.z);
  const disc = new T.Mesh(new T.CircleGeometry(1.15, 40), new T.MeshBasicMaterial({ color: 0xffe6a0, transparent: true, opacity: 0, depthWrite: false })); disc.rotation.x = -Math.PI / 2; light.add(disc);
  const beam = new T.Mesh(new T.CylinderGeometry(0.35, 1.15, 7, 28, 1, true), new T.MeshBasicMaterial({ color: 0xffe6a0, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); beam.position.y = 3.5; light.add(beam);
  const ring = new T.Mesh(new T.TorusGeometry(1.1, 0.08, 8, 48), new T.MeshBasicMaterial({ color: 0x6affc8 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.06; ring.visible = false; light.add(ring);
  const p = { g, x: c.x, z: c.z, spot: 0, act: null, until: 0, ring };
  p.tick = (t, dt, still) => {
    disc.material.opacity += (p.spot * 0.4 - disc.material.opacity) * Math.min(1, dt * 6); beam.material.opacity = disc.material.opacity * 0.4;
    const a = t < p.until ? p.act : null, s = still ? 0.3 : 1;
    guitar.visible = a === "tocar"; mouth.scale.set(1, a === "cantar" ? 1.5 + Math.abs(Math.sin(t * 11)) : 0.6, 1);
    let l = -0.14, r = 0.14, lx = 0, rx = 0, spin = 0, hop = Math.sin(t * 1.6 + c.x) * 0.012, hx = 0, hz = 0, flare = 1;
    if (a === "bailar") { spin = still ? Math.sin(t * 3) * 0.5 : t * 5; l = -2.5 + Math.sin(t * 8) * 0.4; r = 2.5 - Math.sin(t * 8 + 1) * 0.4; hop = Math.abs(Math.sin(t * 8)) * 0.22 * s; flare = 1.22; }
    if (a === "cantar") { l = -1.2 + Math.sin(t * 4) * 0.25; r = 1.2 - Math.sin(t * 4) * 0.25; hx = -0.35; lx = rx = -0.4; }
    if (a === "tocar") { lx = -1.1; rx = -0.9 + Math.sin(t * 16) * 0.25; l = -0.5; r = -0.1; hz = Math.sin(t * 4) * 0.12; }
    if (a === "saludar") { r = 2.6 + Math.sin(t * 9) * 0.45; hz = 0.15; }
    if (a === "no") { lx = rx = -1.35; l = 0.95; r = -0.95; hx = 0.1; body.rotation.y = Math.sin(t * 9) * 0.28; }
    else body.rotation.y = a === "bailar" ? spin : body.rotation.y * 0.85 + 0;
    if (a === "shrug") { l = -1.1; r = 1.1; hz = 0.28; }
    const k = Math.min(1, dt * 12);
    arms[0].rotation.z += (l - arms[0].rotation.z) * k; arms[1].rotation.z += (r - arms[1].rotation.z) * k; arms[0].rotation.x += (lx - arms[0].rotation.x) * k; arms[1].rotation.x += (rx - arms[1].rotation.x) * k;
    head.rotation.set(hx, 0, hz); g.position.y = 0.5 + hop; if (skirt) skirt.scale.x = skirt.scale.z = skirt.scale.x + (flare - skirt.scale.x) * k;
  };
  return p;
}

export function patio(S, K, still) {
  const T = S.THREE, root = K.grp(S.scene), set = K.grp(root), { box, ball, cyl, grp } = K;
  box(90, 0.1, 90, 0x3a2030, 0, -0.06, 0, root);
  /* the boards */
  for (let i = 0; i < 16; i++) box(0.72, 0.5, 8, [0xa8642e, 0x96561f, 0xb87238][i % 3], -5.4 + i * 0.72, 0.25, -0.5, set, { roughness: 0.4 });
  box(11.8, 0.6, 0.3, 0x5a2a16, 0, 0.3, 3.65, set);
  for (let i = 0; i < 20; i++) { box(0.5, 0.42, 0.1, i % 2 ? 0x1c6ab0 : 0xf4ead8, -5.5 + i * 0.58, 0.3, 3.83, set); }
  /* brick wall with three arches, tiles, and the tall tower beyond */
  box(17, 4, 0.6, 0xb0523a, 0, 2, -6, set);
  for (const x of [-4.6, 0, 4.6]) {
    box(2.6, 3, 0.2, 0x24102a, x, 2, -5.65, set); cyl(1.3, 1.3, 0.2, 0x24102a, x, 3.5, -5.65, set).rotation.x = Math.PI / 2;
    const a = new T.Mesh(new T.TorusGeometry(1.45, 0.22, 8, 32, Math.PI), K.M(0xf2d4a0)); a.position.set(x, 3.5, -5.5); set.add(a);
    for (const e of [-1.45, 1.45]) box(0.44, 3, 0.44, 0xf2d4a0, x + e, 2, -5.5, set);
  }
  for (let i = 0; i < 30; i++) box(0.5, 0.5, 0.1, [0x1c6ab0, 0xf0b020, 0xf4ead8][i % 3], -8.2 + i * 0.565, 0.75, -5.62, set);
  box(2.2, 10, 1.6, 0xd89a58, 3, 5, -11, set); box(1.6, 2.4, 1.2, 0xe8b070, 3, 11, -11, set); cyl(0.05, 0.9, 1.6, 0x9a5a38, 3, 13, -11, set); for (let y = 2; y < 10; y += 1.5) for (const e of [-0.55, 0.55]) box(0.4, 0.8, 0.1, 0xffd080, 3 + e, y, -10.15, set, { emissive: 0xffa030, emissiveIntensity: 0.7 });
  /* orange trees in pots, flower pots, chairs */
  for (const x of [-6.6, 6.6]) {
    cyl(0.6, 0.45, 0.8, 0xc0603a, x, 0.4, -3, set); cyl(0.14, 0.18, 2, 0x6a4428, x, 1.7, -3, set);
    for (let i = 0; i < 6; i++) ball(0.75, 0x2f7a3a, x + Math.sin(i * 2.1) * 0.6, 3 + (i % 3) * 0.45, -3 + Math.cos(i * 2.1) * 0.6, set);
    for (let i = 0; i < 12; i++) ball(0.16, 0xff9a20, x + Math.sin(i * 1.3) * 1.15, 2.7 + (i % 5) * 0.4, -3 + Math.cos(i * 1.9) * 1.1, set, { emissive: 0x803800, emissiveIntensity: 0.5 });
  }
  for (const x of [-5, -3.2, 3.2, 5]) { cyl(0.28, 0.2, 0.4, 0x1c6ab0, x, 0.7, -3.9, set); for (let i = 0; i < 5; i++) ball(0.12, 0xff2a4a, x + Math.sin(i * 2) * 0.2, 1 + (i % 2) * 0.14, -3.9 + Math.cos(i * 2) * 0.2, set); }
  bake(T, set);
  /* lanterns on strings */
  const lamps = [];
  for (const [z, y] of [[-3.4, 6.2], [1.6, 7.4]]) for (let i = 0; i <= 10; i++) { const u = i / 10, h = grp(root, -7 + u * 14, y - Math.sin(u * Math.PI) * 0.9, z); ball(0.2, [0xffc040, 0xff5a40, 0xfff0b0][i % 3], 0, 0, 0, h, { emissive: [0xffa010, 0xe02a10, 0xffd060][i % 3], emissiveIntensity: 1.1 }); const gl = glow(T, 0xffb050, 1.4, 0.4); h.add(gl); lamps.push({ gl, i }); }
  /* the audience */
  const crowd = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const h = grp(root, -6.4 + i * 1.6 + r * 0.8, 0, 5.6 + r * 1.6); cyl(0.3, 0.55, 0.9, [0x4a2a5a, 0x2a3a5a, 0x5a2a30][(i + r) % 3], 0, 0.35, 0, h); ball(0.33, [0x2a1a14, 0x6a4a2a, 0x100c10][(i * 2 + r) % 3], 0, 1.05, 0, h); crowd.push(h); }
  const stars = []; for (let i = 0; i < 260; i++) stars.push((Math.random() - 0.5) * 120, 8 + Math.random() * 50, -30 - Math.random() * 20);
  const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.Float32BufferAttribute(stars, 3)); root.add(new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 0.28, fog: false })));
  const moon = grp(root, -9, 13, -20); ball(1.2, 0xfff4d8, 0, 0, 0, moon, { emissive: 0xffe8b0, emissiveIntensity: 0.9 }); moon.add(glow(T, 0xffe8b0, 7, 0.5));
  const cast = {}; for (const [k, c] of Object.entries(CAST)) cast[k] = performer(T, K, c, root);
  /* roses thrown by the crowd */
  const roses = Array.from({ length: 40 }, () => { const h = grp(root); ball(0.16, 0xe0143c, 0, 0, 0, h, { emissive: 0x600010, emissiveIntensity: 0.8 }); box(0.04, 0.4, 0.04, 0x2a8a3a, 0, -0.24, 0, h); h.visible = false; return { h, a: 1, v: new T.Vector3() }; });
  let rn = 0;
  const throwRose = () => { const r = roses[rn++ % roses.length]; r.a = 0; r.h.visible = true; r.h.position.set((Math.random() - 0.5) * 9, 1.2, 6); r.v.set((Math.random() - 0.5) * 2, 6 + Math.random() * 2, -3.5 - Math.random() * 2); };
  function tick(t, dt, cheer) {
    for (const p of Object.values(cast)) p.tick(t, dt, still);
    for (const { gl, i } of lamps) gl.material.opacity = 0.35 + Math.sin(t * 2 + i) * 0.1 + (cheer ? 0.3 : 0);
    crowd.forEach((h, i) => (h.position.y = cheer && !still ? Math.abs(Math.sin(t * 6 + i)) * 0.3 : 0));
    for (const r of roses) { if (r.a >= 1) continue; r.a += dt * 0.6; if (r.h.position.y > 0.6 || r.v.y > 0) { r.v.y -= dt * 7; r.h.position.addScaledVector(r.v, dt); r.h.rotation.x += dt * 5; } if (r.a >= 1) r.h.visible = false; }
  }
  return { cast, tick, throwRose };
}
