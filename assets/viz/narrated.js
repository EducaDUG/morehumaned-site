/* MoreHuman Ed narrated diagram player. No dependencies.
   The playback position is the only clock: the diagram state is a pure function of time (stateAt),
   so seeking, skipping and speed changes can never drift out of sync.
   Config: <script type="application/json" data-np> {target, audio?, vtt?, duration, chapters[], segments[], cues[], L{}} */
(function () {
  function fmt(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function last(list, t) { var r = null; for (var i = 0; i < list.length; i++) { if (list[i].t <= t + 0.001) r = list[i]; else break; } return r; }

  // Silent clock with the same interface as <audio>, for read-along mode before narration audio exists.
  function SilentClock(duration) {
    var self = this, start = 0, base = 0, raf = 0, ev = {};
    this.duration = duration; this.paused = true; this.playbackRate = 1; this.volume = 1;
    Object.defineProperty(this, "currentTime", {
      get: function () { return self.paused ? base : Math.min(duration, base + (performance.now() - start) / 1000 * self.playbackRate); },
      set: function (v) { base = Math.max(0, Math.min(duration, v)); start = performance.now(); fire("timeupdate"); }
    });
    function fire(n) { (ev[n] || []).forEach(function (f) { f(); }); }
    function tick() { if (self.paused) return; if (self.currentTime >= duration) { self.pause(); fire("ended"); return; } fire("timeupdate"); raf = requestAnimationFrame(tick); }
    this.addEventListener = function (n, f) { (ev[n] = ev[n] || []).push(f); };
    this.play = function () { if (self.currentTime >= duration) base = 0; start = performance.now(); self.paused = false; fire("play"); tick(); return Promise.resolve(); };
    this.pause = function () { if (self.paused) return; base = self.currentTime; self.paused = true; cancelAnimationFrame(raf); fire("pause"); };
    Object.defineProperty(this, "rate", { set: function (r) { base = self.currentTime; start = performance.now(); self.playbackRate = r; } });
  }

  function init(cfgEl) {
    var C = JSON.parse(cfgEl.textContent), L = C.L;
    var host = cfgEl.parentElement, tids = [].concat(C.target), lastTg = null, targets = tids.map(function (i) { return document.getElementById(i); }).filter(Boolean), target = targets[0];
    var media;
    if (C.audio) { media = new Audio(C.audio); media.preload = "metadata"; }
    else media = new SilentClock(C.duration);
    var dur = function () { return isFinite(media.duration) && media.duration ? media.duration : C.duration; };

    var ui = document.createElement("div"); ui.className = "np"; ui.setAttribute("role", "region"); ui.setAttribute("aria-label", L.player);
    ui.innerHTML =
      '<div class="np__bar">' +
      '<button class="vbtn primary" data-a="play" aria-label="' + L.play + '">&#9654; <span>' + L.play + '</span></button>' +
      '<button class="vbtn" data-a="back" aria-label="' + L.back + '">&#8630; 15s</button>' +
      '<button class="vbtn" data-a="fwd" aria-label="' + L.fwd + '">15s &#8631;</button>' +
      '<input class="np__seek" type="range" min="0" step="0.1" value="0" aria-label="' + L.seek + '">' +
      '<span class="np__time" aria-live="off">0:00 / ' + fmt(dur()) + '</span>' +
      '<label>' + L.speed + ' <select data-a="speed"><option>0.75</option><option selected>1</option><option>1.25</option><option>1.5</option><option>2</option></select></label>' +
      (C.audio ? '<label>' + L.volume + ' <input data-a="vol" type="range" min="0" max="1" step="0.05" value="1" style="width:90px"></label>' : '') +
      '<button class="vbtn" data-a="cc" aria-pressed="true">' + L.captions + '</button>' +
      '<button class="vbtn" data-a="free" aria-pressed="false">' + L.explore + '</button>' +
      '</div>' +
      '<div class="np__chapters" role="group" aria-label="' + L.chapters + '"></div>' +
      '<p class="np__cap" aria-live="polite"></p>' +
      (C.audio ? '<p class="np__note">' + L.disclosure + '</p>' : '<p class="np__note">' + L.readalong + '</p>') +
      '<details><summary>' + L.transcript + '</summary><div class="np__tx"></div></details>';
    var lead = host.getAttribute("data-viz") === "burger";
    if (lead) host.insertBefore(ui, host.firstChild); else host.appendChild(ui);
    var q = function (s) { return ui.querySelector(s); };
    var seek = q(".np__seek"), time = q(".np__time"), cap = q(".np__cap"), chap = q(".np__chapters"), tx = q(".np__tx"), playBtn = q('[data-a=play]');
    seek.max = dur();
    C.chapters.forEach(function (c) { var b = document.createElement("button"); b.type = "button"; b.textContent = c.title; b.onclick = function () { go(c.t); }; chap.appendChild(b); });
    C.segments.forEach(function (s) { var p = document.createElement("p"); p.textContent = s.text; p.tabIndex = 0; p.onclick = function () { go(s.t); }; p.onkeydown = function (e) { if (e.key === "Enter") go(s.t); }; tx.appendChild(p); });
    var free = false, ccOn = true;

    function apply(t) {
      var seg = last(C.segments, t), cue = last(C.cues, t), ch = last(C.chapters, t);
      cap.textContent = ccOn && seg ? seg.text : "";
      Array.prototype.forEach.call(tx.children, function (p, i) { p.classList.toggle("is-now", C.segments[i] === seg); });
      Array.prototype.forEach.call(chap.children, function (b, i) { b.setAttribute("aria-current", C.chapters[i] === ch ? "true" : "false"); });
      time.textContent = fmt(t) + " / " + fmt(dur());
      if (document.activeElement !== seek) seek.value = t;
      if (free || !target) return;
      var on = cue ? cue.on : [];
      targets.forEach(function (tg) {
        var hit = 0;
        tg.querySelectorAll("[data-id]").forEach(function (n) { var o = on.indexOf(n.getAttribute("data-id")) > -1; hit += o; n.classList.toggle("is-on", o); });
        tg.classList.toggle("dim", hit > 0);
        if (hit && targets.length > 1 && lastTg !== tg && !media.paused) { lastTg = tg; tg.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
      });
      if (cue && cue.state && window.MHE_STATE && window.MHE_STATE[tids[0]]) window.MHE_STATE[tids[0]](cue.state);
    }
    function go(t) { media.currentTime = Math.max(0, Math.min(dur(), t)); apply(media.currentTime); }
    function setFree(v) { free = v; q('[data-a=free]').setAttribute("aria-pressed", String(v)); if (v) { media.pause(); targets.forEach(function (tg) { tg.classList.remove("dim"); tg.querySelectorAll(".is-on").forEach(function (n) { n.classList.remove("is-on"); }); }); } else apply(media.currentTime); }
    function syncBtn() { var p = media.paused; playBtn.innerHTML = (p ? "&#9654; <span>" + L.play : "&#10074;&#10074; <span>" + L.pause) + "</span>"; playBtn.setAttribute("aria-label", p ? L.play : L.pause); }

    playBtn.onclick = function () { if (media.paused) { if (free) setFree(false); media.play(); } else media.pause(); };
    q('[data-a=back]').onclick = function () { go(media.currentTime - 15); };
    q('[data-a=fwd]').onclick = function () { go(media.currentTime + 15); };
    seek.oninput = function () { go(parseFloat(seek.value)); };
    q('[data-a=speed]').onchange = function (e) { var r = parseFloat(e.target.value); if (media instanceof SilentClock) media.rate = r; else media.playbackRate = r; };
    var vol = q('[data-a=vol]'); if (vol) vol.oninput = function () { media.volume = parseFloat(vol.value); };
    q('[data-a=cc]').onclick = function (e) { ccOn = !ccOn; e.currentTarget.setAttribute("aria-pressed", String(ccOn)); apply(media.currentTime); };
    q('[data-a=free]').onclick = function () { setFree(!free); };
    media.addEventListener("timeupdate", function () { apply(media.currentTime); });
    if (lead) media.addEventListener("play", function () {
      var el = host.querySelector(".burger--info") || target; if (!el || free) return;
      var r = el.getBoundingClientRect();
      if (r.top < 60 || r.top > innerHeight * .5) el.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
    media.addEventListener("play", syncBtn); media.addEventListener("pause", syncBtn); media.addEventListener("ended", syncBtn);
    media.addEventListener("loadedmetadata", function () { seek.max = dur(); apply(media.currentTime); });
    targets.forEach(function (tg) { tg.addEventListener("click", function () { if (!media.paused) media.pause(); if (!free) setFree(true); }); });
    ui.addEventListener("keydown", function (e) {
      if (e.target.tagName === "SELECT" || e.target.type === "range") return;
      if (e.key === "k" || (e.key === " " && e.target === ui)) { e.preventDefault(); playBtn.click(); }
      if (e.key === "j") go(media.currentTime - 15);
      if (e.key === "l") go(media.currentTime + 15);
    });
    apply(0);
  }
  function boot() { document.querySelectorAll("script[data-np]").forEach(init); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
