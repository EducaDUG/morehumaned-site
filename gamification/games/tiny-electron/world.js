/* The giant circuit board around the track: chips, capacitors, coils, crystals, heat sinks, blinking lamps, pulses of light,
   dust in the air and a skyline of huge components. Decoration only; it keeps clear of the copper the player runs on.
   dress(THREE, world, nodes, edges, seed) returns update(time). */
export function dress(THREE, world, nodes, edges, seed) {
  let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const lin = (c) => new THREE.Color(c).convertSRGBToLinear(), mats = new Map(), live = [];
  const mat = (c, r = 0.55, m = 0.25, e = 0) => { const k = [c, r, m, e].join(); if (!mats.has(k)) { const x = new THREE.MeshStandardMaterial({ color: lin(c), roughness: r, metalness: m }); if (e) { x.emissive = lin(c); x.emissiveIntensity = e; } mats.set(k, x); } return mats.get(k); };
  const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
  const put = (geo, m, x, y, z, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; world.add(o); return o; };
  const box = (w, h, d, x, y, z, m, c) => put(new THREE.BoxGeometry(w, h, d), m, x, y, z, c);
  const cyl = (r, h, x, y, z, m, n = 20) => put(new THREE.CylinderGeometry(r, r, h, n), m, x, y, z);
  const clear = (x, z, gap) => edges.every((e) => { const dx = e.bx - e.ax, dz = e.bz - e.az, t = Math.max(0, Math.min(1, ((x - e.ax) * dx + (z - e.az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - e.ax - t * dx, z - e.az - t * dz) > gap; }) && nodes.every(([a, b]) => Math.hypot(x - a, z - b) > gap) && !(Math.abs(x - nodes[0][0]) < 2.2 && z > 6);
  const dot = tex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const glow = (col, size, x, y, z) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: lin(col), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); sp.scale.set(size, size, 1); sp.position.set(x, y, z); world.add(sp); return sp; };

  /* the printed board itself, wide enough to reach the horizon */
  const pcb = tex(1024, 1024, (c) => { c.fillStyle = "#06352c"; c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 130; i++) { let x = Math.floor(rnd() * 64) * 16, y = Math.floor(rnd() * 64) * 16; const n = 1 + Math.floor(rnd() * 4); c.strokeStyle = rnd() < 0.8 ? "#0e5444" : "#177a5c"; c.lineWidth = 3; for (let k = 0; k < n; k++) { c.beginPath(); c.moveTo(x, y); const L = 40 + rnd() * 120, d = Math.floor(rnd() * 8) * Math.PI / 4; x += Math.cos(d) * L; y += Math.sin(d) * L; c.lineTo(x, y); c.stroke(); } c.fillStyle = "#b9973f"; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.fillStyle = "#04221c"; c.beginPath(); c.arc(x, y, 2, 0, 7); c.fill(); }
    c.fillStyle = "rgba(225,240,235,.45)"; c.font = "bold 15px monospace"; for (let i = 0; i < 70; i++) c.fillText("RCUDQL"[Math.floor(rnd() * 6)] + Math.floor(rnd() * 90), rnd() * 990, rnd() * 1010);
    for (let i = 0; i < 220; i++) { c.fillStyle = "#c9ced4"; const x = rnd() * 1000, y = rnd() * 1000; c.fillRect(x, y, 5, 9); c.fillRect(x + 9, y, 5, 9); } });
  pcb.wrapS = pcb.wrapT = THREE.RepeatWrapping; pcb.repeat.set(4, 4);
  box(70, 0.6, 70, 0, -0.4, -6, new THREE.MeshStandardMaterial({ map: pcb, roughness: 0.5, metalness: 0.3 }), false);

  /* tiny surface parts, drawn in one go */
  const tiny = new THREE.InstancedMesh(new THREE.BoxGeometry(0.36, 0.14, 0.18), mat("#c9ced4", 0.3, 0.8), 260), body = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.16, 0.19), mat("#2a211c", 0.6, 0.1), 260), o = new THREE.Object3D(); let n = 0;
  for (let k = 0; k < 900 && n < 260; k++) { const x = (rnd() - 0.5) * 34, z = (rnd() - 0.5) * 40 - 3; if (!clear(x, z, 1.25)) continue; o.position.set(x, -0.03, z); o.rotation.y = rnd() < 0.5 ? 0 : Math.PI / 2; o.updateMatrix(); tiny.setMatrixAt(n, o.matrix); o.position.y = -0.015; o.updateMatrix(); body.setMatrixAt(n, o.matrix); n++; }
  tiny.count = body.count = n; world.add(tiny, body);

  const names = ["PLAY-LAB 8051", "OP·AMP 741", "555 TIMER", "MCU 32", "ROM 64K", "DRIVER L2"];
  const chip = (x, z) => { const w = 1.3 + rnd() * 1.3, d = 0.9 + rnd() * 0.9, name = names[Math.floor(rnd() * names.length)]; const top = new THREE.MeshStandardMaterial({ map: tex(256, 160, (c) => { c.fillStyle = "#171b22"; c.fillRect(0, 0, 256, 160); c.fillStyle = "#aeb8c4"; c.font = "bold 28px monospace"; c.textAlign = "center"; c.fillText(name, 128, 76); c.font = "20px monospace"; c.fillText("2026 NZ", 128, 108); c.beginPath(); c.arc(28, 130, 10, 0, 7); c.fill(); }), roughness: 0.45 }); const side = mat("#171b22", 0.5, 0.2); put(new THREE.BoxGeometry(w, 0.42, d), [side, side, top, side, side, side], x, 0.24, z); for (let p = 0; p < 6; p++) for (const q of [-1, 1]) box(0.1, 0.07, 0.26, x + (p - 2.5) * (w / 6.3), 0.05, z + q * (d / 2 + 0.1), mat("#d8dde4", 0.25, 0.9), false); };
  const capacitor = (x, z, h = 0.9 + rnd() * 1.1, r = 0.34 + rnd() * 0.2) => { const col = ["#2a4fae", "#1c1f26", "#6a2f8a", "#1f7a5a"][Math.floor(rnd() * 4)]; cyl(r, h, x, h / 2, z, mat(col, 0.3, 0.45)); cyl(r * 0.92, 0.07, x, h + 0.03, z, mat("#cfd5dc", 0.2, 0.95)); box(r * 1.3, 0.02, 0.05, x, h + 0.075, z, mat("#6b7280", 0.4, 0.8), false); box(r * 1.3, 0.02, 0.05, x, h + 0.075, z, mat("#6b7280", 0.4, 0.8), false).rotation.y = Math.PI / 2; box(0.14, h * 0.92, 0.04, x, h / 2, z + r, mat("#e8ecf2", 0.5, 0.1), false); };
  const coil = (x, z) => { const core = put(new THREE.TorusGeometry(0.55, 0.2, 12, 30), mat("#2b2f36", 0.8, 0.1), x, 0.22, z); core.rotation.x = Math.PI / 2; for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283, t = put(new THREE.TorusGeometry(0.23, 0.045, 8, 16), mat("#d07a3a", 0.25, 0.9), x + Math.cos(a) * 0.55, 0.22, z + Math.sin(a) * 0.55, false); t.rotation.y = -a; } };
  const crystal = (x, z) => { const m = put(new THREE.CylinderGeometry(0.4, 0.4, 0.55, 24), mat("#dfe4ea", 0.18, 0.95), x, 0.3, z); m.scale.x = 1.9; };
  const sink = (x, z) => { box(1.6, 0.2, 1.2, x, 0.12, z, mat("#232830", 0.4, 0.7)); for (let i = 0; i < 7; i++) box(0.09, 0.85, 1.2, x - 0.72 + i * 0.24, 0.62, z, mat("#8c96a3", 0.3, 0.85)); };
  const lamp = (x, z) => { const col = ["#3dff8a", "#ff5d6c", "#59c8ff", "#ffd23f"][Math.floor(rnd() * 4)]; box(0.3, 0.1, 0.2, x, 0.03, z, mat("#d8dde4", 0.3, 0.8), false); put(new THREE.SphereGeometry(0.11, 12, 8), mat(col, 0.2, 0, 1.2), x, 0.14, z, false); const g = glow(col, 0.9, x, 0.2, z), ph = rnd() * 6; live.push((t) => (g.material.opacity = 0.35 + 0.3 * Math.sin(t * 1.6 + ph))); };
  const header = (x, z) => { box(2.2, 0.3, 0.45, x, 0.14, z, mat("#14171d", 0.6, 0.1)); for (let i = 0; i < 8; i++) box(0.08, 0.6, 0.08, x - 0.94 + i * 0.27, 0.55, z, mat("#e0b84a", 0.25, 0.95), false); };

  const kinds = [chip, chip, capacitor, capacitor, capacitor, coil, crystal, sink, header, lamp, lamp, lamp], placed = [];
  for (let k = 0; k < 1400 && placed.length < 74; k++) { const x = (rnd() - 0.5) * 30, z = (rnd() - 0.5) * 36 - 3; if (!clear(x, z, 2.1) || placed.some(([a, b]) => Math.hypot(a - x, b - z) < 2.1)) continue; kinds[placed.length % kinds.length](x, z); placed.push([x, z]); }

  /* the skyline: towers of components far away, with lit windows */
  for (let i = 0; i < 46; i++) { const a = (i / 46) * 6.283, r = 25 + rnd() * 9, x = Math.cos(a) * r, z = -5 + Math.sin(a) * r * 1.1; if (z > 12) continue; const h = 2.5 + rnd() * 7; if (rnd() < 0.5) { capacitor(x, z, h, 0.9 + rnd() * 1.1); glow("#59e0ff", 1.6, x, h + 0.5, z); } else { box(1.8 + rnd() * 2.2, h, 1.8, x, h / 2, z, mat("#0e1620", 0.6, 0.4), false); for (let w = 0; w < h - 0.8; w += 0.7) box(1.2, 0.09, 0.05, x, 0.6 + w, z + 0.93, mat(rnd() < 0.5 ? "#59e0ff" : "#ffd23f", 0.4, 0, 0.9), false); } }

  /* pulses of light racing along the far traces */
  for (let i = 0; i < 26; i++) { const alongX = rnd() < 0.5, lane = (rnd() - 0.5) * 30, speed = (3 + rnd() * 6) * (rnd() < 0.5 ? -1 : 1), off = rnd() * 40, g = glow(rnd() < 0.7 ? "#4fe9ff" : "#ffd23f", 0.55, 0, 0.05, 0); live.push((t) => { const p = ((((t * speed + off) % 40) + 40) % 40) - 20; g.position.set(alongX ? p : lane, 0.02, alongX ? lane - 4 : p - 3); g.visible = clear(g.position.x, g.position.z, 1); }); }

  /* dust motes and a night sky */
  const P = new Float32Array(420 * 3); for (let i = 0; i < 420; i++) P.set([(rnd() - 0.5) * 36, 0.4 + rnd() * 9, (rnd() - 0.5) * 42 - 4], i * 3); const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(P, 3)); const motes = new THREE.Points(pg, new THREE.PointsMaterial({ map: dot, color: lin("#8fe9ff"), size: 0.16, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); world.add(motes); live.push((t) => (motes.position.y = Math.sin(t * 0.4) * 0.3));
  const sky = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, map: tex(8, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#02040c"); g.addColorStop(0.34, "#0b1c3d"); g.addColorStop(0.48, "#146a72"); g.addColorStop(0.52, "#092b33"); g.addColorStop(1, "#092b33"); c.fillStyle = g; c.fillRect(0, 0, 8, 256); }) })); world.add(sky);
  return (t) => live.forEach((f) => f(t));
}
