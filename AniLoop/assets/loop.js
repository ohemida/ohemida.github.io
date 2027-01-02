// What is different about AniLoop's pages for the files in shared/assets.
import {unpackLite} from './pool-lite.js';
export {packLite} from './pool-lite.js';
export const LOOP = 'aniloop', NAME = 'AniLoop';

// Every theme has its own page, box, text and accent colours for Dark and Colour (theme-tokens.json).
// colors: page, panel and accent of the dark version.
export const THEMES = [
  {id: 'original', name: 'Original', description: 'The original AniLoop red.', colors: ['#080808', '#151515', '#ff3b4e']},
  {id: 'mauve', name: 'Twilight shrine', description: 'Violet dusk behind the gate.', colors: ['#0f0b15', '#1f172a', '#b79bff']},
  {id: 'moonstone', name: 'Moon palace', description: 'Silver light and pale gold.', colors: ['#101115', '#202229', '#c9d2ff']},
  {id: 'forest', name: 'Spirit forest', description: 'Moss, mist and very old trees.', colors: ['#0c110c', '#192318', '#9fd67a']},
  {id: 'ink', name: 'Manga ink', description: 'Blue-black ink, fresh from the pen.', colors: ['#0b0d13', '#161c27', '#86aef5']},
  {id: 'sakura', name: 'Sakura night', description: 'Pink petals after dark.', colors: ['#150c0f', '#29181f', '#ff9cc4']},
  {id: 'neon', name: 'Neon city', description: 'Bright signs in the rain.', colors: ['#081114', '#122228', '#3ee6f5']},
  {id: 'ocean', name: 'Deep ocean', description: 'Teal light far below.', colors: ['#08110f', '#11221f', '#48dcbc']},
  {id: 'ember', name: 'Summer festival', description: 'Lanterns, sparks and warm nights.', colors: ['#150e08', '#291d12', '#ffae4d']},
  {id: 'crimson', name: 'Crimson moon', description: 'A red sky before the last fight.', colors: ['#140809', '#281214', '#ff5a5f']},
];
export const BACKGROUNDS = [
  {id: 'none', name: 'Original', description: 'Blossoms, lanterns and fans.'},
  {id: 'dusk', name: 'Mauve dusk', description: 'A soft horizon after the credits.'},
  {id: 'grove', name: 'Night garden', description: 'Subtle layers of midnight green.'},
  {id: 'grid', name: 'Midnight grid', description: 'Fine lines for a focused setup.'},
  {id: 'blossom', name: 'Blossom haze', description: 'Pink light drifting through the dark.'},
  {id: 'skyline', name: 'City skyline', description: 'A neon horizon after the last train.'},
  {id: 'nebula', name: 'Nebula', description: 'Soft violet and blue deep space.'},
];
/** A look saved before this moment that still says 'mauve', the old default, becomes 'original'. */
export const ORIGINAL_THEME_SINCE = Date.UTC(2026, 11, 19, 3, 0);
export const EFFECT_ICONS = {
  'effect-sparkle': 'img:assets/cosmetics/e-sparkle.svg',
  'effect-sakura': 'img:assets/cosmetics/p-petal.svg',
  'effect-confetti': 'img:assets/cosmetics/e-confetti.svg',
  'effect-fireworks': 'img:assets/cosmetics/e-fireworks.svg',
  'al-effect-ki': 'img:assets/cosmetics/e-ki.svg',
  'al-effect-leaves': 'img:assets/cosmetics/p-leaf.svg',
  'al-effect-stars': 'img:assets/cosmetics/p-orb-4.svg',
};

/** Rooms show Easy, Medium or Hard next to the question. */
export const ROOM_LEVEL = true;
/** The titles of data/pool-lite.json, for the admin page. */
export const poolEntries = (pool) => unpackLite(pool).anime;
/** Picture hosts whose pictures the admin page may load smaller through wsrv.nl (it refuses AniList). */
export const RESIZED = /^https:\/\/image\.tmdb\.org\//;
export const TITLE = 'anime', TITLES = 'anime';
/** Shop frames of this Loop on the share picture. */
export const LOOP_FRAME_COLOURS = {
  'al-orbs': ['#ff8c1a', '#d61a1a'],
  'al-plate': ['#c9ced8', '#1d2f6f'],
  'al-straw': ['#f2d27a', '#c1121f'],
  'al-eye': ['#c1121f', '#111111'],
  'al-wall': ['#a09f96', '#4f4f4a'],
  'al-note': ['#111111', '#e8e8e8'],
};
export const FRAME_GLYPHS = {starlit: '✦', fern: '❧', lunar: '☾', sakura: '✿', ember: '♛', galaxy: '✦', 'al-orbs': '★', 'al-plate': '◈', 'al-eye': '◉', 'al-wall': '▦', 'al-note': '✎'};
/** The groups a bug report can belong to. */
/** How Connections names a group. */
export const GROUPS = {studio: (v) => v, source: (v) => 'Source · ' + v};
export const REPORT_CATEGORIES = ['General', 'Screenshots', 'Characters', 'Openings', 'Endings', 'Anidle', 'Multiplayer', 'Appearance'];
/** Languages besides the five that AniLoop, GameLoop and ToonLoop all have: [code, name, load]. */
export const MORE_LANGUAGES = [['ja', '日本語', () => import('./locale-ja.json', {with: {type: 'json'}})]];
/** Whether the opening and ending of an entry may be pictures instead of music. */
export const PICTURE_ROUNDS = false;
