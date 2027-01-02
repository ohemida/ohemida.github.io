import {t} from '../../assets/i18n.js';
// Reordering the same four tiles is still the same guess, even after a shuffle.
export function guessedBefore(answers, picks) {
  return picks.length === 4 && answers.some(({pick}) => pick.every(i => picks.includes(i)));
}

export function boardFeedback(game, feedback) {
  const last = game.answers.at(-1);
  const [kind, label] =
    game.done ? game.solved.length === 4 ? ['win', t('ui.all.four.groups.found')]
      : ['loss', last?.oneAway ? t('ui.one.away.no.mistakes.left') : t('ui.no.mistakes.left')] :
    feedback === 'repeat' ? ['repeat', t('ui.already.guessed.no.penalty')] :
    feedback !== 'answer' || !last ? ['idle', ''] :
    last.correct ? ['solved', t('ui.group.found')] :
    last.oneAway ? ['near', t('ui.one.away.3.of.4.match')] :
    ['miss', t('ui.try.a.different.group')];
  const left = 4 - game.mistakes;
  const dots = '●'.repeat(left) + '○'.repeat(game.mistakes);
  return `<div class="board-feedback" role="status" aria-live="polite" aria-atomic="true" data-kind="${kind}">
    ${label ? `<strong>${label}</strong>` : ''}
    ${game.done ? '' : `<span>${left === 1 ? t('ui.mistake.left', {left}) : t('ui.mistakes.left', {left})} <b aria-hidden="true">${dots}</b></span>`}
  </div>`;
}

/** Keep the result visible even when the last rows collapse on a short phone screen. The motion is in game-motion.js. */
export function showFeedback(board) {
  const banner = board?.querySelector('.board-feedback');
  if (!banner) return;
  const rect = banner.getBoundingClientRect();
  const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 0;
  if (rect.top < header || rect.bottom > innerHeight) banner.scrollIntoView({block: 'center', behavior: 'instant'});
}
