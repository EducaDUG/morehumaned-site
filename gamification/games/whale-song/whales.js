/* Four real species. Facts are per species on purpose: whales do NOT all eat the same thing. */
export const SPECIES = {
  blue: { L: 10, W: 1.15, group: "baleen", metres: 8, depth: 18, speed: 6.5, food: "krill", need: 5, act: "lunge",
    en: { name: "Blue whale", kind: "Baleen whale: no teeth", eats: "Eats krill, tiny shrimp-like animals", how: "Swim at a pink krill cloud and press LUNGE.", fact: "The blue whale is the largest animal we know, up to about 30 m. It eats almost only krill." },
    es: { name: "Ballena azul", kind: "Ballena de barbas: sin dientes", eats: "Come kril, animales diminutos como gambas", how: "Nada hacia una nube rosa de kril y pulsa EMBESTIR.", fact: "La ballena azul es el animal más grande que conocemos, hasta unos 30 m. Come casi solo kril." } },
  humpback: { L: 8, W: 1.15, group: "baleen", metres: 6, depth: 18, speed: 6, food: "fish", need: 4, act: "bubbles",
    en: { name: "Humpback whale", kind: "Baleen whale: no teeth", eats: "Eats krill and small fish", how: "Near a school of fish press BUBBLE NET, then LUNGE.", fact: "Humpbacks blow curtains of bubbles to trap small fish, then swim up through them with open mouths." },
    es: { name: "Ballena jorobada", kind: "Ballena de barbas: sin dientes", eats: "Come kril y peces pequeños", how: "Cerca de un banco pulsa RED DE BURBUJAS y luego EMBESTIR.", fact: "Las jorobadas hacen cortinas de burbujas para atrapar peces y suben con la boca abierta." } },
  sperm: { L: 8.5, W: 1.2, group: "toothed", metres: 30, depth: 38, speed: 6, food: "squid", need: 4, act: "click",
    en: { name: "Sperm whale", kind: "Toothed whale", eats: "Eats mostly squid, deep in the dark", how: "Dive deep, press CLICK to find squid by echo, then swim into them.", fact: "Sperm whales dive more than 1,000 m to hunt squid, finding them by the echoes of their clicks." },
    es: { name: "Cachalote", kind: "Ballena con dientes", eats: "Come sobre todo calamares, en la oscuridad", how: "Baja, pulsa CHASQUIDO para hallar calamares por el eco y nada hacia ellos.", fact: "Los cachalotes bajan más de 1.000 m a cazar calamares y los encuentran por el eco de sus chasquidos." } },
  orca: { L: 6, W: 0.95, group: "toothed", metres: 4, depth: 16, speed: 8, food: "salmon", need: 6, act: "dash",
    en: { name: "Orca", kind: "Toothed whale (the largest dolphin)", eats: "These orcas eat salmon. Others hunt seals or whales", how: "Chase the salmon and press DASH to catch them.", fact: "Different orca families eat different food. Some only eat fish, others hunt seals." },
    es: { name: "Orca", kind: "Ballena con dientes (el delfín más grande)", eats: "Estas orcas comen salmón. Otras cazan focas o ballenas", how: "Persigue a los salmones y pulsa ACELERAR.", fact: "Cada familia de orcas come cosas distintas. Unas solo peces, otras cazan focas." } }
};
export const ORDER = ["blue", "humpback", "sperm", "orca"];

/* skin painted on a canvas: x goes round the body (0 = back, middle = belly), y runs head to tail */
export function skin(THREE, id) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 1024; const g = c.getContext("2d");
  const fill = (col) => { g.fillStyle = col; g.fillRect(0, 0, 512, 1024); };
  const blot = (n, rgb, a, r0, r1, y0 = 0, y1 = 1024) => { for (let i = 0; i < n; i++) { const x = Math.random() * 512, y = y0 + Math.random() * (y1 - y0), r = r0 + Math.random() * (r1 - r0), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } };
  const oval = (x, y, rx, ry, col, rot = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill(); };
  const belly = (col, half, y0, y1) => { const gr = g.createLinearGradient(256 - half, 0, 256 + half, 0); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.3, col); gr.addColorStop(0.7, col); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(256 - half, y0, half * 2, y1 - y0); };
  const pleats = () => { g.strokeStyle = "rgba(20,30,45,.55)"; g.lineWidth = 3; for (let x = 170; x < 345; x += 12) { g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 4, 260, x, 520); g.stroke(); } };
  if (id === "blue") { fill("#4d7894"); blot(700, "190,220,232", 0.34, 5, 26); blot(300, "25,55,80", 0.3, 8, 30); belly("#8fb4c6", 130, 0, 640); pleats(); }
  else if (id === "humpback") { fill("#22303c"); blot(400, "70,95,112", 0.35, 8, 34); belly("#d8dedf", 120, 0, 540); blot(90, "34,48,60", 0.8, 6, 26, 200, 600); pleats(); }
  else if (id === "sperm") { fill("#59585c"); blot(500, "140,132,130", 0.3, 8, 30); blot(250, "35,34,40", 0.35, 8, 34); g.strokeStyle = "rgba(25,22,28,.4)"; g.lineWidth = 2; for (let i = 0; i < 260; i++) { const x = Math.random() * 512, y = 330 + Math.random() * 620; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 4, y + 20, x - 5, y + 40, x + 2, y + 60); g.stroke(); } belly("#8b8688", 70, 0, 420); g.strokeStyle = "rgba(225,215,210,.35)"; for (let i = 0; i < 40; i++) { const x = Math.random() * 512, y = Math.random() * 300; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.random() * 40 - 20, y + Math.random() * 50); g.stroke(); } }
  else { fill("#0b0e13"); belly("#f4f6f7", 105, 0, 640); oval(256, 690, 62, 120, "#f4f6f7"); [196, 316].forEach((x) => oval(x, 725, 26, 75, "#f4f6f7", x < 256 ? 0.5 : -0.5)); [108, 404].forEach((x) => oval(x, 200, 25, 68, "#f4f6f7", x < 256 ? -0.25 : 0.25)); g.fillStyle = "rgba(130,140,155,.75)"; g.beginPath(); g.ellipse(0, 640, 74, 70, 0, 0, 7); g.ellipse(512, 640, 74, 70, 0, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
}

/* body outline along the length: [t, half width, half height, height offset], head at t = 0 */
const PROFILE = {
  blue: [[0, .03, .02, -.1], [.04, .42, .2, -.08], [.12, .72, .42, -.05], [.25, .92, .7, -.02], [.4, 1, .85, 0], [.55, .85, .76, 0], [.7, .52, .52, .02], [.83, .26, .32, .04], [.93, .11, .17, .05], [1, .05, .08, .05]],
  humpback: [[0, .05, .04, -.1], [.04, .42, .28, -.08], [.12, .7, .56, -.05], [.25, .94, .84, 0], [.4, 1, .98, .02], [.55, .84, .86, .03], [.7, .5, .56, .05], [.83, .24, .34, .06], [.93, .11, .18, .06], [1, .05, .09, .06]],
  sperm: [[0, .42, .55, .05], [.02, .66, .86, .05], [.1, .74, .98, .08], [.22, .8, 1, .08], [.32, .92, .96, .02], [.45, 1, .95, 0], [.6, .8, .8, .02], [.73, .48, .54, .04], [.85, .23, .32, .06], [.94, .1, .18, .06], [1, .05, .09, .06]],
  orca: [[0, .04, .04, -.05], [.04, .42, .36, -.03], [.12, .72, .68, 0], [.25, .95, .92, 0], [.4, 1, 1, .02], [.55, .84, .86, .03], [.7, .52, .58, .04], [.83, .24, .32, .05], [.93, .11, .17, .05], [1, .05, .09, .05]]
};
export function buildWhale(THREE, id, uniforms, lin) {
  const S = SPECIES[id], L = S.L, W = S.W, P = PROFILE[id], tex = skin(THREE, id), root = new THREE.Group();
  const wave = (z) => Math.sin(uniforms.uPhase.value - z * 0.55) * uniforms.uAmp.value * Math.pow(Math.max(0, Math.min(1, (z + L * 0.05) / (L * 0.55))), 1.6);
  const mat = (map, extra = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.34, metalness: 0.12, emissive: lin(0x07121c), ...extra });
  const at = (t) => { let i = 1; while (i < P.length - 1 && P[i][0] < t) i++; const a = P[i - 1], b = P[i], f = (t - a[0]) / (b[0] - a[0] || 1), m = (k) => a[k] + (b[k] - a[k]) * f; return [m(1) * W, m(2) * W, m(3) * W]; };
  const rings = 90, sides = 48, pos = [], uv = [], idx = [];
  for (let i = 0; i <= rings; i++) { const t = i / rings, [w, h, y] = at(t);
    for (let j = 0; j <= sides; j++) { const a = (j / sides) * Math.PI * 2; let k = 1; if (id === "humpback" && t < 0.16 && Math.cos(a) > 0.2) k = 1 + Math.max(0, Math.sin(t * 190) * Math.sin(a * 13)) * 0.1;
      pos.push(Math.sin(a) * w * k, Math.cos(a) * h * k + y, -L / 2 + t * L); uv.push(j / sides, 1 - t); } }
  for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) { const a = i * (sides + 1) + j, b = a + sides + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const skinMat = mat(tex, { side: THREE.DoubleSide });
  skinMat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, uniforms); sh.vertexShader = "uniform float uPhase, uAmp, uGulp;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
    float zz = transformed.z; float wt = pow(clamp((zz + ${(L * 0.05).toFixed(2)}) / ${(L * 0.55).toFixed(2)}, 0.0, 1.0), 1.6);
    transformed.y += sin(uPhase - zz * 0.55) * uAmp * wt;
    float head = 1.0 - smoothstep(${(-L * 0.25).toFixed(2)}, ${(L * 0.05).toFixed(2)}, zz); float low = clamp(-transformed.y / ${(W * 0.5).toFixed(2)}, 0.0, 1.0);
    transformed.y -= uGulp * head * low * ${(W * 1.1).toFixed(2)}; transformed.x *= 1.0 + uGulp * head * low * 0.45;`); };
  const body = new THREE.Mesh(geo, skinMat); body.frustumCulled = false; root.add(body);
  /* flat fins drawn as outlines */
  const finCol = { blue: 0x44708c, humpback: 0xe4eaec, sperm: 0x4a494e, orca: 0x0c0f14 }[id], finMat = new THREE.MeshStandardMaterial({ color: lin(finCol), roughness: 0.4, metalness: 0.1, emissive: lin(0x061018), side: THREE.DoubleSide });
  const flat = (pts, thick = 0.07) => { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i += 2) s.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); return new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelThickness: thick * 0.5, bevelSize: 0.04, bevelSegments: 2 }); };
  const fw = W * (id === "sperm" ? 1.5 : id === "orca" ? 1.7 : 1.85);
  const fluke = new THREE.Group(), fg = flat([[0, -0.2], [fw * 0.55, 0.1], [fw, 0.95], [fw * 0.5, 0.75], [0, 0.62], [-fw * 0.5, 0.75], [-fw, 0.95], [-fw * 0.55, 0.1], [0, -0.2]]); fg.rotateX(Math.PI / 2);
  const fm = new THREE.Mesh(fg, id === "humpback" ? finMat.clone() : finMat); if (id === "humpback") fm.material.color.copy(lin(0x2a3946)); fluke.add(fm); fluke.position.set(0, at(1)[2], L / 2 - 0.1); root.add(fluke);
  const flen = id === "humpback" ? L * 0.34 : id === "orca" ? L * 0.2 : L * 0.13;
  const flippers = [-1, 1].map((side) => { const hinge = new THREE.Group(), [w, h, y] = at(0.3), geo2 = flat([[0, 0], [flen * 0.5, -0.15], [flen, 0.5], [flen * 0.97, 0.85], [flen * 0.45, 0.8], [flen * 0.15, 0.75], [0, 0.6]]); geo2.rotateX(Math.PI / 2); const m = new THREE.Mesh(geo2, finMat); m.scale.x = side; hinge.add(m); hinge.position.set(side * w * 0.82, y - h * 0.5, -L / 2 + 0.3 * L); root.add(hinge); return { hinge, side }; });
  const dh = id === "orca" ? L * 0.27 : id === "sperm" ? W * 0.22 : W * 0.38, dt = id === "orca" ? 0.42 : 0.68;
  const dg = flat([[0, 0], [dh * 0.15, dh * 0.8], [dh * 0.55, dh], [dh * 0.55, dh * 0.4], [dh * 0.95, 0]], 0.08); dg.rotateY(-Math.PI / 2);
  const dorsal = new THREE.Mesh(dg, id === "orca" ? finMat : new THREE.MeshStandardMaterial({ color: lin(id === "humpback" ? 0x22303c : id === "blue" ? 0x44708c : 0x59585c), roughness: 0.4 })); const dz = -L / 2 + dt * L, dy = at(dt)[1] + at(dt)[2] - 0.06; dorsal.position.set(0.04, dy, dz); root.add(dorsal);
  [-1, 1].forEach((side) => { const [w, h, y] = at(0.2); const e = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.05, metalness: 0.4 })); e.position.set(side * w * 0.93, y - h * 0.22, -L / 2 + 0.2 * L); root.add(e); });
  if (id === "sperm") { const jaw = new THREE.Mesh(new THREE.BoxGeometry(W * 0.28, W * 0.14, L * 0.24), new THREE.MeshStandardMaterial({ color: lin(0xcfc9c6), roughness: 0.6 })); jaw.position.set(0, -W * 0.92, -L / 2 + L * 0.17); root.add(jaw); root.userData.jaw = jaw; }
  root.userData.mouth = new THREE.Vector3(0, -W * 0.35, -L / 2);
  root.userData.swim = (t) => { const z = L / 2; fluke.position.y = at(1)[2] + wave(z); fluke.rotation.x = -Math.cos(uniforms.uPhase.value - z * 0.55) * 0.45 * Math.min(1, uniforms.uAmp.value); dorsal.position.y = dy + wave(dz); flippers.forEach((f) => { f.hinge.rotation.z = -f.side * (0.35 + Math.sin(t * 1.6) * 0.16); f.hinge.rotation.y = -f.side * 0.25; }); if (root.userData.jaw) root.userData.jaw.rotation.x = uniforms.uGulp.value * 0.6; };
  return root;
}
