/* Lantern Fox (ages 7 to 8): walk a fox through four lands at dusk and practise focusing in four ways.
   Gather: catch only the light your lantern asks for, let the others go (staying focused and stopping yourself).
   Echo: copy the order the bell flowers sang (remembering). Follow: keep your eyes on the chosen fireflies while they dance.
   Breathe: be still and breathe with the lantern until the deer comes close (calm). Every kind grows harder or easier with the child.
   It practises these skills inside the game; it makes no promise about school marks or intelligence (see DESIGN.md). */
import { createGame, clamp } from "../../engine/pl-kit.js?v=9";
import { createMusic } from "../../engine/pl-music.js?v=8";
import { createVoice } from "../../engine/pl-voice.js?v=5";
import { stage3d, keys } from "../../engine/pl-3d.js?v=1";
import { softShadows, glow } from "../../engine/pl-detail.js?v=1";
import { makeWorld, makeFox, pathX, LANDS } from "./world.js?v=1";

const WALKS = 12;
const G = createGame({ id: "lantern-fox", name: { en: "Lantern Fox", es: "El zorro farolero" }, levels: WALKS, theme: { bg: "#1c1c46", sig: "#ffd54a" } });
const music = createMusic(G, {});
const voice = createVoice(G, music);
const L = (en, es) => (G.lang === "es" ? es : en), P = L; /* L lines are recorded in Diego's voice, P lines are only written */

/* ---------- what the child hears and reads (recorded in Diego's voice by tools/record-voice.py) ---------- */
const LINES = {
  intro: () => L("Walk with the little fox and light up the night.", "Camina con el zorrito e ilumina la noche."),
  gold: () => L("Catch the golden circles and let the others float by.", "Atrapa los círculos dorados y deja pasar los demás."),
  blue: () => L("Now catch the blue stars and let the others float by.", "Ahora atrapa las estrellas azules y deja pasar las demás."),
  pink: () => L("Now catch the pink hearts and let the others float by.", "Ahora atrapa los corazones rosas y deja pasar los demás."),
  listen: () => L("Watch the bell flowers and remember their song.", "Mira las campanillas y recuerda su canción."),
  copy: () => L("Your turn. Touch the flowers in the same order.", "Te toca. Toca las flores en el mismo orden."),
  back: () => L("Tricky one. Touch the flowers backwards, last one first.", "Un reto. Toca las flores al revés, empieza por la última."),
  marked: () => L("Look at the fireflies wearing a ring.", "Mira las luciérnagas que llevan un anillo."),
  dance: () => L("Keep your eyes on them while they dance.", "No las pierdas de vista mientras bailan."),
  which: () => L("Which ones had the ring? Touch them.", "¿Cuáles llevaban el anillo? Tócalas."),
  deer: () => L("A shy deer is coming. Be very still.", "Viene un ciervo tímido. Quédate muy quieto."),
  inn: () => L("Hold the lantern and breathe in slowly.", "Mantén el farol pulsado y toma aire despacio."),
  out: () => L("Let go and breathe out slowly.", "Suelta y echa el aire despacio."),
  good: () => L("You remembered. The flowers are singing.", "Lo has recordado. Las flores cantan."),
  again: () => L("Nearly. Watch them once more.", "Casi. Míralas una vez más."),
  found: () => L("Sharp eyes. You found them all.", "Qué buena vista. Las has encontrado todas."),
  there: () => L("There they are. Try the next dance.", "Ahí están. Vamos con el siguiente baile."),
  home: () => L("Well done. The sky is full of your lanterns.", "Muy bien. El cielo está lleno de tus faroles."),
  rest: () => L("The fox is sleepy now. Rest your eyes and go and play outside.", "El zorro ya tiene sueño. Descansa los ojos y sal a jugar."),
};
let CAPS = null; const capsReady = fetch("audio/captions.json").then((r) => r.json()).then((j) => (CAPS = j)).catch(() => {});
const say = (id) => { const text = LINES[id](), k = CAPS && Object.keys(CAPS[G.lang] || {}).find((x) => CAPS[G.lang][x] === text); banner(text); if (k) voice.speak(k, true); };

/* ---------- how hard each kind of focus is for this child (kept on the device) ---------- */
const KEY = "pl-lf-skill";
const skill = Object.assign({ span: 2, track: 2, pace: 1, best: 0, walks: [] }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(skill)); } catch {} };

/* ---------- screen furniture ---------- */
const css = document.createElement("style"); css.textContent = `
.lf-say{position:absolute;left:10px;right:10px;top:10px;z-index:8;pointer-events:none;text-align:center;font:800 16px/1.35 system-ui;color:#fff;background:rgba(24,20,60,.86);border:2px solid #ffd54a;border-radius:18px;padding:10px 14px}
.lf-hud{position:absolute;left:10px;right:10px;bottom:10px;z-index:8;pointer-events:none;display:flex;gap:10px;align-items:center;font:800 13px system-ui;color:#fff;background:rgba(24,20,60,.8);border-radius:16px;padding:8px 12px}
.lf-bar{flex:1;height:14px;border-radius:7px;background:#0d0a28;overflow:hidden}.lf-bar i{display:block;height:100%;width:0;border-radius:7px;background:linear-gradient(90deg,#ffb02a,#fff2a0);transition:width .3s}
.lf-want{display:flex;align-items:center;gap:6px;font-size:22px}
.lf-lamp{position:absolute;left:50%;bottom:74px;transform:translateX(-50%);width:150px;height:150px;border-radius:50%;z-index:9;border:4px solid #ffd54a;background:radial-gradient(circle,rgba(255,226,140,.95),rgba(255,160,40,.55));color:#3a2000;font:900 16px system-ui;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}
.lf-ring{position:absolute;left:50%;bottom:149px;width:150px;height:150px;margin-left:-75px;margin-bottom:-75px;border-radius:50%;border:5px solid #fff;z-index:8;pointer-events:none;opacity:.85}
.lf-adult{margin-top:8px;font:700 12px system-ui;background:none;border:1px solid currentColor;border-radius:10px;padding:10px 12px;color:inherit;cursor:pointer}`;
document.head.append(css);
const sayEl = G.el("", "lf-say"), hud = G.el("", "lf-hud"); G.stage.append(sayEl, hud); sayEl.style.display = hud.style.display = "none";
function banner(t) { sayEl.textContent = t; sayEl.style.display = t ? "" : "none"; }

/* ---------- bell notes (five gentle pitches) ---------- */
let AC = null;
function note(i, long = 0.7) {
  if (!G.sfx.isOn()) return; AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume();
  const f = [392, 440, 523.25, 587.33, 659.25, 783.99][i % 6], t = AC.currentTime;
  for (const [mult, vol] of [[1, 0.2], [2, 0.06], [3, 0.025]]) { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f * mult; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + long / mult + 0.1); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + long + 0.15); }
}

/* ---------- the world ---------- */
const S3 = await stage3d(G, { sky: 0x34458e, fov: 52, sun: 0.9, amb: 0.65 });
if (!S3) throw new Error("WebGL needed");
const { THREE, scene, camera } = S3;
softShadows(THREE, S3.renderer, S3.sun, 26, 1024);
const world = makeWorld(S3), fox = makeFox(THREE); scene.add(fox.g);

const KINDS = [
  { id: "gold", col: 0xffd54a, icon: "●", line: "gold" },
  { id: "blue", col: 0x5ac8ff, icon: "★", line: "blue" },
  { id: "pink", col: 0xff7ac0, icon: "♥", line: "pink" }
];
/* lights differ in shape as well as colour */
const shapes = (() => {
  const star = new THREE.Shape(), heart = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 + Math.PI / 2, r = i % 2 ? 0.24 : 0.55; star[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
  heart.moveTo(0, -0.45); heart.bezierCurveTo(-0.75, 0.05, -0.45, 0.62, 0, 0.24); heart.bezierCurveTo(0.45, 0.62, 0.75, 0.05, 0, -0.45);
  const ex = (s) => { const g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 }); g.center(); return g; };
  return [new THREE.SphereGeometry(0.4, 18, 14), ex(star), ex(heart)];
})();
const shapeMat = KINDS.map((k) => new THREE.MeshBasicMaterial({ color: k.col, fog: false }));
function light(k) { const g = new THREE.Group(), m = new THREE.Mesh(shapes[k], shapeMat[k]); g.add(m); g.scale.setScalar(1.25); const h = glow(THREE, KINDS[k].col, 2.3, 0.6); g.add(h); g.userData = { k, m, h }; return g; }

let st = null, foxZ = 0, foxX = 0, aim = 0, drag = null, tm = 0, walking = 0, sparks = [], sessionStart = Date.now(), sessionWalks = 0;
const down = keys({});

function burst(p, col, n = 14) { for (let i = 0; i < n; i++) { const s = glow(THREE, col, 0.5, 0.95); s.position.copy(p); scene.add(s); sparks.push({ s, v: new THREE.Vector3((Math.random() - 0.5) * 5, Math.random() * 5, (Math.random() - 0.5) * 3), a: 0 }); } }

/* ---------- a walk: a list of moments ---------- */
function plan(i) {
  const gather = (secs) => ({ t: "gather", secs }), echo = { t: "echo" }, follow = { t: "follow" }, still = { t: "still" };
  /* the gathering stretches grow gently from walk to walk: a longer time to stay with one thing */
  const long = 30 + i * 4;
  return i === 0 ? [gather(long), echo, still]
    : i === 1 ? [gather(long), follow, still]
    : i % 2 ? [gather(long), follow, gather(long), echo, still]
    : [gather(long), echo, gather(long), follow, still];
}
function startWalk(i) {
  G.closeScreen(); clearThings();
  const land = Math.floor(i / 3);
  st = { i, land, steps: plan(i), n: -1, caught: 0, slips: 0, missed: 0, shown: 0, focus: 0, longest: 0, right: 0, tries: 0, want: 0, things: [], lamps: 0, over: false };
  foxZ = 0; foxX = 0; aim = 0; world.build(land, foxZ); fox.colour(KINDS[0].col); music.start();
  next();
}
function clearThings() { if (st) for (const o of st.things) scene.remove(o); if (st) st.things = []; G.stage.querySelectorAll(".lf-lamp, .lf-ring").forEach((e) => e.remove()); }
function add(o) { scene.add(o); st.things.push(o); return o; }
function next() {
  clearThings(); st.n++; const step = st.steps[st.n]; if (!step) return finish();
  st.step = { ...step, time: 0, phase: "ready", wait: 2.6 };
  hud.style.display = "";
  if (step.t === "gather") startGather(); else if (step.t === "echo") startEcho(); else if (step.t === "follow") startFollow(); else startStill();
  paintHud();
}
function paintHud() {
  if (!st) return; const s = st.step, part = `${st.n + 1}/${st.steps.length}`;
  const want = s.t === "gather" ? `<span class="lf-want" style="color:#${KINDS[st.want].col.toString(16).padStart(6, "0")}">${KINDS[st.want].icon}</span>` : `<span class="lf-want">${{ echo: "🔔", follow: "👀", still: "🦌" }[s.t]}</span>`;
  const done = s.t === "gather" ? s.time / s.secs : s.t === "echo" ? (s.round || 0) / 3 : s.t === "follow" ? (s.round || 0) / 2 : (s.breaths || 0) / 3;
  hud.innerHTML = `${want}<span class="lf-bar"><i style="width:${Math.min(100, done * 100)}%"></i></span><span>🏮 ${st.caught}</span><span>${part}</span>`;
}

/* ----- gather: sustained focus and holding back ----- */
function startGather() {
  const s = st.step; s.spawn = 1; s.switched = false; s.gathers = st.steps.slice(0, st.n).filter((q) => q.t === "gather").length;
  /* from the fourth walk the second stretch asks for a different light: the child has to switch rules */
  st.want = st.i >= 3 && s.gathers ? 1 + (st.i % 2) : 0;
  fox.colour(KINDS[st.want].col); say(KINDS[st.want].line);
}
function gather(dt) {
  const s = st.step; if (s.phase === "ready") { s.wait -= dt; if (s.wait <= 0) s.phase = "go"; return; }
  s.time += dt; st.focus += dt; st.longest = Math.max(st.longest, st.focus);
  if (st.i >= 7 && !s.switched && s.time > s.secs * 0.55) { s.switched = true; st.want = (st.want + 1) % 3; fox.colour(KINDS[st.want].col); say(KINDS[st.want].line); G.sfx.play("levelup"); s.spawn = 2.6; for (const o of s.list || []) o.userData.old = true; }
  s.spawn -= dt; s.list = s.list || [];
  const pace = skill.pace;
  if (s.spawn <= 0 && s.time < s.secs - 2.5) {
    s.spawn = clamp(1.7 - pace * 0.09, 0.8, 1.6);
    const others = st.i === 0 ? 0.25 : clamp(0.3 + st.i * 0.025, 0.3, 0.6);
    const k = Math.random() < others ? (st.want + 1 + (st.i > 1 && Math.random() < 0.5 ? 1 : 0)) % 3 : st.want;
    const lane = [-1.9, 0, 1.9][(Math.random() * 3) | 0], o = add(light(k)); o.userData.x = lane; o.userData.z = foxZ - 34; s.list.push(o); if (k === st.want) st.shown++;
  }
  for (const o of s.list) {
    if (o.userData.done) continue; const u = o.userData;
    o.position.set(pathX(u.z) + u.x, 1.35 + Math.sin(tm * 3 + u.z) * 0.18, u.z); u.m.rotation.y = u.k ? Math.sin(tm * 2 + u.z) * 0.6 : 0;
    if (Math.abs(u.z - (foxZ - 0.5)) < 0.9 && Math.abs(u.x - foxX) < 1.05) {
      u.done = true; o.visible = false;
      if (u.k === st.want && !u.old) { st.caught++; st.lamps++; note(st.caught % 6, 0.4); burst(o.position, KINDS[u.k].col); if (st.caught % 8 === 0) G.fact(["Your focus is glowing", "Tu atención brilla"], "lf-glow" + st.caught, 1); }
      else if (!u.old) { st.slips++; st.focus = 0; G.sfx.play("thud"); burst(o.position, 0x9a9ac8, 6); G.toast(L("Let that one float by", "Deja pasar esa"), 1200); }
    } else if (u.z > foxZ + 4) { u.done = true; o.visible = false; if (u.k === st.want && !u.old) st.missed++; }
  }
  paintHud();
  if (s.time >= s.secs) { const got = st.shown - st.missed, care = st.slips; if (st.shown > 5) skill.pace = clamp(skill.pace + (got / st.shown > 0.8 && care <= 2 ? 1 : got / st.shown < 0.55 || care > 5 ? -1 : 0), 1, 9); keep(); next(); }
}

/* ----- echo: remember the order ----- */
const PETALS = [0xff6a8a, 0xffb02a, 0x7ae05a, 0x4ac8ff, 0xb07aff, 0xffe45a];
function bell(i) {
  const g = new THREE.Group(), M = (c, e = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, emissive: c, emissiveIntensity: e });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 1.2, 8), M(0x3f9a4a)); stem.position.y = 0.6; g.add(stem);
  for (const q of [-1, 1]) { const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 8), M(0x57b648)); leaf.scale.set(1, 0.16, 0.5); leaf.position.set(q * 0.32, 0.32, 0); leaf.rotation.z = q * 0.45; g.add(leaf); }
  const head = new THREE.Group(); head.position.y = 1.35; g.add(head);
  const petal = M(PETALS[i], 0.12);
  for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283, p = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), petal); p.scale.set(0.62, 1, 0.3); p.position.set(Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0); p.rotation.z = a - Math.PI / 2; head.add(p); }
  const mid = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), M(0xfff2b0, 0.35)); mid.position.z = 0.14; head.add(mid);
  const h = glow(THREE, PETALS[i], 3, 0); h.position.set(0, 1.35, 0.4); g.add(h);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(0.8, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 1.35; g.add(hit);
  g.userData = { i, head, halo: h, petal, lit: 0 };
  return g;
}
function place(o, x, y, ahead) { o.position.set(pathX(foxZ - ahead) + x, y, foxZ - ahead); return o; }
function startEcho() {
  const s = st.step; s.round = 0; s.flowers = [];
  const n = clamp(skill.span + 2, 4, 6), narrow = S3.aspect < 1;
  for (let k = 0; k < n; k++) { const u = n === 1 ? 0 : k / (n - 1) - 0.5, x = u * (narrow ? 5 : 7.6), o = add(bell(k)); place(o, x, k % 2 ? 1.1 : 0.15, 7.4 - (k % 2) * 0.4); s.flowers.push(o); }
  newSong();
}
function newSong() {
  const s = st.step, len = skill.span; s.song = [];
  while (s.song.length < len) { const k = (Math.random() * s.flowers.length) | 0; if (k !== s.song[s.song.length - 1]) s.song.push(k); }
  s.reverse = st.i >= 8 && s.round === 2 && len >= 3;
  s.phase = "ready"; s.wait = 2.6; s.at = 0; s.tapped = []; say("listen");
}
function sing(o) { o.userData.lit = 0.6; note(o.userData.i); }
function echo(dt) {
  const s = st.step;
  for (const o of s.flowers) { const u = o.userData; u.lit = Math.max(0, u.lit - dt); const k = u.lit / 0.6; u.halo.material.opacity = k * 0.9; u.petal.emissiveIntensity = 0.12 + k * 0.8; u.head.scale.setScalar(1 + Math.sin(k * 3.14) * 0.3); u.head.rotation.z = Math.sin(tm + u.i) * 0.07; }
  if (s.phase === "ready") { s.wait -= dt; if (s.wait <= 0) { s.phase = "show"; s.wait = 0; } }
  else if (s.phase === "show") { s.wait -= dt; if (s.wait <= 0) { if (s.at < s.song.length) { sing(s.flowers[s.song[s.at++]]); s.wait = 0.95; } else { s.phase = "copy"; say(s.reverse ? "back" : "copy"); } } }
  else if (s.phase === "after") { s.wait -= dt; if (s.wait <= 0) { if (s.round >= 3) next(); else if (s.repeat) { s.repeat = false; s.phase = "ready"; s.wait = 0.4; s.at = 0; s.tapped = []; } else newSong(); } }
}
function tapEcho(o) {
  const s = st.step; if (s.phase !== "copy") return; sing(o); s.tapped.push(o.userData.i);
  const want = s.reverse ? [...s.song].reverse() : s.song, i = s.tapped.length - 1;
  if (s.tapped[i] !== want[i]) { st.tries++; s.misses = (s.misses || 0) + 1; G.sfx.play("thud"); say("again"); s.phase = "after"; s.wait = 2.4; if (s.misses >= 2) { skill.span = Math.max(2, skill.span - 1); keep(); s.misses = 0; s.round++; } else s.repeat = true; paintHud(); return; }
  if (s.tapped.length === want.length) { st.tries++; st.right++; st.caught += want.length; st.lamps += want.length; s.round++; s.wins = (s.wins || 0) + 1; s.misses = 0; if (s.wins >= 2) { skill.span = Math.min(6, skill.span + 1); s.wins = 0; } keep(); G.sfx.play("levelup"); say("good"); s.flowers.forEach((f) => burst(f.position.clone().add(new THREE.Vector3(0, 1.4, 0)), PETALS[f.userData.i], 5)); s.phase = "after"; s.wait = 2.6; paintHud(); }
}

/* ----- follow: keep your eyes on the chosen ones ----- */
function fly() {
  const g = new THREE.Group(), body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff2a0, fog: false })); g.add(body);
  const h = glow(THREE, 0xffe870, 1.6, 0.55); g.add(h);
  const wing = new THREE.MeshBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  const wings = [-1, 1].map((q) => { const w = new THREE.Mesh(new THREE.CircleGeometry(0.24, 12), wing); w.position.set(q * 0.3, 0.18, 0); w.scale.y = 0.55; g.add(w); return w; });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 10, 36), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false })); ring.visible = false; g.add(ring);
  g.userData = { body, halo: h, wings, ring };
  return g;
}
function startFollow() { st.step.round = 0; newDance(); }
function newDance() {
  const s = st.step; (s.flies || []).forEach((f) => scene.remove(f)); s.flies = [];
  const marks = skill.track, total = marks + 3 + Math.floor(marks / 2), narrow = S3.aspect < 1;
  s.W = narrow ? 1.9 : 4.4; s.ahead = narrow ? 1.6 : 4; s.marks = marks;
  for (let k = 0; k < total; k++) {
    const f = add(fly()), col = k % 3, row = Math.floor(k / 3);
    Object.assign(f.userData, { x: (col - 1) * s.W * 0.7 + (Math.random() - 0.5), y: 2 + row * 1.15, vx: 0, vy: 0, mark: k < marks, picked: false });
    const a = Math.random() * 6.283; f.userData.vx = Math.cos(a); f.userData.vy = Math.sin(a); s.flies.push(f);
  }
  /* ring the marked ones in random places */
  const order = [...s.flies].sort(() => Math.random() - 0.5); s.flies.forEach((f) => (f.userData.mark = false)); order.slice(0, marks).forEach((f) => (f.userData.mark = true));
  s.phase = "show"; s.wait = 3.4; s.found = 0; s.wrong = 0; say("marked");
}
function follow(dt) {
  const s = st.step, speed = s.phase === "dance" ? 1.1 + Math.min(st.i, 9) * 0.1 : 0;
  s.wait -= dt;
  if (s.phase === "show" && s.wait <= 0) { s.phase = "dance"; s.wait = 4.5 + Math.min(st.i, 8) * 0.35; say("dance"); }
  else if (s.phase === "dance" && s.wait <= 0) { s.phase = "choose"; say("which"); }
  else if (s.phase === "after" && s.wait <= 0) { if (s.round >= 2) return next(); newDance(); }
  const top = 2 + Math.ceil(s.flies.length / 3) * 1.1;
  s.flies.forEach((f, k) => {
    const u = f.userData;
    if (speed) {
      u.vx += (Math.random() - 0.5) * dt * 3; u.vy += (Math.random() - 0.5) * dt * 3; const n = Math.hypot(u.vx, u.vy) || 1; u.vx /= n; u.vy /= n;
      /* keep apart so no two ever hide behind each other */
      for (const o of s.flies) if (o !== f) { const dx = u.x - o.userData.x, dy = u.y - o.userData.y, d = Math.hypot(dx, dy); if (d < 1.15 && d > 0.001) { u.vx += (dx / d) * dt * 6; u.vy += (dy / d) * dt * 6; } }
      u.x += u.vx * speed * dt; u.y += u.vy * speed * dt;
      if (Math.abs(u.x) > s.W) { u.x = Math.sign(u.x) * s.W; u.vx *= -1; } if (u.y < 1.8 || u.y > top) { u.y = clamp(u.y, 1.8, top); u.vy *= -1; }
    }
    place(f, u.x, u.y, s.ahead); u.wings.forEach((w, j) => (w.rotation.y = Math.sin(tm * 22 + k) * 0.8 * (j ? 1 : -1)));
    u.ring.visible = (u.mark && (s.phase === "show" || s.phase === "after")) || u.picked; u.ring.rotation.z = tm * 2;
    u.ring.material.color.setHex(u.picked ? (u.mark ? 0x8affa0 : 0xc0c0e0) : 0xffffff);
    u.halo.scale.setScalar(u.picked && u.mark ? 2.6 : 1.6);
  });
}
function tapFly(f) {
  const s = st.step, u = f.userData; if (s.phase !== "choose" || u.picked) return; u.picked = true;
  if (u.mark) { s.found++; note(s.found, 0.5); burst(f.position, 0x8affa0, 8); } else { s.wrong++; G.sfx.play("thud"); }
  if (s.found === s.marks || s.found + s.wrong >= s.marks) {
    st.tries++; s.round++; const all = s.found === s.marks;
    if (all) { st.right++; st.caught += s.marks; st.lamps += s.marks; skill.track = Math.min(5, skill.track + (s.wrong ? 0 : 1)); G.sfx.play("levelup"); say("found"); } else { skill.track = Math.max(2, skill.track - 1); say("there"); }
    keep(); s.phase = "after"; s.wait = 3; paintHud();
  }
}

/* ----- breathe: be still while the deer comes ----- */
function deer() {
  const g = new THREE.Group(), M = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 });
  const put = (p, geo, m, x, y, z, s) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (s) o.scale.set(...s); o.castShadow = true; p.add(o); return o; };
  const ball = new THREE.SphereGeometry(1, 18, 14), cyl = new THREE.CylinderGeometry(1, 1, 1, 8), coat = M(0xb8763c), pale = M(0xf4e4c8), dark = M(0x3a2618);
  put(g, ball, coat, 0, 1.55, 0, [0.5, 0.55, 0.9]);
  for (const [x, z] of [[-0.28, -0.55], [0.28, -0.55], [-0.28, 0.55], [0.28, 0.55]]) { put(g, cyl, coat, x, 0.8, z, [0.1, 1.1, 0.1]); put(g, cyl, dark, x, 0.14, z, [0.09, 0.28, 0.09]); }
  for (let k = 0; k < 10; k++) put(g, ball, pale, (k % 2 ? 1 : -1) * 0.46, 1.7 + (k % 3) * 0.12, -0.5 + k * 0.11, [0.05, 0.07, 0.07]);
  const neck = new THREE.Group(); neck.position.set(0, 1.8, 0.65); g.add(neck);
  put(neck, cyl, coat, 0, 0.35, 0.15, [0.2, 0.9, 0.2]).rotation.x = 0.4;
  const head = new THREE.Group(); head.position.set(0, 0.85, 0.38); neck.add(head);
  put(head, ball, coat, 0, 0, 0, [0.3, 0.3, 0.36]); put(head, ball, pale, 0, -0.1, 0.3, [0.17, 0.15, 0.22]); put(head, ball, dark, 0, -0.06, 0.52, [0.07, 0.06, 0.05]);
  for (const q of [-1, 1]) { put(head, ball, dark, q * 0.2, 0.06, 0.24, [0.055, 0.07, 0.05]); put(head, ball, coat, q * 0.34, 0.2, -0.06, [0.2, 0.09, 0.06]).rotation.z = q * 0.5; put(head, cyl, pale, q * 0.17, 0.55, -0.08, [0.04, 0.6, 0.04]).rotation.z = -q * 0.35; put(head, cyl, pale, q * 0.38, 0.72, -0.08, [0.03, 0.35, 0.03]).rotation.z = -q * 1.1; }
  put(g, ball, pale, 0, 1.75, -0.9, [0.16, 0.2, 0.12]);
  g.userData.neck = neck;
  return g;
}
function startStill() {
  const s = st.step; s.breaths = 0; s.phase = "ready"; s.wait = 3; s.air = 0; s.held = false; s.good = 0;
  s.deer = add(deer()); s.far = 13; say("deer");
  s.ring = G.el("", "lf-ring"); s.btn = document.createElement("button"); s.btn.type = "button"; s.btn.className = "lf-lamp"; s.btn.textContent = L("Hold", "Mantén"); G.stage.append(s.ring, s.btn);
  const on = (e) => { e.preventDefault(); s.held = true; }, off = () => (s.held = false);
  s.btn.addEventListener("pointerdown", (e) => { s.btn.setPointerCapture(e.pointerId); on(e); }); ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => s.btn.addEventListener(n, off));
  s.btn.addEventListener("keydown", (e) => (e.key === " " || e.key === "Enter") && on(e)); s.btn.addEventListener("keyup", off); s.btn.addEventListener("contextmenu", (e) => e.preventDefault());
}
function still(dt) {
  const s = st.step, IN = 3.5, OUT = 4;
  const want = s.phase === "in" ? true : false;
  if (s.phase === "ready") { s.wait -= dt; if (s.wait <= 0) { s.phase = "in"; s.clock = 0; s.good = 0; say("inn"); } }
  else if (s.phase === "in" || s.phase === "out") {
    const len = want ? IN : OUT; s.clock += dt; if (s.held === want) s.good += dt; else s.good = Math.max(0, s.good - dt * 0.25);
    s.air = want ? Math.min(1, s.clock / IN) : Math.max(0, 1 - s.clock / OUT);
    /* the ring only moves on with you: it waits at the start until you join */
    if (want && !s.held && s.good < 0.2) { s.clock = 0; s.air = 0; }
    if (s.clock >= len) {
      if (want) { s.phase = "out"; s.clock = 0; say("out"); note(0, 2); }
      else { if (s.good > (IN + OUT) * 0.6) { s.breaths++; s.far -= 2.6; note(2, 2.4); G.sfx.play("pickup"); st.lamps += 3; st.caught += 3; } paintHud(); if (s.breaths >= 3) { s.phase = "close"; s.wait = 3.2; burst(s.deer.position.clone().add(new THREE.Vector3(0, 2.6, 0)), 0xfff2a0, 30); G.sfx.play("levelup"); G.fact(["Calm helps you notice", "La calma ayuda a fijarte"], "lf-calm", 1); } else { s.phase = "in"; s.clock = 0; s.good = 0; say("inn"); } }
    }
  } else { s.wait -= dt; if (s.wait <= 0) return next(); }
  s.dist = s.dist === undefined ? s.far : s.dist + (s.far - s.dist) * Math.min(1, dt * 1.2);
  place(s.deer, 2.2 - s.breaths * 0.35, 0, s.dist); s.deer.rotation.y = -0.5; s.deer.userData.neck.rotation.x = s.breaths >= 3 ? 0.5 : Math.sin(tm * 0.8) * 0.08;
  if (s.ring && s.ring.isConnected) { s.ring.style.transform = `scale(${1 + s.air * 0.55})`; s.btn.style.transform = `translateX(-50%) scale(${1 + s.air * 0.18})`; s.btn.textContent = s.phase === "out" ? L("Let go", "Suelta") : L("Hold", "Mantén"); if (s.phase === "close") { s.ring.style.display = s.btn.style.display = "none"; } }
}

/* ---------- the end of a walk ---------- */
function finish() {
  st.over = true; hud.style.display = "none";
  const accuracy = (st.tries ? st.right / st.tries : 1) * 0.5 + (st.shown ? Math.max(0, (st.shown - st.missed - st.slips) / st.shown) : 1) * 0.5;
  const stars = accuracy > 0.8 ? 3 : accuracy > 0.55 ? 2 : 1;
  const secs = Math.round(st.longest), best = Math.max(secs, skill.best), record = secs > skill.best; skill.best = best;
  skill.walks.push({ d: new Date().toISOString().slice(0, 10), i: st.i, focus: secs, span: skill.span, track: skill.track }); skill.walks = skill.walks.slice(-40); keep();
  sessionWalks++; say("home"); G.sfx.play("win");
  /* your lanterns go up */
  st.rising = [];
  for (let k = 0; k < Math.min(60, st.lamps); k++) { const o = add(light(k % 3)); o.userData.m.scale.setScalar(0.7); o.position.set(pathX(foxZ) + (Math.random() - 0.5) * 12, 0.5 + Math.random() * 4, foxZ - 5 - Math.random() * 26); st.rising.push(o); }
  const i = st.i, msg = `${P("Longest calm focus", "Mayor rato concentrado")}: <b>${secs} s</b>${record && secs > 0 ? " ✨" : ""}<br>${P("Flower song", "Canción de flores")}: <b>${skill.span}</b> · ${P("Fireflies followed", "Luciérnagas seguidas")}: <b>${skill.track}</b>`;
  const tired = sessionWalks >= 3 || Date.now() - sessionStart > 15 * 60e3;
  setTimeout(() => { if (!st || st.i !== i || !st.over) return; banner(""); G.win(i, stars, msg, startWalk); if (tired) { say("rest"); banner(""); const card = G.stage.querySelector(".pk-card"); if (card) { const p = document.createElement("p"); p.textContent = LINES.rest(); card.prepend(p); } } }, 5200);
}

/* ---------- loop ---------- */
const camAt = new THREE.Vector3(), camTo = new THREE.Vector3();
let eye = null;
function update(dt, t) {
  tm = t;
  const s = st && st.step;
  const walkingNow = st && !st.over && s.t === "gather" && s.phase === "go";
  walking += ((walkingNow || !st ? 1 : 0) - walking) * Math.min(1, dt * 3);
  foxZ -= walking * dt * (st ? 6.2 : 2.4);
  if (st && !st.over) {
    if (down.ArrowLeft || down.a) aim = clamp(aim - dt * 7, -2.2, 2.2); if (down.ArrowRight || down.d) aim = clamp(aim + dt * 7, -2.2, 2.2);
    if (s.t === "gather") gather(dt); else if (s.t === "echo") echo(dt); else if (s.t === "follow") follow(dt); else if (s.t === "still") still(dt);
  } else aim = 0;
  if (st && st.rising) for (const o of st.rising) { o.position.y += dt * (1.2 + (o.position.x % 1) * 0.4); o.position.x += Math.sin(tm + o.position.z) * dt * 0.5; o.userData.m.rotation.y += dt; }
  foxX += (aim - foxX) * Math.min(1, dt * 9);
  /* while the fox stops for a moment it steps aside, so the flowers, fireflies and deer are in full view */
  const aside = st && !st.over && s && (s.t === "echo" || s.t === "follow" || s.t === "still");
  /* for the flower song the fox sits in front, below the flowers; otherwise it steps to the side */
  const front = aside && s.t === "echo";
  const fx = front ? pathX(foxZ) - 0.2 : pathX(foxZ) + (aside ? (S3.aspect < 1 ? -2.1 : -4.2) : foxX);
  fox.g.position.set(fx, 0, foxZ + (front ? 0.7 : -0.5)); fox.g.rotation.y = -Math.atan((pathX(foxZ - 3) - pathX(foxZ)) / 3) - (aim - foxX) * 0.18;
  fox.tick(tm, walking, st ? clamp(st.focus / 60, 0.15, 1) : 0.6);
  for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.a += dt; p.s.position.addScaledVector(p.v, dt); p.v.y -= dt * 4; p.s.material.opacity = Math.max(0, 1 - p.a * 1.3); if (p.a > 0.8) { scene.remove(p.s); p.s.material.map.dispose(); p.s.material.dispose(); sparks.splice(i, 1); } }
  world.tick(tm, dt, foxZ);
  /* camera: behind the fox on the path; lifts to show the lanterns at the end */
  const tall = S3.aspect < 1, px = pathX(foxZ);
  if (st && st.over) camTo.set(px + Math.sin(tm * 0.25) * 1.5, 4.6, foxZ + 10); else if (aside) camTo.set(px, tall ? 4.6 : 3.8, foxZ + (tall ? 6.4 : 5.4)); else camTo.set(px + foxX * 0.45, tall ? 4.6 : 3.7, foxZ + (tall ? 7.2 : 6.2));
  if (!eye) eye = camTo.clone(); else eye.lerp(camTo, Math.min(1, dt * 3));
  eye.z = Math.min(eye.z, foxZ + 12);
  camera.position.copy(eye);
  camAt.lerp(new THREE.Vector3(pathX(foxZ - 10) * 0.7 + px * 0.3, st && st.over ? 7 : aside ? (s.t === "echo" ? 0.7 : tall ? 1.9 : 1.8) : 1.2, foxZ - (aside ? 7 : 10)), Math.min(1, dt * 3));
  camera.lookAt(camAt);
}

/* ---------- touch: slide anywhere to steer; tap flowers and fireflies ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
G.pointer(S3.el, {
  down(x, y) {
    if (!st || st.over) return; const s = st.step;
    if (s.t === "gather") { drag = { x, aim }; return; }
    if (s.t === "echo" || s.t === "follow") {
      /* the nearest flower or firefly to the finger, with a generous reach for small hands */
      const list = s.t === "echo" ? s.flowers : s.flies; let best = null, bd = 60;
      for (const o of list) { const p = o.position.clone(); if (s.t === "echo") p.y += 1.35; p.project(camera); const d = Math.hypot(((p.x + 1) / 2) * S3.w - x, ((1 - p.y) / 2) * S3.h - y); if (d < bd) { bd = d; best = o; } }
      if (best) (s.t === "echo" ? tapEcho : tapFly)(best);
    }
  },
  move(x) { if (drag) aim = clamp(drag.aim + ((x - drag.x) / S3.w) * 8, -2.2, 2.2); },
  up() { drag = null; }
});

/* ---------- menu, and a page for grown-ups ---------- */
function grownUps() {
  const rows = skill.walks.slice(-8).reverse().map((w) => `<tr><td>${w.d}</td><td>${w.i + 1}</td><td>${w.focus} s</td><td>${w.span}</td><td>${w.track}</td></tr>`).join("");
  const c = G.screen(`<h2>${P("For grown-ups", "Para mayores")}</h2>
  <p style="font-size:13px">${P("Each walk practises staying with one thing, holding back, remembering an order, following moving objects and calm breathing. Research shows children get better at tasks they practise. It does not show that games like this raise intelligence, and gains in everyday attention are not proven. Ten to fifteen minutes, a few days a week, is plenty. Sleep, active play and time outdoors help attention too.", "Cada paseo practica mantenerse en una cosa, contenerse, recordar un orden, seguir objetos en movimiento y respirar con calma. La investigación muestra que los niños mejoran en las tareas que practican. No muestra que juegos así aumenten la inteligencia, y las mejoras en la atención diaria no están demostradas. Con diez a quince minutos, unos días por semana, basta. Dormir, moverse y estar al aire libre también ayuda.")}</p>
  ${rows ? `<table style="width:100%;font-size:12px;text-align:center"><tr><th>${P("Day", "Día")}</th><th>${P("Walk", "Paseo")}</th><th>${P("Focus", "Atención")}</th><th>${P("Song", "Canción")}</th><th>${P("Follow", "Seguir")}</th></tr>${rows}</table>` : `<p>${P("No walks yet.", "Aún no hay paseos.")}</p>`}
  <button type="button" class="pk-btn" id="lf-ok">${P("Back", "Volver")}</button>`);
  c.querySelector("#lf-ok").onclick = menu;
}
function menu() {
  clearThings(); st = null; hud.style.display = "none"; banner("");
  G.menu(startWalk, { en: "Walk with the little fox and light up the night.", es: "Camina con el zorrito e ilumina la noche." });
  const card = G.stage.querySelector(".pk-card"); if (card) { const b = document.createElement("button"); b.type = "button"; b.className = "lf-adult"; b.textContent = L("For grown-ups", "Para mayores"); b.onclick = grownUps; card.append(b); }
}
G.onLang = () => { if (st && !st.over) { banner(""); paintHud(); } else menu(); };
world.build(0, 0); S3.run((dt, t) => { if (!G.paused) update(dt, t); });
capsReady.finally(menu);
window.__lf = { get st() { return st; }, get skill() { return skill; }, startWalk, next, update, tapEcho, tapFly, aim: (v) => (aim = v), fox: () => foxX };
