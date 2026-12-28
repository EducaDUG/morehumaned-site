/* The storm, made in code. The rain is engine/pl-rain.js (smooth, like a meditation app). Thunder is a ripping
   crack, then a long rumble that swells and rolls away, different every time. */
function stereo(ctx, seconds, fill) { const b = ctx.createBuffer(2, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate); for (let c = 0; c < 2; c++) fill(b.getChannelData(c), ctx.sampleRate, c); return b; }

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
