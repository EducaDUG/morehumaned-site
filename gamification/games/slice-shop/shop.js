/* The counter's extras: raised crust and toppings that travel with each slice, a real pizza wheel for the swipe, and ingredients on the table.
   Looks only: the pieces and their areas are exactly as the game cuts them. */
export function shopKit(THREE, scene, shine) {
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, envMap: shine, envMapIntensity: 0.45, ...o });
  const put = (geo, m, x, y, z, p) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n), ball = (r) => new THREE.SphereGeometry(r, 14, 10), box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
  const G = { pep: cyl(0.72, 0.75, 0.16, 18), basil: ball(0.42), cherry: ball(0.72), stalk: cyl(0.06, 0.06, 0.8, 6), cream: new THREE.TorusGeometry(0.72, 0.32, 8, 18), sprinkle: box(0.7, 0.16, 0.2), bit: ball(0.12), crust: new THREE.SphereGeometry(1, 10, 8) };
  const mat = { pep: M(0xb8362b), basil: M(0x3f8f35), cherry: M(0xd01850, { roughness: 0.15, envMapIntensity: 0.9 }), stalk: M(0x4a6a20), cream: M(0xfff6ee, { roughness: 0.8 }), crust: M(0xd8933a, { roughness: 0.75 }), spr: [0xff5c8a, 0xffd23f, 0x4ecdc4, 0xffffff].map((c) => M(c)) };

  const edgeDist = (poly, x, y) => { let d = 1e9; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], vx = b.x - a.x, vy = b.y - a.y, k = Math.max(0, Math.min(1, ((x - a.x) * vx + (y - a.y) * vy) / (vx * vx + vy * vy || 1))); d = Math.min(d, Math.hypot(x - a.x - vx * k, y - a.y - vy * k)); } return d; };

  /* toppings sit on a slice only when they fit wholly inside it, so a cut never leaves one floating */
  function dress(mesh, poly, tops, inside, round, R0) {
    for (const t of tops) {
      if (!inside(poly, t.x, t.z) || edgeDist(poly, t.x, t.z) < t.r) continue;
      if (t.k === "pep") put(G.pep, mat.pep, t.x, 0.98, t.z, mesh);
      else if (t.k === "basil") { const b = put(G.basil, mat.basil, t.x, 1.0, t.z, mesh); b.scale.set(1.2, 0.22, 0.65); b.rotation.y = t.a; }
      else if (t.k === "cherry") { put(G.cream, mat.cream, t.x, 1.05, t.z, mesh).rotation.x = Math.PI / 2; put(G.cherry, mat.cherry, t.x, 1.6, t.z, mesh); put(G.stalk, mat.stalk, t.x + 0.2, 2.5, t.z, mesh).rotation.z = -0.4; }
      else { const s = put(G.sprinkle, mat.spr[t.c], t.x, 0.98, t.z, mesh); s.rotation.y = t.a; }
    }
    if (!round) return;
    const on = (p) => Math.abs(Math.hypot(p.x, p.y) - R0) < 0.05, pts = [];
    for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; if (!on(a) || !on(b) || Math.hypot(a.x + b.x, a.y + b.y) / 2 < R0 - 0.15) continue; const n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 0.45)); for (let j = 0; j < n; j++) pts.push({ x: a.x + ((b.x - a.x) * (j + 0.5)) / n, z: a.y + ((b.y - a.y) * (j + 0.5)) / n }); }
    if (!pts.length) return;
    const m = new THREE.InstancedMesh(G.crust, mat.crust, pts.length), d = new THREE.Object3D(); m.castShadow = true;
    pts.forEach((p, i) => { const k = 1 - 0.55 / R0, wob = 1 + Math.sin(i * 2.7 + p.x) * 0.12; d.position.set(p.x * k, 0.92, p.z * k); d.scale.set(0.55 * wob, 0.4 * wob, 0.55 * wob); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
    mesh.add(m);
  }

  /* the wheel that follows the finger */
  const cutter = new THREE.Group(); scene.add(cutter); cutter.visible = false;
  const wheel = new THREE.Group(); wheel.position.y = 1.1; cutter.add(wheel);
  put(cyl(1.1, 1.1, 0.09, 30), M(0xd8dde8, { metalness: 0.95, roughness: 0.15, envMapIntensity: 1 }), 0, 0, 0, wheel).rotation.x = Math.PI / 2; put(cyl(0.22, 0.22, 0.4, 14), M(0xe0ac46, { metalness: 0.9, roughness: 0.3 }), 0, 0, 0, wheel).rotation.x = Math.PI / 2;
  const neck = put(box(2, 0.18, 0.12), M(0xc8ccd8, { metalness: 0.9, roughness: 0.25 }), -0.85, 1.85, 0.18, cutter); neck.rotation.z = -0.65;
  const grip = put(cyl(0.34, 0.3, 2.2, 14), M(0xd8382a, { roughness: 0.25 }), -2.35, 2.9, 0.18, cutter); grip.rotation.z = 0.92;

  /* ingredients beside the round plate */
  const props = new THREE.Group(); scene.add(props);
  for (const [x, z] of [[-15.6, -3], [-14.2, -5.2], [-16.2, -6.4]]) { put(ball(1), M(0xd83a2a, { roughness: 0.2 }), x, 0.8, z, props).scale.y = 0.85; put(cyl(0.08, 0.14, 0.4, 6), mat.stalk, x, 1.75, z, props); for (let k = 0; k < 5; k++) { const l = put(ball(0.3), mat.basil, x + Math.cos(k * 1.26) * 0.3, 1.6, z + Math.sin(k * 1.26) * 0.3, props); l.scale.set(1.2, 0.2, 0.5); l.rotation.y = -k * 1.26; } }
  { const g = new THREE.Group(); g.position.set(15.6, 0.7, 4); g.rotation.y = 0.35; props.add(g); const wood = M(0xd8a868, { roughness: 0.6 }); put(cyl(0.7, 0.7, 6, 20), wood, 0, 0, 0, g).rotation.x = Math.PI / 2; for (const s of [-1, 1]) put(cyl(0.26, 0.3, 1.5, 12), M(0xa8723f), 0, 0, s * 3.7, g).rotation.x = Math.PI / 2; }
  { put(cyl(1.3, 1.7, 2.6, 16), M(0xe8d8b8, { roughness: 0.95 }), -15.4, 1.3, 7.5, props); put(cyl(0.9, 1.25, 0.5, 16), M(0xfffaf0, { roughness: 1 }), -15.4, 2.8, 7.5, props); for (let i = 0; i < 16; i++) { const f = put(ball(0.14), mat.cream, -14 + Math.sin(i * 7) * 1.2, 0.08, 8.6 + Math.cos(i * 5) * 1.4, props); f.scale.y = 0.3; } }
  { put(cyl(1.5, 1.2, 1.1, 24), M(0x2a7ad8, { roughness: 0.2 }), 15.4, 0.55, -4.6, props); for (let i = 0; i < 11; i++) { const c = put(ball(0.45), M(i % 3 ? 0xfff2d0 : 0x3a2a3a, { roughness: 0.25 }), 15.4 + Math.cos(i * 2.4) * (i % 4) * 0.3, 1.2, -4.6 + Math.sin(i * 2.4) * (i % 4) * 0.3, props); c.scale.y = 0.8; } }
  { put(cyl(0.6, 0.75, 3, 16), M(0x3f7a3a, { roughness: 0.08, envMapIntensity: 1 }), 15.8, 1.5, -8, props); put(cyl(0.22, 0.45, 1, 12), M(0x3f7a3a, { roughness: 0.08 }), 15.8, 3.4, -8, props); put(cyl(0.26, 0.26, 0.3, 10), M(0xe0ac46, { metalness: 0.8 }), 15.8, 4, -8, props); }

  return {
    dress, props,
    cut(a, b) { cutter.visible = !!a; if (!a) return; cutter.position.set(b.x, 0, b.y); cutter.rotation.y = -Math.atan2(b.y - a.y, b.x - a.x); wheel.rotation.z = -Math.hypot(b.x - a.x, b.y - a.y) / 1.1; }
  };
}
