// Kept apart from app.js so that a broken app still picks up its own fix.
// Self-update: the installed app can stay open for days, so it looks for new games itself (on return, and hourly) and reloads only when something changed.
const FILES = ["../data/games.json", "../engine/logos.js?v=5", "index.html", ...[...document.querySelectorAll('script[src],link[rel="stylesheet"]')].map((e) => e.getAttribute("src") || e.getAttribute("href"))];
const snapshot = async (opts) => (await Promise.all(FILES.map(async (f) => { const r = await fetch(f, opts); if (!r.ok) throw new Error(f); return r.text(); }))).join("\n");
const running = snapshot().catch(() => null); // what this window was built from
const busy = () => document.hidden || !document.getElementById("sheet").hidden || document.activeElement?.id === "q"; // never pull the screen from under someone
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
