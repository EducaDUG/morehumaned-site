/* Cell Squad's pictures: the real bacteria, antibodies, the doctor and antibiotics, shown rather than listed.
   Facts: standard immunology (opsonisation, primary and secondary response) and NHS / WHO antibiotic advice. */
const S = (b) => `<svg viewBox="0 0 320 260" role="img" aria-hidden="true">${b}</svg>`;
const eyes = (x, y, k = 1) => [-1, 1].map((e) => `<circle cx="${x + e * 17 * k}" cy="${y}" r="${12 * k}" fill="#fff"/><circle cx="${x + e * 17 * k + 3 * k}" cy="${y + 2 * k}" r="${6 * k}" fill="#111"/>`).join("");
const mouth = (x, y, sad, k = 1) => `<path d="M${x - 16 * k} ${y} q${16 * k} ${(sad ? -13 : 15) * k} ${32 * k} 0" stroke="#3a0a18" stroke-width="${5 * k}" fill="none" stroke-linecap="round"/>`;
const Y = (x, y, r = 0, k = 1, c = "#6fb6ff", cls = "", d = 0, from = "") => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><g class="${cls}" style="animation-delay:${d}s;${from}"><path d="M0 18 V0 M0 0 L-13 -15 M0 0 L13 -15" stroke="${c}" stroke-width="8" stroke-linecap="round" fill="none"/></g></g>`;
/* each kind of bacterium, with or without its slime coat */
const coat = (c) => `<g class="wob"><ellipse cx="160" cy="132" rx="118" ry="102" fill="${c}" opacity=".35"/><ellipse cx="160" cy="132" rx="100" ry="86" fill="${c}" opacity=".35"/>${[[52, 96, 18], [268, 150, 22], [96, 222, 15], [228, 52, 16], [70, 186, 11], [250, 214, 12]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity=".8"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 4}" fill="#fff"/>`).join("")}</g>`;
const pair = (c) => `<circle cx="122" cy="132" r="52" fill="${c}"/><circle cx="198" cy="132" r="52" fill="${c}"/>${eyes(160, 122, 1.3)}${mouth(160, 158, true, 1.3)}`;
const BODY = {
  A: `<g class="bob"><g class="wob">${[-30, 0, 30].map((d) => `<path d="M88 ${132 + d} q-24 -18 -44 0 t-42 0" stroke="#8bd13f" stroke-width="6" fill="none"/>`).join("")}</g><rect x="82" y="86" width="170" height="92" rx="46" fill="#8bd13f"/>${eyes(184, 118, 1.2)}${mouth(184, 152, true, 1.2)}</g>`,
  B: `<g class="bob">${coat("#4dffa8")}${pair("#ffc23a")}</g>`,
  C: `<g class="bob">${coat("#c77dff")}${[0, 1, 2, 3].map((i) => `<circle cx="${91 + i * 46}" cy="${132 + (i % 2 ? -12 : 12)}" r="30" fill="#3fd8c8"/>`).join("")}${eyes(160, 120)}${mouth(160, 148, true)}</g>`,
  B2: `<g class="bob">${coat("#ff9a3a")}${pair("#ff6a2a")}</g>`
};
const chip = (x, w, fill, text) => `<g class="pop" style="animation-delay:.5s"><rect x="${x}" y="232" width="${w}" height="30" rx="15" fill="${fill}"/><text x="${x + w / 2}" y="252" text-anchor="middle" font="800 15px system-ui" style="font:800 15px system-ui" fill="#14061a">${text}</text></g>`;
const INFO = {
  A: { en: ["Salmonella", "\uD83E\uDD22 Food poisoning. No slime coat: grab it!"], es: ["Salmonella", "\uD83E\uDD22 Intoxicación. Sin capa viscosa: ¡atrápala!"] },
  B: { en: ["Pneumococcus", "\uD83E\uDEC1 Causes pneumonia. Slime capsule: you slip off!"], es: ["Neumococo", "\uD83E\uDEC1 Causa neumonía. Cápsula viscosa: ¡resbalas!"] },
  C: { en: ["Strep A", "\uD83D\uDE23 Causes strep throat. Slippery capsule!"], es: ["Estreptococo A", "\uD83D\uDE23 Causa faringitis. ¡Cápsula resbaladiza!"] },
  B2: { en: ["New capsule!", "\uD83E\uDEC1 Pneumococcus again. Old antibodies don't fit!"], es: ["¡Cápsula nueva!", "\uD83E\uDEC1 Otro neumococo. ¡Los anticuerpos viejos no encajan!"] }
};
export const meetScenes = (id, lang) => [{ art: S(BODY[id]), line: INFO[id][lang][0], small: INFO[id][lang][1] }];
const germSmall = `<g transform="translate(160 132) scale(.55) translate(-160 -132)">${BODY.B}</g>`;
const cell = (x, y, k, c = "#e8ecff") => `<g transform="translate(${x} ${y}) scale(${k})"><circle r="60" fill="${c}"/><path d="M-22 18 q22 26 46 -2" stroke="#6b4fd0" stroke-width="20" fill="none" stroke-linecap="round" opacity=".55"/>${eyes(0, -12)}${mouth(0, 22, false)}</g>`;
const WHY_ART = [
  S(`${cell(92, 140, 1.25)}<g class="fly" style="--x:110px;--y:-20px"><circle cx="184" cy="120" r="18" fill="#ffc23a"/></g><g transform="translate(62 -6) scale(.8)"><g class="wob">${germSmall}</g></g>`),
  S(`${cell(160, 80, 0.8, "#ffd9f0")}${[[80, 180, 0.6], [160, 200, 0.6], [240, 180, 0.6]].map(([x, y, k], i) => `<g class="pop" style="animation-delay:${0.5 + i * 0.35}s">${cell(x, y, k, "#ffd9f0")}</g>`).join("")}<text x="160" y="24" text-anchor="middle" font-size="30">\uD83D\uDCC5</text>`),
  S(`${cell(64, 132, 0.95, "#ffd9f0")}${[[180, 50, 20], [240, 90, 70], [190, 130, -30], [262, 170, 110], [170, 204, 40], [234, 228, -60], [286, 60, 30]].map(([x, y, r], i) => Y(x, y, r, 1.2, "#6fb6ff", "fly", i * 0.15, `--x:${(64 - x) / 1.2}px;--y:${(132 - y) / 1.2}px`)).join("")}`),
  S(`${germSmall}${[[160, 64, 180], [232, 100, -120], [222, 180, -55], [160, 204, 0], [92, 178, 55], [88, 96, 125]].map(([x, y, r], i) => Y(x, y, r, 1.15, "#6fb6ff", "fly", i * 0.18, `--x:${(x - 160) * 0.8}px;--y:${(y - 132) * 0.8}px`)).join("")}<g class="fly" style="--x:-200px;--y:40px;animation-delay:1.2s">${cell(34, 224, 0.55)}</g>`),
  S(`${cell(160, 140, 1.1, "#ffe7a8")}<g class="pop">${Y(70, 62, -30, 1.4)}${Y(250, 62, 30, 1.4)}</g><text x="160" y="40" text-anchor="middle" font-size="44" class="bob">\u26A1</text><g class="pop" style="animation-delay:.6s"><text x="270" y="220" text-anchor="middle" font-size="54">\uD83D\uDC89</text></g>`)
];
const WHY_WORDS = {
  en: [["A germ is found", "A white cell takes a piece"], ["The matching B cell multiplies", "Slow the first time: days"], ["Antibodies are released!", "Little Y shapes, into your blood"], ["They stick to the slime", "Now your cells can grab it"], ["Your body remembers", "Next time: fast. Vaccines teach this safely"]],
  es: [["Se descubre un germen", "Un glóbulo blanco toma un trozo"], ["La célula B que encaja se copia", "La primera vez tarda días"], ["¡Salen los anticuerpos!", "Pequeñas Y en tu sangre"], ["Se pegan a la capa viscosa", "Ahora tus células lo agarran"], ["Tu cuerpo recuerda", "La próxima, rápido. Las vacunas lo enseñan sin peligro"]]
};
export const whyScenes = (lang) => WHY_ART.map((art, i) => ({ art, line: WHY_WORDS[lang][i][0], small: WHY_WORDS[lang][i][1] }));
/* a fever, the doctor, and what an antibiotic is */
const kid = (sick) => `<circle cx="112" cy="110" r="66" fill="${sick ? "#ff9a8a" : "#f0b98a"}"/>${eyes(112, 98)}${mouth(112, 144, sick)}<path d="M50 196 q62 -40 124 0 v60 h-124z" fill="#2ac0a0"/>`;
const thermo = `<rect x="238" y="30" width="30" height="180" rx="15" fill="#fff"/><rect class="fill" x="245" y="52" width="16" height="152" fill="#ff3a3a"/><circle cx="253" cy="214" r="28" fill="#ff3a3a"/><text x="253" y="22" text-anchor="middle" style="font:900 22px system-ui" fill="#ff8a6a">39.5°</text>`;
const doc = `<g transform="translate(216 70)"><circle cy="30" r="44" fill="#c98a62"/>${eyes(0, 24, 0.8)}${mouth(0, 46, false, 0.8)}<path d="M-58 190 q4 -108 58 -108 t58 108z" fill="#fff"/><path d="M-22 86 q-6 60 22 62 q30 -2 22 -62" stroke="#333" stroke-width="6" fill="none"/><circle cy="152" r="11" fill="#9aa"/><rect x="-16" y="-24" width="32" height="12" fill="#fff"/><path d="M0 -26 v16 M-8 -18 h16" stroke="#e33" stroke-width="5"/></g>`;
const pill = (x, y, r, cls = "", d = 0, from = "") => `<g transform="translate(${x} ${y}) rotate(${r})"><g class="${cls}" style="animation-delay:${d}s;${from}"><rect x="-30" y="-13" width="60" height="26" rx="13" fill="#fff"/><path d="M0 -13 h17 a13 13 0 0 1 0 26 H0z" fill="#ffc020"/></g></g>`;
const DOC_ART = [
  S(`${kid(true)}${thermo}`), S(`<g transform="translate(-20 0)">${kid(true)}</g>${doc}<g class="pop" style="animation-delay:.7s"><text x="160" y="66" font-size="50">\uD83E\uDE7A</text></g>`),
  S(`<g class="gone"><g transform="translate(20 0)">${germSmall}</g></g>${[[60, 80, 20], [250, 60, -30], [272, 180, 40], [62, 200, -20]].map(([x, y, r], i) => pill(x, y, r, "fly", i * 0.2, `--x:${x - 160}px;--y:${y - 130}px`)).join("")}<g class="pop" style="animation-delay:1.6s"><text x="160" y="160" text-anchor="middle" font-size="80">\uD83D\uDCA5</text></g>`),
  S(`<g class="spin">${[...Array(12)].map((_, i) => `<circle cx="${160 + Math.cos(i * 0.524) * 66}" cy="${130 + Math.sin(i * 0.524) * 66}" r="11" fill="#ff5ab0"/>`).join("")}</g><circle cx="160" cy="130" r="60" fill="#b04aff"/>${eyes(160, 120)}${mouth(160, 152, false)}${pill(60, 220, -30, "fly", 0.3, "--x:90px;--y:-80px")}<g class="pop" style="animation-delay:1.1s"><path d="M30 30 L90 90 M90 30 L30 90" stroke="#ff4a4a" stroke-width="16" stroke-linecap="round"/></g>`),
  S(`${[0, 1, 2, 3, 4].map((i) => `<g class="pop" style="animation-delay:${i * 0.3}s"><rect x="${14 + i * 60}" y="80" width="52" height="96" rx="12" fill="#fff"/><text x="${40 + i * 60}" y="104" text-anchor="middle" style="font:900 15px system-ui" fill="#333">${i + 1}</text><g transform="translate(${40 + i * 60} 134) scale(.62)">${pill(0, 0, -40)}</g><text x="${40 + i * 60}" y="170" text-anchor="middle" font-size="18">\u2705</text></g>`).join("")}`),
  S(`<g class="bob">${pair("#ff3a5a")}</g><path class="pop" style="animation-delay:.4s" d="M160 40 L262 74 Q262 190 160 236 Q58 190 58 74 Z" fill="#8ad0ff" opacity=".45" stroke="#fff" stroke-width="6"/>${pill(40, 40, 30, "gone")}${pill(284, 230, -20, "gone")}`)
];
const DOC_WORDS = {
  en: [["High fever!", "Feel very ill? Tell an adult"], ["See the doctor", "A test finds which germ it is"], ["Antibiotic: kills bacteria", "A medicine the doctor prescribes"], ["Not for viruses", "No use for colds or flu"], ["Exactly as the doctor says", "Never share or save it"], ["Misuse makes superbugs", "Resistant bacteria: medicine stops working"]],
  es: [["¡Mucha fiebre!", "¿Muy mal? Avisa a un adulto"], ["Ve al médico", "Un análisis descubre el germen"], ["Antibiótico: mata bacterias", "Un medicamento que receta el médico"], ["No sirve contra virus", "Ni resfriados ni gripe"], ["Tal como diga el médico", "No lo compartas ni lo guardes"], ["El mal uso crea superbacterias", "Resistentes: la medicina deja de funcionar"]]
};
export const doctorScenes = (lang) => DOC_ART.map((art, i) => ({ art, line: DOC_WORDS[lang][i][0], small: DOC_WORDS[lang][i][1] }));
export const TIPS = { en: ["Tagged! Swallow it", "The slime is covered. Grab it!", "Each antibody fits one shape", "Your B cells made these"], es: ["¡Marcado! Trágalo", "La baba está cubierta. ¡Atrápalo!", "Cada anticuerpo encaja en una forma", "Tus células B los hicieron"] };
export const STEPS = { en: ["\uD83D\uDD0D Showing a piece of the germ", "\u2716\uFE0F2 The matching B cell is copying", "\uD83C\uDF1F Releasing antibodies"], es: ["\uD83D\uDD0D Enseñando un trozo del germen", "\u2716\uFE0F2 La célula B se copia", "\uD83C\uDF1F Saliendo anticuerpos"] };
export const WORDS = { en: { ask: "\u2754 Antibodies?", slime: "slime capsule", bare: "no capsule", doctor: "Book the doctor", take: "Take it as prescribed", work: "The antibiotic is working. Fever going down" }, es: { ask: "\u2754 ¿Anticuerpos?", slime: "cápsula viscosa", bare: "sin cápsula", doctor: "Pedir cita médica", take: "Tomar como se receta", work: "El antibiótico funciona. Baja la fiebre" } };
