/* The shared 3D lesson (standards 3v): real 3D things, one zoom, one short line, one voice, then the next. No lists.
   story3d(G, { THREE, id, sets: { name: (k) => ({ group, tick(t, age, step, dt) }) }, steps, done, ok, bg })
   step: { set, at: [x,y,z], r, dir: [x,y,z], en: [line, small], es: [line, small] (or line, small), tap(key, api) -> true when finished, ...anything for tick }
   Tappable things carry userData.tap = key. The lesson has its own canvas, so it works over any game. */
const css = document.createElement("style"); css.textContent = `
.tr.st3{position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;cursor:pointer;touch-action:none;overflow:hidden;color:#fff;font-family:system-ui;padding:0}
.st3 canvas{flex:1 1 0;min-height:0;width:100%;display:block}
.st3 .words{flex:0 0 190px;box-sizing:border-box;justify-content:center;padding:6px 12px 10px;text-align:center;pointer-events:none;display:flex;flex-direction:column;align-items:center}
.st3 h2{margin:0;max-width:460px;font:900 clamp(22px,6.6vw,32px)/1.15 system-ui;color:#fff;text-shadow:0 3px 14px #000,0 0 6px #000;animation:st3-up .45s}
.st3 p{margin:6px 0 0;max-width:420px;font:800 16px/1.3 system-ui;color:#ffd23f;text-shadow:0 2px 8px #000,0 0 6px #000;animation:st3-up .65s}
.st3 .bar{display:flex;gap:12px;margin-top:12px;pointer-events:auto;min-height:50px}
.st3 button{min-height:50px;min-width:50px;border-radius:26px;border:0;padding:0 24px;font:900 17px system-ui;background:#ffd23f;color:#141026;cursor:pointer;box-shadow:0 6px 18px #0009}
.st3 button.ghost{background:rgba(10,8,30,.75);border:2px solid #ffffff77;color:#fff;padding:0 15px;font-size:14px}
.st3 .dots{position:absolute;top:10px;left:0;right:0;display:flex;justify-content:center;gap:5px;pointer-events:none}.st3 .dots i{width:8px;height:8px;border-radius:5px;background:#ffffff55}.st3 .dots i.on{width:22px;background:#ffd23f}
@keyframes st3-up{from{transform:translateY(20px);opacity:0}}
@media (prefers-reduced-motion:reduce){.st3 *{animation:none!important}}`;
document.head.append(css);

export function story3d(G, { THREE, id = "", sets, steps, done, ok, bg = 0x101a44 }) {
  const es = G.lang === "es", still = matchMedia("(prefers-reduced-motion: reduce)").matches, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const el = document.createElement("div"); el.className = "tr st3"; el.setAttribute("role", "dialog");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { done?.(); return { close() {}, open: false }; }
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); renderer.outputEncoding = THREE.sRGBEncoding;
  el.append(renderer.domElement); G.stage.append(el);
  /* the words live in their own strip under the picture, so they never cover what you look at or tap (standards 3x) */
  const ui = document.createElement("div"); ui.style.cssText = "flex:none"; el.append(ui); el.style.background = "#" + new THREE.Color(bg).getHexString();
  const view = renderer.domElement;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bg); scene.fog = new THREE.Fog(bg, 40, 120);
  const camera = new THREE.PerspectiveCamera(48, 1, 0.3, 400);
  scene.add(new THREE.HemisphereLight(0xdfeaff, 0x241a3a, 0.85));
  const sun = new THREE.DirectionalLight(0xffffff, 0.85); sun.position.set(-4, 10, 9); scene.add(sun);
  const back = new THREE.DirectionalLight(0x8fb0ff, 0.4); back.position.set(7, -2, -6); scene.add(back);

  /* ---------- small model kit ---------- */
  const lin = (hex) => new THREE.Color(hex).convertSRGBToLinear();
  const mat = (hex, extra = {}) => new THREE.MeshStandardMaterial({ color: lin(hex), roughness: 0.42, metalness: 0.08, ...extra });
  const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, typeof m === "number" ? mat(m) : m); o.position.set(x, y, z); return o; };
  const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  const ball = (r, m, x, y, z) => mesh(new THREE.SphereGeometry(r, 28, 20), m, x, y, z);
  const cyl = (r, h, m, x, y, z, r2 = r) => mesh(new THREE.CylinderGeometry(r, r2, h, 32), m, x, y, z);
  const tube = (pts, r, m) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), 60, r, 14), m);
  const canvas = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
  /* a sign that always faces the player; h = its height in world units */
  const label = (text, h = 0.6, { fg = "#ffd23f", back: b = "rgba(8,6,26,.9)" } = {}) => {
    const probe = document.createElement("canvas").getContext("2d"); probe.font = "900 60px system-ui"; const w = Math.ceil(probe.measureText(text).width) + 48;
    const t = canvas(w, 92, (x) => { x.fillStyle = b; x.beginPath(); x.roundRect ? x.roundRect(2, 2, w - 4, 88, 26) : x.rect(2, 2, w - 4, 88); x.fill(); x.font = "900 60px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = fg; x.fillText(text, w / 2, 49); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false })); s.scale.set((h * w) / 92, h, 1); s.renderOrder = 9; return s; };
  const dot = canvas(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, "#fff"); g.addColorStop(0.35, "rgba(255,255,255,.8)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const glow = (hex, size, opacity = 0.8) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: lin(hex), transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(size); return s; };
  const kit = { THREE, V, lin, mat, mesh, box, ball, cyl, tube, canvas, label, glow, G, es };

  /* drifting specks so the space never looks empty */
  const sp = new Float32Array(900); for (let i = 0; i < 900; i += 3) sp.set([(Math.random() - 0.5) * 60, (Math.random() - 0.5) * 40, -Math.random() * 30 + 6], i);
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const specks = new THREE.Points(sg, new THREE.PointsMaterial({ map: dot, size: 0.16, transparent: true, opacity: 0.55, depthWrite: false })); specks.frustumCulled = false; scene.add(specks);

  const built = {}; let n = 0;
  const setOf = (name) => built[name] || (() => { const s = sets[name](kit); s.y = -n++ * 60; s.group.position.y = s.y; scene.add(s.group); return (built[name] = s); })();

  let i = 0, raf = 0, last = 0, clock = 0, t0 = 0, waiting = false, open = true, cur = null;
  const camAt = V(0, 0, 0), camPos = V(0, 0, 20), wantAt = V(0, 0, 0), wantPos = V(0, 0, 20);
  const words = (s) => (s.en ? (es ? s.es : s.en) : [s.line, s.small]);
  const hush = () => { if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel(); };
  const speak = (text) => { if (!G.sfx.isOn?.() || typeof speechSynthesis === "undefined") return; hush(); const u = new SpeechSynthesisUtterance(text.replace(/\p{Extended_Pictographic}/gu, "")); u.lang = es ? "es-ES" : "en-GB"; u.rate = 0.9; speechSynthesis.speak(u); };

  function aim(snap) {
    const s = steps[i], half = Math.tan((camera.fov * Math.PI) / 360), d = (s.r || 5) / (half * Math.min(1, camera.aspect));
    wantAt.set(...(s.at || [0, 0, 0])); wantAt.y += cur.y; wantPos.set(...(s.dir || [0, 0.2, 1])).normalize().multiplyScalar(d).add(wantAt);
    if (snap) { camAt.copy(wantAt); camPos.copy(wantPos); }
  }
  let line = "", small = "";
  function paint() {
    const end = i === steps.length - 1;
    ui.innerHTML = `<div class="dots">${steps.length > 1 ? steps.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("") : ""}</div><div class="words"><h2>${line}</h2>${small ? `<p>${small}</p>` : ""}<div class="bar"></div></div>`;
    const bar = ui.querySelector(".bar");
    const btn = (label2, cls, fn, aria) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = label2; if (aria) b.setAttribute("aria-label", aria); b.onpointerup = (e) => e.stopPropagation(); b.onclick = (e) => { e.stopPropagation(); fn(); }; bar.append(b); return b; };
    btn("\uD83D\uDD0A", "ghost", () => speak(`${line}. ${small || ""}`), es ? "Escuchar" : "Listen");
    if (!waiting) btn(end ? ok || (es ? "¡A jugar!" : "Play!") : es ? "Sigue \u25B6" : "Next \u25B6", "go", next).focus({ preventScroll: true });
    if (!end) btn(es ? "Saltar" : "Skip", "ghost", finish);
  }
  function say(l, s = "") { line = l; small = s; paint(); speak(`${l}. ${s}`); }
  function step() {
    const s = steps[i], before = cur; cur = setOf(s.set); waiting = !!s.tap; t0 = clock;
    Object.values(built).forEach((b) => (b.group.visible = b === cur));
    s.enter?.(cur, api); aim(before !== cur || still); say(...words(s));
  }
  function next() { if (!open || waiting) return; if (i < steps.length - 1) { i++; G.sfx.play("whoosh"); step(); } else finish(); }
  function finish() { close(); G.sfx.play("click"); done?.(); }
  function hit(key) { const s = steps[i]; if (!waiting || !s.tap) return; if (s.tap(key, api, cur) === true) { waiting = false; paint(); } }

  const ray = new THREE.Raycaster(); let down = null;
  el.onpointerdown = (e) => (down = [e.clientX, e.clientY]);
  el.onpointerup = (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 12) return; down = null;
    if (!waiting) return next();
    const q = renderer.domElement.getBoundingClientRect(); ray.setFromCamera({ x: ((e.clientX - q.left) / q.width) * 2 - 1, y: -((e.clientY - q.top) / q.height) * 2 + 1 }, camera);
    for (const h of ray.intersectObject(cur.group, true)) { let o = h.object; while (o && o.userData.tap === undefined) o = o.parent; if (o && o.visible) return hit(o.userData.tap); }
  };
  const onKey = (e) => { if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") { e.preventDefault(); e.stopPropagation(); if (!e.repeat) next(); } };
  addEventListener("keydown", onKey, true);

  function frame(now) {
    if (!open) return; if (!el.isConnected) return close(); raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - (last || now)) / 1000)); last = now; clock += dt;
    const w = view.clientWidth, h = view.clientHeight; if (w && h && Math.abs(w / h - camera.aspect) > 0.001) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); aim(); }
    cur.tick?.(clock, clock - t0, steps[i], dt);
    const e = still ? 1 : Math.min(1, dt * 2.6); camAt.lerp(wantAt, e); camPos.lerp(wantPos, e); camera.position.copy(camPos);
    if (!still) camera.position.x += Math.sin(clock * 0.45) * camPos.distanceTo(camAt) * 0.014;
    camera.lookAt(camAt); specks.position.set(camAt.x, camAt.y - (still ? 0 : (clock * 0.25) % 5), 0);
    renderer.render(scene, camera);
  }
  function close() { if (!open) return; open = false; cancelAnimationFrame(raf); hush(); removeEventListener("keydown", onKey, true); el.remove(); renderer.dispose(); renderer.forceContextLoss?.(); }
  const api = { id, close, next, hit, say, get i() { return i; }, get open() { return open; }, get waiting() { return waiting; }, get age() { return clock - t0; }, get t() { return clock; } };
  { const w = el.clientWidth || 360, h = (el.clientHeight || 640) - 190; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  step(); raf = requestAnimationFrame(frame); window.__st = api; return api;
}
/* once per device */
export const firstTime = (id) => { const key = "pl-story-" + id; try { if (localStorage.getItem(key)) return false; localStorage.setItem(key, "1"); } catch {} return true; };
