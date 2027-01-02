export const FRAMES = [
  {id: 'classic', type: 'frame', name: 'Classic', description: 'The original GeoLoop profile.', price: 0},
  {id: 'geo-rope', type: 'frame', name: 'Sailor’s rope', description: 'Gulls circle while the anchor swings in the waves.', price: 1500},
  {id: 'geo-degrees', type: 'frame', name: 'Map border', description: 'Degree marks from an old map, with pins dropping in.', price: 2800},
  {id: 'geo-airmail', type: 'frame', name: 'Airmail', description: 'Red and blue stripes, freshly stamped again and again.', price: 3500},
  {id: 'geo-peaks', type: 'frame', name: 'Mountain range', description: 'Clouds and snow drift past the summits at sunrise.', price: 3500},
  {id: 'geo-jungle', type: 'frame', name: 'Rainforest', description: 'Bright flowers, and leaves that never stop falling.', price: 4200},
  {id: 'geo-compass', type: 'frame', name: 'Compass rose', description: 'The needle swings and always finds north.', price: 5000},
  {id: 'geo-flight', type: 'frame', name: 'Round trip', description: 'Two paper planes fly from day into night.', price: 5000},
  {id: 'geo-porthole', type: 'frame', name: 'Porthole', description: 'A riveted brass window with the sea rolling by.', price: 3500},
  {id: 'geo-aurora', type: 'frame', name: 'Polar lights', description: 'Curtains of light above snowy hills and pines.', price: 6500},
  {id: 'geo-meridian', type: 'frame', name: 'Golden globe', description: 'Golden continents turn below a sun and a moon.', price: 11000},
];

const frames = new Set(FRAMES.map(({id}) => id));
// Shown once, a frame moves: shop.css gives each of these three parts a drawing and a motion. Long lists get the ring only.
const PARTS = '<span class="frame-parts"><i></i><i></i><i></i></span>';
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
  const moves = ring !== 'classic' && variant !== 'player-avatar' && !variant.includes('in-list');
  const picture = profilePicture.test(url) || (owned && privatePicture.test(url));
  const content = picture
    ? `<img class="avatar-image${owned ? ' own-profile-picture' : ''}" src="${url}" alt="${esc(alt || '')}" decoding="async">`
    : esc(fallback);
  return `<span class="geoloop-avatar ${variant} frame-${ring}${moves ? ' is-moving' : ''}"${alt && picture ? '' : ' aria-hidden="true"'}>${content}${moves ? PARTS : ''}</span>`;
}
