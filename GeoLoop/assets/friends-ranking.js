// GeoLoop's Friends page can rank by Daily or by Infinity. The page itself is shared/assets/friends-ui.js.
import {modeTitle} from '../shared/assets/home-panels.js';
import {t} from '../shared/assets/i18n.js';

const TYPES = {daily: 'dailyScore', infinity: 'bestInfinity'};
export function createFriendsRanking({button}) {
  let by = 'daily';
  const isDaily = () => by === 'daily';
  return {
    reset() { by = 'daily'; },
    choose(type) {
      if (!Object.hasOwn(TYPES, type)) return false;
      by = type;
      return true;
    },
    field: () => TYPES[by],
    // Both titles share one place, as high as the taller, so the buttons below stay where they are.
    title: () => modeTitle({daily: t('Daily standings'), infinity: t('Infinity standings')}, by),
    caption: () => (isDaily() ? undefined : t('Best Infinity round')),
    /** The other result, below the one that ranks. */
    second: (p, day, score) => (isDaily() ? undefined : `${t('Daily')} · ${day} <strong>${score(p.dailyScore)}</strong>`),
    bar: () => `<div class="geo-friend-tools">
      <div class="segmented" role="group" aria-label="${t('Rank friends by')}">${Object.keys(TYPES).map((type) =>
    button('friend:rank:' + type, type === 'daily' ? t('Daily') : t('Infinity'), by === type ? 'selected' : '', `aria-pressed="${by === type}"`)).join('')}</div>
      <a href="#duel">${t('Invite to a Duel ↗')}</a><a href="#room">${t('Start a room ↗')}</a>
      </div>`,
  };
}
