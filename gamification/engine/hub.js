/* Renders the game catalogue with filters from data/games.json. Used by the hub (EN and ES) and the app.
   Adding a game never needs an edit here: add it to data/games.json and its badge to engine/logos.js. */
import { logoSVG } from "./logos.js?v=2";

const T = {
  en: { all: "All", genre: "Type of game", subject: "Subject practised", age: "Age level", pathway: "Pathway", search: "Search", searchPh: "Whale, plane, fractions...",
    count: (n) => `${n} game${n === 1 ? "" : "s"} shown`, soon: "Coming soon", live: "Play now", none: "No games match those choices yet. Try clearing a filter.",
    minutes: "min", devices: "Phone, tablet, computer", clear: "Clear filters" },
  es: { all: "Todos", genre: "Tipo de juego", subject: "Materia que practicas", age: "Nivel de edad", pathway: "Itinerario", search: "Buscar", searchPh: "Ballena, avión, fracciones...",
    count: (n) => `${n} juego${n === 1 ? "" : "s"}`, soon: "Próximamente", live: "Jugar ahora", none: "Todavía no hay juegos con esas opciones. Prueba a quitar un filtro.",
    minutes: "min", devices: "Móvil, tableta, ordenador", clear: "Quitar filtros" }
};

export async function mountCatalogue(root, { lang = document.documentElement.lang === "es" ? "es" : "en", dataUrl = "data/games.json", gameBase = "games/" } = {}) {
  const t = T[lang], reg = await (await fetch(dataUrl)).json(), tx = reg.taxonomy;
  const L = (o) => o[lang] || o.en;
  const sel = (key, label, opts) => `<label>${label}<select data-f="${key}"><option value="">${t.all}</option>${Object.entries(opts).map(([k, v]) => `<option value="${k}">${L(v)}</option>`).join("")}</select></label>`;
  root.innerHTML = `<div class="filters" role="search">
    ${sel("genre", t.genre, tx.genres)}${sel("subject", t.subject, tx.subjects)}${sel("age", t.age, tx.ageBands)}${sel("pathway", t.pathway, tx.pathways)}
    <label>${t.search}<input type="search" data-f="q" placeholder="${t.searchPh}"></label></div>
    <p class="note" id="cat-count" aria-live="polite"></p><div class="games" id="cat-list"></div>`;
  const f = { genre: "", subject: "", age: "", pathway: "", q: "" };
  const list = root.querySelector("#cat-list"), count = root.querySelector("#cat-count");
  function render() {
    const q = f.q.trim().toLowerCase();
    const shown = reg.games.filter(g =>
      (!f.genre || g.genre === f.genre) && (!f.subject || g.subjects.includes(f.subject)) && (!f.age || g.ageBands.includes(f.age)) &&
      (!f.pathway || g.pathways.includes(f.pathway) || g.pathways.includes("any")) &&
      (!q || (L(g.name) + " " + L(g.blurb) + " " + g.vehicle + " " + g.subjects.map(s => L(tx.subjects[s])).join(" ")).toLowerCase().includes(q)));
    count.textContent = t.count(shown.length);
    window.dispatchEvent(new CustomEvent("pl-filter", { detail: { ids: shown.map(g => g.id), all: shown.length === reg.games.length } }));
    list.innerHTML = shown.length ? shown.map(g => {
      const live = g.status === "live", tag = live ? "a" : "div";
      return `<${tag} class="game"${live ? ` href="${gameBase}${g.id}/"` : ""}>
        <div class="logo">${logoSVG(g.logo, 112, L(g.name))}</div>
        <h3>${L(g.name)}</h3><p>${L(g.blurb)}</p>
        <div class="chips"><span class="chip ${live ? "live" : "soon"}">${live ? t.live : t.soon}</span><span class="chip">${L(tx.genres[g.genre])}</span>
        ${g.subjects.map(s => `<span class="chip">${L(tx.subjects[s])}</span>`).join("")}</div>
        <p class="cite">${g.ageBands.map(a => L(tx.ageBands[a]).split(",")[0]).join(", ")} &middot; ${g.minutes} ${t.minutes}</p></${tag}>`;
    }).join("") : `<p class="empty">${t.none}</p>`;
  }
  root.querySelectorAll("[data-f]").forEach(el => el.addEventListener(el.tagName === "INPUT" ? "input" : "change", () => { f[el.dataset.f] = el.value; render(); }));
  render();
  return reg;
}
