/* Numbers, sentences and levels of El faro. Every spoken line comes from here, so tools/record-es.py can record them all. */
const LOW = "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve treinta".split(" ");
export const MAX = 39;
export const word = (n) => (n <= 30 ? LOW[n] : `treinta y ${LOW[n - 30]}`);
export const cap = (s) => s[0].toUpperCase() + s.slice(1);
/* the form before a noun: un farol, veintiún años, veintiuna velas */
export const before = (n, fem) => word(n).replace(/veintiuno$/, fem ? "veintiuna" : "veintiún").replace(/uno$/, fem ? "una" : "un");

export const ITEMS = {
  farol: { one: "farol", many: "faroles", en: ["lantern", "lanterns"] },
  vela: { one: "vela", many: "velas", fem: true, en: ["candle", "candles"] },
  gato: { one: "gato", many: "gatos", en: ["cat", "cats"] },
  delfin: { one: "delfín", many: "delfines", en: ["dolphin", "dolphins"] },
  barco: { one: "barco", many: "barcos", en: ["boat", "boats"] }
};
export const some = (n, k) => `${before(n, ITEMS[k].fem)} ${n === 1 ? ITEMS[k].one : ITEMS[k].many}`;
export const need = (n, k) => `Necesito ${some(n, k)}.`;
export const there = (n, k) => `Hay ${some(n, k)}.`;
export const howMany = (k) => `¿Cuánt${ITEMS[k].fem ? "as" : "os"} ${ITEMS[k].many} hay?`;
export const age = (n) => `Tengo ${before(n)} ${n === 1 ? "año" : "años"}.`;
export const gap = (d) => (d > 0 ? `${d === 1 ? "Falta" : "Faltan"} ${word(d)}.` : `${d === -1 ? "Sobra" : "Sobran"} ${word(-d)}.`);
export const phoneLine = (digits) => `Mi número es ${digits.map((d) => word(+d)).join(", ")}.`;

export const SAYS = {
  listo: { es: "¡Perfecto!", en: "Perfect!" },
  gracias: { es: "¡Muchas gracias!", en: "Thank you very much!" },
  edad: { es: "¿Cuántos años tienes?", en: "How old are you?" },
  cumple: { es: "¡Hoy es mi cumpleaños!", en: "Today is my birthday!" },
  mira: { es: "¡Mira! ¡Cuenta conmigo!", en: "Look! Count with me!" },
  fiesta: { es: "¡Vale, qué bien! ¡Todo San Juan brilla!", latam: "¡Bueno, qué bien! ¡Todo San Juan brilla!", en: "How lovely! All of San Juan shines!" }
};
export const tx = (p, v) => (v === "latam" && p.latam) || p.es;

const G = (n, item = "farol") => ({ type: "gather", n, item });
const A = (n) => ({ type: "gather", n, item: "vela", age: true });
const C = (n, item) => ({ type: "count", n, item });
const P = (d) => ({ type: "phone", digits: d.split("") });
export const LEVELS = [
  { title: "Uno a cinco", sub: "Gather the lanterns each ship asks for.", tasks: [G(3), G(5), G(2), G(4)] },
  { title: "Seis a diez", sub: "Bigger orders. Listen for the number.", tasks: [G(7), G(6), G(10), G(8), G(9)] },
  { title: "¿Cuántos hay?", sub: "Count what the beam finds, then signal the number.", tasks: [C(4, "gato"), C(7, "delfin"), C(9, "barco"), C(11, "gato")] },
  { title: "Once a dieciséis", sub: "A golden lantern is worth ten.", ten: true, tasks: [G(11), G(13), G(15), C(12, "delfin"), G(16), G(14)] },
  { title: "Veinte y treinta", sub: "Two golden and three: veintitrés.", ten: true, tasks: [G(20), G(23), C(17, "barco"), G(27), G(31)] },
  { title: "La noche del faro", sub: "Birthdays and telephone numbers, by ear.", ten: true, ear: true, tasks: [A(12), P("724093"), A(21), P("581630"), A(30)] }
];
export const COUNTS = LEVELS.flatMap((l) => l.tasks).filter((t) => t.type === "count");
