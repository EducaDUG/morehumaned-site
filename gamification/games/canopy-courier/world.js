/* The forest above the clouds: giant trees, swaying leaves, waterfalls, mist, treetop nurseries, Pip the sugar glider and the plants.
   It only draws. game.js decides what happens. Forward is -z. */
export const DECK_Y = 8, STATIONS = [-180, -360, -540, -720, -900];
const TAU = Math.PI * 2, rand = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(4211), ran = (a, b) => a + rand() * (b - a), pick = (a) => a[Math.floor(rand() * a.length)];

export function forest(S) {
  const { THREE, scene, renderer } = S;
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.86;
  const lin = (h) => new THREE.Color(h).convertSRGBToLinear();
  const mats = new Map();
  const M = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: lin(c), roughness: 0.8, ...o, ...(o.emissive !== undefined ? { emissive: lin(o.emissive) } : {}) })); return mats.get(k); };
  const Gm = { ball: new THREE.SphereGeometry(1, 20, 14), low: new THREE.IcosahedronGeometry(1, 1), box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(1, 1, 1, 12), taper: new THREE.CylinderGeometry(0.72, 1, 1, 14), pot: new THREE.CylinderGeometry(1, 0.72, 1, 18), cone: new THREE.ConeGeometry(1, 1, 12), torus: new THREE.TorusGeometry(1, 0.06, 8, 40) };
  const add = (p, g, m, sx, sy, sz, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(typeof g === "string" ? Gm[g] : g, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
  const group = (p = scene, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const tex = (w, h, draw, repeat) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; };
  const glowTex = tex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const glow = (p, color, size, x, y, z, opacity = 1, additive = true) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending })); s.scale.set(size, size, 1); s.position.set(x, y, z); p.add(s); return s; };
  const uTime = { value: 0 };

  /* ---------- sky and light ---------- */
  const skyU = { top: { value: new THREE.Color(0x3f7fc4) }, mid: { value: new THREE.Color(0xc4d6d2) }, low: { value: new THREE.Color(0xffbf73) }, sun: { value: new THREE.Vector3(0.12, 0.1, -1).normalize() } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform vec3 top,mid,low,sun; varying vec3 d; void main(){ float h=d.y; vec3 c=mix(low,mid,smoothstep(0.,.22,h)); c=mix(c,top,smoothstep(.2,.75,h)); float s=max(dot(normalize(d),sun),0.); c+=vec3(1.,.82,.5)*(pow(s,600.)*1.6+pow(s,14.)*.45); gl_FragColor=vec4(c,1.); }" }));
  scene.add(dome);
  scene.fog = new THREE.Fog(0xaebfac, 62, 230);
  S.camera.far = 900; S.camera.updateProjectionMatrix();
  S.hemi.color.set(0xcfeaff); S.hemi.groundColor.set(0x3c5a2c); S.hemi.intensity = 0.55;
  S.sun.color.set(0xffdfae); S.sun.intensity = 1.7; S.sun.position.set(16, 30, 8);
  Object.assign(S.sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, far: 90 }); S.sun.shadow.camera.updateProjectionMatrix(); S.sun.shadow.bias = -0.0008;

  /* ---------- textures ---------- */
  const bark = tex(256, 512, (x, w, h) => { x.fillStyle = "#7a5436"; x.fillRect(0, 0, w, h); for (let i = 0; i < 520; i++) { x.strokeStyle = pick(["#5a3b25", "#8d6440", "#4a2f1e", "#9a7450"]); x.lineWidth = ran(1, 5); const px = ran(0, w), py = ran(-50, h); x.beginPath(); x.moveTo(px, py); x.bezierCurveTo(px + ran(-8, 8), py + 30, px + ran(-8, 8), py + 60, px + ran(-6, 6), py + ran(50, 130)); x.stroke(); } for (let i = 0; i < 90; i++) { x.fillStyle = pick(["#5e8a3a", "#79a84a", "#456b2c"]); x.beginPath(); x.ellipse(ran(0, w), ran(0, h), ran(3, 16), ran(2, 9), 0, 0, TAU); x.fill(); } }, [2, 3]);
  const leafTex = tex(256, 256, (x) => { for (let i = 0; i < 110; i++) { const a = ran(0, TAU), d = Math.sqrt(rand()) * 100, px = 128 + Math.cos(a) * d, py = 128 + Math.sin(a) * d, r = ran(12, 24), rot = ran(0, TAU); x.save(); x.translate(px, py); x.rotate(rot); x.fillStyle = pick(["#ffffff", "#e4f2c8", "#c6e08e", "#a9cc74", "#f4ffd8"]); x.beginPath(); x.moveTo(-r, 0); x.quadraticCurveTo(0, -r * 0.62, r, 0); x.quadraticCurveTo(0, r * 0.62, -r, 0); x.fill(); x.strokeStyle = "rgba(60,90,30,.55)"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-r, 0); x.lineTo(r, 0); x.stroke(); x.restore(); } });
  const planks = tex(256, 256, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = pick(["#a8743f", "#96652f", "#b8844d", "#8a5a2a"]); x.fillRect(i * 32, 0, 32, 256); x.fillStyle = "#4a2f18"; x.fillRect(i * 32, 0, 2, 256); for (let k = 0; k < 16; k++) { x.fillStyle = "rgba(60,35,15,.35)"; x.fillRect(i * 32 + ran(4, 28), ran(0, 256), 1.5, ran(8, 40)); } } }, [2, 2]);

  /* ---------- swaying leaf clusters ---------- */
  const cluster = (() => { const p = [], u = [], n = [], ix = []; [[0, 0], [Math.PI / 3, 0], [-Math.PI / 3, 0], [0, Math.PI / 2]].forEach(([ry, rx], q) => { const e = new THREE.Euler(rx, ry, 0); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { const v = new THREE.Vector3(a, b, 0).applyEuler(e); p.push(v.x, v.y, v.z); u.push((a + 1) / 2, (b + 1) / 2); n.push(v.x * 0.3, 0.9, v.z * 0.3); }); const o = q * 4; ix.push(o, o + 1, o + 2, o, o + 2, o + 3); }); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g; })();
  const leafMat = (color, glowK = 0.22) => { const m = new THREE.MeshStandardMaterial({ map: leafTex, color: lin(color), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75, emissive: lin(color), emissiveIntensity: glowK, emissiveMap: leafTex });
    m.onBeforeCompile = (s) => { s.uniforms.uTime = uTime; s.vertexShader = "uniform float uTime;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n#ifdef USE_INSTANCING\n float ph=instanceMatrix[3].x*.21+instanceMatrix[3].z*.17; transformed.x+=sin(uTime*1.4+ph)*.09*(position.y+1.); transformed.z+=cos(uTime*1.1+ph)*.06*(position.y+1.);\n#endif"); }; return m; };
  const leaves = [], dummy = new THREE.Object3D();
  const spots = [[], [], [], [], []];
  const clump = (x, y, z, s, k = Math.floor(rand() * 4)) => spots[k].push([x, y, z, s]);

  /* ---------- the giant trees, on both sides all the way ---------- */
  const trunkMat = new THREE.MeshStandardMaterial({ map: bark, color: lin(0xd9c3aa), roughness: 0.95 });
  const trunks = [], boughs = [];
  for (let z = 40; z > -1030; z -= 13) for (const side of [-1, 1]) {
    const near = rand() < 0.62, x = side * (near ? ran(14, 24) : ran(28, 52)), r = ran(1.6, 3.6), zz = z + ran(-4, 4);
    trunks.push([x, zz, r]);
    for (let i = 0; i < 9; i++) clump(x + ran(-9, 9), ran(24, 40), zz + ran(-9, 9), ran(3, 6));
    for (let i = 0; i < 4; i++) clump(x - side * ran(1, 6), ran(2, 20), zz + ran(-5, 5), ran(1.2, 3));
    for (let i = 0; i < 4; i++) clump(x + ran(-8, 8), ran(-12, -2), zz + ran(-7, 7), ran(3, 6), 1);
    for (let b = 0; b < 3; b++) { const y = ran(-4, 26), len = near ? ran(4, 8) : ran(8, 15), dz = ran(-5, 5); boughs.push({ x, y, z: zz, side, len, dz }); for (let i = 0; i < 3; i++) clump(x - side * len * ran(0.75, 1.1), y + len * 0.34 + ran(-0.6, 1.4), zz + dz + ran(-2, 2), ran(1.1, 2.4)); }
  }
  for (let z = 30; z > -1020; z -= 6) for (const side of [-1, 1]) clump(side * ran(55, 90), ran(-6, 26), z + ran(-3, 3), ran(8, 14), pick([0, 1]));
  const tm = new THREE.InstancedMesh(Gm.taper, trunkMat, trunks.length); trunks.forEach(([x, z, r], i) => { dummy.position.set(x, 10, z); dummy.scale.set(r, 66, r); dummy.rotation.set(0, ran(0, TAU), 0); dummy.updateMatrix(); tm.setMatrixAt(i, dummy.matrix); }); tm.frustumCulled = false; scene.add(tm);

  const boughGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.35, 0.04, 0.3), new THREE.Vector3(0.7, 0.2, 0.7), new THREE.Vector3(1, 0.34, 1)]), 12, 0.065, 6);
  { const bm = new THREE.InstancedMesh(boughGeo, trunkMat, boughs.length); boughs.forEach((b, i) => { dummy.position.set(b.x - b.side, b.y, b.z); dummy.rotation.set(0, 0, 0); dummy.scale.set(-b.side * b.len, b.len, b.dz); dummy.updateMatrix(); bm.setMatrixAt(i, dummy.matrix); }); bm.material = trunkMat.clone(); bm.material.side = THREE.DoubleSide; bm.frustumCulled = false; scene.add(bm); }
  [0x6fb83f, 0x2f7f45, 0xa4cc3c, 0x3f9a62, 0xe58fb0].forEach((color, k) => {
    if (k === 4) for (let i = 0; i < 150; i++) clump((rand() < 0.5 ? -1 : 1) * ran(9, 22), ran(1, 24), ran(-1000, 20), ran(0.8, 1.7), 4);
    const list = spots[k], m = new THREE.InstancedMesh(cluster, leafMat(color, k === 4 ? 0.45 : 0.2), list.length);
    list.forEach(([x, y, z, s], i) => { dummy.position.set(x, y, z); dummy.scale.set(s, s * 0.72, s); dummy.rotation.set(0, ran(0, TAU), 0); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); });
    m.frustumCulled = false; scene.add(m); leaves.push(m);
  });
  /* hanging vines, mushroom shelves and branch bridges to pass under */
  for (let i = 0; i < 150; i++) { const x = (rand() < 0.5 ? -1 : 1) * ran(10, 20), z = ran(-1000, 20), len = ran(8, 20); add(scene, "cyl", M(0x4d7a2a), 0.07, len, 0.07, x, 28 - len / 2, z).castShadow = false; clump(x, 28 - len, z, 0.7, 2); }
  spots[2].length && (() => { const extra = spots[2].slice(-150), m = new THREE.InstancedMesh(cluster, leafMat(0x9fd04a), extra.length); extra.forEach(([x, y, z, s], i) => { dummy.position.set(x, y, z); dummy.scale.set(s, s, s); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }); scene.add(m); })();
  trunks.filter((t) => Math.abs(t[0]) < 25).forEach(([x, z, r], i) => { if (i % 3) return; for (let k = 0; k < 3; k++) add(scene, "ball", M(pick([0xf2a53c, 0xe8673c, 0xf6dfa0]), { emissive: 0x6a2a10, emissiveIntensity: 0.4 }), 1.5 - k * 0.3, 0.28, 1.5 - k * 0.3, x - Math.sign(x) * r * 0.9, ran(2, 6) + k * 1.3, z + k * 0.4); });
  STATIONS.forEach((sz, n) => [50, 105].forEach((back, k) => {
    const z = sz + back, curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-22, 17, z + 4), new THREE.Vector3(-8, 24 + k, z), new THREE.Vector3(8, 23.5 - k, z - 2), new THREE.Vector3(22, 18, z + 3)]);
    add(scene, new THREE.TubeGeometry(curve, 30, 0.55 + (n % 2) * 0.2, 8), trunkMat, 1, 1, 1);
    for (let i = 1; i < 12; i++) { const p = curve.getPoint(i / 12); if (i % 2) { add(scene, "cyl", M(0x6b4a2c), 0.05, 1.8, 0.05, p.x, p.y - 1.2, p.z); glow(scene, 0xffc766, 1.8, p.x, p.y - 2.3, p.z, 0.75); add(scene, "ball", M(0xffd27a, { emissive: 0xffa53a, emissiveIntensity: 1.2 }), 0.3, 0.38, 0.3, p.x, p.y - 2.3, p.z); } }
  }));

  /* a village in the trees: decks, lantern windows, glass-roofed seed houses full of green */
  const hutWood = M(0x9a6b3c), hutRoof = M(0xb8733a), brassM = M(0xd9a94e, { metalness: 0.7, roughness: 0.3 }), domeM = M(0xbfeaff, { transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.3, depthWrite: false }), greenM = M(0x5fb53a, { emissive: 0x1d4a0c });
  const house = (x, y, z, k, glassy) => { const g = group(scene, x, y, z); g.scale.setScalar(k); add(g, "cyl", hutWood, 3.6, 0.35, 3.6, 0, 0, 0); add(g, "torus", hutWood, 3.5, 3.5, 3, 0, 1, 0).rotation.x = Math.PI / 2;
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; add(g, "cyl", hutWood, 0.08, 1, 0.08, Math.cos(a) * 3.5, 0.6, Math.sin(a) * 3.5); }
    if (glassy) { const d = add(g, new THREE.SphereGeometry(2.7, 20, 10, 0, TAU, 0, Math.PI / 2), domeM, 1, 1, 1, 0, 1.1, 0); d.castShadow = false; for (let i = 0; i < 4; i++) add(g, new THREE.TorusGeometry(2.72, 0.05, 6, 24, Math.PI), brassM, 1, 1, 1, 0, 1.1, 0).rotation.y = (i * Math.PI) / 4; add(g, "cyl", hutWood, 2.7, 0.9, 2.7, 0, 0.6, 0);
      for (let i = 0; i < 9; i++) { add(g, "ball", greenM, ran(0.3, 0.55), ran(0.4, 0.9), ran(0.3, 0.55), ran(-1.6, 1.6), 1.6, ran(-1.6, 1.6)); } glow(g, 0xffd98a, 6, 0, 2, 0, 0.35); }
    else { add(g, "cyl", hutWood, 2, 2.4, 2, 0, 1.4, 0); add(g, "cone", hutRoof, 2.8, 2.2, 2.8, 0, 3.7, 0); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.6; glow(g, 0xffb347, 1.5, Math.cos(a) * 2.2, 1.6, Math.sin(a) * 2.2, 0.95); } }
    for (const sx of [-3.2, 3.2]) { add(g, "ball", M(0xffd27a, { emissive: 0xffa53a, emissiveIntensity: 1.3 }), 0.22, 0.3, 0.22, sx, -0.6, 1); glow(g, 0xffc766, 2.2, sx, -0.6, 1, 0.7); } };
  house(-12.5, 6, -46, 1.15, true); house(13.5, 13, -70, 1.1, false); house(12, 3, -30, 0.8, false);
  for (let z = -105, i = 0; z > -1000; z -= 58, i++) { const side = i % 2 ? 1 : -1; house(side * ran(13, 19), ran(3, 17), z + ran(-8, 8), ran(0.8, 1.2), i % 3 !== 1); }
  const petalM = M(0xfff1dc, { emissive: 0xffc98a, emissiveIntensity: 0.55, side: THREE.DoubleSide }), petalG = new THREE.SphereGeometry(1, 8, 6);
  boughs.filter((b) => Math.abs(b.x) < 26 && b.y > 2).forEach((b, i) => { if (i % 4) return; const g = group(scene, b.x - b.side * b.len * 0.98, b.y + b.len * 0.36, b.z + b.dz); for (let k = 0; k < 6; k++) { const q = group(g); q.rotation.y = (k / 6) * TAU; const pt = add(q, petalG, petalM, 0.62, 0.08, 0.26, 0.55, 0.22, 0); pt.rotation.z = 0.55; pt.castShadow = false; } add(g, "ball", M(0xffc247, { emissive: 0xffa020, emissiveIntensity: 1 }), 0.2, 0.26, 0.2, 0, 0.25, 0); glow(g, 0xffd9a0, 2.4, 0, 0.4, 0, 0.5); });

  /* ---------- waterfalls, cloud sea, far ridges, sun shafts ---------- */
  const fallMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: uTime },
    vertexShader: "varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform float t; varying vec2 v; float h(float n){return fract(sin(n)*43758.5);} void main(){ float col=floor(v.x*26.); float s=fract(v.y*2.4+t*(.5+h(col)*.4)+h(col+3.)); float a=(smoothstep(0.,.5,s)*.55+.35)*smoothstep(0.,.18,v.x)*smoothstep(1.,.82,v.x); gl_FragColor=vec4(mix(vec3(.62,.85,.93),vec3(1.),s),a); }" });
  const mists = [], spray = [];
  [[-34, -70, 1], [38, -260, -1], [-36, -460, 1], [36, -640, -1], [-33, -840, 1], [40, -980, -1]].forEach(([x, z, f]) => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(9, 46), fallMat); w.position.set(x, 1, z); w.rotation.y = f * 0.7; scene.add(w);
    add(scene, "low", M(0x6d7a6a, { flatShading: true }), 9, 8, 6, x - f * 3, 25, z - 4); for (let i = 0; i < 5; i++) add(scene, "low", M(0x3f8a45, { flatShading: true }), ran(3, 5), ran(2, 3), ran(3, 5), x - f * 3 + ran(-7, 7), 33, z + ran(-7, 1));
    for (let i = 0; i < 6; i++) mists.push(glow(scene, 0xffffff, ran(8, 14), x + ran(-6, 6), ran(-20, -14), z + ran(-4, 6), 0.5, false));
    for (let i = 0; i < 7; i++) { const m = glow(scene, 0xffffff, 6, x, -13, z, 0, false); spray.push({ m, x: x + ran(-5, 5), z: z + ran(-2, 5), o: i / 7 }); }
  });
  for (let z = 30; z > -1060; z -= 34) for (let x = -45; x <= 45; x += 45) mists.push(glow(scene, 0xf4fbff, ran(24, 40), x + ran(-10, 10), ran(-14, -8), z + ran(-7, 7), 0.55, false));
  const floorM = add(scene, "box", M(0x40685a), 500, 1, 1500, 0, -34, -500); floorM.castShadow = false;
  /* a rolling sea of mist below the branches */
  const seaU = { t: uTime, z: { value: 0 } };
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: seaU,
    vertexShader: "uniform float z; varying vec2 w; varying float d; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xz; vec4 v=viewMatrix*p; d=length(v.xyz); gl_Position=projectionMatrix*v; }",
    fragmentShader: "uniform float t; varying vec2 w; varying float d; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} void main(){ vec2 p=w*.045+vec2(t*.05,0.); float c=n(p)*.6+n(p*2.3-t*.04)*.3+n(p*5.1)*.1; float a=smoothstep(.28,.72,c); vec3 col=mix(vec3(.07,.2,.25),vec3(.62,.66,.62),a*a); col=mix(col,vec3(.66,.6,.5),smoothstep(80.,250.,d)); gl_FragColor=vec4(col,.7+a*.25); }" }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -13; sea.frustumCulled = false; scene.add(sea);
  const far = group();
  for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, h = ran(70, 150), m = new THREE.Mesh(new THREE.ConeGeometry(ran(45, 75), h, 7), new THREE.MeshBasicMaterial({ color: pick([0x5d8f96, 0x719fae, 0x4d7f7c]), fog: false, transparent: true, opacity: 0.6 })); m.position.set(Math.cos(a) * 340, h / 2 - 75, Math.sin(a) * 340); far.add(m); }
  const shaftTex = tex(64, 256, (x) => { const g = x.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, "rgba(255,240,200,0)"); g.addColorStop(0.5, "rgba(255,240,200,1)"); g.addColorStop(1, "rgba(255,240,200,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 256); x.globalCompositeOperation = "destination-in"; const k = x.createLinearGradient(0, 0, 0, 256); k.addColorStop(0, "rgba(0,0,0,.9)"); k.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = k; x.fillRect(0, 0, 64, 256); });
  const shafts = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(ran(3, 7), 46), new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); m.userData = { x: ran(-18, 18), o: i * 22 }; m.rotation.z = 0.45; scene.add(m); shafts.push(m); }

  /* ---------- drifting life: pollen, fireflies, birds ---------- */
  const moteN = 260, motePos = new Float32Array(moteN * 3), motes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xfff0b0, size: 0.24, map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  for (let i = 0; i < moteN; i++) motePos.set([ran(-18, 18), ran(1, 26), ran(-60, 10)], i * 3);
  motes.geometry.setAttribute("position", new THREE.BufferAttribute(motePos, 3)); motes.frustumCulled = false; scene.add(motes);
  const wingGeo = new THREE.BufferGeometry(); wingGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.5, 0, 0, 0.5, 1.4, 0, 0.3], 3)); wingGeo.computeVertexNormals();
  const birds = []; for (let i = 0; i < 12; i++) { const g = group(), c = M(pick([0xff6a4d, 0x49b6ff, 0xffd23f, 0xffffff]), { side: THREE.DoubleSide }); const a = new THREE.Mesh(wingGeo, c), b = new THREE.Mesh(wingGeo, c); b.scale.x = -1; g.add(a, b); add(g, "ball", c, 0.18, 0.16, 0.6); g.userData = { a, b, p: ran(0, TAU), r: ran(5, 14), y: ran(16, 24), z: ran(-60, -20) }; birds.push(g); }

  /* ---------- Pip, a sugar glider with a seed harness ---------- */
  function glider(size = 1, harness = true) {
    const root = group(), body = group(root); body.scale.setScalar(size);
    const fur = M(0x9a7a60, { roughness: 0.95 }), dark = M(0x3a2a20, { roughness: 0.95 }), cream = M(0xf3dcb6, { roughness: 0.95 }), pink = M(0xe89a94), eye = M(0x120c0a, { roughness: 0.08, metalness: 0.2 });
    add(body, "ball", fur, 0.46, 0.34, 0.82); add(body, "ball", cream, 0.4, 0.26, 0.72, 0, -0.12, -0.02);
    add(body, "ball", dark, 0.11, 0.08, 0.78, 0, 0.3, 0.02);
    const head = group(body, 0, 0.14, -0.86); add(head, "ball", fur, 0.37, 0.33, 0.36); add(head, "ball", cream, 0.26, 0.2, 0.22, 0, -0.1, -0.18); add(head, "ball", dark, 0.07, 0.04, 0.32, 0, 0.3, -0.04); add(head, "ball", pink, 0.07, 0.06, 0.07, 0, -0.04, -0.4);
    for (const s of [-1, 1]) { add(head, "ball", eye, 0.11, 0.12, 0.09, s * 0.21, 0.05, -0.28); add(head, "ball", M(0xffffff, { emissive: 0xffffff }), 0.03, 0.03, 0.02, s * 0.23, 0.09, -0.36); const ear = group(head, s * 0.26, 0.3, 0.04); ear.rotation.z = -s * 0.45; add(ear, "ball", fur, 0.14, 0.23, 0.07, 0, 0.1, 0); add(ear, "ball", pink, 0.09, 0.17, 0.03, 0, 0.1, -0.06); }
    /* fur tufts that ripple in the wind */
    const tufts = new THREE.InstancedMesh(new THREE.ConeGeometry(0.022, 0.16, 4), fur, 340), seeds = [];
    for (let i = 0; i < 340; i++) { const u = ran(-0.95, 0.95), a = ran(-1.9, 1.9), r = Math.sqrt(1 - u * u); seeds.push([Math.sin(a) * r * 0.45, Math.cos(a) * r * 0.33, u * 0.8, rand() * TAU]); }
    body.add(tufts);
    /* the gliding membrane, both sides, rebuilt each frame so it billows */
    const wing = (s) => { const geo = new THREE.BufferGeometry(), pos = new Float32Array(9 * 5 * 3), ix = []; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j, b = a + 5; ix.push(a, b, a + 1, a + 1, b, b + 1); } geo.setIndex(ix); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const m = new THREE.Mesh(geo, M(0xa8745a, { side: THREE.DoubleSide, roughness: 0.7, emissive: 0x7a3010, emissiveIntensity: 0.4 })); m.castShadow = true; m.frustumCulled = false; body.add(m);
      const edge = new THREE.Line(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(9 * 3), 3)), new THREE.LineBasicMaterial({ color: lin(0x3f3a38) })); edge.frustumCulled = false; body.add(edge);
      const paw = add(body, "ball", pink, 0.13, 0.06, 0.15), foot = add(body, "ball", pink, 0.11, 0.06, 0.13);
      return (t, spreadK, lift) => { const e = edge.geometry.attributes.position.array;
        for (let i = 0; i <= 8; i++) { const v = i / 8, z = -0.62 + v * 1.18, out = (1.62 - Math.sin(v * Math.PI) * 0.42 - v * 0.2) * spreadK;
          for (let j = 0; j <= 4; j++) { const u = j / 4, k = (i * 5 + j) * 3; pos[k] = s * (0.3 + u * (out - 0.3)); pos[k + 1] = u * lift + Math.sin(u * Math.PI) * (0.12 + Math.sin(t * 11 + v * 5) * 0.035) + Math.sin(t * 17 + v * 9) * 0.02 * u; pos[k + 2] = z + u * (v - 0.5) * 0.35; if (j === 4) e.set([pos[k], pos[k + 1], pos[k + 2]], i * 3); } }
        geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); edge.geometry.attributes.position.needsUpdate = true;
        paw.position.set(e[0], e[1], e[2]); foot.position.set(e[24], e[25], e[26]); }; };
    const wl = wing(-1), wr = wing(1);
    /* the fluffy tail: 34 puffs and their hairs, drawn in two batches each */
    const hairGeo = new THREE.ConeGeometry(0.022, 0.13, 4), mk = (g, m, n) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; body.add(o); return o; };
    const puff = [mk(Gm.low, fur, 25), mk(Gm.low, dark, 9)], hair = [mk(hairGeo, fur, 25 * 9), mk(hairGeo, dark, 9 * 9)];
    const q = new THREE.Object3D(), tailPose = (t, bank) => { for (let n = 0; n < 34; n++) { const i = n * 0.47, k = n / 33, r = 0.1 + Math.sin(Math.min(1, k * 1.15) * Math.PI) * 0.07, b = n < 25 ? 0 : 1, at = b ? n - 25 : n;
      const x = Math.sin(t * 4 - i * 0.4) * 0.02 * i - bank * i * i * 0.004, y = 0.02 + Math.sin(i * 0.22) * 0.12 + Math.sin(t * 3 - i * 0.3) * 0.012 * i, z = 0.72 + i * 0.125;
      q.position.set(x, y, z); q.rotation.set(0, 0, 0); q.scale.set(r, r * 0.9, 0.12); q.updateMatrix(); puff[b].setMatrixAt(at, q.matrix); q.scale.set(1, 1, 1);
      for (let j = 0; j < 9; j++) { const a = (j / 9) * TAU + n; q.position.set(x + Math.cos(a) * r, y + Math.sin(a) * r, z + 0.04); q.rotation.set(Math.PI / 2 - Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55); q.updateMatrix(); hair[b].setMatrixAt(at * 9 + j, q.matrix); } }
      [...puff, ...hair].forEach((o) => (o.instanceMatrix.needsUpdate = true)); };
    let pods = null;
    if (harness) { pods = group(body, 0, 0.34, -0.12); add(pods, "torus", M(0x1f8f86), 0.43, 0.3, 0.9, 0, -0.34, 0.04); add(pods, "box", M(0x1f8f86), 0.46, 0.09, 0.5, 0, 0.01, 0); for (const s of [-1, 1]) { add(pods, "ball", M(0xffc247, { emissive: 0xb86a00, emissiveIntensity: 0.8, roughness: 0.25 }), 0.14, 0.14, 0.2, s * 0.17, 0.12, 0.05); glow(pods, 0xffc247, 0.8, s * 0.17, 0.14, 0.05, 0.5); } }
    const d = new THREE.Object3D();
    const pose = (t, { bank = 0, pitch = 0, spread = 1, lift = 0 } = {}) => {
      body.rotation.set(pitch, -bank * 0.3, bank); wl(t, spread, lift + bank * 0.35); wr(t, spread, lift - bank * 0.35);
      tailPose(t, bank);
      seeds.forEach(([x, y, z, p], i) => { d.position.set(x, y, z); d.rotation.set(1.25 + Math.sin(t * 14 + p + z * 6) * 0.22, 0, -x * 1.6); d.updateMatrix(); tufts.setMatrixAt(i, d.matrix); }); tufts.instanceMatrix.needsUpdate = true;
    };
    pose(0);
    return { g: root, pose, head, pods };
  }

  /* ---------- a guide moth ---------- */
  function moth(color = 0xbfffe0, s = 1) {
    const g = group(), wm = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false });
    const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.bezierCurveTo(0.3, 0.9, 1.3, 0.9, 1.1, 0.1); shape.bezierCurveTo(1.0, -0.2, 0.5, -0.1, 0.3, -0.1); shape.bezierCurveTo(0.9, -0.5, 0.6, -0.95, 0.15, -0.55);
    const wg = new THREE.ShapeGeometry(shape); wg.rotateX(-Math.PI / 2);
    const a = new THREE.Mesh(wg, wm), b = new THREE.Mesh(wg, wm); b.scale.x = -1; g.add(a, b); add(g, "ball", M(0xfff3d0), 0.09, 0.09, 0.42); glow(g, color, 2.6, 0, 0, 0, 0.55); g.scale.setScalar(s);
    g.userData.flap = (t) => { const f = Math.sin(t * 13) * 0.75; a.rotation.z = f; b.rotation.z = -f; };
    return g;
  }

  /* ---------- a bean plant in a pot. 1 cm = 0.2 units, so 19 cm towers over 11 cm ---------- */
  function plant(parent, { cm = 8, leaves: n = 4, pale = false, pot = 0xc4643a, potted = true } = {}) {
    const g = group(parent), o = { g, cm, n, pale };
    if (potted) { add(g, "pot", M(pot, { roughness: 0.6 }), 0.66, 0.85, 0.66, 0, 0.43, 0); add(g, "torus", M(pot), 0.68, 0.68, 1.6, 0, 0.86, 0).rotation.x = Math.PI / 2; add(g, "cyl", M(0x4a2f1c, { roughness: 1 }), 0.6, 0.06, 0.6, 0, 0.84, 0); }
    const top = group(g, 0, potted ? 0.86 : 0, 0), leafShape = new THREE.Shape(); leafShape.moveTo(0, 0); leafShape.quadraticCurveTo(0.5, 0.48, 1.15, 0); leafShape.quadraticCurveTo(0.5, -0.48, 0, 0);
    const lg = new THREE.ShapeGeometry(leafShape, 10); lg.rotateX(-Math.PI / 2);
    o.set = (cmNow = o.cm, nNow = o.n, paleNow = o.pale) => {
      o.cm = cmNow; o.n = nNow; o.pale = paleNow; while (top.children.length) top.remove(top.children[0]);
      const h = Math.max(0.15, cmNow * 0.2), stem = M(paleNow ? 0xe8e8b0 : 0x5b9a34), leafM = M(paleNow ? 0xe6e27a : 0x3fa83a, { side: THREE.DoubleSide, emissive: paleNow ? 0x5a5410 : 0x0f3a0c, emissiveIntensity: 0.5 });
      add(top, "taper", stem, paleNow ? 0.055 : 0.085, h, paleNow ? 0.055 : 0.085, 0, h / 2, 0);
      for (let i = 0; i < nNow; i++) { const k = nNow < 2 ? 1 : i / (nNow - 1), y = h * (0.35 + 0.65 * k), a = i * 2.4 + 0.5, l = new THREE.Mesh(lg, leafM), size = (paleNow ? 0.34 : 0.62) * (1 - 0.2 * k); l.position.set(0, y, 0); l.rotation.set(0, a, 0.28); l.scale.setScalar(size); l.castShadow = true; top.add(l); }
      if (paleNow) add(top, "torus", stem, 0.14, 0.14, 1, 0.14, h, 0);
      o.h = h + (potted ? 0.86 : 0);
    };
    o.set(cm, n, pale);
    return o;
  }

  /* ---------- treetop nurseries: a deck, a glass dome frame, railings, lanterns ---------- */
  const stations = STATIONS.map((z) => {
    const g = group(scene, 0, DECK_Y, z), wood = new THREE.MeshStandardMaterial({ map: planks, color: lin(0xffffff), roughness: 0.85 }), rail = M(0x6b4525), brass = M(0xd9a94e, { metalness: 0.75, roughness: 0.3 });
    add(g, "cyl", wood, 9.2, 0.6, 9.2, 0, -0.3, 0); add(g, "torus", rail, 9.2, 9.2, 5, 0, -0.55, 0).rotation.x = Math.PI / 2;
    add(g, "taper", trunkMat, 2.6, 34, 2.6, 0, -17.6, -2);
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; if (Math.sin(a) > 0.55) continue; add(g, "cyl", rail, 0.11, 1.3, 0.11, Math.cos(a) * 8.9, 0.6, Math.sin(a) * 8.9); add(g, "box", rail, 2.2, 0.14, 0.14, Math.cos(a) * 8.9, 1.28, Math.sin(a) * 8.9).rotation.y = Math.PI / 2 - a; }
    const ribs = []; for (let i = 0; i <= 6; i++) { const a = Math.PI + (i / 6) * Math.PI, c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(Math.cos(a) * 8.8, 0, Math.sin(a) * 8.8), new THREE.Vector3(Math.cos(a) * 9.4, 8.6, Math.sin(a) * 9.4), new THREE.Vector3(0, 9.6, -1.5)); add(g, new THREE.TubeGeometry(c, 16, 0.09, 6), brass, 1, 1, 1); ribs.push(c); }
    add(g, new THREE.TorusGeometry(1, 0.012, 6, 30, Math.PI), brass, 6.6, 6.6, 6.6, 0, 6.3, -0.8).rotation.x = -Math.PI / 2;
    const glass = new THREE.Mesh(new THREE.SphereGeometry(9, 28, 12, Math.PI, Math.PI, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: lin(0xcdefff), transparent: true, opacity: 0.09, roughness: 0.05, metalness: 0.4, side: THREE.DoubleSide, depthWrite: false })); glass.scale.y = 1.05; g.add(glass);
    const lamps = []; for (const [x, zz] of [[-7.6, 4.6], [7.6, 4.6], [-8.4, -2], [8.4, -2], [0, -8.7]]) { add(g, "cyl", rail, 0.14, 2.6, 0.14, x, 1.3, zz); const m = new THREE.MeshStandardMaterial({ color: lin(0x777a80), emissive: lin(0x000000), roughness: 0.4 }), b = add(g, "ball", m, 0.36, 0.46, 0.36, x, 2.9, zz), h = glow(g, 0xffc766, 3.4, x, 2.9, zz, 0); add(g, "cone", rail, 0.45, 0.3, 0.45, x, 3.45, zz); lamps.push({ m, h, b }); }
    /* crates, mugs, seed sacks and ferns: a lived-in place */
    for (let i = 0; i < 7; i++) { const a = Math.PI + 0.25 + i * 0.44, x = Math.cos(a) * 7.6, zz = Math.sin(a) * 7.6; if (i % 3 === 0) { add(g, "box", M(0x9a6a34), 1.1, 0.9, 1.1, x, 0.45, zz).rotation.y = a; add(g, "cyl", M(0xe8e2d0), 0.2, 0.3, 0.2, x, 1.05, zz); } else if (i % 3 === 1) { add(g, "ball", M(0xd8bd86, { roughness: 1 }), 0.6, 0.75, 0.6, x, 0.6, zz); add(g, "torus", M(0x8a5a2a), 0.34, 0.34, 2, x, 1.2, zz).rotation.x = Math.PI / 2; } else plant(g, { cm: 6, leaves: 7 }).g.position.set(x, 0, zz); }
    let awake = false;
    return { g, z, get awake() { return awake; }, wake(on = true) { awake = on; lamps.forEach(({ m, h }) => { m.color.copy(lin(on ? 0xffd27a : 0x777a80)); m.emissive.copy(lin(on ? 0xffa53a : 0x000000)); h.material.opacity = on ? 0.9 : 0; }); } };
  });

  /* only what is near is drawn (the forest is a kilometre long) */
  const keep = new Set([dome, far, motes, floorM, sea, S.sun, S.sun.target, S.hemi, ...shafts, ...birds.map((b) => b)]), box3 = new THREE.Box3();
  const culls = scene.children.filter((o) => !keep.has(o) && !o.isInstancedMesh && !o.isLight).map((o) => { box3.setFromObject(o); return { o, a: box3.min.z, b: box3.max.z }; });
  const cull = (z) => culls.forEach((c) => (c.o.visible = c.a < z + 40 && c.b > z - 190));

  /* ---------- the world moves ---------- */
  function update(dt, t, fz, cam) {
    uTime.value = t; cull(cam.position.z); dome.position.copy(cam.position); far.position.z = cam.position.z; sea.position.z = cam.position.z - 180;
    S.sun.position.set(14, 34, fz + 14); S.sun.target.position.set(0, 6, fz - 4);
    shafts.forEach((m) => { m.position.set(m.userData.x, 18, fz - ((((fz + m.userData.o) % 190) + 190) % 190) - 6); m.material.opacity = 0.1 + Math.sin(t * 0.6 + m.userData.o) * 0.05; });
    for (let i = 0; i < moteN; i++) { const k = i * 3; motePos[k] += Math.sin(t * 0.7 + i) * dt * 0.5; motePos[k + 1] += Math.cos(t * 0.5 + i * 2) * dt * 0.35; if (motePos[k + 2] > fz + 14) motePos[k + 2] -= 74; if (motePos[k + 2] < fz - 62) motePos[k + 2] += 74; }
    motes.geometry.attributes.position.needsUpdate = true;
    birds.forEach((b) => { const u = b.userData, a = u.p + t * 0.35; let z = fz + u.z; b.position.set(Math.cos(a) * u.r, u.y + Math.sin(t + u.p) * 1.2, z + Math.sin(a) * u.r); b.rotation.y = -a; const f = Math.sin(t * 9 + u.p) * 0.7; u.a.rotation.z = f; u.b.rotation.z = -f; });
    mists.forEach((m, i) => (m.position.x += Math.sin(t * 0.15 + i) * dt * 0.35));
      spray.forEach((p) => { const u = (t * 0.16 + p.o) % 1; p.m.position.set(p.x + Math.sin(t * 0.7 + p.o * 9) * u * 2, -14 + u * 13, p.z + u * 2); p.m.scale.setScalar(4 + u * 9); p.m.material.opacity = 0.55 * Math.sin(u * Math.PI); });
  }
  /* evening on demand, for the walk back to the first branch */
  function dusk(on) { skyU.top.value.set(on ? 0x24235c : 0x3f7fc4); skyU.mid.value.set(on ? 0x8a5a9a : 0xc4d6d2); skyU.low.value.set(on ? 0xff9a5a : 0xffbf73); scene.fog.color.set(on ? 0x8a6a8e : 0xaebfac); S.sun.color.set(on ? 0xff9a66 : 0xffdfae); S.hemi.intensity = on ? 0.45 : 0.55; }
  let low = false;
  function lowQuality() { if (low) return; low = true; renderer.setPixelRatio(1); renderer.shadowMap.enabled = false; scene.traverse((o) => o.material && (o.material.needsUpdate = true)); leaves.forEach((m) => (m.count = Math.floor(m.count * 0.65))); S.resize(); }

  return { THREE, scene, lin, M, add, group, glow, clump, plant, glider, moth, stations, update, dusk, lowQuality, leafMat, cluster, tex };
}
