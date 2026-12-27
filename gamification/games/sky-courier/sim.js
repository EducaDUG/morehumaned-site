/* Sky Courier rules (pure). Vectors: ground velocity = the plane's velocity through the air + the wind.
   A dropped parcel falls for t = sqrt(2h/g) and keeps the plane's ground velocity, so it lands ahead of where you let go.
   Units: map units (u), 1 u = 5 m. Seconds. Angles in radians, 0 = east, +y = north.
   Weather: fair-weather cloud bumps are harmless; storms, mountain waves and jet wake strain the plane.
   Trouble (birds, strain, empty tank) never stalls the plane: there is time to reach a runway, or it crashes. */
export const AIR = 8, GRAV = 6, LOW = 6, HIGH = 14, RADIUS = 4.2, MINALT = 3, MAXALT = 34, CLIMB = 6.5, METRE = 5;
export const RWY_HALF = 11, RWY_WIDE = 4;
export const RUNWAYS = [{ x: 0, y: 0, a: 0 }, { x: 54, y: 8, a: Math.PI / 2 }, { x: -52, y: -8, a: Math.PI / 2 }, { x: 4, y: 52, a: 0 }, { x: -2, y: -52, a: 0 }];
export const RADIUS_OF = { storm: 9, wave: 8, thermal: 6 };

/* storms [x,y]; waves [mountain x, y] (the rough air is downwind); thermals [x,y]; birds [x,y]; jet = an airliner crossing */
export const LEVELS = [
  { wind: [0, 0], towns: [[34, 0]], fuel: 55, aim: true, path: true, thermals: [[17, 1]] },
  { wind: [0, 0], towns: [[28, 14], [46, -16]], fuel: 80, aim: true, path: true, thermals: [[14, 7]], birds: [[36, -2]] },
  { wind: [0, 3], towns: [[40, 0], [10, 28]], fuel: 85, aim: true, path: true, thermals: [[-14, 14]], storms: [[22, 14]], birds: [[30, -16]] },
  { wind: [-3, 2], towns: [[34, 18], [-24, 24]], fuel: 95, aim: true, waves: [[24, -2]], storms: [[2, 30]], birds: [[14, 12]] },
  { wind: [2, -4], towns: [[-30, 8], [16, -34], [40, 12]], fuel: 120, storms: [[8, -14]], jet: true, birds: [[-18, -10]] },
  { wind: [-4, -2], towns: [[38, -20], [-6, -36], [-38, 6]], fuel: 130, storms: [[16, -30]], waves: [[-14, 6]], jet: true, birds: [[20, -6]] },
  { wind: [3, 3], towns: [[40, 30], [-36, 26], [-20, -34], [34, -28]], fuel: 170, shift: 14, storms: [[4, 22], [8, -30]], jet: true, birds: [[-20, 2], [30, 2]] },
  { wind: [5, -2], towns: [[-40, -24], [30, 34], [42, -30], [-34, 30]], fuel: 180, shift: 11, storms: [[0, 24], [20, -20]], waves: [[-24, -4]], jet: true, birds: [[-8, -18], [18, 16]] },
];
export const fallTime = (alt) => Math.sqrt((2 * alt) / GRAV);
export const windAt = (L, t) => { if (!L.shift) return L.wind; const a = Math.floor(t / L.shift) % 2 ? Math.PI / 2 : 0, [x, y] = L.wind; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
export function newFlight(L) {
  return { x: -7, y: 0, hd: 0, alt: HIGH, fuel: L.fuel, t: 0, towns: L.towns.map(([x, y]) => ({ x, y, done: false })), parcels: [], drops: 0, landings: 0, emergencies: 0, stress: 0, emg: null, roll: null, crashed: false, done: false, inside: {}, bumps: 0, off: null,
    birds: (L.birds || []).map(([x, y], i) => ({ x, y, cx: x, cy: y, z: 12 + (i % 3) * 4, ph: i * 2, gone: 0 })), jet: L.jet ? { x: -70, y: 6, z: 17, v: 15, wake: [] } : null };
}
export const air = (s) => (s.emg ? AIR * 0.85 : AIR);
export const ground = (L, s) => { const w = windAt(L, s.t), v = air(s); return [Math.cos(s.hd) * v + w[0], Math.sin(s.hd) * v + w[1]]; };
export function landing(L, s) { const [vx, vy] = ground(L, s), t = fallTime(s.alt); return { x: s.x + vx * t, y: s.y + vy * t }; }
export function drop(L, s) { if (s.done || s.crashed || s.roll || s.parcels.length) return false; const [vx, vy] = ground(L, s); s.parcels.push({ x: s.x, y: s.y, z: s.alt, vx, vy, vz: 0 }); s.drops++; return true; }

/* where the plane is compared with a runway: along its centre line, off to the side, and how square it is */
export function frame(r, s) {
  const c = Math.cos(r.a), n = Math.sin(r.a), dx = s.x - r.x, dy = s.y - r.y, along = dx * c + dy * n, side = -dx * n + dy * c, dir = Math.cos(s.hd - r.a) >= 0 ? 1 : -1;
  return { along, side, dir, off: Math.acos(Math.min(1, Math.abs(Math.cos(s.hd - r.a)))), over: Math.abs(along) < RWY_HALF && Math.abs(side) < RWY_WIDE };
}
export function nearest(s) { let best = null, d = 1e9; for (const r of RUNWAYS) { const q = Math.hypot(r.x - s.x, r.y - s.y); if (q < d) { d = q; best = r; } } return { r: best, d }; }
/* the rough air right here: "light" is safe; "storm", "wave" and "wake" are the ones to avoid */
export function hazard(L, s) {
  for (const [x, y] of L.storms || []) if (Math.hypot(s.x - x, s.y - y) < RADIUS_OF.storm) return "storm";
  const w = windAt(L, s.t), wl = Math.hypot(...w) || 1;
  for (const [x, y] of L.waves || []) { const lx = x + (w[0] / wl) * 9, ly = y + (w[1] / wl) * 9; if (s.alt < 26 && Math.hypot(s.x - lx, s.y - ly) < RADIUS_OF.wave) return "wave"; }
  if (s.jet && s.jet.wake.some((p) => Math.hypot(s.x - p.x, s.y - p.y) < 2.6 && s.alt < s.jet.z + 1.5 && s.alt > s.jet.z - 5)) return "wake";
  for (const [x, y] of L.thermals || []) if (s.alt < 24 && Math.hypot(s.x - x, s.y - y) < RADIUS_OF.thermal) return "light";
  return null;
}
function emergency(s, why, ev) { if (s.emg || s.crashed) return; s.emg = { why, left: (nearest(s).d / (AIR * 0.85)) * 1.8 + 24 }; s.emergencies++; ev.push("mayday"); }

export function step(L, s, turn, climb, dt) {
  const ev = []; if (s.done || s.crashed) return ev; s.t += dt;
  if (s.roll) { /* on the runway: slow down, then take off again */
    const q = s.roll; q.t += dt; const v = AIR * Math.max(0.12, 1 - q.t / 1.6); s.x += Math.cos(s.hd) * v * dt; s.y += Math.sin(s.hd) * v * dt; s.alt = 0;
    if (q.t > 2.6) { s.roll = null; s.alt = 0.6; s.off = 3; ev.push("takeoff"); }
    return ev;
  }
  if (s.off > 0) { s.off -= dt; climb = 1; turn = 0; }
  const hz = s.off > 0 ? null : hazard(L, s), was = s.hz; s.hz = hz; if (hz && hz !== was) ev.push("in-" + hz);
  s.hd += turn * 1.6 * dt;
  let vz = climb * CLIMB;
  if (s.emg) { vz = Math.min(vz, s.emg.why === "fuel" ? 0 : CLIMB * 0.25) - (s.emg.why === "fuel" ? 0.45 : 0.25); s.emg.left -= dt; if (s.emg.left <= 0) vz = -9; }
  if (hz === "light") { vz += Math.sin(s.t * 9) * 2.2; s.hd += Math.sin(s.t * 5) * 0.08 * dt; }
  if (hz === "storm" || hz === "wave" || hz === "wake") { vz += Math.sin(s.t * 7) * 6 + Math.sin(s.t * 3.1) * 5 - 1; s.hd += Math.sin(s.t * 4.3) * (hz === "wake" ? 1.6 : 0.7) * dt; s.stress += dt / (hz === "wake" ? 2.5 : 4.5); if (s.stress >= 1) { s.stress = 1; emergency(s, "frame", ev); } }
  else s.stress = Math.max(0, s.stress - dt * 0.06);
  s.alt = Math.min(MAXALT, s.alt + vz * dt);

  const [vx, vy] = ground(L, s); s.x += vx * dt; s.y += vy * dt;
  /* over a runway, lined up: the plane may go all the way down; a gentle pull keeps a young pilot on the centre line */
  const near = nearest(s), f = frame(near.r, s), lined = f.off < 0.75;
  s.final = lined && Math.abs(f.side) < 9 && Math.abs(f.along) < 30 && (s.emg || s.alt < 9) ? near.r : null;
  if (s.final && f.along * f.dir < RWY_HALF) { const want = (f.dir > 0 ? near.r.a : near.r.a + Math.PI) - f.dir * Math.max(-0.5, Math.min(0.5, f.side * 0.12)); const d = Math.atan2(Math.sin(want - s.hd), Math.cos(want - s.hd)); if (!turn) s.hd += d * Math.min(1, dt * 1.2); }
  if (f.over && lined && s.alt < 1.6 && !(s.off > 0)) {
    const sos = s.emg ? s.emg.why : null; s.alt = 0; s.hd = f.dir > 0 ? near.r.a : near.r.a + Math.PI; s.x = near.r.x + Math.cos(near.r.a) * f.along; s.y = near.r.y + Math.sin(near.r.a) * f.along;
    s.roll = { t: 0 }; s.fuel = Math.max(s.fuel, L.fuel * 0.8); s.stress = 0; s.emg = null; s.landings++; ev.push(sos ? "saved" : "landed"); return ev;
  }
  if (s.emg) { if (s.alt <= 0) { s.alt = 0; s.crashed = true; ev.push("crash"); return ev; } }
  else if (s.off > 0) s.alt = Math.max(s.alt, 0.6);
  else { const floor = f.over && lined ? 0 : s.final ? 1.4 : MINALT; if (s.alt < floor) s.alt = Math.min(floor, s.alt + CLIMB * 1.4 * dt); }

  s.fuel -= dt * (1 + Math.max(0, climb) * 0.5); if (s.fuel <= 0) { s.fuel = 0; emergency(s, "fuel", ev); }
  if (Math.hypot(s.x, s.y) > 66) { const want = Math.atan2(-s.y, -s.x), d = Math.atan2(Math.sin(want - s.hd), Math.cos(want - s.hd)); s.hd += Math.sign(d) * Math.min(Math.abs(d), dt * 2.2); }

  for (const b of s.birds) {
    b.ph += dt * 0.5; b.x = b.cx + Math.cos(b.ph) * 5; b.y = b.cy + Math.sin(b.ph) * 5; if (b.gone > 0) { b.gone -= dt; continue; }
    if (!s.emg && !(s.off > 0) && Math.hypot(b.x - s.x, b.y - s.y) < 2.4 && Math.abs(b.z - s.alt) < 2) { b.gone = 30; ev.push("birds"); emergency(s, "birds", ev); }
  }
  const j = s.jet; if (j) { j.x += j.v * dt; if (j.x > 130) { j.x = -110; j.y = Math.max(-30, Math.min(30, s.y + 14)); j.wake = []; } j.wake.forEach((p) => (p.age += dt)); j.wake = j.wake.filter((p) => p.age < 4); if (!j.wake.length || j.x - j.wake[j.wake.length - 1].x > 2.5) j.wake.push({ x: j.x - 5, y: j.y, age: 0 }); }

  for (let i = s.parcels.length - 1; i >= 0; i--) {
    const p = s.parcels[i]; p.vz -= GRAV * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.z <= 0) {
      s.parcels.splice(i, 1); s.hit = { x: p.x, y: p.y }; const t = s.towns.find((t) => !t.done && Math.hypot(t.x - p.x, t.y - p.y) < RADIUS);
      if (t) { t.done = true; ev.push("hit"); } else { const n = s.towns.filter((t) => !t.done).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; s.miss = { dx: p.x - n.x, dy: p.y - n.y }; ev.push("miss"); }
      if (s.towns.every((t) => t.done)) { s.done = true; ev.push("win"); }
    }
  }
  return ev;
}
export const stars = (L, s) => (s.emergencies ? 1 : s.drops <= L.towns.length ? 3 : s.drops <= L.towns.length + 2 ? 2 : 1);
/* test pilot: aim the ground track at the drop spot, climb over trouble, release when the predicted landing is on target */
export function autoFly(L) {
  const s = newFlight(L); let guard = 0;
  while (!s.done && !s.crashed && guard++ < 60000) {
    const t = s.emg || s.fuel < 25 ? null : s.towns.find((t) => !t.done), w = windAt(L, s.t); let aim = t, climb;
    if (!t) { const r = nearest(s).r, f = frame(r, s); aim = { x: r.x - Math.cos(r.a) * f.dir * (Math.abs(f.side) > 3 ? 16 : -RWY_HALF), y: r.y - Math.sin(r.a) * f.dir * (Math.abs(f.side) > 3 ? 16 : -RWY_HALF) }; climb = s.final ? -1 : (9 - s.alt) / 3; }
    else climb = (HIGH - s.alt) / 3;
    const want = Math.atan2(aim.y - s.y, aim.x - s.x), cross = -Math.sin(want) * w[0] + Math.cos(want) * w[1], tgt = want - Math.asin(Math.max(-0.95, Math.min(0.95, cross / AIR)));
    let d = Math.atan2(Math.sin(tgt - s.hd), Math.cos(tgt - s.hd));
    if (t) { const lp = landing(L, s); if (Math.hypot(lp.x - t.x, lp.y - t.y) < RADIUS * 0.6) drop(L, s); if (Math.hypot(t.x - s.x, t.y - s.y) < 9 && Math.abs(d) > 1.2) d = 0; }
    step(L, s, Math.max(-1, Math.min(1, d * 4)), Math.max(-1, Math.min(1, climb)), 1 / 30);
  }
  return s;
}
