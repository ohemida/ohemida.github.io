import {achievementOverview} from '../shared/assets/achievement-overview.js';
// Achievements on the Statistics page, and the message when one is unlocked.
import catalogue from './achievement-catalogue.json' with {type: 'json'};
import {t} from '../shared/assets/i18n.js';

export function createAchievements({api, user, esc, fmt, notify, paid}) {
  let unlocked = null;
  /** Says what is new, counts it as known and returns the message. `unlocked` stays null until the whole list is loaded. */
  function announce(ids = [], before = '') {
    const items = catalogue.filter(({id}) => ids.includes(id));
    if (unlocked) for (const {id} of items) unlocked = {...unlocked, [id]: true};
    const text = items.length ? t('Achievement unlocked: {names} · +{n} Loop Shards', {names: items.map((i) => t(i.name)).join(', '), n: fmt(items.reduce((sum, i) => sum + i.shards, 0))}) : '';
    const message = [before, text].filter(Boolean).join(' ');
    if (message) notify(message);
    return message;
  }
  return {
    announce,
    known: () => !!unlocked,
    count: () => Object.keys(unlocked || {}).length,
    clear() { unlocked = null; },
    /** The server also unlocks what follows from stored results. A win in a room may have been counted by another player's move. `before`: the message on screen, which stays in front of a new one. */
    async load(before = '') {
      const owner = user();
      if (!owner) return;
      const reply = await api('/api/achievements').catch(() => null);
      if (!reply || user() !== owner) return;
      const fresh = unlocked ? Object.keys(reply.unlocked).filter((id) => !unlocked[id]) : reply.granted;
      // A move may have unlocked something since this request started.
      unlocked = {...unlocked, ...reply.unlocked};
      if (!fresh.length) return;
      announce(fresh, before);
      paid();
    },
    view: () => `<section class="panel achievements" aria-label="${t('Achievements')}"><h2>${t('Achievements')}</h2>${user() ? '' : `<p class="subtle">${t('Sign in to unlock achievements.')}</p>`}${achievementOverview(catalogue, user() ? unlocked : null, {locked: t('Locked'), earned: t('✓ Unlocked')}, fmt,
    (item, done) => `<li class="${done ? 'unlocked' : 'locked'}"><div><strong>${esc(t(item.name))}</strong></div><p>${esc(t(item.description))}</p><small>◇ ${t('{n} Loop Shards', {n: fmt(item.shards)})}</small></li>`)}</section>`,
  };
}
