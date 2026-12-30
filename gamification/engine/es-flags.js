/* Flags for the Spanish games, drawn as SVG (emoji flags do not show on Windows). Emblems are simplified for small sizes.
   viewBox 60 x 40. flag(code) -> an <svg> string with the country's name as its label. */
const r = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
const c = (x, y, rad, f, x2 = "") => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}" ${x2}/>`;
const h = (...cols) => { const u = cols.reduce((a, [, k = 1]) => a + k, 0); let y = 0; return cols.map(([f, k = 1]) => { const hh = (40 * k) / u, s = r(0, y, 60, hh + 0.2, f); y += hh; return s; }).join(""); };
const v = (...cols) => cols.map((f, i) => r((60 / cols.length) * i, 0, 60 / cols.length + 0.2, 40, f)).join("");
const star = (x, y, k, f, rot = 0) => `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${k})" d="M0-10L2.35-3.1L9.5-3.1L3.7 1.2L5.9 8.1L0 3.9L-5.9 8.1L-3.7 1.2L-9.5-3.1L-2.35-3.1Z" fill="${f}"/>`;
const wreath = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-5 3a6 6 0 0 0 10 0" fill="none" stroke="#2e7d32" stroke-width="1.6"/>${c(0, -0.5, 3, "#c9a227")}${c(0, -0.5, 1.6, "#2b78c4")}</g>`;
const sun = (x, y, rad, rays = 16) => Array.from({ length: rays }, (_, i) => { const a = (i / rays) * 6.283; return `<line x1="${x}" y1="${y}" x2="${x + Math.cos(a) * rad * 1.75}" y2="${y + Math.sin(a) * rad * 1.75}" stroke="#f2b417" stroke-width="${rad * 0.28}"/>`; }).join("") + c(x, y, rad, "#f7c325", 'stroke="#b07a10" stroke-width=".4"');
const crest = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-5-6h10v7q0 5-5 6q-5-1-5-6Z" fill="#b3122b" stroke="#c9a227" stroke-width="1"/><path d="M-5-6h5v6h-5Z M0 0h5v1q0 4-5 6Z" fill="#c9a227" opacity=".85"/>${c(0, 0, 1.6, "#1d4f91")}<path d="M-4.5-7l1-3.5l2 2l1.5-2.5l1.5 2.5l2-2l1 3.5Z" fill="#c9a227"/>${r(-8.6, -5, 1.8, 11, "#d9d9d9")}${r(6.8, -5, 1.8, 11, "#d9d9d9")}</g>`;

export const FLAGS = {
  es: ["Spain", h(["#aa151b"], ["#f1bf00", 2], ["#aa151b"]) + crest(18, 20, 1)],
  mx: ["Mexico", v("#006847", "#fff", "#ce1126") + wreath(30, 20, 1.25) + `<path d="M26 17q4-5 8 0l-3 4h-3Z" fill="#8a5a2a"/>`],
  gt: ["Guatemala", v("#4997d0", "#fff", "#4997d0") + wreath(30, 20, 1.2)],
  hn: ["Honduras", h(["#18c3df"], ["#fff"], ["#18c3df"]) + [[30, 20], [24, 17], [36, 17], [24, 23], [36, 23]].map(([x, y]) => star(x, y, 0.22, "#18a8c4")).join("")],
  sv: ["El Salvador", h(["#0f47af"], ["#fff"], ["#0f47af"]) + `<path d="M30 15.5L34.5 23.5H25.5Z" fill="#7fb8e8" stroke="#c9a227" stroke-width=".9"/>` + wreath(30, 20.5, 0.9)],
  ni: ["Nicaragua", h(["#0067c6"], ["#fff"], ["#0067c6"]) + `<path d="M30 15.5L34.5 23.5H25.5Z" fill="#fff" stroke="#c9a227" stroke-width=".9"/><path d="M27 23l2-3 1.5 1.5 1.5-2 1.5 3.5Z" fill="#2e7d32"/>`],
  cr: ["Costa Rica", h(["#002b7f"], ["#fff"], ["#ce1126", 2], ["#fff"], ["#002b7f"])],
  pa: ["Panama", r(0, 0, 30, 20, "#fff") + r(30, 0, 30, 20, "#d21034") + r(0, 20, 30, 20, "#005293") + r(30, 20, 30, 20, "#fff") + star(15, 10, 0.55, "#005293") + star(45, 30, 0.55, "#d21034")],
  cu: ["Cuba", h(["#002a8f"], ["#fff"], ["#002a8f"], ["#fff"], ["#002a8f"]) + `<path d="M0 0L34.6 20L0 40Z" fill="#cf142b"/>` + star(11.5, 20, 0.62, "#fff")],
  do: ["Dominican Republic", r(0, 0, 60, 40, "#fff") + r(0, 0, 25.5, 16, "#002d62") + r(34.5, 0, 25.5, 16, "#ce1126") + r(0, 24, 25.5, 16, "#ce1126") + r(34.5, 24, 25.5, 16, "#002d62") + wreath(30, 20, 0.75)],
  pr: ["Puerto Rico", h(["#ed0000"], ["#fff"], ["#ed0000"], ["#fff"], ["#ed0000"]) + `<path d="M0 0L34.6 20L0 40Z" fill="#0050f0"/>` + star(11.5, 20, 0.62, "#fff")],
  co: ["Colombia", h(["#fcd116", 2], ["#003893"], ["#ce1126"])],
  ve: ["Venezuela", h(["#ffcc00"], ["#00247d"], ["#cf142b"]) + Array.from({ length: 8 }, (_, i) => { const a = Math.PI * (1.12 + (i / 7) * 0.76); return star(30 + Math.cos(a) * 11, 27 + Math.sin(a) * 10, 0.17, "#fff"); }).join("")],
  ec: ["Ecuador", h(["#ffd100", 2], ["#0072ce"], ["#ef3340"]) + wreath(30, 20, 1.3) + `<path d="M22 13q8-5 16 0l-8 2Z" fill="#3a2a1a"/>`],
  pe: ["Peru", v("#d91023", "#fff", "#d91023")],
  bo: ["Bolivia", h(["#d52b1e"], ["#f9e300"], ["#007934"]) + wreath(30, 20, 1)],
  py: ["Paraguay", h(["#d52b1e"], ["#fff"], ["#0038a8"]) + c(30, 20, 5, "none", 'stroke="#2e7d32" stroke-width="1.1"') + star(30, 20, 0.22, "#f2b417")],
  uy: ["Uruguay", h(["#fff"], ["#0038a8"], ["#fff"], ["#0038a8"], ["#fff"], ["#0038a8"], ["#fff"], ["#0038a8"], ["#fff"]) + r(0, 0, 24, 22.3, "#fff") + sun(12, 11, 3.6)],
  ar: ["Argentina", h(["#74acdf"], ["#fff"], ["#74acdf"]) + sun(30, 20, 3)],
  cl: ["Chile", r(0, 0, 60, 20, "#fff") + r(0, 20, 60, 20, "#d52b1e") + r(0, 0, 20, 20, "#0039a6") + star(10, 10, 0.55, "#fff")]
};
/* north to south */
export const LATAM = ["mx", "gt", "hn", "sv", "ni", "cr", "pa", "cu", "do", "pr", "co", "ve", "ec", "pe", "bo", "py", "uy", "ar", "cl"];
export const flag = (code) => `<svg class="es-flag" viewBox="0 0 60 40" role="img" aria-label="${FLAGS[code][0]}"><title>${FLAGS[code][0]}</title>${FLAGS[code][1]}</svg>`;
