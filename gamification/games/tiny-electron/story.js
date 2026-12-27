/* Tiny Electron's first lesson: one real 3D circuit, one zoom and one line at a time (standards 3v). */
import { story3d } from "../../engine/pl-story3d.js?v=1";

export function electronStory(G, THREE, done) {
  const es = G.lang === "es";
  const sets = {
    loop: (k) => {
      const g = new THREE.Group(), P = [[-3, -3], [-3, 3], [3, 3], [3, -3], [-3, -3]];
      const copper = k.mat(0xd8894a, { metalness: 0.75, roughness: 0.28, emissive: k.lin(0x4a2208) });
      const wire = (a, b) => g.add(k.tube([[a[0], a[1], 0], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], [b[0], b[1], 0]], 0.17, copper));
      wire(P[0], P[1]); wire(P[1], P[2]); wire([3, 3], [3, 0.8]); wire([3, -0.8], [3, -3]); wire(P[3], P[4]);
      P.slice(0, 4).forEach(([x, y]) => g.add(k.ball(0.27, 0xe8c060, x, y, 0)));
      /* battery */
      const bat = new THREE.Group(); bat.position.set(-3, 0, 0.1); bat.add(k.cyl(0.6, 2, k.mat(0x3a5a9a, { metalness: 0.5 })), k.cyl(0.62, 0.55, 0xe0932f, 0, 0.65, 0), k.cyl(0.2, 0.3, 0xdfe4ea, 0, 1.12, 0));
      const plus = k.label("+", 0.55); plus.position.set(0, 0.65, 0.8); const minus = k.label("\u2212", 0.55); minus.position.set(0, -0.65, 0.8); bat.add(plus, minus); g.add(bat);
      /* resistor with its colour bands */
      const res = new THREE.Group(); res.position.set(0, 3, 0); const body = k.cyl(0.55, 1.9, 0xe6d6a6); body.rotation.z = Math.PI / 2; res.add(body);
      [[-0.55, 0x7a4a1e], [-0.2, 0x222222], [0.15, 0xd33a2e], [0.6, 0xe0b84a]].forEach(([x, c]) => { const b = k.cyl(0.565, 0.17, c, x, 0, 0); b.rotation.z = Math.PI / 2; res.add(b); }); g.add(res);
      /* switch */
      const sw = new THREE.Group(); sw.position.set(3, 0, 0.1); sw.userData.tap = "switch";
      sw.add(k.box(1.4, 2, 0.2, k.mat(0x20384a), 0, 0, -0.35), k.ball(0.22, 0xdfe4ea, 0, 0.8, 0), k.ball(0.22, 0xdfe4ea, 0, -0.8, 0));
      const arm = new THREE.Group(); arm.position.set(0, 0.8, 0.12); arm.add(k.box(0.3, 1.7, 0.2, k.mat(0x3ad06a, { emissive: k.lin(0x0a5a22) }), 0, -0.82, 0)); sw.add(arm); g.add(sw);
      /* LED */
      const led = new THREE.Group(); led.position.set(0, -3, 0.2);
      const lampM = k.mat(0xfff2b0, { transparent: true, opacity: 0.85, emissive: k.lin(0xffc830), emissiveIntensity: 0, roughness: 0.1 });
      led.add(k.ball(0.75, lampM, 0, 0.25, 0), k.cyl(0.75, 0.5, lampM, 0, -0.1, 0), k.cyl(0.85, 0.18, 0xd8dde4, 0, -0.42, 0));
      const halo = k.glow(0xffd24a, 4.5, 0); halo.position.set(0, 0.2, 0.6); led.add(halo); g.add(led);
      /* the electrons, and the big one that is you */
      const dots = [...Array(30)].map((_, n) => { const m = k.ball(0.17, k.mat(0x5df2ff, { emissive: k.lin(0x2ad8ff), emissiveIntensity: 1.2 })); g.add(m); return { m, u: (n / 30) * 24 }; });
      const me = new THREE.Group(); me.add(k.ball(0.55, k.mat(0x5df2ff, { emissive: k.lin(0x1aa8d0), emissiveIntensity: 0.9 })), k.glow(0x5df2ff, 2.2, 0.6));
      [-0.19, 0.19].forEach((x) => me.add(k.ball(0.15, 0xffffff, x, 0.1, 0.48), k.ball(0.07, k.mat(0x081018), x, 0.1, 0.62))); me.position.set(-3, -2.2, 0.5); me.visible = false; g.add(me);
      const at = (u) => (u < 6 ? [-3, -3 + u] : u < 12 ? [-3 + u - 6, 3] : u < 18 ? [3, 3 - (u - 12)] : [3 - (u - 18), -3]);
      const set = { group: g, open: false, me,
        tick(t, age, step, dt) {
          arm.rotation.z += ((set.open ? 1.0 : 0) - arm.rotation.z) * Math.min(1, dt * 7);
          dots.forEach((d) => { const slow = d.u > 8 && d.u < 10 ? 0.3 : 1; if (!set.open) d.u = (d.u + dt * 2.6 * slow) % 24; const [x, y] = at(d.u); d.m.position.set(x, y, 0.28 + Math.sin(t * 7 + d.u) * 0.04); d.m.visible = !(set.open && d.u > 14.3 && d.u < 15.7); });
          const lit = set.open ? 0 : 1; lampM.emissiveIntensity += (lit * (1.3 + Math.sin(t * 9) * 0.15) - lampM.emissiveIntensity) * Math.min(1, dt * 5); halo.material.opacity = lampM.emissiveIntensity * 0.5;
          me.position.y = -2.2 + Math.abs(Math.sin(t * 3)) * 0.35; me.rotation.y = Math.sin(t) * 0.3; } };
      return set; }
  };
  const S = (at, r, en, sp, extra = {}) => ({ set: "loop", at, r, dir: [at[0] * -0.06, 0.12, 1], en, es: sp, ...extra });
  const steps = [
    S([0, 0, 0], 4.3, ["This is a circuit", "A loop for electricity"], ["Esto es un circuito", "Un camino en bucle"]),
    S([-3, 2, 0], 1.3, ["These are electrons", "Far too small to see for real"], ["Estos son electrones", "Demasiado pequeños para verlos"]),
    S([-3, 0, 0], 1.7, ["The battery pushes them", "Round and round the loop"], ["La pila los empuja", "Vueltas y vueltas"]),
    S([0, 3, 0], 1.6, ["A resistor slows them", "The stripes say how much"], ["Una resistencia los frena", "Las rayas dicen cuánto"]),
    S([3, 0, 0], 1.9, ["A gap stops everything", "Not one electron moves"], ["Un hueco lo para todo", "No se mueve ni uno"], { enter: (s) => { s.open = true; G.sfx.play("thud"); } }),
    S([3, 0, 0], 1.9, ["Tap the switch", "Close the gap"], ["Toca el interruptor", "Cierra el hueco"], { tap: (key, api, s) => { if (key !== "switch") return; s.open = false; G.sfx.play("levelup"); api.say(es ? "¡Vuelven a moverse!" : "They move again!", es ? "El bucle está completo" : "The loop is complete"); return true; } }),
    S([0, -3, 0], 1.7, ["Flow makes the light", "This lamp is an LED"], ["Al pasar, hay luz", "Esta lámpara es un LED"], { enter: (s) => { s.open = false; } }),
    S([-3, -2.2, 0.5], 1.5, ["Now you are an electron", "Drag to roll to the LED"], ["Ahora eres un electrón", "Arrastra para llegar al LED"], { enter: (s) => { s.open = false; s.me.visible = true; } })
  ];
  return story3d(G, { THREE, id: "tiny-electron", sets, steps, done, bg: 0x0a2c36 });
}
