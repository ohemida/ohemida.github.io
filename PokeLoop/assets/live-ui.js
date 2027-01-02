// Shared by duels, rooms and Hardcore: asking the server, the clock, and drawing again without losing what was typed.
import {avatarMarkup} from './avatar.js';
import {bannerMarkup, nameMarkup} from './cosmetics.js';
import {t} from '../shared/assets/i18n.js';

/**
 * State of one live page. `path` answers every request with the whole state and may include `now`, the server's time.
 * `every(state)`: milliseconds between two questions to the server, or 0 for none. Hidden pages never ask.
 * `ended(before, after)`: called when an answer nobody clicked for changes the state.
 */
export function createLive({api, path, active, render, every, ended}) {
  let state = null, received = 0, polled = 0, sending = false, asking = false, turn = 0, offline = false, failures = 0;
  const text = (s) => JSON.stringify({...s, now: 0});
  function accept(next) {
    const changed = text(next) !== text(state);
    state = next;
    received = polled = performance.now();
    return changed;
  }
  async function load() {
    const mine = ++turn, next = await api(path, {});
    if (mine === turn) accept(next);
  }
  return {
    get state() { return state; },
    get offline() { return offline; },
    load,
    /** Makes a move. If the server refuses it, the page first gets the current state. */
    async send(data) {
      turn++;
      sending = true;
      try { accept(await api(path, data)); }
      catch (error) {
        await load().catch(() => {});
        if (active()) redraw(render);
        throw error;
      } finally { sending = false; }
      if (active()) redraw(render, data.action !== 'answer');
    },
    async poll() {
      const pause = state && every(state) && Math.max(every(state), failures ? Math.min(30000, 1000 * 2 ** failures) : 0);
      if (!pause || globalThis.navigator?.onLine === false || document.hidden || !active() || sending || asking || performance.now() - polled < pause - 100) return;
      const mine = turn, was = offline;
      asking = true;
      polled = performance.now();
      try {
        const next = await api(path, {});
        failures = 0;
        offline = false;
        if (mine !== turn) return;
        const before = state, changed = accept(next);
        if ((changed || was) && active()) redraw(render);
        if (changed) ended?.(before, next);
      } catch {
        failures = Math.min(5, failures + 1);
        offline = true;
        if (!was && active()) redraw(render);
      } finally { asking = false; }
    },
    seconds: (deadline) => Math.max(0, Math.ceil((deadline - state.now - performance.now() + received) / 1000)),
    clear() { turn++; state = null; offline = false; },
  };
}
/** Draws the page again. A new question starts at the top. A form for the same question keeps its text, its choices and the cursor. */
export function redraw(render, keep = true) {
  const key = () => document.querySelector('[data-live]')?.dataset.live, before = key();
  const fields = [...document.querySelectorAll('.poke-main form :is(input,select)[id]')].map((f) => [f.id, f.value]), at = document.activeElement;
  const focus = at?.id && [at.id, at.selectionStart], picked = [...document.querySelectorAll('[data-type][aria-pressed=true]')].map((b) => b.dataset.type);
  render();
  if (key() !== before) return scrollTo(0, 0);
  if (!keep) {
    if (matchMedia('(min-width:700px)').matches) document.querySelector('.game-panel input, .room-stage input')?.focus({preventScroll: true});
    return;
  }
  for (const [id, value] of fields) {
    const field = document.getElementById(id);
    if (field) field.value = value;
  }
  for (const type of picked) document.querySelector(`[data-type="${type}"]`)?.setAttribute('aria-pressed', 'true');
  const field = focus && document.getElementById(focus[0]);
  if (!field) return;
  field.focus({preventScroll: true});
  if (typeof focus[1] !== 'number') return;
  field.setSelectionRange(focus[1], focus[1]);
  field.dispatchEvent(new Event('input', {bubbles: true}));
}
export const clockText = (s) => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : s + ' s');
export const timer = (seconds) => `<span class="live-timer${seconds < 6 ? ' is-short' : ''}" id="live-timer" role="timer" aria-label="${t('Time left')}">${clockText(seconds)}</span>`;
export function tickTimer(seconds) {
  const node = document.getElementById('live-timer');
  if (!node) return;
  node.textContent = clockText(seconds);
  node.classList.toggle('is-short', seconds < 6);
}
/** A player with picture, name, title and banner. `extra` is markup for the right side. */
export const playerRow = (p, esc, {note = '', extra = '', cls = '', moving = false} = {}) =>
  `<li class="person banner-box ${cls}">${bannerMarkup(p.banner)}${avatarMarkup(p.username, null, esc, p.frame, {moving})}<span class="person-name"><span class="player-name-wrap">${nameMarkup(p.username, p, esc)}</span>${note && `<small>${note}</small>`}</span>${extra}</li>`;

/** Every question of a finished duel or Hardcore run. `people`: column titles. Rows: {name, answer, given, scores}. */
export function resultTable({people, rows, esc, fmt}) {
  const sum = (i) => rows.reduce((n, r) => n + r.scores[i], 0);
  return `<section class="run-overview" aria-label="${t('Overview')}"><h2>${t('Overview')}</h2><table><thead><tr><th scope="col">${t('Question')}</th><th scope="col">${t('Answer')}</th>${people.map((p) => `<th scope="col">${p}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r, n) => `<tr><th scope="row">${n + 1}. ${r.name}</th><td data-label="${t('Answer')}">${esc(r.answer)}</td>${people.map((p, i) => `<td data-label="${p}"${r.scores[i] && r.scores[i] === Math.max(...r.scores) ? ' class="is-best"' : ''}><strong>${fmt(r.scores[i])}</strong> <small>${esc(r.given[i])}</small></td>`).join('')}</tr>`).join('')}</tbody>
    <tfoot><tr><th scope="row" colspan="2">${t('Total')}</th>${people.map((p, i) => `<td data-label="${p}"><strong>${fmt(sum(i))}</strong></td>`).join('')}</tr></tfoot></table></section>`;
}
