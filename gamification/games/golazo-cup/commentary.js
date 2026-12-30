/* The commentator's lines that name a team, in Diego's voice. tools/voice-lines.mjs reads all of them for recording. */
import { TEAMS } from "./sim.js?v=3";

const THE = ["USA", "UAE", "PHI"];
const en = (t) => (THE.includes(t.id) ? "the " : "") + t.en, cap = (s) => s[0].toUpperCase() + s.slice(1);
export const CALLS = {
  plays: (t) => [`Here come ${en(t)}!`, `¡Juega ${t.es}!`],
  against: (t) => [`Against ${en(t)}.`, `Contra ${t.es}.`],
  goal: (t) => [`Goal for ${en(t)}!`, `¡Gol de ${t.es}!`],
  freekick: (t) => [`Free kick to ${en(t)}.`, `Tiro libre para ${t.es}.`],
  penalty: (t) => [`Penalty to ${en(t)}.`, `Penalti para ${t.es}.`],
  red: (t) => [`Red card for ${en(t)}.`, `Tarjeta roja para ${t.es}.`],
  winner: (t) => [`${cap(en(t))} win the match!`, `¡${t.es} gana el partido!`],
};
export const LINES = TEAMS.flatMap((t) => Object.values(CALLS).map((f) => f(t)));
