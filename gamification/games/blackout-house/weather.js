/* The storm, made in code. Rain is thousands of separate drop impacts (on glass, roof and puddles), not filtered hiss.
   Thunder is a ripping crack, then a long rumble that swells and rolls away, different every time. */
function stereo(ctx, seconds, fill) { const b = ctx.createBuffer(2, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate); for (let c = 0; c < 2; c++) fill(b.getChannelData(c), ctx.sampleRate, c); return b; }

/* one layer of drops. Each drop is a tiny click that rings: low and round on wood, high and bright on glass, a rising "plip" in water */
function drops(ctx, seconds, perSecond, f0, f1, decay, amp, rise = 0) {
  return stereo(ctx, seconds, (d, sr) => {
    const n = d.length;
    for (let k = 0; k < perSecond * seconds; k++) {
      const at = Math.floor(Math.random() * n), f = f0 * Math.pow(f1 / f0, Math.random()), tau = decay * (0.5 + Math.random()), a = amp * Math.pow(Math.random(), 2.4), len = Math.floor(sr * tau * 5);
      let ph = 0;
      for (let i = 0; i < len; i++) { const t = i / sr; ph += (2 * Math.PI * f * (1 + rise * t / tau)) / sr; d[(at + i) % n] += a * Math.exp(-t / tau) * (Math.sin(ph) * 0.8 + (i < sr * 0.0012 ? (Math.random() * 2 - 1) * 1.4 : 0)); }
    }
  });
}
function loop(ctx, buf, to, gain, rate = 1) { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate; const g = ctx.createGain(); g.gain.value = gain; s.connect(g); g.connect(to); s.start(0, Math.random() * buf.duration); return g; }

export function startRain(ctx, to) {
  /* a soft wash far away */
  const wash = stereo(ctx, 6, (d) => { let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l += 0.22 * (w - l); d[i] = (w - l) * 0.35 + l * 0.5; } });
  const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 500; const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 6500; hp.connect(lp); lp.connect(to);
  loop(ctx, wash, hp, 0.07);
  loop(ctx, drops(ctx, 7.3, 620, 1800, 7000, 0.004, 0.5), to, 0.2);            /* the roof: a dense patter */
  loop(ctx, drops(ctx, 9.1, 38, 2200, 4800, 0.011, 0.9), to, 0.26);           /* drops tapping the window */
  loop(ctx, drops(ctx, 11.7, 5, 500, 1100, 0.022, 0.8, 0.9), to, 0.3);        /* plips into puddles */
}

export function thunder(ctx, to, near = Math.random()) {
  const len = 6.5 + Math.random() * 2.5;
  const buf = stereo(ctx, len, (d, sr) => {
    let brown = 0, low = 0;
    const swells = [...Array(5 + Math.floor(Math.random() * 4))].map((_, i) => ({ t: 0.15 + i * (0.35 + Math.random() * 0.6), a: (0.45 + Math.random() * 0.55) * Math.exp(-i * 0.22), w: 0.18 + Math.random() * 0.45 }));
    const cracks = near > 0.35 ? [...Array(26)].map((_, i) => ({ t: 0.02 + Math.pow(Math.random(), 2) * 0.75, a: (0.3 + Math.random() * 0.7) * near * (i < 3 ? 1.4 : 0.8), w: 0.006 + Math.random() * 0.03 })) : [];
    for (let i = 0; i < d.length; i++) {
      const t = i / sr, w = Math.random() * 2 - 1;
      brown = (brown + 0.018 * w) / 1.018; low += 0.05 * (w - low);
      let e = 0; for (const s of swells) { const x = t - s.t; if (x > -0.08) e += s.a * (x < 0 ? 1 + x / 0.08 : Math.exp(-x / s.w)); }
      let c = 0; for (const k of cracks) { const x = t - k.t; if (x > 0 && x < k.w * 6) c += k.a * Math.exp(-x / k.w); }
      d[i] = Math.tanh((brown * 7 + low * 0.7) * e * (1 - t / len) * 1.5 + (w - low * 0.6) * c * 0.75);
    }
  });
  const s = ctx.createBufferSource(); s.buffer = buf; const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; const t = ctx.currentTime; lp.frequency.setValueAtTime(1400 + near * 6000, t); lp.frequency.exponentialRampToValueAtTime(220, t + len * 0.7);
  const g = ctx.createGain(); g.gain.value = 0.55 + near * 0.45; s.connect(lp); lp.connect(g); g.connect(to); s.start();
}
