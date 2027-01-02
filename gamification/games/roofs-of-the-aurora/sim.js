/* Roofs of the Aurora: the storm model. Made-up model units for a game, not engineering predictions. */
export const PARTS = ["low", "anchors", "ribs", "joints"];
export const BUDGET = 12;
export const cost = (up) => PARTS.length * 2 + up.length * 2;

/* how each house meets the weather: grip = how much each anchor holds on that rock, span = how wide the roof is */
export const HOUSE = {
  ledge: { wind: 10, grip: 4, span: 0.62, slideMax: 3, bendMax: 7 },
  crossing: { wind: 10, grip: 9, span: 1.35, slideMax: 3, bendMax: 8 },
  shifted: { wind: 12.5, grip: 5.5, span: 1, slideMax: 3, bendMax: 8 },
};
export const LIMIT_SWAY = 5;

/* up = the parts upgraded. Returns sliding, bending and swaying in model centimetres. */
export function storm(house, up) {
  const h = HOUSE[house], has = (p) => up.includes(p);
  const push = h.wind * (has("low") ? 0.72 : 1) * (has("joints") ? 0.8 : 1);
  const slide = Math.max(0, push - h.grip * (has("anchors") ? 2 : 1));
  const bend = (push * h.span) / (has("ribs") ? 1.9 : 1);
  const sway = has("joints") ? h.wind * 0.34 : h.wind * 0.06;
  const r = (v) => Math.round(v * 10) / 10;
  const out = { slide: r(slide), bend: r(bend), sway: r(sway) };
  out.ok = out.slide <= h.slideMax && out.bend <= h.bendMax && out.sway <= LIMIT_SWAY;
  return out;
}
export const pairs = () => PARTS.flatMap((a, i) => PARTS.slice(i + 1).map((b) => [a, b]));

/* the single span: a flat sheet sags under the load, a fold along its length stiffens it */
export const sag = (folds) => [9, 3.2, 1.4, 0.8][Math.max(0, Math.min(3, folds))];
/* the wind tunnel: the same wind on both roofs */
export const tunnel = (wind, ribbed) => Math.round(((wind * wind) / (ribbed ? 32 : 13)) * 10) / 10;
