/* Cell Squad's lessons as 3D scenes: the game's own germs and white cell, one zoom and one line at a time (standards 3v).
   scenes(m, lang) -> { meet(id), why(), doctor() }, each { sets, steps } for engine/pl-story3d.js.
   m = { makeGerm, makeMe, antibody, uT } from game.js. Facts: standard immunology and NHS / WHO antibiotic advice. */
import { whyScenes, doctorScenes } from "./germs.js?v=2";

const GERMS = {
  A: { en: [["Salmonella", "Germ of food poisoning"], ["No slime coat", "Easy to grab and swallow"]], es: [["Salmonella", "Germen de intoxicaciones"], ["Sin capa viscosa", "Fácil de atrapar y tragar"]] },
  B: { en: [["Pneumococcus", "It can cause pneumonia"], ["A slime capsule", "Your cell slips right off"]], es: [["Neumococo", "Puede causar neumonía"], ["Una cápsula viscosa", "Tu célula resbala"]] },
  C: { en: [["Strep A", "It causes strep throat"], ["A slippery capsule", "Hard to grab"]], es: [["Estreptococo A", "Causa faringitis"], ["Cápsula resbaladiza", "Difícil de atrapar"]] },
  B2: { en: [["Pneumococcus again", "But with a new capsule"], ["Old antibodies don't fit", "Make new ones!"]], es: [["Neumococo otra vez", "Con una cápsula nueva"], ["Los viejos no encajan", "¡Hay que hacer nuevos!"]] }
};

export function scenes(m, lang) {
  const ease = (f) => Math.max(0, Math.min(1, f));
  /* a little person: head, eyes, mouth and a body */
  const person = (k, shirt, skin, sad) => { const g = new k.THREE.Group(), head = k.ball(1, skin, 0, 1, 0);
    g.add(head, k.cyl(0.7, 1.7, shirt, 0, -0.75, 0, 1.05));
    [-0.34, 0.34].forEach((x) => g.add(k.ball(0.2, 0xffffff, x, 1.18, 0.86), k.ball(0.1, 0x101018, x, 1.18, 1.04)));
    const mouth = k.mesh(new k.THREE.TorusGeometry(0.26, 0.06, 8, 20, Math.PI), 0x5a1020, 0, sad ? 0.45 : 0.72, 0.93); if (!sad) mouth.rotation.z = Math.PI; g.add(mouth); return g; };
  const pill = (k) => { const g = new k.THREE.Group(); [[0xffffff, -0.16], [0xffc020, 0.16]].forEach(([c, x]) => { const b = k.cyl(0.18, 0.32, c, x, 0, 0); b.rotation.z = Math.PI / 2; g.add(b, k.ball(0.18, c, x * 2, 0, 0)); }); return g; };
  const bcell = (k) => { const g = new k.THREE.Group(); g.add(k.ball(0.62, k.mat(0xff9ad0, { transparent: true, opacity: 0.8, emissive: k.lin(0x50183a) })), k.ball(0.3, 0x8a3a9a, 0.1, -0.05, 0.25)); return g; };
  const germ = (id, x, y, s = 1.3) => { const g = m.makeGerm(id); g.position.set(x, y, 0); g.scale.setScalar(s); return g; };
  const turn = (g, t) => { g.rotation.y = Math.sin(t * 0.7) * 0.5; g.rotation.z = Math.sin(t * 0.5) * 0.12; };

  function meet(id) {
    const caps = id !== "A", w = GERMS[id][lang];
    const sets = { germ: (k) => { const group = new k.THREE.Group(), g = germ(id, 0, 0, 1.5); group.add(g); return { group, tick(t) { m.uT.value = t; turn(g, t); g.position.y = Math.sin(t * 1.4) * 0.15; } }; } };
    const steps = [
      { set: "germ", at: [0, 0, 0], r: 3, dir: [0, 0.15, 1], line: w[0][0], small: w[0][1] },
      { set: "germ", at: [0.7, 0.5, 0.6], r: caps ? 1.9 : 1.5, dir: [0.45, 0.25, 1], line: w[1][0], small: w[1][1] }
    ];
    return { sets, steps };
  }

  function why() {
    const words = whyScenes(lang);
    const sets = { body: (k) => {
      const group = new k.THREE.Group(), me = m.makeMe(); me.position.set(-2.1, -1.2, 0); me.scale.setScalar(1.2);
      const bug = germ("B", 1.9, 1.3, 1.1);
      const piece = k.ball(0.26, k.mat(0xffc23a, { emissive: k.lin(0x805000) }));
      const bs = [0, 1, 2, 3].map(() => bcell(k));
      const abs = [...Array(10)].map(() => { const a = m.antibody(); a.scale.setScalar(1.15); return a; });
      const syringe = new k.THREE.Group(); syringe.add(k.cyl(0.28, 1.5, k.mat(0xcfe8ff, { transparent: true, opacity: 0.6 })), k.cyl(0.2, 0.8, 0x44ccff, 0, -0.3, 0), k.cyl(0.035, 0.8, 0xd8dde4, 0, -1.15, 0), k.cyl(0.4, 0.1, 0xdfe4ea, 0, 0.82, 0), k.cyl(0.09, 0.6, 0xdfe4ea, 0, 1.15, 0), k.cyl(0.3, 0.12, 0xdfe4ea, 0, 1.45, 0));
      syringe.position.set(2.1, -2.4, 0); syringe.rotation.z = 0.7;
      group.add(me, bug, piece, ...bs, ...abs, syringe);
      const spots = [[0.6, -2.3], [1.9, -2.6], [1.1, -3.5], [2.4, -3.6]];
      return { group, tick(t, age, step) {
        m.uT.value = t; const n = step.n; turn(bug, t); me.userData.body.rotation.y = Math.sin(t * 0.6) * 0.5;
        piece.visible = n === 0; if (n === 0) { const f = ease((age - 0.4) / 1.6); piece.position.set(1.4 - f * 3, 0.9 - f * 1.7, 0.6 + Math.sin(f * 3.14)); }
        bs.forEach((b, i) => { const f = n < 1 ? 0 : n === 1 ? ease((age - i * 0.55) / 0.5) : 1; b.visible = f > 0; b.position.set(spots[i][0], spots[i][1], 0); b.scale.setScalar(f * (1 + Math.sin(t * 3 + i) * 0.05)); });
        abs.forEach((a, i) => { a.visible = n >= 2 && n < 5; const ang = (i / 10) * 6.283, src = spots[i % 4], f = ease((age - i * 0.12) / 1.2);
          const out = [bug.position.x + Math.cos(ang) * 2.2, bug.position.y + Math.sin(ang) * 2.2 - 0.4], on = [bug.position.x + Math.cos(ang) * 1.3, bug.position.y + Math.sin(ang) * 1.3];
          const from = n === 2 ? src : out, to = n === 2 ? out : on, g = n >= 4 ? 1 : f;
          a.position.set(from[0] + (to[0] - from[0]) * g, from[1] + (to[1] - from[1]) * g, 0.7); a.rotation.z = ang + Math.PI / 2; });
        syringe.visible = n === 5; if (n === 5) syringe.position.y = -2.4 + Math.sin(t * 2) * 0.15;
      } };
    } };
    const cams = [[[0, 0, 0], 3.8], [[1.4, -2.6, 0], 2.2], [[0.8, -0.6, 0], 3.6], [[1.9, 1.3, 0], 2.1], [[-2.1, -1.2, 0], 2.2], [[2, -2.3, 0], 2]];
    const text = words.map((w) => [w.line, w.small]);
    text[4] = lang === "es" ? ["Tu cuerpo recuerda", "La próxima vez, muy rápido"] : ["Your body remembers", "Next time it is fast"];
    text.push(lang === "es" ? ["Las vacunas lo enseñan", "Sin tener que enfermar"] : ["Vaccines teach this", "Without you getting ill"]);
    const steps = cams.map(([at, r], n) => ({ set: "body", n, at, r, dir: [at[0] * 0.08, 0.12, 1], line: text[n][0], small: text[n][1] }));
    return { sets, steps };
  }

  function doctor() {
    const words = doctorScenes(lang);
    const sets = {
      kid: (k) => { const group = new k.THREE.Group(), kid = person(k, 0x2ac0a0, 0xff9a8a, true); kid.position.set(-0.6, -0.4, 0);
        const th = new k.THREE.Group(); th.add(k.cyl(0.2, 2.2, 0xffffff), k.ball(0.34, 0xff3a3a, 0, -1.2, 0)); const red = k.cyl(0.11, 1, 0xff3a3a, 0, -0.7, 0.14); th.add(red); const deg = k.label("39.5\u00B0", 0.55, { fg: "#ff8a6a" }); deg.position.set(0, 1.55, 0.2); th.add(deg); th.position.set(1.6, 0.3, 0.3); group.add(kid, th);
        return { group, tick(t, age) { const f = ease(age / 1.8); red.scale.y = 0.2 + f * 1.7; red.position.y = -1.1 + red.scale.y / 2; kid.rotation.z = Math.sin(t * 2) * 0.05; } }; },
      doc: (k) => { const group = new k.THREE.Group(), kid = person(k, 0x2ac0a0, 0xff9a8a, true), doc = person(k, 0xf4f7fb, 0xc98a62, false); kid.position.set(-1.4, -0.7, 0); kid.scale.setScalar(0.85); kid.rotation.y = 0.35; doc.position.set(1.4, 0.1, 0); doc.rotation.y = -0.35;
        const st = k.mesh(new k.THREE.TorusGeometry(0.62, 0.07, 8, 30), 0x333a48, 0, -0.25, 0.8); st.rotation.x = -0.35; doc.add(st, k.ball(0.17, 0x9aa6b8, 0, -0.95, 1), k.box(0.8, 0.26, 0.8, 0xffffff, 0, 2.02, 0), k.box(0.34, 0.09, 0.05, 0xe33344, 0, 2.02, 0.42), k.box(0.09, 0.26, 0.05, 0xe33344, 0, 2.02, 0.43));
        group.add(kid, doc); return { group, tick(t) { doc.position.y = 0.1 + Math.sin(t * 1.5) * 0.05; } }; },
      kill: (k) => { const group = new k.THREE.Group(), bug = germ("B", 0, 0, 1.4), pills = [...Array(6)].map(() => pill(k)), puff = k.glow(0xffd23f, 4, 0); group.add(bug, puff, ...pills);
        return { group, tick(t, age) { m.uT.value = t; turn(bug, t); const f = ease(age / 1.8), gone = ease((age - 1.8) / 0.8); bug.scale.setScalar(1.4 * (1 - gone * 0.75)); puff.material.opacity = Math.sin(gone * 3.14) * 0.9;
          pills.forEach((p, i) => { const a = (i / 6) * 6.283 + t * 0.4, r = 3.2 - f * 1.9; p.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.8); p.rotation.z = a + t; p.visible = gone < 1; }); } }; },
      virus: (k) => { const group = new k.THREE.Group(), v = new k.THREE.Group(); v.add(k.ball(1, 0xb04aff));
        for (let i = 0; i < 30; i++) { const a = i * 2.4, b = Math.acos(1 - (2 * (i + 0.5)) / 30), d = new k.THREE.Vector3(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)), s = k.cyl(0.06, 0.4, 0xff5ab0), tip = k.ball(0.14, 0xff5ab0); s.position.copy(d).multiplyScalar(1.15); s.quaternion.setFromUnitVectors(new k.THREE.Vector3(0, 1, 0), d); tip.position.copy(d).multiplyScalar(1.38); v.add(s, tip); }
        const p = pill(k), no = new k.THREE.Group(); [0.785, -0.785].forEach((r) => { const b = k.box(2, 0.3, 0.3, 0xff3a4a); b.rotation.z = r; no.add(b); }); no.position.set(-2, 2, 0); no.scale.setScalar(0.7); group.add(v, p, no);
        return { group, tick(t, age) { v.rotation.y = t * 0.5; const f = (age * 0.7) % 1; p.position.set(-3 + Math.sin(f * 3.14) * 1.5, -1.2 - (f > 0.5 ? (f - 0.5) * 3 : 0), 1); p.rotation.z = t * 4; no.visible = age > 0.9; } }; },
      week: (k) => { const group = new k.THREE.Group(), days = [0, 1, 2, 3, 4].map((i) => { const d = new k.THREE.Group(); d.add(k.box(0.95, 1.6, 0.25, 0xffffff)); const n = k.label(String(i + 1), 0.45); n.position.set(0, 0.45, 0.3); const p = pill(k); p.position.set(0, -0.2, 0.3); p.rotation.z = 0.8; const ok = k.label("\u2714", 0.4, { fg: "#3dff8a" }); ok.position.set(0, -0.62, 0.35); d.add(n, p, ok); d.position.x = (i - 2) * 1.1; group.add(d); return { d, ok }; });
        return { group, tick(t, age) { days.forEach(({ d, ok }, i) => { d.position.y = Math.sin(t * 2 + i) * 0.08; ok.visible = age > 0.5 + i * 0.45; }); } }; },
      superbug: (k) => { const group = new k.THREE.Group(), bug = germ("B2", 0, 0, 1.4), shield = k.mesh(new k.THREE.SphereGeometry(2.3, 32, 20, 0, 6.283, 0, 6.283), k.mat(0x8ad0ff, { transparent: true, opacity: 0.2, emissive: k.lin(0x1a4a80), depthWrite: false })), pills = [...Array(4)].map(() => pill(k)); group.add(bug, shield, ...pills);
        return { group, tick(t, age) { m.uT.value = t; turn(bug, t); pills.forEach((p, i) => { const a = i * 1.57 + 0.7, f = (age * 0.6 + i * 0.25) % 1, r = f < 0.5 ? 4 - f * 3.4 : 2.3 + (f - 0.5) * 3.4; p.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.5); p.rotation.z = t * 5 + i; }); } }; }
    };
    const cams = [["kid", [0, 0.3, 0], 2.7], ["doc", [0, 0.1, 0], 2.9], ["kill", [0, 0, 0], 3], ["virus", [-0.5, 0.2, 0], 2.9], ["week", [0, 0, 0], 2.9], ["superbug", [0, 0, 0], 2.9]];
    const steps = cams.map(([set, at, r], n) => ({ set, at, r, dir: [0.12, 0.12, 1], line: words[n].line, small: words[n].small }));
    return { sets, steps };
  }
  return { meet, why, doctor };
}
