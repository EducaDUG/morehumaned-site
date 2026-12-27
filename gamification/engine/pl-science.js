/* The science instruments (standards 3z): the real quantities behind the game, live, with their units and how
   they are worked out. A strip of its own under the play area, so it never covers anything you look at or tap.
   science(G, (u) => [{ k: {en,es}, v: "72 km/h", f: "180 m \u00F7 9 s", why: {en,es} }] or null)
   u converts to the player's units; tap a card for one line on what it means. */
const css = document.createElement("style"); css.textContent = `
.pl-sci{flex:none;display:flex;gap:5px;align-items:stretch;padding:4px 6px;background:#0b1020;border-top:2px solid #ffd23f55;color:#fff;font-family:system-ui;min-height:48px;overflow-x:auto}
.pl-sci[hidden]{display:none}
.pl-sci button{font:inherit;color:inherit;cursor:pointer;border-radius:10px;border:1px solid #ffffff2a;background:#151d38;padding:2px 7px;text-align:center;line-height:1.15}
.pl-sci .q{flex:1 1 0;min-width:96px;display:flex;flex-direction:column;justify-content:center}
.pl-sci small{font-size:10px;font-weight:700;color:#9fb4ff;white-space:nowrap}
.pl-sci b{font:900 16px system-ui;color:#ffd23f;white-space:nowrap}
.pl-sci i{font:600 10px system-ui;color:#cfe9ff;white-space:nowrap}
.pl-sci .u{flex:none;min-width:44px;font:900 11px system-ui}
.pl-sci-why{position:absolute;left:8px;right:8px;top:30%;z-index:45;pointer-events:none;text-align:center;font:800 15px/1.35 system-ui;color:#fff;background:rgba(8,10,26,.95);border:2px solid #ffd23f;border-radius:14px;padding:10px}`;
document.head.append(css);

const locale = (typeof navigator !== "undefined" && navigator.language) || "en";
const UK = /en-GB/i.test(locale), US = /en-US/i.test(locale);
let imperial; try { imperial = localStorage.getItem("pl-units"); } catch {}
imperial = imperial ? imperial === "imperial" : US || UK;

const num = (x, d = 0) => (Number.isFinite(x) ? x.toFixed(d) : "\u2013");
export const units = {
  get imperial() { return imperial; },
  n: num,
  speed: (ms) => (imperial ? `${num(ms * 2.23694)} mph` : `${num(ms * 3.6)} km/h`),
  dist: (m) => (imperial ? (m < 800 ? `${num(m * 3.28084)} ft` : `${num(m / 1609.34, 1)} mi`) : m < 1000 ? `${num(m)} m` : `${num(m / 1000, 1)} km`),
  temp: (c, d = 0) => (imperial && !UK ? `${num(c * 1.8 + 32, d)} \u00B0F` : `${num(c, d)} \u00B0C`),
  /* fuel economy from litres per 100 km: miles per gallon (bigger is better) or L/100 km (smaller is better) */
  economy: (l100) => (imperial ? (l100 < 0.5 ? "\u221E mpg" : `${num((UK ? 282.48 : 235.21) / l100)} mpg`) : `${num(l100, 1)} L/100 km`),
};

export function science(G, read) {
  const bar = document.createElement("div"); bar.className = "pl-sci"; bar.hidden = true; G.stage.after(bar);
  let last = "", pop = null, list = [];
  const t = (o) => (o && typeof o === "object" ? o[G.lang] ?? o.en : o || "");
  bar.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return; G.sfx.play("click");
    if (b.classList.contains("u")) { imperial = !imperial; try { localStorage.setItem("pl-units", imperial ? "imperial" : "metric"); } catch {} last = ""; return tick(); }
    const q = list[+b.dataset.i]; if (!q?.why) return; pop?.remove(); pop = document.createElement("div"); pop.className = "pl-sci-why"; pop.textContent = t(q.why); G.stage.append(pop); const me = pop; setTimeout(() => me.remove(), 4200);
  };
  function tick() {
    let out = null;
    try { if (!G.stage.querySelector(".pk-screen, .st3, .ex-pick, .ws-lesson3")) out = read(units); } catch {}
    bar.hidden = !out || !out.length; if (bar.hidden) return;
    list = out;
    const html = out.map((q, i) => `<button type="button" class="q" data-i="${i}"><small>${t(q.k)}</small><b>${q.v}</b>${q.f ? `<i>${t(q.f)}</i>` : ""}</button>`).join("") + (out.some((q) => q.u) ? `<button type="button" class="u" aria-label="${G.lang === "es" ? "Cambiar unidades" : "Change units"}">\u21C4<br>${imperial ? "mi" : "km"}</button>` : "");
    if (html !== last) { last = html; bar.innerHTML = html; }
  }
  setInterval(tick, 200);
  return { tick };
}
