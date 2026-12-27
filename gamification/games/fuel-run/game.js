/* Fuel Run: drive a toy car over rolling hills and reach town before the light goes, on one tank. Hold GAS, let go to coast. */
import { createGame } from "../../engine/pl-kit.js?v=5";
import { createMusic } from "../../engine/pl-music.js?v=2";
import { createVoice } from "../../engine/pl-voice.js?v=3";
import { stage3d, hud, buttons, keys } from "../../engine/pl-3d.js?v=1";
import { LEVELS, height, slope, newRun, step, stars } from "./sim.js?v=1";
const G = createGame({ id: "fuel-run", name: { en: "Fuel Run", es: "Ruta de combustible" }, levels: LEVELS.length, theme: { bg: "#f6b26b", sig: "#ffd54a" } });
const music = createMusic(G, { root: 55, bpm: 104, scale: [0, 2, 4, 7, 9], prog: [[0, [0, 4, 7]], [5, [0, 4, 7]], [-3, [0, 3, 7]], [7, [0, 4, 7]]], pad: 0.025, bass: 0.09, arp: { p: 0.6, every: 2, pattern: [0, 2, 4, 1, 3], type: "triangle", vol: 0.04 }, hat: 0.012, vol: 0.5 });
const voice = createVoice(G, music);
const TX = {
  en: { intro: "Get your car to town on one tank. Hold GAS to drive. Let go to coast for free.", go: "Start driving", gas: "GAS", brake: "BRAKE", fuel: "Fuel", time: "Time", left: "to town", hint: "Hold GAS (or the right arrow). Let go and watch the fuel stop dropping.", empty: "Out of fuel. The tow truck is bringing a can.", station: "Topped up!", st: "Slow down at the pump to refuel", arrived: "You made it to town.", used: "Fuel went on", roll: "rolling", air: "pushing air", climb: "climbing",
    l: ["First drive", "Little hills", "Big hills", "Headwind", "Heavy load", "Fuel stop", "Windy haul", "Mountain day"],
    b: ["The engine only burns fuel while you press GAS. Let go before the finish and coast in.", "Climbing costs fuel. Going down is free, so lift your foot at the top.", "Build a little speed before a hill, then ease off over the crest.", "The wind pushes back. Air drag grows fast with speed, so slow and steady saves fuel.", "A heavy car needs more fuel to roll and to climb.", "There is a pump halfway. Brake so you arrive slowly.", "Wind and cargo together. Plan where to coast.", "Everything you know, all at once."] },
  es: { intro: "Lleva tu coche al pueblo con un depósito. Mantén ACELERAR para avanzar. Suelta y rueda gratis.", go: "A conducir", gas: "ACELERAR", brake: "FRENAR", fuel: "Gasolina", time: "Tiempo", left: "al pueblo", hint: "Mantén ACELERAR (o la flecha derecha). Suelta y verás que la gasolina deja de bajar.", empty: "Sin gasolina. La grúa trae un bidón.", station: "¡Depósito listo!", st: "Frena en el surtidor para repostar", arrived: "Has llegado al pueblo.", used: "La gasolina se fue en", roll: "rodar", air: "empujar el aire", climb: "subir",
    l: ["Primer viaje", "Colinas suaves", "Grandes colinas", "Viento en contra", "Carga pesada", "Parada a repostar", "Ruta ventosa", "Día de montaña"],
    b: ["El motor solo gasta mientras aceleras. Suelta antes de la meta y llega rodando.", "Subir gasta gasolina. Bajar es gratis, así que levanta el pie en la cima.", "Toma un poco de impulso antes de la cuesta y suelta al pasar la cima.", "El viento empuja en contra. La resistencia del aire crece mucho con la velocidad.", "Un coche pesado gasta más al rodar y al subir.", "Hay un surtidor a mitad de camino. Frena para llegar despacio.", "Viento y carga a la vez. Planifica dónde rodar.", "Todo lo aprendido, a la vez."] },
};
const T = (k) => TX[G.lang][k];
const h = hud(G); let S3, L, run, lvl = 0, car, wheels = [], world, live = false, tm = 0, B, down, puffs = [], truck;
const ROAD = 5;
function ground(x0, x1, z0, z1, color, lift) {
  const { THREE } = S3, nx = Math.ceil((x1 - x0) / 2), g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, 2), p = g.attributes.position;
  g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  for (let i = 0; i < p.count; i++) p.setY(i, height(L, p.getX(i)) + lift);
  g.computeVertexNormals(); const m = new THREE.Mesh(g, S3.mat(color)); m.receiveShadow = true; world.add(m); return m;
}
function tree(x, z, s) { const y = height(L, x) - 0.3, t = S3.group(x, y, z, world); t.scale.setScalar(s); S3.cyl(0.18, 0.25, 1.2, 0x7a4a2a, 0, 0.6, 0, t); S3.cone(1.1, 2.2, 0x2f7f4f, 0, 2.2, 0, t); S3.cone(0.8, 1.6, 0x3f9a5c, 0, 3.2, 0, t); }
function house(x, z, c) { const y = height(L, x), g = S3.group(x, y, z, world); S3.box(2.6, 2, 2.6, c, 0, 1, 0, g); const r = S3.cone(2.2, 1.4, 0xb8442f, 0, 2.7, 0, g, 4); r.rotation.y = Math.PI / 4; S3.box(0.6, 0.9, 0.1, 0x5a3a22, 0, 0.45, 1.31, g); }
function makeCar() {
  const g = S3.group(0, 0, 0, world), body = S3.group(0, 0, 0, g);
  S3.box(3.2, 0.8, 1.8, 0xe5484d, 0, 0.95, 0, body, { roughness: 0.35, metalness: 0.2 }); S3.box(1.7, 0.75, 1.65, 0xfff3d6, -0.25, 1.65, 0, body);
  S3.box(1.5, 0.5, 1.68, 0x8fd3ff, -0.25, 1.65, 0, body, { roughness: 0.1 }); S3.ball(0.16, 0xfff6a0, 1.62, 1.0, 0.55, body, { emissive: 0xffd54a }); S3.ball(0.16, 0xfff6a0, 1.62, 1.0, -0.55, body, { emissive: 0xffd54a });
  S3.ball(0.34, 0xffd9a8, 0.05, 1.75, 0.3, body);
  wheels = [[-1.05, 0.95], [1.05, 0.95], [-1.05, -0.95], [1.05, -0.95]].map(([x, z]) => { const w = S3.group(x, 0.5, z, g); const t = S3.cyl(0.5, 0.5, 0.4, 0x222222, 0, 0, 0, w); t.rotation.x = Math.PI / 2; S3.box(0.6, 0.12, 0.44, 0xd8d8d8, 0, 0, 0, w); return w; });
  if (L.cargo) { S3.box(1.2, 0.7, 1.2, 0xc98a4b, -0.35, 2.4, 0, body); S3.box(1.25, 0.12, 1.25, 0x8a5a32, -0.35, 2.4, 0, body); }
  return g;
}
function build(i) {
  if (world) S3.scene.remove(world); world = S3.group(); L = LEVELS[i]; puffs = [];
  const x1 = L.len + 80;
  ground(-60, x1, -ROAD / 2, ROAD / 2, 0x55524f, 0.02); ground(-60, x1, -0.08, 0.08, 0xffe9a0, 0.05);
  ground(-60, x1, -40, -ROAD / 2, 0x86c35a, 0); ground(-60, x1, ROAD / 2, 14, 0x74b04c, 0);
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let x = -40; x < x1; x += 7) { tree(x + rnd() * 4, -6 - rnd() * 22, 0.7 + rnd() * 0.9); if (rnd() < 0.3) tree(x, 8 + rnd() * 3, 0.5 + rnd() * 0.3); }
  for (let x = 20; x < x1; x += 90) { const g = S3.group(x, 4, -38, world); const c = S3.cone(26, 20 + rnd() * 12, 0x8a9ac8, 0, 0, 0, g, 6); c.castShadow = false; }
  [0xffd54a, 0x7de0b0, 0xff9bc2, 0x8fd3ff].forEach((c, k) => house(L.len + 6 + k * 5, k % 2 ? -7 : -10, c));
  for (const z of [-ROAD / 2, ROAD / 2]) S3.box(0.25, 3, 0.25, 0xffffff, L.len, height(L, L.len) + 1.5, z, world);
  S3.box(0.3, 0.9, ROAD + 0.3, 0x1b1b2e, L.len, height(L, L.len) + 3.2, 0, world);
  for (const x of L.stations || []) { const y = height(L, x), g = S3.group(x, y, -3.8, world); S3.box(0.9, 2, 0.7, 0x22b8a0, 0, 1, 0, g); S3.box(0.6, 0.5, 0.75, 0xffffff, 0, 1.5, 0, g); S3.box(5, 0.3, 4, 0xff7a3d, 0, 3.6, 0.8, g); S3.cyl(0.12, 0.12, 3.6, 0xdddddd, 0, 1.8, -0.8, g); const l = S3.label("⛽", { h: 1.6 }); l.position.set(0, 5, 0); g.add(l); }
  car = makeCar(); truck = S3.group(0, 0, -3.4, world); S3.box(2.6, 1.3, 1.6, 0xffc533, 0, 1.1, 0, truck); S3.box(0.9, 0.9, 1.5, 0xffc533, 1.6, 0.9, 0, truck); S3.ball(0.2, 0xff5a3d, 0, 2, 0, truck, { emissive: 0xff5a3d }); truck.visible = false;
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
    const gas = B.held.gas || down.ArrowRight || down.d || down[" "], brake = B.held.brake || down.ArrowLeft || down.a;
    const pedal = brake ? "brake" : gas ? "gas" : null;
    for (const e of step(L, run, pedal, dt)) { if (e === "empty") { G.toast(T("empty"), 2100); G.sfx.play("wrong"); } if (e === "station") { G.toast(T("station")); G.sfx.play("correct"); } if (e === "refuelled") G.sfx.play("pickup"); if (e === "finish") { G.sfx.play("win"); finish(); } }
    if (pedal === "gas" && run.fuel > 0 && Math.random() < dt * 14) { const p = S3.ball(0.22, 0xdddddd, run.x - 1.9, height(L, run.x) + 0.7, 0.4, world, { transparent: true, opacity: 0.6 }); p.userData.a = 0; puffs.push(p); }
    const st = run.stations.find((q) => !q.done && q.x - run.x > 0 && q.x - run.x < 60);
    h.set(`⛽ ${Math.round(run.fuel)} <i style="display:inline-block;width:64px;height:9px;border-radius:5px;background:linear-gradient(90deg,${run.fuel < 20 ? "#ff5a3d" : "#3fb6a8"} ${(run.fuel / L.fuel) * 100}%,#0006 0)"></i>`, `⏱ ${Math.round(run.t)}s`, `🏁 ${Math.max(0, Math.round(L.len - run.x))} m`, L.wind ? `💨 ←` : "", L.cargo ? "📦" : "");
    h.tip(st ? T("st") : lvl === 0 && run.t < 14 ? T("hint") : slope(L, run.x) < -0.08 ? "↘" : "");
  }
  for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.userData.a += dt; p.position.y += dt; p.scale.setScalar(1 + p.userData.a * 2); if (p.userData.a > 0.7) { world.remove(p); puffs.splice(i, 1); } }
  const y = height(L, run.x); car.position.set(run.x, y, 0); car.rotation.z = Math.atan(slope(L, run.x)); wheels.forEach((w) => (w.rotation.z -= (run.v * dt) / 0.5));
  truck.visible = run.tow > 0; if (truck.visible) truck.position.set(run.x - 4 - run.tow * 6, height(L, run.x - 4), -3);
  const far = S3.aspect < 1 ? 19 : 14, c = S3.camera; c.position.set(run.x - far * 0.35, y + far * 0.5, far); c.lookAt(run.x + (S3.aspect < 1 ? 3 : 7), y + 0.8, -1);
  S3.sun.position.set(run.x + 12, y + 24, 10); S3.sun.target.position.set(run.x, y, 0);
  const dusk = Math.min(1, run.t / (L.par * 1.6)); S3.scene.background.setRGB(0.56 + 0.4 * dusk, 0.82 - 0.22 * dusk, 1 - 0.55 * dusk); S3.scene.fog.color.copy(S3.scene.background);
}
(async () => {
  S3 = await stage3d(G, { sky: 0x8fd3ff, fog: [45, 130], fov: 50, sun: 0.9, amb: 0.7 }); if (!S3) return;
  B = buttons(G, [{ id: "brake", label: T("brake"), hold: true, alt: true }, { id: "gas", label: T("gas"), hold: true }]); B.els.gas.style.minWidth = "150px"; B.show(false); h.show(false); down = keys();
  G.onLang = () => { B.els.gas.textContent = T("gas"); B.els.brake.textContent = T("brake"); if (!live) menu(); };
  const menu = () => G.menu(start, { en: TX.en.intro, es: TX.es.intro });
  L = LEVELS[0]; build(0); run = newRun(L); S3.run(update); menu();
  window.__g = { get run() { return run; }, start, update, LEVELS };
})();
