/* The player chooses the angle (standards 3q), in any 3D game, without touching its camera code:
   one eye button (or the V key) steps through front, left, right and from above. The view is turned only while
   drawing, about the spot on the ground the game's camera is looking at, and taps still land where you see them. */
export function lookAround(G, renderer, { turn: T = 0.6, modes } = {}) {
  const VIEWS = [[0, 0], [T, 0.06], [-T, 0.06], [0, 0.38]], NAME = { en: ["Front view", "View from the left", "View from the right", "View from above"], es: ["Vista de frente", "Vista desde la izquierda", "Vista desde la derecha", "Vista desde arriba"] };
  /* a game may name its own seats (behind, its eyes...) and move its camera itself: it reads state.i */
  const state = { i: 0 };
  if (modes) { NAME.en = modes.map((m) => m.en); NAME.es = modes.map((m) => m.es); }
  const count = modes ? modes.length : VIEWS.length;
  let i = 0, yaw = 0, lift = 0;
  const b = document.createElement("button"); b.type = "button"; b.className = "pl-view"; b.textContent = "\uD83D\uDC41";
  const label = () => b.setAttribute("aria-label", NAME[G.lang === "es" ? "es" : "en"][i]); label();
  b.style.cssText = "position:absolute;left:8px;top:44%;z-index:11;width:46px;height:46px;border-radius:50%;border:2px solid rgba(255,255,255,.7);background:rgba(8,12,22,.75);color:#fff;font:22px system-ui";
  document.head.insertAdjacentHTML("beforeend", "<style>.pk-stage:has(.pk-screen) .pl-view,.pk-stage:has(.tr) .pl-view,.pk-stage:has(.ws-lesson) .pl-view,.pk-stage:has(.ws-lesson3) .pl-view,.pk-stage:has(.ex-pick) .pl-view,.pk-stage:not(:has(.ws-top)):has(.ws-coach) .pl-view{display:none}</style>");
  const next = () => { i = state.i = (i + 1) % count; label(); G.sfx.play("click"); G.toast(NAME[G.lang === "es" ? "es" : "en"][i], 900); };
  b.onclick = next; addEventListener("keydown", (e) => e.key.toLowerCase() === "v" && next()); G.stage.append(b);
  if (modes) return state;
  const draw = renderer.render.bind(renderer);
  renderer.render = (scene, cam) => {
    yaw += (VIEWS[i][0] - yaw) * 0.12; lift += (VIEWS[i][1] - lift) * 0.12;
    if (!cam.isPerspectiveCamera || (Math.abs(yaw) < 0.002 && Math.abs(lift) < 0.002)) return draw(scene, cam);
    const V = cam.position.constructor, Q = cam.quaternion.constructor, pos = cam.position.clone(), quat = cam.quaternion.clone();
    const fwd = new V(0, 0, -1).applyQuaternion(quat), dist = Math.max(4, Math.min(70, fwd.y < -0.05 ? pos.y / -fwd.y : 18)), pivot = pos.clone().addScaledVector(fwd, dist);
    const turn = new Q().setFromAxisAngle(new V(0, 1, 0), yaw), right = new V(1, 0, 0).applyQuaternion(quat).applyQuaternion(turn), rise = new Q().setFromAxisAngle(right, -lift).multiply(turn);
    cam.position.sub(pivot).applyQuaternion(rise).add(pivot); cam.quaternion.premultiply(rise);
    draw(scene, cam);
    /* put the game's own camera back; the world matrix keeps the turned view, so picking matches the screen */
    cam.position.copy(pos); cam.quaternion.copy(quat);
  };
  return state;
}
