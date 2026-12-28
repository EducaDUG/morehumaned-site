/* The playable parts of Honey Keeper.
   flight: you ARE a forager bee in a bee-sized meadow. Sip flowers, carry pollen home, turn blossom into apples, dodge wasps and spray.
   The meadow is the same valley as the map, so where you put your hives decides how far you have to fly.
   stick: one finger steers (bee and truck). zoom: pinch, mouse wheel or the + and - buttons, in every stage. */
import { PADS, ORCHARD } from "./sim.js?v=4";

const K3 = 3.4, CAP = 6, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function controls(S3, host) {
  const state = { x: 0, y: 0, held: false, zoom: 1, pinch: false };
  const ring = document.createElement("div"), knob = document.createElement("i"); ring.className = "hk-stick"; ring.append(knob); ring.hidden = true; host.append(ring);
  const z = document.createElement("div"); z.className = "hk-zoom"; z.innerHTML = `<button type="button" class="hit" aria-label="Zoom in">＋</button><button type="button" class="hit" aria-label="Zoom out">－</button>`; host.append(z);
  const setZoom = (v) => (state.zoom = clamp(v, 0.45, 2.3));
  const [zi, zo] = z.querySelectorAll("button"); zi.onclick = () => setZoom(state.zoom / 1.3); zo.onclick = () => setZoom(state.zoom * 1.3);
  const pts = new Map(); let id = null, ox = 0, oy = 0, span = 0;
  const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  const release = () => { id = null; state.held = false; state.x = state.y = 0; ring.hidden = true; };
  S3.el.addEventListener("pointerdown", (e) => {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) { release(); state.pinch = true; span = dist(); return; }
    if (!state.steer || pts.size > 1) return; id = e.pointerId; ox = e.clientX; oy = e.clientY; state.held = true;
    const r = host.getBoundingClientRect(); ring.style.left = ox - r.left + "px"; ring.style.top = oy - r.top + "px"; knob.style.transform = ""; ring.hidden = false;
  });
  addEventListener("pointermove", (e) => {
    const p = pts.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY;
    if (pts.size === 2 && state.pinch) { const d = dist(); if (d > 10 && span > 10) setZoom((state.zoom * span) / d); span = d; return; }
    if (e.pointerId !== id) return; const dx = (e.clientX - ox) / 56, dy = (e.clientY - oy) / 56, l = Math.max(1, Math.hypot(dx, dy)); state.x = dx / l; state.y = dy / l; knob.style.transform = `translate(${state.x * 34}px,${state.y * 34}px)`;
  });
  const up = (e) => { pts.delete(e.pointerId); if (e.pointerId === id) release(); if (!pts.size) state.pinch = false; };
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  S3.el.addEventListener("wheel", (e) => { e.preventDefault(); setZoom(state.zoom * (e.deltaY > 0 ? 1.12 : 0.89)); }, { passive: false });
  const down = {}; addEventListener("keydown", (e) => { down[e.key.toLowerCase()] = 1; if (state.steer && (e.key.startsWith("Arrow") || e.key === " ")) e.preventDefault(); }); addEventListener("keyup", (e) => (down[e.key.toLowerCase()] = 0));
  state.axis = () => { const kx = (down.arrowright || down.d ? 1 : 0) - (down.arrowleft || down.a ? 1 : 0), ky = (down.arrowdown || down.s ? 1 : 0) - (down.arrowup || down.w ? 1 : 0); return kx || ky ? [kx, ky, true] : [state.x, state.y, state.held && (Math.abs(state.x) > 0.08 || Math.abs(state.y) > 0.08)]; };
  state.boostKey = () => !!down[" "];
  state.setSteer = (on) => { state.steer = on; if (!on) release(); };
  return state;
}

/* grass tufts, dirt roads, fences, sheep, woods and a windmill so the valley is a place, not a green sheet */
export function dress(S3, K) {
  const { THREE, scene } = S3, o = new THREE.Object3D(), c = new THREE.Color();
  const tufts = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 0.9, 4), new THREE.MeshStandardMaterial({ roughness: 1 }), 1500);
  for (let i = 0; i < 1500; i++) { o.position.set((K.rnd() - 0.5) * 120, 0.35, (K.rnd() - 0.62) * 110); o.scale.setScalar(0.5 + K.rnd()); o.rotation.y = K.rnd() * 6; o.updateMatrix(); tufts.setMatrixAt(i, o.matrix); tufts.setColorAt(i, c.set(K.pick([0x4f9a3a, 0x6ab844, 0x3f8a34, 0x86c850]))); }
  scene.add(tufts);
  const road = S3.mat(0xc8a468, { roughness: 1 });
  for (const p of PADS) { const dx = p.x - 8, dz = p.z - 8, len = Math.hypot(dx, dz); if (len < 9) continue; const m = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, len), road); m.position.set(8 + dx / 2, 0.02, 8 + dz / 2); m.rotation.y = Math.atan2(dx, dz); m.receiveShadow = true; scene.add(m); }
  const wood = K.woodMat(0x9a7248);
  for (let x = -46; x <= 46; x += 3.2) { K.mesh(new THREE.BoxGeometry(0.3, 1.6, 0.3), wood, x, 0.8, 27, scene); K.mesh(new THREE.BoxGeometry(3.2, 0.16, 0.12), wood, x + 1.6, 1.2, 27, scene); }
  for (const [x, z] of [[14, -30], [18, -27], [12, -25], [34, -4], [38, -8], [-44, -2]]) { const g = new THREE.Group(); K.mesh(new THREE.SphereGeometry(0.9, 10, 8), S3.mat(0xfffaf0), 0, 1.1, 0, g).scale.set(1.3, 0.9, 0.9); K.mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), S3.mat(0x2a241e), 1.3, 1.4, 0, g); for (const [a, b] of [[-0.6, -0.35], [0.6, -0.35], [-0.6, 0.35], [0.6, 0.35]]) K.mesh(new THREE.BoxGeometry(0.18, 0.7, 0.18), S3.mat(0x2a241e), a, 0.35, b, g); g.position.set(x, 0, z); g.rotation.y = K.rnd() * 6; scene.add(g); }
  for (let i = 0; i < 26; i++) { const t = K.tree(); t.userData.blossom.forEach((b) => (b.visible = false)); const side = i % 2 ? 1 : -1; t.position.set(side * (48 + K.rnd() * 14), 0, -50 + (i >> 1) * 6.4 + K.rnd() * 4); t.scale.setScalar(1.2 + K.rnd() * 0.8); scene.add(t); }
  const mill = new THREE.Group(); K.mesh(new THREE.CylinderGeometry(0.35, 0.7, 12, 8), S3.mat(0xb0b8c0), 0, 6, 0, mill); const sails = new THREE.Group(); sails.position.set(0, 12, 0.6); for (let i = 0; i < 6; i++) { const p = new THREE.Group(); p.rotation.z = (i / 6) * TAU; K.mesh(new THREE.BoxGeometry(0.9, 4, 0.1), S3.mat(0xe8ecf0), 0, 2.4, 0, p); sails.add(p); } mill.add(sails); mill.position.set(24, 0, -34); scene.add(mill);
  return { tick(dt) { sails.rotation.z += dt * 1.2; } };
}

export function createFlight(S3, K, G, ctl) {
  const { THREE } = S3, V = THREE.Vector3, rnd = Math.random, o = new THREE.Object3D(), col = new THREE.Color();
  let W = null, F = null;

  function meadow() {
    const root = new THREE.Group(), flowers = [], trees = [], crowns = [];
    const ground = new THREE.Mesh(new THREE.CircleGeometry(420, 64), new THREE.MeshStandardMaterial({ color: 0x2f7a26, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; root.add(ground);
    const grass = new THREE.InstancedMesh(new THREE.ConeGeometry(0.24, 1.5, 4), new THREE.MeshStandardMaterial({ roughness: 1 }), 3200);
    for (let i = 0; i < 3200; i++) { o.position.set((rnd() - 0.5) * 340, 0.9, rnd() * 270 - 185); o.scale.setScalar(0.5 + rnd()); o.rotation.set((rnd() - 0.5) * 0.4, rnd() * 6, (rnd() - 0.5) * 0.4); o.updateMatrix(); grass.setMatrixAt(i, o.matrix); grass.setColorAt(i, col.set(K.pick([0x2f7224, 0x4f9a30, 0x1f601c, 0x62a838]))); }
    root.add(grass);
    const COLS = { yard: [0xffd23a, 0xffffff, 0xff8a3a], orchard: [0xffffff, 0xffd23a], meadow: [0xff5a8a, 0xffd23a, 0xa878ff, 0x4aa8ff, 0xffffff], crop: [0xf6d81a], bare: [0xe8c060], hedge: [0xffffff, 0xff98c0, 0xa878ff] };
    for (const p of PADS) { const n = Math.round(8 + p.flower * 24); for (let i = 0; i < n; i++) { const a = rnd() * TAU, r = 9 + rnd() * 20; flowers.push({ p: new V(p.x * K3 + Math.cos(a) * r, 2.2 + rnd() * 3.4, p.z * K3 + Math.sin(a) * r), c: K.pick(COLS[p.id]), pad: p.id, ready: 0 }); } }
    for (let i = 0; i < 70; i++) flowers.push({ p: new V((rnd() - 0.5) * 260, 1.6 + rnd() * 2, rnd() * 210 - 150), c: K.pick([0xffd23a, 0xffffff, 0xff98c0]), pad: "wild", ready: 0 });
    /* every flower is drawn from three shared shapes */
    const n = flowers.length, stems = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.2, 1, 6), S3.mat(0x3a8a34), n), petals = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ roughness: 0.5 }), n * 7), hearts = new THREE.InstancedMesh(new THREE.SphereGeometry(0.75, 12, 9), new THREE.MeshStandardMaterial({ roughness: 0.5, emissive: 0x442200 }), n);
    const paint = (i, open) => { const f = flowers[i], s = open ? 1.45 : 0.75; o.rotation.set(0, 0, 0);
      o.position.copy(f.p); o.position.y += 0.15; o.scale.set(s, s * 0.6, s); o.updateMatrix(); hearts.setMatrixAt(i, o.matrix); hearts.setColorAt(i, col.set(open ? 0xffa818 : 0x8a6a2a));
      for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU; o.position.set(f.p.x + Math.cos(a) * 1.15 * s, f.p.y, f.p.z + Math.sin(a) * 1.15 * s); o.rotation.set(0, -a, 0.22); o.scale.set(1.05 * s, 0.14, 0.55 * s); o.updateMatrix(); petals.setMatrixAt(i * 7 + k, o.matrix); petals.setColorAt(i * 7 + k, col.set(f.c)); }
      hearts.instanceMatrix.needsUpdate = petals.instanceMatrix.needsUpdate = true; hearts.instanceColor && (hearts.instanceColor.needsUpdate = true); petals.instanceColor && (petals.instanceColor.needsUpdate = true); };
    flowers.forEach((f, i) => { o.rotation.set(0, 0, 0); o.position.set(f.p.x, f.p.y / 2, f.p.z); o.scale.set(1, f.p.y, 1); o.updateMatrix(); stems.setMatrixAt(i, o.matrix); paint(i, true); });
    [stems, petals, hearts].forEach((m) => { m.frustumCulled = false; root.add(m); }); grass.frustumCulled = false;
    /* the orchard: big apple trees with blossoms you can reach */
    for (let i = 0; i < 9; i++) { const t = K.tree(), x = ORCHARD.x * K3 + ((i % 3) - 1) * 17 + (rnd() - 0.5) * 4, z = ORCHARD.z * K3 + (Math.floor(i / 3) - 1) * 17; t.position.set(x, 0, z); t.scale.setScalar(3.1); t.userData.blossom.forEach((b) => (b.visible = true)); root.add(t); crowns.push({ t, x, z });
      for (let k = 0; k < 2; k++) { const a = rnd() * TAU, b = new THREE.Group(), at = new V(x + Math.cos(a) * 8.4, 8 + rnd() * 5, z + Math.sin(a) * 8.4);
        for (let j = 0; j < 5; j++) { const q = (j / 5) * TAU, m = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 8), S3.mat(0xffc0d8, { emissive: 0xff6aa0, emissiveIntensity: 0.35 })); m.position.set(Math.cos(q) * 0.85, 0, Math.sin(q) * 0.85); m.scale.set(1, 0.35, 1); b.add(m); }
        b.add(new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), S3.mat(0xffd23a, { emissive: 0xffa000, emissiveIntensity: 0.5 })));
        const apple = new THREE.Mesh(new THREE.SphereGeometry(1.25, 16, 12), S3.mat(0xe0262a, { roughness: 0.25, emissive: 0x500000 })); apple.visible = false; const shine = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), S3.mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.6 })); shine.position.set(-0.55, 0.6, 0.85); apple.add(shine);
        b.position.copy(at); apple.position.copy(at); root.add(b, apple); trees.push({ p: at, bud: b, apple, done: false }); } }
    /* hills, clouds, a stream and the sprayed field */
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, r = 250 + rnd() * 60, h = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), S3.mat(K.pick([0x4a9444, 0x5aa850, 0x3f8448]), { roughness: 1 })); h.position.set(Math.cos(a) * r, -4, Math.sin(a) * r - 40); h.scale.set(40 + rnd() * 40, 22 + rnd() * 34, 40); root.add(h); }
    const clouds = []; for (let i = 0; i < 12; i++) { const g = new THREE.Group(); for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(6 + rnd() * 5, 10, 8), S3.mat(0xffffff, { emissive: 0x8899aa, emissiveIntensity: 0.35 })); m.position.set(k * 7 - 10, rnd() * 3, rnd() * 4); m.scale.y = 0.6; g.add(m); } g.position.set((rnd() - 0.5) * 420, 60 + rnd() * 30, -rnd() * 300 + 60); root.add(g); clouds.push(g); }
    const stream = new THREE.Mesh(new THREE.PlaneGeometry(130, 14), S3.mat(0x3aa0e8, { roughness: 0.1, metalness: 0.3 })); stream.rotation.x = -Math.PI / 2; stream.position.set(-34 * K3, 0.1, 22 * K3); root.add(stream);
    const crop = PADS.find((p) => p.id === "crop"), mist = new THREE.Group(); for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(2.5 + rnd() * 3, 8, 6), new THREE.MeshBasicMaterial({ color: 0xa8d820, transparent: true, opacity: 0.16, depthWrite: false })); m.position.set(crop.x * K3 + (rnd() - 0.5) * 60, 2 + rnd() * 8, crop.z * K3 + (rnd() - 0.5) * 50); mist.add(m); } root.add(mist);
    return { root, flowers, trees, crowns, paint, mist, clouds, crop };
  }

  /* golden pops when something good happens */
  function burst(at, color, n = 14) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 5), new THREE.MeshBasicMaterial({ color })); m.position.copy(at); F.root.add(m); F.bits.push({ m, v: new V((rnd() - 0.5) * 14, rnd() * 12, (rnd() - 0.5) * 14), t: 0.8 }); } }

  function wasp() { const g = new THREE.Group(); const part = (r, c, z, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), S3.mat(c, { roughness: 0.3 })); m.position.z = z; m.scale.z = sz; g.add(m); return m; };
    part(1.05, 0x1a1410, -1.3, 1.6); for (const z of [-2, -1.2, -0.5]) part(1.07, 0xf8d010, z, 0.22); part(0.75, 0x2a1a10, 0.4); part(0.65, 0xf8d010, 1.3); for (const e of [-1, 1]) { const eye = part(0.24, 0xe02020, 1.7); eye.position.x = e * 0.4; const w = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, side: THREE.DoubleSide })); w.position.set(e * 1.3, 0.9, 0); g.add(w); (g.userData.w = g.userData.w || []).push(w); } return g; }

  /* cfg: { hives: [pad ids], orchard, spray, secs, wasps }. done({ pollen, apples, goal, stings }) */
  function start(cfg, done) {
    stop();
    if (!W) W = meadow();
    const root = new THREE.Group(); root.add(W.root);
    const hidden = S3.scene.children.filter((c) => !c.isLight && c !== S3.sun.target && c.visible); hidden.forEach((c) => (c.visible = false)); S3.scene.add(root);
    W.flowers.forEach((f, i) => { if (f.ready) W.paint(i, true); f.ready = 0; }); W.trees.forEach((t) => { t.done = false; t.bud.visible = cfg.orchard; t.apple.visible = false; }); W.mist.visible = !!cfg.spray;
    const hives = [], count = {};
    cfg.hives.forEach((id) => { const p = PADS.find((x) => x.id === id), i = (count[id] = (count[id] || 0) + 1) - 1, h = K.hive([0x8fc27a, 0x6ab0e8, 0xc9a8e8, 0xf0e07a][i % 4]); h.scale.setScalar(2.6); h.position.set(p.x * K3 + (i - 1) * 7.5, 0, p.z * K3); root.add(h); hives.push(h); });
    hives.forEach((h) => { const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2.2, 46, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })); beam.position.set(h.position.x, 23, h.position.z); root.add(beam); });
    const bee = K.bee(4.2); const balls = [-1, 1].map((e) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), S3.mat(0xffc400, { emissive: 0xff9000, emissiveIntensity: 0.5 })); m.position.set(e * 1.3, -0.75, -0.6); bee.add(m); return m; }); root.add(bee);
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.9, 10), new THREE.MeshBasicMaterial({ color: 0xffd23a })); root.add(arrow);
    const home = hives[0].position;
    bee.position.set(home.x, 5, home.z + 8);
    const first = cfg.orchard && cfg.hives.includes("orchard") ? W.trees[0].p : new V(home.x + 20, 0, home.z - 40);
    const wasps = [...Array(cfg.wasps || 0)].map((_, i) => { const g = wasp(); const hx = home.x + (i ? 55 : -50), hz = home.z - 50 - i * 30; g.position.set(hx, 7, hz); root.add(g); return { g, hx, hz, rest: 3 }; });
    const sw = K.swarm(40); root.add(sw);
    F = { cfg, done, root, hidden, bee, balls, arrow, hives, wasps, sw, recruits: 0, bits: [], heading: Math.atan2(first.x - home.x, first.z - home.z), y: 5, load: 0, pollen: 0, apples: 0, stings: 0, t: 0, sip: null, dash: 1, safe: 2, last: null, fog: S3.scene.fog, sun: S3.sun.position.clone(), snap: true, goal: Math.round(cfg.secs * 0.45), msg: "", msgT: 0 };
    F.lum = [S3.hemi.intensity, S3.sun.intensity]; S3.hemi.intensity = 0.6; S3.sun.intensity = 0.9; F.bg = S3.scene.background; S3.scene.background = new THREE.Color(0x7cc4f4); S3.scene.fog = new THREE.Fog(0x9ad4f8, 110, 380); ctl.setSteer(true); ctl.zoom = 1;
  }

  function stop() {
    if (!F) return; ctl.setSteer(false); S3.scene.remove(F.root); F.hidden.forEach((c) => (c.visible = true)); S3.scene.fog = F.fog; S3.scene.background = F.bg; [S3.hemi.intensity, S3.sun.intensity] = F.lum; S3.sun.position.copy(F.sun); S3.sun.target.position.set(0, 0, 0); F = null;
  }
  const say = (m, s = 2) => { F.msg = m; F.msgT = F.t + s; };

  function tick(dt, boost, T) {
    if (!F) return; const b = F.bee.position; F.t += dt;
    const near = (list, ok) => { let best = null, d = 1e9; for (const q of list) { if (!ok(q)) continue; const p = q.p || q.position, dd = Math.hypot(p.x - b.x, p.z - b.z); if (dd < d) (d = dd), (best = q); } return [best, d]; };
    const full = F.load >= CAP;
    const [hive, hd] = near(F.hives, () => true), [bloom, bd] = near(W.trees, (t) => F.cfg.orchard && !t.done), [fl, fd] = near(W.flowers, (f) => f.ready <= F.t && f.pad !== "wild"), [wild, wd] = near(W.flowers, (f) => f.ready <= F.t && f.pad === "wild");
    let tgt = null, td = 1e9, kind = "";
    if (full) (tgt = hive.position.clone().setY(5)), (td = hd), (kind = "hive");
    else { const c = [[fl, fd, "flower"], [wild, wd, "flower"], [bloom, bd - (F.load ? 6 : 0), "bloom"]].filter((q) => q[0]).sort((p, q) => p[1] - q[1])[0]; if (c) (tgt = c[0].p), (td = Math.max(0, c[1])), (kind = c[2]); if (F.load >= 3 && hd < 14) (tgt = hive.position.clone().setY(5)), (td = hd), (kind = "hive"); }
    /* steering: the finger turns and climbs. Hands off, the bee lines itself up with what is just ahead */
    const [ax, ay, steering] = ctl.axis(); const dash = (boost || ctl.boostKey()) && F.dash > 0.02 && !F.sip; F.dash = clamp(F.dash + dt * (dash ? -0.45 : 0.22), 0, 1);
    if (steering) { F.heading -= ax * 2.5 * dt; F.y = clamp(F.y - ay * 12 * dt, 2.4, 24); }
    const to = tgt ? Math.atan2(tgt.x - b.x, tgt.z - b.z) : F.heading, off = Math.atan2(Math.sin(to - F.heading), Math.cos(to - F.heading));
    if (tgt && !steering && td < 30 && (Math.abs(off) < 1.5 || td < 12)) F.heading += clamp(off, -2.6 * dt, 2.6 * dt);
    if (tgt && td < 18 && Math.abs(ay) < 0.35) F.y += (tgt.y + 1.1 - F.y) * Math.min(1, dt * (td < 8 ? 4 : 1.6));
    let speed = dash ? 36 : 18; const inSpray = F.cfg.spray && Math.abs(b.x - W.crop.x * K3) < 32 && Math.abs(b.z - W.crop.z * K3) < 28 && b.y < 12; if (inSpray) speed = 9;
    const canSip = tgt && kind !== "hive" && td < 3.4 && Math.abs(b.y - tgt.y) < 4;
    if (canSip && !F.sip) F.sip = { kind, what: kind === "bloom" ? bloom : fl && fl.p === tgt ? fl : wild, t: 0 };
    if (F.sip) { const p = F.sip.what.p; speed = 0; F.sip.t += dt; b.x += (p.x - b.x) * Math.min(1, dt * 9); b.z += (p.z - b.z) * Math.min(1, dt * 9); F.y += (p.y + 1 - F.y) * Math.min(1, dt * 9); if (F.sip.t > 0.4) collect(); }
    b.x = clamp(b.x + Math.sin(F.heading) * speed * dt, -150, 150); b.z = clamp(b.z + Math.cos(F.heading) * speed * dt, -165, 90); b.y = F.y + Math.sin(F.t * 7) * 0.18;
    if (Math.abs(b.x) >= 150 || b.z <= -165 || b.z >= 90) F.heading += dt * 2.4;
    if (b.y > 5 && b.y < 19) for (const c of W.crowns) { const dx = b.x - c.x, dz = b.z - c.z, d = Math.hypot(dx, dz); if (d < 7.4 && d > 0.01) { b.x = c.x + (dx / d) * 7.4; b.z = c.z + (dz / d) * 7.4; } }
    F.bee.rotation.set(steering ? ay * 0.3 : F.sip ? 0.5 : 0, F.heading, steering ? ax * 0.45 : 0, "YXZ");
    F.bee.userData.wings.forEach((w, i) => (w.rotation.x = Math.sin(F.t * 60 + (i % 2)) * 0.7));
    const k = 0.35 + (F.load / CAP) * 2.3; F.balls.forEach((m) => { m.visible = F.load > 0; m.scale.setScalar(k); });
    if (kind === "hive" && hd < 5 && b.y < 12 && F.load) unload(T);
    if (inSpray && F.t > F.safe) { F.safe = F.t + 2.5; if (F.load) F.load--; say(T("fSpray")); G.sfx.play("thud"); G.fact(["Spray harms bees", "El veneno daña a las abejas"], "fspray"); }
    for (const w of F.wasps) { const p = w.g.position, dx = b.x - p.x, dz = b.z - p.z, d = Math.hypot(dx, dz); w.rest -= dt; const chase = d < 28 && w.rest <= 0; const gx = chase ? b.x : w.hx + Math.sin(F.t * 0.5 + w.hz) * 14, gz = chase ? b.z : w.hz + Math.cos(F.t * 0.5 + w.hx) * 14, ex = gx - p.x, ez = gz - p.z, l = Math.hypot(ex, ez) || 1, v = chase ? 14.5 : 8; p.x += (ex / l) * v * dt; p.z += (ez / l) * v * dt; p.y += ((chase ? b.y : 7) - p.y) * Math.min(1, dt * 2); w.g.rotation.y = Math.atan2(ex, ez); w.g.userData.w.forEach((m, i) => (m.rotation.z = Math.sin(F.t * 50 + i) * 0.5));
      if (chase) say(T("fWasp"), 0.3); if (d < 2.6 && Math.abs(p.y - b.y) < 2.5 && F.t > F.safe) { F.safe = F.t + 3; w.rest = 7; F.stings++; F.load = Math.floor(F.load / 2); burst(b, 0xff5040, 10); G.sfx.play("thud"); say(T("fOuch")); G.fact(["Wasps hunt bees", "Las avispas cazan abejas"], "wasp"); } }
    /* the arrow over your head shows the way */
    if (tgt && td > 6 && !F.sip) { arrow(tgt, b, kind); } else F.arrow.visible = false;
    for (const t of W.trees) if (t.bud.visible) t.bud.rotation.y += dt * 0.8;
    W.clouds.forEach((c) => { c.position.x += dt * 1.5; if (c.position.x > 230) c.position.x = -230; });
    F.bits = F.bits.filter((q) => { q.t -= dt; q.v.y -= 22 * dt; q.m.position.addScaledVector(q.v, dt); if (q.t <= 0) F.root.remove(q.m); return q.t > 0; });
    F.sw.userData.tick(dt, F.t);
    const zm = ctl.zoom, fx = Math.sin(F.heading), fz = Math.cos(F.heading), cam = new V(b.x - fx * 11 * zm, Math.max(1.8, b.y + 6.4 * zm), b.z - fz * 12 * zm);
    if (F.snap) { S3.camera.position.copy(cam); F.snap = false; } else S3.camera.position.lerp(cam, 1 - Math.exp(-6 * dt));
    for (const c of W.crowns) { const p = S3.camera.position, hide = Math.hypot(p.x - c.x, p.z - c.z) < 13 || Math.hypot((p.x + b.x) / 2 - c.x, (p.z + b.z) / 2 - c.z) < 7.5; c.t.userData.crown.forEach((m) => (m.visible = !hide)); c.t.userData.blossom.forEach((m) => (m.visible = !hide)); }
    for (const h of F.hives) h.visible = Math.hypot(S3.camera.position.x - h.position.x, S3.camera.position.z - h.position.z) > 9;
    S3.camera.lookAt(b.x + fx * 8, b.y + 0.4, b.z + fz * 8);
    S3.sun.position.set(b.x + 12, 34, b.z + 10); S3.sun.target.position.set(b.x, 0, b.z);
    if (F.t >= F.cfg.secs) { const res = { pollen: F.pollen + (F.load >= 1 ? F.load : 0), apples: F.apples, goal: F.goal, stings: F.stings }, fin = F.done; stop(); fin(res); }
  }
  function arrow(tgt, b, kind) { const dx = tgt.x - b.x, dz = tgt.z - b.z, l = Math.hypot(dx, dz) || 1; F.arrow.visible = true; F.arrow.material.color.set(kind === "hive" ? 0xffd23a : kind === "bloom" ? 0xff6aa0 : 0xffffff); F.arrow.position.set(b.x + (dx / l) * 4.2, b.y + 2.2, b.z + (dz / l) * 4.2); F.arrow.rotation.set(Math.PI / 2, 0, -Math.atan2(dx, dz)); }
  function collect() {
    const { kind, what } = F.sip; F.sip = null;
    if (kind === "bloom") { what.done = true; if (F.load) { what.bud.visible = false; what.apple.visible = true; F.apples++; burst(what.p, 0xff4a4a, 18); G.sfx.play("levelup"); say("\uD83C\uDF4E +1"); G.fact(["Pollen makes the apple grow", "El polen hace crecer la manzana"], "fapple"); } else { what.done = false; G.fact(["First collect some pollen", "Primero recoge polen"], "fneed"); say("\uD83C\uDF3C"); }
      F.load = Math.min(CAP, F.load + 1); }
    else { const i = W.flowers.indexOf(what); what.ready = F.t + 16; W.paint(i, false); F.load = Math.min(CAP, F.load + 1); F.last = what; burst(what.p, 0xffd23a, 8); G.sfx.play("coin"); G.fact(["Pollen sticks to hairy legs", "El polen se pega a las patas"], "fpollen"); }
  }
  function unload(T) {
    const n = F.load; F.pollen += n; F.load = 0; const h = F.hives.reduce((p, q) => (q.position.distanceTo(F.bee.position) < p.position.distanceTo(F.bee.position) ? q : p)); burst(h.position.clone().setY(7), 0xffb000, 24); G.sfx.play("win"); say(`\uD83C\uDF6F +${n}`);
    if (n >= 3 && F.last && F.recruits < 40) { for (let k = 0; k < 6 && F.recruits < 40; k++, F.recruits++) F.sw.userData.set(F.recruits, h.position.clone().setY(3), F.last.p.clone().setY(2)); F.pollen += 1; say(T("fDance")); G.fact(["A dance tells sisters where", "Una danza dice dónde hay flores"], "fdance"); }
  }
  return { start, stop, tick, get state() { return F; }, CAP };
}
