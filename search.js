// Title search across all loops. The index (search.json) loads on first open.
import {packedData} from '/GeoLoop/shared/assets/packed-data.js';
import {LOOPS} from '/GeoLoop/shared/assets/loops.js';
import {lang, t, translate} from './lang.js';
const MAX = 30;
const dialog = document.createElement('dialog');
dialog.className = 'search';
dialog.setAttribute('aria-label', 'Search titles and countries');
dialog.innerHTML = `<div class="search-bar">
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
    <input type="search" placeholder="Find a title or country" aria-label="Title or country" autocomplete="off" spellcheck="false">
    <button type="button" class="search-close" aria-label="Close search">Esc</button>
  </div><p id="search-status" class="search-status" role="status"></p><ul id="search-results" class="search-results"></ul>`;
translate(dialog);
dialog.setAttribute('aria-label', t('Search titles and countries'));
document.body.append(dialog);
const input = dialog.querySelector('input');
const list = dialog.querySelector('#search-results');
const status = dialog.querySelector('#search-status');
let index = null,
  loading = null;

const fold = (s) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

function load() {
  loading ||= packedData('/search.json.gz?v=f4cef5dc6a', url => fetch(url, {cache:'force-cache'}))
    .then((data) => {
      index = data.items.map(([loop, title, aliases = [], year]) => ({
        loop: data.loops[loop],
        title,
        aliases,
        year,
        keys: [title, ...aliases].map(fold),
      }));
      render();
    })
    .catch(() => {
      loading = null;
      status.textContent = t('The search could not load. Check your connection and try again.');
    });
  return loading;
}

function score(item, q, words) {
  let best = 0;
  item.keys.forEach((key, i) => {
    let s = 0;
    if (key === q) s = 100;
    else if (key.startsWith(q)) s = 80;
    else if (key.includes(' ' + q)) s = 60;
    else if (words.every((w) => key.includes(w))) s = 40;
    if (s && i > 0) s -= 5;
    best = Math.max(best, s);
  });
  return best;
}

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

function render() {
  const q = fold(input.value);
  list.replaceChildren();
  if (!q) {
    status.textContent = index ? t('Search {n} anime, games, cartoons, countries and Pokémon.', {n: index.length.toLocaleString(lang)}) : t('Loading…');
    return;
  }
  if (!index) {
    status.textContent = t('Loading…');
    return;
  }
  const words = q.split(' ');
  const hits = [];
  for (const item of index) {
    const s = score(item, q, words);
    if (s) hits.push([s, item]);
  }
  hits.sort((a, b) => b[0] - a[0] || a[1].title.localeCompare(b[1].title));
  status.textContent = hits.length
    ? t(hits.length === 1 ? '1 result.' : hits.length > MAX ? '{n} results, showing the first {max}.' : '{n} results.', {n: hits.length.toLocaleString(lang), max: MAX})
    : t('Not in any loop yet.');
  for (const [, item] of hits.slice(0, MAX)) {
    const info = LOOPS.find(({name}) => name === item.loop);
    if (!info) continue;
    const a = el('a', 'result');
    a.href = `/${info.name}/#library?q=${encodeURIComponent(item.title)}`;
    a.style.setProperty('--result', info.accent);
    const text = el('span', 'result-text');
    text.append(el('strong', null, item.title));
    const alias = item.loop === 'GeoLoop' ? item.aliases[0] : item.aliases.find((x) => x !== item.title);
    const meta = item.loop === 'GeoLoop' && alias ? t('Capital · {name}', {name: alias}) : [alias, item.year].filter(Boolean).join(' · ');
    if (meta) text.append(el('small', null, meta));
    a.append(text, el('span', 'result-loop', item.loop));
    const li = el('li');
    li.append(a);
    list.append(li);
  }
}

function openSearch() {
  if (!dialog.open) dialog.showModal();
  input.focus();
  input.select();
  render();
  load();
}

input.addEventListener('input', () => {
  render();
  if (!index) load();
});
dialog.querySelector('.search-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    dialog.close();
  }
});
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});
document.addEventListener('click', (e) => { if (e.target.closest('[data-search]')) openSearch(); });
document.addEventListener('keydown', (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
  if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
    e.preventDefault();
    openSearch();
  }
});
