// The language of dailyloops.net. The English text itself is the key, so a text without a translation stays English.
// It follows the language picked in the Loops, and its own list is in the footer.
import {offerAllLoops, storedLanguage, storeLanguage} from '/GeoLoop/shared/assets/language-all.js';

const LANGUAGES = [['en', 'English'], ['de', 'Deutsch'], ['es', 'Español'], ['pt-BR', 'Português (Brasil)'], ['fr', 'Français']];
const SITE = 'dailyloops', root = document.documentElement;
const saved = storedLanguage(SITE);
export const lang = LANGUAGES.some(([code]) => code === saved) ? saved : 'en';
const words = lang === 'en' ? {} : await fetch(`/lang/${lang}.json?v=1`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));

/** t('Slot {n}', {n: 1}) */
export const t = (text, fields = {}) => (Object.hasOwn(words, text) ? words[text] : text).replace(/\{(\w+)\}/g, (all, name) => fields[name] ?? all);
/** Translates the finished texts of a part of the page. */
export function translate(part) {
  if (lang === 'en') return;
  const walker = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.data.trim();
    if (text && Object.hasOwn(words, text)) node.data = node.data.replace(text, () => words[text]);
  }
  for (const el of part.querySelectorAll('[aria-label], [title], [placeholder]'))
    for (const name of ['aria-label', 'title', 'placeholder']) if (el.hasAttribute(name)) el.setAttribute(name, t(el.getAttribute(name)));
}

root.lang = lang;
document.querySelector('.foot > div')?.insertAdjacentHTML('beforeend', `<p><label for="language">Language</label> <select id="language">${LANGUAGES.map(([code, name]) => `<option value="${code}" lang="${code}"${code === lang ? ' selected' : ''}>${name}</option>`).join('')}</select></p>`);
translate(document.body);
delete root.dataset.wait;
document.querySelector('#language')?.addEventListener('change', ({target}) => {
  storeLanguage(SITE, target.value);
  offerAllLoops(SITE, target.value, {question: t('Change the language in all Loops?'), yes: t('Yes'), no: t('No'), remember: t('Don’t ask me again')});
  const dialog = document.querySelector('#language-all');
  if (dialog) dialog.addEventListener('close', () => location.reload());
  else location.reload();
});
