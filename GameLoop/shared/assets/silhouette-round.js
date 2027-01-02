import {fastSrc} from '../../assets/fast-media.js';
import {t} from '../../assets/i18n.js';
import {TITLE} from '../../assets/loop.js';

// Silhouette (replaced the music previews on 15 December 2026): the main character in black; the clue shows the
// character's name. Ranked pictures arrive black from the server, so CSS only blackens local rounds.
export const silhouetteRound = (page) => (g) => {
  const {anime, button, esc, field, fmt, hintLabel, openReward, selected} = page;
  const a = anime(g.questions[g.index]),
    submitted = g.scores.length > g.index,
    hasHint = g.hints.length > 0,
    name = a.silhouetteName || a.characters?.[0]?.name || a.character || '';
  const stage = a.silhouette
    ? `<div class="silhouette-stage${submitted ? '' : ' is-black'}"><img ${fastSrc(a.silhouette, 600, esc)} alt="${t('ui.silhouette.of.a.main.character')}" decoding="async"></div>`
    : `<p class="media-error">${t('game.track.none')}</p>`;
  const clue = hintLabel(
    t('ui.characters.name'),
    hasHint ? (!submitted && name ? t('ui.character.3', {name}) : t('zoom.used')) : submitted ? t('ui.not.used') : t('ui.costs', {count: fmt(2500)}),
    hasHint ? 'used' : undefined,
  );
  const hints = page.hardcore()
    ? ''
    : `<div class="hint-buttons">${button('hint:1', clue, hasHint ? 'unlocked' : '', submitted || hasHint ? 'disabled' : '')}</div>`;
  return `${stage}${hints}${!submitted ? `<form class="answer-form" data-form="anime"><div class="form-line">${field('answer', `Which ${TITLE} is this?`)}<button class="btn" type="submit">${t('game.answer.check')}</button></div><div class="form-actions"><span class="subtle">${openReward(selected, g)}</span>${button('giveup', 'Give up', 'btn ghost small')}</div></form>` : ''}`;
};
