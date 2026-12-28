/* Models for Honey Keeper: honeycomb frames with real hexagon cells (brood in the middle, pollen around it, honey on the outside), the open hive,
   closed hive stacks, bees, the smoker, the honey shed (uncapping board, extractor, jars), the stall and its customers, the valley
   (orchard, wildflower strip, crop field, hedgerow). Built from shapes, canvas textures and light. */
export function kit(S) {
  const { THREE } = S, M = S.mat, TAU = Math.PI * 2;
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), pick = (a) => a[Math.floor(rnd() * a.length)];
  const mesh = (geo, mat, x = 0, y = 0, z = 0, p) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p && p.add(m); return m; };
  const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.userData = { c }; return t; };
  const emis = (c, k = 1) => M(c, { emissive: c, emissiveIntensity: k });
  const woodMat = (c = 0xd9b77a) => M(c, { roughness: 0.9 });

  /* ---------- honeycomb ---------- */
  const R = 8.5, HX = R * 1.732, HY = R * 1.5;
  function hexPath(x, c, y, r) { x.beginPath(); for (let k = 0; k < 6; k++) { const a = TAU / 6 * k + TAU / 12; x[k ? "lineTo" : "moveTo"](c + r * Math.cos(a), y + r * Math.sin(a)); } x.closePath(); }
  /* kind: "brood" (zones) or "honey" (all honey, cap 0..1 capped). Returns a canvas texture. */
  function comb(kind, cap = 1, w = 256, h = 320) {
    return tex(w, h, (x) => {
      x.fillStyle = "#c9954a"; x.fillRect(0, 0, w, h);
      for (let row = 0, yy = 10; yy < h + R; row++, yy += HY) for (let xx = (row % 2 ? HX / 2 : 0) + 4; xx < w + R; xx += HX) {
        const dx = (xx - w / 2) / (w / 2), dy = (yy - h * 0.55) / (h / 2), d = Math.hypot(dx * 0.9, dy), jitter = rnd();
        let fill, rim = "#8a5a1e";
        if (kind === "brood") {
          if (d < 0.5) fill = jitter < 0.7 ? "#a77a3a" : "#e9d7a0";             /* capped brood and a few pale larvae */
          else if (d < 0.72) fill = pick(["#f4a623", "#e8742a", "#f2d04a", "#b04aa0", "#6aa04a", "#f4a623"]);  /* pollen ring in many colours */
          else fill = jitter < cap ? "#f1dca0" : "#f2a712";                       /* honey stores on the outside */
        } else fill = jitter < cap ? "#f6e6b0" : "#f09a0a";
        hexPath(x, xx, yy, R - 0.8); x.fillStyle = fill; x.fill(); x.strokeStyle = rim; x.lineWidth = 1.2; x.stroke();
        if (fill === "#f2a712" || fill === "#f09a0a") { x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.arc(xx - 2, yy - 2, 2, 0, TAU); x.fill(); }
      }
    });
  }
  /* a frame: wooden rectangle with comb on both faces. cap = share of honey that is sealed */
  function frame(kind = "brood", cap = 1) {
    const g = new THREE.Group(), t = comb(kind, cap), W = 3.2, H = 4;
    const face = new THREE.PlaneGeometry(W - 0.3, H - 0.3);
    for (const s of [1, -1]) { const m = mesh(face, new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 }), 0, 0, 0.06 * s, g); m.rotation.y = s > 0 ? 0 : Math.PI; m.castShadow = false; }
    const wd = woodMat(); mesh(new THREE.BoxGeometry(W + 0.5, 0.28, 0.2), wd, 0, H / 2, 0, g); mesh(new THREE.BoxGeometry(0.2, H, 0.2), wd, -W / 2, 0, 0, g); mesh(new THREE.BoxGeometry(0.2, H, 0.2), wd, W / 2, 0, 0, g); mesh(new THREE.BoxGeometry(W, 0.2, 0.2), wd, 0, -H / 2, 0, g);
    g.userData = { W, H, tex: t, kind, cap }; return g;
  }

  /* ---------- bees ---------- */
  const beeGeo = new THREE.SphereGeometry(0.16, 8, 6), beeMat = M(0xf2b01e, { roughness: 0.5 });
  function bee(scale = 1, queen = false) {
    const g = new THREE.Group(), s = scale;
    mesh(new THREE.SphereGeometry(0.2 * s, 10, 8), M(queen ? 0xe0a030 : 0xf2b01e), 0, 0, 0, g).scale.set(1, 0.85, 1.25);
    mesh(new THREE.SphereGeometry(0.14 * s, 8, 6), M(0x2a1e10), 0, 0.02 * s, 0.3 * s, g);
    const stripe = M(0x2a1e10); for (const z of [-0.06, -0.2]) mesh(new THREE.CylinderGeometry(0.205 * s, 0.205 * s, 0.05 * s, 12), stripe, 0, 0, z * s, g).rotation.x = Math.PI / 2;
    const wing = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, roughness: 0.2 });
    /* four wings (two pairs that hook together), a furry thorax, pollen baskets on the back legs, antennae: as on an anatomy panel */
    g.userData.wings = [-1, 1].flatMap((k) => [0.1, -0.1].map((zz, j) => { const w = mesh(new THREE.PlaneGeometry((j ? 0.3 : 0.42) * s, 0.16 * s), wing, k * 0.15 * s, 0.17 * s, zz * s, g); w.rotation.z = k * 0.5; w.castShadow = false; return w; }));
    mesh(new THREE.SphereGeometry(0.17 * s, 8, 6), M(0xc98a20, { roughness: 1 }), 0, 0.02 * s, 0.12 * s, g);
    for (const k of [-1, 1]) { mesh(new THREE.SphereGeometry(0.07 * s, 6, 5), M(0xf08a10), k * 0.2 * s, -0.12 * s, -0.12 * s, g); mesh(new THREE.CylinderGeometry(0.01 * s, 0.01 * s, 0.3 * s, 4), M(0x2a1e10), k * 0.06 * s, 0.1 * s, 0.5 * s, g).rotation.x = 1.0; }
    if (queen) { mesh(new THREE.CylinderGeometry(0.1 * s, 0.1 * s, 0.03, 14), M(0x2ecc71, { emissive: 0x2ecc71, emissiveIntensity: 0.6 }), 0, 0.2 * s, 0, g); }
    return g;
  }
  /* a stream of bees from hive to flower: instanced so a hundred cost almost nothing */
  function swarm(n = 90) {
    const im = new THREE.InstancedMesh(beeGeo, beeMat, n), o = new THREE.Object3D(), a = [], g = new THREE.Group(); g.add(im); im.frustumCulled = false;
    for (let i = 0; i < n; i++) a.push({ from: new THREE.Vector3(), to: new THREE.Vector3(), t: rnd(), sp: 0.15 + rnd() * 0.2, ph: rnd() * 6, on: false });
    g.userData = { set(i, from, to) { Object.assign(a[i], { on: true }); a[i].from.copy(from); a[i].to.copy(to); }, clear() { a.forEach((b) => (b.on = false)); }, a, tick(dt, tm) {
      a.forEach((b, i) => { if (!b.on) { o.position.set(0, -50, 0); o.scale.setScalar(0.001); } else { b.t += dt * b.sp; const u = b.t % 2, f = u < 1 ? u : 2 - u; o.position.lerpVectors(b.from, b.to, f); o.position.y += Math.sin(f * Math.PI) * 2.2 + 1.2 + Math.sin(tm * 9 + b.ph) * 0.12; o.position.x += Math.sin(tm * 3 + b.ph) * 0.5; o.scale.setScalar(2.6); }
        o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; } };
    return g;
  }

  /* ---------- hives ---------- */
  function hive(color = 0x5aa0d8, boxes = 2) {
    const g = new THREE.Group(), cols = [color, 0x7ac47a, 0xe8d36a, 0xb88ad8];
    mesh(new THREE.BoxGeometry(2.4, 0.3, 2.9), woodMat(0x8a6a3a), 0, 0.15, 0, g);
    for (let i = 0; i < boxes; i++) { const b = mesh(new THREE.BoxGeometry(2.2, 1.0, 2.7), woodMat(cols[i % cols.length]), 0, 0.8 + i * 1.02, 0, g); mesh(new THREE.BoxGeometry(0.8, 0.12, 0.05), M(0x2a1a0a), 0, 0.85 + i * 1.02, 1.36, g); b.userData.i = i; }
    mesh(new THREE.BoxGeometry(2.45, 0.18, 2.95), M(0xc8cfd6, { metalness: 0.2, roughness: 0.4 }), 0, 0.9 + boxes * 1.02, 0, g);
    const ramp = mesh(new THREE.BoxGeometry(0.9, 0.06, 0.7), woodMat(0x6a4a2a), 0, 0.3, 1.7, g); ramp.rotation.x = -0.25;
    g.userData.entrance = new THREE.Vector3(0, 0.9, 1.6); return g;
  }
  /* the open brood box with its frames hanging in a row; tap to lift one out */
  function openHive(kinds = ["honey", "brood", "brood", "brood", "honey"]) {
    const g = new THREE.Group(); const W = 3.9, D = 6.2;
    mesh(new THREE.BoxGeometry(W + 0.2, 0.4, D), woodMat(0x7ac47a), 0, -2.3, 0, g);
    const side = woodMat(0x5aa0d8); mesh(new THREE.BoxGeometry(0.22, 4.4, D + 0.2), side, -W / 2 - 0.1, -0.2, 0, g); mesh(new THREE.BoxGeometry(0.22, 1.2, D + 0.2), side, W / 2 + 0.1, -1.8, 0, g);
    mesh(new THREE.BoxGeometry(W, 4.4, 0.22), side, 0, -0.2, -D / 2, g);
    const fr = kinds.map((k, i) => { const f = frame(k, k === "honey" ? 0.95 : 0.6); f.rotation.y = Math.PI / 2; f.position.set(-W / 2 + 0.55 + i * ((W - 1.1) / (kinds.length - 1)), 0, 0); f.scale.setScalar(0.95); g.add(f); f.userData.slot = f.position.clone(); f.userData.idx = i; return f; });
    g.userData.frames = fr; return g;
  }

  function smoker() {
    const g = new THREE.Group();
    mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.5, 16), M(0x9aa3ab, { metalness: 0.2, roughness: 0.35 }), 0, 0.75, 0, g);
    mesh(new THREE.ConeGeometry(0.5, 0.6, 16), M(0x8a939b, { metalness: 0.2, roughness: 0.35 }), 0, 1.8, 0, g);
    mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.7, 10), M(0x8a939b, { metalness: 0.2, roughness: 0.35 }), 0.35, 2.0, 0, g).rotation.z = -1.1;
    const bel = mesh(new THREE.BoxGeometry(0.9, 0.9, 0.3), M(0xe8c040), -0.8, 0.5, 0, g); bel.rotation.z = 0.5;
    g.userData.puff = []; return g;
  }
  function smokePuffs(parent) {
    const arr = []; for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6), new THREE.MeshBasicMaterial({ color: 0xd8d8d8, transparent: true, opacity: 0 })); parent.add(m); arr.push({ m, t: rnd() }); }
    return { arr, tick(dt, on, from) { arr.forEach((p) => { p.t += dt * (on ? 0.7 : 0.35); if (p.t > 1) { p.t = 0; p.m.position.copy(from).add(new THREE.Vector3((rnd() - 0.5) * 0.3, 0, (rnd() - 0.5) * 0.3)); } p.m.position.y += dt * 1.6; p.m.position.x += dt * 0.5; p.m.scale.setScalar(0.5 + p.t * 2.2); p.m.material.opacity = on || p.t < 0.6 ? (1 - p.t) * 0.45 * (on ? 1 : 0.4) : 0; }); } };
  }

  /* ---------- honey shed ---------- */
  function jar(fill = 1) {
    const g = new THREE.Group(), glass = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1 });
    const honey = mesh(new THREE.CylinderGeometry(0.46, 0.46, 1, 18), new THREE.MeshStandardMaterial({ color: 0xf0a010, emissive: 0xc86a00, emissiveIntensity: 0.35, roughness: 0.2 }), 0, 0.5, 0, g);
    mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.15, 18), glass, 0, 0.58, 0, g).castShadow = false; mesh(new THREE.CylinderGeometry(0.4, 0.48, 0.12, 18), M(0xe8c040, { metalness: 0.5 }), 0, 1.22, 0, g);
    const lab = mesh(new THREE.CylinderGeometry(0.505, 0.505, 0.5, 18, 1, true, -1, 2), new THREE.MeshStandardMaterial({ map: tex(128, 64, (x, w, h) => { x.fillStyle = "#fff3cf"; x.fillRect(0, 0, w, h); x.fillStyle = "#c8741a"; x.font = "900 34px system-ui"; x.textAlign = "center"; x.fillText("HONEY", w / 2, 40); }), side: THREE.DoubleSide }), 0, 0.58, 0, g);
    g.userData.setFill = (f) => { honey.scale.y = Math.max(0.001, f * 0.95); honey.position.y = honey.scale.y / 2 + 0.05; }; g.userData.setFill(fill); return g;
  }
  /* a capped frame you uncap by dragging a knife over it: wax caps are an overlay that you scrape away */
  function uncapBoard() {
    const g = new THREE.Group(), W = 5.6, H = 7;
    mesh(new THREE.BoxGeometry(8, 0.5, 4), woodMat(0xb08850), 0, -0.25, 0, g);
    const base = tex(256, 320, (x, w, h) => { x.fillStyle = "#c9954a"; x.fillRect(0, 0, w, h); for (let row = 0, yy = 10; yy < h + R; row++, yy += HY) for (let xx = (row % 2 ? HX / 2 : 0) + 4; xx < w + R; xx += HX) { hexPath(x, xx, yy, R - 0.8); x.fillStyle = "#f09a0a"; x.fill(); x.strokeStyle = "#8a5a1e"; x.stroke(); x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.arc(xx - 2, yy - 2, 2, 0, TAU); x.fill(); } });
    const cap = tex(256, 320, (x, w, h) => { for (let row = 0, yy = 10; yy < h + R; row++, yy += HY) for (let xx = (row % 2 ? HX / 2 : 0) + 4; xx < w + R; xx += HX) { hexPath(x, xx, yy, R - 0.8); x.fillStyle = "#f6e6b0"; x.fill(); x.strokeStyle = "#cfb06a"; x.stroke(); } });
    const f = mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: base, roughness: 0.4 }), 0, H / 2 + 0.3, 0.1, g); f.castShadow = false;
    const ov = mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: cap, transparent: true, roughness: 0.7 }), 0, H / 2 + 0.3, 0.14, g); ov.castShadow = false;
    g.userData = { ov, W, H, cap, scrape(u, v) { const c = cap.userData.c, x = c.getContext("2d"), px = u * c.width, py = (1 - v) * c.height; x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(px, py, 20, 0, TAU); x.fill(); x.globalCompositeOperation = "source-over"; cap.needsUpdate = true; }, reset() { const c = cap.userData.c, x = c.getContext("2d"); x.clearRect(0, 0, c.width, c.height); for (let row = 0, yy = 10; yy < c.height + R; row++, yy += HY) for (let xx = (row % 2 ? HX / 2 : 0) + 4; xx < c.width + R; xx += HX) { hexPath(x, xx, yy, R - 0.8); x.fillStyle = "#f6e6b0"; x.fill(); x.strokeStyle = "#cfb06a"; x.stroke(); } cap.needsUpdate = true; } };
    return g;
  }
  function extractor() {
    const g = new THREE.Group(), steel = M(0xc4ccd4, { metalness: 0.2, roughness: 0.3 });
    mesh(new THREE.CylinderGeometry(2.4, 2.4, 3.4, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0xc4ccd4, metalness: 0.2, roughness: 0.3, side: THREE.DoubleSide }), 0, 2.4, 0, g);
    mesh(new THREE.CylinderGeometry(2.4, 2.1, 0.3, 28), steel, 0, 0.75, 0, g); mesh(new THREE.CylinderGeometry(0.25, 0.25, 1, 10), steel, 0.4, 0.2, 2.6, g).rotation.x = Math.PI / 2;
    for (const [x, z] of [[-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7], [1.7, 1.7]]) mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.8, 8), steel, x, 0.2, z, g);
    const rot = new THREE.Group(); rot.position.y = 2.4; g.add(rot); for (let i = 0; i < 4; i++) { const f = mesh(new THREE.BoxGeometry(1.9, 2.2, 0.18), new THREE.MeshStandardMaterial({ color: 0xf0a010, emissive: 0xa05a00, emissiveIntensity: 0.3 }), 0.9, 0, 0, rot); const pv = new THREE.Group(); pv.rotation.y = (i * TAU) / 4; pv.add(f); rot.add(pv); rot.remove(f); pv.add(f); }
    mesh(new THREE.CylinderGeometry(0.15, 0.15, 3.6, 8), steel, 0, 2.4, 0, rot);
    const hon = mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.5, 28), new THREE.MeshStandardMaterial({ color: 0xf0a010, emissive: 0xc86a00, emissiveIntensity: 0.4, roughness: 0.2 }), 0, 0.9, 0, g); hon.scale.y = 0.01;
    g.userData = { rot, hon, setHoney(f) { hon.scale.y = Math.max(0.01, f * 2.6); hon.position.y = 0.9 + hon.scale.y * 0.25; } }; return g;
  }

  /* ---------- people ---------- */
  function person(shirt = 0xd8553a, hat = null, o = {}) {
    const g = new THREE.Group(), skin = o.skin || pick([0xf1c9a0, 0xd9a577, 0x8d5a3a, 0xe8b88a]);
    mesh(new THREE.CylinderGeometry(0.5, 0.58, 1.6, 12), M(shirt), 0, 1.7, 0, g); mesh(new THREE.SphereGeometry(0.4, 14, 12), M(skin), 0, 2.9, 0, g);
    const legs = [-1, 1].map((k) => mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.0, 8), M(0x2f3a55), k * 0.24, 0.5, 0, g));
    const arms = [-1, 1].map((k) => { const a = mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.2, 8), M(shirt), k * 0.68, 1.95, 0, g); a.geometry.translate(0, -0.45, 0); a.position.y = 2.3; return a; });
    if (hat === "bee") { mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 14), M(0xeeeeee), 0, 3.1, 0, g); mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.5, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0x223, transparent: true, opacity: 0.5, side: THREE.DoubleSide }), 0, 2.88, 0, g); }
    else if (hat) mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.1, 14), M(hat), 0, 3.18, 0, g), mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.28, 12), M(hat), 0, 3.3, 0, g);
    else mesh(new THREE.SphereGeometry(0.42, 12, 8, 0, TAU, 0, 1.4), M(o.hair || pick([0x2a1a10, 0x6a4a2a, 0xd8c27a, 0x888888])), 0, 2.98, -0.04, g);
    const eye = M(0x111); for (const k of [-1, 1]) mesh(new THREE.SphereGeometry(0.05, 6, 6), eye, k * 0.14, 2.95, 0.37, g);
    g.userData = { legs, arms }; return g;
  }

  /* ---------- the stall ---------- */
  function stall() {
    const g = new THREE.Group(), wd = woodMat(0xa87a46);
    mesh(new THREE.BoxGeometry(9, 0.3, 3.2), wd, 0, 2.2, 0, g); mesh(new THREE.BoxGeometry(8.6, 2.1, 0.3), woodMat(0xc09255), 0, 1.05, 1.4, g);
    for (const x of [-4.3, 4.3]) mesh(new THREE.BoxGeometry(0.3, 6.6, 0.3), wd, x, 3.3, -1.4, g), mesh(new THREE.BoxGeometry(0.3, 5.2, 0.3), wd, x, 2.6, 1.4, g);
    const can = new THREE.Group(); can.position.set(0, 5.9, 0); g.add(can); for (let i = 0; i < 9; i++) { const s = mesh(new THREE.BoxGeometry(1.06, 0.12, 4.0), M(i % 2 ? 0xffffff : 0xf0a020), -4.3 + i * 1.07, 0, 0, can); } can.rotation.x = 0.28;
    const board = S.label("HONEY", { bg: "rgba(86,48,16,.95)", color: "#ffd24a", h: 1.4 }); board.position.set(0, 7.3, 1.8); g.add(board);
    for (let i = 0; i < 12; i++) { const j = jar(1); j.position.set(-3.8 + (i % 6) * 1.5, 2.35, -0.3 + Math.floor(i / 6) * 1.0); g.add(j); }
    const spoon = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 6), woodMat(0xe8c890), 3.6, 2.6, 1.1, g); spoon.rotation.z = 1.2;
    g.userData.board = board; return g;
  }

  /* ---------- the valley ---------- */
  function tree(blossom = true) {
    const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.28, 0.4, 2.4, 8), M(0x6a4a2a), 0, 1.2, 0, g);
    const crown = []; for (let i = 0; i < 7; i++) { const a = rnd() * TAU, r = 0.6 + rnd() * 1.1; crown.push(mesh(new THREE.SphereGeometry(0.9 + rnd() * 0.5, 9, 7), M(0x4f9a46), Math.cos(a) * r, 3.1 + rnd() * 1.1, Math.sin(a) * r, g)); }
    const bl = []; for (let i = 0; i < 26; i++) { const a = rnd() * TAU, r = 0.9 + rnd() * 1.6, y = 2.7 + rnd() * 1.9; bl.push(mesh(new THREE.SphereGeometry(0.2, 6, 5), M(0xffb6d0, { emissive: 0xff7aa8, emissiveIntensity: 0.25 }), Math.cos(a) * r, y, Math.sin(a) * r, g)); }
    const fr = []; for (let i = 0; i < 12; i++) { const a = rnd() * TAU, r = 0.9 + rnd() * 1.5, y = 2.6 + rnd() * 1.8; const m = mesh(new THREE.SphereGeometry(0.26, 8, 6), M(0xd8332a), Math.cos(a) * r, y, Math.sin(a) * r, g); m.visible = false; fr.push(m); }
    g.userData = { blossom: bl, fruit: fr, crown }; return g;
  }
  function flowers(n, spread, colors) {
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 7, 5), new THREE.MeshStandardMaterial({ roughness: 0.6 }), n), o = new THREE.Object3D(), c = new THREE.Color(), pts = [];
    for (let i = 0; i < n; i++) { const x = (rnd() - 0.5) * spread[0], z = (rnd() - 0.5) * spread[1]; pts.push([x, z]); o.position.set(x, 0.55 + rnd() * 0.5, z); o.scale.setScalar(0.7 + rnd() * 0.8); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(pick(colors))); }
    const st = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.04, 0.05, 0.8, 4), M(0x3f8a3a), n); pts.forEach(([x, z], i) => { o.position.set(x, 0.3, z); o.scale.setScalar(1); o.updateMatrix(); st.setMatrixAt(i, o.matrix); });
    const g = new THREE.Group(); g.add(im, st); g.userData.pts = pts; return g;
  }
  function field(w, d, color, rows = true) { const g = new THREE.Group(); mesh(new THREE.BoxGeometry(w, 0.15, d), M(0x8a6a3a), 0, 0.05, 0, g); if (rows) for (let i = 0; i < 9; i++) mesh(new THREE.BoxGeometry(w * 0.95, 0.5, d / 20), M(color), 0, 0.3, -d / 2 + (i + 0.5) * (d / 9), g); return g; }
  function shed() {
    const g = new THREE.Group(); mesh(new THREE.BoxGeometry(11, 5.2, 8), woodMat(0xc0733a), 0, 2.6, 0, g); const r = mesh(new THREE.BoxGeometry(12.4, 0.35, 5), M(0x8a9298, { metalness: 0.5 }), -0, 6.2, -2.0, g); r.rotation.x = 0.5; const r2 = r.clone(); r2.position.z = 2.0; r2.rotation.x = -0.5; g.add(r2);
    mesh(new THREE.BoxGeometry(2, 3.4, 0.2), woodMat(0x5a3a1a), 0, 1.7, 4.05, g); const sg = S.label("HONEY SHED", { bg: "rgba(86,48,16,.95)", color: "#ffd24a", h: 0.9 }); sg.position.set(0, 4.6, 4.5); g.add(sg); return g;
  }
  function hedge(len) { const g = new THREE.Group(); for (let i = 0; i < len; i++) mesh(new THREE.SphereGeometry(1 + rnd() * 0.5, 8, 6), M(pick([0x3f8a3a, 0x4f9a46, 0x2f7a3a])), i * 1.6, 1 + rnd() * 0.3, 0, g); return g; }
  function sprayer() { const g = new THREE.Group(); mesh(new THREE.BoxGeometry(2.4, 1.6, 3.4), M(0x2a7a3a), 0, 1.8, 0, g); mesh(new THREE.BoxGeometry(12, 0.2, 0.2), M(0x4a5560), 0, 1.2, -2.2, g); for (const k of [-1, 1]) for (const z of [-1, 1]) mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.5, 14), M(0x222), k * 1.5, 0.8, z * 1.1, g).rotation.z = Math.PI / 2; const sg = S.label("SPRAYED", { bg: "rgba(160,30,20,.95)", color: "#fff", h: 0.8 }); sg.position.set(0, 4.2, 0); g.add(sg); return g; }
  function padMark(color = 0xffd24a) { const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.12, 28), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.5, transparent: true, opacity: 0.85 }), 0, 0.08, 0, g).castShadow = false; return g; }
  function ring(r, color = 0xffd24a) { const m = new THREE.Mesh(new THREE.RingGeometry(r - 0.5, r, 64), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = 0.2; return m; }
  /* the hive truck: white single-cab ute with a flat tray and hives strapped on */
  function ute() {
    const g = new THREE.Group(), white = M(0xf2f3f0, { roughness: 0.35, metalness: 0.2 }), grey = M(0xa9b0b6, { metalness: 0.2, roughness: 0.4 });
    mesh(new THREE.BoxGeometry(4.6, 1.5, 2.6), white, -2.3, 1.55, 0, g); mesh(new THREE.BoxGeometry(2.6, 1.3, 2.5), white, -0.9, 2.95, 0, g);
    const glass = new THREE.MeshStandardMaterial({ color: 0x223344, roughness: 0.1, metalness: 0.5 }); mesh(new THREE.BoxGeometry(1.7, 0.9, 2.55), glass, -0.7, 3.0, 0, g); mesh(new THREE.BoxGeometry(0.1, 0.7, 2.2), glass, -2.1, 3.0, 0, g);
    mesh(new THREE.BoxGeometry(5.6, 0.25, 2.7), grey, 3.5, 1.3, 0, g); for (const z of [-1.3, 1.3]) mesh(new THREE.BoxGeometry(5.6, 0.7, 0.12), grey, 3.5, 1.75, z, g);
    mesh(new THREE.BoxGeometry(0.12, 1.6, 2.7), grey, 0.7, 1.9, 0, g);
    const wheels = []; for (const [x, z] of [[-3.3, 1.35], [-3.3, -1.35], [4.2, 1.35], [4.2, -1.35]]) { const w = mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.5, 18), M(0x222), x, 0.85, z, g); w.rotation.x = Math.PI / 2; mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.52, 12), grey, 0, 0, 0, w); wheels.push(w); }
    mesh(new THREE.CircleGeometry(0.42, 20), M(0xf0b020, { emissive: 0xf0b020, emissiveIntensity: 0.35 }), -1.4, 1.9, 1.31, g);
    const hv = new THREE.Group(); hv.position.set(3.6, 1.45, 0); g.add(hv); const cols = [0x8fc27a, 0x6ab0e8, 0xc9a8e8, 0xf0e07a];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) mesh(new THREE.BoxGeometry(2.1, 1.0, 2.4), woodMat(cols[(i + j * 2) % 4]), -1.2 + i * 2.4, 0.5 + j * 1.02, 0, hv);
    g.userData = { hv, wheels }; return g;
  }
  /* a hexagon information panel to hang in the shed */
  function hexPanel(title, color = "#f0a020", text = "") {
    const t = tex(256, 296, (x, w, h) => { x.clearRect(0, 0, w, h); x.beginPath(); for (let k = 0; k < 6; k++) { const a = TAU / 6 * k - TAU / 4; x[k ? "lineTo" : "moveTo"](w / 2 + 120 * Math.cos(a), h / 2 + 138 * Math.sin(a)); } x.closePath(); x.fillStyle = color; x.fill(); x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "900 34px system-ui"; x.fillText(title, w / 2, 110); x.font = "700 22px system-ui"; text.split("|").forEach((ln, i) => x.fillText(ln, w / 2, 160 + i * 28)); });
    return new THREE.Mesh(new THREE.PlaneGeometry(3, 3.45), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5 }));
  }
  /* a glass-fronted observation hive: real comb seen through glass with bees walking over it */
  function glassHive() {
    const g = new THREE.Group(); mesh(new THREE.BoxGeometry(4.4, 6.4, 0.5), M(0x6fd04a), 0, 3.2, -0.3, g);
    const f = frame("brood", 0.5); f.scale.set(1.2, 1.3, 1); f.position.set(0, 3.2, 0); g.add(f);
    mesh(new THREE.PlaneGeometry(3.9, 5.6), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.14, roughness: 0.05 }), 0, 3.2, 0.3, g).castShadow = false;
    const crowd = []; for (let i = 0; i < 12; i++) { const b = bee(1.6); b.position.set((rnd() - 0.5) * 3, 1.4 + rnd() * 3.6, 0.18); b.rotation.set(Math.PI / 2, 0, rnd() * TAU); g.add(b); crowd.push(b); } g.userData.crowd = crowd; return g;
  }
  return { ute, hexPanel, glassHive, frame, comb, bee, swarm, hive, openHive, smoker, smokePuffs, jar, uncapBoard, extractor, person, stall, tree, flowers, field, shed, hedge, sprayer, padMark, ring, mesh, woodMat, rnd, pick, tex };
}
