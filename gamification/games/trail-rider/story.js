/* Two kinds of energy, shown one at a time (standards 3v). */
import { story3d } from "../../engine/pl-story3d.js?v=1";
import { kit, island } from "../sky-courier/world.js?v=2";
import { motorbike } from "./world.js?v=2";

export function energyStory(G, THREE, done) {
  const hill = (x) => 3.2 * Math.exp(-((x + 5) ** 2) / 16) - 2.5; /* a hill on the left, valley on the right */
  const set = (mode) => (k) => {
    const K = kit(THREE, (h) => k.lin(h)), group = new THREE.Group();
    const pts = []; for (let x = -11; x <= 11; x += 1) pts.push([x, hill(x), 0]); group.add(k.tube(pts, 0.28, 0x565a62));
    for (let x = -11; x <= 11; x += 0.5) group.add(k.box(0.52, hill(x) + 6, 1.4, x % 1 ? 0x6e8a4a : 0x769650, x, (hill(x) - 6) / 2 - 0.25, -1));
    const b = motorbike(K); b.g.scale.setScalar(1.1); b.g.rotation.y = -Math.PI / 2; group.add(b.g);
    const bar = (x, color, text) => { const g = new THREE.Group(); g.position.set(x, 3.2, 0); const fill = k.box(0.9, 1, 0.5, color, 0, 0.5, 0), frame = k.box(1.05, 3.1, 0.3, 0x1a1a2e, 0, 1.5, -0.3), l = k.label(text, 0.5); l.position.set(0, -0.5, 0.4); g.add(frame, fill, l); group.add(g); return (f) => { fill.scale.y = Math.max(0.03, f) * 3; fill.position.y = (Math.max(0.03, f) * 3) / 2; }; };
    const move = bar(2.2, 0x3fd0ff, k.es ? "Movimiento" : "Moving"), up = bar(-2.2, 0xffd23f, k.es ? "Altura" : "Height");
    return { group, tick: (t) => {
      let x, v; if (mode === "flat") { const u = (t * 0.28) % 1; x = 1 + u * 8; v = u; } else if (mode === "climb") { const u = (t * 0.25) % 1; x = 3 - u * 8; v = 0.55 * (1 - u * 0.8); } else { const u = (t * 0.33) % 1; x = -5 + u * u * 11; v = Math.min(1, u * 1.5); }
      const y = hill(x); b.g.position.set(x, y + 0.2, 0); b.g.rotation.z = Math.atan((hill(x + 0.2) - hill(x - 0.2)) / 0.4); b.g.rotation.y = mode === "climb" ? Math.PI / 2 : -Math.PI / 2; if (mode === "climb") b.g.rotation.z *= -1; b.wheels.forEach((w) => (w.rotation.x = -t * 8));
      move(v); up((y + 2.5) / 3.2);
    } };
  };
  const sets = { flat: set("flat"), climb: set("climb"), down: set("down") };
  const S = (name, at, r, en, es) => ({ set: name, at, r, dir: [0, 0.12, 1], en, es });
  const steps = [
    S("flat", [2.5, 1, 0], 7, ["Speed is moving energy", "Kinetic energy: faster means much more"], ["La velocidad es energía de movimiento", "Energía cinética: más rápido, mucha más"]),
    S("climb", [-1.5, 1.5, 0], 8, ["Height is stored energy", "Potential energy: the higher, the more"], ["La altura es energía guardada", "Energía potencial: más alto, más energía"]),
    S("down", [-0.5, 1.5, 0], 8, ["Downhill, height turns into speed", "Let go of the gas and save fuel"], ["Bajando, la altura se vuelve velocidad", "Suelta el gas y ahorra gasolina"]),
    S("down", [0, 0.5, 0], 9, ["Too fast for a bend? You fly off", "Brake before it: brakes make heat"], ["¿Muy rápido en la curva? Te sales", "Frena antes: los frenos hacen calor"]),
  ];
  return story3d(G, { THREE, id: "trail-rider", sets, steps, done, bg: 0x2f6fb8 });
}
