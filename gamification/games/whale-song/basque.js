/* The Basque coast at Hondarribia, seen when the whale surfaces in the Bay of Biscay: the harbour quay with the white
   fishermen's houses and their painted balconies, the walled old town and church tower, green fields with baserri
   farmhouses, the Jaizkibel ridge, the three peaks of Aiako Harria, the Higuer lighthouse and bright fishing boats.
   Seen from the sea, so everything faces +z. */
export function basque({ THREE, lin, land, rnd, movers, spot }) {
  const mats = new Map(), M = (c) => { if (!mats.has(c)) mats.set(c, new THREE.MeshStandardMaterial({ color: lin(c), roughness: 0.85, flatShading: true, emissive: lin(c).multiplyScalar(0.12) })); return mats.get(c); };
  const geos = new Map(), geo = (key, make) => { if (!geos.has(key)) geos.set(key, make()); return geos.get(key); };
  const unit = () => geo("box", () => new THREE.BoxGeometry(1, 1, 1));
  const put = (g, m, x, y, z, p = land) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
  const box = (c, w, h, d, x, y, z, p) => { const o = put(unit(), M(c), x, y, z, p); o.scale.set(w, h, d); return o; };
  const ball = () => geo("ball", () => new THREE.IcosahedronGeometry(1, 2));
  /* a gabled roof whose ridge runs front to back, so the gable faces the sea, as on a baserri */
  const prism = () => geo("roof", () => { const g = new THREE.BufferGeometry(), a = [-0.5, 0, 0.5], b = [0.5, 0, 0.5], c = [0, 1, 0.5], d = [-0.5, 0, -0.5], e = [0.5, 0, -0.5], f = [0, 1, -0.5];
    g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c, e, d, f, a, c, f, a, f, d, b, e, f, b, f, c].flat(), 3)); g.computeVertexNormals(); return g; });
  const roof = (c, w, h, d, x, y, z, p) => { const o = put(prism(), M(c), x, y, z, p); o.scale.set(w, h, d); return o; };
  const group = (x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); land.add(g); return g; };
  const RED = 0xc8281e, BLUE = 0x1c5cb0, GREEN = 0x1f8048, ORANGE = 0xe8781c, WHITE = 0xfbf6ea, TILE = 0xb4462c, STONE = 0xb9ab92, WOOD = 0x6a4326;

  /* a tall, narrow fishermen's house: stone door, then a balcony and two shutters on every floor, all in one paint colour */
  const fishHouse = (x, y, z, w, floors, paint) => {
    const g = group(x, y, z), h = floors * 2.5 + 0.4;
    box(WHITE, w, h, 3.4, 0, h / 2, 0, g); box(STONE, w + 0.1, 2.4, 0.1, 0, 1.2, 1.74, g); box(paint, w * 0.34, 1.9, 0.14, 0, 0.95, 1.8, g);
    for (let f = 1; f < floors; f++) { const fy = f * 2.5 + 0.2;
      for (const e of [-1, 1]) { box(0x30404c, w * 0.2, 1.4, 0.08, e * w * 0.22, fy + 0.95, 1.74, g); box(paint, w * 0.09, 1.5, 0.12, e * w * 0.38, fy + 0.95, 1.77, g); }
      box(paint, w * 0.98, 0.18, 0.9, 0, fy + 0.1, 2.1, g); box(paint, w * 0.98, 0.14, 0.12, 0, fy + 1.0, 2.5, g);
      for (let i = 0; i < 6; i++) box(paint, 0.09, 0.9, 0.09, -w * 0.46 + i * w * 0.184, fy + 0.55, 2.5, g);
      if (rnd() < 0.6) for (let i = 0; i < 4; i++) box(i % 2 ? 0xe83860 : 0x3f9a3a, 0.3, 0.3, 0.3, -w * 0.3 + i * w * 0.2, fy + 1.2, 2.5, g); }
    roof(TILE, w + 0.35, 1.5, 4, 0, h, 0, g); box(paint, 0.14, 0.14, 4.1, 0, h + 1.5, 0, g);
  };

  /* a baserri: a wide standalone farmhouse. Animals below (big arched door), family above (windows and balcony), hay under the low roof */
  const baserri = (x, y, z, s) => {
    const g = group(x, y, z); g.scale.setScalar(s); g.rotation.y = -Math.atan2(x, -z) * 0.7;
    box(STONE, 8, 2.6, 5, 0, 1.3, 0, g); box(WHITE, 8, 2.4, 5, 0, 3.8, 0, g); box(0x5a3018, 1.9, 1.8, 0.1, 0, 0.9, 2.56, g);
    put(geo("arch", () => new THREE.CylinderGeometry(0.95, 0.95, 0.1, 16, 1, false, Math.PI / 2, Math.PI)), M(0x5a3018), 0, 1.8, 2.56, g).rotation.x = Math.PI / 2;
    for (const e of [-2.8, 2.8]) box(0x30404c, 0.9, 0.9, 0.1, e, 1.4, 2.54, g);
    for (const e of [-2.7, -0.9, 0.9, 2.7]) { box(0x30404c, 0.8, 1.2, 0.1, e, 3.8, 2.54, g); box(RED, 1.1, 0.14, 0.14, e, 4.5, 2.58, g); }
    box(WOOD, 8.2, 0.16, 0.9, 0, 3.05, 2.9, g); box(WOOD, 8.2, 0.12, 0.12, 0, 4.0, 3.3, g); for (let i = 0; i < 12; i++) box(WOOD, 0.1, 0.95, 0.1, -3.9 + i * 0.71, 3.55, 3.3, g);
    roof(WHITE, 8, 2.4, 5, 0, 5, 0, g); roof(TILE, 9.6, 2.75, 4.9, 0, 5.05, -0.35, g);
    for (let i = -2; i <= 2; i++) box(RED, 0.18, 2.1 - Math.abs(i) * 0.5, 0.1, i * 1.3, 5 + (2.1 - Math.abs(i) * 0.5) / 2, 2.55, g);
    box(WOOD, 8, 0.18, 0.12, 0, 5.05, 2.56, g); box(0x30404c, 0.9, 0.8, 0.1, 0, 5.75, 2.62, g); box(0x8a5a40, 0.6, 1.4, 0.6, 2.4, 6.6, -0.5, g);
  };

  const hill = (x, z, w, h, col, d = w * 0.6) => { const m = put(ball(), M(col), x, -1, z); m.scale.set(w, h, d); return m; };
  const tree = (x, y, z, s) => { box(WOOD, 0.3 * s, 1.2 * s, 0.3 * s, x, y + 0.6 * s, z); put(ball(), M(s > 1.1 ? 0x2c6a32 : 0x3f8a3c), x, y + 1.9 * s, z).scale.set(s, 1.15 * s, s); };
  const sheep = (x, y, z) => { put(ball(), M(0xfffaf0), x, y + 0.45, z).scale.set(0.65, 0.45, 0.45); box(0x2a241e, 0.3, 0.3, 0.3, x + 0.65, y + 0.65, z); };

  /* Jaizkibel: one long green ridge on the left. Aiako Harria: three rocky crowns far inland */
  for (const [x, w, h] of [[-190, 80, 40], [-120, 70, 50], [-62, 55, 34]]) hill(x, -250, w, h, 0x3d6a4a, 40);
  for (const [x, h] of [[24, 56], [44, 70], [66, 60]]) { put(geo("peak", () => new THREE.ConeGeometry(1, 1, 6)), M(0x6a7a8a), x, h / 2 - 2, -300).scale.set(22, h, 18); }
  for (let i = 0; i < 12; i++) hill(-150 + i * 30 + rnd() * 10, -185 - rnd() * 30, 30 + rnd() * 16, 16 + rnd() * 12, [0x3f7a44, 0x4a8848, 0x356a40][i % 3]);
  /* patchwork fields, farmhouses, woods and sheep on the middle hills */
  for (const [x, z, w, h, c] of [[-70, -120, 34, 17, 0x57a344], [-18, -132, 40, 22, 0x6ab04a], [34, -118, 34, 16, 0x4f9a40], [80, -130, 36, 19, 0x62a846]]) {
    hill(x, z, w, h, c, w * 0.7);
    const top = (dx, dz) => -1 + h * Math.sqrt(Math.max(0, 1 - (dx / w) ** 2 - (dz / (w * 0.7)) ** 2));
    for (let i = 0; i < 9; i++) { const dx = (rnd() - 0.5) * w * 1.4, dz = (0.15 + rnd() * 0.6) * w * 0.7; tree(x + dx, top(dx, dz) - 0.3, z + dz, 0.9 + rnd() * 0.8); }
    for (let i = 0; i < 6; i++) { const dx = (rnd() - 0.2) * w * 0.6, dz = (0.45 + rnd() * 0.3) * w * 0.7; sheep(x + dx, top(dx, dz) - 0.1, z + dz); }
  }
  hill(-54, -96, 20, 15, 0x66ae46, 13); hill(-46, -122, 24, 27, 0x4f9a40, 14);
  baserri(-53, 13.4, -93, 1.55); baserri(-45, 25.4, -119, 1.6); baserri(30, 9.5, -96, 1.1); baserri(-86, 8, -100, 1);
  for (const [x, y, z] of [[-64, 11, -90], [-42, 11, -89], [-55, 23, -117], [-35, 23, -118]]) tree(x, y, z, 1.6);
  for (const [x, y, z] of [[-60, 12, -87], [-50, 12.4, -86], [-46, 12, -88]]) sheep(x, y, z);

  /* the walled old town on its hill, with the tall church tower of Santa María */
  { const x = -18, z = -86; hill(x, z, 20, 8, 0x5a9a44, 12);
    box(0xc8b48a, 30, 4, 2, x, 6, z + 9); for (let i = 0; i < 15; i++) box(0xc8b48a, 1.1, 0.8, 2, x - 14 + i * 2, 8.4, z + 9);
    for (let i = 0; i < 7; i++) { const hx = x - 12 + i * 4, h = 3 + rnd() * 2.4; box([WHITE, 0xf2dcb4, 0xe8c890][i % 3], 3.4, h, 3, hx, 7 + h / 2, z + 5); roof(TILE, 3.8, 1.3, 3.4, hx, 7 + h, z + 5); }
    box(0xd8c49a, 9, 8, 5, x + 2, 11, z); roof(TILE, 9.6, 2.4, 5.4, x + 2, 15, z); box(0xd8c49a, 3.6, 17, 3.6, x - 4, 14.5, z + 1);
    for (const yy of [17, 20.5]) box(0x4a3a2a, 1, 1.8, 0.1, x - 4, yy, z + 2.86);
    put(ball(), M(0x8a3a2a), x - 4, 23.4, z + 1).scale.set(2, 1.7, 2); box(0xd8c49a, 1.2, 2, 1.2, x - 4, 25.6, z + 1); put(ball(), M(0x8a3a2a), x - 4, 27, z + 1).scale.set(0.9, 0.9, 0.9); box(0x222222, 0.14, 1.6, 0.14, x - 4, 28.4, z + 1); box(0x222222, 0.8, 0.14, 0.14, x - 4, 28.6, z + 1); }

  /* La Marina: the stone quay and its row of painted houses */
  box(STONE, 50, 2.2, 9, -22, 0.6, -62); box(0x8a7e6a, 50, 0.3, 0.3, -22, 1.6, -57.4);
  const PAINT = [RED, BLUE, GREEN, ORANGE];
  let hx = -45; for (let i = 0; hx < 1; i++) { const w = 3.4 + rnd() * 1.2; fishHouse(hx + w / 2, 1.7, -63.5 - (i % 3) * 0.5, w, 3 + (i % 4 === 1 ? 1 : 0), PAINT[i % 4]); hx += w + 0.12; }
  for (let i = 0; i < 6; i++) tree(-43 + i * 8.4, 1.7, -58.6, 0.8);

  /* breakwater with the Higuer lighthouse on the right */
  { const [x, z] = spot(4, 100); for (let i = 0; i < 9; i++) put(ball(), M(0x8a8478), x - 8 + i * 2.2, 0.3, z + rnd() * 2).scale.set(2, 1.5 + rnd(), 2);
    hill(x + 12, z - 4, 11, 7, 0x6a8a50); box(WHITE, 5, 3, 3.6, x + 12, 7.2, z - 2); roof(TILE, 5.4, 1.4, 4, x + 12, 8.7, z - 2); box(WHITE, 2.2, 8, 2.2, x + 15, 9.5, z - 1.5); box(0xfff2a0, 1.7, 1.4, 1.7, x + 15, 14.2, z - 1.5); box(RED, 2.4, 0.5, 2.4, x + 15, 15.2, z - 1.5); }

  /* bright wooden fishing boats bobbing by the quay */
  for (const [x, z, c, t] of [[-31, -52, BLUE, RED], [-20, -49, RED, WHITE], [-9, -53, GREEN, ORANGE], [3, -46, ORANGE, BLUE], [-27, -38, WHITE, GREEN]]) {
    const g = group(x, 0.5, z); box(c, 4.6, 0.9, 1.7, 0, 0.3, 0, g); roof(c, 1.7, 1.5, 0.9, -2.3, 0.3, 0, g).rotation.set(Math.PI / 2, 0, Math.PI / 2); roof(c, 1.7, 1.5, 0.9, 2.3, 0.3, 0, g).rotation.set(Math.PI / 2, 0, -Math.PI / 2);
    box(t, 4.7, 0.2, 1.8, 0, 0.82, 0, g); box(WHITE, 1.4, 1.1, 1.2, -0.7, 1.45, 0, g); box(t, 1.6, 0.18, 1.4, -0.7, 2.1, 0, g); box(WOOD, 0.14, 2.6, 0.14, 1, 2.2, 0, g); box(RED, 0.8, 0.5, 0.05, 1.45, 3.2, 0, g);
    movers.push((tm) => { g.position.y = 0.5 + Math.sin(tm * 1.4 + x) * 0.18; g.rotation.z = Math.sin(tm * 1.1 + z) * 0.05; });
  }
}
