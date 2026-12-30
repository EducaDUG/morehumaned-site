/* The twelve things that can be painted, built in 3D in any colour. The same model makes the picture on the wall
   (rendered flat from the front) and the living thing that leaps out of it. Each returns a group about 3 units wide,
   with userData.tick(seconds). */
export function makeCreature(T, noun, hex) {
  const g = new T.Group(), main = new T.MeshStandardMaterial({ color: hex, roughness: 0.42, metalness: 0.05, emissive: hex, emissiveIntensity: 0.14 });
  const tone = (k) => { const c = new T.Color(hex); k > 0 ? c.lerp(new T.Color(0xffffff), k) : c.multiplyScalar(1 + k); return new T.MeshStandardMaterial({ color: c, roughness: 0.45, emissive: c, emissiveIntensity: 0.12 }); };
  const lite = tone(0.5), dark = tone(-0.42), flat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.55, ...o });
  const black = flat(0x1a1420), white = flat(0xffffff), gold = flat(0xffc83a, { metalness: 0.6, roughness: 0.3 }), brown = flat(0x8a5426), leafG = flat(0x2f9a48);
  const add = (geo, m, x = 0, y = 0, z = 0, p = g) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  const ball = (r, m, x, y, z, p) => add(new T.SphereGeometry(r, 24, 18), m, x, y, z, p), cyl = (a, b, h, m, x, y, z, p, s = 18) => add(new T.CylinderGeometry(a, b, h, s), m, x, y, z, p),
    cone = (r, h, m, x, y, z, p, s = 16) => add(new T.ConeGeometry(r, h, s), m, x, y, z, p), box = (w, h, d, m, x, y, z, p) => add(new T.BoxGeometry(w, h, d), m, x, y, z, p);
  const grp = (x = 0, y = 0, z = 0, p = g) => { const o = new T.Group(); o.position.set(x, y, z); p.add(o); return o; };
  const puff = (pts, depth, m, p = g, z = 0) => { const s = new T.Shape(); pts(s); const geo = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.12, bevelSegments: 4, curveSegments: 20 }); return add(geo, m, 0, 0, z - depth / 2, p); };
  const eyes = (x, y, z, r = 0.14, p = g) => { for (const s of [-1, 1]) { ball(r, white, s * x, y, z, p); ball(r * 0.6, black, s * x, y, z + r * 0.7, p); ball(r * 0.18, white, s * x + r * 0.2, y + r * 0.25, z + r * 1.2, p); } };
  const smile = (y, z, r = 0.28, p = g) => { const m = add(new T.TorusGeometry(r, 0.045, 8, 20, Math.PI), black, 0, y, z, p); m.rotation.z = Math.PI; };
  let tick = () => {};
  if (noun === "sol") {
    ball(0.95, main); const rays = grp(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r = cone(0.2, i % 2 ? 0.42 : 0.7, i % 2 ? lite : main, Math.cos(a) * 1.34, Math.sin(a) * 1.34, 0, rays, 10); r.rotation.z = a - Math.PI / 2; }
    eyes(0.33, 0.2, 0.86); smile(-0.12, 0.93); for (const s of [-1, 1]) ball(0.14, flat(0xff8a8a), s * 0.6, -0.08, 0.72);
    tick = (t) => (rays.rotation.z = t * 0.5);
  } else if (noun === "luna") {
    puff((s) => { s.moveTo(0.35, 1.45); s.bezierCurveTo(-1.7, 1.5, -1.9, -1.5, 0.45, -1.45); s.bezierCurveTo(0.85, -1.4, 1.1, -1.25, 1.2, -1.1); s.bezierCurveTo(-0.6, -1, -0.6, 1.1, 1.1, 1.05); s.bezierCurveTo(0.9, 1.3, 0.65, 1.45, 0.35, 1.45); }, 0.4, main);
    const e = add(new T.TorusGeometry(0.16, 0.045, 8, 16, Math.PI), black, -0.55, 0.3, 0.42); e.rotation.z = Math.PI; smile(-0.45, 0.42, 0.18, grp(-0.5, 0, 0)); cone(0.45, 0.9, dark, -0.2, 1.65, 0).rotation.z = 0.5; ball(0.15, white, -0.5, 2.05, 0);
    for (const [x, y] of [[1.2, 0.2], [0.7, -0.35]]) ball(0.1, gold, x, y, 0.2);
    tick = (t) => (g.rotation.z = Math.sin(t * 1.3) * 0.12);
  } else if (noun === "estrella") {
    puff((s) => { for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i / 10) * Math.PI * 2, r = i % 2 ? 0.68 : 1.5; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); }, 0.35, main);
    eyes(0.27, 0.15, 0.36, 0.13); smile(-0.18, 0.38, 0.22); tick = (t) => (g.rotation.y = Math.sin(t * 1.6) * 0.45);
  } else if (noun === "corazon") {
    const h = grp(); puff((s) => { s.moveTo(0, 0.75); s.bezierCurveTo(-0.3, 1.6, -1.6, 1.4, -1.5, 0.35); s.bezierCurveTo(-1.45, -0.45, -0.4, -0.9, 0, -1.4); s.bezierCurveTo(0.4, -0.9, 1.45, -0.45, 1.5, 0.35); s.bezierCurveTo(1.6, 1.4, 0.3, 1.6, 0, 0.75); }, 0.45, main, h);
    ball(0.22, lite, -0.82, 0.68, 0.36, h).scale.set(1, 1.5, 0.3); eyes(0.34, 0.2, 0.46, 0.15, h); smile(-0.18, 0.46, 0.24, h); tick = (t) => h.scale.setScalar(1 + Math.max(0, Math.sin(t * 5)) * 0.08);
  } else if (noun === "flor") {
    const head = grp(0, 0.45, 0); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, p = ball(0.48, i % 2 ? main : lite, Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0, head); p.scale.set(1.25, 0.7, 0.38); p.rotation.z = a; }
    ball(0.45, gold, 0, 0, 0.18, head).scale.z = 0.6; eyes(0.17, 0.07, 0.42, 0.09, head); smile(-0.12, 0.46, 0.14, head);
    cyl(0.09, 0.09, 1.5, leafG, 0, -0.85, -0.1); for (const s of [-1, 1]) { const l = ball(0.42, leafG, s * 0.45, -0.95 - s * 0.15, -0.05); l.scale.set(1.2, 0.45, 0.2); l.rotation.z = s * 0.5; }
    tick = (t) => (head.rotation.z = Math.sin(t * 1.8) * 0.25);
  } else if (noun === "casa") {
    box(2.1, 1.6, 1.4, main, 0, -0.55, 0); const roof = cone(1.72, 1.05, dark, 0, 0.77, 0, g, 4); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.72;
    box(0.32, 0.7, 0.32, dark, 0.65, 0.95, 0); box(0.55, 0.9, 0.08, brown, 0, -0.9, 0.72); ball(0.06, gold, 0.17, -0.9, 0.78);
    for (const s of [-1, 1]) { box(0.48, 0.48, 0.08, white, s * 0.65, -0.3, 0.72); box(0.4, 0.4, 0.09, flat(0xffe27a, { emissive: 0xffc84a, emissiveIntensity: 0.6 }), s * 0.65, -0.3, 0.73); box(0.04, 0.42, 0.11, white, s * 0.65, -0.3, 0.73); box(0.56, 0.12, 0.2, brown, s * 0.65, -0.6, 0.76); for (let k = -1; k <= 1; k++) ball(0.07, flat(0xff5a7a), s * 0.65 + k * 0.17, -0.5, 0.82); }
    const smoke = [0, 1, 2].map((i) => ball(0.14 + i * 0.05, flat(0xffffff, { transparent: true, opacity: 0.7 }), 0.65, 1.3, 0));
    tick = (t) => smoke.forEach((s, i) => { const k = (t * 0.4 + i / 3) % 1; s.position.set(0.65 + Math.sin(k * 6) * 0.15, 1.2 + k * 1.1, 0); s.scale.setScalar(0.5 + k); });
  } else if (noun === "arbol") {
    cyl(0.24, 0.4, 1.5, brown, 0, -0.9, 0); for (const s of [-1, 1]) cyl(0.08, 0.14, 0.8, brown, s * 0.3, -0.25, 0).rotation.z = -s * 0.75;
    const top = grp(0, 0.55, 0); for (const [x, y, z, r, m] of [[0, 0.35, 0, 0.85, main], [-0.75, -0.05, 0, 0.65, dark], [0.75, -0.02, 0, 0.66, main], [-0.35, 0.65, 0.2, 0.55, lite], [0.45, 0.6, -0.1, 0.58, main], [0, -0.15, 0.35, 0.6, main]]) ball(r, m, x, y, z, top);
    eyes(0.24, 0.05, 0.93, 0.11, top); smile(-0.22, 0.95, 0.17, top); for (const [x, y] of [[-0.7, 0.25], [0.65, -0.2], [0.3, 0.8]]) ball(0.13, gold, x, y, 0.72, top);
    tick = (t) => (top.rotation.z = Math.sin(t * 1.4) * 0.07);
  } else if (noun === "gato") {
    ball(0.72, main, 0, -0.65, -0.1).scale.set(1, 1.05, 0.9); const head = grp(0, 0.45, 0.1); ball(0.72, main, 0, 0, 0, head).scale.set(1.12, 0.95, 0.95);
    for (const s of [-1, 1]) { const e = cone(0.28, 0.55, main, s * 0.52, 0.65, 0, head, 4); e.rotation.z = -s * 0.35; cone(0.15, 0.32, flat(0xff9ab0), s * 0.52, 0.62, 0.14, head, 4).rotation.z = -s * 0.35; }
    eyes(0.28, 0.1, 0.58, 0.17, head); ball(0.09, flat(0xff7a98), 0, -0.14, 0.72, head); ball(0.22, lite, -0.13, -0.25, 0.6, head); ball(0.22, lite, 0.13, -0.25, 0.6, head);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const w = box(0.55, 0.02, 0.02, black, s * 0.68, -0.18 - k * 0.09, 0.62, head); w.rotation.z = s * (0.18 - k * 0.18); }
    for (const s of [-1, 1]) { ball(0.22, lite, s * 0.36, -1.3, 0.42); ball(0.35, main, s * 0.55, -1.05, 0); }
    ball(0.42, lite, 0, -0.75, 0.42).scale.set(0.8, 1, 0.5);
    const tail = grp(0.6, -1.05, -0.3); let last = tail; for (let i = 0; i < 7; i++) { const s = grp(i ? 0.2 : 0, i ? 0.14 : 0, 0, last); ball(0.17 - i * 0.008, i > 4 ? lite : main, 0, 0, 0, s); last = s; }
    tick = (t) => { let p = tail; let i = 0; while (p.children.length) { const n = p.children.find((o) => o.isGroup); if (!n) break; n.rotation.z = 0.12 + Math.sin(t * 3 - i++ * 0.6) * 0.16; p = n; } head.rotation.z = Math.sin(t * 1.2) * 0.1; };
  } else if (noun === "pez") {
    const b = grp(); ball(0.95, main, 0, 0, 0, b).scale.set(1.3, 0.92, 0.62); ball(0.8, lite, 0.05, -0.3, 0.02, b).scale.set(1.25, 0.6, 0.66);
    const tail = grp(-1.15, 0, 0, b); for (const s of [-1, 1]) { const f = cone(0.42, 0.95, dark, -0.35, s * 0.32, 0, tail, 10); f.rotation.z = s * -0.9 + Math.PI / 2 * 1; f.scale.z = 0.25; }
    const fin = cone(0.45, 0.6, dark, -0.1, 0.95, 0, b, 10); fin.rotation.z = 0.5; fin.scale.z = 0.25;
    ball(0.25, white, 0.62, 0.18, 0.52, b); ball(0.14, black, 0.68, 0.18, 0.72, b); ball(0.05, white, 0.72, 0.24, 0.85, b);
    const lip = add(new T.TorusGeometry(0.13, 0.06, 8, 16), flat(0xff7a7a), 1.24, -0.12, 0, b); lip.rotation.y = Math.PI / 2 - 0.4;
    for (let i = 0; i < 9; i++) { const s = add(new T.TorusGeometry(0.15, 0.028, 6, 12, Math.PI), lite, -0.55 + (i % 3) * 0.32 + (Math.floor(i / 3) % 2) * 0.15, 0.35 - Math.floor(i / 3) * 0.3, 0.59, b); s.rotation.z = Math.PI / 2; }
    tick = (t) => { tail.rotation.y = Math.sin(t * 7) * 0.5; b.rotation.y = Math.sin(t * 7 - 1) * 0.1; };
  } else if (noun === "pajaro") {
    ball(0.72, main, 0, -0.1, 0).scale.set(1.15, 1, 0.9); ball(0.55, lite, 0.12, -0.3, 0.2).scale.set(1.05, 0.9, 0.85);
    ball(0.48, main, 0.55, 0.62, 0.1); ball(0.13, white, 0.66, 0.74, 0.5); ball(0.075, black, 0.69, 0.74, 0.62);
    cone(0.17, 0.55, flat(0xffa41a), 1.14, 0.57, 0.18).rotation.z = -Math.PI / 2;
    for (let i = 0; i < 3; i++) { const c = cone(0.09, 0.45, i % 2 ? gold : dark, 0.4 + i * 0.14, 1.18, 0.05); c.rotation.z = 0.5 - i * 0.35; }
    for (let i = -1; i <= 1; i++) { const f = ball(0.3, i ? dark : main, -1.0, -0.1 + i * 0.22, -0.05); f.scale.set(1.7, 0.3, 0.25); f.rotation.z = -i * 0.35; }
    const wings = [1, -1].map((s) => { const w = grp(-0.1, 0.05, s * 0.6); const a = ball(0.5, dark, -0.2, 0, s * 0.12, w); a.scale.set(1.25, 0.55, 0.22); ball(0.3, lite, -0.05, 0.05, s * 0.22, w).scale.set(1.2, 0.5, 0.2); return w; });
    for (const s of [-1, 1]) cyl(0.035, 0.035, 0.45, flat(0xffa41a), s * 0.2, -0.95, 0.15);
    tick = (t) => wings.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * (0.2 + Math.sin(t * 9) * 0.6)));
  } else if (noun === "mariposa") {
    const wings = [-1, 1].map((s) => { const w = grp(0, 0, 0);
      puff((p) => { p.moveTo(0, 0.1); p.bezierCurveTo(s * 0.3, 1.5, s * 1.85, 1.75, s * 1.6, 0.6); p.bezierCurveTo(s * 1.45, 0.05, s * 0.5, 0.05, 0, 0.1); }, 0.06, main, w);
      puff((p) => { p.moveTo(0, -0.05); p.bezierCurveTo(s * 0.7, 0.05, s * 1.5, -0.3, s * 1.15, -1.0); p.bezierCurveTo(s * 0.8, -1.55, s * 0.15, -0.9, 0, -0.05); }, 0.06, dark, w);
      ball(0.28, lite, s * 1.05, 0.8, 0.14, w).scale.z = 0.25; ball(0.13, black, s * 1.05, 0.8, 0.22, w).scale.z = 0.25; ball(0.17, lite, s * 0.75, -0.65, 0.14, w).scale.z = 0.25; for (let i = 0; i < 4; i++) ball(0.06, white, s * (1.45 - i * 0.04), 0.95 - i * 0.22, 0.17, w); return w; });
    ball(0.17, black, 0, -0.2, 0.1).scale.set(1, 3.6, 1); ball(0.25, black, 0, 0.55, 0.14); eyes(0.1, 0.6, 0.34, 0.08);
    for (const s of [-1, 1]) { cyl(0.018, 0.018, 0.6, black, s * 0.2, 1.0, 0.14).rotation.z = -s * 0.5; ball(0.06, gold, s * 0.35, 1.27, 0.14); }
    tick = (t) => wings.forEach((w, i) => (w.rotation.y = (i ? -1 : 1) * Math.abs(Math.sin(t * 6)) * 0.85));
  } else if (noun === "guitarra") {
    const all = grp(); all.rotation.z = -0.5;
    puff((s) => { s.moveTo(0, 0.45); s.bezierCurveTo(-0.95, 0.55, -0.85, -0.2, -0.55, -0.35); s.bezierCurveTo(-1.35, -0.65, -1.05, -1.75, 0, -1.7); s.bezierCurveTo(1.05, -1.75, 1.35, -0.65, 0.55, -0.35); s.bezierCurveTo(0.85, -0.2, 0.95, 0.55, 0, 0.45); }, 0.32, main, all);
    add(new T.CircleGeometry(0.3, 28), black, 0, -0.45, 0.33, all); add(new T.TorusGeometry(0.34, 0.045, 8, 28), gold, 0, -0.45, 0.33, all); box(0.75, 0.13, 0.1, brown, 0, -1.2, 0.36, all);
    box(0.28, 1.55, 0.16, brown, 0, 1.15, 0.1, all); box(0.44, 0.5, 0.14, dark, 0, 2.1, 0.08, all); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) ball(0.055, gold, s * 0.27, 1.95 + i * 0.15, 0.1, all);
    for (let i = -2; i <= 2; i++) box(0.012, 3.1, 0.012, white, i * 0.05, 0.35, 0.4, all); for (let i = 0; i < 6; i++) box(0.29, 0.025, 0.03, gold, 0, 0.6 + i * 0.2, 0.19, all);
    tick = (t) => { all.rotation.z = -0.5 + Math.sin(t * 3) * 0.18; };
  }
  g.userData.tick = tick; return g;
}

/* flat front pictures of the models, for the wall and for the machine's picture buttons */
export function painter(T) {
  const S = 384, r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(S, S, false);
  const scene = new T.Scene(), cam = new T.OrthographicCamera(-2.15, 2.15, 2.15, -2.15, 0.1, 50); cam.position.set(0, 0.1, 12);
  scene.add(new T.HemisphereLight(0xffffff, 0x8878a0, 0.85)); const d = new T.DirectionalLight(0xfff2dc, 0.55); d.position.set(-3, 5, 6); scene.add(d);
  const cache = new Map();
  return (noun, hex) => {
    const key = noun + hex; if (cache.has(key)) return cache.get(key);
    const m = makeCreature(T, noun, hex); m.userData.tick(0.35); scene.add(m); r.render(scene, cam); scene.remove(m);
    const c = document.createElement("canvas"); c.width = c.height = S; c.getContext("2d").drawImage(r.domElement, 0, 0);
    m.traverse((o) => o.geometry?.dispose()); cache.set(key, c); return c;
  };
}
