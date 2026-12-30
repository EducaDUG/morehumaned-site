/* Canopy Courier: you are Pip, a sugar glider carrying seeds between treetop nurseries. Five flights:
   light and observation, predicting a growth record, a fair test, twelve plants dealt by chance, and overlap between two groups.
   sim.js holds the data and rules, world.js draws the forest, this file is the play. */
import { createGame } from "../../engine/pl-kit.js?v=8";
import { stage3d, keys } from "../../engine/pl-3d.js?v=2";
import { createMusic } from "../../engine/pl-music.js?v=5";
import { lookAround } from "../../engine/pl-view.js?v=1";
import { unbox } from "../../engine/pl-mystery.js?v=1";
import * as M from "./sim.js?v=1";
import { forest, DECK_Y, STATIONS } from "./world.js?v=4";

const G = createGame({ id: "canopy-courier", name: { en: "Canopy Courier", es: "Mensajero del Dosel" }, levels: 5 });
const L = (en, es) => (G.lang === "es" ? es : en), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const NURSERY = [["Mossway Nursery", "Vivero del Musgo"], ["Ribbon Roost", "Nido de las Cintas"], ["Singing Perch", "Rama Cantora"], ["Festival Grove", "Claro del Festival"], ["Sky Bridge Grove", "Claro del Puente"]];
const SPEEDS = [[8, "Gentle", "Suave"], [12, "Medium", "Media"], [17, "Fast", "Rápida"]];

const S = await stage3d(G, { sky: 0x9fd8ee, fov: 56 });
if (S) boot();

function boot() {
  const { THREE, scene, camera } = S;
  const W = forest(S), { add, group, plant, stations } = W;
  const music = createMusic(G, { vol: 0.4 });
  addEventListener("pointerdown", () => music.start(), { once: true });
  const view = lookAround(G, S.renderer, { modes: [{ en: "Behind Pip", es: "Detrás de Pip" }, { en: "Through Pip's eyes", es: "Con los ojos de Pip" }, { en: "From above", es: "Desde arriba" }] });

  /* ---------- Pip and friends ---------- */
  const pip = W.glider(1.05), P = { x: 0, y: 12, z: 0, tx: 0, ty: 12, vx: 0, vy: 0 };
  const hat = add(pip.head, "cone", W.M(0xd9323f), 0.14, 0.3, 0.14, 0, 0.46, 0); hat.visible = false;
  const guideMoth = W.moth(0xbfffe0, 0.8); guideMoth.visible = false;

  /* ---------- screen furniture ---------- */
  const el = (cls, html = "", host = G.stage) => { const d = G.el(html, cls); host.append(d); return d; };
  const top = el("cc-top"), place = document.createElement("button"), reads = el("cc-reads", "", top), guide = el("cc-guide"), line = el("cc-line", "", guide), hear = document.createElement("button");
  place.type = "button"; place.className = "cc-chip cc-place"; top.prepend(place); hear.type = "button"; hear.className = "cc-hear"; hear.textContent = "\uD83D\uDD0A"; guide.append(hear);
  const tagBox = el("cc-tags"), dials = el("cc-dials"), ringEl = el("cc-ring");
  const side = el("cc-side"), bPause = document.createElement("button"), bSpeed = document.createElement("button");
  bPause.type = bSpeed.type = "button"; bPause.textContent = "\u23F8"; bSpeed.className = "cc-speed"; side.append(bPause, bSpeed);
  let speed = +localStorage.getItem("cc-speed") || 0, paused = false, card = null, pauseEl = null;

  /* one instruction at a time, kept as a function so the language can change in mid-air */
  let guideFn = null, readFn = null, barFn = null;
  /* narration in Diego's own recorded voice (audio/, made by tools/record-voice.py). No device voice. */
  const clips = { en: {}, es: {} }, voice = new Audio(); let wanted = "";
  const spoken = (t) => t.replace(/[●▲]/g, "").replace(/\s+/g, " ").trim();
  fetch("audio/captions.json").then((r) => r.json()).then((j) => { for (const l in j) for (const k in j[l]) clips[l][j[l][k]] = `audio/${l}-${k}.mp3`; if (wanted) say(wanted); }).catch(() => {});
  let queue = [];
  const hush = () => { wanted = ""; queue = []; voice.pause(); music.duck && music.duck(false); };
  const step = () => { const src = queue.shift(); if (!src) return music.duck && music.duck(false); voice.src = src; voice.play().then(() => music.duck && music.duck(true)).catch(() => {}); };
  voice.onended = voice.onerror = () => step();
  function say(text) {
    hush(); if (!G.sfx.isOn() || !text) return; wanted = text;
    queue = [].concat(text).map((t) => clips[G.lang][spoken(t)]).filter(Boolean); step();
  }
  G.sfx.onChange((on) => !on && hush());
  function tell(fn, speak = true) { guideFn = fn; line.textContent = fn ? fn() : ""; guide.hidden = !fn; if (fn && speak) say(fn()); }
  hear.onclick = () => guideFn && say(guideFn());
  function bar(fn) {
    barFn = fn; G.bar.innerHTML = ""; const items = fn ? fn() : [];
    for (const it of items) { const b = document.createElement("button"); b.type = "button"; b.className = "pk-btn" + (it.alt ? " alt" : "") + (it.glow ? " cc-glow" : ""); b.textContent = it.t; b.disabled = !!it.off; b.onclick = () => { G.sfx.play("click"); it.on(); }; G.bar.append(b); }
    G.bar.hidden = !items.length;
  }
  const readouts = (fn) => { readFn = fn; paintReads(); };
  let readHtml = "";
  const paintReads = () => { const h = (readFn ? readFn() : []).map((t) => `<span class="cc-chip">${t}</span>`).join(""); if (h !== readHtml) reads.innerHTML = readHtml = h; };
  /* tags pinned to things in the forest: solid ink is what was observed, dotted is what we only suspect */
  const tags = [];
  function tag(pos, fn, cls = "", on) {
    const d = document.createElement(on ? "button" : "div"); if (on) { d.type = "button"; d.onclick = () => { G.sfx.play("click"); on(); }; } d.className = "cc-tag " + cls; tagBox.append(d);
    const t = { d, pos, fn, set(f, c) { t.fn = f; if (c !== undefined) d.className = "cc-tag " + c; d.textContent = f(); }, remove() { d.remove(); const i = tags.indexOf(t); i >= 0 && tags.splice(i, 1); } };
    d.textContent = fn(); tags.push(t); return t;
  }
  const clearTags = () => tags.slice().forEach((t) => t.remove());
  const v3 = new THREE.Vector3();
  function placeTags() {
    const placed = [];
    for (const t of tags) {
      v3.copy(t.pos).project(camera); const vis = v3.z < 1; t.d.style.display = vis ? "" : "none"; if (!vis) continue;
      const w = t.d.offsetWidth, h = t.d.offsetHeight, x = clamp((v3.x * 0.5 + 0.5) * S.w, w / 2 + 4, S.w - w / 2 - 4); let y = clamp((-v3.y * 0.5 + 0.5) * S.h, 96, S.h - 8);
      for (let k = 0; k < 8 && !t.d.classList.contains("tick") && placed.some((q) => Math.abs(q[0] - x) < (q[2] + w) / 2 && Math.abs(q[1] - y) < (q[3] + h) / 2 + 2); k++) y += h * 0.6 + 4;
      placed.push([x, y, w, h]); t.d.style.transform = `translate(${Math.round(x - w / 2)}px,${Math.round(y - h / 2)}px)`;
    }
  }
  function infoCard(title, body) {
    card && card.remove(); card = el("cc-card", `<h3>${title}</h3><p>${body}</p><button type="button" class="pk-btn">OK</button>`); say(body);
    card.querySelector("button").onclick = () => { card.remove(); card = null; hush(); };
  }
  let here = 0;
  const paintPlace = () => { place.textContent = `Pip · ${L(...NURSERY[here])}`; bSpeed.textContent = L(SPEEDS[speed][1], SPEEDS[speed][2]); bSpeed.setAttribute("aria-label", L("Flying speed: ", "Velocidad de vuelo: ") + L(SPEEDS[speed][1], SPEEDS[speed][2])); bPause.setAttribute("aria-label", L("Pause", "Pausa")); hear.setAttribute("aria-label", L("Read it to me", "Léemelo")); };
  place.onclick = () => infoCard(`Pip · ${L(...NURSERY[here])}`, L("You are Pip, a sugar glider. Skin between your paws lets you glide from tree to tree. You carry seeds to the treetop nurseries above the clouds.", "Eres Pip, un petauro del azúcar. La piel entre tus patas te deja planear de árbol en árbol. Llevas semillas a los viveros sobre las nubes."));
  bSpeed.onclick = () => { speed = (speed + 1) % 3; localStorage.setItem("cc-speed", speed); paintPlace(); G.sfx.play("click"); };
  function setPause(on) {
    if (paused === on || (on && mode === "menu")) return; paused = on; on && hush();
    pauseEl && pauseEl.remove(); pauseEl = null;
    if (on) { pauseEl = el("cc-pause", `<h2>${L("Paused", "En pausa")}</h2><button type="button" class="pk-btn">${L("Fly on", "Seguir")}</button><button type="button" class="pk-btn alt">${L("Flights", "Vuelos")}</button>`); const [a, b] = pauseEl.querySelectorAll("button"); a.onclick = () => setPause(false); b.onclick = () => { setPause(false); menu(); }; }
  }
  bPause.onclick = () => setPause(true);
  /* switching language while paused redraws the pause card */
  document.addEventListener("click", () => setTimeout(() => { if (paused) { setPause(false); setPause(true); } }));
  document.addEventListener("visibilitychange", () => document.hidden && setPause(true));
  G.onLang = () => { paintPlace(); tell(guideFn, false); bar(barFn); readHtml = ""; paintReads(); tags.forEach((t) => (t.d.textContent = t.fn())); card && (card.remove(), (card = null)); hush(); paintLog(); if (mode === "menu") menu(); else if (briefing >= 0) brief(briefing); else if (guideFn) say(guideFn()); };
  const hud = (on) => { top.hidden = side.hidden = !on; if (!on) { guide.hidden = true; G.bar.hidden = true; dials.hidden = true; } };

  /* ---------- flying ---------- */
  let mode = "menu", run = null, level = 0, gen = 0;
  const camPos = new THREE.Vector3(0, 14, 8), camLook = new THREE.Vector3(0, 12, -8), goalPos = new THREE.Vector3(), goalLook = new THREE.Vector3();
  let station = null, orbit = null;
  const key = keys({ " ": () => G.bar.querySelector("button:not([disabled])")?.click(), p: () => setPause(!paused) });

  /* rings, swirling updrafts and golden morning arches along a flight */
  const flightGroup = group();
  const clearFlight = () => { while (flightGroup.children.length) flightGroup.remove(flightGroup.children[0]); };
  function ring(x, y, z, r, color) { const o = add(flightGroup, "torus", new THREE.MeshBasicMaterial({ color, fog: false }), r, r, r, x, y, z); o.castShadow = false; const h = W.glow(flightGroup, color, r * 3.4, x, y, z, 0.35); return { x, y, z, r, o, h, done: false }; }
  function thermal(x, z) {
    const g = group(flightGroup, x, 0, z), col = add(g, new THREE.CylinderGeometry(3, 2.2, 24, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.11, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }), 1, 1, 1, 0, 12, 0); col.castShadow = false;
    const bits = []; for (let i = 0; i < 34; i++) { const l = add(g, "low", W.M(i % 2 ? 0xc8e85a : 0xffd45a, { emissive: 0x8a7a10 }), 0.3, 0.07, 0.18); l.castShadow = false; bits.push(l); }
    return { x, z, tick: (t) => bits.forEach((l, i) => { const a = t * 2.4 + i * 0.9, r = 1.5 + (i % 5) * 0.35; l.position.set(Math.cos(a) * r, ((t * 5 + i * 0.73) % 24), Math.sin(a) * r); l.rotation.set(a, a * 2, 0); }) };
  }
  /* sun drops: a trail to chase, with a combo and a running total */
  let drops = [], combo = 0, haul = 0, purse = +localStorage.getItem("cc-drops") || 0;
  const bank = (n) => { purse += n; localStorage.setItem("cc-drops", purse); };
  function trail(from, to, y) {
    const n = Math.max(0, Math.floor((from - to - 14) / 4));
    for (let i = 0; i < n; i++) { const x = Math.sin(i * 0.55) * 3.6, h = y + Math.sin(i * 0.31) * 1.8, z = from - 10 - i * 4; const g = group(flightGroup, x, h, z); W.glow(g, 0xffd23f, 1.5, 0, 0, 0, 0.7); add(g, "ball", W.M(0xffe27a, { emissive: 0xffb000, emissiveIntensity: 0.9 }), 0.24, 0.34, 0.24).castShadow = false; drops.push({ g, x, y: h, z, done: false }); }
  }
  function dropTick(t) {
    for (const d of drops) { if (d.done) continue; d.g.rotation.y = t * 3 + d.z; if (P.z < d.z) { d.done = true; if (Math.hypot(P.x - d.x, P.y - d.y) < 1.7) { combo++; const v = Math.min(5, 1 + Math.floor(combo / 4)); haul += v; bank(v); d.g.visible = false; G.sfx.play(combo % 4 === 0 ? "levelup" : "pickup"); } else combo = 0; } }
  }
  function glide(o) {
    station = null; orbit = null; mode = "glide"; pip.g.rotation.y = 0; pip.g.visible = true; clearTags(); bar(null); dials.hidden = true; bSpeed.hidden = false;
    Object.assign(P, { x: 0, y: o.y || 12, z: o.from, tx: 0, ty: o.y || 12, vx: 0, vy: 0 });
    camPos.set(0, P.y + 2.4, P.z + 7); camLook.set(0, P.y, P.z - 8);
    drops = []; combo = 0; haul = 0; run = { got: 0, gusts: false, thermals: [], rings: [], step: 0, landing: null, hold: false, ...o };
    readouts(() => !run ? [] : [`${L("Height above the mist", "Altura sobre la niebla")} ${Math.round(P.y * 1.5)} m`, `${L("Speed", "Velocidad")} ${run.hold ? 0 : Math.round(SPEEDS[speed][0] * 2.6)} km/h`].slice(run.extra ? 2 : 0).concat(run.extra ? run.extra() : [], drops.length ? [`✨ ${L("Sun drops", "Gotas de sol")} ${haul}${combo >= 4 ? ` · x${Math.min(5, 1 + Math.floor(combo / 4))}` : ""}`] : []));
    if (o.drops !== false) trail(o.from, o.st !== undefined ? STATIONS[o.st] + 30 : o.from - 100, o.y || 12);
  }
  function land(then) {
    if (run.landing) return; run.landing = { t: 0, from: [P.x, P.y, P.z], then }; bar(null); tell(null); G.sfx.play("whoosh");
  }
  function flyTick(dt, t) {
    if (run.landing) {
      const l = run.landing; l.t = Math.min(1, l.t + dt / 1.5); const e = l.t * l.t * (3 - 2 * l.t), z = STATIONS[run.st];
      P.x = lerp(l.from[0], -5.2, e); P.y = lerp(l.from[1], DECK_Y + 0.55, e) + Math.sin(e * Math.PI) * 1.6; P.z = lerp(l.from[2], z + 5.4, e); P.vx = 0; P.vy = 0;
      pip.g.position.set(P.x, P.y, P.z); pip.pose(t, { pitch: Math.sin(Math.min(1, l.t * 1.3) * Math.PI) * 0.7, spread: 1 - e * 0.62 });
      goalPos.set(P.x * 0.5, P.y + 3.4, P.z + 9); goalLook.set(0, DECK_Y + 1.5, z - 1);
      if (l.t >= 1) { const then = l.then; run = null; G.sfx.play("thud"); then(); }
      return;
    }
    const v = run.hold ? 0 : SPEEDS[speed][0];
    const kx = (key.ArrowRight || key.d ? 1 : 0) - (key.ArrowLeft || key.a ? 1 : 0), ky = (key.ArrowUp || key.w ? 1 : 0) - (key.ArrowDown || key.s ? 1 : 0);
    P.tx += kx * 11 * dt; P.ty += ky * 9 * dt;
    let lift = -0.55; for (const th of run.thermals) if (Math.abs(P.z - th.z) < 8 && Math.abs(P.x - th.x) < 3.6) { lift = 4.6; if (!th.in) { th.in = true; G.sfx.play("whoosh"); run.onThermal && run.onThermal(); } }
    if (!run.hold) P.ty += lift * dt;
    const gust = run.gusts && !run.hold ? Math.sin(t * 1.3) * 3.2 : 0;
    P.tx = clamp(P.tx + gust * dt, -9, 9); P.ty = clamp(P.ty, 3, 21);
    if (P.ty <= 3.05) { P.ty = 10; G.sfx.play("splash"); G.fact([L("A branch catches you", "Una rama te atrapa"), L("A branch catches you", "Una rama te atrapa")], "branch"); }
    const nx = lerp(P.x, P.tx, 1 - Math.exp(-dt * 5)), ny = lerp(P.y, P.ty, 1 - Math.exp(-dt * 4)); P.vx = dt ? (nx - P.x) / dt : 0; P.vy = dt ? (ny - P.y) / dt : 0; P.x = nx; P.y = ny; P.z -= v * dt;
    pip.g.position.set(P.x, P.y, P.z);
    pip.pose(t, { bank: still ? 0 : clamp(-P.vx * 0.075, -0.6, 0.6), pitch: clamp(P.vy * 0.05, -0.45, 0.45), spread: 1 - clamp(-P.vy * 0.03, 0, 0.18) });
    for (const r of run.rings) if (!r.done && P.z < r.z) { r.done = true; const hit = Math.hypot(P.x - r.x, P.y - r.y) < r.r + 0.6; if (hit) { run.got++; G.sfx.play("pickup"); r.o.scale.setScalar(r.r * 1.6); r.h.material.opacity = 0.8; } r.pass && r.pass(hit); }
    dropTick(t);
    for (const th of run.thermals) th.tick(t);
    run.tick && run.tick(t, dt);
    if (guideMoth.visible) { const next = run.rings.find((r) => !r.done); guideMoth.position.set(next ? next.x + Math.sin(t * 3) * 0.5 : Math.sin(t) * 3, next ? next.y + 0.3 : P.y + 1, Math.max(next ? next.z : P.z - 10, P.z - 14)); }
    const end = STATIONS[run.st];
    if (run.st !== undefined && !run.near && P.z < end + 42) { run.near = true; tell(() => L("Press Land to flare and settle on the deck.", "Pulsa Aterrizar para frenar y posarte.")); bar(() => [{ t: L("Land", "Aterrizar"), glow: true, on: () => land(run.then) }]); }
    if (run.st !== undefined && P.z < end + 17) land(run.then);
    const seat = view.i;
    if (seat === 1) { goalPos.set(P.x, P.y + 0.45, P.z - 1.4); goalLook.set(P.x + P.vx * 0.2, P.y - 0.4, P.z - 16); }
    else if (seat === 2) { goalPos.set(P.x * 0.8, P.y + 9, P.z + 7); goalLook.set(P.x * 0.9, P.y - 1, P.z - 7); }
    else { goalPos.set(P.x * 0.82, P.y + 1.9, P.z + 5.6); goalLook.set(P.x * 0.92, P.y + 0.35, P.z - 7); }
    pip.g.visible = seat !== 1;
  }
  /* drag anywhere to steer; a short touch is a tap on a thing */
  let drag = null; const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let taps = [];
  S.el.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: 0 }; try { S.el.setPointerCapture(e.pointerId); } catch {} });
  S.el.addEventListener("pointermove", (e) => {
    if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (mode === "glide" && run && !paused) { P.tx += (dx / S.w) * 24; P.ty -= (dy / S.h) * 22; const b = G.stage.getBoundingClientRect(); ringEl.style.display = "block"; ringEl.style.transform = `translate(${e.clientX - b.left - 30}px,${e.clientY - b.top - 30}px)`; }
    else if (run === null && station && station.drag) station.drag(e);
  });
  const lift = (e) => {
    ringEl.style.display = "none"; if (!drag) return; const tapped = drag.moved < 12; drag = null; if (!tapped || paused) return;
    const b = S.el.getBoundingClientRect(); ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    let best = null; for (const tp of taps) { tp.obj.getWorldPosition(v3); v3.y += tp.up || 0; const d = ray.ray.distanceToPoint(v3); if (d < (tp.r || 1.2) && (!best || d < best.d)) best = { d, tp }; }
    best && best.tp.on();
  };
  S.el.addEventListener("pointerup", lift); S.el.addEventListener("pointercancel", lift);

  /* ---------- at a nursery ---------- */
  const props = group(); const tickers = [];
  const clearProps = () => { while (props.children.length) props.remove(props.children[0]); tickers.length = 0; taps = []; clearTags(); };
  /* the camera moves aside to look at the bench before anything can be touched; Pip waits at the rail */
  function arrive(i, { dist = 1, drag: onDrag } = {}) {
    mode = "station"; run = null; here = i; paintPlace(); readouts(null); station = { i, z: STATIONS[i], drag: onDrag, dist }; bSpeed.hidden = true; guideMoth.visible = false; pip.g.visible = true;
    const z = STATIONS[i]; P.x = -4.5; P.y = DECK_Y + 0.55; P.z = z + 4.6; pip.g.position.set(P.x, P.y, P.z); pip.g.rotation.y = -0.7;
    goalPos.set(0, DECK_Y + 8.6 * dist, z + 13.6 * dist); goalLook.set(0, DECK_Y + 1.2, z - 0.6); if (S.h < 320) { goalPos.set(0, DECK_Y + 6.4, z + 11); goalLook.set(0, DECK_Y + 2.4, z - 0.6); } /* a phone on its side */
    if (camPos.distanceTo(goalPos) > 45) { camPos.copy(goalPos); camLook.copy(goalLook); }
  }
  const at = (x, y, z) => new THREE.Vector3(x, DECK_Y + y, station.z + z);
  const onDeck = (x, y, z, parent = props) => group(parent, x, DECK_Y + y, station.z + z);
  const tappable = (obj, on, up = 1, r = 1.3) => taps.push({ obj, on, up, r });
  function sparkleAt(pos, color = 0xfff0a0, n = 18) {
    const bits = []; for (let i = 0; i < n; i++) { const s = W.glow(props, color, 0.7, pos.x, pos.y, pos.z); bits.push([s, new THREE.Vector3((Math.random() - 0.5) * 5, Math.random() * 5, (Math.random() - 0.5) * 3)]); }
    let age = 0; const f = (t, dt) => { age += dt; bits.forEach(([s, v]) => { s.position.addScaledVector(v, dt); v.y -= 6 * dt; s.material.opacity = Math.max(0, 1 - age); }); if (age > 1) { bits.forEach(([s]) => props.remove(s)); tickers.splice(tickers.indexOf(f), 1); } }; tickers.push(f);
  }
  const wake = (i) => { stations[i].wake(true); G.sfx.play("levelup"); sparkleAt(new THREE.Vector3(0, DECK_Y + 5, STATIONS[i]), 0xffd27a, 36); };
  function finish(i, stars, msg) { wake(i); tell(null); bar(null); clearTags(); G.fact([["The village wakes", "La aldea despierta"][0], "La aldea despierta"], "wake" + i); later(2600, () => { hud(false); G.win(i, stars, msg, start); }); }
  /* timers that stop counting while paused and die when the flight changes */
  const waits = []; const later = (ms, fn) => waits.push({ t: ms / 1000, fn, gen });

  /* ===== Flight 1: follow the light ===== */
  function flight1() {
    clearFlight(); clearProps(); guideMoth.visible = true;
    const rings = [ring(-4, 12, -38, 2.2, 0xffe27a), ring(3.5, 17, -78, 2.2, 0x9fffd0), ring(0, 7.5, -116, 2.2, 0xffa8d8)];
    const step = [() => L("Drag anywhere to steer. Glide through the ring of light.", "Arrastra para dirigir. Planea por el aro de luz."), () => L("Fly into the swirling leaves and slide up. Warm air lifts you.", "Entra en las hojas que giran y sube. El aire cálido te eleva."), () => L("Now slide down and dive to the last ring.", "Ahora baja y lánzate al último aro.")];
    rings[0].pass = () => tell(step[1]); rings[1].pass = () => tell(step[2]); rings[2].pass = () => tell(() => L("Glide to the nursery.", "Planea hasta el vivero."));
    glide({ from: 0, st: 0, y: 12, rings, thermals: [thermal(3.5, -62)], then: () => bench1() });
    tell(step[0]);
  }
  function bench1() {
    const got = stationRingCount; arrive(0); const seen = [false, false]; let opened = false;
    const pots = [[-2.7, 11, false, 6], [2.7, 19, true, 2]].map(([x, cm, pale, n], i) => { const g = onDeck(x, 0, 0); g.scale.setScalar(1.25); const p = plant(g, { cm, pale, leaves: n }); tappable(g, () => lens(i), 2, 2.2); return p; });
    const obs = [() => L("Saw: 11 cm tall · green leaves", "Visto: 11 cm · hojas verdes"), () => L("Saw: 19 cm tall · pale leaves", "Visto: 19 cm · hojas pálidas")];
    let guess = null;
    tell(() => L("Two seedlings from one seed bag. Tap each pot to look through your lens.", "Dos plántulas de la misma bolsa. Toca cada maceta para mirar con tu lupa."));
    const lensBar = () => [0, 1].map((i) => ({ t: i ? L("Lens: right pot", "Lupa: derecha") : L("Lens: left pot", "Lupa: izquierda"), alt: seen[i], glow: !seen[i], on: () => lens(i) }));
    bar(lensBar);
    function lens(i) {
      if (opened || seen[i]) return; seen[i] = true; G.sfx.play("pickup"); tag(at(i ? 2.7 : -2.7, i ? 6.4 : 4.4, 0), obs[i], "seen"); bar(lensBar);
      if (seen[0] && seen[1]) { guess = tag(at(2.7, -0.2, 2), () => L("Maybe: it had less light?", "¿Quizá tuvo menos luz?"), "maybe"); tell(() => L("Solid ink is what you saw. Dotted is only a guess. Follow the fireflies to find out.", "La tinta firme es lo que viste. Lo punteado solo es una idea. Sigue a las luciérnagas.")); bar(() => [{ t: L("Follow the fireflies", "Seguir luciérnagas"), glow: true, on: trail }]); }
    }
    function trail() {
      bar(null); const flies = [...Array(12)].map((_, i) => ({ s: W.glow(props, 0xd8ff6a, 0.9, 0, 0, 0), i })); guess && guess.d.classList.add("dim");
      tickers.push((t) => flies.forEach(({ s, i }) => { const u = (t * 0.35 + i / 12) % 1; s.position.copy(at(lerp(2.7, 0, u) + Math.sin(u * 9 + i) * 0.6, lerp(5, 3.4, u), lerp(0, -5.4, u))); }));
      /* the shutter cupboard: inside, the light record of both pots */
      const box = onDeck(0, 3.2, -6); add(box, "box", W.M(0x6b4525), 7.6, 4.2, 0.4);
      const record = W.tex(512, 256, (x) => { x.fillStyle = "#fbf3dc"; x.fillRect(0, 0, 512, 256); for (let r = 0; r < 2; r++) for (let d = 0; d < 11; d++) { const cx = 30 + d * 45, cy = 66 + r * 124; x.fillStyle = r ? "#202a48" : "#ffc229"; x.beginPath(); x.arc(cx, cy, 18, 0, 7); x.fill(); if (r) { x.fillStyle = "#fbf3dc"; x.beginPath(); x.arc(cx + 8, cy - 6, 14, 0, 7); x.fill(); } } });
      add(box, new THREE.PlaneGeometry(7, 3.5), new THREE.MeshBasicMaterial({ map: record }), 1, 1, 1, 0, 0, 0.22);
      const shutter = add(box, "box", W.M(0x2f8f86), 7.2, 3.8, 0.2, 0, 0, 0.42); add(shutter, "ball", W.M(0xd9a94e, { metalness: 0.8, roughness: 0.3 }), 0.02, 0.05, 1, 0, -0.35, 0.8);
      const open = () => { if (opened) return; opened = true; bar(null); G.sfx.play("whoosh"); tickers.push((t, dt) => (shutter.position.y = Math.min(3.9, shutter.position.y + dt * 4))); later(1100, reveal); };
      tappable(box, open, 0, 3.4);
      later(900, () => { tell(() => L("Open the shutter to see the light record.", "Abre la contraventana para ver el registro de luz.")); bar(() => [{ t: L("Open the shutter", "Abrir"), glow: true, on: open }]); });
    }
    function reveal() {
      guess && guess.remove(); G.sfx.play("correct");
      tag(at(-2.7, -0.2, 2), () => L("Record: 11 days of daylight", "Registro: 11 días con luz"), "seen");
      tag(at(2.7, -0.2, 2), () => L("Record: 11 days in the dark", "Registro: 11 días a oscuras"), "seen");
      tell(() => L("A pale shoot can be tall: in the dark, many bean seedlings stretch to reach light and make little green.", "Un brote pálido puede ser alto: a oscuras muchas plántulas de judía se estiran buscando luz y casi no se ponen verdes."));
      bar(() => [{ t: L("Wake the nursery", "Despertar el vivero"), glow: true, on: () => finish(0, got >= 3 ? 3 : 2, { en: "You saw first, guessed second, then checked the record. Tall did not mean healthy: the tall shoot grew in the dark.", es: "Primero observaste, luego supusiste y después comprobaste. Alta no significa sana: la planta alta creció a oscuras." }) }]);
    }
  }
  let stationRingCount = 0;

  /* ===== Flight 2: race my prediction ===== */
  const ribbon = (parent, color, sym) => { const g = group(parent); add(g, "box", W.M(color, { emissive: color, emissiveIntensity: 0.5 }), 1.7, 0.16, 0.16); add(g, sym ? "cone" : "ball", W.M(color, { emissive: color, emissiveIntensity: 0.6 }), 0.26, sym ? 0.4 : 0.26, 0.26, 1.05, 0.05, 0); return g; };
  const CM = 0.2, guessCm = [8, 8];
  const chipGuess = () => [`● ${L("ribbon", "cinta")} ${guessCm[0]} cm`, `▲ ${L("ribbon", "cinta")} ${guessCm[1]} cm`];
  const moveBar = (after, rest) => [...[0, 1].flatMap((i) => [-1, 1].map((d) => ({ t: `${i ? "▲" : "●"} ${d > 0 ? "+" : "−"}`, alt: true, on: () => { guessCm[i] = clamp(guessCm[i] + d, 1, 20); after(); } }))), ...rest];
  /* the growth log: every height measured stays on screen */
  const log = el("cc-log"); log.hidden = true; let logState = null;
  const paintLog = () => {
    log.hidden = !logState; if (!logState) return; const { day, guess } = logState;
    const row = (name, v, i) => `<tr class="r${i}"><th>${name}</th>${M.DAYS.map((d, k) => (k < day ? `<td><b>${v[k]}</b>${k ? `<small>+${v[k] - v[k - 1]}</small>` : ""}</td>` : k === 5 && guess ? `<td class="g">${guessCm[i]}?</td>` : "<td>·</td>")).join("")}</tr>`;
    log.innerHTML = `<table><caption>${L("Growth log: height in cm (+ gained since the last ring)", "Registro: altura en cm (+ lo ganado desde el aro anterior)")}</caption><tr><th>${L("Day", "Día")}</th>${M.DAYS.map((d) => `<th>${d}</th>`).join("")}</tr>${row(L("● light", "● luz"), M.LIGHT, 0)}${row(L("▲ dark", "▲ oscuro"), M.DARK, 1)}</table>`;
  };
  function flight2() {
    clearFlight(); clearProps(); guessCm[0] = M.LIGHT[2]; guessCm[1] = M.DARK[2]; record();
  }
  function record() {
    let day = 0, revised = false, held = null;
    const z0 = STATIONS[0] - 6, gap = 21, arches = M.DAYS.map((d, k) => ring(0, 13, z0 - 24 - k * gap, 6.4, 0xffc247)); arches.forEach((r) => (r.h.material.opacity = 0.07));
    const pods = [0, 1].map((i) => { const g = group(flightGroup); add(g, "cyl", W.M(0x6b4525), 1.1, 0.3, 1.1, 0, -0.15, 0); add(g, "ball", W.M(i ? 0x46c8ff : 0xff7ab8, { emissive: i ? 0x1a5a80 : 0x80204a }), 0.7, 0.5, 0.7, 0, -0.7, 0); const p = plant(g, { cm: 1, leaves: 2, pale: !!i }); const r = ribbon(g, i ? 0x46c8ff : 0xff7ab8, i); r.position.z = 0.2; r.visible = false; g.scale.setScalar(0.95); return { g, p, r }; });
    const show = () => pods.forEach((q, i) => (q.r.position.y = 0.86 + guessCm[i] * CM));
    const dayPos = new THREE.Vector3(0, 17, arches[0].z);
    const setLog = () => { logState = { day, guess: day >= 3 }; paintLog(); };
    const keepGoing = (text) => { run.hold = false; bar(null); tell(text); };
    const guessing = (text, onGo) => { run.hold = true; tell(text); bar(() => moveBar(() => { show(); setLog(); G.sfx.play("tick"); }, [{ t: L("Fly on", "Seguir"), glow: true, on: onGo }])); };
    let dayTag = null;
    arches.forEach((a, k) => (a.pass = () => {
      day = k + 1; G.sfx.play("levelup"); sparkleAt(new THREE.Vector3(0, 13, a.z - 6), 0xffd27a, 24); pods[0].p.set(M.LIGHT[k], 2 + k, false); pods[1].p.set(M.DARK[k], 2 + (k > 2 ? 1 : 0), true); setLog();
      if (k < 5) dayPos.z = arches[k + 1].z; else { dayTag.remove(); dayTag = null; }
      if (dayTag) dayTag.set(() => L(`Ring: day ${M.DAYS[k + 1]}`, `Aro: día ${M.DAYS[k + 1]}`));
      if (k === 0) tell(() => L("Day 1 is saved in the growth log. Fly to the next ring to measure day 3.", "El día 1 queda en el registro. Vuela al siguiente aro para medir el día 3."));
      if (k === 1) tell(() => L("Day 3 is saved. Look at the plus numbers: how much did each seedling gain?", "Guardado el día 3. Mira los números con más: ¿cuánto ganó cada plántula?"));
      if (k === 2) { pods.forEach((q) => (q.r.visible = true)); show(); guessing(() => L("Your turn to predict day 11. So far, light gains 2 cm per ring and dark gains 4 cm. Set both guesses.", "Te toca predecir el día 11. Hasta ahora, con luz gana 2 cm por aro y a oscuras 4 cm. Pon tus dos apuestas."), () => { held = guessCm.slice(); keepGoing(() => L("Guesses locked in. Fly on and see if the pattern holds.", "Apuestas guardadas. Sigue volando y mira si el patrón se cumple.")); }); }
      if (k === 3) { const was = guessCm.slice(); guessing(() => L("Day 7 is in the log. Keep your guesses, or change them if the evidence says so.", "Ya está el día 7. Mantén tus apuestas o cámbialas si las pruebas lo piden."), () => { revised = guessCm[0] !== was[0] || guessCm[1] !== was[1]; if (revised) G.fact(["Changing your mind: good science", "Cambiar de idea: buena ciencia"], "revise"); keepGoing(() => L("Two rings to go. Is the dark seedling still growing as fast?", "Quedan dos aros. ¿La plántula a oscuras sigue creciendo igual de rápido?")); }); }
      if (k === 5) { run.near = run.hold = true; bar(() => [{ t: L("Land", "Aterrizar"), glow: true, on: () => { run.hold = false; land(run.then); } }]); }
      if (k === 5) tell(() => L("Day 11. The dark seedling slowed down: its stored food was running low. Land to see your score.", "Día 11. La plántula a oscuras frenó: se le acababa el alimento guardado. Aterriza y mira tu puntuación."));
    }));
    glide({ from: z0, st: 1, y: 13, rings: arches, drops: false, extra: () => [], tick: () => pods.forEach((q, i) => q.g.position.set((i ? 1 : -1) * (S.aspect < 1 ? 3 : 4.8), 8.6, P.z - 11)),
      then: () => {
        const off = guessCm.map((g, i) => Math.abs(g - [11, 19][i])), points = off.reduce((a, d) => a + (d === 0 ? 100 : d <= 2 ? 60 : d <= 4 ? 30 : 0), 0), close = off.filter((d) => d <= 2).length;
        logState = null; paintLog(); arrive(1); clearFlight(); if (points) { bank(points); sparkleAt(new THREE.Vector3(0, DECK_Y + 5, station.z), 0xffd27a, 40); }
        [[-2.6, 11, false, 6], [2.6, 19, true, 2]].forEach(([x, cm, pale, n], i) => { const g = onDeck(x, 0, 0); plant(g, { cm, pale, leaves: n }); ribbon(g, i ? 0x46c8ff : 0xff7ab8, i).position.set(0, 0.86 + guessCm[i] * CM, 0.2); });
        tag(at(-2.6, -0.3, 2), () => L(`● grew to 11 cm · you said ${guessCm[0]}`, `● llegó a 11 cm · dijiste ${guessCm[0]}`), "seen"); tag(at(2.6, -0.3, 2), () => L(`▲ grew to 19 cm · you said ${guessCm[1]}`, `▲ llegó a 19 cm · dijiste ${guessCm[1]}`), "seen");
        readouts(() => [`★ ${L("Prediction score", "Puntos por predecir")} ${points}`]);
        tell(() => L("Where did the dark seedling get the material to stretch? Fly inside a seed.", "¿De dónde sacó la plántula a oscuras lo necesario para estirarse? Entra en una semilla."));
        bar(() => [{ t: L("Fly inside the seed", "Entrar en la semilla"), glow: true, on: () => seed(revised || close === 2) }]);
      } });
    dayTag = tag(dayPos, () => L(`Ring: day ${M.DAYS[0]}`, `Aro: día ${M.DAYS[0]}`), "seen");
    tell(() => L("Each golden ring is a morning. Fly through it to measure both bean seedlings.", "Cada aro dorado es una mañana. Crúzalo para medir las dos plántulas de judía."));
  }
  function seed(three) {
    clearProps(); pip.g.visible = false; const z = station.z;
    goalPos.set(0, DECK_Y + 5.2, z + 10); goalLook.set(0, DECK_Y + 4, z);
    const c = onDeck(0, 3.4, 0); c.scale.setScalar(S.aspect < 1 ? 0.95 : 1.15);
    /* a dark magnifying lens behind the seed, so the inside glows */
    const lens = add(c, new THREE.CircleGeometry(4.6, 48), new THREE.MeshBasicMaterial({ color: 0x0b2a30, transparent: true, opacity: 0.93, fog: false }), 1, 1, 1, 0, 0.6, -1.4); lens.castShadow = false; add(c, "torus", W.M(0xd9a94e, { metalness: 0.8, roughness: 0.3 }), 4.6, 4.6, 2, 0, 0.6, -1.4);
    const coat = add(c, "ball", W.M(0xc9823f, { transparent: true, opacity: 0.45, side: THREE.DoubleSide, emissive: 0x5a2a08 }), 2.6, 1.9, 1.3); coat.castShadow = false;
    add(c, "ball", W.M(0xefe0ae, { transparent: true, opacity: 0.55 }), 1.05, 1.7, 0.75, -1.1, 0, 0).castShadow = false; add(c, "ball", W.M(0xefe0ae, { transparent: true, opacity: 0.55 }), 1.05, 1.7, 0.75, 1.1, 0, 0).castShadow = false;
    const shoot = plant(c, { cm: 9, leaves: 2, potted: false }); shoot.g.position.y = 0.2;
    const food = [...Array(46)].map((_, i) => ({ s: W.glow(c, 0xffc83d, 0.75, 0, 0, 0.9), i }));
    const air = [...Array(14)].map((_, i) => ({ s: W.glow(c, 0x9fe8ff, 0.4, 0, 0, 0.9), i }));
    const sugar = [...Array(16)].map((_, i) => ({ s: W.glow(c, 0xffffff, 0.6, 0, 0, 0.6), i }));
    const sun = W.glow(c, 0xfff0a0, 6, 3.4, 5.4, -1.5);
    let k = 0, night = false;
    tickers.push((t) => {
      food.forEach(({ s, i }) => { const u = (t * 0.22 + i / 46) % 1, side = i % 2 ? 1 : -1; s.position.set(side * (1.1 + Math.sin(i * 7) * 0.55) * (1 - u), (Math.cos(i * 5) * 1.1) * (1 - u) + u * u * shoot.h, 0.7); s.material.opacity = 1 - u * 0.5; });
      air.forEach(({ s, i }) => { const a = t * 0.6 + i * 0.45; s.position.set(Math.cos(a) * 3.1, Math.sin(a) * 2.2, 0.9); s.material.opacity = 0.7; });
      sugar.forEach(({ s, i }) => { const on = (k === 2 || k === 3) && !night, u = (t * 0.5 + i / 16) % 1; s.material.opacity = on ? 1 - u : 0; s.position.set(Math.sin(i * 3) * 0.8, shoot.h + 0.2 - u * 1.8, 0.6); });
      sun.material.opacity = (k === 2 || k === 3) && !night ? 0.95 : 0;
      night = k === 3 && Math.floor(t / 2.5) % 2 === 1;
    });
    const steps = [
      [() => L("Stored food in the seed powers early growth. Respiration releases its energy, using oxygen.", "El alimento guardado en la semilla impulsa el primer crecimiento. La respiración libera su energía usando oxígeno."), () => shoot.set(5, 2, true)],
      [() => L("In the dark, many bean seedlings stretch the stem and make little chlorophyll: long and pale.", "A oscuras, muchas plántulas de judía alargan el tallo y hacen poca clorofila: largas y pálidas."), () => shoot.set(17, 2, true)],
      [() => L("In light, green tissue uses light energy to make sugars.", "Con luz, el tejido verde usa la energía de la luz para fabricar azúcares."), () => shoot.set(10, 5, false)],
      [() => L("Respiration goes on day and night. Sugar making needs light. Other species grow differently.", "La respiración sigue de día y de noche. Fabricar azúcar necesita luz. Otras especies crecen de otra forma."), () => {}],
    ];
    const next = () => { if (k >= steps.length) return; steps[k][1](); clearTags(); if (k === 0) { tag(at(-2.2, 1.2, 1), () => L("● stored food", "● alimento guardado"), "seen"); tag(at(2.2, 6, 1), () => L("● oxygen", "● oxígeno"), "seen"); } tell(steps[k][0]); bar(() => [{ t: L("Next", "Siguiente"), glow: true, on: () => { k++; if (k < steps.length) next(); else finish(1, three ? 3 : 2, { en: "Light seedling: gained 10 cm. Dark seedling: gained 18 cm, fed by stored food. This is a simulated record of bean seedlings, not of every plant.", es: "Con luz creció 10 cm. A oscuras creció 18 cm, alimentada por la semilla. Es un registro simulado de judías, no de todas las plantas." }); } }]); };
    readouts(null); next();
  }

  /* ===== Flight 3: the singing garden ===== */
  let actx = null, beat = 0;
  const tick = (f, at0) => { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f; o.type = "triangle"; g.gain.setValueAtTime(0.09, at0); g.gain.exponentialRampToValueAtTime(0.001, at0 + 0.16); o.connect(g); g.connect(actx.destination); o.start(at0); o.stop(at0 + 0.2); };
  function flight3() {
    clearFlight(); clearProps(); guideMoth.visible = true;
    const z = STATIONS[2] + 120, rings = [ring(-4, 14, z - 30, 2.2, 0xffa8d8), ring(4, 9, z - 62, 2.2, 0x9fffd0)];
    glide({ from: z, st: 2, y: 13, rings, then: garden3 }); tell(() => L("Glide to the singing garden.", "Planea hasta el jardín que canta."));
  }
  function garden3() {
    arrive(2); clearFlight(); const g = M.garden(); const done = { light: false, sound: false }; let grown = false;
    const FN = { light: ["Light", "Luz", "☀"], sound: ["Music", "Música", "♪"], water: ["Water", "Agua", "💧"], seed: ["Seed bag", "Bolsa", "✿"], warm: ["Warmth", "Calor", "♨"], age: ["Age", "Edad", "◷"] };
    const rigs = [0, 1].map((i) => {
      const x = i ? 2.7 : -2.7, base = onDeck(x, 0, 0); base.scale.setScalar(1.15); add(base, "cyl", W.M(0x9a6a34), 2, 0.4, 2, 0, 0.2, 0);
      const holder = group(base, 0, 0.4, 0), p = plant(holder, { cm: 3, leaves: 2 });
      for (const s of [-1.7, 1.7]) add(base, "cyl", W.M(0x6b4525), 0.1, 5.4, 0.1, s, 2.7, -0.8);
      const roof = add(base, "box", W.M(0x2f5f86), 3.6, 0.18, 2.6, 0, 5.4, -0.2); add(base, "box", W.M(0x6b4525), 3.8, 0.14, 0.14, 0, 5.45, -1.4);
      const boxG = group(base, i ? 1.5 : -1.5, 0.75, 1.4); add(boxG, "box", W.M(0xd9a94e, { metalness: 0.7, roughness: 0.3 }), 0.9, 0.7, 0.7); add(boxG, "cone", W.M(0xd9a94e, { metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide }), 0.42, 0.55, 0.42, 0, 0.6, 0).rotation.x = Math.PI;
      const notes = [0, 1, 2].map(() => W.glow(base, 0xff9ae0, 0.7, 0, 0, 0));
      const drops = [0, 1].map((k) => add(base, "ball", W.M(0x46b8ff, { emissive: 0x0a4a80 }), 0.18, 0.26, 0.18, (i ? -1 : 1) * 1.5 + k * 0.42 - 0.2, 0.7, 1.5));
      tappable(roof, () => flip("light", i), 0, 1.6); tappable(boxG, () => flip("sound", i), 0.2, 1); tappable(drops[0], () => flip("water", i), 0, 0.8);
      tickers.push((t, dt) => {
        const shade = !g.light[i]; roof.position.x = lerp(roof.position.x, shade ? 0 : (i ? 3 : -3), 1 - Math.exp(-dt * 7)); roof.position.y = shade ? 5.4 : 5.9;
        notes.forEach((n, k) => { const u = (t * 0.6 + k / 3) % 1; n.material.opacity = g.sound[i] ? 1 - u : 0; n.position.set((i ? 1.5 : -1.5) + Math.sin(u * 7 + k) * 0.5, 1.6 + u * 2.6, 1.4); });
        drops.forEach((d, k) => (d.visible = k < g.water[i]));
      });
      return { p };
    });
    const results = [];
    function reseed() { if (!grown) return; grown = false; rigs.forEach((r) => r.p.set(3, 2, false)); results.splice(0).forEach((t) => t.remove()); }
    function flip(k, i) { if (station.busy) return; reseed(); g[k][i] = k === "water" ? (g[k][i] === 2 ? 1 : 2) : 1 - g[k][i]; G.sfx.play("click"); paint(); }
    function paint() {
      const d = M.differs(g); dials.hidden = false;
      dials.innerHTML = M.FACTORS.map((k) => `<span class="${d.includes(k) ? "off" : "on"}">${FN[k][2]} ${L(FN[k][0], FN[k][1])} <b>${d.includes(k) ? "≠" : "="}</b></span>`).join("");
      tags.filter((t) => t.d.classList.contains("trail")).forEach((t) => t.remove());
      if (d.length > 1) d.forEach((k, n) => tag(at(n % 2 ? 1.4 : -1.4, 6.6 - n * 0.3, 0), () => L(`Possible cause: ${FN[k][0].toLowerCase()}`, `Causa posible: ${FN[k][1].toLowerCase()}`), "maybe trail"));
    }
    const conditions = () => [
      ...[0, 1].map((i) => ({ t: `${i ? "▶" : "◀"} ${L("Roof", "Techo")} ${g.light[i] ? L("open", "abierto") : L("shut", "cerrado")}`, alt: true, on: () => { flip("light", i); bar(conditions); } })),
      ...[0, 1].map((i) => ({ t: `${i ? "▶" : "◀"} ♪ ${g.sound[i] ? L("on", "sí") : L("off", "no")}`, alt: true, on: () => { flip("sound", i); bar(conditions); } })),
      { t: `▶ ${L("Water", "Agua")} ${g.water[1] === 2 ? "💧💧" : "💧"}`, alt: true, on: () => { flip("water", 1); bar(conditions); } },
      { t: L("Grow 7 days", "Crecer 7 días"), glow: true, on: growNow },
    ];
    function growNow() {
      if (station.busy) return; reseed(); station.busy = true; const h = M.grow(g), d = M.differs(g), fair = M.fairTest(g); G.sfx.play("whoosh");
      let u = 0; const f = (t, dt) => { u = Math.min(1, u + dt / 1.8); rigs.forEach((r, i) => r.p.set(3 + (h[i] - 3) * u, 2 + Math.round(u * 3), !g.light[i])); if (u >= 1) { tickers.splice(tickers.indexOf(f), 1); station.busy = false; grown = true; report(); } }; tickers.push(f);
      function report() {
        h.forEach((v, i) => results.push(tag(at(i ? 2.7 : -2.7, -0.4, 2.4), () => `${i ? "▶" : "◀"} ${v} cm`, "seen")));
        if (fair) { done[fair] = true; G.sfx.play("correct"); } else G.sfx.play("thud");
        tell(() => !d.length ? L("Both perches matched: heights are close. Now change just one thing.", "Las dos iguales: alturas parecidas. Ahora cambia solo una cosa.")
          : !fair ? (d.length > 1 ? L(`${d.length} things differed, so we cannot tell which one did it. Repair the comparison.`, `Cambiaron ${d.length} cosas, así que no sabemos cuál fue. Arregla la comparación.`) : L("Only that one thing differed. Now try the same with light or music.", "Solo cambió eso. Ahora prueba con la luz o la música."))
          : fair === "light" ? L("Only light differed. The shaded seedling stretched taller and paler.", "Solo cambió la luz. La plántula en sombra se estiró más y más pálida.")
          : L("Only music differed. The heights are about the same: no clear effect in this simulated garden.", "Solo cambió la música. Las alturas son casi iguales: sin efecto claro en este jardín simulado."));
        bar(() => [...conditions(), ...(done.light || done.sound ? [{ t: L("Finish", "Terminar"), glow: done.light && done.sound, on: () => finish(2, done.light && done.sound ? 3 : 2, { en: "A fair test changes one thing and keeps water, seed, warmth and age the same. Then the difference has one possible cause.", es: "Una prueba justa cambia una sola cosa y mantiene iguales agua, semilla, calor y edad. Así la diferencia solo tiene una causa posible." }) }] : [])]);
      }
    }
    /* two rhythms: in time when the two perches match, drifting when they do not */
    let next = 0; tickers.push((t, dt) => { next -= dt; if (next > 0 || !G.sfx.isOn() || paused) return; next = 0.62; try { actx = actx || new AudioContext(); actx.resume(); } catch { return; } const off = M.differs(g).length; tick(440, actx.currentTime); tick(off ? 587 : 660, actx.currentTime + Math.min(0.3, off * 0.11)); });
    readouts(() => [L("◀ left perch", "◀ rama izquierda"), L("right perch ▶", "rama derecha ▶")]);
    paint(); bar(conditions);
    tell(() => L("Does music make beans taller? Change only ONE thing between the perches, then grow. Try light too.", "¿La música hace crecer las judías? Cambia solo UNA cosa entre las ramas y deja crecer. Prueba también la luz."));
  }

  /* ===== Flights 4 and 5: twelve plants, then the overlap ===== */
  let dealt = null;
  const seat = (p) => [(p.hours === 6 ? -3.3 : 3.3) + ((p.slot % 2) - 0.5) * 2.1, Math.floor(p.slot / 2) * 2.1 - 2.6];
  const HN = (h) => (h === 6 ? "●" : "▲");
  function flight4() {
    clearFlight(); clearProps(); guideMoth.visible = true;
    const z = STATIONS[3] + 120, rings = [ring(4, 15, z - 30, 2.2, 0xffe27a), ring(-4, 10, z - 62, 2.2, 0xffa8d8)];
    glide({ from: z, st: 3, y: 13, rings, then: festival }); tell(() => L("Carry twelve seed capsules to the Festival Grove.", "Lleva doce cápsulas al Claro del Festival."));
  }
  function festival() {
    arrive(3, { dist: 1.04 }); clearFlight(); dealt = M.deal(); let prediction = 0, phase = 0;
    const caps = dealt.map((p, i) => { const g = onDeck(((i % 4) - 1.5) * 1.5, 0.6, Math.floor(i / 4) * 1.6 - 1.6); add(g, "ball", W.M(0xd9a94e, { metalness: 0.5, roughness: 0.3, emissive: 0x4a3000 }), 0.45, 0.62, 0.45); W.glow(g, 0xffd27a, 1.4, 0, 0, 0, 0.35); return g; });
    readouts(() => [L("12 sealed capsules", "12 cápsulas cerradas")]);
    tell(() => L("Which capsule gets which light? Let chance decide, so no one picks the best seeds.", "¿Qué cápsula recibe cada luz? Que decida el azar, para que nadie elija las mejores."));
    bar(() => [{ t: L("Shuffle by chance", "Sortear"), glow: true, on: shuffle }]);
    function shuffle() {
      bar(null); G.sfx.play("whoosh"); let u = 0; const from = caps.map((c) => c.position.clone());
      const f = (t, dt) => { u = Math.min(1, u + dt / 2); const e = u * u * (3 - 2 * u); caps.forEach((c, i) => { const [x, zz] = seat(dealt[i]); c.position.set(lerp(from[i].x, x, e) + Math.sin(u * Math.PI * 3 + i) * (1 - e) * 2, from[i].y + Math.sin(u * Math.PI) * (1.5 + (i % 3)), lerp(from[i].z, station.z + zz, e)); }); if (u >= 1) { tickers.splice(tickers.indexOf(f), 1); ask(); } }; tickers.push(f);
    }
    function ask() {
      tag(at(-3.3, 0.1, 3), () => L("● 6 h light a day", "● 6 h de luz al día"), "seen"); tag(at(3.3, 0.1, 3), () => L("▲ 12 h light a day", "▲ 12 h de luz al día"), "seen"); readouts(() => [L("6 plants each", "6 plantas cada grupo")]);
      tell(() => L("Predict: which light schedule will give more open leaves?", "Predice: ¿qué horario de luz dará más hojas abiertas?"));
      bar(() => [6, 12].map((h) => ({ t: `${HN(h)} ${h} h`, on: () => { prediction = h; timer(); } })));
    }
    function timer() {
      tell(() => L(`Your prediction: ${HN(prediction)} ${prediction} h. Start the lamp timers.`, `Tu predicción: ${HN(prediction)} ${prediction} h. Pon en marcha los temporizadores.`));
      bar(() => [{ t: L("Run 7 days", "Correr 7 días"), glow: true, on: growAll }]);
    }
    function growAll() {
      bar(null); G.sfx.play("whoosh"); caps.forEach((c) => (c.visible = false));
      const plants = dealt.map((p, i) => { const [x, zz] = seat(p), g = onDeck(x, 0, zz); g.scale.setScalar(0.62); p.view = plant(g, { cm: 1, leaves: 1, pot: p.hours === 6 ? 0x8a5ac8 : 0xc4643a }); tappable(g, () => read(p), 1.6, 1.2); return p.view; });
      let u = 0, d = 0; const f = (t, dt) => { u = Math.min(1, u + dt / 3); const day = Math.ceil(u * 7); if (day !== d) { d = day; G.sfx.play("tick"); readouts(() => [`${L("Day", "Día")} ${d}`]); dealt.forEach((p) => p.view.set(1 + (p.cm - 1) * (d / 7), Math.max(1, Math.round((p.leaves * d) / 7)), false)); } if (u >= 1) { tickers.splice(tickers.indexOf(f), 1); measuring(); } }; tickers.push(f);
    }
    function measuring() {
      phase = 1; const count = () => M.sample(dealt); readouts(() => [L("Noon, day 7", "Mediodía, día 7"), `${L("Plants measured", "Plantas medidas")} ${count().plants} / 12`, `${L("Readings", "Lecturas")} ${count().readings}`]);
      tell(() => L("Measure soil to tip. Tap at least four plants, from both groups. Then tap one plant again.", "Mide de la tierra a la punta. Toca al menos cuatro plantas, de los dos grupos. Luego repite una."));
      bar(() => [{ t: L("Measure next", "Medir otra"), on: () => { const m = dealt.filter((p) => !p.reads.length); if (m.length) read(m.find((p) => p.hours !== (station.last || 12)) || m[0]); } }, { t: L("Measure same again", "Repetir la misma"), alt: true, off: !station.lastP, on: () => read(station.lastP) }]);
    }
    function read(p) {
      if (phase !== 1) return; M.measure(p); station.last = p.hours; station.lastP = p; G.sfx.play("pickup");
      const txt = () => `${HN(p.hours)}${p.slot + 1}: ${p.reads.slice(-3).join(" · ")} cm`;
      if (p.tag) p.tag.set(txt); else p.tag = tag(at(seat(p)[0], (p.view.h || 3) * 0.62 + 0.5, seat(p)[1]), txt, "seen small");
      if (p.reads.length === 2) G.fact(["Same plant, not another", "Misma planta, no otra"], "again", 1);
      paintReads();
      const s = M.sample(dealt), both = [6, 12].every((h) => dealt.some((q) => q.hours === h && q.reads.length)), ok = s.plants >= 4 && both && s.readings > s.plants;
      if (p.reads.length === 2) tell(() => L("A second reading steadies the ruler. It is still one plant, not two.", "Una segunda lectura afina la regla. Sigue siendo una planta, no dos."));
      bar(() => [{ t: L("Measure next", "Medir otra"), off: s.plants >= 12, on: () => { const m = dealt.filter((q) => !q.reads.length); if (m.length) read(m.find((q) => q.hours !== station.last) || m[0]); } }, { t: L("Same again", "Repetir"), alt: true, on: () => read(station.lastP) }, ...(ok ? [{ t: L("Finish", "Terminar"), glow: true, on: () => finish(3, s.plants >= 6 ? 3 : 2, { en: "Twelve plants are twelve independent results. Measuring one plant again gives a steadier number, but it is still one plant.", es: "Doce plantas son doce resultados independientes. Medir otra vez una planta afina el número, pero sigue siendo una planta." }) }] : [])]);
    }
  }
  function flight5() {
    clearFlight(); clearProps(); arrive(3, { dist: 1.04 });
    if (!dealt) dealt = M.deal();
    dealt.forEach((p) => { const [x, zz] = seat(p), g = onDeck(x, 0, zz); g.scale.setScalar(0.62); p.view = plant(g, { cm: p.cm, leaves: p.leaves, pot: p.hours === 6 ? 0x8a5ac8 : 0xc4643a }); p.g = g; p.used = false; p.tag = null; });
    const leafTags = () => dealt.map((p) => (p.tag = tag(at(seat(p)[0], p.view.h * 0.62 + 0.45, seat(p)[1]), () => `${HN(p.hours)} ${p.leaves}`, "leaf", () => pick(p))));
    let chosen = null, pairs = 0, phase = 0; const planks = [];
    readouts(() => [L("Day 7 · open leaves", "Día 7 · hojas abiertas")]); leafTags();
    tell(() => L("Each tag counts open leaves. Ferry the leaf pictures and share them equally in each group.", "Cada etiqueta cuenta hojas abiertas. Lleva sus imágenes y repártelas por igual en cada grupo."));
    bar(() => [{ t: L("Share the leaves", "Repartir hojas"), glow: true, on: share }]);
    function share() {
      bar(null); G.sfx.play("whoosh"); const flying = [];
      [6, 12].forEach((h) => { let n = 0; const mean = h === 6 ? 3 : 4, cx = h === 6 ? -3.3 : 3.3; for (let t = 0; t < 6; t++) add(props, "cyl", W.M(0x6b4525), 0.36, 0.1, 0.36, cx + (t - 2.5) * 0.82, DECK_Y + 0.25, station.z + 3.9);
        dealt.filter((p) => p.hours === h).forEach((p) => { for (let k = 0; k < p.leaves; k++, n++) { const l = add(props, "ball", W.M(0x56c83a, { emissive: 0x1a5a10 }), 0.34, 0.08, 0.18), [x, zz] = seat(p); l.position.copy(at(x, p.view.h * 0.5, zz)); flying.push({ l, a: l.position.clone(), b: at(cx + ((n % 6) - 2.5) * 0.82, 0.4 + Math.floor(n / 6) * 0.3, 3.9), d: n * 0.05 }); } }); });
      let t0 = 0; const f = (t, dt) => { t0 += dt; flying.forEach((q) => { const u = clamp(t0 - q.d, 0, 1); q.l.position.lerpVectors(q.a, q.b, u); q.l.position.y += Math.sin(u * Math.PI) * 2.4; q.l.rotation.y = u * 6; }); if (t0 > 3) { tickers.splice(tickers.indexOf(f), 1); means(); } }; tickers.push(f);
    }
    let mt = [];
    function means() {
      mt = [[-3.3, 3], [3.3, 4]].map(([x, m]) => tag(at(x, 0.4, 5.2), () => L(`Mean: ${m} leaves per plant`, `Media: ${m} hojas por planta`), "seen"));
      G.sfx.play("correct"); tell(() => L("The mean is the equal share: 3 leaves with 6 h, 4 leaves with 12 h.", "La media es el reparto igual: 3 hojas con 6 h, 4 hojas con 12 h."));
      bar(() => [{ t: L("Show the range", "Ver el rango"), glow: true, on: ranges }]);
    }
    function ranges() {
      mt[0].set(() => L("2 to 4 leaves · range 2", "De 2 a 4 hojas · rango 2")); mt[1].set(() => L("3 to 5 leaves · range 2", "De 3 a 5 hojas · rango 2")); phase = 1;
      tell(() => L("The groups overlap. Tap a ● plant and a ▲ plant with the SAME count to light the bridge.", "Los grupos se solapan. Toca una planta ● y una ▲ con el MISMO número para encender el puente."));
      bar(() => [{ t: L("Show me a match", "Muéstrame una pareja"), alt: true, on: hint }]);
    }
    function hint() { for (const a of dealt) if (a.hours === 6 && !a.used) { const b = dealt.find((q) => q.hours === 12 && !q.used && q.leaves === a.leaves); if (b) { chosen = null; pick(a); b.tag.d.classList.add("pulse"); return; } } }
    function pick(p) {
      if (phase !== 1 || p.used) return;
      if (!chosen || chosen.hours === p.hours) { chosen && chosen.tag.d.classList.remove("sel"); chosen = p; p.tag.d.classList.add("sel"); G.sfx.play("click"); return; }
      if (chosen.leaves !== p.leaves) { G.sfx.play("thud"); tell(() => L("Those counts differ. Find the same number in both groups.", "Esos números son distintos. Busca el mismo en los dos grupos.")); return; }
      for (const q of [chosen, p]) { q.used = true; q.tag.d.classList.remove("sel", "pulse"); q.tag.d.classList.add("done"); sparkleAt(at(seat(q)[0], 2.4, seat(q)[1])); }
      chosen = null; G.sfx.play("correct"); planks.push(add(props, "box", W.M(0xffd27a, { emissive: 0xc87a10, emissiveIntensity: 0.8 }), 1.5, 0.2, 1.1, -0.8 + pairs * 1.6, DECK_Y + 0.2, station.z - 0.6)); pairs++;
      if (pairs === 2) bridge();
    }
    function bridge() {
      phase = 2;
      tell(() => L("A higher mean does not guarantee every plant has more leaves. Some plants match.", "Una media mayor no significa que cada planta tenga más hojas. Algunas coinciden."));
      bar(() => [{ t: L("Replay the bridge", "Repetir el puente"), alt: true, on: () => planks.forEach((pl, i) => later(i * 500, () => { G.sfx.play("correct"); sparkleAt(pl.position, 0xffd27a); })) }, { t: L("Choose a route", "Elegir ruta"), glow: true, on: routes }]);
    }
    function routes() {
      tell(() => L("Two ways to the festival, both good. Leaves for shade, or long stems for a climbing frame?", "Dos caminos al festival, ambos buenos. ¿Hojas para dar sombra o tallos largos para trepar?"));
      bar(() => [{ t: L("Leafy plants: windy gap", "Con hojas: paso ventoso"), on: () => cross("leaf") }, { t: L("Tall shoots: sheltered", "Tallos largos: resguardado"), on: () => cross("stem") }]);
    }
  }
  function cross(route) {
    clearProps(); clearFlight(); guideMoth.visible = true; const z0 = STATIONS[3] - 8;
    const rings = [...Array(6)].map((_, i) => ring(route === "leaf" ? Math.sin(i * 1.9) * 5 : Math.sin(i) * 2, 12 + Math.sin(i * 2.3) * (route === "leaf" ? 4 : 1.5), z0 - 22 - i * 22, route === "leaf" ? 2.4 : 2.1, route === "leaf" ? 0x9fffd0 : 0xffc247));
    if (route === "stem") for (let i = 0; i < 9; i++) add(flightGroup, "torus", W.M(0x4d7a2a), 9, 9, 9, 0, 10, z0 - 14 - i * 17);
    const family = [0, 1, 2].map((i) => { const f = W.glider(0.6, false); flightGroup.add(f.g); return f; });
    const cargo = group(flightGroup); plant(cargo, route === "leaf" ? { cm: 6, leaves: 9 } : { cm: 16, leaves: 3 });
    glide({ from: z0, st: 4, y: 12, rings, gusts: route === "leaf", tick: (t) => { family.forEach((f, i) => { f.g.position.set((i - 1) * 5 + Math.sin(t + i * 2), 13 + i + Math.sin(t * 1.3 + i), P.z - 13 - i * 4); f.pose(t + i, { bank: Math.sin(t + i) * 0.2 }); }); cargo.position.set(P.x * 0.9, P.y - 1.9, P.z + 0.3); cargo.scale.setScalar(0.32); }, then: () => celebrate(route) });
    tell(() => route === "leaf" ? L("The wind pushes sideways. Hold your line through the gap.", "El viento empuja de lado. Mantén el rumbo por el hueco.") : L("A sheltered tunnel of vines. Glide your shoots through.", "Un túnel de lianas resguardado. Planea con tus tallos."));
  }
  /* the show: the grove wakes, seasons pass, gliders cross, a sneeze, a surprise */
  function celebrate(route) {
    arrive(4); clearFlight(); const z = station.z; bar(null); G.sfx.play("levelup");
    stations.forEach((s) => s.wake(true));
    const fam = [0, 1, 2, 3, 4].map(() => { const f = W.glider(0.75, false); props.add(f.g); return f; });
    const moths = [...Array(9)].map((_, i) => { const m = W.moth([0xbfffe0, 0xffc8ee, 0xfff0a0][i % 3], 0.6); props.add(m); return m; });
    const leafy = [0x8fd04a, 0x4fae5a, 0xc4dc4a, 0xf09abc].map((c) => W.leafMat(c, 0.4)), tuft = (p, k, s, x, y, z) => { const o = add(p, W.cluster, leafy[k % 4], s, s * 0.8, s, x, y, z); o.castShadow = false; return o; };
    const bridge = [...Array(17)].map((_, i) => { const a = (i - 8) / 8, m = group(props, a * 16, DECK_Y + 9 - a * a * 4, z - 9); add(m, "cyl", W.M(0x7a5a30), 0.28, 2.2, 0.28).rotation.x = Math.PI / 2; for (const d of [-1.1, 1.1]) tuft(m, i, 0.75, 0, 0.1, d); m.userData.k = i; m.scale.setScalar(0.001); return m; });
    const trees = [...Array(26)].map((_, i) => { const g = group(props, (i % 2 ? 1 : -1) * (10 + (i % 7) * 1.6), DECK_Y - 4, z - 4 - (i % 5) * 4); add(g, "cyl", W.M(0x6b4a2c), 0.3, 4, 0.3, 0, 2, 0); for (let k = 0; k < 5; k++) tuft(g, i, 1.5, Math.cos(k * 1.7) * (k ? 1.2 : 0), 4.6 + (k % 3) * 0.7, Math.sin(k * 1.7) * (k ? 1.2 : 0)); g.scale.setScalar(0.001); return g; });
    let age = 0; orbit = still ? null : { t: 0, z };
    tickers.push((t, dt) => {
      age += dt;
      trees.forEach((g, i) => g.scale.setScalar(clamp((age - 0.6 - i * 0.14) / 1.6, 0.001, 1)));
      bridge.forEach((m) => { const s = clamp((age - 2 - m.userData.k * 0.12) / 0.5, 0.001, 1); m.scale.setScalar(s); });
      fam.forEach((f, i) => { const u = ((age * 0.13 + i * 0.13) % 1) * 2 - 1; f.g.position.set(u * 17, DECK_Y + 10.4 - u * u * 3.4 + Math.sin(t * 2 + i) * 0.4, z - 9 + i * 0.3); f.g.rotation.y = -Math.PI / 2; f.pose(t + i); });
      moths.forEach((m, i) => { const a = t * (0.4 + i * 0.03) + i; m.position.set(Math.cos(a) * (4 + i * 0.6), DECK_Y + 3 + Math.sin(a * 2) * 1.4 + i * 0.3, z + Math.sin(a) * 5); m.rotation.y = -a; m.userData.flap(t); });
    });
    readouts(() => [age < 3 ? L("Spring", "Primavera") : age < 6 ? L("Summer", "Verano") : L("A year later", "Un año después")]);
    tell(() => L("Seasons pass. New growth joins the two groves, and the gliders cross.", "Pasan las estaciones. El nuevo bosque une los dos claros y los planeadores cruzan."));
    later(8500, sneeze);
    function sneeze() {
      orbit = null; goalPos.set(-3.4, DECK_Y + 3, z + 10); goalLook.set(-5.2, DECK_Y + 1.2, z + 4.6); P.x = -5.4; pip.g.rotation.y = Math.PI - 0.4;
      tell(() => L("Ah... ah... ACHOO! Pip sneezes a seed into a tiny hat.", "A... a... ¡ACHÍS! Pip estornuda una semilla en un gorrito."));
      later(1400, () => { G.sfx.play("whoosh"); const s = add(props, "ball", W.M(0x8a5a2a), 0.16, 0.2, 0.16); let u = 0; const a = pip.g.position.clone().add(new THREE.Vector3(0, 0.4, 0.9)); const f = (t, dt) => { u = Math.min(1, u + dt); s.position.set(a.x + Math.sin(u * Math.PI) * 0.6, a.y + Math.sin(u * Math.PI) * 2.2, a.z - u * 0.9); if (u >= 1) { tickers.splice(tickers.indexOf(f), 1); hat.visible = true; props.remove(s); sparkleAt(a, 0xffd27a); G.sfx.play("pickup"); bar(() => [{ t: L("Open your surprise", "Abrir tu sorpresa"), glow: true, on: () => { bar(null); tell(null); unbox(G, THREE, dusk); } }]); } }; tickers.push(f); });
    }
    function dusk() {
      clearProps(); clearFlight(); W.dusk(true); hat.visible = true; guideMoth.visible = true;
      const from = STATIONS[0] + 130, rings = [ring(0, 13, from - 40, 3, 0xffc247)];
      for (let i = 0; i < 24; i++) { const a = (i - 11.5) / 11.5; add(flightGroup, "box", W.M(0x6fae3a, { emissive: 0x3a7a20, emissiveIntensity: 0.9 }), 0.9, 0.25, 1.8, a * 12, 16 - a * a * 3, from - 70); }
      const friend = W.glider(0.7, false); flightGroup.add(friend.g);
      glide({ from, y: 12, rings, tick: (t) => { friend.g.position.set(Math.sin(t * 0.7) * 6, 17.4 - Math.sin(t * 0.7) ** 2 * 2, from - 70); friend.g.rotation.y = -Math.PI / 2; friend.pose(t); if (P.z < from - 96 && !run.done) { run.done = true; run.hold = true; tell(null); W.dusk(false); hud(false); G.win(4, 3, { en: "Means were 3 and 4 leaves, yet some plants in each group matched. The first branch now has a way across.", es: "Las medias fueron 3 y 4 hojas, pero algunas plantas coincidieron. La primera rama ya tiene por dónde cruzar." }, start); } } });
      tell(() => L("Ride the warm air back to the first branch at dusk. Follow the glider across the new bridge.", "Vuelve con el aire cálido a la primera rama al atardecer. Sigue al planeador por el puente nuevo."));
    }
  }

  /* ---------- levels ---------- */
  const FLIGHTS = [flight1, flight2, flight3, flight4, flight5];
  const NAMES = [["Follow the light", "Sigue la luz"], ["Race my prediction", "Corre mi predicción"], ["The singing garden", "El jardín que canta"], ["Twelve plants", "Doce plantas"], ["Find the overlap", "Busca el solapamiento"]];
  function start(i) {
    gen++; waits.length = 0; level = i; here = i; G.closeScreen(); orbit = null; card && card.remove(); card = null; W.dusk(false); hat.visible = false; pip.g.rotation.y = 0; stationRingCount = 0;
    stations.forEach((s, k) => s.wake(G.stars(k) > 0 && k < i)); hud(true); paintPlace(); dials.hidden = true; logState = null; paintLog(); clearFlight(); clearProps(); tell(null); bar(null); mode = "brief"; run = null; station = null; brief(i);
  }
  const MISSIONS = [
    () => [L("You are Pip, a sugar glider, carrying seeds to the nurseries above the clouds.", "Eres Pip, un petauro del azúcar, y llevas semillas a los viveros sobre las nubes."), L("Drag your finger to steer. Chase the sun drops: a long streak is worth more.", "Arrastra el dedo para dirigir. Persigue las gotas de sol: una buena racha vale más."), L("At the nursery, work out why one bean seedling grew so much taller than the other.", "En el vivero, descubre por qué una plántula de judía creció mucho más que la otra.")],
    () => [L("Two bean seedlings are growing: one in daylight, one in the dark.", "Crecen dos plántulas de judía: una con luz y otra a oscuras."), L("Each golden ring is a morning, two days after the last. Fly through it to measure them.", "Cada aro dorado es una mañana, dos días después de la anterior. Crúzalo para medirlas."), L("After three rings, predict their height on day 11. The closer you are, the more points.", "Tras tres aros, predice su altura el día 11. Cuanto más te acerques, más puntos.")],
    () => [L("A nursery keeper says music makes bean plants grow taller. Is it true?", "Una cuidadora dice que la música hace crecer más las judías. ¿Es verdad?"), L("Change only one thing between the two perches, grow them, and compare the heights.", "Cambia solo una cosa entre las dos ramas, deja crecer y compara las alturas.")],
    () => [L("Does more lamp light give a bean plant more leaves? Twelve seeds will tell us.", "¿Más luz de lámpara da más hojas a una judía? Doce semillas nos lo dirán."), L("Deal the seeds into two groups by chance, grow them, then measure them.", "Reparte las semillas en dos grupos al azar, hazlas crecer y mídelas.")],
    () => [L("The festival bridge needs an answer: which light schedule gave more leaves?", "El puente del festival necesita una respuesta: ¿qué horario de luz dio más hojas?"), L("Share out the leaves to find each average, then match plants that are alike.", "Reparte las hojas para hallar cada media y empareja las plantas que coinciden.")],
  ];
  let briefing = -1;
  function brief(i) {
    briefing = i; const lines = MISSIONS[i]();
    card && card.remove(); card = el("cc-card", `<h3>${L(...NAMES[i])}</h3>${lines.map((t) => `<p>${t}</p>`).join("")}<p class="cc-purse">✨ ${purse}</p><button type="button" class="pk-btn">${L("Fly!", "¡A volar!")}</button>`);
    say(lines); card.querySelector("button").onclick = () => { card.remove(); card = null; briefing = -1; hush(); G.sfx.play("whoosh"); G.fact([NAMES[i][0], NAMES[i][1]], "lv" + i + gen, 1); FLIGHTS[i](); };
  }
  function menu() {
    gen++; waits.length = 0; briefing = -1; logState = null; paintLog(); mode = "menu"; run = null; station = null; orbit = null; clearProps(); clearFlight(); hud(false); clearTags(); guideFn = null; guideMoth.visible = false; W.dusk(false); pip.g.visible = true; pip.g.rotation.y = 0;
    stations.forEach((s, k) => s.wake(G.stars(k) > 0)); P.x = 0; P.y = 13; P.z = 0; camPos.set(0, 15.4, 7); camLook.set(0, 13, -8);
    G.menu(start, { en: "Glide between giant trees as Pip, a seed courier, and find out which bean plants thrive above the clouds. Simulated classroom data.", es: "Planea entre árboles gigantes como Pip, mensajero de semillas, y descubre qué judías prosperan sobre las nubes. Datos simulados." });
  }

  /* ---------- one loop ---------- */
  let frames = 0, slow = 0, clock = 0;
  S.run((dt) => {
    if (frames < 240) { frames++; if (frames > 60) slow += dt; if (frames === 240 && slow / 180 > 0.034) W.lowQuality(); }
    if (paused || G.paused) return; clock += dt; const t = clock;
    for (let i = waits.length - 1; i >= 0; i--) { const w = waits[i]; if (w.gen !== gen) { waits.splice(i, 1); continue; } if ((w.t -= dt) <= 0) { waits.splice(i, 1); w.fn(); } }
    if (mode === "menu") { P.z -= dt * 4; if (P.z < -150) P.z = 0; P.x = Math.sin(t * 0.4) * 4; pip.g.position.set(P.x, 13 + Math.sin(t * 0.8), P.z); pip.pose(t, { bank: -Math.cos(t * 0.4) * 0.25 }); goalPos.set(P.x * 0.6, 15, P.z + 6.4); goalLook.set(P.x * 0.8, 13, P.z - 7); camPos.z = goalPos.z; camLook.z = goalLook.z; }
    else if (run) { if (run.st !== undefined || run.tick) { } const r = run; flyTick(dt, t); if (r.rings) stationRingCount = r.got; }
    else if (station) { pip.pose(t, { spread: 0.34 }); }
    tickers.slice().forEach((f) => f(t, dt));
    if (guideMoth.visible) guideMoth.userData.flap(t);
    if (orbit) { orbit.t += dt; const a = orbit.t * 0.55; goalPos.set(Math.sin(a) * 24, DECK_Y + 9 + orbit.t * 0.7, orbit.z - 4 + Math.cos(a) * 24); goalLook.set(0, DECK_Y + 5, orbit.z - 5); }
    const k = 1 - Math.exp(-dt * (mode === "glide" ? 9 : 2.6)); camPos.lerp(goalPos, k); camLook.lerp(goalLook, k);
    if (mode === "glide") { camPos.z = goalPos.z; camLook.z = goalLook.z; }
    camera.position.copy(camPos); camera.lookAt(camLook);
    W.update(dt, t, mode === "station" && station ? station.z : P.z, camera);
    if (mode !== "menu") { paintReads(); placeTags(); }
  });
  window.__cc = { P, W, S, start, get run() { return run; }, get station() { return station; }, get dealt() { return dealt; }, speed(v) { SPEEDS[speed][0] = v; }, tapCount: () => taps.length };
  menu();
}
