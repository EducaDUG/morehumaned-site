/* Seam Riders: a knitted model of living tissue. A red felt robot with brass joints, islands of plant and skin cells,
   thread, spools and small cloth birds. Everything here only draws; sim.js holds the rules. */
export function world(S) {
  const { THREE, scene, renderer } = S;
  let root = new THREE.Group(); scene.add(root);
  const anim = [];
  const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  /* ---------- cloth: stitches and felt are drawn once on canvases ---------- */
  const canvas = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  const knit = canvas(128, 128, (x, w) => {
    x.fillStyle = "#5e5e5e"; x.fillRect(0, 0, w, w); x.lineCap = "round";
    for (let r = -1; r < 9; r++) for (let c = 0; c < 8; c++) {
      const px = c * 16 + 8, py = r * 16;
      for (const s of [-1, 1]) { x.strokeStyle = "#c4c4c4"; x.lineWidth = 7; x.beginPath(); x.moveTo(px + s * 6, py + 2); x.quadraticCurveTo(px + s * 5, py + 12, px + s * 1, py + 18); x.stroke(); x.strokeStyle = "#ffffff"; x.lineWidth = 2; x.beginPath(); x.moveTo(px + s * 5, py + 3); x.quadraticCurveTo(px + s * 4, py + 11, px + s * 1, py + 16); x.stroke(); }
    }
  });
  const felt = canvas(128, 128, (x, w) => { x.fillStyle = "#c8c8c8"; x.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { const v = 150 + Math.floor(rnd(i) * 105); x.strokeStyle = `rgb(${v},${v},${v})`; x.lineWidth = 1; const a = rnd(i + 9) * 6.3, px = rnd(i + 1) * w, py = rnd(i + 2) * w; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * 5, py + Math.sin(a) * 5); x.stroke(); } });
  const tex = (t, u, v) => { const k = t.clone(); k.needsUpdate = true; k.repeat.set(u, v); return k; };
  const cloth = (color, u = 1, v = 1, t = knit, o = {}) => new THREE.MeshStandardMaterial({ color, map: tex(t, u, v), bumpMap: tex(t, u, v), bumpScale: 0.12, roughness: 1, ...o });
  const plain = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.75, roughness: 0.32, emissive: 0x3a2200 });
  const glow = (color) => new THREE.MeshBasicMaterial({ color });
  const see = (color, opacity) => new THREE.MeshStandardMaterial({ color, transparent: true, opacity, roughness: 0.2, depthWrite: false });
  const mesh = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = !mat.transparent; m.receiveShadow = true; p.add(m); return m; };
  const group = (p = root, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const ball = (r, s = 20) => new THREE.SphereGeometry(r, s, Math.round(s * 0.7));
  const cyl = (a, b, h, s = 16) => new THREE.CylinderGeometry(a, b, h, s);
  const torus = (r, t, s = 28) => new THREE.TorusGeometry(r, t, 8, s);
  const tube = (pts, r, s = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), s, r, 6);
  /* a soft cushion: a box whose corners have been sewn round */
  function cushion(w, h, d, rad) {
    const g = new THREE.BoxGeometry(w, h, d, 14, 6, 14), p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(Math.max(-w / 2 + rad, Math.min(w / 2 - rad, v.x)), Math.max(-h / 2 + rad, Math.min(h / 2 - rad, v.y)), Math.max(-d / 2 + rad, Math.min(d / 2 - rad, v.z))); v.sub(c); if (v.lengthSq() > 0) v.setLength(rad); v.add(c); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return g;
  }
  /* loose fibres round an edge, so the cloth is not perfectly smooth */
  function fuzz(p, color, w, d, n, y = 0, seed = 1) {
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.028, 0.5, 4), plain(color), n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const side = i % 4, t = rnd(seed + i) - 0.5, x = side < 2 ? t * w : (side === 2 ? -w / 2 : w / 2), z = side < 2 ? (side ? -d / 2 : d / 2) : t * d;
      o.position.set(x, y - rnd(i + 3) * 0.35, z); o.rotation.set((rnd(i + 5) - 0.5) * 1.6 + (side === 0 ? 1 : side === 1 ? -1 : 0), rnd(i) * 6, (rnd(i + 7) - 0.5) * 1.6 + (side === 2 ? 1 : side === 3 ? -1 : 0)); o.scale.set(1, 0.5 + rnd(i + 11), 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    }
    p.add(im); return im;
  }

  /* ---------- the sky of tissue: a warm dome, slow folds and hanging threads ---------- */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, fog: false, depthWrite: false,
    vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader: "varying vec3 p;void main(){vec3 d=normalize(p);float h=d.y*0.5+0.5;vec3 c=mix(vec3(0.20,0.05,0.10),vec3(0.62,0.24,0.27),smoothstep(0.2,0.55,h));c=mix(c,vec3(0.28,0.10,0.22),smoothstep(0.6,0.95,h));float s=max(dot(d,normalize(vec3(-0.5,0.22,-0.8))),0.0);c+=vec3(1.0,0.66,0.34)*(pow(s,24.0)*0.8+pow(s,3.0)*0.25);gl_FragColor=vec4(c,1.0);}" }));
  scene.add(sky);
  scene.background = new THREE.Color(0x8c3b48); scene.fog = new THREE.Fog(0x7a3040, 34, 130);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputEncoding = THREE.sRGBEncoding;
  S.hemi.color.set(0xffe1d0); S.hemi.groundColor.set(0x3a1830); S.hemi.intensity = 0.55; S.sun.color.set(0xffc27a); S.sun.intensity = 1.35;
  const back = new THREE.DirectionalLight(0x7fd8d0, 0.45); back.position.set(8, 4, -14); scene.add(back);
  const folds = group(scene);
  const foldMat = [0x8c2f45, 0xa8425a, 0x6e2440].map((c) => cloth(c, 30, 3, felt));
  for (let i = 0; i < 34; i++) {
    const s = i % 2 ? 1 : -1, z = -i * 9 + 20, x = s * (17 + rnd(i) * 12);
    mesh(folds, tube([[x, -30, z], [x * 0.82, -8 - rnd(i + 2) * 8, z - 6], [x * 1.1, 4 + rnd(i + 4) * 10, z - 2], [x * 0.8, 30, z - 10]], 2 + rnd(i + 1) * 3.4, 30), foldMat[i % 3]).castShadow = false;
  }
  for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (7 + rnd(i + 20) * 10), z = -rnd(i + 30) * 260 + 10; const m = mesh(folds, tube([[x, 28, z], [x + 2, 10, z - 3], [x - 1, -3, z], [x + 3, -30, z + 2]], 0.07 + rnd(i) * 0.12, 30), plain([0xe9a3a0, 0x7fc4bd, 0xf1d29a][i % 3])); m.castShadow = false; }
  /* far below, more woven ground lost in the haze */
  for (let i = 0; i < 30; i++) { const m = mesh(folds, ball(3 + rnd(i) * 5, 14), cloth(i % 3 ? 0x2b6c70 : 0x8a3550, 8, 5), (rnd(i + 40) - 0.5) * 90, -34 - rnd(i + 2) * 8, -i * 9 + 16); m.scale.y = 0.45; m.castShadow = false; }
  const motes = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(Float32Array.from({ length: 900 }, (_, i) => (i % 3 === 0 ? (rnd(i) - 0.5) * 40 : i % 3 === 1 ? rnd(i) * 16 - 3 : -rnd(i) * 70)), 3)), new THREE.PointsMaterial({ color: 0xffe6c0, size: 0.09, transparent: true, opacity: 0.75 }));
  scene.add(motes);

  /* ---------- Bobbin: red felt, brass joints, one big lens, a spool on their back, a yellow hat ---------- */
  function robot() {
    const g = group(scene), body = group(g, 0, 1.05, 0), red = cloth(0xc23b34, 2, 2, felt), dark = cloth(0x8e2630, 2, 2, felt), stitch = plain(0xf6e2c0);
    mesh(body, cushion(0.82, 0.78, 0.66, 0.26), red);
    for (let i = 0; i < 7; i++) mesh(body, new THREE.BoxGeometry(0.07, 0.022, 0.02), stitch, -0.3 + i * 0.1, -0.22, 0.335);
    const patch = mesh(body, cushion(0.3, 0.26, 0.06, 0.03), dark, 0.18, 0.08, 0.32); patch.rotation.z = 0.15;
    const head = group(body, 0, 0.66, 0); mesh(head, cushion(0.78, 0.6, 0.62, 0.24), red);
    mesh(head, torus(0.17, 0.055), brass, 0, 0.02, -0.33); mesh(head, ball(0.13, 16), glow(0xffe9a8), 0, 0.02, -0.3); mesh(head, ball(0.05, 10), glow(0x6a3a10), 0, 0.02, -0.425);
    for (const s of [-1, 1]) { mesh(head, cyl(0.1, 0.1, 0.1), brass, s * 0.43, 0, 0).rotation.z = Math.PI / 2; }
    const hat = group(head, 0, 0.34, 0.02); mesh(hat, cyl(0.2, 0.36, 0.26), cloth(0xf3b229, 6, 1)); mesh(hat, torus(0.34, 0.055), cloth(0xe09a18, 12, 1), 0, -0.12, 0).rotation.x = Math.PI / 2; mesh(hat, ball(0.1, 12), cloth(0xfff0d0, 2, 2, felt), 0, 0.2, 0); hat.rotation.z = -0.12;
    const spool = group(body, 0, 0.05, 0.5); spool.rotation.z = Math.PI / 2;
    mesh(spool, cyl(0.23, 0.23, 0.44), cloth(0x2c8f96, 10, 3)); for (const s of [-1, 1]) mesh(spool, cyl(0.31, 0.31, 0.07, 20), brass, 0, s * 0.26, 0);
    for (let i = 0; i < 5; i++) mesh(spool, torus(0.235, 0.014), plain(0x7fd0cf), 0, -0.16 + i * 0.08, 0).rotation.x = Math.PI / 2;
    const limb = (x, y, len, r) => { const a = group(body, x, y, 0); mesh(a, ball(r * 1.15, 12), brass); mesh(a, cyl(r, r * 0.9, len), dark, 0, -len / 2, 0); mesh(a, torus(r, 0.028), brass, 0, -len * 0.55, 0).rotation.x = Math.PI / 2; mesh(a, ball(r * 1.3, 14), red, 0, -len - 0.04, 0); return a; };
    const armL = limb(-0.5, 0.18, 0.44, 0.11), armR = limb(0.5, 0.18, 0.44, 0.11), legL = limb(-0.23, -0.4, 0.52, 0.14), legR = limb(0.23, -0.4, 0.52, 0.14);
    for (const l of [legL, legR]) l.children[l.children.length - 1].scale.set(1, 0.65, 1.45);
    let stride = 0;
    return { g, hat, head,
      pose(t, dt, { walk = 0, swing = null, squash = 0, cheer = false } = {}) {
        stride += dt * walk * 9;
        const s = Math.sin(stride) * 0.75 * Math.min(1, walk);
        legL.rotation.x = swing !== null ? -0.5 - swing * 0.6 : s; legR.rotation.x = swing !== null ? -0.2 - swing * 0.6 : -s;
        armL.rotation.set(swing !== null ? 0 : -s * 0.8, 0, cheer ? -2.6 : -0.14); armR.rotation.set(swing !== null ? 0 : s * 0.8, 0, swing !== null ? 2.85 : cheer ? 2.6 : 0.14);
        body.position.y = 1.05 + Math.abs(Math.cos(stride)) * 0.08 * Math.min(1, walk) + (walk ? 0 : Math.sin(t * 2) * 0.025);
        body.scale.set(1 + squash * 0.18, 1 - squash * 0.22, 1 + squash * 0.18);
        head.rotation.y = walk || swing !== null ? 0 : Math.sin(t * 0.8) * 0.25;
        g.rotation.x = swing !== null ? -swing * 0.55 : 0;
      } };
  }

  /* ---------- islands of woven cells ---------- */
  /* kind: "plant" (walls and green bodies), "skin" (soft cells with a nucleus, no wall, no green), "bare" */
  function island(z0, z1, o = {}) {
    const { x = 0, w = 10, y = 0, kind = "plant" } = o, len = z0 - z1, g = group(root, x, y, (z0 + z1) / 2);
    const col = o.color || (kind === "skin" ? 0xc9706a : 0x23716e);
    mesh(g, cushion(w, 1.5, len, 0.6), cloth(col, Math.round(w * 0.9), Math.round(len * 0.9)), 0, -0.76, 0);
    mesh(g, cushion(w * 0.82, 3.6, Math.max(1, len * 0.82), 1.2), cloth(kind === "skin" ? 0x8a3f4c : 0x1f5a62, 8, 4, felt), 0, -3.2, 0);
    fuzz(g, kind === "skin" ? 0xe9a59a : 0x6fc2b6, w - 0.3, len - 0.3, Math.round((w + len) * 9), -0.12, z0);
    const nx = Math.max(1, Math.floor((w - 1) / 2.3)), nz = Math.max(1, Math.floor((len - 0.6) / 1.9)), cw = (w - 0.8) / nx, cd = (len - 0.5) / nz;
    if (o.cells !== false) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const cx = -(w - 0.8) / 2 + cw * (i + 0.5), cz = -(len - 0.5) / 2 + cd * (j + 0.5), k = i * 31 + j * 7;
      if (kind === "plant") {
        const cord = cloth(0xb9d67a, 16, 1); /* the raised wall round each plant cell */
        mesh(g, cushion(cw - 0.34, 0.34, cd - 0.34, 0.16), cloth([0x1d5f66, 0x17535c, 0x246b6c][k % 3], 3, 3), cx, -0.02, cz);
        for (const s of [-1, 1]) { mesh(g, cyl(0.075, 0.075, cd - 0.15, 8), cord, cx + s * (cw / 2 - 0.08), 0.03, cz).rotation.x = Math.PI / 2; mesh(g, cyl(0.075, 0.075, cw - 0.15, 8), cord, cx, 0.03, cz + s * (cd / 2 - 0.08)).rotation.z = Math.PI / 2; }
        for (let n = 0; n < 4; n++) { const b = mesh(g, ball(0.17, 10), cloth(0x6fbf3a, 2, 2, felt), cx + (rnd(k + n) - 0.5) * (cw - 0.9), 0.16, cz + (n / 3 - 0.5) * (cd - 0.7)); b.scale.set(1, 0.4, 1.35); b.rotation.y = rnd(k + n + 3) * 3; }
      } else if (kind === "skin") {
        const c = mesh(g, ball(0.5, 18), cloth([0xe58f86, 0xdc8078, 0xeb9c90][k % 3], 4, 2, felt), cx, -0.02, cz); c.scale.set(cw * 0.92, 0.16, cd * 0.92);
        const n = mesh(g, ball(0.2, 14), cloth(0x7a3d8f, 2, 2, felt), cx + (rnd(k) - 0.5) * 0.3, 0.08, cz); n.scale.y = 0.5;
      }
    }
    return g;
  }
  /* brass loop to grapple, hung from a thick thread */
  function loop(x, y, z) {
    const g = group(root, x, y, z); const r = mesh(g, torus(0.55, 0.11), brass); const halo = mesh(g, torus(0.8, 0.04), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.7 }));
    mesh(g, cyl(0.05, 0.05, 30, 6), cloth(0xe8c590, 1, 40), 0, 15.5, 0);
    anim.push((t) => { halo.scale.setScalar(1 + Math.sin(t * 5) * 0.12); r.rotation.y = Math.sin(t * 1.4) * 0.3; });
    return g;
  }
  /* the soft fibre that catches any fall */
  function net(z, y = -4) { const g = group(root, 0, y, z); for (let i = -4; i <= 4; i++) mesh(g, tube([[-6, 0.6, i * 0.45], [0, -0.5 + rnd(i + 8) * 0.2, i * 0.5], [6, 0.6, i * 0.45]], 0.05), plain(i % 2 ? 0xf0d9b0 : 0x8fd0c8)); return g; }
  const threadGeo = cyl(0.045, 0.045, 1, 6); threadGeo.translate(0, 0.5, 0);
  const thread = mesh(scene, threadGeo, plain(0xf2e4c4, { emissive: 0x44341a })); thread.visible = false;
  const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
  function line(a, b, gold) { if (!a) return (thread.visible = false); thread.visible = true; thread.position.copy(a); dir.copy(b).sub(a); thread.scale.set(1, dir.length(), 1); thread.quaternion.setFromUnitVectors(up, dir.normalize()); thread.material.color.set(gold ? 0xffd23f : 0xf2e4c4); thread.material.emissive.set(gold ? 0xa06a00 : 0x44341a); }

  /* ---------- things to gather and places to go ---------- */
  function spool(x, y, z, color = 0xf3b229) { const g = group(root, x, y, z), s = group(g); mesh(s, cyl(0.24, 0.24, 0.4), cloth(color, 8, 3)); for (const k of [-1, 1]) mesh(s, cyl(0.33, 0.33, 0.07), brass, 0, k * 0.23, 0); s.rotation.z = 0.4; anim.push((t) => { s.rotation.y = t * 2 + z; s.position.y = Math.sin(t * 3 + z) * 0.12; }); return g; }
  function sugar(x, y, z) { const g = group(root, x, y, z), c = group(g); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; mesh(c, ball(0.17, 10), plain(0xfff3d0, { emissive: 0xd99a20 }), Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0); } mesh(c, torus(0.34, 0.05), brass); anim.push((t) => { c.rotation.z = t; c.rotation.y = Math.sin(t * 2) * 0.6; }); return g; }
  function arch(x, z, color = 0xffd25a, wide = 1.25) { const g = group(root, x, 0, z); const a = mesh(g, new THREE.TorusGeometry(wide, 0.16, 8, 28, Math.PI), cloth(color, 24, 1), 0, 0.3, 0); for (const s of [-1, 1]) mesh(g, cyl(0.2, 0.24, 0.8), brass, s * wide, 0.2, 0); g.userData.light = () => { a.material.emissive.set(0x886010); }; return g; }
  /* respiration station: a small brass boiler with a chimney and a glowing window */
  function boiler(x, z) { const g = group(root, x, 0, z); mesh(g, cyl(0.85, 0.95, 1.5), brass, 0, 0.8, 0); mesh(g, ball(0.85), brass, 0, 1.55, 0).scale.y = 0.55; const win = mesh(g, ball(0.38, 16), glow(0x46302a), 0, 0.85, 0.78); win.scale.z = 0.4; mesh(g, torus(0.4, 0.07), brass, 0, 0.85, 0.86); mesh(g, cyl(0.14, 0.14, 1.2), brass, 0.45, 2.2, -0.2); let on = 0; const puffs = []; for (let i = 0; i < 6; i++) puffs.push(mesh(g, ball(0.2, 8), see(0xffffff, 0.45))); g.userData.fire = () => { on = 1; win.material.color.set(0xffb02a); }; anim.push((t) => puffs.forEach((p, i) => { const k = (t * 0.6 + i / 6) % 1; p.visible = !!on; p.position.set(0.45 + Math.sin(k * 5 + i) * 0.2, 2.8 + k * 2.2, -0.2); p.scale.setScalar(0.5 + k); })); return g; }
  function sunLamp(x, y, z) { const g = group(root, x, y, z); const core = mesh(g, ball(0.8), glow(0x8a6a50)); const rays = group(g); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; mesh(rays, cyl(0.05, 0.11, 0.7, 6), cloth(0xffd25a, 1, 4), Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0).rotation.z = a - Math.PI / 2; } const beam = mesh(g, cyl(0.5, 3, y + 1, 20), new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: 0, depthWrite: false }), 0, -y / 2, 0); beam.castShadow = false; g.userData.set = (k) => { core.material.color.setHSL(0.12, 0.8, 0.35 + k * 0.4); beam.material.opacity = k * 0.2; }; anim.push((t) => (rays.rotation.z = t * 0.4)); return g; }

  /* ---------- water: a pool beside each platform, beads that move both ways, a mesh, salt that stays out ---------- */
  function pool(x, z, o = {}) {
    const g = group(root, x, 0, z), { w = 3.4, d = 4 } = o;
    mesh(g, cushion(w, 0.5, d, 0.2), cloth(0x8a5a36, 8, 8), 0, -2.6, 0);
    const water = mesh(g, cushion(w - 0.3, 1.5, d - 0.3, 0.2), see(0x52c8ff, 0.34), 0, -1.75, 0);
    const salt = []; for (let i = 0; i < 24; i++) salt.push(mesh(g, new THREE.BoxGeometry(0.16, 0.16, 0.16), plain(0xffffff, { emissive: 0x666666 }), 0, 0, 0));
    const beads = []; for (let i = 0; i < 26; i++) beads.push(mesh(g, ball(0.11, 8), plain(0x2a9dff, { emissive: 0x0a4a90 })));
    let conc = 3, flow = -1;
    g.userData.set = (c, f, level) => { conc = c; flow = f; water.position.y = -1.95 + level * 0.3; };
    anim.push((t) => {
      salt.forEach((s, i) => { s.visible = i < conc * 8; s.position.set((rnd(i) - 0.5) * (w - 0.8) + Math.sin(t + i) * 0.15, -2.1 + rnd(i + 3) * 0.9 + Math.cos(t * 1.3 + i) * 0.1, (rnd(i + 6) - 0.5) * (d - 0.8)); s.rotation.set(t + i, t * 0.7, 0); });
      /* most beads wander both ways; when there is a net flow, some more of them travel one way than the other */
      beads.forEach((b, i) => { const dirn = flow !== 0 && i % 3 === 0 ? flow : i % 2 ? 1 : -1, k = (t * 0.35 + rnd(i)) % 1, p = dirn > 0 ? k : 1 - k; b.position.set((rnd(i + 2) - 0.5) * (w - 1) + Math.sin(t * 2 + i) * 0.2, -2.1 + p * 2.3, (rnd(i + 4) - 0.5) * (d - 1)); });
    });
    return g;
  }
  /* loose dye beads in a tank, then a selective mesh slides in */
  function tank(x, y, z) {
    const g = group(root, x, y, z), W2 = 5.4, H = 3;
    mesh(g, cushion(W2 + 0.3, 0.25, 1.4, 0.1), brass, 0, -H / 2 - 0.1, 0); mesh(g, new THREE.BoxGeometry(W2, H, 1.2), see(0x9fe0ff, 0.16));
    const wall = group(g, 0, 3.4, 0); for (let i = -6; i <= 6; i++) mesh(wall, cyl(0.025, 0.025, H, 5), brass, 0, 0, i * 0.09); for (let j = -6; j <= 6; j++) mesh(wall, cyl(0.02, 0.02, 1.15, 5), brass, 0, j * 0.23, 0).rotation.x = Math.PI / 2;
    const dots = []; const make = (n, color, big, salt) => { for (let i = 0; i < n; i++) { const m = mesh(g, salt ? new THREE.BoxGeometry(big, big, big) : ball(big, 10), plain(color, { emissive: color, emissiveIntensity: 0.3 })); const k = dots.length; dots.push({ m, salt, x: -rnd(k + 1) * (W2 / 2 - 0.3) - 0.1, y: (rnd(k + 2) - 0.5) * (H - 0.4), z: (rnd(k + 3) - 0.5) * 0.8, vx: (rnd(k + 4) - 0.5) * 3, vy: (rnd(k + 5) - 0.5) * 3 }); } };
    make(22, 0x2a9dff, 0.12, false); make(10, 0xff5fa2, 0.16, true);
    let meshOn = false, right = 0, left = 0, clock = 0;
    g.userData.addMesh = () => { meshOn = true; dots.forEach((d) => { if (d.salt && d.x > 0) d.x = -d.x; }); };
    g.userData.counts = () => [right, left];
    anim.push((t) => {
      const dt = Math.min(0.05, clock ? t - clock : 0); clock = t;
      wall.position.y += ((meshOn ? 0 : 3.4) - wall.position.y) * Math.min(1, dt * 5);
      for (const d of dots) {
        const was = d.x; d.x += d.vx * dt; d.y += d.vy * dt; d.vx += (Math.random() - 0.5) * dt * 9; d.vy += (Math.random() - 0.5) * dt * 9; d.vx = Math.max(-2.2, Math.min(2.2, d.vx)); d.vy = Math.max(-2.2, Math.min(2.2, d.vy));
        if (Math.abs(d.x) > W2 / 2 - 0.2) { d.x = Math.sign(d.x) * (W2 / 2 - 0.2); d.vx *= -1; } if (Math.abs(d.y) > H / 2 - 0.2) { d.y = Math.sign(d.y) * (H / 2 - 0.2); d.vy *= -1; }
        if (meshOn && d.salt && d.x > -0.15) { d.x = -0.15; d.vx = -Math.abs(d.vx); }
        if (meshOn && !d.salt && was < 0 !== d.x < 0) d.x > 0 ? right++ : left++;
        d.m.position.set(d.x, d.y, d.z); if (d.salt) d.m.rotation.set(t, t * 0.6, 0);
      }
    });
    return g;
  }

  /* ---------- the salt strip and its readout posts ---------- */
  function saltStrip(z0, z1) {
    const g = group(root); const cols = [0x7fe0d0, 0x9fd88a, 0xf0c060, 0xe8805a];
    for (let i = 0; i < 24; i++) { const x = -4 + i * 0.25 + 0.125; const c = new THREE.Color(cols[Math.min(2, Math.floor(i / 8))]).lerp(new THREE.Color(cols[Math.min(3, Math.floor(i / 8) + 1)]), (i % 8) / 8); mesh(g, new THREE.BoxGeometry(0.245, 0.06, z0 - z1), cloth(c.getHex(), 1, 30), x, 0.05, (z0 + z1) / 2); }
    return g;
  }
  function scout(x, y, z, color) { const g = group(root, x, y, z); mesh(g, ball(0.3, 12), cloth(color, 3, 2, felt)).scale.set(0.8, 0.8, 1.2); const wings = [-1, 1].map((s) => { const w = group(g, s * 0.2, 0.08, 0); mesh(w, cushion(0.55, 0.06, 0.32, 0.03), cloth(0xfff0d0, 3, 2, felt), s * 0.28, 0, 0); return w; }); mesh(g, new THREE.ConeGeometry(0.08, 0.22, 8), brass, 0, 0, -0.45).rotation.x = -Math.PI / 2; anim.push((t) => { wings[0].rotation.z = -Math.sin(t * 14 + x) * 0.7; wings[1].rotation.z = Math.sin(t * 14 + x) * 0.7; }); return g; }
  /* a flock of thread birds bursting out of the seam */
  function flock(x, y, z, n = 14) {
    const birds = []; for (let i = 0; i < n; i++) { const b = scout(x, y, z, [0xf3b229, 0xe9605a, 0x58c2b8, 0xf6e2c0, 0xa878d8][i % 5]); b.scale.setScalar(i === 0 ? 0.45 : 0.65); birds.push(b); }
    let born = null; anim.push((t) => { born ??= t; const a = t - born; birds.forEach((b, i) => { if (b.userData.held) return; const s = rnd(i) * 6.3, r = Math.min(1, a * 0.7); b.position.set(x + Math.cos(s + a * 1.5) * r * (2 + rnd(i + 2) * 3), y + r * (1.5 + rnd(i + 1) * 3) + Math.sin(a * 3 + i) * 0.3, z + Math.sin(s + a * 1.2) * r * 3); b.rotation.y = -(s + a * 1.5); }); });
    return birds;
  }

  /* ---------- skin repair: instruction ribbons, a dividing cell, replacement cells ---------- */
  function cell(x, y, z, r = 0.8) { const g = group(root, x, y, z); const b = mesh(g, ball(r, 24), see(0xff8f86, 0.68)); b.scale.y = 0.55; const rim = mesh(g, ball(r * 1.07, 24), new THREE.MeshBasicMaterial({ color: 0xfff1e2, side: THREE.BackSide })); rim.scale.y = 0.55; rim.castShadow = false; const nuc = mesh(g, ball(r * 0.36, 16), cloth(0x7a3d8f, 2, 2, felt), 0, r * 0.12, 0); return Object.assign(g, { userData: { body: b, nuc, round: () => (b.scale.y = rim.scale.y = 0.95) } }); }
  function ribbon(x, y, z, color = 0xffd25a) { const g = group(root, x, y, z); const s = group(g); for (const side of [0, Math.PI]) mesh(s, tube(Array.from({ length: 20 }, (_, i) => [Math.cos(i * 0.65 + side) * 0.3, -0.85 + i * 0.09, Math.sin(i * 0.65 + side) * 0.3]), 0.07, 60), cloth(color, 20, 1, felt, { emissive: 0x443000 })); for (let i = 1; i < 19; i += 2) mesh(s, cyl(0.03, 0.03, 0.56, 5), plain(0xfff4dc), 0, -0.85 + i * 0.09, 0).rotation.set(0, -i * 0.65, Math.PI / 2); anim.push((t) => (s.rotation.y = t * 0.9)); return g; }
  function portal(z) { const g = group(root, 0, 2, z); mesh(g, torus(2.6, 0.28, 48), brass); mesh(g, torus(2.95, 0.08, 48), brass); const glass = mesh(g, new THREE.CircleGeometry(2.45, 40), new THREE.MeshBasicMaterial({ color: 0xffd8c8, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); mesh(g, cyl(0.18, 0.28, 4, 10), brass, 0, -4.6, 0); anim.push((t) => (glass.material.opacity = 0.28 + Math.sin(t * 3) * 0.12)); return g; }

  /* ---------- the last rescue: a narrow passage, an oxygen carrier, a long axon and a loom ---------- */
  function passage(z0, z1) { const g = group(root); const m = cloth(0xa8424e, 40, 3, felt, { side: THREE.DoubleSide, transparent: true, opacity: 0.45, depthWrite: false }); mesh(g, new THREE.CylinderGeometry(0.85, 0.85, z0 - z1, 24, 1, true), m, 0, 1.4, (z0 + z1) / 2).rotation.x = Math.PI / 2; for (let i = 0; i <= 5; i++) mesh(g, torus(0.9, 0.13), cloth(0xd9606a, 20, 1), 0, 1.4, z0 - (i * (z0 - z1)) / 5); return g; }
  function carrier(x, y, z) { const g = group(root, x, y, z), c = group(g); const red = cloth(0xd8353c, 10, 6, felt); const ring = mesh(c, torus(0.82, 0.46, 30), red); ring.rotation.x = Math.PI / 2; mesh(c, cyl(0.85, 0.85, 0.3, 28), red); const o2 = []; for (let i = 0; i < 4; i++) o2.push(mesh(c, ball(0.14, 10), plain(0x9fe8ff, { emissive: 0x2a86b0 }), Math.cos(i * 1.57) * 0.75, 0.55, Math.sin(i * 1.57) * 0.75)); g.userData.squeeze = (k) => c.scale.set(1 - k * 0.5, 1 + k * 0.45, 1 + k * 0.6); return g; }
  function axon(z0, z1) {
    const g = group(root, -3.2, 2.6, 0); const soma = mesh(g, ball(0.9), cloth(0xb48ae0, 8, 4, felt), 0, 0, z0);
    for (let i = 0; i < 7; i++) { const a = i * 0.9; mesh(g, tube([[0, 0, z0], [Math.cos(a) * 1.2, Math.sin(a) * 1.2, z0 + 0.8], [Math.cos(a) * 2, Math.sin(a) * 1.7, z0 + 1.6]], 0.1), cloth(0xb48ae0, 12, 1, felt)); }
    mesh(g, cyl(0.16, 0.16, z0 - z1, 10), cloth(0xd9b8f0, 1, 40), 0, 0, (z0 + z1) / 2).rotation.x = Math.PI / 2;
    const n = 6, step = (z0 - z1 - 2) / n; for (let i = 0; i < n; i++) mesh(g, cyl(0.42, 0.42, step * 0.78, 16), cloth(0xf2e8d8, 10, 4), 0, 0, z0 - 1.4 - step * (i + 0.5)).rotation.x = Math.PI / 2;
    const pulse = mesh(g, ball(0.55, 14), glow(0xfff27a)); pulse.visible = false; let p = -1, clock = 0;
    g.userData.send = () => { p = 0; };
    anim.push((t) => { const dt = Math.min(0.05, clock ? t - clock : 0); clock = t; if (p < 0) return; p += dt * 1.6; pulse.visible = p < 1; pulse.position.z = z0 - (z0 - z1) * Math.min(1, p); pulse.scale.setScalar(Math.abs(Math.sin(p * n * Math.PI)) * 0.6 + 0.55); });
    return g;
  }
  function loom(x, z) {
    const g = group(root, x, 0, z), wood = cloth(0x8a5a36, 2, 10);
    for (const s of [-1, 1]) mesh(g, cyl(0.28, 0.34, 6, 10), wood, s * 6.2, 2.4, 0);
    mesh(g, cyl(0.24, 0.24, 13, 10), wood, 0, 5.2, 0).rotation.z = Math.PI / 2;
    for (let i = -9; i <= 9; i++) mesh(g, cyl(0.025, 0.025, 5.2, 5), plain(i % 2 ? 0xf0d9b0 : 0x8fd0c8), i * 0.62, 2.6, 0);
    const beater = mesh(g, cushion(12.6, 0.4, 0.5, 0.15), brass, 0, 1.2, 0.1); let on = false;
    g.userData.run = () => (on = true);
    anim.push((t) => (beater.position.y = on ? 1.4 + Math.abs(Math.sin(t * 5)) * 2.6 : 1.2));
    return g;
  }

  function clear() { scene.remove(root); root.traverse((o) => { o.geometry && o.geometry !== threadGeo && o.geometry.dispose(); }); root = new THREE.Group(); scene.add(root); anim.length = 0; thread.visible = false; }
  function update(t, P) {
    for (const f of anim) f(t);
    sky.position.set(P.x, P.y, P.z); motes.position.z = P.z + 8; motes.rotation.y = Math.sin(t * 0.1) * 0.03;
    folds.position.z = Math.floor((P.z + 40) / 90) * 90; /* the far tissue keeps up with the rider */
    S.sun.position.set(P.x - 9, 11, P.z - 6); S.sun.target.position.set(P.x, 0, P.z - 6); S.sun.target.updateMatrixWorld();
  }
  return { robot, island, loop, net, line, spool, sugar, arch, boiler, sunLamp, pool, tank, saltStrip, scout, flock, cell, ribbon, portal, passage, carrier, axon, loom, clear, update, group: () => group() };
}
