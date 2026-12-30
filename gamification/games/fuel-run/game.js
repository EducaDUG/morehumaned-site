/* Fuel Run: drive a toy car over rolling hills and reach town before the light goes, on one tank. Hold GAS, let go to coast. */
import { lookAround } from "../../engine/pl-view.js?v=1";
import { createGame } from "../../engine/pl-kit.js?v=8";
import { createMusic } from "../../engine/pl-music.js?v=2";
import { createVoice } from "../../engine/pl-voice.js?v=5";
import { stage3d, hud, buttons, keys } from "../../engine/pl-3d.js?v=1";
import { LEVELS, height, slope, newRun, step, stars } from "./sim.js?v=3";
import { street } from "./street.js?v=2";
import { science } from "../../engine/pl-science.js?v=1";
let town = null, lane = -2.3, want = -2.3, dragX = null, bumped = 0;
const G = createGame({ id: "fuel-run", name: { en: "Fuel Run", es: "Ruta de combustible" }, levels: LEVELS.length, theme: { bg: "#f6b26b", sig: "#ffd54a" } });
const music = createMusic(G, { root: 55, bpm: 104, scale: [0, 2, 4, 7, 9], prog: [[0, [0, 4, 7]], [5, [0, 4, 7]], [-3, [0, 3, 7]], [7, [0, 4, 7]]], pad: 0.025, bass: 0.09, arp: { p: 0.6, every: 2, pattern: [0, 2, 4, 1, 3], type: "triangle", vol: 0.04 }, hat: 0.012, vol: 0.5 });
const voice = createVoice(G, music);
const TX = {
  en: { intro: "Get your car to town on one tank. Hold GAS to drive. Let go to coast for free.", go: "Start driving", gas: "GAS", brake: "BRAKE", fuel: "Fuel", time: "Time", left: "to town", hint: "Hold GAS (or the up arrow). Let go and watch the fuel stop dropping.", empty: "Out of fuel. The tow truck is bringing a can.", station: "Topped up!", st: "Slow down at the pump to refuel", oncoming: "Traffic coming! Keep left", arrived: "You made it to town.", used: "Fuel went on", roll: "rolling", air: "pushing air", climb: "climbing",
    l: ["First drive", "Little hills", "Big hills", "Headwind", "Heavy load", "Fuel stop", "Windy haul", "Mountain day"],
    b: ["The engine only burns fuel while you press GAS. Let go before the finish and coast in.", "Climbing costs fuel. Going down is free, so lift your foot at the top.", "Build a little speed before a hill, then ease off over the crest.", "The wind pushes back. Air drag grows fast with speed, so slow and steady saves fuel.", "A heavy car needs more fuel to roll and to climb.", "There is a pump halfway. Brake so you arrive slowly.", "Wind and cargo together. Plan where to coast.", "Everything you know, all at once."] },
  es: { intro: "Lleva tu coche al pueblo con un depósito. Mantén ACELERAR para avanzar. Suelta y rueda gratis.", go: "A conducir", gas: "ACELERAR", brake: "FRENAR", fuel: "Gasolina", time: "Tiempo", left: "al pueblo", hint: "Mantén ACELERAR (o la flecha arriba). Suelta y verás que la gasolina deja de bajar.", empty: "Sin gasolina. La grúa trae un bidón.", station: "¡Depósito listo!", st: "Frena en el surtidor para repostar", oncoming: "¡Vienen coches! Por la izquierda", arrived: "Has llegado al pueblo.", used: "La gasolina se fue en", roll: "rodar", air: "empujar el aire", climb: "subir",
    l: ["Primer viaje", "Colinas suaves", "Grandes colinas", "Viento en contra", "Carga pesada", "Parada a repostar", "Ruta ventosa", "Día de montaña"],
    b: ["El motor solo gasta mientras aceleras. Suelta antes de la meta y llega rodando.", "Subir gasta gasolina. Bajar es gratis, así que levanta el pie en la cima.", "Toma un poco de impulso antes de la cuesta y suelta al pasar la cima.", "El viento empuja en contra. La resistencia del aire crece mucho con la velocidad.", "Un coche pesado gasta más al rodar y al subir.", "Hay un surtidor a mitad de camino. Frena para llegar despacio.", "Viento y carga a la vez. Planifica dónde rodar.", "Todo lo aprendido, a la vez."] },
};
const T = (k) => TX[G.lang][k];
const h = hud(G); let S3, L, run, lvl = 0, car, wheels = [], world, live = false, tm = 0, B, down, puffs = [], truck;
const ROAD = 9;
function ground(x0, x1, z0, z1, color, lift) {
  const { THREE } = S3, nx = Math.ceil((x1 - x0) / 2), g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, 2), p = g.attributes.position;
  g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  for (let i = 0; i < p.count; i++) p.setY(i, height(L, p.getX(i)) + lift);
  g.computeVertexNormals(); const m = new THREE.Mesh(g, S3.mat(color)); m.receiveShadow = true; world.add(m); return m;
}
function makeCar() {
  const g = S3.group(0, 0, 0, world), body = S3.group(0, 0, 0, g);
  S3.box(3.2, 0.8, 1.8, 0xe5484d, 0, 0.95, 0, body, { roughness: 0.35, metalness: 0.2 }); S3.box(1.7, 0.75, 1.65, 0xfff3d6, -0.25, 1.65, 0, body);
  S3.box(1.5, 0.5, 1.68, 0x8fd3ff, -0.25, 1.65, 0, body, { roughness: 0.1 }); S3.ball(0.16, 0xfff6a0, 1.62, 1.0, 0.55, body, { emissive: 0xffd54a }); S3.ball(0.16, 0xfff6a0, 1.62, 1.0, -0.55, body, { emissive: 0xffd54a });
  S3.ball(0.34, 0xffd9a8, 0.05, 1.75, 0.3, body);
  S3.box(0.5, 0.12, 2.3, 0x1b1b2e, -1.65, 1.75, 0, body); [-0.7, 0.7].forEach((z) => { S3.box(0.15, 0.45, 0.12, 0x1b1b2e, -1.6, 1.48, z, body); S3.box(0.08, 0.26, 0.45, 0xff2a2a, -1.63, 1.05, z, body, { emissive: 0xff2020 }); S3.cyl(0.13, 0.13, 0.3, 0xcfd4dc, -1.68, 0.62, z * 0.6, body, { metalness: 0.8 }).rotation.z = Math.PI / 2; });
  S3.box(0.06, 0.28, 0.7, 0xffffff, -1.63, 0.82, 0, body); S3.box(3.0, 0.14, 1.84, 0xffffff, 0, 1.36, 0, body);
  wheels = [[-1.05, 0.95], [1.05, 0.95], [-1.05, -0.95], [1.05, -0.95]].map(([x, z]) => { const w = S3.group(x, 0.5, z, g); const t = S3.cyl(0.5, 0.5, 0.4, 0x222222, 0, 0, 0, w); t.rotation.x = Math.PI / 2; S3.box(0.6, 0.12, 0.44, 0xd8d8d8, 0, 0, 0, w); return w; });
  if (L.cargo) { S3.box(1.2, 0.7, 1.2, 0xc98a4b, -0.35, 2.4, 0, body); S3.box(1.25, 0.12, 1.25, 0x8a5a32, -0.35, 2.4, 0, body); }
  return g;
}
/* a real finish: black and white squares painted across the road, on the two posts and on the banner overhead */
function chequered(x0) {
  const q = 0.75, col = (i, j) => ((i + j) % 2 ? 0x111118 : 0xffffff), y = (x) => height(L, x), half = ROAD / 2, n = Math.round(ROAD / q);
  for (let i = 0; i < 4; i++) for (let j = 0; j < n; j++) { const x = x0 + (i - 1.5) * q; S3.box(q, 0.05, q, col(i, j), x, y(x) + 0.11, -half + (j + 0.5) * q, world).rotation.z = Math.atan(slope(L, x)); }
  for (const z of [-half - 0.25, half + 0.25]) for (let i = 0; i < 8; i++) S3.box(0.4, 0.55, 0.4, col(i, z > 0 ? 1 : 0), x0, y(x0) + 0.28 + i * 0.55, z, world);
  for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) S3.box(0.3, q, q, col(i, j), x0, y(x0) + 3.9 + i * q, -half + (j + 0.5) * q, world);
}
function build(i) {
  if (world) S3.scene.remove(world); world = S3.group(); L = LEVELS[i]; puffs = [];
  const x1 = L.len + 80;
  ground(-60, x1 + 80, -ROAD / 2, ROAD / 2, 0x4a4e58, 0.02); ground(-60, x1 + 80, -0.14, -0.02, 0xffc533, 0.05); ground(-60, x1 + 80, 0.02, 0.14, 0xffc533, 0.05);
  for (const z of [-ROAD / 2 - 0.2, ROAD / 2 + 0.2]) ground(-60, x1 + 80, z - 0.2, z + 0.2, 0xf4f4f4, 0.09);
  ground(-60, x1 + 80, -8.5, -ROAD / 2 - 0.4, 0xb9b4ac, 0.03); ground(-60, x1 + 80, ROAD / 2 + 0.4, 8.5, 0xb9b4ac, 0.03);
  ground(-60, x1 + 80, -60, -8.5, 0x74b04c, 0); ground(-60, x1 + 80, 8.5, 60, 0x74b04c, 0);
  for (let x = -40; x < x1; x += 4) for (const z of [-2.3, 2.3]) S3.box(1.6, 0.04, 0.14, 0xffffff, x, height(L, x) + 0.08, z, world).rotation.z = Math.atan(slope(L, x));
  town = street(S3, L, height, world); lane = want = -2.3;
  chequered(L.len);
  for (const x of L.stations || []) { const y = height(L, x), g = S3.group(x, y, -6.4, world); S3.box(0.9, 2, 0.7, 0x22b8a0, 0, 1, 0, g); S3.box(0.6, 0.5, 0.75, 0xffffff, 0, 1.5, 0, g); S3.box(5, 0.3, 4, 0xff7a3d, 0, 3.6, 0.8, g); S3.cyl(0.12, 0.12, 3.6, 0xdddddd, 0, 1.8, -0.8, g); const l = S3.label("⛽", { h: 1.6 }); l.position.set(0, 5, 0); g.add(l); }
  car = makeCar(); truck = S3.group(0, 0, -5, world); S3.box(2.6, 1.3, 1.6, 0xffc533, 0, 1.1, 0, truck); S3.box(0.9, 0.9, 1.5, 0xffc533, 1.6, 0.9, 0, truck); S3.ball(0.2, 0xff5a3d, 0, 2, 0, truck, { emissive: 0xff5a3d }); truck.visible = false;
}
function start(i) {
  lvl = i; G.closeScreen(); build(i); run = newRun(L); live = true; h.show(true); B.show(true); music.start(); voice.speak("l" + i, true);
  G.toast(`<b>${T("l")[i]}</b><br>${T("b")[i]}`, 5200);
}
function finish() {
  live = false; const s = stars(L, run), u = run.used, tot = u.roll + u.air + u.climb || 1, pc = (v) => Math.round((v / tot) * 100) + "%";
  setTimeout(() => { h.show(false); B.show(false); G.win(lvl, s, `${T("arrived")} ${T("used")}: ${T("roll")} ${pc(u.roll)}, ${T("air")} ${pc(u.air)}, ${T("climb")} ${pc(u.climb)}. ${T("time")} ${Math.round(run.t)}s (★★★ ≤ ${L.par}s)`, start); }, 900);
}
function update(dt) {
  if (!run || !car) return; tm += dt;
  if (live) {
    const gas = B.held.gas || down.ArrowUp || down.w || down[" "], brake = B.held.brake || down.ArrowDown || down.s;
    const pedal = brake ? "brake" : gas ? "gas" : null;
    for (const e of step(L, run, pedal, dt)) { if (e === "empty") { G.toast(T("empty"), 2100); G.sfx.play("wrong"); } if (e === "station") { G.toast(T("station")); G.sfx.play("correct"); } if (e === "refuelled") G.sfx.play("pickup"); if (e === "finish") { G.sfx.play("win"); finish(); } }
    if (pedal === "gas" && run.fuel > 0 && Math.random() < dt * 14) { const p = S3.ball(0.22, 0xdddddd, run.x - 1.9, height(L, run.x) + 0.7, lane, world, { transparent: true, opacity: 0.6 }); p.userData.a = 0; puffs.push(p); }
    const st = run.stations.find((q) => !q.done && q.x - run.x > 0 && q.x - run.x < 60);
    h.set(`⛽ ${Math.round(run.fuel)} mL <i style="display:inline-block;width:64px;height:9px;border-radius:5px;background:linear-gradient(90deg,${run.fuel < 20 ? "#ff5a3d" : "#3fb6a8"} ${(run.fuel / L.fuel) * 100}%,#0006 0)"></i>`, `⏱ ${Math.round(run.t)}s`, `🏁 ${Math.max(0, Math.round(L.len - run.x))} m`, L.wind ? `💨 ←` : "", L.cargo ? "📦" : "");
    h.tip(st ? T("st") : lvl === 0 && run.t < 14 ? T("hint") : slope(L, run.x) < -0.08 ? "↘" : "");
  }
  for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.userData.a += dt; p.position.y += dt; p.scale.setScalar(1 + p.userData.a * 2); if (p.userData.a > 0.7) { world.remove(p); puffs.splice(i, 1); } }
  const y = height(L, run.x); const turn = (down.ArrowRight || down.d ? 1 : 0) - (down.ArrowLeft || down.a ? 1 : 0); want = Math.max(-3.6, Math.min(3.6, want + turn * dt * 6));
  /* the other side of the road belongs to the traffic coming towards you: a bump slows you and puts you back */
  bumped -= dt; if (live && town && town.traffic && bumped <= 0 && lane > 0.6 && town.traffic.some((c) => Math.abs(c.g.position.x - run.x) < c.half + 1.6)) { bumped = 2; run.v *= 0.25; want = -2.3; G.toast(T("oncoming"), 1800); G.sfx.play("thud"); } const dz = (want - lane) * Math.min(1, dt * 5); lane += dz;
  car.rotation.order = "YZX"; car.position.set(run.x, y, lane); car.rotation.y = -dz * 2.5; car.rotation.z = Math.atan(slope(L, run.x)); wheels.forEach((w) => (w.rotation.z -= (run.v * dt) / 0.5));
  truck.visible = run.tow > 0; if (truck.visible) truck.position.set(run.x - 4 - run.tow * 6, height(L, run.x - 4), -5);
  /* chase camera: behind the car, looking up the street */
  const tall = S3.aspect < 1, c = S3.camera, back = tall ? 8.5 : 9.5, kick = Math.min(1, run.v / 25);
  c.position.set(run.x - back - kick, height(L, run.x - back) + (tall ? 4.6 : 3.8), lane * 0.6); c.lookAt(run.x + 11, height(L, run.x + 11) + 1.3, lane * 0.35); if (town) town(dt, tm, run.x);
  S3.sun.position.set(run.x + 12, y + 24, 10); S3.sun.target.position.set(run.x, y, 0);
  const dusk = Math.min(1, run.t / (L.par * 1.6)); S3.scene.background.setRGB(0.56 + 0.4 * dusk, 0.82 - 0.22 * dusk, 1 - 0.55 * dusk); S3.scene.fog.color.copy(S3.scene.background);
}
(async () => {
  S3 = await stage3d(G, { sky: 0x8fd3ff, fog: [60, 165], fov: 52, sun: 0.9, amb: 0.7 }); lookAround(G, S3.renderer, { turn: 0.2 }); if (!S3) return;
  S3.el.addEventListener("pointerdown", (e) => (dragX = e.clientX)); S3.el.addEventListener("pointermove", (e) => { if (dragX !== null) { want = Math.max(-3.6, Math.min(3.6, want + (e.clientX - dragX) * 0.025)); dragX = e.clientX; } }); addEventListener("pointerup", () => (dragX = null));
  B = buttons(G, [{ id: "brake", label: T("brake"), hold: true, alt: true }, { id: "gas", label: T("gas"), hold: true }]); B.els.gas.style.minWidth = "150px"; B.show(false); h.show(false); down = keys();
  G.onLang = () => { B.els.gas.textContent = T("gas"); B.els.brake.textContent = T("brake"); if (!live) menu(); };
  const menu = () => G.menu(start, { en: TX.en.intro, es: TX.es.intro });
  L = LEVELS[0]; build(0); run = newRun(L); S3.run(update); menu();
  /* the science of the drive: one unit of fuel is one millilitre, which gives real car figures */
  science(G, (u) => { if (!live || !run) return null; const gas = (B.held.gas || down.ArrowUp || down.w || down[" "]) && run.fuel > 0, used = run.used.roll + run.used.air + run.used.climb;
    const now = gas && run.v > 1 ? (9.5 * 0.026 + 0.35 / run.v) * 100 : 0, trip = run.x > 5 ? (used / run.x) * 100 : 0;
    return [
      { k: { en: "Speed", es: "Velocidad" }, v: u.speed(run.v), f: { en: "right now", es: "ahora" }, u: 1, why: { en: "Speed is how far you go in each unit of time", es: "La velocidad es cuánto avanzas en cada unidad de tiempo" } },
      { k: { en: "Average", es: "Media" }, v: u.speed(run.t > 0 ? run.x / run.t : 0), f: `${u.dist(run.x)} ÷ ${u.n(run.t)} s`, why: { en: "Average speed = total distance ÷ total time", es: "Velocidad media = distancia total ÷ tiempo total" } },
      { k: { en: "Fuel use", es: "Consumo" }, v: run.x > 5 ? u.economy(trip) : "–", f: { en: `now ${now ? u.economy(now) : "0, coasting"}`, es: `ahora ${now ? u.economy(now) : "0, rodando"}` }, why: u.imperial ? { en: "Miles per gallon: how far one gallon takes you. Bigger is better", es: "Millas por galón: cuánto avanzas con un galón. Más es mejor" } : { en: "L per 100 km: fuel needed for 100 kilometres. Smaller is better", es: "L cada 100 km: gasolina para 100 kilómetros. Menos es mejor" } }
    ]; });
  window.__g = { get run() { return run; }, start, update, LEVELS };
})();
