// Play Lab app: a game launcher. Everything comes from data/games.json; pictures from app/shots/<id>.jpg
// (tools/capture-shots.mjs). A game without a picture falls back to its badge, so a new game needs no edit here.
import { logoSVG } from "../engine/logos.js?v=5";

const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const GENRE = {
  driving:    { c: "#ff4d5e", c2: "#ff9b3d", en: "Racing", es: "Carreras", vEn: "Steer and race", vEs: "Conduce y compite", i: '<path d="M3 16v-4l3-6h12l3 6v4M3 12h18M6 16v3M18 16v3M3 16h18"/>' },
  flying:     { c: "#3db8ff", c2: "#7b6bff", en: "Flying", es: "Vuelo", vEn: "Aim and fly", vEs: "Apunta y vuela", i: '<path d="M21 3L3 11l7 3 3 7zM10 14l5-5"/>' },
  sea:        { c: "#12d6c5", c2: "#1f7bff", en: "Ocean", es: "Océano", vEn: "Dive and explore", vEs: "Bucea y explora", i: '<path d="M2 8c3-3 5 3 8 0s5 3 8 0 3 0 4 0M2 15c3-3 5 3 8 0s5 3 8 0 3 0 4 0"/>' },
  adventure:  { c: "#ffb02e", c2: "#ff5f6d", en: "Adventure", es: "Aventura", vEn: "Explore and discover", vEs: "Explora y descubre", i: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>' },
  puzzle:     { c: "#b56bff", c2: "#ff5fd2", en: "Puzzle", es: "Puzle", vEn: "Think and solve", vEs: "Piensa y resuelve", i: '<path d="M4 7h4a2.500 2.500 0 1 1 5 0h4v4a2.500 2.500 0 1 1 0 5v4H4z"/>' },
  management: { c: "#35e07a", c2: "#b7e22c", en: "Time rush", es: "Contrarreloj", vEn: "Run it against the clock", vEs: "Gestiona contra el reloj", i: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>' },
  defence:    { c: "#ff6a3d", c2: "#e0245e", en: "Defence", es: "Defensa", vEn: "Plan and defend", vEs: "Planifica y defiende", i: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>' },
  sandbox:    { c: "#8ce63b", c2: "#12b5a0", en: "Sandbox", es: "Sandbox", vEn: "Shape a living world", vEs: "Moldea un mundo vivo", i: '<path d="M12 21v-9M12 12C12 7 8 5 4 5c0 5 3 7 8 7zM12 14c0-4 3-7 8-7 0 5-3 7-8 7z"/>' },
  collecting: { c: "#ffd23d", c2: "#ff8a3d", en: "Collecting", es: "Coleccionar", vEn: "Find them all", vEs: "Encuéntralos todos", i: '<path d="M6 4h12l4 6-10 11L2 10zM2 10h20M9 4l-2 6 5 11 5-11-2-6"/>' },
};
const ICON = {
  home: '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>', grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01"/>',
  heart: '<path d="M12 20S3 14.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 14.500 12 20 12 20z"/>',
  play: '<path d="M7 4l13 8-13 8z"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
};
const T = {
  en: { home: "Home", browse: "Browse", surprise: "Surprise me", favs: "Favourites", play: "Play", featured: "Spotlight", again: "Jump back in", all: "All games", pick: "Choose your kind of game",
    search: "Search games", none: "Nothing here yet.", noFav: "Tap the heart on a game to keep it here.", soon: "Coming soon", min: "min", games: "games", game: "game", fav: "Add to favourites", unfav: "Remove from favourites", close: "Close", other: "ES", seeAll: "See all", age: "Age", anyAge: "All ages", byAge: "Games by age", guide: "Ages are a guide only." },
  es: { home: "Inicio", browse: "Explorar", surprise: "Sorpréndeme", favs: "Favoritos", play: "Jugar", featured: "Destacado", again: "Sigue jugando", all: "Todos los juegos", pick: "Elige tu tipo de juego",
    search: "Buscar juegos", none: "Todavía no hay nada.", noFav: "Toca el corazón de un juego para guardarlo aquí.", soon: "Próximamente", min: "min", games: "juegos", game: "juego", fav: "Añadir a favoritos", unfav: "Quitar de favoritos", close: "Cerrar", other: "EN", seeAll: "Ver todos", age: "Edad", anyAge: "Todas las edades", byAge: "Juegos por edad", guide: "Las edades son solo una guía." },
};
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };

let lang = store.get("pl-app-lang", navigator.language.startsWith("es") ? "es" : "en");
let tab = "home", genre = "", age = store.get("pl-app-age", ""), query = "", heroAt = 0, heroTimer = 0, opener = null;
const view = document.getElementById("view"), dock = document.getElementById("dock"), sheet = document.getElementById("sheet"), veil = document.getElementById("veil");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const reg = await (await fetch("../data/games.json")).json();
const live = reg.games.filter((g) => g.status === "live"), soon = reg.games.filter((g) => g.status !== "live");
const byId = (id) => reg.games.find((g) => g.id === id);
const t = () => T[lang], L = (o) => o[lang] || o.en;
const G = (g) => GENRE[g.genre] || GENRE.puzzle;
const gName = (k) => GENRE[k][lang];
const count = (n) => `${n} ${n === 1 ? t().game : t().games}`;
const tint = (k) => `--c:${GENRE[k].c};--c2:${GENRE[k].c2}`;
const groups = Object.entries(reg.taxonomy.ageGroups).filter(([, a]) => live.some((g) => g.fromAge >= a.from && g.fromAge <= a.to));
if (!groups.some(([k]) => k === age)) age = "";
const inAge = (g, k = age) => !k || (g.fromAge >= reg.taxonomy.ageGroups[k].from && g.fromAge <= reg.taxonomy.ageGroups[k].to);
const years = (g) => `<span class="years">${t().age} ${g.fromAge}+</span>`;
const badge = (g) => `<span class="badge">${svg(G(g).i)}${gName(g.genre)}</span>`;
const art = (g, eager) => `<span class="art"><span class="art__fallback">${logoSVG(g.logo, 96, "")}</span>${g.status === "live" ? `<img src="shots/${g.id}.jpg" alt="" ${eager ? "" : 'loading="lazy"'} onerror="this.remove()">` : ""}</span>`;
const card = (g) => `<button type="button" class="card${g.status === "live" ? "" : " locked"}" style="${tint(g.genre)}" data-open="${g.id}">
  ${art(g)}${years(g)}${badge(g)}<b>${L(g.name)}</b><small>${g.status === "live" ? `${G(g)[lang === "es" ? "vEs" : "vEn"]}` : t().soon}</small></button>`;
const row = (title, games, k) => games.length ? `<section class="row"${k ? ` style="${tint(k)}"` : ""}><h2>${k ? `<i>${svg(GENRE[k].i)}</i>` : ""}${title}${k ? `<button type="button" class="more" data-genre="${k}">${t().seeAll} ${games.length}</button>` : ""}</h2><div class="rail">${games.map(card).join("")}</div></section>` : "";

const genresInUse = () => Object.keys(GENRE).filter((k) => live.some((g) => g.genre === k)).sort((a, b) => live.filter((g) => g.genre === b).length - live.filter((g) => g.genre === a).length);
// one spotlight game per genre, so swiping shows how different they are
const spotlight = genresInUse().map((k) => live.filter((g) => g.genre === k)[Math.floor(Date.now() / 86400000) % live.filter((g) => g.genre === k).length]);

function home() {
  const recent = store.get("pl-app-recent", []).map(byId).filter(Boolean);
  return `<section class="hero" aria-label="${t().featured}"><div class="hero__track" id="track">${spotlight.map((g, i) => `
      <article class="slide" style="${tint(g.genre)}">${art(g, i === 0)}<div class="slide__text">${badge(g)}<h2>${L(g.name)}</h2><p>${L(g.blurb)}</p>
      <div class="slide__go"><a class="go" href="../games/${g.id}/?app=1" data-play="${g.id}">${svg(ICON.play)}${t().play}</a><button type="button" class="info" data-open="${g.id}" aria-label="${L(g.name)}">i</button></div></div></article>`).join("")}
    </div><div class="dots">${spotlight.map((g, i) => `<button type="button" data-slide="${i}" style="${tint(g.genre)}" aria-label="${L(g.name)}"${i ? "" : ' class="on"'}></button>`).join("")}</div></section>
    <h2 class="pick">${t().pick}</h2><div class="tiles">${genresInUse().map((k) => `<button type="button" class="tile" style="${tint(k)}" data-genre="${k}">${svg(GENRE[k].i)}<b>${gName(k)}</b><small>${count(live.filter((g) => g.genre === k).length)}</small></button>`).join("")}</div>
    ${row(t().again, recent)}<h2 class="pick">${t().byAge}</h2><p class="guide">${t().guide}</p>${groups.map(([k, a]) => row(L(a), live.filter((g) => inAge(g, k)).sort((x, y) => x.fromAge - y.fromAge))).join("")}${genresInUse().map((k) => row(gName(k), live.filter((g) => g.genre === k), k)).join("")}${row(t().soon, soon)}`;
}
function results() {
  const q = query.trim().toLowerCase();
  const shown = live.filter((g) => (!genre || g.genre === genre) && inAge(g) && (!q || [L(g.name), L(g.blurb), gName(g.genre), ...g.subjects.map((s) => L(reg.taxonomy.subjects[s]))].join(" ").toLowerCase().includes(q))).sort((a, b) => a.fromAge - b.fromAge);
  return shown.length ? shown.map(card).join("") : `<p class="empty">${t().none}</p>`;
}
const browse = () => `<div class="find"><input type="search" id="q" placeholder="${t().search}" aria-label="${t().search}" value="${query.replace(/"/g, "&quot;")}">
  <div class="filters"><button type="button" data-genre="" class="${genre ? "" : "on"}">${t().all}</button>${genresInUse().map((k) => `<button type="button" data-genre="${k}" style="${tint(k)}" class="${genre === k ? "on" : ""}">${svg(GENRE[k].i)}${gName(k)}</button>`).join("")}</div></div>
  <div class="filters ages"><button type="button" data-age="" class="${age ? "" : "on"}">${t().anyAge}</button>${groups.map(([k, a]) => `<button type="button" data-age="${k}" class="${age === k ? "on" : ""}">${L(a)}</button>`).join("")}</div>
  <div class="grid" id="grid">${results()}</div>`;
const favs = () => { const f = store.get("pl-app-favs", []).map(byId).filter(Boolean); return `<h2 class="pick">${t().favs}</h2>${f.length ? `<div class="grid">${f.map(card).join("")}</div>` : `<p class="empty">${t().noFav}</p>`}`; };

function render() {
  document.documentElement.lang = lang;
  document.getElementById("lang").textContent = t().other;
  view.innerHTML = tab === "home" ? home() : tab === "browse" ? browse() : favs();
  dock.innerHTML = [["home", ICON.home, t().home], ["browse", ICON.grid, t().browse], ["surprise", ICON.dice, t().surprise], ["favs", ICON.heart, t().favs]]
    .map(([k, i, n]) => `<button type="button" data-tab="${k}"${tab === k ? ' aria-current="page"' : ""}>${svg(i)}<span>${n}</span></button>`).join("");
  clearInterval(heroTimer);
  const track = document.getElementById("track");
  if (!track) return mood("");
  const dots = [...view.querySelectorAll("[data-slide]")];
  const sync = () => { heroAt = Math.round(track.scrollLeft / track.clientWidth); dots.forEach((d, i) => d.classList.toggle("on", i === heroAt)); mood(spotlight[heroAt]?.genre); };
  track.addEventListener("scroll", sync, { passive: true });
  heroAt = 0; mood(spotlight[0]?.genre);
  if (!still) {
    heroTimer = setInterval(() => { if (sheet.hidden && !document.hidden && scrollY < 200) track.scrollTo({ left: ((heroAt + 1) % spotlight.length) * track.clientWidth, behavior: "smooth" }); }, 6000);
    track.addEventListener("pointerdown", () => clearInterval(heroTimer), { once: true });
  }
}

function open(id) {
  const g = byId(id), on = store.get("pl-app-favs", []).includes(id), playable = g.status === "live";
  sheet.setAttribute("style", tint(g.genre));
  sheet.innerHTML = `<button type="button" class="x" data-close aria-label="${t().close}">${svg(ICON.close)}</button>${art(g, true)}
    <div class="sheet__body">${badge(g)}<h2 id="sheet-title">${L(g.name)}</h2><p class="verb">${G(g)[lang === "es" ? "vEs" : "vEn"]}</p><p>${L(g.blurb)}</p>
    <ul><li>${t().age} ${g.fromAge}+</li>${g.subjects.map((s) => `<li>${L(reg.taxonomy.subjects[s])}</li>`).join("")}<li>${g.minutes} ${t().min}</li></ul>
    <div class="slide__go">${playable ? `<a class="go" href="../games/${g.id}/?app=1" data-play="${g.id}">${svg(ICON.play)}${t().play}</a>` : `<span class="go off">${t().soon}</span>`}
    <button type="button" class="info heart${on ? " on" : ""}" data-fav="${g.id}" aria-pressed="${on}" aria-label="${on ? t().unfav : t().fav}">${svg(ICON.heart)}</button></div></div>`;
  sheet.hidden = veil.hidden = false; document.body.classList.add("locked-scroll");
  sheet.querySelector(".go").focus?.();
}
function shut() { sheet.hidden = veil.hidden = true; document.body.classList.remove("locked-scroll"); opener?.focus(); }
// The sheet lives in the history, so the Android back button closes it instead of leaving the app.
const close = () => (history.state?.sheet ? history.back() : shut());
addEventListener("popstate", () => (history.state?.sheet ? open(history.state.sheet) : shut()));
addEventListener("keydown", (e) => { if (e.key === "Escape" && !sheet.hidden) close(); });
veil.addEventListener("click", close);

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-open],[data-close],[data-play],[data-fav],[data-genre],[data-age],[data-tab],[data-slide],#lang");
  if (!el) return;
  const d = el.dataset;
  if (el.id === "lang") { lang = lang === "en" ? "es" : "en"; store.set("pl-app-lang", lang); render(); }
  else if (d.play) store.set("pl-app-recent", [d.play, ...store.get("pl-app-recent", []).filter((x) => x !== d.play)].slice(0, 8));
  else if (d.open) { opener = el; history.pushState({ sheet: d.open }, ""); open(d.open); }
  else if ("close" in d) close();
  else if (d.fav) {
    const f = store.get("pl-app-favs", []); store.set("pl-app-favs", f.includes(d.fav) ? f.filter((x) => x !== d.fav) : [d.fav, ...f]);
    open(d.fav); if (tab === "favs") render();
  } else if (d.slide) { const tr = document.getElementById("track"); clearInterval(heroTimer); tr.scrollTo({ left: d.slide * tr.clientWidth, behavior: still ? "auto" : "smooth" }); }
  else if ("age" in d) { age = d.age; store.set("pl-app-age", age); render(); }
  else if ("genre" in d) { genre = d.genre; tab = "browse"; render(); scrollTo(0, 0); mood(genre); }
  else if (d.tab === "surprise") { const g = live[Math.floor(Math.random() * live.length)]; opener = el; history.pushState({ sheet: g.id }, ""); open(g.id); }
  else if (d.tab) { tab = d.tab; genre = ""; query = ""; render(); scrollTo(0, 0); }
});
view.addEventListener("input", (e) => { if (e.target.id === "q") { query = e.target.value; document.getElementById("grid").innerHTML = results(); } });

// Background: flying through light. Its colour follows the kind of game on screen.
const sky = document.getElementById("sky"), ctx = sky.getContext("2d");
let W = 0, H = 0, hue = "#7b6bff";
const stars = Array.from({ length: 110 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() }));
function mood(k) { hue = GENRE[k]?.c || "#7b6bff"; document.body.style.setProperty("--mood", hue); document.body.style.setProperty("--mood2", GENRE[k]?.c2 || "#ff5fd2"); if (still) draw(0); }
function size() { W = sky.width = innerWidth; H = sky.height = innerHeight; if (still) draw(0); }
function draw(dt) {
  ctx.clearRect(0, 0, W, H); ctx.strokeStyle = hue; ctx.lineCap = "round";
  for (const s of stars) {
    const z0 = s.z; s.z -= dt * 0.11; if (s.z <= 0.05) { s.z = 1; continue; }
    const x = W / 2 + (s.x / s.z) * W * 0.35, y = H * 0.38 + (s.y / s.z) * H * 0.28;
    const px = W / 2 + (s.x / (z0 + 0.012)) * W * 0.35, py = H * 0.38 + (s.y / (z0 + 0.012)) * H * 0.28;
    ctx.globalAlpha = (1 - s.z) * 0.9; ctx.lineWidth = (1 - s.z) * 2.4 + 0.4;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
let last = 0;
function loop(now) { if (!document.hidden) draw(Math.min(0.05, (now - last) / 1000)); last = now; requestAnimationFrame(loop); }
addEventListener("resize", size);
size(); render();
if (history.state?.sheet) open(history.state.sheet);
if (!still) requestAnimationFrame(loop);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

// Self-update: the installed app can stay open for days, so it looks for new games itself (on return, and hourly) and reloads only when something changed.
const FILES = ["../data/games.json", "../engine/logos.js?v=5", "index.html", ...[...document.querySelectorAll('script[src],link[rel="stylesheet"]')].map((e) => e.getAttribute("src") || e.getAttribute("href"))];
const snapshot = async (opts) => (await Promise.all(FILES.map(async (f) => { const r = await fetch(f, opts); if (!r.ok) throw new Error(f); return r.text(); }))).join("\n");
const running = snapshot().catch(() => null); // what this window was built from
const busy = () => document.hidden || !sheet.hidden || document.activeElement?.id === "q"; // never pull the screen from under someone
let checked = 0;
async function checkForNew(minGap) {
  if (busy() || Date.now() - checked < minGap) return;
  checked = Date.now();
  try {
    const was = await running, now = await snapshot({ cache: "no-cache" });
    if (!was || now === was || busy() || Date.now() - (+sessionStorage.getItem("pl-app-reload") || 0) < 300000) return;
    sessionStorage.setItem("pl-app-reload", Date.now()); location.reload();
  } catch { /* offline: try again later */ }
}
setTimeout(() => checkForNew(0), 3000);
document.addEventListener("visibilitychange", () => checkForNew(600000));
addEventListener("pageshow", (e) => { if (e.persisted) checkForNew(0); });
setInterval(() => checkForNew(600000), 3600000);
