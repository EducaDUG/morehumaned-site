/* School things, subjects, clock times and levels of La ciclovía. Every spoken line is built here, so
   tools/record-es.py can record them all. Bogotá: Latin American words by default, Spain words where they differ. */
export const THINGS = {
  calculadora: { es: "la calculadora", en: "the calculator" }, regla: { es: "la regla", en: "the ruler" },
  pincel: { es: "el pincel", en: "the paintbrush" }, tijeras: { es: "las tijeras", en: "the scissors", many: true },
  lupa: { es: "la lupa", en: "the magnifying glass" }, cuaderno: { es: "el cuaderno", en: "the notebook" },
  flauta: { es: "la flauta", en: "the recorder" }, pelota: { es: "el balón", en: "the ball" },
  mapa: { es: "el mapa", en: "the map" }, libro: { es: "el libro", en: "the book" }, lapiz: { es: "el lápiz", en: "the pencil" },
  portatil: { es: "el portátil", latam: "el computador", en: "the laptop" }
};
export const SUBJECTS = {
  mates: { es: "matemáticas", en: "maths", needs: ["calculadora", "regla"], icon: "➗" },
  arte: { es: "arte", en: "art", needs: ["pincel", "tijeras"], icon: "🎨" },
  ciencias: { es: "ciencias", en: "science", needs: ["lupa", "cuaderno"], icon: "🔬" },
  musica: { es: "música", en: "music", needs: ["flauta"], icon: "🎵" },
  efisica: { es: "educación física", en: "PE", needs: ["pelota"], icon: "⚽" },
  geografia: { es: "geografía", en: "geography", needs: ["mapa"], icon: "🌎" },
  espanol: { es: "español", en: "Spanish", needs: ["libro", "lapiz"], icon: "📖" },
  info: { es: "informática", en: "computing", needs: ["portatil"], icon: "💻" }
};
export const WHO = {
  yo: { lead: "Tengo", en: "I have", name: "YO" },
  tu: { lead: "Tienes", en: "You (Valentina) have", name: "VALENTINA · tú" },
  el: { lead: "Mateo tiene", en: "Mateo has", name: "MATEO" }
};
const HOURS = ["doce", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce"];
export const MINUTES = { 0: "en punto", 15: "y cuarto", 30: "y media", 45: "menos cuarto" };
/* t is minutes after midnight, between 7:00 and 12:45 here */
export function timeWords(t) { const m = t % 60; let h = Math.floor(t / 60) + (m === 45 ? 1 : 0); h = h > 12 ? h - 12 : h; return { h, art: h === 1 ? "la" : "las", words: `${HOURS[h]} ${MINUTES[m]}` }; }
export const clockText = (t) => `${((Math.floor(t / 60) + 11) % 12) + 1}:${String(t % 60).padStart(2, "0")}`;
export const atTime = (t) => { const w = timeWords(t); return `a ${w.art} ${w.words}`; };
export const itIs = (t) => { const w = timeWords(t); return `${w.h === 1 ? "Es la" : "Son las"} ${w.words}.`; };
export const thing = (k, v) => (v === "latam" && THINGS[k].latam) || THINGS[k].es;
export const need = (k, v) => `Necesito ${thing(k, v)}.`;
export const thatIs = (k, v) => `${THINGS[k].many ? "Esas son" : "Eso es"} ${thing(k, v)}.`;
export const has = (who, s) => `${WHO[who].lead} ${SUBJECTS[s].es}.`;
export const ringLine = (s, t) => `Tengo ${SUBJECTS[s].es} ${atTime(t)}.`;
export const askTime = (s) => `¿A qué hora tienes ${SUBJECTS[s].es}?`;
export const SAYS = { genial: { es: "¡Genial!", latam: "¡Qué chévere!", en: "Great!" }, llegamos: { es: "¡Llegamos a tiempo!", en: "We made it on time!" } };
export const tx = (p, v) => (v === "latam" && p.latam) || p.es;

const N = (item) => ({ type: "need", item });
const S = (who, s) => ({ type: "pack", who, s });
const R = (s, t) => ({ type: "ring", s, t });
const Q = (s, t) => ({ type: "ask", s, t });
const T = (h, m = 0) => h * 60 + m;
export const LEVELS = [
  { title: "La mochila", sub: "Catch what you hear as you ride.", tasks: [N("libro"), N("lapiz"), N("regla"), N("cuaderno"), N("pelota"), N("calculadora")] },
  { title: "Mis clases", sub: "Each class needs its own things.", tasks: [S("yo", "mates"), S("yo", "arte"), S("yo", "musica"), S("yo", "ciencias")] },
  { title: "¿A qué hora?", sub: "Ring the school bell at the right time.", tasks: [R("espanol", T(8)), R("efisica", T(9, 30)), R("mates", T(10, 15)), R("arte", T(11, 30)), R("geografia", T(12, 15))] },
  { title: "Tengo, tienes, tiene", sub: "Whose backpack is it for?", friends: true, tasks: [S("yo", "efisica"), S("tu", "musica"), S("el", "geografia"), S("tu", "arte"), S("el", "info")] },
  { title: "¿A qué hora tienes?", sub: "Valentina asks. Answer from your timetable.", tasks: [Q("ciencias", T(8, 15)), Q("musica", T(9, 45)), Q("info", T(10, 30)), Q("espanol", T(11, 45))] },
  { title: "Un día completo", sub: "By ear, from first bell to last.", friends: true, ear: true, tasks: [S("yo", "espanol"), R("mates", T(8, 45)), S("tu", "ciencias"), Q("efisica", T(11, 15)), S("el", "musica"), R("arte", T(12, 45))] }
];
