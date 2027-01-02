// What the statistics page of AniLoop, GameLoop and ToonLoop shows its own way. The page itself is statistics.js.
import {t, localize} from '../../assets/i18n.js';
import {completedCount, sessionCategories} from '../../core.js';
import {gameScore} from './statistics.js';

export function createTitlesLayout({esc, fmt, button, dailyStreak, infinityBest}) {
  const modeName = (mode) => (mode === 'daily' ? t('ui.daily.2') : t('infinity'));
  return {
    thousands: (n) => fmt(n / 1000) + 'k',
    chartTitle: (mode) => `${modeName(mode)} ${t('ui.score.history')}`,
    tableTitle: (mode) => `${modeName(mode)} ${t('ui.results.in.the.selected.range')}`,
    roundCount: (count) => t('ui.recorded.rounds', {count}),
    roundNote: (round) => `<small>${esc(round.packName || t('ui.saved.pool'))}</small>`,
    metrics(stats, pretty) {
      const daily = dailyStreak();
      return [
        {label: t('stats.active'), value: fmt(stats.activeDays), note: t('stats.days.recorded')},
        {
          label: t('stats.play.current'),
          value: fmt(stats.currentStreak),
          note: stats.currentStreak ? t('ui.keep.it.going.with.a.round') : t('ui.play.today.to.start.a.streak'),
        },
        {label: t('stats.play.best'), value: fmt(stats.bestStreak), note: t('stats.play.best.note')},
        {label: t('infinity.best'), value: fmt(infinityBest()), note: t('stats.infinity.note')},
        ...(daily
          ? [
              {
                label: t('daily.streak.current'),
                value: fmt(daily.current),
                note: daily.atRisk
                  ? t('stats.risk')
                  : daily.completedToday
                    ? t('stats.finished.today')
                    : t('ui.consecutive.completed.dailies'),
              },
              ...(daily.best === undefined ? [] : [{label: t('daily.streak.best'), value: fmt(daily.best), note: t('stats.account.record')}]),
            ]
          : []),
        {
          label: t('stats.daily.highest'),
          value: stats.highestDaily ? fmt(stats.highestDaily.score) : '—',
          note: stats.highestDaily ? pretty(stats.highestDaily.day) : t('ui.complete.a.daily.to.set.your'),
        },
      ];
    },
    /** The round that is open right now. */
    belowTotals(current) {
      const categories = sessionCategories(current);
      if (!categories.length) return '';
      return `<section class="stats-current-round"><div><h2>${current.mode === 'daily' ? t('ui.your.current.daily.quiz') : t('ui.your.current.infinity.round')}</h2><p>${t('ui.of.categories.complete', {current: completedCount(current), n: categories.length})}</p></div><div class="stats-current-categories">${categories
        .map((c) => {
          const game = current.games[c.id];
          return `<div><span>${esc(localize(c.name))}${game.done ? ' ✓' : ''}</span><strong>${fmt(gameScore(game))}<small> / ${fmt(c.max)}</small></strong></div>`;
        })
        .join('')}</div>${button('home', 'Continue playing', 'btn secondary small')}</section>`;
    },
  };
}
