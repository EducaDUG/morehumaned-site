/* Golazo Global Cup: the night stadium, the crowd and the players. All built here, nothing downloaded.
   World: x across the pitch (68 m), z along it (105 m), goals at z = -52.5 and +52.5. */
export const HALF_L = 52.5, HALF_W = 34;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;

export function stadium(S) {
  const { THREE, scene } = S, rand = (a, b) => a + Math.random() * (b - a);
  const tex = (w, h, draw, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const mesh = (geo, mat, x = 0, y = 0, z = 0, parent = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
  const basic = (o) => new THREE.MeshBasicMaterial(o);

  /* sky and light */
  const skyDome = mesh(new THREE.SphereGeometry(320, 24, 16), basic({ side: THREE.BackSide, fog: false, map: tex(8, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#050a22"); g.addColorStop(0.38, "#1a2c66"); g.addColorStop(0.5, "#5a4a8a"); g.addColorStop(1, "#0a0f18"); x.fillStyle = g; x.fillRect(0, 0, w, h); }) }));
  /* a different sky and light for each match: night, a sunny afternoon, sunset or an overcast evening */
  const SKIES = {
    night: { stops: ["#050a22", "#1a2c66", "#5a4a8a"], hemi: 0xdfeaff, power: 0.78, sun: 0xfff6e6, shine: 0.95 },
    day: { stops: ["#2f7fe0", "#7cc2ff", "#e4f4ff"], hemi: 0xffffff, power: 0.95, sun: 0xffffff, shine: 1.15 },
    sunset: { stops: ["#2a2266", "#c8527a", "#ffb35c"], hemi: 0xffe0c4, power: 0.8, sun: 0xffb070, shine: 1.05 },
    grey: { stops: ["#3a4658", "#6f7f94", "#aab6c4"], hemi: 0xdbe4ee, power: 0.9, sun: 0xdfe8f5, shine: 0.6 },
  };
  const setSky = (name) => {
    const k = SKIES[name]; skyDome.material.map = tex(8, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, k.stops[0]); g.addColorStop(0.38, k.stops[1]); g.addColorStop(0.5, k.stops[2]); g.addColorStop(1, "#0a0f18"); x.fillStyle = g; x.fillRect(0, 0, w, h); }); skyDome.material.needsUpdate = true;
    S.hemi.color.set(k.hemi); S.hemi.intensity = k.power; S.sun.color.set(k.sun); S.sun.intensity = k.shine;
  };
  S.hemi.color.set(0xdfeaff); S.hemi.groundColor.set(0x2d4a2a); S.hemi.intensity = 0.78; S.sun.color.set(0xfff6e6); S.sun.intensity = 0.95;
  const fill = new THREE.DirectionalLight(0xa8c4ff, 0.45); fill.position.set(-30, 20, -20); scene.add(fill);

  /* grass: mowing stripes, blade noise and painted lines in one texture */
  const PW = 80, PL = 120;
  const grass = tex(1024, 1536, (x, w, h) => {
    const sx = w / PW, sz = h / PL, X = (m) => (m + PW / 2) * sx, Z = (m) => (m + PL / 2) * sz;
    for (let i = 0; i < 20; i++) { x.fillStyle = i % 2 ? "#2f8f3a" : "#277d31"; x.fillRect(0, Z(-52.5 + i * 5.25), w, 5.25 * sz + 1); }
    x.fillStyle = "#277d31"; x.fillRect(0, 0, w, Z(-52.5)); x.fillRect(0, Z(52.5), w, h);
    for (let i = 0; i < 90000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? "210,255,150" : "0,30,0"},.13)`; x.fillRect(Math.random() * w, Math.random() * h, 1.5, 3); }
    x.strokeStyle = x.fillStyle = "rgba(255,255,255,.92)"; x.lineWidth = 0.14 * sx;
    const rect = (a, b, c, d) => x.strokeRect(X(a), Z(b), (c - a) * sx, (d - b) * sz), ring = (cx, cz, r, a0 = 0, a1 = TAU) => { x.beginPath(); x.ellipse(X(cx), Z(cz), r * sx, r * sz, 0, a0, a1); x.stroke(); };
    rect(-34, -52.5, 34, 52.5); x.beginPath(); x.moveTo(X(-34), Z(0)); x.lineTo(X(34), Z(0)); x.stroke(); ring(0, 0, 9.15);
    for (const s of [-1, 1]) {
      rect(-20.16, Math.min(s * 52.5, s * 36), 20.16, Math.max(s * 52.5, s * 36)); rect(-9.16, Math.min(s * 52.5, s * 47), 9.16, Math.max(s * 52.5, s * 47));
      x.beginPath(); x.ellipse(X(0), Z(s * 41.5), 0.22 * sx, 0.22 * sz, 0, 0, TAU); x.fill();
      ring(0, s * 41.5, 9.15, s > 0 ? Math.PI + 0.645 : 0.645, s > 0 ? TAU - 0.645 : Math.PI - 0.645);
    }
  });
  const ground = mesh(new THREE.PlaneGeometry(PW, PL), std(0xcfd6cf, { map: grass, roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  mesh(new THREE.PlaneGeometry(260, 280), std(0x1b2430), 0, -0.05, 0).rotation.x = -Math.PI / 2;

  /* goals with real nets */
  const white = std(0xffffff, { roughness: 0.35, emissive: 0x333333 }), netPts = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.z = s * HALF_L; scene.add(g);
    for (const px of [-3.66, 3.66]) mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.44, 12), white, px, 1.22, 0, g).castShadow = true;
    mesh(new THREE.CylinderGeometry(0.07, 0.07, 7.46, 12), white, 0, 2.44, 0, g).rotation.z = Math.PI / 2;
    const L = (a, b) => netPts.push(a[0], a[1], s * HALF_L + s * a[2], b[0], b[1], s * HALF_L + s * b[2]), D = 1.9, T = 0.9;
    for (let x = -3.66; x <= 3.67; x += 0.305) { L([x, 2.44, 0], [x, 2.44, T]); L([x, 2.44, T], [x, 0, D]); }
    for (let k = 0; k <= 8; k++) { const f = k / 8, y = 2.44 * (1 - f), z = T + (D - T) * f; L([-3.66, y, z], [3.66, y, z]); }
    for (const px of [-3.66, 3.66]) for (let y = 0; y <= 2.45; y += 0.3) { L([px, y, 0], [px, y, D - (D - T) * (y / 2.44)]); }
  }
  const ng = new THREE.BufferGeometry(); ng.setAttribute("position", new THREE.Float32BufferAttribute(netPts, 3));
  scene.add(new THREE.LineSegments(ng, new THREE.LineBasicMaterial({ color: 0xdfe8ff, transparent: true, opacity: 0.55 })));
  for (const cx of [-34, 34]) for (const cz of [-52.5, 52.5]) { mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), white, cx, 0.75, cz); mesh(new THREE.PlaneGeometry(0.45, 0.3), basic({ color: 0xffd23f, side: THREE.DoubleSide }), cx + 0.24, 1.35, cz); }

  /* lit advertising boards with our own words, scrolling */
  const adTex = tex(2048, 64, (x, w, h) => {
    const items = [["GOLAZO GLOBAL CUP", "#0b1f4d", "#ffd23f"], ["VELOCITY = SPEED + DIRECTION", "#0e6f6a", "#ffffff"], ["PLAY LAB", "#d1234f", "#ffffff"], ["KINETIC ENERGY = ½mv²", "#111111", "#7de3ff"]];
    items.forEach(([t, bg, fg], i) => { x.fillStyle = bg; x.fillRect((i * w) / 4, 0, w / 4, h); x.fillStyle = fg; x.font = "900 30px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, ((i + 0.5) * w) / 4, h / 2 + 2, w / 4 - 20); });
  }, [1, 1]);
  const board = (len, x, z, ry) => { const t = adTex.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(len / 48, 1); const m = mesh(new THREE.PlaneGeometry(len, 1.05), basic({ map: t }), x, 0.55, z); m.rotation.y = ry; return t; };
  const ads = [board(84, 0, -57.5, 0), board(84, 0, 57.5, Math.PI), board(112, -39, 0, Math.PI / 2), board(112, 39, 0, -Math.PI / 2)];

  /* stands all round, two tiers, and the crowd (instanced, eight groups that jump in turn) */
  const concrete = std(0x2a3346, { roughness: 1 }), seats = [];
  const roofSkin = std(0x3f4a66, { roughness: 0.9, metalness: 0.1, emissive: 0x0c1020 }), steel = std(0xc9d2e4, { roughness: 0.4, metalness: 0.4, emissive: 0x202838 });
  const stand = (len, x, z, ry) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    for (let row = 0; row < 16; row++) {
      const upper = row >= 9, y = 0.9 + row * 0.72 + (upper ? 2.2 : 0), d = row * 1.05 + (upper ? 1.6 : 0);
      mesh(new THREE.BoxGeometry(len, 0.75, 1.1), concrete, 0, y - 0.5, -d, g);
      for (let px = -len / 2 + 0.5; px < len / 2 - 0.4; px += 0.82) if (Math.random() < 0.93) seats.push({ p: new THREE.Vector3(px + rand(-0.1, 0.1), y + rand(-0.05, 0.08), -d).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(g.position), ry });
    }
    /* a cantilever roof over the whole stand: sheeting, steel ribs and a lit front edge */
    mesh(new THREE.BoxGeometry(len, 0.3, 19.6), roofSkin, 0, 18.5, -10.2, g).rotation.x = -0.09;
    for (let px = -len / 2; px <= len / 2; px += len / 8) mesh(new THREE.BoxGeometry(0.35, 0.7, 19.6), steel, px, 18.1, -10.2, g).rotation.x = -0.09;
    mesh(new THREE.BoxGeometry(len, 0.55, 0.4), steel, 0, 19.25, -0.45, g);
    mesh(new THREE.BoxGeometry(len, 0.16, 0.2), basic({ color: 0xeaf6ff }), 0, 18.9, -0.4, g);
    mesh(new THREE.BoxGeometry(len, 16, 0.5), concrete, 0, 8, -19.5, g);
  };
  stand(88, 0, -60.5, 0); stand(88, 0, 60.5, Math.PI); stand(116, -42, 0, Math.PI / 2); stand(116, 42, 0, -Math.PI / 2);
  /* the four corners are roofed too */
  for (const [cx, cz] of [[-52, -70.5], [52, -70.5], [-52, 70.5], [52, 70.5]]) { mesh(new THREE.BoxGeometry(20, 0.3, 21), roofSkin, cx, 18.3, cz); mesh(new THREE.BoxGeometry(20, 18, 0.5), concrete, cx, 9, cz + Math.sign(cz) * 10); mesh(new THREE.BoxGeometry(0.5, 18, 21), concrete, cx + Math.sign(cx) * 10, 9, cz); }
  /* a closed arena with a glass roof that slides apart: you see the pitch and the stands straight through it */
  const lid = new THREE.Group(), shell = new THREE.Group(), leaves = [new THREE.Group(), new THREE.Group()]; lid.visible = shell.visible = false; lid.add(...leaves); scene.add(lid, shell);
  const glass = std(0xaad8ff, { transparent: true, opacity: 0.13, roughness: 0.04, metalness: 0.55, emissive: 0x0d2440, side: THREE.DoubleSide, depthWrite: false });
  const arch = (u) => ({ x: -62 + u * 124, y: 20 + Math.sin(u * Math.PI) * 13 });
  for (let i = 0; i < 6; i++) {
    const a = arch(i / 6), b = arch((i + 1) / 6), len = Math.hypot(b.x - a.x, b.y - a.y), tilt = Math.atan2(b.y - a.y, b.x - a.x), leaf = leaves[i < 3 ? 0 : 1], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    mesh(new THREE.BoxGeometry(len, 0.12, 161), glass, mx, my, 0, leaf).rotation.z = tilt;
    for (let z = -80; z <= 80; z += 16) mesh(new THREE.BoxGeometry(len, 0.35, 0.28), steel, mx, my - 0.2, z, leaf).rotation.z = tilt;
    mesh(new THREE.BoxGeometry(0.3, 0.3, 161), steel, a.x, a.y, 0, leaf); if (i === 2 || i === 5) mesh(new THREE.BoxGeometry(0.55, 0.55, 161), steel, b.x, b.y, 0, leaf);
  }
  for (const x of [-30, -10, 10, 30]) for (let z = -56; z <= 56; z += 16) mesh(new THREE.BoxGeometry(2.2, 0.2, 0.7), basic({ color: 0xf4faff }), x, arch((x + 62) / 124).y - 0.7, z, leaves[x < 0 ? 0 : 1]);
  for (const z of [-80.5, 80.5]) { const gable = new THREE.Shape(); gable.moveTo(-62, 20); for (let i = 1; i <= 12; i++) { const p = arch(i / 12); gable.lineTo(p.x, p.y); } mesh(new THREE.ShapeGeometry(gable), glass, 0, 0, z, lid); }
  for (const x of [-62, 62]) mesh(new THREE.BoxGeometry(0.4, 20, 161), concrete, x, 10, 0, lid);
  /* round-cornered silver bands wrapped about the whole ground, some of them lit */
  const loop = (path, w, h, r) => { path.moveTo(-w + r, -h); path.lineTo(w - r, -h); path.quadraticCurveTo(w, -h, w, -h + r); path.lineTo(w, h - r); path.quadraticCurveTo(w, h, w - r, h); path.lineTo(-w + r, h); path.quadraticCurveTo(-w, h, -w, h - r); path.lineTo(-w, -h + r); path.quadraticCurveTo(-w, -h, -w + r, -h); return path; };
  const ring = loop(new THREE.Shape(), 66, 85, 12); ring.holes.push(loop(new THREE.Path(), 63.8, 82.8, 10));
  const bandGeo = new THREE.ExtrudeGeometry(ring, { depth: 1.15, bevelEnabled: false, curveSegments: 16 }); bandGeo.rotateX(-Math.PI / 2);
  const silver = std(0x9aa6bd, { roughness: 0.45, metalness: 0.5, emissive: 0x151b2b }), neon = basic({ color: 0x5ec8ff });
  for (let k = 0; k < 9; k++) mesh(bandGeo, k % 3 === 2 ? neon : silver, 0, 1.6 + k * 2.3, 0, shell);
  const person = merge(THREE, [
    [new THREE.CylinderGeometry(0.2, 0.26, 0.6, 7), 0, 0.3, 0, 0xffffff], [new THREE.SphereGeometry(0.15, 8, 6), 0, 0.76, 0, 0xc99a78],
    [new THREE.CylinderGeometry(0.05, 0.05, 0.42, 5), -0.27, 0.62, 0, 0xffffff], [new THREE.CylinderGeometry(0.05, 0.05, 0.42, 5), 0.27, 0.62, 0, 0xffffff],
  ]);
  const groups = [], vmat = new THREE.MeshLambertMaterial({ vertexColors: true }), dummy = new THREE.Object3D();
  for (let k = 0; k < 8; k++) {
    const list = seats.filter((_, i) => i % 8 === k), im = new THREE.InstancedMesh(person, vmat, list.length);
    list.forEach((s, i) => { dummy.position.copy(s.p); dummy.rotation.y = s.ry; dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
    im.frustumCulled = false; scene.add(im); groups.push({ im, list });
  }
  /* big waving flags in the crowd */
  /* the official flags (Wikimedia Commons, public domain), each in its true proportions */
  const flags = [], pics = {}, flagPic = (id) => { if (!pics[id]) { pics[id] = new Image(); pics[id].src = `flags/${id}.png`; } return pics[id]; };
  /* a texture of one nation's flag; onSize tells the cloth how wide to hang once the picture has arrived */
  const flagTex = (team, onSize) => {
    const c = document.createElement("canvas"), t = new THREE.CanvasTexture(c), p = flagPic(team.id); c.width = 3; c.height = 2; t.anisotropy = 8; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
    const paint = () => { c.width = p.naturalWidth; c.height = p.naturalHeight; c.getContext("2d").drawImage(p, 0, 0); t.needsUpdate = true; onSize && onSize(c.width / c.height); };
    if (p.complete && p.naturalWidth) paint(); else p.addEventListener("load", paint, { once: true });
    return t;
  };
  for (let i = 0; i < 44; i++) {
    const s = seats[Math.floor(Math.random() * seats.length)];
    const g = new THREE.PlaneGeometry(2.6, 1.7, 9, 1), m = mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), s.p.x, s.p.y + 2.3, s.p.z);
    m.rotation.y = s.ry; mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 5), white, -1.35, -0.9, 0, m); flags.push({ m, g, base: g.attributes.position.array.slice(), side: i % 2, ph: rand(0, TAU) });
  }
  /* floodlight towers */
  const towers = new THREE.Group(); scene.add(towers);
  const glow = tex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.3, "rgba(200,225,255,.45)"); g.addColorStop(1, "rgba(200,225,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  for (const [fx, fz] of [[-52, -70], [52, -70], [-52, 70], [52, 70]]) {
    mesh(new THREE.CylinderGeometry(0.5, 0.9, 34, 8), concrete, fx, 17, fz, towers); mesh(new THREE.BoxGeometry(7, 4, 0.8), basic({ color: 0xf2f8ff }), fx, 35, fz, towers).lookAt(0, 0, 0);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sp.position.set(fx * 0.98, 35, fz * 0.98); sp.scale.set(26, 26, 1); towers.add(sp);
  }
  /* confetti for goals and wins */
  const N = 500, cp = new Float32Array(N * 3), cc = new Float32Array(N * 3), cv = [];
  const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.BufferAttribute(cp, 3)); cg.setAttribute("color", new THREE.BufferAttribute(cc, 3));
  const confetti = new THREE.Points(cg, new THREE.PointsMaterial({ size: 0.28, vertexColors: true })); confetti.visible = false; confetti.frustumCulled = false; scene.add(confetti);
  let confT = 0, excite = 0.15, tick = 0;
  const colour = new THREE.Color();

  return {
    THREE,
    flagTex,
    flagPic,
    /* paint the crowd and flags in the two teams' colours */
    dress(a, b) {
      for (const { im, list } of groups) { list.forEach((s, i) => { const r = Math.random(); colour.set(r < 0.36 ? (a.pat && i % 2 ? a.pat[1] : a.kit) : r < 0.56 ? a.flag[1] : r < 0.74 ? (b.pat && i % 2 ? b.pat[1] : b.kit) : r < 0.82 ? b.flag[1] : ["#d8d8e0", "#3a4a6a", "#20242e", "#b0782f"][i % 4]).multiplyScalar(0.9); im.setColorAt(i, colour); }); im.instanceColor.needsUpdate = true; }
      const hang = (side) => (ratio) => flags.forEach((f) => f.side === side && (f.m.scale.x = ratio / (2.6 / 1.7)));
      const ta = flagTex(a, hang(0)), tb = flagTex(b, hang(1)); flags.forEach((f) => { f.m.material.map = f.side ? tb : ta; f.m.material.needsUpdate = true; });
    },
    /* open sky, or a closed roof for this match; lid(false) lifts it off while something is viewed from high up */
    sky: setSky,
    cover(on) {
      this.covered = on; lid.visible = shell.visible = on; towers.visible = !on; this.slide(0);
      /* under a closed arena the stand roofs are glass as well */
      Object.assign(roofSkin, on ? { transparent: true, opacity: 0.16, depthWrite: false } : { transparent: false, opacity: 1, depthWrite: true }); roofSkin.color.set(on ? 0xaad8ff : 0x3f4a66); roofSkin.needsUpdate = true;
    },
    /* 0 is shut, 1 is wide open */
    slide(open) { leaves.forEach((l, i) => l.position.set((i ? 1 : -1) * open * 44, open * 1.4, 0)); },
    lid(on) { lid.visible = on && !!this.covered; },
    cheer(v) { excite = Math.max(excite, v); },
    confetti(x, z, cols) {
      confT = 3.2; confetti.visible = true; cv.length = 0;
      for (let i = 0; i < N; i++) { cp.set([x + rand(-9, 9), rand(6, 13), z + rand(-7, 7)], i * 3); colour.set(cols[i % cols.length]); cc.set([colour.r, colour.g, colour.b], i * 3); cv.push([rand(-1, 1), rand(-2.6, -0.8), rand(-1, 1)]); }
      cg.attributes.color.needsUpdate = true;
    },
    update(dt, t, still) {
      excite = Math.max(0.15, excite - dt * 0.22); tick++;
      if (!still) groups.forEach(({ im }, k) => { im.position.y = Math.max(0, Math.sin(t * (5 + (k % 3)) + k * 1.7)) * excite * 0.5; });
      if (tick % 2 === 0) for (const f of flags) { const a = f.g.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const d = f.base[i] + 1.3; a[i + 2] = Math.sin(d * 2.6 - t * 6 + f.ph) * 0.17 * d * (0.5 + excite); } f.g.attributes.position.needsUpdate = true; }
      ads.forEach((a, i) => (a.offset.x = (still ? 0 : t * 0.02) + i * 0.13));
      if (confetti.visible) { confT -= dt; for (let i = 0; i < N; i++) { cp[i * 3] += cv[i][0] * dt + Math.sin(t * 7 + i) * dt; cp[i * 3 + 1] = Math.max(0.05, cp[i * 3 + 1] + cv[i][1] * dt); cp[i * 3 + 2] += cv[i][2] * dt; } cg.attributes.position.needsUpdate = true; if (confT < 0) confetti.visible = false; }
    },
  };
}

/* several coloured shapes welded into one mesh, so a player costs few draw calls. parts: [geometry, x, y, z, colour, scale?] */
function merge(THREE, parts) {
  const pos = [], nor = [], col = [], c = new THREE.Color();
  for (const [geo, x, y, z, colour, s] of parts) {
    const g = geo.toNonIndexed(); if (s) g.scale(...s); g.translate(x, y, z); c.set(colour);
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return out;
}

const LOOKS = {
  fair: { skin: ["#f1c7a8", "#e8b592", "#f4d0b4"], hair: ["#c89b52", "#7a5230", "#3b281a", "#a8642c"] },
  med: { skin: ["#e3b08a", "#d29a72", "#efc3a0"], hair: ["#2a1c14", "#4a3020", "#151010"] },
  mix: { skin: ["#e9bd9c", "#c68a62", "#8d5a3b", "#5e3b28"], hair: ["#17100c", "#2e1f14", "#8a6436"] },
  east: { skin: ["#f0c9a2", "#e6b88e"], hair: ["#100c0c", "#1c1412", "#4a2c1c"] },
  south: { skin: ["#b47a4e", "#9c663f", "#c99063"], hair: ["#0f0b0a", "#1a1210"] },
  sea: { skin: ["#c98e62", "#b57c52", "#d9a478"], hair: ["#100c0b", "#221712"] },
  gulf: { skin: ["#cf9a70", "#b98258", "#dcae86"], hair: ["#100c0b", "#241a14"] },
};

/* A footballer 1.82 m tall with hips, knees, shoulders and elbows that move. */
export function makePlayers(S) {
  const { THREE, scene } = S, mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.68 });
  const cyl = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 10), ball = (r) => new THREE.SphereGeometry(r, 12, 9);
  const faceTex = (skin, hair) => {
    const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d");
    x.fillStyle = skin; x.fillRect(0, 0, 256, 128);
    /* the sphere's front (+z) sits a quarter of the way round the texture */
    const cx = 64;
    for (const d of [-13, 13]) { x.fillStyle = "#fff"; x.beginPath(); x.ellipse(cx + d, 60, 6, 3.6, 0, 0, TAU); x.fill(); x.fillStyle = "#2a1a12"; x.beginPath(); x.arc(cx + d, 60, 2.8, 0, TAU); x.fill(); x.strokeStyle = hair; x.lineWidth = 3.4; x.beginPath(); x.moveTo(cx + d - 8, 51); x.quadraticCurveTo(cx + d, 47, cx + d + 8, 51); x.stroke(); }
    x.strokeStyle = "rgba(90,40,30,.55)"; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - 2, 64); x.lineTo(cx - 4, 76); x.lineTo(cx + 3, 77); x.stroke();
    x.strokeStyle = "#8a3b34"; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 10, 88); x.quadraticCurveTo(cx, 92, cx + 10, 88); x.stroke();
    return new THREE.CanvasTexture(c);
  };
  const backTex = (name, num, ink) => {
    const c = document.createElement("canvas"); c.width = 256; c.height = 256; const x = c.getContext("2d");
    x.fillStyle = ink; x.textAlign = "center"; x.font = "800 38px system-ui"; x.fillText(name.toUpperCase(), 128, 56, 236); x.font = "900 150px system-ui"; x.fillText(num, 128, 200);
    return new THREE.CanvasTexture(c);
  };
  const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; };
  const shadowTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const blob = new THREE.PlaneGeometry(1.3, 1.3), blobMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });

  /* stripes sit just over the shirt, which widens from waist (r 0.155) to chest (r 0.235) */
  const shell = (r1, r2, h, from = 0, len = TAU) => new THREE.CylinderGeometry(r1 * 1.02, r2 * 1.02, h, len < TAU ? 2 : 14, 1, true, from, len);
  const girth = (y) => 0.155 + ((y - 0.08) / 0.5) * 0.08;
  const pattern = (pat) => {
    if (!pat) return [];
    if (pat[0] === "v") return [0, 1, 2, 3, 4, 5].map((i) => [shell(0.235, 0.155, 0.5, i * (TAU / 6) - TAU / 24, TAU / 12), 0, 0.33, 0, pat[1], [1, 1, 0.68]]);
    const ys = pat[0] === "h" ? [0.18, 0.31, 0.44, 0.55] : [0.47, 0.43, 0.39], h = pat[0] === "h" ? 0.055 : 0.04;
    return ys.map((y, i) => [shell(girth(y + h / 2), girth(y - h / 2), h), 0, y, 0, pat[0] === "h" ? pat[1] : pat[1 + i], [1, 1, 0.68]]);
  };
  function make({ kit, trim, shorts, socks = kit, pat = null, look = "mix", name = "", num = "", seed = 0, keeper = false, suit = null }) {
    const L = LOOKS[look], skin = L.skin[seed % L.skin.length], hair = L.hair[(seed * 7 + 1) % L.hair.length], boots = suit ? "#0b0b0d" : ["#111418", "#e8f23a", "#ff5a2a", "#f4f4f4"][seed % 4];
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body); scene.add(g);
    const part = (parts, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(merge(THREE, parts), mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
    const hips = new THREE.Group(); hips.position.y = 0.95; body.add(hips);
    part([[cyl(0.155, 0.17, 0.2), 0, 0, 0, shorts, [1, 1, 0.78]]], hips);
    const torso = new THREE.Group(); hips.add(torso);
    part([[cyl(0.235, 0.155, 0.5), 0, 0.33, 0, kit, [1, 1, 0.68]], [ball(0.235), 0, 0.56, 0, kit, [1, 0.48, 0.68]], [cyl(0.155, 0.155, 0.09), 0, 0.085, 0, kit, [1, 1, 0.72]],
      [cyl(0.07, 0.078, 0.035), 0, 0.665, 0, trim], [cyl(0.052, 0.06, 0.1), 0, 0.71, 0, skin], [cyl(0.157, 0.157, 0.035), 0, 0.05, 0, trim, [1, 1, 0.74]], ...pattern(pat),
      ...(suit ? [[new THREE.BoxGeometry(0.11, 0.24, 0.02), 0, 0.51, 0.152, "#ffffff"], [new THREE.BoxGeometry(0.04, 0.23, 0.02), 0, 0.49, 0.168, suit]] : [])], torso);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ map: backTex(name, num, lum(kit) > 0.55 ? "#14182a" : "#ffffff"), transparent: true }));
    back.position.set(0, 0.4, -0.152); back.rotation.y = Math.PI; torso.add(back);
    const head = new THREE.Group(); head.position.y = 0.86; torso.add(head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 16), new THREE.MeshStandardMaterial({ map: faceTex(skin, hair), roughness: 0.7 })); skull.scale.set(0.92, 1.12, 0.98); skull.castShadow = true; head.add(skull);
    const style = (seed * 3 + 1) % 4, cap = new THREE.SphereGeometry(0.122, 18, 10, 0, TAU, 0, Math.PI * 0.42), hairParts = [[cap, 0, 0.016, -0.012, hair, [0.95, style === 1 ? 1.3 : 1.1, 1.02]], [ball(0.1), 0, 0.02, -0.042, hair, [1.02, 1, 0.8]], [ball(0.022), -0.11, -0.005, 0, skin], [ball(0.022), 0.11, -0.005, 0, skin]];
    if (style === 2) hairParts.push([ball(0.06), 0, 0.1, -0.09, hair]);
    if (style === 3) for (let i = 0; i < 16; i++) hairParts.push([ball(0.045), Math.cos(i) * 0.08, 0.075 + (i % 3) * 0.02, Math.sin(i * 2) * 0.075 - 0.02, hair]);
    part(hairParts, head);
    const limbs = {};
    for (const [side, sx] of [["L", -1], ["R", 1]]) {
      const hip = new THREE.Group(); hip.position.set(sx * 0.095, -0.03, 0); hips.add(hip);
      part([[cyl(0.108, 0.094, 0.22), 0, -0.11, 0, shorts], [cyl(0.09, 0.064, 0.24), 0, -0.32, 0, suit ? shorts : skin], [ball(0.064), 0, -0.44, 0, suit ? shorts : skin]], hip);
      const knee = new THREE.Group(); knee.position.y = -0.44; hip.add(knee);
      part([[cyl(0.072, 0.047, 0.38), 0, -0.2, 0, socks], [cyl(0.075, 0.072, 0.05), 0, -0.05, 0, suit ? socks : trim], [ball(0.062), 0, -0.415, 0.035, boots, [1, 0.72, 1.9]]], knee);
      const sh = new THREE.Group(); sh.position.set(sx * 0.248, 0.55, 0); torso.add(sh);
      part([[ball(0.088), -sx * 0.012, 0, 0, kit], [cyl(0.075, 0.062, 0.2), 0, -0.1, 0, kit], [cyl(0.056, 0.048, 0.12), 0, -0.25, 0, keeper || suit ? kit : skin]], sh);
      const el = new THREE.Group(); el.position.y = -0.3; sh.add(el);
      part([[cyl(0.05, 0.036, 0.26), 0, -0.13, 0, keeper || suit ? kit : skin], keeper ? [ball(0.066), 0, -0.3, 0, "#e8ff5a", [1, 1.25, 0.7]] : [ball(0.036), 0, -0.29, 0, skin, [0.9, 1.3, 0.7]]], el);
      sh.rotation.z = sx * 0.12; limbs[side] = { hip, knee, sh, el, sx };
    }
    const shade = new THREE.Mesh(blob, blobMat); shade.rotation.x = -Math.PI / 2; shade.position.y = 0.02; g.add(shade);
    let phase = seed;
    const p = {
      g, body, head, torso, hips, limbs, name, num, speed: 0,
      /* run cycle scaled by real speed in metres per second */
      run(dt, v) {
        p.speed = v; body.rotation.set(0, 0, 0); body.position.x = body.position.z = 0; const k = Math.min(1, v / 6); phase += dt * (3.4 + v * 1.55);
        for (const n of ["L", "R"]) {
          const l = limbs[n], s = Math.sin(phase + (n === "L" ? 0 : Math.PI));
          l.hip.rotation.x = -s * 0.95 * k; l.knee.rotation.x = (0.15 + Math.max(0, Math.sin(phase + (n === "L" ? 0 : Math.PI) + 1.8)) * 1.5) * k + 0.04;
          l.sh.rotation.x = s * 0.9 * k; l.sh.rotation.z = l.sx * (0.12 + 0.05 * k); l.el.rotation.x = -(0.25 + 1.0 * k);
        }
        torso.rotation.set(0.22 * k, Math.sin(phase) * 0.1 * k, 0); body.position.y = Math.abs(Math.cos(phase)) * 0.07 * k + (v < 0.3 ? Math.sin(phase * 0.6) * 0.006 : 0);
      },
      /* named still poses, f from 0 to 1 */
      pose(kind, f = 1) {
        const { L: l, R: r } = limbs; body.rotation.set(0, 0, 0); body.position.set(0, 0, 0);
        if (kind === "sit") { for (const a of [l, r]) { a.hip.rotation.set(-1.45, 0, a.sx * 0.08); a.knee.rotation.x = 1.45; a.sh.rotation.set(-0.5, 0, a.sx * 0.15); a.el.rotation.x = -0.9; } torso.rotation.set(0.12, 0, 0); body.position.y = -0.4; }
        if (kind === "despair") { for (const a of [l, r]) { a.hip.rotation.set(0, 0, a.sx * 0.05); a.knee.rotation.x = 0.04; a.sh.rotation.set(-0.5, 0, a.sx * 2.5); a.el.rotation.x = -2.2; } torso.rotation.set(0.25, 0, 0); }
        if (kind === "stand") { for (const a of [l, r]) { a.el.rotation.y = a.el.rotation.z = 0; a.hip.rotation.set(0, 0, a.sx * 0.04); a.knee.rotation.x = 0.04; a.sh.rotation.set(0, 0, a.sx * 0.13); a.el.rotation.x = -0.15; } torso.rotation.set(0.02, 0, 0); }
        if (kind === "kick") { const back = f < 0.45 ? f / 0.45 : 0, thru = f < 0.45 ? 0 : (f - 0.45) / 0.55; r.hip.rotation.x = back * 1.0 - thru * 1.5 + (f >= 0.45 ? 1 - thru * 1.0 : 0) * (1 - thru); r.knee.rotation.x = back * 1.7 + (f >= 0.45 ? 1.7 * (1 - Math.min(1, thru * 2)) : 0); l.hip.rotation.x = -0.15; l.knee.rotation.x = 0.25; l.sh.rotation.z = -1.1; r.sh.rotation.z = 0.7; r.sh.rotation.x = 0.4; torso.rotation.set(0.15 - thru * 0.2, -0.35 + f * 0.6, 0); }
        if (kind === "wall") { for (const a of [l, r]) { a.sh.rotation.set(-0.45, 0, -a.sx * 0.28); a.el.rotation.x = -0.25; a.knee.rotation.x = 0.05; a.hip.rotation.x = 0; } body.position.y = f * 0.45; }
        if (kind === "cheer") { for (const a of [l, r]) { a.sh.rotation.set(0, 0, a.sx * (2.5 + Math.sin(f * 9) * 0.2)); a.el.rotation.x = -0.2; a.hip.rotation.x = 0; a.knee.rotation.x = 0.1; } torso.rotation.set(-0.08, 0, 0); body.position.y = Math.abs(Math.sin(f * 6)) * 0.25; }
        if (kind === "ready") { for (const a of [l, r]) { a.hip.rotation.set(-0.5, 0, a.sx * 0.22); a.knee.rotation.x = 0.9; a.sh.rotation.set(-0.5, 0, a.sx * 0.75); a.el.rotation.x = -0.5; } torso.rotation.set(0.35, 0, 0); body.position.y = -0.14 + Math.sin(f * 8) * 0.015; }
        if (kind === "anthem") { p.pose("stand"); r.sh.rotation.set(-0.35, 0, -0.12); r.el.rotation.set(-1.9, 0, -0.9); }
        if (kind === "kneel") { p.pose("stand"); l.hip.rotation.x = -1.5; l.knee.rotation.x = 1.55; r.hip.rotation.x = 0.1; r.knee.rotation.x = 1.6; body.position.y = -0.43; for (const a of [l, r]) { a.sh.rotation.x = -0.45; a.el.rotation.x = -0.7; } }
        if (kind === "card") { r.sh.rotation.set(0, 0, 2.9 * f); r.el.rotation.x = 0; l.sh.rotation.set(0, 0, -0.13); for (const a of [l, r]) { a.hip.rotation.x = 0; a.knee.rotation.x = 0.04; } torso.rotation.set(-0.04, 0, 0); }
      },
      /* keeper's dive: side -1..1, height 0..1, f 0..1 */
      dive(side, high, f) {
        p.pose("ready", 0); const e = 1 - Math.pow(1 - f, 2);
        body.position.set(side * e * 1.9, e * (high ? 0.85 : 0.15), 0); body.rotation.z = -side * e * (high ? 0.9 : 1.35);
        for (const n of ["L", "R"]) { const a = limbs[n]; a.sh.rotation.set(0, 0, a.sx * (0.75 + 2.2 * e)); a.el.rotation.x = -0.1; a.hip.rotation.x = -0.3; a.knee.rotation.x = 0.4; }
        torso.rotation.x = 0;
      },
      /* the point between the two gloves, in the world */
      hands(out = new THREE.Vector3()) {
        body.updateWorldMatrix(true, true);
        const a = limbs.L.el.localToWorld(new THREE.Vector3(0, -0.3, 0)), b = limbs.R.el.localToWorld(new THREE.Vector3(0, -0.3, 0));
        return out.addVectors(a, b).multiplyScalar(0.5);
      },
      /* a keeper goes for a point: at f = 1 the gloves are exactly there, with the whole body behind them */
      reach(target, f) {
        p.pose("ready", 0); g.updateWorldMatrix(true, false);
        const t = g.worldToLocal(target.clone()), e = f * f * (3 - 2 * f);
        const hold = Math.abs(t.x) < 0.6 && t.y < 1.7 && t.y >= 0.85; /* straight at him: catch it in front */
        const low = Math.abs(t.x) < 1.3 && t.y < 0.85; /* low and close: down on his knees to smother it */
        const sign = t.x >= 0 ? 1 : -1, lean = hold || low ? 0 : clamp(Math.atan2(Math.abs(t.x), Math.max(0.2, t.y - 0.35)), 0, 1.5);
        const set = (u) => {
          body.rotation.set(0, 0, -sign * lean * u); torso.rotation.set(0.35 + ((hold ? 0.18 : 0) - 0.35) * u, 0, 0);
          for (const n of ["L", "R"]) {
            const a = limbs[n], mix = (x, y) => x + (y - x) * u;
            a.sh.rotation.set(mix(-0.5, hold ? -1.35 : 0), 0, mix(a.sx * 0.75, hold ? -a.sx * 0.2 : a.sx * 3.35)); a.el.rotation.x = mix(-0.5, hold ? -0.35 : 0);
            const trail = a.sx === sign ? 0 : 0.35;
            if (low) { torso.rotation.x = 0.35 + 0.9 * u; a.sh.rotation.set(mix(-0.5, -1.3), 0, mix(a.sx * 0.75, -a.sx * 0.2)); a.el.rotation.x = mix(-0.5, -0.05); a.hip.rotation.set(mix(-0.5, -1.25), 0, a.sx * 0.2); a.knee.rotation.x = mix(0.9, 1.95); continue; }
            a.hip.rotation.set(mix(-0.5, hold ? -0.45 : -0.15 - trail), 0, mix(a.sx * 0.22, a.sx * 0.12)); a.knee.rotation.x = mix(0.9, hold ? 0.8 : 0.3 + trail);
          }
        };
        set(1); body.position.set(0, 0, 0);
        const h = g.worldToLocal(p.hands());
        const to = new THREE.Vector3(clamp(t.x - h.x, -2.9, 2.9), Math.max(t.y - h.y, low ? -0.6 : hold ? -0.45 : -0.25), clamp(t.z - h.z, -1.5, 1.5));
        set(e); body.position.set(to.x * e, to.y * e - 0.14 * (1 - e) + Math.sin(Math.PI * e) * (hold || low ? 0 : 0.18), to.z * e);
      },
      /* what gravity does next: he comes down, lies for a moment and gets back up. Returns a step(f) */
      fall() {
        const y0 = body.position.y, rz = body.rotation.z, lying = Math.abs(rz) > 0.7, keep = [];
        for (const n of ["L", "R"]) for (const j of ["sh", "el", "hip", "knee"]) keep.push([limbs[n][j], limbs[n][j].rotation.clone()]);
        const x0 = body.position.x, t0 = torso.rotation.x;
        return (f) => {
          const down = Math.min(1, f / 0.3), up = clamp((f - 0.62) / 0.38, 0, 1), u = up * up * (3 - 2 * up);
          body.position.y = (y0 + ((lying ? 0.22 : 0) - y0) * down * down) * (1 - u);
          body.position.x = x0 + (lying ? Math.sign(-rz) * 0.25 * down : 0);
          body.rotation.z = (lying ? rz + (Math.sign(rz) * 1.55 - rz) * down : rz * (1 - down)) * (1 - u);
          torso.rotation.x = t0 * (1 - u);
          for (const [o, r] of keep) o.rotation.set(r.x * (1 - u), r.y * (1 - u), r.z * (1 - u));
          if (f >= 1) p.pose("stand");
        };
      },
      remove() { scene.remove(g); },
    };
    p.pose("stand");
    return p;
  }
  return make;
}

export function makeBall(S) {
  const { THREE, scene } = S, c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d");
  x.fillStyle = "#f6f7fa"; x.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 14; i++) { const u = (i * 109) % 512, v = 30 + ((i * 67) % 200); x.fillStyle = i % 3 ? "#1b2036" : "#d1234f"; x.beginPath(); for (let k = 0; k < 5; k++) x.lineTo(u + Math.cos((k * TAU) / 5 + i) * 25, v + Math.sin((k * TAU) / 5 + i) * 25); x.fill(); }
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 16), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c), roughness: 0.4, emissive: 0x222222 })); m.castShadow = true; scene.add(m);
  return m;
}
