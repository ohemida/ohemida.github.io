import {getLanguage, t} from '../../assets/i18n.js';
import {groupAnidleTags} from '../../assets/anidle-tags.js';
import {TITLE} from '../../assets/loop.js';
import {SCORE_SOURCE, WORDS} from '../../assets/app.loop.js';
import {compareAnime, clueTarget, summarizeAnidle, franchiseGuess, roundScore, sameSeries, MILESTONES, PLATFORMS} from '../../core.js';

function nobr(value) {
  return `<span class="nobr">${value}</span>`;
}

export function createDleView({hintResource, esc, synopsisText, ids, animeLookup, challengeUI, state, anime, titleMarkup, anidleTrack, field, button, FIRST_CLUE}) {
  function anidleClues(g, target) {
    const cover =
      g.attempt >= 13
        ? `<div class="clue-cover"><img id="${hintResource(target.cover, 'cover')}" alt="${t('ui.blurred.anime.cover')}"></div>`
        : `<div class="clue-cover locked"><p>${t(WORDS.coverLocked, {count: 13 - g.attempt})}</p></div>`;
    return `<section class="anidle-clue-panel" aria-label="${t('ui.daily.game.clues')}"><h2>${t('clues')}</h2><div class="clue-panel-content">${cover}<div class="clue-panel-text">${MILESTONES[8] ? `<h3>${t('anidle.column.studio')}</h3><p class="developer-clue">${esc((target.masked ? target.developer : target.studio || t(WORDS.developerUnknown)) || '')}</p>` : ''}<h3>${t('anidle.synopsis')}</h3><p class="synopsis-clue ${g.attempt < 18 ? 'locked' : ''}" ${target.masked ? '' : `data-synopsis-id="${esc(target.id)}"`}>${g.attempt >= 18 ? esc(synopsisText(target)) : t('ui.unlocks.in.guesses', {count: 18 - g.attempt})}</p><h3>${t('anidle.popular')}</h3><p class="popular-character-clue ${g.attempt < 22 ? 'locked' : ''}">${g.attempt >= 22 ? esc(target.popularCharacter) : t('ui.unlocks.in.guesses', {count: 22 - g.attempt})}</p></div></div></section>`;
  }
  function anidleSummaryView(g, target) {
    const entries = ids();
    const data = summarizeAnidle(g.guesses, entries, target, animeLookup(entries));
    // Once the developer clue is open (guess 8, never in Hardcore), the summary shows it as known too.
    const developer =
      MILESTONES[8] && !challengeUI.hardcore() && g.attempt >= 8
        ? target.masked
          ? target.developer
          : target.studio
        : null;
    if (!data.studios.length && developer) data.studios = [developer];
    const range = (b) =>
      b.exact !== null
        ? [nobr(b.exact), 'hit']
        : b.lower !== null && b.upper !== null
          ? [
              b.lower === b.upper
                ? nobr(b.lower)
                : `<span class="anidle-range">${nobr(b.lower)}–<wbr>${nobr(b.upper)}</span>`,
              b.lower === b.upper ? 'hit' : 'near',
            ]
          : b.lower !== null
            ? [nobr(`≥&nbsp;${b.lower}`), 'near']
            : b.upper !== null
              ? [nobr(`≤&nbsp;${b.upper}`), 'near']
              : ['?', 'unknown'];
    const one = (list) => (list.length ? [list.map(esc).join(' / '), 'hit'] : ['?', 'unknown']);
    const cell = ([value, stateName], key) => `<td>${anidleCellLabel(key)}${anidlePill(value, stateName)}</td>`;
    return `<tbody id="anidle-summary" class="anidle-known-row" ${state.showSummary === false ? 'hidden' : ''}><tr><th scope="row"><span class="known-label">${t('anidle.known')}</span></th>${cell(range(data.year), 'year')}${cell(one(data.studios), 'studio')}${cell(one(data.sources), 'source')}${cell(range(data.score), 'rating')}${PLATFORMS ? `<td>${anidleCellLabel('platforms')}${anidleChipList(data.platforms.map((t) => [t, 'hit']))}</td>` : ''}<td>${anidleCellLabel('genres')}${anidleChipList(data.genres.map((t) => [t, 'hit']))}</td><td>${anidleCellLabel('tags')}${anidleChipList(
      data.tags.map((t) => [t.value, t.match === 'primary' ? 'hit' : 'near']),
    )}</td></tr></tbody>`;
  }
  function anidlePill(value, state, hint = '', said = '') {
    return `<span class="anidle-pill is-${state}">${value}${hint ? `<b aria-hidden="true">${hint}</b>` : ''}<span class="sr-only"> ${t('anidle.mark.' + state)}${said ? ' · ' + said : ''}</span></span>`;
  }
  function anidleCellLabel(key) {
    return `<span class="anidle-cell-label" aria-hidden="true">${t('anidle.column.' + key)}</span>`;
  }
  function anidleChipList(items) {
    if (!items.length) return '<span class="anidle-none">—</span>';
    // Every value is shown: matches first, then close, then the rest.
    const {visible, hidden} = groupAnidleTags(items, {locale: getLanguage()});
    return `<div class="anidle-chip-list">${[...visible, ...hidden]
      .map(
        ([text, state]) =>
          `<span class="anidle-pill small is-${state}">${esc(text)}<span class="sr-only"> ${t('anidle.mark.' + state)}</span></span>`,
      )
      .join('')}</div>`;
  }
  function anidleGuessRow(guess, target) {
    const a = anime(guess.id),
      r = compareAnime(a, target),
      arrow = (sign) => (sign > 0 ? '▲' : sign < 0 ? '▼' : ''),
      dir = (sign, up, down) =>
        sign > 0 ? t('ui.target.is', {up}) : sign < 0 ? t('ui.target.is', {up: down}) : t('ui.exact.match');
    return `<tr class="anidle-row ${franchiseGuess(a, target) ? 'is-franchise' : sameSeries(a, target) ? 'is-correct' : ''}"><th scope="row"><span class="guess-no">#${guess.attempt}</span>${titleMarkup(a)}</th><td>${anidleCellLabel('year')}${anidlePill(nobr(a.year ?? '—'), r.year === 0 ? 'hit' : 'miss', arrow(r.year), dir(r.year, t('target.later'), t('target.earlier')))}</td><td>${anidleCellLabel('studio')}${anidlePill(esc(a.studio || '—'), r.studio ? 'hit' : 'miss')}</td><td>${anidleCellLabel('source')}${anidlePill(esc(a.source || '—'), r.source ? 'hit' : 'miss')}</td><td>${anidleCellLabel('rating')}${r.score === null ? anidlePill(nobr(a.score ?? '—'), 'unknown') : anidlePill(nobr(a.score), r.score === 0 ? 'hit' : 'miss', arrow(r.score), dir(r.score, t('target.higher'), t('target.lower')))}<small class="score-source">${esc(a.scoreSource || SCORE_SOURCE)}</small></td>${PLATFORMS ? `<td>${anidleCellLabel('platforms')}${anidleChipList((r.platforms || []).map((t) => [t.value, t.match ? 'hit' : 'miss']))}</td>` : ''}<td>${anidleCellLabel('genres')}${anidleChipList(r.genres.map((t) => [t.value, t.match ? 'hit' : 'miss']))}</td><td>${anidleCellLabel('tags')}${anidleChipList(r.tags.map((t) => [t.value, t.match === 'primary' ? 'hit' : t.match === 'secondary' ? 'near' : 'miss']))}</td></tr>`;
  }
  /** The right franchise, the wrong title: what is safe, and what the exact title still pays. */
  function franchiseNote(g, target) {
    const guess = !g.done && g.guesses.find((x) => franchiseGuess(anime(x.id), target));
    if (!guess) return '';
    const points = new Intl.NumberFormat(getLanguage()), saved = roundScore('anidle', {correct: 0.5, attempt: guess.attempt}),
      open = roundScore('anidle', {correct: true, attempt: g.attempt});
    return `<p class="anidle-franchise" role="status">${t(WORDS.franchiseSaved, {title: `<strong>${esc(anime(guess.id).title)}</strong>`, points: points.format(saved)})} ${open > saved ? t(WORDS.franchiseOpen, {points: points.format(open)}) : ''}</p>`;
  }
  function anidleView(g) {
    const hardcore = challengeUI.hardcore();
    const track = hardcore ? `<p class="subtle">${t('ui.guess.22', {count: g.attempt})}</p>` : anidleTrack(g);
    const target = anime(g.questions[0]),
      done = g.done;
    const form = done
      ? ''
      : `<form class="answer-form anidle-form" data-form="anidle"><div class="form-line">${field('answer', `Which ${TITLE} is it?`)}<button type="submit" class="btn">${t('game.guess.button')}</button></div><div class="form-actions">${!hardcore && g.attempt > 3 && clueTarget(g.attempt) ? button('skip-anidle', `${g.attempt < 13 ? t('ui.skip.to.first.clue') : g.attempt < 18 ? t('ui.skip.to.next.clue') : t('ui.skip.to.last.clue')} <small>${t('ui.guess', {count: clueTarget(g.attempt)})}</small>`, 'btn secondary small') : '<span></span>'}${button('giveup', 'Give up', 'btn ghost small')}</div></form>`;
    if (!g.guesses.length)
      return `${track}${!hardcore && g.attempt >= FIRST_CLUE ? anidleClues(g, target) : ''}${form}<p class="anidle-empty">${t('anidle.intro')}</p>`;
    const head = ['anime', 'year', 'studio', 'source', 'rating', ...(PLATFORMS ? ['platforms'] : []), 'genres', 'tags']
      .map((key) => `<th scope="col">${t('anidle.column.' + key)}</th>`)
      .join('');
    return `${track}${!hardcore && g.attempt >= FIRST_CLUE ? anidleClues(g, target) : ''}${form}${franchiseNote(g, target)}<div class="anidle-table-head"><div class="anidle-legend" aria-label="${t('ui.colour.key')}"><span><i class="is-hit"></i>${t('anidle.match')}</span><span><i class="is-near"></i>${t('anidle.close')}</span><span><i class="is-miss"></i>${t('anidle.no.match')}</span><span>${t('ui.later.higher.earlier.lower')}</span></div><div class="summary-toggle"><button type="button" data-action="toggle-summary" role="switch" aria-checked="${state.showSummary !== false}" aria-controls="anidle-summary">${t('anidle.known')} <span class="switch ${state.showSummary !== false ? 'on' : ''}"></span></button></div></div><div class="anidle-table-wrap"><table class="anidle-table" role="table"><caption class="sr-only">${t('ui.your.guesses.compared.with.the.target')}</caption><thead><tr>${head}</tr></thead>${anidleSummaryView(g, target)}<tbody>${[
      ...g.guesses,
    ]
      .reverse()
      .map((guess) => anidleGuessRow(guess, target))
      .join('')}</tbody></table></div>`;
  }
  return {anidleView};
}
