/* Words of El gran mural. Spanish from Spain and Latin America differ in a few colours. */
export const NOUNS = {
  sol: { g: "m", one: "sol", many: "soles", en: "sun" },
  luna: { g: "f", one: "luna", many: "lunas", en: "moon" },
  estrella: { g: "f", one: "estrella", many: "estrellas", en: "star" },
  flor: { g: "f", one: "flor", many: "flores", en: "flower" },
  casa: { g: "f", one: "casa", many: "casas", en: "house" },
  arbol: { g: "m", one: "árbol", many: "árboles", en: "tree" },
  gato: { g: "m", one: "gato", many: "gatos", en: "cat" },
  pez: { g: "m", one: "pez", many: "peces", en: "fish" },
  pajaro: { g: "m", one: "pájaro", many: "pájaros", en: "bird" },
  mariposa: { g: "f", one: "mariposa", many: "mariposas", en: "butterfly" },
  corazon: { g: "m", one: "corazón", many: "corazones", en: "heart" },
  guitarra: { g: "f", one: "guitarra", many: "guitarras", en: "guitar" }
};
/* forms: [m one, f one, m many, f many] */
const four = (s) => [s + "o", s + "a", s + "os", s + "as"];
const same = (a, b) => [a, a, b, b];
export const COLORS = {
  rojo: { en: "red", hex: 0xe03038, es: four("roj") },
  amarillo: { en: "yellow", hex: 0xffc81e, es: four("amarill") },
  azul: { en: "blue", hex: 0x2468e8, es: same("azul", "azules") },
  verde: { en: "green", hex: 0x25a852, es: same("verde", "verdes") },
  morado: { en: "purple", hex: 0x8a3fc8, es: four("morad") },
  naranja: { en: "orange", hex: 0xff7a18, es: same("naranja", "naranjas"), latam: four("anaranjad") },
  rosa: { en: "pink", hex: 0xff5fa8, es: same("rosa", "rosas") },
  blanco: { en: "white", hex: 0xf6f2ea, es: four("blanc") }
};
export const ARTS = { def: { m: ["el", "los"], f: ["la", "las"] }, ind: { m: ["un", "unos"], f: ["una", "unas"] } };
export const forms = (c, v) => (v === "latam" && COLORS[c].latam) || COLORS[c].es;
export const slot = (g, n) => (g === "f" ? 1 : 0) + (n > 1 ? 2 : 0);
/* the correct phrase for a thing: kind "def" (el) or "ind" (un); n = 1 or 3 */
export function phrase(v, { noun, n = 1, color, kind = "def" }) {
  const w = NOUNS[noun];
  return `${ARTS[kind][w.g][n > 1 ? 1 : 0]} ${n > 1 ? w.many : w.one}${color ? " " + forms(color, v)[slot(w.g, n)] : ""}`;
}
export function english({ noun, n = 1, color, kind = "def" }) {
  const w = NOUNS[noun], many = { sun: "suns", fish: "fish" }[w.en] || w.en + "s";
  return `${kind === "def" ? "the" : n > 1 ? "some" : "a"} ${color ? COLORS[color].en + " " : ""}${n > 1 ? many : w.en}`;
}
const c = (noun, color, n = 1, kind = "def") => ({ noun, color, n, kind });
/* dials: what the player chooses on the machine; everything else comes ready */
export const LEVELS = [
  { id: "colores", title: "Los colores", sub: "The city has lost its colour. Listen, pick the colour and paint.", dials: ["color"],
    jobs: [c("sol", "amarillo"), c("flor", "rojo"), c("pez", "azul"), c("arbol", "verde")] },
  { id: "genero", title: "¿El o la?", sub: "Every thing in Spanish is an el word or a la word. Load both and the colour.", dials: ["art", "noun", "color"],
    jobs: [c("gato", "naranja"), c("luna", "blanco"), c("casa", "rosa"), c("pajaro", "azul"), c("guitarra", "morado")] },
  { id: "muchos", title: "Uno o muchos", sub: "More than one? Then it is los or las, and the word grows an s.", dials: ["art", "num", "noun", "color"],
    jobs: [c("estrella", "amarillo", 3), c("gato", "morado", 3), c("flor", "rosa", 3), c("corazon", "rojo", 3), c("pez", "naranja", 3)] },
  { id: "concuerdan", title: "Colores que concuerdan", sub: "Now the colour must match too: rojo, roja, rojos, rojas.", dials: ["art", "num", "noun", "color", "end"],
    jobs: [c("casa", "amarillo"), c("mariposa", "rojo", 3), c("sol", "naranja", 3), c("guitarra", "blanco"), c("arbol", "morado", 3)] },
  { id: "fiesta", title: "La gran fiesta", sub: "The neighbours ask aloud. Listen well: un, una, unos, unas.", dials: ["art", "num", "noun", "color", "end"], ear: true, random: 6, kind: "ind" },
  { id: "libre", title: "Tu mural", sub: "Your own wall. Say anything and it comes alive.", dials: ["kind", "art", "num", "noun", "color", "end"], free: true }
];
export const PEOPLE = [
  { name: "Doña Lupe", female: true }, { name: "Don Beto" }, { name: "Ximena", female: true }, { name: "Emiliano" }
];
export const SAYS = { want: "Quiero…", yes: "¡Qué padre!", yesEs: "¡Qué chulo!", but: "Muy bonito, pero yo quiero otra cosa.", achoo: "¡Achís!", bravo: "¡Bravo! ¡La ciudad tiene color!" };
