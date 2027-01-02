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
  {id: 'title-rookie', type: 'title', name: 'Saturday Morning', price: 0, description: 'Cereal, pyjamas and cartoons.'},
  {
    id: 'title-sleuth',
    type: 'title',
    name: 'Scene Stealer',
    price: 400,
    description: 'Knows a show from one frame.',
  },
  {id: 'title-oracle', type: 'title', name: 'Poster Pro', price: 400, description: 'Spots a show without its title.'},
  {
    id: 'title-otaku',
    type: 'title',
    name: 'Certified Toonie',
    price: 800,
    description: 'The rewatch list speaks for itself.',
  },
  {
    id: 'title-sensei',
    type: 'title',
    name: 'Animation Buff',
    price: 1500,
    description: 'Teaches the rest of the party.',
  },
  {
    id: 'title-legend',
    type: 'title',
    name: 'Loop Legend',
    price: 7500,
    description: 'Reserved for the truly dedicated.',
  },
  {id: 'name-sakura', type: 'name', name: 'Bubblegum pink', price: 600, description: 'Sweet, bright and stretchy.'},
  {id: 'name-ice', type: 'name', name: 'Cool blue', price: 600, description: 'Cool, crisp and calm.'},
  {id: 'name-gold', type: 'name', name: 'Golden ticket', price: 2200, description: 'A warm metallic gradient.'},
  {id: 'name-sunset', type: 'name', name: 'Cartoon sunset', price: 2800, description: 'Orange fading into violet.'},
  {
    id: 'name-aurora',
    type: 'name',
    name: 'Rainbow shimmer',
    price: 5500,
    description: 'An animated rainbow gradient.',
  },
  {
    id: 'banner-dusk',
    type: 'banner',
    name: 'Evening credits',
    price: 2500,
    description: 'The original ToonLoop evening sky.',
  },
  {id: 'banner-sakura', type: 'banner', name: 'Polka dots', price: 1000, description: 'Big dots on a warm backdrop.'},
  {
    id: 'banner-manga',
    type: 'banner',
    name: 'Comic burst',
    price: 2800,
    description: 'Sunburst rays and halftone dots.',
  },
  {id: 'banner-city', type: 'banner', name: 'Cartoon city', price: 3700, description: 'A cartoon skyline after dark.'},
  {id: 'banner-stars', type: 'banner', name: 'Space toon', price: 2800, description: 'Deep space with drifting stars.'},
  {id: 'effect-sparkle', type: 'effect', name: 'Twinkle', price: 2000, description: 'Cartoon stars pop in all over the screen.'},
  {
    id: 'effect-sakura',
    type: 'effect',
    name: 'Comic pow',
    price: 3600,
    description: 'POW! BAM! ZAP! for every good guess.',
  },
  {id: 'effect-confetti', type: 'effect', name: 'Confetti', price: 2400, description: 'Colourful confetti rains down.'},
  {
    id: 'effect-fireworks',
    type: 'effect',
    name: 'Grand finale',
    price: 1500,
    description: 'Two fireworks lead into a triple starburst.',
  },
  {id: 'tl-title-ready', type: 'title', name: 'I’m Ready!', price: 1500, description: 'Every single morning.'},
  {id: 'tl-title-math', type: 'title', name: 'Mathematical!', price: 800, description: 'Algebraic, even.'},
  {
    id: 'tl-title-shorts',
    type: 'title',
    name: 'Eat My Shorts',
    price: 1500,
    description: 'Said with a slingshot in hand.',
  },
  {
    id: 'tl-title-bear',
    type: 'title',
    name: 'Smarter Than the Average',
    price: 2000,
    description: 'Picnic baskets beware.',
  },
  {id: 'tl-name-slime', type: 'name', name: 'Slime green', price: 800, description: 'Fresh from the bucket.'},
  {
    id: 'tl-name-frosting',
    type: 'name',
    name: 'Grape frosting',
    price: 1800,
    description: 'Sweet grape purple with a sugary shine.',
  },
  {
    id: 'tl-banner-sky',
    type: 'banner',
    name: 'Opening sky',
    price: 1600,
    description: 'Blue sky and fluffy clouds before the couch.',
  },
  {
    id: 'tl-banner-lagoon',
    type: 'banner',
    name: 'Sunny lagoon',
    price: 2800,
    description: 'Sun, gulls and a palm over a bright lagoon.',
  },
  {
    id: 'tl-banner-portal',
    type: 'banner',
    name: 'Portal green',
    price: 1900,
    description: 'A green portal opening in the dark.',
  },
  {
    id: 'tl-effect-bubbles',
    type: 'effect',
    name: 'Bubble blower',
    price: 3200,
    description: 'Bubbles of every size rise and wobble up from the bottom, then pop.',
  },
  {
    id: 'tl-effect-donuts',
    type: 'effect',
    name: 'Donut drop',
    price: 3200,
    description: 'A pink donut drops in and gets nibbled away.',
  },
  {
    id: 'tl-effect-portal',
    type: 'effect',
    name: 'Portal zap',
    price: 2800,
    description: 'A green burst from another dimension.',
  },
  {
    id: 'tl-title-cowabunga',
    type: 'title',
    name: 'Cowabunga!',
    price: 2000,
    description: 'Said while landing a perfect round.',
  },
  {id: 'tl-title-zoinks', type: 'title', name: 'Zoinks!', price: 800, description: 'Unmasks every mystery cartoon.'},
  {
    id: 'tl-title-binge',
    type: 'title',
    name: 'Saturday Binger',
    price: 800,
    description: 'Up before the first cartoon starts.',
  },
  {
    id: 'tl-title-folks',
    type: 'title',
    name: 'That’s a Wrap!',
    price: 2000,
    description: 'The last word in every round.',
  },
  {
    id: 'tl-name-cel',
    type: 'name',
    name: 'Cel orange',
    price: 800,
    description: 'Bright orange with a crisp ink line.',
  },
  {id: 'tl-name-toxic', type: 'name', name: 'Toxic glow', price: 3500, description: 'Radioactive green that hums.'},
  {
    id: 'tl-banner-cereal',
    type: 'banner',
    name: 'Cereal morning',
    price: 3700,
    description: 'A full bowl in front of the TV.',
  },
  {
    id: 'tl-banner-studio',
    type: 'banner',
    name: 'Animation desk',
    price: 1900,
    description: 'A sketch on the light table.',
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
  'tl-effect-bubbles': {
    motion: 'bubbles',
    count: 48,
    life: 4600,
    glyphs: ['img:assets/cosmetics/p-bubble.svg'],
    colors: ['#bdeeff', '#7fdcff', '#ffffff'],
  },
  'tl-effect-donuts': {
    motion: 'donut',
    count: 0,
    life: 3700,
  },
  'tl-effect-portal': {motion: 'portal', count: 32, glyphs: ['✺', '✹', '✦'], colors: ['#7dff3b', '#e8ffb0', '#2fd14a']},
  'effect-sparkle': {
    motion: 'toontwinkle',
    count: 26,
    life: 3800,
    glyphs: ['img:assets/cosmetics/p-star.svg'],
    colors: ['#ffe14d', '#ffffff'],
  },
  'effect-sakura': {
    motion: 'pop',
    count: 14,
    glyphs: ['POW!', 'BAM!', 'ZAP!', 'BOING!'],
    colors: ['#ffe14d', '#ff5a3c', '#4fd1ff', '#ff7ad1'],
  },
  'effect-confetti': {
    motion: 'toonfall',
    count: 40,
    glyphs: ['▮', '▬', '●'],
    colors: ['#ff6b8b', '#ffd166', '#6be3ff', '#9b8cff', '#7dffb0'],
  },
  'effect-fireworks': {
    motion: 'rockets',
    count: 100,
    life: 4100,
    glyphs: ['?', '?', '?', '?'],
    colors: ['#ff65b5', '#55deff', '#ae8aff', '#69ffcc', '#ffca45'],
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
      const ray = Math.floor(index / bursts.length);
      const angle = (ray * 2 * Math.PI) / (count / bursts.length) + burst.phase;
      const radius = burst.radius * (ray % 2 ? 0.55 : 1);
      set('--tx', vmin(Math.cos(angle) * radius));
      set('--ty', vmin(Math.sin(angle) * radius));
      set('--size', ray % 2 ? '0.85rem' : '1.25rem');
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
      // Mostly small bubbles with a few larger ones. Each sways as it rises, then pops.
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
  }
}
function dropDonut(layer) {
  const donut = document.createElement('canvas');
  donut.width = donut.height = 960;
  const ctx = donut.getContext('2d');
  ctx.setTransform(30, 0, 0, 30, 480, 480);
  const tray = document.createElement('div');
  tray.className = 'donut-tray';
  tray.append(donut);
  layer.append(tray);

  const pastry = new Image();
  const bites = Math.random() < 0.5 ? 3 : 4;
  const turn = 2 * Math.PI;
  const start = random(0, turn);
  const step = turn / bites;

  // Draw five rounded tooth impressions across the thickness of the ring.
  function teeth(angle, from, direction) {
    ctx.save();
    ctx.rotate(angle);
    for (let i = 0; i < 5; i++) {
      const r = from + direction * i * 2.2;
      ctx.quadraticCurveTo(r + direction * 1.1, direction * 1.9, r + direction * 2.2, 0);
    }
    ctx.restore();
  }

  function draw(eaten) {
    ctx.clearRect(-16, -16, 32, 32);
    if (eaten >= bites) return;
    ctx.save();
    if (eaten) {
      const edge = start + step * eaten;
      ctx.beginPath();
      ctx.moveTo(4.5 * Math.cos(edge), 4.5 * Math.sin(edge));
      teeth(edge, 4.5, 1);
      ctx.arc(0, 0, 15.5, edge, start + turn);
      teeth(start, 15.5, -1);
      ctx.arc(0, 0, 4.5, start + turn, edge, true);
      ctx.closePath();
      ctx.clip();
      ctx.beginPath();
      for (const [angle, side] of [[edge, 1], [start, -1]]) {
        const radius = side === 1 ? 4.5 : 15.5;
        ctx.moveTo(radius * Math.cos(angle), radius * Math.sin(angle));
        teeth(angle, radius, side);
      }
    }
    ctx.drawImage(pastry, -16, -16, 32, 32);
    if (eaten) {
      // Keep the exposed crumb inside the pastry and leave the centre open.
      ctx.globalCompositeOperation = 'source-atop';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#ffe0a6';
      ctx.lineWidth = 2.1;
      ctx.stroke();
      ctx.strokeStyle = '#fffdf5';
      ctx.lineWidth = 1.65;
      ctx.stroke();
    }
    ctx.restore();
  }

  pastry.onload = () => {
    if (!layer.isConnected) return;
    draw(0);
    let delay = 750;
    for (let i = 1; i <= bites; i++) {
      setTimeout(() => {
        if (!layer.isConnected) return;
        // Every bite removes a whole piece in one frame, including the last.
        draw(i);
        const angle = start + step * (i - 0.5);
        const x = 50 + 31 * Math.cos(angle);
        const y = 50 + 31 * Math.sin(angle);
        for (let j = 0; j < 9; j++) {
          const crumb = document.createElement('i');
          const direction = j * turn / 9;
          const size = random(0.012, 0.029);
          const color = ['#fff8df', '#e7aa5b', '#ff79b8'][j % 3];
          crumb.style.cssText = `position:absolute;left:${x}%;top:${y}%;width:${size}em;height:${size}em;background:${color};border-radius:40%`;
          tray.append(crumb);
          const dx = Math.cos(direction) * random(0.12, 0.27);
          const dy = Math.sin(direction) * 0.16;
          crumb.animate([
            {transform: 'translate(0,0)'},
            {transform: `translate(${dx * 0.7}em, ${dy - 0.05}em) rotate(90deg)`, offset: 0.45},
            {transform: `translate(${dx}em, ${dy + 0.18}em) rotate(210deg) scale(0)`},
          ], 340).onfinish = () => crumb.remove();
        }
        if (i === bites) return;
        donut.animate([{scale: '0.92'}, {scale: '1.04'}, {scale: '1'}], 210);
      }, delay);
      delay += i === bites - 1 ? 900 : random(520, 620);
    }
  };
  pastry.src = 'assets/cosmetics/p-donut.svg';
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
  if (motion === 'rockets')
    for (const burst of bursts)
      add('rocket', {'--ox': vw(burst.x), '--oy': vh(burst.y), '--delay': ms(burst.delay), color: burst.color});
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
      ? [
          [31, 32, 0, 17],
          [69, 29, 540, 18],
          [20, 43, 1330, 16],
          [80, 43, 1330, 16],
          [50, 26, 1500, 23],
        ].map(([x, y, delay, radius], i) => ({x, y, delay, radius, phase: random(0, Math.PI), color: spec.colors[i]}))
      : [{x: 50, y: 45, delay: 0}];
  if (motion === 'donut') dropDonut(layer);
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
    p.style.color = motion === 'rockets' && i >= 50 && i % 2 ? '#fff5c3' : spec.colors[i % spec.colors.length];
    layer.append(p);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), spec.life || 3800);
}
