/* Models and dressing for Outback Pizza: the motorbike and its cowboy rider, the road, the old petrol station, the Wild West pizzeria,
   homesteads, pizzas cut into real slices, cardboard boxes, tumbleweeds and dust. Everything is built from shapes, textures and light. */
import { FLAVOURS } from "./sim.js?v=1";

export function kit(S) {
  const { THREE } = S, M = S.mat, TAU = Math.PI * 2;
  let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), pick = (a) => a[Math.floor(rnd() * a.length)];
  const emis = (c, k = 1) => M(c, { emissive: c, emissiveIntensity: k });
  const wood = (c = 0x8a5a30) => M(c, { roughness: 0.95 });
  const mesh = (geo, mat, x = 0, y = 0, z = 0, p) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p && p.add(m); return m; };
  const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
  const grain = (a, b) => tex(128, 128, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.strokeStyle = b; for (let i = 0; i < 26; i++) { x.globalAlpha = 0.22; x.lineWidth = 1 + rnd() * 2; const yy = rnd() * h; x.beginPath(); x.moveTo(0, yy); x.lineTo(w, yy + (rnd() - 0.5) * 6); x.stroke(); } });
  const planks = (a = "#9b6a3c", b = "#5a3a1c", rep = [2, 2]) => { const t = grain(a, b); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); };
  const sign = (text, o = {}) => S.label(text, { bg: "rgba(60,30,12,.94)", color: "#ffd98a", ...o });

  /* ---------------- the bike and its rider ---------------- */
  function bike() {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const wheels = [];
    const wheel = (z) => { const w = new THREE.Group(); w.position.set(0, 0.62, z); body.add(w); const tyre = mesh(new THREE.TorusGeometry(0.58, 0.17, 10, 22), M(0x16171a, { roughness: 1 }), 0, 0, 0, w); tyre.rotation.y = Math.PI / 2;
      mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 18), M(0xcfd3d8, { metalness: 0.7, roughness: 0.3 }), 0, 0, 0, w).rotation.z = Math.PI / 2;
      for (let k = 0; k < 6; k++) { const sp = mesh(new THREE.BoxGeometry(0.03, 0.9, 0.03), M(0xdfe3e8, { metalness: 0.8 }), 0, 0, 0, w); sp.rotation.x = k * 0.52; } wheels.push(w); return w; };
    wheel(-1.15); wheel(1.0);
    mesh(new THREE.BoxGeometry(0.3, 0.2, 1.7), M(0x2a2e34, { metalness: 0.6 }), 0, 0.9, 0.05, body);                              // frame
    const tank = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.95, 14), M(0xc4241f, { metalness: 0.5, roughness: 0.3 }), 0, 1.25, -0.4, body); tank.rotation.x = Math.PI / 2;       // red petrol tank
    mesh(new THREE.BoxGeometry(0.5, 0.14, 0.95), M(0x3a2414, { roughness: 0.8 }), 0, 1.2, 0.5, body);                              // seat
    mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.5, 12), M(0x9aa0a8, { metalness: 0.9, roughness: 0.25 }), 0, 0.72, 0.15, body);   // engine
    mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.0, 10), M(0xb8bec6, { metalness: 0.9, roughness: 0.2 }), 0.3, 0.6, 0.75, body).rotation.x = Math.PI / 2 + 0.05; // exhaust
    const fork = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8), M(0xb8bec6, { metalness: 0.9 }), 0, 1.05, -1.0, body); fork.rotation.x = -0.28;
    const bar = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8), M(0xb8bec6, { metalness: 0.9 }), 0, 1.65, -0.86, body); bar.rotation.z = Math.PI / 2;
    mesh(new THREE.SphereGeometry(0.2, 12, 10), emis(0xfff1b0, 1.4), 0, 1.52, -1.2, body);                                          // headlight
    mesh(new THREE.BoxGeometry(0.4, 0.18, 0.1), emis(0xff2a1a, 0.8), 0, 1.0, 1.2, body);                                           // tail light
    /* the red insulated delivery box with a pizza on it */
    const box = new THREE.Group(); box.position.set(0, 1.75, 1.15); body.add(box);
    mesh(new THREE.BoxGeometry(0.95, 0.75, 0.95), M(0xd8352a, { roughness: 0.5 }), 0, 0, 0, box); mesh(new THREE.BoxGeometry(1.0, 0.08, 1.0), M(0x8a1a14), 0, 0.4, 0, box);
    mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 20), M(0xffd24a), 0, 0.45, 0, box); mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.035, 20), M(0xc4361f), 0, 0.455, 0, box);
    box.userData.show = (on) => (box.visible = on);
    /* the rider: a cowboy in a checked shirt, neckerchief and wide hat */
    const rider = new THREE.Group(); rider.position.set(0, 0, 0.35); body.add(rider);
    const skin = M(0xe8b48a), shirt = M(0xc23b2e), jeans = M(0x2f4a7a);
    mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.85, 12), shirt, 0, 1.95, 0, rider).rotation.x = 0.35;
    for (const sx of [-1, 1]) {
      const leg = mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.9, 8), jeans, sx * 0.3, 1.3, 0.05, rider); leg.rotation.x = 1.0; leg.rotation.z = sx * 0.12;
      mesh(new THREE.BoxGeometry(0.2, 0.18, 0.42), M(0x4a2a14), sx * 0.34, 0.9, -0.2, rider);                                      // boot
      const arm = mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.95, 8), shirt, sx * 0.46, 1.95, -0.45, rider); arm.rotation.x = 1.15; arm.rotation.z = sx * 0.22;
    }
    mesh(new THREE.SphereGeometry(0.22, 14, 12), skin, 0, 2.62, -0.18, rider);
    mesh(new THREE.TorusGeometry(0.17, 0.05, 6, 14), M(0xe8e0c8), 0, 2.42, -0.18, rider).rotation.x = Math.PI / 2;                    // neckerchief
    mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.04, 22), M(0xb98a52, { roughness: 0.9 }), 0, 2.76, -0.18, rider);                  // hat brim
    mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.28, 14), M(0xa57a42, { roughness: 0.9 }), 0, 2.92, -0.18, rider);                   // hat crown
    mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.07, 14), M(0x4a2a14), 0, 2.82, -0.18, rider);                                     // band
    g.userData = { body, wheels, rider, box, bar };
    return g;
  }

  /* ---------------- slices of pizza ---------------- */
  const topTex = (f) => {
    const F = FLAVOURS[f], r = (a, b) => a + rnd() * (b - a);
    return tex(512, 512, (x, w, h) => {
      const c = w / 2; x.fillStyle = "#d89a52"; x.fillRect(0, 0, w, h);                                                              // crust colour everywhere
      x.fillStyle = F.base; x.beginPath(); x.arc(c, c, c * 0.9, 0, TAU); x.fill();                                                     // sauce
      for (let i = 0; i < 90; i++) { const a = r(0, TAU), d = Math.sqrt(rnd()) * c * 0.88; x.fillStyle = F.cheese; x.globalAlpha = f === "marg" ? 0.95 : 0.8; x.beginPath(); x.ellipse(c + Math.cos(a) * d, c + Math.sin(a) * d, r(12, 26), r(9, 20), r(0, 3), 0, TAU); x.fill(); } x.globalAlpha = 1;
      const dot = (n, col, rad, shape) => { for (let i = 0; i < n; i++) { const a = r(0, TAU), d = Math.sqrt(rnd()) * c * 0.8; x.fillStyle = col; x.beginPath(); if (shape === "sq") x.rect(c + Math.cos(a) * d - rad, c + Math.sin(a) * d - rad, rad * 2, rad * 2); else x.arc(c + Math.cos(a) * d, c + Math.sin(a) * d, rad, 0, TAU); x.fill(); } };
      if (f === "marg") { dot(14, "#2f8a3a", 14); dot(10, "#4aae52", 9); }
      if (f === "pepp") { dot(30, "#a8261e", 22); dot(30, "#7a1812", 7); }
      if (f === "hawa") { dot(18, "#f4a8a0", 17, "sq"); dot(14, "#ffe45a", 15, "sq"); }
      if (f === "veg") { dot(16, "#35a04a", 12, "sq"); dot(16, "#2a1a24", 10); dot(12, "#9a3a8a", 11); dot(8, "#e8412e", 10); }
      if (f === "bbq") { dot(26, "#c89a62", 17, "sq"); x.strokeStyle = "#5a2a14"; x.lineWidth = 8; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(r(60, 450), r(60, 450)); x.quadraticCurveTo(r(60, 450), r(60, 450), r(60, 450), r(60, 450)); x.stroke(); } dot(8, "#cde9a0", 8); }
      x.strokeStyle = "#c27c3a"; x.lineWidth = c * 0.12; x.beginPath(); x.arc(c, c, c * 0.93, 0, TAU); x.stroke();                      // golden crust ring
    });
  };
  const topMat = {}, sideMat = new THREE.MeshStandardMaterial({ color: 0xd49a50, roughness: 0.9 });
  function wedge(f, R, a0, a1, h = 0.34) {
    if (!topMat[f]) { const t = topTex(f); topMat[f] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }); }
    const sh = new THREE.Shape(), full = a1 - a0 > TAU - 0.01; sh.moveTo(0, 0); if (full) { sh.absarc(0, 0, R, 0, TAU, false); } else { sh.lineTo(Math.cos(a0) * R, Math.sin(a0) * R); sh.absarc(0, 0, R, a0, a1, false); sh.lineTo(0, 0); }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: Math.max(4, Math.ceil((a1 - a0) / 0.12)) }); geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, [topMat[f], sideMat]); m.castShadow = m.receiveShadow = true;
    const t = topMat[f].map; t.repeat.set(1 / (2 * R), 1 / (2 * R)); t.offset.set(0.5, 0.5); /* the texture is the same for every size: scale by R */
    return m;
  }
  /* a pizza on a tray, cut into n equal slices. Returns a group with userData.slices = [{ mesh, home, taken }] */
  function pizza(f, n, R = 1.9) {
    const g = new THREE.Group(), tray = mesh(new THREE.CylinderGeometry(R + 0.32, R + 0.32, 0.07, 36), M(0xc9ccd2, { metalness: 0.8, roughness: 0.3 }), 0, 0.035, 0, g); g.userData = { f, n, R, slices: [], tray };
    const rim = mesh(new THREE.TorusGeometry(R + 0.32, 0.05, 6, 36), M(0xe1e4e8, { metalness: 0.8 }), 0, 0.07, 0, g); rim.rotation.x = Math.PI / 2;
    const cut = (k) => { g.userData.slices.forEach((s) => g.remove(s.mesh)); g.userData.slices = []; g.userData.n = k;
      for (let i = 0; i < k; i++) { const a0 = (i / k) * TAU, a1 = ((i + 1) / k) * TAU - (k > 1 ? 0.028 : 0), m = wedge(f, R, a0, a1); m.position.y = 0.07; g.add(m); const mid = (a0 + a1) / 2; m.userData.slice = { g, i, mid }; g.userData.slices.push({ mesh: m, mid, taken: false }); } };
    cut(n); g.userData.cut = cut; g.userData.R = R; return g;
  }
  /* the cardboard box: open lid, slices lie inside */
  function pizzaBox() {
    const g = new THREE.Group(), card = M(0xc89860, { roughness: 1 }), inner = M(0xe8d2a8, { roughness: 1 });
    mesh(new THREE.BoxGeometry(4.9, 0.1, 4.9), card, 0, 0.05, 0, g);
    for (const [w, d, x, z] of [[4.9, 0.1, 0, -2.4], [4.9, 0.1, 0, 2.4], [0.1, 4.9, -2.4, 0], [0.1, 4.9, 2.4, 0]]) mesh(new THREE.BoxGeometry(w, 0.7, d), card, x, 0.35, z, g);
    mesh(new THREE.BoxGeometry(4.7, 0.02, 4.7), inner, 0, 0.11, 0, g);
    const lid = new THREE.Group(); lid.position.set(0, 0.7, -2.45); g.add(lid); mesh(new THREE.BoxGeometry(4.9, 0.08, 4.8), card, 0, 0, -2.4, lid); lid.rotation.x = -1.7;
    const lab = S.label("PIZZA", { bg: "rgba(200,40,30,.95)", h: 0.9 }); lab.position.set(0, 0.2, -2.4); lid.add(lab); lab.position.set(0, 0.06, -2.4);
    g.userData = { lid, spots: [] }; return g;
  }

  /* ---------------- things beside the road ---------------- */
  function tumbleweed() { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xc7a56a, wireframe: true, roughness: 1 });
    const a = mesh(new THREE.IcosahedronGeometry(0.9, 1), m, 0, 0.9, 0, g), b = mesh(new THREE.IcosahedronGeometry(0.62, 1), m, 0, 0.9, 0, g); b.rotation.set(1, 2, 0.5); g.userData.spin = [a, b]; return g; }
  function gumTree(s = 1) { const g = new THREE.Group(), bark = M(0xe8e2d0, { roughness: 1 }), leaf = M(0x7c8f56, { roughness: 1, flatShading: true });
    const t = mesh(new THREE.CylinderGeometry(0.22 * s, 0.38 * s, 4.2 * s, 7), bark, 0, 2.1 * s, 0, g); t.rotation.z = 0.08;
    for (let i = 0; i < 4; i++) { const a = i * 1.6 + rnd(), b = mesh(new THREE.CylinderGeometry(0.1 * s, 0.17 * s, 2.2 * s, 6), bark, Math.cos(a) * 0.8 * s, 4.4 * s, Math.sin(a) * 0.8 * s, g); b.rotation.z = Math.cos(a) * 0.8; b.rotation.x = -Math.sin(a) * 0.8; mesh(new THREE.IcosahedronGeometry(1.25 * s, 0), leaf, Math.cos(a) * 1.5 * s, 5.4 * s, Math.sin(a) * 1.5 * s, g); }
    return g; }
  function rock(s = 1) { return mesh(new THREE.DodecahedronGeometry(s, 0), M(pick([0xa5603a, 0x8f4e30, 0xb87648]), { flatShading: true, roughness: 1 }), 0, s * 0.45, 0).rotateY(rnd() * 6); }
  function windmill() { const g = new THREE.Group(), metal = M(0x9aa0a6, { metalness: 0.6, roughness: 0.5 });
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const l = mesh(new THREE.CylinderGeometry(0.1, 0.16, 9, 5), metal, x * 0.8, 4.4, z * 0.8, g); l.rotation.z = -x * 0.09; l.rotation.x = z * 0.09; }
    const head = new THREE.Group(); head.position.set(0, 9.3, 0.9); g.add(head); for (let k = 0; k < 12; k++) { const bl = mesh(new THREE.BoxGeometry(0.5, 2.2, 0.05), M(0xd8dde2, { metalness: 0.5 }), 0, 1.3, 0, head); const piv = new THREE.Group(); piv.rotation.z = k * (TAU / 12); head.add(piv); piv.add(bl); bl.position.y = 1.4; bl.rotation.y = 0.5; }
    mesh(new THREE.BoxGeometry(0.2, 0.2, 1.6), metal, 0, 9.3, 0, g); const tail = mesh(new THREE.BoxGeometry(0.05, 1.2, 1.6), M(0xc23b2e), 0, 9.4, -1.6, g);
    const tank = mesh(new THREE.CylinderGeometry(2, 2, 2.4, 16), M(0x8fa0a8, { metalness: 0.5 }), 5, 1.3, 0, g); mesh(new THREE.ConeGeometry(2.2, 0.8, 16), M(0x6a7a80), 5, 2.9, 0, g);
    g.userData.head = head; return g; }
  function post(h = 1.2) { return mesh(new THREE.CylinderGeometry(0.07, 0.09, h, 5), wood(0x6a4a2c), 0, h / 2, 0); }
  function advisorySign(n) { const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6), M(0x777b80), 0, 1.2, 0, g);
    const c = tex(128, 128, (x, w, h) => { x.fillStyle = "#ffcf2b"; x.fillRect(0, 0, w, h); x.strokeStyle = "#111"; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = "#111"; x.font = "900 62px system-ui"; x.textAlign = "center"; x.fillText(n, w / 2, 82); x.font = "700 22px system-ui"; x.fillText("BEND", w / 2, 38); });
    const p = mesh(new THREE.BoxGeometry(1.25, 1.25, 0.06), new THREE.MeshStandardMaterial({ map: c }), 0, 2.6, 0, g); p.rotation.z = Math.PI / 4; return g; }

  /* ---------------- buildings ---------------- */
  function pizzeria() {
    const g = new THREE.Group(), pl = planks("#a36f3e", "#4a2e16", [3, 2]), roofM = M(0x6a3a22, { roughness: 0.9 });
    mesh(new THREE.BoxGeometry(17, 8, 11), pl, 0, 4, -2, g);
    mesh(new THREE.BoxGeometry(17.6, 4.4, 0.5), pl, 0, 10.2, 3.3, g);                                   // the tall false front every Wild West town has
    const rf = mesh(new THREE.BoxGeometry(17.6, 0.5, 12), roofM, 0, 8.2, -2, g);
    const front = sign("PIZZA", { h: 3.2 }); front.position.set(0, 10.4, 3.7); g.add(front);
    const sub = sign("Hot • Fresh • Fractions", { h: 0.9 }); sub.position.set(0, 7.9, 3.9); g.add(sub);
    mesh(new THREE.BoxGeometry(17, 0.35, 5), wood(0x7a5028), 0, 0.2, 5.8, g);                           // porch floor
    mesh(new THREE.BoxGeometry(17.6, 0.35, 5.4), roofM, 0, 6.4, 5.8, g);                                // porch roof
    for (const x of [-8, -3, 3, 8]) mesh(new THREE.CylinderGeometry(0.2, 0.2, 6.2, 8), wood(0x6a4a2c), x, 3.2, 8.2, g);
    for (const s of [-1, 1]) { const d = mesh(new THREE.BoxGeometry(1.5, 2.2, 0.15), wood(0x5a3a1c), s * 0.78, 2.6, 3.3, g); d.rotation.y = s * 0.25; }   // saloon doors
    for (const x of [-6, 6]) { mesh(new THREE.BoxGeometry(3, 2.8, 0.2), emis(0xffc060, 0.9), x, 3.6, 3.3, g); mesh(new THREE.BoxGeometry(3.3, 0.2, 0.3), wood(0x4a2a12), x, 2.1, 3.35, g); }
    mesh(new THREE.BoxGeometry(7, 0.18, 0.18), wood(0x6a4a2c), 12, 1.1, 8, g); mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.2, 6), wood(0x6a4a2c), 8.8, 0.6, 8, g); mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.2, 6), wood(0x6a4a2c), 15.2, 0.6, 8, g); // hitching rail
    for (const [x, z] of [[-9.6, 7], [-10.8, 8.4]]) mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.3, 12), wood(0x8a5a30), x, 0.65, z, g);        // barrels
    const wheel = mesh(new THREE.TorusGeometry(1.2, 0.12, 6, 16), wood(0x8a5a30), 11.6, 1.3, -2, g); wheel.rotation.y = 0.2;                       // wagon wheel
    for (const x of [-7, 0, 7]) { mesh(new THREE.SphereGeometry(0.28, 8, 8), emis(0xffc060, 1.6), x, 5.6, 8.1, g); }                              // porch lanterns
    const lamp = new THREE.PointLight(0xffb060, 1.2, 28, 1.5); lamp.position.set(0, 5, 8); g.add(lamp);
    return g;
  }
  function counterRoom() {
    const g = new THREE.Group(), wall = planks("#8a5a30", "#3f2610", [4, 2]), floor = planks("#6a4424", "#2a1608", [6, 6]);
    const W = 24, D = 26;
    mesh(new THREE.BoxGeometry(W, 0.4, D), floor, 0, -0.2, 3, g);
    mesh(new THREE.BoxGeometry(W, 11, 0.4), wall, 0, 5.2, -8, g); for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.4, 11, D), wall, s * W / 2, 5.2, 3, g);
    /* back shelves with jars and a brick oven glowing */
    mesh(new THREE.BoxGeometry(7, 5, 2.4), M(0x9a4a32, { roughness: 1 }), -6, 2.5, -6.6, g); mesh(new THREE.BoxGeometry(3.2, 2.2, 0.3), emis(0xff7a22, 1.6), -6, 2.2, -5.35, g);
    mesh(new THREE.CylinderGeometry(0.7, 0.9, 3, 8), M(0x6a3a2a), -6, 6.4, -6.6, g);
    for (let i = 0; i < 2; i++) { mesh(new THREE.BoxGeometry(6, 0.18, 1.2), wood(0x5a3a1c), 5.5, 3.4 + i * 1.8, -7.2, g); for (let k = 0; k < 7; k++) mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.8, 8), M(pick([0xc23b2e, 0xe8c24a, 0x4aae52, 0xe8e0c8])), 3.2 + k * 0.78, 3.9 + i * 1.8, -7.2, g); }
    const sg = sign("TODAY: FRACTIONS", { h: 0.8 }); sg.position.set(5.5, 6.6, -7.6); g.add(sg);
    /* paintings and a wanted poster */
    for (const [x, c] of [[-9, "#d8c8a0"], [9, "#e0d0a8"]]) { mesh(new THREE.BoxGeometry(2.6, 3.2, 0.12), wood(0x3a2410), x, 5.4, -7.7, g); mesh(new THREE.BoxGeometry(2.2, 2.8, 0.14), M(new THREE.Color(c)), x, 5.4, -7.62, g); }
    /* the long counter, front and top */
    mesh(new THREE.BoxGeometry(20, 3.2, 9), planks("#7a4a24", "#2a1608", [5, 1]), 0, 1.6, 6.2, g);
    mesh(new THREE.BoxGeometry(20.6, 0.3, 9.6), wood(0xb5803f), 0, 3.35, 6.2, g);
    mesh(new THREE.BoxGeometry(20, 0.4, 0.6), M(0x2a1608), 0, 0.2, 11.1, g);                                 // foot rail
    /* the warming shelf with its heat lamps */
    mesh(new THREE.BoxGeometry(14, 0.25, 3), wood(0xa5703a), 0, 5.1, -0.2, g); for (const x of [-6.6, 6.6]) mesh(new THREE.BoxGeometry(0.4, 5, 0.4), wood(0x5a3a1c), x, 2.5, -0.2, g);
    for (const x of [-3.3, 0, 3.3]) { mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6), M(0x333333, { metalness: 0.8 }), x, 8.4, 0.6, g); mesh(new THREE.ConeGeometry(1.2, 0.9, 16, 1, true), M(0xb5472a, { side: THREE.DoubleSide, metalness: 0.4 }), x, 7.7, 0.6, g); mesh(new THREE.SphereGeometry(0.4, 10, 8), emis(0xff6a1a, 2), x, 7.35, 0.6, g);
      const l = new THREE.PointLight(0xff8a3a, 0.8, 14, 1.6); l.position.set(x, 6.8, 0.6); g.add(l); }
    return g;
  }
  function petrolStation() {
    const g = new THREE.Group(), pl = planks("#c9a46a", "#6a4a24", [3, 1]);
    mesh(new THREE.BoxGeometry(13, 5, 7), pl, -11, 2.5, -2, g);
    const rf = mesh(new THREE.BoxGeometry(14.5, 0.3, 9), M(0x9a9fa4, { metalness: 0.5, roughness: 0.7 }), -11, 5.4, -1.2, g); rf.rotation.x = -0.14;
    const sg = sign("PETROL • REPAIRS", { h: 1.3 }); sg.position.set(-11, 6.6, 1.6); g.add(sg);
    mesh(new THREE.BoxGeometry(2.4, 3.4, 0.15), wood(0x3a2410), -14, 1.8, 1.55, g); mesh(new THREE.BoxGeometry(3, 2.4, 0.15), emis(0xffd890, 0.7), -9, 2.8, 1.55, g);
    mesh(new THREE.BoxGeometry(14, 0.3, 4), wood(0x8a6034), -11, 0.2, 3.6, g);
    for (const x of [-17, -5]) mesh(new THREE.CylinderGeometry(0.18, 0.18, 4.6, 8), wood(0x6a4a2c), x, 2.5, 5.2, g);
    const pumps = [];
    for (const x of [-2.2, 2.2]) {
      const p = new THREE.Group(); p.position.set(x, 0, 0); g.add(p);
      mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.3, 14), M(0x777777), 0, 0.15, 0, p);
      mesh(new THREE.BoxGeometry(1.7, 3.0, 1.2), M(0xc4241f, { metalness: 0.4, roughness: 0.4 }), 0, 1.8, 0, p);
      mesh(new THREE.BoxGeometry(1.2, 0.7, 0.1), M(0xf4ead0), 0, 2.6, 0.62, p);
      mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.6, 16), M(0xffe9a6, { transparent: true, opacity: 0.75, emissive: 0xffd24a, emissiveIntensity: 0.4 }), 0, 3.65, 0, p);   // the glass globe on top
      mesh(new THREE.SphereGeometry(0.55, 14, 10), M(0xffe9a6, { transparent: true, opacity: 0.8, emissive: 0xffc83a, emissiveIntensity: 0.5 }), 0, 4.25, 0, p);
      mesh(new THREE.BoxGeometry(0.16, 1.3, 0.28), M(0x222), 0.95, 1.8, 0, p);
      const hose = mesh(new THREE.TorusGeometry(0.7, 0.07, 6, 16, Math.PI * 1.2), M(0x1a1a1a), 1.05, 1.2, 0.4, p); hose.rotation.y = Math.PI / 2; pumps.push(p);
    }
    const wm = windmill(); wm.position.set(8, 0, -6); g.add(wm);
    for (let i = 0; i < 5; i++) mesh(new THREE.TorusGeometry(0.55, 0.28, 8, 14), M(0x17181a), -15.2, 0.3 + i * 0.5, 4.3, g).rotation.x = Math.PI / 2;                          // stack of tyres
    for (const x of [-4, -3]) mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.3, 12), M(x < -3.5 ? 0xc4241f : 0x2f6aa5, { metalness: 0.4 }), x - 2, 0.7, -5.2, g);                   // oil drums
    const ute = new THREE.Group(); ute.position.set(-20, 0, 1); g.add(ute); mesh(new THREE.BoxGeometry(4.6, 1.2, 2), M(0x4a7a8a, { metalness: 0.3 }), 0, 1, 0, ute); mesh(new THREE.BoxGeometry(2, 1, 1.8), M(0x3a6a7a), -0.8, 2, 0, ute);
    for (const x of [-1.5, 1.5]) for (const z of [-1, 1]) mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 12), M(0x17181a), x, 0.5, z, ute).rotation.x = Math.PI / 2;
    g.userData = { pumps, windmill: wm }; return g;
  }
  function homestead(i = 0) {
    const g = new THREE.Group(), cols = [0xe8d8b0, 0xc9e0c0, 0xe8b8a0, 0xb8d0e8], walls = M(cols[i % 4], { roughness: 1 }), tin = M(i % 2 ? 0x9a3a2a : 0x6a7a80, { metalness: 0.5, roughness: 0.6 });
    mesh(new THREE.BoxGeometry(9, 4, 6.4), walls, 0, 2.2, 0, g);
    for (const s of [-1, 1]) { const r = mesh(new THREE.BoxGeometry(5.4, 0.25, 7.2), tin, s * 2.4, 5.2, 0, g); r.rotation.z = s * -0.55; }
    mesh(new THREE.BoxGeometry(9.8, 0.3, 3), wood(0x7a5028), 0, 0.3, 4.6, g); mesh(new THREE.BoxGeometry(10, 0.2, 3.2), tin, 0, 4.2, 4.6, g);
    for (const x of [-4.6, 4.6]) mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.9, 6), wood(0x6a4a2c), x, 2.2, 5.9, g);
    const hinge = new THREE.Group(); hinge.position.set(-0.75, 0, 3.28); g.add(hinge); mesh(new THREE.BoxGeometry(1.5, 2.7, 0.15), wood(0x3a6a8a), 0.75, 1.7, 0, hinge); mesh(new THREE.SphereGeometry(0.1, 8, 6), M(0xd8b040, { metalness: 0.8 }), 1.2, 1.7, 0.12, hinge);
    mesh(new THREE.BoxGeometry(1.2, 2.5, 0.1), M(0x2a1a14), 0, 1.65, 3.2, g);
    for (const x of [-3, 3]) { mesh(new THREE.BoxGeometry(1.8, 1.5, 0.15), emis(0xffe2a0, 0.5), x, 2.6, 3.28, g); mesh(new THREE.BoxGeometry(2, 0.12, 0.25), wood(0xffffff), x, 1.85, 3.4, g); }
    mesh(new THREE.CylinderGeometry(1.4, 1.4, 3.4, 14), M(0x8fa0a8, { metalness: 0.5 }), 8, 1.7, -1, g);                                                                    // rainwater tank
    const mb = new THREE.Group(); mb.position.set(-5.2, 0, 10); g.add(mb); mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.4, 6), wood(0x6a4a2c), 0, 0.7, 0, mb); mesh(new THREE.BoxGeometry(0.9, 0.5, 0.5), M(0xc23b2e), 0, 1.5, 0, mb);   // letterbox
    const ute = new THREE.Group(); ute.position.set(-9, 0, 4); ute.rotation.y = 0.4; g.add(ute); mesh(new THREE.BoxGeometry(4.2, 1.1, 1.9), M([0xc4361f, 0x2f6aa5, 0xe8c24a, 0x4a8a5a][i % 4], { metalness: 0.3 }), 0, 1, 0, ute); mesh(new THREE.BoxGeometry(1.9, 0.9, 1.7), M(0x2a3238), -0.7, 1.9, 0, ute);
    for (const x of [-1.4, 1.4]) for (const z of [-0.95, 0.95]) mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 12), M(0x17181a), x, 0.45, z, ute).rotation.x = Math.PI / 2;
    const tree = gumTree(1.3); tree.position.set(-10, 0, -1); g.add(tree);
    g.userData = { hinge }; return g;
  }
  function person(shirt = 0xc23b2e, hat = 0xb98a52, o = {}) {
    const g = new THREE.Group(), skin = M(0xe8b48a), legs = [], arms = [];
    for (const sx of [-1, 1]) { const l = new THREE.Group(); l.position.set(sx * 0.16, 0.95, 0); g.add(l); mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.95, 8), M(0x2f4a7a), 0, -0.47, 0, l); mesh(new THREE.BoxGeometry(0.2, 0.14, 0.34), M(0x4a2a14), 0, -0.95, 0.08, l); legs.push(l);
      const a = new THREE.Group(); a.position.set(sx * 0.42, 1.85, 0); g.add(a); mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.8, 8), M(shirt), 0, -0.36, 0, a); mesh(new THREE.SphereGeometry(0.08, 8, 6), skin, 0, -0.78, 0, a); arms.push(a); }
    mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.95, 12), M(shirt), 0, 1.5, 0, g);
    mesh(new THREE.SphereGeometry(0.24, 14, 12), skin, 0, 2.2, 0, g);
    if (hat !== null) { mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.04, 20), M(hat), 0, 2.36, 0, g); mesh(new THREE.CylinderGeometry(0.22, 0.27, 0.3, 12), M(hat), 0, 2.52, 0, g); }
    else mesh(new THREE.SphereGeometry(0.26, 12, 8, 0, Math.PI * 2, 0, 1.2), M(o.hair || 0x4a2a14), 0, 2.26, -0.02, g);
    g.userData = { legs, arms }; return g;
  }

  /* ---------------- road ---------------- */
  function road(len, X, K0) {
    const w = 4.2, n = Math.ceil(len / 6), pos = [], idx = [], uv = [];
    for (let i = 0; i <= n; i++) { const s = -60 + (i / n) * (len + 120), x = X(s); pos.push(x - w, 0.05, -s, x + w, 0.05, -s); uv.push(0, s / 12, 1, s / 12); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const t = tex(128, 128, (x, W, H) => { x.fillStyle = "#3c3d42"; x.fillRect(0, 0, W, H); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(${rnd() < 0.5 ? 255 : 0},${rnd() < 0.5 ? 255 : 0},${rnd() < 0.5 ? 255 : 0},.06)`; x.fillRect(rnd() * W, rnd() * H, 2, 2); }
      x.fillStyle = "#f2d34a"; x.fillRect(W / 2 - 3, 0, 6, H * 0.5); x.fillStyle = "#d7d2c4"; x.fillRect(4, 0, 3, H); x.fillRect(W - 7, 0, 3, H); });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 })); m.receiveShadow = true; return m;
  }

  /* ---------------- dust ---------------- */
  function dust() {
    const c = tex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, "rgba(225,190,140,.9)"); g.addColorStop(1, "rgba(225,190,140,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
    const list = []; for (let i = 0; i < 46; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: c, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; S.scene.add(s); list.push({ s, life: 0, vx: 0, vy: 0, vz: 0, max: 1, sz: 1 }); }
    let k = 0;
    return { add(x, y, z, o = {}) { const p = list[k++ % list.length]; p.s.position.set(x, y, z); p.life = p.max = o.life || 1; p.vx = o.vx || 0; p.vy = o.vy ?? 1; p.vz = o.vz || 0; p.sz = o.size || 1.4; p.s.visible = true; p.s.scale.setScalar(p.sz); },
      tick(dt) { for (const p of list) { if (p.life <= 0) continue; p.life -= dt; const u = 1 - p.life / p.max; p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt * (1 - u); p.s.position.z += p.vz * dt; p.s.scale.setScalar(p.sz * (1 + u * 2.2)); p.s.material.opacity = Math.max(0, p.life / p.max) * 0.55; if (p.life <= 0) p.s.visible = false; } } };
  }
  return { person, bike, pizza, pizzaBox, tumbleweed, gumTree, rock, windmill, post, advisorySign, pizzeria, counterRoom, petrolStation, homestead, road, dust, mesh, emis, wood, sign, rnd, pick };
}
