/* Gather Grove: walk a little forest, fill the basket for the village, and leave enough for tomorrow. */
import { lookAround } from "../../engine/pl-view.js?v=1";
import { createGame } from "../../engine/pl-kit.js?v=8";
import { createMusic } from "../../engine/pl-music.js?v=2";
import { createVoice } from "../../engine/pl-voice.js?v=5";
import { stage3d, hud, buttons, keys } from "../../engine/pl-3d.js?v=1";
import { makeCritter } from "../../engine/chars/critters.js?v=1";
import { LEVELS, KINDS, newForest, load, pick, pickDecoy, deposit, short, endDay, alive, stars } from "./sim.js?v=1";
import { grove } from "./grove.js?v=2";
import { camp } from "./camp.js?v=1";
import { softShadows, grain } from "../../engine/pl-detail.js?v=1";
let village = null, leafMap = null;
let around = null, heading = Math.PI, camPos = null, map;
const G = createGame({ id: "gather-grove", name: { en: "Gather Grove", es: "Bosque de recolección" }, levels: LEVELS.length, theme: { bg: "#17301f", sig: "#ffd54a" } });
const music = createMusic(G, { root: 57, bpm: 84, scale: [0, 2, 4, 7, 9], prog: [[0, [0, 4, 7]], [5, [0, 4, 7]], [2, [0, 3, 7]], [-5, [0, 4, 7]]], pad: 0.035, bass: 0.06, bassType: "sine", arp: { p: 0.45, every: 2, pattern: [0, 2, 1, 4, 3], type: "triangle", vol: 0.04 }, bell: 0.04, reverb: 0.5, vol: 0.5 });
const voice = createVoice(G, music);
const TX = {
  en: { intro: "Gather food for the village. What you leave behind is what grows back.", pick: "PICK", sleep: "End day", drop: "Basket stored", full: "Basket full. Take it to the hut.", gone: "That patch is picked bare. It will not grow back.", toad: "A false chanterelle! Real ones have blunt ridges, not thin crowded gills.", low: "Only a few left. Leave some to regrow.", hint: "Drag up to walk, sideways to turn. Stand by a bush and press PICK. Take your basket to the hut.", day: "Day", night: "Overnight the forest grew", fed: "Everyone ate well.", hungry: "Still needed", morning: "Next morning", won: "The village is fed.", lost: "patches lost",
    l: ["First basket", "Leave some", "Two foods", "Slow growers", "Look closely", "No counting", "Big harvest", "Long season"],
    b: ["Fill the order and carry it to the hut. Then end the day.", "Come back tomorrow. A half full patch regrows fastest.", "Berries grow back quickly, apples more slowly.", "Hazelnuts are slow. Spread your picking.", "Some orange caps are false chanterelles. They are flatter, brighter and have a dark centre.", "No numbers now. Judge each patch by eye.", "Eight patches, four foods. Plan your walk.", "Eight days. A careful forager never runs out."] },
  es: { intro: "Recoge comida para el pueblo. Lo que dejas es lo que vuelve a crecer.", pick: "COGER", sleep: "Acabar el día", drop: "Cesta guardada", full: "Cesta llena. Llévala a la cabaña.", gone: "Esa mata está arrasada. No volverá a crecer.", toad: "¡Un falso rebozuelo! Los buenos tienen pliegues gruesos, no láminas finas y apretadas.", low: "Quedan pocos. Deja algunos para que crezcan.", hint: "Arrastra arriba para andar y a los lados para girar. Ponte junto a una mata y pulsa COGER. Lleva la cesta a la cabaña.", day: "Día", night: "Por la noche el bosque creció", fed: "Todos comieron bien.", hungry: "Aún faltaba", morning: "A la mañana siguiente", won: "El pueblo ha comido.", lost: "matas perdidas",
    l: ["Primera cesta", "Deja algunos", "Dos alimentos", "Crecimiento lento", "Mira bien", "Sin contar", "Gran cosecha", "Temporada larga"],
    b: ["Completa el pedido y llévalo a la cabaña. Luego acaba el día.", "Vuelve mañana. Una mata a medias es la que más crece.", "Las bayas vuelven rápido, las manzanas más despacio.", "Las avellanas son lentas. Reparte la recogida.", "Algunos sombreros naranjas son falsos rebozuelos: más planos, más vivos y con el centro oscuro.", "Ya no hay números. Calcula cada mata a ojo.", "Ocho matas, cuatro alimentos. Planifica el paseo.", "Ocho días. Quien recoge con cuidado nunca se queda sin nada."] },
};
const T = (k) => TX[G.lang][k], name = (k) => KINDS[k][G.lang];
const h = hud(G); let S3, L, s, lvl = 0, world, me, patchM = [], decoyM = [], live = false, tm = 0, B, down, joy = null, near = null, cool = 0, pos = { x: 0, z: 3 }, wantEl, flies = [];
const HUT = { x: 0, z: 0 };
function makePatch(p) {
  const g = S3.group(p.x, 0, p.z, world), fruit = [], K = KINDS[p.kind].K, gold = (i) => [Math.cos(i * 2.4), Math.sin(i * 2.4), Math.sqrt((i + 0.5) / K)];
  /* a leafy crown made of clumps, with every fruit sitting ON the outside so it can be seen and counted (standards 3ee) */
  const crown = (balls) => balls.forEach(([x, y, z, r, col]) => { const m = S3.ball(r, col, x, y, z, g); m.material.map = leafMap || (leafMap = grain(S3.THREE, "ground", { repeat: [3, 2] })); });
  const onLeaves = (balls, cy, i, low, high) => { const uy = high - ((high - low) * (i + 0.5)) / K, h = Math.sqrt(1 - uy * uy), a = i * 2.4 + 1.2, u = [Math.cos(a) * h, uy, Math.sin(a) * h]; let far = 0; for (const [x, y, z, r] of balls) { const o = [x, y - cy, z], b = u[0] * o[0] + u[1] * o[1] + u[2] * o[2], q = b * b - (o[0] * o[0] + o[1] * o[1] + o[2] * o[2]) + r * r; if (q > 0) far = Math.max(far, b + Math.sqrt(q)); } return [u[0] * (far + 0.14), cy + u[1] * (far + 0.14), u[2] * (far + 0.14)]; };
  if (p.kind === "berry") { const L = [[0, 0.8, 0, 1.1, 0x2f7f4f], [-0.8, 0.6, 0.3, 0.75, 0x3a9058], [0.8, 0.6, -0.2, 0.8, 0x2a7448]]; crown(L); for (let i = 0; i < K; i++) { const f = S3.group(...onLeaves(L, 0.8, i, -0.25, 0.95), g); for (const [x, y, z] of [[0, 0, 0], [0.19, -0.1, 0.05], [-0.15, -0.13, -0.08]]) S3.ball(0.17, 0x4b3fd6, x, y, z, f, { roughness: 0.2 }); S3.ball(0.045, 0xdfe0ff, -0.05, 0.09, 0.14, f); fruit.push(f); } }
  else if (p.kind === "apple") { const L = [[0, 2.9, 0, 1.45, 0x4f9a3f], [-0.95, 2.6, 0.3, 0.9, 0x5cab45], [0.95, 2.7, -0.3, 0.95, 0x438a36], [0.2, 3.7, 0.2, 0.95, 0x62b34c], [-0.3, 2.7, -0.9, 0.9, 0x478f39], [0.3, 2.6, 0.9, 0.85, 0x55a241]]; S3.cyl(0.3, 0.42, 2, 0x7a4a2a, 0, 1, 0, g); crown(L);
    for (let i = 0; i < K; i++) { const f = S3.group(...onLeaves(L, 2.9, i, -0.5, 0.75), g); S3.ball(0.34, 0xe8262f, 0, 0, 0, f, { roughness: 0.18 }); S3.ball(0.09, 0xffc9b0, -0.13, 0.13, 0.27, f); S3.cyl(0.03, 0.03, 0.22, 0x5a3418, 0, 0.38, 0, f); S3.ball(0.13, 0x8fe04a, 0.13, 0.42, 0, f).scale.set(1.3, 0.35, 0.7); fruit.push(f); }
    for (const [x, z] of [[-1.1, 0.9], [0.9, 1.2]]) S3.ball(0.24, 0xc9302c, x, 0.22, z, g, { roughness: 0.3 }); }
  else if (p.kind === "nut") { for (const x of [-0.5, 0, 0.5]) S3.cyl(0.08, 0.14, 2, 0x8a6a42, x, 1, x * 0.4, g).rotation.z = -x * 0.5; const L = [[0, 2.1, 0, 0.95, 0x9ab84a], [-0.75, 1.95, 0.2, 0.65, 0xa9c655], [0.75, 2, -0.2, 0.68, 0x86a53e]]; crown(L); for (let i = 0; i < K; i++) { const f = S3.group(...onLeaves(L, 2.1, i, -0.45, 0.8), g); S3.ball(0.23, 0xb5773a, 0, 0, 0, f, { roughness: 0.35 }); S3.ball(0.19, 0xd8c060, 0, 0.13, 0, f).scale.set(1.25, 0.55, 1.25); fruit.push(f); } }
  else { S3.cyl(1.7, 1.9, 0.15, 0x6b4a2e, 0, 0.08, 0, g); for (let i = 0; i < K; i++) { const [c, n, d] = gold(i), f = S3.group(c * d * 1.5, 0.1, n * d * 1.5, g); S3.cyl(0.11, 0.08, 0.4, 0xf2c56b, 0, 0.2, 0, f); S3.cyl(0.34, 0.12, 0.22, 0xf0a42a, 0, 0.48, 0, f, undefined, 9); fruit.push(f); } }
  const tag = S3.group(0, p.kind === "apple" ? 5.3 : 3.6, 0, g); return { g, p, fruit, tag, text: "" };
}
function build(i) {
  if (world) S3.scene.remove(world); world = S3.group(); L = LEVELS[i];
  S3.cyl(27, 29, 1, 0x6fae52, 0, -0.5, 0, world, undefined, 48);
  let r = 9; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 70; k++) { const a = (k / 70) * Math.PI * 2, d = 24 + rnd() * 4, t = S3.group(Math.cos(a) * d, 0, Math.sin(a) * d, world); t.scale.setScalar(0.9 + rnd() * 1.1); S3.cyl(0.2, 0.3, 1.4, 0x6b4a2e, 0, 0.7, 0, t); S3.cone(1.3, 2.6, 0x23603a, 0, 2.6, 0, t); S3.cone(1, 2, 0x2f7a48, 0, 3.8, 0, t); }
  for (let k = 0; k < 130; k++) { const x = rnd() * 40 - 20, z = rnd() * 40 - 20; if (k % 3) S3.cone(0.12, 0.45, 0x8cc765, x, 0.2, z, world, 5); else S3.ball(0.12, [0xfff3d6, 0xff9bc2, 0xffd54a][k % 9 / 3 | 0], x, 0.15, z, world); }
  S3.box(3.4, 2.2, 3, 0xc98a4b, HUT.x, 1.1, HUT.z - 1.5, world); const roof = S3.cone(3, 1.8, 0x8a3b2a, HUT.x, 3.1, HUT.z - 1.5, world, 4); roof.rotation.y = Math.PI / 4; S3.box(0.9, 1.3, 0.1, 0x4a2e1a, 0, 0.65, 0.05, world); const mat = S3.cyl(2.4, 2.4, 0.06, 0xe9cf8a, 0, 0.04, 1.2, world, undefined, 32); mat.castShadow = false;
  const hl = S3.label("🧺", { h: 1.6 }); hl.position.set(0, 5, -1.5); world.add(hl);
  around = grove(S3, world, s.patches); village = camp(S3, world, s.patches); patchM = s.patches.map(makePatch);
  decoyM = s.decoys.map((d) => { const g = S3.group(d.x, 0, d.z, world); for (const [x, z] of [[0, 0], [0.5, 0.3], [-0.3, 0.45]]) { S3.cyl(0.09, 0.07, 0.4, 0xe0902a, x, 0.2, z, g); S3.cyl(0.33, 0.28, 0.12, 0xff6a10, x, 0.45, z, g); S3.cyl(0.13, 0.13, 0.03, 0x8a3200, x, 0.53, z, g); } return { g, d }; });
  flies = []; for (let k = 0; k < 6; k++) { const f = S3.group(rnd() * 24 - 12, 2, rnd() * 24 - 12, world); for (const x of [-0.14, 0.14]) S3.box(0.24, 0.02, 0.3, [0xffd54a, 0xff9bc2, 0x8fd3ff][k % 3], x, 0, 0, f); flies.push(f); }
  me = makeCritter(S3.THREE, ["beaver", "hedgehog", "squirrel"][i % 3]); me.scale.setScalar(1.15); world.add(me); pos = { x: 0, z: 3 }; heading = Math.PI; camPos = null;
}
function doPick() {
  if (!live || cool > 0 || !near) return; cool = 0.22;
  if (near.sleep) { night(); return; }
  if (load(s) >= L.basket) { G.toast(T("full")); G.sfx.play("wrong"); return; }
  if (near.decoy !== undefined) { if (pickDecoy(L, s, near.decoy)) { G.sfx.play("wrong"); G.toast(T("toad"), 3400); } return; }
  const p = s.patches[near.patch];
  if (pick(L, s, near.patch)) { G.sfx.play("pickup"); if (p.gone) { G.sfx.play("thud"); G.toast(T("gone"), 3000); } else if (p.n < KINDS[p.kind].K * 0.3) G.toast(T("low"), 1400); }
}
function night() {
  if (!live) return; deposit(s); const day = s.day, rep = endDay(L, s); live = false; h.show(false); B.show(false); map.style.display = "none"; G.sfx.play("levelup");
  const grew = s.patches.map((p, i) => `${KINDS[p.kind].icon} ${p.gone ? "✖" : "+" + Math.round(rep.grew[i])}`).join(" &nbsp; "), miss = rep.miss.map(([k, v]) => `${v} ${name(k)}`).join(", ");
  const text = `${rep.miss.length ? T("hungry") + ": " + miss + "." : T("fed")} ${T("night")}:<br>${grew}`;
  if (s.done) { const st = stars(L, s), lost = s.patches.length - alive(s); G.win(lvl, st, `${st ? T("won") : ""} ${text}${lost ? `<br>${lost} ${T("lost")}` : ""}`, start); return; }
  const c = G.screen(`<h2>${T("day")} ${day} / ${L.days}</h2><p>${text}</p><button class="pk-btn" id="gg-next">${T("morning")}</button>`);
  c.querySelector("#gg-next").onclick = () => { G.closeScreen(); live = true; h.show(true); B.show(true); pos = { x: 0, z: 3 }; heading = Math.PI; };
}
function start(i) { lvl = i; G.closeScreen(); s = newForest(LEVELS[i]); build(i); live = true; near = null; h.show(true); B.show(true); paint(); music.start(); voice.speak("l" + i, true); G.toast(`<b>${T("l")[i]}</b><br>${T("b")[i]}`, 5200); }
const paint = () => { B.els.pick.textContent = near?.sleep ? "🌙 " + T("sleep") : "✋ " + T("pick"); };
function update(dt) {
  if (!s || !me) return; tm += dt; cool -= dt;
  if (live) {
    map.style.display = "";
    let ix = (down.ArrowRight || down.d ? 1 : 0) - (down.ArrowLeft || down.a ? 1 : 0), iz = (down.ArrowDown || down.s ? 1 : 0) - (down.ArrowUp || down.w ? 1 : 0);
    if (joy) { ix = (joy.x - joy.x0) / 50; iz = (joy.y - joy.y0) / 50; }
    /* left and right turn you, up walks ahead */
    ix = Math.max(-1, Math.min(1, ix)); iz = Math.max(-1, Math.min(1, iz)); if (Math.abs(ix) > 0.18) heading -= ix * dt * 2.5; if (Math.abs(iz) > 0.18) { const v = -iz * (iz < 0 ? 8 : 4.5) * dt; pos.x += Math.sin(heading) * v; pos.z += Math.cos(heading) * v; }
    const d = Math.hypot(pos.x, pos.z); if (d > 22) { pos.x *= 22 / d; pos.z *= 22 / d; }
    for (const p of s.patches) { const dx = pos.x - p.x, dz = pos.z - p.z, q = Math.hypot(dx, dz), min = p.kind === "mushroom" ? 0 : 1.1; if (q < min) { pos.x = p.x + (dx / (q || 1)) * min; pos.z = p.z + (dz / (q || 1)) * min; } }
    if (pos.z < 0.2 && Math.abs(pos.x) < 2.2 && pos.z > -3.4) pos.z = 0.2;
    s.time -= dt; const atHut = Math.hypot(pos.x, pos.z - 1.2) < 2.6;
    if (atHut && load(s)) { deposit(s); G.sfx.play("coin"); G.toast(T("drop"), 900); }
    const was = !!near?.sleep; near = atHut ? { sleep: true } : null;
    if (!near) { let best = 2.9; s.patches.forEach((p, i) => { const q = Math.hypot(pos.x - p.x, pos.z - p.z); if (q < best && p.n >= 1) { best = q; near = { patch: i }; } }); s.decoys.forEach((c, i) => { const q = Math.hypot(pos.x - c.x, pos.z - c.z); if (!c.taken && q < Math.min(best, 1.8)) { best = q; near = { decoy: i }; } }); }
    if (was !== !!near?.sleep) paint();
    B.els.pick.disabled = !near;
    if ((down[" "] || B.held.pick) && near && !near.sleep) doPick();
    const want = Object.entries(L.want).map(([k, v]) => `${KINDS[k].icon} ${Math.min(v, s.stored[k] || 0)}/${v}`).join(" ");
    h.set(want, `🧺 ${load(s)}/${L.basket}`, L.days > 1 ? `${T("day")} ${s.day}/${L.days}` : "", `${s.time > 20 ? "☀" : "🌇"} ${Math.ceil(Math.max(0, s.time))}`);
    h.tip(lvl === 0 && tm % 1000 && s.time > L.day - 14 ? T("hint") : "");
    if (s.time <= 0) night();
  }
  me.position.set(pos.x, Math.abs(Math.sin(tm * 11)) * ((joy || down.ArrowUp || down.ArrowDown || down.ArrowLeft || down.ArrowRight) ? 0.18 : 0), pos.z); me.userData.tick(tm);
  patchM.forEach((m, i) => { const p = m.p, n = Math.floor(p.n); m.fruit.forEach((f, k) => (f.visible = k < n)); m.g.scale.setScalar(near?.patch === i ? 1.08 : 1);
    const text = p.gone ? "✖" : L.counts ? `${KINDS[p.kind].icon} ${n}/${KINDS[p.kind].K}` : KINDS[p.kind].icon;
    if (text !== m.text) { m.text = text; m.tag.clear(); m.tag.add(S3.label(text, { h: 0.9, bg: p.gone || p.n < KINDS[p.kind].K * 0.3 ? "rgba(150,40,30,.9)" : "rgba(10,30,16,.8)" })); } });
  decoyM.forEach(({ g, d }) => (g.visible = !d.taken));
  flies.forEach((f, k) => { f.position.x += Math.sin(tm * 0.7 + k * 2) * dt * 2; f.position.z += Math.cos(tm * 0.5 + k) * dt * 2; f.position.y = 2 + Math.sin(tm * 3 + k) * 0.4; f.children.forEach((w, j) => (w.rotation.z = Math.sin(tm * 18) * (j ? -0.9 : 0.9))); });
  /* walk behind your forager */
  me.rotation.y = heading; around && around(tm); village && village(tm); const tall = S3.aspect < 1, back = tall ? 7.5 : 8, fx = Math.sin(heading), fz = Math.cos(heading), want = new S3.THREE.Vector3(pos.x - fx * back, tall ? 5.2 : 4.4, pos.z - fz * back), c = S3.camera;
  if (!camPos) camPos = want.clone(); else camPos.lerp(want, Math.min(1, dt * 6)); c.position.copy(camPos); c.lookAt(pos.x + fx * 6, 0.9, pos.z + fz * 6); drawMap();
  const eve = live ? Math.max(0, 1 - s.time / 20) : 0; S3.sun.color.setRGB(1, 0.95 - 0.35 * eve, 0.85 - 0.55 * eve); S3.sun.position.set(pos.x + 12, 24 - 14 * eve, pos.z + 10); S3.sun.target.position.set(pos.x, 0, pos.z);
}
function drawMap() {
  const x = map.getContext("2d"), S = 104, p = (a, b) => [S / 2 + (a / 24) * (S / 2 - 8), S / 2 + (b / 24) * (S / 2 - 8)]; x.clearRect(0, 0, S, S); x.fillStyle = "rgba(14,40,22,.82)"; x.beginPath(); x.arc(S / 2, S / 2, S / 2 - 1, 0, 7); x.fill();
  x.font = "13px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("🛖", ...p(0, -1.5)); s.patches.forEach((q) => x.fillText(q.gone ? "✖" : KINDS[q.kind].icon, ...p(q.x, q.z)));
  x.save(); x.translate(...p(pos.x, pos.z)); x.rotate(Math.PI - heading); x.fillStyle = "#fff"; x.beginPath(); x.moveTo(0, -7); x.lineTo(5, 6); x.lineTo(-5, 6); x.fill(); x.restore();
}
(async () => {
  S3 = await stage3d(G, { sky: 0xbfe6d0, fog: [34, 75], fov: 48, sun: 0.95, amb: 0.7 }); if (!S3) return; lookAround(G, S3.renderer); softShadows(S3.THREE, S3.renderer, S3.sun, 20, 2048);
  map = document.createElement("canvas"); map.width = map.height = 104; map.style.cssText = "position:absolute;right:8px;top:54px;width:104px;height:104px;z-index:6;pointer-events:none;display:none"; G.stage.append(map);
  B = buttons(G, [{ id: "pick", label: "✋ " + T("pick"), hold: true, tap: doPick }]); B.els.pick.style.minWidth = "200px"; B.show(false); h.show(false); down = keys({ Enter: doPick, " ": doPick });
  S3.el.addEventListener("pointerdown", (e) => { S3.el.setPointerCapture(e.pointerId); joy = { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }; });
  S3.el.addEventListener("pointermove", (e) => { if (joy) { joy.x = e.clientX; joy.y = e.clientY; } });
  ["pointerup", "pointercancel"].forEach((n) => S3.el.addEventListener(n, () => (joy = null)));
  const menu = () => G.menu(start, { en: TX.en.intro, es: TX.es.intro });
  G.onLang = () => { if (live) paint(); else menu(); };
  s = newForest(LEVELS[0]); build(0); S3.run(update); menu();
  window.__g = { get s() { return s; }, pos: () => pos, face: (a) => { heading = a; camPos = null; }, start, update, doPick, night, LEVELS };
})();
