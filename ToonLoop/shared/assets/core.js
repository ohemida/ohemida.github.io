// The rules of a round, for the page and the server. What differs between the Loops is in assets/rules.js.
import {rankFrames} from '../../assets/title-masks.js';
import {CATEGORIES, CONNECTIONS, eligible, extras, FRANCHISE_COUNTS, MILESTONES, OWN_CATEGORIES, PLATFORMS, REPEATS_LAST, sameSeries, SHUFFLE, SILHOUETTE, SILHOUETTE_SLOT, THINGS, ZOOM} from '../../assets/rules.js';
export * from '../../assets/rules.js';
export * from './round.js';
export {animeIndex} from './entry-index.js';
import {rng, shuffled, canAdvance} from './round.js';

export function sceneOrder(entry, random, seed, shown) {
  const shots = entry.screenshots;
  const added = extras[entry.id];
  // Extra scenes must not consume random draws used by other rounds of an existing Daily.
  const extraRandom = added && rng(seed + ':extra-scenes:' + entry.id);
  let remaining = added ? shots.filter(url => added.includes(url)).length : 0;
  const all = shots.map((_, i) => i), first = REPEATS_LAST ? all.filter(i => shots.indexOf(shots[i]) === i) : all;
  const order = shuffled(first, () => remaining-- > 0 ? extraRandom() : random());
  return rankFrames(shots, [...order, ...all.filter(i => !first.includes(i))], shown);
}
export const MAX_SCORE = 100000;
/** Easy / Medium / Hard of an entry in a category; Silhouette uses the screenshot tier (popularity). */
export function categoryLevel(entry, id) {
  return id === SILHOUETTE_SLOT ? entry.difficulty?.screenshot : entry[id]?.difficulty || entry.difficulty?.[id];
}
export const SORT = {
  id: 'sort',
  name: 'Sort',
  verb: 'Put them in order',
  max: 30000,
  rounds: 3,
  description: 'Order four titles by release year, rating and more.',
  loopOnly: true,
};
/** Category loop only, listed under "More categories". */
export const HIGHERLOWER = {
  id: 'higherlower',
  name: 'Higher or Lower',
  verb: 'Click the higher one',
  max: 30000,
  rounds: 1,
  description: 'Two titles, one value. Click the one that is higher and keep the streak going.',
  loopOnly: true,
};
export const ODDONE = {id: 'oddone', name: 'Odd one out', verb: 'Spot the impostor', icon: '⊘', max: 30000, rounds: 3, loopOnly: true,
  description: 'Three portraits belong to the title. Choose the one that slipped in.'};
export const MORE_CATEGORIES = [ZOOM, SILHOUETTE, ...OWN_CATEGORIES, SHUFFLE, SORT, HIGHERLOWER, CONNECTIONS, ODDONE];
export const LOOP_CATEGORIES = [...CATEGORIES, ...MORE_CATEGORIES];
// Dailies of 5-12 December 2026 had Zoom as a sixth category (3 × 10,000), worth up to 130,000.
export const DAILY_MAX = MAX_SCORE + ZOOM.max;
/** The categories a session actually contains, in display order (older Dailies have no Zoom). */
export function sessionCategories(session) {
  return LOOP_CATEGORIES.filter((c) => session?.games?.[c.id]);
}
/** Keeps the first character of every word and hides the remaining letters and digits ("Attack" → "A_____"). */
export function maskTitle(value) {
  return String(value || '')
    .split(/(\s+)/)
    .map((w) =>
      /^\s+$/.test(w) ? w : [...w].map((c, i) => (i === 0 ? c : /[\p{L}\p{N}]/u.test(c) ? '_' : c)).join(''),
    )
    .join('');
}
export function animeTitles(entry) {
  return [
    entry.title,
    entry.englishTitle,
    entry.alternativeTitle,
    entry.japaneseTitle,
    entry.romajiTitle,
    ...(entry.aliases || []),
  ].filter(Boolean);
}
/** Titles accepted as a correct answer: the entry's own titles, in some Loops also every title of its franchise. */
export function answerTitles(entry) {
  return [...animeTitles(entry), ...((FRANCHISE_COUNTS && entry.seriesTitles) || [])];
}
/* One rule for typed titles. A title that exists exactly as typed always wins, because Modern Warfare 2 and Modern Warfare II are
 * two games. Only then small differences are forgiven: 2 / II / Two, & / and, vs / versus, a missing "The", ö / oe, a "(TV)" at the end. */
const NUMERALS = {ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, xi: 11, xii: 12, xiii: 13, xiv: 14, xv: 15, xvi: 16};
const WORDS = {one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, versus: 'vs'};
const has = (map, word) => Object.hasOwn(map, word);
export function looseText(title) {
  const words = String(title ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/&/g, ' and ').replace(/×/g, ' x ').replace(/(\p{L}+)['’`]s(?!\p{L})/gu, (all, word) => (has(NUMERALS, word) ? NUMERALS[word] : word) + 's').replace(/['’`]/g, '').match(/[\p{L}\p{N}]+/gu) || [];
  if (words.length > 1 && ['the', 'a', 'an'].includes(words[0])) words.shift();
  return words
    // The x in Hunter x Hunter is not said. A last X is a name (Mega Man X is not Mega Man 10), and so is X-2.
    .filter((word, i) => word !== 'x' || !i || !/^\p{L}+$/u.test(words[i + 1] || ''))
    .map((word, i) => (i && has(NUMERALS, word) ? NUMERALS[word] : has(WORDS, word) ? WORDS[word] : word)).join(' ');
}
const UMLAUTS = {ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss'};
export const looseForms = (title) =>
  [...new Set([title, String(title ?? '').replace(/\s*\([^()]*\)\s*$/, '')].flatMap((x) => [x, String(x).toLowerCase().replace(/[äöüß]/g, (c) => UMLAUTS[c])]).map((x) => looseText(x).replaceAll(' ', '')))].filter(Boolean);
const formsOf = new WeakMap();
function entryForms(entry) {
  let forms = formsOf.get(entry);
  if (!forms) {
    forms = {title: normalize(entry.title), exactMain: new Set(mainTitles(entry).map(normalize)), exact: new Set(animeTitles(entry).map(normalize)),
      main: new Set(mainTitles(entry).flatMap(looseForms)), all: new Set(animeTitles(entry).flatMap(looseForms))};
    formsOf.set(entry, forms);
  }
  return forms;
}
const mainTitles = (entry) => [entry.title, entry.englishTitle].filter(Boolean);
/** The entry a typed title means. */
/** `wanted`: the answer. If two entries share a name (Zootopia and Zootopia+), that name means the answer. */
export function findTitle(value, entries, wanted) {
  const typed = normalize(value);
  if (!typed) return undefined;
  if (wanted && entryForms(wanted).title === typed) return wanted;
  const keys = looseForms(value);
  return entries.find((a) => entryForms(a).title === typed) || entries.find((a) => entryForms(a).exact.has(typed)) ||
    entries.find((a) => keys.some((k) => entryForms(a).main.has(k))) || entries.find((a) => keys.some((k) => entryForms(a).all.has(k)));
}
/** Whether a typed title is one of `titles`. `entries`: the whole catalog, so that another entry's own title is never taken for this one. */
export function titleIs(value, titles, entries = []) {
  if (matches(value, titles)) return true;
  const typed = normalize(value);
  if (!typed || entries.some((a) => entryForms(a).exactMain.has(typed))) return false;
  const keys = looseForms(value);
  return titles.some((title) => looseForms(title).some((k) => keys.includes(k)));
}
const appearancesByPack = new WeakMap();
/** Combine documented appearances for the same catalog character ID. */
export function characterTitles(entry, character, pack) {
  const works = character?.works || [];
  if (!pack || !character?.id) return works.length ? works : animeTitles(entry);
  let appearances = appearancesByPack.get(pack.anime);
  if (!appearances) {
    appearances = new Map();
    for (const title of pack.anime) {
      for (const figure of title.characters || []) {
        if (!figure.id) continue;
        if (!appearances.has(figure.id)) appearances.set(figure.id, new Set());
        const known = appearances.get(figure.id);
        known.add(title.title);
        for (const work of figure.works || []) known.add(work);
      }
    }
    appearancesByPack.set(pack.anime, appearances);
  }
  return [...new Set([entry.title, ...works, ...(appearances.get(character.id) || [])])];
}
/** Award full credit for the source title or any documented appearance. */
export function characterCredit(value, entry, character, pack) {
  const works = characterTitles(entry, character, pack);
  const entries = pack?.anime || [];
  if (titleIs(value, animeTitles(entry), entries) || titleIs(value, works, entries)) return 1;
  // A title may be known here under a name the list of appearances does not use.
  const found = findTitle(value, entries);
  return found && matches(found.title, works) ? 1 : 0;
}
/** Points for a title credit; older saved rounds may contain half credit or boolean values. */
export const creditPoints = (credit) => (credit === 0.5 ? 250 : credit ? 500 : 0);
export const canonicalAnimeId = (pack, id) => (Object.hasOwn(pack?.redirects || {}, id) ? pack.redirects[id] : id);
export function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export const LEVELS = ['Easy', 'Medium', 'Hard'];
// Which category a mode tab opens from a game page, so it never falls back to the overview: the same one when
// the new mode has it and it is still open there, else the first unfinished one, else the same one's result.
export function modeSwitchTarget(mode, selected, categories, done = new Set()) {
  const has = categories.includes(selected);
  if (mode === 'loop') return has ? selected : categories[0] || null;
  if (has && !done.has(selected)) return selected;
  return categories.find((id) => !done.has(id)) || (has ? selected : categories[0] || null);
}
export function poolCounts(entries) {
  return Object.fromEntries(
    CATEGORIES.map((c) => [
      c.id,
      LEVELS.map((level) =>
        c.id === 'character'
          ? new Set(entries.flatMap((a) => (a.characters || []).filter((v) => v.difficulty === level).map((v) => v.id)))
              .size
          : entries.filter((a) => eligible(a, c.id) && categoryLevel(a, c.id) === level).length,
      ),
    ]),
  );
}
export function practiceCategories(entries) {
  return CATEGORIES.filter(({id}) => {
    if (id === 'character')
      return new Set(entries.flatMap((entry) => (entry.characters || []).map((c) => c.id))).size >= 4;
    return entries.filter((entry) => eligible(entry, id)).length >= (id === 'anidle' ? 1 : 3);
  }).map(({id}) => id);
}
export function createSession(mode, number, seed, items, packKey = 'starter', previous = null, practice = false) {
  const entries = items.map((item) => (typeof item === 'string' ? {id: item} : item)),
    ids = entries.map((a) => a.id);
  if (ids.length < 4 || new Set(ids).size !== ids.length)
    throw new Error(`At least four unique ${THINGS} are required.`);
  const real = items.some((a) => typeof a === 'object' && a.difficulty),
    random = rng(seed),
    games = {};
  const pick = (values, count, avoid = []) => {
    const fresh = shuffled(
        values.filter((v) => !avoid.includes(v.id)),
        random,
      ),
      old = shuffled(
        values.filter((v) => avoid.includes(v.id)),
        random,
      ),
      pool = [...fresh, ...old];
    if (pool.length < count) throw new Error('The media pool has too few matching questions.');
    return pool.slice(0, count);
  };
  const available = practice ? practiceCategories(entries) : null;
  for (const c of CATEGORIES) {
    const old = previous?.games?.[c.id],
      avoid = old?.questions.flat() || [];
    let questions,
      characterRefs = [],
      frames = [],
      levels = [];
    if (available && !available.includes(c.id)) {
      questions = [];
    } else if (!real) {
      const selected = shuffled(ids, random);
      questions = Array.from({length: c.rounds}, (_, i) =>
        c.id === 'character'
          ? Array.from({length: 4}, (_, j) => selected[(i * 4 + j) % ids.length])
          : selected[i % ids.length],
      );
    } else if (c.id === 'character') {
      const characters = entries.flatMap((a) =>
        (a.characters || []).map((v) => ({id: v.id, animeId: a.id, difficulty: v.difficulty})),
      );
      questions = LEVELS.map((level) => {
        const matching = characters.filter((v) => v.difficulty === level);
        const mixed = practice && new Set(matching.map((v) => v.id)).size < 4;
        const candidates = mixed ? characters : matching;
        levels.push(mixed ? 'Mixed' : level);
        const used = old?.characterRefs?.flat() || [];
        const ordered = pick(candidates, candidates.length, used),
          chosen = [];
        for (const v of ordered)
          if (chosen.length < 4 && !chosen.some((x) => x.animeId === v.animeId || x.id === v.id)) chosen.push(v);
        for (const v of ordered) if (chosen.length < 4 && !chosen.some((x) => x.id === v.id)) chosen.push(v);
        if (chosen.length < 4) throw new Error(`Too few characters for ${level}.`);
        characterRefs.push(chosen.map((v) => v.id));
        return chosen.map((v) => v.animeId);
      });
    } else if (c.id === 'anidle') {
      const valid = entries.filter((a) => eligible(a, c.id));
      questions = pick(valid, 1, avoid).map((a) => a.id);
      levels = questions.map((id) => entries.find((a) => a.id === id).difficulty.anidle || 'Medium');
    } else {
      const candidates = entries.filter((a) => eligible(a, c.id));
      const difficulty = (a) => categoryLevel(a, c.id);
      const used = new Set();
      const remainingLevels = new Set(LEVELS);
      questions = LEVELS.map((level) => {
        remainingLevels.delete(level);
        const remaining = candidates.filter((a) => !used.has(a.id));
        const matching = remaining.filter((a) => difficulty(a) === level);
        const extras = remaining.filter((a) => !remainingLevels.has(difficulty(a)));
        const pool = !practice || matching.length ? matching : extras.length ? extras : remaining;
        const choice = pick(pool, 1, avoid)[0];
        used.add(choice.id);
        levels.push(difficulty(choice) || 'Mixed');
        return choice.id;
      });
      if (c.id === 'screenshot')
        frames = questions.map((id) => {
          const a = entries.find((a) => a.id === id);
          return sceneOrder(a, random, seed).slice(0, 3);
        });
    }
    games[c.id] = {
      ...(available && !questions.length ? {unavailable: true} : {}),
      questions,
      index: 0,
      scores: [],
      answers: [],
      hints: [],
      guesses: [],
      attempt: 1,
      done: false,
      levels,
      frames,
      characterRefs,
    };
  }
  return {version: 2, mode, number, seed, packKey, games, createdAt: new Date().toISOString()};
}
/** 1 for the exact title, 0.5 for another title of its franchise (half points), 0 otherwise. */
export function titleCredit(value, entry, entries = []) {
  if (titleIs(value, animeTitles(entry), entries)) return 1;
  return matches(value, entry?.seriesTitles || []) || titleIs(value, entry?.seriesTitles || [], entries) ? 0.5 : 0;
}
/** The -dle: guessing the title itself earns 1, another title of its franchise 0.5. */
export function guessCredit(guess, target) {
  if (!guess || !target) return 0;
  if ((guess.canonicalId || guess.id) === (target.canonicalId || target.id)) return 1;
  return sameSeries(guess, target) ? 0.5 : 0;
}
/** Whether a guess is the right franchise but the wrong title. In a hosted game the server says so (mask.js). */
export const franchiseGuess = (guess, target) =>
  FRANCHISE_COUNTS && !!guess && !!target && (target.masked ? !!target.franchiseGuesses?.includes(guess.id) : guessCredit(guess, target) === 0.5);
/** Whether the -dle takes `b` as a repeat of the guess `a`. Where a franchise counts, its other titles stay open. */
export const repeatsGuess = (a, b) =>
  FRANCHISE_COUNTS ? !!a && !!b && (a.canonicalId || a.id) === (b.canonicalId || b.id) : sameSeries(a, b);
/**
 * What the guesses of a -dle are worth, or null without a right one. The first franchise title saves half of what
 * the answer was worth then; the exact title counts from there on, and never pays less than what was saved.
 */
export function dleResult(guesses, target, find) {
  let best = null;
  guesses.forEach(({id, attempt}, index) => {
    const correct = FRANCHISE_COUNTS ? guessCredit(find(id), target) : sameSeries(find(id), target);
    if (!correct || (best && correct === 0.5)) return;
    best = {correct, index, score: Math.max(best?.score || 0, roundScore('anidle', {correct, attempt}))};
  });
  return best;
}
/** The guess that opens the next clue of the -dle, or null after the last one. */
export const clueTarget = (attempt) => Object.keys(MILESTONES).map(Number).find((guess) => attempt < guess) ?? null;
export function roundScore(category, {correct = false, hints = 0, characters = [], attempt = 1} = {}) {
  if (category === 'character')
    return characters.reduce((s, c) => s + (c.character ? 2000 : 0) + creditPoints(c.anime), 0);
  if (!correct) return 0;
  // A franchise title instead of the exact one (correct === 0.5) earns half of what the answer is worth.
  const share = correct === 0.5 ? 0.5 : 1;
  if (category === 'anidle') return Math.round(share * Math.max(0, 10000 - Math.max(0, attempt - 3) * 500));
  return Math.round(share * Math.max(0, (['oddone', 'screenshot', 'zoom', 'shuffle', 'silhouette', 'eyes'].includes(category) ? 10000 : 5000) - hints * 2500));
}
export function nextInfinity(session, ids, seed) {
  if (!canAdvance(session)) throw new Error('Complete every category first.');
  return createSession('infinity', session.number + 1, seed, ids, session.packKey, session);
}
export function commitRound(session, category, score, answer) {
  const old = session.games[category];
  if (!old || old.done || old.scores.length > old.index) throw new Error('This question has already been submitted.');
  if (!Number.isInteger(score) || score < 0 || score > (category === 'opening' || category === 'ending' ? 5000 : 10000))
    throw new Error('Invalid score.');
  old.scores.push(score);
  old.answers.push(answer);
  if (old.scores.length === old.questions.length) old.done = true;
  return session;
}
export function continueCategory(session, category) {
  const g = session.games[category];
  if (g.done || g.scores.length <= g.index) return false;
  g.index++;
  g.hints = [];
  g.activeFrame = 0;
  g.musicMode = 'audio';
  return true;
}
export const normalize = (value) =>
  String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
export function matches(value, options) {
  return Boolean(normalize(value)) && options.some((x) => normalize(x) === normalize(value));
}
// "Deku (デク)" can be typed as Deku or デク. A note such as "(character)" is not a name.
export const nameForms = (name) => {
  const text = String(name || ''), inside = text.match(/\(([^()]*)\)/)?.[1] || '';
  return [text, text.replace(/\s*\([^()]*\)/g, ' '), ...(/[^\x00-\x7f]/.test(inside) ? [inside] : [])].filter((x) => normalize(x));
};
const SHORT = {mister: 'mr', doctor: 'dr', missus: 'mrs', professor: 'prof', saint: 'st'};
// Character names: the words may come in any order ("Tony Tony Chopper" = "Chopper Tony Tony"),
// because AniList stores many Japanese names family name last.
export const nameWords = (value) =>
  String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((word) => (has(SHORT, word) ? SHORT[word] : word))
    .sort()
    .join(' ');
export function nameMatches(value, options) {
  const names = options.flatMap(nameForms);
  if (matches(value, names)) return true;
  const words = nameWords(value);
  return words.includes(' ') && names.some((x) => nameWords(x) === words);
}
function unknownComparison(guess) {
  return {
    year: null,
    studio: false,
    source: false,
    score: null,
    genres: (guess.genres || []).map((value) => ({value, match: false})),
    ...(PLATFORMS && {platforms: (guess.platforms || []).map((value) => ({value, match: false}))}),
    tags: (guess.tags || []).map((value) => ({value, match: 'none'})),
  };
}
export function compareAnime(guess, target) {
  // A masked target (hosted Daily, packs, Duels) carries the server's feedback instead of its own data.
  if (target?.masked) return target.feedback?.[guess.id] || unknownComparison(guess);
  return {
    year: Math.sign(target.year - guess.year),
    // Spelling/case can differ between sources ("WHITE FOX" vs "White Fox"); compare the normalised name.
    studio: !!normalize(guess.studio) && normalize(guess.studio) === normalize(target.studio),
    source: !!normalize(guess.source) && normalize(guess.source) === normalize(target.source),
    score:
      Number.isFinite(target.score) && Number.isFinite(guess.score)
        ? Math.sign(Math.round(target.score * 100) - Math.round(guess.score * 100))
        : null,
    genres: guess.genres.map((value) => ({value, match: target.genres.includes(value)})),
    ...(PLATFORMS && {platforms: (guess.platforms || []).map((value) => ({value, match: (target.platforms || []).includes(value)}))}),
    tags: guess.tags.map((value) => ({
      value,
      match: target.tags.includes(value) ? 'primary' : (target.secondary || []).includes(value) ? 'secondary' : 'none',
    })),
  };
}
export function skipAnidle(session) {
  const g = session.games.anidle;
  if (g.done || g.attempt <= 3) return false;
  const target = clueTarget(g.attempt);
  if (!target) return false;
  g.attempt = target;
  return true;
}
export function summarizeAnidle(guesses, entries, target, byId = new Map(entries.map((a) => [a.id, a]))) {
  const summary = {
    year: {lower: null, upper: null, exact: null},
    score: {lower: null, upper: null, exact: null},
    studios: [],
    sources: [],
    genres: [],
    ...(PLATFORMS && {platforms: []}),
    tags: [],
  };
  const add = (key, value) => {
    if (value && !summary[key].includes(value)) summary[key].push(value);
  };
  const bound = (key, value, comparison, step) => {
    if (!Number.isFinite(value) || comparison === null) return;
    const b = summary[key];
    if (comparison === 0) b.exact = value;
    else if (comparison > 0) b.lower = Math.max(b.lower ?? -Infinity, Math.round((value + step) * 100) / 100);
    else b.upper = Math.min(b.upper ?? Infinity, Math.round((value - step) * 100) / 100);
  };
  for (const guess of guesses) {
    const a = byId.get(guess.id);
    if (!a) continue;
    const c = compareAnime(a, target);
    bound('year', a.year, c.year, 1);
    bound('score', a.score, c.score, 0.01);
    if (c.studio) add('studios', a.studio);
    if (c.source) add('sources', a.source);
    c.genres.filter((t) => t.match).forEach((t) => add('genres', t.value));
    (c.platforms || []).filter((t) => t.match).forEach((t) => add('platforms', t.value));
    for (const tag of c.tags.filter((t) => t.match !== 'none')) {
      const existing = summary.tags.find((t) => t.value === tag.value);
      if (!existing) summary.tags.push(tag);
      else if (tag.match === 'primary') existing.match = 'primary';
    }
  }
  return summary;
}
export function videoBounds(duration, window = {}) {
  if (!Number.isFinite(duration) || duration <= 0) return {start: 0, end: 0};
  const start = Math.max(
    0,
    Math.min(
      duration,
      Number.isFinite(window.startSeconds) ? window.startSeconds : duration * (window.startFraction ?? 0.35),
    ),
  );
  const end = Math.max(
    0,
    Math.min(
      duration,
      Number.isFinite(window.endSeconds) ? window.endSeconds : duration * (window.endFraction ?? 0.65),
    ),
  );
  if (end <= start) throw new Error('The video window ends before it starts.');
  return {start, end};
}
