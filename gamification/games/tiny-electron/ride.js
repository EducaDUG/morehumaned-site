/* The ride: the camera sits inside the electron and flies the route the player just powered, from battery to LED.
   Narrow roads through resistors are slow and full of jiggling atoms; drag to look around.
   ride(THREE, renderer, stage, {steps, lang, sound, calm}, done) where steps = [{R}] in order. Returns a cancel function. */
const TX = {
  en: { start: "You are inside the electron. Hold on!", battery: "The battery gives you energy", wire: "Copper wire: an easy, fast road", res: (r) => `${r} Ω resistor: you bump into atoms, energy turns into heat`, led: "Into the LED: your energy becomes LIGHT", end: "You lit it!", skip: "Skip ride ▶▶", note: "Slowed for your eyes and sped for fun: real electrons creep along, but their energy arrives almost instantly." },
  es: { start: "Vas dentro del electrón. ¡Agárrate!", battery: "La pila te da energía", wire: "Cable de cobre: un camino fácil y rápido", res: (r) => `Resistencia de ${r} Ω: chocas con átomos y la energía se vuelve calor`, led: "Entras al LED: tu energía se vuelve LUZ", end: "¡Lo encendiste!", skip: "Saltar viaje ▶▶", note: "Un viaje de película: los electrones reales avanzan muy despacio, pero su energía llega casi al instante." }
};
export function ride(THREE, renderer, stage, { steps, lang, sound, calm }, done) {
  const T = TX[lang] || TX.en, lin = (c) => new THREE.Color(c).convertSRGBToLinear();
  const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
  const dot = tex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const spriteMat = (col) => new THREE.SpriteMaterial({ map: dot, color: lin(col), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  /* the path: one winding stretch per piece of the circuit */
  const SEG = 46, pts = [new THREE.Vector3(0, 0, 0)]; let z = 0, side = 1;
  steps.forEach(() => { for (let k = 1; k <= 3; k++) { z -= SEG / 3; side = -side; pts.push(new THREE.Vector3(k === 3 ? 0 : side * (5 + Math.random() * 6), k === 3 ? 0 : (Math.random() - 0.5) * 9, z)); } });
  const curve = new THREE.CatmullRomCurve3(pts), length = curve.getLength(), n = steps.length;
  const scene = new THREE.Scene(); scene.background = lin("#02060d"); scene.fog = new THREE.Fog(lin("#02060d"), 14, 62);
  const camera = new THREE.PerspectiveCamera(82, 1, 0.05, 200); camera.aspect = stage.clientWidth / Math.max(1, stage.clientHeight); camera.updateProjectionMatrix();
  /* copper tunnel: a glowing lattice you can see through to the dark */
  const wallTex = tex(256, 256, (c) => { c.fillStyle = "#3a1c0a"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#e39a52"; c.lineWidth = 3; for (let y = 0; y <= 256; y += 64) for (let x = 0; x <= 256; x += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 32, y + 32); c.lineTo(x + 64, y); c.moveTo(x + 32, y + 32); c.lineTo(x + 32, y + 64); c.stroke(); c.fillStyle = "#ffd29a"; c.beginPath(); c.arc(x + 32, y + 32, 8, 0, 7); c.fill(); } });
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping; wallTex.repeat.set(Math.round(length / 9), 3);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.round(length * 1.6), 3.1, 24, false), new THREE.MeshBasicMaterial({ map: wallTex, side: THREE.BackSide })));
  const frameAt = (u) => { const p = curve.getPointAt(u), t = curve.getTangentAt(u), a = new THREE.Vector3(0, 1, 0).cross(t).normalize(), b = t.clone().cross(a).normalize(); return { p, t, a, b }; };
  const at = (u, ang, r) => { const f = frameAt(u); return f.p.addScaledVector(f.a, Math.cos(ang) * r).addScaledVector(f.b, Math.sin(ang) * r); };
  /* light rings rush past so speed is felt */
  const ringM = new THREE.MeshBasicMaterial({ color: lin("#4fe9ff") }), hotM = new THREE.MeshBasicMaterial({ color: lin("#ff7a2a") });
  const hot = (u) => { const i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i; return steps[i].R > 0 && f > 0.3 && f < 0.72 ? steps[i].R : 0; };
  for (let d = 6; d < length - 4; d += 7) { const u = d / length, f = frameAt(u), r = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.06, 8, 40), hot(u) ? hotM : ringM); r.position.copy(f.p); r.lookAt(f.p.clone().add(f.t)); scene.add(r); }
  /* resistors: a crowd of jiggling atoms to squeeze between */
  const atoms = []; const atomG = new THREE.IcosahedronGeometry(0.34, 1), atomM = new THREE.MeshBasicMaterial({ color: lin("#ff8a2b") }), coreM = spriteMat("#ff5a1e");
  steps.forEach((s, i) => { if (!s.R) return; for (let k = 0; k < 26 + s.R * 9; k++) { const u = (i + 0.3 + Math.random() * 0.42) / n, p = at(u, Math.random() * 6.283, 1.25 + Math.random() * 1.6), m = new THREE.Mesh(atomG, atomM); m.position.copy(p); const g = new THREE.Sprite(coreM); g.scale.set(1.3, 1.3, 1); m.add(g); scene.add(m); atoms.push({ m, p, ph: Math.random() * 6 }); } });
  /* the junctions: side roads glow where the current splits */
  for (let i = 1; i < n; i++) { const u = i / n, f = frameAt(u); [-1, 1].forEach((d) => { const g = new THREE.Sprite(spriteMat("#ffe25a")); g.position.copy(f.p).addScaledVector(f.a, d * 3); g.scale.set(4.5, 4.5, 1); scene.add(g); }); }
  /* other electrons race alongside */
  const mateM = spriteMat("#9ff4ff"), mates = [...Array(34)].map((_, i) => { const s = new THREE.Sprite(mateM); s.scale.set(0.7, 0.7, 1); scene.add(s); return { s, ang: Math.random() * 6.283, r: 0.9 + Math.random() * 1.5, off: Math.random() * 34, v: 0.6 + Math.random() * 0.9 }; });
  /* speed streaks around the head */
  const SN = 150, sp = new Float32Array(SN * 6), seeds = [...Array(SN)].map(() => ({ a: Math.random() * 6.283, r: 0.7 + Math.random() * 2, z: Math.random() * 30 })); const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); const streaks = new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: lin("#bff6ff"), transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false })); streaks.frustumCulled = false; camera.add(streaks); scene.add(camera);
  /* the LED at the end, and the light you make */
  const endF = frameAt(1), sun = new THREE.Sprite(spriteMat("#ffdc6a")); sun.position.copy(endF.p).addScaledVector(endF.t, 3); sun.scale.set(9, 9, 1); scene.add(sun);
  const photons = [...Array(120)].map(() => { const s = new THREE.Sprite(spriteMat(["#fff3b0", "#ffd23f", "#ffffff"][Math.floor(Math.random() * 3)])); s.visible = false; scene.add(s); return { s, v: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(4 + Math.random() * 14) }; });
  /* the rush of air, rising with speed */
  let ctx, wind, windF, hum, gain;
  if (sound.isOn()) try { ctx = new (window.AudioContext || window.webkitAudioContext)(); gain = ctx.createGain(); gain.gain.value = 0.5; gain.connect(ctx.destination); const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l += 0.12 * (Math.random() * 2 - 1 - l); d[i] = l * 2.4; } wind = ctx.createBufferSource(); wind.buffer = b; wind.loop = true; windF = ctx.createBiquadFilter(); windF.type = "bandpass"; windF.Q.value = 0.8; wind.connect(windF); windF.connect(gain); wind.start(); hum = ctx.createOscillator(); hum.type = "triangle"; const hg = ctx.createGain(); hg.gain.value = 0.07; hum.connect(hg); hg.connect(gain); hum.start(); } catch { ctx = null; }
  /* screen text */
  const hud = document.createElement("div"); hud.style.cssText = "position:absolute;inset:0;z-index:30;touch-action:none;font-family:system-ui;color:#fff;text-align:center";
  hud.innerHTML = `<div data-say role="status" style="position:absolute;left:12px;right:12px;top:14px;background:rgba(3,10,18,.82);border:2px solid #5df2ff;border-radius:16px;padding:12px;font-weight:900;font-size:17px"></div><div style="position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px;border-radius:50%;border:2px solid rgba(93,242,255,.45);box-shadow:0 0 30px rgba(93,242,255,.5) inset"></div><div style="position:absolute;left:18%;right:18%;bottom:104px;height:10px;border-radius:6px;background:rgba(255,255,255,.18);overflow:hidden"><i data-v style="display:block;height:100%;width:0;background:linear-gradient(90deg,#5df2ff,#ffe25a)"></i></div><div style="position:absolute;left:14px;right:14px;bottom:58px;font:600 11px system-ui;color:#bfe0ea;text-shadow:0 1px 3px #000">${T.note}</div><button type="button" style="position:absolute;right:12px;bottom:10px;border:2px solid #ffe25a;background:rgba(3,10,18,.9);color:#ffe25a;border-radius:999px;padding:10px 16px;font:800 14px system-ui">${T.skip}</button><div data-white style="position:absolute;inset:0;background:#fff6cc;opacity:0;pointer-events:none"></div>`;
  const hidden = [...stage.children].filter((c) => c !== renderer.domElement); hidden.forEach((c) => (c.style.visibility = "hidden"));
  stage.append(hud); const say = hud.querySelector("[data-say]"), vbar = hud.querySelector("[data-v]"), white = hud.querySelector("[data-white]");
  const look = { x: 0, y: 0, tx: 0, ty: 0, down: null };
  hud.addEventListener("pointerdown", (e) => (look.down = [e.clientX, e.clientY])); hud.addEventListener("pointermove", (e) => { if (!look.down) return; look.tx = Math.max(-1, Math.min(1, (e.clientX - look.down[0]) / 120)); look.ty = Math.max(-1, Math.min(1, (e.clientY - look.down[1]) / 120)); }); const rel = () => { look.down = null; look.tx = look.ty = 0; }; hud.addEventListener("pointerup", rel); hud.addEventListener("pointercancel", rel);
  let raf = 0, last = 0, time = 0, dist = 0, speed = 4, after = 0, over = false, roll = 0;
  const close = () => { if (over) return; over = true; cancelAnimationFrame(raf); hud.remove(); hidden.forEach((c) => (c.style.visibility = "")); if (ctx) ctx.close(); scene.traverse((o) => { if (o.geometry && !o.isSprite) o.geometry.dispose(); }); };
  const finish = () => { close(); done(); };
  hud.querySelector("button").addEventListener("pointerdown", (e) => e.stopPropagation()); hud.querySelector("button").onclick = finish;
  const tick = (now) => { if (over) return; raf = requestAnimationFrame(tick); const dt = Math.max(0, Math.min(0.05, (now - (last || now)) / 1000)); last = now; time += dt;
    const u = Math.min(0.999, dist / length), R = hot(u), i = Math.min(n - 1, Math.floor(u * n)), target = time < 1.4 ? 5 : R ? 20 / (1 + 0.55 * R) + 3 : 25;
    speed += (target - speed) * Math.min(1, dt * 2.6); if (after === 0) dist += speed * dt;
    const text = after ? T.end : time < 1.4 ? T.start : u > 0.9 ? T.led : R ? T.res(R) : i === 0 && u * n < 0.3 ? T.battery : T.wire; if (say.textContent !== text) { say.textContent = text; say.style.borderColor = R ? "#ff8a2b" : "#5df2ff"; }
    vbar.style.width = Math.min(100, speed * 4) + "%";
    const f = frameAt(u), ahead = curve.getPointAt(Math.min(1, u + 6 / length)), shake = calm ? 0 : (R ? 0.09 : 0.012 * speed / 20);
    look.x += (look.tx - look.x) * Math.min(1, dt * 6); look.y += (look.ty - look.y) * Math.min(1, dt * 6);
    camera.position.copy(f.p).addScaledVector(f.a, -look.x * 0.9 + (Math.random() - 0.5) * shake).addScaledVector(f.b, -look.y * 0.9 + (Math.random() - 0.5) * shake);
    const bend = curve.getTangentAt(Math.min(1, u + 9 / length)).sub(f.t); roll += ((calm ? 0 : Math.max(-0.5, Math.min(0.5, bend.x * 1.4))) - roll) * Math.min(1, dt * 3);
    camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(ahead.addScaledVector(f.a, -look.x * 5).addScaledVector(f.b, -look.y * 5));
    const fov = calm ? 80 : 70 + speed * 1.15; camera.fov += (fov - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix();
    seeds.forEach((s, k) => { s.z -= speed * dt * 1.5; if (s.z < 0) s.z += 30; const x = Math.cos(s.a) * s.r, y = Math.sin(s.a) * s.r, len = calm ? 0.1 : speed * 0.07; sp.set([x, y, -s.z - 0.5, x, y, -s.z - 0.5 - len], k * 6); }); sg.attributes.position.needsUpdate = true;
    mates.forEach((m) => { const d = (((m.off + time * speed * (m.v - 1)) % 34) + 34) % 34; m.s.position.copy(at(Math.min(1, (dist + d + 2) / length), m.ang + time * 0.6, m.r)); });
    atoms.forEach((a) => a.m.position.set(a.p.x + Math.sin(time * 17 + a.ph) * 0.11, a.p.y + Math.cos(time * 19 + a.ph) * 0.11, a.p.z));
    wallTex.offset.x = -time * 0.05; sun.scale.setScalar(9 + Math.sin(time * 6) * 0.6 + Math.max(0, u - 0.8) * 60);
    if (ctx) { windF.frequency.value = 260 + speed * 60; gain.gain.value = sound.isOn() ? 0.18 + speed / 55 : 0; hum.frequency.value = 70 + speed * 7 + (R ? Math.random() * 30 : 0); }
    if (u > 0.93) { if (!after) { after = 0.001; photons.forEach((p) => { p.s.visible = true; p.s.position.copy(endF.p); p.s.scale.set(0.8, 0.8, 1); }); sound.play("levelup"); } }
    if (after) { after += dt; speed *= 0.93; photons.forEach((p) => p.s.position.addScaledVector(p.v, dt)); white.style.opacity = Math.min(0.55, Math.max(0, after - 0.3) * 0.4); if (after > 2.4) return finish(); }
    renderer.render(scene, camera); };
  raf = requestAnimationFrame(tick);
  window.__ride = { get dist() { return dist / length; }, seek: (u) => { dist = u * length; time = 2; speed = 20; } };
  return close;
}
