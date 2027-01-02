// A second complete partition counts even if it reuses some of the original groups.
// Like the generator, require each chosen rule to match exactly four of the tiles.
export function uniqueBoard(groups, rules, byId) {
  const tiles = groups.flatMap(g => g.ids).map(id => byId.get(id));
  const sets = new Set();
  for (const rule of rules) {
    let mask = 0, count = 0;
    for (let i = 0; i < tiles.length; i++) {
      if (!rule.match(tiles[i])) continue;
      if (++count > 4) break;
      mask |= 1 << i;
    }
    if (count === 4) sets.add(mask);
  }
  // Each original group occupies four consecutive bits.
  const original = new Set([0x000f, 0x00f0, 0x0f00, 0xf000]);
  function alternative(left, changed) {
    if (!left) return changed;
    const first = left & -left;
    for (const set of sets) {
      if ((set & first) && (set & left) === set && alternative(left ^ set, changed || !original.has(set))) return true;
    }
    return false;
  }
  return !alternative(0xffff, false);
}
