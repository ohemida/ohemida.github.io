import {recap,connectRecap} from './recap.js';
import {NAME} from '../../assets/loop.js';
import {t, localize, getLanguage} from '../../assets/i18n.js';
import {releasedWrappedYear, runningWrappedYear, summarizeWrapped, wrappedSeason} from './wrapped.js';

const TIME_NAMES = {quick: 'Quick', bullet: 'Bullet', long: 'Long'};
const pretty = (day) =>
  new Date(day + 'T12:00:00Z').toLocaleDateString(getLanguage(), {month: 'long', day: 'numeric', year: 'numeric'});

/**
 * `plain`: no small labels above the headings, and all numbers in one panel (wrapped.css).
 * `sameWeights`: whether a round has today's points per category; only those count for the percentages.
 */
export function createWrappedUI(ctx) {
  const {esc, button, fmt, plain = false} = ctx;
  const label = (text) => `<span class="mode-label">${text}</span>`;
  let data = null;
  connectRecap(ctx,()=>data);
  let error = '';
  let loading = false;

  const year = () => releasedWrappedYear() || (ctx.isAdmin() ? runningWrappedYear() : null);

  async function load() {
    if (!ctx.user() || !year() || loading) return;
    const owner = ctx.user().id;
    loading = true;
    error = '';
    try {
      const result = await ctx.api('/api/wrapped?year=' + year());
      if (ctx.user()?.id === owner) data = result;
    } catch (cause) {
      error = cause.message;
    } finally {
      loading = false;
      if (ctx.view() === 'wrapped') ctx.render();
    }
  }

  function shareText(w) {
    return [
      t('ui.my.wrapped', {year: w.year}),
      t('ui.rounds.points.active.days', {rounds: fmt(w.rounds), points: fmt(w.points), activedays: fmt(w.activeDays)}),
      w.strongest ? t('ui.strongest.category', {name: localize(w.strongest.name)}) : '',
      w.best ? t('ui.best.round', {count: fmt(w.best.score)}) : '',
      location.origin + location.pathname,
    ]
      .filter(Boolean)
      .join('\n');
  }

  async function share() {
    if (!data) return;
    const text = shareText(summary());
    try {
      if (navigator.share) await navigator.share({text});
      else {
        await navigator.clipboard.writeText(text);
        ctx.toast('Copied your Wrapped.');
      }
    } catch {}
  }

  function summary() {
    return summarizeWrapped(data.year, data.rows, {
      duel: data.duel,
      dailyBest: ctx.dailyBest(),
      infinityBest: ctx.infinityBest(),
      achievements: ctx.achievements(),
      sameWeights: ctx.sameWeights,
    });
  }

  const card = (label, value, note = '', cls = '') =>
    `<article class="wrapped-card ${cls}"><span>${esc(label)}</span><strong>${value}</strong>${note ? `<small>${note}</small>` : ''}</article>`;

  function view() {
    if (!ctx.user())
      return `<section class="community-intro"><h1>${NAME} Wrapped</h1><p>${t('ui.sign.in.to.see.your.year')}</p>${button('login', 'Sign in')}</section>`;
    if (!year())
      return `<section class="community-intro"><h1>${NAME} Wrapped</h1><p>${t('ui.the.first.wrapped.arrives.on.1')}</p>${button('home', 'Back to overview', 'btn ghost')}</section>`;
    if (error)
      return `<section class="community-intro"><h1>${NAME} Wrapped</h1><p class="media-error" role="alert">${esc(localize(error))}</p>${button('wrapped-retry', 'Try again')}</section>`;
    if (!data || loading)
      return `<section class="community-intro"><h1>${NAME} Wrapped</h1><p role="status">${t('ui.putting.your.year.together')}</p></section>`;
    const w = summary();
    const preview = data.preview ? localize('Admin preview · year still running') : '';
    const intro = `<section class="${plain ? 'community-intro' : 'wrapped-hero'}">${plain ? '' : label(preview || t('ui.your.year'))}<h1>${t('ui.wrapped', {year: w.year})}</h1><p>${esc(pretty(w.from))} – ${esc(pretty(w.to))}${plain && preview ? `<br>${preview}` : ''}</p></section>`;
    if (!w.rounds)
      return `${intro}${recap(data,esc,getLanguage())}<section class="community-intro"><p>${t('ui.no.finished.rounds.on.your.account')}</p>${button('home', 'Play now')}</section>`;
    const bars = w.categories
      .filter((c) => c.rate !== null)
      .map(
        (c) =>
          `<div class="wrapped-bar"><span>${esc(localize(c.name))}</span><i style="--rate:${Math.round(c.rate * 100)}%"></i><strong>${Math.round(c.rate * 100)}%</strong></div>`,
      )
      .join('');
    return `${intro}${recap(data,esc,getLanguage())}<div class="wrapped-grid${plain ? ' panel' : ''}">${[
      card(t('ui.rounds.played'), fmt(w.rounds), t('ui.dailies.infinity', {dailies: fmt(w.dailies), infinity: fmt(w.infinity)}), 'wrapped-big'),
      card(t('ui.points.collected'), fmt(w.points), '', 'wrapped-big'),
      card(t('ui.active.days'), fmt(w.activeDays), w.longestRun > 1 ? t('ui.longest.run.days.in.a.row', {longestrun: fmt(w.longestRun)}) : ''),
      w.best
        ? card(
            t('leaderboard.best'),
            fmt(w.best.score),
            `${w.best.mode === 'daily' ? t('ui.daily.2') : t('infinity')} · ${esc(pretty(w.best.day))}`,
          )
        : '',
      w.perfect ? card(t('ui.perfect.rounds'), fmt(w.perfect), t('ui.every.point.in.the.round')) : '',
      w.busiestMonth ? card(t('ui.busiest.month'), esc(localize(w.busiestMonth.name)), t('ui.rounds', {rounds: fmt(w.busiestMonth.rounds)})) : '',
      w.strongest
        ? card(
            t('ui.strongest.category.2'),
            esc(localize(w.strongest.name)),
            t('ui.of.all.possible.points', {count: Math.round(w.strongest.rate * 100)}),
            'wrapped-accent',
          )
        : '',
      w.weakest
        ? card(
            t('ui.room.to.grow'),
            esc(localize(w.weakest.name)),
            t('ui.of.all.possible.points', {count: Math.round(w.weakest.rate * 100)}),
          )
        : '',
      w.dailyBest ? card(t('daily.streak.best'), fmt(w.dailyBest), t('day.many')) : '',
      w.infinityBest ? card(t('infinity.best'), fmt(w.infinityBest), t('ui.correct.answers.in.a.row')) : '',
      w.achievements ? card(t('achievements'), fmt(w.achievements), t('wrapped.unlocked')) : '',
      w.duel
        ? card(
            t('nav.duels'),
            `${fmt(w.duel.wins)} / ${fmt(w.duel.played)}`,
            t('ui.wins.favourite.rating', {n: localize(TIME_NAMES[w.duel.time] || 'Quick'), rating: fmt(w.duel.rating)}),
          )
        : '',
    ].join(
      '',
    )}</div>${bars ? `<section class="wrapped-categories${plain ? ' panel' : ''}"><h2>${t('ui.your.categories')}</h2>${bars}</section>` : ''}<div class="hero-actions wrapped-actions">${button('wrapped-share', 'Share my Wrapped')}${button('stats', 'Statistics', 'btn ghost')}</div>`;
  }

  async function action(name) {
    if (name === 'wrapped-share') await share();
    else if (name === 'wrapped-retry') await load();
    else return false;
    return true;
  }

  /** Every December the new recap is announced on the overview. */
  const banner = () =>
    ctx.user() && wrappedSeason()
      ? `<section class="wrapped-banner"><div>${plain ? '' : label(t('ui.new'))}<h2>${t('ui.your.wrapped.is.here', {count: year()})}</h2></div>${button('wrapped', 'Open Wrapped')}</section>`
      : '';
  /** The way there from the Statistics page, once there is a recap. */
  const link = () => (ctx.user() && year() ? button('wrapped', 'Wrapped ' + year(), 'btn secondary small') : '');

  return {
    view,
    load,
    action,
    banner,
    link,
    clear() {
      data = null;
      error = '';
    },
  };
}
