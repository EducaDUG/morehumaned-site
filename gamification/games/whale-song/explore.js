/* Explore the seas: swim as a whale that really lives there, along reefs, meadows, caves and ice: eat, breathe, steer round rocks. Tap a label to discover it.
   createExplorer(G, { THREE, renderer, lin, music }) returns { menu(back), stop(), frame-free }. It runs its own scene and loop. */
import { kit } from "./life.js?v=2";
import { ITEMS, SEAS } from "./seas.js?v=2";
import { SPECIES, buildWhale } from "./whales.js?v=2";
import { createSurface } from "./surface.js?v=3";
import { WHALE, LOOK, AIR } from "./info.js?v=1";
const BREATH = 6;

const EATS = { krill: ["krill", "kril"], silver: ["small fish", "peces pequeños"], squid: ["squid", "calamares"] };
/* solid things: how wide each one is, and how far up its middle sits */
const SOLID = { rocks: [3.4, 1.6], brain: [1.8, 0.8], table: [1.8, 1.4], cauliflower: [1.5, 0.8], mussels: [1.8, 0.6], oysters: [1.6, 0.4], clam: [1.8, 0.8], sponge: [1.3, 1.2], glass: [1.3, 1.8], black: [1.5, 2], staghorn: [1.7, 1], mushroom: [1.6, 0.3], ice: [7, 0] };
const CAVE = 1.75;

const TX = {
  en: { title: "Explore the seas", pick: "Choose a sea. You are a whale that lives there: eat, breathe and discover.", rock: "Rocks ahead! Your whale swims round them", seek: "Rocks ahead! Your whale steers round them to find the way into the cave", air: "Low on air! Swim up to breathe", hungry: (f) => `Your whale is hungry. Find the ${f}`, food: (f) => `Food! ${f} ahead`, up: "Breathe", yum: (f) => `Gulp! ${f}`, breathe: "Whoosh! A fresh breath", oxy: (n) => `Oxygenating blood at the surface\u2026 O\u2082 ${n}%`, rise: "Up you go for air", back: "Back", found: "Found", stop: "Stop and look", go: "Swim on", leave: "Other seas", over: (n) => `Over there: ${n}`, cave: "Over there! Steer into the underwater cave", inside: "You are inside the cave. Look around!", drag: "Drag to steer. Tap a label to learn.", ok: "Keep exploring", listen: "Listen", you: (n) => `You are a ${n.toLowerCase()}`, all: "You discovered this whole sea!", done: "Explorer" },
  es: { title: "Explora los mares", pick: "Elige un mar. Eres una ballena que vive allí: come, respira y descubre.", rock: "¡Rocas! Tu ballena las rodea", seek: "¡Rocas! Tu ballena las esquiva para encontrar la entrada de la cueva", air: "¡Poco aire! Sube a respirar", hungry: (f) => `Tu ballena tiene hambre. Busca ${f}`, food: (f) => `¡Comida! ${f} delante`, up: "Respirar", yum: (f) => `¡Ñam! ${f}`, breathe: "¡Fuuu! Aire fresco", oxy: (n) => `Oxigenando la sangre en la superficie\u2026 O\u2082 ${n}%`, rise: "Subes a por aire", back: "Volver", found: "Descubierto", stop: "Parar y mirar", go: "Seguir", leave: "Otros mares", over: (n) => `Allí: ${n}`, cave: "¡Allí! Entra en la cueva submarina", inside: "Estás dentro de la cueva. ¡Mira!", drag: "Arrastra para dirigir. Toca una etiqueta.", ok: "Seguir explorando", listen: "Escuchar", you: (n) => `Eres ${n === "Orca" || n.startsWith("Ballena") ? "una" : "un"} ${n.toLowerCase()}`, all: "¡Has descubierto todo este mar!", done: "Explorador" }
};
const SEG = 46, FLOOR = -18;

export function createExplorer(G, { THREE, renderer, lin, music, seat = { i: 0 } }) {
  const T = () => TX[G.lang], name = (k) => ITEMS[k][G.lang === "es" ? 1 : 0], fact = (k) => ITEMS[k][G.lang === "es" ? 3 : 2];
  const css = document.createElement("style"); css.textContent = `
  .ex{position:absolute;inset:0;z-index:8;pointer-events:none;color:#fff;font-family:system-ui;overflow:hidden}.ex button{pointer-events:auto;cursor:pointer;font-family:system-ui}
  .ex-top{position:absolute;left:8px;right:8px;top:8px;background:rgba(3,18,34,.8);border:1px solid #5ef2ff66;border-radius:16px;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;font:800 14px system-ui}.ex-top b{color:#5ef2ff}.ex-top{flex-wrap:wrap}.ex-top button{background:none;border:0;padding:4px 0;color:inherit;font:inherit}.ex-top .ex-who{flex-basis:100%;border:1.5px solid #ffd23f;border-radius:999px;color:#ffe9a0;padding:6px}
  .ex-lab{position:absolute;left:0;top:0;transform:translate(-50%,-100%);border:2px solid #5ef2ff;background:rgba(3,18,34,.86);color:#fff;border-radius:999px;padding:7px 12px;font:800 12.5px system-ui;white-space:nowrap}.ex-lab:after{content:"";position:absolute;left:50%;top:100%;width:2px;height:14px;background:#5ef2ff}.ex-lab.got{border-color:#ffd23f;color:#ffe9a0}
  .ex-coach{position:absolute;left:12px;right:12px;bottom:78px;text-align:center;font:800 14px system-ui;background:rgba(3,18,34,.86);border:2px solid #ffd23f;border-radius:14px;padding:8px}.ex-coach:empty{display:none}
  .ex-bot{position:absolute;left:8px;right:8px;bottom:12px;display:flex;gap:8px;justify-content:center}.ex-bot button,.ex-card button{border:2px solid #5ef2ff;background:rgba(3,18,34,.92);color:#fff;border-radius:999px;padding:10px 12px;font:900 13px system-ui;white-space:nowrap}
  .ex-card{position:absolute;left:14px;right:14px;bottom:70px;pointer-events:auto;background:rgba(3,18,34,.97);border:2px solid #ffd23f;border-radius:20px;padding:14px 16px;text-align:center;font:600 15px/1.45 system-ui}.ex-card h3{margin:0 0 6px;color:#ffd23f;font:900 19px system-ui}.ex-card button{margin:6px 4px 0}
  .ex-pick{position:absolute;inset:0;pointer-events:auto;overflow:auto;padding:14px;text-align:center;background:radial-gradient(120% 80% at 50% 0,#0e5a80,#02101f 75%);font:600 14px/1.45 system-ui}.ex-pick h2{color:#5ef2ff;margin:4px 0}.ex-sea{display:flex;gap:12px;align-items:center;width:100%;max-width:440px;margin:8px auto;text-align:left;border:2px solid #5ef2ff66;border-radius:16px;background:#04243a;color:#fff;padding:10px 12px}.ex-sea i{font:400 30px system-ui;font-style:normal}.ex-sea b{display:block;font:900 16px system-ui}.ex-sea span{font-size:12.5px;opacity:.85}.ex-sea em{margin-left:auto;font:900 13px system-ui;font-style:normal;color:#ffd23f;white-space:nowrap}
  .ex-back{border:2px solid #5ef2ff;background:none;color:#fff;border-radius:999px;padding:10px 20px;font:900 14px system-ui;margin-top:8px}.ex-win{position:absolute;left:0;right:0;top:70px;text-align:center;font:900 26px system-ui;text-shadow:0 0 18px #5ef2ff,0 2px 6px #000}`; document.head.append(css);
  const make = kit(THREE, lin);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(66, 1, 0.1, 260);
  const hemi = new THREE.HemisphereLight(0xcff4ff, 0x26404a, 0.85), sun = new THREE.DirectionalLight(0xfff4e0, 0.9), lamp = new THREE.PointLight(0xdff6ff, 0.6, 26, 1.5); sun.position.set(5, 14, 7); scene.add(hemi, sun, lamp);
  let E = null, root = null, pick = null, raf = 0, keys = {}, drag = null;
  const dot = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(235,252,255,1)"); g.addColorStop(1, "rgba(235,252,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const store = () => { try { return JSON.parse(localStorage.getItem("pl-whale-seas") || "{}"); } catch { return {}; } };
  const save = (id, list) => { try { const s = store(); s[id] = [...list]; localStorage.setItem("pl-whale-seas", JSON.stringify(s)); } catch {} };
  const kinds = (sea) => [...new Set(sea.stops.flatMap((s) => [...s.floor, ...s.swim.map((a) => a[0])]))];

  function whale(sea) {
    const g = new THREE.Group(), U = { uPhase: { value: 0 }, uAmp: { value: 0.5 }, uGulp: { value: 0 } }, w = buildWhale(THREE, sea.whale, U, lin); w.scale.setScalar(6 / SPECIES[sea.whale].L); g.add(w);
    const n = 70, pos = new Float32Array(n * 3), bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); const spout = new THREE.Points(bg, new THREE.PointsMaterial({ map: dot, size: 0.5, transparent: true, depthWrite: false })); spout.visible = false; spout.frustumCulled = false; g.add(spout);
    g.userData = { U, body: w, spout, pos }; return g; }
  function build(sea) {
    const world = new THREE.Group(); scene.add(world); const len = sea.stops.length * SEG, things = [], water = lin(sea.water);
    scene.background = water.clone(); scene.fog = new THREE.Fog(water.clone(), 16, sea.icy ? 56 : 64);
    const floorGeo = new THREE.PlaneGeometry(130, 130, 64, 64); floorGeo.rotateX(-Math.PI / 2); const p = floorGeo.attributes.position, col = new Float32Array(p.count * 3), base = lin(sea.sand);
    for (let i = 0; i < p.count; i++) { p.setY(i, Math.sin(p.getX(i) * 0.31) * 0.35 + Math.cos(p.getZ(i) * 0.27) * 0.4 + Math.max(0, Math.abs(p.getX(i)) - 22) * 0.45); const k = 0.55 + Math.random() * 0.3; col.set([base.r * k, base.g * k, base.b * k], i * 3); } floorGeo.setAttribute("color", new THREE.BufferAttribute(col, 3)); floorGeo.computeVertexNormals();
    const floor = new THREE.Mesh(floorGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, emissive: base.clone().multiplyScalar(0.05) })); floor.position.y = FLOOR; world.add(floor);
    const surf = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshBasicMaterial({ color: sea.icy ? 0xbfe4f4 : 0x8fe0f4, transparent: true, opacity: sea.icy ? 0.5 : 0.28, side: THREE.DoubleSide, depthWrite: false })); surf.rotation.x = Math.PI / 2; surf.position.y = 0.5; world.add(surf);
    const rayM = new THREE.MeshBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const rays = [...Array(9)].map((_, i) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 2.2, 26, 10, 1, true), rayM); r.position.set((Math.random() - 0.5) * 34, -10, -i * 8); r.rotation.z = 0.2; world.add(r); return r; });
    const n = 900, sp = new Float32Array(n * 3); for (let i = 0; i < n; i++) sp.set([(Math.random() - 0.5) * 40, FLOOR + Math.random() * 18, -Math.random() * 60], i * 3); const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); const snow = new THREE.Points(sg, new THREE.PointsMaterial({ map: dot, size: 0.14, transparent: true, depthWrite: false })); snow.frustumCulled = false; world.add(snow);
    const add = (type, x, y, z, label, scale = 1) => { const t = make(type); t.g.position.set(x, y, z); t.g.scale.multiplyScalar(scale); world.add(t.g); const o = { ...t, type, label, x, y, z, k: scale, ph: Math.random() * 6 }; things.push(o); return o; };
    sea.stops.forEach((stop, si) => { const z0 = -(si * SEG) - 16, hasCave = stop.floor.includes("cave");
      if (hasCave) add("cave", 0, FLOOR - 0.3, z0 - 22, true, CAVE);
      stop.floor.filter((t) => t !== "cave").forEach((type, i) => { const side = i % 2 ? 1 : -1, wide = type === "seagrass" ? 7 : 4.6; add(type, side * (wide + Math.random() * 2.5), FLOOR, hasCave ? z0 - 40 - i * 1.6 : z0 - 5 - i * (SEG / (stop.floor.length + 1)) - Math.random() * 3, true, 1.15); });
      /* extra copies without labels make the floor lush */
      const pool = stop.floor.filter((t) => !["cave", "seagrass", "kelp", "octopus", "clam"].includes(t)); for (let i = 0; i < 30 && pool.length; i++) add(pool[i % pool.length], (i % 2 ? 1 : -1) * ((hasCave ? 17 : 7) + Math.random() * 12), FLOOR, z0 - Math.random() * SEG, false, 0.7 + Math.random() * 0.8);
      stop.swim.forEach(([type, h], i) => { const big = ["whaleshark", "basking", "finwhale", "bowhead", "greenland", "ice", "manta", "minke"].includes(type), still = type === "clownfish"; const x = still ? -5.5 : type === "ice" ? (i % 2 ? 9 : -9) : (i % 2 ? 1 : -1) * (big ? 9 : 4 + Math.random() * 3); add(type, x, FLOOR + h, z0 - (still ? 8 : 10 + i * 11), type !== "ice" || i === 0 || true); }); });
    /* clownfish live in the first anemone */
    things.filter((t) => t.type === "clownfish").forEach((c) => { const a = things.find((t) => t.type === "anemone" && t.label && Math.abs(t.z - c.z) < SEG); if (a) { c.x = a.x; c.z = a.z; c.y = FLOOR + 2.3; } });
    things.filter((t) => t.type === "octopus").forEach((t) => (t.y = FLOOR));
    /* the food this whale hunts, along the way */
    const meals = []; sea.stops.forEach((st, si) => [0, 1].forEach((n) => { const y = sea.food === "squid" ? FLOOR + 4 + n * 2 : FLOOR + 6 + n * 3; const m = add(sea.food, (Math.random() - 0.5) * 9, y, -(si * SEG) - 12 - n * 20, false, 0.8); m.meal = true; if (si % 2 === 0 && n === 1 && st.floor.includes("cave")) m.x = 0; meals.push(m); }));
    return { world, floor, surf, rays, snow, things, len, meals };
  }

  function start(sea) {
    G.closeScreen(); closePick(); stop(); const B = build(sea), sub = whale(sea); B.world.add(sub); B.sky = createSurface(THREE, B.world, sea.id, lin); camera.far = 900; camera.updateProjectionMatrix();
    root = G.el("", "ex"); root.innerHTML = `<div class="ex-top"><button type="button" class="ex-sn"><b>${sea.icon} ${sea[G.lang]} \u24D8</b></button><button type="button" class="ex-m"></button><span class="ex-n"></span><button type="button" class="ex-who">\uD83D\uDC0B ${T().you(WHALE[sea.whale][G.lang][0])} \u24D8</button></div><div class="ex-labs"></div><div class="ex-coach" role="status"></div><div class="ex-bot"><button type="button" data-up>\u2B06 ${T().up}</button><button type="button" data-stop></button><button type="button" data-leave>${T().leave}</button></div>`; G.stage.append(root);
    E = { sea, ...B, sub, x: 0, y: -12, z: 0, vx: 0, vy: 0, t: 0, halt: false, card: null, found: new Set(store()[sea.id] || []), labs: new Map(), last: 0, show: null, all: kinds(sea), air: 100, fed: 60, eaten: 0, rising: false, say: "", sayT: 0 };
    root.querySelector(".ex-who").onclick = () => info(...WHALE[sea.whale][G.lang]); root.querySelector(".ex-sn").onclick = () => info(sea[G.lang], LOOK[sea.id][G.lang]); root.querySelector(".ex-m").onclick = () => info(...AIR[G.lang]);
    root.querySelector("[data-leave]").onclick = () => { G.sfx.play("click"); menu(); };
    const hb = root.querySelector("[data-stop]"); const paintStop = () => (hb.textContent = E.halt ? "\u25B6 " + T().go : "\u23F8 " + T().stop); hb.onclick = () => { E.halt = !E.halt; G.sfx.play("click"); paintStop(); }; paintStop();
    root.querySelector("[data-up]").onclick = () => { E.rising = true; E.want = true; E.dive = false; G.sfx.play("click"); };
    count(); music.start(); camera.position.set(0, -9, 10); raf = requestAnimationFrame(frame);
  }
  const count = () => (root.querySelector(".ex-n").textContent = `\u2605 ${T().found} ${E.all.filter((k) => E.found.has(k)).length}/${E.all.length}`);
  function hush() { if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel(); }
  function open(type) {
    if (!E || E.show) return; const fresh = !E.found.has(type); E.found.add(type); save(E.sea.id, E.found); count(); info(name(type), fact(type), fresh ? "coin" : "click");
  }
  function info(title, text, sound = "click") {
    if (!E || E.show) return; if (E.card) E.card.remove(); hush(); G.sfx.play(sound);
    const card = (E.card = document.createElement("div")); card.className = "ex-card"; card.setAttribute("role", "dialog"); card.innerHTML = `<h3>${title}</h3><div>${text}</div><button type="button" data-say>\uD83D\uDD0A ${T().listen}</button><button type="button" data-ok>${T().ok}</button>`; root.append(card);
    card.querySelector("[data-say]").onclick = () => { if (!G.sfx.isOn() || typeof speechSynthesis === "undefined") return G.toast("\uD83D\uDD07", 1200); hush(); const u = new SpeechSynthesisUtterance(`${title}. ${text}`); u.lang = G.lang === "es" ? "es-ES" : "en-GB"; u.rate = 0.95; speechSynthesis.speak(u); };
    card.querySelector("[data-ok]").onclick = () => { hush(); card.remove(); E.card = null; if (E.all.every((k) => E.found.has(k)) && !E.done) celebrate(); };
  }
  /* everything found: the camera flies all the way round your submarine while the sea lights up */
  function celebrate() { E.done = true; E.show = { t0: performance.now() }; G.sfx.play("win"); root.querySelectorAll(".ex-labs,.ex-coach,.ex-bot,.ex-top").forEach((n) => (n.style.display = "none")); const w = document.createElement("div"); w.className = "ex-win"; w.textContent = T().all; root.append(w); }

  const v = new THREE.Vector3();
  function frame(now) {
    if (!E) return; raf = requestAnimationFrame(frame); const dt = Math.max(0, Math.min(0.05, (now - (E.last || now)) / 1000)); E.last = now; E.t += dt;
    const w = G.stage.clientWidth, h = G.stage.clientHeight; if (renderer.domElement.width === 0) renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h); camera.fov = camera.aspect < 0.8 ? 70 : 56; camera.updateProjectionMatrix();
    let ix = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), iy = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0); if (drag) { ix = Math.max(-1, Math.min(1, (drag.x - drag.x0) / 55)); iy = Math.max(-1, Math.min(1, -(drag.y - drag.y0) / 55)); }
    const speed = E.card || E.halt || E.show ? 0 : E.breath ? 1.1 : 3.6; E.vx += (ix * 7 - E.vx) * Math.min(1, dt * 3); E.vy += (iy * 5 - E.vy) * Math.min(1, dt * 3);
    E.z -= speed * dt * (E.fed < 15 ? 0.75 : 1); E.x = Math.max(-13, Math.min(13, E.x + E.vx * dt)); if (!E.breath) E.y = Math.max(FLOOR + 2, Math.min(-1.2, E.y + E.vy * dt));
    if (E.breath && !speed) E.breath.t0 += dt;
    if (speed) { life(dt, iy); if (!E.breath) avoid(dt); }
    /* caves and the dive loop: everything behind comes round again ahead */
    let caveAhead = null, inCave = null;
    E.things.forEach((o) => { if (o.z > E.z + 18) { o.z -= E.len; o.gone = false; } const rel = o.z - E.z; o.g.visible = !o.gone && rel < 16 && rel > (o.meal ? -170 : -74); if (o.meal && !o.lit) { o.lit = true; o.g.traverse((q) => { if (q.material) { q.material = q.material.clone(); q.material.fog = false; } }); } if (o.type === "cave") { if (rel < 18 && rel > -18) inCave = o; else if (rel <= -18 && rel > -52) caveAhead = o; } if (!o.g.visible) return; o.tick(E.t + o.ph);
      const swims = !o.meal && o.y > FLOOR + 0.5 && o.type !== "cave" && o.type !== "clownfish" && o.type !== "ice"; let x = o.x, y = o.y, z = o.z; if (swims) { const a = E.t * 0.22 + o.ph; x += Math.sin(a) * 3; z += Math.cos(a) * 3; y += Math.sin(E.t * 0.7 + o.ph) * 0.35; o.g.rotation.y = Math.atan2(-Math.cos(a), Math.sin(a)); } o.g.position.set(x, y, z); });
    E.sub.position.set(E.x, E.y + (E.breath ? Math.sin(E.t * 1.6) * 0.12 : 0), E.z); E.sub.rotation.set(E.breath ? Math.sin(E.t * 1.6) * 0.03 : E.vy * 0.07, -E.vx * 0.06, -E.vx * 0.035);
    const W = E.sub.userData; W.U.uPhase.value += dt * (speed ? 3.4 : 1.5); W.U.uAmp.value = speed ? 0.55 : 0.25; W.U.uGulp.value = Math.max(0, W.U.uGulp.value - dt * 1.4); W.body.userData.swim(E.t); spoutTick(W);
    E.floor.position.z = E.z - 40; E.surf.position.z = E.z - 40; E.rays.forEach((r) => { if (r.position.z > E.z + 10) r.position.z -= 72; });
    const a = E.snow.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let z = a.getZ(i); if (z > E.z + 12) z -= 60; else if (z < E.z - 50) z += 60; a.setZ(i, z); } a.needsUpdate = true;
    lamp.position.set(E.x, E.y + 1, E.z - 2); lamp.intensity = inCave ? 1.3 : 0.2;
    if (E.breath && !E.show) { v.set(E.x + 5.5, 3.9, E.z + 8.2); camera.position.lerp(v, Math.min(1, dt * 3.5)); camera.position.z -= speed * dt * 0.9; camera.lookAt(E.x - 0.5, 1.2, E.z - 5); }
    else if (E.show) { const s = (now - E.show.t0) / 1000, k = Math.min(1, s / 8), ang = k * k * (3 - 2 * k) * Math.PI * 2, rad = 7 + Math.sin(k * Math.PI) * 9; camera.position.set(E.x + Math.sin(ang) * rad, Math.min(-1, E.y + 2.5 + Math.sin(k * Math.PI) * 6), E.z + Math.cos(ang) * rad); camera.lookAt(E.x, E.y - 0.5, E.z); hemi.intensity = 0.85 + Math.sin(k * Math.PI) * 0.6; if (s > 9) { hemi.intensity = 0.85; E.show = null; root.querySelector(".ex-win").remove(); root.querySelectorAll(".ex-labs,.ex-coach,.ex-bot,.ex-top").forEach((n) => (n.style.display = "")); } }
    else { const back = inCave ? 9 : 11.5; const mode = inCave ? 0 : seat.i; v.set(inCave ? E.x * 0.7 : E.x, Math.min(inCave ? inCave.y + 5.8 : -0.8, E.y + (inCave ? 1 : 3.6)), E.z + back); if (mode === 1) v.set(E.x, Math.min(-0.8, E.y + 1.3), E.z - 3); else if (mode === 2) v.set(E.x, Math.min(-0.8, E.y + 11), E.z + 7); else if (mode === 3) v.set(E.x + 17, Math.min(-0.8, E.y + 1.8), E.z - 1); E.sub.visible = mode !== 1; camera.position.x += (v.x - camera.position.x) * Math.min(1, dt * 4); camera.position.y += (v.y - camera.position.y) * Math.min(1, dt * 4); camera.position.z += (v.z - camera.position.z) * Math.min(1, dt * 6) - speed * dt * 0.9; if (mode === 3) camera.lookAt(E.x, E.y, E.z); else if (mode === 2) camera.lookAt(camera.position.x, E.y - 2, E.z - 3); else camera.lookAt(camera.position.x, E.y - (inCave ? 0.2 : mode === 1 ? -0.4 : 0.6), E.z - (mode === 1 ? 20 : 12)); }
    const up = camera.position.y > 0.75; E.sky.view(scene, up); E.sky.tick(dt, E.t, E.x, E.z); E.surf.visible = !up; E.snow.visible = !up; E.rays.forEach((r) => (r.visible = !up));
    camera.updateMatrixWorld(); labels(w, h); root.querySelector(".ex-labs").style.visibility = E.breath ? "hidden" : ""; guide(caveAhead, inCave);
    renderer.render(scene, camera);
  }
  /* air runs down, hunger grows; the surface and a mouthful fill them again. No fail: a tired whale just rises or slows */
  function say(text, s = 2.2) { E.say = text; E.sayT = E.t + s; }
  function life(dt, iy) {
    if (!E.breath) E.air = Math.max(0, E.air - dt * 2.4); E.fed = Math.max(0, E.fed - dt * 1.3);
    if (E.air <= 0 && !E.rising) { E.rising = true; say(T().rise); }
    if (E.rising) { E.y = Math.min(-1.2, E.y + dt * 8); if (iy < -0.4 && E.air > 0) E.rising = false; }
    /* a real breath takes time: stay at the top, blow, and let the blood fill with oxygen */
    if (!E.breath && !E.dive && E.y > -2.6 && (E.air < 85 || E.want)) { E.breath = { t0: E.t, from: E.air, blows: 0 }; E.want = false; E.rising = false; }
    if (E.breath) { const u = (E.t - E.breath.t0) / BREATH; E.y += (0.55 - E.y) * Math.min(1, dt * 3); E.vy = 0; E.air = Math.min(100, E.breath.from + (100 - E.breath.from) * u);
      if (E.breath.blows < 2 && u > (E.breath.blows ? 0.52 : 0.1)) { E.breath.blows++; E.sky.blow(E.x, E.z, E.sea.whale === "sperm"); G.sfx.play("whoosh"); }
      say(T().oxy(Math.round(E.air)), 0.3); if (u >= 1) { E.air = 100; E.breath = null; E.dive = true; G.sfx.play("pickup"); say(T().breathe); } }
    if (E.dive) { E.y -= dt * 4; if (E.y < -6 || iy > 0.5) E.dive = false; }
    for (const m of E.meals) { if (!m.gone && Math.abs(m.z - (E.z - 3)) < 2.6 && Math.hypot(m.x - E.x, m.y - E.y) < 3.2) { m.gone = true; m.g.visible = false; E.fed = Math.min(100, E.fed + 30); E.eaten++; E.sub.userData.U.uGulp.value = 1; G.sfx.play("coin"); say(T().yum(EATS[E.sea.food][G.lang === "es" ? 1 : 0])); } }
    const m = `O\u2082 ${Math.round(E.air)}%  \uD83C\uDF74 ${E.eaten}`, el = root.querySelector(".ex-m"); if (el.textContent !== m) el.textContent = m; el.style.color = E.air < 30 || E.fed < 20 ? "#ff9a7a" : "";
  }
  function spoutTick(W) { const u = E.t - (E.spoutAt ?? -9); W.spout.visible = u < 1.3; if (!W.spout.visible) return; for (let i = 0; i < W.pos.length; i += 3) { const k = i / 3, a = k * 2.4, up = (k % 10) / 10; W.pos[i] = Math.cos(a) * up * u; W.pos[i + 1] = 0.6 + u * (1.5 + (k % 7) * 0.4) - u * u; W.pos[i + 2] = -1.2 + Math.sin(a) * up * u; } W.spout.geometry.attributes.position.needsUpdate = true; }
  /* rock is solid: the whale sees it coming and turns, and can never pass through it */
  function avoid(dt) {
    let rocks = false, cave = false;
    for (const o of E.things) {
      const rel = o.z - E.z;
      if (o.type === "cave") {
        if (rel > -52 && rel < 18) { const floor = o.y, inside = rel > -34, k = inside ? 1 : dt * 1.6, tx = Math.max(-4.5, Math.min(4.5, E.x)), ty = Math.max(floor + 2.4, Math.min(floor + 6, E.y)); if (tx !== E.x || ty !== E.y) cave = true; E.x += (tx - E.x) * k; E.y += (ty - E.y) * k; E.rising = false; if (rel > -18) E.air = Math.max(E.air, 12); }
        continue; }
      const solid = SOLID[o.type]; if (!solid || rel > 4 || rel < -22) continue;
      const r = solid[0] * o.k, cy = (o.type === "ice" ? o.g.position.y : o.y + solid[1] * o.k), reach = r + 2;
      /* check the whale from nose to tail */
      for (const along of [-3, 0, 2.6]) {
        const dz = o.z - (E.z + along), ahead = along === -3 && dz < 0 && dz > -12, near = Math.abs(dz) < reach; if (!near && !ahead) continue;
        let dx = E.x - o.x, dy = E.y - cy; const d = Math.hypot(dx, dy) || 0.01, want = near ? Math.sqrt(reach * reach - dz * dz) : reach;
        if (d >= want) continue; rocks = true; if (Math.abs(dx) < 0.2) dx = o.x > 0 ? -0.2 : 0.2; if (o.type !== "ice" && dy < 0.6) dy = 0.6; const n = Math.hypot(dx, dy), push = (want - d) * (near ? 1 : Math.min(1, dt * 2.2)); E.x += (dx / n) * push; E.y += (dy / n) * push;
      }
    }
    if (cave) say(T().seek, 0.6); else if (rocks && E.sayT < E.t) say(T().rock, 0.8);
  }
  /* at most five labels, nearest first, never on top of each other */
  function labels(w, h) {
    const box = root.querySelector(".ex-labs"), shown = [], used = new Set(), list = E.things.filter((o) => o.label && o.g.visible).map((o) => ({ o, d: E.z - o.z })).filter((c) => c.d > -3 && c.d < 34).sort((p, q) => (E.found.has(p.o.type) - E.found.has(q.o.type)) || p.d - q.d);
    if (!E.card && !E.show) for (const { o } of list) { if (shown.length >= 5 || used.has(o.type)) continue; v.copy(o.g.position); v.y += o.type === "cave" ? 6.4 : Math.min(o.h, 6); v.project(camera); const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h; if (v.z > 1 || x < 20 || x > w - 20 || y < 140 || y > h - 140) continue; const half = name(o.type).length * 3.8 + 16, cx = Math.max(half + 4, Math.min(w - half - 4, x)); if (shown.some((s) => Math.abs(s.x - cx) < half + s.half && Math.abs(s.y - y) < 40)) continue; shown.push({ x: cx, y, half, type: o.type }); used.add(o.type); }
    E.labs.forEach((el, type) => { if (!used.has(type)) el.style.display = "none"; });
    shown.forEach((s) => { let el = E.labs.get(s.type); if (!el) { el = document.createElement("button"); el.type = "button"; el.className = "ex-lab"; el.onclick = () => open(s.type); box.append(el); E.labs.set(s.type, el); } const got = E.found.has(s.type), txt = (got ? "\u2713 " : "\uD83D\uDD0D ") + name(s.type); if (el.textContent !== txt) el.textContent = txt; el.classList.toggle("got", got); el.style.display = ""; el.style.left = s.x + "px"; el.style.top = s.y - 12 + "px"; });
  }
  /* the guide points out what is coming */
  function guide(cave, inCave) {
    const coach = root.querySelector(".ex-coach"); let text = E.t < 6 ? T().drag : "";
    const food = EATS[E.sea.food][G.lang === "es" ? 1 : 0], meal = E.meals.filter((m) => !m.gone && E.z - m.z > 5 && E.z - m.z < 42).sort((p, q) => q.z - p.z)[0], arrow = (o) => (o.x < E.x - 2.5 ? " \u2B05" : o.x > E.x + 2.5 ? " \u27A1" : "") + (o.y > E.y + 2.5 ? " \u2B06" : o.y < E.y - 2.5 ? " \u2B07" : "");
    if (E.sayT > E.t) text = E.say; else if (E.air < 30) text = T().air + " \u2B06"; else if (inCave) text = T().inside; else if (meal && E.fed < 45) text = T().hungry(food) + arrow(meal); else if (meal && E.z - meal.z < 22) text = T().food(food) + arrow(meal); else if (cave) text = T().cave + (Math.abs(E.x) > 3 ? (E.x > 0 ? " \u2B05" : " \u27A1") : "") + (E.y > FLOOR + 6 ? " \u2B07" : "");
    else if (E.t >= 6) { const next = E.things.filter((o) => o.label && !E.found.has(o.type) && E.z - o.z > 8 && E.z - o.z < 40).sort((p, q) => q.z - p.z)[0]; if (next) text = T().over(name(next.type)) + (next.x < E.x - 3 ? " \u2B05" : next.x > E.x + 3 ? " \u27A1" : " \u2B06"); }
    if (E.breath && E.sea.id === "biscay") text = "\uD83D\uDCCD Hondarribia \u00B7 " + (E.halt ? (G.lang === "es" ? "Pa\u00EDs Vasco" : "Basque Country") : T().oxy(Math.round(E.air)));
    if (E.card) text = ""; if (coach.textContent !== text) coach.textContent = text;
  }

  function stop() { cancelAnimationFrame(raf); hush(); if (E) { E.sky.view(scene, false); scene.remove(E.world); E.world.traverse((o) => o.geometry && !o.isSprite && o.geometry.dispose()); E = null; } if (root) { root.remove(); root = null; } }
  function closePick() { if (pick) { pick.remove(); pick = null; } }
  let onBack = () => {};
  function menu(back) {
    if (back) onBack = back; G.closeScreen(); stop(); closePick(); const done = store(); pick = G.el("", "ex"); const box = document.createElement("div"); box.className = "ex-pick"; pick.append(box); G.stage.append(pick);
    box.innerHTML = `<h2>${T().title}</h2><p>${T().pick}</p>${SEAS.map((s, i) => `<button type="button" class="ex-sea" data-i="${i}"><i>${s.icon}</i><span><b>${s[G.lang]}</b><span>${s.where[G.lang]}</span></span><em>\u2605 ${(done[s.id] || []).length}/${kinds(s).length}</em></button>`).join("")}<button type="button" class="ex-back">${T().back}</button>`;
    box.querySelectorAll(".ex-sea").forEach((b) => (b.onclick = () => { G.sfx.play("levelup"); start(SEAS[+b.dataset.i]); })); box.querySelector(".ex-back").onclick = () => { closePick(); onBack(); };
  }
  addEventListener("keydown", (e) => (keys[e.key.toLowerCase()] = 1)); addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = 0));
  const cv = renderer.domElement;
  cv.addEventListener("pointerdown", (e) => { if (E) drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }; }); cv.addEventListener("pointermove", (e) => { if (drag && drag.id === e.pointerId) { drag.x = e.clientX; drag.y = e.clientY; } }); ["pointerup", "pointercancel"].forEach((n) => cv.addEventListener(n, () => (drag = null)));
  return { menu, stop: () => { stop(); closePick(); }, start: (i) => start(SEAS[i]), open, celebrate, get E() { return E; } };
}
