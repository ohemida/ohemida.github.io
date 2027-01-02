import {uniqueBoard} from './unique-board.js';
import {GROUPS} from '../../assets/loop.js';
import {hideTitle, tileArea, titleArea} from '../../assets/title-masks.js';
// "More categories" of the Category loop: Shuffle (a scene cut into 3x3 swapped tiles) and Sort (put four
// titles in order by year, rating, episodes...). Shared by AniLoop, GameLoop and ToonLoop.
import {sceneOrder, createSession, eligible, maskTitle, nameMatches, rng, shuffled} from '../../core.js';
import {createZoomSession} from './zoom.js';

/** What a right answer in the Daily bonus pays after 0, 1, 2 and 3 clues. The server uses the same list. */
export const BONUS_PAY = [50, 35, 20, 5];
/** The title clue below the clue buttons. Its room is there from the start, so nothing moves when it opens. */
export const hintTitle = (g, lines, rows = 1) =>
  g.scores.length > g.index ? '' : `<p class="hint-text hint-title" role="status" style="--rows:${rows}">${lines.filter(Boolean).join('<br>')}</p>`;
export const SORT_ID = 'sort';
export const SHUFFLE_ID = 'shuffle';
export const HIGHERLOWER_ID = 'higherlower';
// A Higher/Lower run is one long seeded chain: each step compares the current title's value against the
// next one's on a single metric. The chain is long enough to feel endless but is deterministic, so a daily
// run is identical for everyone and shareable. The value of the next title is hidden in the UI only — the
// grading is on the server, the same trust model as Sort (the browser already knows every title's numbers).
const HL_CHAIN = 40;
const HL_STEP = 2000;
/** The Daily bonus plays the same chain with lives: a miss costs one, and the run ends at HL_GOAL right answers. */
export const HL_LIVES = 3, HL_GOAL = 15;
export const hlRight = (g) => g.scores.filter(Boolean).length;
export const hlLives = (g) => g.lives - g.scores.length + hlRight(g);
// Metrics that read naturally as "higher / lower". Reuses the Sort getters; only those with real spread.
const HL_METRICS = ['score', 'members', 'ratings', 'votes', 'year'];
export const higherLowerValue = (key, entry) => (SORT_CRITERIA[key] ? value(key, entry) : null);
export const higherLowerLabel = (key) => SORT_CRITERIA[key]?.label || key;
export const higherLowerShow = (key, v) => (v == null ? '—' : (SORT_CRITERIA[key]?.show ? SORT_CRITERIA[key].show(v) : String(v)));
export const higherLowerMetrics = (entries) =>
  HL_METRICS.filter((key) => SORT_CRITERIA[key] && entries.filter((a) => value(key, a) !== null && a.cover).length >= HL_CHAIN + 10);
export const canPlayHigherLower = (entries) => higherLowerMetrics(entries).length >= 1;
const LEVELS = ['Easy', 'Medium', 'Hard'];
const TILES = 9;
const SORT_SIZE = 4;
export const SORT_POINTS = 2500;
export const SILHOUETTE_ID = 'silhouette';
const silhouetteEligible = (a) => Boolean(a.silhouette);
export const canPlaySilhouette = (entries) => entries.filter(silhouetteEligible).length >= 3;
export const EYES_ID = 'eyes';
/** Eyes Only: the part of the main character's portrait shown, as [top, height] in percent of its height.
 *  AniList portraits are head shots, so the eyes almost always sit in the first band. Clue 2 shows it all. */
export const EYES_BANDS = [
  [24, 24],
  [14, 50],
  [0, 100],
];
const eyesEligible = (a) => Boolean(a.characterImage && a.character);
export const canPlayEyes = (entries) => entries.filter(eyesEligible).length >= 3;

/** What Sort can order by. `asc` puts the smallest value first. Only criteria with values in the pool are used. */
export const SORT_CRITERIA = {
  year: {label: 'Release year', order: 'oldest first', asc: true, get: (a) => a.year, show: (v) => String(v)},
  score: {label: 'Rating', order: 'highest first', get: (a) => a.score, show: (v) => Number(v).toFixed(1)},
  episodes: {label: 'Episodes', order: 'most first', get: (a) => a.stats?.episodes},
  minutes: {label: 'Minutes per episode', order: 'longest first', get: (a) => a.stats?.minutes},
  members: {label: 'Members on AniList', order: 'most first', get: (a) => a.stats?.members},
  ratings: {label: 'Ratings on IGDB', order: 'most first', get: (a) => a.stats?.ratings},
  hours: {label: 'Hours to beat', order: 'longest first', get: (a) => a.stats?.hours},
  platforms: {label: 'Platform families', order: 'most first', get: (a) => a.stats?.platforms},
  votes: {label: 'Votes on TMDB', order: 'most first', get: (a) => a.stats?.votes},
  seasons: {label: 'Seasons', order: 'most first', get: (a) => a.stats?.seasons},
};
// Popularity decides which titles count as well known (easy questions use the best known).
const fame = (a) => a.stats?.members ?? a.stats?.ratings ?? a.stats?.votes ?? 0;
const value = (key, a) => {
  const v = SORT_CRITERIA[key].get(a);
  return Number.isFinite(v) && v > 0 ? v : null;
};
export const sortCriteria = (entries) =>
  Object.keys(SORT_CRITERIA).filter((key) => entries.filter((a) => value(key, a) !== null).length >= 40);
export const canPlaySort = (entries) => sortCriteria(entries).length >= 3;
export const canPlayShuffle = (entries) => entries.filter((a) => eligible(a, 'zoom')).length >= 3;

function emptyGame(questions, levels) {
  return {questions, levels, index: 0, scores: [], answers: [], hints: [], guesses: [], attempt: 1, done: false};
}
function loopSession(category, number, seed, packKey, game) {
  return {version: 2, mode: 'loop', number, seed, packKey, category, createdAt: new Date().toISOString(), games: {[category]: game}};
}

/** Three Sort questions, each with its own criterion and four titles whose values all differ. */
export function createSortSession(number, seed, entries, packKey) {
  const random = rng(seed + ':sort');
  const criteria = shuffled(sortCriteria(entries), random).slice(0, 3);
  const used = new Set();
  const questions = criteria.map((key, i) => {
    const known = entries.filter((a) => value(key, a) !== null && a.cover).sort((a, b) => fame(b) - fame(a));
    // Easy questions pick from the best-known titles, hard ones from the whole pool.
    const reach = [0.15, 0.4, 1][i];
    const pool = shuffled(known.slice(0, Math.max(SORT_SIZE * 6, Math.ceil(known.length * reach))), random);
    const picked = [];
    for (const a of pool) {
      if (picked.length === SORT_SIZE) break;
      if (used.has(a.id) || picked.some((b) => value(key, b) === value(key, a))) continue;
      picked.push(a);
    }
    picked.forEach((a) => used.add(a.id));
    return picked.map((a) => a.id);
  });
  const game = emptyGame(questions, LEVELS.slice());
  game.criteria = criteria;
  return loopSession(SORT_ID, number, seed, packKey, game);
}
/** The ids of one Sort question in the right order. */
// One run = a metric + a chain of titles where each consecutive pair's values differ by a real margin
// (no coin-flip near-ties). The player compares title[i] against title[i+1]; a correct call advances, a
// wrong one ends the run. Easy early, drawing from the best-known titles; later links reach the whole pool.
export function createHigherLowerSession(number, seed, entries, packKey, {lives = 0} = {}) {
  const random = rng(seed + ':higherlower');
  const metrics = higherLowerMetrics(entries);
  const metric = metrics.length ? metrics[Math.floor(random() * metrics.length)] : 'score';
  const known = entries
    .filter((a) => value(metric, a) !== null && a.cover)
    .sort((a, b) => fame(b) - fame(a));
  // A tie-ish pair is unfair; require the two values to differ by at least this, scaled to the metric's range.
  const span = (value(metric, known[0]) ?? 1) - (value(metric, known[known.length - 1]) ?? 0);
  const margin = Math.max(Math.abs(span) * 0.01, metric === 'year' ? 1 : 0.05);
  const pool = shuffled(known, random);
  const chain = [pool[0]];
  for (const a of pool) {
    if (chain.length >= HL_CHAIN) break;
    const last = chain[chain.length - 1];
    if (a.id === last.id || chain.some((b) => b.id === a.id)) continue;
    if (Math.abs(value(metric, a) - value(metric, last)) >= margin) chain.push(a);
  }
  const game = emptyGame(chain.map((a) => a.id), chain.map(() => 'Mix'));
  game.metric = metric;
  if (lives) game.lives = lives;
  return loopSession(HIGHERLOWER_ID, number, seed, packKey, game);
}

// Grades one Higher/Lower step in place: advances on a correct call, ends the run on a wrong one or when the
// chain is spent. Ties count as correct (generation avoids them anyway). Returns the revealed next value.
export function higherLowerStep(g, choice, lookup) {
  const ids = g.questions;
  if (g.index >= ids.length - 1) {
    g.done = true;
    return {correct: true, done: true};
  }
  const current = value(g.metric, lookup(ids[g.index]));
  const next = value(g.metric, lookup(ids[g.index + 1]));
  const correct = choice === 'higher' ? next >= current : next <= current;
  g.answers.push({choice, correct, value: String(next), reveal: next, current, metric: g.metric});
  g.scores.push(correct ? HL_STEP : 0); // 15 correct calls reach the category's 30,000 max
  if (correct || g.lives) {
    g.index++;
    if (g.index >= ids.length - 1) g.done = true;
  } else g.done = true;
  if (g.lives && (hlRight(g) >= HL_GOAL || hlLives(g) < 1)) g.done = true;
  return {correct, reveal: next, done: g.done};
}

// Connections: 16 tiles, four hidden groups of four (by studio, source, decade or genre). A board is only
// used if it is uniquely solvable — every tile matches exactly one of the four chosen groups — so there is
// never a defensible second answer. Like Sort, the client can derive the grouping from the local pool, so
// the server grading (not hiding) is what keeps the leaderboard honest.
export const CONNECTIONS_ID = 'connections';
const CONN_PER = 4;
// Rank within the current catalog. Member counts, votes and ratings have different scales.
function connKnown(entries) {
  const ranked = entries.filter((a) => a.title && a.cover && fame(a) > 0).sort((a,b) => fame(b) - fame(a));
  const names = new Set();
  return ranked.slice(0, Math.max(80, Math.ceil(ranked.length * 0.6))).filter((a) => {
    const name = (a.englishTitle || a.alternativeTitle || a.title).trim().toLowerCase();
    if (names.has(name)) return false;
    names.add(name);
    return true;
  });
}
function connCandidates(entries) {
  const known = connKnown(entries);
  const cats = [];
  const bucket = (get, attr, label) => {
    const m = new Map();
    for (const a of known) for (const w of new Set([].concat(get(a) ?? []))) if (w != null && w !== '') (m.get(w) || m.set(w, []).get(w)).push(a.id);
    for (const [v, ids] of m) if (ids.length >= CONN_PER) cats.push({attr, value: v, label: label(v), ids, match: (a) => [].concat(get(a) ?? []).includes(v)});
  };
  bucket((a) => a.studio, 'studio', GROUPS.studio);
  bucket((a) => a.source, 'source', GROUPS.source);
  bucket((a) => (a.year ? Math.floor(a.year / 10) * 10 : null), 'decade', (v) => v + 's');
  bucket((a) => a.genres, 'genre', (v) => v);
  return cats;
}
// The UI asks for availability on every navigation render. A changed pack has a new entries array.
function available(factory) {
  const cache = new WeakMap();
  return (entries) => {
    if (!cache.has(entries)) cache.set(entries, !!factory(1, 'availability', entries, ''));
    return cache.get(entries);
  };
}
export const canPlayConnections = available(createConnectionsSession);
export function createConnectionsSession(number, seed, entries, packKey) {
  const random = rng(seed + ':connections');
  const lookup = new Map(entries.map((a) => [a.id, a]));
  const cats = connCandidates(entries);
  if (cats.length < 4) return null;
  for (let attempt = 0; attempt < 400; attempt++) {
    const pick = shuffled(cats, random).slice(0, 4);
    // No two chosen groups may share a defining value, or a tile could sit in both.
    if (new Set(pick.map((c) => c.attr + ':' + c.value)).size < 4) continue;
    const used = new Set(),
      groups = [];
    let ok = true;
    for (const c of pick) {
      // A tile belongs to this group only if it matches this group and none of the other three.
      const exclusive = c.ids.filter((id) => !used.has(id) && pick.every((o) => o === c || !o.match(lookup.get(id))));
      if (exclusive.length < CONN_PER) { ok = false; break; }
      const take = shuffled(exclusive, random).slice(0, CONN_PER);
      take.forEach((id) => used.add(id));
      groups.push({attr: c.attr, value: c.value, label: c.label, ids: take});
    }
    if (!ok || !uniqueBoard(groups, cats, lookup)) continue;
    const tiles = shuffled(groups.flatMap((g) => g.ids), random);
    const game = emptyGame(tiles, ['Mix']);
    game.groups = groups;
    game.solved = [];
    game.mistakes = 0;
    return loopSession(CONNECTIONS_ID, number, seed, packKey, game);
  }
  return null;
}
// One guess: four tile positions. A guess that exactly matches an unsolved group locks it; otherwise it is a
// mistake. Four groups solved wins; four mistakes ends it. "One away" when three of the four share a group.
export function answerConnections(g, data, check = (ok, message) => { if (!ok) throw new Error(message); }) {
  check(!g.done, 'Board already finished.');
  const pick = data?.pick;
  check(
    Array.isArray(pick) && pick.length === 4 && new Set(pick).size === 4 &&
      pick.every((i) => Number.isInteger(i) && i >= 0 && i < g.questions.length),
    'Pick four tiles.',
  );
  const pickedIds = pick.map((i) => g.questions[i]);
  check(g.solved.every((i) => !g.groups[i].ids.some((id) => pickedIds.includes(id))), 'Group already solved.');
  let matched = -1, best = 0;
  g.groups.forEach((grp, gi) => {
    if (g.solved.includes(gi)) return;
    const overlap = grp.ids.filter((id) => pickedIds.includes(id)).length;
    if (overlap === 4) matched = gi;
    best = Math.max(best, overlap);
  });
  g.answers.push({pick: [...pick], correct: matched >= 0, oneAway: matched < 0 && best === 3, group: matched});
  if (matched >= 0) g.solved.push(matched);
  else g.mistakes = (g.mistakes || 0) + 1;
  if (g.solved.length === 4 || g.mistakes >= 4) {
    g.done = true;
    g.scores.push(g.solved.length * 2500);
  }
}


export const canPlayOddOne = available(createOddOneSession);
export function createOddOneSession(number, seed, entries, packKey) {
  const random = rng(seed + ':oddone');
  // A portrait is stored once. Reuse it for confirmed appearances in other
  // titles, keeping its storage location separate from the question title.
  const appearances = new Map(), titles = new Map();
  for (const a of entries) {
    titles.set(a.title, titles.has(a.title) ? null : a);
    for (const c of a.characters || []) for (const title of c.works || []) {
      if (title === a.title) continue;
      if (!appearances.has(title)) appearances.set(title, []);
      appearances.get(title).push({...c, portraitSource: a.id});
    }
  }
  const cast = (a) => [...(a.characters || []), ...(titles.get(a.title) === a ? appearances.get(a.title) || [] : [])]
    .filter((c,i,list) => c.id && c.name && c.image &&
      list.findIndex(x => x.image === c.image || x.id === c.id || x.name === c.name) === i);
  const levels = ['Easy', 'Medium', 'Hard'];
  const used = new Set();
  function faces(a, count, level) {
    const list = a.characters.filter(c => !used.has(c.id));
    const rank = c => Math.abs(levels.indexOf(c.difficulty) - level);
    const sorted = shuffled(list, random).sort((x,y) => rank(x) - rank(y) ||
      (level - 1) * (list.indexOf(y) - list.indexOf(x)));
    return shuffled(sorted.slice(0, count), random);
  }
  const reference = (a,c) => ({source:a.id, ref:c.id, ...(c.portraitSource ? {portraitSource:c.portraitSource} : {})});
  // Same genres, same years, same studio: titles that look alike.
  const alike = (a, b) => {
    const both = a.genres.filter((genre) => b.genres.includes(genre)).length;
    return both / new Set([...a.genres, ...b.genres]).size - Math.abs(a.year - b.year) / 20 + (a.studio && a.studio === b.studio ? 0.2 : 0);
  };
  const known = entries.filter(a => a.title && a.year && a.cover && fame(a) > 0)
    .map(a => ({...a, characters:cast(a)})).filter(a => a.characters.length)
    .sort((a,b) => fame(b) - fame(a));
  const targets = known.filter(a => a.characters.length >= 3);
  const rounds = [], seen = new Set();
  for (let level = 0; level < 3; level++) {
    // Prefer progressively less familiar titles. Small themed packs can fall back to the full list.
    const band = targets.slice(Math.floor(targets.length * level / 3), Math.ceil(targets.length * (level + 1) / 3));
    for (const a of [...shuffled(band, random), ...shuffled(targets, random)]) {
      if (seen.has(a.id) || a.characters.filter(c => !used.has(c.id)).length < 3) continue;
      const peers = known.filter((b) => b.id !== a.id && !seen.has(b.id) &&
        Math.abs(b.year - a.year) <= 12 && a.genres?.some((genre) => b.genres?.includes(genre)) &&
        !(a.franchise && a.franchise === b.franchise) && !(a.series && a.series === b.series) &&
        b.characters.some(c => !used.has(c.id)) && !a.characters.some(c => c.works?.includes(b.title)) &&
        a.title.split(/[: -]/)[0] !== b.title.split(/[: -]/)[0] &&
        !b.characters.some((c) => c.works?.includes(a.title) || a.characters.some((d) =>
          d.id === c.id || d.image === c.image || d.name === c.name || d.aliases?.includes(c.name) || c.aliases?.includes(d.name))));
      if (!peers.length) continue;
      const near = peers.map((b) => [alike(a, b), b]).sort((x, y) => y[0] - x[0]);
      const start = Math.floor(near.length * [0.65, 0.25, 0][level]);
      near.splice(0, start);
      near.length = Math.min(near.length, [12, 6, 3][level]);
      const b = near[Math.floor(random() * near.length)][1];
      const refs = faces(a, 3, level).map(c => reference(a,c));
      const impostor = Math.floor(random() * 4);
      refs.splice(impostor,0,reference(b, faces(b, 1, level)[0]));
      refs.forEach(r => used.add(r.ref));
      rounds.push({entryId:a.id, characterRefs:refs, impostor});
      seen.add(a.id); seen.add(b.id);
      break;
    }
  }
  if (rounds.length !== 3) return null;
  const game = emptyGame(rounds.map((r) => r.entryId), levels);
  game.rounds = rounds;
  return loopSession('oddone', number, seed, packKey, game);
}


export function sortAnswer(ids, key, lookup) {
  const {asc} = SORT_CRITERIA[key];
  return [...ids].sort((x, y) => (value(key, lookup(x)) - value(key, lookup(y))) * (asc ? 1 : -1));
}
/** Points for an order: 2,500 for every title in its right place. */
export function sortScore(order, ids, key, lookup) {
  const right = sortAnswer(ids, key, lookup);
  return order.reduce((n, id, i) => n + (id === right[i] ? SORT_POINTS : 0), 0);
}

function portraitSession(category, eligiblePortrait, number, seed, entries, packKey) {
  const candidates = shuffled(entries.filter(eligiblePortrait), rng(seed + ':' + category));
  const questions = [], levels = [];
  for (const level of LEVELS) {
    const index = candidates.findIndex((entry) => entry.difficulty?.character === level);
    const [entry] = candidates.splice(Math.max(0, index), 1);
    questions.push(entry.id);
    levels.push(entry.difficulty?.character || level);
  }
  return loopSession(category, number, seed, packKey, emptyGame(questions, levels));
}
export function createSilhouetteSession(number, seed, entries, packKey) {
  return portraitSession(SILHOUETTE_ID, silhouetteEligible, number, seed, entries, packKey);
}
export function createEyesSession(number, seed, entries, packKey) {
  return portraitSession(EYES_ID, eyesEligible, number, seed, entries, packKey);
}
export function eyesMatch(value, target) {
  const first = target.characters?.[0];
  return nameMatches(value, [target.character, ...(target.characterAliases || []), first?.name, ...(first?.aliases || [])].filter(Boolean));
}
/** Keep the same question selection rules for hosted and local practice. */
export function createCategorySession(category, number, seed, entries, packKey, options = {}) {
  const factories = {
    zoom: createZoomSession,
    silhouette: createSilhouetteSession,
    shuffle: createShuffleSession,
    sort: createSortSession,
    eyes: createEyesSession,
    higherlower: createHigherLowerSession,
    connections: createConnectionsSession,
    oddone: createOddOneSession,
  };
  if (Object.hasOwn(factories, category)) return factories[category](number, seed, entries, packKey, options);
  const session = createSession('loop', number, seed, entries, packKey, options.previous, options.practice);
  session.category = category;
  session.games = {[category]: session.games[category]};
  return session;
}

/** Three Shuffle questions: one scene each, cut into 3x3 tiles that start in a swapped order. */
export function createShuffleSession(number, seed, entries, packKey, {recent = []} = {}) {
  const random = rng(seed + ':shuffle');
  const shown = new Set(recent);
  const candidates = shuffled(entries.filter((a) => eligible(a, 'zoom')), random);
  const picked = [];
  for (const level of LEVELS) {
    const left = candidates.filter((a) => !picked.some((p) => p.a.id === a.id));
    const a = left.find((a) => a.difficulty?.screenshot === level) || left[0];
    const [frame] = sceneOrder(a, random, seed, shown);
    picked.push({a, frame, level: a.difficulty?.screenshot || level});
  }
  const game = emptyGame(
    picked.map(({a}) => a.id),
    picked.map(({level}) => level),
  );
  game.frames = picked.map(({frame}) => [frame]);
  return loopSession(SHUFFLE_ID, number, seed, packKey, game);
}
/** Where each tile sits: tiles[slot] = the piece shown there. Every clue puts three more pieces in place. */
export function shuffleTiles(seed, index, clues, solved = false) {
  const random = rng(`${seed}:shuffle-tiles:${index}`);
  let order = shuffled([...Array(TILES).keys()], random);
  // No piece starts in its own place.
  for (let i = 0; i < TILES; i++)
    if (order[i] === i) {
      const j = (i + 1) % TILES;
      [order[i], order[j]] = [order[j], order[i]];
    }
  const fixOrder = shuffled([...Array(TILES).keys()], random);
  const fixed = solved ? TILES : Math.min(TILES, clues * 3);
  for (const slot of fixOrder.slice(0, fixed)) {
    const from = order.indexOf(slot);
    [order[slot], order[from]] = [order[from], order[slot]];
  }
  return order;
}

/** Browser views. `ctx` passes the app's helpers so one file serves all three apps. */
export function createExtraGames(ctx) {
  const {esc, fmt, button, hintLabel, fastSrc, anime, session, t, localize} = ctx;
  let picks = {key: '', order: []};
  const pickKey = (g) => `${session().seed}:${g.index}`;
  const currentPicks = (g) => (picks.key === pickKey(g) ? picks.order : []);

  function clueButtons(g, note, applied) {
    return [1, 2, 3]
      .map((n) => {
        const used = g.hints.includes(n),
          locked = !used && n !== g.hints.length + 1;
        return button(
          'hint:' + n,
          hintLabel(t('ui.clue', {count: n}), used ? (n === 3 && applied ? t('ui.shown.below') : applied || note(n, true)) : locked ? t('ui.unlock.the.clue.before') : `${note(n)} · −${fmt(2500)}`, used ? 'used' : locked ? 'locked' : ''),
          'btn secondary small' + (used ? ' unlocked' : ''),
          g.scores.length > g.index || used || locked ? 'disabled' : '',
        );
      })
      .join('');
  }

  function shuffleView(g, src) {
    const submitted = g.scores.length > g.index;
    const entry = anime(g.questions[g.index]);
    const crops = entry.tiles;
    const area = titleArea(src);
    const tiles = crops || shuffleTiles(session().seed, g.index, g.hints.length, submitted);
    const board = tiles
      .map((piece, slot) => {
        if (crops) return `<span class="shuffle-tile" style="background-image:url('${esc(piece)}');background-size:cover;${submitted ? '' : hideTitle(entry.tileAreas?.[slot])}"></span>`;
        const x = (piece % 3) * 50,
          y = Math.floor(piece / 3) * 50;
        return `<span class="shuffle-tile${piece === slot ? ' is-placed' : ''}" style="background-position:${x}% ${y}%;${submitted ? '' : hideTitle(tileArea(area, piece, false))}"></span>`;
      })
      .join('');
    const clues = clueButtons(g, (n) => t(n === 3 ? 'shuffle.clue.last' : 'ui.place.three.tiles'), t('ui.three.more.tiles.placed'));
    const title = hintTitle(g, [g.hints.includes(3) && t('ui.title.2', {englishtitle: esc(maskTitle(entry.englishTitle || entry.alternativeTitle || entry.title))})]);
    const source = crops ? '' : ` style="--shuffle-src:url('${esc(src)}')"`;
    return `<div class="shuffle-board${submitted ? ' is-solved' : ''}"${source} role="img" aria-label="${t('ui.scene.cut.into.shuffled.tiles')}">${board}</div><div class="hint-buttons">${clues}</div>${title}`;
  }

  /** Silhouette: the main character in black; clues add the character's name, the colours and the title. */
  function silhouetteView(g) {
    const a = anime(g.questions[g.index]),
      submitted = g.scores.length > g.index,
      colour = submitted || g.hints.includes(2),
      name = a.silhouetteName || a.characters?.[0]?.name || a.character || '';
    const notes = [t('ui.show.the.characters.name'), t('ui.show.the.colours'), t('ui.show.the.title')];
    const clues = clueButtons(g, (n, used) => (used && !submitted && n !== 2 ? t('ui.shown.below') : notes[n - 1]));
    const title = hintTitle(g, [g.hints.includes(1) && t('ui.character.3', {name: esc(name)}), g.hints.includes(3) && t('ui.title.2', {englishtitle: esc(maskTitle(a.englishTitle || a.title))})], 2);
    return `<div class="silhouette-stage${colour ? '' : ' is-black'}"><img ${fastSrc(a.silhouette, 600, esc)} alt="${t('ui.silhouette.of.a.main.character')}" decoding="async"></div><div class="hint-buttons">${clues}</div>${title}`;
  }
  function sortQuestion(g) {
    const ids = g.questions[g.index],
      key = g.criteria[g.index],
      c = SORT_CRITERIA[key],
      order = currentPicks(g),
      submitted = g.scores.length > g.index,
      // Clue: the title that belongs first is marked (the server names it in the Daily, where values are hidden).
      clue = g.hints.includes(1),
      first = clue && !submitted ? (ids.find((id) => anime(id).sortFirst) ?? (anime(ids[0]).masked ? null : sortAnswer(ids, key, anime)[0])) : null;
    const cards = ids
      .map((id) => {
        const a = anime(id),
          rank = order.indexOf(id);
        return `<button type="button" class="sort-card${rank >= 0 ? ' is-picked' : ''}${id === first ? ' is-first' : ''}" data-action="sort-pick:${esc(id)}" ${submitted ? 'disabled' : ''}>${a.cover ? `<img ${fastSrc(a.cover, 320, esc)} alt="" loading="lazy" decoding="async">` : ''}<span class="sort-rank" aria-hidden="true">${rank >= 0 ? rank + 1 : ''}</span><span class="sort-title">${esc(a.englishTitle || a.title)}</span>${id === first ? '<span class="sort-first-badge">' + t('ui.1st') + '</span>' : ''}</button>`;
      })
      .join('');
    const ready = order.length === ids.length;
    const clueButton = submitted
      ? ''
      : `<div class="hint-buttons">${button('hint:1', hintLabel(t('ui.clue.2'), clue ? t('ui.first.one.marked') : t('ui.mark.the.first.one', {points: fmt(SORT_POINTS)}), clue ? 'used' : ''), 'btn secondary small' + (clue ? ' ' + t('wrapped.unlocked') : ''), clue ? 'disabled' : '')}</div>`;
    return `<div class="sort-prompt"><span class="sort-criterion">${esc(localize(c.label))}</span><span class="subtle">${esc(localize(c.order))} · ${t('ui.tap.them.in.order')}</span></div><div class="sort-cards">${cards}</div>${clueButton}${
      submitted
        ? ''
        : `<div class="form-actions sort-actions"><span class="subtle">${ctx.bonus?.() ? t('ui.all.four.in.place.50.loop') : t('ui.points.for.every.anime.in.its', {points: fmt(SORT_POINTS)})}</span><div>${order.length ? button('sort-reset', 'Reset', 'btn ghost small') : ''} ${button('giveup', 'Give up', 'btn ghost small')} ${button('sort-check', 'Check order', 'btn', ready ? '' : 'disabled')}</div></div>`
    }`;
  }

  /** The right order with every value, marking which places the player got right. */
  function sortReveal(g, round) {
    const ids = g.questions[round],
      key = g.criteria[round],
      c = SORT_CRITERIA[key],
      right = sortAnswer(ids, key, anime),
      mine = g.answers[round]?.order || [];
    return `<ol class="sort-reveal" aria-label="${esc(localize(c.label))}, ${esc(localize(c.order))}">${right
      .map((id, i) => {
        const a = anime(id);
        return `<li class="${mine[i] === id ? 'is-right' : 'is-wrong'}"><span class="sort-place">${i + 1}</span><span class="sort-name">${esc(a.englishTitle || a.title)}</span><strong>${esc((c.show || fmt)(value(key, a)))}</strong><span aria-label="${t(mine[i] === id ? 'sort.right' : 'sort.wrong')}">${mine[i] === id ? '✓' : '✗'}</span></li>`;
      })
      .join('')}</ol>`;
  }

  /** Handles Sort taps. Returns true when the action was Sort's. */
  function act(action, g, finish, render) {
    if (action.startsWith('sort-pick:')) {
      if (g.scores.length > g.index) return true;
      const id = action.slice('sort-pick:'.length);
      const order = currentPicks(g).slice();
      const at = order.indexOf(id);
      // Tapping a picked title takes it and every later pick back.
      if (at >= 0) order.splice(at);
      else if (g.questions[g.index].includes(id)) order.push(id);
      picks = {key: pickKey(g), order};
      render();
      return true;
    }
    if (action === 'sort-reset') {
      picks = {key: pickKey(g), order: []};
      render();
      return true;
    }
    if (action === 'sort-check') {
      const order = currentPicks(g),
        ids = g.questions[g.index],
        key = g.criteria[g.index];
      if (order.length !== ids.length || g.scores.length > g.index) return true;
      picks = {key: '', order: []};
      if (anime(ids[0]).masked) {
        finish(null, {order});
        return true;
      }
      const placed = sortScore(order, ids, key, anime),
        // The clue costs 2,500 points, like every clue.
        score = Math.max(0, placed - SORT_POINTS * g.hints.length);
      finish(score, {order, value: `${placed / SORT_POINTS} / ${ids.length} in place`, correct: placed === ids.length * SORT_POINTS, hints: [...g.hints]});
      return true;
    }
    return false;
  }
  return {clueButtons, shuffleView, silhouetteView, sortQuestion, sortReveal, act};
}
