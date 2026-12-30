/* The Play Lab Library: a vast 3D hall with a door to a room for each subject, where every game
   hangs as a lit picture you can walk into. Reads data/games.json, so a new game adds a picture
   with no edit here. Plain ES module, no build step. */
import { loadThree } from "../engine/game/assets.js?v=29";
import { logoSVG } from "../engine/logos.js?v=5";
import { buildHall, WING_COLOR } from "./greathall.js?v=2";
import { buildRoom, RW } from "./wingroom.js?v=1";
import { createQuest } from "./quest.js?v=1";

const $ = (s) => document.querySelector(s);
const qs = new URLSearchParams(location.search);
let lang = qs.get("lang") === "es" || (!qs.get("lang") && localStorage.getItem("pl-lang") === "es") ? "es" : "en";
const I = {
  en: { lobby: "Lobby", turn: "Other side", muted: "Muted", sound: "Sound on", list: "List", room: "3D room", hall: "The Play Lab Library", play: "Play", soon: "Coming soon", min: "min",
    hintRoom: "Walk into a picture to jump into the game.", hintLobby: "Arrows or W A S D to move. Space to jump.", hintTouch: "Stick to move. Arrow button to jump.", jumping: "Jumping into", empty: "Games coming soon", games: "games", game: "game", back: "Back", nogl: "Your device could not start 3D. The list view shows every game.",
    wings: { physics: "Physics and Electricity", biology: "Biology and Life", chemistry: "Chemistry", science: "Earth and Science", maths: "Maths", computing: "Computing", languages: "Languages" } },
  es: { lobby: "Vestíbulo", turn: "Otro lado", muted: "Sin sonido", sound: "Con sonido", list: "Lista", room: "Sala 3D", hall: "La Biblioteca de Play Lab", play: "Jugar", soon: "Próximamente", min: "min",
    hintRoom: "Camina hacia un cuadro para saltar al juego.", hintLobby: "Flechas o W A S D para moverte. Espacio para saltar.", hintTouch: "Joystick para moverte. Botón para saltar.", jumping: "Saltando a", empty: "Pronto habrá juegos", games: "juegos", game: "juego", back: "Volver", nogl: "Tu dispositivo no pudo iniciar el 3D. La lista muestra todos los juegos.",
    wings: { physics: "Física y electricidad", biology: "Biología y vida", chemistry: "Química", science: "Tierra y ciencias", maths: "Matemáticas", computing: "Informática", languages: "Idiomas" } }
};
const t = (k) => I[lang][k];
const L = (o) => (o && typeof o === "object" ? o[lang] ?? o.en : o);

const reg = await (await fetch("../data/games.json?v=" + Date.now())).json();
const WING_ORDER = ["physics", "biology", "chemistry", "science", "maths", "computing", "languages"];
const wingOf = (g) => { const s = g.subjects; return s.includes("physics") ? "physics" : s.includes("biology") ? "biology" : s.includes("chemistry") ? "chemistry" : s.includes("science") ? "science" : s.includes("computing") ? "computing" : s.includes("maths") ? "maths" : s.includes("spanish") || s.includes("english") ? "languages" : "science"; };
const wings = WING_ORDER.map((id) => ({ id, games: reg.games.filter((g) => wingOf(g) === id).sort((a, b) => (b.status === "live") - (a.status === "live")) }));
const stars = (id) => { let n = 0; for (const k of ["pl-prog-", "pl-progress-"]) { try { const v = JSON.parse(localStorage.getItem(k + id)); if (v) n += typeof v === "object" ? JSON.stringify(v).length > 2 ? 1 : 0 : 0; } catch {} } return n; };
const played = (id) => stars(id) > 0;
const gameHref = (g) => `../games/${g.id}/index.html?lang=${lang}`;
const wingName = (id) => I[lang].wings[id];
const ageText = (g) => (g.fromAge ? `${lang === "es" ? "Edad" : "Age"} ${g.fromAge}+` : "");

/* ---------- list view (also the fallback) ---------- */
function buildList() {
  const el = $("#list"); el.innerHTML = "";
  for (const w of wings.filter((x) => x.games.length)) {
    const h = document.createElement("h2"); h.textContent = `${wingName(w.id)} (${w.games.length})`; el.appendChild(h);
    const ul = document.createElement("ul");
    for (const g of [...w.games].sort((a, b) => (b.status === "live") - (a.status === "live") || (a.fromAge || 99) - (b.fromAge || 99))) {
      const li = document.createElement("li"), live = g.status === "live";
      li.innerHTML = `<a href="${live ? gameHref(g) : "#"}" class="${live ? "" : "soon"}">${logoSVG(g.logo, 52, L(g.name))}<span><b>${L(g.name)}</b><small>${live ? [ageText(g), g.minutes + " " + t("min")].filter(Boolean).join(" · ") : t("soon")}</small></span></a>`;
      ul.appendChild(li);
    }
    el.appendChild(ul);
  }
}
function showList(on) { $("#list").hidden = !on; $("#listbtn").setAttribute("aria-pressed", on); paintListBtn(); if (on) closeCard(); }
function paintListBtn() { $("#listbtn").textContent = $("#list").hidden ? t("list") : "\u2190 " + t("room"); }
$("#listbtn").onclick = () => showList($("#list").hidden);

/* ---------- text + chrome ---------- */
function paintChrome() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i]").forEach((n) => { const k = n.dataset.i; n.textContent = k === "muted" ? (muted ? t("muted") : t("sound")) : t(k); });
  $("#lang").textContent = lang === "es" ? "EN" : "ES";
  $("#back").href = lang === "es" ? "../es/" : "../";
  buildList(); paintListBtn(); updateTitle(); quest && quest.paint(); if (cardGame) openCard(cardGame, true);
  try { localStorage.setItem("pl-lang", lang); } catch {}
}
$("#lang").onclick = () => { lang = lang === "es" ? "en" : "es"; paintChrome(); rebuildLabels && rebuildLabels(); };

/* ---------- gentle music, muted until first tap ---------- */
let muted = true, actx, master, musicTimer, quest = null;
const wantsQuiet = () => { try { return localStorage.getItem("pl-muted") === "1"; } catch { return false; } };
function firstTap() { if (actx) return; muted = wantsQuiet(); startAudio(); $("#mute").setAttribute("aria-pressed", String(muted)); paintChrome(); }
function sfx(kind) {
  if (!actx || muted) return; const now = actx.currentTime;
  const tone = (f, at, dur, vol, type = "triangle", to) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.setValueAtTime(f, now + at); if (to) o.frequency.exponentialRampToValueAtTime(to, now + at + dur); g.gain.setValueAtTime(vol, now + at); g.gain.exponentialRampToValueAtTime(0.0001, now + at + dur); o.connect(g); g.connect(master); o.start(now + at); o.stop(now + at + dur + 0.05); };
  if (kind === "star") { tone(988, 0, 0.12, 0.18); tone(1319, 0.07, 0.2, 0.16); }
  else if (kind === "book") [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.09, 0.6, 0.2));
  else if (kind === "boing") tone(160, 0, 0.45, 0.35, "sine", 620);
  else if (kind === "bump") tone(150, 0, 0.25, 0.4, "square", 60);
  else if (kind === "warp") { tone(220, 0, 0.9, 0.22, "sawtooth", 1760); [523, 784, 1047].forEach((f, i) => tone(f, 0.25 + i * 0.12, 0.5, 0.18)); }
}
function startAudio() {
  if (actx) return;
  try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  master = actx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(actx.destination);
  const scale = [0, 2, 4, 7, 9, 12, 14, 16]; let step = 0;
  const note = (f, when, dur, vol) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(vol, when + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, when + dur); o.connect(g); g.connect(master); o.start(when); o.stop(when + dur + 0.1); };
  const roots = [196, 174.6, 220, 164.8];
  const tick = () => { if (!actx) return; const now = actx.currentTime, root = roots[Math.floor(step / 4) % roots.length];
    if (step % 4 === 0) { note(root / 2, now, 7, 0.07); note(root, now, 7, 0.04); note(root * 1.5, now + 0.1, 7, 0.03); }
    if (Math.random() < 0.6) note(root * 2 * Math.pow(2, scale[Math.floor(Math.random() * scale.length)] / 12), now + Math.random() * 1.2, 3.5, 0.035);
    step++; };
  tick(); musicTimer = setInterval(tick, 2600);
}
$("#mute").onclick = () => { if (!actx) { muted = true; startAudio(); } muted = !muted; try { localStorage.setItem("pl-muted", muted ? "1" : "0"); } catch {} if (master) master.gain.value = muted ? 0 : 0.5; $("#mute").setAttribute("aria-pressed", String(muted)); paintChrome(); };
addEventListener("pointerdown", () => { if (actx && actx.state === "suspended") actx.resume(); }, { once: false });

/* ---------- card ---------- */
let cardGame = null, onFocus = null, onClose = null;
function openCard(g, quiet) {
  cardGame = g; const live = g.status === "live", c = $("#card");
  $("#cbadge").innerHTML = logoSVG(g.logo, 84, L(g.name)); $("#cwing").textContent = wingName(wingOf(g));
  $("#ctitle").textContent = L(g.name); $("#cblurb").textContent = L(g.blurb);
  $("#cmeta").textContent = [ageText(g), live ? g.minutes + " " + t("min") : ""].filter(Boolean).join(" · ");
  const p = $("#play"); p.textContent = live ? t("play") : t("soon"); p.href = live ? gameHref(g) : "#"; p.classList.toggle("soon", !live);
  c.hidden = false; $("#hint").style.opacity = 0; if (!quiet && onFocus) onFocus(g);
}
function closeCard() { if (!cardGame) return; cardGame = null; $("#card").hidden = true; if (onClose) onClose(); }
$("#cx").onclick = closeCard;
const step = (d) => { const list = room() ? room().entries : []; const i = list.findIndex((x) => x.g === cardGame); if (i < 0) return; const n = list[(i + d + list.length) % list.length]; openCard(n.g); };
$("#prev").onclick = () => step(-1); $("#next").onclick = () => step(1);
addEventListener("keydown", (e) => { if (e.key === "Escape") closeCard(); if (cardGame && e.key === "ArrowRight" && e.altKey) step(1); });

let curWing = null, updateTitle = () => { $("#where").textContent = curWing ? wingName(curWing) : t("hall"); }, rebuildLabels = null;

/* ---------- 3D ---------- */
let THREE;
try { THREE = await loadThree(); } catch { THREE = null; }
const canvas = $("#gl");
let renderer = null;
try { renderer = THREE && new THREE.WebGLRenderer({ canvas, antialias: !matchMedia("(pointer:coarse)").matches, powerPreference: "low-power" }); } catch { renderer = null; }
paintChrome();
if (!renderer) { $("#nogl").hidden = false; $("#nogl").textContent = t("nogl"); showList(true); throw new Error("no webgl"); }

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer:coarse)").matches || innerWidth < 760;
renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2)); renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x15251d); scene.fog = new THREE.Fog(0x15251d, 7, 22);
const cam = new THREE.PerspectiveCamera(coarse ? 68 : 58, 1, 0.1, 120);
scene.add(new THREE.HemisphereLight(0xfff0d0, 0x3a2a1a, 0.9));
const lamp = new THREE.PointLight(0xffe2a8, 0.45, 12, 1.6); scene.add(lamp);

const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4; return tx; };
const plate = (text, w, h, sub) => canvasTex(512, Math.round(512 * h / w), (g, cw, ch) => { const gr = g.createLinearGradient(0, 0, cw, ch); gr.addColorStop(0, "#e8cf8a"); gr.addColorStop(1, "#b88f35"); g.fillStyle = gr; g.fillRect(0, 0, cw, ch); g.strokeStyle = "#6b4e12"; g.lineWidth = 6; g.strokeRect(6, 6, cw - 12, ch - 12); g.fillStyle = "#2a1f14"; g.textAlign = "center"; g.textBaseline = "middle"; let fs = sub ? ch * 0.42 : ch * 0.5; g.font = `700 ${fs}px Georgia, serif`; while (g.measureText(text).width > cw - 40 && fs > 12) { fs -= 2; g.font = `700 ${fs}px Georgia, serif`; } g.fillText(text, cw / 2, sub ? ch * 0.4 : ch / 2); if (sub) { g.font = `600 ${ch * 0.22}px sans-serif`; g.fillText(sub, cw / 2, ch * 0.76); } });
const countText = (n) => (n ? `${n} ${t(n === 1 ? "game" : "games")}` : t("empty"));
const lobbyLabels = [];
/* subject rooms are built the first time you go in */
const rooms = new Map(); let filterIds = null;
const refreshShadows = () => (renderer.shadowMap.needsUpdate = true);
function getRoom(id) {
  let r = rooms.get(id);
  if (!r) {
    const wing = wings.find((w) => w.id === id);
    r = buildRoom({ THREE, parent: scene, wing, color: WING_COLOR[id], renderer, coarse, plate, name: () => wingName(id), gameName: (g) => L(g.name), soonText: () => t("soon"), onTexture: refreshShadows });
    r.root.visible = false; r.filter(filterIds); rooms.set(id, r);
  }
  return r;
}
const room = () => rooms.get(curWing);
rebuildLabels = () => { if (!tabs.hidden) paintTabs(); rooms.forEach((r) => r.relabel()); lobbyLabels.forEach((s) => { s.mesh.material.map = plate(wingName(s.id), 2, 0.6, countText(s.n)); s.mesh.material.needsUpdate = true; }); };

/* The Great Library: the main hall with aisles of books and a door for each subject */
const lobby = new THREE.Group(); scene.add(lobby); lobby.visible = false; let doors = [], hall = null;
hall = buildHall({ THREE, root: lobby, wings, renderer, coarse, plate, label: (id, n) => (id ? wingName(id) : countText(n)) });
doors = hall.doors; lobbyLabels.push(...hall.labels);
quest = createQuest({ THREE, root: lobby, getLang: () => lang, sfx, coarse, reduce });

/* ======================= walking (third person) ======================= */
const embed = qs.get("embed") === "1"; if (embed) { document.body.classList.add("embed"); document.addEventListener("click", (e) => { const a = e.target.closest("a.play, #list a"); if (a && a.getAttribute("href") !== "#") a.target = "_top"; }, true); }
let state = "lobby", colliders = [], focusCam = null;
const P = { x: 0, y: 0, z: -1.2, vy: 0, face: 0, walkT: 0, speed: 0 };
let cy = 0, pitch = 0; // camera yaw (0 looks along -z) and up/down tilt
const turn = { btn: 0 };
const camPos = new THREE.Vector3(0, 2, 2), lookCur = new THREE.Vector3(0, 1.2, -3);
const joy = { x: 0, y: 0 }; let jumpReq = false;

function makeAvatar() {
  const g = new THREE.Group(), M = (c) => new THREE.MeshLambertMaterial({ color: c });
  const teal = M(0x2f7f7c), skin = M(0xe8b48c), navy = M(0x2b3036), gold = M(0xe3b230);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.55, 20), teal); torso.position.y = 1.05; g.add(torso);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.14), gold); pack.position.set(0, 1.08, 0.2); g.add(pack);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), skin); head.position.y = 1.58; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 10, 0, Math.PI * 2, 0, Math.PI / 1.9), M(0x3a2414)); hair.position.set(0, 1.59, 0.012); hair.rotation.x = 0.75; g.add(hair);
  for (const x of [-0.06, 0.06]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), navy); eye.position.set(x, 1.6, -0.155); g.add(eye); }
  const limb = (w, h, d, mt, x, y) => { const piv = new THREE.Group(); piv.position.set(x, y, 0); const m = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.52, w * 0.42, h, 14), mt); m.position.y = -h / 2; piv.add(m); g.add(piv); return piv; };
  const legL = limb(0.16, 0.7, 0.18, navy, -0.11, 0.78), legR = limb(0.16, 0.7, 0.18, navy, 0.11, 0.78);
  const armL = limb(0.12, 0.5, 0.14, teal, -0.28, 1.3), armR = limb(0.12, 0.5, 0.14, teal, 0.28, 1.3);
  return { grp: g, legL, legR, armL, armR };
}
const avatar = makeAvatar(); avatar.grp.scale.setScalar(0.85); scene.add(avatar.grp);

const setColliders = () => { colliders = state === "lobby" ? hall.solids : room().solids; };
const dirOf = (a) => new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a));
function snapCamera() { const f = dirOf(cy); camPos.set(P.x - f.x * 3.2, 1.9, P.z - f.z * 3.2); lookCur.set(P.x, 1.2, P.z); }
function placePlayer(x, z, yaw) { P.x = x; P.z = z; P.y = 0; P.vy = 0; pitch = 0; cy = yaw; P.face = yaw; snapCamera(); focusCam = null; setColliders(); }

updateTitle = () => { $("#where").textContent = curWing ? wingName(curWing) : t("hall"); };

/* wings, lobby, shortcuts */
const tabs = document.createElement("nav"); tabs.id = "wingtabs"; tabs.hidden = true; document.body.appendChild(tabs);
function paintTabs() { tabs.innerHTML = ""; wings.forEach((w) => { const b = document.createElement("button"); b.className = "b"; b.textContent = wingName(w.id); b.onclick = () => { firstTap(); enterWing(w.id); canvas.focus({ preventScroll: true }); }; tabs.appendChild(b); }); }
function enterWing(id) {
  closeCard(); tabs.hidden = true; curWing = id; state = "room"; lobby.visible = false; quest.show(false);
  scene.fog.near = 18; scene.fog.far = 75; rooms.forEach((r) => (r.root.visible = false)); getRoom(id).root.visible = true; refreshShadows();
  $("#lobby").hidden = false; setTimeout(resize); placePlayer(0, -4.6, 0); hint(t("hintRoom")); updateTitle();
}
function toLobby(from) {
  closeCard(); state = "lobby"; curWing = null; rooms.forEach((r) => (r.root.visible = false)); lobby.visible = true; refreshShadows(); tabs.hidden = false; paintTabs(); $("#lobby").hidden = true; setTimeout(resize);
  quest.show(true); scene.fog.near = 20; scene.fog.far = 70;
  const d = doors.find((x) => x.userData.door === from);
  if (d) placePlayer(d.userData.dp.x - Math.sin(d.userData.yaw) * 1.2, d.userData.dp.z - Math.cos(d.userData.yaw) * 1.2, d.userData.yaw); else placePlayer(hall.spawn.x, hall.spawn.z, 0);
  hint(coarse ? t("hintTouch") : t("hintLobby")); updateTitle();
}
$("#lobby").onclick = () => toLobby(curWing);
function hint(s) { const h = $("#hint"); h.textContent = s; h.style.opacity = 1; clearTimeout(hint.t); hint.t = setTimeout(() => (h.style.opacity = 0), 8000); }
let back = null; try { back = sessionStorage.getItem("pl-lib-at"); sessionStorage.removeItem("pl-lib-at"); } catch {}
if (back && wings.some((w) => w.id === back)) enterWing(back); else toLobby();

/* focusing a picture: the camera glides to it, the card opens */
const entryFor = (g) => { const r = getRoom(wingOf(g)), e = r.entries.find((x) => x.g === g); return e && { e, r }; };
onFocus = (g) => {
  const id = wingOf(g); if (curWing !== id) { enterWing(id); openCard(g, true); }
  const f = entryFor(g); if (!f) return; const { e } = f, dist = coarse ? 5.6 : 4.6;
  focusCam = { pos: e.pos.clone().addScaledVector(e.normal, dist).setY(e.pos.y + (coarse ? -0.6 : 0.2)), look: e.pos.clone().setY(e.pos.y - (coarse ? 0.75 : -0.05)) };
};
onClose = () => { focusCam = null; };
function nearestCase() { const r = room(); if (!r) return null; let best = null, bd = 4.5; for (const e of r.entries) { const d = Math.hypot(e.pos.x - P.x, e.z - P.z); if (d < bd) { bd = d; best = e; } } return best; }

/* jump into a picture and the game starts */
const warp = document.createElement("div"); warp.id = "warp"; warp.hidden = true; document.body.appendChild(warp);
let leap = null, push = 0;
function jumpInto(g) {
  if (leap || g.status !== "live") return; const f = entryFor(g); if (!f) return;
  if (state === "lobby" || curWing !== f.e.wing) enterWing(f.e.wing);
  closeCard(); sfx("warp");
  const to = f.e.pos.clone().addScaledVector(f.e.normal, 0.1); to.y -= 0.7;
  leap = { g, t: 0, from: new THREE.Vector3(P.x, P.y, P.z), to, side: f.e.side };
  P.face = -f.e.side * Math.PI / 2; const n = f.e.normal; leap.normal = n;
  warp.innerHTML = `${logoSVG(g.logo, 180, L(g.name))}<b>${t("jumping")} ${L(g.name)}</b>`; warp.hidden = false; warp.className = "";
}
function land() {
  try { sessionStorage.setItem("pl-lib-at", wingOf(leap.g)); } catch {}
  const url = new URL(gameHref(leap.g), location.href).href; leap.gone = true;
  try { (embed ? window.top : window).location.href = url; } catch { location.href = url; }
}
addEventListener("pageshow", (e) => { if (e.persisted) { leap = null; warp.hidden = true; avatar.grp.scale.setScalar(0.85); P.x = Math.max(-3, Math.min(3, P.x)); snapCamera(); } });
$("#play").addEventListener("click", (e) => { if (!cardGame || e.ctrlKey || e.metaKey) return; e.preventDefault(); jumpInto(cardGame); });

/* filter from the page's game selector */
function applyFilter(ids) { filterIds = ids ? new Set(ids) : null; rooms.forEach((r) => r.filter(filterIds)); }
addEventListener("message", (e) => { const d = e.data; if (d && d.type === "pl-filter") applyFilter(d.all ? null : d.ids); });

/* ---------- input ---------- */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let drag = null; const keys = {};
canvas.addEventListener("pointerdown", (e) => { firstTap(); quest && quest.stopShow(); canvas.focus({ preventScroll: true }); try { canvas.setPointerCapture(e.pointerId); } catch {} drag = { x0: e.clientX, y0: e.clientY, lx: e.clientX, ly: e.clientY, moved: 0 }; });
canvas.addEventListener("pointermove", (e) => {
  if (drag) { const dx = e.clientX - drag.lx; drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0)); const dy = e.clientY - drag.ly; drag.lx = e.clientX; drag.ly = e.clientY; if (drag.moved > 12) { cy += dx * 0.006; pitch = Math.max(-0.45, Math.min(0.6, pitch + dy * 0.004)); if (cardGame) closeCard(); } }
  else if (!coarse) hover(e);
});
canvas.addEventListener("pointerup", (e) => { const d = drag; drag = null; if (d && d.moved <= 12) pick(e); });
function rayFrom(e) { const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, cam); }
const visibleHits = () => (room() ? room().hits : []);
function pick(e) { if (leap) return; rayFrom(e); if (state === "lobby") { const h = ray.intersectObjects(doors, false)[0]; if (h) enterWing(h.object.userData.door); return; } const h = ray.intersectObjects(visibleHits(), false)[0]; if (h) openCard(h.object.userData.game); else closeCard(); }
function hover(e) { rayFrom(e); const o = state === "lobby" ? doors : visibleHits(); canvas.style.cursor = ray.intersectObjects(o, false).length ? "pointer" : "grab"; }
canvas.addEventListener("wheel", (e) => { if (embed) return; e.preventDefault(); }, { passive: false });
addEventListener("keydown", (e) => {
  if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  const k = e.key.toLowerCase(); keys[k] = true; firstTap(); quest && quest.stopShow();
  if ([" ", "arrowleft", "arrowright", "arrowup", "arrowdown"].includes(k) && (e.target === canvas || e.target === document.body)) e.preventDefault();
  if (k === " ") jumpReq = true;
  if (k === "enter") { const n = nearestCase(); if (n && e.target === canvas) openCard(n.g); }
});
addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));
/* touch joystick and jump */
const joyEl = $("#joy"), jumpEl = $("#jumpbtn"); if (coarse) { joyEl.hidden = false; jumpEl.hidden = false; }
joyEl.addEventListener("pointerdown", (e) => { firstTap(); quest && quest.stopShow(); joyEl.setPointerCapture(e.pointerId); joyEl._on = true; moveJoy(e); });
joyEl.addEventListener("pointermove", (e) => { if (joyEl._on) moveJoy(e); });
const endJoy = () => { joyEl._on = false; joy.x = joy.y = 0; joyEl.firstElementChild.style.transform = ""; };
joyEl.addEventListener("pointerup", endJoy); joyEl.addEventListener("pointercancel", endJoy);
function moveJoy(e) { const r = joyEl.getBoundingClientRect(), cx = r.left + r.width / 2, cyy = r.top + r.height / 2; let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cyy) / (r.height / 2); const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } joy.x = dx; joy.y = -dy; joyEl.firstElementChild.style.transform = `translate(${dx * 38}px,${dy * 38}px)`; }
jumpEl.addEventListener("pointerdown", (e) => { e.preventDefault(); firstTap(); jumpReq = true; });
for (const [id, v] of [["#turnl", 1], ["#turnr", -1]]) {
  const b = $(id);
  b.addEventListener("pointerdown", (e) => { e.preventDefault(); firstTap(); b.setPointerCapture(e.pointerId); turn.btn = v; });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(ev, () => (turn.btn = 0));
  b.addEventListener("keydown", (e) => { if (e.key === "Enter") turn.btn = v; }); b.addEventListener("keyup", () => (turn.btn = 0));
}
const fsb = $("#fsbtn"); if (fsb) fsb.onclick = () => { const el = document.documentElement; (document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen && el.requestFullscreen()).catch(() => {}); };

function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 0.8 ? 70 : 58; cam.updateProjectionMatrix(); }
addEventListener("resize", resize); resize();

/* how far back the camera can go before a bookcase gets in the way */
function clearRun(x0, z0, x1, z1) {
  let best = 1;
  for (const c of colliders) {
    if (c.h < 2) continue;
    let a = 0, b = 1; const dx = x1 - x0, dz = z1 - z0;
    for (const [p, d, lo, hi] of [[x0, dx, c.x0 - 0.15, c.x1 + 0.15], [z0, dz, c.z0 - 0.15, c.z1 + 0.15]]) {
      if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) b = -1; continue; }
      const t0 = (lo - p) / d, t1 = (hi - p) / d; a = Math.max(a, Math.min(t0, t1)); b = Math.min(b, Math.max(t0, t1));
    }
    if (a <= b && a > 0) best = Math.min(best, a);
  }
  return Math.max(0.3, best);
}
function flyIn(dt) {
  leap.t += dt; const u = Math.min(1, leap.t / 0.8), e = u * u * (3 - 2 * u), a = avatar;
  P.x = leap.from.x + (leap.to.x - leap.from.x) * e; P.z = leap.from.z + (leap.to.z - leap.from.z) * e;
  a.grp.position.set(P.x, leap.from.y + (leap.to.y - leap.from.y) * e + Math.sin(u * Math.PI) * 0.8, P.z); a.grp.rotation.y = P.face + (reduce ? 0 : e * Math.PI * 4); a.grp.scale.setScalar(0.85 * (1 - e * 0.8));
  a.armL.rotation.x = a.armR.rotation.x = -2.6;
  const want = leap.to.clone().addScaledVector(leap.normal, 3.6 - e * 2); want.y += 0.9;
  camPos.lerp(want, 1 - Math.pow(0.004, dt)); lookCur.lerp(new THREE.Vector3(leap.to.x, leap.to.y + 0.7, leap.to.z), 1 - Math.pow(0.001, dt)); cam.position.copy(camPos); cam.lookAt(lookCur);
  if (leap.t > 0.45) warp.className = "on";
  if (leap.t > 1.25 && !leap.gone) land();
}

/* ---------- frame ---------- */

let last = performance.now(), walkingFlag = false;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (leap) { flyIn(dt); renderer.render(scene, cam); requestAnimationFrame(frame); return; }
  /* on touch screens the stick steers: sideways turns, up and down walks */
  let ix = (keys["d"] ? 1 : 0) - (keys["a"] ? 1 : 0), iz = (keys["arrowup"] || keys["w"] ? 1 : 0) - (keys["arrowdown"] || keys["s"] ? 1 : 0) + joy.y;
  const tv = (keys["arrowleft"] || keys["q"] ? 1 : 0) - (keys["arrowright"] || keys["e"] ? 1 : 0) + turn.btn - (Math.abs(joy.x) > 0.2 ? joy.x : 0); if (tv) { cy += Math.max(-1, Math.min(1, tv)) * dt * 2.1; if (cardGame) closeCard(); }
  const mag = Math.hypot(ix, iz); if (mag > 1) { ix /= mag; iz /= mag; }
  if ((mag > 0.05 || jumpReq) && cardGame) closeCard();
  const carpet = Math.abs(P.x) < 1.7;
  const sp = (keys["shift"] ? 7.5 : carpet ? 6.2 : 4.8) * Math.min(1, mag);
  let wx = 0, wz = 0;
  if (mag > 0.05) {
    const f = dirOf(cy), rx = Math.cos(cy), rz = -Math.sin(cy); wx = f.x * iz + rx * ix; wz = f.z * iz + rz * ix; const wl = Math.hypot(wx, wz) || 1; wx /= wl; wz /= wl;
    P.x += wx * sp * dt; P.z += wz * sp * dt; const target = Math.atan2(-wx, -wz); let df = target - P.face; df = Math.atan2(Math.sin(df), Math.cos(df)); P.face += df * Math.min(1, dt * 12); P.walkT += dt * sp * 2.2;
  }
  P.speed = sp;
  if (jumpReq && P.y === 0) P.vy = 5.4; jumpReq = false; if (P.y > 0 || P.vy > 0) { P.vy -= 14 * dt; P.y = Math.max(0, P.y + P.vy * dt); if (P.y === 0) P.vy = 0; }
  if (state === "lobby") quest.update(dt, P, cam);
  /* collisions and bounds */
  if (state === "lobby") { const b = hall.bounds; P.x = Math.max(-b.x, Math.min(b.x, P.x)); P.z = Math.max(-b.z, Math.min(b.z, P.z)); }
  else { const b = room().bounds; P.x = Math.max(-b.x, Math.min(b.x, P.x)); P.z = Math.max(b.z0, Math.min(b.z1, P.z)); }
  for (const c of colliders) {
    if (P.y > (c.h || 0.7)) continue;
    const cx = Math.max(c.x0, Math.min(P.x, c.x1)), cz = Math.max(c.z0, Math.min(P.z, c.z1)), dx = P.x - cx, dz = P.z - cz, d = Math.hypot(dx, dz);
    if (d >= 0.3) continue;
    if (d > 1e-4) { P.x = cx + (dx / d) * 0.3; P.z = cz + (dz / d) * 0.3; }
    else { const out = [[P.x - c.x0, c.x0 - 0.3, 0], [c.x1 - P.x, c.x1 + 0.3, 0], [P.z - c.z0, 0, c.z0 - 0.3], [c.z1 - P.z, 0, c.z1 + 0.3]].sort((a, z) => a[0] - z[0])[0]; if (out[2] === 0) P.x = out[1]; else P.z = out[2]; }
  }
  if (state === "lobby") { for (const dr of doors) { if (Math.hypot(P.x - dr.userData.dp.x, P.z - dr.userData.dp.z) < 1.2 && P.y < 1) { enterWing(dr.userData.door); break; } } }
  else {
    /* back out through the door */
    if (P.z > -0.7 && Math.abs(P.x) < 1.5 && wz > 0.3) toLobby(curWing);
    else {
      /* walking into a picture jumps into it */
      let hitCase = null;
      for (const e of room().entries) if (e.g.status === "live" && P.x * e.side > RW - 1.55 && wx * e.side > 0.35 && Math.abs(P.z - e.z) < 1.15) hitCase = e;
      push = hitCase ? push + dt : 0; if (push > 0.12) { push = 0; jumpInto(hitCase.g); }
    }
  }
  /* avatar */
  const a = avatar, sw = P.speed > 0.2 && P.y === 0 ? Math.sin(P.walkT) * 0.9 : 0, air = P.y > 0;
  a.grp.position.set(P.x, P.y, P.z); a.grp.rotation.y = P.face;
  a.legL.rotation.x = air ? -0.5 : sw; a.legR.rotation.x = air ? 0.5 : -sw; a.armL.rotation.x = air ? -2.4 : -sw * 0.8; a.armR.rotation.x = air ? -2.4 : sw * 0.8;
  /* camera */
  const k = reduce ? 1 : 1 - Math.pow(0.0008, dt); let wantPos, wantLook;
  if (focusCam) { wantPos = focusCam.pos; wantLook = focusCam.look; }
  else if (state === "lobby" && quest.orbit) { const a = now * 0.0005; wantPos = new THREE.Vector3(Math.sin(a) * 9, 7.5, 2 + Math.cos(a) * 14); wantLook = new THREE.Vector3(0, 2, 0); }
  else {
    const f = dirOf(cy), D = 4.3; let px = P.x - f.x * D, pz = P.z - f.z * D;
    const u = clearRun(P.x, P.z, px, pz); px = P.x + (px - P.x) * u; pz = P.z + (pz - P.z) * u;
    const b = state === "lobby" ? { x: hall.bounds.x, z0: -hall.bounds.z, z1: hall.bounds.z } : room().bounds; px = Math.max(-b.x, Math.min(b.x, px)); pz = Math.max(b.z0, Math.min(b.z1, pz));
    wantPos = new THREE.Vector3(px, 2.75 + P.y * 0.8 - pitch * 0.6, pz); wantLook = new THREE.Vector3(P.x + f.x * 1.8, 1.35 + P.y * 0.6 + pitch * 4, P.z + f.z * 1.8);
  }
  camPos.lerp(wantPos, k); lookCur.lerp(wantLook, k); cam.position.copy(camPos); cam.lookAt(lookCur); lamp.position.set(camPos.x, 3, camPos.z + (state === "lobby" ? 0 : -1));
  if (state === "lobby") { if (!reduce) { hall.spin.rotation.y += dt * 0.25; hall.dust.position.y = Math.sin(now * 0.0002) * 0.3; } }
  else room().update(reduce ? 0 : now * 0.001, dt, P);
  renderer.render(scene, cam); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__lib = { quest, jumpInto, cam, scene, P, get state() { return state; }, get room() { return room(); }, renderer, enterWing, toLobby, openCard, wings, applyFilter };
