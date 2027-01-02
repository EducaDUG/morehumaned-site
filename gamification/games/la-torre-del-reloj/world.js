/* The square of La torre del reloj: blue cobbles, painted houses, a great clock tower, five places that wake when
   their hour comes, a sky that follows the clock and trees that follow the month. */
import { glow } from "../../engine/pl-detail.js?v=2";
import { bake } from "../../engine/pl-bake.js?v=1";

export const FACE = { x: 0, y: 11, z: 2.15, r: 3.6 };
export const SPOTS = { pan: { x: -6, z: 5 }, cole: { x: 6, z: 5 }, helado: { x: -4.2, z: 11 }, musica: { x: 4.2, z: 11 }, fiesta: { x: 0, z: 7 } };

export function kit(T) {
  const mats = new Map();
  const M = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: c, roughness: 0.75, ...o })); return mats.get(k); };
  const put = (m, x, y, z, p) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const box = (w, h, d, c, x, y, z, p, o) => put(new T.Mesh(new T.BoxGeometry(w, h, d), M(c, o)), x, y, z, p);
  const ball = (r, c, x, y, z, p, o) => put(new T.Mesh(new T.SphereGeometry(r, 16, 12), M(c, o)), x, y, z, p);
  const cyl = (a, b, h, c, x, y, z, p, o, n = 20) => put(new T.Mesh(new T.CylinderGeometry(a, b, h, n), M(c, o)), x, y, z, p);
  const cone = (r, h, c, x, y, z, p, n = 12) => put(new T.Mesh(new T.ConeGeometry(r, h, n), M(c)), x, y, z, p);
  const grp = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  return { M, box, ball, cyl, cone, grp };
}

/* a townsperson: skirt or shirt, head, hair, two arms that can wave */
export function person(K, coat, skin, hair, p, x, z, s = 1) {
  const g = K.grp(p, x, 0, z); g.scale.setScalar(s);
  for (const e of [-0.17, 0.17]) K.cyl(0.11, 0.11, 0.62, 0x2c2a44, e, 0.31, 0, g);
  K.cyl(0.24, 0.46, 0.95, coat, 0, 1.06, 0, g); K.ball(0.36, skin, 0, 1.86, 0, g); K.ball(0.38, hair, 0, 1.98, -0.07, g);
  for (const e of [-0.12, 0.12]) K.ball(0.05, 0x1a1218, e, 1.9, 0.34, g);
  const arms = [-1, 1].map((e) => { const a = K.grp(g, e * 0.3, 1.42, 0); K.cyl(0.08, 0.08, 0.7, coat, e * 0.04, -0.3, 0, a); K.ball(0.1, skin, e * 0.04, -0.68, 0, a); return a; });
  g.userData.wave = (t, up) => { arms[0].rotation.z = up ? -2.4 + Math.sin(t * 7) * 0.35 : -0.15; arms[1].rotation.z = up ? 2.4 - Math.sin(t * 7 + 1) * 0.35 : 0.15; g.position.y = up ? Math.abs(Math.sin(t * 5 + x)) * 0.35 : 0; };
  return g;
}

function canvasTex(T, w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x, w, h);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return { t, c, x, redraw: (f) => { x.clearRect(0, 0, w, h); f(x, w, h); t.needsUpdate = true; } };
}

const SKY = [[0, 0x0b1040], [5, 0x1a1a58], [6.5, 0xff9a6a], [8, 0x86d4ff], [12, 0x4ab8ff], [16.5, 0x74c4f4], [18.5, 0xff8a58], [20, 0x3a2a78], [21.5, 0x10144a], [24, 0x0b1040]];

export function plaza(S, K, still) {
  const T = S.THREE, root = K.grp(S.scene), fixed = K.grp(root);
  /* blue cobbles, as in the old city */
  const cob = canvasTex(T, 512, 512, (x, w) => { x.fillStyle = "#24365c"; x.fillRect(0, 0, w, w); for (let r = 0; r < 16; r++) for (let c = 0; c < 9; c++) { x.fillStyle = `hsl(${212 + Math.random() * 16},${38 + Math.random() * 18}%,${34 + Math.random() * 18}%)`; x.beginPath(); x.roundRect(c * 64 - (r % 2) * 32 + 2, r * 32 + 2, 60, 28, 9); x.fill(); } });
  cob.t.wrapS = cob.t.wrapT = T.RepeatWrapping; cob.t.repeat.set(12, 12);
  const ground = new T.Mesh(new T.PlaneGeometry(90, 90), new T.MeshStandardMaterial({ map: cob.t, roughness: 0.6, metalness: 0.15 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; root.add(ground);

  /* the tower: sandstone, arched door, clock, date board, bell under a red dome */
  const stone = 0xf2c986, trim = 0xfff0d2, { box, cyl, cone, ball } = K;
  box(9.4, 1, 4.6, 0xc99c62, 0, 0.5, 0, fixed); box(8.4, 15, 4, stone, 0, 8.5, 0, fixed);
  for (const e of [-4.1, 4.1]) { box(0.7, 15.4, 0.7, trim, e, 8.7, 2, fixed); cone(0.6, 1.6, 0xc8423a, e, 17.2, 2, fixed, 4); }
  for (const y of [4.6, 6.9, 15.6]) box(9.2, 0.35, 4.5, trim, 0, y, 0, fixed);
  box(2.4, 2.8, 0.2, 0x5a2e1a, 0, 2.4, 2.02, fixed); cyl(1.2, 1.2, 0.2, 0x5a2e1a, 0, 3.8, 2.02, fixed).rotation.x = Math.PI / 2;
  for (const e of [-2.9, 2.9]) for (const y of [2.6, 5.6]) box(0.9, 1.3, 0.15, 0xffd27a, e, y, 2.03, fixed, { emissive: 0xffb040, emissiveIntensity: 0.25 });
  for (const e of [-2.2, 2.2]) for (const z of [-1.2, 1.2]) box(0.5, 3, 0.5, stone, e, 17.2, z, fixed);
  box(5.6, 0.5, 3.6, trim, 0, 18.9, 0, fixed);
  const dome = ball(2.4, 0xc8423a, 0, 19.1, 0, fixed); dome.scale.y = 0.8; cyl(0.1, 0.1, 1.6, 0xd8b050, 0, 21.6, 0, fixed); ball(0.28, 0xffd860, 0, 22.5, 0, fixed, { emissive: 0xb08820, emissiveIntensity: 0.6 });
  bake(T, fixed);
  const bell = K.grp(root, 0, 18.4, 0.6); cone(1, 1.5, 0xe0b040, 0, -0.9, 0, bell, 20); ball(0.22, 0x7a5a18, 0, -1.75, 0, bell);

  /* the face: numerals, and the minutes in small figures so quarters can be read */
  const faceTex = canvasTex(T, 1024, 1024, (x, w) => {
    const c = w / 2; x.translate(c, c);
    const g = x.createRadialGradient(0, -120, 40, 0, 0, c); g.addColorStop(0, "#fffdf2"); g.addColorStop(1, "#f6e2b4"); x.fillStyle = g; x.beginPath(); x.arc(0, 0, c - 4, 0, 7); x.fill();
    x.lineWidth = 26; x.strokeStyle = "#b8862c"; x.stroke();
    x.fillStyle = "#2a1c4a"; x.textAlign = "center"; x.textBaseline = "middle";
    for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, b = i % 5 === 0; x.save(); x.rotate(a); x.fillRect(-(b ? 6 : 2), -c + 34, b ? 12 : 4, b ? 38 : 20); x.restore(); }
    x.font = "900 104px Georgia,serif"; for (let h = 1; h <= 12; h++) { const a = (h / 12) * Math.PI * 2; x.fillText(h, Math.sin(a) * 330, -Math.cos(a) * 330); }
  });
  const face = new T.Mesh(new T.CircleGeometry(FACE.r, 72), new T.MeshStandardMaterial({ map: faceTex.t, roughness: 0.4, emissive: 0xffffff, emissiveMap: faceTex.t, emissiveIntensity: 0.22 })); face.position.set(FACE.x, FACE.y, FACE.z); root.add(face);
  const rim = new T.Mesh(new T.TorusGeometry(FACE.r + 0.12, 0.24, 12, 80), K.M(0xd8a840, { metalness: 0.6, roughness: 0.3 })); rim.position.copy(face.position); root.add(rim);
  const hand = (len, wide, color, z) => { const g = K.grp(root, FACE.x, FACE.y, FACE.z + z); box(wide, len, 0.08, color, 0, len / 2 - 0.4, 0, g); cone(wide * 1.3, wide * 2.6, color, 0, len - 0.3, 0, g, 4).scale.z = 0.3; ball(wide * 1.15, color, 0, len * 0.72, 0, g).scale.z = 0.3; return g; };
  const hourHand = hand(2.25, 0.34, 0x2a1c4a, 0.12), minHand = hand(3.25, 0.2, 0xc83a50, 0.22);
  ball(0.3, 0xd8a840, FACE.x, FACE.y, FACE.z + 0.3, root, { metalness: 0.6, roughness: 0.3 });
  const halo = glow(T, 0xffe8a0, 13, 0); halo.position.set(FACE.x, FACE.y, FACE.z - 0.1); root.add(halo);

  const board = canvasTex(T, 768, 192, () => {});
  const plate = new T.Mesh(new T.PlaneGeometry(6.4, 1.6), new T.MeshBasicMaterial({ map: board.t, transparent: true })); plate.position.set(0, 5.75, 2.5); root.add(plate);
  const setBoard = (big, small) => board.redraw((x, w, h) => { x.fillStyle = "#1d1740"; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 34); x.fill(); x.lineWidth = 8; x.strokeStyle = "#e0b040"; x.stroke(); x.fillStyle = "#ffe9a8"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "900 92px Georgia,serif"; x.fillText(big, w / 2, small ? 82 : 98); if (small) { x.font = "700 40px system-ui"; x.fillStyle = "#b8aee0"; x.fillText(small, w / 2, 150); } });

  /* painted houses round the square, windows that light at night */
  const win = new T.MeshStandardMaterial({ color: 0x5a6a90, emissive: 0xffc060, emissiveIntensity: 0, roughness: 0.4 });
  const houses = K.grp(root), colors = [0xff7a8a, 0x3ac0c8, 0xffc24a, 0x8a7ae0, 0x6ad08a, 0xff9a5a];
  const house = (x, z, ry, i) => {
    const g = K.grp(houses, x, 0, z); g.rotation.y = ry; const h = 5 + ((i * 7) % 4), w = 5;
    box(w, h, 4, colors[i % 6], 0, h / 2, 0, g); box(w + 0.4, 0.35, 4.4, 0xfff4e0, 0, h + 0.1, 0, g); box(1.2, 2, 0.15, 0x3a2a5a, 0, 1, 2.02, g);
    for (let y = 3.4; y < h - 0.6; y += 2.1) for (const e of [-1.4, 1.4]) { const m = box(1, 1.3, 0.12, 0x5a6a90, e, y, 2.02, g); m.material = win; box(1.5, 0.14, 0.7, 0x2a2238, e, y - 0.75, 2.3, g); box(1.5, 0.7, 0.07, 0x2a2238, e, y - 0.35, 2.62, g, { transparent: true, opacity: 0.55 }); }
  };
  [[-15, -4, 0.35], [-10, -8, 0.15], [10, -8, -0.15], [15, -4, -0.35]].forEach(([x, z, r], i) => house(x, z, r, i));
  for (let i = 0; i < 4; i++) { house(-15.5, 3 + i * 6.4, Math.PI / 2, i + 2); house(15.5, 3 + i * 6.4, -Math.PI / 2, i + 4); }
  /* the sea and the old fort beyond */
  const sea = new T.Mesh(new T.PlaneGeometry(300, 120), new T.MeshStandardMaterial({ color: 0x1880b0, roughness: 0.15, metalness: 0.4 })); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.05, -76); root.add(sea);
  box(26, 3.4, 6, 0xc99c62, -20, 1.7, -40, root); box(8, 2.4, 5, 0xd8ac70, -14, 4.4, -40, root); for (const x of [-32, -8]) { cyl(1.3, 1.3, 2.4, 0xd8ac70, x, 4.4, -37, root); ball(1.4, 0xa87844, x, 5.8, -37, root).scale.y = 0.6; }

  /* trees: the crowns take the colour of the month */
  const crown = new T.MeshStandardMaterial({ color: 0x3aa04a, roughness: 0.85, flatShading: true }), blossom = new T.MeshStandardMaterial({ color: 0xff8ac0, roughness: 0.7, flatShading: true }), trees = K.grp(root), bloomG = K.grp(root);
  for (const [x, z] of [[-8.6, -1], [8.6, -1], [-10.5, 9], [10.5, 9], [-10, 17], [10, 17]]) {
    cyl(0.25, 0.4, 3, 0x7a5232, x, 1.5, z, trees);
    for (let i = 0; i < 5; i++) { const m = new T.Mesh(new T.IcosahedronGeometry(1.3, 1), crown); m.position.set(x + Math.sin(i * 1.9) * 1.1, 3.5 + (i % 3) * 0.6, z + Math.cos(i * 2.3) * 0.9); m.castShadow = true; trees.add(m);
      for (let j = 0; j < 7; j++) { const b = new T.Mesh(new T.IcosahedronGeometry(0.28, 0), blossom); b.position.set(m.position.x + Math.sin(j * 2.4) * 1.15, m.position.y + Math.cos(j * 1.7) * 0.8, m.position.z + Math.cos(j * 2.4) * 1.1); bloomG.add(b); } }
  }
  /* strings of lights, palms */
  const bulbs = new T.MeshStandardMaterial({ color: 0xfff0b0, emissive: 0xffc040, emissiveIntensity: 0.2 });
  const bulbGeo = new T.SphereGeometry(0.13, 8, 6);
  const lights = K.grp(root);
  for (const z of [14, 19]) for (let i = 0; i <= 28; i++) { const u = i / 28, m = new T.Mesh(bulbGeo, bulbs); m.position.set(-12.6 + u * 25.2, 7.6 - Math.sin(u * Math.PI) * 1.6 - (z > 15 ? 1 : 0), z); lights.add(m); }
  for (const [x, z] of [[-12, 0], [12, 0], [-7, -6], [7, -6]]) { cyl(0.22, 0.34, 7, 0x9a7240, x, 3.5, z, root); for (let k = 0; k < 8; k++) { const g = K.grp(root, x, 7, z); g.rotation.y = (k / 8) * Math.PI * 2; box(2.8, 0.08, 0.7, 0x2fae58, 1.3, -0.25, 0, g).rotation.z = -0.32; } }

  /* the five places: shutters that lift, a keeper who cheers, their own things */
  const spots = {};
  const stall = (key, roof, coat, skin, hair, deco) => {
    const { x, z } = SPOTS[key], g = K.grp(root, x, 0, z); g.rotation.y = x < 0 ? 0.3 : x > 0 ? -0.3 : 0;
    box(2.8, 0.9, 1.2, 0xb87a48, 0, 0.45, 0, g); for (const e of [-1.35, 1.35]) cyl(0.07, 0.07, 2.9, 0x6a4a30, e, 1.45, -0.55, g);
    for (let i = 0; i < 6; i++) box(0.5, 0.14, 1.7, i % 2 ? 0xfff4e4 : roof, -1.25 + i * 0.5, 2.95, -0.05, g).rotation.x = 0.16;
    const who = person(K, coat, skin, hair, g, 0, -0.75); const shutter = box(2.6, 1.7, 0.1, 0x6a5a8a, 0, 1.78, 0.4, g); shutter.userData.keep = true;
    deco(g); const light = glow(T, 0xffd060, 6, 0); light.position.set(0, 2, 0.8); g.add(light);
    bake(T, g); spots[key] = { g, who, shutter, light, open: 0, want: 0, x, z };
  };
  stall("pan", 0xe0703a, 0xfff4e4, 0xc98a5c, 0x3a2418, (g) => { for (let i = 0; i < 5; i++) ball(0.22, 0xe8a850, -1 + i * 0.5, 1.07, 0.2, g).scale.set(1, 0.65, 1.5); });
  stall("cole", 0x3a78d8, 0x2a8a6a, 0x8a5a38, 0x18101a, (g) => { for (let i = 0; i < 5; i++) box(0.34, 0.5 - (i % 2) * 0.12, 0.5, [0xd83a4a, 0x3a78d8, 0xffc24a][i % 3], -0.9 + i * 0.44, 1.12, 0.1, g); });
  stall("helado", 0xff6aa0, 0x3ac0c8, 0xe0ac7c, 0x6a3a1a, (g) => { for (let i = 0; i < 4; i++) { cone(0.17, 0.46, 0xd89a50, -0.9 + i * 0.6, 1.13, 0.25, g).rotation.x = Math.PI; ball(0.22, [0xff8ab0, 0xfff0c0, 0x8ad8a0, 0xa06a48][i], -0.9 + i * 0.6, 1.5, 0.25, g); } });
  stall("musica", 0x8a4ac0, 0xd83a4a, 0x8a5a38, 0x100a10, (g) => { for (const e of [-0.8, 0.8]) { cyl(0.38, 0.3, 0.7, 0xc86a30, e, 1.25, 0.2, g); cyl(0.4, 0.4, 0.08, 0xfff0d8, e, 1.62, 0.2, g); } });
  stall("fiesta", 0xffc24a, 0xc83a90, 0xe0ac7c, 0x2a1a10, (g) => { cyl(0.55, 0.55, 0.4, 0xfff0d8, 0, 1.1, 0.15, g); cyl(0.38, 0.38, 0.35, 0xff8ab0, 0, 1.47, 0.15, g); for (let i = -1; i <= 1; i++) cyl(0.03, 0.03, 0.3, 0xffe060, i * 0.16, 1.8, 0.15, g, { emissive: 0xffb020, emissiveIntensity: 1 }); });
  const dancers = [[-2.4, 9, 0xffc24a], [2.4, 9.6, 0x3ac0c8], [-8, 12, 0xff7a8a], [8, 12.5, 0x8a7ae0], [-1.4, 15, 0x6ad08a], [1.6, 15.4, 0xff9a5a]].map(([x, z, c], i) => person(K, c, [0x8a5a38, 0xe0ac7c, 0xc98a5c][i % 3], [0x18101a, 0x6a3a1a, 0x3a2418][i % 3], root, x, z, 0.9));

  bake(T, trees); bake(T, bloomG); bake(T, lights); bake(T, houses);

  /* sun, moon, stars, and what falls from the sky in each season */
  const sun = K.grp(root); ball(1.7, 0xfff0a0, 0, 0, 0, sun, { emissive: 0xffd040, emissiveIntensity: 1.3 }); sun.add(glow(T, 0xffd860, 11, 0.8));
  const moon = K.grp(root); ball(1.2, 0xf4f0ff, 0, 0, 0, moon, { emissive: 0xc0c8ff, emissiveIntensity: 0.9 }); moon.add(glow(T, 0xc8d0ff, 7, 0.5));
  const starGeo = new T.BufferGeometry(), sp = []; for (let i = 0; i < 400; i++) sp.push((Math.random() - 0.5) * 220, 8 + Math.random() * 90, -70 - Math.random() * 30); starGeo.setAttribute("position", new T.Float32BufferAttribute(sp, 3));
  const stars = new T.Points(starGeo, new T.PointsMaterial({ color: 0xffffff, size: 0.55, transparent: true, fog: false })); root.add(stars);
  const drops = 320, dg = new T.BufferGeometry(), dp = new Float32Array(drops * 3); for (let i = 0; i < drops; i++) { dp[i * 3] = (Math.random() - 0.5) * 34; dp[i * 3 + 1] = Math.random() * 22; dp[i * 3 + 2] = -4 + Math.random() * 26; }
  dg.setAttribute("position", new T.BufferAttribute(dp, 3));
  const fall = new T.Points(dg, new T.PointsMaterial({ color: 0xffffff, size: 0.16, transparent: true, opacity: 0.85, depthWrite: false })); root.add(fall);
  S.scene.fog = new T.Fog(0x86d4ff, 60, 150);

  const LOOK = { invierno: { crown: 0x2a7a58, bloom: null, fall: 0xfff6d0, speed: 0.6, size: 0.14, bulbs: 1.6 }, primavera: { crown: 0x55c058, bloom: 0xff8ac8, fall: 0xffa8d8, speed: 1.4, size: 0.22, bulbs: 0 }, verano: { crown: 0x2f9040, bloom: 0xff4a24, fall: null, speed: 0, size: 0.1, bulbs: 0 }, "otoño": { crown: 0x8a9a3a, bloom: null, fall: 0x9fd0ff, speed: 13, size: 0.13, bulbs: 0 } };
  let season = "verano", wet = 0;
  const setSeason = (s) => { season = s; const L = LOOK[s]; crown.color.setHex(L.crown).convertSRGBToLinear?.(); crown.color.setHex(L.crown); if (L.bloom !== null) blossom.color.setHex(L.bloom); bloomG.visible = L.bloom !== null; fall.visible = L.fall !== null && !still; if (L.fall !== null) { fall.material.color.setHex(L.fall); fall.material.size = L.size; } };
  setSeason("verano");

  const sky = new T.Color(), a = new T.Color(), b = new T.Color();
  let shown = 12 * 60, night = 0;
  /* T: the clock's minutes. The sky glides there, so a turn of the hands is seen to move the sun. */
  function tick(dt, t, T24, party) {
    const d = ((((T24 - shown) % 1440) + 2160) % 1440) - 720; shown = (shown + d * Math.min(1, dt * 7) + 1440) % 1440;
    const h = shown / 60, i = Math.max(1, SKY.findIndex((k) => k[0] >= h)), [h0, c0] = SKY[i - 1], [h1, c1] = SKY[i];
    sky.copy(a.setHex(c0)).lerp(b.setHex(c1), (h - h0) / (h1 - h0 || 1));
    const day = Math.max(0, Math.min(1, Math.min(h - 5.5, 19.8 - h) / 1.8)); night = 1 - day;
    wet += ((season === "otoño" ? 1 : 0) - wet) * Math.min(1, dt * 3); sky.lerp(a.setHex(0x5a6478), wet * 0.55 * day);
    S.scene.background.copy(sky); S.scene.fog.color.copy(sky);
    const ang = ((h - 6) / 12) * Math.PI;
    sun.position.set(-Math.cos(ang) * 26, Math.sin(ang) * 25 + 2, -32); sun.visible = h > 5.6 && h < 18.4;
    moon.position.set(-Math.cos(ang - Math.PI) * 24, Math.sin(ang - Math.PI) * 23 + 3, -32); moon.visible = !sun.visible;
    stars.material.opacity = night;
    S.sun.intensity = 0.16 + day * (0.75 - wet * 0.3); S.sun.color.setHex(day > 0.75 ? 0xfff0d0 : day > 0 ? 0xffb070 : 0x8a9aff);
    S.sun.position.set(Math.max(-18, Math.min(18, sun.position.x * 0.7)), 10 + day * 18, 20);
    S.hemi.intensity = 0.34 + day * 0.4; win.emissiveIntensity = night * 1.1; face.material.emissiveIntensity = 0.12 + night * 0.5; halo.material.opacity = night * 0.35;
    bulbs.emissiveIntensity = 0.15 + Math.max(LOOK[season].bulbs, night * 1.4, party ? 1.6 : 0);
    const L = LOOK[season];
    if (fall.visible) { const p = dg.attributes.position.array; for (let k = 0; k < drops; k++) { p[k * 3 + 1] -= dt * L.speed * (0.7 + (k % 5) * 0.12); if (season !== "otoño") p[k * 3] += Math.sin(t + k) * dt * 0.6; if (p[k * 3 + 1] < 0) p[k * 3 + 1] = 22; } dg.attributes.position.needsUpdate = true; }
    for (const s of Object.values(spots)) { s.open += (s.want - s.open) * Math.min(1, dt * 4); s.shutter.position.y = 1.78 + s.open * 1.15; s.shutter.scale.y = 1 - s.open * 0.92; s.light.material.opacity = s.open * (0.25 + night * 0.4); s.who.userData.wave(t + s.x, s.open > 0.5); }
    dancers.forEach((p, k) => { p.userData.wave(t + k, party && !still); p.rotation.y = party ? Math.sin(t * 2 + k) * 0.8 : Math.sin(t * 0.4 + k * 2) * 0.6; });
  }
  return { tick, spots, hourHand, minHand, bell, setBoard, setSeason, get season() { return season; }, get night() { return night; } };
}
