/* The wild country round the valley: tarns, streams, forests, flower meadows and animals.
   It is scenery only. Lynx, otters and woodpeckers are left out on purpose: inside the valley their numbers are the score. */
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* where the water lies; the ground is shaped to hold it */
export function wildWater(HALF, riverW) {
  const lakes = [[-HALF - 52, 34, 17], [HALF + 58, -46, 20], [-24, HALF + 56, 18], [-HALF - 40, -HALF - 44, 14]].map(([x, z, r]) => ({ x, z, r, y: 0 }));
  const onRiver = (z) => [riverW(z), z], at = (l) => [l.x, l.z];
  const paths = [
    [at(lakes[0]), [-HALF - 58, HALF * 0.55], [-HALF - 34, HALF + 42], at(lakes[2])],
    [at(lakes[2]), [8, HALF + 40], [30, HALF + 62], onRiver(HALF + 48)],
    [at(lakes[3]), [-HALF * 0.55, -HALF - 56], [-10, -HALF - 36], onRiver(-HALF - 30)],
    [at(lakes[1]), [HALF + 30, -HALF * 0.8], [HALF + 4, -HALF - 30], onRiver(-HALF - 26)],
    [[HALF + 150, 70], [HALF + 92, 40], [HALF + 70, -4], at(lakes[1])]
  ];
  /* rounded polylines */
  const streams = paths.map((p) => { const out = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4);
    for (let k = 0; k < n; k++) { const u = k / n, w = Math.sin(u * Math.PI) * Math.sin(u * 9 + i * 2) * 5, dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; out.push([a[0] + dx * u - (dz / l) * w, a[1] + dz * u + (dx / l) * w]); } }
    out.push(p[p.length - 1]); return out; });
  const dots = streams.flat();
  const nearStream = (x, z) => { let d = 99; for (const [a, b] of dots) { if (Math.abs(a - x) < 12 && Math.abs(b - z) < 12) d = Math.min(d, Math.hypot(a - x, b - z)); } return d; };
  const nearLake = (x, z) => { let d = 999; for (const l of lakes) d = Math.min(d, Math.hypot(x - l.x, z - l.z) - l.r); return d; };
  /* h is the plain hill height at (x, z) */
  const carve = (x, z, h) => {
    if (Math.max(Math.abs(x), Math.abs(z)) <= HALF + 2) return h;
    for (const l of lakes) { const d = Math.hypot(x - l.x, z - l.z) - l.r; if (d < 14) { const k = clamp(d / 14, 0, 1); h = (l.y - 1.8) * (1 - k) + h * k; } }
    const s = nearStream(x, z); if (s < 6 && nearLake(x, z) > 0) h -= (1 - s / 6) * 1.6;
    return h;
  };
  return { lakes, streams, carve, nearStream, nearLake };
}

export function plantWilds({ THREE, scene, HALF, height, riverW, roadZ, water, make }) {
  const mat = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: true, ...o });
  const wet = mat(0x2f9fd6, { roughness: 0.2, metalness: 0.25, side: THREE.DoubleSide });
  /* tarns with a sandy rim */
  for (const l of water.lakes) {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(l.r + 4, 36), wet); disc.rotation.x = -Math.PI / 2; disc.position.set(l.x, l.y - 0.7, l.z); scene.add(disc);
  }
  /* streams follow the lie of the land */
  for (const p of water.streams) {
    const pos = [], ix = [];
    p.forEach(([x, z], i) => { const [ax, az] = p[Math.max(0, i - 1)], [bx, bz] = p[Math.min(p.length - 1, i + 1)], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, y = Math.max(height(x, z) + 0.9, -1.1);
      pos.push(x - (dz / l) * 2.6, y, z + (dx / l) * 2.6, x + (dz / l) * 2.6, y, z - (dx / l) * 2.6); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); scene.add(new THREE.Mesh(g, wet));
  }

  /* forests in patches, open flower meadows between them. Built once, no cast shadows, so phones keep up */
  const inst = (geo, color, max) => { const m = new THREE.InstancedMesh(geo, mat(color), max); m.count = 0; m.frustumCulled = false; scene.add(m); return m; };
  const leaf = new THREE.IcosahedronGeometry(1, 0), cone = new THREE.ConeGeometry(1, 1, 6), stem = new THREE.CylinderGeometry(0.2, 0.36, 1, 5);
  const V = { trunk: inst(stem, 0x6b4a2c, 3200), oak: inst(leaf, 0x2f7d32, 1300), lime: inst(leaf, 0x5da23a, 1300), gold: inst(leaf, 0x93b83e, 700), spruce: inst(cone, 0x1f5a42, 1900),
    bush: inst(leaf, 0x357a3b, 1100), rock: inst(new THREE.DodecahedronGeometry(1, 0), 0x9b9d94, 420), white: inst(leaf, 0xffffff, 500), yellow: inst(leaf, 0xffd23f, 500), pink: inst(leaf, 0xff7fb0, 500) };
  const d = new THREE.Object3D();
  const add = (m, x, y, z, sx, sy, sz, ry = 0) => { if (m.count >= m.instanceMatrix.count) return; d.position.set(x, y, z); d.scale.set(sx, sy, sz); d.rotation.set(0, ry, 0); d.updateMatrix(); m.setMatrixAt(m.count++, d.matrix); };
  const free = (x, z) => Math.max(Math.abs(x), Math.abs(z)) > HALF + 6 && Math.abs(x - riverW(z)) > 10 && Math.abs(z - roadZ) > 7 && water.nearStream(x, z) > 6 && water.nearLake(x, z) > 6;
  const R = HALF + 165;
  for (let gx = -R; gx < R; gx += 6.4) for (let gz = -R; gz < R; gz += 6.4) {
    const x = gx + (hash(gx, gz) - 0.5) * 5.6, z = gz + (hash(gz, gx) - 0.5) * 5.6; if (!free(x, z)) continue;
    const patch = Math.sin(x * 0.045 + Math.sin(z * 0.03) * 2) * Math.sin(z * 0.05 + 1) + Math.sin((x - z) * 0.021) * 0.5, k = hash(x, z), h = height(x, z), sz = 0.8 + hash(x * 2, z) * 0.9, far = Math.max(Math.abs(x), Math.abs(z)) > HALF + 100;
    if (patch > 0.02 && k < (far ? 0.6 : 0.8)) {
      if (Math.sin(x * 0.013) + Math.cos(z * 0.017) > 0.35) { add(V.trunk, x, h + 0.8 * sz, z, sz, 1.6 * sz, sz); add(V.spruce, x, h + 3.8 * sz, z, 1.7 * sz, 6.2 * sz, 1.7 * sz); }
      else { add(V.trunk, x, h + 1.4 * sz, z, sz, 2.8 * sz, sz); add([V.oak, V.lime, V.gold][(hash(z, x * 3) * 3) | 0], x, h + 3.7 * sz, z, 2.6 * sz, 2.2 * sz, 2.6 * sz, k * 6); }
    } else if (k < 0.3) add(V.bush, x, h + 0.4, z, 0.8 + k * 2, 0.7, 0.8 + k * 2, k * 9);
    else if (k > 0.965) add(V.rock, x, h + 0.6 * sz, z, 1.9 * sz, 1.3 * sz, 1.6 * sz, k * 9);
    else if (patch < -0.25 && !far) { const f = [V.white, V.yellow, V.pink][(Math.abs(Math.floor(x / 26) + Math.floor(z / 26))) % 3]; for (let j = 0; j < 4; j++) { const a = x + Math.cos(j * 1.9) * 2, b = z + Math.sin(j * 1.9) * 2; add(f, a, height(a, b) + 0.4, b, 0.34, 0.34, 0.34); } }
  }
  for (const m of Object.values(V)) m.instanceMatrix.needsUpdate = true;

  /* deer in the glades, rabbits in the meadows, ducks on the tarns, birds over the woods */
  const herd = [];
  const home = (kind, x, z, n, spread) => { for (let i = 0, got = 0; i < n * 6 && got < n; i++) { const a = x + (hash(i, x) - 0.5) * spread, b = z + (hash(z, i) - 0.5) * spread; if (!free(a, b)) continue; got++; const g = make[kind](); g.position.set(a, height(a, b), b); herd.push({ kind, g, x: a, z: b, ph: hash(a, b) * 6 }); } };
  [[-HALF - 34, -30], [-HALF - 46, 74], [HALF + 36, 44], [54, HALF + 40], [-70, -HALF - 34]].forEach(([x, z]) => home("deer", x, z, 4, 30));
  [[-HALF - 24, 6], [HALF + 26, -8], [-46, HALF + 26], [16, -HALF - 24]].forEach(([x, z]) => home("rabbit", x, z, 4, 22));
  const bird = (col, size) => { const g = new THREE.Group(), m = mat(col); const body = new THREE.Mesh(leaf, m); body.scale.set(0.3 * size, 0.28 * size, 0.7 * size); g.add(body);
    g.userData.w = [-1, 1].map((s) => { const w = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), m); w.scale.set(1 * size, 0.07, 0.36 * size); w.position.x = s * 0.6 * size; g.add(w); return w; }); scene.add(g); return g; };
  const ducks = water.lakes.flatMap((l, j) => [0, 1, 2, 3].map((k) => ({ g: bird(k % 2 ? 0x7a5532 : 0xf4efe2, 1.3), l, ph: k * 1.7 + j })));
  const flocks = water.lakes.flatMap((l, j) => Array.from({ length: 7 }, (_, k) => ({ g: bird(j % 2 ? 0x2b3138 : 0xfdfdf8, 1), l, ph: k * 0.16 + j, k })));

  return (t) => {
    for (const a of herd) { const u = t * (a.kind === "rabbit" ? 0.8 : 0.22) + a.ph, r = a.kind === "rabbit" ? 3 : 5, x = a.x + Math.cos(u) * r, z = a.z + Math.sin(u * 0.8) * r, dx = x - a.g.position.x, dz = z - a.g.position.z;
      a.g.position.set(x, height(x, z) + (a.kind === "rabbit" ? Math.abs(Math.sin(t * 6 + a.ph)) * 0.5 : 0), z); if (dx * dx + dz * dz > 1e-5) a.g.rotation.y = Math.atan2(dx, dz); (a.g.userData.legs || []).forEach((l, j) => (l.rotation.x = Math.sin(t * (a.kind === "rabbit" ? 6 : 1.4) + j * 1.7) * 0.4)); }
    for (const b of ducks) { const u = t * 0.18 + b.ph; b.g.position.set(b.l.x + Math.cos(u) * b.l.r * 0.55, b.l.y - 0.5, b.l.z + Math.sin(u) * b.l.r * 0.55); b.g.rotation.y = -u; }
    for (const b of flocks) { const u = t * 0.2 + b.ph; b.g.position.set(b.l.x + Math.cos(u) * (30 + (b.k % 3) * 4), 34 + (b.k % 3) * 2, b.l.z + Math.sin(u) * (26 + (b.k % 2) * 5)); b.g.rotation.y = -u; b.g.userData.w.forEach((w, i) => (w.rotation.z = Math.sin(t * 6 + b.k) * (i ? -0.5 : 0.5))); }
  };
}
