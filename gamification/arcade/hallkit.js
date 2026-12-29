/* The building blocks of the Library, shared by the great hall and every subject room, so they
   look like one place: parquet, carpet, panelled walls with galleries and arched night windows,
   stone columns, chandeliers, a painted sky ceiling and thousands of real books. */

export function makeKit({ THREE, root, renderer, coarse, seed = 7 }) {
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const tex = (w, h, draw, rx = 1, ry = 1) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = aniso;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
  };
  const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7, metalness: 0 }, o));
  const add = (parent, geo, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const flat = (w, h, m, x, y, z) => { const o = add(root, new THREE.PlaneGeometry(w, h), m, x, y, z, false); o.rotation.x = -Math.PI / 2; return o; };
  const solids = [];

  const grain = (g, x, y, w, h, hue, light) => {
    g.fillStyle = `hsl(${hue} 45% ${light}%)`; g.fillRect(x, y, w, h);
    for (let i = 0; i < w / 2.2; i++) {
      g.strokeStyle = `hsla(${hue - 4} 50% ${light + (rnd() < 0.5 ? -9 : 7)}% / ${0.12 + rnd() * 0.3})`; g.lineWidth = 0.5 + rnd() * 1.8;
      const px = x + rnd() * w, wob = (rnd() - 0.5) * 6;
      g.beginPath(); g.moveTo(px, y); g.bezierCurveTo(px + wob, y + h * 0.33, px - wob, y + h * 0.66, px + wob * 0.4, y + h); g.stroke();
    }
  };
  const parquetTex = (rx, ry) => tex(1024, 1024, (g) => {
    const s = 128;
    for (let ty = 0; ty < 8; ty++) for (let tx = 0; tx < 8; tx++) {
      g.save(); g.translate(tx * s + s / 2, ty * s + s / 2); if ((tx + ty) % 2) g.rotate(Math.PI / 2);
      for (let i = 0; i < 4; i++) grain(g, -s / 2 + i * 32, -s / 2, 31, s - 1, 26 + rnd() * 6, 26 + rnd() * 14);
      g.restore();
    }
  }, rx, ry);
  const panel = tex(512, 512, (g, w, h) => grain(g, 0, 0, w, h, 23, 23));
  const oak = std(0xffffff, { map: panel, roughness: 0.55 });
  const oakDark = std(0x9a8270, { map: panel, roughness: 0.6 });
  const stone = std(0xd9cdb4, { roughness: 0.85 });
  const brass = std(0xd9b25a, { roughness: 0.28, metalness: 0.75, emissive: 0x3a2a0a });
  const flame = new THREE.MeshBasicMaterial({ color: 0xfff0c4 });
  const glowTex = tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 62); r.addColorStop(0, "rgba(255,230,170,.9)"); r.addColorStop(1, "rgba(255,210,130,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const haloM = new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const spark = (parent, x, y, z, s) => { const sp = new THREE.Sprite(haloM); sp.position.set(x, y, z); sp.scale.set(s, s, 1); parent.add(sp); return sp; };

  /* floor and the long carpet; hue picks the subject's carpet */
  function floor(width, length, zc, carpetColor = "#6e1b22", carpetW = 3.4) {
    flat(width, length, std(0xffffff, { map: parquetTex(width / 4.5, length / 4.4), roughness: 0.36, metalness: 0.06 }), 0, 0, zc);
    const carpet = tex(256, 512, (g, w, h) => {
      g.fillStyle = carpetColor; g.fillRect(0, 0, w, h);
      g.fillStyle = "#c29a4a"; for (const x of [10, 24, w - 30, w - 16]) g.fillRect(x, 0, 6, h);
      for (let y = 32; y < h; y += 64) { g.save(); g.translate(w / 2, y); g.rotate(Math.PI / 4); g.fillStyle = "#1d2b45"; g.fillRect(-20, -20, 40, 40); g.fillStyle = "#d9bd7c"; g.fillRect(-7, -7, 14, 14); g.restore(); }
    }, 1, length / 5.5);
    flat(carpetW, length - 1, std(0xffffff, { map: carpet, roughness: 0.95 }), 0, 0.012, zc);
  }

  const sky = tex(256, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#17224d"); gr.addColorStop(0.65, "#4a5fa8"); gr.addColorStop(1, "#d99a78"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(255,250,225,${0.3 + rnd() * 0.7})`; g.beginPath(); g.arc(rnd() * w, rnd() * h * 0.7, rnd() * 1.6, 0, 7); g.fill(); }
    g.fillStyle = "#fdf3cf"; g.beginPath(); g.arc(178, 96, 24, 0, 7); g.fill();
  });
  const winM = new THREE.MeshBasicMaterial({ map: sky, toneMapped: false });
  const beamM = new THREE.MeshBasicMaterial({ color: 0xbfd2ff, transparent: true, opacity: 0.045, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });

  /* one wall: panelling, gallery with brass rail, arched windows and stone columns.
     windows and columns are positions along the wall; beams adds moonlight shafts */
  function wall({ len, x, z, ry, H, color = 0x2a4b3b, windows = [], columns = [], beams = false }) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g);
    add(g, new THREE.PlaneGeometry(len, H), std(color, { roughness: 0.92 }), 0, H / 2, 0, false);
    add(g, box(len, 1.1, 0.12), oakDark, 0, 0.55, 0.05, false); add(g, box(len, 0.08, 0.2), brass, 0, 1.12, 0.07, false);
    add(g, box(len, 0.2, 1.1), oak, 0, 5.2, 0.55, false); add(g, box(len, 0.07, 0.07), brass, 0, 6.15, 1.08, false);
    const n = Math.floor((len - 0.6) / 0.45), rail = new THREE.InstancedMesh(box(0.05, 0.85, 0.05), brass, n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { o.position.set(-len / 2 + 0.3 + i * 0.45, 5.72, 1.08); o.updateMatrix(); rail.setMatrixAt(i, o.matrix); }
    rail.frustumCulled = false; g.add(rail);
    add(g, box(len, 0.35, 0.3), oakDark, 0, H - 0.2, 0.12, false);
    for (const p of windows) {
      add(g, new THREE.PlaneGeometry(2.1, 2.8), winM, p, 7.9, 0.03, false); add(g, new THREE.CircleGeometry(1.05, 24, 0, Math.PI), winM, p, 9.3, 0.03, false);
      add(g, new THREE.TorusGeometry(1.1, 0.1, 8, 32, Math.PI), stone, p, 9.3, 0.08, false);
      for (const dx of [-1.1, 0, 1.1]) add(g, box(dx ? 0.18 : 0.07, 2.9, 0.12), stone, p + dx, 7.85, 0.08, false);
      add(g, box(2.5, 0.18, 0.28), stone, p, 6.45, 0.12, false);
      if (beams) { const s = add(g, new THREE.PlaneGeometry(1.9, 9), beamM, p, 4.9, 2.6, false); s.rotation.x = -0.62; }
    }
    for (const p of columns) { add(g, new THREE.CylinderGeometry(0.28, 0.34, H, 14), stone, p, H / 2, 0.45, false); add(g, box(0.85, 0.3, 0.85), stone, p, 5.0, 0.45, false); add(g, box(0.8, 0.25, 0.8), stone, p, 0.12, 0.45, false); }
    return g;
  }

  /* dark coffered ceiling with a painted night sky down the middle */
  function ceiling(width, length, zc, H, vaultW, ribsX) {
    const c = add(root, new THREE.PlaneGeometry(width, length), std(0x55402f, { map: panel }), 0, H, zc, false); c.rotation.x = Math.PI / 2;
    const night = tex(512, 1024, (g, w, h) => { g.fillStyle = "#101a3c"; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(255,244,200,${0.3 + rnd() * 0.7})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, rnd() * 2.2, 0, 7); g.fill(); } g.strokeStyle = "#c9a24b88"; g.lineWidth = 2; for (let k0 = 0; k0 < 9; k0++) { let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rnd() - 0.5) * 120; y += (rnd() - 0.5) * 120; g.lineTo(x, y); } g.stroke(); } });
    const v = add(root, new THREE.PlaneGeometry(vaultW, length - 6), new THREE.MeshBasicMaterial({ map: night, toneMapped: false }), 0, H - 0.02, zc, false); v.rotation.x = Math.PI / 2;
    for (let z = zc - length / 2 + 3; z < zc + length / 2; z += 5.6) add(root, box(width, 0.3, 0.3), oakDark, 0, H - 0.16, z, false);
    for (const x of ribsX) add(root, box(0.3, 0.3, length), oakDark, x, H - 0.16, zc, false);
  }

  function chandelier(z, H) {
    add(root, new THREE.CylinderGeometry(0.02, 0.02, H - 6.4, 6), brass, 0, H - (H - 6.4) / 2, z, false);
    for (const [r, y, n] of [[1.1, 6.4, 12], [0.6, 7.0, 6]]) {
      const hoop = add(root, new THREE.TorusGeometry(r, 0.035, 8, 40), brass, 0, y, z, false); hoop.rotation.x = Math.PI / 2;
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = Math.sin(a) * r, dz = Math.cos(a) * r; add(root, new THREE.SphereGeometry(0.055, 8, 8), flame, x, y + 0.2, z + dz, false); spark(root, x, y + 0.2, z + dz, 0.7); }
    }
  }

  /* books: collected while building, drawn as one instanced mesh by bakeBooks() */
  const cols = [0x8f2630, 0x25618a, 0xc49a34, 0x44703a, 0x6b477f, 0xa45a2a, 0xe0d5b5, 0x2f7f7c];
  const books = [];
  const shelve = (group, len, height, z0) => {
    for (let y = 0.2; y < height - 0.4; y += 0.52) {
      let x = -len / 2 + 0.08;
      while (x < len / 2 - 0.16) {
        const bw = (coarse ? 0.11 : 0.055) + rnd() * (coarse ? 0.12 : 0.075), bh = 0.3 + rnd() * 0.16;
        if (rnd() < 0.05) { x += 0.14; continue; }
        books.push({ group, x: x + bw / 2, y: y + 0.025 + bh / 2, z: z0, w: bw - 0.008, h: bh, c: cols[Math.floor(rnd() * cols.length)] });
        x += bw;
      }
    }
  };
  /* a shallow bookcase standing against a wall group, at position p along it */
  const wallCase = (g, p, base, hgt, width) => {
    const b = new THREE.Group(); b.position.set(p, base, 0.2); g.add(b);
    for (let y = 0.17; y < hgt; y += 0.52) add(b, box(width, 0.05, 0.36), oak, 0, y, 0, false);
    for (const x of [-width / 2, width / 2]) add(b, box(0.08, hgt, 0.4), oak, x, hgt / 2, 0, false);
    shelve(b, width, hgt + 0.3, 0.02);
  };
  function bakeBooks() {
    root.updateMatrixWorld(true);
    const bookMesh = new THREE.InstancedMesh(box(1, 1, 0.3), std(0xffffff, { roughness: 0.6 }), books.length);
    const o = new THREE.Object3D(), inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), col = new THREE.Color(), m4 = new THREE.Matrix4();
    books.forEach((k, i) => {
      o.position.set(k.x, k.y, k.z); o.scale.set(k.w, k.h, 1); o.updateMatrix();
      bookMesh.setMatrixAt(i, m4.copy(inv).multiply(k.group.matrixWorld).multiply(o.matrix)); bookMesh.setColorAt(i, col.setHex(k.c).convertSRGBToLinear());
    });
    bookMesh.frustumCulled = false; root.add(bookMesh);
  }

  /* fixed woodwork and stonework becomes one mesh per material, so phones draw far less.
     Call once, after building, with the groups that never move; skip holds meshes that change */
  function merge(groups, skip = new Set()) {
    root.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), m = new THREE.Matrix4(), buckets = new Map(), done = [];
    for (const g of groups) g.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || !o.visible || o.material.transparent || skip.has(o)) return;
      const key = o.material.uuid + (o.castShadow ? "s" : "");
      if (!buckets.has(key)) buckets.set(key, { material: o.material, cast: o.castShadow, parts: [] });
      const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      geo.applyMatrix4(m.copy(inv).multiply(o.matrixWorld)); buckets.get(key).parts.push(geo); done.push(o);
    });
    for (const o of done) o.parent.remove(o);
    for (const b of buckets.values()) {
      const out = new THREE.BufferGeometry();
      for (const [name, size] of [["position", 3], ["normal", 3], ["uv", 2]]) {
        const all = new Float32Array(b.parts.reduce((n, p) => n + p.attributes.position.count * size, 0)); let at = 0;
        for (const p of b.parts) { if (p.attributes[name]) all.set(p.attributes[name].array, at); at += p.attributes.position.count * size; }
        out.setAttribute(name, new THREE.BufferAttribute(all, size));
      }
      const mesh = new THREE.Mesh(out, b.material); mesh.castShadow = b.cast; mesh.receiveShadow = true; root.add(mesh);
    }
  }

  /* dust motes in the moonlight */
  function dust(width, length, zc, n) {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = (rnd() - 0.5) * width; pos[i * 3 + 1] = 0.5 + rnd() * 7; pos[i * 3 + 2] = zc + (rnd() - 0.5) * length; }
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(dg, new THREE.PointsMaterial({ map: glowTex, color: 0xffe9b0, size: 0.09, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); root.add(pts); return pts;
  }

  /* one warm light from above; desktops also get soft static shadows */
  function moonlight(zc, halfW, halfL) {
    const moon = new THREE.DirectionalLight(0xffe4b8, 0.5); moon.position.set(8, 20, zc + 10); moon.target.position.set(0, 0, zc); root.add(moon, moon.target);
    if (!coarse) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; moon.castShadow = true; const c = moon.shadow.camera; c.left = -halfW; c.right = halfW; c.top = halfL; c.bottom = -halfL; c.far = 80; moon.shadow.mapSize.set(2048, 2048); moon.shadow.bias = -0.001; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; }
  }

  return { aniso, rnd, tex, std, add, box, flat, solids, panel, oak, oakDark, stone, brass, flame, glowTex, spark, floor, wall, ceiling, chandelier, shelve, wallCase, bakeBooks, dust, moonlight, merge };
}
