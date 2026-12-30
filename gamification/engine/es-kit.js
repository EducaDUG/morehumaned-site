/* Shared parts for the Spanish games: the Spain / Latin America choice, speech with slow replay, the phrase card
   and the variant chip. Engineering only: each game keeps its own world, rules and art.
   A phrase is { es, latam?, en, say?, sayLatam? }. `es` is the Spain form, `latam` only where it differs.
   Recorded clips: audio/clips.json maps { variant: { text: file } } (made by tools/record-es.py: Spain in Diego's voice, Latin American in Lumina's);
   a line with no recording uses the device voice. */
import { flag, LATAM } from "./es-flags.js?v=1";
const KEY = "pl-spanish-v";
export const VARIANTS = {
  es: { flag: "ES", name: "Spanish from Spain", short: "Spain", langs: ["es-ES"], sample: "¡Vale! Vamos a tomar un zumo." },
  latam: { flag: "LA", name: "Latin American Spanish", short: "Latin America", langs: ["es-419", "es-US", "es-MX", "es-CO", "es-AR", "es-CL", "es-PE"], sample: "¡Bueno! Vamos a tomar un jugo." }
};
let variant = null;
try { variant = localStorage.getItem(KEY); } catch {}
if (!VARIANTS[variant]) variant = null;
const listeners = new Set();
export const getVariant = () => variant || "es";
export const chosen = () => !!variant;
export function setVariant(v) { variant = v; try { localStorage.setItem(KEY, v); } catch {} listeners.forEach((f) => f(v)); }
export const onVariant = (f) => listeners.add(f);
/* text of a phrase in the chosen Spanish */
export const es = (p) => (getVariant() === "latam" && p.latam) || p.es;
export const other = (p) => (p.latam && p.latam !== p.es ? (getVariant() === "latam" ? { where: "Spain", text: p.es } : { where: "Latin America", text: p.latam }) : null);

const SS = typeof speechSynthesis !== "undefined" ? speechSynthesis : null;
let voices = [];
const loadVoices = () => (voices = SS ? SS.getVoices().filter((v) => /^es/i.test(v.lang)) : []);
if (SS) { loadVoices(); SS.addEventListener?.("voiceschanged", loadVoices); }
/* Speed first: a voice stored on the device starts at once, an online voice can take a second or two. */
function pickVoice(v, female) {
  if (!voices.length) loadVoices();
  const norm = (l) => l.replace("_", "-").toLowerCase(), langs = VARIANTS[v].langs.map(norm);
  let list = voices.filter((x) => langs.includes(norm(x.lang)));
  if (!list.length) list = voices.filter((x) => (v === "latam" ? norm(x.lang) !== "es-es" : true));
  if (!list.length) list = voices;
  const local = list.filter((x) => x.localService); if (local.length) list = local;
  const fem = /female|helena|elvira|laura|monica|mónica|paulina|sabina|dalia|salome|marisol|ximena|paloma/i, mal = /\bmale|pablo|alvaro|álvaro|jorge|juan|diego|raul|raúl|gonzalo|tomas/i;
  const want = female ? list.filter((x) => fem.test(x.name)) : list.filter((x) => mal.test(x.name) && !/female/i.test(x.name));
  const pool = want.length ? want : list;
  return pool.find((x) => /natural|premium|enhanced/i.test(x.name)) || pool[0];
}
export const hasVoice = () => !SS ? false : (loadVoices(), voices.length > 0);
/* wake the speech engine on the first touch anywhere, so the first real word is not the one that waits */
if (SS) addEventListener("pointerdown", () => { if (SS.speaking || SS.pending) return; const u = new SpeechSynthesisUtterance(" "); u.volume = 0; u.lang = "es-ES"; SS.speak(u); }, { once: true, capture: true });

/* createSpeaker(G, music) -> say(text, { key, slow, female, pitch }). Ducks the music, obeys the mute button. */
/* on the website the recordings come from Cloudflare (tools/r2_audio.py), so they do not fill the site; elsewhere they sit beside the game */
const clipUrl = (id, file) => (/(^|\.)morehumaned\.com$/.test(location.hostname) ? `https://media.morehumaned.com/gamification/games/${id}/audio/${file}` : `audio/${file}`);
export function createSpeaker(G, music) {
  let cur = null, keep = null, clips = null, token = 0, told = 0, lit = null, timer = 0;
  const ready = {}, player = new Audio();
  /* fetch the chosen Spanish's recordings in the background, so each line starts the moment it is asked for */
  let loading = false;
  const warm = async () => { if (loading || !clips) return; const list = Object.values(clips[getVariant()] || {}).filter((n) => !ready[n]); if (!list.length) return; loading = true; const next = async () => { for (let n; (n = list.pop()); ) { try { const url = clipUrl(G.id, n); if (url.startsWith("https:")) await fetch(url, { mode: "no-cors" }); /* another address: just fill the browser's cache */ else { const r = await fetch(url); if (r.ok) ready[n] = URL.createObjectURL(await r.blob()); } ready[n] ||= url; } catch {} } }; await Promise.all([next(), next()]); loading = false; };
  fetch("audio/clips.json").then((r) => (r.ok ? r.json() : null)).then((j) => { clips = j; setTimeout(warm, 2500); }).catch(() => {});
  onVariant(warm);
  const quiet = () => { clearTimeout(timer); lit?.classList.remove("on"); lit = null; music?.duck?.(false); };
  const stop = () => { token++; if (cur) { cur.onended = cur.onerror = null; cur.pause(); } cur = null; if (SS && (SS.speaking || SS.pending)) SS.cancel(); quiet(); };
  G.sfx.onChange((on) => !on && stop());
  function say(text, { key, slow = false, female = false, pitch } = {}) {
    if (!G.sfx.isOn()) { if (performance.now() - told > 8000) { told = performance.now(); G.toast("Sound is off. Tap the speaker at the top to hear Spanish.", 2600); } return; }
    stop(); const mine = ++token, v = getVariant(), end = () => mine === token && quiet();
    const b = document.activeElement; if (b?.matches?.(".es-say,.hear")) { lit = b; b.classList.add("on"); }
    music?.duck?.(true);
    const synth = (plain) => {
      if (!SS || mine !== token) return end();
      const u = (keep = new SpeechSynthesisUtterance(text)), vo = plain ? null : pickVoice(v, female);
      u.lang = vo?.lang || VARIANTS[v].langs[0]; if (vo) u.voice = vo;
      u.rate = slow ? 0.6 : 0.95; u.pitch = pitch ?? (female ? 1.15 : 0.95); u.onend = u.onerror = end; u.onstart = () => clearTimeout(timer);
      SS.speak(u); SS.resume();
      /* some browsers swallow the line after a cancel: if nothing has started, say it again with the default voice */
      if (!plain) timer = setTimeout(() => { if (mine === token && !SS.speaking) { SS.cancel(); synth(true); } }, 700);
    };
    /* a line with the player's own name cannot be recorded ahead: with no voice on the device, at least say the recorded opening */
    const file = clips?.[v]?.[text] || (text.includes("Me llamo ") && !hasVoice() ? clips?.[v]?.["Me llamo."] : null);
    if (!file) return synth();
    cur = player; cur.src = ready[file] || clipUrl(G.id, file); cur.defaultPlaybackRate = cur.playbackRate = slow ? 0.7 : pitch > 1.4 ? 1.5 : 1;
    cur.onended = end; cur.onerror = () => synth(); cur.play().catch(() => synth());
  }
  return { say, stop };
}

/* The premium look of the Spanish games: deep ink, gold hairlines, glass, Fraunces titles and Public Sans text. */
const FONT = (n) => new URL(`./site/fonts/${n}`, import.meta.url).href;
const SERIF = '"EsSerif",Georgia,serif', SANS = '"EsSans",system-ui,sans-serif';
const GOLD = "linear-gradient(180deg,#fbe7b0 0%,#e9c46a 48%,#c99a3b 100%)", INK = "linear-gradient(165deg,rgba(38,31,66,.94),rgba(14,11,28,.96))";
const CSS = `
@font-face{font-family:"EsSerif";font-weight:300 900;font-display:swap;src:url(${FONT("fraunces-latin-1.woff2")}) format("woff2")}
@font-face{font-family:"EsSans";font-weight:300 900;font-display:swap;src:url(${FONT("public-sans-latin-3.woff2")}) format("woff2")}
body{font-family:${SANS}}
.pk-top{background:linear-gradient(180deg,#1b1632,#110d22);border-bottom:1px solid #c99a3b80;box-shadow:0 2px 18px #0008}
.pk-top h1{font:600 1.12rem/1.15 ${SERIF};letter-spacing:.02em;color:#fbe7b0}
.pk-top a,.pk-top button,#pk-help{color:#f3d58e;border:1px solid #c99a3b99;box-shadow:none;font-family:${SANS}}.pk-top a{border-color:transparent}
.pk-bar{background:linear-gradient(180deg,#171230,#0d0a1b);border-top:1px solid #c99a3b80;gap:10px}
.pk-btn{font:700 1rem ${SANS};letter-spacing:.03em;border-radius:999px;background:${GOLD};color:#2a1a06;border:1px solid #fff3cf;box-shadow:0 6px 18px #0007,inset 0 1px 0 #fff9}
.pk-btn.alt{background:${INK};color:#f6e3b4;border:1px solid #c99a3baa;box-shadow:0 6px 18px #0007,inset 0 1px 0 #ffffff1f}
.pk-btn:active{box-shadow:0 2px 8px #0007}
.pk-screen{background:radial-gradient(ellipse at 50% 30%,rgba(62,44,96,.55),rgba(8,6,18,.92));backdrop-filter:blur(7px) saturate(1.2)}
.pk-screen>.pk-card{max-width:30rem;padding:24px 20px;border-radius:26px;background:${INK};border:1px solid #c99a3b8c;box-shadow:0 30px 70px #000a,inset 0 1px 0 #ffffff24;margin:auto}
.pk-card h2{font:600 clamp(1.6rem,6vw,2.3rem)/1.15 ${SERIF};color:#fbe7b0;letter-spacing:.01em}
.pk-card h2::after{content:"";display:block;width:64px;height:2px;margin:12px auto 4px;background:linear-gradient(90deg,transparent,#e9c46a,transparent)}
.pk-card p{color:#ded8ee}
.pk-lv{border-radius:20px;border:1px solid #c99a3b66;background:linear-gradient(165deg,#3a305e,#1d1736);font:600 1.6rem ${SERIF};color:#f6e3b4;box-shadow:0 8px 20px #0007,inset 0 1px 0 #ffffff22}
.pk-lv.next{background:${GOLD};color:#2a1a06;border-color:#fff3cf;box-shadow:0 0 0 4px #e9c46a33,0 10px 24px #000a}.pk-lv.next small{color:#6a4710}
.pk-toast,.pk-hud>*{background:${INK};border:1px solid #c99a3b80;border-radius:16px;box-shadow:0 10px 26px #0008;font-family:${SANS}}
.es-chip{position:absolute;right:10px;bottom:10px;z-index:14;min-height:42px;border-radius:999px;border:1px solid #c99a3bcc;background:${INK};color:#fbe7b0;font:700 13px ${SANS};padding:0 14px 0 9px;display:flex;align-items:center;gap:8px;pointer-events:auto;cursor:pointer;box-shadow:0 8px 20px #0008}
.es-chip .es-flag{width:28px;height:19px;border-radius:4px}
.es-flag{display:block;width:30px;height:20px;border-radius:4px;flex:none;box-shadow:0 2px 6px #0008,0 0 0 1px #ffffff40}
.es-pick{position:absolute;inset:0;z-index:30;display:flex;overflow:auto;padding:14px;background:radial-gradient(ellipse at 50% 20%,rgba(74,50,112,.62),rgba(8,6,18,.94));backdrop-filter:blur(8px) saturate(1.2)}
.es-pick>div{width:min(100%,780px);margin:auto;text-align:center;color:#fff;font-family:${SANS}}
.es-kicker{font:700 11px ${SANS};letter-spacing:.34em;text-transform:uppercase;color:#d9b660;margin-bottom:6px}
.es-pick h2{font:600 clamp(28px,6vw,42px)/1.1 ${SERIF};margin:0;color:#fbe7b0;text-shadow:0 4px 24px #000a}
.es-pick p{margin:8px 0 18px;font:400 14px/1.45 ${SANS};color:#d8d2ea}
.es-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px}
.es-opt{position:relative;display:flex;flex-direction:column;border-radius:24px;background:${INK};border:1px solid #c99a3b73;box-shadow:0 24px 50px #0009,inset 0 1px 0 #ffffff24;padding:16px;text-align:left;transition:transform .25s,border-color .25s,box-shadow .25s;cursor:pointer}
.es-opt:hover,.es-opt:focus-within{transform:translateY(-4px);border-color:#f3d58e;box-shadow:0 30px 60px #000b,0 0 0 1px #f3d58e66,0 0 40px #e9c46a33}
.es-opt.on{border-color:#f3d58e}
.es-flags .es-flag{width:40px;height:27px}
.es-flags{min-height:104px;display:flex;flex-wrap:wrap;gap:7px;justify-content:center;align-content:center;margin-bottom:12px}
.es-flags.one .es-flag{width:156px;height:104px;border-radius:10px;box-shadow:0 12px 26px #000a,0 0 0 1px #ffffff55}
.es-opt h3{margin:0;font:600 22px/1.2 ${SERIF};color:#fff6dc}
.es-opt q{display:block;margin:5px 0 14px;font:italic 400 15px ${SERIF};color:#c9c1e2}
.es-acts{display:flex;gap:10px;margin-top:auto}
.es-acts button{min-height:50px;border-radius:999px;cursor:pointer;font:700 15px ${SANS};letter-spacing:.03em}
.es-acts .go{flex:1;background:${GOLD};border:1px solid #fff3cf;color:#2a1a06;box-shadow:0 8px 20px #0007,inset 0 1px 0 #fff9}
.es-acts .hear{padding:0 18px;background:transparent;border:1px solid #c99a3baa;color:#f6e3b4}
.es-say.on,.es-acts .hear.on{animation:esp .7s ease-in-out infinite}@keyframes esp{50%{transform:scale(1.12);box-shadow:0 0 0 6px #e9c46a55}}
.es-say:active,.es-acts button:active{transform:scale(.92)}
.es-chip i{font-style:normal;font-weight:600;opacity:.65;text-decoration:underline}
.es-say{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;border-radius:999px;border:1px solid #c99a3b;background:linear-gradient(180deg,#fff,#f6ead0);font-size:18px;cursor:pointer;color:#3a1c12;box-shadow:0 3px 10px #0003}
@media(max-width:640px){.es-pick{padding:10px}.es-pick p{margin:6px 0 12px}.es-opt{padding:12px}.es-flags{min-height:0;margin-bottom:8px;gap:5px}.es-flags .es-flag{width:27px;height:18px}.es-flags.one .es-flag{width:96px;height:64px}.es-opt q{margin:3px 0 10px}.es-acts button{min-height:46px}}`;
let styled = false;
const style = () => { if (styled) return; styled = true; document.head.insertAdjacentHTML("beforeend", `<style>${CSS}</style>`); };

/* The choice is saved in this browser and shared by every Spanish game, so it is asked only once. */
/* The chooser. Both choices are fully correct; players can change it any time with the chip. */
export function chooseVariant(G, speaker, done) {
  style(); const box = G.el("", "es-pick");
  const art = { es: `<div class="es-flags one">${flag("es")}</div>`, latam: `<div class="es-flags">${LATAM.map(flag).join("")}</div>` };
  box.innerHTML = `<div role="dialog" aria-label="Choose your Spanish"><div class="es-kicker">Tu español</div><h2>Which Spanish?</h2><p>Both are right. Pick one. We remember it on this device, and you can change it at any time.</p><div class="es-cards">${Object.entries(VARIANTS).map(([k, v]) => `<div class="es-opt ${variant === k ? "on" : ""}" data-card="${k}">${art[k]}<h3>${v.name}</h3><q lang="es">${v.sample}</q><div class="es-acts"><button type="button" class="go" data-v="${k}">Choose ${v.short}</button><button type="button" class="hear" data-h="${k}" aria-label="Hear ${v.name}">🔊 Listen</button></div></div>`).join("")}</div></div>`;
  G.stage.append(box);
  const pick = (k) => { speaker.stop(); setVariant(k); G.sfx.play("click"); box.remove(); done && done(); };
  box.querySelectorAll("[data-h]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const was = variant; variant = b.dataset.h; speaker.say(VARIANTS[b.dataset.h].sample, { key: "sample" }); variant = was; }));
  box.querySelectorAll("[data-v]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); pick(b.dataset.v); }));
  box.querySelectorAll("[data-card]").forEach((c) => (c.onclick = () => pick(c.dataset.card)));
}
export function variantChip(G, speaker) {
  style(); const b = document.createElement("button"); b.type = "button"; b.className = "es-chip";
  const paint = () => { const v = getVariant(); b.innerHTML = `${(v === "es" ? ["es"] : ["mx", "co", "ar"]).map(flag).join("")}<span>${VARIANTS[v].short} <i>change</i></span>`; }; paint(); onVariant(paint);
  b.onclick = () => { if (!G.stage.querySelector(".es-pick")) chooseVariant(G, speaker); }; G.stage.append(b); return b;
}
export function sayButton(speaker, text, opts = {}) {
  style(); const b = document.createElement("button"); b.type = "button"; b.className = "es-say"; b.textContent = opts.slow ? "🐢" : "🔊"; b.setAttribute("aria-label", opts.slow ? "Hear it slowly" : "Hear it");
  b.onclick = (e) => { e.stopPropagation(); speaker.say(typeof text === "function" ? text() : text, opts); }; return b;
}
