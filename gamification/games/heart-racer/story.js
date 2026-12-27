/* Heart Racer's first lesson: one 3D cutaway heart, one zoom and one line at a time (standards 3v).
   As in every anatomy book, the heart's RIGHT side is on YOUR left. */
import { story3d } from "../../engine/pl-story3d.js?v=1";

export function heartStory(G, THREE, done) {
  const es = G.lang === "es";
  const BLUE = 0x3a62e0, RED = 0xe0283c;
  const sets = {
    heart: (k) => {
      const group = new k.THREE.Group(), V = k.V;
      const flesh = k.mat(0xb8435c, { roughness: 0.55, side: k.THREE.DoubleSide });
      /* the wall behind, cut open towards you */
      const shape = new k.THREE.Shape(); shape.moveTo(0, 1.9); shape.bezierCurveTo(1.6, 2.9, 3, 1.3, 2.5, -0.3); shape.bezierCurveTo(2.1, -1.6, 1, -2.5, 0.35, -2.9); shape.bezierCurveTo(-0.9, -2.2, -2.3, -1.2, -2.5, 0.2); shape.bezierCurveTo(-2.9, 2, -1.3, 2.9, 0, 1.9);
      const wall = new k.THREE.Mesh(new k.THREE.ExtrudeGeometry(shape, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.22, bevelSegments: 4 }), flesh); wall.position.z = -0.9; group.add(wall);
      const room = (x, y, sx, sy, col) => { const m = k.ball(1, k.mat(col, { emissive: k.lin(col).multiplyScalar(0.25), roughness: 0.3 }), x, y, -0.1); m.scale.set(sx, sy, 0.45); group.add(m); return m; };
      const ra = room(-1.15, 0.9, 0.95, 0.68, BLUE), rv = room(-0.95, -0.75, 0.85, 1.0, BLUE), la = room(1.15, 0.9, 0.9, 0.62, RED), lv = room(1.05, -0.75, 0.82, 1.08, RED);
      group.add(k.tube([[0, 1.7, 0.1], [0.08, 0, 0.15], [0.25, -2.3, 0.1]], 0.18, k.mat(0x8a2f45)));
      /* valves: two little flaps that open and shut */
      const valve = (x, y) => [-1, 1].map((s) => { const f = k.box(0.55, 0.09, 0.35, 0xfff0d8, x + s * 0.27, y, 0.35); group.add(f); return { f, s }; });
      const flaps = [...valve(-1.05, 0.15), ...valve(1.1, 0.15)];
      /* lungs, two soft bunches */
      [-1, 1].forEach((s) => { const lung = k.mat(0xc083d8, { roughness: 0.6 }); [[2.5, 4.3, 0.95], [3.0, 3.6, 0.8], [2.1, 3.7, 0.7], [2.6, 5.0, 0.6]].forEach(([x, y, r]) => group.add(k.ball(r, lung, s * x * 0.85, y, -1))); });
      /* the body: a little person */
      const body = new k.THREE.Group(), skin = k.mat(0xf0b98a); body.position.set(0, -4.9, 0);
      body.add(k.ball(0.55, skin, 0, 0.95, 0), k.cyl(0.5, 1.1, 0x2ac0a0, 0, -0.05, 0, 0.62));
      [-1, 1].forEach((s) => { const arm = k.cyl(0.14, 1, skin, s * 0.78, 0, 0); arm.rotation.z = s * 0.5; body.add(arm, k.cyl(0.18, 0.8, 0x34406a, s * 0.28, -0.95, 0)); }); group.add(body);
      /* the pipes, in the order the blood goes */
      const road = (pts, col, r = 0.24) => { group.add(k.tube(pts, r, k.mat(col, { transparent: true, opacity: 0.75, emissive: k.lin(col).multiplyScalar(0.2) }))); return new k.THREE.CatmullRomCurve3(pts.map((p) => V(...p))); };
      const paths = [
        [road([[-0.6, -4.8, 0.3], [-3.3, -3.6, 0.2], [-3.4, 0, 0.2], [-2.6, 1.2, 0.2], [-1.3, 0.95, 0.4]], BLUE), BLUE],
        [road([[-1.3, 0.9, 0.55], [-1.05, 0.15, 0.55], [-0.95, -1.2, 0.55], [-0.5, -0.4, 0.75], [-0.4, 2.2, 0.5], [-1.4, 3.4, 0], [-2.2, 4.1, -0.3]], BLUE, 0.17), BLUE],
        [road([[2.2, 4.1, -0.3], [2.6, 2.8, 0], [2.3, 1.4, 0.3], [1.3, 0.95, 0.5]], RED), RED],
        [road([[1.3, 0.9, 0.6], [1.1, 0.15, 0.6], [1.05, -1.2, 0.6], [0.55, -0.4, 0.8], [0.45, 2.5, 0.4], [2, 2.7, 0.1], [3.5, 0.5, 0.1], [3.3, -3.6, 0.2], [0.6, -4.8, 0.3]], RED, 0.2), RED]
      ];
      const cells = []; paths.forEach(([curve, col]) => { const n = 9; for (let i = 0; i < n; i++) { const c = k.ball(0.17, k.mat(col === RED ? 0xff6a78 : 0x7a9cff, { emissive: k.lin(col).multiplyScalar(0.7) })); group.add(c); cells.push({ c, curve, u: i / n }); } });
      const sign = (t, x, y, col) => { const s = k.label(t, 0.42, { fg: col }); s.position.set(x, y, 1); group.add(s); return s; };
      sign("O\u2082", -1.9, 5.3, "#fff"); sign("O\u2082", 1.9, 5.3, "#fff");
      return { group, tick(t, age, step, dt) {
        const beat = Math.pow(Math.max(0, Math.sin(t * 4.2)), 6);
        rv.scale.set(0.85 - beat * 0.1, 1 - beat * 0.12, 0.45); lv.scale.set(0.82 - beat * 0.12, 1.08 - beat * 0.14, 0.45); ra.scale.y = 0.68 - (1 - beat) * 0.02; la.scale.y = 0.62 - (1 - beat) * 0.02;
        flaps.forEach(({ f, s }) => (f.rotation.z = -s * (step.valve ? 0.15 + Math.max(0, Math.sin(t * 2.6)) * 1 : beat > 0.3 ? 0.05 : 0.8)));
        cells.forEach((q) => { q.u = (q.u + dt * (0.09 + beat * 0.14)) % 1; q.curve.getPointAt(q.u, q.c.position); q.c.position.z += 0.28; });
      } };
    }
  };
  const S = (at, r, en, sp, extra = {}) => ({ set: "heart", at, r, dir: [at[0] * 0.05, 0.08, 1], en, es: sp, ...extra });
  const steps = [
    S([0, 0.3, 0], 4.6, ["This is your heart", "It pumps blood round and round"], ["Este es tu corazón", "Mueve la sangre sin parar"]),
    S([-2, -3.2, 0], 2.4, ["Blue blood comes back", "Your body used its oxygen"], ["Vuelve la sangre azul", "El cuerpo usó su oxígeno"]),
    S([-1.15, 0.9, 0], 1.4, ["Right atrium", "It collects the blood"], ["Aurícula derecha", "Recoge la sangre"]),
    S([-1.05, 0.15, 0.3], 0.9, ["A valve", "Blood can only go one way"], ["Una válvula", "La sangre solo va hacia un lado"], { valve: true }),
    S([-0.95, -0.75, 0], 1.5, ["Right ventricle", "It pumps to the lungs"], ["Ventrículo derecho", "Bombea a los pulmones"]),
    S([0, 4.2, 0], 3.2, ["The lungs add oxygen", "The blood turns red"], ["Los pulmones ponen oxígeno", "La sangre se vuelve roja"]),
    S([1.15, 0.9, 0], 1.4, ["Left atrium", "It collects the red blood"], ["Aurícula izquierda", "Recoge la sangre roja"]),
    S([1.05, -0.75, 0], 1.5, ["Left ventricle", "The strongest pump of all"], ["Ventrículo izquierdo", "La bomba más fuerte"]),
    S([0.8, -3.2, 0], 2.8, ["Off to your whole body", "Then it all starts again"], ["Hacia todo el cuerpo", "Y vuelta a empezar"]),
    S([0, 0.3, 0], 4.6, ["Now ride the blood", "Follow it all the way round"], ["Ahora viaja en la sangre", "Síguela en toda la vuelta"])
  ];
  return story3d(G, { THREE, id: "heart-racer", sets, steps, done, bg: 0x140c2c });
}
