// Builds search.json from the sibling loop repos (../AniLoop, ../GameLoop, ../ToonLoop).
// Run: node scripts/build_search.mjs
import {readFileSync, writeFileSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LOOPS = ['AniLoop', 'GameLoop', 'ToonLoop'];
const items = [];
LOOPS.forEach((loop, l) => {
  const pool = JSON.parse(readFileSync(join(root, '..', loop, 'data', 'pool-lite.json'), 'utf8'));
  for (const entry of pool.anime || []) {
    const title = String(entry.title || '').trim();
    if (!title) continue;
    const aliases = [...new Set((entry.aliases || []).map((a) => String(a).trim()))]
      .filter((a) => a && a !== title && a.length <= 80)
      .slice(0, 4);
    const year = entry.year || entry.seasonYear || entry.startYear || null;
    items.push(year ? [l, title, aliases, year] : [l, title, aliases]);
  }
});
writeFileSync(join(root, 'search.json'), JSON.stringify({loops: LOOPS, items}));
console.log(items.length, 'titles');
