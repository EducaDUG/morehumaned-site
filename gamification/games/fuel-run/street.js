/* The living street around Fuel Run: two rows of buildings, lamps, traffic lights, flags, bridges, trees, traffic and balloons.
   The road runs along +x. street(S3, L, height, world) -> tick(dt, t, carX) */
export function street(S3, L, height, world) {
  const { THREE } = S3, items = [], movers = [];
  let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, pick = (a) => a[Math.floor(rnd() * a.length)];
  const faces = [["#f3d2a2", "#6fb7d8"], ["#d86a52", "#ffe7a8"], ["#4a78c8", "#cfeaff"], ["#f4efe4", "#4a5a72"], ["#c9a0dc", "#fff2c0"], ["#5aa890", "#eaffff"]].map(([wall, pane]) => {
    const c = document.createElement("canvas"); c.width = 128; c.height = 256; const x = c.getContext("2d"); x.fillStyle = wall; x.fillRect(0, 0, 128, 256);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) { x.fillStyle = "#fff8"; x.fillRect(9 + i * 30, 12 + j * 30, 22, 24); x.fillStyle = (i + j * 3) % 5 === 0 ? "#ffd86a" : pane; x.fillRect(11 + i * 30, 14 + j * 30, 18, 20); }
    x.fillStyle = "#3a2a22"; x.fillRect(0, 226, 128, 30); x.fillStyle = "#ffe9b0"; x.fillRect(8, 230, 46, 22); x.fillRect(74, 230, 46, 22);
    const t = new THREE.CanvasTexture(c); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, emissive: 0x222222, emissiveMap: t }); });
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const at = (x, z, dy = 0) => { const g = S3.group(x, height(L, x) + dy, z, world); items.push({ g, x }); return g; };
  const calm = (g) => g.traverse((o) => (o.castShadow = false));
  const x0 = -30, x1 = L.len + 150;
  /* buildings shoulder to shoulder */
  for (const side of [-1, 1]) for (let x = x0; x < x1; ) {
    const w = 5 + rnd() * 4, H = 5 + rnd() * rnd() * 13, z = side * (10.5 + rnd() * 1.5), g = at(x + w / 2, z), m = pick(faces);
    const b = new THREE.Mesh(unit, m); b.scale.set(w - 0.3, H, 5); b.position.y = H / 2 - 0.5; g.add(b);
    const k = rnd(); if (k < 0.4) { const roof = S3.cone(w * 0.66, 2.2, pick([0xb8442f, 0x7a4a9a, 0x2f7f8a]), 0, H + 0.6, 0, g, 4); roof.rotation.y = Math.PI / 4; } else { S3.box(w, 0.4, 5.3, 0xf6ead2, 0, H - 0.35, 0, g); if (k > 0.7) { S3.cyl(0.9, 0.9, 1.4, 0x8a5a3a, 0, H + 0.7, 0, g); S3.cone(1.1, 0.8, 0x5a3a28, 0, H + 1.8, 0, g); } }
    S3.box(w - 0.6, 0.18, 1.3, pick([0xff5a6a, 0x2ab8c8, 0xffc533, 0x5ac85a]), 0, 2.3, -side * 2.9, g);
    calm(g); x += w; }
  /* street furniture on both pavements */
  for (let x = x0, i = 0; x < x1; x += 11, i++) for (const side of [-1, 1]) {
    const g = at(x + (side > 0 ? 5 : 0), side * 6.1), kind = (i + (side > 0 ? 2 : 0)) % 4;
    if (kind === 0 || kind === 2) { S3.cyl(0.09, 0.13, 4, 0x2a3040, 0, 2, 0, g); S3.box(0.12, 0.12, 1.2, 0x2a3040, 0, 4, -side * 0.55, g); S3.ball(0.28, 0xffe6a0, 0, 3.9, -side * 1.1, g, { emissive: 0xffc850 }); }
    else if (kind === 1) { S3.cyl(0.2, 0.28, 1.6, 0x7a4a2a, 0, 0.8, 0, g); S3.ball(1.15, 0x3f9a4a, 0, 2.4, 0, g); S3.ball(0.8, 0x56b45a, 0.5, 3.1, 0.3, g); S3.box(1.2, 0.35, 1.2, 0x8a6a4a, 0, 0.15, 0, g); }
    else if (i % 8 === 3) { S3.cyl(0.1, 0.1, 3.6, 0x333a48, 0, 1.8, 0, g); S3.box(0.5, 1.5, 0.5, 0x1b1f2a, 0, 4.2, 0, g); [[0xff4a3a, 4.65], [0xffc533, 4.2], [0x3aff7a, 3.75]].forEach(([c, y], n) => S3.ball(0.16, c, -0.26, y, 0, g, { emissive: n === 2 ? c : 0x111111 })); }
    else { S3.cyl(0.07, 0.07, 4.6, 0xd8dde4, 0, 2.3, 0, g); const f = S3.box(1.6, 0.9, 0.06, pick([0xff5a6a, 0x3a8ae8, 0xffc533, 0x8a5ae8]), 0.85, 4.1, 0, g); movers.push((dt, t) => (f.rotation.y = Math.sin(t * 3 + x) * 0.3)); }
    calm(g); }
  /* bridges and bunting to drive under */
  for (let x = 45, i = 0; x < L.len; x += 85, i++) { const g = at(x, 0);
    if (i % 2 === 0) { for (const side of [-1, 1]) S3.box(2.4, 6.4, 2, 0xd9a86a, 0, 3.2, side * 7.6, g); S3.box(2.4, 1.1, 17, 0xe8bc80, 0, 6.6, 0, g); for (let z = -8; z <= 8; z += 1) S3.box(0.25, 0.8, 0.25, 0xf6e4c4, -1.1, 7.5, z, g); S3.box(0.35, 0.18, 17, 0xf6e4c4, -1.1, 8, 0, g); const s = S3.label(i % 4 ? "★ TOWN AHEAD ★" : "⛽ FUEL RUN ⛽", { h: 1.1, bg: "#22306a" }); s.position.set(-1.4, 6.6, 0); s.material.depthTest = true; g.add(s); }
    else for (let z = -6, n = 0; z <= 6; z += 0.9, n++) { const f = S3.cone(0.32, 0.7, [0xff5a6a, 0xffd23f, 0x3ac8e8, 0x8adf5a, 0xc77dff][n % 5], 0, 6.2 - Math.cos((z / 6) * 1.57) * 0.8, z, g); f.rotation.x = Math.PI; }
    calm(g); }
  const traffic = [];
  /* traffic coming the other way, and hot air balloons */
  for (let i = 0; i < 7; i++) { const g = S3.group(0, 0, 2.5, world), c = pick([0x2a7ae8, 0xffc533, 0x3ac86a, 0xb45ae8, 0xf4f4f4]), bus = i % 3 === 2; S3.box(bus ? 6 : 3, bus ? 2 : 0.8, 1.9, c, 0, bus ? 1.6 : 0.9, 0, g); S3.box(bus ? 5.6 : 1.6, 0.55, 1.95, 0x9fdcff, 0, bus ? 2 : 1.55, 0, g); for (const x of [-1, 1]) for (const z of [-0.95, 0.95]) S3.cyl(0.42, 0.42, 0.3, 0x222222, x * (bus ? 2.2 : 1), 0.45, z, g).rotation.x = Math.PI / 2; for (const z of [-0.55, 0.55]) S3.ball(0.16, 0xfff6c0, bus ? -3.05 : -1.55, 1, z, g, { emissive: 0xffe080 }); calm(g);
    traffic.push({ g, half: bus ? 3 : 1.5 }); let x = 30 + i * 37; movers.push((dt, t, car) => { x -= dt * (6 + (i % 3)); if (x < car - 15) x += 260; g.position.set(x, height(L, x), 2.5); }); }
  for (let i = 0; i < 4; i++) { const g = S3.group(0, 0, 0, world), c = pick([0xe8456a, 0xffb02a, 0x7a5ae8, 0x2ab8c8]); const b = S3.ball(2.4, c, 0, 0, 0, g); b.scale.y = 1.25; S3.cone(1.1, 1.3, c, 0, -3.1, 0, g).rotation.x = Math.PI; S3.box(1, 0.8, 1, 0x8a5a30, 0, -4.5, 0, g); calm(g);
    movers.push((dt, t, car) => g.position.set(car + 55 + i * 28, 22 + Math.sin(t * 0.4 + i * 2) * 2 + i * 2, (i % 2 ? 1 : -1) * (14 + i * 4))); }
  const tick = (dt, t, car) => { items.forEach((o) => (o.g.visible = o.x > car - 22 && o.x < car + 165)); movers.forEach((f) => f(dt, t, car)); };
  tick.traffic = traffic; return tick;
}
