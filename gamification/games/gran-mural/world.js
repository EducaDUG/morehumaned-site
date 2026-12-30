/* Mexico City for El gran mural: a long painted wall with a hanging scaffold, and behind the painter a wide avenue,
   a domed palace, a tall tower, two volcanoes, jacarandas, papel picado, taxis, vendors and neighbours.
   The city starts grey and takes its colour back as paintings come alive: bloom(0..1). */
export const PANELS = 5, GAP = 13, PY = 7.6; /* panel spacing and centre height */
export const panelX = (i) => (i - (PANELS - 1) / 2) * GAP;

export function muralWorld(S, still) {
  const T = S.THREE, scene = S.scene, city = new T.Group(); scene.add(city);
  const rnd = (() => { let s = 41; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })(), pick = (a) => a[(rnd() * a.length) | 0];
  /* every city colour is remembered, so it can start grey */
  const mats = new Map();
  const M = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) { const m = new T.MeshStandardMaterial({ color: c, roughness: 0.8, ...o }); const full = m.color.clone(), l = full.r * 0.3 + full.g * 0.55 + full.b * 0.15; m.userData = { full, grey: new T.Color(l, l, l * 1.06) }; mats.set(k, m); } return mats.get(k); };
  const add = (geo, c, x, y, z, p = city, o) => { const m = new T.Mesh(geo, M(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const geos = new Map(), G_ = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
  const box = (w, h, d, c, x, y, z, p, o) => add(G_(`b${w},${h},${d}`, () => new T.BoxGeometry(w, h, d)), c, x, y, z, p, o);
  const ball = (r, c, x, y, z, p, o) => add(G_(`s${r}`, () => new T.SphereGeometry(r, 14, 10)), c, x, y, z, p, o);
  const cyl = (a, b, h, c, x, y, z, p, o, s = 14) => add(G_(`c${a},${b},${h},${s}`, () => new T.CylinderGeometry(a, b, h, s)), c, x, y, z, p, o);
  const cone = (r, h, c, x, y, z, p, s = 12) => add(G_(`k${r},${h},${s}`, () => new T.ConeGeometry(r, h, s)), c, x, y, z, p);
  const grp = (x = 0, y = 0, z = 0, p = city) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const ticks = [];

  /* ---------- sky ---------- */
  const sky = new T.Mesh(new T.SphereGeometry(400, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { k: { value: 0 } },
    vertexShader: "varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "uniform float k; varying float h; void main(){ vec3 top = mix(vec3(.45,.47,.55), vec3(.12,.42,.86), k); vec3 hor = mix(vec3(.72,.72,.74), vec3(1.0,.80,.58), k); gl_FragColor = vec4(mix(hor, top, smoothstep(0.0,.5,h)), 1.0); }" }));
  scene.add(sky); scene.fog = new T.Fog(0xb8b8bc, 90, 330);
  const clouds = grp(0, 0, 0, scene); for (let i = 0; i < 16; i++) { const c = grp((rnd() - 0.5) * 320, 38 + rnd() * 40, (rnd() - 0.5) * 320, clouds); for (let k = 0; k < 5; k++) { const b = new T.Mesh(G_("cl", () => new T.SphereGeometry(4, 10, 8)), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, fog: false })); b.position.set(k * 3.6 - 7, rnd() * 1.5, rnd() * 3); b.scale.setScalar(0.6 + rnd() * 0.7); b.scale.y *= 0.55; c.add(b); } }

  /* ---------- ground: avenue, pavements, tiles ---------- */
  box(520, 0.4, 520, 0x9a8a72, 0, -0.3, 0); box(260, 0.1, 11, 0x46424c, 0, -0.02, 14);
  for (let x = -128; x <= 128; x += 6) box(2.6, 0.02, 0.3, 0xf2d24a, x, 0.05, 14);
  for (const z of [5, 23]) { box(260, 0.2, 7, 0xd8b48a, 0, 0.02, z); for (let x = -90; x <= 90; x += 2.4) box(1.1, 0.02, 1.1, ((x / 2.4) | 0) % 2 ? 0xc8563a : 0x2f8a8a, x, 0.14, z + 2.2); }

  /* ---------- the long wall building (the mural goes on it) ---------- */
  const W0 = GAP * PANELS + 6;
  box(W0, 14.6, 4, 0xe9ddc4, 0, 7.3, -2.2); box(W0 + 1, 0.7, 4.8, 0xc2452f, 0, 14.9, -2.2); box(W0 + 0.6, 1.3, 4.4, 0x8a4a34, 0, 0.65, -2.2);
  const balc = [];
  for (let i = 0; i < PANELS; i++) {
    const x = panelX(i);
    for (const s of [-1, 1]) box(0.34, 9.3, 0.5, 0xb8763a, x + s * 4.35, PY, -0.1); box(9.1, 0.34, 0.5, 0xb8763a, x, PY + 4.5, -0.1); box(9.1, 0.34, 0.6, 0xb8763a, x, PY - 4.5, -0.1);
    for (const s of [-1, 1]) ball(0.3, 0xf0c04a, x + s * 4.35, PY + 4.5, 0.15, city, { metalness: 0.6 });
    /* a balcony with flower pots between panels, where neighbours lean out */
    if (i < PANELS - 1) { const bx = x + GAP / 2; for (const y of [3.6, 10]) { box(2.2, 2.6, 0.2, 0x2c4a66, bx, y + 1.4, -0.15); cyl(1.1, 1.1, 0.2, 0x2c4a66, bx, y + 2.7, -0.15, city, {}, 24).rotation.x = Math.PI / 2; box(3, 0.22, 1.3, 0x6a5a52, bx, y, 0.5); for (let k = -1.35; k <= 1.4; k += 0.45) box(0.08, 0.9, 0.08, 0x2a2228, bx + k, y + 0.55, 1.1); box(3, 0.1, 0.12, 0x2a2228, bx, y + 1.02, 1.1); for (const s of [-1, 1]) { cyl(0.28, 0.2, 0.4, 0xc8643a, bx + s * 1.1, y + 0.3, 0.8); for (let f = 0; f < 6; f++) ball(0.14, pick([0xff5a7a, 0xffb03a, 0xf0e04a]), bx + s * 1.1 + (rnd() - 0.5) * 0.5, y + 0.6 + rnd() * 0.3, 0.8 + (rnd() - 0.5) * 0.3); } } balc.push([bx, 10]); }
  }
  /* roof life: water tanks, washing lines, cacti */
  for (let x = -W0 / 2 + 3; x < W0 / 2; x += 5.5) { const k = rnd(); if (k < 0.33) { cyl(0.8, 0.8, 1.5, 0x2a2a34, x, 16, -2.6); ball(0.8, 0x2a2a34, x, 16.75, -2.6).scale.y = 0.4; } else if (k < 0.66) { for (let j = 0; j < 4; j++) box(0.7, 0.9, 0.06, pick([0xff6a5a, 0x4ac0ff, 0xffd84a, 0xffffff]), x + j * 0.85 - 1.3, 15.9, -1.4); box(4, 0.04, 0.04, 0x333333, x, 16.4, -1.4); } else { cyl(0.3, 0.3, 1.8, 0x3f8a4a, x, 16.1, -2); cyl(0.18, 0.18, 0.9, 0x3f8a4a, x + 0.45, 16.3, -2); ball(0.18, 0xff5a8a, x, 17.1, -2); cyl(0.5, 0.38, 0.5, 0xc8643a, x, 15.45, -2); } }

  /* ---------- houses in every colour, both ends and across the avenue ---------- */
  const HUE = [0xf06a4a, 0x2fa8b8, 0xf2b030, 0xe05a92, 0x6ab04a, 0x6a78d8, 0xf08a2a, 0x9a5ac0];
  const house = (x, z, w, h, face) => { const g = grp(x, 0, z); g.rotation.y = face; box(w, h, 5, pick(HUE), 0, h / 2, 0, g); box(w + 0.4, 0.45, 5.4, 0xfff0d0, 0, h + 0.2, 0, g); box(1.3, 2.3, 0.2, pick([0x5a3420, 0x1f4a6a, 0x6a2a3a]), -w / 2 + 1.4, 1.15, 2.55, g);
    for (let y = 3.6; y < h - 1; y += 2.8) for (let k = -w / 2 + 1.5; k < w / 2 - 0.8; k += 2.2) { box(1.3, 1.6, 0.12, 0xfff0d0, k, y, 2.55, g); box(1, 1.3, 0.14, 0x35506a, k, y, 2.57, g, { roughness: 0.25 }); box(1.5, 0.18, 0.5, 0x8a5a3a, k, y - 0.9, 2.65, g); if (rnd() < 0.6) for (let f = 0; f < 4; f++) ball(0.13, pick([0xff4a6a, 0xffc03a, 0x4fae4a]), k - 0.4 + f * 0.26, y - 0.72, 2.75, g); }
    if (w > 6) { box(3, 0.16, 1.4, pick(HUE), w / 2 - 2.2, 2.7, 3, g).rotation.x = 0.25; for (let k = 0; k < 8; k++) ball(0.2, pick([0xff8a2a, 0xf0d23a, 0x5ab04a, 0xd8323a]), w / 2 - 3.2 + (k % 4) * 0.6, 1 + Math.floor(k / 4) * 0.3, 3.1, g); box(2.8, 0.9, 1, 0x8a5a30, w / 2 - 2.2, 0.45, 3, g); } };
  for (const side of [-1, 1]) { let x = side * (W0 / 2 + 6); for (let i = 0; i < 6; i++) { const w = 7 + rnd() * 3; house(x + side * w / 2 - side * 3, -1.8, w, 7 + rnd() * 7, 0); x += side * (w + 0.4); } }
  for (let x = -95; x <= 95; ) { const w = 7 + rnd() * 4; if (Math.abs(x + w / 2) > 17) house(x + w / 2, 29.5, w, 6 + rnd() * 6, Math.PI); x += w + 0.5; }
  for (let i = 0; i < 90; i++) { const x = (rnd() - 0.5) * 230, z = pick([-1, 1]) > 0 ? 45 + rnd() * 60 : -18 - rnd() * 60, h = 4 + rnd() * 9; if (Math.abs(x) < 24 && z > 0 && z < 80) continue; box(6, h, 6, pick(HUE), x, h / 2, z); box(6.3, 0.4, 6.3, 0xfff0d0, x, h + 0.2, z); }

  /* ---------- the palace of fine arts: white stone, orange and gold domes ---------- */
  { const g = grp(0, 0, 48); g.rotation.y = Math.PI; box(30, 9, 12, 0xf4eee2, 0, 4.5, 0, g); box(31, 0.8, 13, 0xd8ccb4, 0, 9.3, 0, g); for (let k = -13; k <= 13; k += 2.6) { cyl(0.42, 0.5, 6.4, 0xfffaf0, k, 4.2, 6.4, g); box(1.2, 0.4, 1.2, 0xd8ccb4, k, 7.6, 6.4, g); box(1.3, 3.2, 0.2, 0x35506a, k + 1.3, 3.2, 6.05, g); }
    cyl(6, 6.4, 2.4, 0xf4eee2, 0, 10.8, 0, g, {}, 24); const dome = add(new T.SphereGeometry(6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), 0xf09028, 0, 12, 0, g, { metalness: 0.45, roughness: 0.3 }); dome.scale.y = 0.95;
    for (let i = 0; i < 12; i++) { const r = add(new T.TorusGeometry(6.02, 0.13, 6, 30, Math.PI), 0xf6d060, 0, 12, 0, g, { metalness: 0.7, roughness: 0.3 }); r.rotation.y = (i / 12) * Math.PI; r.scale.y = 0.95; }
    cyl(1, 1.3, 1.6, 0xf6d060, 0, 18, 0, g, { metalness: 0.7 }); ball(0.7, 0xf6d060, 0, 19.3, 0, g, { metalness: 0.7 }); cone(0.3, 1.6, 0xf6d060, 0, 20.4, 0, g);
    for (const s of [-1, 1]) { add(new T.SphereGeometry(3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0xe8b838, s * 10.5, 9.6, 0, g, { metalness: 0.5, roughness: 0.3 }); ball(0.4, 0xf6d060, s * 10.5, 12.9, 0, g, { metalness: 0.7 }); }
    for (let k = -4; k <= 4; k += 1) box(15 - Math.abs(k), 0.22, 0.5, 0xd8ccb4, 0, 0.1, 8, g); }
  /* a tall tower of glass with an aerial */
  { const g = grp(36, 0, 58); let y = 0; for (const [w, h] of [[9, 14], [7.6, 9], [6, 7], [4, 5]]) { box(w, h, w, 0x4a80a8, 0, y + h / 2, 0, g, { metalness: 0.5, roughness: 0.2 }); for (let k = 1.4; k < h; k += 1.6) box(w + 0.1, 0.18, w + 0.1, 0xd8e8f0, 0, y + k, 0, g); y += h; box(w + 0.3, 0.4, w + 0.3, 0xf0f4f8, 0, y, 0, g); } cyl(0.15, 0.3, 9, 0xc03a3a, 0, y + 4.5, 0, g); }
  /* a golden angel on a column */
  { const g = grp(-32, 0, 40); cyl(3, 3.6, 1.6, 0xd8ccb4, 0, 0.8, 0, g); cyl(0.7, 0.95, 16, 0xe8dcc4, 0, 9.6, 0, g); box(2.2, 0.6, 2.2, 0xd8ccb4, 0, 17.8, 0, g); const gm = { metalness: 0.75, roughness: 0.25 }; cone(0.8, 2, 0xf6c040, 0, 19.1, 0, g); ball(0.38, 0xf6c040, 0, 20.4, 0, g, gm); for (const s of [-1, 1]) { const w = box(2, 0.7, 0.12, 0xf6c040, s * 1.2, 19.9, 0, g, gm); w.rotation.z = s * 0.55; } add(new T.TorusGeometry(0.5, 0.09, 8, 20), 0xf6c040, 0.9, 20.8, 0, g, gm); }
  /* volcanoes with snow, and low hills */
  for (const [x, z, h, r, smoke] of [[-90, -190, 72, 78, true], [70, -210, 58, 105, false], [190, 120, 45, 90, false], [-200, 90, 40, 95, false]]) {
    cyl(r * 0.09, r, h, 0x5a6a92, x, h / 2 - 3, z, city, {}, 26); cyl(r * 0.09 + 0.4, r * 0.32, h * 0.26, 0xf6f8ff, x, h * 0.87 - 3, z, city, {}, 26);
    if (smoke) { const puffs = [0, 1, 2, 3, 4].map(() => ball(5, 0xf0f0f4, x, h, z, city, { transparent: true, opacity: 0.7 })); ticks.push((t) => puffs.forEach((p, i) => { const k = (t * 0.06 + i / 5) % 1; p.position.set(x + k * 30, h - 2 + k * 24, z); p.scale.setScalar(0.4 + k * 1.5); })); }
  }
  /* jacaranda trees */
  const jac = (x, z, s = 1) => { const g = grp(x, 0, z); g.scale.setScalar(s); cyl(0.22, 0.4, 3, 0x6a4a34, 0, 1.5, 0, g); for (const k of [-1, 1]) cyl(0.1, 0.16, 1.6, 0x6a4a34, k * 0.55, 3.3, 0, g).rotation.z = -k * 0.75; for (let i = 0; i < 13; i++) ball(1, pick([0x9a6ad8, 0xb084e8, 0x8456c4, 0xc49af0]), (rnd() - 0.5) * 3.4, 3.9 + rnd() * 2, (rnd() - 0.5) * 2.6, g).scale.setScalar(0.65 + rnd() * 0.5); for (let i = 0; i < 16; i++) ball(0.09, 0xb084e8, (rnd() - 0.5) * 4, 0.12, (rnd() - 0.5) * 4, g); };
  for (let x = -84; x <= 84; x += 12) { jac(x + 2, 22.5, 0.95 + rnd() * 0.25); if (Math.abs(x) > 50) jac(x, 5.5, 1); }
  /* papel picado across the avenue */
  { const flags = [], fg = new T.PlaneGeometry(0.85, 0.7);
    for (let x = -42; x <= 42; x += 12) for (let i = 0; i < 16; i++) { const k = i / 15, z = 3 + k * 23, y = 17.2 - Math.sin(k * Math.PI) * 1.6; const f = add(fg, pick([0xff3a78, 0xffb81e, 0x28c0c8, 0x7a4ae0, 0x52c23a, 0xff6a1e]), x + k * 3, y, z, city, { side: T.DoubleSide }); f.rotation.y = Math.PI / 2; f.castShadow = false; flags.push(f); }
    ticks.push((t) => flags.forEach((f, i) => (f.rotation.z = Math.sin(t * 2.4 + i) * 0.18))); }
  /* people */
  const person = (x, y, z, { top = pick(HUE), skin = pick([0xc88a5a, 0xd9a06c, 0xa86a42, 0xe8b488]), hair = pick([0x1a0e08, 0x3a2010, 0x5a3418]), hat = false, s = 1, p = city } = {}) => {
    const g = grp(x, y, z, p); g.scale.setScalar(s); const legs = [-1, 1].map((k) => { const l = grp(k * 0.2, 0.85, 0, g); cyl(0.14, 0.12, 0.85, 0x2a3050, 0, -0.42, 0, l); box(0.22, 0.14, 0.34, 0x241a14, 0, -0.84, 0.06, l); return l; });
    cyl(0.3, 0.42, 0.85, top, 0, 1.28, 0, g); ball(0.3, top, 0, 1.66, 0, g); ball(0.33, skin, 0, 2.1, 0, g); ball(0.34, hair, 0, 2.2, -0.06, g).scale.set(1, 0.85, 1);
    for (const k of [-1, 1]) { ball(0.045, 0x1a1014, k * 0.12, 2.14, 0.3, g); }
    add(G_("smile", () => new T.TorusGeometry(0.09, 0.018, 6, 12, Math.PI)), 0x6a2a2a, 0, 2.0, 0.31, g).rotation.z = Math.PI;
    const arms = [-1, 1].map((k) => { const a = grp(k * 0.42, 1.65, 0, g); cyl(0.09, 0.08, 0.7, top, k * 0.05, -0.32, 0, a); ball(0.11, skin, k * 0.07, -0.7, 0, a); return a; });
    if (hat) { cyl(0.75, 0.75, 0.07, 0xe8c070, 0, 2.38, 0, g, {}, 20); cyl(0.24, 0.34, 0.4, 0xe8c070, 0, 2.58, 0, g); add(G_("band", () => new T.TorusGeometry(0.33, 0.04, 6, 20)), 0xc8323a, 0, 2.43, 0, g).rotation.x = Math.PI / 2; }
    g.userData = { legs, arms, walk: (t, sp) => { legs[0].rotation.x = Math.sin(t * sp) * 0.5; legs[1].rotation.x = -legs[0].rotation.x; arms[0].rotation.x = -legs[0].rotation.x * 0.7; arms[1].rotation.x = legs[0].rotation.x * 0.7; }, wave: (t, on) => { arms[1].rotation.z = on ? 2.5 + Math.sin(t * 9) * 0.35 : 0; } };
    return g;
  };
  const walkers = []; for (let i = 0; i < 16; i++) { const near = i % 2, p = person((rnd() - 0.5) * 100, 0.12, near ? 5 + rnd() * 2.5 : 20 + rnd() * 3, { hat: rnd() < 0.25, s: 0.9 + rnd() * 0.2 }); walkers.push({ p, v: (rnd() < 0.5 ? -1 : 1) * (1.2 + rnd()) }); }
  /* organ grinder, balloon seller, corn cart */
  { const g = person(-15, 0.12, 6.5, { top: 0x8a7a50, hat: true }); g.rotation.y = 0.2; box(1.1, 0.9, 0.6, 0x7a3a24, -15, 1.1, 7.2); cyl(0.06, 0.06, 0.9, 0x3a2418, -15, 0.45, 7.2); box(1.15, 0.12, 0.65, 0xf0c04a, -15, 1.6, 7.2); }
  { person(6, 0.12, 6, { top: 0x2a8ab0 }); const bs = []; for (let i = 0; i < 16; i++) { const b = ball(0.42, pick([0xff4a5a, 0xffc81e, 0x3ac0ff, 0x6ad04a, 0xc05ae0]), 6.6 + (rnd() - 0.5) * 1.6, 3.6 + rnd() * 1.8, 6 + (rnd() - 0.5), city, { roughness: 0.2 }); b.scale.y = 1.15; bs.push([b, b.position.y]); } cyl(0.03, 0.03, 2.6, 0xeeeeee, 6.6, 2.2, 6); ticks.push((t) => bs.forEach(([b, y], i) => (b.position.y = y + Math.sin(t * 1.5 + i) * 0.12))); }
  { const g = grp(19.5, 0, 7); box(2.4, 1, 1.1, 0x2a9a8a, 0, 1, 0, g); for (const k of [-0.9, 0.9]) { const w = cyl(0.45, 0.45, 0.14, 0x241a14, k, 0.45, 0.62, g); w.rotation.x = Math.PI / 2; } cone(1.7, 0.8, 0xe0443c, 0, 3.3, 0, g, 10); cyl(0.05, 0.05, 2, 0xdddddd, 0, 2.3, 0, g); for (let i = 0; i < 7; i++) { cyl(0.11, 0.11, 0.55, 0xf6d23a, -0.9 + i * 0.3, 1.7, 0.2, g).rotation.x = 0.5; } person(19.5, 0.12, 8.4, { top: 0xffffff }).rotation.y = Math.PI; }
  /* pink and white taxis, buses and bicycles on the avenue */
  const cars = [];
  for (let i = 0; i < 9; i++) { const dir = i % 2 ? 1 : -1, bus = i % 5 === 4, g = grp((i / 9) * 190 - 95, 0, 14 + dir * 2.4), col = bus ? 0xe0342c : 0xf0f0f4, len = bus ? 7 : 3.4;
    box(len, bus ? 2.1 : 0.8, 1.9, col, 0, bus ? 1.55 : 0.75, 0, g); if (!bus) { box(len * 0.6, 0.75, 1.75, 0xe8388a, -0.2, 1.5, 0, g); box(len * 0.55, 0.45, 1.82, 0x2c4a66, -0.2, 1.5, 0, g, { roughness: 0.2 }); box(0.6, 0.25, 0.5, 0xffd23f, -0.2, 2.02, 0, g); box(len + 0.04, 0.3, 1.94, 0xe8388a, 0, 0.55, 0, g); } else for (let k = -2.6; k <= 2.6; k += 1.05) box(0.8, 0.8, 1.94, 0x2c4a66, k, 1.95, 0, g, { roughness: 0.2 });
    const wheels = []; for (const x of [-len * 0.34, len * 0.34]) for (const z of [-0.95, 0.95]) { const w = cyl(0.42, 0.42, 0.25, 0x17141a, x, 0.42, z, g); w.rotation.x = Math.PI / 2; wheels.push(w); cyl(0.18, 0.18, 0.28, 0xd8d8e0, x, 0.42, z, g).rotation.x = Math.PI / 2; }
    for (const z of [-0.6, 0.6]) ball(0.13, 0xfff2b0, dir * (len / 2), 0.85, z, g, { emissive: 0xffd860, emissiveIntensity: 0.6 });
    cars.push({ g, v: dir * (bus ? 5 : 7 + rnd() * 2) }); }
  /* a flock over the roofs */
  const flock = grp(0, 0, 0, scene); const wingsG = new T.BoxGeometry(0.9, 0.04, 0.3); for (let i = 0; i < 14; i++) { const b = grp(rnd() * 9, rnd() * 3, rnd() * 6, flock); for (const s of [-1, 1]) add(wingsG, 0x2a2a3a, s * 0.45, 0, 0, b); b.userData.i = i; }

  /* ---------- the hanging scaffold and the painter (not greyed: they are you) ---------- */
  const rig = new T.Group(); scene.add(rig);
  const me = (() => {
    const std = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
    const a = (geo, m, x, y, z, p = rig) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
    const wood = std(0xa86a34), steel = std(0x8a929c, { metalness: 0.7, roughness: 0.35 });
    for (let i = 0; i < 4; i++) a(new T.BoxGeometry(5.6, 0.14, 0.34), wood, 0, -0.07, -0.6 + i * 0.38);
    for (const s of [-1, 1]) { a(new T.CylinderGeometry(0.05, 0.05, 16, 6), std(0xe8d8b0), s * 2.75, 8, 0); for (const z of [-0.65, 0.65]) a(new T.CylinderGeometry(0.05, 0.05, 1.2, 8), steel, s * 2.75, 0.6, z); a(new T.BoxGeometry(0.1, 0.08, 1.4), steel, s * 2.75, 1.2, 0); a(new T.TorusGeometry(0.2, 0.06, 8, 16), steel, s * 2.75, 1.5, 0); }
    a(new T.BoxGeometry(5.6, 0.08, 0.08), steel, 0, 1.2, 0.66);
    /* paint pots on the planks */
    [0xe03038, 0xffc81e, 0x2468e8, 0x25a852, 0x8a3fc8, 0xff7a18].forEach((c, i) => { const x = (i < 3 ? -2.4 + i * 0.45 : 1.5 + (i - 3) * 0.45), z = 0.3; a(new T.CylinderGeometry(0.19, 0.17, 0.34, 16), steel, x, 0.18, z); a(new T.CylinderGeometry(0.17, 0.17, 0.03, 16), std(c, { roughness: 0.2 }), x, 0.36, z); });
    const g = new T.Group(); rig.add(g); g.position.set(0, 0, 0.15);
    const skin = std(0xd09064), shirt = std(0xf2f0ea), over = std(0x2458a8), hair = std(0x24140a), cap = std(0xe0342c);
    for (const s of [-1, 1]) { a(new T.CylinderGeometry(0.15, 0.13, 0.9, 12), over, s * 0.2, 0.5, 0, g); a(new T.BoxGeometry(0.26, 0.16, 0.42), std(0x4a2a18), s * 0.2, 0.08, -0.06, g); }
    a(new T.CylinderGeometry(0.34, 0.38, 0.85, 16), shirt, 0, 1.36, 0, g); a(new T.CylinderGeometry(0.385, 0.4, 0.45, 16), over, 0, 1.12, 0, g); for (const s of [-1, 1]) a(new T.BoxGeometry(0.09, 0.75, 0.05), over, s * 0.2, 1.52, 0.34, g);
    a(new T.SphereGeometry(0.36, 20, 14), shirt, 0, 1.76, 0, g).scale.y = 0.7; a(new T.SphereGeometry(0.33, 24, 18), skin, 0, 2.2, 0, g); a(new T.SphereGeometry(0.345, 24, 18), hair, 0, 2.27, 0.05, g).scale.set(1.02, 0.92, 1);
    a(new T.SphereGeometry(0.35, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), cap, 0, 2.36, 0, g); a(new T.BoxGeometry(0.36, 0.06, 0.3), cap, 0, 2.38, -0.4, g);
    /* splashes on the back of the overalls */
    for (const [x, y, c] of [[-0.18, 1.2, 0xffc81e], [0.2, 0.98, 0xe03038], [0.05, 1.4, 0x25a852]]) a(new T.SphereGeometry(0.08, 8, 6), std(c), x, y, 0.39, g).scale.z = 0.25;
    const armL = new T.Group(); armL.position.set(-0.45, 1.75, 0); g.add(armL); a(new T.CylinderGeometry(0.1, 0.09, 0.75, 10), shirt, -0.05, -0.34, 0, armL); a(new T.SphereGeometry(0.12, 10, 8), skin, -0.07, -0.76, 0, armL);
    const armR = new T.Group(); armR.position.set(0.45, 1.75, 0); g.add(armR); a(new T.CylinderGeometry(0.1, 0.09, 0.75, 10), shirt, 0, 0, -0.35, armR).rotation.x = Math.PI / 2; a(new T.SphereGeometry(0.12, 10, 8), skin, 0, 0, -0.76, armR);
    /* a spray gun in the right hand */
    a(new T.BoxGeometry(0.14, 0.2, 0.34), steel, 0, 0.08, -0.86, armR); const tank = a(new T.CylinderGeometry(0.11, 0.11, 0.26, 14), std(0xe03038, { roughness: 0.25 }), 0, 0.31, -0.84, armR); a(new T.CylinderGeometry(0.04, 0.06, 0.18, 10), steel, 0, 0.1, -1.1, armR).rotation.x = Math.PI / 2;
    const nozzle = new T.Object3D(); nozzle.position.set(0, 0.1, -1.22); armR.add(nozzle);
    return { g, armR, armL, tank, nozzle };
  })();

  /* neighbours on the balconies ask for paintings */
  const askers = balc.map(([x, y], i) => { const p = person(x, y + 0.1, 0.55, { top: [0xe0447a, 0x2a9ab0, 0xf2a020, 0x7a4ac0][i], hat: i === 1, s: 1.05, p: scene }); return p; });

  let cur = -1;
  const bloom = (k) => { if (Math.abs(k - cur) < 0.002) return; cur = k; for (const m of mats.values()) m.color.copy(m.userData.grey).lerp(m.userData.full, k); sky.material.uniforms.k.value = k; scene.fog.color.setRGB(0.72, 0.72, 0.74).lerp(new T.Color(0xffcc96), k); S.sun.color.setRGB(0.92, 0.94, 1).lerp(new T.Color(0xffe2ae), k); };
  bloom(0.24);
  const calm = still ? 0.3 : 1;
  const tick = (t, dt) => {
    for (const f of ticks) f(t * calm);
    for (const c of cars) { c.g.position.x += c.v * dt * calm; if (c.g.position.x > 110) c.g.position.x = -110; if (c.g.position.x < -110) c.g.position.x = 110; }
    for (const w of walkers) { w.p.position.x += w.v * dt * calm; if (Math.abs(w.p.position.x) > 55) w.v *= -1; w.p.rotation.y = w.v > 0 ? Math.PI / 2 : -Math.PI / 2; w.p.userData.walk(t, 6); }
    clouds.rotation.y = t * 0.004 * calm;
    flock.position.set(Math.sin(t * 0.12) * 45, 24 + Math.sin(t * 0.3) * 3, Math.cos(t * 0.12) * 30 + 10); for (const b of flock.children) b.children.forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * Math.sin(t * 9 + b.userData.i) * 0.6));
  };
  return { city, rig, me, askers, bloom, tick };
}
