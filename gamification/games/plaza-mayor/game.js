/* La Plaza Mayor: walk round the great square of Salamanca and talk to people. What you say in Spanish changes what happens:
   people smile and wave, lamps and balconies light up, confetti flies. Wrong for the hour or the person, and they are puzzled.
   Morning to night across four levels. For English speakers, Spanish from Spain or Latin America. No fail state. */
import { createGame } from "../../engine/pl-kit.js?v=9";
import { createMusic } from "../../engine/pl-music.js?v=4";
import { stage3d, buttons, keys } from "../../engine/pl-3d.js?v=1";
import { landscape } from "../../engine/pl-world.js?v=4";
import { createSpeaker, chooseVariant, variantChip, chosen, es, other, getVariant, onVariant } from "../../engine/es-kit.js?v=5";
import { PH, LEVELS, WHO, WEATHER, COUNTRIES } from "./lines.js?v=2";
import { plazaWorld } from "./world.js?v=2";
import { plazaLife } from "./life.js?v=1";
import { bake } from "../../engine/pl-bake.js?v=1";

const G = createGame({ id: "plaza-mayor", name: { en: "La Plaza Mayor", es: "La Plaza Mayor" }, levels: LEVELS.length, theme: { bg: "#c8823a", sig: "#ffd98a" }, only: "en" });
const music = createMusic(G, {}); addEventListener("pointerdown", () => music.start(), { once: true });
const sp = createSpeaker(G, music);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let myName = "", myFrom = ""; try { myName = localStorage.getItem("pl-es-name") || ""; myFrom = localStorage.getItem("pl-es-from") || ""; } catch {}
const HOMES = { England: "Inglaterra", "United States": "Estados Unidos", India: "India", China: "China", "New Zealand": "Nueva Zelanda", Australia: "Australia", Canada: "Canadá", "South Africa": "Sudáfrica", Nigeria: "Nigeria", Philippines: "Filipinas", Korea: "Corea", Japan: "Japón", Spain: "España", Mexico: "México" };
const fill = (s) => s.replace("{name}", myName || "Sam").replace("{from}", myFrom || "Inglaterra");
const T$ = (k) => fill(es(PH[k])), EN = (k) => PH[k].en.replace("{name}", myName || "Sam").replace("{from}", Object.keys(HOMES).find((h) => HOMES[h] === myFrom) || "England");

document.head.insertAdjacentHTML("beforeend", `<style>
.pm{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:system-ui}
.pm-goal{position:absolute;left:8px;right:8px;top:8px;margin:auto;max-width:560px;background:linear-gradient(165deg,rgba(38,31,66,.94),rgba(14,11,28,.95));border:1px solid #c99a3bcc;border-radius:20px;padding:9px 14px;color:#fbe7b0;font:600 14px/1.35 EsSans,system-ui;text-align:center;box-shadow:0 14px 34px #0008}
.pm-talk{position:absolute;left:6px;right:6px;bottom:6px;margin:auto;max-width:560px;max-height:74%;overflow:auto;background:linear-gradient(180deg,#fffaf0,#f4e6c6);color:#2e1c0c;border:1px solid #c99a3b;border-radius:24px;padding:13px;pointer-events:auto;box-shadow:0 20px 46px #000a,inset 0 0 0 4px #fff8;font-family:EsSans,system-ui}
.pm-head{display:flex;gap:8px;align-items:center}.pm-head div{flex:1}.pm-head small{font:800 11px system-ui;text-transform:uppercase;color:#8a4a22;display:block}.pm-head b{font:700 22px/1.2 EsSerif,Georgia,serif}
.pm-en{margin:4px 0 6px;font:600 13px system-ui;opacity:.8;min-height:17px}.pm-en button{border:0;background:none;text-decoration:underline;font:700 12px system-ui;color:#8a4a22;padding:2px 0;cursor:pointer}
.pm-q{font:800 12px system-ui;margin:4px 0;color:#8a4a22}
.pm-opt{display:flex;gap:6px;margin-top:6px}.pm-opt .pick{flex:1;min-height:48px;border-radius:16px;border:1px solid #c99a3b99;background:#fff;text-align:left;padding:7px 13px;font:700 16px EsSans,system-ui;color:#2e1c0c;cursor:pointer;box-shadow:0 4px 12px #5a3a1020}
.pm-opt .pick small{display:block;font:600 12px system-ui;opacity:.7}.pm-opt .pick.no{background:#ffe0d8}.pm-opt .pick.yes{background:#d8f4d0}
.pm-note{margin-top:6px;font:800 13px/1.35 system-ui;color:#8a2a1a}.pm-note.good{color:#1e6a2a}
.pm-diff{margin-top:6px;font:700 12px system-ui;background:#ffe9b8;border-radius:8px;padding:4px 8px}
.pm-phr{display:flex;gap:6px;align-items:center;margin:6px 0;text-align:left;background:#fff6e0;color:#3a2010;border-radius:12px;padding:6px 8px}.pm-phr div{flex:1;font:800 15px system-ui}.pm-phr small{display:block;font:600 12px system-ui;opacity:.75}
.pm-sel{width:100%;min-height:48px;font:800 16px system-ui;border-radius:12px;border:3px solid #ffd98a;text-align:center;margin:4px 0 10px}
.pm-conf{position:absolute;top:-12px;width:8px;height:12px;animation:pmfall 1.9s linear forwards}@keyframes pmfall{to{transform:translateY(110vh) rotate(720deg)}}
</style>`);
const UI = G.el("", "pm"); G.stage.append(UI);
const goal = G.el("", "pm-goal"), talk = G.el("", "pm-talk"); UI.append(goal, talk); goal.hidden = talk.hidden = true;

let S, T, W, life, land, me, folk = {}, arrow, ring, drops, st = null, live = false, lvl = 0, bars, target = null, yaw = 0, weather = null, holding = false;
const SKIES = { morning: [0x4f9ae6, 0xffe6c0, 0.8, 0.62, 0], afternoon: [0x3f8ae0, 0xfff0d0, 0.85, 0.65, 0], evening: [0x2c3478, 0xff9a6a, 0.65, 0.62, 0.8], night: [0x070b24, 0x2a2c60, 0.3, 0.55, 1], rain: [0x4a5668, 0x9aa4b4, 0.45, 0.8, 0.5], cold: [0x8aa8c8, 0xe8f0fa, 0.8, 0.95, 0.3], hot: [0x2a7ae0, 0xffd890, 1.45, 0.85, 0], sun: [0x3f92e6, 0xfff0c8, 1.25, 0.85, 0] };
function sky(name) { const [a, b, sun, hemi, glow] = SKIES[name]; land.setSky(a, b); S.sun.intensity = sun; S.hemi.intensity = hemi; W.setEvening(glow); }
function setWeather(w) {
  weather = w; sky(w || LEVELS[lvl].sky); drops.visible = w === "rain" || w === "cold";
  if (drops.visible) { drops.material.color.set(w === "cold" ? 0xffffff : 0x9ac0ff); drops.material.size = w === "cold" ? 0.28 : 0.14; drops.userData.v = w === "cold" ? 3 : 18; }
}
function confetti() { if (still) return; for (let i = 0; i < 46; i++) { const c = G.el("", "pm-conf"); c.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360},90%,60%);animation-delay:${Math.random() * 0.5}s`; UI.append(c); setTimeout(() => c.remove(), 2600); } }

/* ---------- level flow ---------- */
const visit = () => LEVELS[lvl].visits[st.v];
function showGoal() {
  if (!st || st.v >= LEVELS[lvl].visits.length) return (goal.hidden = true);
  const turn = visit().turns[st.t];
  goal.hidden = false;
  goal.textContent = st.flag ? "Walk to the flag of the country you heard. Touch the ground to walk." : `${st.v + 1} of ${LEVELS[lvl].visits.length}: go to ${WHO[visit().who].name} (golden arrow). Touch the ground to walk.`;
  return turn;
}
function start(i) {
  lvl = i; const lv = LEVELS[i];
  if (!myName) return askName(() => start(i));
  if (lv.country && !myFrom) return askFrom(() => start(i));
  st = { v: 0, t: 0, errors: 0, flag: null, cool: 0 }; live = false; talk.hidden = goal.hidden = true; target = null;
  me.position.set(0, 0, 8); me.rotation.y = Math.PI; yaw = 0; setWeather(null);
  Object.values(folk).forEach((f) => (f.visible = false)); lv.visits.forEach((v) => (folk[v.who].visible = true));
  Object.values(W.flags).forEach((f) => (f.g.visible = !!lv.country));
  teach();
}
/* phrases first: hear each one, then use them */
function teach() {
  const lv = LEVELS[lvl];
  const s = G.screen(`<h2>${lv.title}</h2><p>${lv.sub} Tap 🔊 and say each one out loud.</p><div id="pm-list"></div><button type="button" class="pk-btn">Into the square</button>`);
  const list = s.querySelector("#pm-list");
  lv.teach.forEach((k) => {
    const d = G.el(`<div>${T$(k)}<small>${EN(k)}${other(PH[k]) ? ` · ${other(PH[k]).where}: ${fill(other(PH[k]).text)}` : ""}</small></div>`, "pm-phr");
    for (const slow of [false, true]) { const b = document.createElement("button"); b.type = "button"; b.className = "es-say"; b.textContent = slow ? "🐢" : "🔊"; b.setAttribute("aria-label", (slow ? "Hear slowly: " : "Hear: ") + EN(k)); b.onclick = () => sp.say(T$(k), { key: k, slow }); d.append(b); }
    list.append(d);
  });
  s.querySelector(".pk-btn").onclick = () => { G.closeScreen(); G.sfx.play("click"); music.start(); live = true; bars.show(true); showGoal(); };
}
function askName(then) {
  const s = G.screen(`<h2>¿Cómo te llamas?</h2><p>What is your first name? People in the square will ask. It stays on this device.</p><input class="pm-sel" maxlength="12" autocomplete="off" aria-label="Your first name"><br><button type="button" class="pk-btn">OK</button>`);
  const inp = s.querySelector("input"), go = () => { const v = inp.value.replace(/[<>&"{}]/g, "").trim().slice(0, 12); if (!v) return inp.focus(); myName = v; try { localStorage.setItem("pl-es-name", v); } catch {} G.closeScreen(); then(); };
  s.querySelector("button").onclick = go; inp.addEventListener("keydown", (e) => e.key === "Enter" && go()); inp.focus();
}
function askFrom(then) {
  const s = G.screen(`<h2>¿De dónde eres?</h2><p>Where are you from? Pick your country.</p><select class="pm-sel" aria-label="Your country">${Object.keys(HOMES).map((h) => `<option value="${HOMES[h]}">${h}</option>`).join("")}</select><br><button type="button" class="pk-btn">OK</button>`);
  s.querySelector("button").onclick = () => { myFrom = s.querySelector("select").value; try { localStorage.setItem("pl-es-from", myFrom); } catch {} G.closeScreen(); then(); };
}

/* ---------- conversation ---------- */
function openTalk() {
  const v = visit(), who = WHO[v.who], turn = v.turns[st.t]; if (!turn) return;
  if (turn.flag) { st.flag = turn.flag; showGoal(); return say(who, `Soy de ${COUNTRIES[turn.flag]}.`, `I am from …  (listen for the country)`, [], true); }
  target = null; holding = false; goal.hidden = true; bars.show(false);
  if (turn.weather) return weatherTurn(who, turn);
  const keysSaid = [].concat(turn.say), line = keysSaid.map(T$).join(" "), english = keysSaid.map(EN).join(" ");
  const opts = turn.pick.map(([k, why], i) => ({ k, why, right: i === 0 })).sort(() => Math.random() - 0.5);
  say(who, line, english, opts, false, turn.fast);
}
function weatherTurn(who, turn) {
  setWeather(turn.weather);
  const right = WEATHER[turn.weather], wrong = Object.values(WEATHER).filter((k) => k !== right).sort(() => Math.random() - 0.5).slice(0, 2);
  const why = "Look up at the sky again.";
  say(who, es(PH.quetiempo), PH.quetiempo.en, [{ k: right, right: true }, ...wrong.map((k) => ({ k, why }))].sort(() => Math.random() - 0.5), false, false, true);
}
function say(who, line, english, opts, flagOnly, fast, peek) {
  talk.hidden = false; const teachingHint = lvl < 2;
  talk.style.maxHeight = peek ? "52%" : "74%";
  talk.innerHTML = `<div class="pm-head"><div><small>${who.name}</small><b>${fast ? "¡…" + line.replace(/\s/g, "") + "…!" : line}</b></div></div><div class="pm-en"></div>${opts.length ? '<div class="pm-q">What do you say?</div>' : ""}<div class="pm-opts"></div><div class="pm-note" role="status"></div>`;
  const head = talk.querySelector(".pm-head"), hear = (slow) => sp.say(line, { slow, female: who.female });
  for (const slow of [false, true]) { const b = document.createElement("button"); b.type = "button"; b.className = "es-say"; b.textContent = slow ? "🐢" : "🔊"; b.setAttribute("aria-label", slow ? "Hear it slowly" : "Hear it again"); b.onclick = () => hear(slow); head.append(b); }
  const enBox = talk.querySelector(".pm-en"), reveal = () => (enBox.textContent = english);
  if (fast) enBox.textContent = "(That was much too fast to follow.)"; else if (teachingHint || flagOnly) reveal(); else { const b = document.createElement("button"); b.type = "button"; b.textContent = "Show English"; b.onclick = reveal; enBox.append(b); }
  if (fast) sp.say(line, { female: who.female, pitch: 1.6 }); else hear(false);
  if (flagOnly) { const b = document.createElement("button"); b.type = "button"; b.className = "pk-btn"; b.textContent = "Go to the flag"; b.onclick = () => { talk.hidden = true; bars.show(true); showGoal(); }; talk.append(b); return; }
  const box = talk.querySelector(".pm-opts"), note = talk.querySelector(".pm-note");
  opts.forEach((o) => {
    const row = G.el("", "pm-opt"), pick = document.createElement("button"), hearB = document.createElement("button");
    pick.type = hearB.type = "button"; pick.className = "pick"; pick.innerHTML = `${T$(o.k)}${lvl === 0 ? `<small>${EN(o.k)}</small>` : ""}`; hearB.className = "es-say"; hearB.textContent = "🔊"; hearB.setAttribute("aria-label", "Hear this answer");
    hearB.onclick = () => sp.say(T$(o.k), { key: o.k });
    pick.onclick = () => {
      if (st.busy) return; sp.say(T$(o.k), { key: o.k });
      if (!o.right) { pick.classList.add("no"); pick.disabled = true; st.errors++; G.sfx.play("wrong"); note.className = "pm-note"; note.textContent = "¿Eh? " + o.why; return; }
      st.busy = true; pick.classList.add("yes"); G.sfx.play("correct"); note.className = "pm-note good"; note.textContent = `¡Eso es! ${EN(o.k)}`;
      if (other(PH[o.k])) { const d = G.el(`In ${other(PH[o.k]).where}: ${fill(other(PH[o.k]).text)}`, "pm-diff"); talk.append(d); }
      folk[visit().who].userData.wave = 2.5; setTimeout(advance, other(PH[o.k]) ? 2900 : 1900);
    };
    row.append(pick, hearB); box.append(row);
  });
}
function advance() {
  st.busy = false; const v = visit(); st.t++; st.flag = null;
  if (st.t < v.turns.length) return openTalk();
  confetti(); G.sfx.play("levelup"); talk.hidden = true; setWeather(null);
  folk[v.who].userData.wave = 3; st.v++; st.t = 0; st.cool = 1;
  if (st.v < LEVELS[lvl].visits.length) { bars.show(true); return showGoal(); }
  live = false; goal.hidden = true; bars.show(false);
  const stars = st.errors === 0 ? 3 : st.errors <= 3 ? 2 : 1;
  setTimeout(() => G.win(lvl, stars, ["You greeted the whole square. ¡Buenos días, Salamanca!", "You know who is tú and who is usted.", "You found every traveller's country by ear.", "You can ask for help, name the day and report the weather."][lvl], start), 1800);
}
function reachFlag(id) {
  if (id === st.flag) { G.sfx.play("correct"); G.toast(`¡Sí! ${COUNTRIES[id]}.`); sp.say(`Sí, ${COUNTRIES[id]}.`); confetti(); bars.show(true); advance(); }
  else { G.sfx.play("wrong"); st.errors++; st.cool = 1.6; G.toast(`That is ${COUNTRIES[id]}. Listen again.`); sp.say(`Soy de ${COUNTRIES[st.flag]}.`, { female: WHO[visit().who].female }); }
}

(async () => {
  S = await stage3d(G, { sky: 0xffe6c0, fov: 55, sun: 1.1, amb: 0.8, shadow: 30 }); if (!S) return; T = S.THREE;
  S.camera.far = 900; S.camera.updateProjectionMatrix();
  land = landscape(T, S.scene, "meadow", { travel: true, seed: 9 }); S.scene.fog.near = 90; S.scene.fog.far = 380;
  W = plazaWorld(S);
  for (const [id, w] of Object.entries(WHO)) { const f = W.person(w); f.position.set(w.at[0], 0, w.at[1]); const tag = S.label(w.name, { h: 0.6, color: "#3a2010", bg: "rgba(255,246,224,.95)" }); tag.position.y = 3.9; f.add(tag); if (w.stall) { S.box(2.6, 1, 1, 0x8a5a30, 0, 0.5, -1.4, f); for (let k = 0; k < 14; k++) S.ball(0.18, [0xe0343c, 0xffd23f, 0xf080b0, 0xffffff][k % 4], -1.1 + (k % 7) * 0.37, 1.2 + Math.floor(k / 7) * 0.2, -1.4, f); } S.scene.add(f); folk[id] = f; bake(T, f); }
  me = W.person({ skin: 0xd99a70, top: 0xd42a3a, legs: 0x1e2a4a, hair: 0x2a140a, h: 1.04 }); S.box(0.62, 0.7, 0.34, 0xf2b02a, 0, 1.6, -0.5, me); S.scene.add(me); me.position.set(0, 0, 8); bake(T, me);
  life = plazaLife(S, W, still);
  arrow = new T.Mesh(new T.ConeGeometry(0.55, 1.1, 4), new T.MeshBasicMaterial({ color: 0xffd23f })); arrow.rotation.x = Math.PI; S.scene.add(arrow);
  ring = new T.Mesh(new T.RingGeometry(0.5, 0.75, 28), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.visible = false; S.scene.add(ring);
  { const n = 1400, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(Math.random() - 0.5) * 50, Math.random() * 18, (Math.random() - 0.5) * 50], i * 3); const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(p, 3)); drops = new T.Points(geo, new T.PointsMaterial({ color: 0x9ac0ff, size: 0.14, transparent: true, opacity: 0.85 })); drops.visible = false; drops.userData.v = 18; S.scene.add(drops); }

  bars = buttons(G, [{ id: "tl", label: "⟲", aria: "Turn the view left", hold: true, alt: true }, { id: "go", label: "Walk ▲", hold: true }, { id: "tr", label: "⟳", aria: "Turn the view right", hold: true, alt: true }]);
  bars.show(false);
  const down = keys({});
  /* touch the ground: hold to walk towards your finger, slide to steer */
  const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3();
  const aim = (e) => { const r = S.el.getBoundingClientRect(); ray.setFromCamera({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 }, S.camera); if (ray.ray.intersectPlane(plane, hit)) target = hit.clone().clampScalar(-22, 22).setY(0); };
  S.el.addEventListener("pointerdown", (e) => { if (!live || !talk.hidden) return; holding = true; S.el.setPointerCapture(e.pointerId); aim(e); });
  S.el.addEventListener("pointermove", (e) => holding && aim(e));
  ["pointerup", "pointercancel"].forEach((n) => S.el.addEventListener(n, () => (holding = false)));
  onVariant(() => { if (live && !talk.hidden && !st.busy) openTalk(); });

  const cam = new T.Vector3(), look = new T.Vector3(); let first = true;
  S.run((dt, t) => {
    let walking = false;
    if (live && !G.paused && talk.hidden) {
      const turn = (bars.held.tl || down.ArrowLeft || down.a ? 1 : 0) - (bars.held.tr || down.ArrowRight || down.d ? 1 : 0); yaw += turn * dt * 1.9;
      const fwd = bars.held.go || down.ArrowUp || down.w ? 1 : down.ArrowDown || down.s ? -0.6 : 0;
      let dx = 0, dz = 0;
      if (fwd) { dx = -Math.sin(yaw) * fwd; dz = -Math.cos(yaw) * fwd; target = null; }
      else if (target) { const vx = target.x - me.position.x, vz = target.z - me.position.z, d = Math.hypot(vx, vz); if (d > 0.4) { dx = vx / d; dz = vz / d; } else target = null; }
      if (dx || dz) {
        walking = true; me.position.x = Math.max(-22, Math.min(22, me.position.x + dx * 7 * dt)); me.position.z = Math.max(-22, Math.min(22, me.position.z + dz * 7 * dt)); life.push(me.position);
        const want = Math.atan2(dx, dz); let d = want - me.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); me.rotation.y += d * Math.min(1, dt * 12);
        /* the camera swings gently round behind a long walk */
        if (holding && !turn) { let c = want + Math.PI - yaw; c = Math.atan2(Math.sin(c), Math.cos(c)); if (Math.abs(c) < 2.4) yaw += c * dt * 0.7; }
      }
      st.cool = Math.max(0, st.cool - dt);
      const near = (p, r) => Math.hypot(me.position.x - p.x, me.position.z - p.z) < r;
      if (!st.cool) {
        if (st.flag) { for (const [id, f] of Object.entries(W.flags)) if (f.g.visible && near(f.g.position, 2.2)) { reachFlag(id); break; } }
        else if (st.v < LEVELS[lvl].visits.length && near(folk[visit().who].position, 3.2)) { G.sfx.play("pickup"); me.rotation.y = Math.atan2(folk[visit().who].position.x - me.position.x, folk[visit().who].position.z - me.position.z); openTalk(); }
      }
    }
    me.userData.pose(t, walking, false);
    for (const [id, f] of Object.entries(folk)) { if (!f.visible) continue; f.userData.wave = Math.max(0, (f.userData.wave || 0) - dt); f.userData.pose(t + id.length, false, f.userData.wave > 0); const want = Math.atan2(me.position.x - f.position.x, me.position.z - f.position.z); let d = want - f.rotation.y; f.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 3); }
    const goalAt = live && st && !st.flag && st.v < LEVELS[lvl].visits.length ? folk[visit().who].position : null;
    arrow.visible = !!goalAt; if (goalAt) { arrow.position.set(goalAt.x, 5 + Math.sin(t * 4) * 0.3, goalAt.z); arrow.rotation.y = t * 2; }
    ring.visible = !!target; if (target) { ring.position.set(target.x, 0.08, target.z); ring.scale.setScalar(1 + Math.sin(t * 8) * 0.12); }
    if (drops.visible) { const p = drops.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.array[i * 3 + 1] - drops.userData.v * dt; if (y < 0) y += 18; p.array[i * 3 + 1] = y; } p.needsUpdate = true; }
    W.tick(t, dt); land.tick(t); life.tick(t, dt, live ? me.position : null);
    /* walk up to a stall or a terrace and hear what it sells */
    if (live && !G.paused && talk.hidden && walking) for (const s of life.spots) if (Math.hypot(me.position.x - s.x, me.position.z - s.z) < 4 && t - (s.at ?? -99) > 25) { s.at = t; G.toast(`${s.icon} ${s.es} · ${s.en}`, 3000); sp.say(s.es); break; }
    /* behind the player; during a conversation, closer and facing the person */
    if (live && !talk.hidden && !weather && st.v < LEVELS[lvl].visits.length) {
      const f = folk[visit().who].position, ax = me.position.x - f.x, az = me.position.z - f.z, d = Math.hypot(ax, az) || 1, ux = ax / d, uz = az / d;
      cam.set(f.x + ux * 7.5 + uz * 5, 4.6, f.z + uz * 7.5 - ux * 5); look.set(f.x, S.aspect < 1 ? -0.4 : 1.6, f.z);
    } else if (!live) { const a = still ? 0.4 : t * 0.07; cam.set(Math.sin(a) * 19, 10, Math.cos(a) * 19); look.set(0, 5, 0); }
    else { cam.set(me.position.x + Math.sin(yaw) * 8.5, 5, me.position.z + Math.cos(yaw) * 8.5); look.set(me.position.x - Math.sin(yaw) * 5, weather ? 7 : 2.2, me.position.z - Math.cos(yaw) * 5); }
    cam.x = Math.max(-24, Math.min(24, cam.x)); cam.z = Math.max(-24, Math.min(24, cam.z));
    const k = first ? 1 : Math.min(1, dt * 4); first = false;
    S.camera.position.lerp(cam, k); (S.lookAtNow = S.lookAtNow || look.clone()).lerp(look, k); S.camera.lookAt(S.lookAtNow);
  });

  window.__pl = () => ({ st, me, folk, flags: W.flags });
  sky("morning");
  const menu = () => G.menu(start, { en: "Meet the people of Salamanca's great square and talk to them in Spanish." });
  variantChip(G, sp).style.cssText = "bottom:auto;top:128px";
  if (chosen()) menu(); else chooseVariant(G, sp, menu);
})();
