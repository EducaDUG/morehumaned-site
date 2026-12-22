/* Play Lab scaffolding engine. Shared by EVERY game, built once, never edited for a content change.
   It turns a game's config.json (concepts, levels, questions) into the "start knowing nothing, then apply
   what you learn, then it gets harder" arc, and remembers progress on the device only (nothing leaves the browser).

   Usage in a game:
     import { createProgress } from "../../engine/progress.js";
     const cfg = await (await fetch("config.json")).json();
     const pg = createProgress(cfg, "en");
     const step = pg.next();          // { kind: "teach" | "ask", concept, question?, level }
     pg.answer(step, true|false);     // updates mastery, XP, level
     pg.state                         // { level, xp, streak, mastery{conceptId:0..1}, plays }
   The three phases per concept (this is the scaffold, CLAUDE.md section 4):
     TEACH  - a one-line demonstration in the action, answer shown (the Diner Dash "tutorial customer").
     GUIDED - the question comes with a hint and only two options.
     APPLY  - full question, no hint, combined with earlier concepts, used to gate the next level.
   No fail state: a miss never ends a run. It lowers that concept's mastery a little and brings it back sooner. */

const KEY = "pl-progress-";

function load(id, version) {
  try {
    const v = JSON.parse(localStorage.getItem(KEY + id));
    if (v && v.version === version) return v;
  } catch (e) { /* ignore corrupt saves */ }
  return null; // older schema is discarded gracefully
}

export function createProgress(cfg, lang = "en") {
  const id = cfg.gameId, version = cfg.version || 1;
  const L = (o) => (o && typeof o === "object" && !Array.isArray(o) && (o[lang] ?? o.en)) ?? o;
  const concepts = cfg.concepts; // [{id, name:{en,es}, level, teach:{en,es}}]
  const bank = cfg.questions;    // [{id, concept, tier:1|2|3, q:{}, options:{en:[],es:[]}, answer, hint:{}, hook:{}}]
  const state = load(id, version) || {
    version, level: 1, xp: 0, streak: 0, best: 0, plays: 0, taught: {}, mastery: {}, seen: {}, lastAsked: null
  };
  const save = () => { try { localStorage.setItem(KEY + id, JSON.stringify(state)); } catch (e) { /* private mode */ } };
  const levelsCfg = cfg.levels; // [{level, name:{}, concepts:[ids], applyToAdvance: 0.7, difficulty:{speed, distractors, mixIn}}]
  const lv = () => levelsCfg.find(l => l.level === state.level) || levelsCfg[levelsCfg.length - 1];
  const m = (cid) => state.mastery[cid] ?? 0;

  /** Pick what the player faces next: teach an unseen concept, else ask the weakest, mixing in earlier concepts. */
  function next() {
    const cur = lv();
    const unseen = cur.concepts.find(cid => !state.taught[cid]);
    if (unseen) return { kind: "teach", level: state.level, concept: concepts.find(c => c.id === unseen), text: L(concepts.find(c => c.id === unseen).teach) };
    // weakest concept in this level, with a chance to revisit an earlier one (spaced retrieval)
    const pool = cur.concepts.slice();
    const earlier = levelsCfg.filter(l => l.level < state.level).flatMap(l => l.concepts);
    const mix = cur.difficulty?.mixIn ?? 0.25;
    if (earlier.length && Math.random() < mix) pool.push(...earlier);
    pool.sort((a, b) => m(a) - m(b) || (state.seen[a] || 0) - (state.seen[b] || 0));
    const cid = pool.find(c => c !== state.lastAsked) || pool[0];
    const mastery = m(cid);
    const tier = mastery < 0.34 ? 1 : mastery < 0.67 ? 2 : 3;
    const cands = bank.filter(q => q.concept === cid && q.tier <= tier);
    const q = cands.filter(x => x.tier === tier)[0] ? cands.filter(x => x.tier === tier)[Math.floor(Math.random() * cands.filter(x => x.tier === tier).length)] : cands[Math.floor(Math.random() * cands.length)];
    state.lastAsked = cid;
    const opts = L(q.options).slice();
    const correctText = opts[q.answer];
    const guided = tier === 1;
    let shown = opts.map((t, i) => ({ t, i }));
    if (guided) shown = [shown[q.answer], shown.filter(x => x.i !== q.answer)[0]];
    shown.sort(() => Math.random() - 0.5);
    return { kind: "ask", level: state.level, tier, phase: ["guided", "guided", "apply"][tier - 1], concept: concepts.find(c => c.id === cid),
      question: L(q.q), hint: guided ? L(q.hint) : null, hook: L(q.hook), options: shown.map(x => x.t), correct: shown.findIndex(x => x.t === correctText), id: q.id };
  }

  /** Record a result. Returns { levelUp, xpGained, streak, hook } so the game can show juice and the memory hook. */
  function answer(step, ok) {
    if (step.kind === "teach") { state.taught[step.concept.id] = true; save(); return { levelUp: false, xpGained: 0, streak: state.streak }; }
    const cid = step.concept.id;
    state.seen[cid] = (state.seen[cid] || 0) + 1;
    let gained = 0, levelUp = false;
    if (ok) {
      state.mastery[cid] = Math.min(1, m(cid) + (step.tier === 3 ? 0.3 : step.tier === 2 ? 0.25 : 0.2));
      state.streak++; state.best = Math.max(state.best, state.streak);
      gained = 10 * step.tier + Math.min(state.streak, 10);
      state.xp += gained;
    } else {
      state.mastery[cid] = Math.max(0, m(cid) - 0.1); // comes back sooner, never ends the run
      state.streak = 0;
    }
    const cur = lv(), avg = cur.concepts.reduce((a, c) => a + m(c), 0) / cur.concepts.length;
    if (avg >= (cur.applyToAdvance ?? 0.7) && state.level < levelsCfg.length) { state.level++; levelUp = true; }
    save();
    return { levelUp, xpGained: gained, streak: state.streak, hook: ok ? null : step.hook, level: state.level };
  }

  /** Per-play counter used by the shared play limit (3 plays per session, same rule as Discovery Lab section 31). */
  function startPlay() { state.plays++; save(); }
  function reset() { localStorage.removeItem(KEY + id); }
  /** What the in-game "knowledge fuel" or similar meters read: 0..1 across everything unlocked so far. */
  function overall() {
    const ids = levelsCfg.filter(l => l.level <= state.level).flatMap(l => l.concepts);
    return ids.reduce((a, c) => a + m(c), 0) / (ids.length || 1);
  }
  /** Evidence a teacher or parent can read: concepts met, mastery, level reached. Optional PDF export is added per game. */
  function summary() {
    return { gameId: id, level: state.level, xp: state.xp, best: state.best,
      concepts: concepts.map(c => ({ id: c.id, name: L(c.name), mastery: Math.round(m(c.id) * 100) })) };
  }
  return { state, next, answer, startPlay, reset, overall, summary, lv };
}
