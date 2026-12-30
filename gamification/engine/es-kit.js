/* Shared parts for the Spanish games: the Spain / Latin America choice, speech with slow replay, the phrase card
   and the variant chip. Engineering only: each game keeps its own world, rules and art.
   A phrase is { es, latam?, en, say?, sayLatam? }. `es` is the Spain form, `latam` only where it differs.
   Recorded clips: games/<id>/audio/<es|latam>-<key>.mp3 are used when listed in audio/clips.json; otherwise the device voice. */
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
function pickVoice(v, female) {
  loadVoices();
  const norm = (l) => l.replace("_", "-").toLowerCase(), langs = VARIANTS[v].langs.map(norm);
  let list = voices.filter((x) => langs.includes(norm(x.lang)));
  if (!list.length) list = voices.filter((x) => (v === "latam" ? norm(x.lang) !== "es-es" : true));
  if (!list.length) list = voices;
  const fem = /female|helena|elvira|laura|monica|mónica|paulina|sabina|dalia|salome|marisol|ximena|paloma/i, mal = /male|pablo|alvaro|álvaro|jorge|juan|diego|raul|raúl|gonzalo|tomas/i;
  const want = female ? list.filter((x) => fem.test(x.name)) : list.filter((x) => mal.test(x.name) && !/female/i.test(x.name));
  const pool = want.length ? want : list;
  return pool.find((x) => /natural|online|google|premium|enhanced/i.test(x.name)) || pool[0];
}
export const hasVoice = () => !SS ? false : (loadVoices(), voices.length > 0);

/* createSpeaker(G, music) -> say(text, { key, slow, female, pitch }). Ducks the music, obeys the mute button. */
export function createSpeaker(G, music) {
  let cur = null, clips = null, token = 0;
  fetch("audio/clips.json").then((r) => (r.ok ? r.json() : null)).then((j) => (clips = j)).catch(() => {});
  const stop = () => { token++; cur && cur.pause(); cur = null; SS && SS.cancel(); music?.duck?.(false); };
  G.sfx.onChange((on) => !on && stop());
  function say(text, { key, slow = false, female = false, pitch } = {}) {
    if (!G.sfx.isOn()) return;
    stop(); const mine = ++token, v = getVariant(), end = () => mine === token && music?.duck?.(false);
    music?.duck?.(true);
    const synth = () => {
      if (!SS || mine !== token) return end();
      const u = new SpeechSynthesisUtterance(text), vo = pickVoice(v, female);
      u.lang = vo?.lang || VARIANTS[v].langs[0]; if (vo) u.voice = vo;
      u.rate = slow ? 0.55 : 0.9; u.pitch = pitch ?? (female ? 1.15 : 0.95); u.onend = u.onerror = end; SS.speak(u);
    };
    if (key && clips && clips.includes(`${v}-${key}`)) { cur = new Audio(`audio/${v}-${key}.mp3`); cur.playbackRate = slow ? 0.7 : 1; cur.onended = end; cur.onerror = synth; cur.play().catch(synth); } else synth();
  }
  return { say, stop };
}

const CSS = `
.es-chip{position:absolute;right:8px;bottom:8px;z-index:14;min-height:40px;border-radius:20px;border:2px solid #ffd98a;background:rgba(30,16,20,.9);color:#fff;font:800 13px system-ui;padding:0 12px;display:flex;align-items:center;gap:6px;pointer-events:auto}
.es-pick{position:absolute;inset:0;z-index:30;background:linear-gradient(180deg,rgba(20,14,40,.72),rgba(20,10,10,.88));display:flex;align-items:center;justify-content:center;padding:14px;overflow:auto}
.es-pick>div{width:min(100%,420px);text-align:center;color:#fff;font-family:system-ui}
.es-pick h2{font:900 22px system-ui;margin:0 0 4px}.es-pick p{margin:0 0 12px;font:600 14px/1.35 system-ui;opacity:.9}
.es-opt{display:flex;gap:8px;margin-bottom:10px;align-items:stretch}.es-opt>button{border-radius:14px;border:3px solid #ffd98a;background:#fff8e8;color:#3a1c12;cursor:pointer;min-height:64px}
.es-opt .go{flex:1;text-align:left;padding:8px 14px;font:900 17px system-ui}.es-opt .go small{display:block;font:700 13px system-ui;opacity:.75}
.es-opt .go.on{background:#ffd98a}.es-opt .hear{width:64px;font-size:22px}
.es-say{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;border-radius:12px;border:2px solid #8a4a22;background:#fff;font-size:18px;cursor:pointer;color:#3a1c12}`;
let styled = false;
const style = () => { if (styled) return; styled = true; document.head.insertAdjacentHTML("beforeend", `<style>${CSS}</style>`); };

/* The chooser. Both choices are fully correct; players can change it any time with the chip. */
export function chooseVariant(G, speaker, done) {
  style(); const box = G.el("", "es-pick");
  box.innerHTML = `<div role="dialog" aria-label="Choose your Spanish"><h2>Which Spanish?</h2><p>Both are right. Pick one to learn. You can change it at any time.</p>${Object.entries(VARIANTS).map(([k, v]) => `<div class="es-opt"><button type="button" class="go ${variant === k ? "on" : ""}" data-v="${k}">${v.name}<small>${v.sample}</small></button><button type="button" class="hear" data-h="${k}" aria-label="Hear ${v.short}">🔊</button></div>`).join("")}</div>`;
  G.stage.append(box);
  box.querySelectorAll("[data-h]").forEach((b) => (b.onclick = () => { const was = variant; variant = b.dataset.h; speaker.say(VARIANTS[b.dataset.h].sample, { key: "sample" }); variant = was; }));
  box.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => { speaker.stop(); setVariant(b.dataset.v); G.sfx.play("click"); box.remove(); done && done(); }));
}
export function variantChip(G, speaker) {
  style(); const b = document.createElement("button"); b.type = "button"; b.className = "es-chip";
  const paint = () => (b.textContent = "🗣 " + VARIANTS[getVariant()].short); paint(); onVariant(paint);
  b.onclick = () => { if (!G.stage.querySelector(".es-pick")) chooseVariant(G, speaker); }; G.stage.append(b); return b;
}
export function sayButton(speaker, text, opts = {}) {
  style(); const b = document.createElement("button"); b.type = "button"; b.className = "es-say"; b.textContent = opts.slow ? "🐢" : "🔊"; b.setAttribute("aria-label", opts.slow ? "Hear it slowly" : "Hear it");
  b.onclick = (e) => { e.stopPropagation(); speaker.say(typeof text === "function" ? text() : text, opts); }; return b;
}
