/* Slice Shop (from Fraction Bakery): customers order a fraction of a pizza or tray. Swipe real cut lines on a 3D counter (a pizza cutter slices every
   piece it crosses), tap the pieces to put them on the plate, then serve. Equal parts matter because the pieces are real geometry:
   area is measured, not guessed. Early levels show helper labels and a guide; later levels add patience timers and awkward fractions. */
import { room } from "../../engine/pl-rooms.js?v=3";
import { createGame } from "../../engine/pl-kit.js?v=7";
import { stage3d } from "../../engine/pl-3d.js?v=1";
import { landscape, orbit } from "../../engine/pl-world.js?v=1";
let rm = () => {};
const G = createGame({ id: "slice-shop", name: { en: "Slice Shop", es: "Tienda de porciones" }, levels: 12, theme: { bg: "#3b2417", sig: "#ffbf47" } });
const TXT = { en: { want: "I'd like", serve: "Serve", reset: "New", swipe: "Swipe to cut. Tap pieces to pick them.", perfect: "Perfect!", close: "Close enough!", nope: "Not quite", gave: "You served", wanted: "wanted", late: "Too slow! The customer left.", done: "Shop closed for today", pick: "Pick some pieces first", of: "of the" }, es: { want: "Quisiera", serve: "Servir", reset: "Nueva", swipe: "Desliza para cortar. Toca los trozos para elegirlos.", perfect: "¡Perfecto!", close: "¡Casi exacto!", nope: "No del todo", gave: "Serviste", wanted: "querían", late: "¡Muy lento! El cliente se fue.", done: "Tienda cerrada por hoy", pick: "Elige trozos primero", of: "del" } };
const T = (k) => TXT[G.lang][k];
const F = (a, b) => [a, b];
const LV = [ // shape, orders, tolerance, guide, labels, patience seconds (0 = none)
  { sh: "circle", o: [F(1, 2), F(1, 2), F(1, 2), F(1, 2), F(1, 2)], tol: 0.09, guide: 1, lab: 1, pat: 0 }, { sh: "rect", o: [F(1, 2), F(1, 4), F(1, 2), F(1, 4), F(1, 2)], tol: 0.08, guide: 1, lab: 1, pat: 0 },
  { sh: "circle", o: [F(1, 4), F(1, 2), F(1, 4), F(1, 4), F(1, 2)], tol: 0.07, guide: 0, lab: 1, pat: 0 }, { sh: "rect", o: [F(3, 4), F(1, 4), F(1, 2), F(3, 4), F(1, 4)], tol: 0.06, guide: 0, lab: 1, pat: 0 },
  { sh: "rect", o: [F(1, 3), F(1, 2), F(1, 3), F(1, 3), F(1, 2)], tol: 0.06, guide: 0, lab: 1, pat: 0 }, { sh: "circle", o: [F(1, 3), F(2, 3), F(1, 4), F(1, 3), F(3, 4)], tol: 0.055, guide: 0, lab: 0, pat: 0 },
  { sh: "rect", o: [F(1, 8), F(1, 4), F(3, 8), F(1, 8), F(1, 2)], tol: 0.045, guide: 0, lab: 0, pat: 0 }, { sh: "circle", o: [F(2, 3), F(3, 8), F(5, 8), F(1, 6), F(3, 4)], tol: 0.045, guide: 0, lab: 0, pat: 70 },
  { sh: "rect", o: [F(1, 5), F(2, 5), F(3, 5), F(1, 10), F(4, 5)], tol: 0.04, guide: 0, lab: 0, pat: 60 }, { sh: "circle", o: [F(5, 6), F(1, 6), F(5, 8), F(7, 8), F(1, 3)], tol: 0.04, guide: 0, lab: 0, pat: 50 },
  { sh: "rect", o: [F(3, 10), F(7, 8), F(2, 5), F(5, 6), F(1, 12)], tol: 0.035, guide: 0, lab: 0, pat: 45 }, { sh: "circle", o: [F(7, 12), F(3, 10), F(5, 6), F(1, 8), F(9, 10), F(2, 3)], tol: 0.03, guide: 0, lab: 0, pat: 40 }];
const ANIMALS = ["\uD83D\uDC3B", "\uD83E\uDD8A", "\uD83D\uDC30", "\uD83D\uDC38", "\uD83D\uDC31", "\uD83D\uDC36", "\uD83D\uDC3C", "\uD83E\uDD81"];
const fr = (a, b) => `<span class="ss-fr"><b>${a}</b><i>${b}</i></span>`;
const sty = document.createElement("style"); sty.textContent = `.ss-order{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:10px;align-items:center;z-index:5;pointer-events:none}.ss-cust{font-size:3rem;filter:drop-shadow(0 4px 0 rgba(0,0,0,.3));animation:ssb 1.4s ease-in-out infinite}@keyframes ssb{50%{transform:translateY(-4px)}}
.ss-bub{flex:1;background:#fff8e8;color:#3b2417;border-radius:18px;padding:8px 14px;display:flex;align-items:center;gap:12px;box-shadow:0 5px 0 rgba(0,0,0,.28);font-weight:800;position:relative}.ss-bub:before{content:"";position:absolute;left:-10px;top:22px;border:10px solid transparent;border-right-color:#fff8e8;border-left:0}
.ss-fr{display:inline-flex;flex-direction:column;align-items:center;font:800 1.7rem/1 system-ui;margin:0 4px}.ss-fr b{border-bottom:3px solid currentColor;padding:0 8px 2px}.ss-fr i{font-style:normal;padding-top:2px}.ss-bub canvas{width:84px;height:56px}
.ss-pat{position:absolute;left:0;right:0;bottom:0;height:5px;background:#e5654d;transform-origin:left;border-radius:0 0 18px 18px}.ss-prog{position:absolute;right:10px;top:84px;font:800 12px system-ui;background:rgba(10,14,18,.6);padding:4px 10px;border-radius:10px;z-index:5}`; document.head.append(sty);

let st = null, stop = null, cut = null, texPz = null, texCake = null; const rnd = (a, b) => a + Math.random() * (b - a);
const R0 = 10, TW = 36, TH = 24, K = 28;
const S3 = await stage3d(G, { sky: 0xbfe3ff, fog: [80, 280], fov: 48, sun: 1.1, amb: 0.7, shadow: 36 });
if (!S3) throw new Error("no webgl");
const { THREE, scene, camera } = S3, cam = orbit(THREE, camera, S3.el, { target: [0, 0, 1.5], dist: 33, pitch: 0.5, pmin: 0.3, pmax: 1.2, dmin: 16, dmax: 48, ymax: 0.7, drag: false, drift: 0.05 });
const land = landscape(THREE, scene, "meadow", { y: -9, inner: 30, seed: 31 }); rm = room(THREE, scene, "pizzeria", { y: -9, lin: false, s: 1.6 });
const pickPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hitV = new THREE.Vector3();
function planeAt(px, py) { ndc.set((px / S3.w) * 2 - 1, -(py / S3.h) * 2 + 1); camera.updateMatrixWorld(); ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(pickPlane, hitV) ? { x: hitV.x, y: hitV.z } : null; }
/* the bakery table: gingham cloth, legs, shelf of loaves behind, all standing on a hill above the meadow */
{ const cloth = document.createElement("canvas"); cloth.width = cloth.height = 128; const x = cloth.getContext("2d"); x.fillStyle = "#fff6e8"; x.fillRect(0, 0, 128, 128); x.fillStyle = "rgba(214,69,58,.55)"; for (let i = 0; i < 128; i += 32) { x.fillRect(i, 0, 16, 128); x.fillRect(0, i, 128, 16); } const ct = new THREE.CanvasTexture(cloth); ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(9, 6);
  const top = new THREE.Mesh(new THREE.BoxGeometry(36, 1, 24), [0xa8723f, 0xa8723f, new THREE.MeshStandardMaterial({ map: ct, roughness: 0.9 }), 0x7a4a2b, 0xa8723f, 0xa8723f].map((m) => (m.isMaterial ? m : new THREE.MeshStandardMaterial({ color: m, roughness: 0.85 })))); top.position.set(0, -0.55, 1); top.receiveShadow = true; scene.add(top);
  [[-16, -9], [16, -9], [-16, 11], [16, 11]].forEach(([lx, lz]) => { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 8.6, 8), new THREE.MeshStandardMaterial({ color: 0x7a4a2b, roughness: 0.9 })); leg.position.set(lx, -5.3, lz); leg.castShadow = true; scene.add(leg); });
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(30, 0.6, 4), new THREE.MeshStandardMaterial({ color: 0x8a5a33, roughness: 0.9 })); shelf.position.set(0, 3.4, -10.2); shelf.castShadow = true; scene.add(shelf);
  [-14, 14].forEach((sx) => { const po = new THREE.Mesh(new THREE.BoxGeometry(0.8, 4.2, 0.8), shelf.material); po.position.set(sx, 1.3, -10.2); scene.add(po); });
  for (let i = 0; i < 9; i++) { const lo = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ color: [0xd9a05a, 0xc8883f, 0xe8b872][i % 3], roughness: 0.8 })); lo.scale.set(1.5 + (i % 2) * 0.4, 0.9, 1.1); lo.position.set(-12 + i * 3, 4.5, -10.2); lo.castShadow = true; scene.add(lo); }
  for (let i = 0; i < 3; i++) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.7, 1.2, 10), new THREE.MeshStandardMaterial({ color: 0xc86a3a })); pot.position.set(-15 + i * 15, 0.1, -9.2); scene.add(pot); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), new THREE.MeshStandardMaterial({ color: [0xff6f91, 0xffd23f, 0xff9a3c][i] })); bl.position.set(-15 + i * 15, 1.6, -9.2); scene.add(bl); } }
const plateG = new THREE.Group(); scene.add(plateG); let plate = null, piecesG = new THREE.Group(), guideM = null, cutM = null, cutDot = null; scene.add(piecesG);
const lblCache = {};
function labelFor(f) { for (let n = 1; n <= 12; n++) for (let k = 1; k <= n; k++) if (Math.abs(f - k / n) < 0.012 && gcd(k, n) === 1) return `${k}/${n}`; return "?"; }
function makeTex() { const c = document.createElement("canvas"); c.width = TW * K; c.height = TH * K; const x = c.getContext("2d"); x.translate(c.width / 2, c.height / 2); x.scale(K, K); const R = R0; let seed = 11 + st.n; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  if (st.L.sh === "circle") { x.fillStyle = "#d4862e"; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill(); const gr = x.createRadialGradient(-R * 0.2, -R * 0.2, R * 0.2, 0, 0, R); gr.addColorStop(0, "#f4cf7a"); gr.addColorStop(0.85, "#e8a846"); gr.addColorStop(1, "#d4862e"); x.fillStyle = gr; x.beginPath(); x.arc(0, 0, R * 0.93, 0, 7); x.fill(); x.fillStyle = "#e0553f"; x.beginPath(); x.arc(0, 0, R * 0.86, 0, 7); x.fill(); x.fillStyle = "#f7e27d"; x.beginPath(); x.arc(0, 0, R * 0.8, 0, 7); x.fill();
    for (let i = 0; i < 26; i++) { const a = r() * 6.28, rr = Math.sqrt(r()) * R * 0.72, px = Math.cos(a) * rr, py = Math.sin(a) * rr; x.fillStyle = "#b8362b"; x.beginPath(); x.arc(px, py, R * 0.075, 0, 7); x.fill(); x.fillStyle = "rgba(255,255,255,.25)"; x.beginPath(); x.arc(px - 0.15, py - 0.15, R * 0.025, 0, 7); x.fill(); }
    for (let i = 0; i < 24; i++) { const a = r() * 6.28, rr = Math.sqrt(r()) * R * 0.74; x.fillStyle = i % 2 ? "#4b9b3d" : "#2f6b2b"; x.beginPath(); x.ellipse(Math.cos(a) * rr, Math.sin(a) * rr, R * 0.04, R * 0.022, r() * 3, 0, 7); x.fill(); } }
  else { const w2 = R * 1.55, h2 = R; x.fillStyle = "#8a5a33"; x.fillRect(-w2, -h2, w2 * 2, h2 * 2); const gr = x.createLinearGradient(0, -h2, 0, h2); gr.addColorStop(0, "#fde3ef"); gr.addColorStop(1, "#f8bcd6"); x.fillStyle = gr; x.fillRect(-w2 + 0.6, -h2 + 0.6, w2 * 2 - 1.2, h2 * 2 - 1.2);
    for (let i = 0; i < 34; i++) { x.fillStyle = ["#ff5c8a", "#ffd23f", "#4ecdc4", "#fff"][i % 4]; x.beginPath(); x.roundRect(-w2 + 1.1 + r() * (w2 * 2 - 2.2), -h2 + 1.1 + r() * (h2 * 2 - 2.2), 1, 0.35, 0.15); x.fill(); }
    for (let i = 0; i < 6; i++) { x.fillStyle = "#c2185b"; const px = -w2 + w2 * 2 * (i + 0.5) / 6, py = -h2 + 1.9; x.beginPath(); x.arc(px, py, 0.85, 0, 7); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(px - 0.25, py - 0.25, 0.25, 0, 7); x.fill(); } }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.repeat.set(1 / TW, 1 / TH); t.offset.set(0.5, 0.5); return t; }
function rebuild() { while (piecesG.children.length) { const m = piecesG.children.pop(); m.geometry.dispose(); }
  st.pieces.forEach((p) => { const sh = new THREE.Shape(p.poly.map((v) => new THREE.Vector2(v.x, -v.y))), geo = new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: false, curveSegments: 1 }); geo.rotateX(-Math.PI / 2);
    const side = new THREE.MeshStandardMaterial({ color: st.L.sh === "circle" ? 0xd4862e : 0xe9b0c8, roughness: 0.7 }), capN = new THREE.MeshStandardMaterial({ map: st.tex, roughness: 0.65 }), capS = new THREE.MeshStandardMaterial({ map: st.tex, roughness: 0.5, emissive: 0xffd24a, emissiveIntensity: 0.38 });
    const m = new THREE.Mesh(geo, [capN, side]); m.castShadow = m.receiveShadow = true; m.userData = { p, capN, capS, side }; p.mesh = m; piecesG.add(m); if (!p.off) p.off = { x: 0, y: 0 }; });
  st.dirty = false; }
function makeShape() { st.tex = makeTex(); const pts = [];
  if (st.L.sh === "circle") for (let i = 0; i < 120; i++) pts.push({ x: Math.cos(i / 120 * 6.2832) * R0, y: Math.sin(i / 120 * 6.2832) * R0 });
  else { const w = R0 * 1.55, h = R0; pts.push({ x: -w, y: -h }, { x: w, y: -h }, { x: w, y: h }, { x: -w, y: h }); }
  st.pieces = [{ poly: pts, sel: false, off: { x: 0, y: 0 } }]; st.total = area(pts); st.cuts = []; rebuild();
  if (plate) plateG.remove(plate); plate = new THREE.Group(); const circ = st.L.sh === "circle", pm = new THREE.Mesh(circ ? new THREE.CylinderGeometry(R0 * 1.22, R0 * 1.12, 0.5, 40) : new THREE.BoxGeometry(R0 * 3.5, 0.5, R0 * 2.5), new THREE.MeshStandardMaterial({ color: 0xf6f2ea, roughness: 0.4 })); pm.position.y = -0.25; pm.receiveShadow = true; plate.add(pm);
  const rim = new THREE.Mesh(circ ? new THREE.TorusGeometry(R0 * 1.18, 0.18, 6, 48) : new THREE.BoxGeometry(R0 * 3.5, 0.1, 0.1), new THREE.MeshStandardMaterial({ color: 0x4a90e2, roughness: 0.4 })); if (circ) { rim.rotation.x = Math.PI / 2; rim.position.y = -0.02; plate.add(rim); } plateG.add(plate);
  if (guideM) scene.remove(guideM); guideM = null; if (st.L.guide) { guideM = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, R0 * 2.4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 })); guideM.position.set(0, 1.0, 0); scene.add(guideM); } }
function lblSprite(txt) { return S3.label(txt, { color: "#2a1608", bg: "rgba(255,248,232,.92)", h: 1.5 }); }
function sync(dt) { if (!st) return; const mv = st.pieces.length;
  for (const p of st.pieces) { const m = p.mesh; if (!m) continue; p.off.x += ((p.tx || 0) - p.off.x) * 0.25; p.off.y += ((p.ty || 0) - p.off.y) * 0.25; const lift = p.sel ? 1.6 : 0; m.position.set(p.off.x, m.position.y + (lift - m.position.y) * 0.3, p.off.y); m.material[0] = p.sel ? m.userData.capS : m.userData.capN;
    if (st.L.lab && mv > 1) { if (!p.lbl) { const c = cen(p.poly), lb = labelFor(area(p.poly) / st.total); p.lbl = lblSprite(lb); p.lbl.userData.c = c; scene.add(p.lbl); } p.lbl.position.set(p.lbl.userData.c.x + p.off.x, m.position.y + 1.9, p.lbl.userData.c.y + p.off.y); } }
  if (guideM) guideM.visible = st.pieces.length === 1;
  if (cut) { const a = cut.a, b = cut.b, len = Math.hypot(b.x - a.x, b.y - a.y) || 0.01; if (!cutM) { cutM = new THREE.Mesh(new THREE.BoxGeometry(1, 0.12, 0.2), new THREE.MeshBasicMaterial({ color: 0xffffff })); cutDot = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); scene.add(cutM, cutDot); } cutM.visible = cutDot.visible = true; cutM.scale.x = len; cutM.position.set((a.x + b.x) / 2, 1.5, (a.y + b.y) / 2); cutM.rotation.y = -Math.atan2(b.y - a.y, b.x - a.x); cutDot.position.set(b.x, 1.5, b.y); } else if (cutM) cutM.visible = cutDot.visible = false;
  if (st.shake > 0.05) { camera.position.x += (Math.random() - 0.5) * st.shake * 0.08; camera.position.y += (Math.random() - 0.5) * st.shake * 0.05; } }
function clearLabels() { if (!st) return; st.pieces.forEach((p) => { if (p.lbl) { scene.remove(p.lbl); p.lbl = null; } }); }
function layout() {}

const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i].x * q.y - q.x * p[i].y; } return Math.abs(a) / 2; };
const cen = (p) => { let x = 0, y = 0; p.forEach((v) => { x += v.x; y += v.y; }); return { x: x / p.length, y: y / p.length }; };
const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i].y > y) !== (p[j].y > y) && x < ((p[j].x - p[i].x) * (y - p[i].y)) / (p[j].y - p[i].y) + p[i].x) c = !c; return c; };
function split(poly, a, b) { const nx = -(b.y - a.y), ny = b.x - a.x, d = (v) => (v.x - a.x) * nx + (v.y - a.y) * ny, L = [], R = [];
  for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], dp = d(p), dq = d(q); (dp >= 0 ? L : R).push(p); if ((dp > 0 && dq < 0) || (dp < 0 && dq > 0)) { const t = dp / (dp - dq), m = { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t }; L.push(m); R.push(m); } }
  return L.length > 2 && R.length > 2 && area(L) > 1 && area(R) > 1 ? [L, R, { x: nx, y: ny }] : null; }
function orderCanvas(num, den, shape) { const c = document.createElement("canvas"); c.width = 168; c.height = 112; const x = c.getContext("2d"); const f = num / den;
  if (shape === "circle") { const R = 50, cx = 84, cy = 56; x.fillStyle = "#f2d9a8"; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); x.fillStyle = "#e0553f"; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + f * 6.2832); x.closePath(); x.fill(); x.strokeStyle = "#7a4a2b"; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke(); for (let i = 0; i < den && den <= 12; i++) { const a = -Math.PI / 2 + i / den * 6.2832; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); x.lineWidth = 1.5; x.stroke(); } }
  else { const w = 150, h = 70, x0 = 9, y0 = 21; x.fillStyle = "#f2d9a8"; x.fillRect(x0, y0, w, h); x.fillStyle = "#f06292"; x.fillRect(x0, y0, w * f, h); x.strokeStyle = "#7a4a2b"; x.lineWidth = 1.5; for (let i = 1; i < den && den <= 12; i++) { x.beginPath(); x.moveTo(x0 + w * i / den, y0); x.lineTo(x0 + w * i / den, y0 + h); x.stroke(); } x.lineWidth = 3; x.strokeRect(x0, y0, w, h); } return c; }
function startLevel(i) { G.closeScreen(); stop && stop(); const L = LV[i]; st = { i, L, n: 0, pts: 0, results: [], pieces: [], cx: 0, cy: 0, R: 0, total: 1, tasks: 0, tries: 0, over: false, t: 0, shake: 0, fx: [], msg: null }; layout(); newOrder(); stop = G.loop(update); }
function bar() { G.bar.hidden = false; G.bar.innerHTML = `<button class="pk-btn alt" id="ss-reset">${T("reset")}</button><button class="pk-btn" id="ss-serve">${T("serve")}</button>`; G.bar.querySelector("#ss-reset").onclick = () => { makeShape(); G.sfx.play("click"); }; G.bar.querySelector("#ss-serve").onclick = serve; }
function newOrder() { if (st.n >= st.L.o.length) return finishLevel(); const [a, b] = st.L.o[st.n]; st.cur = { a, b, an: ANIMALS[(st.i * 3 + st.n) % ANIMALS.length], left: st.L.pat || 0 }; st.tries = 0; makeShape(); bar();
  let o = G.stage.querySelector(".ss-order"); if (!o) { o = G.el("", "ss-order"); G.stage.append(o); } const bub = `<span class="ss-cust">${st.cur.an}</span><div class="ss-bub"><span>${T("want")}</span>${fr(a, b)}<canvas></canvas>${st.L.pat ? '<div class="ss-pat"></div>' : ""}</div>`; o.innerHTML = bub; const c = o.querySelector("canvas"); c.width = 168; c.height = 112; c.getContext("2d").drawImage(orderCanvas(a, b, st.L.sh), 0, 0);
  let p = G.stage.querySelector(".ss-prog"); if (!p) { p = G.el("", "ss-prog"); G.stage.append(p); } p.textContent = `${st.n + 1} / ${st.L.o.length}`; if (st.n === 0 && st.i < 3) G.toast(T("swipe"), 4200); }
function serve() { if (!st || st.over) return; const sel = st.pieces.filter((p) => p.sel); if (!sel.length) { G.toast(T("pick"), 1500); return; } const got = sel.reduce((s, p) => s + area(p.poly), 0) / st.total, want = st.cur.a / st.cur.b, err = Math.abs(got - want); st.tries++;
  const said = `${T("gave")} ${Math.round(got * 100)}% (${T("wanted")} ${Math.round(want * 100)}%)`;
  if (err <= 0.025) { st.pts += st.tries === 1 ? 2 : 1; G.toast(`${T("perfect")} ${said}`, 1700); G.sfx.play("levelup"); next(); } else if (err <= st.L.tol) { st.pts += 1; G.toast(`${T("close")} ${said}`, 1700); G.sfx.play("pickup"); next(); } else { G.toast(`${T("nope")}. ${said}`, 2600); G.sfx.play("wrong"); st.shake = 8; sel.forEach((p) => (p.sel = false)); } }
function next() { st.fx.push({ t: 0 }); st.n++; setTimeout(() => st && !st.over && newOrder(), 900); }
function finishLevel() { st.over = true; const max = st.L.o.length * 2, ratio = st.pts / max, stars = ratio >= 0.85 ? 3 : ratio >= 0.6 ? 2 : ratio >= 0.3 ? 1 : 0; G.bar.hidden = true; G.stage.querySelectorAll(".ss-order,.ss-prog").forEach((e) => e.remove()); setTimeout(() => { stop && stop(); G.win(st.i, stars, T("done"), startLevel); }, 300); }
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

function update(dt) { if (!st) return; st.t += dt; if (st.cur && st.L.pat && !st.over) { st.cur.left -= dt; const b = G.stage.querySelector(".ss-pat"); if (b) b.style.transform = `scaleX(${Math.max(0, st.cur.left / st.L.pat)})`; if (st.cur.left <= 0) { G.toast(T("late"), 1800); G.sfx.play("wrong"); st.cur.left = 1e9; next(); } } st.shake *= 0.85; }
function doCut(a, b) { const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy); if (len < 0.01) return; const ux = dx / len, uy = dy / len, A = { x: a.x - ux * 2000, y: a.y - uy * 2000 }, B = { x: a.x + ux * 2000, y: a.y + uy * 2000 }, out = []; let did = false;
  for (const p of st.pieces) { if (st.pieces.length > 40) { out.push(p); continue; } const r = split(p.poly, A, B); if (!r) { out.push(p); continue; } did = true; const n = Math.hypot(r[2].x, r[2].y), nx = r[2].x / n, ny = r[2].y / n; out.push({ poly: r[0], sel: false, off: { x: p.off.x, y: p.off.y }, tx: (p.tx || 0) + nx * 0.55, ty: (p.ty || 0) + ny * 0.55 }, { poly: r[1], sel: false, off: { x: p.off.x, y: p.off.y }, tx: (p.tx || 0) - nx * 0.55, ty: (p.ty || 0) - ny * 0.55 }); }
  if (did) { clearLabels(); st.pieces = out; G.sfx.play("whoosh"); st.pieces.forEach((p) => (p.sel = false)); rebuild(); } }
let down0 = null;
G.pointer(S3.el, { down(px, py) { down0 = { px, py, cam: false }; if (!st || st.over) return; const q = planeAt(px, py); if (q) cut = { a: q, b: q }; }, move(px, py) { if (!cut || !down0) return; const q = planeAt(px, py); if (q) cut.b = q; },
  up(px, py) { if (!down0) return; const d0 = down0; down0 = null; if (!cut || !st) { cut = null; return; } const c = cut; cut = null; const spx = Math.hypot(px - d0.px, py - d0.py);
    if (spx < 20) { const q = planeAt(px, py); if (!q) return; const hit = [...st.pieces].reverse().find((p) => inside(p.poly, q.x - p.off.x, q.y - p.off.y)); if (hit) { hit.sel = !hit.sel; G.sfx.play("click"); } } else doCut(c.a, c.b); } });

G.menu(startLevel, { en: "Cut it exactly. Serve the right fraction.", es: "Córtalo con exactitud. Sirve la fracción correcta." });
S3.run((dt, tm) => { if (st && !G.paused) sync(dt); cam.apply(dt); land.tick(tm); rm(tm); });
window.__ss = { get st() { return st; }, doCut, serve, update };
