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

  /* Outback Pizza Express: a pizza with a slice lifted out, over red outback dunes */
  "outback-pizza": ["hex", "#FFB347", "#E5484D",
    c(150, 54, 22, "#FFE08A") + p("M0 150Q50 120 100 140T200 130V200H0Z", "#C2562B") + p("M0 172Q60 150 120 168T200 160V200H0Z", "#8F3A1C") +
    c(100, 104, 46, "#E0A458") + c(100, 104, 39, "#E5484D") + c(100, 104, 33, "#FFD54A") +
    c(84, 92, 7, "#B3261E") + c(112, 88, 7, "#B3261E") + c(96, 118, 7, "#B3261E") + c(120, 112, 6, "#B3261E") +
    p("M100 104L146 104A46 46 0 0 0 133 71Z", "#8F3A1C") + p("M104 100L158 100A54 54 0 0 0 142 62Z", "#FFD54A") + sparkle(40, 50, 1) + sparkle(168, 120, 0.7)],

  /* Nature Positive: a village roof and a great tree sharing one valley */
  "golazo-cup": ["circle", "#4C7BFF", "#0B1F4D",
    p("M0 138H200V200H0Z", "#2F8F3A") + p("M38 138V66H162V138H152V76H48V138Z", "#FFFFFF") + p("M70 138Q60 60 148 88", "none").replace("fill=\"none\"", "fill=\"none\" stroke=\"#FFD23F\" stroke-width=\"8\" stroke-dasharray=\"2 13\" stroke-linecap=\"round\"") +
    c(78, 144, 30, "#FFFFFF") + p("M78 128L92 139L87 155H69L64 139Z", "#14182A") + c(148, 88, 9, "#FF3D68") + sparkle(40, 46, 1) + sparkle(166, 50, 0.8)],
  "tren-de-las-letras": ["circle", "#6a5ae8", "#141838",
    c(152, 48, 18, "#FFF2C0") + p("M0 150L200 132V200H0Z", "#2e3a5a") + r(46, 96, 108, 58, "#B3263A", 26) + r(112, 66, 46, 60, "#B3263A", 8) + r(106, 58, 58, 12, "#23232E", 4) + r(62, 66, 20, 34, "#23232E", 4) + r(122, 80, 26, 24, "#FFDF8A", 4) + c(62, 160, 18, "#E8B84A") + c(108, 160, 18, "#E8B84A") + c(146, 156, 24, "#E8B84A") + c(54, 122, 12, "#FFF2B0") + sparkle(34, 52, 1) + sparkle(96, 36, 0.7)],
  "gran-mural": ["squircle", "#FFC24A", "#D8432F",
    r(26, 36, 148, 118, "#FBF3E0", 12) + p("M26 154H174", "#8A4A34") + c(72, 80, 26, "#FFC81E") + p("M118 96C92 56 156 50 150 94C186 92 170 140 132 116C118 150 82 120 118 96Z", "#8A3FC8") + c(68, 126, 14, "#2468E8") + r(116, 140, 26, 46, "#8A929C", 6) + r(122, 128, 14, 14, "#E03038", 3) + c(104, 126, 6, "#25A852") + c(94, 140, 4, "#FF5FA8") + sparkle(46, 46, 0.9) + sparkle(160, 50, 0.7)],
  "las-trajineras": ["circle", "#46B8C8", "#0E4C50",
    c(150, 46, 18, "#FFE08A") + p("M0 140Q50 126 100 140T200 138V200H0Z", "#14605C") + p("M22 130H178L160 162H40Z", "#E0342C") + r(34, 122, 132, 10, "#FFD23F", 4) + r(84, 74, 32, 50, "#E8447A", 12) + c(100, 60, 19, "#E0A878") + p("M80 58Q82 34 100 38Q120 34 120 60Q104 46 80 58Z", "#1C100A") + c(93, 62, 3, "#1A1014") + c(108, 62, 3, "#1A1014") + p("M84 84L60 56L70 50L92 76Z", "#E8447A") + c(40, 116, 9, "#FFA018") + c(160, 112, 11, "#FFC81E") + c(48, 176, 8, "#FF5A7A") + sparkle(46, 48, 0.9)],
  "la-ciclovia": ["circle", "#1A7AB0", "#A8E0F8",
    p("M0 200L70 80L108 130L140 96L200 200Z", "#2F8A5A") + p("M76 200L94 112H106L124 200Z", "#4A5060") + c(62, 148, 30, "none") + p("M62 118A30 30 0 1 0 62.1 118ZM62 126A22 22 0 1 1 61.9 126Z", "#1C1C24") + p("M142 118A30 30 0 1 0 142.1 118ZM142 126A22 22 0 1 1 141.9 126Z", "#1C1C24") + p("M62 148L90 108H130L142 148H134L124 116H96L70 152Z", "#E0304A") + r(86, 66, 26, 42, "#2A7AE0", 10) + r(68, 68, 20, 32, "#FFD23F", 6) + c(104, 52, 17, "#E0A878") + p("M86 48Q90 28 108 30Q124 34 122 50Z", "#E0304A") + sparkle(164, 44, 1)],
  "la-feria": ["circle", "#2A0C48", "#FF9A5A",
    c(100, 100, 62, "none") + p("M100 34A66 66 0 1 0 100.1 34ZM100 46A54 54 0 1 1 99.9 46Z", "#F4F0FF") + r(96, 40, 8, 120, "#D8D0E8", 3) + r(40, 96, 120, 8, "#D8D0E8", 3) + c(100, 38, 13, "#FF4A3A") + c(162, 100, 13, "#FFD23F") + c(100, 162, 13, "#3AD0C0") + c(38, 100, 13, "#FF7AB8") + p("M100 132C58 104 70 66 100 86C130 66 142 104 100 132Z", "#FF2A6A") + sparkle(164, 46, 1)],
  "el-tablao": ["circle", "#5A1A5A", "#FF7A5A",
    p("M30 176V96Q100 30 170 96V176Z", "#B0523A") + p("M54 176V104Q100 62 146 104V176Z", "#24102A") + p("M100 100L142 178H58Z", "#D8222E") + r(88, 82, 24, 34, "#D8222E", 8) + c(100, 68, 17, "#E0A878") + p("M82 66Q84 44 100 46Q118 44 118 66Q100 54 82 66Z", "#140C10") + c(116, 54, 7, "#FF3A5A") + p("M90 90L56 62L62 54L96 82Z", "#E0A878") + p("M110 90L144 62L138 54L104 82Z", "#E0A878") + p("M62 166H138L142 178H58Z", "#FFF0E0") + c(40, 150, 9, "#E0143C") + c(164, 146, 9, "#E0143C") + sparkle(46, 52, 1)],
  "la-torre-del-reloj": ["squircle", "#7AC8FF", "#2A1A5E",
    r(52, 56, 96, 126, "#F2C986", 4) + p("M60 58Q100 8 140 58Z", "#C8423A") + c(100, 22, 7, "#FFD860") + r(46, 52, 108, 10, "#FFF0D2", 3) + c(100, 104, 38, "#D8A840") + c(100, 104, 32, "#FFF8E4") + p("M96 104L97 76H103L104 104Z", "#C83A50") + p("M100 100L122 116L118 121L97 107Z", "#2A1C4A") + c(100, 104, 5, "#D8A840") + p("M84 182V160Q100 142 116 160V182Z", "#5A2E1A") + c(34, 150, 18, "#3AA04A") + c(166, 150, 18, "#3AA04A") + sparkle(38, 52, 1)],
  "el-faro": ["circle", "#3A2A8C", "#FFD25A",
    c(52, 46, 18, "#FFF4D0") + p("M0 142Q50 128 100 142T200 140V200H0Z", "#14408A") + r(26, 108, 148, 36, "#C9A26A", 4) + p("M126 108L132 44H150L156 108Z", "#F4E4C8") + r(128, 32, 26, 14, "#FFE060", 3) + p("M124 32L141 16L158 32Z", "#C03030") + p("M126 38L40 20V62Z", "#FFE6A0") + p("M48 156H140L122 180H68Z", "#1F6AC0") + p("M94 154V94L132 146Z", "#FFF0D8") + c(44, 116, 12, "#FF8A30") + c(170, 162, 14, "#FFC820") + c(30, 178, 9, "#FF8A30") + sparkle(96, 40, 0.9)],
  "plaza-mayor": ["squircle", "#FFD98A", "#B8642A",
    c(160, 44, 20, "#FFF2C0") + r(22, 70, 156, 100, "#E3AD63", 4) + r(72, 42, 56, 34, "#E3AD63", 4) + c(100, 60, 14, "#FFF6DC") + p("M34 170V128Q52 100 70 128V170Z M82 170V128Q100 100 118 128V170Z M130 170V128Q148 100 166 128V170Z", "#6A4426") + r(22, 92, 156, 8, "#F2CC88", 2) + c(100, 136, 13, "#F0C29A") + r(86, 148, 28, 30, "#D42A3A", 10) + sparkle(36, 44, 0.9)],
  "reef-that-sings": ["circle", "#1B6F8C", "#FFD25A",
    p("M0 118Q50 96 100 118T200 118V200H0Z", "#0C4660") + p("M20 74Q70 66 100 40Q130 66 180 74Q140 82 118 108Q100 94 82 108Q60 82 20 74Z", "#14283F") + c(100, 66, 9, "#DFE9F2") + p("M62 150H138L126 172H74Z", "#17A3A0") + p("M98 116V148H74Z", "#FFF4D8") + c(34, 160, 9, "#FF6F61") + c(166, 156, 11, "#B565D9") + c(150, 176, 7, "#FFB347")],
  "roofs-of-the-aurora": ["circle", "#14244A", "#5EF2C0",
    p("M0 62Q50 20 100 48T200 40V70Q150 60 100 78T0 92Z", "#3FE0A0") + p("M0 150Q50 132 100 150T200 146V200H0Z", "#1C4A6A") + p("M46 128H154V164H46Z", "#7A4A34") + p("M30 130Q100 52 170 130Z", "#F2D9C4") + p("M100 70L62 128M100 70V128M100 70L138 128", "#C8A08A") + p("M62 142H82V160H62ZM118 142H138V160H118Z", "#FFC46A") + c(100, 74, 20, "#A85A30") + c(84, 58, 7, "#7A3C20") + c(116, 58, 7, "#7A3C20") + c(100, 82, 10, "#F0D0A8") + c(92, 70, 3, "#140A06") + c(108, 70, 3, "#140A06") + sparkle(164, 96, 10)],
  "foldwater": ["circle", "#2A2270", "#5EF2FF",
    p("M0 150Q50 136 100 150T200 148V200H0Z", "#14205A") + p("M34 112L78 78L150 84L176 112L148 138L62 138Z", "#17B8C4") + p("M78 78L150 84L108 104Z", "#6FF0F0") + p("M34 112L62 138L108 104Z", "#0E8796") + p("M92 80L96 52L126 52L130 82Z", "#17B8C4") + p("M108 52L108 34L128 34L128 42L116 42L116 52Z", "#F3C94A") + p("M34 112L14 88L18 136Z", "#FF6AB0") + c(132, 110, 12, "#FFF3B0") + c(100, 114, 12, "#FFF3B0") + p("M30 60L54 44L50 56L66 60L50 66Z", "#FF6AB0") + p("M150 40L176 28L170 40L186 46L168 50Z", "#C79BFF") + sparkle(44, 162, 10)],
  "dune-tram": ["circle", "#C8552E", "#FFD25A",
    c(152, 46, 20, "#FFE08A") + p("M0 146L22 70L48 88L62 146ZM138 146L156 92L178 78L200 146Z", "#7A2A1C") + p("M0 146H200V200H0Z", "#E0A060") + p("M44 118H156L146 158H54Z", "#D9A441") + c(68, 164, 15, "#3A2A24") + c(132, 164, 15, "#3A2A24") + c(68, 164, 6, "#D9A441") + c(132, 164, 6, "#D9A441") + c(100, 104, 32, "#2F5FC8") + c(100, 66, 19, "#283A80") + c(92, 64, 6, "#FFFFFF") + c(108, 64, 6, "#FFFFFF") + p("M86 52L70 28L78 26L92 48ZM114 52L130 28L122 26L108 48Z", "#1A1C3A") + sparkle(40, 44, 10)],
  "lantern-fox": ["circle", "#2A2A6E", "#FFD54A", '<path d="M26 34 40 58 60 52 74 30 78 62 60 84 40 84 24 64Z" fill="#F07A24"/><path d="M38 70 50 62 64 70 56 84 46 84Z" fill="#FFF3E0"/><circle cx="43" cy="61" r="3.6" fill="#241008"/><circle cx="61" cy="59" r="3.6" fill="#241008"/><circle cx="51" cy="80" r="4" fill="#241008"/><circle cx="80" cy="24" r="10" fill="#FFD54A"/><circle cx="80" cy="24" r="16" fill="#FFD54A" opacity=".3"/><circle cx="20" cy="22" r="3" fill="#fff"/><circle cx="36" cy="14" r="2" fill="#fff"/>'],
  "sunwing-run": ["circle", "#3FA7DE", "#FFD25A",
    c(152, 48, 20, "#FFE08A") + p("M0 152Q40 126 80 152T160 150T200 148V200H0Z", "#3F9E46") + p("M118 30Q186 50 150 128Q112 112 118 30Z", "#FF9A2A") + p("M40 116L14 80L54 92L72 100Z", "#7A3A2A") + p("M130 116L172 96L120 96Z", "#7A3A2A") + c(90, 118, 24, "#F0782A") + c(90, 84, 24, "#F0782A") + p("M70 70L62 34L88 62Z M110 70L118 34L92 62Z", "#F0782A") + c(90, 94, 10, "#FFF0D6") + c(82, 82, 4, "#3A1A10") + c(98, 82, 4, "#3A1A10") + p("M68 104Q90 118 112 104L106 116Q90 124 74 116Z", "#2C5FB8") + p("M28 150Q92 122 166 144Q100 176 28 150Z", "#77CC44") + sparkle(40, 52, 1)],
  "seam-riders": ["circle", "#8E2A45", "#F3B229",
    p("M20 150Q60 138 76 150L76 176L24 176Z", "#2F9A92") + p("M124 150Q150 138 180 150L176 176L124 176Z", "#2F9A92") + p("M148 34L108 92", "#F6E2C0") + c(150, 32, 13, "#F3B229") + c(150, 32, 6, "#8E2A45") + p("M70 84Q100 66 130 84L126 126Q100 138 74 126Z", "#D9483F") + p("M78 46Q100 32 122 46L120 76Q100 86 80 76Z", "#D9483F") + c(100, 62, 11, "#FFE9A8") + c(100, 62, 5, "#7A4610") + p("M86 40Q100 14 114 40Z", "#F3B229") + p("M82 128L94 130L92 158L78 156Z", "#D9A441") + p("M106 130L118 128L122 156L108 158Z", "#D9A441")],
  "lumen-drift": ["circle", "#5B3FB8", "#FFD25A",
    c(100, 62, 34, "#8A55FF") + c(100, 62, 15, "#FF9FE8") + p("M100 82Q132 130 184 140Q140 144 126 166Q112 150 100 160Q88 150 74 166Q60 144 16 140Q68 130 100 82Z", "#2458E8") + p("M100 90Q130 130 178 139Q140 136 100 112Q60 136 22 139Q70 130 100 90Z", "#FFD25A") + c(100, 124, 11, "#DFF6FF") + c(90, 180, 7, "#7DF0FF") + c(110, 180, 7, "#7DF0FF")],
  "canopy-courier": ["circle", "#8FE0E8", "#14505C",
    c(150, 52, 20, "#FFE08A") + p("M0 160Q50 130 100 160T200 156V200H0Z", "#EAF6F4") + p("M40 118Q60 66 100 84Q140 66 160 118Q130 104 100 134Q70 104 40 118Z", "#D9B296") + c(100, 92, 25, "#B7B0A6") + p("M80 76L72 44L98 70Z M120 76L128 44L102 70Z", "#8F887F") + c(90, 90, 7, "#1A1210") + c(110, 90, 7, "#1A1210") + c(100, 104, 4, "#E89A94") + p("M94 130Q100 190 132 176Q108 172 108 128Z", "#6E6862") + c(100, 122, 9, "#FFC247") + p("M24 176Q44 140 76 150Q58 180 24 176Z", "#5FAE3A") + sparkle(40, 52, 1) + sparkle(170, 112, 0.7)],
  "nature-positive": ["hex", "#8FE3A0", "#1F6B45",
    c(150, 50, 20, "#FFE08A") + p("M0 120L60 62L108 120L146 80L200 122V200H0Z", "#3E7F6A") + p("M0 140Q80 112 200 142V200H0Z", "#5FAE3A") + p("M118 130Q96 160 124 200H156Q130 164 140 132Z", "#2E9BD6") +
    r(46, 120, 46, 38, "#F4E2BC", 3) + p("M38 122L69 94L100 122Z", "#B5492F") + r(62, 134, 14, 24, "#6A3F22", 2) + r(146, 108, 10, 50, "#7A4F2A", 3) + c(150, 92, 30, "#2F8A3A") + c(130, 108, 20, "#45A845") + c(170, 108, 20, "#246E30") + sparkle(40, 56, 1) + sparkle(172, 160, 0.7)],

  /* Honey Keeper: a honey bee over golden honeycomb */
  "honey-keeper": ["hex", "#FFC933", "#7A4A0E",
    c(100, 100, 90, "#FFE08A") + c(64, 70, 22, "#F5A300") + c(106, 62, 22, "#FFB820") + c(150, 98, 22, "#F5A300") + c(86, 118, 22, "#FFB820") + c(132, 140, 22, "#F5A300") + c(54, 134, 22, "#FFB820") +
    c(100, 100, 24, "#3B2406") + c(100, 100, 18, "#FFC933") + p("M70 100Q60 70 90 78Q100 90 92 104Z", "#FFFFFF") + p("M130 100Q140 70 110 78Q100 90 108 104Z", "#FFFFFF") + p("M86 96H114V104H86ZM88 110H112V118H88Z", "#3B2406") + sparkle(40, 40, 1) + sparkle(166, 160, 0.7)],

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
  /* Spark Lab: a glowing bulb on a blueprint with a battery and wire */
  "spark-lab": ["squircle", "#12305a", "#0b1d33",
    s("M20 40H180M20 80H180M20 120H180M20 160H180", "rgba(120,180,255,.18)", 2) + s("M0 150H60V120H140V150H200", "#FFD23F", 7) + r(70, 140, 60, 36, "#3A4A63", 8) + r(112, 140, 18, 36, R, 6) + sparkle(160, 50, 1.4) + sparkle(36, 70, 1) +
    c(100, 78, 54, "rgba(255,210,63,.28)") + c(100, 78, 38, Y) + c(92, 66, 12, "#FFF7C2") + s("M84 98L90 70L100 84L110 70L116 98", K, 5) + r(86, 108, 28, 12, S, 4),
  ],
  /* Slice Shop: a pizza being cut by a swipe, one slice lifted */
  "slice-shop": ["circle", "#FFB26B", "#B5651D",
    c(100, 108, 64, "#F4F0E6") + c(100, 108, 52, "#D4862E") + c(100, 108, 44, "#E0553F") + c(100, 108, 38, "#F7E27D") + c(82, 96, 8, "#B8362B") + c(118, 118, 8, "#B8362B") + c(98, 130, 7, "#B8362B") + c(120, 90, 6, "#4B9B3D") +
    p("M100 108L138 62A64 64 0 0 1 164 108Z", "#FFE066") + s("M30 40L176 176", W, 6) + sparkle(40, 150, 1.2) + sparkle(168, 44, 1),
  ],
  /* Ant Trails: an ant on a glowing trail carrying a crumb */
  "ant-trails": ["hex", "#86EFAC", "#2F8F3E",
    s("M30 170Q60 110 100 120T170 50", "#FFF36B", 6) + c(60, 60, 5, P) + c(150, 160, 6, "#FFD54A") +
    `<g transform="translate(100 105) rotate(25)">` + e(0, 30, 16, 22, "#1F6B2C") + e(0, 2, 12, 14, "#3FAE49") + e(0, -22, 12, 12, "#3FAE49") + s("M-5-30L-12-44M5-30L12-44", "#1F6B2C", 4) + s("M-10 0L-30-8M10 0L30-8M-10 6L-32 12M10 6L32 12", "#1F6B2C", 4) + c(-5, -24, 3, W) + c(5, -24, 3, W) + p("M-8-46L8-48L12-38L-6-36Z", "#F0C46A") + `</g>`,
  ],
  /* Power Day: a city skyline lit at dusk with a wind turbine, solar panel and a bolt */
  "power-day": ["circle", "#1D4ED8", "#0B1D33",
    c(150, 44, 22, "#FFF36B") + hill(150, "#14532D") + r(26, 96, 26, 70, "#1B2F4D", 3) + r(58, 70, 30, 96, "#223B63", 3) + r(94, 104, 24, 62, "#1B2F4D", 3) + r(124, 84, 28, 82, "#223B63", 3) +
    r(32, 104, 5, 6, Y, 1) + r(42, 118, 5, 6, Y, 1) + r(66, 82, 5, 6, Y, 1) + r(76, 98, 5, 6, Y, 1) + r(66, 120, 5, 6, Y, 1) + r(132, 96, 5, 6, Y, 1) + r(142, 116, 5, 6, Y, 1) +
    s("M172 166V96", W, 5) + s("M172 96L172 64M172 96L198 110M172 96L146 110", W, 5) + bolt(100, 52, 0.9) + p("M40 176L72 164L76 176Z", "#3D6FD8"),
  ],
  /* Packet Post: an envelope running along a network to a coloured house */
  "packet-post": ["squircle", "#5B7CFF", "#2B3A67",
    s("M100 30V80M100 80H50V130M100 80H150V130", "#8BD5FF", 8) + c(100, 36, 14, "#222C52") + o(100, 36, 22, Y, 5) + r(26, 124, 48, 44, "#F7EFE0", 4) + p("M20 128L50 100L80 128Z", R) + r(126, 124, 48, 44, "#F7EFE0", 4) + p("M120 128L150 100L180 128Z", "#6BD66A") +
    r(74, 66, 52, 36, "#FFFBE8", 5) + p("M74 66L100 90L126 66Z", "#E5E0C8") + c(100, 92, 7, B) + sparkle(168, 52, 1.1) + sparkle(30, 60, 0.9),
  ],
  /* Gather Grove: a woven basket full of apples and leaves in a forest */
  "gather-grove": ["circle", "#86EFAC", "#15803D",
    p("M0 120Q30 60 60 120Z", "#166534") + p("M120 130Q160 50 200 130Z", "#14532D") + p("M60 130Q96 70 132 130Z", "#1D7A3E") +
    c(40, 40, 4, "#FFF36B") + c(166, 34, 3, "#FFF36B") +
    `<g transform="translate(100 80)">` + c(-26, 4, 17, R) + c(4, -2, 19, "#FF6B6B") + c(32, 6, 16, Y) + c(-6, 16, 16, "#F43F5E") +
    s("M4-20Q6-32 14-34", N, 5) + p("M14-34q14-4 18 6q-12 6-18-6Z", G) + `</g>` +
    p("M44 124H156L142 176Q100 190 58 176Z", T) + p("M44 124H156L152 140H48Z", "#C98F4A") +
    s("M52 150Q100 162 148 150M56 164Q100 176 144 164", "#A87232", 4) + s("M70 130L76 180M100 132V184M130 130L124 180", "#A87232", 4) +
    sparkle(30, 90, 1) + sparkle(172, 100, 0.9)],
  /* Blackout House: a dark house with one lit window and a torch beam */
  "blackout-house": ["squircle", "#3B4A7A", "#111A38",
    c(150, 40, 18, "#E8EEFF") + c(158, 34, 16, "#3B4A7A") + p("M30 100L100 44L170 100Z", "#5A3B3B") + r(44, 98, 112, 70, "#6B7390", 4) +
    r(58, 114, 28, 28, Y, 3) + r(114, 114, 28, 28, "#1C2340", 3) + r(92, 136, 20, 32, "#2A2F45", 3) + p("M0 190L90 150L110 190Z", "#FFF3B055") + bolt(150, 150, 0.5) + sparkle(40, 50, 0.8)],
  /* Carbon Valley: wind turbines and a smoke stack in a green valley */
  "carbon-valley": ["hex", "#BEE9C8", "#2F8F3E",
    c(160, 40, 20, Y) + hill(150, "#2F8F3E") + hill(170, "#1D6B30") + r(46, 70, 8, 90, W, 3) + s("M50 70L50 36M50 70L24 86M50 70L76 86", W, 7) + c(50, 70, 7, S) +
    r(120, 96, 26, 64, "#8A5232", 3) + c(126, 82, 12, "#B8C0D8") + c(140, 70, 16, "#CBD2E8") + c(152, 56, 12, "#E3E8F5") + cloud(100, 30, 0.8)],
  /* Cell Squad: a white blood cell guarding a capillary against germs */
  "cell-squad": ["circle", "#FF8FA3", "#B3263F",
    r(0, 70, 200, 60, "#E5484D88", 0) + c(100, 100, 40, W) + c(100, 100, 18, "#C8B6FF") + c(86, 88, 6, K) + c(114, 88, 6, K) + s("M88 112Q100 122 112 112", K, 4) +
    c(30, 90, 14, G) + c(34, 86, 4, F) + c(168, 116, 14, G) + c(172, 112, 4, F) + c(160, 60, 12, R) + c(46, 140, 12, R) + sparkle(150, 150, 1)],
  /* Dig Site: a trowel, a fossil in layered rock */
  "dig-site": ["shield", "#F2C98A", "#9A5B2A",
    r(14, 100, 172, 24, "#C98F4A", 0) + r(14, 124, 172, 26, "#A87232", 0) + r(14, 150, 172, 42, "#7A4F26", 0) + p("M60 112q10-24 30-18q14 6 6 22q-8 14-30 8Z", W) +
    s("M70 108Q90 100 88 120M78 104L80 120M86 102L90 118", "#E6D9C0", 3) + c(126, 138, 10, W) + s("M110 60L150 20", N, 9) + p("M150 20l22 6l-8 22Z", H) + sparkle(40, 60, 1)],
  /* Fault Line: an island cracked by a quake with a wave ring */
  "fault-line": ["diamond", "#7DD3FC", "#0369A1",
    waves(130, "#38BDF8", "#0EA5E9") + p("M40 130Q100 60 160 130Z", "#6BD66A") + s("M90 76L104 100L90 116L108 140", K, 6) + o(100, 140, 14, R, 5) + o(100, 140, 28, R, 4) + o(100, 140, 44, R, 3) + r(66, 106, 14, 22, W, 2) + p("M62 106L73 94L84 106Z", R)],
  /* Gene Garden: a pink and a red flower with a Punnett square */
  "gene-garden": ["circle", "#F9A8D4", "#BE185D",
    r(20, 130, 160, 60, "#6B4A2F", 0) + s("M60 130V90M140 130V90", F, 7) + c(60, 80, 14, R) + c(46, 74, 10, R) + c(74, 74, 10, R) + c(60, 66, 10, R) + c(60, 78, 6, Y) +
    c(140, 80, 14, P) + c(126, 74, 10, P) + c(154, 74, 10, P) + c(140, 66, 10, P) + c(140, 78, 6, Y) + r(76, 150, 22, 22, "#FFE9F2", 3) + r(102, 150, 22, 22, "#FFE9F2", 3) + r(76, 176, 22, 14, P, 3) + r(102, 176, 22, 14, R, 3)],
  /* Gut Run: a tummy tract with an enzyme scissor and a food monster */
  "gut-run": ["squircle", "#FDBA74", "#C2410C",
    s("M40 60H150Q172 60 172 84T150 108H60Q40 108 40 132T60 156H160", "#F9A8A8", 22) + s("M40 60H150Q172 60 172 84T150 108H60Q40 108 40 132T60 156H160", "#E5707A", 6) +
    c(70, 60, 13, Y) + c(66, 57, 3, K) + c(76, 57, 3, K) + s("M64 66Q70 70 76 66", K, 2) + p("M110 150l24-14l-4 12l20-2l-24 14l4-12Z", "#FFF") + sparkle(168, 40, 1)],
  /* Heart Racer: a pod racing through a red vessel past a heart */
  "heart-racer": ["circle", "#FCA5A5", "#7F1D1D",
    o(100, 100, 80, "#E5484D", 22) + o(100, 100, 52, "#B3263F", 16) + p("M100 150C60 120 60 80 82 78Q96 78 100 92Q104 78 118 78C140 80 140 120 100 150Z", "#FF5F63") + e(100, 100, 18, 10, W) + c(108, 100, 5, B) + s("M82 100H62", "#FFF8", 5) + c(150, 60, 6, "#FFD1D1") + c(50, 146, 6, "#FFD1D1")],
  /* Lightkeeper: a lighthouse with a sweeping beam over a night sea */
  "lightkeeper": ["shield", "#1E3A8A", "#0B1B4A",
    c(40, 40, 3, W) + c(160, 30, 3, W) + c(130, 56, 2, W) + waves(150, "#1D4ED8", "#2563EB") + p("M80 150L90 70H110L120 150Z", W) + p("M84 128H116L120 150H80Z", R) + p("M88 96H112L110 108H90Z", R) + r(86, 56, 28, 16, Y, 3) + p("M114 62L200 30V90Z", "#FFF3B070") + p("M96 56L100 44L104 56Z", K)],
  /* Mirror Maze: a laser bouncing between two mirrors, prism rainbow */
  "mirror-maze": ["hex", "#A78BFA", "#4C1D95",
    r(34, 120, 14, 50, S, 3, 40) + r(140, 52, 14, 50, S, 3, -40) + s("M20 150L72 98L150 98", R, 5) + p("M130 130L160 130L145 100Z", "#FFFFFFAA") + s("M150 120L190 100M150 124L190 124M150 128L190 148", "#38BDF8", 4) + c(24, 150, 8, R) + sparkle(150, 60, 1.1)],
  /* Overload: a cutaway house with a kettle and a breaker switch */
  "overload": ["squircle", "#FDE68A", "#B45309",
    p("M24 96L100 40L176 96Z", R) + r(36, 96, 128, 84, "#FFF4D6", 4) + r(50, 112, 40, 38, "#BFE9FF", 3) + r(106, 108, 48, 58, "#E9E2CC", 3) + r(114, 132, 14, 8, "#444", 2) + p("M128 140l8-24l8 12h8l-12 26Z", Y) + bolt(70, 90, 0.5, Y) + r(112, 118, 36, 8, K, 3) + sparkle(160, 50, 0.9)],
  /* Phase Shift: a flask with ice cube, water drop and steam */
  "phase-shift": ["circle", "#7DD3FC", "#0E7490",
    p("M84 40H116V86L150 150Q158 172 138 172H62Q42 172 50 150L84 86Z", "#E0F7FF") + p("M60 140H140L150 160Q156 172 138 172H62Q44 172 50 156Z", B) + r(70, 112, 22, 22, "#BFEFFF", 4, -10) + p("M112 100q10 14 0 22q-10-8 0-22Z", U) + s("M108 66Q100 54 108 44M124 70Q116 56 124 46", W, 5) + sparkle(160, 60, 1)],
  /* Reaction Rush: bubbling beaker and a balanced molecule */
  "reaction-rush": ["diamond", "#86EFAC", "#047857",
    p("M78 34H122V90L150 150Q156 170 138 170H62Q44 170 50 150L78 90Z", "#E5FFF1") + p("M62 132H138L150 154Q154 170 138 170H62Q46 170 50 154Z", G) + c(90, 118, 7, W) + c(110, 106, 5, W) + c(104, 128, 4, W) + c(146, 56, 12, R) + c(168, 70, 9, W) + c(130, 76, 9, B) + s("M146 56L168 70M146 56L130 76", K, 4) + sparkle(40, 50, 1)],
  /* Reef Keeper: coral, a clownfish and bubbles */
  "reef-keeper": ["circle", "#67E8F9", "#0E7490",
    waves(60, "#22D3EE55", "#0EA5E955") + hill(176, "#F4D58D") + s("M60 170V110M60 130L40 100M60 120L82 96", "#FB7185", 9) + s("M140 170V120M140 140L120 112M140 130L162 108", "#F59E0B", 9) + e(104, 100, 26, 16, O) + p("M126 100L148 84V116Z", O) + r(96, 86, 6, 28, W, 2) + c(92, 96, 4, K) + c(60, 60, 6, "#FFF9") + c(168, 70, 4, "#FFF9") + c(48, 80, 3, "#FFF9")],
  /* Resonance Run: a neon tunnel with a sine wave */
  "resonance-run": ["hex", "#22D3EE", "#1E1B4B",
    o(100, 100, 84, "#4338CA", 6) + o(100, 100, 62, "#6366F1", 6) + o(100, 100, 40, "#A78BFA", 6) + s("M24 100Q42 56 62 100T100 100T138 100T176 100", Y, 8) + s("M24 100Q42 144 62 100T100 100T138 100T176 100", "#F472B6", 5) + sparkle(150, 40, 1)],
  /* Rube Lab: ramp, ball and cup */
  "rube-lab": ["squircle", "#FCD34D", "#B91C1C",
    s("M30 70L110 110", N, 12) + c(46, 56, 14, R) + c(42, 52, 4, "#FFF8") + r(110, 100, 44, 12, B, 6, 20) + p("M130 150H180L174 186H136Z", V) + r(126, 146, 58, 8, "#A78BFA", 4) + s("M70 140Q100 180 130 160", "#FFF9", 3) + sparkle(160, 50, 1)],
  /* Seasons Orbit: a tilted planet with sun and a crop */
  "seasons-orbit": ["circle", "#1E293B", "#0F172A",
    c(40, 50, 26, Y) + c(40, 50, 18, "#FFF3B0") + o(110, 114, 66, "#94A3B866", 3) + c(110, 114, 38, B) + p("M92 98Q112 88 126 104Q122 122 104 120Q90 114 92 98Z", G) + s("M80 66L140 164", "#FFFFFFAA", 4) + e(110, 114, 62, 14, "none", -20).replace('fill="none"', 'fill="none" stroke="#fff6" stroke-width="3"') + sparkle(160, 40, 1) + sparkle(160, 170, 0.8)],
  /* Slingshot Solar: a probe curving past a ringed planet */
  "slingshot-solar": ["diamond", "#6366F1", "#0B1026",
    c(150, 70, 30, O) + e(150, 70, 48, 10, "none", -20).replace('fill="none"', 'fill="none" stroke="#FFD08A" stroke-width="5"') + c(60, 130, 14, B) + s("M24 170Q60 140 100 100T160 40", "#FFF", 4) + p("M150 38l16 4l-8 12Z", W) + c(30, 40, 2, W) + c(120, 160, 2, W) + c(176, 120, 2, W)],
  /* Tiny Electron: a glowing electron on a copper trace */
  "tiny-electron": ["squircle", "#34D399", "#064E3B",
    r(0, 120, 200, 80, "#065F46", 0) + r(10, 130, 180, 14, "#F59E0B", 7) + r(110, 150, 70, 14, "#F59E0B", 7) + r(60, 168, 30, 14, "#B45309", 4) + c(100, 90, 34, "#BAF7FF") + c(100, 90, 22, C) + c(92, 84, 8, W) + s("M100 56V30M70 70L52 52M130 70L148 52", C, 5) + sparkle(160, 60, 1.1)],
  /* Wire Works: a bulb joined by a wire to a battery on a workbench */
  "wire-works": ["shield", "#FDBA74", "#7C2D12",
    r(14, 150, 172, 42, "#8A5232", 0) + r(40, 112, 44, 44, "#38BDF8", 8) + r(50, 104, 10, 10, Y, 2) + r(66, 104, 10, 10, S, 2) + c(138, 70, 28, "#FFF3B0") + c(138, 70, 18, Y) + r(126, 94, 24, 14, H, 3) + s("M62 104Q62 84 112 84", R, 5) + s("M138 108V140H84", K, 5) + sparkle(172, 40, 1)]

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
