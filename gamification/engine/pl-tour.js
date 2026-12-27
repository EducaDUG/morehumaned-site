/* Show, don't tell (docs/DIEGO-STANDARDS.md 3k). Two ways to teach without instruction lists:
   comic(stage, scenes, o)  full-screen animated pictures, one idea each, a few words. scene: { art: "<svg>..", line, small?, icon? }
   tour(stage, steps, o)    a spotlight on the real game: each step zooms the game camera (step.enter) and circles a thing (step.at -> [x,y,r] in stage px).
   Both: tap to go on, Skip, spoken aloud only if sound is on. o = { lang, sfx, buttons: [[label, fn]], done } */
const css = document.createElement("style"); css.textContent = `
.tr{position:absolute;inset:0;z-index:30;box-sizing:border-box;color:#fff;font-family:system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:none;cursor:pointer;overflow:hidden}
.tr-comic{padding-bottom:70px;background:radial-gradient(circle at 50% 30%,#2a2a6a,#0a0720 75%)}
.tr-art{width:min(94%,440px);flex:0 1 auto;min-height:0;animation:tr-in .5s cubic-bezier(.2,1.5,.4,1)}.tr-art svg{width:100%;height:auto;max-height:52vh;display:block;overflow:visible}
.tr-line{margin:8px 14px 0;max-width:460px;text-align:center;font:900 clamp(22px,6.4vw,34px)/1.15 system-ui;text-shadow:0 3px 14px #000;animation:tr-up .45s}
.tr-small{margin:8px 16px 0;text-align:center;font:700 16px/1.3 system-ui;color:#ffd23f;text-shadow:0 2px 8px #000}
.tr-bar{position:absolute;left:0;right:0;bottom:12px;display:flex;justify-content:center;align-items:center;gap:12px;flex-wrap:wrap;padding:0 10px}
.tr-bar button{min-height:50px;min-width:50px;border-radius:26px;border:0;padding:0 22px;font:900 17px system-ui;background:#ffd23f;color:#1c0a20;cursor:pointer;box-shadow:0 6px 18px #0009}
.tr-bar button.ghost{background:rgba(10,8,30,.75);border:2px solid #ffffff77;color:#fff;font-weight:800;font-size:14px;padding:0 16px}
.tr.hi .tr-bar{bottom:auto;top:30px}body>.tr{position:fixed;z-index:200}.tr-dots{position:absolute;top:10px;left:0;right:0;display:flex;justify-content:center;gap:7px}.tr-dots i{width:9px;height:9px;border-radius:5px;background:#ffffff44}.tr-dots i.on{width:26px;background:#ffd23f}
.tr-hole{position:absolute;border-radius:50%;border:5px solid #ffd23f;box-shadow:0 0 0 2000px rgba(6,4,20,.68),0 0 34px 8px #ffd23f;transition:left .6s,top .6s,width .6s,height .6s;pointer-events:none;animation:tr-ring .9s infinite alternate}
.tr-cap{position:absolute;left:10px;right:10px;pointer-events:none;display:flex;flex-direction:column;align-items:center}
.tr-finger{position:absolute;font-size:52px;pointer-events:none;animation:tr-tap .8s infinite alternate;filter:drop-shadow(0 4px 6px #000)}
@keyframes tr-in{from{transform:scale(.6);opacity:0}}@keyframes tr-up{from{transform:translateY(24px);opacity:0}}@keyframes tr-ring{to{border-color:#fff}}@keyframes tr-tap{to{transform:translate(-8px,-10px) scale(.88)}}
/* moving parts inside the pictures */
.tr svg .bob{animation:tr-bob 1.6s ease-in-out infinite alternate}.tr svg .spin{transform-box:fill-box;transform-origin:center;animation:tr-spin 6s linear infinite}.tr svg .wob{transform-box:fill-box;transform-origin:center;animation:tr-wob 1.1s ease-in-out infinite alternate}
.tr svg .pop{transform-box:fill-box;transform-origin:center;animation:tr-pop .6s both cubic-bezier(.2,1.6,.4,1)}.tr svg .fly{animation:tr-fly 1.3s both ease-out}.tr svg .fill{transform-box:fill-box;transform-origin:bottom;animation:tr-fill 1.8s both}.tr svg .gone{animation:tr-gone 1s 1.1s both}.tr svg .flash{animation:tr-flash .5s 6 alternate}
@keyframes tr-bob{to{transform:translateY(-9px)}}@keyframes tr-spin{to{transform:rotate(360deg)}}@keyframes tr-wob{to{transform:scale(1.07,.94)}}@keyframes tr-pop{from{transform:scale(0);opacity:0}}@keyframes tr-fly{from{transform:translate(var(--x,0),var(--y,0));opacity:0}}@keyframes tr-fill{from{transform:scaleY(0)}}@keyframes tr-gone{to{opacity:0;transform:translateY(20px)}}@keyframes tr-flash{to{opacity:.15}}
@media (prefers-reduced-motion:reduce){.tr *,.tr-art{animation:none!important;transition:none!important}}`;
document.head.append(css);

const WORD = { en: { next: "Next \u25B6", skip: "Skip", say: "\uD83D\uDD0A" }, es: { next: "Sigue \u25B6", skip: "Saltar", say: "\uD83D\uDD0A" } };
const speak = (text, o) => { if (!o.sfx?.isOn?.() || typeof speechSynthesis === "undefined") return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/<[^>]+>/g, "").replace(/\p{Extended_Pictographic}/gu, "")); u.lang = o.lang === "es" ? "es-ES" : "en-GB"; u.rate = 0.95; speechSynthesis.speak(u); };

function run(stage, list, o, paint, cls) {
  let i = 0, raf = 0; const W = WORD[o.lang] || WORD.en, el = document.createElement("div"); el.className = "tr " + cls; el.setAttribute("role", "dialog"); el.tabIndex = -1; stage.append(el);
  const close = () => { cancelAnimationFrame(raf); if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel(); el.remove(); api.open = false; };
  const finish = (fn) => { close(); o.sfx?.play?.("click"); (fn || o.done)?.(); };
  function step() {
    const s = list[i], last = i === list.length - 1; el.innerHTML = list.length > 1 ? `<div class="tr-dots">${list.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("")}</div>` : "";
    s.enter?.(); paint(el, s, (f) => { cancelAnimationFrame(raf); const loop = () => { f(); raf = requestAnimationFrame(loop); }; loop(); });
    const bar = document.createElement("div"); bar.className = "tr-bar"; el.append(bar);
    const btn = (label, cls2, fn) => { const b = document.createElement("button"); b.type = "button"; b.className = cls2; b.textContent = label; b.onclick = (e) => { e.stopPropagation(); fn(); }; bar.append(b); return b; };
    btn(W.say, "ghost", () => speak(`${s.line}. ${s.small || ""}`, o)).setAttribute("aria-label", "Listen");
    if (!last) { btn(W.next, "", next); btn(W.skip, "ghost", () => finish(o.buttons ? o.buttons[0][1] : null)); }
    else (o.buttons || [[o.ok || (o.lang === "es" ? "\u00A1A jugar!" : "Play!"), null]]).forEach(([label, fn]) => btn(label, "", () => finish(fn)));
    speak(`${s.line}. ${s.small || ""}`, o); bar.querySelector("button:not(.ghost)")?.focus({ preventScroll: true });
  }
  const next = () => { if (i < list.length - 1) { i++; o.sfx?.play?.("whoosh"); step(); } };
  el.onclick = () => { if (i < list.length - 1) next(); };
  const api = { close, next, open: true, get i() { return i; } }; step(); return api;
}

export function comic(stage, scenes, o = {}) {
  return run(stage, scenes, o, (el, s) => {
    el.insertAdjacentHTML("beforeend", `<div class="tr-art">${s.art}</div><div class="tr-line">${s.line}</div>${s.small ? `<div class="tr-small">${s.small}</div>` : ""}`);
  }, "tr-comic");
}

export function tour(stage, steps, o = {}) {
  return run(stage, steps, o, (el, s, loop) => {
    el.insertAdjacentHTML("beforeend", `<div class="tr-hole"></div><div class="tr-cap"><div class="tr-line">${s.line}</div>${s.small ? `<div class="tr-small">${s.small}</div>` : ""}</div>${s.tap ? '<div class="tr-finger">\uD83D\uDC46</div>' : ""}`);
    const hole = el.querySelector(".tr-hole"), cap = el.querySelector(".tr-cap"), finger = el.querySelector(".tr-finger");
    loop(() => { const [x, y, r] = s.at(); el.classList.toggle("hi", y > el.clientHeight * 0.62); hole.style.left = x - r + "px"; hole.style.top = y - r + "px"; hole.style.width = hole.style.height = r * 2 + "px";
      const H = el.clientHeight, below = y < H * 0.45; cap.style.top = below ? Math.min(H - 170, y + r + 14) + "px" : ""; cap.style.bottom = below ? "" : Math.max(80, H - y + r + 14) + "px"; if (finger) { finger.style.left = x + 6 + "px"; finger.style.top = y + 8 + "px"; } });
  }, "tr-tour");
}

/* a quick picture: the game's own poster in a circle with one big moving symbol over it */
export function pic(emoji, img, move = "bob") {
  const id = "c" + Math.random().toString(36).slice(2, 7);
  return `<svg viewBox="0 0 320 260" aria-hidden="true">${img ? `<clipPath id="${id}"><circle cx="160" cy="122" r="112"/></clipPath><image href="${img}" x="48" y="10" width="224" height="224" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/><circle cx="160" cy="122" r="112" fill="none" stroke="#ffd23f" stroke-width="7"/>` : `<circle cx="160" cy="122" r="112" fill="#2a2670" stroke="#ffd23f" stroke-width="7"/>`}<g class="${move}"><text x="${img ? 250 : 160}" y="${img ? 232 : 160}" text-anchor="middle" font-size="${img ? 84 : 108}">${emoji}</text></g></svg>`;
}
