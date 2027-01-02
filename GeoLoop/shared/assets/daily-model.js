export function scoreRows(categories, session, label) {
  return categories.map(c => ({
    name: label(c), max: c.max,
    score: session.games[c.id].scores.reduce((sum, n) => sum + n, 0),
  }));
}
