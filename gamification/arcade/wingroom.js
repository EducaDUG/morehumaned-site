/* A subject room, built like the great hall: a tall panelled library with a gallery, night windows,
   columns, chandeliers and shelves, its games hung as big lit pictures you can walk into, reading
   stubs to weave round and one huge moving wonder for the subject at the far end.
   Local space: the door back to the hall is at z = 0 and the room runs along -z. */
import { makeKit } from "./hallkit.js?v=2";
import { earthTexture } from "./lobby.js?v=2";

export const RW = 7.5, RH = 11;
const SPACING = 5, PIC = 2.2, PIC_Y = 1.8, STUB = 2.3, TURN = 0.45, OUT = 0.9; /* pictures stand clear of the columns, turned to face whoever walks in */

const THEME = {
  physics: { wall: 0x1f3157, carpet: "#1f3d7a" },
  biology: { wall: 0x23492f, carpet: "#23582f" },
  chemistry: { wall: 0x4a2a20, carpet: "#8a3a16" },
  science: { wall: 0x15454a, carpet: "#12595a" },
  maths: { wall: 0x473a18, carpet: "#7a5c10" },
  computing: { wall: 0x33224f, carpet: "#47256b" },
  languages: { wall: 0x4d2032, carpet: "#7a1c38" }
};

export function buildRoom({ THREE, parent, wing, color, renderer, coarse, plate, name, gameName, soonText, onTexture }) {
  const root = new THREE.Group(); parent.add(root);
  const kit = makeKit({ THREE, root, renderer, coarse, seed: 11 + wing.id.length * 37 + wing.id.charCodeAt(0) });
  const { std, add, box, solids, oak, oakDark, stone, brass, flame, spark, rnd } = kit;
  const th = THEME[wing.id], n = wing.games.length;
  const rows = Math.max(2, Math.ceil(n / 2));
  const first = 7, len = first + (rows - 1) * SPACING + 12, zc = -len / 2;
  const rowZ = (r) => -(first + r * SPACING);
  const mids = []; for (let r = 0; r <= rows; r++) mids.push(rowZ(r) + SPACING / 2); /* between the pictures */
  const tint = std(color, { emissive: color, emissiveIntensity: 0.55, roughness: 0.4 });
  const loader = new THREE.TextureLoader();
  const movers = [], labels = [], entries = [], hits = [];

  kit.floor(RW * 2, len, zc, th.carpet, 3.2);

  const fixed = []; /* groups that never move, merged at the end */

  /* walls: windows and columns line up with the gaps between the pictures */
  const sideZ = mids.filter((z) => z < -1.5 && z > -len + 1.5);
  for (const side of [-1, 1]) {
    const ry = -side * Math.PI / 2, local = (z) => (side < 0 ? zc - z : z - zc);
    const windows = []; for (let r = 0; r < rows; r++) windows.push(local(rowZ(r)));
    windows.push(local(-len + 4));
    const g = kit.wall({ len, x: side * RW, z: zc, ry, H: RH, color: th.wall, windows, columns: sideZ.map(local), beams: true });
    for (let r = 0; r < rows; r++) {
      for (const dz of [-1.75, 1.75]) kit.wallCase(g, local(rowZ(r)) + dz, 1.15, 3.9, 0.85);
      kit.wallCase(g, local(rowZ(r)), 5.3, 1.0, 3.6);
    }
    kit.wallCase(g, local(-2.6), 1.15, 3.9, 3.0);
    fixed.push(g);
    for (const d of [3.6, 7.4]) kit.wallCase(g, local(-len + d), 1.15, 3.9, 2.8);
  }
  const front = kit.wall({ len: RW * 2, x: 0, z: 0, ry: Math.PI, H: RH, color: th.wall, windows: [-4.5, 0, 4.5] });
  for (const p of [-5.2, -3.2, 3.2, 5.2]) kit.wallCase(front, p, 1.15, 3.9, 1.8);
  const back = kit.wall({ len: RW * 2, x: 0, z: -len, ry: 0, H: RH, color: th.wall, windows: [-4.8, -1.6, 1.6, 4.8], columns: [-6.6, -3.2, 3.2, 6.6] });
  for (const p of [-5, 0, 5]) kit.wallCase(back, p, 1.15, 3.9, 2.4);
  fixed.push(front, back);
  kit.ceiling(RW * 2, len, zc, RH, 6, [-4, 4]);
  for (let z = -8; z > -len + 9; z -= 10) kit.chandelier(z, RH);

  /* the door back to the great hall */
  const warm = kit.tex(128, 256, (g) => { const r = g.createRadialGradient(64, 170, 8, 64, 150, 170); r.addColorStop(0, "#fff0c2"); r.addColorStop(0.45, "#c98f3c"); r.addColorStop(1, "#2a1608"); g.fillStyle = r; g.fillRect(0, 0, 128, 256); });
  {
    const d = new THREE.Group(); d.rotation.y = Math.PI; d.scale.setScalar(1.3); root.add(d); fixed.push(d);
    const light = new THREE.MeshBasicMaterial({ map: warm });
    add(d, new THREE.PlaneGeometry(1.9, 2.3), light, 0, 1.15, 0.2, false); add(d, new THREE.CircleGeometry(0.95, 32, 0, Math.PI), light, 0, 2.3, 0.2, false);
    for (const x of [-1.08, 1.08]) add(d, box(0.26, 2.34, 0.4), stone, x, 1.17, 0.25, false);
    add(d, new THREE.TorusGeometry(1.08, 0.14, 10, 40, Math.PI), stone, 0, 2.34, 0.3, false);
  }

  /* low reading stubs between the pictures: shelves on both faces and a lamp at the end */
  for (const z of mids) {
    if (z > -6 || z < -len + 9) continue;
    for (const side of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(side * (RW - STUB / 2), 0, z); root.add(g); fixed.push(g);
      add(g, box(STUB, 1.0, 0.06), oakDark, 0, 0.55, 0);
      for (const y of [0.08, 0.6]) add(g, box(STUB, 0.06, 0.6), oak, 0, y, 0);
      add(g, box(STUB + 0.15, 0.1, 0.75), oak, 0, 1.12, 0);
      for (const x of [-STUB / 2, STUB / 2]) add(g, box(0.09, 1.15, 0.66), oak, x, 0.575, 0);
      for (const s of [-1, 1]) { const b = new THREE.Group(); b.position.set(0, -0.08, s * 0.18); g.add(b); kit.shelve(b, STUB - 0.1, 1.45, 0); }
      const lx = side * (STUB / 2 - 0.35); /* the lamp stays by the wall, out of the pictures' way */
      add(g, new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), brass, lx, 1.32, 0, false);
      add(g, new THREE.SphereGeometry(0.13, 12, 10), flame, lx, 1.55, 0, false); spark(g, lx, 1.55, 0, 1.0);
      solids.push({ x0: side < 0 ? -RW : RW - STUB - 0.1, x1: side < 0 ? -RW + STUB + 0.1 : RW, z0: z - 0.36, z1: z + 0.36, h: 1.2 });
    }
  }

  /* the pictures: one per game, lit, framed and with a golden step in front */
  const padM = new THREE.MeshBasicMaterial({ color: 0xffd45a, transparent: true, opacity: 0.3, depthWrite: false });
  const slots = n ? n : rows * 2;
  for (let i = 0; i < slots; i++) {
    const g = wing.games[i], side = i % 2 ? 1 : -1, z = rowZ(Math.floor(i / 2)), live = !!g && g.status === "live";
    const p = new THREE.Group(); p.position.set(side * (RW - OUT), PIC_Y, z); p.rotation.y = -side * (Math.PI / 2 - TURN); root.add(p);
    const art = new THREE.Group(); p.add(art);
    add(art, box(PIC + 0.34, PIC + 0.34, 0.14), brass, 0, 0, 0.02);
    add(art, box(PIC + 0.12, PIC + 0.12, 0.06), oakDark, 0, 0, 0.09, false);
    const face = add(art, new THREE.PlaneGeometry(PIC, PIC), new THREE.MeshBasicMaterial({ color: live ? 0x22303c : 0x5a5348, toneMapped: false }), 0, 0, 0.13, false);
    add(p, box(PIC + 0.6, PIC + 0.6, 0.04), tint, 0, 0, -0.06, false);
    add(p, box(0.9, 0.08, 0.3), brass, 0, PIC / 2 + 0.38, 0.2, false); add(p, box(0.8, 0.02, 0.18), flame, 0, PIC / 2 + 0.33, 0.24, false); spark(p, 0, PIC / 2 + 0.2, 0.35, 1.5);
    const sign = add(p, new THREE.PlaneGeometry(2.6, 0.52), new THREE.MeshBasicMaterial({ map: plate(g ? gameName(g) : soonText(), 2.6, 0.52), toneMapped: false }), 0, PIC / 2 + 0.85, 0.22, false);
    labels.push({ mesh: sign, text: () => (g ? gameName(g) : soonText()), w: 2.6, h: 0.52 });
    if (!g) { const q = add(art, new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: plate("?", 1, 1), toneMapped: false }), 0, 0, 0.14, false); q.castShadow = false; continue; }
    loader.load(`../app/shots/${g.id}.jpg`, (tx) => { tx.encoding = THREE.sRGBEncoding; tx.anisotropy = kit.aniso; face.material.map = tx; face.material.color.set(live ? 0xffffff : 0x999999); face.material.needsUpdate = true; if (onTexture) onTexture(); });
    face.userData.game = g; sign.userData.game = g; hits.push(face, sign);
    const pad = add(root, new THREE.PlaneGeometry(1.5, 2.2), padM, side * (RW - 1.9), 0.03, z, false); pad.rotation.x = -Math.PI / 2; pad.visible = live;
    const dim = add(art, new THREE.PlaneGeometry(PIC + 0.36, PIC + 0.36), new THREE.MeshBasicMaterial({ color: 0x0b140f, transparent: true, opacity: 0.76, depthWrite: false }), 0, 0, 0.16, false); dim.visible = false; dim.renderOrder = 2;
    entries.push({ g, wing: wing.id, side, pos: p.position.clone(), normal: new THREE.Vector3(-side * Math.cos(TURN), 0, Math.sin(TURN)), z, art, dim });
  }

  /* a small flock of books that flap about under the chandeliers */
  const cover = [0x8f2630, 0x25618a, 0xc49a34, 0x44703a, 0x6b477f, 0x2f7f7c];
  for (let i = 0; i < 7; i++) {
    const b = new THREE.Group(); root.add(b);
    const wings = [-1, 1].map((s) => { const h = new THREE.Group(); b.add(h); add(h, box(0.34, 0.03, 0.44), std(cover[i % 6]), s * 0.17, 0, 0, false); add(h, box(0.3, 0.02, 0.4), std(0xf4ecd8), s * 0.16, 0.025, 0, false); return h; });
    const bz = -6 - rnd() * (len - 12), r = 1.5 + rnd() * 3.5, sp = 0.18 + rnd() * 0.22, ph = rnd() * 7, hy = 3.6 + rnd() * 1.6;
    movers.push((t) => { const a = t * sp + ph; b.position.set(Math.sin(a) * r, hy + Math.sin(t * 1.3 + ph) * 0.25, bz + Math.cos(a) * r); b.rotation.y = a + Math.PI / 2; const f = Math.sin(t * 9 + ph) * 0.6; wings[0].rotation.z = -f; wings[1].rotation.z = f; });
  }

  /* the wonder of the subject, towering at the far end */
  const W = new THREE.Group(); W.position.set(0, 0, -len + 4.8); W.scale.setScalar(1.35); root.add(W);
  add(W, new THREE.CylinderGeometry(2.0, 2.25, 0.3, 40), stone, 0, 0.15, 0);
  add(W, new THREE.CylinderGeometry(1.2, 1.55, 0.55, 32), oak, 0, 0.57, 0);
  const ring = add(W, new THREE.TorusGeometry(1.75, 0.05, 8, 60), tint, 0, 0.33, 0, false); ring.rotation.x = Math.PI / 2;
  solids.push({ x0: -2.7, x1: 2.7, z0: -len + 2.1, z1: -len + 7.5, h: 3.5 });
  const lit = (c, o = {}) => std(c, Object.assign({ emissive: c, emissiveIntensity: 0.35, roughness: 0.35 }, o));
  const ball = (p, r, m, x = 0, y = 0, z = 0) => add(p, new THREE.SphereGeometry(r, 28, 20), m, x, y, z, false);
  const word = (text, fill, size) => {
    const tx = kit.tex(256, 128, (g) => { g.font = `700 ${size}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 8; g.strokeStyle = "#1a1208"; g.strokeText(text, 128, 64); g.fillStyle = fill; g.fillText(text, 128, 64); });
    return new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false }));
  };
  const floaters = (list, fill) => list.forEach((s, i) => { const sp = word(s, fill, 60); sp.scale.set(1.8, 0.9, 1); W.add(sp); const ph = (i / list.length) * Math.PI * 2; movers.push((t) => sp.position.set(Math.sin(t * 0.22 + ph) * 3.1, 3 + Math.sin(t * 0.7 + ph * 2) * 0.9, Math.cos(t * 0.22 + ph) * 1.6)); });

  if (wing.id === "physics") { /* a sun with its planets, and Newton's cradle swinging in front */
    ball(W, 0.62, new THREE.MeshBasicMaterial({ color: 0xffaa22, toneMapped: false }), 0, 2.7, 0); const glow = spark(W, 0, 2.7, 0, 4);
    movers.push((t) => glow.scale.setScalar(3.8 + Math.sin(t * 2) * 0.3));
    [[1.15, 0.14, 0xb9a189, 1.1], [1.7, 0.22, 0x4d9be0, 0.7], [2.4, 0.3, 0xd87a45, 0.45], [3.1, 0.2, 0x9ad0c2, 0.3]].forEach(([r, s, c, v], i) => {
      const orbit = new THREE.Group(); orbit.position.y = 2.7; orbit.rotation.x = 0.12 - i * 0.03; W.add(orbit);
      const tr = add(orbit, new THREE.TorusGeometry(r, 0.012, 6, 90), brass, 0, 0, 0, false); tr.rotation.x = Math.PI / 2;
      const pl = ball(orbit, s, lit(c)); movers.push((t) => pl.position.set(Math.sin(t * v + i * 2) * r, 0, Math.cos(t * v + i * 2) * r));
    });
    const C = new THREE.Group(); C.position.set(0, 0.85, 1.55); W.add(C);
    add(C, box(1.6, 0.05, 0.05), brass, 0, 0.9, 0, false); for (const x of [-0.8, 0.8]) add(C, box(0.05, 0.95, 0.05), brass, x, 0.45, 0, false);
    const balls = [-2, -1, 0, 1, 2].map((k) => { const h = new THREE.Group(); h.position.set(k * 0.22, 0.9, 0); C.add(h); add(h, box(0.008, 0.6, 0.008), brass, 0, -0.3, 0, false); ball(h, 0.11, std(0xdfe4ea, { metalness: 0.8, roughness: 0.2, emissive: 0x333a44 }), 0, -0.62, 0); return h; });
    movers.push((t) => { const s = Math.sin(t * 3.4); balls[0].rotation.z = Math.min(0, s) * 0.75; balls[4].rotation.z = Math.max(0, s) * 0.75; });
  } else if (wing.id === "biology") { /* a turning double helix and a ring of plants */
    const helix = new THREE.Group(); helix.position.y = 0.95; W.add(helix);
    const pairs = [[0xe0533f, 0xf2b134], [0x3f8fd9, 0x57c26b]];
    for (let i = 0; i < 26; i++) {
      const a = i * 0.48, y = i * 0.14, x = Math.sin(a) * 0.95, z = Math.cos(a) * 0.95, c = pairs[i % 2];
      ball(helix, 0.14, lit(0x7fe0d0), x, y, z); ball(helix, 0.14, lit(0xbfe870), -x, y, -z);
      for (const [s, m] of [[0.5, c[0]], [-0.5, c[1]]]) { const rung = add(helix, new THREE.CylinderGeometry(0.045, 0.045, 0.95, 8), lit(m), x * s, y, z * s, false); rung.rotation.set(0, a + Math.PI / 2, Math.PI / 2, "YXZ"); }
    }
    movers.push((t) => (helix.rotation.y = t * 0.45));
    for (const [px, pz] of [[-3.6, 0.4], [3.6, 0.4], [-2.8, -2.4], [2.8, -2.4]]) {
      add(W, new THREE.CylinderGeometry(0.42, 0.3, 0.6, 18), std(0xb5603a), px, 0.3, pz);
      const crown = new THREE.Group(); crown.position.set(px, 0.6, pz); W.add(crown);
      for (let k = 0; k < 9; k++) { const leaf = ball(crown, 0.34, std(k % 2 ? 0x3f9d4e : 0x67b843), (rnd() - 0.5) * 0.7, 0.3 + rnd() * 1.3, (rnd() - 0.5) * 0.7); leaf.scale.set(1, 0.65, 1); leaf.castShadow = true; }
      movers.push((t) => (crown.rotation.z = Math.sin(t * 0.9 + px) * 0.05));
      const sx = px * 1.35, sz = W.position.z + pz * 1.35; solids.push({ x0: sx - 0.6, x1: sx + 0.6, z0: sz - 0.6, z1: sz + 0.6, h: 2 });
    }
  } else if (wing.id === "chemistry") { /* three great flasks, bubbling */
    const glass = new THREE.MeshStandardMaterial({ color: 0xd8f0ff, transparent: true, opacity: 0.24, roughness: 0.08, metalness: 0.2, depthWrite: false, side: THREE.DoubleSide });
    [[-1.15, 0.75, 0x35d07f, 0.3], [0, 1.0, 0xff7a3c, -0.4], [1.15, 0.65, 0x9a6bff, 0.4]].forEach(([x, s, c, z], i) => {
      const f = new THREE.Group(); f.position.set(x, 0.85, z); f.scale.setScalar(s); W.add(f);
      const liquid = lit(c, { emissiveIntensity: 0.3 });
      add(f, new THREE.CylinderGeometry(0.55, 0.92, 0.75, 32), liquid, 0, 0.39, 0, false);
      add(f, new THREE.CylinderGeometry(0.28, 1.0, 1.7, 32, 1, true), glass, 0, 0.85, 0, false);
      add(f, new THREE.CylinderGeometry(0.28, 0.28, 1.0, 24, 1, true), glass, 0, 2.2, 0, false);
      add(f, new THREE.TorusGeometry(0.3, 0.05, 8, 32), brass, 0, 2.7, 0, false).rotation.x = Math.PI / 2;
      spark(f, 0, 0.45, 0.9, 0.9);
      for (let k = 0; k < 14; k++) { const bub = ball(f, 0.05 + rnd() * 0.08, liquid); const o = rnd() * 3, sp = 0.5 + rnd() * 0.5, a = rnd() * 7; movers.push((t) => { const u = (t * sp + o) % 3.4, r = u < 1.6 ? 0.45 * (1 - u / 2) : 0.15 + Math.max(0, u - 2.7) * 0.5; bub.position.set(Math.sin(a + u) * r, 0.75 + u, Math.cos(a + u * 2) * r); bub.scale.setScalar(u > 3 ? Math.max(0.1, (3.4 - u) * 2.5) : 1); }); }
    });
  } else if (wing.id === "science") { /* the living Earth with its Moon */
    const earth = earthTexture(THREE, kit.aniso, onTexture);
    const tilt = new THREE.Group(); tilt.position.y = 2.6; tilt.rotation.z = 0.41; W.add(tilt);
    const spin = ball(tilt, 1.45, std(0xffffff, { map: earth, roughness: 0.42, emissive: 0xffffff, emissiveMap: earth, emissiveIntensity: 0.38 }));
    add(tilt, new THREE.SphereGeometry(1.5, 40, 28), new THREE.MeshBasicMaterial({ color: 0x8fc8ff, transparent: true, opacity: 0.14, side: THREE.BackSide, depthWrite: false }), 0, 0, 0, false);
    const moon = ball(W, 0.34, lit(0xc9c6bd));
    movers.push((t) => { spin.rotation.y = t * 0.25; moon.position.set(Math.sin(t * 0.4) * 2.6, 2.8 + Math.sin(t * 0.4) * 0.5, Math.cos(t * 0.4) * 2.0); });
  } else if (wing.id === "maths") { /* solids inside solids, with numbers in orbit */
    const wire = (geo, c, r) => { const g = new THREE.Group(); g.position.y = 2.8; W.add(g); const m = lit(c, { emissiveIntensity: 0.6 });
      const e = new THREE.EdgesGeometry(geo).attributes.position, up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), seen = [];
      for (let i = 0; i < e.count; i += 2) { a.fromBufferAttribute(e, i); b.fromBufferAttribute(e, i + 1); const d = b.clone().sub(a), o = add(g, new THREE.CylinderGeometry(r, r, d.length(), 8), m, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, false); o.quaternion.setFromUnitVectors(up, d.normalize()); for (const v of [a, b]) if (!seen.some((s) => s.distanceTo(v) < 0.01)) { seen.push(v.clone()); ball(g, r * 2.2, brass, v.x, v.y, v.z); } }
      return g; };
    const outer = wire(new THREE.IcosahedronGeometry(1.75), 0xf2c14e, 0.035), mid = wire(new THREE.BoxGeometry(1.5, 1.5, 1.5), 0x55c8d8, 0.035), core = ball(W, 0.4, lit(0xff7a59), 0, 2.8, 0);
    movers.push((t) => { outer.rotation.set(t * 0.17, t * 0.31, 0); mid.rotation.set(-t * 0.4, t * 0.22, t * 0.15); core.scale.setScalar(1 + Math.sin(t * 2.2) * 0.12); });
    floaters(["π", "7", "½", "+", "√9", "×"], "#ffd766");
  } else if (wing.id === "computing") { /* a cube of little cubes that light up like data */
    const cube = new THREE.Group(); cube.position.y = 2.75; W.add(cube);
    const off = lit(0x3a2a66, { emissiveIntensity: 0.3, metalness: 0.5 }), on = new THREE.MeshBasicMaterial({ color: 0x19e6ff, toneMapped: false }), cells = [];
    for (let x = -1.5; x <= 1.5; x++) for (let y = -1.5; y <= 1.5; y++) for (let z = -1.5; z <= 1.5; z++) cells.push(add(cube, box(0.44, 0.44, 0.44), off, x * 0.62, y * 0.62, z * 0.62, false));
    spark(W, 0, 2.75, 0, 4.5);
    movers.push((t) => { cube.rotation.set(0.35, t * 0.3, 0.2); cells.forEach((c, i) => (c.material = Math.sin(t * 2.4 + i * 2.39) > 0.82 ? on : off)); });
    floaters(["0", "1", "{ }", "if", "1", "0"], "#7df9ff");
  } else { /* a giant open book with words flying out of it */
    const book = new THREE.Group(); book.position.set(0, 1.9, 0); book.rotation.x = 0.55; W.add(book);
    for (const s of [-1, 1]) {
      const leaf = new THREE.Group(); leaf.rotation.z = s * 0.22; book.add(leaf);
      add(leaf, box(1.6, 0.1, 2.0), std(0x8f2630), s * 0.82, -0.08, 0);
      add(leaf, box(1.5, 0.12, 1.86), std(0xf4ecd8, { emissive: 0x4a4434 }), s * 0.77, 0.03, 0);
      for (let k = 0; k < 9; k++) add(leaf, box(1.0 + rnd() * 0.25, 0.01, 0.05), std(0x6b5a48), s * 0.77, 0.095, -0.7 + k * 0.17, false);
    }
    add(W, new THREE.CylinderGeometry(0.12, 0.3, 1.0, 16), brass, 0, 1.25, 0);
    floaters(["Hola", "Hello", "Kia ora", "¿Qué?", "Ciao", "Aa"], "#ffe2a8");
  }

  const nameSign = add(back, new THREE.PlaneGeometry(6, 1.1), new THREE.MeshBasicMaterial({ map: plate(name(), 6, 1.1), toneMapped: false }), 0, 7.3, 1.2, false);
  labels.push({ mesh: nameSign, text: name, w: 6, h: 1.1 });
  const doorSign = add(front, new THREE.PlaneGeometry(3, 0.6), new THREE.MeshBasicMaterial({ map: plate(name(), 3, 0.6), toneMapped: false }), 0, 4.75, 1.2, false);
  labels.push({ mesh: doorSign, text: name, w: 3, h: 0.6 });

  kit.bakeBooks();
  kit.merge(fixed, new Set(labels.map((l) => l.mesh)));
  const dust = kit.dust(RW * 2, len, zc, coarse ? 150 : 350);
  kit.moonlight(zc, 16, len / 2 + 6);

  return {
    root, len, solids, entries, hits,
    bounds: { x: RW - 0.55, z0: -len + 0.7, z1: -0.35 },
    relabel() { for (const l of labels) { l.mesh.material.map = plate(l.text(), l.w, l.h); l.mesh.material.needsUpdate = true; } },
    filter(ids) { for (const e of entries) e.dim.visible = !!ids && !ids.has(e.g.id); },
    update(t, dt, P) {
      for (const m of movers) m(t);
      dust.position.y = Math.sin(t * 0.2) * 0.3; padM.opacity = 0.24 + Math.sin(t * 3) * 0.1;
      /* the picture you come near leans out to greet you */
      for (const e of entries) { const near = Math.abs(P.z - e.z) < 1.7 && P.x * e.side > 1.5, s = near ? 1.07 : 1, k = Math.min(1, dt * 8); e.art.scale.x += (s - e.art.scale.x) * k; e.art.scale.y = e.art.scale.x; e.art.position.z = (e.art.scale.x - 1) * 3; }
    }
  };
}
