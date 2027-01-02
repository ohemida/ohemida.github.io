// What is different about GameLoop's pages for the files in shared/assets.
export const LOOP = 'gameloop', NAME = 'GameLoop';

// Every theme has its own page, box, text and accent colours for Dark and Colour (theme-tokens.json).
// colors: page, panel and accent of the dark version.
export const THEMES = [
  {id: 'original', name: 'Original', description: 'The original GameLoop blue.', colors: ['#080808', '#151515', '#39d0ff']},
  {id: 'mauve', name: 'Shadow realm', description: 'Purple magic, green potions.', colors: ['#0e0a14', '#1d1528', '#a77bff']},
  {id: 'moonstone', name: 'Space station', description: 'Cold steel and warning lights.', colors: ['#0e1012', '#1d2025', '#b8c8de']},
  {id: 'forest', name: 'Level one', description: 'Green hills and gold coins.', colors: ['#0b110a', '#172315', '#7fe05a']},
  {id: 'ink', name: 'Ice level', description: 'Pretty, blue and slippery.', colors: ['#0a0f15', '#151f29', '#8fd4ff']},
  {id: 'sakura', name: 'Pink arcade', description: 'Hot pink cabinets, cyan glow.', colors: ['#150a10', '#2a1521', '#ff77c0']},
  {id: 'neon', name: 'Cyber city', description: 'Neon signs at three in the morning.', colors: ['#0f0914', '#1f1328', '#00f0d8']},
  {id: 'ocean', name: 'Water temple', description: 'Hold your breath.', colors: ['#080e13', '#111d26', '#3fc8f0']},
  {id: 'ember', name: 'Lava level', description: 'The floor is exactly that.', colors: ['#150c07', '#2a1810', '#ff8a3c']},
  {id: 'crimson', name: 'Boss fight', description: 'Red bar, last life.', colors: ['#15080a', '#291215', '#ff5468']},
];
export const BACKGROUNDS = [
  {id: 'none', name: 'Original', description: 'Controllers, hearts and handhelds.'},
  {id: 'dusk', name: 'Mauve dusk', description: 'A soft horizon after the credits.'},
  {id: 'grove', name: 'Night garden', description: 'Subtle layers of midnight green.'},
  {id: 'grid', name: 'Midnight grid', description: 'Fine lines for a focused setup.'},
  {id: 'blossom', name: 'Pink haze', description: 'Pink light drifting through the dark.'},
  {id: 'skyline', name: 'Arcade skyline', description: 'A neon horizon after the last credits.'},
  {id: 'nebula', name: 'Nebula', description: 'Soft violet and blue deep space.'},
];
/** A look saved before this moment that still says 'mauve', the old default, becomes 'original'. */
export const ORIGINAL_THEME_SINCE = Date.UTC(2026, 11, 19, 4);
export const EFFECT_ICONS = {
  'effect-sparkle': 'img:assets/cosmetics/e-powerup.svg',
  'effect-sakura': 'img:assets/cosmetics/p-coin.svg',
  'effect-confetti': 'img:assets/cosmetics/e-confetti.svg',
  'effect-fireworks': 'img:assets/cosmetics/e-levelclear.svg',
  'gl-effect-rings': 'img:assets/cosmetics/p-ring.svg',
  'gl-effect-1up': 'img:assets/cosmetics/e-1up.svg',
  'gl-effect-lines': 'img:assets/cosmetics/p-heart.svg',
};

/** Rooms show Easy, Medium or Hard next to the question. */
export const ROOM_LEVEL = false;
/** The titles of data/pool-lite.json, for the admin page. */
export const poolEntries = (pool) => pool.anime;
/** Picture hosts whose pictures the admin page may load smaller through wsrv.nl. */
export const RESIZED = /^https:\/\/(s4\.anilist\.co|image\.tmdb\.org|images\.igdb\.com)\//;
export const TITLE = 'game', TITLES = 'games';
/** Shop frames of this Loop on the share picture. */
export const LOOP_FRAME_COLOURS = {
  'gl-pipe': ['#8a7dff', '#4fd8ff'],
  'gl-ring': ['#ffd23f', '#e0a800'],
  'gl-ball': ['#3a4050', '#4dd4e8'],
  'gl-chomp': ['#3fae3f', '#5fd35f'],
  'gl-blocky': ['#5bbf3a', '#2f6e1f'],
  'gl-triangles': ['#e8c14a', '#2ec4b6'],
};
export const FRAME_GLYPHS = {starlit: '✦', fern: '❧', lunar: '☾', sakura: '✿', ember: '♛', galaxy: '✦', 'gl-ring': '◯', 'gl-ball': '◆', 'gl-chomp': '•', 'gl-blocky': '■', 'gl-triangles': '◆'};
/** Names of the groups in Connections. */
export const GROUPS = {studio: (v) => 'Developer · ' + v, source: (v) => 'Publisher · ' + v};
/** The groups a bug report can belong to. */
export const REPORT_CATEGORIES = ['General', 'Screenshots', 'Characters', 'Silhouette', 'Covers', 'Gamedle', 'Multiplayer', 'Appearance'];
/** Languages besides the five that AniLoop, GameLoop and ToonLoop all have: [code, name, load]. */
export const MORE_LANGUAGES = [];
/** Whether the opening and ending of an entry may be pictures instead of music. */
export const PICTURE_ROUNDS = true;
