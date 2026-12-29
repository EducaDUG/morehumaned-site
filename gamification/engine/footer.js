/* The copyright line on every Play Lab page. One place to change it.
   A new page only needs:  <script type="module" src="<path>/engine/footer.js?v=1"></script>   (tools/check-registry.py checks)
   It follows <html lang>, so it switches with the page's own language button. */
const TEXT = {
  en: "\u00A9 2026 Diego Urrutia Guevara, More Human Ed. All rights reserved.",
  es: "\u00A9 2026 Diego Urrutia Guevara, More Human Ed. Todos los derechos reservados.",
};
/* the Library shown inside the hub page is skipped: the hub already carries the line */
if (new URLSearchParams(location.search).get("embed") !== "1") {
  const line = document.createElement("div"), style = document.createElement("style");
  line.className = "pl-copy"; line.setAttribute("role", "contentinfo");
  style.textContent = ".pl-copy{flex:none;margin:0;padding:3px 10px calc(3px + env(safe-area-inset-bottom));font:400 10px/1.35 system-ui,sans-serif;text-align:center;opacity:.65;pointer-events:none}";
  document.head.append(style);
  const host = document.querySelector("[data-copyright-host]") || document.body;
  const paint = () => { line.textContent = TEXT[document.documentElement.lang.startsWith("es") ? "es" : "en"]; };
  /* stays last, even when a game builds or rebuilds the page after this runs */
  const keep = () => { if (host.lastElementChild !== line) host.append(line); };
  paint(); keep();
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  new MutationObserver(keep).observe(host, { childList: true });
}
