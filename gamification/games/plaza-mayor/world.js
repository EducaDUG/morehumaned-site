/* La Plaza Mayor in Salamanca, built from shapes: golden sandstone arcades on four sides, the town hall with its clock
   and bells, balconies with geraniums, café tables, lamps, pigeons, townspeople and flag poles. Original modelling. */
import { relief } from "../../engine/pl-relief.js?v=4";
export function plazaWorld(S) {
  const T = S.THREE, root = new T.Group(); S.scene.add(root);
  const mesh = (geo, mat, x, y, z, p = root) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  const glow = [], M = (c, o) => S.mat(c, o);
  const lit = (color) => { const m = new T.MeshStandardMaterial({ color, emissive: 0xffc86a, emissiveIntensity: 0, roughness: 0.4 }); glow.push(m); return m; };
  const paint = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); return new T.CanvasTexture(c); };

  /* paving: warm stone slabs with a star in the middle */
  const floor = paint(1024, 1024, (x) => { x.fillStyle = "#c9a878"; x.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 32; i++) for (let j = 0; j < 32; j++) { x.fillStyle = `hsl(34,${34 + Math.random() * 16}%,${58 + Math.random() * 12}%)`; x.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); } x.strokeStyle = "#8a5a34"; x.lineWidth = 14; x.strokeRect(150, 150, 724, 724); x.beginPath(); for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.283, r = k % 2 ? 90 : 210; x.lineTo(512 + Math.cos(a) * r, 512 + Math.sin(a) * r); } x.closePath(); x.fillStyle = "#b06a3a"; x.fill(); });
  const g = mesh(new T.PlaneGeometry(52, 52), new T.MeshStandardMaterial({ map: floor, roughness: 0.95 }), 0, 0.02, 0); g.rotation.x = -Math.PI / 2; g.castShadow = false;

  /* the four arcaded sides */
  const stone = M(0xe3ad63, { roughness: 0.9 }), trim = M(0xf2cc88, { roughness: 0.9 }), shade = M(0x6a4426, { roughness: 1 }), iron = M(0x2a2420, { metalness: 0.5 }), leaf = M(0x3f8a46), bloom = M(0xe0343c);
  const pane = lit(0x35506a);
  for (const m of [stone, trim]) relief(T, m, { scale: 0.6, bump: 0.22, shade: 0.28 });
  { const low = new T.DirectionalLight(0xff9a4a, 0.2); low.position.set(-40, 12, 14); root.add(low, low.target); }
  const facade = (z, ry, town) => {
    const f = new T.Group(); f.rotation.y = ry; root.add(f);
    const W = 52, D = -26.5;
    mesh(new T.BoxGeometry(W, 9, 2), stone, 0, 9.2, D - 1.6, f);
    mesh(new T.BoxGeometry(W, 4.6, 0.3), shade, 0, 2.3, D - 2.6, f);
    for (let i = 0; i <= 12; i++) { const x = -W / 2 + i * (W / 12); mesh(new T.BoxGeometry(1, 3.2, 1.4), stone, x, 1.6, D, f); mesh(new T.BoxGeometry(1.3, 0.3, 1.7), trim, x, 3.2, D, f); }
    for (let i = 0; i < 12; i++) {
      const x = -W / 2 + (i + 0.5) * (W / 12), half = W / 24 - 0.5;
      mesh(new T.TorusGeometry(half, 0.34, 8, 20, Math.PI), trim, x, 3.3, D + 0.1, f);
      mesh(new T.CircleGeometry(0.42, 18), trim, x + W / 24, 4.7, D - 0.55, f);
      for (const [y, h] of [[6.6, 2], [9.8, 1.8], [12.6, 1.2]]) {
        mesh(new T.BoxGeometry(1.5, h + 0.3, 0.2), trim, x, y, D - 0.56, f); mesh(new T.BoxGeometry(1.1, h, 0.1), pane, x, y, D - 0.42, f);
        if (y < 11) { mesh(new T.BoxGeometry(2.2, 0.16, 0.8), trim, x, y - h / 2 - 0.1, D - 0.2, f); for (let k = -4; k <= 4; k++) mesh(new T.BoxGeometry(0.05, 0.6, 0.05), iron, x + k * 0.26, y - h / 2 + 0.3, D + 0.18, f); mesh(new T.BoxGeometry(2.2, 0.06, 0.06), iron, x, y - h / 2 + 0.62, D + 0.18, f);
          if ((i + y) % 3 < 1.5) for (let k = 0; k < 6; k++) { mesh(new T.SphereGeometry(0.17, 8, 6), leaf, x - 0.8 + k * 0.32, y - h / 2 + 0.16, D + 0.02, f); mesh(new T.SphereGeometry(0.09, 8, 6), bloom, x - 0.8 + k * 0.32, y - h / 2 + 0.34, D + 0.08, f); } }
      }
    }
    mesh(new T.BoxGeometry(W, 0.5, 2.6), trim, 0, 5, D - 1.1, f); mesh(new T.BoxGeometry(W, 0.6, 2.6), trim, 0, 14, D - 1.4, f);
    for (let i = 0; i <= 24; i++) { const x = -W / 2 + i * (W / 24); mesh(new T.ConeGeometry(0.3, 1.2, 6), trim, x, 14.9, D - 1.2, f); mesh(new T.SphereGeometry(0.16, 8, 6), trim, x, 15.6, D - 1.2, f); }
    if (town) {
      mesh(new T.BoxGeometry(12, 7, 2.2), stone, 0, 17.4, D - 1.5, f); for (const x of [-3.6, 0, 3.6]) { mesh(new T.TorusGeometry(1.1, 0.3, 8, 18, Math.PI), trim, x, 22, D - 1.2, f); for (const s of [-1.1, 1.1]) mesh(new T.BoxGeometry(0.5, 2, 1), stone, x + s, 21, D - 1.3, f); const bell = mesh(new T.ConeGeometry(0.6, 1, 12), M(0x8a6a2a, { metalness: 0.7, roughness: 0.35 }), x, 21.6, D - 1.2, f); bell.userData.bell = true; }
      const clock = paint(256, 256, (x) => { x.fillStyle = "#fff6dc"; x.beginPath(); x.arc(128, 128, 122, 0, 7); x.fill(); x.lineWidth = 10; x.strokeStyle = "#7a4a1a"; x.stroke(); x.fillStyle = "#3a2010"; x.font = "700 30px Georgia"; x.textAlign = "center"; x.textBaseline = "middle"; ["XII", "III", "VI", "IX"].forEach((n, i) => x.fillText(n, 128 + Math.sin((i * Math.PI) / 2) * 90, 128 - Math.cos((i * Math.PI) / 2) * 90)); x.lineWidth = 9; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 60); x.moveTo(128, 128); x.lineTo(176, 140); x.stroke(); });
      mesh(new T.CircleGeometry(1.9, 32), new T.MeshBasicMaterial({ map: clock }), 0, 17.6, D - 0.35, f);
    }
  };
  facade(0, 0, true); facade(0, Math.PI / 2); facade(0, -Math.PI / 2); facade(0, Math.PI);

  /* café tables with parasols, lamps and planters around the edge */
  const cloth = [0xe0443c, 0xf2b02a, 0x2a8ab0, 0x3f8a46];
  for (const [i, [x, z]] of [[-19, -16], [-19, -8], [19, -14], [19, 12], [-19, 14], [14, 19], [-12, 20], [20, -2]].entries()) {
    mesh(new T.CylinderGeometry(0.9, 0.9, 0.1, 18), M(0xf4ead8), x, 1.05, z); mesh(new T.CylinderGeometry(0.08, 0.2, 2.9, 8), iron, x, 1.45, z);
    mesh(new T.ConeGeometry(2, 0.8, 10), M(cloth[i % 4]), x, 3.1, z);
    for (const s of [-1.4, 1.4]) { mesh(new T.BoxGeometry(0.7, 0.1, 0.7), M(0x8a5a30), x + s, 0.65, z); mesh(new T.BoxGeometry(0.1, 0.9, 0.7), M(0x8a5a30), x + s * 1.24, 1.1, z); mesh(new T.BoxGeometry(0.5, 0.6, 0.5), M(0x5a3a20), x + s, 0.3, z); }
    mesh(new T.CylinderGeometry(0.14, 0.11, 0.3, 10), M(0xffffff), x + 0.3, 1.25, z + 0.2);
  }
  const lampGlass = new T.MeshBasicMaterial({ color: 0xfff0b0 }), pools = [];
  for (const [x, z] of [[-15, -15], [15, -15], [-15, 15], [15, 15], [0, -18], [0, 18]]) { mesh(new T.CylinderGeometry(0.12, 0.2, 4.6, 8), iron, x, 2.3, z); mesh(new T.SphereGeometry(0.4, 14, 10), lampGlass, x, 4.8, z); mesh(new T.ConeGeometry(0.55, 0.4, 8), iron, x, 5.25, z); const pool = mesh(new T.CircleGeometry(3.4, 24), new T.MeshBasicMaterial({ color: 0xffc86a, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }), x, 0.06, z); pool.rotation.x = -Math.PI / 2; pools.push(pool); }
  for (const [x, z] of [[-7, -19], [7, -19], [-19, 3], [19, 6]]) { mesh(new T.CylinderGeometry(0.9, 0.7, 1, 14), M(0xb8683a), x, 0.5, z); mesh(new T.IcosahedronGeometry(1.1, 1), leaf, x, 1.7, z); for (let k = 0; k < 10; k++) mesh(new T.SphereGeometry(0.16, 8, 6), bloom, x + Math.sin(k * 2.4) * 0.9, 1.6 + (k % 3) * 0.35, z + Math.cos(k * 2.4) * 0.9); }

  /* pigeons that hop about */
  const birds = Array.from({ length: 16 }, (_, i) => { const b = new T.Group(); b.position.set(Math.sin(i * 3.7) * 9 + (i % 3), 0, Math.cos(i * 2.3) * 9); root.add(b); const body = mesh(new T.SphereGeometry(0.22, 10, 8), M(i % 4 ? 0x8a8a9a : 0xd8d0c8), 0, 0.28, 0, b); body.scale.z = 1.5; const head = mesh(new T.SphereGeometry(0.11, 8, 6), M(0x4a5a70), 0, 0.52, 0.26, b); head.userData.keep = true; mesh(new T.ConeGeometry(0.04, 0.12, 6), M(0xe0a040), 0, 0.5, 0.4, b).rotation.x = Math.PI / 2; const wings = [-1, 1].map((q) => { const w = new T.Group(), tip = new T.Group(); w.position.set(q * 0.16, 0.34, 0); b.add(w); w.add(tip); tip.position.x = q * 0.24; mesh(new T.BoxGeometry(0.24, 0.04, 0.34), M(0x6a6a7c), q * 0.12, 0, 0, w); mesh(new T.BoxGeometry(0.22, 0.03, 0.22), M(0x50505e), q * 0.11, 0, -0.04, tip); return { w, tip, q }; }); b.userData = { head, wings, ph: i * 1.3, home: b.position.clone() }; return b; });

  /* a townsperson: legs that swing, arms that wave, a face */
  function person({ skin, top, legs, hair, h = 1, hat, female, twin }) {
    const whole = new T.Group();
    const one = (dx) => {
      const p = new T.Group(); p.position.x = dx; whole.add(p); const s = M(skin), tp = M(top), lg = M(legs), hr = M(hair);
      const leg = [-0.22, 0.22].map((x) => { const l = new T.Group(); l.position.set(x, 1, 0); p.add(l); mesh(new T.CylinderGeometry(0.17, 0.14, 1, 10), lg, 0, -0.5, 0, l); mesh(new T.BoxGeometry(0.28, 0.16, 0.45), iron, 0, -0.96, 0.1, l); return l; });
      mesh(new T.CylinderGeometry(female ? 0.34 : 0.42, female ? 0.6 : 0.36, 1.05, 16), tp, 0, 1.52, 0, p); mesh(new T.SphereGeometry(0.36, 16, 10), tp, 0, 2.02, 0, p).scale.y = 0.5;
      const arm = [-1, 1].map((k) => { const a = new T.Group(); a.position.set(k * 0.46, 1.98, 0); a.rotation.z = k * 0.18; p.add(a); mesh(new T.CylinderGeometry(0.12, 0.09, 0.85, 8), tp, 0, -0.4, 0, a); mesh(new T.SphereGeometry(0.11, 10, 8), s, 0, -0.88, 0, a); return a; });
      const head = new T.Group(); head.position.y = 2.55; p.add(head); mesh(new T.SphereGeometry(0.42, 22, 16), s, 0, 0, 0, head);
      for (const x of [-0.15, 0.15]) { mesh(new T.SphereGeometry(0.07, 10, 8), M(0xffffff), x, 0.05, 0.37, head); mesh(new T.SphereGeometry(0.04, 8, 6), M(0x1a1420), x, 0.05, 0.43, head); }
      const mouth = mesh(new T.TorusGeometry(0.11, 0.025, 6, 14, Math.PI), M(0x8a2a2a), 0, -0.14, 0.39, head); mouth.rotation.z = Math.PI;
      mesh(new T.SphereGeometry(0.46, 20, 14, 0, 6.283, 0, 1.35), hr, 0, 0.03, -0.04, head).rotation.x = -0.28;
      if (female) { mesh(new T.SphereGeometry(0.3, 14, 10), hr, 0, -0.15, -0.3, head).scale.set(1.3, 1.5, 0.8); }
      if (hat) { mesh(new T.CylinderGeometry(0.58, 0.58, 0.07, 20), M(0x3a2a20), 0, 0.3, 0, head); mesh(new T.CylinderGeometry(0.3, 0.36, 0.34, 18), M(0x3a2a20), 0, 0.48, 0, head); }
      return { leg, arm, head };
    };
    const parts = twin ? [one(-0.65), one(0.65)] : [one(0)];
    whole.scale.setScalar(h); whole.userData.parts = parts; whole.userData.pose = (t, walk, wave) => parts.forEach((q, i) => { const s = walk ? Math.sin(t * 9) * 0.6 : 0; q.leg[0].rotation.x = s; q.leg[1].rotation.x = -s; q.arm[0].rotation.x = -s * 0.8; q.arm[1].rotation.x = wave ? 0 : s * 0.8; q.arm[1].rotation.z = wave ? 2.5 + Math.sin(t * 8) * 0.3 : 0.18; q.head.rotation.z = Math.sin(t * 1.3 + i) * 0.05; });
    return whole;
  }

  /* flag poles for the travellers' countries */
  const FLAG = { mx: (x) => { x.fillStyle = "#0a7a4a"; x.fillRect(0, 0, 80, 120); x.fillStyle = "#fff"; x.fillRect(80, 0, 80, 120); x.fillStyle = "#c8202a"; x.fillRect(160, 0, 80, 120); x.fillStyle = "#8a5a2a"; x.beginPath(); x.arc(120, 60, 20, 0, 7); x.fill(); },
    ar: (x) => { x.fillStyle = "#7ac0f0"; x.fillRect(0, 0, 240, 120); x.fillStyle = "#fff"; x.fillRect(0, 40, 240, 40); x.fillStyle = "#f0b820"; x.beginPath(); x.arc(120, 60, 16, 0, 7); x.fill(); },
    pe: (x) => { x.fillStyle = "#d8202a"; x.fillRect(0, 0, 240, 120); x.fillStyle = "#fff"; x.fillRect(80, 0, 80, 120); },
    co: (x) => { x.fillStyle = "#f8d020"; x.fillRect(0, 0, 240, 60); x.fillStyle = "#14409a"; x.fillRect(0, 60, 240, 30); x.fillStyle = "#c8202a"; x.fillRect(0, 90, 240, 30); } };
  const flags = {};
  [["mx", -8, 4], ["ar", 8, -2], ["pe", 4, 11], ["co", -5, -12]].forEach(([id, x, z]) => { const f = new T.Group(); f.position.set(x, 0, z); root.add(f); mesh(new T.CylinderGeometry(0.09, 0.12, 5, 8), trim, 0, 2.5, 0, f); mesh(new T.CylinderGeometry(0.6, 0.7, 0.3, 14), stone, 0, 0.15, 0, f); const cloth = mesh(new T.PlaneGeometry(2.6, 1.3, 10, 1), new T.MeshBasicMaterial({ map: paint(240, 120, (c) => FLAG[id](c)), side: T.DoubleSide }), 1.35, 4.3, 0, f); flags[id] = { g: f, cloth, base: cloth.geometry.attributes.position.array.slice() }; f.visible = false; });

  const setEvening = (k) => { glow.forEach((m) => (m.emissiveIntensity = k * 0.85)); pools.forEach((p) => (p.material.opacity = k * 0.22)); lampGlass.color.set(k > 0.3 ? 0xfff0b0 : 0xcfc4a0); };
  const tick = (t, dt) => {
    for (const b of birds) { const u = b.userData; u.head.position.z = 0.26 + Math.max(0, Math.sin(t * 5 + u.ph)) * 0.09; b.position.x = u.home.x + Math.sin(t * 0.3 + u.ph) * 1.6; b.position.z = u.home.z + Math.cos(t * 0.23 + u.ph) * 1.6; b.rotation.y = Math.atan2(Math.cos(t * 0.3 + u.ph), -Math.sin(t * 0.23 + u.ph));
      /* now and then a short fluttering hop; folded the rest of the time */
      const hop = Math.max(0, Math.sin(t * 0.7 + u.ph * 2) - 0.75) * 4; b.position.y = hop * 0.5;
      for (const { w, tip, q } of u.wings) { w.rotation.z = q * (hop ? Math.sin(t * 18) * 0.9 : -0.9); tip.rotation.z = q * (hop ? Math.sin(t * 18 - 1.1) * 0.7 : -0.25); } }
    for (const f of Object.values(flags)) { if (!f.g.visible) continue; const p = f.cloth.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.array[i * 3 + 2] = Math.sin(t * 5 + f.base[i * 3] * 2.4) * 0.16 * (f.base[i * 3] + 1.3); p.needsUpdate = true; }
  };
  return { root, person, flags, setEvening, tick };
}
