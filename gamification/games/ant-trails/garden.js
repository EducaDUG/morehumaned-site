/* The garden floor at ant scale: worn earth, pebbles, fallen leaves, twigs, clover and daisies, plus a shine on every shell.
   All of it lies low and still, so ants, trails, webs and jobs stay easy to read. */
import { grain, softShadows, reflections } from "../../engine/pl-detail.js?v=1";

export function gardenFloor(S3, nest) {
  const { THREE, scene } = S3;
  softShadows(THREE, S3.renderer, S3.sun, 50, 2048);
  const env = reflections(THREE, S3.renderer, { top: 0x8ac4f4, hor: 0xfff4d8, floor: 0x4a6a30 });
  let s = 57; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, ran = (a, b) => a + R() * (b - a), D = new THREE.Object3D(), C = new THREE.Color();
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
  const inst = (geo, m, n, place, shadow = true) => { const o = new THREE.InstancedMesh(geo, m, n); for (let i = 0; i < n; i++) { D.position.set(0, 0, 0); D.rotation.set(0, 0, 0); D.scale.set(1, 1, 1); const col = place(i, D); D.updateMatrix(); o.setMatrixAt(i, D.matrix); if (col !== undefined) o.setColorAt(i, C.set(col)); } o.castShadow = shadow; o.receiveShadow = true; o.frustumCulled = false; scene.add(o); return o; };
  const spot = (inner = 0.25) => { let x, z; do { x = ran(-52, 52); z = ran(-62, 52); } while ((Math.abs(x) < 31 && Math.abs(z) < 43 && R() > inner) || Math.hypot(x, z - nest) < 8); return [x, z]; };

  /* worn earth: soft patches, and paths fanning out from the nest */
  const soft = (col) => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), g = x.createRadialGradient(128, 128, 20, 128, 128, 126); g.addColorStop(0, col + "e0"); g.addColorStop(0.65, col + "90"); g.addColorStop(1, col + "00"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 1400; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 108; x.fillStyle = `rgba(${R() < 0.5 ? "60,40,20" : "230,200,150"},${R() * 0.45})`; x.beginPath(); x.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, ran(0.8, 3), 0, 7); x.fill(); } return new THREE.CanvasTexture(c); };
  const earth = M(0xffffff, { map: soft("#9a7446"), transparent: true, depthWrite: false, roughness: 1 }), flat = new THREE.PlaneGeometry(1, 1);
  const patch = (x, z, w, h, turn, y) => { const m = new THREE.Mesh(flat, earth); m.rotation.set(-Math.PI / 2, 0, turn); m.position.set(x, y, z); m.scale.set(w, h, 1); m.receiveShadow = true; scene.add(m); };
  patch(0, nest, 26, 22, 0, 0.04);
  for (const [a, len] of [[-0.55, 46], [0.05, 58], [0.6, 42]]) for (let k = 1; k < len / 4; k++) patch(Math.sin(a) * k * 4 + ran(-0.8, 0.8), nest - Math.cos(a) * k * 4, ran(5.5, 7), ran(10, 13), a, 0.05 + k * 0.0006);
  for (let i = 0; i < 6; i++) patch(ran(-28, 28), ran(-40, 30), ran(8, 17), ran(6, 12), ran(0, 3), 0.03 + i * 0.0005);

  /* pebbles and grit */
  const rock = new THREE.DodecahedronGeometry(1, 1), stone = M(0xffffff, { map: grain(THREE, "rock"), roughness: 0.75, envMap: env, envMapIntensity: 0.25 });
  inst(rock, stone, 90, (i, d) => { const [x, z] = spot(0.04), k = ran(0.7, 2.2); d.position.set(x, k * 0.2, z); d.scale.set(k, k * 0.5, k * ran(0.7, 1.2)); d.rotation.y = ran(0, 6); return ["#b8b2a4", "#9a958a", "#cfc4ac"][i % 3]; });
  inst(rock, stone, 420, (i, d) => { const k = ran(0.12, 0.3); d.position.set(ran(-30, 30), k * 0.3, ran(-42, 42)); d.scale.set(k, k * 0.6, k); return ["#c8b48a", "#8a7454", "#d8d0bc"][i % 3]; }, false);

  /* fallen leaves with a midrib, and twigs */
  const leafTex = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 64; const x = c.getContext("2d"); x.fillStyle = "#f4f4f4"; x.fillRect(0, 0, 128, 64); x.strokeStyle = "rgba(60,30,0,.45)"; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 32); x.lineTo(128, 32); x.stroke(); x.lineWidth = 1.5; for (let a = 16; a < 118; a += 18) for (const q of [-1, 1]) { x.beginPath(); x.moveTo(a, 32); x.lineTo(a + 18, 32 + q * 26); x.stroke(); } return new THREE.CanvasTexture(c); })();
  const leaf = (() => { const shape = new THREE.Shape(); shape.moveTo(-1, 0); shape.quadraticCurveTo(-0.2, 0.75, 1, 0); shape.quadraticCurveTo(-0.2, -0.75, -1, 0); const g = new THREE.ShapeGeometry(shape, 10), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { uv.setXY(i, (p.getX(i) + 1) / 2, p.getY(i) / 1.1 + 0.5); p.setZ(i, Math.abs(p.getY(i)) * 0.35 + p.getX(i) * p.getX(i) * 0.15); } g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g; })();
  inst(leaf, M(0xffffff, { map: leafTex, side: THREE.DoubleSide, roughness: 0.6 }), 70, (i, d) => { const [x, z] = spot(0.03), k = ran(1.6, 4.2); d.position.set(x, 0.15, z); d.scale.set(k, k * 0.8, k); d.rotation.y = ran(0, 6); return ["#d89a2a", "#b8622a", "#8a9a30", "#c9401f", "#e0b83a"][i % 5]; });
  inst(new THREE.CylinderGeometry(0.22, 0.32, 1, 7), M(0x7a5232, { map: grain(THREE, "wood"), roughness: 0.9 }), 34, (i, d) => { const [x, z] = spot(0.02); d.position.set(x, 0.3, z); d.rotation.set(0, ran(0, 6), Math.PI / 2); d.scale.set(1, ran(3, 9), 1); });

  /* clover and daisies, kept small */
  const clover = new THREE.SphereGeometry(1, 8, 5); clover.scale(0.8, 0.14, 0.6); clover.translate(0.7, 0, 0);
  const spots = [...Array(130)].map(() => [...spot(0.05), ran(0.55, 1.1), ran(0, 6)]);
  inst(clover, M(0xffffff, { roughness: 0.6 }), spots.length * 3, (i, d) => { const [x, z, k, a] = spots[(i / 3) | 0]; d.position.set(x, 0.55 * k, z); d.scale.setScalar(k); d.rotation.y = a + (i % 3) * 2.094; return ["#3f9a3a", "#57b648"][((i / 3) | 0) % 2]; });
  const petal = new THREE.SphereGeometry(1, 8, 5); petal.scale(0.75, 0.12, 0.26); petal.translate(0.75, 0, 0);
  const daisies = [...Array(46)].map(() => [...spot(0.04), ran(0.6, 1.1)]);
  inst(petal, M(0xffffff, { roughness: 0.5 }), daisies.length * 8, (i, d) => { const [x, z, k] = daisies[(i / 8) | 0]; d.position.set(x, 0.7 * k, z); d.scale.setScalar(k); d.rotation.set(0, (i % 8) * 0.785, 0.25); });
  inst(new THREE.SphereGeometry(0.42, 10, 8), M(0xffc62a, { roughness: 0.5 }), daisies.length, (i, d) => { const [x, z, k] = daisies[i]; d.position.set(x, 0.85 * k, z); d.scale.set(k, k * 0.6, k); }, false);

  const shiny = new Map();
  return {
    /* glossy shells for ants, beetles, eggs and crumbs, each keeping its own colour */
    gloss(g) { g.traverse((o) => { if (!o.isMesh || !o.material.isMeshStandardMaterial || o.material.transparent) return; if (!shiny.has(o.material)) { const m = o.material.clone(); m.envMap = env; m.envMapIntensity = 0.55; m.roughness = 0.3; m.metalness = 0.15; shiny.set(o.material, m); } o.material = shiny.get(o.material); }); return g; }
  };
}
