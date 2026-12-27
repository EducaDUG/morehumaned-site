/* The heart diagram: a front view of a cutaway heart with lungs and body, drawn in SVG. As in every anatomy book,
   the heart's RIGHT side is on YOUR left. ORDER is one full loop of the blood; ROUTE gives the drawing path of each step. */
export const ORDER = ["vena", "ra", "tv", "rv", "pv", "pa", "lungs", "pvein", "la", "mv", "lv", "av", "aorta", "organs"];
export const PARTS = {
  vena: { c: "#4f7cff", en: ["Vena cava", "The body's biggest veins bring back used, oxygen-poor blood."], es: ["Vena cava", "Las venas más grandes traen la sangre usada, pobre en oxígeno."] },
  ra: { c: "#4f7cff", en: ["Right atrium", "The first room. It collects blood from the body."], es: ["Aurícula derecha", "La primera sala. Recoge la sangre del cuerpo."] },
  tv: { c: "#9fb4ff", en: ["Tricuspid valve", "Three flaps. Blood goes down into the ventricle and cannot come back."], es: ["Válvula tricúspide", "Tres solapas. La sangre baja al ventrículo y no puede volver."] },
  rv: { c: "#4f7cff", en: ["Right ventricle", "A pump. It squeezes blood to the lungs."], es: ["Ventrículo derecho", "Una bomba. Empuja la sangre a los pulmones."] },
  pv: { c: "#9fb4ff", en: ["Pulmonary valve", "The exit door towards the lungs."], es: ["Válvula pulmonar", "La puerta de salida hacia los pulmones."] },
  pa: { c: "#4f7cff", en: ["Pulmonary artery", "An artery leaves the heart. This one carries blue blood to the lungs."], es: ["Arteria pulmonar", "Una arteria sale del corazón. Esta lleva sangre azul a los pulmones."] },
  lungs: { c: "#c77dff", en: ["Lungs", "Tiny capillaries wrap air sacs. Take oxygen, drop carbon dioxide."], es: ["Pulmones", "Capilares diminutos rodean bolsas de aire. Coges oxígeno y sueltas CO₂."] },
  pvein: { c: "#ff4d5e", en: ["Pulmonary vein", "A vein returns to the heart. This one carries bright red blood."], es: ["Vena pulmonar", "Una vena vuelve al corazón. Esta lleva sangre roja brillante."] },
  la: { c: "#ff4d5e", en: ["Left atrium", "Collects the fresh blood from the lungs."], es: ["Aurícula izquierda", "Recoge la sangre fresca de los pulmones."] },
  mv: { c: "#ffb0b8", en: ["Mitral valve", "Two flaps between the left atrium and ventricle."], es: ["Válvula mitral", "Dos solapas entre la aurícula y el ventrículo izquierdos."] },
  lv: { c: "#ff4d5e", en: ["Left ventricle", "The strongest pump. Its thick wall pushes blood round the whole body."], es: ["Ventrículo izquierdo", "La bomba más fuerte. Su pared gruesa empuja la sangre a todo el cuerpo."] },
  av: { c: "#ffb0b8", en: ["Aortic valve", "The last door before the body."], es: ["Válvula aórtica", "La última puerta antes del cuerpo."] },
  aorta: { c: "#ff4d5e", en: ["Aorta", "The biggest artery. It branches to every organ."], es: ["Aorta", "La arteria más grande. Se divide hacia todos los órganos."] },
  organs: { c: "#e0609a", en: ["Body capillaries", "So thin that cells pass in single file. Oxygen leaves, CO₂ enters."], es: ["Capilares del cuerpo", "Tan finos que las células pasan en fila. Sale oxígeno y entra CO₂."] }
};
export const ROUTE = {
  vena: "M92 388 C60 380 58 300 78 262 C90 238 108 232 132 232", ra: "M132 232 C150 225 158 236 148 252", tv: "M148 252 L150 268", rv: "M150 268 C150 300 165 318 172 300", pv: "M172 300 C178 282 176 258 172 240",
  pa: "M172 240 C168 200 150 170 116 150 C100 142 90 128 86 114", lungs: "M86 114 C60 60 120 40 180 62 C240 40 300 60 274 114", pvein: "M274 114 C270 150 262 180 236 206", la: "M236 206 C222 214 212 222 214 234", mv: "M214 234 L214 254", lv: "M214 254 C216 296 196 322 190 296", av: "M190 296 C186 278 184 258 188 238",
  aorta: "M188 238 C188 190 214 168 244 182 C276 200 296 250 298 300 C300 340 292 364 268 388", organs: "M268 388 C230 410 130 410 92 388"
};
const HEART = "M180 196 C230 160 290 196 276 262 C266 310 220 352 184 374 C140 350 96 312 88 262 C78 196 134 162 180 196 Z";
export function diagram(lang, labels = true) {
  const room = (id, d) => `<path data-p="${id}" class="hr-room" d="${d}" fill="${PARTS[id].c}"/>`;
  const vessel = (id, w) => `<path data-p="${id}" class="hr-vessel" d="${ROUTE[id]}" stroke="${PARTS[id].c}" stroke-width="${w}"/>`;
  const tag = (id, x, y, a = "middle") => labels ? `<text x="${x}" y="${y}" text-anchor="${a}" data-p="${id}">${PARTS[id][lang][0]}</text>` : "";
  const lung = (s) => `<path data-p="lungs" class="hr-room" fill="#8a5fb0" d="M${180 + s * 22} 40 C${180 + s * 70} 0 ${180 + s * 160} 40 ${180 + s * 160} 118 C${180 + s * 160} 160 ${180 + s * 110} 160 ${180 + s * 62} 142 C${180 + s * 40} 128 ${180 + s * 26} 90 ${180 + s * 22} 40 Z"/>`;
  return `<svg class="hr-dia" viewBox="-32 0 424 440" role="img" aria-label="${lang === "es" ? "Diagrama del corazón" : "Heart diagram"}">
  ${lung(-1)}${lung(1)}
  <rect data-p="organs" class="hr-room" x="62" y="378" width="236" height="44" rx="22" fill="#a8486f"/>
  ${vessel("vena", 17)}${vessel("aorta", 17)}
  <path d="${HEART}" fill="#c4546a" stroke="#ffd0d8" stroke-width="3"/>
  ${room("ra", "M108 216 C130 190 172 200 172 222 L170 254 C140 262 108 256 104 240 Z")}
  ${room("rv", "M106 266 C130 262 160 262 172 266 L178 346 C150 332 114 300 106 266 Z")}
  ${room("la", "M192 214 C200 190 250 192 260 222 L256 248 C232 256 204 252 192 244 Z")}
  ${room("lv", "M192 258 C212 256 236 258 248 262 C244 296 222 328 192 350 Z")}
  <path d="M182 210 L184 362" stroke="#8a2f45" stroke-width="9" stroke-linecap="round"/>
  ${vessel("pa", 14)}${vessel("pvein", 14)}${vessel("lungs", 7)}${vessel("organs", 7)}
  <path data-p="tv" class="hr-flap" d="M118 262 L134 274 L144 262 L152 275 L164 262"/><path data-p="mv" class="hr-flap" d="M200 254 L214 270 L230 254"/>
  <path data-p="pv" class="hr-flap" d="M164 262 Q172 250 180 262"/><path data-p="av" class="hr-flap" d="M181 256 Q190 244 198 256"/>
  ${tag("lungs", 180, 24)}${tag("vena", 8, 330, "start")}${tag("aorta", 352, 320, "end")}${tag("pa", 70, 186, "start")}${tag("pvein", 292, 162, "end")}
  ${tag("ra", 100, 228, "end")}${tag("rv", 100, 304, "end")}${tag("la", 266, 226, "start")}${tag("lv", 258, 290, "start")}${tag("organs", 180, 437)}
  <circle class="hr-dot" r="9" cx="132" cy="232"/>
</svg>`;
}
/* light up one part and put the dot f (0..1) of the way along its path */
export function mark(svg, part, f) {
  if (!svg) return;
  if (svg._p !== part) { svg._p = part; svg.querySelectorAll("[data-p]").forEach((e) => e.classList.toggle("on", e.dataset.p === part)); svg._path = null; }
  if (!svg._path) { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", ROUTE[part]); svg._path = p; svg._len = p.getTotalLength(); }
  const q = svg._path.getPointAtLength(Math.max(0, Math.min(1, f)) * svg._len), dot = svg.querySelector(".hr-dot"); dot.setAttribute("cx", q.x); dot.setAttribute("cy", q.y);
}
