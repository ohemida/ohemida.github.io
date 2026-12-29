// Builds search.json from the sibling loop repos (../AniLoop, ../GameLoop, ../ToonLoop, ../GeoLoop, ../PokeLoop).
// Run: node scripts/build_search.mjs
import {readFileSync, writeFileSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LOOPS = (await import('../../AniLoop/shared/assets/loops.js')).LOOPS.map(({name}) => name);
const items = [];
LOOPS.forEach((loop, l) => {
  const pool = JSON.parse(readFileSync(join(root, '..', loop, 'data', ['GeoLoop', 'PokeLoop'].includes(loop) ? 'pool.json' : 'pool-lite.json'), 'utf8'));
  for (const entry of pool.anime || pool.pokemon || []) {
    const title = String(entry.title || entry.name || '').trim();
    if (!title) continue;
    const names = loop === 'GeoLoop' ? [entry.capital, ...(entry.aliases || []), ...(entry.capitals || [])] : entry.aliases || [];
    const aliases = [...new Set(names.map((a) => String(a || '').trim()))]
      .filter((a) => a && (loop === 'GeoLoop' || a !== title) && a.length <= 80)
      .slice(0, loop === 'GeoLoop' ? Infinity : 4);
    const year = entry.year || entry.seasonYear || entry.startYear || null;
    items.push(year ? [l, title, aliases, year] : [l, title, aliases]);
  }
});
writeFileSync(join(root, 'search.json'), JSON.stringify({loops: LOOPS, items}));
console.log(items.length, 'titles');
