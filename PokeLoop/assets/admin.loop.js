// What is different on PokeLoop's admin page, for shared/assets/admin.js. Reports only, no profile picture review.
import {moderation} from '../shared/assets/admin.moderation.js';
import {ALL_CATEGORIES, MORE_CATEGORIES} from '../core.js';
import {avatarMarkup} from './avatar.js';
import {createCloudRuntime} from '../shared/assets/cloud-runtime.js';
import {THEMES, nameMarkup} from './cosmetics.js';
import {initDesign} from '../shared/assets/design-next.js';

const today = (page) => ({stats: () => [['Finished today’s Daily', page.data.loops?.loops?.find((l) => l.loop === 'pokeloop')?.dailiesToday]]});
export default {
  createCloudRuntime, nameMarkup, parts: [today, moderation], start: () => initDesign('pokeloop', THEMES.map(([id]) => id)),
  avatar: (player, escape) => avatarMarkup(player.username, null, escape, player.frame, {moving: false}),
  names: Object.fromEntries([...ALL_CATEGORIES, ...MORE_CATEGORIES].map((c) => [c.id, c.name])),
  // The server sends the cosmetics as one list.
  prepare: ({cosmetics, ...data}) => ({...data, cosmetics: cosmetics.map((c) => c.id), cosmeticTypes: Object.fromEntries(cosmetics.map((c) => [c.id, c.type])), catalogue: cosmetics.filter((c) => c.sold)}),
};
