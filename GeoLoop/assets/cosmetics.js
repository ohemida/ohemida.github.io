import {t} from '../shared/assets/i18n.js';

// Everything the shop sells besides frames (those are in avatar.js). cloud/engine.js imports both lists,
// so the page and the server always agree on ids, names and prices.
export const COSMETIC_TYPES = [
  {
    type: 'frame',
    heading: 'Find your signature frame',
  },
  {
    type: 'name',
    heading: 'Make your name stand out',
    text: 'Colours and shimmers for your username wherever other players see it.',
  },
  {
    type: 'title',
    heading: 'Say who you are',
    text: 'A short title under your name, shown to friends and on the leaderboard.',
  },
  {
    type: 'banner',
    heading: 'Your card, your scene',
    text: 'A backdrop behind your card in the friends list and on the leaderboard.',
  },
  {
    type: 'effect',
    heading: 'Celebrate every good guess',
    text: 'Plays when you finish a game. Reduced motion turns celebrations off.',
  },
];

// Each row: id, name, price, description. A retired item is no longer sold; players who own one keep it.
const list = (type, rows) =>
  rows.map(([id, name, price, description, state]) => ({id, type, name, price, description, ...(state === 'retired' && {retired: true})}));
export const COSMETIC_ITEMS = [
  ...list('title', [
    ['title-rookie', 'New Explorer', 0, 'Bags packed, map still folded.'],
    ['geo-title-lost', 'Lost Again', 500, 'Refuses to ask for directions.'],
    ['geo-title-flags', 'Flag Nerd', 600, 'Can tell Chad from Romania. Allegedly.'],
    ['geo-title-jetlag', 'Jet Lagged', 800, 'Knows every capital, but not what day it is.'],
    ['geo-title-window', 'Window Seat', 1000, 'Will not swap. Please stop asking.'],
    ['geo-title-borders', 'Frequent Flyer', 1400, 'Breakfast here, lunch in the next country.'],
    ['geo-title-carry-on', 'Carry-On Only', 1800, 'Three weeks, five countries, one pair of socks.'],
    ['geo-title-capitals', 'Capital Collector', 2200, 'It is Canberra. It was never Sydney.'],
    ['geo-title-islands', 'Island Finder', 2700, 'No dot in the ocean is too small.'],
    ['geo-title-stans', 'All Seven Stans', 3300, 'Names them all in one breath.'],
    ['geo-title-gps', 'Human GPS', 4000, 'Never says “recalculating”.'],
    ['geo-title-never-lost', 'Never Lost', 5000, 'Just taking the scenic route.'],
    ['geo-title-world', 'World Traveller', 6500, 'Passport full, suitcase still by the door.'],
    ['title-legend', 'Loop Legend', 8000, 'Reserved for the truly dedicated.'],
  ]),
  ...list('name', [
    ['geo-name-mint', 'Mint coast', 600, 'Fresh green, straight from the logo.', 'retired'],
    ['geo-name-sand', 'Warm sand', 800, 'The colour of a quiet beach.'],
    ['geo-name-glacier', 'Glacier', 1000, 'Pale blue, thousands of years old.'],
    ['geo-name-coral', 'Coral reef', 1000, 'A bright, warm pink-orange.'],
    ['geo-name-lagoon', 'Lagoon', 1400, 'Shallow green turns into deep blue.'],
    ['geo-name-sunrise', 'Summit sunrise', 2800, 'Yellow, orange and pink at first light.'],
    ['geo-name-brass', 'Polished brass', 3500, 'The shine of an old compass.'],
    ['geo-name-aurora', 'Polar night', 5500, 'Green, blue and violet northern lights.'],
  ]),
  ...list('banner', [
    ['geo-banner-contours', 'Contour lines', 2800, 'A hiking route across two summits.'],
    ['geo-banner-dunes', 'Desert caravan', 3700, 'Three camels cross the dunes at sunset.'],
    ['geo-banner-chart', 'Island chart', 3700, 'A dashed line, a small ship and a red cross.'],
    ['geo-banner-pass', 'Mountain pass', 3200, 'The road goes up between the pines.'],
    ['geo-banner-harbour', 'Harbour at night', 4600, 'Lit windows, fishing boats and a lighthouse.'],
    ['geo-banner-aurora', 'Northern lights', 4600, 'A warm tent below a green sky.'],
  ]),
  ...list('effect', [
    ['geo-effect-planes', 'Paper planes', 3600, 'A folded fleet glides across the screen.'],
    ['geo-effect-stamps', 'Falling stamps', 4000, 'Stamps from three places flutter down.'],
    ['geo-effect-compass', 'Compass spin', 3600, 'A brass compass spins and finds its way.'],
    ['geo-effect-balloons', 'Balloon ride', 4500, 'Hot-air balloons lift off together.'],
    ['geo-effect-globe', 'Around the world', 5000, 'Planes circle the globe as pins land.'],
  ]),
];

// One missed day each, bought with Loop Shards and used automatically.
export const STREAK_FREEZE = {id: 'streak-freeze', price: 400, cap: 2, expiresAfterDays: 30};
export const DAILY_MILESTONES = [
  {days: 3, name: 'First spark', shards: 100},
  {days: 7, name: 'Weekly regular', shards: 300},
  {days: 14, name: 'Unbroken loop', shards: 600},
  {days: 30, name: 'Daily devotee', shards: 1500},
  {days: 60, name: 'Two-month loop', shards: 3000},
  {days: 100, name: 'Centurion', shards: 5000},
];

// The free colour themes. Their colours are in themes.css.
export const THEMES = [
  ['original', 'Original', 'Mint coast and forest green.'],
  ['desert', 'Desert', 'Hot sand and one cool oasis.'],
  ['ocean', 'Deep ocean', 'Blue all the way down.'],
  ['rainforest', 'Rainforest', 'Lime leaves, pink orchids.'],
  ['arctic', 'Arctic', 'Pale ice under a grey sky.'],
  ['volcano', 'Volcano', 'Black rock, glowing lava.'],
  ['savanna', 'Savanna sunset', 'Rose and gold over the plains.'],
  ['lavender', 'Lavender fields', 'Violet rows in the evening.'],
  ['oldmap', 'Old map', 'Sepia ink on worn paper.'],
  ['night', 'Night flight', 'Runway lights in the dark.'],
].map(([id, name, description]) => ({id, name, description}));

const byId = new Map(COSMETIC_ITEMS.map((item) => [item.id, item]));
const valid = (id, type) => byId.get(id)?.type === type;

/** Username (with name colour) and optional title, HTML-escaped. */
export function nameMarkup(username, look = {}, esc) {
  const style = valid(look?.nameStyle, 'name') ? ` ${look.nameStyle}` : '';
  const title = valid(look?.title, 'title') ? t(byId.get(look.title).name) : '';
  return `<span class="player-name${style}">${esc(username)}</span>${title ? `<small class="player-title">${esc(title)}</small>` : ''}`;
}

/** Class for a card banner, or an empty string. */
export const bannerClass = (look) => (valid(look?.banner, 'banner') ? ` has-banner ${look.banner}` : '');

const random = (min, max) => min + Math.random() * (max - min);
const at = (x, y, rotate = 0, scale = 1) => ({
  transform: `translate(${x.toFixed(1)}vw,${y.toFixed(1)}vh) rotate(${Math.round(rotate)}deg) scale(${scale})`,
});
const wait = (max) => random(0, max);

// One flight path per motion: keyframes in screen units, so only transform and opacity ever change.
const PATHS = {
  glide() {
    const y = random(15, 95),
      climb = random(15, 45);
    return {
      size: random(30, 62),
      timing: {duration: random(1900, 2700), delay: wait(900), easing: 'linear'},
      frames: [at(-15, y, 38), at(35, y - climb * 0.25, 28), at(70, y - climb * 0.7, 8), at(110, y - climb, 2)],
    };
  },
  flutter(lane) {
    const phase = random(0, Math.PI * 2),
      sway = random(16, 36),
      tilt = random(-14, 14),
      cycles = random(1.2, 1.8);
    return {
      size: random(23, 39),
      timing: {duration: random(2900, 3600), delay: wait(1100), easing: 'linear'},
      frames: Array.from({length: 49}, (_, i) => {
        const t = i / 48, angle = phase + t * cycles * 2 * Math.PI;
        const x = sway * Math.sin(angle), roll = tilt + 16 * Math.cos(angle);
        return {
          transform: `translate(${lane * 94}vw, ${112 * t - 6}vh) translateX(${x}px) rotate(${roll}deg) scaleX(${0.92 + 0.08 * Math.sin(angle)})`,
          opacity: Math.min(1, t * 10, (1 - t) * 10),
        };
      }),
    };
  },
  lift(lane) {
    const x = lane * 90,
      sway = random(-5, 5);
    return {
      size: random(48, 108),
      timing: {duration: random(2600, 3400), delay: wait(700), easing: 'ease-in'},
      frames: [at(x, 108, -4), at(x + sway, 40, 4), at(x + sway * 1.5, -30, -3)],
    };
  },
};
const PLANES = ['plane-white', 'plane-mint', 'plane-sand'];
const EFFECTS = {
  'geo-effect-planes': {path: 'glide', count: 16, art: PLANES},
  'geo-effect-stamps': {path: 'flutter', count: 16, art: ['stamp-palm', 'stamp-peak', 'stamp-tower']},
  'geo-effect-compass': {scene: compass, art: ['dial', 'needle', 'spark'], centre: 'compass'},
  'geo-effect-balloons': {path: 'lift', count: 12, art: ['balloon-mint', 'balloon-coral', 'balloon-sky']},
  'geo-effect-globe': {scene: world, art: ['pin', ...PLANES], centre: 'globe'},
};
const artwork = (name) => `assets/cosmetics/p-${name}.svg`;

/** The pictures an effect is made of, for its card in the shop. */
export function effectArt(id) {
  const {centre, art} = EFFECTS[id];
  return (centre ? [centre] : art).map(artwork);
}

/** Loads an effect's pictures first: loading them during the flight would show them late and cost frames. */
export function loadEffect(id) {
  const {centre, art} = EFFECTS[id];
  return Promise.allSettled(
    [centre, ...art].filter(Boolean).map((name) => Object.assign(new Image(), {src: artwork(name)}).decode()),
  );
}

/** Plays a celebration effect once and removes it. Does nothing for reduced-motion users. */
export function celebrate(id) {
  const effect = EFFECTS[id];
  if (!effect || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelector('.geo-celebration')?.remove();
  const layer = document.createElement('div');
  layer.className = 'geo-celebration';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  const running = [];
  const play = (name, size, frames, timing) => {
    const img = document.createElement('img');
    img.src = artwork(name);
    img.alt = '';
    img.style.width = typeof size === 'number' ? `${Math.round(size)}px` : size;
    if (effect.scene) img.className = 'geo-celebration-centre';
    layer.append(img);
    running.push(img.animate(frames, {fill: 'both', ...timing}).finished);
  };
  if (effect.scene) effect.scene(play);
  else {
    const {count, art, path} = effect;
    for (let i = 0; i < count; i++) {
      const {size, frames, timing} = PATHS[path]((i + random(0.2, 0.8)) / count);
      play(art[i % art.length], size, frames, timing);
    }
  }
  Promise.allSettled(running).then(() => layer.remove());
}

const faceSize = 'min(160px, 42vmin)';
const pose = (scale, angle = 0, opacity = 1) => ({
  transform: `scale(${scale}) rotate(${angle}deg)`, opacity,
});

function compass(play) {
  const timing = {duration: 2600};
  const spin = (start, overshoot, rebound) => [
    pose(0.45, start, 0),
    {...pose(1.05, start + 35), offset: 0.14},
    {...pose(1, overshoot + (start + 35 - overshoot) * 0.32), offset: 0.34},
    {...pose(1, overshoot + (start + 35 - overshoot) * 0.06), offset: 0.47},
    {...pose(1, overshoot), offset: 0.55},
    {...pose(1, rebound), offset: 0.65},
    {...pose(1), offset: 0.73},
    {...pose(1), offset: 0.87},
    pose(0.75, 0, 0),
  ];
  play('dial', faceSize, spin(-35, 0, 0), timing);
  play('needle', faceSize, spin(-540, 15, -5), timing);
  for (let i = 0; i < 12; i++) {
    const ray = (radius, scale, opacity) => ({
      transform: `rotate(${i * 30}deg) translateY(-${radius}%) scale(${scale})`, opacity,
    });
    play('spark', faceSize, [ray(45, 0, 0), ray(61, i % 3 ? 0.09 : 0.18, 1), ray(75, 0, 0)],
      {duration: 660, delay: 1740 + Math.min(i, 12 - i) * 30, easing: 'ease-out'});
  }
}

function world(play) {
  play('globe', faceSize, [
    pose(0.4, -25, 0), {...pose(1.04, 0), offset: 0.15}, {...pose(1), offset: 0.23},
    {...pose(1), offset: 0.88}, pose(0.7, 0, 0),
  ], {duration: 3300});
  PLANES.forEach((plane, i) => {
    const orbit = (angle, scale, opacity) => ({
      transform: `rotate(${angle + i * 120}deg) translateY(-68%) rotate(40deg) scale(${scale})`, opacity,
    });
    play(plane, faceSize, [
      orbit(0, 0, 0), {...orbit(36, 0.21, 1), offset: 0.1},
      {...orbit(324, 0.21, 1), offset: 0.9}, orbit(360, 0, 0),
    ], {duration: 2650, delay: 220});
  });
  [[-23, -18], [20, -14], [-15, 17]].forEach(([x, y], i) => {
    const pin = (lift, scale, opacity) => ({
      transform: `translate(${x}%, ${y - lift}%) scale(${scale})`, opacity,
    });
    const delay = 650 + i * 650;
    const duration = 3050 - delay;
    play('pin', faceSize, [
      pin(31, 0.12, 0), {...pin(9, 0.2, 1), offset: 260 / duration},
      {...pin(11, 0.21, 1), offset: 360 / duration}, {...pin(9, 0.2, 1), offset: 450 / duration},
      {...pin(9, 0.2, 1), offset: 1 - 230 / duration}, pin(9, 0, 0),
    ], {duration, delay});
  });
}
