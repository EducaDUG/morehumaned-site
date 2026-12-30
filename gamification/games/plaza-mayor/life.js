/* The life of the square: market stalls, terraces with tapas, a waiter, a guitarist, a balloon seller, bunting and people
   strolling past. Everything still is merged into a few meshes (bake) so a phone can draw the crowd. Original modelling. */

import { bake } from "../../engine/pl-bake.js?v=1";

export function plazaLife(S, W, still) {
  const T = S.THREE, root = new T.Group(); S.scene.add(root);
  const mats = {}, M = (c) => (mats[c] ||= S.mat(c));
  const mesh = (geo, c, x, y, z, p = root) => { const m = new T.Mesh(geo, typeof c === "number" ? M(c) : c); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
  const box = (w, h, d, c, x, y, z, p) => mesh(new T.BoxGeometry(w, h, d), c, x, y, z, p);
  const cyl = (a, b, h, c, x, y, z, p, n = 12) => mesh(new T.CylinderGeometry(a, b, h, n), c, x, y, z, p);
  const ball = (r, c, x, y, z, p) => mesh(new T.SphereGeometry(r, 10, 8), c, x, y, z, p);
  const group = (x, z, ry = 0, p = root) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); return g; };
  const sign = (text, w, bg, x, y, z, p) => { const c = document.createElement("canvas"); c.width = 512; c.height = 110; const g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, 512, 110); g.strokeStyle = "#ffe9b0"; g.lineWidth = 8; g.strokeRect(8, 8, 496, 94); g.fillStyle = "#fff6dc"; g.font = "700 58px Georgia,serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 256, 58, 470); const s = new T.Mesh(new T.PlaneGeometry(w, (w * 110) / 512), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), side: T.DoubleSide })); s.position.set(x, y, z); p.add(s); return s; };
  const SKIN = [0xf0c29a, 0xe8b088, 0xd99a70, 0xc88a60, 0xa87048], TOP = [0xe0443c, 0x2a8ab0, 0xf2b02a, 0x8a3ac0, 0x3f8a46, 0xf4ead8, 0x2a3a6a, 0xe8722a], HAIR = [0x2a140a, 0x4a2414, 0x8a5a24, 0x140804, 0xb8b8c0];
  let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), pick = (a) => a[(R() * a.length) | 0];
  const someone = (o = {}) => W.person({ skin: pick(SKIN), top: pick(TOP), legs: pick([0x1e2a4a, 0x3a342c, 0x223a5a, 0x5a2a3a]), hair: pick(HAIR), h: 0.95, female: R() < 0.5, ...o });
  const solid = [], spots = [], movers = [], arms = [];

  /* ---------- market stalls ---------- */
  const stall = (x, z, ry, title, colours, goods) => {
    const g = group(x, z, ry);
    box(4.6, 1, 1.5, 0x8a5a30, 0, 0.5, 0, g); box(4.8, 0.12, 1.7, 0xc89a60, 0, 1.06, 0, g);
    for (const px of [-2.3, 2.3]) for (const pz of [-1.1, 0.8]) cyl(0.07, 0.07, 3.5, 0x4a3226, px, 1.75, pz, g, 6);
    for (let i = 0; i < 10; i++) { box(0.5, 0.1, 2.5, colours[i % 2], -2.25 + i * 0.5, 3.62, -0.1, g).rotation.x = 0.24; mesh(new T.ConeGeometry(0.26, 0.4, 4), colours[i % 2], -2.25 + i * 0.5, 3.12, 1.14, g).rotation.x = Math.PI; }
    sign(title, 4.4, "#7a2414", 0, 4.35, 0.2, g);
    goods(g);
    const v = someone({ h: 0.95 }); v.position.set(0, 0, -0.95); g.add(v); arms.push({ a: v.userData.parts[0].arm[1], ph: x, base: -0.8 });
    solid.push({ x, z, r: 2.9 });
  };
  stall(-8, -16.5, 0.18, "JAMONERÍA", [0xb3122b, 0xf4ead8], (g) => {
    for (let i = 0; i < 7; i++) { const hx = -1.8 + i * 0.6; cyl(0.015, 0.015, 0.45, 0x4a3226, hx, 3.0, 0.7, g, 4); const h = ball(0.27, 0x8a2a20, hx, 2.45, 0.7, g); h.scale.set(0.85, 1.6, 0.65); cyl(0.06, 0.08, 0.34, 0xf4ead8, hx, 2.95, 0.7, g, 6); ball(0.16, 0xe8c890, hx, 2.6, 0.86, g).scale.set(1, 1.3, 0.5); }
    for (let i = 0; i < 3; i++) { cyl(0.42, 0.42, 0.28, 0xe8b84a, -1.4 + i * 0.1, 1.27 + i * 0.28, 0, g, 18); }
    box(0.9, 0.2, 0.5, 0x4a3226, 0.6, 1.22, 0.1, g); ball(0.36, 0x9a3a28, 0.6, 1.55, 0.1, g).scale.set(1.8, 0.75, 0.8);
    for (let i = 0; i < 9; i++) ball(0.13, 0xa8201c, 1.5 + (i % 3) * 0.24, 1.22 + Math.floor(i / 3) * 0.12, 0.35 - Math.floor(i / 3) * 0.2, g).scale.x = 1.7;
  });
  stall(8, -16.5, -0.18, "CHURROS", [0x2a6ab0, 0xf4ead8], (g) => {
    for (let k = 0; k < 3; k++) { cyl(0.3, 0.14, 0.5, 0xf4ead8, -1.6 + k * 0.8, 1.37, 0.2, g); for (let i = 0; i < 7; i++) { const c = cyl(0.05, 0.05, 0.75, 0xd89a40, -1.6 + k * 0.8 + Math.sin(i * 2) * 0.15, 1.8, 0.2 + Math.cos(i * 2) * 0.15, g, 6); c.rotation.set(Math.cos(i * 2) * 0.28, 0, -Math.sin(i * 2) * 0.28); } }
    for (let i = 0; i < 4; i++) { cyl(0.16, 0.13, 0.28, 0xffffff, 0.9 + i * 0.4, 1.27, 0.35, g); cyl(0.13, 0.13, 0.04, 0x3a1a0c, 0.9 + i * 0.4, 1.42, 0.35, g); }
    cyl(0.55, 0.45, 0.5, 0x3a3a44, 1.4, 1.37, -0.3, g, 18); cyl(0.5, 0.5, 0.05, 0xc87a1a, 1.4, 1.63, -0.3, g, 18);
  });
  stall(20.5, 4, -Math.PI / 2, "FRUTERÍA", [0x2e7d32, 0xf4ead8], (g) => {
    const F = [0xf58a1f, 0xd82a20, 0xf2d024, 0x6ab02a, 0x7a2a7a];
    for (let k = 0; k < 5; k++) { box(0.84, 0.25, 1.2, 0x6a4a2a, -1.8 + k * 0.9, 1.24, 0.1, g).rotation.x = 0.25; for (let i = 0; i < 12; i++) ball(0.15, F[k], -2.05 + k * 0.9 + (i % 3) * 0.26, 1.46 - Math.floor(i / 3) * 0.06, -0.25 + Math.floor(i / 3) * 0.25, g); }
    for (let i = 0; i < 4; i++) ball(0.42, 0x2f7a2a, -2.6 + i * 0.3, 0.4, 1.1 + (i % 2) * 0.4, g).scale.x = 1.25;
  });
  stall(-20.5, -3, Math.PI / 2, "HELADOS", [0xd85a9a, 0xfff2e0], (g) => {
    const F = [0xf8e4b0, 0x8a4a24, 0xf080a0, 0x9ad08a, 0xf5a030];
    for (let k = 0; k < 5; k++) { box(0.76, 0.3, 0.9, 0xc8d0d8, -1.7 + k * 0.85, 1.27, 0, g); for (let i = 0; i < 4; i++) ball(0.2, F[k], -1.88 + k * 0.85 + (i % 2) * 0.34, 1.48, -0.2 + Math.floor(i / 2) * 0.4, g); }
    for (const [px, c] of [[-2.7, F[2]], [2.7, F[3]]]) { mesh(new T.ConeGeometry(0.45, 1.3, 14), 0xd8a050, px, 0.9, 0.9, g).rotation.x = Math.PI; ball(0.5, c, px, 1.75, 0.9, g); ball(0.34, F[0], px, 2.25, 0.9, g); }
  });
  spots.push({ x: -8, z: -13.5, icon: "🍖", es: "El jamón", en: "ham" }, { x: 8, z: -13.5, icon: "🥨", es: "Los churros con chocolate", en: "churros with chocolate" }, { x: 18, z: 4, icon: "🍊", es: "Las naranjas", en: "oranges" }, { x: -18, z: -3, icon: "🍨", es: "El helado", en: "ice cream" });

  /* ---------- terraces: friends sitting over tapas ---------- */
  const seated = (g, x, ry) => { const p = someone({ h: 0.86 }); p.position.set(x, -0.12, 0); p.rotation.y = ry; g.add(p); const q = p.userData.parts[0]; q.leg.forEach((l) => (l.rotation.x = -1.5)); q.arm.forEach((a) => (a.rotation.x = -0.75)); q.head.rotation.y = (R() - 0.5) * 0.7; if (R() < 0.6) arms.push({ a: q.arm[1], ph: R() * 6, base: -1.1 }); return p; };
  const food = (g) => {
    cyl(0.95, 0.95, 0.05, 0xc8202a, 0, 1.13, 0, g, 20); cyl(0.66, 0.66, 0.06, 0xf4ead8, 0, 1.14, 0, g, 20);
    cyl(0.26, 0.26, 0.04, 0xffffff, -0.3, 1.19, -0.25, g); cyl(0.19, 0.19, 0.12, 0xf2c040, -0.3, 1.26, -0.25, g);
    cyl(0.2, 0.15, 0.1, 0x8a5a30, 0.32, 1.22, -0.28, g); for (let i = 0; i < 6; i++) ball(0.055, 0x6a8a20, 0.32 + Math.sin(i) * 0.09, 1.3, -0.28 + Math.cos(i) * 0.09, g);
    cyl(0.28, 0.28, 0.03, 0xffffff, 0.05, 1.19, 0.32, g); for (let i = 0; i < 5; i++) box(0.3, 0.03, 0.09, i % 2 ? 0x9a2a24 : 0xd86a5a, 0.05, 1.23, 0.2 + i * 0.06, g).rotation.y = i * 0.5;
    for (const [px, c] of [[-0.55, 0xd8701a], [0.58, 0x8a1020]]) { cyl(0.1, 0.07, 0.3, c, px, 1.31, 0.15, g); cyl(0.11, 0.1, 0.05, 0xf4f8ff, px, 1.48, 0.15, g); }
  };
  const TABLES = [[-19, -16], [-19, -8], [19, -14], [19, 12], [-19, 14], [14, 19], [-12, 20], [20, -2]];
  TABLES.forEach(([x, z], i) => { const g = group(x, z); food(g); if (i % 4 !== 3) seated(g, -1.4, Math.PI / 2); seated(g, 1.4, -Math.PI / 2); solid.push({ x, z, r: 2 }); });
  for (const [x, z, c] of [[-16, 19.5, 0x2a8ab0], [10.5, 20.5, 0xe0443c], [19.5, 17, 0xf2b02a], [-7.5, 10, 0x3f8a46], [10.5, 12.5, 0x2a8ab0], [-6.5, -8.5, 0xe0443c]]) {
    const g = group(x, z); cyl(0.9, 0.9, 0.1, 0xf4ead8, 0, 1.05, 0, g, 18); cyl(0.08, 0.2, 2.9, 0x2a2420, 0, 1.45, 0, g, 8); mesh(new T.ConeGeometry(2, 0.8, 10), c, 0, 3.1, 0, g);
    for (const s of [-1.4, 1.4]) { box(0.7, 0.1, 0.7, 0x8a5a30, s, 0.65, 0, g); box(0.1, 0.9, 0.7, 0x8a5a30, s * 1.24, 1.1, 0, g); box(0.5, 0.6, 0.5, 0x5a3a20, s, 0.3, 0, g); }
    food(g); seated(g, -1.4, Math.PI / 2); seated(g, 1.4, -Math.PI / 2); solid.push({ x, z, r: 2 });
  }
  for (const [x, z, ry, t] of [[-21.5, -12, Math.PI / 2, "BAR · TAPAS"], [-15.5, 22, Math.PI, "CAFÉ PLAZA"], [21.5, -8, -Math.PI / 2, "TAPAS · PINCHOS"]]) { const g = group(x, z, ry); cyl(0.07, 0.07, 3.2, 0x2a2420, -1.4, 1.6, 0, g, 6); cyl(0.07, 0.07, 3.2, 0x2a2420, 1.4, 1.6, 0, g, 6); sign(t, 3.6, "#14285a", 0, 3.3, 0.05, g); }
  spots.push({ x: -17, z: -12, icon: "🫒", es: "Las tapas y las aceitunas", en: "tapas and olives" }, { x: -15, z: 17, icon: "🥘", es: "La tortilla", en: "Spanish omelette" });

  /* ---------- a guitarist and a balloon seller ---------- */
  const notes = [];
  { const g = group(16, -4, -1.2), p = someone({ top: 0x1c1418, legs: 0x1c1418, hat: true, female: false, h: 1 }); g.add(p); const q = p.userData.parts[0]; q.arm[0].rotation.set(-0.9, 0, 0.5); arms.push({ a: q.arm[1], ph: 0, base: -0.7, fast: true }); q.arm[1].rotation.z = -0.4;
    ball(0.4, 0xb8682a, 0.1, 1.35, 0.55, g).scale.set(1, 1.25, 0.4); ball(0.3, 0xb8682a, -0.2, 1.65, 0.55, g).scale.set(1, 1.1, 0.4); ball(0.12, 0x2a1408, 0.05, 1.42, 0.72, g).scale.z = 0.3; box(0.1, 1.1, 0.08, 0x4a2a14, -0.62, 2.05, 0.55, g).rotation.z = 0.85; box(0.6, 0.15, 0.4, 0x3a2a20, 0.9, 0.08, 0.9, g);
    for (let i = 0; i < 4; i++) { const n = S.label("♪", { h: 0.7, color: "#7a2414", bg: "rgba(255,246,224,0)" }); g.add(n); notes.push(n); }
    solid.push({ x: 16, z: -4, r: 1.2 }); spots.push({ x: 15, z: -3, icon: "🎸", es: "La guitarra", en: "guitar" }); }
  const balloons = new T.Group(); balloons.position.set(-6, 0, 18.5); root.add(balloons);
  { const g = group(-6, 18.5, Math.PI); g.add(someone({ h: 1 })); for (let i = 0; i < 9; i++) { const x = Math.sin(i * 2.4) * 0.6, y = 4.1 + (i % 3) * 0.45, z = Math.cos(i * 2.4) * 0.5; ball(0.36, TOP[i % 5], x + 0.5, y, z, balloons).scale.y = 1.25; box(0.015, y - 1.8, 0.015, 0xf4ead8, (x + 0.5) * 0.8 + 0.1, (y + 1.6) / 2, z * 0.5, balloons); }
    spots.push({ x: -6, z: 16.5, icon: "🎈", es: "Los globos", en: "balloons" }); }

  /* ---------- bunting and strings of lights across the square ---------- */
  const bunt = group(0, 0), bulbs = new T.MeshStandardMaterial({ color: 0xfff0c0, emissive: 0xffc860, emissiveIntensity: 0.6 });
  for (const [a, b] of [[[-15, -15], [15, -15]], [[-15, 15], [15, 15]], [[-15, -15], [-15, 15]], [[15, -15], [15, 15]]]) for (let i = 1; i < 30; i++) { const k = i / 30, x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k, y = 9 - Math.sin(k * Math.PI) * 1.2; box(a[0] === b[0] ? 0.03 : 1.02, 0.03, a[0] === b[0] ? 1.02 : 0.03, 0x4a3226, x, y, z, bunt); if (i % 3) { const f = mesh(new T.ConeGeometry(0.26, 0.55, 3), [0xb3122b, 0xf1bf00][i % 2], x, y - 0.3, z, bunt); f.rotation.set(Math.PI, a[0] === b[0] ? Math.PI / 2 : 0, 0); } else ball(0.13, bulbs, x, y - 0.14, z, bunt); }

  /* ---------- people strolling past, a waiter and a dog ---------- */
  const stroll = (path, speed, o, extra) => { const p = someone(o); root.add(p); extra?.(p); movers.push({ p, path, speed, i: 0, k: R() }); return p; };
  const loop = (r, cw) => { const c = [[-r, -r], [r, -r], [r, r], [-r, r]]; return cw ? c : c.reverse(); };
  for (let i = 0; i < 5; i++) stroll(loop(16.5, i % 2), 1.4 + R() * 0.8, { h: i === 3 ? 0.68 : 0.95 }).userData.start = i;
  for (const path of [[[-21, -11], [-21, 11]], [[21, 9], [21, -11]], [[-10, 16], [13, 16]], [[10, -16], [-8, -16]], [[-4, -22], [17, -22]]]) stroll(path, 1.2 + R(), {});
  stroll(path2(), 2.2, { top: 0xffffff, legs: 0x14101a, female: false, h: 1 }, (p) => { cyl(0.45, 0.45, 0.05, 0xc0c8d0, 0.75, 1.9, 0.35, p, 18); for (const [x, z, c] of [[-0.15, 0, 0xd8701a], [0.15, 0.15, 0x8a1020], [0.05, -0.18, 0xf4ead8]]) cyl(0.09, 0.07, 0.3, c, 0.75 + x, 2.08, 0.35 + z, p, 8); box(0.5, 0.75, 0.05, 0x14101a, 0, 1.25, 0.42, p); });
  function path2() { return [[-17, -14], [-17, 12], [-14, 17], [-17, 12]]; }
  stroll([[-14, 12], [14, 13], [15, 8], [-13, 14]], 1.6, {}, (p) => { const d = new T.Group(); d.position.set(1.1, 0, 0.3); p.add(d); box(0.36, 0.36, 0.8, 0xc89050, 0, 0.45, 0, d); ball(0.23, 0xc89050, 0, 0.75, 0.45, d); ball(0.07, 0x2a140a, 0, 0.72, 0.68, d); for (const x of [-0.12, 0.12]) { box(0.08, 0.2, 0.06, 0x8a5a30, x * 1.4, 0.95, 0.42, d); for (const z of [-0.28, 0.28]) box(0.1, 0.3, 0.1, 0xc89050, x, 0.15, z, d); } box(0.08, 0.08, 0.35, 0xc89050, 0, 0.7, -0.52, d).rotation.x = -0.7; });
  movers.forEach((m) => { const n = m.path.length; m.i = Math.floor((m.p.userData.start ?? m.k * n) % n); const a = m.path[m.i], b = m.path[(m.i + 1) % n]; m.p.position.set(a[0] + (b[0] - a[0]) * m.k, 0, a[1] + (b[1] - a[1]) * m.k); });

  bake(T, root); bake(T, W.root);

  const tick = (t, dt, me) => {
    for (const m of movers) {
      const b = m.path[(m.i + 1) % m.path.length], dx = b[0] - m.p.position.x, dz = b[1] - m.p.position.z, d = Math.hypot(dx, dz);
      const blocked = me && Math.hypot(me.x - m.p.position.x, me.z - m.p.position.z) < 1.3;
      if (d < 0.25) m.i = (m.i + 1) % m.path.length;
      else if (!still && !blocked) { m.p.position.x += (dx / d) * m.speed * dt; m.p.position.z += (dz / d) * m.speed * dt; m.p.rotation.y = Math.atan2(dx, dz); }
      m.p.userData.pose(t * 0.75 + m.speed, !still && !blocked, false);
    }
    if (still) return;
    for (const q of arms) q.a.rotation.x = q.base + Math.sin(t * (q.fast ? 11 : 1.7) + q.ph) * (q.fast ? 0.22 : 0.45);
    notes.forEach((n, i) => { const k = (t * 0.45 + i / 4) % 1; n.position.set(Math.sin(k * 7 + i) * 0.7, 2.6 + k * 2.6, 0.6); n.material.opacity = 1 - k; });
    balloons.rotation.z = Math.sin(t * 0.9) * 0.03;
  };
  /* keep the player from walking through counters and tables */
  const push = (p) => { for (const s of solid) { const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz); if (d < s.r && d > 0.001) { p.x = s.x + (dx / d) * s.r; p.z = s.z + (dz / d) * s.r; } } };
  return { tick, push, spots };
}
