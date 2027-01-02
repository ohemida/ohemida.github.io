// The admin page of the Loops about titles: AniLoop, GameLoop and ToonLoop.
import {LOOP, RESIZED} from '../../assets/loop.js';
import {avatarMarkup} from '../../assets/avatar.js';
import {bannerClass, nameMarkup} from '../../assets/cosmetics.js';
import {CATEGORIES, MORE_CATEGORIES} from '../../core.js';
import {applySavedLook} from './appearance.js';
import {createCloudRuntime} from './cloud-runtime.js';
import {initDesign} from './design-next.js';
import {privacyGate} from './privacy-choice.js';
import {moderation} from './admin.moderation.js';
import {silhouetteReview} from './admin.silhouettes.js';

export default {
  createCloudRuntime, bannerClass, nameMarkup, gate: privacyGate, resized: RESIZED, parts: [moderation, silhouetteReview],
  start() {
    initDesign(LOOP);
    applySavedLook();
  },
  avatar: (player, escape, options) => avatarMarkup(player.username, player.pictureUrl, escape, player.frame, options),
  // Names and icons come from the game itself, so renamed categories (e.g. GameLoop's Artwork and Covers) show up here too.
  names: Object.fromEntries([...CATEGORIES, ...MORE_CATEGORIES].map((c) => [c.id, `${c.icon || '⌕'} ${c.name}`])),
};
