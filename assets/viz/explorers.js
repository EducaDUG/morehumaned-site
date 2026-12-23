/* MoreHuman Ed interactive explorers. No dependencies. Each <div data-viz="name"> holds a
   <script type="application/json"> with its labels, so the same code serves English and Spanish. */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  window.MHE_STATE = window.MHE_STATE || {};
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function h(html) { var d = document.createElement("div"); d.innerHTML = html; return d.firstElementChild; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function nf(lang, v, d) { return Number(v).toLocaleString(lang === "es" ? "es-ES" : "en-NZ", { maximumFractionDigits: d === undefined ? 0 : d, minimumFractionDigits: d || 0 }); }
  function slider(id, label, min, max, step, val, fmt) {
    return '<div class="ctrl"><label for="' + id + '">' + label + ' <output id="' + id + '-o"></output></label><input id="' + id + '" type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></div>';
  }

  // Original line pictograms (24x24 grid) so every node shows a picture, never an empty circle.
  var IC = {
    educator: "M12 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M5 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5 M12 14.5l-1.5 6.5h3z",
    nutr: "M12 7c-4-3-9 0-8 5 1 6 5 9 8 8 3 1 7-2 8-8 1-5-4-8-8-5z M12 7c0-2 1-4 3-4",
    move: "M14 4.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z M6 22l4-6 3 2v4 M8 10l4-3 3 3 3 1 M12 7l-1 6 4 3",
    sleep: "M20 15A8 8 0 1 1 9 4a6.5 6.5 0 0 0 11 11z M15 3h4l-4 4h4",
    calm: "M3 12h3l2-5 3 10 3-8 2 3h5",
    people: "M8 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M16 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M2 20c0-3 2.5-5 6-5s6 2 6 5 M14 15.3c.6-.2 1.3-.3 2-.3 3.5 0 6 2 6 5",
    life: "M12 2l8.7 5v10L12 22l-8.7-5V7z M12 8v8 M8 12h8",
    health: "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z M8 11h2l1-2 2 4 1-2h2",
    money: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M15 9c-.5-1-1.6-1.5-3-1.5-1.8 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.2 2.2-3 2.2-1.4 0-2.6-.6-3-1.6 M12 6v1.5 M12 16.5V18",
    self: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 16l-1.5-4.5L12 7l1.5 4.5z",
    emo: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M8.5 14.5c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2 M9 9.5h.01 M15 9.5h.01",
    trans: "M12 21v-7 M12 14c-3 0-6-2-6-6 3 0 6 2 6 6z M12 14c0-4 3-7 7-7 0 4-3 7-7 7z M4 3h.01 M20 3h.01 M17 2v.01 M7 6h.01",
    person: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c0-4 4-6 8-6s8 2 8 6",
    air: "M3 8h11a3 3 0 1 0-3-3 M3 12h16a3 3 0 1 1-3 3 M3 16h8",
    appl: "M14.5 5.5a4 4 0 0 0 5 5L11 19a2.1 2.1 0 0 1-3-3z M17 3l-2.5 2.5",
    benefit: "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z",
    breath: "M7 17h10a4 4 0 0 0 0-8 5 5 0 0 0-9.6 1A3.5 3.5 0 0 0 7 17z M9 20h6",
    cap: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
    cold: "M12 2v20 M3.5 7l17 10 M3.5 17l17-10 M9 3.5l3 2 3-2 M9 20.5l3-2 3 2",
    comm: "M4 5h16v11H9l-5 4z M8 9h8 M8 12h5",
    conf: "M4 20l6-10 4 6 2-3 4 7z M10 10V3l5 2-5 2",
    conn: "M9 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M21 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M9 12h6",
    crea: "M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5S14 15 15 15h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8z M7.5 11h.01 M10 7h.01 M15 7.5h.01",
    create: "M4 20l4-1 11-11-3-3L5 16z M14 6l3 3",
    cur: "M3 14l12-6 2 4-12 6z M15 8l3-1.5 2 4L17 12 M9 17l-2 4 M11 16l2 5",
    decomp: "M7 19l-3-5h6 M17 5l3 5h-6 M4 14a8 8 0 0 1 13-9 M20 10a8 8 0 0 1-13 9",
    dew: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5",
    ev: "M8 3h8v3H8z M6 4.5H5V21h14V4.5h-1 M9 14l2 2 4-4",
    exp: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M15.5 8.5l-2 5-5 2 2-5z",
    expl: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M20 20l-4-4",
    feed: "M4 12a8 8 0 0 1 14-5l2 2 M20 4v5h-5 M20 12a8 8 0 0 1-14 5l-2-2 M4 20v-5h5",
    formal: "M2 9l10-5 10 5-10 5z M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5 M22 9v6",
    glass: "M6 3h12l-1.5 18h-9z M6.6 9h10.8 M19.5 8v.01 M20.5 12v.01",
    herb: "M5 15a5 4 0 0 0 10 0 5 4 0 0 0-10 0z M13 12l3-8 M15.5 13l5-6 M8 14h.01",
    hyp: "M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z",
    ind: "M5 19L19 5 M10 5h9v9",
    info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v6 M12 7.5h.01",
    interests: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z",
    interp: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    inv: "M9 3h6 M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3 M7.5 15h9",
    judg: "M12 3v18 M7 21h10 M5 7h14 M5 7l-3 7h6z M19 7l-3 7h6z",
    know: "M4 19a2 2 0 0 1 2-2h14V3H6a2 2 0 0 0-2 2z M4 19a2 2 0 0 0 2 2h14v-4 M8 7h8",
    mirror: "M12 2.5c3.5 0 6 3.5 6 7.5s-2.5 7.5-6 7.5S6 14 6 10s2.5-7.5 6-7.5z M12 17.5V22 M8 22h8 M9 8l3-3",
    mot: "M12 22a7 7 0 0 0 7-7c0-5-4-7-5-12-2 3-1 5-3 7-1-1-2-2-2-3-2 2-4 5-4 8a7 7 0 0 0 7 7z",
    obs: "M7 19a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M17 19a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M11 15h2 M4 12l2.5-8H10v7 M20 12l-2.5-8H14v7",
    opp: "M5 21V3h10v18 M15 5l4 1v15h-4 M3 21h18 M12 12h.01",
    plants: "M12 21v-9 M12 12c0-4-3-7-8-7 0 4 3 7 8 7z M12 14c0-3 3-6 8-6 0 3-3 6-8 6z",
    prac: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M12 12h.01",
    pred: "M4 4l4 5h8l4-5-1 9-7 7-7-7z M9.5 13h.01 M14.5 13h.01",
    prev: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4",
    q: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14 M12 17h.01",
    reading: "M2 5c3-1 7-1 10 1 3-2 7-2 10-1v14c-3-1-7-1-10 1-3-2-7-2-10-1z M12 6v14",
    refl: "M20 14a8 8 0 1 1-10-10 6.5 6.5 0 0 0 10 10z",
    rel: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5 M16 4a3.5 3.5 0 0 1 0 7 M18 14.5c2.5.5 4 2.5 4 5.5",
    resp: "M12 11s-4-2.5-4-5a2 2 0 0 1 4-1 2 2 0 0 1 4 1c0 2.5-4 5-4 5z M3 15h4l3 2h5a1.5 1.5 0 0 1 0 3H9 M16 18l4-2a1.5 1.5 0 0 1 1.5 2.6L15 22H3",
    rev: "M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5",
    share: "M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M8.6 13.5l6.8 4 M15.4 6.5l-6.8 4",
    soil: "M2 10h20 M2 15h20 M2 20h20 M12 10V3 M12 6c-2-2-4-2-5-1 M12 5c2-2 4-2 5-1",
    sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M12 2v2 M12 20v2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M2 12h2 M20 12h2 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4",
    travel: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18",
    und: "M4 4h6v2a2 2 0 1 0 4 0V4h6v6h-2a2 2 0 1 0 0 4h2v6H4z",
    work: "M3 7h18v13H3z M8 7V4h8v3 M3 13h18"
  };
  var PHOTO = { glass: "glass", dew: "dew", breath: "breath", air: "air", cold: "cold", sun: "sun", plants: "plants", herb: "herb", pred: "wolf", decomp: "decomp", soil: "soil" };
  var PBASE = (function () { var sc = document.currentScript; return sc ? sc.src.replace(/viz\/explorers\.js.*$/, "photos/") : "../assets/photos/"; })();
  IC.me = IC.person; IC.rels = IC.rel; IC.respons = IC.resp; IC.reflect = IC.refl;

  // Network diagram used by narrated pieces: nodes [{id,x,y,label,info}], links [[a,b]]
  function network(svg, C, onPick) {
    var gl = el("g", {}, svg), gn = el("g", {}, svg), nodes = {};
    C.links.forEach(function (l) {
      var a = C.nodes.find(function (n) { return n.id === l[0]; }), b = C.nodes.find(function (n) { return n.id === l[1]; });
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, k = 0.12;
      el("path", { d: "M" + a.x + " " + a.y + " Q" + (mx - dy * k) + " " + (my + dx * k) + " " + b.x + " " + b.y, "class": "link" + (C.flow ? " flow" : ""), "data-id": l[0] + "-" + l[1] }, gl);
    });
    var PAL = ["#587361", "#2F7F7C", "#D9774B", "#2F5871", "#B8892B", "#7A5C8E"];
    var maxR = Math.max.apply(null, C.nodes.map(function (n) { return n.r || 30; }));
    C.nodes.forEach(function (n, i) {
      var r = Math.max(n.r || 30, 36), center = (n.r || 30) === maxR && (n.r || 30) >= 40;
      var g = el("g", { "class": "node" + (center ? " is-center" : ""), "data-id": n.id, tabindex: "0", role: "button", "aria-label": n.label, transform: "translate(" + n.x + " " + n.y + ")", style: "--c:" + PAL[i % PAL.length] }, gn);
      el("circle", { "class": "halo", r: r + 9 }, g);
      var c = el("circle", { "class": "core", r: center ? r + 6 : r }, g);
      var s = (center ? 1.55 : 1.3);
      if (PHOTO[n.id]) {
        var cid = "clip-" + svg.id + "-" + n.id, cr = center ? r + 6 : r, defs = svg.querySelector("defs") || el("defs", {}, svg);
        el("circle", { r: cr - 3 }, el("clipPath", { id: cid }, defs));
        el("image", { href: PBASE + PHOTO[n.id] + ".jpg", x: -(cr - 3), y: -(cr - 3), width: 2 * (cr - 3), height: 2 * (cr - 3), "clip-path": "url(#" + cid + ")", preserveAspectRatio: "xMidYMid slice", "class": "photo" }, g);
        g.classList.add("has-photo");
      } else el("path", { "class": "icon", d: IC[n.id] || "M12 12h.01", transform: "translate(" + (-12 * s) + " " + (-12 * s) + ") scale(" + s + ")" }, g);
      var t = el("text", { "text-anchor": "middle" }, g);
      var words = n.label.split(" "), lines = [], cur = "";
      words.forEach(function (wd) { if ((cur + " " + wd).trim().length > 14 && cur) { lines.push(cur); cur = wd; } else cur = (cur + " " + wd).trim(); });
      lines.push(cur);
      var ly = (center ? r + 6 : r) + 18;
      lines.forEach(function (ln, j) { var ts = el("tspan", j ? { x: 0, dy: "1.1em" } : { x: 0, y: ly }, t); ts.textContent = ln; });
      var pick = function () { onPick && onPick(n); };
      g.addEventListener("click", pick); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
      nodes[n.id] = { g: g, c: c, t: t };
    });
    // Grow the viewBox so labels under the circles are never cut off
    requestAnimationFrame(function () { try {
      var b = svg.getBBox(), vb = (svg.getAttribute("viewBox") || "0 0 620 460").split(/\s+/).map(Number), pad = 6;
      var x0 = Math.min(vb[0], b.x - pad), y0 = Math.min(vb[1], b.y - pad), x1 = Math.max(vb[0] + vb[2], b.x + b.width + pad), y1 = Math.max(vb[1] + vb[3], b.y + b.height + pad);
      svg.setAttribute("viewBox", [x0, y0, x1 - x0, y1 - y0].join(" "));
    } catch (e) {} });
    return nodes;
  }
  function infoBox(box, n) { box.innerHTML = "<h3>" + n.label + "</h3><p>" + n.info + "</p>"; }

  var V = {};

  // 1. Everything Is Connected: illustrative ecosystem model
  V.ecosystem = function (root, C) {
    var L = C.L;
    root.insertAdjacentHTML("beforeend",
      '<div class="viz-grid"><div><svg id="' + C.svgId + '" viewBox="0 0 620 440" role="img" aria-label="' + L.aria + '"></svg></div>' +
      '<div><div class="info" aria-live="polite"><p>' + L.hint + '</p></div>' +
      slider("eco-r", L.rain, 0.2, 1.8, 0.05, 1) + slider("eco-h", L.herb, 0.2, 1.8, 0.05, 1) + slider("eco-p", L.pred, 0, 1.8, 0.05, 1) +
      '<div class="vrow"><button class="vbtn" data-reset>' + L.reset + '</button></div><p class="kn-label">' + L.model + '</p></div></div>');
    var svg = root.querySelector("svg"), info = root.querySelector(".info");
    var nodes = network(svg, C, function (n) { infoBox(info, n); });
    var R = root.querySelector("#eco-r"), Hs = root.querySelector("#eco-h"), P = root.querySelector("#eco-p");
    function calc() {
      var r = +R.value, hm = +Hs.value, pm = +P.value, v = 1, hv = 1, pv = 1;
      for (var i = 0; i < 40; i++) { v = clamp(r * 1.2 - 0.45 * (hv - 1) - 0.2, 0.1, 2); hv = clamp(hm * v / (0.6 + 0.4 * pv), 0.05, 2); pv = clamp(pm * Math.min(1.6, hv), 0, 2); }
      var d = clamp((v + hv + pv) / 3, 0.1, 2), s = clamp(0.5 * d + 0.5 * r, 0.1, 2);
      var vals = { plants: v, herb: hv, pred: pv, decomp: d, soil: s, water: r, sun: 1 };
      for (var k in vals) if (nodes[k]) { nodes[k].c.setAttribute("r", 18 + 14 * vals[k]); nodes[k].t.setAttribute("y", 18 + 14 * vals[k] + 17); }
      R.nextSibling; root.querySelector("#eco-r-o").textContent = Math.round(r * 100) + "%";
      root.querySelector("#eco-h-o").textContent = Math.round(hm * 100) + "%";
      root.querySelector("#eco-p-o").textContent = Math.round(pm * 100) + "%";
    }
    [R, Hs, P].forEach(function (i) { i.addEventListener("input", calc); });
    root.querySelector("[data-reset]").onclick = function () { R.value = 1; Hs.value = 1; P.value = 1; calc(); };
    window.MHE_STATE[C.svgId] = function (s) { if (s.rain) R.value = s.rain; if (s.herb) Hs.value = s.herb; if (s.pred !== undefined) P.value = s.pred; calc(); };
    calc();
  };

  // 2. Generic concept network (Thinking Like a Scientist, Interconnected Planet, Learner at the centre)
  V.concept = function (root, C) {
    root.insertAdjacentHTML("beforeend", (C.title ? "<h3>" + C.title + "</h3>" : "") +
      '<div class="viz-grid"><div><svg id="' + C.svgId + '" viewBox="' + (C.viewBox || "0 0 620 460") + '" role="img" aria-label="' + C.L.aria + '"></svg></div>' +
      '<div><div class="info" aria-live="polite"><p>' + C.L.hint + '</p></div>' + (C.L.label ? '<p class="kn-label">' + C.L.label + '</p>' : '') + '</div></div>');
    var info = root.querySelector(".info");
    network(root.querySelector("svg"), C, function (n) { infoBox(info, n); });
  };

  // 3. Probability explorer: coin and dice, observed vs expected
  V.probability = function (root, C) {
    var L = C.L, mode = "coin", counts = [], n = 0, lang = C.lang;
    root.insertAdjacentHTML("beforeend",
      '<div class="vrow" role="group" aria-label="' + L.exp + '"><button class="vbtn" data-m="coin" aria-pressed="true">' + L.coin + '</button><button class="vbtn" data-m="die" aria-pressed="false">' + L.die + '</button><button class="vbtn" data-m="two" aria-pressed="false">' + L.two + '</button></div>' +
      '<div class="vrow"><button class="vbtn primary" data-r="1">+1</button><button class="vbtn" data-r="10">+10</button><button class="vbtn" data-r="100">+100</button><button class="vbtn" data-r="1000">+1000</button><button class="vbtn" data-r="0">' + L.reset + '</button></div>' +
      '<div class="stat"><div><b data-o="n">0</b><span>' + L.trials + '</span></div><div><b data-o="gap">-</b><span>' + L.gap + '</span></div></div>' +
      '<svg viewBox="0 0 620 280" role="img" aria-label="' + L.aria + '"></svg><div class="legend"><span><i style="background:var(--forest)"></i>' + L.obs + '</span><span><i style="border:2px dashed var(--terracotta)"></i>' + L.theory + '</span></div><p class="note" aria-live="polite" data-o="msg">' + L.start + '</p>');
    var svg = root.querySelector("svg");
    function outcomes() { return mode === "coin" ? [L.heads, L.tails] : mode === "die" ? ["1", "2", "3", "4", "5", "6"] : ["2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]; }
    function p(i) { if (mode === "coin") return 0.5; if (mode === "die") return 1 / 6; var s = i + 2; return (6 - Math.abs(s - 7)) / 36; }
    function roll() { if (mode === "coin") return Math.random() < 0.5 ? 0 : 1; var a = 1 + Math.floor(Math.random() * 6); if (mode === "die") return a - 1; return a + 1 + Math.floor(Math.random() * 6) - 2; }
    function reset() { counts = outcomes().map(function () { return 0; }); n = 0; draw(); }
    function draw() {
      svg.innerHTML = ""; var o = outcomes(), W = 560, bw = W / o.length, maxP = 0;
      o.forEach(function (_, i) { maxP = Math.max(maxP, p(i), n ? counts[i] / n : 0); }); maxP = Math.max(maxP * 1.15, 0.05);
      var g = el("g", { "class": "bars" }, svg), ax = el("g", { "class": "axis" }, svg), gap = 0;
      el("line", { x1: 40, x2: 600, y1: 240, y2: 240 }, ax);
      o.forEach(function (lab, i) {
        var x = 40 + i * bw, f = n ? counts[i] / n : 0, hh = 210 * f / maxP, th = 210 * p(i) / maxP; gap = Math.max(gap, Math.abs(f - p(i)));
        el("rect", { x: x + bw * 0.15, width: bw * 0.7, y: 240 - hh, height: hh }, g);
        el("rect", { "class": "theory", x: x + bw * 0.15, width: bw * 0.7, y: 240 - th, height: th }, g);
        var t = el("text", { x: x + bw / 2, y: 258, "text-anchor": "middle" }, ax); t.textContent = lab;
        if (n) { var c = el("text", { x: x + bw / 2, y: 275, "text-anchor": "middle" }, ax); c.textContent = Math.round(f * 100) + "%"; }
      });
      root.querySelector('[data-o=n]').textContent = nf(lang, n);
      root.querySelector('[data-o=gap]').textContent = n ? (gap * 100).toFixed(1) + " pp" : "-";
      root.querySelector('[data-o=msg]').textContent = !n ? L.start : n < 30 ? L.small : n < 500 ? L.mid : L.large;
    }
    root.querySelectorAll("[data-m]").forEach(function (b) { b.onclick = function () { mode = b.dataset.m; root.querySelectorAll("[data-m]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); reset(); }; });
    root.querySelectorAll("[data-r]").forEach(function (b) { b.onclick = function () { var k = +b.dataset.r; if (!k) return reset(); for (var i = 0; i < k; i++) counts[roll()]++; n += k; draw(); }; });
    reset();
  };

  // 4. The Value of Time
  V.time = function (root, C) {
    var L = C.L, lang = C.lang;
    root.insertAdjacentHTML("beforeend", '<div class="viz-grid"><div>' +
      slider("t-m", L.minutes, 5, 120, 5, 20) + slider("t-d", L.days, 50, 365, 5, 220) + slider("t-y", L.years, 1, 40, 1, 10) +
      '<div class="stat"><div><b data-o="h"></b><span>' + L.hours + '</span></div><div><b data-o="dd"></b><span>' + L.daysEq + '</span></div><div><b data-o="w"></b><span>' + L.weeks + '</span></div></div>' +
      '<p class="note">' + L.weeksNote + '</p></div><div><h3>' + L.alloc + '</h3><div data-alloc></div><p class="note" data-o="left"></p><p class="kn-label">' + L.label + '</p></div></div>');
    var pri = L.priorities, box = root.querySelector("[data-alloc]");
    pri.forEach(function (name, i) { box.insertAdjacentHTML("beforeend", slider("t-a" + i, name, 0, 100, 5, i < pri.length - 1 ? Math.floor(100 / pri.length / 5) * 5 : 100 - Math.floor(100 / pri.length / 5) * 5 * (pri.length - 1))); });
    function calc() {
      var m = +root.querySelector("#t-m").value, d = +root.querySelector("#t-d").value, y = +root.querySelector("#t-y").value, hours = m * d * y / 60;
      root.querySelector("#t-m-o").textContent = m + " min"; root.querySelector("#t-d-o").textContent = d; root.querySelector("#t-y-o").textContent = y;
      root.querySelector("[data-o=h]").textContent = nf(lang, hours);
      root.querySelector("[data-o=dd]").textContent = nf(lang, hours / 24, 1);
      root.querySelector("[data-o=w]").textContent = nf(lang, hours / 40, 1);
      var tot = 0; pri.forEach(function (_, i) { var v = +root.querySelector("#t-a" + i).value; tot += v; root.querySelector("#t-a" + i + "-o").textContent = v + "% = " + nf(lang, hours * v / 100) + " h"; });
      root.querySelector("[data-o=left]").textContent = tot === 100 ? L.full : tot < 100 ? L.under.replace("{n}", 100 - tot) : L.over.replace("{n}", tot - 100);
    }
    root.querySelectorAll("input").forEach(function (i) { i.addEventListener("input", calc); }); calc();
    // the allocation cannot exceed the time available: a slider stops at whatever is left
    var capT;
    pri.forEach(function (_, i) {
      root.querySelector("#t-a" + i).addEventListener("input", function () {
        var others = 0; pri.forEach(function (_, j) { if (j !== i) others += +root.querySelector("#t-a" + j).value; });
        var room = Math.max(0, 100 - others);
        if (+this.value > room) {
          this.value = room; var n = root.querySelector("[data-o=left]"); calc(); n.textContent = L.cap || L.over; n.classList.add("is-cap");
          clearTimeout(capT); capT = setTimeout(calc, 2600); return;
        }
        root.querySelector("[data-o=left]").classList.remove("is-cap");
      });
    });
  };

  // 5. Geological time: Earth's history mapped onto one calendar year or 24 hours
  V.geotime = function (root, C) {
    var L = C.L, lang = C.lang, mode = "year", AGE = 4540;
    root.insertAdjacentHTML("beforeend", '<div class="vrow" role="group"><button class="vbtn" data-m="year" aria-pressed="true">' + L.year + '</button><button class="vbtn" data-m="day" aria-pressed="false">' + L.day + '</button></div>' +
      '<div class="timeline-wrap"><svg viewBox="0 0 640 150" role="img" aria-label="' + L.aria + '"></svg></div><div class="info" aria-live="polite"><p>' + L.hint + '</p></div>' +
      '<table class="geo-t" style="width:100%;border-collapse:collapse;margin-top:1rem;font-size:.92rem"><thead><tr><th style="text-align:left">' + L.ev + '</th><th style="text-align:right">' + L.ago + '</th><th style="text-align:right" data-o="col">' + L.year + '</th></tr></thead><tbody></tbody></table>');
    var svg = root.querySelector("svg"), tb = root.querySelector("tbody"), info = root.querySelector(".info");
    function when(ma) {
      var f = 1 - ma / AGE;
      if (mode === "day") { var s = f * 86400, hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = Math.floor(s % 60); return String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0") + ":" + String(ss).padStart(2, "0"); }
      var day = f * 365, dt = new Date(2025, 0, 1); dt.setTime(dt.getTime() + day * 86400000);
      var str = dt.toLocaleDateString(lang === "es" ? "es-ES" : "en-NZ", { day: "numeric", month: "long" });
      if (ma < 1) str += " " + dt.toLocaleTimeString(lang === "es" ? "es-ES" : "en-NZ", { hour: "2-digit", minute: "2-digit" });
      return str;
    }
    function ago(ma) { return ma >= 1000 ? nf(lang, ma / 1000, 2) + " " + L.ga : ma >= 1 ? nf(lang, ma, ma < 10 ? 1 : 0) + " " + L.ma : nf(lang, ma * 1000) + " " + L.ka; }
    function draw() {
      svg.innerHTML = ""; tb.innerHTML = ""; root.querySelector("[data-o=col]").textContent = mode === "year" ? L.year : L.day;
      el("rect", { x: 20, y: 60, width: 600, height: 14, rx: 7, fill: "var(--sage)" }, svg);
      C.events.forEach(function (e, i) {
        var x = 20 + 600 * (1 - e.ma / AGE), up = i % 2;
        el("line", { x1: x, x2: x, y1: up ? 40 : 74, y2: up ? 60 : 96, stroke: "var(--ink-3)" }, svg);
        var g = el("g", { "class": "node", tabindex: "0", role: "button", "aria-label": e.t + ", " + ago(e.ma) }, svg);
        el("circle", { cx: x, cy: 67, r: 6 }, g);
        var pick = function () { info.innerHTML = "<h3>" + e.t + "</h3><p><b>" + ago(e.ma) + "</b> · " + when(e.ma) + "</p><p>" + e.d + "</p>"; };
        g.addEventListener("click", pick); g.addEventListener("keydown", function (k) { if (k.key === "Enter") pick(); });
        var tr = document.createElement("tr"); tr.innerHTML = '<td style="padding:.3rem 0;border-top:1px solid var(--line)">' + e.t + '</td><td style="text-align:right;border-top:1px solid var(--line)">' + ago(e.ma) + '</td><td style="text-align:right;border-top:1px solid var(--line);font-family:var(--font-data)">' + when(e.ma) + '</td>'; tb.appendChild(tr);
      });
      var a = el("text", { x: 20, y: 120, "font-size": 12, fill: "var(--ink-2)" }, svg); a.textContent = L.start;
      var b = el("text", { x: 620, y: 120, "font-size": 12, fill: "var(--ink-2)", "text-anchor": "end" }, svg); b.textContent = L.now;
    }
    root.querySelectorAll("[data-m]").forEach(function (b) { b.onclick = function () { mode = b.dataset.m; root.querySelectorAll("[data-m]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); draw(); }; });
    draw();
  };

  // 6. Biodiversity explorer: richness, Shannon and Simpson for two editable communities
  V.biodiversity = function (root, C) {
    var L = C.L, lang = C.lang, sp = L.species;
    var com = [[20, 20, 20, 20, 20], [84, 4, 4, 4, 4]];
    var html = '<div class="viz-grid" style="grid-template-columns:1fr 1fr">';
    [0, 1].forEach(function (c) {
      html += '<div class="viz" style="box-shadow:none"><h3>' + L.com[c] + '</h3>';
      sp.forEach(function (s, i) { html += '<div class="ctrl"><label for="b' + c + i + '">' + s + ' <output id="b' + c + i + '-o"></output></label><input id="b' + c + i + '" type="number" min="0" max="999" value="' + com[c][i] + '"></div>'; });
      html += '<div class="stat"><div><b data-o="S' + c + '"></b><span>' + L.rich + '</span></div><div><b data-o="H' + c + '"></b><span>Shannon H′</span></div><div><b data-o="D' + c + '"></b><span>Simpson 1−D</span></div><div><b data-o="E' + c + '"></b><span>' + L.even + '</span></div></div></div>';
    });
    root.insertAdjacentHTML("beforeend", html + '</div><p class="note">H′ = −Σ pᵢ ln pᵢ · 1−D = 1 − Σ pᵢ² · ' + L.evenF + '</p><p class="kn-label">' + L.label + '</p>');
    function calc() {
      [0, 1].forEach(function (c) {
        var x = sp.map(function (_, i) { return Math.max(0, +root.querySelector("#b" + c + i).value || 0); }), N = x.reduce(function (a, b) { return a + b; }, 0), S = x.filter(function (v) { return v > 0; }).length, H = 0, D = 0;
        x.forEach(function (v, i) { var p = N ? v / N : 0; if (p > 0) { H -= p * Math.log(p); D += p * p; } root.querySelector("#b" + c + i + "-o").textContent = N ? Math.round(p * 100) + "%" : ""; });
        root.querySelector("[data-o=S" + c + "]").textContent = S;
        root.querySelector("[data-o=H" + c + "]").textContent = N ? nf(lang, H, 2) : "-";
        root.querySelector("[data-o=D" + c + "]").textContent = N ? nf(lang, 1 - D, 2) : "-";
        root.querySelector("[data-o=E" + c + "]").textContent = S > 1 ? nf(lang, H / Math.log(S), 2) : "-";
      });
    }
    root.querySelectorAll("input").forEach(function (i) { i.addEventListener("input", calc); }); calc();
  };

  // 7. Knowledge connections: isolated ideas become linked as information is added step by step
  V.connect = function (root, C) {
    var L = C.L, step = 0;
    root.insertAdjacentHTML("beforeend",
      '<div class="viz-grid"><div><svg id="' + C.svgId + '" viewBox="0 0 620 460" role="img" aria-label="' + L.aria + '"></svg></div>' +
      '<div><div class="info" aria-live="polite"><p>' + L.hint + '</p></div><div class="vrow"><button class="vbtn primary" data-next>' + L.next + '</button><button class="vbtn" data-reset>' + L.reset + '</button></div>' +
      '<p class="note" data-o="n"></p>' + (L.label ? '<p class="kn-label">' + L.label + '</p>' : '') + '</div></div>');
    var svg = root.querySelector("svg"), info = root.querySelector(".info"), gl = el("g", {}, svg), nodes = network(svg, { nodes: C.nodes, links: [] }, function (n) { infoBox(info, n); });
    svg.insertBefore(gl, svg.firstChild);
    function draw() {
      gl.innerHTML = ""; var deg = {};
      C.steps.slice(0, step).forEach(function (s, i) {
        s.links.forEach(function (l) {
          var a = C.nodes.find(function (n) { return n.id === l[0]; }), b = C.nodes.find(function (n) { return n.id === l[1]; });
          el("path", { d: "M" + a.x + " " + a.y + " L" + b.x + " " + b.y, "class": "link" + (i === step - 1 ? " is-on" : ""), "data-id": l[0] + "-" + l[1] }, gl);
          deg[l[0]] = (deg[l[0]] || 0) + 1; deg[l[1]] = (deg[l[1]] || 0) + 1;
        });
      });
      C.nodes.forEach(function (n) { var r = 36 + 4 * (deg[n.id] || 0); nodes[n.id].c.setAttribute("r", r); nodes[n.id].g.classList.toggle("is-on", (deg[n.id] || 0) > 0); });
      var total = 0; for (var k in deg) total += deg[k]; total /= 2;
      root.querySelector("[data-o=n]").textContent = total ? total + " / " + C.steps.reduce(function (a, s) { return a + s.links.length; }, 0) : "";
      root.querySelector("[data-next]").disabled = step >= C.steps.length;
      if (step) info.innerHTML = "<p>" + C.steps[step - 1].text + (step === C.steps.length ? "</p><p><b>" + L.done + "</b>" : "") + "</p>";
    }
    root.querySelector("[data-next]").onclick = function () { if (step < C.steps.length) { step++; draw(); } };
    root.querySelector("[data-reset]").onclick = function () { step = 0; info.innerHTML = "<p>" + L.hint + "</p>"; draw(); };
    draw();
  };

  // 8. Curiosity branches: follow questions outward from one observation, across subjects
  V.branch = function (root, C) {
    var L = C.L, T = C.tree, path = [];
    root.insertAdjacentHTML("beforeend", '<div class="branch"><p class="kn-label" style="margin-top:0">' + L.start + '</p><p class="branch__obs"><b>' + T.t + '</b></p><div data-lab></div><div data-cols></div>' +
      '<div class="stat"><div><b data-o="d">0</b><span>' + L.path + '</span></div><div><b data-o="s">0</b><span>' + L.subjects + '</span></div></div><p class="note" data-o="tags"></p><button class="vbtn" data-reset>' + L.reset + '</button></div>');
    var cols = root.querySelector("[data-cols]");
    if (C.lab) miniLab(root.querySelector("[data-lab]"), C.lab);
    function render() {
      cols.innerHTML = ""; var node = T, tags = [];
      for (var i = 0; i <= path.length; i++) {
        if (i > 0) { node = node.k[path[i - 1]]; tags.push(node.tag); var ans = document.createElement("div"); ans.className = "info"; ans.style.margin = ".6rem 0"; ans.innerHTML = "<p><span class='kn-tag'>" + node.tag + "</span></p><h3>" + node.t + "</h3><p>" + node.a + "</p>"; cols.appendChild(ans); }
        if (i === path.length) {
          if (node.k && node.k.length) {
            var g = document.createElement("div"); g.className = "vrow"; g.setAttribute("role", "group"); g.setAttribute("aria-label", L.pick);
            g.innerHTML = "<p style='width:100%;font-weight:600'>" + L.pick + "</p>";
            node.k.forEach(function (c, j) { var b = document.createElement("button"); b.className = "vbtn"; b.innerHTML = c.t + " <span class='kn-tag'>" + c.tag + "</span>"; b.onclick = function () { path.push(j); render(); var f = cols.lastElementChild.querySelector("button"); if (f) f.focus(); }; g.appendChild(b); });
            cols.appendChild(g);
          } else { var e = document.createElement("p"); e.className = "note"; e.textContent = L.end; cols.appendChild(e); }
        }
      }
      var uniq = tags.filter(function (t, i) { return tags.indexOf(t) === i; });
      root.querySelector("[data-o=d]").textContent = path.length; root.querySelector("[data-o=s]").textContent = uniq.length; root.querySelector("[data-o=tags]").textContent = uniq.join(" · ");
    }
    root.querySelector("[data-reset]").onclick = function () { path = []; render(); };
    render();
  };

  // Observation mini-labs: predict first (no wrong-answer penalty), then manipulate one variable.
  function miniLab(box, M) {
    var w = document.createElement("div"); w.className = "mlab"; box.appendChild(w);
    w.innerHTML = (M.photo ? '<img class="mlab__photo" src="' + PBASE + M.photo + '.jpg" alt="' + (M.photoAlt || "") + '">' : '') + '<p class="mlab__q">' + M.q + '</p><div class="vrow" role="group">' +
      (M.opts || []).map(function (o, i) { return '<button class="vbtn" data-p="' + i + '">' + o + '</button>'; }).join("") + '</div>' +
      '<p class="note" aria-live="polite" data-fb></p><div class="mlab__play" hidden></div>';
    var play = w.querySelector(".mlab__play");
    if (!M.opts) { w.querySelector(".vrow").remove(); w.querySelector("[data-fb]").remove(); play.hidden = false; LABS[M.mode](play, M); if (M.lesson) play.insertAdjacentHTML("beforeend", '<p class="mlab__lesson">' + M.lesson + '</p><p class="kn-label">' + M.model + '</p>'); return; }
    w.querySelectorAll("[data-p]").forEach(function (b) {
      b.onclick = function () {
        w.querySelectorAll("[data-p]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); x.disabled = true; });
        w.querySelector("[data-fb]").textContent = M.fb[+b.dataset.p];
        play.hidden = false; LABS[M.mode](play, M); if (M.lesson) play.insertAdjacentHTML("beforeend", '<p class="mlab__lesson">' + M.lesson + '</p><p class="kn-label">' + M.model + '</p>');
      };
    });
  }
  function mouldLab(p, M) {
    var temps = [{ t: 4, lag: 11, g: .55 }, { t: 12, lag: 3.4, g: 1.2 }, { t: 28, lag: 1.6, g: 2.3 }];
    var spots = [[45,55],[75,48],[58,82],[34,92],[85,90],[62,38],[48,105],[80,70]];
    p.innerHTML = '<div class="ctrl"><label for="ml-d">' + M.days + ' <output></output></label><input id="ml-d" type="range" min="0" max="10" step="0.1" value="0"></div>' +
      '<svg viewBox="0 0 390 170" role="img" aria-label="' + M.aria + '"></svg>';
    var svg = p.querySelector("svg"), sl = p.querySelector("input"), cs = [];
    temps.forEach(function (T, k) {
      var g = el("g", { transform: "translate(" + (10 + k * 128) + " 4)" }, svg);
      el("path", { d: "M8 52C8 18 30 6 60 6s52 12 52 46l-6 76H14z", fill: "#C98B4B" }, g);
      el("path", { d: "M16 54C16 26 34 15 60 15s44 11 44 39l-5 66H21z", fill: "#F4DFB4" }, g);
      var sg = el("g", {}, g), cc = spots.map(function (s) { return el("circle", { cx: s[0], cy: s[1], r: 0, "class": "mould" }, sg); });
      var lab = el("text", { x: 60, y: 146, "text-anchor": "middle", "class": "mlab__t" }, g); lab.textContent = M.places[k] + " · " + T.t + " °C";
      var pc = el("text", { x: 60, y: 162, "text-anchor": "middle", "class": "mlab__pc" }, g);
      cs.push({ T: T, cc: cc, pc: pc });
    });
    function draw() {
      var d = +sl.value; p.querySelector("output").textContent = nf(M.lang, d, 1);
      cs.forEach(function (c) {
        var area = 0;
        c.cc.forEach(function (ci, i) { var st = c.T.lag + i * .7, r = d > st ? Math.min(16, c.T.g * 3.2 * (d - st)) : 0; ci.setAttribute("r", r); area += Math.PI * r * r; });
        c.pc.textContent = M.cover + " " + Math.min(100, Math.round(area / 85)) + "%";
      });
    }
    sl.addEventListener("input", draw); draw();
  }
  function plantLab(p, M) {
    p.innerHTML = '<div class="ctrl"><label for="ml-w">' + M.every + ' <output></output></label><input id="ml-w" type="range" min="1" max="10" step="1" value="1"></div>' +
      '<div class="mlab__row"><svg viewBox="0 0 160 170" role="img" aria-label="' + M.aria + '"></svg><p class="note" aria-live="polite" data-s></p></div>';
    var svg = p.querySelector("svg"), sl = p.querySelector("input");
    var stem = el("path", { fill: "none", stroke: "#4E7A45", "stroke-width": 4, "stroke-linecap": "round" }, svg);
    var leaves = [0, 1, 2, 3].map(function () { return el("ellipse", { rx: 17, ry: 7, fill: "#6FA05E" }, svg); });
    el("path", { d: "M40 118h80l-8 46H48z", fill: "#C46A43" }, svg);
    var soil = el("rect", { x: 42, y: 114, width: 76, height: 8, rx: 3 }, svg);
    function draw() {
      var n = +sl.value, h = Math.exp(-Math.pow((n - 5.5) / 2.4, 2)), wet = 1 - (n - 1) / 9;
      p.querySelector("output").textContent = n;
      var droop = (1 - h) * 55, top = 40 + (1 - h) * 22;
      stem.setAttribute("d", "M80 116 Q78 80 " + (80 + (1 - h) * 14) + " " + top);
      leaves.forEach(function (lf, i) {
        var side = i % 2 ? 1 : -1, y = 100 - i * 16 + (1 - h) * i * 4, ang = side * (-25 + droop);
        lf.setAttribute("transform", "translate(" + (80 + side * 16) + " " + y + ") rotate(" + ang + ")");
        lf.setAttribute("fill", h > .6 ? "#6FA05E" : h > .3 ? "#9BAA55" : "#C2B25A");
      });
      soil.setAttribute("fill", wet > .7 ? "#3B2A1E" : wet > .3 ? "#6B4A32" : "#A88866");
      p.querySelector("[data-s]").textContent = n <= 2 ? M.wet : n >= 9 ? M.dry : M.ok;
    }
    sl.addEventListener("input", draw); draw();
  }
  function bars(svg, rows, max) { // rows: [{label, v, c}]
    svg.innerHTML = ""; rows.forEach(function (r, i) {
      var y = 8 + i * 34; el("text", { x: 0, y: y + 15, "class": "mlab__t" }, svg).textContent = r.label;
      el("rect", { x: 150, y: y, width: 230, height: 22, rx: 11, fill: "#EEF0EC" }, svg);
      el("rect", { x: 150, y: y, width: Math.max(4, 230 * r.v / (max || 1)), height: 22, rx: 11, fill: r.c || "var(--forest)", "class": "mlab__bar" }, svg);
    });
  }
  function tiltLab(p, M) {
    p.innerHTML = '<div class="ctrl"><label for="ml-t">' + M.tilt + ' <output></output></label><input id="ml-t" type="range" min="0" max="45" step="0.5" value="23.5"></div>' +
      '<svg viewBox="0 0 400 190" role="img" aria-label="' + M.aria + '"></svg><p class="note" aria-live="polite" data-s></p>';
    var svg = p.querySelector("svg"), sl = p.querySelector("input");
    function sun(elev, col, lbl, hrs) {
      var a = elev * Math.PI / 180, x = 200 - Math.cos(a) * 150, y = 160 - Math.sin(a) * 150;
      el("line", { x1: 200, y1: 160, x2: x, y2: y, stroke: col, "stroke-width": 2, "stroke-dasharray": "4 4" }, svg);
      el("circle", { cx: x, cy: y, r: 13, fill: col, "class": "mlab__sun" }, svg);
      el("text", { x: x + 18, y: y + 4, "class": "mlab__t" }, svg).textContent = lbl + " " + Math.round(elev) + "° · " + nf(M.lang, hrs, 1) + " h";
    }
    function hours(dec) { var c = -Math.tan(45 * Math.PI / 180) * Math.tan(dec * Math.PI / 180); return 2 * Math.acos(clamp(c, -1, 1)) * 180 / Math.PI / 15; }
    function draw() {
      var t = +sl.value; p.querySelector("output").textContent = nf(M.lang, t, 1) + "°"; svg.innerHTML = "";
      el("rect", { x: 0, y: 160, width: 400, height: 30, fill: "#7FA36B", rx: 6 }, svg);
      el("path", { d: "M194 160l6-16 6 16z", fill: "#142B3D" }, svg);
      sun(45 + t, "#E2A93B", M.summer, hours(t)); sun(Math.max(1, 45 - t), "#5D8CB3", M.winter, hours(-t));
      p.querySelector("[data-s]").textContent = t < 1 ? M.none : t > 35 ? M.big : M.ok;
    }
    sl.addEventListener("input", draw); draw();
  }
  function forgetLab(p, M) {
    p.innerHTML = '<div class="ctrl"><label for="ml-r">' + M.rev + ' <output></output></label><input id="ml-r" type="range" min="0" max="4" step="1" value="0"></div>' +
      '<svg viewBox="0 0 400 180" role="img" aria-label="' + M.aria + '"></svg><p class="note" aria-live="polite" data-s></p>';
    var svg = p.querySelector("svg"), sl = p.querySelector("input"), RV = [1, 3, 7, 14];
    function draw() {
      var n = +sl.value, d = "", S = 1.3, last = 0, X = function (t) { return 30 + t * 12; }, Y = function (r) { return 150 - r * 130; };
      p.querySelector("output").textContent = n; svg.innerHTML = "";
      el("line", { x1: 30, y1: 150, x2: 395, y2: 150, stroke: "#C9CFC6" }, svg);
      el("text", { x: 30, y: 168, "class": "mlab__t" }, svg).textContent = M.day0;
      el("text", { x: 395, y: 168, "text-anchor": "end", "class": "mlab__t" }, svg).textContent = M.day30;
      var r = 1;
      for (var t = 0; t <= 30; t += 0.25) {
        var i = RV.indexOf(t); if (i > -1 && i < n) { d += "L" + X(t) + " " + Y(r); last = t; S *= 2.6; el("circle", { cx: X(t), cy: Y(1), r: 4, fill: "var(--terracotta)" }, svg); }
        r = Math.exp(-(t - last) / S); d += (t ? "L" : "M") + X(t) + " " + Y(r);
      }
      el("path", { d: d, fill: "none", stroke: "var(--forest)", "stroke-width": 3, "stroke-linejoin": "round", "class": "mlab__line" }, svg);
      p.querySelector("[data-s]").textContent = M.after.replace("{p}", Math.round(r * 100));
    }
    sl.addEventListener("input", draw); draw();
  }
  function cascadeLab(p, M) {
    p.innerHTML = '<div class="ctrl"><label for="ml-c">' + M.wolves + ' <output></output></label><input id="ml-c" type="range" min="0" max="100" step="5" value="0"></div>' +
      '<svg viewBox="0 0 390 140" role="img" aria-label="' + M.aria + '"></svg><p class="note" aria-live="polite" data-s></p>';
    var svg = p.querySelector("svg"), sl = p.querySelector("input");
    function draw() {
      var w = +sl.value / 100; p.querySelector("output").textContent = Math.round(w * 100) + "%";
      bars(svg, [{ label: M.rows[0], v: w, c: "#4A5A6A" }, { label: M.rows[1], v: 1 - .55 * w, c: "#B8892B" }, { label: M.rows[2], v: .2 + .75 * w, c: "#587361" }, { label: M.rows[3], v: .25 + .7 * w, c: "#2F7F7C" }], 1);
      p.querySelector("[data-s]").textContent = w < .2 ? M.low : w > .7 ? M.high : M.mid;
    }
    sl.addEventListener("input", draw); draw();
  }
  function chunkLab(p, M) {
    p.innerHTML = '<div class="vrow" role="group"><button class="vbtn" data-k="0" aria-pressed="true">' + M.real + '</button><button class="vbtn" data-k="1" aria-pressed="false">' + M.rand + '</button></div>' +
      '<div class="mlab__row"><svg class="mlab__board" viewBox="0 0 160 160" role="img" aria-label="' + M.aria + '"></svg><svg viewBox="0 0 390 72" style="flex:1;min-width:220px"></svg></div><p class="note" aria-live="polite" data-s></p>';
    var b = p.querySelector(".mlab__board"), ch = p.querySelectorAll("svg")[1];
    var REAL = [[0,0],[1,0],[2,0],[4,0],[5,0],[7,0],[0,1],[1,1],[2,1],[5,1],[6,1],[7,1],[3,2],[2,2],[4,3],[3,4],[0,6],[1,6],[2,6],[5,6],[6,6],[7,6],[0,7],[4,7],[6,7]];
    var RAND = [[3,0],[6,0],[0,2],[5,2],[7,2],[1,3],[2,3],[6,3],[0,4],[4,4],[7,4],[1,5],[3,5],[5,5],[6,5],[2,6],[4,6],[7,6],[0,7],[1,7],[3,7],[5,7],[2,1],[4,2],[6,4]];
    function draw(k) {
      b.innerHTML = "";
      for (var i = 0; i < 64; i++) el("rect", { x: (i % 8) * 20, y: Math.floor(i / 8) * 20, width: 20, height: 20, fill: (i + Math.floor(i / 8)) % 2 ? "#B98A5E" : "#EAD7B7" }, b);
      (k ? RAND : REAL).forEach(function (q, i) { el("circle", { cx: q[0] * 20 + 10, cy: q[1] * 20 + 10, r: 6.5, fill: q[1] < 4 ? "#1D2A35" : "#FFFFFF", stroke: "#1D2A35", "stroke-width": 1.4, "class": "mlab__piece", style: "animation-delay:" + i * 18 + "ms" }, b); });
      bars(ch, [{ label: M.expert, v: k ? 3 : 16, c: "var(--forest)" }, { label: M.novice, v: k ? 3 : 4, c: "#B8892B" }], 25);
      ch.querySelectorAll("rect.mlab__bar").forEach(function (r, i) { el("text", { x: 386, y: 8 + i * 34 + 15, "text-anchor": "end", "class": "mlab__pc" }, ch).textContent = (k ? 3 : [16, 4][i]) + "/25"; });
      p.querySelector("[data-s]").textContent = k ? M.randNote : M.realNote;
      p.querySelectorAll("[data-k]").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.k == k); });
    }
    p.querySelectorAll("[data-k]").forEach(function (x) { x.onclick = function () { draw(+x.dataset.k); }; }); draw(0);
  }
  function radarLab(p, M) {
    p.innerHTML = '<div class="vrow" role="group">' + M.acts.map(function (a, i) { return '<button class="vbtn" data-a="' + i + '">' + a.n + '</button>'; }).join("") + '</div>' +
      '<svg viewBox="0 0 320 250" role="img" aria-label="' + M.aria + '"></svg><p class="note" aria-live="polite" data-s></p>';
    var svg = p.querySelector("svg"), N = M.axes.length, cx = 160, cy = 125, R = 88;
    function pt(i, r) { var a = -Math.PI / 2 + i * 2 * Math.PI / N; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
    for (var k = 1; k <= 3; k++) el("polygon", { points: M.axes.map(function (_, i) { return pt(i, R * k / 3).join(","); }).join(" "), fill: "none", stroke: "#DDE2DA" }, svg);
    M.axes.forEach(function (a, i) { var q = pt(i, R + 20); el("text", { x: q[0], y: q[1] + 4, "text-anchor": "middle", "class": "mlab__t" }, svg).textContent = a; });
    var poly = el("polygon", { fill: "color-mix(in srgb,var(--terracotta) 30%,transparent)", stroke: "var(--terracotta)", "stroke-width": 2.5, "stroke-linejoin": "round", "class": "mlab__radar" }, svg);
    function draw(j) {
      var v = M.acts[j].v; poly.setAttribute("points", v.map(function (x, i) { return pt(i, R * x / 3).join(","); }).join(" "));
      p.querySelector("[data-s]").textContent = M.acts[j].t;
      p.querySelectorAll("[data-a]").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.a == j); });
    }
    p.querySelectorAll("[data-a]").forEach(function (x) { x.onclick = function () { draw(+x.dataset.a); }; }); draw(0);
  }
  function passLab(p, M) {
    var N = M.axes.length, v = M.v.slice();
    p.innerHTML = '<div class="mlab__row"><svg class="mlab__pent" viewBox="0 0 320 260" role="img" aria-label="' + M.aria + '"></svg><div style="flex:1;min-width:200px">' +
      M.axes.map(function (a, i) { return '<div class="ctrl"><label for="pl-' + i + '-' + N + '">' + a + ' <output></output></label><input id="pl-' + i + '-' + N + '" type="range" min="0" max="10" step="1" value="' + v[i] + '" data-i="' + i + '"></div>'; }).join("") +
      '</div></div><p class="note" aria-live="polite" data-s></p>';
    var svg = p.querySelector("svg"), cx = 160, cy = 132, R = 92;
    function pt(i, r) { var a = -Math.PI / 2 + i * 2 * Math.PI / N; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
    function ring(f, attrs) { return el("polygon", Object.assign({ points: M.axes.map(function (_, i) { return pt(i, R * f).join(","); }).join(" ") }, attrs), svg); }
    ring(1, { fill: "none", stroke: "#DDE2DA" }); ring(.5, { fill: "color-mix(in srgb,var(--forest) 10%,transparent)", stroke: "var(--forest)", "stroke-dasharray": "4 4", "stroke-width": 1.5 });
    M.axes.forEach(function (a, i) { var q = pt(i, R + 22); el("text", { x: q[0], y: q[1] + 4, "text-anchor": "middle", "class": "mlab__t" }, svg).textContent = a; });
    el("line", { x1: 8, y1: 252, x2: 30, y2: 252, stroke: "var(--forest)", "stroke-dasharray": "4 4", "stroke-width": 1.5 }, svg); el("text", { x: 36, y: 256, "class": "mlab__t" }, svg).textContent = M.pass;
    var poly = el("polygon", { "stroke-width": 2.5, "stroke-linejoin": "round", "class": "mlab__radar" }, svg), dots = M.axes.map(function () { return el("circle", { r: 5 }, svg); });
    function draw() {
      var low = [];
      p.querySelectorAll("input").forEach(function (x) { var i = +x.dataset.i; v[i] = +x.value; x.previousElementSibling.querySelector("output").textContent = v[i] + "/10"; if (v[i] < 5) low.push(i); });
      var c = low.length ? "#B8892B" : "var(--forest)";
      poly.setAttribute("points", v.map(function (x, i) { return pt(i, R * Math.max(x, .3) / 10).join(","); }).join(" "));
      poly.setAttribute("fill", "color-mix(in srgb," + c + " 30%,transparent)"); poly.setAttribute("stroke", c);
      dots.forEach(function (d, i) { var q = pt(i, R * Math.max(v[i], .3) / 10); d.setAttribute("cx", q[0]); d.setAttribute("cy", q[1]); d.setAttribute("fill", v[i] < 5 ? "#B8892B" : "var(--forest)"); });
      var s = p.querySelector("[data-s]");
      s.innerHTML = low.length ? M.low.replace("{a}", low.map(function (i) { return M.axes[i]; }).join(", ")) + "<br>" + low.map(function (i) { return "• " + M.tips[i]; }).join("<br>") : M.ok;
    }
    p.querySelectorAll("input").forEach(function (x) { x.addEventListener("input", draw); }); draw();
  }
  function budgetLab(p, M) {
    var C = ["#4A5A6A", "#C0563B", "#2F7F7C", "#587361", "#B8892B", "#7A5C8E"], F = [.5, .1, .1, .1, .1, .1];
    p.innerHTML = '<div class="ctrl"><label for="bl-i">' + M.inc + ' <output></output></label><input id="bl-i" type="range" min="1000" max="8000" step="100" value="3000"></div>' +
      '<svg viewBox="0 0 390 60" style="width:100%;max-width:none" role="img" aria-label="' + M.aria + '"></svg><div class="mlab__legend" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:.5rem;margin-top:.5rem"></div>';
    var svg = p.querySelector("svg"), sl = p.querySelector("input"), lg = p.querySelector(".mlab__legend"), x = 0;
    F.forEach(function (f, i) { el("rect", { x: x + 1, y: 6, width: 390 * f - 2, height: 48, rx: 6, fill: C[i], "class": "mlab__bar" }, svg); el("text", { x: x + 195 * f, y: 36, "text-anchor": "middle", fill: "#fff", "font-weight": 700, "font-size": 14 }, svg).textContent = f * 100 + "%"; x += 390 * f; });
    function draw() {
      var I = +sl.value; p.querySelector("output").textContent = M.cur + I.toLocaleString();
      lg.innerHTML = M.parts.map(function (a, i) { return '<div style="border-left:5px solid ' + C[i] + ';padding:.2rem .6rem"><strong>' + a[0] + ' · ' + M.cur + Math.round(I * F[i]).toLocaleString() + '</strong><br><small>' + a[1] + '</small></div>'; }).join("");
    }
    sl.addEventListener("input", draw); draw();
  }
  function whysLab(p, M) {
    p.innerHTML = '<div data-w></div><div class="vrow"><button class="vbtn" data-n>' + M.next + '</button><button class="vbtn" data-r>' + M.reset + '</button></div><p class="note" aria-live="polite" data-s></p>';
    var w = p.querySelector("[data-w]"), n = 0;
    function add(f) {
      if (n >= 6) return;
      var id = "wy-" + Math.random().toString(36).slice(2, 7), lab = n ? n + ". " + M.why : M.start;
      w.insertAdjacentHTML("beforeend", '<div class="ctrl" style="margin-left:' + n * 0.9 + 'rem"><label for="' + id + '">' + lab + '</label><input id="' + id + '" type="text" maxlength="140" style="width:100%"></div>');
      if (f) w.lastElementChild.querySelector("input").focus(); n++;
      if (n === 6) { p.querySelector("[data-n]").disabled = true; p.querySelector("[data-s]").textContent = M.done; }
    }
    p.querySelector("[data-n]").onclick = function () { add(1); };
    p.querySelector("[data-r]").onclick = function () { w.innerHTML = ""; n = 0; p.querySelector("[data-n]").disabled = false; p.querySelector("[data-s]").textContent = ""; add(1); };
    add();
  }
  var LABS = { pass: passLab, budget: budgetLab, whys: whysLab, plant: plantLab, mould: mouldLab, tilt: tiltLab, forget: forgetLab, cascade: cascadeLab, chunk: chunkLab, radar: radarLab };
  V.observe = function (root, C) { miniLab(root, C.lab); };

  // 9. Values and attention: paired bars, chosen values only, no score
  V.values = function (root, C) {
    var L = C.L, chosen = [], imp = {}, att = {};
    var chips = L.values.map(function (v, i) { return '<button class="vbtn" data-v="' + i + '" aria-pressed="false">' + v + '</button>'; }).join("");
    root.insertAdjacentHTML("beforeend", '<p style="font-weight:600">' + L.choose + '</p><div class="vrow" role="group">' + chips + '</div>' +
      '<div class="viz-grid"><div data-sl></div><div><svg viewBox="0 0 420 320" role="img" aria-label="' + L.aria + '"></svg><div class="legend"><span><i style="background:var(--navy)"></i>' + L.legend_i + '</span><span><i style="background:var(--terracotta)"></i>' + L.legend_a + '</span></div><p class="note" aria-live="polite" data-o="msg"></p></div></div>' +
      '<div class="vrow"><button class="vbtn" data-reset>' + L.reset + '</button></div><p class="kn-label">' + L.label + '</p>');
    var sl = root.querySelector("[data-sl]"), svg = root.querySelector("svg");
    function build() {
      sl.innerHTML = "";
      chosen.forEach(function (i) {
        sl.insertAdjacentHTML("beforeend", '<h3 style="font-size:var(--step-0);margin-top:.8rem">' + L.values[i] + '</h3>' + slider("vi" + i, L.imp, 0, 10, 1, imp[i]) + slider("va" + i, L.att, 0, 10, 1, att[i]));
        root.querySelector("#vi" + i).oninput = function (e) { imp[i] = +e.target.value; draw(); };
        root.querySelector("#va" + i).oninput = function (e) { att[i] = +e.target.value; draw(); };
      });
      draw();
    }
    function draw() {
      svg.innerHTML = ""; var msg = root.querySelector("[data-o=msg]");
      if (!chosen.length) { msg.textContent = L.none; return; }
      var bh = Math.min(22, 280 / chosen.length / 2.6);
      chosen.forEach(function (i, k) {
        var y = 10 + k * (bh * 2.6);
        var t = el("text", { x: 0, y: y + bh, "font-size": 12, fill: "var(--ink)" }, svg); t.textContent = L.values[i];
        el("rect", { x: 140, y: y, width: 26 * imp[i], height: bh, fill: "var(--navy)", rx: 3 }, svg);
        el("rect", { x: 140, y: y + bh + 2, width: 26 * att[i], height: bh, fill: "var(--terracotta)", rx: 3 }, svg);
        root.querySelector("#vi" + i + "-o").textContent = imp[i]; root.querySelector("#va" + i + "-o").textContent = att[i];
      });
      var gaps = chosen.map(function (i) { return { i: i, g: imp[i] - att[i] }; }).filter(function (x) { return Math.abs(x.g) >= 3; }).sort(function (a, b) { return Math.abs(b.g) - Math.abs(a.g); });
      msg.textContent = gaps.length ? L.notice + " " + gaps.slice(0, 3).map(function (x) { return L.values[x.i]; }).join(", ") : L.match;
    }
    root.querySelectorAll("[data-v]").forEach(function (b) {
      b.onclick = function () {
        var i = +b.dataset.v, k = chosen.indexOf(i);
        if (k > -1) chosen.splice(k, 1); else if (chosen.length < 6) { chosen.push(i); imp[i] = imp[i] === undefined ? 7 : imp[i]; att[i] = att[i] === undefined ? 5 : att[i]; }
        b.setAttribute("aria-pressed", String(chosen.indexOf(i) > -1)); build();
      };
    });
    root.querySelector("[data-reset]").onclick = function () { chosen = []; imp = {}; att = {}; root.querySelectorAll("[data-v]").forEach(function (b) { b.setAttribute("aria-pressed", "false"); }); build(); };
    build();
  };


  // 12. The Double Burger Method: infographic-style, five layers, loop between questioning and revising
  V.burger = function (root, C) {
    var L = C.L, loops = 0;
    // shapes drawn around their own centre (0,0); placed per layer
    var shapes = [
      '<path d="M-140 14c0-14 60-22 140-22s140 8 140 22c0 14-8 24-30 24h-220c-22 0-30-10-30-24z" fill="#e58f2c" stroke="#5a2e12" stroke-width="4"/>',
      '<path d="M-132 8c0-16 60-24 132-24s132 8 132 24c0 14-12 18-24 18-12 0-14 8-38 8s-26-8-70-8-46 8-70 8-26-8-38-8c-12 0-24-4-24-18z" fill="#7a4526" stroke="#4a2410" stroke-width="4"/><path d="M-128 -2c40-10 70 2 128 2s88-12 128-2" fill="none" stroke="#fcc944" stroke-width="11" stroke-linecap="round"/>',
      '<ellipse cx="0" cy="0" rx="140" ry="17" fill="#f7e3a8" stroke="#c9822f" stroke-width="4"/><g fill="#e6a23c"><ellipse cx="-60" cy="-2" rx="9" ry="3"/><ellipse cx="20" cy="3" rx="8" ry="3"/><ellipse cx="80" cy="-3" rx="7" ry="2.5"/></g>',
      '<path d="M-132 8c0-16 60-24 132-24s132 8 132 24c0 14-12 18-24 18-12 0-14 8-38 8s-26-8-70-8-46 8-70 8-26-8-38-8c-12 0-24-4-24-18z" fill="#7a4526" stroke="#4a2410" stroke-width="4"/><path d="M-128 -2c40-10 70 2 128 2s88-12 128-2" fill="none" stroke="#fcc944" stroke-width="11" stroke-linecap="round"/>',
      '<path d="M-136 22c0-52 60-68 136-68s136 16 136 68c0 8-40 12-136 12S-136 30-136 22z" fill="#f4b04c" stroke="#5a2e12" stroke-width="4"/><g fill="#fff3d0"><ellipse cx="-60" cy="-16" rx="8" ry="4" transform="rotate(-20 -60 -16)"/><ellipse cx="0" cy="-28" rx="8" ry="4"/><ellipse cx="60" cy="-14" rx="8" ry="4" transform="rotate(20 60 -14)"/><ellipse cx="-30" cy="5" rx="8" ry="4"/><ellipse cx="35" cy="6" rx="8" ry="4"/></g>'];
    var ys = [452, 362, 272, 182, 78];
    var svg = '<svg id="' + C.svgId + '" class="burger__art" viewBox="0 0 780 520" role="group" aria-label="' + L.aria + '">' +
      '<ellipse cx="190" cy="500" rx="150" ry="10" fill="#ecdcb4"/>';
    [4, 3, 2, 1, 0].forEach(function (i) {
      var d = L.layers[i], ai = d.who === "ai", y = ys[i], c = ai ? "#c23b22" : "#17382f";
      svg += '<g data-i="' + i + '" data-id="l' + i + '" tabindex="-1"><g class="shape" transform="translate(190 ' + y + ')">' + shapes[i] + '</g>' +
        '<path d="M345 ' + y + 'H405" stroke="#17382f" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round"/>' +
        '<circle cx="438" cy="' + y + '" r="24" fill="' + c + '"/><text x="438" y="' + (y + 9) + '" text-anchor="middle" font-size="26" font-weight="800" fill="#fff">' + (i + 1) + '</text>' +
        '<text class="burger__t" x="480" y="' + (y - 2) + '" font-size="30" font-weight="800" fill="' + c + '">' + d.name + '</text>' +
        '<text x="480" y="' + (y + 28) + '" font-size="20" fill="#17382f">' + d.short + '</text></g>';
    });
    svg += '<path d="M392 232C372 252 372 292 392 312" fill="none" stroke="#17382f" stroke-width="3" stroke-linecap="round" display="none"/></svg>';
    var pills = '<ol class="burger__stack burger__sr" role="list">' + [4, 3, 2, 1, 0].map(function (i) {
      var s = L.layers[i];
      return '<li><button class="burger__layer ' + s.who + '" data-i="' + i + '" aria-pressed="false"><b>' + (i + 1) + '. ' + s.name + '</b> ' + s.short + '</button></li>';
    }).join("") + '</ol>';
    root.insertAdjacentHTML("beforeend",
      '<div class="burger burger--info"><div class="burger__head"><span class="burger__chk"></span><span class="burger__kick">' + L.kicker + '</span><span class="burger__chk"></span></div>' +
      '<h3 class="burger__h">' + L.heading + '</h3>' + svg + pills +
      '<div class="burger__side"><div class="info" aria-live="polite" data-o="info"></div><div class="vrow"><button class="vbtn primary" data-loop>' + L.loop + '</button></div><p class="kn-label" data-o="loops"></p></div>' +
      '<div class="burger__banner">' + L.banner + '</div><div class="burger__strip">' + L.strip + '</div></div><p class="kn-label">' + L.label + '</p>');
    var info = root.querySelector("[data-o=info]"), btns = root.querySelectorAll(".burger__layer"), parts = root.querySelectorAll(".burger__art g[data-i]");
    function show(i) {
      var s = L.layers[i];
      btns.forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.i === i)); });
      parts.forEach(function (g) { g.classList.toggle("on", +g.dataset.i === i); });
      info.innerHTML = '<h4>' + (i + 1) + '. ' + s.name + ' <span class="burger__tag ' + s.who + '">' + (s.who === "me" ? L.me : L.ai) + '</span></h4><p>' + s.text + '</p>' +
        (s.qs ? '<ul>' + s.qs.map(function (q) { return '<li>' + q + '</li>'; }).join("") + '</ul>' : "");
    }
    btns.forEach(function (b) { b.onclick = function () { show(+b.dataset.i); }; });
    parts.forEach(function (g) { g.onclick = function () { show(+g.dataset.i); }; });
    root.querySelector("[data-loop]").onclick = function () {
      loops++; show(2);
      [1, 2].forEach(function (i) { parts[4 - i].classList.add("is-loop"); });
      setTimeout(function () { parts.forEach(function (g) { g.classList.remove("is-loop"); }); }, 1500);
      root.querySelector("[data-o=loops]").textContent = L.loops.replace("{n}", loops);
    };
    show(4);
  };

  // 10. Conversation scenario: first interpretation, questions, reconsideration
  V.scenario = function (root, C) {
    var S = C.S, L = C.L, first = null, asked = [];
    root.insertAdjacentHTML("beforeend", '<p>' + S.setup + '</p><blockquote class="info" style="font-size:1.15rem"><b>' + L.them + ':</b> ' + S.quote + '</blockquote><div data-s></div><p class="kn-label">' + L.label + '</p>');
    var box = root.querySelector("[data-s]");
    function group(title, opts, on, pressed) {
      var g = document.createElement("div"); g.className = "vrow"; g.setAttribute("role", "group"); g.setAttribute("aria-label", title);
      g.innerHTML = "<p style='width:100%;font-weight:600;margin-top:.8rem'>" + title + "</p>";
      opts.forEach(function (o, i) { var b = document.createElement("button"); b.className = "vbtn"; b.textContent = o; b.setAttribute("aria-pressed", String(pressed(i))); b.onclick = function () { on(i); }; g.appendChild(b); });
      return g;
    }
    function render() {
      box.innerHTML = "";
      box.appendChild(group(S.q1, S.interps, function (i) { if (first === null) { first = i; render(); } }, function (i) { return i === first; }));
      if (first === null) return;
      box.appendChild(group(S.q2, S.asks.map(function (a) { return a.q; }), function (i) { if (asked.indexOf(i) < 0) asked.push(i); render(); }, function (i) { return asked.indexOf(i) > -1; }));
      asked.forEach(function (i) {
        var a = S.asks[i], d = document.createElement("div"); d.className = "info"; d.style.margin = ".6rem 0";
        d.innerHTML = "<p><b>" + L.you + ":</b> " + a.q + "</p><p><b>" + L.them + ":</b> " + a.a + "</p><p class='note'>" + a.note + "</p>"; box.appendChild(d);
      });
      if (asked.length) {
        box.appendChild(group(S.after, S.interps, function (i) { var r = box.querySelector("[data-r]"); r.hidden = false; r.focus(); }, function () { return false; }));
        var r = document.createElement("p"); r.className = "info"; r.dataset.r = ""; r.tabIndex = -1; r.hidden = true; r.innerHTML = "<b>" + S.reflect + "</b>"; box.appendChild(r);
        var b = document.createElement("button"); b.className = "vbtn"; b.textContent = L.reset; b.style.marginTop = ".6rem"; b.onclick = function () { first = null; asked = []; render(); }; box.appendChild(b);
      }
    }
    render();
  };

  // 11. Coin intuition: predict, toss ten with a 3D coin, then reveal what chance really does
  V.coin = function (root, C) {
    var L = C.L, lang = C.lang, sets = [], busy = false;
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.getAttribute("data-reduced-motion") === "on";
    var guesses = L.oddsOpts.map(function (o, i) { return '<button class="vbtn" data-g="' + i + '" aria-pressed="false">' + o + '</button>'; }).join("");
    root.insertAdjacentHTML("beforeend",
      '<div class="coin-stage"><div class="coin-wrap"><div class="coin" aria-hidden="true"><div class="coin__face coin__h">' + L.hShort + '</div><div class="coin__face coin__t">' + L.tShort + '</div></div><div class="coin-shadow" aria-hidden="true"></div></div>' +
      '<div class="coin-panel"><p class="kn-label" style="margin-top:0">' + L.step1 + '</p><p style="font-weight:600">' + L.qOdds + '</p><div class="vrow" role="group">' + guesses + '</div>' +
      '<div class="vrow" style="margin-top:1rem"><button class="vbtn primary" data-toss disabled>' + L.toss + '</button></div><p class="note" data-o="hint">' + L.pickFirst + '</p></div></div>' +
      '<div class="coin-row" aria-live="polite" data-o="row"></div><div data-o="reveal"></div>');
    var coin = root.querySelector(".coin"), row = root.querySelector("[data-o=row]"), rev = root.querySelector("[data-o=reveal]"), btn = root.querySelector("[data-toss]"), guess = null, angle = 0;
    root.querySelectorAll("[data-g]").forEach(function (b) { b.onclick = function () { guess = +b.dataset.g; root.querySelectorAll("[data-g]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); btn.disabled = false; root.querySelector("[data-o=hint]").textContent = L.ready; }; });
    function flip(h) {
      return new Promise(function (res) {
        var target = angle + 1440 + ((h ? 0 : 180) - (angle + 1440) % 360 + 360) % 360; angle = target;
        if (reduce || !coin.animate) { coin.style.transform = "rotateX(" + angle + "deg)"; return setTimeout(res, 120); }
        var a = coin.animate([{ transform: "translateY(0) rotateX(" + (angle - 1440) + "deg)" }, { transform: "translateY(-120px) rotateX(" + (angle - 720) + "deg)", offset: .5 }, { transform: "translateY(0) rotateX(" + angle + "deg)" }],
          { duration: 700, easing: "cubic-bezier(.33,.1,.3,1)" });
        root.querySelector(".coin-shadow").animate([{ transform: "scale(1)", opacity: .35 }, { transform: "scale(.55)", opacity: .15, offset: .5 }, { transform: "scale(1)", opacity: .35 }], { duration: 700 });
        a.onfinish = function () { coin.style.transform = "rotateX(" + angle + "deg)"; res(); };
      });
    }
    function longest(s) { var m = 1, c = 1, st = 0, bs = 0; for (var i = 1; i < s.length; i++) { if (s[i] === s[i - 1]) { c++; if (c > m) { m = c; bs = i - c + 1; } } else c = 1; } return { len: m, start: bs }; }
    btn.onclick = function () {
      if (busy) return; busy = true; btn.disabled = true; row.innerHTML = ""; var s = [];
      (function next(i) {
        if (i === 10) { busy = false; btn.disabled = false; btn.textContent = L.again; sets.push(s); reveal(s); return; }
        var h = Math.random() < 0.5; s.push(h);
        flip(h).then(function () { var chip = document.createElement("span"); chip.className = "coin-chip" + (h ? " is-h" : ""); chip.textContent = h ? L.hShort : L.tShort; chip.title = h ? L.heads : L.tails; row.appendChild(chip); next(i + 1); });
      })(0);
    };
    function reveal(s) {
      var heads = s.filter(Boolean).length, st = longest(s), chips = row.children;
      for (var i = st.start; i < st.start + st.len && st.len >= 3; i++) chips[i].classList.add("is-streak");
      var five = sets.filter(function (x) { return x.filter(Boolean).length === 5; }).length;
      var binom = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1];
      var bars = binom.map(function (b, k) { var hgt = b / 252 * 90; return '<rect x="' + (k * 36 + 4) + '" y="' + (100 - hgt) + '" width="28" height="' + hgt + '" rx="3" fill="' + (k === heads ? "var(--terracotta)" : k === 5 ? "var(--forest)" : "var(--sage)") + '"/><text x="' + (k * 36 + 18) + '" y="116" text-anchor="middle" font-size="11" fill="var(--ink-2)">' + k + '</text>'; }).join("");
      rev.innerHTML =
        '<div class="insights">' +
        '<div class="insight"><span class="insight__n">' + heads + '/10</span><h3>' + L.r1h.replace("{h}", heads) + '</h3><p>' + (heads === 5 ? L.r1five : L.r1not) + '</p></div>' +
        '<div class="insight"><span class="insight__n">' + (guess === 2 ? "✓ " : "") + '25%</span><h3>' + L.r2h + '</h3><p>' + L.r2p + (guess === 2 ? " " + L.r2right : " " + L.r2wrong) + '</p>' +
          '<svg viewBox="0 0 400 122" role="img" aria-label="' + L.r2aria + '">' + bars + '</svg><p class="note">' + L.r2note + '</p></div>' +
        '<div class="insight"><span class="insight__n">' + st.len + '</span><h3>' + L.r3h.replace("{n}", st.len) + '</h3><p>' + L.r3p + '</p></div></div>' +
        (sets.length > 1 ? '<p class="note">' + L.tally.replace("{n}", sets.length).replace("{f}", five) + '</p>' : "") +
        '<p class="info" style="margin-top:1rem"><b>' + L.lesson + '</b></p>';
    }
  };

  function boot() {
    document.querySelectorAll("[data-viz]").forEach(function (root) {
      var cfg = root.querySelector("script[type='application/json']"), f = V[root.dataset.viz];
      if (cfg && f) f(root, JSON.parse(cfg.textContent));
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
