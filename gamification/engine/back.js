/* The game's back link. A game opened from the app goes back to the app, one opened from the website goes back to the website. */
const fromApp = (() => { try { const r = new URL(document.referrer); return r.origin === location.origin && /\/app\/(index\.html)?$/.test(r.pathname); } catch { return false; } })();
export function setBack(a, lang) {
  a.href = fromApp ? "../../app/" : lang === "es" ? "../../es/" : "../../";
  // step back instead of opening a new copy of the app, so the phone's own back button does not bounce into the game again
  a.onclick = fromApp && history.length > 1 ? (e) => { e.preventDefault(); history.back(); } : null;
}
