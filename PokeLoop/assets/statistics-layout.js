// What PokeLoop's statistics page shows its own way. The page itself is shared/assets/statistics.js.
import {locale, t} from '../shared/assets/i18n.js';
import {accountMetrics} from '../shared/assets/statistics-metrics.js';
import {plural} from './format.js';

export function createStatisticsLayout({fmt, user, streak, infinityStreak}) {
  return {
    wide: () => (user() ? 'geo-stats-account' : ''),
    thousands: (n) => (locale() === 'en' ? n / 1000 + 'k' : fmt(n)),
    chartTitle: (mode) => t(mode === 'daily' ? 'Daily score history. The table below has every value.' : 'Infinity score history. The table below has every value.'),
    tableTitle: () => t('Score data'),
    roundCount: (n) => plural(n, '{n} recorded round', '{n} recorded rounds'),
    metrics: accountMetrics({fmt, user, streak, infinityStreak}),
  };
}
