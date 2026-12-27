/* Deep space for Play Lab: a painted nebula sky, galaxies, a tumbling asteroid ring, shooting stars, and detailed planet skins. */
export function space(THREE, scene, { radius = 700, belt = 0, seed = 9 } = {}) {
  let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, grp = new THREE.Group(); scene.add(grp);
  const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
  const sky = tex(2048, 1024, (x) => { x.fillStyle = "#050718"; x.fillRect(0, 0, 2048, 1024);
    const cloud = (cx, cy, rr, col) => [-2048, 0, 2048].forEach((o) => { const g = x.createRadialGradient(cx + o, cy, 0, cx + o, cy, rr); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(cx + o - rr, cy - rr, rr * 2, rr * 2); });
    for (let i = 0; i < 90; i++) { const cx = rnd() * 2048; cloud(cx, 512 + Math.sin(cx / 326) * 170 + (rnd() - 0.5) * 220, 50 + rnd() * 170, ["rgba(130,70,220,.16)", "rgba(40,130,230,.15)", "rgba(230,80,160,.12)", "rgba(40,200,190,.09)", "rgba(255,190,110,.07)"][i % 5]); }
    for (let i = 0; i < 4200; i++) { const big = rnd() < 0.02; x.fillStyle = ["#ffffff", "#cfe0ff", "#ffe6c0", "#ffd0d0"][i % 4]; x.globalAlpha = 0.35 + rnd() * 0.65; const sx = rnd() * 2048, sy = rnd() * 1024, s = big ? 2.6 : rnd() * 1.4 + 0.3; x.beginPath(); x.arc(sx, sy, s, 0, 7); x.fill(); if (big) { x.globalAlpha = 0.3; x.fillRect(sx - 9, sy - 0.5, 18, 1); x.fillRect(sx - 0.5, sy - 9, 1, 18); } } x.globalAlpha = 1; });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(radius, 40, 24), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, fog: false, depthWrite: false })); dome.renderOrder = -10; grp.add(dome);
  const galaxy = tex(256, 256, (x) => { for (let i = 0; i < 2600; i++) { const a = (i % 2) * 3.14 + i * 0.011, d = (i / 2600) * 120 + rnd() * 8; x.fillStyle = `hsla(${200 + rnd() * 120},90%,${65 + rnd() * 30}%,${0.7 - d / 220})`; x.fillRect(128 + Math.cos(a) * d + (rnd() - 0.5) * 9, 128 + Math.sin(a) * d * 0.55 + (rnd() - 0.5) * 6, 2.4, 2.4); } const g = x.createRadialGradient(128, 128, 0, 128, 128, 36); g.addColorStop(0, "rgba(255,240,210,.95)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(80, 80, 96, 96); });
  [[0.6, 0.35, 120], [2.7, -0.2, 90], [4.4, 0.55, 70]].forEach(([a, e, s]) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: galaxy, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); sp.position.set(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(radius * 0.9); sp.scale.set(s, s, 1); grp.add(sp); });
  let rocks = null, data = [];
  if (belt) { rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0x2e241f, roughness: 1, flatShading: true, emissive: 0x050302 }), 320); for (let i = 0; i < 320; i++) data.push([rnd() * 6.283, belt * (1 + rnd() * 0.45), -6 - rnd() * 22, 0.4 + rnd() * rnd() * 3, rnd() * 6]); rocks.frustumCulled = false; grp.add(rocks); }
  const comet = new THREE.Mesh(new THREE.ConeGeometry(1.2, 34, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); comet.rotation.z = Math.PI / 2; grp.add(comet);
  const d = new THREE.Object3D();
  return { grp, follow(p) { dome.position.copy(p); }, tick(t) {
    if (rocks) { data.forEach(([a, rr, y, s, ph], i) => { const q = a + t * 0.01; d.position.set(Math.cos(q) * rr, y, Math.sin(q) * rr); d.rotation.set(t * 0.2 + ph, t * 0.13 + ph, 0); d.scale.setScalar(s); d.updateMatrix(); rocks.setMatrixAt(i, d.matrix); }); rocks.instanceMatrix.needsUpdate = true; }
    const u = (t % 9) / 9; comet.visible = u < 0.3; comet.position.set(-220 + u * 1500, 90 - u * 90, -260); } };
}

/* kind: earth, gas, lava, haze, moon, rock */
export function planetSkin(THREE, kind, seed = 4) {
  let r = seed * 977 + 13; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, c = document.createElement("canvas"); c.width = 1024; c.height = 512; const x = c.getContext("2d");
  const blob = (cx, cy, rr, col, n = 16) => [-1024, 0, 1024].forEach((o) => { x.fillStyle = col; x.beginPath(); let k = r; for (let i = 0; i <= n; i++) { const a = (i / n) * 6.283, q = rr * (0.6 + (((Math.sin(i * 12.9 + cx) * 43758) % 1) + 1) % 1 * 0.7); x.lineTo(cx + o + Math.cos(a) * q * 1.3, cy + Math.sin(a) * q * 0.8); } x.fill(); r = k; });
  const fill = (col) => { x.fillStyle = col; x.fillRect(0, 0, 1024, 512); };
  if (kind === "earth") { const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#1a4a8a"); g.addColorStop(0.5, "#1f78c0"); g.addColorStop(1, "#1a4a8a"); x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 7; i++) { const cx = rnd() * 1024, cy = 110 + rnd() * 290; blob(cx, cy, 45 + rnd() * 60, "#3f9a4a", 26); for (let k = 0; k < 9; k++) blob(cx + (rnd() - 0.5) * 140, cy + (rnd() - 0.5) * 100, 8 + rnd() * 30, ["#2f7f3c", "#58a852", "#c8b36a", "#8a7a4a", "#3f9a4a"][k % 5]); }
    fill; for (const [y, h] of [[0, 30], [482, 30]]) { x.fillStyle = "#f4faff"; x.fillRect(0, y, 1024, h); } for (let i = 0; i < 90; i++) blob(rnd() * 1024, rnd() < 0.5 ? 26 + rnd() * 14 : 486 - rnd() * 14, 6 + rnd() * 18, "#eef6ff", 10);
    x.strokeStyle = "rgba(255,230,120,.75)"; x.lineWidth = 3; x.setLineDash([14, 10]); x.beginPath(); x.moveTo(0, 256); x.lineTo(1024, 256); x.stroke(); }
  else if (kind === "gas") { const cols = ["#d8a06a", "#f0d0a0", "#a86a48", "#e8b880", "#8a5a48", "#f8e4c0"]; for (let y = 0; y < 512; ) { const h = 8 + rnd() * 40; x.fillStyle = cols[Math.floor(rnd() * 6)]; x.beginPath(); x.moveTo(0, y); for (let px = 0; px <= 1024; px += 32) x.lineTo(px, y + Math.sin(px / 82 + y) * 5); x.lineTo(1024, y + h + 8); x.lineTo(0, y + h + 8); x.fill(); y += h; } blob(690, 320, 44, "#b8503a", 30); blob(690, 320, 26, "#e07a52", 24); }
  else if (kind === "lava") { fill("#2a1410"); for (let i = 0; i < 420; i++) blob(rnd() * 1024, rnd() * 512, 4 + rnd() * 22, ["#4a1e14", "#ff6a1a", "#ffb02a", "#1a0c08", "#6a2a14"][i % 5], 9); }
  else if (kind === "haze") { fill("#7ab86a"); for (let i = 0; i < 260; i++) { x.globalAlpha = 0.35; blob(rnd() * 1024, rnd() * 512, 20 + rnd() * 60, ["#a8d88a", "#5a9a5a", "#d8e8a0", "#4a8a70"][i % 4]); } x.globalAlpha = 1; }
  else { fill(kind === "moon" ? "#b8b8c0" : "#8a7060"); for (let i = 0; i < 240; i++) { const cx = rnd() * 1024, cy = rnd() * 512, rr = 3 + rnd() * rnd() * 40; x.fillStyle = "rgba(60,55,70,.45)"; x.beginPath(); x.arc(cx, cy, rr, 0, 7); x.fill(); x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, rr, 2.6, 5.6); x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
}
/* thin cloud cover on a clear canvas */
export function cloudSkin(THREE) {
  let r = 77; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, c = document.createElement("canvas"); c.width = 1024; c.height = 512; const x = c.getContext("2d");
  for (let i = 0; i < 260; i++) { const cx = rnd() * 1024, cy = 40 + rnd() * 430, rr = 8 + rnd() * 38, g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.save(); x.translate(cx, cy); x.scale(2.4, 0.7); x.translate(-cx, -cy); x.fillStyle = g; x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
}
