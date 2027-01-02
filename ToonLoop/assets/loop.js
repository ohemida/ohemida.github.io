// What is different about ToonLoop's pages for the files in shared/assets.
export const LOOP = 'toonloop', NAME = 'ToonLoop';

// A theme colours the "Loop" in the header logo (design-next.css: --dn-loop per data-theme).
// 'original' sets no colour of its own, so the logo keeps the ToonLoop accent.
export const THEMES = [
  {id: 'original', name: 'Original', description: 'The original ToonLoop orange.', colors: ['#080808', '#151515', '#ffa23a']},
  {id: 'mauve', name: 'Haunted house', description: 'Purple night, friendly slime.', colors: ['#0f0c15', '#1f1829', '#c08cff']},
  {id: 'moonstone', name: 'Moon base', description: 'Grey dust and a cheese-yellow light.', colors: ['#0f0f12', '#1f1f25', '#d4d2ee']},
  {id: 'forest', name: 'Jungle swing', description: 'Lime leaves and ripe mangoes.', colors: ['#0c1109', '#192314', '#a4e04f']},
  {id: 'ink', name: 'Rainy day', description: 'Blue puddles, yellow boots.', colors: ['#0a0e14', '#151d28', '#7cb8ff']},
  {id: 'sakura', name: 'Bubblegum', description: 'Pink and about to pop.', colors: ['#160c11', '#2b1822', '#ff8cc8']},
  {id: 'neon', name: 'Superhero', description: 'Bright blue with a golden cape.', colors: ['#081015', '#122029', '#4fe0ff']},
  {id: 'ocean', name: 'Coral reef', description: 'Clear water, pink corals.', colors: ['#081111', '#122322', '#4fe0cc']},
  {id: 'ember', name: 'Popcorn', description: 'Butter yellow in a red box.', colors: ['#151108', '#292211', '#ffdc5c']},
  {id: 'crimson', name: 'Villain red', description: 'Evil laugh included.', colors: ['#13080a', '#271215', '#ff6464']},
];
export const BACKGROUNDS = [
  {id: 'none', name: 'Original', description: 'Speech bubbles, stars and old TVs.'},
  {id: 'dusk', name: 'Mauve dusk', description: 'A soft horizon after the credits.'},
  {id: 'grove', name: 'Night garden', description: 'Subtle layers of midnight green.'},
  {id: 'grid', name: 'Midnight grid', description: 'Fine lines for a focused setup.'},
  {id: 'blossom', name: 'Pink haze', description: 'Pink light drifting through the dark.'},
  {id: 'skyline', name: 'Toon town', description: 'A cartoon skyline after dark.'},
  {id: 'nebula', name: 'Nebula', description: 'Soft violet and blue deep space.'},
];
/** A look saved before this moment that still says 'mauve', the old default, becomes 'original'. */
export const ORIGINAL_THEME_SINCE = Date.UTC(2026, 11, 19, 4);
export const EFFECT_ICONS = {
  'effect-sparkle': 'img:assets/cosmetics/e-twinkle.svg',
  'effect-sakura': 'img:assets/cosmetics/e-pow.svg',
  'effect-confetti': 'img:assets/cosmetics/e-confetti.svg',
  'effect-fireworks': 'img:assets/cosmetics/e-finale.svg',
  'tl-effect-bubbles': 'img:assets/cosmetics/p-bubble.svg',
  'tl-effect-donuts': 'img:assets/cosmetics/p-donut.svg',
  'tl-effect-portal': 'img:assets/cosmetics/e-portal.svg',
};

/** Rooms show Easy, Medium or Hard next to the question. */
export const ROOM_LEVEL = false;
/** The titles of data/pool-lite.json, for the admin page. */
export const poolEntries = (pool) => pool.anime;
/** Picture hosts whose pictures the admin page may load smaller through wsrv.nl. */
export const RESIZED = /^https:\/\/(s4\.anilist\.co|image\.tmdb\.org)\//;
export const TITLE = 'cartoon', TITLES = 'cartoons';
/** Shop frames of this Loop on the share picture. */
export const LOOP_FRAME_COLOURS = {
  'tl-donut': ['#ff79b8', '#d9a05b'],
  'tl-portal': ['#a07bff', '#5b2bd6'],
  'tl-sponge': ['#7ee8fa', '#ff7aa8'],
  'tl-rings': ['#d0233a', '#ffd23f'],
  'tl-slime': ['#8ff02a', '#6fd21b'],
  'tl-triangle': ['#f4c20d', '#fff3a0'],
};
export const FRAME_GLYPHS = {starlit: '✦', fern: '❧', lunar: '☾', sakura: '✿', ember: '♛', galaxy: '✦', 'tl-donut': '◎', 'tl-portal': '✺', 'tl-sponge': '◌', 'tl-rings': '◉', 'tl-slime': '●', 'tl-triangle': '◬'};
/** Names of the groups in Connections. */
export const GROUPS = {studio: (v) => v, source: (v) => 'Source · ' + v};
/** The groups a bug report can belong to. */
export const REPORT_CATEGORIES = ['General', 'Scenes', 'Characters', 'Posters', 'Silhouette', 'Toondle', 'Multiplayer', 'Appearance'];
/** Languages besides the five that AniLoop, GameLoop and ToonLoop all have: [code, name, load]. */
export const MORE_LANGUAGES = [];
/** Whether the opening and ending of an entry may be pictures instead of music. */
export const PICTURE_ROUNDS = true;
