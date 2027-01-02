// What is different about PokeLoop's pages for the files in shared/assets.
import {ALL_CATEGORIES, CATEGORIES} from '../core.js';
/** The server answers in this language. */
export {language as apiLanguage} from '../shared/assets/i18n.js';
export const LOOP = 'pokeloop', NAME = 'PokeLoop';
/** For the yearly recap: whether a stored round had today's points per category. Until 2026-12-23 they were others, and so were the five categories. */
export const sameWeights = (row) => CATEGORIES.every(({id}) => Number.isFinite(row.breakdown?.[id]));
/** Texts that only this Loop words like this (i18n-keys.js). */
export const TEXTS = {
  'stats.title': 'Your PokeLoop record',
  'ui.solo.activity.is.saved.on.this': 'Finished rounds are saved on your account. As a guest they stay on this device.',
};
/** The categories and colours of the statistics page (statistics.js). Four left the full rounds on 2026-12-23. */
export const STATISTICS = {
  categories: ALL_CATEGORIES,
  former: ALL_CATEGORIES.filter((c) => c.loop).map((c) => c.id),
  colours: ['#7cb7ff', '#ff8a7a', '#c9a2ff', '#6fd6e8', '#e8d36b', '#b5dc6a', '#ffad66', '#5fd3bc', '#f58fb8'],
};
