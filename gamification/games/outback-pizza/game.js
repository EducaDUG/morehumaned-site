/* Outback Pizza Express: deliver pizza across the Australian outback by motorbike. Fractions are the work: fill the tank to 3/8, cut and box
   2/3 of a Margherita, then ride it to the house. Wrong fractions mean a complaint and a drive back, which costs petrol and tyres.
   Fast corners make you fall, falls cost doctor bills. Money, fuel and fractions all have to add up. */
import { createGame } from "../../engine/pl-kit.js?v=8";
import { createMusic } from "../../engine/pl-music.js?v=3";
import { stage3d, buttons, keys } from "../../engine/pl-3d.js?v=1";
import { relief } from "../../engine/pl-relief.js?v=4";
import { landscape } from "../../engine/pl-world.js?v=6";
import { lookAround } from "../../engine/pl-view.js?v=3";
import * as sim from "./sim.js?v=2";
import { kit } from "./world.js?v=4";

const { LEVELS, KM, TANK_PRICE, PIZZA_PRICE, TYRE_PRICE, DOCTOR, MECH, TOW, FLAVOURS, money, txt, val } = sim, TAU = Math.PI * 2;
const G = createGame({ id: "outback-pizza", name: { en: "Outback Pizza Express", es: "Pizza Express del Outback" }, levels: LEVELS.length, theme: { bg: "#c8743a", sig: "#ffd24a" } });
const music = createMusic(G, {}); addEventListener("pointerdown", () => music.start(), { once: true });
const TX = {
  en: { intro: "Fill the tank, box the right fractions, ride, deliver, get paid.", go: "GO", slow: "SLOW", left: "Left", right: "Right", knock: "Knock on the door", load: "Load the bike", cut: "Cut", pump: "Pay and ride", hint: "Hint",
    c0: "Tap a pizza to bring it to the board", c1: "Tap slices to put them in the box", c2: "Box ready? Load the bike", ride: "Hold the road to ride and slide to steer into every bend", fuelLow: "Fuel is low. Stop at the petrol station", stop: "Pull in", park: "Park", home: "Park at the pizzeria",
    walk: "Carrying the pizza to the door", knockC: "Tap to knock", fall: "Ouch! You took the bend too fast", weed: "A tumbleweed! Steer around it", dry: "Out of petrol! Joe tows you to the pump", cantAfford: "Not enough money for more petrol", gravel: "Off the road! Steer back", full: "Full", added: "Petrol you added", remain: "Money left", owe: "You owe Joe", tab: "Joe puts the rest on your tab",
    decoy: "That one is not on this order", empty: "The box is empty", engine: "Engine trouble! Joe tows you to the garage", ok: "OK", fixed: "Fix it and ride", withTyres: "Fix it and new tyres", back: "Wrong fractions: ride back to the pizzeria to fix it",
    next: "Next house", payd: "Paid", noPay: "Not paid: wrong amount", gaveUp: "The customer gave up on this one", allGood: "Perfect order!", level: "Level", profit: "Profit", target: "Target", doctor: "The doctor", hurt: "Three bruises: see the doctor in town", tipT: "Tip",
    ticket: "Order", wants: "wants", hint1: "take", slices: "slices", of: "of", cutInto: "Cut into", pizzaOf: "of one pizza", price: "Full tank", fill: "Fill to", trip: "Trip needs", roundTrip: "Round trip", tankLasts: "A full tank lasts", between: "over", bend: "BEND", tyres: "Tyres", bruises: "Bruises", spare: "Add a little spare for hills and speed.",
    sales: "Pizza sales", tips: "Tips", fuel: "Petrol used", tyreWear: "Tyre wear", repairs: "Repairs", tow: "Tow", doc: "Doctor", cash: "Cash", hello: ["G'day mate!", "Ripper, thanks!", "Oi, that's wrong!", "Not what I ordered!"], wanted: "Wanted", got: "You brought", garage: "Joe's Garage", parts: "Parts", work: "Work", bill: "Bill", tank: "tank", newTyres: "New tyres", fuelTap: "Tap Stop to fill up with petrol", parkTap: "Tap Park at the house" },
  es: { intro: "Llena el depósito, prepara las fracciones, conduce, entrega y cobra.", go: "IR", slow: "FRENAR", left: "Izquierda", right: "Derecha", knock: "Llamar a la puerta", load: "Cargar la moto", cut: "Cortar", pump: "Pagar y salir", hint: "Pista",
    c0: "Toca una pizza para llevarla a la tabla", c1: "Toca los trozos para meterlos en la caja", c2: "¿Caja lista? Carga la moto", ride: "Mantén el dedo para avanzar y desliza para girar en cada curva", fuelLow: "Poca gasolina. Para en la gasolinera", stop: "Parar", park: "Aparcar", home: "Aparca en la pizzería",
    walk: "Llevando la pizza a la puerta", knockC: "Toca para llamar", fall: "¡Ay! Tomaste la curva muy rápido", weed: "¡Una bola de maleza! Esquívala", dry: "¡Sin gasolina! Joe te remolca al surtidor", cantAfford: "No te alcanza para más gasolina", gravel: "¡Fuera del camino! Vuelve", full: "Lleno", added: "Gasolina que echaste", remain: "Te queda", owe: "Le debes a Joe", tab: "Joe lo apunta a tu cuenta",
    decoy: "Esa no está en este pedido", empty: "La caja está vacía", engine: "¡Fallo del motor! Joe te remolca al taller", ok: "OK", fixed: "Arreglar y salir", withTyres: "Arreglar y ruedas nuevas", back: "Fracciones mal: vuelve a la pizzería a corregirlo",
    next: "Siguiente casa", payd: "Pagado", noPay: "No se paga: cantidad incorrecta", gaveUp: "El cliente se rindió con este", allGood: "¡Pedido perfecto!", level: "Nivel", profit: "Ganancia", target: "Meta", doctor: "El doctor", hurt: "Tres moretones: ve al doctor del pueblo", tipT: "Propina",
    ticket: "Pedido", wants: "quiere", hint1: "toma", slices: "trozos", of: "de", cutInto: "Cortar en", pizzaOf: "de una pizza", price: "Depósito lleno", fill: "Llenar hasta", trip: "El viaje necesita", roundTrip: "Ida y vuelta", tankLasts: "Un depósito lleno dura", between: "más de", bend: "CURVA", tyres: "Ruedas", bruises: "Moretones", spare: "Añade un poco de reserva por cuestas y velocidad.",
    sales: "Venta de pizzas", tips: "Propinas", fuel: "Gasolina usada", tyreWear: "Desgaste de ruedas", repairs: "Reparaciones", tow: "Remolque", doc: "Doctor", cash: "Dinero", hello: ["¡Buenas, amigo!", "¡Genial, gracias!", "¡Eh, eso está mal!", "¡No es lo que pedí!"], wanted: "Pidió", got: "Trajiste", garage: "Taller de Joe", parts: "Piezas", work: "Mano de obra", bill: "Factura", tank: "depósito", newTyres: "Ruedas nuevas", fuelTap: "Toca Parar para llenar el depósito", parkTap: "Toca Aparcar en la casa" }
};
const T = (k) => TX[G.lang][k], FL = (f) => FLAVOURS[f][G.lang], still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fr = ([a, b]) => `<span class="op-fr"><i>${a}</i><b>${b}</b></span>`, plusSign = '<span class="op-pl">+</span>';
const lcm = (a, b) => (a / sim.gcd(a, b)) * b;
function pie(parts, size = 44, got) {
  const b = parts.reduce((m, p) => lcm(m, p[1]), 1), r = size / 2 - 2, c = size / 2, cols = ["#e8552b", "#ffb02e", "#c23b8a"]; let a0 = -Math.PI / 2, out = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${c}" cy="${c}" r="${r}" fill="#f3dfb2" stroke="#7a4a1a" stroke-width="2"/>`;
  parts.forEach((p, i) => { const f = p[0] / p[1], a1 = a0 + f * TAU, col = got ? "#4aae52" : cols[i % 3]; out += f >= 0.999 ? `<circle cx="${c}" cy="${c}" r="${r}" fill="${col}"/>` : f > 0 ? `<path d="M${c} ${c}L${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)}A${r} ${r} 0 ${f > 0.5 ? 1 : 0} 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)}Z" fill="${col}"/>` : ""; a0 = a1; });
  if (b > 1) for (let k = 0; k < b; k++) { const a = -Math.PI / 2 + (k / b) * TAU; out += `<line x1="${c}" y1="${c}" x2="${c + r * Math.cos(a)}" y2="${c + r * Math.sin(a)}" stroke="#7a4a1a" stroke-width="1" opacity=".55"/>`; }
  return out + "</svg>";
}

/* ---------- screen furniture ---------- */
document.head.insertAdjacentHTML("beforeend", `<style>
.op{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:system-ui}.op>*{pointer-events:none}.op .hit{pointer-events:auto}
.op-dash{position:absolute;left:8px;top:8px;display:flex;flex-direction:column;gap:6px;width:136px}
.op-chip{background:rgba(40,22,10,.86);border:2px solid #e8b04a;border-radius:12px;padding:5px 10px;color:#ffe9b8;font:800 14px system-ui;display:flex;align-items:center;gap:6px;justify-content:space-between}
.op-gauge{position:relative;height:16px;border-radius:8px;background:#2a1608;border:2px solid #e8b04a;overflow:hidden;flex:1;min-width:62px}.op-gauge i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#ffb02e,#ffd24a)}.op-gauge.low i{background:#ff6a4a;animation:opb .5s infinite alternate}.op-gauge u{position:absolute;top:0;bottom:0;width:1px;background:#0006}
@keyframes opb{to{opacity:.55}}
.op-speed{font:900 30px/1 system-ui;color:#fff;text-shadow:0 2px 6px #000;padding:2px 6px}.op-speed small{font:800 11px system-ui;display:block;opacity:.85}
.pk-stage canvas.op-map{position:absolute;right:8px;top:8px;width:112px;height:158px;border-radius:12px;border:2px solid #e8b04a;background:#f0dcae;box-shadow:0 4px 12px #0007}
.op-coach{position:absolute;left:8px;right:8px;bottom:8px;text-align:center;font:800 15px/1.25 system-ui;color:#fff;background:rgba(40,22,10,.9);border:2px solid #e8b04a;border-radius:14px;padding:8px 12px;text-shadow:0 1px 2px #000}
.op-coach.big{font-size:17px}
.op-ticket{position:absolute;left:8px;top:8px;width:min(58%,260px);background:#f6e6bd;color:#3a2210;border:3px solid #7a4a1a;border-radius:6px;padding:7px 9px;box-shadow:0 6px 14px #0008;transform:rotate(-1.2deg)}
.op-ticket h4{margin:0 0 4px;font:900 13px system-ui;letter-spacing:.04em;text-transform:uppercase}.op-ticket .row{display:flex;align-items:center;gap:7px;margin:3px 0;font:800 14px system-ui}
.op-tabs{display:flex;gap:4px;margin-bottom:5px}.op-tabs button{pointer-events:auto;flex:1;min-height:30px;border-radius:8px;border:2px solid #7a4a1a;background:#e8d29a;font:800 12px system-ui;color:#3a2210}.op-tabs button.on{background:#e8552b;color:#fff}
.op-fr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1;margin:0 2px;font:900 15px system-ui}.op-fr i{font-style:normal;border-bottom:2px solid currentColor;padding:0 3px 1px}.op-fr b{padding-top:1px}.op-pl{font:900 16px system-ui;margin:0 1px}
.op-tally{position:absolute;right:8px;top:8px;width:min(38%,150px);background:rgba(40,22,10,.88);border:2px solid #e8b04a;border-radius:10px;padding:6px 8px;color:#ffe9b8;font:800 13px system-ui}.op-tally div{margin:3px 0}
.op-pump{position:absolute;left:8px;right:8px;top:8px;background:rgba(40,22,10,.93);border:3px solid #e8b04a;border-radius:14px;padding:10px 12px;color:#ffe9b8;text-align:center}
.op-pump h3{margin:0 0 6px;font:900 17px system-ui}.op-big{position:relative;height:34px;border-radius:10px;background:#2a1608;border:3px solid #e8b04a;margin:34px 4px 24px}.op-big i{position:absolute;left:0;top:0;bottom:0;border-radius:6px;background:linear-gradient(90deg,#ffb02e,#ffe27a);transition:width .25s}
.op-big u{position:absolute;top:-8px;bottom:-8px;width:2px;background:#ffe9b8;text-decoration:none}.op-big u span{position:absolute;top:100%;left:-18px;width:38px;text-align:center;font:800 11px system-ui;color:#ffe9b8;margin-top:2px}
.op-mark{position:absolute;top:-16px;width:3px;bottom:-6px;background:#5ae06a}.op-mark span{position:absolute;bottom:100%;left:-34px;width:70px;text-align:center;font:900 11px system-ui;color:#5ae06a}
.op-mark.trip{background:#7ad0ff}.op-mark.trip span{color:#7ad0ff}
.op-row{display:flex;gap:8px;justify-content:center;margin-top:6px}.op-row button,.op-btn{pointer-events:auto;min-height:48px;min-width:56px;border-radius:12px;border:0;background:#ffd24a;color:#2a1608;font:900 16px system-ui;padding:0 14px;box-shadow:0 4px 0 #0006}.op-row button.alt{background:#4a2c16;color:#ffe9b8;border:2px solid #e8b04a}.op-row button:disabled{opacity:.4}
.op-check{position:absolute;inset:0;background:rgba(20,10,4,.78);display:flex;align-items:center;justify-content:center;pointer-events:auto;padding:10px}.op-card{background:#f6e6bd;color:#3a2210;border:4px solid #7a4a1a;border-radius:12px;padding:12px 14px;width:min(100%,380px);text-align:center;box-shadow:0 10px 30px #000a}
.op-card h3{margin:0 0 6px;font:900 18px system-ui}.op-card .row{display:flex;align-items:center;gap:8px;justify-content:center;margin:5px 0;font:800 14px system-ui;text-align:left}.op-card .no{color:#b3261e}.op-card .yes{color:#2a7a2e}.op-card p{margin:6px 0;font:700 14px/1.3 system-ui}
.sum{display:flex;justify-content:space-between;font:800 14px system-ui;padding:2px 6px;border-bottom:1px dashed #7a4a1a66}.sum.t{border:0;font-size:16px;font-weight:900}
.op-fade{position:absolute;inset:0;background:#1a0d05;opacity:0;transition:opacity .28s;z-index:8}.op-fade.on{opacity:1}
.op-stick{position:absolute;width:104px;height:104px;margin:-52px 0 0 -52px;border-radius:50%;border:3px solid #fff9;background:#0002;pointer-events:none;z-index:5}.op-stick i{position:absolute;left:30px;top:30px;width:38px;height:38px;border-radius:50%;background:#ffd24a;border:2px solid #fff}
.op-ctl{position:absolute;right:8px;bottom:62px;display:flex;gap:6px;pointer-events:none}
@media(max-width:480px){.op-card{font-size:13px}}
</style>`);
const UI = G.el("", "op"); G.stage.append(UI);
const el = (cls, html = "") => { const d = G.el(html, cls); UI.append(d); return d; };
const dash = el("op-dash"), mapc = document.createElement("canvas"); mapc.className = "op-map"; mapc.width = 224; mapc.height = 316; UI.append(mapc);
const coach = el("op-coach"), fade = el("op-fade"), ticket = el("op-ticket"), tally = el("op-tally"), pumpUI = el("op-pump"), check = el("op-check");
[mapc, ticket, tally, pumpUI, check, dash, coach].forEach((e) => (e.hidden = true));
let sayId = 0; const say = (t, big, ms = 0) => { coach.hidden = !t; coach.className = "op-coach" + (big ? " big" : ""); coach.innerHTML = t || ""; const id = ++sayId; if (ms && t) setTimeout(() => { if (id === sayId) coach.hidden = true; }, ms); };
const cut = (fn, ms = 300) => { fade.classList.add("on"); setTimeout(() => { fn(); fade.classList.remove("on"); }, ms); };

/* ---------- state ---------- */
let live = false, kept = [], dashT = 0, S3, K, L, lvl = 0, st, world, X, B, down, dust, view, bike, room, land, tm = 0, shake = 0, phase = "menu";
let station, pizzeria, houses = [], weeds = [], signs = [], walker = null, customer = null, camPos = null, camLook = null, shot = null, engineA = null;
const V3 = () => S3.THREE.Vector3;
const SIDE_P = 1, SIDE_S = -1, LANE = -1.9;
const sOf = (km) => km * KM;
const sStation = () => 1.5 * KM, sPizza = 0;
const parkLat = (kind) => (kind === "pump" ? 8.2 : 7);
const stopS = (kind, j) => (kind === "pump" ? sStation() : kind === "home" ? sPizza : st.jobs[j].km * KM);
const stopSide = (kind, j) => (kind === "pump" ? SIDE_S : kind === "home" ? SIDE_P : j % 2 ? SIDE_S : SIDE_P);
const bendAt = (s) => sim.roadCurve(L.bend, s);

function mkState() {
  const jobs = L.jobs.map((j, i) => ({ ...j, i, items: j.items.map((it) => ({ ...it, ok: false, tries: 0, n: it.cut, taken: 0, cutDone: it.cut > 1, gave: false })), done: false, pay: 0 }));
  return { cash: L.cash, cash0: L.cash, fuel: L.fuel[0] / L.fuel[1], fuel0: L.fuel[0] / L.fuel[1], wear: L.wear, wear0: L.wear, bruises: 0, earned: 0, tips: 0, repairs: 0, doctor: 0, tow: 0, complaints: 0, km: 0,
    s: 0, dir: 1, lat: LANE, v: 0, vT: 0, fall: 0, jobs, carry: [], redo: [], breakdown: !L.fail, pull: null, noFall: true, weedCd: 0, curStop: null };
}

/* ---------- the world ---------- */
function build(i) {
  if (world) S3.scene.remove(world); world = new S3.THREE.Group(); S3.scene.add(world); L = LEVELS[i]; const { THREE } = S3; X = (s) => sim.roadX(L.bend, s); weeds = []; signs = []; houses = []; walker = null; customer = null;
  const far = Math.max(...L.jobs.map((j) => j.km)) * KM, len = far + 360;
  const road = K.road(len, X); world.add(road);
  const place = (o, s, side, off, face = 0) => { o.position.set(X(s) + side * off, 0, -s); o.rotation.y = (side > 0 ? -Math.PI / 2 : Math.PI / 2) + face - Math.atan(sim.roadSlope(L.bend, s)); world.add(o); return o; };
  pizzeria = place(K.pizzeria(), 0, SIDE_P, 17); station = place(K.petrolStation(), sStation(), SIDE_S, 11);
  L.jobs.forEach((j, n) => { const h = K.homestead(n); place(h, j.km * KM, n % 2 ? SIDE_S : SIDE_P, 26); houses.push(h); });
  /* scatter: gum trees, rocks, tufts, fence posts and far mesas, all instanced so the long road stays light */
  const inst = (geo, mat, n, fill) => { const m = new THREE.InstancedMesh(geo, mat, n), d = new THREE.Object3D(); for (let k = 0; k < n; k++) { fill(d, k); d.updateMatrix(); m.setMatrixAt(k, d.matrix); } m.castShadow = false; m.frustumCulled = false; world.add(m); return m; };
  const stops = [0, sStation(), ...L.jobs.map((j) => j.km * KM)], near = (s, d = 26) => stops.some((x) => Math.abs(s - x) < d);
  const rr = K.rnd, spots = (n, min, max) => Array.from({ length: n }, () => { let s = -80 + rr() * (len + 160), side = rr() < 0.5 ? -1 : 1, o = min + rr() * (max - min); if (near(s, 34) && o < 45) o += 45; return [s, side, o]; });
  const T1 = spots(Math.round(len / 9), 9, 90), trunk = new THREE.CylinderGeometry(0.2, 0.4, 4.2, 6), leaf = new THREE.IcosahedronGeometry(1.7, 0);
  inst(trunk, S3.mat(0xe8e2d0, { roughness: 1 }), T1.length, (d, k) => { const [s, side, o] = T1[k], sc = 0.8 + rr() * 0.9; d.position.set(X(s) + side * o, 2.1 * sc, -s); d.scale.set(sc, sc, sc); d.rotation.set(0, rr() * 6, (rr() - 0.5) * 0.2); });
  inst(leaf, S3.mat(0x7c8f56, { roughness: 1, flatShading: true }), T1.length, (d, k) => { const [s, side, o] = T1[k], sc = 0.8 + rr() * 0.9; d.position.set(X(s) + side * o, 4.6 * sc, -s); d.scale.set(sc * 1.1, sc * 0.8, sc * 1.1); d.rotation.set(0, rr() * 6, 0); });
  const R1 = spots(Math.round(len / 7), 6, 120);
  inst(new THREE.DodecahedronGeometry(1, 0), relief(THREE, S3.mat(0xa5603a, { flatShading: true, roughness: 1 }), { scale: 0.22, bump: 0.6, shade: 0.55 }), R1.length, (d, k) => { const [s, side, o] = R1[k], sc = 0.4 + rr() * rr() * 3; d.position.set(X(s) + side * o, sc * 0.4, -s); d.scale.set(sc, sc * 0.7, sc); d.rotation.set(rr(), rr() * 6, rr()); });
  const U1 = spots(Math.round(len / 2.2), 5.5, 60);
  inst(new THREE.ConeGeometry(0.5, 0.9, 5), S3.mat(0xb8a24a, { flatShading: true, roughness: 1 }), U1.length, (d, k) => { const [s, side, o] = U1[k], sc = 0.6 + rr(); d.position.set(X(s) + side * o, 0.35 * sc, -s); d.scale.set(sc, sc, sc); d.rotation.set(0, rr() * 6, 0); });
  /* mesas, cacti, rock arches and balloons are fixed in the world (never carried with the camera), so the rider really reaches and passes them */
  const along = (n, min, max) => Array.from({ length: n }, (_, k) => [-360 + ((k + rr()) / n) * (len + 820), k % 2 ? 1 : -1, min + rr() * (max - min)]);
  const M1 = along(Math.round((len + 820) / 24), 85, 250).map(([s, side, o]) => [s, side, o, 14 + rr() * 30, 12 + rr() * 16, rr() * 6]);
  inst(new THREE.CylinderGeometry(0.75, 1, 1, 7), relief(THREE, S3.mat(0xc2623a, { flatShading: true, roughness: 1 }), { scale: 0.05, bump: 0.6, shade: 0.55 }), M1.length, (d, k) => { const [s, side, o, h, w, a] = M1[k]; d.position.set(X(s) + side * o, h / 2, -s); d.scale.set(w, h, w); d.rotation.set(0, a, 0); });
  inst(new THREE.CylinderGeometry(0.78, 0.78, 1, 7), relief(THREE, S3.mat(0xe0b078, { flatShading: true, roughness: 1 }), { scale: 0.08, bump: 0.5, shade: 0.4 }), M1.length, (d, k) => { const [s, side, o, h, w, a] = M1[k]; d.position.set(X(s) + side * o, h, -s); d.scale.set(w, 2.2, w); d.rotation.set(0, a, 0); });
  const C1 = spots(Math.round(len / 16), 10, 55).map((c) => [...c, 0.8 + rr() * 0.9]), green = S3.mat(0x3f8a52, { flatShading: true, roughness: 0.9 });
  const cactus = (geo, x, y) => inst(geo, green, C1.length, (d, k) => { const [s, side, o, sc] = C1[k]; d.position.set(X(s) + side * o + x * sc, y * sc, -s); d.scale.setScalar(sc); d.rotation.set(0, 0, 0); });
  cactus(new THREE.CylinderGeometry(0.45, 0.5, 3.4, 8), 0, 1.7); cactus(new THREE.BoxGeometry(2, 0.4, 0.4), 0, 1.7); cactus(new THREE.CylinderGeometry(0.22, 0.22, 1.3, 8), -0.95, 2.3); cactus(new THREE.CylinderGeometry(0.22, 0.22, 1.3, 8), 0.95, 2.3);
  for (let k = 0, s = 260; s < len + 200; s += 520, k++) {
    const side = k % 2 ? 1 : -1, arch = K.mesh(new THREE.TorusGeometry(9, 2.4, 7, 18, Math.PI), S3.mat(0xc4683e, { flatShading: true }), X(s) + side * 52, 0, -s, world); arch.rotation.y = -side * 0.5;
    const col = [0xe8456a, 0xffb02a, 0x7a5ae8, 0x2ab8c8][k % 4], env = K.mesh(new THREE.SphereGeometry(3.4, 14, 10), S3.mat(col), X(s + 250) - side * 55, 27, -(s + 250), world); env.scale.y = 1.2;
    K.mesh(new THREE.BoxGeometry(1.6, 1.2, 1.6), S3.mat(0x8a5a30), env.position.x, 20.4, env.position.z, world);
  }
  const nF = Math.round(len / 12); inst(new THREE.CylinderGeometry(0.09, 0.11, 1.5, 5), S3.mat(0x6a4a2c, { roughness: 1 }), nF * 2, (d, k) => { const s = -60 + (k >> 1) * 12, side = k & 1 ? 1 : -1; d.position.set(X(s) + side * 7.2, 0.75, -s); d.scale.setScalar(near(s) ? 0.0001 : 1); d.rotation.set(0, 0, 0); });
  inst(new THREE.BoxGeometry(0.03, 0.03, 12.2), S3.mat(0x333333), nF * 2, (d, k) => { const s = -54 + (k >> 1) * 12, side = k & 1 ? 1 : -1; d.position.set(X(s) + side * 7.2, 1.1 + (k % 3) * 0.12, -s); d.scale.setScalar(near(s) ? 0.0001 : 1); d.rotation.set(0, Math.atan(sim.roadSlope(L.bend, s)), 0); });
  /* a windmill and a water tower out in the paddocks, a few lone trees near the buildings */
  for (let k = 0; k < Math.max(2, Math.round(len / 700)); k++) { const wm = K.windmill(); wm.position.set(X(300 + k * 620) + (k % 2 ? -42 : 46), 0, -(300 + k * 620)); world.add(wm); weeds.push({ wm }); }
  /* bend signs: where the road is sharpest, one for each direction of travel */
  for (let s = 40, prev = 0, up = false; s < len - 60; s += 4) { const c = Math.abs(bendAt(s)), n = Math.abs(bendAt(s + 4)); if (c > prev && c >= n && c > 0.0009 && (!signs.length || s - signs[signs.length - 1].s > 140)) { const adv = sim.advice(bendAt(s)); for (const [d, side, rot] of [[-95, -1, 0], [95, 1, Math.PI]]) { const sg = K.advisorySign(adv); sg.position.set(X(s + d) + side * 6.3, 0, -(s + d)); sg.rotation.y = rot; world.add(sg); } signs.push({ s, adv }); } prev = c; }
  /* tumbleweeds that roll across the road */
  for (let k = 0; k < Math.round(len / 130); k++) { const w = K.tumbleweed(); w.visible = false; world.add(w); weeds.push({ w, s: 120 + k * 130 + rr() * 50, ph: rr() * 24, sp: 2 + rr() * 2 }); }
  /* people and the bike */
  bike = K.bike(); bike.position.set(X(0) + LANE, 0, 2); world.add(bike); dust = K.dust();
  if (land) land.grp.parent.remove(land.grp); land = landscape(THREE, S3.scene, "canyon", { y: -0.05, travel: true, seed: 7 });
  S3.scene.fog.near = 90; S3.scene.fog.far = 360;
  if (!room) { room = K.counterRoom(); room.position.set(0, 0, 700); S3.scene.add(room); }
  S3.sun.intensity = 1.15; S3.hemi.intensity = 0.8;
}

/* ---------- the counter ---------- */
let eagles = [];
/* wedge-tailed eagles soaring ahead (the canyon sky already brings the low warm sun) */
function makeEagles() {
  eagles = [0, 1, 2].map(() => { const g = S3.group(0, 0, 0), dark = 0x4a2e1c; S3.box(0.4, 0.3, 1.4, dark, 0, 0, 0, g);
    const w = [-1, 1].map((q) => { const p = S3.group(q * 0.15, 0, 0, g), tip = S3.group(q * 1.3, 0, 0, p); S3.box(1.3, 0.08, 0.7, dark, q * 0.65, 0, 0, p); S3.box(1.1, 0.06, 0.45, dark, q * 0.55, 0, 0.1, tip); return p; });
    return { g, w }; });
}
const clearRoom = () => { kept.forEach((o) => room.remove(o)); kept = []; };
let cnt = null; const board = { x: 0, y: 3.55, z: 4.4, sc: 1.15 }, boxAt = { x: 0, y: 3.55, z: 8.9, sc: 0.85 }, SHELF = [-3.4, 0, 3.4];
const rayc = () => new (S3.THREE.Raycaster)(), ptr = new (class { constructor() { this.x = 0; this.y = 0; } })();
function startCounter(items) {
  phase = "counter"; live = false; cnt = { sel: -1, job: 0, sets: [], redo: !!items, cutN: 4, tw: [] };
  const flavours = Object.keys(FLAVOURS), jobsIn = st.jobs.filter((j) => !j.done);
  for (const j of jobsIn) {
    const list = j.items.filter((it) => !it.ok && !it.gave), set = [];
    for (const it of list) { const pz = K.pizza(it.f, it.cut), bx = K.pizzaBox(); it.taken = 0; it.n = it.cut; it.cutDone = it.cut > 1; room.add(pz, bx); kept.push(pz, bx); set.push({ it, pz, bx, decoy: false }); }
    const used = new Set(list.map((it) => it.f)); const others = flavours.filter((f) => !used.has(f));
    for (let k = 0; set.length < 3 && k < others.length; k++) { const f = others[(j.i * 2 + k) % others.length], pz = K.pizza(f, [4, 6, 8][(j.i + k) % 3]), bx = K.pizzaBox(); room.add(pz, bx); kept.push(pz, bx); set.push({ it: { f, decoy: true, n: pz.userData.n, taken: 0 }, pz, bx, decoy: true }); }
    cnt.sets.push({ job: j, set });
  }
  cnt.sets.forEach(({ set }) => set.forEach((e, k) => { e.slot = k; e.pz.position.set(SHELF[k], 5.25, -0.2); e.pz.scale.setScalar(0.55); e.pz.visible = false; e.bx.visible = false; e.bx.position.set(boxAt.x, boxAt.y, boxAt.z); e.bx.scale.setScalar(boxAt.sc); e.bx.userData.lid.rotation.x = -1.7; e.lab = null; }));
  showJob(0); counterUI(); camMode("counter");
}
function showJob(j) {
  cnt.job = j; cnt.sel = -1; cnt.sets.forEach(({ set }, n) => set.forEach((e) => { e.pz.visible = n === j; e.bx.visible = false; })); const set = cnt.sets[j].set;
  /* shelf slot labels */
  set.forEach((e) => { if (!e.tag) { e.tag = S3.label(FL(e.it.f), { h: 0.62, bg: "rgba(60,30,12,.9)", color: "#ffd98a" }); room.add(e.tag); kept.push(e.tag); } e.tag.visible = true; });
  cnt.sets.forEach(({ set: s2 }, n) => n !== j && s2.forEach((e) => e.tag && (e.tag.visible = false)));
  const first = set.findIndex((e) => !e.decoy); selectPizza(first < 0 ? 0 : first);
}
function selectPizza(k) {
  const cur = cnt.sets[cnt.job].set; cnt.sel = k; cur.forEach((e, n) => { e.bx.visible = n === k; });
  cnt.cutN = Math.max(2, cnt.cutN); tallyUI(); say(sayCounter(), true);
}
const sayCounter = () => { const e = cnt.sets[cnt.job].set[cnt.sel]; if (!e) return T("c0"); if (e.decoy) return T("decoy"); const it = e.it, h = L.hint === 1 ? hintText() : ""; if (it.cut === 1 && !it.cutDone) return `${T("cutInto")} ${cnt.cutN} ${T("slices")}: ${T("cut")}`; return (it.taken ? T("c2") : T("c1")) + (h ? `<br><small>${h}</small>` : ""); };
function counterUI() {
  const sets = cnt.sets, j = cnt.sets[cnt.job], job = j.job; ticket.hidden = tally.hidden = false; ticket.className = "op-ticket"; mapc.hidden = true; dash.hidden = true;
  const tabs = sets.length > 1 ? `<div class="op-tabs hit">${sets.map(({ job: q }, n) => `<button data-j="${n}" class="${n === cnt.job ? "on" : ""}">${q.who}</button>`).join("")}</div>` : "";
  ticket.innerHTML = `${tabs}<h4>${T("ticket")}: ${job.who} · ${job.km} km</h4>` + j.set.filter((e) => !e.decoy).map((e) => `<div class="row">${pie(e.it.parts, 40)}<div>${e.it.parts.map(fr).join(plusSign)} ${FL(e.it.f)}<br><small style="font-weight:700;opacity:.8">${T("pizzaOf")}</small></div></div>`).join("");
  ticket.querySelectorAll("button").forEach((b) => (b.onclick = () => { G.sfx.play("click"); showJob(+b.dataset.j); counterUI(); }));
  const hint = job.items.every((q) => true) && L.hint === 1 ? hintText() : "";
  setBar([{ id: "hint", label: "💡 " + T("hint"), tap: () => { const h = hintText(true); G.toast(h, 5200); }, alt: true }, { id: "minus", label: "−", tap: () => { cnt.cutN = Math.max(2, cnt.cutN - 1); refreshCutBtns(); say(sayCounter(), true); }, alt: true }, { id: "n", label: "", alt: true }, { id: "plus", label: "+", tap: () => { cnt.cutN = Math.min(12, cnt.cutN + 1); refreshCutBtns(); say(sayCounter(), true); }, alt: true }, { id: "cut", label: "🔪 " + T("cut"), tap: doCut }, { id: "load", label: "🏍 " + T("load"), tap: loadBike }]);
  refreshCutBtns(); tallyUI();
}
function hintText(force) {
  const e = cnt.sets[cnt.job].set[cnt.sel]; if (!e || e.decoy) return ""; const it = e.it, w = sim.wanted(it), n = e.pz.userData.n;
  if (it.cut === 1 && !it.cutDone) { const b = it.parts.reduce((m, p) => lcm(m, p[1]), 1); return `${it.parts.map(txt).join(" + ")} → ${T("cutInto")} ${b}, ${G.lang === "es" ? "o un múltiplo" : "or a multiple of it"}`; }
  const k = (w[0] * n) / w[1]; return Number.isInteger(k) ? `${txt(w)} ${T("of")} ${n} = ${k} ${T("slices")}` : `${txt(w)} ${T("of")} ${n}?`;
}
function refreshCutBtns() {
  const e = cnt.sets[cnt.job].set[cnt.sel], uncut = e && !e.decoy && e.it.cut === 1;
  for (const id of ["minus", "n", "plus", "cut"]) bars.els[id].hidden = !uncut; bars.els.n.textContent = cnt.cutN; bars.els.hint.hidden = L.hint > 2 && false;
}
function doCut() {
  const e = cnt.sets[cnt.job].set[cnt.sel]; if (!e || e.decoy || e.it.cut !== 1) return; const it = e.it, n = cnt.cutN;
  e.pz.userData.slices.forEach((s) => { if (s.taken) { e.pz.attach(s.mesh); } }); it.taken = 0; e.pz.userData.cut(n); it.n = n; it.cutDone = true; G.sfx.play("whoosh");
  /* the knife slides through each cut */
  const kn = K.mesh(new S3.THREE.BoxGeometry(0.1, 0.9, 4.6), S3.mat(0xdfe3e8, { metalness: 0.9, roughness: 0.2 }), 0, 0.5, 0, e.pz); kn.userData.t = 0; cnt.tw.push({ knife: kn, e, n });
  tallyUI(); say(sayCounter(), true);
}
function takeSlice(e, i) {
  const it = e.it, s = e.pz.userData.slices[i]; if (!s) return; const to = s.taken ? e.pz : e.bx; s.taken = !s.taken; it.taken += s.taken ? 1 : -1; to.attach(s.mesh);
  cnt.tw.push({ m: s.mesh, p0: s.mesh.position.clone(), q0: s.mesh.quaternion.clone(), sc0: s.mesh.scale.x, to: new (V3())(0, s.taken ? 0.16 : 0.07, 0), t: 0, lift: 1.8 });
  G.sfx.play(s.taken ? "pickup" : "tick"); tallyUI(); say(sayCounter(), true);
}
function tallyUI() {
  if (!cnt) return; const set = cnt.sets[cnt.job].set;
  tally.innerHTML = set.filter((e) => !e.decoy).map((e) => { const n = e.pz.userData.n, k = e.it.taken, r = sim.norm([k, n]); return `<div>${FL(e.it.f)}<br>${fr([k, n])}${k && (r[0] !== k || r[1] !== n) ? ` = ${fr(r)}` : ""}</div>`; }).join("");
}
function counterTap(x, y) {
  const r = S3.el.getBoundingClientRect(), ndc = new (S3.THREE.Vector2)(((x) / r.width) * 2 - 1, -((y) / r.height) * 2 + 1), ray = rayc(); ray.setFromCamera(ndc, S3.camera);
  const set = cnt.sets[cnt.job].set, objs = []; set.forEach((e, k) => { e.pz.traverse((o) => { if (o.isMesh) { o.userData.k = k; objs.push(o); } }); e.bx.visible && e.bx.traverse((o) => { if (o.isMesh) { o.userData.k = k; objs.push(o); } }); });
  const hit = ray.intersectObjects(objs, false)[0]; if (!hit) return; const k = hit.object.userData.k, e = set[k];
  if (k !== cnt.sel) { G.sfx.play("click"); selectPizza(k); refreshCutBtns(); return; }
  const m = hit.object; let idx = e.pz.userData.slices.findIndex((s) => s.mesh === m); if (idx < 0) return;
  if (e.decoy) { G.toast(T("decoy"), 1600); G.sfx.play("wrong"); return; }
  if (e.it.cut === 1 && !e.it.cutDone) { G.toast(`${T("cutInto")} ${cnt.cutN}`, 1500); return; } takeSlice(e, idx);
}
function loadBike() {
  const list = cnt.sets.flatMap(({ set }) => set.filter((e) => !e.decoy)); if (!list.some((e) => e.it.taken)) { G.toast(T("empty"), 1600); G.sfx.play("wrong"); return; }
  st.jobs.forEach((j) => (j.visited = false)); st.carry = list.map((e) => ({ it: e.it, n: e.pz.userData.n, k: e.it.taken, job: cnt.sets.find((q) => q.set.includes(e)).job })); G.sfx.play("levelup");
  cut(() => { clearRoom(); ticket.hidden = tally.hidden = true; cnt = null; toRide(true); }, 350);
}

/* ---------- bottom bar ---------- */
let bars = null;
function setBar(items) { bars = buttons(G, items); bars.show(true); if (items.length > 4) G.bar.style.flexWrap = "nowrap"; }
function rideBar() {
  setBar([{ id: "left", label: "◀", aria: T("left"), hold: true, alt: true }, { id: "right", label: "▶", aria: T("right"), hold: true, alt: true }, { id: "slow", label: "🐢 " + T("slow"), hold: true, alt: true }, { id: "gas", label: "🏍 " + T("go"), hold: true }, { id: "ctx", label: "", tap: ctxTap }]);
  bars.els.ctx.hidden = true; for (const id of ["left", "right"]) bars.els[id].style.minWidth = "50px"; bars.els.ctx.style.minWidth = "84px";
}

/* ---------- the finger (standards 3mm): hold the road to ride, slide to steer, pull down to brake, push up to go faster ---------- */
const finger = { id: null, x: 0, y: 0, dx: 0, dy: 0 }, CRUISE = 60;
const ring = el("op-stick", "<i></i>"); ring.hidden = true;
const lift = () => { finger.id = null; finger.dx = finger.dy = 0; ring.hidden = true; };
function fingerOn(cv) {
  cv.style.touchAction = "none";
  cv.addEventListener("pointerdown", (e) => { if (phase !== "ride" || finger.id !== null) return; finger.id = e.pointerId; finger.x = e.clientX; finger.y = e.clientY; finger.dx = finger.dy = 0; const r = UI.getBoundingClientRect(); ring.style.left = e.clientX - r.left + "px"; ring.style.top = e.clientY - r.top + "px"; ring.firstChild.style.transform = ""; ring.hidden = false; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
  cv.addEventListener("pointermove", (e) => { if (e.pointerId !== finger.id) return; const dx = e.clientX - finger.x, dy = e.clientY - finger.y, m = Math.max(1, Math.hypot(dx, dy) / 42); finger.dx = dx; finger.dy = dy; ring.firstChild.style.transform = `translate(${dx / m}px,${dy / m}px)`; });
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) cv.addEventListener(n, (e) => e.pointerId === finger.id && lift());
  addEventListener("blur", lift);
}

/* ---------- cameras ---------- */
function camMode(m) { shot = m === "ride" ? null : m; if (m === "counter") { camPos = null; } }
function camera(dt) {
  const c = S3.camera, portrait = S3.aspect < 1, { THREE } = S3; let wantP, wantL, fov = portrait ? 80 : 58;
  if (shot === "counter") { wantP = new THREE.Vector3(0, portrait ? 14 : 10.6, 700 + (portrait ? 15.5 : 12.5)); wantL = new THREE.Vector3(0, portrait ? 6.4 : 4.2, 700 + (portrait ? 4.2 : 4.2)); fov = portrait ? 78 : 56; }
  else if (shot && shot.at) { wantP = shot.p(); wantL = shot.at(); }
  else {
    const p = bike.position, yaw = bike.rotation.y, f = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), m = view ? view.i : 0;
    if (m === 1) { wantP = p.clone().addScaledVector(f, -2).setY(15); wantL = p.clone().addScaledVector(f, 10); }
    else if (m === 2) { wantP = p.clone().addScaledVector(f, 0.3).setY(3.1); wantL = p.clone().addScaledVector(f, 24).setY(1.6); }
    else { const d = portrait ? 9.8 : 9, h = portrait ? 5.2 : 4.5; wantP = p.clone().addScaledVector(f, -d).setY(h); wantL = p.clone().addScaledVector(f, 14).setY(1.4); }
    fov += Math.min(14, st.v / 9);
  }
  if (!camPos) { camPos = wantP.clone(); camLook = wantL.clone(); } const k = Math.min(1, dt * (shot ? 3.2 : 5.5)); camPos.lerp(wantP, k); camLook.lerp(wantL, k);
  c.position.copy(camPos); if (shake > 0) { shake = Math.max(0, shake - dt); const q = still ? 0 : shake * 0.5; c.position.x += Math.sin(tm * 41) * q; c.position.y += Math.sin(tm * 33) * q; }
  c.lookAt(camLook); if (Math.abs(c.fov - fov) > 0.05) { c.fov += (fov - c.fov) * Math.min(1, dt * 4); c.updateProjectionMatrix(); }
  c.far = 900;
  const cx = shot === "counter" ? 700 : camPos.z; land.grp.position.set(shot === "counter" ? 0 : camPos.x, 0, cx);
  S3.sun.position.set(camPos.x + 14, 40, camPos.z + 10); S3.sun.target.position.set(camPos.x, 0, camPos.z - 10);
  eagles.forEach((e, i) => { const a = tm * 0.22 + i * 2.1; e.g.visible = shot !== "counter"; e.g.position.set(camPos.x + (i - 1) * 16 + Math.cos(a) * 9, 13 + i * 2.5 + Math.sin(a * 2) * 0.8, camPos.z - 62 - i * 9 + Math.sin(a) * 9); e.g.rotation.y = -a;
    e.w.forEach((w, j) => { const q = j ? 1 : -1, beat = Math.max(0, Math.sin(tm * 0.7 + i)) * 0.8 + 0.2; w.rotation.z = q * Math.sin(tm * 4 + i) * 0.35 * beat; w.children[0].rotation.z = q * Math.sin(tm * 4 + i - 1.1) * 0.5 * beat; }); });
}

/* ---------- riding ---------- */
function toRide(fromCounter) {
  phase = "ride"; live = true; camMode("ride"); camPos = null; ticket.hidden = tally.hidden = true; mapc.hidden = dash.hidden = false; rideBar(); st.curStop = null;
  st.s = sPizza; st.dir = 1; st.lat = LANE; st.v = 0; st.vT = 0; bike.visible = true; bike.userData.rider.visible = true; bike.userData.box.userData.show(true); walker && (walker.visible = false);
  say(T("ride"), true, 7000); G.toast(`<b>${LEVELS[lvl].name[G.lang]}</b>`, 2000); music.start();
}
const ctxInfo = () => {
  if (phase !== "ride" || st.pull) return null; const { s, dir } = st, ahead = (t) => (t - s) * dir;
  if (dir > 0 || st.carry.length === 0) { const j = st.jobs.find((q) => q.i >= 0 && q.items.some((it) => st.carry.some((c) => c.it === it)) && !q.visited); if (j && dir > 0) { const a = ahead(j.km * KM); if (a > -30 && a < 200) return { kind: "house", j: j.i, label: "🏠 " + T("park"), a }; } }
  if (dir < 0) { const a = ahead(sPizza); if (a > -30 && a < 200) return { kind: "home", label: "🍕 " + T("park"), a }; }
  const a = ahead(sStation()); if (a > -30 && a < 200) return { kind: "pump", label: "⛽ " + T("stop"), a };
  return null;
};
function ctxTap() { const c = ctxInfo(); if (!c) return; G.sfx.play("click"); st.curStop = c; const to = stopS(c.kind, c.j), side = stopSide(c.kind, c.j), T0 = Math.min(3.6, Math.max(1.3, Math.abs(to - st.s) / 70)); st.pull = { t: 0, T: T0, s0: st.s, s1: to, l0: st.lat, l1: side * parkLat(c.kind) * st.dir, v0: st.v, kind: c.kind, j: c.j }; }
function updateRide(dt) {
  const hold = bars.held, kb = down, touch = finger.id !== null, brake = hold.slow || kb.ArrowDown || kb.s || (touch && finger.dy > 34);
  const gas = !brake && (hold.gas || kb.ArrowUp || kb.w || (touch && (finger.dy < -34 || st.vT < CRUISE)));
  const slide = touch && Math.abs(finger.dx) > 7 ? Math.max(-1, Math.min(1, finger.dx / 55)) : 0;
  const steer = Math.max(-1, Math.min(1, slide + (hold.right || kb.ArrowRight || kb.d ? 1 : 0) - (hold.left || kb.ArrowLeft || kb.a ? 1 : 0))), pl = st.pull;
  let moved = 0;
  if (pl) {
    pl.t += dt; const u = Math.min(1, pl.t / pl.T), e = 1 - (1 - u) ** 2.2, prev = st.s; st.s = pl.s0 + (pl.s1 - pl.s0) * e; st.lat = pl.l0 + (pl.l1 - pl.l0) * e; moved = Math.abs(st.s - prev); st.v = Math.abs(st.s - prev) / Math.max(dt, 1e-3) * 1.5;
    if (u >= 1) { st.pull = null; st.v = st.vT = 0; arrive(pl); }
  } else if (st.fall > 0) { st.fall -= dt; st.v = 0; st.vT = 0; if (st.fall <= 0) { st.lat = LANE; st.off = false; say(T("ride"), true, 4000); } }
  else {
    st.vT = Math.max(0, Math.min(115, st.vT + (gas ? 30 : brake ? -70 : touch ? 0 : -14) * dt)); st.v += (st.vT - st.v) * Math.min(1, dt * 3);
    if (st.fuel <= 0) { st.vT = 0; st.v *= 0.96; if (st.v < 2) return outOfFuel(); }
    const push = sim.drift(bendAt(st.s), st.v * (2 / 3), st.dir) * Math.max(1, 0.7 / L.bend); st.lat = Math.max(-7, Math.min(7, st.lat + (steer * 7.5 * Math.min(1, st.v / 12) + push) * dt)); const ds = st.v * (2 / 3) * dt; st.s += st.dir * ds; moved = ds;
    if (st.s < -20 || st.s > Math.max(...L.jobs.map((j) => j.km)) * KM + 300) { st.s = Math.max(-20, Math.min(st.s, Math.max(...L.jobs.map((j) => j.km)) * KM + 300)); st.v = st.vT = 0; }
    const curv = bendAt(st.s), adv = sim.advice(curv), lim = sim.gripLimit(adv, st.wear);
    if (Math.abs(curv) > 0.0007 && st.v > lim) doFall(curv);
    if (Math.abs(push) > 1.5 && Math.abs(steer) < 0.1) G.fact(["Bikes go straight unless steered", "Sin girar, la moto sigue recta"], "inertia");
    /* off the tarmac: gravel slows the bike, and too far out at speed throws the rider */
    const off = Math.abs(st.lat) > 4.3; if (off) { if (st.v > 25) { st.vT = Math.max(25, st.vT - 45 * dt); st.v = Math.max(25, st.v - 30 * dt); shake = Math.max(shake, 0.12); if (Math.random() < dt * 8) dustBurst(1); } if (!st.off) { say(T("gravel"), true, 2500); G.sfx.play("thud"); } } st.off = off;
    if (Math.abs(st.lat) > 6.2 && st.v > 30) doFall(-st.lat * st.dir);
    /* tumbleweeds */
    st.weedCd -= dt; if (st.weedCd <= 0) for (const w of weeds) if (w.w && w.w.visible && Math.abs(w.w.position.z + st.s) < 2.6 && Math.abs(w.w.position.x - (X(st.s) + st.dir * st.lat)) < 1.7) { st.weedCd = 2; st.vT = Math.max(0, st.vT - 22); st.v = Math.max(0, st.v - 22); shake = 0.5; G.sfx.play("thud"); G.fact(["Tumbleweeds spread seeds", "La maleza rodante esparce semillas"], "weed"); dustBurst(4); }
    if (moved > 0.01 && !st.breakdown && st.dir > 0 && st.s > 0.5 * Math.max(...L.jobs.map((j) => j.km)) * KM) { st.breakdown = true; return breakdown(); }
  }
  if (moved > 0) { const km = moved / KM, v = Math.max(st.v, 1); st.fuel = Math.max(0, st.fuel - sim.burn(v) * km); st.wear += sim.wearPerKm(v) * km; st.km += km; }
  /* the bike */
  const sl = Math.atan(sim.roadSlope(L.bend, st.s)), b = bike, u = b.userData; b.position.set(X(st.s) + st.dir * st.lat, 0, -st.s); b.rotation.y = (st.dir > 0 ? 0 : Math.PI) - sl;
  const lean = st.fall > 0 ? 0 : -steer * 0.28 * Math.min(1, st.v / 30) - Math.max(-0.35, Math.min(0.35, bendAt(st.s) * st.dir * 90 * Math.min(1, st.v / 50))) * 0; u.body.rotation.z += (lean - u.body.rotation.z) * Math.min(1, dt * 6);
  const fallA = st.fall > 0 ? Math.min(1, (3.4 - st.fall) * 4) * (st.fall > 0.7 ? 1 : st.fall / 0.7) : 0; b.rotation.z = fallA * 1.35 * (st.fallDir || 1); u.rider.position.y = fallA * 0.2; u.rider.rotation.z = fallA * -1.1 * (st.fallDir || 1);
  u.wheels.forEach((w) => (w.rotation.x -= st.v * (2 / 3) * dt * 1.4)); u.body.position.y = Math.sin(tm * 40) * 0.012 * Math.min(1, st.v / 40);
  if (st.v > 6 && Math.random() < dt * (10 + st.v / 6)) { const f = new (V3())(Math.sin(b.rotation.y), 0, Math.cos(b.rotation.y)); dust.add(b.position.x + f.x * 1.2 + (Math.random() - 0.5), 0.3, b.position.z + f.z * 1.2 + (Math.random() - 0.5), { vx: (Math.random() - 0.5) * 2, vy: 1.2, vz: (Math.random() - 0.5) * 2, size: 1 + st.v / 80, life: 1.1 }); }
  if (engineA) { engineA.g.gain.setTargetAtTime(phase === "ride" && G.sfx.isOn() ? 0.025 + st.v / 4000 : 0, engineA.c.currentTime, 0.1); engineA.o.frequency.setTargetAtTime(48 + st.v * 1.1, engineA.c.currentTime, 0.15); }
  /* the context button and the coach */
  const c = ctxInfo(), btn = bars.els.ctx; btn.hidden = !c; if (c) { btn.textContent = c.label; const key = c.kind + (c.j ?? ""); if (st.lastCtx !== key) { st.lastCtx = key; say(c.kind === "pump" ? T("fuelTap") : c.kind === "home" ? T("home") : T("parkTap"), true, 7000); } } else st.lastCtx = null;
  if (st.fuel < 1 / L.den && st.fuel > 0 && !st.warned) { st.warned = true; say(T("fuelLow"), true); G.sfx.play("wrong"); } if (st.fuel > 1.5 / L.den) st.warned = false;
  if (!st.pull && st.fall <= 0 && st.v > 5 && Math.random() < dt * 0.05) { /* nothing */ }
}
function dustBurst(n) { for (let k = 0; k < n * 4; k++) dust.add(bike.position.x + (Math.random() - 0.5) * 2, 0.4, bike.position.z + (Math.random() - 0.5) * 2, { vx: (Math.random() - 0.5) * 5, vy: 2 + Math.random() * 2, vz: (Math.random() - 0.5) * 5, size: 1.6, life: 1.4 }); }
function doFall(curv) { if (st.fall > 0) return; st.fall = 3.4; st.v = st.vT = 0; st.bruises++; st.noFall = false; st.fallDir = curv > 0 ? 1 : -1; shake = 0.9; dustBurst(8); G.sfx.play("thud"); G.sfx.play("wrong"); say(`${T("fall")}. ${T("bruises")}: ${st.bruises}`, true); G.fact(["Fast bends lose grip", "En curva rápida se pierde agarre"], "fall"); }
function outOfFuel() { if (st.towing) return; st.towing = true; phase = "tow"; st.tow += TOW; st.cash -= TOW; say(T("dry"), true); G.sfx.play("wrong"); setTimeout(() => { st.pull = { t: 0, T: 1.2, s0: st.s, s1: sStation(), l0: st.lat, l1: SIDE_S * 8.2 * st.dir, v0: 0, kind: "pump" }; st.towing = false; phase = "ride"; }, 1800); }

/* ---------- arrivals ---------- */
function arrive(p) {
  bars.els.ctx && (bars.els.ctx.hidden = true);
  if (p.kind === "pump") return pumpStop();
  if (p.kind === "home") return finishRun();
  return startWalk(p.j);
}
function pumpStop() {
  phase = "pump"; live = false; mapc.hidden = true; dash.hidden = false; const den = L.den, bought = []; say("", false);
  shot = { p: () => station.localToWorld(new (V3())(7, 4.2, 13)), at: () => station.localToWorld(new (V3())(-0.5, 4.6, 1.5)) }; bike.userData.rider.visible = true;
  if (st.fuel < 1 / den - 1e-6 && st.cash < TANK_PRICE / den) { st.fuel += 1 / den; st.cash -= TANK_PRICE / den; st.spentFuel = (st.spentFuel || 0) + TANK_PRICE / den; G.toast(G.lang === "es" ? "Joe te fía un poco de gasolina" : "Joe lends you a little petrol", 2600); }
  const remain = st.dir > 0 ? (Math.max(...st.jobs.filter((j) => !j.done).map((j) => j.km), 0) * 2 - st.s / KM + 0) / sim.TANK_KM : st.s / KM / sim.TANK_KM;
  const tripNeed = Math.max(0, remain);
  /* one press fills up to the next mark on the gauge, and costs exactly that much petrol */
  const nextPrice = () => { const nxt = Math.min(1, (Math.floor(st.fuel * den + 1e-6) + 1) / den); return Math.round((nxt - st.fuel) * TANK_PRICE * 100) / 100; };
  const litres = (tanks) => `${+(tanks * sim.LITRES).toFixed(1)} L`, sum = (list, i) => list.reduce((t, b) => t + b[i], 0);
  const paint = () => {
    const f = st.fuel, p = (n) => n * 100 + "%", step = f * den, k = Math.floor(step + 1e-6), exact = Math.abs(step - Math.round(step)) < 0.02, kk = exact ? Math.round(step) : k;
    const ticks = Array.from({ length: den + 1 }, (_, n) => `<u style="left:${(n / den) * 100}%"><span>${n === 0 ? "0" : n === den ? "1" : txt(sim.norm([n, den]))}</span></u>`).join("");
    const mark = L.hint === 1 ? `<div class="op-mark" style="left:${val(L.fill) * 100}%"><span>${T("fill")} ${txt(L.fill)}</span></div>` : L.hint === 2 ? `<div class="op-mark trip" style="left:${Math.min(1, tripNeed) * 100}%"><span>${T("trip")}</span></div>` : "";
    const info = L.hint === 3 ? `<div style="font:700 13px system-ui;margin:2px 0">${T("roundTrip")}: ${Math.round(tripNeed * sim.TANK_KM)} km · ${T("tankLasts")} ${sim.TANK_KM} km<br>${T("spare")}</div>` : "";
    pumpUI.hidden = false; pumpUI.innerHTML = `<h3>⛽ ${T("price")} ${litres(1)} = ${money(TANK_PRICE)}<br>💰 ${T("remain")}: ${money(st.cash)}</h3><div class="op-big">${ticks}<i style="width:${p(f)}"></i>${mark}</div>
      <div style="font:900 20px system-ui">${fr(sim.norm([Math.round(f * den * 100) / 100 === Math.round(f * den) ? Math.round(f * den) : kk, den]))}${exact ? "" : ` <small style="font:800 12px system-ui">(${T("between")} ${kk}/${den})</small>`}</div>${info}
      <div style="font:800 14px system-ui;margin-top:3px">${bought.length ? `${T("added")}: ${litres(sum(bought, 0))} = ${money(sum(bought, 1))}` : `1/${den} = ${litres(1 / den)} = ${money(TANK_PRICE / den)}`}${st.fuel < 1 - 1e-6 && st.cash < nextPrice() - 0.005 ? `<br><span style="color:#ff8a70">${T("cantAfford")}</span>` : ""}</div>
      <div class="op-row"><button class="alt hit" data-a="-">− 1/${den}</button><button class="hit" data-a="+" ${st.fuel >= 1 - 1e-6 || st.cash < nextPrice() - 0.005 ? "disabled" : ""}>${st.fuel >= 1 - 1e-6 ? T("full") : "+ " + money(nextPrice())}</button><button class="hit" data-a="go">${T("pump")}</button></div>`;
    pumpUI.querySelectorAll("button").forEach((b) => (b.onclick = () => click(b.dataset.a)));
    dashPaint();
  };
  const click = (a) => {
    if (a === "go") { pumpUI.hidden = true; cut(() => { toRideFrom(); }, 250); return; }
    if (a === "+") { const price = nextPrice(); if (st.fuel >= 1 - 1e-6) return; if (st.cash < price - 0.005) { G.toast(T("cantAfford"), 2200); G.sfx.play("wrong"); return; } const add = price / TANK_PRICE; st.fuel = Math.min(1, st.fuel + add); st.cash = Math.max(0, st.cash - price); st.spentFuel = (st.spentFuel || 0) + price; bought.push([add, price]); G.sfx.play("pickup"); pumpSpray(); }
    if (a === "-" && bought.length) { const [add, price] = bought.pop(); st.fuel -= add; st.cash += price; st.spentFuel -= price; G.sfx.play("tick"); }
    paint();
  };
  const toRideFrom = () => { pumpUI.hidden = true; mapc.hidden = false; shot = null; camPos = null; phase = "ride"; live = true; rideBar(); st.s = sStation(); st.lat = st.pull ? st.lat : st.lat; st.lat = LANE; st.v = st.vT = 0; say(T("ride"), true); };
  const done = () => { }; bars.show(false); G.bar.innerHTML = ""; paint();
  say(L.hint === 1 ? `${T("fill")} ${txt(L.fill)}: + 1/${den}` : L.hint === 2 ? T("trip") + " ↑" : T("spare"), true); coach.style.top = "auto";
  G.fact(["Gauge marks are fractions", "Las marcas son fracciones"], "gauge");
}
function pumpSpray() { for (let k = 0; k < 6; k++) dust.add(station.position.x + 3, 1.5, station.position.z + 2, { vx: 1 + Math.random(), vy: 1, vz: Math.random() - 0.5, size: 0.7, life: 0.6 }); }
function breakdown() {
  phase = "mech"; live = false; st.v = st.vT = 0; G.sfx.play("wrong"); say(T("engine"), true); for (let k = 0; k < 14; k++) dust.add(bike.position.x, 1.4, bike.position.z, { vx: (Math.random() - 0.5) * 2, vy: 2.5, vz: (Math.random() - 0.5) * 2, size: 1.5, life: 2 });
  setTimeout(() => cut(() => { bars.show(false); mapc.hidden = true; st.s = sStation(); st.lat = SIDE_S * 8.2; shot = { p: () => station.localToWorld(new (V3())(-1, 4, 9)), at: () => station.localToWorld(new (V3())(-10, 2, 0)) }; garage(); }, 300), 1700);
}
function garage() {
  const half = MECH / 2, wornPct = Math.round(st.wear * 100); say("", false); coach.hidden = true; pumpUI.hidden = false;
  pumpUI.innerHTML = `<h3>🔧 ${T("garage")}</h3><div class="op-card" style="margin:0 auto;width:100%"><div class="sum"><span>${T("parts")}</span><span>${fr([1, 3])} ${T("tank")} = ${money(half)}</span></div><div class="sum"><span>${T("work")}</span><span>${fr([1, 3])} ${T("tank")} = ${money(half)}</span></div><div class="sum t"><span>${T("bill")}</span><span>${fr([2, 3])} ${T("tank")} = ${money(MECH)}</span></div>
    <p style="font-size:13px">${T("tyres")}: ${100 - wornPct}% · ${T("newTyres")} ${money(TYRE_PRICE)} = ${fr([5, 3])} ${T("tank")}${st.cash < MECH ? `<br><b>${T("tab")}</b>` : ""}</p></div><div class="op-row"><button class="hit" data-t="0">${T("fixed")}</button><button class="alt hit" data-t="1" ${st.cash < MECH + TYRE_PRICE ? "disabled" : ""}>${T("withTyres")}</button></div>`;
  pumpUI.querySelectorAll("button").forEach((b) => (b.onclick = () => { st.cash -= MECH; st.repairs += MECH; if (b.dataset.t === "1") { st.cash -= TYRE_PRICE; st.repairs += TYRE_PRICE; st.wear = 0; } G.sfx.play("levelup"); pumpUI.hidden = true; cut(() => { shot = null; camPos = null; phase = "ride"; live = true; mapc.hidden = false; rideBar(); st.s = sStation(); st.lat = LANE; say(T("ride"), true); }, 250); }));
}

/* ---------- at the house ---------- */
function startWalk(j) {
  phase = "walk"; live = false; const job = st.jobs[j], h = houses[j], side = stopSide("house", j); job.visited = true; bars.show(false); mapc.hidden = true; dash.hidden = true;
  bike.userData.rider.visible = false; const box = bike.userData.box; walker = walker || (() => { const w = K.person(0xc23b2e, 0xb98a52); const bx = K.mesh(new (S3.THREE.BoxGeometry)(1.4, 0.35, 1.4), S3.mat(0xc89860), 0, 1.3, -0.9, w); w.userData.carry = bx; world.add(w); return w; })();
  walker.visible = true; const start = bike.position.clone().add(new (V3())(0, 0, 0)), porch = h.localToWorld(new (V3())(0, 0, 8.2)), door = h.localToWorld(new (V3())(0, 0, 5.0));
  walker.position.copy(start); walker.userData.path = [porch, door]; walker.userData.t = 0; walker.userData.knock = 0; st.walk = { j, stage: "walk" }; say(T("walk"), true);
  shot = { p: () => h.localToWorld(new (V3())(11, 4.6, 15)), at: () => h.localToWorld(new (V3())(0, 1.9, 5.5)) };
}
function updateWalk(dt) {
  const w = walker, u = w.userData, W = st.walk; if (!W) return; const h = houses[W.j];
  if (W.stage === "walk") { const tgt = u.path[0]; const to = tgt.clone().sub(w.position); to.y = 0; const d = to.length(); if (d > 0.3) { to.normalize(); w.position.addScaledVector(to, Math.min(d, 5.5 * dt)); w.rotation.y = Math.atan2(to.x, to.z); u.t += dt * 9; u.legs[0].rotation.x = Math.sin(u.t) * 0.7; u.legs[1].rotation.x = -Math.sin(u.t) * 0.7; } else { u.path.shift(); if (!u.path.length) { W.stage = "knock"; say(T("knockC"), true); u.legs.forEach((l) => (l.rotation.x = 0));
      setBar([{ id: "knock", label: "✊ " + T("knock"), tap: knock }]); w.rotation.y = h.rotation.y + Math.PI; } } }
  if (W.stage === "knocking") { W.t += dt; const kk = Math.floor(W.t * 3.3); u.arms[1].rotation.x = -1.6 + Math.sin(W.t * 20) * 0.5; if (kk !== W.k && kk < 4) { W.k = kk; G.sfx.play("thud"); } if (W.t > 1.3) { W.stage = "open"; W.t = 0; } }
  if (W.stage === "open") { W.t += dt; u.arms[1].rotation.x = 0; const hg = h.userData.hinge; hg.rotation.y = -Math.min(1.7, W.t * 3); if (W.t > 0.7 && !customer) { customer = K.person([0x4a7aa5, 0x7aa54a, 0xa54a7a, 0xd8a03a][W.j % 4], null, { hair: [0x2a1608, 0xc8a050, 0x7a3a1a, 0xaaaaaa][W.j % 4] }); customer.position.copy(h.localToWorld(new (V3())(0, 0, 3.9))); customer.rotation.y = h.rotation.y; world.add(customer); customer.userData.bubble = S3.label(T("hello")[0], { h: 0.8, bg: "rgba(255,255,255,.95)", color: "#3a2210" }); customer.userData.bubble.position.set(0, 3.4, 0); customer.add(customer.userData.bubble); }
    if (customer) { const tg = h.localToWorld(new (V3())(0, 0, 6.4)), to = tg.clone().sub(customer.position); to.y = 0; const d = to.length(); if (d > 0.2) { to.normalize(); customer.position.addScaledVector(to, Math.min(d, 3 * dt)); customer.userData.legs[0].rotation.x = Math.sin(tm * 8) * 0.6; customer.userData.legs[1].rotation.x = -Math.sin(tm * 8) * 0.6; } else if (W.t > 2) { W.stage = "check"; customer.userData.legs.forEach((l) => (l.rotation.x = 0)); showCheck(W.j); } } }
  if (W.stage === "back") { const tgt = bike.position.clone(), to = tgt.clone().sub(w.position); to.y = 0; const d = to.length(); if (d > 0.6) { to.normalize(); w.position.addScaledVector(to, Math.min(d, 6.5 * dt)); w.rotation.y = Math.atan2(to.x, to.z); u.t += dt * 9; u.legs[0].rotation.x = Math.sin(u.t) * 0.7; u.legs[1].rotation.x = -Math.sin(u.t) * 0.7; } else { W.stage = "ride"; cut(() => { walker.visible = false; if (customer) { world.remove(customer); customer = null; } h.userData.hinge.rotation.y = 0; backToRoad(W.j); }, 250); } }
  u.carry.visible = W.stage === "walk" || W.stage === "knock" || W.stage === "knocking";
  walker.userData.legs && 0;
}
function knock() { const W = st.walk; if (W.stage !== "knock") return; W.stage = "knocking"; W.t = 0; W.k = -1; bars.show(false); say("", false); }
function showCheck(j) {
  const job = st.jobs[j], mine = st.carry.filter((c) => c.job === job), res = mine.map((c) => { const got = sim.norm([c.k, c.n]), want = sim.wanted(c.it); return { c, got, want, ok: c.k > 0 && sim.same(got, want) }; });
  let pay = 0, bad = 0; res.forEach((r) => { if (r.ok) { r.c.it.ok = true; pay += val(r.want) * PIZZA_PRICE; } else { r.c.it.tries++; bad++; if (r.c.it.tries >= 2) { r.c.it.gave = true; r.gave = true; } } });
  const allOk = bad === 0, tip = allOk && st.noFall ? Math.round(pay * 0.1 * 100) / 100 : 0; st.cash += pay + tip; st.earned += pay; st.tips += tip; if (!allOk) st.complaints++; job.done = job.items.every((it) => it.ok || it.gave);
  st.carry = st.carry.filter((c) => c.job !== job);
  if (customer) { const b = customer.userData.bubble; customer.remove(b); const nb = S3.label(T("hello")[allOk ? 1 : 2 + (j % 2)], { h: 0.8, bg: "rgba(255,255,255,.95)", color: allOk ? "#1c6a22" : "#9a1a12" }); nb.position.set(0, 3.4, 0); customer.add(nb); }
  G.sfx.play(allOk ? "win" : "wrong"); if (allOk) { G.fact(["Equivalent fractions, same amount", "Fracciones equivalentes, igual cantidad"], "eq"); }
  check.hidden = false;
  check.innerHTML = `<div class="op-card"><h3>${allOk ? "😀 " + T("allGood") : "😠 " + job.who}</h3>${res.map((r) => `<div class="row"><div>${pie([r.want], 40)}</div><div>${T("wanted")}: ${r.want ? fr(r.want) : ""} ${FL(r.c.it.f)}<br>${T("got")}: ${fr(r.got[0] ? r.got : [0, 1])}</div><div class="${r.ok ? "yes" : "no"}" style="font-size:22px">${r.ok ? "✔" : "✘"}</div></div>`).join("")}
    <p>${pay ? `${T("payd")}: <b>${money(pay)}</b>` : ""}${tip ? ` · ${T("tipT")} <b>${money(tip)}</b>` : ""}${!allOk ? `<br><span class="no">${T("noPay")}</span>` : ""}${res.some((r) => r.gave) ? `<br>${T("gaveUp")}` : ""}</p><div class="op-row"><button class="hit" id="op-ok">${T("ok")} ▶</button></div></div>`;
  check.querySelector("#op-ok").onclick = () => { G.sfx.play("click"); check.hidden = true; st.walk.stage = "back"; const left = st.jobs.some((q) => !q.done && !q.visitedFail); st.redo = st.jobs.filter((q) => !q.done); say(st.redo.length ? T("back") : T("ride"), true); };
}
function backToRoad(j) {
  phase = "ride"; live = true; shot = null; camPos = null; bike.userData.rider.visible = true; mapc.hidden = dash.hidden = false; rideBar(); st.walk = null; st.lat = LANE;
  const pending = st.jobs.some((q) => !q.done && st.carry.some((c) => c.job === q)); st.dir = pending ? 1 : -1; st.v = st.vT = 0; st.lat = LANE; if (!pending) { bike.userData.box.userData.show(false); st.noFall = true; }
  say(st.dir > 0 ? T("next") : st.jobs.some((q) => !q.done) ? T("back") : T("ride"), true);
}
function finishRun() {
  phase = "home"; live = false; bars.show(false); ticket.hidden = tally.hidden = mapc.hidden = dash.hidden = coach.hidden = true; const retry = st.jobs.filter((q) => !q.done);
  if (retry.length) { cut(() => { mapc.hidden = true; dash.hidden = true; startCounter(true); st.s = 0; }, 300); return; }
  const doc = st.bruises >= 3 ? DOCTOR * st.bruises : 0; if (doc) { st.doctor = doc; st.cash -= doc; }
  const wearCost = Math.max(0, st.wear - st.wear0) * TYRE_PRICE, fuelUsed = (st.fuel0 - st.fuel) * TANK_PRICE, spent = (st.spentFuel || 0);
  const profit = st.cash - st.cash0 + (st.fuel - st.fuel0) * TANK_PRICE - wearCost + 0; const stats = { profit, complaints: st.complaints }, n = sim.stars(L, stats);
  const line = (k, v, neg) => `<div class="sum"><span>${k}</span><span style="color:${neg ? "#b3261e" : "#2a7a2e"}">${neg ? "-" : "+"}${money(Math.abs(v))}</span></div>`;
  const msg = `<div style="text-align:left;background:#f6e6bd;color:#3a2210;border-radius:10px;padding:10px 12px;margin:6px 0">${line(T("sales"), st.earned)}${st.tips ? line(T("tips"), st.tips) : ""}${line(T("fuel"), spent - (st.fuel - st.fuel0) * TANK_PRICE, 1)}${line(T("tyreWear"), wearCost, 1)}${st.repairs ? line(T("repairs"), st.repairs, 1) : ""}${st.tow ? line(T("tow"), st.tow, 1) : ""}${doc ? line(T("doc") + ` (${st.bruises} × ${money(DOCTOR)})`, doc, 1) : ""}<div class="sum t"><span>${T("profit")}</span><span>${money(profit)}</span></div><div class="sum"><span>${T("target")}</span><span>${money(L.target)}</span></div></div>`;
  setTimeout(() => G.win(lvl, n, msg, start), 400);
}

/* ---------- hud ---------- */
function dashPaint() {
  const den = L.den, f = st.fuel, step = f * den, k = Math.floor(step + 1e-6), exact = Math.abs(step - Math.round(step)) < 0.02, shown = exact ? fr(sim.norm([Math.round(step), den])) : `<small>${T("between")}</small> ${fr(sim.norm([k, den]))}`;
  const curv = bendAt(st.s), adv = sim.advice(curv), lim = sim.gripLimit(adv, st.wear), col = st.v > lim ? "#ff5a4a" : st.v > adv + 5 && Math.abs(curv) > 0.0007 ? "#ffc23a" : "#fff";
  dash.innerHTML = `<div class="op-chip">${st.cash < 0 ? "🧾" : "💰"} <span>${money(st.cash)}</span></div><div class="op-chip">⛽<div class="op-gauge ${f < 1 / den ? "low" : ""}"><i style="width:${f * 100}%"></i>${Array.from({ length: den - 1 }, (_, n) => `<u style="left:${((n + 1) / den) * 100}%"></u>`).join("")}</div></div><div class="op-chip" style="justify-content:center">${shown}</div>
    <div class="op-chip">🛞 ${Math.max(0, Math.round((1 - st.wear) * 100))}%${st.bruises ? ` · 🩹${st.bruises}` : ""}</div>${phase === "ride" || phase === "tow" ? `<div class="op-speed" style="color:${col}">${Math.round(st.v)}<small>km/h</small></div>` : ""}`;
}
let mapT = 0;
function drawMap() {
  const c = mapc.getContext("2d"), W = mapc.width, H = mapc.height, far = Math.max(...L.jobs.map((j) => j.km)) * KM + 120, ys = (s) => H - 28 - (s / far) * (H - 56), xs = (s) => W / 2 + X(s) * 1.7;
  c.clearRect(0, 0, W, H); c.fillStyle = "#f0dcae"; c.fillRect(0, 0, W, H); c.strokeStyle = "#a8844a"; c.lineWidth = 10; c.lineCap = "round"; c.beginPath(); for (let s = 0; s <= far; s += 20) c[s ? "lineTo" : "moveTo"](xs(s), ys(s)); c.stroke();
  c.strokeStyle = "#fff4cf"; c.lineWidth = 2; c.setLineDash([8, 8]); c.beginPath(); for (let s = 0; s <= far; s += 20) c[s ? "lineTo" : "moveTo"](xs(s), ys(s)); c.stroke(); c.setLineDash([]);
  c.font = "26px system-ui"; c.textAlign = "center"; c.textBaseline = "middle"; const pin = (s, ch, side, name, hot) => { const x = xs(s) + side * 34, y = ys(s); if (hot) { c.strokeStyle = "#e8301b"; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 20 + Math.sin(tm * 6) * 3, 0, TAU); c.stroke(); } c.fillText(ch, x, y); if (name) { c.font = "800 18px system-ui"; c.fillStyle = "#3a2210"; c.fillText(name, x, y + 26); c.font = "26px system-ui"; } };
  const want = st.carry.length ? st.jobs.find((q) => !q.done && st.carry.some((k) => k.job === q)) : null;
  pin(sPizza, "🍕", 1, "", st.dir < 0 && !!st.jobs.some((q) => !q.done) || (!want && st.dir < 0)); pin(sStation(), "⛽", -1, "", st.fuel < 1.5 / L.den); st.jobs.forEach((j) => pin(j.km * KM, j.done ? "✅" : "🏠", j.i % 2 ? -1 : 1, j.who, want === j));
  const bx = xs(st.s), by = ys(st.s); c.save(); c.translate(bx, by); c.rotate(st.dir > 0 ? 0 : Math.PI); c.fillStyle = "#1d6fe8"; c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -14); c.lineTo(10, 10); c.lineTo(0, 5); c.lineTo(-10, 10); c.closePath(); c.fill(); c.stroke(); c.restore();
}

/* ---------- frame ---------- */
function frame(dt) {
  tm += dt; if (!bike || !st) return;
  if (phase !== "ride" && finger.id !== null) lift();
  if (phase === "ride" || phase === "tow") updateRide(dt); if (phase === "walk") updateWalk(dt);
  if (phase === "ride" || phase === "tow" || phase === "pump" || phase === "walk" || phase === "mech") { const sl = Math.atan(sim.roadSlope(L.bend, st.s)); if (phase !== "ride" && phase !== "tow") { bike.position.set(X(st.s) + st.dir * st.lat, 0, -st.s); bike.rotation.y = (st.dir > 0 ? 0 : Math.PI) - sl; } }
  /* tumbleweeds roll across the road all the time */
  for (const w of weeds) { if (!w.w) { w.wm.userData.head.rotation.z -= dt * 0.9; continue; } const x = X(w.s) + (-14 + ((tm * w.sp + w.ph) % 28)), near = Math.abs(w.s - st.s) < 260; w.w.visible = near; if (near) { w.w.position.set(x, 0.1 + Math.abs(Math.sin(tm * 4 + w.ph)) * 0.35, -w.s); w.w.userData.spin.forEach((m, k) => { m.rotation.z -= dt * w.sp * (k ? 1.4 : 1); m.rotation.x += dt * 0.7; }); } }
  /* a few things wave and turn */
  station && station.userData.windmill && (station.userData.windmill.userData.head.rotation.z -= dt * 1.2); houses.forEach((h) => h.children.length);
  if (cnt) tweens(dt); dust.tick(dt); land && land.tick && land.tick(tm);
  mapT -= dt; if (mapT <= 0 && !mapc.hidden) { mapT = 0.12; drawMap(); } dashT -= dt; if (dashT <= 0 && !dash.hidden) { dashT = 0.1; dashPaint(); }
  if (phase === "pump") coach.style.bottom = "8px";
  camera(dt);
}
function tweens(dt) {
  cnt.tw = cnt.tw.filter((q) => {
    if (q.knife) { q.knife.userData.t += dt * 3; const t = q.knife.userData.t; q.knife.rotation.y = Math.PI / 2 + Math.floor(t) * (TAU / q.n); q.knife.position.y = 0.5 + Math.sin(t * Math.PI) * 0.4; if (t > q.n / 2 + 0.2) { q.e.pz.remove(q.knife); return false; } return true; }
    q.t += dt / 0.4; const u = Math.min(1, q.t), e = u * u * (3 - 2 * u); q.m.position.lerpVectors(q.p0, q.to, e); q.m.position.y += Math.sin(u * Math.PI) * q.lift; q.m.quaternion.slerpQuaternions(q.q0, new (S3.THREE.Quaternion)(), e); q.m.scale.setScalar(q.sc0 + (1 - q.sc0) * e); return u < 1; });
  /* pizzas glide to the shelf or the board */
  const e0 = cnt.sets[cnt.job] && cnt.sets[cnt.job].set; if (!e0) return;
  e0.forEach((e, k) => { const sel = k === cnt.sel, tp = sel ? new (V3())(board.x, board.y, board.z) : new (V3())(SHELF[e.slot], 5.25, -0.2), sc = sel ? board.sc : 0.55, f = Math.min(1, dt * 6); e.pz.position.lerp(tp, f); e.pz.scale.setScalar(e.pz.scale.x + (sc - e.pz.scale.x) * f);
    if (e.tag) { e.tag.position.set(e.pz.position.x, e.pz.position.y + (sel ? 3.0 : 1.5), e.pz.position.z + (sel ? -0.5 : 0.4)); e.tag.scale.setScalar(sel ? 1.0 : 0.85); } });
}

/* ---------- levels ---------- */
function start(i) {
  lvl = i; cut(() => { clearRoom(); cnt = null; build(i); st = mkState(); phase = "menu"; bike.position.set(X(0) + LANE, 0, 0); G.closeScreen(); ticket.hidden = tally.hidden = pumpUI.hidden = check.hidden = true; dash.hidden = true; coach.hidden = true; startCounter(); G.toast(`<b>${LEVELS[i].name[G.lang]}</b>`, 2200); music.start(); }, 250);
}
/* this game has a trailer, so its start screen offers it (standards 3vv) */
function trailerButton() {
  const card = G.stage.querySelector(".pk-screen .pk-card"); if (!card) return;
  const b = document.createElement("button"); b.type = "button"; b.className = "pk-btn"; b.textContent = "\u25B6 Trailer"; card.append(b);
  b.onclick = () => {
    const box = document.createElement("div"), v = document.createElement("video"), x = document.createElement("button");
    box.style.cssText = "position:fixed;inset:0;z-index:60;background:rgba(5,8,14,.96);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px";
    v.src = `../../trailers/outback-pizza/trailer-${G.lang}.mp4`; v.controls = v.autoplay = v.playsInline = true; v.style.cssText = "max-width:100%;max-height:80vh;border-radius:12px";
    x.type = "button"; x.className = "pk-btn"; x.textContent = G.lang === "es" ? "Cerrar" : "Close"; x.onclick = () => { v.pause(); box.remove(); };
    box.append(v, x); document.body.append(box);
  };
}
const menu = () => { phase = "menu"; live = false; ticket.hidden = tally.hidden = pumpUI.hidden = check.hidden = mapc.hidden = dash.hidden = coach.hidden = true; G.bar.innerHTML = ""; G.menu(start, { en: TX.en.intro, es: TX.es.intro }); trailerButton(); shot = { p: () => pizzeria.localToWorld(new (V3())(10, 5, 24)), at: () => pizzeria.localToWorld(new (V3())(-1, 4, 0)) }; };

function engine() { if (engineA) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = new C(), o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = "sawtooth"; o.frequency.value = 50; f.type = "lowpass"; f.frequency.value = 320; g.gain.value = 0; o.connect(f); f.connect(g); g.connect(c.destination); o.start(); engineA = { c, o, g }; }

(async () => {
  S3 = await stage3d(G, { sky: 0xf0d3a6, fov: 58, sun: 1.15, amb: 0.8, shadow: 40 }); if (!S3) return; makeEagles(); S3.camera.far = 900; S3.camera.updateProjectionMatrix(); K = kit(S3); down = keys({ " ": () => 0 });
  view = lookAround(G, S3.renderer, { modes: [{ en: "Behind the bike", es: "Detrás de la moto" }, { en: "From above", es: "Desde arriba" }, { en: "Through the rider's eyes", es: "Con los ojos del motorista" }] });
  addEventListener("pointerdown", () => { engine(); engineA && engineA.c.resume(); }, { once: true });
  fingerOn(S3.el); G.pointer(S3.el, { down: (x, y) => { ptr.x = x; ptr.y = y; ptr.d = performance.now(); }, up: (x, y) => { if (phase === "counter" && Math.hypot(x - ptr.x, y - ptr.y) < 14) counterTap(x, y); } });
  build(0); st = mkState(); S3.run((dt) => frame(dt));
  G.onLang = () => { if (phase === "menu") menu(); else if (phase === "counter") { counterUI(); say(sayCounter(), true); } };
  menu(); window.__op = { get st() { return st; }, start, S3, sim, get cnt() { return cnt; }, ctxTap, takeSlice, loadBike, selectPizza, knock, doCut, get phase() { return phase; }, arrive, tick: (sec) => { for (let i = 0; i < sec * 30 && phase === "ride"; i++) updateRide(1 / 30); } };
})();
