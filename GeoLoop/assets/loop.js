// What is different about GeoLoop's pages for the files in shared/assets.
/** The server answers in this language. */
export {language as apiLanguage} from '../shared/assets/i18n.js';
export const LOOP = 'geoloop', NAME = 'GeoLoop';
/** For the yearly recap: whether a stored round had today's points per category. On the first two days they were others. */
export const sameWeights = (row) => row.day >= '2026-12-23';
/** Texts that only this Loop words like this (i18n-keys.js). */
export const TEXTS = {
  'pack.hardcore.meta': '15 s per question · 60 s for Geodle · no hints',
  'pack.meta.clues': 'No time limit · hints allowed',
  'pack.page.note': 'Five questions per run, for up to 40,000 points. Your best score counts.',
  'stats.title': 'Your geography record',
  'ui.solo.activity.is.saved.on.this': 'Solo activity is saved on this device. Account streaks count completed Dailies and Infinity rounds worth at least 25,000 points.',
};
/** How rounds are stored on this device (statistics.js). A Daily has no seed here, only its day. */
export const STATISTICS = {
  id: (round) => (round.mode === 'daily' ? round.number : round.seed ?? round.number),
  quizDay: (round) => String(round.number),
  finished: true,
  colours: ['#90aacf', '#83b7ae', '#bac791', '#aaa5ce', '#c5a49c', '#cdb48c'],
};
