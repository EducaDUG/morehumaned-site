/* Roofs of the Aurora: walk the rock shelf as an otter engineer, learn grip and anchoring from the shore animals,
   fold a bridge, compare roofs in a wind tunnel, then build roofs and watch the storm test them. */
import { createGame } from "../../engine/pl-kit.js?v=8";
import { stage3d, keys } from "../../engine/pl-3d.js?v=2";
import { createMusic } from "../../engine/pl-music.js?v=5";
import * as M from "./sim.js?v=1";
import { world } from "./world.js?v=2";

const G = createGame({ id: "roofs-of-the-aurora", name: { en: "Roofs of the Aurora", es: "Tejados de la aurora" }, levels: 5 });
const L = (en, es) => (G.lang === "es" ? es : en), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ICON = ["\u{1F43E}", "\u{1F309}", "\u{1F32C}️", "\u{1F3E0}", "\u{1F30C}"];
const num = (v) => (G.lang === "es" ? String(v).replace(".", ",") : String(v));
const PART = { low: ["Low roof", "Tejado bajo"], anchors: ["Strong anchors", "Anclas fuertes"], ribs: ["Deep ribs", "Costillas hondas"], joints: ["Bendy joints", "Uniones flexibles"] };
const part = (p) => L(...PART[p]);
const HOUSE = { ledge: ["the smooth ledge", "la cornisa lisa"], crossing: ["the wide crossing", "el paso ancho"], shifted: ["the turned wind", "el viento girado"] };

const S = await stage3d(G, { sky: 0x14244a, fov: 52 });
if (S) boot();

function boot() {
  const { THREE, camera } = S, W = world(S, { still });
  const music = createMusic(G, { vol: 0.3 });
  addEventListener("pointerdown", () => music.start(), { once: true });
  let hero = W.otter(W.group());
  const P = { x: 0, y: 0, z: 2 }, goal = { x: 0, z: 2 };

  /* ---------- screen furniture ---------- */
  const el = (cls, html = "", tag = "div") => { const d = document.createElement(tag); d.className = cls; d.innerHTML = html; G.stage.append(d); return d; };
  const top = el("ra-top"), where = el("ra-chip ra-where"), chipA = el("ra-chip"), chipB = el("ra-chip"); top.append(where, chipA, chipB);
  const guide = el("ra-guide"), line = document.createElement("span"), hear = document.createElement("button"); hear.type = "button"; hear.className = "ra-hear"; hear.textContent = "\u{1F50A}"; guide.append(line, hear);
  const pop = el("ra-pop"), tagBox = el("ra-tags"), side = el("ra-side"), panel = el("ra-panel"); panel.hidden = true;
  const bPause = document.createElement("button"); bPause.type = "button"; bPause.textContent = "⏸️"; side.append(bPause);
  const bLow = el("ra-beam", "", "button"); bLow.type = "button"; bLow.hidden = true;

  /* ---------- recorded voice and little notes ---------- */
  const clips = { en: {}, es: {} }, voice = new Audio(); let wanted = null;
  fetch("audio/captions.json").then((r) => r.json()).then((j) => { for (const l in j) for (const k in j[l]) clips[l][j[l][k]] = `audio/${l}-${k}.mp3`; if (wanted) say(wanted); }).catch(() => {});
  const duck = (on) => music.duck && music.duck(on);
  const hush = () => { wanted = null; voice.pause(); duck(false); };
  function say(fn) { hush(); if (!G.sfx.isOn() || !fn) return; wanted = fn; const src = clips[G.lang][fn()]; if (!src) return; voice.src = src; voice.play().then(() => duck(true)).catch(() => {}); }
  voice.onended = voice.onerror = () => duck(false);
  G.sfx.onChange((on) => !on && hush());
  let actx = null;
  function pluck(hz, at = 0, vol = 0.11, type = "sine", dur = 0.8) {
    if (!G.sfx.isOn()) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + at; o.type = type; o.frequency.value = hz; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + 0.05); } catch {}
  }
  const SCALE = [330, 392, 440, 494, 587, 659, 784];
  const chord = () => [330, 415, 494, 659].forEach((h, i) => pluck(h, i * 0.08));
  const drumHit = (k = 0) => { pluck(110 + k * 30, 0, 0.3, "sine", 0.35); pluck(220 + k * 40, 0, 0.08, "triangle", 0.18); };
  const crash = () => { for (let i = 0; i < 9; i++) pluck(70 + Math.random() * 120, i * 0.03, 0.06, "sawtooth", 0.5); };
  const buzz = (ms) => navigator.vibrate && navigator.vibrate(ms);

  /* ---------- the flow ---------- */
  let gen = 0, mode = "menu", hold = false, clock = 0, rate = 1, slips = 0, popT = 0, note = 0, tiles = 0, loose = 0;
  let waits = [], tags = [], houses = [], flyers = [], ticks = [], guideFn = null, cardFn = null, panelFn = null, camFix = null, snap = true, steering = false, countA = () => "", countB = () => "", whereFn = null, lowT = 0, walker = null;
  const until = (test) => { const g = gen; return new Promise((res) => waits.push({ g, test, res })); };
  const sleep = (sec) => { let t = 0; return until((dt) => (t += dt) >= sec); };
  function tell(fn, speak = true) { guideFn = fn; line.textContent = fn ? fn() : ""; guide.hidden = !fn; if (fn && speak) say(fn); }
  hear.onclick = () => guideFn && say(guideFn);
  const shout = (text) => { pop.textContent = text; pop.className = "ra-pop on"; popT = 1.8; };
  const paintTop = () => {
    where.textContent = whereFn ? whereFn() : L("Storm village", "Aldea de la tormenta");
    const a = countA(), b = countB(); chipA.textContent = a; chipA.hidden = !a; chipB.textContent = b; chipB.hidden = !b;
    const under = `${top.offsetTop + top.offsetHeight + 4}px`; if (!top.hidden && guide.style.top !== under) guide.style.top = under;
    bPause.setAttribute("aria-label", L("Pause", "Pausa")); hear.setAttribute("aria-label", L("Read it to me", "Léemelo"));
    bLow.textContent = `⬇️ ${L("Lean low", "Agáchate")}`; bLow.setAttribute("aria-pressed", String(lowT > 0));
  };
  function lean() { if (hold || mode !== "go") return; lowT = 1.9; bLow.classList.add("on"); pluck(240, 0, 0.08, "triangle"); }
  bLow.addEventListener("pointerdown", lean);

  const tag = (x, y, z, fn, cls = "") => { const d = document.createElement("div"); d.className = "ra-tag " + cls; d.textContent = fn(); tagBox.append(d); const t = { d, pos: new THREE.Vector3(x, y, z), fn }; tags.push(t); return t; };
  const clearTags = () => { tags.forEach((t) => t.d.remove()); tags = []; };
  function sheet(draw) { panelFn = draw; if (!draw) { panel.hidden = true; panel.innerHTML = ""; return; } const [html, on = {}, wire] = draw(); panel.innerHTML = html; panel.hidden = false; panel.querySelectorAll("[data-a]").forEach((b) => { const fn = on[b.dataset.a]; if (fn) b.onclick = () => fn(b); }); wire && wire(panel); }
  const repaint = () => panelFn && sheet(panelFn);
  const btn = (a, text, o = "") => `<button type="button" class="pk-btn ${o}" data-a="${a}">${text}</button>`;
  const ask = (textFn, opts) => new Promise((res) => { const g = gen; sheet(() => [`${textFn ? textFn() : ""}<div class="ra-row">${opts.map(([, fn], i) => btn("c" + i, fn(), i ? "alt" : "")).join("")}</div>`, Object.fromEntries(opts.map(([v], i) => ["c" + i, () => { if (g !== gen) return; sheet(null); chord(); res(v); }]))]); });

  function mission(i, textFn) {
    mode = "brief"; const g = gen;
    return new Promise((resolve) => { let c; cardFn = () => { c && c.remove(); c = el("ra-card", `<div class="ra-big">${ICON[i]}</div><h3>${textFn()}</h3><button type="button" class="pk-btn">${L("Play", "Jugar")}</button>`); c.querySelector("button").onclick = () => { if (g !== gen) return; c.remove(); cardFn = null; hush(); chord(); mode = "go"; resolve(); }; }; cardFn(); say(textFn); });
  }
  /* a finger trail: touch the gold dots in order, either by sliding or by tapping. points are in a 100 by 100 square */
  function swipe(points, path) {
    const g = gen, box = el("ra-swipe"); let next = 0;
    const draw = () => (box.innerHTML = `<svg viewBox="0 0 100 100"><path class="path" d="${path}"/>${points.map(([x, y], i) => `<circle class="dot ${i < next ? "on" : i === next ? "next" : ""}" cx="${x}" cy="${y}" r="5"/>`).join("")}</svg>`);
    draw();
    return new Promise((resolve) => {
      const hit = (e) => { if (hold || g !== gen) return; const r = box.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
        while (next < points.length && Math.hypot(points[next][0] - x, points[next][1] - y) < 11) { pluck(SCALE[next % 7] * 1.5, 0, 0.07); next++; draw(); }
        if (next >= points.length) { next = points.length + 1; box.remove(); chord(); resolve(); } };
      box.addEventListener("pointerdown", (e) => { try { box.setPointerCapture(e.pointerId); } catch {} hit(e); }); box.addEventListener("pointermove", (e) => (e.buttons || e.pointerType === "touch") && hit(e));
    });
  }

  const ding = () => { pluck(SCALE[note % 7]); pluck(SCALE[(note + 2) % 7], 0.09); pluck(SCALE[(note++ + 4) % 7], 0.18); buzz(15); };
  /* every solution earns a musical roof tile: each one adds a note to the tune */
  function tile() { tiles++; for (let i = 0; i <= Math.min(6, tiles); i++) pluck(SCALE[(i * 2) % 7] * 2, i * 0.13, 0.09, "triangle"); shout(L("Roof tile earned!", "¡Teja musical!")); paintTop(); }
  const stars = () => (slips <= 1 ? 3 : slips <= 3 ? 2 : 1);
  async function finish(i, textFn) {
    mode = "landing"; bLow.hidden = true; sheet(null); tell(null); chord(); shout(L("Well built!", "¡Bien construido!")); await sleep(1.4);
    mode = "done"; tagBox.style.visibility = "hidden"; say(textFn); G.win(i, stars(), textFn(), start); paintTop();
  }
  function enter() {
    W.clear(); clearTags(); houses = []; flyers = []; ticks = []; walker = null; camFix = null; snap = true;
    hero = W.otter(W.group()); Object.assign(P, { x: 0, y: 0, z: 2 }); goal.x = 0; goal.z = 2; hero.g.rotation.y = 0;
  }
  const view = (p, l, half = 0) => (camFix = { p, l, half });
  const dist = (x, z) => Math.hypot(P.x - x, P.z - z);
  const addHouse = (x, z, o) => { const h = W.house(x, z, o); houses.push(h); return h; };
  /* loose shells riding the gale: tap them for the tune */
  function gale(cx, cy, cz, spread = 4) {
    const f = { m: W.flyer(), t: 0, x: cx - spread, y: cy + Math.random() * 1.6, z: cz + (Math.random() - 0.3) * 2, v: 2.2 + Math.random() * 1.6 }; flyers.push(f); f.m.position.set(f.x, f.y, f.z); return f;
  }
  function catchAt(e) {
    const r = S.el.getBoundingClientRect(), v = new THREE.Vector3();
    for (const f of flyers.slice()) { v.copy(f.m.position).project(camera); const x = (v.x * 0.5 + 0.5) * r.width + r.left, y = (-v.y * 0.5 + 0.5) * r.height + r.top;
      if (Math.hypot(e.clientX - x, e.clientY - y) < 44) { f.m.parent.remove(f.m); flyers.splice(flyers.indexOf(f), 1); loose++; ding(); shout(`+1 ${L("shell", "concha")}`); paintTop(); return true; } }
    return false;
  }

  /* ---------- 1. the rock shelf: walk, lean, learn from the shore animals ---------- */
  async function level1() {
    enter(); W.causeway(8, -44); W.village(-52);
    await mission(0, () => L("A storm is coming and the village needs you. Walk the rock shelf and learn how shore animals hold on.", "Viene una tormenta y la aldea te necesita. Recorre la cornisa y aprende cómo se agarran los animales."));
    let got = 0, braced = 0, shoe = false; const pieces = [[-1.2, -3], [1.3, -8], [-0.6, -19], [1.1, -24], [-1.3, -34]].map(([x, z]) => ({ x, z, g: W.piece(x, z) }));
    countA = () => `${L("Tool pieces", "Piezas")}: ${got} ${L("of", "de")} ${pieces.length}`; countB = () => (braced ? `${L("Waves braced", "Olas aguantadas")}: ${braced}` : "");
    W.limpet(1.5, 0.02, -14, 0.7); W.mussel(-1.5, 0.02, -29, 0.7); tag(1.5, 1.3, -14, () => L("Limpet", "Lapa")); tag(-1.5, 1.3, -29, () => L("Mussel", "Mejillón"));
    bLow.hidden = false; walker = { z0: -41, z1: 4 };
    tell(() => L("Follow the rock shelf. Touch the path where you want to walk.", "Sigue la cornisa. Toca el camino hacia donde quieras andar."));
    let next = 5, warned = false, sprayX = -1;
    ticks.push((dt) => {
      pieces.forEach((p) => { if (p.g.visible && dist(p.x, p.z) < 0.9) { p.g.visible = false; got++; ding(); paintTop(); } });
      if (mode !== "go" || camFix || P.z > -2) return;
      next -= dt;
      if (next < 1.7 && !warned) { warned = true; W.air.gust = 0.75; sprayX = Math.random() < 0.5 ? -1 : 1; shout(L("Spray! Lean low!", "¡Ola! ¡Agáchate!")); pluck(150, 0, 0.14, "sawtooth", 1); }
      if (next <= 0) {
        next = 5.5 + Math.random() * 2; warned = false; W.splash(P.x + sprayX * 2.2, P.z - 0.4, 30); crash(); buzz(60);
        if (lowT > 0) { braced++; ding(); } else { goal.z = P.z = Math.min(4, P.z + (shoe ? 0.5 : 1.8)); goal.x = P.x = clamp(P.x - sprayX * 0.5, -1.6, 1.6); shout(L("Whoosh!", "¡Fuera!")); }
        W.air.gust = 0.15; paintTop();
      }
    });
    await until(() => P.z < -12.8);
    goal.x = -0.9; goal.z = P.z; walker = null; bLow.hidden = true; lowT = 0; view([1.5, 1.9, -12.1], [1.5, 0.2, -14], 0.85);
    tell(() => L("A limpet clings with one broad muscular foot. Trace its outline to shape a gripping shoe. Do not touch the animal.", "La lapa se agarra con un pie ancho y musculoso. Recorre su contorno para dar forma a un zapato que agarre. No toques al animal."));
    const oval = [...Array(10)].map((_, i) => [50 + Math.sin((i / 10) * 6.283) * 34, 50 - Math.cos((i / 10) * 6.283) * 42]);
    await swipe([...oval, oval[0]], "M50 8 C95 8 95 92 50 92 C5 92 5 8 50 8Z");
    shoe = true; shout(L("Gripping shoe made!", "¡Zapato que agarra!")); await sleep(1.2); camFix = null; bLow.hidden = false; walker = { z0: -41, z1: 4 };
    tell(() => L("Your shoe has a broad sole you can peel off again, so spray pushes you back less. Walk on.", "Tu zapato tiene una suela ancha que se puede despegar, así la ola te empuja menos. Sigue adelante."));
    await until(() => P.z < -27.8);
    goal.x = 0.9; goal.z = P.z; walker = null; bLow.hidden = true; lowT = 0; view([-1.5, 1.9, -27.1], [-1.5, 0.2, -29], 0.85);
    tell(() => L("A mussel ties itself down with many threads. Pull three lines out from the middle, like its threads.", "El mejillón se ata con muchos hilos. Tira de tres cuerdas desde el centro, como sus hilos."));
    for (const [x, y] of [[14, 82], [86, 82], [50, 10]]) await swipe([[50, 50], [lerp(50, x, 0.5), lerp(50, y, 0.5)], [x, y]], `M50 50L${x} ${y}`);
    shout(L("Anchored!", "¡Anclado!")); await sleep(1.2); camFix = null; bLow.hidden = false; walker = { z0: -41, z1: 4 };
    tell(() => L("Lines pulling different ways hold firm. Now reach the village.", "Las cuerdas que tiran hacia distintos lados aguantan firmes. Ahora llega a la aldea."));
    await until(() => P.z < -39.5);
    ticks = []; walker = null; if (got === pieces.length) tile(); W.air.gust = 0.1;
    finish(0, () => L("The limpet grips with a broad foot. The mussel holds with many threads.", "La lapa agarra con un pie ancho. El mejillón se sujeta con muchos hilos."));
  }

  /* ---------- 2. the broken span: a fold makes a flat sheet stiff ---------- */
  async function level2() {
    enter(); W.causeway(8, -30, [-7.9, -12.5]); W.village(-40); const sp = W.span(-10.2);
    await mission(1, () => L("The bridge is broken. You have one thin sheet. Make it strong enough to walk on.", "El puente está roto. Tienes una sola lámina fina. Hazla resistente para poder cruzar."));
    let folds = 0; const log = [];
    const table = () => `<table class="ra-log"><tr><th>${L("Folds along the sheet", "Pliegues a lo largo")}</th><th>${L("Sag with your weight (cm)", "Se hunde con tu peso (cm)")}</th></tr>${log.map(([f, s]) => `<tr><td>${f}</td><td class="${s > 2 ? "bad" : "good"}">${num(s)}</td></tr>`).join("")}</table>`;
    countA = () => `${L("Folds", "Pliegues")}: ${folds}`; countB = () => `${L("Aim: sag 2 cm or less", "Meta: hundirse 2 cm o menos")}`; paintTop();
    P.z = goal.z = -6.6; view([4.6, 4.4, -4.4], [0, -0.2, -10.4], 2.9);
    for (;;) {
      tell(log.length ? () => L("Fold it again, or try the crossing. Same sheet, same weight.", "Dóblala otra vez o prueba a cruzar. La misma lámina, el mismo peso.") : () => L("First try the flat sheet and watch the middle.", "Primero prueba la lámina plana y mira el centro."));
      const what = await ask(log.length ? table : null, [["test", () => L("Step on it", "Pisarla")], ...(log.length && folds < 3 ? [["fold", () => L("Fold it", "Doblar")]] : [])]);
      if (what === "fold") {
        tell(() => L("Slide your finger up the gold dots to fold the sheet along its length.", "Desliza el dedo por los puntos dorados para doblar la lámina a lo largo."));
        await swipe([[50, 92], [50, 71], [50, 50], [50, 29], [50, 8]], "M50 92L50 8"); folds++; sp.fold(folds); drumHit(folds); paintTop(); await sleep(0.7); continue;
      }
      const s = M.sag(folds); mode = "auto";
      walker = null; goal.z = -10.2; await until(() => P.z < -9.9); sp.load(s); await sleep(1.6); log.push([folds, s]);
      if (s <= 2) break;
      shout(`${L("Sags", "Se hunde")} ${num(s)} cm`); crash(); goal.z = -6.6; await until(() => P.z > -6.9); sp.load(0); mode = "go";
    }
    shout(`${L("Only", "Solo")} ${num(M.sag(folds))} cm`); goal.z = -14.5; await until(() => P.z < -11); sp.load(0); await until(() => P.z < -14.2); mode = "go"; tile();
    sheet(() => [table()]); await sleep(2.6);
    finish(1, () => L("Same sheet, same weight: folding it along its length made it far stiffer.", "Misma lámina, mismo peso: doblarla a lo largo la hizo mucho más rígida."));
  }

  /* ---------- 3. the wind tunnel: the same wind on a plain roof and a ribbed roof ---------- */
  async function level3() {
    enter(); W.causeway(8, -6); const tn = W.tunnel(-9);
    await mission(2, () => L("A wind tunnel. One roof is plain and one has ribs. Turn up the wind and catch the shells that blow loose.", "Un túnel de viento. Un tejado es liso y otro tiene costillas. Sube el viento y atrapa las conchas que salen volando."));
    let wind = 0, best = 0, gain = 0, done = false; loose = 0;
    const bends = () => [M.tunnel(wind, false), M.tunnel(wind, true)];
    countA = () => `${L("Shells caught", "Conchas atrapadas")}: ${loose} ${L("of", "de")} 5`; countB = () => (best ? `${L("Biggest gap", "Mayor diferencia")}: ${num(best)} cm` : ""); paintTop();
    tag(-1.55, 2.75, -9, () => L("Plain roof", "Tejado liso")); tag(1.55, 2.75, -9, () => L("Ribbed roof", "Tejado con costillas"));
    P.z = goal.z = -5.4; P.x = goal.x = -2.2; view([0, 4.4, 0.4], [0, 1.4, -9], 3.25);
    const read = () => { const [a, b] = bends(); panel.querySelector("#w").textContent = num(wind); panel.querySelector("#a").textContent = num(a); panel.querySelector("#b").textContent = num(b); };
    sheet(() => [`<table class="ra-log"><tr><th>${L("Wind (model units)", "Viento (unidades del modelo)")}</th><th>${L("Plain bends (cm)", "Liso se dobla (cm)")}</th><th>${L("Ribbed bends (cm)", "Costillas se dobla (cm)")}</th></tr><tr><td id="w"></td><td id="a"></td><td id="b"></td></tr></table><input type="range" min="0" max="14" step="1" value="${wind}" aria-label="${L("Wind strength", "Fuerza del viento")}">`, {}, (p) => { p.querySelector("input").oninput = (e) => { wind = +e.target.value; W.air.gust = wind / 16; const [a, b] = bends(); best = Math.max(best, Math.round((a - b) * 10) / 10); tn.set(wind, [a, b]); read(); paintTop(); pluck(120 + wind * 30, 0, 0.04, "triangle", 0.2); }; read(); }]);
    tell(() => L("Slide to raise the wind. Tap the flying shells to catch them.", "Desliza para subir el viento. Toca las conchas que vuelan para atraparlas."));
    ticks.push((dt) => { tn.set(wind, bends()); if (wind >= 6 && (gain += dt) > 1.1 && flyers.length < 3) { gain = 0; gale(0, 1.4, -7.4, 3.4); } });
    await until(() => loose >= 5 && wind >= 10);
    done = true; ticks = []; shout(L("Compare them!", "¡Compáralos!"));
    tell(() => L("The same wind pushed both roofs. The ribbed one bent far less.", "El mismo viento empujó los dos tejados. El de costillas se dobló mucho menos."));
    await sleep(2.5); const a = M.tunnel(10, false), b = M.tunnel(10, true);
    await ask(() => `<p class="ra-lead">${L("At wind 10 the plain roof bent", "Con viento 10 el liso se dobló")} <b>${num(a)} cm</b>. ${L("The ribbed roof bent", "El de costillas")} <b>${num(b)} cm</b>.</p>`, [["go", () => L("Take the ribs with me", "Llevar las costillas")]]);
    flyers.splice(0).forEach((f) => f.m.parent.remove(f.m)); tile(); W.air.gust = 0.1;
    finish(2, () => L("Ribs add depth, and depth resists bending. That is why many shells are ridged.", "Las costillas dan grosor y el grosor resiste el doblado. Por eso muchas conchas tienen surcos."));
  }

  /* ---------- 4 and 5. build a roof, then let the storm test it ---------- */
  const HX = 0, HZ = -9;
  const results = (log) => (log.length ? `<table class="ra-log"><tr><th>${L("Upgrades", "Mejoras")}</th><th>${L("Slid (cm)", "Resbaló (cm)")}</th><th>${L("Bent (cm)", "Se dobló (cm)")}</th><th>${L("Swayed (cm)", "Se meció (cm)")}</th></tr>${log.slice(-3).map((r) => `<tr><td>${r.up.map(part).join(" + ")}</td>${[["slide", r.h.slideMax], ["bend", r.h.bendMax], ["sway", M.LIMIT_SWAY]].map(([k, max]) => `<td class="${r.out[k] > max ? "bad" : "good"}">${num(r.out[k])}</td>`).join("")}</tr>`).join("")}</table>` : "");
  function workbench(house, key, up, log) {
    return new Promise((res) => {
      const g = gen, h = M.HOUSE[key];
      sheet(() => [`${results(log)}<p class="ra-lead">${L("Craft units used", "Unidades de material usadas")}: <b>${M.cost(up)} ${L("of", "de")} ${M.BUDGET}</b>. ${L("Upgrade two parts.", "Mejora dos piezas.")}<br>${L("Limits", "Límites")}: ${L("slide", "resbalar")} ${h.slideMax} cm, ${L("bend", "doblar")} ${h.bendMax} cm, ${L("sway", "mecer")} ${M.LIMIT_SWAY} cm.</p><div class="ra-part">${M.PARTS.map((p) => `<button type="button" data-a="${p}" aria-pressed="${up.includes(p)}" ${!up.includes(p) && up.length >= 2 ? "disabled" : ""}>${part(p)} +2</button>`).join("")}</div>${up.length === 2 ? btn("go", L("Let the storm in", "Que entre la tormenta")) : ""}`,
        { ...Object.fromEntries(M.PARTS.map((p) => [p, () => { if (g !== gen) return; const i = up.indexOf(p); if (i < 0) up.push(p); else up.splice(i, 1); house.dress(up.slice()); drumHit(M.PARTS.indexOf(p)); repaint(); }])), go: () => { if (g !== gen) return; sheet(null); chord(); res(); } }]);
    });
  }
  async function trial(house, key, log) {
    const h = M.HOUSE[key], up = [];
    house.dress([]); countA = () => (loose ? `${L("Shells caught", "Conchas atrapadas")}: ${loose}` : ""); countB = () => `${L("Roof tiles", "Tejas musicales")}: ${tiles}`;
    for (;;) {
      await workbench(house, key, up, log);
      mode = "storm"; const out = M.storm(key, up); let t = 0, gain = 0;
      tell(() => L("Here it comes. Watch the roof. Tap the loose shells to save them.", "Ahí viene. Mira el tejado. Toca las conchas sueltas para salvarlas."));
      countA = () => `${L("Slid", "Resbaló")} ${num(live.slide)} cm · ${L("Bent", "Dobló")} ${num(live.bend)} cm · ${L("Swayed", "Meció")} ${num(live.sway)} cm`; countB = () => (loose ? `${L("Shells", "Conchas")}: ${loose}` : "");
      const live = { slide: 0, bend: 0, sway: 0 }, r = (v) => Math.round(v * 10) / 10;
      await until((dt) => {
        t += dt; const k = clamp((t - 0.6) / 3.2, 0, 1), gust = clamp(t / 2, 0, 1) * (t > 5.6 ? clamp((7 - t) / 1.4, 0, 1) : 1); W.air.gust = 0.15 + gust * 0.85;
        live.slide = r(out.slide * k); live.bend = r(out.bend * k); live.sway = r(out.sway * k); house.show({ slide: live.slide, bend: live.bend * (0.85 + gust * 0.15), sway: live.sway * gust });
        if ((gain += dt) > 0.9 && t < 5.5) { gain = 0; gale(HX, 1.8, HZ + 1.6, 4); W.splash((Math.random() < 0.5 ? -1 : 1) * (3 + Math.random()), HZ + 1, 12); pluck(90 + Math.random() * 50, 0, 0.09, "sawtooth", 0.9); }
        paintTop(); return t > 7;
      });
      log.push({ up: up.slice(), out, h }); W.air.gust = 0.15; flyers.splice(0).forEach((f) => f.m.parent.remove(f.m));
      if (out.ok) { house.show({ slide: out.slide, bend: out.bend * 0.4, sway: 0 }); tile(); tell(() => L("It held. The windows are lit again.", "Aguantó. Las ventanas vuelven a brillar.")); mode = "go"; await sleep(2.2); return up; }
      slips++;
      if (out.slide > h.slideMax) { let k = 0; crash(); shout(L("Runaway roof!", "¡Tejado fugitivo!")); await until((dt) => { k += dt * 0.7; house.sled(Math.min(1, k)); return k >= 1; });
        const pg = W.penguin(HX + 2.4, HZ + 2); tell(() => L("The roof went sledging and came back with a snow penguin. It needs to grip or catch less wind.", "El tejado se fue de trineo y volvió con un pingüino de nieve. Necesita agarrarse o recibir menos viento.")); await sleep(3.4); pg.parent.remove(pg); }
      else if (out.bend > h.bendMax) { crash(); tell(() => L("It stayed put but bent too far. Make it stiffer or let it catch less wind.", "Se quedó en su sitio, pero se dobló demasiado. Hazlo más rígido o que reciba menos viento.")); await sleep(3); }
      else { tell(() => L("It swayed too much. Bendy joints soak up gusts but they wobble.", "Se meció demasiado. Las uniones flexibles absorben las rachas, pero se bambolean.")); await sleep(3); }
      house.dress(up.slice()); mode = "go";
      tell(() => L("Change a part and send the same storm again.", "Cambia una pieza y manda otra vez la misma tormenta."));
    }
  }
  function stage4(wide) {
    enter(); W.causeway(8, -7.4); W.village(-30); const h = addHouse(HX, HZ, { wide }); h.g.rotation.y = 0.42;
    P.x = goal.x = -1.9; P.z = goal.z = -6.4; hero.g.rotation.y = -0.6; view([0, 4, -1.4], [0, 1.4, HZ], 2.5); return h;
  }
  async function level4() {
    let h = stage4(false);
    await mission(3, () => L("Two homes need roofs. You carry twelve units of material. Build, then send the storm.", "Dos casas necesitan tejado. Llevas doce unidades de material. Construye y manda la tormenta."));
    loose = 0;
    tell(() => L("First the smooth ledge. The rock is slippery, so the roof can slide. Upgrade two parts.", "Primero la cornisa lisa. La roca resbala y el tejado puede deslizarse. Mejora dos piezas."));
    await trial(h, "ledge", []);
    h = stage4(true);
    tell(() => L("Now the wide crossing. A wide roof bends more in the middle. Upgrade two parts.", "Ahora el paso ancho. Un tejado ancho se dobla más en el centro. Mejora dos piezas."));
    await trial(h, "crossing", []);
    finish(3, () => L("There was more than one good roof. Each place asked for something different.", "Había más de un buen tejado. Cada lugar pedía algo distinto."));
  }
  async function level5() {
    const h = stage4(false); loose = 0;
    await mission(4, () => L("The wind has turned and it is stronger. A design that worked before may not work now.", "El viento ha girado y sopla más. Un diseño que funcionaba puede fallar ahora."));
    tell(() => L("Same house, new wind. Build and watch.", "La misma casa, un viento nuevo. Construye y mira."));
    await trial(h, "shifted", []);
    const go = await ask(() => `<p class="ra-lead">${L("A gecko wants to help on the cliff.", "Una salamanquesa quiere ayudar en el acantilado.")}</p>`, [["yes", () => L("Open the workshop", "Abrir el taller")], ["no", () => L("Go to the party", "Ir a la fiesta")]]);
    if (go === "yes") await workshop();
    await party();
    finish(4, () => L("Nature gives ideas, not magic. Every design has limits, so test it.", "La naturaleza da ideas, no magia. Todo diseño tiene límites, así que ponlo a prueba."));
  }
  async function workshop() {
    enter(); countA = countB = () => ""; W.causeway(8, -9.5); W.village(-30); const gk = W.gecko(0, -8); P.x = goal.x = -2; P.z = goal.z = -5; view([0, 2.6, -2.4], [0, 1.5, -8], 1.6);
    let k = 0, fall = 0; tell(() => L("Gecko toes are covered in very fine pads that grip clean rock. Watch what dust does.", "Los dedos de la salamanquesa tienen láminas muy finas que agarran la roca limpia. Mira lo que hace el polvo."));
    await sleep(2); await until((dt) => { k = Math.min(1, k + dt * 0.7); gk.slip(k * 0.9); return k >= 1; }); crash();
    const how = await ask(() => `<p class="ra-lead">${L("The dusty pads slipped. How will you help?", "Las láminas con polvo resbalaron. ¿Cómo ayudas?")}</p>`, [["wipe", () => L("Wipe the rock", "Limpiar la roca")], ["threads", () => L("Tie threads", "Atar hilos")]]);
    if (how === "wipe") { tell(() => L("Slide along the dots to wipe the dust away.", "Desliza por los puntos para quitar el polvo.")); await swipe([[14, 20], [50, 20], [86, 20], [50, 50], [14, 80], [50, 80], [86, 80]], "M14 20L86 20L14 80L86 80"); let c = 0; await until((dt) => { c = Math.min(1, c + dt); gk.clean(c); gk.slip((1 - c) * 0.9); return c >= 1; }); tell(() => L("On clean rock the fine pads grip again.", "En la roca limpia las láminas finas vuelven a agarrar.")); }
    else { gk.threads(); gk.slip(0.35); tell(() => L("Threads tied to the rock hold even where dust is, like the mussel does.", "Los hilos atados a la roca sujetan aunque haya polvo, como hace el mejillón.")); }
    ding(); await sleep(3.4);
  }
  async function party() {
    enter(); countA = countB = () => ""; mode = "party"; W.causeway(8, -11); W.village(-26);
    const spots = [[-2.6, -9, 0x8a2f4a], [0, -7.6, 0x1f6f78], [2.6, -9, 0x3a5a2a]]; const band = [];
    for (const [x, z, c] of spots) { const h = W.house(x * 1.55, z - 4, { w: 2 }); h.dress(["low", "anchors"]); W.drum(x * 0.72, z + 2.1); const o = W.otter(W.group(), c, 0.85); o.g.position.set(x * 0.72, 0, z + 1.5); o.g.rotation.y = Math.PI; band.push(o); }
    hero.g.visible = false; let beat = 0, n = 0, t = 0;
    ticks.push((dt) => { t += dt; band.forEach((o) => o.pose(clock + o.g.position.x, 0, true)); if ((beat += dt) > 0.32) { beat = 0; drumHit(n % 3 === 0 ? 0 : n % 2 ? 2 : 1); if (n % 4 === 2) pluck(SCALE[(n / 2) % 7 | 0] * 2, 0, 0.08, "triangle"); n++; } });
    view([0, 3.2, 0.8], [0, 1.3, -9], 3.4); W.air.gust = 0.05;
    tell(() => L("The village is safe. The otters drum on the roofs under the northern lights.", "La aldea está a salvo. Las nutrias tocan el tambor bajo la aurora boreal."));
    await sleep(5.5); await ask(null, [["ok", () => L("Finish", "Terminar")]]); ticks = [];
  }

  const LEVELS = [level1, level2, level3, level4, level5];
  function reset() {
    gen++; waits = []; ticks = []; camFix = null; cardFn = null; walker = null; countA = countB = () => ""; whereFn = null; steering = false; sheet(null);
    G.stage.querySelectorAll(".ra-card,.ra-swipe").forEach((c) => c.remove()); G.bar.innerHTML = ""; G.bar.hidden = true; tell(null); hush(); setPause(false); lowT = 0;
    slips = 0; loose = 0;
  }
  function start(i) { tagBox.style.visibility = ""; reset(); top.hidden = side.hidden = false; bLow.hidden = true; mode = "brief"; paintTop(); LEVELS[i](); }
  function menu() {
    reset(); mode = "menu"; top.hidden = side.hidden = bLow.hidden = true; enter(); W.causeway(8, -10); W.village(-22);
    const a = addHouse(-3, -12, { w: 2.4 }); a.dress(["low", "anchors"]); const b = addHouse(3.2, -15, { w: 2.6 }); b.dress(["ribs", "joints"]);
    P.x = goal.x = 0.7; P.z = goal.z = 0;
    G.menu(start, { en: "Be the otter engineer who roofs a village before the storm.", es: "Sé la nutria ingeniera que pone tejado a una aldea antes de la tormenta." });
  }

  /* ---------- pause and language ---------- */
  let pauseEl = null;
  function setPause(on) {
    if (on === hold || (on && mode === "menu")) return; hold = on; steering = false; pauseEl && pauseEl.remove(); pauseEl = null;
    if (on) { voice.pause(); duck(false); pauseEl = el("ra-card", `<div class="ra-big">⏸️</div><h3>${L("Paused", "En pausa")}</h3><button type="button" class="pk-btn" data-a="go">${L("Keep building", "Seguir")}</button><p><button type="button" class="pk-btn alt" data-a="menu">${L("Levels", "Niveles")}</button></p>`); pauseEl.querySelectorAll("button").forEach((b) => (b.onclick = () => { setPause(false); if (b.dataset.a === "menu") menu(); })); }
  }
  bPause.onclick = () => setPause(true);
  document.addEventListener("visibilitychange", () => document.hidden && setPause(true));
  G.onLang = () => { hush(); paintTop(); if (mode === "menu") return menu(); tell(guideFn, false); tags.forEach((t) => (t.d.textContent = t.fn())); cardFn && cardFn(); repaint(); if (hold) { setPause(false); setPause(true); } };

  /* ---------- touch the path and the otter walks there; tap a flying shell to catch it ---------- */
  const ray = new THREE.Raycaster(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), ndc = new THREE.Vector2();
  const free = () => !hold && mode === "go" && !camFix && walker;
  function aim(e) {
    const r = S.el.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(floor, hit)) { goal.x = clamp(hit.x, -1.6, 1.6); goal.z = clamp(hit.z, walker.z0, walker.z1); } else { goal.x = clamp(P.x + ndc.x * 2, -1.6, 1.6); goal.z = clamp(P.z - 6, walker.z0, walker.z1); }
  }
  S.el.addEventListener("pointerdown", (e) => { if (hold || catchAt(e) || !free()) return; steering = e.pointerId; S.el.setPointerCapture(e.pointerId); aim(e); pluck(520, 0, 0.03); });
  S.el.addEventListener("pointermove", (e) => { if (steering === e.pointerId && free()) aim(e); });
  ["pointerup", "pointercancel"].forEach((n) => S.el.addEventListener(n, (e) => { if (steering === e.pointerId) steering = false; }));
  const key = keys({ Escape: () => setPause(!hold), " ": () => !bLow.hidden && lean() });

  /* ---------- the loop ---------- */
  const camPos = new THREE.Vector3(0, 4, 8), camLook = new THREE.Vector3(), gp = new THREE.Vector3(), gl = new THREE.Vector3(), v = new THREE.Vector3();
  let paintT = 0, slowF = 0, frames = 0;
  S.run((raw) => {
    if (hold || G.paused) return; const dt = Math.min(0.1, raw) * rate; clock += dt; const t = clock;
    if (frames < 150) { frames++; slowF += raw; if (frames === 150 && slowF / 150 > 0.038) { S.renderer.setPixelRatio(1); if (slowF / 150 > 0.048) S.renderer.shadowMap.enabled = false; S.resize(); } }
    if (free()) {
      const kx = (key.ArrowRight || key.d ? 1 : 0) - (key.ArrowLeft || key.a ? 1 : 0), kz = (key.ArrowDown || key.s ? 1 : 0) - (key.ArrowUp || key.w ? 1 : 0);
      if (kx || kz) { goal.x = clamp(P.x + kx * 2, -1.6, 1.6); goal.z = clamp(P.z + kz * 2, walker.z0, walker.z1); }
    }
    if (lowT > 0 && (lowT -= dt) <= 0) bLow.classList.remove("on"); hero.low(lowT > 0);
    for (const f of ticks) f(dt);
    for (const w of waits.slice()) if (w.g === gen && w.test(dt)) { waits.splice(waits.indexOf(w), 1); w.res(); }
    for (const f of flyers.slice()) { f.t += dt; f.m.position.set(f.x + f.v * f.t, f.y + Math.sin(f.t * 3) * 0.5, f.z); if (!still) f.m.rotation.set(f.t * 3, f.t * 2, f.t * 4); if (f.t * f.v > 8.5) { f.m.parent && f.m.parent.remove(f.m); flyers.splice(flyers.indexOf(f), 1); } }
    const dx = goal.x - P.x, dz = goal.z - P.z, d = Math.hypot(dx, dz), step = Math.min(d, Math.min(lowT > 0 ? 1.4 : 3.6, d * 3) * dt);
    if (d > 0.04) { P.x += (dx / d) * step; P.z += (dz / d) * step; if (d > 0.25) { const want = Math.atan2(-dx, -dz), diff = Math.atan2(Math.sin(want - hero.g.rotation.y), Math.cos(want - hero.g.rotation.y)); hero.g.rotation.y += diff * Math.min(1, dt * 7); } }
    hero.g.position.set(P.x, mode === "menu" ? 0 : P.y, P.z); if (mode === "menu") hero.g.rotation.y = 0.5; hero.pose(t, dt ? step / dt : 0);
    if (camFix) { gp.set(...camFix.p); gl.set(...camFix.l); if (camFix.half) { const need = camFix.half / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect); v.copy(gp).sub(gl); if (v.length() < need) gp.copy(gl).add(v.setLength(Math.min(need, 30))); } }
    else if (mode === "menu") { gp.set(1.6, 2.7, 5.6); gl.set(-0.2, 1.4, -6); }
    else { gp.set(P.x * 0.5, 3.4, P.z + 5); gl.set(P.x * 0.6, 0.9, P.z - 4); }
    const k = snap ? 1 : 1 - Math.exp(-dt * 3); snap = false; camPos.lerp(gp, k); camLook.lerp(gl, k); camera.position.copy(camPos); camera.lookAt(camLook);
    /* keep the scene above (or beside) the panel */
    const beside = !panel.hidden && S.h < 460 && S.w > S.h ? Math.round(S.w * 0.22) : 0, above = !panel.hidden && !beside ? Math.round(panel.offsetHeight * 0.45) : 0;
    if (beside || above) camera.setViewOffset(S.w, S.h, beside, above, S.w, S.h); else if (camera.view && camera.view.enabled) camera.clearViewOffset();
    W.update(t, P, camera);
    if (popT > 0 && (popT -= dt) <= 0) pop.className = "ra-pop";
    const lo = guide.hidden ? 34 : guide.offsetTop + guide.offsetHeight + 4;
    for (const q of tags) {
      v.copy(q.pos).project(camera); const on = v.z < 1 && camera.position.distanceTo(q.pos) < 24 && Math.abs(v.x) < 1.2; q.d.hidden = !on; if (!on) continue;
      const w = q.d.offsetWidth, h = q.d.offsetHeight; q.d.style.transform = `translate(${clamp((v.x * 0.5 + 0.5) * S.w - w / 2, 4, S.w - w - 4)}px, ${clamp((-v.y * 0.5 + 0.5) * S.h - h / 2, lo, S.h * 0.75)}px)`;
    }
    if ((paintT -= raw) <= 0) { paintT = 0.4; paintTop(); }
  });

  window.__ra = { S, P, W, goal, start, menu, get mode() { return mode; }, get flyers() { return flyers; }, camera, speed(x) { rate = x; } };
  menu();
}
