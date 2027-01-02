// What only AniLoop's round pages have. The rest is in shared/assets/app.js.
import {getLanguage, localize, t} from './i18n.js';
import {createEyes} from './eyes.js';
import {createMediaEditor} from './media-editor.js';
import {createMusic} from './music.js';
import {createMyList} from './my-list.js';
import {unpackLite} from './pool-lite.js';
import {isSensitive, maskTitle} from '../core.js';
import {EYES_ID} from '../shared/assets/extra-games.js';

export const HERO_FRAME = 'https://image.tmdb.org/t/p/w1280/k8lmaH6EWTTGiRUKJVWx44Ydhhh.jpg';
/** Where a rating comes from when the entry does not say it. */
export const SCORE_SOURCE = 'MyAnimeList';
/** Icons of the two categories that differ between the Loops. */
export const SLOT_ICONS = {
  opening: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  ending: '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 6v3M5 10l2 2M19 10l-2 2"/>',
};
/** After the last Daily category, the bonus up front. */
export const BONUS_BANNER = null;
/** "Wrong picture?" under an answered question. */
export const REPORT_PICTURE = false;
/** Texts that are worded differently here, by key. */
export const WORDS = {
  poolNotice: 'ui.scene.sets.characters.music.tracks.easy',
  poolIntro: 'ui.browse.the.scenes.characters.and.music',
  sceneSets: 'ui.scene.sets',
  slotSets: 'ui.tracks',
  sceneAlt: 'zoom.scene',
  scenes: 'ui.scenes',
  original: 'game.original',
  sceneClue: 'game.scene.hint',
  titleClue: 'ui.main.title',
  coverHint: 'ui.cover.hint',
  connections: 'ui.find.four.titles.that.share.a',
  loopHelp: 'ui.category.loop.three.questions.of.this',
  notInPack: 'pack.reject.ids',
  practice: 'ui.my.list.practice',
};
// Rules of each category, shown by the ? of a game (only the category being played).
export const CATEGORY_RULES = {
  higherlower:
    'Click the title that is higher on the value asked. Each correct answer earns 2,000 points; the first miss ends the run.',
  connections:
    'Find four groups of four by studio, source, decade or genre. Each locked row earns 2,500 points. A miss costs a dot. Solving all four groups earns 50 shards in the bonus.',
  oddone: 'Pick the portrait from a different title. Each correct selection earns 10,000 points across three rounds.',
  screenshot:
    'Three questions worth 10,000 points each. Every additional clue costs 2,500 points. Each question has three real scenes, selected randomly.',
  character:
    'Three questions with four characters each. Earn 2,000 points for each name and 500 for their anime. Partial answers count.',
  opening:
    'Three questions worth 5,000 points each. Hear the complete opening. A blurred video clue costs 2,500 points; it is locked to 35–65% of the clip by default.',
  ending:
    'Three questions worth 5,000 points each. Hear the complete ending. A blurred video clue costs 2,500 points; the ending video is complete, allows free seeking and includes a blurred cover.',
  anidle:
    'Earn 10,000 points on guesses 1–3, then lose 500 per guess, including skips. You have 22 guesses, with 500 points available on the last. Cover clue at guess 13, synopsis at 18, most popular character at 22. Green means a match, amber a secondary tag or a close clue; arrows show whether the target year or rating is higher or lower.',
  zoom: 'Three zoomed-in scenes worth 10,000 points each. Each clue zooms out and costs 2,500 points; the third shows the full scene and the first letters of the title.',
  silhouette:
    "Three questions worth 10,000 points each. You see a main character in black and name the anime; every anime the character appears in counts in full. Clue 1 shows the character's name, clue 2 the colours and clue 3 the title with most letters hidden; each clue costs 2,500 points.",
  shuffle:
    'Three questions worth 10,000 points each. A scene is cut into 3×3 swapped tiles; name the anime. Every clue puts three more tiles in place and costs 2,500 points.',
  sort: 'Three questions worth up to 10,000 points each. Tap four titles in the asked order (release year, rating, episodes, popularity and more). Every title in its right place earns 2,500 points. There are no clues.',
  eyes: "Three questions worth 10,000 points each. You see a strip with the eyes of an anime's main character and name the anime. Clue 1 shows more of the face, clue 2 the whole picture and clue 3 the anime title with most letters hidden; each clue costs 2,500 points.",
};

export function createScreens(page) {
  const {button, esc} = page;
  const eyes = createEyes(page),
    music = createMusic(page),
    list = createMyList(page),
    editor = createMediaEditor(page, music.applyVolume);
  // Anime tagged Nudity show their first image blurred behind a warning until the player chooses to see it.
  const revealedSensitive = new Set();
  const sensitiveKey = (g) => `${page.session()?.seed || ''}:${g.questions[g.index]}:${g.index}`;
  function imageCover(g, submitted) {
    if (submitted || !isSensitive(page.anime(g.questions[g.index])) || revealedSensitive.has(sensitiveKey(g)))
      return '';
    return `<div class="sensitive-cover" role="note"><strong>${t('ui.nudity')}</strong><p>${t('ui.this.anime.is.tagged.with.nudity')}</p>${button('reveal-sensitive', 'Show image', 'btn secondary small')}</div>`;
  }
  async function action(action) {
    if (action === 'reveal-sensitive') {
      const g = page.session().games[page.selected];
      if (g) revealedSensitive.add(sensitiveKey(g));
      page.renderKeepingAnswers();
      return true;
    }
    return (await list.action(action)) || (await music.action(action)) || (await editor.action(action));
  }
  return {
    ...music,
    ...editor,
    action,
    slotView: (g) => (page.selected === EYES_ID ? eyes.eyesView(g) : music.musicView(g)),
    resultNote: eyes.resultNote,
    imageCover,
    submit: (form) => ({'my-list': list.submit, editor: editor.submit})[form.dataset.form]?.(form),
    practice: list.practice,
    toolbarButton: list.toolbarButton,
    accountSettings: list.myListSettings,
    refreshAccount: list.refreshMyList,
    unpackPool: unpackLite,
    afterRender: () => music.applyVolume(page.root),
    onHint(g) {
      if (page.selected === 'opening' || page.selected === 'ending') g.musicMode = 'video';
    },
    // The Japanese interface leads with the original (native) title; every other language with the English one.
    titlePair(a) {
      const english = a.englishTitle || a.alternativeTitle || a.title,
        japanese = a.japaneseTitle || a.title;
      return getLanguage() === 'ja' && a.japaneseTitle ? [japanese, english] : [english, japanese];
    },
    // Often the same letters as the main title, and then it says nothing new.
    titleClue(a) {
      const original = maskTitle(a.japaneseTitle || a.title);
      return original === maskTitle(a.englishTitle || a.alternativeTitle || a.title) ? '' : t('ui.original.title', {japanesetitle: original});
    },
    resultLevel(g, r) {
      const level = g.levels?.[r] || t('ui.mix');
      return ` <span class="difficulty ${level.toLowerCase()}">${localize(level)}</span>`;
    },
    resultMedia: (m) =>
      m?.audio
        ? `<audio controls preload="none" src="${esc(m.audio)}" aria-label="${esc(m.song || t('ui.music.clip'))}"></audio>`
        : '',
    libraryMusic(a) {
      const music = ['opening', 'ending']
        .map((k) =>
          a[k]
            ? `<div class="pool-track"><span class="mode-label">${k === 'opening' ? t('ui.opening') : t('ui.ending')}</span><strong>${esc(a[k].song || t('ui.untitled.track'))}</strong><small>${esc(a[k].artist || '')}</small>${a[k].audio || a[k].video ? `<audio controls preload="none" controlslist="nodownload" src="${esc(a[k].audio || a[k].video)}"></audio>` : ''}</div>`
            : '',
        )
        .join('');
      return music ? `<h3>${t('ui.music')}</h3><div class="pool-music">${music}</div>` : '';
    },
    libraryButton: (a) => button('edit:' + a.id, 'Edit media', 'btn ghost small'),
    /** One category, or everything when none is open. */
    help: ({category: c, level, mode}) => {
      const close = button('close-dialog', '×', '', 'aria-label="Close dialog"');
      return c
        ? `<div class="dialog-head"><h2 id="dialog-title">${c.icon} ${esc(localize(c.name))}</h2>${close}</div><div class="help-copy"><p>${c.rule}</p>${level}<p>${mode}</p><p>${button('help-all', 'All rules', 'btn ghost small')}</p></div>`
        : `<div class="dialog-head"><h2 id="dialog-title">${t('help.title')}</h2>${close}</div><div class="help-copy"><h3>${t('infinity.help.scoring')}</h3><ul><li><strong>${t('ui.screenshots')}</strong> ${t('ui.three.questions.worth.10.000.points')}</li><li><strong>${t('ui.characters.2')}</strong> ${t('ui.three.questions.with.four.characters.each')}</li><li><strong>${t('ui.openings.endings')}</strong> ${t('ui.three.questions.per.category.worth.5')}</li><li><strong>${t('ui.daily.game')}</strong> ${t('ui.earn.10.000.points.on.guesses.2')}</li></ul><p>${t('ui.in.daily.game.green.means.a')}</p><p>${t('infinity.help.round')}</p><h3>${t('loop')}</h3><p>${t('help.loop', {mode: `<strong>${t('loop.nav')}</strong>`})}</p><p>${t('zoom.help')}</p><h3>${t('ui.easy.medium.hard')}</h3><p>${t('ui.each.category.except.daily.game.includes')}</p><h3>${t('ui.daily.quiz.saves')}</h3><p>${t('ui.the.daily.quiz.is.the.same')}</p></div>`;
    },
  };
}
