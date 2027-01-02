/* La feria: tap a ride, build the sentence with gustar and watch hearts fly from the ride to whoever your pronoun
   names. Get it right and you climb aboard and ride it. */
import { createGame } from "../../engine/pl-kit.js?v=9";
import { createMusic } from "../../engine/pl-music.js?v=8";
import { stage3d } from "../../engine/pl-3d.js?v=1";
import { createSpeaker, chooseVariant, variantChip, chosen, getVariant, onVariant } from "../../engine/es-kit.js?v=6";
import { glow } from "../../engine/pl-detail.js?v=2";
import { unbox } from "../../engine/pl-mystery.js";
import { LEVELS, SAYS, THINGS, WHO, NAMES, QUESTIONS, ANSWERS, name, verbOf, sentence, english, tx } from "./words.js?v=1";
import { kit, fair, SPOTS, FRIENDS } from "./world.js?v=4";

const G = createGame({ id: "la-feria", name: { en: "La feria", es: "La feria" }, levels: LEVELS.length, theme: { bg: "#3a0d30", sig: "#ffd23f" }, only: "en" });
const music = createMusic(G, {}); addEventListener("pointerdown", () => music.start(), { once: true });
const sp = createSpeaker(G, music);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

document.head.insertAdjacentHTML("beforeend", `<style>
.fe{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:EsSans,system-ui;overflow:hidden}
.fe-goal{position:absolute;left:8px;right:8px;top:8px;margin:auto;max-width:560px;background:linear-gradient(165deg,rgba(84,20,62,.95),rgba(28,8,30,.96));border:1px solid #c99a3bcc;border-radius:18px;padding:8px 12px;color:#fbe7b0;font:700 16px/1.3 EsSerif,Georgia,serif;text-align:center;box-shadow:0 14px 34px #0008;display:flex;gap:8px;align-items:center}
.fe-goal>div{flex:1}.fe-goal small{display:block;font:600 12px system-ui;color:#e8c8d8}.fe-goal .es-say{pointer-events:auto;min-width:40px;min-height:40px}
.fe-score{position:absolute;left:10px;top:78px;background:rgba(40,12,32,.85);border:1px solid #c99a3b99;border-radius:999px;color:#ffe08a;font:800 14px system-ui;padding:6px 12px}
.fe-box{position:absolute;left:6px;right:6px;bottom:6px;margin:auto;max-width:560px;max-height:46%;overflow:auto;background:linear-gradient(165deg,rgba(76,20,58,.95),rgba(22,6,26,.97));color:#f8ecf4;border:1px solid #c99a3bcc;border-radius:22px;padding:8px;pointer-events:auto;box-shadow:0 20px 46px #000a,inset 0 1px 0 #ffffff24}
.fe-row{display:flex;gap:6px;margin-top:6px;justify-content:center;flex-wrap:wrap}.fe-row:first-child{margin-top:0}
.fe-row button{min-height:46px;min-width:48px;border-radius:14px;border:1px solid #c99a3baa;background:linear-gradient(180deg,#63254f,#30102f);color:#f8e6bc;font:800 17px EsSerif,Georgia,serif;padding:2px 10px;cursor:pointer;box-shadow:0 6px 14px #0007}
.fe-row button small{display:block;font:600 10px system-ui;opacity:.75}
.fe-row button.on{background:linear-gradient(180deg,#fbe7b0,#c99a3b);color:#2a1a06;border-color:#fff3cf}
.fe-row button.go{flex:1;max-width:280px;background:linear-gradient(180deg,#ff6a7a,#c81e50);color:#fff;border-color:#ffd0d8;font-size:21px}
.fe-row button:active{transform:scale(.93)}
.fe-line{text-align:center;font:700 20px/1.25 EsSerif,Georgia,serif;color:#fff;min-height:26px}
.fe-note{text-align:center;font:800 13px/1.35 system-ui;color:#ffc0b0;margin-top:4px}
.fe-tag{position:absolute;transform:translate(-50%,-100%);font:800 11px system-ui;color:#fff;background:rgba(40,8,32,.8);border:1px solid #c99a3b88;border-radius:999px;padding:3px 8px;white-space:nowrap}
.fe-tag.lit{background:linear-gradient(180deg,#fbe7b0,#e0b040);color:#2a1a06;font-size:14px}
.fe-ride{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;min-width:46px;min-height:46px;border-radius:999px;border:2px solid #ffe08a;background:rgba(50,10,42,.82);font-size:22px;cursor:pointer;box-shadow:0 6px 16px #0008}
.fe-ride.on{background:#ffe08a;transform:translate(-50%,-50%) scale(1.25);box-shadow:0 0 24px #ffd23f}
.fe-big{position:absolute;left:8px;right:8px;top:24%;text-align:center;font:900 clamp(34px,10vw,66px)/1.1 EsSerif,Georgia,serif;color:#fff;text-shadow:0 4px 0 #a01850,0 0 30px #ffb82e,0 8px 26px #000a;animation:fepop .45s cubic-bezier(.2,1.6,.4,1)}@keyframes fepop{from{transform:scale(.3);opacity:0}}
.fe-big small{display:block;font:700 .4em EsSans,system-ui;text-shadow:0 2px 6px #000}
.fe-conf{position:absolute;top:-14px;width:9px;height:13px;animation:fefall 2.2s linear forwards}@keyframes fefall{to{transform:translateY(110vh) rotate(760deg)}}
@media(min-aspect-ratio:11/10){.fe-box{left:auto;right:8px;margin:0;width:350px;max-height:80%}}
@media(max-height:700px){.fe-box{padding:6px}.fe-row{margin-top:4px;gap:4px}.fe-row button{min-height:40px;min-width:42px;font-size:15px;padding:1px 7px}.fe-line{font-size:17px}}</style>`);

const UI = G.el("", "fe"); G.stage.append(UI);
const goal = G.el("", "fe-goal"), score = G.el("", "fe-score"), box = G.el("", "fe-box"); UI.append(goal, score, box);
goal.hidden = score.hidden = box.hidden = true;
const tags = Object.fromEntries(Object.keys(NAMES).map((k) => { const d = G.el(NAMES[k], "fe-tag"); d.hidden = true; UI.append(d); return [k, d]; }));
const button = (parent, html, cls, fn, label) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = html; if (cls) b.className = cls; if (label) b.setAttribute("aria-label", label); b.onclick = (e) => { e.stopPropagation(); fn(); }; parent.append(b); return b; };
const bubbles = Object.fromEntries(Object.keys(SPOTS).map((k) => { const b = button(UI, THINGS[k].icon, "fe-ride", () => tapRide(k), THINGS[k].en); b.hidden = true; return [k, b]; }));
const big = (text, small = "") => { UI.querySelectorAll(".fe-big").forEach((e) => e.remove()); const d = G.el(`${text}${small ? `<small>${small}</small>` : ""}`, "fe-big"); UI.append(d); setTimeout(() => d.remove(), 1700); };
function confetti(n = 50) { if (still) return; for (let i = 0; i < n; i++) { const c = G.el("", "fe-conf"); c.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360},90%,62%);animation-delay:${Math.random() * 0.6}s`; UI.append(c); setTimeout(() => c.remove(), 3000); } }

let S, T, W, st = null, lvl = 0, phase = "menu", phaseT = 0, timers = [], hearts = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const level = () => LEVELS[lvl];
const task = () => st.tasks[st.n];
const row = () => { const r = G.el("", "fe-row"); box.append(r); return r; };
const V = () => getVariant();
/* the words the friend says for this task */
const line = () => { const t = task(); return sentence(t.p, verbOf(t.thing), t.thing, t.neg, V()); };
const say = (slow) => sp.say(line(), { slow, female: true });

/* ---------- hearts: they leave the ride and land on whoever the pronoun names ---------- */
function shoot(thing, p, broken) {
  const [x, z] = SPOTS[thing], many = THINGS[thing].many;
  WHO[p].who.forEach((who, w) => { for (let i = 0; i < (many ? 3 : 1); i++) { const h = hearts.find((q) => q.a >= 1); if (!h) return; h.a = -(i * 0.16 + w * 0.08); h.from.set(x + (i - 1) * (many ? 1.2 : 0), 3.2, z); h.to.set(FRIENDS[who][0], 3.6, FRIENDS[who][1]); h.m.material.color.set(broken ? 0x8a90b0 : 0xff2a6a); h.broken = broken; h.g.scale.setScalar(many ? 0.8 : 1.25); } });
}

/* ---------- the cards ---------- */
function paintGoal() {
  const t = task(), L = level(); goal.hidden = false; goal.innerHTML = "";
  const d = G.el("", ""); goal.append(d);
  if (t.type === "hear") d.innerHTML = `${st.seen ? line() : "🎧 Listen to Lucía"}<small>${lvl === 0 && st.n === 0 ? "Tap the ride she names, then ¡Vamos!" : "Which ride is it? Tap it."}</small>`;
  else if (t.type === "say") d.innerHTML = L.ear ? `🎧 Listen, then build what you hear<small>${st.seen ? line() : ""}</small>` : `${english(t.p, t.thing, t.neg)}<small>${lvl === 1 && st.n === 0 ? "Tap the ride, choose gusta or gustan, then ¡Vamos!" : "Say it in Spanish."}</small>`;
  else d.innerHTML = `Plan the ride<small>${needs().map((n) => `${{ thing: "Ride", when: "When", with: "With", times: "Times" }[n]}: ${st.got[n] ? "✓" : "?"}`).join("  ·  ")}</small>`;
  if (t.type === "hear" || L.ear && t.type === "say") { button(goal, "🔊", "es-say", () => say(false), "Hear it"); button(goal, "🐢", "es-say", () => say(true), "Hear it slowly"); }
}
const needs = () => ["thing", ...["when", "with", "times"].filter((k) => task().extra[k])];
const mine = () => { const t = task(), p = level().pron ? t.p : st.p; return `${st.neg ? st.neg + " " : ""}${p || "__"} ${st.verb || "____"} ${st.thing ? name(st.thing, V()) : "…"}`.replace(/^./, (c) => c.toUpperCase()); };
function card() {
  const t = task(), L = level(); box.hidden = false; box.innerHTML = "";
  if (t.type === "hear") { box.append(G.el(st.thing ? name(st.thing, V()) : "…", "fe-line")); button(row(), "¡Vamos!", "go", go); }
  else if (t.type === "say") {
    box.append(G.el(mine(), "fe-line"));
    if (!L.pron) { const r = row(); Object.keys(WHO).forEach((k) => button(r, `${k}${lvl === 2 && st.n < 2 || st.hint ? `<small>${{ me: "I", te: "you", le: "he", nos: "we", les: "they" }[k]}</small>` : ""}`, st.p === k ? "on" : "", () => pick("p", k))); }
    const v = row(); for (const k of ["gusta", "gustan"]) button(v, k, st.verb === k ? "on" : "", () => pick("verb", k)); if (L.neg) for (const k of ["no", "nunca"]) button(v, k, st.neg === k ? "on" : "", () => pick("neg", st.neg === k ? "" : k));
    const g = row(); if (lvl > 2 && !L.pron && !st.hint) button(g, "?", "", () => { st.hint = true; st.errors += 0.5; card(); }, "Who is each word"); button(g, "¡Vamos!", "go", go);
  } else {
    box.append(G.el(st.answer || "Ask Lucía what you need to know.", "fe-line"));
    const r = row(); Object.entries(QUESTIONS).forEach(([k, q]) => button(r, tx(q, V()), "", () => question(k)));
    if (needs().every((n) => st.got[n])) button(row(), "¡Vamos!", "go", go);
  }
  if (st.note) box.append(G.el(st.note, "fe-note"));
}
function pick(what, k) { if (phase !== "call") return; st[what] = k; st.note = ""; G.sfx.play("tick"); preview(); card(); }
function tapRide(k) {
  if (phase !== "call") return;
  st.thing = k; st.note = ""; G.sfx.play("pickup"); Object.entries(W.rides).forEach(([n, r]) => (r.boost = n === k ? 1 : 0));
  const t = task(); if (t.type === "hear") sp.say(`${cap(name(k, V()))}.`); preview(); card();
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
/* as soon as there is a ride and a person, the hearts show what you are saying */
function preview() { const t = task(); if (t.type !== "say" || !st.thing) return; const p = level().pron ? t.p : st.p; if (p) shoot(st.thing, p, !!st.neg); }
function question(k) {
  if (phase !== "call") return;
  const t = task(), gives = QUESTIONS[k].gives, q = tx(QUESTIONS[k], V()); G.sfx.play("click");
  if (!needs().includes(gives)) { st.note = `You asked: ${QUESTIONS[k].en} You do not need that now.`; sp.say(q); card(); return; }
  st.got[gives] = true; st.note = "";
  const answer = gives === "thing" ? sentence("me", verbOf(t.thing), t.thing, "", V()) : tx(ANSWERS[t.extra[gives]], V());
  st.answer = `${q} → ${lvl === 4 ? answer : "🎧"}`; sp.say(q); later(() => sp.say(answer, { female: true }), 1700);
  if (gives === "thing") st.heard = answer; paintGoal(); card();
}
function go() {
  if (phase !== "call") return;
  const t = task(), L = level(), p = L.pron ? t.p : t.type === "say" ? st.p : t.p;
  if (!st.thing) { st.note = "Tap a ride first."; card(); return; }
  if (t.type === "say" && (!p || !st.verb)) { st.note = !p ? "Who is it? Choose me, te, le, nos or les." : "Now choose gusta or gustan."; card(); return; }
  if (t.type !== "say") { if (st.thing === t.thing) return ride(); return wrong(t.type === "hear" ? "Listen again. That is another ride." : "Ask what she likes, and listen."); }
  const right = p === t.p && st.verb === verbOf(st.thing) && st.thing === t.thing && st.neg === t.neg;
  if (right) { sp.say(sentence(p, st.verb, st.thing, st.neg, V())); return ride(); }
  if (st.verb !== verbOf(st.thing)) return wrong(THINGS[st.thing].many ? `${cap(name(st.thing, V()))} are several: they gustan.` : `${cap(name(st.thing, V()))} is one thing: it gusta.`);
  sp.say(sentence(p, st.verb, st.thing, st.neg, V()));
  wrong(`You said: ${english(p, st.thing, st.neg)}`);
}
function wrong(note) {
  st.errors++; st.note = note; G.sfx.play("wrong"); phase = "wait"; st.sad = performance.now() + 1500; card();
  later(() => { phase = "call"; }, 900);
}

/* ---------- aboard ---------- */
function ride() {
  const t = task(); phase = "ride"; phaseT = 0; box.hidden = true; goal.hidden = true;
  Object.values(W.rides).forEach((r) => (r.boost = 0)); W.rides[t.thing].boost = 1; W.rides[t.thing].start?.(); G.sfx.play("levelup"); confetti(40);
  big(tx(SAYS.vamos, V()), cap(name(t.thing, V())));
  later(() => { G.sfx.play("pickup"); big(tx(SAYS.guay, V())); sp.say(tx(SAYS.guay, V()), { female: true }); }, 3600);
  later(next, 6200);
}
const paintScore = () => { score.hidden = false; score.textContent = `🎟 ${st.n}/${st.tasks.length}`; };
function begin() {
  const t = task(); Object.assign(st, { thing: "", verb: "", p: "", neg: "", note: "", answer: "", got: {}, seen: false, hint: false, sad: 0 }); phase = "call"; paintScore();
  Object.values(W.rides).forEach((r) => (r.boost = 0)); paintGoal(); card();
  if (t.type === "hear" || level().ear && t.type === "say") later(() => phase === "call" && say(), 600);
}
function next() { st.n++; if (st.n < st.tasks.length) begin(); else fiesta(); }
function fiesta() {
  phase = "fiesta"; phaseT = 0; box.hidden = true; score.hidden = true; Object.values(W.rides).forEach((r) => (r.boost = 1)); confetti(130); G.sfx.play("levelup"); big("¡Olé la feria!"); sp.say(SAYS.fiesta.es);
}
function finish() {
  phase = "done"; goal.hidden = true;
  const stars = st.errors <= 1 ? 3 : st.errors <= 4 ? 2 : 1;
  const msg = ["You know what she likes.", "One gusta, several gustan.", "Me, te, le, nos, les: all delivered.", "No and nunca: nobody rides by force.", "¿Qué? ¿Cuándo? ¿Con quién? You can ask.", "The whole fair speaks your Spanish."][lvl];
  unbox(G, T, () => G.win(lvl, stars, msg, start));
}
function start(i) {
  lvl = i; timers.forEach(clearTimeout); timers = []; UI.querySelectorAll(".fe-big,.fe-conf").forEach((e) => e.remove());
  st = { n: 0, errors: 0, tasks: LEVELS[i].tasks, got: {} }; box.hidden = score.hidden = goal.hidden = true; phase = "card";
  const s = G.screen(`<h2>${LEVELS[i].title}</h2><p>${LEVELS[i].sub}</p><button type="button" class="pk-btn">▶ Play</button>`);
  s.querySelector("button").onclick = () => { G.closeScreen(); G.sfx.play("click"); music.start(); begin(); };
}

function heartMesh() {
  const s = new T.Shape(); s.moveTo(0, -0.55); s.bezierCurveTo(-0.9, 0.05, -0.55, 0.75, 0, 0.3); s.bezierCurveTo(0.55, 0.75, 0.9, 0.05, 0, -0.55);
  const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }), new T.MeshBasicMaterial({ color: 0xff2a6a }));
  const g = new T.Group(); g.add(m, glow(T, 0xff5a8a, 2, 0.45)); g.visible = false; S.scene.add(g);
  return { g, m, a: 1, from: new T.Vector3(), to: new T.Vector3(), broken: false };
}

(async () => {
  S = await stage3d(G, { sky: 0x2a0c40, fov: 48, sun: 0.7, amb: 0.85, shadow: 22 }); if (!S) return; T = S.THREE;
  S.camera.far = 500; S.camera.updateProjectionMatrix(); S.sun.color.set(0xffd0a0); S.hemi.color.set(0xc0a0ff); S.hemi.groundColor.set(0x8a5030);
  S.scene.fog = new T.Fog(0x2a0c40, 55, 130);
  W = fair(S, kit(T), still); S.sun.position.set(-8, 20, 16);
  hearts = Array.from({ length: 24 }, heartMesh);
  S.el.addEventListener("pointerdown", () => { if (!G.paused && phase === "fiesta" && phaseT > 1.5) finish(); });
  onVariant(() => { if (phase === "call") { paintGoal(); card(); } });

  const camP = new T.Vector3(), look = new T.Vector3(), at = new T.Vector3(), v3 = new T.Vector3(); let first = true, offY = 0, offX = 0;
  S.run((dt, t) => {
    const run = !G.paused; if (run) phaseT += dt;
    W.tick(t, run ? dt : 0);
    for (const h of hearts) { if (h.a >= 1) { h.g.visible = false; continue; } h.a += dt * 0.75; const u = Math.max(0, Math.min(1, h.a)); h.g.visible = h.a > 0 && phase !== "ride"; h.g.position.lerpVectors(h.from, h.to, u); h.g.position.y += Math.sin(u * Math.PI) * 4; h.m.rotation.z = h.broken ? u * 7 : Math.sin(t * 6) * 0.15; }
    const sad = !!st && st.sad > performance.now(), party = phase === "fiesta" || phase === "ride" || phase === "done";
    for (const [k, p] of Object.entries(W.people)) p.userData.tick(t + k.length, party && !still, sad);
    const side = !box.hidden && S.aspect > 1.1 ? box.offsetWidth + 8 : 0, uiH = !box.hidden && !side ? box.offsetHeight + 8 : 0;
    let fast = 2.6, wantY = 0;
    if (phase === "ride") { const s = W.rides[task().thing].seat(Math.min(1, phaseT / 6)); camP.set(...s.pos); look.set(...s.look); fast = phaseT < 0.9 ? 3.5 : 12; }
    else if (phase === "fiesta" || phase === "done") {
      const a = still ? 0 : Math.sin(phaseT * 0.25) * 0.6; camP.set(Math.sin(a) * 34, 13 + phaseT * 0.3, -4 + Math.cos(a) * 34); look.set(0, 4, -6); fast = 1.4;
      if (phase === "fiesta") { goal.hidden = phaseT < 1.5; goal.textContent = "The whole fair is lit for you! Tap to go on."; if (phaseT > 10) finish(); }
    } else {
      const a = phase === "menu" || phase === "card" ? (still ? 0.1 : Math.sin(t * 0.1) * 0.35) : 0;
      /* fit every ride and friend across the screen: higher and further back on a narrow phone */
      const tan = Math.tan((S.camera.fov * Math.PI) / 360), asp = (S.w - side) / S.h, d = Math.max(26, Math.min(44, 10 / (tan * asp)));
      camP.set(Math.sin(a) * d, d * 0.52, -3 + Math.cos(a) * d * 0.86); look.set(0, 1, -2);
      if (phase !== "menu" && phase !== "card") wantY = uiH / 2 - 20;
    }
    offY = first ? wantY : offY + (wantY - offY) * Math.min(1, dt * 5); offX += (side / 2 - offX) * Math.min(1, dt * 5);
    if (phase === "ride") offY = offX = 0;
    S.camera.setViewOffset(S.w, S.h, offX, offY, S.w, S.h);
    const k = first || (phase === "ride" && phaseT > 1) ? 1 : Math.min(1, dt * fast); first = false;
    S.camera.position.lerp(camP, k); at.lerp(look, k); S.camera.lookAt(at); S.camera.updateMatrixWorld();
    const show = !!st && (phase === "call" || phase === "wait");
    const put = (el, x, y, z) => { v3.set(x, y, z).project(S.camera); el.style.left = (v3.x * 0.5 + 0.5) * S.w + "px"; el.style.top = (-v3.y * 0.5 + 0.5) * S.h + "px"; };
    for (const [k2, b] of Object.entries(bubbles)) { b.hidden = !show; if (!show) continue; const r = W.rides[k2]; b.classList.toggle("on", st.thing === k2); put(b, r.x, k2 === "noria" ? 7 : r.top * 0.75 + 0.6, r.z); r.halo.material.opacity = st.thing === k2 ? 0.45 : 0; }
    for (const [k2, d] of Object.entries(tags)) {
      d.hidden = !show; if (!show) { continue; }
      const tk = task(), p = level().pron ? tk.p : st.p, lit = tk.type === "say" && !!p && WHO[p].who.includes(k2); d.classList.toggle("lit", lit); put(d, FRIENDS[k2][0], k2 === "yo" || k2 === "lucia" ? 4.1 : 4.8, FRIENDS[k2][1]);
    }
  });

  window.__pl = () => ({ st, phase, lvl, W, S, go: (i) => { G.closeScreen(); start(i); }, ride: tapRide, pick, ok: go, question, finish,
    solve: () => { const t = task(); if (t.type === "ask") needs().forEach((n) => question(Object.keys(QUESTIONS).find((q) => QUESTIONS[q].gives === n))); tapRide(t.thing); if (t.type === "say") { if (!level().pron) st.p = t.p; st.verb = verbOf(t.thing); st.neg = t.neg; } go(); } });
  const menu = () => { phase = "menu"; goal.hidden = box.hidden = score.hidden = true; G.menu(start, { en: "Take your friends round the Seville fair and learn gusta and gustan." }); };
  variantChip(G, sp).style.cssText = "bottom:auto;top:74px;right:8px";
  if (chosen()) menu(); else chooseVariant(G, sp, menu);
})();
