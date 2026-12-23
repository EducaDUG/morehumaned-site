/* "How the brain learns while playing": a small illustrative simulation for the Gamification page.
   HONEST FRAMING (shown on the page too): this is a simplified picture of ideas from learning research
   (retrieval practice, feedback, reward, spacing), not a brain scan and not measured data. */
const QS = [
  { tier: 1, q: "Which part of a plant makes its food?", hint: "Think of the green solar panels.", opts: ["Leaf", "Root"], a: 0, hook: "Leaves hold chlorophyll, so they make the food." },
  { tier: 1, q: "What do plants take in from the air to make food?", hint: "It is the gas we breathe out.", opts: ["Carbon dioxide", "Nitrogen"], a: 0, hook: "Plants build sugar from carbon dioxide and water." },
  { tier: 2, q: "Which two things does a plant need, besides carbon dioxide, to make food?", opts: ["Water and light", "Soil and wind", "Sugar and heat", "Salt and light"], a: 0, hook: "Light gives the energy and water is a raw material." },
  { tier: 2, q: "What gas does a plant give out while making food?", opts: ["Oxygen", "Carbon dioxide", "Hydrogen", "Methane"], a: 0, hook: "Oxygen is the by-product that we breathe." },
  { tier: 3, q: "A plant is kept in a dark cupboard for a week. What happens to its food-making, and why?", opts: ["It slows then stops, because there is no light energy", "It speeds up, because roots take in more water", "It carries on, because leaves store light for weeks", "It stops, because darkness removes carbon dioxide"], a: 0, hook: "No light energy means no food-making." }
];
const READ = [
  "Fact: leaves make a plant's food.", "Fact: plants take in carbon dioxide from the air.",
  "Fact: plants need water and light to make food.", "Fact: plants give out oxygen while making food.",
  "Fact: without light, a plant cannot make food."
];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function mountBrainSim(root) {
  const cvs = root.querySelector("canvas"), ctx = cvs.getContext("2d");
  const W = cvs.width, H = cvs.height;
  // 16 neurons, edges between near neighbours
  const N = [[70, 90], [150, 40], [230, 100], [320, 50], [410, 110], [500, 60], [570, 130], [90, 200], [190, 170], [290, 210], [390, 190], [490, 220], [580, 280], [130, 310], [260, 330], [400, 300]]
    .map(([x, y]) => ({ x, y, glow: 0 }));
  const E = [];
  N.forEach((a, i) => N.forEach((b, j) => { if (j > i && Math.hypot(a.x - b.x, a.y - b.y) < 135) E.push({ i, j, s: 0.12, pulse: -1, hot: 0 }); }));
  let mode = "read", step = 0, mem = { read: 0.1, play: 0.1 }, xp = 0, streak = 0, answered = false;
  const $ = (s) => root.querySelector(s);

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#142B3D"; ctx.fillRect(0, 0, W, H);
    for (const e of E) {
      const a = N[e.i], b = N[e.j];
      ctx.strokeStyle = e.hot > 0.05 ? `rgba(255,213,74,${0.35 + e.hot * 0.6})` : `rgba(201,210,192,${0.1 + e.s * 0.7})`;
      ctx.lineWidth = 1 + e.s * 7; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      if (e.pulse >= 0) { const t = e.pulse; ctx.fillStyle = "#FFD54A"; ctx.beginPath(); ctx.arc(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 5, 0, 7); ctx.fill(); }
    }
    for (const n of N) {
      ctx.fillStyle = n.glow > 0.05 ? "#FFD54A" : "#C9D2C0"; ctx.globalAlpha = 0.55 + n.glow * 0.45;
      ctx.beginPath(); ctx.arc(n.x, n.y, 9 + n.glow * 9, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }
    ctx.fillStyle = "#C9D2C0"; ctx.font = "600 15px 'Public Sans', sans-serif";
    ctx.fillText(mode === "play" ? "Playing: thicker, brighter links mean stronger memory" : "Reading: links barely change", 16, H - 14);
  }
  function tick() {
    let alive = false;
    for (const e of E) {
      if (e.pulse >= 0) { e.pulse += 0.045; alive = true; if (e.pulse >= 1) { e.pulse = -1; N[e.j].glow = 1; } }
      if (e.hot > 0) { e.hot *= 0.96; alive = true; }
    }
    for (const n of N) if (n.glow > 0) { n.glow *= 0.95; alive = true; }
    draw();
    if (alive) requestAnimationFrame(tick);
  }
  /** Fire a path of synapses and strengthen them. amount = how much the memory grows. */
  function fire(amount, bright) {
    const start = Math.floor(Math.random() * N.length);
    let cur = start; const used = new Set();
    for (let hop = 0; hop < (bright ? 5 : 2); hop++) {
      const opts = E.filter(e => (e.i === cur || e.j === cur) && !used.has(e));
      if (!opts.length) break;
      const e = opts[Math.floor(Math.random() * opts.length)]; used.add(e);
      if (e.j !== cur) { const t = e.i; e.i = e.j; e.j = t; } // orient the pulse away from cur
      e.s = Math.min(1, e.s + amount); e.hot = bright ? 1 : 0.2;
      if (!reduce) e.pulse = 0; else N[e.j].glow = 1;
      cur = e.j;
    }
    N[start].glow = 1;
    draw(); if (!reduce) requestAnimationFrame(tick);
  }
  function meters() {
    // Illustrative week-later retention: reading fades fast, retrieval with feedback fades slowly.
    const week = (s, tau) => Math.round(Math.min(100, s * 100 * Math.exp(-7 / tau)));
    $("#m-read").style.width = week(mem.read, 3.5) + "%"; $("#m-read-v").textContent = week(mem.read, 3.5) + "%";
    $("#m-play").style.width = week(mem.play, 9) + "%"; $("#m-play-v").textContent = week(mem.play, 9) + "%";
    $("#xp").textContent = `XP ${xp}  |  streak ${streak}`;
  }
  function render() {
    const box = $(".qbox"); box.innerHTML = ""; answered = false;
    if (step >= QS.length) {
      box.innerHTML = `<div class="q">Round complete.</div><p>${mode === "play" ? "Each question was a little harder than the last, and each answer strengthened the links. Try Read mode to compare." : "Reading felt calm, but the links barely changed. Try Play mode to compare."}</p><button class="btn" type="button" id="again">Go again</button>`;
      box.querySelector("#again").onclick = () => { step = 0; render(); }; return;
    }
    if (mode === "read") {
      box.innerHTML = `<div class="q">${READ[step]}</div><p class="note">Passive reading: you see it, but you do not have to pull it out of memory.</p><button class="btn" type="button" id="nx">Got it</button>`;
      box.querySelector("#nx").onclick = () => { mem.read = Math.min(1, mem.read + 0.07); fire(0.04, false); step++; meters(); render(); };
    } else {
      const Q0 = QS[step], order = Q0.opts.map((_, i) => i).sort(() => Math.random() - 0.5);
      const Q = { ...Q0, opts: order.map(i => Q0.opts[i]), a: order.indexOf(Q0.a) };
      box.innerHTML = `<div class="q">Level ${Q.tier}: ${Q.q}</div>${Q.hint ? `<p class="note">Hint: ${Q.hint}</p>` : ""}<div class="opts" role="group" aria-label="Answers"></div><p class="note" id="fb" aria-live="polite"></p>`;
      const opts = box.querySelector(".opts");
      Q.opts.forEach((t, i) => {
        const b = document.createElement("button"); b.type = "button"; b.textContent = t;
        b.onclick = () => {
          if (answered) return; const ok = i === Q.a;
          b.classList.add(ok ? "good" : "bad"); if (!ok) opts.children[Q.a].classList.add("good");
          answered = true;
          if (ok) { streak++; xp += 10 * Q.tier + streak; mem.play = Math.min(1, mem.play + 0.17 + Q.tier * 0.02); fire(0.16, true); }
          else { streak = 0; mem.play = Math.min(1, mem.play + 0.08); fire(0.08, true); }
          box.querySelector("#fb").textContent = (ok ? "Yes. " : "Not quite. ") + Q.hook + " You can always try again later.";
          meters();
          const nx = document.createElement("button"); nx.className = "btn"; nx.type = "button"; nx.textContent = "Next"; nx.onclick = () => { step++; render(); }; box.appendChild(nx); nx.focus();
        };
        opts.appendChild(b);
      });
    }
  }
  root.querySelectorAll(".modes button").forEach(b => b.onclick = () => {
    mode = b.dataset.mode; step = 0;
    root.querySelectorAll(".modes button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    render(); draw();
  });
  render(); meters(); draw();
}
