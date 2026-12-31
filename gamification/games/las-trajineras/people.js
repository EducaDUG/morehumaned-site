/* The people and the boats of Las trajineras. Every Spanish word about a person can be seen on the body:
   height, hair colour, age (white hair, glasses, stick), mood (arms and mouth) and job. */
export function kit(T) {
  const mats = new Map(), geos = new Map();
  const M = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: c, roughness: 0.75, ...o })); return mats.get(k); };
  const G_ = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
  const add = (geo, c, x, y, z, p, o) => { const m = new T.Mesh(geo, M(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  return {
    M, add,
    box: (w, h, d, c, x, y, z, p, o) => add(G_(`b${w},${h},${d}`, () => new T.BoxGeometry(w, h, d)), c, x, y, z, p, o),
    ball: (r, c, x, y, z, p, o) => add(G_(`s${r}`, () => new T.SphereGeometry(r, ...(r < 0.25 ? [8, 6] : r >= 0.45 ? [10, 8] : [16, 12]))), c, x, y, z, p, o),
    cyl: (a, b, h, c, x, y, z, p, o, s = 14) => add(G_(`c${a},${b},${h},${s}`, () => new T.CylinderGeometry(a, b, h, s)), c, x, y, z, p, o),
    cone: (r, h, c, x, y, z, p, s = 10, o) => add(G_(`k${r},${h},${s}`, () => new T.ConeGeometry(r, h, s)), c, x, y, z, p, o),
    torus: (r, t, c, x, y, z, p, arc = Math.PI * 2, o) => add(G_(`t${r},${t},${arc}`, () => new T.TorusGeometry(r, t, 8, 24, arc)), c, x, y, z, p, o),
    grp: (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; }
  };
}

const HAIR = { rubio: 0xffd34a, moreno: 0x1c100a, pelirrojo: 0xe0501c, mayor: 0xeeeef4 };
const SKIN = [0xc98a5c, 0xe0a878, 0xa8683f, 0xebbd94];
const SHIRT = [0xe8447a, 0x2aa8c0, 0xf2a020, 0x8a52d0, 0x3fae5a, 0xf05a3a];

/* one person, about 2.3 high before the height factor; faces +z */
export function makePerson(k, traits, gender, n = 0) {
  const has = (t) => traits.includes(t), g = k.grp({ add() {} }), body = k.grp(g);
  const skin = SKIN[n % SKIN.length], hair = HAIR[["mayor", "rubio", "moreno", "pelirrojo"].find(has)] ?? 0x6a4024;
  const shirt = has("mariachi") ? 0x1c1c28 : has("cocinero") ? 0xf8f6f0 : has("futbolista") ? 0x1e6adf : SHIRT[n % SHIRT.length];
  const tall = has("alto") ? 1.42 : has("bajo") ? 0.62 : 1; /* the legs and body carry the height, the head stays the same */
  const legH = 0.82 * tall, torsoH = 0.8 * (0.45 + tall * 0.55), hip = legH, neck = hip + torsoH, hy = neck + 0.36;
  for (const s of [-1, 1]) { k.cyl(0.14, 0.12, legH, has("mariachi") ? 0x1c1c28 : 0x2a3458, s * 0.17, legH / 2, 0, body); k.box(0.22, 0.14, 0.34, 0x2a1c14, s * 0.17, 0.07, 0.07, body); }
  if (gender === "f") k.cyl(0.3, 0.52, 0.55, shirt, 0, hip + 0.1, 0, body);
  k.cyl(0.29, 0.35, torsoH, shirt, 0, hip + torsoH / 2, 0, body); k.ball(0.29, shirt, 0, neck - 0.04, 0, body);
  if (has("futbolista")) { for (const x of [-0.16, 0.16]) k.box(0.09, torsoH * 0.8, 0.04, 0xffffff, x, hip + torsoH / 2, 0.32, body); const b = k.ball(0.27, 0xffffff, 0.62, hip + 0.15, 0.25, body); for (let i = 0; i < 6; i++) k.ball(0.075, 0x17171f, b.position.x + Math.sin(i * 2.4) * 0.2, b.position.y + Math.cos(i * 1.7) * 0.2, b.position.z + 0.17, body); }
  if (has("cocinero")) { k.box(0.42, torsoH * 0.9, 0.06, 0xffffff, 0, hip + torsoH * 0.4, 0.34, body); for (let i = 0; i < 3; i++) k.ball(0.04, 0x2a2a34, 0.1, hip + torsoH * (0.35 + i * 0.22), 0.38, body); }
  if (has("mariachi")) { for (let i = 0; i < 4; i++) k.ball(0.045, 0xf2c040, 0, hip + 0.15 + i * torsoH * 0.2, 0.34, body, { metalness: 0.7, roughness: 0.3 }); k.ball(0.11, 0xd82a3a, 0, neck - 0.08, 0.3, body).scale.set(1.7, 0.8, 0.6); }
  /* head and face */
  const head = k.grp(body, 0, hy, 0);
  k.ball(0.37, skin, 0, 0, 0, head);
  for (const s of [-1, 1]) { k.ball(0.075, 0xffffff, s * 0.14, 0.05, 0.32, head); k.ball(0.045, 0x1a1014, s * 0.14, 0.05, 0.38, head); k.box(0.14, 0.035, 0.04, has("mayor") ? 0xd8d8e0 : 0x3a2214, s * 0.14, 0.17, 0.35, head).rotation.z = has("alegre") ? -s * 0.2 : 0; }
  if (has("alegre")) { k.torus(0.13, 0.04, 0x8a2030, 0, -0.1, 0.34, head, Math.PI).rotation.z = Math.PI; k.box(0.2, 0.05, 0.02, 0xffffff, 0, -0.12, 0.355, head); for (const s of [-1, 1]) k.ball(0.06, 0xf08a80, s * 0.24, -0.05, 0.29, head); }
  else if (has("serio")) k.box(0.2, 0.035, 0.04, 0x6a2a2a, 0, -0.14, 0.35, head);
  else k.torus(0.09, 0.022, 0x8a3030, 0, -0.11, 0.34, head, Math.PI).rotation.z = Math.PI;
  /* big hair, so the colour reads from far away */
  k.ball(0.41, hair, 0, 0.11, -0.07, head).scale.set(1.08, 0.94, 1);
  if (gender === "f") { for (const s of [-1, 1]) { k.ball(0.2, hair, s * 0.38, -0.12, -0.05, head).scale.y = 1.7; k.ball(0.1, shirt === 0xf8f6f0 ? 0xe8447a : 0xffe040, s * 0.36, 0.16, 0.14, head); } k.ball(0.33, hair, 0, -0.2, -0.22, head).scale.set(1.1, 1.3, 0.7); }
  else if (has("mayor")) k.torus(0.13, 0.045, hair, 0, -0.08, 0.34, head, Math.PI);
  if (has("mayor")) { for (const s of [-1, 1]) k.torus(0.1, 0.018, 0x2a2a34, s * 0.14, 0.05, 0.4, head); k.box(0.08, 0.02, 0.02, 0x2a2a34, 0, 0.07, 0.4, head); k.cyl(0.035, 0.035, hip + 0.4, 0x7a4a24, 0.62, (hip + 0.4) / 2, 0.2, body); k.torus(0.1, 0.035, 0x7a4a24, 0.53, hip + 0.4, 0.2, body, Math.PI); }
  if (has("joven") && !has("cocinero") && !has("artista") && !has("mariachi")) { k.ball(0.3, 0x20c0a0, 0, 0.34, -0.05, head).scale.y = 0.55; k.box(0.3, 0.05, 0.28, 0x20c0a0, 0, 0.3, -0.42, head); }
  if (has("cocinero")) { k.cyl(0.24, 0.22, 0.34, 0xffffff, 0, 0.55, -0.05, head); for (const s of [-1, 0, 1]) k.ball(0.19, 0xffffff, s * 0.16, 0.76, -0.05, head); }
  if (has("artista")) { k.ball(0.38, 0xc22a48, 0.08, 0.4, -0.05, head).scale.set(1.1, 0.34, 1.05); k.cyl(0.03, 0.02, 0.14, 0xc22a48, 0.1, 0.56, -0.05, head); }
  if (has("mariachi")) { const hat = k.grp(head, 0, 0.14, -0.4); hat.rotation.x = -1.15; k.cyl(0.86, 0.86, 0.07, 0x1c1c28, 0, 0, 0, hat, {}, 28); k.torus(0.85, 0.05, 0xf2c040, 0, 0.03, 0, hat).rotation.x = Math.PI / 2; k.cyl(0.2, 0.34, 0.44, 0x1c1c28, 0, 0.22, 0, hat); }
  /* arms */
  const arms = [-1, 1].map((s) => { const a = k.grp(body, s * 0.4, neck - 0.14, 0); k.cyl(0.095, 0.085, 0.68, shirt, s * 0.03, -0.32, 0, a); k.ball(0.11, skin, s * 0.04, -0.68, 0, a); return a; });
  if (has("mariachi") || has("artista")) {
    if (has("mariachi")) { const gt = k.grp(body, -0.08, hip + 0.25, 0.46); gt.rotation.z = -0.9; for (const [r, y] of [[0.27, -0.18], [0.21, 0.14]]) k.cyl(r, r, 0.14, 0xc8763a, 0, y, 0, gt, {}, 24).rotation.x = Math.PI / 2; k.cyl(0.07, 0.07, 0.16, 0x3a1c0c, 0, -0.08, 0.01, gt).rotation.x = Math.PI / 2; k.box(0.1, 0.6, 0.06, 0x5a3018, 0, 0.58, 0.02, gt); }
    else { const pl = k.cyl(0.3, 0.3, 0.05, 0xd8a86a, -0.55, hip + 0.4, 0.32, body, {}, 20); pl.rotation.x = Math.PI / 2; [0xe03038, 0x2468e8, 0xffc81e, 0x25a852].forEach((c, i) => k.ball(0.06, c, -0.55 + Math.cos(i * 1.5) * 0.16, hip + 0.4 + Math.sin(i * 1.5) * 0.16, 0.36, body)); }
  }
  g.userData = {
    top: hy + 0.75, body, head,
    tick(t, up) {
      const happy = has("alegre"), stern = has("serio");
      body.position.y = up ? Math.abs(Math.sin(t * 7)) * 0.3 : happy ? Math.abs(Math.sin(t * 4)) * 0.1 : 0;
      body.rotation.z = happy && !up ? Math.sin(t * 4) * 0.07 : 0;
      head.rotation.y = stern ? 0 : Math.sin(t * 0.8 + n) * 0.25;
      arms.forEach((a, i) => { const s = i ? 1 : -1; if (up) { a.rotation.set(0, 0, s * (2.6 + Math.sin(t * 9) * 0.3)); } else if (stern) a.rotation.set(-1.0, 0, -s * 0.85); else if (happy) a.rotation.set(-0.5 - Math.sin(t * 5 + i * 3) * 0.4, 0, s * 0.55); else a.rotation.set(has("mariachi") ? -0.7 + (i ? Math.sin(t * 8) * 0.1 : 0) : 0, 0, s * 0.14); });
    }
  };
  return g;
}

const BOAT = [[0xe0342c, 0xffd23f], [0x1e8ad0, 0xff6aa8], [0x2aa85a, 0xffb020], [0xf08018, 0x38c0c8], [0x8a3ac8, 0xffe040], [0xd8246a, 0x60d060]];
const nameBoard = (T, text, bg) => { const c = document.createElement("canvas"); c.width = 512; c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#" + bg.toString(16).padStart(6, "0"); x.fillRect(0, 0, 512, 128); x.fillStyle = "#fff7dc"; for (let i = 14; i < 512; i += 34) for (const y of [14, 114]) { x.beginPath(); x.arc(i, y, 8, 0, 7); x.fill(); } x.font = "900 62px Georgia"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, 256, 68); const t = new T.CanvasTexture(c); t.anisotropy = 4; return new T.MeshStandardMaterial({ map: t, roughness: 0.7 }); };
export const BOAT_NAMES = ["Lupita", "La Estrella", "Xóchitl", "Rosita", "El Sol", "Carmelita", "La Luna", "Frida", "Adelita", "Girasol"];

/* a trajinera: flat painted boat, pointed ends, benches, flowers and the arched name at the back or front. Points to +z. */
export function makeBoat(T, k, i, { len = 4.6, wide = 2.5, arch = "front", name = BOAT_NAMES[i % BOAT_NAMES.length] } = {}) {
  const g = new T.Group(), [hull, trim] = BOAT[i % BOAT.length];
  k.box(wide, 0.5, len, hull, 0, 0.28, 0, g); k.box(wide - 0.3, 0.12, len - 0.3, 0xd8a86a, 0, 0.56, 0, g);
  for (const s of [-1, 1]) { k.box(0.16, 0.24, len, trim, s * (wide / 2 - 0.02), 0.66, 0, g); const nose = k.box(wide * 0.86, 0.34, 0.9, hull, 0, 0.42, s * (len / 2 + 0.3), g); nose.rotation.x = -s * 0.32; k.box(wide * 0.7, 0.1, 0.16, trim, 0, 0.72, s * (len / 2 + 0.68), g);
    for (let z = -len / 2 + 0.4; z < len / 2; z += 0.62) k.ball(0.1, z % 1.2 > 0.6 ? 0xffffff : trim, s * (wide / 2 + 0.07), 0.42, z, g); }
  const az = (arch === "front" ? 1 : -1) * (len / 2 - 0.15);
  if (arch !== "none") {
    const high = arch === "front" ? 0.55 : 2.5; /* a low front board never hides the people behind it */
    for (const s of [-1, 1]) k.cyl(0.09, 0.09, high, trim, s * (wide / 2 - 0.15), 0.56 + high / 2, az, g);
    const board = new T.Mesh(new T.PlaneGeometry(wide - 0.1, 0.62), nameBoard(T, name, hull)); board.position.set(0, 0.56 + high + 0.28, az + 0.02); g.add(board);
    const back = board.clone(); back.rotation.y = Math.PI; back.position.z = az - 0.02; g.add(back);
    for (let j = 0; j <= 14; j++) { const a = (j / 14) * Math.PI; k.ball(0.14, [0xff5a7a, 0xffc81e, 0xffffff, 0xff8a2a][j % 4], -Math.cos(a) * (wide / 2 - 0.1), 0.56 + high + 0.6 + Math.sin(a) * 0.4, az, g); }
  }
  return g;
}
