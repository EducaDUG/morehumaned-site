/* Getting there is a game: seven golden books are lost among the aisles, one for each subject.
   An owl leads the way, stars line the aisles, spring cushions bounce you over the shelves and
   book trolleys roll across your path (jump them). No fail state: a bump only costs a moment. */
import { WING_COLOR } from "./greathall.js?v=1";

const BOOKS = {
  physics: { at: [-11, -18], en: "Light is faster than sound", es: "La luz es más rápida que el sonido" },
  biology: { at: [6.6, -13], en: "Plants make food from light", es: "Las plantas fabrican comida con luz" },
  chemistry: { at: [11, -4], en: "Water is H₂O", es: "El agua es H₂O" },
  science: { at: [-15.6, 2], en: "Earth spins: day and night", es: "La Tierra gira: día y noche" },
  maths: { at: [15.6, 9], en: "Two quarters make a half", es: "Dos cuartos son un medio" },
  computing: { at: [-6.6, 8], en: "Computers use 0 and 1", es: "Los ordenadores usan 0 y 1" },
  languages: { at: [2.6, -8], en: "“Hola” means “hello”", es: "“Hello” significa “hola”" }
};
const PADS = [[0, 9], [-11, 4.5], [11, -7.5], [0, -10]];
const TROLLEYS = [{ z: 4.5, x0: -15, x1: 15, v: 3.2 }, { z: -7.5, x0: -15, x1: 15, v: -2.6 }, { z: 16, x0: -4, x1: 4, v: 1.8 }];
const T = {
  en: { books: "Golden books", stars: "Stars", follow: "Follow the owl to a golden book", done: "All seven found. Choose any door!", win: "Keeper of the Library!", jump: "Jump the trolley!", boing: "Boing!", again: "Hide them again" },
  es: { books: "Libros dorados", stars: "Estrellas", follow: "Sigue al búho hasta un libro dorado", done: "¡Los siete! Elige cualquier puerta.", win: "¡Guardián de la Biblioteca!", jump: "¡Salta el carrito!", boing: "¡Boing!", again: "Esconderlos otra vez" }
};

export function createQuest({ THREE, root, getLang, sfx, coarse, reduce }) {
  const L = () => T[getLang()];
  let found = new Set(); try { found = new Set(JSON.parse(localStorage.getItem("pl-lib-books")) || []); } catch {}
  let stars = 0; try { stars = +localStorage.getItem("pl-lib-stars") || 0; } catch {}
  const save = () => { try { localStorage.setItem("pl-lib-books", JSON.stringify([...found])); localStorage.setItem("pl-lib-stars", stars); } catch {} };
  const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5 }, o));
  const mesh = (p, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
  const gold = M(0xffcf4a, { metalness: 0.6, roughness: 0.25, emissive: 0x8a5a00 });

  /* HUD */
  const hud = document.createElement("div"); hud.id = "quest"; hud.innerHTML = '<div class="qrow"><span id="qbooks"></span><span id="qstars"></span></div><div id="qnext"></div>'; document.body.appendChild(hud);
  const pop = document.createElement("div"); pop.id = "qpop"; document.body.appendChild(pop);
  const say = (s) => { pop.textContent = s; pop.classList.remove("on"); void pop.offsetWidth; pop.classList.add("on"); };
  const paint = () => {
    hud.querySelector("#qbooks").textContent = `${L().books} ${found.size}/7`; hud.querySelector("#qstars").textContent = `★ ${stars}`;
    const n = hud.querySelector("#qnext"); n.textContent = found.size < 7 ? L().follow : L().done;
    if (found.size === 7) { const b = document.createElement("button"); b.className = "b"; b.textContent = L().again; b.onclick = () => { found.clear(); save(); for (const k of books) k.grp.visible = true; paint(); }; n.appendChild(b); }
  };

  /* golden books, each under a tall beam of its subject colour so it can be spotted over the shelves */
  const books = Object.entries(BOOKS).map(([id, b]) => {
    const grp = new THREE.Group(); grp.position.set(b.at[0], 0, b.at[1]); root.add(grp);
    const item = new THREE.Group(); item.position.y = 1.15; grp.add(item);
    for (const s of [-1, 1]) { const half = new THREE.Group(); half.rotation.z = s * 0.28; item.add(half); mesh(half, new THREE.BoxGeometry(0.34, 0.05, 0.44), gold, s * 0.17, 0, 0); mesh(half, new THREE.BoxGeometry(0.3, 0.035, 0.4), M(0xfff6dc, { emissive: 0x6b6040 }), s * 0.16, 0.04, 0); }
    const beam = mesh(grp, new THREE.CylinderGeometry(0.22, 0.34, 9, 16, 1, true), new THREE.MeshBasicMaterial({ color: WING_COLOR[id], transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), 0, 4.5, 0);
    const ring = mesh(grp, new THREE.TorusGeometry(0.55, 0.05, 8, 40), new THREE.MeshBasicMaterial({ color: WING_COLOR[id] }), 0, 0.05, 0); ring.rotation.x = Math.PI / 2;
    grp.visible = !found.has(id);
    return { id, grp, item, beam, ...b };
  });

  /* stars down the aisles, some high above the cushions */
  const shape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.08 : 0.18; shape[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
  const starGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false });
  const spots = [];
  for (let z = 14; z >= -16; z -= 3) if (z < 0 || z > 5) spots.push([0, 0.9, z]);
  for (const x of [-11, -6.6, 6.6, 11]) for (let z = 12; z >= -15; z -= 4.5) spots.push([x, 0.9, z]);
  for (const [x, z] of PADS) for (const h of [2.4, 3.4, 4.3]) spots.push([x, h, z]);
  const pickups = spots.map(([x, y, z]) => ({ m: mesh(root, starGeo, gold, x, y, z), back: 0 }));

  /* spring cushions */
  const pads = PADS.map(([x, z]) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
    mesh(g, new THREE.CylinderGeometry(0.75, 0.85, 0.16, 28), M(0x3a2414), 0, 0.08, 0);
    const top = mesh(g, new THREE.CylinderGeometry(0.62, 0.68, 0.2, 28), M(0xd9476b, { emissive: 0x4a0f1e }), 0, 0.24, 0);
    const ring = mesh(g, new THREE.TorusGeometry(0.66, 0.04, 8, 36), gold, 0, 0.34, 0); ring.rotation.x = Math.PI / 2;
    return { x, z, top, squash: 0 };
  });

  /* rolling book trolleys */
  const trolleys = TROLLEYS.map((d, i) => {
    const g = new THREE.Group(); g.position.set(d.x0 + i * 5, 0, d.z); root.add(g);
    for (const y of [0.28, 0.62]) mesh(g, new THREE.BoxGeometry(1.1, 0.06, 0.55), M(0x8a5a32), 0, y, 0);
    for (const x of [-0.52, 0.52]) mesh(g, new THREE.BoxGeometry(0.06, 0.66, 0.55), M(0x6b4426), x, 0.5, 0);
    for (let k = 0; k < 11; k++) mesh(g, new THREE.BoxGeometry(0.08, 0.26 + (k % 3) * 0.03, 0.34), M([0x8f2630, 0x25618a, 0xc49a34, 0x44703a][k % 4]), -0.44 + k * 0.088, k % 2 ? 0.46 : 0.79, 0);
    const wheels = []; for (const x of [-0.42, 0.42]) for (const z of [-0.24, 0.24]) { const w = mesh(g, new THREE.TorusGeometry(0.09, 0.04, 8, 14), M(0x22252a), x, 0.12, z); wheels.push(w); }
    return { g, d, v: d.v, wheels };
  });

  /* the owl guide */
  const owl = new THREE.Group(); owl.scale.setScalar(0.7); root.add(owl);
  const brown = M(0x8a5a32), cream = M(0xf1dfb8), dark = M(0x1c1410);
  const body = mesh(owl, new THREE.SphereGeometry(0.24, 20, 16), brown); body.scale.set(1, 1.2, 0.95);
  mesh(owl, new THREE.SphereGeometry(0.17, 16, 12), cream, 0, -0.05, -0.12).scale.set(1, 1.2, 0.8);
  mesh(owl, new THREE.SphereGeometry(0.19, 20, 16), brown, 0, 0.32, 0);
  for (const x of [-0.08, 0.08]) { mesh(owl, new THREE.SphereGeometry(0.075, 14, 10), cream, x, 0.34, -0.14); mesh(owl, new THREE.SphereGeometry(0.032, 10, 8), dark, x, 0.34, -0.21); mesh(owl, new THREE.ConeGeometry(0.05, 0.13, 8), brown, x * 1.5, 0.5, 0); }
  mesh(owl, new THREE.ConeGeometry(0.04, 0.09, 8), gold, 0, 0.27, -0.2).rotation.x = -Math.PI / 2 - 0.5;
  const wingsOwl = [-1, 1].map((s) => { const piv = new THREE.Group(); piv.position.set(s * 0.2, 0.06, 0); owl.add(piv); mesh(piv, new THREE.SphereGeometry(0.2, 14, 10), M(0x6b4426), s * 0.2, 0, 0).scale.set(1.3, 0.22, 0.85); return piv; });
  owl.position.set(0, 2, 15);

  /* sparkle bursts and fireworks */
  const bursts = [];
  const burst = (x, y, z, color, n = 40, power = 3) => {
    const pos = new Float32Array(n * 3), vel = [];
    for (let i = 0; i < n; i++) { pos.set([x, y, z], i * 3); const a = Math.random() * 6.3, b = Math.random() * 3.1, s = power * (0.4 + Math.random() * 0.6); vel.push([Math.cos(a) * Math.sin(b) * s, Math.cos(b) * s + 1, Math.sin(a) * Math.sin(b) * s]); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ color, size: 0.14, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); p.frustumCulled = false; root.add(p); bursts.push({ p, vel, life: 1.4 });
  };

  let t = 0, finale = 0, bumpCool = 0, nextFire = 0;
  function update(dt, P, cam) {
    t += dt; bumpCool -= dt;
    for (const s of pickups) {
      if (cam && s.back <= 0) s.m.visible = s.m.position.distanceTo(cam.position) > 1.6; // never a star in your face
      if (s.back > 0) { s.back -= dt; if (s.back <= 0) s.m.visible = true; continue; }
      s.m.rotation.y += dt * 2.4;
      if (Math.hypot(P.x - s.m.position.x, P.z - s.m.position.z) < 0.7 && Math.abs(P.y + 0.9 - s.m.position.y) < 0.8) { stars++; s.m.visible = false; s.back = 40; save(); paint(); sfx("star"); burst(s.m.position.x, s.m.position.y, s.m.position.z, 0xffe08a, 14, 1.6); }
    }
    for (const b of books) {
      if (!b.grp.visible) continue;
      b.item.rotation.y += dt * 1.4; b.item.position.y = 1.15 + Math.sin(t * 2.5 + b.at[0]) * 0.12; b.beam.material.opacity = 0.22 + Math.sin(t * 3) * 0.08;
      if (Math.hypot(P.x - b.at[0], P.z - b.at[1]) < 0.9 && P.y < 1.6) {
        b.grp.visible = false; found.add(b.id); save(); paint(); say(b[getLang()]); sfx("book"); burst(b.at[0], 1.3, b.at[1], WING_COLOR[b.id], 90, 3.5);
        if (found.size === 7) { finale = 9; nextFire = 0; setTimeout(() => say(L().win), 2600); }
      }
    }
    for (const p of pads) {
      p.squash = Math.max(0, p.squash - dt * 3); p.top.scale.y = 1 - p.squash * 0.6 + Math.sin(t * 3 + p.x) * 0.05;
      if (Math.hypot(P.x - p.x, P.z - p.z) < 0.75 && P.y < 0.3 && P.vy <= 0) { P.vy = 11.5; p.squash = 1; sfx("boing"); say(L().boing); }
    }
    for (const k of trolleys) {
      k.g.position.x += k.v * dt; if (k.g.position.x > k.d.x1) k.v = -Math.abs(k.v); if (k.g.position.x < k.d.x0) k.v = Math.abs(k.v);
      for (const w of k.wheels) w.rotation.z -= (k.v * dt) / 0.11;
      if (bumpCool <= 0 && P.y < 0.85 && Math.abs(P.x - k.g.position.x) < 0.8 && Math.abs(P.z - k.d.z) < 0.55) { bumpCool = 1.2; P.z += P.z >= k.d.z ? 0.9 : -0.9; P.vy = 3.5; sfx("bump"); say(L().jump); }
    }
    /* the owl flies a little way ahead, towards the nearest lost book */
    let best = null, bd = 1e9; for (const b of books) if (b.grp.visible) { const d = Math.hypot(P.x - b.at[0], P.z - b.at[1]); if (d < bd) { bd = d; best = b; } }
    const tx = best ? best.at[0] : 0, tz = best ? best.at[1] : -16, d = Math.hypot(tx - P.x, tz - P.z) || 1, lead = Math.min(3.2, d);
    const ox = P.x + ((tx - P.x) / d) * lead, oz = P.z + ((tz - P.z) / d) * lead, k = 1 - Math.pow(0.08, dt);
    owl.position.x += (ox - owl.position.x) * k; owl.position.z += (oz - owl.position.z) * k; owl.position.y = 2.25 + P.y * 0.6 + Math.sin(t * 4) * 0.14;
    owl.rotation.y = Math.atan2(-(tx - owl.position.x), -(tz - owl.position.z));
    wingsOwl[0].rotation.z = Math.sin(t * 11) * 0.6; wingsOwl[1].rotation.z = -Math.sin(t * 11) * 0.6;
    if (finale > 0) { finale -= dt; nextFire -= dt; if (nextFire <= 0 && !reduce) { nextFire = 0.35; const c = Object.values(WING_COLOR)[Math.floor(Math.random() * 7)]; burst(P.x + (Math.random() - 0.5) * 12, 5 + Math.random() * 3, P.z + (Math.random() - 0.5) * 12, c, coarse ? 60 : 120, 3.5); sfx("star"); } }
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i], a = b.p.geometry.attributes.position; b.life -= dt;
      b.vel.forEach((v, j) => { v[1] -= 3 * dt; a.array[j * 3] += v[0] * dt; a.array[j * 3 + 1] += v[1] * dt; a.array[j * 3 + 2] += v[2] * dt; });
      a.needsUpdate = true; b.p.material.opacity = Math.min(1, b.life);
      if (b.life <= 0) { root.remove(b.p); b.p.geometry.dispose(); b.p.material.dispose(); bursts.splice(i, 1); }
    }
  }
  paint();
  return { update, paint, show(on) { hud.hidden = !on; if (!on) pop.classList.remove("on"); }, get orbit() { return finale > 0 && !reduce ? finale : 0; }, stopShow() { finale = 0; }, books, get found() { return found.size; } };
}
