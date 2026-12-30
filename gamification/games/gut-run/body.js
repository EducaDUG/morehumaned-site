/* Inside the body, seen from behind the capsule: a living tunnel per organ, food creatures with faces, enzyme shots and bursts. */
const ORG = {
  mouth: { wall: "#b8364c", fold: "#e8788a", fog: 0x5a1422, light: 0xffd8d0 },
  stomach: { wall: "#9a3a34", fold: "#d8845a", fog: 0x3c1a10, light: 0xffc890 },
  small: { wall: "#c05a58", fold: "#f2a890", fog: 0x55202a, light: 0xffe0d0 },
  large: { wall: "#7a3a58", fold: "#b87090", fog: 0x2e1430, light: 0xf0d0ff } };
import { tissue } from "./tissue.js?v=1";
export function makeBody(THREE, scene, renderer) {
  let r = 41; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, ...o });
  const put = (g, geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m); return m; };
  const ball = new THREE.SphereGeometry(1, 18, 14), cyl = new THREE.CylinderGeometry(1, 1, 1, 14), cone = new THREE.ConeGeometry(1, 1, 10), box = new THREE.BoxGeometry(1, 1, 1);
  const R = 8.5, L = 110, CY = 2.6;
  const flesh = tissue(THREE, scene, renderer, { R, CY });
  scene.fog = new THREE.Fog(0x5a1422, 14, 62); scene.background = new THREE.Color(0x5a1422);
  const amb = new THREE.AmbientLight(0xffffff, 0.45), head = new THREE.PointLight(0xffd8d0, 0.9, 40), key = new THREE.DirectionalLight(0xffffff, 0.45); key.position.set(3, 8, 9); head.position.set(0, 5, 4); scene.add(amb, head, key);
  const wallTex = (o) => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = o.wall; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${i % 2 ? "255,200,200" : "60,0,20"},${0.05 + rnd() * 0.14})`; x.beginPath(); x.ellipse(rnd() * 256, rnd() * 256, 4 + rnd() * 20, 2 + rnd() * 8, rnd() * 3, 0, 7); x.fill(); }
    x.strokeStyle = o.fold; x.lineWidth = 5; x.globalAlpha = 0.55; for (let i = 0; i < 9; i++) { x.beginPath(); for (let px = 0; px <= 256; px += 16) x.lineTo(px, i * 29 + Math.sin(px / 30 + i) * 9); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 9); return t; };
  const tube = put(scene, new THREE.CylinderGeometry(R, R, L, 40, 1, true), new THREE.MeshStandardMaterial({ side: THREE.BackSide, roughness: 0.35 }), 0, CY, -30); tube.rotation.x = Math.PI / 2;
  let deco = null, parts = [], rings = [], organ = "", rush = 0, wave = 0;
  /* scenery that slides past: every part wraps from behind the camera back into the distance */
  const part = (g, z) => { g.position.z = z; deco.add(g); parts.push(g); return g; };
  function setOrgan(name) {
    if (deco) scene.remove(deco); deco = new THREE.Group(); scene.add(deco); parts = []; rings = []; organ = name; rush = 1.7; const o = ORG[name];
    tube.material.map = wallTex(o); tube.material.bumpMap = tube.material.map; tube.material.bumpScale = 0.35; tube.material.envMap = flesh.env; tube.material.envMapIntensity = 0.3; tube.material.needsUpdate = true; scene.fog.color.set(o.fog); scene.background.set(o.fog); head.color.set(o.light);
    const fold = M(o.fold), floor = put(deco, ball, new THREE.MeshStandardMaterial({ map: wallTex(o), color: name === "mouth" ? 0xd8a0a8 : 0x9a7a7a, roughness: 0.3 }), 0, -3.4, -14, 7.4, 3.2, 40); floor.receiveShadow = true;
    for (let i = 0; i < 12; i++) { const g = new THREE.Group(); const t = put(g, new THREE.TorusGeometry(R - 0.25, name === "large" ? 1.1 : 0.45, 10, 48), fold, 0, CY, 0); rings.push(t); part(g, 8 - i * 6); }
    if (name === "mouth") { const tooth = M("#fffdf2", { roughness: 0.2 }); for (let i = 0; i < 9; i++) { const g = new THREE.Group(); for (const s of [-1, 1]) { put(g, ball, tooth, s * 6.2, -0.4, 0, 0.8, 1.2, 0.9); put(g, ball, tooth, s * 5.4, 6.8, 0, 0.75, 1.1, 0.85); put(g, ball, M("#e8788a"), s * 6.4, -1.4, 0, 1.2, 0.8, 1.3); } part(g, 4 - i * 4.4); }
      for (let i = 0; i < 40; i++) { const g = new THREE.Group(); put(g, ball, M("#bfeaff", { transparent: true, opacity: 0.55, roughness: 0.05 }), (rnd() - 0.5) * 11, rnd() * 6, 0, 0.1 + rnd() * 0.3); part(g, 8 - rnd() * 60); } }
    if (name === "stomach") { const acid = put(deco, new THREE.PlaneGeometry(16, 90), M("#b8d83a", { transparent: true, opacity: 0.55, emissive: "#4a5a00", roughness: 0.05 }), 0, -0.25, -25); acid.rotation.x = -Math.PI / 2;
      for (let i = 0; i < 70; i++) { const g = new THREE.Group(), b = put(g, ball, M("#e8ff8a", { transparent: true, opacity: 0.6, emissive: "#506000" }), (rnd() - 0.5) * 13, 0, 0, 0.1 + rnd() * 0.35); g.userData.bub = { b, ph: rnd() * 6 }; part(g, 8 - rnd() * 60); } }
    if (name === "small") { const v = [M("#f8b8a0"), M("#ee9a8c"), M("#ffd0b0")]; for (let i = 0; i < 260; i++) { const g = new THREE.Group(), a = rnd() * 6.283, rr = R - 0.2; if (Math.sin(a) < -0.55 && Math.abs(Math.cos(a)) < 0.6) continue; const h = 0.8 + rnd() * 1.5, f = new THREE.Group(); f.position.set(Math.cos(a) * rr, CY + Math.sin(a) * rr, 0); f.rotation.z = a + Math.PI / 2; put(f, cyl, v[i % 3], 0, h / 2, 0, 0.2, h, 0.2); put(f, ball, v[i % 3], 0, h, 0, 0.24); g.add(f); g.userData.wave = { f, a: f.rotation.z, ph: rnd() * 6 }; part(g, 8 - rnd() * 66); } }
    if (name === "large") { const cols = ["#7aff9a", "#8ad8ff", "#ffd86a", "#ff9ae0"]; for (let i = 0; i < 90; i++) { const g = new THREE.Group(), c = cols[i % 4], b = new THREE.Group(); b.position.set((rnd() - 0.5) * 12, rnd() * 7, 0); const m = M(c, { emissive: c, emissiveIntensity: 0.35 }); put(b, cyl, m, 0, 0, 0, 0.14, 0.5, 0.14); put(b, ball, m, 0, 0.25, 0, 0.14); put(b, ball, m, 0, -0.25, 0, 0.14); b.rotation.z = rnd() * 3; g.add(b); g.userData.spin = { b, v: rnd() * 2 - 1 }; part(g, 8 - rnd() * 60); } }
    flesh.dress(name, part); flesh.wet(deco);
  }
  /* ---- characters ---- */
  const face = (g, y, z, s) => { for (const x of [-0.26, 0.26]) { put(g, ball, M("#ffffff"), x * s, y, z, 0.2 * s); put(g, ball, M("#14101c"), x * s * 0.92, y - 0.02 * s, z + 0.17 * s, 0.09 * s); const b = put(g, box, M("#3a1420"), x * s, y + 0.25 * s, z + 0.1 * s, 0.32 * s, 0.07 * s, 0.07 * s); b.rotation.z = x < 0 ? -0.4 : 0.4; } put(g, ball, M("#3a0f18"), 0, y - 0.36 * s, z + 0.02 * s, 0.17 * s, 0.09 * s, 0.07 * s); };
  function foe(kind, s) {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    if (kind === "starch") { const crust = M("#c8782a"), crumb = M("#ffe4a8"); put(body, box, crust, 0, 0, 0, 1.5, 1.1, 0.9); put(body, cyl, crust, 0, 0.5, 0, 0.78, 0.9, 0.55).rotation.x = Math.PI / 2; put(body, box, crumb, 0, -0.02, 0.47, 1.28, 0.95, 0.04); put(body, cyl, crumb, 0, 0.45, 0.47, 0.64, 0.04, 0.42).rotation.x = Math.PI / 2; face(body, 0.22, 0.55, 1); }
    else if (kind === "protein") { const meat = M("#c8503c", { roughness: 0.6 }); put(body, ball, meat, 0, 0.1, 0, 0.95, 0.85, 0.8); put(body, cyl, M("#fff2dc"), 0.85, 0.75, 0, 0.14, 1, 0.14).rotation.z = -0.8; put(body, ball, M("#fff2dc"), 1.18, 1.08, 0.12, 0.2); put(body, ball, M("#fff2dc"), 1.25, 1.03, -0.12, 0.2); face(body, 0.2, 0.76, 1); }
    else if (kind === "fat") { const oil = M("#ffe25a", { roughness: 0.05, metalness: 0.1, emissive: "#5a4800" }); const whole = new THREE.Group(); put(whole, ball, oil, 0, 0, 0, 0.95); put(whole, cone, oil, 0, 0.98, 0, 0.5, 0.75, 0.5); put(whole, ball, M("#ffffff", { emissive: "#888888" }), -0.45, 0.45, 0.68, 0.14); face(whole, 0.12, 0.9, 1); body.add(whole);
      const drops = new THREE.Group(); [[-0.7, 0.4], [0.7, 0.5], [0, -0.5], [0.1, 0.85], [-0.75, -0.5], [0.75, -0.4]].forEach(([x, y], i) => { put(drops, ball, oil, x, y, 0, 0.38 + (i % 3) * 0.08); if (i < 3) face(drops, y + 0.05, 0.4, 0.45); }); drops.visible = false; body.add(drops); g.userData.fat = { whole, drops }; }
    else { const green = [M("#3f9a3a", { roughness: 0.8 }), M("#58b048", { roughness: 0.8 })]; put(body, cyl, M("#b8d878"), 0, -0.4, 0, 0.45, 1.1, 0.45); [[0, 0.55, 0, 0.65], [-0.6, 0.35, 0, 0.48], [0.6, 0.35, 0, 0.48], [-0.3, 0.9, -0.1, 0.42], [0.35, 0.88, -0.1, 0.42], [0, 0.4, -0.45, 0.55]].forEach(([x, y, z, rr], i) => put(body, ball, green[i % 2], x, y, z, rr)); face(body, -0.15, 0.46, 0.85); }
    flesh.wet(g); g.scale.setScalar(s); g.userData.body = body; return g;
  }
  const hero = new THREE.Group(); const flap = [];
  { const blue = M("#4ac8ff", { emissive: "#0a4a80", roughness: 0.2 }), white = M("#f4f8ff", { roughness: 0.2 }); put(hero, cyl, blue, 0, 0, -0.25, 0.48, 0.5, 0.48).rotation.x = Math.PI / 2; put(hero, ball, blue, 0, 0, -0.5, 0.48); put(hero, cyl, white, 0, 0, 0.25, 0.48, 0.5, 0.48).rotation.x = Math.PI / 2; put(hero, ball, white, 0, 0, 0.5, 0.48); put(hero, cyl, M("#ffd54a", { emissive: "#806000" }), 0, 0, 0, 0.51, 0.1, 0.51).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) flap.push(put(hero, ball, M("#ffd54a"), s * 0.62, 0, -0.1, 0.34, 0.07, 0.22)); put(hero, ball, M("#ff8a3a", { emissive: "#c04000" }), 0, 0, 0.98, 0.2); }
  flesh.wet(hero); scene.add(hero);
  const fx = [];
  const burst = (p, color, n = 14) => { const m = M(color, { emissive: color, emissiveIntensity: 0.6, transparent: true }); for (let i = 0; i < n; i++) { const b = put(scene, ball, m.clone(), p.x, p.y, p.z, 0.1 + rnd() * 0.14); fx.push({ m: b, v: [(rnd() - 0.5) * 7, rnd() * 6, (rnd() - 0.5) * 5], life: 0.8 }); } };
  const shoot = (to, color) => { for (let i = 0; i < 7; i++) { const b = put(scene, ball, M(color, { emissive: color, emissiveIntensity: 0.9 }), 0, 0, 0, 0.22 - i * 0.022); b.visible = false; fx.push({ m: b, from: hero.position.clone(), to: to.clone(), life: 0.3 + i * 0.035, max: 0.3, i }); } };
  function tick(t, dt) {
    rush = Math.max(0, rush - dt); wave += dt; const v = 0.7 + rush * rush * 14;
    if (tube.material.map) tube.material.map.offset.y -= dt * v * 0.09;
    parts.forEach((p) => { p.position.z += v * dt; if (p.position.z > 12) p.position.z -= 66; const u = p.userData; if (u.bub) { u.bub.b.position.y = ((wave * 0.8 + u.bub.ph) % 3) - 0.3; } if (u.wave) u.wave.f.rotation.z = u.wave.a + Math.sin(t * 2 + u.wave.ph) * 0.18; if (u.spin) u.spin.b.rotation.z += dt * u.spin.v; });
    rings.forEach((g, i) => { const k = 1 + Math.sin(t * 2.2 - i * 0.9) * 0.045; g.scale.set(k, k, 1); });
    flap.forEach((f, i) => (f.rotation.z = Math.sin(t * 8) * (i ? -0.5 : 0.5)));
    for (let i = fx.length - 1; i >= 0; i--) { const e = fx[i]; e.life -= dt; if (e.life <= 0) { scene.remove(e.m); fx.splice(i, 1); continue; }
      if (e.to) { const u = 1 - e.life / e.max; e.m.visible = u > 0 && u < 1; e.m.position.copy(e.from).lerp(e.to, Math.max(0, Math.min(1, u))); e.m.position.y += Math.sin(Math.max(0, u) * Math.PI) * 1.2; }
      else { e.v[1] -= 14 * dt; e.m.position.x += e.v[0] * dt; e.m.position.y += e.v[1] * dt; e.m.position.z += e.v[2] * dt; e.m.material.opacity = e.life; } }
    flesh.tick(t, dt, v, hero);
    return rush;
  }
  return { setOrgan, foe, hero, burst, shoot, tick };
}
