/* The Play Lab Library: a quiet 3D hall of glass cases, one per game, grouped in subject wings.
   Phones: one long hall, swipe along it. Computers: a lobby with a door to each wing (separate rooms).
   Reads data/games.json, so a new game adds a case with no edit here. Plain ES module, no build step. */
import { loadThree } from "../engine/game/assets.js?v=29";
import { logoSVG } from "../engine/logos.js?v=4";

const $ = (s) => document.querySelector(s);
const qs = new URLSearchParams(location.search);
let lang = qs.get("lang") === "es" || (!qs.get("lang") && localStorage.getItem("pl-lang") === "es") ? "es" : "en";
const I = {
  en: { lobby: "Lobby", turn: "Other side", muted: "Muted", sound: "Sound on", list: "List", hall: "The Play Lab Library", play: "Play", soon: "Coming soon", min: "min",
    hintHall: "Swipe along the hall. Tap a case to open it.", hintRoom: "Drag or use the arrow keys to walk. Click a case to open it.", hintLobby: "Choose a wing. Drag to look around.", games: "games", back: "Back", nogl: "Your device could not start 3D. The list view shows every game.",
    wings: { physics: "Physics and Electricity", biology: "Biology and Life", chemistry: "Chemistry", science: "Earth and Science", other: "Maths, Computing and Languages" } },
  es: { lobby: "Vestíbulo", turn: "Otro lado", muted: "Sin sonido", sound: "Con sonido", list: "Lista", hall: "La Biblioteca de Play Lab", play: "Jugar", soon: "Próximamente", min: "min",
    hintHall: "Desliza por la sala. Toca una vitrina para abrirla.", hintRoom: "Arrastra o usa las flechas para caminar. Haz clic en una vitrina.", hintLobby: "Elige un ala. Arrastra para mirar.", games: "juegos", back: "Volver", nogl: "Tu dispositivo no pudo iniciar el 3D. La lista muestra todos los juegos.",
    wings: { physics: "Física y electricidad", biology: "Biología y vida", chemistry: "Química", science: "Tierra y ciencias", other: "Matemáticas, informática e idiomas" } }
};
const t = (k) => I[lang][k];
const L = (o) => (o && typeof o === "object" ? o[lang] ?? o.en : o);

const reg = await (await fetch("../data/games.json?v=" + Date.now())).json();
const WING_ORDER = ["physics", "biology", "chemistry", "science", "other"];
const wingOf = (g) => { const s = g.subjects; return s.includes("physics") ? "physics" : s.includes("biology") ? "biology" : s.includes("chemistry") ? "chemistry" : s.includes("science") ? "science" : "other"; };
const wings = WING_ORDER.map((id) => ({ id, games: reg.games.filter((g) => wingOf(g) === id).sort((a, b) => (b.status === "live") - (a.status === "live")) })).filter((w) => w.games.length);
const stars = (id) => { let n = 0; for (const k of ["pl-prog-", "pl-progress-"]) { try { const v = JSON.parse(localStorage.getItem(k + id)); if (v) n += typeof v === "object" ? JSON.stringify(v).length > 2 ? 1 : 0 : 0; } catch {} } return n; };
const played = (id) => stars(id) > 0;
const gameHref = (g) => `../games/${g.id}/index.html?lang=${lang}`;
const wingName = (id) => I[lang].wings[id];

/* ---------- list view (also the fallback) ---------- */
function buildList() {
  const el = $("#list"); el.innerHTML = "";
  for (const w of wings) {
    const h = document.createElement("h2"); h.textContent = `${wingName(w.id)} (${w.games.length})`; el.appendChild(h);
    const ul = document.createElement("ul");
    for (const g of w.games) {
      const li = document.createElement("li"), live = g.status === "live";
      li.innerHTML = `<a href="${live ? gameHref(g) : "#"}" class="${live ? "" : "soon"}">${logoSVG(g.logo, 52, L(g.name))}<span><b>${L(g.name)}</b><small>${live ? g.minutes + " " + t("min") : t("soon")}</small></span></a>`;
      ul.appendChild(li);
    }
    el.appendChild(ul);
  }
}
function showList(on) { $("#list").hidden = !on; $("#listbtn").setAttribute("aria-pressed", on); if (on) closeCard(); }
$("#listbtn").onclick = () => showList($("#list").hidden);

/* ---------- text + chrome ---------- */
function paintChrome() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i]").forEach((n) => { const k = n.dataset.i; n.textContent = k === "muted" ? (muted ? t("muted") : t("sound")) : t(k); });
  $("#lang").textContent = lang === "es" ? "EN" : "ES";
  $("#back").href = lang === "es" ? "../es/" : "../";
  buildList(); updateTitle(); if (cardGame) openCard(cardGame, true);
  try { localStorage.setItem("pl-lang", lang); } catch {}
}
$("#lang").onclick = () => { lang = lang === "es" ? "en" : "es"; paintChrome(); rebuildLabels && rebuildLabels(); };

/* ---------- gentle music, muted until first tap ---------- */
let muted = true, actx, master, musicTimer;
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
$("#mute").onclick = () => { startAudio(); muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; $("#mute").setAttribute("aria-pressed", String(muted)); paintChrome(); };
addEventListener("pointerdown", () => { if (actx && actx.state === "suspended") actx.resume(); }, { once: false });

/* ---------- card ---------- */
let cardGame = null, flat = [], onFocus = null, onClose = null;
function openCard(g, quiet) {
  cardGame = g; const live = g.status === "live", c = $("#card");
  $("#cbadge").innerHTML = logoSVG(g.logo, 84, L(g.name)); $("#cwing").textContent = wingName(wingOf(g));
  $("#ctitle").textContent = L(g.name); $("#cblurb").textContent = L(g.blurb);
  $("#cmeta").textContent = `${live ? g.minutes + " " + t("min") + " · " : ""}${g.ageBands.map((a) => L(reg.taxonomy.ageBands[a]).split(",")[0]).join(", ")}`;
  const p = $("#play"); p.textContent = live ? t("play") : t("soon"); p.href = live ? gameHref(g) : "#"; p.classList.toggle("soon", !live);
  c.hidden = false; $("#hint").style.opacity = 0; if (!quiet && onFocus) onFocus(g);
}
function closeCard() { if (!cardGame) return; cardGame = null; $("#card").hidden = true; if (onClose) onClose(); }
$("#cx").onclick = closeCard;
const step = (d) => { const list = flat.filter((x) => x.wing === curWing); const i = list.findIndex((x) => x.g === cardGame); if (i < 0) return; const n = list[(i + d + list.length) % list.length]; openCard(n.g); };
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
const mode = qs.get("mode") || (coarse ? "hall" : "rooms");
renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2)); renderer.outputEncoding = THREE.sRGBEncoding;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x15251d); scene.fog = new THREE.Fog(0x15251d, 7, 22);
const cam = new THREE.PerspectiveCamera(coarse ? 68 : 58, 1, 0.1, 60);
scene.add(new THREE.HemisphereLight(0xfff0d0, 0x3a2a1a, 0.9));
const lamp = new THREE.PointLight(0xffe2a8, 0.9, 12, 1.6); scene.add(lamp);

const W = 2.6, ROW = [0.95, 1.75], COLW = 0.92, CASE = 0.78;
const mat = (c, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o));
const wood = mat(0x4a2f1c), woodDark = mat(0x33200f), brass = new THREE.MeshLambertMaterial({ color: 0xc9a24b, emissive: 0x3a2a08 }), cream = mat(0xf4ecd8), green = mat(0x1f3a2c);
const texLoader = new THREE.TextureLoader();
const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4; return tx; };
const floorTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#6b4426"; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(28 ${35 + Math.random() * 12}% ${28 + Math.random() * 10}%)`; g.fillRect(0, i * 32, w, 30); g.fillStyle = "#2a1a0e"; g.fillRect(0, i * 32 + 30, w, 2); g.fillRect((i * 77) % w, i * 32, 2, 30); } });
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
const paperTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#24402f"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2f5440"; g.lineWidth = 3; for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const cx = x * 128 + 64, cy = y * 128 + 64; g.beginPath(); g.moveTo(cx, cy - 46); g.quadraticCurveTo(cx + 40, cy, cx, cy + 46); g.quadraticCurveTo(cx - 40, cy, cx, cy - 46); g.stroke(); g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.stroke(); } });
paperTex.wrapS = paperTex.wrapT = THREE.RepeatWrapping;
const booksTex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = "#2a1a10"; g.fillRect(0, 0, w, h); const cols = ["#7a1f26", "#1f4a63", "#b88f35", "#3a5a2c", "#5a3a6b", "#8a4a22", "#d8cfb5"]; for (let r = 0; r < 2; r++) { let x = 2; while (x < w - 6) { const bw = 10 + Math.random() * 16, bh = 44 + Math.random() * 14; g.fillStyle = cols[Math.floor(Math.random() * cols.length)]; g.fillRect(x, r * 64 + 60 - bh + 4, bw, bh); g.fillStyle = "#ffffff33"; g.fillRect(x + 2, r * 64 + 60 - bh + 4, 2, bh); g.fillStyle = "#c9a24b"; g.fillRect(x, r * 64 + 60 - bh + 12, bw, 2); x += bw + 1; } g.fillStyle = "#4a2f1c"; g.fillRect(0, r * 64 + 60, w, 4); } });
booksTex.wrapS = THREE.RepeatWrapping;
const plate = (text, w, h, sub) => canvasTex(512, Math.round(512 * h / w), (g, cw, ch) => { const gr = g.createLinearGradient(0, 0, cw, ch); gr.addColorStop(0, "#e8cf8a"); gr.addColorStop(1, "#b88f35"); g.fillStyle = gr; g.fillRect(0, 0, cw, ch); g.strokeStyle = "#6b4e12"; g.lineWidth = 6; g.strokeRect(6, 6, cw - 12, ch - 12); g.fillStyle = "#2a1f14"; g.textAlign = "center"; g.textBaseline = "middle"; let fs = sub ? ch * 0.42 : ch * 0.5; g.font = `700 ${fs}px Georgia, serif`; while (g.measureText(text).width > cw - 40 && fs > 12) { fs -= 2; g.font = `700 ${fs}px Georgia, serif`; } g.fillText(text, cw / 2, sub ? ch * 0.4 : ch / 2); if (sub) { g.font = `600 ${ch * 0.22}px sans-serif`; g.fillText(sub, cw / 2, ch * 0.76); } });
const quad = (w, h, m) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);

const hits = []; const labelJobs = [];
const wingGroups = new Map(); let hallLen = 0;

function badgeTexture(g, mesh) {
  const svg = logoSVG(g.logo, 256, L(g.name)); const img = new Image();
  img.onload = () => { const tx = canvasTex(256, 256, (c) => c.drawImage(img, 0, 0, 256, 256)); mesh.material = new THREE.MeshBasicMaterial({ map: tx, transparent: true }); };
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '));
}
function makeCase(g, wing) {
  const grp = new THREE.Group(), live = g.status === "live";
  const frame = new THREE.Mesh(new THREE.BoxGeometry(CASE, CASE, 0.16), live ? wood : woodDark); grp.add(frame);
  const mount = quad(CASE - 0.1, CASE - 0.1, live ? cream : mat(0xbfb8a6)); mount.position.z = 0.085; grp.add(mount);
  const badge = quad(CASE - 0.24, CASE - 0.24, new THREE.MeshBasicMaterial({ visible: false })); badge.position.z = 0.09; grp.add(badge); badgeTexture(g, badge);
  const glass = quad(CASE - 0.08, CASE - 0.08, new THREE.MeshBasicMaterial({ color: 0xcfe9ff, transparent: true, opacity: 0.1 })); glass.position.z = 0.1; glass.userData.game = g; grp.add(glass); hits.push(glass);
  const lab = quad(CASE, 0.17, new THREE.MeshBasicMaterial({ map: plate(L(g.name), 1, 0.22) })); lab.position.set(0, -CASE / 2 - 0.12, 0.05); grp.add(lab); labelJobs.push({ lab, g });
  if (played(g.id)) { const rib = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.02), mat(0xb3262f)); rib.position.set(CASE / 2 - 0.12, CASE / 2 - 0.04, 0.12); grp.add(rib); const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 12), brass); tip.rotation.x = Math.PI / 2; tip.position.set(CASE / 2 - 0.12, CASE / 2 - 0.17, 0.13); grp.add(tip); }
  if (!live) { const tag = quad(0.5, 0.12, new THREE.MeshBasicMaterial({ map: plate(t("soon"), 1, 0.24) })); tag.position.set(0, -0.2, 0.13); grp.add(tag); }
  grp.userData = { g, wing };
  return grp;
}
rebuildLabels = () => { if (!tabs.hidden) paintTabs(); for (const j of labelJobs) { j.lab.material.map = plate(L(j.g.name), 1, 0.22); j.lab.material.needsUpdate = true; } signs.forEach((s) => { s.mesh.material.map = plate(wingName(s.id), 2, 0.5, `${s.n} ${t("games")}`); s.mesh.material.needsUpdate = true; }); lobbyLabels.forEach((s) => { s.mesh.material.map = plate(wingName(s.id), 2, 0.6, `${s.n} ${t("games")}`); s.mesh.material.needsUpdate = true; }); };

const signs = [], lobbyLabels = [];
/* A wing is a straight room: floor, ceiling, two bookcase walls, lamps, cases. Origin at its start, running along -z. */
function buildWing(w, offsetZ, ends) {
  const grp = new THREE.Group(), n = w.games.length, cols = Math.max(2, Math.ceil(n / 4)), len = cols * COLW + 3.4;
  grp.userData = { id: w.id, len, entries: [] };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * W, len), new THREE.MeshLambertMaterial({ map: floorTex.clone() })); floor.material.map.needsUpdate = true; floor.material.map.repeat.set(5, len / 2); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -len / 2); grp.add(floor);
  const rug = quad(1.8, len - 0.4, mat(0x7a1f26)); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.01, -len / 2); grp.add(rug);
  const rug2 = quad(1.5, len - 0.7, mat(0x9b2c33)); rug2.rotation.x = -Math.PI / 2; rug2.position.set(0, 0.015, -len / 2); grp.add(rug2);
  const ceil = quad(2 * W, len, mat(0x3a2414)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.2, -len / 2); grp.add(ceil);
  for (let b = 0; b <= Math.floor(len / 2.2); b++) { const beam = new THREE.Mesh(new THREE.BoxGeometry(2 * W, 0.18, 0.18), woodDark); beam.position.set(0, 3.1, -b * 2.2 - 0.3); grp.add(beam);
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffe9b0 })); g.position.set(0, 2.55, -b * 2.2 - 1.1); grp.add(g);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.55), brass); cord.position.set(0, 2.85, -b * 2.2 - 1.1); grp.add(cord); }
  for (const side of [-1, 1]) {
    const pt = paperTex.clone(); pt.needsUpdate = true; pt.wrapS = pt.wrapT = THREE.RepeatWrapping; pt.repeat.set(len / 1.2, 2.6); const wall = quad(len, 3.2, new THREE.MeshLambertMaterial({ map: pt })); wall.rotation.y = -side * Math.PI / 2; wall.position.set(side * (W + 0.05), 1.6, -len / 2); grp.add(wall);
    const bt = booksTex.clone(); bt.needsUpdate = true; bt.wrapS = THREE.RepeatWrapping; bt.repeat.set(len / 4, 1); const books = quad(len, 0.62, new THREE.MeshLambertMaterial({ map: bt })); books.rotation.y = -side * Math.PI / 2; books.position.set(side * (W - 0.01), 2.82, -len / 2); grp.add(books);
    for (let b = 0; b < Math.ceil(len / 2.2); b++) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.03), brass); arm.position.set(side * (W - 0.12), 2.42, -b * 2.2 - 1.2); grp.add(arm); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff0c0 })); bulb.position.set(side * (W - 0.24), 2.4, -b * 2.2 - 1.2); grp.add(bulb);
      const spill = quad(1.7, 1.5, new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.1, depthWrite: false })); spill.rotation.y = -side * Math.PI / 2; spill.position.set(side * (W - 0.02), 1.7, -b * 2.2 - 1.2); grp.add(spill); }
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.3, len), wood); skirt.position.set(side * (W - 0.02), 0.15, -len / 2); grp.add(skirt);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.9, len), mat(0x3a2414)); panel.position.set(side * (W - 0.0), 0.75, -len / 2); grp.add(panel);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, len), brass); rail.position.set(side * (W - 0.04), 2.55, -len / 2); grp.add(rail);
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, len), wood); cornice.position.set(side * (W - 0.1), 3.1, -len / 2); grp.add(cornice);
  }
  w.games.forEach((g, i) => {
    const side = i % 2 ? 1 : -1, k = Math.floor(i / 2), col = Math.floor(k / 2), row = k % 2;
    const c = makeCase(g, w.id); c.position.set(side * (W - 0.18), ROW[row], -(1.9 + col * COLW + COLW / 2)); c.rotation.y = -side * Math.PI / 2; grp.add(c);
    grp.userData.entries.push({ g, wing: w.id, side, pos: c.position.clone(), z: c.position.z });
  });
  const sign = quad(3.4, 0.85, new THREE.MeshBasicMaterial({ map: plate(wingName(w.id), 2, 0.5, `${n} ${t("games")}`) })); sign.position.set(0, 2.7, -0.6); grp.add(sign); signs.push({ id: w.id, n, mesh: sign });
  const rope = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.04, 0.04), brass); rope.position.set(0, 2.2 + 0.0, -0.6); rope.visible = false;
  { const tz = -len + 1.1, table = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 0.8), wood); table.position.set(0, 0.76, tz); grp.add(table);
    for (const [lx, lz] of [[-0.9, -0.32], [0.9, -0.32], [-0.9, 0.32], [0.9, 0.32]]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.76, 0.07), woodDark); leg.position.set(lx, 0.38, tz + lz); grp.add(leg); }
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 14), brass); base.position.set(-0.6, 0.82, tz); grp.add(base);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 8), brass); stem.position.set(-0.6, 0.98, tz); grp.add(stem);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.17, 0.12, 14, 1, true), new THREE.MeshLambertMaterial({ color: 0x1f6b47, side: THREE.DoubleSide, emissive: 0x0b2a1c })); shade.position.set(-0.6, 1.16, tz); grp.add(shade);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe9a0 })); gl.position.set(-0.6, 1.1, tz); grp.add(gl);
    const globeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), new THREE.MeshLambertMaterial({ color: 0x2a6f9e })); globeMesh.position.set(0.55, 1.1, tz); globeMesh.rotation.z = 0.4; grp.add(globeMesh);
    const land = new THREE.Mesh(new THREE.SphereGeometry(0.222, 12, 8, 0.4, 1.2, 0.5, 1.0), new THREE.MeshLambertMaterial({ color: 0x4f9a52 })); land.position.copy(globeMesh.position); land.rotation.z = 0.4; grp.add(land);
    const gst = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 0.16, 10), brass); gst.position.set(0.55, 0.86, tz); grp.add(gst);
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.25), mat(0x7a1f26)); book.position.set(0.05, 0.83, tz + 0.05); book.rotation.y = 0.3; grp.add(book);
    for (const x of [-0.5, 0.5]) { const ch = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 0.45), woodDark); ch.position.set(x, 0.45, tz + 0.75); grp.add(ch); const bk = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 0.05), woodDark); bk.position.set(x, 0.72, tz + 0.97); grp.add(bk); } }
  if (ends && ends.back) { const e = quad(2 * W, 3.2, mat(0x1b3025)); e.position.set(0, 1.6, -len); grp.add(e);
    const win = quad(1.6, 2.0, new THREE.MeshBasicMaterial({ color: 0xfff1c9 })); win.position.set(0, 1.6, -len + 0.01); grp.add(win);
    const arch = new THREE.Mesh(new THREE.CircleGeometry(0.8, 24, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0xfff1c9 })); arch.position.set(0, 2.6, -len + 0.012); grp.add(arch);
    for (const x of [-0.4, 0.4]) { const m = quad(0.05, 2.9, wood); m.position.set(x, 1.9, -len + 0.02); grp.add(m); } }
  if (ends && ends.front) { const e = quad(2 * W, 3.2, mat(0x1b3025)); e.rotation.y = Math.PI; e.position.set(0, 1.6, 0); grp.add(e); }
  grp.position.z = offsetZ; scene.add(grp); wingGroups.set(w.id, grp); return grp;
}

/* Lobby (computers): a round room with a door to each wing */
const lobby = new THREE.Group(); scene.add(lobby); lobby.visible = false; const doors = [];
if (mode === "rooms") {
  const R = 3.7, fl = new THREE.Mesh(new THREE.CircleGeometry(R + 0.6, 48), new THREE.MeshLambertMaterial({ map: floorTex.clone() })); fl.material.map.needsUpdate = true; fl.material.map.repeat.set(4, 4); fl.rotation.x = -Math.PI / 2; lobby.add(fl);
  const rg = new THREE.Mesh(new THREE.CircleGeometry(2.2, 40), mat(0x7a1f26)); rg.rotation.x = -Math.PI / 2; rg.position.y = 0.01; lobby.add(rg);
  const rg2 = new THREE.Mesh(new THREE.RingGeometry(1.6, 1.8, 40), brass); rg2.rotation.x = -Math.PI / 2; rg2.position.y = 0.02; lobby.add(rg2);
  const lp = paperTex.clone(); lp.needsUpdate = true; lp.wrapS = lp.wrapT = THREE.RepeatWrapping; lp.repeat.set(14, 3); const wallM = new THREE.MeshLambertMaterial({ map: lp, side: THREE.BackSide }); const wallMesh = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.6, R + 0.6, 3.6, 48, 1, true), wallM); wallMesh.position.y = 1.8; lobby.add(wallMesh);
  const dome = new THREE.Mesh(new THREE.CircleGeometry(R + 0.6, 48), new THREE.MeshLambertMaterial({ color: 0x3a2414 })); dome.rotation.x = Math.PI / 2; dome.position.y = 3.6; lobby.add(dome);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R + 0.5, 0.04, 8, 64), brass); ring.rotation.x = Math.PI / 2; ring.position.y = 1.02; lobby.add(ring);
  const ring2 = ring.clone(); ring2.position.y = 3.5; lobby.add(ring2);
  for (let i = 0; i < 12; i++) { const a2 = (i / 12) * Math.PI * 2 + 0.26, lg = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe9b0 })); lg.position.set(Math.sin(a2) * (R + 0.3), 2.2, Math.cos(a2) * (R + 0.3)); lobby.add(lg); }
  const gx = 2.0, gz = -1.4; const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 0.9, 20), wood); ped.position.set(gx, 0.45, gz); lobby.add(ped);
  const pcap = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.06, 20), brass); pcap.position.set(gx, 0.93, gz); lobby.add(pcap);
  const bigGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), new THREE.MeshLambertMaterial({ color: 0x2a6f9e })); bigGlobe.position.set(gx, 1.45, gz); bigGlobe.rotation.z = 0.4; lobby.add(bigGlobe); lobby.userData.spin = bigGlobe;
  const cont = new THREE.Mesh(new THREE.SphereGeometry(0.425, 16, 10, 0.3, 1.6, 0.6, 1.1), new THREE.MeshLambertMaterial({ color: 0x4f9a52 })); cont.position.copy(bigGlobe.position); bigGlobe.add(cont); cont.position.set(0, 0, 0);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe9b0 })); globe.position.y = 3.0; lobby.add(globe);
      wings.forEach((w, i) => {
    const a = (i / wings.length) * Math.PI * 2 + Math.PI, r = R + 0.42, d = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.6, 0.2), wood); frame.position.y = 1.3; d.add(frame);
    const inner = quad(1.4, 2.35, mat(0x0d1812)); inner.position.set(0, 1.2, 0.11); d.add(inner);
    const glow = quad(1.2, 2.1, new THREE.MeshBasicMaterial({ color: 0xe8b64a, transparent: true, opacity: 0.55 })); glow.position.set(0, 1.2, 0.12); d.add(glow);
    const arch = new THREE.Mesh(new THREE.CircleGeometry(0.7, 24, 0, Math.PI), mat(0x0d1812)); arch.position.set(0, 2.35, 0.115); d.add(arch);
    const pl = quad(1.5, 0.5, new THREE.MeshBasicMaterial({ map: plate(wingName(w.id), 2, 0.6, `${w.games.length} ${t("games")}`) })); pl.position.set(0, 2.9 - 0.15, 0.12); pl.scale.set(1, 1, 1); d.add(pl); lobbyLabels.push({ id: w.id, n: w.games.length, mesh: pl });
    const hit = quad(1.7, 3.2, new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(0, 1.5, 0.14); hit.userData.door = w.id; d.add(hit); doors.push(hit);
    d.position.set(Math.sin(a) * r, 0, Math.cos(a) * r); d.rotation.y = a + Math.PI; lobby.add(d);
  });
}

/* Build wings */
if (mode === "hall") { let z = 0; wings.forEach((w, i) => { const g = buildWing(w, z, { back: i === wings.length - 1, front: i === 0 }); z -= g.userData.len; }); hallLen = -z; }
else wings.forEach((w) => { const g = buildWing(w, 0, { back: true, front: true }); g.visible = false; });

/* ---------- camera state ---------- */
const EYE = 1.5; let side = 1, pos = 0, tgt = { x: 0, y: EYE, z: 0, yaw: -Math.PI / 2 }, cur = { x: 0, y: EYE, z: 0, yaw: -Math.PI / 2 };
let state = mode === "hall" ? "hall" : "lobby", lobbyYaw = 0, focus = null, curLen = hallLen;
const yawFor = (s) => (s > 0 ? -Math.PI / 2 : Math.PI / 2); // camera looks along -x (right wall at +x needs yaw -90deg)
function lookDir(yaw) { return new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)); }
function setBrowse() { const minZ = 1.6, maxZ = curLen - 1.6; pos = Math.max(minZ, Math.min(maxZ, pos)); tgt = { x: -side * (coarse ? 0.8 : 1.5), y: EYE, z: -pos, yaw: yawFor(side) }; $("#slider").value = Math.round(((pos - minZ) / Math.max(0.01, maxZ - minZ)) * 1000); }
const rs = () => (side > 0 ? -1 : 1); // change in pos for one unit of movement to the camera's right
function enterWing(id) {
  tabs.hidden = true; curWing = id; setTimeout(resize); state = "room"; lobby.visible = false; wingGroups.forEach((g, k) => (g.visible = k === id)); curLen = wingGroups.get(id).userData.len; pos = 3.0; side = 1; setBrowse(); cur = { ...tgt, x: 0, z: 1 };
  $("#lobby").hidden = false; $("#slider").hidden = false; $("#hint").textContent = t("hintRoom"); $("#hint").style.opacity = 1; updateTitle();
}
function toLobby() { tabs.hidden = false; paintTabs(); setTimeout(resize); closeCard(); state = "lobby"; curWing = null; wingGroups.forEach((g) => (g.visible = false)); lobby.visible = true; $("#lobby").hidden = true; $("#slider").hidden = true; tgt = { x: 0, y: EYE, z: 0, yaw: lobbyYaw }; cur = { ...tgt }; $("#hint").textContent = t("hintLobby"); $("#hint").style.opacity = 1; updateTitle(); }
$("#lobby").onclick = toLobby;
const tabs = document.createElement("nav"); tabs.id = "wingtabs"; document.body.appendChild(tabs);
function paintTabs() { tabs.innerHTML = ""; wings.forEach((w) => { const b = document.createElement("button"); b.className = "b"; b.textContent = wingName(w.id); b.onclick = () => { startAudio(); enterWing(w.id); }; tabs.appendChild(b); }); }
tabs.hidden = true;
$("#turn").onclick = () => { if (state === "lobby") return; closeCard(); side = -side; setBrowse(); };
$("#slider").oninput = (e) => { closeCard(); const minZ = 1.6, maxZ = curLen - 1.6; pos = minZ + (e.target.value / 1000) * (maxZ - minZ); setBrowse(); };
if (mode === "hall") { curLen = hallLen; $("#hint").textContent = t("hintHall"); updateTitle = () => { const e = nearestWing(); $("#where").textContent = e ? wingName(e) : t("hall"); }; pos = 3.0; setBrowse(); cur = { ...tgt }; }
else { $("#slider").hidden = true; toLobby(); }
function nearestWing() { let acc = 0; for (const w of wings) { const L2 = wingGroups.get(w.id).userData.len; if (pos < acc + L2) return w.id; acc += L2; } return wings[wings.length - 1].id; }

/* focusing a case */
function entryFor(g) { for (const [id, grp] of wingGroups) { const e = grp.userData.entries.find((x) => x.g === g); if (e) return { e, grp }; } }
onFocus = (g) => { const f = entryFor(g); if (!f) return; const { e, grp } = f; if (mode === "rooms" && curWing !== e.wing) enterWing(e.wing); const gz = grp.position.z + e.z, dist = coarse ? 2.0 : 1.9; side = e.side; pos = -gz; tgt = { x: e.side * (W - 0.18 - dist), y: e.pos.y - (coarse ? 0.55 : 0.1), z: gz, yaw: yawFor(e.side) }; curWing = e.wing; focus = e; if (mode === "hall") updateTitle(); };
onClose = () => { focus = null; setBrowse(); };
flat = []; wingGroups.forEach((grp) => grp.userData.entries.forEach((e) => flat.push(e)));
// hall mode: stepping uses nearest wing
if (mode === "hall") { $("#prev").onclick = () => hallStep(-1); $("#next").onclick = () => hallStep(1); }
function hallStep(d) { const all = flat.slice().sort((a, b) => (a.side - b.side) * 0 + (wingGroups.get(a.wing).position.z + a.z) - (wingGroups.get(b.wing).position.z + b.z)).reverse(); const i = all.findIndex((x) => x.g === cardGame); const n = all[(i + d + all.length) % all.length]; openCard(n.g); }

/* ---------- input ---------- */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let drag = null, keys = {};
canvas.addEventListener("pointerdown", (e) => { startAudio(); try { canvas.setPointerCapture(e.pointerId); } catch {} drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: 0 }; });
canvas.addEventListener("pointermove", (e) => {
  if (drag) { const dx = e.clientX - drag.lx, dy = e.clientY - drag.ly; drag.lx = e.clientX; drag.ly = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.moved > 6) { if (state === "lobby") { lobbyYaw += dx * 0.006; tgt.yaw = lobbyYaw; } else { if (cardGame && drag.moved > 14) closeCard(); pos -= rs() * dx * 0.012; setBrowse(); } } }
  else if (!coarse) { hover(e); }
});
canvas.addEventListener("pointerup", (e) => { const d = drag; drag = null; if (!d || d.moved > 6) return; pick(e); });
function pick(e) {
  const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, cam);
  if (state === "lobby") { const h = ray.intersectObjects(doors, false)[0]; if (h) enterWing(h.object.userData.door); return; }
  const vis = hits.filter((m) => { let o = m; while (o) { if (o.visible === false) return false; o = o.parent; } return true; });
  const h = ray.intersectObjects(vis, false)[0]; if (h) openCard(h.object.userData.game); else closeCard();
}
function hover(e) { const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, cam); const o = state === "lobby" ? doors : hits.filter((m) => m.parent.parent.visible); canvas.style.cursor = ray.intersectObjects(o, false).length ? "pointer" : "default"; }
canvas.addEventListener("wheel", (e) => { e.preventDefault(); if (state === "lobby") return; closeCard(); pos += Math.sign(e.deltaY) * 0.5 * rs(); setBrowse(); }, { passive: false });
addEventListener("keydown", (e) => { keys[e.key.toLowerCase()] = true; if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(e.key.toLowerCase()) && e.target === canvas) e.preventDefault(); if (e.key.toLowerCase() === "t") $("#turn").click(); });
addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));

function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 0.8 ? 78 : coarse ? 68 : state === "lobby" ? 72 : 58; cam.updateProjectionMatrix(); }
addEventListener("resize", resize); resize();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const fwd = (keys["arrowright"] || keys["d"] ? 1 : 0) - (keys["arrowleft"] || keys["a"] ? 1 : 0), up = (keys["arrowup"] || keys["w"] ? 1 : 0) - (keys["arrowdown"] || keys["s"] ? 1 : 0);
  if (state === "lobby") { if (fwd) { lobbyYaw -= fwd * dt * 1.4; tgt.yaw = lobbyYaw; } }
  else if ((fwd || up) && !cardGame) { pos += (fwd * rs() + up) * dt * 2.4; setBrowse(); }
  const k = reduce ? 1 : 1 - Math.pow(0.0015, dt);
  cur.x += (tgt.x - cur.x) * k; cur.y += (tgt.y - cur.y) * k; cur.z += (tgt.z - cur.z) * k; cur.yaw += (tgt.yaw - cur.yaw) * k;
  cam.position.set(cur.x, cur.y, cur.z); cam.rotation.order = "YXZ"; cam.rotation.set(state === "lobby" ? 0.02 : 0.03, cur.yaw, 0); lamp.position.set(cur.x, 2.4, cur.z);
  if (mode === "hall" && !cardGame && Math.floor(now / 400) % 2 === 0) updateTitle();
  if (lobby.userData.spin && state === "lobby" && !reduce) lobby.userData.spin.rotation.y += dt * 0.35;
  renderer.render(scene, cam); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
setTimeout(() => ($("#hint").style.opacity = 0), 7000);
window.__lib = { cam, scene, get state() { return state; }, enterWing, toLobby, openCard, wings, mode };
