/* Power Day (from Grid Commander): plan a city's energy mix from a budget and a weather forecast, then live the 24-hour day. Sun, wind,
   hydro, batteries and gas are simulated hour by hour (sim.js). Renewables are variable, batteries shift energy, gas is dependable but
   dirty, and unserved demand is a blackout. You can ask the city to save power (3 times). Many different mixes work. */
import { intro } from "../../engine/pl-intro.js?v=2";
import { valley } from "../../engine/pl-valley.js?v=2";
import { createGame } from "../../engine/pl-kit.js?v=8";
import { science } from "../../engine/pl-science.js?v=1";
import { stage3d } from "../../engine/pl-3d.js?v=1";
import { landscape, orbit } from "../../engine/pl-world.js?v=6";
import { LV, COST, DEMAND, runDay, stars, cost, sunAt, windAt, demandAt } from "./sim.js?v=1";
let V = null;
const HELP = {
  en: { title: "How to play", ok: "Got it", items: [
    ["Your goal", "Power a city for one whole day. No blackouts, and keep CO\u2082 under the limit."],
    ["1. Build your mix", "Tap + and \u2212 to add power sources. Each one costs money, so stay inside the budget. Then press Start the day."],
    ["What each source does", "\u2600\uFE0F Solar works only in daylight. \uD83C\uDF2C\uFE0F Wind rises and falls. \uD83D\uDCA7 Hydro is steady. \uD83D\uDD25 Gas works any time but makes CO\u2082. \uD83D\uDD0B A battery stores spare power and gives it back later, for example at night."],
    ["Read the graph", "The white line is the power the city needs, hour by hour. Coloured blocks are the power you supply. Red means not enough: a blackout. The dashed lines are the forecast, yellow for sun and blue-green for wind."],
    ["2. Ask the city to save power", "While the day runs, this button lowers what the city needs for 2 hours. You have 3, so keep them for when you are about to run short."],
    ["Stars", "1 star with one hour of blackout. 2 stars with none. 3 stars with none and CO\u2082 well under the limit."] ] },
  es: { title: "Cómo se juega", ok: "Entendido", items: [
    ["Tu objetivo", "Da energía a una ciudad durante un día entero. Sin apagones y con el CO\u2082 bajo el límite."],
    ["1. Arma tu mezcla", "Toca + y \u2212 para añadir fuentes de energía. Cada una cuesta dinero, así que no pases del presupuesto. Luego pulsa Empezar el día."],
    ["Qué hace cada fuente", "\u2600\uFE0F La solar solo funciona de día. \uD83C\uDF2C\uFE0F La eólica sube y baja. \uD83D\uDCA7 La hidro es constante. \uD83D\uDD25 El gas funciona siempre pero emite CO\u2082. \uD83D\uDD0B La batería guarda la energía que sobra y la devuelve después, por ejemplo de noche."],
    ["Lee el gráfico", "La línea blanca es la energía que la ciudad necesita, hora a hora. Los bloques de color son la que tú das. Rojo significa que falta: un apagón. Las líneas punteadas son el pronóstico, amarilla para el sol y verde azulada para el viento."],
    ["2. Pide a la ciudad que ahorre", "Mientras pasa el día, este botón baja lo que la ciudad necesita durante 2 horas. Tienes 3, guárdalos para cuando vaya a faltar energía."],
    ["Estrellas", "1 estrella con una hora de apagón. 2 estrellas sin ninguna. 3 estrellas sin ninguna y con el CO\u2082 muy por debajo del límite."] ] } };
const G = createGame({ help: HELP, id: "power-day", name: { en: "Power Day", es: "Día de energía" }, levels: LV.length, theme: { bg: "#10263f", sig: "#ffd23f" } });
const TXT = { en: { solar: "Solar", wind: "Wind", hydro: "Hydro", gas: "Gas", bat: "Battery", budget: "Budget", co2: "CO\u2082 limit", start: "Start the day", save: "Ask city to save power", plan: "Plan your power mix. Sun, wind and a forecast decide what works.", black: "Blackout hours", t: "t", sun: "Sun", windw: "Wind", done: "Day complete", hint: "Batteries store spare power for the night. Gas always works but makes CO\u2082.", over: "Over budget" }, es: { solar: "Solar", wind: "Eólica", hydro: "Hidro", gas: "Gas", bat: "Batería", budget: "Presupuesto", co2: "Límite CO\u2082", start: "Empezar el día", save: "Pedir ahorro de energía", plan: "Planifica tu mezcla de energía. El sol, el viento y el pronóstico deciden qué funciona.", black: "Horas de apagón", t: "t", sun: "Sol", windw: "Viento", done: "Día completado", hint: "Las baterías guardan energía para la noche. El gas siempre funciona pero emite CO\u2082.", over: "Sobre presupuesto" } };
const T = (k) => TXT[G.lang][k];
const KEYS = ["solar", "wind", "hydro", "gas", "bat"], ICON = { solar: "\u2600\uFE0F", wind: "\uD83C\uDF2C\uFE0F", hydro: "\uD83D\uDCA7", gas: "\uD83D\uDD25", bat: "\uD83D\uDD0B" }, COL = { solar: "#ffd23f", wind: "#4ecdc4", hydro: "#4a90e2", bat: "#b388ff", gas: "#9aa5b1" };
const cv = G.canvas(), g = cv.g; cv.c.style.cssText += ";position:absolute;inset:0;pointer-events:none"; let W = 0, H = 0, S = 0, st = null, stop = null; const mem = {};
cv.onResize = () => { W = cv.w; H = cv.h; S = Math.min(W, H); }; cv.onResize();
const opening = () => intro(G, "power-day", null, null, [{ xy: [0.5, 0.77], r: 108, en: ["The city needs power", "The white line shows how much"], es: ["La ciudad necesita luz", "La línea blanca dice cuánta"] }, { el: "[data-k=solar][data-d=\"1\"]", en: ["Add power stations", "Sunshine only works by day"], es: ["Añade centrales", "El sol solo sirve de día"] }, { el: "#pd-go", r: 80, en: ["Run the day", "Red means a blackout"], es: ["Empieza el día", "Rojo significa apagón"] }]);
function startLevel(i) { if (i === 0) setTimeout(opening, 900); G.closeScreen(); stop && stop(); const L = LV[i]; st = { i, L, n: mem[i] ? { ...mem[i] } : { solar: 0, wind: 0, hydro: 0, gas: 0, bat: 0 }, mode: "plan", clock: 0, cuts: [], saves: 3, res: null, t: 0 }; planUi(); stop = G.loop(update); }
function planUi() { const L = st.L; G.bar.hidden = false; const spent = cost(st.n), over = spent > L.budget;
  G.bar.innerHTML = `<div style="width:100%;display:flex;justify-content:space-between;font:800 13px system-ui;padding:0 6px"><span>${T("budget")}: <b style="color:${over ? "#ff6a4d" : "#ffd23f"}">${spent} / ${L.budget}</b></span><span>${T("co2")}: <b>${L.co2}</b> t</span><span>\u2600 ${Math.round(L.sun * 100)}% \u00B7 \uD83C\uDF2C ${Math.round(L.wind * 100)}%</span></div>` +
    KEYS.filter((k) => L.av[k] > 0).map((k) => `<div style="display:flex;align-items:center;gap:4px;background:#1c3350;border-radius:14px;padding:4px 6px"><span style="font-size:1.4rem">${ICON[k]}</span><div style="font:700 11px system-ui;min-width:46px">${T(k)}<br><small style="color:#9fb0b6">${COST[k]}$</small></div><button class="pk-btn alt" data-k="${k}" data-d="-1" style="min-width:40px;min-height:40px;padding:0">\u2212</button><b style="min-width:16px;text-align:center">${st.n[k]}</b><button class="pk-btn alt" data-k="${k}" data-d="1" style="min-width:40px;min-height:40px;padding:0">+</button></div>`).join("") +
    `<button class="pk-btn" id="pd-go" style="width:100%" ${over ? "disabled" : ""}>${over ? T("over") : T("start")}</button>`;
  G.bar.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { const k = b.dataset.k, d = +b.dataset.d, nv = st.n[k] + d; if (nv < 0 || nv > L.av[k]) return; st.n[k] = nv; mem[st.i] = { ...st.n }; G.sfx.play("click"); planUi(); }));
  G.bar.querySelector("#pd-go").onclick = startDay; }
function startDay() { st.mode = "run"; st.clock = 0; st.cuts = []; st.saves = 3; compute(); G.bar.innerHTML = `<button class="pk-btn" id="pd-save" style="width:100%">\u26A1 ${T("save")} (${st.saves})</button>`; const b = G.bar.querySelector("#pd-save"); b.onclick = () => { if (st.saves <= 0 || st.mode !== "run") return; const h = Math.floor(st.clock); st.cuts.push([h, h + 2]); st.saves--; b.textContent = `\u26A1 ${T("save")} (${st.saves})`; G.sfx.play("whoosh"); compute(); }; G.sfx.play("levelup"); }
function compute() { st.res = runDay(st.L, st.n, { cut: (h) => (st.cuts.some(([a, b]) => h >= a && h < b) ? 0.15 : 0) }); }
function update(dt) { if (!st) return; st.t += dt; if (st.mode === "run") { st.clock += dt * (24 / 36); if (st.clock >= 24) { st.mode = "end"; finish(); } } draw(); }
function finish() { const o = st.res, s = stars(st.L, o); G.bar.hidden = true; setTimeout(() => { stop && stop(); G.win(st.i, s, `${T("black")}: ${o.black} \u00B7 CO\u2082 ${o.co2}/${st.L.co2} t`, startLevel); }, 900); }

/* ---------- 3D valley: a real city with a sky that turns, and each power source built where you can see it ---------- */
const S3 = await stage3d(G, { sky: 0xbfe3ff, fog: [90, 300], fov: 52, sun: 1.0, amb: 0.6, shadow: 60 });
if (!S3) throw new Error("no webgl");
const { THREE, scene, camera } = S3, cam = orbit(THREE, camera, S3.el, { target: [0, 3, 3], dist: 58, pitch: 0.34, pmin: 0.08, pmax: 0.9, dmin: 30, dmax: 110, ymax: 0.9 });
const land = landscape(THREE, scene, "meadow", { y: -3, inner: 50, seed: 21, travel: true }); V = valley(THREE, scene, { w: 46, d: 33, cz: 2, s: 2.2, tone: 0.66 });
scene.children.forEach((o) => { if (o.isDirectionalLight) { o.shadow.camera.far = 220; o.shadow.camera.updateProjectionMatrix(); } });
const TWO = new THREE.Color(), cA = new THREE.Color(), cB = new THREE.Color();
const starPts = (() => { const n = 400, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.2832, e = 0.15 + Math.random() * 1.3; pos[i * 3] = Math.cos(a) * Math.cos(e) * 480; pos[i * 3 + 1] = Math.sin(e) * 480; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 480; } const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); const m = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0 })); scene.add(m); return m; })();
const sunBall = new THREE.Mesh(new THREE.SphereGeometry(16, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff3a0, fog: false })), moonBall = new THREE.Mesh(new THREE.SphereGeometry(11, 16, 12), new THREE.MeshBasicMaterial({ color: 0xe8eefc, fog: false })); scene.add(sunBall, moonBall);
/* city: windows light up with demand */
const winTex = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, 64, 128); x.fillStyle = "#fff"; for (let yy = 6; yy < 120; yy += 12) for (let xx = 6; xx < 56; xx += 12) x.fillRect(xx, yy, 7, 7); const t = new THREE.CanvasTexture(c); return t; })();
const city = []; { const cols = 9, rows = 3; for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const w = 3 + ((q * 5 + r * 3) % 3), hgt = 5 + ((q * 7 + r * 11) % 9) + (r === 0 ? 3 : 0), x = (q - (cols - 1) / 2) * 5.6 + ((r % 2) ? 2 : 0), z = -26 + r * 6.5;
  const mat = new THREE.MeshStandardMaterial({ color: [0xc98a62, 0x5f8fb0, 0xd8c29a, 0xa85a4a, 0x6f9c8a][(q + r * 2) % 5], roughness: 0.7, emissive: 0xffe3a0, emissiveMap: winTex, emissiveIntensity: 0 }), b = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, w), mat); b.position.set(x, hgt / 2, z); b.castShadow = b.receiveShadow = true; scene.add(b); city.push({ mat, u: ((q * 37 + r * 53) % 100) / 100 }); } }
/* road and a river for the valley floor */
{ const road = new THREE.Mesh(new THREE.PlaneGeometry(90, 4), new THREE.MeshStandardMaterial({ color: 0x3a4048, roughness: 1 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, -8.5); road.receiveShadow = true; scene.add(road);
  const riv = new THREE.Mesh(new THREE.PlaneGeometry(140, 7), new THREE.MeshStandardMaterial({ color: 0x3f8fd0, roughness: 0.2, metalness: 0.2 })); riv.rotation.x = -Math.PI / 2; riv.position.set(0, 0.03, 27); scene.add(riv); }
const POS = { solar: (i) => [-33 + (i % 5) * 3.8, 5 + Math.floor(i / 5) * 4.2], wind: (i) => [20 + (i % 5) * 4.2, -2 - Math.floor(i / 5) * 9], hydro: (i) => [30 + i * 8, 8], gas: (i) => [-34 - i * 0, -6 - i * 7], bat: (i) => [-10 + i * 3.4, 12] };
const srcs = { solar: [], wind: [], hydro: [], gas: [], bat: [] };
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
function mkSource(k, i) { const grp = new THREE.Group(), [x, z] = POS[k](i); grp.position.set(x, 0, z); const add = (mesh, px = 0, py = 0, pz = 0) => { mesh.position.set(px, py, pz); mesh.castShadow = true; grp.add(mesh); return mesh; }; const o = { grp };
  if (k === "solar") { add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.1, 6), M(0x8a8f99)), 0, 0.55, 0); o.panel = add(new THREE.Mesh(new THREE.BoxGeometry(3, 0.1, 2), M(0x23408f, { metalness: 0.6, roughness: 0.25, emissive: 0x0a1a50 })), 0, 1.3, 0); o.panel.rotation.x = -0.55; }
  else if (k === "wind") { add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 11, 8), M(0xeef2f6)), 0, 5.5, 0); add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 1.6), M(0xdfe5ec)), 0, 11.2, 0.2); o.rotor = new THREE.Group(); o.rotor.position.set(0, 11.2, 1.1); for (let b = 0; b < 3; b++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 5, 0.1), M(0xffffff)); bl.position.y = 2.5; const pv = new THREE.Group(); pv.rotation.z = (b / 3) * 6.2832; pv.add(bl); o.rotor.add(pv); } const hub = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), M(0xcfd6de)); o.rotor.add(hub); grp.add(o.rotor); }
  else if (k === "hydro") { add(new THREE.Mesh(new THREE.BoxGeometry(7, 4.4, 2), M(0x9aa3ad)), 0, 2.2, 0); add(new THREE.Mesh(new THREE.BoxGeometry(7, 3.4, 5), M(0x3f8fd0, { transparent: true, opacity: 0.85, roughness: 0.15 })), 0, 1.8, -3.4); o.fall = []; for (let f = 0; f < 6; f++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 5), M(0xdff2ff)); d.userData.o = f / 6; d.userData.x = (f % 3 - 1) * 1.6; grp.add(d); o.fall.push(d); } }
  else if (k === "gas") { add(new THREE.Mesh(new THREE.BoxGeometry(6, 3.2, 4), M(0x6b7685)), 0, 1.6, 0); for (let c = 0; c < 2; c++) add(new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.75, 7, 10), M(0x8a94a3)), -1.6 + c * 3.2, 6.2, 0); o.smoke = []; for (let q = 0; q < 6; q++) { const sm = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), new THREE.MeshBasicMaterial({ color: 0x9a9a9a, transparent: true, opacity: 0, fog: true })); sm.userData.o = q / 6; sm.userData.cx = -1.6 + (q % 2) * 3.2; grp.add(sm); o.smoke.push(sm); } }
  else { add(new THREE.Mesh(new THREE.BoxGeometry(2.8, 2, 1.8), M(0x3a8f5c)), 0, 1, 0); o.bar = add(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 0.12), M(0xbff3d1, { emissive: 0x6fe0a0, emissiveIntensity: 0.8 })), 0, 2.2, 0.95); }
  scene.add(grp); return o; }
function syncSources() { Object.keys(srcs).forEach((k) => { const want = st ? st.n[k] : 0, a = srcs[k]; while (a.length < want) a.push(mkSource(k, a.length)); while (a.length > want) scene.remove(a.pop().grp); }); }
const lerpHex = (c1, c2, t) => { cA.set(c1); cB.set(c2); return TWO.copy(cA).lerp(cB, t).getHex(); };
function skyAt(h) { const k = Math.max(0, Math.sin(Math.PI * (h - 5.5) / 13)); return k; }
function draw() { g.clearRect(0, 0, W, H); const h = st.mode === "plan" ? 12 : st.clock, day = skyAt(h), sceneH = H * 0.5, hr = Math.min(23, Math.floor(h));
  /* time of day: sky, light, sun and moon */
  const warm = day > 0.02 && day < 0.4 ? 1 - day / 0.4 : 0; land.setSky(lerpHex(lerpHex(0x0b1230, 0x4fa6ee, Math.min(1, day * 1.6)), 0xff8a5a, warm * 0.35), lerpHex(lerpHex(0x16204a, 0xd8eefc, Math.min(1, day * 1.6)), 0xffb27a, warm * 0.75));
  S3.sun.intensity = 0.12 + 1.05 * day; S3.sun.color.set(lerpHex(0xffb070, 0xfff3dc, Math.min(1, day * 1.8))); S3.hemi.intensity = 0.22 + 0.6 * day;
  const sa = Math.PI * (h - 5.5) / 13, sx = Math.cos(sa) * -330, sy = Math.sin(sa) * 260; S3.sun.position.set(sx * 0.12, Math.max(10, sy * 0.1 + 14), 14); sunBall.position.set(sx, sy, -420); sunBall.visible = h > 5 && h < 19.2; const ma = Math.PI * (((h + 12.5) % 24) - 5.5) / 13; moonBall.position.set(Math.cos(ma) * -300, Math.sin(ma) * 240, -420); moonBall.visible = !sunBall.visible; starPts.material.opacity = Math.max(0, 1 - day * 2.4);
  const Dm = st.mode === "plan" ? 0.7 : demandAt(st.L, hr, 0) / (st.L.scale * (st.L.heat || 1)), blackout = st.mode === "run" && st.res && st.res.hours[hr].bo;
  city.forEach((b) => { const on = b.u < Dm && !blackout; b.mat.emissiveIntensity += ((on ? (day < 0.5 ? 1.15 : 0.35) : 0.03) - b.mat.emissiveIntensity) * 0.2; });
  syncSources(); const run = st.mode === "run" && st.res, hh = run ? st.res.hours[hr] : null, tm = st.t;
  srcs.solar.forEach((o) => { o.panel.material.emissiveIntensity = 0.2 + day * 1.6; });
  srcs.wind.forEach((o, q) => { const sp = st.mode === "plan" ? 1 : 0.5 + windAt(st.L, hr) * 5; o.rotor.rotation.z += sp * 0.016 + q * 0.0001; });
  srcs.hydro.forEach((o) => o.fall.forEach((d) => { const u = (tm * 0.9 + d.userData.o) % 1; d.position.set(d.userData.x, 3.6 - u * 3.4, 2.4 + u * 0.4); d.visible = true; }));
  srcs.gas.forEach((o) => { const on = !!hh && hh.gas > 0.1; o.smoke.forEach((sm) => { const u = (tm * 0.35 + sm.userData.o) % 1; sm.position.set(sm.userData.cx + Math.sin(tm + sm.userData.o * 9) * 0.5 + u * 2, 9.5 + u * 9, 0); sm.scale.setScalar(0.6 + u * 1.8); sm.material.opacity = on ? 0.5 * (1 - u) : 0; }); });
  srcs.bat.forEach((o) => { const lv = hh && st.n.bat ? hh.bat / (20 * st.n.bat) : 0; o.bar.scale.x = Math.max(0.05, lv); });
  S3.camera.setViewOffset(S3.w, S3.h, 0, S3.h * 0.2, S3.w, S3.h);
  /* 2D layer: blackout banner and the hour-by-hour chart */
  if (blackout) { g.fillStyle = "#ff6a4d"; g.font = "800 18px system-ui"; g.textAlign = "center"; g.fillText("\u26A0 BLACKOUT", W / 2, sceneH * 0.28); }
  // chart
  const cy0 = sceneH + 14, ch = H - cy0 - 14 - (G.bar.hidden ? 0 : 0), cx0 = 34, cw = W - cx0 - 10; g.fillStyle = "rgba(8,16,28,.88)"; g.fillRect(0, sceneH, W, H - sceneH);
  const hours = st.res ? st.res.hours : null, maxY = Math.max(st.L.scale * (st.L.heat || 1) * 1.15, ...(hours ? hours.map((q) => q.S + q.W + q.Hy + q.dis + q.gas) : [0])), Y = (v) => cy0 + ch - (v / maxY) * ch, X = (hh) => cx0 + (hh / 24) * cw;
  g.strokeStyle = "rgba(255,255,255,.12)"; g.lineWidth = 1; g.fillStyle = "#9fb0b6"; g.font = "11px system-ui"; g.textAlign = "center"; for (let q = 0; q <= 24; q += 6) { g.beginPath(); g.moveTo(X(q), cy0); g.lineTo(X(q), cy0 + ch); g.stroke(); g.fillText(`${q}h`, X(q), cy0 + ch + 12); }
  if (hours) { const upto = st.mode === "plan" ? 0 : st.clock; const stackOrder = [["Hy", COL.hydro], ["W", COL.wind], ["S", COL.solar], ["dis", COL.bat], ["gas", COL.gas]];
    for (let hr = 0; hr < 24; hr++) { if (hr > upto) break; const q = hours[hr], wpx = cw / 24, w2 = Math.min(wpx, (upto - hr) * wpx); let base = 0; for (const [k, c] of stackOrder) { const v = q[k]; if (v > 0.01) { g.fillStyle = c; g.fillRect(X(hr), Y(base + v), w2, Y(base) - Y(base + v)); base += v; } } if (q.un > D * 0) { const un = q.un; if (un > 0.01) { g.fillStyle = "rgba(255,70,50,.85)"; g.fillRect(X(hr), Y(base + un), w2, Y(base) - Y(base + un)); } } }
    g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); hours.forEach((q, hr) => { const x1 = X(hr), x2 = X(hr + 1); hr ? g.lineTo(x1, Y(q.D)) : g.moveTo(x1, Y(q.D)); g.lineTo(x2, Y(q.D)); }); g.stroke(); }
  else { g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); for (let hr = 0; hr < 24; hr++) { const v = demandAt(st.L, hr), x1 = X(hr), x2 = X(hr + 1); hr ? g.lineTo(x1, Y(v)) : g.moveTo(x1, Y(v)); g.lineTo(x2, Y(v)); } g.stroke(); }
  // forecast lines
  g.lineWidth = 2; g.setLineDash([4, 4]); g.strokeStyle = COL.solar; g.beginPath(); for (let hr = 0; hr < 24; hr++) { const v = sunAt(st.L, hr) * 10 * Math.max(1, 1); hr ? g.lineTo(X(hr + 0.5), Y(v * 2)) : g.moveTo(X(hr + 0.5), Y(v * 2)); } g.stroke(); g.strokeStyle = COL.wind; g.beginPath(); for (let hr = 0; hr < 24; hr++) { const v = windAt(st.L, hr) * 16; hr ? g.lineTo(X(hr + 0.5), Y(v)) : g.moveTo(X(hr + 0.5), Y(v)); } g.stroke(); g.setLineDash([]);
  if (st.mode !== "plan") { g.strokeStyle = "#ffd23f"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(st.clock), cy0); g.lineTo(X(st.clock), cy0 + ch); g.stroke(); }
  g.fillStyle = "#cfe3ff"; g.font = "700 11px system-ui"; g.textAlign = "left"; g.fillText(st.mode === "plan" ? T("plan") : `${String(Math.floor(h)).padStart(2, "0")}:00   CO\u2082 ${st.res ? Math.round(st.res.hours.slice(0, Math.floor(h) + 1).reduce((s, q) => s + q.gas * 0.5, 0)) : 0}/${st.L.co2} t`, 8, cy0 - 3); }
const D = 0;
G.menu(startLevel, { en: "Keep the lights on all day. Clean power, smart storage, a fixed budget.", es: "Mantén las luces encendidas todo el día. Energía limpia, almacenamiento inteligente, presupuesto fijo." });
science(G, () => { if (!st || st.mode !== "run") return null; const hr = Math.min(23, Math.floor(st.clock)), pc = (x) => `${Math.round(x * 100)}%`;
  return [
    { k: { en: "Time", es: "Hora" }, v: `${String(hr).padStart(2, "0")}:00`, f: { en: "one day", es: "un día" }, why: { en: "A power grid must match supply to demand every second", es: "La red debe igualar oferta y demanda cada segundo" } },
    { k: { en: "Demand", es: "Demanda" }, v: pc(DEMAND[hr]), f: { en: "of the evening peak", es: "del pico de la tarde" }, why: { en: "People use most electricity in the early evening", es: "Se gasta más electricidad al caer la tarde" } },
    { k: { en: "Sun", es: "Sol" }, v: pc(sunAt(st.L, hr)), f: { en: "solar output", es: "placas solares" }, why: { en: "Solar panels make nothing at night: store energy or use another source", es: "De noche no hay sol: guarda energía o usa otra fuente" } },
    { k: { en: "Wind", es: "Viento" }, v: pc(windAt(st.L, hr)), f: { en: "turbine output", es: "aerogeneradores" }, why: { en: "Wind comes and goes, so grids mix several sources", es: "El viento va y viene: por eso se mezclan fuentes" } },
  ]; });
window.__pd = { get st() { return st; }, startDay, update };
S3.run((dt) => { cam.apply(dt); land.tick(performance.now() / 1000); V.tick(performance.now() / 1000); });
