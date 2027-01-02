/* Foldwater: pilot a paper submarine through a flooded archive, look inside folded animal models with a light beam,
   lead each one to the place its body fits, then build your own two-way key and watch the models split. */
import { createGame } from "../../engine/pl-kit.js?v=8";
import { stage3d, keys } from "../../engine/pl-3d.js?v=2";
import { createMusic } from "../../engine/pl-music.js?v=5";
import { unbox } from "../../engine/pl-mystery.js?v=1";
import * as M from "./sim.js?v=1";
import { world } from "./world.js?v=2";

const G = createGame({ id: "foldwater", name: { en: "Foldwater", es: "Plegamar" }, levels: 5 });
const L = (en, es) => (G.lang === "es" ? es : en), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ICON = ["\u{1F42C}", "\u{1F980}", "\u{1F987}", "\u{1F500}", "\u{1F422}"];
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };

const NAME = { dolphin: ["Dolphin", "Delfín"], shark: ["Shark", "Tiburón"], crab: ["Crab", "Cangrejo"], bat: ["Bat", "Murciélago"], turtle: ["Turtle", "Tortuga"] };
const who = (a) => L(...NAME[a]);
const STATION = {
  air: { test: "lungs", want: true, tag: () => L("Breathing arch: air", "Arco de aire: para respirar"), no: () => L("It has gills and no lungs. At the air arch it cannot get its oxygen.", "Tiene branquias y no tiene pulmones. En el arco de aire no consigue oxígeno.") },
  gills: { test: "lungs", want: false, tag: () => L("Gill current: flowing water", "Corriente de branquias: agua"), no: () => L("It has lungs and no gills. It must come up to the air to breathe.", "Tiene pulmones y no tiene branquias. Debe subir a la superficie a respirar.") },
  rail: { test: "backbone", want: true, tag: () => L("Support rail: for a backbone", "Riel: para una columna"), no: () => L("It has no backbone to clip onto the rail. Its support is outside.", "No tiene columna para engancharse al riel. Su soporte está por fuera.") },
  joints: { test: "backbone", want: false, tag: () => L("Jointed track: outer case", "Pista articulada: caparazón"), no: () => L("This track is for a jointed outer case. This one is held up from inside.", "Esta pista es para una cubierta articulada. A este lo sostiene algo por dentro.") },
  milk: { test: "milk", want: true, tag: () => L("Milk fountain: milk for young", "Fuente de leche: para las crías"), no: () => L("Its young get no milk. Swimming like a dolphin does not make it a mammal.", "Sus crías no toman leche. Nadar como un delfín no lo convierte en mamífero.") },
  nomilk: { test: "milk", want: false, tag: () => L("Pearl cove: no milk", "Cala de perlas: sin leche"), no: () => L("This one feeds its young milk. It belongs by the milk fountain.", "Este alimenta a sus crías con leche. Su sitio está junto a la fuente de leche.") },
};
const CLUE = {
  lungs: {
    dolphin: () => L("Look inside the dolphin: two lungs. It has to reach air to breathe.", "Mira dentro del delfín: dos pulmones. Necesita llegar al aire para respirar."),
    shark: () => L("Look inside the shark: gills. Water flowing over them brings it oxygen.", "Mira dentro del tiburón: branquias. El agua que pasa por ellas le da oxígeno."),
  },
  backbone: {
    crab: () => L("Inside the crab there is no backbone. Its jointed case is on the outside.", "Dentro del cangrejo no hay columna. Su cubierta articulada está por fuera."),
    shark: () => L("The shark has a backbone made of cartilage, the bendy stuff in your ears.", "El tiburón tiene columna de cartílago, el material flexible de tus orejas."),
    dolphin: () => L("The dolphin has a backbone made of bone, running from head to tail.", "El delfín tiene una columna de hueso que va de la cabeza a la cola."),
  },
  milk: {
    bat: () => L("This bat is a museum model. It flies, has a backbone and feeds its young milk.", "Este murciélago es un modelo de museo. Vuela, tiene columna y da leche a sus crías."),
    dolphin: () => L("The dolphin swims, breathes with lungs and feeds its young milk.", "El delfín nada, respira con pulmones y alimenta a sus crías con leche."),
    shark: () => L("The shark swims like the dolphin, but it does not make milk.", "El tiburón nada como el delfín, pero no produce leche."),
  },
};
const TEST = { backbone: ["Backbone?", "¿Columna?"], lungs: ["Lungs?", "¿Pulmones?"], milk: ["Milk for young?", "¿Leche?"], shell: ["Shell?", "¿Caparazón?"], swims: ["Swims?", "¿Nada?"] };
const ask = (t) => L(...TEST[t]);

const S = await stage3d(G, { sky: 0x0a1240, fov: 52 });
if (S) boot();

function boot() {
  const { THREE, camera } = S, W = world(S);
  const music = createMusic(G, { vol: 0.3 });
  addEventListener("pointerdown", () => music.start(), { once: true });
  const sub = W.sub(), P = { x: 0, y: 1.6, z: 0 }, goal = { x: 0, z: 0 };

  /* ---------- screen furniture ---------- */
  const el = (cls, html = "", tag = "div") => { const d = document.createElement(tag); d.className = cls; d.innerHTML = html; G.stage.append(d); return d; };
  const top = el("fw-top"), where = el("fw-chip fw-where"), fins = el("fw-chip"), count = el("fw-chip"); top.append(where, fins, count);
  const guide = el("fw-guide"), line = document.createElement("span"), hear = document.createElement("button"); hear.type = "button"; hear.className = "fw-hear"; hear.textContent = "\u{1F50A}"; guide.append(line, hear);
  const pop = el("fw-pop"), tagBox = el("fw-tags"), side = el("fw-side"), panel = el("fw-panel"); panel.hidden = true;
  const bPause = document.createElement("button"); bPause.type = "button"; bPause.textContent = "⏸️"; side.append(bPause);
  const bBeam = el("fw-beam", "", "button"); bBeam.type = "button"; bBeam.hidden = true;

  /* ---------- recorded voice and little notes ---------- */
  const clips = { en: {}, es: {} }, voice = new Audio(); let wanted = null;
  fetch("audio/captions.json").then((r) => r.json()).then((j) => { for (const l in j) for (const k in j[l]) clips[l][j[l][k]] = `audio/${l}-${k}.mp3`; if (wanted) say(wanted); }).catch(() => {});
  const duck = (on) => music.duck && music.duck(on);
  const hush = () => { wanted = null; voice.pause(); duck(false); };
  function say(fn) { hush(); if (!G.sfx.isOn() || !fn) return; wanted = fn; const src = clips[G.lang][fn()]; if (!src) return; voice.src = src; voice.play().then(() => duck(true)).catch(() => {}); }
  voice.onended = voice.onerror = () => duck(false);
  G.sfx.onChange((on) => !on && hush());
  let actx = null;
  function pluck(hz, at = 0, vol = 0.11, type = "sine") {
    if (!G.sfx.isOn()) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + at; o.type = type; o.frequency.value = hz; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.8); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.85); } catch {}
  }
  const SCALE = [392, 440, 523, 587, 659, 784, 880];
  const chord = () => [392, 494, 587, 784].forEach((h, i) => pluck(h, i * 0.08));
  const fold = () => { for (let i = 0; i < 6; i++) pluck(1500 + Math.random() * 900, i * 0.035, 0.035, "square"); };
  const buzz = (ms) => navigator.vibrate && navigator.vibrate(ms);

  /* ---------- the flow ---------- */
  let gen = 0, mode = "menu", hold = false, clock = 0, rate = 1, slips = 0, popT = 0, note = 0, finN = 0;
  let waits = [], tags = [], models = [], guideFn = null, cardFn = null, panelFn = null, camFix = null, snap = true, beam = false, steering = false, whereFn = null, countFn = () => "";
  const until = (test) => { const g = gen; return new Promise((res) => waits.push({ g, test, res })); };
  const sleep = (sec) => { let t = 0; return until((dt) => (t += dt) >= sec); };
  const place = () => { panel.style.top = panel.classList.contains("top") && innerHeight > 500 && !guide.hidden ? `${guide.offsetTop + guide.offsetHeight + 6}px` : ""; };
  function tell(fn, speak = true) { guideFn = fn; line.textContent = fn ? fn() : ""; guide.hidden = !fn; place(); if (fn && speak) say(fn); }
  hear.onclick = () => guideFn && say(guideFn);
  const shout = (text) => { pop.textContent = text; pop.className = "fw-pop on"; popT = 1.8; };
  const paintTop = () => {
    where.textContent = whereFn ? whereFn() : L("Paper archive", "Archivo de papel");
    fins.textContent = `${L("New fins", "Aletas nuevas")}: ${finN}`; count.textContent = countFn() || ""; count.hidden = !count.textContent;
    const under = `${top.offsetTop + top.offsetHeight + 4}px`; if (!top.hidden && guide.style.top !== under) { guide.style.top = under; place(); }
    bPause.setAttribute("aria-label", L("Pause", "Pausa")); hear.setAttribute("aria-label", L("Read it to me", "Léemelo"));
    bBeam.textContent = `\u{1F526} ${beam ? L("Light off", "Apagar luz") : L("Light beam", "Rayo de luz")}`; bBeam.setAttribute("aria-pressed", String(beam));
  };
  function setBeam(on) { beam = on; sub.beam.visible = on; bBeam.classList.toggle("on", on); if (!on) models.forEach((m) => m.inside(false)); paintTop(); }
  bBeam.onclick = () => { if (hold) return; setBeam(!beam); pluck(beam ? 880 : 440); };

  const tag = (x, y, z, fn, cls = "") => { const d = document.createElement("div"); d.className = "fw-tag " + cls; d.textContent = fn(); tagBox.append(d); const t = { d, pos: new THREE.Vector3(x, y, z), fn }; tags.push(t); return t; };
  const clearTags = () => { tags.forEach((t) => t.d.remove()); tags = []; };
  const untag = (t) => { t.d.remove(); tags = tags.filter((q) => q !== t); };
  function sheet(draw) { panelFn = draw; if (!draw) { panel.hidden = true; panel.innerHTML = ""; panel.classList.remove("top"); return; } const [html, on = {}] = draw(); panel.innerHTML = html; panel.hidden = false; panel.querySelectorAll("[data-a]").forEach((b) => { const fn = on[b.dataset.a]; if (fn) b.onclick = () => fn(b); }); }
  const repaint = () => panelFn && sheet(panelFn);
  const btn = (a, text, o = "") => `<button type="button" class="pk-btn ${o}" data-a="${a}">${text}</button>`;
  const choose = (opts, extra) => new Promise((res) => { const g = gen; sheet(() => [`${extra ? extra() : ""}<div class="fw-row">${opts.map(([, fn], i) => btn("c" + i, fn(), i ? "alt" : "")).join("")}</div>`, Object.fromEntries(opts.map(([v], i) => ["c" + i, () => { if (g !== gen) return; sheet(null); chord(); res(v); }]))]); });

  function mission(i, textFn) {
    mode = "brief"; const g = gen;
    return new Promise((resolve) => { let c; cardFn = () => { c && c.remove(); c = el("fw-card", `<div class="fw-big">${ICON[i]}</div><h3>${textFn()}</h3><button type="button" class="pk-btn">${L("Dive", "Sumergirse")}</button>`); c.querySelector("button").onclick = () => { if (g !== gen) return; c.remove(); cardFn = null; hush(); chord(); mode = "go"; resolve(); }; }; cardFn(); say(textFn); });
  }
  const ding = () => { pluck(SCALE[note % 7]); pluck(SCALE[(note + 2) % 7], 0.09); pluck(SCALE[(note++ + 4) % 7], 0.18); buzz(15); };
  const newFin = () => { finN++; sub.addFin(); paintTop(); };
  const stars = () => (slips === 0 ? 3 : slips <= 2 ? 2 : 1);
  async function finish(i, textFn) {
    mode = "landing"; bBeam.hidden = true; setBeam(false); sheet(null); tell(null); chord(); shout(L("Folded!", "¡Plegado!")); await sleep(1.2);
    mode = "done"; tagBox.style.visibility = "hidden"; say(textFn); G.win(i, stars(), textFn(), start); paintTop();
  }
  const enter = () => { W.clear(); clearTags(); models = []; sub.clearFins(); finN = 0; Object.assign(P, { x: 0, y: 1.6, z: 2 }); goal.x = 0; goal.z = 2; sub.g.rotation.y = 0; camFix = null; snap = true; W.archive(12, -44); };
  const view = (p, l, half = 0) => (camFix = { p, l, half });
  const model = (kind, x, y, z, s = 1) => { const m = W.animal(kind, W.group(), s); m.g.position.set(x, y, z); m.to = new THREE.Vector3(x, y, z); m.face = 0; models.push(m); return m; };
  const dist = (x, z) => Math.hypot(P.x - x, P.z - z);

  /* ---------- rides 1 to 3: find a model, look inside, lead it to the place its body fits ---------- */
  async function lead(queue, test, places) {
    const st = places.map(([kind, x, z]) => { const s = W.station(kind, x, z); tag(x, 3.6, z, STATION[kind].tag); return { ...STATION[kind], kind, s, x, z, n: 0 }; });
    let done = 0; countFn = () => `${L("Models placed", "Modelos colocados")}: ${done} ${L("of", "de")} ${queue.length}`; paintTop();
    for (const kind of queue) {
      W.plinth(0, -4);
      const m = model(kind, 0, 1.4, -4, 0.9); m.curl(0.55); const nt = tag(0, 3, -4, () => who(kind));
      setBeam(false);
      tell(done ? () => L("Another folded model waits. Steer the submarine up to it.", "Espera otro modelo plegado. Lleva el submarino hasta él.") : () => L("Steer into the current. Touch the water where you want to go.", "Entra en la corriente. Toca el agua hacia donde quieras ir."));
      await until(() => dist(0, -4) < 2.4);
      fold(); chord(); let k = 0.55; await until((dt) => { k = Math.min(1, k + dt * 1.8); m.curl(k); return k >= 1; });
      m.follow = true; nt.follow = m;
      tell(() => L("Press the light beam button to look inside this model.", "Pulsa el botón del rayo de luz para mirar dentro del modelo."));
      await until(() => beam);
      tell(CLUE[test][kind]); let inZone = null, wait = 0;
      for (;;) {
        await until((dt) => { const z = st.find((q) => dist(q.x, q.z) < 2.2); if (!z) { wait = 0; return false; } inZone = z; return (wait += dt) > 0.35; });
        wait = 0;
        if (M.fits(kind, inZone)) break;
        slips++; m.follow = false; m.g.scale.setScalar(0.9); inZone.s.pulse(); pluck(180, 0, 0.16, "triangle"); tell(inZone.no);
        fold(); let c = 1; await until((dt) => { c -= dt * 2; m.curl(c); return c <= 0; }); m.boat(true); m.curl(1); m.to.set(0, 1.4, -4); m.speed = 1.4;
        await until(() => m.g.position.distanceTo(m.to) < 0.4); m.boat(false); fold(); m.speed = 0; m.follow = true;
        tell(() => L("It floated back as a paper boat. Bring it to the other place.", "Volvió flotando como un barco de papel. Llévalo al otro sitio."));
        await until(() => !st.some((q) => dist(q.x, q.z) < 2.6));
      }
      m.follow = false; m.g.scale.setScalar(0.9); inZone.s.pulse(); const n = inZone.n++; m.to.set(inZone.x + [0, -1.1, 1.1][n % 3], 1.6 + n * 0.35, inZone.z - 0.4 - n * 0.5); m.speed = 3; untag(nt);
      done++; ding(); newFin(); shout(`${who(kind)} ✓`);
      await sleep(1.4);
    }
    countFn = () => "";
  }
  async function level1() {
    enter();
    await mission(0, () => L("The archive is flooded. Two animal models are folded shut. Help each one breathe.", "El archivo está inundado. Dos modelos de animales están plegados. Ayuda a cada uno a respirar."));
    await lead(["dolphin", "shark"], "lungs", [["air", -3.8, -12], ["gills", 3.8, -12]]);
    finish(0, () => L("Both live in water, but lungs take oxygen from air and gills take it from water.", "Los dos viven en el agua, pero los pulmones toman oxígeno del aire y las branquias del agua."));
  }
  async function level2() {
    enter();
    await mission(1, () => L("A support rail holds models with a backbone. Sort a crab, a shark and a dolphin.", "Un riel sostiene a los modelos con columna. Clasifica un cangrejo, un tiburón y un delfín."));
    await lead(["crab", "shark", "dolphin"], "backbone", [["joints", -3.8, -12], ["rail", 3.8, -12]]);
    finish(1, () => L("A backbone can be bone or cartilage. The crab has none: its support is outside.", "Una columna puede ser de hueso o de cartílago. El cangrejo no tiene: su soporte está fuera."));
  }
  async function level3() {
    enter();
    await mission(2, () => L("A bat glides in from the dry gallery. Which of these models feed their young milk?", "Un murciélago llega planeando desde la galería seca. ¿Qué modelos dan leche a sus crías?"));
    await lead(["bat", "shark", "dolphin"], "milk", [["milk", -3.8, -12], ["nomilk", 3.8, -12]]);
    finish(2, () => L("The bat flies and the dolphin swims, yet milk joins them as mammals.", "El murciélago vuela y el delfín nada, pero la leche los une como mamíferos."));
  }

  /* ---------- rides 4 and 5: build the key. A gate asks one question and the school splits by itself ---------- */
  const ROOT = { x: 0, z: -3 };
  function layout(t, x = ROOT.x, z = ROOT.z, depth = 0, out = []) {
    out.push({ t, x, z, depth });
    if (t.test) { const dx = [3.2, 1.7, 0.95][depth] || 0.7; layout(t.yes, x - dx, z - 4.2, depth + 1, out); layout(t.no, x + dx, z - 4.2, depth + 1, out); }
    return out;
  }
  function arrange(tree) {
    for (const n of layout(tree)) if (!n.t.test) n.t.group.forEach((a, i) => { const m = models.find((q) => q.kind === a), k = n.t.group.length; if (!m) return; m.to.set(n.x + (i - (k - 1) / 2) * (k > 2 ? 1.15 : 1.35), 1.5 + (i % 2) * 0.7, n.z - (k > 1 ? 0.4 * (i % 2) : 0)); m.speed = 3.2; });
  }
  async function gateUp(tree, n, test) {
    const at = layout(tree).find((q) => q.t === n); W.gate(test, at.x, 2.4, at.z - 1.2, at.depth ? 0.7 : 0.9); const t = tag(at.x, 4.2 - at.depth * 0.3, at.z - 1.2, () => ask(test), "ask"); fold();
    const split = M.grow(n, test);
    if (!split) return { split, t };
    const kids = layout(tree).filter((q) => q.t === n.yes || q.t === n.no);
    kids.forEach((q, i) => { W.branch([at.x, 0.2, at.z - 1.2], [q.x, 0.2, q.z], i ? 0xff7ac8 : 0x7affb0); tag((at.x + q.x) / 2, 0.5, (at.z - 1.2 + q.z) / 2, i ? () => L("No", "No") : () => L("Yes", "Sí"), i ? "no" : "yes"); });
    arrange(tree); ding(); return { split, t };
  }
  const school = (group) => { models = []; group.forEach((a, i) => { const m = model(a, (i - (group.length - 1) / 2) * 1.4, 1.5 + (i % 2) * 0.6, ROOT.z + 2.5, 0.62); m.inside(false); }); };
  const overview = () => view([0, 12.5, 7.5], [0, 0.4, -7.2], 5.4);
  /* the player keeps adding gates until nobody is stuck */
  async function build(tree, cards, notFirst) {
    for (;;) {
      const n = M.stuck(tree); if (!n) return;
      const names = () => n.group.map(who).join(", ");
      countFn = () => `${L("Still together", "Aún juntos")}: ${n.group.length}`; paintTop();
      const test = await choose(cards.filter((c) => n !== tree || c !== notFirst).map((c) => [c, () => ask(c)]), () => `<p class="fw-lead">${L("Put a gate in front of", "Pon una puerta delante de")}: <b>${names()}</b></p>`);
      const here = layout(tree).find((q) => q.t === n);
      const { split, t } = await gateUp(tree, n, test);
      if (split) await sleep(1.6);
      else {
        slips++; const yes = n.group.every((a) => M.ANIMALS[a][test]);
        tell(test === "swims" ? () => L("They all swim, so this gate splits nothing. Swimming does not sort them.", "Todos nadan, así que esta puerta no separa a nadie. Nadar no sirve para clasificarlos.") : () => L("They all give the same answer, so this gate splits nothing. Try another.", "Todos dan la misma respuesta, así que la puerta no separa a nadie. Prueba otra."));
        const old = models.filter((m) => n.group.includes(m.kind)).map((m) => [m, m.to.clone()]);
        old.forEach(([m], i) => { m.to.set(here.x + (yes ? -2.4 : 2.4) + (i - 1) * 0.8, 1.6 + (i % 2) * 0.5, here.z - 3); m.speed = 3.2; });
        await sleep(2.6); old.forEach(([m, v]) => m.to.copy(v)); untag(t); await sleep(1.2); tell(guideNow);
      }
    }
  }
  let guideNow = null;
  const map = (tree) => { const walk = (t) => (t.test ? `<li><b>${ask(t.test)}</b><ul><li class="yes">${L("Yes", "Sí")}<ul>${walk(t.yes)}</ul></li><li class="no">${L("No", "No")}<ul>${walk(t.no)}</ul></li></ul></li>` : `<li>${t.group.map(who).join(" + ")}</li>`); return `<ul class="fw-map">${walk(tree)}</ul>`; };
  async function fresh(group) { W.clear(); clearTags(); models = []; W.archive(12, -44); P.x = 0; P.z = 5; goal.x = 0; goal.z = 5; school(group); overview(); snap = true; }

  async function level4() {
    enter();
    await mission(3, () => L("Now you build the key. Each gate asks one question and the models split by themselves.", "Ahora construyes tú la clave. Cada puerta hace una pregunta y los modelos se separan solos."));
    const group = ["crab", "shark", "dolphin"], cards = ["backbone", "swims", "lungs", "milk"], keysMade = [];
    for (let round = 0; round < 2; round++) {
      await fresh(group);
      guideNow = round ? () => L("Build it again, starting with a different question. There is more than one good key.", "Constrúyela otra vez empezando con otra pregunta. Hay más de una clave buena.") : () => L("Choose a gate. Go on until every model has a place of its own.", "Elige una puerta. Sigue hasta que cada modelo tenga su propio sitio.");
      tell(guideNow);
      const tree = M.node(group);
      await build(tree, cards, round ? keysMade[0].test : null);
      keysMade.push(tree); countFn = () => ""; newFin(); chord(); shout(L("Everyone sorted!", "¡Todos clasificados!"));
      await sleep(1); await choose([["ok", () => (round ? L("Finish", "Terminar") : L("Another way", "Otra forma"))]], () => map(tree));
    }
    finish(3, () => L("Two different keys both worked. A good question is one that splits the group.", "Dos claves distintas funcionaron. Una buena pregunta es la que separa al grupo."));
  }

  async function level5() {
    enter();
    await mission(4, () => L("A turtle model has arrived. Watch what it does to a key that only checks lungs.", "Ha llegado un modelo de tortuga. Mira qué le pasa a una clave que solo revisa pulmones."));
    /* the old key, then the turtle jams it */
    const group = ["crab", "shark", "dolphin", "turtle"]; await fresh(group); const old = M.node(group);
    tell(() => L("The old key asks about a backbone, then about lungs. Watch the turtle.", "La clave antigua pregunta por la columna y luego por los pulmones. Mira la tortuga."));
    await sleep(1); await gateUp(old, old, "backbone"); await sleep(1.8); await gateUp(old, M.stuck(old), "lungs"); await sleep(2.2);
    shout(L("Jammed!", "¡Atasco!")); fold(); pluck(160, 0, 0.18, "triangle");
    guideNow = () => L("The dolphin and the turtle both have lungs. Unfold a new branch to part them.", "El delfín y la tortuga tienen pulmones. Despliega una rama nueva para separarlos.");
    tell(guideNow);
    await build(old, ["lungs", "shell", "milk"]);
    newFin(); chord(); shout(L("Route restored!", "¡Ruta abierta!")); countFn = () => "";
    await sleep(0.8); await choose([["ok", () => L("Build my own key", "Hacer mi clave")]], () => map(old));
    /* a key of your own, from any first clue */
    await fresh(group);
    guideNow = () => L("Build your own key for all four. Start with any question you like.", "Haz tu propia clave para los cuatro. Empieza con la pregunta que quieras.");
    tell(guideNow);
    const tree = M.node(group); await build(tree, ["backbone", "shell", "lungs", "milk", "swims"]); countFn = () => ""; newFin(); store("fw-key", M.signature(tree));
    await bloom(tree);
    finish(4, () => L("Your reef is a key anyone can follow: one question, two ways, until each stands alone.", "Tu arrecife es una clave que cualquiera puede seguir: una pregunta, dos caminos, hasta quedar solos."));
  }
  /* the finale: the reef blooms into the player's own branching guide, and a crab conducts with two spoons */
  async function bloom(tree) {
    chord(); const nodes = layout(tree);
    nodes.forEach((n, i) => { W.coral(n.x - 0.7, -0.3, n.z - 1.4, 1.1, i + 2); W.coral(n.x + 0.8, -0.3, n.z - 1, 0.9, i + 5); });
    W.fan(-4.6, 0, -17, 3.6, -1); W.fan(4.6, 0, -17, 3.6, 1);
    const maestro = model("crab", 0, 1.1, 1.2, 0.85); maestro.maestro = true;
    const spoon = new THREE.MeshStandardMaterial({ color: 0xd8e8ff, emissive: 0x6a7a9a, metalness: 0.7, roughness: 0.2 });
    const spoons = [-1, 1].map((k) => { const g = new THREE.Group(), h = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, k > 0 ? 0.8 : 1.25, 6), spoon), b = new THREE.Mesh(new THREE.SphereGeometry(k > 0 ? 0.24 : 0.14, 10, 8), spoon); b.position.y = h.geometry.parameters.height / 2 + 0.1; b.scale.set(1, 1.3, 0.4); g.add(h, b); g.position.set(k * 1.05, 0.7, -0.5); maestro.g.add(g); return [g, k]; });
    tell(() => L("The reef has folded into the key you built. The crab conducts the music.", "El arrecife se ha plegado en la clave que hiciste. El cangrejo dirige la música."));
    let beat = 0, bt = 0, tt = 0;
    until((dt) => { if (mode !== "go") return true; tt += dt; spoons.forEach(([g, k]) => (g.rotation.z = k * (0.35 + Math.sin(tt * (k > 0 ? 7 : 5)) * 0.5))); if ((bt += dt) > 0.3) { bt = 0; pluck(SCALE[[0, 2, 4, 5, 4, 2, 3, 1][beat++ % 8]], 0, 0.06); } return false; });
    await sleep(3.5); await choose([["ok", () => L("Finish", "Terminar")]], () => map(tree));
  }

  /* ---------- menu and rides ---------- */
  const LEVELS = [level1, level2, level3, level4, level5];
  function reset() {
    gen++; waits = []; camFix = null; cardFn = null; countFn = () => ""; whereFn = null; steering = false; guideNow = null; sheet(null);
    G.stage.querySelectorAll(".fw-card").forEach((c) => c.remove()); G.bar.innerHTML = ""; G.bar.hidden = true; tell(null); hush(); setPause(false); setBeam(false);
    slips = 0;
  }
  function start(i) { tagBox.style.visibility = "";
    const go = () => { reset(); top.hidden = side.hidden = false; bBeam.hidden = i > 2; mode = "brief"; paintTop(); LEVELS[i](); };
    if (i === 4 && !store("fw-box")) { store("fw-box", "1"); G.closeScreen(); unbox(G, THREE, go); } else go();
  }
  function menu() {
    reset(); mode = "menu"; top.hidden = side.hidden = bBeam.hidden = true; enter();
    model("dolphin", -2.6, 3.4, -8); model("shark", 3.4, 2, -13); model("turtle", -3, 1.4, -15); W.station("milk", 4, -17);
    G.menu(start, { en: "Pilot a paper submarine and sort the animals of a flooded archive.", es: "Pilota un submarino de papel y clasifica los animales de un archivo inundado." });
  }

  /* ---------- pause and language ---------- */
  let pauseEl = null;
  function setPause(on) {
    if (on === hold || (on && mode === "menu")) return; hold = on; steering = false; pauseEl && pauseEl.remove(); pauseEl = null;
    if (on) { voice.pause(); duck(false); pauseEl = el("fw-card", `<div class="fw-big">⏸️</div><h3>${L("Paused", "En pausa")}</h3><button type="button" class="pk-btn" data-a="go">${L("Keep swimming", "Seguir")}</button><p><button type="button" class="pk-btn alt" data-a="menu">${L("Dives", "Inmersiones")}</button></p>`); pauseEl.querySelectorAll("button").forEach((b) => (b.onclick = () => { setPause(false); if (b.dataset.a === "menu") menu(); })); }
  }
  bPause.onclick = () => setPause(true);
  document.addEventListener("visibilitychange", () => document.hidden && setPause(true));
  addEventListener("resize", place);
  G.onLang = () => { hush(); paintTop(); if (mode === "menu") return menu(); tell(guideFn, false); tags.forEach((t) => (t.d.textContent = t.fn())); cardFn && cardFn(); repaint(); place(); if (hold) { setPause(false); setPause(true); } };

  /* ---------- touch the water and the submarine swims there; arrows work too ---------- */
  const ray = new THREE.Raycaster(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.6), hit = new THREE.Vector3(), ndc = new THREE.Vector2();
  const free = () => !hold && mode === "go" && !camFix;
  function aim(e) {
    const r = S.el.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(floor, hit)) { goal.x = clamp(hit.x, -6, 6); goal.z = clamp(hit.z, -16, 4); } else { goal.x = clamp(P.x + ndc.x * 6, -6, 6); goal.z = clamp(P.z - 6, -16, 4); }
  }
  S.el.addEventListener("pointerdown", (e) => { if (!free()) return; steering = e.pointerId; S.el.setPointerCapture(e.pointerId); aim(e); pluck(660, 0, 0.03); });
  S.el.addEventListener("pointermove", (e) => { if (steering === e.pointerId && free()) aim(e); });
  ["pointerup", "pointercancel"].forEach((n) => S.el.addEventListener(n, (e) => { if (steering === e.pointerId) steering = false; }));
  const key = keys({ Escape: () => setPause(!hold), " ": () => !bBeam.hidden && bBeam.onclick() });

  /* ---------- the loop ---------- */
  const camPos = new THREE.Vector3(0, 5, 10), camLook = new THREE.Vector3(), gp = new THREE.Vector3(), gl = new THREE.Vector3(), v = new THREE.Vector3();
  let paintT = 0, slowF = 0, frames = 0;
  S.run((raw) => {
    if (hold || G.paused) return; const dt = Math.min(0.1, raw) * rate; clock += dt; const t = clock;
    if (frames < 150) { frames++; slowF += raw; if (frames === 150 && slowF / 150 > 0.038) { S.renderer.setPixelRatio(1); if (slowF / 150 > 0.048) S.renderer.shadowMap.enabled = false; S.resize(); } }
    if (free()) {
      const kx = (key.ArrowRight || key.d ? 1 : 0) - (key.ArrowLeft || key.a ? 1 : 0), kz = (key.ArrowDown || key.s ? 1 : 0) - (key.ArrowUp || key.w ? 1 : 0);
      if (kx || kz) { goal.x = clamp(P.x + kx * 2.5, -6, 6); goal.z = clamp(P.z + kz * 2.5, -16, 4); }
    }
    for (const w of waits.slice()) if (w.g === gen && w.test(dt)) { waits.splice(waits.indexOf(w), 1); w.res(); }
    const dx = goal.x - P.x, dz = goal.z - P.z, d = Math.hypot(dx, dz), step = Math.min(d, Math.min(6.5, d * 2.6) * dt);
    let turn = 0;
    if (d > 0.05) { P.x += (dx / d) * step; P.z += (dz / d) * step; if (d > 0.4 && mode !== "menu") { const want = Math.atan2(-dx, -dz), diff = Math.atan2(Math.sin(want - sub.g.rotation.y), Math.cos(want - sub.g.rotation.y)); sub.g.rotation.y += diff * Math.min(1, dt * 5); turn = diff * 0.4; } }
    else if (mode !== "menu") sub.g.rotation.y += Math.atan2(Math.sin(-sub.g.rotation.y), Math.cos(-sub.g.rotation.y)) * Math.min(1, dt * 1.5);
    sub.g.position.set(P.x, P.y, P.z); sub.pose(t, dt, dt ? step / dt : 0, still ? 0 : turn);
    for (const m of models) {
      const p = m.g.position; let mv = 0, mz = 0;
      if (m.follow) { v.set(P.x + (P.x > 1.5 ? -2.3 : 2.3), 2.8, P.z - 0.8); m.g.scale.setScalar(1.2); mv = v.x - p.x; mz = v.z - p.z; p.lerp(v, 1 - Math.exp(-dt * 4.5)); if (beam) m.inside(true); }
      else if (m.speed) { v.copy(m.to).sub(p); mv = v.x; mz = v.z; const len = v.length(); if (len > 0.03) p.addScaledVector(v, Math.min(1, (m.speed * dt) / len)); else m.speed = 0; }
      const moving = Math.hypot(mv, mz) > 0.5, face = moving ? Math.atan2(-mv, -mz) : m.maestro ? Math.PI : mode === "menu" ? -1.2 : m.follow ? -0.9 : -0.75;
      m.g.rotation.y += Math.atan2(Math.sin(face - m.g.rotation.y), Math.cos(face - m.g.rotation.y)) * Math.min(1, dt * 3);
      m.pose(still ? 0 : t + p.x);
      if (mode === "menu") p.y = m.to.y + Math.sin(t * 0.8 + m.to.x) * 0.25;
    }
    if (camFix) { gp.set(...camFix.p); gl.set(...camFix.l); if (camFix.half) { const need = camFix.half / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect); v.copy(gp).sub(gl); if (v.length() < need) gp.copy(gl).add(v.setLength(Math.min(need, 36))); } }
    else if (mode === "menu") { gp.set(2.4, 3.6, 7.5); gl.set(-0.4, 2, -4); }
    else { gp.set(P.x * 0.75, 7, P.z + 10); gl.set(P.x * 0.8, 0.9, P.z - 4.5); }
    const k = snap ? 1 : 1 - Math.exp(-dt * 3); snap = false; camPos.lerp(gp, k); camLook.lerp(gl, k); camera.position.copy(camPos); camera.lookAt(camLook);
    const beside = !panel.hidden && S.h < 460 && S.w > S.h ? Math.round(S.w * 0.22) : 0, above = !panel.hidden && !beside && camFix ? Math.round(panel.offsetHeight * 0.35) : 0;
    if (beside || above) camera.setViewOffset(S.w, S.h, beside, above, S.w, S.h); else if (camera.view && camera.view.enabled) camera.clearViewOffset();
    W.update(t, P, camera);
    if (popT > 0 && (popT -= dt) <= 0) pop.className = "fw-pop";
    const lo = guide.hidden ? 34 : guide.offsetTop + guide.offsetHeight + 4, placed = [];
    for (const q of tags) {
      if (q.follow) q.pos.set(q.follow.g.position.x, q.follow.g.position.y + 1.5, q.follow.g.position.z);
      v.copy(q.pos).project(camera); const dd = camera.position.distanceTo(q.pos), on = v.z < 1 && dd < 46 && Math.abs(v.x) < 1.35; q.d.hidden = !on; if (!on) continue;
      const w = q.d.offsetWidth, h = q.d.offsetHeight, x = clamp((v.x * 0.5 + 0.5) * S.w - w / 2, 4, S.w - w - 4), hi = panel.hidden || panel.classList.contains("top") || beside ? S.h * 0.76 : Math.max(lo, panel.offsetTop - h - 4);
      let y = clamp((-v.y * 0.5 + 0.5) * S.h - h / 2, lo, hi); for (const o of placed) if (x < o.x + o.w && x + w > o.x && y < o.y + o.h && y + h > o.y) y = o.y + o.h + 2;
      placed.push({ x, y, w, h }); q.d.style.transform = `translate(${x}px, ${y}px)`;
    }
    if ((paintT -= raw) <= 0) { paintT = 0.4; paintTop(); }
  });

  window.__fw = { S, P, W, goal, start, menu, setBeam, get mode() { return mode; }, get beam() { return beam; }, speed(x) { rate = x; } };
  menu();
}
