/* Dune Tram: a red canyon of clay and rock, giant succulents, a brass tram driven by a blue beetle, and a town that
   wakes under the stars. Real lights, shadows, textured rock and reflective brass. Drawing only; sim.js holds the rules. */
import { grain, softShadows, reflections, glow } from "../../engine/pl-detail.js?v=3";
import { mirrorWater, ripples } from "../../engine/pl-water.js?v=3";
import { rimLight } from "../../engine/pl-relief.js?v=4";

export function world(S, { shadows = true } = {}) {
  const { THREE, scene, renderer } = S;
  let root = new THREE.Group(); scene.add(root);
  let anim = [];
  const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const env = reflections(THREE, renderer, { top: 0x7fa8e0, hor: 0xffd7a0, floor: 0x7a3a22, lamp: 0xfff0d0 });
  if (shadows) softShadows(THREE, renderer, S.sun, 20, 1024);

  const rockT = grain(THREE, "rock", { repeat: [2, 2] }), clayT = grain(THREE, "ground", { repeat: [1, 1] }), sandT = grain(THREE, "ground", { repeat: [24, 120], seed: 9 }), woodT = grain(THREE, "wood");
  const cache = new Map();
  const std = (color, o = {}) => { const k = color + "|" + Object.entries(o).map(([a, b]) => a + (b && b.uuid ? b.uuid : b)).join(); if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o })); return cache.get(k); };
  const clay = (c) => std(c, { map: clayT, bumpMap: clayT, bumpScale: 0.03, roughness: 0.9 });
  const rock = (c) => std(c, { map: rockT, bumpMap: rockT, bumpScale: 0.18, roughness: 0.95, flatShading: true });
  const brass = std(0xd9a441, { metalness: 0.92, roughness: 0.25, envMap: env });
  const copper = std(0xb8683a, { metalness: 0.85, roughness: 0.38, envMap: env });
  const iron = std(0x3a2a24, { metalness: 0.6, roughness: 0.55, envMap: env });
  const glass = new THREE.MeshStandardMaterial({ color: 0xbfe8ff, metalness: 0.2, roughness: 0.06, envMap: env, transparent: true, opacity: 0.28, depthWrite: false });
  const shine = (c, i = 1) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.5 });

  const mesh = (p, geo, mat, x = 0, y = 0, z = 0, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast && !mat.transparent; m.receiveShadow = !mat.transparent; p.add(m); return m; };
  const group = (p = root, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const ball = (r, s = 20) => new THREE.SphereGeometry(r, s, Math.round(s * 0.7));
  const cyl = (a, b, h, s = 16, open = false) => new THREE.CylinderGeometry(a, b, h, s, 1, open);
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const tube = (pts, r, n = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, r, 10);

  /* ---------- sky with sun, stars and a day that turns to night ---------- */
  const skyU = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, sun: { value: new THREE.Vector3(-0.5, 0.25, -0.8).normalize() }, stars: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader: "uniform vec3 top,low,sunC,sun;uniform float stars;varying vec3 p;float h(vec3 q){return fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);}void main(){vec3 d=normalize(p);vec3 c=mix(low,top,smoothstep(0.0,0.55,d.y));float s=max(dot(d,sun),0.0);c+=sunC*(step(0.9988,s)+pow(s,60.0)*0.55+pow(s,6.0)*0.18);float cl=sin(d.x*9.0+sin(d.z*7.0)*2.0)*sin(d.y*38.0+d.x*4.0);c=mix(c,low*1.12,smoothstep(0.45,1.0,cl)*0.35*smoothstep(0.03,0.15,d.y)*(1.0-smoothstep(0.25,0.45,d.y))*(1.0-stars));vec3 q=floor(d*120.0);c+=vec3(step(0.9965,h(q))*stars*smoothstep(0.05,0.2,d.y));gl_FragColor=vec4(c,1.0);}" }));
  sky.renderOrder = -10; scene.add(sky); scene.fog = new THREE.Fog(0xf0c090, 40, 150); scene.background = new THREE.Color(0xf0c090);
  const MOODS = {
    sunrise: { top: 0x5a86c8, low: 0xffc890, sunC: 0xffd090, sun: 1.05, sunColor: 0xffc48a, hemi: 0.6, h1: 0xffe0c8, h2: 0x8a4a34, fog: 0xe8a880, dir: [-0.6, 0.28, -0.75], stars: 0 },
    noon: { top: 0x2f7fd8, low: 0xcfe6f4, sunC: 0xfff4d0, sun: 0.95, sunColor: 0xfff2dc, hemi: 0.5, h1: 0xeaf4ff, h2: 0xa0603a, fog: 0xd8c0a8, dir: [-0.25, 0.8, -0.55], stars: 0 },
    golden: { top: 0x4a5aa8, low: 0xff9a58, sunC: 0xffb050, sun: 1.3, sunColor: 0xff9e50, hemi: 0.55, h1: 0xbcc4ff, h2: 0x8a3a28, fog: 0xd87a58, dir: [-0.72, 0.16, -0.68], stars: 0.15 },
    night: { top: 0x0b0e34, low: 0x3a2a6a, sunC: 0x9ab0ff, sun: 0.6, sunColor: 0x9ab4ff, hemi: 0.58, h1: 0x8a90ff, h2: 0x381c30, fog: 0x2a1e4e, dir: [0.4, 0.5, -0.75], stars: 1 },
  };
  let now = null, goal = MOODS.sunrise, sunDir = new THREE.Vector3(...goal.dir);
  const tmp = new THREE.Color(), tv = new THREE.Vector3();
  function mood(name, instant) { goal = MOODS[name]; if (instant || !now) { now = name; blend(1); } now = name; }
  function blend(k) {
    const m = goal;
    for (const [c, v] of [[skyU.top.value, m.top], [skyU.low.value, m.low], [skyU.sunC.value, m.sunC], [S.sun.color, m.sunColor], [S.hemi.color, m.h1], [S.hemi.groundColor, m.h2], [scene.fog.color, m.fog], [scene.background, m.fog]]) c.lerp(tmp.set(v), k);
    S.sun.intensity += (m.sun - S.sun.intensity) * k; S.hemi.intensity += (m.hemi - S.hemi.intensity) * k; skyU.stars.value += (m.stars - skyU.stars.value) * k; sunDir.lerp(tv.set(...m.dir), k).normalize(); skyU.sun.value.copy(sunDir);
  }

  /* ---------- canyon: sand floor, banded cliffs with broken ledges, distant mesas ---------- */
  const cliffGeo = (() => { const g = new THREE.CylinderGeometry(0.72, 1, 1, 11, 7).toNonIndexed(), p = g.attributes.position, col = [], c = new THREE.Color(), bands = [0x8a2c1c, 0xb4462a, 0xcf6a38, 0x9a3a28, 0xe08a4e, 0xa84430, 0x7a2a22];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), j = 1 + (rnd(Math.round(a * 5) * 3.1 + Math.round(y * 7)) - 0.5) * 0.34; p.setX(i, x * j); p.setZ(i, z * j); c.set(bands[Math.max(0, Math.min(6, Math.floor((y + 0.5) * 7)))]); col.push(c.r, c.g, c.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; })();
  const cliffMat = new THREE.MeshStandardMaterial({ vertexColors: true, map: rockT, bumpMap: rockT, bumpScale: 0.35, roughness: 0.96, flatShading: true });
  function canyon(z0, z1, { floor = 0xc9814a, wall = 12 } = {}) {
    const len = z0 - z1 + 60, n = Math.ceil(len / 5) * 2, o = new THREE.Object3D();
    const im = new THREE.InstancedMesh(cliffGeo, cliffMat, n * 2), pebbles = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), rock(0xb4603a), Math.ceil(len * 1.4));
    let k = 0;
    for (let i = 0; i < n; i++) for (const row of [0, 1]) { const s = i % 2 ? 1 : -1, z = z0 + 30 - Math.floor(i / 2) * 5 - rnd(i) * 3, r = 3 + rnd(i + row * 50) * 3, h = (row ? 14 : 6) + rnd(i + 7 + row) * (row ? 14 : 7);
      o.position.set(s * (wall + row * 9 + rnd(i + 3) * 4), h / 2 - 1.5, z - row * 2.5); o.scale.set(r, h, r * (0.9 + rnd(i + 5) * 0.5)); o.rotation.set(0, rnd(i + row) * 6, 0); o.updateMatrix(); im.setMatrixAt(k++, o.matrix); }
    im.castShadow = false; im.receiveShadow = true; root.add(im);
    for (let i = 0; i < pebbles.count; i++) { const s = rnd(i + 2) > 0.5 ? 1 : -1, r = 0.08 + rnd(i + 11) ** 3 * 0.9; o.position.set(s * (4.6 + rnd(i) * (wall - 6)), r * 0.4 - 0.25, z0 + 20 - rnd(i + 4) * len); o.scale.set(r * 1.3, r * 0.8, r); o.rotation.set(rnd(i) * 3, rnd(i + 1) * 6, 0); o.updateMatrix(); pebbles.setMatrixAt(i, o.matrix); }
    pebbles.receiveShadow = true; root.add(pebbles);
    mesh(root, new THREE.PlaneGeometry(140, len + 80), std(floor, { map: sandT, bumpMap: sandT, bumpScale: 0.05, roughness: 1 }), 0, -0.3, (z0 + z1) / 2, false).rotation.x = -Math.PI / 2;
    for (let i = 0; i < len / 4.5; i++) { const s = i % 2 ? 1 : -1; succulent(s * (5 + rnd(i + 31) * 4.5), -0.25, z0 + 8 - i * 4.5 - rnd(i) * 2, 0.5 + rnd(i + 8) * (i % 7 === 0 ? 2.2 : 0.8), i); }
    for (let i = 0; i < 12; i++) mesh(root, cliffGeo, cliffMat, (rnd(i + 60) - 0.5) * 120, 8, z1 - 55 - rnd(i + 61) * 40, false).scale.set(8 + rnd(i) * 8, 18 + rnd(i + 1) * 18, 8);
  }

  /* ---------- succulents: rosettes of plump leaves, some in flower, and columns ---------- */
  const leafGeo = (() => { const g = new THREE.SphereGeometry(0.5, 10, 8); g.scale(0.44, 0.24, 1.25); g.translate(0, 0, 0.55); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), t = Math.max(0, z - 0.6); p.setX(i, p.getX(i) * (1 - t * 0.75)); p.setY(i, p.getY(i) + z * z * 0.18); } g.computeVertexNormals(); return g; })();
  function succulent(x, y, z, s = 1, seed = 0, parent = root) {
    const g = group(parent, x, y, z); g.scale.setScalar(s);
    const leafC = [0x6fae72, 0x7cc0a0, 0x9ab86a, 0x5aa890, 0xa8c48a][seed % 5], tip = [0xd8607a, 0xe8824a, 0xb05aa0][seed % 3];
    if (seed % 7 === 3) { const m = clay(leafC); for (const [dx, h, r] of [[0, 2.6, 0.34], [0.55, 1.5, 0.24], [-0.5, 1.9, 0.26]]) { mesh(g, cyl(r, r * 1.08, h, 12), m, dx, h / 2, 0); mesh(g, ball(r, 14), m, dx, h, 0); mesh(g, ball(r * 0.4, 8), shine(tip, 0.18), dx, h + r, 0); } return g; }
    for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 8 - ring; i++) { const a = (i / (8 - ring)) * Math.PI * 2 + ring * 0.5; const l = mesh(g, leafGeo, clay(ring === 2 ? tip : leafC), 0, 0.12 + ring * 0.16, 0); l.rotation.order = "YXZ"; l.rotation.set(-0.28 - ring * 0.42, a, 0); l.scale.setScalar(1 - ring * 0.24); }
    if (seed % 5 === 1) { mesh(g, cyl(0.04, 0.06, 1.1, 8), clay(0xa8c46a), 0, 0.9, 0); for (let i = 0; i < 6; i++) mesh(g, ball(0.13, 8), shine(0xffb84a, 0.25), Math.cos(i) * 0.25, 1.45 + Math.sin(i * 2) * 0.14, Math.sin(i) * 0.25); }
    return g;
  }

  /* ---------- the track ---------- */
  function track(z0, z1, xs = [0]) {
    const len = z0 - z1, o = new THREE.Object3D();
    for (const x of xs) { for (const s of [-1, 1]) mesh(root, box(0.1, 0.14, len), iron, x + s * 0.72, -0.08, (z0 + z1) / 2, false);
      const im = new THREE.InstancedMesh(box(1.95, 0.1, 0.34), std(0x8a5a34, { map: woodT, roughness: 0.9 }), Math.ceil(len / 1.1)); for (let i = 0; i < im.count; i++) { o.position.set(x, -0.2, z0 - i * 1.1); o.rotation.y = (rnd(i + x) - 0.5) * 0.06; o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.receiveShadow = true; root.add(im); }
  }

  /* ---------- characters ---------- */
  function beetle(parent, color = 0x2f5fc8, s = 1) {
    const g = group(parent); g.scale.setScalar(s);
    const shellM = std(color, { metalness: 0.45, roughness: 0.28, envMap: env }), dark = std(0x1a1c3a, { roughness: 0.6 });
    const shell = mesh(g, ball(0.5, 26), shellM, 0, 0.55, 0); shell.scale.set(1, 1.05, 0.92);
    mesh(shell, box(0.025, 0.04, 0.9), dark, 0, 0.49, 0); for (const x of [-0.22, 0.22]) mesh(shell, new THREE.TorusGeometry(0.17, 0.018, 6, 20, 2.4), std(0x7aa0ff, { metalness: 0.4, roughness: 0.3, envMap: env }), x, 0.05, 0.47).rotation.z = 0.4;
    const head = group(g, 0, 1.14, -0.08); mesh(head, ball(0.29, 22), std(0x283a80, { roughness: 0.45 }), 0, 0, 0);
    for (const x of [-0.12, 0.12]) { mesh(head, ball(0.085, 12), std(0xffffff, { roughness: 0.2 }), x, 0.04, -0.23); mesh(head, ball(0.045, 10), dark, x, 0.04, -0.3); }
    const feelers = [-1, 1].map((k) => { const a = group(head, k * 0.12, 0.22, 0); mesh(a, cyl(0.022, 0.03, 0.34, 6), dark, 0, 0.17, 0); const b = group(a, 0, 0.34, 0); mesh(b, cyl(0.018, 0.022, 0.28, 6), dark, 0, 0.14, 0); mesh(b, ball(0.07, 10), shellM, 0, 0.3, 0); a.rotation.z = -k * 0.5; return [a, b, k]; });
    const arms = [-1, 1].map((k) => { const a = group(g, k * 0.42, 0.72, -0.1); mesh(a, cyl(0.07, 0.08, 0.5, 8), dark, 0, 0, -0.22).rotation.x = Math.PI / 2.3; mesh(a, ball(0.1, 10), dark, 0, -0.07, -0.46); return a; });
    rimLight(THREE, g, 0xffb45a, 0.7);
    return { g, head, pose(t, { lean = 0, idle = false } = {}) { g.rotation.z = lean; head.rotation.y = idle ? Math.sin(t * 0.8) * 0.35 : -lean * 1.5; feelers.forEach(([a, b, k]) => { a.rotation.x = Math.sin(t * 5 + k) * 0.12 + 0.15; b.rotation.x = Math.sin(t * 5 + k - 0.9) * 0.28; }); arms.forEach((a, i) => (a.rotation.y = (i ? -1 : 1) * 0.12 + lean)); } };
  }
  function lizard(parent, x, y, z) {
    const g = group(parent, x, y, z), m = clay(0x8ac84a), dark = std(0x1a2a10);
    const body = mesh(g, new THREE.TorusGeometry(0.2, 0.085, 10, 20, 4.9), m, 0, 0.1, 0); body.rotation.x = -Math.PI / 2;
    const head = group(g, 0.2, 0.17, 0.02); mesh(head, ball(0.12, 14), m).scale.set(1, 0.85, 1.25); for (const k of [-1, 1]) { mesh(head, ball(0.045, 8), std(0xffd84a), k * 0.07, 0.07, 0.04); mesh(head, ball(0.022, 6), dark, k * 0.078, 0.08, 0.07); }
    const bits = [...Array(28)].map((_, i) => mesh(g, box(0.07, 0.01, 0.05), shine([0xffd23f, 0xff6f91, 0x5ad8ff, 0xffffff][i % 4], 0.4), 0, -9, 0, false));
    let at = -9;
    return { hic(t) { at = t; }, tick(t) { const a = t - at; head.position.y = 0.17 + (a < 0.3 ? Math.sin((a / 0.3) * Math.PI) * 0.16 : Math.sin(t * 2) * 0.008); bits.forEach((b, i) => { if (a > 1.6) return (b.visible = false); b.visible = true; const s = rnd(i) * 6.3, v = 0.4 + rnd(i + 1) * 1.3; b.position.set(0.2 + Math.cos(s) * v * a, 0.3 + (1.4 + rnd(i + 2) * 1.8) * a - 2.4 * a * a, Math.sin(s) * v * a); b.rotation.set(t * 7 + i, t * 5, i); }); } };
  }

  /* ---------- the brass tram, with its glass water tank and folding shade sail ---------- */
  function tram() {
    const g = group(scene), body = group(g);
    const deck = mesh(body, box(1.7, 0.16, 2.5), std(0x9a6238, { map: woodT, roughness: 0.7 }), 0, 0.42, 0);
    for (const x of [-0.86, 0.86]) { mesh(body, box(0.09, 0.42, 2.5), copper, x, 0.62, 0); mesh(body, cyl(0.055, 0.055, 2.55, 10), brass, x, 0.88, 0).rotation.x = Math.PI / 2; for (let i = -4; i <= 4; i++) mesh(body, ball(0.04, 8), brass, x * 1.06, 0.62, i * 0.27); }
    mesh(body, box(1.8, 0.5, 0.12), copper, 0, 0.66, -1.24); mesh(body, new THREE.TorusGeometry(0.2, 0.05, 8, 22), brass, 0, 0.72, -1.32); const lamp = mesh(body, ball(0.15, 14), shine(0xffe2a0, 1), 0, 0.72, -1.34); const halo = glow(THREE, 0xffd080, 2.2, 0.5); halo.position.set(0, 0.72, -1.5); body.add(halo);
    const wheels = []; for (const x of [-0.72, 0.72]) for (const z of [-0.8, 0.8]) { const w = group(body, x, 0.24, z); w.rotation.z = Math.PI / 2; const spin = group(w); mesh(spin, cyl(0.31, 0.31, 0.14, 22), iron); mesh(spin, cyl(0.2, 0.2, 0.17, 18), brass); for (let i = 0; i < 3; i++) mesh(spin, box(0.06, 0.19, 0.5), copper).rotation.y = i * 1.05; wheels.push(spin); }
    mesh(body, new THREE.TorusGeometry(0.28, 0.045, 8, 24), brass, 0, 1.12, -0.72).rotation.x = -0.6; mesh(body, cyl(0.05, 0.05, 0.62, 8), brass, 0, 0.8, -0.72);
    const driver = beetle(body); driver.g.position.set(0, 0.5, -0.2);
    const tank = group(body, -0.5, 0.52, 0.85); mesh(tank, cyl(0.3, 0.3, 0.82, 20), glass, 0, 0.41, 0); const water = mesh(tank, cyl(0.27, 0.27, 0.8, 18), std(0x2ea8ee, { emissive: 0x0a4a80, roughness: 0.15, metalness: 0.2, envMap: env }), 0, 0.4, 0, false); for (const y of [0, 0.83]) mesh(tank, cyl(0.33, 0.33, 0.07, 20), brass, 0, y, 0);
    const liz = lizard(body, 0.52, 0.86, 0.75); mesh(body, cyl(0.24, 0.27, 0.34, 18), copper, 0.52, 0.66, 0.75);
    const sail = group(body, 0, 0, 0.15); for (const x of [-0.92, 0.92]) mesh(sail, cyl(0.04, 0.05, 2.5, 8), brass, x, 1.7, 0.95);
    const cloth = new THREE.PlaneGeometry(2.1, 1.9, 14, 10); cloth.rotateX(-Math.PI / 2); const clothM = new THREE.MeshStandardMaterial({ color: 0xf4e4c0, side: THREE.DoubleSide, roughness: 0.95 });
    const roof = group(sail, 0, 2.9, 0.1), fabric = mesh(roof, cloth, clothM, 0, 0, 0, false); fabric.castShadow = true; roof.visible = false;
    const base = cloth.attributes.position.array.slice();
    { const p = cloth.attributes.position, col = [], c = new THREE.Color(); for (let i = 0; i < p.count; i++) { c.set(Math.round((p.getX(i) + 1.05) / 0.15) % 4 < 2 ? 0xffffff : 0xf0703a); col.push(c.r, c.g, c.b); } cloth.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); clothM.vertexColors = true; }
    let level = 0.8, dist = 0;
    return { g, driver, lizard: liz,
      tank(k) { level = Math.max(0.02, Math.min(1, k)); },
      pose(t, { speed = 0, lean = 0, shade = 0, idle = false } = {}) {
        dist += speed * 0.016; wheels.forEach((w) => (w.rotation.y = dist * 3));
        body.position.y = speed ? Math.sin(t * 17) * 0.012 : 0; body.rotation.z = lean * 0.4; driver.pose(t, { lean, idle });
        water.scale.y += (level - water.scale.y) * 0.1; water.position.y = 0.4 * water.scale.y + 0.02;
        roof.visible = shade > 0.02; roof.scale.set(1, 1, Math.max(0.05, shade));
        if (roof.visible) { const p = cloth.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; p.setY(i, Math.cos(x * 1.3) * 0.22 + Math.sin(t * 4 + x * 3 + z * 2) * 0.05 * (0.4 + (z + 1))); } p.needsUpdate = true; cloth.computeVertexNormals(); }
        liz.tick(t); halo.material.opacity = 0.25 + skyU.stars.value * 0.5;
      } };
  }

  /* ---------- things on the line ---------- */
  function drop(x, y, z) { const g = group(root, x, y, z), d = group(g); const m = std(0x35b0ff, { emissive: 0x0a5a9a, roughness: 0.08, metalness: 0.3, envMap: env }); mesh(d, ball(0.34, 18), m); mesh(d, new THREE.ConeGeometry(0.25, 0.46, 18), m, 0, 0.43, 0); const h = glow(THREE, 0x7ad0ff, 1.7, 0.55); d.add(h); anim.push((t) => (d.position.y = Math.sin(t * 3 + z) * 0.13)); return g; }
  function mineral(x, y, z, color = 0xb86aff) { const g = group(root, x, y, z), d = group(g); const c = mesh(d, new THREE.OctahedronGeometry(0.4), std(color, { emissive: color, emissiveIntensity: 0.35, roughness: 0.15, metalness: 0.4, envMap: env })); c.scale.y = 1.4; d.add(glow(THREE, color, 1.8, 0.5)); anim.push((t) => { c.rotation.y = t * 1.6 + z; d.position.y = Math.sin(t * 2.6 + z) * 0.1; }); return g; }
  /* roots running beside the line, furred with root hairs */
  function roots(z0, z1) { const m = clay(0xf0dcb0), hair = clay(0xfff4d8), o = new THREE.Object3D(); for (const s of [-1, 1]) { const pts = []; for (let z = z0; z >= z1; z -= 7) pts.push([s * (4 + Math.sin(z * 0.23) * 0.6), 0.25 + Math.sin(z * 0.4 + s) * 0.35, z]); mesh(root, tube(pts, 0.26, pts.length * 6), m); const im = new THREE.InstancedMesh(cyl(0.008, 0.02, 0.7, 4), hair, Math.ceil((z0 - z1) * 5)); for (let i = 0; i < im.count; i++) { const z = z0 - i * 0.2; o.position.set(s * (4 + Math.sin(z * 0.23) * 0.6 - 0.45 * (rnd(i) > 0.3 ? 1 : -1)), 0.25 + Math.sin(z * 0.4 + s) * 0.35 + (rnd(i + 2) - 0.5) * 0.5, z); o.rotation.set(rnd(i + 3) - 0.5, 0, Math.PI / 2 + (rnd(i + 4) - 0.5)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } root.add(im); } }
  /* a see-through xylem vessel standing up the cliff, with water climbing it and a leaf at the top */
  function xylem(z) {
    const g = group(root, 0, 0, z);
    mesh(g, cyl(1.9, 1.9, 24, 28, true), glass, 0, 12, -0.6, false);
    for (let y = 1; y < 24; y += 2.4) mesh(g, new THREE.TorusGeometry(1.92, 0.07, 8, 34), std(0x9ac870, { roughness: 0.5 }), 0, y, -0.6).rotation.x = Math.PI / 2;
    const col = mesh(g, cyl(1.5, 1.5, 1, 24), new THREE.MeshStandardMaterial({ color: 0x3ab4f0, emissive: 0x0a4a80, transparent: true, opacity: 0.55, roughness: 0.1, envMap: env }), 0, 0.5, -0.6, false);
    const beads = [...Array(40)].map(() => mesh(g, ball(0.09, 8), shine(0xbfeaff, 0.6), 0, 0, 0, false));
    const top = group(g, 0, 24.6, -0.6); for (let i = 0; i < 5; i++) { const a = i * 1.26, l = mesh(top, leafGeo, clay(0x66b84a), 0, 0, 0); l.rotation.order = "YXZ"; l.rotation.set(0.05, a, 0); l.scale.set(6, 3, 4.6); }
    const vapour = [...Array(36)].map((_, i) => { const s = glow(THREE, 0xffffff, 1.2, 0.5); top.add(s); return s; });
    let level = 1, open = 0;
    anim.push((t) => { beads.forEach((b, i) => { const k = (t * 0.22 * (0.15 + open) + rnd(i)) % 1; b.position.set(Math.cos(i * 2.4) * 1.2, k * level, Math.sin(i * 2.4) * 1.2 - 0.6); }); vapour.forEach((s, i) => { const k = (t * 0.35 + rnd(i)) % 1; s.visible = rnd(i + 9) < open; s.position.set(Math.cos(i * 2.1) * (1 + k * 5), k * 6 + 0.5, Math.sin(i * 2.1) * (1 + k * 3)); s.material.opacity = 0.55 * (1 - k); }); });
    g.userData.set = (h, o) => { level = h; open = o; col.scale.y = Math.max(0.05, h); col.position.y = h / 2; };
    g.userData.set(1, 0); return g;
  }
  /* a pore in a leaf wall: two guard cells that part, gas going in, vapour coming out, and panels of new leaf */
  function stoma(z) {
    const g = group(root, 0, 0, z);
    const wall = mesh(g, ball(6, 36), clay(0x7cbc50), 0, 3.4, -2); wall.scale.set(1.2, 0.8, 0.16);
    for (let i = -3; i <= 3; i++) mesh(g, tube([[i * 0.2, -0.5, -0.9], [i * 1.1, 3.4, -0.95], [i * 1.75, 6.8, -1.6]], 0.07, 20), clay(0xb6dc78));
    const hole = mesh(g, ball(1.3, 24), std(0x0e2a14, { roughness: 1 }), 0, 3.4, -1.2, false); hole.scale.set(0.15, 1.35, 0.3);
    const guards = [-1, 1].map((s) => { const m = mesh(g, new THREE.TorusGeometry(1.75, 0.55, 16, 30, Math.PI), clay(0x4a9a3a), 0, 3.4, -0.9); m.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; for (let i = 0; i < 6; i++) { const a = ((i + 0.5) / 6) * Math.PI; mesh(m, ball(0.16, 8), clay(0x2f7a2a), Math.cos(a) * 1.75, Math.sin(a) * 1.75, 0.5); } return m; });
    const gas = [...Array(14)].map((_, i) => { const m = group(g); mesh(m, ball(0.13, 10), std(0x404850), 0, 0, 0, false); for (const k of [-1, 1]) mesh(m, ball(0.11, 10), std(0xe8483c), k * 0.2, 0, 0, false); return m; });
    const vap = [...Array(20)].map(() => { const s = glow(THREE, 0xd8f4ff, 0.9, 0.7); g.add(s); return s; });
    const panels = [...Array(5)].map((_, i) => { const p = group(g, -3.4 + i * 1.7, 6.9, -0.4); const l = mesh(p, leafGeo, shine(0x6ad84a, 0.18)); l.rotation.x = -1.2; l.scale.set(1.5, 1, 1.1); p.scale.setScalar(0.001); return p; });
    let open = 0;
    anim.push((t) => { guards.forEach((m, i) => (m.position.x = (i ? 1 : -1) * (0.04 + open * 0.85))); hole.scale.x = 0.1 + open * 0.72;
      gas.forEach((m, i) => { const k = (t * 0.28 + rnd(i)) % 1; m.visible = rnd(i + 5) < open + 0.05; m.position.set((1 - k) * Math.cos(i * 2) * 4 * (1 - k), 3.4 + (1 - k) * Math.sin(i * 2.7) * 2.5, -0.9 + (1 - k) * 4); m.rotation.z = t * 2 + i; });
      vap.forEach((s, i) => { const k = (t * 0.4 + rnd(i + 3)) % 1; s.visible = rnd(i + 7) < open; s.position.set(Math.sin(i * 1.9) * k * 3.6, 3.4 + k * 3.4, -0.6 + k * 3); s.material.opacity = 0.7 * (1 - k); }); });
    g.userData.open = (o) => (open = o);
    g.userData.panels = (n) => panels.forEach((p, i) => p.scale.setScalar(i < n ? 1 : 0.001));
    return g;
  }
  /* a lettuce bed; grows with k, droops when hot */
  function bed(x, z) {
    const g = group(root, x, 0, z); mesh(g, box(2.4, 0.36, 7), std(0x8a5a34, { map: woodT }), 0, -0.1, 0); mesh(g, box(2.2, 0.1, 6.8), clay(0x4a2a1a), 0, 0.1, 0);
    const heads = [...Array(8)].map((_, i) => { const h = succulent((i % 2 ? 0.5 : -0.5), 0.12, -2.6 + Math.floor(i / 2) * 1.75, 0.5, i * 5, g); return h; });
    g.userData.grow = (k, hot) => heads.forEach((h) => { h.scale.set(0.35 + k * 0.45, (0.35 + k * 0.45) * (hot ? 0.45 : 1), 0.35 + k * 0.45); });
    g.userData.grow(0, false); return g;
  }
  /* the netted tunnel with grow lamps, and crates that weigh the harvest */
  function tunnel(z0, z1) {
    const g = group(root); const net = std(0x2a8a6a, { transparent: true, opacity: 0.3, side: THREE.DoubleSide, roughness: 1 });
    mesh(g, new THREE.CylinderGeometry(4.6, 4.6, z0 - z1, 30, 1, true, Math.PI / 2, Math.PI), net, 0, 0, (z0 + z1) / 2, false).rotation.x = Math.PI / 2;
    const lamps = [];
    for (let z = z0; z >= z1; z -= 4) { mesh(g, new THREE.TorusGeometry(4.65, 0.08, 8, 30, Math.PI), iron, 0, 0, z); const bar = mesh(g, box(3.4, 0.12, 0.28), new THREE.MeshStandardMaterial({ color: 0xd060ff, emissive: 0xd060ff, emissiveIntensity: 0.2 }), 0, 4.2, z, false); const h = glow(THREE, 0xe070ff, 4, 0); h.position.set(0, 4, z); g.add(h); lamps.push([bar, h]); }
    g.userData.lamp = (n) => lamps.forEach(([b, h]) => { b.material.emissiveIntensity = 0.15 + n * 0.3; h.material.opacity = n * 0.11; });
    return g;
  }
  function crate(x, y, z, grams) { const g = group(root, x, y, z); mesh(g, box(1, 0.5, 0.8), std(0xa86a38, { map: woodT }), 0, 0.25, 0); const n = Math.round(grams / 20); for (let i = 0; i < n; i++) { const l = mesh(g, ball(0.16, 8), clay(i % 3 ? 0x4aa83a : 0x6ac84a), -0.3 + (i % 4) * 0.2, 0.55 + Math.floor(i / 4) * 0.2, (rnd(i) - 0.5) * 0.4); l.scale.y = 0.7; } return g; }
  /* a root station at night: a round clay house that lights when sugar arrives */
  function station(x, z) {
    const g = group(root, x, 0, z); mesh(g, cyl(0.9, 1.1, 1.3, 18), clay(0xc8784a), 0, 0.5, 0); mesh(g, ball(0.92, 20), clay(0xd8905a), 0, 1.15, 0).scale.y = 0.6; const win = new THREE.MeshStandardMaterial({ color: 0x2a1a3a, emissive: 0x000000 }); for (const a of [-0.5, 0.5]) mesh(g, ball(0.19, 10), win, -Math.sign(x) * 0.9, 0.7, a); const post = mesh(g, cyl(0.06, 0.06, 2.6, 8), iron, -Math.sign(x) * 1.35, 1.1, 0); const bulb = mesh(g, ball(0.17, 12), win, -Math.sign(x) * 1.35, 2.5, 0); const h = glow(THREE, 0xffc060, 4, 0); h.position.copy(bulb.position); g.add(h);
    const puffs = [...Array(10)].map(() => { const s = glow(THREE, 0xffb0a0, 1, 0); g.add(s); return s; }); let on = false;
    anim.push((t) => puffs.forEach((s, i) => { const k = (t * 0.3 + rnd(i)) % 1; s.position.set(Math.sin(i * 2.2) * k, 1.6 + k * 3.5, Math.cos(i * 1.7) * k); s.material.opacity = on ? 0.45 * (1 - k) : 0; }));
    g.userData.light = () => { on = true; win.color.set(0xffd890); win.emissive.set(0xffb040); h.material.opacity = 0.8; };
    return g;
  }
  /* a siding with its lift, tank and battery: A, B or C */
  function siding(x, z, letter) {
    const g = group(root, x, 0, z); const water = { A: 5, B: 8, C: 9 }[letter];
    for (const k of [-0.9, 0.9]) mesh(g, cyl(0.08, 0.1, 3.6, 10), brass, k, 1.8, 0); mesh(g, box(2.1, 0.18, 0.2), brass, 0, 3.6, 0);
    for (let i = 0; i < water; i++) mesh(g, cyl(0.15, 0.15, 0.3, 12), std(0x2ea8ee, { emissive: 0x0a4a80, roughness: 0.2, envMap: env }), -1.25, 0.2 + i * 0.34, 0);
    const basket = group(g, 0, 0.6, 0); mesh(basket, box(1.3, 0.55, 0.9), std(0xa86a38, { map: woodT })); const n = { A: 12, B: 16, C: 18 }[letter]; for (let i = 0; i < n; i++) mesh(basket, ball(0.17, 8), clay(i % 3 ? 0x5ab83a : 0xe8a83a), -0.45 + (i % 6) * 0.18, 0.34 + Math.floor(i / 6) * 0.22, (rnd(i) - 0.5) * 0.5);
    let up = 0, on = false; anim.push(() => { if (on && up < 2.2) basket.position.y = 0.6 + (up += 0.02); });
    g.userData.lift = () => (on = true); return g;
  }
  /* a pool with ripples that really reflects on computers */
  function pool(x, z, w, d) { const n = ripples(THREE, 3); const m = mesh(root, new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: 0x1a7a9a, metalness: 0.5, roughness: 0.08, envMap: env, normalMap: n, normalScale: new THREE.Vector2(0.35, 0.35) }), x, -0.22, z, false); m.rotation.x = -Math.PI / 2; mirrorWater(THREE, m, { strength: 0.75 }); anim.push((t) => n.offset.set(t * 0.02, t * 0.035)); return m; }
  /* clay houses with warm windows, lanterns and beetle neighbours */
  function house(x, z, s = 1, i = 0) { const g = group(root, x, -0.25, z); g.scale.setScalar(s); mesh(g, cyl(1, 1.15, 1.6, 20), clay([0xd8844e, 0xc86a48, 0xe0a060][i % 3]), 0, 0.8, 0); mesh(g, ball(1.05, 22), clay(0xa84a34), 0, 1.6, 0).scale.y = 0.65; const w = shine(0xffc460, 0.9), f = -Math.sign(x || 1); for (const a of [-0.45, 0.45]) mesh(g, ball(0.17, 10), w, f * 0.98, 1.05, a); mesh(g, box(0.06, 0.8, 0.45), std(0x5a2a18), f * 1.1, 0.4, 0); const h = glow(THREE, 0xffb050, 3.2, 0.4); h.position.set(f * 1.2, 1, 0); g.add(h); return g; }
  function lanterns(z, w = 5) { for (let i = 0; i <= 10; i++) { const k = i / 10, x = -w + k * w * 2, y = 4.6 - Math.sin(k * Math.PI) * 0.9; mesh(root, ball(0.15, 10), shine([0xffc060, 0xff7a6a, 0x8ad0ff][i % 3], 1), x, y, z, false); const h = glow(THREE, 0xffc070, 1.2, 0.5); h.position.set(x, y, z); root.add(h); } }
  function flower(x, z, s, i) { const g = group(root, x, -0.2, z), f = group(g); mesh(g, cyl(0.05, 0.08, 1.2, 8), clay(0x5a9a4a), 0, 0.6, 0); const c = [0xffffff, 0xff9ac8, 0xc89aff, 0xffd86a][i % 4]; for (let r = 0; r < 2; r++) for (let k = 0; k < 7; k++) { const l = mesh(f, leafGeo, shine(c, 0.45)); l.rotation.order = "YXZ"; l.rotation.set(-0.5 - r * 0.5, (k / 7) * 6.283 + r * 0.4, 0); l.scale.set(0.55, 0.4, 0.5); } f.position.y = 1.3; const h = glow(THREE, c, 2.2, 0.5); h.position.y = 1.4; g.add(h); let k = 0; g.scale.setScalar(0.001); anim.push(() => { if (k < 1) { k = Math.min(1, k + 0.012 + i * 0.0004); g.scale.setScalar(Math.max(0.001, s * (k + Math.sin(k * Math.PI) * 0.2))); } }); return g; }
  function parade(z, n = 9) { const all = [...Array(n)].map((_, i) => { const p = group(root, 0, -0.2, z); const b = beetle(p, [0xd84a4a, 0x2fae7a, 0xe8a83a, 0x9a5ad8][i % 4], 0.7); mesh(p, cyl(0.02, 0.02, 1.3, 6), iron, 0.35, 0.95, 0); mesh(p, ball(0.16, 10), shine(0xffd070, 1), 0.35, 1.65, 0, false); return [p, b]; }); anim.push((t) => all.forEach(([p, b], i) => { const k = (t * 0.07 + i / n) % 1; p.position.set(-7 + k * 14, -0.2 + Math.abs(Math.sin(t * 6 + i)) * 0.1, z + Math.sin(k * 6.283) * 1.2); p.rotation.y = -Math.PI / 2; b.pose(t + i, {}); })); }

  function clear() { scene.remove(root); root.traverse((o) => { if (o.geometry && o.geometry !== leafGeo && o.geometry !== cliffGeo) o.geometry.dispose(); }); root = new THREE.Group(); scene.add(root); anim = []; }
  let last = 0;
  function update(t, P, cam) {
    const dt = Math.min(0.05, Math.max(0, t - last)); last = t; blend(1 - Math.exp(-dt * 1.6));
    for (const f of anim) f(t);
    sky.position.copy(cam.position);
    S.sun.position.set(P.x + sunDir.x * 30, P.y + Math.max(8, sunDir.y * 34), P.z + sunDir.z * 14 + 12); S.sun.target.position.set(P.x, P.y, P.z - 6); S.sun.target.updateMatrixWorld();
  }
  return { mood, canyon, succulent, track, tram, beetle, drop, mineral, roots, xylem, stoma, bed, tunnel, crate, station, siding, pool, house, lanterns, flower, parade, clear, update };
}
