/* Pilot school (standards 3v): one real thing, one short line, one voice, then the next. */
import { story3d } from "../../engine/pl-story3d.js?v=1";
import { kit, plane, jet, gull, cumulus, storm, lens, island, runway, pine } from "./world.js?v=3";

export function skyStory(G, THREE, done) {
  const make = (fn) => (k) => { const K = kit(THREE, (h) => k.lin(h)), group = new THREE.Group(); const tick = fn(K, group); return { group, tick: tick || (() => {}) }; };
  const flyer = (K, group, x = 0, y = 0, z = 0, s = 1) => { const p = plane(K); p.g.position.set(x, y, z); p.g.rotation.y = -0.5; p.g.scale.setScalar(s); group.add(p.g); return p; };
  const sets = {
    bumps: make((K, g) => { const c = cumulus(K, { r: 6 }); c.position.set(0, 2.5, -3); g.add(c); const p = flyer(K, g, 0, -1.5, 1); return (t) => { p.g.position.y = -1.5 + Math.sin(t * 7) * 0.18; p.g.rotation.x = Math.sin(t * 5) * 0.07; p.prop.rotation.x = t * 30; }; }),
    storm: make((K, g) => { const s = storm(K, { r: 4.5, base: -1, rainTo: -9, still: true }); s.scale.setScalar(0.6); s.position.y = -1; g.add(s); const p = flyer(K, g, -6, -2, 4, 0.55); return (t) => { s.userData.tick(t); p.prop.rotation.x = t * 30; p.g.position.x = -6 + Math.sin(t * 0.6) * 0.6; }; }),
    wave: make((K, g) => { const m = island(K, { r: 6, high: 7, snow: 5.5, seed: 4 }); m.position.set(-6, -5, 0); g.add(m); const l = lens(K); l.position.set(3, 2.5, 0); l.scale.setScalar(0.8); g.add(l); return (t) => l.userData.tick(t); }),
    jet: make((K, g) => { const j = jet(K); j.position.set(3, 1, 0); j.scale.setScalar(0.7); g.add(j); const puffs = []; for (let i = 0; i < 40; i++) puffs.push(K.sprite(0xdfe8ff, 0.7, g)); return (t) => puffs.forEach((s, i) => { const k = ((t * 0.5 + i / 40) % 1), side = i % 2 ? 1 : -1, a = k * 14 + i; s.position.set(1 - k * 11, 1 + Math.sin(a * side) * k * 1.6, side * 2.6 + Math.cos(a * side) * k * 1.6); s.scale.setScalar(0.5 + k * 1.6); s.material.opacity = 0.8 * (1 - k); }); }),
    birds: make((K, g) => { const list = [0, 1, 2, 3, 4].map((i) => { const b = gull(K); b.position.set((i % 3) * 1.6 - 1.6, (i % 2) * 1.1 - 0.4, i * 0.5 - 1); b.scale.setScalar(1.4); b.rotation.y = 0.6; g.add(b); return b; }); return (t) => list.forEach((b, i) => { b.userData.flap(t * 9 + i); b.position.y = (i % 2) * 1.1 - 0.4 + Math.sin(t * 2 + i) * 0.2; }); }),
    runway: make((K, g) => { const land = island(K, { r: 9, flat: 0.6, stretch: 1.5, seed: 2 }); g.add(land); const r = runway(K); g.add(r); for (let i = 0; i < 9; i++) pine(K, g, -10 + i * 2.4, 0.6, 5, 0.8); const p = flyer(K, g, -10, 5, 0, 0.9); p.g.rotation.y = 0; return (t) => { const k = (t * 0.22) % 1; p.g.position.set(-14 + k * 22, Math.max(1.7, 7 - k * 9), 0); p.prop.rotation.x = t * 30; }; }),
  };
  const S = (set, at, r, dir, en, es) => ({ set, at, r, dir, en, es });
  const steps = [
    S("bumps", [0, 0, 0], 6, [0.1, 0.1, 1], ["Puffy clouds give small bumps", "Safe: wings are built to bend"], ["Las nubes blancas dan baches suaves", "Sin peligro: las alas se doblan"]),
    S("storm", [0, 0, 0], 9, [0.05, 0.1, 1], ["Never fly into a storm", "Real pilots keep over 30 km away"], ["Nunca entres en una tormenta", "Los pilotos se alejan más de 30 km"]),
    S("wave", [-1, -0.5, 0], 9, [0.05, 0.15, 1], ["Wind over mountains makes wild waves", "Lens-shaped clouds give them away"], ["El viento sobre montañas hace olas", "Las nubes en forma de lente avisan"]),
    S("jet", [-1.5, 1, 0], 8, [0.35, 0.25, 1], ["Big jets leave spinning air", "Never follow close below one"], ["Los aviones grandes dejan remolinos", "No vueles cerca y por debajo"]),
    S("birds", [0, 0, 0], 3.6, [0.15, 0.1, 1], ["Birds can wreck an engine", "Fly round the flock"], ["Las aves pueden romper el motor", "Rodea la bandada"]),
    S("runway", [0, 1.5, 0], 12, [-0.15, 0.45, 1], ["In trouble? Land on a runway", "Line up, then go gently down"], ["¿Problemas? Aterriza en una pista", "Alinéate y baja con suavidad"]),
    S("runway", [-2, 2.5, 0], 9, [-0.3, 0.3, 1], ["Drag your finger to fly", "Left and right, up and down"], ["Arrastra el dedo para volar", "Izquierda, derecha, arriba y abajo"]),
  ];
  return story3d(G, { THREE, id: "sky-courier", sets, steps, done, bg: 0x2f6fb8 });
}
