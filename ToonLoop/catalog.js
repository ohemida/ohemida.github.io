import {poolCounts, eligible, animeTitles, animeIndex, normalize, looseText, looseForms, nameForms} from './core.js';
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
                subtitle: '',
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
        return {...r, terms: [...new Set([...values.map(lower), ...(characters ? [] : values.map(looseText))])].filter(Boolean),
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
      for (const r of recordsOf(title ? 'anime' : 'character')) {
        if (hide?.(r)) continue;
        if (r.terms.includes(query) || keys.some((k) => r.fuzzyTerms.includes(k))) exact.push(r);
        else if (r.terms.some((term) => queries.some((q) => term.startsWith(q)))) prefix.push(r);
        else if (r.terms.some((term) => queries.some((q) => term.includes(q)))) other.push(r);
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

const catalogGroupLabels = new WeakMap();

/** Group the current results without changing title identity or filter order. */
export function catalogGroups(source, results) {
  let labels = catalogGroupLabels.get(source);
  if (!labels) {
    labels = new Map();
    const byTitle = new Map(source.map((entry) => [entry.title, entry]));
    const links = new Map(source.map((entry) => [entry.id, []]));
    for (const entry of source) {
      for (const title of entry.seriesTitles || []) {
        const related = byTitle.get(title);
        if (!related) continue;
        links.get(entry.id).push(related);
        links.get(related.id).push(entry);
      }
    }
    const visited = new Set();
    for (const entry of source) {
      if (visited.has(entry.id)) continue;
      const series = [entry];
      visited.add(entry.id);
      for (const member of series) {
        for (const related of links.get(member.id)) {
          if (visited.has(related.id)) continue;
          visited.add(related.id);
          series.push(related);
        }
      }
      if (series.length === 1) continue;
      series.sort((a, b) => (a.year || Infinity) - (b.year || Infinity) || a.title.localeCompare(b.title));
      for (const member of series) labels.set(member.id, series[0].title);
    }
    catalogGroupLabels.set(source, labels);
  }
  const groups = new Map();
  for (const entry of results) {
    const name = labels.get(entry.id);
    const key = name ? `group:${name}` : `title:${entry.id}`;
    if (!groups.has(key)) groups.set(key, {name, entries: []});
    groups.get(key).entries.push(entry);
  }
  return [...groups.values()];
}
