// The ? button inside a game: the rules of the category on screen.
import {CATEGORIES, MORE_CATEGORIES} from '../core.js';
import {t} from '../shared/assets/i18n.js';

const LEVELS = 'There is one easy, one medium and one hard question.', HINTS = 'Each of the two hints costs a quarter of the question’s points.';
const POINTS = 'The easy question is worth 2,000 points, the medium one 3,000 and the hard one 5,000.';
// Each sentence is translated on its own.
const RULES = {
  flag: ['You see a flag. Name the country for 10,000 points.', LEVELS, HINTS],
  shape: ['You see the outline of a country. Name it for 10,000 points.', LEVELS, HINTS],
  capital: ['Name the capital of the country for 5,000 points.', LEVELS, 'Revealing the first letter costs 2,500 points.'],
  geodle: ['Find the country in ten guesses. Every guess shows the distance and direction to it and what the two countries share. Arrows show whether its population and area are larger or smaller. Guesses 1–3 are worth 10,000 points. Each later guess costs 1,250 points. Ten misses score zero.'],
  clues: ['You see a region, a currency, the population and the area. Name the country for 5,000 points.', LEVELS, 'There are no hints.'],
  photo: ['Choose from eight countries. You have five guesses, and every miss zooms out and costs a fifth of the points.', POINTS],
  anthem: ['Listen to the anthem and choose one of four countries.', POINTS, HINTS],
  silhouette: ['The shape is a landmark, an animal or a symbol of a country. Name the country.', POINTS, HINTS],
  zoom: ['You see a small part of a flag. Name the country.', POINTS, HINTS],
  shuffle: ['A flag is cut into nine mixed-up tiles. Name the country.', POINTS, HINTS],
  sort: ['Put four countries in the asked order. A partly right order earns half.', POINTS],
  higherlower: ['Ten steps, 1,000 points each. Click the country that is higher on the value asked. One mistake ends the run.'],
  connections: ['Find four groups of four. Each group is worth 2,500 points and each mistake costs 500. Four mistakes end the game.'],
  oddone: ['Three countries belong together. Pick the fourth.', POINTS],
};
const MODES = {
  daily: 'The Daily is the same for everyone and resets at midnight UTC. You get one attempt, and the server checks every answer.',
  infinity: 'Infinity rounds have five categories worth up to 100,000 points. Play them in any order; finishing all five unlocks the next round. Giving up scores zero for the current question.',
  loop: 'Category loop: endless rounds of this one category. They don’t count for the leaderboard.',
  archive: 'Archive days are for practice. Your streak, shards and leaderboard place stay the same.',
  challenge: 'A challenge has one question from each category, worth up to 40,000 points in all. Hardcore gives you 15 seconds each, 60 for Geodle, and no hints.',
  duel: 'In a Duel both players answer the same questions against the clock. The highest score wins. Hints cost points as usual.',
  room: 'In a Party everyone answers alone. In Co-op the team shares one answer and eight hints per loop.',
};
export function showRules(category, mode) {
  document.querySelector('#rules')?.remove();
  const {name} = [...CATEGORIES, ...MORE_CATEGORIES].find((c) => c.id === category);
  document.body.insertAdjacentHTML('beforeend', `<dialog id="rules" aria-labelledby="rules-title"><div class="dialog-head"><h2 id="rules-title">${t(name)}</h2><button type="button" value="close" aria-label="${t('Close dialog')}">×</button></div>
    <p>${RULES[category].map((text) => t(text)).join(' ')}</p><p>${t(MODES[mode])}</p><p><a class="btn ghost small" href="#help">${t('All rules')}</a></p></dialog>`);
  const dialog = document.querySelector('#rules');
  dialog.addEventListener('click', (e) => { if (e.target === dialog || e.target.closest('button,a')) dialog.close(); });
  dialog.addEventListener('close', () => dialog.remove());
  dialog.showModal();
}
