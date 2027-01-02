/* Sunwing Run: a cel-painted forest with ink outlines. A fruit bat pup surfs an orange leaf sail over the canopy,
   into a magnified leaf, past a chloroplast harbour and up to a treetop village. Drawing only; sim.js holds the rules. */
export function world(S) {
  const { THREE, scene, renderer } = S;
  let root = new THREE.Group(); scene.add(root);
  const anim = [];
  const rnd = (n) => { const x = Math.sin(n * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };

  /* ---------- cel paint: three tones of light, and a dark ink shell round the important things ---------- */
  const ramp = new THREE.DataTexture(new Uint8Array([110, 110, 110, 190, 190, 190, 255, 255, 255]), 3, 1, THREE.RGBFormat); ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
  const mats = new Map();
  const toon = (color, o) => { if (o) return new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...o }); if (!mats.has(color)) mats.set(color, new THREE.MeshToonMaterial({ color, gradientMap: ramp })); return mats.get(color); };
  const flat = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
  const ink = flat(0x1d2b1c, { side: THREE.BackSide });
  const mesh = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };
  const outlined = (p, geo, mat, x = 0, y = 0, z = 0, k = 1.06) => { const m = mesh(p, geo, mat, x, y, z); const o = new THREE.Mesh(geo, ink); o.scale.setScalar(k); m.add(o); return m; };
  const group = (p = root, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const ball = (r, s = 18) => new THREE.SphereGeometry(r, s, Math.round(s * 0.7));
  const cyl = (a, b, h, s = 12) => new THREE.CylinderGeometry(a, b, h, s);
  const tube = (pts, r, s = 30) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), s, r, 8);
  /* a leaf blade lying flat, tip towards -z, with a midrib and side veins */
  function leafShape(w, l) { const s = new THREE.Shape(); s.moveTo(0, -l / 2); s.bezierCurveTo(w / 2, -l / 3, w / 2, l / 5, 0, l / 2); s.bezierCurveTo(-w / 2, l / 5, -w / 2, -l / 3, 0, -l / 2); const g = new THREE.ShapeGeometry(s, 18); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.pow(p.getX(i) / w, 2) * w * 0.55); g.computeVertexNormals(); return g; }
  function leaf(p, w, l, color, vein, x = 0, y = 0, z = 0) {
    const g = group(p, x, y, z); outlined(g, leafShape(w, l), toon(color, { side: THREE.DoubleSide }), 0, 0, 0, 1.0);
    const edge = new THREE.Mesh(leafShape(w * 1.07, l * 1.05), ink); edge.position.y = -0.03; g.add(edge);
    mesh(g, cyl(l * 0.006, l * 0.014, l * 0.95, 6), toon(vein), 0, 0.02, 0).rotation.x = Math.PI / 2;
    for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) { const v = mesh(g, cyl(l * 0.003, l * 0.006, w * 0.36, 5), toon(vein), s * w * 0.15, 0.06, i * l * 0.13); v.rotation.set(0, s * 0.62, Math.PI / 2); }
    return g;
  }

  /* ---------- sky, sun, far ridges, clouds and their shadows ---------- */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, fog: false, depthWrite: false,
    uniforms: { top: { value: new THREE.Color(0x3f9fe0) }, low: { value: new THREE.Color(0xfff0c0) } },
    vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader: "uniform vec3 top,low;varying vec3 p;void main(){vec3 d=normalize(p);vec3 c=mix(low,top,smoothstep(0.02,0.5,d.y));float s=max(dot(d,normalize(vec3(-0.45,0.32,-0.83))),0.0);c+=vec3(1.0,0.82,0.4)*(step(0.9985,s)*0.8+pow(s,40.0)*0.5);float ray=step(0.6,sin(atan(d.y-0.32,d.x+0.45)*22.0))*pow(s,6.0);c+=vec3(1.0,0.9,0.6)*ray*0.16;gl_FragColor=vec4(c,1.0);}" }));
  scene.add(sky); scene.background = new THREE.Color(0xbfe4e0); scene.fog = new THREE.Fog(0xcdeccf, 45, 130);
  S.hemi.color.set(0xfff8e0); S.hemi.groundColor.set(0x3f7a55); S.hemi.intensity = 0.62; S.sun.color.set(0xffdc96); S.sun.intensity = 0.95; renderer.shadowMap.enabled = false;
  const far = group(scene);
  for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1; const m = mesh(far, new THREE.ConeGeometry(10 + rnd(i) * 9, 18 + rnd(i + 3) * 16, 7), toon(i % 3 ? 0x6fb59a : 0x8fcbb0), s * (24 + rnd(i + 1) * 30), -10, -40 - rnd(i + 2) * 70); m.rotation.y = rnd(i) * 3; }
  const clouds = group(scene); for (let i = 0; i < 9; i++) { const c = group(clouds, (rnd(i) - 0.5) * 90, 14 + rnd(i + 1) * 12, -30 - rnd(i + 2) * 70); for (let k = 0; k < 5; k++) mesh(c, ball(2 + rnd(i * 7 + k) * 1.6, 12), flat(0xffffff, { fog: false }), k * 2.4 - 5, rnd(k + i) * 1.2, rnd(k) * 2).scale.y = 0.6; }
  const shade = group(scene); for (let i = 0; i < 6; i++) mesh(shade, new THREE.CircleGeometry(5 + rnd(i) * 3, 20), flat(0x0d3a2a, { transparent: true, opacity: 0.18, depthWrite: false }), (rnd(i + 5) - 0.5) * 26, -2.2, -i * 18).rotation.x = -Math.PI / 2;

  /* ---------- the canopy that rolls away below ---------- */
  function canopy(z0, z1, seed = 1) {
    const n = Math.round((z0 - z1) * 3.4), geo = new THREE.IcosahedronGeometry(1, 1), o = new THREE.Object3D(), c = new THREE.Color(), greens = [0x3f9e46, 0x57b84a, 0x2f8a52, 0x86c94a, 0x2a7a46];
    const im = new THREE.InstancedMesh(geo, toon(0xffffff), n), rim = new THREE.InstancedMesh(geo, ink, n);
    for (let i = 0; i < n; i++) {
      const x = (rnd(seed + i) - 0.5) * 52, z = z0 - rnd(seed + i + 900) * (z0 - z1), r = 0.9 + rnd(seed + i + 40) * 1.6;
      o.position.set(x, -5.2 + rnd(i + 7) * 1.4 + Math.abs(x) * 0.06, z); o.rotation.set(rnd(i) * 3, rnd(i + 1) * 6, 0); o.scale.set(r, r * 0.66, r); o.updateMatrix(); im.setMatrixAt(i, o.matrix); o.scale.multiplyScalar(1.07); o.updateMatrix(); rim.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(greens[Math.floor(rnd(i + 3) * 5)]));
    }
    root.add(rim, im); mesh(root, new THREE.PlaneGeometry(80, z0 - z1 + 30), toon(0x2c6b3f), 0, -7, (z0 + z1) / 2).rotation.x = -Math.PI / 2;
    for (let i = 0; i < (z0 - z1) / 9; i++) { const s = i % 2 ? 1 : -1, l = leaf(root, 3 + rnd(i) * 2, 5 + rnd(i + 2) * 3, 0x66c24a, 0xd6ef8a, s * (7.5 + rnd(i + 4) * 6), -2.8 + rnd(i) * 2, z0 - i * 9 - 5); l.rotation.set(0.15, rnd(i) * 6, s * 0.35); }
  }

  /* ---------- the pup: a fruit bat with a big fox-like face, a blue neckerchief, on a leaf board with an orange sail ---------- */
  function rider() {
    const g = group(scene), body = group(g), fur = toon(0xf0782a), cream = toon(0xfff0d6), dark = toon(0x5a2a18), wing = toon(0x7a3a2a, { side: THREE.DoubleSide });
    const board = leaf(body, 1.3, 2.7, 0x5cb83c, 0xd9f08a, 0, -0.04, -0.1);
    outlined(body, ball(0.33), fur, 0, 0.42, 0.15).scale.set(1, 1.15, 0.9);
    const head = group(body, 0, 0.95, 0.1); outlined(head, ball(0.3), fur).scale.set(1.08, 0.95, 1); outlined(head, ball(0.14, 14), cream, 0, -0.08, -0.25).scale.set(1, 0.8, 1.15); mesh(head, ball(0.05, 10), dark, 0, -0.04, -0.42);
    for (const s of [-1, 1]) { mesh(head, ball(0.055, 10), dark, s * 0.13, 0.06, -0.26); mesh(head, ball(0.018, 6), flat(0xffffff), s * 0.12, 0.08, -0.305); const ear = outlined(head, new THREE.ConeGeometry(0.14, 0.42, 12), fur, s * 0.2, 0.34, 0.02); ear.rotation.z = -s * 0.32; mesh(ear, new THREE.ConeGeometry(0.075, 0.26, 10), dark, 0, -0.03, -0.07); }
    const scarf = outlined(body, new THREE.TorusGeometry(0.24, 0.085, 8, 20), toon(0x2c5fb8), 0, 0.72, 0.12); scarf.rotation.x = Math.PI / 2;
    const tail = outlined(body, new THREE.ConeGeometry(0.17, 0.75, 4), toon(0x2c5fb8), 0, 0.6, 0.55); tail.rotation.x = 1.35; tail.scale.z = 0.25;
    /* wings: a scalloped membrane, the thing that makes this a bat */
    const ws = new THREE.Shape(); ws.moveTo(0, 0.2); ws.lineTo(0.55, 0.5); ws.lineTo(0.5, -0.3); ws.quadraticCurveTo(0.3, -0.1, 0, -0.24);
    const wt = new THREE.Shape(); wt.moveTo(0, 0.5); wt.lineTo(0.5, 0.24); wt.quadraticCurveTo(0.27, 0.14, 0.27, -0.16); wt.quadraticCurveTo(0.07, -0.02, -0.05, -0.3);
    const wings = [-1, 1].map((s) => { const p = group(body, s * 0.24, 0.52, 0.18), m = outlined(p, new THREE.ShapeGeometry(ws), wing, 0, 0, 0, 1.0); m.scale.x = s; const tip = group(p, s * 0.55, 0, 0); outlined(tip, new THREE.ShapeGeometry(wt), wing, 0, 0, 0, 1.0).scale.x = s; p.userData.tip = tip; return p; });
    for (const s of [-1, 1]) outlined(body, ball(0.11, 10), fur, s * 0.18, 0.1, 0.2);
    const mast = group(body, 0, 0, -0.55); outlined(mast, cyl(0.045, 0.055, 2.5), toon(0x8a5a2a), 0, 1.25, 0, 1.3);
    const sail = group(mast, 0, 1.55, 0); const lean = group(sail, 0.8, 0.35, -0.05); lean.rotation.z = -0.5; const blade = leaf(lean, 1.7, 2.6, 0xf5650f, 0xffc04a); blade.rotation.x = Math.PI / 2 - 0.15; blade.children[0].material.emissive.set(0x2a0a00); blade.children[1].visible = false; /* the flat ink edge would hide the sail from in front */
    return { g, head, mast,
      pose(t, { fold = 0, bank = 0, pitch = 0, idle = false } = {}) {
        body.rotation.z = bank; body.rotation.x = pitch;
        sail.scale.set(1 - fold * 0.55, 1 - fold * 0.2, 1); sail.rotation.y = Math.sin(t * 2.4) * 0.1;
        wings.forEach((w, i) => { const e = i ? 1 : -1, f = idle ? 2 : 6; w.rotation.z = e * (fold > 0.5 ? -0.7 : 0.18 + Math.sin(t * f) * 0.18); w.userData.tip.rotation.z = e * (fold > 0.5 ? -0.5 : Math.sin(t * f - 1.1) * 0.32); });
        head.rotation.y = idle ? Math.sin(t * 0.9) * 0.3 : bank * -0.5;
      } };
  }

  /* ---------- things to reach ---------- */
  function halo(g, color, r) { mesh(g, new THREE.TorusGeometry(r, 0.06, 6, 28), flat(color, { transparent: true, opacity: 0.8 })); }
  function drop(x, y, z) { const g = group(root, x, y, z), d = group(g); outlined(d, ball(0.34), toon(0x45b8ff), 0, 0, 0, 1.08); outlined(d, new THREE.ConeGeometry(0.24, 0.42, 14), toon(0x45b8ff), 0, 0.42, 0, 1.08); mesh(d, ball(0.09, 8), flat(0xffffff), -0.12, 0.1, 0.3); halo(g, 0xaee4ff, 0.7); anim.push((t) => (d.position.y = Math.sin(t * 3 + z) * 0.12)); return g; }
  function co2(x, y, z) { const g = group(root, x, y, z), m = group(g); outlined(m, ball(0.3), toon(0x39424a), 0, 0, 0, 1.09); for (const s of [-1, 1]) outlined(m, ball(0.25), toon(0xe8453c), s * 0.48, 0, 0, 1.09); mesh(m, ball(0.07, 8), flat(0xffd23f), 0, 0.3, 0.14); halo(g, 0xffffff, 0.95); anim.push((t) => (m.rotation.z = Math.sin(t * 2 + x) * 0.5)); return g; }
  function sugar(x, y, z) { const g = group(root, x, y, z), s = group(g); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; outlined(s, ball(0.19, 10), toon(i ? 0xfff4d8 : 0xffd23f), Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0, 1.1); } halo(g, 0xffd23f, 0.85); anim.push((t) => (s.rotation.z = t * 1.4)); return g; }
  /* a little flag beside the flight line: the next place to go */
  function ring(x, y, z, color = 0xffd23f, r = 1.6) { const g = group(root, x, y, z); const a = outlined(g, new THREE.TorusGeometry(r, 0.13, 8, 36), toon(color), 0, 0, 0, 1.0); mesh(a, new THREE.TorusGeometry(r, 0.19, 8, 36), ink).position.z = -0.12; mesh(g, cyl(0.05, 0.05, 1.6, 6), toon(0x8a5a2a), r + 0.1, 0.9, 0); const f = mesh(g, new THREE.PlaneGeometry(0.9, 0.55), toon(color, { side: THREE.DoubleSide }), r + 0.55, 1.45, 0); anim.push((t) => (f.rotation.y = Math.sin(t * 5 + z) * 0.35)); g.userData.light = () => a.material = toon(0xfff6c0); return g; }
  function updraft(x, z) { const g = group(root, x, 0, z); const l = []; for (let i = 0; i < 14; i++) l.push(mesh(g, new THREE.TorusGeometry(0.5 + rnd(i) * 0.9, 0.04, 5, 20, 4), flat(0xffe0a0, { transparent: true, opacity: 0.7 }))); anim.push((t) => l.forEach((m, i) => { m.position.y = ((t * 2.2 + i * 0.6) % 8) - 2; m.rotation.set(Math.PI / 2, 0, t * 3 + i); })); return g; }

  /* ---------- the seed, its root and the xylem ---------- */
  function sprout(x, y, z) {
    const g = group(root, x, y, z);
    mesh(g, new THREE.BoxGeometry(16, 5, 3), toon(0x8a5a34), 0, -3.4, -1.8);
    for (let i = 0; i < 40; i++) outlined(g, new THREE.IcosahedronGeometry(0.12 + rnd(i) * 0.22, 0), toon(0x6a4226), (rnd(i + 1) - 0.5) * 12, -1.2 - rnd(i + 2) * 4, -0.2, 1.1);
    const coat = outlined(g, ball(1.3, 24), toon(0x9a5a2a), 0.4, 0, 0, 1.04); coat.scale.set(1.25, 0.85, 0.8); const food = outlined(g, ball(1.05, 24), toon(0xfff0a0), -0.95, 0.12, 0.62, 1.05); food.scale.set(1.1, 0.8, 0.8);
    const rootG = group(g, -0.4, -0.6, 0.6); const main = outlined(rootG, tube([[0, 0, 0], [-0.2, -1.2, 0], [0.25, -2.4, 0], [0, -3.6, 0]], 0.16), toon(0xf4f0c0), 0, 0, 0, 1.0);
    const hairs = group(rootG); for (let i = 0; i < 46; i++) { const h = mesh(hairs, cyl(0.012, 0.012, 0.6, 4), toon(0xffffff), (i % 2 ? 0.3 : -0.3), -1.4 - (i / 46) * 2.2, rnd(i) * 0.3); h.rotation.z = Math.PI / 2 + (rnd(i) - 0.5) * 0.8; }
    const shoot = group(g, -0.2, 0.7, 0.3); outlined(shoot, tube([[0, 0, 0], [0.1, 1, 0], [-0.1, 2, 0]], 0.13), toon(0x9fd84a), 0, 0, 0, 1.0); for (const s of [-1, 1]) leaf(shoot, 0.9, 1.3, 0x77cc44, 0xd9f08a, s * 0.6, 2.05, 0).rotation.set(0.9, s * 1.3, 0);
    const drops = []; for (let i = 0; i < 6; i++) { const d = drop((i % 2 ? 1 : -1) * (1.2 + rnd(i) * 0.8) - 0.4, -1.6 - i * 0.45, 0.8); g.add(d); d.scale.setScalar(0.5); drops.push(d); }
    g.userData.grow = (k) => { main.scale.y = Math.max(0.05, k); hairs.visible = k > 0.55; food.scale.set(1.1 - k * 0.25, 0.8 - k * 0.18, 0.8 - k * 0.18); coat.scale.set(1.25 + k * 0.2, 0.85 + k * 0.16, 0.8 + k * 0.1); shoot.scale.setScalar(Math.max(0.01, (k - 0.5) * 2)); drops.forEach((d, i) => (d.visible = k < 0.4 + i * 0.1)); };
    g.userData.grow(0); return g;
  }
  /* a current of water up a xylem vessel, or sugar along phloem: a clear tube with beads that travel */
  function stream(z0, z1, color, x = 0, y = 3, r = 3.2) {
    const g = group(root, x, y, 0), beads = [];
    for (let i = 0; i <= (z0 - z1) / 6; i++) mesh(g, new THREE.TorusGeometry(r, 0.11, 6, 30), flat(color, { transparent: true, opacity: 0.45 }), 0, 0, z0 - i * 6);
    for (let i = 0; i < 60; i++) beads.push(mesh(g, ball(0.09, 6), flat(color)));
    anim.push((t) => beads.forEach((b, i) => { const k = (t * 0.16 + rnd(i)) % 1; b.position.set(Math.cos(i * 2.4) * r * 0.9, Math.sin(i * 2.4) * r * 0.9, z0 - (z0 - z1) * k); }));
    return g;
  }
  /* a swollen cushion of cells that rises as it takes in water */
  function platform(x, z) { const g = group(root, x, -1, z); const top = outlined(g, ball(1.8, 24), toon(0x8fd84a), 0, 0, 0, 1.03); top.scale.set(1.4, 0.35, 1); mesh(g, cyl(0.3, 0.45, 4, 10), toon(0x5a9a3a), 0, -2.2, 0); g.userData.swell = (k) => { g.position.y = -1 + k * 2; top.scale.set(1.4 + k * 0.4, 0.35 + k * 0.3, 1 + k * 0.3); }; return g; }

  /* ---------- inside the magnified leaf ---------- */
  function bigLeaf(z, len = 60) { const l = leaf(root, 46, len, 0x6fc43e, 0xd6f27a, 0, -3.4, z - len / 2); for (let i = 0; i < 90; i++) { const c = mesh(root, ball(0.9 + rnd(i), 10), toon(rnd(i) > 0.5 ? 0x80d048 : 0x62b838), (rnd(i + 1) - 0.5) * 30, -3.3, z - rnd(i + 2) * len * 0.8); c.scale.y = 0.12; } return l; }
  /* a pore between two bean-shaped guard cells that flex */
  function stoma(z, y = 3) {
    const g = group(root, 0, y, z); const lips = [-1, 1].map((s) => { const m = outlined(g, new THREE.TorusGeometry(3.2, 0.95, 14, 26, Math.PI), toon(0x3f9a3a), s * 0.4, 0, 0, 1.0); mesh(m, new THREE.TorusGeometry(3.2, 1.06, 12, 26, Math.PI), ink).position.z = -0.4; m.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; for (let i = 0; i < 9; i++) { const a = (i + 0.5) / 9 * Math.PI; mesh(m, ball(0.26, 8), toon(0x2f7a2a), Math.cos(a) * 3.2, Math.sin(a) * 3.2, 0.85); } return m; });
    mesh(g, new THREE.RingGeometry(5, 16, 40), toon(0x8fd84a, { side: THREE.DoubleSide }), 0, 0, -0.8);
    let open = 0.3; g.userData.open = (k) => (open = k); anim.push((t) => lips.forEach((m, i) => (m.position.x = (i ? 1 : -1) * (0.15 + open * 1.1 + Math.sin(t * 2) * 0.08)))); return g;
  }
  /* chloroplast harbour: stacks of green discs, a wooden dock, lanterns and still water */
  function harbour(z) {
    const g = group(root, 0, -2, z);
    mesh(g, new THREE.PlaneGeometry(60, 34), toon(0x2fae8a, { transparent: true, opacity: 0.9 }), 0, -0.3, 0).rotation.x = -Math.PI / 2;
    for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, x = s * (6 + rnd(i) * 9), zz = -6 + (rnd(i + 3) - 0.5) * 20; const n = 3 + Math.floor(rnd(i + 5) * 5); for (let k = 0; k < n; k++) outlined(g, cyl(1.6, 1.6, 0.42, 22), toon(k % 2 ? 0x4fb83a : 0x3a9a30), x, k * 0.52, zz, 1.04); }
    outlined(g, cyl(3.2, 3.2, 0.35, 28), toon(0xd99a4a), 0, 0.1, 0, 1.02); mesh(g, cyl(1.5, 1.5, 0.06, 24), flat(0xffe68a), 0, 0.32, 0);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; outlined(g, cyl(0.12, 0.14, 1.4), toon(0x8a5a2a), Math.cos(a) * 3, 0.3, Math.sin(a) * 3, 1.2); outlined(g, ball(0.24, 10), flat(0xffd86a), Math.cos(a) * 3, 1.1, Math.sin(a) * 3, 1.15); }
    const bubbles = []; for (let i = 0; i < 18; i++) bubbles.push(mesh(g, ball(0.2 + rnd(i) * 0.15, 10), flat(0xd8fbff, { transparent: true, opacity: 0.75 })));
    let o2 = 0; g.userData.bubble = () => (o2 = 1);
    anim.push((t) => bubbles.forEach((b, i) => { const k = (t * 0.35 + rnd(i)) % 1; b.visible = !!o2; b.position.set(Math.sin(i * 1.7) * 2.4 + Math.sin(t * 2 + i) * 0.2, 0.4 + k * 7, Math.cos(i * 1.7) * 2); }));
    return g;
  }
  /* a mirror on a post and the beam it throws */
  function mirror(x, y, z, to) {
    const g = group(root, x, y, z); outlined(g, cyl(0.14, 0.18, 3), toon(0x8a5a2a), 0, -1.5, 0, 1.2); const disc = group(g); outlined(disc, cyl(1.1, 1.1, 0.16, 28), toon(0xeaf8ff), 0, 0, 0, 1.06).rotation.x = Math.PI / 2;
    const beamGeo = cyl(0.55, 0.55, 1, 14); beamGeo.translate(0, 0.5, 0); const beamM = flat(0xffc400, { transparent: true, opacity: 0.72, depthWrite: false, fog: false });
    const out = mesh(root, beamGeo, beamM, x, y, z), inc = mesh(root, beamGeo, beamM, x, y, z);
    const up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
    d.set(4, 9, 3); inc.scale.set(1, d.length(), 1); inc.quaternion.setFromUnitVectors(up, d.clone().normalize());
    g.userData.aim = (k) => { const off = (k - 0.68) * 16; d.set(to.x + off - x, to.y - y, to.z - z); out.scale.set(1, d.length(), 1); out.quaternion.setFromUnitVectors(up, d.clone().normalize()); disc.rotation.y = (k - 0.5) * 1.6; return Math.abs(off) < 1.4; };
    g.userData.aim(0.1); return g;
  }

  /* ---------- the tree: trunk, branches, the village that unfolds ---------- */
  function trunk(x, y, z, h = 16, r = 1.5) { const g = group(root, x, y, z); outlined(g, cyl(r * 0.6, r, h, 14), toon(0x8a5630), 0, h / 2, 0, 1.04); for (let i = 0; i < 5; i++) { const a = i * 1.9, yy = h * (0.45 + i * 0.12); outlined(g, tube([[0, yy, 0], [Math.cos(a) * 3, yy + 1, Math.sin(a) * 2], [Math.cos(a) * 5.5, yy + 2.6, Math.sin(a) * 3]], 0.3), toon(0x8a5630), 0, 0, 0, 1.0); for (let k = 0; k < 7; k++) outlined(g, new THREE.IcosahedronGeometry(0.9 + rnd(i * 9 + k) * 0.6, 1), toon(k % 3 === 0 ? 0xff9ec4 : k % 2 ? 0x57b84a : 0x3f9e46), Math.cos(a) * 5.5 + (rnd(k) - 0.5) * 3, yy + 3 + rnd(k + 2) * 1.6, Math.sin(a) * 3 + (rnd(k + 4) - 0.5) * 2, 1.07); } return g; }
  /* kind "wood": huts on decks of new cellulose. kind "fruit": round seed-rich fruit houses. */
  function house(x, y, z, kind = "wood") {
    const g = group(root, x, y, z);
    outlined(g, cyl(1.7, 1.5, 0.3, 14), toon(0xc8904a), 0, 0, 0, 1.04);
    if (kind === "fruit") { outlined(g, ball(1.05, 22), toon(0xff6f7d), 0, 1.15, 0, 1.05); leaf(g, 0.9, 1.3, 0x57b84a, 0xd6ef8a, 0.3, 2.3, 0).rotation.z = 0.3; mesh(g, ball(0.34, 12), flat(0xffe08a), 0, 0.95, 0.92).scale.z = 0.4; }
    else { outlined(g, cyl(0.95, 1.05, 1.3, 10), toon(0xf2d29a), 0, 0.8, 0, 1.05); outlined(g, new THREE.ConeGeometry(1.5, 1.2, 10), toon(0xd9543a), 0, 2.05, 0, 1.05); mesh(g, new THREE.PlaneGeometry(0.46, 0.7), flat(0x5a2a18), 0, 0.55, 1.06); mesh(g, ball(0.18, 10), flat(0xffe08a), 0.55, 1, 0.9); }
    g.scale.setScalar(0.01); let k = 0, on = false, clock = 0; g.userData.open = () => (on = true);
    anim.push((t) => { const dt = Math.min(0.05, clock ? t - clock : 0); clock = t; if (!on || k >= 1) return; k = Math.min(1, k + dt * 1.6); g.scale.setScalar(Math.max(0.01, k + Math.sin(k * Math.PI) * 0.18)); }); return g;
  }
  function bridge(a, b) { const g = group(root); const n = 12, planks = []; for (let i = 0; i <= n; i++) { const k = i / n, m = outlined(g, new THREE.BoxGeometry(1.2, 0.14, 0.42), toon(0xc8904a), a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * 0.6, a[2] + (b[2] - a[2]) * k, 1.1); m.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2]); m.visible = false; planks.push(m); } let at = -1, clock = 0, sum = 0; g.userData.open = () => (at = 0); anim.push((t) => { const dt = Math.min(0.05, clock ? t - clock : 0); clock = t; if (at < 0 || at >= planks.length) return; if ((sum += dt) > 0.09) { sum = 0; planks[at++].visible = true; } }); return g; }
  /* a ribbon of carbon dots winding into the wood */
  function ribbon(pts, n = 40) { const g = group(root), c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), dots = []; for (let i = 0; i < n; i++) dots.push(outlined(g, ball(0.17, 8), toon(i % 5 ? 0x39424a : 0xffd23f), 0, 0, 0, 1.15)); anim.push((t) => dots.forEach((d, i) => d.position.copy(c.getPoint((i / n + t * 0.07) % 1)))); return g; }
  /* a flock of little birds wheeling, and petals from the pup's sneeze */
  function flock(x, y, z, n = 16) { const birds = []; for (let i = 0; i < n; i++) { const b = group(root, x, y, z); mesh(b, ball(0.16, 8), toon([0xffd23f, 0xff6f7d, 0x45b8ff, 0xffffff][i % 4])).scale.z = 1.5; birds.push([b, [-1, 1].map((s) => { const w = group(b); mesh(w, new THREE.BoxGeometry(0.26, 0.03, 0.22), toon(0xffffff), s * 0.13, 0, 0); const tip = group(w, s * 0.26, 0, 0); mesh(tip, new THREE.BoxGeometry(0.26, 0.025, 0.14), toon(0xffffff), s * 0.13, 0, 0.02); w.userData.tip = tip; return w; })]); } anim.push((t) => birds.forEach(([b, w], i) => { const a = t * 0.8 + (i / n) * Math.PI * 2; b.position.set(x + Math.cos(a) * (4 + rnd(i) * 3), y + Math.sin(a * 2 + i) * 1.2 + rnd(i + 1) * 2, z + Math.sin(a) * 3); b.rotation.y = -a; w.forEach((q, j) => { const e = j ? 1 : -1; q.rotation.z = e * Math.sin(t * 13 + i) * 0.55; q.userData.tip.rotation.z = e * Math.sin(t * 13 + i - 1.1) * 0.75; }); })); }
  function sneeze(x, y, z) { const g = group(root, x, y, z), ps = []; for (let i = 0; i < 40; i++) { const p = mesh(g, new THREE.CircleGeometry(0.11, 7), flat([0xff9ec4, 0xffffff, 0xffd1e2][i % 3], { side: THREE.DoubleSide })); ps.push(p); } let born = null; anim.push((t) => { born ??= t; const a = t - born; g.visible = a < 3; ps.forEach((p, i) => { const s = rnd(i) * 6.3, v = 1 + rnd(i + 1) * 2.5; p.position.set(Math.cos(s) * v * a, (rnd(i + 2) * 3) * a - 1.3 * a * a, -a * (1 + rnd(i + 3) * 2)); p.rotation.set(t * 5 + i, t * 3, 0); }); }); return g; }

  function clear() { scene.remove(root); root.traverse((o) => o.geometry && o.geometry.dispose()); root = new THREE.Group(); scene.add(root); anim.length = 0; }
  function update(t, P) {
    for (const f of anim) f(t);
    sky.position.set(P.x, P.y, P.z); far.position.z = P.z; clouds.position.set(Math.sin(t * 0.03) * 8, 0, P.z); shade.position.z = Math.floor(P.z / 18) * 18 + ((t * 2) % 18);
    S.sun.position.set(P.x - 8, P.y + 12, P.z + 4); S.sun.target.position.set(P.x, P.y, P.z - 4); S.sun.target.updateMatrixWorld();
  }
  return { canopy, leaf, rider, drop, co2, sugar, ring, updraft, sprout, stream, platform, bigLeaf, stoma, harbour, mirror, trunk, house, bridge, ribbon, flock, sneeze, clear, update };
}
