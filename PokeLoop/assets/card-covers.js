// The same IGDB covers that GameLoop uses, in double size for the wide cards.
const cover = (id) => `https://images.igdb.com/igdb/image/upload/t_cover_big_2x/${id}.jpg`;
export const cardCovers = {
  entry: cover('co5pi4'), // Red
  character: cover('co9gmb'), // GO
  silhouette: cover('co1z1x'), // Black
  zoom: cover('co4qiz'), // Snap
  dexle: cover('co5pia'), // Gold
  evolution: cover('co1zhq'), // Ruby
  types: cover('co1zht'), // Diamond
  clues: cover('co3d03'), // Legends: Arceus
  stats: cover('co1yyd'), // Stadium
  matchups: cover('co2tpe'), // Colosseum
  debut: cover('co1zk2'), // Sword
  scramble: cover('co1z8y'), // X
  sort: cover('co3co7'), // Sun
  higherlower: cover('co4w07'), // Stadium 2
  connections: cover('co2ojr'), // Trading Card Game
  oddone: cover('co1z8e'), // White 2
  bonus: cover('co5sfa'), // Violet
};
