/* Storm Chaser (Play Lab). A bright toy-world valley like Discovery Lab's Critter Crane and Camp Sense Explorers: cute critter friends,
   chunky controls, a story, and a tactile mechanic where the idea IS the game. Built on the kit (engine/game): createShell, stage3d,
   juice, Kenney CC0 models, synth audio. You drive the rescue truck down the valley while a storm rolls in. A flash! COUNT the seconds
   to the thunder (3 seconds per km), then drive through the gate of the critter whose sign shows the right distance and deliver the
   umbrella. R1-2 teach (hint), R3-4 apply, R5-6 predict (honk the horn when the thunder should land). The weather darkens as it
   gets harder. A miss never ends the run. Keyboard, drag, on-screen buttons. No WebGL or failed load: button quiz. EN + ES. */
import { createShell, stage3d, fitModel, COLORS, LETTERS, MODELS, loadModel, cloneModel, sfx } from "./game/common.js?v=29";
import { makeCritter } from "./chars/critters.js?v=1";

const RACING = new URL("./game/models/kenney-racing/", import.meta.url).href, CITY = new URL("./game/models/kenney-city/", import.meta.url).href;
const ROUNDS = [
  { kind: "measure", d: 1, opts: [1, 3, 5], hint: 1 }, { kind: "measure", d: 2, opts: [2, 4, 6], hint: 2 },
  { kind: "measure", d: 3, opts: [1, 3, 9] }, { kind: "measure", d: 2, opts: [2, 3, 6] },
  { kind: "predict", d: 2 }, { kind: "predict", d: 3 }
];
const KINDS = ["beaver", "hedgehog", "squirrel"];
const TX = {
  en: { how: "How far away is the storm?", count: "COUNT THE SECONDS", sec: "s", km: "km", hint1: "Sound travels about 1 km every 3 seconds.", hint2: "Seconds divided by 3 = kilometres.",
    pred: (d) => `The storm is ${d} km away. HONK when the thunder should arrive!`, honk: "HONK!", good: "Umbrella delivered!", nitroOk: "PERFECT TIMING!", nitroNear: "Nearly!", nitroMiss: (d) => `${d} km x 3 = ${d * 3} seconds`,
    wrong: (s, d) => `${s} seconds / 3 = ${d} km`, done: "Everyone is safe!", start: "Let's go!", wait: "A storm is coming...", steer: "Steer: arrows, A/D, the buttons or drag. Horn: Space.",
    story: "A storm is rolling in! Beaver, Hedgehog and Squirrel need umbrellas. Count the seconds from the flash to the thunder to find how far away the storm is, then drive to the friend whose sign is right." },
  es: { how: "¿A qué distancia está la tormenta?", count: "CUENTA LOS SEGUNDOS", sec: "s", km: "km", hint1: "El sonido viaja unos 1 km cada 3 segundos.", hint2: "Segundos entre 3 = kilómetros.",
    pred: (d) => `La tormenta está a ${d} km. ¡TOCA LA BOCINA cuando deba llegar el trueno!`, honk: "¡BOCINA!", good: "¡Paraguas entregado!", nitroOk: "¡TIEMPO PERFECTO!", nitroNear: "¡Casi!", nitroMiss: (d) => `${d} km x 3 = ${d * 3} segundos`,
    wrong: (s, d) => `${s} segundos / 3 = ${d} km`, done: "¡Todos a salvo!", start: "¡Vamos!", wait: "Se acerca una tormenta...", steer: "Dirige: flechas, A/D, los botones o arrastra. Bocina: Espacio.",
    story: "¡Se acerca una tormenta! Castor, Erizo y Ardilla necesitan paraguas. Cuenta los segundos entre el relámpago y el trueno para saber a qué distancia está la tormenta, y conduce hasta el amigo cuyo cartel es correcto." }
};
const WEATHER = { sunny: { bg: 0x8fd4ff, fog: 0xbfe3f5, hemi: 0.75, sun: 1.05, cloud: 0xffffff }, storm: { bg: 0x39435e, fog: 0x56607a, hemi: 0.5, sun: 0.35, cloud: 0x3f475c } };

/* ---- richer audio: rain bed (storm only), layered thunder, engine, a bright adaptive music loop (all synth, follows the kit mute) ---- */
let ctx = null, master = null, rainG = null, engO = null, engG = null, musicT = null, weatherK = 0;
function ac() {
  if (ctx) return ctx; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = sfx.isOn() ? 0.9 : 0; const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
  sfx.onChange((on) => { master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.03); });
  return ctx;
}
const nbuf = (dur) => { const n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; } return b; };
function startBeds() {
  if (!ac() || rainG) return; if (ctx.state === "suspended") ctx.resume();
  const src = ctx.createBufferSource(), b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  src.buffer = b; src.loop = true; const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1800; rainG = ctx.createGain(); rainG.gain.value = 0; src.connect(hp).connect(rainG).connect(master); src.start();
  engO = ctx.createOscillator(); engO.type = "sawtooth"; engO.frequency.value = 55; const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 240; engG = ctx.createGain(); engG.gain.value = 0.04; engO.connect(lp).connect(engG).connect(master); engO.start();
  const major = [[130.8, 164.8, 196], [174.6, 220, 261.6], [196, 246.9, 293.7], [130.8, 164.8, 196]], minor = [[110, 130.8, 164.8], [87.3, 110, 130.8], [98, 123.5, 146.8], [110, 130.8, 164.8]]; let step = 0;
  musicT = setInterval(() => { if (!ctx || !sfx.isOn() || ctx.state !== "running") return; const t = ctx.currentTime, bar = Math.floor(step / 8) % 4, ch = (weatherK > 0.55 ? minor : major)[bar];
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "triangle"; o.frequency.value = ch[0] / 2; g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24); o.connect(g).connect(master); o.start(t); o.stop(t + 0.27);
    const a = ctx.createOscillator(), ag = ctx.createGain(); a.type = weatherK > 0.55 ? "square" : "triangle"; a.frequency.value = ch[step % 3] * 2; ag.gain.setValueAtTime(weatherK > 0.55 ? 0.03 : 0.07, t); ag.gain.exponentialRampToValueAtTime(0.001, t + 0.16); a.connect(ag).connect(master); a.start(t); a.stop(t + 0.18); step++; }, 230);
}
function stopBeds() { clearInterval(musicT); musicT = null; try { engO && engO.stop(); } catch {} engO = null; rainG = null; }
function crack() { if (!ac() || !sfx.isOn()) return; const t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = nbuf(0.5); const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1500; const g = ctx.createGain(); g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); s.connect(hp).connect(g).connect(master); s.start(t); }
function thunder(far) { if (!ac() || !sfx.isOn()) return; const t = ctx.currentTime; [0, 0.28, 0.6].forEach((dl, i) => { const s = ctx.createBufferSource(); s.buffer = nbuf(2.8); const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(far ? 220 : 420, t + dl); lp.frequency.exponentialRampToValueAtTime(60, t + dl + 2.4); const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t + dl); g.gain.exponentialRampToValueAtTime(1.2 / (i + 1), t + dl + 0.06); g.gain.exponentialRampToValueAtTime(0.001, t + dl + 2.6); s.connect(lp).connect(g).connect(master); s.start(t + dl); }); }
function honkSnd() { if (!ac() || !sfx.isOn()) return; const t = ctx.currentTime; [349, 440].forEach((f) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "square"; o.frequency.value = f; g.gain.setValueAtTime(0.1, t); g.gain.setValueAtTime(0.1, t + 0.28); g.gain.exponentialRampToValueAtTime(0.001, t + 0.4); o.connect(g).connect(master); o.start(t); o.stop(t + 0.42); }); }

const lift = (THREE, g) => { const b = new THREE.Box3().setFromObject(g); g.children[0].position.y -= b.min.y; return g; };
function signTex(THREE, text, col) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d");
  g.fillStyle = "#c98a4b"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "rgba(90,50,20,.35)"; g.lineWidth = 3; for (let y = 22; y < 128; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + 3); g.stroke(); }
  g.lineWidth = 10; g.strokeStyle = "#7a4a22"; g.strokeRect(5, 5, 246, 118); g.fillStyle = col; g.beginPath(); g.arc(40, 64, 22, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "900 26px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text[0], 40, 66);
  g.fillStyle = "#3a2210"; g.font = "900 54px system-ui"; g.fillText(text.slice(1), 156, 68, 150);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
}

export async function mountStormChaser(host, opts = {}) {
  const lang = opts.lang || "en", t = TX[lang], es = lang === "es", L = (a, b) => (es ? b : a);
  const qs = ROUNDS.filter((r) => r.kind === "measure").map((r) => ({ q: es ? `Pasaron ${r.d * 3} segundos entre el relámpago y el trueno. ¿A qué distancia está la tormenta?` : `${r.d * 3} seconds passed between the flash and the thunder. How far is the storm?`, options: r.opts.map((k) => `${k} km`), answer: r.opts.indexOf(r.d), hook: t.wrong(r.d * 3, r.d) }));
  const sh = createShell(host, { ...opts, questions: qs, lang }, { doneTitle: { en: "Everyone is safe!", es: "¡Todos a salvo!" }, aspect: "16/10" });
  sh.onReplay = () => { api.destroy(); mountStormChaser(host, opts); };
  const st = await stage3d(sh, { world: "meadow" });
  if (!st) return sh.fallbackQuiz();
  const { THREE, scene, camera } = st, reduce = () => document.documentElement.dataset.reducedMotion === "on" || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  sh.qbox.style.display = "none"; sh.tools.firstChild.style.display = "none";
  let mTruck, mCoin, mForest, mB;
  try { [mTruck, mCoin, mForest, ...mB] = await Promise.all([loadModel(RACING + "vehicle-truck-red.glb"), loadModel(MODELS + "coin.glb"), loadModel(RACING + "decoration-forest.glb"),
    ...["building-small-a", "building-small-b", "building-small-c", "building-garage"].map((n) => loadModel(CITY + n + ".glb"))]); }
  catch { st.dispose(); return sh.fallbackQuiz(); }
  const C = (h) => new THREE.Color(h);
  scene.background = C(WEATHER.sunny.bg); scene.fog = new THREE.Fog(C(WEATHER.sunny.fog), 75, 230);
  // ---- the valley (bright toy diorama) ----
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 700), new THREE.MeshStandardMaterial({ color: 0x5aac3a, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(20, 700), new THREE.MeshStandardMaterial({ color: 0xb89466, roughness: 1 })); road.rotation.x = -Math.PI / 2; road.position.y = 0.02; road.receiveShadow = true; scene.add(road);
  const edge = [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 700), new THREE.MeshStandardMaterial({ color: 0x8d6a3e, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.set(s * 10.4, 0.03, 0); scene.add(m); return m; });
  const hills = []; for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, h = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), new THREE.MeshStandardMaterial({ color: [0x6bb445, 0x5aa43d, 0x86cf5c][i % 3], roughness: 1 })); const r = 16 + Math.random() * 16; h.scale.set(r, r * 0.55, r); h.position.set(s * (40 + Math.random() * 30), -r * 0.2, -i * 30); h.receiveShadow = true; scene.add(h); hills.push(h); }
  const props = [], SPAN = 360;
  for (let i = 0; i < 30; i++) { const side = i % 2 ? 1 : -1, big = i % 5 === 0, o = lift(THREE, fitModel(THREE, big ? mB[i % mB.length] : mForest, big ? 7 : 5.5)); o.position.set(side * (14 + Math.random() * 16), 0, -i * (SPAN / 30)); o.rotation.y = Math.random() * 6; o.traverse((c) => { if (c.isMesh) c.castShadow = true; }); scene.add(o); props.push(o); }
  const flowers = []; for (let i = 0; i < 90; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 5), new THREE.MeshStandardMaterial({ color: [0xff7ab6, 0xffd23f, 0xffffff, 0xff8f5a][i % 4], emissive: 0x222222 })); f.position.set((Math.random() < 0.5 ? -1 : 1) * (11.5 + Math.random() * 20), 0.25, -Math.random() * SPAN); scene.add(f); flowers.push(f); }
  const dashes = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 3), new THREE.MeshBasicMaterial({ color: 0xfff6d0 })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.04, -i * 8); scene.add(m); dashes.push(m); }
  // ---- truck + driver ----
  const truck = new THREE.Group(), tm = lift(THREE, fitModel(THREE, mTruck, 4.6)); tm.rotation.y = Math.PI; truck.add(tm);
  const driver = makeCritter(THREE, "beaver"); driver.scale.setScalar(0.62); driver.position.set(0, 1.55, 0.25); truck.add(driver);
  truck.traverse((c) => { if (c.isMesh) c.castShadow = true; }); scene.add(truck);
  // ---- weather: cartoon clouds, rain, lightning ----
  const cloudMat = new THREE.MeshStandardMaterial({ color: WEATHER.sunny.cloud, roughness: 1 }), clouds = new THREE.Group();
  for (let i = 0; i < 16; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), cloudMat); const s = 5 + Math.random() * 5; c.scale.set(s * 1.4, s * 0.6, s); c.position.set((Math.random() - 0.5) * 120, 30 + Math.random() * 8, -Math.random() * 60); clouds.add(c); } scene.add(clouds);
  const RN = 2200, rh = new Float32Array(RN * 3), rp = new Float32Array(RN * 6); for (let i = 0; i < RN; i++) { rh[i * 3] = (Math.random() - 0.5) * 60; rh[i * 3 + 1] = Math.random() * 24; rh[i * 3 + 2] = (Math.random() - 0.5) * 80; }
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(rp, 3));
  const rainMat = new THREE.LineBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0, depthWrite: false }), rain = new THREE.LineSegments(rg, rainMat); rain.frustumCulled = false; scene.add(rain);
  const bolt = new THREE.Group(), boltMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), glowMat = new THREE.MeshBasicMaterial({ color: 0xbfd8ff, transparent: true, opacity: 0.45, fog: false, depthWrite: false }); bolt.visible = false; scene.add(bolt);
  const stormCloud = new THREE.Group(); [[0, 0, 9], [-9, -2, 7], [9, -1, 7.5], [4, 3, 6]].forEach(([x, y, r]) => { const c = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), new THREE.MeshStandardMaterial({ color: 0x3a4258, roughness: 1 })); c.position.set(x, 28 + y, 0); c.scale.y = 0.6; stormCloud.add(c); }); stormCloud.visible = false; scene.add(stormCloud);
  const flashLight = new THREE.PointLight(0xdfe8ff, 0, 160, 1.3); scene.add(flashLight);
  const strike = (x, z) => { bolt.clear(); const rad = 0.8 + Math.abs(z - truck.position.z) * 0.03; let px = x, py = 30; while (py > 0) { const nx = x + (Math.random() - 0.5) * 7, ny = Math.max(0, py - 3 - Math.random() * 3), seg = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, Math.hypot(nx - px, ny - py), 5), boltMat); seg.position.set((px + nx) / 2, (py + ny) / 2, z); seg.rotation.z = Math.atan2(nx - px, py - ny); bolt.add(seg); const gl = new THREE.Mesh(new THREE.CylinderGeometry(rad * 3, rad * 3, Math.hypot(nx - px, ny - py), 6), glowMat); gl.position.copy(seg.position); gl.rotation.z = seg.rotation.z; bolt.add(gl); px = nx; py = ny; } bolt.visible = true; stormCloud.position.set(x, 0, z); stormCloud.visible = true; flashLight.position.set(x, 18, z); flashLight.intensity = 26; };
  const wash = document.createElement("div"); wash.style.cssText = "position:absolute;inset:0;background:#f2f6ff;opacity:0;pointer-events:none;z-index:15;"; sh.wrap.appendChild(wash);
  // ---- UI: stars, clock, question line, big friendly buttons ----
  const stars = sh.ui("position:absolute;right:10px;top:56px;z-index:21;font:900 14px system-ui;letter-spacing:2px;color:#ffd23f;text-shadow:0 2px 0 #7a4a22;" + sh.chip);
  const paintStars = () => { const got = Math.min(sh.stats.correct, ROUNDS.length); stars.innerHTML = "\u2605".repeat(got) + `<span style="color:rgba(255,255,255,.35)">${"\u2605".repeat(ROUNDS.length - got)}</span>`; }; paintStars();
  const clockEl = sh.ui("position:absolute;left:50%;top:84px;transform:translateX(-50%);z-index:22;text-align:center;font:900 46px system-ui;color:#fff;text-shadow:0 0 14px #5b86d6,0 4px 0 #24407f;pointer-events:none;opacity:0;white-space:nowrap;");
  const qline = sh.ui("position:absolute;left:50%;transform:translateX(-50%);top:150px;width:calc(100% - 16px);max-width:560px;z-index:22;text-align:center;font:800 15px system-ui;pointer-events:none;" + sh.chip); qline.style.display = "none";
  const bigBtn = (txt, css, color) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = txt; b.style.cssText = `position:absolute;z-index:25;bottom:12px;min-height:60px;min-width:64px;border-radius:18px;border:3px solid #fff;background:${color};color:#fff;font:900 24px system-ui;cursor:pointer;touch-action:none;box-shadow:0 5px 0 rgba(0,0,0,.28);${css}`; sh.wrap.appendChild(b); return b; };
  const keys = {}; const press = (b, key) => { const on = (v) => (e) => { e.preventDefault(); keys[key] = v; }; b.addEventListener("pointerdown", on(1)); b.addEventListener("pointerup", on(0)); b.addEventListener("pointerleave", on(0)); };
  const bl = bigBtn("\u25C0", "left:12px;", "#2f7fd6"), br = bigBtn("\u25B6", "left:86px;", "#2f7fd6"); bl.setAttribute("aria-label", L("Steer left", "Girar a la izquierda")); br.setAttribute("aria-label", L("Steer right", "Girar a la derecha")); press(bl, "l"); press(br, "r");
  const honkBtn = bigBtn(t.honk, "right:12px;min-width:130px;display:none;", "linear-gradient(#ffb02e,#f07a00)");
  const hint = sh.ui("position:absolute;left:50%;bottom:84px;transform:translateX(-50%);z-index:21;font-size:12px;text-align:center;max-width:94%;" + sh.chip, t.steer); setTimeout(() => (hint.style.opacity = 0), 9000);

  // ---- state ----
  let tx = 0, x = 0, z = 0, speed = 0, boost = 0, clock = 0, alive = true, last = performance.now(), raf = 0, round = -1, phase = "idle", flashAt = 0, honkAt = null, gate = null, coins = [], nextCoin = 8, flashFade = 0, kCur = 0, kTarget = 0;
  const timers = []; const later = (fn, ms) => timers.push(setTimeout(fn, ms)), lanes = [-6.5, 0, 6.5];
  const setBanner = (h) => { qline.innerHTML = h; qline.style.display = h ? "block" : "none"; };
  const kd = (e) => { if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const m = { ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r" }[e.code]; if (m) { keys[m] = 1; e.preventDefault(); } if (e.code === "Space") { e.preventDefault(); doHonk(); } };
  const ku = (e) => { const m = { ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r" }[e.code]; if (m) keys[m] = 0; };
  addEventListener("keydown", kd); addEventListener("keyup", ku);
  const cv = st.renderer.domElement; cv.style.touchAction = "none";
  const drag = (e) => { if (e.buttons || e.pointerType === "touch") { const r = cv.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * 26; } };
  cv.addEventListener("pointermove", drag); cv.addEventListener("pointerdown", drag);
  honkBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); doHonk(); });
  function doHonk() { if (phase === "predict" && honkAt == null) { honkAt = (performance.now() - flashAt) / 1000; boost = 1; honkSnd(); sh.juice.fovPunch(8); honkBtn.disabled = true; driver.userData.hop = 0.6; } }

  function lightning(d, label) {
    flashAt = performance.now(); const sx = (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 12), sz = z - 40 - d * 45; strike(sx, sz); crack(); flashFade = 1;
    wash.style.transition = "none"; wash.style.opacity = reduce() ? 0.1 : 0.32; requestAnimationFrame(() => { wash.style.transition = "opacity .3s"; wash.style.opacity = 0; }); sh.juice.fovPunch(6);
    if (label) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTex(THREE, "!" + d + " km", "#E3B230"), transparent: true, depthTest: false })); sp.scale.set(8, 4, 1); sp.position.set(sx, 14, sz); sp.renderOrder = 10; scene.add(sp); later(() => scene.remove(sp), 3800); }
  }
  function spawnGate(R) {
    const g = { z: z - 60, items: [], done: false, R };
    R.opts.forEach((km, k) => { const col = COLORS[k], lx = lanes[k], arch = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: 0x9a6334, roughness: 0.9 });
      [-2.3, 2.3].forEach((dx) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 4.6, 10), wood); p.position.set(dx, 2.3, 0); p.castShadow = true; arch.add(p); });
      const board = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.7, 0.3), wood); board.position.y = 4.9; board.castShadow = true; arch.add(board);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 1.45), new THREE.MeshBasicMaterial({ map: signTex(THREE, LETTERS[k] + km + " " + t.km, col) })); face.position.set(0, 4.9, 0.17); arch.add(face);
      const flag = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.1, 4), new THREE.MeshStandardMaterial({ color: new THREE.Color(col), emissive: new THREE.Color(col), emissiveIntensity: 0.3 })); flag.position.set(0, 6.3, 0); arch.add(flag);
      const cr = makeCritter(THREE, KINDS[k]); cr.scale.setScalar(1.7); cr.position.set(3.7, 0, 0.5); arch.add(cr);
      const umb = new THREE.Group(); const dome = new THREE.Mesh(new THREE.SphereGeometry(1.2, 14, 8, 0, 6.3, 0, 1.5), new THREE.MeshStandardMaterial({ color: new THREE.Color(col), side: THREE.DoubleSide })); dome.position.y = 1.1; const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6), wood); umb.add(dome, stick); umb.position.set(3.7, 3.4, 0.8); umb.visible = false; arch.add(umb);
      arch.position.set(lx, 0, g.z); scene.add(arch); g.items.push({ arch, flag, km, k, cr, umb, hop: 0, pulse: 0 }); });
    gate = g;
  }
  function nextRound() {
    round++; if (round >= ROUNDS.length) return finish();
    const R = ROUNDS[round]; R.opts && R.opts.sort(() => Math.random() - 0.5); phase = "wait"; clockEl.style.opacity = 0; kTarget = round / (ROUNDS.length - 1) * 0.95; setBanner(t.wait);
    later(() => {
      if (R.kind === "measure") {
        lightning(R.d, false); phase = "count"; setBanner(`<span style="color:#ffd23f">${t.count}</span>${R.hint ? `<br>${R.hint === 1 ? t.hint1 : t.hint2}` : ""}`);
        later(() => { thunder(R.d > 2); sh.juice.shake(0.4, 600); phase = "gate"; clockEl.style.opacity = 1; setBanner(`<b>${t.how}</b>`); spawnGate(R); }, R.d * 3000);
      } else {
        lightning(R.d, true); phase = "predict"; honkAt = null; honkBtn.disabled = false; honkBtn.style.display = "block"; setBanner(`<b>${t.pred(R.d)}</b>`);
        later(() => { thunder(R.d > 2); sh.juice.shake(0.45, 700); const e = honkAt == null ? 99 : Math.abs(honkAt - R.d * 3), q2 = e <= 1 ? 2 : e <= 2 ? 1 : 0;
          const res = sh.grade(-1, q2 === 2 ? 0 : -1, q2 === 2 ? t.nitroOk : (q2 ? t.nitroNear : L("Not quite", "No del todo")), { q: es ? `Predice el trueno a ${R.d} km` : `Predict the thunder at ${R.d} km`, options: [`${R.d * 3} ${t.sec}`], answer: 0, hook: t.nitroMiss(R.d) });
          sfx.play(res.right ? "correct" : "wrong", { streak: sh.juice.combo.streak }); if (!res.right && q2 === 1) { sh.stats.score += 50; sh.paintHud(); }
          if (q2) { boost = 1.2; st.coinBurst(mCoin, truck.position.clone().add(new THREE.Vector3(0, 2, -2)), 10); } paintStars(); honkBtn.style.display = "none"; phase = "show"; setBanner(""); later(nextRound, 2800); }, R.d * 3000);
      }
    }, 1600);
  }
  function judgeGate(g) {
    g.done = true; let best = g.items[0], bd = 1e9; g.items.forEach((i) => { const d = Math.abs(i.arch.position.x - x); if (d < bd) { bd = d; best = i; } });
    const R = g.R, right = best.km === R.d, q = { q: es ? `Segundos hasta el trueno: ${R.d * 3}. ¿Distancia?` : `Seconds to thunder: ${R.d * 3}. Distance?`, options: [`${R.d} km`, "?"], answer: 0, wrongHtml: `<b>${t.wrong(R.d * 3, R.d)}</b>` };
    const res = sh.grade(round, right ? 0 : 1, t.good, q); sfx.play(res.right ? "correct" : "wrong", { streak: sh.juice.combo.streak }); paintStars();
    if (res.right) { boost = 1; best.umb.visible = true; best.hop = 1; st.coinBurst(mCoin, truck.position.clone().add(new THREE.Vector3(0, 2, -2)), 8); sh.juice.fovPunch(7); driver.userData.hop = 0.8; }
    else { g.items.forEach((i) => { if (i.km === R.d) { i.pulse = 3.5; i.umb.visible = true; i.hop = 1; } }); sh.juice.shake(0.15, 300); }
    clockEl.style.opacity = 0; phase = "show"; setBanner(""); later(() => { g.items.forEach((i) => scene.remove(i.arch)); gate = null; nextRound(); }, 3000);
  }
  function finish() { phase = "end"; setBanner(""); kTarget = 0; sfx.play("win"); sh.say(t.done, "#ffd23f", 1500); later(() => alive && sh.summary(), 1700); }
  function spawnCoin(zz) { const c = cloneModel(mCoin).root; c.scale.setScalar(1.2); c.position.set(lanes[Math.floor(Math.random() * 3)], 1.3, zz); scene.add(c); coins.push(c); }

  camera.position.set(0, 7, 12);
  const col = new THREE.Color(), colB = new THREE.Color();
  function tick(dtMs) {
    const dt = Math.min(dtMs, 50) / 1000; clock += dt; st.quality.frame(dtMs); const now = performance.now();
    tx += ((keys.r || 0) - (keys.l || 0)) * 14 * dt; tx = Math.max(-8, Math.min(8, tx)); x += (tx - x) * Math.min(1, dt * 6);
    boost = Math.max(0, boost - dt * 0.8); speed = (phase === "idle" ? 0 : phase === "end" ? 8 : 14 + boost * 18) * sh.pace() / 1.35;
    z -= speed * dt; truck.position.set(x, 0, z); truck.rotation.z = (tx - x) * -0.04; truck.rotation.y = (tx - x) * -0.05;
    camera.position.lerp(new THREE.Vector3(x * 0.5, 6.8 + boost * 0.5, z + 11.5 + boost * 1.5), 1 - Math.pow(0.003, dt)); camera.lookAt(x * 0.4, 1.8, z - 14);
    // weather eases toward the round's level
    kCur += (kTarget - kCur) * Math.min(1, dt * 0.8); weatherK = kCur;
    col.set(WEATHER.sunny.bg).lerp(colB.set(WEATHER.storm.bg), kCur); scene.background.copy(col); scene.fog.color.copy(col.set(WEATHER.sunny.fog).lerp(colB.set(WEATHER.storm.fog), kCur));
    st.hemi.intensity = (WEATHER.sunny.hemi + (WEATHER.storm.hemi - WEATHER.sunny.hemi) * kCur) + flashFade * 1.2; st.sun.intensity = WEATHER.sunny.sun + (WEATHER.storm.sun - WEATHER.sunny.sun) * kCur;
    cloudMat.color.set(WEATHER.sunny.cloud).lerp(colB.set(WEATHER.storm.cloud), kCur); rainMat.opacity = Math.min(0.85, Math.max(0, (kCur - 0.2) * 1.6)); if (rainG && ctx) rainG.gain.setTargetAtTime(Math.max(0, (kCur - 0.2) * 0.14), ctx.currentTime, 0.3);
    // world recycling
    for (const d of dashes) if (d.position.z > z + 12) d.position.z -= 320;
    for (const p of props) if (p.position.z > z + 20) { p.position.z -= SPAN; p.position.x = (p.position.x < 0 ? -1 : 1) * (14 + Math.random() * 16); }
    for (const f of flowers) if (f.position.z > z + 20) f.position.z -= SPAN;
    hills.forEach((h) => { if (h.position.z > z + 60) h.position.z -= 360; });
    road.position.z = z - 100; ground.position.z = z - 150; edge.forEach((e) => (e.position.z = z - 100)); clouds.position.z = z - 30; clouds.position.x = Math.sin(clock * 0.08) * 8;
    const pa = rg.attributes.position.array, sev = 0.5 + kCur; for (let i = 0; i < RN; i++) { rh[i * 3 + 1] -= (34 + (i % 9)) * dt * sev; rh[i * 3] -= 6 * dt * sev; if (rh[i * 3 + 1] < 0) { rh[i * 3 + 1] = 24; rh[i * 3] = (Math.random() - 0.5) * 60 + x; rh[i * 3 + 2] = z - Math.random() * 70 + 10; } const o = i * 6; pa[o] = rh[i * 3]; pa[o + 1] = rh[i * 3 + 1]; pa[o + 2] = rh[i * 3 + 2]; pa[o + 3] = rh[i * 3] + 0.35 * sev; pa[o + 4] = rh[i * 3 + 1] + 1.5 * sev; pa[o + 5] = rh[i * 3 + 2]; } rg.attributes.position.needsUpdate = true;
    if (flashFade > 0) { flashFade = Math.max(0, flashFade - dt * 1.5); flashLight.intensity = 26 * flashFade * (0.6 + 0.4 * Math.sin(clock * 60)); bolt.visible = flashFade > 0.15 && (flashFade > 0.6 || Math.sin(clock * 70) > -0.3); }
    stormCloud.visible = phase === "count" || phase === "predict" || flashFade > 0;
    // clock
    if (phase === "count" || phase === "predict") { const e = (now - flashAt) / 1000, hide = phase === "predict" && e > 1; clockEl.style.opacity = 1; clockEl.textContent = hide ? "..." : `${e.toFixed(1)} ${t.sec}`; }
    if (phase === "gate" && gate && !gate.done && z < gate.z + 0.5) judgeGate(gate);
    // critters: idle, hop, pulse
    driver.userData.tick(clock); if (driver.userData.hop > 0) { driver.userData.hop -= dt; driver.position.y = 1.55 + Math.abs(Math.sin(driver.userData.hop * 12)) * 0.4; } else driver.position.y = 1.55;
    if (gate) gate.items.forEach((i) => { i.cr.userData.tick(clock + i.k); if (i.hop > 0) { i.hop = Math.max(0, i.hop - dt * 0.7); i.cr.position.y = Math.abs(Math.sin(clock * 9)) * 0.9 * i.hop; } if (i.pulse > 0) { i.pulse -= dt; i.flag.scale.setScalar(1 + Math.abs(Math.sin(clock * 10)) * 0.6); } });
    // coins
    if ((phase === "wait" || phase === "show" || phase === "count") && z < -nextCoin) { for (let k = 0; k < 4; k++) spawnCoin(z - 45 - k * 5); nextCoin = -z + 34; }
    for (let i = coins.length - 1; i >= 0; i--) { const c = coins[i]; c.rotation.y += dt * 4; if (c.position.z > z + 6) { scene.remove(c); coins.splice(i, 1); } else if (Math.abs(c.position.z - z) < 1.8 && Math.abs(c.position.x - x) < 2) { scene.remove(c); coins.splice(i, 1); sfx.play("pickup"); sh.stats.score += 10; sh.paintHud(); sh.juice.pop("+10", sh.wrap.clientWidth / 2, sh.wrap.clientHeight * 0.55, "#ffd23f"); } }
    if (engO && ctx) { engO.frequency.setTargetAtTime(50 + speed * 3.2, ctx.currentTime, 0.1); engG.gain.setTargetAtTime(0.035 + speed * 0.002, ctx.currentTime, 0.1); }
    st.sun.position.set(x - 12, 24, z + 10); st.sun.target.position.set(x, 0, z); st.tickDecor(dt, clock);
  }
  function frame(nowT) { if (!alive) return; const d = nowT - last; last = nowT; tick(d); st.render(d); raf = requestAnimationFrame(frame); }
  const startCard = sh.ui("position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(40,70,120,.45);text-align:center;padding:16px;",
    `<div style="font:900 clamp(28px,6vw,46px) system-ui;color:#fff;text-shadow:0 4px 0 #24407f">STORM CHASER</div><div style="max-width:440px;font-size:15px;background:rgba(255,255,255,.92);color:#2B3036;border-radius:16px;padding:12px 16px;font-weight:600">${t.story}</div><button type="button" style="min-height:60px;padding:0 34px;border-radius:18px;border:3px solid #fff;background:#f0a800;color:#fff;font:900 22px system-ui;cursor:pointer;box-shadow:0 5px 0 rgba(0,0,0,.28)">${t.start}</button>`);
  startCard.querySelector("button").onclick = () => { startCard.remove(); phase = "wait"; startBeds(); if (ctx && ctx.state === "suspended") ctx.resume(); nextRound(); };
  raf = requestAnimationFrame(frame);
  const api = { tick, stats: sh.stats, st, destroy() { alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); removeEventListener("keydown", kd); removeEventListener("keyup", ku); stopBeds(); st.dispose(); host.innerHTML = ""; } };
  return api;
}
export default mountStormChaser;
