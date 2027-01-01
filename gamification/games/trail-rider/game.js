/* Trail Rider: a motorbike on a wild mountain road. Steer, gas and brake, and watch height turn into speed. */
import { createGame } from "../../engine/pl-kit.js?v=8";
import { createMusic } from "../../engine/pl-music.js?v=2";
import { stage3d, hud, buttons, keys } from "../../engine/pl-3d.js?v=1";
import { units } from "../../engine/pl-science.js?v=1";
import { firstTime } from "../../engine/pl-story3d.js?v=1";
import { unbox } from "../../engine/pl-mystery.js?v=1";
import { kit, particles } from "../sky-courier/world.js?v=2";
import { LEVELS, STEP, HALF, buildRoad, obstacles, newRide, step, at, safeSpeed, ke, pe, stars } from "./sim.js?v=2";
import { mountain, motorbike, place } from "./world.js?v=3";
import { energyStory } from "./story.js?v=2";

const G = createGame({ id: "trail-rider", name: { en: "Trail Rider", es: "Rutas en moto" }, levels: LEVELS.length, theme: { bg: "#1c3550", sig: "#ffb545" } });
const music = createMusic(G, {});
const TX = {
  en: { intro: "Ride the mountain road. Turn height into speed, and do not fly off the edge.", gas: "GAS", brake: "BRAKE", left: "Left", right: "Right", names: ["First climb", "The wooden bridge", "Tunnel pass", "Hairpin peak", "Cloud road", "The impossible road"],
    fall: "Over the edge! Brake before bends", back: "Back at the last flag", scrape: "Ouch, the rock wall", "crash-bus": "You hit the bus!", "crash-truck": "You hit the truck!", "crash-rock": "Rock! Speed lost as heat", "crash-goat": "The goat is not impressed", checkpoint: "Flag saved", empty: "No fuel! Roll on your height energy", refill: "Refilled at the last flag", slow: "Too fast for this bend: BRAKE", won: "You made it!", free: "FREE SPEED: height is pushing you",
    hint: "Hold GAS. Drag or use arrows to steer.", ke: "Moving", pe: "Height", fuel: "Fuel", heat: "Heat lost", whyK: "Kinetic energy = ½ × mass × speed². Twice the speed, four times the energy", whyP: "Potential energy = mass × 9.8 × height. Going down turns it into speed", whyF: "The engine turns fuel energy into movement and height", whyH: "Brakes, air and tyres turn movement into heat. Energy never vanishes" },
  es: { intro: "Recorre la carretera de montaña. Convierte la altura en velocidad y no te salgas.", gas: "GAS", brake: "FRENO", left: "Izquierda", right: "Derecha", names: ["Primera subida", "El puente de madera", "Paso del túnel", "Pico de curvas", "Camino de nubes", "La ruta imposible"],
    fall: "¡Al vacío! Frena antes de las curvas", back: "De vuelta a la última bandera", scrape: "¡Ay, la pared!", "crash-bus": "¡Chocaste con el autobús!", "crash-truck": "¡Chocaste con el camión!", "crash-rock": "¡Roca! Velocidad perdida en calor", "crash-goat": "La cabra no está contenta", checkpoint: "Bandera guardada", empty: "¡Sin gasolina! Rueda con tu altura", refill: "Depósito lleno en la última bandera", slow: "Muy rápido para la curva: FRENA", won: "¡Lo lograste!", free: "VELOCIDAD GRATIS: la altura te empuja",
    hint: "Mantén GAS. Arrastra o usa las flechas.", ke: "Movimiento", pe: "Altura", fuel: "Gasolina", heat: "Calor", whyK: "Energía cinética = ½ × masa × velocidad². Doble velocidad, cuatro veces más energía", whyP: "Energía potencial = masa × 9,8 × altura. Al bajar se vuelve velocidad", whyF: "El motor convierte la energía de la gasolina en movimiento y altura", whyH: "Frenos, aire y ruedas convierten el movimiento en calor. La energía no desaparece" },
};
const T = (k) => TX[G.lang][k];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const h = hud(G); let S3, K, L, q, road, obs, land, bike, fx, lvl = 0, live = false, tm = 0, B, down, drag = 0, camPos = null, camLook = null, shake = 0, lastWarn = 0, lastPanel = 0;

/* ---------- the energy bars, in their own strip under the road ---------- */
const css = document.createElement("style"); css.textContent = `
.tr-en{flex:none;background:#0b1020;border-top:2px solid #ffb54566;color:#fff;font:700 11px system-ui;padding:4px 8px 5px}
.tr-en[hidden]{display:none}
.tr-en .top{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:2px}.tr-en .top b{font:900 17px system-ui;color:#ffd23f}
.tr-en button{font:inherit;color:inherit;border:1px solid #ffffff33;background:#151d38;border-radius:8px;min-width:44px;min-height:26px;cursor:pointer}
.tr-en .row{display:grid;grid-template-columns:78px 1fr 58px;align-items:center;gap:6px;width:100%;border:0;background:none;padding:0;min-height:17px;text-align:left}
.tr-en .row i{height:10px;border-radius:6px;background:#ffffff1e;overflow:hidden;display:block}.tr-en .row i u{display:block;height:100%;width:0;border-radius:6px;transition:width .12s linear}
.tr-en .row em{font-style:normal;text-align:right;color:#cfe9ff}
.tr-why{position:absolute;left:8px;right:8px;top:26%;z-index:45;pointer-events:none;text-align:center;font:800 15px/1.35 system-ui;color:#fff;background:rgba(8,10,26,.95);border:2px solid #ffb545;border-radius:14px;padding:10px}`;
document.head.append(css);
const panel = document.createElement("div"); panel.className = "tr-en"; panel.hidden = true; G.stage.after(panel);
const ROWS = [["ke", "#3fd0ff", "whyK"], ["pe", "#ffd23f", "whyP"], ["fuel", "#6fe06f", "whyF"], ["heat", "#ff6a4a", "whyH"]];
function buildPanel() {
  panel.innerHTML = `<div class="top"><span class="sp"></span><span class="ht"></span><button type="button" class="u"></button></div>` + ROWS.map(([k, c]) => `<button type="button" class="row" data-k="${k}"><span>${T(k)}</span><i><u style="background:${c}"></u></i><em></em></button>`).join("");
}
panel.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.classList.contains("u")) { try { localStorage.setItem("pl-units", units.imperial ? "metric" : "imperial"); } catch {} location.reload(); return; }
  const why = ROWS.find((r) => r[0] === b.dataset.k)?.[2]; if (!why) return; document.querySelectorAll(".tr-why").forEach((x) => x.remove()); const d = G.el(T(why), "tr-why"); G.stage.append(d); setTimeout(() => d.remove(), 5000); };
function paintPanel() {
  if (tm - lastPanel < 0.1) return; lastPanel = tm; const p = at(road, q.s), K0 = ke(q.v), P0 = pe(p.h), top = Math.max(pe(q.top), ke(25)) * 1.05, kj = (v) => `${Math.round(v / 1000)} kJ`;
  panel.querySelector(".sp").innerHTML = `<b>${units.speed(Math.abs(q.v))}</b>`; panel.querySelector(".ht").innerHTML = `${T("pe")} <b>${units.dist(p.h)}</b>`; panel.querySelector(".u").textContent = units.imperial ? "⇄ km" : "⇄ mi";
  const vals = [[K0 / top, kj(K0)], [P0 / top, kj(P0)], [q.fuel / (L.fuel * 1000), kj(q.fuel)], [q.heat / (L.fuel * 1000), kj(q.heat)]];
  panel.querySelectorAll(".row").forEach((row, i) => { row.querySelector("u").style.width = Math.min(100, vals[i][0] * 100) + "%"; row.querySelector("em").textContent = vals[i][1]; });
}

/* ---------- engine sound ---------- */
let ac = null, motor = null;
function audio() { if (ac) return ac.resume(); const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = "sawtooth"; f.type = "lowpass"; f.frequency.value = 500; g.gain.value = 0; o.connect(f); f.connect(g); g.connect(ac.destination); o.start(); motor = { o, g }; }

function build(i) {
  if (land) S3.scene.remove(land.world); L = LEVELS[i]; road = buildRoad(L); obs = obstacles(L, road); q = newRide(L); q.top = Math.max(...road.map((p) => p.h)); camPos = camLook = null;
  land = mountain(K, road, obs, S3.scene);
  for (const sg of land.signs) land.signAt(sg, units.speed(sg.v).split(" ")[0], units.speed(sg.v).split(" ")[1]);
  bike = motorbike(K); land.world.add(bike.g); fx = particles(K, land.world);
}
function start(i) {
  lvl = i; G.closeScreen(); document.querySelectorAll(".tr-why").forEach((x) => x.remove()); build(i); live = false;
  const go = () => { live = true; h.show(true); B.show(true); buildPanel(); panel.hidden = false; lastPanel = -1; music.start(); G.toast(`<b>${T("names")[i]}</b>`, 2400); };
  if (firstTime("trail-rider")) energyStory(G, S3.THREE, go); else go();
}
const puff = (color, n, spread = 1, life = 0.9, up = 1) => { for (let k = 0; k < n; k++) fx.add(...place(road, q.s - 0.8, q.d, 0.3), { color, size: 0.3 + Math.random() * 0.4, grow: 1.6, vx: (Math.random() - 0.5) * 3 * spread, vz: (Math.random() - 0.5) * 3 * spread, vy: Math.random() * up, life, opacity: 0.6 }); };
function handle(e) {
  if (e === "fall") { G.toast(T("fall"), 2200); G.sfx.play("wrong"); shake = 0.8; }
  else if (e === "win") { live = false; G.sfx.play("win"); const s = stars(L, q); setTimeout(() => { h.show(false); B.show(false); panel.hidden = true; unbox(G, S3.THREE, () => G.win(lvl, s, `${T("won")} ${T("fuel")} ${Math.round(q.used / 1000)} kJ · ${T("heat")} ${Math.round(q.heat / 1000)} kJ`, start)); }, 900); }
  else if (e === "checkpoint") { G.toast(T(e), 1200); G.sfx.play("pickup"); }
  else { G.toast(T(e), 1800); if (e.startsWith("crash") || e === "scrape") { G.sfx.play("thud"); shake = 0.5; puff(0xcbb890, 14, 2.5, 0.8, 3); } }
}
function update(dt) {
  if (!q || !bike) return; tm += dt;
  const key = (down.ArrowLeft || down.a || B.held.left ? 1 : 0) - (down.ArrowRight || down.d || B.held.right ? 1 : 0), steer = Math.max(-1, Math.min(1, key - drag));
  const gas = live && (B.held.gas || down.ArrowUp || down.w || down[" "]), brake = live && (B.held.brake || down.ArrowDown || down.s);
  if (live) {
    for (const e of step(road, obs, q, { gas, brake, steer }, dt)) handle(e);
    const p = at(road, q.s), ahead = at(road, q.s + 22), warn = q.v > safeSpeed(ahead.bend) + 2 || q.v > safeSpeed(p.bend) + 2;
    if (warn && tm - lastWarn > 3.5 && !q.fallen) { lastWarn = tm; G.toast(T("slow"), 1500); G.sfx.play("click"); }
    h.set(`🏁 ${units.dist(Math.max(0, (road.length - 1) * STEP - 6 - q.s))}`, q.falls ? `🪂 ${q.falls}` : "", warn ? `<b style="color:#ff8a6a">⚠️</b>` : "");
    h.tip(lvl === 0 && q.t < 8 ? T("hint") : !gas && !brake && p.slope < -0.06 && q.v > 4 ? T("free") : "");
    paintPanel();
  }
  const p = at(road, q.s), falling = q.fallen > 0, fk = falling ? 2.4 - q.fallen : 0;
  bike.g.position.set(...place(road, q.s, q.d + (falling ? Math.sign(q.d) * fk * 2.5 : 0), 0.05 - fk * fk * 6));
  bike.g.rotation.order = "YXZ"; bike.g.rotation.y = -p.head + steer * 0.18; bike.g.rotation.x = Math.atan(p.slope);
  bike.lean.rotation.z += (steer * 0.4 + Math.max(-0.5, Math.min(0.5, p.bend * q.v * q.v * 0.05)) - bike.lean.rotation.z) * Math.min(1, dt * 7); if (falling) bike.lean.rotation.z = fk * 4;
  bike.wheels.forEach((w) => (w.rotation.x -= (q.v * dt) / 0.45));
  if (live && gas && q.fuel > 0 && Math.random() < dt * 12) puff(0x9a9aa4, 1);
  if (live && brake && q.v > 6) { if (Math.random() < dt * 30) fx.add(...place(road, q.s - 0.9, q.d, 0.25), { color: Math.random() < 0.5 ? 0xffb02a : 0xff5a1a, size: 0.35, grow: -0.5, vy: 1 + Math.random(), life: 0.4, add: true }); }
  else if (live && Math.abs(q.d) > HALF - 0.6 && q.v > 5 && Math.random() < dt * 20) puff(0xcbb890, 1);
  for (const { o, m } of land.models) if (o.kind === "goat") { m.position.set(...place(road, o.s, o.d, 0)); m.rotation.y = -at(road, o.s).head + (Math.cos(q.t * 0.7 + o.ph) > 0 ? Math.PI / 2 : -Math.PI / 2); }
  if (motor) { motor.g.gain.setTargetAtTime(live && G.sfx.isOn() && q.fuel > 0 ? (gas ? 0.07 : 0.025) : 0, ac.currentTime, 0.08); motor.o.frequency.setTargetAtTime(48 + Math.abs(q.v) * 5 + (gas ? 14 : 0), ac.currentTime, 0.08); }
  fx.tick(dt);
  /* camera behind and above, looking well up the road; lower inside tunnels */
  const tall = S3.aspect < 1, c = S3.camera, tunnel = at(road, q.s - 7).extra === "tunnel" || p.extra === "tunnel", back = tunnel ? 6 : 7.5 + Math.abs(q.v) * 0.08, up = tunnel ? 2.6 : tall ? 5.3 : 4;
  const from = place(road, Math.max(0, q.s - back), q.d * 0.6, up), to = place(road, q.s + 11, q.d * 0.3, 0.8);
  if (q.s < back) { const a = at(road, 0); from[0] -= Math.sin(a.head) * (back - q.s); from[2] += Math.cos(a.head) * (back - q.s); }
  if (!falling) { if (!camPos) { camPos = new S3.THREE.Vector3(...from); camLook = new S3.THREE.Vector3(...to); } camPos.lerp(new S3.THREE.Vector3(...from), Math.min(1, dt * 7)); camLook.lerp(new S3.THREE.Vector3(...to), Math.min(1, dt * 7)); } else camLook.lerp(bike.g.position, Math.min(1, dt * 4));
  c.position.copy(camPos); shake = Math.max(0, shake - dt); if (!still && shake > 0) { c.position.x += Math.sin(tm * 40) * shake * 0.4; c.position.y += Math.sin(tm * 33) * shake * 0.3; }
  c.lookAt(camLook); const f = c.fov, want = (tall ? 72 : 55) + (still ? 0 : Math.max(0, Math.abs(q.v) - 12) * 0.7); if (Math.abs(want - f) > 0.3) { c.fov = f + (want - f) * Math.min(1, dt * 3); c.updateProjectionMatrix(); }
  S3.sun.position.set(bike.g.position.x + 14, bike.g.position.y + 30, bike.g.position.z + 8); S3.sun.target.position.copy(bike.g.position);
}

(async () => {
  S3 = await stage3d(G, { sky: 0xbfe0f8, fog: [70, 520], fov: 55, sun: 0.95, amb: 0.7, shadow: 30 }); if (!S3) return;
  S3.camera.far = 1400; S3.camera.updateProjectionMatrix(); K = kit(S3.THREE);
  B = buttons(G, [{ id: "left", label: "◀", aria: T("left"), hold: true, alt: true }, { id: "brake", label: T("brake"), hold: true, alt: true }, { id: "gas", label: T("gas"), hold: true }, { id: "right", label: "▶", aria: T("right"), hold: true, alt: true }]);
  B.els.gas.style.minWidth = "110px"; B.show(false); h.show(false); down = keys();
  /* drag anywhere on the road view to steer */
  let from = null; const end = () => { from = null; drag = 0; };
  S3.el.addEventListener("pointerdown", (e) => { from = e.clientX; S3.el.setPointerCapture(e.pointerId); }); S3.el.addEventListener("pointermove", (e) => { if (from !== null) { const dx = e.clientX - from; drag = Math.abs(dx) < 6 ? 0 : Math.max(-1, Math.min(1, dx / 55)); } }); S3.el.addEventListener("pointerup", end); S3.el.addEventListener("pointercancel", end);
  addEventListener("pointerdown", audio);
  G.lesson = (back) => energyStory(G, S3.THREE, back);
const menu = () => { panel.hidden = true; G.menu(start, { en: TX.en.intro, es: TX.es.intro }); };
  G.onLang = () => { B.els.gas.textContent = T("gas"); B.els.brake.textContent = T("brake"); if (!live) menu(); else buildPanel(); };
  build(0); S3.run(update); menu();
  window.__g = { get q() { return q; }, get road() { return road; }, get obs() { return obs; }, start, LEVELS };
})();
