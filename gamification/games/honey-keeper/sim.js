/* Honey Keeper rules: pure numbers, no drawing. A beekeeper's season in one valley: hives on pads, bees forage within reach,
   orchards need pollinating, honey is harvested and sold, and the books must carry a family and leave nature better off. */
export const JAR_KG = 0.5, FAIR = 12, HIVE_COST = 60, TREAT = 8, JAR_COST = 1, WAGE = 120, FEE = 40, FORAGE = 15;

/* pads on the map: where a hive can stand. x,z in world units. flower = nectar richness 0..1, spray = pesticide danger */
export const PADS = [
  { id: "yard", x: 0, z: 2, flower: 0.4, spray: 0, price: 1.0, name: { en: "Garden by the shed", es: "Jardín junto al cobertizo" }, honey: { en: "Garden blend", es: "Mezcla del jardín" } },
  { id: "orchard", x: -23, z: -13, flower: 0.9, spray: 0, price: 1.0, name: { en: "Orchard edge", es: "Borde del huerto" }, honey: { en: "Orchard blossom", es: "Flor de huerto" } },
  { id: "meadow", x: 23, z: -13, flower: 0.85, spray: 0, price: 1.15, name: { en: "Wildflower strip", es: "Franja de flores silvestres" }, honey: { en: "Wildflower", es: "Flores silvestres" } },
  { id: "crop", x: 0, z: -40, flower: 0.8, spray: 1, price: 0.85, name: { en: "Sprayed crop field", es: "Campo fumigado" }, honey: { en: "Crop", es: "Cultivo" } },
  { id: "bare", x: 36, z: 12, flower: 0.15, spray: 0, price: 0.9, name: { en: "Bare paddock", es: "Potrero pelado" }, honey: { en: "Thin blend", es: "Mezcla pobre" } },
  { id: "hedge", x: -34, z: 14, flower: 0.6, spray: 0, price: 1.05, name: { en: "Hedgerow by the stream", es: "Seto junto al arroyo" }, honey: { en: "Hedgerow", es: "Seto" } },
];
export const ORCHARD = { x: -24, z: -20, r: 20 };
export const near = (p) => Math.hypot(p.x - ORCHARD.x, p.z - ORCHARD.z) <= ORCHARD.r;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const money = (v) => `${v < 0 ? "-" : ""}$${Math.abs(Math.round(v))}`;

/* one season. hives: array of pad ids (one entry per hive). opts: { spray, strips, treated, helpers, need } */
export function season(L, hives, o = {}) {
  const per = {}; hives.forEach((h) => (per[h] = (per[h] || 0) + 1));
  const strips = o.strips || 0, out = { hives: hives.length, rows: [], kg: 0, bees: 0, wild: 0, lost: 0, fee: 0, coverage: 0, fruit: 0, bio: 0, flavour: {} };
  let health = 0, qsum = 0;
  for (const id of Object.keys(per)) {
    const p = PADS.find((x) => x.id === id), n = per[id], crowd = n > 2 ? 2 / n : 1;           /* more than two hives on one pad share the same flowers */
    const flower = clamp(p.flower + strips * 0.12 * (id === "yard" || id === "bare" ? 1.4 : 0.6)), poisoned = L.spray && p.spray ? 0.55 : 0;
    const varroa = o.treated ? 0.08 : 0.3, hh = clamp(1 - poisoned - varroa * (L.mites ? 1 : 0)), kg = n * 26 * flower * crowd * hh;
    out.rows.push({ id, n, flower, crowd, hh, kg, name: p.name, honey: p.honey });
    out.kg += kg; health += hh * n; qsum += p.price * kg; out.flavour[id] = kg; out.lost += poisoned > 0 ? Math.round(n * poisoned * 100) / 100 : 0;
    out.wild += Math.max(0, n - 2) * 0.25 + (n > 3 ? 0.2 : 0);                                  /* crowding squeezes out wild bees */
    out.bio += (p.flower > 0.5 && !p.spray ? 0.15 * n : 0) * (crowd < 1 ? 0.5 : 1);
  }
  out.health = hives.length ? health / hives.length : 0; out.price = out.kg ? qsum / out.kg : 1;
  const nearN = hives.filter((id) => near(PADS.find((x) => x.id === id))).length, need = L.need || 2;
  out.coverage = L.orchard ? clamp(nearN / need) : 0; out.fruit = Math.round(out.coverage * 100); out.fee = L.orchard ? nearN * FEE : 0; out.near = nearN;
  out.bio = clamp(0.25 + out.bio * 0.3 + strips * 0.15 - (L.spray && hives.some((h) => PADS.find((x) => x.id === h).spray) ? 0.25 : 0) - out.wild * 0.15 + (o.treated ? 0.05 : 0));
  return out;
}

/* a harvest: frames taken (capped share each 0..1), how many left for the bees, uncapping and spinning done 0..1 */
export const FRAMES = 8, LEAVE = 2;
export function harvest(L, kgAvail, frames, o = {}) {
  const taken = frames.length, share = taken / FRAMES, capped = taken ? frames.reduce((a, f) => a + f, 0) / taken : 0;
  const kg = kgAvail * share * 0.9, left = FRAMES - taken, starve = left < LEAVE;
  const moisture = 17 + (1 - capped) * 6;                                                       /* capped honey about 17 percent water */
  const quality = clamp(0.35 + capped * 0.4 + (o.uncap ?? 1) * 0.1 + (o.spin ?? 1) * 0.05 + (o.filter ?? 1) * 0.1 - (moisture > 19 ? 0.15 : 0));
  return { kg: Math.round(kg * 10) / 10, jars: Math.floor(kg / JAR_KG), moisture: Math.round(moisture * 10) / 10, quality, starve, left, capped };
}

/* a customer: the most they would pay for a jar. taste lifts it, eco label lifts it, quality matters most */
export function customer(r, quality, eco, tasted, price = 1) {
  const taste = tasted ? 1.12 : 1, want = FAIR * (0.55 + 0.95 * quality) * (1 + 0.2 * eco) * taste * price * (0.82 + 0.4 * r);
  return want;
}
export const mood = (want, price) => (price > want * 1.15 ? "dear" : price > want ? "hmm" : price < want * 0.75 ? "deal" : "ok");

/* the levels. stages: inspect, place, harvest, stall, books */
export const LEVELS = [
  { id: 1, name: { en: "Open a hive", es: "Abre una colmena" }, stages: ["fly", "inspect", "stall"], secs: 45, hives: 1, cash: 100, jars: 8, jarQ: 0.7, customers: 6, target: 40, need: 2, orchard: false, spray: false, mites: false, eco: 0, family: 0, hint: 1, fixed: true, pads: ["yard"] },
  { id: 2, name: { en: "Bees at work", es: "Las abejas trabajan" }, stages: ["place", "books"], hives: 3, cash: 120, need: 2, orchard: true, spray: false, mites: false, eco: 0, family: 0, target: 70, hint: 1, pads: ["yard", "orchard", "bare"] },
  { id: 3, name: { en: "Harvest day", es: "Día de cosecha" }, stages: ["harvest", "stall"], hives: 2, cash: 100, jars: 0, kg: 16, customers: 8, target: 70, need: 2, orchard: false, spray: false, mites: false, eco: 0, family: 0, hint: 1, pads: ["yard"] },
  { id: 4, name: { en: "The honey stall", es: "El puesto de miel" }, stages: ["stall", "books"], hives: 3, cash: 150, jars: 20, jarQ: 0.85, customers: 12, target: 150, need: 2, orchard: false, spray: false, mites: false, eco: 0, family: 0, hint: 2, pads: ["meadow"] },
  { id: 5, name: { en: "Nature positive", es: "A favor de la naturaleza" }, stages: ["place", "harvest", "stall", "books"], hives: 4, cash: 200, customers: 10, target: 130, need: 3, orchard: true, spray: true, mites: true, eco: 1, family: 0, hint: 2, strips: true, pads: null },
  { id: 6, name: { en: "Family farm", es: "La finca familiar" }, stages: ["inspect", "place", "harvest", "stall", "books"], hives: 6, cash: 260, customers: 14, target: 110, need: 3, orchard: true, spray: true, mites: true, eco: 1, family: 70, hint: 3, strips: true, helper: true, pads: null },
];

/* stars: 1 for finishing, +1 profit target, +1 for a healthy colony and a richer valley */
export function stars(L, r) { return 1 + (r.profit >= L.target ? 1 : 0) + (r.bio >= (L.stages.includes("place") ? 0.55 : 0) && r.health >= 0.7 && (!L.family || r.family) ? 1 : 0); }
