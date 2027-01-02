// The Daily bonus: its card on the Daily overview and its page. GeoLoop and PokeLoop share this file.
import {dayKey} from '../../core.js';
import {plainDay, t, translateMessage} from './i18n.js';

const COPY = {
  connections: 'Sort sixteen tiles into four groups of four. Four mistakes end the board.',
  oddone: 'Three of the four belong together. Find the one that doesn’t.',
  sort: 'Put four in the right order.',
};
const PAY = {
  connections: 'Solve all four groups for 50 Loop Shards.',
  oddone: '50 Loop Shards for each one you spot.',
  sort: '50 Loop Shards for each perfect order. 25 with the clue or a partly right order.',
};
const SQUARES = ['🟨', '🟦', '🟪', '🟧'];
const ICON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2-5.6-3.1L6.4 20l1.2-6.2L3 9.5l6.3-.8z"/></svg>';

/** The boards of Connections, Odd one out and Sort. The Daily bonus and the Category loop both use them. */
export function createBoards({prefix, esc, btn, picture, next, earned, clueNote, worth, share = () => '', render, send}) {
  let picks = [], order = [], shown = null;
  const status = (kind, text) => `<p class="bonus-status" data-kind="${kind}" role="status">${text}</p>`;
  const image = (id) => (picture(id) ? `<img src="${esc(picture(id))}" alt="" decoding="async">` : '');
  // Long names get smaller letters instead of breaking inside a word.
  const label = (tile, mark = '') => `<span class="bonus-name" style="--len:${Math.max(6, ...tile.name.split(/[ -]/).map((word) => word.length))}">${mark}${esc(tile.name)}</span>`;

  function connections(g) {
    const left = g.tiles.map((tile) => tile.id);
    order = [...order.filter((id) => left.includes(id)), ...left.filter((id) => !order.includes(id))];
    picks = picks.filter((id) => left.includes(id));
    const byId = new Map(g.tiles.map((tile) => [tile.id, tile]));
    const rows = g.groups.map((x, i) => `<div class="bonus-group" data-colour="${i}"><strong>${x.found ? '✓ ' : ''}${esc(t(x.label))}</strong><span>${x.tiles.map((tile) => esc(tile.name)).join(' · ')}</span></div>`).join('');
    const say = g.answer ? status(g.answer.correct ? 'right' : 'wrong', `${g.answer.correct ? t('All four groups found.') : t('No tries left. These were the groups.')} ${earned(g)}.`) :
      status(g.last ? (g.last.correct ? 'right' : 'wrong') : 'idle', `${!g.last ? '' : g.last.correct ? t('Group found!') : g.last.oneAway ? t('One away.') : t('Not a group.')} ${t(g.mistakesLeft === 1 ? '1 mistake left.' : '{n} mistakes left.', {n: g.mistakesLeft})} <b aria-hidden="true">${'●'.repeat(g.mistakesLeft)}${'○'.repeat(4 - g.mistakesLeft)}</b>`);
    if (g.answer) return `${say}${rows}<div class="bonus-actions">${share()}${next(g)}</div>`;
    return `<p class="bonus-lead">${t('Find four that belong together.')}</p>${rows}<div class="bonus-tiles">${order.map((id) => {
      const on = picks.includes(id);
      return `<button type="button" class="bonus-tile" data-action="${prefix}:pick:${esc(id)}" aria-pressed="${on}"${!on && picks.length === 4 ? ' disabled' : ''}>${label(byId.get(id))}</button>`;
    }).join('')}</div>${say}<div class="bonus-actions">${btn(prefix + ':shuffle', t('Shuffle'), 'ghost')}${btn(prefix + ':clear', t('Clear'), 'ghost')}<button type="button" class="btn" data-action="${prefix}:submit"${picks.length === 4 ? '' : ' disabled'}>${t('Check group ({n}/4)', {n: picks.length})}</button></div>`;
  }
  function oddone(g) {
    const a = g.answer, odd = a && g.tiles.find((tile) => tile.id === g.odd);
    return `<h2 class="bonus-question">${esc(t(g.question))}</h2><div class="bonus-tiles is-large">${g.tiles.map((tile) => {
      const mark = !a ? '' : tile.id === g.odd ? 'right' : tile.id === a.given ? 'wrong' : 'plain';
      return `<button type="button" class="bonus-tile" data-action="${prefix}:odd:${esc(tile.id)}"${a ? ` data-mark="${mark}" disabled` : ''}>${image(tile.id)}${label(tile, mark === 'right' ? '✓ ' : mark === 'wrong' ? '✗ ' : '')}</button>`;
    }).join('')}</div>${a ? status(a.correct ? 'right' : 'wrong', `${a.correct ? t('Right!') : t('It was {name}.', {name: esc(odd.name)})} ${esc(g.note)}. ${earned(g)}.`) + `<div class="bonus-actions">${next(g)}</div>` :
      `<div class="extra-foot"><span>${worth(g)}</span>${btn(prefix + ':giveup', t('Give up'), 'ghost small')}</div>`}`;
  }
  function sort(g) {
    const a = g.answer, head = `<h2 class="bonus-question">${esc(t(g.label))} <small>${esc(t(g.direction))}</small></h2>`;
    if (a) return `${head}<ol class="bonus-order">${g.order.map((tile, i) => `<li data-mark="${a.given[i] === tile.id ? 'right' : 'wrong'}"><b>${i + 1}</b><span>${esc(tile.name)}</span><strong>${esc(tile.value)}</strong><i aria-label="${a.given[i] === tile.id ? t('right place') : t('wrong place')}">${a.given[i] === tile.id ? '✓' : '✗'}</i></li>`).join('')}</ol>
      ${status(a.correct ? 'right' : a.inPlace ? 'part' : 'wrong', `${a.correct ? t('Perfect order!') : t('{n} of 4 in the right place.', {n: a.inPlace})} ${earned(g)}.`)}<div class="bonus-actions">${next(g)}</div>`;
    return `<div class="bonus-prompt"><h2 class="bonus-question">${esc(t(g.label))}</h2><span class="subtle">${esc(t(g.direction))} · ${t('Tap them in order. Tap again to undo.')}</span></div><div class="bonus-tiles is-large">${g.tiles.map((tile) => {
      const at = picks.indexOf(tile.id);
      return `<button type="button" class="bonus-tile" data-action="${prefix}:pick:${esc(tile.id)}" aria-pressed="${at >= 0}">${at >= 0 ? `<b class="bonus-rank">${at + 1}</b>` : ''}${image(tile.id)}${label(tile)}${tile.id === g.first ? `<small class="bonus-first">${t('Goes first')}</small>` : ''}</button>`;
    }).join('')}</div><div class="extra-hints is-single"><button type="button" data-action="${prefix}:clue"${g.clue ? ' class="is-used" disabled' : ''}><strong>${g.clue ? '✓ ' : ''}${t('Show the first one')}</strong><small>${g.clue ? t('Used') : clueNote()}</small></button></div>
      <div class="extra-foot"><span>${worth(g)}</span><div>${btn(prefix + ':giveup', t('Give up'), 'ghost small')}<button type="button" class="btn" data-action="${prefix}:submit"${picks.length === 4 ? '' : ' disabled'}>${t('Check order')}</button></div></div>`;
  }
  /** Selections belong to one question. A new one starts empty. */
  function sync(g) {
    const key = [g.category, g.index, !!g.answer, g.tiles.length > 4 ? '' : g.tiles.map((tile) => tile.id)].join();
    if (key !== shown) picks = [];
    if (shown?.split(',')[0] !== g.category) order = g.tiles.map((tile) => tile.id);
    shown = key;
  }
  function reset() {
    picks = [];
    order = [];
    shown = null;
  }
  const focus = (selector) => document.querySelector(selector)?.focus({preventScroll: true});
  /** Handles a move on a board. Returns false for every other action. */
  async function action(name, g) {
    const [, op, id] = name.split(':');
    // Tile ids are numbers in PokeLoop and texts in GeoLoop.
    const tile = g.tiles.find((x) => String(x.id) === id)?.id;
    if (op === 'pick') {
      if (picks.includes(tile)) picks = picks.filter((x) => x !== tile);
      else if (picks.length < 4 && tile !== undefined) picks.push(tile);
      render();
      focus(`[data-action="${CSS.escape(name)}"]`);
    } else if (op === 'clear' || op === 'shuffle') {
      if (op === 'clear') picks = [];
      else for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      render();
      focus(`[data-action="${name}"]`);
    } else {
      if (op === 'odd') await send('answer', tile);
      else if (op === 'submit' && picks.length === 4) {
        const connections = g.category === 'connections';
        await send('answer', [...picks]);
        if (connections) { picks = []; render(); }
      } else if (['clue', 'giveup', 'continue'].includes(op)) await send(op);
      else return false;
      focus('.bonus-panel .bonus-actions .btn:last-child:not(:disabled), .bonus-panel .bonus-tile, .bonus-panel button.extra-side:last-child');
    }
    return true;
  }
  return {view: (g) => { sync(g); return {connections, oddone, sort}[g.category](g); }, action, reset};
}

/** `extras`: the Category loop's page (extra-ui.js), which draws every other category. `categories`: their names and texts. */
export function createBonusUI({extras, categories, loop, api, user, render, active, esc, btn, notify, paid, picture = () => '', art = ''}) {
  let data = null, error = '', loading = null, owner = null, generation = 0, loadedDay = '';
  const boards = createBoards({prefix: 'bonus', esc, btn, picture, render, send, clueNote: () => t('25 shards instead of 50'), worth: (g) => t('{n} Loop Shards available', {n: g.clue ? 25 : 50}), share: () => btn('bonus:share', t('Copy grid'), 'secondary'),
    next: (g) => (g.done ? btn('daily', t('Back to the Daily')) : btn('bonus:continue', t('Next question →'))),
    earned: (g) => (g.answer.shards ? t('+{n} Loop Shards', {n: g.answer.shards}) : t('No Loop Shards this time'))});
  const game = () => data?.game;
  const about = (id) => COPY[id] || (id === 'higherlower' ? 'Compare two and keep going. You have three lives.' : '') || categories.find((c) => c.id === id).description;
  const pay = (id) => PAY[id] || (id === 'higherlower' ? '50 Loop Shards at 5, 10 and 15 right. Three misses end the run.' : id === 'photo' ? '50 Loop Shards if you know it at once, 10 less after each miss.' : '50 Loop Shards for each right answer. Each hint costs 15.');
  // The Category loop's screens, paid in shards.
  const left = (g, hints = g.hints.length) => Math.round([50, 35, 20, 5][hints] * (1 - (g.tries?.length || 0) / (g.guesses || 1)));
  const inShards = {
    prefix: 'bonus',
    next: (g) => (g.done ? btn('daily', t('Back to the Daily'), 'extra-next') : btn('bonus:continue', t('Next question →'), 'extra-next')),
    earned: (g) => (g.answer.shards ? t('+{n} Loop Shards', {n: g.answer.shards}) : t('No Loop Shards this time')),
    worth: (g) => t('{n} Loop Shards available', {n: left(g)}),
    cost: (g) => t('−{n} Loop Shards', {n: g.guesses ? 50 / g.guesses : 15}),
    share: (g, i) => 50 - 50 / g.guesses * i,
  };
  const current = () => data && owner === user()?.id && data.day === dayKey();
  function accept(next) {
    data = next;
    owner = user()?.id;
  }
  function load() {
    const who = user()?.id, day = dayKey();
    if (!who) return Promise.resolve();
    if (owner !== who || loadedDay !== day) reset();
    if (loading) return loading;
    owner = who;
    loadedDay = day;
    error = '';
    const turn = generation;
    const valid = () => turn === generation && who === user()?.id && day === dayKey();
    loading = api('/api/daily/bonus')
      .then((next) => {
        if (valid() && next.day === day) accept(next);
        else if (valid()) error = t('Try again in a moment');
      }, (problem) => { if (valid()) error = problem.message; })
      .finally(() => { if (turn === generation) loading = null; });
    return loading;
  }
  function reset() {
    generation++;
    loading = data = owner = null;
    loadedDay = error = '';
    boards.reset();
  }
  function rollover() {
    if (!loadedDay || loadedDay === dayKey()) return false;
    reset();
    if (active()) render();
    return true;
  }
  function ensure() {
    if (current() || error || loading || !user()) return;
    if (data) reset();
    // Only redraw if the player is still looking at a page that shows the bonus.
    load().then(() => active() && render());
  }
  const shell = (badge, title, text, foot, action, label, cls = '') => `<button type="button" class="category-card hub-game-card bonus-card ${cls}" data-action="${action}">${art ? `<img class="hub-card-art" src="${art}" alt="" loading="lazy" decoding="async">` : ''}
    <div class="card-top"><span class="category-icon">${ICON}</span><span class="badge ${cls === 'is-done' ? 'done' : ''}">${badge}</span></div>
    <div class="hub-card-copy"><h3>${title}</h3><p>${text}</p><div class="card-bottom"><span><small>${foot}</small></span><strong>${label} <span aria-hidden="true">↗</span></strong></div></div></button>`;
  const problemText = () => esc(translateMessage(error)) + ' ' + t('Your Daily isn’t affected.');
  const shardCount = () => t('{n} / {max} Loop Shards', {n: data.shards, max: data.maxShards});
  function card() {
    if (!user()) return shell(t('Account'), t('Daily bonus'), t('Sign in for an extra game worth up to 150 Loop Shards. Your score and streak don’t depend on it.'), t('Free account'), 'auth-login', t('Sign in'));
    ensure();
    if (error) return shell(t('Offline'), t('Daily bonus'), problemText(), t('Try again in a moment'), 'bonus:retry', t('Retry'));
    if (!current()) return shell(t('Optional bonus'), t('Daily bonus'), t('Loading today’s bonus…'), t('Loop Shards only'), 'bonus', t('Open'));
    const g = game(), begun = g.answered || g.step;
    return shell(g.done ? t('✓ Complete') : begun ? t('In progress') : t('Optional bonus'), t('Bonus: {name}', {name: t(g.name)}), t(about(g.category)) + ' ' + t('Your score and streak stay the same.'),
      shardCount(), 'bonus', g.done ? t('View result') : begun ? t('Continue') : t('Play'), g.done ? 'is-done' : '');
  }
  const panel = (title, text, action) => `<section class="panel bonus-panel"><h1>${title}</h1><p>${text}</p><div class="bonus-actions">${action}${btn('daily', t('← Daily'), 'ghost')}</div></section>`;
  function view() {
    if (!user()) return panel(t('Daily bonus'), t('Sign in to play today’s bonus and earn Loop Shards.'), btn('auth-login', t('Sign in')));
    ensure();
    if (error) return panel(t('Daily bonus'), problemText(), btn('bonus:retry', t('Retry')));
    if (!current()) return panel(t('Daily bonus'), t('Loading today’s bonus…'), '');
    const g = game();
    return `<section class="bonus-page"><div class="game-heading"><div><span class="mode-label">${ICON} ${t('Daily bonus')}</span><h1>${esc(t(g.name))}</h1>
        <p class="subtle round-meta">${g.category === 'higherlower' ? `<span class="duel-stats"><b>${t('{n} / {total} right', {n: g.scores.length, total: g.total})}</b><b>◆ ${shardCount()}</b></span>` : g.total > 1 ? t('Question {n} / {total}', {n: g.index + 1, total: g.total}) + ' · ' : ''}${g.category === 'higherlower' ? '' : shardCount()}${g.level ? ` <span class="difficulty ${g.level.toLowerCase()}">${t(g.level)}</span>` : ''}</p></div></div>
      <section class="game-panel bonus-panel${COPY[g.category] ? '' : ' extra-panel'}" data-bonus="${g.category}" data-category="${g.category}" aria-label="${esc(t(g.name))}">${COPY[g.category] ? boards.view(g) : extras().board(g, inShards)}</section><p class="subtle bonus-pay">${t(pay(g.category))}</p></section>`;
  }
  async function send(action, value) {
    if (rollover() || !current()) return;
    const before = game(), turn = generation;
    const valid = () => turn === generation && current();
    try {
      const reply = await api('/api/daily/bonus/action', {action, value, day: data.day, step: game().step});
      if (!valid()) return;
      accept(reply);
      if (!COPY[before.category]) extras().moved(before);
      if (reply.rewards) paid(reply);
      if (reply.earned) notify(t('+{n} Loop Shards', {n: reply.earned}));
    } catch (problem) {
      if (!valid()) return;
      // Another tab or a new day moved the bonus on: show its current state.
      if (/reload/i.test(problem.message)) {
        reset();
        await load();
        if (active()) render();
        return;
      }
      throw problem;
    } finally {
      if (turn === generation && !rollover() && active()) render();
    }
    if (valid() && active() && !COPY[before.category]) extras().focusNext(game());
  }
  async function action(name) {
    const op = name.split(':')[1], g = game();
    if (op === 'retry') {
      reset();
      await load();
      return render();
    }
    if (!g) return;
    if (op === 'share') {
      const text = `${loop} · ${t('Connections')} ${plainDay(data.day)} · ${g.groups.filter((x) => x.found).length}/4\n${g.grid.map((row) => row.map((i) => SQUARES[i]).join('')).join('\n')}\nhttps://dailyloops.net/${loop}/`;
      try { await navigator.clipboard.writeText(text); return notify(t('Grid copied')); } catch { return prompt(t('Copy your grid'), text); }
    }
    if (COPY[g.category]) return boards.action(name, g);
    if (['answer', 'giveup', 'hint', 'skip', 'continue'].includes(op) && (op !== 'continue' || g.answer)) await send(op, name.split(':')[2]);
  }
  /** A typed answer. Its form sends plain "answer" and "giveup" actions. */
  const typed = (action, value) => (game() && !COPY[game().category] ? send(action, value) : undefined);
  return {card, view, action, typed, reset, load, rollover};
}
