/* Selection Pressure: UI, rendering and the field notebook around sim.js. Canvas 2D "field station" visualisation:
   textured soil you can paint, beetles with shaded bodies and animated legs, hawk shadows that hunt by sight, live charts. EN + ES. */
import { createWorld, step, paint, setAllTone, toneAt, conspicuity, sample, histogram, syncHawks, W, H, GW, GH } from "./sim.js?v=1";
import { sfx, muteButton } from "../../engine/game/audio.js?v=29";

const qs = new URLSearchParams(location.search);
let lang = qs.get("lang") === "es" || (!qs.get("lang") && localStorage.getItem("pl-lang") === "es") ? "es" : "en";
const STR = {
  en: { back: "Play Lab", introTitle: "Shape a habitat. Watch evolution happen.", introBody: "A colony of beetles lives here. Each one is slightly different, and its colour is passed on to its young. Hungry hawks hunt by sight. You cannot control the beetles, only their world. Paint the ground, add or remove hawks, change the food, and see what the colony becomes.", start: "Start",
    habitat: "Habitat", paint: "Paint the ground", dark: "Dark", light: "Light", size: "Brush size", hawks: "Hawks", food: "Food", drought: "Drought", reset: "New colony", colour: "Colour of the colony", chartNote: "Top: how many beetles of each shade. Bottom: the average colour over time (and the number of beetles in white).", notebook: "Field notebook", goals: "Challenges",
    gen: "Generation", beetles: "Beetles", day: "Day", vis: "Hawks can spot it here:", colourWord: "Colour", speedWord: "Speed", darkW: "dark", lightW: "light", gen1: "Generation",
    predictQ: "Make a prediction: what will happen to the average colour?", pDarker: "Darker", pSame: "The same", pLighter: "Lighter", pDone: (p, r) => `You predicted "${p}". It became ${r}.`, rDarker: "darker", rLighter: "lighter", rSame: "about the same",
    noteStart: "Every beetle is a little different. Tap one to see its colour and how easily a hawk could see it.",
    n_change: "You changed the habitat. Give it a few generations and watch the colour chart.",
    n_selDark: "Dark beetles on dark ground are hard to see, so hawks catch fewer of them. They live longer and have more young, and colour is inherited. The colony moves darker. That is natural selection.",
    n_selLight: "Light beetles on light ground blend in, so more of them survive to breed. Their young are light too, so the colony moves lighter. That is natural selection.",
    n_drift: "With no hawks, nothing favours a colour, so the average wanders by chance. That is genetic drift. Small colonies drift the most.",
    n_drought: "Less food means fewer babies. Which beetles are left matters when the plants come back.",
    n_small: "The colony is very small. When there are few beetles, luck matters more than colour.",
    n_mismatch: "Beetles that stand out from the ground get eaten more. Look at where the colour chart is heading.",
    g1: "Make the colony darker (average colour below 30%)", g2: "Make the colony lighter (average colour above 72%)", g3: "Keep dark and light beetles together for 40 seconds", g4: "Survive a drought with at least 20 beetles", done: "Challenge complete!" },
  es: { back: "Play Lab", introTitle: "Da forma a un hábitat. Mira cómo ocurre la evolución.", introBody: "Aquí vive una colonia de escarabajos. Cada uno es un poco distinto y su color se hereda a sus crías. Los halcones hambrientos cazan con la vista. No controlas a los escarabajos, solo su mundo. Pinta el suelo, añade o quita halcones, cambia la comida y mira en qué se convierte la colonia.", start: "Empezar",
    habitat: "Hábitat", paint: "Pinta el suelo", dark: "Oscuro", light: "Claro", size: "Tamaño del pincel", hawks: "Halcones", food: "Comida", drought: "Sequía", reset: "Nueva colonia", colour: "Color de la colonia", chartNote: "Arriba: cuántos escarabajos hay de cada tono. Abajo: el color medio a lo largo del tiempo (y el número de escarabajos, en blanco).", notebook: "Cuaderno de campo", goals: "Retos",
    gen: "Generación", beetles: "Escarabajos", day: "Día", vis: "Los halcones lo ven aquí:", colourWord: "Color", speedWord: "Velocidad", darkW: "oscuro", lightW: "claro", gen1: "Generación",
    predictQ: "Haz una predicción: ¿qué pasará con el color medio?", pDarker: "Más oscuro", pSame: "Igual", pLighter: "Más claro", pDone: (p, r) => `Predijiste "${p}". Se volvió ${r}.`, rDarker: "más oscuro", rLighter: "más claro", rSame: "casi igual",
    noteStart: "Cada escarabajo es un poco distinto. Toca uno para ver su color y lo fácil que es verlo para un halcón.",
    n_change: "Has cambiado el hábitat. Dale unas generaciones y mira el gráfico de color.",
    n_selDark: "Los escarabajos oscuros sobre suelo oscuro son difíciles de ver, así que los halcones atrapan menos. Viven más y tienen más crías, y el color se hereda. La colonia se vuelve más oscura. Eso es selección natural.",
    n_selLight: "Los escarabajos claros sobre suelo claro se camuflan, así que más llegan a reproducirse. Sus crías también son claras y la colonia se vuelve más clara. Eso es selección natural.",
    n_drift: "Sin halcones nada favorece a un color, así que el promedio cambia por azar. Eso es deriva genética. Las colonias pequeñas derivan más.",
    n_drought: "Menos comida significa menos crías. Qué escarabajos quedan importa cuando vuelven las plantas.",
    n_small: "La colonia es muy pequeña. Con pocos escarabajos, la suerte pesa más que el color.",
    n_mismatch: "Los escarabajos que destacan sobre el suelo se comen más. Mira hacia dónde va el gráfico de color.",
    g1: "Haz la colonia más oscura (color medio por debajo del 30%)", g2: "Haz la colonia más clara (color medio por encima del 72%)", g3: "Mantén juntos escarabajos oscuros y claros durante 40 segundos", g4: "Sobrevive a una sequía con al menos 20 escarabajos", done: "¡Reto completado!" }
};
const T = () => STR[lang];
const $ = (s) => document.querySelector(s);
function applyLang() { document.documentElement.lang = lang; document.querySelectorAll("[data-t]").forEach((el) => { const v = T()[el.dataset.t]; if (typeof v === "string") el.textContent = v; }); $("#lang").textContent = lang === "es" ? "EN" : "ES"; $("#back").href = lang === "es" ? "../../es/" : "../../"; try { localStorage.setItem("pl-lang", lang); } catch {} }

// ---------- world + state ----------
let world = createWorld({ tone: 0.7, hawks: 1, food: 0.55 }), speed = 1, started = false, brushTone = 0.08, brushR = 4, selected = null, startColour = 0.5, drought = { on: false, end: 0 };
const seen = new Set(), logEl = $("#log"), noteEl = $("#note"), goalsEl = $("#goals");
let predict = null, changed = false, goalState = JSON.parse(localStorage.getItem("pl-sp-goals") || "{}"), bothSince = null, droughtCheck = null;
const parts = [], swoopFx = []; let shake = 0;

// ---------- canvas ----------
const cv = $("#world"), g = cv.getContext("2d"); let dpr = 1, cw = 0, ch = 0, sc = 1;
function resize() { dpr = Math.min(2, window.devicePixelRatio || 1); const r = cv.getBoundingClientRect(); cw = Math.round(r.width * dpr); ch = Math.round(r.height * dpr); cv.width = cw; cv.height = ch; sc = cw / W; drawChartsSoon(); }
new ResizeObserver(resize).observe(cv);
const soilCv = document.createElement("canvas"); soilCv.width = GW; soilCv.height = GH; const soilG = soilCv.getContext("2d"), soilImg = soilG.createImageData(GW, GH);
const grain = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), d = x.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() - 0.5) * 120; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c; })();
const lerp = (a, b, t) => a + (b - a) * t, mix = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
const DARK = [46, 34, 30], LIGHT = [216, 190, 150], rgbOf = (t) => mix(DARK, LIGHT, Math.max(0, Math.min(1, t)));
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
let soilDirty = true;
let bake = null;
function drawSoil() {
  if (soilDirty || !bake || bake.width !== cw || bake.height !== ch) {
    for (let i = 0; i < GW * GH; i++) { const c = rgbOf(world.tone[i]); soilImg.data[i * 4] = c[0]; soilImg.data[i * 4 + 1] = c[1]; soilImg.data[i * 4 + 2] = c[2]; soilImg.data[i * 4 + 3] = 255; } soilG.putImageData(soilImg, 0, 0); soilDirty = false;
    if (!bake) bake = document.createElement("canvas"); bake.width = cw; bake.height = ch; const x = bake.getContext("2d"); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(soilCv, 0, 0, cw, ch);
    x.save(); x.globalCompositeOperation = "soft-light"; x.globalAlpha = 0.55; x.fillStyle = x.createPattern(grain, "repeat"); x.fillRect(0, 0, cw, ch); x.restore();
    const v = x.createRadialGradient(cw / 2, ch / 2, ch * 0.35, cw / 2, ch / 2, ch * 0.85); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.45)"); x.fillStyle = v; x.fillRect(0, 0, cw, ch);
  }
  g.drawImage(bake, 0, 0);
}
function drawPlant(p, t) { const x = p.x * sc, y = p.y * sc, s = sc * (1 + Math.sin(t * 2 + p.x) * 0.04); g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.ellipse(x + 2 * s, y + 3 * s, 8 * s, 4 * s, 0, 0, 7); g.fill();
  [[0, 0, 7, "#3f9a45"], [-5, 2, 5, "#4fb552"], [5, 2, 5, "#58c05a"], [0, -4, 4, "#7fd36a"]].forEach(([dx, dy, r, c]) => { g.fillStyle = c; g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill(); }); }
const sprites = new Map(); let spriteSc = 0;
function bodySprite(colour) {
  if (spriteSc !== sc) { sprites.clear(); spriteSc = sc; } const key = Math.round(colour * 24);
  let sp = sprites.get(key); if (sp) return sp; const s = sc * 1.25, col = rgbOf(key / 24), pad = 14 * s, c = document.createElement("canvas"); c.width = Math.ceil(pad * 2); c.height = Math.ceil(pad * 2); const x = c.getContext("2d"); x.translate(pad, pad);
  x.fillStyle = "rgba(0,0,0,.28)"; x.beginPath(); x.ellipse(1.5 * s, 2.5 * s, 8 * s, 5 * s, 0, 0, 7); x.fill();
  const gr = x.createRadialGradient(-1 * s, -2 * s, 1 * s, 0, 0, 8 * s); gr.addColorStop(0, css(mix(col, [255, 255, 255], 0.25))); gr.addColorStop(0.7, css(col)); gr.addColorStop(1, css(mix(col, [0, 0, 0], 0.3)));
  x.fillStyle = gr; x.beginPath(); x.ellipse(0, 0, 7.5 * s, 5.2 * s, 0, 0, 7); x.fill();
  x.strokeStyle = css(mix(col, [0, 0, 0], 0.5), 0.55); x.lineWidth = 0.9 * s; x.beginPath(); x.moveTo(-6 * s, 0); x.lineTo(5 * s, 0); x.stroke();
  x.fillStyle = css(mix(col, [0, 0, 0], 0.35)); x.beginPath(); x.ellipse(7.2 * s, 0, 2.8 * s, 2.6 * s, 0, 0, 7); x.fill();
  x.strokeStyle = css(mix(col, [0, 0, 0], 0.5)); x.lineWidth = 0.9 * s; x.beginPath(); x.moveTo(8.5 * s, -1 * s); x.lineTo(11 * s, -3 * s); x.moveTo(8.5 * s, 1 * s); x.lineTo(11 * s, 3 * s); x.stroke();
  sp = { c, pad, col: mix(col, [0, 0, 0], 0.55) }; sprites.set(key, sp); return sp;
}
function drawBeetle(b, t) {
  const x = b.x * sc, y = b.y * sc, s = sc * 1.25, sp = bodySprite(b.colour);
  g.save(); g.translate(x, y); g.rotate(b.a);
  g.strokeStyle = css(sp.col, 0.9); g.lineWidth = 1.1 * s; const ph = t * 12 * b.speed; g.beginPath();
  for (let i = -1; i <= 1; i++) for (const sd of [-1, 1]) { const w = Math.sin(ph + i * 1.6 + (sd > 0 ? 0 : 3)) * 2; g.moveTo(i * 3 * s, sd * 3 * s); g.lineTo(i * 3 * s + w * s, sd * 8 * s); } g.stroke();
  g.drawImage(sp.c, -sp.pad, -sp.pad); g.restore();
  if (selected === b) { g.strokeStyle = "#E3B230"; g.lineWidth = 2 * dpr; g.beginPath(); g.arc(x, y, 14 * sc * 1.25, 0, 7); g.stroke(); }
}
function drawHawk(h, t) {
  if (h.state === "idle") return; const x = h.x * sc, y = h.y * sc, big = h.state === "swoop" ? 1 + (1 - Math.min(1, h.t / 0.85)) * 0.8 : 1.1;
  g.save(); g.translate(x, y); g.rotate(Math.atan2((h.ty || y) - h.fromY, (h.tx || x) - h.fromX)); g.fillStyle = "rgba(0,0,0,.42)"; g.beginPath();
  const s = sc * 24 * big; g.moveTo(s * 1.2, 0); g.quadraticCurveTo(s * 0.2, -s * 1.5, -s * 1.2, -s * 1.1); g.quadraticCurveTo(-s * 0.4, -s * 0.2, -s * 0.8, 0); g.quadraticCurveTo(-s * 0.4, s * 0.2, -s * 1.2, s * 1.1); g.quadraticCurveTo(s * 0.2, s * 1.5, s * 1.2, 0); g.fill(); g.restore();
  if (h.state === "swoop" && h.target) { const tx = h.target.x * sc, ty = h.target.y * sc, k = Math.min(1, h.t / 0.85); g.strokeStyle = `rgba(229,101,77,${0.3 + k * 0.6})`; g.lineWidth = 2 * dpr; g.setLineDash([6 * dpr, 5 * dpr]); g.beginPath(); g.arc(tx, ty, (26 - 12 * k) * sc * 1.25, 0, 7); g.stroke(); g.setLineDash([]); }
}
function spawn(x, y, n, col, kind) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (kind === "feather" ? 60 : 30) + Math.random() * 70; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.9 + Math.random() * 0.5, max: 1.3, col, kind, r: 1.5 + Math.random() * 2 }); } }
function drawParts(dt) { for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96;
  if (p.kind === "ring") { const k = 1 - p.life / p.max; g.strokeStyle = css(p.col, 1 - k); g.lineWidth = 2 * dpr; g.beginPath(); g.arc(p.x * sc, p.y * sc, (6 + k * 26) * sc, 0, 7); g.stroke(); } else { g.fillStyle = css(p.col, Math.min(1, p.life)); g.beginPath(); g.arc(p.x * sc, p.y * sc, p.r * sc * (p.kind === "feather" ? 1.4 : 1), 0, 7); g.fill(); } } }

// ---------- charts ----------
const hc = $("#hist"), tcv = $("#trend"); let chartTimer = 0;
const drawChartsSoon = () => { if (!chartTimer) chartTimer = setTimeout(() => { chartTimer = 0; drawCharts(); }, 120); };
function fitCanvas(c) { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); return d; }
function drawCharts() {
  let d = fitCanvas(hc), x = hc.getContext("2d"); x.clearRect(0, 0, hc.width, hc.height);
  const hist = histogram(world, 12), mx = Math.max(8, ...hist), bw = hc.width / 12;
  hist.forEach((n, i) => { const h = (n / mx) * (hc.height - 20 * d); x.fillStyle = css(rgbOf((i + 0.5) / 12)); x.fillRect(i * bw + 2 * d, hc.height - h - 14 * d, bw - 4 * d, h); x.fillStyle = "#9fb0b6"; x.font = `${10 * d}px system-ui`; x.textAlign = "center"; if (n) x.fillText(n, i * bw + bw / 2, hc.height - h - 17 * d); });
  x.fillStyle = "#9fb0b6"; x.font = `${10 * d}px system-ui`; x.textAlign = "left"; x.fillText(T().darkW, 4 * d, hc.height - 2 * d); x.textAlign = "right"; x.fillText(T().lightW, hc.width - 4 * d, hc.height - 2 * d);
  d = fitCanvas(tcv); x = tcv.getContext("2d"); x.clearRect(0, 0, tcv.width, tcv.height); const hs = world.history; if (hs.length < 2) return;
  const t0 = hs[0].t, t1 = hs[hs.length - 1].t, X = (t) => ((t - t0) / Math.max(1, t1 - t0)) * (tcv.width - 8 * d) + 4 * d, Y = (c) => (1 - c) * (tcv.height - 14 * d) + 6 * d;
  x.strokeStyle = "rgba(255,255,255,.08)"; x.lineWidth = 1; [0.25, 0.5, 0.75].forEach((v) => { x.beginPath(); x.moveTo(0, Y(v)); x.lineTo(tcv.width, Y(v)); x.stroke(); });
  const gr = x.createLinearGradient(0, tcv.height, 0, 0); gr.addColorStop(0, css(rgbOf(0))); gr.addColorStop(1, css(rgbOf(1))); x.strokeStyle = gr; x.lineWidth = 3 * d; x.lineJoin = "round"; x.beginPath(); hs.forEach((s, i) => (i ? x.lineTo(X(s.t), Y(s.colour)) : x.moveTo(X(s.t), Y(s.colour)))); x.stroke();
  const maxN = Math.max(40, ...hs.map((s) => s.n)); x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 1.5 * d; x.setLineDash([3 * d, 3 * d]); x.beginPath(); hs.forEach((s, i) => { const y = (1 - s.n / maxN) * (tcv.height - 14 * d) + 6 * d; i ? x.lineTo(X(s.t), y) : x.moveTo(X(s.t), y); }); x.stroke(); x.setLineDash([]);
}

// ---------- notebook, goals ----------
function note(key, force) { if (seen.has(key) && !force) return; seen.add(key); const text = T()[key]; noteEl.textContent = text; const li = document.createElement("li"); li.textContent = text; logEl.prepend(li); if (seen.size > 1) sfx.play("pickup"); }
const GOALS = [["g1", (s) => s.n >= 20 && s.colour < 0.3], ["g2", (s) => s.n >= 20 && s.colour > 0.72], ["g3", null], ["g4", null]];
function paintGoals() { goalsEl.innerHTML = GOALS.map(([k]) => `<li class="${goalState[k] ? "done" : ""}"><b>${goalState[k] ? "\u2713" : "\u25CB"}</b><span>${T()[k]}</span></li>`).join(""); }
function complete(k) { if (goalState[k]) return; goalState[k] = 1; try { localStorage.setItem("pl-sp-goals", JSON.stringify(goalState)); } catch {} sfx.play("levelup"); paintGoals(); noteEl.textContent = T().done + " " + T()[k]; }
function checkGoals(s) {
  GOALS.forEach(([k, f]) => { if (f && f(s)) complete(k); });
  const dark = world.beetles.filter((b) => b.colour < 0.35).length / Math.max(1, s.n), light = world.beetles.filter((b) => b.colour > 0.65).length / Math.max(1, s.n);
  if (dark >= 0.2 && light >= 0.2) { bothSince ??= world.t; if (world.t - bothSince > 40) complete("g3"); } else bothSince = null;
  if (droughtCheck && world.t >= droughtCheck) { droughtCheck = null; if (s.n >= 20) complete("g4"); }
}
let lastInsight = 0;
function insights(s) {
  if (world.t - lastInsight < 6) return; lastInsight = world.t;
  if (s.n < 12 && s.n > 0) return note("n_small");
  if (drought.on && world.t < drought.end) return note("n_drought");
  const meanTone = world.tone.reduce((a, b) => a + b, 0) / world.tone.length, shift = s.colour - startColour;
  if (world.hawks.length === 0 && world.t > 90 && Math.abs(shift) > 0.08) return note("n_drift");
  if (world.hawks.length > 0 && s.gen >= 3) { if (shift < -0.1 && meanTone < 0.5) return note("n_selDark"); if (shift > 0.1 && meanTone > 0.5) return note("n_selLight"); }
}
function paintPredict() {
  const el = $("#predict"); if (predict && predict.result) { el.innerHTML = `<p class="sp-note">${predict.result}</p>`; return; } if (predict) { el.innerHTML = `<p class="sp-note">${T().predictQ} <b>\u2026</b></p>`; return; }
  if (!changed) { el.innerHTML = ""; return; }
  el.innerHTML = `<p class="sp-note">${T().predictQ}</p><div class="sp-pred"><button data-p="-1">${T().pDarker}</button><button data-p="0">${T().pSame}</button><button data-p="1">${T().pLighter}</button></div>`;
  el.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { predict = { dir: +b.dataset.p, label: b.textContent, colour: sample(world).colour, gen: sample(world).gen, result: null }; paintPredict(); sfx.play("click"); }));
}
function checkPredict(s) { if (predict && !predict.result && s.gen >= predict.gen + 8) { const d = s.colour - predict.colour, r = Math.abs(d) < 0.06 ? 0 : d > 0 ? 1 : -1, word = r === 0 ? T().rSame : r > 0 ? T().rLighter : T().rDarker; predict.result = T().pDone(predict.label, word) + (r === predict.dir ? " \u2713" : ""); paintPredict(); sfx.play(r === predict.dir ? "levelup" : "click"); } }

// ---------- input ----------
let painting = false;
const toWorld = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
function paintAt(e) { const [x, y] = toWorld(e); paint(world, x, y, brushR * 12, brushTone); soilDirty = true; if (!changed) { changed = true; note("n_change"); paintPredict(); } }
cv.addEventListener("pointerdown", (e) => { if (!started) return; const [x, y] = toWorld(e); const hit = world.beetles.reduce((bst, b) => { const d = Math.hypot(b.x - x, b.y - y); return d < 26 && (!bst || d < bst.d) ? { b, d } : bst; }, null);
  if (hit) { selected = hit.b; showTip(); sfx.play("click"); return; } selected = null; $("#tip").hidden = true; painting = true; cv.setPointerCapture(e.pointerId); paintAt(e); });
cv.addEventListener("pointermove", (e) => { if (painting) paintAt(e); }); cv.addEventListener("pointerup", () => (painting = false)); cv.addEventListener("pointercancel", () => (painting = false));
function showTip() { const tip = $("#tip"), b = selected; if (!b || !world.beetles.includes(b)) { tip.hidden = true; return; } const col = rgbOf(b.colour), vis = Math.round(conspicuity(world, b) * 100); const r = cv.getBoundingClientRect(), px = Math.min(r.width - 230, Math.max(6, (b.x / W) * r.width + 14)), py = Math.min(r.height - 110, Math.max(6, (b.y / H) * r.height - 70));
  tip.style.left = px + "px"; tip.style.top = py + "px"; tip.hidden = false; tip.innerHTML = `<div><span class="sw" style="background:${css(col)}"></span><b>${T().colourWord}: ${Math.round(b.colour * 100)}%</b></div><div>${T().speedWord}: ${b.speed.toFixed(2)}</div><div>${T().gen1} ${b.gen}</div><div>${T().vis} <b>${vis}%</b></div>`; }
document.querySelectorAll("#brush button").forEach((b) => b.addEventListener("click", () => { brushTone = +b.dataset.tone; document.querySelectorAll("#brush button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); sfx.play("click"); }));
$("#bsize").addEventListener("input", (e) => (brushR = +e.target.value));
$("#hless").addEventListener("click", () => setHawks(world.levers.hawks - 1)); $("#hmore").addEventListener("click", () => setHawks(world.levers.hawks + 1));
function setHawks(n) { world.levers.hawks = Math.max(0, Math.min(5, n)); $("#hn").textContent = world.levers.hawks; syncHawks(world); if (!changed) { changed = true; note("n_change"); paintPredict(); } sfx.play("click"); }
$("#food").addEventListener("input", (e) => { world.levers.food = +e.target.value / 100; if (!changed) { changed = true; note("n_change"); paintPredict(); } });
$("#drought").addEventListener("click", () => { drought = { on: true, end: world.t + 30 }; world.levers.droughtUntil = world.t + 30; droughtCheck = world.t + 36; note("n_drought", true); sfx.play("whoosh"); });
$("#reset").addEventListener("click", () => { const keepH = world.levers.hawks, keepF = world.levers.food; world = createWorld({ tone: 0.7, hawks: keepH, food: keepF }); startColour = sample(world).colour; predict = null; changed = false; bothSince = null; droughtCheck = null; selected = null; $("#tip").hidden = true; soilDirty = true; paintPredict(); note("noteStart", true); sfx.play("click"); });
document.querySelectorAll(".sp-time button").forEach((b) => b.addEventListener("click", () => { speed = +b.dataset.speed; document.querySelectorAll(".sp-time button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); }));
$("#lang").addEventListener("click", () => { lang = lang === "es" ? "en" : "es"; applyLang(); paintGoals(); paintPredict(); noteEl.textContent = T()[[...seen].pop() || "noteStart"] || T().noteStart; });
$("#go").addEventListener("click", () => { $("#intro").hidden = true; started = true; sfx.play("levelup"); sfx.music(true); });
document.addEventListener("keydown", (e) => { if (e.code === "Space" && started) { e.preventDefault(); const next = speed === 0 ? 1 : 0; document.querySelector(`.sp-time [data-speed="${next}"]`).click(); } });
$("#mute").append(muteButton(lang));

// ---------- main loop ----------
let last = performance.now(), acc = 0, hudT = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
  if (started && speed > 0) { acc += dt * speed; let steps = 0; while (acc >= 1 / 30 && steps < 40) { step(world, 1 / 30); acc -= 1 / 30; steps++; } if (steps === 40) acc = 0; }
  for (const ev of world.events.splice(0)) {
    if (ev.k === "kill") { spawn(ev.x, ev.y, 10, [235, 235, 230], "feather"); spawn(ev.x, ev.y, 8, rgbOf(ev.colour), "dust"); shake = 6; if (speed < 10) sfx.play("thud"); }
    else if (ev.k === "birth") { parts.push({ x: ev.x, y: ev.y, vx: 0, vy: 0, life: 0.9, max: 0.9, col: rgbOf(ev.colour), kind: "ring" }); if (speed <= 1 && Math.random() < 0.35) sfx.play("click"); }
    else if (ev.k === "eat") spawn(ev.x, ev.y, 3, [120, 210, 100], "dust"); else if (ev.k === "swoop" && speed <= 4) sfx.play("whoosh"); else if (ev.k === "miss") spawn(ev.x, ev.y, 6, [255, 255, 255], "dust");
  }
  g.save(); if (shake > 0.1) { g.translate((Math.random() - 0.5) * shake * dpr, (Math.random() - 0.5) * shake * dpr); shake *= 0.85; } else shake = 0;
  drawSoil(); world.plants.forEach((p) => drawPlant(p, t)); [...world.beetles].sort((a, b) => a.y - b.y).forEach((b) => drawBeetle(b, t)); world.hawks.forEach((h) => drawHawk(h, t)); drawParts(dt); g.restore();
  if (selected) { if (world.beetles.includes(selected)) showTip(); else { selected = null; $("#tip").hidden = true; } }
  hudT += dt; if (hudT > 0.5) { hudT = 0; const s = sample(world); $("#hud-gen").textContent = `${T().gen} ${s.gen.toFixed(1)}`; $("#hud-n").textContent = `${T().beetles} ${s.n}`; $("#hud-t").textContent = `${T().day} ${Math.floor(world.t / 10)}`; drawCharts(); if (started) { checkGoals(s); insights(s); checkPredict(s); } }
  requestAnimationFrame(frame);
}
applyLang(); paintGoals(); noteEl.textContent = T().noteStart; seen.add("noteStart"); startColour = sample(world).colour; resize(); requestAnimationFrame(frame);
window.__sp = { setAll(t) { setAllTone(world, t); soilDirty = true; }, hawks(n) { setHawks(n); }, get world() { return world; }, step, sample };
