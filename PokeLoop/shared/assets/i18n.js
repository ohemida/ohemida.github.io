// The site's language. GeoLoop and PokeLoop share this file. The English text itself is the key, so a text without a
// translation simply stays English.
import {offerAllLoops, storedLanguage, storeLanguage} from './language-all.js';

export const LANGUAGES = [['en', 'English'], ['de', 'Deutsch']];
const FILES = {de: () => Promise.all([import('../../assets/locale-de.js'), import('./locale-de-shared.js')])};
let active = 'en', phrases = {}, templates = null;

const loop = () => globalThis.document?.documentElement?.dataset?.loop;
const known = (code) => LANGUAGES.some(([id]) => id === code);
export const language = () => active;
/** For dates and numbers. A page may name the kind of English it uses, such as 'en-GB'. */
export const locale = (english = 'en') => (active === 'en' ? english : active);
/** A day such as 2026-12-21. German turns it round: 21.12.2026. */
export const plainDay = (day) => (active === 'de' ? day.split('-').reverse().join('.') + (day.length < 6 ? '.' : '') : day);

async function apply(code) {
  const files = FILES[code] ? await FILES[code]() : [];
  phrases = Object.assign({}, ...files.map((file) => file.default));
  templates = null;
  active = code;
  if (globalThis.document) document.documentElement.lang = code;
}
/** Call once before the first render. English, until the player picks another language in this browser. */
export async function initLanguage() {
  const saved = storedLanguage(loop());
  await apply(known(saved) ? saved : 'en').catch(() => {});
}
export async function saveLanguage(code) {
  if (!known(code)) return;
  await apply(code);
  storeLanguage(loop(), code);
}
/** After a change: should the other Loops follow? */
export const offerLanguage = () => offerAllLoops(loop(), active, {question: t('Change the language in all Loops?'), yes: t('Yes'), no: t('No'), remember: t('Don’t ask me again')});
/** t('{n} points', {n: 5}) */
export function t(phrase, fields = {}) {
  return (Object.hasOwn(phrases, phrase) ? phrases[phrase] : String(phrase ?? '')).replace(/\{(\w+)\}/g, (all, name) => (Object.hasOwn(fields, name) ? String(fields[name]) : all));
}
/** An English text from the server, such as "You already tried France.": finds its phrase and translates the fields too. */
export function translateMessage(text) {
  if (active === 'en' || Object.hasOwn(phrases, text)) return t(text);
  // The phrase with the most fixed text comes first. Labels such as "{n} points" are no messages.
  templates ??= Object.keys(phrases).filter((phrase) => /\{\w+\}/.test(phrase) && /[.!?]$/.test(phrase))
    .map((phrase) => ({phrase, fixed: phrase.replace(/\{\w+\}/g, '').length}))
    .sort((a, b) => b.fixed - a.fixed)
    .map(({phrase}) => ({phrase, pattern: new RegExp('^' + phrase.split(/\{\w+\}/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$')}));
  for (const {phrase, pattern} of templates) {
    const found = pattern.exec(text);
    if (found) return t(phrase, Object.fromEntries([...phrase.matchAll(/\{(\w+)\}/g)].map(([, name], i) => [name, t(found[i + 1])])));
  }
  return text;
}
/** The footer's list: for signed-in players, and for a guest who needs the way back to English. */
export const footerLanguage = (signedIn) => (signedIn || active !== 'en' ? languageSelect('footer-language') : '');
/** The labelled language list. The page listens for a change of [data-language]. */
export const languageSelect = (id) => `<span class="language-choice"><label for="${id}">${t('Language')}</label><select id="${id}" data-language>${
  LANGUAGES.map(([code, name]) => `<option value="${code}" lang="${code}"${code === active ? ' selected' : ''}>${name}</option>`).join('')}</select></span>`;
