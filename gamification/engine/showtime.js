/* Every success is a show: after a win in a 3D game the lights swell, fireworks burst and the camera flies all the way round,
   then the score card appears. Works with any game that renders a three.js scene: nothing to add in the game.
   Games with their own finale, or whose world is a closed tunnel or house, are listed in SKIP. */
import { loadThree } from "./game/assets.js?v=29";

const SKIP = new Set(["wire-works", "tiny-electron", "cell-squad", "heart-racer", "resonance-run", "packet-post", "blackout-house", "foldwater"]);
let T = null, last = null, show = null, ours = false;

export function watch(id) {
  if (SKIP.has(id)) return;
  loadThree().then((THREE) => {
    T = THREE;
    THREE.Scene.prototype.onBeforeRender = function (renderer, scene, camera, target) {
      if (target || !camera.isPerspectiveCamera || (camera.parent && camera.parent !== scene)) return;
      last = { renderer, scene, camera, at: ours && last ? last.at : performance.now() };
      if (show && show.scene === scene) step(camera);
    };
  }).catch(() => {});
}

export function cancel() {
  if (!show) return; const s = show; show = null; clearTimeout(s.guard); s.ui.remove(); s.hidden.forEach(([n, v]) => (n.style.visibility = v));
  s.camera.position.copy(s.pos); s.camera.quaternion.copy(s.quat); s.camera.updateMatrixWorld();
  s.lights.forEach(([l, v]) => (l.intensity = v)); s.scene.remove(s.fw); s.fw.children.forEach((p) => { p.geometry.dispose(); p.material.dispose(); });
}

export function play(G, done) {
  if (!T || !last || performance.now() - last.at > 600 || matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  cancel(); const { scene, camera } = last;
  /* what is the camera looking at? the first solid thing in the middle of the screen */
  camera.updateMatrixWorld(); const ray = new T.Raycaster(); ray.setFromCamera({ x: 0, y: -0.1 }, camera);
  let d = 16; try { const hit = ray.intersectObjects(scene.children, true).find((h) => h.object.isMesh && h.distance > 3 && h.distance < 140); if (hit) d = hit.distance; } catch {}
  const dir = new T.Vector3(); camera.getWorldDirection(dir); const focus = camera.position.clone().addScaledVector(dir, d), off = camera.position.clone().sub(focus);
  const lights = []; scene.traverse((o) => o.isLight && lights.push([o, o.intensity]));
  const fw = new T.Group(); scene.add(fw); const r = Math.max(4, Math.hypot(off.x, off.z)), cols = [0xffd23f, 0x5ef2ff, 0xff6ab0, 0x8dff7a, 0xc79bff];
  for (let k = 0; k < 9; k++) { const n = 90, dirs = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, e = Math.acos(Math.random() * 2 - 1), v = 0.55 + Math.random() * 0.45; dirs.set([Math.sin(e) * Math.cos(a) * v, Math.cos(e) * v, Math.sin(e) * Math.sin(a) * v], i * 3); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3)); const p = new T.Points(g, new T.PointsMaterial({ color: cols[k % 5], size: r * 0.028, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
    p.frustumCulled = false; p.position.set(focus.x + (Math.random() - 0.5) * r * 1.4, focus.y + r * (0.2 + Math.random() * 0.55), focus.z + (Math.random() - 0.5) * r * 1.4); p.userData = { dirs, t0: 0.3 + k * 0.55 }; fw.add(p); }
  const es = G.lang === "es", ui = G.el(`<b>${es ? "¡Muy bien!" : "Well done!"}</b><button type="button" class="pk-btn alt">${es ? "Continuar" : "Continue"}</button>`, "pk-show");
  ui.style.cssText = "position:absolute;inset:0;z-index:30;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:18px 12px;background:radial-gradient(transparent 60%,rgba(2,8,20,.55))";
  ui.firstChild.style.cssText = "font:900 34px system-ui;color:#fff;text-shadow:0 0 18px #ffd23f,0 3px 8px #000";
  const hidden = [...G.stage.children].filter((n) => n !== last.renderer.domElement && !n.contains(last.renderer.domElement)).map((n) => [n, n.style.visibility]); hidden.forEach(([n]) => (n.style.visibility = "hidden"));
  G.stage.append(ui);
  const end = () => { if (!show) return; cancel(); done(); };
  ui.querySelector("button").onclick = end;
  show = { hidden, scene, camera, focus, off, r, lights, fw, ui, end, pos: camera.position.clone(), quat: camera.quaternion.clone(), t0: performance.now(), guard: setTimeout(end, 7500) };
  /* some games stop drawing when a level ends: keep the picture moving for them */
  const me = show, draw = () => { if (show !== me) return; if (performance.now() - last.at > 80) { ours = true; me.renderer.render(scene, camera); ours = false; } requestAnimationFrame(draw); };
  me.renderer = last.renderer; requestAnimationFrame(draw);
  return true;
}

function step(camera) {
  const s = show, t = (performance.now() - s.t0) / 1000, k = Math.min(1, t / 6.2), e = k * k * (3 - 2 * k), a0 = Math.atan2(s.off.x, s.off.z), a = a0 + e * Math.PI * 2, swell = Math.sin(e * Math.PI), rad = s.r * (1 + swell * 0.3);
  camera.position.set(s.focus.x + Math.sin(a) * rad, s.focus.y + s.off.y + swell * s.r * 0.45, s.focus.z + Math.cos(a) * rad); camera.lookAt(s.focus); camera.updateMatrixWorld();
  const glow = t < 1.1 ? 0.3 + t * 0.95 : 1.35 - Math.max(0, k - 0.7); s.lights.forEach(([l, v]) => (l.intensity = v * glow));
  s.fw.children.forEach((p) => { const u = t - p.userData.t0, arr = p.geometry.attributes.position.array, d = p.userData.dirs, grow = s.r * 0.32 * (1 - Math.exp(-Math.max(0, u) * 3)); for (let i = 0; i < arr.length; i += 3) { arr[i] = d[i] * grow; arr[i + 1] = d[i + 1] * grow - s.r * 0.05 * Math.max(0, u) ** 2; arr[i + 2] = d[i + 2] * grow; } p.geometry.attributes.position.needsUpdate = true; p.material.opacity = u < 0 ? 0 : Math.max(0, 1 - u / 1.7); });
  if (t > 6.4) setTimeout(s.end, 0);
}
