/* Selection Pressure: UI, input and the field notebook around sim.js. The habitat is drawn by view3d.js (3D island,
   paintable ground, beetles, circling and diving hawks), with view2d.js as the no-WebGL fallback. EN + ES. */
import { createWorld, step, paint, setAllTone, toneAt, conspicuity, sample, histogram, syncHawks, addPlants, W, H } from "./sim.js?v=1";
import { createView3D, rgbOf } from "./view3d.js?v=6";
import { createView2D } from "./view2d.js?v=1";
import { sfx, muteButton } from "../../engine/game/audio.js?v=29";
import { createMusic } from "../../engine/pl-music.js?v=3";
const music = createMusic({ id: "selection-pressure", sfx }, {});
addEventListener("pointerdown", () => music.start(), { once: true });
import { setBack } from "../../engine/back.js?v=1";
import { resetButton } from "../../engine/reset.js?v=1";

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
    g1: "Make the colony darker (average colour below 30%)", g2: "Make the colony lighter (average colour above 72%)", g3: "Keep dark and light beetles together for 40 seconds", g4: "Survive a drought with at least 20 beetles", done: "Challenge complete!", hint: "Drag to paint. Tap a beetle to inspect it.", tHawks: (n) => n === 0 ? "The sky is empty. No hawks." : `Hawks circling: ${n}`, tFood: (v) => `Food: ${v}%` },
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
    g1: "Haz la colonia más oscura (color medio por debajo del 30%)", g2: "Haz la colonia más clara (color medio por encima del 72%)", g3: "Mantén juntos escarabajos oscuros y claros durante 40 segundos", g4: "Sobrevive a una sequía con al menos 20 escarabajos", done: "¡Reto completado!", hint: "Arrastra para pintar. Toca un escarabajo para verlo.", tHawks: (n) => n === 0 ? "Cielo vacío. No hay halcones." : `Halcones volando: ${n}`, tFood: (v) => `Comida: ${v}%` }
};
const T = () => STR[lang];
const $ = (s) => document.querySelector(s);
function applyLang() { document.documentElement.lang = lang; document.querySelectorAll("[data-t]").forEach((el) => { const v = T()[el.dataset.t]; if (typeof v === "string") el.textContent = v; }); $("#lang").textContent = lang === "es" ? "EN" : "ES"; setBack($("#back"), lang); try { localStorage.setItem("pl-lang", lang); } catch {} }

// ---------- world + state ----------
let world = createWorld({ tone: 0.7, hawks: 1, food: 0.55 }), speed = 1, started = false, brushTone = 0.08, brushR = 4, selected = null, startColour = 0.5, drought = { on: false, end: 0 };
const seen = new Set(), logEl = $("#log"), noteEl = $("#note"), goalsEl = $("#goals");
let predict = null, changed = false, goalState = JSON.parse(localStorage.getItem("pl-sp-goals") || "{}"), bothSince = null, droughtCheck = null;

// ---------- view (3D, with a flat fallback) ----------
const cv = $("#world"); let view = null, soilDirty = true, cursor = null, preview = 0;
const css = (c) => `rgb(${c.map((v) => v | 0)})`;
async function makeView() {
  try { view = await createView3D(cv); } catch (e) { console.warn("3D unavailable, using flat view", e); view = createView2D(cv); $("#cam").hidden = true; }
  new ResizeObserver(() => { view.resize(); drawChartsSoon(); }).observe(cv); view.resize();
}
let toastT = 0;
function toast(text) { const el = $("#toast"); el.textContent = text; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (el.hidden = true), 2600); }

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
/* one mission at a time, with stars for the ones done: not a list of jobs */
function paintGoals() { const next = GOALS.find(([k]) => !goalState[k]); goalsEl.innerHTML = `<li class="${next ? "" : "done"}"><b>${GOALS.map(([k]) => (goalState[k] ? "\u2605" : "\u2606")).join("")}</b><span>${next ? T()[next[0]] : "\uD83C\uDFC6"}</span></li>`; goalsEl.parentElement.querySelector(".pl-reset")?.remove(); goalsEl.after(resetButton(lang, ["pl-sp-goals", "pl-help-selection-pressure", "pl-intro-selection-pressure"], true)); }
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

// ---------- input: drag paints, a short tap on a beetle inspects it, right-drag turns the view ----------
let press = null, turning = null;
const brushWorld = () => brushR * 14;
function dab(x, y) { paint(world, x, y, brushWorld(), brushTone, 0.9); soilDirty = true; if (!changed) { changed = true; note("n_change"); paintPredict(); } }
function stroke(to) { const from = press.last || to, d = Math.hypot(to[0] - from[0], to[1] - from[1]), n = Math.max(1, Math.ceil(d / (brushWorld() * 0.4))); for (let k = 1; k <= n; k++) dab(from[0] + (to[0] - from[0]) * k / n, from[1] + (to[1] - from[1]) * k / n); press.last = to; }
cv.addEventListener("contextmenu", (e) => e.preventDefault());
cv.addEventListener("pointerdown", (e) => {
  if (!started || !view) return; cv.setPointerCapture(e.pointerId);
  if (e.button === 2) { turning = [e.clientX, e.clientY]; return; }
  const p = view.pick(e.clientX, e.clientY); if (!p) return;
  const hit = world.beetles.reduce((best, b) => { const d = Math.hypot(b.x - p[0], b.y - p[1]); return d < 22 && (!best || d < best.d) ? { b, d } : best; }, null);
  press = { x: e.clientX, y: e.clientY, hit: hit && hit.b, painting: !hit, last: null }; cursor = p;
  selected = null; $("#tip").hidden = true; if (press.painting) stroke(p);
});
cv.addEventListener("pointermove", (e) => {
  if (!view) return;
  if (turning) { view.rotate((turning[0] - e.clientX) * 0.006); view.tilt((e.clientY - turning[1]) * 0.005); turning = [e.clientX, e.clientY]; return; }
  const p = view.pick(e.clientX, e.clientY); cursor = p;
  if (!press || !p) return;
  if (!press.painting && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) press.painting = true;
  if (press.painting) stroke(p);
});
const release = () => { if (press && !press.painting && press.hit) { selected = press.hit; showTip(); sfx.play("click"); } press = null; turning = null; };
cv.addEventListener("pointerup", release); cv.addEventListener("pointercancel", () => { press = turning = null; cursor = null; });
cv.addEventListener("pointerleave", () => { if (!press) cursor = null; });
cv.addEventListener("wheel", (e) => { if (!started) return; e.preventDefault(); view.zoom(e.deltaY < 0 ? 1.12 : 0.89); }, { passive: false });
document.querySelectorAll("#cam button").forEach((b) => b.addEventListener("click", () => { const a = b.dataset.cam; if (a === "hawk" || a === "beetle") { const m = view.view(a, selected); document.querySelectorAll("#cam .sp-eye").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.cam === m))); sfx.play("click"); return; } if (a === "left") view.rotate(-0.35); else if (a === "right") view.rotate(0.35); else if (a === "low") view.tilt(-0.18); else if (a === "high") view.tilt(0.18); else view.zoom(a === "in" ? 1.25 : 0.8); sfx.play("click"); }));
function showTip() { const tip = $("#tip"), b = selected; if (!b || !world.beetles.includes(b)) { tip.hidden = true; return; } const col = rgbOf(b.colour), vis = Math.round(conspicuity(world, b) * 100); const r = cv.getBoundingClientRect(), [sx, sy] = view.project(b.x, b.y), px = Math.min(r.width - 230, Math.max(6, sx + 18)), py = Math.min(r.height - 110, Math.max(6, sy - 70));
  tip.style.left = px + "px"; tip.style.top = py + "px"; tip.hidden = false; tip.innerHTML = `<div><span class="sw" style="background:${css(col)}"></span><b>${T().colourWord}: ${Math.round(b.colour * 100)}%</b></div><div>${T().speedWord}: ${b.speed.toFixed(2)}</div><div>${T().gen1} ${b.gen}</div><div>${T().vis} <b>${vis}%</b></div>`; }
document.querySelectorAll("#brush button").forEach((b) => b.addEventListener("click", () => { brushTone = +b.dataset.tone; document.querySelectorAll("#brush button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); sfx.play("click"); }));
$("#bsize").addEventListener("input", (e) => { brushR = +e.target.value; preview = performance.now() + 1400; });
$("#hless").addEventListener("click", () => setHawks(world.levers.hawks - 1)); $("#hmore").addEventListener("click", () => setHawks(world.levers.hawks + 1));
function setHawks(n) { world.levers.hawks = Math.max(0, Math.min(5, n)); $("#hn").textContent = world.levers.hawks; syncHawks(world); toast(T().tHawks(world.levers.hawks)); if (!changed) { changed = true; note("n_change"); paintPredict(); } sfx.play("click"); }
$("#food").addEventListener("input", (e) => { world.levers.food = +e.target.value / 100; addPlants(world, Math.round(8 + world.levers.food * 170)); toast(T().tFood(e.target.value)); if (!changed) { changed = true; note("n_change"); paintPredict(); } });
$("#drought").addEventListener("click", () => { drought = { on: true, end: world.t + 30 }; world.levers.droughtUntil = world.t + 30; droughtCheck = world.t + 36; addPlants(world, 6); toast(T().n_drought); note("n_drought", true); sfx.play("whoosh"); });
$("#reset").addEventListener("click", () => { const keepH = world.levers.hawks, keepF = world.levers.food; world = createWorld({ tone: 0.7, hawks: keepH, food: keepF }); startColour = sample(world).colour; predict = null; changed = false; bothSince = null; droughtCheck = null; selected = null; $("#tip").hidden = true; soilDirty = true; paintPredict(); note("noteStart", true); sfx.play("click"); });
document.querySelectorAll(".sp-time button").forEach((b) => b.addEventListener("click", () => { speed = +b.dataset.speed; document.querySelectorAll(".sp-time button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); }));
$("#lang").addEventListener("click", () => { lang = lang === "es" ? "en" : "es"; applyLang(); paintGoals(); paintPredict(); noteEl.textContent = T()[[...seen].pop() || "noteStart"] || T().noteStart; });
$("#go").addEventListener("click", () => { $("#intro").hidden = true; started = true; sfx.play("levelup"); });
document.addEventListener("keydown", (e) => { if (e.code === "Space" && started) { e.preventDefault(); const next = speed === 0 ? 1 : 0; document.querySelector(`.sp-time [data-speed="${next}"]`).click(); } });
$("#mute").append(muteButton(lang));
/* "i" button: how to play. Time stands still while the card is open. */
const HOW = { en: { title: "How to play", ok: "Got it", items: [["Goal", "Watch the beetles change over generations."], ["Do this", "Drag to paint the ground. Add or remove hawks and change the food. Tap a beetle to inspect it."], ["Tip", "Beetles that match the ground are harder to see."]] }, es: { title: "Cómo se juega", ok: "Entendido", items: [["Objetivo", "Observa cómo cambian los escarabajos con las generaciones."], ["Qué hacer", "Arrastra para pintar el suelo. Añade o quita halcones y cambia la comida. Toca un escarabajo para verlo."], ["Pista", "Los que se parecen al suelo se ven menos."]] } };
const helpBtn = document.createElement("button"); helpBtn.type = "button"; helpBtn.textContent = "i"; helpBtn.className = "sp-help-btn"; helpBtn.setAttribute("aria-label", HOW[lang].title); $("#lang").before(helpBtn);
helpBtn.addEventListener("click", () => { const h = HOW[lang], was = document.querySelector('[data-speed][aria-pressed="true"]'); document.querySelector('[data-speed="0"]').click(); const box = document.createElement("div"); box.className = "sp-help"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.innerHTML = `<div><h2>${h.title}</h2>${h.items.map(([k, v]) => `<p><b>${k}</b><br>${v}</p>`).join("")}<button type="button" class="sp-go">${h.ok}</button></div>`; document.body.append(box); const ok = box.querySelector("button"); ok.focus(); ok.onclick = () => { box.remove(); was && was.click(); }; });

// ---------- main loop ----------
let last = performance.now(), acc = 0, hudT = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
  if (started && speed > 0) { acc += dt * speed; let steps = 0; while (acc >= 1 / 30 && steps < 40) { step(world, 1 / 30); acc -= 1 / 30; steps++; } if (steps === 40) acc = 0; }
  for (const ev of world.events.splice(0)) {
    view.event(ev);
    if (ev.k === "kill" && speed < 10) sfx.play("thud"); else if (ev.k === "birth" && speed <= 1 && Math.random() < 0.35) sfx.play("click"); else if (ev.k === "swoop" && speed <= 4) sfx.play("whoosh");
  }
  if (soilDirty) { view.soil(world.tone); soilDirty = false; }
  const at = cursor || (now < preview ? [W / 2, H / 2] : null);
  view.frame(world, t, dt, { selected: selected && world.beetles.includes(selected) ? selected : null, brush: started && at ? { x: at[0], y: at[1], r: brushWorld(), tone: brushTone } : null, drought: world.t < world.levers.droughtUntil });
  if (selected) { if (world.beetles.includes(selected)) showTip(); else { selected = null; $("#tip").hidden = true; } }
  hudT += dt; if (hudT > 0.5) { hudT = 0; const s = sample(world); $("#hud-gen").textContent = `${T().gen} ${s.gen.toFixed(1)}`; $("#hud-n").textContent = `${T().beetles} ${s.n}`; $("#hud-t").textContent = `${T().day} ${Math.floor(world.t / 10)}`; drawCharts(); if (started) { checkGoals(s); insights(s); checkPredict(s); } }
  requestAnimationFrame(frame);
}
applyLang(); paintGoals(); noteEl.textContent = T().noteStart; seen.add("noteStart"); startColour = sample(world).colour; makeView().then(() => requestAnimationFrame(frame));
window.__sp = { eye(m) { return view.view(m); }, setAll(t) { setAllTone(world, t); soilDirty = true; }, hawks(n) { setHawks(n); }, get world() { return world; }, step, sample, get view() { return view; } };
