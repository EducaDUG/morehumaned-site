/* Small 3D helpers for Play Lab games: renderer + lights + resize + loop, mesh shortcuts, HUD, hold buttons and held keys.
   Engineering only. Each game brings its own rules, camera, art and layout. */
import { loadThree } from "./game/assets.js?v=29";

export async function stage3d(G, { sky = 0x8fd3ff, fog = null, fov = 55, ortho = 0, sun = 1.0, amb = 0.75, shadow = 30 } = {}) {
  const THREE = await loadThree();
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true }); }
  catch { G.screen(`<h2>3D</h2><p>${G.lang === "es" ? "Este juego necesita WebGL." : "This game needs WebGL."}</p>`); return null; }
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const el = renderer.domElement; el.style.cssText = "width:100%;height:100%;display:block;touch-action:none"; G.stage.prepend(el);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(sky);
  if (fog) scene.fog = new THREE.Fog(sky, fog[0], fog[1]);
  const camera = ortho ? new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 500) : new THREE.PerspectiveCamera(fov, 1, 0.1, 500);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x556644, amb), dl = new THREE.DirectionalLight(0xfff2d8, sun);
  dl.position.set(12, 24, 10); dl.castShadow = true; dl.shadow.mapSize.set(1024, 1024);
  Object.assign(dl.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, far: 90 });
  scene.add(hemi, dl, dl.target);
  const S = { THREE, renderer, scene, camera, el, sun: dl, hemi, w: 1, h: 1, aspect: 1, span: ortho };
  const resize = () => {
    const r = G.stage.getBoundingClientRect(); S.w = r.width || 1; S.h = r.height || 1; S.aspect = S.w / S.h; renderer.setSize(S.w, S.h, false);
    if (ortho) { const a = S.aspect, half = S.span / 2, hw = a < 1 ? half : half * a, hh = a < 1 ? half / a : half; Object.assign(camera, { left: -hw, right: hw, top: hh, bottom: -hh }); }
    else { camera.aspect = S.aspect; camera.fov = S.aspect < 1 ? Math.min(82, fov / Math.pow(S.aspect, 0.55)) : fov; }
    camera.updateProjectionMatrix();
  };
  S.resize = resize; new ResizeObserver(resize).observe(G.stage); resize();
  /* one loop for the whole game: update(dt) only while a level is running, render always */
  S.run = (update) => { let last = performance.now(); const f = (n) => { const dt = Math.max(0, Math.min(0.05, (n - last) / 1000)); last = n; update(dt, n / 1000); renderer.render(scene, camera); requestAnimationFrame(f); }; requestAnimationFrame(f); };

  const mats = new Map();
  S.mat = (color, o = {}) => { const k = color + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o })); return mats.get(k); };
  const geos = new Map(), geo = (k, make) => { if (!geos.has(k)) geos.set(k, make()); return geos.get(k); };
  const put = (m, x, y, z, parent) => { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; (parent || scene).add(m); return m; };
  S.box = (w, h, d, c, x = 0, y = 0, z = 0, p, o) => put(new THREE.Mesh(geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), S.mat(c, o)), x, y, z, p);
  S.ball = (r, c, x = 0, y = 0, z = 0, p, o) => put(new THREE.Mesh(geo(`s${r}`, () => new THREE.SphereGeometry(r, 18, 14)), S.mat(c, o)), x, y, z, p);
  S.cyl = (r1, r2, h, c, x = 0, y = 0, z = 0, p, o, seg = 14) => put(new THREE.Mesh(geo(`c${r1},${r2},${h},${seg}`, () => new THREE.CylinderGeometry(r1, r2, h, seg)), S.mat(c, o)), x, y, z, p);
  S.cone = (r, h, c, x = 0, y = 0, z = 0, p, seg = 10) => put(new THREE.Mesh(geo(`k${r},${h},${seg}`, () => new THREE.ConeGeometry(r, h, seg)), S.mat(c)), x, y, z, p);
  S.group = (x = 0, y = 0, z = 0, p) => { const g = new THREE.Group(); g.position.set(x, y, z); (p || scene).add(g); return g; };
  S.label = (text, { color = "#fff", bg = "rgba(10,16,22,.85)", h = 1 } = {}) => {
    const c = document.createElement("canvas"), x = c.getContext("2d"), font = "800 56px system-ui"; x.font = font; const w = Math.ceil(x.measureText(text).width) + 40; c.width = w; c.height = 84;
    x.font = font; x.fillStyle = bg; x.fillRect(0, 0, w, 84); x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, w / 2, 45);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true })); sp.scale.set((h * w) / 84, h, 1); sp.renderOrder = 10; return sp;
  };
  return S;
}

/* HUD chips across the top, optional one-line tip under them */
export function hud(G) {
  const box = G.el("", "pk-hud"), tip = G.el("", "pl-tip"); G.stage.append(box, tip);
  tip.style.cssText = "position:absolute;left:10px;right:10px;bottom:10px;text-align:center;font:700 13px system-ui;color:#fff;text-shadow:0 1px 3px #000;pointer-events:none;z-index:5";
  let lastH = "", lastT = "";
  return { show(on) { box.hidden = tip.hidden = !on; }, set(...chips) { const h = chips.filter(Boolean).map((c) => `<span>${c}</span>`).join(""); if (h !== lastH) box.innerHTML = lastH = h; }, tip(t = "") { if (t !== lastT) tip.textContent = lastT = t; } };
}

/* Big thumb buttons in the bottom bar. items: [{ id, label, aria, hold, tap, alt }] . Returns { held, els, show } */
export function buttons(G, items) {
  const held = {}, els = {}; G.bar.innerHTML = "";
  for (const it of items) {
    const b = document.createElement("button"); b.type = "button"; b.className = "pk-btn" + (it.alt ? " alt" : ""); b.textContent = it.label; if (it.aria) b.setAttribute("aria-label", it.aria);
    b.style.cssText = "min-width:64px;min-height:56px;touch-action:none;user-select:none;-webkit-user-select:none";
    if (it.hold) {
      const on = (e) => { e.preventDefault(); held[it.id] = true; }, off = () => (held[it.id] = false);
      b.addEventListener("pointerdown", on); ["pointerup", "pointercancel", "pointerleave"].forEach((n) => b.addEventListener(n, off));
      b.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") on(e); }); b.addEventListener("keyup", off); b.addEventListener("contextmenu", (e) => e.preventDefault());
    }
    if (it.tap) b.addEventListener("click", () => it.tap());
    G.bar.append(b); els[it.id] = b;
  }
  return { held, els, show(on) { G.bar.hidden = !on; } };
}

export function keys(map = {}) {
  const down = {};
  addEventListener("keydown", (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (/^Arrow| /.test(k) && !e.target.closest?.("button")) e.preventDefault(); if (!e.repeat && map[k] && !(k === " " && e.target.closest?.("button"))) map[k](); down[k] = true; });
  addEventListener("keyup", (e) => (down[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false));
  addEventListener("blur", () => Object.keys(down).forEach((k) => (down[k] = false)));
  return down;
}
