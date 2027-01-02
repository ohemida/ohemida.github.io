export function clueMatches(f) {
  return f.types.filter(Boolean).length +
    ['generation','height','weight','total','stage'].filter(key => f[key] === 0).length;
}

export function scoreRows(categories, session, label, maxFor) {
  return categories.map(c => ({
    name: label(c), max: maxFor(c, session.games[c.id]),
    score: session.games[c.id].scores.reduce((sum, n) => sum + n, 0),
  }));
}
