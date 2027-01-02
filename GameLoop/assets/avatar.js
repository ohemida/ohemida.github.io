// A retired frame is no longer sold. Players who own one keep it.
export const FRAMES = [
  {id: 'classic', name: 'Classic', description: 'The original GameLoop profile.', price: 0},
  {id: 'silver', name: 'Silver cartridge', description: 'A polished outline, fresh out of the box.', price: 600, retired: true},
  {id: 'orbit', name: 'Respawn ring', description: 'Two rings, one more life.', price: 1200, retired: true},
  {id: 'starlit', name: 'Power star', description: 'A constellation of power-ups around your alias.', price: 2300},
  {id: 'fern', name: 'Forest level', description: 'Leafy corners from the first world map.', price: 800, retired: true},
  {id: 'ink', name: 'Pixel border', description: 'A chunky 8-bit frame, pixel by pixel.', price: 1000},
  {id: 'lunar', name: 'Night stage', description: 'A crescent over the final level.', price: 800},
  {id: 'sakura', name: 'Heart container', description: 'One more heart for your profile.', price: 800},
  {id: 'neon', name: 'Arcade neon', description: 'Cabinet tubes in pink and cyan. Press play.', price: 5000},
  {id: 'ember', name: 'Boss crown', description: 'A ring of pixel fire under the final boss’s crown.', price: 6500},
  {id: 'aurora', name: 'Shader glow', description: 'Colours that cycle like a fancy shader.', price: 4000, retired: true},
  {id: 'holo', name: 'Rare foil', description: 'Rainbow foil in a gold setting, with gems and three stars.', price: 11000},
  {id: 'galaxy', name: 'Warp zone', description: 'Light-speed streaks and a pixel ship flying laps.', price: 6500},
  {id: 'gl-pipe', name: 'Warp gate', description: 'A glowing teleporter pad. Where does it lead?', price: 3500},
  {id: 'gl-ring', name: 'Ring rush', description: 'A spinning gold ring for speed collectors.', price: 1500},
  {id: 'gl-ball', name: 'Gamepad', description: 'A controller ring with a D-pad, four face buttons and a glowing home light.', price: 3500},
  {id: 'gl-chomp', name: 'Pixel snake', description: 'A pixel snake chasing an apple around your picture.', price: 2800},
  {id: 'gl-blocky', name: 'Blocky green', description: 'Pixel grass, block by block.', price: 2300},
  {id: 'gl-triangles', name: 'Golden crest', description: 'A winged gem crowns a gold ring.', price: 4200},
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
  return `<span class="gameloop-avatar ${variant} frame-${ring}"${alt && picture ? '' : ' aria-hidden="true"'}>${content}</span>`;
}
