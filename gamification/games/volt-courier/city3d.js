/* The night city around Volt Courier: hilly streets, blocks of lit buildings, a far skyline, lamps, trees, signs, traffic, moon and balloons.
   buildCity(S3, C, L, world, pos, STEP) -> tick(dt, t). Junction i is at pos(i). */
import { N, adjacent } from "./sim.js?v=1";

import { relief } from "../../engine/pl-relief.js?v=4";
export function buildCity(S3, C, L, world, pos, STEP) {
  const { THREE } = S3, movers = [];
  let r = L.seed * 7 + 3; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, pick = (a) => a[Math.floor(rnd() * a.length)];
  const calm = (o) => (o.traverse((q) => (q.castShadow = false)), o);
  const faces = [["#2a3470", "#ffd86a"], ["#4a2a6a", "#8fe8ff"], ["#1f4a5a", "#ffe9a0"], ["#6a2a4a", "#ffc0e0"], ["#33384a", "#aef0c0"]].map(([wall, lit]) => {
    const paint = (only) => { const c = document.createElement("canvas"); c.width = 128; c.height = 256; const x = c.getContext("2d"); x.fillStyle = only ? "#000" : wall; x.fillRect(0, 0, 128, 256);
      for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const on = (i * 7 + j * 3 + wall.length) % 4 !== 0; x.fillStyle = on ? lit : only ? "#000" : "#10142a"; x.fillRect(10 + i * 29, 10 + j * 28, 20, 18); }
      x.fillStyle = "#ffb84d"; x.fillRect(6, 232, 116, 18); const t = new THREE.CanvasTexture(c); return t; };
    return new THREE.MeshStandardMaterial({ map: paint(false), emissiveMap: paint(true), emissive: 0xffffff, emissiveIntensity: 0.75, roughness: 0.8 }); });
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const building = (x, base, z, w, d, H) => { const m = new THREE.Mesh(unit, pick(faces)); m.scale.set(w, H, d); m.position.set(x, base + H / 2 - 4, z); world.add(m); const top = base + H - 4;
    const k = rnd(); if (k < 0.3) S3.cone(Math.min(w, d) * 0.7, 2.2, pick([0xb8442f, 0x2f7f8a, 0x7a4a9a]), x, top + 1.1, z, world, 4).rotation.y = Math.PI / 4; else if (k < 0.6) { S3.box(w * 0.5, 0.8, d * 0.5, 0x3a4270, x, top + 0.4, z, world); S3.cyl(0.05, 0.05, 2, 0x9aa4c8, x, top + 1.8, z, world); S3.ball(0.16, 0xff4a5a, x, top + 2.9, z, world, { emissive: 0xff2030 }); }
    else S3.box(w + 0.2, 0.3, d + 0.2, pick([0x34d399, 0xff5a9a, 0x5ef2ff, 0xffd54a]), x, top + 0.15, z, world, { emissive: 0x333333 }); };
  /* ground well below, streets as sloped ribbons, junction squares */
  for (const c of [0x3b3f55, 0x70769a, 0x454a63]) relief(S3.THREE, S3.mat(c), { scale: 0.5, bump: 0.07, shade: 0.1 });
  { const low = new S3.THREE.DirectionalLight(0xff9a4a, 0.32); low.position.set(-60, 16, 20); world.add(low, low.target); }
  S3.box(600, 1, 600, 0x141833, 0, -5, 0, world);
  const ribbon = (A, B, w, color, lift, o) => { const a = new THREE.Vector3(...A), b = new THREE.Vector3(...B), m = S3.box(1, 1, 1, color, 0, 0, 0, world, o); m.scale.set(w, 0.3, a.distanceTo(b)); m.position.copy(a).add(b).multiplyScalar(0.5); m.position.y += lift; m.lookAt(b.x, b.y + lift, b.z); m.castShadow = false; return m; };
  for (let a = 0; a < N * N; a++) for (const b of [a + 1, a + N]) if (b < N * N && adjacent(a, b)) { const A = pos(a), B = pos(b), side = b === a + 1 ? [0, 1] : [1, 0];
    ribbon(A, B, 6, 0x3b3f55, -0.15); ribbon(A, B, 0.14, 0xffd54a, 0.02, { emissive: 0x665010 });
    for (const s of [-1, 1]) ribbon([A[0] + side[0] * s * 3.5, A[1], A[2] + side[1] * s * 3.5], [B[0] + side[0] * s * 3.5, B[1], B[2] + side[1] * s * 3.5], 1.1, 0x70769a, -0.08);
    /* lamps and trees beside the street */
    for (const [u, s] of [[0.3, -1], [0.68, 1]]) { const x = A[0] + (B[0] - A[0]) * u + side[0] * s * 3.7, y = A[1] + (B[1] - A[1]) * u, z = A[2] + (B[2] - A[2]) * u + side[1] * s * 3.7;
      if (rnd() < 0.55) { S3.cyl(0.08, 0.11, 3.2, 0x222840, x, y + 1.6, z, world); S3.ball(0.3, 0xffe6a0, x, y + 3.3, z, world, { emissive: 0xffc850 }); }
      else { S3.cyl(0.14, 0.2, 1.3, 0x6a4a3a, x, y + 0.65, z, world); calm(S3.ball(0.8, pick([0x2f8f6a, 0x3aa070, 0xd86a9a]), x, y + 1.9, z, world)); } } }
  for (let a = 0; a < N * N; a++) { const [x, y, z] = pos(a); S3.box(6.6, 0.32, 6.6, 0x454a63, x, y - 0.17, z, world); for (let k = -2; k <= 2; k += 1) S3.box(0.5, 0.05, 1.3, 0xe8eaf4, x + k * 0.9, y + 0.02, z + 2.4, world);
    S3.cyl(1.8, 2.6, y + 5, 0x1d2244, x, (y - 5) / 2 - 0.2, z, world); }
  /* blocks between streets, and two rings of buildings outside */
  const half = ((N - 1) / 2) * STEP, hAt = (i, j) => pos(Math.max(0, Math.min(N - 1, j)) * N + Math.max(0, Math.min(N - 1, i)))[1];
  for (let j = -2; j < N + 1; j++) for (let i = -2; i < N + 1; i++) {
    const inside = i >= 0 && j >= 0 && i < N - 1 && j < N - 1, cx = -half + (i + 0.5) * STEP, cz = -half + (j + 0.5) * STEP, base = Math.min(hAt(i, j), hAt(i + 1, j), hAt(i, j + 1), hAt(i + 1, j + 1));
    for (const [ox, oz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const w = 3.2 + rnd() * 0.9, d = 3.2 + rnd() * 0.9, H = inside ? 7 + rnd() * rnd() * 9 : 9 + rnd() * 16; building(cx + ox * 2.45, base, cz + oz * 2.45, w, d, H); }
  }
  /* far skyline, moon, stars, balloons */
  for (let k = 0; k < 90; k++) { const a = (k / 90) * 6.283, d = half + 62 + rnd() * 50; building(Math.cos(a) * d, -2, Math.sin(a) * d, 6 + rnd() * 7, 6 + rnd() * 7, 14 + rnd() * 34); }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false })); moon.position.set(-120, 90, -190); world.add(moon);
  const sp = new Float32Array(900 * 3); for (let k = 0; k < 900; k++) { const a = rnd() * 6.283, e = 0.15 + rnd() * 1.3; sp.set([Math.cos(a) * Math.cos(e) * 320, Math.sin(e) * 320, Math.sin(a) * Math.cos(e) * 320], k * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); world.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.8, sizeAttenuation: false, fog: false })));
  for (let k = 0; k < 4; k++) { const g = S3.group(0, 0, 0, world), c = pick([0xe8456a, 0xffb02a, 0x7a5ae8, 0x2ab8c8]); const b = S3.ball(2.2, c, 0, 0, 0, g, { emissive: c, emissiveIntensity: 0.4 }); b.scale.y = 1.25; S3.cone(1, 1.2, c, 0, -2.8, 0, g).rotation.x = Math.PI; S3.box(0.9, 0.7, 0.9, 0x8a5a30, 0, -4.1, 0, g); calm(g);
    const a0 = (k / 4) * 6.283; movers.push((dt, t) => g.position.set(Math.cos(a0 + t * 0.03) * (half + 16), 22 + k * 3 + Math.sin(t * 0.5 + k) * 1.5, Math.sin(a0 + t * 0.03) * (half + 16))); }
  /* other traffic keeps to the streets */
  for (let k = 0; k < 12; k++) { const g = S3.group(0, 0, 0, world), c = pick([0x2a7ae8, 0xffc533, 0x3ac86a, 0xb45ae8, 0xf4f4f4]); S3.box(1.3, 0.55, 2.4, c, 0, 0.55, 0, g); S3.box(1.15, 0.45, 1.2, 0x9fdcff, 0, 1.05, -0.1, g); for (const s of [-0.4, 0.4]) { S3.box(0.25, 0.18, 0.08, 0xfff6c0, s, 0.6, 1.22, g, { emissive: 0xffe080 }); S3.box(0.25, 0.18, 0.08, 0xff3030, s, 0.6, -1.22, g, { emissive: 0xff2020 }); } calm(g);
    const horiz = k % 2 === 0, line = Math.floor(rnd() * N); let u = rnd() * (N - 1); const dir = rnd() < 0.5 ? 1 : -1;
    movers.push((dt) => { u += dir * dt * 0.22; if (u > N - 1) u -= N - 1; if (u < 0) u += N - 1; const i = Math.floor(u), f = u - i, a = pos(horiz ? line * N + i : i * N + line), b = pos(horiz ? line * N + Math.min(N - 1, i + 1) : Math.min(N - 1, i + 1) * N + line);
      g.position.set(a[0] + (b[0] - a[0]) * f + (horiz ? 0 : dir * 1.7), a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f - (horiz ? dir * 1.7 : 0)); g.rotation.y = Math.atan2(horiz ? dir : 0, horiz ? 0 : dir); }); }
  return (dt, t) => movers.forEach((f) => f(dt, t));
}
