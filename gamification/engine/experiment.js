/* "Same idea, two ways": read it vs play it, then a quick check now and again later.
   Everything stays on the device (localStorage pl-exp-v1). EN and ES. Game = Storm Chaser (storm-game.js). */
import { mountStormChaser } from "./storm-chaser.js?v=11";

const TXT = {
  en: {
    whyTitle: "Reading feels easier. Recalling lasts longer.",
    whyBody: "180 university students learned a short text. Some read it four times. Others read it once, then recalled it from memory three times.",
    whyTake: "A good game makes you recall again and again, and want one more go.",
    whyNote: "The study compared reading with self-testing, not with games.",
    chartAlt: "Line chart. After 5 minutes, reading again scored 83 percent and recalling scored 71 percent. After 1 week, reading again fell to 40 percent and recalling stayed at 61 percent.",
    axis: ["5 minutes later", "1 week later"], sRead: "Read again and again", sRecall: "Recalled from memory",
    pick: "Now try it yourself",
    pickSub: "The idea: how far away is a storm? Choose one way now. Then we test you straight away, and again later.",
    read: "Read it", readSub: "A short explanation, like a textbook.", play: "Play it", playSub: "A 90 second game, like on your phone.",
    listen: "Listen", stop: "Stop",
    readTitle: "How far away is the storm?",
    readBody: ["Lightning and thunder happen at the same moment, but light travels almost instantly and sound does not.",
      "Sound covers about 1 kilometre every 3 seconds.",
      "So count the seconds between the flash and the thunder, then divide by 3. The answer is the distance in kilometres.",
      "Example: 6 seconds between flash and thunder means the storm is 2 km away."],
    ready: "I have read it. Test me", check: "Quick check", of: "of", next: "Next", see: "See my result",
    yourScore: (s, n) => `You got ${s} of ${n}.`,
    rateQ1: "How meaningful did that feel?", rateQ2: "How much fun was it?", rateLow: "Not much", rateHigh: "A lot", save: "Save and finish",
    laterTitle: "Now the real test: tomorrow",
    laterBody: "Memory is checked later, not straight away. Come back in a day or a few days and take the same kind of test with no help.",
    laterBtn: "Test me now anyway", laterBtnDay: "Start my memory test",
    savedAt: (d) => `Saved ${d}`,
    delayed: "Memory test", back: "Back to the start",
    resultsTitle: "Your results on this device", route: "Way", now: "Straight away", later: "Later", meaning: "Meaningful", fun: "Fun", wait: "waiting",
    hours: (h) => h < 1 ? "under an hour later" : h < 36 ? `${Math.round(h)} h later` : `${Math.round(h / 24)} days later`,
    reset: "Clear my results",
    honest: "One person trying once is not research. It shows you the idea, and teachers can split a class in two to compare.",
    q: [
      { q: "Which reaches you first from a lightning strike?", o: ["Light", "Sound", "They arrive together"], a: 0 },
      { q: "About how long does sound take to travel 1 km?", o: ["1 second", "3 seconds", "10 seconds"], a: 1 },
      { q: "9 seconds pass between the flash and the thunder. How far is the storm?", o: ["1 km", "3 km", "9 km"], a: 1, q2: "12 seconds pass between the flash and the thunder. How far is the storm?", o2: ["2 km", "4 km", "12 km"], a2: 1 },
      { q: "The thunder comes 15 seconds after the flash. How far is the storm?", o: ["3 km", "5 km", "15 km"], a: 1, q2: "The thunder comes 6 seconds after the flash. How far is the storm?", o2: ["2 km", "3 km", "6 km"], a2: 0 }
    ]
  },
  es: {
    whyTitle: "Releer parece más fácil. Recordar dura más.",
    whyBody: "180 estudiantes universitarios aprendieron un texto corto. Unos lo leyeron cuatro veces. Otros lo leyeron una vez y luego lo recordaron de memoria tres veces.",
    whyTake: "Un buen juego te hace recordar una y otra vez, y querer otra partida.",
    whyNote: "El estudio comparó leer con ponerse a prueba, no con juegos.",
    chartAlt: "Gráfico de líneas. A los 5 minutos, releer logró un 83 por ciento y recordar un 71 por ciento. Una semana después, releer cayó al 40 por ciento y recordar se mantuvo en el 61 por ciento.",
    axis: ["5 minutos después", "1 semana después"], sRead: "Leer una y otra vez", sRecall: "Recordar de memoria",
    pick: "Ahora pruébalo tú",
    pickSub: "La idea: ¿a qué distancia está una tormenta? Elige una forma ahora. Luego te evaluamos enseguida y otra vez más tarde.",
    read: "Leerlo", readSub: "Una explicación corta, como en un libro.", play: "Jugarlo", playSub: "Un juego de 90 segundos, como en tu móvil.",
    listen: "Escuchar", stop: "Parar",
    readTitle: "¿A qué distancia está la tormenta?",
    readBody: ["El rayo y el trueno ocurren a la vez, pero la luz viaja casi al instante y el sonido no.",
      "El sonido recorre unos 1000 metros cada 3 segundos.",
      "Cuenta los segundos entre el relámpago y el trueno y divide entre 3. El resultado son los kilómetros.",
      "Ejemplo: 6 segundos entre el relámpago y el trueno significa que la tormenta está a 2 km."],
    ready: "Ya lo leí. Evalúame", check: "Prueba rápida", of: "de", next: "Siguiente", see: "Ver mi resultado",
    yourScore: (s, n) => `Has acertado ${s} de ${n}.`,
    rateQ1: "¿Cuánto sentido tuvo esto para ti?", rateQ2: "¿Cuánto te divirtió?", rateLow: "Poco", rateHigh: "Mucho", save: "Guardar y terminar",
    laterTitle: "Ahora la prueba de verdad: mañana",
    laterBody: "La memoria se mide más tarde, no enseguida. Vuelve en un día o unos días y haz el mismo tipo de prueba sin ayuda.",
    laterBtn: "Evalúame ahora igualmente", laterBtnDay: "Empezar mi prueba de memoria",
    savedAt: (d) => `Guardado ${d}`,
    delayed: "Prueba de memoria", back: "Volver al inicio",
    resultsTitle: "Tus resultados en este dispositivo", route: "Forma", now: "Enseguida", later: "Más tarde", meaning: "Sentido", fun: "Diversión", wait: "pendiente",
    hours: (h) => h < 1 ? "menos de una hora después" : h < 36 ? `${Math.round(h)} h después` : `${Math.round(h / 24)} días después`,
    reset: "Borrar mis resultados",
    honest: "Una persona probando una vez no es investigación. Te muestra la idea, y el profesorado puede dividir la clase en dos para comparar.",
    q: [
      { q: "¿Qué te llega primero de un rayo?", o: ["La luz", "El sonido", "Llegan a la vez"], a: 0 },
      { q: "¿Cuánto tarda el sonido en recorrer 1 km?", o: ["1 segundo", "3 segundos", "10 segundos"], a: 1 },
      { q: "Pasan 9 segundos entre el relámpago y el trueno. ¿A qué distancia está la tormenta?", o: ["1 km", "3 km", "9 km"], a: 1, q2: "Pasan 12 segundos entre el relámpago y el trueno. ¿A qué distancia está la tormenta?", o2: ["2 km", "4 km", "12 km"], a2: 1 },
      { q: "El trueno llega 15 segundos después del relámpago. ¿A qué distancia está?", o: ["3 km", "5 km", "15 km"], a: 1, q2: "El trueno llega 6 segundos después del relámpago. ¿A qué distancia está?", o2: ["2 km", "3 km", "6 km"], a2: 0 }
    ]
  }
};
const KEY = "pl-exp-v1";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { runs: [] }; } catch { return { runs: [] }; } };
const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} };
const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

export function mountExperiment(root, { lang = "en", audioBase = "audio/" } = {}) {
  const t = TXT[lang];
  let player = null;
  const muted = () => localStorage.getItem("pl-mute") === "1";
  function narrate(key) {
    if (player) { player.pause(); player = null; }
    if (muted()) return;
    player = new Audio(`${audioBase}${lang}-${key}.mp3`); player.play().catch(() => {});
  }
  const listenBtn = (key) => `<button type="button" class="btn ghost small" data-listen="${key}" aria-label="${t.listen}">&#9654; ${t.listen}</button>`;
  function wire() {
    root.querySelectorAll("[data-listen]").forEach((b) => b.addEventListener("click", () => {
      if (player && !player.paused) { player.pause(); b.innerHTML = `&#9654; ${t.listen}`; return; }
      narrate(b.dataset.listen); b.innerHTML = `&#9632; ${t.stop}`;
      if (player) player.onended = () => { b.innerHTML = `&#9654; ${t.listen}`; };
    }));
  }
  const stop = () => { if (player) { player.pause(); player = null; } };

  function results() {
    const d = load(); if (!d.runs.length) return "";
    const last = {}; d.runs.forEach((r) => { last[r.route] = r; });
    const pct = (s, n) => `${Math.round(100 * s / n)}%`;
    const rows = ["read", "play"].filter((k) => last[k]).map((k) => {
      const r = last[k], dl = r.delayed;
      return `<tr><th scope="row">${k === "read" ? t.read : t.play}</th><td>${pct(r.score, r.n)}</td><td>${dl ? `${pct(dl.score, dl.n)} <small>(${t.hours(dl.h)})</small>` : `<small>${t.wait}</small>`}</td><td>${r.meaning}/5</td><td>${r.fun}/5</td></tr>`;
    }).join("");
    return `<div class="pl-results"><h3>${t.resultsTitle}</h3><div class="pl-tablewrap"><table><thead><tr><th>${t.route}</th><th>${t.now}</th><th>${t.later}</th><th>${t.meaning}</th><th>${t.fun}</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="pl-note">${t.honest}</p><button type="button" class="btn ghost small" data-act="reset">${t.reset}</button></div>`;
  }

  // Roediger and Karpicke (2006), Experiment 2: share of ideas recalled, SSSS 83 -> 40, STTT 71 -> 61.
  function evidence() {
    const y = (v) => 250 - v * 2.2, x1 = 70, x2 = 390;
    const line = (a, b, cls) => `<path class="pl-line ${cls}" pathLength="1" d="M${x1} ${y(a)} L${x2} ${y(b)}"/><circle class="${cls}" cx="${x1}" cy="${y(a)}" r="7"/><circle class="${cls}" cx="${x2}" cy="${y(b)}" r="7"/>`;
    const val = (x, yy, v, cls, anchor) => `<text class="pl-val ${cls}" x="${x}" y="${yy}" text-anchor="${anchor}">${v}%</text>`;
    return `<figure class="pl-evidence"><div class="pl-evidence__text"><h3>${t.whyTitle}</h3><p>${t.whyBody}</p><p class="pl-take">${t.whyTake}</p></div>
      <div class="pl-chart"><ul class="pl-key"><li class="read">${t.sRead}</li><li class="recall">${t.sRecall}</li></ul>
      <svg viewBox="0 45 460 245" role="img" aria-label="${t.chartAlt}">
        <path class="pl-axis" d="M30 ${y(0)} H430"/>
        ${line(83, 40, "read")}${line(71, 61, "recall")}
        ${val(x1 - 14, y(83) + 6, 83, "read", "end")}${val(x1 - 14, y(71) + 8, 71, "recall", "end")}
        ${val(x2 + 12, y(40) + 8, 40, "read", "start")}${val(x2 + 12, y(61) + 8, 61, "recall", "start")}
        <text class="pl-xlab" x="${x1}" y="278" text-anchor="middle">${t.axis[0]}</text><text class="pl-xlab" x="${x2}" y="278" text-anchor="middle">${t.axis[1]}</text>
      </svg></div>
      <figcaption>Roediger &amp; Karpicke, 2006. ${t.whyNote}</figcaption></figure>`;
  }

  function stagePick() {
    stop();
    const d = load(), pending = d.runs.filter((r) => !r.delayed);
    const page = `<span class="pl-art pl-art--page" aria-hidden="true">${"<i></i>".repeat(9)}</span>`;
    const shot = `<span class="pl-art"><img src="${new URL("./img/storm-play.jpg", import.meta.url).href}" alt="" width="960" height="363"></span>`;
    root.innerHTML = `${evidence()}<div class="pl-start"><h3>${t.pick}</h3><p>${t.pickSub}</p><p>${listenBtn("intro")}</p>
      <div class="pl-pick"><button type="button" class="pl-big" data-route="read">${page}<b>${t.read}</b><span>${t.readSub}</span></button>
      <button type="button" class="pl-big play" data-route="play">${shot}<b>${t.play}</b><span>${t.playSub}</span></button></div>
      ${pending.length ? `<p><button type="button" class="btn small" data-act="delayed">${t.laterBtnDay}</button></p>` : ""}</div>${results()}`;
    root.querySelectorAll("[data-route]").forEach((b) => b.addEventListener("click", () => learn(b.dataset.route)));
    const dl = root.querySelector('[data-act="delayed"]'); if (dl) dl.addEventListener("click", () => quiz(pending[pending.length - 1], true));
    const rs = root.querySelector('[data-act="reset"]'); if (rs) rs.addEventListener("click", () => { save({ runs: [] }); stagePick(); });
    wire();
  }

  function learn(route) {
    stop();
    if (route === "read") {
      root.innerHTML = `<div class="pl-card pl-read"><span class="pl-chip">${t.read}</span><h3>${t.readTitle}</h3>${t.readBody.map((p) => `<p>${p}</p>`).join("")}
        <p><button type="button" class="btn" data-act="go">${t.ready}</button></p></div>`;
      root.querySelector("[data-act=go]").addEventListener("click", () => quiz({ route: "read", t: Date.now() }, false));
    } else {
      root.innerHTML = `<div class="pl-card pl-playbox"><span class="pl-chip play">${t.play}</span><div id="pl-game"></div><p>${listenBtn("game")}</p></div>`;
      wire();
      mountStormChaser(root.querySelector("#pl-game"), { lang, onFinish: () => {
        if (root.querySelector("#pl-next")) return;
        const b = document.createElement("button"); b.type = "button"; b.id = "pl-next"; b.className = "btn"; b.textContent = t.check + " \u2192";
        b.addEventListener("click", () => quiz({ route: "play", t: Date.now() }, false)); root.querySelector(".pl-playbox").appendChild(b); b.scrollIntoView({ block: "nearest" }); } });
    }
  }

  function quiz(run, isDelayed) {
    stop();
    const qs = t.q.map((x) => isDelayed && x.q2 ? { q: x.q2, o: x.o2, a: x.a2 } : x);
    let i = 0, score = 0;
    const step = () => {
      const x = qs[i], order = shuf(x.o.map((o, k) => ({ o, ok: k === x.a })));
      root.innerHTML = `<div class="pl-card"><span class="pl-chip">${isDelayed ? t.delayed : t.check} ${i + 1} ${t.of} ${qs.length}</span><h3>${x.q}</h3>
        <div class="pl-opts">${order.map((r, k) => `<button type="button" data-k="${k}">${esc(r.o)}</button>`).join("")}</div></div>`;
      root.querySelectorAll("[data-k]").forEach((b) => b.addEventListener("click", () => {
        if (order[+b.dataset.k].ok) score++;
        root.querySelectorAll("[data-k]").forEach((bb) => { bb.disabled = true; if (order[+bb.dataset.k].ok) bb.classList.add("good"); else if (bb === b) bb.classList.add("bad"); });
        setTimeout(() => { i++; i < qs.length ? step() : done(); }, 700);
      }));
    };
    const done = () => {
      if (isDelayed) {
        const d = load(), r = d.runs.find((z) => z.t === run.t);
        if (r) { r.delayed = { t: Date.now(), score, n: qs.length, h: (Date.now() - run.t) / 3.6e6 }; save(d); }
        root.innerHTML = `<div class="pl-card"><h3>${t.yourScore(score, qs.length)}</h3><p><button type="button" class="btn" data-act="back">${t.back}</button></p></div>${results()}`;
        root.querySelector("[data-act=back]").addEventListener("click", stagePick);
        const rs = root.querySelector('[data-act="reset"]'); if (rs) rs.addEventListener("click", () => { save({ runs: [] }); stagePick(); });
        return;
      }
      const rate = {};
      const row = (k, label) => `<fieldset><legend>${label}</legend><div class="pl-rate">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-r="${k}" data-v="${n}" aria-pressed="false">${n}</button>`).join("")}</div><small>${t.rateLow} &ndash; ${t.rateHigh}</small></fieldset>`;
      root.innerHTML = `<div class="pl-card"><h3>${t.yourScore(score, qs.length)}</h3>${row("meaning", t.rateQ1)}${row("fun", t.rateQ2)}<p><button type="button" class="btn" data-act="save" disabled>${t.save}</button></p></div>`;
      const btn = root.querySelector("[data-act=save]");
      root.querySelectorAll("[data-r]").forEach((b) => b.addEventListener("click", () => {
        rate[b.dataset.r] = +b.dataset.v;
        root.querySelectorAll(`[data-r="${b.dataset.r}"]`).forEach((bb) => bb.setAttribute("aria-pressed", String(bb === b)));
        btn.disabled = !(rate.meaning && rate.fun);
      }));
      btn.addEventListener("click", () => {
        const d = load(); d.runs.push({ route: run.route, t: run.t, score, n: qs.length, meaning: rate.meaning, fun: rate.fun }); save(d);
        root.innerHTML = `<div class="pl-card"><h3>${t.laterTitle}</h3><p>${t.laterBody}</p><p>${listenBtn("later")}</p><p><button type="button" class="btn ghost" data-act="back">${t.back}</button></p></div>${results()}`;
        wire(); root.querySelector("[data-act=back]").addEventListener("click", stagePick);
        const rs = root.querySelector('[data-act="reset"]'); if (rs) rs.addEventListener("click", () => { save({ runs: [] }); stagePick(); });
      });
    };
    step();
  }
  stagePick();
}
