/* The first lesson of Whale Song, in 3D (standards 3u): a real-looking mouth with baleen, a jaw with teeth and the four whales.
   One zoom, one short line, spoken aloud, then the next. Also the living 3D sea behind the menus.
   createLesson(G, { THREE, renderer, lin }) -> { start(done), stop(), sea() } */
import { SPECIES, ORDER, buildWhale, skin } from "./whales.js?v=2";

const css = document.createElement("style"); css.textContent = `
.ws-lesson3{position:absolute;inset:0;z-index:15;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding:0 12px 14px;text-align:center;color:#fff;font-family:system-ui;cursor:pointer}
.ws-lesson3 h2{margin:0;max-width:460px;font:900 clamp(22px,6.6vw,32px)/1.15 system-ui;text-shadow:0 3px 14px #000,0 0 6px #000;animation:wl-up .5s}
.ws-lesson3 p{margin:6px 0 0;max-width:420px;font:800 16px/1.3 system-ui;color:#ffd23f;text-shadow:0 2px 8px #000;animation:wl-up .7s}
.ws-lesson3 .dots{position:absolute;top:10px;left:0;right:0;display:flex;justify-content:center;gap:5px}.ws-lesson3 .dots i{width:8px;height:8px;border-radius:5px;background:#ffffff55}.ws-lesson3 .dots i.on{width:22px;background:#ffd23f}
.ws-lesson3 .bar{display:flex;gap:12px;margin-top:12px}.ws-lesson3 button{min-height:50px;min-width:50px;border-radius:26px;border:0;padding:0 26px;font:900 17px system-ui;background:#ffd23f;color:#08202e;cursor:pointer;box-shadow:0 6px 18px #0009}
.ws-lesson3 button.ghost{background:rgba(5,20,36,.75);border:2px solid #ffffff77;color:#fff;padding:0 15px}
.pk-stage .pk-screen,.pk-stage .ex-pick{background:linear-gradient(180deg,rgba(2,16,31,.55),rgba(2,16,31,.12) 45%,rgba(2,16,31,.7))}
@keyframes wl-up{from{transform:translateY(20px);opacity:0}}
@media (prefers-reduced-motion:reduce){.ws-lesson3 *{animation:none!important}}`;
document.head.append(css);

export function createLesson(G, { THREE, renderer, lin }) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color: lin(color), roughness: 0.5, metalness: 0.05, side: THREE.DoubleSide, ...extra });
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b4f7c); scene.fog = new THREE.Fog(0x0b4f7c, 40, 130); /* background and fog are not re-encoded, so plain colours */
  const camera = new THREE.PerspectiveCamera(50, 1, 0.3, 400);
  scene.add(new THREE.HemisphereLight(0xbfeeff, 0x0a2a40, 1.0));
  const sun = new THREE.DirectionalLight(0xffffff, 0.9); sun.position.set(-4, 12, 9); scene.add(sun);
  const fill = new THREE.DirectionalLight(0x66d0ff, 0.45); fill.position.set(6, -6, 10); scene.add(fill);

  const dot = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 3, 32, 32, 30); g.addColorStop(0, "#fff"); g.addColorStop(0.55, "rgba(255,255,255,.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const cloud = (n, color, size, fn, opacity = 1) => { const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set(fn(i), i * 3); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    const m = new THREE.Points(g, new THREE.PointsMaterial({ color: lin(color), size, map: dot, transparent: true, opacity, depthWrite: false })); m.frustumCulled = false; m.userData.home = p.slice(); return m; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  /* the sea itself: drifting specks and soft light rays around wherever the camera looks */
  const specks = cloud(500, 0xbfe8ff, 0.16, () => [rnd(-30, 30), rnd(-20, 20), rnd(-25, 14)], 0.6); scene.add(specks);
  const rays = new THREE.Group(); scene.add(rays);
  for (let i = 0; i < 9; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(rnd(1.5, 4), 60), new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    r.position.set(-32 + i * 8, 8, rnd(-30, -14)); r.rotation.z = 0.25; rays.add(r); }

  /* a smooth body shape from nose to back: rows along x, the ring from a0 to a1 (0 = top) */
  function loft(x0, x1, w, h, a0, a1, map, groove = 0) {
    const rows = 60, sides = 80, pos = [], uv = [], idx = [];
    for (let i = 0; i <= rows; i++) { const t = i / rows; for (let j = 0; j <= sides; j++) { const a = a0 + ((a1 - a0) * j) / sides, k = 1 - groove * Math.max(0, Math.sin(a * 34)) * Math.min(1, t * 6);
      pos.push(x0 + (x1 - x0) * t, Math.cos(a) * h(t) * k, Math.sin(a) * w(t) * k); uv.push(a / (Math.PI * 2), 1 - t * 0.5); } }
    for (let i = 0; i < rows; i++) for (let j = 0; j < sides; j++) { const a = i * (sides + 1) + j, b = a + sides + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const tex = map ? skin(THREE, map) : null; if (tex) tex.wrapS = THREE.RepeatWrapping;
    return g.userData.mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.38, metalness: 0.1, emissive: lin(0x07121c), side: THREE.DoubleSide }), new THREE.Mesh(g, g.userData.mat);
  }
  const eye = (x, y, z) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 14), std(0xf4f6f7))); const p = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 14), std(0x05070a, { roughness: 0.05, metalness: 0.4 })); p.position.z = 0.16; g.add(p); g.position.set(x, y, z); return g; };

  /* ---------- the baleen mouth ---------- */
  const bal = new THREE.Group(); scene.add(bal);
  const bw = (t) => 2.7 * Math.pow(Math.min(1, t * 1.15 + 0.02), 0.5), bh = (t) => 0.35 + 2.1 * Math.pow(t, 0.8);
  bal.add(loft(-6, 4.5, bw, bh, -Math.PI / 2, Math.PI / 2, "blue"));
  bal.add(loft(-5.9, 4.4, (t) => bw(t) * 0.96, () => 0.12, -Math.PI / 2, Math.PI / 2, null));
  bal.children[1].material.color = lin(0xb8606a);
  const tail1 = loft(4.5, 12, (t) => bw(1) * (1 - t * 0.7), (t) => bh(1) * (1 - t * 0.65), -Math.PI, Math.PI, "blue"); bal.add(tail1);
  bal.add(eye(2.6, 0.55, bw(0.82) - 0.02));
  const hair = [], plateMat = std(0xe6d3a1, { roughness: 0.65 }), plateMat2 = std(0xc9ad74, { roughness: 0.65 });
  for (let i = 0; i < 46; i++) { const t = 0.06 + i * 0.0185, x = -6 + t * 10.5, hgt = 0.55 + Math.sin(Math.min(1, t * 1.05) * Math.PI) * 1.35;
    for (const s of [-1, 1]) { const z = s * bw(t) * 0.9, sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.55, 0); sh.quadraticCurveTo(0.42, -hgt * 0.55, 0.04, -hgt); sh.lineTo(0, 0);
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.075, bevelEnabled: false }); g.rotateY(Math.PI / 2 * s); const m = new THREE.Mesh(g, i % 2 ? plateMat : plateMat2); m.position.set(x, 0, z); bal.add(m);
      for (let k = 1; k < 7; k++) { const f = k / 7, in0 = 0.55 * (1 - f * f) * 0.95, y = -hgt * f; hair.push(x + 0.03, y, z - s * in0, x + rnd(-0.08, 0.12), y - 0.32, z - s * (in0 + 0.16)); } } }
  const hg = new THREE.BufferGeometry(); hg.setAttribute("position", new THREE.Float32BufferAttribute(hair, 3)); bal.add(new THREE.LineSegments(hg, new THREE.LineBasicMaterial({ color: lin(0xfff0c4) })));
  const jaw = new THREE.Group(); jaw.position.set(4.5, 0, 0); bal.add(jaw);
  const lw = (t) => bw(t) * 1.07, lh = (t) => 0.3 + 2.5 * Math.sin(Math.min(1, t * 0.9 + 0.04) * Math.PI * 0.62);
  const under = loft(-10.7, 0, lw, lh, Math.PI / 2, Math.PI * 1.5, "humpback", 0.07); jaw.add(under);
  const gum = loft(-10.6, 0, (t) => lw(t) * 0.95, (t) => lh(t) * 0.86, Math.PI / 2, Math.PI * 1.5, null); gum.material.color = lin(0x9c4552); jaw.add(gum);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), std(0xe0808c, { roughness: 0.4 })); tongue.scale.set(3.6, 0.55, 1.5); tongue.position.set(-4.6, -1.35, 0); jaw.add(tongue);
  const krill = cloud(420, 0xff8a70, 0.24, () => [rnd(-4.6, 1.5), rnd(-1.5, -0.25), rnd(-1.2, 1.2)]); bal.add(krill);
  const water = cloud(360, 0x7fe0ff, 0.2, () => [rnd(-4.5, 2), rnd(-1.6, -0.3), rnd(-1, 1)], 0.9); bal.add(water);

  /* ---------- the jaw with teeth ---------- */
  const toothed = new THREE.Group(); toothed.position.set(0, -60, 0); scene.add(toothed);
  const sw = (t) => 2.1 * Math.pow(Math.min(1, t * 5 + 0.08), 0.35), sht = (t) => 3.1 * Math.pow(Math.min(1, t * 4 + 0.15), 0.4);
  const top = loft(-6, 4, sw, sht, -Math.PI / 2, Math.PI / 2, "sperm"); toothed.add(top);
  const palate = loft(-5.95, 4, (t) => sw(t) * 0.98, () => 0.1, -Math.PI / 2, Math.PI / 2, null); palate.material.color = lin(0x8d7f7d); toothed.add(palate);
  toothed.add(loft(4, 12, (t) => sw(1) * (1 - t * 0.7), (t) => sht(1) * (1 - t * 0.7), -Math.PI, Math.PI, "sperm"));
  toothed.add(eye(2.4, 0.5, sw(0.84) - 0.02));
  const sjaw = new THREE.Group(); sjaw.position.set(2.6, -0.1, 0); toothed.add(sjaw);
  const jw = (t) => 0.35 + 0.75 * t * t, jawm = loft(-7.6, 0, jw, (t) => 0.4 + 0.5 * t, Math.PI / 2, Math.PI * 1.5, null); jawm.material.color = lin(0x8d8a8c); sjaw.add(jawm);
  const lip = loft(-7.55, 0, (t) => jw(t) * 0.94, () => 0.08, Math.PI / 2, Math.PI * 1.5, null); lip.material.color = lin(0xd98d93); sjaw.add(lip);
  const ivory = std(0xfff6dd, { roughness: 0.25 });
  for (let i = 0; i < 20; i++) for (const s of [-1, 1]) { const t = 0.04 + i * 0.04, m = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.62, 14), ivory); m.position.set(-7.6 + t * 7.6, 0.24, s * jw(t) * 0.7); m.rotation.z = -0.12; sjaw.add(m); }
  const rings = []; for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 8, 60), new THREE.MeshBasicMaterial({ color: 0x8ff6ff, transparent: true, opacity: 0, depthWrite: false })); r.rotation.y = Math.PI / 2; toothed.add(r); rings.push(r); }
  function squid() { const g = new THREE.Group(), m = std(0xd9566e, { emissive: lin(0x401018) });
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.85, 3, 24), m); body.rotation.z = Math.PI / 2; body.position.x = -1.2; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 18), m); head.position.x = 0.5; g.add(head);
    [-1, 1].forEach((s) => g.add(eye(0.6, 0.15, s * 0.6)));
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28, c = new THREE.CatmullRomCurve3([V(0.8, 0, 0), V(1.8, Math.sin(a) * 0.6, Math.cos(a) * 0.6), V(2.8, Math.sin(a) * 0.4, Math.cos(a) * 0.4), V(3.8, Math.sin(a) * 1.0, Math.cos(a) * 0.9)]); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 20, 0.12, 6), m)); }
    return g; }
  const sq = squid(); sq.position.set(-17, 0.5, 0); toothed.add(sq);

  /* ---------- the four whales, each with its food ---------- */
  const U = { uPhase: { value: 0 }, uAmp: { value: 0.45 }, uGulp: { value: 0 } };
  const fish = (color, size) => { const g = new THREE.Group(), m = std(color, { metalness: 0.45, roughness: 0.3 }), b = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), m); b.scale.set(0.6, 0.22, 0.14); g.add(b);
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.35, 3), m); t.rotation.z = Math.PI / 2; t.position.x = 0.7; t.scale.z = 0.3; g.add(t); g.scale.setScalar(size); return g; };
  const four = ORDER.map((id, i) => { const g = new THREE.Group(); g.position.set(0, -130 - i * 45, 0); scene.add(g);
    const w = buildWhale(THREE, id, U, lin); w.rotation.y = Math.PI / 2; g.add(w); const L = SPECIES[id].L, nose = -L / 2 - 2.6, food = SPECIES[id].food;
    if (food === "krill") g.add(cloud(500, 0xff8a70, 0.22, () => { const a = rnd(0, 6.28), r = Math.cbrt(Math.random()) * 1.7; return [nose + Math.cos(a) * r, rnd(-1, 1), Math.sin(a) * r]; }));
    else if (food === "squid") { const s = squid(); s.scale.setScalar(0.65); s.position.set(nose - 0.3, -0.5, 0.5); g.add(s); }
    else for (let k = 0; k < (food === "fish" ? 46 : 9); k++) { const f = fish(food === "fish" ? 0xc8dde8 : 0xf0a58a, food === "fish" ? 0.6 : 1.2); f.position.set(nose + rnd(-1.4, 1.4), rnd(-1.3, 1.3), rnd(-1, 1.4)); g.add(f); }
    return { g, w, L }; });

  /* ---------- the sea behind the menus ---------- */
  const show = new THREE.Group(); show.position.set(0, -340, 0); scene.add(show);
  const swimmers = [["humpback", 0, 2.5, -8, 1], ["orca", 12, -5, -15, 1.3], ["blue", -18, 8, -30, 0.8]].map(([id, x, y, z, v]) => { const w = buildWhale(THREE, id, U, lin); w.rotation.y = Math.PI / 2; w.position.set(x, y, z); show.add(w); return { w, y, v }; });

  /* ---------- the story: one zoom, one line ---------- */
  const at4 = (i) => ({ at: V(-1.2, -130 - i * 45, 0), r: four[i].L * 0.66 + 1.8, dir: V(-0.2, 0.12, 1) });
  const T = -60;
  const STEPS = [
    { at: V(-0.5, -0.4, 0), r: 8, dir: V(-0.55, 0.15, 1), open: 0, en: ["This whale has no teeth", "So how does it eat?"], es: ["Esta ballena no tiene dientes", "¿Y cómo come?"] },
    { at: V(-2.2, -1.6, 0), r: 6.4, dir: V(-0.55, 0.08, 1), open: 0.34, krill: "in", en: ["It opens a huge mouth", "Water and krill rush in"], es: ["Abre una boca enorme", "Entran agua y kril"] },
    { at: V(-1.6, -0.9, 1.6), r: 2.3, dir: V(-0.35, -0.12, 1), open: 0.34, krill: "held", en: ["This is baleen", "A giant comb, made like your nails"], es: ["Esto son las barbas", "Un peine gigante, como tus uñas"] },
    { at: V(-1.6, -1.2, 0.8), r: 4.6, dir: V(-0.45, 0.05, 1), open: 0.08, krill: "held", water: true, en: ["The water goes out", "The krill stay inside"], es: ["El agua sale", "El kril se queda dentro"] },
    { at: V(0, -1.2, 0), r: 6, dir: V(-0.5, 0.1, 1), open: 0.12, krill: "gulp", en: ["Gulp!", "The tongue pushes the krill down"], es: ["¡Glup!", "La lengua se traga el kril"] },
    { at: V(-0.8, T, 0), r: 8, dir: V(-0.55, 0.1, 1), jaw: 0.05, en: ["This whale has teeth", "A sperm whale"], es: ["Esta ballena tiene dientes", "Un cachalote"] },
    { at: V(-2.4, T - 2, 0), r: 3.4, dir: V(-0.5, 0.5, 1), jaw: 0.42, en: ["Teeth like cones", "Only in the bottom jaw"], es: ["Dientes como conos", "Solo en la mandíbula de abajo"] },
    { at: V(-11, T, 0), r: 9, dir: V(-0.1, 0.1, 1), jaw: 0.1, sound: "out", en: ["Click! Click!", "It sends sound into the dark"], es: ["¡Clic! ¡Clic!", "Lanza sonido a la oscuridad"] },
    { at: V(-16, T + 0.4, 0), r: 4.2, dir: V(0.2, 0.1, 1), jaw: 0.3, sound: "back", en: ["The echo finds a squid", "Its ears see in the dark"], es: ["El eco encuentra un calamar", "Con el oído ve en la oscuridad"] },
    { ...at4(0), en: ["Blue whale", "Baleen. It eats krill"], es: ["Ballena azul", "Barbas. Come kril"] },
    { ...at4(1), en: ["Humpback whale", "Baleen. It traps small fish"], es: ["Ballena jorobada", "Barbas. Atrapa peces pequeños"] },
    { ...at4(2), en: ["Sperm whale", "Teeth. It hunts squid"], es: ["Cachalote", "Dientes. Caza calamares"] },
    { ...at4(3), en: ["Orca", "Teeth. These ones eat salmon"], es: ["Orca", "Dientes. Estas comen salmón"] }
  ];

  let mode = null, i = 0, raf = 0, box = null, t0 = 0, last = 0, clock = 0, onDone = null;
  const camAt = V(0, 0, 0), camPos = V(0, 3, 30), wantAt = V(0, 0, 0), wantPos = V(0, 0, 0);
  const hush = () => { if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel(); };
  const speak = (text) => { if (!G.sfx.isOn?.() || typeof speechSynthesis === "undefined") return; hush(); const u = new SpeechSynthesisUtterance(text); u.lang = G.lang === "es" ? "es-ES" : "en-GB"; u.rate = 0.9; speechSynthesis.speak(u); };

  function aim(s, snap) {
    const asp = camera.aspect, half = Math.tan((camera.fov * Math.PI) / 360), d = s.r / (half * Math.min(1, asp));
    /* look a little under the subject, so it sits above the words */
    wantAt.copy(s.at); wantAt.y -= d * half * 0.2; wantPos.copy(s.dir).normalize().multiplyScalar(d).add(wantAt); if (snap) { camAt.copy(wantAt); camPos.copy(wantPos); }
  }
  function paint() {
    const s = STEPS[i], es = G.lang === "es", [line, small] = es ? s.es : s.en, end = i === STEPS.length - 1;
    box.innerHTML = `<div class="dots">${STEPS.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("")}</div><h2>${line}</h2><p>${small}</p><div class="bar"><button type="button" class="ghost" aria-label="${es ? "Escuchar" : "Listen"}">\uD83D\uDD0A</button><button type="button" class="go">${end ? (es ? "¡Al agua!" : "Dive in!") : (es ? "Sigue \u25B6" : "Next \u25B6")}</button></div>`;
    box.querySelector(".ghost").onclick = (e) => { e.stopPropagation(); speak(`${line}. ${small}`); }; box.querySelector(".go").onclick = (e) => { e.stopPropagation(); next(); }; box.querySelector(".go").focus({ preventScroll: true });
    aim(s); t0 = clock; speak(`${line}. ${small}`);
  }
  function next() { if (mode !== "lesson") return; if (i < STEPS.length - 1) { i++; G.sfx.play(i === 4 ? "pickup" : "whoosh"); paint(); if (i === 5 || i === 9) aim(STEPS[i], true); /* jump between scenes, glide within one */ } else { const fn = onDone; stop(); G.sfx.play("click"); fn?.(); } }

  function animate(dt) {
    const s = STEPS[i], age = clock - t0;
    jaw.rotation.z += ((s.open || 0) - jaw.rotation.z) * Math.min(1, dt * 2);
    sjaw.rotation.z += ((s.jaw || 0) - sjaw.rotation.z) * Math.min(1, dt * 2);
    const k = krill.geometry.attributes.position, kh = krill.userData.home; krill.visible = !!s.krill;
    for (let n = 0; n < k.count; n++) { const x = kh[n * 3], y = kh[n * 3 + 1], z = kh[n * 3 + 2];
      let f = s.krill === "in" ? Math.min(1, Math.max(0, age / 2.6 - (n % 90) / 180)) : 1;
      let px = x - (1 - f) * 9, py = y + Math.sin(clock * 5 + n) * 0.06 - (s.krill === "in" ? (1 - f) * 0.8 : 0), pz = z * (1 + (1 - f));
      if (s.krill === "gulp") { const g = Math.min(1, age / 2.2); px = x + (5 - x) * g; py = y * (1 - g * 0.5); pz = z * (1 - g); }
      k.setXYZ(n, px, py, pz); }
    k.needsUpdate = true; tongue.position.y = -1.35 + (s.krill === "gulp" ? Math.min(1, age) * 0.6 : 0);
    water.visible = !!s.water; if (s.water) { const w = water.geometry.attributes.position, h = water.userData.home; for (let n = 0; n < w.count; n++) { const f = (age * 0.45 + n / w.count * 3) % 1, side = h[n * 3 + 2] < 0 ? -1 : 1; w.setXYZ(n, h[n * 3] + f * 1.6, h[n * 3 + 1] - f * 0.7, h[n * 3 + 2] + side * f * 4.2); } w.needsUpdate = true; }
    rings.forEach((r, n) => { const f = (clock * 0.55 + n / rings.length) % 1; r.visible = !!s.sound; if (!s.sound) return;
      const out = s.sound === "out", x = out ? -6.2 - f * 11 : -15 + f * 9; r.position.set(x, out ? -0.2 : 0.4, 0); r.scale.setScalar(out ? 0.4 + f * 3.4 : 0.6 + f * 2); r.material.opacity = 0.75 * Math.sin(f * Math.PI); r.material.color.setHex(out ? 0x8ff6ff : 0xffb3c2); });
    sq.visible = i >= 7 && i <= 8; sq.position.y = 0.5 + Math.sin(clock * 1.6) * 0.25;
  }

  function frame(now) {
    if (!mode) return;
    /* menus: the sea only shows while a menu is up, so the whales in play are never disturbed */
    if (mode === "sea" && !G.stage.querySelector(".pk-screen,.ex-pick")) { stop(); return; }
    if (mode === "lesson" && !box.isConnected) { stop(); return; }
    raf = requestAnimationFrame(frame); const dt = Math.min(0.05, Math.max(0, (now - (last || now)) / 1000)); last = now; clock += dt;
    const cv = renderer.domElement, asp = cv.clientWidth / Math.max(1, cv.clientHeight); if (Math.abs(asp - camera.aspect) > 0.001) { camera.aspect = asp; camera.updateProjectionMatrix(); if (mode === "lesson") aim(STEPS[i]); }
    U.uPhase.value += dt * 2.6; four.forEach((f, n) => { f.w.userData.swim(clock); f.g.position.y = -130 - n * 45 + (still ? 0 : Math.sin(clock + n) * 0.2); });
    if (mode === "sea") { swimmers.forEach((m, n) => { m.w.userData.swim(clock + n); m.w.position.x -= dt * m.v; if (m.w.position.x < -30) m.w.position.x = 30; m.w.position.y = m.y + Math.sin(clock * 0.5 + n * 2) * 0.8; });
      camera.position.set(0, -340, 24); camera.lookAt(0, -340, 0); }
    else { animate(dt); const e = still ? 1 : Math.min(1, dt * 2.6); camAt.lerp(wantAt, e); camPos.lerp(wantPos, e); camera.position.copy(camPos); if (!still) camera.position.x += Math.sin(clock * 0.4) * d0(); camera.lookAt(camAt); }
    specks.position.set(camera.position.x, camera.position.y - (still ? 0 : (clock * 0.3) % 6), 0); rays.position.set(camera.position.x, camera.position.y, 0);
    renderer.render(scene, camera);
  }
  const d0 = () => camPos.distanceTo(camAt) * 0.012;

  function stop() { mode = null; cancelAnimationFrame(raf); hush(); if (box) { box.remove(); box = null; } }
  function sea() { if (mode) return; mode = "sea"; last = 0; camera.aspect = 0; raf = requestAnimationFrame(frame); }
  function start(done) {
    stop(); mode = "lesson"; onDone = done; i = 0; last = 0; const cv = renderer.domElement; camera.aspect = cv.clientWidth / Math.max(1, cv.clientHeight); camera.updateProjectionMatrix();
    box = document.createElement("div"); box.className = "ws-lesson3"; box.onclick = next; G.stage.append(box); aim(STEPS[0], true); camPos.multiplyScalar(1.02); paint(); raf = requestAnimationFrame(frame);
  }
  return { start, stop, sea, get step() { return i; }, next, get open() { return mode === "lesson"; } };
}
