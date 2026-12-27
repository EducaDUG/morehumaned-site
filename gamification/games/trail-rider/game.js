/* Trail Rider: a motocross through red canyons, seen from behind the bike. Grab the word ending that finishes the phrase, hit the lip, keep the bike level. */
import { lookAround } from "../../engine/pl-view.js?v=1";
import { createGame } from "../../engine/pl-kit.js?v=8";
import { createMusic } from "../../engine/pl-music.js?v=2";
import { createVoice } from "../../engine/pl-voice.js?v=5";
import { stage3d, hud, buttons, keys } from "../../engine/pl-3d.js?v=1";
import { LEVELS, SEG, PICK, GAP, newRide, step, jump, stars, gapStart } from "./sim.js?v=1";
const G = createGame({ id: "trail-rider", name: { en: "Trail Rider", es: "Rutas en moto" }, levels: LEVELS.length, theme: { bg: "#3a1430", sig: "#ffb84d" } });
const music = createMusic(G, { root: 50, bpm: 138, scale: [0, 3, 5, 7, 10], prog: [[0, [0, 7, 12]], [-2, [0, 7, 12]], [-4, [0, 7, 12]], [-2, [0, 7, 12]]], pad: 0.012, bass: 0.11, bassType: "sawtooth", arp: { p: 0.7, every: 2, pattern: [0, 1, 2, 1], type: "square", vol: 0.022 }, hat: 0.03, vol: 0.45 });
const voice = createVoice(G, music);
const TX = {
  en: { intro: "Ride the canyon and learn Spanish. Grab the piece that completes the words to charge your turbo.", jump: "JUMP", back: "Lean back", fwd: "Lean forward", hint: "Ride into the low piece, or JUMP for the high one. In the air, lean to keep level.", gorge: "Gorge", right: "Turbo charged!", wrong: "Not that one", splash: "Splash!", ans: "It was", clean: "Perfect landing", wobble: "Wobbly landing", won: "Trail complete.",
    l: ["First trail", "Three choices", "He and she", "Mixed canyon", "-ER ridge", "We together", "El or la", "Champion pass"] },
  es: { intro: "Recorre el cañón y aprende inglés. Recoge la pieza que completa las palabras para cargar el turbo.", jump: "SALTAR", back: "Inclinar atrás", fwd: "Inclinar adelante", hint: "Pasa por la pieza baja o SALTA por la alta. En el aire, inclínate para nivelar.", gorge: "Barranco", right: "¡Turbo cargado!", wrong: "Esa no", splash: "¡Al agua!", ans: "Era", clean: "Aterrizaje perfecto", wobble: "Aterrizaje torcido", won: "Ruta completada.",
    l: ["Primera ruta", "Tres opciones", "Con -es", "Cañón mixto", "Ahora mismo", "Ayer", "Plurales", "Paso de campeones"] },
};
const T = (k) => TX[G.lang][k];
const h = hud(G); let S3, L, s, lvl = 0, world, bike, wheels = [], rider, picks = [], live = false, tm = 0, B, down, dust = [];
const full = (q) => (q.stem.includes("__") ? q.stem.replace("__", q.right) : q.stem.startsWith("__") ? q.right + q.stem.slice(2) : q.stem + q.right);
const prompt = (q, got) => (q.stem.includes("__") ? q.stem.replace("__", got || "___") : q.stem + (got || "___"));
function makeBike() {
  const g = S3.group(0, 0, 0, world), body = S3.group(0, 0, 0, g);
  wheels = [-1.05, 1.05].map((x) => { const w = S3.group(x, 0.55, 0, body); S3.cyl(0.55, 0.55, 0.35, 0x17171c, 0, 0, 0, w, undefined, 20).rotation.x = Math.PI / 2; S3.cyl(0.25, 0.25, 0.38, 0xc8ced8, 0, 0, 0, w, { metalness: 0.7, roughness: 0.3 }).rotation.x = Math.PI / 2; S3.box(0.9, 0.07, 0.4, 0x666a72, 0, 0, 0, w); return w; });
  const o = { roughness: 0.3, metalness: 0.25 };
  S3.box(1.3, 0.42, 0.55, 0xff7a1a, 0.1, 1.05, 0, body, o); S3.box(0.9, 0.2, 0.45, 0x1b1b2e, -0.65, 1.3, 0, body); S3.box(0.7, 0.5, 0.5, 0x55585f, 0, 0.7, 0, body, { metalness: 0.6 });
  const fork = S3.cyl(0.07, 0.07, 1.3, 0xc8ced8, 0.86, 1.05, 0, body); fork.rotation.z = 0.35; S3.box(0.15, 0.12, 0.9, 0x1b1b2e, 0.62, 1.66, 0, body);
  rider = S3.group(-0.25, 1.35, 0, body); const torso = S3.box(0.5, 0.95, 0.6, 0x2f6fd0, 0.15, 0.5, 0, rider); torso.rotation.z = -0.4; S3.ball(0.36, 0xfff3d6, 0.5, 1.2, 0, rider); S3.box(0.2, 0.18, 0.55, 0x1b1b2e, 0.78, 1.2, 0, rider);
  const leg = S3.box(0.75, 0.24, 0.66, 0x24314f, 0.3, 0, 0, rider); leg.rotation.z = -0.15; const arm = S3.box(0.85, 0.17, 0.72, 0x2f6fd0, 0.62, 0.55, 0, rider); arm.rotation.z = -0.3;
  return g;
}
function build(i) {
  if (world) S3.scene.remove(world); world = S3.group(); L = LEVELS[i]; dust = []; picks = [];
  let r = 5; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, end = L.gaps * SEG + 60;
  let from = -40;
  for (let k = 0; k <= L.gaps; k++) { const to = k < L.gaps ? gapStart(k) : end; S3.box(to - from, 8, 7, 0xb5573a, (from + to) / 2, -4.05, 0, world); S3.box(to - from, 0.25, 7.2, 0xe09a5a, (from + to) / 2, -0.1, 0, world); from = k < L.gaps ? (k + 1) * SEG : to; }
  for (let k = 0; k < L.gaps; k++) { const gw = SEG - GAP, cx = gapStart(k) + gw / 2; S3.box(gw, 0.4, 14, 0x2fb6d8, cx, -7.6, 0, world, { emissive: 0x0a4a66, roughness: 0.15 }); for (const x of [gapStart(k) - 0.4, gapStart(k) + gw + 0.4]) { S3.cyl(0.1, 0.1, 2, 0xffffff, x, 1, -3, world); S3.box(1, 0.6, 0.1, 0xe5484d, x + 0.5, 1.8, -3, world); } const ramp = S3.box(4.2, 0.3, 4, 0x8a5232, gapStart(k) - 2, 0.25, 0, world); ramp.rotation.z = 0.13; }
  /* canyon walls on both sides, cacti, flags, rock arches to ride under, and balloons */
  const calm = (o) => ((o.castShadow = false), o), rocks = [0x9a3f4f, 0x7a3356, 0xa84a3a, 0xc4683e];
  for (const side of [-1, 1]) for (let x = -30; x < end + 90; x += 8) {
    const hh = 7 + rnd() * 18, z = side * (11 + rnd() * 9), m = calm(S3.cyl(2 + rnd() * 2.5, 3.5 + rnd() * 3, hh, rocks[Math.floor(rnd() * 4)], x, hh / 2 - 8, z, world, undefined, 7)); m.rotation.y = rnd() * 3;
    calm(S3.cyl(2.3, 2.3, 0.7, 0xe0a070, x, hh - 8.3, z, world, undefined, 7));
    if (((x % SEG) + SEG) % SEG < GAP - 4) { const zz = side * (4.6 + rnd() * 1.5);
      if (rnd() < 0.55) { const c = S3.group(x, 0, zz, world); calm(S3.cyl(0.25, 0.28, 1.8, 0x3f8a5a, 0, 0.9, 0, c)); calm(S3.cyl(0.15, 0.15, 0.8, 0x3f8a5a, 0.45, 1.3, 0, c)); calm(S3.ball(0.2, 0xff6ab0, 0, 1.9, 0, c)); }
      else { const g = S3.group(x, 0, side * 3.9, world); calm(S3.cyl(0.07, 0.07, 2.6, 0xf4ead8, 0, 1.3, 0, g)); calm(S3.box(0.9, 0.55, 0.06, [0xffd54a, 0x3ac8e8, 0xff5a6a, 0x8adf5a][Math.floor(rnd() * 4)], 0.5, 2.3, 0, g)); } }
    if (rnd() < 0.5) calm(S3.ball(0.5 + rnd(), 0x8a4a3a, x + 3, 0, side * (5 + rnd() * 3), world));
  }
  for (let x = 55; x < end; x += 74) { if (((x % SEG) + SEG) % SEG > GAP - 8) continue; const g = S3.group(x, 0, 0, world), { THREE } = S3; const a = new THREE.Mesh(new THREE.TorusGeometry(7.2, 1.1, 7, 20, Math.PI), S3.mat(0xc4683e, { flatShading: true })); a.rotation.y = Math.PI / 2; g.add(a); }
  for (let k = 0; k < 6; k++) { const g = S3.group(30 + k * 55, 17 + (k % 3) * 3, (k % 2 ? 1 : -1) * (8 + k), world), c = [0xe8456a, 0x2ab8c8, 0xffb02a][k % 3]; const b = calm(S3.ball(2.2, c, 0, 0, 0, g)); b.scale.y = 1.25; calm(S3.cone(1, 1.2, c, 0, -2.8, 0, g)).rotation.x = Math.PI; calm(S3.box(0.9, 0.7, 0.9, 0x8a5a30, 0, -4.1, 0, g)); }
  const sunD = S3.ball(7, 0xffd27a, 130, 10, -12, world, { emissive: 0xff9a3a }); sunD.castShadow = false; world.userData.sun = sunD;
  s.qs.forEach((q, k) => q.picks.forEach((p) => { const g = S3.group(k * SEG + PICK + p.dx, p.y + 1.1, ((q.picks.indexOf(p) % 3) - 1) * 1.5, world); const l = S3.label(p.text, { h: 1.5, color: "#1b1b2e", bg: "#ffd54a" }); g.add(l); picks.push({ g, p, k }); }));
  for (const x of [end - 48]) { S3.box(0.3, 5, 0.3, 0xffffff, x, 2.5, -3.2, world); const f = S3.label("🏁", { h: 2 }); f.position.set(x, 5.6, -3.2); world.add(f); }
  bike = makeBike();
}
function doJump() { if (live && jump(s)) G.sfx.play("jump"); }
function start(i) { lvl = i; G.closeScreen(); L = LEVELS[i]; s = newRide(L, G.lang === "es" ? "en" : "es"); build(i); live = true; h.show(true); B.show(true); music.start(); voice.speak("l" + i, true); G.toast(`<b>${T("l")[i]}</b><br>${s.qs[0].rule}`, 5200); }
function update(dt) {
  if (!s || !bike) return; tm += dt;
  if (live) {
    const lean = (B.held.back || down.ArrowLeft || down.a ? 1 : 0) - (B.held.fwd || down.ArrowRight || down.d ? 1 : 0), q = s.qs[s.i];
    for (const e of step(L, s, lean, dt)) {
      if (e === "right") { G.sfx.play("correct"); G.toast(`${T("right")}<br><b>${full(q)}</b>`, 1500); }
      if (e === "wrong") { G.sfx.play("wrong"); G.toast(`${T("wrong")}. ${T("ans")} <b>${full(q)}</b>`, 2600); }
      if (e === "launch") G.sfx.play("levelup");
      if (e === "splash") { G.sfx.play("thud"); G.toast(`${T("splash")} <b>${full(q)}</b><br>${q.rule}`, 2400); }
      if (e === "clean") { G.sfx.play("coin"); G.toast(T("clean"), 900); }
      if (e === "wobble") { G.sfx.play("thud"); G.toast(T("wobble"), 1100); }
      if (e === "finish") { live = false; G.sfx.play("win"); const st = stars(s), rule = s.qs[0].rule; setTimeout(() => { h.show(false); B.show(false); G.win(lvl, st, `${T("won")} ${rule}`, start); }, 800); }
    }
    const cur = s.qs[s.i];
    h.set(cur ? `<span style="font-size:1.25rem">${prompt(cur, s.got)}</span>` : "🏁", `${T("gorge")} ${Math.min(s.i + 1, L.gaps)}/${L.gaps}`, `💦 ${s.splashes}`);
    h.tip(lvl === 0 && s.t < 12 ? T("hint") : cur && L.show ? cur.rule : "");
  }
  bike.position.set(s.x, s.y, 0); bike.rotation.z = s.tilt; wheels.forEach((w) => (w.rotation.z -= dt * L.speed * (s.turbo ? 2 : 1.6))); rider.position.y = 1.35 + (s.air ? 0.18 : Math.sin(tm * 22) * 0.02);
  if (live && !s.air && s.respawn <= 0 && Math.random() < dt * 18) { const d = S3.ball(0.18, 0xf0c090, s.x - 1.6, 0.25, (Math.random() - 0.5), world, { transparent: true, opacity: 0.7 }); d.userData.a = 0; dust.push(d); }
  for (let i = dust.length - 1; i >= 0; i--) { const d = dust[i]; d.userData.a += dt; d.position.y += dt; d.scale.setScalar(1 + d.userData.a * 3); if (d.userData.a > 0.5) { world.remove(d); dust.splice(i, 1); } }
  picks.forEach(({ g, p, k }) => { g.visible = !p.taken && k >= s.i; g.position.y = p.y + 1.1 + Math.sin(tm * 4 + p.dx + p.y) * 0.12; });
  /* chase camera behind the rider */
  const portrait = S3.aspect < 1, c = S3.camera, back = portrait ? 8 : 9, cy = Math.max(-2, s.y * 0.7);
  c.position.set(s.x - back, cy + (portrait ? 4.8 : 4), 0.01); c.lookAt(s.x + 9, cy + 1.2, 0);
  world.userData.sun.position.x = s.x + 130; S3.sun.position.set(s.x + 8, 22, 14); S3.sun.target.position.set(s.x, 0, 0);
}
(async () => {
  S3 = await stage3d(G, { sky: 0xf08a6a, fog: [55, 150], fov: 55, sun: 0.95, amb: 0.65 }); lookAround(G, S3.renderer); if (!S3) return;
  B = buttons(G, [{ id: "back", label: "↺", aria: T("back"), hold: true, alt: true }, { id: "jump", label: T("jump"), tap: null }, { id: "fwd", label: "↻", aria: T("fwd"), hold: true, alt: true }]);
  B.els.jump.style.minWidth = "160px"; B.els.jump.addEventListener("pointerdown", doJump); B.els.jump.addEventListener("click", (e) => { if (e.detail === 0) doJump(); });
  B.show(false); h.show(false); down = keys({ " ": doJump, ArrowUp: doJump, w: doJump });
  S3.el.addEventListener("pointerdown", doJump);
  const menu = () => G.menu(start, { en: TX.en.intro, es: TX.es.intro });
  G.onLang = () => { B.els.jump.textContent = T("jump"); live = false; h.show(false); B.show(false); menu(); };
  L = LEVELS[0]; s = newRide(L, G.lang === "es" ? "en" : "es"); build(0); S3.run(update); menu();
  window.__g = { get s() { return s; }, start, update, jump: doJump, LEVELS };
})();
