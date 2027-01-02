// Builds search.json from the Loops built next to this repository, in ../Loops/build.
// Run: node ../Loops/scripts/loops.mjs build && node scripts/build_search.mjs
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LOOPS = (await import('../../Loops/build/AniLoop/shared/assets/loops.js')).LOOPS.map(({name}) => name);
const items = [];
LOOPS.forEach((loop, l) => {
  const pool = JSON.parse(readFileSync(join(root, '../Loops/build', loop, 'data', ['GeoLoop', 'PokeLoop'].includes(loop) ? 'pool.json' : 'pool-lite.json'), 'utf8'));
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
const json = JSON.stringify({loops: LOOPS, items});
writeFileSync(join(root, 'search.json'), json);
writeFileSync(join(root, 'search.json.gz'), gzipSync(json, {level:9}));
const version = createHash('sha256').update(json).digest('hex').slice(0,10);
const script = join(root, 'search.js');
writeFileSync(script, readFileSync(script, 'utf8').replace(/search.json.gz\?v=[a-f0-9]+/, 'search.json.gz?v=' + version));
console.log(items.length, 'titles');
