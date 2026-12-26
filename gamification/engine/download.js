// "Get the app" section: marks the visitor's device and plays the narration. Links work without this file.
const root = document.getElementById("get");
if (root) {
  const ua = navigator.userAgent;
  const os = /Android/i.test(ua) ? "android" : /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "ios"
    : /Windows/i.test(ua) ? "windows" : /Mac/i.test(ua) ? "mac" : /Linux/i.test(ua) ? "linux" : "";
  const card = root.querySelector(`[data-os="${os}"]`);
  if (card) { card.classList.add("yours"); card.parentNode.prepend(card); }

  const btn = root.querySelector("[data-audio]");
  if (btn) {
    const idle = btn.innerHTML; let player;
    const reset = () => { btn.innerHTML = idle; };
    btn.addEventListener("click", () => {
      if (player && !player.paused) { player.pause(); reset(); return; }
      if (localStorage.getItem("pl-mute") === "1") return;
      player = new Audio(btn.dataset.audio); player.onended = reset;
      player.play().then(() => { btn.innerHTML = `&#9632; ${btn.dataset.stop}`; }).catch(reset);
    });
  }
}
