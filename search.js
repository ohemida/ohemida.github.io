// Title search across all loops. The index (search.json) loads on first open.
const LOOP_INFO = {
  AniLoop: {href: 'AniLoop/', accent: '#e5223f'},
  GameLoop: {href: 'GameLoop/', accent: '#2f80ed'},
  ToonLoop: {href: 'ToonLoop/', accent: '#e8870e'},
  GeoLoop: {href: 'GeoLoop/', accent: '#49e5ac'},
  PokeLoop: {href: 'PokeLoop/', accent: '#b493ff'},
};
const MAX = 30;
const dialog = document.querySelector('#search');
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
  loading ||= fetch('search.json?v=6')
    .then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })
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
      status.textContent = 'The search could not load. Check your connection and try again.';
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
    status.textContent = index ? `Search ${index.length.toLocaleString('en')} anime, games, cartoons and countries.` : 'Loading…';
    return;
  }
  if (!index) {
    status.textContent = 'Loading…';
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
    ? `${hits.length.toLocaleString('en')} result${hits.length === 1 ? '' : 's'}${hits.length > MAX ? `, showing the first ${MAX}` : ''}.`
    : 'Not in any loop yet.';
  for (const [, item] of hits.slice(0, MAX)) {
    const info = LOOP_INFO[item.loop];
    if (!info) continue;
    const a = el('a', 'result');
    a.href = item.loop === 'GeoLoop' ? info.href + '#library?q=' + encodeURIComponent(item.title) : info.href;
    a.style.setProperty('--accent', info.accent);
    const text = el('span', 'result-text');
    text.append(el('strong', null, item.title));
    const alias = item.loop === 'GeoLoop' ? item.aliases[0] : item.aliases.find((x) => x !== item.title);
    const meta = item.loop === 'GeoLoop' && alias ? 'Capital · ' + alias : [alias, item.year].filter(Boolean).join(' · ');
    if (meta) text.append(el('small', null, meta));
    a.append(text, el('span', 'result-loop', item.loop));
    const li = el('li');
    li.append(a);
    list.append(li);
  }
}

export function openSearch() {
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
document.querySelectorAll('[data-search]').forEach((b) => b.addEventListener('click', openSearch));
document.addEventListener('keydown', (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
  if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
    e.preventDefault();
    openSearch();
  }
});

const resetTime = document.querySelector('#reset-time');
function updateResetTime() {
  const remaining = 86400 - Math.floor(Date.now() / 1000) % 86400;
  const parts = [Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60];
  resetTime.textContent = parts.map((n) => String(n).padStart(2, '0')).join(':');
}
updateResetTime();
setInterval(updateResetTime, 1000);
