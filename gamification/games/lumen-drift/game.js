/* Lumen Drift: fly a little glass glider through a magnified cell. Drag to bank, hold Fold to dive narrow and fast.
   The glider is a visitor: it never turns into a part of the cell. sim.js holds the rules, world.js draws. */
import { createGame } from "../../engine/pl-kit.js?v=8";
import { stage3d, keys } from "../../engine/pl-3d.js?v=2";
import { createMusic } from "../../engine/pl-music.js?v=5";
import { unbox } from "../../engine/pl-mystery.js?v=1";
import * as M from "./sim.js?v=1";
import { world } from "./world.js?v=8";

const G = createGame({ id: "lumen-drift", name: { en: "Lumen Drift", es: "Deriva de luz" }, levels: 5 });
const L = (en, es) => (G.lang === "es" ? es : en), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ICON = ["\u{1F52C}", "⚡", "\u{1F33F}", "\u{1F500}", "✨"];

const S = await stage3d(G, { sky: 0x07162e, fov: 56 });
if (S) boot();

function boot() {
  const { THREE, camera } = S, W = world(S);
  const music = createMusic(G, { vol: 0.32 });
  addEventListener("pointerdown", () => music.start(), { once: true });
  const ray = W.glider(), P = { x: 0, y: 0, z: 0, tx: 0, ty: 0, fold: 0, boost: 0 };

  /* ---------- screen furniture ---------- */
  const el = (cls, html = "", tag = "div") => { const d = document.createElement(tag); d.className = cls; d.innerHTML = html; G.stage.append(d); return d; };
  const top = el("ld-top"), where = el("ld-chip ld-where"), meter = el("ld-chip"), notes = el("ld-chip"); top.append(where, meter, notes);
  const guide = el("ld-guide"), line = document.createElement("span"), hear = document.createElement("button"); hear.type = "button"; hear.className = "ld-hear"; hear.textContent = "\u{1F50A}"; guide.append(line, hear);
  const pop = el("ld-pop"), tagBox = el("ld-tags"), side = el("ld-side");
  const bPause = document.createElement("button"); bPause.type = "button"; bPause.textContent = "⏸\uFE0F"; side.append(bPause);
  const act = el("ld-act", "", "button"); act.type = "button";

  /* ---------- your own recorded voice, and the three-note call ---------- */
  const clips = { en: {}, es: {} }, voice = new Audio(); let wanted = null;
  fetch("audio/captions.json").then((r) => r.json()).then((j) => { for (const l in j) for (const k in j[l]) clips[l][j[l][k]] = `audio/${l}-${k}.mp3`; if (wanted) say(wanted); }).catch(() => {});
  const duck = (on) => music.duck && music.duck(on);
  const hush = () => { wanted = null; voice.pause(); duck(false); };
  function say(fn) { hush(); if (!G.sfx.isOn() || !fn) return; wanted = fn; const src = clips[G.lang][fn()]; if (!src) return; voice.src = src; voice.play().then(() => duck(true)).catch(() => {}); }
  voice.onended = voice.onerror = () => duck(false);
  G.sfx.onChange((on) => !on && hush());
  let actx = null;
  function call(notesHz = [587, 740, 880]) {
    navigator.vibrate && navigator.vibrate(30); if (!G.sfx.isOn()) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume();
      notesHz.forEach((hz, i) => { const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.11; o.type = "triangle"; o.frequency.value = hz; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.55); }); } catch {}
  }

  /* ---------- the flow ---------- */
  let gen = 0, mode = "menu", hold = false, clock = 0, rate = 1, got = 0, all = 0, popT = 0;
  let waits = [], tags = [], guideFn = null, cardFn = null, actFn = null, leg = null, pressing = false, pressEvent = null, camFix = null, snap = true;
  const until = (test) => { const g = gen; return new Promise((res) => waits.push({ g, test, res })); };
  const sleep = (sec) => { let t = 0; return until((dt) => (t += dt) >= sec); };
  function tell(fn, speak = true) { guideFn = fn; line.textContent = fn ? fn() : ""; guide.hidden = !fn; if (fn && speak) say(fn); }
  hear.onclick = () => guideFn && say(guideFn);
  const shout = (text) => { pop.textContent = text; pop.className = "ld-pop on"; popT = 1.8; };
  const paintTop = () => { where.textContent = leg?.where ? leg.where() : L("Inside a model cell", "Dentro de una célula modelo"); const done = [0, 1, 2, 3, 4].filter((i) => G.stars(i) > 0).length; meter.textContent = `${L("Trails", "Estelas")} ${"●".repeat(done)}${"·".repeat(5 - done)}`; meter.setAttribute("aria-label", L(`${done} of 5 flights done`, `${done} de 5 vuelos hechos`)); notes.textContent = `♪ ${got}`; notes.setAttribute("aria-label", L(`${got} music notes`, `${got} notas`)); bPause.setAttribute("aria-label", L("Pause", "Pausa")); hear.setAttribute("aria-label", L("Read it to me", "Léemelo")); paintAct(); };
  /* the one action button: hold to fold, or whatever this moment needs */
  const paintAct = () => { act.hidden = !actFn; if (actFn) { act.textContent = actFn(); act.setAttribute("aria-label", actFn()); } };
  const useAct = (fn, glowing = false) => { actFn = fn; pressing = false; act.classList.remove("on"); act.classList.toggle("ld-glow", glowing); paintAct(); };
  const FOLD = () => L("Fold", "Plegar");
  const press = (on) => { if (hold || !actFn) on = false; if (on === pressing) return; pressing = on; act.classList.toggle("on", on); if (on) { act.classList.remove("ld-glow"); G.sfx.play("whoosh"); pressEvent && pressEvent(); } };
  act.addEventListener("pointerdown", (e) => { e.preventDefault(); act.setPointerCapture(e.pointerId); press(true); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => act.addEventListener(n, () => press(false)));
  act.addEventListener("contextmenu", (e) => e.preventDefault());

  const tag = (x, y, z, fn) => { const d = document.createElement("div"); d.className = "ld-tag"; d.textContent = fn(); tagBox.append(d); const t = { d, pos: new THREE.Vector3(x, y, z), fn }; tags.push(t); return t; };
  const clearTags = () => { tags.forEach((t) => t.d.remove()); tags = []; };

  function mission(i, textFn, icon = ICON[i]) {
    mode = "brief"; useAct(null); const g = gen;
    return new Promise((resolve) => { let c; cardFn = () => { c && c.remove(); c = el("ld-card", `<div class="ld-big">${icon}</div><h3>${textFn()}</h3><button type="button" class="pk-btn">${L("Play", "Jugar")}</button>`); c.querySelector("button").onclick = () => { if (g !== gen) return; c.remove(); cardFn = null; hush(); call(); mode = "go"; resolve(); }; }; cardFn(); say(textFn); });
  }

  /* ---------- flying: forward on its own; things to reach sit in the way ----------
     item: { x, y, z, r, obj, must, note, got() } ; a missed "must" drifts round again on a gentle slipstream */
  const item = (obj, o = {}) => ({ obj, x: obj.position.x, y: obj.position.y, z: obj.position.z, r: 1.4, ...o });
  function fly(length, items = [], o = {}) {
    const to = P.z - length; mode = "fly"; camFix = null; items.forEach((i) => (i.done = false));
    leg = { to, items, ...o }; paintTop(); if (actFn === null && !o.noFold) useAct(FOLD);
    return until(() => P.z <= leg.to && !items.some((q) => q.must && !q.done)).then(() => { leg = null; mode = "go"; });
  }
  /* a music note to gather: it never blocks the way */
  function note(x, y, z, items) { const o = W.spark(x, y, z); all++; items.push(item(o, { r: 1.5, got: () => { got++; G.sfx.play("pickup"); paintTop(); } })); }
  const trail = (items, n, from, step, amp = 3) => { for (let i = 0; i < n; i++) note(Math.sin(i * 0.8 + from) * amp, Math.cos(i * 0.55 + from) * 1.6, from - i * step, items); };
  function gate(x, y, z, items, o = {}) { const r = W.ring(x, y, z, o.color || 0x7dffea, o.big || 1.7); items.push(item(r, { r: (o.big || 1.7) * 1.05, must: true, got: () => { r.userData.light(0xffd25a); call(); o.done && o.done(); }, ...o.extra })); }

  function flyTick(dt, t) {
    const k = (a, b) => (key[a] || key[b] ? 1 : 0);
    P.tx = clamp(P.tx + (k("ArrowRight", "d") - k("ArrowLeft", "a")) * 8 * dt, -M.BOUNDS.x, M.BOUNDS.x);
    P.ty = clamp(P.ty + (k("ArrowUp", "w") - k("ArrowDown", "s")) * 7 * dt, M.BOUNDS.lo, M.BOUNDS.hi);
    if (P.boost > 0) P.boost -= dt;
    P.z -= M.speedOf(P) * dt * (leg.pace ? leg.pace() : 1);
    for (const it of leg.items) {
      if (it.done || P.z > it.z) continue;
      if (M.touches(P, it)) { it.done = true; it.obj.visible = !!it.keep || !!it.must; it.got && it.got(); }
      else if (it.must) { /* the slipstream brings it round again, a little closer to you */
        it.z = P.z - 26; it.x = lerp(it.x, P.x, 0.35); it.y = lerp(it.y, P.y, 0.35); it.obj.position.set(it.x, it.y, it.z); leg.to = Math.min(leg.to, it.z - 6); shout(L("Round again!", "¡Otra vuelta!")); }
      else it.done = true;
    }
    leg.tick && leg.tick(dt, t);
  }

  function finish(i, textFn) {
    mode = "done"; tell(null); useAct(null); clearTags(); const n = M.stars(got, all); say(textFn); G.win(i, n, textFn(), start); paintTop();
  }

  /* ================= 1: into the cell ================= */
  async function level1() {
    W.zone("cytoplasm");
    W.membrane(-44, 0, 0); W.bubbles(10, -40, 20); W.ribosomes(-55, -150, 50); W.bubbles(-55, -200, 30); W.nucleus(-9, 2, -176, 7);
    await mission(0, () => L("You are a tiny glass glider inside a giant model of a cell. Fly in!", "Eres un planeador de cristal diminuto en un modelo gigante de célula. ¡Entra!"));
    tell(() => L("Drag your finger to fly. Go through the open gate.", "Arrastra el dedo para volar. Pasa por la puerta abierta."));
    let items = []; gate(0, 0, -44, items, { big: 2.0 }); trail(items, 5, -12, 5, 2);
    tag(0, 3.6, -44, () => L("Cell membrane: it chooses what gets in", "Membrana: elige lo que entra"));
    await fly(58, items, { noFold: true }); clearTags(); shout(L("You're in!", "¡Dentro!"));
    tell(() => L("Now hold FOLD to tuck your wings and dive through fast.", "Mantén PLEGAR para cerrar las alas y pasar rápido."));
    useAct(FOLD, true); items = []; gate(-2.6, -0.5, P.z - 30, items); gate(2.8, 1.2, P.z - 56, items); trail(items, 6, P.z - 12, 9);
    tag(-7, 3, P.z - 34, () => L("Ribosomes: they build proteins", "Ribosomas: fabrican proteínas"));
    await fly(66, items); clearTags();
    tell(() => L("The nucleus keeps the instructions. Gather five of them.", "El núcleo guarda las instrucciones. Recoge cinco."));
    let n = 0; items = [];
    for (let i = 0; i < 5; i++) { const o = W.spark(Math.sin(i * 1.7) * 3, Math.cos(i * 1.3) * 1.8, P.z - 16 - i * 8, 0x7dffd8); o.scale.setScalar(1.4); items.push(item(o, { r: 1.6, must: true, got: () => { o.visible = false; n++; call([523 + n * 70, 784 + n * 70]); shout(`${n} / 5`); } })); }
    tag(-6, 9, -172, () => L("Nucleus: instructions (DNA)", "Núcleo: instrucciones (ADN)"));
    await fly(58, items); clearTags(); W.hiccup(P.x, P.y, P.z); G.sfx.play("levelup");
    finish(0, () => L("The membrane let you in, and the nucleus keeps the cell's instructions.", "La membrana te dejó entrar y el núcleo guarda las instrucciones de la célula."));
  }

  /* ================= 2: the power ring ================= */
  async function level2() {
    W.zone("mito"); W.bubbles(10, -260, 40, 0xffd0a0); W.ribosomes(-6, -60, 16, 10);
    const mi = W.mito(0, -4.6, -88, 1);
    await mission(1, () => L("The power ring is dark. Take some food to a mitochondrion.", "El anillo está apagado. Lleva comida a una mitocondria."));
    tell(() => L("Fly into the sugar to pick up the food.", "Vuela hasta el azúcar para recoger la comida."));
    let carried = null, items = [];
    const food = W.sugar(2.4, -0.6, -30); trail(items, 4, -8, 5, 2);
    items.push(item(food, { r: 1.6, must: true, keep: true, got: () => { carried = food; food.scale.setScalar(0.55); call(); shout(L("Got the food!", "¡Comida!")); tell(() => L("Now carry it into the glowing mitochondrion.", "Ahora llévala a la mitocondria que brilla.")); } }));
    const door = W.ring(0, 0, -76, 0xffb040, 2.2);
    items.push(item(door, { r: 2.3, must: true, got: () => { door.userData.light(0xffd25a); carried = null; food.visible = false; mi.userData.power(); G.sfx.play("levelup"); shout(L("Energy!", "¡Energía!")); P.boost = 2.2; } }));
    tag(0, 4.2, -84, () => L("Mitochondrion: releases energy from food", "Mitocondria: saca energía de la comida"));
    await fly(84, items, { tick: () => carried && carried.position.set(P.x, P.y - 0.9, P.z - 0.6) }); clearTags();
    tell(() => L("The energy lights your boost. Ride through the bright rings!", "La energía enciende el turbo. ¡Cruza los anillos!"));
    items = []; const z = P.z;
    [[-2.5, 1], [2.5, 1.8], [2, -1.5], [-2.8, -0.6], [0, 0.8]].forEach(([x, y], i) => gate(x, y, z - 26 - i * 24, items, { color: 0xffb040, done: () => { P.boost = 0.9; } }));
    trail(items, 12, z - 14, 10); W.mito(-11, 3, z - 60, 0.8); W.mito(12, -4, z - 115, 0.7);
    await fly(134, items); W.hiccup(P.x, P.y, P.z);
    finish(1, () => L("Mitochondria release usable energy from food, in animal and plant cells.", "Las mitocondrias sacan energía de la comida, en células animales y vegetales."));
  }

  /* ================= 3: the sunlit chamber ================= */
  async function level3() {
    W.zone("plant");
    W.wall(-40, 0, 0); W.vacuole(-13, 1, -92, 9); W.bubbles(-50, -130, 16, 0xc8ffb0);
    const ch = W.chloroplast(2.6, -3.4, -134, 1), mi = W.mito(-4, -1, -262, 0.7); W.beam(0, -126, 34);
    await mission(2, () => L("A new specimen: a leaf cell. Plant cells also have a stiff wall.", "Otra muestra: una célula de hoja. Las vegetales tienen además una pared."));
    tell(() => L("Fly through the gap in the green wall.", "Pasa por el hueco de la pared verde."));
    let items = []; gate(0, 0, -40, items, { big: 2.4, color: 0xc8ff7a }); trail(items, 4, -10, 6, 2);
    tag(0, 4.6, -40, () => L("Cell wall: holds the plant cell up", "Pared: sostiene la célula vegetal"));
    await fly(56, items); clearTags();
    tell(() => L("That big bubble is the vacuole. It is full of water.", "Esa burbuja grande es la vacuola. Está llena de agua."));
    items = []; for (let i = 0; i < 4; i++) { const o = W.drop(-3.2 + i * 0.5, 0.6 - i * 0.4, P.z - 18 - i * 9); all++; items.push(item(o, { got: () => { got++; G.sfx.play("splash"); paintTop(); } })); }
    tag(-8, 8, -92, () => L("Vacuole: stores water", "Vacuola: guarda agua"));
    await fly(58, items); clearTags();
    /* sun: stay in the beam with wings open; folded wings catch little light */
    const cell = M.leaf(); let fill = 0, made = 0; const sugars = [];
    tell(() => L("Glide in the sunbeam with your wings open to light the chloroplast.", "Planea en el rayo de sol con las alas abiertas para iluminar el cloroplasto."));
    tag(3.5, 0.6, -134, () => L("Chloroplast: light + water + CO2 → sugar", "Cloroplasto: luz + agua + CO2 → azúcar"));
    await fly(10, [], { pace: () => (made < 3 ? 0.12 : 1), tick: (dt) => {
      const inSun = Math.hypot(P.x, P.y) < 2.4 && P.fold < 0.3; fill += (inSun ? dt : -dt * 0.3); fill = Math.max(0, fill); ch.userData.lit(Math.min(1, fill / 1.4));
      if (fill > 1.4 && made < 3) { fill = 0.3; if (M.shine(cell, { light: true })) { const o = W.sugar((made - 1) * 2.4, -0.4 + made * 0.6, P.z - 17 - made * 7); sugars.push(o); made++; call([659, 880]); shout(L("Sugar!", "¡Azúcar!")); } }
      if (made < 3) leg.to = P.z - 10;
    } });
    clearTags(); tell(() => L("Collect the sugar the chloroplast made.", "Recoge el azúcar que hizo el cloroplasto."));
    items = sugars.map((o) => item(o, { r: 1.6, must: true, got: () => { o.visible = false; G.sfx.play("pickup"); } }));
    await fly(34, items);
    W.zone("dusk"); ch.userData.lit(0);
    tell(() => L("Night falls. No light, so fly your stored sugar to the mitochondrion.", "Anochece. Sin luz, lleva el azúcar guardado a la mitocondria."));
    items = []; const door = W.ring(-1.5, 0, P.z - 40, 0xffb040, 2.2);
    items.push(item(door, { r: 2.3, must: true, got: () => { door.userData.light(0xffd25a); M.burn(cell); mi.userData.power(); P.boost = 1.2; G.sfx.play("levelup"); shout(L("Energy at night!", "¡Energía de noche!")); } }));
    mi.position.set(-1.5, -4.4, P.z - 52);
    await fly(52, items); W.hiccup(P.x, P.y, P.z);
    finish(2, () => L("Chloroplasts make sugar with light, water and carbon dioxide. Mitochondria use it day and night.", "Los cloroplastos hacen azúcar con luz, agua y dióxido de carbono. Las mitocondrias lo usan de día y de noche."));
  }

  /* ================= 4: two roads ================= */
  async function level4() {
    W.zone("plant"); W.bubbles(10, -260, 40, 0xc8ffb0);
    W.vacuole(0, -16, -130, 9);
    for (let i = 0; i < 9; i++) { W.ring(-3, 0, -52 - i * 17, 0xd59bff, 1.25).userData.light(0xd59bff); W.chloroplast(10.5, -2 + (i % 3), -55 - i * 17, 0.45).userData.lit(0.7); }
    W.beam(3, -125, 150, 0.05);
    await mission(3, () => L("Two roads lead to the exit. Both work. Which will you take?", "Dos caminos llevan a la salida. Los dos valen. ¿Cuál eliges?"));
    tell(() => L("Left: a narrow, quick tunnel. Right: a wide sunny road.", "Izquierda: túnel estrecho y rápido. Derecha: camino ancho y soleado."));
    tag(-3, 3, -40, () => L("Narrow and quick: hold Fold", "Estrecho y rápido: Plegar")); tag(3.4, 3, -40, () => L("Sunny: glide wide", "Soleado: planea"));
    let road = 0; const items = [];
    note(-1, 0, -16, items); note(1, 0, -26, items);
    await fly(40, items); clearTags(); road = P.x < 0 ? -1 : 1;
    const run = [];
    if (road < 0) { shout(L("The quick tunnel!", "¡El túnel rápido!")); for (let i = 0; i < 8; i++) note(-3, Math.sin(i) * 0.7, P.z - 20 - i * 15, run); }
    else { shout(L("The sunny road!", "¡El camino soleado!")); for (let i = 0; i < 8; i++) note(3 + Math.sin(i * 0.9) * 1.3, Math.cos(i * 0.7) * 2.2, P.z - 18 - i * 15, run); }
    tell(road < 0 ? () => L("Hold FOLD to race down the narrow tunnel.", "Mantén PLEGAR para correr por el túnel estrecho.") : () => L("Glide with open wings and gather the light.", "Planea con las alas abiertas y recoge la luz."));
    await fly(140, run);
    const end = []; tell(() => L("Both roads meet here. Through the exit!", "Los dos caminos se juntan. ¡Por la salida!"));
    gate(0, 0, P.z - 34, end, { big: 2.3, color: 0xffd25a, done: () => call(road < 0 ? [587, 740, 1175] : [440, 659, 880]) });
    await fly(46, end); W.hiccup(P.x, P.y, P.z); G.sfx.play("levelup");
    finish(3, road < 0 ? () => L("Folded and narrow, you were fast. Try the sunny road for another harmony.", "Plegado y estrecho fuiste rápido. Prueba el camino soleado para otra melodía.") : () => L("Wide open, you gathered more light. Try the quick tunnel for another harmony.", "Con las alas abiertas recogiste más luz. Prueba el túnel rápido para otra melodía."));
  }

  /* ================= 5: the model gallery ================= */
  async function level5() {
    W.zone("blood"); W.vessel(-30, -84, 2.5); for (let i = 0; i < 16; i++) W.redCell(Math.sin(i * 2.3) * 7.5, Math.cos(i * 1.7) * 6, -8 - i * 6.5, 1.1);
    await mission(4, () => L("Welcome to the model gallery: three cells with very special shapes.", "Bienvenida a la galería: tres células con formas muy especiales."));
    tell(() => L("A red blood cell bends. Hold FOLD to squeeze through the narrow vessel.", "Un glóbulo rojo se dobla. Mantén PLEGAR para pasar por el vaso estrecho."));
    useAct(FOLD, true); let items = [];
    const mouth = W.ring(0, 0, -30, 0xff6f7d, 2.3); items.push(item(mouth, { r: 1.7, must: true, got: () => call() }));
    for (let i = 0; i < 6; i++) note(Math.sin(i * 1.4) * 0.7, Math.cos(i) * 0.6, -36 - i * 8, items);
    tag(-3, 4.4, -44, () => L("Red blood cell: a bendy disc that carries oxygen", "Glóbulo rojo: un disco flexible que lleva oxígeno"));
    let squeezed = false;
    await fly(92, items, { pace: () => (!squeezed && P.z < -27 && P.z > -36 && P.fold < 0.6 ? 0.06 : 1), tick: () => { if (P.z < -30 && P.z > -84) { const d = Math.hypot(P.x, P.y), max = 2.3 - M.halfWidth(P.fold); if (d > max) { const k = Math.max(0, max) / d; P.x *= k; P.y *= k; P.tx = P.x; P.ty = P.y; } if (P.fold > 0.6) squeezed = true; } } });
    clearTags();

    /* the nerve cell: a pulse jumps from gap to gap along the wrapped axon */
    W.clear(); W.zone("nerve"); P.z = 0; P.tx = 0; P.ty = 0.6; snap = true;
    const nerve = W.neuron(-14, 5); camFix = { p: [9, 3.5, -16], l: [0, -2, -30] };
    await mission(4, () => L("A nerve cell sends messages along a very long arm, the axon.", "Una neurona envía mensajes por un brazo muy largo: el axón."), "⚡");
    mode = "go"; camFix = { p: [13, 4, -18], l: [0, -2.4, -31] };
    let hops = 0; useAct(() => L("Pulse!", "¡Pulso!"), true);
    tell(() => L("Tap PULSE to make the signal jump to the next gap.", "Toca PULSO para que la señal salte al siguiente hueco."));
    tag(0, 0.6, -31, () => L("Wrapped axon: the signal jumps", "Axón envuelto: la señal salta"));
    pressEvent = () => { if (hops >= 5) return; hops++; nerve.userData.hop(hops); call([523 + hops * 90]); shout(`${hops} / 5`); };
    await until(() => hops >= 5); pressEvent = null; await sleep(1.4); clearTags();

    /* the root hair: a long thin finger of one cell, reaching for water */
    W.clear(); W.zone("soil"); P.z = 0; P.x = 0; P.y = 0; P.tx = 0; P.ty = 0;
    const root = W.rootHair(-5, 0, -16), drops = [3, 5.4, 7.6, 9.4].map((d, i) => ({ d, o: W.drop(-5.7 + d, (i % 2 ? 0.7 : -0.7), -16) }));
    camFix = { p: [0, 1.5, 3], l: [0, -0.6, -16] }; snap = true; useAct(() => L("Grow", "Crecer"), true);
    tell(() => L("Hold GROW: a longer root hair touches more water.", "Mantén CRECER: un pelo más largo toca más agua."));
    tag(-3, 3.6, -16, () => L("Root hair: one cell with a long thin probe", "Pelo radicular: una célula con un dedo largo"));
    let len = 1, drank = 0;
    await until((dt) => { if (pressing) len = Math.min(10, len + dt * 3.4); root.userData.grow(len); for (const q of drops) if (q.o.visible && len >= q.d) { q.o.visible = false; drank++; G.sfx.play("splash"); shout(L(`Water ${drank} of 4`, `Agua ${drank} de 4`)); } return drank >= 4; });
    await sleep(1.3); clearTags();

    /* home: the three trails light the leaf canopy */
    W.clear(); W.zone("cytoplasm"); P.z = 0; snap = true; camFix = null; const leaves = W.canopy(-34); camFix = { p: [0, 0.5, -7], l: [0, 1.2, -34] };
    useAct(null); tell(() => L("Your three trails meet. Watch the leaf canopy light up!", "Tus tres estelas se unen. ¡Mira cómo se enciende la copa de hojas!"));
    leaves.userData.bloom(); call([523, 659, 784]); await sleep(1.2); call([587, 740, 880]); await sleep(3.6); G.sfx.play("levelup");
    finish(4, () => L("Cells have shapes that suit their jobs: bendy, very long, or with a thin probe.", "Las células tienen formas que ayudan a su trabajo: flexibles, muy largas o con un dedo fino."));
  }

  /* ---------- menu and levels ---------- */
  const LEVELS = [level1, level2, level3, level4, level5];
  function reset() {
    gen++; waits = []; tags.forEach((t) => t.d.remove()); tags = []; leg = null; camFix = null; cardFn = null; pressEvent = null; useAct(null);
    G.stage.querySelectorAll(".ld-card").forEach((c) => c.remove()); G.bar.innerHTML = ""; G.bar.hidden = true; tell(null); hush(); setPause(false);
    W.clear(); got = all = 0; Object.assign(P, { x: 0, y: 0, z: 0, tx: 0, ty: 0, fold: 0, boost: 0 }); snap = true;
  }
  function start(i) {
    const go = () => { reset(); top.hidden = side.hidden = false; mode = "brief"; paintTop(); LEVELS[i](); };
    if (i === 4 && !localStorage.getItem("ld-box")) { localStorage.setItem("ld-box", "1"); G.closeScreen(); unbox(G, THREE, go); } else go();
  }
  function menu() {
    reset(); mode = "menu"; top.hidden = side.hidden = true;
    W.zone("cytoplasm"); W.nucleus(-8, 3, -34, 5); W.ribosomes(-8, -70, 30); W.bubbles(0, -90, 24); W.mito(9, -5, -40, 0.7);
    G.menu(start, { en: "Fly a glass glider through a living cell.", es: "Pilota un planeador de cristal por una célula viva." });
  }

  /* ---------- pause and language ---------- */
  let pauseEl = null;
  function setPause(on) {
    if (on === hold || (on && mode === "menu")) return; hold = on; pauseEl && pauseEl.remove(); pauseEl = null;
    if (on) { press(false); voice.pause(); duck(false); pauseEl = el("ld-card", `<div class="ld-big">⏸\uFE0F</div><h3>${L("Paused", "En pausa")}</h3><button type="button" class="pk-btn" data-a="go">${L("Keep flying", "Seguir")}</button><p><button type="button" class="pk-btn alt" data-a="menu">${L("Flights", "Vuelos")}</button></p>`); pauseEl.querySelectorAll("button").forEach((b) => (b.onclick = () => { setPause(false); if (b.dataset.a === "menu") menu(); })); }
  }
  bPause.onclick = () => setPause(true);
  document.addEventListener("visibilitychange", () => document.hidden && setPause(true));
  G.onLang = () => { hush(); paintTop(); if (mode === "menu") return menu(); tell(guideFn, false); tags.forEach((t) => (t.d.textContent = t.fn())); cardFn && cardFn(); if (hold) { setPause(false); setPause(true); } };

  /* ---------- finger and keys: drag anywhere to bank ---------- */
  let drag = null;
  S.el.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; S.el.setPointerCapture(e.pointerId); });
  S.el.addEventListener("pointermove", (e) => { if (!drag || e.pointerId !== drag.id || mode !== "fly" || hold) return; const k = 13 / Math.max(320, Math.min(S.w, S.h)); P.tx = clamp(P.tx + (e.clientX - drag.x) * k, -M.BOUNDS.x, M.BOUNDS.x); P.ty = clamp(P.ty - (e.clientY - drag.y) * k, M.BOUNDS.lo, M.BOUNDS.hi); drag.x = e.clientX; drag.y = e.clientY; });
  ["pointerup", "pointercancel"].forEach((n) => S.el.addEventListener(n, (e) => { if (drag && e.pointerId === drag.id) drag = null; }));
  const key = keys({ " ": () => press(true), Escape: () => setPause(!hold) });
  addEventListener("keyup", (e) => e.key === " " && press(false));

  /* ---------- the loop ---------- */
  const camPos = new THREE.Vector3(0, 2, 8), camLook = new THREE.Vector3(), goalPos = new THREE.Vector3(), goalLook = new THREE.Vector3(), v = new THREE.Vector3();
  let paintT = 0;
  S.run((raw) => {
    if (hold || G.paused) return; const dt = Math.min(0.1, raw) * rate; clock += dt; const t = clock;
    P.fold = lerp(P.fold, pressing && actFn === FOLD ? 1 : 0, 1 - Math.exp(-dt * 10));
    if (mode === "fly" && leg) flyTick(dt, t);
    else if (mode === "menu") { P.x = Math.sin(t * 0.5) * 1.4; P.y = Math.sin(t * 0.8) * 0.5 - 1.2; P.tx = P.x; P.ty = P.y; }
    for (const w of waits.slice()) if (w.g === gen && w.test(dt)) { waits.splice(waits.indexOf(w), 1); w.res(); }
    const nx = lerp(P.x, P.tx, 1 - Math.exp(-dt * 7)), ny = lerp(P.y, P.ty, 1 - Math.exp(-dt * 7)), vx = dt ? (nx - P.x) / dt : 0, vy = dt ? (ny - P.y) / dt : 0; P.x = nx; P.y = ny;
    ray.g.position.set(P.x, P.y + Math.sin(t * 2.2) * 0.08, P.z);
    ray.pose(t, { fold: P.fold, bank: clamp(-vx * 0.09, -0.7, 0.7), pitch: clamp(vy * 0.05, -0.35, 0.35), fast: P.fold + (P.boost > 0 ? 1 : 0) });
    ray.g.visible = !camFix;
    if (camFix) { goalPos.set(...camFix.p); goalLook.set(...camFix.l); }
    else { goalPos.set(P.x * 0.72, P.y * 0.6 + 2.3, P.z + 6.6 + (still ? 0 : P.fold * 0.6 + (P.boost > 0 ? 1 : 0))); goalLook.set(P.x * 0.85, P.y * 0.8 + 0.1, P.z - 10); }
    const k = snap ? 1 : 1 - Math.exp(-dt * (mode === "fly" ? 9 : 2.5)); snap = false; camPos.lerp(goalPos, k); camLook.lerp(goalLook, k); if (mode === "fly") camPos.z = goalPos.z;
    camera.position.copy(camPos); camera.lookAt(camLook);
    W.update(dt, t, P);
    if (popT > 0 && (popT -= dt) <= 0) pop.className = "ld-pop";
    for (const q of tags) { v.copy(q.pos).project(camera); const d = camera.position.z - q.pos.z; const on = v.z < 1 && d > 4 && d < 75; q.d.hidden = !on; if (on) q.d.style.transform = `translate(${clamp((v.x * 0.5 + 0.5) * S.w, q.d.offsetWidth / 2 + 4, S.w - q.d.offsetWidth / 2 - 4) - q.d.offsetWidth / 2}px, ${clamp((-v.y * 0.5 + 0.5) * S.h, guide.hidden ? 34 : guide.offsetTop + guide.offsetHeight + 4, S.h * 0.68)}px)`; }
    if ((paintT -= raw) <= 0) { paintT = 0.5; paintTop(); }
  });

  window.__ld = { S, P, W, start, menu, get mode() { return mode; }, get leg() { return leg; }, press, speed(v) { rate = v; } };
  menu();
}
