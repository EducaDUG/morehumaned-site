/* The first lesson, in 3D, one zoom and one line at a time (standards 3v): atom, molecule, reaction, nothing lost. */
import { kit, atomMesh, molMesh, morph, reactor } from "./world.js?v=1";
import { story3d } from "../../engine/pl-story3d.js?v=1";

export function atomStory(G, THREE, done) {
  const K = kit(THREE);
  const spinSet = (make) => () => { const group = new THREE.Group(), o = make(group); return { group, tick(t) { o.forEach((q, i) => { q.rotation.y = Math.sin(t * 0.8 + i) * 0.7; q.position.y = q.userData.y + Math.sin(t * 1.6 + i * 2) * 0.12; }); } }; };
  const put = (g, o, x, y, s) => { o.position.set(x, y, 0); o.userData.y = y; o.scale.setScalar(s); g.add(o); return o; };
  let m = null, again = 0, go = false;
  const sets = {
    atom: spinSet((g) => { const a = put(g, atomMesh(K, "O"), 0, 0, 5); return [a]; }),
    water: spinSet((g) => [put(g, molMesh(K, "H2O"), 0, 0, 3.6)]),
    react: () => {
      const group = new THREE.Group(), pot = reactor(K); pot.position.y = -1.6; pot.userData.ring.userData.tap = "heat"; pot.traverse((o) => (o.userData.tap = "heat")); group.add(pot);
      const from = ["H2", "H2", "O2"], to = ["H2O", "H2O"];
      const fresh = () => { if (m) group.remove(m.group); m = morph(K, group, from, to, 3); m.group.position.y = -1.6; m.tick(0); again = 0; };
      fresh();
      return { group, tick(t, age, step, dt) { pot.userData.aura.material.opacity = go && !m.done ? 0.5 + Math.sin(t * 20) * 0.2 : 0; if (go) m.tick(dt); else m.group.rotation.y = Math.sin(t) * 0.3; if (go && m.done && (again += dt) > 2.4) { fresh(); go = step.loop === true; } } };
    }
  };
  const steps = [
    { set: "atom", at: [0, 0, 0], r: 3, en: ["This is an atom", "The tiny bit everything is made of"], es: ["Esto es un átomo", "El trocito del que está hecho todo"] },
    { set: "water", at: [0, 0, 0], r: 2.6, en: ["Atoms join: a molecule", "Water is H, H and O"], es: ["Los átomos se unen: molécula", "El agua es H, H y O"] },
    { set: "react", at: [0, 0, 0], r: 3.2, dir: [0, 0.25, 1], en: ["Tap the reactor!", "Hydrogen and oxygen are inside"], es: ["¡Toca el reactor!", "Dentro hay hidrógeno y oxígeno"], tap: (k, api) => { go = true; G.sfx.play("levelup"); setTimeout(() => api.open && api.say(...(G.lang === "es" ? ["¡Ahora es agua!", "Una reacción reordena átomos"] : ["Now it is water!", "A reaction rearranges atoms"])), 3000); return true; } },
    { set: "react", at: [0, 0, 0], r: 3.2, dir: [0, 0.25, 1], loop: true, enter: () => (go = true), en: ["No atom is lost", "4 H in, 4 H out. 2 O in, 2 O out"], es: ["Ningún átomo se pierde", "Entran 4 H y 2 O, salen 4 H y 2 O"] }
  ];
  return story3d(G, { THREE, sets, steps, done, ok: G.lang === "es" ? "¡Al laboratorio!" : "To the lab!", bg: 0x1a0f45 });
}
