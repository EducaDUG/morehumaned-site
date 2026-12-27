/* A first-time opening that zooms a ring onto the real things in the game, a few big words at a time (standards 3k).
   intro(G, id, canvas, camera, [{ en: [line, small], es: [...], el: "css selector" | at: () => THREE.Vector3, r }], { done }).
   Shown once per device; the "i" button still explains the game at any time. */
import { tour } from "./pl-tour.js?v=2";
export function intro(G, id, canvas, camera, steps, { done } = {}) {
  const key = "pl-intro-" + id; try { if (localStorage.getItem(key)) return false; localStorage.setItem(key, "1"); } catch {}
  const es = G.lang === "es", stage = G.stage, box = () => stage.getBoundingClientRect();
  const where = (s) => () => { const b = box();
    if (s.el) { const el = stage.querySelector(s.el); if (!el) return [b.width / 2, b.height / 2, 60]; const q = el.getBoundingClientRect(); return [q.left - b.left + q.width / 2, q.top - b.top + q.height / 2, s.r || Math.min(110, Math.max(46, q.width / 2 + 8))]; }
    const c = canvas.getBoundingClientRect(), v = s.at().clone().project(camera);
    return [c.left - b.left + (v.x * 0.5 + 0.5) * c.width, c.top - b.top + (-v.y * 0.5 + 0.5) * c.height, s.r || 60]; };
  tour(stage, steps.map((s) => { const t = es ? s.es : s.en; return { line: t[0], small: t[1], at: where(s) }; }), { lang: G.lang, sfx: G.sfx, ok: es ? "¡A jugar!" : "Play!", done });
  return true;
}
