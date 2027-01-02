// What is different on GeoLoop's admin page, for shared/assets/admin.js.
import {CATEGORIES, MORE_CATEGORIES} from '../core.js';
import {avatarMarkup} from './avatar.js';
import {createCloudRuntime} from '../shared/assets/cloud-runtime.js';
import {THEMES, bannerClass, nameMarkup} from './cosmetics.js';
import {initDesign} from '../shared/assets/design-next.js';
import {privacyGate} from '../shared/assets/privacy-choice.js';
import {moderation} from '../shared/assets/admin.moderation.js';

export default {
  createCloudRuntime, bannerClass, nameMarkup, gate: privacyGate, parts: [moderation], start: () => initDesign('geoloop', THEMES.map(({id}) => id)),
  avatar: (player, escape, options) => avatarMarkup(player.username, player.pictureUrl, escape, player.frame, options),
  names: {...Object.fromEntries([...CATEGORIES, ...MORE_CATEGORIES].map((c) => [c.id, `${c.icon || '⌕'} ${c.name}`])), connections: '★ Connections', oddone: '★ Odd one out', sort: '★ Sort'},
};
