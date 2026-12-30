/* The Reef That Sings: you skipper the Kestrel, a little hydrofoil, and help bring a reef back to life.
   Five voyages, each one simple action at a time. The song only guides people: it never heals coral or calls animals.
   sim.js holds the simulated records, world.js draws the sea and the reef, this file is the play. */
import { createGame } from "../../engine/pl-kit.js?v=8";
import { stage3d, keys } from "../../engine/pl-3d.js?v=2";
import { createMusic } from "../../engine/pl-music.js?v=5";
import { unbox } from "../../engine/pl-mystery.js?v=1";
import * as M from "./sim.js?v=1";
import { world, swell, NOTE, REEF } from "./world.js?v=5";

const G = createGame({ id: "reef-that-sings", name: { en: "The Reef That Sings", es: "El arrecife que canta" }, levels: 5 });
const L = (en, es) => (G.lang === "es" ? es : en), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SPEEDS = [[9, "Gentle", "Suave"], [13, "Medium", "Media"], [18, "Fast", "Rápida"]];
const NAMES = [["Follow the manta", "Sigue a la manta"], ["The tricky sign", "El cartel tramposo"], ["Six little boats", "Seis barquitos"], ["Song or practice?", "¿Canción o práctica?"], ["The rays return", "Vuelven las mantas"]];
const ICON = ["\u{1F30A}", "\u{1F4CF}", "\u{1F3EE}", "\u{1F501}", "\u{1F420}"];

const S = await stage3d(G, { sky: 0x3d5273, fov: 56 });
if (S) boot();

function boot() {
  const { THREE, scene, camera } = S;
  const W = world(S), { add, group, surface, reef } = W;
  const music = createMusic(G, { vol: 0.32 });
  addEventListener("pointerdown", () => music.start(), { once: true });

  const boat = W.boat(0xf26a1b), P = { x: 0, z: 0, tx: 0, vx: 0 };
  const manta = W.manta(1.25); surface.add(manta.g); W.glow(manta.g, 0x4fd8ff, 8, 0, -0.3, 0, 0.3);
  const rays = [W.manta(1.05), W.manta(0.8)]; rays.forEach((m) => { reef.add(m.g); m.g.visible = false; });
  const course = group(surface), placed = group(reef);

  /* ---------- screen furniture ---------- */
  const el = (cls, html = "", tag = "div") => { const d = document.createElement(tag); d.className = cls; d.innerHTML = html; G.stage.append(d); return d; };
  const top = el("rf-top"), where = el("rf-chip rf-where"), meter = el("rf-chip rf-meter"), pearls = el("rf-chip rf-pearls"); top.append(where, meter, pearls);
  const guide = el("rf-guide"), line = document.createElement("span"), hear = document.createElement("button"); hear.type = "button"; hear.className = "rf-hear"; hear.textContent = "\u{1F50A}"; guide.append(line, hear);
  const pop = el("rf-pop"), side = el("rf-side"), tagBox = el("rf-tags"), ringEl = el("rf-ring"), poster = el("rf-poster"), slider = el("rf-slider");
  const btn = (cls, text, label) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = text; b.setAttribute("aria-label", label || text); side.append(b); return b; };
  const bEye = btn("rf-eye", "\u{1F441}\uFE0F", "View"), bPause = btn("rf-pause", "⏸\uFE0F", "Pause"), bSpeed = btn("rf-speed", "");

  /* ---------- your own recorded voice, and the buoy notes ---------- */
  const clips = { en: {}, es: {} }, voice = new Audio(); let wanted = null;
  fetch("audio/captions.json").then((r) => r.json()).then((j) => { for (const l in j) for (const k in j[l]) clips[l][j[l][k]] = `audio/${l}-${k}.mp3`; if (wanted) say(wanted); }).catch(() => {});
  const duck = (on) => music.duck && music.duck(on);
  const hush = () => { wanted = null; voice.pause(); duck(false); };
  function say(fn) { hush(); if (!G.sfx.isOn() || !fn) return; wanted = fn; const src = clips[G.lang][fn()]; if (!src) return; voice.src = src; voice.play().then(() => duck(true)).catch(() => {}); }
  voice.onended = voice.onerror = () => duck(false);
  G.sfx.onChange((on) => !on && hush());
  let actx = null;
  function chime(k) {
    navigator.vibrate && navigator.vibrate(35); if (!G.sfx.isOn()) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume();
      [1, 2].forEach((h) => { const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime; o.frequency.value = NOTE[k].hz * h; o.type = "sine"; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22 / h, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + 0.7); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.75); }); } catch {}
  }

  /* ---------- the flow: every level is a little story that waits for you; leaving it simply drops it ---------- */
  let gen = 0, mode = "menu", hold = false, errors = 0, pearlCount = 0, clock = 0, rate = 1, speed = +localStorage.getItem("rf-speed") || 0, seat = 0;
  let waits = [], taps = [], tags = [], barFn = null, guideFn = null, cardFn = null, posterFn = null, camFix = null, leg = null;
  const until = (test) => { const g = gen; return new Promise((res) => waits.push({ g, test, res })); };
  const sleep = (sec) => { let t = 0; return until((dt) => (t += dt) >= sec); };
  function tell(fn, speak = true) { guideFn = fn; line.textContent = fn ? fn() : ""; guide.hidden = !fn; if (fn && speak) say(fn); }
  hear.onclick = () => guideFn && say(guideFn);
  let popT = 0; const shout = (text, cls = "") => { pop.textContent = text; pop.className = "rf-pop on " + cls; popT = 2; };
  function bar(fn) {
    barFn = fn; G.bar.innerHTML = ""; const items = fn ? fn() : [];
    for (const it of items) { const b = document.createElement("button"); b.type = "button"; b.className = "pk-btn" + (it.alt ? " alt" : "") + (it.glow ? " rf-glow" : ""); b.innerHTML = it.t; if (it.color) b.style.cssText = `background:${it.color};color:#10202c;min-width:60px;font-size:1.5rem`; if (it.aria) b.setAttribute("aria-label", it.aria); b.onclick = () => { G.sfx.play("click"); it.on(); }; G.bar.append(b); }
    G.bar.hidden = !items.length;
  }
  /* wait for one of these buttons */
  const choose = (fn) => { const g = gen; return new Promise((res) => bar(() => fn().map((it, i) => ({ ...it, on: () => { if (g !== gen) return; bar(null); res(i); } })))); };
  const next = (en, es) => choose(() => [{ t: en ? L(en, es) : L("Next", "Siguiente"), glow: true }]);
  function tag(pos, fn, cls = "") { const d = document.createElement("div"); d.className = "rf-tag " + cls; tagBox.append(d); const t = { d, pos, fn, set(f) { t.fn = f; d.textContent = f(); }, remove() { d.remove(); tags = tags.filter((q) => q !== t); } }; d.textContent = fn(); tags.push(t); return t; }
  const clearTags = () => tags.slice().forEach((t) => t.remove());
  const showPoster = (fn) => { posterFn = fn; poster.hidden = !fn; if (fn) poster.innerHTML = fn(); };

  function mission(i, textFn) {
    mode = "brief";
    const paint = () => { const c = el("rf-card", `<div class="rf-big">${ICON[i]}</div><h3>${textFn()}</h3><button type="button" class="pk-btn">${L("Play", "Jugar")}</button>`); return c; };
    let c; const g = gen; cardFn = () => { c && c.remove(); c = paint(); c.querySelector("button").onclick = () => { if (g !== gen) return; c.remove(); cardFn = null; hush(); G.sfx.play("whoosh"); mode = "go"; resolve(); }; };
    let resolve; const p = new Promise((r) => (resolve = r)); cardFn(); say(textFn); return p;
  }

  /* ---------- sailing: drag to steer, gather pearls of light ---------- */
  const clearCourse = () => { while (course.children.length) course.remove(course.children[0]); };
  function pearl(x, z, big) { const g = group(course, x, 0.9, z), o = add(g, "ball", W.M(0xfff3c0, { emissive: 0xffc21f }), big ? 0.3 : 0.22); o.castShadow = false; W.glow(g, 0xffd24a, big ? 2.4 : 1.6, 0, 0, 0, 0.6); return g; }
  /* sail `length` metres. items: things to catch, each { x, z, obj, got() , must } ; a missed "must" comes round again */
  function sail(length, { guideManta = false, items = [] } = {}) {
    const from = P.z, to = from - length; mode = "sail"; camFix = null;
    for (let i = 0, z = from - 16; z > to + 12; i++, z -= 5) { const x = Math.sin(i * 0.42) * 3.8; items.push({ x, z, obj: pearl(x, z), got: () => { pearlCount++; G.sfx.play("pickup"); } }); }
    for (const it of items) it.done = false;
    leg = { from, to, items, guideManta }; manta.g.visible = guideManta;
    return until(() => P.z <= to && !items.some((q) => q.must && !q.done)).then(() => { leg = null; mode = "go"; clearCourse(); manta.g.visible = false; });
  }
  function sailTick(dt, t) {
    P.tx = clamp(P.tx + ((key.ArrowRight || key.d ? 1 : 0) - (key.ArrowLeft || key.a ? 1 : 0)) * 9 * dt, -6.5, 6.5);
    P.z -= SPEEDS[speed][0] * dt;
    for (const it of leg.items) {
      it.obj.position.y = swell(it.x, it.z, t, W.rough) + 0.9; it.obj.rotation.y = t * 1.5;
      if (it.done || P.z > it.z) continue;
      if (Math.abs(P.x - it.x) < (it.must ? 2 : 1.4)) { it.done = true; it.obj.visible = false; it.got(); }
      else if (it.must) { it.z = P.z - 34; it.x = clamp(P.x + (it.x > P.x ? 2 : -2), -5, 5); it.obj.position.set(it.x, 0.9, it.z); leg.to = Math.min(leg.to, it.z - 6); shout(L("It's coming round again!", "¡Vuelve a pasar!")); }
      else it.done = true;
    }
  }

  /* ---------- the singing buoys ---------- */
  const buoys = NOTE.map((_, i) => W.buoy(i));
  function setBuoys(on) { buoys.forEach((b, i) => { b.g.visible = on; b.g.position.set(-4.2 + i * 2.8, 0, P.z - 10 - (i === 1 || i === 2 ? 1.6 : 0)); }); }
  const ring = (k) => { buoys[k].flash(); chime(k); };
  async function playSong(song) { tell(() => L("Watch and listen. The buoys sing a song.", "Mira y escucha. Las boyas cantan una canción."), false); bar(null); await sleep(0.7); for (const k of song) { ring(k); shout(NOTE[k].s, "n" + k); await sleep(0.85); } }
  /* returns how many notes were right before the first slip */
  function answer(song, { hint = false, replay = true } = {}) {
    let at = 0; const g = gen;
    return new Promise((res) => {
      const done = (n) => { taps = []; bar(null); res(n); };
      const press = (k) => { if (g !== gen || hold) return; ring(k); if (k !== song[at]) return done(at); at++; shout(`${at} / ${song.length}`); if (at === song.length) return done(at); if (hint) buoys[song[at]].flash(); };
      taps = buoys.map((b, k) => ({ obj: b.g, up: 1.8, r: 1.3, on: () => press(k) }));
      bar(() => [...NOTE.map((n, k) => ({ t: n.s, color: "#" + n.c.toString(16).padStart(6, "0"), aria: L("Buoy", "Boya") + " " + (k + 1), on: () => press(k) })), ...(replay ? [{ t: "↻", alt: true, aria: L("Hear it again", "Oírla otra vez"), on: () => done(-1) }] : [])]);
      if (hint) buoys[song[0]].flash();
    });
  }
  /* sing a song until the player has it: unlimited replays, and after two slips the next buoy blinks */
  async function learnSong(n) {
    const song = M.songOf(n); let slips = 0;
    for (;;) {
      await playSong(song); tell(() => L("Your turn! Tap the buoys in the same order.", "¡Tu turno! Toca las boyas en el mismo orden."), false);
      const got = await answer(song, { hint: slips >= 2 });
      if (got === n) break;
      if (got >= 0) { slips++; errors++; G.sfx.play("thud"); shout(L("Listen again!", "¡Escucha otra vez!"), "soft"); await sleep(0.8); }
    }
    G.sfx.play("levelup"); shout(L("Perfect!", "¡Perfecto!")); await sleep(0.9);
  }

  /* ---------- the reef ---------- */
  function goUnder() { W.dive(true); manta.g.visible = false; boat.g.visible = boat.wake.visible = false; camFix = { p: [REEF.x, -6.4, 9.5], l: [REEF.x, -9.6, -8] }; snap = true; G.sfx.play("splash"); }
  function goUp() { W.dive(false); boat.g.visible = boat.wake.visible = true; camFix = null; snap = true; G.sfx.play("splash"); }
  async function deliver(textFn) {
    goUnder(); placed.visible = true; const f = W.frame([-3, 3, -1, 2][level], [-2, -3, -6, -5][level]); placed.add(f); const y = f.position.y; f.position.y = -4;
    tell(textFn); await until((dt) => { f.position.y = Math.max(y, f.position.y - dt * 4); return f.position.y <= y; }); G.sfx.play("levelup"); shout(L("A new reef frame!", "¡Una estructura nueva!")); await next(); goUp();
  }

  function finish(i, textFn) {
    mode = "done"; const stars = errors <= 1 ? 3 : errors <= 3 ? 2 : 1; tell(null); bar(null); clearTags(); showPoster(null);
    say(textFn); G.win(i, stars, textFn(), start); paintTop();
  }

  /* ================= 1: follow the manta ================= */
  async function level1() {
    await mission(0, () => L("Follow the giant manta through the storm!", "¡Sigue a la manta gigante por la tormenta!"));
    tell(() => L("Drag left and right to steer. Scoop up the lights.", "Arrastra a los lados para dirigir. Recoge las luces."));
    await sail(130, { guideManta: true });
    if (!localStorage.getItem("rf-eyes")) { localStorage.setItem("rf-eyes", "1"); seat = 1; shout(L("Now through your own eyes. The eye button changes view.", "Ahora con tus propios ojos. El botón del ojo cambia la vista."), "soft"); }
    setBuoys(true); manta.g.visible = true;
    tell(() => L("These buoys sing the safe way home. Learn their song.", "Estas boyas cantan el camino seguro a casa. Aprende su canción."));
    await sleep(3.2);
    for (const n of [2, 3, 4]) await learnSong(n);
    setBuoys(false);
    await deliver(() => L("Your song guided the builders. They left a frame where new coral can grow.", "Tu canción guió a los constructores. Dejaron una estructura para que crezca coral nuevo."));
    finish(0, () => L("You followed the manta and remembered the song. Wonderful sailing!", "Seguiste a la manta y recordaste la canción. ¡Qué gran travesía!"));
  }

  /* ================= 2: the tricky sign ================= */
  const towers = [W.tower(0x4c7dd9), W.tower(0xff9a2e)];
  async function level2() {
    await mission(1, () => L("A seller says a new song is three times better. Is it true?", "Un vendedor dice que una canción nueva es tres veces mejor. ¿Será verdad?"));
    tell(() => L("Sail to the two towers in the harbour.", "Navega hasta las dos torres del puerto."));
    await sail(90);
    const z = P.z - 17, T = M.TOWERS; let k = 0;
    const paint = () => { const unit = lerp(1.7, 0.42, k), hidden = lerp(T.base, 0, k); towers.forEach((t, i) => { t.g.position.set(i ? 3 : -3, 0.2, z); t.set(i ? T.song : T.silent, hidden, unit); }); return { unit, hidden }; };
    towers.forEach((t) => (t.g.visible = true)); paint();
    camFix = { p: [0, 5.4, z + 19], l: [0, 3.4, z] };
    const at = (x) => new THREE.Vector3(x, 0.4, z + 2);
    const a = tag(at(-3), () => L("Old song", "Canción de siempre"), "low"), b = tag(at(3), () => L("NEW song", "Canción NUEVA"), "low new");
    showPoster(() => `<b>${L("3× BETTER!", "¡3 VECES MEJOR!")}</b><small>${L("the new song", "la canción nueva")}</small>`);
    tell(() => L("Each tower shows right turns. Drag down to pull the sea away and see all of them.", "Cada torre muestra giros acertados. Arrastra hacia abajo para bajar el mar y verlas enteras."));
    const g = gen; let pulled = 0;
    drag = (dx, dy) => { pulled = clamp(pulled + Math.max(0, dy) / (S.h * 0.4), 0, 1); };
    bar(() => [{ t: L("Pull the sea down ⬇", "Baja el mar ⬇"), glow: true, on: () => (pulled = clamp(pulled + 0.34, 0, 1)) }]);
    await until((dt) => { k = lerp(k, pulled, Math.min(1, dt * 5)); paint(); return g === gen && pulled >= 1 && k > 0.985; });
    drag = null; bar(null); G.sfx.play("levelup");
    a.set(() => L("Old song: 18 of 25", "De siempre: 18 de 25")); b.set(() => L("New song: 20 of 25", "Nueva: 20 de 25"));
    showPoster(() => `<b>${L("Only 2 more!", "¡Solo 2 más!")}</b><small>${L("20 is not 3 times 18", "20 no es 3 veces 18")}</small>`);
    tell(() => L("The bottoms were hidden! The new song is only a little better, not three times.", "¡Faltaba la parte de abajo! La canción nueva es solo un poco mejor, no tres veces."));
    await next("Sail between them", "Pasar entre ellas");
    clearTags(); showPoster(null); tell(() => L("Sail between the towers and collect the lights.", "Pasa entre las torres y recoge las luces."));
    await sail(60); towers.forEach((t) => (t.g.visible = false));
    await deliver(() => L("A clear chart helps the builders choose well. Another frame goes down.", "Un gráfico claro ayuda a elegir bien. Baja otra estructura."));
    finish(1, () => L("You found the hidden part of the picture. Always look for zero!", "Encontraste la parte escondida del dibujo. ¡Busca siempre el cero!"));
  }

  /* ================= 3 and 4: six little boats ================= */
  const COLOURS = [0xe8544e, 0xf2a93b, 0x9b6ee0, 0x3fae62, 0x3f8fe0, 0xe86fb0];
  const fleet = COLOURS.map((c) => { const b = W.boat(c, { foils: false }); b.g.scale.setScalar(0.55); b.g.visible = b.wake.visible = false; b.stack = []; return b; });
  let six = null;
  function setFleet(on, z = P.z - 15) {
    six = on ? { z } : null; boat.g.visible = boat.wake.visible = !on;
    fleet.forEach((b, i) => { b.g.visible = on; const x = -4.7 + i * 1.88; b.g.position.set(x, 0, z); if (!on) { b.stack.forEach((l) => surface.remove(l)); b.stack = []; } else { camFix = { p: [0, 5.6, z + 15.5], l: [0, 2.9, z] }; } });
  }
  const spot = (i, n) => new THREE.Vector3(fleet[i].g.position.x, 1.9 + n * 0.56, six.z);
  function lamps(i, n) { const b = fleet[i]; while (b.stack.length < n) { const l = W.lantern(surface); l.position.copy(spot(i, b.stack.length)); b.stack.push(l); } while (b.stack.length > n) surface.remove(b.stack.pop()); }
  const names = (values, extra = () => "") => { clearTags(); fleet.forEach((b, i) => tag(new THREE.Vector3(b.g.position.x, i % 2 ? -0.9 : 0.1, six.z + 2), () => `${M.SKIPPERS[i]} ${values()[i]}${extra(i)}`, "low")); };
  async function raise(values) { for (let n = 1; n <= Math.max(...values); n++) { values.forEach((v, i) => v >= n && lamps(i, n)); G.sfx.play("tick"); await sleep(0.22); } values.forEach((v, i) => lamps(i, v)); }
  async function sharing(values, textFn) {
    const s = values.slice(); fleet.forEach((_, i) => lamps(i, s[i])); names(() => s);
    const gap = tag(new THREE.Vector3(0, 7.4, six.z), () => L(`Gap: ${M.range(s)}`, `Diferencia: ${M.range(s)}`), "gap");
    tell(textFn);
    await new Promise((res) => {
      const g = gen;
      taps = fleet.map((b, i) => ({ obj: b.g, up: 3.5, r: 0.95, tall: true, on: () => {
        if (g !== gen) return; const to = M.share(s, i); if (to < 0) return shout(L("Tap a taller stack", "Toca una pila más alta"), "soft");
        G.sfx.play("pickup"); const l = b.stack.pop(), from = l.position.clone(), goal = spot(to, fleet[to].stack.length); fleet[to].stack.push(l);
        let u = 0; until((dt) => { u = Math.min(1, u + dt * 2.6); l.position.lerpVectors(from, goal, u); l.position.y += Math.sin(u * Math.PI) * 1.6; return u >= 1; });
        names(() => s); gap.set(() => L(`Gap: ${M.range(s)}`, `Diferencia: ${M.range(s)}`)); tags.includes(gap) || tags.push(gap), tagBox.append(gap.d);
        if (M.range(s) === 0) { taps = []; res(); }
      } }));
    });
    G.sfx.play("levelup"); clearTags(); names(() => s); shout(L(`Every boat: ${s[0]}`, `Cada barco: ${s[0]}`)); await sleep(1.6);
  }
  async function level3() {
    await mission(2, () => L("Six friends raced the song. Did it help every one of them?", "Seis amigos probaron la canción. ¿Les ayudó a todos?"));
    await sail(70); setFleet(true);
    let now = M.SILENT; names(() => now.map(() => ""));
    tell(() => L("First they raced with no song. Each lantern is one right turn.", "Primero navegaron sin canción. Cada farol es un giro acertado."));
    await raise(M.SILENT); names(() => M.SILENT);
    await next("Now with the song ♪", "Ahora con canción ♪");
    fleet.forEach((_, i) => lamps(i, M.SONG[i])); G.sfx.play("whoosh"); names(() => M.SONG, (i) => ` (${M.SILENT[i]}→${M.SONG[i]})`);
    showPoster(() => `<b>${L("IT HELPS EVERYONE!", "¡AYUDA A TODOS!")}</b>`);
    tell(() => L("The seller says it helps everyone. Tap a boat that proves that wrong.", "El vendedor dice que ayuda a todos. Toca un barco que demuestre que no."));
    await new Promise((res) => { const g = gen; taps = fleet.map((b, i) => ({ obj: b.g, up: 2.5, r: 0.95, tall: true, on: () => { if (g !== gen) return; if (M.SONG[i] > M.SILENT[i]) { errors++; G.sfx.play("thud"); return shout(L(`${M.SKIPPERS[i]} did better. Try another.`, `${M.SKIPPERS[i]} mejoró. Prueba otro.`), "soft"); } taps = []; G.sfx.play("levelup"); b.paint.emissive.setHex(0x886600); res(); } })); });
    showPoster(() => `<b><s>${L("EVERYONE", "A TODOS")}</s></b><small>${L("Cy did worse, Eli the same", "Cy empeoró, Eli igual")}</small>`);
    tell(() => L("You found one! Cy did worse with the song, and Eli did the same.", "¡Lo encontraste! Cy lo hizo peor con la canción y Eli igual."));
    await next(); showPoster(null); fleet.forEach((b) => b.paint.emissive.setHex(0));
    await sharing(M.SILENT, () => L("No song: share the lanterns fairly. Tap a tall pile until all match.", "Sin canción: reparte los faroles por igual. Toca una pila alta hasta que coincidan."));
    await next();
    await sharing(M.SONG, () => L("Now with the song. Share these lanterns fairly too.", "Ahora con canción. Reparte también estos faroles."));
    tell(() => L("Shared fairly, the song boats hold one more each. But not every skipper gained.", "Repartidos por igual, con canción hay uno más en cada barco. Pero no todos mejoraron."));
    await next();
    tell(() => L("Cy does better without the song. Choose how to help.", "A Cy le va mejor sin canción. Elige cómo ayudar."));
    const c = await choose(() => [{ t: L("\u{1F4A1} Lights for Cy", "\u{1F4A1} Luces para Cy") }, { t: L("\u{1F4A1}♪ Both for all", "\u{1F4A1}♪ Ambas para todos") }]);
    tell(c === 0 ? () => L("A light guide for Cy. Everyone sails their own best way.", "Una guía de luz para Cy. Cada cual navega a su manera.") : () => L("Lights and song together. Nobody is left in the dark.", "Luz y canción juntas. Nadie se queda a oscuras."));
    await next(); setFleet(false);
    await deliver(() => L("Every skipper can find the way now. The builders add another frame.", "Ya todos encuentran el camino. Los constructores añaden otra estructura."));
    finish(2, () => L("Something can help on average and still not help everyone.", "Algo puede ayudar de media y aun así no ayudar a todos."));
  }

  async function level4() {
    await mission(3, () => L("Was it really the song? Or did they just get better with practice?", "¿Fue de verdad la canción? ¿O solo mejoraron con la práctica?"));
    await sail(60); setBuoys(true);
    const song = M.songOf(5), score = [];
    for (let go = 0; go < 2; go++) {
      tell(go === 0 ? () => L("Try this new song once. No second chances this time.", "Prueba esta canción nueva una vez. Ahora sin repetir.") : () => L("The very same song again. See how far you get.", "La misma canción otra vez. A ver hasta dónde llegas."));
      await sleep(2.6); await playSong(song); tell(() => L("Your turn! Tap the buoys in the same order.", "¡Tu turno! Toca las boyas en el mismo orden."), false);
      score[go] = await answer(song, { replay: false }); shout(L(`${score[go]} of 5`, `${score[go]} de 5`)); await sleep(1.6);
    }
    setBuoys(false);
    showPoster(() => `<b>${L(`1st: ${score[0]} · 2nd: ${score[1]}`, `1.ª: ${score[0]} · 2.ª: ${score[1]}`)}</b><small>${L("same song", "misma canción")}</small>`);
    tell(score[1] > score[0] ? () => L("You did better the second time, with no new song. That is practice!", "La segunda vez te fue mejor, sin canción nueva. ¡Eso es la práctica!") : () => L("Often the second try is easier, just from practice.", "A menudo el segundo intento es más fácil, solo por practicar."));
    await next(); showPoster(null); setFleet(true);
    const pr = M.practice(), first = pr.map((r, i) => (M.SONG_FIRST[i] ? r.song : r.silent));
    names(() => first, (i) => (M.SONG_FIRST[i] ? " ♪" : ""));
    tell(() => L("Now a fair test: three boats try the song first, three try silence first.", "Ahora una prueba justa: tres barcos empiezan con canción y tres en silencio."));
    await raise(first); await next("Second race", "Segunda carrera");
    fleet.forEach((b, i) => { lamps(i, first[i] + 1); W.glow(b.stack[first[i]], 0x6dffb0, 1.8); }); G.sfx.play("levelup"); names(() => first.map((v) => v + 1), (i) => (M.SONG_FIRST[i] ? "" : " ♪"));
    showPoster(() => `<b>♪ 39 · \u{1F507} 39</b><small>${L("song total = silent total", "total con canción = en silencio")}</small>`);
    tell(() => L("Everyone gained one the second time, with or without the song. Same totals!", "Todos ganaron uno la segunda vez, con canción o sin ella. ¡Mismos totales!"));
    await next(); setFleet(false); showPoster(() => `<b>${L("HELPS EVERYONE!", "¡AYUDA A TODOS!")}</b><small>Ana · Bo · Dee · Fay</small>`);
    tell(() => L("The seller's poster shows only four friends. Catch the two missing bottles.", "El cartel del vendedor solo enseña a cuatro. Atrapa las dos botellas que faltan."));
    const found = [];
    const items = [2, 4].map((i, k) => { const x = k ? 3.5 : -3.5, z = P.z - 40 - k * 40, obj = W.bottle(); course.add(obj); obj.position.set(x, 0.5, z); return { x, z, obj, must: true, got: () => { found.push(i); G.sfx.play("levelup"); shout(`${M.SKIPPERS[i]}: ${M.SILENT[i]} → ${M.SONG[i]}`); } }; });
    await sail(120, { items });
    showPoster(() => `<b>${L("Helps 4 of 6", "Ayuda a 4 de 6")}</b><small>Cy 7 → 6 · Eli 8 → 8</small>`);
    tell(() => L("With all six, the sign must change: the song helped four skippers, not everyone.", "Con los seis, el cartel cambia: la canción ayudó a cuatro, no a todos."));
    await next(); showPoster(null);
    await deliver(() => L("An honest sign goes up in the harbour, and another frame goes down.", "Un cartel sincero sube en el puerto y baja otra estructura."));
    finish(3, () => L("Practice can look like magic. A fair test swaps who goes first.", "La práctica puede parecer magia. Una prueba justa cambia quién empieza."));
  }

  /* ================= 5: the rays return ================= */
  async function level5() {
    await mission(4, () => L("Sail to the broken reef and help bring it back to life.", "Navega hasta el arrecife roto y ayuda a devolverle la vida."));
    tell(() => L("Two ways there. Both work. Which do you like?", "Dos caminos. Los dos valen. ¿Cuál te gusta?"));
    const way = await choose(() => [{ t: L("⚡ Short: hard song", "⚡ Corto: canción difícil") }, { t: L("\u{1F334} Long: easy song", "\u{1F334} Largo: canción fácil") }]);
    if (way === 0) { await sail(50); setBuoys(true); await learnSong(5); setBuoys(false); await sail(40); }
    else { await sail(110); setBuoys(true); await learnSong(2); setBuoys(false); await sail(80); }
    goUnder(); W.recover(0); while (placed.children.length) placed.remove(placed.children[0]);
    tell(() => L("The reef is broken. Tap the sand to put down four frames.", "El arrecife está roto. Toca la arena para colocar cuatro estructuras."));
    let n = 0;
    await new Promise((res) => { const g = gen; floorTap = (p) => { if (g !== gen || n >= 4) return; placed.add(W.frame(clamp(p.x - REEF.x, -9, 9), clamp(p.z, -12, 2))); n++; G.sfx.play("splash"); shout(`${n} / 4`); if (n === 4) { floorTap = null; res(); } };
      bar(() => [{ t: L("Place one here", "Poner una aquí"), alt: true, on: () => floorTap && floorTap({ x: REEF.x - 6 + n * 4, z: -2 - (n % 2) * 4 }) }]); });
    bar(null); await sleep(0.8);
    const cross = async (textFn, count) => {
      tell(textFn); const g = gen; let seen = 0, spawned = 0, t = 0; const fish = [];
      const beam = add(reef, "cyl", new THREE.MeshBasicMaterial({ color: 0xfff1a0, transparent: true, opacity: 0.7, depthWrite: false }), 0.05, 9, 0.05, 0, -7.5, 0.5); beam.castShadow = false;
      const counter = tag(new THREE.Vector3(REEF.x, -5.6, 0.5), () => L("Count: 0", "Cuenta: 0"), "gap");
      bar(() => [{ t: L("\u{1F41F} +1 crossed!", "\u{1F41F} ¡+1 cruzó!"), glow: true, on: () => { seen++; chime(1); counter.set(() => L(`Count: ${seen}`, `Cuenta: ${seen}`)); } }]);
      await until((dt) => { t += dt; if (spawned < count && t > 0.6 + spawned * (11 / count)) { const f = group(reef, -8, -9.2 + (spawned % 3) * 1.1, 0.8), m = W.M(0xffd23f, { emissive: 0x6a4a00 }); add(f, "ball", m, 0.7, 0.42, 0.18); add(f, "cone", m, 0.36, 0.55, 0.08, -0.85, 0, 0).rotation.z = -Math.PI / 2; add(f, "ball", W.M(0x111111), 0.07, 0.07, 0.07, 0.42, 0.1, 0.18); fish.push(f); spawned++; }
        fish.forEach((f) => (f.position.x += dt * 3.4)); return g === gen && t > 15.5; });
      bar(null); fish.forEach((f) => (f.position.x = -99));
      tell(() => L("Watch it again in slow motion, or carry on.", "Míralo otra vez a cámara lenta, o sigue."));
      while ((await choose(() => [{ t: L("Next", "Siguiente"), glow: true }, { t: L("\u{1F422} Slow replay", "\u{1F422} Cámara lenta"), alt: true }])) === 1) { let u = 0; await until((dt) => { u += dt * 0.45; fish.forEach((f, i) => { const start = 0.6 + i * (11 / count); f.position.x = u > start ? -8 + (u - start) * 3.4 : -99; }); return u > 15.5; }); }
      fish.forEach((f) => reef.remove(f)); reef.remove(beam); counter.remove();
      showPoster(() => `<b>${L(`${M.perMinute(count, 15)} crossings a minute`, `${M.perMinute(count, 15)} cruces por minuto`)}</b><small>${L(`${count} in 15 seconds · you counted ${seen}`, `${count} en 15 segundos · contaste ${seen}`)}</small>`);
      if (Math.abs(seen - count) > 1) errors++;
    };
    await cross(() => L("Before: tap the button each time a fish crosses the golden line.", "Antes: toca el botón cada vez que un pez cruce la línea dorada."), 3);
    await next(); showPoster(null);
    tell(() => L("Now slide time forward and watch the reef wake up.", "Ahora mueve el tiempo y mira despertar el arrecife."));
    let years = 0; const g = gen;
    const range = document.createElement("input"); range.type = "range"; range.min = 0; range.max = 100; range.value = 0; range.setAttribute("aria-label", "years"); const lab = document.createElement("b");
    slider.innerHTML = ""; slider.append(lab, range); slider.hidden = false;
    const paintYears = () => (lab.textContent = L(`Year ${Math.round(years * 4)} (story time)`, `Año ${Math.round(years * 4)} (tiempo de cuento)`));
    range.oninput = () => { years = range.value / 100; W.recover(years); paintYears(); }; paintYears();
    let best = 0; await until(() => { best = Math.max(best, years); return g === gen && best > 0.98; });
    G.sfx.play("levelup"); rays.forEach((m) => (m.g.visible = true)); W.crab.visible = true; shout(L("The mantas are back!", "¡Vuelven las mantas!"));
    tell(() => L("Same rock arch, four years later. Slide back and forth to compare.", "El mismo arco de roca, cuatro años después. Desliza para comparar."));
    await next("Count the fish now", "Contar los peces ahora");
    slider.hidden = true; W.recover(1);
    await cross(() => L("After: count the fish crossing the golden line again.", "Después: vuelve a contar los peces que cruzan la línea dorada."), 9);
    tell(() => L("More fish cross now. To know the frames caused it, we would also watch a reef without them.", "Ahora cruzan más peces. Para saber si fue por las estructuras, miraríamos también un arrecife sin ellas."));
    await next(); showPoster(null); goUp(); W.weather(true); mode = "go";
    tell(() => L("The storm is over. Sail home into the golden evening!", "La tormenta terminó. ¡Vuelve a casa al atardecer dorado!"));
    await sail(130, { guideManta: true });
    bar(null); tell(null); const h = gen; unbox(G, THREE, () => h === gen && finish(4, () => L("The reef is singing with life again. You did that, skipper!", "El arrecife vuelve a cantar de vida. ¡Lo lograste, capitana o capitán!")));
  }

  /* ---------- levels and menu ---------- */
  const LEVELS = [level1, level2, level3, level4, level5];
  let level = 0, drag = null, floorTap = null, snap = true;
  const paintTop = () => { where.textContent = W.under ? L("Under the sea · the old reef", "Bajo el mar · el viejo arrecife") : L("You: skipper of the Kestrel", "Tú: al timón del Kestrel"); const done = [0, 1, 2, 3, 4].filter((i) => G.stars(i) > 0).length; meter.textContent = `${L("Reef", "Arrecife")} ${"\u25CF".repeat(done)}${"·".repeat(5 - done)}`; meter.setAttribute("aria-label", L(`Reef: ${done} of 5 voyages done`, `Arrecife: ${done} de 5 viajes`)); pearls.textContent = `✨ ${pearlCount}`; bSpeed.textContent = L(SPEEDS[speed][1], SPEEDS[speed][2]); bPause.setAttribute("aria-label", L("Pause", "Pausa")); bEye.setAttribute("aria-label", L("Change view", "Cambiar vista")); hear.setAttribute("aria-label", L("Read it to me", "Léemelo")); };
  function reset() {
    gen++; waits = []; taps = []; drag = floorTap = null; leg = null; camFix = null; hold = false; clearCourse(); clearTags(); showPoster(null); slider.hidden = true; hush(); tell(null); bar(null); G.closeScreen();
    G.stage.querySelectorAll(".rf-card").forEach((c) => c.remove()); cardFn = null; setBuoys(false); towers.forEach((t) => (t.g.visible = false)); setFleet(false); W.dive(false); W.weather(false); W.recover(0); W.crab.visible = false; rays.forEach((m) => (m.g.visible = false)); manta.g.visible = false; boat.g.visible = boat.wake.visible = true;
    while (placed.children.length) placed.remove(placed.children[0]); P.x = P.tx = P.z = 0; errors = 0; pearlCount = 0; snap = true; pop.className = "rf-pop";
  }
  function start(i) { reset(); level = i; top.hidden = side.hidden = false; paintTop(); LEVELS[i](); }
  function menu() {
    reset(); mode = "menu"; top.hidden = side.hidden = true; manta.g.visible = true;
    G.menu(start, { en: "Sail a storm, follow a giant manta and bring a reef back to life.", es: "Navega una tormenta, sigue a una manta gigante y devuelve la vida a un arrecife." });
  }

  /* ---------- pause, seats, speed, language ---------- */
  let pauseEl = null;
  function setPause(on) {
    if (on === hold || (on && mode === "menu")) return; hold = on; pauseEl && pauseEl.remove(); pauseEl = null;
    if (!on) return; hush();
    pauseEl = el("rf-card rf-paused", `<h3>${L("Paused", "En pausa")}</h3><button type="button" class="pk-btn">${L("Sail on", "Seguir")}</button> <button type="button" class="pk-btn alt">${L("Voyages", "Viajes")}</button>`);
    const [a, b] = pauseEl.querySelectorAll("button"); a.onclick = () => setPause(false); b.onclick = () => { setPause(false); menu(); };
  }
  bPause.onclick = () => setPause(true);
  bEye.onclick = () => { seat = (seat + 1) % 3; shout([L("Behind the boat", "Detrás del barco"), L("Skipper's eyes", "Ojos al timón"), L("From above", "Desde arriba")][seat], "soft"); };
  bSpeed.onclick = () => { speed = (speed + 1) % 3; localStorage.setItem("rf-speed", speed); paintTop(); };
  document.addEventListener("visibilitychange", () => document.hidden && setPause(true));
  G.onLang = () => { hush(); paintTop(); if (mode === "menu") return menu(); bar(barFn); tell(guideFn, false); showPoster(posterFn); tags.forEach((t) => (t.d.textContent = t.fn())); cardFn && cardFn(); if (hold) { setPause(false); setPause(true); } };

  /* ---------- touch and keys ---------- */
  let down = null; const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), v3 = new THREE.Vector3(), sand = new THREE.Plane(new THREE.Vector3(0, 1, 0), 11.6);
  S.el.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY, moved: 0 }; try { S.el.setPointerCapture(e.pointerId); } catch {} });
  S.el.addEventListener("pointermove", (e) => {
    if (!down || hold) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; down.x = e.clientX; down.y = e.clientY; down.moved += Math.abs(dx) + Math.abs(dy);
    if (drag) drag(dx, dy);
    if (mode === "sail") { P.tx = clamp(P.tx + (dx / S.w) * 18, -6.5, 6.5); const b = G.stage.getBoundingClientRect(); ringEl.style.display = "block"; ringEl.style.transform = `translate(${e.clientX - b.left - 30}px,${e.clientY - b.top - 30}px)`; }
  });
  const up = (e) => {
    ringEl.style.display = "none"; if (!down) return; const tap = down.moved < 14; down = null; if (!tap || hold) return;
    const b = S.el.getBoundingClientRect(); ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    if (floorTap) { const hit = ray.ray.intersectPlane(sand, v3); hit && floorTap(hit); return; }
    let best = null; for (const tp of taps) { tp.obj.getWorldPosition(v3); let d = 1e9; for (let h = 0; h <= (tp.tall ? 6 : 0); h++) d = Math.min(d, ray.ray.distanceToPoint(new THREE.Vector3(v3.x, v3.y + (tp.tall ? h : tp.up || 0), v3.z))); d = Math.min(d, ray.ray.distanceToPoint(v3)); if (d < tp.r && (!best || d < best.d)) best = { d, tp }; }
    best && best.tp.on();
  };
  S.el.addEventListener("pointerup", up); S.el.addEventListener("pointercancel", up);
  const key = keys({ p: () => setPause(!hold), " ": () => (G.stage.querySelector(".rf-card button") || G.bar.querySelector("button"))?.click() });

  /* ---------- one loop ---------- */
  const camPos = new THREE.Vector3(0, 5, 9), camLook = new THREE.Vector3(), goalPos = new THREE.Vector3(), goalLook = new THREE.Vector3();
  let paintT = 0;
  S.run((raw) => {
    if (hold || G.paused) return; const dt = Math.min(0.1, raw) * rate; clock += dt; const t = clock;
    if (mode === "menu") { P.z -= dt * 5; if (P.z < -300) P.z = 0; P.x = Math.sin(t * 0.3) * 3; }
    else if (leg) sailTick(dt, t);
    for (const w of waits.slice()) if (w.g !== gen) waits.splice(waits.indexOf(w), 1); else if (w.test(dt)) { waits.splice(waits.indexOf(w), 1); w.res(); }
    /* the boat rides the swell, lifts onto its foils and leaves a wake */
    const nx = mode === "menu" ? P.x : lerp(P.x, P.tx, 1 - Math.exp(-dt * 5)); P.vx = dt ? (nx - P.x) / dt : 0; P.x = nx;
    const fast = mode === "sail" || mode === "menu", y = swell(P.x, P.z, t, W.rough);
    boat.g.position.set(P.x, lerp(boat.g.position.y, y * 0.6 + (fast ? 0.75 : 0.05), 1 - Math.exp(-dt * 3)), P.z);
    boat.g.rotation.set(still ? 0 : Math.sin(t * 1.3) * 0.03 * W.rough, clamp(-P.vx * 0.035, -0.3, 0.3), still ? 0 : clamp(-P.vx * 0.05, -0.32, 0.32));
    boat.puffs.forEach((o, i) => { const k = (i / boat.puffs.length + t * 1.6) % 1, side2 = i % 2 ? 1 : -1; o.visible = fast; const wz = P.z + 2 + k * 4.5, fade = 1 - k; o.position.set(P.x + side2 * (0.45 + k * 1.3), swell(P.x, wz, t, W.rough) * 0.75 + 0.1, wz); o.scale.set((0.07 + k * 0.1) * (0.4 + fade), 0.025, (0.3 + k * 0.3) * (0.3 + fade)); });
    boat.halo.material.opacity = 0.5 + Math.sin(t * 3) * 0.2;
    if (six) fleet.forEach((b, i) => { b.g.position.y = swell(b.g.position.x, six.z, t + i, W.rough) * 0.25 + 0.1; });
    if (manta.g.visible) { manta.beat(t); const mz = P.z - 13; manta.g.position.set(Math.sin(t * 0.55) * 3, swell(0, mz, t, W.rough) * 0.5 + 2.4, mz); manta.g.rotation.set(0.55, -Math.cos(t * 0.55) * 0.25, Math.sin(t * 0.55) * 0.08); }
    rays.forEach((m, i) => { if (!m.g.visible) return; m.beat(t * 0.8 + i * 2); const a = t * 0.22 + i * 2.6; m.g.position.set(Math.cos(a) * 9, -5.5 - i * 1.6 + Math.sin(t * 0.6 + i) * 0.4, Math.sin(a) * 4 - 7); m.g.rotation.y = Math.atan2(Math.sin(a) * 9, -Math.cos(a) * 4); });
    buoys.forEach((b) => { if (!b.g.visible) return; b.tick(dt); b.g.position.y = swell(b.g.position.x, b.g.position.z, t, W.rough) * 0.35; });
    /* the camera: behind, through your eyes, or from above; fixed scenes frame themselves */
    if (camFix) { goalPos.set(...camFix.p); goalLook.set(...camFix.l); if (S.aspect > 1.2 && !W.under) goalPos.lerp(goalLook, 0.12); }
    else if (seat === 1) { goalPos.set(P.x, boat.g.position.y + 2.3, P.z + 0.75); goalLook.set(P.x, 0.15, P.z - 12); }
    else if (seat === 2) { goalPos.set(P.x * 0.7, 13, P.z + 7); goalLook.set(P.x * 0.8, 0, P.z - 8); }
    else { goalPos.set(P.x * 0.75, 4.6, P.z + 8.6); goalLook.set(P.x * 0.85, 1.5, P.z - 8); }
    boat.sailor.visible = !(seat === 1 && !camFix);
    const k = snap ? 1 : 1 - Math.exp(-dt * (leg ? 9 : 2.5)); snap = false; camPos.lerp(goalPos, k); camLook.lerp(goalLook, k); if (leg) { camPos.z = goalPos.z; camLook.z = goalLook.z; }
    camera.position.copy(camPos); camera.lookAt(camLook);
    W.update(dt, t, mode === "menu" || leg ? P : { x: camLook.x, z: camLook.z }, still);
    if (popT > 0 && (popT -= dt) <= 0) pop.className = "rf-pop";
    bSpeed.hidden = !leg; bEye.hidden = !!camFix;
    if ((paintT -= dt) <= 0 && mode !== "menu") { paintT = 0.3; paintTop(); }
    for (const tg of tags) { v3.copy(tg.pos).project(camera); const w = tg.d.offsetWidth, h = tg.d.offsetHeight; tg.d.style.display = v3.z < 1 ? "" : "none"; tg.d.style.transform = `translate(${Math.round(clamp((v3.x * 0.5 + 0.5) * S.w - w / 2, 2, S.w - w - 2))}px,${Math.round(clamp((-v3.y * 0.5 + 0.5) * S.h - h / 2, guide.hidden ? 40 : guide.offsetTop + guide.offsetHeight + 4, S.h - h - 4))}px)`; }
  });
  window.__rf = { S, P, W, start, menu, get mode() { return mode; }, get leg() { return leg; }, speed(v) { rate = v; }, taps: () => taps, floor: (p) => floorTap && floorTap(p) };
  menu();
}
