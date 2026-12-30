/* Around the forest floor: far hills and village, a winding stream, paths to every patch, ferns, toadstools, rabbits and falling leaves. */
import { landscape } from "../../engine/pl-world.js?v=3";
export function grove(S3, world, patches) {
  const { THREE } = S3; let r = 23; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, movers = [];
  const calm = (m) => ((m.castShadow = false), m);
  /* one backdrop for the whole visit: the level world is rebuilt, the far landscape is not */
  const land = S3.land || (S3.land = landscape(THREE, S3.scene, "meadow", { y: -1.1, inner: 30, seed: 8 })); movers.push((t) => land.tick(t));
  /* stream with stepping stones */
  for (let i = 0; i < 60; i++) { const a = 2.2 + i * 0.036, d = 17 + Math.sin(i * 0.35) * 2.2, x = Math.cos(a) * d, z = Math.sin(a) * d, w = calm(S3.cyl(1.2, 1.2, 0.06, 0x4ab8e8, x, 0.03 + (i % 2) * 0.004, z, world, { roughness: 0.1, metalness: 0.2 })); if (i % 9 === 4) calm(S3.ball(0.55, 0xa8a298, x, 0.05, z, world)).scale.y = 0.35; if (i % 6 === 0) movers.push((t) => (w.scale.x = w.scale.z = 1 + Math.sin(t * 2 + i) * 0.05)); }
  /* trodden paths from the hut to each patch */
  for (const p of patches) for (let i = 2; i < 13; i++) { const u = i / 14; calm(S3.cyl(0.5 + rnd() * 0.2, 0.55, 0.04, 0xcdb07a, p.x * u + (rnd() - 0.5) * 0.7, 0.02, p.z * u + (rnd() - 0.5) * 0.7, world)); }
  /* ferns, toadstools, flowers, logs */
  for (let i = 0; i < 420; i++) { const x = rnd() * 48 - 24, z = rnd() * 48 - 24; if (Math.hypot(x, z) > 24 || Math.hypot(x, z) < 4) continue;
    if (i % 2) calm(S3.cone(0.07, 0.3 + rnd() * 0.45, [0x8cc765, 0x6aae52, 0xa4d870][i % 3], x, 0.18, z, world, 4));
    else if (i % 10 === 0) { calm(S3.cyl(0.07, 0.1, 0.35, 0xf4ead8, x, 0.17, z, world)); calm(S3.ball(0.24, 0xe0463a, x, 0.4, z, world)).scale.y = 0.6; calm(S3.ball(0.05, 0xffffff, x + 0.08, 0.53, z + 0.08, world)); }
    else if (i % 4 === 0) calm(S3.ball(0.11, [0xfff3d6, 0xff9bc2, 0xffd54a, 0xb89aff][i % 16 / 4 | 0], x, 0.14, z, world));
    else for (let k = 0; k < 4; k++) { const l = calm(S3.box(0.7, 0.03, 0.2, 0x3f8a46, x + Math.cos(k * 1.57) * 0.3, 0.25, z + Math.sin(k * 1.57) * 0.3, world)); l.rotation.y = -k * 1.57; l.rotation.z = 0.35; } }
  for (let i = 0; i < 6; i++) { const a = i * 1.1 + 0.4, d = 9 + i * 2, l = S3.cyl(0.35, 0.35, 2.4, 0x7a5232, Math.cos(a) * d * 1.05, 0.35, Math.sin(a) * d * 1.05, world); l.rotation.z = Math.PI / 2; l.rotation.y = a; }
  /* rabbits hopping and leaves falling */
  for (let i = 0; i < 5; i++) { const g = S3.group(0, 0, 0, world), c = i % 2 ? 0xd8c8b0 : 0x9a7a5a; calm(S3.ball(0.35, c, 0, 0.35, 0, g)); calm(S3.ball(0.24, c, 0, 0.68, 0.3, g)); for (const s of [-0.09, 0.09]) calm(S3.box(0.08, 0.42, 0.06, c, s, 1.05, 0.26, g)); calm(S3.ball(0.13, 0xffffff, 0, 0.4, -0.35, g)); const cx = rnd() * 30 - 15, cz = rnd() * 30 - 15;
    movers.push((t) => { const a = t * 0.3 + i * 2; g.position.set(cx + Math.cos(a) * 3, Math.abs(Math.sin(t * 5 + i)) * 0.35, cz + Math.sin(a) * 3); g.rotation.y = -a; }); }
  for (let i = 0; i < 40; i++) { const x = rnd() * 36 - 18, z = rnd() * 36 - 18, l = calm(S3.box(0.16, 0.02, 0.22, [0xffc24a, 0xff8a4a, 0x9ad85a][i % 3], x, 3, z, world)), ph = rnd() * 9; movers.push((t) => { const u = ((t * 0.12 + ph) % 1); l.position.set(x + Math.sin(t + i) * 0.8, 6 * (1 - u), z); l.rotation.set(t * 2 + i, t, t * 1.4); }); }
  return (t) => movers.forEach((f) => f(t));
}
