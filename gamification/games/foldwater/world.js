/* Foldwater: a flooded archive under blacklight, everything folded from glowing paper. Drawing only; sim.js has the rules. */
import { grain, glow } from "../../engine/pl-detail.js?v=3";

export function world(S) {
  const { THREE, scene } = S;
  let root = new THREE.Group(); scene.add(root);
  let anim = [];
  const rnd = (n) => { const x = Math.sin(n * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
  const paperT = grain(THREE, "stone", { repeat: [2, 2], seed: 4 }), stoneT = grain(THREE, "rock", { repeat: [3, 3] });
  const cache = new Map();
  /* luminous folded paper: flat facets, its own soft light, a little grain */
  const paper = (c, e = 0.32) => { const k = c + "|" + e; if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.75, flatShading: true, side: THREE.DoubleSide, bumpMap: paperT, bumpScale: 0.025 })); return cache.get(k); };
  const glassy = (c, o = 0.3) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.6, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, flatShading: true });
  const light = (c) => new THREE.MeshBasicMaterial({ color: c });
  const mesh = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = !mat.transparent; m.receiveShadow = !mat.transparent; p.add(m); return m; };
  const group = (p = root, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const halo = (p, c, size, o, x = 0, y = 0, z = 0) => { const h = glow(THREE, c, size, o); h.position.set(x, y, z); p.add(h); return h; };
  const ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);
  const cyl = (a, b, h, s = 6, open = false) => new THREE.CylinderGeometry(a, b, h, s, 1, open);
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  function tris(pts) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts.flat(2), 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(pts.flatMap(() => [0, 0, 1, 0, 0.5, 1]), 2)); g.computeVertexNormals(); return g; }
  /* a folded body: a six-sided lathe pointing along -z */
  function body(profile, seg = 7) { const g = new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(Math.max(0.001, r), z)), seg); g.rotateX(Math.PI / 2); return g; }

  /* ---------- deep water, fog and shafts of light ---------- */
  scene.background = new THREE.Color(0x0a1240); scene.fog = new THREE.Fog(0x0a1240, 22, 70);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(120, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader: "varying vec3 p;void main(){vec3 d=normalize(p);vec3 c=mix(vec3(0.04,0.07,0.25),vec3(0.05,0.45,0.62),smoothstep(0.0,0.9,d.y));c+=vec3(0.18,0.05,0.35)*smoothstep(0.5,0.0,abs(d.y-0.05))*0.5;gl_FragColor=vec4(c,1.0);}" }));
  scene.add(dome);
  S.hemi.color.set(0x8ad8ff); S.hemi.groundColor.set(0x4a1a6a); S.hemi.intensity = 0.55; S.sun.color.set(0xbfe0ff); S.sun.intensity = 0.55;

  const causticT = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, 256, 256); x.strokeStyle = "rgba(120,240,255,.5)"; x.lineWidth = 3;
    for (let i = 0; i < 60; i++) { const a = rnd(i) * 256, b = rnd(i + 99) * 256, r = 14 + rnd(i + 7) * 30; for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) { x.beginPath(); for (let k = 0; k <= 7; k++) { const q = (k / 7) * 6.283, rr = r * (0.75 + rnd(i * 9 + (k % 7)) * 0.5); x[k ? "lineTo" : "moveTo"](a + dx + Math.cos(q) * rr, b + dy + Math.sin(q) * rr); } x.stroke(); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 8); return t; })();

  /* ---------- the archive: tiled floor, shelves of glowing books, arches, coral, jellyfish ---------- */
  function archive(z0 = 10, z1 = -40) {
    const len = z0 - z1, mid = (z0 + z1) / 2, o = new THREE.Object3D();
    mesh(root, new THREE.PlaneGeometry(60, len + 30), new THREE.MeshStandardMaterial({ color: 0x1a2a5a, map: stoneT, bumpMap: stoneT, bumpScale: 0.08, roughness: 0.6, metalness: 0.2 }), 0, -0.4, mid).rotation.x = -Math.PI / 2;
    const ca = mesh(root, new THREE.PlaneGeometry(60, len + 30), new THREE.MeshBasicMaterial({ map: causticT, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }), 0, -0.36, mid); ca.rotation.x = -Math.PI / 2;
    anim.push((t) => causticT.offset.set(Math.sin(t * 0.17) * 0.12 + t * 0.008, t * 0.014));
    const books = new THREE.InstancedMesh(box(0.5, 1, 0.22), new THREE.MeshStandardMaterial({ roughness: 0.6, emissive: 0x222244, flatShading: true }), Math.ceil(len / 0.3) * 8), col = new THREE.Color(); let n = 0;
    const hues = [0x2ad8c8, 0x8a5aff, 0xff5aa8, 0x3a8aff, 0xffb84a, 0x5a3ab8];
    for (const s of [-1, 1]) {
      for (let row = 0; row < 4; row++) { mesh(root, box(1.4, 0.16, len), paper(0x2a2470, 0.25), s * 9.6, 0.35 + row * 1.55, mid);
        for (let z = z0; z > z1 && n < books.count; z -= 0.3) { const r = rnd(n + row * 31), h = 0.65 + rnd(n + 3) * 0.6; if (r < 0.12) continue; o.position.set(s * (9.3 + rnd(n + 9) * 0.25), 0.45 + row * 1.55 + h / 2, z); o.rotation.set(r > 0.93 ? 0.35 : 0, 0, 0); o.scale.set(1.6, h, 1); o.updateMatrix(); books.setMatrixAt(n, o.matrix); books.setColorAt(n, col.set(hues[Math.floor(rnd(n + 5) * 6)]).multiplyScalar(0.75)); n++; } }
      for (let z = z0; z > z1; z -= 9) { mesh(root, cyl(0.45, 0.6, 8, 8), paper(0x3a2a88, 0.22), s * 8.4, 3.6, z); mesh(root, new THREE.TorusGeometry(3.2, 0.34, 6, 14, Math.PI / 2), paper(0x4a30a0, 0.28), s * 5.2, 7.4, z).rotation.z = s > 0 ? 0 : Math.PI / 2; const lamp = mesh(root, ico(0.35), light(0xffd27a), s * 7.6, 5.4, z); halo(root, 0xffb850, 3.4, 0.5, s * 7.6, 5.4, z); anim.push((t) => (lamp.rotation.y = t + z)); }
    }
    books.count = n; root.add(books);
    for (let i = 0; i < len * 0.9; i++) { const s = i % 2 ? 1 : -1; coral(s * (7 + rnd(i) * 1.6), -0.4, z0 - i * 1.15, 0.5 + rnd(i + 2) * 1.1, i); }
    for (let i = 0; i < 7; i++) jelly((i % 2 ? 1 : -1) * (5 + rnd(i) * 3), 4 + rnd(i + 1) * 3, z0 - 10 - i * (len / 8), 0.6 + rnd(i + 2) * 0.6, i);
    school(0, 7, mid - 8, 26);
    /* rising bubbles */
    const pos = new Float32Array(260 * 3); for (let i = 0; i < 260; i++) pos.set([(rnd(i) - 0.5) * 18, rnd(i + 1) * 9, z0 - rnd(i + 2) * len], i * 3);
    const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); root.add(new THREE.Points(bg, new THREE.PointsMaterial({ color: 0xbff4ff, size: 0.09, transparent: true, opacity: 0.75 })));
    anim.push((t, dt) => { for (let i = 0; i < 260; i++) { pos[i * 3 + 1] += dt * (0.4 + rnd(i + 3)); if (pos[i * 3 + 1] > 9) pos[i * 3 + 1] = 0; } bg.attributes.position.needsUpdate = true; });
    /* the concertina reef at the far end: two great paper fans */
    for (const s of [-1, 1]) fan(s * 5.6, 0, z1 + 3, 4.6, s);
  }
  function fan(x, y, z, r, s, parent = root) { const g = group(parent, x, y, z), n = 14; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI, b = ((i + 1) / n) * Math.PI, d = i % 2 ? 0.5 : -0.5; mesh(g, tris([[[0, 0, 0], [Math.cos(a) * r, Math.sin(a) * r, d], [Math.cos(b) * r, Math.sin(b) * r, -d]]]), paper([0xffb0e0, 0xff7ac0, 0xe8a0ff, 0xff9a8a][i % 4], 0.45)); } halo(g, 0xffd0a0, r * 2.2, 0.35, -s * 1.5, r * 0.5, 0.4); return g; }
  function coral(x, y, z, s, seed = 0, parent = root) { const g = group(parent, x, y, z), c = [0xff3fa8, 0x9a5aff, 0x2affd0, 0xff8a3a, 0x3ac8ff][seed % 5]; g.scale.setScalar(s); for (let i = 0; i < 6; i++) { const h = 0.7 + rnd(seed + i) * 1.4, m = mesh(g, cyl(0.02, 0.17, h, 5), paper(c, 0.5), (rnd(seed + i + 9) - 0.5) * 0.7, h / 2, (rnd(seed + i + 4) - 0.5) * 0.7); m.rotation.set((rnd(i + seed * 2) - 0.5) * 0.9, 0, (rnd(i + seed * 3) - 0.5) * 0.9); } return g; }
  function jelly(x, y, z, s, seed = 0) { const g = group(root, x, y, z), c = [0xff7ac8, 0xb07aff, 0x7ad8ff][seed % 3]; g.scale.setScalar(s); const bell = mesh(g, new THREE.SphereGeometry(0.9, 9, 5, 0, 6.283, 0, 1.7), glassy(c, 0.42)); halo(g, c, 3.4, 0.35); const tails = [...Array(7)].map((_, i) => { const m = mesh(g, cyl(0.02, 0.05, 2.2, 4), glassy(c, 0.55), Math.cos(i * 0.9) * 0.55, -1.2, Math.sin(i * 0.9) * 0.55); return m; }); anim.push((t) => { g.position.y = y + Math.sin(t * 0.7 + seed) * 0.5; const p = 1 + Math.sin(t * 2.4 + seed) * 0.12; bell.scale.set(p, 2 - p, p); tails.forEach((m, i) => (m.rotation.z = Math.sin(t * 2 + i + seed) * 0.25)); }); }
  function school(x, y, z, n) { const all = [...Array(n)].map((_, i) => mesh(root, tris([[[0, 0, -0.34], [0, 0.13, 0.08], [0, -0.13, 0.08]], [[0, 0, 0.06], [0, 0.11, 0.3], [0, -0.11, 0.3]]]), paper([0x5affe0, 0xff8ad0, 0x8ab0ff][i % 3], 0.6))); anim.push((t) => all.forEach((m, i) => { const a = t * 0.22 + i * 0.24; m.position.set(x + Math.cos(a) * (6 + (i % 4) * 0.5), y + Math.sin(a * 3 + i) * 0.5 + (i % 5) * 0.2, z + Math.sin(a) * (9 + (i % 3))); m.rotation.y = -a + Math.PI; })); }

  /* ---------- the turquoise paper submarine ---------- */
  function sub() {
    const g = group(scene), hull = group(g);
    mesh(hull, body([[0, -1.25], [0.42, -0.95], [0.66, -0.25], [0.62, 0.45], [0.34, 1], [0.1, 1.2]], 8), paper(0x18d0c8, 0.22));
    mesh(hull, cyl(0.24, 0.34, 0.42, 6), paper(0x22e8d8, 0.25), 0, 0.72, -0.1); mesh(hull, cyl(0.06, 0.06, 0.55, 5), paper(0xffc94a, 0.4), 0, 1.16, -0.1); mesh(hull, box(0.32, 0.12, 0.12), paper(0xffc94a, 0.4), 0, 1.44, -0.22);
    for (const s of [-1, 1]) { mesh(hull, tris([[[s * 0.55, 0, 0.1], [s * 1.25, -0.25, 0.85], [s * 0.4, 0, 0.9]]]), paper(0x0ea8b8, 0.3)); for (const z of [-0.35, 0.22]) { mesh(hull, new THREE.TorusGeometry(0.15, 0.04, 5, 8), paper(0xffc94a, 0.5), s * 0.66, 0.08, z).rotation.y = Math.PI / 2; mesh(hull, new THREE.CircleGeometry(0.13, 8), light(0xfff2b0), s * 0.665, 0.08, z).rotation.y = (s * Math.PI) / 2; } }
    const prop = group(hull, 0, 0, 1.3); for (let i = 0; i < 4; i++) mesh(prop, tris([[[0, 0, 0], [0.16, 0.52, 0.08], [-0.16, 0.52, -0.08]]]), paper(0xffc94a, 0.35)).rotation.z = i * 1.571;
    const beam = mesh(g, new THREE.CylinderGeometry(0.15, 1.5, 4.4, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: 0.17, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0, 0, -3.3); beam.rotation.x = Math.PI / 2; beam.visible = false;
    halo(g, 0xffe890, 1.5, 0.8, 0, 0, -1.35); halo(g, 0x2affe0, 3.6, 0.22);
    const fins = [];
    const trail = [...Array(22)].map(() => halo(root.parent, 0xbff4ff, 0.34, 0));
    let k = 0, acc = 0;
    return { g, beam, prop,
      pose(t, dt, speed, turn) { prop.rotation.z += dt * (3 + speed * 5); hull.rotation.z = Math.max(-0.35, Math.min(0.35, -turn)); hull.position.y = Math.sin(t * 1.8) * 0.08;
        if (speed > 0.6 && (acc += dt) > 0.07) { acc = 0; const s = trail[k++ % trail.length]; s.position.set(g.position.x + Math.sin(g.rotation.y) * 1.4 + (rnd(k) - 0.5) * 0.3, g.position.y, g.position.z + Math.cos(g.rotation.y) * 1.4); s.material.opacity = 0.6; }
        trail.forEach((s) => { s.material.opacity = Math.max(0, s.material.opacity - dt * 0.7); s.position.y += dt * 0.5; }); },
      addFin() { const n = fins.length, s = n % 2 ? 1 : -1, f = mesh(hull, tris([[[s * 0.5, 0.2, -0.6 + n * 0.22], [s * 1.15, 0.7, -0.3 + n * 0.22], [s * 0.5, 0.25, -0.1 + n * 0.22]]]), paper([0xff7ac8, 0xb07aff, 0xffc94a, 0x7ad8ff, 0x8aff9a][n % 5], 0.55)); fins.push(f); },
      clearFins() { fins.splice(0).forEach((f) => hull.remove(f)); } };
  }

  /* ---------- the paper models, with an inside that the light beam can show ---------- */
  function animal(kind, parent = root, s = 1) {
    const g = group(parent), fold = group(g), skin = group(fold), inside = group(fold); g.scale.setScalar(s); inside.visible = false;
    const mats = [], m = (c, e = 0.35) => { const x = paper(c, e).clone(); mats.push(x); return x; };
    const bone = light(0xffffff), lungM = light(0xff6a9a), gillM = light(0xff4a5a);
    const spine = (n, z0, dz, y) => { for (let i = 0; i < n; i++) { const v = mesh(inside, ico(0.09), bone, 0, y, z0 + i * dz); v.scale.set(1.2, 1, 0.8); mesh(inside, box(0.04, 0.3, 0.04), bone, 0, y + 0.08, z0 + i * dz); } mesh(inside, box(0.035, 0.035, n * dz), bone, 0, y, z0 + (n * dz) / 2 - dz / 2); };
    const ribs = (z, y, r) => { for (let i = 0; i < 3; i++) mesh(inside, new THREE.TorusGeometry(r, 0.022, 4, 10, Math.PI), bone, 0, y, z + i * 0.2).rotation.z = Math.PI; };
    const lungs = (z, y, k = 1) => { for (const x of [-0.16, 0.16]) mesh(inside, ico(0.15 * k, 1), lungM, x, y, z).scale.set(0.8, 1, 1.7); };
    const eyes = (x, y, z) => { for (const k of [-1, 1]) { mesh(skin, ico(0.09, 1), light(0xffffff), k * x, y, z); mesh(skin, ico(0.05), light(0x0a0a2a), k * (x + 0.04), y, z - 0.05); } };
    let swim = () => {};
    if (kind === "dolphin" || kind === "shark") {
      const d = kind === "dolphin", c = d ? 0x6ab8ff : 0x9a8aff, c2 = d ? 0x3a80f0 : 0x6a5ad8;
      mesh(skin, body(d ? [[0.04, -1.6], [0.1, -1.25], [0.34, -0.9], [0.52, -0.25], [0.42, 0.55], [0.12, 1.25]] : [[0.02, -1.55], [0.3, -1.1], [0.5, -0.4], [0.44, 0.45], [0.1, 1.3]]), m(c));
      mesh(skin, tris([[[0, 0.42, -0.35], [0, d ? 1 : 1.18, 0.35], [0, 0.38, 0.35]]]), m(c2));
      for (const k of [-1, 1]) mesh(skin, tris([[[k * 0.4, -0.15, -0.5], [k * 1.25, -0.5, 0.15], [k * 0.38, -0.15, 0]]]), m(c2));
      const tail = group(skin, 0, 0, 1.2);
      mesh(tail, tris(d ? [[[0, 0, 0], [0.75, 0, 0.6], [0, 0, 0.3]], [[0, 0, 0], [-0.75, 0, 0.6], [0, 0, 0.3]]] : [[[0, 0, 0], [0, 0.95, 0.65], [0, 0, 0.3]], [[0, 0, 0], [0, -0.6, 0.5], [0, 0, 0.3]]]), m(c2));
      if (d) mesh(skin, ico(0.08), light(0x0a2a6a), 0, 0.46, -0.6).scale.set(1, 0.4, 1.4); else for (const k of [-1, 1]) for (let i = 0; i < 4; i++) mesh(skin, box(0.015, 0.28, 0.04), light(0x2a1a6a), k * 0.47, 0, -0.75 + i * 0.13);
      eyes(0.36, 0.08, -0.95); spine(11, -0.9, 0.2, 0.14); ribs(-0.45, 0.1, 0.3);
      if (d) lungs(-0.35, -0.05); else for (const k of [-1, 1]) for (let i = 0; i < 4; i++) mesh(inside, box(0.06, 0.34, 0.07), gillM, k * 0.28, -0.05, -0.75 + i * 0.13);
      swim = (t) => { if (d) tail.rotation.x = Math.sin(t * 5) * 0.35; else tail.rotation.y = Math.sin(t * 5) * 0.4; fold.rotation[d ? "x" : "y"] = Math.sin(t * 5 - 1.4) * 0.06; };
    } else if (kind === "crab") {
      mesh(skin, ico(0.75), m(0xff6a3a)).scale.set(1.25, 0.55, 0.9);
      const legs = []; for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { const a = group(skin, k * 0.75, 0, -0.35 + i * 0.24); mesh(a, cyl(0.05, 0.08, 0.7, 4), m(0xff8a4a), k * 0.28, 0.12, 0).rotation.z = -k * 1.2; const b = group(a, k * 0.6, 0.22, 0); mesh(b, cyl(0.015, 0.06, 0.75, 4), m(0xffb05a), k * 0.14, -0.32, 0).rotation.z = k * 0.4; mesh(inside, ico(0.08), light(0xffe080), k * 1.35, 0.2, -0.35 + i * 0.24); legs.push([a, i, k]); }
      const claws = [-1, 1].map((k) => { const a = group(skin, k * 0.6, 0.05, -0.55); mesh(a, cyl(0.09, 0.09, 0.6, 5), m(0xff6a3a), k * 0.18, 0.15, -0.2).rotation.set(0.9, 0, -k * 0.5); mesh(a, tris([[[k * 0.15, 0.25, -0.4], [k * 0.75, 0.75, -0.65], [k * 0.45, 0.2, -0.75]], [[k * 0.15, 0.25, -0.4], [k * 0.2, 0.75, -0.8], [k * 0.4, 0.2, -0.75]]]), m(0xff3a5a)); return [a, k]; });
      for (const k of [-1, 1]) { mesh(skin, cyl(0.035, 0.035, 0.35, 4), m(0xff6a3a), k * 0.25, 0.5, -0.5); mesh(skin, ico(0.11, 1), light(0xffffff), k * 0.25, 0.72, -0.5); mesh(skin, ico(0.055), light(0x1a0a0a), k * 0.25, 0.73, -0.6); }
      /* its skeleton is outside: the plates and joints light up */
      mesh(inside, new THREE.WireframeGeometry(ico(0.8)), light(0xffe080)).scale.set(1.25, 0.57, 0.9);
      swim = (t) => { legs.forEach(([a, i, k]) => (a.rotation.z = Math.sin(t * 7 + i * 1.3 + k) * 0.18)); claws.forEach(([a, k]) => (a.rotation.z = k * Math.sin(t * 3 + k) * 0.18)); };
    } else if (kind === "bat") {
      mesh(skin, ico(0.38), m(0xc86aff)).scale.set(0.9, 1.1, 1.2); mesh(skin, ico(0.27), m(0xd88aff), 0, 0.25, -0.45); for (const k of [-1, 1]) mesh(skin, tris([[[k * 0.06, 0.45, -0.45], [k * 0.28, 0.86, -0.4], [k * 0.25, 0.4, -0.45]]]), m(0xff9ad8)); eyes(0.12, 0.3, -0.68);
      const wings = [-1, 1].map((k) => { const w = group(skin, k * 0.25, 0.1, 0); mesh(w, tris([[[0, 0, -0.25], [k * 1.15, 0.25, -0.45], [k * 0.55, 0, 0.35]], [[k * 1.15, 0.25, -0.45], [k * 1.75, 0, 0.15], [k * 0.55, 0, 0.35]], [[0, 0, -0.25], [k * 0.55, 0, 0.35], [0, 0, 0.35]]]), m(0x9a4ae8)); const b = group(inside, k * 0.25, 0.1, 0); for (const [x, z, a] of [[0.55, -0.35, 0.18], [1.05, -0.15, -0.3], [0.8, 0.05, -0.75]]) mesh(b, box(1, 0.04, 0.04), bone, k * x, 0.08, z).rotation.y = k * a; return [w, b, k]; });
      spine(5, -0.3, 0.17, 0.1); ribs(-0.15, 0.05, 0.22); lungs(-0.08, 0, 0.75);
      swim = (t) => wings.forEach(([w, b, k]) => (w.rotation.z = b.rotation.z = k * Math.sin(t * 6) * 0.45));
    } else {
      const shell = mesh(skin, ico(0.8, 1), m(0x2ad88a)); shell.scale.set(1, 0.55, 1.15);
      mesh(skin, ico(0.82, 0), m(0x8affa0, 0.25), 0, 0.06, 0).scale.set(0.7, 0.55, 0.8);
      mesh(skin, ico(0.3), m(0xa8e86a), 0, 0.02, -1.15); eyes(0.2, 0.12, -1.3);
      const flips = []; for (const k of [-1, 1]) for (const z of [-0.5, 0.55]) { const f = group(skin, k * 0.65, -0.1, z); mesh(f, tris([[[0, 0, -0.2], [k * (z < 0 ? 1.05 : 0.6), -0.1, z < 0 ? 0.35 : 0.3], [0, 0, 0.2]]]), m(0x8ae87a)); flips.push([f, k, z]); }
      spine(9, -0.8, 0.2, 0.08); ribs(-0.35, 0.08, 0.55); lungs(-0.3, -0.06);
      swim = (t) => flips.forEach(([f, k, z]) => (f.rotation.z = k * Math.sin(t * 4 + (z > 0 ? 1.5 : 0)) * 0.4));
    }
    const ring = halo(g, 0x7affff, 4, 0.2);
    /* the paper boat a model folds into when the place does not suit it */
    const boat = group(g); boat.visible = false;
    mesh(boat, tris([[[-0.9, 0.1, 0], [0.9, 0.1, 0], [0, -0.5, 0.35]], [[-0.9, 0.1, 0], [0.9, 0.1, 0], [0, -0.5, -0.35]], [[-0.35, 0.1, 0], [0.35, 0.1, 0], [0, 0.8, 0]]]), paper(0xffffff, 0.4));
    let beamOn = false;
    return { g, kind,
      pose(t) { swim(t); },
      inside(on) { if (on === beamOn) return; beamOn = on; inside.visible = on; mats.forEach((x) => { x.transparent = on; x.opacity = on ? 0.36 : 1; x.depthWrite = !on; x.needsUpdate = true; }); },
      boat(on) { boat.visible = on; fold.visible = !on; },
      curl(k) { fold.scale.setScalar(Math.max(0.05, k)); ring.material.opacity = 0.2 * k; } };
  }

  /* ---------- the places a model can go: what is there does the sorting ---------- */
  function station(kind, x, z) {
    const g = group(root, x, 0, z), out = { g, x, z, pulse() { t0 = now; } }; let t0 = -9, now = 0;
    const C = { air: 0x7ad8ff, gills: 0x3affb0, rail: 0xfff0a0, joints: 0xff8a4a, milk: 0xfff4f0, nomilk: 0x9a7aff }[kind];
    mesh(g, cyl(2.3, 2.6, 0.35, 8), paper(0x2a2a80, 0.3), 0, -0.25, 0); mesh(g, new THREE.TorusGeometry(2.3, 0.09, 4, 8), light(C), 0, -0.05, 0).rotation.x = Math.PI / 2;
    mesh(g, new THREE.TorusGeometry(2.1, 0.22, 5, 10, Math.PI), paper(C, 0.4), 0, 0.2, -0.6);
    const glowH = halo(g, C, 6, 0.18, 0, 1.6, -0.6);
    if (kind === "air") { const surf = mesh(g, new THREE.CircleGeometry(1.7, 9), glassy(0xcff4ff, 0.5), 0, 3.4, -0.4); surf.rotation.x = -Math.PI / 2; const air = [...Array(14)].map(() => halo(g, 0xffffff, 0.5, 0.7)); anim.push((t) => { surf.position.y = 3.4 + Math.sin(t * 2) * 0.08; air.forEach((a, i) => { const k = (t * 0.35 + rnd(i)) % 1; a.position.set(Math.cos(i * 2.2) * 1.2, 3.5 + k * 1.4, -0.4 + Math.sin(i * 2.2) * 0.8); a.material.opacity = 0.7 * (1 - k); }); }); }
    if (kind === "gills") { const st = [...Array(34)].map((_, i) => mesh(g, box(0.06, 0.06, 0.6), light(i % 2 ? 0x8affd8 : 0xffffff), 0, 0, 0)); anim.push((t) => st.forEach((s, i) => { const k = (t * 0.5 + rnd(i)) % 1; s.position.set((rnd(i + 1) - 0.5) * 3, 0.3 + rnd(i + 2) * 2.4, -2 + k * 4); })); }
    if (kind === "rail") { for (const k of [-0.28, 0.28]) mesh(g, cyl(0.07, 0.07, 4.2, 6), light(0xfff0a0), k, 1.5, -0.6).rotation.x = Math.PI / 2; for (let i = 0; i < 9; i++) mesh(g, ico(0.17), paper(0xffffff, 0.7), 0, 1.5, -2.4 + i * 0.45); for (const k of [-2, 2]) mesh(g, cyl(0.06, 0.06, 1.8, 5), paper(0xfff0a0, 0.4), 0, 0.6, k * 0.9 - 0.6); }
    if (kind === "joints") { for (let i = 0; i < 8; i++) { const s = group(g, (i % 2 ? 0.55 : -0.55), 0.05, -2 + i * 0.5); mesh(s, box(0.8, 0.14, 0.34), paper(i % 2 ? 0xff8a4a : 0xffc06a, 0.45)); anim.push((t) => (s.position.y = 0.1 + Math.max(0, Math.sin(t * 3 - i * 0.7)) * 0.3)); } }
    if (kind === "milk") { mesh(g, cyl(0.7, 0.4, 0.5, 8), paper(0xffb0d0, 0.4), 0, 0.4, -0.6); const drops = [...Array(16)].map(() => { const d = mesh(g, ico(0.11, 1), light(0xfffaf0)); return d; }); halo(g, 0xffffff, 2, 0.6, 0, 1.6, -0.6); anim.push((t) => drops.forEach((d, i) => { const k = (t * 0.6 + i / 16) % 1, a = i * 2.4; d.position.set(Math.cos(a) * k * 1.2, 0.7 + Math.sin(k * Math.PI) * 1.7, -0.6 + Math.sin(a) * k * 1.2); })); }
    if (kind === "nomilk") { for (let i = 0; i < 9; i++) { const a = i * 0.7, e = mesh(g, ico(0.25, 1), paper(0xd8c8ff, 0.5), Math.cos(a) * (0.4 + (i % 3) * 0.4), 0.2, -0.6 + Math.sin(a) * (0.4 + (i % 3) * 0.4)); e.scale.y = 1.35; anim.push((t) => (e.rotation.z = Math.sin(t * 2 + i) * 0.12)); } }
    anim.push((t) => { now = t; const a = t - t0; glowH.material.opacity = 0.18 + (a < 1.4 ? Math.sin((a / 1.4) * Math.PI) * 0.6 : 0); });
    return out;
  }
  function plinth(x, z) { const g = group(root, x, 0, z); mesh(g, cyl(0.9, 1.3, 0.8, 6), paper(0x4a3aa8, 0.3), 0, -0.1, 0); halo(g, 0xffe890, 3.4, 0.35, 0, 1.4, 0); const r = mesh(g, new THREE.TorusGeometry(1.4, 0.05, 4, 24), light(0xffe890), 0, 0.35, 0); r.rotation.x = Math.PI / 2; anim.push((t) => r.scale.setScalar(1 + Math.sin(t * 3) * 0.08)); return g; }
  /* a fork: a folded paper gate with an emblem of the test it carries */
  function gate(test, x, y, z, s = 1) {
    const g = group(root, x, y, z); g.scale.setScalar(0.01); const C = { backbone: 0xfff0a0, lungs: 0x7ad8ff, milk: 0xffd0e8, shell: 0x5affb0, swims: 0xb08aff }[test];
    mesh(g, new THREE.TorusGeometry(1.25, 0.18, 5, 7), paper(C, 0.5)); halo(g, C, 4, 0.35);
    if (test === "backbone") for (let i = 0; i < 5; i++) mesh(g, ico(0.17), light(0xffffff), 0, -0.7 + i * 0.35, 0);
    if (test === "lungs") for (const k of [-0.33, 0.33]) mesh(g, ico(0.33, 1), light(0xff8ab0), k, 0, 0).scale.set(0.8, 1.4, 0.6);
    if (test === "milk") { mesh(g, new THREE.ConeGeometry(0.34, 0.6, 10), light(0xffffff), 0, 0.28, 0); mesh(g, new THREE.SphereGeometry(0.34, 10, 8), light(0xffffff), 0, -0.1, 0); }
    if (test === "shell") mesh(g, new THREE.SphereGeometry(0.6, 8, 4, 0, 6.283, 0, 1.57), paper(0x2ad88a, 0.5), 0, -0.2, 0);
    if (test === "swims") for (const k of [-0.3, 0, 0.3]) mesh(g, new THREE.TorusGeometry(0.5, 0.05, 4, 10, 2), light(0xffffff), 0, k - 0.3, 0).rotation.z = 0.57;
    let k = 0.01; anim.push((t, dt) => { if (k < 1) { k = Math.min(1, k + dt * 2); g.scale.setScalar(s * (k + Math.sin(k * Math.PI) * 0.2)); } g.rotation.y = Math.sin(t) * 0.25; }); return g;
  }
  function branch(a, b, color = 0x7affff) { const av = new THREE.Vector3(...a), bv = new THREE.Vector3(...b), d = bv.clone().sub(av); const m = mesh(root, cyl(0.07, 0.07, d.length(), 5), paper(color, 0.8)); m.position.copy(av).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); return m; }

  function clear() { scene.remove(root); root.traverse((o) => o.geometry && o.geometry.dispose()); root = new THREE.Group(); scene.add(root); anim = []; }
  let last = 0;
  function update(t, P, cam) {
    const dt = Math.min(0.05, Math.max(0, t - last)); last = t; for (const f of anim) f(t, dt); dome.position.copy(cam.position);
    S.sun.position.set(P.x + 5, 14, P.z + 6); S.sun.target.position.set(P.x, 0, P.z - 3); S.sun.target.updateMatrixWorld();
  }
  return { archive, coral, fan, sub, animal, station, plinth, gate, branch, clear, update, group: () => group(root) };
}
