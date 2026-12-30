/* Reef Keeper art: a living underwater diorama. Gradient water, sun shafts, moving caustics, many coral shapes, swaying weed,
   striped grazers that dive to nibble, sharks that hunt them, clownfish, a turtle, bubbles. Rules stay in sim.js. */
import { sea, fishBody } from "./sea.js?v=1";

export function makeReef(THREE, stage) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.cssText = "width:100%;height:100%;display:block;touch-action:none"; stage.prepend(renderer.domElement);
  const C = (h) => new THREE.Color(h).convertSRGBToLinear();
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 0.5, 200);
  const CLEAR = { top: "#5fe0e6", mid: "#1583b4", low: "#04263f", fog: 0x0e6f9c }, MURK = { fog: 0x2f6a3a };
  { const c = document.createElement("canvas"); c.width = 4; c.height = 256; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, CLEAR.top); g.addColorStop(0.45, CLEAR.mid); g.addColorStop(1, CLEAR.low); x.fillStyle = g; x.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; scene.background = t; }
  scene.fog = new THREE.Fog(C(CLEAR.fog), 24, 62);
  const sun = new THREE.DirectionalLight(C(0xfff4d8), 0.95); sun.position.set(6, 22, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, far: 60 });
  scene.add(new THREE.HemisphereLight(C(0x9ff0ff), C(0x2a3a5a), 0.85), sun);
  const fill = new THREE.PointLight(C(0xff9ad0), 0.5, 26); fill.position.set(-8, 5, 6); scene.add(fill);

  const mats = new Map(), mat = (h, o = {}) => { const k = h + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: C(h), roughness: 0.6, ...o, ...(o.emissive !== undefined ? { emissive: C(o.emissive) } : {}) })); return mats.get(k); };
  const SPH = new THREE.SphereGeometry(1, 18, 12), CONE = new THREE.ConeGeometry(1, 1, 8);
  const mesh = (geo, m, p, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; p.add(o); return o; };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hill = (x, z) => Math.sin(x * 0.42) * 0.35 + Math.cos(z * 0.37) * 0.35 + Math.max(0, Math.hypot(x, z) - 9) * 0.22;

  /* sand with ripples, plus a moving caustic light net on top of it */
  const floor = new THREE.PlaneGeometry(70, 70, 90, 90); floor.rotateX(-Math.PI / 2);
  { const p = floor.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hill(p.getX(i), p.getZ(i)) + Math.sin(p.getX(i) * 3 + p.getZ(i)) * 0.04); floor.computeVertexNormals(); }
  const deeps = sea(THREE, scene, renderer, hill), FISH = fishBody(THREE);
  mesh(floor, mat(0xc29a63, { roughness: 0.95, map: deeps.sandMap, bumpMap: deeps.sandMap, bumpScale: 0.08 }), scene).receiveShadow = true;
  const caustic = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, 256, 256); x.strokeStyle = "rgba(170,240,255,.55)"; x.lineWidth = 3;
    const pts = []; for (let i = 0; i < 26; i++) pts.push([rnd() * 256, rnd() * 256]);
    for (const [px, py] of pts) for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { x.beginPath(); for (let a = 0; a <= 6.4; a += 0.8) { const r = 24 + Math.sin(a * 3 + px) * 7; x[a ? "lineTo" : "moveTo"](px + ox + Math.cos(a) * r, py + oy + Math.sin(a) * r); } x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 7); return t; })();
  const net = new THREE.Mesh(floor, new THREE.MeshBasicMaterial({ map: caustic, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false })); net.position.y = 0.03; scene.add(net);

  /* sun shafts */
  const rays = []; for (let k = 0; k < 7; k++) { const g = new THREE.CylinderGeometry(0.4, 2.2 + rnd() * 1.6, 30, 12, 1, true), m = new THREE.MeshBasicMaterial({ color: 0xbff8ff, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }); const r = new THREE.Mesh(g, m); r.position.set(-18 + k * 6 + rnd() * 3, 12, -8 - rnd() * 8); r.rotation.z = 0.28; scene.add(r); rays.push(r); }

  /* rocks around the edge, and a rock arch at the back */
  const rock = new THREE.DodecahedronGeometry(1, 1);
  { const p = rock.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 1 + 0.18 * Math.sin(v.x * 5) * Math.cos(v.y * 4 + v.z * 3); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } rock.computeVertexNormals(); }
  for (let k = 0; k < 46; k++) { const a = rnd() * 6.283, d = 10 + rnd() * 9, s = 0.5 + rnd() * 1.7; const r = mesh(rock, mat([0x6a829c, 0x7d6a96, 0x578c89][k % 3], { roughness: 0.85, flatShading: true, map: deeps.rockMap }), scene, Math.cos(a) * d, hill(Math.cos(a) * d, Math.sin(a) * d), Math.sin(a) * d, s, s * (0.55 + rnd() * 0.5), s); r.rotation.set(rnd() * 3, rnd() * 3, 0); }
  { const arch = mesh(new THREE.TorusGeometry(4.2, 1.25, 10, 22, Math.PI), mat(0x54658a, { roughness: 0.95, flatShading: true }), scene, -2, 0, -14); arch.rotation.y = 0.25; }

  /* corals: five shapes, each with its own material so it can bleach */
  const COL = [0xff4f8b, 0xff8a2a, 0xb14dff, 0xffd23f, 0x22d3b0, 0xff5f5f];
  function branch(g, m, x, y, z, len, rad, tiltX, tiltZ, depth) {
    const s = new THREE.Group(); s.position.set(x, y, z); s.rotation.set(tiltX, 0, tiltZ); g.add(s);
    mesh(new THREE.CylinderGeometry(rad * 0.65, rad, len, 7), m, s, 0, len / 2, 0);
    if (depth) for (const d of [-1, 1]) branch(s, m, 0, len * 0.9, 0, len * 0.72, rad * 0.66, (rnd() - 0.5) * 1.1, d * (0.45 + rnd() * 0.35), depth - 1);
    else mesh(SPH, m, s, 0, len, 0, rad * 1.1);
  }
  function coral(kind, col) {
    const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: C(col), roughness: 0.55, emissive: C(col), emissiveIntensity: 0.18 });
    if (kind === 0) for (let j = 0; j < 3; j++) branch(g, m, (j - 1) * 0.25, 0, (rnd() - 0.5) * 0.4, 0.55 + rnd() * 0.3, 0.14, (rnd() - 0.5) * 0.6, (j - 1) * 0.4, 2);
    else if (kind === 1) { const geo = new THREE.SphereGeometry(0.75, 28, 18), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 1 + 0.09 * Math.sin(v.x * 17 + Math.sin(v.y * 11) * 2) * Math.cos(v.z * 14); p.setXYZ(i, v.x * k, v.y * k * 0.75, v.z * k); } geo.computeVertexNormals(); mesh(geo, m, g, 0, 0.35, 0); }
    else if (kind === 2) { mesh(new THREE.CylinderGeometry(0.16, 0.34, 0.9, 10), m, g, 0, 0.45, 0); mesh(new THREE.CylinderGeometry(1.05, 0.55, 0.2, 18), m, g, 0, 0.98, 0); for (let j = 0; j < 14; j++) mesh(SPH, m, g, Math.cos(j * 2.4) * 0.8 * Math.sqrt(j / 14), 1.1, Math.sin(j * 2.4) * 0.8 * Math.sqrt(j / 14), 0.1); }
    else if (kind === 3) for (let j = 0; j < 5; j++) { const h = 0.6 + rnd() * 1.1, x = (rnd() - 0.5) * 0.9, z = (rnd() - 0.5) * 0.9; mesh(new THREE.CylinderGeometry(0.22, 0.14, h, 12, 1, true), m, g, x, h / 2, z).material.side = THREE.DoubleSide; const lip = mesh(new THREE.TorusGeometry(0.22, 0.06, 6, 14), m, g, x, h, z); lip.rotation.x = Math.PI / 2; }
    else { const fan = new THREE.Group(); g.add(fan); for (let j = -3; j <= 3; j++) branch(fan, m, 0, 0, 0, 0.75 - Math.abs(j) * 0.05, 0.07, 0, j * 0.3, 1); fan.rotation.y = rnd() * 3; }
    return { g, m, base: C(col), white: C(0xeef4f4) };
  }
  const corals = []; for (let k = 0; k < 46; k++) { const a = k * 2.399, d = 1.2 + Math.sqrt(k) * 1.35, x = Math.cos(a) * d, z = Math.sin(a) * d, c = coral(k % 5, COL[(k + Math.floor(k / 6)) % COL.length]); c.g.position.set(x, hill(x, z) - 0.05, z); c.g.rotation.y = rnd() * 6.3; c.size = 0.75 + rnd() * 0.55; c.now = 0; scene.add(c.g); corals.push(c); }

  /* algae: wavy ribbons that smother the reef as they multiply */
  const ribbon = new THREE.PlaneGeometry(0.24, 1.6, 1, 8); ribbon.translate(0, 0.8, 0);
  { const p = ribbon.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y / 2.1) + Math.sin(y * 5) * 0.12); p.setZ(i, Math.sin(y * 3) * 0.1); } ribbon.computeVertexNormals(); }
  const weed = [0x4fbf3a, 0x2f8f34, 0x8fcf2a].map((h) => mat(h, { side: THREE.DoubleSide, emissive: h, emissiveIntensity: 0.12 }));
  const algae = []; for (let k = 0; k < 50; k++) { const a = k * 2.399 + 1.2, d = 1 + Math.sqrt(k) * 1.38, x = Math.cos(a) * d, z = Math.sin(a) * d, g = new THREE.Group(); for (let j = 0; j < 5; j++) { const b = mesh(ribbon, weed[(k + j) % 3], g, (rnd() - 0.5) * 0.7, 0, (rnd() - 0.5) * 0.7, 1, 0.5 + rnd() * 0.8, 1); b.rotation.y = rnd() * 6.3; b.castShadow = false; } g.position.set(x, hill(x, z), z); g.now = 0; scene.add(g); algae.push(g); }

  /* swimmers. All face +X */
  const eye = (p, x, y, z, r) => { for (const s of [-1, 1]) { mesh(SPH, mat(0xffffff), p, x, y, z * s, r); mesh(SPH, mat(0x0b1020), p, x + r * 0.35, y, (z + r * 0.7) * s, r * 0.55); } };
  const fin = (p, m, x, y, z, sx, sy, sz = 0.05) => { const f = mesh(SPH, m, p, x, y, z, sx, sy, sz); return f; };
  function grazer(k) {
    const [body, stripe] = [[0xffc21f, 0x1f4fd8], [0x1fb6ff, 0x0b2a66], [0xff6a2a, 0xffffff]][k % 3], g = new THREE.Group(), bm = mat(body, { emissive: body, emissiveIntensity: 0.2, roughness: 0.22, metalness: 0.25, envMap: deeps.env }), sm = mat(stripe, { emissive: stripe, emissiveIntensity: 0.15 });
    mesh(FISH, bm, g, 0, 0, 0, 0.55, 0.36, 0.17); for (const x of [-0.14, 0.14]) mesh(SPH, sm, g, x, 0, 0, 0.055, 0.34 * Math.sqrt(1 - (x / 0.5) ** 2) + 0.006, 0.168);
    fin(g, sm, -0.05, 0.32, 0, 0.26, 0.11); fin(g, sm, -0.05, -0.3, 0, 0.18, 0.09); eye(g, 0.3, 0.07, 0.11, 0.065);
    const tail = new THREE.Group(); tail.position.x = -0.46; g.add(tail); const t = mesh(CONE, bm, tail, -0.14, 0, 0, 0.24, 0.3, 0.05); t.rotation.z = -Math.PI / 2; return { g, tail };
  }
  function shark() {
    const g = new THREE.Group(), top = mat(0x6f8fb8, { roughness: 0.25, metalness: 0.3, envMap: deeps.env, emissive: 0x1a2c48, emissiveIntensity: 0.4 }), belly = mat(0xeaf4ff, { roughness: 0.5 });
    mesh(FISH, top, g, 0, 0, 0, 1.45, 0.43, 0.38); mesh(FISH, belly, g, 0.06, -0.09, 0, 1.3, 0.36, 0.36); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) mesh(SPH, mat(0x26405e), g, 0.5 - k * 0.12, 0.02, s * 0.36, 0.014, 0.16, 0.012).rotation.z = 0.25; mesh(CONE, top, g, 1.35, 0.03, 0, 0.22, 0.6, 0.2).rotation.z = -Math.PI / 2;
    const d = mesh(CONE, top, g, -0.1, 0.55, 0, 0.36, 0.7, 0.06); d.rotation.z = 0.4; for (const s of [-1, 1]) { const f = mesh(CONE, top, g, 0.25, -0.18, s * 0.5, 0.22, 0.75, 0.05); f.rotation.set(s * 1.9, 0, 0.5); }
    eye(g, 0.95, 0.1, 0.24, 0.07);
    const tail = new THREE.Group(); tail.position.x = -1.2; g.add(tail); mesh(CONE, top, tail, -0.25, 0, 0, 0.17, 0.7, 0.12).rotation.z = Math.PI / 2; for (const s of [-1, 1]) { const f = mesh(CONE, top, tail, -0.62, s * 0.28, 0, 0.17, 0.66, 0.04); f.rotation.z = s > 0 ? 0.6 : Math.PI - 0.6; } return { g, tail };
  }
  const swim = (make, n, kind, r0, rr, y0, yy, sp) => Array.from({ length: n }, (_, k) => { const f = make(k); Object.assign(f, { kind, k, a: rnd() * 6.3, r: r0 + rnd() * rr, y: y0 + rnd() * yy, s: (sp + rnd() * sp * 0.6) * (k % 4 === 3 ? -1 : 1), on: 0, p: rnd() * 6.3 }); f.g.visible = false; scene.add(f.g); return f; });
  const grazers = swim(grazer, 25, "H", 2.5, 6, 1.3, 2.6, 0.3), sharks = swim(shark, 12, "P", 4.5, 3.5, 2.6, 1.8, 0.2);

  /* clownfish in an anemone, and a passing turtle: life that is always there */
  const anem = new THREE.Group(); anem.position.set(3.2, hill(3.2, 7), 7); scene.add(anem); const tent = [];
  for (let j = 0; j < 30; j++) { const s = new THREE.Group(); s.rotation.set((rnd() - 0.5) * 1.6, 0, (rnd() - 0.5) * 1.6); anem.add(s); mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.8, 6), mat(0xd86adf, { emissive: 0x8a2a9a, emissiveIntensity: 0.4 }), s, 0, 0.4, 0); mesh(SPH, mat(0xffe6ff, { emissive: 0xffaaff, emissiveIntensity: 0.5 }), s, 0, 0.82, 0, 0.09); tent.push(s); }
  const clown = grazer(2); clown.g.scale.setScalar(0.75); scene.add(clown.g);
  const turtle = new THREE.Group(), flips = []; scene.add(turtle); mesh(SPH, mat(0x3f8a4a, { flatShading: true }), turtle, 0, 0, 0, 1, 0.42, 0.8); mesh(SPH, mat(0xe8d79a), turtle, 0, -0.12, 0, 0.9, 0.3, 0.72); mesh(SPH, mat(0x9ccf6a), turtle, 1.2, 0.05, 0, 0.34, 0.28, 0.28); eye(turtle, 1.36, 0.14, 0.18, 0.06);
  for (const [x, z] of [[0.55, 0.9], [0.55, -0.9], [-0.7, 0.65], [-0.7, -0.65]]) { const f = new THREE.Group(); f.position.set(x, 0, z); turtle.add(f); mesh(SPH, mat(0x9ccf6a), f, 0, 0, Math.sign(z) * 0.3, x > 0 ? 0.3 : 0.2, 0.07, x > 0 ? 0.6 : 0.4); flips.push(f); }

  /* bubbles, plankton, and one-off splash particles */
  const dot = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); x.strokeStyle = "rgba(235,255,255,.95)"; x.lineWidth = 5; x.beginPath(); x.arc(32, 32, 26, 0, 7); x.stroke(); x.fillStyle = "rgba(255,255,255,.9)"; x.beginPath(); x.arc(23, 22, 6, 0, 7); x.fill(); return new THREE.CanvasTexture(c); })();
  const cloud = (n, size, op, spread, h) => { const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([(rnd() - 0.5) * spread, rnd() * h, (rnd() - 0.5) * spread], i * 3); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: dot, size, transparent: true, opacity: op, depthWrite: false })); scene.add(p); return p; };
  const bubbles = cloud(70, 0.35, 0.7, 24, 16), plankton = cloud(260, 0.08, 0.5, 34, 12);
  const pops = [];
  function splash(x, y, z, col, n = 14) { for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: col, transparent: true, depthWrite: false })); s.position.set(x, y, z); s.scale.setScalar(0.2 + rnd() * 0.35); scene.add(s); pops.push({ s, v: new THREE.Vector3((rnd() - 0.5) * 4, rnd() * 3.5, (rnd() - 0.5) * 4), a: 0 }); } }

  /* what the player just did, shown in the water */
  function react(sp, n) {
    if (n > 0) splash((rnd() - 0.5) * 6, sp === "A" ? 1 : sp === "H" ? 3 : 4.5, (rnd() - 0.5) * 4 + 3, { A: 0x8fff7a, H: 0xffd23f, P: 0x9fd0ff }[sp], 18);
    else { const list = sp === "H" ? grazers : sp === "P" ? sharks : null, f = list && [...list].reverse().find((f) => f.g.visible); if (f) splash(f.g.position.x, f.g.position.y, f.g.position.z, 0xffffff, 10); else splash(0, 1, 4, 0x8fff7a, 8); }
  }

  let yaw = 0, drag = null, W = 1, H = 1, tm = 0, murk = 0;
  const el = renderer.domElement;
  el.addEventListener("pointerdown", (e) => { drag = e.clientX; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", (e) => { if (drag !== null) { yaw += (e.clientX - drag) * 0.006; drag = e.clientX; } });
  ["pointerup", "pointercancel"].forEach((n) => el.addEventListener(n, () => (drag = null)));
  let covered = 0;
  function resize(bottomPanel = covered) {
    covered = bottomPanel; const r = stage.getBoundingClientRect(); W = r.width || 1; H = r.height || 1; renderer.setSize(W, H, false); camera.aspect = W / H; camera.fov = W < H ? 62 : 46;
    camera.setViewOffset(W, H, 0, Math.round(covered * 0.45), W, H); camera.updateProjectionMatrix(); // keep the reef above the control panel
  }
  new ResizeObserver(() => resize()).observe(stage); resize();

  const near = (v, to, dt, k = 2) => v + (to - v) * Math.min(1, dt * k);
  const murkFog = C(MURK.fog), clearFog = C(CLEAR.fog);
  /* p = populations, heat 0..1, shade on/off. instant = level just built */
  function frame(dt, p, { heat = 0, shade = false, quota = false } = {}, instant = false) {
    tm += dt;
    const nC = Math.round(p.C / 2.2), nA = Math.round(p.A / 2);
    corals.forEach((c, k) => { c.now = near(c.now, k < nC ? 1 : 0, instant ? 1 : dt, instant ? 1 : 2.5); c.g.visible = c.now > 0.03; const grow = c.size * (0.75 + p.C / 220); c.g.scale.setScalar(Math.max(0.01, c.now * grow)); const b = p.C < 95 ? Math.min(1, heat * 1.6 * (0.6 + 0.4 * ((k * 7) % 10) / 10)) : 0; c.m.color.copy(c.base).lerp(c.white, b); c.m.emissive.copy(c.m.color); c.m.emissiveIntensity = 0.18 * (1 - b); });
    algae.forEach((a, k) => { a.now = near(a.now, k < nA ? 1 : 0, instant ? 1 : dt, instant ? 1 : 2.5); a.visible = a.now > 0.03; a.scale.set(a.now, a.now * (0.7 + p.A / 160), a.now); a.rotation.z = Math.sin(tm * 1.4 + k) * 0.16; a.rotation.x = Math.cos(tm * 1.1 + k * 2) * 0.08; });
    const nH = p.H < 1 ? 0 : Math.max(1, Math.round(p.H / 4)), nP = p.P < 1 ? 0 : Math.max(1, Math.round(p.P / 8));
    for (const list of [grazers, sharks]) for (const f of list) {
      const want = f.k < (f.kind === "H" ? nH : nP); f.on = near(f.on, want ? 1 : 0, instant ? 1 : dt, instant ? 1 : 1.6); f.g.visible = f.on > 0.03; if (!f.g.visible) continue;
      f.a += dt * f.s; let y = f.y + Math.sin(tm * 0.8 + f.p) * 0.35, r = f.r, pitch = 0;
      if (f.kind === "H") { const dip = Math.max(0, Math.sin(tm * 0.55 + f.p * 3) - 0.55) / 0.45; y -= dip * (f.y - 1); pitch = -dip * 0.6; } // dive to graze
      else if (nH) { const d = Math.max(0, Math.sin(tm * 0.35 + f.p) - 0.6) / 0.4; y -= d * 1.8; r -= d * 2; pitch = -d * 0.3; } // lunge at the shoal
      const x = Math.cos(f.a) * r, z = Math.sin(f.a) * r; f.g.position.set(x, y + (1 - f.on) * 7, z); f.g.rotation.set(0, -f.a - (Math.PI / 2) * Math.sign(f.s), pitch); f.g.scale.setScalar((0.35 + 0.65 * f.on) * (f.kind === "H" ? 1.15 : 1));
      f.tail.rotation.y = Math.sin(tm * (f.kind === "H" ? 14 : 6) + f.p) * 0.45;
    }
    tent.forEach((s, i) => (s.position.x = Math.sin(tm * 1.6 + i) * 0.06)); anem.rotation.z = Math.sin(tm) * 0.05;
    clown.g.position.set(3.2 + Math.cos(tm * 1.3) * 0.9, anem.position.y + 1.1 + Math.sin(tm * 2.6) * 0.25, 7 + Math.sin(tm * 1.3) * 0.9); clown.g.rotation.y = -tm * 1.3 - Math.PI / 2; clown.tail.rotation.y = Math.sin(tm * 16) * 0.5;
    const ta = tm * 0.11; turtle.position.set(Math.cos(ta) * 12, 6.2 + Math.sin(tm * 0.6) * 0.5, Math.sin(ta) * 9 - 2); turtle.rotation.y = -ta - Math.PI / 2; flips.forEach((f, i) => (f.rotation.x = Math.sin(tm * 2 + (i > 1 ? 1.6 : 0)) * 0.55 * (i % 2 ? -1 : 1)));
    for (const [cl, v] of [[bubbles, 1.3], [plankton, 0.15]]) { const a = cl.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) + dt * v * (0.6 + (i % 5) * 0.2); if (y > (v > 1 ? 16 : 12)) y = 0; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(tm * 1.5 + i) * dt * 0.2); } a.needsUpdate = true; }
    for (let i = pops.length - 1; i >= 0; i--) { const q = pops[i]; q.a += dt; q.s.position.addScaledVector(q.v, dt); q.v.multiplyScalar(0.95); q.v.y += dt * 2; q.s.material.opacity = Math.max(0, 1 - q.a); if (q.a > 1) { scene.remove(q.s); q.s.material.dispose(); pops.splice(i, 1); } }
    caustic.offset.set(Math.sin(tm * 0.21) * 0.12, tm * 0.025); net.material.opacity = shade ? 0.05 : 0.14 + Math.sin(tm * 2) * 0.03;
    rays.forEach((r, k) => (r.material.opacity = (shade ? 0.012 : 0.05) * (1 + 0.6 * Math.sin(tm * 0.7 + k * 2))));
    murk = near(murk, Math.max(0, Math.min(1, (p.A - 30) / 55)), dt, 1); scene.fog.color.copy(clearFog).lerp(murkFog, murk); scene.fog.near = 24 - murk * 10;
    sun.intensity = shade ? 0.55 : 0.95;
    const sway = yaw + Math.sin(tm * 0.12) * 0.22, dist = W < H ? 19 : 21; camera.position.set(Math.sin(sway) * dist, 7.4 + Math.sin(tm * 0.3) * 0.3, Math.cos(sway) * dist); camera.lookAt(0, 2.7, 0);
    deeps.tick(tm);
    renderer.render(scene, camera);
  }
  return { frame, react, resize, el };
}
