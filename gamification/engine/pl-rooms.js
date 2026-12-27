/* Themed places around a small play area, so the player stands inside a room of that subject (standards 3, 3g).
   room(THREE, scene, kind, { y, lin }) -> tick(seconds). Everything stays behind and beside the play area (camera looks from +z).
   kinds: workshop, cave, invent, chem, elements. lin = true when the renderer outputs sRGB. */
export function room(THREE, scene, kind, { y = 0, lin = true } = {}) {
  const g = new THREE.Group(); g.position.y = y; scene.add(g);
  let r = 41; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, ran = (a, b) => a + rnd() * (b - a), pick = (a) => a[Math.floor(rnd() * a.length)], moving = [];
  const col = (h) => (lin ? new THREE.Color(h).convertSRGBToLinear() : new THREE.Color(h)), mats = new Map();
  const M = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: col(c), roughness: 0.55, emissive: col(c).multiplyScalar(o.glow ?? 0.12), metalness: o.metal || 0, transparent: o.a !== undefined, opacity: o.a ?? 1, flatShading: !!o.flat })); return mats.get(k); };
  const put = (geo, m, x, yy, z, p = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, yy, z); p.add(o); return o; };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n = 18) => new THREE.CylinderGeometry(a, b, h, n), cone = (a, h, n = 18) => new THREE.ConeGeometry(a, h, n), sph = (s) => new THREE.SphereGeometry(s, 18, 14), tor = (a, b) => new THREE.TorusGeometry(a, b, 10, 32);
  const grp = (x, yy, z, p = g) => { const o = new THREE.Group(); o.position.set(x, yy, z); p.add(o); return o; };
  const bulb = (x, z, top, c) => { put(cyl(0.05, 0.05, 6, 6), M(0x222222), x, top + 3, z); const b = put(sph(0.6), M(c, { glow: 1 }), x, top, z); const ph = ran(0, 6); moving.push((t) => (b.scale.setScalar(1 + Math.sin(t * 2 + ph) * 0.07))); };
  const gear = (x, yy, z, s, c, v) => { const o = grp(x, yy, z); put(cyl(s, s, 0.5, 24), M(c, { metal: 0.7 }), 0, 0, 0, o).rotation.x = Math.PI / 2; put(cyl(s * 0.25, s * 0.25, 0.7, 12), M(0x3a2a1a), 0, 0, 0, o).rotation.x = Math.PI / 2; for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283, t = put(box(s * 0.26, s * 0.26, 0.46), M(c, { metal: 0.7 }), Math.cos(a) * s, Math.sin(a) * s, 0, o); t.rotation.z = a; } moving.push((t) => (o.rotation.z = t * v)); };
  const flask = (x, yy, z, s, c) => { const o = grp(x, yy, z); o.scale.setScalar(s); put(cone(1, 1.5), M(0xdff8ff, { a: 0.35 }), 0, 0.75, 0, o); put(cone(0.8, 1.05), M(c, { glow: 0.6 }), 0, 0.53, 0, o); put(cyl(0.25, 0.25, 0.8), M(0xdff8ff, { a: 0.45 }), 0, 1.7, 0, o); const bs = [0, 1, 2, 3].map(() => put(sph(0.14), M(c, { glow: 0.9 }), ran(-0.15, 0.15), 2.2, 0, o)); moving.push((t) => bs.forEach((b, i) => { const u = (t * 0.6 + i / 4) % 1; b.position.y = 2 + u * 2; b.scale.setScalar(1 - u); })); };
  if (kind === "workshop") {
    for (let x = -30; x <= 30; x += 3) put(box(2.9, 34, 0.5), M(x % 2 ? 0x9a5e30 : 0x8a5028), x, 13, -13);
    const floor = put(box(70, 0.4, 40), M(0x6a3e1e), 0, -0.3, 0);
    for (const yy of [6, 12]) for (const e of [-1, 1]) { put(box(9, 0.35, 1.6), M(0xc8884a), e * 15, yy, -11.8); for (let i = 0; i < 5; i++) { const x = e * 15 - 3.6 + i * 1.8, c = pick([0xff4a5a, 0x3ad0a0, 0xffc830, 0x4a90ff, 0xb06aff]); i % 2 ? put(cyl(0.6, 0.6, ran(1, 2)), M(c), x, yy + 1, -11.8) : put(box(1.2, 1.2, 1.2), M(c), x, yy + 0.8, -11.8); } }
    gear(-6.5, 17, -12, 3.4, 0xd8a838, 0.4); gear(-1.6, 15.6, -12, 2, 0xc8ccd8, -0.7); gear(6, 17.4, -12, 2.8, 0xc8704a, -0.5); gear(-13, 17, -12, 2.4, 0x3ad0a0, -0.6); gear(13, 16, -12, 2.4, 0x4a90ff, 0.6);
    for (const x of [-9, 0, 9]) bulb(x * 0.8, -8, 19, 0xffe080);
    for (let i = 0; i < 12; i++) { const x = -22 + i * 4; put(cone(0.7, 1.3, 3), M(pick([0xff4a6a, 0xffd030, 0x30c0ff, 0x60e070])), x, 21 - Math.sin((i / 11) * 3.14) * 1.6, -12).rotation.x = Math.PI; }
    put(box(5, 3, 3), M(0xd8402a), -15, 1.5, -5); put(box(3, 3, 3), M(0x2a8ab8), 16, 1.5, -6); put(sph(1.6), M(0xffc830), 16, 4.6, -6);
  } else if (kind === "cave") {
    for (let i = 0; i < 70; i++) { const a = ran(Math.PI * 0.55, Math.PI * 1.45), d = ran(11, 26), c = pick([0xff3ad0, 0x3af0ff, 0x6aff8a, 0xffc83a, 0x8a6aff]), h = ran(1, 6); const k = put(cone(h * 0.24, h, 6), M(c, { glow: 0.6, flat: true }), Math.sin(a) * d, h / 2 - 0.3, Math.cos(a) * d); k.rotation.z = ran(-0.4, 0.4); k.rotation.x = ran(-0.3, 0.3); }
    for (let i = 0; i < 26; i++) { const x = -32 + i * 2.6, h = ran(3, 9); put(cone(h * 0.22, h, 7), M(0x3a2a6a, { flat: true }), x, 17 - h / 2 + ran(-1, 2), ran(-24, -18)).rotation.x = Math.PI; put(new THREE.IcosahedronGeometry(ran(2.5, 5), 0), M(0x2a1c56, { flat: true }), x, ran(0, 2), ran(-30, -24)); }
    const water = put(box(70, 0.1, 50), M(0x1a3a9a, { metal: 0.5, a: 0.9 }), 0, -0.6, -6);
    const flies = [...Array(40)].map(() => ({ o: put(sph(0.12), M(pick([0xfff27a, 0x8affff]), { glow: 1 }), 0, 0, 0), x: ran(-16, 16), y: ran(1, 10), z: ran(-18, -3), p: ran(0, 6) }));
    moving.push((t) => flies.forEach((f) => f.o.position.set(f.x + Math.sin(t * 0.6 + f.p), f.y + Math.sin(t + f.p) * 0.6, f.z)));
  } else if (kind === "invent") {
    put(box(80, 0.4, 70), M(0x2a3a6a), 0, -0.4, -8); for (let x = -36; x <= 36; x += 6) put(box(0.15, 0.1, 70), M(0x50d0ff, { glow: 0.8 }), x, -0.1, -8);
    for (const [x, z] of [[-17, -12], [17, -12], [-21, 2], [21, 2]]) { put(cyl(1.6, 2.2, 1.6), M(0x8a5a2a), x, 0.8, z); put(cyl(0.6, 0.6, 7), M(0xd8884a, { metal: 0.8 }), x, 5, z); for (let k = 0; k < 6; k++) put(tor(1.1, 0.16), M(0xffb060, { metal: 0.8 }), x, 2.6 + k * 0.9, z).rotation.x = Math.PI / 2; const top = put(sph(1.3), M(0x9af4ff, { glow: 1 }), x, 9.4, z); moving.push((t) => top.scale.setScalar(1 + Math.sin(t * 7 + x) * 0.1)); }
    for (const [x, z, s, c] of [[-10, -18, 2.4, 0xffd040], [0, -22, 3.2, 0xff7ab0], [11, -18, 2.2, 0x6affb0]]) { put(sph(s), M(c, { glow: 0.8 }), x, 3 + s, z); put(cyl(s * 0.5, s * 0.42, s * 0.7), M(0xc8ccd8, { metal: 0.8 }), x, 3, z); put(cyl(s * 0.9, s, 2.6), M(0x6a4a8a), x, 1.3, z); }
    for (const [x, z] of [[-27, -14], [27, -14]]) { put(cyl(2.4, 2.4, 8), M(0x22c05a, { metal: 0.4 }), x, 4, z); put(cyl(2.42, 2.42, 2.4), M(0xffc020), x, 6.8, z); put(cyl(0.9, 0.9, 1), M(0xd8dce8, { metal: 0.9 }), x, 8.5, z); }
    gear(-6, 11, -26, 4, 0xd8a838, 0.3); gear(1, 9, -26, 2.4, 0xc8ccd8, -0.5);
  } else if (kind === "chem") {
    put(box(70, 0.3, 60), M(0x163a4a), 0, -0.6, -4); for (let x = -30; x <= 30; x += 4) for (let z = -26; z <= 18; z += 4) if ((x + z) % 8 === 0) put(box(3.9, 0.1, 3.9), M(0x1f5266), x, -0.4, z);
    for (let x = -18; x <= 18; x += 3) put(box(2.9, 9, 0.5), M(x % 2 ? 0x1c5a70 : 0x226a80), x, 4, -15);
    for (const yy of [2.6, 5.8]) { put(box(36, 0.25, 1.4), M(0xd8f0f4), 0, yy, -14); for (let x = -16; x <= 16; x += 2.4) flask(x + ran(-0.4, 0.4), yy + 0.1, -14, ran(0.6, 0.95), pick([0x3aff9a, 0xff4ab0, 0xffd030, 0x4ab0ff, 0xb06aff])); }
    for (const x of [-13.5, 13.5]) { for (let z = -8; z <= 6; z += 7) flask(x, 0, z, 2, pick([0x3aff9a, 0xff4ab0, 0xffd030, 0x4ab0ff])); put(cyl(0.35, 0.35, 22, 10), M(0xc8ccd8, { metal: 0.8 }), x * 1.18, 4, -2).rotation.x = Math.PI / 2; }
  } else if (kind === "elements") {
    for (let i = 0; i < 16; i++) { const x = ran(-30, -12), z = ran(-32, -12), s = ran(1.5, 4.5); const b = put(new THREE.IcosahedronGeometry(s, 0), M(pick([0xeaf8ff, 0xbfe8ff, 0x8ad4ff]), { flat: true, glow: 0.25 }), x, s * 0.4, z); b.scale.y = ran(0.8, 1.8); b.rotation.y = ran(0, 3); }
    put(cone(9, 13, 9), M(0x7a3a2a, { flat: true }), 20, 6, -26); put(cyl(2.3, 2.6, 0.6, 9), M(0xffb020, { glow: 1 }), 20, 12.4, -26);
    const lava = [...Array(50)].map(() => ({ o: put(sph(ran(0.2, 0.55)), M(pick([0xff5a10, 0xffc020]), { glow: 1 }), 20, 13, -26), a: ran(-1, 1), p: rnd() })); moving.push((t) => lava.forEach((l) => { const u = (t * 0.35 + l.p) % 1; l.o.position.set(20 + l.a * 6 * u, 13 + u * 12 - u * u * 12, -26 + l.a * 2); }));
    const steam = [...Array(22)].map(() => ({ o: put(sph(0.8), M(0xffffff, { a: 0.22, glow: 0.3 }), 0, 0, 0), x: ran(-7, 7), p: rnd() })); moving.push((t) => steam.forEach((s) => { const u = (t * 0.09 + s.p) % 1; s.o.position.set(s.x + Math.sin(u * 7) * 1.4, 1 + u * 11, -23); s.o.scale.setScalar(0.5 + u * 1.8 * (1 - u * 0.5)); }));
    for (let i = 0; i < 14; i++) put(cone(ran(0.6, 1.4), ran(2, 5), 6), M(0x8ae0ff, { glow: 0.35, flat: true }), ran(-24, -13), 1, ran(-8, 4)); for (let i = 0; i < 14; i++) put(new THREE.IcosahedronGeometry(ran(0.6, 1.6), 0), M(pick([0x5a2a1a, 0xff6a20]), { flat: true, glow: 0.3 }), ran(13, 24), 0.6, ran(-8, 4));
  }
  const tick = (t) => moving.forEach((f) => f(t)); tick(0); return tick;
}
