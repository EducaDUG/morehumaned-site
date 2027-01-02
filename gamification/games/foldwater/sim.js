/* Foldwater rules: what each paper model has, what each station or gate accepts, and how a two-way key grows. */
export const ANIMALS = {
  dolphin: { backbone: true, lungs: true, milk: true, shell: false, swims: true },
  shark: { backbone: true, lungs: false, milk: false, shell: false, swims: true },
  crab: { backbone: false, lungs: false, milk: false, shell: true, swims: true },
  bat: { backbone: true, lungs: true, milk: true, shell: false, swims: false },
  turtle: { backbone: true, lungs: true, milk: false, shell: true, swims: true },
};
export const fits = (animal, station) => ANIMALS[animal][station.test] === station.want;
export function split(group, test) {
  return { yes: group.filter((a) => ANIMALS[a][test]), no: group.filter((a) => !ANIMALS[a][test]) };
}
export const useful = (group, test) => { const s = split(group, test); return s.yes.length > 0 && s.no.length > 0; };
export const node = (group) => ({ group, test: null, yes: null, no: null });
/* the next group that is still stuck together, or null when every model has a place of its own */
export function stuck(t) {
  if (!t.test) return t.group.length > 1 ? t : null;
  return stuck(t.yes) || stuck(t.no);
}
export function grow(t, test) {
  if (!useful(t.group, test)) return false;
  const s = split(t.group, test); t.test = test; t.yes = node(s.yes); t.no = node(s.no); return true;
}
export const signature = (t) => (t.test ? `${t.test}(${signature(t.yes)}|${signature(t.no)})` : t.group.join("+"));
