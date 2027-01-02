// Eyes Only: a strip of the main character's portrait; every clue shows more of the face.
import {t} from './i18n.js';
import {fastSrc} from './fast-media.js';
import {maskTitle} from '../core.js';
import {EYES_BANDS, EYES_ID, hintTitle} from '../shared/assets/extra-games.js';

export function createEyes(page) {
  const {anime, button, clueButtons, esc, field, openReward} = page;
  /** Eyes Only: a strip of the portrait that grows with every clue. */
  function eyesPicture(g) {
    const a = anime(g.questions[g.index]),
      submitted = g.scores.length > g.index,
      [top, height] = EYES_BANDS[submitted ? 2 : Math.min(g.hints.length, 2)];
    const img = `<img ${a.masked ? 'style="height:100%;top:0"' : ''} ${fastSrc(a.characterImage, 460, esc)} alt="${t('ui.part.of.a.character.portrait')}" decoding="async">`;
    const frame = `<div class="eyes-frame" style="--eyes-ratio:${(2 / ((3 * height) / 100)).toFixed(4)};--eyes-top:${((-top / height) * 100).toFixed(2)}%">${img}</div>`;
    const notes = [t('ui.show.more.of.the.face'), t('ui.show.the.whole.picture'), t('ui.show.the.anime.title')];
    const clues = clueButtons(g, (n, used) =>
      used && n === 3 && !submitted ? t('ui.shown.below') : notes[n - 1]);
    return `${frame}<div class="hint-buttons">${clues}</div>${hintTitle(g, [g.hints.includes(3) && t('ui.anime.3', {englishtitle: esc(maskTitle(a.englishTitle || a.title))})])}`;
  }
  function eyesView(g) {
    if (g.scores.length > g.index) return eyesPicture(g);
    return `${eyesPicture(g)}<form class="answer-form" data-form="anime"><div class="form-line">${field('answer', 'Which anime is this?')}<button type="submit" class="btn">${t('game.answer.check')}</button></div><div class="form-actions"><span class="subtle">${openReward(EYES_ID, g)}</span>${button('giveup', 'Give up', 'btn ghost small')}</div></form>`;
  }
  const resultNote = (a) =>
    page.selected === EYES_ID ? `<p>${t('ui.the.character')} <strong>${esc(a.character)}</strong></p>` : '';
  return {eyesView, resultNote};
}
