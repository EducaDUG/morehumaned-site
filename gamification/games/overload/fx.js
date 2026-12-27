/* What is switched on must be seen at a glance (standards 3n): dark rooms without light, and every appliance doing its thing:
   steam from the kettle, heat from heater and oven, a flickering TV, bubbles, music notes, cold air. */
export function createFX(THREE, scene, { W, H, D, POS }) {
  const tex = (draw) => { const c = document.createElement("canvas"); c.width = c.height = 128; draw(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
  const soft = (rgb) => tex((g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, `rgba(${rgb},1)`); r.addColorStop(0.55, `rgba(${rgb},.65)`); r.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const glyph = (ch, color) => tex((g) => { g.font = "900 100px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 12; g.strokeStyle = "#1a1030"; g.strokeText(ch, 64, 70); g.fillStyle = color; g.fillText(ch, 64, 70); });
  const T = { steam: soft("235,245,255"), heat: soft("255,120,30"), gold: soft("255,205,90"), blue: soft("90,200,255"), note: glyph("\u266B", "#ffd23f"), bubble: tex((g) => { g.strokeStyle = "#dff6ff"; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.stroke(); g.fillStyle = "rgba(150,220,255,.45)"; g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(46, 46, 11, 0, 7); g.fill(); }) };
  const sprite = (t, o = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending })); s.renderOrder = 5; s.visible = false; scene.add(s); return s; };
  /* per room: a night shade when there is no light, and a warm pool of light when there is */
  const shade = [], halo = [];
  POS.forEach(([x, y]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.08, H - 0.06), new THREE.MeshBasicMaterial({ color: 0x02040f, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.position.set(x, y + H / 2, D / 2 + 0.02); m.renderOrder = 3; scene.add(m); shade.push(m);
    const h = sprite(T.gold, { add: true }); h.position.set(x, y + H - 0.8, D / 2 + 0.1); halo.push(h); });
  /* kind: texture, how many, where (share of the appliance height, sideways), how high it rises, size, glow behind */
  const KIND = { kettle: { t: T.steam, n: 9, at: 1, dx: 0.12, rise: 1.5, size: 0.85, speed: 0.8 }, oven: { t: T.steam, n: 5, at: 1.05, rise: 1.0, size: 0.42, speed: 0.45, glow: T.heat }, heater: { t: T.heat, n: 8, at: 0.75, rise: 1.2, size: 0.34, speed: 0.6, glow: T.heat, wide: 0.6 },
    tv: { glow: T.blue, flicker: true }, dryer: { t: T.steam, n: 5, at: 1.15, rise: 0.8, size: 0.4, speed: 0.5, glow: T.heat }, washer: { t: T.bubble, n: 9, at: 0.5, rise: 1.0, size: 0.24, speed: 0.55, wide: 0.9 }, console: { t: T.note, n: 4, at: 1, rise: 1.3, size: 0.42, speed: 0.35, wide: 0.8 }, fridge: { t: T.blue, n: 6, at: 0.6, rise: -0.6, size: 0.4, speed: 0.4, wide: 0.9 }, rail: { t: T.heat, n: 4, at: 0.9, rise: 0.7, size: 0.26, speed: 0.4, glow: T.heat } };
  const parts = new Map(), v = new THREE.Vector3();
  const make = (a) => { const K = KIND[a.k]; if (!K) return null; const p = { K, bits: [...Array(K.n || 0)].map(() => sprite(K.t, { add: K.t === T.heat })), glow: K.glow ? sprite(K.glow, { add: true }) : null }; parts.set(a, p); return p; };
  return function update(ROOMS, circ, t) {
    const s = t / 1000;
    ROOMS.forEach((R, ri) => { const c = circ[R.c], lamp = R.items.find((a) => a.k === "light");
      /* in levels where lights are not part of the sum, the family leaves them on: a power cut still turns everything black */
      const lit = lamp && lamp.use ? lamp.powered : !c.tripped, goal = lit ? 0 : 0.8; shade[ri].material.opacity += (goal - shade[ri].material.opacity) * 0.25;
      halo[ri].visible = lit; halo[ri].scale.set(2.8, 2.2, 1); halo[ri].material.opacity = 0.42;
      R.items.forEach((a) => { const p = parts.get(a) || make(a); if (!p) return; const on = a.powered, K = p.K; if (on) a.art.group.getWorldPosition(v);
        p.bits.forEach((b, i) => { b.visible = on; if (!on) return; const u = (s * K.speed + i / p.bits.length) % 1; b.position.set(v.x + (K.dx || 0) + Math.sin(u * 6 + i * 2.1) * 0.12 + (((i * 0.37) % 1) - 0.5) * (K.wide || 0.2), v.y + a.art.h * K.at + u * K.rise, v.z + 0.55); const size = K.size * (0.55 + u * 0.8); b.scale.set(size, size, 1); b.material.opacity = Math.min(1, u * 6) * (1 - u * u) * 1.25; });
        if (p.glow) { p.glow.visible = on; if (on) { p.glow.position.set(v.x, v.y + a.art.h * 0.55, v.z + 0.5); const k = K.flicker ? 1.5 + Math.sin(s * 23) * 0.12 + Math.sin(s * 7) * 0.1 : 1.45 + Math.sin(s * 5) * 0.12; p.glow.scale.set(k, k, 1); p.glow.material.opacity = K.flicker ? 0.6 + Math.sin(s * 17) * 0.2 : 0.55; } } }); });
  };
}
