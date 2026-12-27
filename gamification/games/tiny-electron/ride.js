/* The ride: the camera sits inside the electron and flies the route the player just powered, from battery to LED.
   Narrow roads through resistors are slow and full of jiggling atoms; drag to look around.
   The tunnel is the board's own route: same turns, same lengths, resistors where they are.
   ride(THREE, renderer, stage, {steps, board, lang, sound, calm}, done): steps = [{R, ax, az, bx, bz}] in the order travelled,
   board = [{ax, az, bx, bz, R}] for the little map. Returns a cancel function. */
const TX = {
  en: { start: "You are inside the electron. Hold on!", battery: "The battery gives you energy", wire: "Copper wire: an easy, fast road", res: (r) => `${r} Ω resistor: you bump into atoms, energy turns into heat`, led: "Into the LED: your energy becomes LIGHT", end: "You lit it!", skip: "Skip ride ▶▶", note: "Slowed for your eyes and sped for fun: real electrons creep along, but their energy arrives almost instantly." },
  es: { start: "Vas dentro del electrón. ¡Agárrate!", battery: "La pila te da energía", wire: "Cable de cobre: un camino fácil y rápido", res: (r) => `Resistencia de ${r} Ω: chocas con átomos y la energía se vuelve calor`, led: "Entras al LED: tu energía se vuelve LUZ", end: "¡Lo encendiste!", skip: "Saltar viaje ▶▶", note: "Un viaje de película: los electrones reales avanzan muy despacio, pero su energía llega casi al instante." }
};
export function ride(THREE, renderer, stage, { steps, board, lang, sound, calm }, done) {
  const T = TX[lang] || TX.en, lin = (c) => new THREE.Color(c).convertSRGBToLinear();
  const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
  const dot = tex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const spriteMat = (col) => new THREE.SpriteMaterial({ map: dot, color: lin(col), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  /* the path: the route exactly as taken, K tunnel units for each board unit, corners rounded */
  const K = 3.2, RAD = 1.9, n = steps.length, V = (x, z) => new THREE.Vector3(x * K, 0, z * K);
  const corners = [V(steps[0].ax, steps[0].az + 2.6), V(steps[0].ax, steps[0].az), ...steps.map((s) => V(s.bx, s.bz)), V(steps[n - 1].bx, steps[n - 1].bz - 1.2)];
  const line = [corners[0].clone()];
  for (let i = 1; i < corners.length - 1; i++) { const p = corners[i], a = corners[i - 1].clone().sub(p), b = corners[i + 1].clone().sub(p), r = Math.min(6.5, a.length() * 0.48, b.length() * 0.48), s = p.clone().addScaledVector(a.normalize(), r), e = p.clone().addScaledVector(b.normalize(), r); for (let k = 0; k <= 10; k++) { const t = k / 10; line.push(s.clone().multiplyScalar((1 - t) * (1 - t)).addScaledVector(p, 2 * (1 - t) * t).addScaledVector(e, t * t)); } }
  line.push(corners[corners.length - 1].clone());
  const acc = [0]; for (let i = 1; i < line.length; i++) acc.push(acc[i - 1] + line[i].distanceTo(line[i - 1]));
  const total = acc[acc.length - 1];
  class Route extends THREE.Curve { getPoint(t, out = new THREE.Vector3()) { const d = Math.max(0, Math.min(1, t)) * total; let i = 1; while (i < acc.length - 1 && acc[i] < d) i++; return out.copy(line[i - 1]).lerp(line[i], (d - acc[i - 1]) / Math.max(1e-6, acc[i] - acc[i - 1])); } }
  const curve = new Route(); curve.arcLengthDivisions = 800; const length = curve.getLength();
  /* where each piece of the circuit, and its resistor, sits along the tunnel (share of the whole) */
  const nearest = (p) => { let best = 0, bd = 1e9; for (let d = 0; d <= length; d += 0.25) { const q = curve.getPointAt(d / length).distanceTo(p); if (q < bd) { bd = q; best = d / length; } } return best; };
  const spans = steps.map((s) => { const A = V(s.ax, s.az), B = V(s.bx, s.bz); return { R: s.R, u0: nearest(A.clone().lerp(B, 0.3)), u1: nearest(A.clone().lerp(B, 0.7)) }; });
  const scene = new THREE.Scene(); scene.background = lin("#02060d"); scene.fog = new THREE.Fog(lin("#02060d"), 14, 62);
  const camera = new THREE.PerspectiveCamera(82, 1, 0.05, 200); camera.aspect = stage.clientWidth / Math.max(1, stage.clientHeight); camera.updateProjectionMatrix();
  /* copper tunnel: a glowing lattice you can see through to the dark */
  const wallTex = tex(256, 256, (c) => { c.fillStyle = "#3a1c0a"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#e39a52"; c.lineWidth = 3; for (let y = 0; y <= 256; y += 64) for (let x = 0; x <= 256; x += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 32, y + 32); c.lineTo(x + 64, y); c.moveTo(x + 32, y + 32); c.lineTo(x + 32, y + 64); c.stroke(); c.fillStyle = "#ffd29a"; c.beginPath(); c.arc(x + 32, y + 32, 8, 0, 7); c.fill(); } });
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping; wallTex.repeat.set(Math.max(2, Math.round(length / 6)), 3);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.round(length * 3), RAD, 24, false), new THREE.MeshBasicMaterial({ map: wallTex, side: THREE.BackSide })));
  const frameAt = (u) => { const p = curve.getPointAt(u), t = curve.getTangentAt(u), a = new THREE.Vector3(0, 1, 0).cross(t).normalize(), b = t.clone().cross(a).normalize(); return { p, t, a, b }; };
  const at = (u, ang, r) => { const f = frameAt(u); return f.p.addScaledVector(f.a, Math.cos(ang) * r).addScaledVector(f.b, Math.sin(ang) * r); };
  /* light rings rush past so speed is felt */
  const ringM = new THREE.MeshBasicMaterial({ color: lin("#4fe9ff") }), hotM = new THREE.MeshBasicMaterial({ color: lin("#ff7a2a") });
  const hot = (u) => { const p = spans.find((q) => q.R > 0 && u > q.u0 && u < q.u1); return p ? p.R : 0; };
  for (let d = 4; d < length - 3; d += 5) { const u = d / length, f = frameAt(u), r = new THREE.Mesh(new THREE.TorusGeometry(RAD - 0.15, 0.04, 8, 40), hot(u) ? hotM : ringM); r.position.copy(f.p); r.lookAt(f.p.clone().add(f.t)); scene.add(r); }
  /* resistors look like resistors: a ceramic body you fly through, with its colour bands, its name and its jiggling atoms */
  const atoms = []; const atomG = new THREE.IcosahedronGeometry(0.2, 1), atomM = new THREE.MeshBasicMaterial({ color: lin("#ff8a2b") }), coreM = spriteMat("#ff5a1e");
  const BAND = ["#1a1a1a", "#7a4a1e", "#d33a2e", "#ff8a2b", "#f0d23a", "#3aa65a", "#3a6ad0", "#8a4ad0"], body = new THREE.MeshBasicMaterial({ color: lin("#d9c596"), side: THREE.BackSide });
  const sub = (u0, u1) => { const c = new THREE.Curve(); c.getPoint = (t) => curve.getPointAt(u0 + (u1 - u0) * t); return c; };
  const ringAt = (u, col, r, w) => { const f = frameAt(u), m = new THREE.Mesh(new THREE.TorusGeometry(r, w, 10, 40), new THREE.MeshBasicMaterial({ color: lin(col) })); m.position.copy(f.p); m.lookAt(f.p.clone().add(f.t)); scene.add(m); };
  spans.forEach((s) => { if (!s.R) return; const du = s.u1 - s.u0;
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(sub(s.u0, s.u1), 40, RAD - 0.12, 24, false), body));
    ringAt(s.u0, "#c9b27e", RAD - 0.1, 0.22); ringAt(s.u1, "#c9b27e", RAD - 0.1, 0.22);
    [BAND[Math.min(7, s.R)], BAND[0], BAND[1]].forEach((c, k) => ringAt(s.u0 + du * (0.25 + k * 0.22), c, RAD - 0.18, 0.16));
    const label = tex(512, 160, (c) => { c.fillStyle = "rgba(20,10,4,.92)"; c.fillRect(0, 0, 512, 160); c.strokeStyle = "#ffb060"; c.lineWidth = 10; c.strokeRect(5, 5, 502, 150); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = "900 66px system-ui"; c.fillText((lang === "es" ? "RESISTENCIA " : "RESISTOR ") + s.R + " \u03A9", 256, 104); });
    const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: label, transparent: true, depthWrite: false })); sign.position.copy(curve.getPointAt(Math.min(1, s.u0 + du * 0.12))); sign.position.y += 0.85; sign.scale.set(2, 0.62, 1); scene.add(sign);
    for (let k = 0; k < 14 + s.R * 8; k++) { const u = s.u0 + du * (0.15 + Math.random() * 0.8), p = at(u, Math.random() * 6.283, 0.95 + Math.random() * 0.65), m = new THREE.Mesh(atomG, atomM); m.position.copy(p); const g = new THREE.Sprite(coreM); g.scale.set(0.7, 0.7, 1); m.add(g); scene.add(m); atoms.push({ m, p, ph: Math.random() * 6 }); } });
  /* where the current could have gone: the other roads glow at each junction */
  steps.forEach((s) => { const u = nearest(V(s.ax, s.az)), p = curve.getPointAt(u); (board || []).forEach((e) => { [[e.ax, e.az, e.bx, e.bz], [e.bx, e.bz, e.ax, e.az]].forEach(([x, z, x2, z2]) => { if (Math.hypot(x - s.ax, z - s.az) > 0.1) return; if (steps.some((q) => (Math.abs(q.ax - x) < 0.1 && Math.abs(q.az - z) < 0.1 && Math.abs(q.bx - x2) < 0.1 && Math.abs(q.bz - z2) < 0.1) || (Math.abs(q.bx - x) < 0.1 && Math.abs(q.bz - z) < 0.1 && Math.abs(q.ax - x2) < 0.1 && Math.abs(q.az - z2) < 0.1))) return; const d = V(x2 - x, z2 - z).normalize(), g = new THREE.Sprite(spriteMat("#ffe25a")); g.position.copy(p).addScaledVector(d, RAD - 0.3); g.scale.set(1.8, 1.8, 1); scene.add(g); }); }); });
  /* other electrons race alongside */
  const mateM = spriteMat("#9ff4ff"), mates = [...Array(34)].map((_, i) => { const s = new THREE.Sprite(mateM); s.scale.set(0.4, 0.4, 1); scene.add(s); return { s, ang: Math.random() * 6.283, r: 0.6 + Math.random() * 0.9, off: Math.random() * 34, v: 0.6 + Math.random() * 0.9 }; });
  /* speed streaks around the head */
  const SN = 150, sp = new Float32Array(SN * 6), seeds = [...Array(SN)].map(() => ({ a: Math.random() * 6.283, r: 0.5 + Math.random() * 1.2, z: Math.random() * 30 })); const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); const streaks = new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: lin("#bff6ff"), transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false })); streaks.frustumCulled = false; camera.add(streaks); scene.add(camera);
  /* the LED at the end, and the light you make */
  const endF = frameAt(1), sun = new THREE.Sprite(spriteMat("#ffdc6a")); sun.position.copy(endF.p).addScaledVector(endF.t, 3); sun.scale.set(9, 9, 1); scene.add(sun);
  const photons = [...Array(120)].map(() => { const s = new THREE.Sprite(spriteMat(["#fff3b0", "#ffd23f", "#ffffff"][Math.floor(Math.random() * 3)])); s.visible = false; scene.add(s); return { s, v: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(4 + Math.random() * 14) }; });
  /* the rush of air, rising with speed */
  let ctx, wind, windF, hum, gain;
  if (sound.isOn()) try { ctx = new (window.AudioContext || window.webkitAudioContext)(); gain = ctx.createGain(); gain.gain.value = 0.5; gain.connect(ctx.destination); const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l += 0.12 * (Math.random() * 2 - 1 - l); d[i] = l * 2.4; } wind = ctx.createBufferSource(); wind.buffer = b; wind.loop = true; windF = ctx.createBiquadFilter(); windF.type = "bandpass"; windF.Q.value = 0.8; wind.connect(windF); windF.connect(gain); wind.start(); hum = ctx.createOscillator(); hum.type = "triangle"; const hg = ctx.createGain(); hg.gain.value = 0.07; hum.connect(hg); hg.connect(gain); hum.start(); } catch { ctx = null; }
  /* screen text */
  const hud = document.createElement("div"); hud.style.cssText = "position:absolute;inset:0;z-index:30;touch-action:none;font-family:system-ui;color:#fff;text-align:center";
  hud.innerHTML = `<div data-say role="status" style="position:absolute;left:12px;right:12px;top:14px;background:rgba(3,10,18,.82);border:2px solid #5df2ff;border-radius:16px;padding:12px;font-weight:900;font-size:17px"></div><div style="position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px;border-radius:50%;border:2px solid rgba(93,242,255,.45);box-shadow:0 0 30px rgba(93,242,255,.5) inset"></div><div style="position:absolute;left:18%;right:18%;bottom:104px;height:10px;border-radius:6px;background:rgba(255,255,255,.18);overflow:hidden"><i data-v style="display:block;height:100%;width:0;background:linear-gradient(90deg,#5df2ff,#ffe25a)"></i></div><div style="position:absolute;left:14px;right:14px;bottom:58px;font:600 11px system-ui;color:#bfe0ea;text-shadow:0 1px 3px #000">${T.note}</div><svg data-map style="position:absolute;left:10px;top:92px;width:116px;height:150px;background:rgba(3,10,18,.82);border:2px solid #5df2ff;border-radius:12px"></svg><div data-hint style="position:absolute;right:10px;top:96px;font:800 12px system-ui;background:rgba(3,10,18,.75);border-radius:999px;padding:6px 10px">\uD83D\uDC46 ${lang === "es" ? "Arrastra para mirar" : "Drag to look"}</div><button type="button" data-skip style="position:absolute;right:12px;bottom:10px;border:2px solid #ffe25a;background:rgba(3,10,18,.9);color:#ffe25a;border-radius:999px;padding:10px 16px;font:800 14px system-ui">${T.skip}</button><div data-white style="position:absolute;inset:0;background:#fff6cc;opacity:0;pointer-events:none"></div>`;
  const hidden = [...stage.children].filter((c) => c !== renderer.domElement); hidden.forEach((c) => (c.style.visibility = "hidden"));
  stage.append(hud); const say = hud.querySelector("[data-say]"), vbar = hud.querySelector("[data-v]"), white = hud.querySelector("[data-white]");
  const look = { x: 0, y: 0, tx: 0, ty: 0, down: null };
  /* the map: the whole board, the road you took lit up, and you on it */
  const map = hud.querySelector("[data-map]"), all = [...(board || []), ...steps], xs = all.flatMap((e) => [e.ax, e.bx]), zs = all.flatMap((e) => [e.az, e.bz]), x0 = Math.min(...xs), z0 = Math.min(...zs), sc = Math.min(96 / Math.max(1, Math.max(...xs) - x0), 130 / Math.max(1, Math.max(...zs) - z0)), mx = (x) => 10 + (x - x0) * sc + (96 - (Math.max(...xs) - x0) * sc) / 2, mz = (z) => 10 + (z - z0) * sc + (130 - (Math.max(...zs) - z0) * sc) / 2;
  const seg = (e, col, w) => `<line x1="${mx(e.ax)}" y1="${mz(e.az)}" x2="${mx(e.bx)}" y2="${mz(e.bz)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  map.innerHTML = (board || []).map((e) => seg(e, "#35536a", 4)).join("") + steps.map((e) => seg(e, "#5df2ff", 5)).join("") + steps.filter((e) => e.R).map((e) => seg({ ax: e.ax + (e.bx - e.ax) * 0.3, az: e.az + (e.bz - e.az) * 0.3, bx: e.ax + (e.bx - e.ax) * 0.7, bz: e.az + (e.bz - e.az) * 0.7 }, "#ff8a2b", 9)).join("") + `<circle data-me r="6" fill="#fff" stroke="#ffe25a" stroke-width="3"/>`;
  const me = map.querySelector("[data-me]");
  /* drag to choose where to look; it stays where you leave it, a double tap looks ahead again */
  let tap = 0;
  hud.addEventListener("pointerdown", (e) => { if (e.timeStamp - tap < 300) look.tx = look.ty = 0; tap = e.timeStamp; look.down = [e.clientX, e.clientY, look.tx, look.ty]; }); hud.addEventListener("pointermove", (e) => { if (!look.down) return; look.tx = Math.max(-2.6, Math.min(2.6, look.down[2] + (e.clientX - look.down[0]) / 110)); look.ty = Math.max(-1.1, Math.min(1.1, look.down[3] + (e.clientY - look.down[1]) / 160)); }); const rel = () => { look.down = null; }; hud.addEventListener("pointerup", rel); hud.addEventListener("pointercancel", rel);
  let raf = 0, last = 0, time = 0, dist = 0, speed = 4, after = 0, over = false, roll = 0;
  const close = () => { if (over) return; over = true; cancelAnimationFrame(raf); hud.remove(); hidden.forEach((c) => (c.style.visibility = "")); if (ctx) ctx.close(); scene.traverse((o) => { if (o.geometry && !o.isSprite) o.geometry.dispose(); }); };
  const finish = () => { close(); done(); };
  hud.querySelector("[data-skip]").addEventListener("pointerdown", (e) => e.stopPropagation()); hud.querySelector("[data-skip]").onclick = finish;
  const tick = (now) => { if (over) return; raf = requestAnimationFrame(tick); const dt = Math.max(0, Math.min(0.05, (now - (last || now)) / 1000)); last = now; time += dt;
    const u = Math.min(0.999, dist / length), R = hot(u), target = time < 0.8 ? 6 : R ? 9 / (1 + 0.55 * R) + 3 : 15;
    speed += (target - speed) * Math.min(1, dt * 2.6); if (after === 0) dist += speed * dt;
    const text = after ? T.end : time < 0.8 ? T.start : R ? T.res(R) : u > 0.9 ? T.led : u < 0.08 ? T.battery : T.wire; if (say.textContent !== text) { say.textContent = text; say.style.borderColor = R ? "#ff8a2b" : "#5df2ff"; }
    vbar.style.width = Math.min(100, speed * 4) + "%";
    const here = curve.getPointAt(u); me.setAttribute("cx", mx(here.x / K)); me.setAttribute("cy", mz(here.z / K));
    const f = frameAt(u), ahead = curve.getPointAt(Math.min(1, u + 3.5 / length)), shake = calm ? 0 : (R ? 0.09 : 0.012 * speed / 20);
    look.x += (look.tx - look.x) * Math.min(1, dt * 6); look.y += (look.ty - look.y) * Math.min(1, dt * 6);
    camera.position.copy(f.p).addScaledVector(f.a, (Math.random() - 0.5) * shake).addScaledVector(f.b, (Math.random() - 0.5) * shake);
    const right = f.t.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(), bend = curve.getTangentAt(Math.min(1, u + 5 / length)).sub(f.t); roll += ((calm ? 0 : Math.max(-0.35, Math.min(0.35, bend.dot(right) * 0.5))) - roll) * Math.min(1, dt * 3);
    const fwd = ahead.sub(camera.position).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), -look.x); fwd.y -= look.y; camera.up.set(0, 1, 0).addScaledVector(right, roll).normalize(); camera.lookAt(fwd.add(camera.position));
    const fov = calm ? 80 : 70 + speed * 1.15; camera.fov += (fov - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix();
    seeds.forEach((s, k) => { s.z -= speed * dt * 1.5; if (s.z < 0) s.z += 30; const x = Math.cos(s.a) * s.r, y = Math.sin(s.a) * s.r, len = calm ? 0.1 : speed * 0.07; sp.set([x, y, -s.z - 0.5, x, y, -s.z - 0.5 - len], k * 6); }); sg.attributes.position.needsUpdate = true;
    mates.forEach((m) => { const d = (((m.off + time * speed * (m.v - 1)) % 34) + 34) % 34; m.s.position.copy(at(Math.min(1, (dist + d + 2) / length), m.ang + time * 0.6, m.r)); });
    atoms.forEach((a) => a.m.position.set(a.p.x + Math.sin(time * 17 + a.ph) * 0.11, a.p.y + Math.cos(time * 19 + a.ph) * 0.11, a.p.z));
    wallTex.offset.x = -time * 0.05; sun.scale.setScalar(9 + Math.sin(time * 6) * 0.6 + Math.max(0, u - 0.8) * 60);
    if (ctx) { windF.frequency.value = 260 + speed * 60; gain.gain.value = sound.isOn() ? 0.18 + speed / 55 : 0; hum.frequency.value = 70 + speed * 7 + (R ? Math.random() * 30 : 0); }
    if (u > 0.96) { if (!after) { after = 0.001; photons.forEach((p) => { p.s.visible = true; p.s.position.copy(endF.p); p.s.scale.set(0.8, 0.8, 1); }); sound.play("levelup"); } }
    if (after) { after += dt; speed *= 0.93; photons.forEach((p) => p.s.position.addScaledVector(p.v, dt)); white.style.opacity = Math.min(0.55, Math.max(0, after - 0.3) * 0.4); if (after > 1.4) return finish(); }
    renderer.render(scene, camera); };
  raf = requestAnimationFrame(tick);
  window.__ride = { spans, length, get dist() { return dist / length; }, seek: (u) => { dist = u * length; time = 2; speed = 20; } };
  return close;
}
