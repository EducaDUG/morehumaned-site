/* The game's back link. A game opened from the app goes back to the app, one opened from the website goes back to the website.
   The app marks its game links with ?app=1: the address survives reloads and the phone rebuilding the page (rotation,
   coming back after another app), which is when the referrer gets lost. An installed app window also counts as the app. */
const cameFromApp = (() => { try { const r = new URL(document.referrer); return r.origin === location.origin && /\/app\/(index\.html)?$/.test(r.pathname); } catch { return false; } })();
const inApp = cameFromApp || new URLSearchParams(location.search).has("app") || matchMedia("(display-mode: standalone)").matches;
export function setBack(a, lang) {
  a.href = inApp ? "../../app/" : lang === "es" ? "../../es/" : "../../";
  // Step back when the app is the page behind us; otherwise swap the game for the app, so the phone's own back button does not bounce into it again.
  a.onclick = !inApp ? null : (e) => { e.preventDefault(); if (cameFromApp && history.length > 1) history.back(); else location.replace("../../app/"); };
}
