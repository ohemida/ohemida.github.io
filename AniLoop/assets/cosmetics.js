// Client catalogue for cosmetics besides frames. Ids and prices must match
// cloud/engine.js (checked by tests/cosmetics.test.js); the server is authoritative.
export const COSMETIC_TYPES = [
  {
    type: 'title',
    tab: 'titles',
    label: 'Titles',
    heading: 'Say who you are',
    text: 'A short title under your name, shown to friends and on the leaderboard.',
  },
  {
    type: 'name',
    tab: 'names',
    label: 'Name colours',
    heading: 'Make your name stand out',
    text: 'Colours and shimmers for your username wherever other players see it.',
  },
  {
    type: 'banner',
    tab: 'banners',
    label: 'Banners',
    heading: 'Your card, your scene',
    text: 'A backdrop behind your card in the friends list and on the leaderboard podium.',
  },
  {
    type: 'effect',
    tab: 'effects',
    label: 'Effects',
    heading: 'Celebrate every good guess',
    text: 'A short animation that plays on your screen when you answer correctly.',
  },
];

export const COSMETIC_ITEMS = [
  {id: 'title-rookie', type: 'title', name: 'Rookie Looper', price: 0, description: 'Everyone starts somewhere.'},
  {
    id: 'title-sleuth',
    type: 'title',
    name: 'Scene Sleuth',
    price: 400,
    description: 'For players who know a show from one frame.',
  },
  {id: 'title-oracle', type: 'title', name: 'Opening Oracle', price: 400, description: 'Two notes are enough.'},
  {
    id: 'title-otaku',
    type: 'title',
    name: 'Certified Otaku',
    price: 1500,
    description: 'The watch list speaks for itself.',
  },
  {id: 'title-sensei', type: 'title', name: 'Anime Sensei', price: 1500, description: 'Teaches the rest of the party.'},
  {
    id: 'title-legend',
    type: 'title',
    name: 'Loop Legend',
    price: 7500,
    description: 'Reserved for the truly dedicated.',
  },
  {id: 'name-sakura', type: 'name', name: 'Sakura pink', price: 800, description: 'Soft blossom pink.'},
  {id: 'name-ice', type: 'name', name: 'Glacier blue', price: 800, description: 'Cool, crisp and calm.'},
  {id: 'name-gold', type: 'name', name: 'Gold leaf', price: 1800, description: 'A warm metallic gradient.'},
  {id: 'name-sunset', type: 'name', name: 'Sunset gradient', price: 2800, description: 'Orange fading into violet.'},
  {
    id: 'name-aurora',
    type: 'name',
    name: 'Aurora shimmer',
    price: 3500,
    description: 'An animated northern-lights gradient.',
  },
  {id: 'banner-dusk', type: 'banner', name: 'Rooftop dusk', price: 3200, description: 'A school rooftop at sunset, above the city.'},
  {id: 'banner-sakura', type: 'banner', name: 'Sakura night', price: 4200, description: 'Blossoms under a dark sky.'},
  {id: 'banner-manga', type: 'banner', name: 'Manga panel', price: 3200, description: 'Halftone dots and speed lines.'},
  {id: 'banner-city', type: 'banner', name: 'Rainy crossing', price: 2800, description: 'Neon signs and rain over a wet crosswalk at night.'},
  {id: 'banner-stars', type: 'banner', name: 'Comet sky', price: 2200, description: 'A comet over quiet hills and a sky full of stars.'},
  {id: 'effect-sparkle', type: 'effect', name: 'Sparkle burst', price: 1500, description: 'A quick burst of sparkles.'},
  {
    id: 'effect-sakura',
    type: 'effect',
    name: 'Petal storm',
    price: 3600,
    description: 'Cherry blossoms drift across the screen.',
  },
  {id: 'effect-confetti', type: 'effect', name: 'Confetti', price: 4000, description: 'Colourful confetti rains down.'},
  {
    id: 'effect-fireworks',
    type: 'effect',
    name: 'Fireworks',
    price: 2400,
    description: 'Bursts of light for big moments.',
  },
  {id: 'al-title-believe', type: 'title', name: 'Believe It!', price: 2000, description: 'Said with full confidence.'},
  {id: 'al-title-ultra', type: 'title', name: 'Plus Ultra', price: 2000, description: 'Go beyond.'},
  {id: 'al-title-pirate', type: 'title', name: 'Future Pirate King', price: 1500, description: 'The sea is waiting.'},
  {id: 'al-title-9000', type: 'title', name: 'Over 9000', price: 2000, description: 'The scouter could not handle it.'},
  {id: 'al-name-chakra', type: 'name', name: 'Chakra blue', price: 1000, description: 'A calm blue glow.'},
  {id: 'al-name-super', type: 'name', name: 'Super gold', price: 5500, description: 'Golden and powered up.'},
  {
    id: 'al-banner-sea',
    type: 'banner',
    name: 'Summer crossing',
    price: 4200,
    description: 'A countryside train, summer clouds and sunflowers.',
  },
  {
    id: 'al-banner-aura',
    type: 'banner',
    name: 'Lantern river',
    price: 2500,
    description: 'Glowing lanterns rising over a river at night.',
  },
  {
    id: 'al-banner-village',
    type: 'banner',
    name: 'After class',
    price: 3700,
    description: 'Golden afternoon light in an empty classroom.',
  },
  {id: 'al-effect-ki', type: 'effect', name: 'Ki blast', price: 5500, description: 'A golden burst of energy.'},
  {id: 'al-effect-leaves', type: 'effect', name: 'Leaf whirl', price: 4500, description: 'Green leaves swirl past.'},
  {
    id: 'al-effect-stars',
    type: 'effect',
    name: 'Seven stars',
    price: 3200,
    description: 'Orange orbs with stars rain down.',
  },
  {id: 'al-title-nakama', type: 'title', name: 'Nakama', price: 500, description: 'Friends come first.'},
  {
    id: 'al-title-isekai',
    type: 'title',
    name: 'Isekai Survivor',
    price: 800,
    description: 'Hit by a truck, still guessing.',
  },
  {id: 'al-title-senpai', type: 'title', name: 'Senpai Noticed Me', price: 1500, description: 'Finally.'},
  {
    id: 'al-title-filler',
    type: 'title',
    name: 'Filler Skipper',
    price: 1500,
    description: 'Straight to the canon arcs.',
  },
  {
    id: 'al-title-deredere',
    type: 'title',
    name: 'Deredere',
    price: 1000,
    description: 'Loves every anime, no exceptions.',
  },
  {
    id: 'al-title-dandere',
    type: 'title',
    name: 'Dandere',
    price: 1000,
    description: 'Quiet in chat, loud on the leaderboard.',
  },
  {
    id: 'al-title-tsundere',
    type: 'title',
    name: 'Tsundere',
    price: 1000,
    description: 'It’s not like I wanted to guess it right, baka.',
  },
  {id: 'al-title-kuudere', type: 'title', name: 'Kuudere', price: 1000, description: 'Calm, cool and always correct.'},
  {
    id: 'al-title-yandere',
    type: 'title',
    name: 'Yandere',
    price: 1000,
    description: 'Will never let the leaderboard go.',
  },
  {
    id: 'al-title-himedere',
    type: 'title',
    name: 'Himedere',
    price: 1000,
    description: 'Bow before the princess of guesses.',
  },
  {id: 'al-name-crimson', type: 'name', name: 'Crimson red', price: 1000, description: 'A deep red with a dark edge.'},
  {
    id: 'al-name-spirit',
    type: 'name',
    name: 'Spirit violet',
    price: 2800,
    description: 'A violet glow that fades into pink.',
  },
  {
    id: 'al-banner-torii',
    type: 'banner',
    name: 'Shrine gate',
    price: 5000,
    description: 'A red torii against the setting sun.',
  },
  {
    id: 'al-banner-ramen',
    type: 'banner',
    name: 'Ramen night',
    price: 5000,
    description: 'A steaming bowl under paper lanterns.',
  },
];

const byId = new Map(COSMETIC_ITEMS.map((item) => [item.id, item]));
const valid = (id, type) => byId.get(id)?.type === type;
export const cosmeticItem = (id) => byId.get(id) || null;
export const titleText = (id) => (valid(id, 'title') ? byId.get(id).name : '');

/** Username (with name colour) and optional title, HTML-escaped. */
export function nameMarkup(username, look = {}, esc) {
  const style = valid(look?.nameStyle, 'name') ? ` ${look.nameStyle}` : '';
  const title = titleText(look?.title);
  return `<span class="player-name${style}">${esc(username)}</span>${title ? `<small class="player-title">${esc(title)}</small>` : ''}`;
}

/** Class for a card banner, or an empty string. */
export const bannerClass = (look) => (valid(look?.banner, 'banner') ? ` has-banner ${look.banner}` : '');

const PARTICLES = {
  'al-effect-ki': {motion: 'ki', count: 30, glyphs: ['✺', '✹', '✦'], colors: ['#fff6b0', '#ffd21f', '#ff9d00']},
  'al-effect-leaves': {
    motion: 'whirl',
    logo: 'assets/cosmetics/p-uzumaki.svg',
    count: 24,
    glyphs: ['img:assets/cosmetics/p-leaf.svg'],
    colors: ['#7dcf6b', '#a6e38f', '#4f9a3c'],
  },
  'al-effect-stars': {
    motion: 'bounce',
    count: 21,
    glyphs: [1, 2, 3, 4, 5, 6, 7].map((n) => `img:assets/cosmetics/p-orb-${n}.svg`),
    colors: ['#ff8c1a', '#ffb347', '#d61a1a'],
  },
  'effect-sparkle': {motion: 'twinkle', count: 22, glyphs: ['✦', '✧', '⋆'], colors: ['#fff6c9', '#ffe08a', '#ffffff']},
  'effect-sakura': {
    motion: 'gust',
    count: 24,
    glyphs: ['img:assets/cosmetics/p-petal.svg'],
    colors: ['#ffc6dc', '#ff9fc4', '#ffe3ee'],
  },
  'effect-confetti': {
    motion: 'cannon',
    count: 40,
    glyphs: ['▮', '▬', '●'],
    colors: ['#ff6b8b', '#ffd166', '#6be3ff', '#9b8cff', '#7dffb0'],
  },
  'effect-fireworks': {
    motion: 'rockets',
    count: 36,
    glyphs: ['✺', '✹', '·'],
    colors: ['#ffb347', '#ff6bd6', '#6bc8ff', '#fff27a'],
  },
};

const random = (min, max) => min + Math.random() * (max - min);
const vw = (n) => `${n.toFixed(1)}vw`,
  vh = (n) => `${n.toFixed(1)}vh`,
  vmin = (n) => `${n.toFixed(1)}vmin`,
  ms = (n) => `${Math.round(n)}ms`;
/** Points on a circle around the screen centre, used by the radial motions. */
function radial(set, distance) {
  const angle = random(0, Math.PI * 2);
  set('--tx', vmin(Math.cos(angle) * distance));
  set('--ty', vmin(Math.sin(angle) * distance));
}
/** Start point, path and timing of one particle; styles.css (.celebration) turns these into the motion. */
function placeParticle(p, motion, index, count, bursts) {
  const set = (name, value) => p.style.setProperty(name, value);
  set('--spin', `${Math.round(random(-360, 360))}deg`);
  set('--size', `${random(0.8, 1.9).toFixed(2)}rem`);
  set('--delay', ms(random(0, 400)));
  set('--ox', vw(random(0, 100)));
  set('--oy', '50vh');
  set('--dx', vw(random(-15, 15)));
  switch (motion) {
    case 'twinkle':
      set('--ox', vw(random(6, 94)));
      set('--oy', vh(random(8, 85)));
      set('--size', `${random(0.9, 2.3).toFixed(2)}rem`);
      set('--delay', ms(random(0, 1200)));
      break;
    case 'gust':
      set('--oy', vh(random(5, 85)));
      set('--dy', vh(random(-20, 25)));
      set('--delay', ms(random(0, 900)));
      break;
    case 'rockets': {
      const burst = bursts[index % bursts.length];
      set('--ox', vw(burst.x));
      set('--oy', vh(burst.y));
      radial(set, random(9, 22));
      set('--delay', ms(burst.delay + 700 + random(0, 80)));
      break;
    }
    case 'ki':
      // The first half is drawn in while the blast charges, the rest flies out when it fires.
      set('--ox', '50vw');
      set('--oy', '45vh');
      p.dataset.phase = index < count / 2 ? 'in' : 'out';
      radial(set, index < count / 2 ? random(22, 42) : random(30, 75));
      set('--delay', ms(index < count / 2 ? random(0, 350) : 650 + random(0, 120)));
      break;
    case 'whirl':
      set('--ox', '50vw');
      set('--oy', '45vh');
      set('--a', `${Math.round(random(0, 360))}deg`);
      set('--r', vmin(random(32, 62)));
      set('--delay', ms(450 + random(0, 500)));
      break;
    case 'portal':
      set('--ox', '50vw');
      set('--oy', '45vh');
      radial(set, random(30, 58));
      set('--delay', ms(250 + random(0, 1000)));
      break;
    case 'bounce':
      set('--ox', vw(random(6, 92)));
      set('--dx', vw(random(-8, 8)));
      set('--delay', ms(index * 110));
      break;
    case 'cannon':
    case 'fountain': {
      // Confetti shoots up from both bottom corners, a fountain from the middle, then everything falls.
      const left = index % 2 === 0;
      set('--ox', motion === 'fountain' ? vw(random(46, 54)) : left ? '-2vw' : '102vw');
      set('--oy', '104vh');
      set('--tx', motion === 'fountain' ? vw(random(-32, 32)) : vw((left ? 1 : -1) * random(18, 55)));
      set('--ty', vh(-random(55, 90)));
      set('--delay', ms(random(0, 300)));
      break;
    }
    case 'scatter':
      set('--ox', '50vw');
      set('--oy', '50vh');
      set('--tx', vw((index % 2 ? 1 : -1) * random(8, 45)));
      set('--ty', vh(-random(10, 35)));
      set('--delay', ms(random(0, 120)));
      break;
    case 'rise':
      set('--dx', vw(random(4, 10)));
      set('--delay', ms(random(0, 700)));
      break;
    case 'drop':
      // Blocks fall in columns, like pieces in a well.
      set('--ox', vw(Math.round(random(0, 19)) * 5));
      set('--spin', '0deg');
      set('--dx', '0vw');
      set('--delay', ms(random(0, 900)));
      break;
    case 'powerup':
      // Eight pixel sparks per ring, shot straight out in the eight directions.
      set('--ox', '50vw');
      set('--oy', '45vh');
      {
        const angle = ((index % 8) / 8) * Math.PI * 2,
          distance = 14 + Math.floor(index / 8) * 9;
        set('--tx', vmin(Math.cos(angle) * distance));
        set('--ty', vmin(Math.sin(angle) * distance));
      }
      set('--delay', ms(250 + Math.floor(index / 8) * 120));
      break;
    case 'coinpop':
      set('--ox', vw(random(8, 92)));
      set('--ty', vh(-random(28, 48)));
      set('--delay', ms(index * 90));
      break;
    case 'pixelrain':
      set('--ox', vw(Math.round(random(0, 24)) * 4));
      set('--delay', ms(random(0, 900)));
      break;
    case 'levelclear':
    case 'iris':
      set('--ox', '50vw');
      set('--oy', '45vh');
      radial(set, random(16, 40));
      set('--delay', ms((motion === 'iris' ? 200 : 300) + (index % 3) * 220 + random(0, 80)));
      break;
    case 'oneup':
      set('--ox', vw(random(20, 80)));
      set('--oy', vh(random(30, 70)));
      set('--delay', ms(250 + index * 140));
      break;
    case 'lineclear': {
      // Blocks land in the bottom two rows, left to right, then the rows flash and clear.
      const column = index % 20,
        row = Math.floor(index / 20) % 2;
      set('--ox', vw(column * 5));
      set('--land', `calc(100vh - ${(row + 1) * 5}vw)`);
      set('--delay', ms(index * 22));
      break;
    }
    case 'dizzy':
      set('--ox', '50vw');
      set('--oy', '38vh');
      set('--phase', `${((index / count) * -1.8).toFixed(2)}s`);
      set('--delay', ms(0));
      break;
    case 'toonfall':
      set('--ox', vw(random(3, 97)));
      set('--delay', ms(random(0, 700)));
      break;
    case 'pop':
      set('--ox', vw(random(12, 80)));
      set('--oy', vh(random(15, 70)));
      set('--spin', `${Math.round(random(-14, 14))}deg`);
      set('--size', `${random(1.4, 2.4).toFixed(2)}rem`);
      set('--delay', ms(index * 110));
      break;
    case 'coinrain':
      // Coins fall from the top of the screen, flipping as they go.
      set('--ox', vw(random(3, 97)));
      set('--dx', vw(random(-6, 6)));
      set('--size', `${random(1.1, 1.9).toFixed(2)}rem`);
      set('--flips', `${Math.round(random(3, 6)) * 180}deg`);
      set('--dur', ms(random(1700, 2400)));
      set('--delay', ms(random(0, 1100)));
      break;
    case 'bubbles': {
      // Water bubbles: mostly small, a few big; each rises at its own pace and sways, then pops.
      const big = Math.random() < 0.18;
      set('--ox', vw(random(2, 98)));
      set('--size', `${(big ? random(1.6, 2.6) : random(0.35, 1.2)).toFixed(2)}rem`);
      set('--rise', vh(-random(55, 108)));
      set('--sway', vw(random(0.6, 2.4)));
      set('--wob', ms(random(500, 1100)));
      set('--dur', ms(big ? random(2600, 3200) : random(1700, 2900)));
      set('--delay', ms(random(0, 1300)));
      break;
    }
    case 'toontwinkle':
      // Cartoon stars pop in at random spots with a squash and a spin.
      set('--ox', vw(random(5, 95)));
      set('--oy', vh(random(8, 88)));
      set('--size', `${random(1.5, 3.2).toFixed(2)}rem`);
      set('--spin', `${Math.round(random(-90, 90))}deg`);
      set('--delay', ms(random(0, 1900)));
      break;
    case 'roll': {
      const right = index % 2 === 0;
      set('--ox', right ? '-10vw' : '106vw');
      set('--oy', vh(random(62, 90)));
      set('--tx', vw((right ? 1 : -1) * 124));
      set('--spin', `${right ? 720 : -720}deg`);
      set('--size', `${random(1.5, 2.4).toFixed(2)}rem`);
      set('--delay', ms(index * 55));
      break;
    }
  }
}
/** Extra layers some effects draw besides their particles (a charging orb, rings, a logo, rockets). */
function effectExtras(layer, motion, spec, bursts) {
  const add = (cls, styles = {}) => {
    const el = document.createElement(cls === 'whirl-logo' ? 'img' : 'i');
    el.className = cls;
    for (const [key, value] of Object.entries(styles)) el.style.setProperty(key, value);
    layer.append(el);
    return el;
  };
  if (motion === 'ki') {
    add('ki-core', {color: spec.colors[1] || spec.colors[0]});
    add('ki-flash');
    for (const delay of [650, 800, 950]) add('celebration-ring', {color: spec.colors[0], '--ring-delay': ms(delay)});
  }
  if (motion === 'whirl' && spec.logo) {
    const logo = add('whirl-logo');
    logo.src = spec.logo;
    logo.alt = '';
  }
  if (motion === 'portal') add('portal-ring', {color: spec.colors[0]});
  if (motion === 'powerup') add('powerup-star', {color: spec.colors[1] || spec.colors[0]});
  if (motion === 'levelclear' || motion === 'oneup') {
    const label = add('effect-label', {color: spec.colors[0]});
    label.textContent = motion === 'oneup' ? '1UP' : spec.text || 'CLEAR!';
  }
  if (motion === 'iris') add('iris');
  if (motion === 'lineclear') add('line-flash');
  if (motion === 'bubbles') add('water-swell');
  if (motion === 'rockets')
    for (const burst of bursts)
      add('rocket', {'--ox': vw(burst.x), '--oy': vh(burst.y), '--delay': ms(burst.delay), color: spec.colors[0]});
}
/** Plays a celebration effect once. Does nothing for reduced-motion users. */
export function celebrate(effect) {
  const spec = PARTICLES[effect];
  if (!spec || typeof document === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelector('.celebration')?.remove();
  const motion = spec.motion || 'fall';
  const layer = document.createElement('div');
  layer.className = `celebration ${effect} motion-${motion}`;
  layer.setAttribute('aria-hidden', 'true');
  const bursts =
    motion === 'rockets'
      ? [0, 1, 2].map((k) => ({x: random(18, 82), y: random(14, 40), delay: k * 450}))
      : [{x: 50, y: 45, delay: 0}];
  effectExtras(layer, motion, spec, bursts);
  for (let i = 0; i < spec.count; i++) {
    const p = document.createElement('span');
    const glyph = spec.glyphs[i % spec.glyphs.length];
    if (glyph.startsWith('img:')) {
      const img = document.createElement('img');
      img.src = glyph.slice(4);
      img.alt = '';
      p.append(img);
    } else p.textContent = glyph;
    placeParticle(p, motion, i, spec.count, bursts);
    p.style.color = spec.colors[i % spec.colors.length];
    layer.append(p);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), spec.life || 3800);
}
