/* The Reef That Sings: the (simulated) records and the rules. No drawing here. */
export const SKIPPERS = ["Ana", "Bo", "Cy", "Dee", "Eli", "Fay"];
export const SILENT = [5, 6, 7, 4, 8, 6], SONG = [7, 8, 6, 6, 8, 7];
export const TOWERS = { base: 17, silent: 18, song: 20, of: 25 };
export const total = (a) => a.reduce((s, v) => s + v, 0);
export const mean = (a) => total(a) / a.length;
export const range = (a) => Math.max(...a) - Math.min(...a);
/* one lantern from a tallest stack to a shortest one, until they are level */
export function share(stacks, from) {
  const lo = stacks.indexOf(Math.min(...stacks));
  if (stacks[from] - stacks[lo] < 1 || range(stacks) === 0) return -1;
  stacks[from]--; stacks[lo]++; return lo;
}
/* practice only: the second try is one better, whatever the sound */
export const SONG_FIRST = [false, true, false, true, false, true];
export const practice = () => SILENT.map((first, i) => (SONG_FIRST[i] ? { song: first, silent: first + 1 } : { silent: first, song: first + 1 }));
/* the sponsor's poster shows only the skippers who did better with the song */
export const better = SKIPPERS.map((_, i) => i).filter((i) => SONG[i] > SILENT[i]);
export const perMinute = (count, seconds) => Math.round((count * 60) / seconds);
/* a buoy song: each note different from the one before */
export function songOf(n, buoys = 4, rand = Math.random) {
  const s = [];
  while (s.length < n) { const k = Math.floor(rand() * buoys); if (k !== s[s.length - 1]) s.push(k); }
  return s;
}
