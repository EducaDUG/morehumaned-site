/* The Great Library: the vast main hall. Aisles of tall bookcases, galleries, arched windows,
   chandeliers, a giant Earth globe and one door for each subject.
   Returns the doors and the solid boxes the player (and the camera) must go round. */
import { earthTexture } from "./lobby.js?v=2";

export const HX = 18, HZ = 22, HH = 11;
/* where each subject door stands: position and the direction pointing into the hall */
const SPOTS = {
  physics: { x: -9, z: -HZ, n: [0, 1] }, biology: { x: 0, z: -HZ, n: [0, 1] }, chemistry: { x: 9, z: -HZ, n: [0, 1] },
  science: { x: -HX, z: -6.5, n: [1, 0] }, maths: { x: HX, z: -6.5, n: [-1, 0] },
  computing: { x: -HX, z: 6.5, n: [1, 0] }, languages: { x: HX, z: 6.5, n: [-1, 0] }
};
export const WING_COLOR = { physics: 0x3f7fd9, biology: 0x3fae5a, chemistry: 0xe0662f, science: 0x28b2b0, maths: 0xe3b230, computing: 0x9a5fd0, languages: 0xd9476b };

export function buildHall({ THREE, root, wings, renderer, coarse, plate, label }) {
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const tex = (w, h, draw, rx = 1, ry = 1) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = aniso;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
  };
  const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7, metalness: 0 }, o));
  const add = (parent, geo, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const flat = (w, h, m, x, y, z) => { const o = add(root, new THREE.PlaneGeometry(w, h), m, x, y, z, false); o.rotation.x = -Math.PI / 2; return o; };
  const solids = [];

  const grain = (g, x, y, w, h, hue, light) => {
    g.fillStyle = `hsl(${hue} 45% ${light}%)`; g.fillRect(x, y, w, h);
    for (let i = 0; i < w / 2.2; i++) {
      g.strokeStyle = `hsla(${hue - 4} 50% ${light + (rnd() < 0.5 ? -9 : 7)}% / ${0.12 + rnd() * 0.3})`; g.lineWidth = 0.5 + rnd() * 1.8;
      const px = x + rnd() * w, wob = (rnd() - 0.5) * 6;
      g.beginPath(); g.moveTo(px, y); g.bezierCurveTo(px + wob, y + h * 0.33, px - wob, y + h * 0.66, px + wob * 0.4, y + h); g.stroke();
    }
  };
  const parquet = tex(1024, 1024, (g) => {
    const s = 128;
    for (let ty = 0; ty < 8; ty++) for (let tx = 0; tx < 8; tx++) {
      g.save(); g.translate(tx * s + s / 2, ty * s + s / 2); if ((tx + ty) % 2) g.rotate(Math.PI / 2);
      for (let i = 0; i < 4; i++) grain(g, -s / 2 + i * 32, -s / 2, 31, s - 1, 26 + rnd() * 6, 26 + rnd() * 14);
      g.restore();
    }
  }, 8, 10);
  const panel = tex(512, 512, (g, w, h) => grain(g, 0, 0, w, h, 23, 23));
  const oak = std(0xffffff, { map: panel, roughness: 0.55 });
  const oakDark = std(0x9a8270, { map: panel, roughness: 0.6 });
  const stone = std(0xd9cdb4, { roughness: 0.85 });
  const brass = std(0xd9b25a, { roughness: 0.28, metalness: 0.75, emissive: 0x3a2a0a });
  const glowTex = tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 62); r.addColorStop(0, "rgba(255,230,170,.9)"); r.addColorStop(1, "rgba(255,210,130,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const haloM = new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const spark = (parent, x, y, z, s) => { const sp = new THREE.Sprite(haloM); sp.position.set(x, y, z); sp.scale.set(s, s, 1); parent.add(sp); };

  /* floor, the long red carpet of the great avenue, cross runners */
  flat(HX * 2, HZ * 2, std(0xffffff, { map: parquet, roughness: 0.36, metalness: 0.06 }), 0, 0, 0);
  const carpet = tex(256, 512, (g, w, h) => {
    g.fillStyle = "#6e1b22"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#c29a4a"; for (const x of [10, 24, w - 30, w - 16]) g.fillRect(x, 0, 6, h);
    for (let y = 32; y < h; y += 64) { g.save(); g.translate(w / 2, y); g.rotate(Math.PI / 4); g.fillStyle = "#1d2b45"; g.fillRect(-20, -20, 40, 40); g.fillStyle = "#d9bd7c"; g.fillRect(-7, -7, 14, 14); g.restore(); }
  }, 1, 8);
  flat(3.4, HZ * 2 - 1, std(0xffffff, { map: carpet, roughness: 0.95 }), 0, 0.012, 0);

  /* walls, gallery and arched windows */
  const wallM = std(0x2a4b3b, { roughness: 0.92 });
  const wallAt = (len, x, z, ry) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g);
    add(g, new THREE.PlaneGeometry(len, HH), wallM, 0, HH / 2, 0, false);
    add(g, box(len, 1.1, 0.12), oakDark, 0, 0.55, 0.05, false); add(g, box(len, 0.08, 0.2), brass, 0, 1.12, 0.07, false);
    add(g, box(len, 0.2, 1.1), oak, 0, 5.2, 0.55, false); add(g, box(len, 0.07, 0.07), brass, 0, 6.15, 1.08, false);
    for (let p = -len / 2 + 0.3; p < len / 2; p += 0.45) add(g, box(0.05, 0.85, 0.05), brass, p, 5.72, 1.08, false);
    add(g, box(len, 0.35, 0.3), oakDark, 0, HH - 0.2, 0.12, false);
    return g;
  };
  const walls = [wallAt(HX * 2, 0, -HZ, 0), wallAt(HX * 2, 0, HZ, Math.PI), wallAt(HZ * 2, -HX, 0, Math.PI / 2), wallAt(HZ * 2, HX, 0, -Math.PI / 2)];
  const sky = tex(256, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#17224d"); gr.addColorStop(0.65, "#4a5fa8"); gr.addColorStop(1, "#d99a78"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(255,250,225,${0.3 + rnd() * 0.7})`; g.beginPath(); g.arc(rnd() * w, rnd() * h * 0.7, rnd() * 1.6, 0, 7); g.fill(); }
    g.fillStyle = "#fdf3cf"; g.beginPath(); g.arc(178, 96, 24, 0, 7); g.fill();
  });
  const winM = new THREE.MeshBasicMaterial({ map: sky, toneMapped: false });
  const beamM = new THREE.MeshBasicMaterial({ color: 0xbfd2ff, transparent: true, opacity: 0.045, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  walls.forEach((g, wi) => {
    const len = wi < 2 ? HX * 2 : HZ * 2;
    for (let p = -len / 2 + 4; p <= len / 2 - 3; p += 5.6) {
      add(g, new THREE.PlaneGeometry(2.1, 2.8), winM, p, 7.9, 0.03, false); add(g, new THREE.CircleGeometry(1.05, 24, 0, Math.PI), winM, p, 9.3, 0.03, false);
      add(g, new THREE.TorusGeometry(1.1, 0.1, 8, 32, Math.PI), stone, p, 9.3, 0.08, false);
      for (const x of [-1.1, 0, 1.1]) add(g, box(x ? 0.18 : 0.07, 2.9, 0.12), stone, p + x, 7.85, 0.08, false);
      add(g, box(2.5, 0.18, 0.28), stone, p, 6.45, 0.12, false);
      if (wi > 1) { const s = add(g, new THREE.PlaneGeometry(1.9, 9), beamM, p, 4.9, 2.6, false); s.rotation.x = -0.62; }
    }
    for (let p = -len / 2 + 1.2; p <= len / 2 - 1; p += 5.6) {
      const px = g.position.x + Math.cos(g.rotation.y) * p, pz = g.position.z - Math.sin(g.rotation.y) * p;
      if (Object.values(SPOTS).some((s) => Math.hypot(s.x - px, s.z - pz) < 2.6)) continue; /* never a column in a doorway */
      add(g, new THREE.CylinderGeometry(0.28, 0.34, HH, 14), stone, p, HH / 2, 0.45, false); add(g, box(0.85, 0.3, 0.85), stone, p, 5.0, 0.45, false); add(g, box(0.8, 0.25, 0.8), stone, p, 0.12, 0.45, false); }
  });

  /* ceiling: dark coffers, gold ribs and a painted night sky down the middle */
  const ceil = add(root, new THREE.PlaneGeometry(HX * 2, HZ * 2), std(0x55402f, { map: panel }), 0, HH, 0, false); ceil.rotation.x = Math.PI / 2;
  const night = tex(512, 1024, (g, w, h) => { g.fillStyle = "#101a3c"; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(255,244,200,${0.3 + rnd() * 0.7})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, rnd() * 2.2, 0, 7); g.fill(); } g.strokeStyle = "#c9a24b88"; g.lineWidth = 2; for (let c = 0; c < 9; c++) { let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rnd() - 0.5) * 120; y += (rnd() - 0.5) * 120; g.lineTo(x, y); } g.stroke(); } });
  const vault = add(root, new THREE.PlaneGeometry(10, HZ * 2 - 6), new THREE.MeshBasicMaterial({ map: night, toneMapped: false }), 0, HH - 0.02, 0, false); vault.rotation.x = Math.PI / 2;
  for (let z = -HZ + 3; z < HZ; z += 5.6) add(root, box(HX * 2, 0.3, 0.3), oakDark, 0, HH - 0.16, z, false);
  for (const x of [-12, -5.2, 5.2, 12]) add(root, box(0.3, 0.3, HZ * 2), oakDark, x, HH - 0.16, 0, false);

  /* chandeliers along the avenue */
  const flame = new THREE.MeshBasicMaterial({ color: 0xfff0c4 });
  for (const z of [-14, -6, 10, 17]) {
    add(root, new THREE.CylinderGeometry(0.02, 0.02, 4.6, 6), brass, 0, HH - 2.3, z, false);
    for (const [r, y, n] of [[1.1, 6.4, 12], [0.6, 7.0, 6]]) {
      const hoop = add(root, new THREE.TorusGeometry(r, 0.035, 8, 40), brass, 0, y, z, false); hoop.rotation.x = Math.PI / 2;
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = Math.sin(a) * r, dz = Math.cos(a) * r; add(root, new THREE.SphereGeometry(0.055, 8, 8), flame, x, y + 0.2, z + dz, false); spark(root, x, y + 0.2, z + dz, 0.7); }
    }
  }

  /* bookcases: instanced books, both faces */
  const cols = [0x8f2630, 0x25618a, 0xc49a34, 0x44703a, 0x6b477f, 0xa45a2a, 0xe0d5b5, 0x2f7f7c];
  const books = [];
  const shelve = (group, len, height, z0, coverage = 1) => {
    for (let y = 0.2; y < height - 0.4; y += 0.52) {
      let x = -len / 2 + 0.08;
      while (x < len / 2 - 0.16) {
        const bw = (coarse ? 0.11 : 0.055) + rnd() * (coarse ? 0.12 : 0.075), bh = 0.3 + rnd() * 0.16;
        if (rnd() < 0.05 || rnd() > coverage) { x += 0.14; continue; }
        books.push({ group, x: x + bw / 2, y: y + 0.025 + bh / 2, z: z0, w: bw - 0.008, h: bh, c: cols[Math.floor(rnd() * cols.length)] });
        x += bw;
      }
    }
  };
  const caseRun = (x, z, len) => { /* a free-standing aisle bookcase running along z */
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.PI / 2; root.add(g);
    add(g, box(len, 3.1, 0.12), oakDark, 0, 1.55, 0);
    for (let y = 0.17; y < 3; y += 0.52) add(g, box(len, 0.05, 0.86), oak, 0, y, 0);
    for (let p = -len / 2; p <= len / 2 + 0.01; p += len / 4) add(g, box(0.1, 3.15, 0.92), oak, p, 1.575, 0);
    add(g, box(len + 0.3, 0.2, 1.1), oak, 0, 3.22, 0); add(g, box(len + 0.2, 0.16, 1.0), oakDark, 0, 0.08, 0);
    for (const s of [-1, 1]) shelve(g, len, 3.1, s * 0.26);
    for (const e of [-1, 1]) { add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.24, 8), brass, e * (len / 2 - 0.3), 3.44, 0, false); add(g, new THREE.SphereGeometry(0.12, 12, 10), flame, e * (len / 2 - 0.3), 3.66, 0, false); spark(g, e * (len / 2 - 0.3), 3.66, 0, 1.1); }
    solids.push({ x0: x - 0.52, x1: x + 0.52, z0: z - len / 2 - 0.1, z1: z + len / 2 + 0.1, h: 3.3 });
  };
  for (const x of [-13.2, -8.8, -4.4, 4.4, 8.8, 13.2]) for (const z of [-13.5, -1.5, 10.5]) caseRun(x, z, 7);
  /* wall bookcases below and above the gallery, leaving the doors clear */
  const doorList = wings.map((w) => ({ id: w.id, n: w.games.length, s: SPOTS[w.id] }));
  walls.forEach((g, wi) => {
    const len = wi < 2 ? HX * 2 : HZ * 2;
    for (let p = -len / 2 + 2.6; p < len / 2 - 2; p += 2.8) {
      const wx = g.position.x + Math.cos(g.rotation.y) * p, wz = g.position.z - Math.sin(g.rotation.y) * p;
      const nearDoor = doorList.some((d) => Math.hypot(d.s.x - wx, d.s.z - wz) < 2.9);
      for (const [base, hgt] of [[1.15, 3.9], [5.3, 1.0]]) {
        if (nearDoor && base < 5) continue;
        const b = new THREE.Group(); b.position.set(p, base, 0.2); g.add(b);
        for (let y = 0.17; y < hgt; y += 0.52) add(b, box(2.6, 0.05, 0.36), oak, 0, y, 0, false);
        for (const x of [-1.3, 1.3]) add(b, box(0.08, hgt, 0.4), oak, x, hgt / 2, 0, false);
        shelve(b, 2.6, hgt + 0.3, 0.02);
      }
    }
  });
  root.updateMatrixWorld(true);
  const bookMesh = new THREE.InstancedMesh(box(1, 1, 0.3), std(0xffffff, { roughness: 0.6 }), books.length);
  const o = new THREE.Object3D(), inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), col = new THREE.Color(), m4 = new THREE.Matrix4();
  books.forEach((k, i) => {
    o.position.set(k.x, k.y, k.z); o.scale.set(k.w, k.h, 1); o.updateMatrix();
    bookMesh.setMatrixAt(i, m4.copy(inv).multiply(k.group.matrixWorld).multiply(o.matrix)); bookMesh.setColorAt(i, col.setHex(k.c).convertSRGBToLinear());
  });
  bookMesh.frustumCulled = false; root.add(bookMesh);

  /* reading tables with green lamps between the aisles */
  const shadeM = std(0x1f7a52, { side: THREE.DoubleSide, emissive: 0x0d3a28 });
  for (const [x, z] of [[-11, 17], [11, 17], [-6.6, 17.5], [6.6, 17.5], [-15.6, -16.5], [15.6, -16.5], [-15.6, 15], [15.6, 15]]) {
    add(root, box(2.2, 0.1, 1.0), oak, x, 0.8, z); for (const dx of [-0.95, 0.95]) add(root, box(0.1, 0.8, 0.8), oakDark, x + dx, 0.4, z);
    add(root, new THREE.CylinderGeometry(0.02, 0.02, 0.36, 8), brass, x, 1.03, z, false); add(root, new THREE.CylinderGeometry(0.14, 0.24, 0.16, 16, 1, true), shadeM, x, 1.25, z, false); spark(root, x, 1.16, z, 0.8);
    for (const dx of [-0.6, 0.6]) add(root, box(0.3, 0.06, 0.22), std(dx < 0 ? 0x8f2630 : 0x25618a), x + dx, 0.88, z);
    solids.push({ x0: x - 1.15, x1: x + 1.15, z0: z - 0.55, z1: z + 0.55, h: 0.9 });
  }

  /* doors */
  const warm = tex(128, 256, (g) => { const r = g.createRadialGradient(64, 170, 8, 64, 150, 170); r.addColorStop(0, "#fff0c2"); r.addColorStop(0.45, "#c98f3c"); r.addColorStop(1, "#2a1608"); g.fillStyle = r; g.fillRect(0, 0, 128, 256); });
  const doors = [], labels = [];
  for (const dd of doorList) {
    const { x, z, n } = dd.s, d = new THREE.Group(); d.position.set(x, 0, z); d.rotation.y = Math.atan2(n[0], n[1]); d.scale.setScalar(1.45); root.add(d);
    const tint = std(WING_COLOR[dd.id], { emissive: WING_COLOR[dd.id], emissiveIntensity: 0.55, roughness: 0.4 });
    const light = new THREE.MeshBasicMaterial({ map: warm });
    add(d, new THREE.PlaneGeometry(1.36, 2.3), light, 0, 1.15, 0.3, false); add(d, new THREE.CircleGeometry(0.68, 32, 0, Math.PI), light, 0, 2.3, 0.3, false);
    for (const sx of [-0.8, 0.8]) { add(d, box(0.24, 2.34, 0.4), stone, sx, 1.17, 0.3); add(d, box(0.06, 2.2, 0.05), tint, sx, 1.2, 0.52); add(d, box(0.34, 0.2, 0.48), oakDark, sx, 0.1, 0.32); }
    add(d, new THREE.TorusGeometry(0.8, 0.13, 10, 40, Math.PI), stone, 0, 2.34, 0.36); add(d, new THREE.TorusGeometry(0.67, 0.035, 8, 40, Math.PI), tint, 0, 2.34, 0.46);
    for (const side of [-1, 1]) {
      const hinge = new THREE.Group(); hinge.position.set(side * 0.68, 0, 0.36); hinge.rotation.y = side * 1.15; d.add(hinge);
      add(hinge, box(0.66, 2.26, 0.07), oak, -side * 0.33, 1.14, 0);
      for (const [py, ph] of [[0.5, 0.72], [1.55, 1.1]]) add(hinge, box(0.46, ph, 0.04), oakDark, -side * 0.33, py, 0.045);
      add(hinge, new THREE.SphereGeometry(0.04, 12, 10), brass, -side * 0.57, 1.06, 0.1);
    }
    const sign = add(d, new THREE.PlaneGeometry(2.5, 0.75), new THREE.MeshBasicMaterial({ map: plate(label(dd.id), 2, 0.6, label(null, dd.n)), toneMapped: false }), 0, 3.55, 0.9, false);
    add(d, box(2.6, 0.85, 0.06), tint, 0, 3.55, 0.855);
    labels.push({ id: dd.id, n: dd.n, mesh: sign });
    const hit = add(d, new THREE.PlaneGeometry(2.1, 3.9), new THREE.MeshBasicMaterial({ visible: false }), 0, 1.95, 0.55, false);
    hit.userData = { door: dd.id, dp: new THREE.Vector3(x + n[0] * 0.9, 0, z + n[1] * 0.9), yaw: Math.atan2(-n[0], -n[1]) }; doors.push(hit);
  }

  /* the giant globe in the middle of the avenue */
  const G = new THREE.Group(); G.position.set(0, 0, 2); root.add(G);
  add(G, new THREE.CylinderGeometry(1.15, 1.3, 0.3, 32), stone, 0, 0.15, 0); add(G, new THREE.CylinderGeometry(0.55, 0.8, 0.55, 24), oak, 0, 0.57, 0);
  const earth = earthTexture(THREE, aniso, () => (renderer.shadowMap.needsUpdate = true));
  const tilt = new THREE.Group(); tilt.position.y = 2.25; tilt.rotation.z = 0.41; G.add(tilt);
  const spin = add(tilt, new THREE.SphereGeometry(1.15, 72, 48), std(0xffffff, { map: earth, roughness: 0.42, emissive: 0xffffff, emissiveMap: earth, emissiveIntensity: 0.38 }));
  add(tilt, new THREE.SphereGeometry(1.19, 48, 32), new THREE.MeshBasicMaterial({ color: 0x8fc8ff, transparent: true, opacity: 0.12, side: THREE.BackSide, depthWrite: false }), 0, 0, 0, false);
  add(tilt, new THREE.TorusGeometry(1.32, 0.045, 10, 72, Math.PI * 1.08), brass).rotation.z = Math.PI * 0.46;
  solids.push({ x0: -1.15, x1: 1.15, z0: 0.85, z1: 3.15, h: 3.5 });

  /* dust motes in the moonlight */
  const n = coarse ? 250 : 600, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = (rnd() - 0.5) * HX * 2; pos[i * 3 + 1] = 0.5 + rnd() * 7; pos[i * 3 + 2] = (rnd() - 0.5) * HZ * 2; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ map: glowTex, color: 0xffe9b0, size: 0.09, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); root.add(dust);

  const moon = new THREE.DirectionalLight(0xffe4b8, 0.5); moon.position.set(8, 20, 10); root.add(moon, moon.target);
  if (!coarse) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; moon.castShadow = true; const c = moon.shadow.camera; c.left = -26; c.right = 26; c.top = 28; c.bottom = -28; c.far = 60; moon.shadow.mapSize.set(2048, 2048); moon.shadow.bias = -0.001; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; }

  return { doors, labels, solids, spin, dust, spawn: { x: 0, z: 18.5 }, bounds: { x: HX - 0.9, z: HZ - 0.9 } };
}
