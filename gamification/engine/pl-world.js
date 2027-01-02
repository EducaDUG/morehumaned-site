/* Shared world dressing for Play Lab 3D games: a real horizon (sky dome, fog, hills, trees or scenery) and an orbit camera with depth.
   landscape(THREE, scene, kind, opts) -> { tick(t) }      kinds: meadow, sunset, canyon, sea, night, cell
   orbit(THREE, camera, el, opts) -> ctl                   low tilted camera, drag to look around, ctl.moved tells taps from drags
   Engineering only: each game keeps its own rules, board and art. Nothing here is a flat view. */
import { decorate } from "./pl-decor.js?v=3";
import { relief } from "./pl-relief.js?v=3";

const KINDS = {
  meadow: { top: 0x4fa6ee, hor: 0xdcf1ff, ground: 0x62a64c, hill: [0x4f9a46, 0x3f8a46, 0x6aae52], fog: [70, 260], trees: 150, cloud: 0xffffff, sun: 0xfff2d8 },
  sunset: { top: 0x2c3f86, hor: 0xffb98a, ground: 0x2e4636, hill: [0x2b3a5a, 0x3a3a68, 0x24405a], fog: [60, 250], trees: 90, cloud: 0xffd2b0, sun: 0xffc890, pine: true },
  canyon: { top: 0x3f92e6, hor: 0xf0d3a6, ground: 0xb9783e, hill: [0xc4683e, 0xb5562f, 0xd9845a], fog: [90, 330], trees: 0, cloud: 0xffffff, mesa: true },
  sea: { top: 0x3f9ae6, hor: 0xd4eefd, ground: 0x1b86bd, hill: [0x4f9a46, 0x6f7f8a, 0x3f8a46], fog: [80, 300], trees: 0, cloud: 0xffffff, water: true },
  night: { top: 0x050818, hor: 0x2c2a5e, ground: 0x15122a, hill: [0x2a2450, 0x2e2850, 0x453a6a], fog: [50, 220], trees: 0, cloud: 0x6a68a0, stars: true, ruins: true },
  cell: { top: 0x2a0a22, hor: 0x8a2c5a, ground: 0x4a1632, hill: [0x7a2a52, 0x6a1f48, 0x8e3460], fog: [80, 250], trees: 0, cloud: 0xff9ab8, cells: true }
};

function rng(seed) { let s = seed >>> 0 || 7; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export function landscape(THREE, scene, kind = "meadow", { y = -0.1, inner = 30, seed = 5, far = 700, center = [0, 0], travel = false } = {}) {
  const K = KINDS[kind] || KINDS.meadow, R = rng(seed), grp = new THREE.Group(); grp.position.set(center[0], 0, center[1]); scene.add(grp);
  scene.background = new THREE.Color(K.hor); scene.fog = new THREE.Fog(K.hor, K.fog[0], K.fog[1]);
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: true, ...o });
  const stony = (c) => relief(THREE, std(c), { scale: 0.05, bump: 0.6, shade: 0.5 });
  if (kind === "sunset" || kind === "canyon") { const low = new THREE.DirectionalLight(0xff9a4a, kind === "sunset" ? 0.38 : 0.24); low.position.set(-60, 14, 18); grp.add(low, low.target); }
  /* sky dome: horizon colour near the ground, deeper colour overhead */
  const dome = new THREE.Mesh(new THREE.SphereGeometry(520, 24, 14), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(K.top) }, hor: { value: new THREE.Color(K.hor) } },
    vertexShader: "varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "uniform vec3 top; uniform vec3 hor; varying float h; void main(){ gl_FragColor = vec4(mix(hor, top, smoothstep(0.0, 0.55, h)), 1.0); }" }));
  dome.renderOrder = -10; grp.add(dome);
  /* games that output sRGB need linear material colours, or the scenery looks washed out: fix once, on the first frame */
  let deep = false; dome.onBeforeRender = (renderer) => { if (deep) return; deep = true; if (renderer.outputEncoding !== THREE.sRGBEncoding) return; const seen = new Set(); grp.traverse((o) => { const m = o.material; if (!m || seen.has(m) || !m.color) return; seen.add(m); m.color.convertSRGBToLinear(); if (m.emissive) m.emissive.convertSRGBToLinear(); }); };
  /* ground that melts into the fog */
  const ground = new THREE.Mesh(new THREE.CircleGeometry(480, 48), new THREE.MeshStandardMaterial({ color: K.ground, roughness: K.water ? 0.25 : 1, metalness: K.water ? 0.25 : 0 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = y; ground.receiveShadow = true; grp.add(ground);
  /* hills (or mesas) ringed around the play area, close ones low, far ones tall.
     travel: true is for games that move across the land and carry this group with the camera: only sky, ground and clouds are built,
     and the game fixes its own scenery in the world, so mountains can be reached and passed */
  const place = (d0, d1, n, fn) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + R() * 0.4, d = d0 + R() * (d1 - d0); fn(Math.cos(a) * d, Math.sin(a) * d, i); } };
  if (travel) { /* scenery belongs to the game */ } else if (K.mesa) {
    place(Math.max(100, inner * 2.2), 230, 22, (x, z, i) => { const h = 14 + R() * 30, r = 8 + R() * 14, m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.75, r, h, 7), stony(K.hill[i % 3])); m.position.set(x, y + h / 2 - 1, z); m.rotation.y = R() * 3; grp.add(m);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.78, r * 0.78, 2.4, 7), stony(0xe0b078)); cap.position.set(x, y + h - 0.2, z); cap.rotation.y = m.rotation.y; grp.add(cap); });
    place(inner + 25, 90, 30, (x, z, i) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(2 + R() * 3.5), stony(K.hill[i % 3])); m.position.set(x, y + 0.8, z); m.scale.y = 0.6; m.rotation.set(R() * 3, R() * 3, 0); grp.add(m); });
  } else {
    place(Math.max(120, inner * 2.6), 260, 22, (x, z, i) => { const r = 26 + R() * 44, m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), stony(K.hill[i % 3])); m.scale.set(r, r * (0.35 + R() * 0.4), r * 0.9); m.position.set(x, y - 2, z); m.rotation.y = R() * 3; grp.add(m); });
    if (kind === "sea") place(Math.max(150, inner * 3), 260, 8, (x, z, i) => { const h = 16 + R() * 26, m = new THREE.Mesh(new THREE.ConeGeometry(18 + R() * 12, h, 7), stony(i % 2 ? 0x6f7f8a : 0x4f8a46)); m.position.set(x, y + h / 2 - 1, z); grp.add(m); });
    place(inner + 22, 100, 14, (x, z, i) => { const r = 6 + R() * 10, m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), stony(K.hill[i % 3])); m.scale.set(r, r * (0.2 + R() * 0.25), r); m.position.set(x, y - 0.4, z); grp.add(m); });
  }
  /* trees: instanced trunks + two foliage shapes */
  if (K.trees && !travel) {
    const n = K.trees, tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.4, 2.2, 6), std(0x6b4a2a), n), co = new THREE.InstancedMesh(new THREE.ConeGeometry(1.7, 4.2, 7), std(K.pine ? 0x1f5a45 : 0x2f7a3e), n), ba = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.9, 0), std(0x4f9a3e), n), d = new THREE.Object3D();
    let k = 0; place(inner + 6, 170, n, (x, z) => { const s = 0.8 + R() * 1.3, ball = R() < 0.45 && !K.pine; d.position.set(x, y + 1.1 * s, z); d.scale.set(s, s, s); d.rotation.set(0, 0, 0); d.updateMatrix(); tr.setMatrixAt(k, d.matrix);
      d.position.set(x, y + (ball ? 3.6 : 4.0) * s, z); d.scale.set(ball ? 0.01 : s, ball ? 0.01 : s, ball ? 0.01 : s); d.updateMatrix(); co.setMatrixAt(k, d.matrix);
      d.position.set(x, y + 3.9 * s, z); const bs = ball ? s : 0.01; d.scale.set(bs, bs, bs); d.updateMatrix(); ba.setMatrixAt(k, d.matrix); k++; });
    [tr, co, ba].forEach((m) => { m.castShadow = false; m.receiveShadow = false; grp.add(m); });
  }
  /* clouds that drift */
  const clouds = []; const cm = new THREE.MeshBasicMaterial({ color: K.cloud, transparent: true, opacity: 0.85, fog: false });
  for (let i = 0; i < 9; i++) { const c = new THREE.Group(), s = 8 + R() * 10; for (let j = 0; j < 4; j++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), cm); b.scale.set(s * (0.7 + R() * 0.5), s * 0.34, s * 0.5); b.position.set((j - 1.5) * s * 0.8, R() * 2, R() * 3); c.add(b); } c.position.set((R() - 0.5) * 420, 70 + R() * 50, -60 - R() * 280); c.rotation.y = R() * 3; c.userData.v = 1 + R() * 2; grp.add(c); clouds.push(c); }
  /* stars and a moon for night skies */
  if (K.stars) {
    const n = 500, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = R() * 6.2832, e = 0.12 + R() * 1.4, r = 480; pos[i * 3] = Math.cos(a) * Math.cos(e) * r; pos[i * 3 + 1] = Math.sin(e) * r; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); const st = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, fog: false })); grp.add(st);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(22, 20, 14), new THREE.MeshBasicMaterial({ color: 0xf2f0dc, fog: false })); moon.position.set(-190, 210, -380); grp.add(moon);
  }
  /* ruined temple columns around a night scene */
  if (K.ruins && !travel) place(inner + 8, 70, 16, (x, z, i) => { const h = 6 + R() * 9, c = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, h, 8), std(0x8a80a8)); c.position.set(x, y + h / 2, z); c.rotation.z = (R() - 0.5) * 0.12; grp.add(c); const cap = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.8, 3.2), std(0x9a90b8)); cap.position.set(x, y + h + 0.3, z); grp.add(cap); });
  /* villages, balloons, boats, lanterns and wildlife around the edge */
  const charm = travel ? () => {} : decorate(THREE, grp, kind, { inner, y, rand: R });
  /* drifting red cells and spores inside the body */
  let cells = null;
  if (K.cells) { const n = 70, tor = new THREE.InstancedMesh(new THREE.TorusGeometry(1, 0.5, 8, 14), new THREE.MeshStandardMaterial({ color: 0xd22a48, roughness: 0.5, emissive: 0x501020 }), n), d = new THREE.Object3D(); cells = { m: tor, d, p: [] };
    for (let i = 0; i < n; i++) { const a = R() * 6.2832, r = inner + 30 + R() * 110; cells.p.push({ x: Math.cos(a) * r, y: 3 + R() * 22, z: Math.sin(a) * r, s: 1.2 + R() * 2.4, sp: 0.2 + R() * 0.6, ph: R() * 6 }); } grp.add(tor); }
  return { grp, setSky(top, hor) { dome.material.uniforms.top.value.set(top); dome.material.uniforms.hor.value.set(hor); scene.background.set(hor); scene.fog.color.set(hor); }, tick(t) {
    charm(t);
    clouds.forEach((c) => { c.position.x += 0.02 * c.userData.v; if (c.position.x > 260) c.position.x = -260; });
    if (cells) { cells.p.forEach((p, i) => { cells.d.position.set(p.x + Math.sin(t * p.sp + p.ph) * 4, p.y + Math.sin(t * p.sp * 1.3 + p.ph) * 3, p.z); cells.d.scale.setScalar(p.s); cells.d.rotation.set(t * p.sp, t * p.sp * 0.7 + p.ph, 0); cells.d.updateMatrix(); cells.m.setMatrixAt(i, cells.d.matrix); }); cells.m.instanceMatrix.needsUpdate = true; }
  } };
}

/* Orbit camera: look-at target, distance, yaw and pitch. Drag to turn, wheel or pinch to zoom. ctl.moved is true after a drag, so games ignore that pointerup as a tap. */
export function orbit(THREE, camera, el, { target = [0, 0, 0], dist = 30, yaw = 0, pitch = 0.6, pmin = 0.16, pmax = 1.25, dmin = 8, dmax = 160, ymax = 1.3, drift = 0.04, drag = true } = {}) {
  camera.far = 900; camera.near = Math.min(camera.near, 0.3); camera.updateProjectionMatrix();
  const c = { target: new THREE.Vector3(...target), dist, yaw, pitch, moved: false, dragging: false, ymax, base: yaw, goal: null, idle: 0 }, ptrs = new Map(); let t0 = 0, pinch = 0;
  const dn = (e) => { ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY }); if (ptrs.size === 1) c.moved = false; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); c.moved = true; } c.idle = 0; };
  const mv = (e) => { const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; c.idle = 0;
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) c.dist = Math.max(dmin, Math.min(dmax, c.dist * (pinch / d))); pinch = d; return; }
    if (!c.moved && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 9) return; c.moved = true; c.dragging = true; c.yaw = Math.max(c.base - c.ymax, Math.min(c.base + c.ymax, c.yaw - dx * 0.006)); c.pitch = Math.max(pmin, Math.min(pmax, c.pitch + dy * 0.004)); };
  const up = (e) => { ptrs.delete(e.pointerId); pinch = 0; if (!ptrs.size) c.dragging = false; };
  if (drag) { el.addEventListener("pointerdown", dn); el.addEventListener("pointermove", mv); ["pointerup", "pointercancel", "pointerleave"].forEach((n) => el.addEventListener(n, up)); }
  if (drag) el.addEventListener("wheel", (e) => { e.preventDefault(); c.dist = Math.max(dmin, Math.min(dmax, c.dist * (1 + e.deltaY * 0.0012))); }, { passive: false });
  c.apply = (dt = 0.016) => { c.idle += dt; const sway = c.idle > 2.5 ? Math.sin(performance.now() / 5200) * drift : 0, yw = c.yaw + sway, cp = Math.cos(c.pitch);
    camera.position.set(c.target.x + Math.sin(yw) * cp * c.dist, c.target.y + Math.sin(c.pitch) * c.dist, c.target.z + Math.cos(yw) * cp * c.dist); camera.lookAt(c.target); };
  c.set = (o) => { Object.assign(c, o); if (o.yaw !== undefined) c.base = o.yaw; };
  return c;
}
