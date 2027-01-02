import {MORE_CATEGORIES} from '../../core.js';
const VIEWS = new Set([
  'home',
  'library',
  'stats',
  'leaderboard',
  'friends',
  'rooms',
  'room',
  'duel',
  'challenge',
  'wrapped',
  'rewards',
  'appearance',
  'archive',
  'account',
  'bug-report',
  'privacy',
  'cookies',
  'terms',
  'legal',
  'help',
  'loops',
]);
// Shop sub-pages: #shop/frames, #shop/names, #shop/banners (internal view id: 'appearance').
const SHOP_TABS = ['frames', 'names', 'banners'];
const CATEGORIES = new Set(['screenshot', 'character', 'opening', 'ending', 'anidle']);
const BONUS_CATEGORIES = new Set(MORE_CATEGORIES.map(({id}) => id).filter((id) => id !== 'zoom'));
export function readRoute(hash, defaultMode = 'infinity') {
  const [path, query = ''] = String(hash || '')
    .replace(/^#/, '')
    .split('?');
  const [page, category] = path.split('/');
  const requested = new URLSearchParams(query).get('mode');
  const MODES = ['daily', 'infinity', 'loop', 'archive'];
  const mode = MODES.includes(requested) ? requested : MODES.includes(defaultMode) ? defaultMode : 'infinity';
  // Zoom is a category of new Dailies and Infinity rounds, and a Category loop of its own.
  // The extra categories are Category loop games; each can also be the Daily bonus.
  if (page === 'game' && BONUS_CATEGORIES.has(category))
    return {view: 'game', selected: category, mode: requested === 'daily' ? 'daily' : 'loop'};
  if (page === 'game' && category === 'zoom')
    return {view: 'game', selected: 'zoom', mode: ['daily', 'infinity', 'archive'].includes(requested) ? requested : 'loop'};
  if (page === 'game' && CATEGORIES.has(category)) return {view: 'game', selected: category, mode};
  // The colour themes moved from the shop to the profile. Old links still find them.
  if (page === 'shop' && category === 'themes') return {view: 'account', selected: null, mode};
  if (page === 'shop' || page === 'appearance')
    return {view: 'appearance', selected: null, mode, tab: SHOP_TABS.includes(category) ? category : 'frames'};
  return {view: VIEWS.has(page) ? page : 'home', selected: null, mode};
}
const pathOf = ({view, selected, tab}) =>
  view === 'game' ? 'game/' + selected : view === 'appearance' ? 'shop/' + (tab || 'frames') : view;
export function routeHash({view, selected, mode, tab}) {
  const route = readRoute('#' + pathOf({view, selected, tab}) + '?mode=' + mode, mode);
  return '#' + pathOf(route) + '?mode=' + route.mode;
}
