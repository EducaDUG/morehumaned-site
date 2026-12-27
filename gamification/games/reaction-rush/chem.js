/* Reaction Rush chemistry rules (pure logic). Reactor contents must be an exact whole-number multiple of ONE reaction's reactants, or the batch spills.
   Every reaction is checked at load: atoms on the left equal atoms on the right (conservation of mass). */
export const ATOM = { H: { col: 0xf4f4f4, name: "Hydrogen" }, C: { col: 0x3a3a44, name: "Carbon" }, N: { col: 0x4a7aff, name: "Nitrogen" }, O: { col: 0xff4a4a, name: "Oxygen" }, Na: { col: 0xb06aff, name: "Sodium" }, Cl: { col: 0x4adf6a, name: "Chlorine" }, Mg: { col: 0xffa23a, name: "Magnesium" } };
export const MOL = { H2: { H: 2 }, O2: { O: 2 }, N2: { N: 2 }, Cl2: { Cl: 2 }, C: { C: 1 }, Na: { Na: 1 }, Mg: { Mg: 1 }, H2O: { H: 2, O: 1 }, CO2: { C: 1, O: 2 }, NH3: { N: 1, H: 3 }, NaCl: { Na: 1, Cl: 1 }, CH4: { C: 1, H: 4 }, HCl: { H: 1, Cl: 1 }, MgCl2: { Mg: 1, Cl: 2 } };
export const NAME = { en: { H2: "Hydrogen", O2: "Oxygen", N2: "Nitrogen", Cl2: "Chlorine", C: "Carbon", Na: "Sodium", Mg: "Magnesium", H2O: "Water", CO2: "Carbon dioxide", NH3: "Ammonia", NaCl: "Salt", CH4: "Methane", HCl: "Hydrochloric acid", MgCl2: "Magnesium chloride" }, es: { H2: "Hidrógeno", O2: "Oxígeno", N2: "Nitrógeno", Cl2: "Cloro", C: "Carbono", Na: "Sodio", Mg: "Magnesio", H2O: "Agua", CO2: "Dióxido de carbono", NH3: "Amoníaco", NaCl: "Sal", CH4: "Metano", HCl: "Ácido clorhídrico", MgCl2: "Cloruro de magnesio" } };
export const SUB = { 2: "\u2082", 3: "\u2083", 4: "\u2084" };
export const fmt = (m) => m.replace(/\d/g, (d) => SUB[d] || d);
export const RECIPES = [
  { id: "water", r: { H2: 2, O2: 1 }, p: { H2O: 2 } }, { id: "co2", r: { C: 1, O2: 1 }, p: { CO2: 1 } }, { id: "salt", r: { Na: 2, Cl2: 1 }, p: { NaCl: 2 } }, { id: "nh3", r: { N2: 1, H2: 3 }, p: { NH3: 2 } }, { id: "hcl", r: { H2: 1, Cl2: 1 }, p: { HCl: 2 } },
  { id: "split", r: { H2O: 2 }, p: { H2: 2, O2: 1 } }, { id: "burn", r: { CH4: 1, O2: 2 }, p: { CO2: 1, H2O: 2 } }, { id: "mg", r: { Mg: 1, HCl: 2 }, p: { MgCl2: 1, H2: 1 } }
];
const atoms = (side) => { const t = {}; for (const [m, n] of Object.entries(side)) for (const [a, c] of Object.entries(MOL[m])) t[a] = (t[a] || 0) + c * n; return t; };
export const balanced = (rc) => { const a = atoms(rc.r), b = atoms(rc.p); return Object.keys({ ...a, ...b }).every((k) => a[k] === b[k]); };
export const tally = (contents) => atoms(contents);
export function match(contents) { const keys = Object.keys(contents).filter((k) => contents[k] > 0); if (!keys.length) return null; for (const rc of RECIPES) { const rk = Object.keys(rc.r); if (keys.length !== rk.length || !keys.every((k) => rc.r[k] !== undefined)) continue; const k = contents[rk[0]] / rc.r[rk[0]]; if (Number.isInteger(k) && k >= 1 && rk.every((m) => contents[m] === rc.r[m] * k)) return { rc, k }; } return null; }
export const LEVELS = [
  { id: "first", dur: 120, goal: 4, crates: ["H2", "O2", "C", "Na", "Cl2"], rec: ["water", "co2", "salt"], orders: [["H2O", 2, 70], ["CO2", 1, 60], ["NaCl", 2, 70]], gap: 16 },
  { id: "balance", dur: 130, goal: 5, crates: ["H2", "O2", "N2", "Cl2"], rec: ["water", "nh3", "hcl"], orders: [["H2O", 4, 80], ["NH3", 2, 75], ["HCl", 2, 60], ["H2O", 2, 60]], gap: 15 },
  { id: "split", dur: 130, goal: 5, crates: ["H2O", "H2", "O2"], rec: ["split", "water"], orders: [["H2", 2, 65], ["O2", 1, 60], ["H2O", 2, 60], ["H2", 4, 90]], gap: 14 },
  { id: "burn", dur: 140, goal: 5, crates: ["CH4", "O2", "H2O", "C"], rec: ["burn", "co2", "split"], orders: [["CO2", 1, 70], ["H2O", 2, 70], ["H2", 2, 80], ["CO2", 1, 60]], gap: 14 },
  { id: "acid", dur: 140, goal: 5, crates: ["Mg", "HCl", "H2", "Cl2"], rec: ["mg", "hcl"], orders: [["MgCl2", 1, 80], ["HCl", 2, 60], ["H2", 1, 70], ["MgCl2", 1, 70]], gap: 14 },
  { id: "rush", dur: 160, goal: 8, crates: ["H2", "O2", "N2", "Cl2", "C", "Na", "CH4", "Mg", "HCl", "H2O"], rec: ["water", "co2", "salt", "nh3", "hcl", "split", "burn", "mg"], orders: [["H2O", 2, 55], ["CO2", 1, 55], ["NaCl", 2, 55], ["NH3", 2, 60], ["MgCl2", 1, 70], ["H2", 2, 60], ["HCl", 2, 55], ["CO2", 1, 55]], gap: 11 }
];
// can an order be made in one reaction from the level's crates?  returns {rc, k} or null
export function plan(L, mol, n) { for (const rc of RECIPES) { if (!L.rec.includes(rc.id) || !rc.p[mol] || n % rc.p[mol]) continue; const k = n / rc.p[mol]; if (Object.keys(rc.r).every((m) => L.crates.includes(m))) return { rc, k }; } return null; }
RECIPES.forEach((rc) => { if (!balanced(rc)) throw new Error("unbalanced recipe " + rc.id); });
