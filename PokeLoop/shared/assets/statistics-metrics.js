// The numbers at the top of the statistics page, the same ones in the same order as in the other Loops (statistics-titles.js).
import {t} from './i18n.js';

export const accountMetrics = ({fmt, user, streak, infinityStreak}) => (stats, pretty) => {
  const daily = streak(), signedIn = !!user(), item = (label, value, note) => ({label, value, note});
  return [
    item(t('Recorded active days'), fmt(stats.activeDays), t('Days with recorded solo play')),
    item(t('Current solo play streak'), fmt(stats.currentStreak), t(stats.currentStreak ? 'Keep it going with a round today' : 'Play today to start a streak')),
    item(t('Best solo play streak'), fmt(stats.bestStreak), t('Consecutive recorded play days')),
    ...(signedIn ? [item(t('Best Infinity streak'), fmt(infinityStreak()), t('Rounds in a row with 25,000 points'))] : []),
    item(t('Current Daily streak'), fmt(daily.current || 0), t('Consecutive completed Dailies')),
    ...(signedIn ? [item(t('Best Daily streak'), fmt(daily.best || 0), t('Account record'))] : []),
    item(t('Highest daily score'), stats.highestDaily ? fmt(stats.highestDaily.score) : '—', stats.highestDaily ? pretty(stats.highestDaily.day) : t('Complete a daily to set your record')),
  ];
};
