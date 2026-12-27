/* The night around the lighthouse: aurora, moon and its path on the water, far islands, a harbour, fireflies, and ships with sails. */
export function nightSea(THREE, world, hgt, LH) {
  let r = 77; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, movers = [];
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o }), B = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const put = (geo, m, x, y, z, p = world) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), ball = (s) => new THREE.SphereGeometry(s, 10, 8);
  /* moon, halo and the silver road it lays on the sea */
  put(new THREE.SphereGeometry(4.5, 24, 16), B(0xf4f1da), -34, 34, -105);
  const halo = document.createElement("canvas"); halo.width = halo.height = 128; { const x = halo.getContext("2d"), g = x.createRadialGradient(64, 64, 8, 64, 64, 64); g.addColorStop(0, "rgba(210,225,255,.8)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  const hs = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(halo), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); hs.position.set(-34, 34, -104); hs.scale.set(34, 34, 1); world.add(hs);
  for (let i = 0; i < 46; i++) { const u = i / 46, s = put(box(0.5 + u * 3 * rnd(), 0.02, 0.14), B(0xbfd4ff, { transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }), -4 - u * 24 + (rnd() - 0.5) * 5, 0.34, -26 - u * 50); movers.push((t) => (s.material.opacity = 0.16 + 0.24 * Math.max(0, Math.sin(t * 2 + i * 1.7)))); }
  /* aurora curtains */
  const au = document.createElement("canvas"); au.width = 256; au.height = 128; { const x = au.getContext("2d"); for (let i = 0; i < 256; i += 3) { const h = 50 + Math.sin(i / 17) * 24 + rnd() * 30, g = x.createLinearGradient(0, 128 - h - 20, 0, 118); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.55, i % 9 ? "rgba(60,255,170,.55)" : "rgba(150,110,255,.55)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(i, 0, 3, 128); } }
  const auT = new THREE.CanvasTexture(au); auT.wrapS = THREE.RepeatWrapping;
  const curtain = put(new THREE.CylinderGeometry(110, 110, 46, 48, 1, true), B(0xffffff, { map: auT, transparent: true, opacity: 0.45, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 34, 0); movers.push((t) => { auT.offset.x = t * 0.008; curtain.material.opacity = 0.34 + Math.sin(t * 0.4) * 0.12; });
  /* far islands with lit villages */
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.42 + (rnd() - 0.5) * 0.2, d = 68 + rnd() * 16, x = Math.cos(a) * d, z = Math.sin(a) * d, s = 6 + rnd() * 9, h = put(new THREE.SphereGeometry(1, 14, 10), M(0x101c34, { flatShading: true }), x, -0.4, z); h.scale.set(s, s * (0.3 + rnd() * 0.3), s * 0.7); for (let k = 0; k < 9; k++) put(box(0.35, 0.35, 0.1), B(k % 4 ? 0xffd27a : 0xff9a6a), x + (rnd() - 0.5) * s * 1.2, 0.5 + rnd() * s * 0.16, z + s * 0.72); }
  /* rocks ringed with foam */
  [[-6, -28], [3, -30], [10, -26], [-14, -24]].forEach(([x, z], i) => { const f = put(new THREE.RingGeometry(1.9, 2.7, 24), B(0xd8ecff, { transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }), x, 0.36, z); f.rotation.x = -Math.PI / 2; movers.push((t) => { f.scale.setScalar(1 + Math.sin(t * 1.8 + i) * 0.09); }); });
  /* cottage, pier, lantern posts, bushes and flowers on the island */
  const gy = (x, z) => Math.max(0.3, hgt(x, z));
  { const x = 9, z = -7, g = new THREE.Group(); g.position.set(x, gy(x, z), z); g.rotation.y = -0.6; world.add(g); put(box(2.6, 1.6, 2.2), M(0xd8c8a0), 0, 0.8, 0, g); put(new THREE.ConeGeometry(2.2, 1.3, 4), M(0x7a3a34), 0, 2.2, 0, g).rotation.y = Math.PI / 4; for (const wx of [-0.7, 0.7]) put(box(0.5, 0.5, 0.05), B(0xffcf6a), wx, 0.9, 1.13, g); put(box(0.3, 0.9, 0.3), M(0x5a4a44), 0.7, 2.5, -0.4, g);
    for (let k = 0; k < 5; k++) { const s = put(ball(0.18), B(0x8a96b8, { transparent: true, opacity: 0.4 }), 0.7, 3, -0.4, g); movers.push((t) => { const u = (t * 0.25 + k / 5) % 1; s.position.set(0.7 + u * 0.8, 3 + u * 2.4, -0.4); s.scale.setScalar(0.6 + u * 2); s.material.opacity = 0.35 * (1 - u); }); } }
  for (let i = 0; i < 9; i++) put(box(1.6, 0.14, 0.8), M(0x6a4a2e), 17 + i * 0.9, 0.45, 8).rotation.y = Math.PI / 2; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) put(cyl(0.1, 0.1, 1.2), M(0x4a3420), 17 + i * 1.9, 0.1, 8 + s * 0.75);
  for (const [x, z] of [[1.6, 6], [-1.8, 1], [1.8, -4], [-1.6, -9], [6, 9], [-8, 9]]) { const y = gy(x, z); put(cyl(0.05, 0.08, 1.4), M(0x2a2f3a), x, y + 0.7, z); put(ball(0.16), B(0xffd98a), x, y + 1.5, z); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(halo), color: 0xffb050, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set(x, y + 1.5, z); s.scale.set(2.2, 2.2, 1); world.add(s); }
  for (let i = 0; i < 260; i++) { const a = rnd() * 6.283, d = 2 + rnd() * 20, x = Math.cos(a) * d, z = Math.sin(a) * d, h = hgt(x, z); if (h < 0.5) continue; if (i % 3) put(new THREE.ConeGeometry(0.09, 0.4 + rnd() * 0.3, 4), M(0x3f6a34), x, h + 0.18, z); else if (i % 2) put(ball(0.09), B([0x9ab8ff, 0xffb0d8, 0xfff0a0][i % 3 + (i % 5 === 0 ? 0 : 0)] || 0xffffff), x, h + 0.2, z); else { const b = put(ball(0.35), M(0x24482e, { flatShading: true }), x, h + 0.15, z); b.scale.y = 0.65; } }
  for (let i = 0; i < 46; i++) { const x = (rnd() - 0.5) * 30, z = (rnd() - 0.5) * 30, y = gy(x, z) + 0.6 + rnd() * 1.4, f = put(ball(0.05), B(0xd8ff7a, { transparent: true }), x, y, z); movers.push((t) => { f.position.set(x + Math.sin(t * 0.6 + i) * 0.9, y + Math.sin(t * 1.3 + i * 2) * 0.35, z + Math.cos(t * 0.5 + i * 3) * 0.9); f.material.opacity = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2.4 + i)); }); }
  /* the gallery rail you lean on during the night */
  const ty = hgt(LH[0], LH[1]) + 9, rail = new THREE.Group(); rail.position.set(LH[0], ty - 0.3, LH[1]); world.add(rail);
  put(new THREE.TorusGeometry(3.1, 0.09, 8, 48), M(0x2a2f3a, { metalness: 0.6, roughness: 0.3 }), 0, 0.95, 0, rail).rotation.x = Math.PI / 2; for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283; put(cyl(0.05, 0.05, 1), M(0x2a2f3a, { metalness: 0.6 }), Math.cos(a) * 3.1, 0.45, Math.sin(a) * 3.1, rail); } put(cyl(3.3, 2.1, 0.3, 32), M(0x8a8f9a), 0, -0.1, 0, rail);
  /* the water the beam really reaches: the same narrow angle the ships must be inside */
  const wedge = new THREE.Mesh(new THREE.RingGeometry(6, 55, 8, 1, Math.PI / 2 - 0.14, 0.28), B(0xfff1b0, { transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); wedge.rotation.x = -Math.PI / 2;
  const sweep = new THREE.Group(); sweep.position.set(LH[0], 0.4, LH[1]); sweep.add(wedge); world.add(sweep);
  return { tick: (t) => movers.forEach((f) => f(t)), beam(yaw, k) { sweep.rotation.y = yaw; wedge.material.opacity = k * 0.2; } };
}
export function makeShip(THREE, glow) {
  const g = new THREE.Group(), M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o }), put = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  const wood = M(0x8a4a2e), trim = M(0xd8b878), sail = M(0xf4ead0, { emissive: 0x504830, side: THREE.DoubleSide });
  put(new THREE.BoxGeometry(1.5, 0.7, 2.8), wood, 0, 0.45, -0.2); const bow = put(new THREE.ConeGeometry(0.76, 1.3, 4), wood, 0, 0.45, 1.85); bow.rotation.x = Math.PI / 2; bow.rotation.y = Math.PI / 4; put(new THREE.BoxGeometry(1.62, 0.12, 2.9), trim, 0, 0.82, -0.2); put(new THREE.BoxGeometry(1.2, 0.6, 0.8), wood, 0, 1.15, -1.2);
  for (const [z, h] of [[0.6, 2.8], [-0.45, 2.2]]) { put(new THREE.CylinderGeometry(0.05, 0.07, h, 6), wood, 0, 0.8 + h / 2, z); const s = put(new THREE.CylinderGeometry(0.9, 0.9, h * 0.62, 10, 1, true, -0.8, 1.6), sail, 0, 0.9 + h * 0.6, z - 0.75); s.scale.set(1.2, 1, 1); }
  for (const x of [-0.77, 0.77]) for (const z of [-1, -0.2, 0.6]) put(new THREE.BoxGeometry(0.04, 0.16, 0.2), new THREE.MeshBasicMaterial({ color: 0xffd27a }), x, 0.5, z);
  const l = glow("rgba(255,170,90,1)", 1.8); l.position.set(0, 2.1, -1.6); g.add(l); return g;
}
