/* La ciclovía: ride to school through Bogotá. Steer to catch what your timetable needs, hand things to the friend
   the verb names, ring the bell when the clock says the time you heard, and answer what time your classes are. */
import { createGame } from "../../engine/pl-kit.js?v=9";
import { createMusic } from "../../engine/pl-music.js?v=9";
import { stage3d } from "../../engine/pl-3d.js?v=1";
import { createSpeaker, chooseVariant, variantChip, chosen, getVariant, onVariant } from "../../engine/es-kit.js?v=6";
import { glow } from "../../engine/pl-detail.js?v=2";
import { unbox } from "../../engine/pl-mystery.js";
import { LEVELS, THINGS, SUBJECTS, WHO, MINUTES, SAYS, thing, need, thatIs, has, ringLine, askTime, itIs, atTime, clockText, tx } from "./words.js?v=1";
import { kit, city, model } from "./world.js?v=2";

const G = createGame({ id: "la-ciclovia", name: { en: "La ciclovía", es: "La ciclovía" }, levels: LEVELS.length, theme: { bg: "#123a2a", sig: "#ffd23f" }, only: "en" });
const music = createMusic(G, {}); addEventListener("pointerdown", () => music.start(), { once: true });
const sp = createSpeaker(G, music);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

document.head.insertAdjacentHTML("beforeend", `<style>
.ci{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:EsSans,system-ui;overflow:hidden}
.ci-goal{position:absolute;left:8px;right:8px;top:8px;margin:auto;max-width:560px;background:linear-gradient(165deg,rgba(18,70,52,.95),rgba(6,28,24,.96));border:1px solid #c99a3bcc;border-radius:18px;padding:8px 12px;color:#fbe7b0;font:700 17px/1.3 EsSerif,Georgia,serif;text-align:center;box-shadow:0 14px 34px #0007;display:flex;gap:8px;align-items:center}
.ci-goal>div{flex:1}.ci-goal small{display:block;font:600 12px system-ui;color:#c8e8d8}.ci-goal .es-say{pointer-events:auto;min-width:40px;min-height:40px}
.ci-score{position:absolute;left:10px;top:108px;background:rgba(8,40,30,.85);border:1px solid #c99a3b99;border-radius:999px;color:#ffe08a;font:800 14px system-ui;padding:6px 12px}
.ci-box{position:absolute;left:6px;right:6px;bottom:6px;margin:auto;max-width:560px;background:linear-gradient(165deg,rgba(14,62,48,.95),rgba(4,20,18,.97));color:#eefaf4;border:1px solid #c99a3bcc;border-radius:22px;padding:8px;pointer-events:auto;box-shadow:0 20px 46px #000a}
.ci-row{display:flex;gap:6px;margin-top:6px;justify-content:center;flex-wrap:wrap}.ci-row:first-child{margin-top:0}
.ci-row button{min-height:46px;min-width:48px;border-radius:14px;border:1px solid #c99a3baa;background:linear-gradient(180deg,#1f6a52,#0e3428);color:#f8eec0;font:800 17px EsSerif,Georgia,serif;padding:2px 10px;cursor:pointer;box-shadow:0 6px 14px #0007}
.ci-row button.on{background:linear-gradient(180deg,#fbe7b0,#c99a3b);color:#2a1a06}
.ci-row button.go{flex:1;max-width:300px;background:linear-gradient(180deg,#ff8a4a,#d8401e);color:#fff;border-color:#ffd8c0;font-size:22px;min-height:54px}
.ci-row button:active{transform:scale(.93)}
.ci-line{text-align:center;font:700 19px/1.25 EsSerif,Georgia,serif;color:#fff;min-height:24px}
.ci-note{text-align:center;font:800 13px/1.35 system-ui;color:#ffd0a0;margin-top:4px}
.ci-clock{text-align:center;font:900 44px/1 system-ui;color:#ffe08a;letter-spacing:2px;text-shadow:0 0 18px #ffb82e88}
.ci-table{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;font:800 13px system-ui}.ci-table span{background:#ffffff18;border-radius:10px;padding:3px 8px}.ci-table span.now{background:#ffe08a;color:#2a1a06}
.ci-tag{position:absolute;transform:translate(-50%,-100%);font:800 11px system-ui;color:#fff;background:rgba(6,34,26,.82);border:1px solid #c99a3b88;border-radius:999px;padding:4px 9px;white-space:nowrap}
button.ci-tag{pointer-events:auto;min-height:44px;font-size:13px;cursor:pointer;background:linear-gradient(180deg,#fbe7b0,#e0b040);color:#2a1a06}
.ci-big{position:absolute;left:8px;right:8px;top:26%;text-align:center;font:900 clamp(32px,9vw,62px)/1.1 EsSerif,Georgia,serif;color:#fff;text-shadow:0 4px 0 #0a6a48,0 0 30px #ffb82e,0 8px 26px #000a;animation:cipop .45s cubic-bezier(.2,1.6,.4,1)}@keyframes cipop{from{transform:scale(.3);opacity:0}}
.ci-big small{display:block;font:700 .42em EsSans,system-ui;text-shadow:0 2px 6px #000}
.ci-conf{position:absolute;top:-14px;width:9px;height:13px;animation:cifall 2.2s linear forwards}@keyframes cifall{to{transform:translateY(110vh) rotate(760deg)}}
@media(min-aspect-ratio:11/10){.ci-box{left:auto;right:8px;margin:0;width:340px}}</style>`);

const UI = G.el("", "ci"); G.stage.append(UI);
const goal = G.el("", "ci-goal"), score = G.el("", "ci-score"), box = G.el("", "ci-box"); UI.append(goal, score, box);
goal.hidden = score.hidden = box.hidden = true;
const button = (parent, html, cls, fn, label) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = html; if (cls) b.className = cls; if (label) b.setAttribute("aria-label", label); b.onclick = (e) => { e.stopPropagation(); fn(); }; parent.append(b); return b; };
const tags = Object.fromEntries(Object.keys(WHO).map((k) => { const b = button(UI, WHO[k].name, "ci-tag", () => give(k)); b.hidden = true; return [k, b]; }));
const big = (text, small = "") => { UI.querySelectorAll(".ci-big").forEach((e) => e.remove()); const d = G.el(`${text}${small ? `<small>${small}</small>` : ""}`, "ci-big"); UI.append(d); setTimeout(() => d.remove(), 1600); };
function confetti(n = 40) { if (still) return; for (let i = 0; i < n; i++) { const c = G.el("", "ci-conf"); c.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360},90%,62%);animation-delay:${Math.random() * 0.6}s`; UI.append(c); setTimeout(() => c.remove(), 3000); } }

let S, T, K, W, st = null, lvl = 0, phase = "menu", phaseT = 0, timers = [];
let bikeX = 0, aimX = 0, road = [], spawnIn = 0, held = null, flying = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const level = () => LEVELS[lvl];
const task = () => st.tasks[st.n];
const V = () => getVariant();
const row = () => { const r = G.el("", "ci-row"); box.append(r); return r; };
const line = () => { const t = task(); return t.type === "need" ? need(t.item, V()) : t.type === "pack" ? has(t.who, t.s) : t.type === "ring" ? ringLine(t.s, t.t) : askTime(t.s); };
const say = (slow) => sp.say(line(), { slow, female: task().type === "ask" });
const english = () => { const t = task(); if (t.type === "need") return `I need ${THINGS[t.item].en}.`; if (t.type === "pack") return `${WHO[t.who].en} ${SUBJECTS[t.s].en}.`; if (t.type === "ring") return `I have ${SUBJECTS[t.s].en} at ${clockText(t.t)}.`; return `What time do you have ${SUBJECTS[t.s].en}?`; };
/* what still has to be caught on the road */
const wanted = () => { const t = task(); const all = t.type === "need" ? [t.item] : t.type === "pack" ? SUBJECTS[t.s].needs : []; return all.filter((k) => !st.got.includes(k)); };
const riding = () => phase === "call" && (task().type === "need" || task().type === "pack") && !held;

function paintGoal() {
  const t = task(), L = level(); goal.hidden = false; goal.innerHTML = "";
  const d = G.el("", ""); goal.append(d);
  const hint = t.type === "need" ? (st.n < 2 && lvl === 0 ? "Drag left and right to catch it" : "Catch it") : t.type === "pack" ? (L.friends ? "Catch the things, then tap whose bag" : "Catch what this class needs") : t.type === "ring" ? "Ring the bell when the clock shows that time" : "Answer her from your timetable";
  const help = L.ear ? "" : lvl < 2 || st.errs > 0 ? english() : "";
  d.innerHTML = `${L.ear && !st.errs ? "🎧 Listen" : line()}<small>${help ? help + " · " : ""}${hint}</small>`;
  button(goal, "🔊", "es-say", () => say(false), "Hear it"); button(goal, "🐢", "es-say", () => say(true), "Hear it slowly");
}
function card() {
  const t = task(); box.innerHTML = ""; box.hidden = false;
  if (t.type === "need" || t.type === "pack") {
    const total = t.type === "need" ? 1 : SUBJECTS[t.s].needs.length;
    box.append(G.el(held ? "Whose backpack? Tap a rider." : `🎒 ${st.got.map((k) => thing(k, V())).join(" · ") || "…"}   ${st.got.length}/${total}`, "ci-line"));
    if (held) { const r = row(); Object.entries(WHO).forEach(([k, w]) => button(r, w.name, "", () => give(k))); }
    else { const r = row(); button(r, "◀", "", () => nudge(-1.7), "Steer left"); button(r, "▶", "", () => nudge(1.7), "Steer right"); }
  } else if (t.type === "ring") {
    box.append(G.el(clockText(st.clock), "ci-clock")); st.clockEl = box.lastChild; button(row(), "🔔 Ring", "go", ring);
  } else {
    const day = G.el("", "ci-table"); box.append(day);
    st.day.forEach(([s, at]) => day.insertAdjacentHTML("beforeend", `<span class="${s === t.s && lvl === 4 && st.errs > 0 ? "now" : ""}">${SUBJECTS[s].icon} ${SUBJECTS[s].es} ${clockText(at)}</span>`));
    box.append(G.el(`Tengo ${SUBJECTS[t.s].es} a ${st.hour === 1 ? "la" : "las"} ${st.hour ? HOUR(st.hour) : "__"} ${st.min === null ? "____" : MINUTES[st.min]}`, "ci-line"));
    const h = row(); [8, 9, 10, 11, 12].forEach((n) => button(h, HOUR(n), st.hour === n ? "on" : "", () => { st.hour = n; G.sfx.play("tick"); card(); }));
    const m = row(); [0, 15, 30, 45].forEach((n) => button(m, MINUTES[n], st.min === n ? "on" : "", () => { st.min = n; G.sfx.play("tick"); card(); }));
    button(row(), "Decir · Say it", "go", answer);
  }
  if (st.note) box.append(G.el(st.note, "ci-note"));
}
const HOUR = (n) => ({ 1: "una", 7: "siete", 8: "ocho", 9: "nueve", 10: "diez", 11: "once", 12: "doce" })[n];
const nudge = (d) => { aimX = Math.max(-2.9, Math.min(2.9, aimX + d)); };

/* ---------- the road ---------- */
function clearRoad() { road.forEach((o) => S.scene.remove(o.g)); road = []; flying.forEach((f) => S.scene.remove(f.g)); flying = []; if (held) { S.scene.remove(held.g); held = null; } }
function spawn() {
  const want = wanted(); if (!want.length) return;
  const onRoad = road.some((o) => want.includes(o.key) && o.g.position.z < -6);
  const others = Object.keys(THINGS).filter((k) => !want.includes(k));
  const key = !onRoad && Math.random() < 0.75 ? want[(Math.random() * want.length) | 0] : others[(Math.random() * others.length) | 0];
  const g = new T.Group(); g.add(model(T, K, key), glow(T, 0xfff2b0, 2.6, 0.28)); g.scale.setScalar(1.45);
  st.side = (st.side + 1 + ((Math.random() * 2) | 0)) % 3; g.position.set((st.side - 1) * 2.1 + (Math.random() - 0.5) * 0.9, 1.3, -38); S.scene.add(g); road.push({ key, g });
}
function catchThing(o) {
  const t = task();
  if (!wanted().includes(o.key)) {
    st.errs++; st.errors++; G.sfx.play("wrong"); st.nod = performance.now() + 900; sp.say(thatIs(o.key, V()));
    st.note = `${thatIs(o.key, V())} (${THINGS[o.key].en})`; flying.push({ g: o.g, a: 0, off: true }); paintGoal(); card(); return;
  }
  G.sfx.play("pickup"); st.note = ""; big(thing(o.key, V()), THINGS[o.key].en);
  sp.say(thatIs(o.key, V()));
  if (level().friends && t.type === "pack") { held = { g: o.g, key: o.key }; card(); return; }
  st.got.push(o.key); flying.push({ g: o.g, a: 0, to: "yo" }); card();
  if (!wanted().length) done();
}
function give(who) {
  if (phase !== "call" || !held) return;
  const t = task();
  if (who !== t.who) { st.errs++; st.errors++; G.sfx.play("wrong"); st.nodWho = who; st.nod = performance.now() + 1100; st.note = `${has(t.who, t.s)} Listen to the verb.`; say(); paintGoal(); card(); return; }
  G.sfx.play("pickup"); st.note = ""; st.got.push(held.key); flying.push({ g: held.g, a: 0, to: who }); held = null; card();
  if (!wanted().length) done();
}
function ring() {
  if (phase !== "call") return;
  const t = task();
  if (st.clock === t.t) { G.sfx.play("levelup"); sp.say(itIs(t.t)); big("🔔", itIs(t.t)); done(); return; }
  st.errs++; st.errors++; G.sfx.play("wrong"); sp.say(itIs(st.clock)); st.note = `${itIs(st.clock)} You want ${atTime(t.t)}.`; paintGoal(); card();
}
function answer() {
  if (phase !== "call") return;
  const t = task();
  if (!st.hour || st.min === null) { st.note = "Choose the hour and the minutes."; card(); return; }
  const said = st.hour * 60 + st.min - (st.min === 45 ? 60 : 0);
  if (said === t.t) { G.sfx.play("levelup"); sp.say(ringLine(t.s, t.t)); done(); return; }
  st.errs++; st.errors++; G.sfx.play("wrong");
  st.note = st.min === 45 ? "“Menos cuarto” is a quarter before the hour you say." : `You said ${clockText(said < 420 ? said + 720 : said)}. Find ${SUBJECTS[t.s].es} on your timetable.`;
  paintGoal(); card();
}
function done() {
  phase = "good"; road.forEach((o) => flying.push({ g: o.g, a: 0, off: true })); road = [];
  later(() => { big(tx(SAYS.genial, V())); sp.say(tx(SAYS.genial, V())); confetti(); }, 1300);
  later(next, 2900);
}
const paintScore = () => { score.hidden = false; score.textContent = `🚲 ${st.n}/${st.tasks.length}`; };
function begin() {
  const t = task(); clearRoad(); Object.assign(st, { got: [], note: "", errs: 0, hour: 0, min: null, nod: 0, nodWho: "", tickIn: 2 }); phase = "call"; spawnIn = 0.4; paintScore();
  if (t.type === "ring") st.clock = t.t - 45;
  if (t.type === "ask") { const others = Object.keys(SUBJECTS).filter((k) => k !== t.s).sort(() => Math.random() - 0.5).slice(0, 2); st.day = [[t.s, t.t], [others[0], t.t === 600 ? 660 : 600], [others[1], 750]].sort((a, b) => a[1] - b[1]); }
  paintGoal(); card(); later(() => phase === "call" && say(), 500);
}
function next() { st.n++; if (st.n < st.tasks.length) begin(); else arrive(); }
function arrive() {
  phase = "arrive"; phaseT = 0; clearRoad(); box.hidden = score.hidden = true; goal.hidden = true; W.school.visible = true; W.school.position.z = -60; confetti(100); G.sfx.play("levelup"); big(tx(SAYS.llegamos, V())); sp.say(SAYS.llegamos.es);
}
function finish() {
  phase = "done"; goal.hidden = true;
  const stars = st.errors <= 1 ? 3 : st.errors <= 5 ? 2 : 1;
  const msg = ["Your backpack speaks Spanish.", "Every class has what it needs.", "You are never late.", "Tengo, tienes, tiene: all delivered.", "You can tell anyone your timetable.", "A whole school day, by ear."][lvl];
  unbox(G, T, () => G.win(lvl, stars, msg, start));
}
function start(i) {
  lvl = i; timers.forEach(clearTimeout); timers = []; UI.querySelectorAll(".ci-big,.ci-conf").forEach((e) => e.remove());
  st = { n: 0, errors: 0, tasks: LEVELS[i].tasks, got: [], side: 0 }; clearRoad(); W.school.visible = false; box.hidden = score.hidden = goal.hidden = true; phase = "card";
  const s = G.screen(`<h2>${LEVELS[i].title}</h2><p>${LEVELS[i].sub}</p><button type="button" class="pk-btn">▶ Play</button>`);
  s.querySelector("button").onclick = () => { G.closeScreen(); G.sfx.play("click"); music.start(); begin(); };
}

(async () => {
  S = await stage3d(G, { sky: 0x8fd0f0, fov: 52, sun: 1.25, amb: 0.75, shadow: 18 }); if (!S) return; T = S.THREE; K = kit(T);
  S.camera.far = 400; S.camera.updateProjectionMatrix(); S.sun.color.set(0xfff0d0); S.hemi.color.set(0xcfe8ff); S.hemi.groundColor.set(0x708050);
  S.scene.fog = new T.Fog(0x9fd8f0, 45, 140);
  W = city(S, K); S.sun.position.set(-10, 18, 8);
  /* drag anywhere on the street to steer */
  let drag = null;
  S.el.addEventListener("pointerdown", (e) => { if (G.paused) return; if (phase === "arrive" && phaseT > 2) return finish(); drag = { x: e.clientX, from: aimX }; S.el.setPointerCapture?.(e.pointerId); });
  S.el.addEventListener("pointermove", (e) => { if (drag) aimX = Math.max(-2.9, Math.min(2.9, drag.from + (e.clientX - drag.x) / S.w * 10)); });
  S.el.addEventListener("pointerup", () => (drag = null)); S.el.addEventListener("pointercancel", () => (drag = null));
  addEventListener("keydown", (e) => { if (G.paused || phase !== "call") return; if (e.key === "ArrowLeft") nudge(-0.8); else if (e.key === "ArrowRight") nudge(0.8); else if (e.key === " " && task().type === "ring") { e.preventDefault(); ring(); } });
  onVariant(() => { if (phase === "call") { paintGoal(); card(); } });

  const v3 = new T.Vector3(), camP = new T.Vector3(); let first = true, dist = 0;
  S.run((dt, t) => {
    const run = !G.paused; if (run) phaseT += dt; else dt = 0;
    const speed = phase === "arrive" ? Math.max(0, 11 - phaseT * 2.4) : phase === "done" ? 0 : still ? 6 : 10;
    dist += speed * dt; W.tick(speed * dt, t, dt);
    bikeX += (aimX - bikeX) * Math.min(1, dt * 7);
    W.riders.yo.position.x = bikeX; W.riders.yo.rotation.z = still ? 0 : (aimX - bikeX) * -0.12;
    const sad = !!st && st.nod > performance.now();
    for (const [k, r] of Object.entries(W.riders)) r.userData.tick(dist / 2 + k.length, speed ? 2 : 0, sad && (st.nodWho || "yo") === k);
    if (run && st && phase === "call") {
      const tk = task();
      if (tk.type === "ring") { st.tickIn -= dt; if (st.tickIn <= 0) { st.tickIn = 1.9; st.clock = st.clock >= tk.t + 30 ? tk.t - 45 : st.clock + 15; if (st.clockEl) st.clockEl.textContent = clockText(st.clock); G.sfx.play("tick"); } }
      if (riding()) { spawnIn -= dt; if (spawnIn <= 0) { spawnIn = still ? 1.5 : 0.95; spawn(); } }
    }
    for (let i = road.length - 1; i >= 0; i--) {
      const o = road[i]; if (!o) continue; o.g.position.z += speed * dt; o.g.rotation.y = Math.sin(t * 2 + i) * 0.5; o.g.position.y = 1.3 + (still ? 0 : Math.sin(t * 3 + i) * 0.12);
      if (riding() && run && Math.abs(o.g.position.z) < 0.7 && Math.abs(o.g.position.x - bikeX) < 0.95) { road.splice(i, 1); catchThing(o); }
      else if (o.g.position.z > 9) { S.scene.remove(o.g); road.splice(i, 1); }
    }
    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i]; f.a += dt * 2;
      if (f.off) { f.g.position.y += dt * 8; f.g.position.x += dt * (f.g.position.x < bikeX ? -8 : 8); f.g.rotation.z += dt * 9; }
      else { const r = W.riders[f.to].position; v3.set(r.x, 1.9, r.z + 0.6); f.g.position.lerp(v3, Math.min(1, dt * 7)); f.g.scale.setScalar(Math.max(0.1, 1.45 - f.a * 1.35)); }
      if (f.a >= 1) { S.scene.remove(f.g); flying.splice(i, 1); }
    }
    if (held) { v3.set(bikeX, 3.7, 0); held.g.position.lerp(v3, Math.min(1, dt * 8)); held.g.rotation.y = t * 2; }
    if (phase === "arrive") { W.school.position.z += (-9 - W.school.position.z) * Math.min(1, dt * 0.9); if (phaseT > 2 && !goal.textContent.startsWith("Tap")) { goal.hidden = false; goal.textContent = "Tap to go on."; } if (phaseT > 9) finish(); }
    const side = !box.hidden && S.aspect > 1.1 ? box.offsetWidth + 8 : 0, uiH = !box.hidden && !side ? box.offsetHeight + 8 : 0;
    const menu = phase === "menu" || phase === "card";
    camP.set(bikeX * 0.45 + (menu && !still ? Math.sin(t * 0.15) * 3 : 0), 5.4, 8.6);
    if (first) S.camera.position.copy(camP); else S.camera.position.lerp(camP, Math.min(1, dt * 3)); first = false;
    S.camera.lookAt(bikeX * 0.3, 1.5, -7);
    S.camera.setViewOffset(S.w, S.h, side / 2, menu ? 0 : uiH * 0.42, S.w, S.h); S.camera.updateMatrixWorld();
    const show = !!st && level().friends && phase === "call" && (task().type === "pack");
    for (const [k, el] of Object.entries(tags)) { el.hidden = !show; if (!show) continue; const p = W.riders[k].position; v3.set(p.x, 3.1, p.z).project(S.camera); el.style.left = (v3.x * 0.5 + 0.5) * S.w + "px"; el.style.top = (-v3.y * 0.5 + 0.5) * S.h + "px"; }
  });

  window.__pl = () => ({ st, phase, lvl, W, S, road, held, go: (i) => { G.closeScreen(); start(i); }, ring, answer, give, finish,
    solve: () => { const t = task(); if (t.type === "ring") { st.clock = t.t; ring(); } else if (t.type === "ask") { st.hour = Math.floor(t.t / 60) + (t.t % 60 === 45 ? 1 : 0); st.min = t.t % 60; answer(); } else { const want = wanted(); for (const key of want) { const g = new T.Group(); g.add(model(T, K, key)); g.position.set(bikeX, 1.3, 0); S.scene.add(g); catchThing({ key, g }); if (held) give(t.who); } } } });
  const menu = () => { phase = "menu"; goal.hidden = box.hidden = score.hidden = true; G.menu(start, { en: "Ride to school through Bogotá and pack your day in Spanish." }); };
  variantChip(G, sp).style.cssText = "bottom:auto;top:102px;right:8px";
  if (chosen()) menu(); else chooseVariant(G, sp, menu);
})();
