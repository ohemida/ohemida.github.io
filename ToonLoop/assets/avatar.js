// A retired frame is no longer sold. Players who own one keep it.
export const FRAMES = [
  {id: 'classic', name: 'Classic', description: 'The original ToonLoop profile.', price: 0},
  {id: 'silver', name: 'Silver screen', description: 'A polished outline, ready for the premiere.', price: 1200},
  {id: 'orbit', name: 'Rubber hose', description: 'Two bouncy rings, one endless loop.', price: 1200, retired: true},
  {id: 'starlit', name: 'Seeing stars', description: 'Stars circling your head after a bonk.', price: 2500, retired: true},
  {id: 'fern', name: 'Treehouse', description: 'Leafy corners from the backyard.', price: 2300},
  {id: 'ink', name: 'Ink outline', description: 'A bold black outline, straight from the cel.', price: 1200, retired: true},
  {id: 'lunar', name: 'Night shift', description: 'A crescent for late-night cartoons.', price: 1500},
  {id: 'sakura', name: 'Bubble pop', description: 'Bubbles floating around your picture.', price: 1900},
  {id: 'neon', name: 'Neon toon', description: 'A glowing studio sign that says “TOON”.', price: 5000},
  {id: 'ember', name: 'Villain crown', description: 'Purple and green flames under a crafty crown.', price: 5000},
  {id: 'aurora', name: 'Rainbow wash', description: 'Colours that wash across like a title card.', price: 2800},
  {id: 'holo', name: 'Collector’s cel', description: 'A turning strip of film in bright colours, with a gold first-edition star.', price: 8000},
  {id: 'galaxy', name: 'Space toon', description: 'A starry ring with a planet, a moon and a rocket flying laps.', price: 6500},
  {id: 'tl-donut', name: 'Pink-glazed donut', description: 'Pink frosting with sprinkles. Mmm.', price: 4200},
  {id: 'tl-portal', name: 'Portal swirl', description: 'A violet portal swirling around your picture.', price: 2800},
  {id: 'tl-sponge', name: 'Coral reef', description: 'Coral, a seashell and a few bubbles.', price: 1500},
  {id: 'tl-rings', name: 'Curtain call', description: 'Red curtains and a gold star for your final bow.', price: 5000},
  {id: 'tl-slime', name: 'Slime drip', description: 'Green slime, dripping straight down.', price: 2300},
  {id: 'tl-triangle', name: 'Mystery triangle', description: 'A one-eyed triangle keeps watch.', price: 2800},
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
  return `<span class="toonloop-avatar ${variant} frame-${ring}"${alt && picture ? '' : ' aria-hidden="true"'}>${content}</span>`;
}
