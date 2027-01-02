import packs from './themed-packs.json' with {type: 'json'};

export {packs};
export const HARDCORE = {id: 'hardcore', name: 'Hardcore', description: 'Five hard countries against the clock.', ranked: true};
export const challengeMode = id => id === HARDCORE.id ? HARDCORE : packs.find(pack => pack.id === id);
export const themedEntries = (entries, {continents, areaMax = Infinity} = {}) =>
  entries.filter(e => (!continents || continents.includes(e.continent)) && e.stats.areaKm2 < areaMax);
