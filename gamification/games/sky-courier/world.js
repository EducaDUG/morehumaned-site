/* Sky Courier scenery, aircraft and effects, built straight from three.js so the lesson can use the same models.
   K = kit(THREE, col): col turns a hex number into a colour for whichever renderer is drawing. */
import { mirrorWater } from "../../engine/pl-water.js?v=3";
import { relief } from "../../engine/pl-relief.js?v=3";

export function kit(THREE, col = (h) => new THREE.Color(h)) {
  const mats = new Map();
  const mat = (h, o = {}) => { const k = h + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: col(h), roughness: 0.75, ...o, ...(o.emissive != null ? { emissive: col(o.emissive) } : {}) })); return mats.get(k); };
  const mesh = (geo, m, x = 0, y = 0, z = 0, p, shadow = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = shadow; p && p.add(o); return o; };
  const box = (w, h, d, c, x, y, z, p, o) => mesh(new THREE.BoxGeometry(w, h, d), mat(c, o), x, y, z, p);
  const ball = (r, c, x, y, z, p, o) => mesh(new THREE.SphereGeometry(r, 18, 14), mat(c, o), x, y, z, p);
  const cyl = (r1, r2, h, c, x, y, z, p, o, seg = 14) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat(c, o), x, y, z, p);
  const cone = (r, h, c, x, y, z, p, seg = 9) => mesh(new THREE.ConeGeometry(r, h, seg), mat(c), x, y, z, p);
  const group = (x = 0, y = 0, z = 0, p) => { const g = new THREE.Group(); g.position.set(x, y, z); p && p.add(g); return g; };
  const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); return new THREE.CanvasTexture(c); };
  /* a soft round puff, used for cloud, smoke, spray and flame */
  const puff = tex(128, 128, (x) => { for (let i = 0; i < 26; i++) { const a = i * 2.4, d = (i % 7) * 4.5, px = 64 + Math.cos(a) * d, py = 64 + Math.sin(a) * d * 0.7, r = 22 + (i % 5) * 4, g = x.createRadialGradient(px, py, 2, px, py, r); g.addColorStop(0, "rgba(255,255,255,.34)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); } });
  const sprite = (h, s, p, x = 0, y = 0, z = 0, opacity = 1, add = false) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: col(h), transparent: true, opacity, depthWrite: false, ...(add ? { blending: THREE.AdditiveBlending } : {}) })); m.scale.setScalar(s); m.position.set(x, y, z); p && p.add(m); return m; };
  return { THREE, col, mat, mesh, box, ball, cyl, cone, group, tex, puff, sprite };
}

export function plane(K) {
  const { group, box, ball, cyl, mesh, mat, THREE } = K, g = group(), red = { roughness: 0.3, metalness: 0.25 }, cream = 0xfff3d6;
  const body = cyl(0.55, 0.22, 3.2, 0xd8323c, 0, 0, 0, g, red, 20); body.rotation.z = -Math.PI / 2;
  const nose = mesh(new THREE.SphereGeometry(0.55, 20, 14), mat(0xc0c6cc, { metalness: 0.6, roughness: 0.25 }), 1.6, 0, 0, g); nose.scale.x = 0.7;
  const wing = (w, x, y, span) => { box(w, 0.14, span, cream, x, y, 0, g); for (const z of [-span / 2, span / 2]) { const t = cyl(w / 2, w / 2, 0.14, 0xd8323c, x, y, z, g, red, 18); t.scale.z = 0.8; } };
  wing(1.15, 0.35, 0.2, 5.4); wing(0.62, -1.45, 0.12, 2);
  const fin = box(0.62, 0.95, 0.1, 0xd8323c, -1.55, 0.6, 0, g, red); fin.rotation.z = 0.25;
  const glass = ball(0.42, 0x8fd3ff, 0.45, 0.46, 0, g, { roughness: 0.05, metalness: 0.5, transparent: true, opacity: 0.75 }); glass.scale.x = 1.3;
  const prop = group(2.05, 0, 0, g); box(0.07, 2, 0.16, 0x1c1c1c, 0, 0, 0, prop); const disc = mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false }), 0, 0, 0, prop, false); disc.rotation.y = Math.PI / 2;
  const gear = group(0, 0, 0, g); for (const z of [-0.8, 0.8]) { cyl(0.05, 0.05, 0.8, 0x333333, 0.5, -0.55, z, gear); cyl(0.3, 0.3, 0.18, 0x141414, 0.5, -0.98, z, gear).rotation.x = Math.PI / 2; }
  for (const z of [-2.9, 2.9]) ball(0.11, z < 0 ? 0x3aff7a : 0xff3a3a, 0.35, 0.22, z, g, { emissive: z < 0 ? 0x18a040 : 0xa01818 });
  g.scale.setScalar(1.1); return { g, prop };
}
export function jet(K) {
  const { group, box, cyl, ball, THREE } = K, g = group(), w = 0xeef2f8;
  cyl(0.9, 0.9, 9, w, 0, 0, 0, g, { metalness: 0.4, roughness: 0.3 }, 20).rotation.z = -Math.PI / 2; const n = ball(0.9, w, 4.5, 0, 0, g); n.scale.x = 1.6; const t = cyl(0.9, 0.2, 2.6, w, -5.8, 0.15, 0, g); t.rotation.z = -Math.PI / 2;
  for (const s of [-1, 1]) { const wg = box(2, 0.18, 6.5, 0xb8c2d0, -0.6, -0.2, s * 3.4, g); wg.rotation.y = s * 0.45; cyl(0.5, 0.42, 1.8, 0x2f4a80, 0.3, -0.75, s * 2.6, g).rotation.z = -Math.PI / 2; box(1.1, 0.12, 2.4, 0xb8c2d0, -5.6, 0.2, s * 1.4, g).rotation.y = s * 0.4; }
  box(1.6, 2.6, 0.18, 0x2f6fd0, -5.5, 1.6, 0, g).rotation.z = 0.45; for (let i = 0; i < 12; i++) for (const s of [-1, 1]) box(0.22, 0.26, 0.05, 0x24406a, 3.4 - i * 0.55, 0.28, s * 0.88, g);
  return g;
}
export function gull(K) {
  const { group, box, ball, cone } = K, g = group(); const b = ball(0.3, 0xffffff, 0, 0, 0, g); b.scale.set(1.7, 0.8, 0.8); ball(0.18, 0xffffff, 0.55, 0.12, 0, g); const beak = cone(0.07, 0.3, 0xffa52a, 0.82, 0.1, 0, g); beak.rotation.z = -Math.PI / 2;
  const wings = [-1, 1].map((s) => { const w = group(0, 0.05, s * 0.15, g); box(0.45, 0.05, 0.7, 0xf2f4f8, 0, 0, s * 0.35, w); const tip = group(0, 0, s * 0.7, w); box(0.3, 0.04, 0.6, 0x8b95a5, -0.08, 0, s * 0.28, tip); return { w, tip, s }; });
  /* the shoulder leads, the wingtip trails behind it */
  g.userData.flap = (t) => wings.forEach(({ w, tip, s }) => { w.rotation.x = -s * Math.sin(t) * 0.55; tip.rotation.x = -s * Math.sin(t - 1.1) * 0.6; }); return g;
}
export function cumulus(K, { r = 5, grey = 0xffffff, seed = 1 } = {}) {
  const g = K.group(); let a = seed;
  const R = () => (a = (a * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 22; i++) { const x = (R() - 0.5) * r * 1.7, z = (R() - 0.5) * r * 1.2, up = R() * r * 0.55 * (1 - Math.abs(x) / r); K.sprite(i < 7 ? 0xc6d3e4 : grey, r * (0.55 + R() * 0.55), g, x, i < 7 ? 0 : up, z, 0.92); }
  return g;
}
/* a thunderstorm: dark tower, flat anvil on top, rain underneath, and a bolt that strikes now and then */
export function storm(K, { r = 9, base = 13, still = false, rainTo = 0 } = {}) {
  const { THREE, group, sprite, col } = K, g = group(); let a = 7;
  const R = () => (a = (a * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) { const k = i / 70, y = base + k * k * 22, spread = k > 0.75 ? r * 1.5 : r * (1 - k * 0.45), an = R() * 6.28, d = Math.sqrt(R()) * spread * 0.8; sprite(k < 0.25 ? 0x262c3d : k < 0.6 ? 0x3c4459 : 0x6c748c, r * (0.6 + R() * 0.5), g, Math.cos(an) * d, y + (R() - 0.5) * 3, Math.sin(an) * d, 0.93); }
  const n = 260, pos = new Float32Array(n * 6), rain = [];
  for (let i = 0; i < n; i++) { const an = R() * 6.28, d = Math.sqrt(R()) * r * 0.9; rain.push({ x: Math.cos(an) * d, z: Math.sin(an) * d, p: R() }); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); const lines = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: col(0xa9c8ee), transparent: true, opacity: 0.6 })); lines.frustumCulled = false; g.add(lines);
  const bolt = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: col(0xfff6c0) })); bolt.frustumCulled = false; g.add(bolt);
  const glow = sprite(0xbfd0ff, r * 1.7, g, 0, base, 0, 0, true), light = new THREE.PointLight(col(0xcfdcff), 0, r * 6); light.position.y = base - 2; g.add(light);
  let next = 1.5, off = 0;
  g.userData.tick = (t, onBolt) => {
    rain.forEach((d, i) => { const y = base - ((t * 1.6 + d.p) % 1) * (base - rainTo); pos.set([d.x, y, d.z, d.x - 0.25, y - 1.3, d.z], i * 6); }); rg.attributes.position.needsUpdate = true;
    if (t > next) { next = t + 3 + R() * 3; off = t + 0.28; const pts = []; let x = (R() - 0.5) * r, z = (R() - 0.5) * r; for (let y = base; y >= rainTo; y -= (base - rainTo) / 9) { pts.push(new THREE.Vector3(x, y, z)); x += (R() - 0.5) * 2.4; z += (R() - 0.5) * 2.4; } bolt.geometry.setFromPoints(pts); onBolt && onBolt(); }
    bolt.visible = t < off; const f = t < off ? (off - t) / 0.28 : 0; glow.material.opacity = f * 0.5; light.intensity = still ? 0 : f * 2.2;
  };
  g.userData.tick(0); return g;
}
/* the invisible waves behind a mountain, shown by the smooth lens clouds that sit in them */
export function lens(K) {
  const g = K.group();
  for (let i = 0; i < 3; i++) { const m = K.mesh(new K.THREE.SphereGeometry(1, 24, 12), K.mat(0xf4f7ff, { transparent: true, opacity: 0.82, roughness: 1 }), i * 2.4, i * 1.5, 0, g, false); m.scale.set(5.5 - i, 0.55, 3.2 - i * 0.5); }
  const rotor = K.group(1, -6, 0, g); for (let i = 0; i < 10; i++) K.sprite(0xaab4c8, 2.6, rotor, Math.cos(i * 0.63) * 2.4, Math.sin(i * 0.63) * 1.8, (i % 3) - 1, 0.75);
  g.userData.tick = (t) => (rotor.rotation.z = -t * 2.4); return g;
}

/* ---------- land ---------- */
const noise = (x, z) => Math.sin(x * 0.9 + z * 0.4) * 0.5 + Math.sin(x * 0.37 - z * 1.1 + 2) * 0.32 + Math.sin(x * 2.3 + z * 1.7) * 0.18;
/* an island rising from the sea: beach, grass, forest, rock and snow by height. flat = a level top for a town or runway */
export function island(K, { r = 6, high = 2, flat = 0, seed = 0, stretch = 1, snow = 9 } = {}) {
  const { THREE, col, mesh } = K, rings = 14, segs = 44, pos = [], cols = [], idx = [];
  const height = (rr, a) => {
    const k = rr / rings, px = Math.cos(a) * rr * 0.7 + seed, pz = Math.sin(a) * rr * 0.7 + seed * 2, edge = 1 + noise(Math.cos(a) * 2.2 + seed, Math.sin(a) * 2.2) * 0.16;
    let h = high * Math.pow(Math.max(0, 1 - k * k), 1.4) * (1 + noise(px, pz) * 0.45) + noise(px * 2, pz * 2) * 0.18 * (1 - k);
    if (flat) h = k < 0.74 ? flat : flat * Math.max(0, 1 - (k - 0.74) / 0.2);
    if (rr === rings) h = -0.8; else if (k > 0.86) h = Math.min(h, 0.12);
    return [h, edge];
  };
  const paint = (h) => (h < 0.22 ? 0xe8d49a : h < 1.4 ? 0x6fae4a : h < 3.4 ? 0x3f8a42 : h < snow * 0.6 ? 0x5f7a44 : h < snow ? 0x84807a : 0xf4f6fa);
  for (let i = 0; i <= rings; i++) for (let j = 0; j < segs; j++) {
    const a = (j / segs) * Math.PI * 2, [h, edge] = height(i, a), d = (i / rings) * r * 1.16 * edge; pos.push(Math.cos(a) * d * stretch, h, Math.sin(a) * d);
    const c = col(flat && h >= flat - 0.01 ? 0x74b64e : paint(h)), v = 0.92 + 0.14 * Math.abs(noise(j * 1.7, i * 2.3 + seed)); cols.push(c.r * v, c.g * v, c.b * v);
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < segs; j++) { const a = i * segs + j, b = i * segs + ((j + 1) % segs), c = a + segs, d = b + segs; idx.push(a, b, c, b, d, c); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const g = K.group(); mesh(geo, relief(THREE, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })), 0, 0, 0, g).castShadow = high > 1.5;
  /* surf around the shore */
  const foam = mesh(new THREE.RingGeometry(r * 1.02, r * 1.14, 48), new THREE.MeshBasicMaterial({ color: col(0xffffff), transparent: true, opacity: 0.45, depthWrite: false }), 0, 0.04, 0, g, false); foam.rotation.x = -Math.PI / 2; foam.scale.x = stretch;
  g.userData = { foam, at: (a, k) => { const i = Math.round(k * rings), [h, edge] = height(i, a), d = (i / rings) * r * 1.16 * edge; return [Math.cos(a) * d * stretch, h, Math.sin(a) * d]; } };
  return g;
}
export function pine(K, g, x, y, z, s = 1) { K.cyl(0.1 * s, 0.14 * s, 0.6 * s, 0x6a4a2a, x, y + 0.3 * s, z, g, undefined, 6); K.cone(0.55 * s, 1.3 * s, 0x2a6a3c, x, y + 1.1 * s, z, g, 8); K.cone(0.42 * s, 1 * s, 0x35804a, x, y + 1.7 * s, z, g, 8); }
export function tree(K, g, x, y, z, s = 1) { K.cyl(0.1 * s, 0.16 * s, 0.9 * s, 0x6a4a2a, x, y + 0.45 * s, z, g, undefined, 6); K.ball(0.55 * s, 0x4a9a40, x, y + 1.2 * s, z, g); K.ball(0.38 * s, 0x66b450, x + 0.35 * s, y + 1.5 * s, z + 0.1 * s, g); }
export function palm(K, g, x, y, z, s = 1) {
  const p = K.group(x, y, z, g); p.scale.setScalar(s); let px = 0; for (let i = 0; i < 5; i++) { K.cyl(0.1, 0.14, 0.45, 0x9a7a4a, px, 0.2 + i * 0.42, 0, p, undefined, 7).rotation.z = -0.08 * i; px += 0.035 * i; }
  for (let i = 0; i < 7; i++) { const l = K.group(px, 2.2, 0, p); l.rotation.y = i * 0.9; const a = K.cone(0.22, 1.5, 0x3f9a46, 0.65, -0.12, 0, l, 4); a.rotation.z = -Math.PI / 2 - 0.32; a.scale.z = 0.25; }
  K.ball(0.14, 0x7a4a22, px + 0.12, 2.05, 0.08, p);
}
export function runway(K, { len = 22, wide = 5 } = {}) {
  const { group, box, cyl, cone, ball } = K, g = group();
  box(len, 0.12, wide, 0x3c4048, 0, 0.62, 0, g);
  for (let x = -len / 2 + 2.6; x < len / 2 - 2; x += 2.6) box(1.3, 0.02, 0.18, 0xffffff, x, 0.69, 0, g);
  for (const e of [-1, 1]) for (let z = -wide / 2 + 0.6; z <= wide / 2 - 0.5; z += 0.75) box(1.4, 0.02, 0.32, 0xffffff, e * (len / 2 - 1.1), 0.69, z, g);
  for (let x = -len / 2; x <= len / 2; x += 2.75) for (const z of [-wide / 2 - 0.25, wide / 2 + 0.25]) ball(0.14, 0xffe27a, x, 0.75, z, g, { emissive: 0xffb020 });
  const han = group(-3, 0.6, -wide / 2 - 2.4, g); box(3.4, 1.2, 2.2, 0xc9d2dc, 0, 0.6, 0, han); const roof = cyl(1.15, 1.15, 3.5, 0x8d99a8, 0, 1.2, 0, han, { metalness: 0.5, roughness: 0.35 }, 18); roof.rotation.z = Math.PI / 2; box(1.6, 1, 0.06, 0x2a3240, 0, 0.5, 1.13, han);
  const sock = group(4, 0.6, wide / 2 + 1.4, g); cyl(0.07, 0.07, 2.6, 0xdddddd, 0, 1.3, 0, sock); const flag = group(0, 2.6, 0, sock); const c = cone(0.38, 1.6, 0xff7a2a, 0.8, 0, 0, flag, 10); c.rotation.z = -Math.PI / 2;
  g.userData.sock = flag; return g;
}
export function cottage(K, g, x, y, z, wall, roofc, yaw) { const h = K.group(x, y, z, g); h.rotation.y = yaw; K.box(1.5, 1.2, 1.4, wall, 0, 0.6, 0, h); const roof = K.cone(1.3, 0.95, roofc, 0, 1.65, 0, h, 4); roof.rotation.y = Math.PI / 4; K.box(0.32, 0.6, 0.08, 0x6a4428, 0, 0.3, 0.72, h); for (const wx of [-0.48, 0.48]) K.box(0.3, 0.3, 0.06, 0xffe27a, wx, 0.72, 0.72, h, { emissive: 0x886a10 }); K.box(0.22, 0.6, 0.22, 0x8a5a48, 0.45, 1.8, -0.2, h); }

/* golden hour: where the low sun stands, and the colours of the sky */
export const SUN = [0.74, 0.38, 0.44];
const SKY = { top: 0x3a6fc4, hor: 0xf6d3a4 };

/* the sea and the sky: moving ripples that catch the sun, and a sky that pales to the horizon */
export function sea(K, scene) {
  const { THREE, col, mesh } = K;
  const nm = K.tex(256, 256, (x, w) => { const img = x.createImageData(w, w), h = (u, v) => { let s = 0; for (const [a, b, p, amp] of [[3, 1, 0, 1], [1, 4, 2, 0.8], [7, 5, 1, 0.6], [11, -8, 4, 0.5], [-5, 13, 3, 0.45], [17, 9, 5, 0.35], [-19, -6, 2, 0.3]]) s += Math.sin(((a * u + b * v) / w) * 6.2832 + p) * amp; return s; };
    for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) { const i = (v * w + u) * 4, dx = (h(u + 1, v) - h(u - 1, v)) * 2.2, dy = (h(u, v + 1) - h(u, v - 1)) * 2.2, n = Math.hypot(dx, dy, 1); img.data.set([128 - (dx / n) * 127, 128 - (dy / n) * 127, 128 + (1 / n) * 127, 255], i); } x.putImageData(img, 0, 0); });
  nm.wrapS = nm.wrapT = THREE.RepeatWrapping; nm.repeat.set(46, 46);
  const water = mesh(new THREE.CircleGeometry(520, 64), new THREE.MeshStandardMaterial({ color: col(0x11679a), roughness: 0.3, metalness: 0.35, normalMap: nm, normalScale: new THREE.Vector2(0.24, 0.24) }), 0, -0.05, 0, scene, false); water.rotation.x = -Math.PI / 2; water.receiveShadow = true;
  const mirror = mirrorWater(THREE, water);
  const dome = mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: col(SKY.top) }, hor: { value: col(SKY.hor) }, sun: { value: new THREE.Vector3(...SUN).normalize() } },
    vertexShader: "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: "uniform vec3 top, hor, sun; varying vec3 d; void main(){ vec3 c = mix(hor, top, pow(clamp(d.y,0.,1.), .55)); float s = max(dot(d, sun), 0.); c += vec3(1.,.8,.48) * (pow(s, 500.) * 1.3 + pow(s, 12.) * .35); gl_FragColor = vec4(c,1.); }" }), 0, 0, 0, scene, false);
  scene.background = col(SKY.hor); scene.fog = new THREE.Fog(col(SKY.hor), 90, 380);
  return { mirror, tick(t) { nm.offset.set((t * 0.012) % 1, (t * 0.02) % 1); }, follow(x, z) { dome.position.set(x, 0, z); }, gloom(k) { dome.material.uniforms.top.value.copy(col(SKY.top)).lerp(col(0x39425a), k); dome.material.uniforms.hor.value.copy(col(SKY.hor)).lerp(col(0x7a8497), k); scene.fog.color.copy(dome.material.uniforms.hor.value); scene.background.copy(dome.material.uniforms.hor.value); } };
}

/* one pool for spray, smoke, fire and dust */
export function particles(K, parent) {
  const live = [], free = [];
  return {
    add(x, y, z, { color = 0xffffff, size = 1, grow = 0, vx = 0, vy = 0, vz = 0, g = 0, life = 1, opacity = 0.9, add = false } = {}) {
      if (live.length > 420) return; let m = free.pop(); if (!m) { m = K.sprite(0xffffff, 1, parent); }
      m.material.color = K.col(color); m.material.blending = add ? K.THREE.AdditiveBlending : K.THREE.NormalBlending; m.visible = true; m.position.set(x, y, z); m.scale.setScalar(size);
      live.push({ m, size, grow, vx, vy, vz, g, life, age: 0, opacity });
    },
    tick(dt) { for (let i = live.length - 1; i >= 0; i--) { const p = live[i]; p.age += dt; p.vy -= p.g * dt; p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; p.m.scale.setScalar(p.size + p.grow * p.age); p.m.material.opacity = p.opacity * Math.max(0, 1 - p.age / p.life); if (p.age >= p.life) { p.m.visible = false; free.push(p.m); live.splice(i, 1); } } },
  };
}
