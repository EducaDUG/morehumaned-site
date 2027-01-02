/* The Seville fair at night: the great gate, striped casetas, paper lanterns, and six rides that turn and can be
   ridden. Each ride gives a seat path so the camera can sit in it. */
import { glow } from "../../engine/pl-detail.js?v=2";
import { bake } from "../../engine/pl-bake.js?v=1";

export const SPOTS = { noria: [-9, -12], rusa: [8, -13], caballitos: [-6, -3], tren: [6.5, -3.5], coches: [-4.5, 5], churros: [4.8, 4.5] };
export const FRIENDS = { yo: [-1, 10], lucia: [1.1, 10], marco: [-3.1, 9], sofia: [3.2, 9] };

export function kit(T) {
  const mats = new Map();
  const M = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: c, roughness: 0.65, ...o })); return mats.get(k); };
  const E = (c, k = 0.9) => M(c, { emissive: c, emissiveIntensity: k });
  const put = (m, x, y, z, p) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const box = (w, h, d, c, x, y, z, p, o) => put(new T.Mesh(new T.BoxGeometry(w, h, d), M(c, o)), x, y, z, p);
  const ball = (r, c, x, y, z, p, o) => put(new T.Mesh(new T.SphereGeometry(r, 14, 10), M(c, o)), x, y, z, p);
  const cyl = (a, b, h, c, x, y, z, p, o, n = 16) => put(new T.Mesh(new T.CylinderGeometry(a, b, h, n), M(c, o)), x, y, z, p);
  const grp = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const lamp = (r, c, x, y, z, p) => put(new T.Mesh(new T.SphereGeometry(r, 10, 8), E(c)), x, y, z, p);
  return { M, E, box, ball, cyl, grp, lamp };
}

function person(T, K, root, x, z, coat, skin, hair, dress) {
  const g = K.grp(root, x, 0, z), { ball, cyl, grp } = K; g.scale.setScalar(1.45);
  if (dress) { cyl(0.22, 0.62, 1.15, coat, 0, 0.6, 0, g); for (let i = 0; i < 10; i++) ball(0.05, 0xffffff, Math.sin(i * 0.63) * 0.5, 0.3 + (i % 2) * 0.2, Math.cos(i * 0.63) * 0.5, g); }
  else { for (const e of [-0.14, 0.14]) cyl(0.1, 0.1, 0.75, 0x26223a, e, 0.38, 0, g); }
  cyl(0.24, 0.3, 0.6, coat, 0, 1.4, 0, g); ball(0.34, skin, 0, 2.02, 0, g); ball(0.36, hair, 0, 2.13, -0.08, g);
  for (const e of [-0.11, 0.11]) ball(0.05, 0x181018, e, 2.04, 0.31, g); ball(0.06, 0x8a2030, 0, 1.88, 0.3, g).scale.x = 1.8;
  if (dress) ball(0.12, 0xff3a5a, 0.22, 2.38, 0.08, g);
  const arms = [-1, 1].map((e) => { const a = grp(g, e * 0.3, 1.64, 0); cyl(0.07, 0.07, 0.66, coat, 0, -0.3, 0, a); ball(0.1, skin, 0, -0.64, 0, a); return a; });
  bake(T, g);
  g.userData.tick = (t, happy, sad) => { arms[0].rotation.z = happy ? -2.4 + Math.sin(t * 8) * 0.3 : -0.16; arms[1].rotation.z = happy ? 2.4 - Math.sin(t * 8 + 1) * 0.3 : 0.16; g.position.y = happy ? Math.abs(Math.sin(t * 6 + x)) * 0.35 : 0; g.rotation.z = sad ? Math.sin(t * 9) * 0.08 : 0; };
  return g;
}

export function fair(S, K, still) {
  const T = S.THREE, root = K.grp(S.scene), { box, ball, cyl, grp, lamp } = K, set = grp(root);
  const ground = box(110, 0.1, 110, 0x9a5a34, 0, -0.06, 0, root); ground.castShadow = false;
  const lampCols = [0xff4a3a, 0xffd23f, 0x3ad0c0, 0xff7ab8, 0xfff0c0];

  /* the gate */
  const gate = grp(set, 0, 0, -22);
  for (const x of [-7, 7]) { box(2, 11, 1.4, 0xf4e2c0, x, 5.5, 0, gate); cyl(0, 1.5, 2.4, 0xc02a3a, x, 12.2, 0, gate, {}, 4); }
  box(16, 2, 1.4, 0xc02a3a, 0, 11, 0, gate); box(12, 0.6, 1.5, 0xf0b020, 0, 9.8, 0, gate);
  for (let i = 0; i <= 44; i++) { const a = (i / 44) * Math.PI; lamp(0.17, lampCols[i % 5], Math.cos(a) * 6, 9.6 + Math.sin(a) * 5, 0.8, gate); }
  for (const x of [-7, 7]) for (let y = 1; y < 11; y += 0.9) lamp(0.15, lampCols[(y * 3) % 5 | 0], x, y, 0.8, gate);
  /* casetas down both sides */
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
    const g = grp(set, side * 13.5, 0, -12 + i * 6.4); g.rotation.y = -side * Math.PI / 2; const c = (i + (side > 0 ? 1 : 0)) % 2 ? 0xd8283a : 0x2a8a4a;
    box(5.4, 3, 2.6, 0xfff2dc, 0, 1.5, 0, g);
    for (let k = 0; k < 9; k++) box(0.62, 3, 0.1, k % 2 ? 0xfff2dc : c, -2.5 + k * 0.62, 1.5, 1.32, g);
    const roof = cyl(0.1, 2.2, 1.8, c, 0, 3.9, 0, g, {}, 4); roof.rotation.y = Math.PI / 4; roof.scale.set(1.8, 1, 1);
    box(2, 2.2, 0.12, 0x4a1a28, 0, 1.1, 1.4, g);
  }
  bake(T, set);
  /* strings of paper lanterns overhead */
  const strings = grp(root);
  for (let z = -20; z <= -6; z += 7) for (let i = 0; i <= 18; i++) { const u = i / 18, l = lamp(0.22, lampCols[(i + (z | 0) + 40) % 5], -12 + u * 24, 9.5 - Math.sin(u * Math.PI) * 1.3, z, strings); l.scale.y = 1.25; }
  bake(T, strings);

  const rides = {};
  const add = (key, g, spin, seat, top) => { const [x, z] = SPOTS[key]; const halo = glow(T, 0xfff0a0, 7, 0); halo.position.set(x, 2, z); root.add(halo); rides[key] = { g, x, z, spin, seat, top, halo, boost: 0, t: 0 }; };
  const at = (key) => grp(root, SPOTS[key][0], 0, SPOTS[key][1]);

  /* big wheel */
  { const g = at("noria"), R = 5.2, H = 6.3, wheel = grp(g, 0, H, 0);
    for (const e of [-1, 1]) { const leg = box(0.35, H + 0.6, 0.35, 0xe8e0f0, e * 1.8, H / 2, -0.8, g); leg.rotation.z = e * 0.27; }
    for (const r of [R, R * 0.6]) { const m = new T.Mesh(new T.TorusGeometry(r, 0.13, 8, 64), K.M(0xf4f0ff)); wheel.add(m); }
    const cabs = [];
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; const sp = box(0.08, R, 0.08, 0xd8d0e8, Math.sin(a) * R / 2, Math.cos(a) * R / 2, 0, wheel); sp.rotation.z = -a; lamp(0.2, lampCols[i % 5], Math.sin(a) * R * 0.8, Math.cos(a) * R * 0.8, 0.2, wheel);
      const c = grp(wheel, Math.sin(a) * R, Math.cos(a) * R, 0.35); cyl(0.6, 0.45, 0.6, lampCols[i % 4], 0, -0.45, 0, c); cyl(0, 0.75, 0.35, 0xffffff, 0, 0.25, 0, c); cabs.push(c); }
    const here = new T.Vector3(); let rider = cabs[0];
    add("noria", g, (t, dt, b) => { wheel.rotation.z += dt * (0.18 + b * 0.32); cabs.forEach((c) => (c.rotation.z = -wheel.rotation.z)); }, () => { g.updateMatrixWorld(true); rider.getWorldPosition(here); return { pos: [here.x, here.y + 0.5, here.z + 1.5], look: [here.x * 0.4, Math.max(1, here.y * 0.4), 8] }; }, 12.5);
    /* board whichever cabin is at the bottom */
    rides.noria.start = () => { g.updateMatrixWorld(true); rider = cabs.reduce((a, c) => (c.getWorldPosition(here).y < a.getWorldPosition(new T.Vector3()).y ? c : a)); };
  }
  /* carousel */
  { const g = at("caballitos"), turn = grp(g);
    cyl(3, 3.2, 0.4, 0xc02a5a, 0, 0.2, 0, g, {}, 32); cyl(0.3, 0.3, 4, 0xf0c040, 0, 2.2, 0, g); cyl(0.2, 3.5, 1.5, 0xd8283a, 0, 4.7, 0, turn, {}, 16); ball(0.28, 0xffd23f, 0, 5.6, 0, turn);
    for (let i = 0; i < 18; i++) lamp(0.14, lampCols[i % 5], Math.sin(i * 0.35) * 3.4, 4, Math.cos(i * 0.35) * 3.4, turn);
    const horses = [];
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, h = grp(turn, Math.sin(a) * 2.3, 1.4, Math.cos(a) * 2.3); h.rotation.y = a + Math.PI / 2; const c = [0xffffff, 0xd89a50, 0x6a4a3a][i % 3];
      cyl(0.05, 0.05, 3, 0xf0c040, 0, 0.9, 0, h); ball(0.42, c, 0, 0, 0, h).scale.set(0.7, 0.75, 1.5); cyl(0.14, 0.2, 0.62, c, 0, 0.4, 0.55, h).rotation.x = 0.45; ball(0.22, c, 0, 0.72, 0.74, h).scale.z = 1.4; box(0.08, 0.42, 0.3, 0xd8283a, 0, 0.66, 0.5, h); box(0.42, 0.1, 0.5, 0x3a6ad0, 0, 0.34, -0.05, h);
      for (const e of [-0.18, 0.18]) for (const f of [-0.35, 0.35]) cyl(0.06, 0.05, 0.55, c, e, -0.45, f, h); horses.push(h); }
    add("caballitos", g, (t, dt, b) => { turn.rotation.y += dt * (0.5 + b * 0.5); horses.forEach((h, i) => (h.position.y = 1.4 + (still ? 0 : Math.sin(t * 3 + i * 2) * 0.25))); }, (u) => { const a = turn.rotation.y, x = SPOTS.caballitos[0] + Math.sin(a) * 2.3, z = SPOTS.caballitos[1] + Math.cos(a) * 2.3; return { pos: [x - Math.sin(a + 1.57) * 0.7, 2.7 + Math.sin(u * 40) * 0.2, z - Math.cos(a + 1.57) * 0.7], look: [x + Math.sin(a + 1.57) * 6, 1.8, z + Math.cos(a + 1.57) * 6] }; }, 6.4); }
  /* roller coaster */
  { const g = at("rusa"), pts = [[-4.5, 1, 2], [-2, 6.5, 1], [1, 2, 2.5], [4, 7.5, 0], [4.5, 2.5, -3], [1, 5, -4], [-3, 1.5, -2.5]].map((p) => new T.Vector3(...p));
    const curve = new T.CatmullRomCurve3(pts, true);
    for (const e of [-0.35, 0.35]) g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => p.clone().add(new T.Vector3(0, 0, e))), true), 160, 0.09, 6, true), K.M(0xff3a4a)));
    for (let i = 0; i < 36; i++) { const p = curve.getPointAt(i / 36); cyl(0.07, 0.07, p.y, 0xf4f0ff, p.x, p.y / 2, p.z, g); if (i % 3 === 0) lamp(0.14, lampCols[i % 5], p.x, p.y + 0.4, p.z, g); }
    for (let i = 0; i < 110; i++) { const p = curve.getPointAt(i / 110), q = curve.getPointAt((i / 110 + 0.005) % 1); const tie = box(0.95, 0.07, 0.14, 0xffd23f, p.x, p.y - 0.06, p.z, g); tie.lookAt(q.x + g.position.x, q.y, q.z + g.position.z); }
    const car = grp(g); box(0.9, 0.5, 1.2, 0x3a8ae0, 0, 0.35, 0, car); box(0.9, 0.25, 0.2, 0xffd23f, 0, 0.72, 0.5, car);
    let u0 = 0; const place = (o, u) => { const p = curve.getPointAt(u % 1), q = curve.getPointAt((u + 0.02) % 1); o.position.copy(p); o.lookAt(q.x + g.position.x, q.y, q.z + g.position.z); };
    add("rusa", g, (t, dt, b) => { u0 = (u0 + dt * (0.08 + b * 0.04)) % 1; place(car, u0); }, () => { const p = curve.getPointAt((u0 + 0.975) % 1), q = curve.getPointAt((u0 + 0.07) % 1), [x, z] = SPOTS.rusa; return { pos: [x + p.x, p.y + 1.7, z + p.z], look: [x + q.x, q.y + 0.4, z + q.z] }; }, 8.5); }
  /* ghost train */
  { const g = at("tren");
    box(5.6, 3.6, 2.2, 0x4a2a6a, 0, 1.8, -1.6, g); cyl(1.1, 1.1, 0.2, 0x100818, -1.3, 1.4, -0.45, g).rotation.x = Math.PI / 2; box(2.2, 1.4, 0.2, 0x100818, -1.3, 0.7, -0.45, g);
    for (const e of [-1, 1]) lamp(0.22, 0xb0ff60, e * 0.4 + 1.3, 2.5, -0.45, g); cyl(0, 1.4, 1.6, 0x14101a, 1.3, 4.4, -1.4, g); cyl(1.6, 1.6, 0.1, 0x14101a, 1.3, 3.65, -1.4, g);
    for (let i = 0; i < 12; i++) lamp(0.13, lampCols[i % 5], -2.7 + i * 0.5, 3.75, -0.45, g);
    const rail = new T.Mesh(new T.TorusGeometry(2.3, 0.07, 6, 48), K.M(0x8a8a9a)); rail.rotation.x = Math.PI / 2; rail.position.set(0, 0.1, 0.4); g.add(rail);
    const cars = [0, 1, 2].map((i) => { const c = grp(g); box(0.8, 0.55, 1, [0xd8283a, 0xf0a020, 0x2a9a6a][i], 0, 0.5, 0, c); if (!i) { cyl(0.16, 0.2, 0.5, 0x222030, 0, 1, 0.25, c); lamp(0.16, 0xfff0a0, 0, 0.6, 0.55, c); } return c; });
    let a0 = 0; const put = (c, a) => { c.position.set(Math.sin(a) * 2.3, 0, 0.4 + Math.cos(a) * 2.3); c.rotation.y = a + Math.PI / 2; };
    add("tren", g, (t, dt, b) => { a0 += dt * (0.7 + b * 0.6); cars.forEach((c, i) => put(c, a0 - i * 0.55)); }, (u) => { const a = a0 - 1.4, [x, z] = SPOTS.tren; return { pos: [x + Math.sin(a) * 2.3, 1.7, z + 0.4 + Math.cos(a) * 2.3], look: [x + Math.sin(a + 1.1) * 2.3, 1.1, z + 0.4 + Math.cos(a + 1.1) * 2.3] }; }, 5.2); }
  /* bumper cars */
  { const g = at("coches");
    box(6, 0.25, 4.6, 0x2a3a6a, 0, 0.12, 0, g); for (const e of [-3, 3]) for (const f of [-2.3, 2.3]) cyl(0.09, 0.09, 3, 0xf0c040, e, 1.5, f, g); box(6.4, 0.3, 5, 0xd8283a, 0, 3.15, 0, g);
    for (let i = 0; i < 12; i++) lamp(0.14, lampCols[i % 5], -2.9 + i * 0.53, 2.9, 2.5, g);
    const cars = [0xffd23f, 0x3ac06a, 0xff5a8a, 0x3a8ae0].map((c) => { const o = grp(g); cyl(0.6, 0.68, 0.42, c, 0, 0.48, 0, o).scale.z = 1.25; box(0.7, 0.4, 0.2, c, 0, 0.82, -0.5, o); cyl(0.03, 0.03, 1.8, 0xc0c0d0, 0, 1.5, -0.6, o); return o; });
    let a0 = 0; const where = (i, a) => [Math.sin(a * (1 + i * 0.13) + i * 1.6) * 2, Math.cos(a * (1.3 - i * 0.07) + i * 2.4) * 1.4];
    add("coches", g, (t, dt, b) => { a0 += dt * (0.8 + b * 0.8); cars.forEach((o, i) => { const [x, z] = where(i, a0), [nx, nz] = where(i, a0 + 0.1); o.position.set(x, 0, z); o.rotation.y = Math.atan2(nx - x, nz - z); }); }, (u) => { const [px, pz] = where(0, a0), [nx, nz] = where(0, a0 + 0.35), [x, z] = SPOTS.coches; const dx = nx - px, dz = nz - pz, d = Math.hypot(dx, dz) || 1; return { pos: [x + px - dx / d * 0.6, 2, z + pz - dz / d * 0.6], look: [x + px + dx / d * 3, 0.6, z + pz + dz / d * 3] }; }, 4.4); }
  /* churro stall */
  { const g = at("churros");
    box(4, 1.3, 1.4, 0xb8643a, 0, 0.65, 0, g); for (const e of [-1.9, 1.9]) cyl(0.08, 0.08, 3.2, 0xfff0dc, e, 1.6, -0.5, g); for (let i = 0; i < 8; i++) box(0.55, 0.18, 2, i % 2 ? 0xfff2dc : 0xd8283a, -1.93 + i * 0.55, 3.25, -0.1, g).rotation.x = 0.15;
    for (let i = 0; i < 7; i++) { const c = new T.Mesh(new T.TorusGeometry(0.28, 0.08, 8, 20, Math.PI * 1.6), K.M(0xe8a040)); c.position.set(-1.5 + i * 0.5, 1.45, 0.25); c.rotation.x = -1.2; c.rotation.z = i; g.add(c); }
    cyl(0.5, 0.4, 0.5, 0x3a1a10, 1.3, 1.55, -0.3, g); const steam = [0, 1, 2].map(() => { const s = glow(T, 0xfff4e0, 1.2, 0.3); g.add(s); return s; });
    add("churros", g, (t) => steam.forEach((s, i) => { const u = (t * 0.5 + i / 3) % 1; s.position.set(1.3, 2 + u * 1.6, -0.3); s.material.opacity = 0.35 * (1 - u); }), (u) => { const [x, z] = SPOTS.churros; return { pos: [x + Math.sin(u * 3 - 1.5) * 1.6, 2.5, z + 3.4 - u * 1.2], look: [x, 1.5, z] }; }, 4.4); }
  for (const r of Object.values(rides)) { bake(T, r.g); }

  const people = {
    yo: person(T, K, root, ...FRIENDS.yo, 0x2a9ab0, 0xd8a070, 0x2a1a14, false), lucia: person(T, K, root, ...FRIENDS.lucia, 0xd8283a, 0xe8b890, 0x140c10, true),
    marco: person(T, K, root, ...FRIENDS.marco, 0xf0a020, 0xa8704a, 0x100c10, false), sofia: person(T, K, root, ...FRIENDS.sofia, 0x7a3ac0, 0xc8905a, 0x6a3a1a, true)
  };
  const stars = []; for (let i = 0; i < 300; i++) stars.push((Math.random() - 0.5) * 180, 18 + Math.random() * 60, -60 - Math.random() * 20);
  const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.Float32BufferAttribute(stars, 3)); root.add(new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 0.4, fog: false })));
  function tick(t, dt) { for (const r of Object.values(rides)) r.spin(t, still ? dt * 0.35 : dt, r.boost); }
  return { rides, people, tick };
}
