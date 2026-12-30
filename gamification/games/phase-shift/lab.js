/* The apparatus around the glass chamber: brass frame, gas burners, frost, a piston with its wheel, a thermometer and a pressure dial.
   All of it shows what the chamber is doing; none of it changes the rules. */
import { glow, shade } from "../../engine/pl-detail.js?v=1";
import { bake } from "../../engine/pl-bake.js?v=1";

export function apparatus(THREE, scene, { W, H, shine }) {
  const mats = new Map(), M = (c, o = {}) => { const k = c + Object.keys(o).join(); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: 0.4, envMap: shine, ...o })); return mats.get(k); };
  const root = new THREE.Group(); scene.add(root);
  const put = (geo, m, x, y, z, p = root) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n = 18) => new THREE.CylinderGeometry(a, b, h, n), ball = (r) => new THREE.SphereGeometry(r, 16, 12);
  const brass = () => M(0xe0ac46, { metalness: 0.9, roughness: 0.28 }), steel = () => M(0xcfd8e4, { metalness: 0.9, roughness: 0.22 }), dark = () => M(0x2a3242, { metalness: 0.6, roughness: 0.45 });

  /* frame and plinth */
  for (const x of [-W - 0.12, W + 0.12]) for (const z of [-2.1, 2.1]) { put(cyl(0.2, 0.2, H + 0.5), brass(), x, H / 2, z); put(ball(0.34), brass(), x, H + 0.55, z); put(cyl(0.34, 0.38, 0.3), brass(), x, 0.1, z); for (let k = 1; k < 5; k++) put(new THREE.TorusGeometry(0.23, 0.05, 8, 18), steel(), x, (k * H) / 5, z).rotation.x = Math.PI / 2; }
  for (const y of [H + 0.55, 0.02]) for (const z of [-2.1, 2.1]) put(box(W * 2 + 0.3, 0.2, 0.2), brass(), 0, y, z);
  put(box(W * 2 + 2.4, 0.3, 6.6), dark(), 0, -0.45, 0.4);
  for (let x = -W; x <= W; x += 0.9) put(ball(0.09), brass(), x, -0.25, 2.62);

  /* burners in front: flame for heating, blue for cooling */
  const flames = [];
  for (let i = 0; i < 6; i++) {
    const x = -W + 1 + (i * (W * 2 - 2)) / 5, z = 3.2;
    put(cyl(0.34, 0.44, 0.34), brass(), x, -0.12, z); put(cyl(0.18, 0.18, 0.2), dark(), x, 0.12, z);
    const outer = put(new THREE.ConeGeometry(0.3, 1.2, 12), new THREE.MeshBasicMaterial({ color: 0xff6a10, transparent: true, opacity: 0.8, depthWrite: false }), x, 0.8, z);
    const inner = put(new THREE.ConeGeometry(0.15, 0.7, 10), new THREE.MeshBasicMaterial({ color: 0xffd860, transparent: true, opacity: 0.95, depthWrite: false }), x, 0.55, z);
    const halo = glow(THREE, 0xff8a2a, 1.5, 0.3); halo.position.set(x, 0.6, z); root.add(halo);
    outer.userData.keep = inner.userData.keep = true; flames.push({ outer, inner, halo, i });
  }
  put(box(W * 2, 0.16, 0.16), steel(), 0, -0.2, 3.2);
  /* frost: crystals that grow round the base and snow that drifts inside when the chamber is cold */
  const ice = [...Array(28)].map((_, i) => { const x = -W - 0.6 + ((i * 7.3) % (W * 2 + 1.2)), z = i % 2 ? 2.55 : -2.55, m = put(new THREE.OctahedronGeometry(0.28), M(0xdff4ff, { metalness: 0.3, roughness: 0.08 }), x, 0, z); m.userData = { keep: true, h: 0.8 + ((i * 13) % 7) * 0.22 }; m.rotation.set((i % 5 - 2) * 0.12, i, (i % 3 - 1) * 0.2); return m; });
  const snow = [...Array(40)].map((_, i) => { const s = glow(THREE, 0xdff4ff, 0.22, 0); root.add(s); return { s, x: -W + 0.4 + ((i * 2.93) % (W * 2 - 0.8)), z: ((i * 1.37) % 3.4) - 1.7, p: (i * 0.618) % 1 }; });

  /* piston rod and wheel on the lid */
  const rod = put(cyl(0.3, 0.3, 4), steel(), 0, H + 2.4, 0), collar = put(cyl(0.7, 0.9, 0.5), brass(), 0, H + 0.6, 0), wheel = new THREE.Group(); root.add(wheel);
  put(new THREE.TorusGeometry(1.1, 0.14, 10, 30), M(0xd8382a, { roughness: 0.3 }), 0, 0, 0, wheel).rotation.x = Math.PI / 2; for (let k = 0; k < 3; k++) put(box(2.2, 0.12, 0.16), M(0xd8382a, { roughness: 0.3 }), 0, 0, 0, wheel).rotation.y = (k * Math.PI) / 3; put(ball(0.26), brass(), 0, 0, 0, wheel);
  rod.userData.keep = collar.userData.keep = true;
  /* thermometer */
  const tx = W + 1.5;
  put(box(0.9, H + 0.6, 0.12), M(0xf4ecd8, { roughness: 0.7 }), tx, H / 2 + 0.3, 0.6); put(cyl(0.22, 0.22, H), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.05, envMap: shine }), tx, H / 2 + 0.6, 0.85);
  for (let k = 0; k <= 16; k++) put(box(k % 4 ? 0.18 : 0.34, 0.04, 0.04), dark(), tx - 0.28, 0.6 + (k * (H - 0.2)) / 16, 0.7);
  const bulbM = M(0xff3a2a, { emissive: 0x901008, roughness: 0.2 }); put(ball(0.42), bulbM, tx, 0.4, 0.85);
  const merc = put(cyl(0.12, 0.12, 1, 10), bulbM, tx, 1, 0.85); merc.userData.keep = true;
  /* pressure dial */
  const dx = -W - 1.6;
  put(cyl(0.14, 0.18, 3), steel(), dx, 1.3, 0.8); put(cyl(1, 1, 0.4, 30), brass(), dx, 3.4, 0.8).rotation.x = Math.PI / 2; put(new THREE.CircleGeometry(0.84, 30), M(0xfdf8ea, { roughness: 0.8 }), dx, 3.4, 1.02);
  for (let k = 0; k <= 8; k++) { const a = 2.36 - (k / 8) * 4.72; put(box(0.06, 0.18, 0.02), dark(), dx + Math.sin(-a) * 0.68, 3.4 + Math.cos(a) * 0.68, 1.04).rotation.z = a; }
  const needle = new THREE.Group(); needle.position.set(dx, 3.4, 1.08); root.add(needle); put(box(0.08, 0.7, 0.03), M(0xd8382a), 0, 0.28, 0, needle); put(ball(0.1), dark(), 0, 0, 0, needle);

  shade(root);
  for (const f of flames) f.outer.castShadow = f.inner.castShadow = false;
  bake(THREE, root);

  return {
    tick(t, S, lidY) {
      const [lo, hi] = S.L.tmax, set = (S.Tt - lo) / (hi - lo), now = Math.max(0, Math.min(1, (S.Tc - lo) / (hi - lo))), cold = S.Tt < S.Tc - 2 || S.Tt <= 0;
      for (const f of flames) {
        const k = Math.max(0.15, cold ? 0.35 : set * 1.5) * (1 + Math.sin(t * 13 + f.i * 1.7) * 0.12);
        f.outer.scale.set(0.8 + k * 0.4, k, 0.8 + k * 0.4); f.outer.position.y = 0.2 + 0.6 * k; f.inner.scale.set(1, k, 1); f.inner.position.y = 0.2 + 0.35 * k;
        f.outer.material.color.setHex(cold ? 0x2a8aff : 0xff7a1a); f.inner.material.color.setHex(cold ? 0xbfeaff : 0xfff2a0); f.halo.material.color.setHex(cold ? 0x3a9aff : 0xff8a2a); f.halo.position.y = 0.2 + 0.4 * k; f.halo.material.opacity = 0.12 + k * 0.2;
      }
      const frost = Math.max(0, Math.min(1, (20 - S.Tc) / 40));
      for (const m of ice) { m.scale.set(frost + 0.001, frost * m.userData.h * 2.2 + 0.001, frost + 0.001); m.position.y = frost * m.userData.h * 0.4 - 0.25; }
      for (const s of snow) { const u = (t * 0.2 + s.p) % 1; s.s.position.set(s.x + Math.sin(t + s.p * 9) * 0.2, lidY - 0.4 - u * (lidY - 0.8), s.z); s.s.material.opacity = frost * 0.8 * (1 - u * 0.4); }
      const top = lidY + 0.2; rod.position.y = top + 2; collar.position.y = top + 0.35; wheel.position.y = top + 4.1; wheel.rotation.y = -(H - lidY) * 1.4;
      const h = 0.3 + now * (H - 0.5); merc.scale.y = h; merc.position.y = 0.5 + h / 2;
      needle.rotation.z = 2.36 - ((S.P - 1) / 2) * 4.72;
    }
  };
}
