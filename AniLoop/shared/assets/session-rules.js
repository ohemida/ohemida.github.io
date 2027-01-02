import {CATEGORIES, ZOOM, sessionCategories} from '../../core.js';

export function createSessionRules({cat, packKey, anime, maskedEntries, animeLookup}) {
  function validSession(s) {
    const categories =
      s?.mode === 'loop' && cat(s.category) ? [cat(s.category)] : s?.games?.zoom ? [...CATEGORIES, ZOOM] : CATEGORIES;
    return (
      s?.version === 2 &&
      s.packKey === packKey() &&
      categories.every((c) => {
        const g = s.games?.[c.id];
        return (
          g &&
          Array.isArray(g.questions) &&
          g.questions.length === c.rounds &&
          Array.isArray(g.scores) &&
          Array.isArray(g.answers) &&
          Array.isArray(g.hints) &&
          Array.isArray(g.guesses) &&
          Number.isInteger(g.index) &&
          g.index >= 0 &&
          g.index < c.rounds &&
          g.questions.flat().every((id) => (s.hosted && String(id).startsWith('masked:loop:')) || anime(id))
        );
      })
    );
  }
  function hasProgress(s) {
    return Object.values(s?.games || {}).some((g) => g.scores?.length);
  }
  function knownEntry(index, id) {
    return maskedEntries.get(id) || index.get(id);
  }
  function sessionAnimeKnown(s, entries) {
    const index = animeLookup(entries);
    return (
      CATEGORIES.every((c) => s?.games?.[c.id]) &&
      sessionCategories(s).every((c) => {
        const g = s.games[c.id];
        if (!Array.isArray(g.questions)) return false;
        if (!g.questions.flat().every((id) => knownEntry(index, id))) return false;
        return (
          c.id !== 'character' ||
          (g.characterRefs || []).every((refs, r) =>
            refs.every((ref, i) => knownEntry(index, g.questions[r]?.[i])?.characters?.some((x) => x.id === ref)),
          )
        );
      })
    );
  }
  return {validSession, hasProgress, knownEntry, sessionAnimeKnown};
}
