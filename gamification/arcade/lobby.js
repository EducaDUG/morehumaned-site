/* The Library lobby (computers): a panelled round reading room with a door to each wing,
   bookcases, a chandelier, a coffered ceiling and a brass-mounted Earth globe.
   Earth map: NASA "Land shallow topo" (public domain), see img/credits.json. */
/* NASA's map has near-black oceans, so lift them for a bright library globe */
export function earthTexture(THREE, aniso = 4, done) {
  const c = document.createElement("canvas"); c.width = 2048; c.height = 1024;
  const g = c.getContext("2d"); g.fillStyle = "#1d5f8f"; g.fillRect(0, 0, 2048, 1024);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = aniso;
  const img = new Image();
  img.onload = () => { g.drawImage(img, 0, 0, 2048, 1024); g.globalCompositeOperation = "screen"; g.fillStyle = "#154a72"; g.fillRect(0, 0, 2048, 1024); t.needsUpdate = true; if (done) done(); };
  img.src = "img/earth.jpg";
  return t;
}

export function buildLobby({ THREE, lobby, wings, R, renderer, coarse, plate, label }) {
  const WALL = R + 0.6, H = 3.6, doors = [], labels = [];
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const tex = (w, h, draw, rx = 1, ry = 1) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = aniso;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
  };
  const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7, metalness: 0 }, o));
  const add = (parent, geo, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

  /* wood grain, used for floor boards, panelling, doors and furniture */
  const grain = (g, x, y, w, h, hue, light) => {
    g.fillStyle = `hsl(${hue} 45% ${light}%)`; g.fillRect(x, y, w, h);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    for (let i = 0; i < w / 2.2; i++) {
      g.strokeStyle = `hsla(${hue - 4} 50% ${light + (rnd() < 0.5 ? -9 : 7)}% / ${0.12 + rnd() * 0.3})`; g.lineWidth = 0.5 + rnd() * 1.8;
      const px = x + rnd() * w, wob = (rnd() - 0.5) * 14;
      g.beginPath(); g.moveTo(px, y); g.bezierCurveTo(px + wob, y + h * 0.33, px - wob, y + h * 0.66, px + wob * 0.4, y + h); g.stroke();
    }
    g.restore();
  };
  const parquet = tex(1024, 1024, (g) => {
    const s = 128;
    for (let ty = 0; ty < 8; ty++) for (let tx = 0; tx < 8; tx++) {
      g.save(); g.translate(tx * s + s / 2, ty * s + s / 2); if ((tx + ty) % 2) g.rotate(Math.PI / 2);
      for (let i = 0; i < 4; i++) { grain(g, -s / 2 + i * 32, -s / 2, 31, s - 1, 26 + rnd() * 6, 27 + rnd() * 13); }
      g.restore();
    }
  }, 2, 2);
  const panelTex = tex(512, 512, (g, w, h) => grain(g, 0, 0, w, h, 23, 22));
  const oak = std(0xffffff, { map: panelTex, roughness: 0.55 });
  const oakDark = std(0x9a8270, { map: panelTex, roughness: 0.6 });
  const brass = std(0xd9b25a, { roughness: 0.28, metalness: 0.75, emissive: 0x3a2a0a });

  /* floor and rug */
  const floor = add(lobby, new THREE.CircleGeometry(WALL, 72), std(0xffffff, { map: parquet, roughness: 0.38, metalness: 0.05 }), 0, 0, 0, false); floor.rotation.x = -Math.PI / 2;
  const rugTex = tex(1024, 1024, (g) => {
    g.translate(512, 512);
    const disc = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); };
    disc(512, "#3d0f14"); disc(492, "#c29a4a"); disc(480, "#6e1b22"); disc(420, "#c29a4a"); disc(410, "#1d2b45"); disc(360, "#c29a4a"); disc(352, "#7d232a");
    for (let i = 0; i < 48; i++) { g.save(); g.rotate((i / 48) * Math.PI * 2); g.fillStyle = "#d9bd7c"; g.beginPath(); g.moveTo(0, -450); g.lineTo(12, -436); g.lineTo(0, -422); g.lineTo(-12, -436); g.fill(); g.fillStyle = "#c29a4a"; g.beginPath(); g.ellipse(0, -385, 8, 20, 0, 0, 7); g.fill(); g.restore(); }
    for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 16; i++) { g.save(); g.rotate((i / 16) * Math.PI * 2 + ring * 0.2); g.fillStyle = ["#a8494a", "#c29a4a", "#1d2b45"][ring]; g.beginPath(); g.ellipse(0, -300 + ring * 78, 22 - ring * 4, 44 - ring * 8, 0, 0, 7); g.fill(); g.restore(); }
    disc(78, "#1d2b45"); disc(52, "#c29a4a"); disc(28, "#6e1b22");
    for (let i = 0; i < 26000; i++) { const a = rnd() * 7, r = Math.sqrt(rnd()) * 505; g.fillStyle = rnd() < 0.5 ? "#00000030" : "#ffffff18"; g.fillRect(Math.cos(a) * r, Math.sin(a) * r, 2, 2); }
  });
  const rug = add(lobby, new THREE.CircleGeometry(2.35, 72), std(0xffffff, { map: rugTex, roughness: 0.96 }), 0, 0.012, 0, false); rug.rotation.x = -Math.PI / 2;

  /* walls: damask paper above, raised oak panelling below */
  const damask = tex(256, 256, (g, w, h) => {
    g.fillStyle = "#1e3a2e"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() < 0.5 ? "#ffffff0a" : "#00000018"; g.fillRect(rnd() * w, rnd() * h, 1, 2 + rnd() * 3); }
    const motif = (x, y) => { g.save(); g.translate(x, y); g.fillStyle = "#264737"; for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.ellipse(0, -26, i % 2 ? 6 : 10, i % 2 ? 16 : 24, 0, 0, 7); g.fill(); } g.fillStyle = "#6f6540"; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); g.restore(); };
    motif(64, 64); motif(192, 192); motif(-64 + 256, 64 - 0); motif(64, 192);
  }, 18, 3);
  add(lobby, new THREE.CylinderGeometry(WALL, WALL, H, 72, 1, true), std(0xffffff, { map: damask, side: THREE.BackSide, roughness: 0.92 }), 0, H / 2, 0, false);
  const panels = 40;
  for (let i = 0; i < panels; i++) {
    const a = (i / panels) * Math.PI * 2, p = new THREE.Group(); p.position.set(Math.sin(a) * (WALL - 0.04), 0, Math.cos(a) * (WALL - 0.04)); p.rotation.y = a + Math.PI; lobby.add(p);
    const w = (2 * Math.PI * WALL) / panels + 0.02;
    add(p, box(w, 0.98, 0.04), oak, 0, 0.52, 0, false); add(p, box(w * 0.7, 0.62, 0.035), oakDark, 0, 0.55, 0.035, false); add(p, box(w * 0.56, 0.48, 0.03), oak, 0, 0.55, 0.055, false);
    add(p, box(w, 0.09, 0.09), oakDark, 0, 1.05, 0.03, false); add(p, box(w, 0.14, 0.08), oakDark, 0, 0.07, 0.025, false);
    add(p, box(w, 0.2, 0.14), oak, 0, H - 0.12, 0.05, false); add(p, box(w, 0.035, 0.18), brass, 0, H - 0.25, 0.05, false);
  }

  /* ceiling with beams */
  const ceil = add(lobby, new THREE.CircleGeometry(WALL, 72), std(0x6b5646, { map: panelTex }), 0, H, 0, false); ceil.rotation.x = Math.PI / 2;
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, b = add(lobby, box(0.16, 0.12, WALL), oakDark, Math.sin(a) * WALL / 2, H - 0.06, Math.cos(a) * WALL / 2, false); b.rotation.y = a; }
  for (const r of [1.4, 3.0]) { const t = add(lobby, new THREE.TorusGeometry(r, 0.07, 8, 72), oak, 0, H - 0.08, 0, false); t.rotation.x = Math.PI / 2; }

  /* chandelier */
  const glow = new THREE.MeshBasicMaterial({ color: 0xfff0c4 });
  const halo = tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 62); r.addColorStop(0, "rgba(255,226,160,.85)"); r.addColorStop(1, "rgba(255,210,130,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const haloM = new THREE.SpriteMaterial({ map: halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const spark = (parent, x, y, z, s) => { const sp = new THREE.Sprite(haloM); sp.position.set(x, y, z); sp.scale.set(s, s, 1); parent.add(sp); };
  add(lobby, new THREE.CylinderGeometry(0.015, 0.015, 0.45, 8), brass, 0, H - 0.22, 0, false);
  const hoop = add(lobby, new THREE.TorusGeometry(0.55, 0.025, 10, 48), brass, 0, 3.05, 0, false); hoop.rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, x = Math.sin(a) * 0.55, z = Math.cos(a) * 0.55;
    const arm = add(lobby, box(0.014, 0.014, 0.55), brass, x / 2, 3.1, z / 2, false); arm.rotation.y = a;
    add(lobby, new THREE.CylinderGeometry(0.018, 0.018, 0.1, 8), std(0xf4ecd8), x, 3.11, z, false);
    add(lobby, new THREE.SphereGeometry(0.03, 8, 8), glow, x, 3.19, z, false); spark(lobby, x, 3.19, z, 0.34);
  }

  /* wall sconces and bookcases, one bay between each pair of doors */
  const cols = [0x6e1f26, 0x1f4560, 0x9c7a2c, 0x33522a, 0x4f345f, 0x7c421f, 0xcfc4a6, 0x243029];
  const books = [], shelfY = [0.16, 0.66, 1.16, 1.66, 2.16];
  wings.forEach((w, i) => {
    const a = (i / wings.length) * Math.PI * 2 + Math.PI + Math.PI / wings.length;
    const b = new THREE.Group(); b.position.set(Math.sin(a) * (R + 0.34), 0, Math.cos(a) * (R + 0.34)); b.rotation.y = a + Math.PI; lobby.add(b);
    add(b, box(1.9, 2.75, 0.06), oakDark, 0, 1.375, -0.14, false);
    for (const x of [-0.95, 0.95]) add(b, box(0.1, 2.75, 0.34), oak, x, 1.375, 0);
    add(b, box(2.14, 0.16, 0.44), oak, 0, 2.82, 0.02); add(b, box(2.06, 0.12, 0.4), oak, 0, 0.06, 0.01);
    shelfY.forEach((y) => {
      add(b, box(1.82, 0.045, 0.32), oak, 0, y, 0);
      let x = -0.86;
      while (x < 0.82) {
        const bw = 0.035 + rnd() * 0.05, bh = 0.27 + rnd() * 0.15;
        if (rnd() < 0.07) { x += 0.1; continue; }
        books.push({ group: b, x: x + bw / 2, y: y + 0.023 + bh / 2, w: bw - 0.005, h: bh, color: cols[Math.floor(rnd() * cols.length)] });
        x += bw;
      }
    });
    for (const x of [-1.3, 1.3]) { add(b, box(0.1, 0.22, 0.04), brass, x, 2.05, -0.18, false); add(b, new THREE.CylinderGeometry(0.05, 0.085, 0.13, 12, 1, true), std(0xf2deae, { emissive: 0x9a7630, side: THREE.DoubleSide }), x, 2.2, -0.08, false); spark(b, x, 2.2, -0.06, 0.62); }
  });
  lobby.updateMatrixWorld(true);
  const bookMesh = new THREE.InstancedMesh(box(1, 1, 0.22), std(0xffffff, { roughness: 0.62 }), books.length);
  const bandMesh = new THREE.InstancedMesh(box(1, 0.018, 0.224), brass, books.length);
  const o = new THREE.Object3D(), inv = new THREE.Matrix4().copy(lobby.matrixWorld).invert(), col = new THREE.Color();
  books.forEach((k, i) => {
    o.position.set(k.x, k.y, 0.02); o.scale.set(k.w, k.h, 1); o.updateMatrix(); bookMesh.setMatrixAt(i, inv.clone().multiply(k.group.matrixWorld).multiply(o.matrix));
    bookMesh.setColorAt(i, col.setHex(k.color).convertSRGBToLinear());
    o.position.y += k.h * 0.28; o.scale.set(k.w * 1.02, 1, 1); o.updateMatrix(); bandMesh.setMatrixAt(i, inv.clone().multiply(k.group.matrixWorld).multiply(o.matrix));
  });
  lobby.add(bookMesh, bandMesh);

  /* doors: moulded oak frame, arched fanlight, two leaves standing ajar onto warm light */
  const warm = tex(128, 256, (g) => { const r = g.createRadialGradient(64, 170, 8, 64, 150, 170); r.addColorStop(0, "#fff0c2"); r.addColorStop(0.45, "#c98f3c"); r.addColorStop(1, "#2a1608"); g.fillStyle = r; g.fillRect(0, 0, 128, 256); });
  wings.forEach((w, i) => {
    const a = (i / wings.length) * Math.PI * 2 + Math.PI, r = R + 0.42, d = new THREE.Group();
    d.position.set(Math.sin(a) * r, 0, Math.cos(a) * r); d.rotation.y = a + Math.PI; lobby.add(d);
    const light = new THREE.MeshBasicMaterial({ map: warm });
    add(d, new THREE.PlaneGeometry(1.36, 2.3), light, 0, 1.15, 0.02, false);
    add(d, new THREE.CircleGeometry(0.68, 32, 0, Math.PI), light, 0, 2.3, 0.02, false);
    for (const x of [-0.77, 0.77]) { add(d, box(0.2, 2.34, 0.26), oak, x, 1.17, 0.06); add(d, box(0.05, 2.2, 0.03), brass, x, 1.2, 0.2); add(d, box(0.28, 0.2, 0.32), oakDark, x, 0.1, 0.07); add(d, box(0.28, 0.12, 0.32), oakDark, x, 2.34, 0.07); }
    add(d, new THREE.TorusGeometry(0.77, 0.1, 10, 40, Math.PI), oak, 0, 2.34, 0.1);
    add(d, new THREE.TorusGeometry(0.66, 0.018, 8, 40, Math.PI), brass, 0, 2.34, 0.16);
    for (let s = 1; s < 4; s++) { const bar = add(d, box(0.025, 0.66, 0.03), oakDark, Math.cos((s * Math.PI) / 4) * 0.33, 2.34 + Math.sin((s * Math.PI) / 4) * 0.33, 0.07, false); bar.rotation.z = (s * Math.PI) / 4 - Math.PI / 2; }
    for (const side of [-1, 1]) {
      const hinge = new THREE.Group(); hinge.position.set(side * 0.67, 0, 0.12); hinge.rotation.y = side * 1.15; d.add(hinge);
      add(hinge, box(0.66, 2.26, 0.07), oak, -side * 0.33, 1.14, 0);
      for (const [py, ph] of [[0.5, 0.72], [1.55, 1.1]]) { add(hinge, box(0.46, ph, 0.03), oakDark, -side * 0.33, py, 0.045); add(hinge, box(0.34, ph - 0.14, 0.03), oak, -side * 0.33, py, 0.065); }
      add(hinge, new THREE.SphereGeometry(0.038, 14, 10), brass, -side * 0.57, 1.06, 0.1);
    }
    const sign = add(d, new THREE.PlaneGeometry(1.5, 0.45), new THREE.MeshBasicMaterial({ map: plate(label(w.id), 2, 0.6, `${w.games.length} ${label()}`), toneMapped: false }), 0, 3.26, 0.34, false);
    add(d, box(1.58, 0.53, 0.04), brass, 0, 3.26, 0.31);
    labels.push({ id: w.id, n: w.games.length, mesh: sign });
    const hit = add(d, new THREE.PlaneGeometry(1.7, 3.4), new THREE.MeshBasicMaterial({ visible: false }), 0, 1.6, 0.36, false);
    hit.userData = { door: w.id, dp: new THREE.Vector3(Math.sin(a) * r, 0, Math.cos(a) * r), ang: a }; doors.push(hit);
  });

  /* the globe: NASA Earth, 23.4 degree tilt, brass meridian ring on a turned stand */
  const G = new THREE.Group(); G.position.set(2.0, 0, -1.4); lobby.add(G);
  const lathe = (pts, m) => add(G, new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 40), m);
  lathe([[0, 0], [0.5, 0], [0.5, 0.06], [0.36, 0.1], [0.16, 0.18], [0.1, 0.3], [0.17, 0.46], [0.09, 0.62], [0.07, 0.76], [0.13, 0.82], [0, 0.84]], oak);
  const rim = add(G, new THREE.TorusGeometry(0.36, 0.015, 8, 48), brass, 0, 0.11, 0); rim.rotation.x = Math.PI / 2;
  const earthMap = earthTexture(THREE, aniso, () => (renderer.shadowMap.needsUpdate = true));
  const tilt = new THREE.Group(); tilt.position.y = 1.4; tilt.rotation.z = 0.41; G.add(tilt);
  const spin = add(tilt, new THREE.SphereGeometry(0.44, 72, 48), std(0xffffff, { map: earthMap, roughness: 0.42, emissive: 0xffffff, emissiveMap: earthMap, emissiveIntensity: 0.38 }));
  add(tilt, new THREE.SphereGeometry(0.455, 48, 32), new THREE.MeshBasicMaterial({ color: 0x8fc8ff, transparent: true, opacity: 0.1, side: THREE.BackSide, depthWrite: false }), 0, 0, 0, false);
  add(tilt, new THREE.TorusGeometry(0.505, 0.018, 10, 72, Math.PI * 1.08), brass).rotation.z = Math.PI * 0.46;
  for (const y of [-0.48, 0.48]) add(tilt, new THREE.CylinderGeometry(0.025, 0.025, 0.09, 12), brass, 0, y, 0);
  add(G, new THREE.CylinderGeometry(0.028, 0.028, 0.14, 10), brass, 0.2, 0.9, 0);

  /* light: one shadow-casting lamp under the chandelier */
  const lamp = new THREE.SpotLight(0xffdca0, 0.75, 11, 1.35, 0.7, 1); lamp.position.set(0.4, 3.45, 0.6); lamp.target.position.set(0.2, 0, -0.3); lobby.add(lamp, lamp.target);
  if (!coarse) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.002; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; }
  return { doors, labels, spin, globe: G };
}
