// Panels of the home page (streak week, support box) and the archive. GeoLoop and PokeLoop share this file.
import {completedCount, dayKey, totalScore} from '../../core.js';
import {locale, t} from './i18n.js';

const FIRE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2c1 6-5 6-3 11 1-3 3-3 4-5 5 4 6 7 4 11-3 5-11 3-12-2-1-4 1-7 4-9-1 4 0 5 1 5-1-4 3-6 2-11Z" fill="currentColor"/></svg>';
const back = (day, n) => dayKey(new Date(Date.parse(day) - n * 86400000));

/** The first screen's heading. All modes' titles share one place, as high as the tallest, so the mode buttons below stay where they are. */
export const modeTitle = (titles, active) => Object.entries(titles).map(([id, title]) =>
  `<bdi class="mode-title"${id === active ? '' : ' aria-hidden="true"'}>${title}</bdi>`).join('');

/** `streak`: {current, days} with the finished days. Guests have only the length and the last day. `link`: the last button. `about`: how the streak works. */
export function streakPanel({streak, signedIn, played, btn, link = btn('rewards', t('View rewards'), 'ghost small'),
  about}) {
  const today = dayKey(), current = streak?.current || 0;
  const days = new Set(streak?.days || Array.from({length: Math.min(7, current)}, (_, i) => back(streak.lastDay || today, i)));
  const week = Array.from({length: 7}, (_, i) => {
    const day = back(today, 6 - i), done = days.has(day), name = new Date(day + 'T12:00Z').toLocaleDateString(locale(), {weekday: 'short', timeZone: 'UTC'});
    const points = streak?.results?.[day]?.score;
    return `<div class="daily-day${done ? ' claimed' : ''}${i === 6 ? ' today' : ''}"><span>${name}</span><strong aria-label="${done ? t('Finished') : i === 6 ? t('Today') : t('Not played')}">${done ? '✓' : i === 6 ? '◇' : '·'}</strong><small>${Number(day.slice(8))}</small>${Number.isFinite(points) ? '<small class="daily-points">' + points + '</small>' : ''}</div>`;
  }).join('');
  return `<section class="daily-panel" aria-label="${t('Daily streak')}"><div class="daily-streak"><div class="streak-ring">${FIRE}<strong>${current}</strong></div>
    <div><h2>${t(!current ? 'Your next Daily starts a streak' : current === 1 ? '1-day streak' : '{n}-day streak', {n: current})}</h2><p>${t(about)}</p></div></div>
    <div class="daily-calendar">${week}</div>
    <div class="daily-panel-actions">${played ? `<span class="reward-claimed">${t('✓ Today’s Daily is done')}</span>` : signedIn ? '' : btn('auth-login', t('Sign in to save shards'), 'secondary')}${link}</div></section>`;
}
export const supportBox = (loop) => `<section class="hub-support"><div class="hub-support-copy"><h2>${t('Keep {loop} free', {loop})}</h2><p>${t('No ads, no tracking: a small tip pays for the servers and the domain.')}</p>
  <div class="hub-support-actions"><a class="btn" href="https://ko-fi.com/dailyloops" target="_blank" rel="noopener">${t('Support on Ko-fi')}</a></div></div></section>`;

const PAGE = 30, FRESH = {done: 0, total: 0, score: 0, started: false};
const longDay = (day, options) => new Date(day + 'T12:00Z').toLocaleDateString(locale('en-GB'), {day: 'numeric', month: 'long', timeZone: 'UTC',
  ...(day.slice(0, 4) === dayKey().slice(0, 4) ? {} : {year: 'numeric'}), ...options});
export const dayName = (day) => longDay(day);
/**
 * The archive: a list of every past Daily, and one page per day. Archive rounds stay in this browser, so the
 * progress on the cards does too. `token` names the saved round of a day; the server reads the ones that have
 * no summary yet and adds the results of an account's real Dailies.
 */
export function createArchive({dailyResults, start, max, token, read, save, api, signedIn, fmt,
  about}) {
  let shown = PAGE, account = {};
  const saved = () => {
    try { return {days: {}, daily: {}, ...JSON.parse(read('archive') || '{}')}; } catch { return {days: {}, daily: {}}; }
  };
  const days = () => {
    const list = [];
    for (let day = back(dayKey(), 1); day >= start; day = back(day, 1)) list.push(day);
    return list;
  };
  function card(day, round = FRESH, daily) {
    const finished = round.started && round.done === round.total;
    const label = finished ? t('See result') : round.started ? t('Continue') : t('Play');
    const lines = [
      daily === undefined ? '' : t('Played as Daily · {n} points', {n: fmt(daily)}),
      finished ? t('✓ Finished · {n} points', {n: fmt(round.score)}) : round.started ? round.total ? t('{done} of {total} · {n} points', {done: round.done, total: round.total, n: fmt(round.score)}) : t('In progress') : daily === undefined ? t('Not played yet') : '',
    ].filter(Boolean);
    return `<article class="challenge-card archive-card${finished ? ' is-done' : round.started ? ' is-running' : ''}"><div><h2>${dayName(day)}</h2><p>${longDay(day, {day: undefined, month: undefined, year: undefined, weekday: 'long'})}</p>
      ${lines.map((line) => `<p class="challenge-meta">${line}</p>`).join('')}</div>
      <div class="challenge-card-actions"><a class="btn small${finished ? ' secondary' : ''}" id="day-${day}" href="#archive?day=${day}" aria-label="${label}: ${dayName(day)}">${label}</a></div></article>`;
  }
  return {
    has: (day) => days().includes(day),
    /** Keeps what the cards show after a round was loaded or played. `daily`: a guest's finished Daily. */
    remember(day, session, daily = false) {
      const all = saved(), done = completedCount(session), total = Object.keys(session.games).length, score = totalScore(session);
      if (daily && done < total) return;
      if (daily) all.daily[day] = score;
      else all.days[day] = {done, total, score, started: Object.values(session.games).some((g) => g.scores.length + g.guesses.length + (g.hints?.length || 0) > 0)};
      save('archive', JSON.stringify(all));
    },
    /** One request for the whole list, and none for a guest whose rounds all have a summary. */
    async load() {
      const known = saved().days, tokens = {};
      for (const day of days().filter((d) => !known[d] && read(token(d))).slice(0, PAGE)) tokens[day] = read(token(day));
      account = {};
      if (!signedIn() && !Object.keys(tokens).length) return;
      const reply = await api('/api/archive', {tokens});
      account = reply.daily;
      const all = saved();
      for (const day of Object.keys(tokens)) all.days[day] ??= reply.days[day] || FRESH;
      save('archive', JSON.stringify(all));
    },
    more() { shown += PAGE; return days()[shown - PAGE]; },
    /** `from`: the day page the player comes back from. */
    list(from) {
      const all = days(), records = saved(), daily = signedIn() ? {...account} : records.daily;
      if (signedIn()) for (const [day, row] of Object.entries(dailyResults?.() || {})) daily[day] = row.score;
      shown = Math.max(shown, Math.ceil((all.indexOf(from) + 1) / PAGE) * PAGE);
      return `<section class="community-intro archive-intro"><h1>${t('Play past daily quizzes')}</h1><p>${t(about, {day: longDay(start, {year: 'numeric'})})}</p></section>
        ${all.length ? `<div class="challenge-grid archive-grid">${all.slice(0, shown).map((day) => card(day, records.days[day] || (read(token(day)) ? {started: true} : FRESH), daily[day])).join('')}</div>` : `<p class="archive-empty">${t('No past days yet. Today’s Daily joins the archive tomorrow.')}</p>`}
        ${all.length > shown ? `<p class="archive-more"><button type="button" class="btn secondary" data-action="archive-more">${t('Show older days')}</button></p>` : ''}`;
    },
    day(day, session, {action, cards}) {
      const step = (to, id, text) => (days().includes(to) ? `<a id="archive-${id}" href="#archive?day=${to}" aria-label="${t(id === 'previous' ? 'Previous day: {day}' : 'Next day: {day}', {day: dayName(to)})}">${text(longDay(to, {month: 'short'}))}</a>` : '');
      return `<nav class="archive-steps" aria-label="${t('Archive days')}"><a href="#archive">${t('← All days')}</a><span>${step(back(day, 1), 'previous', (name) => '‹ ' + name)}${step(back(day, -1), 'next', (name) => name + ' ›')}</span></nav>
        <section class="dn-daily hub-picker" aria-label="${t('Choose a category')}"><div class="archive-day"><div><h1>${longDay(day, {weekday: 'long'})}</h1>
          <p>${t('{done} of {total} done · {n} of {max} points', {done: completedCount(session), total: Object.keys(session.games).length, n: fmt(totalScore(session)), max: fmt(max)})}</p></div>${action}</div>${cards}</section>`;
    },
  };
}
