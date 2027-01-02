// The one shop catalogue: the page draws it and the server (cloud/engine.js) sells from it.
// Frames, banners and particles are drawings in assets/cosmetics/, named after the item id; name colours are in shop.css.
import {t} from '../shared/assets/i18n.js';

// Each row: id, name, price, description. A retired item is no longer sold; players who own one keep it.
const list = (type, rows) =>
  rows.map(([id, name, price, description, state]) => ({id, type, name, price, description, ...(state === 'retired' && {retired: true})}));
export const COSMETICS = [
  ...list('frame', [
    ['classic', 'Classic', 0, 'The original PokeLoop profile.'],
    ['pk-frame-leaf', 'Leaf wreath', 600, 'Fresh leaves and a few gold buds.', 'retired'],
    ['pk-frame-grass', 'Tall grass', 1900, 'Hide in the grass with some fireflies.'],
    ['pk-frame-berry', 'Berry garland', 3500, 'Ripe berries picked along the trail.'],
    ['pk-frame-water', 'Tide ring', 5000, 'Curling waves with white crests.'],
    ['pk-frame-flame', 'Flame ring', 4200, 'Warm, bright and a little wild.'],
    ['pk-frame-bolt', 'Storm bolt', 5000, 'Thunderclouds with a live current inside.'],
    ['pk-frame-frost', 'First frost', 4200, 'Ice shards and six snow crystals.'],
    ['pk-frame-crystal', 'Crystal cave', 6500, 'Crystals growing on every side.'],
    ['pk-frame-moon', 'Moonlit meadow', 8000, 'Glowing flowers under a golden crescent.'],
    ['pk-frame-dragon', 'Dragon scales', 11000, 'Shining scales, gold horns and a gem.'],
  ]),
  ...list('title', [
    ['title-rookie', 'New Trainer', 0, 'Fresh shoes and one very big bag.'],
    ['pk-title-grass', 'Bug Catcher', 500, 'Owns a net and is not afraid to use it.'],
    ['pk-title-berry', 'Berry Farmer', 600, 'Waters everything twice a day.'],
    ['pk-title-tracks', 'Max Repel', 800, 'Just passing through. Please.'],
    ['pk-title-caves', 'Lost in the Cave', 1000, 'Forgot to pack an escape rope.'],
    ['pk-title-types', 'It’s Super Effective!', 1200, 'Never brings fire to a water fight.'],
    ['pk-title-evolution', 'B Button Masher', 1600, 'Stop evolving. You are perfect.'],
    ['pk-title-storm', 'Critical Hit', 2000, 'Lightning does strike twice.'],
    ['pk-title-professor', 'Professor’s Pick', 2500, 'Chosen before you even said hello.'],
    ['pk-title-shiny', 'Shiny Hunter', 3000, 'Wait. Did that one just sparkle?'],
    ['pk-title-nuzlocke', 'Nuzlocke Survivor', 3500, 'Everyone on the team has a nickname.'],
    ['pk-title-odds', 'Full Odds', 4500, '1 in 8,192. No charm, no regrets.'],
    ['pk-title-elite', 'Elite Four', 5500, 'There is always room for a fifth.'],
    ['pk-title-notes', 'Dex Completer', 6500, 'Not one empty page left.'],
    ['pk-title-legend', 'Champion', 7500, 'The good music is already playing.'],
    ['title-legend', 'Loop Legend', 8000, 'Reserved for the truly dedicated.'],
  ]),
  ...list('name', [
    ['pk-name-fern', 'Fern green', 800, 'Fresh as the first day of spring.'],
    ['pk-name-tide', 'Tide blue', 800, 'Clear and calm.'],
    ['pk-name-ember', 'Ember orange', 1000, 'Still warm from the campfire.'],
    ['pk-name-petal', 'Petal pink', 1000, 'Soft pink from the flower field.'],
    ['pk-name-volt', 'Volt yellow', 1800, 'Bright yellow into deep gold.'],
    ['pk-name-amethyst', 'Amethyst', 1800, 'Violet with a pink heart.'],
    ['pk-name-frost', 'Frostbite', 2800, 'White snow into ice blue.'],
    ['pk-name-prism', 'Prism', 5500, 'Gold, mint and violet in one name.'],
  ]),
  ...list('banner', [
    ['pk-banner-grass', 'Evening grass', 3200, 'Tall grass in the last sunlight.'],
    ['pk-banner-meadow', 'Starry meadow', 3200, 'Flowers under a shooting star.'],
    ['pk-banner-shore', 'Quiet shore', 3200, 'A calm bay with two palms.'],
    ['pk-banner-volcano', 'Ember peak', 3700, 'Lava and sparks in the night.'],
    ['pk-banner-crystal', 'Deep cavern', 4600, 'A cave that makes its own light.'],
    ['pk-banner-aurora', 'Northern lights', 4200, 'Green and violet over the snow.'],
  ]),
  ...list('effect', [
    ['pk-effect-leaves', 'Falling leaves', 3600, 'Green, gold and red leaves tumble down.'],
    ['pk-effect-splash', 'Big splash', 4500, 'A fountain of drops from below.'],
    ['pk-effect-fireflies', 'Firefly night', 4000, 'Small lights rise and glow.'],
    ['pk-effect-storm', 'Lightning strike', 5500, 'Bolts land and throw sparks.'],
    ['pk-effect-meteors', 'Meteor shower', 5000, 'Shooting stars cross the screen.'],
    ['pk-effect-nova', 'Starburst', 3200, 'Two bursts of stars bloom on either side.'],
    ['pk-effect-embers', 'Ember rush', 2800, 'Golden sparks spiral up from below.'],
  ]),
];

/** The free colour themes: id, name, description. Their palettes are in themes.css. */
export const THEMES = [
  ['original', 'Original', 'The PokeLoop violet.'],
  ['grass', 'Grass', 'Deep in the tall grass.'],
  ['fire', 'Fire', 'Embers and warm lava.'],
  ['water', 'Water', 'A dive into the blue.'],
  ['electric', 'Electric', 'A flash in the dark.'],
  ['ice', 'Ice', 'Fresh snow at dawn.'],
  ['psychic', 'Psychic', 'Hot pink mind games.'],
  ['ghost', 'Ghost', 'Green wisps at night.'],
  ['dragon', 'Dragon', 'Indigo scales, old gold.'],
  ['fairy', 'Fairy', 'Soft petals and mint.'],
];

const items = new Map(COSMETICS.map((item) => [item.id, item]));
const cosmetic = (id, type) => (items.get(id)?.type === type ? items.get(id) : undefined);
const art = (name, cls) => `<img class="${cls}" src="assets/cosmetics/${name}.svg" alt="" decoding="async">`;

/** Username in its colour with the title below it, HTML-escaped. */
export function nameMarkup(username, look, esc) {
  const title = cosmetic(look.title, 'title');
  return `<span class="player-name ${cosmetic(look.nameStyle, 'name')?.id ?? ''}">${esc(username)}</span>
    ${title ? `<small class="player-title">${esc(t(title.name))}</small>` : ''}`;
}

// The small drawings that move around a frame: [drawing, left, top, width (% of the frame), seconds into its loop].
// Each frame's motion is in shop.css.
const FRAME_BITS = {
  'pk-frame-leaf': [['leaf', 42, 42, 16, 0], ['leaf-gold', 42, 42, 16, 4], ['leaf', 42, 42, 16, 8]],
  'pk-frame-grass': [['firefly', 6, 58, 24, 0], ['firefly', 70, 64, 26, 1.3], ['firefly', 38, 78, 22, 2.6], ['firefly', 74, 24, 20, 3.4]],
  'pk-frame-berry': [['blossom', 4, 10, 21, 0], ['blossom', 79, 22, 19, 1.7], ['blossom', 32, 84, 20, 3.4]],
  'pk-frame-water': [['drop', 2, 31, 12, 0], ['drop', 84, 48, 14, .9], ['drop', 16, 74, 10, 1.7]],
  'pk-frame-flame': [['ember', 1, 33, 14, 0], ['ember', 21, 8, 12, .7], ['ember', 59, 5, 14, 1.4], ['ember', 81, 26, 16, 2.1]],
  'pk-frame-bolt': [['bolt', -4, 16, 27, 0], ['bolt', 78, 44, 25, 1.1], ['bolt', 38, 80, 23, 2.2]],
  'pk-frame-frost': [['snow', -4, 6, 15, 0], ['snow', 14, -8, 12, 2.4], ['snow', 80, -4, 14, 1.2], ['snow', 94, 12, 13, 3.6]],
  'pk-frame-crystal': [['crystal', -5, 8, 19, 0], ['crystal', 86, 62, 17, 1.8], ['star', 40, -4, 22, 0.6], ['star', 76, 14, 18, 2]],
  'pk-frame-moon': [['star', 60, -2, 22, 0], ['star', 82, 26, 18, 1.2], ['star', 4, 66, 17, 2.1], ['meteor', 30, 4, 50, 0]],
  'pk-frame-dragon': [['gem', 32, -4, 36, 0], ['star', 43, 43, 14, 0], ['star', 43, 43, 14, 5]],
};
const bit = ([name, left, top, width, start]) =>
  `<img class="frame-bit is-${name}" style="left:${left}%;top:${top}%;width:${width}%;animation-delay:-${start}s" src="assets/cosmetics/pk-particle-${name}.svg" alt="" decoding="async">`;
/** The ring around an avatar. Only a moving frame gets its particles, long lists do without. */
export function frameMarkup(id, moving = true) {
  if (id === 'classic' || !cosmetic(id, 'frame')) return '';
  return `<span class="frame-art ${moving ? id : ''}">${art(id, 'frame-ring')}${moving ? FRAME_BITS[id].map(bit).join('') : ''}</span>`;
}
/** Scene behind a card; its parent needs the class banner-box. */
export const bannerClass = (look) => (cosmetic(look?.banner, 'banner') ? ' has-banner banner-box' : '');
export const bannerMarkup = (id) => (cosmetic(id, 'banner') ? art(id, 'banner-art') : '');

const random = (min, max) => min + Math.random() * (max - min);
const mix = (from, to, t) => from + (to - from) * t;
const TAU = Math.PI * 2;
/** Keyframes along a curve: at(t) gives x and y in pixels, rotation, scale and opacity for t from 0 to 1. */
const trace = (steps, at) => Array.from({length: steps + 1}, (_, i) => {
  const {x = 0, y = 0, turn = '', scale = 1, opacity = 1} = at(i / steps);
  return {opacity, transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) ${turn} scale(${scale.toFixed(3)})`};
});
/** 0 → 1 → 0, with its rise and fall as shares of the whole time. */
const fade = (t, rise, fall) => Math.max(0, Math.min(1, t / rise, (1 - t) / fall));
// particle(i, w, h) gives drawing, start point (% of the screen), width (px), timing (ms) and keyframes for a w × h screen.
// `near` runs from 0 (far away: small, slow, faint) to 1. Only transform and opacity move, so the browser never repaints the page.
// `card`: the effect's picture in the shop, as [drawing, left %, top %, width %, rotation].
const EFFECTS = {
  'pk-effect-nova': {
    count: 36,
    card: [['fx-glow-gold', 19, 0, 60, 0], ['star', 34, 15, 30, 0], ['fx-twinkle', 12, 6, 14, -15], ['star', 72, 48, 16, 15], ['fx-twinkle', 70, 2, 10, 0], ['star', 20, 66, 10, 0]],
    particle(i, w, h) {
      const right = i % 2, angle = Math.floor(i / 2) * TAU / 18;
      const radius = Math.min(w * .24, h * .33) * (i % 4 < 2 ? 1 : .62);
      return {
        name: i % 4 < 2 ? 'star' : 'fx-twinkle', x: right ? 77 : 23, y: right ? 38 : 49,
        centre: true, size: random(14, 34), delay: right * 230, duration: 1250,
        frames: trace(16, t => {
          const r = radius * (1 - (1 - t) ** 3);
          return {x: r * Math.cos(angle), y: r * Math.sin(angle) + 70 * t * t,
            turn: `rotate(${180 * t}deg)`, scale: 1 - .7 * t, opacity: fade(t, .08, .5)};
        }),
      };
    },
  },
  'pk-effect-embers': {
    count: 40,
    card: [['fx-glow-gold', 18, 13, 58, 0], ['ember', 36, 20, 24, 10], ['ember', 15, 48, 15, -20], ['ember', 64, 0, 14, 20], ['ember', 70, 60, 10, 0]],
    particle(i, w, h) {
      const phase = random(0, TAU), rise = random(.48, 1.06) * h;
      return {
        name: i % 4 ? 'ember' : 'fx-glow-gold', x: random(5, 95), y: 102, centre: true,
        size: i % 4 ? random(10, 28) : 52, delay: random(0, 620), duration: random(1400, 2100),
        frames: trace(20, t => ({
          x: Math.sin(phase + TAU * t) * Math.min(w * .1, 78), y: -rise * t,
          scale: 1 - .6 * t, opacity: fade(t, .12, .42), turn: `rotate(${30 * Math.cos(phase + TAU * t)}deg)`,
        })),
      };
    },
  },
  'pk-effect-leaves': {
    count: 50,
    card: [['fx-leaf-willow', 6, 14, 27, 24], ['fx-leaf-birch', 40, 34, 25, -28], ['fx-leaf-rust', 72, 10, 20, 38], ['fx-leaf-willow', 66, 66, 17, -20], ['fx-leaf-rust', 18, 70, 14, -44], ['fx-leaf-birch', 52, 4, 11, 30]],
    particle(i, w, h) {
      const near = (i % 8) / 7, swings = random(1.4, 2.4), sway = mix(18, 60, near), wind = random(.04, .16) * w;
      const start = random(0, TAU), spin = random(-80, 80), flip = random(180, 420), lean = random(0, 360);
      return {
        name: ['fx-leaf-willow', 'fx-leaf-birch', 'fx-leaf-willow', 'fx-leaf-rust', 'fx-leaf-birch'][i % 5],
        x: random(-10, 96), y: -7, size: mix(13, 38, near ** 1.4), delay: random(0, 1300), duration: mix(3500, 2500, near) + random(-200, 200),
        // A leaf slides sideways, slows down at the end of each swing and tips over there.
        frames: trace(18, (t) => {
          const phase = start + t * swings * TAU;
          return {
            x: wind * t + Math.sin(phase) * sway, y: h * 1.16 * t + Math.cos(phase * 2) * sway * .22,
            turn: `rotate(${(lean + spin * t + Math.cos(phase) * 32).toFixed(1)}deg) rotateX(${(flip * t).toFixed(1)}deg)`,
            opacity: mix(.5, 1, near) * fade(t, .04, .1),
          };
        }),
      };
    },
  },
  'pk-effect-splash': {
    count: 90,
    card: [['fx-mist', 18, 8, 64, 0], ['fx-ripple', 16, 80, 68, 0], ['fx-droplet', 47, 6, 6, 0], ['fx-droplet', 34, 18, 5, -28], ['fx-droplet', 61, 16, 5, 26], ['fx-droplet', 23, 42, 4, -152], ['fx-droplet', 73, 40, 4, 150], ['fx-droplet', 42, 40, 3.5, -10], ['fx-droplet', 55, 44, 3.5, 12]],
    particle(i, w, h) {
      if (i < 4) return {name: 'fx-ripple', x: 50, y: 95, size: Math.min(w * .8, 620), centre: true, delay: 120 + i * 420, duration: 1700,
        frames: trace(8, (t) => ({scale: mix(.08, 1, 1 - (1 - t) ** 2), opacity: .8 * fade(t, .1, .8)}))};
      if (i < 12) {
        const side = random(-.12, .12) * w, rise = random(.15, .5) * h;
        return {name: 'fx-mist', x: 50, y: 98, size: random(130, 300), centre: true, delay: random(0, 900), duration: random(1700, 2300),
          frames: trace(8, (t) => ({x: side * t, y: -rise * (1 - (1 - t) ** 2), scale: mix(.35, 1.25, t), opacity: .85 * fade(t, .25, .65)}))};
      }
      // Three jets one after the other. Each drop flies a real arc and points where it is going.
      const jet = i % 3, near = random(0, 1), top = random(.38, .9) * h * [1, .82, .66][jet], drift = random(-1, 1) * Math.min(w * .42, 440) * [.45, .75, 1][jet];
      return {
        name: 'fx-droplet', x: 50, y: 100, size: mix(4, 14, near ** 2), centre: true, delay: jet * 260 + random(0, 650), duration: random(1650, 2150),
        frames: trace(16, (t) => {
          const up = 4 * t * (1 - t), vy = -4 * top * (1 - 2 * t);
          return {x: drift * t, y: -top * up, turn: `rotate(${(Math.atan2(-drift, vy) * 360 / TAU).toFixed(1)}deg)`, scale: mix(.7, 1, up), opacity: mix(.6, 1, near) * fade(t, .06, .12)};
        }),
      };
    },
  },
  'pk-effect-fireflies': {
    count: 46,
    card: [['fx-glow-gold', 10, 26, 30, 0], ['fx-glow-green', 44, 2, 22, 0], ['fx-glow-gold', 60, 38, 36, 0], ['fx-glow-green', 32, 58, 17, 0], ['fx-glow-gold', 80, 6, 13, 0], ['fx-glow-gold', 2, 72, 12, 0]],
    particle(i, w, h) {
      const near = (i % 9) / 8, reach = mix(14, 60, near), rise = random(.12, .42) * h, a = random(0, TAU), b = random(0, TAU), side = random(-40, 40);
      const blinks = random(1.5, 2.6), blink = random(0, TAU);
      return {
        name: i % 3 ? 'fx-glow-gold' : 'fx-glow-green', x: random(0, 100), y: random(35, 104), size: mix(18, 66, near ** 1.6), centre: true,
        delay: random(0, 1100), duration: random(3000, 3800),
        // They wander in loose loops and glow up and down instead of just rising.
        frames: trace(24, (t) => ({
          x: side * t + (Math.sin(a + t * 5.2) - Math.sin(a)) * reach, y: -rise * t + (Math.sin(b + t * 7.4) - Math.sin(b)) * reach * .6,
          opacity: fade(t, .16, .22) * mix(.18, 1, (.5 + .5 * Math.sin(blink + t * blinks * TAU)) ** 1.5),
        })),
      };
    },
  },
  'pk-effect-storm': {
    count: 5 * 13,
    card: [['fx-flash', 14, 26, 46, 0], ['fx-flash', 60, 34, 30, 0], ['fx-lightning-a', 24, -6, 27, 0], ['fx-lightning-b', 62, 0, 19, 0], ['fx-spark', 14, 84, 9, 205], ['fx-spark', 46, 82, 10, -28], ['fx-spark', 52, 62, 7, -50]],
    particle(i, w, h) {
      // Five strikes: one stroke of lightning, a flare where it lands and eleven sparks.
      const strike = Math.floor(i / 13), part = i % 13, near = [.75, .35, 1, .5, .85][strike];
      const x = [24, 70, 47, 88, 10][strike], length = mix(.42, .8, near) * h, land = length / h * 100, delay = [0, 420, 900, 1330, 1720][strike];
      if (!part) return {
        name: strike % 2 ? 'fx-lightning-b' : 'fx-lightning-a', x, y: 0, size: length * .39, origin: '50% 0', centre: 'x', delay, duration: 780,
        frames: [
          {opacity: 0, transform: 'scaleY(.25)', easing: 'ease-in'},
          {opacity: 1, transform: 'none', offset: .09},
          {opacity: .35, transform: 'none', offset: .2},
          {opacity: 1, transform: 'none', offset: .3, easing: 'ease-out'},
          {opacity: 0, transform: 'none'},
        ],
      };
      if (part === 1) return {name: 'fx-flash', x, y: land, size: mix(120, 300, near), centre: true, delay: delay + 60, duration: 760,
        frames: [{opacity: 0, transform: 'scale(.3)', easing: 'ease-out'}, {opacity: .9, transform: 'scale(1)', offset: .15, easing: 'ease-out'}, {opacity: 0, transform: 'scale(1.25)'}]};
      const angle = random(-Math.PI * .95, -Math.PI * .05), reach = random(40, 170) * mix(.6, 1, near), fall = random(50, 130);
      return {
        name: 'fx-spark', x, y: land, size: random(9, 26) * mix(.7, 1, near), centre: true, delay: delay + 75 + random(0, 50), duration: random(620, 1050),
        frames: trace(10, (t) => {
          const out = 1 - (1 - t) ** 2.4, vx = Math.cos(angle) * reach * 2.4 * (1 - t) ** 1.4, vy = Math.sin(angle) * reach * 2.4 * (1 - t) ** 1.4 + 2 * fall * t;
          return {x: Math.cos(angle) * reach * out, y: Math.sin(angle) * reach * out + fall * t * t, turn: `rotate(${(Math.atan2(vy, vx) * 360 / TAU).toFixed(1)}deg)`, scale: mix(1, .45, t), opacity: fade(t, .05, .55)};
        }),
      };
    },
  },
  'pk-effect-meteors': {
    count: 48,
    card: [['fx-comet', 2, 24, 62, 24], ['fx-comet', 44, 12, 40, 24], ['fx-comet', 40, 66, 34, 24], ['fx-twinkle', 78, 58, 13, 0], ['fx-twinkle', 8, 70, 9, 0], ['fx-twinkle', 46, 2, 8, 0], ['fx-twinkle', 88, 2, 6, 0]],
    particle(i, w, h) {
      if (i % 8 > 2) {
        const size = random(5, 20), turn = random(-25, 25);
        return {name: 'fx-twinkle', x: random(1, 99), y: random(2, 92), size, centre: true, delay: random(0, 2300), duration: random(900, 1700),
          frames: trace(8, (t) => ({turn: `rotate(${(turn * t).toFixed(1)}deg)`, scale: mix(.3, 1, Math.sin(Math.PI * t)), opacity: Math.sin(Math.PI * t) * mix(.55, 1, size / 20)}))};
      }
      // All meteors fall in the same direction; near ones are longer, brighter and faster.
      const near = random(0, 1) ** 1.3, way = mix(.55, 1.15, near) * Math.max(w, 640), slope = 'rotate(24deg)', order = Math.floor(i / 8) * 3 + i % 8;
      return {
        name: 'fx-comet', x: w < h ? random(-75, 35) : random(-30, 72), y: random(-12, w < h ? 72 : 48), size: mix(110, 420, near) * (w < h ? .7 : 1), delay: order * 150 + random(0, 140), duration: mix(1500, 950, near),
        frames: Array.from({length: 11}, (_, k) => ({opacity: mix(.5, 1, near) * fade(k / 10, .2, .4), transform: `${slope} translateX(${(way * (k / 10) ** 1.25).toFixed(1)}px)`})),
      };
    },
  },
};
const particleArt = (name) => art('pk-particle-' + name, '');
/** A small still scene of the effect, as its picture in the shop. */
export function effectMarkup(id) {
  const piece = ([name, left, top, width, turn]) => particleArt(name).replace('<img', `<img style="left:${left}%;top:${top}%;width:${width}%;rotate:${turn}deg"`);
  return `<span class="effect-art">${EFFECTS[id].card.map(piece).join('')}</span>`;
}
/** Plays a celebration once and cleans up after itself. Reduced motion turns it off. */
export function celebrate(id) {
  const effect = EFFECTS[id];
  if (!effect || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // The page has just changed as well. Start a frame later, so that one frame doesn't do both jobs.
  requestAnimationFrame(() => requestAnimationFrame(() => play(effect)));
}
async function play(effect) {
  document.querySelector('.pk-celebration')?.remove();
  const layer = document.createElement('div');
  layer.className = 'pk-celebration';
  layer.ariaHidden = 'true';
  const particles = Array.from({length: effect.count}, (_, i) => effect.particle(i, innerWidth, innerHeight));
  layer.innerHTML = particles.map(({name}) => particleArt(name)).join('');
  particles.forEach(({x, y, size, centre, origin = ''}, i) => {
    Object.assign(layer.children[i].style, {left: x + '%', top: y + '%', width: size.toFixed(1) + 'px', transformOrigin: origin, translate: centre ? (centre === 'x' ? '-50%' : '-50% -50%') : ''});
  });
  document.body.append(layer);
  // Decoded first: a drawing that arrives during the flight would be seen late.
  await Promise.allSettled(Array.from(layer.children, (img) => img.decode()));
  if (!layer.isConnected) return;
  // A few at a time: starting all of them in one frame holds up a slow phone.
  const running = [];
  for (const [i, {delay, duration, frames}] of particles.entries()) {
    if (i && i % 12 === 0) await new Promise(requestAnimationFrame);
    running.push(layer.children[i].animate(frames, {delay, duration}).finished);
  }
  Promise.allSettled(running).then(() => layer.remove());
}
