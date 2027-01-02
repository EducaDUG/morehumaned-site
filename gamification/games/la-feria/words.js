/* Likes, people, question words and levels of La feria. Every spoken line comes from here, so tools/record-es.py can
   record them all. Gustar works backwards: the thing does the pleasing, so one thing "gusta" and several "gustan". */
export const THINGS = {
  noria: { es: "la noria", latam: "la rueda de la fortuna", en: "the big wheel", many: false, icon: "🎡" },
  caballitos: { es: "los caballitos", en: "the carousel horses", many: true, icon: "🎠" },
  rusa: { es: "la montaña rusa", en: "the roller coaster", many: false, icon: "🎢" },
  coches: { es: "los coches de choque", latam: "los carritos chocones", en: "the bumper cars", many: true, icon: "🚗" },
  tren: { es: "el tren de la bruja", latam: "el tren fantasma", en: "the ghost train", many: false, icon: "🚂" },
  churros: { es: "los churros", en: "the churros", many: true, icon: "🥨" }
};
export const WHO = {
  me: { who: ["yo"], en: "I", tag: "me" },
  te: { who: ["lucia"], en: "Lucía (you)", tag: "te" },
  le: { who: ["marco"], en: "Marco", tag: "le" },
  nos: { who: ["yo", "lucia"], en: "Lucía and I (we)", tag: "nos" },
  les: { who: ["marco", "sofia"], en: "Marco and Sofía (they)", tag: "les" }
};
export const NAMES = { yo: "YO", lucia: "LUCÍA · tú", marco: "MARCO", sofia: "SOFÍA" };
export const name = (k, v) => (v === "latam" && THINGS[k].latam) || THINGS[k].es;
export const verbOf = (k) => (THINGS[k].many ? "gustan" : "gusta");
const cap = (s) => s[0].toUpperCase() + s.slice(1);
export const sentence = (p, verb, k, neg, v) => `${cap(`${neg ? neg + " " : ""}${p} ${verb} ${name(k, v)}`)}.`;
export function english(p, k, neg) {
  const one = p === "le", like = one ? "likes" : "like";
  const how = !neg ? `${like} ${THINGS[k].en}` : neg === "nunca" ? `never ${like} ${THINGS[k].en}` : `${one ? "does" : "do"} not like ${THINGS[k].en}`;
  return `${WHO[p].en} ${how}.`;
}
export const QUESTIONS = {
  que: { es: "¿Qué te gusta?", en: "What do you like?", gives: "thing" },
  cuando: { es: "¿Cuándo vamos?", en: "When do we go?", gives: "when" },
  quien: { es: "¿Con quién vamos?", en: "Who do we go with?", gives: "with" },
  cuantas: { es: "¿Cuántas veces montamos?", latam: "¿Cuántas veces nos subimos?", en: "How many times do we ride?", gives: "times" }
};
export const ANSWERS = {
  ahora: { es: "Ahora mismo.", en: "Right now." }, noche: { es: "Por la noche.", en: "At night." },
  marco: { es: "Con Marco.", en: "With Marco." }, sofia: { es: "Con Sofía.", en: "With Sofía." },
  una: { es: "Una vez.", en: "Once." }, dos: { es: "Dos veces.", en: "Twice." }, tres: { es: "Tres veces.", en: "Three times." }
};
export const SAYS = { vamos: { es: "¡Vamos!", en: "Let's go!" }, no: { es: "¿Cómo?", en: "Sorry?" }, guay: { es: "¡Qué guay!", latam: "¡Qué padre!", en: "How cool!" }, fiesta: { es: "¡Qué feria! Me encanta Sevilla.", en: "What a fair! I love Seville." } };
export const tx = (p, v) => (v === "latam" && p.latam) || p.es;

const like = (p, thing, neg = "") => ({ type: "say", p, thing, neg });
const hear = (thing) => ({ type: "hear", p: "me", thing, neg: "" });
const ask = (thing, extra) => ({ type: "ask", p: "nos", thing, neg: "", extra });
export const LEVELS = [
  { title: "¿Qué le gusta?", sub: "Listen to Lucía and take her there.", tasks: [hear("noria"), hear("churros"), hear("rusa"), hear("caballitos")] },
  { title: "Gusta o gustan", sub: "One thing gusta. Several things gustan.", pron: true, tasks: [like("te", "noria"), like("te", "coches"), like("te", "tren"), like("te", "churros")] },
  { title: "Me, te, le", sub: "Send the hearts to the right person.", tasks: [like("me", "rusa"), like("le", "caballitos"), like("nos", "noria"), like("les", "coches"), like("le", "tren")] },
  { title: "No y nunca", sub: "A broken heart needs a word in front.", neg: true, tasks: [like("me", "tren", "no"), like("le", "churros", "no"), like("te", "rusa", "nunca"), like("les", "noria", "nunca"), like("nos", "coches", "no")] },
  { title: "¿Preguntas?", sub: "Ask for what you do not know.", tasks: [ask("caballitos", {}), ask("noria", { when: "noche" }), ask("coches", { with: "marco" }), ask("rusa", { times: "dos", with: "sofia" })] },
  { title: "La noche de feria", sub: "By ear, with everything you know.", neg: true, ear: true, tasks: [like("les", "churros"), hear("tren"), like("le", "noria", "no"), ask("rusa", { when: "ahora", times: "tres" }), like("nos", "caballitos"), like("me", "coches", "nunca")] }
];
