import {poolCounts, eligible, animeTitles, animeIndex, normalize, looseText, looseForms, nameForms, nameWords} from './core.js';
const indexes = new WeakMap();
const lower = (value) => String(value ?? '').toLocaleLowerCase('en');

function typoDistance(a, b) {
  const max = 2;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let twiceBefore;
  let before = Array.from({length: b.length + 1}, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const row = Array(b.length + 1).fill(max + 1);
    row[0] = i;
    for (let j = Math.max(1, i - max); j <= Math.min(b.length, i + max); j++) {
      row[j] = Math.min(row[j - 1] + 1, before[j] + 1, before[j - 1] + Number(a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        row[j] = Math.min(row[j], twiceBefore[j - 2] + 1);
    }
    twiceBefore = before;
    before = row;
  }
  return before[b.length];
}
// Character names, words in any order: "tony tony ch" finds Chopper Tony Tony. Every typed word starts its own word.
function startsWords(typed, name) {
  const left = name.split(' ');
  return typed.every((word) => {
    const at = left.findIndex((other) => other.startsWith(word));
    return at >= 0 && left.splice(at, 1);
  });
}
export function catalogIndex(source) {
  if (indexes.has(source)) return indexes.get(source);
  const entries = Array.isArray(source) ? source : source.anime;
  const byId = Array.isArray(source) ? new Map(entries.map((a) => [a.id, a])) : animeIndex(source);
  const makeRecords = (characters) => {
    const seen = new Set();
    return entries
      .flatMap((a) =>
        characters
          ? (a.characters || []).map((c) => ({title: c.name, aliases: c.aliases || [], subtitle: ''}))
          : [
              {
                title: a.englishTitle || a.alternativeTitle || a.title,
                aliases: animeTitles(a),
                subtitle: a.japaneseTitle || a.title,
                cover: a.cover || null,
                id: a.id,
              },
            ],
      )
      .filter((r) => {
        if (seen.has(r.title)) return false;
        seen.add(r.title);
        return true;
      })
      .map((r) => {
        const names = [r.title, ...r.aliases], values = characters ? names.flatMap(nameForms) : names;
        return {...r, words: characters ? [...new Set(values.map(nameWords))] : [], terms: [...new Set([...values.map(lower), ...(characters ? [] : values.map(looseText))])].filter(Boolean),
          fuzzyTerms: [...new Set([...values.map(normalize), ...(characters ? [] : values.flatMap(looseForms))])].filter(Boolean)};
      });
  };
  let counts;
  // Search lists take a while to build, so each one is made when it is first searched.
  const records = {};
  const recordsOf = (type) => (records[type] ??= makeRecords(type === 'character'));
  let exactTitles;
  let library;
  const makeLibrary = () => entries.map((a) => ({
    anime: a,
    terms: [
      a.title,
      a.englishTitle,
      a.alternativeTitle,
      a.japaneseTitle,
      ...(a.aliases || []),
      ...(a.characters || []).map((c) => c.name),
    ]
      .filter(Boolean)
      .map(lower),
  }));
  const index = {
    byId,
    get counts() {
      return (counts ??= poolCounts(entries));
    },
    matchingTitles(value) {
      if (!exactTitles) {
        exactTitles = new Map();
        for (const entry of entries) {
          for (const key of new Set(animeTitles(entry).map(normalize).filter(Boolean))) {
            if (!exactTitles.has(key)) exactTitles.set(key, []);
            exactTitles.get(key).push(entry);
          }
        }
      }
      return exactTitles.get(normalize(value)) || [];
    },
    // `hide(record)` drops records from the results, e.g. titles already guessed in Anidle.
    suggest(query, type = 'anime', limit = 7, hide = null) {
      query = lower(query.trim());
      if (!query) return [];
      const exact = [],
        prefix = [],
        other = [],
        unmatched = [];
      const key = normalize(query), title = type !== 'character';
      const queries = [...new Set([query, ...(title ? [looseText(query)] : [])])].filter(Boolean), keys = [key, ...(title ? looseForms(query) : [])].filter(Boolean);
      // The longest typed word chooses first, so a short beginning never takes its place.
      const words = title ? '' : nameWords(query), typed = words.includes(' ') ? words.split(' ').sort((a, b) => b.length - a.length) : null;
      for (const r of recordsOf(title ? 'anime' : 'character')) {
        if (hide?.(r)) continue;
        if (r.terms.includes(query) || keys.some((k) => r.fuzzyTerms.includes(k)) || (typed && r.words.includes(words))) exact.push(r);
        else if (r.terms.some((term) => queries.some((q) => term.startsWith(q)))) prefix.push(r);
        else if (r.terms.some((term) => queries.some((q) => term.includes(q)))) other.push(r);
        else if (typed && r.words.some((name) => startsWords(typed, name))) other.push(r);
        else unmatched.push(r);
      }
      const results = [...exact, ...prefix, ...other];
      if (results.length < limit && key.length >= 5) {
        const fuzzy = [];
        for (const r of unmatched) {
          let distance = 3;
          for (const term of r.fuzzyTerms) {
            distance = Math.min(distance, typoDistance(key, term));
            if (distance === 1) break;
          }
          if (distance <= 2) fuzzy.push({r, distance});
        }
        fuzzy.sort((a, b) => a.distance - b.distance);
        results.push(...fuzzy.slice(0, limit - results.length).map(({r}) => r));
      }
      return results.slice(0, limit);
    },
    search(query, category = 'all') {
      query = lower(query.trim());
      return (library ??= makeLibrary())
        .filter(
          (r) =>
            (category === 'all' || eligible(r.anime, category)) && (!query || r.terms.some((t) => t.includes(query))),
        )
        .map((r) => r.anime);
    },
  };
  indexes.set(source, index);
  return index;
}
