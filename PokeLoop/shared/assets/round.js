// The basics of a round that are the same in all five Loops: drawing, adding up, streaks and the leaderboard score.
import {MAX_SCORE, sessionCategories} from '../../core.js';

/** Infinity streaks count finished rounds: a round worth at least a quarter of its points (25,000 of 100,000)
 *  extends the streak, a weaker round resets it. Single wrong answers inside a round do not matter. */
export const STREAK_SHARE = 0.25;
/** The leaderboard entry of a finished round, always out of 100,000: a round that still has Zoom (the Dailies
 *  of 5-12 December 2026) is scaled by 100,000 / 130,000, its categories too. */
export function storedScore(session) {
  const categories = sessionCategories(session),
    factor = Math.min(1, MAX_SCORE / sessionMax(session));
  const raw = Object.fromEntries(categories.map(({id}) => [id, session.games[id].scores.reduce((a, b) => a + b, 0)]));
  return {
    score: Math.round(totalScore(session) * factor),
    breakdown: Object.fromEntries(Object.entries(raw).map(([id, points]) => [id, Math.round(points * factor)])),
  };
}
export function streakRound(session) {
  return totalScore(session) >= sessionMax(session) * STREAK_SHARE;
}
/** Highest possible score of a session. */
export function sessionMax(session) {
  return sessionCategories(session).reduce((sum, c) => sum + c.max, 0);
}
export function rng(seed) {
  let a = 2166136261;
  for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffled(items, random) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function totalScore(session) {
  return Object.values(session.games).reduce((s, g) => s + g.scores.reduce((a, b) => a + b, 0), 0);
}
export function completedCount(session) {
  return sessionCategories(session).filter((c) => session.games[c.id]?.done).length;
}
export function canAdvance(session) {
  return session.mode === 'infinity' && completedCount(session) === sessionCategories(session).length;
}
