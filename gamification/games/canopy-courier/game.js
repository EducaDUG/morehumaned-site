/* Canopy Courier: you are Pip, a sugar glider with a little bean plant on your back. Fly to keep it happy.
   Sunshine makes it leafy and green, shade makes it stretch thin and pale, water stops it drooping, music changes nothing.
   sim.js holds the plant rules, world.js draws the forest, this file is the play. */
import { createGame } from "../../engine/pl-kit.js?v=8";
import { stage3d, keys } from "../../engine/pl-3d.js?v=2";
import { createMusic } from "../../engine/pl-music.js?v=5";
import * as M from "./sim.js?v=2";
import { forest, STATIONS } from "./world.js?v=10";

const G = createGame({ id: "canopy-courier", name: { en: "Canopy Courier", es: "Mensajero del Dosel" }, levels: 3 });
const L = (en, es) => (G.lang === "es" ? es : en), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;

/* every spoken sentence (recorded in Diego's voice with tools/record-voice.py) */
const SAY = {
  go0: () => L("Keep your plant happy! Fly into the sunshine.", "¡Cuida tu planta! Vuela hacia la luz del sol."),
  go1: () => L("Your plant is thirsty too. Catch water and stay in the sun.", "Tu planta también tiene sed. Atrapa agua y sigue al sol."),
  go2: () => L("Will music make your plant grow? Try it and watch.", "¿La música hará crecer tu planta? Pruébalo y mira."),
  sun: () => L("Look! Sunshine makes green leaves.", "¡Mira! La luz del sol hace hojas verdes."),
  shade: () => L("In the shade it grows tall, thin and pale.", "A la sombra crece alta, flaca y pálida."),
  dry: () => L("Your plant is drooping. Find some water!", "Tu planta se está marchitando. ¡Busca agua!"),
  note: () => L("Fun tune! But the plant did not change.", "¡Qué bonita música! Pero la planta no cambió."),
  end0: () => L("You did it! Plants use sunlight to make their own food.", "¡Lo lograste! Las plantas usan la luz para fabricar su alimento."),
  end1: () => L("Great gardening! A plant needs light and water to grow well.", "¡Buen cultivo! Una planta necesita luz y agua para crecer bien."),
  end2: () => L("The music was fun, but light and water made it grow.", "La música fue divertida, pero la luz y el agua la hicieron crecer."),
};
const LEVELS = [
  { name: () => L("Sunshine", "Sol"), icon: "☀️", key: "0", water: false, notes: false },
  { name: () => L("Sun and water", "Sol y agua"), icon: "☀️ 💧", key: "1", water: true, notes: false },
  { name: () => L("Music garden", "Jardín musical"), icon: "☀️ 💧 🎵", key: "2", water: true, notes: true },
];
const START = -6, END = STATIONS[1] + 14, SPEED = [9.5, 10.5, 11.5];

const S = await stage3d(G, { sky: 0x9fd8ee, fov: 56 });
if (S) boot();

function boot() {
  const { THREE, scene, camera } = S;
  const W = forest(S), { add, group, plant, stations } = W;
  const music = createMusic(G, { vol: 0.35 });
  addEventListener("pointerdown", () => music.start(), { once: true });

  const pip = W.glider(1.05, false), P = { x: 0, y: 12, z: 0, tx: 0 };
  const sprout = plant(pip.g, { cm: 4, leaves: 2, pot: 0xd9573c }); sprout.g.position.set(0, 0.22, 0.25); sprout.g.scale.setScalar(0.62);

  /* ---------- screen: two bars, the plant's mood, one big word ---------- */
  const el = (cls, html = "") => { const d = G.el(html, cls); G.stage.append(d); return d; };
  const hud = el("cp-hud"), pop = el("cp-pop"), pause = document.createElement("button");
  pause.type = "button"; pause.className = "cp-pause"; pause.textContent = "⏸"; G.stage.append(pause);
  const bars = (lv, p) => {
    const bar = (icon, v, c, label) => `<div class="cp-bar" role="img" aria-label="${label} ${Math.round(v * 100)}%"><i>${icon}</i><b><s style="width:${Math.round(v * 100)}%;background:${c}"></s></b></div>`;
    const mood = p.pale ? "🥀" : lv.water && p.water <= 0.3 ? "🥵" : "😄";
    hud.innerHTML = `<div class="cp-mood">${mood}<span>🍃 ${p.leaves}</span></div><div>${bar("☀️", p.sun, "#ffd23f", L("Sunlight", "Luz"))}${lv.water ? bar("💧", p.water, "#4fc3ff", L("Water", "Agua")) : ""}</div>`;
  };
  let popT = 0;
  const shout = (text, cls = "") => { pop.textContent = text; pop.className = "cp-pop on " + cls; popT = 2.4; };

  /* ---------- your own recorded voice ---------- */
  const clips = { en: {}, es: {} }, voice = new Audio(); let wanted = null;
  fetch("audio/captions.json").then((r) => r.json()).then((j) => { for (const l in j) for (const k in j[l]) clips[l][j[l][k]] = `audio/${l}-${k}.mp3`; if (wanted) say(wanted); }).catch(() => {});
  const hush = () => { wanted = null; voice.pause(); music.duck && music.duck(false); };
  function say(fn) {
    hush(); if (!G.sfx.isOn()) return; wanted = fn; const src = clips[G.lang][fn()]; if (!src) return;
    voice.src = src; voice.play().then(() => music.duck && music.duck(true)).catch(() => {});
  }
  voice.onended = voice.onerror = () => music.duck && music.duck(false);
  G.sfx.onChange((on) => !on && hush());

  /* ---------- what you fly through ---------- */
  const course = group(); let things = [], zones = [];
  const soft = (c, opacity, blend) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, blending: blend || THREE.NormalBlending });
  const mat = { sun: soft(0xffd23f, 0.3, THREE.AdditiveBlending), shade: soft(0x10203a, 0.5), water: W.M(0x3fb8ff, { emissive: 0x1a6fd0, emissiveIntensity: 0.8 }), note: W.M(0xff7ad0, { emissive: 0xb0308a, emissiveIntensity: 0.8 }) };
  const beam = new THREE.CylinderGeometry(2.2, 2.6, 16, 18, 1, true);
  function zone(kind, x, z) {
    const g = group(course, x, 0, z), col = add(g, beam, mat[kind], 1, 1, 1, 0, 13, 0); col.castShadow = false;
    if (kind === "sun") W.glow(g, 0xffe27a, 7, 0, 18.5, 0, 0.9);
    else for (const [dx, s] of [[-1.5, 1.3], [0, 1.8], [1.5, 1.3]]) add(g, "ball", W.M(0x56627a, { roughness: 1 }), s, s * 0.75, s, dx, 18, 0).castShadow = false;
    zones.push({ kind, x, z, g });
  }
  function thing(kind, x, z) {
    const g = group(course, x, 12.2, z);
    if (kind === "water") { add(g, "ball", mat.water, 0.34, 0.38, 0.34).castShadow = false; add(g, "cone", mat.water, 0.3, 0.45, 0.3, 0, 0.44, 0).castShadow = false; }
    else { add(g, "ball", mat.note, 0.3, 0.23, 0.16, -0.2, -0.3, 0); add(g, "box", mat.note, 0.09, 0.9, 0.09, 0.05, 0.1, 0); add(g, "box", mat.note, 0.4, 0.14, 0.09, 0.22, 0.5, 0); }
    W.glow(g, kind === "water" ? 0x6fd0ff : 0xff9ae0, 1.7, 0, 0, 0, 0.6);
    things.push({ kind, x, z, g, done: false });
  }
  function build(lv) {
    while (course.children.length) course.remove(course.children[0]); things = []; zones = [];
    const lanes = [-4.6, 0, 4.6]; let lane = 1;
    for (let i = 0, z = START - 22; z > END + 20; i++, z -= 19) {
      lane = i === 0 ? 1 : (lane + 1 + (i % 2)) % 3; zone("sun", lanes[lane], z);
      if (i > 0) zone("shade", lanes[(lane + 1) % 3], z - 3);
      if (lv.water && i % 2 === 0) for (let k = 0; k < 2; k++) thing("water", lanes[lane], z - 8 - k * 2.6);
      if (lv.notes && i % 2 === 1) for (let k = 0; k < 3; k++) thing("note", lanes[(lane + 2) % 3], z - 7 - k * 2.6);
    }
  }

  /* ---------- playing ---------- */
  let mode = "menu", level = 0, p = M.newPlant(), card = null, told = {}, hold = false;
  const paintSprout = () => { sprout.set(p.cm * 0.75, p.leaves, p.pale); };
  const once = (k, text, cls) => { shout(text, cls); if (!told[k]) { told[k] = true; say(SAY[k]); } };
  function reset(z) { Object.assign(P, { x: 0, y: 12, z, tx: 0 }); p = M.newPlant(); told = {}; popT = 0; pop.className = "cp-pop"; paintSprout(); }
  const sheet = (html) => { card && card.remove(); card = el("cc-card", html); return card; };
  const unsheet = () => { card && card.remove(); card = null; };
  function briefing() {
    const lv = LEVELS[level];
    sheet(`<div class="cp-big">${lv.icon}</div><h3>${SAY["go" + lv.key]()}</h3><div class="cp-hand" aria-hidden="true">👆</div><p>${L("Drag left and right", "Arrastra a los lados")}</p><button type="button" class="pk-btn">${L("Play", "Jugar")}</button>`);
    say(SAY["go" + lv.key]);
    card.querySelector("button").onclick = () => { unsheet(); hush(); G.sfx.play("whoosh"); mode = "fly"; };
  }
  function start(i) {
    level = i; mode = "brief"; hold = false; course.visible = true; G.closeScreen(); reset(START); build(LEVELS[i]); bars(LEVELS[i], p);
    hud.hidden = pause.hidden = false; stations.forEach((s, k) => { s.g.scale.setScalar(k === 1 ? 1 : 0.001); s.wake(false); });
    briefing();
  }
  function menu() {
    mode = "menu"; hold = false; unsheet(); hush(); reset(0); build({ water: false, notes: false }); course.visible = false; hud.hidden = pause.hidden = true;
    stations.forEach((s, k) => { s.g.scale.setScalar(1); s.wake(G.stars(k) > 0); });
    G.menu((i) => { course.visible = true; start(i); }, { en: "Fly with a little plant on your back and keep it happy.", es: "Vuela con una plantita a cuestas y cuídala." });
  }
  function finish() {
    mode = "done"; const lv = LEVELS[level], stars = M.starsFor(p); stations[1].wake(true); pop.className = "cp-pop";
    G.sfx.play("levelup"); setTimeout(() => { if (mode !== "done") return; hud.hidden = pause.hidden = true; say(SAY["end" + lv.key]); G.win(level, stars, `🍃 ${p.leaves} · ${SAY["end" + lv.key]()}`, (i) => { course.visible = true; start(i); }); }, 1400);
  }

  function setPause(on) {
    if (on && mode !== "fly") return; if (!on && !hold) return;
    hold = on; if (!on) return unsheet();
    hush(); sheet(`<h3>${L("Paused", "En pausa")}</h3><button type="button" class="pk-btn">${L("Fly on", "Seguir")}</button> <button type="button" class="pk-btn alt">${L("Levels", "Niveles")}</button>`);
    const [a, b] = card.querySelectorAll("button"); a.onclick = () => setPause(false); b.onclick = menu;
  }
  pause.onclick = () => setPause(true);
  document.addEventListener("visibilitychange", () => document.hidden && setPause(true));
  G.onLang = () => { hush(); if (mode === "menu") return menu(); bars(LEVELS[level], p); if (mode === "brief") briefing(); else if (hold) { hold = false; setPause(true); } };

  /* drag anywhere, or arrow keys */
  let drag = null;
  S.el.addEventListener("pointerdown", (e) => { drag = e.clientX; });
  S.el.addEventListener("pointermove", (e) => { if (drag === null || mode !== "fly" || hold) return; P.tx = clamp(P.tx + ((e.clientX - drag) / S.w) * 17, -6, 6); drag = e.clientX; });
  addEventListener("pointerup", () => (drag = null)); addEventListener("pointercancel", () => (drag = null));
  const key = keys({ p: () => setPause(!hold), " ": () => card && card.querySelector("button").click() });

  let paintT = 0, clock = 0, rate = 1;
  S.run((raw) => {
    if (hold || G.paused) return; const dt = Math.min(0.1, raw) * rate; clock += dt; const t = clock, lv = LEVELS[level];
    if (mode === "menu") { P.z -= dt * 4; if (P.z < -150) P.z = 0; P.x = Math.sin(t * 0.4) * 4; }
    else if (mode === "fly") {
      P.tx = clamp(P.tx + ((key.ArrowRight || key.d ? 1 : 0) - (key.ArrowLeft || key.a ? 1 : 0)) * 11 * dt, -6, 6);
      P.z -= SPEED[level] * dt;
      const inside = zones.find((z) => Math.abs(P.z - z.z) < 5 && Math.abs(P.x - z.x) < 2.6)?.kind || "";
      const grew = M.care(p, inside, dt, lv.water);
      if (grew) { paintSprout(); if (p.pale) once("shade", L("Too dark! Stretching…", "¡Muy oscuro! Se estira…"), "bad"); else if (inside === "sun") once("sun", L("Sunshine! New leaf 🍃", "¡Sol! Hoja nueva 🍃")); }
      if (lv.water && p.water <= 0.3 && popT <= 0) once("dry", L("Thirsty! 💧", "¡Sed! 💧"), "bad");
      for (const q of things) {
        if (q.done || P.z > q.z) continue; q.done = true; if (Math.abs(P.x - q.x) > 1.5) continue; q.g.visible = false;
        if (q.kind === "water") { p.water = Math.min(1, p.water + 0.2); G.sfx.play("splash"); shout(L("Water! 💧", "¡Agua! 💧")); }
        else { G.sfx.play("pickup"); once("note", L("Nice tune… same plant", "Bonita música… igual planta"), "note"); }
      }
      if ((paintT -= dt) <= 0) { paintT = 0.15; bars(lv, p); }
      if (P.z <= END) finish();
    }
    const nx = lerp(P.x, mode === "menu" ? P.x : P.tx, 1 - Math.exp(-dt * 7)), vx = dt ? (nx - P.x) / dt : 0; P.x = nx;
    pip.g.position.set(P.x, P.y + Math.sin(t * 2) * 0.15, P.z); pip.pose(t, { bank: clamp(-vx * 0.06, -0.5, 0.5), spread: 1 });
    sprout.g.rotation.z = lerp(sprout.g.rotation.z, lv.water && p.water <= 0.3 ? 0.75 : -vx * 0.02, 0.1); /* droops when dry */
    for (const q of things) q.g.rotation.y = t * 2.5 + q.z;
    if (popT > 0 && (popT -= dt) <= 0) pop.className = "cp-pop";
    camera.position.set(P.x * 0.72, 15.6, P.z + 6.8); camera.lookAt(P.x * 0.86, 12.6, P.z - 8);
    W.update(dt, t, P.z, camera);
  });
  window.__cc = { P, start, get p() { return p; }, get mode() { return mode; }, speed(v) { rate = v; }, zones: () => zones, things: () => things };
  menu();
}
