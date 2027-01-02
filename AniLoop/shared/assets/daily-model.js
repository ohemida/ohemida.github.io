export function clueMatches(r) {
  const chips = [...(r.platforms || []), ...r.genres].filter(x => x.match).length;
  return chips + r.tags.filter(x => x.match === 'primary').length +
    [r.year === 0, r.studio, r.source, r.score === 0].filter(Boolean).length;
}

export function scoreRows(categories, session, label) {
  return categories.map(c => ({
    name: label(c), max: c.max,
    score: session.games[c.id].scores.reduce((sum, n) => sum + n, 0),
  }));
}

