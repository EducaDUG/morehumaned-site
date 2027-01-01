/* Surface detail for the gold-standard look: grain textures, soft shadows, reflections, rippling water and small scenery parts.
   Engineering only: each game keeps its own rules, layout and art. Textures are near white, so each material keeps its own colour. */
function rng(seed) { let s = seed >>> 0 || 7; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

import { mirrorWater } from "./pl-water.js?v=3";
export function grain(THREE, kind, { repeat = [1, 1], seed = 3 } = {}) {
  const S = 256, c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d"), R = rng(seed);
  const dot = (n, a, r0, r1) => { for (let i = 0; i < n; i++) { const v = R() < 0.5 ? 0 : 255; x.fillStyle = `rgba(${v},${v},${v},${R() * a})`; x.beginPath(); x.arc(R() * S, R() * S, r0 + R() * (r1 - r0), 0, 7); x.fill(); } };
  const line = (w, col, pts) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); };
  x.fillStyle = "#e9e9e9"; x.fillRect(0, 0, S, S);
  if (kind === "rock") {
    for (let y = 8; y < S; y += 18 + R() * 22) { const pts = []; for (let a = 0; a <= S; a += 32) pts.push([a, y + (a % S ? (R() - 0.5) * 12 : 0)]); line(2 + R() * 3, `rgba(60,40,20,${0.12 + R() * 0.2})`, pts); line(2, "rgba(255,255,255,.35)", pts.map(([a, b]) => [a, b + 4])); }
    dot(900, 0.3, 0.6, 2.6); dot(40, 0.28, 3, 7);
  } else if (kind === "wood") {
    for (let y = 0; y < S; y += 4) { const pts = [], o = R() * 9; for (let a = 0; a <= S; a += 16) pts.push([a, y + Math.sin((a / S) * 6.283 + o) * 3]); line(1 + R() * 2, `rgba(70,35,10,${R() * 0.3})`, pts); }
    for (let y = 0; y < S; y += 64) line(3, "rgba(40,20,5,.55)", [[0, y], [S, y]]);
    for (let i = 0; i < 6; i++) { x.strokeStyle = "rgba(60,30,10,.3)"; x.lineWidth = 2; x.beginPath(); x.ellipse(R() * S, R() * S, 9, 4, 0, 0, 7); x.stroke(); }
  } else if (kind === "stone") {
    dot(1400, 0.22, 0.6, 3);
    for (let row = 0; row < 4; row++) for (let k = -1; k < 3; k++) { const bx = k * 128 + (row % 2) * 64, by = row * 64; x.strokeStyle = "rgba(20,14,30,.6)"; x.lineWidth = 4; x.strokeRect(bx, by, 128, 64); line(2, "rgba(255,255,255,.45)", [[bx + 4, by + 60], [bx + 4, by + 4], [bx + 124, by + 4]]); }
    for (let i = 0; i < 7; i++) { let a = R() * S, b = R() * S; const pts = [[a, b]]; for (let j = 0; j < 4; j++) pts.push([(a += (R() - 0.5) * 30), (b += R() * 16)]); line(1.2, "rgba(10,8,20,.45)", pts); }
  } else if (kind === "ground") {
    dot(2600, 0.28, 0.6, 2.4); dot(60, 0.18, 4, 11);
  } else if (kind === "grid") {
    x.fillStyle = "#f4f4f4"; x.fillRect(0, 0, S, S); dot(500, 0.08, 0.6, 2);
    for (let a = 0; a <= S; a += 32) { line(a % 128 ? 1 : 3, "rgba(30,40,90,.35)", [[a, 0], [a, S]]); line(a % 128 ? 1 : 3, "rgba(30,40,90,.35)", [[0, a], [S, a]]); }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); t.anisotropy = 4; return t;
}

/* soft shadows from one sun, covering a square of half size `half` */
export function softShadows(THREE, renderer, sun, half = 20, res = 1024) {
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; sun.castShadow = true; sun.shadow.mapSize.set(res, res); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: half * 6 }); sun.shadow.camera.updateProjectionMatrix();
}
export function shade(root) { root.traverse((o) => { if (o.isMesh && o.material && !o.material.transparent && o.material.visible !== false) { o.castShadow = true; o.receiveShadow = true; } }); return root; }

/* reflections for metal and glass: a small painted world of sky, horizon, ground and two lamps. Returns the environment texture. */
export function reflections(THREE, renderer, { top = 0x6aa8ee, hor = 0xfff0d8, floor = 0x5a4030, lamp = 0xffffff } = {}) {
  const s = new THREE.Scene();
  /* painted with vertex colours on a basic material: a custom shader would not encode into the reflection map and every surface would blow out white */
  { const g = new THREE.SphereGeometry(20, 32, 24), p = g.attributes.position, a = new THREE.Color(top), b = new THREE.Color(hor), c = new THREE.Color(floor), t = new THREE.Color(), out = [], step = (e0, e1, v) => { const k = Math.max(0, Math.min(1, (v - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
    for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 20; t.copy(b).lerp(h > 0 ? a : c, h > 0 ? step(0, 0.7, h) : step(0, 0.25, -h)); out.push(t.r, t.g, t.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(out, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }))); }
  for (const [x, y, z] of [[9, 8, 9], [-11, 6, -4]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(2.4, 10, 8), new THREE.MeshBasicMaterial({ color: lamp })); m.position.set(x, y, z); s.add(m); }
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.04).texture; p.dispose(); return t;
}

/* rippling sea with sun sparkle and fog. Returns { mesh, tick(seconds) } */
export function water(THREE, { size = 900, y = 0, deep = 0x0d5c8f, light = 0x35b6d8, fogColor = 0xd4eefd, near = 80, far = 300 } = {}) {
  const u = { t: { value: 0 }, a: { value: new THREE.Color(deep) }, b: { value: new THREE.Color(light) }, f: { value: new THREE.Color(fogColor) }, n: { value: near }, fr: { value: far } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ uniforms: u,
    vertexShader: "varying vec3 w; varying float d; void main(){ vec4 p = modelMatrix*vec4(position,1.0); w = p.xyz; vec4 v = viewMatrix*p; d = -v.z; gl_Position = projectionMatrix*v; }",
    fragmentShader: "uniform float t; uniform vec3 a; uniform vec3 b; uniform vec3 f; uniform float n; uniform float fr; varying vec3 w; varying float d; void main(){ float s = sin(w.x*0.55+t*1.1+sin(w.z*0.31+t*0.7)*1.8) * sin(w.z*0.72-t*0.9+sin(w.x*0.23)*2.0); float s2 = sin((w.x+w.z)*1.7+t*2.3)*sin((w.x-w.z)*1.3-t*1.7); vec3 c = mix(a, b, 0.5+0.34*s+0.16*s2); c += vec3(1.0,0.96,0.85)*smoothstep(0.72,1.0,s*0.6+s2*0.55)*0.6; gl_FragColor = vec4(mix(c, f, smoothstep(n, fr, d)), 1.0); }" }));
  mesh.rotation.x = -Math.PI / 2; mesh.position.y = y;
  mirrorWater(THREE, mesh, { strength: 0.85, wobble: 0.02, ripple: "vec2(s, s2)" });
  return { mesh, tick: (t) => (u.t.value = t) };
}

/* a soft round glow */
export function glow(THREE, color, size, opacity = 1) {
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color, opacity, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.set(size, size, 1); return s;
}
