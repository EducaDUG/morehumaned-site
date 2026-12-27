/* Level 1 of Packet Post: the idea, before any flying. Four short hands-on scenes:
   an address, cutting the photo into numbered packets, being the router, rebuilding the photo. */
const L = {
  en: { n: ["Send a photo", "Cut it up", "You are the router", "Rebuild it"],
    s1: "You want to send this photo to Mia. Her computer has an <b>address</b>, a number like a street address: <b>20.5.1.8</b>.", b1: "Send it to Mia",
    s2: "A photo is too big to send in one go. <b>Tap the photo</b> to cut it into small <b>packets</b>.", s2b: "Each packet gets two things written on it: <b>where to go</b> (the address) and <b>its number</b> (1, 2, 3, 4).", next: "Next",
    s3: "A <b>router</b> is like a post sorting office. It reads the address on a packet and picks the matching cable. <b>Tap the right cable.</b>", s3no: "That cable goes to Leo. Read the address on the packet.", s3ok: "Right. Same address, so that way.", s3end: "Packets can take different paths, so they arrive <b>out of order</b>.",
    s4: "These reached Mia mixed up. The numbers tell her computer how to rebuild the photo. <b>Tap 1, then 2, 3, 4.</b>", s4end: "That is the Internet: cut, address, route, rebuild.", fly: "Finish", mia: "Mia", leo: "Leo", you: "You", router: "ROUTER", to: "To" },
  es: { n: ["Enviar una foto", "Cortarla", "Tú eres el router", "Reconstruirla"],
    s1: "Quieres enviar esta foto a Mia. Su ordenador tiene una <b>dirección</b>, un número como la dirección de una casa: <b>20.5.1.8</b>.", b1: "Enviar a Mia",
    s2: "Una foto es demasiado grande para enviarla entera. <b>Toca la foto</b> para cortarla en <b>paquetes</b>.", s2b: "Cada paquete lleva escrito <b>a dónde va</b> (la dirección) y <b>su número</b> (1, 2, 3, 4).", next: "Siguiente",
    s3: "Un <b>router</b> es como una oficina de correos. Lee la dirección del paquete y elige el cable que coincide. <b>Toca el cable correcto.</b>", s3no: "Ese cable va a Leo. Lee la dirección del paquete.", s3ok: "Bien. Misma dirección, por ahí.", s3end: "Los paquetes pueden ir por caminos distintos y llegan <b>desordenados</b>.",
    s4: "Estos le llegaron a Mia mezclados. Los números permiten reconstruir la foto. <b>Toca 1, luego 2, 3, 4.</b>", s4end: "Así es Internet: cortar, dirigir, encaminar y reconstruir.", fly: "Terminar", mia: "Mia", leo: "Leo", you: "Tú", router: "ROUTER", to: "Para" }
};
const CSS = `
.pl1{position:absolute;inset:0;z-index:15;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:12px;padding:12px;color:#fff;font:600 16px/1.45 system-ui;text-align:center;background:radial-gradient(120% 80% at 50% 0,#1b2466,#050720 70%)}
.pl1-steps{display:flex;gap:6px}.pl1-steps i{width:34px;height:6px;border-radius:4px;background:#ffffff2e}.pl1-steps i.on{background:#ffd23f;box-shadow:0 0 10px #ffd23f}
.pl1 h2{margin:0;font:900 22px system-ui;color:#ffd23f}.pl1 p{margin:0;max-width:30rem;min-height:4.3em}.pl1 p b{color:#7fe9ff}
.pl1-scene{position:relative;width:min(340px,100%);height:330px;flex:none}
.pl1-node{position:absolute;transform:translate(-50%,-50%);display:grid;justify-items:center;gap:4px;font:800 13px system-ui}
.pl1-node .ic{width:74px;height:74px;border-radius:22px;display:grid;place-items:center;font-size:38px;background:linear-gradient(145deg,#26337f,#111a4d);border:2px solid #6f86ff;box-shadow:0 10px 24px #0008,0 0 18px #4a62ff55}
.pl1-node code{background:#000a;border-radius:8px;padding:2px 8px;font:800 13px ui-monospace,monospace;color:#ffd23f}
.pl1-photo{position:absolute;left:50%;top:50%;width:200px;height:200px;margin:-100px 0 0 -100px;border:0;padding:0;background:none;cursor:pointer;display:grid;grid-template-columns:1fr 1fr;gap:0;transition:gap .5s}
.pl1-photo.cut{gap:30px;width:230px;height:230px;margin:-115px 0 0 -115px}
.pl1-pk{position:relative;border-radius:8px;background-size:200% 200%;transition:box-shadow .3s}.pl1-photo.cut .pl1-pk{box-shadow:0 0 0 3px #ffd23f,0 8px 18px #000a}
.pl1-pk em{position:absolute;left:50%;bottom:-14px;transform:translateX(-50%);white-space:nowrap;font:800 11px ui-monospace,monospace;background:#fff7df;color:#3a2a00;border-radius:6px;padding:1px 6px;opacity:0;transition:opacity .4s .3s;font-style:normal}.pl1-photo.cut em{opacity:1}
.pl1-wire{position:absolute;inset:0;width:100%;height:100%}.pl1-wire path{fill:none;stroke-width:10;stroke-linecap:round;opacity:.55}.pl1-wire path.flow{stroke-width:3;stroke-dasharray:4 14;opacity:1;animation:pl1f .8s linear infinite}@keyframes pl1f{to{stroke-dashoffset:-18}}
.pl1-mail{position:absolute;width:74px;margin:-30px 0 0 -37px;background:#fff7df;color:#3a2a00;border-radius:10px;border:3px solid #e3a21f;font:900 12px system-ui;padding:4px 2px;box-shadow:0 8px 20px #000a;transition:left .7s cubic-bezier(.4,.1,.3,1),top .7s cubic-bezier(.4,.1,.3,1),opacity .2s .65s}
.pl1-mail code{display:block;font:800 11px ui-monospace,monospace}
.pl1-cable{position:absolute;transform:translate(-50%,-50%);min-width:112px;min-height:64px;border-radius:16px;border:3px solid var(--c);background:#0b1033f0;color:#fff;font:800 13px system-ui;cursor:pointer;box-shadow:0 0 16px var(--c)}.pl1-cable code{display:block;font:800 14px ui-monospace,monospace;color:var(--c)}
.pl1-cable.no{animation:pp-no .3s}
.pl1-grid{position:absolute;left:50%;top:4px;transform:translateX(-50%);width:180px;height:180px;display:grid;grid-template-columns:1fr 1fr;gap:4px}.pl1-grid span{border:2px dashed #ffffff55;border-radius:8px;display:grid;place-items:center;color:#ffffff77;font-weight:900;background-size:200% 200%}
.pl1-tray{position:absolute;left:0;right:0;bottom:8px;display:flex;justify-content:center;gap:10px}.pl1-tray button{width:70px;height:70px;border-radius:12px;border:3px solid #ffd23f;background-size:200% 200%;color:#fff;font:900 26px system-ui;text-shadow:0 0 6px #000,0 0 10px #000;cursor:pointer}.pl1-tray button.no{animation:pp-no .3s}
@media (prefers-reduced-motion:reduce){.pl1-wire path.flow{animation:none}.pl1-mail{transition:none}}`;

export function runLesson(G, { url, done }) {
  if (!document.getElementById("pl1-css")) { const s = document.createElement("style"); s.id = "pl1-css"; s.textContent = CSS; document.head.append(s); }
  const t = L[G.lang], box = G.el("", "pl1"); G.stage.append(box);
  const bg = (k) => `background-image:url(${url});background-position:${(k % 2) * 100}% ${Math.floor(k / 2) * 100}%`;
  const node = (x, y, icon, name, addr = "") => `<div class="pl1-node" style="left:${x}%;top:${y}%"><div class="ic">${icon}</div>${name}${addr ? `<code>${addr}</code>` : ""}</div>`;
  const scene = (step, html) => { box.innerHTML = `<div class="pl1-steps">${[0, 1, 2, 3].map((i) => `<i class="${i <= step ? "on" : ""}"></i>`).join("")}</div><h2>${t.n[step]}</h2><p aria-live="polite"></p><div class="pl1-scene">${html}</div><div class="pl1-act"></div>`; return { say: (h) => (box.querySelector("p").innerHTML = h), sc: box.querySelector(".pl1-scene"), act: box.querySelector(".pl1-act") }; };
  const button = (host, label, fn) => { const b = document.createElement("button"); b.type = "button"; b.className = "pk-btn"; b.textContent = label; b.onclick = () => { G.sfx.play("click"); fn(); }; host.append(b); };

  function address() {
    const s = scene(0, `<svg class="pl1-wire" viewBox="0 0 340 330"><path d="M60 250 C60 120 280 220 280 80" stroke="#6f86ff"/><path class="flow" d="M60 250 C60 120 280 220 280 80" stroke="#7fe9ff"/></svg>${node(18, 76, "\uD83D\uDCF1", t.you)}${node(82, 24, "\uD83D\uDCBB", t.mia, "20.5.1.8")}<img src="${url}" alt="" style="position:absolute;left:8%;top:30%;width:92px;border-radius:12px;border:3px solid #fff;rotate:-6deg">`);
    s.say(t.s1); button(s.act, t.b1, cut);
  }
  function cut() {
    const s = scene(1, `<button type="button" class="pl1-photo" aria-label="${t.n[1]}">${[0, 1, 2, 3].map((k) => `<span class="pl1-pk" style="${bg(k)}"><em>${k + 1} \u2192 20.5.1.8</em></span>`).join("")}</button>`);
    s.say(t.s2); const ph = s.sc.querySelector(".pl1-photo");
    ph.onclick = () => { ph.onclick = null; ph.classList.add("cut"); G.sfx.play("levelup"); s.say(t.s2b); button(s.act, t.next, route); };
  }
  function route() {
    const s = scene(2, `<svg class="pl1-wire" viewBox="0 0 340 330"><path d="M170 290 L170 180" stroke="#6f86ff"/><path d="M170 180 C120 150 80 130 70 60" stroke="#35e07a"/><path d="M170 180 C220 150 260 130 270 60" stroke="#ff5fd2"/></svg>${node(21, 13, "\uD83D\uDCBB", t.mia)}${node(79, 13, "\uD83D\uDDA5\uFE0F", t.leo)}<div class="pl1-node" style="left:50%;top:56%"><div class="ic" style="border-color:#ffd23f">\uD83D\uDCE1</div>${t.router}</div>
      <button type="button" class="pl1-cable" style="left:19%;top:39%;--c:#35e07a" data-ok="1">${t.mia}<code>20.5.1.8</code></button><button type="button" class="pl1-cable" style="left:81%;top:39%;--c:#ff5fd2">${t.leo}<code>31.9.4.2</code></button>`);
    s.say(t.s3); const order = [3, 1, 4, 2]; let i = 0, busy = false, mail;
    const load = () => { mail = document.createElement("div"); mail.className = "pl1-mail"; mail.style.left = "50%"; mail.style.top = "89%"; mail.innerHTML = `\u2709 ${order[i]}<code>${t.to} 20.5.1.8</code>`; s.sc.append(mail); };
    load();
    s.sc.querySelectorAll(".pl1-cable").forEach((b) => (b.onclick = () => {
      if (busy) return;
      if (!b.dataset.ok) { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); G.sfx.play("wrong"); s.say(t.s3no); return; }
      busy = true; G.sfx.play("pickup"); s.say(t.s3ok); const m = mail; m.style.left = "21%"; m.style.top = "13%"; m.style.opacity = 0;
      setTimeout(() => { m.remove(); if (++i < order.length) { busy = false; load(); } else { s.say(t.s3end); button(s.act, t.next, build); } }, 800);
    }));
  }
  function build() {
    const s = scene(3, `<div class="pl1-grid">${[0, 1, 2, 3].map((k) => `<span>${k + 1}</span>`).join("")}</div><div class="pl1-tray">${[2, 0, 3, 1].map((k) => `<button type="button" data-k="${k}" style="${bg(k)}">${k + 1}</button>`).join("")}</div>`);
    s.say(t.s4); let next = 0; const slots = s.sc.querySelectorAll(".pl1-grid span");
    s.sc.querySelectorAll(".pl1-tray button").forEach((b) => (b.onclick = () => {
      const k = +b.dataset.k; if (k !== next) { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); G.sfx.play("wrong"); return; }
      b.style.visibility = "hidden"; slots[k].textContent = ""; slots[k].style.cssText = bg(k) + ";border:0"; G.sfx.play("pickup");
      if (++next === 4) { G.sfx.play("levelup"); s.say(t.s4end); button(s.act, t.fly, () => { box.remove(); done(); }); }
    }));
  }
  address();
  return () => box.remove();
}
