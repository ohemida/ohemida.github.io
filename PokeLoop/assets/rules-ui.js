// The ? button inside a game: the rules of the category on screen.
import {ALL_CATEGORIES, MORE_CATEGORIES} from '../core.js';
import {locale, t} from '../shared/assets/i18n.js';

const MORE_POINTS = 'The easy question is worth 2,000 points, the medium one 3,000 and the hard one 5,000.', HINT = 'Each hint takes a quarter off.';
// HINTED: categories with hint buttons. THREE: three questions a round.
const HINTED = ['clues', 'evolution', 'types', 'stats', 'silhouette', 'zoom', 'entry', 'matchups', 'debut', 'scramble'], THREE = [...HINTED, 'character', 'sort', 'oddone'];
const RULES = {
  clues: 'You see a generation, the types, the height and the weight. Name the Pokémon.',
  evolution: 'Name what the Pokémon evolves into. If the evolution splits, any direct evolution counts.',
  types: 'Choose one or two types. Both have to be right.',
  stats: 'You see the six base stats and the types. Name the Pokémon.',
  dexle: 'Earn 10,000 points on guesses 1–3, then lose 500 per guess. You have 22 guesses. Green means a match. Arrows show whether the answer is higher or lower.',
  silhouette: 'You see the outline of a Pokémon. Name it.',
  zoom: 'You see a small part of a Pokémon. Each hint zooms out. Name it.',
  character: 'You see four Pokémon. Each name brings 2,000 points and each generation 500. Partial answers count, and so do English and German names.',
  debut: 'Pick the generation in which the Pokémon first appeared.',
  entry: 'You read a short description. Name the Pokémon.',
  matchups: 'Pick the attack type that is super effective against the Pokémon.',
  scramble: 'Put the letters back in order.',
  sort: 'Put four Pokémon in the asked order. A partly right order earns half.',
  higherlower: 'Ten steps, 1,000 points each. Click the Pokémon that is higher on the value asked. One mistake ends the run.',
  connections: 'Find four groups of four. Each group is worth 2,500 points and each mistake costs 500. Four mistakes end the game.',
  oddone: 'Three Pokémon belong together. Pick the fourth.',
};
const MODES = {
  daily: 'The Daily is the same for everyone and resets at midnight UTC. You get one attempt, and the server checks every answer.',
  infinity: 'Infinity rounds have five categories worth up to 100,000 points. Play them in any order; finishing all five unlocks the next round. Giving up scores zero for the current question.',
  loop: 'Category loop: endless rounds of this one category. They don’t count for the leaderboard.',
  archive: 'Archive days are for practice. Your streak, shards and leaderboard place stay the same.',
  pack: 'A generation pack has one question from each category, worth 40,000 points in all. There is no time limit.',
  duel: 'In a Duel both players get one medium question from each category, worth 40,000 points in all. The highest score wins.',
  rooms: 'In a Party everyone answers alone. In Co-op the team shares one answer and eight hints.',
  hardcore: 'Hardcore has one hard question from each category, worth 40,000 points in all. Fifteen seconds each, sixty for Dexle, and no clues.',
};
/** The rules of a category as they are in this mode: Hardcore has no clues. */
export function rulesText(category, mode) {
  const hints = mode !== 'hardcore', main = ALL_CATEGORIES.find((c) => c.id === category);
  return [RULES[category], THREE.includes(category) && (main ? 'Each question is worth {n} points.' : MORE_POINTS), hints && HINTED.includes(category) && HINT,
    hints && category === 'dexle' && 'The evolution clue opens at guess 8 and the name clue at guess 15.'].filter(Boolean).map((text) => t(text, {n: main && (main.max / main.rounds).toLocaleString(locale())})).join(' ');
}
export function showRules(category, mode) {
  document.querySelector('#rules')?.remove();
  const {name} = [...ALL_CATEGORIES, ...MORE_CATEGORIES].find((c) => c.id === category);
  document.body.insertAdjacentHTML('beforeend', `<dialog id="rules" aria-labelledby="rules-title"><div class="dialog-head"><h2 id="rules-title">${t(name)}</h2><button type="button" value="close" aria-label="${t('Close dialog')}">×</button></div>
    <p>${rulesText(category, mode)}</p><p>${t(MODES[mode])}</p><p><a class="btn ghost small" href="#help">${t('All rules')}</a></p></dialog>`);
  const dialog = document.querySelector('#rules');
  dialog.addEventListener('click', (e) => { if (e.target === dialog || e.target.closest('button,a')) dialog.close(); });
  dialog.addEventListener('close', () => dialog.remove());
  dialog.showModal();
}
