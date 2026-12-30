/* Seam Riders: Bobbin, a little felt rescue robot, mends a knitted model of living tissue. Drag to walk, hold the
   grapple to swing, let go to fly. Each station is one idea you work with your hands. sim.js holds the rules. */
import { createGame } from "../../engine/pl-kit.js?v=8";
import { stage3d, keys } from "../../engine/pl-3d.js?v=2";
import { createMusic } from "../../engine/pl-music.js?v=5";
import { unbox } from "../../engine/pl-mystery.js?v=1";
import * as M from "./sim.js?v=1";
import { world } from "./world.js?v=7";

const G = createGame({ id: "seam-riders", name: { en: "Seam Riders", es: "Jinetes de la costura" }, levels: 5 });
const L = (en, es) => (G.lang === "es" ? es : en), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ICON = ["\u{1F52C}", "\u{1F4A7}", "\u{1F4C8}", "\u{1F9EC}", "\u{1F309}"];
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };

const S = await stage3d(G, { sky: 0x7a3040, fov: 52, shadow: 16 });
if (S) boot();

function boot() {
  const { THREE, camera } = S, W = world(S);
  const music = createMusic(G, { vol: 0.3 });
  addEventListener("pointerdown", () => music.start(), { once: true });
  const bob = W.robot(), P = { x: 0, y: 0, z: 0, tx: 0 };

  /* ---------- screen furniture ---------- */
  const el = (cls, html = "", tag = "div") => { const d = document.createElement(tag); d.className = cls; d.innerHTML = html; G.stage.append(d); return d; };
  const top = el("sr-top"), where = el("sr-chip sr-where"), meter = el("sr-chip"), spools = el("sr-chip"); top.append(where, meter, spools);
  const guide = el("sr-guide"), line = document.createElement("span"), hear = document.createElement("button"); hear.type = "button"; hear.className = "sr-hear"; hear.textContent = "\u{1F50A}"; guide.append(line, hear);
  const pop = el("sr-pop"), tagBox = el("sr-tags"), side = el("sr-side"), panel = el("sr-panel"), lens = el("sr-lens"); panel.hidden = lens.hidden = true;
  const bPause = document.createElement("button"); bPause.type = "button"; bPause.textContent = "⏸\uFE0F"; side.append(bPause);
  const act = el("sr-act", "", "button"); act.type = "button";

  /* ---------- recorded voice and the loom's own percussion ---------- */
  const clips = { en: {}, es: {} }, voice = new Audio(); let wanted = null;
  fetch("audio/captions.json").then((r) => r.json()).then((j) => { for (const l in j) for (const k in j[l]) clips[l][j[l][k]] = `audio/${l}-${k}.mp3`; if (wanted) say(wanted); }).catch(() => {});
  const duck = (on) => music.duck && music.duck(on);
  const hush = () => { wanted = null; voice.pause(); duck(false); };
  function say(fn) { hush(); if (!G.sfx.isOn() || !fn) return; wanted = fn; const src = clips[G.lang][fn()]; if (!src) return; voice.src = src; voice.play().then(() => duck(true)).catch(() => {}); }
  voice.onended = voice.onerror = () => duck(false);
  G.sfx.onChange((on) => !on && hush());
  let actx = null;
  function tone(hz, at = 0, len = 0.3, type = "triangle", vol = 0.13, to = null) {
    if (!G.sfx.isOn()) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + at; o.type = type; o.frequency.setValueAtTime(hz, t); to && o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + len + 0.05); } catch {}
  }
  const clack = (i) => tone(i % 2 ? 190 : 140, 0, 0.07, "square", 0.05);
  const squeak = () => tone(700, 0, 0.14, "sine", 0.12, 1500);
  const chime = () => [523, 659, 988].forEach((h, i) => tone(h, i * 0.1, 0.45));
  const buzz = (ms) => navigator.vibrate && navigator.vibrate(ms);

  /* ---------- the flow ---------- */
  let gen = 0, mode = "menu", hold = false, clock = 0, rate = 1, got = 0, all = 0, popT = 0;
  let waits = [], tags = [], guideFn = null, cardFn = null, panelFn = null, actFn = null, run = null, swing = null, camFix = null, snap = true, pressing = false, pressEvent = null, steps = 0, walk = 0, cheer = false;
  const until = (test) => { const g = gen; return new Promise((res) => waits.push({ g, test, res })); };
  const sleep = (sec) => { let t = 0; return until((dt) => (t += dt) >= sec); };
  function tell(fn, speak = true) { guideFn = fn; line.textContent = fn ? fn() : ""; guide.hidden = !fn; if (fn && speak) say(fn); }
  hear.onclick = () => guideFn && say(guideFn);
  const shout = (text) => { pop.textContent = text; pop.className = "sr-pop on"; popT = 1.6; };
  const paintTop = () => { where.textContent = run?.where ? run.where() : L("A model made of thread", "Un modelo hecho de hilo"); const done = [0, 1, 2, 3, 4].filter((i) => G.stars(i) > 0).length; meter.textContent = `${L("Bridge", "Puente")} ${"●".repeat(done)}${"·".repeat(5 - done)}`; meter.setAttribute("aria-label", L(`${done} of 5 parts mended`, `${done} de 5 partes reparadas`)); spools.textContent = `\u{1F9F5} ${got}`; spools.setAttribute("aria-label", L(`${got} spools`, `${got} carretes`)); bPause.setAttribute("aria-label", L("Pause", "Pausa")); hear.setAttribute("aria-label", L("Read it to me", "Léemelo")); paintAct(); };
  const paintAct = () => { act.hidden = !actFn; if (actFn && act.textContent !== actFn()) { act.textContent = actFn(); act.setAttribute("aria-label", actFn()); } };
  const useAct = (fn, glowing = false) => { actFn = fn; pressing = false; act.classList.remove("on", "gold"); act.classList.toggle("sr-glow", glowing); paintAct(); };
  const press = (on) => { if (hold || !actFn) on = false; if (on === pressing) return; pressing = on; act.classList.toggle("on", on); if (on) act.classList.remove("sr-glow"); pressEvent && pressEvent(on); };
  act.addEventListener("pointerdown", (e) => { e.preventDefault(); act.setPointerCapture(e.pointerId); press(true); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => act.addEventListener(n, () => press(false)));
  act.addEventListener("contextmenu", (e) => e.preventDefault());

  const tag = (x, y, z, fn) => { const d = document.createElement("div"); d.className = "sr-tag"; d.textContent = fn(); tagBox.append(d); const t = { d, pos: new THREE.Vector3(x, y, z), fn }; tags.push(t); return t; };
  const clearTags = () => { tags.forEach((t) => t.d.remove()); tags = []; };
  /* a bottom sheet of instruments and choices: draw() returns [html, {name: fn}] and is repainted after every tap */
  function sheet(draw) { panelFn = draw; if (!draw) { panel.hidden = true; panel.innerHTML = ""; return; } const [html, on = {}] = draw(); panel.innerHTML = html; panel.hidden = false; panel.style.top = panel.classList.contains("top") && innerHeight > 500 ? guide.offsetTop + guide.offsetHeight + 6 + "px" : ""; panel.querySelectorAll("[data-a]").forEach((b) => { const fn = on[b.dataset.a]; if (!fn) return; b[b.tagName === "INPUT" ? "oninput" : "onclick"] = () => fn(b); }); }
  const repaint = () => panelFn && sheet(panelFn);
  const btn = (a, text, o = "") => `<button type="button" class="pk-btn ${o}" data-a="${a}">${text}</button>`;
  /* ask for one tap */
  const choose = (opts) => new Promise((res) => { const g = gen; sheet(() => [`<div class="sr-row">${opts.map(([v, fn], i) => btn("c" + i, fn(), i ? "alt" : "")).join("")}</div>`, Object.fromEntries(opts.map(([v], i) => ["c" + i, () => { if (g !== gen) return; sheet(null); squeak(); res(v); }]))]); });

  function mission(i, textFn, icon = ICON[i]) {
    mode = "brief"; useAct(null); const g = gen;
    return new Promise((resolve) => { let c; cardFn = () => { c && c.remove(); c = el("sr-card", `<div class="sr-big">${icon}</div><h3>${textFn()}</h3><button type="button" class="pk-btn">${L("Play", "Jugar")}</button>`); c.querySelector("button").onclick = () => { if (g !== gen) return; c.remove(); cardFn = null; hush(); chime(); mode = "go"; resolve(); }; }; cardFn(); say(textFn); });
  }

  /* ---------- walking: Bobbin goes forward on their own as far as z; you steer. Missed things that matter wait a step ahead ---------- */
  const item = (obj, o = {}) => ({ obj, x: obj.position.x, z: obj.position.z, r: 1.1, ...o });
  function walkTo(z, items = [], o = {}) { mode = "walk"; camFix = null; run = { z, items, speed: 7, ...o }; items.forEach((i) => (i.done = false)); paintTop(); return until(() => P.z <= run.z && !items.some((q) => q.must && !q.done)).then(() => { run = null; mode = "go"; }); }
  function spoolAt(x, z, items) { const o = W.spool(x, 0.9, z); all++; items.push(item(o, { got: () => { got++; squeak(); paintTop(); } })); }
  const trail = (items, n, from, step, amp = 2) => { for (let i = 0; i < n; i++) spoolAt(Math.sin(i * 0.9 + from) * amp, from - i * step, items); };
  function gate(x, z, items, o = {}) { const a = W.arch(x, z, o.color, o.wide); items.push(item(a, { r: o.wide || 1.25, must: true, got: () => { a.userData.light(); chime(); o.done && o.done(); } })); return a; }
  function walkTick(dt) {
    P.tx = clamp(P.tx + ((key.ArrowRight || key.d ? 1 : 0) - (key.ArrowLeft || key.a ? 1 : 0)) * 7 * dt, -M.BOUNDS.x, M.BOUNDS.x);
    const before = P.z; P.z = Math.max(run.z, P.z - run.speed * dt); walk = before > P.z ? 1 : 0;
    for (const it of run.items) {
      if (it.done || P.z > it.z) continue;
      if (Math.abs(P.x - it.x) <= it.r) { it.done = true; if (!it.must) it.obj.visible = false; it.got && it.got(); }
      else if (it.must) { /* it shuffles back in front of you, a little closer to your side */
        it.z = P.z - 7; it.x = lerp(it.x, P.x, 0.4); it.obj.position.set(it.x, it.obj.position.y, it.z); run.z = Math.min(run.z, it.z - 1); shout(L("Once more!", "¡Otra vez!")); }
      else it.done = true;
    }
    run.tick && run.tick(dt);
  }

  /* ---------- the swing: the heart of it. Stand at the edge, hold to hook the loop, let go on the gold ---------- */
  function cross(z1, o = {}) {
    const z0 = P.z, D = z0 - z1, len = D / 2 / Math.sin(M.SWING.amp), height = len * Math.cos(M.SWING.amp), ax = o.x ?? 0;
    const ring = W.loop(ax, height + 1.9, z0 - D / 2); W.net(z0 - D / 2);
    mode = "swing"; camFix = null; walk = 0; useAct(() => (swing && M.inWindow(swing.t) && swing.on ? L("Let go!", "¡Suelta!") : L("Grapple", "Gancho")), true);
    swing = { z0, z1, D, len, height, ax, x0: P.x, t: 0, on: false, fly: null, fall: null, ring };
    pressEvent = (on) => {
      if (!swing || swing.fly || swing.fall) return;
      if (on && !swing.on) { swing.on = true; swing.t = 0; tone(300, 0, 0.25, "sawtooth", 0.08, 900); return; }
      if (!on && swing.on) {
        swing.on = false;
        if (M.inWindow(swing.t)) { swing.fly = { k: 0, x: P.x, y: P.y, z: P.z }; squeak(); G.sfx.play("whoosh"); }
        else { swing.fall = { k: 0, x: P.x, y: P.y, z: P.z }; }
      }
    };
    return until(() => !swing).then(() => { pressEvent = null; useAct(null); ring.visible = false; mode = "go"; });
  }
  const hand = new THREE.Vector3(), anchor = new THREE.Vector3();
  function swingTick(dt) {
    const s = swing;
    if (s.on) {
      s.t += dt; const a = M.swingAngle(s.t), k = Math.min(1, s.t * 3);
      P.x = lerp(s.x0, s.ax, k); P.z = s.z0 - s.D / 2 - Math.sin(a) * s.len; P.y = s.height - Math.cos(a) * s.len;
      const gold = M.inWindow(s.t); act.classList.toggle("gold", gold);
      if (gold && !s.was) { tone(1320, 0, 0.12, "sine", 0.1); buzz(25); } s.was = gold;
    } else if (s.fly) {
      s.fly.k += dt / 0.6; const k = Math.min(1, s.fly.k);
      P.x = lerp(s.fly.x, s.ax, k); P.z = lerp(s.fly.z, s.z1 - 0.6, k); P.y = lerp(s.fly.y, 0, k) + Math.sin(k * Math.PI) * 1.8;
      if (k >= 1) { P.y = 0; P.tx = P.x; swing = null; tone(90, 0, 0.18, "sine", 0.2); shout(L("Made it!", "¡Llegaste!")); buzz(40); }
    } else if (s.fall) {
      s.fall.k += dt / 1.5; const k = s.fall.k;
      if (k < 0.45) { const q = k / 0.45; P.y = lerp(s.fall.y, -3.4, q * q); }
      else { const q = (k - 0.45) / 0.55; P.x = lerp(s.fall.x, s.x0, q); P.z = lerp(s.fall.z, s.z0, q); P.y = lerp(-3.4, 0, q) + Math.sin(q * Math.PI) * 3.2; }
      if (k > 0.45 && !s.bounced) { s.bounced = true; tone(160, 0, 0.4, "sine", 0.18, 420); shout(L("Caught! Try again", "¡Atrapado! Otra vez")); }
      if (k >= 1) { P.x = s.x0; P.y = 0; P.z = s.z0; s.fall = null; s.bounced = false; useActKeep(); }
    }
    if (swing && (swing.on || swing.fly)) { hand.set(P.x + 0.45, P.y + 2, P.z); anchor.set(s.ax, s.height + 1.9, s.z0 - s.D / 2); W.line(swing.on ? hand : null, anchor, swing.on && M.inWindow(swing.t)); }
    else W.line(null);
  }
  const useActKeep = () => { act.classList.remove("gold", "on"); act.classList.add("sr-glow"); pressing = false; };

  function finish(i, textFn) { mode = "done"; tell(null); useAct(null); sheet(null); clearTags(); const n = M.stars(got, all); say(textFn); G.win(i, n, textFn(), start); paintTop(); }
  const enter = (z = 0) => { W.clear(); P.x = 0; P.tx = 0; P.y = 0; P.z = z; snap = true; bob.hat.visible = store("sr-hat") !== "gone"; };

  /* ================= 1: the nursery ================= */
  async function level1() {
    store("sr-hat", ""); enter();
    W.island(6, -30); W.island(-42, -68); W.island(-80, -130);
    await mission(0, () => L("The living bridge is torn. You are Bobbin, a little rescue robot made of felt.", "El puente vivo está roto. Eres Bobina, un pequeño robot de rescate de fieltro."));
    tell(() => L("Drag left and right to walk. Gather the spools.", "Arrastra a los lados para caminar. Recoge los carretes."));
    let items = []; trail(items, 6, -5, 4); await walkTo(-24, items);

    /* the lens: find the patch, focus, then look closer */
    tell(() => L("Look through the lens. Drag to put the green patch in the middle.", "Mira por la lupa. Arrastra para centrar la mancha verde."));
    lens.hidden = false; const spot = { x: 0.3, y: 0.2 }; let focus = 0; mode = "lens"; camFix = { p: [0, 16, -40], l: [0, 0, -56] };
    const mark = document.createElement("i"); lens.innerHTML = ""; lens.append(mark);
    const place = () => { mark.style.left = 50 + spot.x * 100 + "%"; mark.style.top = 50 + spot.y * 100 + "%"; S.el.style.filter = `blur(${(1 - focus) * 5}px)`; }; place();
    lensDrag = (dx, dy) => { spot.x = clamp(spot.x + dx / 260, -0.45, 0.45); spot.y = clamp(spot.y + dy / 260, -0.45, 0.45); place(); };
    await until(() => Math.hypot(spot.x, spot.y) < 0.09); lensDrag = null; spot.x = spot.y = 0; place(); chime(); mark.classList.add("ok");
    tell(() => L("Centred. Now hold FOCUS until the picture is sharp.", "Centrada. Mantén ENFOCAR hasta que se vea nítido."));
    useAct(() => L("Focus", "Enfocar"), true);
    await until((dt) => { if (pressing) { focus = Math.min(1, focus + dt * 0.7); place(); } return focus >= 1; });
    useAct(null); chime(); lens.hidden = true; S.el.style.filter = "";
    camFix = { p: [0, 5.5, -46], l: [0, 0, -53] };
    tag(-2.6, 1, -52, () => L("Cell wall: holds its shape", "Pared: le da forma"));
    tag(2.4, 0.6, -55, () => L("Green bodies: catch light", "Cuerpos verdes: captan luz"));
    tell(() => L("Plant cells: a firm wall around each one, and green bodies inside.", "Células vegetales: cada una con pared firme y cuerpos verdes dentro."));
    await choose([["ok", () => L("Back to Bobbin", "Volver con Bobina")]]); clearTags();

    /* the first swing */
    camFix = null; mode = "go"; P.tx = 0;
    await walkTo(-29.4);
    tell(() => L("Hold GRAPPLE to hook the loop. Let go when the thread turns gold.", "Mantén GANCHO para engancharte. Suelta cuando el hilo sea dorado."));
    await cross(-42);
    /* sunlight to sugar, sugar to power */
    const lamp = W.sunLamp(3.6, 7, -55); tell(() => L("The green cells need light. Slide the sun up.", "Las células verdes necesitan luz. Sube el sol."));
    items = []; await walkTo(-47);
    let light = 0, made = 0; const lumps = [];
    camFix = { p: [0, 6, -38], l: [0, 1.6, -54] };
    sheet(() => [`<label class="sr-slide">☀️ <input type="range" min="0" max="100" value="${Math.round(light * 100)}" data-a="sun" aria-label="${L("Sunlight", "Luz del sol")}"></label>`, { sun: (i) => { light = i.value / 100; lamp.userData.set(light); } }]);
    await until((dt) => { if (light > 0.6) made = Math.min(3.2, made + dt * light); if (made >= lumps.length + 1 && lumps.length < 3) { lumps.push(W.sugar((lumps.length - 1) * 1.8, 1, -53 - lumps.length * 2.5)); chime(); shout(L("Sugar!", "¡Azúcar!")); } return lumps.length >= 3; });
    sheet(null); await sleep(0.6); camFix = null;
    tell(() => L("Light, water and carbon dioxide made sugar. Carry it to the brass boiler.", "Luz, agua y dióxido de carbono hicieron azúcar. Llévalo a la caldera."));
    items = lumps.map((o) => item(o, { r: 1.3, must: true, got: () => { o.visible = false; squeak(); } })); await walkTo(-60, items);
    const pot = W.boiler(0, -65); await walkTo(-62.6); P.tx = 0;
    tell(() => L("Respiration releases energy from sugar. Your grapple is charged!", "La respiración saca energía del azúcar. ¡Tu gancho tiene carga!"));
    pot.userData.fire(); tag(0, 4, -65, () => L("Respiration: energy from sugar and oxygen", "Respiración: energía del azúcar y oxígeno")); chime(); await sleep(2.6); clearTags(); pot.position.x = 6;
    await walkTo(-67.4); await cross(-80);
    items = []; trail(items, 7, -86, 4); await walkTo(-112, items);
    /* the birds, and the thief */
    tell(() => L("Thread birds burst from the seam. Hey, the smallest one took your hat!", "Salen pájaros de la costura. ¡Eh, el más chiquito se llevó tu gorro!"));
    const birds = W.flock(0, 0.5, -116); cheer = true; await sleep(1.2);
    store("sr-hat", "gone"); bob.hat.visible = false; const thief = birds[0]; thief.userData.held = true; thief.add(bob.hat.clone(true)); const hatCopy = thief.children[thief.children.length - 1]; hatCopy.visible = true; hatCopy.scale.setScalar(1.6); hatCopy.position.set(0, 0.4, 0);
    let fly = 0; tone(1500, 0, 0.1, "sine", 0.1, 2100); tone(1700, 0.14, 0.12, "sine", 0.1, 2400);
    await until((dt) => { fly += dt; thief.position.set(Math.sin(fly * 2) * 2, 2 + fly * 1.4, -116 - fly * 5); return fly > 2.6; }); cheer = false;
    finish(0, () => L("Plant cells have walls and green bodies that make sugar. Cells release energy from it.", "Las células vegetales tienen pared y cuerpos verdes que hacen azúcar. Las células sacan su energía."));
  }

  /* ================= 2: water gates ================= */
  async function level2() {
    enter(); W.island(6, -26);
    const tk = W.tank(0, 3.6, -22);
    await mission(1, () => L("The bridge cells have gone soft. Water can mend them. First, watch how it moves.", "Las células del puente están blandas. El agua puede ayudar. Primero mira cómo se mueve."));
    let items = []; trail(items, 3, -4, 3.5); await walkTo(-9, items);
    camFix = { p: [0, 4.8, -10], l: [0, 3, -22] }; P.tx = 0; mode = "go";
    tell(() => L("Blue water beads and pink salt wander about at random. Now add the mesh.", "Las gotas azules y la sal rosa se mueven al azar. Ahora pon la malla."));
    await choose([["m", () => L("Add the mesh", "Poner la malla")]]);
    tk.userData.addMesh(); tone(200, 0, 0.3, "square", 0.08);
    tell(() => L("Salt stays on its side. Water slips through the mesh, both ways.", "La sal se queda en su lado. El agua pasa por la malla en ambas direcciones."));
    let n = 0; sheet(() => { const [r, l] = tk.userData.counts(); return [`<p class="sr-count">${L("Water beads crossed", "Gotas que cruzaron")}: → ${r} &nbsp; ← ${l}</p>`]; });
    await until((dt) => { n += dt; if (n % 0.5 < dt) repaint(); return n > 6; });
    await choose([["ok", () => L("Got it", "Entendido")]]); tk.visible = false;

    /* salty pools: soft, sunken platforms */
    W.island(-78, -100);
    tell(() => L("Salty water outside pulls water out of plant cells. They go soft and sink.", "El agua salada saca agua de las células vegetales. Se ablandan y se hunden."));
    let road = null, fill = [], decks = [];
    const spots = { tall: [[-50, 6]], pads: [[-34, 3.6], [-50, 3.6], [-66, 3.6]] };
    const build = (r) => {
      decks.forEach((d) => { d.g.visible = d.p.visible = false; });
      decks = spots[r].map(([z, len]) => { const g = W.island(z + len / 2, z - len / 2, { w: 4.4 }); const p = W.pool(3.7, z, { d: len, w: 2.8 }); g.position.y = -2.6; return { g, p, z, len }; });
    };
    const setRoad = (r) => { road = r; fill = M.ROADS[r].pools.map(() => 0); build(r); camFix = r === "tall" ? { p: [3, 8.5, -38], l: [1.4, -2.6, -50] } : { p: [3, 14, -23], l: [1.4, -3, -50] }; };
    setRoad("tall"); P.tx = 0;
    let cross2 = null;
    const show = () => {
      sheet(() => {
        const rows = M.ROADS[road].pools.map((need, i) => { const c = M.outside(fill[i], need), f = M.netFlow(c), b = M.beadsPerSecond(c);
          return `<div class="sr-pool">${btn("m" + i, "−", "alt")}<span><b>${L("Salt outside", "Sal fuera")} ${c.toFixed(1)} %</b> · ${L("inside 1.5 %", "dentro 1,5 %")}<br>${f === 0 ? "⇄ " + L("Balanced: no net flow", "Equilibrio: sin flujo neto") : f < 0 ? "⬇ " + L(`Net ${b} beads a second OUT`, `Neto ${b} gotas por segundo SALEN`) : "⬆ " + L(`Net ${b} beads a second IN`, `Neto ${b} gotas por segundo ENTRAN`)}</span>${btn("p" + i, "+\u{1F4A7}")}</div>`; }).join("");
        const on = { swap: () => { setRoad(road === "tall" ? "pads" : "tall"); squeak(); repaint(); }, go: () => { sheet(null); cross2 = road; } };
        fill.forEach((_, i) => { const move = (d) => () => { const next = M.pour(road, fill, i, d); if (next !== fill) { fill = next; G.sfx.play("splash"); buzz(d > 0 ? 30 : 15); if (M.netFlow(M.outside(fill[i], M.ROADS[road].pools[i])) === 0) chime(); } repaint(); }; on["p" + i] = move(1); on["m" + i] = move(-1); });
        return [`<p class="sr-count">${road === "tall" ? L("One tall pad: a short way", "Una plataforma alta: camino corto") : L("Three low pads: a long way", "Tres plataformas bajas: camino largo")} · ${L("fresh water left", "agua dulce libre")}: ${M.SUPPLY - M.used(fill)} ${L("jugs", "jarras")}</p>${rows}<div class="sr-row">${btn("swap", L("Other way", "Otro camino"), "alt")}${M.firm(road, fill) ? btn("go", L("Cross!", "¡Cruzar!")) : ""}</div>`, on];
      });
    };
    tell(() => L("Pour fresh water to thin the salt outside. You have six jugs. Choose your way.", "Echa agua dulce para diluir la sal. Tienes seis jarras. Elige tu camino."));
    show();
    await until((dt) => { decks.forEach((d, i) => { const need = M.ROADS[road].pools[i], c = M.outside(fill[i], need), k = fill[i] / need; d.g.position.y = lerp(d.g.position.y, -2.6 + 2.6 * k, Math.min(1, dt * 4)); d.g.scale.y = 0.8 + 0.2 * k; d.p.userData.set(c, M.netFlow(c), k); }); return !!cross2; });
    decks.forEach((d) => { d.g.position.y = 0; d.g.scale.y = 1; });
    camFix = null; mode = "go"; store("sr-road", road);
    tell(() => L("Firm again! Hold GRAPPLE, let go on the gold.", "¡Firme otra vez! Mantén GANCHO y suelta en el dorado."));
    await walkTo(-25.4);
    for (let i = 0; i < decks.length; i++) { const d = decks[i]; await cross(d.z + d.len / 2); await walkTo(d.z - d.len / 2 + 0.6); }
    await cross(-78); items = []; trail(items, 5, -81, 3.4); await walkTo(-97, items); W.flock(0, 1, -101, 8);
    finish(1, () => L("Water crosses both ways. Net flow stops at balance, and firm cells hold the bridge up.", "El agua cruza en ambos sentidos. El flujo neto para en el equilibrio y las células firmes sostienen el puente."));
  }

  /* ================= 3: read the landscape ================= */
  async function level3() {
    enter(); W.island(6, -100, { cells: false }); W.saltStrip(4, -98); W.island(-112, -140);
    await mission(2, () => L("Which water suits a potato? Test four salt strengths and read the land.", "¿Qué agua le va bien a una patata? Prueba cuatro niveles de sal y lee el terreno."));
    const found = [];
    const graph = (mark = null) => {
      const X = (c) => 34 + (c / 3) * 200, Y = (p) => 58 - p * 4.4;
      return `<svg viewBox="0 0 248 122" role="img" aria-label="${L("Graph of mass change against salt", "Gráfica del cambio de masa según la sal")}"><line x1="34" y1="${Y(0)}" x2="238" y2="${Y(0)}" stroke="#fff" stroke-width="1.5"/><line x1="34" y1="8" x2="34" y2="108" stroke="#aaa"/>${[10, 0, -10].map((p) => `<text x="30" y="${Y(p) + 4}" text-anchor="end">${p > 0 ? "+" : ""}${p}%</text>`).join("")}${[0, 1, 2, 3].map((c) => `<text x="${X(c)}" y="120" text-anchor="middle">${c}%</text>`).join("")}${found.length > 1 ? `<polyline fill="none" stroke="#5ee8d0" stroke-width="3" points="${found.slice().sort((a, b) => a - b).map((c) => `${X(c)},${Y(M.massChange(c))}`).join(" ")}"/>` : ""}${found.map((c) => `<circle cx="${X(c)}" cy="${Y(M.massChange(c))}" r="4.5" fill="#5ee8d0"/>`).join("")}${mark === null ? "" : `<circle cx="${X(mark)}" cy="${Y(M.massChange(mark))}" r="7" fill="none" stroke="#ffd23f" stroke-width="3"/>`}<text x="136" y="11" text-anchor="middle">${L("salt → mass change", "sal → cambio de masa")}</text></svg>`;
    };
    let last = null; const g3 = () => sheet(() => [`${graph()}<p class="sr-count">${last === null ? L("Illustrated potato data", "Datos ilustrados de patata") : `${L("Potato cube", "Cubo de patata")}: 10,0 g → ${M.mass(last).toFixed(1).replace(".", ",")} g · ${M.massChange(last) > 0 ? "+" : ""}${M.massChange(last)} % ${L("mass", "de masa")}`}</p>`]);
    g3(); panel.classList.add("top");
    tell(() => L("Walk through each salt gate. Watch the dot it adds to the graph.", "Pasa por cada puerta de sal. Mira el punto que añade a la gráfica."));
    for (const [i, c] of [0, 1, 2, 3].entries()) {
      const items = [], z = -16 - i * 18; gate(M.laneX(c), z, items, { color: [0x7fe0d0, 0x9fd88a, 0xf0c060, 0xe8805a][i], wide: 1, done: () => { found.push(c); last = c; g3(); } });
      tag(M.laneX(c), 2.4, z, () => L(`${c}% salt`, `${c} % de sal`)); await walkTo(z - 2, items); clearTags();
    }
    /* steer to where the line crosses zero */
    const planks = []; for (let i = 0; i < 6; i++) planks.push(W.island(-100 - i * 2, -101.6 - i * 2, { w: 5, cells: false, color: 0xc98a3a }));
    tell(() => L("Steer to the salt where the line crosses zero. Hold still there to steady the bridge.", "Ve a la sal donde la línea cruza el cero. Quédate ahí para afirmar el puente."));
    let calm = 0, lastPaint = 0; const posts = tag(0, 3, -96, () => "");
    mode = "walk"; run = { z: -90, items: [], speed: 7, tick: (dt) => { const c = M.saltAt(P.x), good = Math.abs(c - 1.5) <= 0.2; if (P.z <= -90) { calm = good ? calm + dt : Math.max(0, calm - dt); }
      posts.pos.set(P.x, 3.3, P.z - 3); posts.d.textContent = `${c.toFixed(1)} % ${L("salt", "sal")} · ${M.massChange(c) > 0 ? "+" : ""}${M.massChange(c).toFixed(0)} % ${L("mass", "masa")}${good ? " ✓" : ""}`;
      if ((lastPaint += dt) > 0.15) { lastPaint = 0; sheet(() => [`${graph(c)}<div class="sr-bar"><i style="width:${Math.round(Math.min(1, calm / 1.6) * 100)}%"></i></div>`]); } } };
    const wobble = (t) => planks.forEach((p, i) => (p.position.y = still ? 0 : Math.sin(t * 6 + i) * 0.5 * Math.max(0, 1 - calm / 1.6)));
    await until(() => { wobble(clock); return calm >= 1.6; }); run = null; mode = "go"; wobble(0); planks.forEach((p) => (p.position.y = 0)); chime(); clearTags(); shout(L("Steady!", "¡Firme!"));
    /* evidence: three scouts, two crops */
    for (const crop of ["potato", "sweet"]) {
      const name = () => (crop === "potato" ? L("potato", "patata") : L("sweet potato", "boniato"));
      tell(crop === "potato" ? () => L("One test can mislead. Send three scouts to find the balance on their own.", "Una sola prueba puede engañar. Envía tres exploradores a buscar el equilibrio.") : () => L("Do all crops balance at the same salt? Send them over sweet potato.", "¿Todos los cultivos se equilibran con la misma sal? Envíalos al boniato."));
      await choose([["go", () => L("Send 3 scouts", "Enviar 3 exploradores")]]);
      const at = M.SCOUTS[crop], birds = at.map((c, i) => W.scout(0, 2.2 + i * 0.5, P.z - 3, [0xf3b229, 0xe9605a, 0x58c2b8][i]));
      let k = 0; await until((dt) => { k = Math.min(1, k + dt * 0.6); birds.forEach((b, i) => b.position.set(lerp(0, M.laneX(at[i]), k), 2.2 + i * 0.5, P.z - 3 - k * 5)); return k >= 1; }); chime();
      sheet(() => [`<p class="sr-count">${name()}: ${at.map((c) => c.toFixed(1) + " %").join(" · ")}<br>${L("Spread", "Dispersión")}: ${M.spread(at)} ${L("percentage points of salt", "puntos porcentuales de sal")}<br><small>${L("Illustrated data", "Datos ilustrados")}</small></p><div class="sr-row">${btn("ok", L("Next", "Seguir"))}</div>`, { ok: () => sheet(null) }]);
      await until(() => panel.hidden); birds.forEach((b) => (b.visible = false));
    }
    panel.classList.remove("top"); tell(() => L("Cross the steady bridge.", "Cruza el puente firme."));
    let items = []; trail(items, 4, -103, 2.4, 1.2); trail(items, 5, -115, 4); await walkTo(-134, items); W.flock(0, 1, -138, 8);
    finish(2, () => L("Potato balanced near 1.5 percent salt here. Other crops balance elsewhere, so test and repeat.", "Aquí la patata se equilibró cerca del 1,5 % de sal. Otros cultivos no, así que prueba y repite."));
  }

  /* ================= 4: the skin islands ================= */
  async function level4() {
    enter(); W.island(6, -24);
    W.portal(-20);
    await mission(3, () => L("Refilling cells cannot replace a missing one. Step through the microscope portal.", "Rellenar células no repone una que falta. Cruza el portal del microscopio."));
    let items = []; trail(items, 3, -4, 4); await walkTo(-19.4, items);
    G.sfx.play("levelup"); enter(); W.island(6, -20, { kind: "skin" }); W.island(-32, -70, { kind: "skin" }); W.net(-26);
    const flash = el("sr-flash"); setTimeout(() => flash.remove(), 900);
    shout(L("New specimen!", "¡Otra muestra!"));
    tell(() => L("Now it is animal skin. No walls and no green bodies here.", "Ahora es piel animal. Aquí no hay paredes ni cuerpos verdes."));
    tag(-2.4, 1, -8, () => L("Skin cell with its nucleus", "Célula de piel con su núcleo"));
    await walkTo(-13); clearTags();
    /* the gap: six places where cells are missing */
    const slots = []; for (let i = 0; i < 6; i++) slots.push([-3.9 + i * 1.56, -26]);
    camFix = { p: [0, 9, -12], l: [0, -0.5, -26] }; mode = "go"; P.tx = 0;
    tell(() => L("Here cells are missing. Would water fill the hole? Try it.", "Aquí faltan células. ¿El agua taparía el hueco? Pruébalo."));
    await choose([["w", () => L("Add water", "Añadir agua")]]);
    G.sfx.play("splash"); const left = W.cell(-5.4, 0, -26), right = W.cell(5.4, 0, -26); let k = 0; await until((dt) => { k = Math.min(1, k + dt); left.scale.setScalar(1 + k * 0.25); right.scale.setScalar(1 + k * 0.25); return k >= 1; });
    tell(() => L("Cells got plumper, but the hole is still there. New cells must be made.", "Las células se hincharon, pero el hueco sigue. Hay que fabricar células nuevas."));
    await choose([["ok", () => L("Make new cells", "Fabricar células")]]); left.visible = right.visible = false;

    /* division, by hand */
    const mum = W.cell(0, 6, -18, 2.3); camFix = { p: [0, 6.8, -8.5], l: [0, 6, -18] }; bob.g.visible = false; mum.userData.round();
    const st = { copied: false, left: 0, right: 0 };
    mum.userData.nuc.visible = false; const rA = W.ribbon(0, 6, -16), rB = W.ribbon(0, 6, -16, 0x35d6c4); rB.visible = false;
    tell(() => L("A cell copies its instructions before it splits. Tap COPY.", "La célula copia sus instrucciones antes de dividirse. Toca COPIAR."));
    await choose([["c", () => L("Copy the DNA", "Copiar el ADN")]]);
    st.copied = true; rB.visible = true; rB.position.x = 0.5; chime();
    tell(() => L("Pull one copy to the left and the other to the right.", "Lleva una copia a la izquierda y la otra a la derecha."));
    mode = "pull"; let side0 = 0;
    lensDrag = (dx, dy, sx) => { side0 = sx < S.w / 2 ? -1 : 1; if (side0 < 0) st.left = clamp(st.left - dx / (S.w * 0.28), 0, 1); else st.right = clamp(st.right + dx / (S.w * 0.28), 0, 1); };
    const handles = el("sr-handles", `<span>⟵ ${L("drag", "arrastra")}</span><span>${L("drag", "arrastra")} ⟶</span>`);
    await until(() => { rA.position.x = -st.left * 1.6; rB.position.x = 0.5 + st.right * 1.1; return M.canSplit(st); });
    lensDrag = null; handles.remove(); mode = "go"; chime();
    tell(() => L("One full set on each side. Now the cell may split.", "Un juego completo a cada lado. Ahora la célula puede dividirse."));
    await choose([["s", () => L("Split the cell", "Dividir la célula")]]);
    const a = W.cell(0, 6, -18, 1.55), b = W.cell(0, 6, -18, 1.55); a.userData.nuc.visible = b.userData.nuc.visible = false; a.userData.round(); b.userData.round(); mum.visible = false; k = 0; G.sfx.play("whoosh");
    await until((dt) => { k = Math.min(1, k + dt * 0.8); a.position.x = -1.75 * k; b.position.x = 1.75 * k; rA.position.x = a.position.x; rB.position.x = b.position.x; return k >= 1; });
    shout(L("Two cells!", "¡Dos células!"));
    await sleep(1.4);
    /* two good orders */
    bob.g.visible = true; camFix = { p: [0, 9, -12], l: [0, -0.5, -26] };
    tell(() => L("Now fill the gap. Anchor both sides first, or grow from one side?", "Ahora cierra el hueco. ¿Primero los dos lados, o crecer desde uno?"));
    const how = await choose([["both", () => L("Both sides", "Los dos lados")], ["one", () => L("One side", "Desde un lado")]]); store("sr-repair", how);
    a.visible = b.visible = rA.visible = rB.visible = false;
    for (const i of M.repairOrder(how)) { const [x, z] = slots[i]; const c = W.cell(x, -3, z, 0.82); let q = 0; squeak(); await until((dt) => { q = Math.min(1, q + dt * 2.6); c.position.y = -3 + 3 * q + Math.sin(q * Math.PI) * 1.5; return q >= 1; }); clack(i); }
    W.island(-20, -32, { kind: "skin", cells: false }); chime(); camFix = null;
    tell(() => L("The seam is closed. Walk across your new cells.", "La costura está cerrada. Camina sobre tus células nuevas."));
    items = []; trail(items, 10, -16, 4); await walkTo(-62, items); W.flock(0, 1, -66, 8);
    finish(3, () => L("A cell copies its DNA, separates the copies, then splits. New cells mend the skin.", "La célula copia su ADN, separa las copias y se divide. Las células nuevas reparan la piel."));
  }

  /* ================= 5: the long bridge ================= */
  async function level5() {
    enter(); W.island(6, -18, { kind: "skin" }); W.passage(-20, -40); W.island(-42, -58, { kind: "skin" });
    const red = W.carrier(0, 1.4, -15);
    await mission(4, () => L("One last rescue. The far side needs oxygen, a signal and a new bridge.", "Un último rescate. Al otro lado faltan oxígeno, una señal y un puente nuevo."));
    let items = []; trail(items, 3, -3, 3); await walkTo(-10, items); camFix = { p: [3.4, 4.6, -7], l: [0, 1, -19] }; mode = "go"; bob.g.visible = false;
    tell(() => L("A red blood cell bends. Hold SQUEEZE to slide it through the narrow passage.", "El glóbulo rojo se dobla. Mantén APRETAR para pasarlo por el paso estrecho."));
    tag(0, 3.4, -30, () => L("Red blood cell: carries oxygen", "Glóbulo rojo: lleva oxígeno"));
    useAct(() => L("Squeeze", "Apretar"), true); let rz = -15, q = 0;
    await until((dt) => { q = lerp(q, pressing ? 1 : 0, Math.min(1, dt * 8)); red.userData.squeeze(q); const inside = rz < -18 && rz > -41; if (pressing || !inside) { if (pressing) rz -= dt * 8; } red.position.z = rz; camFix.p[2] = rz + 6.6; camFix.l[2] = rz - 4; if (pressing && steps !== Math.floor(rz)) { steps = Math.floor(rz); clack(steps); } return rz <= -45; });
    useAct(null); clearTags(); chime(); shout(L("Oxygen delivered!", "¡Oxígeno entregado!"));

    W.clear(); enter(); bob.g.visible = true; W.island(6, -12, { kind: "skin" }); const ax = W.axon(-12, -44), lm = W.loom(0, -50); W.island(-52, -100, { kind: "skin" }); W.net(-28);
    camFix = { p: [2.6, 6.2, 3], l: [-2, 1.8, -20] }; mode = "go";
    tell(() => L("Wake the loom. Tap SIGNAL three times and watch it race down the axon.", "Despierta el telar. Toca SEÑAL tres veces y mírala correr por el axón."));
    tag(-3.2, 4, -26, () => L("Nerve cell: one very long axon", "Neurona: un axón muy largo"));
    let sent = 0, cool = 0; useAct(() => L("Signal!", "¡Señal!"), true);
    pressEvent = (on) => { if (!on || cool > 0 || sent >= 3) return; sent++; cool = 0.8; ax.userData.send(); tone(400 + sent * 120, 0, 0.6, "sawtooth", 0.07, 1400); shout(`${sent} / 3`); };
    await until((dt) => { cool -= dt; return sent >= 3 && cool < -0.2; }); pressEvent = null; useAct(null); clearTags();
    /* the bridge weaves itself, faster and faster */
    lm.userData.run(); camFix = { p: [4, 12, 2], l: [0, 0, -30] };
    tell(() => L("The loom is awake. Here comes the bridge!", "El telar despertó. ¡Ahí viene el puente!"));
    let row = 0, t = 0; await until((dt) => { t += dt; if (t > Math.max(0.07, 0.3 - row * 0.012)) { t = 0; W.island(-12 - row * 1.6, -13.7 - row * 1.6, { kind: row % 2 ? "skin" : "bare", cells: false, w: 8, color: row % 2 ? 0x2f8a86 : 0xc23b54 }); clack(row); row++; } return row >= 25; });
    lm.position.x = 14; await sleep(0.8); camFix = null; P.z = -8; snap = true;
    tell(() => L("Run across the bridge you rebuilt!", "¡Corre por el puente que reconstruiste!"));
    items = []; trail(items, 10, -14, 5); await walkTo(-72, items, { speed: 9 });
    const birds = W.flock(0, 0.5, -78, 18); cheer = true; await sleep(1);
    let back = 0; const gift = birds[0]; gift.userData.held = true; await until((dt) => { back = Math.min(1, back + dt * 0.7); gift.position.set(lerp(3, 0, back), lerp(5, 2.6, back), lerp(-86, P.z, back)); return back >= 1; });
    store("sr-hat", ""); bob.hat.visible = true; gift.visible = false; squeak(); shout(L("Your hat!", "¡Tu gorro!"));
    [523, 659, 784, 1047].forEach((h, i) => tone(h, i * 0.18, 0.7)); await sleep(1.6);
    await tapestry(); cheer = false;
    finish(4, () => L("Red cells carry oxygen, nerves carry signals, and new cells rebuild tissue.", "Los glóbulos rojos llevan oxígeno, los nervios señales y las células nuevas rehacen el tejido."));
  }

  /* a woven picture of the route you chose */
  function tapestry() {
    const road = store("sr-road") || "tall", how = store("sr-repair") || "both";
    sheet(() => [`<h4>${L("Your tapestry", "Tu tapiz")}</h4><ol class="sr-route"><li>\u{1F52C} ${L("Light made sugar", "La luz hizo azúcar")}</li><li>\u{1F4A7} ${road === "pads" ? L("Three low water pads", "Tres plataformas de agua") : L("One tall water pad", "Una plataforma alta de agua")}</li><li>\u{1F4C8} ${L("Balance near 1.5 % salt", "Equilibrio cerca de 1,5 % de sal")}</li><li>\u{1F9EC} ${how === "one" ? L("Skin mended from one side", "Piel reparada desde un lado") : L("Skin mended from both sides", "Piel reparada desde los dos lados")}</li><li>\u{1F309} ${L("The living bridge", "El puente vivo")}</li></ol><div class="sr-row">${btn("ok", L("Finish", "Terminar"))}</div>`, { ok: () => sheet(null) }]);
    return until(() => panel.hidden);
  }

  /* ---------- menu and levels ---------- */
  const LEVELS = [level1, level2, level3, level4, level5];
  function reset() {
    gen++; waits = []; clearTags(); run = null; swing = null; camFix = null; cardFn = null; pressEvent = null; lensDrag = null; cheer = false; useAct(null); sheet(null); panel.classList.remove("top"); lens.hidden = true; S.el.style.filter = "";
    G.stage.querySelectorAll(".sr-card,.sr-handles,.sr-flash").forEach((c) => c.remove()); G.bar.innerHTML = ""; G.bar.hidden = true; tell(null); hush(); setPause(false);
    got = all = 0; bob.g.visible = true; enter();
  }
  function start(i) {
    const go = () => { reset(); top.hidden = side.hidden = false; mode = "brief"; paintTop(); LEVELS[i](); };
    if (i === 4 && !store("sr-box")) { store("sr-box", "1"); G.closeScreen(); unbox(G, THREE, go); } else go();
  }
  function menu() {
    reset(); mode = "menu"; top.hidden = side.hidden = true; bob.hat.visible = true;
    W.island(6, -12); W.island(-24, -60, { kind: "skin" }); W.loop(0, 8, -18); for (let i = 0; i < 5; i++) W.spool(Math.sin(i) * 3, 1, -3 - i * 2);
    G.menu(start, { en: "Swing across living tissue and mend the bridge.", es: "Balancéate por un tejido vivo y repara el puente." });
  }

  /* ---------- pause and language ---------- */
  let pauseEl = null;
  function setPause(on) {
    if (on === hold || (on && mode === "menu")) return; if (on) press(false); hold = on; pauseEl && pauseEl.remove(); pauseEl = null;
    if (on) { voice.pause(); duck(false); pauseEl = el("sr-card", `<div class="sr-big">⏸\uFE0F</div><h3>${L("Paused", "En pausa")}</h3><button type="button" class="pk-btn" data-a="go">${L("Keep going", "Seguir")}</button><p><button type="button" class="pk-btn alt" data-a="menu">${L("Levels", "Niveles")}</button></p>`); pauseEl.querySelectorAll("button").forEach((b) => (b.onclick = () => { setPause(false); if (b.dataset.a === "menu") menu(); })); }
  }
  bPause.onclick = () => setPause(true);
  document.addEventListener("visibilitychange", () => document.hidden && setPause(true));
  G.onLang = () => { hush(); paintTop(); if (mode === "menu") return menu(); tell(guideFn, false); tags.forEach((t) => (t.d.textContent = t.fn())); cardFn && cardFn(); repaint(); if (hold) { setPause(false); setPause(true); } };

  /* ---------- finger and keys: drag anywhere to steer ---------- */
  let drag = null, lensDrag = null;
  S.el.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, id: e.pointerId, sx: e.clientX - S.el.getBoundingClientRect().left }; S.el.setPointerCapture(e.pointerId); });
  S.el.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id || hold) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
    if (lensDrag) lensDrag(dx, dy, drag.sx); else if (mode === "walk") P.tx = clamp(P.tx + dx * (13 / Math.max(320, Math.min(S.w, S.h))), -M.BOUNDS.x, M.BOUNDS.x);
  });
  ["pointerup", "pointercancel"].forEach((n) => S.el.addEventListener(n, (e) => { if (drag && e.pointerId === drag.id) drag = null; }));
  const key = keys({ " ": () => press(true), Escape: () => setPause(!hold) });
  addEventListener("keyup", (e) => e.key === " " && press(false));
  addEventListener("keydown", (e) => { if (lensDrag && /^Arrow/.test(e.key)) { const d = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] }[e.key]; lensDrag(d[0], d[1], mode === "pull" && e.shiftKey ? S.w : 0); } });

  /* ---------- the loop ---------- */
  const camPos = new THREE.Vector3(0, 6, 10), camLook = new THREE.Vector3(), goalPos = new THREE.Vector3(), goalLook = new THREE.Vector3(), v = new THREE.Vector3();
  let paintT = 0, slow = 0, frames = 0, stride = 0;
  S.run((raw) => {
    if (hold || G.paused) return; const dt = Math.min(0.1, raw) * rate; clock += dt; const t = clock;
    /* if the phone struggles, give up shadows and sharpness first */
    if (frames < 120) { frames++; slow += raw; if (frames === 120 && slow / 120 > 0.04) { S.renderer.setPixelRatio(1); S.sun.castShadow = false; S.resize(); } }
    walk = 0;
    if (mode === "walk" && run) walkTick(dt);
    if (swing) swingTick(dt); else { P.x = lerp(P.x, P.tx, 1 - Math.exp(-dt * 9)); W.line(null); }
    for (const w of waits.slice()) if (w.g === gen && w.test(dt)) { waits.splice(waits.indexOf(w), 1); w.res(); }
    bob.g.position.set(P.x, P.y, P.z); bob.pose(t, dt, { walk, swing: swing?.on ? M.swingAngle(swing.t) : null, squash: pressing && mode !== "swing" ? 0.4 : 0, cheer });
    if (walk) { const n = Math.floor((stride += dt * 9) / Math.PI); if (n !== steps) { steps = n; clack(n); } }
    if (camFix) { goalPos.set(...camFix.p); goalLook.set(...camFix.l); }
    else if (mode === "menu") { goalPos.set(Math.sin(t * 0.2) * 3 + 2.5, 3.4, 6); goalLook.set(0, 1.6, -5); }
    else if (swing && (swing.on || swing.fly || swing.fall)) { goalPos.set(7.5, 4.6, swing.z0 - swing.D / 2 + 7.5); goalLook.set(0, 1.4, swing.z0 - swing.D / 2 - 1); }
    else { goalPos.set(P.x * 0.6, P.y * 0.4 + 3.8, P.z + 6.2); goalLook.set(P.x * 0.8, P.y * 0.5 + 1, P.z - 6); }
    const k = snap ? 1 : 1 - Math.exp(-dt * (mode === "walk" ? 8 : still ? 12 : 3.2)); snap = false; camPos.lerp(goalPos, k); camLook.lerp(goalLook, k); if (mode === "walk" && !camFix) camPos.z = goalPos.z;
    camera.position.copy(camPos); camera.lookAt(camLook);
    W.update(t, P);
    if (popT > 0 && (popT -= dt) <= 0) pop.className = "sr-pop";
    for (const q of tags) { v.copy(q.pos).project(camera); const d = camera.position.distanceTo(q.pos); const on = v.z < 1 && d < 48 && Math.abs(v.x) < 1.6; q.d.hidden = !on; if (on) q.d.style.transform = `translate(${clamp((v.x * 0.5 + 0.5) * S.w, q.d.offsetWidth / 2 + 4, S.w - q.d.offsetWidth / 2 - 4) - q.d.offsetWidth / 2}px, ${clamp((-v.y * 0.5 + 0.5) * S.h, guide.hidden ? 34 : guide.offsetTop + guide.offsetHeight + 4, S.h * 0.66)}px)`; }
    if ((paintT -= raw) <= 0) { paintT = 0.5; paintTop(); }
    paintAct();
  });

  window.__sr = { S, P, W, start, menu, get mode() { return mode; }, get run() { return run; }, get swing() { return swing; }, press, speed(x) { rate = x; }, lens(x, y, sx) { lensDrag && lensDrag(x, y, sx); }, get hasLens() { return !!lensDrag; } };
  menu();
}
