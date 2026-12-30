/* El gran mural: paint a wall in Mexico City with Spanish. What you load into the paint machine is exactly what comes
   alive: "unas mariposas rojas" paints several red butterflies. A sentence that does not agree makes the machine sneeze.
   Ride the scaffold, hear a neighbour, load the machine, rub the wall, watch your painting leap into the city. */
import { createGame } from "../../engine/pl-kit.js?v=9";
import { createMusic } from "../../engine/pl-music.js?v=4";
import { stage3d, keys } from "../../engine/pl-3d.js?v=1";
import { createSpeaker, chooseVariant, variantChip, chosen, getVariant, onVariant } from "../../engine/es-kit.js?v=6";
import { softShadows, glow } from "../../engine/pl-detail.js";
import { unbox } from "../../engine/pl-mystery.js";
import { bake } from "../../engine/pl-bake.js?v=1";
import { NOUNS, COLORS, ARTS, LEVELS, PEOPLE, SAYS, forms, slot, phrase, english } from "./words.js?v=1";
import { makeCreature, painter } from "./creatures.js?v=1";
import { muralWorld, panelX, PANELS, PY } from "./world.js?v=1";

const G = createGame({ id: "gran-mural", name: { en: "El gran mural", es: "El gran mural" }, levels: LEVELS.length, theme: { bg: "#d9632a", sig: "#ffd23f" }, only: "en" });
const music = createMusic(G, {}); addEventListener("pointerdown", () => music.start(), { once: true });
const sp = createSpeaker(G, music);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const CITY = "pl-gm-city", hexCss = (h) => "#" + h.toString(16).padStart(6, "0");

document.head.insertAdjacentHTML("beforeend", `<style>
.gm{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:EsSans,system-ui;overflow:hidden}
.gm-goal{position:absolute;left:8px;right:8px;top:8px;margin:auto;max-width:560px;background:linear-gradient(165deg,rgba(38,31,66,.94),rgba(14,11,28,.95));border:1px solid #c99a3bcc;border-radius:18px;padding:8px 14px;color:#fbe7b0;font:600 14px/1.35 EsSans,system-ui;text-align:center;box-shadow:0 14px 34px #0008}
.gm-score{position:absolute;left:10px;top:74px;background:rgba(20,14,34,.82);border:1px solid #c99a3b99;border-radius:999px;color:#ffe08a;font:800 14px system-ui;padding:6px 12px}
.gm-box{position:absolute;left:6px;right:6px;bottom:6px;margin:auto;max-width:600px;max-height:66%;overflow:auto;background:linear-gradient(180deg,#fffaf0,#f4e2c0);color:#2e1c0c;border:1px solid #c99a3b;border-radius:22px;padding:10px;pointer-events:auto;box-shadow:0 20px 46px #000a,inset 0 0 0 4px #fff8}
.gm-ask{display:flex;gap:7px;align-items:center}.gm-ask>div{flex:1;min-width:0}.gm-ask small{display:block;font:800 10px system-ui;letter-spacing:.08em;text-transform:uppercase;color:#a0461c}.gm-ask b{font:700 20px/1.15 EsSerif,Georgia,serif}
.gm-ask i{display:block;font:600 12px system-ui;opacity:.75;font-style:normal}
.gm-link{border:0;background:none;text-decoration:underline;font:700 12px system-ui;color:#8a4a22;padding:2px 0;cursor:pointer}
.gm-row{display:flex;gap:5px;margin-top:6px;justify-content:center;flex-wrap:wrap}
.gm-row button{min-height:42px;min-width:44px;border-radius:14px;border:2px solid #c99a3b66;background:#fff;color:#2e1c0c;font:800 15px EsSans,system-ui;padding:3px 11px;cursor:pointer}
.gm-row button.on{border-color:#2e1c0c;background:#ffe08a;box-shadow:0 0 0 3px #ffb81e66}
.gm-nouns{display:grid;grid-template-columns:repeat(6,1fr);gap:5px;margin-top:6px}.gm-nouns button{border-radius:14px;border:2px solid #c99a3b66;background:#fff;padding:2px;cursor:pointer;font:800 10px system-ui;letter-spacing:-.02em;color:#2e1c0c;min-height:56px;overflow:hidden}
.gm-nouns button.on{border-color:#2e1c0c;background:#ffe08a}.gm-nouns img{display:block;width:100%;max-width:46px;margin:auto}
.gm-sw{width:calc(25% - 5px);display:flex;align-items:center;gap:5px;justify-content:center;font-size:13px!important;padding:2px!important}.gm-sw u{width:18px;height:18px;border-radius:50%;border:2px solid #0004;flex:none}
.gm-said{margin-top:7px;text-align:center;font:700 21px EsSerif,Georgia,serif;min-height:26px}.gm-said s{text-decoration:none;opacity:.3}
.gm-go{display:block;width:100%;margin-top:6px;min-height:52px;border-radius:999px;border:2px solid #fff3cf;background:linear-gradient(180deg,#ff8a3a,#d8323a);color:#fff;font:900 19px EsSans,system-ui;letter-spacing:.04em;cursor:pointer;box-shadow:0 8px 20px #0005}
.gm-go:disabled{filter:grayscale(.8)}.gm-foot{position:sticky;bottom:-10px;z-index:2;background:linear-gradient(180deg,transparent,#f4e2c0 14px);padding:4px 0 6px}.gm-link{margin-right:12px}
.gm-note{margin-top:5px;font:800 13px/1.35 system-ui;color:#a02a1a;text-align:center}
.gm-fill{position:absolute;left:14px;right:14px;bottom:14px;margin:auto;max-width:520px;height:26px;border-radius:999px;background:rgba(20,14,34,.82);border:1px solid #c99a3b;overflow:hidden}.gm-fill b{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd23f,#ff5fa8,#2ac0e8)}.gm-fill span{position:absolute;inset:0;text-align:center;font:800 13px/26px system-ui;color:#fff;text-shadow:0 1px 3px #000}
.gm-big{position:absolute;left:8px;right:8px;top:22%;text-align:center;font:900 clamp(30px,9vw,58px)/1.1 EsSerif,Georgia,serif;color:#fff;text-shadow:0 4px 0 #a0261c,0 8px 26px #000a;animation:gmpop .5s cubic-bezier(.2,1.6,.4,1)}@keyframes gmpop{from{transform:scale(.2);opacity:0}}
.gm-conf{position:absolute;top:-14px;width:9px;height:13px;animation:gmfall 2.2s linear forwards}@keyframes gmfall{to{transform:translateY(110vh) rotate(760deg)}}
.gm-box.min{max-height:46%}
@media(max-height:700px){.gm-box{padding:7px;max-height:70%}.gm-foot{bottom:-7px}.gm-row{margin-top:4px}.gm-said{margin-top:3px;font-size:17px;min-height:20px}.gm-nouns{margin-top:4px}.gm-sw{min-height:34px!important}.gm-nouns button{min-height:50px}.gm-nouns img{max-width:36px}.gm-ask b{font-size:17px}.gm-row button{min-height:38px}.gm-go{min-height:46px}}</style>`);

const UI = G.el("", "gm"); G.stage.append(UI);
const goal = G.el("", "gm-goal"), score = G.el("", "gm-score"), box = G.el("", "gm-box"), fill = G.el("<b></b><span></span>", "gm-fill"); UI.append(goal, score, box, fill);
goal.hidden = score.hidden = box.hidden = fill.hidden = true;
const setGoal = (t) => { goal.hidden = !t; goal.textContent = t || ""; };
const shout = (text) => { const d = G.el(text, "gm-big"); UI.append(d); setTimeout(() => d.remove(), 1900); };
function confetti(n = 60) { if (still) return; for (let i = 0; i < n; i++) { const c = G.el("", "gm-conf"); c.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360},90%,60%);animation-delay:${Math.random() * 0.6}s`; UI.append(c); setTimeout(() => c.remove(), 3000); } }

let S, T, W, paintPic, lvl = 0, st = null, phase = "menu", phaseT = 0, drops = [], alive = [], panels = [], spray = [], hiss = null;
const thumb = {};
const pictureFor = (noun) => (thumb[noun] ||= paintPic(noun, COLORS[{ sol: "amarillo", luna: "blanco", estrella: "amarillo", flor: "rosa", casa: "naranja", arbol: "verde", gato: "naranja", pez: "azul", pajaro: "azul", mariposa: "morado", corazon: "rojo", guitarra: "naranja" }[noun]].hex).toDataURL());

/* ---------- the wall panels ---------- */
const N = 768, cv = (w = N, h = N) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
let plaster = null;
function plasterTile() {
  if (plaster) return plaster; const [c, x] = cv(); x.fillStyle = "#fbf3e0"; x.fillRect(0, 0, N, N);
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? "120,90,50" : "255,255,255"},${Math.random() * 0.14})`; x.beginPath(); x.arc(Math.random() * N, Math.random() * N, 1 + Math.random() * 5, 0, 7); x.fill(); }
  x.strokeStyle = "rgba(180,120,70,.28)"; x.lineWidth = 3; for (let y = 96; y < N; y += 96) { x.beginPath(); x.moveTo(0, y); x.lineTo(N, y); x.stroke(); }
  x.strokeStyle = "#e8a83a"; x.lineWidth = 16; x.strokeRect(16, 16, N - 32, N - 32); x.fillStyle = "#c2452f"; for (let i = 40; i < N; i += 62) for (const [a, b] of [[i, 16], [i, N - 16], [16, i], [N - 16, i]]) { x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); }
  return (plaster = c);
}
function makePanel(i) {
  const [c, x] = cv(), tex = new T.CanvasTexture(c); tex.anisotropy = 4;
  const m = new T.Mesh(new T.PlaneGeometry(8.4, 8.6), new T.MeshBasicMaterial({ map: tex })); m.position.set(panelX(i), PY, -0.14); S.scene.add(m);
  const p = { c, x, tex, m, i }; clearPanel(p); return p;
}
function clearPanel(p) { p.x.globalCompositeOperation = "source-over"; p.x.drawImage(plasterTile(), 0, 0); p.job = null; p.tex.needsUpdate = true; }
/* lay the stencil: a white shape with a dashed edge, where the paint will appear */
function stencil(p, what) {
  const pic = paintPic(what.noun, COLORS[what.color].hex), [target, t] = cv(), [edge, e] = cv(), [mask, m] = cv(), [tmp, q] = cv();
  const spots = what.n > 1 ? [[196, 214, 380], [570, 318, 380], [262, 560, 380]] : [[384, 392, 720]];
  for (const [x, y, s] of spots) t.drawImage(pic, x - s / 2, y - s / 2, s, s);
  for (let a = 0; a < 16; a++) e.drawImage(target, Math.cos(a / 2.55) * 9, Math.sin(a / 2.55) * 9);
  e.globalCompositeOperation = "source-in"; e.fillStyle = "#8a5a3a"; e.fillRect(0, 0, N, N); e.globalCompositeOperation = "source-over";
  q.drawImage(target, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = "#e6dccb"; q.fillRect(0, 0, N, N); e.drawImage(tmp, 0, 0);
  const data = t.getImageData(0, 0, N, N).data, pts = [];
  for (let y = 8; y < N; y += 18) for (let x = 8; x < N; x += 18) if (data[(y * N + x) * 4 + 3] > 140) pts.push({ x, y, done: false });
  p.job = { ...what, target, edge, mask, m, tmp, q, pts, left: pts.length, spots };
  redraw(p);
}
function redraw(p) {
  const j = p.job, x = p.x; x.drawImage(plasterTile(), 0, 0); x.drawImage(j.edge, 0, 0);
  j.q.globalCompositeOperation = "source-over"; j.q.clearRect(0, 0, N, N); j.q.drawImage(j.target, 0, 0); j.q.globalCompositeOperation = "destination-in"; j.q.drawImage(j.mask, 0, 0);
  x.drawImage(j.tmp, 0, 0); p.tex.needsUpdate = true;
}
function dab(p, u, v) {
  const j = p.job, x = u * N, y = (1 - v) * N, R = 62; if (!j) return;
  j.m.fillStyle = "#000"; j.m.beginPath(); j.m.arc(x, y, R, 0, 7); j.m.fill();
  for (let i = 0; i < 5; i++) { j.m.beginPath(); j.m.arc(x + (Math.random() - 0.5) * R * 2.6, y + (Math.random() - 0.5) * R * 2.6, 4 + Math.random() * 12, 0, 7); j.m.fill(); }
  let hit = 0; for (const q of j.pts) if (!q.done && (q.x - x) ** 2 + (q.y - y) ** 2 < R * R) { q.done = true; j.left--; hit++; }
  j.dirty = true; return hit;
}
const covered = (p) => 1 - p.job.left / Math.max(1, p.job.pts.length);

/* ---------- things that come alive ---------- */
const SKY = { sol: 1, luna: 1, estrella: 1, corazon: 1 };
function home(noun, k) {
  const r = (a) => ((Math.sin(k * 127.1 + a * 311.7) * 43758.5453) % 1 + 1) % 1, x = -30 + r(1) * 60;
  if (SKY[noun]) return { x, y: 19 + r(2) * 9, z: -4 + r(3) * 40, s: noun === "sol" ? 1.7 : 1.1, kind: "float" };
  if (noun === "casa") return { x, y: 16.7, z: -2.2, s: 1.3, kind: "stand" };
  if (noun === "arbol" || noun === "flor" || noun === "gato" || noun === "guitarra") return { x, y: noun === "gato" ? 1.2 : 1.7, z: 4.4 + r(3) * 3.4, s: noun === "arbol" ? 1.3 : 0.75, kind: "stand" };
  return { x, y: 5 + r(2) * 9, z: 8 + r(3) * 16, s: noun === "pez" ? 1 : 0.75, kind: "fly" };
}
function spawn(noun, color, from, delay = 0) {
  const g = makeCreature(T, noun, COLORS[color].hex), k = alive.length + 1, h = home(noun, k + noun.length * 7);
  const a = { g, noun, h, k, t: from ? -delay : 1.6, from: from ? from.clone() : null };
  if (!from) g.position.set(h.x, h.y, h.z), g.scale.setScalar(h.s); else g.position.copy(from), g.scale.setScalar(0.01);
  S.scene.add(g); alive.push(a);
  if (alive.length > 34) { const old = alive.shift(); S.scene.remove(old.g); old.g.traverse((o) => o.geometry?.dispose()); }
  return a;
}
const remember = (noun, color, n) => { let l = []; try { l = JSON.parse(localStorage.getItem(CITY)) || []; } catch {} for (let i = 0; i < n; i++) l.push([noun, color]); try { localStorage.setItem(CITY, JSON.stringify(l.slice(-24))); } catch {} };
function tickAlive(t, dt) {
  for (const a of alive) {
    const { g, h } = a; a.t += dt; g.userData.tick(t + a.k);
    const swim = h.kind === "fly" ? [Math.sin(t * 0.5 + a.k) * 4, Math.sin(t * 1.3 + a.k * 2) * 0.7, Math.cos(t * 0.5 + a.k) * 2.5] : h.kind === "float" ? [0, Math.sin(t * 0.8 + a.k) * 0.5, 0] : [0, Math.abs(Math.sin(t * 2.4 + a.k)) * 0.18, 0];
    const to = [h.x + swim[0], h.y + swim[1], h.z + swim[2]];
    if (a.t < 0) continue;
    if (a.from && a.t < 3.4) {
      /* leap off the wall, hang in front of the painter, then sweep away into the city */
      const out = Math.min(1, a.t / 0.7), away = Math.max(0, Math.min(1, (a.t - 1.3) / 2.1)), e = away * away * (3 - 2 * away);
      const px = a.from.x, py = a.from.y + Math.sin(out * Math.PI) * 1.2, pz = a.from.z + out * 3.2;
      g.position.set(px + (to[0] - px) * e, py + (to[1] - py) * e + Math.sin(e * Math.PI) * 5, pz + (to[2] - pz) * e);
      const big = a.spread; g.scale.setScalar((big + (h.s - big) * e) * (1 + Math.sin(out * Math.PI) * 0.35) * Math.min(1, out * 1.6)); g.rotation.y = e * Math.PI * 4;
    } else { g.position.set(...to); g.scale.setScalar(h.s); g.rotation.y = h.kind === "fly" ? Math.cos(t * 0.5 + a.k) * 0.9 + (a.noun === "pez" ? 0 : 0) : Math.sin(t * 0.3 + a.k) * 0.25; }
  }
}

/* ---------- golden drops to catch on the ride ---------- */
function makeDrops(x0, x1) {
  drops.forEach((d) => S.scene.remove(d)); drops = [];
  for (let i = 1; i <= 5; i++) {
    const d = new T.Group(); const gold = new T.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffa800, emissiveIntensity: 0.55, metalness: 0.5, roughness: 0.25 });
    d.add(new T.Mesh(new T.SphereGeometry(0.42, 18, 14), gold)); const tip = new T.Mesh(new T.ConeGeometry(0.36, 0.66, 18), gold); tip.position.y = 0.52; d.add(tip); d.add(glow(T, 0xffc83a, 2.6, 0.8));
    d.position.set(x0 + (x1 - x0) * (i / 6), 3.4 + Math.abs(Math.sin(i * 2.3 + x1)) * 5.4, 1.8); S.scene.add(d); drops.push(d);
  }
}

/* ---------- the round: ride, ask, load, paint, release ---------- */
const level = () => LEVELS[lvl];
const job = () => st.jobs[st.n];
const paintScore = () => { score.hidden = false; score.textContent = `💧 ${st.gold}  ·  🎨 ${Math.min(st.n + (phase === "release" ? 1 : 0), st.jobs.length)}/${level().free ? "∞" : st.jobs.length}`; };
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
function randomJobs(n, kind) {
  return shuffle(Object.keys(NOUNS)).slice(0, n).map((noun) => ({ noun, color: shuffle(Object.keys(COLORS))[0], n: Math.random() < 0.5 ? 3 : 1, kind }));
}
function start(i) {
  lvl = i; const lv = LEVELS[i];
  st = { n: 0, gold: 0, errors: 0, jobs: lv.free ? [null] : lv.random ? randomJobs(lv.random, lv.kind) : lv.jobs.map((j) => ({ ...j })) };
  panels.forEach(clearPanel); box.hidden = true; fill.hidden = true;
  W.bloom(0.24); W.rig.position.set(panelX(0) - 12, 1.6, 1.4);
  const s = G.screen(`<h2>${lv.title}</h2><p>${lv.sub}</p><button type="button" class="pk-btn">▶ Play</button>`);
  s.querySelector("button").onclick = () => { G.closeScreen(); G.sfx.play("click"); music.start(); ride(); };
}
function ride() {
  phase = "ride"; phaseT = 0; box.hidden = fill.hidden = true;
  const i = st.n % PANELS; st.panel = panels[i]; if (st.n >= PANELS) clearPanel(st.panel);
  st.x0 = W.rig.position.x; st.x1 = panelX(i); if (Math.abs(st.x1 - st.x0) < 6) st.x0 = st.x1 - 12;
  st.y = 4; st.dur = 5.2; makeDrops(st.x0, st.x1); setGoal("Ride to the next wall. Drag up and down to catch the golden drops."); paintScore();
}
function ask() {
  phase = "ask"; phaseT = 0; drops.forEach((d) => S.scene.remove(d)); drops = [];
  const i = st.n % PANELS; st.asker = Math.min(i, W.askers.length - 1); st.who = PEOPLE[st.asker];
  if (level().free) return load();
  setGoal(`${st.who.name} wants a painting. Listen.`); askCard(true);
  setTimeout(() => phase === "ask" && sayJob(), 500);
}
const jobText = () => phrase(getVariant(), job());
const sayJob = (slow) => sp.say(jobText(), { slow, female: st.who.female });
function askHead() {
  const lv = level(), head = G.el("", "gm-ask"), words = G.el("<small></small><b></b><i></i>");
  words.querySelector("small").textContent = `${st.who.name} says: quiero…`;
  const b = words.querySelector("b"), en = words.querySelector("i"), text = jobText();
  const link = (label, fn) => { const l = document.createElement("button"); l.type = "button"; l.className = "gm-link"; l.textContent = label; l.onclick = () => { fn(); l.remove(); }; words.append(l); };
  if (lv.ear && !st.seen) { b.textContent = "🎧 …"; link("Show the words", () => { b.textContent = text; st.seen = true; st.errors += 0.5; }); } else b.textContent = text;
  if (lvl < 2) en.textContent = english(job()); else link("Show English", () => (en.textContent = english(job())));
  head.append(words);
  for (const slow of [false, true]) { const h = document.createElement("button"); h.type = "button"; h.className = "es-say"; h.textContent = slow ? "🐢" : "🔊"; h.setAttribute("aria-label", slow ? "Hear it slowly" : "Hear it"); h.onclick = () => sayJob(slow); head.append(h); }
  return head;
}
function askCard() {
  box.hidden = false; box.className = "gm-box"; box.innerHTML = ""; box.append(askHead());
  const b = G.el("", "gm-row"), go = document.createElement("button"); go.type = "button"; go.className = "gm-go"; go.textContent = "To the paint machine ▶"; go.onclick = () => { G.sfx.play("click"); load(); }; b.style.display = "block"; b.append(go); box.append(b);
}

/* the paint machine: the dials of this level, everything else comes ready */
function load(note = "") {
  phase = "load"; phaseT = 0; const lv = level(), j = job(), has = (d) => lv.dials.includes(d);
  if (!st.sel) {
    st.sel = lv.free ? { kind: "def", art: null, n: 1, noun: null, color: null, end: null } : { kind: j.kind, art: has("art") ? null : ARTS[j.kind][NOUNS[j.noun].g][j.n > 1 ? 1 : 0], n: has("num") ? 1 : j.n, noun: has("noun") ? null : j.noun, color: null, end: null };
    st.choices = lv.free ? Object.keys(NOUNS) : j.noun && has("noun") ? shuffle([j.noun, ...shuffle(Object.keys(NOUNS).filter((n) => n !== j.noun)).slice(0, 5)]) : [];
  }
  setGoal(lv.free ? "Load the paint machine with anything you like." : has("noun") ? "Load the machine: say it piece by piece, then paint." : "Which colour did you hear? Tap it.");
  draw(note);
}
function draw(note = "") {
  const lv = level(), sel = st.sel, has = (d) => lv.dials.includes(d), v = getVariant(); box.hidden = false; box.className = "gm-box"; const top = box.scrollTop; box.innerHTML = "";
  if (!lv.free) box.append(askHead());
  const row = (cls = "gm-row") => { const r = G.el("", cls); box.append(r); return r; };
  const btn = (parent, html, on, fn, cls = "") => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = html; b.className = cls + (on ? " on" : ""); b.setAttribute("aria-pressed", !!on); b.onclick = () => { G.sfx.play("click"); fn(); draw(); }; parent.append(b); return b; };
  if (has("kind")) { const r = row(); for (const [k, label] of [["def", "el · la"], ["ind", "un · una"]]) btn(r, label, sel.kind === k, () => { sel.kind = k; sel.art = null; }); }
  if (has("art")) { const r = row(); for (const a of [ARTS[sel.kind].m[0], ARTS[sel.kind].f[0], ...(has("num") ? [ARTS[sel.kind].m[1], ARTS[sel.kind].f[1]] : [])]) btn(r, a, sel.art === a, () => (sel.art = a)); }
  if (has("num")) { const r = row(); for (const [n, label] of [[1, "① one"], [3, "③ many"]]) btn(r, label, sel.n === n, () => (sel.n = n)); }
  if (has("noun")) { const r = row("gm-nouns"); if (lv.free) r.style.gridTemplateColumns = "repeat(6,1fr)"; for (const n of st.choices) btn(r, `<img alt="" src="${pictureFor(n)}">${sel.n > 1 ? NOUNS[n].many : NOUNS[n].one}`, sel.noun === n, () => (sel.noun = n)); }
  if (has("color")) { const r = row(), g = sel.noun ? NOUNS[sel.noun].g : "m"; for (const [c, d] of Object.entries(COLORS)) btn(r, `<u style="background:${hexCss(d.hex)}"></u>${has("end") ? forms(c, v)[0] : forms(c, v)[slot(g, sel.n)]}`, sel.color === c, () => { if (sel.color !== c) sel.end = null; sel.color = c; if (!has("noun")) sp.say(forms(c, v)[0]); }, "gm-sw"); }
  if (has("end") && sel.color) { const r = row(); for (const f of [...new Set(forms(sel.color, v))]) btn(r, f, sel.end === f, () => (sel.end = f)); }
  const g = sel.noun && NOUNS[sel.noun], foot = row("gm-foot"), said = G.el("", "gm-said");
  foot.append(said);
  const col = sel.color ? (has("end") ? sel.end : forms(sel.color, v)[slot(g ? g.g : "m", sel.n)]) : null;
  said.innerHTML = `${sel.art || "<s>___</s>"} ${g ? (sel.n > 1 ? g.many : g.one) : "<s>_____</s>"} ${col || "<s>_____</s>"}`;
  const go = document.createElement("button"); go.type = "button"; go.className = "gm-go"; go.textContent = "¡A PINTAR!"; go.disabled = !(sel.art && sel.noun && col); go.onclick = () => fire(sel, col); foot.append(go);
  if (note) box.append(G.el(note, "gm-note"));
  box.scrollTop = note ? box.scrollHeight : top;
}
/* does the sentence agree? The machine sneezes when it does not. */
function fire(sel, col) {
  const w = NOUNS[sel.noun], v = getVariant(), art = ARTS[sel.kind][w.g][sel.n > 1 ? 1 : 0], right = forms(sel.color, v)[slot(w.g, sel.n)], word = sel.n > 1 ? w.many : w.one;
  let why = "";
  if (sel.art !== art) why = (ARTS[sel.kind][w.g].includes(sel.art) ? `${sel.n > 1 ? "Many" : "Only one"} ${sel.n > 1 ? w.many : w.one}: that needs “${art}”.` : `“${w.one}” is ${w.g === "m" ? "an" : "a"} “${ARTS[sel.kind][w.g][0]}” word. Try “${art}”.`);
  else if (col !== right) why = `The colour must match “${art} ${word}”: say “${right}”.`;
  if (why) { st.errors++; G.sfx.play("wrong"); shout(SAYS.achoo); sneeze(); return draw(why); }
  const what = { noun: sel.noun, color: sel.color, n: sel.n, kind: sel.kind }, j = job();
  st.what = what; st.asked = !level().free && (j.noun !== what.noun || j.color !== what.color || j.n !== what.n);
  sp.say(phrase(v, what));
  startPaint(what);
}
function sneeze() { const p = st.panel; for (let i = 0; i < 9; i++) { p.x.fillStyle = `hsl(${Math.random() * 360},80%,55%)`; p.x.beginPath(); p.x.arc(100 + Math.random() * 568, 100 + Math.random() * 568, 6 + Math.random() * 22, 0, 7); p.x.fill(); } p.tex.needsUpdate = true; }
function startPaint(what) {
  phase = "paint"; phaseT = 0; box.hidden = true; fill.hidden = false;
  stencil(st.panel, what); W.me.tank.material.color.setHex(COLORS[what.color].hex);
  setGoal("Paint! Rub your finger over the shape until it is full."); st.aim = null; st.spraying = false; setFill();
}
const setFill = () => { const k = Math.min(1, covered(st.panel) / 0.86); fill.firstChild.style.width = k * 100 + "%"; fill.lastChild.textContent = phrase(getVariant(), st.what); };
function release() {
  phase = "release"; phaseT = 0; const p = st.panel, j = p.job, what = st.what; st.spraying = false; fill.hidden = true; setGoal("");
  for (const q of j.pts) q.done = true; j.m.fillStyle = "#000"; j.m.fillRect(0, 0, N, N); redraw(p);
  G.sfx.play(st.asked ? "pickup" : "levelup"); confetti(st.asked ? 20 : 70);
  j.spots.forEach(([x, y, s], i) => { const from = new T.Vector3(panelX(p.i) + (x / N - 0.5) * 8.4, PY + (0.5 - y / N) * 8.6, 0.2); const a = spawn(what.noun, what.color, from, i * 0.18); a.spread = (s / N) * 8.4 / 4.3; });
  remember(what.noun, what.color, what.n);
  if (!st.asked) { shout(st.who && st.who.female !== undefined && getVariant() === "es" ? SAYS.yesEs : SAYS.yes); W.askers[st.asker].userData.cheer = 3; }
  setTimeout(() => phase === "release" && sp.say(phrase(getVariant(), what)), 900);
}
function after() {
  const lv = level();
  if (st.asked) { st.errors++; G.toast(`${SAYS.but} It is alive all the same. Listen again.`, 2600); st.sel = null; clearPanel(st.panel); return load(); }
  st.sel = null; st.seen = false; st.n++;
  if (lv.free) { st.jobs.push(null); return ride(); }
  if (st.n < st.jobs.length) return ride();
  fiesta();
}
function fiesta() {
  phase = "fiesta"; phaseT = 0; box.hidden = fill.hidden = true; setGoal(""); score.hidden = true; confetti(130); G.sfx.play("levelup"); shout(SAYS.bravo); sp.say(SAYS.bravo);
}
function finish() {
  phase = "done";
  const stars = st.errors <= 1 ? 3 : st.errors <= 4 ? 2 : 1;
  const msg = `${st.gold} golden drops. ${["The city has colour again.", "You know your el words from your la words.", "One or many, you paint them all.", "Your colours agree. ¡Perfecto!", "You painted by ear. ¡Qué fiesta!", ""][lvl]}`;
  unbox(G, T, () => G.win(lvl, stars, msg, start));
}

/* ---------- controls ---------- */
const ray = () => new T.Raycaster();
function aim(e, rc) {
  const r = S.el.getBoundingClientRect(); rc.setFromCamera({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 }, S.camera);
  if (phase === "paint") { const h = rc.intersectObject(st.panel.m)[0]; return h ? { u: h.uv.x, v: h.uv.y, p: h.point.clone() } : null; }
  return ((e.clientY - r.top) / r.height);
}
function paintAt(a) {
  if (!a) return; const last = st.aim; st.aim = a;
  const steps = last ? Math.min(12, Math.ceil(Math.hypot(a.u - last.u, a.v - last.v) / 0.03)) : 1;
  for (let i = 1; i <= steps; i++) { const k = i / steps; dab(st.panel, last ? last.u + (a.u - last.u) * k : a.u, last ? last.v + (a.v - last.v) * k : a.v); }
}
function hissOn(on) {
  if (!G.sfx.isOn()) on = false;
  if (on && !hiss) { try { const c = new (window.AudioContext || window.webkitAudioContext)(), b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; f.type = "bandpass"; f.frequency.value = 3800; f.Q.value = 0.7; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(c.destination); s.start(); hiss = { c, g }; } catch {} }
  if (hiss) { if (on && hiss.c.state === "suspended") hiss.c.resume(); hiss.g.gain.setTargetAtTime(on ? 0.055 : 0, hiss.c.currentTime, 0.04); }
}

(async () => {
  S = await stage3d(G, { sky: 0xffcc96, fov: 55, sun: 0.95, amb: 0.72, shadow: 40 }); if (!S) return; T = S.THREE;
  S.camera.far = 900; S.camera.updateProjectionMatrix();
  W = muralWorld(S, still); paintPic = painter(T);
  softShadows(T, S.renderer, S.sun, 34, 2048); S.sun.position.set(-18, 34, 30);
  panels = Array.from({ length: PANELS }, (_, i) => makePanel(i));
  W.askers.forEach((a) => bake(T, a));
  /* the city remembers what you have painted before */
  { let l = []; try { l = JSON.parse(localStorage.getItem(CITY)) || []; } catch {} for (const [n, c] of l) if (NOUNS[n] && COLORS[c]) spawn(n, c); }
  /* spray drops flying from the gun to the wall */
  { const g = new T.SphereGeometry(0.09, 8, 6); for (let i = 0; i < 26; i++) { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0xffffff })); m.visible = false; S.scene.add(m); spray.push({ m, k: i / 26 }); } }
  const rc = ray(); let holding = false;
  S.el.addEventListener("pointerdown", (e) => { if (G.paused) return; if (phase === "fiesta" && phaseT > 1.5) return finish(); holding = true; S.el.setPointerCapture(e.pointerId); if (phase === "paint") { st.aim = null; st.spraying = true; paintAt(aim(e, rc)); } else if (phase === "ride") st.y = 11 - aim(e, rc) * 9; });
  S.el.addEventListener("pointermove", (e) => { if (!holding || G.paused) return; if (phase === "paint") paintAt(aim(e, rc)); else if (phase === "ride") st.y = 11 - aim(e, rc) * 9; });
  ["pointerup", "pointercancel"].forEach((n) => S.el.addEventListener(n, () => { holding = false; if (st) { st.spraying = false; st.aim = null; } }));
  const down = keys({}); let kU = 0.5, kV = 0.5, sweep = 0;
  onVariant(() => { if (phase === "load") { st.sel.end = null; draw(); } else if (phase === "ask") askCard(); });

  const cam = new T.Vector3(), look = new T.Vector3(), at = new T.Vector3(), now = new T.Vector3(), nz = new T.Vector3(); let first = true, offset = 0;
  S.run((dt, t) => {
    const run = !G.paused; if (run) phaseT += dt;
    W.tick(t, dt); tickAlive(t, run ? dt : 0);
    const rig = W.rig.position, me = W.me, tan = Math.tan((S.camera.fov * Math.PI) / 360);
    const uiH = !box.hidden ? box.offsetHeight + 8 : !fill.hidden ? 46 : 0, top = 66, visH = Math.max(160, S.h - uiH - top);
    let wantOffset = 0, fast = 4;
    /* the city's colour follows how much of the level is painted */
    if (st && phase !== "menu") { const k = level().free ? Math.min(1, 0.35 + st.n * 0.12) : 0.24 + 0.76 * (Math.min(st.jobs.length, st.n + (phase === "release" && !st.asked ? Math.min(1, phaseT / 3) : 0)) / st.jobs.length); W.bloom((W.k = (W.k ?? k) + (k - (W.k ?? k)) * Math.min(1, dt * 2))); }

    if (phase === "ride") {
      if (down.ArrowUp || down.w) st.y += dt * 7; if (down.ArrowDown || down.s) st.y -= dt * 7; st.y = Math.max(2, Math.min(10.5, st.y));
      const k = Math.min(1, phaseT / st.dur), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, dir = Math.sign(st.x1 - st.x0) || 1;
      if (run) { rig.x = st.x0 + (st.x1 - st.x0) * e; const wantY = k > 0.85 ? 1.6 : st.y - 1.6; rig.y += (wantY - rig.y) * Math.min(1, dt * (k > 0.85 ? 6 : 4)); }
      for (const d of drops) { if (!d.visible) continue; d.rotation.y = t * 3; if (Math.abs(d.position.x - rig.x) < 1.6 && Math.abs(d.position.y - (rig.y + 1.6)) < 2) { d.visible = false; st.gold++; G.sfx.play("pickup"); paintScore(); } }
      cam.set(rig.x - dir * (S.aspect < 1 ? 9 : 11), rig.y + 5, S.aspect < 1 ? 15 : 13); look.set(rig.x + dir * 4, rig.y + 2.4, 0);
      if (k >= 1) ask();
    } else if (phase === "ask") {
      const a = W.askers[st.asker].position;
      cam.set(a.x - (S.aspect < 1 ? 1.5 : 3), a.y + 2.4, S.aspect < 1 ? 10 : 8); look.set(a.x, a.y + 1.5, 0); wantOffset = uiH / 2; fast = 3;
    } else if (phase === "load" || phase === "paint") {
      rig.x += (st.panel.m.position.x - rig.x) * Math.min(1, dt * 5); rig.y += (1.6 - rig.y) * Math.min(1, dt * 5);
      const D = Math.max((phase === "load" ? 5 : 4.9) / (tan * (visH / S.h)), 4.6 / (tan * S.aspect));
      cam.set(rig.x, PY + 0.2, Math.min(34, D)); look.set(rig.x, PY - 0.3, 0); wantOffset = (uiH - top) / 2;
    } else if (phase === "release") {
      /* watch it leap out, then turn to the street to see where it goes */
      const lead = alive[alive.length - 1], k = Math.max(0, Math.min(1, (phaseT - 1.5) / 1.6)), e = k * k * (3 - 2 * k), x = st.panel.m.position.x;
      /* climb just off the wall and look out over the city, after the new thing as it flies */
      cam.set(x + e * (lead.h.x > x ? -3 : 3), PY + 0.5 + e * 8, 17 - e * 15.5);
      look.set(x, PY - 0.5, 0).lerp(lead.g.position, Math.min(1, phaseT / 1.2)).lerp(at.set(x * 0.5 + lead.h.x * 0.5, 9, 42), e * 0.85); fast = 3;
      if (phaseT > 5.4) after();
    } else if (phase === "fiesta" || phase === "done") {
      /* the drone flight: round the whole square */
      const a = still ? 0.5 : phaseT * 0.42 - 0.9; cam.set(Math.sin(a) * 44, 20 + Math.sin(phaseT * 0.5) * 5, 20 + Math.cos(a) * 30); look.set(0, 9, 8); fast = 2;
      if (phase === "fiesta") { setGoal(phaseT > 1.5 ? "Your city! Tap to go on." : ""); if (phaseT > 9) finish(); }
    } else { const a = still ? 0.2 : Math.sin(t * 0.09) * 1.1; cam.set(Math.sin(a) * 34, 14, 12 + Math.cos(a) * 22); look.set(Math.sin(a) * 6, 7, 2); }

    /* neighbours */
    W.askers.forEach((p, i) => { const u = p.userData; u.cheer = Math.max(0, (u.cheer || 0) - dt); const mine = st && phase !== "menu" && i === st.asker; u.wave(t + i, u.cheer > 0 || (mine && phase === "ask") || Math.sin(t * 0.7 + i * 2) > 0.85); p.position.y = [10.1, 10.1, 10.1, 10.1][i] + (u.cheer > 0 ? Math.abs(Math.sin(t * 9)) * 0.35 : 0); });

    /* painting: keys, the painter's arm, the spray and the progress bar */
    let spraying = false;
    if (phase === "paint" && run) {
      const keyed = down[" "] || down.Enter, move = (down.ArrowRight ? 1 : 0) - (down.ArrowLeft ? 1 : 0), climb = (down.ArrowUp ? 1 : 0) - (down.ArrowDown ? 1 : 0);
      if (keyed || move || climb) { if (move || climb) { kU = Math.max(0.05, Math.min(0.95, kU + move * dt * 0.6)); kV = Math.max(0.05, Math.min(0.95, kV + climb * dt * 0.6)); } else { sweep += dt; kU = 0.5 + Math.sin(sweep * 5) * 0.4; kV = 0.88 - ((sweep * 0.22) % 0.8); } if (keyed) { const p = st.panel.m.position; st.spraying = false; paintAt({ u: kU, v: kV, p: new T.Vector3(p.x + (kU - 0.5) * 8.4, p.y + (kV - 0.5) * 8.6, p.z) }); spraying = true; } }
      spraying = spraying || (st.spraying && !!st.aim);
      if (st.panel.job.dirty) { st.panel.job.dirty = false; redraw(st.panel); setFill(); }
      if (covered(st.panel) >= 0.86 && phaseT > 0.6) release();
    }
    hissOn(spraying);
    me.g.position.x = phase === "ride" ? 0 : -2.7;
    let armX = -0.25, turn = phase === "ride" ? -Math.sign(st.x1 - st.x0) * 1.3 : 0;
    if ((phase === "paint" || phase === "load") && st.aim) { const dx = st.aim.p.x - (rig.x - 2.25), dy = st.aim.p.y - (rig.y + 1.75), dz = 1.55; turn = -Math.atan2(dx, dz * 2.2); armX = Math.atan2(dy, Math.hypot(dx, dz * 2.2)); }
    me.g.rotation.y += (turn - me.g.rotation.y) * Math.min(1, dt * 10); me.armR.rotation.x += (armX - me.armR.rotation.x) * Math.min(1, dt * 12);
    me.armL.rotation.z = phase === "fiesta" || phase === "release" ? -2.6 - Math.sin(t * 9) * 0.3 : -0.1;
    me.g.position.y = phase === "release" || phase === "fiesta" ? Math.abs(Math.sin(t * 7)) * 0.3 : 0;
    W.rig.rotation.z = still ? 0 : Math.sin(t * 1.3) * (phase === "ride" ? 0.025 : 0.006);
    me.nozzle.getWorldPosition(nz);
    for (const d of spray) { d.k = (d.k + dt * 2.6) % 1; d.m.visible = spraying; if (!spraying) continue; d.m.material.color.setHex(COLORS[st.what.color].hex); d.m.position.lerpVectors(nz, st.aim.p, d.k); d.m.position.x += Math.sin(d.k * 40 + d.k * 900) * d.k * 0.5; d.m.position.y += Math.cos(d.k * 53 + d.k * 700) * d.k * 0.5; d.m.scale.setScalar(0.6 + d.k * 1.6); }

    offset = first ? wantOffset : offset + (wantOffset - offset) * Math.min(1, dt * 6);
    S.camera.setViewOffset(S.w, S.h, 0, offset, S.w, S.h);
    const k = first ? 1 : Math.min(1, dt * fast); first = false;
    S.camera.position.lerp(cam, k); now.lerp(look, k); S.camera.lookAt(now);
  });

  window.__pl = () => ({ st, phase, lvl, panels, alive, W, S, go: (i) => { G.closeScreen(); start(i); }, load: () => load(), skip: () => { if (phase === "ride") { W.rig.position.x = st.x1; phaseT = 99; } } });
  const menu = () => { phase = "menu"; setGoal(""); score.hidden = true; G.menu(start, { en: "Paint a great wall in Mexico City. What you say in Spanish comes alive." }); };
  variantChip(G, sp).style.cssText = "bottom:auto;top:70px;right:8px";
  if (chosen()) menu(); else chooseVariant(G, sp, menu);
})();
