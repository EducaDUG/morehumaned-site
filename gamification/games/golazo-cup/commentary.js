/* The commentator's lines that name a team, in Diego's voice. tools/voice-lines.mjs reads all of them for recording. */
import { TEAMS, PITCH, HANDS } from "./sim.js?v=16";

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
/* short remarks, several for every moment, so the match never sounds the same twice */
export const CHAT = {
  bench: [["The coach is shouting instructions.", "El míster da instrucciones."], ["Look at that bench, full of nerves.", "Cuántos nervios en el banquillo."], ["The coach wants more.", "El entrenador pide más."], ["Orders from the touchline.", "Órdenes desde la banda."]],
  play: [["Lovely passing here.", "Qué buen toque."], ["They keep the ball.", "Mantienen la posesión."], ["Looking for space.", "Buscando espacios."], ["The pace picks up!", "¡Sube el ritmo!"], ["Nice and patient.", "Con mucha paciencia."], ["Down the wing!", "¡Por la banda!"], ["What a touch!", "¡Qué control!"], ["The crowd wants more.", "La grada pide más."], ["Pressure all over.", "Presión en todo el campo."], ["This is wide open.", "Partido muy abierto."], ["Still anyone's game.", "Todo por decidir."], ["Watch this run.", "Atención a esa carrera."]],
  foul: [["Ouch, that's late.", "¡Uy, llegó tarde!"], ["He is down.", "Se queda en el suelo."], ["Clumsy challenge there.", "Una entrada torpe."], ["The referee saw it.", "El árbitro lo ha visto."], ["What a chance now!", "¡Menuda ocasión ahora!"]],
  goalYou: [["What a goal! The crowd goes wild.", "¡Qué golazo! La afición enloquece."], ["Top, top finish!", "¡Qué definición!"], ["Absolutely unstoppable!", "¡Imparable!"], ["Listen to that!", "¡Escucha ese estadio!"], ["Pure magic!", "¡Pura magia!"], ["Right in there!", "¡Hasta el fondo!"]],
  goalThem: [["They scored. There is still time, keep fighting.", "Han marcado. Todavía hay tiempo, sigue luchando."], ["Heads up, team.", "Arriba esas cabezas."], ["That one hurts.", "Ese duele."], ["Time to respond.", "Hay que responder."]],
  save: [["The keeper says no!", "¡El portero dice no!"], ["Huge hands!", "¡Vaya manos!"], ["So, so close.", "Casi, casi."], ["Brilliant stop.", "Paradón del portero."]],
  wall: [["Straight into the wall.", "Directo a la barrera."], ["The wall holds firm.", "La barrera aguanta."], ["No way through.", "Por ahí no pasa."]],
  miss: [["Just off target.", "Por muy poco."], ["That flew away.", "Se ha ido lejos."], ["Oh, what a miss!", "¡Uy, qué fallo!"], ["Try again, champion.", "Otra vez será."]],
  post: [["Off the post!", "¡Al palo!"], ["The woodwork saves them!", "¡Les salva el poste!"]],
  ourSave: [["What a save!", "¡Qué parada!"], ["Safe hands!", "¡Manos seguras!"], ["Our keeper is huge!", "¡Qué grande el portero!"]],
  ourWall: [["Great wall!", "¡Gran barrera!"], ["Bravely blocked.", "Bloqueado con valentía."]],
  theyMiss: [["They wasted it!", "¡La han desperdiciado!"], ["What a relief!", "¡Qué alivio!"]],
  yellow: [["Into the book.", "Amarilla para él."], ["Careful now.", "Cuidado ahora."]],
  drawOpen: [["Who will we face?", "¿Quién nos tocará?"], ["The balls are spinning.", "Ya giran las bolas."], ["Big night. Stay calm.", "Gran noche. Calma."]],
  drawHard: [["A giant! Be brave.", "¡Un gigante! Valentía."], ["The toughest test.", "La prueba más dura."]],
  drawEven: [["This will be close.", "Esto estará muy igualado."], ["Nothing between you.", "Fuerzas muy parejas."]],
  drawEasy: [["A golden chance!", "¡Una oportunidad de oro!"], ["Do not relax yet.", "Sin confiarse."]],
  furious: [["What a controversial call!", "¡Qué decisión tan polémica!"], ["The players are furious!", "¡Los jugadores están furiosos!"], ["Nobody agrees on that.", "Nadie se pone de acuerdo."], ["They will argue all week.", "Se discutirá toda la semana."], ["The referee stands firm.", "El árbitro no cede."]],
  kickoff: [["Here we go!", "¡Allá vamos!"], ["The ball is rolling.", "Ya rueda el balón."], ["Eyes on the game.", "Atentos al juego."]],
  late: [["Final minutes now!", "¡Últimos minutos!"], ["Hearts are racing.", "Corazones a mil."], ["One last push!", "¡Un último esfuerzo!"]],
  half: [["Time to breathe.", "A tomar aire."], ["Plenty to talk about.", "Hay mucho que comentar."]],
};
export const LINES = [...TEAMS.flatMap((t) => Object.values(CALLS).map((f) => f(t))), ...Object.values(CHAT).flat(), ...PITCH.map((p) => p.q), ...HANDS.map((h) => h.why)];
