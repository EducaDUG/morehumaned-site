/* One full-colour badge logo per game (same system as Discovery Lab's engine/logos.js).
   Key = the game's folder/id. Entry = [shape, colour1, colour2, art]. Art is drawn on a 200x200 canvas.
   RULES (CLAUDE.md section 6): every new game gets its own different badge; it must show what the player DOES
   (drive, dive, fly, collect), be layered and shaded, vary in shape and palette from its neighbours, and never be
   a single-colour line icon. Run `node tools/check-logos.mjs` and look at a rendered picture before publishing. */
const W = "#fff", K = "#1F2547", Y = "#FFD54A", O = "#FF8A3D", R = "#E5484D", P = "#FF9BC2", V = "#8B5CF6",
  B = "#38BDF8", U = "#1D4ED8", G = "#6BD66A", F = "#2F8F3E", N = "#8A5232", T = "#E9B872", S = "#C9D0EC",
  C = "#22D3EE", M = "#7DE0B0", Z = "#10233F", H = "#94A3B8";

const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const o = (x, y, r, f, w = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${f}" stroke-width="${w}"/>`;
const e = (x, y, rx, ry, f, a = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${a} ${x} ${y})"/>`;
const r = (x, y, w, h, f, q = 6, a = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" transform="rotate(${a} ${x + w / 2} ${y + h / 2})"/>`;
const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
const s = (d, f, w = 7) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const bolt = (x, y, k = 1, f = "#FFF36B", l = K) => `<path transform="translate(${x} ${y}) scale(${k})" d="M8-44L-24 8H-3L-10 44L26-12H4L14-44Z" fill="${f}" stroke="${l}" stroke-width="5" stroke-linejoin="round"/>`;
const sparkle = (x, y, k, f = W) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-10Q1-1 10 0Q1 1 0 10Q-1 1-10 0Q-1-1 0-10Z" fill="${f}"/>`;
const waves = (y, a, b) => p(`M0 ${y}q25-20 50 0t50 0 50 0 50 0V200H0Z`, a) + p(`M0 ${y + 22}q25-18 50 0t50 0 50 0 50 0V200H0Z`, b);
const hill = (y, a) => p(`M0 ${y}Q100 ${y - 40} 200 ${y}V200H0Z`, a);
const cloud = (x, y, k, f = W) => `<g transform="translate(${x} ${y}) scale(${k})">${c(-18, 4, 14, f)}${c(0, -6, 18, f)}${c(20, 4, 14, f)}${r(-30, 4, 62, 14, f, 7)}</g>`;
const wheel = (x, y, rr) => c(x, y, rr, K) + c(x, y, rr * 0.55, S) + c(x, y, rr * 0.18, K);

export const LOGOS = {
  /* Fuel Run: a red car on a road at dusk with a fuel drop above it */
  "fuel-run": ["squircle", "#FF9A5A", "#E5484D",
    c(150, 50, 22, Y) + c(150, 50, 15, "#FFF3B0") + hill(150, "#2F8F3E") + r(0, 138, 200, 62, "#2A2F45", 0) +
    r(10, 166, 30, 6, W, 3) + r(70, 166, 30, 6, W, 3) + r(130, 166, 30, 6, W, 3) +
    p("M38 140q8-26 34-28h42q22 2 34 28Z", R) + r(30, 130, 140, 26, "#FF5F63", 10) + p("M64 128l10-18h30l8 18Z", "#BFE9FF") +
    r(40, 138, 120, 5, "#B9323A", 2) + wheel(66, 160, 15) + wheel(138, 160, 15) + c(164, 140, 5, "#FFF36B") +
    `<g transform="translate(60 52)"><path d="M0-30Q22-2 22 12a22 22 0 0 1-44 0Q-22-2 0-30Z" fill="${Y}" stroke="${K}" stroke-width="5"/>` + bolt(0, 4, 0.36, "#fff", K) + "</g>" +
    sparkle(104, 40, 1.1) + sparkle(172, 92, 0.9)],

  /* Whale Song: a blue whale breaching with a spout and music notes */
  "whale-song": ["circle", "#38BDF8", "#1D4ED8",
    c(48, 44, 3, W) + c(160, 36, 2.5, W) + c(176, 70, 2, W) +
    s("M100 58Q100 34 82 26M100 58Q100 34 120 24", "#BFEFFF", 6) +
    p("M30 128Q34 80 96 78Q150 78 168 122Q150 138 96 140Q56 142 30 128Z", "#2B6BE0") +
    p("M30 128Q34 100 70 92Q56 120 76 138Q50 140 30 128Z", "#1E4FB8") +
    p("M150 112Q176 84 186 78Q186 100 172 124Z", "#2B6BE0") + p("M96 140Q108 160 124 156Q116 142 108 140Z", "#1E4FB8") +
    p("M40 126Q96 152 160 124Q96 142 40 126Z", "#CFE9FF") + c(62, 106, 5, K) + c(63.5, 104.5, 1.8, W) +
    s("M36 124Q52 128 66 122", "#0E2F78", 3) + waves(150, "#1B7BD8", "#164EA8") + sparkle(168, 52, 1.2) + sparkle(30, 70, 0.9)],

  /* Sky Courier: a small plane over clouds carrying a parcel */
  "sky-courier": ["hex", "#7DD3FC", "#6366F1",
    cloud(52, 150, 1.3) + cloud(158, 160, 1.1, "#EAF4FF") + cloud(150, 52, 0.7, "#F6FBFF") +
    `<g transform="rotate(-14 100 96)">` + p("M30 96Q36 80 100 80Q150 80 172 96Q150 112 100 112Q40 112 30 96Z", W) +
    p("M30 96L18 70L40 74L58 90Z", R) + p("M96 98L132 130L112 134L82 104Z", "#D7DDF5") + p("M92 90L118 58L136 62L116 92Z", S) +
    e(138, 94, 14, 10, "#7BC4FF") + o(100, 96, 0.01, W, 0) + r(168, 90, 6, 14, Y, 3) + `</g>` +
    r(80, 124, 34, 28, T, 5) + r(94, 124, 6, 28, R, 2) + r(80, 134, 34, 5, R, 2) + s("M86 124L90 106M108 124L104 106", K, 3) +
    sparkle(40, 40, 1.1) + sparkle(176, 120, 0.8)],

  /* Trail Rider: a motorbike jumping a hill at sunset */
  "trail-rider": ["shield", "#FFB84D", "#F43F5E",
    c(60, 52, 24, "#FFE08A") + c(60, 52, 16, "#FFF6CC") + hill(150, "#7C4A2D") + hill(172, "#5B3320") + p("M0 168L200 150V200H0Z", "#3E2316") +
    wheel(60, 138, 20) + wheel(142, 126, 20) +
    p("M60 138L86 108H114L142 126L124 128L106 118L84 130Z", "#2A2F45") + p("M84 100H118L126 114H80Z", O) + r(96, 90, 28, 12, "#FFD54A", 5) +
    s("M132 112L146 100M146 100L158 98", K, 6) + c(112, 80, 10, "#F5C9A0") + p("M100 70Q112 60 124 72L122 80H102Z", R) + r(104, 86, 16, 22, V, 5, -8) +
    sparkle(156, 56, 1.1) + sparkle(30, 100, 0.8)],

  /* Volt Courier: an electric bike with a lightning bolt and battery */
  "volt-courier": ["diamond", "#34D399", "#0EA5E9",
    r(0, 150, 200, 50, "#1E3A5F", 0) + r(14, 172, 28, 5, W, 2) + r(84, 172, 28, 5, W, 2) + r(154, 172, 28, 5, W, 2) +
    o(56, 140, 24, K, 8) + o(144, 140, 24, K, 8) + o(56, 140, 24, "#BFF7E6", 3) + o(144, 140, 24, "#BFF7E6", 3) +
    s("M56 140L88 96L124 96L144 140M88 96L100 140H56M124 96L112 74H96", "#F8FAFC", 7) + r(86, 108, 28, 18, Y, 5) + bolt(100, 117, 0.26, K, K) +
    r(92, 70, 30, 8, K, 4) + s("M112 74L124 62", K, 6) +
    r(30, 36, 60, 28, "#0B2A3F", 8) + r(34, 40, 36, 20, "#34D399", 5) + r(90, 44, 6, 12, "#0B2A3F", 3) + bolt(150, 54, 0.9) +
    sparkle(32, 100, 1) + sparkle(172, 96, 0.8)],

  /* Selection Pressure: a half-dark, half-light ground; a dark beetle hides on the dark side, a pale one is spotted by a hawk's shadow */
  "selection-pressure": ["squircle", "#5B4636", "#D9BC8E",
    p("M0 0H100V200H0Z", "#2B1F1A") + p("M100 0H200V200H100Z", "#E2C79B") + c(28, 40, 3, "#4A3A31") + c(60, 150, 4, "#4A3A31") + c(150, 52, 3, "#F2DDB8") + c(170, 150, 4, "#F2DDB8") +
    p("M96 86C120 50 168 44 196 58C170 66 150 86 132 120C126 100 110 92 96 86Z", "rgba(20,14,10,.55)") +
    `<g transform="translate(52 112) rotate(-20)">` + e(2, 4, 30, 20, "rgba(0,0,0,.3)") + e(0, 0, 28, 19, "#3B2A22") + e(-6, -6, 14, 7, "#5A4338") + s("M-22 0H18", "#1B1210", 3) + e(30, 0, 10, 9, "#2A1D17") + s("M36-4L48-12M36 4L48 12", "#1B1210", 4) + `</g>` +
    `<g transform="translate(150 118) rotate(30)">` + e(2, 4, 24, 16, "rgba(0,0,0,.25)") + e(0, 0, 23, 16, "#E9D2A6") + e(-5, -5, 11, 6, "#FFF3D6") + s("M-18 0H14", "#B89B6B", 3) + e(25, 0, 8, 7.5, "#B89B6B") + `</g>` +
    o(150, 118, 34, R, 5) + o(150, 118, 22, "#FF9B8A", 3) + sparkle(36, 36, 1.2) + sparkle(168, 170, 0.9),
  ],
  /* Gather Grove: a woven basket full of apples and leaves in a forest */
  "gather-grove": ["circle", "#86EFAC", "#15803D",
    p("M0 120Q30 60 60 120Z", "#166534") + p("M120 130Q160 50 200 130Z", "#14532D") + p("M60 130Q96 70 132 130Z", "#1D7A3E") +
    c(40, 40, 4, "#FFF36B") + c(166, 34, 3, "#FFF36B") +
    `<g transform="translate(100 80)">` + c(-26, 4, 17, R) + c(4, -2, 19, "#FF6B6B") + c(32, 6, 16, Y) + c(-6, 16, 16, "#F43F5E") +
    s("M4-20Q6-32 14-34", N, 5) + p("M14-34q14-4 18 6q-12 6-18-6Z", G) + `</g>` +
    p("M44 124H156L142 176Q100 190 58 176Z", T) + p("M44 124H156L152 140H48Z", "#C98F4A") +
    s("M52 150Q100 162 148 150M56 164Q100 176 144 164", "#A87232", 4) + s("M70 130L76 180M100 132V184M130 130L124 180", "#A87232", 4) +
    sparkle(30, 90, 1) + sparkle(172, 100, 0.9)]
};

const CLIP = {
  circle: `<circle cx="100" cy="100" r="96"/>`,
  squircle: `<rect x="6" y="6" width="188" height="188" rx="52"/>`,
  hex: `<path d="M100 4L184 52V148L100 196L16 148V52Z" stroke-linejoin="round"/>`,
  shield: `<path d="M100 4L184 30V100Q184 160 100 196Q16 160 16 100V30Z"/>`,
  diamond: `<path d="M100 4Q112 4 120 12L188 80Q196 88 196 100Q196 112 188 120L120 188Q112 196 100 196Q88 196 80 188L12 120Q4 112 4 100Q4 88 12 80L80 12Q88 4 100 4Z"/>`
};

let uid = 0;
/** Returns an <svg> string for a game's badge. size in px. */
export function logoSVG(key, size = 96, label = "") {
  const d = LOGOS[key];
  if (!d) return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="${label}"><rect x="6" y="6" width="188" height="188" rx="52" fill="#C9D2C0"/></svg>`;
  const [shape, a, b, art] = d, id = `pl${++uid}`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="${label || key}"><defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><clipPath id="${id}c">${CLIP[shape]}</clipPath></defs><g clip-path="url(#${id}c)"><rect width="200" height="200" fill="url(#${id}g)"/>${art}</g><g fill="none" stroke="${K}" stroke-opacity=".28" stroke-width="4">${CLIP[shape].replace("<", "<").replace("/>", "/>")}</g></svg>`;
}
