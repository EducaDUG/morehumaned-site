/* Real rain, the meditation-app kind (standards 3dd): one smooth, soft, continuous wash made of shaped noise,
   wide in stereo, breathing very slowly. No tones, so it can never sound like a xylophone.
   rainData(sampleRate, seconds) is pure (two channels of samples); startRain(ctx, to, level) plays it for ever. */
export function rainData(sr, seconds, rnd = Math.random) {
  const n = Math.floor(sr * seconds), fade = Math.floor(sr * 1.5);
  const one = () => {
    const raw = new Float32Array(n + fade);
    /* pink noise (Kellet) is the body; brown is the far-off roar; a little soft white is the patter on leaves */
    let b0 = 0, b1 = 0, b2 = 0, brown = 0, air = 0, low = 0, hiss = 0, swell = 0.5, goal = 0.5, tick = 0;
    for (let i = 0; i < raw.length; i++) {
      const w = rnd() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913;
      const pink = (b0 + b1 + b2 + w * 0.1848) * 0.11;
      brown = (brown + 0.02 * w) / 1.02;
      hiss += 0.55 * ((rnd() * 2 - 1) - hiss);
      /* drops too many to count: a very small, very fast, random flutter of the patter */
      if (tick-- <= 0) { tick = Math.floor(sr * (0.004 + rnd() * 0.01)); goal = 0.35 + rnd() * 0.65; }
      swell += (goal - swell) * 0.006;
      const x = pink * 0.75 + brown * 0.9 + (hiss - air) * 0.11 * swell;
      air += 0.08 * (hiss - air);
      low += 0.012 * (x - low);          /* take away the thump */
      raw[i] = x - low;
    }
    /* fold the tail into the head so the loop has no seam */
    const out = new Float32Array(n);
    out.set(raw.subarray(0, n));
    for (let i = 0; i < fade; i++) { const u = i / fade; out[i] = raw[i] * Math.sqrt(u) + raw[n + i] * Math.sqrt(1 - u); }
    /* a gentle top cut, like hearing it from a warm room */
    const k = 1 - Math.exp((-2 * Math.PI * 4200) / sr);
    let y = out[n - 1];
    for (let i = 0; i < n; i++) { y += k * (out[i] - y); out[i] = y; }
    return out;
  };
  return [one(), one()];
}

export function startRain(ctx, to, level = 0.5) {
  const gain = ctx.createGain(); gain.gain.value = 0; gain.connect(to);
  /* two loops of different lengths, so the ear never finds the repeat */
  [[13, 1], [19, 0.7]].forEach(([seconds, amp]) => {
    const data = rainData(ctx.sampleRate, seconds), b = ctx.createBuffer(2, data[0].length, ctx.sampleRate);
    data.forEach((d, c) => b.getChannelData(c).set(d));
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true;
    const g = ctx.createGain(); g.gain.value = amp; s.connect(g); g.connect(gain); s.start(0, Math.random() * seconds);
  });
  gain.gain.setTargetAtTime(level, ctx.currentTime, 0.8);
  return gain;
}
