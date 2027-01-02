// A retired frame is no longer sold. Players who own one keep it.
export const FRAMES = [
  {id: 'classic', name: 'Classic', description: 'The original AniLoop profile.', price: 0},
  {id: 'silver', name: 'Silver lining', description: 'A polished silver outline.', price: 1000},
  {id: 'orbit', name: 'Mauve orbit', description: 'Two rings, one endless loop.', price: 1200, retired: true},
  {id: 'starlit', name: 'Starlit loop', description: 'A deep indigo ring set with twinkling stars.', price: 3500},
  {id: 'fern', name: 'Night bloom', description: 'Sage corners for a quieter profile.', price: 1500},
  {id: 'ink', name: 'Ink panel', description: 'A sharp frame inspired by manga panels.', price: 1200, retired: true},
  {id: 'lunar', name: 'Lunar arc', description: 'A silver ring under a crescent moon, with the moon’s phases along its edge.', price: 3500},
  {id: 'sakura', name: 'Sakura drift', description: 'Petals that drift around your picture.', price: 2800},
  {id: 'neon', name: 'Neon pulse', description: 'A street sign in pink and cyan tubes that says “Loop”.', price: 6500},
  {id: 'ember', name: 'Ember crown', description: 'Flames that lick around you, under a golden crown.', price: 9500},
  {id: 'aurora', name: 'Aurora veil', description: 'Curtains of northern light drifting around your picture.', price: 6500, retired: true},
  {id: 'holo', name: 'Holo foil', description: 'Cut crystal foil with a shine that travels around.', price: 6500},
  {id: 'galaxy', name: 'Galaxy loop', description: 'Spiral arms, drifting stars and a planet with a ring.', price: 11000},
  {id: 'al-orbs', name: 'Seven orbs', description: 'Orange orbs with red stars. Collect them all.', price: 4200},
  {id: 'al-plate', name: 'Ninja headband', description: 'A polished metal plate on a blue band.', price: 8000},
  {id: 'al-straw', name: 'Straw hat', description: 'Woven straw with a red band. A promise to keep.', price: 5000},
  {id: 'al-eye', name: 'Crimson eye', description: 'A red ring with three turning marks.', price: 1900},
  {id: 'al-wall', name: 'Titan wall', description: 'Stone blocks that keep something outside.', price: 2300},
  {id: 'al-note', name: 'Black notebook', description: 'A black cover with a thin white edge.', price: 3500, retired: true},
];

const frames = new Set(FRAMES.map(({id}) => id));
const profilePicture = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const privatePicture = /^\/api\/account\/picture\?v=\d+$/;

export function avatarMarkup(name, url, esc, frame, {variant = 'player-avatar', initials, alt} = {}) {
  const ring = frames.has(frame) ? frame : 'classic';
  const fallback =
    initials ??
    Array.from(name || '?')
      .slice(0, variant === 'player-avatar' ? 1 : 2)
      .join('')
      .toUpperCase();
  const owned = variant.includes('appearance-avatar') || variant === 'avatar';
  const picture = profilePicture.test(url) || (owned && privatePicture.test(url));
  const content = picture
    ? `<img class="avatar-image${owned ? ' own-profile-picture' : ''}" src="${url}" alt="${esc(alt || '')}" decoding="async">`
    : esc(fallback);
  return `<span class="aniloop-avatar ${variant} frame-${ring}"${alt && picture ? '' : ' aria-hidden="true"'}>${content}</span>`;
}
