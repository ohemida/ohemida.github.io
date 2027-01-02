// A catalogue reference, never an authorization token. Exclude image size aliases.
export function mediaKey(url) {
  const name = url.replace(/\/t\/p\/(w\d+|original)\//, '/t/p/')
    .replace(/\/igdb\/image\/upload\/t_[^/]+\//, '/igdb/image/upload/')
    .replace(/\/revision\/latest(?:\/.*|\?.*)?$/, '');
  let a = 2166136261, b = 5381;
  for (let i = 0; i < name.length; i++) {
    a = Math.imul(a ^ name.charCodeAt(i), 16777619);
    b = Math.imul(b, 33) ^ name.charCodeAt(i);
  }
  return [a,b].map(n => (n >>> 0).toString(16).padStart(8, '0')).join('');
}
export function catalogueAssets(entry) {
  const assets = new Map();
  function add(url, label) {
    if (typeof url !== 'string' || !url.startsWith('https://')) return;
    const id = mediaKey(url);
    if (!assets.has(id)) assets.set(id, {id, label, url});
  }
  add(entry.cover, 'Cover');
  entry.screenshots?.forEach((url,i) => add(url, 'Screenshot ' + (i+1)));
  for (const c of entry.characters || []) add(c.image, 'Character · ' + c.name);
  add(entry.characterImage, 'Character');
  add(entry.silhouette, 'Silhouette');
  for (const [part, label] of [['opening','Opening'],['ending','Ending']]) {
    const m = entry[part];
    add(m?.image, label + ' image');
    m?.images?.forEach((url,i) => add(url, 'Poster ' + (i+1)));
    add(m?.video, label + ' video');
    add(m?.audio, label + ' audio');
  }
  return [...assets.values()];
}
export function resolveAsset(pack, entryId, assetId) {
  const item = pack.anime.find(a => a.id === entryId);
  const asset = item && catalogueAssets(item).find(a => a.id === assetId);
  return asset ? {...asset, entryId, title: item.englishTitle || item.title} : null;
}
// Operate on a fresh pack so an unblock restores the source and old round indexes remain valid.
export function restrictPack(pack, blocked) {
  if (!blocked?.length) return pack;
  const ids = new Set(blocked);
  const allowed = u => u && !(typeof u === 'string' && u.startsWith('https://') && ids.has(mediaKey(u)));
  const clean = value => {
    if (typeof value === 'string') return allowed(value) ? value : value === '' ? '' : null;
    if (Array.isArray(value)) return value.map(clean);
    if (!value || typeof value !== 'object') return value;
    return Object.fromEntries(Object.entries(value).map(([k,v]) => [k,clean(v)]));
  };
  const entry = a => {
    const v = clean(a);
    for (const list of [v.screenshots, v.opening?.images, v.ending?.images]) {
      if (!Array.isArray(list)) continue;
      const spare = list.find(Boolean);
      if (!spare) list.length = 0;
      else list.forEach((url,i) => { if (!url) list[i] = spare; });
    }
    if (v.characters) v.characters = v.characters.filter(c => c.image);
    // A removed main character hands over to the next one, so a round never shows a blank portrait.
    if (a.characterImage && !v.characterImage && v.characters?.length) {
      const next = v.characters[0];
      Object.assign(v, {character: next.name, characterAliases: next.aliases || [next.name], characterImage: next.image});
    }
    for (const key of ['opening','ending']) {
      const part = v[key];
      if (part && !(part.audio || part.video || part.image || part.images?.length)) delete v[key];
    }
    return v;
  };
  const out = {...pack, anime: pack.anime.map(entry)};
  if (pack.legacy) out.legacy = Object.fromEntries(Object.entries(pack.legacy).map(([id,a]) => [id,entry(a)]));
  return out;
}
