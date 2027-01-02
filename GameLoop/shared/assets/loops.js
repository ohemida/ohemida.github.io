// Every Loop, in the order of the start page. The Loop menu, the "More Loops" page and the start page all read this list.
// A new Loop only has to be added here.
export const LOOPS = [
  {
    id: 'aniloop', name: 'AniLoop', url: 'https://dailyloops.net/AniLoop/', accent: '#ff3b4e',
    tagline: 'Guess the anime',
    description: 'Scenes, characters, openings and endings, Anidle and Zoom from more than 1,700 shows.',
    modes: ['Daily quiz', 'Infinity', 'Anidle', 'Ranked Duels'],
  },
  {
    id: 'gameloop', name: 'GameLoop', url: 'https://dailyloops.net/GameLoop/', accent: '#39d0ff',
    tagline: 'Guess the game',
    description: 'Screenshots, characters, silhouettes, covers and Gamedle from decades of video games.',
    modes: ['Daily quiz', 'Infinity', 'Gamedle', 'Ranked Duels'],
  },
  {
    id: 'toonloop', name: 'ToonLoop', url: 'https://dailyloops.net/ToonLoop/', accent: '#ffa23a',
    tagline: 'Guess the cartoon',
    description: 'Scenes, characters, silhouettes, posters and Toondle from classic and modern cartoons.',
    modes: ['Daily quiz', 'Infinity', 'Toondle', 'Ranked Duels'],
  },
  {
    id: 'geoloop', name: 'GeoLoop', url: 'https://dailyloops.net/GeoLoop/', accent: '#49e5ac',
    tagline: 'Guess the country',
    description: 'Flags, capitals, country outlines and Geodle with 195 countries.',
    modes: ['Daily quiz', 'Infinity', 'Geodle', 'Ranked Duels'],
  },
  {
    id: 'pokeloop', name: 'PokeLoop', url: 'https://dailyloops.net/PokeLoop/', accent: '#b493ff',
    tagline: 'Guess the Pokémon',
    description: 'Clues, stats, types, evolutions and Dexle with 1,025 Pokémon. Unofficial fan project.',
    modes: ['Daily quiz', 'Infinity', 'Dexle', 'Ranked Duels'],
  },
];
