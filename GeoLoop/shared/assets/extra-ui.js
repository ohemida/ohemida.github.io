// The "More categories" of the Category loop. GeoLoop and PokeLoop share this file.
import {createBoards} from './bonus-ui.js';
import {t} from './i18n.js';

export function hintButtons(g,esc,fmt,action='extra:hint',price) {
  if (g.answer || !g.hintNames.length) return '';
  const cost = price || t('−{n} points', {n: fmt(g.hintCost ?? g.worth / 4)});
  return `<div class="extra-hints" aria-live="polite">${g.hintNames.map((name, i) => {
    const used = g.hints.length > i, locked = g.hints.length < i;
    return `<button type="button" data-action="${action}"${used ? ' class="is-used"' : ''}${used || locked ? ' disabled' : ''}><strong>${used ? '✓ ' : ''}${esc(t(name))}</strong><small${used ? ' class="extra-hint-text"' : ''}>${used ? esc(t(g.hints[i] || 'Used')) : locked ? t('Use the first hint first') : cost}</small></button>`;
  }).join('')}</div>`;
}

const PATHS = {
  photo: 'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  anthem: 'M9 18V5l11-2v13 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  silhouette: 'M12 3a5 5 0 0 1 3 9c4 1 6 4 6 9H3c0-5 2-8 6-9a5 5 0 0 1 3-9',
  zoom: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6 M7 10h6 M10 7v6',
  shuffle: 'M3 7h4l10 10h4 M3 17h4l3-3 M14 10l3-3h4 M18 4l3 3-3 3 M18 14l3 3-3 3',
  scramble: 'M4 5h7v7H4z M13 12h7v7h-7z M15 5h4v4 M9 19H5v-4',
  debut: 'M5 21V4 M5 5h13l-3 4 3 4H5',
  matchups: 'M5 4l14 14 M19 4L5 18 M3 15l5 5 M21 15l-5 5',
  sort: 'M4 6h16 M4 12h11 M4 18h6',
  higherlower: 'M8 20V5 M4 9l4-4 4 4 M16 4v15 M12 15l4 4 4-4',
  connections: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
  oddone: 'M9 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M21 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M9 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M15 14h6v6h-6z',
};
export const EXTRA_ICONS = PATHS;

/** One sound for the whole page. It never starts by itself and stops as soon as its controls are gone. */
function createPlayer({esc, read, save}) {
  const PLAY = 'M8 5l11 7-11 7z', PAUSE = 'M7 5h4v14H7z M14 5h4v14h-4z', VOLUME = 'extra-volume';
  const time = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  let sound = null, source = '', failed = false, adjustable = true;
  const box = () => document.querySelector('.extra-audio');
  const length = () => (Number.isFinite(sound.duration) ? sound.duration : 0);
  const label = () => (failed ? t('The sound could not be loaded. Press play to try again.') : `${time(sound.currentTime)} / ${time(length())}`);
  function sync() {
    const at = box();
    if (!at) return sound.pause();
    at.classList.toggle('is-playing', !sound.paused);
    const button = at.querySelector('button'), seek = at.querySelector('[data-audio=seek]');
    button.setAttribute('aria-label', sound.paused ? t('Play') : t('Pause'));
    button.querySelector('path').setAttribute('d', sound.paused ? PLAY : PAUSE);
    seek.max = length() || 1;
    seek.value = sound.currentTime;
    seek.setAttribute('aria-valuetext', label());
    at.querySelector('.extra-time').textContent = label();
  }
  function toggle() {
    if (!sound.paused) return sound.pause();
    if (failed) sound.load();
    failed = false;
    // Leaving the question while the file loads also ends up here.
    sound.play().catch((problem) => { if (problem.name === 'NotSupportedError') failed = true; sync(); });
  }
  function setUp() {
    sound = new Audio();
    sound.preload = 'metadata';
    const saved = parseFloat(read(VOLUME));
    sound.volume = saved >= 0 && saved <= 1 ? saved : .8;
    // On an iPhone only its own buttons change the volume.
    const probe = sound.volume;
    sound.volume = .5;
    adjustable = sound.volume === .5;
    sound.volume = probe;
    for (const type of ['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata']) sound.addEventListener(type, sync);
    sound.addEventListener('error', () => { failed = true; sync(); });
    addEventListener('hashchange', () => sound.pause());
    addEventListener('pagehide', () => sound.pause());
    document.addEventListener('click', (event) => { if (event.target.closest('[data-audio=play]')) toggle(); });
    document.addEventListener('input', ({target}) => {
      if (target.dataset.audio === 'seek') sound.currentTime = Number(target.value);
      if (target.dataset.audio === 'volume') save(VOLUME, String(sound.volume = target.value / 100));
    });
  }
  return (url) => {
    if (!sound) setUp();
    if (source !== url) {
      sound.pause();
      failed = false;
      sound.src = source = url;
    }
    const playing = !sound.paused;
    return `<div class="extra-audio${playing ? ' is-playing' : ''}"><div class="extra-stage"><span class="extra-bars" aria-hidden="true">${'<i></i>'.repeat(9)}</span>
      <button type="button" class="extra-play" data-audio="play" aria-label="${playing ? t('Pause') : t('Play')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${playing ? PAUSE : PLAY}"/></svg></button>
      <span class="extra-bars" aria-hidden="true">${'<i></i>'.repeat(9)}</span></div>
      <input type="range" data-audio="seek" min="0" max="${length() || 1}" step="0.1" value="${sound.currentTime}" aria-label="${t('Position')}" aria-valuetext="${esc(label())}">
      <div class="extra-sound"><span class="extra-time">${esc(label())}</span>${adjustable ? `<label><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z M16 9a4 4 0 0 1 0 6 M18.5 6a8 8 0 0 1 0 12"/></svg><input type="range" data-audio="volume" min="0" max="100" value="${Math.round(sound.volume * 100)}" aria-label="${t('Volume')}"></label>` : ''}</div></div>`;
  };
}

export function createExtraUI({categories, api, user, render, active, esc, btn, fmt, read, save, picture = () => '', rules = () => '', answerBox, screens: more = {}}) {
  const byId = new Map(categories.map((c) => [c.id, c]));
  const player = createPlayer({esc, read, save});
  let data = null, last = null, zoomed = null, generation = 0;
  const game = () => data?.game;
  const slot = (id) => 'extra:' + id;
  // Best score and number of rounds for the cards. Kept on this device, apart for every account.
  const statsKey = () => 'extra-stats:' + (user()?.id || 'guest');
  function stats() {
    try { return JSON.parse(read(statsKey())) || {}; } catch { return {}; }
  }
  function accept(id, next) {
    data = next;
    if (next.token) save(slot(id), next.token);
    const g = next.game;
    save(statsKey(), JSON.stringify({...stats(), [id]: {best: next.best, rounds: next.rounds, number: next.number, going: !g.done && g.step > 0}}));
  }
  const ask = (id, more = {}) => api('/api/extra', {category: id, ...more, ...(user() ? {} : {token: read(slot(id))})});
  async function load(id) {
    const turn = ++generation, owner = user()?.id;
    data = last = zoomed = null;
    const next = await ask(id);
    return () => {
      if (turn === generation && owner === user()?.id) accept(id, next);
    };
  }
  async function send(action, value) {
    const g = game(), id = g.category, turn = generation, owner = user()?.id;
    const current = () => turn === generation && owner === user()?.id;
    try {
      const next = await ask(id, {action, value, step: g.step, round: data.number});
      if (!current()) return;
      if (active(id)) last = zoomed = g;
      accept(id, next);
    } catch (problem) {
      if (!current()) return;
      if (/another tab/.test(problem.message)) {
        const fresh = await ask(id);
        if (!current()) return;
        accept(id, fresh);
      }
      throw problem;
    } finally {
      if (current() && active(id)) render();
    }
    if (!current() || !active(id)) return;
    if (['next-round', 'restart'].includes(action)) scrollTo(0, 0);
    focusNext(game());
  }
  function focusNext(g) {
    // After a miss a mouse user types on. On a phone the keyboard would cover the picture.
    const again = g?.tries?.length && !g.answer && matchMedia('(pointer:fine)').matches ? ', .extra-panel form input' : '';
    document.querySelector('.extra-panel .extra-next, .extra-panel .bonus-actions .btn:last-child:not(:disabled), .extra-panel button.extra-side:last-child' + again)?.focus({preventScroll: true});
  }
  const status = (kind, text) => `<p class="bonus-status" data-kind="${kind}" role="status">${text}</p>`;
  const nextLoop = (g) => (g.done ? btn('extra:next-round', t('⟳ Next loop round'), 'extra-next') : btn('extra:continue', t('Next question →'), 'extra-next'));
  const earnedLoop = (g) => (g.scores.at(-1) ? t('+{n} points', {n: fmt(g.scores.at(-1))}) : t('No points this time'));
  const boards = createBoards({prefix: 'extra', esc, btn, picture, next: nextLoop, earned: earnedLoop, render, send, clueNote: () => t('half the points'), worth: (g) => t('{n} points available', {n: fmt([2000, 3000, 5000][g.index] / (g.clue ? 2 : 1))})});

  // How this page pays: points in the Category loop. The Daily bonus draws the same screens with its own actions and shards.
  const inPoints = {prefix: 'extra', next: nextLoop, earned: earnedLoop, cost: () => '', worth: (g) => t('{n} points available', {n: fmt(g.left ?? g.worth * (1 - g.hints.length / 4))}), share: (g, i) => g.worth - g.worth / g.guesses * i};
  let pay = inPoints;
  const next = (g) => pay.next(g), earned = (g) => pay.earned(g), worth = (g) => pay.worth(g);
  const hints=g=>hintButtons(g,esc,fmt,pay.prefix+':hint',pay.cost(g));
  const verdict = (g) => status(g.answer.correct ? 'right' : 'wrong', `${t(g.answer.correct ? 'Right! {name}.' : 'The answer: {name}.', {name: esc(t(g.answer.name))})} ${earned(g)}.${g.answer.given && !g.answer.correct ? ' ' + t('You said {name}.', {name: esc(t(g.answer.given))}) : ''}`);
  const link = (url, text) => (/^https:/.test(url) ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>` : esc(text));
  const credit = (g) => {
    const c = g.answer.credit;
    return c ? `<p class="extra-credit">${g.prompt.audio ? t('Recording') : t('Photo')}: ${esc(c.author || t('unknown author'))}, ${c.licence === 'Public domain' ? t('public domain') : link(c.licenceUrl, c.licence)}, ${esc(t(c.changed))}. ${link(c.source, t('Source on Wikimedia Commons'))}</p>` : '';
  };
  const after = (g) => `${verdict(g)}<p class="extra-note">${esc(g.answer.note)}</p>${credit(g)}<div class="bonus-actions">${next(g)}</div>`;
  /** Several guesses: what each one pays, the misses so far, and a way to give one up for a better view. */
  function guesses(g) {
    if (!g.guesses) return '';
    const missed = g.tries.length, names = g.tries.filter(Boolean), share = g.worth / g.guesses;
    return `<ol class="extra-guesses" aria-label="${pay === inPoints ? t('Points for each guess') : t('Loop Shards for each guess')}">${Array.from({length: g.guesses}, (_, i) => {
      const state = i < missed ? 'missed' : i > missed ? '' : !g.answer ? 'now' : g.answer.correct ? 'right' : 'missed';
      return `<li${state ? ` data-state="${state}"` : ''}${state === 'now' ? ' aria-current="step"' : ''}><span class="sr-only">${state === 'missed' ? t('Missed:') + ' ' : state === 'right' ? t('Right:') + ' ' : ''}</span>${fmt(pay.share(g, i))}</li>`;
    }).join('')}</ol>${names.length ? `<p class="extra-misses" role="status"><span class="sr-only">${t('Wrong guesses:')} </span>${names.map((name) => `<span>✗ ${esc(t(name))}</span>`).join(' ')}</p>` : ''}${
      !g.answer && missed < g.guesses - 1 ? `<div class="extra-hints is-single"><button type="button" data-action="${pay.prefix}:skip"><strong>${t('Zoom out')}</strong><small>${pay.cost(g) || t('Uses one guess, −{n} points', {n: fmt(share)})}</small></button></div>` : ''}`;
  }
  // A typed answer uses the site's own form. Its buttons send plain "answer" and "giveup" actions.
  function countryButtons(g) {
    // Older rounds still use the country search.
    if (!g.countries) return answerBox(worth(g));
    return `<div class="bonus-tiles is-large extra-choices">${g.countries.map(({name, label}) => {
      const missed = g.tries?.includes(name);
      return `<button type="button" class="bonus-tile" data-action="extra:answer:${esc(name)}"${missed ? ' disabled data-mark="wrong"' : ''}>${esc(label)}</button>`;
    }).join('')}</div><div class="extra-foot"><span>${worth(g)}</span>${btn('extra:giveup', t('Give up'), 'ghost small')}</div>`;
  }
  const typed = (g, picture) => `${picture}${guesses(g)}${g.answer ? after(g) : hints(g) + countryButtons(g)}`;
  const alt = (g) => (g.answer ? t('Flag of {name}', {name: esc(g.answer.name)}) : g.category === 'zoom' ? t('Close-up of a flag') : t('A flag cut into nine mixed-up tiles'));
  // A hint rules choices out. They stay in their place, greyed, so the others don't move.
  let full = null;
  const allChoices = ({name, choices}) => (full?.name === name && full.choices.length >= choices.length ? full : (full = {name, choices})).choices;
  const screens = {
    photo(g) {
      // Zoom out from the view before the last move, once.
      const p = g.prompt, from = zoomed?.category === 'photo' && zoomed.index === g.index && !zoomed.done ? zoomed.prompt.zoom : p.zoom;
      zoomed = null;
      return typed(g, `<div class="extra-flag is-photo" style="--ratio:${p.ratio}"><img src="${esc(p.image)}" alt="${g.answer ? esc(g.answer.name) : t('A detail of a photo')}" style="--from:${from};transform-origin:${p.x}% ${p.y}%;transform:scale(${p.zoom})"></div>`);
    },
    anthem: (g) => typed(g, `${g.prompt.image ? `<img class="extra-anthem-flag" src="${esc(g.prompt.image)}" alt="${t('Flag of {name}', {name: esc(g.answer.name)})}">` : ''}${player(g.prompt.audio)}`),
    zoom(g) {
      const p = g.prompt;
      return typed(g, `<div class="extra-flag" style="--ratio:${p.ratio}"><img src="${esc(p.image)}" alt="${alt(g)}" style="transform-origin:${p.x}% ${p.y}%;transform:scale(${p.zoom})"></div>`);
    },
    shuffle(g) {
      const p = g.prompt;
      return typed(g, `<div class="extra-flag is-cut${g.answer ? ' is-whole' : ''}" style="--ratio:${p.ratio}" role="img" aria-label="${alt(g)}">${p.order.map((n) =>
        `<i style="background-image:url('${esc(p.image)}');background-position:${n % 3 * 50}% ${Math.floor(n / 3) * 50}%"></i>`).join('')}</div>`);
    },
    // The picture is drawn into the page, so its address can't give the answer away.
    silhouette: (g) => typed(g, `<div class="extra-silhouette${g.answer ? ' is-open' : ''}"><svg viewBox="0 0 200 200" role="img" aria-label="${g.answer ? esc(g.answer.name) : t('A black silhouette')}"><path d="${esc(g.prompt.path)}" fill-rule="evenodd"/></svg></div>`),
    scramble: (g) => typed(g, `<p class="extra-letters" role="img" style="--count:${g.prompt.letters.length}" aria-label="${esc(t('Letters: {letters}', {letters: [...g.prompt.letters].join(' ')}))}">${[...g.prompt.letters].map((c) => `<span aria-hidden="true">${esc(c)}</span>`).join('')}</p>`),
    matchups(g) {
      const a = g.answer;
      return `<h2 class="bonus-question">${t('Which attack is super effective against {name}?', {name: `<span class="extra-name">${esc(g.prompt.name)}</span>`})}</h2>${hints(g)}
        <div class="bonus-tiles is-large extra-choices">${allChoices(g.prompt).map((type) => {
          const mark = !a ? '' : type === a.name ? 'right' : type === a.given ? 'wrong' : 'plain';
          return `<button type="button" class="bonus-tile" data-action="${pay.prefix}:answer:${type}"${a ? ` data-mark="${mark}" disabled` : g.prompt.choices.includes(type) ? '' : ' data-mark="plain" disabled'}>${mark === 'right' ? '✓ ' : mark === 'wrong' ? '✗ ' : ''}${t(type)}</button>`;
        }).join('')}</div>${a ? after(g) : `<div class="extra-foot"><span>${worth(g)}</span>${btn(pay.prefix + ':giveup', t('Give up'), 'ghost small')}</div>`}`;
    },
    debut(g) {
      const a = g.answer, open = new Set(g.prompt.choices.map((c) => c.id));
      return `<h2 class="bonus-question">${t('Which generation is {name} from?', {name: `<span class="extra-name">${esc(g.prompt.name)}</span>`})}</h2>${hints(g)}
        <div class="bonus-tiles is-large extra-choices is-three">${allChoices(g.prompt).map((c) => {
          const mark = !a ? '' : c.name === a.name ? 'right' : c.name === a.given ? 'wrong' : 'plain';
          return `<button type="button" class="bonus-tile" data-action="${pay.prefix}:answer:${c.id}"${a ? ` data-mark="${mark}" disabled` : open.has(c.id) ? '' : ' data-mark="plain" disabled'}><span>${mark === 'right' ? '✓ ' : mark === 'wrong' ? '✗ ' : ''}${t(c.name)}</span><small>${esc(c.games)}</small></button>`;
        }).join('')}</div>${a ? after(g) : `<div class="extra-foot"><span>${worth(g)}</span>${btn(pay.prefix + ':giveup', t('Give up'), 'ghost small')}</div>`}`;
    },
    higherlower(g) {
      // The left one shows its value, so clicking it means the next one is lower.
      const side = (e, text, choice) => `<${g.done ? 'div' : `button type="button" data-action="${pay.prefix}:answer:${choice}"`} class="extra-side">${picture(e.id) ? `<img src="${esc(picture(e.id))}" alt="">` : ''}<strong>${esc(e.name)}</strong>${text}</${g.done ? 'div' : 'button'}>`;
      const value = (e) => `<b>${esc(e.value)}</b>`;
      // The Daily bonus has three lives: a miss costs one and the run goes on.
      const hearts = g.lives ? `<p class="extra-lives" role="img" aria-label="${t('Lives left: {n}', {n: g.left})}">${Array.from({length: g.lives}, (_, i) => `<span${i < g.left ? '' : ' class="is-lost"'}>♥</span>`).join('')}</p>` : '';
      const over = !g.left ? t('Not this time. {n} of {total} right.', {n: g.scores.length, total: g.total}) : t('All fifteen right!');
      const said = g.lives ? g.right === null || g.done ? '' : status(g.right ? 'right' : 'wrong', t(g.right ? 'Right! {name}: {value}' : 'Not quite. {name}: {value}', {name: esc(g.now.name), value: esc(g.now.value)})) : last?.category === 'higherlower' && g.scores.length > last.scores.length && !g.done ? status('right', t('Right! {name}: {value}', {name: esc(g.now.name), value: esc(g.now.value)})) : '';
      const meter = `<ol class="extra-run${g.lives ? ' duel-track' : ''}" style="--run:${g.total}" aria-label="${t('{n} of {total} right', {n: g.scores.length, total: g.total})}">${Array.from({length: g.total}, (_, i) =>
        `<li class="${i < g.scores.length ? 'is-right' : i === g.scores.length ? (g.missed ? 'is-wrong' : g.done ? '' : 'is-now') : ''}"></li>`).join('')}</ol>`;
      if (g.done && g.lives) return `<div class="duel-result" role="status"><h2>${g.left ? '✓ ' : ''}${over}</h2>${hearts}${meter}<p>${esc(g.next.name)} · <strong>${esc(g.next.value)}</strong></p><div class="bonus-actions">${next(g)}</div></div>`;
      return `<h2 class="bonus-question">${esc(t(g.done || !g.ask ? g.label : g.ask))}</h2>${hearts}${meter}
        <div class="extra-duel">${side(g.now, value(g.now), 'less')}<span>${t('or')}</span>${side(g.next, g.done ? value(g.next) : '<b>?</b>', 'more')}</div>
        ${g.done ? `${status(g.missed ? 'wrong' : 'right', g.missed ? t('Not this time. {n} of {total} right.', {n: g.scores.length, total: g.total}) : t('All ten right!'))}<div class="bonus-actions">${next(g)}</div>` : said}`;
    },
  };
  /** One screen for the Daily bonus. */
  function board(g, terms) {
    pay = terms;
    try { return screens[g.category] ? screens[g.category](g) : typed(g, more[g.category](g)); } finally { pay = inPoints; }
  }
  function view(id) {
    const g = game(), c = byId.get(id);
    const where = g.category === 'higherlower' ? t('{n} / {total} right', {n: g.scores.length, total: g.total}) : g.total > 1 ? t('Question {n} / {total}', {n: g.index + 1, total: g.total}) : t('One board');
    return `<div class="game-heading" data-category="${id}"><div><h1>${t(c.verb)}</h1><p class="subtle round-meta">${where} · ${t('{n} / {max} points', {n: fmt(g.points), max: fmt(c.max)})}${g.level ? ` <span class="difficulty ${g.level.toLowerCase()}">${t(g.level)}</span>` : ''}</p></div><div class="game-heading-actions">${g.done ? '' : btn('extra:restart', t('↻ New loop'), 'ghost small round-restart')}${rules(id)}</div></div>
      <div class="game-layout"><section class="game-panel bonus-panel extra-panel" data-bonus="${id}" data-category="${id}" aria-label="${t(c.name)}">${screens[id] ? screens[id](g) : boards.view(g)}
      ${g.done ? `<p class="extra-total">${t('Round {n} complete:', {n: data.number})} <strong>${t('{n} / {max} points', {n: fmt(g.points), max: fmt(c.max)})}</strong>${data.rounds > 1 ? ' · ' + t('Best {n}', {n: fmt(data.best)}) : ''}</p>` : ''}</section></div>`;
  }
  async function action(name) {
    const [, op, value] = name.split(':');
    if (!game()) return;
    if (op === 'restart' && game().step > 0 && !confirm(t('Start a new loop? Your progress in this round will be lost.'))) return;
    if (['answer', 'giveup', 'hint', 'skip', 'continue', 'next-round', 'restart'].includes(op) && (op !== 'continue' || game().answer)) await send(op, value);
    else await boards.action(name, game());
  }
  /** Card texts on the Category loop page. */
  function card(c) {
    const s = stats()[c.id];
    return {badge: s?.going ? t('Round {n}', {n: s.number}) : t(c.badge), foot: s?.rounds ? t(s.rounds === 1 ? 'Best {best} · 1 round' : 'Best {best} · {n} rounds', {best: fmt(s.best), n: fmt(s.rounds)}) : t('Up to {n} per round', {n: fmt(c.max)}), label: s?.going ? t('Continue') : t('Loop')};
  }
  return {board, moved: (g) => { zoomed = g; }, focusNext, has: (id) => byId.has(id), load, view, card, action, send, number: () => data?.number || 1, ready: (id) => game()?.category === id};
}
