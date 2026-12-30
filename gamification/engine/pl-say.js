/* Shared screens (stories, tours, how-to cards, mystery box, whale cards) speak with Diego's recorded clips only, never the
   device voice (standards 3tt). Clips: engine/voice/, listed in clips.json by their words. Record with tools/record-shared.py.
   A line with no clip stays silent and is noted in window.__plMissing. */
export const norm = (t) => String(t).replace(/<[^>]+>/g, " ").replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "").replace(/\s+/g, " ").trim();
const book = fetch(new URL("voice/clips.json", import.meta.url)).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
let cur = null, turn = 0;
export function hush() { turn++; if (cur) { cur.pause(); cur = null; } }
export async function say(text, lang) {
  hush(); const mine = turn, l = lang === "es" ? "es" : "en", file = (await book)[l]?.[norm(text)];
  if (mine !== turn) return;
  if (!file) { (window.__plMissing = window.__plMissing || []).push([l, norm(text)]); return; }
  cur = new Audio(new URL(`voice/${file}`, import.meta.url).href); cur.play().catch(() => {});
}
