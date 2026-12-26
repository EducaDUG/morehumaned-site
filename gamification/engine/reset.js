/* "Reset all" for one game: asks first, clears only the keys given, then reloads so nothing is left in memory. */
const TXT = { en: { btn: "Reset all", title: "Are you sure?", body: "All progress in this game will be deleted.", no: "Cancel", yes: "Yes, delete" },
  es: { btn: "Borrar todo", title: "¿Seguro?", body: "Se borrará todo el progreso de este juego.", no: "Cancelar", yes: "Sí, borrar" } };
const CSS = `.pl-reset{margin:14px auto 0;display:block;min-height:44px;padding:8px 20px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;font:700 14px system-ui,sans-serif;cursor:pointer}
.pl-reset:disabled{opacity:.35;cursor:default}
.pl-ask{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(5,10,18,.82)}
.pl-ask>div{width:100%;max-width:340px;padding:20px;border-radius:18px;background:#14263d;border:1px solid rgba(255,255,255,.2);color:#fff;text-align:center;font-family:system-ui,sans-serif}
.pl-ask h2{margin:0 0 8px;font-size:1.3rem}.pl-ask p{margin:0 0 18px;line-height:1.45}
.pl-ask button{min-height:48px;min-width:120px;margin:4px;border:0;border-radius:12px;font:800 15px system-ui,sans-serif;cursor:pointer;background:#e7ecf2;color:#14263d}
.pl-ask button.yes{background:#d2402f;color:#fff}`;
export function resetButton(lang, keys, hasProgress) {
  if (!document.getElementById("pl-reset-css")) { const s = document.createElement("style"); s.id = "pl-reset-css"; s.textContent = CSS; document.head.append(s); }
  const t = TXT[lang] || TXT.en, b = document.createElement("button");
  b.type = "button"; b.className = "pl-reset"; b.textContent = "\u21BA " + t.btn; b.disabled = !hasProgress;
  b.onclick = () => {
    const box = document.createElement("div"); box.className = "pl-ask"; box.setAttribute("role", "alertdialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", t.title);
    box.innerHTML = `<div><h2>${t.title}</h2><p>${t.body}</p><button type="button" class="no">${t.no}</button><button type="button" class="yes">${t.yes}</button></div>`;
    const close = () => { box.remove(); removeEventListener("keydown", esc); b.focus({ preventScroll: true }); }, esc = (e) => e.key === "Escape" && close();
    box.onclick = (e) => e.target === box && close(); box.querySelector(".no").onclick = close; addEventListener("keydown", esc);
    box.querySelector(".yes").onclick = () => { try { keys.forEach((k) => localStorage.removeItem(k)); } catch {} location.reload(); };
    document.body.append(box); box.querySelector(".no").focus({ preventScroll: true });
  };
  return b;
}
