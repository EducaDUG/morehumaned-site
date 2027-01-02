/* Verbs, people, sentences and levels of El tablao. Every spoken line comes from here, so tools/record-es.py can
   record them all. The ending of the verb is the whole game: it says who performs. */
export const VERBS = {
  bailar: { stem: "bail", icon: "💃", en: ["dance", "dances"] },
  cantar: { stem: "cant", icon: "🎤", en: ["sing", "sings"] },
  tocar: { stem: "toc", icon: "🎸", en: ["play the guitar", "plays the guitar"], tail: " la guitarra" },
  saludar: { stem: "salud", icon: "👋", en: ["wave", "waves"] }
};
export const ENDS = { o: "o", as: "as", a: "a", amos: "amos", ais: "áis", an: "an" };
export const PEOPLE = {
  yo: { es: "Yo", end: "o", who: ["yo"], en: "I" },
  tu: { es: "Tú", end: "as", who: ["tu"], en: "Your partner (tú)" },
  el: { es: "Él", end: "a", who: ["el"], en: "He" },
  ella: { es: "Ella", end: "a", who: ["ella"], en: "She" },
  nos: { es: "Nosotros", end: "amos", who: ["yo", "tu"], en: "You and your partner (we)" },
  vos: { es: "Vosotros", latam: "Ustedes", end: "ais", latamEnd: "an", who: ["tu", "el"], en: "Your partner and Pablo (you all)" },
  ellos: { es: "Ellos", end: "an", who: ["el", "ella"], en: "Pablo and Carmen (they)" },
  ellas: { es: "Ellas", end: "an", who: ["ella", "lola"], en: "Carmen and Lola (they)" }
};
export const endOf = (p, v) => (v === "latam" && PEOPLE[p].latamEnd) || PEOPLE[p].end;
export const pron = (p, v) => (v === "latam" && PEOPLE[p].latam) || PEOPLE[p].es;
export const form = (verb, end) => VERBS[verb].stem + ENDS[end];
export const sentence = (p, verb, neg, v) => `${pron(p, v)} ${neg ? neg + " " : ""}${form(verb, endOf(p, v))}${VERBS[verb].tail || ""}.`;
export function english(p, verb, neg) {
  const one = p === "el" || p === "ella" || p === "tu", e = VERBS[verb].en[one ? 1 : 0];
  const bare = VERBS[verb].en[0];
  if (!neg) return `${PEOPLE[p].en} ${e}.`;
  return neg === "nunca" ? `${PEOPLE[p].en} never ${e}.` : `${PEOPLE[p].en} ${one ? "does" : "do"} not ${bare}.`;
}
export const SAYS = { ole: { es: "¡Olé!", en: "" }, bien: { es: "¡Muy bien!", en: "Very good!" }, fiesta: { es: "¡Qué arte! Sevilla baila contigo.", en: "What talent! Seville dances with you." } };

const t = (p, verb, neg = "") => ({ p, verb, neg });
export const LEVELS = [
  { title: "Yo y tú", sub: "-o is me. -as is you.", ends: ["o", "as"], verbs: ["bailar", "cantar", "tocar"], tasks: [t("yo", "bailar"), t("tu", "bailar"), t("yo", "cantar"), t("tu", "tocar"), t("tu", "cantar")] },
  { title: "Él y ella", sub: "-a is one other person.", ends: ["o", "as", "a"], verbs: ["bailar", "cantar", "tocar", "saludar"], tasks: [t("el", "tocar"), t("ella", "bailar"), t("yo", "saludar"), t("ella", "cantar"), t("el", "saludar")] },
  { title: "Nosotros", sub: "-amos brings you and me together.", ends: ["o", "as", "a", "amos"], verbs: ["bailar", "cantar", "tocar", "saludar"], tasks: [t("nos", "bailar"), t("nos", "cantar"), t("el", "bailar"), t("nos", "tocar"), t("tu", "saludar")] },
  { title: "Los demás", sub: "A whole group on stage.", ends: ["o", "as", "a", "amos", "ais", "an"], verbs: ["bailar", "cantar", "tocar", "saludar"], tasks: [t("ellos", "cantar"), t("ellas", "bailar"), t("vos", "tocar"), t("ellos", "saludar"), t("vos", "bailar")] },
  { title: "No y nunca", sub: "Stop them before the verb.", ends: ["o", "as", "a", "amos", "ais", "an"], verbs: ["bailar", "cantar", "tocar", "saludar"], neg: true, tasks: [t("yo", "cantar", "no"), t("el", "bailar", "no"), t("ellas", "tocar", "nunca"), t("tu", "cantar", "nunca"), t("nos", "bailar", "no")] },
  { title: "La gran noche", sub: "Listen, choose who, and call it.", ends: ["o", "as", "a", "amos", "ais", "an"], verbs: ["bailar", "cantar", "tocar", "saludar"], neg: true, ear: true, tasks: [t("nos", "cantar"), t("ellas", "saludar"), t("el", "tocar", "no"), t("vos", "cantar"), t("ellos", "bailar", "nunca"), t("yo", "bailar")] }
];
