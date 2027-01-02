// The language of AniLoop, GameLoop and ToonLoop. GeoLoop and PokeLoop use i18n.js.
import en from '../../assets/locale-en.json' with {type: 'json'};
import {LOOP, MORE_LANGUAGES} from '../../assets/loop.js';
import {offerAllLoops, storedLanguage, storeLanguage} from './language-all.js';

// English is always here, because every missing text falls back to it. The others load when a player uses them.
const messages = {en};
const files = {
  de: () => import('../../assets/locale-de.json', {with: {type: 'json'}}),
  es: () => import('../../assets/locale-es.json', {with: {type: 'json'}}),
  'pt-BR': () => import('../../assets/locale-pt-BR.json', {with: {type: 'json'}}),
  fr: () => import('../../assets/locale-fr.json', {with: {type: 'json'}}),
  ...Object.fromEntries(MORE_LANGUAGES.map(([code, , load]) => [code, load])),
};
const englishKeys = new Map(Object.entries(en).map(([key, phrase]) => [phrase, key]));
const LEGACY_KEY = LOOP + '-language';
let active = 'en';
export const languageOptions = [
  ['en', 'English'],
  ['de', 'Deutsch'],
  ['es', 'Español'],
  ['pt-BR', 'Português (Brasil)'],
  ['fr', 'Français'],
  ...MORE_LANGUAGES.map(([code, name]) => [code, name]),
];

export function chooseLanguage(languages = []) {
  for (const candidate of languages) {
    const code = String(candidate).toLowerCase().split('-')[0];
    const supported = languageOptions.find(([value]) => value.toLowerCase().split('-')[0] === code);
    if (supported) return supported[0];
  }
  return 'en';
}
export const directionFor = (language) => (/^(?:ar|fa|he|ur)(?:-|$)/i.test(language) ? 'rtl' : 'ltr');
export const getLanguage = () => active;

const known = (language) => language === 'en' || Object.hasOwn(files, language);
/** Loads the texts and switches to them. Without a connection the page stays in English. */
export async function applyLanguage(language, root = globalThis.document?.documentElement) {
  const wanted = known(language) ? language : chooseLanguage([language]);
  if (!messages[wanted]) {
    try {
      messages[wanted] = (await files[wanted]()).default;
    } catch {}
  }
  active = messages[wanted] ? wanted : 'en';
  if (root) {
    root.lang = active;
    root.dir = directionFor(active);
  }
  return active;
}
/** English, until the player picks another language in this browser. */
export async function initLanguage() {
  let saved = storedLanguage(LOOP);
  try {
    if (!known(saved)) saved = globalThis.localStorage?.getItem(LEGACY_KEY);
  } catch {}
  return applyLanguage(known(saved) ? saved : 'en');
}
export async function saveLanguage(language) {
  const selected = await applyLanguage(language);
  storeLanguage(LOOP, selected);
  return selected;
}
/** After a change: should the other Loops follow? */
export const offerLanguage = () => offerAllLoops(LOOP, active, {question: t('language.all'), yes: t('language.all.yes'), no: t('language.all.no'), remember: t('language.all.remember')});
export function t(key, fields = {}) {
  const phrase = Object.hasOwn(messages[active], key) ? messages[active][key] : Object.hasOwn(en, key) ? en[key] : String(key ?? '');
  return phrase.replace(/\{(\w+)\}/g, (original, name) =>
    Object.hasOwn(fields, name) ? String(fields[name]) : original,
  );
}
// Server messages keep their English wire format. Match only known templates.
const templates = Object.entries(en)
  .filter(([key, text]) => key.startsWith('server.') && text.includes('{'))
  .map(([key, text]) => ({
    key,
    fields: [...text.matchAll(/\{(\w+)\}/g)].map(([, name]) => name),
    pattern: new RegExp('^' + text.split(/\{\w+\}/).map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$'),
  }));
export function localize(phrase) {
  const key = englishKeys.get(phrase);
  if (key) return t(key);
  if (active !== 'en' && typeof phrase === 'string') {
    for (const template of templates) {
      const match = template.pattern.exec(phrase);
      if (match) return t(template.key, Object.fromEntries(template.fields.map((name, i) => [name, match[i + 1]])));
    }
  }
  return phrase;
}
