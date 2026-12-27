/* Flat fallback for devices without WebGL. Same interface as view3d.js. */
import { W, H, GW, GH } from "./sim.js?v=1";
import { rgbOf } from "./view3d.js?v=5";

export function createView2D(canvas) {
  const g = canvas.getContext("2d"), soil = document.createElement("canvas"); soil.width = GW; soil.height = GH;
  const sg = soil.getContext("2d"), img = sg.createImageData(GW, GH), css = (c) => `rgb(${c.map((v) => v | 0)})`;
  let sc = 1, cw = 0, ch = 0;
  const dot = (x, y, r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(x * sc, y * sc, r * sc, 0, 7); g.fill(); };
  const circle = (x, y, r, stroke) => { g.strokeStyle = stroke; g.lineWidth = 2; g.beginPath(); g.arc(x * sc, y * sc, r * sc, 0, 7); g.stroke(); };
  return {
    kind: "2d",
    soil(tone) { for (let i = 0; i < GW * GH; i++) { const c = rgbOf(tone[i]); img.data.set([c[0], c[1], c[2], 255], i * 4); } sg.putImageData(img, 0, 0); },
    resize() { const r = canvas.getBoundingClientRect(); cw = r.width; ch = r.height; canvas.width = cw; canvas.height = ch; sc = cw / W; },
    view() { return "island"; }, rotate() {}, tilt() {}, zoom() {}, event() {},
    pick(cx, cy) { const r = canvas.getBoundingClientRect(); return [((cx - r.left) / r.width) * W, ((cy - r.top) / r.height) * H]; },
    project(x, y) { return [x * sc, y * sc]; },
    frame(world, t, dt, { selected, brush }) {
      g.drawImage(soil, 0, 0, cw, ch);
      world.plants.forEach((p) => dot(p.x, p.y, 6, "#4fb552"));
      world.beetles.forEach((b) => { g.save(); g.translate(b.x * sc, b.y * sc); g.rotate(b.a); g.fillStyle = css(rgbOf(b.colour)); g.strokeStyle = "rgba(0,0,0,.5)"; g.beginPath(); g.ellipse(0, 0, 11 * sc, 8 * sc, 0, 0, 7); g.fill(); g.stroke(); g.restore(); });
      world.hawks.forEach((h, i) => { if (h.state === "swoop" && h.target) { dot(h.x, h.y, 24, "rgba(0,0,0,.45)"); circle(h.target.x, h.target.y, 26, "#e5654d"); } else dot(W / 2 + Math.cos(t * 0.6 + i * 1.3) * 300, H / 2 + Math.sin(t * 0.6 + i * 1.3) * 210, 20, "rgba(0,0,0,.3)"); });
      if (brush) circle(brush.x, brush.y, brush.r, "#ffd23f");
      if (selected) circle(selected.x, selected.y, 18, "#ffd23f");
    }
  };
}
