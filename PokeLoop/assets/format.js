// Numbers and counted things in the language of the page.
import {locale, t} from '../shared/assets/i18n.js';

export const fmt = (n) => Number(n).toLocaleString(locale());
/** plural(2, '{n} guess', '{n} guesses') */
export const plural = (n, one, many, fields = {}) => t(n === 1 ? one : many, {n: fmt(n), ...fields});
