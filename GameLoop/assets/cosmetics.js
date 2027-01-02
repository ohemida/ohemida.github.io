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
  {id: 'title-rookie', type: 'title', name: 'Player One', price: 0, description: 'Press start.'},
  {
    id: 'title-sleuth',
    type: 'title',
    name: 'Screenshot Sleuth',
    price: 400,
    description: 'One frame is all it takes.',
  },
  {
    id: 'title-oracle',
    type: 'title',
    name: 'Soundtrack Sage',
    price: 400,
    description: 'Knows a game by its first few notes.',
  },
  {
    id: 'title-otaku',
    type: 'title',
    name: 'Certified Gamer',
    price: 800,
    description: 'The backlog speaks for itself.',
  },
  {id: 'title-sensei', type: 'title', name: 'Speedrunner', price: 3000, description: 'Any% quiz, no resets.'},
  {
    id: 'title-legend',
    type: 'title',
    name: 'Loop Legend',
    price: 7500,
    description: 'Reserved for the truly dedicated.',
  },
  {id: 'name-sakura', type: 'name', name: 'Power-up pink', price: 800, description: 'Bright as a fresh power-up.'},
  {id: 'name-ice', type: 'name', name: 'Ice level', price: 800, description: 'Cool, crisp and slippery.'},
  {id: 'name-gold', type: 'name', name: 'Gold coin', price: 1800, description: 'A warm metallic gradient.'},
  {
    id: 'name-sunset',
    type: 'name',
    name: 'Synthwave',
    price: 2800,
    description: 'Orange fading into violet, straight from the arcade.',
  },
  {
    id: 'name-aurora',
    type: 'name',
    name: 'RGB shimmer',
    price: 5500,
    description: 'An animated gaming-keyboard rainbow.',
  },
  {
    id: 'banner-dusk',
    type: 'banner',
    name: 'Title screen',
    price: 1200,
    description: 'The original GameLoop evening sky.',
  },
  {
    id: 'banner-sakura',
    type: 'banner',
    name: 'Pixel hills',
    price: 1900,
    description: 'Blocky hills under a pixel sky.',
  },
  {
    id: 'banner-manga',
    type: 'banner',
    name: 'CRT scanlines',
    price: 1200,
    description: 'Green phosphor and scanlines.',
  },
  {
    id: 'banner-city',
    type: 'banner',
    name: 'Arcade city',
    price: 1600,
    description: 'A rain-soaked skyline of cabinets.',
  },
  {
    id: 'banner-stars',
    type: 'banner',
    name: 'Space shooter',
    price: 3200,
    description: 'Saucers, asteroids and one brave rocket.',
  },
  {
    id: 'effect-sparkle',
    type: 'effect',
    name: 'Power-up',
    price: 1800,
    description: 'A quick burst of power-up sparkles.',
  },
  {
    id: 'effect-sakura',
    type: 'effect',
    name: 'Coin shower',
    price: 4000,
    description: 'Gold coins rain down from the top of the screen.',
  },
  {
    id: 'effect-confetti',
    type: 'effect',
    name: 'Pixel confetti',
    price: 2400,
    description: 'Square confetti in every palette colour.',
  },
  {
    id: 'effect-fireworks',
    type: 'effect',
    name: 'Level clear',
    price: 3200,
    description: 'Fireworks for a cleared level.',
  },
  {id: 'gl-title-1up', type: 'title', name: 'Extra Life', price: 400, description: 'Collected one more try.'},
  {id: 'gl-title-code', type: 'title', name: '↑↑↓↓←→←→BA', price: 4000, description: 'You know the code.'},
  {id: 'gl-title-alone', type: 'title', name: 'Dangerous to Go Alone', price: 2000, description: 'Take this title.'},
  {
    id: 'gl-title-cake',
    type: 'title',
    name: 'The Cake Is a Lie',
    price: 2000,
    description: 'Still waiting for dessert.',
  },
  {id: 'gl-name-pipe', type: 'name', name: 'Pipe green', price: 600, description: 'Fresh from the warp zone.'},
  {id: 'gl-name-ring', type: 'name', name: 'Lava glow', price: 2200, description: 'Molten red and orange, hot off the last level.'},
  {
    id: 'gl-banner-warp',
    type: 'banner',
    name: 'Platform world',
    price: 3700,
    description: 'Floating platforms, coins and a goal flag.',
  },
  {
    id: 'gl-banner-maze',
    type: 'banner',
    name: 'Labyrinth',
    price: 2500,
    description: 'Mossy walls, a key and a hidden gem.',
  },
  {
    id: 'gl-banner-blocks',
    type: 'banner',
    name: 'Pixel skyline',
    price: 3200,
    description: 'A blocky city with lit windows at night.',
  },
  {
    id: 'gl-effect-rings',
    type: 'effect',
    name: 'Ring scatter',
    price: 3200,
    description: 'Gold rings burst out of you.',
  },
  {id: 'gl-effect-1up', type: 'effect', name: '1-UP', price: 1800, description: 'A green 1-UP for every good guess.'},
  {
    id: 'gl-effect-lines',
    type: 'effect',
    name: 'Heart refill',
    price: 2000,
    description: 'Pixel hearts float up and refill your health.',
  },
  {id: 'gl-title-speedrun', type: 'title', name: 'Any% Runner', price: 500, description: 'Skips every cutscene.'},
  {id: 'gl-title-pause', type: 'title', name: 'No Pause Needed', price: 800, description: 'Plays straight through.'},
  {
    id: 'gl-title-boss',
    type: 'title',
    name: 'Final Boss',
    price: 3000,
    description: 'The last name on the leaderboard you want to meet.',
  },
  {id: 'gl-title-gg', type: 'title', name: 'GG', price: 1500, description: 'Good game, every game.'},
  {
    id: 'gl-title-highscore',
    type: 'title',
    name: 'New High Score',
    price: 5000,
    description: 'Three initials at the very top of the table.',
  },
  {id: 'gl-name-crt', type: 'name', name: 'CRT magenta', price: 1000, description: 'A scanline glow in hot pink.'},
  {
    id: 'gl-name-plasma',
    type: 'name',
    name: 'Plasma cyan',
    price: 2800,
    description: 'Cyan fading into electric blue.',
  },
  {
    id: 'gl-banner-arcade',
    type: 'banner',
    name: 'Arcade row',
    price: 2200,
    description: 'Three cabinets glowing in the dark.',
  },
  {
    id: 'gl-banner-dungeon',
    type: 'banner',
    name: 'Torch dungeon',
    price: 5000,
    description: 'Stone walls lit by two torches.',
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
  'gl-effect-rings': {
    motion: 'scatter',
    count: 24,
    glyphs: ['img:assets/cosmetics/p-ring.svg'],
    colors: ['#ffd23f', '#ffe680', '#e0a800'],
  },
  'gl-effect-1up': {motion: 'oneup', count: 12, glyphs: ['1UP'], colors: ['#5fe35f', '#9dff8a']},
  'gl-effect-lines': {
    motion: 'rise',
    count: 16,
    glyphs: ['img:assets/cosmetics/p-heart.svg'],
    colors: ['#ff3b5c', '#ffb3c1'],
  },
  'effect-sparkle': {motion: 'powerup', count: 22, glyphs: ['✦', '✧', '⋆'], colors: ['#fff6c9', '#ffe08a', '#ffffff']},
  'effect-sakura': {
    motion: 'coinrain',
    count: 30,
    glyphs: ['img:assets/cosmetics/p-coin.svg'],
    colors: ['#ffd84a', '#ffbf1f', '#fff1a6'],
  },
  'effect-confetti': {
    motion: 'pixelrain',
    count: 40,
    glyphs: ['■', '▪'],
    colors: ['#ff4f6d', '#ffd84a', '#4fe3ff', '#7dff6b', '#b18cff'],
  },
  'effect-fireworks': {
    motion: 'levelclear',
    text: 'LEVEL CLEAR!',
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
      // Give each heart its own lane, with a little variation in timing and drift.
      set('--ox', vw(5 + ((index + random(0.35, 0.65)) / count) * 90));
      set('--sway', vmin(random(0.7, 1.8)));
      set('--dur', ms(random(2350, 2800)));
      set('--delay', ms(random(0, 900)));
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
