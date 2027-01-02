// The Media pool page: counters, search, filters, a picture grid with pages, and a window with the details.
// GeoLoop and PokeLoop share this file; library-ui.js says what they show. The page answers its own clicks.
import {t} from './i18n.js';

const PAGE = 48;
/** `config` is read on every draw, so texts and entries follow the language. See library-ui.js for its fields. */
export function createPool({esc, fmt, config}) {
  const fresh = () => ({query: '', chip: '', select: '', sort: config().sorts[0][0]});
  let filter = null, page = 1;
  const button = (attribute, label, cls, extra = '') => `<button type="button" class="${cls}" ${attribute} ${extra}>${label}</button>`;
  const select = (id, label, options) => `<label class="pool-select"><span>${label}</span><select data-pool-select="${id}">${options.map(([value, text]) =>
    `<option value="${esc(value)}"${value === filter[id] ? ' selected' : ''}>${esc(text)}</option>`).join('')}</select></label>`;

  function selects() {
    const {select: own, sorts} = config();
    return select('select', own.label, [['', own.all], ...own.options(filter)]) + select('sort', t('Sort'), sorts);
  }
  const chips = () => [['', t('All')], ...config().chips].map(([id, label]) =>
    button(`data-pool-chip="${esc(id)}"`, esc(label), 'pool-chip' + (filter.chip === id ? ' selected' : ''), `aria-pressed="${filter.chip === id}"`)).join('');
  function card(item) {
    const {id, title, picture, badge, line, meta} = config().card(item);
    return `<button type="button" class="pool-card" data-pool-open="${esc(id)}"><span class="pool-cover">${picture}${badge ? `<span class="pool-score">${esc(badge)}</span>` : ''}</span><span class="pool-card-copy"><strong>${esc(title)}</strong><small>${esc(line)}</small><span class="pool-card-meta">${esc(meta)}</span></span></button>`;
  }
  function pagination(pages) {
    if (pages < 2) return '';
    const numbers = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
    return `<nav class="library-pagination" aria-label="${t('Pages')}">${button(`data-pool-page="${page - 1}"`, '‹', 'btn ghost small', `aria-label="${t('Previous page')}"${page < 2 ? ' disabled' : ''}`)}${numbers.map((n, i) =>
      (i && n - numbers[i - 1] > 1 ? '<span class="page-gap">…</span>' : '') + button(`data-pool-page="${n}"`, n, 'btn ghost small page-number' + (n === page ? ' selected' : ''), n === page ? 'aria-current="page"' : '')).join('')}${
      button(`data-pool-page="${page + 1}"`, '›', 'btn ghost small', `aria-label="${t('Next page')}"${page >= pages ? ' disabled' : ''}`)}</nav>`;
  }
  function results() {
    const found = config().find(filter), pages = Math.max(1, Math.ceil(found.length / PAGE));
    page = Math.min(Math.max(1, page), pages);
    const clear = (cls) => button('data-pool-clear', t('Clear filters'), cls);
    return `<p class="pool-results-count" role="status">${config().count(found.length)}${pages > 1 ? ' ' + t('· page {page} of {pages}', {page, pages}) : ''}${filter.query.trim() || filter.chip || filter.select ? ' · ' + clear('link-button') : ''}</p>
      <div class="pool-grid">${found.slice((page - 1) * PAGE, page * PAGE).map(card).join('') || `<div class="library-empty"><h3>${t('Nothing found')}</h3><p>${t('Try another name, or fewer filters.')}</p>${clear('btn ghost small')}</div>`}</div>${pagination(pages)}`;
  }
  function draw() {
    const pool = document.querySelector('.pool');
    if (!pool) return;
    const active = pool.contains(document.activeElement) ? document.activeElement : null;
    const mark = active && [...active.attributes].find(({name}) => name.startsWith('data-pool-'));
    pool.querySelector('.pool-selects').innerHTML = selects();
    pool.querySelector('.pool-chips').innerHTML = chips();
    pool.querySelector('.pool-results').innerHTML = results();
    if (mark && !active.isConnected) (pool.querySelector(`[${mark.name}="${CSS.escape(mark.value)}"]:not(:disabled)`) || pool.querySelector('[data-pool-search]')).focus({preventScroll: true});
  }
  function open(id) {
    const {id: key, title, label, line, tags, cover, body} = config().details(id), box = document.querySelector('.pool-detail');
    box.dataset.shown = key;
    box.innerHTML = `<div class="pool-detail-hero"><div class="pool-detail-cover">${cover}</div><div class="pool-detail-head"><span class="mode-label">${esc(label)}</span><h2 id="pool-detail-title">${esc(title)}</h2><p class="subtle">${esc(line)}</p><div class="pool-genres">${tags.map((tag) => `<span>${esc(tag)}</span>`).join('')}</div></div></div>
      ${button('data-pool-close', '✕', 'pool-detail-close', `aria-label="${t('Close')}"`)}<div class="pool-detail-body">${body}<div class="pool-detail-actions">${button('data-pool-close', t('Close'), 'btn secondary small')}</div></div>`;
    if (!box.open) box.showModal();
    box.scrollTop = 0;
    box.querySelector('.pool-detail-close').focus({preventScroll: true});
  }
  const change = (patch) => { filter = {...filter, ...patch}; page = 1; draw(); };

  if (globalThis.document) {
    document.addEventListener('click', ({target}) => {
      if (target.matches?.('.pool-detail')) return target.close();
      const hit = target.closest?.('.pool button');
      if (!hit) return;
      const {poolChip, poolPage, poolOpen} = hit.dataset;
      if (poolChip !== undefined) change({chip: poolChip, select: config().select.resets ? '' : filter.select});
      else if (poolOpen) open(poolOpen);
      else if ('poolClear' in hit.dataset) { filter = fresh(); document.querySelector('[data-pool-search]').value = ''; change({}); }
      else if ('poolClose' in hit.dataset) {
        const box = document.querySelector('.pool-detail');
        box.close();
        document.querySelector(`[data-pool-open="${CSS.escape(box.dataset.shown)}"]`)?.focus({preventScroll: true});
      } else if (poolPage) {
        page = Number(poolPage);
        draw();
        document.querySelector('.pool-toolbar').scrollIntoView({block: 'start'});
      }
    });
    document.addEventListener('input', ({target}) => { if (target.matches?.('[data-pool-search]') && target.value !== filter.query) change({query: target.value}); });
    document.addEventListener('change', ({target}) => { if (target.dataset?.poolSelect) change({[target.dataset.poolSelect]: target.value}); });
  }
  return {
    route(params) {
      filter = {...fresh(), query: (params.get('q') || '').slice(0, 60)};
      page = 1;
    },
    view() {
      filter ??= fresh();
      const {title, totals, search} = config();
      return `<div class="pool"><section class="pool-heading"><div><h1>${title}</h1><p>${t('Heads-up: this page shows answers.')}</p></div>
        <div class="pool-totals">${totals.map(([n, label]) => `<div><strong>${fmt(n)}</strong><span>${label}</span></div>`).join('')}</div></section>
        <div class="pool-toolbar"><div class="pool-search-field"><span aria-hidden="true">⌕</span><input type="search" data-pool-search="" value="${esc(filter.query)}" maxlength="60" autocomplete="off" spellcheck="false" placeholder="${search}" aria-label="${search}"></div><div class="pool-selects">${selects()}</div></div>
        <div class="pool-chips" role="group" aria-label="${t('Filter')}">${chips()}</div><div class="pool-results">${results()}</div>
        <dialog class="pool-detail" aria-labelledby="pool-detail-title"></dialog></div>`;
    },
  };
}
export const poolFacts = (rows) => `<dl class="pool-facts">${rows.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
