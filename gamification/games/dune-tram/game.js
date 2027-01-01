/* Dune Tram: drive a beetle's brass tram through a red canyon. Swipe to change track, pull down to brake, sweep up to
   raise the shade sail. Bring a desert town back by balancing water, shade, light and stored sugar. */
import { createGame } from "../../engine/pl-kit.js?v=8";
import { stage3d, keys } from "../../engine/pl-3d.js?v=2";
import { createMusic } from "../../engine/pl-music.js?v=5";
import { unbox } from "../../engine/pl-mystery.js?v=1";
import * as M from "./sim.js?v=1";
import { world } from "./world.js?v=2";

const G = createGame({ id: "dune-tram", name: { en: "Dune Tram", es: "Tranvía de las dunas" }, levels: 6 });
const L = (en, es) => (G.lang === "es" ? es : en), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ICON = ["\u{1F4A7}", "\u{1F343}", "⛱️", "\u{1F4A1}", "\u{1F319}", "\u{1F338}"];
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };

const S = await stage3d(G, { sky: 0xf0c090, fov: 50 });
if (S) boot();

function boot() {
  const { THREE, camera } = S, W = world(S, { shadows: !matchMedia("(max-width: 340px)").matches });
  const music = createMusic(G, { vol: 0.3 });
  addEventListener("pointerdown", () => music.start(), { once: true });
  const tram = W.tram(), P = { x: 0, y: 0, z: 0, ln: 0, speed: 0 };
  const L3 = M.LANE;

  /* ---------- screen furniture ---------- */
  const el = (cls, html = "", tag = "div") => { const d = document.createElement(tag); d.className = cls; d.innerHTML = html; G.stage.append(d); return d; };
  const top = el("dt-top"), where = el("dt-chip dt-where"), meter = el("dt-chip"), count = el("dt-chip"); top.append(where, meter, count);
  const guide = el("dt-guide"), line = document.createElement("span"), hear = document.createElement("button"); hear.type = "button"; hear.className = "dt-hear"; hear.textContent = "\u{1F50A}"; guide.append(line, hear);
  const pop = el("dt-pop"), tagBox = el("dt-tags"), side = el("dt-side"), panel = el("dt-panel"); panel.hidden = true;
  const next = el("dt-next"); next.hidden = true;
  const bPause = document.createElement("button"); bPause.type = "button"; bPause.textContent = "⏸\uFE0F"; side.append(bPause);
  const pad = el("dt-pad"); pad.hidden = true;
  const mk = (cls, text) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = text; pad.append(b); return b; };
  const bLeft = mk("dt-arrow", "◀"), bBrake = mk("dt-brake", ""), bRight = mk("dt-arrow", "▶");

  /* ---------- recorded voice and little notes ---------- */
  const clips = { en: {}, es: {} }, voice = new Audio(); let wanted = null;
  fetch("audio/captions.json").then((r) => r.json()).then((j) => { for (const l in j) for (const k in j[l]) clips[l][j[l][k]] = `audio/${l}-${k}.mp3`; if (wanted) say(wanted); }).catch(() => {});
  const duck = (on) => music.duck && music.duck(on);
  const hush = () => { wanted = null; voice.pause(); duck(false); };
  function say(fn) { hush(); if (!G.sfx.isOn() || !fn) return; wanted = fn; const src = clips[G.lang][fn()]; if (!src) return; voice.src = src; voice.play().then(() => duck(true)).catch(() => {}); }
  voice.onended = voice.onerror = () => duck(false);
  G.sfx.onChange((on) => !on && hush());
  let actx = null;
  function pluck(hz, at = 0, vol = 0.13, type = "triangle") {
    if (!G.sfx.isOn()) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + at; o.type = type; o.frequency.value = hz; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.7); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.75); } catch {}
  }
  const SCALE = [294, 330, 370, 440, 494, 587, 659];
  const chord = () => [294, 370, 440, 587].forEach((h, i) => pluck(h, i * 0.08));
  const clack = () => { pluck(120, 0, 0.07, "square"); pluck(96, 0.09, 0.05, "square"); };
  const buzz = (ms) => navigator.vibrate && navigator.vibrate(ms);

  /* ---------- the flow ---------- */
  let gen = 0, mode = "menu", hold = false, clock = 0, rate = 1, slips = 0, popT = 0, note = 0;
  let waits = [], tags = [], guideFn = null, cardFn = null, panelFn = null, leg = null, camFix = null, snap = true, braking = false, shade = 0, countFn = () => "", whereFn = null, layer = false;
  const until = (test) => { const g = gen; return new Promise((res) => waits.push({ g, test, res })); };
  const sleep = (sec) => { let t = 0; return until((dt) => (t += dt) >= sec); };
  const place = () => { panel.style.top = panel.classList.contains("top") && innerHeight > 500 && !guide.hidden ? `${guide.offsetTop + guide.offsetHeight + 6}px` : ""; };
  function tell(fn, speak = true) { guideFn = fn; line.textContent = fn ? fn() : ""; guide.hidden = !fn; place(); if (fn && speak) say(fn); }
  hear.onclick = () => guideFn && say(guideFn);
  const shout = (text) => { pop.textContent = text; pop.className = "dt-pop on"; popT = 1.8; };
  const paintTop = () => {
    where.textContent = whereFn ? whereFn() : L("Red canyon", "Cañón rojo"); const done = [0, 1, 2, 3, 4, 5].filter((i) => G.stars(i) > 0).length;
    meter.textContent = `${L("Town", "Pueblo")} ${"●".repeat(done)}${"·".repeat(6 - done)}`; meter.setAttribute("aria-label", L(`${done} of 6 rides done`, `${done} de 6 viajes hechos`));
    count.textContent = countFn() || ""; count.hidden = !count.textContent; const under = `${top.offsetTop + top.offsetHeight + 4}px`; if (!top.hidden && guide.style.top !== under) { guide.style.top = under; place(); } bPause.setAttribute("aria-label", L("Pause", "Pausa")); hear.setAttribute("aria-label", L("Read it to me", "Léemelo"));
    bBrake.textContent = L("Brake", "Frena"); bLeft.setAttribute("aria-label", L("Track to the left", "Vía de la izquierda")); bRight.setAttribute("aria-label", L("Track to the right", "Vía de la derecha"));
  };
  const usePad = (on, lanes = [-1, 0, 1]) => { pad.hidden = !on; P.lanes = lanes; braking = false; bBrake.classList.remove("on"); };
  function steer(d) {
    if (hold || mode !== "drive") return; const ls = P.lanes, i = ls.reduce((b, l, k) => (Math.abs(l - P.ln) < Math.abs(ls[b] - P.ln) ? k : b), 0), to = ls[clamp(i + (ls[i] === P.ln || Math.sign(ls[i] - P.ln) !== d ? d : 0), 0, ls.length - 1)];
    if (to !== P.ln) { P.ln = to; clack(); buzz(10); }
  }
  const brake = (on) => { if (hold || pad.hidden) on = false; if (on === braking) return; braking = on; bBrake.classList.toggle("on", on); if (on) pluck(90, 0, 0.08, "sawtooth"); };
  bLeft.onclick = () => steer(-1); bRight.onclick = () => steer(1);
  bBrake.addEventListener("pointerdown", (e) => { e.preventDefault(); bBrake.setPointerCapture(e.pointerId); brake(true); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => bBrake.addEventListener(n, () => brake(false)));
  bBrake.addEventListener("contextmenu", (e) => e.preventDefault());

  const tag = (x, y, z, fn) => { const d = document.createElement("div"); d.className = "dt-tag"; d.textContent = fn(); tagBox.append(d); const t = { d, pos: new THREE.Vector3(x, y, z), fn }; tags.push(t); return t; };
  const clearTags = () => { tags.forEach((t) => t.d.remove()); tags = []; };
  function sheet(draw) { panelFn = draw; if (!draw) { panel.hidden = true; panel.innerHTML = ""; panel.classList.remove("top"); return; } const [html, on = {}] = draw(); panel.innerHTML = html; panel.hidden = false; panel.querySelectorAll("[data-a]").forEach((b) => { const fn = on[b.dataset.a]; if (fn) b[b.tagName === "INPUT" ? "oninput" : "onclick"] = () => fn(b); }); }
  const repaint = () => panelFn && sheet(panelFn);
  const btn = (a, text, o = "") => `<button type="button" class="pk-btn ${o}" data-a="${a}">${text}</button>`;
  const slider = (label, value, max = 100) => `<label class="dt-slide"><span>${label}</span><input type="range" min="0" max="${max}" value="${value}" data-a="s" aria-label="${label}"></label>`;
  const bar = (label, k, text, warn = false) => `<div class="dt-meter${warn ? " warn" : ""}"><span>${label}</span><i><b style="width:${Math.round(clamp(k, 0, 1) * 100)}%"></b></i><em>${text}</em></div>`;
  const choose = (opts, extra = "") => new Promise((res) => { const g = gen; sheet(() => [`${extra && extra()}<div class="dt-row">${opts.map(([, fn], i) => btn("c" + i, fn(), i ? "alt" : "")).join("")}</div>`, Object.fromEntries(opts.map(([v], i) => ["c" + i, () => { if (g !== gen) return; sheet(null); chord(); res(v); }]))]); });

  function mission(i, textFn) {
    mode = "brief"; usePad(false); const g = gen;
    return new Promise((resolve) => { let c; cardFn = () => { c && c.remove(); c = el("dt-card", `<div class="dt-big">${ICON[i]}</div><h3>${textFn()}</h3><button type="button" class="pk-btn">${L("Drive", "Arranca")}</button>`); c.querySelector("button").onclick = () => { if (g !== gen) return; c.remove(); cardFn = null; hush(); chord(); mode = "go"; resolve(); }; }; cardFn(); say(textFn); });
  }

  /* ---------- driving: forward on its own. item: { z, ln, obj, must, got() }. A missed "must" comes round on the slow lane ---------- */
  function drive(length, items = [], o = {}) {
    const to = P.z - length; mode = "drive"; camFix = null; items.forEach((i) => (i.done = false));
    leg = { to, items, ...o }; usePad(true, o.lanes); paintTop();
    return until(() => P.z <= leg.to && !items.some((q) => q.must && !q.done)).then(() => { leg = null; mode = "go"; P.speed = 0; usePad(false); });
  }
  const ding = () => { pluck(SCALE[note++ % 7]); pluck(SCALE[(note + 2) % 7], 0.08); buzz(15); tram.lizard.hic(clock); paintTop(); };
  function driveTick(dt) {
    const slow = braking || key.ArrowDown || key.s;
    P.speed += ((slow ? 2 : 8.5) - P.speed) * Math.min(1, dt * 3); P.z -= P.speed * dt;
    for (const it of leg.items) {
      if (it.done || P.z > it.z) continue;
      if (it.ln === null || (it.ln === P.ln && Math.abs(P.x - it.ln * L3) < 1.3)) { it.done = true; if (it.hide) it.obj.visible = false; it.got && it.got(); }
      else if (it.must) { it.z = P.z - 24; if (it.obj) it.obj.position.z = it.z; leg.to = Math.min(leg.to, it.z - 5); slips++; shout(L("Slow lane! Round again", "¡Vía lenta! Otra vuelta")); pluck(196); }
      else it.done = true;
    }
    leg.tick && leg.tick(dt);
  }
  const stars = () => (slips === 0 ? 3 : slips <= 2 ? 2 : 1);
  async function finish(i, textFn) {
    mode = "landing"; usePad(false); sheet(null); clearTags(); tell(null); tram.lizard.hic(clock); chord(); shout(L("Hic! Confetti!", "¡Hip! ¡Confeti!")); await sleep(1.5);
    mode = "done"; say(textFn); G.win(i, stars(), textFn(), start); paintTop();
  }
  const enter = (z0 = 30, z1 = -200, xs = [0], mood = "sunrise", opts) => { W.clear(); clearTags(); W.mood(mood, true); Object.assign(P, { x: 0, y: 0, z: 0, ln: 0, speed: 0, lanes: [-1, 0, 1] }); camFix = null; shade = 0; snap = true; tram.g.scale.setScalar(1); tram.tank(0.7); W.canyon(z0, z1, opts); xs.length && W.track(z0, z1, xs); };
  const three = [-L3, 0, L3];
  const view = (p, l, half = 0) => (camFix = { p, l, half });

  /* ================= 1: roots and the climb ================= */
  async function level1() {
    enter(30, -190, three); W.roots(10, -150);
    await mission(0, () => L("The town's garden is dry. Drive along the roots and fill the tank with water and minerals.", "El jardín del pueblo está seco. Conduce junto a las raíces y llena el depósito de agua y minerales."));
    let water = 0, mins = 0; tram.tank(0.05);
    countFn = () => `\u{1F4A7} ${water} ${L("of", "de")} 6 · ◆ ${mins} ${L("of", "de")} 2`;
    tell(() => L("Swipe left or right to change track. Pick up every drop and crystal.", "Desliza a izquierda o derecha para cambiar de vía. Recoge cada gota y cristal."));
    const items = []; [0, -1, 1, 0, 1, -1].forEach((ln, i) => { const z = -18 - i * 13 - (i > 2 ? 13 : 0); items.push({ z, ln, must: true, hide: true, obj: W.drop(ln * L3, 1.1, z), got: () => { water++; tram.tank(water / 6); ding(); } }); });
    [[1, -57, () => L("Nitrogen: a mineral for building proteins", "Nitrógeno: un mineral para hacer proteínas"), 0xb86aff, -1], [0, -109, () => L("Magnesium: a mineral inside chlorophyll", "Magnesio: un mineral de la clorofila"), 0x5aff9a, 1]].forEach(([, z, fn, col, ln]) => { items.push({ z, ln, must: true, hide: true, obj: W.mineral(ln * L3, 1.1, z, col), got: () => { mins++; ding(); } }); tag(ln * L3, 2.8, z, fn); });
    tag(-4, 2, -34, () => L("Root hairs take in water", "Los pelos de la raíz absorben agua"));
    await drive(124, items); countFn = () => "";

    enter(20, -30, []); W.track(20, -8, [0]); const pipe = W.xylem(-16);
    tram.g.scale.setScalar(0.9); P.z = -6; tag(2.4, 5, -16, () => L("Xylem: the water pipe of a plant", "Xilema: la tubería de agua de la planta"));
    await sleep(0.1); mode = "go"; view([0, 6, 2], [0, 3.4, -16], 5);
    let open = 0, h = 0, roll = 0; const draw = () => [`${slider(L("Leaf pores at the top", "Poros de las hojas, arriba"), Math.round(open * 100))}${bar(L("Climb", "Subida"), h, `${Math.round(h * 100)}%`)}`, { s: (i) => { open = i.value / 100; } }];
    tell(() => L("Slide to open the leaf pores at the top. Water leaving the leaves pulls more water up.", "Desliza para abrir los poros de las hojas. El agua que sale de las hojas tira de más agua hacia arriba."));
    await until((dt) => { roll = Math.min(1, roll + dt * 0.8); P.z = lerp(-6, -14.6, roll); h = Math.min(1, h + open * dt * 0.16 * (roll >= 1 ? 1 : 0)); P.y = h * 21; pipe.userData.set(Math.max(0.5, h * 22 + 1), open); tram.tank(1); if (h > 0.02) { view([0, P.y + 5.5, 1.5], [0, P.y + 1.2, -14.6], 4.5); if (h > 0.3) clearTags(); } const b = panel.querySelector(".dt-meter b"); if (b) { b.style.width = `${h * 100}%`; panel.querySelector(".dt-meter em").textContent = `${Math.round(h * 100)}%`; } if (panel.hidden && roll >= 1) sheet(draw); return h >= 1; });
    sheet(null); await sleep(0.6);
    finish(0, () => L("Water climbs the xylem because evaporation from the leaves helps pull it up. No pump needed.", "El agua sube por el xilema porque la evaporación en las hojas ayuda a tirar de ella. No hace falta bomba."));
  }

  /* ================= 2: the pore gate ================= */
  async function level2() {
    enter(30, -40, [], "sunrise"); W.track(20, -4, [0]); const pore = W.stoma(-12);
    await mission(1, () => L("This leaf needs carbon dioxide to build new leaf. But an open pore also lets water out.", "Esta hoja necesita dióxido de carbono para crecer. Pero un poro abierto también deja salir agua."));
    P.z = 1; view([0, 6, 11], [0, 3.6, -11], 4.6);
    const s = M.leaf(); let open = 0, dry = false, tick = 0;
    tag(-3.4, 2, -11, () => L("Guard cells", "Células oclusivas")); tag(3.6, 2, -9, () => L("Red and grey: carbon dioxide", "Rojo y gris: dióxido de carbono"));
    tell(() => L("Open the gate. Grow five new leaf panels without emptying the water tank.", "Abre la puerta. Haz crecer cinco paneles de hoja sin vaciar el depósito de agua."));
    const draw = () => [`${slider(L("Pore opening", "Apertura del poro"), Math.round(open * 100))}${bar(L("Water tank", "Depósito"), s.water / 8, `${s.water.toFixed(1)} L`, s.water < 1.5)}${bar("CO₂", s.co2 / 3, s.co2.toFixed(1))}${bar(L("New leaf", "Hoja nueva"), s.panels / 5, `${Math.min(5, s.panels)} ${L("of", "de")} 5`)}<p class="dt-note">☀️ ${L("Light on. Numbers are illustrative.", "Hay luz. Números ilustrativos.")}</p>`, { s: (i) => { open = i.value / 100; } }];
    sheet(draw); let had = 0;
    await until((dt) => {
      const real = M.pores(s, open, true, dt); pore.userData.open(real); pore.userData.panels(s.panels); tram.tank(s.water / 8);
      if (s.panels > had) { had = s.panels; ding(); }
      if (s.water <= 0.5 && !dry) { dry = true; slips++; shout(L("Too thirsty! Close a little", "¡Muy seca! Cierra un poco")); say(() => L("The leaf is running dry. Close the pore a little and let the roots catch up.", "La hoja se está secando. Cierra un poco el poro y deja que las raíces repongan agua.")); }
      if (s.water > 2.5) dry = false;
      if ((tick += dt) > 0.2) { tick = 0; const ms = panel.querySelectorAll(".dt-meter"); const put = (n, k, t, w) => { ms[n].querySelector("b").style.width = `${clamp(k, 0, 1) * 100}%`; ms[n].querySelector("em").textContent = t; ms[n].classList.toggle("warn", !!w); }; if (ms.length) { put(0, s.water / 8, `${s.water.toFixed(1)} L`, s.water < 1.5); put(1, s.co2 / 3, s.co2.toFixed(1)); put(2, s.panels / 5, `${Math.min(5, s.panels)} ${L("of", "de")} 5`); } }
      return s.panels >= 5;
    });
    sheet(null); await sleep(0.8);
    finish(1, () => L("Open pores let carbon dioxide in and water vapour out. A plant has to balance both.", "Los poros abiertos dejan entrar dióxido de carbono y salir vapor de agua. La planta tiene que equilibrar las dos cosas."));
  }

  /* ================= 3: midday ================= */
  async function level3() {
    enter(30, -30, [0], "noon"); W.track(-28, -90, [-L3, L3]);
    await mission(2, () => L("Midday. The crops are growing under a fierce sun. Choose your line, then use the shade sail wisely.", "Mediodía. Los cultivos crecen bajo un sol muy fuerte. Elige tu vía y usa bien la vela de sombra."));
    tell(() => L("A junction! Swipe left for the shaded valley, or right for the sunny ridge.", "¡Un cruce! Desliza a la izquierda para el valle con sombra o a la derecha para la loma soleada."));
    tag(-3.2, 2.6, -26, () => L("← Shaded valley", "← Valle con sombra")); tag(3.2, 2.6, -26, () => L("Sunny ridge →", "Loma soleada →"));
    let route = "";
    for (;;) { await drive(P.z + 28, [], { lanes: [-1, 0, 1] }); if (P.ln) break; P.z = 0; snap = true; slips++; shout(L("Pick left or right", "Elige izquierda o derecha")); }
    route = P.ln < 0 ? "valley" : "ridge"; store("dt-route", route); clearTags();
    enter(30, -50, [0], route === "ridge" ? "noon" : "golden"); const beds = [W.bed(-3.4, -8), W.bed(3.4, -8)]; if (route === "valley") W.pool(-7, -10, 4, 18);
    whereFn = () => (route === "ridge" ? L("Sunny ridge", "Loma soleada") : L("Shaded valley", "Valle con sombra"));
    view([0, 7.5, 9], [0, 0.8, -6], 4.8);
    let k = 0, lost = 0, tick = 0;
    tell(() => L("Sweep up or slide to raise the shade sail. Keep this crop growing well until the beds are full.", "Desliza hacia arriba o mueve el control para subir la vela. Haz que este cultivo crezca bien hasta llenar los bancales."));
    const draw = () => { const v = M.midday(route, shade); return [`${slider(L("Shade sail", "Vela de sombra"), Math.round(shade * 100))}${bar(L("Light", "Luz"), v.light / 100, `${v.light}%`, v.light < 35)}${bar(L("Leaf temperature", "Temperatura de la hoja"), v.temp / 45, `${v.temp} °C`, v.temp > 33)}${bar(L("Water lost", "Agua perdida"), v.water / 2, `${v.water} L/h`, v.water > 1.2)}${bar(L("Growth speed", "Velocidad de crecimiento"), v.growth, `${Math.round(v.growth * 100)}%`)}${bar(L("Crop", "Cosecha"), k, `${Math.round(k * 100)}%`)}`, { s: (i) => { shade = i.value / 100; repaintMeters(); } }]; };
    const repaintMeters = () => { const v = M.midday(route, shade), ms = panel.querySelectorAll(".dt-meter"); if (!ms.length) return; const put = (n, x, t, w) => { ms[n].querySelector("b").style.width = `${clamp(x, 0, 1) * 100}%`; ms[n].querySelector("em").textContent = t; ms[n].classList.toggle("warn", !!w); }; put(0, v.light / 100, `${v.light}%`, v.light < 35); put(1, v.temp / 45, `${v.temp} °C`, v.temp > 33); put(2, v.water / 2, `${v.water} L/h`, v.water > 1.2); put(3, v.growth, `${Math.round(v.growth * 100)}%`); put(4, k, `${Math.round(k * 100)}%`); const s = panel.querySelector("input"); if (document.activeElement !== s) s.value = Math.round(shade * 100); };
    sheet(draw);
    await until((dt) => { const v = M.midday(route, shade); k = Math.min(1, k + v.growth * dt * 0.085); lost += v.water * dt; beds.forEach((b) => b.userData.grow(k, v.temp > 33)); tram.tank(0.9 - lost / 60); if ((tick += dt) > 0.15) { tick = 0; repaintMeters(); } return k >= 1; });
    sheet(null); ding(); await sleep(1);
    finish(2, route === "ridge" ? () => L("On the hot ridge, some shade cooled the leaves and saved water. Too much shade starved them of light.", "En la loma caliente, algo de sombra refrescó las hojas y ahorró agua. Demasiada sombra les quitó la luz.") : () => L("In the cool valley this crop did best with little shade. Different places and crops need different settings.", "En el valle fresco este cultivo creció mejor con poca sombra. Cada lugar y cada cultivo necesita un ajuste distinto."));
  }

  /* ================= 4: the lamp tunnel, one thing changed at a time ================= */
  async function level4() {
    enter(30, -50, [0], "night"); const tun = W.tunnel(4, -28); W.mood("golden", true);
    await mission(3, () => L("A fair test in the lamp tunnel. Same seeds, same water, same time. Only the lamp setting changes.", "Una prueba justa en el túnel de lámparas. Las mismas semillas, agua y tiempo. Solo cambia la lámpara."));
    whereFn = () => L("Lamp tunnel", "Túnel de lámparas"); view([0, 5.2, 9], [0, 1, -9], 4.6); P.z = 3;
    let set = 1, growing = false, kept = 0; const tried = {};
    tell(() => L("Pick a lamp setting and grow a crate of basil. Try the settings and compare the weights.", "Elige un ajuste de lámpara y cultiva una caja de albahaca. Prueba los ajustes y compara los pesos."));
    const rows = () => [1, 2, 3, 4].map((n) => `<tr class="${n === set ? "on" : ""}"><td>${n}</td><td>${tried[n] ? M.HARVEST[n - 1] + " g" : "?"}</td><td>${M.LAMP_KWH[n - 1]} kWh</td></tr>`).join("");
    const draw = () => [`<table class="dt-table"><tr><th>${L("Lamp", "Lámpara")}</th><th>${L("Harvest", "Cosecha")}</th><th>${L("Electricity", "Electricidad")}</th></tr>${rows()}</table><div class="dt-row">${[1, 2, 3, 4].map((n) => btn("l" + n, String(n), n === set ? "" : "alt")).join("")}</div><div class="dt-row">${btn("grow", L("Grow a crate", "Cultivar"))}${tried[3] && tried[4] ? btn("keep", L("Keep setting", "Dejar ajuste") + " " + set, "alt") : ""}</div><p class="dt-note">${L("Illustrative data", "Datos ilustrativos")}</p>`, { ...Object.fromEntries([1, 2, 3, 4].map((n) => ["l" + n, () => { set = n; tun.userData.lamp(n); pluck(SCALE[n]); repaint(); }])), grow: () => { if (growing) return; growing = true; chord(); tun.userData.lamp(set); const n = set; setTimeout(() => {}, 0); sleep(1).then(() => { growing = false; if (!tried[n]) { tried[n] = true; const x = (n - 2.5) * 2.1; W.crate(x, 0, -7, M.HARVEST[n - 1]); tag(x, 1.8 + (n % 2) * 0.7, -7, () => `${n}: ${M.HARVEST[n - 1]} g`); ding(); } if (n === 4 && tried[3]) shout(L("Same harvest, more power", "Igual cosecha, más luz gastada")); repaint(); }); }, keep: () => { if (tried[set]) kept = set; else shout(L("Grow it first", "Cultívala primero")); } }];
    tun.userData.lamp(1); sheet(draw);
    await until(() => kept > 0);
    if (kept !== 3) slips++; store("dt-lamp", String(kept)); sheet(null); await sleep(0.4);
    finish(3, () => L("More light helped only up to a point. Then something else held the plants back, and extra power was wasted.", "Más luz ayudó solo hasta cierto punto. Después otra cosa frenaba a las plantas y la electricidad extra se desperdiciaba."));
  }

  /* ================= 5: night ================= */
  async function level5() {
    enter(30, -220, [0], "night"); W.roots(10, -170);
    await mission(4, () => L("Night falls. No sunlight means no new sugar, but every living root cell still needs energy.", "Cae la noche. Sin luz no hay azúcar nuevo, pero cada célula viva de la raíz sigue necesitando energía."));
    whereFn = () => L("Night crossing", "Cruce nocturno");
    const s = M.night(); s.sugar = 3.4; let warned = false;
    countFn = () => `\u{1F36F} ${L("Sugar store", "Azúcar guardado")}: ${s.sugar.toFixed(1)}`;
    tell(() => L("Hold Brake beside each root house to deliver stored sugar. Respiration is using it all the time.", "Mantén Frena junto a cada casa de raíz para entregar azúcar. La respiración lo gasta todo el tiempo."));
    const homes = [-26, -56, -86].map((z, i) => { const x = i % 2 ? 3.4 : -3.4; const h = { obj: W.station(x, z), z, x, done: false, wait: 0 }; tag(x, 3.6, z, () => (h.done ? L("Respiring: CO₂ and heat leave", "Respirando: salen CO₂ y calor") : L("Root house: brake here", "Casa de raíz: frena aquí"))); h.tag = tags[tags.length - 1]; return h; });
    mode = "drive"; camFix = null; leg = { to: -9999, items: [], homes, tick: (dt) => {
      M.respire(s, dt); tram.tank(0.5);
      for (const h of homes) {
        if (h.done) continue; const near = Math.abs(P.z - h.z) < 4.5;
        if (near && (braking || key.ArrowDown || key.s)) { if ((h.wait += dt) > 0.5) { if (M.deliver(s)) { h.done = true; h.obj.userData.light(); h.tag.d.textContent = h.tag.fn(); ding(); chord(); } } }
        if (!h.done && P.z < h.z - 5) { h.z = P.z - 30; h.obj.position.z = h.z; h.tag.pos.z = h.z; h.wait = 0; slips++; shout(L("Slow lane! Round again", "¡Vía lenta! Otra vuelta")); }
      }
      if (s.sugar < 1 && homes.some((h) => !h.done) && !warned) { warned = true; shout(L("Low! To the storehouse", "¡Poco! Al almacén")); say(() => L("The store is nearly empty. A short loop takes you back to the storehouse for sugar made in daylight.", "El almacén está casi vacío. Un desvío corto te lleva a buscar azúcar fabricado de día.")); sleep(2.5).then(() => { s.sugar += 3; warned = false; shout(L("Refilled with day-made sugar", "Lleno con azúcar del día")); ding(); }); }
      paintTop();
    } };
    usePad(true, [0]); paintTop();
    await until(() => homes.every((h) => h.done)); leg = null; mode = "go"; usePad(false); P.speed = 0; countFn = () => "";
    await sleep(1.2);
    finish(4, () => L("In the dark, photosynthesis stops but respiration goes on. Sugar stored by day keeps the roots alive.", "A oscuras la fotosíntesis se detiene, pero la respiración sigue. El azúcar guardado de día mantiene vivas las raíces."));
  }

  /* ================= 6: the reservoir, more than one good answer ================= */
  async function level6() {
    enter(30, -40, [0], "golden");
    await mission(5, () => L("The last reservoir. Three sidings can lift a harvest. Each uses different water and electricity.", "El último embalse. Tres vías pueden subir una cosecha. Cada una gasta agua y electricidad distintas."));
    const letters = { "-1": "A", 0: "B", 1: "C" }, found = [];
    const ride = async (have, first) => {
      enter(30, -90, three, "golden"); W.pool(-9, -24, 8, 44); const sid = { A: W.siding(-L3 - 0.2, -34, "A"), B: W.siding(0, -38, "B"), C: W.siding(L3 + 0.2, -34, "C") };
      whereFn = () => L(`Today: ${have.water} L water, ${have.kwh} kWh`, `Hoy: ${have.water} L de agua, ${have.kwh} kWh`);
      for (const p of ["A", "B", "C"]) tag((p === "A" ? -3.4 : p === "C" ? 3.4 : 0), { A: 7.6, B: 5.4, C: 3.2 }[p], -34, () => `${p}: ${M.PLANS[p].water} L · ${M.PLANS[p].kwh} kWh → ${M.PLANS[p].grams} g`);
      countFn = () => (mode === "drive" ? `${letters[P.ln]}: ${M.perLitre(letters[P.ln])} ${L("g per litre", "g por litro")}` : "");
      tell(first ? () => L("Steer into one siding. Check what it costs against what the reservoir holds today.", "Entra en una vía. Compara lo que gasta con lo que el embalse tiene hoy.") : () => L("A dry day. The reservoir holds less. Which siding can you still run?", "Un día seco. El embalse tiene menos. ¿Qué vía puedes usar todavía?"));
      for (;;) {
        const back = P.z; await drive(26, [], {}); const pick = letters[P.ln];
        if (M.fits(pick, have)) return [pick, sid[pick]];
        slips++; shout(L("Not enough! Loop back", "¡No alcanza! Volvemos"));
        say(() => L("That siding needs more than the reservoir holds. You loop back and nothing is wasted.", "Esa vía necesita más de lo que hay en el embalse. Das la vuelta y no se pierde nada."));
        P.z = back; P.ln = 0; snap = true; await sleep(0.3);
      }
    };
    const reward = async (pick, sid, have) => {
      countFn = () => ""; clearTags(); sid.userData.lift(); chord(); view([0, 8, P.z + 9], [0, 1.4, P.z - 12], 6.5);
      const sp = M.spare(pick, have);
      if (pick === "A") { for (let i = 0; i < 18; i++) W.flower(-7 + (i % 9) * 1.75, P.z - 14 - Math.floor(i / 9) * 2.4, 1, i); }
      else { [-6, -3.2, 3.2, 6].forEach((x, i) => { W.house(x, P.z - 15 - (i % 2) * 2, 1.1, i); W.crate(x * 0.8, -0.25, P.z - 10, 120); }); }
      tag(0, 5.4, P.z - 14, () => L(`Saved: ${sp.water} L and ${sp.kwh} kWh · ${M.perLitre(pick)} g per litre`, `Ahorrado: ${sp.water} L y ${sp.kwh} kWh · ${M.perLitre(pick)} g por litro`));
      tell(pick === "A" ? () => L("A small harvest and water to spare. The spare water brings a wildflower refuge back to life.", "Una cosecha pequeña y sobra agua. El agua que sobra devuelve la vida a un refugio de flores silvestres.") : () => L("A bigger harvest feeds more stalls, but little water is left for the wild flowers.", "Una cosecha mayor llena más puestos, pero queda poca agua para las flores silvestres."));
    };
    const [p1, s1] = await ride({ water: 8, kwh: 6 }, true); found.push(p1); await reward(p1, s1, { water: 8, kwh: 6 });
    const again = await choose([["yes", () => L("Try a dry day", "Probar un día seco")], ["no", () => L("Night bloom", "Floración nocturna")]]);
    if (again === "yes") { const [p2, s2] = await ride({ water: 6, kwh: 6 }, false); found.push(p2); await reward(p2, s2, { water: 6, kwh: 6 }); layer = p2 !== p1; if (layer) shout(L("A second way! New music", "¡Otra forma! Más música")); await choose([["ok", () => L("Night bloom", "Floración nocturna")]]); }
    /* night bloom, parade and the mural of the path taken */
    enter(30, -70, [0], "golden"); W.mood("night"); countFn = () => ""; whereFn = () => L("Night bloom", "Floración nocturna");
    for (let i = 0; i < 26; i++) W.flower((i % 2 ? 1 : -1) * (2.6 + (i % 5)), -5 - i * 1.15, 1.1, i);
    [[-4.9, -18], [4.9, -22], [-4.2, -32], [4.4, -37], [0, -44]].forEach(([x, z], i) => W.house(x || 0.1, z, 1.3, i)); W.lanterns(-18, 5); W.lanterns(-30, 6); W.parade(-13, 9);
    view([0, 6.2, 9], [0, 2.2, -16], 5.5); P.z = 2; mode = "go"; chord();
    tell(() => L("The town is awake. This mural shows the path you took to bring it back.", "El pueblo ha despertado. Este mural muestra el camino que seguiste para devolverle la vida."));
    const route = store("dt-route") || "valley", lamp = store("dt-lamp") || "3";
    const mural = () => `<ol class="dt-mural"><li>\u{1F4A7} ${L("Roots and xylem", "Raíces y xilema")}</li><li>\u{1F343} ${L("Pores: gas in, vapour out", "Poros: entra gas, sale vapor")}</li><li>⛱️ ${route === "ridge" ? L("Sunny ridge with shade", "Loma soleada con sombra") : L("Shaded valley", "Valle con sombra")}</li><li>\u{1F4A1} ${L("Lamp setting", "Lámpara")} ${lamp}</li><li>\u{1F319} ${L("Stored sugar at night", "Azúcar guardado de noche")}</li><li>\u{1F338} ${L("Siding", "Vía")} ${found.join(" + ")}</li></ol>`;
    let beat = 0, bt = 0; const song = (dt) => { if (mode !== "go") return true; if (layer && (bt += dt) > 0.28) { bt = 0; pluck(SCALE[[0, 2, 4, 6, 5, 3, 1, 4][beat++ % 8]] * 2, 0, 0.05, "sine"); } return false; };
    until(song);
    await sleep(3); await choose([["ok", () => L("Finish", "Terminar")]], mural);
    finish(5, () => L("There was more than one good plan. Saving water and growing more food pull in different directions.", "Había más de un buen plan. Ahorrar agua y cultivar más comida tiran en direcciones distintas."));
  }

  /* ---------- menu and rides ---------- */
  const LEVELS = [level1, level2, level3, level4, level5, level6];
  function reset() {
    gen++; waits = []; leg = null; camFix = null; cardFn = null; countFn = () => ""; whereFn = null; layer = false; usePad(false); sheet(null);
    G.stage.querySelectorAll(".dt-card").forEach((c) => c.remove()); G.bar.innerHTML = ""; G.bar.hidden = true; tell(null); hush(); setPause(false);
    slips = 0; enter();
  }
  function start(i) {
    const go = () => { reset(); top.hidden = side.hidden = false; mode = "brief"; paintTop(); LEVELS[i](); };
    if (i === 5 && !store("dt-box")) { store("dt-box", "1"); G.closeScreen(); unbox(G, THREE, go); } else go();
  }
  function menu() {
    reset(); mode = "menu"; top.hidden = side.hidden = true;
    enter(30, -90, [0], "golden"); [[-5.5, -12], [6, -18], [-6.5, -28]].forEach(([x, z], i) => W.house(x, z, 1.1, i)); W.lanterns(-16, 5); W.drop(-2.4, 2.2, -9);
    G.menu(start, { en: "Drive a brass tram and bring a desert town back to life.", es: "Conduce un tranvía de latón y devuelve la vida a un pueblo del desierto." });
  }

  /* ---------- pause and language ---------- */
  let pauseEl = null;
  function setPause(on) {
    if (on === hold || (on && mode === "menu")) return; if (on) brake(false); hold = on; pauseEl && pauseEl.remove(); pauseEl = null;
    if (on) { voice.pause(); duck(false); pauseEl = el("dt-card", `<div class="dt-big">⏸\uFE0F</div><h3>${L("Paused", "En pausa")}</h3><button type="button" class="pk-btn" data-a="go">${L("Keep driving", "Seguir")}</button><p><button type="button" class="pk-btn alt" data-a="menu">${L("Rides", "Viajes")}</button></p>`); pauseEl.querySelectorAll("button").forEach((b) => (b.onclick = () => { setPause(false); if (b.dataset.a === "menu") menu(); })); }
  }
  bPause.onclick = () => setPause(true);
  document.addEventListener("visibilitychange", () => document.hidden && setPause(true));
  addEventListener("resize", place);
  G.onLang = () => { hush(); paintTop(); if (mode === "menu") return menu(); tell(guideFn, false); tags.forEach((t) => (t.d.textContent = t.fn())); cardFn && cardFn(); repaint(); place(); if (hold) { setPause(false); setPause(true); } };

  /* ---------- finger and keys: swipe to steer, pull down to brake, sweep up for shade ---------- */
  let drag = null;
  S.el.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, id: e.pointerId, used: false }; S.el.setPointerCapture(e.pointerId); });
  S.el.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id || hold) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (mode === "drive") { if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy) && !drag.used) { steer(Math.sign(dx)); drag.used = true; } else if (dy > 34 && dy > Math.abs(dx)) brake(true); }
    else if (panelFn && whereFn && Math.abs(dy) > Math.abs(dx)) { const s = panel.querySelector('input[data-a="s"]'); if (s) { s.value = clamp(+s.value - dy * 0.4, 0, 100); s.oninput && s.oninput(); drag.y = e.clientY; } }
  });
  ["pointerup", "pointercancel"].forEach((n) => S.el.addEventListener(n, (e) => { if (drag && e.pointerId === drag.id) { drag = null; brake(false); } }));
  const key = keys({ ArrowLeft: () => steer(-1), a: () => steer(-1), ArrowRight: () => steer(1), d: () => steer(1), Escape: () => setPause(!hold) });

  /* ---------- the loop ---------- */
  const camPos = new THREE.Vector3(0, 5, 9), camLook = new THREE.Vector3(), goalPos = new THREE.Vector3(), goalLook = new THREE.Vector3(), v = new THREE.Vector3();
  let paintT = 0, slowF = 0, frames = 0;
  S.run((raw) => {
    if (hold || G.paused) return; const dt = Math.min(0.1, raw) * rate; clock += dt; const t = clock;
    if (frames < 150) { frames++; slowF += raw; if (frames === 150 && slowF / 150 > 0.038) { S.renderer.setPixelRatio(1); if (slowF / 150 > 0.048) { S.renderer.shadowMap.enabled = false; S.sun.castShadow = false; } S.resize(); } }
    if (mode === "drive" && leg) driveTick(dt);
    for (const w of waits.slice()) if (w.g === gen && w.test(dt)) { waits.splice(waits.indexOf(w), 1); w.res(); }
    const nx = lerp(P.x, P.ln * L3, 1 - Math.exp(-dt * 8)), vx = dt ? (nx - P.x) / dt : 0; P.x = nx;
    tram.g.position.set(P.x, P.y, P.z);
    tram.pose(t, { speed: mode === "drive" && !still ? P.speed : 0, lean: clamp(-vx * 0.03, -0.2, 0.2), shade, idle: mode !== "drive" });
    if (camFix) { goalPos.set(...camFix.p); goalLook.set(...camFix.l); if (camFix.half) { const need = camFix.half / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect); v.copy(goalPos).sub(goalLook); if (v.length() < need) goalPos.copy(goalLook).add(v.setLength(Math.min(need, 34))); } }
    else if (mode === "menu") { goalPos.set(P.x + 4, P.y + 2.6, P.z + 5); goalLook.set(P.x - 0.5, P.y + 1.4, P.z - 3); }
    else { goalPos.set(P.x * 0.6, P.y + 4.1, P.z + 6.2); goalLook.set(P.x * 0.8, P.y + 1.2, P.z - 7); }
    const k = snap ? 1 : 1 - Math.exp(-dt * (mode === "drive" ? 9 : 2.5)); snap = false; camPos.lerp(goalPos, k); camLook.lerp(goalLook, k); if (mode === "drive") camPos.z = goalPos.z;
    camera.position.copy(camPos); camera.lookAt(camLook);
    const beside = !panel.hidden && S.h < 460 && S.w > S.h ? Math.round(S.w * 0.22) : 0; // sideways phone: centre the scene left of the panel
    if (beside) camera.setViewOffset(S.w, S.h, beside, 0, S.w, S.h); else if (camera.view && camera.view.enabled) camera.clearViewOffset();
    W.update(t, P, camera);
    if (popT > 0 && (popT -= dt) <= 0) pop.className = "dt-pop";
    const aim = mode === "drive" && leg ? leg.items.filter((i) => !i.done && i.z < P.z && i.must).sort((a, b) => b.z - a.z)[0] : null;
    next.hidden = !aim || P.z - aim.z > 40;
    if (!next.hidden) { const word = aim.ln < P.ln ? "◀" : aim.ln > P.ln ? "▶" : "★"; if (next.textContent !== word) next.textContent = word; v.set(aim.ln * L3, 2.4, aim.z).project(camera); next.style.transform = `translate(${clamp((v.x * 0.5 + 0.5) * S.w - next.offsetWidth / 2, 4, S.w - next.offsetWidth - 4)}px, ${clamp((-v.y * 0.5 + 0.5) * S.h - 30, guide.hidden ? 34 : guide.offsetTop + guide.offsetHeight + 4, S.h - 180)}px)`; }
    for (const q of tags) { v.copy(q.pos).project(camera); const d = camera.position.distanceTo(q.pos); const on = v.z < 1 && d < 46 && d > 4 && Math.abs(v.x) < 1.4; q.d.hidden = !on; if (on) { const lo = guide.hidden ? 34 : guide.offsetTop + guide.offsetHeight + 4, hi = panel.hidden || panel.classList.contains("top") ? S.h * 0.7 : Math.max(lo, panel.offsetTop - q.d.offsetHeight - 4); q.d.style.transform = `translate(${clamp((v.x * 0.5 + 0.5) * S.w - q.d.offsetWidth / 2, 4, S.w - q.d.offsetWidth - 4)}px, ${clamp((-v.y * 0.5 + 0.5) * S.h, lo, hi)}px)`; } }
    if ((paintT -= raw) <= 0) { paintT = 0.4; paintTop(); }
  });

  window.__dt = { S, P, W, start, menu, steer, brake, get mode() { return mode; }, get leg() { return leg; }, speed(x) { rate = x; } };
  menu();
}
