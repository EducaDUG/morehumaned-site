/* Nature Positive: you are the founder. Ride the valley, act on the plot in front of you, then live five years.
   sim.js decides what happens, world.js draws it, this file is the player: riding, orders, guide, map, hawk flight and the year-50 reckoning. */
import { createGame } from "../../engine/pl-kit.js?v=8";
import { stage3d, keys } from "../../engine/pl-3d.js?v=2";
import { landscape } from "../../engine/pl-world.js?v=6";
import { createMusic } from "../../engine/pl-music.js?v=4";
import { createVoice } from "../../engine/pl-voice.js?v=3";
import { unbox } from "../../engine/pl-mystery.js?v=1";
import * as M from "./sim.js?v=2";
import { valley, centre, cellAt, CELL, HALF } from "./world.js?v=5";

const G = createGame({ id: "nature-positive", name: { en: "Nature Positive", es: "Naturaleza Positiva" }, levels: 3 });
const L = (en, es) => (G.lang === "es" ? es : en), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), el = (cls, html = "", host = G.stage) => { const d = G.el(html, cls); host.append(d); return d; };
const NAMES = { house: ["House", "Casa"], farm: ["Farm", "Granja"], camp: ["Woodcutters", "Leñadores"], sawmill: ["Sawmill", "Serrería"], market: ["Market", "Mercado"], quarry: ["Quarry", "Cantera"], claypit: ["Clay pit", "Cantera de arcilla"], brick: ["Brickworks", "Ladrillera"], mine: ["Iron mine", "Mina de hierro"], smithy: ["Smithy", "Herrería"], filter: ["Water garden", "Jardín de agua"], lodge: ["Nature lodge", "Refugio"], hall: ["Village hall", "Casa del pueblo"], bridge: ["Green bridge", "Puente verde"] };
const DOES = { house: ["6 people live here", "viven 6 personas"], farm: ["food, more beside wild land", "comida, más junto a lo salvaje"], camp: ["wood from nearby trees", "madera de árboles cercanos"], sawmill: ["timber into planks", "troncos en tablas"], market: ["sells what you make", "vende lo que produces"], quarry: ["stone", "piedra"], claypit: ["clay", "arcilla"], brick: ["clay into bricks", "arcilla en ladrillos"], mine: ["iron, muddies the river", "hierro, ensucia el río"], smithy: ["iron into tools", "hierro en herramientas"], filter: ["cleans the river", "limpia el río"], lodge: ["visitors pay to see wildlife", "visitas pagan por ver fauna"], hall: ["the heart of your town", "el corazón del pueblo"], bridge: ["animals cross the road", "los animales cruzan"] };
const GROUND = { grass: ["Meadow", "Pradera"], native: ["Native forest", "Bosque nativo"], plant: ["Timber plantation", "Plantación maderera"], wet: ["Wetland", "Humedal"], river: ["River", "Río"], rock: ["Rocky ground", "Roquedal"], iron: ["Iron outcrop", "Veta de hierro"], clay: ["Clay bank", "Banco de arcilla"], road: ["Old trade road", "Camino comercial"], stump: ["Felled forest", "Bosque talado"], scar: ["Bare scar", "Tierra herida"] };
const SPECIES = { otter: ["Eurasian otter", "Nutria", "Otters need clean water and bushy banks.", "La nutria necesita agua limpia y orillas con plantas."], lynx: ["Iberian lynx", "Lince ibérico", "Lynx need one big wild area. Roads cut it in two.", "El lince necesita una gran zona salvaje. Los caminos la parten."], wood: ["White-backed woodpecker", "Pico dorsiblanco", "This woodpecker needs very old and dead trees.", "Este pájaro carpintero necesita árboles muy viejos y muertos."] };
const SIGNS = { vegetation: ["Native habitat (ha)", "Hábitat nativo (ha)"], biodiversity: ["Abundance of wildlife", "Abundancia de fauna"], threatened: ["Threatened species safe", "Especies amenazadas a salvo"], connectivity: ["Joined-up habitat (ha)", "Hábitat conectado (ha)"], water: ["Clean fresh water (%)", "Agua dulce limpia (%)"], resources: ["Grown forest left (ha)", "Bosque maduro que queda (ha)"], resilience: ["Strength against shocks", "Resistencia a golpes"] };
const VNAME = [["Green Valley", "Valle Verde"], ["Scarred Valley", "Valle Herido"], ["Dry Hills", "Colinas Secas"]];

const S = await stage3d(G, { sky: 0xbfe4ff, fov: 56, amb: 0.58, sun: 1.12, shadow: 46 });
if (S) { S.sun.color.set(0xffe2b0); S.hemi.color.set(0xd8ecff); S.hemi.groundColor.set(0x5a6a3a); }
if (S) boot();

function boot() {
  const { THREE, scene, camera } = S;
  const land = landscape(THREE, scene, "meadow", { inner: HALF + 20, travel: true, y: -6 });
  scene.fog.near = 190; scene.fog.far = 640; camera.far = 900; camera.updateProjectionMatrix();
  /* mountains all round, fixed in the world, with forest on their lower slopes */
  const firs = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 5), new THREE.MeshStandardMaterial({ color: 0x23533a, roughness: 1, flatShading: true }), 34 * 60), fir = new THREE.Object3D(); firs.frustumCulled = false; scene.add(firs);
  for (let k = 0; k < 34; k++) { const a = (k / 34) * 6.2832, d = 300 + (k % 3) * 34, h = 52 + ((k * 37) % 60), m = new THREE.Mesh(new THREE.ConeGeometry(46 + (k % 5) * 8, h, 8), new THREE.MeshStandardMaterial({ color: [0x4f7a5a, 0x5c6f7d, 0x3f7048][k % 3], roughness: 1, flatShading: true })); m.position.set(Math.cos(a) * d, h / 2 - 4, Math.sin(a) * d); scene.add(m);
    for (let j = 0; j < 60; j++) { const f = 0.04 + ((j * 29 + k * 7) % 60) / 60 * 0.42, w = a + Math.PI + (((j * 37) % 60) / 60 - 0.5) * 2.8, r = (46 + (k % 5) * 8) * (1 - f), sz = 2.2 + (j % 4) * 0.7;
      fir.position.set(m.position.x + Math.cos(w) * r, -4 + f * h + sz * 1.3, m.position.z + Math.sin(w) * r); fir.scale.set(sz, sz * 3, sz); fir.updateMatrix(); firs.setMatrixAt(k * 60 + j, fir.matrix); }
    if (h > 84) { const cap = new THREE.Mesh(new THREE.ConeGeometry((46 + (k % 5) * 8) * 0.3, h * 0.3, 8), new THREE.MeshStandardMaterial({ color: 0xf4f8fb, flatShading: true })); cap.position.set(m.position.x, h * 0.85 - 3.6, m.position.z); scene.add(cap); } }

  let s = M.create(0), level = 0, mode = "menu", busy = false, step = 99, card = null, cardKind = "", stripOpen = false;
  const W = valley(S, s); W.sync();
  const music = createMusic(G, {}), voice = createVoice(G, music);
  addEventListener("pointerdown", () => music.start(), { once: true });
  const P = { x: centre(9, 13)[0], z: centre(9, 13)[1], h: Math.PI * 0.75, v: 0, goal: null };
  const H = { x: 0, z: 60, y: 30, h: Math.PI, steer: 0, lift: 0 };
  const view = { high: 1 };
  const thumbs = W.thumbs(Object.keys(M.B).filter((k) => k !== "hall"));

  /* ---------- HUD ---------- */
  const top = el("hv-top"), line = el("hv-line"), yearChip = el("hv-year", "", line), guide = el("hv-guide", "", line);
  guide.setAttribute("role", "status");
  const ICON = { timber: '<rect x="2" y="7" width="15" height="7" rx="3.5" fill="#a8703c"/><circle cx="16" cy="10.5" r="3.5" fill="#e3bd82"/>', stone: '<path d="M3 15 6 7l6-3 6 5 0 6Z" fill="#c4c6bd"/><path d="M12 4l6 5 0 6-7-4Z" fill="#8f928a"/>', bricks: '<path d="M2 5h16v4H2zM2 11h16v4H2z" fill="#c4563a"/><path d="M9 5v4M5 11v4M14 11v4" stroke="#f2d8c8"/>', food: '<path d="M10 18V6" stroke="#e8c64a" stroke-width="2"/><g fill="#f2d25a"><ellipse cx="7" cy="7" rx="2" ry="4" transform="rotate(-35 7 7)"/><ellipse cx="13" cy="7" rx="2" ry="4" transform="rotate(35 13 7)"/><ellipse cx="7" cy="12" rx="2" ry="4" transform="rotate(-35 7 12)"/><ellipse cx="13" cy="12" rx="2" ry="4" transform="rotate(35 13 12)"/><ellipse cx="10" cy="4" rx="2" ry="3.5"/></g>' };
  const stock = el("hv-stock", "", line);
  const map = document.createElement("canvas"); map.className = "hv-map"; map.width = map.height = 224; G.stage.append(map); const mg = map.getContext("2d");
  const side = el("hv-side", `<button type="button" data-a="hawk"></button><button type="button" data-a="eye"></button><button type="button" data-a="talk"></button><button type="button" data-a="speed" hidden></button>`);
  /* the player picks how fast the hawk glides; it starts gently */
  const GLIDE = [[9, "Gentle", "Suave"], [16, "Medium", "Media"], [28, "Fast", "Rápida"]]; let glide = 0;
  const ring = el("hv-ring", "<i></i>"); ring.hidden = true;
  const where = el("hv-where", "", G.bar), acts = el("hv-acts", "", G.bar);
  const meters = ["money", "people", "nature"].map((k) => { const b = document.createElement("button"); b.type = "button"; b.className = "hv-meter"; b.onclick = () => openCard(k); top.append(b); return b; });
  const coins = (n) => `<em class="hv-coin"></em>${n} ${L("coins", "monedas")}`;
  const hud = (on) => { for (const e of [top, line, map, side]) e.hidden = !on; G.bar.hidden = !on; };
  const colour = (v) => (v >= 65 ? "#46c07a" : v >= 40 ? "#e3b230" : "#e5654d");
  function paintHud() {
    const f = M.prosperity(s), w = s.stats.well, e = s.stats.eco, net = s.stats.net;
    const bar = (v) => `<i><s style="width:${v}%;background:${colour(v)}"></s></i>`;
    meters[0].innerHTML = `${L("Money", "Dinero")}<b>${Math.round(s.cash)} ${L("coins", "monedas")}</b><small>${net === undefined ? L("to spend", "para gastar") : `${net >= 0 ? "+" : ""}${Math.round(net)} ${L("a year", "al año")}`}</small>${bar(f)}`;
    meters[1].innerHTML = `${L("People", "Gente")}<b>${s.pop} ${L("people", "personas")}</b><small>${w}% ${L("happy", "felices")}</small>${bar(w)}`;
    const met = Object.values(M.indicators(s)).filter((v) => v[2]).length; meters[2].innerHTML = `${L("Nature", "Naturaleza")}<b>${s.broken.length ? L("broken", "roto") : met + L(" of 7 goals", " de 7 metas")}</b><small>${Math.round(s.stats.habitat)} ${L("wild hectares", "ha salvajes")}</small>${bar(s.broken.length ? 8 : e)}`;
    yearChip.textContent = `${L("Year", "Año")} ${s.year} / ${M.YEARS} · ${L(...VNAME[level])}`;
    const res = [["timber", s.res.timber + s.res.planks, L("Wood", "Madera")], ["stone", s.res.stone, L("Stone", "Piedra")], ["bricks", s.res.bricks, L("Bricks", "Ladrillos")], ["food", s.res.food, L("Food", "Comida")]];
    const html = res.map(([k, v, n]) => `<span title="${n}"><svg viewBox="0 0 20 20" role="img" aria-label="${n}">${ICON[k]}</svg>${Math.round(v)}</span>`).join(""); if (stock.innerHTML !== html) stock.innerHTML = html;
    const [bh, be, bt, bs] = side.children; bs.hidden = mode !== "hawk"; bs.innerHTML = `${L("Speed", "Vuelo")}<br>${L(GLIDE[glide][1], GLIDE[glide][2])}`; bh.textContent = mode === "hawk" ? L("Land", "Bajar") : L("Hawk", "Halcón"); be.textContent = L("View", "Vista"); bt.textContent = L("Help me", "Ayuda");
  }
  function openCard(kind) {
    closeCard(); cardKind = kind; const st = s.stats, fl = st.flow || {}, n = (v) => Math.round(v || 0);
    const rows = kind === "money" ? [[L("Sales", "Ventas"), n(fl.sales)], [L("Visitors", "Visitantes"), n(fl.visitors)], [L("Taxes", "Impuestos"), n(fl.taxes)], [L("Wages", "Sueldos"), -n(fl.wages)], [L("Repairs", "Mantenimiento"), -n(fl.upkeep)], [L("Food bought", "Comida comprada"), -n(fl.imports)], [L("Planks / stone", "Tablas / piedra"), `${n(s.res.planks)} / ${n(s.res.stone)}`], [L("Bricks / tools", "Ladrillos / herramientas"), `${n(s.res.bricks)} / ${n(s.res.tools)}`]]
      : kind === "people" ? [[L("Homes", "Casas"), `${M.housing(s)} / ${s.pop}`], [L("Food grown here", "Comida propia"), n((st.ownFood ?? 1) * 100) + "%"], [L("Jobs / workers", "Empleos / trabajadores"), `${st.jobs} / ${M.workers(s)}`], [L("Goal: 26 people, 70%", "Meta: 26 personas, 70%"), `${s.pop}, ${st.well}%`]] : [];
    const title = { money: L("Money each year", "Dinero cada año"), people: L("Your people", "Tu gente"), nature: L("Nature since year 0", "La naturaleza desde el año 0") }[kind];
    let body = `<table>${rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</table>`;
    if (kind === "nature") {
      const ind = M.indicators(s), p = M.principles(s);
      body = `<table>${M.INDICATORS.map((k) => `<tr><td><span class="${ind[k][2] ? "hv-ok" : "hv-no"}">${ind[k][2] ? "✓" : "✗"}</span> ${L(...SIGNS[k])}</td><td>${n(ind[k][0])} → ${n(ind[k][1])}</td></tr>`).join("")}</table>
        <p class="hv-five"><b>${L("Avoid", "Evitar")}</b> ${p.avoid} ${L("protected", "protegidas")} · <b>${L("Minimise", "Minimizar")}</b> ${p.minimise} · <b>${L("Restore", "Restaurar")}</b> ${p.restore} ha · <b>${L("Compensate", "Compensar")}</b> ${p.compensate >= 0 ? "+" : ""}${p.compensate} ${L("ha planted over felled", "ha plantadas sobre taladas")} · <b>${L("Enhance", "Mejorar")}</b> +${p.enhance} ha</p>
        <p class="hv-five">${Object.keys(SPECIES).map((k) => `${L(SPECIES[k][0], SPECIES[k][1])} ${Math.round(s.start.species[k])} → ${Math.round(s.species[k])}`).join(" · ")}</p>
        <p class="hv-five ${s.broken.length ? "hv-no" : ""}">${s.broken.length ? L("Golden rule broken: something lost for good. Money cannot make up for it.", "Regla de oro rota: algo se perdió para siempre. El dinero no lo compensa.") : L("Golden rule: never lose a species or ancient wood or natural wetland.", "Regla de oro: nunca pierdas una especie, un bosque antiguo o un humedal natural.")}</p>`;
    }
    card = el("hv-card", `<h3>${title}</h3>${body}<button type="button" class="pk-btn">OK</button>`);
    card.querySelector("button").onclick = closeCard;
  }
  const closeCard = () => { card && card.remove(); card = null; cardKind = ""; };

  /* ---------- the plot in front of the horse ---------- */
  const target = () => cellAt(P.x + Math.sin(P.h) * 6.5, P.z + Math.cos(P.h) * 6.5);
  const cellNow = () => { const [x, y] = target(); return M.inside(x, y) ? { x, y, c: s.cells[M.idx(x, y)] } : null; };
  const age = (c) => c.age < 5 ? L("saplings", "plantones") : c.age < 25 ? L("young", "joven") : c.age < 60 ? L("mature", "maduro") : L("ancient", "antiguo");

  function actions(t) {
    const list = []; if (!t) return list; const { x, y, c } = t;
    if (c.b) {
      if (c.b === "camp") list.push({ id: "mode", label: c.mode === "careful" ? L("Careful felling", "Tala cuidadosa") : L("Clear felling", "Tala total"), note: L("tap to change", "toca para cambiar"), run: () => { M.setMode(s, x, y); if (c.mode === "clear" && M.reachable(s, x, y).some((q) => q[1].irr)) { G.toast(L("Careful: ancient wood is in reach. Protect it, or it is gone for good.", "Cuidado: hay bosque antiguo cerca. Protégelo o se perderá para siempre."), 4600); return true; } G.toast(c.mode === "careful" ? L("Takes a few trees, plants more back.", "Corta pocos árboles y planta más.") : L("Fells whole hectares. Fast money, then nothing.", "Tala hectáreas enteras. Dinero rápido y luego nada.")); return true; } });
      if (c.b !== "hall") list.push({ id: "remove", label: L("Take down", "Demoler"), note: coins(15), off: s.cash < 15, run: () => M.remove(s, x, y) });
      return list;
    }
    const builds = Object.keys(M.B).filter((k) => M.canBuild(s, x, y, k));
    if (c.t === "rock" || c.t === "iron" || c.t === "clay" || c.t === "road") for (const k of builds) list.push(buildAct(k, x, y));
    else if (builds.length) list.push({ id: "build", label: L("Build", "Construir"), note: L("choose…", "elige…"), run: () => { stripOpen = true; return false; } });
    if (["grass", "stump", "scar"].includes(c.t)) {
      list.push(plantAct("native", L("Native trees", "Árboles nativos"), 18, x, y), plantAct("plant", L("Timber rows", "Pinos en fila"), 12, x, y));
      if (Math.abs(x - M.riverX(y)) === 1) list.push(plantAct("wet", L("Restore reeds", "Juncos"), 25, x, y));
    }
    if (c.t === "native" || c.t === "wet") list.push({ id: "safe", label: c.safe ? L("Protected", "Protegido") : L("Protect", "Proteger"), note: c.safe ? "✓" : L("Avoid: no felling", "Evitar: sin talas"), run: () => { M.protect(s, x, y); return true; } });
    return list;
  }
  const buildAct = (k, x, y) => { const p = M.cost(s, k); return { id: k, img: thumbs[k], label: L(...NAMES[k]), note: `${coins(p.coins)}<br>${L(...DOES[k])}`, off: s.cash < p.coins, run: () => { const r = M.build(s, x, y, k); if (r !== "ok") return false; stripOpen = false; const [wx, wz] = centre(x, y); W.burst(wx, wz, 0xffd23f, 18); if (p.imported) G.toast(L(`Bought missing materials from traders (+${p.imported}).`, `Compraste materiales a comerciantes (+${p.imported}).`)); if (k === "bridge") G.fact(["Habitats joined up", "Hábitats unidos"], "bridge"); if (k === "mine") G.fact(["Mines muddy rivers", "Las minas ensucian"], "mine"); return true; } }; };
  const plantAct = (kind, label, price, x, y) => ({ id: "p" + kind, label, note: `${coins(price)}<br>${kind === "native" ? L("wildlife home, slowly", "hogar de fauna, lento") : kind === "plant" ? L("wood, few animals", "madera, pocos animales") : L("cleans the river", "limpia el río")}`, off: s.cash < price, run: () => { if (M.plant(s, x, y, kind) !== "ok") return false; const [wx, wz] = centre(x, y); W.burst(wx, wz, 0x8fe05a, 16, 7); G.toast(L(`You paid ${price} coins. Planted on this plot.`, `Pagaste ${price} monedas. Plantado en esta parcela.`), 2400); G.fact(kind === "native" ? ["Forests take decades", "Un bosque tarda décadas"] : kind === "plant" ? ["Rows aren't a forest", "Filas no son bosque"] : ["Reeds clean water", "Los juncos limpian"], "p" + kind); return true; } });

  let drawn = "";
  function paintActs() {
    const t = cellNow(); let list = [], here = "";
    if (stripOpen && t && !t.c.b) list = [{ id: "close", label: L("◀ Back", "◀ Volver"), note: "", run: () => { stripOpen = false; return false; } }, ...Object.keys(M.B).filter((k) => M.canBuild(s, t.x, t.y, k)).map((k) => buildAct(k, t.x, t.y))];
    else { stripOpen = false; list = actions(t); }
    if (t) here = (t.c.irr ? L("Irreplaceable · ", "Irremplazable · ") : "") + (t.c.b ? L(...NAMES[t.c.b]) + " · " + L(...DOES[t.c.b]) + (t.c.left !== undefined ? ` · ${Math.round(t.c.left)} ${L("left", "quedan")}` : "") : L(...GROUND[t.c.t]) + (t.c.t === "native" || t.c.t === "plant" ? ` · ${age(t.c)}, ${t.c.age} ${L("years", "años")}` : t.c.t === "river" ? ` · ${L("clean", "limpio")} ${Math.round(s.water)}%` : ""));
    const hot = wanted(), goAct = { id: "go", label: L("▶ 5 years", "▶ 5 años"), note: s.year >= 40 ? L("the last ones", "los últimos") : "", cls: "go", off: busy, run: () => { years(); return false; } };
    if (!stripOpen) list = [...list, goAct];
    const key = G.lang + here + list.map((a) => a.id + a.label + a.note + !!a.off).join() + hot + busy;
    if (key === drawn) return; drawn = key; where.textContent = here; acts.innerHTML = ""; acts.classList.toggle("strip", stripOpen);
    for (const a of list) {
      const b = document.createElement("button"); b.type = "button"; b.className = "hv-act " + (a.cls || "") + (hot === a.id || (hot && a.id === "build" && M.B[hot]) ? " hot" : ""); b.dataset.a = a.id; b.disabled = !!a.off; b.innerHTML = `${a.img ? `<img alt="" src="${a.img}">` : ""}${a.label}<small>${a.note ?? ""}</small>`;
      b.onclick = () => { if (mode !== "ride") return; G.sfx.play("click"); if (a.run()) { if (a.id !== "go") G.sfx.play("coin"); W.sync(); save(); after(a.id); } drawn = ""; paintActs(); paintHud(); };
      acts.append(b);
    }
  }

  /* ---------- the guide: one next thing, with a beam of light on the plot ---------- */
  const spot = (test, fx = 5 + M.O, fy = 9 + M.O) => { let best = null, bd = 1e9; s.cells.forEach((c, i) => { const x = i % M.N, y = (i / M.N) | 0, d = Math.hypot(x - fx, y - fy); if (d < bd && test(c, x, y)) { best = [x, y]; bd = d; } }); return best; };
  const has = (t) => s.cells.filter((c) => c.b === t).length;
  const open = (c) => !c.b && (c.t === "grass" || c.t === "stump");
  const STEPS = [
    { id: "house", say: ["Drag on the ground to ride to the golden light. Then tap Build, then House.", "Arrastra para cabalgar hasta la luz dorada. Toca Construir y luego Casa."], at: () => spot((c) => open(c), 4 + M.O, 8 + M.O), done: () => has("house") >= 3 },
    { id: "camp", say: ["Homes need wood. Build Woodcutters by the old forest.", "Las casas necesitan madera. Pon Leñadores junto al bosque viejo."], at: () => spot((c, x, y) => open(c) && y === 6 + M.O, 4 + M.O, 6 + M.O), done: () => has("camp") >= 1 },
    { id: "pnative", say: ["Give back more than you take. Plant Native trees here.", "Devuelve más de lo que tomas. Planta Árboles nativos aquí."], at: () => spot((c) => open(c), 3 + M.O, 6 + M.O), done: () => s.cells.some((c) => c.planted && c.t === "native") },
    { id: "go", say: ["Press 5 years and watch your valley grow.", "Pulsa 5 años y mira crecer tu valle."], at: () => null, done: () => s.year >= 5 },
    { id: "sawmill", say: ["Planks sell for more than logs. Build a Sawmill.", "Las tablas valen más que los troncos. Construye una Serrería."], at: () => spot((c) => open(c), 4 + M.O, 8 + M.O), done: () => has("sawmill") >= 1 },
    { id: "pwet", say: ["The river needs help. Restore reeds on the bank.", "El río necesita ayuda. Pon Juncos en la orilla."], at: () => spot((c, x, y) => open(c) && Math.abs(x - M.riverX(y)) === 1, 8 + M.O, 9 + M.O), done: () => s.cells.some((c) => c.planted && c.t === "wet") }
  ];
  function advice() {
    const st = s.stats, c = (en, es, id, at) => ({ say: [en, es], id, at: at || (() => null) }), meadow = () => spot(open);
    if (s.cash < 40 && !has("lodge")) return c("Money is low. Sell more: a sawmill, a quarry or a second market.", "Queda poco dinero. Vende más: serrería, cantera u otro mercado.", "sawmill", meadow);
    if (M.housing(s) <= s.pop && s.pop < 30) return c("Homes are full. Build a house.", "Las casas están llenas. Construye una casa.", "house", meadow);
    if ((st.ownFood ?? 1) < 0.9) return c("You are buying food. Build a farm near wild land.", "Compras comida. Pon una granja junto a lo salvaje.", "farm", meadow);
    if (st.jobs < M.workers(s) - 1) return c("Some people have no job. Add a workshop or a farm.", "Hay gente sin trabajo. Añade un taller o una granja.", "farm", meadow);
    if (s.water < 65) return c("The river is murky. Restore reeds or build a Water garden.", "El río está turbio. Pon Juncos o un Jardín de agua.", "pwet", () => spot((o, x, y) => open(o) && Math.abs(x - M.riverX(y)) === 1, 8 + M.O, 9 + M.O));
    if (!has("bridge") && s.year >= 10) return c("The road splits the wild. Build a Green bridge for the lynx.", "El camino parte lo salvaje. Haz un Puente verde para el lince.", "bridge", () => spot((o) => !o.b && o.t === "road", 5 + M.O, M.ROAD));
    if (s.water < s.start.water + 1) return c("The river must end cleaner than it began. Add reeds.", "El río debe acabar más limpio que al principio. Pon juncos.", "pwet", () => spot((o, x, y) => open(o) && Math.abs(x - M.riverX(y)) === 1, 8 + M.O, 9 + M.O));
    if (st.habitat < s.start.habitat * 1.2) return c("Plant native trees next to old forest. They need years to count.", "Planta nativos junto al bosque viejo. Tardan años en contar.", "pnative", () => spot((o) => !o.b && ["grass", "stump", "scar"].includes(o.t), 3 + M.O, 5 + M.O));
    if (!has("lodge") && st.eco >= 55) return c("Nature is returning. A Nature lodge earns money from it.", "La naturaleza vuelve. Un Refugio gana dinero con ella.", "lodge", meadow);
    if (s.pop < 26) return c("The town can grow. Keep homes and food ahead of people.", "El pueblo puede crecer. Ten casas y comida de sobra.", "house", meadow);
    return c("The valley is thriving. Press 5 years.", "El valle prospera. Pulsa 5 años.", "go");
  }
  const nowStep = () => (level === 0 && step < STEPS.length ? STEPS[step] : advice());
  const wanted = () => { const n = nowStep(); return n.id === "sawmill" || level !== 0 || step >= STEPS.length ? (step < STEPS.length && level === 0 ? n.id : "") : n.id; };
  let beam = null, told = "";
  function paintGuide() {
    if (level === 0 && step < STEPS.length) while (step < STEPS.length && STEPS[step].done()) { step++; G.sfx.play("levelup"); }
    const n = nowStep(), say = busy ? L("The years pass… watch the valley.", "Pasan los años… mira el valle.") : L(...n.say);
    if (guide.textContent !== say) guide.textContent = say;
    beam = busy ? null : n.at(); W.beacon.visible = !!beam && mode === "ride";
    if (beam) { const [x, z] = centre(...beam); W.beacon.position.set(x, W.height(x, z), z); }
    if (!busy && level === 0 && step < STEPS.length && told !== n.id && mode === "ride") { told = n.id; voice.speak("step-" + n.id, true); }
  }
  function after(id) { paintGuide(); if (id === "pnative") G.fact(["Saplings aren't habitat yet", "Un plantón aún no es hábitat"], "sap"); }

  /* ---------- time ---------- */
  function years() {
    if (busy || s.year >= M.YEARS) return; busy = true; stripOpen = false; closeCard(); let n = 0; const before = { cash: s.cash, sp: { ...s.species }, water: s.water };
    voice.once("years"); paintGuide();
    const one = () => {
      if (mode === "menu") { busy = false; return; }
      if (G.paused) return setTimeout(one, 300);
      const ev = M.advance(s, 1); n++; let shocked = false; W.sync(); G.sfx.play("coin"); paintHud();
      for (const e of ev) if (e.k === "fell") { const [x, z] = centre(e.x, e.y); W.fell(x - 3, z); W.fell(x + 3, z + 2); W.burst(x, z, 0xc08a50, 10); }
      for (const e of ev) if (e.k === "born") { G.fact([`A ${SPECIES[e.sp][0].split(" ").pop()} is born`, `Nace: ${SPECIES[e.sp][1]}`], "born" + e.sp + s.year, 1); break; }
      for (const e of ev) {
        if (e.k === "flood") { G.toast(e.lost ? L(`Flood! Bare banks let it in: ${e.lost} coins of damage.`, `¡Riada! Las orillas peladas la dejan pasar: ${e.lost} monedas de daño.`) : L("Flood! Your green banks soaked it up.", "¡Riada! Tus orillas verdes la absorbieron."), 4600); shocked = true; }
        if (e.k === "drought") { G.toast(e.lost ? L(`Drought! Poor water: harvests down ${e.lost}%.`, `¡Sequía! Agua pobre: cosechas ${e.lost}% menos.`) : L("Drought! A healthy river kept the farms going.", "¡Sequía! Un río sano mantuvo las granjas."), 4600); shocked = true; }
        if (e.k === "fire") { G.toast(e.lost ? L(`Wildfire! ${e.lost} hectares burned. Mixed native forest resists best.`, `¡Incendio! Ardieron ${e.lost} hectáreas. El bosque nativo mezclado resiste mejor.`) : L("Wildfire! Your mixed forest stood firm.", "¡Incendio! Tu bosque mezclado resistió."), 4600); shocked = true; }
        if (e.k === "ancient") { G.toast(L("Ancient forest felled. No planting can give it back.", "Cayó bosque antiguo. Ninguna siembra lo devuelve."), 4600); shocked = true; }
      }
      const empty = ev.find((e) => e.k === "empty"), bare = ev.find((e) => e.k === "bare");
      if (shocked) {} else if (empty) G.toast(L("A pit ran out. It left a scar: plant it over.", "Un pozo se agotó. Quedó una herida: replántala."), 3000);
      else if (bare) G.toast(L("Woodcutters have no grown trees left nearby.", "Los leñadores no tienen árboles crecidos cerca."), 3000);
      if (n < M.STEP && s.year < M.YEARS) return setTimeout(one, 900);
      busy = false; save();
      const lost = Object.keys(SPECIES).find((k) => Math.round(s.species[k]) < Math.round(before.sp[k])), d = Math.round(s.cash - before.cash);
      if (ev.some((e) => ["flood", "drought", "fire", "ancient"].includes(e.k))) {} else if (lost) G.toast(L(SPECIES[lost][2], SPECIES[lost][3]), 4200);
      else if (s.water < before.water - 6) G.toast(L("The river got muddier. Stumps and mines wash into it.", "El río se enturbió: tocones y minas lo ensucian."), 3800);
      else G.toast(`${d >= 0 ? "+" : ""}${d} ${L("coins in five years", "monedas en cinco años")}`, 2600);
      drawn = ""; paintGuide(); paintActs();
      if (s.year >= M.YEARS) setTimeout(reckoning, 1500);
    };
    drawn = ""; paintActs(); setTimeout(one, 250);
  }

  /* ---------- hawk ---------- */
  function hawk(on) {
    mode = on ? "hawk" : "ride"; W.hawk.visible = on; W.marker.visible = !on; where.textContent = ""; G.bar.hidden = on; drawn = "";
    if (on) { W.beacon.visible = false; H.x = P.x; H.z = P.z; H.h = P.h; H.y = 40; G.toast(L("Drag to steer the hawk. Tap Land to come back.", "Arrastra para guiar al halcón. Toca Bajar para volver."), 3200); voice.once("hawk"); } else W.beacon.visible = !!beam;
    paintHud();
  }
  side.querySelector('[data-a="hawk"]').onclick = () => { if (mode === "ride" || mode === "hawk") hawk(mode === "ride"); };
  side.querySelector('[data-a="speed"]').onclick = () => { glide = (glide + 1) % GLIDE.length; G.sfx.play("click"); paintHud(); };
  side.querySelector('[data-a="eye"]').onclick = () => { view.high = (view.high + 1) % 3; };
  side.querySelector('[data-a="talk"]').onclick = () => { const n = nowStep(); G.toast(L(...n.say), 4200); if (level === 0 && step < STEPS.length) voice.speak("step-" + n.id, true); if (n.at()) { const [x, y] = n.at(), [wx, wz] = centre(x, y); P.goal = [wx, wz]; } };

  /* ---------- one finger rides ---------- */
  const stick = { id: null, x: 0, y: 0, ox: 0, oy: 0 };
  S.el.addEventListener("pointerdown", (e) => { if (stick.id !== null || (mode !== "ride" && mode !== "hawk")) return; stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stick.x = stick.y = 0; const r = G.stage.getBoundingClientRect(); ring.style.left = e.clientX - r.left + "px"; ring.style.top = e.clientY - r.top + "px"; ring.firstChild.style.transform = ""; ring.hidden = false; try { S.el.setPointerCapture(e.pointerId); } catch {} });
  S.el.addEventListener("pointermove", (e) => { if (e.pointerId !== stick.id) return; let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const d = Math.hypot(dx, dy); if (d > 46) { dx *= 46 / d; dy *= 46 / d; } stick.x = dx / 46; stick.y = dy / 46; ring.firstChild.style.transform = `translate(${dx}px,${dy}px)`; if (d > 8) P.goal = null; });
  const lift = (e) => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; ring.hidden = true; };
  S.el.addEventListener("pointerup", lift); S.el.addEventListener("pointercancel", lift);
  S.el.addEventListener("wheel", (e) => { e.preventDefault(); view.zoom = clamp((view.zoom || 1) * (1 + e.deltaY * 0.001), 0.6, 1.8); }, { passive: false });
  map.addEventListener("pointerdown", (e) => { if (mode !== "ride") return; const r = map.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * HALF * 2 - HALF, z = ((e.clientY - r.top) / r.height) * HALF * 2 - HALF; P.goal = [x, z]; G.sfx.play("click"); });
  const down = keys({});

  const MAPC = { grass: "#8cc063", native: "#2e6b2c", plant: "#5d6a2a", wet: "#4fb394", river: "#3e9bd1", rock: "#a5a599", iron: "#a5603c", clay: "#c87b48", road: "#d9bd8c", stump: "#9a764f", scar: "#86543a" };
  function paintMap(t) {
    const k = 224 / M.N;
    s.cells.forEach((c, i) => { const x = i % M.N, y = (i / M.N) | 0; mg.fillStyle = c.t === "river" ? (s.water < 55 ? "#8a7449" : MAPC.river) : c.t === "native" && c.age < 5 ? "#a9d86a" : MAPC[c.t]; mg.fillRect(x * k, y * k, k + 1, k + 1); if (c.b) { mg.fillStyle = c.b === "bridge" ? "#46c07a" : "#f7e3b0"; mg.fillRect(x * k + 2, y * k + 2, k - 4, k - 4); mg.fillStyle = "#8a3b2a"; mg.fillRect(x * k + 4, y * k + 4, k - 8, k - 8); } });
    if (beam) { mg.strokeStyle = "#ffe066"; mg.lineWidth = 4; mg.beginPath(); mg.arc((beam[0] + 0.5) * k, (beam[1] + 0.5) * k, 8 + Math.sin(t * 5) * 3, 0, 7); mg.stroke(); }
    mg.save(); mg.translate(((P.x + HALF) / (HALF * 2)) * 224, ((P.z + HALF) / (HALF * 2)) * 224); mg.rotate(-P.h + Math.PI); mg.fillStyle = "#fff"; mg.strokeStyle = "#000"; mg.lineWidth = 2; mg.beginPath(); mg.moveTo(0, -11); mg.lineTo(8, 8); mg.lineTo(-8, 8); mg.closePath(); mg.fill(); mg.stroke(); mg.restore();
  }

  /* ---------- the loop ---------- */
  const look = new THREE.Vector3(), want = new THREE.Vector3(); let slow = 0, gallop = 0;
  S.run((dt, t) => {
    if (G.paused) dt = 0;
    W.tick(dt, t); land.tick(t); W.corridor.visible = mode === "hawk" || mode === "end" || (mode === "ride" && (view.high === 2 || cardKind === "nature"));
    if (mode === "ride" || mode === "hawk") {
      const k = { x: (down.ArrowRight || down.d ? 1 : 0) - (down.ArrowLeft || down.a ? 1 : 0), y: (down.ArrowDown || down.s ? 1 : 0) - (down.ArrowUp || down.w ? 1 : 0) };
      let ix = stick.x || k.x, iy = stick.y || k.y; if (k.x || k.y) P.goal = null;
      if (mode === "ride") {
        let turn = -ix * 2.4, speed = -iy * (iy < 0 ? 28 : 10);
        if (stick.id !== null && Math.abs(iy) < 0.25 && Math.abs(ix) < 0.25) speed = 0;
        if (P.goal) { const dx = P.goal[0] - P.x, dz = P.goal[1] - P.z, d = Math.hypot(dx, dz); let a = Math.atan2(dx, dz) - P.h; a = Math.atan2(Math.sin(a), Math.cos(a)); turn = clamp(a * 3.2, -3.2, 3.2); speed = d < 3 ? 0 : Math.abs(a) > 1.4 ? 4 : Math.min(52, 10 + d * 0.6); if (d < 7) P.goal = null; }
        P.h += turn * dt; P.v += (speed - P.v) * Math.min(1, dt * 5);
        let nx = clamp(P.x + Math.sin(P.h) * P.v * dt, -HALF + 1, HALF - 1), nz = clamp(P.z + Math.cos(P.h) * P.v * dt, -HALF + 1, HALF - 1);
        const hit = W.blocked(nx, nz); if (hit) { const [bx, bz, r] = hit, d = Math.hypot(nx - bx, nz - bz) || 0.01; nx = bx + ((nx - bx) / d) * (r + 0.8); nz = bz + ((nz - bz) / d) * (r + 0.8); }
        P.x = nx; P.z = nz;
      } else {
        H.h -= ix * 1.1 * dt; H.y = clamp(H.y - iy * 18 * dt, 14, 130);
        H.x += Math.sin(H.h) * GLIDE[glide][0] * dt; H.z += Math.cos(H.h) * GLIDE[glide][0] * dt;
        H.y = Math.max(H.y, W.height(H.x, H.z) + 14, W.height(H.x + Math.sin(H.h) * 16, H.z + Math.cos(H.h) * 16) + 12);
        if (Math.hypot(H.x, H.z) > HALF + 75) { let a = Math.atan2(-H.x, -H.z) - H.h; a = Math.atan2(Math.sin(a), Math.cos(a)); H.h += a * dt * 1.4; }
      }
    } else if (mode === "menu" || mode === "story" || mode === "end") {
      const a = t * 0.06; H.x = Math.sin(a) * 100; H.z = Math.cos(a) * 100; H.h = a + Math.PI / 2 + 0.75; H.y = 40;
    }
    /* founder and horse */
    const bob = Math.abs(Math.sin(gallop)) * Math.min(0.35, Math.abs(P.v) * 0.02); gallop += dt * Math.abs(P.v) * 0.55;
    W.rider.position.set(P.x, W.height(P.x, P.z) + bob, P.z); W.rider.rotation.y = P.h;
    W.legs.forEach((l, i) => (l.rotation.x = Math.sin(gallop * 1 + [0, 0.8, 3.2, 4][i]) * Math.min(0.75, Math.abs(P.v) * 0.05)));
    W.tail.rotation.x = Math.sin(t * 2) * 0.1 + Math.abs(P.v) * 0.025; W.cape.rotation.x = 0.2 + Math.abs(P.v) * 0.03 + Math.sin(t * 7) * 0.04 * Math.min(1, Math.abs(P.v) / 8);
    const tg = target(); if (M.inside(...tg)) { const [mx, mz] = centre(...tg); W.marker.visible = mode === "ride"; W.marker.position.set(mx, Math.max(0, W.height(mx, mz)) + 0.35, mz); } else W.marker.visible = false;
    /* camera: always behind whoever you are */
    const tall = S.aspect < 1;
    if (mode === "ride") {
      const z = view.zoom || 1, dist = [14, 20, 36][view.high] * z, up = [8, 13.5, 34][view.high] * z, fx = Math.sin(P.h), fz = Math.cos(P.h);
      want.set(P.x - fx * dist, Math.max(W.height(P.x - fx * dist, P.z - fz * dist) + 3, W.height(P.x, P.z) + up), P.z - fz * dist);
      camera.position.lerp(want, dt ? Math.min(1, dt * 6) : 1); look.set(P.x + fx * 9, W.height(P.x, P.z) + (tall ? 1.5 : 3), P.z + fz * 9); camera.lookAt(look);
    } else {
      const fx = Math.sin(H.h), fz = Math.cos(H.h);
      W.hawk.visible = true; W.hawk.position.set(H.x, H.y, H.z); W.hawk.rotation.set(0, H.h, stick.x * -0.45); W.wings.forEach((w, i) => (w.rotation.z = Math.sin(t * (2.4 + glide)) * (i ? -0.35 : 0.35)));
      want.set(H.x - fx * 12, H.y + 5, H.z - fz * 12); camera.position.lerp(want, dt ? Math.min(1, dt * 5) : 1); camera.lookAt(H.x + fx * 20, H.y - 8, H.z + fz * 20);
    }
    S.sun.position.set(P.x + 30, 30, P.z + 16); S.sun.target.position.set(P.x, 0, P.z); if (mode !== "ride") { S.sun.position.set(H.x + 20, 60, H.z + 18); S.sun.target.position.set(H.x, 0, H.z); }
    slow += dt; if (slow > 0.18) { slow = 0; if (mode === "ride") { paintActs(); } if (mode === "ride" || mode === "hawk") paintMap(t); }
  });

  /* ---------- save, story, menu, end ---------- */
  const KEY = (i) => "pl-hv-save-" + i;
  const save = () => { try { localStorage.setItem(KEY(level), JSON.stringify({ v: 2, s, step, x: P.x, z: P.z, h: P.h })); } catch {} };
  const load = (i) => { try { const d = JSON.parse(localStorage.getItem(KEY(i))); return d && d.v === 2 && d.s.year < M.YEARS ? d : null; } catch { return null; } };

  function story(lines, done) {
    let i = 0; const box = el("hv-story");
    const show = () => { const [key, en, es] = lines[i]; box.innerHTML = `${L(en, es)}<div><button type="button" class="pk-btn alt" data-a="skip">${L("Skip", "Saltar")}</button><button type="button" class="pk-btn" data-a="next">${i < lines.length - 1 ? L("Next", "Sigue") : L("Ride!", "¡A cabalgar!")}</button></div>`;
      box.querySelector('[data-a="next"]').onclick = () => { if (++i < lines.length) show(); else end(); }; box.querySelector('[data-a="skip"]').onclick = end; voice.speak(key, true); };
    const end = () => { box.remove(); done(); };
    show();
  }
  function ride() { mode = "ride"; W.hawk.visible = false; hud(true); drawn = ""; told = ""; paintHud(); paintGuide(); paintActs(); paintMap(0); camera.position.set(P.x - Math.sin(P.h) * 15, 12, P.z - Math.cos(P.h) * 15); }
  function start(i) {
    level = i; music.start(); const d = load(i);
    const fresh = () => { s = M.create(i); step = 0; busy = false; P.x = centre(9, 13)[0]; P.z = centre(9, 13)[1]; P.h = Math.PI * 0.82; P.v = 0; P.goal = null; W.sync(s);
      mode = "story"; hud(false);
      story([["intro1", "This valley is yours to look after for fifty years.", "Este valle es tuyo durante cincuenta años."], ["intro2", "Your town needs homes, food, work and money. Otters and lynx need it wild.", "Tu pueblo necesita casas, comida, trabajo y dinero. La nutria y el lince lo quieren salvaje."], ["intro3", "Nature positive means more nature at the end than at the start.", "Positivo para la naturaleza significa más naturaleza al final que al principio."], ["intro4", "Never lose a species or an ancient forest. No money can buy them back.", "Nunca pierdas una especie ni un bosque antiguo. Ningún dinero los devuelve."]], ride); };
    if (!d) return fresh();
    s = d.s; step = d.step; P.x = d.x; P.z = d.z; P.h = d.h; busy = false; W.sync(s); mode = "story"; hud(false);
    const q = el("hv-story", `${L("Year", "Año")} ${s.year}<div><button type="button" class="pk-btn alt" data-a="new">${L("Start again", "Empezar de nuevo")}</button><button type="button" class="pk-btn" data-a="go">${L("Continue", "Continuar")}</button></div>`);
    q.querySelector('[data-a="go"]').onclick = () => { q.remove(); ride(); }; q.querySelector('[data-a="new"]').onclick = () => { q.remove(); fresh(); };
  }
  function menu() {
    mode = "menu"; hud(false); W.beacon.visible = false; G.stage.querySelectorAll(".hv-story,.hv-card").forEach((e) => e.remove());
    G.menu(start, { en: "A rich town, a happy community and more nature than before. Win all three. 1 Green Valley, 2 Scarred Valley, 3 Dry Hills.", es: "Un pueblo próspero, gente feliz y más naturaleza que antes. Logra las tres. 1 Valle Verde, 2 Valle Herido, 3 Colinas Secas." });
  }
  function reckoning() {
    mode = "end"; hud(false); W.beacon.visible = false; const z = M.seals(s), n = M.stars(s); try { localStorage.removeItem(KEY(level)); } catch {}
    const ind = M.indicators(s), met = Object.values(ind).filter((v) => v[2]).length;
    const rows = [["money", ["Economy: the town pays its way", "Economía: el pueblo se sostiene"]], ["people", ["Community: 26 or more, living well", "Comunidad: 26 o más, viviendo bien"]], ["nature", [`Nature positive: ${met} of 7 signs${s.broken.length ? ", golden rule broken" : ""}`, `Naturaleza positiva: ${met} de 7 señales${s.broken.length ? ", regla de oro rota" : ""}`]]];
    const box = el("hv-story", `${L("Fifty years later", "Cincuenta años después")}<p style="margin:6px 0 0"></p>`), host = box.querySelector("p"); let i = 0; G.sfx.play("levelup"); voice.speak("end", true);
    const next = () => {
      if (mode !== "end") return;
      if (i < rows.length) { const [k, t] = rows[i++]; host.insertAdjacentHTML("beforeend", `<span class="hv-seal ${z[k] ? "" : "no"}"><b>${z[k] ? "✓" : "✗"}</b>${L(...t)}</span>`); G.sfx.play(z[k] ? "coin" : "wrong"); return setTimeout(next, 800); }
      G.setStars(level, n);
      host.insertAdjacentHTML("beforeend", `<span class="hv-five">${n ? L("All three together. You win!", "Las tres a la vez. ¡Ganaste!") : L("You win only with all three together.", "Solo se gana con las tres a la vez.")}</span>`);
      const b = el("", `<button type="button" class="pk-btn">${n ? L("Open your reward", "Abre tu premio") : L("Try again", "Otra vez")}</button>`, box); b.querySelector("button").onclick = () => { box.remove(); if (!n) return menu(); voice.once(n === 3 ? "win" : "some"); unbox(G, THREE, menu); };
    };
    setTimeout(next, 900);
  }

  G.onLang = () => { drawn = ""; told = ""; if (mode === "menu") menu(); else { paintHud(); paintGuide(); paintActs(); } };
  setInterval(() => { if (mode === "ride" && !G.paused) { paintGuide(); } }, 500);
  window.__hv = { get s() { return s; }, P, W, start, ride, years, hawk, reckoning, menu, M, get mode() { return mode; } };
  menu();
}
