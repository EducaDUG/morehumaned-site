/* La torre del reloj: you keep the great clock of a square in San Juan. Somebody asks for an hour; you turn the giant
   hands and ring the bell, and the square obeys the clock. Turn the calendar and the season changes around you. */
import { createGame } from "../../engine/pl-kit.js?v=9";
import { createMusic } from "../../engine/pl-music.js?v=6";
import { stage3d } from "../../engine/pl-3d.js?v=1";
import { createSpeaker, chooseVariant, variantChip, chosen, getVariant, onVariant } from "../../engine/es-kit.js?v=6";
import { softShadows, glow } from "../../engine/pl-detail.js?v=2";
import { unbox } from "../../engine/pl-mystery.js";
import { LEVELS, SAYS, MONTHS, MONTHS_EN, DAYS_IN, SEASONS, PART, season, part, timeText, timeEn, dayText, cap, tx } from "./words.js?v=1";
import { kit, plaza, FACE } from "./world.js?v=3";

const G = createGame({ id: "la-torre-del-reloj", name: { en: "La torre del reloj", es: "La torre del reloj" }, levels: LEVELS.length, theme: { bg: "#2a1a5e", sig: "#ffd23f" }, only: "en" });
const music = createMusic(G, {}); addEventListener("pointerdown", () => music.start(), { once: true });
const sp = createSpeaker(G, music);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

document.head.insertAdjacentHTML("beforeend", `<style>
.tr{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:EsSans,system-ui;overflow:hidden}
.tr-goal{position:absolute;left:8px;right:8px;top:8px;margin:auto;max-width:560px;background:linear-gradient(165deg,rgba(38,31,66,.94),rgba(14,11,28,.95));border:1px solid #c99a3bcc;border-radius:18px;padding:8px 14px;color:#fbe7b0;font:600 14px/1.35 EsSans,system-ui;text-align:center;box-shadow:0 14px 34px #0008}
.tr-score{position:absolute;left:10px;top:70px;background:rgba(20,14,34,.82);border:1px solid #c99a3b99;border-radius:999px;color:#ffe08a;font:800 14px system-ui;padding:6px 12px}
.tr-box{position:absolute;left:6px;right:6px;bottom:6px;margin:auto;max-width:560px;max-height:52%;overflow:auto;background:linear-gradient(165deg,rgba(40,32,72,.95),rgba(12,10,28,.97));color:#f4eefc;border:1px solid #c99a3bcc;border-radius:22px;padding:10px;pointer-events:auto;box-shadow:0 20px 46px #000a,inset 0 1px 0 #ffffff24}
.tr-top{display:flex;gap:8px;align-items:center}.tr-top>div{flex:1;min-width:0}.tr-top small{display:block;font:800 10px system-ui;letter-spacing:.14em;text-transform:uppercase;color:#d9b660}.tr-top b{display:block;font:700 18px/1.2 EsSerif,Georgia,serif;color:#fbe7b0}.tr-top i{display:block;font:600 12px system-ui;opacity:.75;font-style:normal}
.tr-link{border:0;background:none;text-decoration:underline;font:700 12px system-ui;color:#e9c46a;padding:4px 0;margin-right:12px;cursor:pointer}
.tr-mine{margin-top:6px;text-align:center;font:700 19px/1.25 EsSerif,Georgia,serif;color:#fff}.tr-mine small{display:block;font:600 11px system-ui;color:#b8aee0}
.tr-row{display:flex;gap:7px;margin-top:8px;justify-content:center;align-items:center;flex-wrap:wrap}
.tr-row button{min-height:46px;min-width:52px;border-radius:999px;border:1px solid #c99a3baa;background:linear-gradient(180deg,#3a305e,#1d1736);color:#f6e3b4;font:800 15px EsSans,system-ui;padding:0 13px;cursor:pointer;box-shadow:0 6px 14px #0007}
.tr-row button.gold{background:linear-gradient(180deg,#fbe7b0,#c99a3b);color:#2a1a06;border-color:#fff3cf;min-width:180px;font-size:17px}
.tr-row button:active{transform:scale(.93)}.tr-row span{min-width:118px;text-align:center;font:700 19px EsSerif,Georgia,serif;color:#ffe08a}
.tr-note{margin-top:6px;font:800 14px/1.35 system-ui;color:#ffb0a0;text-align:center}
.tr-big{position:absolute;left:8px;right:8px;top:18%;text-align:center;font:900 clamp(28px,8.4vw,58px)/1.15 EsSerif,Georgia,serif;color:#fff;text-shadow:0 4px 0 #8a4a10,0 0 30px #ffb82e,0 8px 26px #000a;animation:trpop .45s cubic-bezier(.2,1.6,.4,1)}@keyframes trpop{from{transform:scale(.3);opacity:0}}
.tr-big small{display:block;font:700 .46em EsSans,system-ui;text-shadow:0 2px 6px #000}
.tr-say{position:absolute;transform:translate(-50%,-100%);width:max-content;max-width:240px;background:#fff;color:#1c1636;border-radius:16px;padding:7px 12px;font:700 16px/1.25 EsSerif,Georgia,serif;text-align:center;box-shadow:0 10px 24px #0007}.tr-say small{display:block;font:600 11px system-ui;opacity:.65}
.tr-conf{position:absolute;top:-14px;width:9px;height:13px;animation:trfall 2.2s linear forwards}@keyframes trfall{to{transform:translateY(110vh) rotate(760deg)}}
@media(min-aspect-ratio:11/10){.tr-box{left:auto;right:8px;margin:0;width:350px;max-height:78%}}
@media(max-height:700px){.tr-box{padding:7px}.tr-mine{font-size:16px;margin-top:3px}.tr-row{margin-top:5px;gap:5px}.tr-row button{min-height:40px;min-width:46px;font-size:14px;padding:0 10px}.tr-top b{font-size:15px}}</style>`);

const UI = G.el("", "tr"); G.stage.append(UI);
const goal = G.el("", "tr-goal"), score = G.el("", "tr-score"), box = G.el("", "tr-box"), bubble = G.el("", "tr-say"); UI.append(goal, score, box, bubble);
goal.hidden = score.hidden = box.hidden = bubble.hidden = true;
const setGoal = (t) => { goal.hidden = !t; if (goal.textContent !== (t || "")) goal.textContent = t || ""; };
const big = (text, small = "") => { UI.querySelectorAll(".tr-big").forEach((e) => e.remove()); const d = G.el(`${text}${small ? `<small>${small}</small>` : ""}`, "tr-big"); UI.append(d); setTimeout(() => d.remove(), 2200); };
function confetti(n = 60) { if (still) return; for (let i = 0; i < n; i++) { const c = G.el("", "tr-conf"); c.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360},90%,62%);animation-delay:${Math.random() * 0.6}s`; UI.append(c); setTimeout(() => c.remove(), 3000); } }

const NAMES = { pan: "La panadería", cole: "La escuela", helado: "Los helados", musica: "La música", fiesta: "La fiesta" };
let S, T, K, W, booms = [], st = null, lvl = 0, phase = "menu", phaseT = 0, timers = [], talker = null, ring = 0;
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const level = () => LEVELS[lvl];
const task = () => st.tasks[st.n];
const female = () => st.n % 2 === 1;

/* ---------- what is asked ---------- */
const line = () => { const t = task(), v = getVariant(); return t.type === "time" ? `${t.why} ${timeText(t.at, v, !!level().part)}` : t.type === "party" ? `${t.why} ${timeText(t.at, v, true)}` : t.why; };
const english = () => { const t = task(); return t.type === "time" ? `${t.en} ${timeEn(t.at, !!level().part)}` : t.type === "party" ? `${t.en} ${timeEn(t.at, true)}` : t.en; };
const say = (slow) => sp.say(line(), { slow, female: female() });
const button = (parent, html, cls, fn, label) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = html; if (cls) b.className = cls; if (label) b.setAttribute("aria-label", label); b.onclick = (e) => { e.stopPropagation(); fn(); }; parent.append(b); return b; };
const row = () => { const r = G.el("", "tr-row"); box.append(r); return r; };
function head(kicker) {
  const ear = level().ear, top = G.el("", "tr-top"), words = G.el("<small></small><b></b><i></i>");
  words.querySelector("small").textContent = kicker;
  words.querySelector("b").textContent = ear && !st.seen ? "🎧 …" : line();
  words.querySelector("i").textContent = st.en ? english() : "";
  if (ear && !st.seen) button(words, "Show the words", "tr-link", () => { st.seen = true; st.errors += 0.5; redraw(); });
  if (!st.en && (!ear || st.seen)) button(words, "Show English", "tr-link", () => { st.en = true; redraw(); });
  top.append(words); button(top, "🔊", "es-say", () => say(false), "Hear it"); button(top, "🐢", "es-say", () => say(true), "Hear it slowly"); box.append(top);
}

/* ---------- the clock ---------- */
const mineText = () => timeText(st.T, getVariant(), !!level().part || task().type === "party");
function paintMine() {
  const m = box.querySelector(".tr-mine"); if (!m) return;
  /* early nights read your clock back as you turn it; later you must know it */
  m.innerHTML = lvl < 2 || lvl === 3 ? `<small>Your clock says</small>${mineText()}` : `<small>Turn the hands, then ring. The bell tells you what you set.</small>`;
}
function clockCard() {
  box.hidden = false; box.innerHTML = ""; head(`${NAMES[task().spot]} asks`);
  box.append(G.el("", "tr-mine")); paintMine();
  const r = row(); button(r, "−1 h", "", () => turn(-60), "One hour back"); button(r, "−5 min", "", () => turn(-5), "Five minutes back"); button(r, "+5 min", "", () => turn(5), "Five minutes on"); button(r, "+1 h", "", () => turn(60), "One hour on");
  button(row(), "🔔 Ring the bell", "gold", ringBell);
  if (st.note) box.append(G.el(st.note, "tr-note"));
}
function turn(d) {
  if (phase !== "time") return;
  st.T = (st.T + d + 1440) % 1440; st.note = ""; box.querySelector(".tr-note")?.remove(); G.sfx.play("tick"); paintMine();
  if (lvl < 2) speakSoon(timeText(st.T, getVariant()));
}
let soon = 0;
const speakSoon = (text) => { clearTimeout(soon); soon = setTimeout(() => (phase === "time" || phase === "cal") && sp.say(text), 450); };
function ringBell() {
  if (phase !== "time") return; clearTimeout(soon);
  const t = task(), full = !!level().part || t.type === "party", right = full ? st.T === t.at : st.T % 720 === t.at % 720;
  ring = 1.4; G.sfx.play(right ? "levelup" : "wrong");
  if (right) return win();
  st.errors++;
  const hourOk = st.T % 720 === t.at % 720;
  st.note = `Not yet. Your clock says: ${mineText()}`;
  clockCard(); talk(t.spot, SAYS.no.es, SAYS.no.en, 2200);
  sp.say(hourOk ? SAYS[part(st.T)].es : timeText(st.T, getVariant()), { female: female() });
}

/* ---------- the calendar ---------- */
const needsDay = () => task().type === "date" || task().type === "party";
function paintBoard() {
  const t = task();
  if (t.type === "time" || (t.type === "party" && phase === "time")) W.setBoard(t.type === "party" ? `${st.day} ${MONTHS[st.month]}` : "San Juan", NAMES[t.spot]);
  else W.setBoard(needsDay() ? `${st.day} ${MONTHS[st.month]}` : cap(MONTHS[st.month]), season(st.month));
}
function calCard() {
  box.hidden = false; box.innerHTML = ""; head(`${NAMES[task().spot]} · the calendar`);
  const m = row(); button(m, "◀", "", () => flip(-1, 0), "Month back"); m.insertAdjacentHTML("beforeend", `<span>${MONTHS[st.month]}</span>`); button(m, "▶", "", () => flip(1, 0), "Month on");
  if (needsDay()) { const d = row(); button(d, "−7", "", () => flip(0, -7), "Seven days back"); button(d, "◀", "", () => flip(0, -1), "Day back"); d.insertAdjacentHTML("beforeend", `<span>${st.day}</span>`); button(d, "▶", "", () => flip(0, 1), "Day on"); button(d, "+7", "", () => flip(0, 7), "Seven days on"); d.querySelector("span").style.minWidth = "44px"; }
  else m.after(G.el(`<small>Season</small>${cap(season(st.month))}`, "tr-mine"));
  button(row(), "✔ That's the day", "gold", checkDate);
  if (st.note) box.append(G.el(st.note, "tr-note"));
}
function flip(dm, dd) {
  if (phase !== "cal") return;
  st.month = (st.month + dm + 12) % 12; const n = DAYS_IN[st.month];
  if (dd) st.day = ((st.day - 1 + dd + n) % n) + 1; else st.day = Math.min(st.day, n);
  st.note = ""; G.sfx.play("tick"); W.setSeason(season(st.month)); paintBoard(); calCard();
  speakSoon(dm ? `${cap(MONTHS[st.month])}.` : `${cap(`el ${dayText(st.day, getVariant())}`)}.`);
}
function checkDate() {
  if (phase !== "cal") return; clearTimeout(soon);
  const t = task(), right = t.type === "month" ? st.month === t.month : t.type === "season" ? season(st.month) === t.season : st.month === t.month && st.day === t.day;
  if (!right) {
    st.errors++; G.sfx.play("wrong");
    st.note = `Not yet. You chose ${needsDay() ? `${st.day} ${MONTHS_EN[st.month]}` : `${MONTHS_EN[st.month]}, ${SEASONS[season(st.month)]}`}.`;
    calCard(); talk(t.spot, SAYS.no.es, SAYS.no.en, 2200); sp.say(SAYS.no.es, { female: female() }); later(() => phase === "cal" && say(true), 1200); return;
  }
  if (t.type === "party") { G.sfx.play("pickup"); confetti(20); phase = "time"; st.note = ""; paintBoard(); setGoal("The date is set. Now turn the clock to the hour."); clockCard(); say(); return; }
  win();
}

/* ---------- the square answers ---------- */
function win() {
  const t = task(), s = W.spots[t.spot]; phase = "show"; phaseT = 0; box.hidden = true; s.want = 1; setGoal("");
  const words = t.type === "time" || t.type === "party" ? timeText(t.at, getVariant(), false) : t.type === "date" ? `${t.day} de ${MONTHS[t.month]}` : t.type === "season" ? `${cap(t.season)}` : cap(MONTHS[t.month]);
  later(() => { big(words.replace(/\.$/, ""), english()); confetti(50); talk(t.spot, SAYS.gracias.es, SAYS.gracias.en, 2200); sp.say(SAYS.gracias.es, { female: female() }); }, 700);
  later(next, 3600);
}
function talk(spot, text, en, ms = 2400) { talker = { spot, until: performance.now() + ms }; bubble.innerHTML = `${text}${en ? `<small>${en}</small>` : ""}`; bubble.hidden = false; }
const paintScore = () => { score.hidden = false; score.textContent = `🔔 ${st.n}/${st.tasks.length}`; };

/* ---------- the flow of a level ---------- */
function begin() {
  const t = task(); Object.assign(st, { note: "", seen: false, en: lvl === 0 && st.n === 0 }); paintScore(); phaseT = 0; UI.querySelectorAll(".tr-big").forEach((e) => e.remove());
  if (t.type === "time" || t.type === "party") {
    /* the clock starts a few turns away from the answer, on the same morning or afternoon unless the sky is the lesson */
    let from = (t.at + 60 * (2 + (st.n % 3)) - (lvl ? 25 : 0)) % 1440; if (!lvl) from = Math.floor(from / 60) * 60; st.T = from;
  }
  if (t.type !== "time") { st.month = ((t.type === "season" ? { primavera: 2, "otoño": 8, verano: 5, invierno: 11 }[t.season] : t.month) + 6 + st.n) % 12; st.day = 10; if (t.type === "season" && season(st.month) === t.season) st.month = (st.month + 4) % 12; W.setSeason(season(st.month)); }
  phase = t.type === "time" ? "time" : "cal"; paintBoard();
  if (phase === "time") { setGoal(lvl === 0 && st.n === 0 ? "Drag the great hands. Long hand: minutes. Short hand: hours. Then ring the bell." : "Turn the clock to the hour they ask, then ring."); clockCard(); }
  else { setGoal(t.type === "season" ? "Turn the months until the square shows that season." : "Turn the calendar to the date they ask."); calCard(); }
  later(() => (phase === "time" || phase === "cal") && say(), 500);
}
function next() { st.n++; if (st.n < st.tasks.length) begin(); else fiesta(); }
function fiesta() {
  phase = "fiesta"; phaseT = 0; box.hidden = bubble.hidden = true; talker = null; score.hidden = true; st.T = 21 * 60;
  Object.values(W.spots).forEach((s) => (s.want = 1)); W.setBoard("¡Fiesta!", "San Juan"); confetti(130); G.sfx.play("levelup"); big("¡Bravo!"); sp.say(tx(SAYS.fiesta, getVariant()));
}
function finish() {
  phase = "done"; setGoal("");
  const stars = st.errors <= 1 ? 3 : st.errors <= 4 ? 2 : 1;
  const msg = ["The square keeps your hours.", "Y cuarto, y media: yours.", "Menos cuarto and you did not miss it.", "Morning, afternoon and night obey you.", "Twelve months and four seasons in your hands.", "The party started exactly on time."][lvl];
  unbox(G, T, () => G.win(lvl, stars, msg, start));
}
function start(i) {
  lvl = i; timers.forEach(clearTimeout); timers = []; UI.querySelectorAll(".tr-big,.tr-conf").forEach((e) => e.remove());
  st = { n: 0, errors: 0, tasks: LEVELS[i].tasks, T: 12 * 60, month: 5, day: 10 };
  Object.values(W.spots).forEach((s) => (s.want = 0)); W.setSeason("verano"); box.hidden = bubble.hidden = score.hidden = true; talker = null; setGoal(""); phase = "card";
  const s = G.screen(`<h2>${LEVELS[i].title}</h2><p>${LEVELS[i].sub}</p><button type="button" class="pk-btn">▶ Play</button>`);
  s.querySelector("button").onclick = () => { G.closeScreen(); G.sfx.play("click"); music.start(); begin(); };
}
function firework() { const x = (Math.random() - 0.5) * 30, y = 20 + Math.random() * 10, z = -14 - Math.random() * 14, hue = Math.random(); let n = 0; for (const b of booms) { if (b.a < 1 || n > 24) continue; n++; b.a = 0; b.h.position.set(x, y, z); b.h.material.color.setHSL(hue, 1, 0.65); b.v.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(6 + Math.random() * 3); } G.sfx.play("pickup"); }

(async () => {
  S = await stage3d(G, { sky: 0x86d4ff, fov: 46, sun: 0.8, amb: 0.7, shadow: 24 }); if (!S) return; T = S.THREE;
  S.camera.far = 600; S.camera.updateProjectionMatrix();
  K = kit(T); W = plaza(S, K, still); softShadows(T, S.renderer, S.sun, 24, 2048); W.setBoard("San Juan", "la torre del reloj");
  booms = Array.from({ length: 100 }, () => { const h = glow(T, 0xffffff, 3.4, 0); h.material.fog = false; S.scene.add(h); return { h, a: 1, v: new T.Vector3() }; });

  /* take hold of a hand: near the middle is the hour hand, near the rim the minute hand */
  const rc = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 0, 1), -(FACE.z + 0.2)), hit = new T.Vector3(); let held = null;
  const at = (e) => { const r = S.el.getBoundingClientRect(); rc.setFromCamera({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 }, S.camera); if (!rc.ray.intersectPlane(plane, hit)) return null; const x = hit.x - FACE.x, y = hit.y - FACE.y; return { d: Math.hypot(x, y), f: (Math.atan2(x, y) / (Math.PI * 2) + 1) % 1 }; };
  const drag = (p) => {
    if (held === "minute") { const m = (Math.round(p.f * 12) * 5) % 60, d = ((m - (st.T % 60) + 90) % 60) - 30; if (d) turn(d); }
    else { const now = Math.floor((st.T % 720) / 60), want = (Math.round(p.f * 12 - (st.T % 60) / 60) + 12) % 12, d = ((want - now + 18) % 12) - 6; if (d) turn(d * 60); }
  };
  S.el.addEventListener("pointerdown", (e) => {
    if (G.paused) return; if (phase === "fiesta" && phaseT > 1.5) return finish(); if (phase !== "time") return;
    const p = at(e); if (!p || p.d > FACE.r + 0.9) return; held = p.d < FACE.r * 0.56 ? "hour" : "minute"; S.el.setPointerCapture(e.pointerId); drag(p);
  });
  S.el.addEventListener("pointermove", (e) => { if (held && phase === "time" && !G.paused) { const p = at(e); p && drag(p); } });
  ["pointerup", "pointercancel"].forEach((n) => S.el.addEventListener(n, () => (held = null)));
  addEventListener("keydown", (e) => { const d = { ArrowLeft: -5, ArrowRight: 5, ArrowDown: -60, ArrowUp: 60 }[e.key]; if (phase === "time" && d) { e.preventDefault(); turn(d); } if (phase === "cal" && d) { e.preventDefault(); Math.abs(d) === 5 ? flip(0, needsDay() ? Math.sign(d) : 0) : flip(Math.sign(d), 0); } });
  onVariant(() => { if (phase === "time") clockCard(); else if (phase === "cal") calCard(); });

  const camP = new T.Vector3(), look = new T.Vector3(), now = new T.Vector3(), v3 = new T.Vector3(); let first = true, offY = 0, offX = 0, boom = 0, handM = 0, handH = 0, boardT = null;
  S.run((dt, t) => {
    const run = !G.paused; if (run) phaseT += dt;
    const clock = st ? st.T : 10 * 60 + 10;
    W.tick(dt, t, clock, phase === "fiesta" || phase === "done");
    /* the hands glide to the time, the short way round */
    const ease = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, dt * 14);
    handM = ease(handM, -((clock % 60) / 60) * Math.PI * 2); handH = ease(handH, -((clock % 720) / 720) * Math.PI * 2);
    W.minHand.rotation.z = handM; W.hourHand.rotation.z = handH;
    ring = Math.max(0, ring - dt); W.bell.rotation.z = still ? 0 : Math.sin(ring * 16) * ring * 0.5;

    const side = !box.hidden && S.aspect > 1.1 ? box.offsetWidth + 8 : 0, uiH = !box.hidden && !side ? box.offsetHeight + 8 : 0;
    const tan = Math.tan((S.camera.fov * Math.PI) / 360), top = 78, avail = S.h - uiH - top;
    const fit = (w, h) => S.h / (2 * tan * Math.max(1, Math.min(((S.w - side) * 0.94) / w, avail / h)));
    let wantY = 0, fast = 3;
    if (phase === "time") { const d = fit(12.5, 13); camP.set(0, FACE.y - 0.5, FACE.z + d); look.set(0, FACE.y - 0.6, FACE.z); wantY = S.h / 2 - (top + avail / 2); }
    else if (phase === "cal") { const d = fit(15, 13); camP.set(0, 10, 2 + d); look.set(0, 6, 2); wantY = S.h / 2 - (top + avail / 2); }
    else if (phase === "show") { const s = W.spots[task().spot]; const d = S.aspect < 1 ? 12 : 10; camP.set(s.x * 0.75, 3.8, s.z + d); look.set(s.x, 2.4, s.z); fast = 2.6; }
    else if (phase === "fiesta" || phase === "done") {
      const a = still ? 0 : Math.sin(phaseT * 0.3) * 0.45; camP.set(Math.sin(a) * 30, 12, 4 + Math.cos(a) * 30); look.set(0, 10, 0); fast = 1.6;
      if (phase === "fiesta") { setGoal(phaseT > 1.5 ? "The whole square is dancing! Tap to go on." : ""); if (run) { boom -= dt; if (boom <= 0 && !still) { boom = 0.55; firework(); } } if (phaseT > 10) finish(); }
    } else { const a = still ? 0.15 : Math.sin(t * 0.09) * 0.5; camP.set(Math.sin(a) * 32, 13, 4 + Math.cos(a) * 32); look.set(0, 9, 0); }
    offY = first ? wantY : offY + (wantY - offY) * Math.min(1, dt * 5); offX += (side / 2 - offX) * Math.min(1, dt * 5);
    S.camera.setViewOffset(S.w, S.h, offX, offY, S.w, S.h);
    const k = first ? 1 : Math.min(1, dt * fast); first = false;
    S.camera.position.lerp(camP, k); now.lerp(look, k); S.camera.lookAt(now);
    for (const b of booms) { if (b.a >= 1) continue; b.a += dt * 0.6; b.v.y -= dt * 3; b.h.position.addScaledVector(b.v, dt); b.v.multiplyScalar(1 - dt * 1.1); b.h.material.opacity = Math.max(0, 1 - b.a); }
    if (talker) {
      if (performance.now() > talker.until) { bubble.hidden = true; talker = null; }
      else { const s = W.spots[talker.spot]; v3.set(s.x, 3.6, s.z).project(S.camera); const w = bubble.offsetWidth / 2 + 8; bubble.style.left = Math.max(w, Math.min(S.w - side - w, (v3.x * 0.5 + 0.5) * S.w)) + "px"; bubble.style.top = Math.max(140, Math.min(S.h - uiH - 6, (-v3.y * 0.5 + 0.5) * S.h)) + "px"; }
    }
  });

  window.__pl = () => ({ st, phase, lvl, W, S, go: (i) => { G.closeScreen(); start(i); }, turn, ring: ringBell, flip, check: checkDate, finish,
    solve: () => { const t = task(); if (phase === "time") { st.T = t.at; ringBell(); } else if (phase === "cal") { st.month = t.type === "season" ? { primavera: 3, verano: 6, "otoño": 9, invierno: 0 }[t.season] : t.month; if (t.day) st.day = t.day; W.setSeason(season(st.month)); paintBoard(); checkDate(); } } });
  const menu = () => { phase = "menu"; setGoal(""); box.hidden = score.hidden = bubble.hidden = true; G.menu(start, { en: "Keep the great clock of San Juan and learn the time, the months and the seasons in Spanish." }); };
  variantChip(G, sp).style.cssText = "bottom:auto;top:66px;right:8px";
  if (chosen()) menu(); else chooseVariant(G, sp, menu);
})();
