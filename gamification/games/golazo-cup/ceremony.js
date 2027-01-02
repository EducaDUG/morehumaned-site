/* before kick-off: the walk-out, the anthems and the starting-eleven photo */
export const ANTHEMS = ["ARG", "AUS", "BRA", "CHN", "CRC", "ECU", "ENG", "ESP", "FRA", "GER", "IDN", "IND", "JPN", "KOR", "MEX", "NZL", "PAR", "PHI", "POR", "QAT", "UAE", "URU", "USA"];

export function makeCeremony(c) {
  const { T, nm, flag, ui, anim, cut, shot, go, face, ball, G, scene, THREE } = c;
  const song = new Audio();
  const stop = () => song.pause();

  /* one walk, one anthem each, one photo each, then out to their places. Skip ends it at any point */
  return async function ceremony(m, squads, ref, assistants) {
    const mine = c.era();
    let skip = false;
    const over = () => skip || mine !== c.era();
    /* an anim that ends as soon as Skip is pressed */
    const run = (secs, fn) => (over() ? Promise.resolve() : Promise.race([anim(secs, (f, dt) => { if (!over()) fn(f, dt); }), skipped]));
    let done; const skipped = new Promise((res) => (done = res));
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "gz-skip"; btn.textContent = `${T("Skip", "Saltar")} ▶`;
    btn.onclick = () => { skip = true; stop(); done(); };
    ui.innerHTML = ""; ui.append(btn);
    const note = (title, sub) => c.banner(title, sub, 20, "low");
    const sides = ["you", "opp"], teams = { you: m.you, opp: m.opp };
    const officials = [ref, ...assistants];
    const home = [...squads.you, ...squads.opp, ...officials].map((p) => ({ p, x: p.g.position.x, z: p.g.position.z, ry: p.g.rotation.y }));
    ball.visible = false;

    /* 1. two files walk out and turn to face the main stand */
    const line = [...sides.flatMap((s, k) => squads[s].map((p, i) => ({ p, x: -6, z: (k ? 1 : -1) * (2.6 + i * 0.95), from: (k ? 1 : -1) * (0.6 + i * 0.95) }))),
      ...officials.map((p, i) => ({ p, x: -6, z: (i - 1) * 1.1, from: (i - 1) * 0.6 }))];
    line.forEach((w) => { w.p.g.position.set(-33, 0, w.from); w.p.g.rotation.y = Math.PI / 2; w.p.pose("stand"); });
    cut([-14, 4.5, 15], [-22, 1, 0]);
    note(`${nm(m.you)} v ${nm(m.opp)}`, T("The teams come out", "Salen los equipos"));
    await run(7, (f, dt) => {
      for (const w of line) {
        const d = go(w.p, f < 0.55 ? -14 : w.x, f < 0.55 ? w.from : w.z, 4.4, dt);
        if (d < 0.2 && f > 0.6) face(w.p, -40, w.p.g.position.z);
      }
      shot([-16 - f * 6, 4.5 - f * 2, 15 - f * 5], [-18 + f * 11, 1, 0], 2);
    });
    const settle = () => line.forEach((w) => { w.p.g.position.set(w.x, 0, w.z); face(w.p, -40, w.z); w.p.pose("stand"); });
    if (!over()) settle();

    /* 2. the anthems: the camera walks along each line while it sings */
    for (const s of sides) {
      if (over()) break;
      const t = teams[s], k = s === "you" ? -1 : 1, has = ANTHEMS.includes(t.id);
      squads[s].forEach((p) => p.pose("anthem"));
      if (has && G.sfx.isOn()) { song.src = `music/anthems/${t.id}.mp3`; song.play().catch(() => {}); }
      note(`${flag(t)} ${nm(t)}`, has ? T("National anthem", "Himno nacional") : T("A moment for the anthem", "Un momento para el himno"));
      cut([-10, 1.75, k * 2], [-6, 1.35, k * 2.9]);
      await run(has ? 10 : 3.5, (f, dt) => {
        const z = k * (2.6 + f * 9.5);
        shot([-9.6, 1.75, z - k * 1.4], [-6, 1.35, z], 3);
      });
      stop(); squads[s].forEach((p) => p.pose("stand"));
    }

    /* 3. the starting eleven: five kneel in front, six stand behind, the photographers click */
    for (const s of sides) {
      if (over()) break;
      const t = teams[s], squad = squads[s];
      squads[s === "you" ? "opp" : "you"].forEach((p) => (p.g.visible = false));
      officials.forEach((p) => (p.g.visible = false));
      squad.forEach((p, i) => {
        const front = i > 5, n = front ? i - 6 : i, z = front ? (n - 2) * 0.95 : (n - 2.5) * 0.9;
        p.g.position.set(front ? -7 : -5.9, 0, z); face(p, -40, z); p.pose(front ? "kneel" : "stand");
      });
      const far = window.innerHeight > window.innerWidth ? 5.5 : 0; /* all eleven fit on a phone */
      cut([-12.6 - far, 2.2 + far * 0.25, 0], [-6.4, 0.75, 0]);
      note(`${flag(t)} ${nm(t)}`, T("The starting eleven", "El once inicial") + `<br>${squad.map((p) => p.name).join(" · ")}`);
      let clicks = 0;
      await run(3.8, (f) => {
        shot([-12.6 - far + f * 1.8, 2.2 + far * 0.25 - f * 0.2, 0], [-6.4, 0.75, 0], 3);
        if (f > 0.25 + clicks * 0.18 && clicks < 3) { clicks++; c.click(); }
      });
      squad.forEach((p) => p.pose("stand"));
      squads[s === "you" ? "opp" : "you"].forEach((p) => (p.g.visible = true));
      officials.forEach((p) => (p.g.visible = true));
    }

    /* 4. out to their places at a jog, each the short way */
    c.banner("");
    if (!over()) {
      cut([-30, 16, 34], [0, 1, 0]);
      squads.you.concat(squads.opp).forEach((p, i) => { const k = i < 11 ? -1 : 1; p.g.position.set(-6, 0, k * (2.6 + (i % 11) * 0.95)); p.pose("stand"); });
      await run(5, (f, dt) => {
        for (const h of home) if (go(h.p, h.x, h.z, 8.5, dt) < 0.2) h.p.g.rotation.y = h.ry;
        shot([-30 + f * 8, 16 - f * 5, 34 - f * 8], [0, 1, 0], 2);
      });
    }
    stop(); ui.innerHTML = ""; c.banner("");
    if (mine !== c.era()) return;
    if (skip) c.fade();
    home.forEach((h) => { h.p.g.position.set(h.x, 0, h.z); h.p.g.rotation.y = h.ry; h.p.g.visible = true; h.p.pose("stand"); });
    ball.visible = true;
  };
}
