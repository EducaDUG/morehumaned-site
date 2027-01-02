/* The four lands of Lantern Fox: painted sky, far mountains, a winding lantern path with rich country on both sides, water,
   weather and creatures; and the fox. The scenery stays put in the world: the fox walks past it (standards 3jj). */
import { glow, grain, reflections } from "../../engine/pl-detail.js?v=1";
import { bake } from "../../engine/pl-bake.js?v=1";
import { relief, rimLight } from "../../engine/pl-relief.js?v=4";
import { mirrorWater, ripples } from "../../engine/pl-water.js?v=3";

export const LANDS = [
  { name: ["Golden Meadow", "El prado dorado"], top: 0x34458e, mid: 0xc77a9c, hor: 0xffc07a, ground: 0x4e8c3e, path: 0xb98a5c, fog: 0xd89c88, sun: 0xffc890, sunI: 0.75, amb: 0.55, hills: [0x8a6f9c, 0x6a6a98, 0x4e6a72], leaf: [0x3f8f46, 0x6fae3f, 0xe0a83a], flower: [0xffe066, 0xff8ab0, 0xffffff, 0xb59aff], star: 0.35 },
  { name: ["Moon Lake", "El lago de la luna"], top: 0x0b1440, mid: 0x2a3a86, hor: 0x7a7ac8, ground: 0x2f6a5c, path: 0xa89a86, fog: 0x4a5696, sun: 0xbcd4ff, sunI: 0.75, amb: 0.62, hills: [0x2a3468, 0x243a62, 0x1c4454], leaf: [0x2a7a66, 0x3f9a7a, 0x5a6ab0], flower: [0x9ae8ff, 0xffffff, 0xd8a8ff, 0x8affc8], star: 1, water: true },
  { name: ["Aurora Pines", "Los pinos de la aurora"], top: 0x071230, mid: 0x123a62, hor: 0x5aa0b8, ground: 0xb4c8e4, path: 0x8499bc, fog: 0x4a7898, sun: 0xcfe4ff, sunI: 0.48, amb: 0.5, hills: [0x8ab0d8, 0x5a80b0, 0x2e5080], leaf: [0x1f5a54, 0x2a6a66, 0x1a4650], flower: [0xaef4ff, 0xffffff, 0x9ab8ff, 0xffd8f0], star: 1, snow: true, aurora: true },
  { name: ["Blossom Valley", "El valle en flor"], top: 0x5a9ae0, mid: 0xb8d8f4, hor: 0xffe2d0, ground: 0x5e9e42, path: 0xbc9a70, fog: 0xf4d8d8, sun: 0xfff0d0, sunI: 0.68, amb: 0.5, hills: [0xb0a8d8, 0x86b0c8, 0x6aa878], leaf: [0xffa8c8, 0xffc6da, 0xff8ab4], flower: [0xffffff, 0xff7aa8, 0xffd23f, 0xa890ff], star: 0, petals: true }
];
export const pathX = (z) => Math.sin(z * 0.021) * 4.5 + Math.sin(z * 0.009) * 3;

const CHUNK = 48, CHUNKS = 5;

export function makeWorld(S3) {
  const { THREE, scene, renderer } = S3;
  const env = reflections(THREE, renderer, { top: 0x8ab4f4, hor: 0xffd8b0, floor: 0x284030 });
  let seed = 5; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, ran = (a, b) => a + R() * (b - a), pick = (l) => l[(R() * l.length) | 0];
  const mats = new Map(), M = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o })); return mats.get(k); };
  const LIT = (c) => { const k = "lit" + c; if (!mats.has(k)) mats.set(k, new THREE.MeshBasicMaterial({ color: c })); return mats.get(k); };
  const put = (p, geo, m, x = 0, y = 0, z = 0, s) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (s) o.scale.set(...(s.length ? s : [s, s, s])); p.add(o); return o; };
  const G = { ball: new THREE.SphereGeometry(1, 14, 11), cyl: new THREE.CylinderGeometry(1, 1, 1, 10), taper: new THREE.CylinderGeometry(0.55, 1, 1, 10), cone: new THREE.ConeGeometry(1, 1, 11), box: new THREE.BoxGeometry(1, 1, 1), rock: new THREE.DodecahedronGeometry(1, 1), blade: new THREE.ConeGeometry(0.07, 0.7, 4) };
  G.blade.translate(0, 0.35, 0);
  let root = null, sky = null, far = null, chunks = [], movers = [], weather = null, land = LANDS[0], water = null;
  const hemi = S3.hemi, sun = S3.sun;

  function tree(g, x, z, kind) {
    const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(ran(0.8, 1.5)); g.add(t);
    const trunk = M(land.snow ? 0x4a3a34 : 0x7a5034, { roughness: 1 });
    if (kind === "pine" || land.snow) {
      put(t, G.cyl, trunk, 0, 0.8, 0, [0.25, 1.6, 0.25]);
      for (let k = 0; k < 4; k++) { const r = 1.75 - k * 0.34, y = 1.9 + k * 1.05; put(t, G.cone, M(land.leaf[k % 3]), 0, y, 0, [r, 1.7, r]); if (land.snow) put(t, G.cone, M(0xf4fbff, { roughness: 0.5 }), 0, y + 0.52, 0, [r * 0.62, 0.7, r * 0.62]); }
    } else {
      put(t, G.taper, trunk, 0, 1.4, 0, [0.38, 2.8, 0.38]);
      for (const q of [-1, 1]) put(t, G.taper, trunk, q * 0.45, 2.6, 0, [0.14, 1.3, 0.14]).rotation.z = -q * 0.75;
      const c = pick(land.leaf); for (let k = 0; k < 6; k++) put(t, G.rock, M(k % 3 ? c : land.leaf[(k / 3) % 3 | 0], { flatShading: true }), ran(-1.3, 1.3), 3.4 + ran(-0.4, 1.4), ran(-0.9, 0.9), ran(0.75, 1.35));
    }
  }
  function stoneLamp(g, x, z) { const s = M(0x9a96a8); put(g, G.cyl, s, x, 0.18, z, [0.45, 0.36, 0.45]); put(g, G.cyl, s, x, 0.9, z, [0.16, 1.1, 0.16]); put(g, G.box, LIT(0xffd88a), x, 1.65, z, [0.5, 0.45, 0.5]); put(g, G.cone, s, x, 2.15, z, [0.62, 0.5, 0.62]); const h = glow(THREE, 0xffc060, 2.4, 0.4); h.position.set(x, 1.65, z); g.add(h); }
  function house(g, x, z, turn) {
    const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = turn; g.add(h);
    put(h, G.box, M(pick([0xf4e4c8, 0xe8c8b0, 0xcfe0e8])), 0, 1.3, 0, [3.4, 2.6, 2.8]);
    const roof = put(h, G.cone, M(pick([0xb85040, 0x7a4a8a, 0x3a6a8a])), 0, 3.5, 0, [3, 1.9, 2.6]); roof.rotation.y = Math.PI / 4;
    if (land.snow) { const cap = put(h, G.cone, M(0xf4fbff), 0, 4.1, 0, [1.7, 0.75, 1.5]); cap.rotation.y = Math.PI / 4; }
    for (const q of [-0.95, 0.95]) { put(h, G.box, M(0x5a3a28), q, 1.45, 1.42, [0.85, 0.85, 0.06]); put(h, G.box, LIT(0xffd070), q, 1.45, 1.47, [0.66, 0.66, 0.04]); put(h, G.box, M(0x5a3a28), q, 1.45, 1.5, [0.07, 0.7, 0.03]); put(h, G.box, M(0x5a3a28), q, 1.45, 1.5, [0.7, 0.07, 0.03]); }
    put(h, G.box, M(0x7a4a2a), 0, 0.75, 1.43, [0.8, 1.5, 0.08]); put(h, G.box, M(0x8a8090), 1, 3.6, -0.4, [0.5, 1.2, 0.5]);
    const l = glow(THREE, 0xffb860, 5, 0.22); l.position.set(0, 1.5, 2); h.add(l);
  }
  function arch(g, x, z) {
    const wood = M(0xa8402c, { roughness: 0.6 });
    for (const q of [-1, 1]) { put(g, G.cyl, wood, x + q * 5.6, 3.9, z, [0.24, 7.8, 0.24]); put(g, G.cyl, M(0x6a6478), x + q * 5.6, 0.2, z, [0.45, 0.4, 0.45]); }
    put(g, G.box, wood, x, 8, z, [13.2, 0.34, 0.5]); put(g, G.box, wood, x, 7.25, z, [11.6, 0.22, 0.3]);
    for (let k = -2; k <= 2; k++) { const lx = x + k * 2.2, c = land.flower[(k + 2) % 4]; put(g, G.cyl, M(0x3a2a20), lx, 6.95, z, [0.025, 0.5, 0.025]); put(g, G.ball, LIT(c), lx, 6.5, z, [0.2, 0.26, 0.2]); const h = glow(THREE, c, 1.1, 0.3); h.position.set(lx, 6.45, z); g.add(h); }
  }
  function rocks(g, x, z) { const c = land.snow ? 0xb8c8e0 : 0x8a8496; let m = mats.get("rock" + c); if (!m) mats.set("rock" + c, (m = relief(THREE, new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true }), { scale: 0.22 }))); for (let k = 0; k < 4; k++) { const s = ran(0.6, 2), o = put(g, G.rock, m, x + ran(-2, 2), s * 0.35, z + ran(-2, 2), [s, s * ran(0.6, 1.1), s]); o.rotation.set(R(), R() * 6, 0); } }

  /* one slice of country; z runs from 0 to -CHUNK inside the group */
  function makeChunk(i) {
    const g = new THREE.Group(), still = new THREE.Group(), zw = -i * CHUNK; g.add(still);
    const at = (z) => pathX(zw + z);
    /* ground and path follow the winding route exactly */
    const strip = (w0, w1, y, mat) => { const geo = new THREE.PlaneGeometry(1, CHUNK, 1, 24), p = geo.attributes.position, uv = geo.attributes.uv; for (let k = 0; k < p.count; k++) { const zz = p.getY(k) - CHUNK / 2, x = p.getX(k) < 0 ? w0 : w1; p.setXYZ(k, at(zz) + x, y, zz); uv.setXY(k, x * 0.12, (zw + zz) * 0.12); } geo.computeVertexNormals(); if (geo.attributes.normal.getY(0) < 0) { const ix = geo.index.array; for (let k = 0; k < ix.length; k += 3) { const t = ix[k]; ix[k] = ix[k + 1]; ix[k + 1] = t; } geo.computeVertexNormals(); } const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; g.add(m); return m; };
    const gtex = grain(THREE, "ground", { seed: 9 }), groundM = M(land.ground, { map: gtex, roughness: 1 }), edge = land.water ? 11 : 70;
    strip(-edge, edge, 0, groundM);
    strip(-2.5, 2.5, 0.03, M(land.path, { map: gtex, roughness: 0.95 }));
    strip(-2.8, -2.5, 0.05, M(0x8a7a6a)); strip(2.5, 2.8, 0.05, M(0x8a7a6a));
    /* stepping stones and lamps at the edges */
    for (let z = -2; z > -CHUNK; z -= 3.2) { const s = put(still, G.cyl, M(0xb4a488), at(z) + ran(-0.5, 0.5), 0.04, z, [ran(0.55, 0.85), 0.05, ran(0.45, 0.65)]); s.rotation.y = R() * 6; }
    for (const z of [-8, -32]) for (const q of [-1, 1]) stoneLamp(still, at(z) + q * 3.5, z);
    if (i % 2 === 0) arch(still, at(-20), -20);
    /* trees in two depths, then landmarks */
    for (const q of [-1, 1]) {
      for (let z = -3; z > -CHUNK; z -= land.water ? 14 : 7) tree(still, at(z) + q * ran(6.8, land.water ? 9.5 : 11), z + ran(-2, 2), R() < 0.4 ? "pine" : "round");
      if (!land.water) for (let z = -6; z > -CHUNK; z -= 9) tree(still, at(z) + q * ran(17, 34), z + ran(-3, 3), R() < 0.5 ? "pine" : "round");
    }
    const q = i % 2 ? 1 : -1;
    house(still, at(-36) + q * (land.water ? 9 : 14), -36, -q * 0.9);
    rocks(still, at(-14) - q * (land.water ? 11 : 13), -14);
    if (land.water) {
      for (let k = 0; k < 26; k++) { const s = k % 2 ? 1 : -1, z = ran(-CHUNK, 0), x = at(z) + s * ran(12, 24); put(still, G.cyl, M(0x3f8a5a), x, -0.14, z, [ran(0.4, 0.9), 0.05, ran(0.4, 0.9)]); if (k % 3 === 0) { for (let j = 0; j < 6; j++) { const a = j * 1.047, p = put(still, G.cone, M(0xffd8f0, { emissive: 0x603050 }), x + Math.cos(a) * 0.22, 0.12, z + Math.sin(a) * 0.22, [0.16, 0.5, 0.16]); p.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); } put(still, G.ball, LIT(0xffe88a), x, 0.16, z, 0.13); } }
      for (const s of [-1, 1]) for (let z = -2; z > -CHUNK; z -= 1.6) { put(still, G.blade, M(0x6a9a4a), at(z) + s * ran(10.4, 11.4), -0.1, z, [1.6, ran(1.6, 3), 1.6]).rotation.z = ran(-0.2, 0.2); }
      for (const s of [-1, 1]) for (let z = -10; z > -CHUNK; z -= 16) tree(still, at(z) + s * ran(36, 46), z, "pine");
    }
    /* grass and flowers, instanced */
    const D = new THREE.Object3D(), C = new THREE.Color();
    const field = (geo, mat, n, place) => { const m = new THREE.InstancedMesh(geo, mat, n); for (let k = 0; k < n; k++) { const z = ran(-CHUNK, 0), x = at(z) + (R() < 0.5 ? -1 : 1) * ran(3, land.water ? 10.5 : 24); D.position.set(x, 0, z); D.rotation.set(0, R() * 6, 0); D.scale.setScalar(1); const c = place(D); D.updateMatrix(); m.setMatrixAt(k, D.matrix); if (c !== undefined) m.setColorAt(k, C.setHex(c)); } m.frustumCulled = false; m.receiveShadow = true; g.add(m); };
    field(G.blade, M(0xffffff), 520, (d) => { d.scale.setScalar(ran(0.5, 1.3)); d.rotation.z = ran(-0.3, 0.3); return new THREE.Color(land.ground).offsetHSL(0, 0, ran(-0.06, 0.14)).getHex(); });
    field(G.ball, M(0xffffff, { emissive: 0x222222 }), 150, (d) => { const s = ran(0.09, 0.19); d.position.y = ran(0.25, 0.5); d.scale.set(s, s * 0.65, s); return pick(land.flower); });
    still.traverse((o) => { if (o.isMesh && !o.material.transparent) { o.castShadow = o.position.y > 0.6; o.receiveShadow = true; } });
    /* one list of meshes, so each material draws once per slice */
    still.updateMatrixWorld(true); const all = []; still.traverse((o) => o.isMesh && all.push(o)); for (const o of all) still.attach(o);
    bake(THREE, still);
    return { g, i };
  }

  function buildSky() {
    sky = new THREE.Group(); root.add(sky);
    const geo = new THREE.SphereGeometry(190, 32, 20), p = geo.attributes.position, col = [], a = new THREE.Color(land.top), b = new THREE.Color(land.mid), c = new THREE.Color(land.hor), t = new THREE.Color();
    for (let k = 0; k < p.count; k++) { const h = Math.max(0, p.getY(k) / 190); if (h < 0.14) t.copy(c).lerp(b, h / 0.14); else t.copy(b).lerp(a, Math.min(1, (h - 0.14) / 0.5)); col.push(t.r, t.g, t.b); }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    sky.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }))); sky.children[0].renderOrder = -2;
    const dot = (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 32; const x = cv.getContext("2d"), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(cv); })();
    if (land.star) { const n = 420, pos = []; for (let k = 0; k < n; k++) { const az = R() * 6.283, el = 0.1 + R() * R() * 1.3; pos.push(Math.cos(az) * Math.cos(el) * 180, Math.sin(el) * 180, Math.sin(az) * Math.cos(el) * 180); } const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); sky.add(new THREE.Points(sg, new THREE.PointsMaterial({ map: dot, size: 2.4, sizeAttenuation: true, transparent: true, opacity: land.star, fog: false, depthWrite: false }))); }
    const orb = new THREE.Mesh(new THREE.SphereGeometry(land.water ? 7 : 9, 24, 18), new THREE.MeshBasicMaterial({ color: land.water || land.star === 1 ? 0xf4f6ff : 0xffe2a8, fog: false })); orb.position.set(-52, 38, -165); sky.add(orb);
    const halo = glow(THREE, land.sun, 66, 0.55); halo.position.copy(orb.position); halo.material.fog = false; sky.add(halo);
    if (land.aurora) for (let r = 0; r < 3; r++) { const ag = new THREE.PlaneGeometry(190, 30, 60, 6), ap = ag.attributes.position, ac = [], base = new THREE.Color([0x2affa0, 0x4ad0ff, 0xa070ff][r]); for (let k = 0; k < ap.count; k++) { const u = (ap.getY(k) + 15) / 30, f = Math.sin(u * 3.14) * (0.65 + 0.35 * Math.sin(ap.getX(k) * 0.23 + r * 2)); ac.push(base.r * f, base.g * f, base.b * f); } ag.setAttribute("color", new THREE.Float32BufferAttribute(ac, 3)); const m = new THREE.Mesh(ag, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.set(0, 46 + r * 15, -150 + r * 12); sky.add(m); const base0 = Float32Array.from(ap.array); movers.push((tm) => { for (let k = 0; k < ap.count; k++) { const x = base0[k * 3]; ap.setY(k, base0[k * 3 + 1] + Math.sin(x * 0.06 + tm * 0.35 + r) * 7); ap.setZ(k, Math.sin(x * 0.11 - tm * 0.25 + r * 2) * 9); } ap.needsUpdate = true; }); }
    /* three rows of mountains, and clouds */
    land.hills.forEach((hc, row) => { const z = -165 + row * 30, mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(hc).lerp(new THREE.Color(land.hor), 0.28 - row * 0.1), fog: false }); for (let k = -6; k <= 6; k++) { const h = ran(16, 38) - row * 7, w = ran(20, 36), m = put(sky, new THREE.ConeGeometry(w, h, 9), mat, k * 26 + ran(-9, 9), h / 2 - 6 - row, z + ran(-6, 6)); m.rotation.y = R() * 6; if (row === 0 && h > 24 && !land.petals) put(sky, new THREE.ConeGeometry(w * 0.3, h * 0.3, 9), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xf4f4ff).lerp(new THREE.Color(land.hor), 0.3), fog: false }), m.position.x, h - 6 - h * 0.15 + 0.2, m.position.z).rotation.y = m.rotation.y; } });
    const cloudM = new THREE.MeshBasicMaterial({ color: new THREE.Color(land.hor).lerp(new THREE.Color(0xffffff), 0.45), transparent: true, opacity: land.star === 1 ? 0.18 : 0.8, fog: false, depthWrite: false });
    for (let k = 0; k < 7; k++) { const cl = new THREE.Group(); cl.position.set(ran(-100, 100), ran(34, 62), -150); sky.add(cl); for (let j = 0; j < 5; j++) put(cl, G.ball, cloudM, j * 5 - 10, ran(-1, 2), ran(-2, 2), [ran(5, 9), ran(2.4, 4), 4]); movers.push((tm) => (cl.position.x = ((cl.userData.x0 ??= cl.position.x) + tm * 0.6 + 100) % 200 - 100)); }
  }

  function buildLife() {
    const n = 260, pos = new Float32Array(n * 3); for (let k = 0; k < n; k++) pos.set([ran(-18, 18), ran(0, 12), ran(-45, 8)], k * 3);
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    weather = new THREE.Points(geo, new THREE.PointsMaterial({ color: land.snow ? 0xffffff : land.petals ? 0xffb0cc : 0xfff0b0, size: land.snow ? 0.17 : land.petals ? 0.22 : 0.09, transparent: true, opacity: 0.9, depthWrite: false })); weather.frustumCulled = false; root.add(weather);
    /* paper lanterns rising far off, and birds */
    for (let k = 0; k < 10; k++) { const l = new THREE.Group(); root.add(l); const c = pick([0xffb050, 0xff8a70, 0xffd880]); put(l, G.cyl, LIT(c), 0, 0, 0, [0.5, 0.75, 0.5]); const h = glow(THREE, c, 4, 0.5); l.add(h); const x = ran(-30, 30), dz = ran(30, 90), ph = R() * 20; movers.push((tm, dt, fz) => l.position.set(x + Math.sin(tm * 0.3 + k) * 2, 5 + ((tm * 0.7 + ph) % 20), fz - dz)); }
    const feather = M(land.snow ? 0xffffff : 0x46506a, { side: THREE.DoubleSide });
    for (let k = 0; k < 6; k++) { const b = new THREE.Group(); root.add(b); const wings = [-1, 1].map((q) => { const in_ = new THREE.Group(); b.add(in_); put(in_, G.box, feather, q * 0.45, 0, 0, [0.9, 0.05, 0.42]); const out = new THREE.Group(); out.position.x = q * 0.9; in_.add(out); put(out, G.box, feather, q * 0.4, 0, -0.05, [0.8, 0.04, 0.3]); return [in_, out, q]; }); put(b, G.ball, feather, 0, 0, 0, [0.2, 0.2, 0.5]); const ph = R() * 6; movers.push((tm, dt, fz) => { b.position.set(Math.sin(tm * 0.17 + ph) * 22, 11 + k + Math.sin(tm + ph) * 0.6, fz - 35 - Math.cos(tm * 0.17 + ph) * 12); b.rotation.y = tm * 0.17 + ph; for (const [a, o, q] of wings) { a.rotation.z = q * Math.sin(tm * 5 + ph) * 0.55; o.rotation.z = q * Math.sin(tm * 5 + ph - 0.9) * 0.4; } }); }
  }

  function build(i, startZ) {
    land = LANDS[i]; seed = 101 + i * 977;
    if (root) { scene.remove(root); root.traverse((o) => o.geometry && o.geometry.dispose()); }
    root = new THREE.Group(); scene.add(root); movers = []; chunks = []; water = null;
    scene.background = new THREE.Color(land.hor); scene.fog = new THREE.Fog(land.fog, 30, 150);
    sun.color.setHex(land.sun); sun.intensity = land.sunI; hemi.intensity = land.amb; hemi.color.setHex(0xffffff); hemi.groundColor.setHex(land.snow ? 0x8090b0 : 0x50604a);
    buildSky(); buildLife();
    const first = Math.floor(-startZ / CHUNK) - 1;
    for (let k = 0; k < CHUNKS; k++) { const c = makeChunk(first + k); c.g.position.z = -c.i * CHUNK; root.add(c.g); chunks.push(c); }
    if (land.water) {
      const nm = ripples(THREE, 26), mat = new THREE.MeshStandardMaterial({ color: 0x1c3a78, roughness: 0.12, metalness: 0.5, normalMap: nm, envMap: env, envMapIntensity: 0.7 });
      water = new THREE.Mesh(new THREE.PlaneGeometry(320, 320), mat); water.rotation.x = -Math.PI / 2; water.position.y = -0.2; root.add(water); mirrorWater(THREE, water, { strength: 0.9 });
      movers.push((tm, dt, fz) => { water.position.z = fz - 60; nm.offset.set(tm * 0.01, tm * 0.017 - (fz - 60) / (320 / 26)); });
    }
  }

  let made = 0;
  function tick(tm, dt, foxZ) {
    /* slices left behind are rebuilt ahead, one per frame at most */
    const back = chunks.find((c) => -c.i * CHUNK - CHUNK > foxZ + 18);
    if (back) { root.remove(back.g); back.g.traverse((o) => o.geometry && !Object.values(G).includes(o.geometry) && o.geometry.dispose()); const c = makeChunk(Math.max(...chunks.map((k) => k.i)) + 1); c.g.position.z = -c.i * CHUNK; root.add(c.g); chunks[chunks.indexOf(back)] = c; made++; }
    sky.position.z = foxZ;
    const p = weather.geometry.attributes.position, fall = land.snow ? -1.3 : land.petals ? -0.8 : 0.25;
    for (let k = 0; k < p.count; k++) { let y = p.getY(k) + fall * dt * (0.7 + (k % 5) * 0.15); if (y < 0) y = 12; if (y > 12) y = 0; p.setY(k, y); p.setX(k, p.getX(k) + Math.sin(tm * 0.9 + k) * dt * 0.4); }
    p.needsUpdate = true; weather.position.set(pathX(foxZ), 0, foxZ);
    for (const f of movers) f(tm, dt, foxZ);
    sun.position.set(pathX(foxZ) - 16, 20, foxZ - 8); sun.target.position.set(pathX(foxZ), 0, foxZ - 8);
  }
  return { build, tick, env, get land() { return land; } };
}

/* the fox: a rich orange coat, white bib, a swishing tail that follows through, and a lantern on a pole */
export function makeFox(THREE) {
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65, ...o });
  const put = (p, geo, m, x = 0, y = 0, z = 0, s) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (s) o.scale.set(...s); o.castShadow = true; p.add(o); return o; };
  const ball = new THREE.SphereGeometry(1, 20, 16), cone = new THREE.ConeGeometry(1, 1, 14), cyl = new THREE.CylinderGeometry(1, 1, 1, 10);
  const fur = M(0xf07a24), white = M(0xfff3e0), dark = M(0x4a2a1c), black = M(0x120c10, { roughness: 0.2 });
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  put(body, ball, fur, 0, 0.95, 0.05, [0.5, 0.48, 0.82]); put(body, ball, white, 0, 0.82, -0.38, [0.38, 0.36, 0.46]);
  const head = new THREE.Group(); head.position.set(0, 1.5, -0.66); body.add(head);
  put(head, ball, fur, 0, 0, 0, [0.46, 0.42, 0.42]); for (const q of [-1, 1]) { put(head, ball, white, q * 0.24, -0.14, -0.18, [0.24, 0.19, 0.22]); const e = put(head, cone, fur, q * 0.27, 0.46, 0.02, [0.18, 0.44, 0.12]); e.rotation.z = -q * 0.28; put(head, cone, dark, q * 0.33, 0.63, 0.02, [0.09, 0.17, 0.07]).rotation.z = -q * 0.28; put(head, ball, black, q * 0.18, 0.08, -0.38, [0.065, 0.085, 0.05]); put(head, ball, white, q * 0.16, 0.11, -0.43, [0.022, 0.022, 0.015]); }
  put(head, cone, white, 0, -0.08, -0.48, [0.19, 0.4, 0.17]).rotation.x = -Math.PI / 2; put(head, ball, black, 0, -0.08, -0.69, [0.07, 0.06, 0.05]);
  put(body, new THREE.TorusGeometry(0.33, 0.09, 8, 20), M(0x2a8ac8), 0, 1.2, -0.5).rotation.x = 1.1;
  const legs = [[-0.28, -0.45], [0.28, -0.45], [-0.28, 0.48], [0.28, 0.48]].map(([x, z], k) => { const l = new THREE.Group(); l.position.set(x, 0.75, z); body.add(l); put(l, cyl, fur, 0, -0.2, 0, [0.13, 0.4, 0.13]); put(l, cyl, dark, 0, -0.52, 0, [0.1, 0.34, 0.1]); put(l, ball, dark, 0, -0.69, -0.05, [0.13, 0.09, 0.17]); return l; });
  /* tail: a chain, each joint a beat behind the one before */
  const tail = []; let joint = body; for (let k = 0; k < 5; k++) { const j = new THREE.Group(); j.position.set(0, k ? 0.05 : 1.05, k ? 0.3 : 0.72); joint.add(j); const r = [0.2, 0.3, 0.34, 0.27, 0.15][k]; put(j, ball, k < 3 ? fur : white, 0, 0, 0.17, [r, r, 0.33]); tail.push(j); joint = j; }
  /* lantern on a pole over the shoulder */
  const pole = put(body, cyl, M(0x8a5a30), 0.42, 1.72, 0.05, [0.035, 1.5, 0.035]); pole.rotation.x = -0.55;
  const lamp = new THREE.Group(); lamp.position.set(0.42, 2.36, -0.4); body.add(lamp);
  const paper = M(0xffd54a, { emissive: 0xc08a10, roughness: 0.4 });
  put(lamp, ball, paper, 0, -0.34, 0, [0.26, 0.31, 0.26]); put(lamp, cyl, dark, 0, -0.04, 0, [0.15, 0.06, 0.15]); put(lamp, cyl, dark, 0, -0.66, 0, [0.15, 0.06, 0.15]); put(lamp, cyl, dark, 0, 0.08, 0, [0.015, 0.2, 0.015]);
  const halo = glow(THREE, 0xffd54a, 2.6, 0.55); halo.position.y = -0.34; lamp.add(halo);
  rimLight(THREE, body, 0xffc880, 0.5);
  const light = new THREE.PointLight(0xffc860, 0.55, 12); light.position.y = -0.34; lamp.add(light);
  return {
    g, lamp,
    colour(c) { paper.color.setHex(c); paper.emissive.setHex(c).multiplyScalar(0.65); halo.material.color.setHex(c); light.color.setHex(c); },
    /* walk 0..1, bright 0..1 */
    tick(tm, walk, bright = 0.6) {
      const s = tm * 9;
      legs.forEach((l, k) => (l.rotation.x = Math.sin(s + (k === 0 || k === 3 ? 0 : Math.PI)) * 0.6 * walk));
      body.position.y = Math.abs(Math.sin(s)) * 0.08 * walk + Math.sin(tm * 2) * 0.012;
      head.rotation.x = Math.sin(tm * 1.3) * 0.04; head.rotation.z = Math.sin(tm * 0.7) * 0.05;
      tail.forEach((j, k) => { j.rotation.y = Math.sin(tm * (2.5 + walk * 4) - k * 0.7) * 0.18; j.rotation.x = -0.16 - Math.sin(tm * 2 - k * 0.6) * 0.07; });
      lamp.rotation.z = Math.sin(s * 0.5 - 1) * 0.16 * walk + Math.sin(tm * 1.7) * 0.05; lamp.rotation.x = Math.sin(s - 1.4) * 0.1 * walk;
      halo.material.opacity = 0.3 + bright * 0.45 + Math.sin(tm * 3) * 0.04; halo.scale.setScalar(2 + bright * 1.8); light.intensity = 0.35 + bright * 0.5;
    }
  };
}
