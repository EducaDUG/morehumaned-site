/* Open play you take part in: pick the last pass, then the finish; against you, pick what your keeper does.
   Build-up x pass x finish x target gives well over a thousand different goals (sim.js holds the odds). */
import * as M from "./sim.js?v=16";

const NAMES = {
  through: ["Through ball!", "¡Pase al hueco!"], cross: ["Cross from the wing!", "¡Centro desde la banda!"], cutback: ["Cut back!", "¡Pase atrás!"],
  onetwo: ["One-two!", "¡Pared!"], long: ["Long diagonal!", "¡Cambio de juego!"], flick: ["Clever flick!", "¡Toque de lujo!"],
  stepover: ["Step-overs!", "¡Bicicletas!"], inside: ["Cuts inside!", "¡Recorta hacia dentro!"], nutmeg: ["Nutmeg!", "¡Caño!"],
  roulette: ["Roulette spin!", "¡Ruleta!"], burst: ["Burst of speed!", "¡Arrancada!"], sombrero: ["Flicks it over him!", "¡Sombrero!"], none: ["Breaking forward", "Al ataque"],
  place: ["Place it", "Colocado"], power: ["Power shot", "Potente"], curl: ["Curl it", "Con rosca"], chip: ["Chip the keeper", "Vaselina"],
  round: ["Round the keeper", "Regatear al portero"], megs: ["Through his legs", "Entre las piernas"], backheel: ["Backheel", "De tacón"],
  header: ["Header", "De cabeza"], volley: ["Volley", "Volea"], bicycle: ["Bicycle kick", "Chilena"], diving: ["Diving header", "En plancha"],
};
const RING = [0x35d0ff, 0xffd23f, 0xff5a9d], CSS = ["#35d0ff", "#ffd23f", "#ff5a9d"];

export function makePlays(c) {
  const { THREE, scene, ball, rng, T, anim, wait, clamp, lerp } = c;
  const L = (k) => T(...NAMES[k]);
  const pick = (a) => a[Math.floor(rng() * a.length)];
  /* bags: every pass, trick and finish turns up before any repeats */
  const bags = {};
  const next = (key, list) => { if (!bags[key] || !bags[key].length) bags[key] = [...list].sort(() => rng() - 0.5); return bags[key].pop(); };

  function frame(s) {
    const W3 = (x, y, z) => new THREE.Vector3(...c.WP(s, x, y, z));
    const local = (p) => ({ x: -s * p.g.position.x, z: c.HALF_L - s * p.g.position.z });
    const move = (p, x, z, v, dt) => { const w = W3(x, 0, z); const left = c.go(p, w.x, w.z, v, dt); if (left < 0.25) c.turn(p, ball.position.x, ball.position.z, dt); return left; };
    const feet = (p, ahead = 0.55) => ball.position.set(p.g.position.x + Math.sin(p.g.rotation.y) * ahead, 0.13, p.g.position.z + Math.cos(p.g.rotation.y) * ahead);
    const look = (x, y, z, tx, ty, tz, k = 3) => c.shot(c.WP(s, x, y, z), c.WP(s, tx, ty, tz), k);
    return { s, W3, local, move, feet, look };
  }

  /* the man with the ball comes forward and beats a defender with one of the tricks */
  async function buildUp(F, a, marker, w) {
    const trick = next("trick", M.DRIBBLES), { move, feet, look, W3 } = F;
    await anim(1.0, (f, dt) => { move(a, -9 * w, 33, 7, dt); move(marker, -8 * w, 30, 4, dt); feet(a); look(-16 * w, 7, 48, -6 * w, 0.5, 28); });
    if (trick === "none") return trick;
    c.banner(L(trick), "", 1.3);
    const from = a.g.position.clone(), past = W3(-6 * w, 0, 26);
    await anim(1.0, (f, dt) => {
      const side = trick === "inside" ? Math.sin(f * Math.PI) * 2.4 : trick === "burst" ? Math.sin(f * Math.PI) * 3 : Math.sin(f * Math.PI) * 1.1;
      a.g.position.lerpVectors(from, past, f); a.g.position.x += side * F.s * w; c.face(a, past.x, past.z); a.run(dt, trick === "burst" ? 9 : 6); feet(a);
      if (trick === "stepover") { const b = Math.sin(f * 26); a.limbs.L.hip.rotation.z = b * 0.5; a.limbs.R.hip.rotation.z = b * 0.5; }
      if (trick === "roulette") a.g.rotation.y += f * Math.PI * 2;
      if (trick === "sombrero") ball.position.y = 0.13 + Math.sin(clamp(f * 1.3, 0, 1) * Math.PI) * 2.6;
      if (trick === "nutmeg") ball.position.lerpVectors(from, past, clamp(f * 1.5, 0, 1)).setY(0.13);
      marker.pose("ready", 0); marker.body.rotation.z = Math.sin(f * Math.PI) * 0.5 * w;
      look(-14 * w, 6, 42, -5 * w, 0.6, 24);
    });
    marker.body.rotation.z = 0; a.pose("stand");
    return trick;
  }

  /* one decision panel. The match clock waits while it is open */
  const choose = (title, body, go) => new Promise((res) => {
    const mine = c.era();
    const paint = () => {
      c.ui.innerHTML = `<div class="gz-panel gz-play"><h3>${title}</h3>${body()}</div>`;
      c.ui.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => {
        if (mine !== c.era()) return; c.G.sfx.play("click");
        const out = go(b.dataset.k, b.dataset.v);
        if (out === undefined) paint(); else { c.ui.innerHTML = ""; res(out); }
      }));
    };
    paint();
  });

  /* the pass in the air or along the grass */
  async function passTo(F, from, who, kind, dest) {
    const high = M.HIGH_PASS.includes(kind), start = ball.position.clone(), end = dest.clone().setY(high ? 1.75 : 0.13);
    c.face(from, end.x, end.z); c.thud(18);
    if (kind === "onetwo") {
      const wall = from.g.position.clone().lerp(dest, 0.4); wall.x += F.s * 5; wall.y = 0.13;
      await anim(0.45, (f, dt) => { from.pose("kick", 0.45 + f * 0.55); ball.position.lerpVectors(start, wall, f); c.go(who, dest.x, dest.z, 7, dt); });
      c.thud(16);
      await anim(0.45, (f, dt) => { ball.position.lerpVectors(wall, end, f); c.go(who, dest.x, dest.z, 7, dt); });
    } else {
      const arc = kind === "cross" ? 4.5 : kind === "long" ? 6.5 : kind === "flick" ? 0.8 : 0.15, secs = high ? 1.2 : 0.75;
      if (kind === "flick") from.g.rotation.y += Math.PI;
      await anim(secs, (f, dt) => { from.pose("kick", 0.45 + Math.min(1, f * 3) * 0.55); ball.position.lerpVectors(start, end, f); ball.position.y += Math.sin(f * Math.PI) * arc; ball.rotation.x -= dt * 9; c.go(who, dest.x, dest.z, 8, dt); c.turn(who, start.x, start.z, dt); F.look(-who.g.position.x * 0.02 - 10, 5.5, 31, -F.s * who.g.position.x * 0.6, 1, 11); });
    }
    from.pose("stand");
  }

  /* the finish: the striker and the ball do what the finish says, and the keeper answers */
  async function shootAt(F, side, k, gk, opt) {
    const { finish, zone, speed, result } = opt, { W3, look, feet, move } = F;
    const me = F.local(k), high = ["header", "diving", "volley", "bicycle"].includes(finish);
    let tx = zone.x * (finish === "megs" ? 0 : 2.9), ty = zone.high ? 1.9 : 0.35, tz = -1.1;
    if (finish === "megs") { tx = F.local(gk).x; ty = 0.15; }
    if (result === "wide") tx = (zone.x || 1) * 5; else if (result === "over") ty = 3.6; else if (result === "post") { tx = (zone.x || 1) * 3.66; tz = 0; if (zone.x === 0) { tx = 0; ty = 2.44; } }
    let from = ball.position.clone();
    const behind = () => look(me.x * 0.7 + 1.5, 3.1, me.z + 9.5, tx * 0.4, 1, 0, 4);
    if (finish === "round") {
      /* the keeper comes out, the striker takes it past him and then rolls it in */
      const g = F.local(gk), way = zone.x || (me.x < g.x ? -1 : 1);
      await anim(0.9, (f, dt) => { move(k, g.x + way * 3.4, Math.max(3.5, g.z - 1.5), 8, dt); feet(k); behind(); });
      if (result === "goal") gk.reach(ball.position.clone(), 0.35);
      from = ball.position.clone(); tx = -way * 0.8; ty = 0.15;
    }
    const target = W3(tx, ty, tz), lob = finish === "chip" ? 3.4 : finish === "bicycle" ? 0.9 : finish === "volley" ? 0.5 : 0.25;
    const bend = finish === "curl" ? (zone.x || 1) * 2.6 : 0, secs = clamp(from.distanceTo(target) / speed, 0.35, 0.75) * (finish === "chip" ? 1.9 : finish === "round" ? 1.6 : 1.25);
    c.face(k, target.x, target.z);
    const strikePose = (f) => {
      if (finish === "header") { k.body.position.y = Math.sin(clamp(f * 2, 0, 1) * Math.PI) * 0.9; k.torso.rotation.x = f < 0.25 ? -0.5 : 0.6; }
      else if (finish === "diving") { const a = clamp(f * 3, 0, 1); k.body.rotation.x = a * 1.4; k.body.position.y = a * 0.9; }
      else if (finish === "bicycle") { const a = clamp(f * 2.2, 0, 1); k.body.rotation.x = -a * 2.3; k.body.position.y = Math.sin(a * Math.PI) * 1.1 + a * 0.5; k.limbs.R.hip.rotation.x = -2.2 * a; }
      else if (finish === "backheel") { k.g.rotation.y = Math.atan2(k.g.position.x - target.x, k.g.position.z - target.z); k.pose("kick", Math.max(0, 0.45 - f)); }
      else k.pose("kick", 0.45 + clamp(f * 2, 0, 1) * 0.55);
    };
    if (!high && finish !== "backheel") await anim(0.22, (f) => k.pose("kick", f * 0.45));
    c.thud(speed); c.cheer(0.9); c.tension(1);
    const stop = result === "save" ? 0.82 : 1, reachFrac = result === "save" ? 1 : finish === "chip" || finish === "round" || finish === "megs" ? 0.35 : 0.75;
    const ctrl = from.clone().lerp(target, 0.5).add(new THREE.Vector3(-F.s * bend, lob, 0));
    const aim = from.clone().lerp(target, result === "save" ? 0.82 : 0.9);
    const d = opt.dive, chosen = !d ? null : d === "rush" ? W3(F.local(gk).x, 0.4, F.local(gk).z + 0.4) : W3(d.x * 2.6, d.high ? 1.9 : d.x ? 0.45 : 1.2, 0.3);
    if (result === "goal") aim.x += Math.sign(gk.g.position.x - aim.x || 1) * 1.1;
    await anim(secs * stop, (f, dt) => {
      const u = f * stop, v = 1 - u;
      ball.position.set(v * v * from.x + 2 * v * u * ctrl.x + u * u * target.x, v * v * from.y + 2 * v * u * ctrl.y + u * u * target.y, v * v * from.z + 2 * v * u * ctrl.z + u * u * target.z);
      ball.rotation.x -= dt * 13; strikePose(f);
      /* your keeper goes exactly where you sent him; a save means that was the ball's side */
      if (result === "save") gk.reach(ball.position.clone(), f); else if (chosen) gk.reach(chosen, f); else if (finish !== "round") gk.reach(aim, f * reachFrac);
      behind();
    });
    c.tension(0);
    if (window.__gzqa && opt.dive) { const h = F.local(gk.hands ? { g: { position: gk.hands() } } : gk); window.__gzqa.push({ dive: opt.dive === "rush" ? "rush" : [opt.dive.x, opt.dive.high], hands: [+h.x.toFixed(2), +gk.hands().y.toFixed(2)], result }); }
    if (result === "goal") c.erupt(side);
    const get = gk.fall(), net = c.WP(F.s, 0, 0, -1.6)[2], vel = new THREE.Vector3((rng() - 0.5) * 7, 3, -F.s * (3 + rng() * 3));
    const held = result === "save" && speed < 22;
    if (result === "post") { c.tone(880, 0.6, 0.35, "triangle"); c.cheer(1.2); }
    await anim(1.0, (f, dt) => {
      get(f);
      if (k.body.position.y > 0.05) { k.body.position.y = Math.max(0, k.body.position.y - dt * 2.4); k.body.rotation.x *= 1 - Math.min(1, dt * 3); }
      if (result === "goal") { ball.position.z = F.s > 0 ? Math.min(ball.position.z + dt * 2, net) : Math.max(ball.position.z - dt * 2, net); ball.position.y = Math.max(0.13, ball.position.y - dt * 3); }
      else if (held && f < 0.7) ball.position.copy(gk.hands());
      else if (result === "save" || result === "post") { vel.y -= 9.8 * dt; ball.position.addScaledVector(vel, dt); if (ball.position.y < 0.13) { ball.position.y = 0.13; vel.y = Math.abs(vel.y) * 0.4; } }
      else ball.position.addScaledVector(new THREE.Vector3(0, -2, -F.s * -6), dt);
      look(me.x * 0.4 + 4, 3.2, me.z + 7, -F.s * ball.position.x * 0.5, 0.9, 0, 4);
    });
    get(1); k.body.rotation.set(0, 0, 0); k.body.position.y = 0; k.torso.rotation.x = 0; k.pose("stand");
    return { held };
  }

  /* a whole chance, yours or theirs */
  async function chance(side) {
    const s = c.dirOf(side), F = frame(s), { W3, move, feet, look } = F;
    const them = c.other(side), atk = c.onPitch(side), def = c.onPitch(them), gk = c.keeperOf(them), back = def.filter((p) => p !== gk);
    const w = rng() < 0.5 ? 1 : -1, a = atk.at(-1), runners = [atk.at(-2), atk.at(-3), atk.at(-4)];
    const spots = [[-1 * w, 11 + rng() * 3], [10 * w, 12 + rng() * 5], [3 * w, 18 + rng() * 4]].map(([x, z]) => ({ x: x + rng() * 2 - 1, z, open: 1 + Math.floor(rng() * 5) }));
    spots[Math.floor(rng() * 3)].open = 4 + Math.floor(rng() * 3); /* somebody is always free */
    c.fade(); c.spot(a, s, -11 * w, 44, 0, 0); runners.forEach((p, i) => c.spot(p, s, spots[i].x * 0.9, spots[i].z + 12, 0, 0));
    back.forEach((p, i) => c.spot(p, s, ((i * 9) % 30) - 15, 20 + (i % 3) * 6, 0, 40)); c.spot(gk, s, 0, 1, 0, 30); gk.pose("ready", 0); feet(a);
    c.cut(c.WP(s, -18 * w, 8, 56), c.WP(s, -6 * w, 0, 30));
    c.banner(side === "you" ? T("Your chance!", "¡Tu ocasión!") : T("They attack!", "¡Atacan ellos!"), "", 1.4, side === "you" ? "good" : "bad");
    await buildUp(F, a, back[0], w);
    /* the runners arrive and each defender takes up his distance */
    const marks = back.slice(1, 4);
    await anim(1.7, (f, dt) => { runners.forEach((p, i) => move(p, spots[i].x, spots[i].z, 11, dt)); marks.forEach((p, i) => move(p, spots[i].x - Math.sign(spots[i].x || 1) * spots[i].open, spots[i].z - 0.6, 8, dt)); move(a, -8 * w, 25, 3, dt); feet(a); look(-F.s * 0 - 6 * w, 17, 42, 0, 0, 15); });
    marks.forEach((p, i) => { const q = W3(spots[i].x - Math.sign(spots[i].x || 1) * spots[i].open, 0, spots[i].z - 0.6); p.g.position.set(q.x, 0, q.z); c.face(p, ball.position.x, ball.position.z); p.pose("ready", 0); });
    runners.forEach((p, i) => { const q = W3(spots[i].x, 0, spots[i].z); p.g.position.set(q.x, 0, q.z); c.face(p, ball.position.x, ball.position.z); p.pose("stand"); });
    return side === "you" ? ours(F, a, runners, spots, marks, gk, w) : theirs(F, a, runners, spots, gk, w);
  }

  async function ours(F, a, runners, spots, marks, gk, w) {
    const rings = runners.map((p, i) => { const r = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.05, 30), new THREE.MeshBasicMaterial({ color: RING[i], side: THREE.DoubleSide, depthTest: false })); r.rotation.x = -Math.PI / 2; r.position.set(p.g.position.x, 0.06, p.g.position.z); r.renderOrder = 7; scene.add(r); return r; });
    c.cleanup(() => rings.forEach((r) => scene.remove(r)));
    F.look(0, 19, 44, 0, 0, 12, 2);
    const kinds = runners.map((_, i) => next("pass" + i, M.PASSES));
    c.say(c.SAY.pickPass);
    const i = await choose(T("Who gets the last pass?", "¿A quién das el último pase?"),
      () => `<div class="gz-opts">${runners.map((p, n) => `<button type="button" data-k="p" data-v="${n}" style="border-color:${CSS[n]}"><b style="color:${CSS[n]}">${p.num} ${p.name}</b><span>${L(kinds[n]).replace(/[¡!]/g, "")}</span><span>${spots[n].open} m ${T("of space", "de espacio")} · ${Math.round(Math.hypot(spots[n].x, spots[n].z))} m ${T("to goal", "a portería")}</span></button>`).join("")}</div>`,
      (k, v) => +v);
    rings.forEach((r) => scene.remove(r)); c.cleanup(null);
    const k = runners[i], spot = spots[i], kind = kinds[i], dest = F.W3(spot.x, 0, spot.z);
    c.banner(L(kind), "", 1.1);
    if (rng() < M.cutOut(spot.open)) {
      /* a marked man: the defender steps in */
      const d = marks[i], mid = ball.position.clone().lerp(dest, 0.75).setY(0.13);
      c.face(a, mid.x, mid.z); c.thud(16);
      const start = ball.position.clone();
      await anim(0.8, (f, dt) => { a.pose("kick", 0.45 + f * 0.55); ball.position.lerpVectors(start, mid, f); c.go(d, mid.x, mid.z, 9, dt); F.look(6, 7, 32, 0, 0, 12); });
      c.banner(T("CUT OUT!", "¡CORTADO!"), T(`Only ${spot.open} m of space.`, `Solo había ${spot.open} m de espacio.`), 1.8, "bad"); c.sound("ooh", 0.8); c.say(c.react("miss"));
      await c.hoof(F.s, d, "you");
      return;
    }
    await passTo(F, a, k, kind, dest); k.g.position.set(dest.x, 0, dest.z);
    if (!M.HIGH_PASS.includes(kind)) F.feet(k, 0.6);
    /* the keeper shows what he is doing, then you decide */
    const keeper = pick(["line", "rush", "rush", "left", "right"]), gz = keeper === "rush" ? Math.max(3.5, spot.z * 0.45) : 0.9, gx = keeper === "left" ? -1.5 : keeper === "right" ? 1.5 : keeper === "rush" ? spot.x * 0.45 : 0;
    await anim(0.8, (f, dt) => { F.move(gk, gx, gz, 14, dt); F.look(spot.x * 0.8 + 1, 7, spot.z + 14, spot.x * 0.25, 0, spot.z * 0.35, 4); });
    const q = F.W3(gx, 0, gz); gk.g.position.set(q.x, 0, q.z); c.face(gk, ball.position.x, ball.position.z); gk.pose("ready", 0);
    c.keep(F.s);
    const tell = { line: T("The keeper stays on his line.", "El portero se queda en la línea."), rush: T("The keeper is running out!", "¡El portero sale a por ti!"), left: T("The keeper leans to the left.", "El portero se va a la izquierda."), right: T("The keeper leans to the right.", "El portero se va a la derecha.") }[keeper];
    const moves = M.finishesFor(kind), set = { finish: null, zone: null, speed: 24 }, dist = Math.round(Math.hypot(spot.x, spot.z));
    c.say(c.SAY["keeper_" + (keeper === "left" || keeper === "right" ? "lean" : keeper)]);
    await choose(`🧤 ${tell}`, () => `
      <div class="gz-goal">${[[-1, 1, "↖"], [0, 1, "↑"], [1, 1, "↗"], [-1, 0, "↙"], [0, 0, "↓"], [1, 0, "↘"]].map(([x, h, t]) => `<button type="button" data-k="z" data-v="${x},${h}" class="${set.zone === `${x},${h}` ? "on" : ""}">${t}</button>`).join("")}</div>
      <div class="gz-chips">${moves.map((n) => `<button type="button" data-k="f" data-v="${n}" class="${set.finish === n ? "on" : ""}">${L(n)}</button>`).join("")}</div>
      <div class="gz-chips">${[16, 24, 32].map((v) => `<button type="button" data-k="s" data-v="${v}" class="${set.speed === v ? "on" : ""}">${v} m/s</button>`).join("")}</div>
      <p class="gz-count">${dist} m ÷ ${set.speed} m/s = ${(dist / set.speed).toFixed(1)} s</p>
      <button type="button" class="gz-go" data-k="go" ${set.zone && set.finish ? "" : "disabled"}>${set.zone && set.finish ? T("SHOOT", "CHUTAR") : T("Pick a corner and a shot", "Elige esquina y tiro")}</button>`,
      (key, v) => { if (key === "z") set.zone = v; else if (key === "f") set.finish = v; else if (key === "s") set.speed = +v; else if (set.zone && set.finish) return true; });
    const [x, h] = set.zone.split(",").map(Number), zone = { x, high: !!h };
    const result = window.__result || M.finishResult(c.match(), { finish: set.finish, zone, speed: set.speed, keeper, open: spot.open, dist }, rng);
    await shootAt(F, "you", k, gk, { finish: set.finish, zone, speed: set.speed, result });
    c.keep(0);
    if (result === "goal") { c.banner(T("GOAL!", "¡GOL!"), L(set.finish), 2, "good"); await c.goal("you", k); return; }
    const why = { save: T("The keeper read it.", "El portero lo adivinó."), post: T("Off the woodwork!", "¡Al palo!"), wide: T("Just wide.", "Fuera por poco."), over: T("Over the bar. Slower is more accurate.", "Alto. Más despacio es más preciso.") }[result];
    c.banner({ save: T("SAVED", "PARADÓN"), post: T("POST!", "¡AL PALO!"), wide: T("WIDE", "FUERA"), over: T("OVER", "ALTO") }[result], why, 2, "bad"); c.sound("ooh", 0.9); c.say(c.react(result === "save" ? "save" : result === "post" ? "post" : "miss"));
    await wait(0.6);
    if (result === "save" || result === "post") await c.hoof(F.s, null, "you");
  }

  async function theirs(F, a, runners, spots, gk, w) {
    const i = spots.reduce((b, sp, n) => (sp.open > spots[b].open ? n : b), 0), k = runners[i], spot = spots[i];
    const kind = next("theirPass", M.PASSES), dest = F.W3(spot.x, 0, spot.z);
    c.banner(L(kind), "", 1.1);
    await passTo(F, a, k, kind, dest); k.g.position.set(dest.x, 0, dest.z);
    if (!M.HIGH_PASS.includes(kind)) F.feet(k, 0.6);
    const shot = M.theirFinish(c.match(), kind, rng);
    k.g.rotation.y += shot.tell * 0.4 * (F.s > 0 ? -1 : 1);
    await anim(0.4, (f, dt) => { F.move(gk, 0, 1.2, 8, dt); F.look(spot.x * 0.8 + 1, 7, spot.z + 14, spot.x * 0.25, 0, spot.z * 0.35, 4); });
    gk.pose("ready", 0); c.keep(F.s);
    const side = shot.tell < 0 ? T("your left", "tu izquierda") : shot.tell > 0 ? T("your right", "tu derecha") : T("the middle", "el centro");
    c.say(c.SAY.keeperYou);
    const move = await choose(T("Your keeper! What now?", "¡Tu portero! ¿Qué haces?"), () => `
      <p class="gz-count">👀 ${T("The striker is shaping towards", "El delantero se perfila hacia")} <b>${side}</b>${shot.lofty ? `<br>${T("He glances up: maybe a chip…", "Levanta la vista: quizá una vaselina…")}` : ""}</p>
      <div class="gz-goal">${[[-1, 1, "↖"], [0, 1, "↑"], [1, 1, "↗"], [-1, 0, "↙"], [0, 0, "●"], [1, 0, "↘"]].map(([x, h, t]) => `<button type="button" data-k="d" data-v="${x},${h}">${t}</button>`).join("")}</div>
      <div class="gz-chips"><button type="button" data-k="r" data-v="rush">🏃 ${T("Rush out at him", "Salir a por él")}</button></div>`,
      (key, v) => (key === "r" ? "rush" : v));
    const dive = move === "rush" ? "rush" : { x: +move.split(",")[0], high: move.endsWith(",1") };
    const saved = rng() < M.saveChance(c.match(), shot, dive), result = window.__result || (saved ? "save" : rng() < 0.08 ? "wide" : "goal");
    if (dive === "rush") await anim(0.45, (f, dt) => { F.move(gk, spot.x * 0.7, spot.z * 0.6, 14, dt); F.look(spot.x * 0.7 + 1, 4.4, spot.z + 11, 0, 0.8, 0, 4); });
    const zone = { x: shot.x, high: shot.high };
    await shootAt(F, "opp", k, gk, { finish: shot.finish, zone, speed: shot.speed, result, dive });
    c.keep(0);
    if (result === "goal") { await c.goal("opp", k); return; }
    c.banner(result === "save" ? T("YOU SAVED IT!", "¡LO PARASTE!") : T("They miss!", "¡Fallan!"), L(shot.finish), 2, "good"); c.cheer(1.4); c.say(c.react(result === "save" ? "ourSave" : "theyMiss"));
    await wait(0.8);
    if (result === "save") await c.hoof(F.s, null, "opp");
  }

  return { chance };
}
