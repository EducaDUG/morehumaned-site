/* Above the water: sky and sun, a rolling sea, the coast of each place on the horizon, seabirds and the whale's blow.
   createSurface(THREE, parent, kind, lin) -> { tick(dt, t, x, z), view(scene, above), blow(x, z, sperm), remove() } */
import { basque } from "./basque.js?v=1";
import { mirrorWater, ripples } from "../../engine/pl-water.js?v=4";
export function createSurface(THREE, parent, kind, lin) {
  const root = new THREE.Group(), above = new THREE.Group(), land = new THREE.Group(); parent.add(root); root.add(above); above.add(land); above.visible = false;
  let r = 29; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, movers = [];
  const COLD = kind === "arctic" || kind === "antarctica", WARM = kind === "reef" || kind === "indian" || kind === "gulf";
  const SKY = COLD ? [0x4a7ab8, 0xdce8f4] : WARM ? [0x1f7fd8, 0xc8ecff] : [0x3a78b8, 0xd4e4ee], SEA = COLD ? 0x16486a : WARM ? 0x0f78a0 : 0x145878;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: lin(c), roughness: 0.9, flatShading: true, ...o });
  const put = (geo, m, x, y, z, p = land) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
  const ball = (s, d = 1) => new THREE.IcosahedronGeometry(s, d), cone = (a, h, n = 7) => new THREE.ConeGeometry(a, h, n), cyl = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n), box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
  /* sky with sun and clouds */
  const dg = new THREE.SphereGeometry(620, 32, 18), cols = [], top = lin(SKY[0]), low = lin(SKY[1]), dp = dg.attributes.position;
  for (let i = 0; i < dp.count; i++) { const c = low.clone().lerp(top, Math.max(0, Math.min(1, dp.getY(i) / 260))); cols.push(c.r, c.g, c.b); } dg.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  put(dg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }), 0, 0, 0).renderOrder = -10;
  put(new THREE.SphereGeometry(14, 20, 14), new THREE.MeshBasicMaterial({ color: COLD ? 0xfff6dc : 0xfff0b0, fog: false }), -210, COLD ? 70 : 170, -450);
  const cm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.86, fog: false });
  for (let i = 0; i < 12; i++) { const g = new THREE.Group(); g.position.set((rnd() - 0.5) * 700, 55 + rnd() * 90, -120 - rnd() * 340); land.add(g); const s = 9 + rnd() * 16; for (let k = 0; k < 5; k++) put(ball(1, 2), cm, (k - 2) * s * 0.7, rnd() * 3, rnd() * 5, g).scale.set(s * (0.6 + rnd() * 0.6), s * (0.2 + rnd() * 0.2), s * 0.45); const v = 0.6 + rnd(); movers.push((t, dt) => { g.position.x += v * dt; if (g.position.x > 380) g.position.x = -380; }); }
  /* ---- coasts: spots are (degrees from straight ahead, distance) ---- */
  const spot = (deg, d) => [Math.sin((deg * Math.PI) / 180) * d, -Math.cos((deg * Math.PI) / 180) * d];
  const hill = (x, z, w, h, col) => { const m = put(ball(1, 1), M(col), x, -1, z); m.scale.set(w, h, w * 0.7); m.rotation.y = rnd() * 3; return m; };
  const peak = (x, z, w, h, col, snow) => { put(cone(w, h, 7), M(col), x, h / 2 - 1, z); if (snow) put(cone(w * 0.42, h * 0.42, 7), M(0xf6fbff), x, h * 0.79 - 1 + 0.15, z).scale.set(1.04, 1, 1.04); };
  const palm = (x, y, z, s) => { const lean = (rnd() - 0.5) * 0.5; put(cyl(0.18 * s, 0.32 * s, 4 * s), M(0x7a5a34), x + lean * s, y + 2 * s, z).rotation.z = -lean * 0.5; const crown = new THREE.Group(); crown.position.set(x + lean * 2 * s, y + 4 * s, z); land.add(crown); for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283, l = put(box(2.4 * s, 0.1, 0.6 * s), M(0x2f9a46), Math.cos(a) * 1.1 * s, -0.25 * s, Math.sin(a) * 1.1 * s, crown); l.rotation.y = -a; l.rotation.z = -0.35; } movers.push((t) => (crown.rotation.z = Math.sin(t * 1.3 + x) * 0.05)); };
  const island = (x, z, s) => { const beach = put(cyl(9 * s, 11 * s, 1.6, 20), M(0xf2dfa8), x, 0.2, z); beach.scale.z = 0.7; put(cyl(13 * s, 13 * s, 0.1, 28), M(0x4ad0c8, { transparent: true, opacity: 0.75 }), x, 0.42, z).scale.z = 0.7; hill(x, z, 6.5 * s, 3.4 * s, 0x2f8a3e); for (let i = 0; i < 9; i++) palm(x + (rnd() - 0.5) * 14 * s, 0.9, z + (rnd() - 0.5) * 6 * s, s * (0.9 + rnd() * 0.5)); };
  const lighthouse = (x, z, base) => { for (let i = 0; i < 5; i++) put(cyl(1.5 - i * 0.16, 1.66 - i * 0.16, 2.2, 14), M(i % 2 ? 0xd8362a : 0xfaf8f0), x, base + 1.1 + i * 2.2, z); put(ball(1, 1), new THREE.MeshBasicMaterial({ color: 0xfff2a0 }), x, base + 11.6, z); put(cone(1.4, 1.3, 14), M(0xd8362a), x, base + 13, z); };
  const house = (x, y, z, col) => { put(box(2.4, 1.8, 2), M(col), x, y + 0.9, z); put(cone(2, 1.4, 4), M(0xb0442e), x, y + 2.5, z).rotation.y = Math.PI / 4; };
  const berg = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, 0, z); land.add(g); const m = M(0xeaf8ff, { emissive: lin(0x1a3a50) }); for (let i = 0; i < 4; i++) { const b = put(ball(s * (0.5 + rnd() * 0.5), 0), m, (rnd() - 0.5) * s * 1.4, rnd() * s * 0.25, (rnd() - 0.5) * s * 0.6, g); b.scale.y = 0.6 + rnd() * 1.1; b.rotation.set(rnd(), rnd() * 3, rnd()); } put(cyl(s * 1.5, s * 1.3, 0.5, 9), M(0x8fe0ea), 0, 0.15, 0, g); const ph = rnd() * 6; movers.push((t) => (g.position.y = Math.sin(t * 0.7 + ph) * 0.15)); };
  const floe = (x, z, s, who) => { const g = new THREE.Group(); g.position.set(x, 0.45, z); land.add(g); put(cyl(s, s * 0.9, 0.7, 9), M(0xf4fbff, { emissive: lin(0x203040) }), 0, 0, 0, g);
    for (let i = 0; i < (who === "penguin" ? 7 : who === "bear" ? 1 : 0); i++) { const c = new THREE.Group(); c.position.set((rnd() - 0.5) * s, 0.35, (rnd() - 0.5) * s * 0.8); g.add(c);
      if (who === "penguin") { put(cyl(0.22, 0.34, 0.9), M(0x14181f), 0, 0.45, 0, c); put(ball(0.26), M(0x14181f), 0, 1.05, 0, c); put(ball(0.26), M(0xffffff), 0, 0.5, 0.17, c).scale.y = 1.6; put(cone(0.08, 0.25), M(0xffa020), 0, 1.02, 0.3, c).rotation.x = Math.PI / 2; const ph = rnd() * 6; movers.push((t) => (c.rotation.z = Math.sin(t * 3 + ph) * 0.12)); }
      else { const w = M(0xfff8e6); put(ball(0.9), w, 0, 0.9, 0, c).scale.set(1.5, 0.9, 0.9); put(ball(0.45), w, 1.35, 1.35, 0, c); put(ball(0.18), M(0x222222), 1.78, 1.3, 0, c); for (const a of [-0.8, 0.8]) for (const b of [-0.4, 0.4]) put(cyl(0.2, 0.24, 0.8), w, a, 0.35, b, c); } }
    const ph = rnd() * 6; movers.push((t) => { g.position.y = 0.45 + Math.sin(t * 1.1 + ph) * 0.14; g.rotation.z = Math.sin(t * 0.9 + ph) * 0.02; }); };
  if (kind === "reef" || kind === "indian") {
    for (const [a, d, s] of [[-38, 95, 1.5], [6, 160, 1.7], [-78, 130, 1.4], [44, 115, 1.1], [95, 150, 1.6], [-135, 170, 1.8], [160, 190, 1.5]]) island(...spot(a, d), s);
    if (kind === "indian") for (let i = 0; i < 6; i++) { const [x, z] = spot(-24 + i * 3.2, 84); house(x, 2.2, z, 0xc89a5a); for (const e of [-0.9, 0.9]) put(cyl(0.15, 0.15, 2.6), M(0x5a3a1e), x + e, 1, z); }
    for (const [a, d, c] of [[-14, 70, 0xff6a4a], [28, 90, 0xffd23f]]) { const [x, z] = spot(a, d), g = new THREE.Group(); g.position.set(x, 0, z); land.add(g); put(box(4, 0.9, 1.6), M(0xf4ead0), 0, 0.6, 0, g); put(cyl(0.1, 0.1, 5), M(0x6a4a2a), 0, 3, 0, g); put(cone(1.8, 4.2, 3), M(c), 0.6, 3.4, 0, g).scale.z = 0.12; movers.push((t) => { g.rotation.z = Math.sin(t * 1.2 + a) * 0.06; g.position.y = Math.sin(t + a) * 0.15; }); }
  } else if (kind === "gulf") {
    for (let i = 0; i < 26; i++) { const [x, z] = spot(-170 + i * 13.5, 170 + rnd() * 50), h = 14 + rnd() * 24, w = 14 + rnd() * 14; put(cyl(w * 0.55, w, h, 7), M([0xb8603a, 0xa84e30, 0xd0844e][i % 3]), x, h / 2 - 2, z); put(cyl(w * 0.57, w * 0.57, 2, 7), M(0xe0a870), x, h - 2, z); }
    for (const [a, d] of [[-32, 92], [22, 110], [-85, 100], [90, 120]]) { const [x, z] = spot(a, d); hill(x, z, 16, 4.5, 0xd8b070); for (let i = 0; i < 9; i++) { const cx = x + (rnd() - 0.5) * 22, cz = z + 6 + rnd() * 3, h = 3 + rnd() * 4, g = M(0x3f7f46); put(cyl(0.45, 0.5, h), g, cx, 1 + h / 2, cz); for (const e of [-1, 1]) { put(box(1.1, 0.4, 0.4), g, cx + e * 0.8, 1 + h * (0.45 + e * 0.1), cz); put(cyl(0.3, 0.3, h * 0.4), g, cx + e * 1.3, 1 + h * (0.66 + e * 0.1), cz); } } }
  } else if (kind === "biscay") {
    basque({ THREE, lin, land, rnd, movers, spot });
  } else if (kind === "nz") {
    for (let i = 0; i < 16; i++) { const [x, z] = spot(-160 + i * 21, 220 + rnd() * 40); peak(x, z, 34 + rnd() * 22, 38 + rnd() * 34, 0x40606a, true); }
    for (let i = 0; i < 18; i++) { const [x, z] = spot(-140 + i * 16, 125 + rnd() * 30); hill(x, z, 18 + rnd() * 14, 9 + rnd() * 10, [0x2f7a3e, 0x3f8a40, 0x55904a][i % 3]); }
    for (let i = 0; i < 90; i++) { const [x, z] = spot(-80 + rnd() * 130, 96 + rnd() * 18), h = 2.5 + rnd() * 3; put(cone(1.2, h), M(i % 3 ? 0x1f5a34 : 0x2f7040), x, h / 2 + 1, z); }
    { const [x, z] = spot(-34, 82); hill(x, z, 13, 7, 0x5a6a58); put(cyl(9, 10, 2.4, 9), M(0x6a7a58), x, 5.6, z); lighthouse(x, z, 6); }
  } else {
    for (let i = 0; i < 24; i++) { const [x, z] = spot(-170 + i * 14.5, 200 + rnd() * 40), h = 24 + rnd() * 34; peak(x, z, 22 + rnd() * 18, h, kind === "arctic" ? 0x56687c : 0x7a8ea8, true); }
    if (kind === "antarctica") for (let i = 0; i < 40; i++) { const [x, z] = spot(-60 + i * 4.2, 140 + Math.sin(i) * 6), h = 8 + rnd() * 5; put(box(12, h, 7), M(i % 2 ? 0xe4f6ff : 0xcfeafa, { emissive: lin(0x14304a) }), x, h / 2 - 1, z).rotation.y = rnd() * 0.4; }
    for (const [a, d, s] of [[-44, 70, 5], [14, 96, 8], [48, 74, 4], [-90, 90, 7], [110, 100, 6], [-4, 130, 10], [175, 110, 8]]) berg(...spot(a, d), s);
    const who = kind === "antarctica" ? "penguin" : "bear"; for (const [a, d, s, w] of [[-18, 34, 4.6, who], [20, 52, 4, who], [-62, 42, 3.6, ""], [52, 36, 3, ""], [-36, 56, 5.5, who]]) floe(...spot(a, d), s, w);
    for (let i = 0; i < 16; i++) floe(...spot(-180 + rnd() * 360, 24 + rnd() * 60), 0.7 + rnd() * 1.4, "");
  }
  /* seabirds */
  for (let i = 0; i < 11; i++) { const g = new THREE.Group(); land.add(g); const w = [-1, 1].map((e) => { const p = new THREE.Group(), tip = new THREE.Group(), white = M(0xffffff, { emissive: lin(0x606870) }); g.add(p); p.add(tip); tip.position.x = e * 0.65; put(box(0.65, 0.07, 0.36), white, e * 0.32, 0, 0, p); put(box(0.65, 0.05, 0.24), white, e * 0.32, 0, 0.05, tip); return p; }); const [cx, cz] = spot(-40 + rnd() * 70, 26 + rnd() * 40), y = 7 + rnd() * 12, rr = 5 + rnd() * 9;
    movers.push((t) => { const a = t * 0.35 + i; g.position.set(cx + Math.cos(a) * rr, y + Math.sin(t + i) * 0.8, cz + Math.sin(a) * rr); g.rotation.y = -a; w[0].rotation.z = Math.sin(t * 5 + i) * 0.4; w[1].rotation.z = -w[0].rotation.z; w[0].children[0].rotation.z = Math.sin(t * 5 + i - 1.1) * 0.55; w[1].children[0].rotation.z = -w[0].children[0].rotation.z; }); }
  /* ---- the rolling sea ---- */
  const N = 88, SIZE = 190, wg = new THREE.PlaneGeometry(SIZE, SIZE, N, N); wg.rotateX(-Math.PI / 2); const wp = wg.attributes.position, wn = wg.attributes.normal, wc = new Float32Array(wp.count * 3); wg.setAttribute("color", new THREE.BufferAttribute(wc, 3));
  const sea = lin(SEA), deep = sea.clone().multiplyScalar(0.7), foam = lin(0xe8fbff);
  const water = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.18, metalness: 0.25, emissive: lin(SEA).multiplyScalar(0.22), transparent: true, opacity: 0.94 })); water.frustumCulled = false; above.add(water);
  const ripple = ripples(THREE, 17); water.material.normalMap = ripple; water.material.normalScale.set(0.11, 0.11); mirrorWater(THREE, water, { strength: 0.9, wobble: 0.03, reach: 100 });
  const far = put(new THREE.RingGeometry(SIZE * 0.49, 640, 64), new THREE.MeshStandardMaterial({ color: sea, roughness: 0.25, metalness: 0.25, emissive: lin(SEA).multiplyScalar(0.22), side: THREE.DoubleSide }), 0, 0.42, 0, above); far.rotation.x = -Math.PI / 2;
  const WAVE = [[0.34, 0.09, 1.25, 0.2], [-0.08, 0.27, -1.05, 0.15], [0.62, 0.55, 2.1, 0.07], [-0.9, 1.3, -2.7, 0.035]];
  const roll = (t, cx, cz) => { water.position.set(cx, 0.5, cz); for (let i = 0; i < wp.count; i++) { const x = wp.getX(i), z = wp.getZ(i), gx = x + cx, gz = z + cz; let h = 0, dx = 0, dz = 0; for (const [a, b, s, amp] of WAVE) { const q = a * gx + b * gz + s * t, c = Math.cos(q) * amp; h += Math.sin(q) * amp; dx += c * a; dz += c * b; } const edge = Math.min(1, Math.max(0, (SIZE / 2 - Math.max(Math.abs(x), Math.abs(z))) / 20)); h *= edge; wp.setY(i, h); const l = Math.hypot(dx, 1, dz); wn.setXYZ(i, -dx / l, 1 / l, -dz / l);
      const f = Math.max(0, (h - 0.27) * 5.5), c = h > 0 ? sea : deep, k = Math.min(1, f); wc[i * 3] = c.r + (foam.r - c.r) * k; wc[i * 3 + 1] = c.g + (foam.g - c.g) * k; wc[i * 3 + 2] = c.b + (foam.b - c.b) * k; } wp.needsUpdate = wn.needsUpdate = wg.attributes.color.needsUpdate = true; };
  /* ---- the blow, and rings of foam round the whale's back ---- */
  const NB = 340, bp = new Float32Array(NB * 3), bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.BufferAttribute(bp, 3));
  const puffT = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const mist = new THREE.Points(bg, new THREE.PointsMaterial({ map: puffT, size: 0.75, transparent: true, depthWrite: false })); mist.frustumCulled = false; mist.visible = false; root.add(mist);
  const seeds = [...Array(NB)].map(() => [rnd() * 6.283, rnd(), rnd(), rnd()]); let B = null;
  const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; above.add(m); return m; });
  const kept = {}; let isAbove = false, coast = null; /* where the coast is pinned while the whale is up, so it can be swum towards */
  return {
    blow(x, z, sperm) { B = { x, z, sperm, t: 0 }; },
    view(scene, on) {
      if (on && !isAbove) { kept.bg = scene.background; kept.fog = [scene.fog.color.clone(), scene.fog.near, scene.fog.far]; }
      if (!on && isAbove) { scene.background = kept.bg; scene.fog.color.copy(kept.fog[0]); scene.fog.near = kept.fog[1]; scene.fog.far = kept.fog[2]; }
      isAbove = on; above.visible = on; if (!on) coast = null; if (on) { scene.background = low; scene.fog.color.copy(low); scene.fog.near = 90; scene.fog.far = 560; }
    },
    tick(dt, t, x, z) {
      if (above.visible) { const step = SIZE / N, cx = Math.round(x / step) * step, cz = Math.round(z / step) * step; roll(t, cx, cz); ripple.offset.set((cx / SIZE) * 17 + t * 0.03, (-cz / SIZE) * 17 + t * 0.018); far.position.x = cx; far.position.z = cz; if (coast === null || Math.abs(z - coast) > 250) coast = z; land.position.set(0, 0, coast); movers.forEach((f) => f(t, dt)); rings.forEach((m, i) => { const u = (t * 0.45 + i / 3) % 1; m.position.set(x, 0.62 + 0.18, z); m.scale.set(1.3 + u * 4, 2.6 + u * 4.6, 1); m.material.opacity = 0.5 * (1 - u); }); }
      mist.visible = !!B; if (!B) return; B.t += dt; if (B.t > 2.4) { B = null; mist.visible = false; return; }
      for (let i = 0; i < NB; i++) { const [a, u, v, w] = seeds[i], age = Math.max(0, B.t - u * 0.7), up = 7.5 + v * 3, y = 0.8 + up * age - 4.6 * age * age, spread = (0.15 + w * 0.9) * age; bp[i * 3] = B.x + Math.cos(a) * spread - (B.sperm ? age * 2.2 : 0); bp[i * 3 + 1] = age > 0 && y > 0.4 ? y : -40; bp[i * 3 + 2] = B.z - 1.4 + Math.sin(a) * spread - (B.sperm ? age * 2.2 : 0); }
      mist.material.opacity = Math.min(1, (2.4 - B.t) * 1.2); bg.attributes.position.needsUpdate = true;
    },
    remove() { parent.remove(root); },
  };
}
