// Finds an entry of the library by its id, retired ids included.
import {animeTitles} from '../../core.js';

const animeIndexes = new WeakMap();
/** Retired IDs remain renderable in saved sessions, but never enter new question or suggestion pools. */
export function animeIndex(pack) {
  if (animeIndexes.has(pack)) return animeIndexes.get(pack);
  const index = new Map(pack.anime.map((entry) => [entry.id, entry]));
  for (const [id, canonicalId] of Object.entries(pack.redirects || {})) {
    const canonical = index.get(canonicalId);
    if (!canonical || index.has(id)) continue;
    const old = Object.hasOwn(pack.legacy || {}, id) ? pack.legacy[id] : null;
    index.set(
      id,
      old
        ? {
            ...old,
            canonicalId,
            aliases: [...new Set([...animeTitles(old), ...animeTitles(canonical)])],
          }
        : canonical,
    );
  }
  animeIndexes.set(pack, index);
  return index;
}
