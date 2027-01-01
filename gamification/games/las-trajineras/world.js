/* The canals: water, floating gardens with tall thin willows, flower fields, houses, food canoes, ducks, herons,
   a volcano, papel picado, lanterns and stars. mood(0..5) takes the day from morning to fiesta night. */
import { water, glow } from "../../engine/pl-detail.js?v=2";
import { bake } from "../../engine/pl-bake.js?v=1";
export const AREA = { x: 14, z0: 12, z1: -50 };
/* sky top, horizon, sun colour, sun strength, ambient, water deep, water light, lanterns */
const MOODS = [
  [0x2f7fe0, 0xffe2c4, 0xfff0d0, 0.95, 0.75, 0x14605c, 0x46b09a, 0.05],
  [0x1668e8, 0xbfe6ff, 0xffffff, 1.0, 0.8, 0x0f6470, 0x3ac0b0, 0.05],
  [0x2a70d8, 0xffdcae, 0xffe0a8, 1.0, 0.72, 0x15605a, 0x55b494, 0.1],
  [0x5a68c8, 0xffbe70, 0xffc878, 1.05, 0.66, 0x1d5654, 0x9ab078, 0.25],
  [0x4a2f86, 0xff8a5a, 0xff9a6a, 0.9, 0.6, 0x2a3466, 0xd07870, 0.6],
  [0x070a26, 0x3a2a6a, 0x9ab0ff, 0.45, 0.55, 0x0a1438, 0x2c4a8c, 1]
];

export function canalWorld(S, k, still) {
  const T = S.THREE, scene = S.scene, land = new T.Group(); scene.add(land);
  const rnd = (() => { let s = 17; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })(), pick = (a) => a[(rnd() * a.length) | 0], ticks = [];
  const { box, ball, cyl, cone, grp, torus } = k;

  const sky = new T.Mesh(new T.SphereGeometry(400, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() } },
    vertexShader: "varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "uniform vec3 a; uniform vec3 b; varying float h; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(0.0,0.45,h)), 1.0); }" }));
  scene.add(sky); scene.fog = new T.Fog(0xffffff, 60, 260);
  const sea = water(T, { size: 800, deep: 0x14605c, light: 0x46b09a, near: 60, far: 260 }); scene.add(sea.mesh);
  const U = sea.mesh.material.uniforms;

  /* ---------- floating gardens along both banks and across the far end ---------- */
  const ahuejote = (x, z, s) => { const g = grp(land, x, 0.4, z); g.scale.setScalar(s); cyl(0.12, 0.22, 3, 0x6a4a30, 0, 1.5, 0, g); for (let i = 0; i < 4; i++) ball(0.75 - i * 0.1, pick([0x3f9a3a, 0x55ac3c, 0x2f8a46]), 0, 3 + i * 0.9, 0, g).scale.y = 1.5; };
  const flowers = (x, z, w, d) => { const c = pick([0xffa018, 0xff4a8a, 0xffd23f, 0xb060e0, 0xff5a3a]); for (let i = 0; i < 26; i++) { const fx = x + (rnd() - 0.5) * w, fz = z + (rnd() - 0.5) * d; cyl(0.03, 0.03, 0.4, 0x3a8a34, fx, 0.6, fz, land); ball(0.2, c, fx, 0.85, fz, land); } };
  const house = (x, z, turn) => { const g = grp(land, x, 0.4, z); g.rotation.y = turn; const c = pick([0xf06a4a, 0x2fa8b8, 0xf2b030, 0xe05a92, 0x6a78d8, 0x8ac050]), w = 4 + rnd() * 2, h = 2.6 + rnd() * 1.6; box(w, h, 3.4, c, 0, h / 2, 0, g); cone(w * 0.76, 1.6, 0xc0503a, 0, h + 0.8, 0, g, 4).rotation.y = Math.PI / 4; box(1, 1.8, 0.1, 0x5a3420, -w / 4, 0.9, 1.72, g); box(1, 0.9, 0.1, 0xfff0d0, w / 4, h - 1, 1.72, g); box(0.8, 0.7, 0.12, 0x35506a, w / 4, h - 1, 1.73, g); };
  for (const side of [-1, 1]) {
    for (let z = 26; z > -62; z -= 9) {
      const x = side * (AREA.x + 5.4); box(9, 0.9, 8.2, 0x6a5434, x, 0, z, land); box(8.6, 0.2, 7.8, pick([0x6ab04a, 0x7cc050, 0x58a044]), x, 0.5, z, land);
      for (let i = 0; i < 6; i++) cyl(0.08, 0.08, 0.9, 0x8a6a44, side * (AREA.x + 1), 0.2, z - 3.4 + i * 1.35, land);
      for (let i = 0; i < 2; i++) ahuejote(side * (AREA.x + 1.8 + rnd() * 1.4), z - 2.6 + i * 4.6 + rnd(), 0.8 + rnd() * 0.45);
      flowers(side * (AREA.x + 4.2), z, 2.6, 5.5);
      if (rnd() < 0.55) house(side * (AREA.x + 7.6), z, -side * Math.PI / 2); else ahuejote(side * (AREA.x + 7.5), z + 1, 1.3);
    }
  }
  box(70, 0.9, 14, 0x6a5434, 0, 0, AREA.z1 - 14, land); box(69, 0.2, 13.6, 0x6ab04a, 0, 0.5, AREA.z1 - 14, land);
  for (let x = -30; x <= 30; x += 5.5) { ahuejote(x + rnd() * 2, AREA.z1 - 8.6, 0.9 + rnd() * 0.6); flowers(x + 2.5, AREA.z1 - 10.6, 3.6, 2.6); if (Math.abs(x % 11) < 3) house(x, AREA.z1 - 15, 0); }
  /* the little dock where the callers stand, behind the start */
  box(8, 0.3, 3.6, 0xa87844, -9, 0.5, AREA.z0 + 1, land); for (let x = -12.6; x <= -5.4; x += 1.2) cyl(0.14, 0.14, 1.4, 0x6a4a2a, x, 0.1, AREA.z0 - 0.7, land);
  /* far trees, hills and the volcano with its smoke */
  for (let i = 0; i < 90; i++) { const x = (rnd() - 0.5) * 220, z = -20 - rnd() * 130; if (Math.abs(x) < 26 && z > AREA.z1 - 22) continue; ahuejote(x, z, 1 + rnd()); }
  for (const [x, z, h, r] of [[-55, -210, 62, 84], [95, -230, 36, 90], [-170, -90, 26, 80], [175, -60, 30, 85]]) { cyl(r * 0.09, r, h, 0x5a6c9a, x, h / 2 - 3, z, land, {}, 24); if (h > 40) cyl(r * 0.1, r * 0.34, h * 0.28, 0xf6f8ff, x, h * 0.86 - 3, z, land, {}, 24); }
  box(520, 0.2, 130, 0x6a9a58, 0, -0.1, -190, land);
  { const puffs = [0, 1, 2, 3, 4].map(() => ball(4.4, 0xf0f0f4, -55, 60, -210, scene, { transparent: true, opacity: 0.6 })); ticks.push((t) => puffs.forEach((p, i) => { const a = (t * 0.05 + i / 5) % 1; p.position.set(-55 + a * 24, 60 + a * 20, -210); p.scale.setScalar(0.4 + a * 1.3); })); }
  bake(T, land);

  /* ---------- papel picado and lanterns over the water ---------- */
  const lamps = [], flags = [], flag = new T.PlaneGeometry(0.9, 0.75);
  for (const z of [-10, -24, -38]) {
    for (let i = 0; i <= 22; i++) { const a = i / 22, x = -AREA.x - 1 + a * (AREA.x + 1) * 2, y = 12.6 - Math.sin(a * Math.PI) * 1.4; const m = new T.Mesh(flag, k.M(pick([0xff3a78, 0xffb81e, 0x28c0c8, 0x7a4ae0, 0x52c23a, 0xff6a1e]), { side: T.DoubleSide })); m.position.set(x, y, z); scene.add(m); flags.push(m);
      if (i % 4 === 2) { const l = ball(0.34, 0xffc860, x, y - 0.9, z, scene, { emissive: 0xff9a20, emissiveIntensity: 0.2 }); const h = glow(T, 0xffa830, 3.4, 0); h.position.copy(l.position); scene.add(h); lamps.push([l, h]); } }
    for (const s of [-1, 1]) cyl(0.1, 0.14, 13, 0x6a4a30, s * (AREA.x + 1), 6.5, z, scene);
  }
  ticks.push((t) => flags.forEach((f, i) => (f.rotation.x = Math.sin(t * 2.2 + i) * 0.25)));
  /* floating candles, only at night */
  const candles = []; for (let i = 0; i < 46; i++) { const h = glow(T, 0xffb040, 1.3, 0); h.position.set((rnd() - 0.5) * AREA.x * 2, 0.15, AREA.z0 - rnd() * (AREA.z0 - AREA.z1)); scene.add(h); candles.push(h); }
  const stars = (() => { const p = []; for (let i = 0; i < 700; i++) { const a = rnd() * 6.3, e = 0.08 + rnd() * 1.3; p.push(Math.cos(a) * Math.cos(e) * 320, Math.sin(e) * 320, Math.sin(a) * Math.cos(e) * 320); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 1.6, fog: false, transparent: true, opacity: 0, sizeAttenuation: false })); scene.add(m); return m; })();

  /* ---------- life: ducks, herons, a food canoe at each side ---------- */
  const ducks = []; for (let i = 0; i < 7; i++) { const d = grp(scene); const c = i % 3 ? 0xf8f4ea : 0x8a5a30; ball(0.34, c, 0, 0.28, 0, d).scale.set(1, 0.75, 1.35); ball(0.2, i % 3 ? c : 0x1f7a4a, 0, 0.66, 0.34, d); cone(0.09, 0.22, 0xf09018, 0, 0.64, 0.56, d).rotation.x = Math.PI / 2; ducks.push({ d, x: (rnd() - 0.5) * 22, z: 4 - rnd() * 48, r: 1 + rnd() * 2, p: rnd() * 6 }); }
  ticks.push((t) => ducks.forEach((o) => { const a = t * 0.35 + o.p; o.d.position.set(o.x + Math.cos(a) * o.r, Math.sin(t * 3 + o.p) * 0.04, o.z + Math.sin(a) * o.r); o.d.rotation.y = -a; }));
  for (const [x, z] of [[-AREA.x - 0.4, -6], [AREA.x + 0.4, -31]]) { const g = grp(scene, x, 0.4, z); cyl(0.03, 0.03, 1.1, 0xf0a030, -0.1, 0.5, 0, g); cyl(0.03, 0.03, 1.1, 0xf0a030, 0.12, 0.5, 0, g); ball(0.45, 0xf4f6fa, 0, 1.3, 0, g).scale.set(0.8, 0.8, 1.3); const neck = cyl(0.07, 0.09, 0.9, 0xf4f6fa, 0, 1.8, 0.45, g); neck.rotation.x = 0.4; ball(0.17, 0xf4f6fa, 0, 2.25, 0.66, g); cone(0.05, 0.45, 0xf0a030, 0, 2.22, 0.98, g).rotation.x = Math.PI / 2; }
  for (const [x, z, turn] of [[-AREA.x + 0.8, -18, 0.2], [AREA.x - 0.8, -2, -0.25]]) { const g = grp(scene, x, 0, z); g.rotation.y = turn; box(1.5, 0.35, 4, 0x8a5a30, 0, 0.2, 0, g); for (let i = 0; i < 9; i++) cyl(0.13, 0.13, 0.6, 0xf6d23a, -0.4 + (i % 3) * 0.4, 0.55, 0.5 + Math.floor(i / 3) * 0.35, g).rotation.x = 1.4; cyl(0.45, 0.35, 0.5, 0x3a3a44, 0, 0.6, -0.4, g); cyl(0.3, 0.34, 0.9, 0xe0447a, 0, 1, -1.2, g); ball(0.28, 0xc98a5c, 0, 1.7, -1.2, g); cyl(0.6, 0.6, 0.06, 0xe8c070, 0, 1.95, -1.2, g); cyl(0.22, 0.3, 0.3, 0xe8c070, 0, 2.12, -1.2, g); torus(0.3, 0.03, 0xc8323a, 0, 2.0, -1.2, g).rotation.x = Math.PI / 2; bake(T, g);
    const steam = [0, 1, 2].map(() => ball(0.2, 0xffffff, x, 1, z, scene, { transparent: true, opacity: 0.4 })); ticks.push((t) => steam.forEach((p, i) => { const a = (t * 0.4 + i / 3) % 1; p.position.set(x + Math.sin(a * 6) * 0.2, 1 + a * 1.8, z); p.scale.setScalar(0.5 + a); })); }

  let now = -1;
  const mood = (i) => {
    if (i === now) return; now = i; const [top, hor, sunc, sun, amb, deep, light, lamp] = MOODS[i];
    sky.material.uniforms.a.value.set(top); sky.material.uniforms.b.value.set(hor); scene.fog.color.set(hor); U.f.value.set(hor); U.a.value.set(deep); U.b.value.set(light);
    S.sun.color.set(sunc); S.sun.intensity = sun; S.hemi.intensity = amb;
    for (const [l, h] of lamps) { l.material.emissiveIntensity = 0.15 + lamp; h.material.opacity = lamp * 0.7; }
    for (const c of candles) c.material.opacity = Math.max(0, lamp - 0.4) * 1.3;
    stars.material.opacity = Math.max(0, lamp - 0.5) * 2;
  };
  mood(0);
  return { mood, tick: (t) => { const c = still ? t * 0.25 : t; sea.tick(c); for (const f of ticks) f(c); } };
}
