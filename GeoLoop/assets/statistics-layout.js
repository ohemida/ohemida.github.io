// What GeoLoop's statistics page shows its own way. The page itself is shared/assets/statistics.js.
import {LOOP_CATEGORIES, dayKey} from '../core.js';
import {t} from '../shared/assets/i18n.js';
import {accountMetrics} from '../shared/assets/statistics-metrics.js';

export function createStatisticsLayout({esc, fmt, button, user, streak, infinityStreak}) {
  return {
    wide: () => (user() ? 'geo-stats-account' : ''),
    thousands: (n) => t('{n}k', {n: fmt(n / 1000)}),
    chartTitle: (mode) => (mode === 'daily' ? t('Daily score history') : t('Infinity score history')),
    tableTitle: (mode) => (mode === 'daily' ? t('Daily results in the selected range') : t('Infinity results in the selected range')),
    roundCount: (n) => t(n === 1 ? '1 recorded round' : '{n} recorded rounds', {n}),
    metrics: accountMetrics({fmt, user, streak, infinityStreak}),
    /** The latest round. A stored round is local to this browser: never imply that it is the live server state. */
    belowChart(stats, mode, pretty) {
      const latest = stats.rounds.filter((r) => r.mode === mode && r.breakdown).at(-1);
      if (!latest) return '';
      const categories = LOOP_CATEGORIES.filter((c) => Number.isFinite(latest.breakdown[c.id]));
      if (!categories.length) return '';
      const done = latest.finished || [];
      const canResume = !latest.complete && (mode === 'infinity' || latest.day === dayKey());
      const count = latest.complete
        ? t('Complete')
        : latest.finished
          ? t('{n} / {total} categories complete', {n: done.length, total: categories.length})
          : t('In progress');
      return `<section class="panel geo-stats-latest">
        <div class="geo-split"><div><h2>${mode === 'daily' ? t('Your latest daily quiz') : t('Your latest Infinity round')}</h2><p class="subtle">${esc(pretty(latest.day))} · ${t('{n} points', {n: fmt(latest.score)})} · ${count}</p></div>
          ${canResume ? button('stats-play:' + mode, t('Continue playing'), 'btn small') : ''}</div>
        <div class="geo-stat-categories">${categories
          .map(
            (c) => `<div><span>${esc(t(c.name))}${latest.complete || done.includes(c.id) ? ' ✓' : ''}</span>
          <strong>${fmt(latest.breakdown[c.id])}</strong></div>`,
          )
          .join('')}</div>
    </section>`;
    },
  };
}
