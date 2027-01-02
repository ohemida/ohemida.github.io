import {achievementOverview} from '../shared/assets/achievement-overview.js';
// The achievements on the statistics page.
import catalogue from './achievement-catalogue.json' with {type: 'json'};
import {t} from '../shared/assets/i18n.js';

/** `unlocked`: {id: date} of the account, or null while unknown. */
export function achievementsPanel({unlocked, signedIn, esc, fmt}) {
  return `<section class="panel achievements" aria-label="${t('Achievements')}"><h2>${t('Achievements')}</h2>${signedIn ? '' : `<p class="subtle">${t('Sign in to unlock achievements.')}</p>`}${achievementOverview(catalogue, signedIn ? unlocked : null, {locked: t('Locked'), earned: t('✓ Unlocked')}, fmt,
    (item, done) => `<li class="${done ? 'unlocked' : 'locked'}"><div><strong>${esc(t(item.name))}</strong></div><p>${esc(t(item.description))}</p><small>◇ ${t('{n} Loop Shards', {n: fmt(item.shards)})}</small></li>`)}</section>`;
}
/** The message for achievements that a finished game has just unlocked. */
export function achievementNotice(ids, fmt) {
  const items = catalogue.filter(({id}) => ids.includes(id));
  return items.length
    ? t('Achievement unlocked: {names} · +{n} Loop Shards', {
        names: items.map((i) => t(i.name)).join(', '),
        n: fmt(items.reduce((sum, i) => sum + i.shards, 0)),
      })
    : '';
}
