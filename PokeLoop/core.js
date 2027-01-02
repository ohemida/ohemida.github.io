// Rules shared by the page and the server. No answers live here.
export {rng, shuffled, totalScore} from './shared/assets/round.js';
const q = (id, name, verb, description, max) => ({id, name, verb, description, rounds: 3, max});
/** In the order the page shows them. `each`: Pokémon in one question. `loop`: only in the Category loop, and in full rounds that were started with it. */
export const ALL_CATEGORIES = [
  q('entry', 'Pokédex entry', 'Who is described here?', 'Match a description to its Pokémon.', 30000),
  {...q('character', 'Characters', 'Name the four Pokémon', 'Name four Pokémon and their generations.', 30000), each: 4},
  q('silhouette', 'Silhouette', 'Which Pokémon is this?', 'Recognise a Pokémon by its outline.', 15000),
  q('zoom', 'Zoom', 'Which Pokémon is this?', 'Recognise a Pokémon from a close-up.', 15000),
  {id: 'dexle', name: 'Dexle', verb: 'Find the Pokémon', description: 'Follow generation, types and size to the answer.', rounds: 1, max: 10000},
  {...q('evolution', 'Evolution', 'What comes next?', 'Name the next evolution.', 15000), loop: true},
  {...q('types', 'Types', 'Pick the types', 'Choose one or two types.', 15000), loop: true},
  {...q('clues', 'Clues', 'Name the Pokémon', 'Find the Pokémon from four facts.', 15000), loop: true},
  {...q('stats', 'Stats', 'Read the stats', 'Recognise a Pokémon by its base stats.', 15000), loop: true},
];
/** The five categories of the Daily and of every other full round. */
export const CATEGORIES = ALL_CATEGORIES.filter((c) => !c.loop);
// The categories and their order until 2026-12-23.
const FIRST_ORDER = ['character', 'entry', 'evolution', 'types', 'dexle'], byCategory = (ids) => ids.map((id) => ALL_CATEGORIES.find((c) => c.id === id));
/** The questions of a Duel, room or Hardcore run in its own order. A session from before the change has no `order`. */
export const orderOf = (session) => byCategory(session?.order || FIRST_ORDER);
export const LOOP_CATEGORIES = ALL_CATEGORIES.filter((c) => c.loop);
/** The categories a round really has. */
export const categoriesOf = (session) => ALL_CATEGORIES.filter((c) => session.games[c.id]).sort((a, b) => (a.id === 'dexle') - (b.id === 'dexle'));
export const sessionCategories = (session) => (session?.games ? categoriesOf(session) : []);
/** Only in the Category loop. They are graded in cloud/extra.js. */
const more = (id, name, verb, description, badge = '3 questions / round') => ({id, name, verb, description, badge, max: 10000});
export const MORE_CATEGORIES = [
  more('matchups', 'Matchups', 'Pick the best attack', 'Which attack type is super effective?'),
  more('debut', 'Debut', 'When did it first appear?', 'Match a Pokémon to its generation and games.'),
  more('scramble', 'Scramble', 'Unscramble the name', 'Put the letters of a name back in order.'),
  more('sort', 'Sort', 'Put them in order', 'Order four Pokémon by height, weight or stats.'),
  more('higherlower', 'Higher or lower', 'Click the higher one', 'Compare two Pokémon. One mistake ends the run.', '10 steps / round'),
  more('connections', 'Connections', 'Find four groups', 'Sort sixteen Pokémon into four groups of four.', '1 game / round'),
  more('oddone', 'Odd one out', 'Find the odd one out', 'Three Pokémon belong together. Find the fourth.'),
];
/** Two hints per question. Each one takes a quarter off that question's points. Characters has none since it shows four Pokémon; those are for older rounds with one. */
export const HINTS = {character: ['Types', 'Name clue'], silhouette: ['Types', 'Name clue'], zoom: ['Zoom out', 'Zoom out more'], entry: ['Types and generation', 'Name clue'], clues: ['Evolution', 'Name clue'], evolution: ['Types', 'Name clue'], types: ['One or two?', 'Six types left'], stats: ['Generation', 'Name clue']};
/** Until 2026-12-23 Characters asked for people from the games, from a text. Rounds that have one keep it. */
export const PERSON_HINTS = ['Game and generation', 'Name clue'];
/** In Characters the name brings most of a Pokémon's points and the generation the rest: 2,000 and 500, like in the other Loops. */
export const NAME_SHARE = 0.8;
/** Guess number that unlocks each Dexle clue. */
export const MILESTONES = {8: 'Evolution', 15: 'Name clue'};
export const GUESSES = 22;
export const MODES = ['daily', 'infinity', 'loop', 'archive', 'pack'];
/** The points of AniLoop: 10,000 or 5,000 for every question of a category, whatever its level. A quarter of a round keeps the Infinity streak. */
export const MAX_SCORE = 100000, STREAK_SCORE = 25000;
/** Until 2026-12-23 every category was worth 20,000. A game marked `old` keeps those points: easy, medium and hard, or one question for all of it. */
const OLD_MAX = 20000, OLD_LEVELS = {Easy: 4000, Medium: 6000, Hard: 10000};
const worth = (category, {level, total = 3, old}) => {
  const {max, rounds} = ALL_CATEGORIES.find((c) => c.id === category);
  return !old ? max / rounds : rounds === 1 || total === 1 ? OLD_MAX : OLD_LEVELS[level];
};
/** The most a category can bring. Packs, Duels and Hardcore ask one question of it. */
export const gameMax = (category, {total = 3, old} = {}) => (old ? OLD_MAX : category === 'dexle' ? worth(category, {}) : worth(category, {}) * total);
export const sessionMax = (session) => Object.entries(session.games).reduce((sum, [id, g]) => sum + gameMax(id, g), 0);
/** Results are kept on the scale of the first days, when a full round was worth 50,000. What players see is twice that, so old and new results stay comparable. */
export const shown = (points) => (points == null ? null : points * 2), stored = (points) => points / 2;
export const shownParts = (parts) => parts && Object.fromEntries(Object.entries(parts).map(([id, points]) => [id, shown(points)]));
/** Themed challenge packs: one question from every category, all from one generation. */
export const PACKS = [['Kanto', 151, 'Red, Blue, Yellow'], ['Johto', 100, 'Gold, Silver, Crystal'], ['Hoenn', 135, 'Ruby, Sapphire, Emerald'], ['Sinnoh', 107, 'Diamond, Pearl, Platinum'], ['Unova', 156, 'Black, White, Black 2, White 2'],
  ['Kalos', 72, 'X, Y'], ['Alola', 88, 'Sun, Moon, Ultra Sun, Ultra Moon'], ['Galar and Hisui', 96, 'Sword, Shield, Legends: Arceus'], ['Paldea', 120, 'Scarlet, Violet']]
  .map(([region, size, games], i) => ({games, id: 'gen-' + (i + 1), generation: i + 1, name: 'Generation ' + (i + 1), region, size}));
export const packById = (id) => PACKS.find((p) => p.id === id);
export const PACK_SCORE = CATEGORIES.reduce((sum, c) => sum + gameMax(c.id, {total: 1}), 0);
/** A pack's or Hardcore's best result from before the change, on today's scale. */
export const bestOf = (best, split) => (best == null || split ? best : Math.round((best * PACK_SCORE) / MAX_SCORE));
/** Five hard questions, one per category, without clues. `badge`: points for the finisher badge. */
export const HARDCORE = {seconds: 15, dexleSeconds: 60, badge: 30000};
export const DAILY_SHARDS = 100;
/** One-time shard bonus for a Daily streak. */
export const DAILY_MILESTONES = [
  {days: 3, name: 'First spark', shards: 100},
  {days: 7, name: 'Weekly regular', shards: 300},
  {days: 14, name: 'Unbroken loop', shards: 600},
  {days: 30, name: 'Daily devotee', shards: 1500},
  {days: 60, name: 'Two-month loop', shards: 3000},
  {days: 100, name: 'Centurion', shards: 5000},
];
export const ARCHIVE_START = '2026-12-21';
export const STATS = [['hp', 'HP'], ['atk', 'Attack'], ['def', 'Defense'], ['spa', 'Sp. Atk'], ['spd', 'Sp. Def'], ['spe', 'Speed']];
export const dayKey = (date = new Date()) => date.toISOString().slice(0, 10);
export const shiftDay = (day, n) => dayKey(new Date(Date.parse(day) + n * 86400000));
export const normalize = (text) =>
  String(text ?? '')
    .replace(/♀/g, ' f').replace(/♂/g, ' m').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]/g, '');
const UMLAUTS = {ä: 'ae', ö: 'oe', ü: 'ue'};
/** A German name as people type it: "Mähikel" and "Maehikel" ("Mahikel" already counts through normalize). */
export const spellings = (name) => [...new Set([name, name.replace(/[äöü]/g, (c) => UMLAUTS[c])])];
export function roundScore(category, {correct = false, attempt = 1, hints = 0, ...game} = {}) {
  if (!correct) return 0;
  const full = worth(category, game);
  return category === 'dexle' ? Math.max(0, full - (Math.max(0, attempt - 3) * full) / 20) : full * (1 - hints / 4);
}
export const gamePoints = (game) => game.scores.reduce((a, b) => a + b, 0);
export const completedCount = (session) => Object.values(session.games).filter((g) => g.done).length;
export const allDone = (session) => Object.values(session.games).every((g) => g.done);
