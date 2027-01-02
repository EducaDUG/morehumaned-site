/* Golazo Global Cup: watch the match from the stadium cameras; when the whistle goes, you take over.
   Set speed and direction (velocity) to score, build the wall, dive for penalties and answer the referee's maths stops.
   sim.js holds the rules, world.js builds the stadium and players, this file is the play. */
import { createGame } from "../../engine/pl-kit.js?v=8";
import { stage3d, keys } from "../../engine/pl-3d.js?v=2";
import { createMusic } from "../../engine/pl-music.js?v=5";
import * as M from "./sim.js?v=17";
import { makePlays } from "./plays.js?v=2";
import { makeCeremony } from "./ceremony.js?v=1";
import { CALLS, CHAT } from "./commentary.js?v=18";
import { stadium, makePlayers, makeBall, HALF_L } from "./world.js?v=14";

const G = createGame({ id: "golazo-cup", name: { en: "Golazo Global Cup", es: "Golazo Copa Mundial" }, levels: 4 });
const T = (en, es) => (G.lang === "es" ? es : en), L = T;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const qs = new URLSearchParams(location.search), SPEEDUP = +qs.get("fast") || 1;

/* every spoken sentence (recorded in Diego's voice with tools/record-voice.py golazo-cup) */
const SAY = {
    var: () => L("VAR check! The referee goes to the screen.", "¡Revisión del VAR! El árbitro va a la pantalla."),
    varPen: () => L("It's inside the area. Penalty!", "Es dentro del área. ¡Penalti!"),
    varFk: () => L("Outside the area. Free kick.", "Fuera del área. Tiro libre."),
  handVar: () => L("Handball? The referee goes to the screen.", "¿Mano? El árbitro va a la pantalla."),
  handPen: () => L("Handball! It is a penalty.", "¡Mano! Es penalti."),
  handNo: () => L("No handball. Play on.", "No hay mano. Sigan."),
  flag: () => L("Hold on. The flag is up!", "¡Un momento! ¡Bandera arriba!"),
  pickPass: () => L("You decide. Who gets the last pass?", "Tú decides. ¿A quién das el último pase?"),
  keeper_line: () => L("The keeper stays on the line. Pick your corner.", "El portero se queda en la línea. Elige tu esquina."),
  keeper_rush: () => L("The keeper is coming out! Think fast.", "¡Sale el portero! Piensa rápido."),
  keeper_lean: () => L("Look, the keeper is leaning to one side.", "Mira, el portero se va hacia un lado."),
  keeperYou: () => L("Now you are the keeper. What will you do?", "Ahora eres el portero. ¿Qué vas a hacer?"),
  offside: () => L("Offside! The goal does not count.", "¡Fuera de juego! El gol no vale."),
  welcome: () => L("Welcome to the Golazo Global Cup. Choose your national team.", "Bienvenido a la Copa Golazo. Elige tu selección nacional."),
  speed: () => L("Speed says how fast the ball goes, for example twenty five metres per second.", "La rapidez dice lo rápido que va el balón, por ejemplo veinticinco metros por segundo."),
  velocity: () => L("Velocity is speed with a direction. Change either one and the velocity changes.", "La velocidad es rapidez con dirección. Si cambias una de las dos, cambia la velocidad."),
  freekick: () => L("Free kick. Drag to aim, set the speed, and send the ball over the wall.", "Tiro libre. Arrastra para apuntar, elige la rapidez y pasa el balón por encima de la barrera."),
  penalty: () => L("Penalty. Aim for a corner. A faster ball gives the keeper less time.", "Penalti. Apunta a una esquina. Un balón más rápido deja menos tiempo al portero."),
  wall: () => L("Their free kick. How many players do you want in your wall?", "Tiro libre del rival. ¿Cuántos jugadores pones en la barrera?"),
  dive: () => L("Penalty against you. Watch the taker, then choose where to dive.", "Penalti en contra. Mira al lanzador y elige hacia dónde lanzarte."),
  goal: () => L("What a goal! The crowd goes wild.", "¡Qué golazo! La afición enloquece."),
  conceded: () => L("They scored. There is still time, keep fighting.", "Han marcado. Todavía hay tiempo, sigue luchando."),
  hitwall: () => L("Into the wall. Lift your direction or use more spin.", "En la barrera. Apunta más alto o dale más efecto."),
  over: () => L("Over the bar. Aim a little lower next time.", "Por encima del larguero. Apunta un poco más bajo."),
  saved: () => L("The keeper saved it. Go wider or hit it faster.", "Lo para el portero. Busca la esquina o pega más fuerte."),
  red: () => L("Red card! That team must play with one player fewer.", "¡Tarjeta roja! Ese equipo juega con un jugador menos."),
  half: () => L("Half time. Listen to those supporters.", "Descanso. Escucha a esa afición."),
  extra: () => L("It is a draw. We are going to extra time.", "Hay empate. Vamos a la prórroga."),
  shootout: () => L("Still level. The penalty shootout will decide it.", "Sigue el empate. Lo decidirá la tanda de penaltis."),
  win: () => L("You win the match! Now let us see the draw.", "¡Ganas el partido! Ahora veamos el sorteo."),
  lose: () => L("Out of the cup this time. Go again from the round of sixteen.", "Eliminado esta vez. Vuelve a empezar desde los octavos."),
  champion: () => L("Champions of the world! What a tournament you played.", "¡Campeones del mundo! Qué torneo has jugado."),
};

const store = { get(k) { try { return JSON.parse(localStorage.getItem("pl-golazo-" + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem("pl-golazo-" + k, JSON.stringify(v)); } catch {} } };

const S = await stage3d(G, { sky: 0x0d1433, fov: 50, shadow: 28 });
if (S) boot();

function boot() {
  const { THREE, scene, camera } = S;
  const W = stadium(S), make = makePlayers(S), ball = makeBall(S);
  const rng = M.mulberry((Date.now() ^ (Math.random() * 1e9)) >>> 0);
  camera.far = 800; camera.updateProjectionMatrix();

  /* ---------- time: everything is cancelled cleanly when you leave a match ---------- */
  let era = 0, tasks = [], now = 0;
  const task = (fn) => tasks.push({ era, fn });
  const anim = (dur, fn) => new Promise((res) => { let t = 0; task((dt) => { t += dt; const f = Math.min(1, t / dur); fn && fn(f, dt); if (f >= 1) res(); return f >= 1; }); });
  const wait = (s) => anim(s);
  let stage = null;
  let framing = null, cleanup = null; /* the maths view, and how to undo it if you leave in the middle */
  const reset = () => { if (cleanup) cleanup(); cleanup = null; era++; tasks = []; if (stage) { scene.remove(stage); stage = null; } G.closeScreen(); ui.innerHTML = ""; hud.hidden = true; banner(""); aimLine.visible = aimDot.visible = false; };

  /* ---------- camera ---------- */
  const cam = { p: new THREE.Vector3(30, 22, 30), look: new THREE.Vector3(), tp: new THREE.Vector3(30, 22, 30), tl: new THREE.Vector3(), k: 3 };
  const shot = (p, l, k = 3) => { cam.tp.set(...p); cam.tl.set(...l); cam.k = k; };
  /* scene changes dissolve: a copy of the last picture lies on top and fades away */
  const glass = document.createElement("canvas"), gx = glass.getContext("2d"), view = G.stage.querySelector("canvas");
  glass.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0"; view.after(glass);
  let fading = 0;
  let cuts = 0;
  const fade = () => { cuts++; if (fading <= 0 && glass.width > 1) { fading = 1; glass.style.opacity = 1; } };
  const blend = () => {
    let last = performance.now();
    const f = (n) => {
      const dt = Math.min(0.05, (n - last) / 1000); last = n;
      if (fading > 0) { fading -= dt / 0.6; const k = Math.max(0, fading); glass.style.opacity = k * k * (3 - 2 * k); }
      else { const w = view.width >> 1, h = view.height >> 1; if (w && h) { if (glass.width !== w || glass.height !== h) { glass.width = w; glass.height = h; } gx.drawImage(view, 0, 0, w, h); } }
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  };
  const cut = (p, l) => { fade(); shot(p, l); cam.p.copy(cam.tp); cam.look.copy(cam.tl); };

  /* ---------- sound: a crowd that swells, drums and the whistle ---------- */
  let ac = null, out = null, meter = null, roarBuf = null, crowdGain = null, crowdOn = false;
  const audio = () => {
    if (ac) return ac; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ac = new AC(); out = ac.createGain(); out.gain.value = G.sfx.isOn() ? 1 : 0;
    const limit = ac.createDynamicsCompressor(); meter = ac.createAnalyser(); out.connect(limit); limit.connect(meter); meter.connect(ac.destination);
    crowdGain = ac.createGain(); crowdGain.gain.value = 0; crowdGain.connect(out);
    for (const name of CROWD) fetch(`crowd/${name}.mp3`).then((r) => r.arrayBuffer()).then((d) => ac.decodeAudioData(d, (buf) => {
      sounds[name] = buf;
      })).catch(() => {});
    rumble();
    return ac;
  };
  /* brown noise: the sound of thousands of voices far off */
  let tone_ = null, swell = 1, swellTo = 1, swellIn = 0, tension = 0;
  const rumble = () => {
    const buf = ac.createBuffer(2, ac.sampleRate * 7, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); let v = 0; for (let i = 0; i < d.length; i++) { v = (v + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = v * 3.2; }
      /* join the ends so the loop never clicks */
      const n = ac.sampleRate >> 2; for (let i = 0; i < n; i++) { const k = i / n; d[i] = d[i] * k + d[d.length - n + i] * (1 - k); } }
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true; src.loopEnd = buf.duration - 0.25;
    tone_ = ac.createBiquadFilter(); tone_.type = "lowpass"; tone_.frequency.value = 600; src.connect(tone_); tone_.connect(crowdGain); src.start();
  };
  /* a rumble of thousands, with chants, claps and reactions that never come in the same order */
  const CROWD = ["bed", "chant1", "chant2", "chant3", "chant4", "clapping", "ooh", "aww"], sounds = {}, last = [];
  let chants = null, chantIn = 2, party = 0;
  const sound = (name, vol, rate = 1, delay = 0) => {
    if (!ac || !sounds[name] || !G.sfx.isOn()) return 0;
    if (!chants) { chants = ac.createGain(); chants.connect(out); }
    const src = ac.createBufferSource(), g = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
    src.buffer = sounds[name]; src.playbackRate.value = rate; g.gain.value = vol; src.connect(g);
    if (pan) { pan.pan.value = (Math.random() - 0.5) * 0.9; g.connect(pan); pan.connect(chants); } else g.connect(chants);
    src.start(ac.currentTime + delay); return sounds[name].duration / rate + delay;
  };
  const sing = (vol) => {
    const pool = ["chant1", "chant2", "chant3", "chant4", "clapping"].filter((n) => !last.includes(n) && sounds[n]); if (!pool.length) return 0;
    const name = pool[Math.floor(Math.random() * pool.length)];
    last.push(name); if (last.length > 2) last.shift();
    return sound(name, vol, 0.95 + Math.random() * 0.1);
  };
  const crowd = (dt) => {
    if (!ac) return;
    party = Math.max(0, party - dt / 11);
    if ((swellIn -= dt) <= 0) { swellTo = 0.6 + Math.random() * 0.85; swellIn = 1.2 + Math.random() * 3; }
    swell += (swellTo - swell) * Math.min(1, dt * 1.1);
    /* louder as the ball nears either penalty area */
    const near = period ? clamp((Math.abs(ball.position.z) - 12) / 30, 0, 1) : 0;
    crowdGain.gain.value = crowdOn ? 0.3 * swell * (1 + 1.5 * near) + tension * 0.3 + (roar - 0.3) * 0.25 + party * 0.45 : 0;
    if (tone_) tone_.frequency.value = 520 + 260 * swell + 800 * near + 700 * Math.max(tension, party);
    if (chants) chants.gain.value = crowdOn ? 1 : 0;
    /* singing only when there is something to sing about: after a goal and at the breaks */
    if (!crowdOn || (period && party < 0.25)) { chantIn = 0.4; return; }
    if ((chantIn -= dt) > 0) return;
    const lasts = sing(party > 0.25 ? 0.75 : 0.35);
    chantIn = lasts ? lasts * 0.85 : 1;
  };
  const tone = (f, dur, vol, type = "sine", delay = 0, f2) => { if (!ac || !G.sfx.isOn()) return; const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05); };
  /* a pea whistle: two shrill notes with a fast trill. One blast for a foul or penalty, two for a goal, three to end a half */
  const whistle = (n = 1, long = 0.55) => {
    if (!ac || !G.sfx.isOn()) return;
    for (let i = 0; i < n; i++) {
      const t = ac.currentTime + 0.02 + i * (long + 0.14), g = ac.createGain(), lfo = ac.createOscillator(), depth = ac.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.02); g.gain.setValueAtTime(0.3, t + long - 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + long); g.connect(out);
      lfo.frequency.value = 34; depth.gain.value = 140; lfo.connect(depth); lfo.start(t); lfo.stop(t + long);
      for (const f of [2150, 2520]) { const o = ac.createOscillator(); o.type = "triangle"; o.frequency.value = f; depth.connect(o.frequency); o.connect(g); o.start(t); o.stop(t + long + 0.05); }
    }
  };
  /* the whole stadium erupting: a wall of voices that swells, holds and dies away, with horns and drums */
  const eruption = (yours) => {
    if (!ac || !G.sfx.isOn()) return;
    if (!roarBuf) { roarBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = roarBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = ac.currentTime, peak = yours ? 0.75 : 0.22, len = yours ? 6.5 : 3;
    for (const [f, q, v] of [[520, 0.8, 1], [1100, 1.2, 0.8], [2300, 1.6, 0.35]]) {
      const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = roarBuf; src.loop = true; bp.type = "bandpass"; bp.Q.value = q;
      bp.frequency.setValueAtTime(f * 0.7, t); bp.frequency.linearRampToValueAtTime(yours ? f * 1.15 : f * 0.55, t + 0.7);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak * v * 2, t + 0.3); g.gain.setValueAtTime(peak * v * 1.6, t + len * 0.55); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      src.connect(bp); bp.connect(g); g.connect(out); src.start(t, Math.random()); src.stop(t + len + 0.1);
    }
    if (!yours) return;
    for (const d of [0.25, 1.5, 2.75]) for (const f of [233, 294, 350]) tone(f, 0.9, 0.07, "sawtooth", d);
    for (let k = 0; k < 14; k++) tone(95, 0.16, 0.22, "sine", 0.4 + k * 0.36 + (k % 3 === 2 ? 0.12 : 0), 50);
  };
  const thud = (v) => tone(150, 0.16, clamp(v / 60, 0.2, 0.6), "triangle", 0, 45);
  let roar = 0.3;
  const cheer = (v) => { roar = Math.max(roar, v); W.cheer(v); };
  G.sfx.onChange((on) => { if (out) out.gain.value = on ? 1 : 0; if (!on) hush(); });
  const music = createMusic(G, { vol: 0.3 });
  const wake = () => { audio(); if (ac && ac.state !== "running") ac.resume(); };
  for (const ev of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) addEventListener(ev, wake, { capture: true, passive: true });
  addEventListener("click", () => { if (!primed) { primed = true; tune("theme"); } else if (!crowdOn && !playing) music.start(); }, { capture: true });
  /* broadcast music for the big moments (tools/golazo-music.py): one player, the background loop steps aside */
  const tv = new Audio(); tv.volume = 0.6; let playing = "", primed = false;
  /* each moment has its own set of songs, and every one is heard before any repeats */
  const SETS = { theme: ["dance1", "theme", "dance2", "dance5"], entrance: ["entrance", "dance3", "dance6"], break: ["dance4", "break", "dance7", "dance8"], draw: ["draw", "dance2", "dance8"], win: ["win", "dance3", "dance6", "dance1"], next: ["dance1", "dance2", "dance3", "dance4", "dance5", "dance6", "dance7", "dance8", "theme"] };
  const songs = {};
  const tune = (name) => {
    tv.pause(); playing = ""; if (!G.sfx.isOn()) return;
    const set = SETS[name];
    if (set) { if (!songs[name] || !songs[name].length) songs[name] = [...set].sort(() => Math.random() - 0.5); name = songs[name].pop(); }
    music.stop && music.stop(); playing = name; tv.src = `music/${name}.mp3`; tv.play().catch(() => {});
  };
  const tuneOff = () => { tv.pause(); playing = ""; };
  tv.onended = () => { playing = ""; if (!crowdOn) tune("next"); };
  G.sfx.onChange(() => { if (!G.sfx.isOn()) tuneOff(); });
  const crowdMode = (on) => { crowdOn = on; if (on) { tuneOff(); music.stop && music.stop(); } else if (!playing) music.start(); };

  /* ---------- your own recorded voice ---------- */
  const clips = { en: {}, es: {} }, voice = new Audio();
  fetch("audio/captions.json").then((r) => r.json()).then((j) => { for (const l in j) for (const k in j[l]) clips[l][j[l][k]] = `audio/${l}-${k}.mp3`; }).catch(() => {});
  let queue = [];
  const hush = () => { queue = []; voice.pause(); };
  const next = () => { const text = queue.shift(); if (!text) return; const src = clips[G.lang][text]; if (!src) return next(); voice.src = src; voice.play().catch(() => {}); };
  voice.onended = next;
  /* say one or more lines, one after the other */
  const say = (...lines) => { hush(); if (!G.sfx.isOn()) return; queue = lines.map((f) => (typeof f === "function" ? f() : f)); next(); };
  const call = (kind, t) => () => CALLS[kind](t)[G.lang === "es" ? 1 : 0];

  /* a shuffled bag for each moment: every remark is heard before any comes round again */
  const bags = {};
  const react = (kind) => {
    if (!bags[kind] || !bags[kind].length) bags[kind] = CHAT[kind].map((l) => [Math.random(), l]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const line = bags[kind].pop(); return () => line[G.lang === "es" ? 1 : 0];
  };
  /* a passing remark, only when nothing else is being said */
  const chat = (kind) => { if (G.sfx.isOn() && !queue.length && (voice.paused || voice.ended)) say(react(kind)); };
  let chatIn = 4;

  /* ---------- screen furniture ---------- */
  const el = (cls, html = "") => { const d = G.el(html, cls); G.stage.append(d); return d; };
  const hud = el("gz-hud"), ui = el("gz-ui"), note = el("gz-banner");
  hud.hidden = true;
  let bannerT = 0;
  function banner(text, sub = "", secs = 2.4, cls = "") { note.className = "gz-banner" + (text ? " on " + cls : ""); note.innerHTML = text ? `<b>${text}</b>${sub ? `<span>${sub}</span>` : ""}` : ""; bannerT = secs; }
  const press = (html, cls = "gz-panel") => new Promise((res) => { ui.innerHTML = `<div class="${cls}">${html}</div>`; const mine = era; ui.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => { if (mine !== era) return; G.sfx.play("click"); ui.innerHTML = ""; res(b.dataset.v); })); });
  const flag = (t) => `<img class="gz-flag" alt="" src="flags/${t.id}.png">`;
  M.TEAMS.forEach((t) => W.flagPic(t.id));
  const nm = (t) => (G.lang === "es" ? t.es : t.en);

  /* ---------- aiming gear ---------- */
  const aimGeo = new THREE.BufferGeometry(); aimGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(600), 3));
  const aimLine = new THREE.Points(aimGeo, new THREE.PointsMaterial({ color: 0xfff27a, size: 0.17 })); aimLine.frustumCulled = false; scene.add(aimLine);
  const aimDot = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.34, 28), new THREE.MeshBasicMaterial({ color: 0xff3d68, side: THREE.DoubleSide, depthTest: false, transparent: true })); aimDot.renderOrder = 9; scene.add(aimDot);
  aimLine.visible = aimDot.visible = false;

  /* ---------- the teams on the pitch ---------- */
  let sides = { you: [], opp: [] }, ref = null, extras = [];
  const SHAPE = [[0, 3], [-22, 22], [-8, 19], [8, 19], [22, 22], [-23, 46], [-8, 42], [8, 42], [23, 46], [-9, 62], [9, 62]];
  const dirOf = (side) => (side === "you" ? -1 : 1);
  const other = (side) => (side === "you" ? "opp" : "you");
  const clearPlayers = () => { [...sides.you, ...sides.opp, ...extras, ref].forEach((p) => p && p.remove()); sides = { you: [], opp: [] }; extras = []; ref = null; };
  const footballer = (t, i, seed, k = t.home, keeper = "#3ddc84") => make({ ...(i === 0 ? { kit: keeper, trim: "#1a1c22", shorts: "#1a1c22", socks: keeper } : k), look: t.look, name: t.names[i], num: i === 0 ? 1 : i + 1, seed, keeper: i === 0 });
  function teamsOn(you, opp) {
    clearPlayers();
    const k = M.matchKits(you, opp, store.get("kit") === "away" ? "away" : "home");
    const KEEP = ["#3ddc84", "#ff7a1a", "#b44bff", "#19c2d6", "#ff4fa0"], g1 = M.spare(KEEP, [k.you, k.opp]), g2 = M.spare(KEEP, [k.you, k.opp, { kit: g1 }]);
    sides.you = you.names.map((_, i) => footballer(you, i, i * 3 + you.rating, k.you, g1)); sides.opp = opp.names.map((_, i) => footballer(opp, i, i * 5 + opp.rating + 1, k.opp, g2));
    ref = make({ kit: M.spare(["#ffe94a", "#15171c", "#19c2d6", "#ff4fa0"], [k.you, k.opp, { kit: g1 }, { kit: g2 }]), trim: "#111111", shorts: "#15171c", look: "mix", name: "REF", num: "", seed: 6 });
    ref.g.position.set(6, 0, 6); W.dress({ ...you, ...k.you }, { ...opp, ...k.opp });
    benches([[you, k.you], [opp, k.opp]]);
    assistants = [34.6, -34.6].map((x, i) => {
      const a = make({ kit: "#ffe94a", trim: "#111111", shorts: "#15171c", look: "mix", name: "", num: "", seed: 11 + i });
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.6, 6), new THREE.MeshBasicMaterial({ color: 0xdddddd })); stick.position.y = -0.55;
      const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.02), new THREE.MeshBasicMaterial({ color: 0xff5a1f })); cloth.position.set(0.19, -0.72, 0); a.limbs.R.el.add(stick, cloth);
      a.g.position.set(x, 0, i ? -20 : 20); a.g.rotation.y = i ? Math.PI / 2 : -Math.PI / 2; extras.push(a); return a;
    });
  }
  /* the dugouts on one touchline: substitutes sitting, and a coach in a suit and tie on his feet */
  let coaches = [];
  function benches(teams) {
    coaches = []; subs = { you: [], opp: [] };
    teams.forEach(([t, kit], j) => {
      const z = j ? 9 : -9, hut = new THREE.Group(); scene.add(hut); extras.push({ remove: () => scene.remove(hut) });
      const box = (w, h, d, c, x, y, zz, o = {}) => { const mm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o })); mm.position.set(x, y, zz); hut.add(mm); return mm; };
      box(0.55, 0.45, 5, 0x232a3d, -37.15, 0.22, z); box(0.12, 0.9, 5, kit.kit, -37.45, 0.9, z);
      box(0.08, 1.7, 5.3, 0x9fd4ff, -37.65, 0.95, z, { transparent: true, opacity: 0.22, depthWrite: false }); box(1.5, 0.08, 5.3, 0x9fd4ff, -36.95, 1.85, z, { transparent: true, opacity: 0.3, depthWrite: false });
      for (const e of [-2.65, 2.65]) box(1.5, 0.08, 0.08, 0xdfe6f5, -36.95, 1.85, z + e);
      for (let i = 0; i < 4; i++) { const sub = make({ kit: j ? "#c6ff3d" : "#ff8a2a", trim: "#1a1c22", shorts: kit.shorts, socks: kit.socks, look: t.look, name: "", num: "", seed: t.rating + i * 7 }); sub.g.position.set(-37.0, 0, z - 1.8 + i * 1.2); sub.g.rotation.y = Math.PI / 2; sub.pose("sit"); extras.push(sub); subs[j ? "opp" : "you"].push(sub); }
      const coach = make({ kit: j ? "#2b2f38" : "#1b2442", trim: "#f4f4f4", shorts: j ? "#22252d" : "#141b33", socks: j ? "#22252d" : "#141b33", look: t.look, name: "", num: "", seed: t.rating + 3 + j, suit: kit.kit });
      coach.g.position.set(-35.3, 0, z + 1); coach.g.rotation.y = Math.PI / 2; coach.base = z; coach.team = t; extras.push(coach); coaches.push(coach);
    });
  }
  /* pacing the technical area, pointing and calling to his players */
  function coachLive(dt) {
    coaches.forEach((c, j) => {
      const goalZ = c.base + clamp(ball.position.z * 0.06, -2.5, 2.5), beat = (now * 0.45 + j * 0.5) % 1;
      if (Math.abs(c.g.position.z - goalZ) > 0.5 && beat < 0.3) { go(c, -35.3, goalZ, 1.4, dt); return; }
      c.pose("stand"); c.g.rotation.y = Math.PI / 2 + Math.sin(now * 0.8 + j) * 0.35;
      const arm = c.limbs.R, both = beat > 0.72;
      arm.sh.rotation.set(-1.45 + Math.sin(now * 6) * 0.18, 0, arm.sx * 0.25); arm.el.rotation.x = -0.25 - Math.max(0, Math.sin(now * 6)) * 0.5;
      if (both) { const l = c.limbs.L; l.sh.rotation.set(-1.2 - Math.sin(now * 6) * 0.2, 0, l.sx * 0.5); l.el.rotation.x = -0.6; }
      c.torso.rotation.x = 0.12;
    });
  }
  const ORDERS = [["Push up!", "¡Subid líneas!"], ["Mark your player!", "¡Cada uno a su marca!"], ["Use the wings!", "¡Por las bandas!"], ["Keep the ball!", "¡Tened el balón!"], ["Shoot when you can!", "¡Disparad cuando podáis!"], ["Get back quickly!", "¡Replegaos rápido!"]];
  /* the TV director cuts to the bench for a few seconds */
  function toBench() {
    play.benchSide = play.benchSide ? 0 : 1; const c = coaches[play.benchSide]; if (!c) return;
    play.benchT = 3.6; const line = ORDERS[Math.floor(Math.random() * ORDERS.length)];
    cut([-31.4, 2.1, c.base + 3.4], [-35.8, 1.25, c.base - 0.1]);
    banner(T(`${c.team.en}'s coach`, `El míster de ${c.team.es}`), `“${line[G.lang === "es" ? 1 : 0]}”`, 3.2); chat("bench");
  }
  const onPitch = (side) => sides[side].filter((p) => p.g.visible);
  const face = (p, x, z) => (p.g.rotation.y = Math.atan2(x - p.g.position.x, z - p.g.position.z));
  const put = (p, x, z, lx, lz) => { p.g.position.set(x, 0, z); if (lx !== undefined) face(p, lx, lz); p.pose("stand"); };
  /* walk or run towards a point; returns the distance left */
  function go(p, x, z, v, dt) {
    const dx = x - p.g.position.x, dz = z - p.g.position.z, d = Math.hypot(dx, dz);
    let step = 0;
    if (d > 0.15) {
      /* turn into the run first, then push off, and ease down on arrival: nobody runs backwards or stops dead */
      let a = Math.atan2(dx, dz) - p.g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a));
      const turned = a * Math.min(1, dt * 12); p.g.rotation.y += turned;
      step = Math.min(d, v * dt, (1.6 + d * 4) * dt) * clamp(Math.cos(a - turned), 0.15, 1);
      p.g.position.x += (dx / d) * step; p.g.position.z += (dz / d) * step;
    }
    p.run(dt, dt ? step / dt : 0); return d - step;
  }

  /* ---------- open play you watch ---------- */
  const play = { on: false, carrier: null, side: "you", fly: null, hold: 1, drive: null, camI: 0, camT: 0, ko: 0 };
  function kickoff(side) {
    fade();
    for (const s of ["you", "opp"]) sides[s].forEach((p, i) => { const d = dirOf(s); put(p, SHAPE[i][0] * -d, d * (-HALF_L + Math.min(SHAPE[i][1] * 0.82, 50)), 0, 0); });
    play.side = side; play.carrier = onPitch(side).at(-1); play.fly = null; play.wind = null; play.hold = 1.2; play.drive = null; play.ko = 3.5;
    /* the kick-off is a pass: the taker stands over the ball and a teammate waits just behind */
    const d = dirOf(side), mate = onPitch(side).at(-2), mx = -5, mz = -d * 6, len = Math.hypot(mx, mz);
    put(mate, mx, mz, 0, 0); put(play.carrier, (-mx / len) * 0.55, (-mz / len) * 0.55, mx, mz); ball.position.set(0, 0.13, 0); play.tap = mate; play.hold = 1.1;
  }
  /* the keeper restarts, with both teams set in their shape */
  function keeperBall(side) {
    fade(); play.side = side; play.fly = null; play.wind = null; play.tap = null; play.drive = null; play.ko = 0; play.hold = 1.4; ball.position.set(0, 0.13, -dirOf(side) * (HALF_L - 6));
    for (const s of ["you", "opp"]) { const lines = block(s), sd = dirOf(s); sides[s].forEach((p, i) => { const row = i === 0 ? 5 : i < 5 ? lines.back : i < 9 ? lines.mid : lines.fwd; put(p, SHAPE[i][0] * -sd, sd * (row - HALF_L), 0, ball.position.z); }); }
    play.carrier = sides[side][0];
  }
  const passTo = (to, side) => { play.tap = null; const a = ball.position.clone(), d = Math.hypot(to.g.position.x - a.x, to.g.position.z - a.z); play.fly = { a, to, t: 0, dur: clamp(d / 17, 0.25, 1.4), hi: d > 24 ? 3.5 : 0.25 }; play.side = side; play.carrier = null; thud(14); };
  const nearest = (list, x, z) => list.reduce((b, p) => (!b || Math.hypot(p.g.position.x - x, p.g.position.z - z) < Math.hypot(b.g.position.x - x, b.g.position.z - z) ? p : b), null);
  const turn = (p, x, z, dt) => { let a = Math.atan2(x - p.g.position.x, z - p.g.position.z) - p.g.rotation.y; p.g.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 16); };
  /* nobody passes behind their own back: turn to the target, swing, then the ball goes */
  const wind = (to, side) => { if (play.carrier) play.wind = { p: play.carrier, to, side, t: 0 }; else passTo(to, side); };
  /* a compact team block that moves with the ball. Distances run from a team's own goal line.
     The back line holds outside its own area and only drops in when the ball gets there */
  function block(s) {
    const own = (z) => z * dirOf(s) + HALF_L, ball_ = own(ball.position.z), att = s === play.side;
    let back = clamp(ball_ * 0.65 - (att ? 9 : 17) + 14, 18.5, 56);
    if (ball_ < back + 5) back = clamp(ball_ - 5, 9, back);
    return { back, mid: back + (att ? 16 : 14), fwd: back + (att ? 30 : 26) };
  }
  function openPlay(dt) {
    const c = play.carrier, b = ball.position, dr = play.drive, d = dirOf(play.side);
    if (play.fly) {
      const f = play.fly; f.t += dt; const k = Math.min(1, f.t / f.dur), to = f.to.g.position;
      b.set(lerp(f.a.x, to.x, k), 0.13 + Math.sin(k * Math.PI) * f.hi, lerp(f.a.z, to.z + d * 0.5, k));
      if (k >= 1) { play.fly = null; play.carrier = f.to; play.hold = 0.5 + Math.random() * 1.1; }
    } else if (play.wind) {
      const k = play.wind, p = k.p; k.t += dt; turn(p, k.to.g.position.x, k.to.g.position.z, dt);
      const yaw = p.g.rotation.y; b.set(p.g.position.x + Math.sin(yaw) * 0.55, 0.13, p.g.position.z + Math.cos(yaw) * 0.55);
      if (k.t >= 0.32) { play.wind = null; face(p, k.to.g.position.x, k.to.g.position.z); passTo(k.to, k.side); }
    } else if (play.tap && c) {
      play.hold -= dt; b.set(0, 0.13, 0);
      if (play.hold <= 0) wind(play.tap, play.side);
    } else if (c) {
      play.hold -= dt; const yaw = c.g.rotation.y;
      b.set(c.g.position.x + Math.sin(yaw) * 0.55, 0.13 + Math.abs(Math.sin(now * 9)) * 0.06, c.g.position.z + Math.cos(yaw) * 0.55);
      if (play.hold <= 0 && !dr) {
        const mates = onPitch(play.side).filter((p) => p !== c && p !== sides[play.side][0]);
        if (Math.random() < 0.2) wind(nearest(onPitch(other(play.side)), b.x + (Math.random() * 16 - 8), b.z + d * 8), other(play.side));
        else { const fwd = mates.filter((p) => (p.g.position.z - c.g.position.z) * d > -4 !== play.ko > 0); /* the kick-off goes backwards */ wind((fwd.length ? fwd : mates)[Math.floor(Math.random() * (fwd.length || mates.length))], play.side); }
      }
    }
    play.ko -= dt;
    for (const s of ["you", "opp"]) {
      const lines = block(s), sd = dirOf(s), team = onPitch(s), chaser = s !== play.side ? nearest(team.slice(1), b.x, b.z) : null;
      sides[s].forEach((p, i) => {
        if (!p.g.visible) return;
        const row = i < 5 ? lines.back : i < 9 ? lines.mid : lines.fwd;
        let x = SHAPE[i][0] * -sd + b.x * 0.28, z = sd * (row + (i === 1 || i === 4 ? 3 : 0) - HALF_L), v = 3.6;
        if (i === 0) { x = clamp(b.x * 0.12, -3, 3); z = sd * (-HALF_L + 1.6 + clamp((b.z * sd + HALF_L) * 0.04, 0, 3)); v = 2.5; }
        x += Math.sin(now * 0.7 + i * 2.1 + sd) * 2.4; z = clamp(z + Math.cos(now * 0.55 + i) * 2.4, -HALF_L + 1, HALF_L - 1); x = clamp(x, -32, 32);
        if (play.ko > 0 && p !== play.carrier && z * sd > -1) z = -sd; /* everyone starts in their own half */
        if (p === chaser && play.ko <= 0) { x = b.x; z = b.z; v = 5.9; }
        if (p === play.carrier) { x = dr ? dr.x : clamp(p.g.position.x + Math.sin(now + i) * 5, -28, 28); z = dr ? dr.z : play.ko > 0 ? p.g.position.z : clamp(p.g.position.z + sd * 9, -44, 44); v = dr ? 7 : 4.6; }
        if (play.fly && p === play.fly.to) { x = p.g.position.x; z = p.g.position.z; } /* waits and watches it arrive */
        if (play.tap && (p === play.carrier || p === play.tap) && !play.wind) { p.pose("stand"); face(p, b.x, b.z); return; }
        if (play.wind && p === play.wind.p) { p.pose("kick", 0.2 + Math.min(1, play.wind.t / 0.32) * 0.55); return; }
        const off = Math.hypot(x - p.g.position.x, z - p.g.position.z);
        if (i === 0 && p !== play.carrier && off < 4) { /* the keeper side-steps with his eyes on the ball */
          const step = off < 0.2 ? 0 : Math.min(off, v * dt, (0.6 + off * 3) * dt);
          if (step) { p.g.position.x += ((x - p.g.position.x) / off) * step; p.g.position.z += ((z - p.g.position.z) / off) * step; p.run(dt, step / dt); } else p.pose("stand");
          turn(p, b.x, b.z, dt); return;
        }
        if (go(p, x, z, v, dt) < 0.3) turn(p, b.x, b.z, dt);
      });
    }
    /* referee keeps up, a few metres off the ball */
    if (go(ref, b.x + 7, b.z + 5, 4.8, dt) < 0.4) face(ref, b.x, b.z);
    cameras(dt);
  }
  const ANGLES = [
    (b, d) => [[-33, 15, b.z * 0.85], [b.x * 0.6, 0.5, b.z]],            /* television side camera */
    (b, d) => [[b.x * 0.8, 5.5, b.z - d * 15], [b.x * 0.6, 1, b.z + d * 12]], /* behind the attack */
    (b, d) => [[b.x + 16, 4.2, b.z + d * 9], [b.x, 1, b.z]],           /* pitch-side close-up */
    (b, d) => [[b.x * 0.4 - 14, 30, b.z - d * 26], [b.x * 0.4, 0, b.z + d * 6]], /* high drone */
  ];
  function cameras(dt) {
    if (play.benchT > 0) {
      play.benchT -= dt; const c = coaches[play.benchSide];
      shot([-31.8, 1.95, c.base + 2.6], [-35.8, 1.25, c.g.position.z - 0.4], 1.2);
      if (play.benchT <= 0) play.camT = 0;
      return;
    }
    play.camT -= dt;
    if (play.camT <= 0) { play.camI = (play.camI + 1) % ANGLES.length; play.camT = 3.6; const [p, l] = ANGLES[play.camI](ball.position, dirOf(play.side)); cut(p, l); }
    const [p, l] = ANGLES[play.camI](ball.position, dirOf(play.side)); shot(p, l, 2.2);
  }

  /* ---------- skip: replays, VAR and cards can be run through fast ---------- */
  let ff = 1, reviewing = 0, skipBtn = null, keepGoal = 0;
  const skipOn = () => {
    if (reviewing++) return;
    skipBtn = el("gz-ff"); skipBtn.innerHTML = `<button type="button">⏭ ${T("Skip", "Saltar")}</button>`;
    skipBtn.firstChild.onclick = () => { ff = 9; hush(); tuneOff(); skipBtn.hidden = true; };
  };
  const skipOff = () => { if (reviewing && --reviewing) return; reviewing = 0; ff = 1; skipBtn && skipBtn.remove(); skipBtn = null; };

  /* ---------- the scoreboard and the match clock ---------- */
  let m = null, cup = null, clock = 0, period = null, stats = null, focus = 0;
  function board() {
    const added = period && clock > M.PERIODS[m.period].to, to = added ? M.PERIODS[m.period].to : 0;
    const t = m.shoot ? T("Penalties", "Penaltis") : added ? `${to}+${Math.max(1, Math.ceil(clock - to))}′` : `${Math.floor(clock)}′`;
    const team = (t, n) => `<span class="gz-team"><b>${t.id}</b><span class="gz-reds" title="${n}">${"<i></i>".repeat(Math.max(0, 11 - n))}</span></span>`;
    const html = `<button type="button" class="gz-x" aria-label="${T("Back to menu", "Volver al menú")}">‹</button><div class="gz-score">${flag(m.you)}${team(m.you, m.men.you)}<strong>${m.goals.you}-${m.goals.opp}</strong>${team(m.opp, m.men.opp)}${flag(m.opp)}</div><div class="gz-clock">${t}</div>${m.shoot ? `<div class="gz-dots">${m.shoot.dots.you}<br>${m.shoot.dots.opp}</div>` : ""}`;
    if (hud.last !== html) { hud.innerHTML = hud.last = html; hud.querySelector(".gz-x").onclick = leave; }
  }
  async function leave() {
    if (hud.asking) return; hud.asking = true; G.paused = true;
    const s = G.screen(`<h2>${T("Leave this match?", "¿Salir del partido?")}</h2><button class="pk-btn alt" data-a="stay">${T("Keep playing", "Seguir")}</button><button class="pk-btn" data-a="go">${T("Main menu", "Menú principal")}</button>`);
    s.querySelector("[data-a=stay]").onclick = () => { G.closeScreen(); G.paused = false; hud.asking = false; };
    s.querySelector("[data-a=go]").onclick = () => { G.paused = false; hud.asking = false; title(); };
  }
  /* stoppage time runs more slowly and never passes the limit: 10 minutes in the second half, 5 otherwise */
  const lastMinute = () => M.PERIODS[m.period].to + (m.period === 1 ? 10 : 5);
  function tick(dt, cap = Infinity) {
    const P = M.PERIODS[m.period], rate = (P.to - P.from) / P.secs, next = clock + dt * rate * (clock >= P.to ? 0.2 : 1);
    clock = Math.max(clock, Math.min(cap, next, lastMinute()));
  }
  async function playTo(minute, drive) {
    const P = M.PERIODS[m.period], rate = (P.to - P.from) / P.secs;
    play.on = true; play.camT = 0; minute = Math.min(minute, lastMinute());
    let open = 0; /* always a moment of real play before the next whistle */
    play.benchT = 0;
    await new Promise((res) => task((dt) => {
      open += dt; tick(dt, clock < minute ? minute : Infinity); openPlay(dt); coachLive(dt); linesLive(dt);
      /* once a half, a look at the bench */
      if (period && play.benched !== period && !play.drive && !play.fly && open > 0.8 && clock > P.from + 6 && (minute - clock) / rate > 1.5) { play.benched = period; toBench(); }
      if (drive && !play.drive && (minute - clock) / rate < 2.6) { play.drive = drive; const who = nearest(onPitch(drive.side).slice(1), drive.x, drive.z); wind(who, drive.side); }
      if (clock >= minute && open > 1.2) { res(); return true; }
    }));
    play.on = false;
  }

  /* ---------- score and celebrations ---------- */
  let erupted = false, celebrating = 0;
  const erupt = (side) => {
    if (erupted) return; erupted = true; tension = 0; whistle(2, 0.4);
    cheer(1.6); eruption(side === "you"); if (side === "you") { party = 1; sound("chant1", 0.8, 1.04, 1.2); sound("clapping", 0.5, 1, 3); chantIn = 9; } else { sound("aww", 0.8, 1, 0.2); chantIn = 7; }
  };
  /* lift or lower a tumbling body so its lowest point rests on the grass */
  const rest = (p) => { p.body.position.y = 0; p.g.updateMatrixWorld(true); p.body.position.y = 0.02 - new THREE.Box3().setFromObject(p.body).min.y; };
  const arms = (p, x, z) => ["L", "R"].forEach((id) => { const l = p.limbs[id]; l.sh.rotation.set(x, 0, l.sx * z); l.el.rotation.x = -0.2; });
  /* a whole turn backwards about the hips, with a jump under it */
  const flip = (p, f) => { const a = -f * Math.PI * 2, h = 0.95; p.pose("stand"); arms(p, -2.6, 0.3); p.body.rotation.x = a; p.body.position.set(0, h + Math.sin(f * Math.PI) * 1.25 - h * Math.cos(a), -h * Math.sin(a)); };
  const MOVES = ["slide", "flip", "plane", "spin", "dance", "robot", "guitar", "salute"];
  let move = Math.floor(Math.random() * MOVES.length);
  async function celebrate(side, scorer) {
    const team = onPitch(side), mates = team.filter((p) => p !== scorer && p !== team[0]), d = dirOf(side), style = MOVES[window.__move ?? move++ % MOVES.length];
    const spotX = scorer.g.position.x < 0 ? -20 : 20, spotZ = d * 40;
    const orbit = (a, r, h) => shot([scorer.g.position.x + Math.sin(a) * r, h, scorer.g.position.z + Math.cos(a) * r], [scorer.g.position.x, 1.1, scorer.g.position.z], 4);
    const chase = (dt, r) => mates.forEach((p, i) => { const a = i * 0.7; if (go(p, scorer.g.position.x + Math.sin(a) * (r + (i % 3) * 0.6), scorer.g.position.z + Math.cos(a) * (r + (i % 3) * 0.6), 7, dt) < 0.3) { face(p, scorer.g.position.x, scorer.g.position.z); p.pose("cheer", now * 1.6 + i); } });
    const heading = d > 0 ? Math.PI : 0; /* back towards the middle, facing the camera */
    const bench = subs[side] || [], coach = coaches[side === "you" ? 0 : 1];
    const party = () => { bench.forEach((p, i) => p.pose("cheer", now * 2 + i)); coach && coach.pose("cheer", now * 2.3); };
    await anim(1.3, (f, dt) => { go(scorer, spotX, spotZ, 8, dt); chase(dt, 4); party(); orbit(heading + 0.5, 8, 2.4); });
    scorer.g.rotation.y = heading; const c = scorer.g.position.clone();
    /* the camera cuts to the team sprinting in from behind the scorer */
    fade();
    mates.forEach((p, i) => { if (p.g.position.distanceTo(c) < 8) return; const q = heading + Math.PI + (i - mates.length / 2) * 0.34; p.g.position.set(clamp(c.x + Math.sin(q) * (7 + (i % 3)), -33, 33), 0, clamp(c.z + Math.cos(q) * (7 + (i % 3)), -52, 52)); });
    await anim(1.7, (f, dt) => {
      if (style === "slide") { const u = 1 - (1 - f) * (1 - f); scorer.g.position.z = c.z - d * u * 5; scorer.pose("stand"); arms(scorer, -0.3, 1.9); const k = Math.min(1, f * 4); for (const l of [scorer.limbs.L, scorer.limbs.R]) { l.knee.rotation.x = 2.3 * k; l.hip.rotation.x = 0.25 * k; } scorer.torso.rotation.x = -0.4 * k; rest(scorer); }
      else if (style === "flip") flip(scorer, (f * 2) % 1);
      else if (style === "plane") { const a = f * Math.PI * 2, px = c.x + Math.sin(a) * 3, pz = c.z + (1 - Math.cos(a)) * -d * 3; scorer.g.rotation.y = Math.atan2(px - scorer.g.position.x, pz - scorer.g.position.z) || heading; scorer.g.position.set(px, 0, pz); scorer.run(dt, 6); arms(scorer, 0, 1.55); scorer.body.rotation.z = -0.28; }
      else if (style === "spin") { const air = Math.min(1, f / 0.55); scorer.pose("stand"); scorer.g.rotation.y = heading + air * Math.PI * 2; scorer.body.position.y = Math.sin(air * Math.PI) * 1.1; if (f > 0.55) { arms(scorer, 0.35, 0.95); for (const l of [scorer.limbs.L, scorer.limbs.R]) l.hip.rotation.z = l.sx * 0.28; scorer.torso.rotation.x = -0.2; } else arms(scorer, -2.6, 0.3); }
      else if (style === "robot") { scorer.pose("stand"); const k = Math.floor(now * 4) % 4, l = scorer.limbs.L, r = scorer.limbs.R; l.sh.rotation.set(k < 2 ? -1.55 : 0, 0, k < 2 ? 0 : l.sx * 1.55); l.el.rotation.x = -1.55; r.sh.rotation.set(k > 1 ? -1.55 : 0, 0, k > 1 ? 0 : r.sx * 1.55); r.el.rotation.x = -1.55; scorer.torso.rotation.y = (k - 1.5) * 0.25; scorer.g.rotation.y = heading + Math.floor(now * 2) % 2 * 0.5; }
      else if (style === "guitar") { scorer.pose("stand"); const b = Math.sin(now * 16), l = scorer.limbs.L, r = scorer.limbs.R; l.sh.rotation.set(-0.9, 0, l.sx * 0.9); l.el.rotation.x = -0.9; r.sh.rotation.set(-0.5 + b * 0.35, 0, r.sx * 0.1); r.el.rotation.x = -1.5; scorer.torso.rotation.x = -0.3; for (const q of [l, r]) { q.hip.rotation.z = q.sx * 0.35; q.knee.rotation.x = 0.5; } scorer.body.position.y = -0.08 + Math.abs(Math.sin(now * 8)) * 0.18; }
      else if (style === "salute") { scorer.pose("stand"); const up = clamp(f * 3, 0, 1), l = scorer.limbs.L, r = scorer.limbs.R; for (const q of [l, r]) q.sh.rotation.set(-0.2, 0, q.sx * 3.0 * up); scorer.torso.rotation.x = -0.35 * up; scorer.body.position.y = f > 0.5 ? Math.abs(Math.sin((f - 0.5) * 12)) * 0.5 : 0; }
      else { scorer.pose("stand"); const b = Math.sin(now * 11); scorer.torso.rotation.z = b * 0.3; scorer.body.position.y = Math.abs(b) * 0.14; for (const l of [scorer.limbs.L, scorer.limbs.R]) { l.sh.rotation.set(-1.3 - l.sx * b * 0.9, 0, l.sx * 0.7); l.el.rotation.x = -1.4; l.hip.rotation.z = l.sx * 0.12; } }
      chase(dt, 2.6); party(); orbit(heading + 0.9 - f * 1.4, 6.5, 2);
    });
    scorer.pose("stand"); scorer.g.position.y = 0; scorer.torso.rotation.set(0, 0, 0);
    /* the pile-on: everyone jumps around the scorer, two of them turning somersaults */
    cheer(1.5); sound("clapping", 0.6);
    await anim(2, (f, dt) => {
      chase(dt, 1.1); scorer.pose("cheer", now * 2); scorer.body.position.y = Math.abs(Math.sin(now * 7)) * 0.4;
      mates.forEach((p, i) => { if (p.g.position.distanceTo(scorer.g.position) < 3.2) p.body.position.y = Math.abs(Math.sin(now * 7 + i * 1.3)) * 0.45; });
      if (f > 0.35 && f < 0.85) mates.slice(-2).forEach((p) => flip(p, (f - 0.35) / 0.5));
      party(); orbit(heading - 0.5 + f * 2.2, 8.5, 3.4);
    });
    [...team, ...bench].forEach((p) => p.pose("stand")); bench.forEach((p) => p.pose("sit")); coach && coach.pose("stand");
  }
  /* the assistants run the touchlines level with the last defender, flag in hand */
  let assistants = [], subs = { you: [], opp: [] };
  function linesLive(dt) {
    assistants.forEach((a, i) => {
      const half = i ? -1 : 1, side = dirOf("you") === half ? "opp" : "you", def = onPitch(side).slice(1);
      let z = 0; def.forEach((p) => { if (p.g.position.z * half > z) z = p.g.position.z * half; });
      const x = i ? -34.6 : 34.6;
      /* he shuffles sideways along the line, always facing the pitch, legs going whenever he moves */
      const gap = half * clamp(z, 0, 50) - a.g.position.z, step = Math.abs(gap) < 0.3 ? 0 : Math.sign(gap) * Math.min(Math.abs(gap), 6 * dt, (1 + Math.abs(gap) * 3) * dt);
      a.g.position.x = x; a.g.position.z += step;
      if (step) a.run(dt, Math.abs(step) / dt); else a.pose("stand");
      face(a, 0, a.g.position.z);
    });
  }
  const flagUp = (a) => { a.pose("stand"); face(a, 0, a.g.position.z); const r = a.limbs.R; r.sh.rotation.set(0, 0, r.sx * 3.05); r.el.rotation.x = 0; };
  /* a goal, the party, and then the flag: the referee checks the line frozen at the moment of the pass */
  async function offsideCheck(s, side, passer, runner, snap) {
    const them = other(side), a = assistants[s > 0 ? 0 : 1], lineZ = WP(s, 0, 0, snap.line)[2], runZ = WP(s, 0, 0, snap.run)[2];
    const freeze = () => { snap.all.forEach(([p, x, z, ry]) => { p.g.position.set(x, 0, z); p.g.rotation.y = ry; p.pose("stand"); }); ball.position.copy(snap.ball); };
    fade(); freeze(); a.g.position.set(a.g.position.x, 0, lineZ); flagUp(a);
    const ax = a.g.position.x, in_ = ax > 0 ? -1 : 1;
    whistle(1); tune("var"); say(SAY.flag); sound("ooh", 1); banner(T("THE FLAG IS UP!", "¡BANDERA ARRIBA!"), T("Was it offside?", "¿Fuera de juego?"), 2.4, "bad");
    cut([ax + in_ * 5, 2.2, lineZ - s * 3], [ax, 1.6, lineZ]);
    await anim(2.4, (f) => { flagUp(a); shot([ax + in_ * (5 - f * 1.5), 2.2, lineZ - s * (3 - f)], [ax, 1.6, lineZ], 3); });
    say(SAY.var); banner("📺 VAR", T("Checking the offside line", "Comprobando la línea"), 2.2);
    const { screen } = await toScreen(s, -s * ax, snap.run);
    freeze();
    const stripe = (z, colour) => { const m3 = new THREE.Mesh(new THREE.BoxGeometry(68, 0.05, 0.14), new THREE.MeshBasicMaterial({ color: colour })); m3.position.set(0, 0.05, z); return m3; };
    const blue = stripe(lineZ, 0x37a8ff), red = stripe(runZ, 0xff3d68);
    const rx = runner.g.position.x, mid = (lineZ + runZ) / 2, ex = rx > 0 ? -1 : 1;
    const view = (f) => shot([rx + ex * (9 - f * 3), 7 - f * 2, mid - s * 1.5], [rx, 0.4, mid], 3);
    cut([rx + ex * 11, 9, mid - s * 3], [rx, 0.4, mid]);
    banner(T("REPLAY", "REPETICIÓN"), T("The moment of the pass", "El momento del pase"), 2);
    await anim(1.8, () => view(0));
    scene.add(blue); banner(T("Blue line", "Línea azul"), T("The last defender", "El último defensa"), 1.6);
    await anim(1.6, (f) => view(f * 0.5));
    scene.add(red); const cm = Math.round((snap.line - snap.run) * 100);
    banner(`${cm} cm`, T("The attacker is nearer the goal line", "El atacante está más cerca de la línea de fondo"), 2.6);
    await anim(2.6, (f) => view(0.5 + f * 0.5));
    scene.remove(blue); scene.remove(red);
    put(ref, ref.g.position.x, ref.g.position.z, 0, ref.g.position.z); cut([ref.g.position.x + Math.sin(ref.g.rotation.y) * 3.4, 1.9, ref.g.position.z + Math.cos(ref.g.rotation.y) * 3.4], [ref.g.position.x, 1.3, ref.g.position.z]);
    await anim(0.6, (f) => ref.pose("card", f));
    m.goals[side]--; board(); tune("reveal"); whistle(1); sound(side === "you" ? "aww" : "ooh", 1); cheer(1.4);
    banner(T("OFFSIDE! NO GOAL", "¡FUERA DE JUEGO! NO ES GOL"), T("The goal does not count", "El gol no vale"), 3, side === "you" ? "bad" : "good");
    say(SAY.offside, react("furious")); await wait(2.4);
    /* the scorer cannot believe it, and the team goes to argue */
    fade();
    const r = ref.g.position, losers = onPitch(side).slice(1).filter((p) => p !== runner).slice(0, 4);
    losers.forEach((p, i) => { const q = -1.2 + i * 0.8 + ref.g.rotation.y; p.g.position.set(r.x + Math.sin(q) * 6, 0, r.z + Math.cos(q) * 6); face(p, r.x, r.z); });
    runner.g.position.set(r.x + 3.5 * (r.x > 0 ? -1 : 1), 0, r.z + 3); face(runner, r.x, r.z);
    banner(T("CONTROVERSY!", "¡POLÉMICA!"), T("The players surround the referee", "Los jugadores rodean al árbitro"), 2.6, "bad"); tone(150, 0.9, 0.12, "sawtooth", 0, 90);
    await anim(2.6, (f, dt) => {
      losers.forEach((p, i) => { const q = -1.2 + i * 0.8 + ref.g.rotation.y; if (go(p, r.x + Math.sin(q) * 1.5, r.z + Math.cos(q) * 1.5, 4.5, dt) < 0.2) { face(p, r.x, r.z); p.pose("cheer", now * 1.4 + i); } });
      runner.pose("despair"); shot([r.x + Math.sin(f * 1.5 - 0.8) * 7, 4, r.z + Math.cos(f * 1.5 - 0.8) * 7], [r.x, 1.2, r.z], 3);
    });
    scene.remove(screen); ref.pose("stand"); runner.pose("stand");
  }
  async function goal(side, scorer) {
    m.goals[side]++; board(); const t = side === "you" ? m.you : m.opp;
    banner(T("GOAL!", "¡GOL!"), `${nm(t)} · ${scorer ? scorer.name : ""} · ${Math.floor(clock)}′`, 3, side === "you" ? "good" : "bad");
    erupt(side); erupted = false; W.confetti(0, dirOf(side) * 46, [t.kit, t.trim, "#ffd23f", "#ffffff"]); say(call("goal", t), react(side === "you" ? "goalYou" : "goalThem"));
    keepGoal = 0; celebrating++;
    if (scorer) await celebrate(side, scorer); else await wait(2.4);
    /* the fans with their flags */
    const d = dirOf(side);
    await anim(1.3, (f) => shot([-14 + f * 28, 7, d * 34], [-10 + f * 20, 8, d * 64], 3));
    celebrating--;
  }

  /* ---------- set pieces ---------- */
  /* set-piece frame to the world: s is the direction of attack */
  const WP = (s, x, y, z) => [-s * x, y, s * (HALF_L - z)];
  const spot = (p, s, x, z, lx, lz) => { const a = WP(s, x, 0, z), b = WP(s, lx, 0, lz); put(p, a[0], a[2], b[0], b[2]); };
  function setUp(side, x0, dist, nWall, penalty) {
    tuneOff();
    fade();
    keepGoal = dirOf(side);
    const s = dirOf(side), atk = onPitch(side), def = onPitch(other(side)), keeper = sides[other(side)][0], taker = atk.at(-1);
    const bp = WP(s, x0, 0.13, dist); ball.position.set(...bp); ball.rotation.set(0, 0, 0);
    spot(keeper, s, 0, 0.35, x0, dist); keeper.pose("ready", 0);
    spot(taker, s, x0 - 1.1, dist + 2.3, x0, dist);
    const rest = def.filter((p) => p !== keeper), wall = [];
    const w = M.wallSpan(dist, x0, nWall);
    rest.slice(0, nWall).forEach((p, i) => { const x = w.cx - w.half + 0.275 + i * 0.55; spot(p, s, x, w.z, x0, dist); wall.push(p); });
    /* everyone else holds a line level with the wall, never camped on the goal line */
    const hold = clamp(dist - 9, 11, 17), box = (i, lo) => [((i * 7.3) % 22) - 11, penalty ? 17.5 + (i % 3) : hold + lo + ((i * 3.7) % 4)];
    rest.slice(nWall).forEach((p, i) => { const [x, z] = box(i, -1); spot(p, s, x, z, x0, dist); });
    atk.filter((p) => p !== taker && p !== atk[0]).forEach((p, i) => { const [x, z] = box(i + 4, 0); spot(p, s, x + 1.2, z + 0.6, x0, dist); });
    /* each side leaves one up the pitch, waiting for a clearance */
    const outlet = [def.filter((p) => p !== keeper && !wall.includes(p)).at(-1), atk.filter((p) => p !== taker && p !== atk[0])[0]];
    outlet.forEach((p, i) => p && spot(p, s, i ? -7 : 9, 37 + i * 4, x0, dist));
    spot(ref, s, x0 + 9, dist - 1, x0, dist);
    return { s, taker, keeper, wall, outlet };
  }
  /* run-up, strike, flight and what the keeper does. The gloves travel to where the ball really is */
  const KZ = 0.35; /* how far off his line the keeper stands */
  async function strike(sp, x0, dist, res, keeper, camBehind, choice) {
    const { s, taker, keeper: gk, wall } = sp, from = WP(s, x0 - 1.1, 0, dist + 2.3), to = WP(s, x0 - 0.25, 0, dist + 0.45), v = res.shot.speed;
    await anim(0.55, (f, dt) => { taker.g.position.set(lerp(from[0], to[0], f), 0, lerp(from[2], to[2], f)); face(taker, ball.position.x, ball.position.z); taker.run(dt, 5); });
    await anim(0.28, (f) => taker.pose("kick", f * 0.75));
    thud(v); cheer(0.8);
    const pts = res.pts, saved = res.res === "save", hit = saved ? M.at(pts, KZ) || res.hit : res.hit;
    const end = saved || res.res === "wall" || res.res === "post" ? hit.t : pts.at(-1).t;
    /* where the gloves are heading, and how much of the dive he manages */
    const atKeeper = M.at(pts, KZ) || res.hit, aim = new THREE.Vector3(...WP(s, atKeeper.x, atKeeper.y, KZ));
    let most = 1;
    if (choice) { /* your dive: you chose the side. A wrong guess really goes the wrong way */
      if (!saved) {
        gk.g.updateWorldMatrix(true, false); const lx = choice.screen * Math.cos(gk.g.rotation.y) * 2.2;
        aim.copy(gk.g.localToWorld(new THREE.Vector3(lx, choice.high ? 1.9 : lx ? 0.55 : 1.2, 0)));
        const real = new THREE.Vector3(...WP(s, atKeeper.x, atKeeper.y, KZ));
        if (aim.distanceTo(real) < 0.8) aim.y = real.y > 1.2 ? real.y - 0.9 : real.y + 0.9;
      }
    } else if (!saved) { /* beaten: full stretch, visibly short of it */
      const home = new THREE.Vector3(...WP(s, keeper.x, 1.1, KZ)), gap = aim.distanceTo(home);
      aim.lerpVectors(home, aim, clamp((gap - 0.6) / gap, 0, 1));
      if (res.res === "over" || res.res === "wide" || res.res === "short") most = 0.3; else if (res.res === "wall") most = 0;
    }
    const start = Math.min(keeper.react, end * 0.45), slow = still ? 1 : 0.72;
    let i = 0, dived = false;
    const atkSide = s === dirOf("you") ? "you" : "opp", runners = [...onPitch("you"), ...onPitch("opp")].filter((p) => p !== taker && p !== gk && p !== sides[atkSide][0] && !wall.includes(p));
    const goals = runners.map((p, k) => WP(s, -s * p.g.position.x * 0.6 + ((k * 5.3) % 14) - 7, 0, 6 + (k % 7) * 1.7));
    tension = res.res === "wall" ? 0.4 : 1; /* the stadium holds its breath and rises */
    await anim(end / slow, (f, dt) => {
      const t = f * end; while (i < pts.length - 2 && pts[i + 1].t < t) i++;
      const p = pts[i], q = pts[i + 1], u = clamp((t - p.t) / (q.t - p.t || 1), 0, 1), w = WP(s, lerp(p.x, q.x, u), lerp(p.y, q.y, u), lerp(p.z, q.z, u)); if (p.z < -1.5) w[2] = s * (HALF_L + 1.5);
      ball.position.set(...(f >= 1 ? WP(s, hit.x, hit.y, saved ? KZ : hit.z) : w)); if (f >= 1 && p.z < -1.5) ball.position.z = s * (HALF_L + 1.5);
      ball.rotation.x -= dt * 14; ball.rotation.z += res.shot.curve * dt * 14;
      taker.pose("kick", Math.min(1, 0.75 + t));
      if (f > 0.12 && !m.shoot) runners.forEach((p, k) => go(p, goals[k][0], goals[k][2], 6, dt));
      wall.forEach((pl) => pl.pose("wall", Math.max(0, Math.sin(clamp(t / 0.75, 0, 1) * Math.PI))));
      if (most && t > start) { dived = true; gk.reach(aim, clamp((t - start) / (end - start), 0, 1) * most); }
      if (choice) shot(WP(s, 0, 3.6, -7.5), WP(s, 0, 1, 11), 4);
      else if (camBehind) shot([w[0] * 0.6, Math.max(2.4, w[1] + 1.4), w[2] - s * Math.max(9.5, Math.abs(w[2] - s * HALF_L) * 0.5 + 6)], [w[0], w[1] * 0.7 + 0.4, s * HALF_L], 6);
    });
    tension = 0; if (res.res === "goal") erupt(s === dirOf("you") ? "you" : "opp");
    if (window.__gzqa) window.__gzqa.push({ res: res.res, gap: +gk.hands().distanceTo(ball.position).toFixed(2), x: +hit.x.toFixed(2), y: +hit.y.toFixed(2), end: +end.toFixed(2), pen: !!choice });
    if (window.__gzhold) await window.__gzhold();
    await aftermath(sp, res, hit, dived, i);
  }
  /* what happens after the last touch: held, parried, into the net or off the woodwork, under gravity */
  async function aftermath(sp, res, hit, dived, i) {
    const { s, taker, keeper: gk, wall } = sp, pts = res.pts;
    const p = pts[Math.max(0, i - 2)], q = pts[Math.max(1, i)], dt0 = q.t - p.t || 1;
    const a = WP(s, p.x, p.y, p.z), b = WP(s, q.x, q.y, q.z), vel = new THREE.Vector3((b[0] - a[0]) / dt0, (b[1] - a[1]) / dt0, (b[2] - a[2]) / dt0);
    const held = res.res === "save" && Math.abs(gk.body.position.x) < 1.3 && res.shot.speed < 29;
    const away = -s, side = ball.position.x >= gk.g.position.x ? 1 : -1;
    if (res.res === "save") { thud(14); if (!held) vel.set(side * (3.5 + rng() * 2), 2.5, away * (2 + rng() * 2)); }
    else if (res.res === "wall") vel.set(vel.x * 0.2 + (rng() - 0.5) * 3, 3, -vel.z * 0.25);
    else if (res.res === "post") { tone(880, 0.5, 0.3, "triangle"); cheer(1.1); vel.set(-vel.x * 0.4 + (rng() - 0.5) * 3, Math.abs(vel.y) * 0.4 + 1, away * Math.abs(vel.z) * 0.35); }
    else vel.multiplyScalar(0.5);
    const get = dived ? gk.fall() : null, net = s * (HALF_L + 1.6);
    wall.forEach((pl) => pl.pose("wall", 0)); taker.pose("stand"); sp.held = held;
    const loose = !held && (res.res === "wall" || res.res === "post" || res.res === "save") && !m.shoot, men = loose ? [...onPitch("you").slice(1), ...onPitch("opp").slice(1)].filter((p) => !wall.includes(p)) : [];
    await anim(loose ? 0.7 : 1.7, (f, dt) => {
      /* the loose ball is everybody's: they are already running and the camera goes with it */
      men.forEach((p, n) => go(p, ball.position.x + Math.sin(n * 2.4) * (2 + n % 5 * 2), ball.position.z + Math.cos(n * 2.4) * (2 + n % 4 * 2), 7, dt));
      if (loose) shot([ball.position.x * 0.5 + 9, 5.5, ball.position.z - s * 14], [ball.position.x, 0.8, ball.position.z], 4);
      if (get) get(f);
      if (held && f < 0.62) { ball.position.copy(gk.hands()); ball.position.y = Math.max(0.12, ball.position.y); return; }
      if (held) return;
      vel.y -= 9.81 * dt; ball.position.addScaledVector(vel, dt); ball.rotation.x -= dt * vel.length();
      if (res.res === "goal" && (ball.position.z - net) * s > 0) { ball.position.z = net; vel.set(vel.x * 0.15, Math.min(vel.y, 0), -vel.z * 0.08); }
      if (ball.position.y < 0.12) { ball.position.y = 0.12; vel.y = vel.y < -1 ? -vel.y * 0.45 : 0; vel.x *= 0.9; vel.z *= 0.9; }
    });
    if (get) get(1);
    if (res.res === "save") cheer(1);
    if (res.res !== "goal") sound("ooh", res.res === "wall" ? 0.4 : 0.85, 0.95 + rng() * 0.1);
  }

  /* you set the velocity: drag to aim (direction), slider for speed, slider for spin */
  function aimPanel(sp, x0, dist, penalty, nWall, keeper) {
    const s = sp.s, set = { x: clamp(x0 * 0.2, -2, 2), y: penalty ? 1.2 : 5, v: penalty ? 22 : 23, c: 0 };
    const sight = [[1, 0.85, 0.72, 0.6][m.round], 0][penalty ? 1 : 0] + (focus ? 0.3 : 0), numbers = m.round < 3 || focus > 0;
    ui.innerHTML = `<div class="gz-aim"><div class="gz-read" id="rd"></div>
      <label><span>⚡ ${T("Speed", "Rapidez")}</span><input id="v" type="range" min="16" max="34" step="0.5" value="${set.v}"><output id="ov"></output></label>
      ${penalty ? "" : `<label><span>🌀 ${T("Spin", "Efecto")}</span><input id="c" type="range" min="-1" max="1" step="0.1" value="0"><output id="oc"></output></label>`}
      <button type="button" id="shoot">${T("SHOOT", "CHUTAR")}</button></div><div class="gz-hint">👆 ${T("Drag the pitch to set the direction", "Arrastra el campo para fijar la dirección")}</div>`;
    const rd = ui.querySelector("#rd"), mark = new THREE.Vector3();
    const draw = () => {
      const sh = M.launch(dist, x0, set.v, set.x, set.y, set.c), deg = (r) => Math.round((Math.abs(r) * 180) / Math.PI);
      const pts = M.flight(sh), goalP = M.at(pts, 0), wp = nWall ? M.at(pts, dist - M.WALL_AT) : null, a = aimGeo.attributes.position.array;
      const limit = penalty ? 2.5 + (focus ? 3 : 0) : dist * sight; let n = 0, lastZ = dist + 1;
      for (const p of pts) { if (dist - p.z > limit || n >= 198) break; if (lastZ - p.z < 0.35) continue; lastZ = p.z; a.set(WP(s, p.x, p.y, p.z), n * 3); n++; }
      aimGeo.setDrawRange(0, n); aimGeo.attributes.position.needsUpdate = true; aimLine.visible = true;
      mark.set(...WP(s, set.x, set.y, 0)); aimDot.position.copy(mark); aimDot.visible = true;
      const az = Math.atan2(set.x - x0, dist);
      const dir = `${deg(az)}° ${az < 0 ? T("left", "izq.") : T("right", "der.")}, ${deg(sh.el)}° ${T("up", "arriba")}`;
      ui.querySelector("#ov").textContent = `${set.v} m/s`; const oc = ui.querySelector("#oc"); if (oc) oc.textContent = set.c ? (set.c > 0 ? "↷" : "↶") : "—";
      rd.innerHTML = `<div><small>${T("SPEED", "RAPIDEZ")}</small><b>${set.v} m/s</b><i>${Math.round(set.v * 3.6)} km/h</i></div><div><small>${T("DIRECTION", "DIRECCIÓN")}</small><b>${dir}</b><i>${T("speed + direction = velocity", "rapidez + dirección = velocidad")}</i></div><div><small>${T("KINETIC ENERGY", "ENERGÍA CINÉTICA")}</small><b>${Math.round(M.energy(set.v))} J</b><i>½ × 0.43 × ${set.v}²</i></div>` +
        (penalty ? `<div><small>${T("DISTANCE", "DISTANCIA")}</small><b>11 m</b><i>${numbers ? `≈ ${(Math.hypot(11, set.x) / set.v).toFixed(2)} s` : T("time = distance ÷ speed", "tiempo = distancia ÷ rapidez")}</i></div>`
          : `<div><small>${T("WALL", "BARRERA")} · 9 m</small><b>${numbers && wp ? `${T("ball", "balón")} ${wp.y.toFixed(1)} m` : `2.3 m`}</b><i>${numbers ? T("wall reaches 2.3 m", "la barrera llega a 2,3 m") : T("jumping height", "altura saltando")}</i></div><div><small>${T("GOAL", "PORTERÍA")} · ${dist} m</small><b>${numbers && goalP ? `${goalP.y.toFixed(1)} m · ${goalP.t.toFixed(2)} s` : `2.44 m`}</b><i>${numbers ? T("height and time there", "altura y tiempo allí") : T("crossbar height", "altura del larguero")}</i></div>`);
      return sh;
    };
    ui.querySelector("#v").oninput = (e) => { set.v = +e.target.value; draw(); };
    const c = ui.querySelector("#c"); if (c) c.oninput = (e) => { set.c = +e.target.value; draw(); };
    draw();
    return new Promise((res) => {
      const mine = era; let drag = null;
      const move = (dx, dy) => { set.x = clamp(set.x + dx, -6, 6); set.y = clamp(set.y + dy, 0.2, penalty ? 4 : 10); draw(); };
      const down = (e) => (drag = [e.clientX, e.clientY]), mv = (e) => { if (!drag || mine !== era) return; const k = 11 / Math.max(320, S.w); move((e.clientX - drag[0]) * k, -(e.clientY - drag[1]) * k * 0.9); drag = [e.clientX, e.clientY]; }, up = () => (drag = null);
      S.el.addEventListener("pointerdown", down); addEventListener("pointermove", mv); addEventListener("pointerup", up);
      const done = () => { if (mine !== era) return; S.el.removeEventListener("pointerdown", down); removeEventListener("pointermove", mv); removeEventListener("pointerup", up); aiming = null; const sh = draw(); ui.innerHTML = ""; aimLine.visible = aimDot.visible = false; res(sh); };
      aiming = { move, done, pen: penalty };
      ui.querySelector("#shoot").onclick = done;
    });
  }
  let aiming = null;
  keys({ ArrowLeft: () => aiming?.move(-0.25, 0), ArrowRight: () => aiming?.move(0.25, 0), ArrowUp: () => aiming?.move(0, 0.25), ArrowDown: () => aiming?.move(0, -0.25), " ": () => aiming?.done() });

  async function ourKick(e) {
    const pen = e.k === "pen", dist = pen ? 11 : e.dist, x0 = pen ? 0 : e.x, nWall = pen ? 0 : 4;
    if (m.shoot) whistle(1, 0.4);
    const sp = setUp("you", x0, dist, nWall, pen), k = M.keeperFor(m.opp.rating, m.round, pen, m.kind, rng);
    k.x = pen ? 0 : x0 >= 0 ? -1.1 : 1.1; if (focus) k.react += 0.06;
    spot(sp.keeper, sp.s, k.x, 0.35, x0, dist); sp.keeper.pose("ready", 0);
    const s = sp.s, back = pen ? 7.5 : 8.6;
    cut(WP(s, x0 * 1.1 + 1.6, 3.4, dist + back + 5), WP(s, 0, 1, 0)); shot(WP(s, x0 * 1.1 - 0.2, 2.9, dist + back), WP(s, x0 * 0.3, 1.1, 0), 2.5);
    banner(pen ? T("PENALTY!", "¡PENALTI!") : T("FREE KICK", "TIRO LIBRE"), pen ? "11 m" : `${dist} m`, 1.8, "good"); say(call(pen ? "penalty" : "freekick", m.you), pen ? SAY.penalty : SAY.freekick);
    const sh = await aimPanel(sp, x0, dist, pen, nWall, k);
    /* a harder strike is a little less accurate */
    sh.az += M.scatter(sh.speed, rng); sh.el += M.scatter(sh.speed, rng) * 0.6;
    const res = M.judge(sh, { wall: nWall, keeper: k, penalty: pen }); res.shot = sh; focus = 0;
    stats.best = Math.max(stats.best, sh.speed);
    await strike(sp, x0, dist, res, k, true);
    const h = res.hit, why = {
      goal: () => T(`${res.time.toFixed(2)} s to the line. The keeper needed ${res.needs.toFixed(2)} s.`, `${res.time.toFixed(2)} s hasta la línea. El portero necesitaba ${res.needs.toFixed(2)} s.`),
      wall: () => T(`Ball was ${h.y.toFixed(1)} m high. The wall reaches 2.3 m.`, `El balón iba a ${h.y.toFixed(1)} m. La barrera llega a 2,3 m.`),
      save: () => T(`Keeper got there: ${res.needs.toFixed(2)} s needed, ball took ${res.time.toFixed(2)} s.`, `Llegó el portero: necesitaba ${res.needs.toFixed(2)} s y el balón tardó ${res.time.toFixed(2)} s.`),
      over: () => T(`${h.y.toFixed(1)} m at the goal. The bar is at 2.44 m.`, `${h.y.toFixed(1)} m en la portería. El larguero está a 2,44 m.`),
      wide: () => T("The direction was outside the post.", "La dirección se fue fuera del poste."),
      post: () => T("Off the woodwork! A few centimetres.", "¡Al palo! Por unos centímetros."),
      short: () => T("Too slow. Gravity brought it down first.", "Demasiado lento. La gravedad lo bajó antes."),
    }[res.res]();
    if (res.res === "goal") { banner(T("GOAL!", "¡GOL!"), why, 2); await wait(0.9); await goal("you", sp.taker); }
    else {
      banner({ wall: T("BLOCKED", "BARRERA"), save: T("SAVED", "PARADÓN"), over: T("OVER", "ALTO"), wide: T("WIDE", "FUERA"), post: woodName(h), short: T("TOO SOFT", "FLOJO") }[res.res], why, 3.2, "bad");
      /* mostly a quick reaction, now and then the tip that teaches */
      const tip = { wall: SAY.hitwall, over: SAY.over, save: SAY.saved }[res.res];
      say(tip && Math.random() < 0.3 ? tip : react({ wall: "wall", save: "save", post: "post" }[res.res] || "miss"));
      if (m.shoot || res.res === "over" || res.res === "wide") await wait(2.2);
      else { keepGoal = 0; if (await secondBall(sp, res)) return true; }
    }
    return res.res === "goal";
  }

  /* their direct shot, after you have chosen (or dived) */
  async function theirStrike(sp, x0, dist, res, k, choice) {
    const s = sp.s;
    shot(WP(s, 2.2, 3.6, -6.5), WP(s, x0 * 0.4, 1, dist), 2.5); await wait(0.8);
    banner(T("Their shot", "Su disparo"), `${Math.round(res.shot.speed)} m/s · ${Math.round(M.energy(res.shot.speed))} J`, 1.4);
    await strike(sp, x0, dist, res, k, true, choice);
  }
  async function theirKick(e) {
    if (e.k === "pen") return theirPenalty();
    const x0 = e.x, dist = e.dist; let n = 3, sp = setUp("opp", x0, dist, n, false);
    const s = sp.s, view = () => shot(WP(s, x0 * 0.3 + 5, 7.5, -7), WP(s, x0 * 0.6, 0, dist * 0.6), 3);
    cut(WP(s, x0 + 8, 9, -10), WP(s, x0, 0, dist)); view();
    banner(T("Free kick against you", "Tiro libre en contra"), `${dist} m`, 1.8, "bad"); say(call("freekick", m.opp), SAY.wall);
    await new Promise((res) => {
      const mine = era;
      const paint = () => {
        const free = m.men.you - 1 - n;
        ui.innerHTML = `<div class="gz-panel"><h3>${T("Your wall", "Tu barrera")}</h3><div class="gz-step"><button type="button" data-d="-1" aria-label="-">−</button><b>${n}</b><button type="button" data-d="1" aria-label="+">+</button></div>
          <p class="gz-count">🧱 ${T("in the wall", "en la barrera")}: <b>${n}</b> · 🛡️ ${T("free to defend", "libres para defender")}: <b>${free}</b> · ⚔️ ${T("their attackers", "sus atacantes")}: <b>${m.men.opp - 2}</b></p><button type="button" class="gz-go" data-go>${T("Ready", "Listo")}</button></div>`;
        ui.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { n = clamp(n + +b.dataset.d, 1, 7); G.sfx.play("click"); sp = setUp("opp", x0, dist, n, false); paint(); }));
        ui.querySelector("[data-go]").onclick = () => { if (mine !== era) return; ui.innerHTML = ""; res(); };
      };
      paint();
    });
    if (n >= 5) {
      banner(T("They pass it!", "¡La pasan!"), T(`${n} in your wall leaves space behind.`, `Con ${n} en la barrera quedan huecos.`), 2.4, "bad");
      return attack("opp", M.attackChance(m, n), sp);
    }
    const scores = rng() < M.directChance(m, n), k = M.keeperFor(m.you.rating, m.round, false, false, rng); k.x = x0 >= 0 ? -1 : 1;
    spot(sp.keeper, s, k.x, 0.35, x0, dist); sp.keeper.pose("ready", 0);
    const res = M.theirShot(dist, x0, n, k, scores, false, rng);
    await theirStrike(sp, x0, dist, res, k);
    if (res.res === "goal") await goal("opp", sp.taker);
    else { if (res.res !== "over" && res.res !== "wide") { banner(res.res === "wall" ? T("Your wall blocks it!", "¡Tu barrera lo tapa!") : res.res === "save" ? T("Great save!", "¡Paradón!") : woodName(res.hit), "", 1.4, "good"); say(react(res.res === "wall" ? "ourWall" : "ourSave")); await secondBall(sp, res); return; } banner(res.res === "wall" ? T("Your wall blocks it!", "¡Tu barrera lo tapa!") : res.res === "post" ? woodName(res.hit) : res.res === "save" ? T("Great save!", "¡Paradón!") : T("Missed!", "¡Fuera!"), "", 2, "good"); say(react(res.res === "wall" ? "ourWall" : res.res === "save" ? "ourSave" : "theyMiss")); await wait(0.9); await secondBall(sp, res); }
  }
  async function theirPenalty() {
    if (m.shoot) whistle(1, 0.4);
    const shoot = M.theirPenalty(m, rng), sp = setUp("opp", 0, 11, 0, true), s = sp.s;
    cut(WP(s, 0, 3.6, -7.5), WP(s, 0, 1, 11)); banner(T("PENALTY AGAINST YOU", "PENALTI EN CONTRA"), "", 1.6, "bad"); say(call("penalty", m.opp), SAY.dive);
    /* left and right as seen on your screen, which is the shooter's mirror image */
    const where = (sd) => (sd === 0 ? T("the middle", "el centro") : -sd < 0 ? T("your left", "tu izquierda") : T("your right", "tu derecha"));
    sp.taker.g.rotation.y += shoot.tell * 0.35;
    const t = (11 / shoot.speed).toFixed(2);
    const pick = await press(`<p class="gz-count">👀 ${T("The taker is shaping towards", "El lanzador se perfila hacia")} <b>${where(shoot.tell)}</b><br>${shoot.speed} m/s · 11 m · ${T("you have about", "tienes unos")} ${t} s</p>
      <div class="gz-dive"><button type="button" data-v="-1,1">↖</button><span></span><button type="button" data-v="1,1">↗</button><button type="button" data-v="-1,0">←</button><button type="button" data-v="0,0">●</button><button type="button" data-v="1,0">→</button></div>`);
    const [screen, high] = pick.split(",").map(Number), dive = { side: -screen, high: !!high };
    const saved = M.penaltySaved(shoot, dive), x = shoot.side * 2.9 + (rng() - 0.5) * 0.5, y = shoot.high ? 1.9 : 0.5;
    const sh = M.launch(11, 0, shoot.speed, x, y + 4.9 * (11 / shoot.speed) ** 2 * 1.1);
    const pts = M.flight(sh), hit = M.at(pts, 0) || pts.at(-1), res = { shot: sh, pts, hit, res: saved ? "save" : "goal" };
    await theirStrike(sp, 0, 11, res, { x: 0, react: 0.08, dive: 5 }, { screen, high: dive.high });
    if (saved) { banner(T("YOU SAVED IT!", "¡LO PARASTE!"), "", 2, "good"); cheer(1.5); await wait(2); } else await goal("opp", sp.taker);
    if (saved) { keepGoal = 0; say(react("ourSave")); await secondBall(sp, res); }
    return !saved;
  }

  /* after a block, a post or a save the game does not stop: attackers chase a second chance, defenders clear it */
  async function secondBall(sp, res) {
    if (m.shoot || !["wall", "post", "short", "save"].includes(res.res)) return false;
    const { s, keeper: gk } = sp, side = s === dirOf("you") ? "you" : "opp", them = other(side);
    const local = (v) => ({ x: -s * v.x, z: HALF_L - s * v.z }), W3 = (x, z) => new THREE.Vector3(...WP(s, x, 0.13, z));
    const atk = onPitch(side).slice(1), def = onPitch(them).filter((p) => p !== gk);
    const from = ball.position.clone(), b0 = local(from);
    const t = { x: clamp(b0.x + rng() * 10 - 5, -15, 15), z: clamp(b0.z + 3 + rng() * 6, 9, 24) }, T3 = W3(t.x, t.z);
    const won = !sp.held && (window.__win ?? rng() < 0.55);
    const near = (list) => list.reduce((best, p) => (!best || p.g.position.distanceTo(T3) < best.g.position.distanceTo(T3) ? p : best), null);
    const a = near(atk), dman = near(def);
    const spread = [...atk, ...def].filter((p) => p !== a && p !== dman).map((p, i) => ({ p, at: W3(clamp(t.x + ((i * 7.1) % 26) - 13, -28, 28), sp.held ? 24 + (i % 5) * 5 : 6 + (i % 6) * 2.6) }));
    const run = (p, to, v, dt) => { if (go(p, to.x, to.z, v, dt) < 0.25) turn(p, ball.position.x, ball.position.z, dt); };
    const watch = () => shot(WP(s, t.x * 0.4 + 9, 6.5, t.z + 15), [ball.position.x * 0.6, 0.6, ball.position.z], 3);
    const others = (dt) => spread.forEach((o) => run(o.p, o.at, 5.2, dt));
    gk.pose("ready", 0); const home = W3(0, 1.2);
    if (sp.held) {
      /* the keeper has it: up he gets and it goes a long way */
      await anim(1.0, (f, dt) => { go(gk, home.x, home.z, 3, dt); ball.position.copy(gk.hands()); others(dt); watch(); });
      return clearance(sp, gk, side, them, others);
    }
    /* whoever gets there first stands on the right side of the ball for the kick he wants */
    const first = W3(t.x, t.z + (won ? 0.6 : -0.6)), late = W3(t.x + 1.3, t.z + (won ? -1.4 : 1.4)), dur = clamp((won ? a : dman).g.position.distanceTo(first) / 7, 0.9, 1.8);
    await anim(dur, (f, dt) => {
      const u = 1 - (1 - f) * (1 - f);
      ball.position.lerpVectors(from, T3, u); ball.position.y = 0.13 + Math.abs(Math.sin(u * Math.PI * 2.5)) * (1 - u) * Math.max(0.4, from.y); ball.rotation.x -= dt * 7;
      run(a, won ? first : late, 7.5, dt); run(dman, won ? late : first, 7.3, dt); others(dt); gk.g.position.lerp(home, Math.min(1, dt * 3)); watch();
    });
    ball.position.copy(T3);
    if (!won) return clearance(sp, dman, side, them, others);
    const scores = rng() < M.reboundChance(m, side), wide = !scores && rng() < 0.45, corner = rng() < 0.5 ? -1 : 1;
    const target = new THREE.Vector3(...WP(s, corner * (scores ? 2.9 : wide ? 5.2 : 1.4), scores ? 0.5 : 0.9, scores || wide ? -1 : 1.4));
    await anim(0.3, (f, dt) => { turn(a, target.x, target.z, dt); a.pose("kick", f * 0.45); others(dt); });
    face(a, target.x, target.z); thud(24); cheer(1); tension = 1; face(gk, T3.x, T3.z);
    if (!scores && rng() < 0.35) { await offTheWood(s, side, T3, rng() < 0.5, corner, a); return false; }
    const aim = target.clone();
    if (scores) { aim.lerpVectors(T3, target, 0.85); aim.x += Math.sign(gk.g.position.x - aim.x || 1) * 0.8; }
    await anim(0.6, (f, dt) => { a.pose("kick", 0.45 + f * 0.55); ball.position.lerpVectors(T3, target, f); ball.position.y += Math.sin(f * Math.PI) * 0.5; gk.reach(aim, wide ? f * 0.4 : f); others(dt); shot(WP(s, t.x * 0.4 + 6, 3.4, t.z + 9), [ball.position.x, 0.8, ball.position.z], 4); });
    tension = 0;
    if (scores) erupt(side);
    const get = gk.fall();
    await anim(1.1, (f) => { get(f); if (scores) ball.position.y = Math.max(0.12, ball.position.y - 0.03); else if (!wide && f < 0.62) ball.position.copy(gk.hands()); });
    get(1); a.pose("stand");
    if (scores) { await goal(side, a); return true; }
    sound("ooh", 0.9); banner(wide ? T("Just wide!", "¡Rozando el palo!") : T("Held by the keeper!", "¡La atrapa el portero!"), T("Second chance", "Segunda oportunidad"), 1.6, side === "you" ? "bad" : "good"); await wait(1.2);
    return false;
  }
  /* hoofed away, and play simply carries on from where it lands */
  async function clearance(sp, p, side, them, others) {
    const { s } = sp, from = ball.position.clone(), to = new THREE.Vector3(...WP(s, rng() * 24 - 12, 0.13, 34 + rng() * 9)), mid = from.clone().lerp(to, 0.5);
    await anim(0.3, (f, dt) => { turn(p, to.x, to.z, dt); p.pose("kick", f * 0.45); others(dt); });
    face(p, to.x, to.z); thud(30); cheer(1); banner(T("CLEARED!", "¡DESPEJE!"), T("Booted up the pitch", "Balón lejos"), 1.5, side === "you" ? "bad" : "good");
    const field = [...onPitch("you").slice(1), ...onPitch("opp").slice(1)].filter((q) => q !== p);
    const chaser = field.reduce((best, q) => (!best || q.g.position.distanceTo(to) < best.g.position.distanceTo(to) ? q : best), null);
    await anim(1.8, (f, dt) => {
      p.pose("kick", 0.45 + Math.min(1, f * 4) * 0.55);
      ball.position.lerpVectors(from, to, f); ball.position.y = 0.13 + Math.sin(f * Math.PI) * 9; ball.rotation.x -= dt * 10;
      field.forEach((q) => go(q, q === chaser ? to.x : q.g.position.x, q === chaser ? to.z : to.z - (to.z - q.g.position.z) * 0.6, q === chaser ? 7.5 : 4.5, dt));
      shot([mid.x * 0.4 + 36, 24, mid.z + s * 4], [mid.x * 0.5 + ball.position.x * 0.3, 0, mid.z * 0.7 + ball.position.z * 0.3], 2.5);
    });
    const owner = sides.you.includes(chaser) ? "you" : "opp";
    Object.assign(play, { side: owner, carrier: chaser, fly: null, wind: null, tap: null, drive: null, ko: 0, hold: 0.8, camT: 0 }); m.playedOn = true;
    return false;
  }

  const woodName = (h) => (h.y > 2.2 && Math.abs(h.x) < 3.4 ? T("CROSSBAR!", "¡AL LARGUERO!") : T("POST!", "¡AL PALO!"));
  /* a shot from open play off the frame: it flies back out and a defender hoofs it away */
  async function offTheWood(s, side, from, high, corner, shooter) {
    const them = other(side), hit = new THREE.Vector3(...WP(s, corner * (high ? 1.6 : 3.66), high ? 2.44 : 0.9, 0)), out = new THREE.Vector3(...WP(s, corner * (high ? 1 : 1.5) + rng() * 4 - 2, 0.13, 9 + rng() * 4)), gk = sides[them][0];
    await anim(0.6, (f) => { shooter.pose("kick", 0.45 + f * 0.55); ball.position.lerpVectors(from, hit, f); ball.position.y += Math.sin(f * Math.PI) * 0.4; gk.reach(hit, f * 0.75); });
    tone(880, 0.6, 0.35, "triangle"); tone(1320, 0.4, 0.18, "triangle"); cheer(1.3); sound("ooh", 1); tension = 0;
    banner(woodName({ y: hit.y, x: high ? 1.6 : 3.66 }), T("Off the woodwork! A few centimetres.", "¡Por unos centímetros!"), 1.8, side === "you" ? "bad" : "good"); say(react("post"));
    const def = onPitch(them).filter((p) => p !== gk), p = def.reduce((b, q) => (!b || q.g.position.distanceTo(out) < b.g.position.distanceTo(out) ? q : b), null), get = gk.fall();
    await anim(1.1, (f, dt) => {
      get(f); ball.position.lerpVectors(hit, out, f); ball.position.y = Math.max(0.13, hit.y * (1 - f) + Math.abs(Math.sin(f * Math.PI * 2)) * (1 - f) * 1.4); ball.rotation.x += dt * 9;
      go(p, out.x, out.z - s * 0.6, 7.5, dt); shot(WP(s, corner * 9, 4, 17), [ball.position.x, 0.9, ball.position.z], 4);
    });
    get(1); shooter.pose("stand");
    await clearance({ s }, p, side, them, () => {});
  }

  /* open play against a stretched defence */
  async function attack(side, chance, sp, off = false) {
    const s = dirOf(side), atk = onPitch(side), def = onPitch(other(side)), gk = sides[other(side)][0], scores = rng() < chance;
    const w = sp || rng() < 0.5 ? 1 : -1; /* left or right wing */
    const a = atk.at(-1), b = atk.at(-2), others = def.filter((p) => p !== gk);
    if (!sp) { spot(a, s, -8 * w, 36, 0, 0); spot(b, s, 9 * w, off ? 25 : 30, 0, 0); others.forEach((p, i) => spot(p, s, ((i * 9) % 30) - 15, off ? 18 + (i % 3) * 3 : 22 + (i % 3) * 7, 0, 40)); spot(gk, s, 0, 1, 0, 30); ball.position.set(...WP(s, -8 * w, 0.13, 35.4)); if (side === "you") banner(T("You break away!", "¡Contraataque!"), "", 1.8, "good"); else banner(T("They break away!", "¡Contraataque rival!"), "", 1.8, "bad"); cut(WP(s, -16 * w, 6, 46), WP(s, 0, 0, 20)); }
    const move = (p, x, z, v, dt) => { const w = WP(s, x, 0, z); go(p, w[0], w[2], v, dt); };
    const roll = (p) => ball.position.set(p.g.position.x + Math.sin(p.g.rotation.y) * 0.5, 0.13, p.g.position.z + Math.cos(p.g.rotation.y) * 0.5);
    const chase = (dt, carrier) => { others.slice(3).forEach((p) => go(p, p.g.position.x, WP(s, 0, 0, off ? 18 : 15)[2], 3, dt)); /* everyone tracks back */ others.slice(0, 3).forEach((p, i) => go(p, carrier.g.position.x + i * 2 - 2, carrier.g.position.z + s * (2 + i), 4.2, dt)); shot([carrier.g.position.x * 0.5 - 9 * s * w, 6, carrier.g.position.z - 13 * s], [ball.position.x * 0.5, 0.5, ball.position.z + 8 * s], 2.5); };
    await anim(1.4, (f, dt) => { move(a, -7 * w, 24, 7, dt); move(b, 8 * w, 16, 7.5, dt); roll(a); chase(dt, a); });
    let snap = null;
    if (off) {
      /* frozen as the pass is played: the runner is just beyond the last defender */
      const lz = (p) => HALF_L - s * p.g.position.z, run = lz(b), line = run + 0.1 + Math.floor(rng() * 3) / 10;
      others.forEach((p) => { if (lz(p) < line) p.g.position.z = WP(s, 0, 0, line)[2]; });
      const last = others.reduce((q, p) => (!q || lz(p) < lz(q) ? p : q), null); last.g.position.z = WP(s, 0, 0, line)[2];
      snap = { run, line, ball: ball.position.clone(), all: [...onPitch("you"), ...onPitch("opp")].map((p) => [p, p.g.position.x, p.g.position.z, p.g.rotation.y]) };
    }
    const p0 = ball.position.clone(); thud(16);
    const q = WP(s, 6 * w, 0, 13); face(a, q[0], q[2]);
    await anim(0.7, (f, dt) => { a.pose("kick", 0.45 + Math.min(1, f * 2.5) * 0.55); move(b, 6 * w, 13, 6, dt); ball.position.lerpVectors(p0, b.g.position, f); ball.position.y = 0.13 + Math.sin(f * Math.PI) * 0.4; chase(dt, b); });
    await anim(0.8, (f, dt) => { move(b, 4 * w, 11, 6, dt); roll(b); chase(dt, b); move(gk, 1.2 * w, 2, 3, dt); });
    const from = ball.position.clone(), line = 2.3, target = new THREE.Vector3(...WP(s, (scores ? -2.9 : -0.4) * w, scores ? 0.5 : 0.9, scores ? -1 : line));
    thud(26); face(gk, from.x, from.z); face(b, target.x, target.z); tension = 1;
    const aim = target.clone();
    if (!scores && (window.__wood || rng() < 0.3)) return offTheWood(s, side, from, rng() < 0.5, -w, b);
    if (scores) { const u = clamp((gk.g.position.z - from.z) / (target.z - from.z), 0, 1); aim.lerpVectors(from, target, u); aim.x += Math.sign(gk.g.position.x - aim.x) * 0.7; }
    await anim(0.6, (f) => { b.pose("kick", 0.45 + f * 0.55); ball.position.lerpVectors(from, target, f); ball.position.y += Math.sin(f * Math.PI) * 0.4; gk.reach(aim, f); });
    if (scores) erupt(side);
    tension = 0;
    if (window.__gzqa) window.__gzqa.push({ res: scores ? "goal" : "save", gap: +gk.hands().distanceTo(ball.position).toFixed(2), x: 0, y: 0, end: 0.6, open: true });
    if (window.__gzhold) await window.__gzhold();
    const get = gk.fall(), net = WP(s, 0, 0, -1.6)[2];
    await anim(1.5, (f, dt) => { get(f); if (!scores && f < 0.62) { ball.position.copy(gk.hands()); } else if (scores) { ball.position.z = Math.max(Math.min(ball.position.z, from.z), net); ball.position.y = Math.max(0.12, ball.position.y - dt * 3); } });
    get(1); b.pose("stand");
    if (scores) await goal(side, b);
    if (snap) { skipOn(); await offsideCheck(s, side, a, b, snap); skipOff(); }
    else if (!scores && side === "opp") { cheer(1); banner(T("Your keeper holds it!", "¡Tu portero la atrapa!"), "", 1.8, "good"); say(react("ourSave")); await wait(1.8); }
    else if (!scores) { sound("ooh", 0.9); banner(T("Their keeper holds it!", "¡La atrapa su portero!"), "", 1.8, "bad"); say(react("save")); await wait(1.8); }
  }

  /* the referee runs over, slows down, stops and shows the card */
  async function showCard(side, colour) {
    const men = onPitch(side), who = m.fouler && m.fouler.side === side && m.fouler.p.g.visible ? m.fouler.p : men[1 + Math.floor(rng() * Math.min(5, men.length - 1))], x = ball.position.x * 0.5, z = clamp(ball.position.z, -36, 36);
    put(who, x, z, x + 1, z + 6); spot(ref, 1, 0, HALF_L, 0, 0); put(ref, x + 11, z + 8, x, z);
    whistle(1); cheer(0.9); if (colour !== "red") chat("yellow");
    [...onPitch("you"), ...onPitch("opp")].forEach((p, i) => { if (p === who) return; const dx = p.g.position.x - x, dz = p.g.position.z - z, d = Math.hypot(dx, dz); if (d < 11) { const a = d > 0.1 ? Math.atan2(dz, dx) : i; p.g.position.set(x + Math.cos(a) * 11, 0, z + Math.sin(a) * 11); face(p, x, z); } });
    const stopX = x + 1.0, stopZ = z + 1.2, total = Math.hypot(ref.g.position.x - stopX, ref.g.position.z - stopZ);
    cut([x + 14, 3, z + 2], [x + 6, 1, z + 5]);
    await new Promise((res) => task((dt) => {
      const left = Math.hypot(ref.g.position.x - stopX, ref.g.position.z - stopZ), v = clamp(left * 1.15, 0.7, 5.5);
      const rest = go(ref, stopX, stopZ, v, dt); face(who, ref.g.position.x, ref.g.position.z);
      banner(T("The referee is coming", "Viene el árbitro"), `${T("speed", "rapidez")} ${v.toFixed(1)} m/s · ${left < total * 0.55 ? T("slowing down", "frenando") : T("running", "corriendo")}`, 1);
      shot([ref.g.position.x + 3, 2.2, ref.g.position.z - 4.5], [(ref.g.position.x + who.g.position.x) / 2, 1.2, (ref.g.position.z + who.g.position.z) / 2], 3);
      if (rest < 0.2) { res(); return true; }
    }));
    face(ref, x, z); ref.run(0, 0); ref.pose("stand");
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.23, 0.015), new THREE.MeshBasicMaterial({ color: colour === "red" ? 0xe4002b : 0xffd400 }));
    card.position.set(0, -0.4, 0); ref.limbs.R.el.add(card);
    const yaw = ref.g.rotation.y;
    banner(colour === "red" ? T("RED CARD", "TARJETA ROJA") : T("YELLOW CARD", "TARJETA AMARILLA"), `${nm(side === "you" ? m.you : m.opp)} · ${who.name} · ${T("referee stopped, 0 m/s", "árbitro parado, 0 m/s")}`, 3, colour === "red" ? "bad" : "");
    cut([ref.g.position.x + Math.sin(yaw + 0.85) * 3.6, 1.8, ref.g.position.z + Math.cos(yaw + 0.85) * 3.6], [ref.g.position.x + Math.sin(yaw) * 0.5, 1.6, ref.g.position.z + Math.cos(yaw) * 0.5]);
    await anim(0.7, (f) => ref.pose("card", f));
    if (colour === "red") say(call("red", side === "you" ? m.you : m.opp), SAY.red);
    await wait(1.0); ref.limbs.R.el.remove(card);
    if (colour === "red") {
      m.men[side]--; board(); cheer(1.2);
      await anim(1.6, (f, dt) => { go(who, -40, who.g.position.z, 4, dt); shot([who.g.position.x + 5, 2.6, who.g.position.z + 6], [who.g.position.x, 1, who.g.position.z], 3); });
      who.g.visible = false;
    }
    ref.pose("stand");
  }

  /* what each question measures, drawn where it really is. Returns the box to frame: centre, width, height */
  function measure(id) {
    const g3 = new THREE.Group(); scene.add(g3);
    const glow = (o = {}) => new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide, ...o }), edge = new THREE.MeshBasicMaterial({ color: 0xffe14a });
    const add = (geo, mat, x, y, z) => { const mm = new THREE.Mesh(geo, mat); mm.position.set(x, y, z); g3.add(mm); return mm; };
    const bar = (a, b, r) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), mm = add(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 8), edge, 0, 0, 0); mm.position.lerpVectors(A, B, 0.5); mm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); };
    const tag = (text, x, y, z) => {
      const c = document.createElement("canvas"); c.width = 256; c.height = 80; const k = c.getContext("2d");
      k.fillStyle = "#0a1030e6"; k.beginPath(); k.moveTo(20, 4); k.arcTo(252, 4, 252, 76, 20); k.arcTo(252, 76, 4, 76, 20); k.arcTo(4, 76, 4, 4, 20); k.arcTo(4, 4, 252, 4, 20); k.fill();
      k.fillStyle = "#ffe14a"; k.font = "900 46px system-ui"; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(G.lang === "es" ? text.replace(".", ",") : text, 128, 43, 232);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, sizeAttenuation: false, fog: false })), h = 0.052 * 2 * Math.tan((camera.fov * Math.PI) / 360);
      sp.scale.set(h * 3.2, h, 1); sp.position.set(x, y, z); sp.renderOrder = 9; g3.add(sp);
    };
    const floor = (x0, x1, z0, z1, wt, dt_) => {
      add(new THREE.PlaneGeometry(x1 - x0, z1 - z0), glow(), (x0 + x1) / 2, 0.09, (z0 + z1) / 2).rotation.x = -Math.PI / 2;
      for (const [a, b] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) bar([a[0], 0.12, a[1]], [b[0], 0.12, b[1]], Math.max(0.14, (x1 - x0) / 220));
      tag(wt, (x0 + x1) / 2, 0.5, z1); tag(dt_, x1, 0.5, (z0 + z1) / 2);
      return { c: [(x0 + x1) / 2, 0, (z0 + z1) / 2], w: x1 - x0 + 6, h: (z1 - z0) * 0.85 + 4, deep: z1 - z0, up: 0.98 };
    };
    const E = -HALF_L; /* the goal you attack */
    if (id === "box") return { g3, ...floor(-20.16, 20.16, E, E + 16.5, "40 m", "15 m") };
    if (id === "goalbox") return { g3, ...floor(-9.16, 9.16, E, E + 5.5, "20 m", "5 m") };
    if (id === "half") return { g3, ...floor(-34, 34, E, 0, "70 m", "50 m") };
    if (id === "pitch") return { g3, ...floor(-34, 34, E, HALF_L, "70 m", "100 m") };
    if (id === "circle") {
      add(new THREE.CircleGeometry(9.15, 48), glow(), 0, 0.09, 0).rotation.x = -Math.PI / 2;
      add(new THREE.RingGeometry(9, 9.3, 64), edge, 0, 0.1, 0).rotation.x = -Math.PI / 2;
      bar([0, 0.16, 0], [9.15, 0.16, 0], 0.16); bar([-9.15, 0.16, 0], [0, 0.16, 0], 0.07); add(new THREE.SphereGeometry(0.34, 12, 8), edge, 0, 0.2, 0);
      tag("9 m", 4.6, 0.5, -1.4); tag(T("diameter ?", "diámetro ?"), 0, 0.5, 4.5);
      return { g3, c: [0, 0, 0], w: 22, h: 17, deep: 18, up: 0.98 };
    }
    if (id === "mouth") { add(new THREE.PlaneGeometry(7.32, 2.44), glow({ opacity: 0.4 }), 0, 1.22, E + 0.05); tag("7 m", 0, 3.1, E); tag("2 m", 4.4, 1.2, E); }
    else { tag("7 m", 0, 3.1, E); tag("2 m", -4.4, 1.2, E); tag("2 m", 4.4, 1.2, E); }
    if (id === "frame") { bar([-3.66, 0, E + 0.1], [-3.66, 2.44, E + 0.1], 0.13); bar([-3.66, 2.44, E + 0.1], [3.66, 2.44, E + 0.1], 0.13); bar([3.66, 2.44, E + 0.1], [3.66, 0, E + 0.1], 0.13); }
    return { g3, c: [0, 1.5, E], w: 11.5, h: 5, deep: 0, up: 0.2 };
  }
  /* put the measured shape in the part of the screen the question panel leaves free */
  function frameShape(v) {
    const H = S.h, Wd = S.w, pr = ui.firstElementChild.getBoundingClientRect(), cr = S.renderer.domElement.getBoundingClientRect(), side = pr.width < cr.width * 0.6;
    const l = side && pr.left - cr.left < cr.width * 0.3 ? pr.right - cr.left : 0, r = side && !l ? pr.left - cr.left : Wd, top = 62, bot = side ? H - 20 : Math.max(top + 120, pr.top - cr.top - 30);
    const f = H / 2 / Math.tan((camera.fov * Math.PI) / 360), dist = Math.min(230, Math.max((v.w / 2) * f / ((r - l) / 2), (v.h / 2) * f / ((bot - top) / 2)) * 1.08 + v.deep * 0.28);
    framing = { x: Wd / 2 - (l + r) / 2, y: H / 2 - (top + bot) / 2 };
    cut([v.c[0], v.c[1] + dist * Math.sin(v.up), v.c[2] + dist * Math.cos(v.up)], v.c);
  }
  /* the game stops and asks: you type the answer */
  async function maths() {
    const asked = store.get("asked") || [], q = M.mathsStop(m, clock, m.round, rng, asked), lang = () => (G.lang === "es" ? 1 : 0); let typed = "", wrong = false, view = null;
    if (window.__gzqa) window.__answer = q.answer;
    const mine = era, people = [...sides.you, ...sides.opp, ref, ball];
    whistle(1);
    if (q.half != null) {
      /* remember it, and once every question of this half has come up start the set again */
      const set = M.PITCH.filter((p) => p.half === q.half).map((p) => p.id), next = [...asked.filter((a) => a !== q.id), q.id];
      store.set("asked", set.every((a) => next.includes(a)) ? next.filter((a) => !set.includes(a) || a === q.id) : next);
      say(() => q.q[lang()]); people.forEach((p) => ((p.g || p).visible = false)); W.lid(false); view = measure(q.id);
    } else shot([0, 26, 34], [0, 0, 0], 1.5);
    const tidy = () => { if (view) scene.remove(view.g3); view = null; framing = null; W.lid(true); people.forEach((p) => ((p.g || p).visible = true)); };
    cleanup = tidy;
    await new Promise((res) => {
      let framed = false;
      const paint = () => {
        const shown = lang() ? typed.replace(".", ",") : typed;
        ui.innerHTML = `<div class="gz-panel gz-maths"><h3>⏸ ${T("Pitch maths", "Matemáticas de cancha")} · ${Math.floor(clock)}′</h3><p>${q.q[lang()]}</p>${q.rule ? `<p class="gz-rule">${q.rule[lang()]}</p>` : ""}${wrong ? `<p class="gz-how">${T("Look how", "Mira cómo")}: ${q.how}</p>` : ""}<output>${shown || "?"} <small>${q.unit}</small></output>
          <div class="gz-keys">${[1, 2, 3, "⌫", 4, 5, 6, 0, 7, 8, 9, "✓"].map((k) => `<button type="button" data-k="${k}">${k}</button>`).join("")}</div></div>`;
        ui.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => {
          if (mine !== era) return; const k = b.dataset.k;
          if (k === "⌫") typed = typed.slice(0, -1);
          else if (k === "✓") { if (!typed) return; if (Math.abs(parseFloat(typed) - q.answer) < 1e-6) { focus = 1; G.sfx.play("levelup"); hush(); ui.innerHTML = ""; if (view) view.g3.children.forEach((o) => (o.visible = !o.isSprite)); return res(); } wrong = true; typed = ""; G.sfx.play("wrong"); }
          else if (typed.length < 6) typed += k;
          paint();
        }));
        if (view && !framed) { framed = true; frameShape(view); }
      };
      paint();
    });
    banner(T("Correct!", "¡Correcto!") + (view ? ` ${lang() ? String(q.answer).replace(".", ",") : q.answer} ${q.unit}` : ""), T("Next shot: longer aim line, slower keeper.", "Próximo tiro: guía más larga y portero más lento."), 2.6, "good");
    await wait(1.8); if (mine !== era) return; tidy(); cleanup = null; fade();
  }

  const plays = makePlays({
    THREE, scene, ball, rng, T, G, ui, anim, wait, clamp, lerp, keeperOf: (side) => sides[side][0], onPitch, dirOf, other, WP, HALF_L, go, turn, face, spot, fade, cut, shot, banner, say, react, SAY, thud, cheer, tone, sound, erupt, goal,
    tension: (v) => (tension = v), keep: (s) => (keepGoal = s), era: () => era, match: () => m, cleanup: (f) => (cleanup = f),
    /* after a save, a block or a loose ball: booted away and play goes on */
    hoof: async (s, p, side) => {
      const them = other(side), gk = sides[them][0], near = p || onPitch(them).filter((q) => q !== gk).reduce((b, q) => (!b || q.g.position.distanceTo(ball.position) < b.g.position.distanceTo(ball.position) ? q : b), null);
      const from = ball.position.clone(), by = new THREE.Vector3(from.x, 0, from.z + s * 0.6);
      await anim(0.5, (f, dt) => { go(near, by.x, by.z, 11, dt); ball.position.y = Math.max(0.13, from.y * (1 - f)); shot([from.x * 0.4 + 12, 7, from.z - s * 12], [from.x, 0.6, from.z], 4); });
      await clearance({ s }, near, side, them, () => {});
    },
  });

  /* rain, on some grey evenings */
  let rain = null;
  const weather = (wet) => {
    if (rain) { scene.remove(rain); rain.geometry.dispose(); rain = null; }
    if (!wet) return;
    const N = 900, a = new Float32Array(N * 6);
    for (let i = 0; i < N; i++) { const x = rng() * 80 - 40, y = rng() * 26, z = rng() * 120 - 60; a.set([x, y, z, x + 0.06, y + 0.7, z], i * 6); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(a, 3));
    rain = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.45 })); scene.add(rain);
  };

  /* ---------- one whole match ---------- */
  async function lesson() {
    for (const [icon, head, say_, demo] of [["⚡", T("Speed", "Rapidez"), SAY.speed, "25 m/s"], ["🧭", T("Velocity", "Velocidad"), SAY.velocity, T("25 m/s, up and to the left", "25 m/s, arriba a la izquierda")]]) {
      say(say_); await press(`<div class="gz-big">${icon}</div><h3>${head}</h3><p>${say_()}</p><p class="gz-demo">${demo}</p><button type="button" class="gz-go" data-v="ok">${T("Next", "Siguiente")}</button>`);
    }
    store.set("lesson", 1);
  }
  async function eventRun(e) {
    if (e.k === "card") { skipOn(); await showCard(e.side, e.colour); return skipOff(); }
    if (e.k === "maths") return maths();
    if (e.k === "offside") return attack(e.side, 1, null, true);
    if (e.k === "hand") { if (await handScene(e)) await eventRun({ k: "pen", side: e.side }); return; }
    if (e.k === "attack") return plays.chance(e.side);
    return e.side === "you" ? ourKick(e) : theirKick(e);
  }
  /* the foul happens exactly where the kick will be taken. The area ends 16.5 m from the goal line */
  async function foulScene(e) {
    const s = dirOf(e.side), pen = e.k === "pen", check = !m.varUsed && rng() < 0.5;
    if (check) m.varUsed = 1; /* one for a foul or handball, one kept for the offside */
    const dist = pen ? (check ? 16.2 + rng() * 0.2 : 8 + rng() * 6) : check ? 16.65 + rng() * 0.2 : e.dist, x = pen ? (rng() - 0.5) * 20 : e.x;
    if (!pen) e.dist = Math.round(dist * 10) / 10;
    const any = (list) => list[Math.floor(rng() * list.length)];
    const victim = any(onPitch(e.side).slice(5)), foul = any(onPitch(other(e.side)).slice(1, 9)), at = new THREE.Vector3(...WP(s, x, 0, dist));
    /* a different run, side and camera every time */
    const th = (rng() - 0.5) * 1.8, camSide = rng() < 0.5 ? -1 : 1, tackle = rng() < 0.5 ? -1 : 1;
    const fx = x + Math.sin(th) * 7.5, fd = dist + Math.cos(th) * 7.5, tx = x + tackle * 3.8, td = dist + 2.6;
    /* nobody else may already be standing where it happens */
    const path = [WP(s, fx, 0, fd), WP(s, x, 0, dist), WP(s, tx, 0, td)];
    [...onPitch("you"), ...onPitch("opp"), ref].forEach((p, i) => {
      if (p === victim || p === foul) return;
      const near = (a, b) => { const dx = b[0] - a[0], dz = b[2] - a[2], u = clamp(((p.g.position.x - a[0]) * dx + (p.g.position.z - a[2]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(p.g.position.x - a[0] - dx * u, p.g.position.z - a[2] - dz * u); };
      if (Math.min(near(path[0], path[1]), near(path[2], path[1])) > 4.5) return;
      const a = i * 2.4, px = at.x + Math.cos(a) * (9 + (i % 4)), pz = at.z + Math.sin(a) * (9 + (i % 4));
      p.g.position.set(clamp(px, -33, 33), 0, clamp(pz, -51, 51)); face(p, at.x, at.z); p.pose("stand");
    });
    const ground = (p) => { p.body.position.y = 0; p.g.updateMatrixWorld(true); p.body.position.y = 0.02 - new THREE.Box3().setFromObject(p.body).min.y; };
    const run = async (slow, look) => {
      for (const p of [victim, foul]) { p.body.rotation.set(0, 0, 0); p.body.position.set(0, 0, 0); } spot(victim, s, fx, fd, x, dist); spot(foul, s, tx, td, x, dist);
      const from = victim.g.position.clone(), chaser = foul.g.position.clone(); play.fly = null; play.wind = null;
      await anim(1.1 * slow, (f, dt) => {
        victim.g.position.lerpVectors(from, at, f); victim.run(dt, 5.5); foul.g.position.lerpVectors(chaser, at, f * 0.9); face(foul, at.x, at.z); foul.run(dt, 6);
        ball.position.set(victim.g.position.x + Math.sin(victim.g.rotation.y) * 0.55, 0.13, victim.g.position.z + Math.cos(victim.g.rotation.y) * 0.55); look(f);
      });
      ball.position.set(at.x, 0.13, at.z); thud(9);
      /* a real trip: the runner's speed carries him forward over the leg, onto his hands and into a roll on to one side.
         The tackler stays low, sliding feet first on his hip with one hand down behind him */
      const vy = victim.g.rotation.y, fy = foul.g.rotation.y, v0 = victim.g.position.clone(), f0 = foul.g.position.clone(), H = 0.95;
      const limb = (p, n, k, hip, knee, sh, out) => { const l = p.limbs[n]; l.hip.rotation.set(hip * k, 0, l.sx * 0.08); l.knee.rotation.x = knee * k + 0.04; l.sh.rotation.set(sh * k, 0, l.sx * (0.13 + out * k)); l.el.rotation.x = -0.3 * k; };
      await anim(0.95 * slow, (f) => {
        const fly = clamp(f / 0.5, 0, 1), roll = clamp((f - 0.55) / 0.45, 0, 1), go_ = 1 - Math.pow(1 - clamp(f / 0.75, 0, 1), 2);
        victim.g.position.set(v0.x + Math.sin(vy) * 2.1 * go_, 0, v0.z + Math.cos(vy) * 2.1 * go_);
        const pitch = 1.5 * (fly * fly * (3 - 2 * fly));
        victim.body.rotation.set(pitch, 0, 0); victim.body.position.set(0, 0, -H * Math.sin(pitch));
        victim.torso.rotation.set(-0.15 * fly + 0.35 * roll, 0, 0);
        limb(victim, "L", fly, 0.35 - 0.7 * roll, 1.5 - 0.5 * roll, -2.7 + 1.4 * roll, 0.35);
        limb(victim, "R", fly, -0.25 - 0.5 * roll, 0.6 + 1.1 * roll, -2.5 + 1.6 * roll, 0.5);
        ground(victim); victim.body.position.y += Math.sin(fly * Math.PI) * 0.4; /* in the air for a moment */
        victim.body.rotation.y = roll * 0.9; if (roll > 0) { const air = victim.body.position.y; ground(victim); victim.body.position.y = Math.min(air, victim.body.position.y); }
        const k = clamp(f / 0.3, 0, 1), sl = 1 - Math.pow(1 - clamp(f / 0.6, 0, 1), 2);
        foul.g.position.set(f0.x + Math.sin(fy) * 0.9 * sl, 0, f0.z + Math.cos(fy) * 0.9 * sl);
        foul.body.rotation.set(-0.75 * k, 0, 0.35 * k); foul.body.position.set(0, 0, H * 0.7 * Math.sin(k * 0.75)); foul.torso.rotation.set(0.35 * k, 0, 0);
        limb(foul, "L", k, -0.75, 0.05, 0.9, 0.35); limb(foul, "R", k, -0.35, 1.9, -0.7, 0.7);
        ground(foul); ball.position.set(at.x + Math.sin(fy) * 3.5 * sl, 0.13, at.z + Math.cos(fy) * 3.5 * sl); look(1);
      });
    };
    /* both get up in their own time instead of popping upright */
    const getUp = async (list) => {
      const from = list.map((p) => ({ p, r: p.body.rotation.clone(), y: p.body.position.y, z: p.body.position.z, t: p.torso.rotation.x }));
      await anim(0.8, (f) => from.forEach(({ p, r, y, z, t: tx0 }) => {
        const u = f * f * (3 - 2 * f), v = 1 - u; p.body.rotation.set(r.x * v, r.y * v, r.z * v); p.body.position.z = z * v;
        p.torso.rotation.x = tx0 * v + Math.sin(u * Math.PI) * 0.5;
        ["L", "R"].forEach((id) => { const l = p.limbs[id]; for (const j of ["hip", "knee", "sh", "el"]) { l[j].rotation.x *= 0.9; } l.knee.rotation.x = Math.max(l.knee.rotation.x, Math.sin(u * Math.PI) * 1.2); });
        p.body.position.y = 0; ground(p); p.body.position.y = lerp(y, p.body.position.y, u);
      }));
      list.forEach((p) => { p.body.rotation.set(0, 0, 0); p.body.position.set(0, 0, 0); p.pose("stand"); });
    };
    cut(WP(s, x + 8 * camSide, 3.6, dist + 5), WP(s, x, 0.5, dist));
    await run(1, () => shot(WP(s, x + 7 * camSide, 3, dist + 3), WP(s, x, 0.5, dist), 4));
    if (window.__gzhold) { window.__fall = [victim, foul].map((p) => +new THREE.Box3().setFromObject(p.body).min.y.toFixed(2)); cut(WP(s, x + 4.5 * camSide, 0.7, dist + 0.5), WP(s, x, 0.3, dist)); await window.__gzhold(); }
    if (!check) chat("foul");
    const call = (p) => (p ? T("PENALTY!", "¡PENALTI!") : T("FREE KICK", "TIRO LIBRE"));
    const where = `${dist.toFixed(1)} m ${T("from the goal line", "de la línea de fondo")}`;
    const overturned = check && rng() < 0.5, first = overturned ? !pen : pen;
    m.fouler = { side: other(e.side), p: foul };
    whistle(1); banner(call(first), check ? "" : where, 1.4, e.side === "you" ? "good" : "bad");
    await wait(check ? 1.1 : 0.7);
    if (check) { skipOn(); await varCheck(s, x, dist, pen, overturned, where, run); skipOff(); }
    await getUp([victim, foul]);
  }
  /* the referee runs to the screen beside the pitch */
  async function toScreen(s, x, dist) {
    const side = x >= 0 ? 1 : -1, screen = new THREE.Group(); scene.add(screen);
    const box = (w, h, d, c, y, o = {}) => { const mm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, ...o })); mm.position.y = y; screen.add(mm); return mm; };
    box(0.12, 1.1, 0.12, 0x222831, 0.55); box(1.3, 0.85, 0.1, 0x10141f, 1.55); box(1.16, 0.72, 0.12, 0x2f6bff, 1.55, { emissive: 0x1d4ed8 });
    const sp = WP(s, side * 36.8, 0, dist + 2); /* off the pitch, between the touchline and the boards */ screen.position.set(...sp); screen.rotation.y = Math.atan2(at(s, x, dist).x - sp[0], at(s, x, dist).z - sp[2]);
    const from = WP(s, side * 23, 0, dist + 3); put(ref, from[0], from[2], sp[0], sp[2]);
    const goal = WP(s, side * 35.4, 0, dist + 2);
    await anim(1.9, (f, dt) => { go(ref, goal[0], goal[2], 5, dt); shot([ref.g.position.x - (sp[0] - from[0]) * 0.5, 2.4, ref.g.position.z + 4.5], [sp[0], 1.3, sp[2]], 3); });
    ref.pose("stand"); face(ref, sp[0], sp[2]);
    return { side, screen };
  }
  /* a shot strikes an arm in the area. Returns true when a penalty is given */
  async function handScene(e) {
    const s = dirOf(e.side), h = M.HANDS.find((x) => x.id === e.id), any = (l) => l[Math.floor(rng() * l.length)];
    const x = (rng() - 0.5) * 14, dist = 9 + rng() * 4, shooter = any(onPitch(e.side).slice(6)), man = any(onPitch(other(e.side)).slice(1, 6));
    const hit = at(s, x, dist), from = at(s, x + (rng() - 0.5) * 4, dist + h.metres);
    [...onPitch("you"), ...onPitch("opp"), ref].forEach((p, i) => {
      if (p === shooter || p === man || Math.hypot(p.g.position.x - hit.x, p.g.position.z - hit.z) > 7 + h.metres * 0.6) return;
      const a = i * 2.4; p.g.position.set(clamp(hit.x + Math.cos(a) * (10 + (i % 4)), -33, 33), 0, clamp(hit.z + Math.sin(a) * (10 + (i % 4)), -51, 51)); face(p, hit.x, hit.z); p.pose("stand");
    });
    put(shooter, from.x, from.z, hit.x, hit.z); put(man, hit.x, hit.z, from.x, from.z); shooter.body.rotation.x = man.body.rotation.x = 0; man.pose("stand"); play.fly = null;
    const arm = man.limbs.L, lift = { in: 0.06, half: 0.62, out: 1.5, high: 2.55 }[h.arm];
    const pose = () => { arm.sh.rotation.set(0, 0, arm.sx * lift); arm.el.rotation.x = -0.1; };
    pose(); man.g.updateWorldMatrix(true, true);
    const sh = arm.sh.getWorldPosition(new THREE.Vector3()), el = arm.el.getWorldPosition(new THREE.Vector3()), touch = el.clone().addScaledVector(el.clone().sub(sh), h.arm === "in" ? 0.2 : 0.5);
    const start = new THREE.Vector3(from.x, 0.13, from.z).lerp(new THREE.Vector3(hit.x, 0.13, hit.z), 0.06), side = x >= 0 ? -1 : 1;
    /* from just behind the shooter, so both players are in the picture on a tall phone too */
    const back = new THREE.Vector3(start.x - hit.x, 0, start.z - hit.z).normalize(), wing = new THREE.Vector3(back.z, 0, -back.x);
    const eye = hit.clone().addScaledVector(back, h.metres + 5.5).addScaledVector(wing, 2.6 * side * s), mid = hit.clone().lerp(start, 0.25);
    const view = () => shot([eye.x, 3, eye.z], [mid.x, 0.9, mid.z], 4);
    const flight = async (slow, look) => {
      ball.position.copy(start);
      await anim(0.6 * slow, (f) => { shooter.pose("kick", f * 0.45); pose(); look(f); });
      thud(20);
      await anim((h.metres / h.speed) * 1.3 * slow, (f) => { shooter.pose("kick", 0.45 + f * 0.55); pose(); ball.position.lerpVectors(start, touch, f); ball.position.y += Math.sin(f * Math.PI) * 0.25; look(f); });
    };
    cut([eye.x, 3.2, eye.z], [mid.x, 0.9, mid.z]);
    await flight(1, view); thud(12); sound("ooh", 0.8);
    const after = touch.clone().add(new THREE.Vector3((rng() - 0.5) * 2.4, 0, (from.z - hit.z) * 0.18)); after.y = 0.13;
    await anim(0.6, (f) => { pose(); ball.position.lerpVectors(touch, after, f); ball.position.y += Math.sin(f * Math.PI) * 0.35; onPitch(e.side).slice(6).forEach((p) => p !== shooter && p.g.position.distanceTo(man.g.position) < 16 && p.pose("cheer", now + p.num)); });
    if (e.first) whistle(1); banner(e.first ? T("PENALTY!", "¡PENALTI!") : T("Play on!", "¡Sigan!"), T("Handball? The players appeal…", "¿Mano? Los jugadores reclaman…"), 1.8, ""); await wait(1.8);
    /* only a real doubt goes to VAR, and only once; otherwise the referee just decides */
    const review = h.hot && !m.varUsed;
    if (!review) {
      tune("reveal"); whistle(1); sound("ooh", 0.8);
      banner(e.pen ? T("PENALTY!", "¡PENALTI!") : T("NO PENALTY", "NO ES PENALTI"), h.why[G.lang === "es" ? 1 : 0], 2.4, e.pen === (e.side === "you") ? "good" : "bad");
      say(e.pen ? SAY.handPen : SAY.handNo); await wait(2); man.pose("stand"); return e.pen;
    }
    m.varUsed = 1; skipOn();
    /* VAR: the replay, slowed right down, with the arm ringed */
    tune("var"); say(SAY.handVar); banner("📺 VAR", T("Was it handball?", "¿Fue mano?"), 2.2);
    const { screen } = await toScreen(s, x, dist);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.028, 8, 36), new THREE.MeshBasicMaterial({ color: 0xff3d68, depthTest: false })); ring.position.copy(touch); ring.renderOrder = 8;
    put(man, hit.x, hit.z, from.x, from.z);
    const facing = new THREE.Vector3(from.x - hit.x, 0, from.z - hit.z).normalize(), across = new THREE.Vector3(facing.z, 0, -facing.x);
    const close = (k) => { const p = new THREE.Vector3(hit.x, 1.75, hit.z).addScaledVector(facing, k).addScaledVector(across, side * s * -2); shot([p.x, p.y, p.z], [(hit.x + touch.x) / 2, 1.3, (hit.z + touch.z) / 2], 4); };
    cut([hit.x + facing.x * 4.5, 1.8, hit.z + facing.z * 4.5], [hit.x, 1.3, hit.z]);
    const secs = h.metres / h.speed, time = secs < 0.15 ? T("a tenth of a second to react", "una décima de segundo para reaccionar") : secs < 0.3 ? T("a fifth of a second to react", "una quinta parte de segundo para reaccionar") : T("half a second to react", "medio segundo para reaccionar");
    banner(T("REPLAY", "REPETICIÓN"), T("Slow motion", "Cámara lenta"), 2); await flight(4, () => close(4.2));
    scene.add(ring); banner(`${h.metres} m · ${h.speed} m/s`, time, 3);
    await anim(3, (f) => { pose(); ring.lookAt(camera.position); ring.scale.setScalar(1 + Math.sin(f * 24) * 0.12); close(4.2 - f * 1.6); });
    scene.remove(ring);
    put(ref, ref.g.position.x, ref.g.position.z, hit.x, hit.z); cut([ref.g.position.x + Math.sin(ref.g.rotation.y) * 3.4, 1.9, ref.g.position.z + Math.cos(ref.g.rotation.y) * 3.4], [ref.g.position.x, 1.3, ref.g.position.z]);
    await anim(0.6, (f) => ref.pose("card", f));
    const changed = e.first !== e.pen;
    tune("reveal"); whistle(1); sound("ooh", 1); cheer(1.4);
    banner(e.pen ? T("PENALTY!", "¡PENALTI!") : T("NO PENALTY", "NO ES PENALTI"), h.why[G.lang === "es" ? 1 : 0] + (changed ? T(" VAR changes the call!", " ¡El VAR cambia la decisión!") : ""), 3, e.pen === (e.side === "you") ? "good" : "bad");
    const why = () => h.why[G.lang === "es" ? 1 : 0];
    if (h.hot || changed) say(e.pen ? SAY.handPen : SAY.handNo, why, react("furious")); else say(e.pen ? SAY.handPen : SAY.handNo, why);
    await wait(2.6);
    /* the side that lost the argument surrounds the referee */
    if (h.hot || changed) {
      const losers = onPitch(e.pen ? other(e.side) : e.side).slice(1, 6), r = ref.g.position;
      losers.forEach((p, i) => { const a = -1.3 + i * 0.65 + ref.g.rotation.y; p.g.position.set(r.x + Math.sin(a) * 6, 0, r.z + Math.cos(a) * 6); face(p, r.x, r.z); });
      banner(T("CONTROVERSY!", "¡POLÉMICA!"), T("The players surround the referee", "Los jugadores rodean al árbitro"), 2.8, "bad"); tone(150, 0.9, 0.12, "sawtooth", 0, 90); sound("ooh", 1);
      await anim(2.8, (f, dt) => {
        losers.forEach((p, i) => { const a = -1.3 + i * 0.65 + ref.g.rotation.y, tx = r.x + Math.sin(a) * 1.5, tz = r.z + Math.cos(a) * 1.5; if (go(p, tx, tz, 4.5, dt) < 0.2) { face(p, r.x, r.z); p.pose("cheer", now * 1.4 + i); } });
        face(ref, r.x + Math.sin(ref.g.rotation.y + Math.sin(now * 3) * 0.3), r.z + Math.cos(ref.g.rotation.y));
        shot([r.x + Math.sin(f * 1.6 - 0.8) * 6, 4.2, r.z + Math.cos(f * 1.6 - 0.8) * 6], [r.x, 1.2, r.z], 3);
      });
    }
    scene.remove(screen); ref.pose("stand"); man.pose("stand"); skipOff();
    return e.pen;
  }
  async function varCheck(s, x, dist, pen, overturned, where, run) {
    tune("var"); say(SAY.var); banner("📺 VAR", T("Was it inside the area?", "¿Fue dentro del área?"), 2.2);
    /* the referee runs to the screen on the touchline */
    const { side, screen } = await toScreen(s, x, dist);
    /* the replay, from above, with the line of the area lit */
    const line = new THREE.Mesh(new THREE.BoxGeometry(40.32, 0.04, 0.16), new THREE.MeshBasicMaterial({ color: 0xffe14a })); line.position.set(...WP(s, 0, 0.05, 16.5)); scene.add(line);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.62, 30), new THREE.MeshBasicMaterial({ color: 0xff3d68, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(...WP(s, x, 0.07, dist));
    cut(WP(s, x + 3, 13, dist + 3), WP(s, x, 0, dist));
    banner(T("REPLAY", "REPETICIÓN"), T("The area ends 16.5 m out", "El área acaba a 16,5 m"), 2.6);
    await run(1.9, (f) => shot(WP(s, x + 3 - f * 2, 12 - f * 4, dist + 3 - f), WP(s, x, 0, dist), 3));
    scene.add(ring); banner(where, dist < 16.5 ? T("Inside the line…", "Dentro de la línea…") : T("Outside the line…", "Fuera de la línea…"), 1.8);
    await anim(1.6, (f) => { ring.scale.setScalar(1 + Math.sin(f * 18) * 0.15); shot(WP(s, x + 0.5, 6 - f, dist + 1.2), WP(s, x, 0, dist), 2); });
    scene.remove(line); scene.remove(ring);
    cut([ref.g.position.x - side * -s * 3.2, 1.9, ref.g.position.z + 3], [ref.g.position.x, 1.3, ref.g.position.z]);
    await anim(0.5, (f) => ref.pose("card", f));
    tune("reveal"); whistle(1); say(pen ? SAY.varPen : SAY.varFk); sound("ooh", 0.9); cheer(1.3);
    banner(pen ? T("PENALTY!", "¡PENALTI!") : T("FREE KICK", "TIRO LIBRE"), overturned ? T("VAR changes the call!", "¡El VAR cambia la decisión!") : T("The call stands", "Se mantiene la decisión"), 2.2, pen ? "good" : "");
    await wait(1.8); scene.remove(screen); ref.pose("stand");
  }
  const at = (s, x, dist) => new THREE.Vector3(...WP(s, x, 0, dist));
  async function runPeriod() {
    period = M.periodPlan(m, rng); clock = M.PERIODS[m.period].from; const P = M.PERIODS[m.period];
    kickoff(m.period % 2 ? "opp" : "you"); board(); whistle(1); cheer(0.8);
    banner([T("Kick-off", "¡Comienza!"), T("Second half", "Segunda parte"), T("Extra time", "Prórroga"), T("Extra time", "Prórroga")][m.period], `${P.from}′ → ${P.to}′`, 1.8);
    tuneOff(); music.stop && music.stop();
    chat("kickoff");
    const added = (to, drive) => playTo(to, drive);
    for (const slot of period.slots) {
      /* in stoppage time the next thing happens soon: no dead minutes */
      const at = clock >= P.to ? clock + 0.5 : Math.min(period.end, Math.max(slot.min, clock + 3));
      const events = M.decide(m, { ...slot, min: at }, rng);
      if (!events.length) continue;
      const first = events.find((e) => e.k !== "card") || events[0];
      const drive = first.k === "maths" ? null : first.side === "you" && first.k !== "card" ? { side: "you", x: first.x || 0, z: -HALF_L + (first.dist || 11) + 14 } : first.k === "card" ? null : { side: "opp", x: -(first.x || 0), z: HALF_L - (first.dist || 14) - 14 };
      await added(at, drive);
      const scored = m.goals.you + m.goals.opp;
      /* a fault in one moment must never freeze the match: note it, tidy up and play on */
      try {
        const kick = events.find((e) => e.k === "fk" || e.k === "pen"); if (kick) await foulScene(kick);
        for (const e of events) await eventRun(e);
      } catch (err) { console.error(err); ui.innerHTML = ""; banner(""); aimLine.visible = aimDot.visible = false; }
      if (events.some((e) => e.k !== "maths")) {
        const next = other(events.at(-1).side);
        if (m.goals.you + m.goals.opp > scored) kickoff(next); else if (!m.playedOn) keeperBall(next);
        m.playedOn = false;
      }
    }
    await added(clock >= P.to ? Math.min(period.end, clock + 0.8) : period.end);
    whistle(3); period = null;
  }
  async function halfTime(label) {
    tune("break"); say(SAY.half, react("half")); cheer(1.5);
    banner(label, `${m.goals.you}-${m.goals.opp} · ${T("your fastest shot", "tu tiro más rápido")} ${stats.best ? Math.round(stats.best * 3.6) + " km/h" : "—"}`, 5.5);
    await anim(2, (f) => { shot([-26 + f * 30, 6, -28], [-34 + f * 26, 9, -66], 3); cheer(1); });
    await anim(2, (f) => { shot([22, 8 + f * 3, 30 - f * 50], [52, 9, 24 - f * 46], 3); cheer(1); });
  }
  async function shootout() {
    say(SAY.shootout); banner(T("PENALTY SHOOTOUT", "TANDA DE PENALTIS"), "", 2.4); await wait(2.4);
    let a = 0, b = 0, ka = 0, kb = 0; m.shoot = { dots: { you: "", opp: "" } };
    const goalsBefore = { ...m.goals };
    for (;;) {
      board();
      if (await ourKick({ k: "pen", side: "you" })) { a++; m.shoot.dots.you += "🟢"; } else m.shoot.dots.you += "🔴";
      ka++; m.goals = { ...goalsBefore }; board(); if (M.shootoutOver(a, b, ka, kb)) break;
      if (await theirPenalty()) { b++; m.shoot.dots.opp += "🟢"; } else m.shoot.dots.opp += "🔴";
      kb++; m.goals = { ...goalsBefore }; board(); if (M.shootoutOver(a, b, ka, kb)) break;
    }
    m.pens = [a, b]; return a > b;
  }
  /* the broadcast drone: over the roof, past the floodlights, down to the pitch, with beams and fireworks */
  async function flyover() {
    const people = [...sides.you, ...sides.opp, ref]; people.forEach((p) => (p.g.visible = false));
    const show = (stage = new THREE.Group()); scene.add(show);
    const beams = [[-48, -66], [48, -66], [-48, 66], [48, 66]].map(([x, z], i) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(5, 70, 20, 1, true), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x9fd0ff : 0xfff1c0, transparent: true, opacity: W.covered ? 0.045 : 0.11, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      cone.geometry.translate(0, -35, 0); cone.rotation.x = Math.PI; cone.position.set(x, 8, z); show.add(cone); return cone;
    });
    const colours = [m.you.home.kit, m.opp.home.kit, "#ffd23f", "#ffffff", m.you.home.trim];
    const rockets = [...Array(9).keys()].map((i) => {
      const n = 110, dirs = [...Array(n)].map(() => new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(5 + Math.random() * 6)), geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      const dots = new THREE.Points(geo, new THREE.PointsMaterial({ color: colours[i % colours.length], size: 1.1, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      dots.position.set((i % 2 ? 1 : -1) * (30 + Math.random() * 25), 34 + Math.random() * 18, -60 + Math.random() * 120); dots.visible = false; dots.frustumCulled = false; show.add(dots);
      return { dots, dirs, at: 0.6 + i * 0.8, bang: false };
    });
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const path = new THREE.CatmullRomCurve3([V(48, 62, 52), V(2, 60, 50), V(-60, 50, 32), V(-34, 15, -44), V(8, 8, -24), V(24, 17, 24), V(-30, 18, 40)]);
    const look = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, 0, 0), V(0, 4, -6), V(8, 5, 4), V(0, 5, 34), V(-6, 2, -4), V(0, 2, 0)]);
    let skip = false, dipped = false; const mine = era;
    ui.innerHTML = `<button type="button" class="gz-skip">${T("Skip", "Saltar")} ▶</button>`; ui.querySelector(".gz-skip").onclick = () => (skip = true);
    banner(T("GOLAZO GLOBAL CUP", "COPA GOLAZO GLOBAL"), `${nm(m.you)} v ${nm(m.opp)} · ${M.ROUNDS[cup.round][G.lang]}${W.covered ? T(" · glass roof", " · techo de cristal") : ""}`, 5);
    fade(); roar = 1;
    await new Promise((res) => { let t = 0; task((dt) => {
      t += dt; const f = Math.min(1, t / 9.5), e = f * f * (3 - 2 * f);
      if (W.covered && e < 0.55) { /* the helicopter: high over the glass, watching the roof slide shut */
        const a = 1.15 + e * 1.5, u = e / 0.55;
        cam.p.set(Math.cos(a) * lerp(125, 82, u), lerp(188, 108, u), Math.sin(a) * lerp(165, 120, u)); cam.look.set(0, 30, 0);
        const v = clamp((u - 0.22) / 0.66, 0, 1); W.slide(1 - v * v * (3 - 2 * v));
      } else {
        if (W.covered && !dipped) { dipped = true; W.slide(0); fade(); }
        path.getPoint(e, cam.p); look.getPoint(e, cam.look); if (W.covered) cam.p.y = Math.min(cam.p.y * 0.4, 17);
      }
      cam.tp.copy(cam.p); cam.tl.copy(cam.look);
      beams.forEach((b, i) => { b.rotation.z = Math.sin(t * 0.9 + i * 1.7) * 0.5; b.rotation.x = Math.PI + Math.cos(t * 0.7 + i) * 0.35; });
      for (const r of rockets) {
        const u = t - r.at; if (u < 0 || u > 1.8) { r.dots.visible = false; continue; }
        if (!r.bang) { r.bang = true; tone(120, 0.3, 0.25, "triangle", 0, 40); }
        r.dots.visible = true; r.dots.material.opacity = 1 - u / 1.8;
        const a = r.dots.geometry.attributes.position; r.dirs.forEach((d, i) => { const k = 1 - Math.exp(-u * 2.6); a.setXYZ(i, d.x * k, d.y * k - u * u * 2.2, d.z * k); }); a.needsUpdate = true;
      }
      if (f >= 1 || skip) { res(); return true; }
    }); });
    if (mine !== era) return;
    scene.remove(show); stage = null; W.slide(0); ui.innerHTML = ""; banner(""); people.forEach((p) => (p.g.visible = true)); fade();
  }
  async function match(covered) {
    reset(); crowdMode(true);
    const oppId = M.opponentOf(cup);
    m = M.newMatch(cup.you, oppId, cup.round, rng); stats = { best: 0 }; focus = 0;
    teamsOn(m.you, m.opp); kickoff("you"); hud.hidden = false; hud.last = ""; clock = 0; board();
    W.cover(covered ?? rng() < 0.5);
    /* conditions: every ground and evening looks different */
    const sky = ["night", "day", "sunset", "grey"][Math.floor(rng() * 4)]; W.sky(sky); weather(sky === "grey" && !W.covered);
    tune("entrance");
    try { await flyover(); } catch (err) { console.error(err); ui.innerHTML = ""; banner(""); [...sides.you, ...sides.opp, ref].forEach((p) => (p.g.visible = true)); } /* the show must never block the match */
    /* the walk-out, anthems and team photos */
    say(call("plays", m.you), call("against", m.opp));
    music.stop && music.stop(); tuneOff();
    try { await ceremony(m, sides, ref, assistants); } catch (err) { console.error(err); ui.innerHTML = ""; banner(""); ball.visible = true; kickoff("you"); } /* the show must never block the match */
    cut([-30, 18, 40], [0, 2, 0]);
    if (!store.get("lesson")) await lesson();
    m.period = 0; await runPeriod(); await halfTime(T("HALF TIME", "DESCANSO"));
    m.period = 1; await runPeriod();
    let won = m.goals.you > m.goals.opp;
    if (m.goals.you === m.goals.opp) {
      say(SAY.extra); banner(T("EXTRA TIME", "PRÓRROGA"), "15′ + 15′", 2.6); await wait(2.6);
      m.period = 2; await runPeriod(); m.period = 3; await runPeriod();
      won = m.goals.you > m.goals.opp;
      if (m.goals.you === m.goals.opp) won = await shootout();
    }
    await fullTime(won);
  }
  async function fullTime(won) {
    hud.hidden = true; const round = cup.round, champion = won && round === 3;
    const t = won ? m.you : m.opp;
    cheer(1.8); W.confetti(0, 0, [t.kit, t.trim, "#ffd23f"]);
    onPitch(won ? "you" : "opp").forEach((p, i) => { put(p, -8 + (i % 6) * 3, -3 + Math.floor(i / 6) * 3, -8 + (i % 6) * 3, 20); });
    onPitch(won ? "opp" : "you").forEach((p, i) => put(p, 18 + (i % 3) * 2, -14 + i * 2.4, 0, 0));
    cut([0, 3, 17], [0, 1.4, 0]);
    let dance = true; task((dt) => { if (!dance) return true; onPitch(won ? "you" : "opp").forEach((p) => p.pose("cheer", now + p.num)); shot([Math.sin(now * 0.25) * 17, 4, Math.cos(now * 0.25) * 17], [0, 1.3, 0], 2); });
    tune(won ? "win" : "break"); say(call("winner", t), champion ? SAY.champion : won ? SAY.win : SAY.lose);
    if (champion) { store.set("cup", null); store.set("titles", (store.get("titles") || 0) + 1); } else if (won) { cup = M.advance(cup, rng); store.set("cup", cup); } else store.set("cup", null);
    G.setStars(round, won ? 3 : 1);
    const pens = m.pens ? ` (${m.pens[0]}-${m.pens[1]} ${T("on penalties", "en penaltis")})` : "";
    await wait(2.5);
    const a = await press(`<div class="gz-big">${champion ? "🏆" : won ? "🎉" : "💪"}</div><h3>${champion ? T("WORLD CHAMPIONS!", "¡CAMPEONES DEL MUNDO!") : won ? T("YOU WIN!", "¡HAS GANADO!") : T("Knocked out", "Eliminado")}</h3><p class="gz-final">${flag(m.you)} ${m.goals.you}-${m.goals.opp} ${flag(m.opp)}${pens}</p>
      <button type="button" class="gz-go" data-v="next">${champion ? T("New cup", "Nueva copa") : won ? T("See the draw", "Ver el sorteo") : T("Back to the round of 16", "Volver a octavos")}</button><button type="button" class="gz-alt" data-v="menu">${T("Main menu", "Menú principal")}</button>`);
    dance = false;
    if (a === "menu" || champion) return title();
    if (won) { await draw(); return match(); }
    cup = M.newCup(m.you.id, rng); store.set("cup", cup); await draw(); match();
  }

  /* ---------- the draw: officials, the glass bowl, a name on a card ---------- */
  /* your shirt for the next match: the real home or away colours */
  const swatch = (k) => `<i style="background:${k.pat && k.pat[0] === "v" ? `repeating-linear-gradient(90deg,${k.kit} 0 4px,${k.pat[1]} 4px 8px)` : k.pat && k.pat[0] === "h" ? `repeating-linear-gradient(0deg,${k.kit} 0 4px,${k.pat[1]} 4px 8px)` : k.kit};border-bottom:8px solid ${k.shorts}"></i>`;
  let kitView = null;
  const kitPicker = () => { const t = M.team(cup.you), on = store.get("kit") === "away" ? "away" : "home"; return `<div class="gz-kits" role="group">${["home", "away"].map((c) => `<button type="button" data-kit="${c}" aria-pressed="${c === on}">${swatch(t[c])}<span>${c === "home" ? T("Home kit", "Local") : T("Away kit", "Visitante")}</span></button>`).join("")}</div>`; };
  addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-kit]"); if (!b) return; store.set("kit", b.dataset.kit); b.parentElement.querySelectorAll("[data-kit]").forEach((x) => x.setAttribute("aria-pressed", x === b)); if (kitView) kitView(); });
  async function draw() {
    reset(); crowdMode(false); clearPlayers();
    const rival = M.team(M.opponentOf(cup)), you = M.team(cup.you); W.dress(you, rival);
    const gap = rival.rating - you.rating, level = gap > -2 ? "drawHard" : gap < -9 ? "drawEasy" : "drawEven", final = cup.round === 3;
    const g = (stage = new THREE.Group()); scene.add(g);
    const lights = [S.hemi.intensity, S.sun.intensity], dim = (k) => { S.hemi.intensity = lights[0] * k; S.sun.intensity = lights[1] * k; };
    cleanup = () => { dim(1); framing = null; };
    const add = (geo, mat, x = 0, y = 0, z = 0, parent = g) => { const mm = new THREE.Mesh(geo, mat); mm.position.set(x, y, z); parent.add(mm); return mm; };
    const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.4, ...o }), flat = (o) => new THREE.MeshBasicMaterial(o), glowing = (color, opacity) => flat({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const canvasTex = (w, h, paint) => { const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
    const gold = std(0xffcf45, { metalness: 0.65, roughness: 0.22, emissive: 0x5a3c00 });
    /* the hall: a dark drum with a band of lettering and columns of light, so the night is all ours */
    const wall = canvasTex(2048, 512, (x, w, h) => {
      const k = x.createLinearGradient(0, 0, 0, h); k.addColorStop(0, "#02040f"); k.addColorStop(0.65, "#0c1650"); k.addColorStop(1, "#1b2a7a"); x.fillStyle = k; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 32; i++) { x.fillStyle = i % 4 ? "rgba(110,160,255,.20)" : "rgba(255,210,63,.45)"; x.fillRect(i * 64 + 30, 120, 4, 392); }
      x.fillStyle = "#ffd23f"; x.font = "900 italic 54px system-ui"; x.textAlign = "center"; for (let i = 0; i < 3; i++) x.fillText(T("★ GOLAZO GLOBAL CUP ★", "★ COPA GOLAZO GLOBAL ★"), (i + 0.5) * (w / 3), 372, w / 3 - 30);
    });
    wall.wrapS = THREE.RepeatWrapping; wall.repeat.x = -1; /* seen from inside, so flip it back to read */
    add(new THREE.CylinderGeometry(17, 17, 26, 64, 1, true), flat({ map: wall, side: THREE.BackSide, fog: false }), 0, 11, 0);
    add(new THREE.CircleGeometry(17, 64), std(0x070b1f, { roughness: 0.25, metalness: 0.35 }), 0, 0.03).rotation.x = -Math.PI / 2;
    add(new THREE.CylinderGeometry(4.6, 5, 0.34, 56), std(0x131a3c, { metalness: 0.4 }), 0, 0.17);
    const rings = [4.62, 6.4, 9, 12].map((r, i) => { const t = add(new THREE.TorusGeometry(r, i ? 0.045 : 0.09, 8, 120), glowing(i % 2 ? 0x4f8cff : 0xffd23f, 0.85), 0, i ? 0.06 : 0.36); t.rotation.x = Math.PI / 2; return t; });
    const beams = [...Array(8)].map((_, i) => { const geo = new THREE.ConeGeometry(1.5, 18, 20, 1, true); geo.translate(0, -9, 0); const a = (i / 8) * Math.PI * 2; return add(geo, glowing(i % 2 ? 0x7fb4ff : 0xffe2a0, 0.09), Math.sin(a) * 10, 16, Math.cos(a) * 10); });
    /* gold dust in the air */
    const N = 260, dust = new Float32Array(N * 3); for (let i = 0; i < N; i++) dust.set([(Math.random() - 0.5) * 18, Math.random() * 9, (Math.random() - 0.5) * 16], i * 3);
    const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute("position", new THREE.BufferAttribute(dust, 3));
    const motes = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffd98a, size: 0.06, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })); motes.frustumCulled = false; g.add(motes);
    /* the cup itself, turning at the back of the stage */
    const trophy = new THREE.Group(); trophy.position.set(0, 0.3, -3.1); g.add(trophy);
    add(new THREE.CylinderGeometry(0.62, 0.78, 1.3, 32), std(0x0c1230, { metalness: 0.5 }), 0, 0.65, 0, trophy);
    add(new THREE.LatheGeometry([[0, 0], [0.45, 0], [0.45, 0.12], [0.16, 0.24], [0.11, 0.62], [0.2, 0.74], [0.5, 1.0], [0.62, 1.45], [0.66, 1.52], [0.56, 1.52]].map(([x, y]) => new THREE.Vector2(x, y)), 40), gold, 0, 1.3, 0, trophy);
    for (const s of [-1, 1]) add(new THREE.TorusGeometry(0.3, 0.05, 10, 28, Math.PI * 1.25), gold, s * 0.66, 2.55, 0, trophy).rotation.z = s > 0 ? -Math.PI * 0.62 : Math.PI * 0.37;
    add(new THREE.IcosahedronGeometry(0.34, 1), std(0xffdf75, { metalness: 0.6, roughness: 0.3, emissive: 0x6a4800, flatShading: true }), 0, 3.14, 0, trophy);
    /* the glass bowl and its balls */
    add(new THREE.CylinderGeometry(0.5, 0.72, 0.95, 28), gold, 0, 0.8, 0.4);
    add(new THREE.SphereGeometry(0.82, 36, 24, 0, Math.PI * 2, Math.PI * 0.24, Math.PI * 0.76), std(0xbfe6ff, { transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.3, side: THREE.DoubleSide }), 0, 1.88, 0.4);
    add(new THREE.TorusGeometry(0.57, 0.04, 10, 48), gold, 0, 2.48, 0.4).rotation.x = Math.PI / 2;
    const balls = [...Array(18)].map((_, i) => add(new THREE.SphereGeometry(0.17, 18, 12), std([0xffd23f, 0xff5a7a, 0x5ad1ff, 0xffffff][i % 4], { roughness: 0.2, emissive: [0x3a2c00, 0x3a0a14, 0x08303f, 0x222222][i % 4] }), 0, 1.6, 0.4));
    const hosts = [-2.3, 2.3].map((x, i) => { const p = make({ kit: "#eef1fb", trim: "#ffd23f", shorts: "#1b2550", look: i ? "med" : "mix", name: "DRAW", num: "", seed: 3 + i * 5 }); p.g.position.set(x, 0.34, -0.5); p.g.rotation.y = -x * 0.16; return p; });
    extras = hosts;
    const glowTex = canvasTex(128, 128, (x) => { const k = x.createRadialGradient(64, 64, 2, 64, 64, 64); k.addColorStop(0, "rgba(255,255,255,1)"); k.addColorStop(0.25, "rgba(255,225,130,.7)"); k.addColorStop(1, "rgba(255,200,60,0)"); x.fillStyle = k; x.fillRect(0, 0, 128, 128); });
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false })); halo.visible = false; halo.renderOrder = 10; g.add(halo);
    /* the rival's card: a gold-edged slab that spins out of the light */
    const face_ = canvasTex(640, 440, (x, w, h) => {
      const k = x.createLinearGradient(0, 0, w, h); k.addColorStop(0, "#fffdf4"); k.addColorStop(1, "#f1e2b4"); x.fillStyle = k; x.fillRect(0, 0, w, h); x.strokeStyle = "#c99a1e"; x.lineWidth = 18; x.strokeRect(9, 9, w - 18, h - 18);
      const p = W.flagPic(rival.id), s = Math.min(420 / p.naturalWidth, 250 / p.naturalHeight) || 0; if (s) { const fw = p.naturalWidth * s, fh = p.naturalHeight * s; x.drawImage(p, 320 - fw / 2, 178 - fh / 2, fw, fh); x.lineWidth = 2; x.strokeStyle = "#b9ae8c"; x.strokeRect(320 - fw / 2, 178 - fh / 2, fw, fh); }
      x.fillStyle = "#101630"; x.font = "900 72px system-ui"; x.textAlign = "center"; x.fillText(nm(rival).toUpperCase(), 320, 385, 590);
    });
    const slab = new THREE.Group(); slab.visible = false; g.add(slab);
    add(new THREE.BoxGeometry(2.56, 1.76, 0.1), gold, 0, 0, 0, slab); add(new THREE.PlaneGeometry(2.46, 1.69), flat({ map: face_ }), 0, 0, 0.056, slab); add(new THREE.PlaneGeometry(2.46, 1.69), flat({ map: face_ }), 0, 0, -0.056, slab).rotation.y = Math.PI;

    let spin = 1, turn = 0, skip = false; const mine = era;
    task((dt) => {
      if (stage !== g) return true; turn += dt * spin;
      balls.forEach((b, i) => { if (b.userData.out) return; const a = turn * 2.4 + i * 1.9, r = 0.52 * ((i % 4) / 4 + 0.3); b.position.set(Math.cos(a) * r, 1.6 + Math.abs(Math.sin(turn * 3 + i * 0.7)) * 0.55, 0.4 + Math.sin(a) * r); });
      beams.forEach((b, i) => { b.rotation.z = Math.sin(now * 0.8 + i * 1.3) * 0.55; b.rotation.x = Math.cos(now * 0.6 + i) * 0.45; });
      trophy.rotation.y += dt * 0.5; wall.offset.x += dt * 0.006;
      rings.forEach((r, i) => (r.material.opacity = 0.55 + 0.3 * Math.sin(now * 3 - i * 0.9)));
      for (let i = 0; i < N; i++) dust[i * 3 + 1] = (dust[i * 3 + 1] + dt * (0.2 + (i % 5) * 0.06)) % 9; dustGeo.attributes.position.needsUpdate = true;
    });
    /* a timed moment of the show; "skip" runs straight to the end of each */
    const beat = (sec, fn) => new Promise((res) => { let t = 0; task((dt) => { t += dt; const f = skip ? 1 : Math.min(1, t / sec); fn && fn(f, dt, t); if (f >= 1) res(); return f >= 1; }); });
    const ease = (f) => f * f * (3 - 2 * f);
    hud.hidden = true;
    const ties = []; for (let i = 0; i < cup.alive.length; i += 2) ties.push([M.team(cup.alive[i]), M.team(cup.alive[i + 1])]);
    const tie = ([a, b], cls = "") => `<div class="${cls}">${flag(a)}<b>${a.id}</b><em>v</em><b>${b.id}</b>${flag(b)}</div>`;
    ui.innerHTML = `<div class="gz-board"></div><button type="button" class="gz-skip">${T("Skip", "Saltar")} ▶</button>`;
    const sheet = ui.querySelector(".gz-board"); ui.querySelector(".gz-skip").onclick = () => (skip = true);
    framing = S.aspect < 1.3 ? { x: 0, y: -S.h * 0.08 } : null;
    /* 1. swoop down into the hall, past the cup */
    cut([-9, 8.5, 9], [0, 2.6, -3]); banner(final ? T("THE FINAL", "LA FINAL") : T("THE DRAW", "EL SORTEO"), M.ROUNDS[cup.round][G.lang], 2.6); tune("draw"); cheer(0.7); say(react("drawOpen"));
    await beat(3, (f) => { const e = ease(f); shot([lerp(-9, 0, e), lerp(8.5, 2.9, e), lerp(9, 8.2, e)], [0, lerp(2.6, 1.8, e), lerp(-3, 0, e)], 4); });
    /* 2. the other ties come out, quicker and quicker */
    for (let i = 1; i < ties.length && mine === era; i++) {
      if (!skip) { sheet.insertAdjacentHTML("beforeend", tie(ties[i])); tone(520 + i * 60, 0.14, 0.14, "triangle"); tone(1040 + i * 120, 0.1, 0.06, "sine", 0.05); }
      await beat(Math.max(0.28, 0.62 - i * 0.05), (f) => shot([Math.sin(i * 0.9) * 1.2, 2.9, 8], [0, 1.8, 0], 2));
    }
    /* 3. the lights drop. Only your name is left */
    sheet.classList.add("out"); if (!skip) banner(T("Your rival…", "Tu rival…"), "", 3.2);
    let beatAt = 0.05, roll = 0;
    await beat(3.4, (f, dt, t) => {
      dim(1 - 0.6 * f); spin = 1 + f * 5; const e = ease(f);
      shot([Math.sin(e * 1.4) * 1.1, lerp(2.9, 2.5, e), lerp(8, 4.6, e)], [0, 1.9, 0.4], 3);
      if (!skip && t > beatAt) { beatAt = t + lerp(0.6, 0.22, f); tone(62, 0.16, 0.5, "sine", 0, 40); tone(55, 0.14, 0.35, "sine", 0.11, 36); }
      if (!skip && f > 0.45 && t > roll) { roll = t + 0.055; tone(150 + Math.random() * 40, 0.05, 0.05 + f * 0.12, "triangle"); }
      const h = hosts[1]; h.limbs.L.sh.rotation.set(-Math.min(1, f * 2) * 2.2, 0, -0.5); h.limbs.L.el.rotation.x = -Math.min(1, f * 2) * 0.5;
    });
    /* 4. one ball rises, shakes and bursts */
    const win = balls[0]; win.userData.out = true; const from = win.position.clone(), top = new THREE.Vector3(0, 3.35, 1.1);
    halo.visible = true; if (!skip) sound("ooh", 0.8);
    await beat(1.7, (f) => {
      const e = ease(f); win.position.lerpVectors(from, top, e); win.scale.setScalar(1 + e * 1.6);
      if (f > 0.55) win.position.x += Math.sin(f * 90) * 0.05 * (f - 0.55) * 2;
      halo.position.copy(win.position); halo.scale.setScalar(0.6 + e * 2.2 + Math.sin(f * 30) * 0.15); shot([0, lerp(2.5, 3, e), lerp(4.6, 5.6, e)], [0, lerp(1.9, 3, e), 0.8], 4);
    });
    if (mine !== era) return;
    framing = { x: 0, y: -S.h * (S.aspect < 1.3 ? 0.05 : 0.17) }; /* the card sits clear of the title */
    win.visible = false; slab.visible = true; halo.material.depthTest = true; halo.material.needsUpdate = true; /* the glow now sits behind the card */ dim(0.85); spin = 1; tune("reveal"); say(call("against", rival), react(level)); cheer(1.8); sound("ooh", 1);
    W.confetti(0, 0, [rival.kit, rival.trim, "#ffd23f", "#ffffff"]);
    banner(nm(rival).toUpperCase() + "!", { drawHard: T("A giant awaits", "Te espera un gigante"), drawEven: T("An even battle", "Duelo igualado"), drawEasy: T("A golden chance", "Gran oportunidad") }[level], 3, level === "drawHard" ? "bad" : "good");
    const sparks = [...Array(90)].map(() => ({ m: add(new THREE.SphereGeometry(0.035, 6, 4), flat({ color: Math.random() < 0.5 ? 0xffd23f : 0xffffff }), top.x, top.y, top.z), v: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.35, Math.random() - 0.5).normalize().multiplyScalar(2 + Math.random() * 4) }));
    await beat(1.5, (f, dt) => {
      const e = 1 - Math.pow(1 - f, 3); slab.position.set(0, lerp(top.y, 3.05, e), lerp(top.z, 1.7, e)); slab.scale.setScalar(0.1 + 0.9 * e); slab.rotation.y = (1 - e) * Math.PI * 5;
      halo.position.set(0, slab.position.y, slab.position.z - 0.4); halo.scale.setScalar(lerp(7, 4.2, f)); halo.material.opacity = lerp(1, 0.55, f);
      for (const s of sparks) { s.v.y -= dt * 2.4; s.m.position.addScaledVector(s.v, dt); s.m.scale.setScalar(Math.max(0.01, 1 - f)); }
      shot([0, 3, lerp(6.8, 7.4, e)], [0, 2.75, 1], 5);
    });
    sparks.forEach((s) => g.remove(s.m));
    slab.scale.setScalar(1); slab.position.set(0, 3.05, 1.7); slab.rotation.y = 0;
    task((dt) => { if (stage !== g) return true; slab.rotation.y = Math.sin(now * 1.3) * 0.22; slab.position.y = 3.05 + Math.sin(now * 2) * 0.05; });
    await beat(1.6);
    if (mine !== era) return;
    /* 5. the matchup */
    framing = S.aspect < 1.3 ? null : { x: S.w * 0.2, y: 0 }; dim(1); banner("");
    const stars = (t) => "★".repeat(Math.max(1, Math.round((t.rating - 40) / 11)));
    /* both sides stand on the stage in the shirts they will really wear; yours changes as you choose */
    slab.visible = halo.visible = false; hosts.forEach((p) => (p.g.visible = false)); g.children.forEach((o) => { if (o.position.z === 0.4) o.visible = false; }); balls.forEach((b) => (b.visible = false));
    let pair = [], turnUp = 0;
    const dressUp = (again) => {
      const choice = store.get("kit") === "away" ? "away" : "home", k = M.matchKits(you, rival, choice);
      pair.forEach((p) => p.remove());
      pair = [footballer(you, 9, 11, k.you), footballer(rival, 9, 4, k.opp)]; pair.forEach((p, i) => p.g.position.set(i ? 0.85 : -0.85, 0.34, 1.7));
      extras = [...hosts, ...pair]; turnUp = again ? 1 : 0;
      const note = ui.querySelector("#kn"); if (note) note.textContent = k.you === you[choice] ? "" : T("Colours clash, so you will wear the other kit.", "Los colores se confunden: usarás el otro uniforme.");
    };
    kitView = () => dressUp(true);
    task((dt) => { if (stage !== g) return true; turnUp = Math.max(0, turnUp - dt * 1.1); pair.forEach((p, i) => (p.g.rotation.y = (i ? -0.25 : 0.25) + Math.sin(now * 0.9) * 0.35 + (i ? 0 : turnUp * turnUp * Math.PI * 2))); });
    const chosen = press(`<p class="gz-kicker">${M.ROUNDS[cup.round][G.lang]}</p><div class="gz-vs"><div>${flag(you)}<b>${nm(you)}</b><small>${stars(you)}</small></div><em>VS</em><div>${flag(rival)}<b>${nm(rival)}</b><small>${stars(rival)}</small></div></div>${kitPicker()}${ties.length > 1 ? `<div class="gz-ties">${ties.slice(1).map((t) => tie(t)).join("")}</div>` : ""}<button type="button" class="gz-go" data-v="go">▶ ${T("Play the match", "Jugar el partido")}</button>`);
    ui.querySelector(".gz-kits").insertAdjacentHTML("afterend", `<p id="kn" class="gz-rule"></p>`);
    dressUp(false); frameShape({ c: [0, 1.3, 1.7], w: 2.9, h: 2.1, deep: 0, up: 0.07 });
    await chosen; kitView = null; pair.forEach((p) => p.remove());
    cleanup(); cleanup = null; scene.remove(g); extras = []; hosts.forEach((p) => p.remove()); stage = null;
  }

  const ceremony = makeCeremony({ T, nm, flag, ui, anim, cut, shot, go, face, ball, G, scene, THREE, banner, fade, era: () => era, click: () => { tone(2600, 0.05, 0.18, "square"); tone(1500, 0.06, 0.12, "square", 0.07); } });

  /* ---------- menus ---------- */
  function trailer() {
    const box = document.createElement("div"), v = document.createElement("video"), x = document.createElement("button");
    box.className = "gz-video"; v.src = `../../trailers/golazo-cup/trailer-${G.lang}.mp4?v=6`; v.controls = v.autoplay = v.playsInline = true;
    x.type = "button"; x.className = "gz-go"; x.textContent = T("Close", "Cerrar"); x.onclick = () => { v.pause(); box.remove(); music.start(); };
    music.stop && music.stop(); tuneOff(); box.append(v, x); document.body.append(box);
  }
  function lineUp(t) {
    clearPlayers(); W.dress(t, t);
    extras = [0, 1, 2, 3, 4].map((i) => { const p = footballer(t, [9, 5, 10, 7, 0][i], i + t.rating); p.g.position.set((i - 2) * 1.2, 0, i % 2 ? -0.6 : 0); p.g.rotation.y = (2 - i) * 0.12; return p; });
    ball.position.set(0.4, 0.13, 0.9);
  }
  async function title() {
    reset(); crowdMode(false); m = null;
    const saved = store.get("cup");
    lineUp(M.team(saved?.you || "ESP")); cut([4, 2.2, 7.5], [0, 1.1, 0]);
    let idle = true; task(() => { if (!idle) return true; shot([Math.sin(now * 0.18) * 3.4, 2, 6.4], [0, 0.45, 0], 1.5); extras.forEach((p, i) => p.run(0.016, 0)); });
    const a = await press(`<p class="gz-kicker">⚽ PLAY LAB</p><h2>Golazo <em>Global Cup</em></h2><p>${T("Watch the match. When the whistle blows, your physics takes the shot.", "Mira el partido. Cuando pita el árbitro, tu física lanza el tiro.")}</p>
      ${saved ? `<button type="button" class="gz-go" data-v="resume">▶ ${T("Continue", "Continuar")}: ${M.ROUNDS[saved.round][G.lang]}</button>` : ""}<button type="button" class="${saved ? "gz-alt" : "gz-go"}" data-v="new">${saved ? T("New cup", "Nueva copa") : T("Choose your team", "Elige tu selección")}</button><button type="button" class="gz-alt" data-v="trailer">▶ Trailer</button>${store.get("titles") ? `<p class="gz-demo">🏆 × ${store.get("titles")}</p>` : ""}`, "gz-title");
    idle = false;
    if (a === "trailer") { trailer(); return title(); }
    if (a === "resume") { cup = saved; await draw(); return match(); }
    pickTeam();
  }
  async function pickTeam() {
    say(SAY.welcome);
    const grid = M.TEAMS.map((t) => `<button type="button" data-v="${t.id}">${flag(t)}<b>${nm(t)}</b><small>${"★".repeat(Math.max(1, Math.round((t.rating - 40) / 11)))}</small></button>`).join("");
    const id = await press(`<h3>${T("Choose your national team", "Elige tu selección")}</h3><div class="gz-grid">${grid}</div><button type="button" class="gz-alt" data-v="back">‹ ${T("Back", "Volver")}</button>`, "gz-pick");
    if (id === "back") return title();
    const t = M.team(id); lineUp(t); cut([1.5, 1.9, 6], [0, 0.6, 0]);
    let idle = true; task(() => { if (!idle) return true; shot([Math.sin(now * 0.3) * 2.5, 1.9, 6], [0, 0.55, 0], 1.5); });
    const ok = await press(`<p class="gz-final">${flag(t)} <b>${nm(t)}</b></p><p>${T("Strength", "Nivel")} ${t.rating}</p><button type="button" class="gz-go" data-v="ok">▶ ${T("Play the cup", "Jugar la copa")}</button><button type="button" class="gz-alt" data-v="back">‹ ${T("Back", "Volver")}</button>`, "gz-title");
    idle = false;
    if (ok === "back") return pickTeam();
    cup = M.newCup(id, rng); store.set("cup", cup); await draw(); match();
  }

  /* the last word on every body, each frame: no instant about-turns, and nobody stands inside anybody else */
  let seenCuts = -1;
  function tidy(dt) {
    const all = [...sides.you, ...sides.opp, ref, ...assistants].filter((p) => p && p.g.visible), jumped = cuts !== seenCuts; seenCuts = cuts;
    const upright = (p) => Math.abs(p.body.rotation.x) < 0.3 && Math.abs(p.body.rotation.z) < 0.3 && Math.abs(p.body.position.x) < 0.2 && p.body.position.y > -0.2;
    for (let i = 0; i < all.length; i++) {
      const a = all[i]; if (!upright(a)) continue;
      for (let j = i + 1; j < all.length; j++) {
        const b = all[j], dx = b.g.position.x - a.g.position.x, dz = b.g.position.z - a.g.position.z, d = Math.hypot(dx, dz);
        if (d >= 0.6 || !upright(b)) continue;
        const push = Math.min((0.6 - d) / 2, 2.5 * dt), ux = d > 0.01 ? dx / d : Math.cos(i), uz = d > 0.01 ? dz / d : Math.sin(i);
        a.g.position.x -= ux * push; a.g.position.z -= uz * push; b.g.position.x += ux * push; b.g.position.z += uz * push;
      }
    }
    for (const p of all) {
      const was = p.was, x = p.g.position.x, z = p.g.position.z;
      if (was && !jumped && Math.hypot(x - was.x, z - was.z) < 0.9) {
        const d = Math.atan2(Math.sin(p.g.rotation.y - was.ry), Math.cos(p.g.rotation.y - was.ry)), most = 12 * dt;
        if (Math.abs(d) > most) p.g.rotation.y = was.ry + Math.sign(d) * most;
      }
      p.was = { x, z, ry: p.g.rotation.y };
    }
  }

  const postAt = new THREE.Vector3();
  let lift = 0;
  G.onLang = () => title();
  title();

  S.run((dt, t) => {
    if (G.paused) return;
    dt *= SPEEDUP * ff; now += dt;
    const live = tasks; tasks = []; const keep = live.filter((k) => k.era === era && !k.fn(dt)); tasks = keep.concat(tasks).filter((k) => k.era === era);
    tidy(dt);
    if (bannerT > 0 && (bannerT -= dt) <= 0) banner("");
    const k = Math.min(1, dt * cam.k); cam.p.lerp(cam.tp, k); cam.look.lerp(cam.tl, k); camera.position.copy(cam.p); camera.lookAt(cam.look);
    S.sun.target.position.copy(cam.look); S.sun.position.set(cam.look.x + 12, 30, cam.look.z + 14);
    aimDot.lookAt(camera.position);
    /* on tall screens the picture slides up so the ball is never under the controls */
    const panel = ui.firstElementChild, want = panel && S.aspect < 1.3 ? Math.min(S.h * 0.3, panel.offsetHeight * 0.55) : 0;
    lift += (want - lift) * Math.min(1, dt * 6);
    /* and moves closer to the goal while you aim */
    const zoom = aiming && S.aspect < 1 ? (aiming.pen ? 1.6 : 1.3) : 1;
    let want_ = zoom;
    if (keepGoal) {
      /* while a shot is on, both posts stay in the picture on any screen */
      camera.updateMatrixWorld();
      const wide = Math.max(...[-4.2, 4.2].map((x) => Math.abs(postAt.set(x, 1.2, keepGoal * HALF_L).project(camera).x)));
      if (wide > 0.01) want_ = clamp(camera.zoom * 0.92 / wide, 0.55, zoom);
    }
    if (Math.abs(want_ - camera.zoom) > 0.005) { camera.zoom += (want_ - camera.zoom) * Math.min(1, dt * 4); camera.updateProjectionMatrix(); }
    if (framing) camera.setViewOffset(S.w, S.h, framing.x, framing.y, S.w, S.h); /* a measuring view */ else if (lift > 1) camera.setViewOffset(S.w, S.h, 0, lift, S.w, S.h); else if (camera.view) camera.clearViewOffset();
    W.update(dt, t, still);
    if (rain) rain.position.y = -((now * 22) % 13);
    roar = Math.max(0.3, roar - dt * 0.35);
    crowd(dt);
    if (period && !period.told && clock >= M.PERIODS[m.period].to && !ui.innerHTML && bannerT <= 0) { period.told = true; const n = Math.max(period.stop, Math.ceil(clock - M.PERIODS[m.period].to)); banner(T(`+${n} added minutes`, `+${n} minutos añadidos`), "", 2.2); chat("late"); }
    if (play.on && !ui.innerHTML && (chatIn -= dt) <= 0) { chat("play"); chatIn = 4 + Math.random() * 4; }
    /* the clock runs on through cutaways and stops only while you are deciding something */
    if (period && !play.on && !ui.innerHTML && !m.shoot) tick(dt * (reviewing || celebrating ? 0.08 : 1) / ff);
    if (m && !hud.hidden) board();
  });
  blend(); /* after the loop, so it copies each finished picture */
  /* play-testing: jump straight to any moment with ?test */
  if (qs.has("test")) window.__gz = {
    state: () => ({ m, clock, cup }),
    /* where every body is and how it moves, for the movement check */
    people: () => ({ c: cuts, p: [...sides.you, ...sides.opp, ref, ...assistants].filter(Boolean).map((p) => [+p.g.position.x.toFixed(3), +p.g.position.z.toFixed(3), +p.g.rotation.y.toFixed(3), p.g.visible ? 1 : 0, +p.limbs.L.hip.rotation.x.toFixed(3), +(p.g.position.y + p.body.position.y).toFixed(3)]) }),
    /* skip drawing while a test runs many shots */
    quiet(on) { const r = S.renderer; this.draw = this.draw || r.render.bind(r); r.render = on ? () => {} : this.draw; },
    /* play-testing one shot: aim point on the goal, speed and curl (tools/qa-golazo-keeper.py) */
    async shoot(x0, dist, v, ax, ay, c = 0, pen = false, keen = true) {
      if (!m) { reset(); cup = M.newCup("JPN", rng); m = M.newMatch("JPN", "FRA", 0, rng); stats = { best: 0 }; teamsOn(m.you, m.opp); }
      const sp = setUp("you", x0, dist, pen ? 0 : 4, pen), k = M.keeperFor(m.opp.rating, m.round, pen, keen, rng);
      k.x = pen ? 0 : x0 >= 0 ? -1 : 1; spot(sp.keeper, sp.s, k.x, 0.35, x0, dist); sp.keeper.pose("ready", 0);
      const sh = M.launch(dist, x0, v, ax, ay, c), res = M.judge(sh, { wall: pen ? 0 : 4, keeper: k, penalty: pen }); res.shot = sh;
      cut(WP(sp.s, 3.5, 2.4, 9), WP(sp.s, 0, 1.1, 0));
      await strike(sp, x0, dist, res, k, false); const b = sp.keeper.body; return { res: res.res, rest: +(Math.abs(b.position.y) + Math.abs(b.rotation.z) + Math.abs(b.position.x)).toFixed(2) };
    },
    loud() { if (!meter) return { state: "none" }; const d = new Float32Array(meter.fftSize); meter.getFloatTimeDomainData(d); return { state: ac.state, rms: +Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length).toFixed(3) }; },
    whistle, eruption,
    /* every outfield player's distance from their own goal line (52.5 is halfway) */
    where() { const d = (side) => onPitch(side).slice(1).map((p) => +(p.g.position.z * dirOf(side) + HALF_L).toFixed(1)); return { open: play.on, ko: play.ko, ball: +ball.position.z.toFixed(1), you: d("you"), opp: d("opp") }; },
    async foul(pen, check, you = "JPN", opp = "FRA") {
      reset(); cup = M.newCup(you, rng); m = M.newMatch(you, opp, 0, rng); stats = { best: 0 }; focus = 0;
      teamsOn(m.you, m.opp); kickoff("you"); hud.hidden = false; clock = 40; m.period = 0; board();
      m.varAt = check === false ? 0 : -1; m.varDone = check === false;
      const e = pen ? { k: "pen", side: "you" } : { k: "fk", side: "you", dist: 22, x: -3 };
      await foulScene(e); return { dist: e.dist, ball: [+ball.position.x.toFixed(1), +(52.5 - Math.abs(ball.position.z)).toFixed(1)] };
    },
    /* one pitch question on screen, for looking at its picture */
    ask(id, covered = false) {
      reset(); crowdMode(true); cup = M.newCup("ESP", rng); m = M.newMatch("ESP", "ARG", 0, rng); stats = { best: 0 };
      teamsOn(m.you, m.opp); kickoff("you"); hud.hidden = false; hud.last = ""; clock = 22; board(); W.cover(covered);
      const half = M.PITCH.find((p) => p.id === id).half; m.period = half; period = null; store.set("asked", M.PITCH.filter((p) => p.half === half && p.id !== id).map((p) => p.id)); maths();
    },
    hand(id, side = "you", first) {
      reset(); crowdMode(true); cup = M.newCup("ESP", rng); m = M.newMatch("ESP", "ARG", 0, rng); stats = { best: 0 }; teamsOn(m.you, m.opp); kickoff("you"); hud.hidden = false; hud.last = ""; clock = 70; m.period = 1; board(); W.cover(false);
      const e = M.handball(rng, side); e.id = id; const h = M.HANDS.find((x) => x.id === id); e.pen = h.hot ? true : h.pen; e.first = first ?? !e.pen; window.__hand = null; handScene(e).then((r) => (window.__hand = r));
    },
    var(covered = false) { W.cover(covered); return this.foul(true, true); },
    match(you, opp, covered) { reset(); cup = M.newCup(you, rng); const i = cup.alive.indexOf(M.opponentOf(cup)), j = cup.alive.indexOf(opp); if (j >= 0) [cup.alive[i], cup.alive[j]] = [cup.alive[j], cup.alive[i]]; match(covered); },
    /* a free kick that ends the asked way, then the second ball */
    async second(want = "wall", side = "you") {
      reset(); crowdMode(true); cup = M.newCup("ESP", rng); m = M.newMatch("ESP", "ARG", 0, rng); stats = { best: 0 }; teamsOn(m.you, m.opp); kickoff("you"); hud.hidden = false; hud.last = ""; clock = 70; m.period = 1; board(); W.cover(false);
      const sp = setUp(side, -3, 20, 4, false), k = M.keeperFor(80, 0, false, false, rng); k.x = 1; spot(sp.keeper, sp.s, k.x, 0.35, -3, 20);
      let res; for (let i = 0; i < 6000; i++) { const sh = M.launch(20, -3, 18 + rng() * 14, rng() * 12 - 6, rng() * 14, 0); res = M.judge(sh, { wall: 4, keeper: k }); res.shot = sh; if (res.res === want) break; }
      cut(WP(sp.s, 1.5, 3, 30), WP(sp.s, 0, 1, 0));
      await strike(sp, -3, 20, res, k, true); window.__second = await secondBall(sp, res); return res.res;
    },
    bench() { toBench(); },
    offside() { this.moment("offside", "ESP", "ARG"); },
    sent(a, b) { m.men.you = 11 - a; m.men.opp = 11 - b; board(); },
    moment(kind, you = "JPN", opp = "FRA") {
      reset(); crowdMode(true); cup = M.newCup(you, rng); m = M.newMatch(you, opp, 0, rng); stats = { best: 0 };
      teamsOn(m.you, m.opp); kickoff("you"); hud.hidden = false; hud.last = ""; clock = 80; m.period = 1; board();
      ({ draw, fk: () => ourKick({ k: "fk", side: "you", dist: 22, x: -3 }), red: () => showCard("opp", "red"), pen: () => ourKick({ k: "pen", side: "you" }), dive: theirPenalty, miss: () => attack("opp", 0), offside: () => attack("opp", 1, null, true), chance: () => plays.chance("you"), theirs: () => plays.chance("opp"), attack: () => attack("opp", 1), passed: () => theirKick({ k: "fk", side: "opp", dist: 22, x: 3 }), shootout: () => shootout().then(fullTime), full: () => { m.goals.you = 2; fullTime(true); } })[kind]();
    },
  };
}
