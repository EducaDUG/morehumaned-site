/* Outback Pizza rules: fractions, money, fuel, tyres, bends. Pure functions, no DOM, so the maths can be checked without playing. */
export const KM = 80;            // world units in one kilometre
export const TANK_KM = 200;      // kilometres on a full tank at a steady 60 km/h
export const TANK_PRICE = 36;    // dollars for a full tank
export const PIZZA_PRICE = 20;   // dollars for a whole pizza
export const TYRE_KM = 600;      // kilometres a set of tyres lasts
export const TYRE_PRICE = 60;
export const DOCTOR = 12;        // one third of a tank's price, per bruise
export const MECH = 24;          // two thirds of a tank's price
export const TOW = 18;           // half a tank's price

/* ---------- fractions: a fraction is [top, bottom] ---------- */
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const norm = ([a, b]) => { const g = gcd(a, b) || 1; return [a / g, b / g]; };
export const plus = (x, y) => norm([x[0] * y[1] + y[0] * x[1], x[1] * y[1]]);
export const sum = (list) => list.reduce(plus, [0, 1]);
export const same = (x, y) => x[0] * y[1] === y[0] * x[1];
export const val = (x) => x[0] / x[1];
export const txt = (x) => (x[1] === 1 ? String(x[0]) : `${x[0]}/${x[1]}`);
export const money = (m) => (m < 0 ? "-$" : "$") + Math.abs(m).toFixed(2).replace(/\.00$/, "");

/* ---------- the bike ---------- */
export const burn = (kmh) => (0.6 + 0.4 * (kmh / 60) ** 2) / TANK_KM;      // tanks used per kilometre: going faster costs more
export const wearPerKm = (kmh) => (1 + Math.max(0, kmh - 60) / 60) / TYRE_KM; // fraction of a set of tyres
/* the bend's advisory speed from how sharp it is; worn tyres lower what the bike can really take */
export const advice = (curv) => Math.round(Math.max(35, Math.min(90, 100 - Math.abs(curv) * 16000)) / 5) * 5;
export const gripLimit = (adv, wear) => adv + 22 - 14 * Math.min(1, wear);
export const LITRES = 12;        // litres in a full tank
/* a bike keeps going straight unless you steer: sideways drift towards the outside of a bend, in world units per second.
   Grows with how sharp the bend is and with speed squared. speed is in world units per second, dir is +1 out, -1 home. */
export const drift = (curv, speed, dir) => -dir * curv * speed * speed * 1.5;

export const FLAVOURS = {
  marg: { en: "Margherita", es: "Margarita", base: "#d9402b", cheese: "#fff4cf" },
  pepp: { en: "Pepperoni", es: "Pepperoni", base: "#d9402b", cheese: "#ffd966" },
  hawa: { en: "Hawaiian", es: "Hawaiana", base: "#d9402b", cheese: "#ffd966" },
  veg: { en: "Veggie", es: "Verduras", base: "#d9402b", cheese: "#ffe9a6" },
  bbq: { en: "BBQ chicken", es: "Pollo BBQ", base: "#8a3b1c", cheese: "#ffd966" }
};

/* ---------- levels ----------
   den: the gauge is marked in 1/den of a tank.  fuel: what is in the tank at the start.  hint: 1 the pump says what to fill to,
   2 a coloured band shows the trip, 3 only the distance is given.  Each job is one house: km away, items = flavour, the parts of one pizza
   the customer wants (they add up), and cut = how many slices that pizza is already cut into (1 = whole, you cut it yourself). */
const job = (who, km, ...items) => ({ who, km, items: items.map(([f, parts, cut]) => ({ f, parts, cut })) });
export const LEVELS = [
  { name: { en: "Halves", es: "Mitades" }, cash: 30, den: 4, fuel: [1, 4], hint: 1, fill: [1, 2], bend: 0.35, target: 4, wear: 0, fail: 0,
    jobs: [job("Ellie", 5, ["marg", [[1, 2]], 2])] },
  { name: { en: "Quarters", es: "Cuartos" }, cash: 30, den: 4, fuel: [0, 1], hint: 1, fill: [3, 4], bend: 0.5, target: 8, wear: 0, fail: 0,
    jobs: [job("Tom", 10, ["pepp", [[3, 4]], 4], ["hawa", [[1, 4]], 4])] },
  { name: { en: "Thirds and sixths", es: "Tercios y sextos" }, cash: 36, den: 6, fuel: [1, 6], hint: 1, fill: [2, 3], bend: 0.6, target: 10, wear: 0.1, fail: 0,
    jobs: [job("Maggie", 15, ["marg", [[2, 3]], 6], ["veg", [[1, 6]], 6])] },
  { name: { en: "Only a fifth", es: "Solo un quinto" }, cash: 8, den: 5, fuel: [0, 1], hint: 2, bend: 0.7, target: 6, wear: 0.15, fail: 0,
    jobs: [job("Bruce", 10, ["pepp", [[2, 5]], 5], ["bbq", [[1, 5]], 5])] },
  { name: { en: "Adding up", es: "Sumar" }, cash: 40, den: 8, fuel: [1, 8], hint: 2, bend: 0.8, target: 20, wear: 0.2, fail: 0,
    jobs: [job("Sheila", 15, ["pepp", [[1, 2], [1, 4]], 8]), job("Jacko", 25, ["marg", [[3, 8]], 8], ["hawa", [[1, 4]], 8])] },
  { name: { en: "Engine trouble", es: "Problemas del motor" }, cash: 45, den: 10, fuel: [1, 10], hint: 3, bend: 0.9, target: 14, wear: 0.55, fail: 1,
    jobs: [job("Kev", 20, ["marg", [[3, 10]], 10], ["pepp", [[1, 2]], 10], ["veg", [[1, 5]], 10])] },
  { name: { en: "Cut it yourself", es: "Corta tú mismo" }, cash: 40, den: 12, fuel: [1, 12], hint: 3, bend: 1, target: 25, wear: 0.4, fail: 1,
    jobs: [job("Dot", 15, ["marg", [[1, 3], [1, 4]], 1], ["bbq", [[5, 6]], 1]), job("Rex", 20, ["hawa", [[3, 4]], 1])] },
  { name: { en: "Rush hour", es: "Hora punta" }, cash: 30, den: 12, fuel: [1, 12], hint: 3, bend: 1.15, target: 40, wear: 0.5, fail: 1,
    jobs: [job("Nell", 10, ["pepp", [[2, 3]], 6], ["veg", [[1, 6]], 6]), job("Pat", 20, ["marg", [[1, 2], [1, 3]], 1], ["hawa", [[1, 4]], 12]), job("Lou", 30, ["bbq", [[3, 4]], 4], ["pepp", [[1, 3]], 1])] }
];

/* what the customer wants for one item, and what is in the box */
export const wanted = (it) => sum(it.parts);
export const checkBox = (job, box) => job.items.map((it, i) => { const b = box[i] || [0, 1], got = norm([b[0], b[1]]); return { it, got, ok: b[0] > 0 && same(got, wanted(it)) }; });

/* the road: sideways position along its length, so bends are the same every time a level is played */
export function roadX(bend, s) { return bend * (18 * Math.sin(s / 120 + 0.6) + 9 * Math.sin(s / 55 + 2.1) + 5 * Math.sin(s / 260)); }
export function roadSlope(bend, s) { return bend * (18 / 120 * Math.cos(s / 120 + 0.6) + 9 / 55 * Math.cos(s / 55 + 2.1) + 5 / 260 * Math.cos(s / 260)); }
export function roadCurve(bend, s) { const d = -bend * (18 / 14400 * Math.sin(s / 120 + 0.6) + 9 / 3025 * Math.sin(s / 55 + 2.1) + 5 / 67600 * Math.sin(s / 260)), k = roadSlope(bend, s); return d / Math.pow(1 + k * k, 1.5); }

/* the bill for a level */
export function stars(L, st) { return 1 + (st.profit >= L.target ? 1 : 0) + (st.complaints === 0 ? 1 : 0); }
