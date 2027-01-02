// What only GameLoop's round pages have. The rest is in shared/assets/app.js.
import {t} from './i18n.js';
import {COVER_BLUR, SILHOUETTE_SLOT} from './rules.js';
import {helpRules} from '../shared/assets/help-rules.js';
import {silhouetteRound} from '../shared/assets/silhouette-round.js';

export const HERO_FRAME = 'https://images.igdb.com/igdb/image/upload/t_1080p/p3svrq6ewzxnn7p1a3v9.jpg';
/** Where a rating comes from when the entry does not say it. */
export const SCORE_SOURCE = 'IGDB';
/** Icons of the two categories that differ between the Loops. */
export const SLOT_ICONS = {
  opening:
    '<circle cx="12" cy="7" r="4" fill="currentColor"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8Z" fill="currentColor"/>',
  ending: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 17h5"/>',
};
/** After the last Daily category, the bonus up front. */
export const BONUS_BANNER = null;
/** "Wrong picture?" under an answered question. */
export const REPORT_PICTURE = true;
/** Texts that are worded differently here, by key. */
export const WORDS = {
  appearances: 'ui.appearances',
  halfCredit: 'ui.game.half.credit.another.game.with',
  titleClue: 'ui.title.2',
  coverHint: 'data.cover.hint',
  poolNotice: 'ui.screenshot.sets.characters.silhouettes.covers.questions',
  poolIntro: 'ui.browse.the.screenshots.characters.silhouettes.and',
  sceneSets: 'ui.screenshot.sets',
  slotSets: 'ui.art.covers',
  sceneAlt: 'ui.mystery.game.scene',
  scenes: 'ui.scenes',
  original: 'ui.original.scene',
  sceneClue: 'ui.scene.clue',
  connections: 'ui.find.four.titles.that.share.a.2',
  loopHelp: 'ui.category.loop.three.questions.of.this.2',
  coverLocked: 'ui.cover.unlocks.in.guesses',
  developerUnknown: 'ui.unknown.developer',
};
// Rules per category: the in-game ? shows only the category being played; the Help page shows all of them.
export const CATEGORY_RULES = {
  higherlower:
    'Click the title that is higher on the value asked. Each correct answer earns 2,000 points; the first miss ends the run.',
  connections:
    'Find four groups of four by developer, publisher, decade or genre. Each locked row earns 2,500 points. A miss costs a dot. Solving all four groups earns 50 shards in the bonus.',
  oddone: 'Pick the portrait from a different title. Each correct selection earns 10,000 points across three rounds.',
  screenshot:
    'Three questions worth 10,000 points each. Every clue shows another screenshot and costs 2,500 points. Each question has three real screenshots, chosen at random.',
  character:
    'Three questions with four characters each. Earn 2,000 points for each name and 500 for any listed game the character appears in. Partial answers count.',
  opening:
    "Three questions worth 5,000 points each. You see a main character in black and name the game; every game the character appears in counts in full. The clue (2,500 points) shows the character's name.",
  ending:
    'Three questions worth 5,000 points each. You see a blurred box cover. Its clue (2,500 points) makes it sharper.',
  anidle:
    'Earn 10,000 points on guesses 1–3, then lose 500 per guess, including skips. You have 22 guesses, with 500 points available on the last. Developer at guess 8, cover at 13, synopsis at 18, most popular character at 22. Green means a match and amber a related tag. Arrows show whether the target year or rating is higher or lower; missing values appear as —. The summary combines everything your guesses revealed.',
  zoom: 'Three zoomed-in screenshots worth 10,000 points each. Each clue zooms out and costs 2,500 points; the third shows the whole screenshot and the first letters of the title.',
  silhouette:
    "Three questions worth 10,000 points each. You see a main character in black and name the game; every game the character appears in counts in full. Clue 1 shows the character's name, clue 2 the colours and clue 3 the title with most letters hidden; each clue costs 2,500 points.",
  shuffle:
    'Three questions worth 10,000 points each. A scene is cut into 3×3 swapped tiles; name the game. Every clue puts three more tiles in place and costs 2,500 points.',
  sort: 'Three questions worth up to 10,000 points each. Tap four titles in the asked order (release year, rating, hours to beat and more). Every title in its right place earns 2,500 points. There are no clues.',
};

export function createScreens(app) {
  // Covers (ending): a blurred box cover; its clue sharpens it. Ranked covers arrive already blurred by the
  // server (`blurred`), so CSS only blurs local rounds.
  function imageRoundView(g) {
    const a = app.anime(g.questions[g.index]),
      submitted = g.scores.length > g.index,
      hasHint = g.hints.length > 0,
      hardcore = app.hardcore();
    const src = a.ending?.image;
    const blur = submitted || a.ending?.blurred ? 0 : COVER_BLUR[hasHint ? 1 : 0];
    const stage = src
      ? `<div class="image-round cover-round"><img class="image-round-cover-main" ${app.fastSrc(src, 480, app.esc)} decoding="async" style="${blur ? `filter:blur(${blur}px)` : ''}" alt="${t('ui.blurred.box.cover')}"></div>`
      : `<p class="media-error">${t('game.track.none')}</p>`;
    const clue = hasHint
      ? app.hintLabel(t('ui.sharper.cover'), t('zoom.used'), 'used')
      : app.hintLabel(t('ui.sharper.cover'), submitted ? t('ui.not.used') : t('ui.costs', {count: app.fmt(2500)}));
    const hints = hardcore
      ? ''
      : `<div class="hint-buttons">${app.button('hint:1', clue, hasHint ? 'unlocked' : '', submitted || hasHint ? 'disabled' : '')}</div>`;
    return `${stage}${hints}${!submitted ? `<form class="answer-form" data-form="anime"><div class="form-line">${app.field('answer', 'Which game is this?')}<button class="btn" type="submit">${t('game.answer.check')}</button></div><div class="form-actions"><span class="subtle">${app.openReward(app.selected, g)}</span>${app.button('giveup', 'Give up', 'btn ghost small')}</div></form>` : ''}`;
  }
  // Franchise progress: every game this browser has answered correctly (title, Gamedle, or a character's own game)
  // counts towards its franchise; the account page shows how many games of each franchise you have recognised.
  function noteRecognized(s) {
    if (!s?.games) return;
    const seen = new Set(app.state.recognized || []),
      before = seen.size;
    for (const [id, g] of Object.entries(s.games))
      (g.answers || []).forEach((answer, i) => {
        const q = g.questions?.[i];
        if (id === 'character')
          (answer?.entries || []).forEach((e, j) => (e?.anime === 1 || e?.anime === true ? seen.add(q?.[j]) : null));
        else if (answer?.correct && typeof q === 'string') seen.add(q);
      });
    if (seen.size !== before) app.state.recognized = [...seen].filter((x) => typeof x === 'string').slice(-5000);
  }
  function franchiseProgressView() {
    const known = new Set(app.state.recognized || []);
    const groups = new Map();
    for (const a of app.pack.anime) {
      if (!a.franchise) continue;
      const g = groups.get(a.franchise) || {name: a.franchise, total: 0, known: 0};
      g.total++;
      if (known.has(a.id)) g.known++;
      groups.set(a.franchise, g);
    }
    const rows = [...groups.values()]
      .filter((g) => g.known && g.total >= 3)
      .sort((a, b) => b.known / b.total - a.known / a.total || b.total - a.total)
      .slice(0, 12);
    return `<section class="panel account-settings franchise-progress"><h2>${t('ui.franchise.progress')}</h2><p class="subtle">${t('ui.games.you.recognised.by.franchise.every')}</p>${
      rows.length
        ? `<ul>${rows.map((g) => `<li><span>${app.esc(g.name)}</span><strong>${g.known} / ${g.total}</strong><i style="--p:${Math.round((100 * g.known) / g.total)}%"></i></li>`).join('')}</ul>`
        : '<p>' + t('ui.answer.a.game.from.a.series') + '</p>'
    }</section>`;
  }
  const silhouette = silhouetteRound(app);
  return {
    slotView: (g, slot) => (slot === SILHOUETTE_SLOT ? silhouette(g) : imageRoundView(g)),
    help: (rules) => helpRules(app, 'ui.for.game.title.rounds.only.the', rules),
    beforeRender: noteRecognized,
    accountSections: franchiseProgressView,
  };
}
