/* The Grand Atom Lab: a tall glowing hall the player stands inside (standards 0, 3e, 3g).
   Sunset windows with a city and airships, walls of bottles, bubbling vats, copper pipes, a turning molecule
   chandelier, robot helpers, a cat, and lamps that light up one by one as orders are served (3d). */
import { ATOM, MOL, fmt } from "./chem.js?v=1";

export function kit(THREE) {
  const lin = (h) => new THREE.Color(h).convertSRGBToLinear(), cache = new Map();
  const M = (c, o = {}) => { const k = c + JSON.stringify(o); if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color: lin(c), roughness: 0.45, metalness: 0.08, ...o })); return cache.get(k); };
  const E = (c, i = 0.9) => M(c, { emissive: lin(c), emissiveIntensity: i });
  const glass = (c = 0xbfefff, o = 0.22) => M(c, { transparent: true, opacity: o, roughness: 0.04, metalness: 0.3, depthWrite: false, side: THREE.DoubleSide });
  const at = (p, geo, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); p.add(q); return q; };
  const grp = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const sph = (r, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (a, b, h, n = 24, open) => new THREE.CylinderGeometry(a, b, h, n, 1, !!open), tor = (r, t, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 10, 40, arc);
  const canvas = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
  const label = (lines, h, col = "#7affc8") => { const probe = document.createElement("canvas").getContext("2d"); probe.font = "900 56px system-ui"; const w = Math.max(...lines.map((l) => probe.measureText(l).width)) + 44, H = lines.length * 62 + 20;
    const t = canvas(Math.ceil(w), H, (x) => { x.fillStyle = "rgba(9,14,34,.88)"; x.beginPath(); x.roundRect ? x.roundRect(3, 3, w - 6, H - 6, 24) : x.rect(3, 3, w - 6, H - 6); x.fill(); x.lineWidth = 5; x.strokeStyle = col; x.stroke(); x.textAlign = "center"; x.textBaseline = "middle"; lines.forEach((l, i) => { x.font = `900 ${i ? 40 : 56}px system-ui`; x.fillStyle = i ? "#cfe6ff" : "#fff"; x.fillText(l, w / 2, 41 + i * 58); }); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); s.scale.set((h * w) / H, h, 1); s.renderOrder = 8; return s; };
  const dot = canvas(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 1, 32, 32, 31); g.addColorStop(0, "#fff"); g.addColorStop(0.4, "rgba(255,255,255,.7)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const glow = (c, s, o = 0.8) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: lin(c), transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending })); q.scale.setScalar(s); return q; };
  return { THREE, lin, M, E, glass, at, grp, sph, box, cyl, tor, canvas, label, glow, dot };
}

/* ---------- atoms and molecules ---------- */
export const RAD = { H: 0.16, O: 0.25, C: 0.27, N: 0.25, Na: 0.3, Cl: 0.29, Mg: 0.3 };
export function atomMesh(K, a) { const q = new K.THREE.Mesh(K.sph(RAD[a]), K.M(ATOM[a].col, { roughness: 0.18, metalness: 0.2, emissive: K.lin(ATOM[a].col), emissiveIntensity: a === "C" ? 0.35 : 0.18 })); q.userData.el = a; const s = K.glow(0xffffff, RAD[a] * 0.9, 0.55); s.position.set(-RAD[a] * 0.35, RAD[a] * 0.4, RAD[a] * 0.85); q.add(s); return q; }
/* where each atom sits inside its molecule */
export function layout(m) {
  const list = []; Object.entries(MOL[m]).forEach(([a, c]) => { for (let i = 0; i < c; i++) list.push(a); });
  list.sort((a, b) => RAD[b] - RAD[a]);
  const n = list.length, P = (a, x, y, z = 0) => ({ a, p: [x, y, z] });
  if (n === 1) return [P(list[0], 0, 0)];
  if (m === "H2O") return [P("O", 0, 0.08), P("H", -0.27, -0.12), P("H", 0.27, -0.12)];
  if (m === "CO2") return [P("C", 0, 0), P("O", -0.42, 0), P("O", 0.42, 0)];
  if (n === 2) return [P(list[0], -RAD[list[0]] * 0.75, 0), P(list[1], RAD[list[1]] * 0.75, 0)];
  if (m === "MgCl2") return [P("Mg", 0, 0), P("Cl", -0.48, 0), P("Cl", 0.48, 0)];
  const dirs = n - 1 === 3 ? [[0, 1, 0.3], [-0.87, -0.5, 0.3], [0.87, -0.5, 0.3]] : [[0, 1, 0], [-0.94, -0.33, 0.2], [0.47, -0.33, 0.8], [0.47, -0.33, -0.8]];
  return [P(list[0], 0, 0), ...list.slice(1).map((a, i) => P(a, dirs[i][0] * 0.34, dirs[i][1] * 0.34, dirs[i][2] * 0.34))];
}
export function molMesh(K, m) { const g = new K.THREE.Group(); layout(m).forEach(({ a, p }) => { const s = atomMesh(K, a); s.position.set(...p); g.add(s); }); return g; }

/* ---------- a tank of one substance on a brass stand ---------- */
export function tank(K, mol, name, x, z, lift = 0) {
  const g = new K.THREE.Group(); g.position.set(x, lift, z);
  const col = ATOM[Object.keys(MOL[mol]).sort((a, b) => RAD[b] - RAD[a])[0]].col, brass = K.M(0xd9a441, { metalness: 0.75, roughness: 0.28 });
  K.at(g, K.cyl(0.62, 0.74, 0.5), brass, 0, 0.25, 0); K.at(g, K.cyl(0.5, 0.5, 0.12), K.E(col, 0.8), 0, 0.55, 0);
  K.at(g, K.cyl(0.55, 0.55, 1.35, 24, true), K.glass(0xcdf4ff, 0.2), 0, 1.3, 0); K.at(g, K.sph(0.55, 24, 10), K.glass(0xcdf4ff, 0.2), 0, 1.97, 0).scale.y = 0.55;
  K.at(g, K.tor(0.56, 0.06), brass, 0, 0.66, 0).rotation.x = Math.PI / 2; K.at(g, K.tor(0.56, 0.06), brass, 0, 1.97, 0).rotation.x = Math.PI / 2; K.at(g, K.sph(0.13), brass, 0, 2.3, 0);
  const bits = [0, 1, 2].map((i) => { const q = molMesh(K, mol); q.scale.setScalar(0.8); q.position.set((i - 1) * 0.12, 0.95 + i * 0.36, 0); g.add(q); return q; });
  const halo = K.glow(col, 2.2, 0.28); halo.position.y = 1.3; g.add(halo);
  const tag = K.label(name ? [fmt(mol), name] : [fmt(mol)], name ? 0.88 : 0.58); tag.position.set(0, name ? 0.1 : 0.12, 0.85); g.add(tag);
  g.userData.tick = (t) => bits.forEach((q, i) => { q.position.y = 0.98 + i * 0.36 + Math.sin(t * 1.7 + i * 2 + x) * 0.07; q.rotation.y = t * (0.6 + i * 0.2) + i; });
  return g;
}

/* ---------- the young scientist ---------- */
export function scientist(K) {
  const g = new K.THREE.Group(), body = K.grp(g), skin = K.M(0xf0b98a), coat = K.M(0xf6fbff, { roughness: 0.6 }), dark = K.M(0x27304f), mint = K.E(0x2affc0, 0.7);
  const legs = [-0.2, 0.2].map((x) => { const l = K.grp(body, x, 0.62, 0); K.at(l, K.cyl(0.13, 0.11, 0.55), dark, 0, -0.27, 0); K.at(l, K.sph(0.16), K.M(0xff5a7a), 0, -0.55, 0.07).scale.set(1, 0.7, 1.4); return l; });
  K.at(body, K.cyl(0.3, 0.52, 0.95), coat, 0, 1.05, 0); K.at(body, K.sph(0.31), coat, 0, 1.5, 0).scale.y = 0.6;
  const arms = [-1, 1].map((e) => { const a = K.grp(body, e * 0.38, 1.45, 0); K.at(a, K.cyl(0.1, 0.09, 0.62), coat, e * 0.06, -0.28, 0).rotation.z = e * 0.22; K.at(a, K.sph(0.11), K.M(0x7a4aff), e * 0.15, -0.62, 0); return a; });
  const head = K.grp(body, 0, 2.02, 0); K.at(head, K.sph(0.46, 28, 20), skin);
  const hair = K.M(0x7a3a22, { roughness: 0.75 }); K.at(head, K.sph(0.49, 28, 20), hair, 0, 0.09, -0.07).scale.set(1.02, 0.92, 0.98); [[-0.3, 0.42, 0], [0.3, 0.42, 0], [0, 0.55, -0.12]].forEach(([x, y, z]) => K.at(head, K.sph(0.2), hair, x, y, z));
  for (const e of [-1, 1]) { K.at(head, K.sph(0.1), K.M(0xffffff), e * 0.17, 0.02, 0.4); K.at(head, K.sph(0.055), dark, e * 0.17, 0.02, 0.49); K.at(head, K.tor(0.14, 0.035), K.M(0xffb020, { metalness: 0.6 }), e * 0.17, 0.02, 0.47); }
  K.at(head, K.tor(0.1, 0.02, Math.PI), K.M(0x7a1a30), 0, -0.19, 0.42).rotation.z = Math.PI; K.at(head, K.tor(0.47, 0.04), dark, 0, 0.03, 0).rotation.x = Math.PI / 2;
  /* a glowing flask back-pack, what you see from behind */
  K.at(body, K.cyl(0.2, 0.2, 0.55), K.glass(0xcdf4ff, 0.35), 0, 1.15, -0.46); const juice = K.at(body, K.cyl(0.16, 0.16, 0.34), mint, 0, 1.06, -0.46); K.at(body, K.cyl(0.07, 0.07, 0.2), K.M(0xd9a441, { metalness: 0.7 }), 0, 1.52, -0.46);
  const hold = K.grp(g, 0, 3.05, 0);
  const shadow = K.at(g, new K.THREE.CircleGeometry(0.6, 24), new K.THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }), 0, 0.03, 0); shadow.rotation.x = -Math.PI / 2;
  g.userData = { hold, tick(t, v) { const s = Math.sin(t * 12) * 0.7 * v; legs[0].rotation.x = s; legs[1].rotation.x = -s; arms[0].rotation.x = -s * 0.8; arms[1].rotation.x = s * 0.8; body.position.y = v > 0.1 ? Math.abs(Math.sin(t * 12)) * 0.08 : Math.sin(t * 2) * 0.02; juice.scale.y = 1 + Math.sin(t * 3) * 0.12; hold.rotation.y = t * 1.4; hold.position.y = 3.05 + Math.sin(t * 3) * 0.08; } };
  return g;
}

/* ---------- the reactor ---------- */
export function reactor(K) {
  const g = new K.THREE.Group(), brass = K.M(0xd9a441, { metalness: 0.8, roughness: 0.25 }), steel = K.M(0x6a7390, { metalness: 0.75, roughness: 0.3 });
  K.at(g, K.cyl(1.45, 1.7, 0.5, 36), steel, 0, 0.25, 0); const ring = K.at(g, K.tor(1.34, 0.09), K.M(0xff7a2a, { emissive: K.lin(0xff5a10), emissiveIntensity: 0.3 }), 0, 0.56, 0); ring.rotation.x = Math.PI / 2;
  K.at(g, K.cyl(1.15, 1.15, 1.7, 32, true), K.glass(0xbdf3ff, 0.17), 0, 1.4, 0);
  for (const y of [0.62, 2.25]) K.at(g, K.tor(1.17, 0.09), brass, 0, y, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; K.at(g, K.cyl(0.07, 0.07, 1.65), brass, Math.cos(a) * 1.17, 1.43, Math.sin(a) * 1.17); K.at(g, K.sph(0.16), K.E(0x7affc8, 0.8), Math.cos(a) * 1.17, 2.32, Math.sin(a) * 1.17); }
  const aura = K.glow(0xffa030, 6, 0); aura.position.y = 1.4; g.add(aura);
  const bolts = [0, 1, 2].map(() => { const l = new K.THREE.Line(new K.THREE.BufferGeometry().setFromPoints([...Array(9)].map(() => new K.THREE.Vector3())), new K.THREE.LineBasicMaterial({ color: 0x9adcff })); l.visible = false; l.frustumCulled = false; g.add(l); return l; });
  g.userData = { ring, aura, bolts };
  return g;
}

/* ---------- the hall ---------- */
export function hall(K, scene, quiet) {
  const { THREE, M, E, at, grp, sph, box, cyl, tor, canvas, glow, lin } = K, g = grp(scene), moving = [];
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, ran = (a, b) => a + rnd() * (b - a), pick = (a) => a[Math.floor(rnd() * a.length)];
  scene.background = canvas(8, 512, (x) => { const q = x.createLinearGradient(0, 0, 0, 512); [["#140a3a", 0], ["#35186a", 0.3], ["#c2477a", 0.55], ["#ffb25a", 0.66], ["#24144a", 1]].forEach(([c, s]) => q.addColorStop(s, c)); x.fillStyle = q; x.fillRect(0, 0, 8, 512); });
  scene.fog = new THREE.Fog(lin(0x2a1650), 30, 95);
  /* polished tiled floor with a glowing circle where the reactor stands */
  const tiles = canvas(512, 512, (x) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? "#2c2a63" : "#3b3a7e"; x.fillRect(i * 64, j * 64, 64, 64); x.strokeStyle = "rgba(150,190,255,.25)"; x.lineWidth = 3; x.strokeRect(i * 64 + 2, j * 64 + 2, 60, 60); x.fillStyle = "rgba(255,255,255,.07)"; x.fillRect(i * 64 + 6, j * 64 + 6, 30, 8); } });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(7, 9);
  at(g, new THREE.PlaneGeometry(60, 80), new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.3, metalness: 0.25 }), 0, 0, -18).rotation.x = -Math.PI / 2;
  for (const [rr, c] of [[2.4, 0x7affc8], [3.1, 0xffc24a]]) { const q = at(g, tor(rr, 0.05), E(c, 0.9), 0, 0.04, -0.6); q.rotation.x = Math.PI / 2; }
  /* the window wall: three tall arches on to an evening city */
  const stone = M(0x4a2f7a, { roughness: 0.8 }), trim = M(0xe0ad4a, { metalness: 0.7, roughness: 0.3 });
  for (const x of [-12, -4, 4, 12]) { at(g, box(1.3, 13, 1.2), stone, x, 6.5, -14); at(g, box(1.7, 0.5, 1.6), trim, x, 9.2, -14); at(g, sph(0.55), E(0xffd27a, 1), x, 8.4, -13.2); }
  for (const x of [-8, 0, 8]) { at(g, tor(3.4, 0.38, Math.PI), trim, x, 9.3, -14); at(g, box(0.16, 12, 0.16), trim, x, 6, -14); at(g, box(7, 0.16, 0.16), trim, x, 6.4, -14); at(g, box(7.2, 1.1, 1), stone, x, 0.55, -14); }
  const lit = [0xffd27a, 0x8ae8ff, 0xff9ac8];
  for (let i = 0; i < 46; i++) { const x = ran(-30, 30), h = ran(2, 9), z = ran(-44, -30); at(g, box(ran(1.4, 3), h, 1.5), M(pick([0x1d1247, 0x2a1a5e, 0x241150])), x, h / 2 - 1, z); for (let y = 0.6; y < h - 1.4; y += 1.1) if (rnd() > 0.45) at(g, box(0.45, 0.35, 0.05), E(pick(lit), 1), x + ran(-0.5, 0.5), y, z + 0.8); if (h > 6 && rnd() > 0.5) at(g, new THREE.ConeGeometry(1, 1.8, 8), M(0x1d1247), x, h - 0.1, z); }
  const sun = glow(0xffe0a0, 16, 0.9); sun.position.set(5, 5, -48); g.add(sun);
  for (let i = 0; i < 3; i++) { const a = grp(g, -20 + i * 17, 9 + i * 1.6, -25 - i * 3); at(a, sph(1.4), M(pick([0xff6a8a, 0x5ac8ff, 0xffc24a])), 0, 0, 0).scale.set(1.9, 1, 1); at(a, box(1.2, 0.5, 0.7), trim, 0, -1.6, 0); at(a, box(0.9, 1, 0.1), trim, -2.6, 0, 0); moving.push((t, dt) => { a.position.x += dt * (0.5 + i * 0.2); if (a.position.x > 30) a.position.x = -30; a.position.y += Math.sin(t + i) * 0.004; }); }
  /* side walls: shelves packed with coloured bottles */
  const bottle = cyl(0.2, 0.26, 0.7, 10), neck = cyl(0.07, 0.07, 0.25, 8), cols = [0x3affa0, 0xff4ab0, 0xffd030, 0x4ab0ff, 0xb46aff, 0xff7a3a];
  const inst = cols.map((c) => ({ b: new THREE.InstancedMesh(bottle, E(c, 0.55), 80), n: new THREE.InstancedMesh(neck, M(0xdff4ff), 80), i: 0 })), m4 = new THREE.Matrix4();
  for (const s of [-1, 1]) { at(g, box(0.5, 14, 26), stone, s * 10.4, 7, -3);
    for (let y = 0.9; y < 8; y += 1.5) { at(g, box(0.8, 0.14, 20), M(0x8a5a34), s * 9.9, y, -3);
      for (let z = -12.5; z < 6.5; z += 0.72) { const k = inst[Math.floor(rnd() * 6)]; if (k.i >= 80) continue; const h = ran(0.7, 1.25); k.b.setMatrixAt(k.i, m4.makeScale(1, h, 1).setPosition(s * 9.8, y + 0.07 + 0.35 * h, z)); k.n.setMatrixAt(k.i, m4.makeScale(1, 1, 1).setPosition(s * 9.8, y + 0.07 + 0.7 * h + 0.1, z)); k.i++; } } }
  inst.forEach((k) => { k.b.count = k.n.count = k.i; k.b.frustumCulled = k.n.frustumCulled = false; g.add(k.b, k.n); });
  /* giant bubbling vats */
  const bubbles = [];
  for (const [x, z, c, s] of [[-7, -8, 0x3affa0, 1.15], [7, -8, 0xff4ab0, 1.15], [-7.4, -1.5, 0x4ab0ff, 0.9], [7.4, -1.5, 0xffc030, 0.9]]) { const v = grp(g, x, 0, z); v.scale.setScalar(s);
    at(v, cyl(1.5, 1.7, 0.7), trim, 0, 0.35, 0); at(v, cyl(1.35, 1.35, 3.6, 28, true), K.glass(0xcdf4ff, 0.2), 0, 2.5, 0); at(v, cyl(1.25, 1.25, 2.5), M(c, { transparent: true, opacity: 0.55, emissive: lin(c), emissiveIntensity: 0.7, depthWrite: false }), 0, 1.95, 0); at(v, cyl(1.5, 1.4, 0.45), trim, 0, 4.5, 0);
    const halo = glow(c, 7, 0.28); halo.position.y = 2.2; v.add(halo);
    for (let i = 0; i < 12; i++) { const b = at(v, sph(ran(0.07, 0.18), 10, 8), E(0xffffff, 0.6), ran(-0.9, 0.9), ran(0.8, 3.2), ran(-0.9, 0.9)); bubbles.push([b, ran(0.4, 1.1)]); } }
  moving.push((t, dt) => bubbles.forEach(([b, v]) => { b.position.y += dt * v; if (b.position.y > 3.3) b.position.y = 0.8; }));
  /* copper pipes overhead, with light running through them */
  const copper = M(0xc8703a, { metalness: 0.8, roughness: 0.25 }), beads = [];
  for (const [y, z] of [[9.8, -9], [10.8, -4]]) { at(g, cyl(0.24, 0.24, 22, 12), copper, 0, y, z).rotation.z = Math.PI / 2; for (let x = -9; x <= 9; x += 3) at(g, tor(0.28, 0.09), trim, x, y, z).rotation.y = Math.PI / 2; for (let i = 0; i < 4; i++) beads.push([at(g, sph(0.3, 12, 10), E(pick(cols), 1), -10 + i * 5.5, y, z), 2 + i * 0.3]); }
  moving.push((t, dt) => beads.forEach(([b, v]) => { b.position.x += dt * v; if (b.position.x > 11) b.position.x = -11; }));
  /* a turning molecule chandelier and two hanging banners */
  const ch = grp(g, 0, 8.3, -8); at(ch, sph(0.8), E(0xff6a6a, 0.5)); for (const [x, y, z] of [[1.6, -0.7, 0.3], [-1.6, -0.7, 0.3], [0, 1.2, -1.2], [0.2, -0.4, 1.6]]) { at(ch, sph(0.45), E(0xf4f8ff, 0.4), x, y, z); const d = new THREE.Vector3(x, y, z), s = at(ch, cyl(0.07, 0.07, d.length(), 8), trim, x / 2, y / 2, z / 2); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
  moving.push((t) => (ch.rotation.y = t * 0.35));
  /* robot helpers on their rounds, and the lab cat */
  for (const [z, sp, c] of [[-11.5, 0.33, 0x5ac8ff], [-10, -0.24, 0xffc24a]]) { const bot = grp(g, 0, 0, z); at(bot, box(1, 1.1, 0.8), M(c, { metalness: 0.5 }), 0, 0.9, 0); at(bot, sph(0.45), M(0xdfe8ff, { metalness: 0.6 }), 0, 1.85, 0); at(bot, box(0.6, 0.18, 0.1), E(0x2affc0, 1), 0, 1.9, 0.42); at(bot, cyl(0.04, 0.04, 0.5), trim, 0, 2.45, 0); at(bot, sph(0.11), E(0xff4a6a, 1), 0, 2.75, 0); for (const e of [-0.35, 0.35]) at(bot, tor(0.24, 0.11), M(0x22223a), e, 0.3, 0).rotation.y = Math.PI / 2; const fl = at(bot, sph(0.3), E(pick(cols), 0.8), 0.75, 1.1, 0.2); moving.push((t) => { bot.position.x = Math.sin(t * sp) * 7.5; bot.rotation.y = Math.cos(t * sp) * sp > 0 ? 1.2 : -1.2; fl.position.y = 1.1 + Math.sin(t * 6) * 0.05; }); }
  const cat = grp(g, -5.6, 0, 1.6); cat.rotation.y = 0.7; const fur = M(0xe88a2a, { roughness: 0.8 }); at(cat, sph(0.55), fur, 0, 0.5, 0).scale.set(1, 0.95, 1.2); at(cat, sph(0.38), fur, 0, 1.15, 0.35); for (const e of [-0.2, 0.2]) { at(cat, new THREE.ConeGeometry(0.13, 0.28, 4), fur, e, 1.52, 0.35); at(cat, sph(0.065), E(0x9aff6a, 0.7), e * 0.75, 1.2, 0.7); } const tail = grp(cat, 0, 0.3, -0.55); at(tail, tor(0.45, 0.09, Math.PI), fur, 0, 0.35, -0.2).rotation.y = Math.PI / 2; moving.push((t) => (tail.rotation.z = Math.sin(t * 1.8) * 0.35));
  /* motes of light in the air */
  const pos = new Float32Array(600); for (let i = 0; i < 600; i += 3) pos.set([ran(-10, 10), ran(0, 11), ran(-13, 6)], i);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const motes = new THREE.Points(geo, new THREE.PointsMaterial({ map: K.dot, color: lin(0xffe8a0), size: 0.16, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); g.add(motes); moving.push((t) => (motes.position.y = Math.sin(t * 0.3) * 0.4));
  /* the eight party lamps: one wakes for each order served */
  const lamps = [...Array(8)].map((_, i) => { const x = -8.4 + i * 2.4, lg = grp(g, x, 7.4 - Math.sin((i / 7) * Math.PI) * 0.9, -6.5); at(lg, cyl(0.02, 0.02, 3.4, 4), trim, 0, 1.9, 0); const bulb = at(lg, sph(0.34), new THREE.MeshStandardMaterial({ color: lin(cols[i % 6]), emissive: lin(cols[i % 6]), emissiveIntensity: 0.05, roughness: 0.3 })); const halo = glow(cols[i % 6], 3, 0); lg.add(halo); return { bulb, halo }; });
  /* fireworks outside for the end of a shift */
  const rockets = [...Array(5)].map((_, i) => { const p = new Float32Array(240), gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.BufferAttribute(p, 3)); const pts = new THREE.Points(gg, new THREE.PointsMaterial({ map: K.dot, color: lin(cols[i]), size: 1.1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); pts.visible = false; pts.frustumCulled = false; g.add(pts); const dirs = [...Array(80)].map(() => new THREE.Vector3(ran(-1, 1), ran(-1, 1), ran(-1, 1)).normalize().multiplyScalar(ran(3, 6))); return { pts, p, dirs, at: [ran(-14, 14), ran(8, 15), -28], off: i * 0.45 }; });
  let party = -1;
  return {
    lamps(n, of) { lamps.forEach((l, i) => { const on = i < Math.round((n / Math.max(1, of)) * 8); l.bulb.material.emissiveIntensity = on ? 1.4 : 0.05; l.halo.material.opacity = on ? 0.65 : 0; }); },
    party(on) { party = on ? 0 : -1; if (!on) rockets.forEach((q) => (q.pts.visible = false)); },
    tick(t, dt) { if (!quiet) moving.forEach((f) => f(t, dt)); if (party < 0) return; party += dt; rockets.forEach((q) => { const u = (party - q.off) % 2.2; q.pts.visible = u > 0; if (u <= 0) return; const e = 1 - Math.pow(1 - Math.min(1, u / 1.4), 3); q.dirs.forEach((d, i) => q.p.set([q.at[0] + d.x * e, q.at[1] + d.y * e - u * u * 0.5, q.at[2] + d.z * e], i * 3)); q.pts.geometry.attributes.position.needsUpdate = true; q.pts.material.opacity = Math.max(0, 1 - u / 2.2); }); }
  };
}

/* ---------- a reaction you can watch: every atom flies from the old molecules into the new ones ---------- */
export function morph(K, parent, from, to, seconds = 2.8) {
  const g = new K.THREE.Group(); parent.add(g);
  const spread = (list, r) => list.flatMap((m, i) => { const a = (i / list.length) * Math.PI * 2 + 0.6, c = list.length === 1 ? [0, 1.45, 0] : [Math.cos(a) * r, 1.45 + Math.sin(a * 2) * 0.28, Math.sin(a) * r * 0.6]; return layout(m).map(({ a: el, p }) => ({ el, p: [c[0] + p[0], c[1] + p[1], c[2] + p[2]] })); });
  const A = spread(from, 0.7), B = spread(to, 0.7), used = new Set();
  const atoms = A.map((q, i) => { const j = B.findIndex((b, k) => b.el === q.el && !used.has(k)); used.add(j); const s = atomMesh(K, q.el); s.position.set(...q.p); g.add(s); return { s, a: q.p, b: (B[j] || q).p, ph: (i / A.length) * Math.PI * 2 }; });
  let t = 0;
  return { group: g, get done() { return t >= seconds; }, tick(dt) { t += dt; const u = Math.min(1, t / seconds), out = Math.sin(u * Math.PI), e = u * u * (3 - 2 * u);
    atoms.forEach((q) => { const spin = q.ph + e * Math.PI * 2; q.s.position.set(q.a[0] + (q.b[0] - q.a[0]) * e + Math.cos(spin) * out * 1.25, q.a[1] + (q.b[1] - q.a[1]) * e + out * (0.9 + Math.sin(q.ph * 2) * 0.55), q.a[2] + (q.b[2] - q.a[2]) * e + Math.sin(spin) * out * 0.8); q.s.scale.setScalar(1 + out * 0.45); }); } };
}
