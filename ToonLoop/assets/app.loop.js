// What only ToonLoop's round pages have. The rest is in shared/assets/app.js.
import {t} from './i18n.js';
import {SILHOUETTE_SLOT} from './rules.js';
import {helpRules} from '../shared/assets/help-rules.js';
import {silhouetteRound} from '../shared/assets/silhouette-round.js';

export const HERO_FRAME = 'https://image.tmdb.org/t/p/w1280/iFOkrSrJRwE27PwbyQeYLlMJXzw.jpg';
/** Where a rating comes from when the entry does not say it. */
export const SCORE_SOURCE = 'TMDB';
/** Icons of the two categories that differ between the Loops. */
export const SLOT_ICONS = {
  opening:
    '<path d="M12 3a9 9 0 1 0 0 18c1 0 1.5-.7 1.5-1.5 0-.5-.3-.9-.3-1.4 0-.8.6-1.6 1.6-1.6H17a4 4 0 0 0 4-4c0-5-4-9.5-9-9.5Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16.5" cy="11" r="1"/>',
  ending:
    '<circle cx="12" cy="7" r="4" fill="currentColor"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8Z" fill="currentColor"/>',
};
/** After the last Daily category, the bonus up front. */
export const BONUS_BANNER = {title: 'ui.daily.bonus.unlocked', text: 'ui.today.its.worth.up.to.loop'};
/** "Wrong picture?" under an answered question. */
export const REPORT_PICTURE = true;
/** Texts that are worded differently here, by key. */
export const WORDS = {
  appearances: 'ui.appearances',
  halfCredit: 'ui.game.half.credit.another.game.with',
  titleClue: 'ui.title.2',
  coverHint: 'data.cover.hint',
  poolNotice: 'ui.scene.sets.characters.posters.silhouettes.questions',
  poolIntro: 'ui.browse.the.scenes.characters.silhouettes.and',
  sceneSets: 'ui.scene.sets',
  slotSets: 'ui.posters.theme.songs',
  sceneAlt: 'zoom.scene',
  scenes: 'categories.screenshot',
  original: 'game.original',
  sceneClue: 'game.scene.hint',
  connections: 'ui.find.four.titles.that.share.a',
  loopHelp: 'ui.category.loop.three.questions.of.this.3',
  halfPoints: 'ui.same.franchise.but.not.this.exact',
  franchiseSaved: 'anidle.franchise',
  franchiseOpen: 'anidle.franchise.more',
};
// Rules per category: the in-game ? shows only the category being played; the Help page shows all of them.
export const CATEGORY_RULES = {
  higherlower:
    'Click the title that is higher on the value asked. Each correct answer earns 2,000 points; the first miss ends the run.',
  connections:
    'Find four groups of four by studio, source, decade or genre. Each locked row earns 2,500 points. A miss costs a dot. Solving all four groups earns 50 shards in the bonus.',
  oddone: 'Pick the portrait from a different title. Each correct selection earns 10,000 points across three rounds.',
  screenshot:
    'Three questions worth 10,000 points each. Every clue shows another scene and costs 2,500 points. Each question has three real scenes, chosen at random.',
  character:
    'Three questions with four characters each. Earn 2,000 points for each name and 500 for any listed cartoon the character appears in. Partial answers count.',
  opening:
    'Three questions worth 5,000 points each. You see poster art without the title. Its clue (2,500 points) adds a second poster, or a blurred cover when there is none.',
  ending:
    "Three questions worth 5,000 points each. You see a main character in black and name the cartoon; every cartoon the character appears in counts in full. The clue (2,500 points) shows the character's name.",
  anidle:
    'Earn 10,000 points on guesses 1–3, then lose 500 per guess, including skips. You have 22 guesses, with 500 points available on the last. Cover clue at guess 13, synopsis at 18, most popular character at 22. Green means a match and amber a related tag. Arrows show whether the target year or rating is higher or lower; missing values appear as —. The summary combines everything your guesses revealed.',
  zoom: 'Three zoomed-in scenes worth 10,000 points each. Each clue zooms out and costs 2,500 points; the third shows the whole scene and the first letters of the title.',
  silhouette:
    "Three questions worth 10,000 points each. You see a main character in black and name the cartoon; every cartoon the character appears in counts in full. Clue 1 shows the character's name, clue 2 the colours and clue 3 the title with most letters hidden; each clue costs 2,500 points.",
  shuffle:
    'Three questions worth 10,000 points each. A scene is cut into 3×3 swapped tiles; name the cartoon. Every clue puts three more tiles in place and costs 2,500 points.',
  sort: 'Three questions worth up to 10,000 points each. Tap four titles in the asked order (release year, rating, episodes, popularity and more). Every title in its right place earns 2,500 points. There are no clues.',
};

export function createScreens(app) {
  // Posters (opening): textless poster art; its clue adds a second poster (or the blurred titled poster). Ranked
  // posters arrive already blurred by the server, so CSS only blurs local rounds.
  function imageRoundView(g) {
    const a = app.anime(g.questions[g.index]),
      submitted = g.scores.length > g.index,
      hasHint = g.hints.length > 0,
      hardcore = app.hardcore(),
      open = hasHint || submitted;
    const images = a.opening?.images || [];
    const cover = open && !images[1] ? a.cover : null;
    const stage = images[0]
      ? `<div class="image-round artwork-round"><img class="image-round-main" ${app.fastSrc(images[0], 1280, app.esc)} decoding="async" alt="${t('ui.mystery.poster')}">${open && images[1] ? `<img class="image-round-extra" ${app.fastSrc(images[1], 1280, app.esc)} decoding="async" alt="${t('ui.second.poster.clue')}">` : ''}${cover ? `<figure class="image-round-cover"><img ${app.fastSrc(cover, 300, app.esc)} style="${submitted || a.masked ? '' : 'filter:blur(7px)'}" alt="${t('ui.blurred.poster.clue')}"><figcaption>${t('ui.poster.clue')}</figcaption></figure>` : ''}</div>`
      : `<p class="media-error">${t('game.track.none')}</p>`;
    const clue = hasHint
      ? app.hintLabel(t('ui.poster.clue'), t('zoom.used'), 'used')
      : app.hintLabel(t('ui.poster.clue'), submitted ? t('ui.not.used') : t('ui.costs', {count: app.fmt(2500)}));
    const hints = hardcore
      ? ''
      : `<div class="hint-buttons">${app.button('hint:1', clue, hasHint ? 'unlocked' : '', submitted || hasHint ? 'disabled' : '')}</div>`;
    return `${stage}${hints}${!submitted ? `<form class="answer-form" data-form="anime"><div class="form-line">${app.field('answer', 'Which cartoon is this?')}<button class="btn" type="submit">${t('game.answer.check')}</button></div><div class="form-actions"><span class="subtle">${app.openReward(app.selected, g)}</span>${app.button('giveup', 'Give up', 'btn ghost small')}</div></form>` : ''}`;
  }
  const silhouette = silhouetteRound(app);
  return {
    slotView: (g, slot) => (slot === SILHOUETTE_SLOT ? silhouette(g) : imageRoundView(g)),
    help: (rules) => helpRules(app, 'ui.in.cartoon.title.rounds.the.exact', rules),
  };
}
