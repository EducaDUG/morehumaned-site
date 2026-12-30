/* The rules of Lumen Drift, kept apart from the drawing so they can be tested. */
export const BOUNDS = { x: 4.4, lo: -2.8, hi: 3.4 };
/* folding the fins makes the glider narrow and fast, gliding makes it wide and slower */
export const SPEED = { open: 11, fold: 18, boost: 24 };
export const speedOf = ({ fold = 0, boost = 0 }) => (boost > 0 ? SPEED.boost : SPEED.open + (SPEED.fold - SPEED.open) * fold);
export const halfWidth = (fold) => 1.7 - 1.05 * fold;
export const touches = (P, it) => Math.hypot(P.x - it.x, P.y - it.y) <= it.r;

/* what each specimen holds: only the plant cell has a wall, chloroplasts and a large water vacuole */
export const CELLS = {
  animal: ["membrane", "nucleus", "ribosomes", "mitochondrion", "cytoplasm"],
  plant: ["wall", "membrane", "nucleus", "ribosomes", "mitochondrion", "cytoplasm", "chloroplast", "vacuole"]
};

/* sugar: chloroplasts need light AND water AND carbon dioxide; mitochondria release energy from sugar, day or night */
export const leaf = () => ({ store: 0, energy: 0 });
export function shine(c, { light, water = true, co2 = true }) { if (!(light && water && co2)) return false; c.store++; return true; }
export function burn(c) { if (c.store < 1) return false; c.store--; c.energy++; return true; }

/* stars are harmony layers: how many of the optional notes were gathered */
export const stars = (got, all) => (all === 0 || got / all >= 0.75 ? 3 : got / all >= 0.4 ? 2 : 1);
