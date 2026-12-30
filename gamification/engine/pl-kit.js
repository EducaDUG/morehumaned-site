/* Shared shell for Play Lab games: header (back, title, language, mute), level menu with stars and unlocks, win card, toast.
   Games supply their own mechanics, art and theme. Reuse engineering, reinvent experiences (see GAME_INNOVATION_REGISTRY.md). */
import { sfx as rawSfx, muteButton } from "./game/audio.js?v=29";
import { FACTS, ON } from "./facts.js?v=1";
import { setBack } from "./back.js?v=1";
import { resetButton } from "./reset.js?v=1";
import { HELP } from "./help.js?v=7";
import { comic, pic } from "./pl-tour.js?v=2";
import * as show from "./showtime.js?v=1";
import { createMusic } from "./pl-music.js?v=3";
/* games that do not start a soundtrack themselves get theirs from the shell */
const AUTO_MUSIC = new Set(["ant-trails", "blackout-house", "power-day", "slice-shop", "spark-lab"]);
/* while the help card is open every animation loop waits, so nothing happens behind the player's back */
const raf = window.requestAnimationFrame.bind(window); let held = null;
window.requestAnimationFrame = (cb) => (held ? held.push(cb) : raf(cb));
const qs = new URLSearchParams(location.search);
export function createGame({ id, name, levels, theme = {}, sub, help, only }) {
  let lang = only || (qs.get("lang") === "es" || (!qs.get("lang") && localStorage.getItem("pl-lang") === "es") ? "es" : "en");
  Object.entries(theme).forEach(([k, v]) => document.documentElement.style.setProperty("--" + k, v));
  document.body.innerHTML = `<header class="pk-top"><a id="pk-back" href="../../" aria-label="Play Lab">&larr; Play Lab</a><h1></h1><button id="pk-lang" type="button" aria-label="Language"></button><span id="pk-mute"></span></header><main class="pk-main"><div class="pk-stage" id="pk-stage"></div><div class="pk-bar" id="pk-bar" hidden></div></main>`;
  const $ = (s) => document.querySelector(s), stage = $("#pk-stage"), bar = $("#pk-bar"), key = "pl-prog-" + id;
  let sfx = rawSfx, factAt = 0, factEl = null; const shown = {}, mine = FACTS[id];
  /* one message at a time (standards 3o): pop-up beats spoken caption beats fact bubble */
  const talking = () => !!stage.querySelector(".pk-toast, .tr, .pk-screen") || [...stage.querySelectorAll(".pl-cap")].some((c) => c.style.opacity === "1");
  document.head.insertAdjacentHTML("beforeend", "<style>.pk-stage:has(.pk-toast) .pl-cap,.pk-stage:has(.tr) .pl-cap,.pk-stage:has(.pk-screen) .pl-cap{visibility:hidden}.pk-stage:has(.pk-toast) .pk-fact,.pk-stage:has(.tr) .pk-fact{display:none}</style>");
  /* learning pop-up: 2 to 4 words, about 3 s, no tap, never pauses the game. G.fact([en, es], key?) shows a fact tied to an exact event, once or twice per key. */
  const fact = (pair, key, max = 2) => { if (!pair || document.hidden) return false; const k = key || (Array.isArray(pair) ? pair[0] : ""), now = performance.now(); if ((shown[k] || 0) >= max || now - factAt < 3400 || talking()) return false; shown[k] = (shown[k] || 0) + 1; factAt = now; factEl && factEl.remove(); const t = Array.isArray(pair) ? (lang === "es" ? pair[1] : pair[0]) : G.t(pair); factEl = document.createElement("div"); factEl.className = "pk-fact"; factEl.setAttribute("role", "status"); factEl.textContent = t; stage.append(factEl); const me = factEl; setTimeout(() => { me.classList.add("out"); setTimeout(() => me.remove(), 400); }, 2800); return true; };
  if (mine) { const idx = { ok: 0, bad: 0, up: 0 }; sfx = new Proxy(rawSfx, { get(t, p) { if (p === "play") return (n, o) => { t.play(n, o); const kind = ON[n], list = mine[kind]; if (list && performance.now() - factAt > 5500 && idx[kind] < list.length) fact(list[idx[kind]++], id + kind + idx[kind], 1); }; const v = t[p]; return typeof v === "function" ? v.bind(t) : v; } }); }
  const G = { id, stage, bar, sfx, fact, get lang() { return lang; }, t: (o) => (o && typeof o === "object" ? o[lang] ?? o.en : o), onLang: null, levelCount: levels };
  const prog = () => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
  G.stars = (i) => prog()[i] || 0; G.setStars = (i, s) => { const p = prog(); p[i] = Math.max(p[i] || 0, s); try { localStorage.setItem(key, JSON.stringify(p)); } catch {} };
  G.unlocked = (i) => i === 0 || G.stars(i - 1) > 0; G.total = () => Object.values(prog()).reduce((a, b) => a + b, 0);
  const paint = () => { document.documentElement.lang = lang; $("h1").textContent = G.t(name); document.title = G.t(name) + " | Play Lab"; $("#pk-lang").textContent = lang === "es" ? "EN" : "ES"; setBack($("#pk-back"), lang); if (!only) try { localStorage.setItem("pl-lang", lang); } catch {} };
  $("#pk-lang").onclick = () => { lang = lang === "es" ? "en" : "es"; paint(); G.onLang && G.onLang(); };
  $("#pk-mute").append(muteButton(lang)); if (only) $("#pk-lang").hidden = true; paint();
  help = help || HELP[id];
  /* "i" button: how to play, any time. help = { en: { title, ok, items: [[heading, text]] }, es: ... }. The game pauses while open. */
  if (help) {
    const b = document.createElement("button"); b.type = "button"; b.id = "pk-help"; b.textContent = "i"; $("#pk-lang").before(b);
    let box = null; const seen = () => { try { return localStorage.getItem("pl-help-" + id); } catch { return 1; } };
    if (!seen()) b.classList.add("new");
    const close = () => { box && box.close(); box = null; G.paused = false; const q = held; held = null; q && q.forEach(raf); };
    /* shown as pictures, one idea at a time, never as a list (docs/DIEGO-STANDARDS.md 3k) */
    const open = () => { const h = help[lang]; box && box.close(); const img = new URL(`../app/shots/${id}.jpg`, import.meta.url).href, wrap = [["\uD83C\uDFAF", "bob"], ["\uD83D\uDC46", "wob"], ["\uD83D\uDCA1", "bob"]];
      box = comic(document.body, h.items.map(([k, v], i) => ({ art: pic(wrap[i % 3][0], img, wrap[i % 3][1]), line: k, small: v })), { lang, done: close, ok: h.ok }); G.paused = true; held = held || [];
      b.classList.remove("new"); try { localStorage.setItem("pl-help-" + id, "1"); } catch {} };
    const label = () => b.setAttribute("aria-label", lang === "es" ? "Cómo se juega" : "How to play"); label();
    b.onclick = () => (box ? close() : open()); addEventListener("keydown", (e) => e.key === "Escape" && close());
    $("#pk-lang").addEventListener("click", () => { label(); box && open(); });
  }
  G.el = (html, cls = "") => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; return d; };
  let screenEl = null;
  G.screen = (html) => { G.closeScreen(); screenEl = G.el(`<div class="pk-card">${html}</div>`, "pk-screen"); stage.append(screenEl); return screenEl; };
  G.closeScreen = () => { show.cancel(); screenEl && screenEl.remove(); screenEl = null; };
  G.toast = (txt, ms = 2200) => { stage.querySelectorAll(".pk-toast, .pk-fact").forEach((e) => e.remove()); const t = G.el(txt, "pk-toast"), said = t.textContent.trim(); if (said.length > 24 && stage.textContent.includes(said)) return; /* already written on screen */ stage.append(t); setTimeout(() => t.remove(), ms); };
  G.menu = (onPick, intro) => {
    const next = [...Array(levels).keys()].find((i) => G.stars(i) === 0) ?? 0;
    const s = G.screen(`<h2>${G.t(name)}</h2><p>${intro ? G.t(intro) : ""}</p><div class="pk-levels">${[...Array(levels).keys()].map((i) => `<button type="button" class="pk-lv ${i === next ? "next" : ""}" data-i="${i}" ${G.unlocked(i) ? "" : "disabled"}>${i + 1}<small>${"\u2605".repeat(G.stars(i)) + "\u2606".repeat(3 - G.stars(i))}</small></button>`).join("")}</div><p>\u2605 ${G.total()} / ${levels * 3}</p>`);
    if (G.lesson) { /* a game with a lesson sets G.lesson(back), so it can be watched again without a reset */
      const b = document.createElement("button"); b.type = "button"; b.className = "pk-btn pk-watch"; b.textContent = lang === "es" ? "\u25B6 Ver la lección" : "\u25B6 Watch the lesson";
      b.onclick = () => { G.closeScreen(); sfx.play("click"); G.lesson(() => G.menu(onPick, intro)); }; s.querySelector(".pk-card").append(b);
    }
    const saved = [key, ...["pl-story-", "pl-help-", "pl-intro-"].map((p) => p + id), ...(id === "nature-positive" ? [...Array(levels).keys()].map((i) => "pl-hv-save-" + i) : [])]; /* lessons and openings too, so they play again */
    s.querySelector(".pk-card").append(resetButton(lang, saved, saved.some((k) => { try { return localStorage.getItem(k) !== null; } catch { return false; } })));
    s.querySelectorAll(".pk-lv").forEach((b) => (b.onclick = () => { G.closeScreen(); sfx.play("click"); onPick(+b.dataset.i); }));
  };
  show.watch(id);
  if (AUTO_MUSIC.has(id)) { let music = null; addEventListener("pointerdown", () => { music = music || createMusic(G, {}); music.start(); }, { once: true }); }
  G.win = (i, stars, msg, onPick) => { G.setStars(i, stars); sfx.play(stars ? "levelup" : "wrong");
    const card = () => {
    const hasNext = i + 1 < levels, L = lang === "es" ? { again: "Otra vez", next: "Siguiente", menu: "Niveles", fail: "Casi. Inténtalo otra vez." } : { again: "Again", next: "Next", menu: "Levels", fail: "So close. Try again." };
    const s = G.screen(`<div class="pk-stars">${[1, 2, 3].map((n) => (n <= stars ? "<b>\u2605</b>" : "\u2605")).join("")}</div><h2>${stars ? "" : L.fail}</h2><p>${msg ? G.t(msg) : ""}</p><div class="pk-bar" style="background:none;border:0"><button class="pk-btn alt" data-a="menu">${L.menu}</button><button class="pk-btn alt" data-a="again">${L.again}</button>${stars && hasNext ? `<button class="pk-btn" data-a="next">${L.next}</button>` : ""}</div>`);
    s.querySelectorAll("[data-a]").forEach((b) => (b.onclick = () => { G.closeScreen(); const a = b.dataset.a; if (a === "menu") G.menu(onPick); else onPick(a === "next" ? i + 1 : i); }));
    };
    G.closeScreen(); if (!(stars && show.play(G, card))) card();
  };
  /* a canvas that fills the stage at device resolution */
  G.canvas = () => { const c = document.createElement("canvas"); stage.prepend(c); const o = { c, g: c.getContext("2d"), w: 0, h: 0, dpr: 1, onResize: null }; const rs = () => { o.dpr = Math.min(1.5, devicePixelRatio || 1); const r = c.getBoundingClientRect(); o.w = r.width; o.h = r.height; c.width = Math.round(r.width * o.dpr); c.height = Math.round(r.height * o.dpr); o.g.setTransform(o.dpr, 0, 0, o.dpr, 0, 0); o.onResize && o.onResize(); }; new ResizeObserver(rs).observe(c); rs(); return o; };
  G.loop = (fn) => { let last = performance.now(), stop = false; const f = (n) => { if (stop) return; const dt = Math.max(0, Math.min(0.05, (n - last) / 1000)); last = n; if (!G.paused) fn(dt, n / 1000); requestAnimationFrame(f); }; requestAnimationFrame(f); return () => (stop = true); };
  G.pointer = (el, { down, move, up }) => { const P = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; el.addEventListener("pointerdown", (e) => { el.setPointerCapture(e.pointerId); down && down(...P(e), e); }); el.addEventListener("pointermove", (e) => move && move(...P(e), e)); const u = (e) => up && up(...P(e), e); el.addEventListener("pointerup", u); el.addEventListener("pointercancel", u); };
  return G;
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
