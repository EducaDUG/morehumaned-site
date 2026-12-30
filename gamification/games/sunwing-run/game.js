/* Sunwing Run: ride behind a fruit bat pup on a leaf sail. Drag to bank, hold to fold and dive, let go to rise.
   Follow one carbon atom from the air into wood. sim.js holds the rules, world.js paints. */
import { createGame } from "../../engine/pl-kit.js?v=8";
import { stage3d, keys } from "../../engine/pl-3d.js?v=2";
import { createMusic } from "../../engine/pl-music.js?v=5";
import { unbox } from "../../engine/pl-mystery.js?v=1";
import * as M from "./sim.js?v=1";
import { world } from "./world.js?v=4";

const G = createGame({ id: "sunwing-run", name: { en: "Sunwing Run", es: "Vuelo de sol" }, levels: 5 });
const L = (en, es) => (G.lang === "es" ? es : en), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ICON = ["\u{1F331}", "☀️", "\u{1F36F}", "⛰️", "\u{1F333}"];
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };

const S = await stage3d(G, { sky: 0xbfe4e0, fov: 54 });
if (S) boot();

function boot() {
  const { THREE, camera } = S, W = world(S);
  const music = createMusic(G, { vol: 0.3 });
  addEventListener("pointerdown", () => music.start(), { once: true });
  const pup = W.rider(), P = { x: 0, y: 4, z: 0, tx: 0, vy: 0, speed: 9 };

  /* ---------- screen furniture ---------- */
  const el = (cls, html = "", tag = "div") => { const d = document.createElement(tag); d.className = cls; d.innerHTML = html; G.stage.append(d); return d; };
  const top = el("sw-top"), where = el("sw-chip sw-where"), meter = el("sw-chip"), count = el("sw-chip"); top.append(where, meter, count);
  const guide = el("sw-guide"), line = document.createElement("span"), hear = document.createElement("button"); hear.type = "button"; hear.className = "sw-hear"; hear.textContent = "\u{1F50A}"; guide.append(line, hear);
  const pop = el("sw-pop"), tagBox = el("sw-tags"), side = el("sw-side"), panel = el("sw-panel"); panel.hidden = true;
  const next = el("sw-next"); next.hidden = true;
  const bPause = document.createElement("button"); bPause.type = "button"; bPause.textContent = "⏸\uFE0F"; side.append(bPause);
  const act = el("sw-act", "", "button"); act.type = "button";

  /* ---------- recorded voice and little plucked notes ---------- */
  const clips = { en: {}, es: {} }, voice = new Audio(); let wanted = null;
  fetch("audio/captions.json").then((r) => r.json()).then((j) => { for (const l in j) for (const k in j[l]) clips[l][j[l][k]] = `audio/${l}-${k}.mp3`; if (wanted) say(wanted); }).catch(() => {});
  const duck = (on) => music.duck && music.duck(on);
  const hush = () => { wanted = null; voice.pause(); duck(false); };
  function say(fn) { hush(); if (!G.sfx.isOn() || !fn) return; wanted = fn; const src = clips[G.lang][fn()]; if (!src) return; voice.src = src; voice.play().then(() => duck(true)).catch(() => {}); }
  voice.onended = voice.onerror = () => duck(false);
  G.sfx.onChange((on) => !on && hush());
  let actx = null;
  function pluck(hz, at = 0, vol = 0.14) {
    if (!G.sfx.isOn()) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + at; o.type = "triangle"; o.frequency.value = hz; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.6); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.65); } catch {}
  }
  const chord = () => [392, 494, 587, 784].forEach((h, i) => pluck(h, i * 0.07));
  const SCALE = [392, 440, 494, 587, 659, 784, 880];
  const buzz = (ms) => navigator.vibrate && navigator.vibrate(ms);

  /* ---------- the flow ---------- */
  let gen = 0, mode = "menu", hold = false, clock = 0, rate = 1, got = 0, all = 0, popT = 0, note = 0;
  let waits = [], tags = [], guideFn = null, cardFn = null, panelFn = null, actFn = null, leg = null, camFix = null, snap = true, pressing = false, countFn = () => "";
  const until = (test) => { const g = gen; return new Promise((res) => waits.push({ g, test, res })); };
  const sleep = (sec) => { let t = 0; return until((dt) => (t += dt) >= sec); };
  function tell(fn, speak = true) { guideFn = fn; line.textContent = fn ? fn() : ""; guide.hidden = !fn; place(); if (fn && speak) say(fn); }
  /* a top panel always sits under the words, however long they are */
  const place = () => { panel.style.top = panel.classList.contains("top") && innerHeight > 500 && !guide.hidden ? `${guide.offsetTop + guide.offsetHeight + 6}px` : ""; };
  hear.onclick = () => guideFn && say(guideFn);
  const shout = (text) => { pop.textContent = text; pop.className = "sw-pop on"; popT = 1.6; };
  const paintTop = () => { where.textContent = leg?.where ? leg.where() : L("Over the canopy", "Sobre el bosque"); const done = [0, 1, 2, 3, 4].filter((i) => G.stars(i) > 0).length; meter.textContent = `${L("Village", "Aldea")} ${"●".repeat(done)}${"·".repeat(5 - done)}`; meter.setAttribute("aria-label", L(`${done} of 5 flights done`, `${done} de 5 vuelos hechos`)); count.textContent = countFn() || ""; count.hidden = !count.textContent; bPause.setAttribute("aria-label", L("Pause", "Pausa")); hear.setAttribute("aria-label", L("Read it to me", "Léemelo")); paintAct(); };
  const paintAct = () => { act.hidden = !actFn; if (actFn && act.textContent !== actFn()) { act.textContent = actFn(); act.setAttribute("aria-label", actFn()); } };
  const useAct = (fn, glowing = false) => { actFn = fn; pressing = false; act.classList.remove("on"); act.classList.toggle("sw-glow", glowing); paintAct(); };
  const press = (on) => { if (hold || !actFn) on = false; if (on === pressing) return; pressing = on; act.classList.toggle("on", on); if (on) { act.classList.remove("sw-glow"); actFn === FOLD && G.sfx.play("whoosh"); } };
  const FOLD = () => L("Fold", "Plegar");
  /* hold the button to fold, and slide the same thumb sideways to bank */
  let bx = null;
  act.addEventListener("pointerdown", (e) => { e.preventDefault(); act.setPointerCapture(e.pointerId); bx = e.clientX; press(true); });
  act.addEventListener("pointermove", (e) => { if (bx === null) return; bank(e.clientX - bx); bx = e.clientX; });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => act.addEventListener(n, () => { bx = null; press(false); }));
  act.addEventListener("contextmenu", (e) => e.preventDefault());

  const tag = (x, y, z, fn) => { const d = document.createElement("div"); d.className = "sw-tag"; d.textContent = fn(); tagBox.append(d); const t = { d, pos: new THREE.Vector3(x, y, z), fn }; tags.push(t); return t; };
  const clearTags = () => { tags.forEach((t) => t.d.remove()); tags = []; };
  function sheet(draw) { panelFn = draw; if (!draw) { panel.hidden = true; panel.innerHTML = ""; return; } const [html, on = {}] = draw(); panel.innerHTML = html; panel.hidden = false; panel.querySelectorAll("[data-a]").forEach((b) => { const fn = on[b.dataset.a]; if (fn) b[b.tagName === "INPUT" ? "oninput" : "onclick"] = () => fn(b); }); }
  const repaint = () => panelFn && sheet(panelFn);
  const btn = (a, text, o = "") => `<button type="button" class="pk-btn ${o}" data-a="${a}">${text}</button>`;
  const choose = (opts) => new Promise((res) => { const g = gen; sheet(() => [`<div class="sw-row">${opts.map(([, fn], i) => btn("c" + i, fn(), i ? "alt" : "")).join("")}</div>`, Object.fromEntries(opts.map(([v], i) => ["c" + i, () => { if (g !== gen) return; sheet(null); chord(); res(v); }]))]); });

  function mission(i, textFn, icon = ICON[i]) {
    mode = "brief"; useAct(null); const g = gen;
    return new Promise((resolve) => { let c; cardFn = () => { c && c.remove(); c = el("sw-card", `<div class="sw-big">${icon}</div><h3>${textFn()}</h3><button type="button" class="pk-btn">${L("Play", "Jugar")}</button>`); c.querySelector("button").onclick = () => { if (g !== gen) return; c.remove(); cardFn = null; hush(); chord(); mode = "go"; resolve(); }; }; cardFn(); say(textFn); });
  }

  /* ---------- flying: forward on its own. item: { x, y, z, r, obj, must, got() }. A missed "must" comes round on a warm updraft ---------- */
  const item = (obj, o = {}) => ({ obj, x: obj.position.x, y: obj.position.y, z: obj.position.z, r: 1.5, ...o });
  function fly(length, items = [], o = {}) {
    const to = P.z - length; mode = "fly"; camFix = null; items.forEach((i) => (i.done = false));
    leg = { to, items, ...o }; paintTop(); useAct(FOLD, false);
    return until(() => P.z <= leg.to && !items.some((q) => q.must && !q.done)).then(() => { leg = null; mode = "go"; useAct(null); });
  }
  const collect = (what) => () => { got++; pluck(SCALE[note++ % 7]); pluck(SCALE[(note + 2) % 7], 0.08); buzz(15); what && what(); paintTop(); };
  /* a thing to gather at its own height: hold to dive to the low ones, let go to rise to the high ones */
  function put(make, x, y, z, items, o = {}) { const obj = make(x, y, z); all++; items.push(item(obj, { ...o, got: collect(o.what) })); return obj; }
  function gate(x, y, z, items, o = {}) { const r = W.ring(x, y, z, o.color, o.big || 1.8); items.push(item(r, { r: (o.big || 1.8) * 1.15, must: true, got: () => { r.userData.light(); chord(); o.done && o.done(); } })); return r; }
  function flyTick(dt, t) {
    P.tx = clamp(P.tx + ((key.ArrowRight || key.d ? 1 : 0) - (key.ArrowLeft || key.a ? 1 : 0)) * 8 * dt, -M.BOUNDS.x, M.BOUNDS.x);
    M.glide(P, pressing && actFn === FOLD, dt);
    P.z -= P.speed * dt;
    for (const it of leg.items) {
      if (it.done || P.z > it.z) continue;
      if (Math.abs(P.x - it.x) <= it.r && Math.abs(P.y + 0.6 - it.y) <= it.r) { it.done = true; if (!it.must) it.obj.visible = false; it.got && it.got(); }
      else if (it.must) { it.z = P.z - 28; it.x = lerp(it.x, P.x, 0.5); it.y = lerp(it.y, P.y + 0.6, 0.5); it.obj.position.set(it.x, it.y, it.z); leg.to = Math.min(leg.to, it.z - 6); W.updraft(P.x, P.z - 8); P.vy = 4; G.sfx.play("whoosh"); shout(L("Warm updraft! Round again", "¡Aire cálido! Otra vuelta")); }
      else it.done = true;
    }
    leg.tick && leg.tick(dt, t);
  }

  function land() { W.sneeze(P.x, P.y + 1.4, P.z - 0.5); pluck(1100, 0, 0.1); pluck(700, 0.1, 0.16); shout(L("Aa-choo!", "¡Achís!")); }
  async function finish(i, textFn) {
    mode = "landing"; useAct(null); sheet(null); clearTags(); tell(null); land(); await sleep(1.4);
    mode = "done"; const n = M.stars(got, all); say(textFn); G.win(i, n, textFn(), start); paintTop();
  }
  const enter = () => { W.clear(); Object.assign(P, { x: 0, y: 4, z: 0, tx: 0, vy: 0, speed: 9 }); snap = true; };
  const fmt = (n) => n.toFixed(2).replace(".", G.lang === "es" ? "," : ".");

  /* ================= 1: the seed wakes, and water goes up ================= */
  async function level1() {
    enter(); W.canopy(30, -40, 3);
    const seed = W.sprout(0, 3, -8); P.y = 3; P.x = -20; P.tx = -20;
    camFix = { p: [0, 2.6, 4.5], l: [0, 1.2, -8] }; snap = true;
    await mission(0, () => L("A bean is waking up. It has no leaves yet, so it lives on food stored inside.", "Una judía está despertando. Aún no tiene hojas: vive de la comida que guarda dentro."));
    tell(() => L("Hold GROW: the bean uses its stored food to push out a root.", "Mantén CRECER: la judía usa su comida guardada para echar una raíz."));
    useAct(() => L("Grow", "Crecer"), true);
    let k = 0, painted = 0;
    const meters = () => { const m = M.seed(k); return [`<p class="sw-count">${L("Fresh mass (with water)", "Masa fresca (con agua)")}: <b>${fmt(m.fresh)} g</b><br>${L("Dry mass (without water)", "Masa seca (sin agua)")}: <b>${fmt(m.dry)} g</b><br><small>${L("Illustrated numbers", "Números ilustrativos")}</small></p>`]; };
    panel.classList.add("top"); sheet(meters); place();
    await until((dt) => { if (pressing) { k = Math.min(1, k + dt * 0.35); seed.userData.grow(k); if ((painted += dt) > 0.15) { painted = 0; repaint(); pluck(SCALE[Math.floor(k * 6)], 0, 0.06); } } return k >= 1; });
    repaint(); useAct(null); chord();
    tell(() => L("It got heavier with water, but its dry mass went down. Water alone builds nothing new.", "Pesa más por el agua, pero su masa seca bajó. El agua sola no fabrica nada nuevo."));
    panel.classList.remove("top"); place(); await choose([["go", () => L("Ride the water up", "Subir con el agua")]]);

    enter(); W.canopy(30, -40, 3); W.stream(2, -190, 0x45b8ff, 0, 4.4, 4.6); W.canopy(-160, -250, 8);
    tell(() => L("Hold FOLD to dive. Let go to rise. Drag to bank. Catch the drops!", "Mantén PLEGAR para bajar. Suelta para subir. Arrastra para girar. ¡Atrapa las gotas!"));
    let items = []; [[0, 6], [0, 6.5], [0, 2], [2.5, 2.4], [2.5, 6], [-2.5, 6.4], [-2.5, 2.5], [0, 4]].forEach(([x, y], i) => put(W.drop, x, y, -18 - i * 12, items));
    tag(-6, 8.4, -40, () => L("Xylem: carries water up", "Xilema: sube el agua"));
    await fly(120, items); clearTags();
    const pad = W.platform(0, P.z - 24); tell(() => L("The water swells the leaf cells, and they lift this platform.", "El agua hincha las células y levantan esta plataforma."));
    camFix = { p: [6, 4.5, P.z - 8], l: [0, 0.5, P.z - 24] }; mode = "go"; let q = 0; await until((dt) => { q = Math.min(1, q + dt * 0.6); pad.userData.swell(q); return q >= 1; }); await sleep(1); pad.visible = false;
    finish(0, () => L("Roots take in water, not sugar. Water swells cells, but new material needs more than water.", "Las raíces toman agua, no azúcar. El agua hincha las células, pero para construir hace falta más."));
  }

  /* ================= 2: into the leaf ================= */
  async function level2() {
    enter(); W.canopy(30, -150, 5);
    await mission(1, () => L("Carbon dioxide is in the air, too small to see. Carry some into a leaf.", "El dióxido de carbono está en el aire, tan pequeño que no se ve. Llévalo a una hoja."));
    const bag = M.stock(); countFn = () => `CO₂ ${bag.co2} · \u{1F4A7} ${bag.water}`;
    tell(() => L("Catch three carbon dioxide molecules. The gold dot is the carbon we will follow.", "Atrapa tres moléculas de dióxido de carbono. El punto dorado es el carbono que seguiremos."));
    let items = []; [[-2, 5], [2, 2.4], [0, 6.4]].forEach(([x, y], i) => gate0(W.co2, x, y, -22 - i * 18, items, () => M.gather(bag, "co2")));
    tag(-5, 7.6, -40, () => L("CO₂: one carbon, two oxygens", "CO₂: un carbono y dos oxígenos"));
    await fly(76, items); clearTags();

    W.bigLeaf(P.z - 20, 90); const pore = W.stoma(P.z - 48, 4);
    tell(() => L("Scale change! We are shrinking. Fly in through the open pore.", "¡Cambio de escala! Nos hacemos diminutos. Entra por el poro abierto."));
    items = []; const door = P.z - 48; items.push({ obj: { visible: true, position: { set() {} } }, x: 0, y: 4, z: door, r: 3, must: true, got: () => { chord(); } });
    tag(-5, 8, door, () => L("Stoma: a pore that opens and closes", "Estoma: un poro que se abre y se cierra"));
    let opened = 0; await fly(52, items, { tick: (dt) => { opened = Math.min(1, opened + dt * 0.45); pore.userData.open(opened); }, where: () => L("Magnified model of a leaf", "Modelo ampliado de una hoja") });
    clearTags(); const flash = el("sw-flash"); setTimeout(() => flash.remove(), 900);

    enter(); const bay = W.harbour(-30); W.stream(2, -12, 0x45b8ff, -9, 3, 1.6);
    tell(() => L("Green harbour: a chloroplast. Fly into the water that came up the xylem.", "Puerto verde: un cloroplasto. Vuela hacia el agua que subió por el xilema."));
    items = []; [[-2, 3], [2, 5.4], [0, 2]].forEach(([x, y], i) => gate0(W.drop, x, y, -6 - i * 6, items, () => M.gather(bag, "water")));
    tag(-7, 7, -30, () => L("Chloroplast: stacks of green discs", "Cloroplasto: pilas de discos verdes"));
    await fly(24, items); clearTags();
    mode = "go"; P.y = 2.4; P.x = -2.7; P.tx = -2.7; P.z = -24; camFix = { p: [0, 7, -14], l: [0, 1.6, -31], half: 4.8 };
    const mirror = W.mirror(4.4, 4.5, -32, { x: 0, y: -1.7, z: -30 });
    tell(() => L("Slide the mirror until the sunlight lands on the dock.", "Mueve el espejo hasta que la luz del sol caiga en el muelle."));
    let value = 0.1, on = false, made = 0, wait = 0;
    sheet(() => [`<label class="sw-slide">${L("Mirror", "Espejo")} <input type="range" min="0" max="100" value="${Math.round(value * 100)}" data-a="m" aria-label="${L("Mirror angle", "Ángulo del espejo")}"></label><p class="sw-count">${L("Sugar made", "Azúcar hecho")}: ${made} ${L("of", "de")} 3 · ${on ? "☀️ " + L("light on the dock", "luz en el muelle") : L("no light on the dock", "sin luz en el muelle")}</p>`, { m: (i) => { value = i.value / 100; on = mirror.userData.aim(value); const p = panel.querySelector(".sw-count"); p.textContent = `${L("Sugar made", "Azúcar hecho")}: ${made} ${L("of", "de")} 3 · ${on ? "☀️ " + L("light on the dock", "luz en el muelle") : L("no light on the dock", "sin luz en el muelle")}`; } }]);
    const lumps = [];
    await until((dt) => { wait += dt; if (on && wait > 0.9 && M.shine(bag, true)) { wait = 0; const s = W.sugar(-1.6 + made * 1.6, 1.6, -29); lumps.push(s); made++; bay.userData.bubble(); chord(); shout(L("Sugar! Oxygen out", "¡Azúcar! Sale oxígeno")); paintTop(); repaint(); } return made >= 3 && wait > 1.2; });
    sheet(null);
    tell(() => L("Light energy joined carbon dioxide and water into sugar. The oxygen bubbles away.", "La energía de la luz unió dióxido de carbono y agua en azúcar. El oxígeno se va en burbujas."));
    tag(-1.6, 3, -29, () => L("Your carbon is in this sugar", "Tu carbono está en este azúcar"));
    await choose([["ok", () => L("Got it", "Entendido")]]); countFn = () => "";
    finish(1, () => L("Carbon from the air is now in sugar. Light gave the energy, but light is not a building block.", "El carbono del aire ahora está en el azúcar. La luz dio la energía, pero no es un ladrillo."));
  }
  /* something that must be caught, shaped by any maker */
  function gate0(make, x, y, z, items, what) { const obj = make(x, y, z); all++; items.push(item(obj, { r: 2, must: true, got: () => { obj.visible = false; collect(what)(); } })); }

  /* ================= 3: send the sugar ================= */
  async function level3() {
    enter(); W.canopy(30, -220, 11);
    await mission(2, () => L("Sugar made in the leaves travels through the plant. Where will you send it?", "El azúcar de las hojas viaja por la planta. ¿A dónde lo mandarás?"));
    W.stream(0, -150, 0xffb53a, 0, 4.4, 4.6);
    let carried = 0; countFn = () => `\u{1F36F} ${carried} ${L("of", "de")} 4`;
    tell(() => L("Ride the phloem. Pick up four sugar parcels.", "Viaja por el floema. Recoge cuatro paquetes de azúcar."));
    let items = []; [[0, 6], [2.5, 2.2], [-2.5, 5.8], [0, 2.4]].forEach(([x, y], i) => gate0(W.sugar, x, y, -20 - i * 17, items, () => carried++));
    tag(-6, 8.4, -40, () => L("Phloem: carries sugar", "Floema: lleva azúcar"));
    await fly(84, items); clearTags();
    const z = P.z - 34; const a = W.ring(-3, 4, z, 0xc8904a), b = W.ring(3, 4, z, 0xff6f7d);
    tag(-4.6, 6.6, z, () => L("Stem: cellulose for wood", "Tallo: celulosa para madera")); tag(4.6, 6.6, z, () => L("Fruit: stored food", "Fruto: comida guardada"));
    tell(() => L("Left: the growing stem. Right: the fruit. Fly through one.", "Izquierda: el tallo que crece. Derecha: el fruto. Cruza uno."));
    items = [{ obj: { visible: true, position: { set() {} } }, x: 0, y: 4, z, r: 9, must: true, got: () => {} }];
    await fly(34, items); clearTags();
    const dest = P.x < 0 ? "wood" : "fruit"; store("sw-dest", dest); (dest === "wood" ? a : b).userData.light(); chord();
    enter(); W.canopy(30, -60, 12); W.trunk(-6, -6, -30, 15); W.trunk(6.5, -6, -33, 14);
    const br = W.bridge([-5, 2.4, -26], [5, 2.4, -28]), home = W.house(dest === "wood" ? -2.6 : 2.8, 3, -25, dest);
    camFix = { p: [0, 6.5, -8], l: [0, 3, -27], half: 4.6 }; mode = "go"; P.y = 3.2; P.z = -14; P.x = dest === "wood" ? 1.1 : -1.1; P.tx = P.x;
    br.userData.open(); home.userData.open(); [0, 1, 2, 3].forEach((i) => pluck(SCALE[i + 1], i * 0.2));
    tell(dest === "wood" ? () => L("Sugar became cellulose: new wood, a new bridge and a new home.", "El azúcar se volvió celulosa: madera nueva, puente nuevo y casa nueva.") : () => L("The sugar is stored in a fruit: food for later, and a fruit house.", "El azúcar se guardó en un fruto: comida para después y una casa fruta."));
    await choose([["ok", () => L("Lovely!", "¡Qué bonito!")]]); countFn = () => "";
    finish(2, () => L("Plants use sugar to build cellulose, or store it in seeds and fruit for later.", "Las plantas usan el azúcar para hacer celulosa o lo guardan en semillas y frutos."));
  }

  /* ================= 4: shelter or ridge ================= */
  async function level4() {
    enter(); W.canopy(30, -60, 17);
    await mission(3, () => L("Two ways to gather. The valley has many drops and short sunshine. The ridge has long sun and few drops.", "Dos formas de recoger. El valle tiene muchas gotas y poco sol. La cresta tiene mucho sol y pocas gotas."));
    tell(() => L("Choose your way. Both can make sugar. You can practise first.", "Elige tu camino. Los dos sirven para hacer azúcar. Puedes practicar primero."));
    let way = await choose([["shelter", () => L("Sheltered valley", "Valle protegido")], ["ridge", () => L("Sunny ridge", "Cresta soleada")], ["practice", () => L("Practise", "Practicar")]]);
    if (way === "practice") {
      tell(() => L("Practice loop: dive and rise through the rings. Tap Ready when you like.", "Circuito de práctica: baja y sube por los aros. Toca Listo cuando quieras."));
      let ready = false; sheet(() => [btn("ok", L("Ready", "Listo")), { ok: () => { ready = true; sheet(null); } }]);
      while (!ready) { W.canopy(P.z, P.z - 90, 17); const items = []; [2, 6.5, 2.5, 6].forEach((y, i) => { const z = P.z - 20 - i * 16; items.push(item(W.ring(Math.sin(i * 2) * 2.5, y, z, 0x45b8ff, 1.5), { got: chord })); }); mode = "fly"; leg = { to: P.z - 80, items }; useAct(FOLD); await until(() => ready || P.z <= leg.to); }
      leg = null; mode = "go"; useAct(null); enter(); W.canopy(30, -60, 17);
      way = await choose([["shelter", () => L("Sheltered valley", "Valle protegido")], ["ridge", () => L("Sunny ridge", "Cresta soleada")]]);
    }
    store("sw-route", way);
    const bag = M.stock(); countFn = () => `\u{1F4A7} ${bag.water}/${M.CAP} · CO₂ ${bag.co2}/${M.CAP} · \u{1F36F} ${bag.sugar}/5`;
    enter(); W.canopy(30, -400, way === "shelter" ? 19 : 23);
    tell(way === "shelter" ? () => L("Catch water and carbon dioxide. When the sun window opens, you make sugar. Short and often!", "Atrapa agua y dióxido de carbono. Cuando se abre el sol, haces azúcar. ¡Poco y seguido!") : () => L("Drops are rare here. Fill your water tank first, then glide in the long sunshine.", "Aquí las gotas son escasas. Llena primero tu depósito y planea al sol."));
    const items = []; const gap = way === "shelter" ? 11 : 30;
    for (let i = 0; i * gap < 340; i++) put(W.drop, Math.sin(i * 1.9) * 3, 2 + ((i * 3) % 5), -16 - i * gap, items, { what: () => M.gather(bag, "water") });
    for (let i = 0; i < 22; i++) put(W.co2, Math.cos(i * 1.3) * 3, 2 + ((i * 2 + 1) % 5), -24 - i * 15, items, { what: () => M.gather(bag, "co2") });
    let wait = 0, sunT = 0, was = null; const shadeEl = el("sw-shade");
    await fly(30, items, { where: () => (M.lit(way, sunT) ? "☀️ " + L("Sunshine", "Sol") : "☁️ " + L("Cloud", "Nube")), tick: (dt) => {
      sunT += dt; wait += dt; const sunny = M.lit(way, sunT); if (sunny !== was) { was = sunny; shadeEl.classList.toggle("on", !sunny); paintTop(); }
      if (wait > 0.7 && M.shine(bag, sunny)) { wait = 0; chord(); buzz(30); W.sugar(P.x, P.y + 2.4, P.z - 9); shout(L("Sugar!", "¡Azúcar!")); paintTop(); }
      if (bag.sugar < 5) { leg.to = P.z - 12; if (P.z < -320) { for (const it of items) { it.z -= 320; it.obj.position.z = it.z; it.done = false; it.obj.visible = true; all++; } W.canopy(P.z - 60, P.z - 400, 29); } }
    } });
    shadeEl.remove(); countFn = () => "";
    finish(3, way === "shelter" ? () => L("Many small deliveries worked. Sugar still needed water, carbon dioxide and light together.", "Muchas entregas pequeñas funcionaron. El azúcar necesitó agua, dióxido de carbono y luz a la vez.") : () => L("Banking water before the long glide worked. Sugar needed water, carbon dioxide and light together.", "Guardar agua antes del planeo largo funcionó. El azúcar necesitó agua, dióxido de carbono y luz."));
  }

  /* ================= 5: the treetop neighbourhood ================= */
  async function level5() {
    const route = store("sw-route") || "shelter", dest = store("sw-dest") || "wood";
    enter(); W.canopy(30, -300, 31);
    await mission(4, () => L("Time to build. Gather the sugar, then watch the air turn into a treetop village.", "Hora de construir. Junta el azúcar y mira cómo el aire se vuelve una aldea en los árboles."));
    let carried = 0; countFn = () => `\u{1F36F} ${carried} ${L("of", "de")} 6`;
    tell(() => L("Six sugar parcels for the village. Dive and rise to catch them.", "Seis paquetes de azúcar para la aldea. Baja y sube para atraparlos."));
    let items = []; [[0, 6], [-3, 2], [3, 6.5], [0, 2], [-3, 6], [2, 3.5]].forEach(([x, y], i) => gate0(W.sugar, x, y, -20 - i * 15, items, () => carried++));
    await fly(108, items); countFn = () => "";
    enter(); W.canopy(30, -110, 37);
    const big = W.trunk(0, -6, -42, 20, 2.6); W.trunk(-10, -6, -50, 14); W.trunk(10, -6, -54, 15);
    const spots = route === "ridge" ? [[-5, 4, -36], [-3.4, 8.5, -40], [3.4, 9.5, -41], [5, 5, -36], [0, 13, -40]] : [[-5.4, 1, -34], [-2.8, 4.4, -37], [2.8, 3, -35], [5.4, 6, -38], [0, 8.5, -39]];
    const homes = spots.map(([x, y, z], i) => W.house(x, y, z, i % 2 ? "fruit" : dest));
    const spans = spots.slice(1).map((s, i) => W.bridge(spots[i], s));
    W.ribbon([[-10, 9, -20], [-6, 3, -30], [-1.5, 0, -40], [1.5, 6, -39], [-1.5, 11, -40], [2, 15, -40], [9, 14, -26], [-10, 9, -20]]);
    camFix = { p: [0, 9, -8], l: [0, 6, -38], half: 6.6 }; mode = "go"; P.y = 4.5; P.z = -20;
    tell(() => L("Follow the dots: the carbon in this wood came out of the air.", "Sigue los puntos: el carbono de esta madera salió del aire."));
    for (let i = 0; i < homes.length; i++) { homes[i].userData.open(); spans[i - 1] && spans[i - 1].userData.open(); pluck(SCALE[i + 1]); pluck(SCALE[(i + 3) % 7], 0.1); await sleep(0.8); }
    W.flock(0, 11, -38, 20); chord(); await sleep(2.5);
    /* the trail, stop by stop */
    const steps = [() => L("Air: carbon dioxide", "Aire: dióxido de carbono"), () => L("Leaf pore lets it in", "El poro de la hoja lo deja entrar"), () => L("Chloroplast + light + water: sugar", "Cloroplasto + luz + agua: azúcar"), () => L("Phloem carries the sugar", "El floema lleva el azúcar"), () => L("Stem builds cellulose: wood", "El tallo hace celulosa: madera")];
    let n = 1;
    await new Promise((res) => { const g = gen; const draw = () => [`<h4>${L("Where did the wood come from?", "¿De dónde salió la madera?")}</h4><ol class="sw-trail">${steps.slice(0, n).map((f) => `<li>${f()}</li>`).join("")}</ol>${btn("ok", n < steps.length ? L("Follow the carbon", "Seguir el carbono") : L("Finish", "Terminar"))}`, { ok: () => { if (g !== gen) return; pluck(SCALE[n]); if (n < steps.length) { n++; sheet(draw); } else { sheet(null); res(); } } }]; sheet(draw); });
    finish(4, () => L("Most of a tree is built with carbon it took from the air, plus water.", "Casi todo un árbol se construye con carbono que tomó del aire, más agua."));
  }

  /* ---------- menu and levels ---------- */
  const LEVELS = [level1, level2, level3, level4, level5];
  function reset() {
    gen++; waits = []; clearTags(); leg = null; camFix = null; cardFn = null; countFn = () => ""; useAct(null); sheet(null); panel.classList.remove("top");
    G.stage.querySelectorAll(".sw-card,.sw-flash,.sw-shade").forEach((c) => c.remove()); G.bar.innerHTML = ""; G.bar.hidden = true; tell(null); hush(); setPause(false);
    got = all = 0; enter();
  }
  function start(i) {
    const go = () => { reset(); top.hidden = side.hidden = false; mode = "brief"; paintTop(); LEVELS[i](); };
    if (i === 4 && !store("sw-box")) { store("sw-box", "1"); G.closeScreen(); unbox(G, THREE, go); } else go();
  }
  function menu() {
    reset(); mode = "menu"; top.hidden = side.hidden = true;
    W.canopy(30, -160, 2); W.trunk(12, -6, -34, 14); W.house(8, 3, -26).userData.open(); W.co2(-3, 6, -14); W.drop(3, 5, -18); W.sugar(-2, 3, -24);
    G.menu(start, { en: "Surf a leaf sail and turn air into a village.", es: "Surfea en una hoja y convierte el aire en una aldea." });
  }

  /* ---------- pause and language ---------- */
  let pauseEl = null;
  function setPause(on) {
    if (on === hold || (on && mode === "menu")) return; if (on) press(false); hold = on; pauseEl && pauseEl.remove(); pauseEl = null;
    if (on) { voice.pause(); duck(false); pauseEl = el("sw-card", `<div class="sw-big">⏸\uFE0F</div><h3>${L("Paused", "En pausa")}</h3><button type="button" class="pk-btn" data-a="go">${L("Keep flying", "Seguir")}</button><p><button type="button" class="pk-btn alt" data-a="menu">${L("Flights", "Vuelos")}</button></p>`); pauseEl.querySelectorAll("button").forEach((b) => (b.onclick = () => { setPause(false); if (b.dataset.a === "menu") menu(); })); }
  }
  bPause.onclick = () => setPause(true);
  document.addEventListener("visibilitychange", () => document.hidden && setPause(true));
  addEventListener("resize", place);
  G.onLang = () => { hush(); paintTop(); if (mode === "menu") return menu(); tell(guideFn, false); place(); tags.forEach((t) => (t.d.textContent = t.fn())); cardFn && cardFn(); repaint(); if (hold) { setPause(false); setPause(true); } };

  /* ---------- finger and keys: drag anywhere to bank ---------- */
  const bank = (dx) => { if (mode === "fly" && !hold) P.tx = clamp(P.tx + dx * (15 / Math.max(320, Math.min(S.w, S.h))), -M.BOUNDS.x, M.BOUNDS.x); };
  let drag = null;
  S.el.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, id: e.pointerId }; S.el.setPointerCapture(e.pointerId); });
  S.el.addEventListener("pointermove", (e) => { if (!drag || e.pointerId !== drag.id) return; bank(e.clientX - drag.x); drag.x = e.clientX; });
  ["pointerup", "pointercancel"].forEach((n) => S.el.addEventListener(n, (e) => { if (drag && e.pointerId === drag.id) drag = null; }));
  const key = keys({ " ": () => press(true), Escape: () => setPause(!hold) });
  addEventListener("keyup", (e) => e.key === " " && press(false));

  /* ---------- the loop ---------- */
  const camPos = new THREE.Vector3(0, 6, 9), camLook = new THREE.Vector3(), goalPos = new THREE.Vector3(), goalLook = new THREE.Vector3(), v = new THREE.Vector3();
  let paintT = 0, slow = 0, frames = 0;
  S.run((raw) => {
    if (hold || G.paused) return; const dt = Math.min(0.1, raw) * rate; clock += dt; const t = clock;
    if (frames < 120) { frames++; slow += raw; if (frames === 120 && slow / 120 > 0.04) { S.renderer.setPixelRatio(1); S.resize(); } }
    if (mode === "fly" && leg) flyTick(dt, t);
    else if (mode === "menu") { P.x = P.tx = Math.sin(t * 0.4) * 1.5; P.y = 3.4 + Math.sin(t * 0.8) * 0.5; }
    for (const w of waits.slice()) if (w.g === gen && w.test(dt)) { waits.splice(waits.indexOf(w), 1); w.res(); }
    const nx = lerp(P.x, P.tx, 1 - Math.exp(-dt * 7)), vx = dt ? (nx - P.x) / dt : 0; P.x = nx;
    pup.g.position.set(P.x, P.y + Math.sin(t * 2.6) * 0.08, P.z);
    pup.pose(t, { fold: pressing && actFn === FOLD ? 1 : 0, bank: clamp(-vx * 0.08, -0.6, 0.6), pitch: clamp(P.vy * 0.045, -0.35, 0.3), idle: mode !== "fly" });
    if (camFix) { goalPos.set(...camFix.p); goalLook.set(...camFix.l); if (camFix.half) { const need = camFix.half / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect); v.copy(goalPos).sub(goalLook); if (v.length() < need) goalPos.copy(goalLook).add(v.setLength(need)); } }
    else if (mode === "menu") { goalPos.set(P.x + 2.6, P.y + 1.8, P.z + 4.6); goalLook.set(P.x - 0.4, P.y + 0.4, P.z - 4); }
    else { const back = 5.2 + (still ? 0 : (P.speed - 9) * 0.12); goalPos.set(P.x * 0.75, P.y * 0.8 + 2.9, P.z + back); goalLook.set(P.x * 0.88, P.y * 0.88 + 1.1, P.z - 8); }
    const k = snap ? 1 : 1 - Math.exp(-dt * (mode === "fly" ? 9 : 2.5)); snap = false; camPos.lerp(goalPos, k); camLook.lerp(goalLook, k); if (mode === "fly") camPos.z = goalPos.z;
    camera.position.copy(camPos); camera.lookAt(camLook);
    W.update(t, P);
    if (popT > 0 && (popT -= dt) <= 0) pop.className = "sw-pop";
    /* a small flag on the next thing to reach, saying which way to go */
    const aim = mode === "fly" && leg ? leg.items.filter((i) => !i.done && i.z < P.z && i.obj.visible).sort((a, b) => b.z - a.z)[0] : null;
    next.hidden = !aim || !aim.obj.isObject3D || P.z - aim.z > 45;
    if (!next.hidden) { const dy = aim.y - (P.y + 0.6), dx = aim.x - P.x; const word = dy < -1.1 ? "▼ " + L("Dive", "Baja") : dy > 1.1 ? "▲ " + L("Rise", "Sube") : dx < -1.4 ? "◀" : dx > 1.4 ? "▶" : "★"; if (next.textContent !== word) next.textContent = word; v.set(aim.x, aim.y + 1.1, aim.z).project(camera); next.style.transform = `translate(${clamp((v.x * 0.5 + 0.5) * S.w - next.offsetWidth / 2, 4, S.w - next.offsetWidth - 4)}px, ${clamp((-v.y * 0.5 + 0.5) * S.h - 30, guide.hidden ? 34 : guide.offsetTop + guide.offsetHeight + 4, S.h - 150)}px)`; }
    for (const q of tags) { v.copy(q.pos).project(camera); const d = camera.position.distanceTo(q.pos); const on = v.z < 1 && d < 55 && d > 6 && Math.abs(v.x) < 1.5; q.d.hidden = !on; if (on) q.d.style.transform = `translate(${clamp((v.x * 0.5 + 0.5) * S.w, q.d.offsetWidth / 2 + 4, S.w - q.d.offsetWidth / 2 - 4) - q.d.offsetWidth / 2}px, ${clamp((-v.y * 0.5 + 0.5) * S.h, guide.hidden ? 34 : guide.offsetTop + guide.offsetHeight + 4, S.h * 0.66)}px)`; }
    if ((paintT -= raw) <= 0) { paintT = 0.5; paintTop(); }
    paintAct();
  });

  window.__sw = { S, P, W, start, menu, get mode() { return mode; }, get leg() { return leg; }, press, speed(x) { rate = x; } };
  menu();
}
