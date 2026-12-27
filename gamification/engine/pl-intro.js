/* A first-time opening that zooms a ring onto the real things in the game, a few big words at a time (standards 3k).
   intro(G, id, canvas, camera, [{ en: [line, small], es: [...], el: "css selector" | at: () => THREE.Vector3, r }], { done }).
   Shown once per device; the "i" button still explains the game at any time. */
import { tour } from "./pl-tour.js?v=2";
export function intro(G, id, canvas, camera, steps, { done } = {}) {
  const key = "pl-intro-" + id; try { if (localStorage.getItem(key)) return false; localStorage.setItem(key, "1"); } catch {}
  const es = G.lang === "es", stage = G.stage, find = (q) => stage.querySelector(q) || G.bar?.querySelector(q);
  /* controls under the stage need the whole screen as the canvas for the ring */
  const full = steps.some((q) => q.el && !stage.querySelector(q.el) && G.bar?.querySelector(q.el)), host = full ? document.body : stage;
  const box = () => (full ? { left: 0, top: 0, width: innerWidth, height: innerHeight } : stage.getBoundingClientRect());
  const where = (s) => () => { const b = box();
    if (s.xy) { const q = stage.getBoundingClientRect(); return [q.left - b.left + q.width * s.xy[0], q.top - b.top + q.height * s.xy[1], s.r || 60]; }
    if (s.el) { const el = find(s.el); if (!el) return [b.width / 2, b.height / 2, 60]; const q = el.getBoundingClientRect(); return [q.left - b.left + q.width / 2, q.top - b.top + q.height / 2, s.r || Math.min(110, Math.max(46, q.width / 2 + 8))]; }
    const c = canvas.getBoundingClientRect(), v = s.at().clone().project(camera);
    return [c.left - b.left + (v.x * 0.5 + 0.5) * c.width, c.top - b.top + (-v.y * 0.5 + 0.5) * c.height, s.r || 60]; };
  if (!document.getElementById("pl-intro-css")) document.head.insertAdjacentHTML("beforeend", `<style id="pl-intro-css">.pk-stage:has(.tr) .ww-coach{visibility:hidden}</style>`);
  tour(host, steps.map((s) => { const t = es ? s.es : s.en; return { line: t[0], small: t[1], at: where(s) }; }), { lang: G.lang, sfx: G.sfx, ok: es ? "¡A jugar!" : "Play!", done });
  return true;
}
