/* The Great Library: the vast main hall. Aisles of tall bookcases, galleries, arched windows,
   chandeliers, a giant Earth globe and one door for each subject.
   Returns the doors and the solid boxes the player (and the camera) must go round. */
import { earthTexture } from "./lobby.js?v=2";
import { makeKit } from "./hallkit.js?v=2";

export const HX = 18, HZ = 22, HH = 11;
/* where each subject door stands: position and the direction pointing into the hall */
const SPOTS = {
  physics: { x: -9, z: -HZ, n: [0, 1] }, biology: { x: 0, z: -HZ, n: [0, 1] }, chemistry: { x: 9, z: -HZ, n: [0, 1] },
  science: { x: -HX, z: -6.5, n: [1, 0] }, maths: { x: HX, z: -6.5, n: [-1, 0] },
  computing: { x: -HX, z: 6.5, n: [1, 0] }, languages: { x: HX, z: 6.5, n: [-1, 0] }
};
export const WING_COLOR = { physics: 0x3f7fd9, biology: 0x3fae5a, chemistry: 0xe0662f, science: 0x28b2b0, maths: 0xe3b230, computing: 0x9a5fd0, languages: 0xd9476b };

export function buildHall({ THREE, root, wings, renderer, coarse, plate, label }) {
  const kit = makeKit({ THREE, root, renderer, coarse });
  const { tex, std, add, box, solids, oak, oakDark, stone, brass, flame, spark, shelve } = kit;

  /* floor, the long red carpet of the great avenue */
  kit.floor(HX * 2, HZ * 2, 0);

  /* walls, gallery and arched windows */
  const walls = [[HX * 2, 0, -HZ, 0], [HX * 2, 0, HZ, Math.PI], [HZ * 2, -HX, 0, Math.PI / 2], [HZ * 2, HX, 0, -Math.PI / 2]].map(([len, x, z, ry], wi) => {
    const windows = [], columns = [];
    for (let p = -len / 2 + 4; p <= len / 2 - 3; p += 5.6) windows.push(p);
    for (let p = -len / 2 + 1.2; p <= len / 2 - 1; p += 5.6) {
      const px = x + Math.cos(ry) * p, pz = z - Math.sin(ry) * p;
      if (!Object.values(SPOTS).some((s) => Math.hypot(s.x - px, s.z - pz) < 2.6)) columns.push(p); /* never a column in a doorway */
    }
    return kit.wall({ len, x, z, ry, H: HH, windows, columns, beams: wi > 1 });
  });

  /* ceiling: dark coffers, gold ribs and a painted night sky down the middle */
  kit.ceiling(HX * 2, HZ * 2, 0, HH, 10, [-12, -5.2, 5.2, 12]);

  /* chandeliers along the avenue */
  for (const z of [-14, -6, 10, 17]) kit.chandelier(z, HH);

  /* bookcases: instanced books, both faces */
  const aisles = [];
  const caseRun = (x, z, len) => { /* a free-standing aisle bookcase running along z */
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.PI / 2; root.add(g); aisles.push(g);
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
        kit.wallCase(g, p, base, hgt, 2.6);
      }
    }
  });
  kit.bakeBooks();
  kit.merge([...walls, ...aisles]);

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
  const earth = earthTexture(THREE, kit.aniso, () => (renderer.shadowMap.needsUpdate = true));
  const tilt = new THREE.Group(); tilt.position.y = 2.25; tilt.rotation.z = 0.41; G.add(tilt);
  const spin = add(tilt, new THREE.SphereGeometry(1.15, 72, 48), std(0xffffff, { map: earth, roughness: 0.42, emissive: 0xffffff, emissiveMap: earth, emissiveIntensity: 0.38 }));
  add(tilt, new THREE.SphereGeometry(1.19, 48, 32), new THREE.MeshBasicMaterial({ color: 0x8fc8ff, transparent: true, opacity: 0.12, side: THREE.BackSide, depthWrite: false }), 0, 0, 0, false);
  add(tilt, new THREE.TorusGeometry(1.32, 0.045, 10, 72, Math.PI * 1.08), brass).rotation.z = Math.PI * 0.46;
  solids.push({ x0: -1.15, x1: 1.15, z0: 0.85, z1: 3.15, h: 3.5 });

  const dust = kit.dust(HX * 2, HZ * 2, 0, coarse ? 250 : 600);
  kit.moonlight(0, 26, 28);

  return { doors, labels, solids, spin, dust, spawn: { x: 0, z: 18.5 }, bounds: { x: HX - 0.9, z: HZ - 0.9 } };
}
