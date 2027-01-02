/* El tablao: you call the dance in a Seville patio. Pick what they do and the ending of the verb, then ¡Olé!:
   whoever the ending names performs, right or wrong. Then clap the compás and the crowd throws roses. */
import { createGame } from "../../engine/pl-kit.js?v=9";
import { createMusic } from "../../engine/pl-music.js?v=7";
import { stage3d } from "../../engine/pl-3d.js?v=1";
import { createSpeaker, chooseVariant, variantChip, chosen, getVariant, onVariant } from "../../engine/es-kit.js?v=6";
import { softShadows } from "../../engine/pl-detail.js?v=2";
import { unbox } from "../../engine/pl-mystery.js";
import { LEVELS, SAYS, VERBS, ENDS, PEOPLE, endOf, sentence, english } from "./words.js?v=1";
import { kit, patio, CAST } from "./world.js?v=2";

const G = createGame({ id: "el-tablao", name: { en: "El tablao", es: "El tablao" }, levels: LEVELS.length, theme: { bg: "#2a0d24", sig: "#ffd23f" }, only: "en" });
const music = createMusic(G, {}); addEventListener("pointerdown", () => music.start(), { once: true });
const sp = createSpeaker(G, music);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

document.head.insertAdjacentHTML("beforeend", `<style>
.tb{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:EsSans,system-ui;overflow:hidden}
.tb-goal{position:absolute;left:8px;right:8px;top:8px;margin:auto;max-width:560px;background:linear-gradient(165deg,rgba(70,24,54,.95),rgba(24,8,24,.96));border:1px solid #c99a3bcc;border-radius:18px;padding:8px 14px;color:#fbe7b0;font:700 16px/1.3 EsSerif,Georgia,serif;text-align:center;box-shadow:0 14px 34px #0008}
.tb-goal small{display:block;font:600 12px system-ui;color:#e8c8d8}
.tb-score{position:absolute;left:10px;top:76px;background:rgba(40,12,32,.85);border:1px solid #c99a3b99;border-radius:999px;color:#ffe08a;font:800 14px system-ui;padding:6px 12px}
.tb-box{position:absolute;left:6px;right:6px;bottom:6px;margin:auto;max-width:560px;max-height:50%;overflow:auto;background:linear-gradient(165deg,rgba(66,22,52,.95),rgba(20,6,22,.97));color:#f8ecf4;border:1px solid #c99a3bcc;border-radius:22px;padding:8px;pointer-events:auto;box-shadow:0 20px 46px #000a,inset 0 1px 0 #ffffff24}
.tb-row{display:flex;gap:6px;margin-top:6px;justify-content:center;flex-wrap:wrap}.tb-row:first-child{margin-top:0}
.tb-row button{min-height:46px;min-width:46px;border-radius:14px;border:1px solid #c99a3baa;background:linear-gradient(180deg,#5a2a4e,#2c1030);color:#f8e6bc;font:800 17px EsSerif,Georgia,serif;padding:2px 8px;cursor:pointer;box-shadow:0 6px 14px #0007}
.tb-row button small{display:block;font:600 10px system-ui;opacity:.75}
.tb-row button.on{background:linear-gradient(180deg,#fbe7b0,#c99a3b);color:#2a1a06;border-color:#fff3cf}
.tb-row button.go{flex:1;max-width:300px;background:linear-gradient(180deg,#ff6a5a,#c81e3c);color:#fff;border-color:#ffd0b0;font-size:22px}
.tb-row button:active{transform:scale(.93)}
.tb-line{text-align:center;font:700 22px/1.2 EsSerif,Georgia,serif;color:#fff;min-height:27px}.tb-line i{color:#ffe08a;font-style:normal}
.tb-note{text-align:center;font:800 13px/1.35 system-ui;color:#ffb8a8;margin-top:4px}
.tb-tag{position:absolute;transform:translate(-50%,-100%);font:800 11px system-ui;letter-spacing:.06em;color:#fff;background:rgba(30,8,28,.78);border:1px solid #c99a3b88;border-radius:999px;padding:3px 8px;white-space:nowrap}
.tb-tag.lit{background:linear-gradient(180deg,#fbe7b0,#e0b040);color:#2a1a06;font-size:14px}
.tb-big{position:absolute;left:8px;right:8px;top:24%;text-align:center;font:900 clamp(40px,13vw,84px)/1.1 EsSerif,Georgia,serif;color:#fff;text-shadow:0 4px 0 #a01830,0 0 30px #ffb82e,0 8px 26px #000a;animation:tbpop .45s cubic-bezier(.2,1.6,.4,1)}@keyframes tbpop{from{transform:scale(.3);opacity:0}}
.tb-big small{display:block;font:700 .34em EsSans,system-ui;text-shadow:0 2px 6px #000}
.tb-clap{position:absolute;left:0;right:0;bottom:9%;margin:auto;width:150px;height:150px;border-radius:50%;border:4px solid #ffe08a;background:radial-gradient(circle,#c81e3c,#6a0a28);color:#fff;font:900 26px EsSerif,Georgia,serif;pointer-events:auto;cursor:pointer;box-shadow:0 0 40px #ff5a4a88}
.tb-clap i{position:absolute;inset:-4px;border-radius:50%;border:4px solid #fff;opacity:0}
.tb-conf{position:absolute;top:-14px;width:9px;height:13px;animation:tbfall 2.2s linear forwards}@keyframes tbfall{to{transform:translateY(110vh) rotate(760deg)}}
@media(min-aspect-ratio:11/10){.tb-box{left:auto;right:8px;margin:0;width:360px;max-height:80%}}
@media(max-height:700px){.tb-box{padding:6px}.tb-row{margin-top:4px;gap:4px}.tb-row button{min-height:40px;min-width:44px;font-size:15px;padding:1px 7px}.tb-line{font-size:18px}}</style>`);

const UI = G.el("", "tb"); G.stage.append(UI);
const goal = G.el("", "tb-goal"), score = G.el("", "tb-score"), box = G.el("", "tb-box"); UI.append(goal, score, box);
goal.hidden = score.hidden = box.hidden = true;
const tags = Object.fromEntries(Object.keys(CAST).map((k) => { const d = G.el(CAST[k].tag, "tb-tag"); d.hidden = true; UI.append(d); return [k, d]; }));
const big = (text, small = "") => { UI.querySelectorAll(".tb-big").forEach((e) => e.remove()); const d = G.el(`${text}${small ? `<small>${small}</small>` : ""}`, "tb-big"); UI.append(d); setTimeout(() => d.remove(), 1500); };
function confetti(n = 50) { if (still) return; for (let i = 0; i < n; i++) { const c = G.el("", "tb-conf"); c.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360},90%,62%);animation-delay:${Math.random() * 0.6}s`; UI.append(c); setTimeout(() => c.remove(), 3000); } }

let S, T, W, st = null, lvl = 0, phase = "menu", phaseT = 0, timers = [], clap = null, now = 0;
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const level = () => LEVELS[lvl];
const task = () => st.tasks[st.n];
const line = () => { const t = task(); return sentence(t.p, t.verb, t.neg, getVariant()); };
const meaning = () => { const t = task(); return english(t.p, t.verb, t.neg); };
const say = (slow) => sp.say(line(), { slow, female: st.n % 2 === 0 });
const button = (parent, html, cls, fn, label) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = html; if (cls) b.className = cls; if (label) b.setAttribute("aria-label", label); b.onclick = (e) => { e.stopPropagation(); fn(); }; parent.append(b); return b; };
const row = () => { const r = G.el("", "tb-row"); box.append(r); return r; };

/* the verb as it stands on your lips */
const mine = () => { if (!st.verb) return "…"; const v = VERBS[st.verb]; return `${st.neg ? st.neg + " " : ""}${v.stem}<i>${st.end ? ENDS[st.end] : "_"}</i>${v.tail || ""}`; };
const WHO = { o: "I", as: "you", a: "he / she", amos: "we", ais: "you all", an: "they" };
function card() {
  box.hidden = false; box.innerHTML = ""; const L = level();
  box.append(G.el(mine(), "tb-line"));
  const v = row(); L.verbs.forEach((k) => button(v, `${VERBS[k].icon}<small>${k}</small>`, st.verb === k ? "on" : "", () => pick("verb", k)));
  /* who each ending names is shown while it is new, then you carry it yourself */
  const e = row(); L.ends.filter((k) => !(k === "ais" && getVariant() === "latam")).forEach((k) => button(e, `-${ENDS[k]}${lvl < 2 || st.hint || k === L.ends.at(-1) && lvl === 2 ? `<small>${WHO[k]}</small>` : ""}`, st.end === k ? "on" : "", () => pick("end", k)));
  const g = row(); if (L.neg) ["no", "nunca"].forEach((k) => button(g, k, st.neg === k ? "on" : "", () => pick("neg", st.neg === k ? "" : k)));
  button(g, "¡Olé!", "go", ole);
  const h = row(); button(h, "🔊", "", () => say(false), "Hear it"); button(h, "🐢", "", () => say(true), "Hear it slowly"); if (lvl > 1 && !st.hint) button(h, "Who is each ending?", "", () => { st.hint = true; st.errors += 0.5; card(); });
  if (!L.ear) h.hidden = st.tries === 0;
  if (st.note) box.append(G.el(st.note, "tb-note"));
}
function pick(what, k) { if (phase !== "call") return; st[what] = k; st.note = ""; G.sfx.play("tick"); card(); }

/* ---------- the call ---------- */
const spots = (who) => Object.entries(W.cast).forEach(([k, p]) => (p.spot = who.includes(k) ? 1 : 0));
function paintGoal() {
  const t = task(), L = level(); goal.hidden = false;
  goal.innerHTML = L.ear ? `🎧 Listen. Tap who it is, then call it.` : `${meaning()}<small>${lvl === 0 && st.n === 0 ? "Pick what to do, pick the ending, then ¡Olé!" : "Say it so the right one performs."}</small>`;
}
/* who your ending names */
function named() {
  const t = task(), end = st.end, v = getVariant();
  if (end === endOf(t.p, v)) return t.p;
  return { o: "yo", as: "tu", a: t.p === "ella" ? "ella" : "el", amos: "nos", ais: "vos", an: v === "latam" && t.p === "vos" ? "vos" : "ellos" }[end];
}
function ole() {
  if (phase !== "call") return;
  if (!st.verb || !st.end) { st.note = !st.verb ? "Pick what they do first." : "Now pick the ending. It says who."; G.sfx.play("click"); card(); return; }
  const t = task(), L = level();
  if (L.ear && !st.who.length) { st.note = "Tap the performers the sentence is about."; card(); return; }
  const p = named(), whoRight = !L.ear || [...st.who].sort().join() === [...PEOPLE[t.p].who].sort().join();
  const right = whoRight && st.verb === t.verb && st.end === endOf(t.p, getVariant()) && st.neg === t.neg;
  phase = "show"; st.tries++; box.hidden = true;
  const said = sentence(p, st.verb, st.neg, getVariant()), who = PEOPLE[p].who;
  who.forEach((k) => { W.cast[k].act = st.neg ? "no" : st.verb; W.cast[k].until = now + (right ? 5 : 2.6); });
  sp.say(said, { female: st.n % 2 === 0 });
  goal.innerHTML = `${said}<small>${english(p, st.verb, st.neg)}</small>`;
  if (right) {
    G.sfx.play("levelup"); confetti(40); for (let i = 0; i < 6; i++) W.throwRose(); big("¡Olé!");
    later(startClap, 1700);
  } else {
    st.errors++; G.sfx.play("wrong");
    PEOPLE[t.p].who.filter((k) => !who.includes(k)).forEach((k) => { W.cast[k].act = "shrug"; W.cast[k].until = now + 2.6; });
    st.note = !whoRight ? "Listen again. Who is it about?" : st.verb !== t.verb ? "Right idea, but that is another action." : st.neg !== t.neg ? (t.neg ? `They should ${t.neg === "nunca" ? "never do it. Use nunca." : "not do it. Use no."}` : "They should do it. Take the word before the verb away.") : `You called: ${english(p, st.verb, st.neg)} The ending says who.`;
    later(() => { phase = "call"; paintGoal(); card(); }, 2700);
  }
}
/* four claps with the compás: every clap in time brings a rose */
function startClap() {
  phase = "clap"; const beat = 620, t0 = performance.now() + 900;
  clap = { t0, beat, hit: new Set() };
  const b = document.createElement("button"); b.type = "button"; b.className = "tb-clap"; b.innerHTML = "👏<i></i>"; UI.append(b); clap.b = b;
  goal.innerHTML = "Clap in time!<small>Tap when the ring meets the circle.</small>";
  b.onpointerdown = (e) => { e.stopPropagation(); tapClap(); };
  later(endClap, 900 + beat * 3 + 450);
}
function tapClap() {
  if (phase !== "clap") return;
  const i = Math.round((performance.now() - clap.t0) / clap.beat), off = Math.abs(performance.now() - (clap.t0 + i * clap.beat));
  G.sfx.play("click");
  if (i >= 0 && i < 4 && off < 190 && !clap.hit.has(i)) { clap.hit.add(i); st.roses++; W.throwRose(); W.throwRose(); G.sfx.play("pickup"); big("👏"); paintScore(); }
}
function endClap() { clap.b.remove(); const n = clap.hit.size; clap = null; phase = "done1"; if (n === 4) { big("¡Muy bien!"); sp.say(SAYS.bien.es); confetti(40); } later(next, n === 4 ? 1500 : 500); }

const paintScore = () => { score.hidden = false; score.textContent = `⭐ ${st.n}/${st.tasks.length}  ·  🌹 ${st.roses}`; };
function begin() {
  const t = task(), L = level(); Object.assign(st, { verb: "", end: "", neg: "", note: "", who: [], tries: 0, hint: false }); phase = "call"; paintScore();
  Object.values(W.cast).forEach((p) => { p.until = 0; p.ring.visible = false; });
  spots(L.ear ? [] : PEOPLE[t.p].who); paintGoal(); card(); if (L.ear) later(() => phase === "call" && say(), 500);
}
function next() { st.n++; if (st.n < st.tasks.length) begin(); else fiesta(); }
function fiesta() {
  phase = "fiesta"; phaseT = 0; box.hidden = true; score.hidden = true; spots(Object.keys(CAST)); Object.values(W.cast).forEach((p, i) => { p.act = i % 3 === 2 ? "tocar" : "bailar"; p.until = now + 60; });
  confetti(120); G.sfx.play("levelup"); big("¡Olé!"); sp.say(SAYS.fiesta.es);
}
function finish() {
  phase = "done"; goal.hidden = true; Object.values(W.cast).forEach((p) => (p.until = 0));
  const stars = st.errors <= 1 ? 3 : st.errors <= 4 ? 2 : 1;
  const msg = `${st.roses} roses. ${["-o and -as are yours.", "One -a for him and for her.", "-amos: you dance together now.", "A whole company answers you.", "No and nunca stop the music.", "Your ear runs the tablao."][lvl]}`;
  unbox(G, T, () => G.win(lvl, stars, msg, start));
}
function start(i) {
  lvl = i; timers.forEach(clearTimeout); timers = []; clap = null; UI.querySelectorAll(".tb-big,.tb-conf,.tb-clap").forEach((e) => e.remove());
  st = { n: 0, errors: 0, roses: 0, tasks: LEVELS[i].tasks, who: [] }; spots([]); box.hidden = score.hidden = goal.hidden = true; phase = "card";
  const s = G.screen(`<h2>${LEVELS[i].title}</h2><p>${LEVELS[i].sub}</p><button type="button" class="pk-btn">▶ Play</button>`);
  s.querySelector("button").onclick = () => { G.closeScreen(); G.sfx.play("click"); music.start(); begin(); };
}
function choose(k) {
  if (phase !== "call" || !level().ear) return;
  const i = st.who.indexOf(k); i < 0 ? st.who.push(k) : st.who.splice(i, 1); W.cast[k].ring.visible = i < 0; G.sfx.play("tick");
}

(async () => {
  S = await stage3d(G, { sky: 0x1c0a30, fov: 46, sun: 0.75, amb: 0.8, shadow: 14 }); if (!S) return; T = S.THREE;
  S.camera.far = 400; S.camera.updateProjectionMatrix(); S.sun.color.set(0xffd8b0); S.hemi.color.set(0xb8a0ff); S.hemi.groundColor.set(0x6a3020);
  W = patio(S, kit(T), still); softShadows(T, S.renderer, S.sun, 14, 2048); S.sun.position.set(-6, 16, 12);
  const rc = new T.Raycaster(), v3 = new T.Vector3();
  S.el.addEventListener("pointerdown", (e) => {
    if (G.paused) return; if (phase === "fiesta" && phaseT > 1.5) return finish(); if (phase === "clap") return tapClap(); if (phase !== "call") return;
    const r = S.el.getBoundingClientRect(); rc.setFromCamera({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 }, S.camera);
    let best = null, d = 1.2; for (const [k, p] of Object.entries(W.cast)) { const q = rc.ray.distanceSqToPoint(v3.set(p.x, 2, p.z)); if (q < d) { d = q; best = k; } } if (best) choose(best);
  });
  addEventListener("keydown", (e) => { if (phase === "clap" && e.key === " ") { e.preventDefault(); tapClap(); } });
  onVariant(() => { if (phase === "call") { if (st.end === "ais") st.end = ""; paintGoal(); card(); } });

  const camP = new T.Vector3(), look = new T.Vector3(), at = new T.Vector3(); let first = true, offY = 0, offX = 0, roseT = 0;
  S.run((dt, t) => {
    now = t; const run = !G.paused; if (run) phaseT += dt;
    W.tick(t, dt, phase === "fiesta" || phase === "clap" || phase === "done");
    if (clap) { const u = (((performance.now() - clap.t0) % clap.beat) + clap.beat) % clap.beat / clap.beat, ring = clap.b.querySelector("i"); ring.style.opacity = 0.9 * u; ring.style.transform = `scale(${1.9 - 0.9 * u})`; }
    const side = !box.hidden && S.aspect > 1.1 ? box.offsetWidth + 8 : 0, uiH = !box.hidden && !side ? box.offsetHeight + 8 : 0;
    const tan = Math.tan((S.camera.fov * Math.PI) / 360), top = 82, avail = S.h - uiH - top;
    const ppu = Math.max(1, Math.min(((S.w - side) * 0.96) / 7.8, avail / 7)), d = S.h / (2 * tan * ppu);
    let fast = 3;
    if (phase === "fiesta" || phase === "done") {
      const a = still ? 0 : Math.sin(phaseT * 0.35) * 0.5; camP.set(Math.sin(a) * (d + 3), 6.5, Math.cos(a) * (d + 3)); look.set(0, 2.4, -1); fast = 1.6;
      if (phase === "fiesta") { goal.hidden = phaseT < 1.5; goal.textContent = "The whole patio is dancing! Tap to go on."; if (run) { roseT -= dt; if (roseT <= 0 && !still) { roseT = 0.25; W.throwRose(); } } if (phaseT > 10) finish(); }
    } else { const a = phase === "menu" || phase === "card" ? (still ? 0.1 : Math.sin(t * 0.12) * 0.35) : 0; camP.set(Math.sin(a) * d, 2.2 + d * 0.3, Math.cos(a) * d - 0.4); look.set(0, 2.1, -0.4); }
    const wantY = phase === "fiesta" || phase === "menu" || phase === "card" || phase === "done" ? 0 : S.h / 2 - (top + avail / 2);
    offY = first ? wantY : offY + (wantY - offY) * Math.min(1, dt * 5); offX += (side / 2 - offX) * Math.min(1, dt * 5);
    S.camera.setViewOffset(S.w, S.h, offX, offY, S.w, S.h);
    const k = first ? 1 : Math.min(1, dt * fast); first = false;
    S.camera.position.lerp(camP, k); at.lerp(look, k); S.camera.lookAt(at);
    const show = !!st && !["menu", "card", "done"].includes(phase);
    for (const [key, p] of Object.entries(W.cast)) {
      const tag = tags[key]; tag.hidden = !show; if (!show) continue;
      const lit = p.spot > 0 && phase === "call" && !level().ear, text = lit ? `${CAST[key].tag}${task().neg ? " ✋" : ""} ${VERBS[task().verb].icon}` : CAST[key].tag;
      if (tag.textContent !== text) tag.textContent = text; tag.classList.toggle("lit", lit || p.ring.visible);
      v3.set(p.x, 3.55, p.z).project(S.camera); tag.style.left = (v3.x * 0.5 + 0.5) * S.w + "px"; tag.style.top = (-v3.y * 0.5 + 0.5) * S.h + "px";
    }
  });

  window.__pl = () => ({ st, phase, lvl, W, S, go: (i) => { G.closeScreen(); start(i); }, pick, ole, choose, finish, clap: tapClap,
    solve: () => { const t = task(); if (level().ear) { st.who = []; Object.values(W.cast).forEach((p) => (p.ring.visible = false)); PEOPLE[t.p].who.forEach(choose); } st.verb = t.verb; st.end = endOf(t.p, getVariant()); st.neg = t.neg; ole(); } });
  const menu = () => { phase = "menu"; goal.hidden = box.hidden = score.hidden = true; if (W) spots(["ella"]); G.menu(start, { en: "Call the dance in a Seville patio and learn who is who in Spanish verbs." }); };
  variantChip(G, sp).style.cssText = "bottom:auto;top:72px;right:8px";
  if (chosen()) menu(); else chooseVariant(G, sp, menu);
})();
