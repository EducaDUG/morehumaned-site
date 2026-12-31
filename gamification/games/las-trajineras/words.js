/* Words, people and levels of Las trajineras. A person is described with ser: "Ella es alta y morena." */

/* forms: [él, ella, ellos, ellas] */
const oa = (s) => [s + "o", s + "a", s + "os", s + "as"];
const same = (a, b) => [a, a, b, b];
export const TRAITS = {
  alto: { en: "tall", f: oa("alt") },
  bajo: { en: "short", f: oa("baj") },
  rubio: { en: "blond", f: oa("rubi") },
  moreno: { en: "dark-haired", f: oa("moren") },
  pelirrojo: { en: "red-haired", f: oa("pelirroj") },
  joven: { en: "young", f: same("joven", "jóvenes") },
  mayor: { en: "older", f: same("mayor", "mayores") },
  alegre: { en: "cheerful", f: same("alegre", "alegres") },
  serio: { en: "serious", f: oa("seri") },
  cocinero: { en: "a cook", f: oa("cociner") },
  artista: { en: "an artist", f: same("artista", "artistas") },
  futbolista: { en: "a footballer", f: same("futbolista", "futbolistas") },
  mariachi: { en: "a mariachi", f: same("mariachi", "mariachis") }
};
export const PRONS = [
  { es: "Él es", pron: "Él", en: "He is" }, { es: "Ella es", pron: "Ella", en: "She is" },
  { es: "Ellos son", pron: "Ellos", en: "They are" }, { es: "Ellas son", pron: "Ellas", en: "They are (women)" }
];
/* 0 él, 1 ella, 2 ellos, 3 ellas */
export const slotOf = (p) => (p.n > 1 ? 2 : 0) + (p.g === "f" ? 1 : 0);
export const form = (trait, slot) => TRAITS[trait].f[slot];
const list = (words) => (words.length < 2 ? words[0] : words.slice(0, -1).join(", ") + " y " + words[words.length - 1]);
export const sentence = (slot, traits) => `${PRONS[slot].es} ${list(traits.map((t) => form(t, slot)))}.`;
const listEn = (w) => (w.length < 2 ? w[0] : w.slice(0, -1).join(", ") + " and " + w[w.length - 1]);
export const english = (slot, traits) => `${PRONS[slot].en} ${listEn(traits.map((t) => (slot > 1 ? TRAITS[t].en.replace(/^an? (\w+)$/, "$1s") : TRAITS[t].en)))}.`;
/* the answer of somebody who is not the one: one thing that is true of them and was not asked */
export function notMe(p, wanted) {
  const t = p.t.find((x) => !wanted.includes(x)) || p.t[0], s = slotOf(p);
  return { es: p.n > 1 ? `No, nosotr${s === 3 ? "as" : "os"} somos ${form(t, s)}.` : `No, yo soy ${form(t, s)}.`, en: `No, ${p.n > 1 ? "we are" : "I am"} ${TRAITS[t].en.replace(p.n > 1 ? /^an? (\w+)$/ : /$^/, "$1s")}.` };
}

/* people: id, gender, how many (1 or a pair), traits. Every trait shows on the body. */
const P = (id, g, t, n = 1) => ({ id, g, t: t.split(" "), n });
export const LEVELS = [
  { id: "alto", title: "¿Alto o bajo?", sub: "Your friends are lost among the party boats. Listen, then row to the right one.", kind: "listen",
    crowd: [P("a1", "m", "alto moreno"), P("a2", "f", "alto rubio"), P("a3", "m", "bajo rubio"), P("a4", "f", "bajo moreno")],
    targets: [["a1", "alto"], ["a4", "bajo"], ["a2", "alto"]] },
  { id: "pelo", title: "El pelo", sub: "Now listen for two clues: how tall, and what colour the hair is.", kind: "listen",
    crowd: [P("b1", "f", "alto rubio"), P("b2", "f", "alto moreno"), P("b3", "f", "bajo pelirrojo"), P("b4", "m", "alto pelirrojo"), P("b5", "m", "bajo moreno"), P("b6", "m", "alto moreno")],
    targets: [["b2", "alto moreno"], ["b4", "alto pelirrojo"], ["b3", "bajo pelirrojo"], ["b5", "bajo moreno"]] },
  { id: "grita", title: "¡Grita!", sub: "Your turn to speak. Shout one clue at a time. Everyone it fits stands up.", kind: "shout",
    crowd: [P("c1", "f", "alto moreno alegre"), P("c2", "f", "alto moreno serio"), P("c3", "f", "bajo rubio alegre"), P("c4", "m", "alto rubio serio"), P("c5", "m", "bajo moreno alegre"), P("c6", "m", "alto rubio alegre"), P("c7", "f", "alto rubio serio")],
    targets: [["c1"], ["c4"], ["c3"]] },
  { id: "concuerda", title: "¿Alto o alta?", sub: "You pick the ending now. He: -o. She: -a. The parrot is listening.", kind: "shout", ends: true,
    crowd: [P("d1", "f", "joven pelirrojo cocinero"), P("d2", "f", "mayor serio cocinero"), P("d3", "f", "joven moreno artista"), P("d4", "m", "joven moreno futbolista"), P("d5", "m", "mayor alegre mariachi"), P("d6", "m", "joven rubio artista"), P("d7", "m", "joven moreno mariachi"), P("d8", "f", "joven pelirrojo futbolista")],
    targets: [["d2"], ["d5"], ["d8"], ["d6"]] },
  { id: "ellos", title: "Ellos y ellas", sub: "Two friends together? Then it is ellos or ellas son, and the word grows an s.", kind: "shout", ends: true,
    crowd: [P("e1", "m", "alto moreno mariachi", 2), P("e2", "m", "bajo rubio futbolista", 2), P("e3", "f", "alto rubio artista", 2), P("e4", "f", "bajo moreno cocinero", 2), P("e5", "f", "alto moreno futbolista", 2), P("e6", "m", "alto rubio cocinero", 2)],
    targets: [["e1"], ["e4"], ["e3"]] },
  { id: "noche", title: "La fiesta de noche", sub: "Lanterns are lit and everyone is out. Find five friends by ear.", kind: "listen", ear: true, random: 5,
    crowd: [P("f1", "f", "alto rubio mariachi"), P("f2", "f", "alto rubio artista"), P("f3", "f", "bajo moreno alegre"), P("f4", "f", "mayor serio artista"), P("f5", "m", "alto pelirrojo cocinero"), P("f6", "m", "bajo pelirrojo futbolista"), P("f7", "m", "mayor alegre cocinero"), P("f8", "m", "alto moreno serio"), P("f9", "f", "bajo moreno serio", 2), P("f10", "m", "alto rubio alegre", 2)],
    targets: [] }
];
/* what a listen round says about a person: enough clues to fit nobody else in that crowd */
export const fits = (crowd, slot, traits) => crowd.filter((p) => slotOf(p) === slot && traits.every((t) => p.t.includes(t)));
export function cluesFor(crowd, p) {
  const s = slotOf(p);
  if (fits(crowd, s, p.t.slice(0, 2)).length === 1) return p.t.slice(0, 2);
  return p.t.slice(0, 3);
}
/* every word a player can shout in a level */
export const wordsOf = (lv) => Object.keys(TRAITS).filter((t) => lv.crowd.some((p) => p.t.includes(t)));
export const SAYS = {
  si: "¡Sí, soy yo!", siPl: "¡Sí, somos nosotros!", vale: { es: "¡Qué guay! ¡Vamos!", latam: "¡Qué padre! ¡Vámonos!" },
  eres: "¿Eres tú?", sois: { es: "¿Sois vosotros?", latam: "¿Son ustedes?" }, bravo: "¡Bravo! ¡Ya estamos todos!", nadie: "No hay nadie así.", busco: "Busco a mis amigos."
};
export const tx = (p, v) => (typeof p === "string" ? p : (v === "latam" && p.latam) || p.es);
