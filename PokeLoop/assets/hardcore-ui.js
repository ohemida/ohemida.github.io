// Hardcore: its card on the Challenges page, the run and the result.
import {CATEGORIES, HARDCORE, PACK_SCORE} from '../core.js';
import {t} from '../shared/assets/i18n.js';
import {createLive, resultTable, tickTimer, timer} from './live-ui.js';

const nameOf = (id) => t(CATEGORIES.find((c) => c.id === id).name);
const BOARD = 'leaderboard?type=challenges&board=hardcore';
export function createHardcore({api, user, active, render, esc, fmt, btn, question, answerLine, rules, goto, celebrate}) {
  const live = createLive({api, path: '/api/hardcore', active, render, every: ({run}) => (run?.deadline && !live.seconds(run.deadline) ? 1000 : 0)});
  const run = () => live.state?.run;
  async function start() {
    await live.send({action: 'start'});
    if (!active()) return goto('hardcore');
    scrollTo(0, 0);
    focus();
  }
  /** Every second counts, so the keyboard goes on without a click. */
  function focus() {
    const next = document.querySelector('.result .btn');
    if (next) next.closest('.result').scrollIntoView({block: 'nearest'});
    (next || (matchMedia('(min-width:700px)').matches ? document.querySelector('.game-panel input') : null))?.focus({preventScroll: true});
  }
  return {
    clear: live.clear,
    load: () => user() && live.load(),
    playing: () => !!run()?.game && !run().review,
    category: () => (active() && run()?.category) || '',
    tick() {
      if (!active() || !run()?.deadline) return;
      tickTimer(live.seconds(run().deadline));
      live.poll();
    },
    /** `mine`: {best, question, finished} from /api/packs. */
    card(mine) {
      const running = mine?.question != null, best = mine?.best != null ? t('Best: {n} points', {n: fmt(mine.best)}) : running ? '' : t(user() ? 'Not played yet' : 'Sign in to join the leaderboard');
      return `<article class="challenge-card challenge-hardcore${running ? ' is-running' : ''}"><div><h2>Hardcore</h2><p class="challenge-meta">${t('{n} s each · {dexle} s for Dexle · no clues', {n: HARDCORE.seconds, dexle: HARDCORE.dexleSeconds})}${best && ' · ' + best}${running ? ` · <strong>${t('In progress')}</strong>` : ''}</p></div>
        <div class="challenge-card-actions">${running ? btn('hardcore', `${t('Continue')} · ${mine.question + 1}/5`, 'small') : mine?.finished ? btn('hardcore', t('See result'), 'small') : btn(user() ? 'hardcore:start' : 'hardcore', t('Play'), 'small')}
          ${running || mine?.finished ? btn('hardcore:start', t(running ? 'Restart' : 'Play again'), 'ghost small') : ''}${btn('hardcore:board', t('Leaderboard'), 'ghost small')}</div></article>`;
    },
    view() {
      const r = run(), back = btn('mode-challenges', t('← All challenges'), 'ghost small');
      if (!user()) return `<section class="community-intro"><h1>Hardcore</h1><p>${t('Sign in to play a challenge.')}</p><div class="hero-actions">${btn('auth-login', t('Sign in'))}${btn('auth-register', t('Create account'), 'ghost')}${btn('mode-challenges', t('All challenges'), 'ghost')}</div></section>`;
      if (!live.state) return `<p class="dn-lbl">${t('Loading…')}</p>`;
      if (!r) return `<section class="community-intro"><h1>Hardcore</h1><p>${t('Five hard questions, one from each category. You have {n} seconds for each and {dexle} for Dexle. There are no clues, and the clock starts right away.', {n: HARDCORE.seconds, dexle: HARDCORE.dexleSeconds})}</p><div class="hero-actions">${btn('hardcore:start', t('Start Hardcore'))}${btn('mode-challenges', t('All challenges'), 'ghost')}</div></section>`;
      if (r.finished) return `<section class="community-intro"><h1>${t('Challenge complete')}</h1><p>${t('{n} / {max} points', {n: fmt(r.score), max: fmt(r.max || PACK_SCORE)})}</p>${r.badge ? `<p><span class="reward-claimed">${t('✦ Hardcore finisher')}</span></p>` : ''}
        <div class="hero-actions">${btn('hardcore:start', t('Play again'))}${btn('mode-challenges', t('Back to challenges'), 'secondary')}${btn('hardcore:board', t('Leaderboard'), 'ghost')}</div></section>
        ${resultTable({people: [t('You')], rows: r.overview.map((x) => ({name: nameOf(x.category), answer: x.answer, given: [x.given], scores: [x.score]})), esc, fmt})}`;
      const g = r.game, last = r.question === CATEGORIES.length - 1;
      const result = r.review ? `<div class="result${g.scores[0] ? '' : ' wrong'}" role="status"><strong>${t(g.scores[0] ? 'Nice work!' : 'Question complete')}</strong><div class="result-score">${t('{n} points', {n: fmt(g.scores[0])})}</div>${answerLine(r.category, g)}<div class="result-actions">${btn('hardcore:next', t(last ? 'See results' : 'Next question'))}</div></div>` : '';
      return `<div class="game-heading live-heading"><div><h1>${nameOf(r.category)}</h1><p class="subtle round-meta">Hardcore · ${t('Question {n} / {total}', {n: r.question + 1, total: 5})} · ${t('{n} points', {n: fmt(r.score)})}</p></div>${rules()}${r.deadline ? timer(live.seconds(r.deadline)) : ''}</div>
        <div class="game-layout" data-live="hardcore:${r.seed}:${r.question}"><section class="game-panel" data-category="${r.category}" aria-label="${t('Challenge question')}">${question(r.category, g, {result, hints: false})}</section></div>
        <div class="live-actions">${back}${btn('hardcore:close', t('End challenge'), 'ghost small')}</div>`;
    },
    async move(action, value) {
      const {seed, question: at, game} = run();
      await live.send({action, value, seed, question: at, step: game?.step});
      if (action === 'answer' && run()?.game?.scores[0] > 0) celebrate();
      if (active()) focus();
    },
    async action(name) {
      const op = name.split(':')[1];
      if (op === 'board') return goto(BOARD);
      if (op === 'next') {
        await this.move('next');
        return scrollTo(0, 0);
      }
      if (op === 'close') {
        if (!confirm(t('End this challenge?'))) return;
        await live.send({action: 'close'});
        return goto('challenges');
      }
      await live.load();
      if (run()?.game && !confirm(t('Start this challenge over? Your current run is lost.'))) return active() ? render() : undefined;
      await start();
    },
  };
}
