/* Living tissue: wet shine, glowing blood vessels, drifting motes, a ring of light deep down the passage and each organ's own landmarks.
   Scenery only. Parts that slide past are handed back to the tunnel so they move with it. */
import { reflections, glow } from "../../engine/pl-detail.js?v=1";

const LOOK = { mouth: { vein: 0xff3a50, mote: 0xbfeaff, deep: 0xff7a8a }, stomach: { vein: 0xc83a20, mote: 0xd8ff6a, deep: 0xffa050 }, small: { vein: 0xd8404a, mote: 0xfff0d0, deep: 0xffb8a0 }, large: { vein: 0x8a3a9a, mote: 0x9affc0, deep: 0xc890ff } };

export function tissue(THREE, scene, renderer, { R, CY }) {
  const env = reflections(THREE, renderer, { top: 0xffb0b8, hor: 0x8a3040, floor: 0x300810, lamp: 0xfff0e8 });
  let s = 71; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, ran = (a, b) => a + rnd() * (b - a);
  const put = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.22, metalness: 0.12, envMap: env, envMapIntensity: 0.5, ...o });
  const ball = new THREE.SphereGeometry(1, 14, 10);
  /* far glow, motes and a rim light behind the capsule */
  const deep = glow(THREE, 0xffffff, 18, 0.5); deep.position.set(0, CY, -54); deep.material.fog = false; scene.add(deep);
  const rim = new THREE.PointLight(0x6ad8ff, 0.7, 9); rim.position.set(0, 1.8, 3.6); scene.add(rim);
  const trail = [...Array(9)].map((_, i) => { const g = glow(THREE, 0x6ad8ff, 0.75 - i * 0.06, 0.45 - i * 0.045); scene.add(g); return g; });
  const N = 240, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) pos.set([ran(-7, 7), ran(-1, 9), ran(-52, 8)], i * 3);
  const dotTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d"), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const motes = new THREE.Points(geo, new THREE.PointsMaterial({ map: dotTex, size: 0.22, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending })); motes.frustumCulled = false; scene.add(motes);

  return {
    env,
    /* shine for anything that should look wet */
    wet(root) { root.traverse((o) => { if (o.isMesh && o.material.isMeshStandardMaterial) { o.material.envMap = env; o.material.envMapIntensity = 0.45; } }); return root; },
    /* dress one organ; `part(group, z)` adds a piece that slides with the tunnel */
    dress(name, part) {
      const l = LOOK[name]; deep.material.color.set(l.deep); motes.material.color.set(l.mote);
      /* blood vessels: periodic curves so six segments join end to end along the 66 unit loop */
      const vein = M(l.vein, { emissive: l.vein, emissiveIntensity: 0.3 });
      for (let i = 0; i < 6; i++) {
        const g = new THREE.Group();
        for (const [a0, amp, rad] of [[0.35, 0.22, 0.13], [1.2, -0.18, 0.08], [1.95, 0.2, 0.11], [2.8, -0.22, 0.13], [3.55, 0.12, 0.07], [5.85, -0.12, 0.07]]) {
          const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8, a = a0 + Math.sin(u * 6.283) * amp; pts.push(new THREE.Vector3(Math.cos(a) * (R - 0.14), CY + Math.sin(a) * (R - 0.14), -u * 11)); }
          put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, rad, 6), vein);
          const twig = [pts[3], new THREE.Vector3(Math.cos(a0 + amp + 0.25) * (R - 0.12), CY + Math.sin(a0 + amp + 0.25) * (R - 0.12), -6)];
          put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(twig), 6, rad * 0.45, 5), vein);
        }
        part(g, 8 - i * 11);
      }
      if (name === "mouth") { const bud = M(0xf08a9a), tongue = M(0xe05a70); for (let i = 0; i < 22; i++) { const g = new THREE.Group(); put(g, ball, tongue, 0, -0.95, 0).scale.set(3.6, 0.42, 2.1); for (let k = 0; k < 16; k++) { const x = ran(-3, 3); put(g, ball, bud, x, -0.55 - x * x * 0.012, ran(-1.4, 1.4)).scale.setScalar(ran(0.07, 0.17)); } if (i < 22) part(g, 8 - i * 3); } }
      if (name === "stomach") { const fold = M(0xc86a4a); for (let i = 0; i < 6; i++) { const g = new THREE.Group(); for (const a of [-0.25, 0.3, 2.85, 3.4]) { const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8, w = a + Math.sin(u * 12.566) * 0.09; pts.push(new THREE.Vector3(Math.cos(w) * (R - 0.55), CY + Math.sin(w) * (R - 0.55), -u * 11)); } put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.55, 8), fold); } part(g, 8 - i * 11); } }
      if (name === "large") { const sac = M(0x9a5074); for (let i = 0; i < 11; i++) { const g = new THREE.Group(); for (let k = 0; k < 7; k++) { const a = -0.4 + (k / 6) * 3.94; put(g, ball, sac, Math.cos(a) * (R + 0.2), CY + Math.sin(a) * (R + 0.2), 0).scale.set(1.9, 1.9, 2.5); } part(g, 5 - i * 6); } }
      if (name === "small") { const cell = M(0xffd8c8, { emissive: 0x602010, emissiveIntensity: 0.4 }); for (let i = 0; i < 30; i++) { const g = new THREE.Group(), a = i % 2 ? ran(-0.2, 0.5) : ran(2.65, 3.35); put(g, ball, cell, Math.cos(a) * (R - 2.2), CY + Math.sin(a) * (R - 2.2), 0).scale.setScalar(ran(0.12, 0.28)); part(g, 8 - rnd() * 66); } }
    },
    tick(t, dt, v, hero) {
      const p = geo.attributes.position; for (let i = 0; i < N; i++) { let z = p.getZ(i) + v * dt * (0.6 + (i % 4) * 0.2); if (z > 9) z -= 60; p.setZ(i, z); p.setY(i, p.getY(i) + Math.sin(t * 1.3 + i) * dt * 0.25); } p.needsUpdate = true;
      deep.material.opacity = 0.42 + Math.sin(t * 2.2) * 0.1;
      trail.forEach((g, i) => g.position.set(hero.position.x + Math.sin(t * 5 - i * 0.7) * 0.05 * i, hero.position.y + Math.cos(t * 4 - i) * 0.04 * i, hero.position.z + 0.95 + i * 0.22));
    }
  };
}
