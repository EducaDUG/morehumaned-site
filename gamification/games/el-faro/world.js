/* San Juan bay at night: moon and stars, El Morro with its sentry boxes and lighthouse, the painted houses of the old
   city (their windows wake as you help the ships), palms, the city wall, anchored ships, coquí frogs' gardens. */
import { water, glow, grain } from "../../engine/pl-detail.js?v=2";
import { bake } from "../../engine/pl-bake.js?v=1";
export const AREA = { x: 22, z0: 12, z1: -46 };

export function kit(T) {
  const mats = new Map(), geos = new Map();
  const M = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: c, roughness: 0.75, ...o })); return mats.get(k); };
  const G = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
  const put = (m, x, y, z, p) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p && p.add(m); return m; };
  return {
    M,
    box: (w, h, d, c, x, y, z, p, o) => put(new T.Mesh(G(`b${w},${h},${d}`, () => new T.BoxGeometry(w, h, d)), M(c, o)), x, y, z, p),
    ball: (r, c, x, y, z, p, o) => put(new T.Mesh(G(`s${r}`, () => new T.SphereGeometry(r, 14, 10)), M(c, o)), x, y, z, p),
    cyl: (a, b, h, c, x, y, z, p, o, seg = 14) => put(new T.Mesh(G(`c${a},${b},${h},${seg}`, () => new T.CylinderGeometry(a, b, h, seg)), M(c, o)), x, y, z, p),
    cone: (r, h, c, x, y, z, p, seg = 10) => put(new T.Mesh(G(`k${r},${h},${seg}`, () => new T.ConeGeometry(r, h, seg)), M(c)), x, y, z, p),
    grp: (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p && p.add(g); return g; }
  };
}

/* a person from the waist up is enough on a deck, so this one is whole but simple: coat, head, cap, arms that wave */
export function captain(k, T, coat, skin = 0xc98a5c, female = false) {
  const g = new T.Group(), { box, ball, cyl, grp } = k;
  for (const s of [-1, 1]) cyl(0.13, 0.13, 0.8, 0x222a44, s * 0.17, 0.4, 0, g);
  cyl(0.3, 0.44, 0.95, coat, 0, 1.25, 0, g);
  const head = grp(g, 0, 2.05, 0); ball(0.32, skin, 0, 0, 0, head); for (const s of [-1, 1]) ball(0.04, 0x14141c, s * 0.11, 0.04, 0.29, head);
  box(0.16, 0.035, 0.03, 0x8a3028, 0, -0.11, 0.3, head);
  if (female) { ball(0.34, 0x2a1a12, 0, 0.06, -0.07, head); ball(0.17, 0x2a1a12, 0, 0.1, -0.38, head); }
  cyl(0.3, 0.34, 0.2, 0xf4f4f8, 0, 0.3, 0, head); cyl(0.4, 0.4, 0.05, 0x1a2244, 0, 0.21, 0.07, head);
  const arms = [-1, 1].map((s) => { const a = grp(g, s * 0.42, 1.65, 0); cyl(0.09, 0.09, 0.75, coat, 0, -0.35, 0, a); ball(0.1, skin, 0, -0.76, 0, a); a.rotation.z = s * 0.2; return a; });
  g.userData.wave = (t, up) => { arms[0].rotation.z = up ? -2.5 + Math.sin(t * 7) * 0.35 : -0.2; head.rotation.y = Math.sin(t * 0.7) * 0.3; };
  return g;
}

export function bayWorld(S, k, still) {
  const T = S.THREE, scene = S.scene, land = new T.Group(); scene.add(land);
  const rnd = (() => { let s = 23; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })(), pick = (a) => a[(rnd() * a.length) | 0], ticks = [];
  const { box, ball, cyl, cone, grp } = k, zBack = AREA.z1 - 9;

  const sky = new T.Mesh(new T.SphereGeometry(420, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "varying vec3 d; void main(){ float h = d.y; vec3 c = mix(vec3(0.55,0.24,0.46), vec3(0.09,0.11,0.34), smoothstep(-0.02,0.2,h)); c = mix(c, vec3(0.02,0.03,0.13), smoothstep(0.2,0.7,h)); float neb = sin(d.x*5.0+sin(d.y*9.0))*sin(d.z*4.0); c += vec3(0.05,0.03,0.09)*max(0.0,neb)*smoothstep(0.1,0.5,h); gl_FragColor = vec4(c,1.0); }" }));
  scene.add(sky); scene.fog = new T.Fog(0x3a2a62, 80, 330);
  const sea = water(T, { size: 900, deep: 0x061238, light: 0x1c4a8a, fogColor: 0x3a2a62, near: 80, far: 330 }); scene.add(sea.mesh);
  { const p = []; for (let i = 0; i < 900; i++) { const a = rnd() * 6.283, e = 0.06 + rnd() * 1.4; p.push(Math.cos(a) * Math.cos(e) * 330, Math.sin(e) * 330, Math.sin(a) * Math.cos(e) * 330); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); scene.add(new T.Points(g, new T.PointsMaterial({ color: 0xfff6e0, size: 1.7, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.9 }))); }
  { const moon = ball(13, 0xfff4d0, -105, 78, -290, scene, { emissive: 0xffeeb8, emissiveIntensity: 0.9, fog: false }); moon.castShadow = false; const h = glow(T, 0xffe8b0, 90, 0.55); h.position.copy(moon.position); h.material.fog = false; scene.add(h); }

  /* ---------- the windows of the old city: dark until ships are helped ---------- */
  const lit = new T.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffb23a, emissiveIntensity: 1.1 }), dim = new T.MeshStandardMaterial({ color: 0x1c2440, roughness: 0.4 });
  const windows = [];
  const stone = grain(T, "stone", { repeat: [3, 2] }), sand = k.M(0xc9a26a, { map: stone, bumpMap: stone, bumpScale: 0.14 }), sandD = k.M(0xa07c52, { map: stone, bumpMap: stone, bumpScale: 0.14 });
  const block = (w, h, d, m, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; land.add(b); return b; };
  const house = (x, y, z, turn) => {
    const g = grp(land, x, y, z); g.rotation.y = turn;
    const c = pick([0xe8708a, 0x4aa6c8, 0xf0c060, 0x8ac89a, 0x9a86d8, 0xf09060, 0x5a8ae0]), w = 3.4 + rnd() * 1.8, h = 3 + rnd() * 2.6;
    box(w, h, 3.4, c, 0, h / 2, 0, g); box(w + 0.25, 0.25, 3.65, 0xf4ead6, 0, h + 0.1, 0, g); box(0.9, 1.6, 0.08, 0x3a2416, 0, 0.8, 1.72, g);
    for (let i = 0; i < 2; i++) for (let j = 0; j < (h > 4.2 ? 2 : 1); j++) {
      const wx = (i - 0.5) * w * 0.55, wy = h - 1 - j * 1.6;
      box(0.86, 1.06, 0.06, 0xf4ead6, wx, wy, 1.71, g);
      const p = new T.Mesh(new T.PlaneGeometry(0.66, 0.86), dim); p.position.set(wx, wy, 1.76); p.userData.keep = true; g.add(p); windows.push(p);
      box(1.1, 0.07, 0.4, 0x2a2436, wx, wy - 0.58, 1.9, g);
    }
  };
  const palm = (x, y, z, s) => { const g = grp(land, x, y, z); g.scale.setScalar(s); let px = 0; for (let i = 0; i < 6; i++) { px += 0.06 * i; const c = cyl(0.16, 0.2, 0.9, 0x6a5038, px, 0.45 + i * 0.85, 0, g); c.rotation.z = -0.07 * i; } for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283, f = grp(g, px + 0.1, 5.4, 0); f.rotation.y = a; const l = box(2.6, 0.08, 0.6, i % 2 ? 0x1f6a42 : 0x2a8050, 1.25, 0, 0, f); l.position.y = -0.25; f.rotation.z = -0.22; } ball(0.22, 0x7a5a2a, px, 5.2, 0.2, g); };
  const lamp = (x, y, z) => { cyl(0.07, 0.09, 2.6, 0x14182a, x, y + 1.3, z, land); const b = ball(0.24, 0xffd890, x, y + 2.75, z, scene, { emissive: 0xffb040, emissiveIntensity: 1 }); b.castShadow = false; const h = glow(T, 0xffaa40, 2.6, 0.55); h.position.copy(b.position); scene.add(h); };

  /* quays on both sides: wall, street lamps, houses stepping up the hill, palms */
  for (const s of [-1, 1]) {
    const x = s * (AREA.x + 3);
    block(2.4, 2.2, 90, sandD, x, 0.4, -18); block(9, 1.4, 90, k.M(0x4a4460), x + s * 5, 0.2, -18);
    for (let z = 24; z > -62; z -= 3) block(2.6, 0.5, 1.2, sand, x, 1.7, z);
    for (let z = 20; z > -60; z -= 12) lamp(x, 1.9, z);
    for (let z = 22; z > -60; z -= 5.4) house(x + s * (6 + rnd()), 0.9, z, -s * Math.PI / 2);
    block(12, 7, 90, k.M(0x23324a), x + s * 15, 1.5, -18);
    for (let z = 20; z > -60; z -= 6.4) house(x + s * (14 + rnd() * 2), 5, z, -s * Math.PI / 2);
    for (let z = 17; z > -58; z -= 14) palm(x + s * (2.6 + rnd()), 0.9, z + rnd() * 3, 0.85 + rnd() * 0.3);
  }

  /* ---------- El Morro across the head of the bay ---------- */
  block(76, 5, 14, sandD, 0, 2, zBack - 8); block(54, 5, 11, sand, -4, 6.6, zBack - 11); block(30, 4.6, 9, sand, -9, 11, zBack - 13);
  for (const [w, y, x, z] of [[76, 4.7, 0, zBack - 1], [54, 9.3, -4, zBack - 5.4], [30, 13.5, -9, zBack - 8.4]]) for (let i = -w / 2 + 1; i <= w / 2 - 1; i += 2.4) block(1.3, 0.9, 0.8, sand, x + i, y, z);
  for (const [w, y, x, z] of [[76, 2, 0, zBack - 0.9], [54, 6.6, -4, zBack - 5.4], [30, 11, -9, zBack - 8.4]]) for (let i = -w / 2 + 5; i <= w / 2 - 5; i += 7) { const p = new T.Mesh(new T.PlaneGeometry(0.8, 1.2), dim); p.position.set(x + i, y, z); p.userData.keep = true; land.add(p); windows.push(p); }
  /* the round sentry boxes with domed caps */
  for (const [x, y, z] of [[-38, 4.5, zBack - 1], [38, 4.5, zBack - 1], [-31, 9.1, zBack - 5.5], [23, 9.1, zBack - 5.5], [-24, 13.3, zBack - 8.5]]) {
    const g = grp(land, x, y, z); cone(1.1, 1.4, 0xa07c52, 0, -0.5, 0, g).rotation.x = Math.PI; cyl(1.25, 1.25, 2.4, 0xc9a26a, 0, 1.4, 0, g); ball(1.35, 0xb08c60, 0, 2.6, 0, g).scale.y = 0.6; ball(0.3, 0xb08c60, 0, 3.55, 0, g);
    for (const a of [-0.6, 0, 0.6]) box(0.22, 0.8, 0.1, 0x201820, Math.sin(a) * 1.26, 1.4, Math.cos(a) * 1.26, g).rotation.y = a;
  }
  for (let x = -34; x <= 34; x += 8.5) palm(x + rnd() * 2, 4.4, zBack - 3, 0.7 + rnd() * 0.25);

  /* the lighthouse on the top bastion, with a slow turning beam */
  const tower = grp(scene, -9, 13.3, zBack - 13);
  box(6, 2.6, 6, 0xb89870, 0, 1.3, 0, tower); cyl(1.7, 2.2, 8, 0xd8c4a0, 0, 6.6, 0, tower); for (const y of [4.4, 6.8, 9.2]) box(0.6, 0.9, 0.12, 0x201820, 0, y, 1.9 - (y - 4.4) * 0.05, tower);
  cyl(2.3, 2.3, 0.35, 0x2a2a3a, 0, 10.8, 0, tower); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; cyl(0.05, 0.05, 0.8, 0x14141c, Math.cos(a) * 2.15, 11.35, Math.sin(a) * 2.15, tower); }
  const lens = cyl(1.15, 1.15, 1.9, 0xfff2c0, 0, 11.9, 0, tower, { emissive: 0xffd860, emissiveIntensity: 1.3 }); lens.castShadow = false;
  cone(1.6, 1.4, 0x8a2a2a, 0, 13.5, 0, tower, 16); ball(0.24, 0xe8c070, 0, 14.35, 0, tower);
  const halo = glow(T, 0xffdc80, 14, 0.8); halo.position.set(0, 11.9, 0); tower.add(halo);
  const beams = grp(tower, 0, 11.9, 0), bm = new T.MeshBasicMaterial({ color: 0xffe6a0, transparent: true, opacity: 0.09, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
  for (const s of [0, Math.PI]) { const g = grp(beams); g.rotation.y = s; const c = new T.Mesh(new T.ConeGeometry(5.5, 62, 24, 1, true), bm); c.rotation.z = Math.PI / 2; c.position.x = 31; g.add(c); }
  ticks.push((t) => (beams.rotation.y = t * 0.22));

  /* far city lights and the mountain behind */
  for (const [x, z, h, r] of [[-140, -260, 55, 110], [60, -300, 70, 130], [200, -210, 40, 90]]) cyl(r * 0.12, r, h, 0x0d1a34, x, h / 2 - 4, z, land, {}, 20);
  { const p = []; for (let i = 0; i < 420; i++) p.push((rnd() - 0.5) * 340, 0.6 + rnd() * rnd() * 16, -150 - rnd() * 40); const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); scene.add(new T.Points(g, new T.PointsMaterial({ color: 0xffd080, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0.85 }))); }

  /* a wooden jetty behind the start */
  box(12, 0.4, 4, 0x7a5434, 9, 0.7, AREA.z0 + 5, land); for (let x = 3.6; x <= 14.4; x += 1.8) cyl(0.17, 0.17, 2, 0x4a3220, x, 0.1, AREA.z0 + 3.2, land); lamp(14, 0.9, AREA.z0 + 5);
  bake(T, land);

  /* fireflies along the quays */
  const flies = Array.from({ length: 30 }, (_, i) => { const h = glow(T, 0xd8ff80, 0.6, 0.8); scene.add(h); return { h, x: (i % 2 ? 1 : -1) * (AREA.x + 2 + rnd() * 6), z: -46 + rnd() * 62, p: rnd() * 6 }; });
  ticks.push((t) => flies.forEach((f) => f.h.position.set(f.x + Math.sin(t * 0.6 + f.p), 2.6 + Math.sin(t * 0.9 + f.p * 2) * 0.8, f.z + Math.cos(t * 0.4 + f.p))));

  const order = windows.map((w) => [rnd(), w]).sort((a, b) => a[0] - b[0]).map((a) => a[1]);
  let shown = -1;
  /* 0..1 of the city awake */
  const wake = (f) => { const n = Math.round(order.length * Math.min(1, 0.18 + f * 0.82)); if (n === shown) return; shown = n; order.forEach((w, i) => (w.material = i < n ? lit : dim)); };
  wake(0);
  return { wake, tick: (t) => { const c = still ? t * 0.25 : t; sea.tick(c); for (const f of ticks) f(c); } };
}
