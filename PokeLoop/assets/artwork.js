/** Width and height of every picture in PokéAPI's collection. */
export const WIDTH = 475;
/** A Pokémon picture from that collection, made smaller by the image service wsrv.nl. */
export const artwork = (id, size) => 'https://wsrv.nl/?' + new URLSearchParams({
  url: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`, ...size, output: 'webp'});
