// Guest progress is a sealed server response. Preserve it in memory if this tab
// lacks storage permission or the browser is out of space.
const volatile = new Map();
let warned = false;
export function read(key) {
  if (volatile.has(key)) return volatile.get(key);
  try { return localStorage.getItem('pokeloop-'+key) || undefined; } catch { return undefined; }
}
export function save(key,value) {
  try {
    if (value) localStorage.setItem('pokeloop-'+key,value);
    else localStorage.removeItem('pokeloop-'+key);
    volatile.delete(key);
  } catch {
    volatile.set(key,value || undefined);
    if (!warned) {
      warned=true;
      globalThis.dispatchEvent?.(new Event('pokeloop:temporary'));
    }
  }
}
/** Rounds became worth 100,000 points instead of 50,000. The results a guest kept in this browser are doubled once.
 * Then a pack went from 100,000 to 40,000, and the kept best results shrink with it. */
export function doubleOldPoints() {
  const now = read('points');
  if (now === 'split') return;
  const change = (key, edit) => {
    try {
      const value = JSON.parse(read(key));
      edit(value);
      save(key, JSON.stringify(value));
    } catch { /* Nothing kept yet. */ }
  };
  const twice = (points) => (Number.isFinite(points) ? points * 2 : points), all = (list) => Object.fromEntries(Object.entries(list || {}).map(([id, points]) => [id, twice(points)]));
  if (!now) {
  change('statistics', (kept) => { for (const round of kept.rounds) Object.assign(round, {score: twice(round.score), breakdown: all(round.breakdown)}); });
  change('packs', (kept) => { for (const run of Object.values(kept)) run.best = twice(run.best); });
  change('archive', (kept) => {
    for (const round of Object.values(kept.days || {})) round.score = twice(round.score);
    kept.daily = all(kept.daily);
  });
  }
  change('packs', (kept) => { for (const run of Object.values(kept)) if (run.best) run.best = Math.round(run.best * 0.4); });
  save('points', 'split');
}
