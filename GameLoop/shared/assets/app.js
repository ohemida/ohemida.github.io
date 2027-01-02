import {mountSettings} from './settings.js';
import {confirmAdult} from './adult.js';
import {skeleton} from './skeleton.js';
import {cardLook} from './story-card.js';
import {connectInbox} from './player-tools.js';
import {createAccountCache} from './account-cache.js';
import {pageURL as readPageURL} from './daily-navigation.js';
import {guestStats as readGuestStats} from './account-progress.js';
import {createSessionRules} from './session-rules.js';
import {createDailyComparison} from './daily-comparison.js';
import {createDleView} from './dle-view.js';
import {dleActions, reviewPanel, toggleDleReview, highlights, celebration} from './daily-ui.js';
import * as daily from './daily-model.js';
import {achievementOverview} from './achievement-overview.js';
// The page of every round, for the Loops that guess titles. What differs is in each Loop's assets/app.loop.js,
// assets/loop.js and assets/rules.js.
import {boardFeedback, guessedBefore, showFeedback} from './connections-ui.js';
import {inkTransition} from './design-next.js';
import {hideTitle, titleArea} from '../../assets/title-masks.js';
import {restrictPack} from './media-rights.js';
import {watchReset, clearDevice} from './device-data.js';
import {cleanAuthReturn} from './auth-return.js';
import {runtimeConfig} from '../../assets/runtime-config.js';
import {createDuelUI} from './duel-ui.js';
import {createChallengeUI} from './challenge-ui.js';
import {createWrappedUI} from './wrapped-ui.js';
import {challengeMode, HARDCORE, packs, packRejectReason, themedEntries} from '../../assets/themed-packs.js';
import {createReminderSettings, installServiceWorker} from './reminders.js';
import {renderShareImage, shareResult} from './share.js';
import {
  getLanguage,
  initLanguage,
  languageOptions,
  localize,
  offerLanguage,
  saveLanguage,
  t,
} from '../../assets/i18n.js';
import {attachShortcuts} from './shortcuts.js';
import {createDailyStats} from './daily-stats.js';
import {dropZoomGame, canPlayZoom, zoomPoint, zoomScale} from './zoom.js';
import {
  canPlayEyes,
  canPlayShuffle,
  canPlaySilhouette,
  canPlaySort,
  canPlayConnections,
  canPlayOddOne,
  canPlayHigherLower,
  createCategorySession,
  createExtraGames,
  EYES_ID,
  eyesMatch,
  SHUFFLE_ID,
  SILHOUETTE_ID,
  SORT_ID,
  HIGHERLOWER_ID,
  higherLowerStep,
  HL_GOAL,
  hlLives,
  hlRight,
  higherLowerValue,
  higherLowerShow,
  hintTitle,
  BONUS_PAY,
} from './extra-games.js';
import achievementCatalogue from '../../assets/achievement-catalogue.json' with {type: 'json'};
import {LOOPS} from './loops.js';
import startPool from '../../assets/pool-start.json' with {type: 'json'};
import {packedData} from './packed-data.js';
import {fromColumns} from './pool-columns.js';
import {createCloudRuntime} from './cloud-runtime.js';
import {readRoute, routeHash} from './navigation.js';
import {privacyGate} from './privacy-choice.js';
import {createPolicies, POLICY_PAGES, POLICY_VERSION} from '../../assets/policies.js';
import {createBugReport} from './bug-report.js';
import {LOOP, NAME, REPORT_CATEGORIES, TITLE} from '../../assets/loop.js';
import {
  BONUS_BANNER,
  CATEGORY_RULES,
  createScreens,
  HERO_FRAME,
  REPORT_PICTURE,
  SLOT_ICONS,
  WORDS,
} from '../../assets/app.loop.js';
import {createAppearance} from './appearance.js';
import {createStatistics, captureRound, recordActivity, snapshotRound} from './statistics.js';
import {createTitlesLayout} from './statistics-titles.js';
import {createFriends} from './friends-ui.js';
import {avatarMarkup} from '../../assets/avatar.js';
import {catalogIndex} from '../../catalog.js';
import {createSocial} from './social-ui.js';
import {blurImage} from './blur-media.js';
import {createCloudDaily} from './cloud-daily.js';
import {fastSrc, recoverImage, warmImages} from '../../assets/fast-media.js';
import {nameMarkup, bannerClass, celebrate} from '../../assets/cosmetics.js';
import {
  CATEGORIES,
  LOOP_CATEGORIES,
  MORE_CATEGORIES,
  streakRound,
  ZOOM,
  createSession,
  dayKey,
  totalScore,
  completedCount,
  canAdvance,
  commitRound,
  continueCategory,
  roundScore,
  matches,
  nameMatches,
  animeTitles,
  findTitle,
  titleIs,
  compareAnime,
  skipAnidle,
  clueTarget,
  ARCHIVE_START,
  dleResult,
  repeatsGuess,
  characterCredit,
  characterTitles,
  creditPoints,
  maskTitle,
  sessionCategories,
  modeSwitchTarget,
  sessionMax,
  MILESTONES,
  SILHOUETTE_SLOT,
  FRANCHISE_COUNTS,
  WORKS_COUNT,
  titleCredit,
} from '../../core.js';
import {readState, writeState, setStateScope, loadPack, savePack, validatePack} from './storage.js';
import {morphHTML} from './morph.js';
import {initDesign, designButton, dnHeader, dnHero, setShards} from './design-next.js';
initDesign(LOOP);
const authReturn = cleanAuthReturn(location.href);
if (authReturn.changed) history.replaceState(history.state, '', authReturn.url);
await initLanguage();
const symbolsKey = LOOP + '-anidle-symbols';
function symbolsOn() {
  return document.documentElement.classList.contains('anidle-symbols');
}
try {
  document.documentElement.classList.toggle('anidle-symbols', localStorage.getItem(symbolsKey) === '1');
} catch {}
await privacyGate();
const cloud = createCloudRuntime(runtimeConfig);
let recoveryReturn = false,
  recoveryError = '';
try {
  recoveryReturn = (await cloud.start(authReturn.code)).recovery;
} catch (error) {
  recoveryError = error.message;
}
await confirmAdult(NAME, cloud, runtimeConfig);
const app = document.querySelector('#app'),
  dialog = document.querySelector('#dialog');
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c],
  );
/** The title to show, and a second one below it where a Loop has one. */
const titlePair = (a) => screens.titlePair?.(a) || [a.englishTitle || a.alternativeTitle || a.title];
const titleMarkup = (a) => {
  const [main, other] = titlePair(a);
  return `<span class="anime-title">${esc(main)}${other && other !== main ? `<small class="anime-japanese-title">${esc(other)}</small>` : ''}</span>`;
};
const CATEGORY_ICONS = {
  higherlower: '<path d="M7 20V4m-5 5 5-5 5 5m5-5v16m-5-5 5 5 5-5"/>',
  connections: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
  oddone:
    '<circle cx="7" cy="7" r="4"/><circle cx="17" cy="7" r="4"/><circle cx="7" cy="17" r="4"/><path d="M14 14l6 6m-6 0 6-6"/>',
  silhouette:
    '<circle cx="12" cy="7" r="4" fill="currentColor"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8Z" fill="currentColor"/>',
  shuffle:
    '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="m14 14 7 7M21 14l-7 7"/>',
  sort: '<path d="M4 6h9M4 12h6M4 18h3M17 4v16M14 17l3 3 3-3"/>',
  eyes: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
  zoom: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5M8 10h4m-2-2v4"/>',
  screenshot:
    '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  character: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  ...SLOT_ICONS,
  anidle:
    '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="m14 17.5 2 2 4-4"/>',
};
/** Inline SVG icon for a category, coloured by the surrounding element. */
const catIcon = (id) =>
  `<svg class="cat-svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CATEGORY_ICONS[id] || ''}</svg>`;
const fmt = (n) => Number(n).toLocaleString(getLanguage());
const button = (action, label, cls = 'btn', extra = '') =>
  `<button type="button" class="${cls}" data-action="${action}" ${extra.replace(/(aria-label|title)="([^"]+)"/g, (_, attr, value) => attr + '="' + localize(value) + '"')}>${localize(label)}</button>`;
/** "a game", "an anime" and "Game", for sentences that are translated as a whole. */
const A_TITLE = (/^[aeiou]/.test(TITLE) ? 'an ' : 'a ') + TITLE,
  TITLE_LABEL = TITLE[0].toUpperCase() + TITLE.slice(1);
const uid = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
let hintJobs = [];
function hintResource(source, kind, details = {}) {
  const id = 'hint-' + hintJobs.length;
  hintJobs.push({...details, id, source, kind});
  return id;
}
// Clues are blurred in the browser: a canvas replaces the cover, and a Loop's own screens do the same for a video.
function prepareHints() {
  for (const job of hintJobs) {
    const element = document.getElementById(job.id);
    if (!element || element.dataset.client) continue;
    const canvas = document.createElement('canvas');
    canvas.className = 'hint-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', element.getAttribute('aria-label') || element.alt || t('ui.blurred.clue'));
    if (job.kind !== 'cover') {
      screens.prepareHint(job, element, canvas);
      continue;
    }
    element.dataset.client = 'true';
    element.replaceWith(canvas);
    blurImage(job.source, canvas).catch((error) => hintError(canvas, t(WORDS.coverHint, {message: error.message})));
  }
}
function hintError(element, message, layout = element.closest('.video-hint-layout') || element.parentElement) {
  if (!layout) return;
  screens.onHintError?.(element, layout);
  const note = document.createElement('div');
  note.className = 'media-error hint-error';
  note.setAttribute('role', 'status');
  const text = document.createElement('p');
  text.textContent = message;
  const retry = document.createElement('button');
  retry.className = 'btn ghost small';
  retry.textContent = t('ui.retry.hint');
  retry.addEventListener('click', () => render());
  note.append(text, retry);
  layout.append(note);
}

const utcDay = () => new Date().toISOString().slice(0, 10);
let streaks = null;
let streakRequest = 0;
let streakCheckedDay = '', streakRetry = 0;
const seenFreezes = new Map();
const dailyStreak = () => (streaks?.owner === currentUser?.id ? streaks?.daily : null);
function toastFreeze(owner, lastUse) {
  if (!lastUse?.id || !lastUse.streak || seenFreezes.get(owner) === lastUse.id) return;
  const key = LOOP + '-freeze-seen:' + owner;
  seenFreezes.set(owner, lastUse.id);
  try {
    if (localStorage.getItem(key) === lastUse.id) return;
    localStorage.setItem(key, lastUse.id);
  } catch {}
  toast(t('freeze.used', {count: fmt(lastUse.streak)}));
}
async function refreshStreaks() {
  const owner = currentUser?.id;
  if (!owner) return false;
  const request = ++streakRequest;
  const checkedDay = utcDay();
  streakRetry = Date.now() + 45000;
  try {
    const data = await communityAPI('/api/streaks');
    if (currentUser?.id !== owner || request !== streakRequest) return false;
    streakCheckedDay = checkedDay;
    streaks = {...data, owner};
    toastFreeze(owner, data.daily.freeze?.lastUse);
    return true;
  } catch {
    return false;
  }
}
let achievementAccount = null;
let unlockedAchievements = {};
/** Returns the message, so that a later one can keep it. */
function setAchievements(ids) {
  const owner = currentUser?.id;
  if (!owner || !Array.isArray(ids) || !ids.length) return;
  if (achievementAccount !== owner) unlockedAchievements = {};
  achievementAccount = owner;
  const newItems = achievementCatalogue.filter(({id}) => ids.includes(id) && !unlockedAchievements[id]);
  if (!newItems.length) return;
  for (const {id} of newItems) unlockedAchievements[id] = new Date().toISOString();
  const shards = newItems.reduce((sum, item) => sum + item.shards, 0);
  const message =
    t('achievements.toast', {names: newItems.map((item) => localize(item.name)).join(', ')}) +
    (shards ? ' ' + t('ui.loop.shards', {shards: fmt(shards)}) : '');
  toast(message);
  if (shards)
    communityAPI('/api/rewards')
      .then(({rewards}) => {
        if (currentUser?.id !== owner) return;
        social.setRewards(rewards);
        setShards(rewards.balance);
      })
      .catch(() => {});
  return message;
}
async function refreshAchievements(notify = false) {
  const owner = currentUser?.id;
  if (!owner) return;
  try {
    const {unlocked, granted = []} = await communityAPI('/api/achievements');
    if (currentUser?.id !== owner) return;
    // Without an earlier list only `granted` is certainly new.
    const known = notify && achievementAccount === owner;
    const message = known && setAchievements(Object.keys(unlocked));
    achievementAccount = owner;
    for (const id of known ? [] : granted) delete unlocked[id];
    unlockedAchievements = unlocked;
    return known ? message : setAchievements(granted);
  } catch {
    // Solo play can continue during a connection outage.
  }
}
/** Opening Statistics or the account page asks for new ones. The panel changes in place. */
async function showAchievements() {
  if (!(await refreshAchievements(true))) return;
  const panel = app.querySelector('.achievements');
  if (panel) {
    // Keep the section and its settings navigation target when progress refreshes.
    const template = document.createElement('template');
    template.innerHTML = achievementsView();
    panel.replaceChildren(...template.content.firstElementChild.childNodes);
  }
}
function achievementsView() {
  const unlocked = achievementAccount === currentUser?.id ? unlockedAchievements : {};
  return `<section class="panel achievements" aria-label="${t('achievements')}"><h2>${t('achievements')}</h2>${currentUser ? '' : `<p class="subtle">${t('achievements.signin')}</p>`}${achievementOverview(achievementCatalogue, unlocked, { locked: t('achievements.locked'), earned: t('achievements.unlocked') }, fmt,
    (item, done) => `<li class="${done ? 'unlocked' : 'locked'}"><div><strong>${esc(localize(item.name))}</strong></div><p>${esc(localize(item.description))}</p>${item.shards ? `<small>${t('ui.loop.shards.2', {shards: fmt(item.shards)})}</small>` : ''}</li>`)}</section>`;
}
function headerStreak() {
  const guest = !currentUser && guestStats();
  if (guest && !guest.streak) return '';
  const streak = guest ? {current: guest.streak} : dailyStreak();
  const days = streak?.current ?? 0;
  const freezes = streak?.freeze?.owned || 0;
  const label = t('daily.streak', {
    days: fmt(days),
    unit: t(days === 1 ? 'day.one' : 'day.many'),
    status: streak?.atRisk ? t('risk') : '',
  });
  return `<span class="header-daily-streak${streak?.atRisk ? ' at-risk' : ''}" role="img" aria-label="${esc(label + ' · ' + t('freeze.header', {count: fmt(freezes)}))}" title="${esc(label)}"><span aria-hidden="true">🔥</span><strong aria-hidden="true">${fmt(days)}</strong><span class="header-freeze" aria-hidden="true">❄ ${fmt(freezes)}</span></span>`;
}
// Swap in a fresh header streak badge without redrawing the page.
function refreshHeaderStreak() {
  const previous = app.querySelector('.header-daily-streak');
  if (previous) previous.outerHTML = headerStreak();
}
let accountChecked = false,
  currentUser = null,
  board = {scope: 'global', mode: 'infinity', period: 'all', entries: [], loading: false, error: ''},
  boardRequest = 0;
async function communityAPI(path, data) {
  const payload = await requestAPI(path, data);
  registerMasked(payload);
  return payload;
}
function requestAPI(path, data) {
  return cloud.api(path, data);
}
function authDialog(mode = 'login') {
  if (mode === 'forgot' || mode === 'reset') {
    const reset = mode === 'reset';
    dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${reset ? t('auth.choose') : t('auth.reset')}</h2>${button('close-dialog', '×', '', 'aria-label="Close dialog"')}</div>${reset ? '' : `<p class="subtle">${t('ui.enter.your.account.email.open.the')}</p>`}<form data-community-form="${mode}" class="account-form">${reset ? `<div class="field"><label for="reset-password">${t('auth.new')}</label><input id="reset-password" name="password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required></div><div class="field"><label for="reset-confirm">${t('confirm.password')}</label><input id="reset-confirm" name="confirm" type="password" autocomplete="new-password" minlength="12" maxlength="128" required></div>` : `<div class="field"><label for="reset-email">${t('email')}</label><input id="reset-email" name="email" type="email" autocomplete="email" maxlength="254" required></div>`}<p class="account-error" role="alert" hidden></p><p class="account-message" role="status" hidden></p><button class="btn full" type="submit">${reset ? t('auth.update') : t('auth.send')}</button></form><div class="account-switch">${button('login', 'Back to sign in', 'text-button')}</div>`;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('input')?.focus();
    return;
  }
  const register = mode === 'register';
  dialog.innerHTML = `<div class="dialog-head"><div><h2 id="dialog-title">${register ? t('account.create.title') : t('account.welcome')}</h2></div>${button('close-dialog', '×', '', 'aria-label="Close dialog"')}</div>${register ? `<p class="subtle">${t('ui.accounts.are.for.adults.aged.18')}</p>` : ''}<form data-community-form="${mode}" class="account-form">${register ? `<div class="field"><label for="account-username">${t('name')}</label><input id="account-username" name="username" autocomplete="username" minlength="3" maxlength="24" required placeholder="${t('ui.your.anime.alias')}"></div>` : ''}<div class="field"><label for="account-email">${t('email')}</label><input id="account-email" name="email" type="email" autocomplete="email" maxlength="254" required placeholder="${t('ui.you.example.com')}"></div><div class="field"><label for="account-password">${t('password')}</label><input id="account-password" name="password" type="password" autocomplete="${register ? 'new-password' : 'current-password'}" minlength="12" maxlength="128" required placeholder="${t('ui.at.least.12.characters')}"></div>${register ? '<div class="field"><label for="account-confirm">' + t('confirm.password') + '</label><input id="account-confirm" name="confirm" type="password" autocomplete="new-password" minlength="12" maxlength="128" required></div><label class="delete-confirm"><input type="checkbox" name="adult" required> ' + t('ui.i.am.18.years.or.older') + '</label><label class="delete-confirm"><input type="checkbox" name="privacy" required><span>' + t('auth.consent', {privacy: `<a href="#privacy" data-action="privacy">${t('auth.link.privacy')}</a>`, terms: `<a href="#terms" data-action="terms">${t('auth.link.terms')}</a>`}) + '</span></label>' : ''}<p class="account-error" role="alert" hidden></p><p class="account-message" role="status" hidden></p><button class="btn full" type="submit">${register ? t('account.create') : t('sign.in')}</button></form><div class="account-switch">${register ? t('ui.already.have.an.account') : t('ui.new.to')} ${button(register ? 'login' : 'register', register ? 'Sign in' : 'Create account', 'text-button')}</div><p class="subtle account-note">${t('ui.your.quiz.progress.and.custom.media')} ${t('auth.read', {privacy: `<a href="#privacy" data-action="privacy">${t('privacy')}</a>`, cookies: `<a href="#cookies" data-action="cookies">${t('auth.link.cookies')}</a>`, terms: `<a href="#terms" data-action="terms">${t('auth.link.terms.title')}</a>`, contact: '<a href="mailto:contact@dailyloops.net">contact@dailyloops.net</a>'})}</p>`;
  cloud.googleButton(dialog);
  if (!register)
    dialog
      .querySelector('.account-switch')
      .insertAdjacentHTML(
        'beforebegin',
        `<div class="account-switch">${button('forgot', 'Forgot password?', 'text-button')}</div>`,
      );
  if (!dialog.open) dialog.showModal();
  dialog.querySelector('input')?.focus();
}
function ownProfileUrl() {
  const u = shownUser();
  if (!u?.hasPicture) return null;
  return u.pictureUrl;
}
function ownLook() {
  const user = shownUser(),
    rewards = social.rewards,
    slots = rewards?.slots || user?.slots;
  return {frame: rewards?.equipped || user?.frame, nameStyle: slots?.name, title: slots?.title, banner: slots?.banner};
}
// The last signed-in account is remembered on this device so a reload shows your name, frame and
// cosmetics at once instead of a guest flash while the server answers. The server stays authoritative.
watchReset();
const ACCOUNT_CACHE = LOOP + '-account-cache-v1';
const accountCache = createAccountCache(ACCOUNT_CACHE);
let adoptedLook = null;
function shownUser() {
  return currentUser || (!accountChecked && cloud.signedIn ? accountCache.user || null : null);
}
function rememberAccount() {
  if (accountChecked) accountCache.remember(currentUser, social.rewards);
}
function anidleSymbolsButton() {
  return button('anidle-symbols', t('anidle.symbols'), 'btn ghost small', 'aria-pressed="' + symbolsOn() + '"');
}
function languageChoices() {
  return languageOptions
    .map(
      ([code, label]) =>
        `<option value="${code}" lang="${code}"${getLanguage() === code ? ' selected' : ''}>${label}</option>`,
    )
    .join('');
}
/** Signed-in players choose their language here. A guest only sees it to get back from another language to English. */
function footerLanguage() {
  if (!currentUser && getLanguage() === 'en') return '';
  return `<label class="language-choice" for="footer-language">${t('language')}<select id="footer-language" data-language>${languageChoices()}</select></label>`;
}
function languageSettings() {
  return `<section class="panel account-settings"><h2>${t('language')}</h2><div class="field"><select id="display-language" aria-label="${t('language')}" data-language>${languageChoices()}</select></div>${anidleSymbolsButton()}</section>`;
}
function shortcutHelp() {
  const keys = [
    [t('keys.enter'), t('keys.submit')],
    ['1 / 2 / 3', t('keys.hint')],
    ['→ / N', t('keys.next')],
    [t('keys.escape'), t('keys.close')],
    ['?', t('keys.show')],
  ];
  dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${t('shortcuts')}</h2>${button('close-dialog', '×', '', 'aria-label="' + t('close') + '"')}</div><dl class="shortcut-list">${keys.map(([key, description]) => `<dt><kbd>${key}</kbd></dt><dd>${description}</dd>`).join('')}</dl>`;
  if (!dialog.open) dialog.showModal();
}
function accountView() {
  if (!currentUser)
    return `<section class="community-intro"><img class="community-logo" src="assets/mark.svg" alt="${t('ui.original.logo')}"><h1>${t('hub.start.account')}</h1><p>${t('hub.account.copy')}</p><div class="hero-actions">${button('register', 'Create account')}${button('login', 'Sign in', 'btn ghost')}</div></section>${languageSettings()}<div class="account-customize">${appearance.accountSections()}</div>`;
  return `<section class="community-intro account-intro${bannerClass(ownLook())}"><span class="mode-label">${t('account.yours')}</span><h1>${nameMarkup(currentUser.username, ownLook(), esc)}</h1><p class="profile-infinity-streak">${t('infinity.best')} <strong>${fmt(infinityBest())}</strong></p></section><section class="panel account-settings"><h2>${t('account')}</h2><p class="subtle">${t('account.public')}</p><div class="hero-actions">${button('export-account', 'Download my account data', 'btn ghost small')}${button('logout', 'Sign out', 'btn ghost small')}</div></section>${languageSettings()}<div class="account-customize">${appearance.accountSections()}</div>${screens.accountSettings?.() || ''}${reminders.view()}${screens.accountSections?.() || ''}${achievementsView()}<section class="panel account-danger"><h2>${t('account.delete')}</h2><p class="subtle">${t('ui.this.permanently.deletes.your.profile.scores')}</p><form data-community-form="delete" class="account-form"><div class="field"><label for="delete-password">${t('account.current.password')}</label><input id="delete-password" name="password" type="password" autocomplete="current-password" minlength="12" maxlength="128" required></div><label class="delete-confirm"><input type="checkbox" name="confirm" required> ${t('ui.i.want.to.delete.my.profile')}</label><p class="account-error" role="alert" hidden></p><button class="btn ghost" type="submit">${t('ui.delete.my.profile')}</button></form></section>`;
}
function currentShare() {
  const s = session();
  return shareResult(s, {
    day: isArchive() ? state.pastDay.day : s.mode === 'daily' ? cloudDaily.day || utcDay() : null,
    streak: dailyStreak()?.current ?? 0,
    practice: s.mode === 'daily' && !remoteDaily(),
    number: fmt,
    averageGuesses: currentDailyStats()?.anidle.averageGuesses,
  });
}
function dailyStatsDay() {
  if (isArchive()) return state.pastDay.original !== false ? state.pastDay.day : null;
  return remoteDaily() && cloudDaily.finished ? cloudDaily.day : null;
}
// Guests prove a finished Daily with their sealed round, so they see how others did as well.
const fetchDailyStats = createDailyStats(
  (path) => communityAPI(path, currentUser ? undefined : {guest: readLocal(GUEST_DAILY_KEY)}),
  (day) => {
    if (day === dailyStatsDay() && ['home', 'game'].includes(view)) render();
  },
);
function currentDailyStats() {
  const day = dailyStatsDay();
  return day ? fetchDailyStats(day) : null;
}
function dailyComparison() {
  return createDailyComparison({currentDailyStats, fmt, esc});
}
function questionDailyStats(...args) { return dailyComparison().questionDailyStats(...args); }
function dailyOverall(...args) { return dailyComparison().dailyOverall(...args); }

function shareActions() {
  return button('share', 'Share result', 'btn') + button('share-image', 'Download image', 'btn secondary small');
}
function scoreButton() {
  if (isLoop() || isArchive() || testMode || practice()) return '';
  const finished = completedCount(session()) === sessionCategories(session()).length;
  if (remoteDaily())
    return finished
      ? '<span class="reward-claimed">' +
          t(currentUser ? 'ui.saved.to.the.leaderboard' : 'ui.saved.in.this.browser') +
          '</span>'
      : '';
  return remoteInfinity() && finished && session().ranked
    ? `<span class="reward-claimed">✓ ${t('infinity.score.saved')}</span>`
    : '';
}
function leaderboardView() {
  const duel = board.mode === 'duel',
    rankedChallenge = challengeMode(board.mode),
    independent = duel || rankedChallenge,
    friendsScope = !independent && board.scope === 'friends',
    entries = board.entries,
    ranked = entries.filter((e) => e.score !== null && e.score !== undefined),
    podium = ranked.slice(0, 3),
    rest = entries.filter((e) => !podium.includes(e)),
    scopeLocked = friendsScope && !currentUser;
  const seg = (prefix, items, current, label) =>
    `<div class="segmented board-filters" role="group" aria-label="${label}">${items.map(([id, text]) => button(prefix + id, text, current === id ? 'selected' : '', 'aria-pressed="' + (current === id) + '"')).join('')}</div>`;
  // Daily and Infinity boards show each player's streak (it also breaks ties).
  const streakBadge = (e) =>
    !independent && Number.isFinite(e.streak) && e.streak > 0
      ? `<span class="leaderboard-streak" title="${board.mode === 'daily' ? t('daily.streak.current') : t('infinity.best')}">🔥 ${fmt(e.streak)}</span>`
      : '';
  const you = (e) => e.isSelf || e.userId === currentUser?.id,
    pic = (e) => (you(e) ? ownProfileUrl() || e.pictureUrl : e.pictureUrl);
  const podiumCard = (e, place) =>
    `<article class="podium-card place-${place} ${you(e) ? 'is-you' : ''}${bannerClass(e)}"><span class="podium-medal" aria-label="${t('ui.rank', {place})}">${place}</span>${avatarMarkup(e.username, pic(e), esc, e.frame)}<h3 class="player-name-wrap">${nameMarkup(e.username, e, esc)}${streakBadge(e)}${you(e) ? '<span class="you-label">' + t('ui.you') + '</span>' : ''}</h3><strong>${fmt(e.score)}</strong><small>${duel ? (e.rounds === 1 ? t('ui.duel', {rounds: fmt(e.rounds)}) : t('ui.duels', {rounds: fmt(e.rounds)})) : e.rounds === 1 ? t('ui.round', {rounds: fmt(e.rounds)}) : t('ui.rounds', {rounds: fmt(e.rounds)})}</small></article>`;
  const row = (e) =>
    `<tr class="${you(e) ? 'your-rank' : ''}${bannerClass(e)}"><td><span class="rank-number">${e.rank ?? '—'}</span></td><td><span class="leaderboard-player">${avatarMarkup(e.username, pic(e), esc, e.frame)}<strong class="player-name-wrap">${nameMarkup(e.username, e, esc)}</strong>${streakBadge(e)}${you(e) ? '<span class="you-label">' + t('ui.you') + '</span>' : ''}</span></td><td class="ranking-score">${e.score === null || e.score === undefined ? '<span class="subtle">' + t('ui.no.round.yet') + '</span>' : `${fmt(e.score)}${duel ? '' : rankedChallenge ? '<small> / ' + fmt(40000) + '</small>' : '<small> / ' + fmt(100000) + '</small>'}`}</td><td>${fmt(e.rounds || 0)}</td></tr>`;
  const empty = duel
    ? `<div class="leaderboard-empty"><h2>${t('board.no.duels')}</h2>${button('duel', 'Play a Duel', 'btn secondary small')}</div>`
    : friendsScope
      ? `<div class="leaderboard-empty"><span class="empty-rank">♧</span><h2>${entries.length > 1 ? t('ui.nobody.has.a.result.here.yet') : t('ui.add.friends.to.start.a.rivalry')}</h2><p>${entries.length > 1 ? t('ui.finish.a.round.in.this.mode') : t('ui.add.friends.by.username.on.the')}</p>${button('friends', 'Open Friends', 'btn secondary small')}</div>`
      : `<div class="leaderboard-empty"><span class="empty-rank">♧</span><h2>${t('board.open')}</h2><p>${t('board.empty.round')}</p></div>`;
  const intro = (friends) =>
    `<section class="community-intro leaderboard-intro"${friends !== friendsScope ? ' aria-hidden="true"' : ''}>
      <span class="mode-label">${friends ? t('ui.friends.leaderboard') : t('ui.community.leaderboards')}</span>
      <h1>${duel ? t('ui.duel.rankings', {dueltime: {quick: t('ui.quick'), bullet: t('ui.bullet'), long: t('ui.long')}[board.duelTime || 'quick']}) : rankedChallenge ? t('ui.rankings', {name: esc(localize(rankedChallenge.name))}) : friends ? t('ui.you.and.your.friends') : t('ui.make.your.loop.count')}</h1>
      <p>${duel ? t('ui.each.time.setting.has.its.own') : rankedChallenge ? t('ui.your.best.completed.challenge') : friends ? t('ui.best.round.per.player.among.you') : t('ui.best.completed.round.per.player.ties')}</p>
    </section>`;
  // Switches precede variable headings and mode-specific controls.
  return `<div class="leaderboard-toolbar leaderboard-modes">${seg(
    'board-mode:',
    [
      ['infinity', t('infinity.nav')],
      ['daily', t('daily')],
      ['duel', t('duel')],
      ['challenges', t('pack')],
    ],
    rankedChallenge ? 'challenges' : board.mode,
    t('ui.leaderboard.mode'),
  )}${button('board-refresh', 'Refresh', 'btn ghost small')}</div><div class="leaderboard-toolbar">${
    independent
      ? ''
      : seg(
          'board-scope:',
          [
            ['global', t('leaderboard.everyone')],
            ['friends', t('friends')],
          ],
          board.scope,
          t('ui.leaderboard.scope'),
        )
  }${
    duel
      ? seg(
          'board-duel-time:',
          [
            ['quick', t('ui.quick.30.s')],
            ['bullet', t('ui.bullet.1.min')],
            ['long', t('ui.long.3.min')],
          ],
          board.duelTime || 'quick',
          t('ui.duel.time'),
        )
      : ''
  }${rankedChallenge ? `<div class="field"><label for="board-challenge">${t('ui.challenge')}</label><select id="board-challenge">${[HARDCORE, ...packs.filter((pack) => pack.ranked)].map((mode) => `<option value="${esc(mode.id)}" ${board.mode === mode.id ? 'selected' : ''}>${esc(localize(mode.name))}</option>`).join('')}</select></div>` : ''}${independent ? '' : `<div class="field"><label for="board-period">${t('leaderboard.period')}</label><select id="board-period"><option value="all" ${board.period === 'all' ? 'selected' : ''}>${t('leaderboard.all')}</option><option value="week" ${board.period === 'week' ? 'selected' : ''}>${t('leaderboard.week')}</option><option value="today" ${board.period === 'today' ? 'selected' : ''}>${t('leaderboard.today')}</option></select></div>`}</div><div class="leaderboard-headings">${intro(false)}${independent ? '' : intro(true)}</div><section class="leaderboard-panel" aria-label="${t('ui.player.rankings')}" aria-busy="${board.loading}">${scopeLocked ? `<div class="leaderboard-empty"><span class="empty-rank">♧</span><h2>${t('board.friend.signin')}</h2><p>${t('ui.the.friends.leaderboard.compares.your.best')}</p>${button('login', 'Sign in', 'btn secondary small')}</div>` : board.loading ? skeleton('rows', t('board.loading')) : board.error ? `<div class="media-error" role="alert">${esc(localize(board.error))} ${button('board-refresh', 'Retry', 'btn ghost small')}</div>` : ranked.length ? `<div class="podium">${[podium[1], podium[0], podium[2]].map((e, i) => (e ? podiumCard(e, [2, 1, 3][i]) : '<div class="podium-spot" aria-hidden="true"></div>')).join('')}</div>${rest.length ? `<div class="leaderboard-table-wrap"><table class="leaderboard-table"><thead><tr><th scope="col">${t('leaderboard.rank')}</th><th scope="col">${t('leaderboard.player')}</th><th scope="col">${duel ? t('ui.elo.rating') : t('leaderboard.best')}</th><th scope="col">${duel ? t('nav.duels') : t('leaderboard.rounds')}</th></tr></thead><tbody>${rest.map(row).join('')}</tbody></table></div>` : ''}` : empty}</section>${independent || friendsScope ? '' : `<div class="leaderboard-join"><div><h2>${currentUser ? t('ui.your.next.round.could.be.here') : t('ui.give.your.score.a.name')}</h2>${currentUser ? '' : `<p class="subtle">${t('ui.create.an.account.to.submit.results')}</p>`}</div><div class="hero-actions">${currentUser ? scoreButton() || button('home', 'Play a round') : button('register', 'Create account')}</div></div>`}`;
}
async function loadLeaderboard() {
  const request = ++boardRequest;
  board.loading = true;
  board.error = '';
  if (view === 'leaderboard') render();
  try {
    if (board.mode !== 'duel' && !challengeMode(board.mode) && board.scope === 'friends' && !currentUser) {
      board.entries = [];
      return;
    }
    const data = await communityAPI(
      '/api/leaderboard?mode=' +
        board.mode +
        '&period=' +
        board.period +
        '&scope=' +
        board.scope +
        (board.mode === 'duel' ? '&time=' + (board.duelTime || 'quick') : ''),
    );
    if (request === boardRequest) board.entries = data.entries;
  } catch (error) {
    if (request === boardRequest) board.error = error.message;
  } finally {
    if (request === boardRequest) {
      board.loading = false;
      if (view === 'leaderboard') render();
    }
  }
}
// Back to the guest save, after signing out or deleting the account.
function resetToGuest() {
  currentUser = null;
  setStateScope(null);
  cloudLoops.clear();
  state = readState();
  ensureSessions();
  social.clear();
  friends.clear();
  cloudDaily.clear();
  cloudInfinity.clear();
  duelUI.clear();
  challengeUI.clear();
}
const refreshAccountData = () =>
  Promise.all([
    social.refresh(),
    refreshStreaks(),
    refreshAchievements(),
    screens.refreshAccount?.(),
    reminders.refresh(),
  ]);
async function submitCommunity(form) {
  const data = new FormData(form),
    mode = form.dataset.communityForm,
    error = form.querySelector('.account-error'),
    submit = form.querySelector('[type="submit"]');
  error.hidden = true;
  submit.disabled = true;
  if (mode === 'forgot' || mode === 'reset') {
    try {
      if (mode === 'forgot') {
        await cloud.requestPasswordReset(String(data.get('email') || '').trim());
        const message = form.querySelector('.account-message');
        message.hidden = false;
        message.textContent = t('ui.if.an.account.exists.for.this');
      } else {
        if (data.get('password') !== data.get('confirm')) throw new Error('Your passwords do not match.');
        await cloud.updatePassword(String(data.get('password')));
        dialog.close();
        toast('Password updated.');
      }
    } catch (cause) {
      error.textContent = localize(cause.message);
      error.hidden = false;
    } finally {
      submit.disabled = false;
    }
    return;
  }
  try {
    if (currentUser && ['login', 'register'].includes(mode)) await communityAPI('/api/account/save', {state});
    if (mode === 'delete') {
      const deletion = await communityAPI('/api/account/delete', {password: data.get('password')});
      await reminders.clear().catch(() => {});
      resetToGuest();
      go('account');
      toast(deletion.scope === 'all' ? NAME + ' profile and last Loop login deleted.' : NAME + ' profile deleted.');
      return;
    }
    if (mode === 'register' && data.get('password') !== data.get('confirm'))
      throw new Error('Your passwords do not match.');
    if (mode === 'register' && (!data.get('adult') || !data.get('privacy')))
      throw new Error('Please confirm your age and the privacy policy.');
    const result = await communityAPI('/api/' + mode, {
      provider: 'supabase',
      username: data.get('username'),
      email: data.get('email'),
      password: data.get('password'),
      adultConfirmed: true,
      privacyAcknowledged: true,
      noticeVersion: POLICY_VERSION,
    });
    if (result.requiresConfirmation) {
      authDialog('login');
      const message = dialog.querySelector('.account-message');
      message.hidden = false;
      message.textContent = t('ui.check.your.email.to.confirm.your');
      dialog.querySelector('#account-email').value = String(data.get('email') || '');
      return;
    }
    const previousUser = currentUser;
    currentUser = result.user;
    cloudInfinity.clear();
    await switchStateForUser(currentUser, previousUser);
    const [, , achievement] = await refreshAccountData();
    dialog.close();
    render();
    if (view === 'friends') await friends.load();
    const welcome =
      mode === 'register'
        ? t('ui.account.created.welcome', {username: currentUser.username})
        : t('ui.welcome.back', {username: currentUser.username});
    toast([welcome, achievement].filter(Boolean).join(' '));
  } catch (cause) {
    error.textContent = localize(cause.message);
    error.hidden = false;
  } finally {
    submit.disabled = false;
  }
}
let libraryPage = 1,
  libraryQuery = '',
  libraryCategory = 'all',
  libraryTimer,
  librarySort = 'az',
  libraryGenre = 'all',
  libraryDetail = null;
const LIBRARY_PAGE = 48,
  LIBRARY_SORTS = [
    ['az', 'A–Z'],
    ['score', 'Top rated'],
    ['new', 'Newest first'],
    ['old', 'Oldest first'],
  ];
let starter,
  pack,
  state = readState(),
  view = 'home',
  selected = null,
  toastTimer;
const packKey = () => pack.key || 'custom';
const remoteDaily = () => !social.active && state.mode === 'daily';
// A More-categories game opened from the Daily overview is the Daily bonus (Dailies 5-12 December had Zoom inside).
const dailyBonus = () =>
  view === 'game' &&
  remoteDaily() &&
  MORE_CATEGORIES.some((c) => c.id === selected) &&
  !cloudDaily.session?.games?.[selected];
const localInfinityStarted = () =>
  Object.values(state.infinity?.games || {}).some(
    (game) => game.scores?.length || game.guesses?.length || game.hints?.length,
  );
/** A round from a smaller list of the player's own: {entries, key, categories, saves(), infinity()}. It is not ranked. */
const practice = () => screens.practice?.() || null;
/** Where the rounds of Infinity and the Category loop are saved. */
const roundSaves = () => practice()?.saves() ?? state;
const remoteInfinity = () =>
  !testMode &&
  !!currentUser &&
  accountChecked &&
  !social.active &&
  !practice() &&
  state.mode === 'infinity' &&
  pack === starter &&
  !localInfinityStarted();
// Infinity rounds have the five main categories (Zoom is its own Category loop).
function newInfinity(number, entries, key, previous = null, practice = false) {
  return createSession('infinity', number, uid(), entries, key, previous, practice);
}
function createLoopSession(id, number, previous) {
  const list = practice();
  return createCategorySession(id, number, uid(), ids(), list ? list.key : packKey(), {
    previous,
    practice: !!list,
    recent: state.recentScreenshotStills || [],
  });
}
const infinityBest = () =>
  currentUser
    ? ((streaks?.owner === currentUser.id ? streaks.infinity?.best : null) ?? cloudInfinity.streak?.best ?? 0)
    : state.infinityStreak?.best || 0;
const infinityCurrent = () =>
  remoteInfinity()
    ? cloudInfinity.streak?.current || 0
    : (currentUser ? state.practiceInfinityStreak : state.infinityStreak)?.current || 0;
function recordInfinityRound(kept) {
  if (state.mode !== 'infinity' || social.active || remoteInfinity()) return;
  const key = currentUser ? 'practiceInfinityStreak' : 'infinityStreak';
  const record = (state[key] ??= {current: 0, best: 0});
  record.current = kept ? record.current + 1 : 0;
  record.best = Math.max(record.best, record.current);
}
// Once a local Infinity round is finished, it extends or resets the streak exactly once.
function countInfinityRound() {
  const s = session();
  if (state.mode !== 'infinity' || social.active || remoteInfinity() || s.streakCounted) return;
  if (completedCount(s) !== sessionCategories(s).length) return;
  s.streakCounted = true;
  recordInfinityRound(streakRound(s));
}
const isArchive = () => !social.active && state.mode === 'archive' && !!state.pastDay?.session;
// Archive (past daily quizzes): on the live site the server picks them from the default pool.
const ids = () =>
  practice()?.entries ??
  (duelUI.active() ||
  challengeUI.active() ||
  social.active ||
  remoteDaily() ||
  remoteInfinity() ||
  (isArchive() && state.pastDay.session.packKey === starter.key)
    ? starter.anime
    : pack.anime);
function animeLookup(entries) {
  const source =
    entries === starter?.anime || entries === practice()?.entries ? starter : entries === pack?.anime ? pack : entries;
  return catalogIndex(source).byId;
}
// Hosted questions arrive masked until answered: the server sends a
// placeholder id plus only the clues unlocked so far (cloud/mask.js). Those entries are looked up here first.
const maskedEntries = new Map();
// Sealed pictures and songs come from Cloudflare (worker/index.js).
const mediaBase = runtimeConfig.mediaUrl || runtimeConfig.functionUrl || '';
// If Cloudflare cannot serve one, the Loop's media function on Supabase still can: it opens the same tokens.
function retryMedia(element) {
  const src = element.getAttribute('src') || '';
  if (!runtimeConfig.mediaUrl || !src.startsWith(mediaBase + '/media/')) return false;
  element.src = runtimeConfig.functionUrl + '-media' + src.slice(mediaBase.length);
  return true;
}
function withMediaBase(value) {
  if (typeof value === 'string') return value.startsWith('/media/') ? mediaBase + value : value;
  if (Array.isArray(value)) return value.map(withMediaBase);
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withMediaBase(item)]));
  return value;
}
function registerMasked(payload, depth = 0) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) || depth > 3) return;
  if (payload.maskedMedia && typeof payload.maskedMedia === 'object')
    for (const [id, entry] of Object.entries(payload.maskedMedia)) maskedEntries.set(id, withMediaBase(entry));
  for (const [key, value] of Object.entries(payload))
    if (key !== 'maskedMedia' && value && typeof value === 'object') registerMasked(value, depth + 1);
}
const anime = (id) => maskedEntries.get(id) || animeLookup(ids()).get(id);
const packEntries = new Map();
function challengeEntries(mode) {
  if (!packEntries.has(mode.id)) packEntries.set(mode.id, themedEntries(starter.anime, mode.filters));
  return packEntries.get(mode.id);
}
function rejectedPackTitle(value, mode) {
  const entries = catalogIndex(starter).matchingTitles(value);
  if (!entries.length || catalogIndex(challengeEntries(mode)).matchingTitles(value).length) return null;
  const {filters} = mode;
  const reason = packRejectReason(entries[0], filters);
  if (reason === 'year') {
    const key = filters.yearMin === undefined ? 'before' : filters.yearMax === undefined ? 'after' : 'range';
    return {entry: entries[0], reason: t('pack.reject.' + key, {from: filters.yearMin, to: filters.yearMax})};
  }
  if (reason === 'ids' && WORDS.notInPack) return {entry: entries[0], reason: t(WORDS.notInPack)};
  const values = new Intl.ListFormat(getLanguage(), {type: 'disjunction'}).format(filters[reason]);
  return {entry: entries[0], reason: t('pack.reject.' + reason, {values})};
}
const cat = (id) => LOOP_CATEGORIES.find((c) => c.id === id);
function loopCategoryAvailable(id) {
  if (id === ZOOM.id) return canPlayZoom(ids());
  if (id === SHUFFLE_ID) return canPlayShuffle(ids());
  if (id === SORT_ID) return canPlaySort(ids());
  if (id === SILHOUETTE_ID) return canPlaySilhouette(ids());
  if (id === EYES_ID) return canPlayEyes(ids());
  if (id === 'connections') return hasHostedCatalog() && canPlayConnections(ids());
  if (id === 'oddone') return hasHostedCatalog() && canPlayOddOne(ids());
  if (id === HIGHERLOWER_ID) return canPlayHigherLower(ids());
  return practice()?.categories.includes(id) ?? true;
}
const isLoop = () => !social.active && state.mode === 'loop';
const hasHostedCatalog = () => pack === starter && runtimeConfig.mode === 'supabase' && !testMode && !practice();
const hostedLoop = () => isLoop() && hasHostedCatalog();
const cloudLoops = new Map();
// A saved local round can still be finished. The next round uses the server.
function remoteLoop(id = selected || state.loopCategory) {
  if (!hostedLoop() || !cat(id)) return null;
  const saved = state.loops[id],
    game = saved?.games[id];
  if (game && !saved.hosted && (game.scores.length || game.hints.length || game.guesses.length)) return null;
  if (!cloudLoops.has(id)) {
    const owner = state;
    const quiz = createCloudDaily(
      {
        user: () => currentUser || GUEST,
        api: async (_, action) => {
          const recent =
            !action || ['restart', 'next-round'].includes(action.action) ? owner.recentScreenshotStills : undefined;
          const next = await requestAPI('/api/loop', {category: id, ...action, token: owner.loops[id]?.token, recent});
          if (state !== owner || cloudLoops.get(id) !== quiz) throw new Error('The active player changed.');
          registerMasked(next);
          if (!next.session?.games?.[id]?.questions.flat().every((key) => anime(key)))
            throw new Error('The quiz library changed. Reload to continue.');
          owner.loops[id] = {...next.session, hosted: true, token: next.token};
          const g = next.session.games[id];
          if (action && ['answer', 'giveup'].includes(action.action)) {
            recordActivity(owner, next.session);
            if (id === 'screenshot' && g.scores.length > g.index) rememberScreenshots(g);
            if (g.done) recordLoop(id, g);
          }
          persist();
          return next;
        },
        active: () => view === 'game' && selected === id && hostedLoop(),
      },
      'loop',
    );
    cloudLoops.set(id, quiz);
  }
  return cloudLoops.get(id);
}
function activeQuiz() {
  if (remoteDaily()) return dailyBonus() ? cloudBonus : cloudDaily;
  if (remoteInfinity()) return cloudInfinity;
  return remoteLoop();
}
// Category loop: endless rounds of a single category (3 questions each, the -dle 1 game).
function loopSession(id = selected || state.loopCategory) {
  if (!cat(id)) id = 'screenshot';
  const list = practice();
  if (!loopCategoryAvailable(id)) id = list?.categories[0] ?? 'screenshot';
  const loops = (roundSaves().loops ??= {});
  const quiz = remoteLoop(id);
  if (quiz)
    return (
      quiz.session || {
        mode: 'loop',
        number: loops[id]?.number || 1,
        category: id,
        games: {[id]: quiz.placeholder.games.screenshot},
      }
    );
  let s = loops[id];
  if ((!list && !validSession(s)) || s?.category !== id || s?.hosted) {
    s = createLoopSession(id, 1);
    loops[id] = s;
  }
  return s;
}
function loopStats(id) {
  const stats = (roundSaves().loopStats ??= {});
  return (stats[id] ??= {rounds: 0, best: 0, total: 0});
}
function recordLoop(id, game) {
  const total = game.scores.reduce((a, b) => a + b, 0);
  const stats = loopStats(id);
  stats.rounds++;
  stats.total += total;
  stats.best = Math.max(stats.best, total);
}
async function replaceLoop(id, old, finished) {
  const quiz = remoteLoop(id);
  if (quiz) return quiz.act(id, finished ? 'next-round' : 'restart');
  const loops = roundSaves().loops;
  if (hostedLoop()) delete loops[id];
  else loops[id] = createLoopSession(id, old.number + Number(finished), old);
  persist();
  return true;
}
async function nextLoop() {
  const id = selected || state.loopCategory,
    old = loopSession(id);
  if (!old.games[id].done) {
    toast('Finish this loop round first.');
    return false;
  }
  return replaceLoop(id, old, true);
}
const session = () =>
  social.active
    ? social.session
    : state.mode === 'daily'
      ? remoteDaily()
        ? dailyBonus()
          ? cloudBonus.session || cloudBonus.placeholder
          : cloudDaily.session || cloudDaily.placeholder
        : state.daily
      : state.mode === 'loop'
        ? loopSession()
        : isArchive()
          ? state.pastDay.session
          : (practice()?.infinity() ??
            (remoteInfinity() ? cloudInfinity.session || cloudInfinity.placeholder : state.infinity));
/** `undo` adds an Undo button. */
function toast(message, undo) {
  const el = document.querySelector('#toast');
  el.textContent = localize(message);
  if (undo) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'toast-undo';
    b.textContent = t('ui.undo');
    b.onclick = () => {
      b.disabled = true;
      undo().catch(onError);
    };
    el.append(' ', b);
  }
  el.classList.add('visible');
  // A popover sits in the top layer, so the toast also shows above an open dialog.
  try {
    el.hidePopover?.();
    el.showPopover?.();
  } catch {}
  clearTimeout(toastTimer);
  toastTimer = setTimeout(
    () => {
      el.classList.remove('visible');
      try {
        el.hidePopover?.();
      } catch {}
    },
    undo ? 8000 : 5500,
  );
}
let cloudSaveTimer;
function persist() {
  if (testMode) return;
  try {
    state.savedAt = Date.now();
    writeState(state);
    if (currentUser) {
      clearTimeout(cloudSaveTimer);
      cloudSaveTimer = setTimeout(() => communityAPI('/api/account/save', {state}).catch(() => {}), 1200);
    }
  } catch {
    toast('Storage is full or blocked. Progress will be lost when you reload.');
  }
}
async function switchStateForUser(user, previous = currentUser) {
  const wantDaily = remoteDaily(),
    // An opened Category loop page (link or reload) stays a loop when the account's saved state loads.
    wantLoop = isLoop();
  clearTimeout(cloudSaveTimer);
  setStateScope(user?.id || null);
  let local = readState();
  if (user) {
    try {
      const cloudSave = await communityAPI('/api/account/save');
      if (cloudSave.state && Number(cloudSave.savedAt) > Number(local.savedAt || 0)) local = cloudSave.state;
    } catch (error) {
      if (!/not found|no cloud save/i.test(error.message))
        toast('Cloud save is offline; this device copy remains available.');
    }
  }
  cloudLoops.clear();
  state = local || {};
  ensureSessions();
  if (wantDaily) state.mode = 'daily';
  if (wantLoop) state.mode = 'loop';
  testDaily = false;
  // The start page may have loaded this player's Daily already (see openStartPage).
  const opened =
    openedFor === (user?.id ?? null) && !!cloudDaily.session && sessionAnimeKnown(cloudDaily.session, starter.anime);
  openedFor = undefined;
  if (!opened) cloudDaily.setMode(user ? 'daily' : 'daily/guest');
  if (user) claimGuestShards();
  if (remoteDaily() && !opened) await cloudDaily.load();
}
function sessionRules() {
  return createSessionRules({cat, packKey, anime, maskedEntries, animeLookup});
}
function validSession(...args) { return sessionRules().validSession(...args); }
function hasProgress(...args) { return sessionRules().hasProgress(...args); }
function knownEntry(...args) { return sessionRules().knownEntry(...args); }
function sessionAnimeKnown(...args) { return sessionRules().sessionAnimeKnown(...args); }
function archive(s) {
  if (!s || !Object.values(s.games || {}).some((g) => g.scores?.length)) return;
  state.history ??= [];
  const key = `${s.mode}:${s.seed}`;
  if (state.history.some((r) => r.key === key)) return;
  captureRound(state, s, pack.name);
  state.history.unshift({...snapshotRound(s, pack.name), key});
  state.history = state.history.slice(0, 100);
}
function ensureSessions() {
  if (packKey() === 'expanded-pool-v3') {
    for (const key of ['daily', 'infinity']) {
      const prior = state[key];
      if (
        prior?.version === 2 &&
        prior.packKey === 'real-pool-v2' &&
        CATEGORIES.every((c) => prior.games?.[c.id]?.questions?.flat().every((id) => anime(id)))
      ) {
        prior.packKey = packKey();
        if (key === 'daily') prior.seed = `${utcDay()}:${packKey()}`;
      }
    }
  }
  state.version = 1;
  state.history = Array.isArray(state.history) ? state.history : [];
  if (state.pastDay && !validPastDay(state.pastDay)) delete state.pastDay;
  state.mode =
    ['daily', 'loop'].includes(state.mode) || (state.mode === 'archive' && state.pastDay) ? state.mode : 'infinity';
  state.loops = state.loops && typeof state.loops === 'object' ? state.loops : {};
  for (const [id, loop] of Object.entries(state.loops)) if (!cat(id) || !validSession(loop)) delete state.loops[id];
  if (!cat(state.loopCategory)) state.loopCategory = 'screenshot';
  if (!validSession(state.daily) || state.daily.seed !== `${utcDay()}:${packKey()}`) {
    if (validSession(state.daily)) archive(state.daily);
    state.daily = createSession('daily', utcDay(), `${utcDay()}:${packKey()}`, pack.anime, packKey());
  }
  if (state.infinity && !validSession(state.infinity)) archive(state.infinity);
  if (!validSession(state.infinity)) state.infinity = newInfinity(1, pack.anime, packKey());
  // Rounds started while Infinity still had Zoom drop it.
  else dropZoomGame(state.infinity);
  persist();
}
function questionFrames(g, roundIndex = g.index) {
  const a = anime(g.questions[roundIndex]);
  // A round saved before a pool update may point past a shortened list: fall back to a picture of the same entry the
  // question does not use yet, a different one per missing frame (the same choice as the server, cloud/mask.js).
  const list = a.screenshots,
    frames = g.frames?.[roundIndex]?.length ? g.frames[roundIndex] : list.map((_, i) => i),
    used = new Set(frames.filter((f) => list[f])),
    free = list.map((_, i) => i).filter((i) => list[i] && !used.has(i)),
    missing = frames.filter((f) => !list[f]);
  return frames.map(
    (i) => list[i] ?? (free.length ? list[free[missing.indexOf(i) % free.length]] : list[i % list.length]),
  );
}
function rememberScreenshots(game) {
  const shots = questionFrames(game).slice(0, 1 + Number(game.hints.includes(1)) + Number(game.hints.includes(2)));
  const seen = new Set((state.recentScreenshotStills || []).filter((url) => !shots.includes(url)));
  for (const shot of shots) if (shot) seen.add(shot);
  state.recentScreenshotStills = [...seen].slice(-27);
}
function questionCharacter(g, index, roundIndex = g.index) {
  const a = anime(g.questions[roundIndex][index]),
    ref = g.characterRefs?.[roundIndex]?.[index],
    c = a.characters?.find((c) => c.id === ref);
  return c
    ? {
        ...a,
        character: c.name,
        characterAliases: c.aliases,
        characterImage: c.image,
        characterId: c.id,
        characterWorks: c.works,
      }
    : a;
}
function categorySummary(g) {
  const dle = selected === 'anidle' && remoteDaily() && !cloudDaily.test && !isArchive();
  const total = g.scores.reduce((a, b) => a + b, 0);
  return `<div class="category-score"><span>${localize(cat(selected).name)} ${t('ui.complete')}</span><strong>${fmt(dailyBonus() ? bonusTotal(g) : total)}</strong><span>${dailyBonus() ? t('ui.of.loop.shards', {count: fmt(BONUS_SHARDS * g.questions.length)}) : t('ui.of.points', {max: fmt(cat(selected).max)})}</span>${button('share', '↗', 'share-button', 'aria-label="Share result"') + button('share-image', '↓', 'share-button', 'aria-label="Download result image"')}</div>${dle ? dleActions(currentUser ? 'dle-bonus' : 'login') : !isLoop() ? `<div class="loop-next-top">${nextCategoryButton()}</div>` : ''}${isLoop() ? `<div class="loop-next-top">${button('loop-next', '⟳ Next loop round')}</div>` : ''}<div class="round-results">${g.questions
    .map((q, r) => {
      const a = selected === 'character' || selected === SORT_ID ? null : anime(q),
        m = a?.[selected];
      return `<article class="round-result"><div class="round-result-top"><h3>${t('ui.question', {count: r + 1})}${screens.resultLevel?.(g, r) || ''}</h3><strong>${dailyBonus() ? '+' + shardText(bonusEarned(g, r)) : t('share.points', {count: fmt(g.scores[r])})}</strong></div>${
        selected === 'oddone'
          ? oddOneView(g, r)
          : selected === SORT_ID
            ? extra.sortReveal(g, r)
            : selected === 'character'
              ? `<div class="result-characters">${q
                  .map((_, i) => {
                    const c = questionCharacter(g, i, r),
                      answer = g.answers[r]?.entries?.[i];
                    return `<div><img ${fastSrc(c.characterImage, 320, esc)} alt="${esc(c.character)}">${characterFeedback(c, answer)}</div>`;
                  })
                  .join('')}</div>`
              : `<div class="result-anime">${a.cover ? `<img class="result-cover" ${fastSrc(a.cover, 320, esc)} alt="${t('ui.cover')}">` : ''}<div><h3>${titleMarkup(a)}</h3><p class="subtle">${a.year || ''}${m?.song ? ' · ' + esc(m.song) : ''}${m?.artist ? ' · ' + esc(m.artist) : ''}</p>${selected === 'anidle' && g.answers[r]?.correct === 0.5 ? `<p class="subtle">${t(WORDS.halfPoints)}</p>` : ''}${
                  selected === 'screenshot' || selected === ZOOM.id || selected === SHUFFLE_ID
                    ? `<div class="result-thumbs">${questionFrames(g, r)
                        .map((src, i) =>
                          button(
                            `enlarge-scene:${r}:${i}`,
                            `<img ${fastSrc(src, 640, esc)} alt="">`,
                            'scene-zoom',
                            `aria-label="${t('ui.enlarge.scene.of.question', {n: i + 1, n2: r + 1})}"`,
                          ),
                        )
                        .join('')}</div>`
                    : screens.resultMedia?.(m) || ''
                }</div></div>`
      }${questionDailyStats(selected, r, g.guesses.length)}</article>`;
    })
    .join(
      '',
    )}</div>${dle ? reviewPanel(`${highlights(g.guesses.map(x => ({n: x.attempt, score: daily.clueMatches(compareAnime(anime(x.id), anime(g.questions[0])))})))}${g.guesses.length ? anidleView(g) : anidleTrack(g)}`) : ''}<div class="summary-actions">${dle ? (nextCategory() ? nextCategoryButton() : '') : isLoop() ? `${button('loop-next', '⟳ Next loop round')}${button('home', 'Back to overview', 'btn ghost')}${loopSummary(selected)}` : `${nextCategory() ? nextCategoryButton() : ''}${state.mode === 'infinity' && canAdvance(session()) ? button('next', t('ui.new.loop')) : ''}${button('home', 'Back to overview', nextCategory() || state.mode === 'infinity' ? 'btn ghost' : 'btn')}${isArchive() && !nextCategory() ? button('archive', 'Back to Archive', 'btn secondary') : ''}`}</div>`;
}
function loopSummary(id) {
  const stats = loopStats(id);
  return stats.rounds
    ? `<p class="subtle loop-stats">${stats.rounds === 1 ? t('ui.loop.round', {rounds: fmt(stats.rounds)}) : t('ui.loop.rounds', {rounds: fmt(stats.rounds)})} · ${t('ui.best.average', {best: fmt(stats.best), rounds: fmt(Math.round(stats.total / stats.rounds)), max: fmt(cat(id).max)})}</p>`
    : '';
}
function characterFeedback(a, r) {
  return `<div class="character-feedback"><p class="field-result ${r?.character ? 'correct' : 'incorrect'}"><span aria-label="${r?.character ? t('ui.name.correct') : t('ui.name.incorrect')}">${r?.character ? '✓' : '✕'}</span><strong>${esc(a.character)}</strong></p><p class="field-result ${r?.anime === 0.5 ? 'partial' : r?.anime ? 'correct' : 'incorrect'}"><span aria-label="${r?.anime === 0.5 ? t(WORDS.halfCredit) : r?.anime ? t('ui.anime.correct') : t('ui.anime.incorrect')}">${r?.anime === 0.5 ? '½' : r?.anime ? '✓' : '✕'}</span>${titleMarkup(a)}</p><span class="subtle">${t('ui.points', {n: fmt((r?.character ? 2000 : 0) + creditPoints(r?.anime)), n2: fmt(2500)})}</span></div>`;
}
/** The guess that opens the clue panel. */
const FIRST_CLUE = Math.min(...Object.keys(MILESTONES).map(Number));
function dleView() {
  return createDleView({hintResource, esc, synopsisText, ids, animeLookup, challengeUI, state, anime, titleMarkup, anidleTrack, field, button, FIRST_CLUE});
}
function anidleView(...args) { return dleView().anidleView(...args); }
/** Keeps one number (or "≥ 6.2") on a single line inside a value pill; ranges may only wrap after the dash. */


/** Paints the played / chosen part of a range slider (read by CSS as --fill). */
function fillRange(input) {
  const min = Number(input.min || 0),
    max = Number(input.max || 100),
    pct = max > min ? ((Number(input.value) - min) / (max - min)) * 100 : 0;
  input.style.setProperty('--fill', pct.toFixed(1) + '%');
}
// Top bar: related pages share one entry and switch with tabs on the page, like the Shop's own tabs.
const NAV_GROUPS = [
  {label: 'Overview', pages: [['home', 'Overview']]},
  {label: 'Statistics', pages: [['stats', 'Statistics']]},
  {label: 'Leaderboards', pages: [['leaderboard', 'Leaderboards']]},
  {
    label: 'Multiplayer',
    pages: [
      ['rooms', 'Party rooms'],
      ['duel', 'Duels'],
    ],
  },
  {label: 'Friends', pages: [['friends', 'Friends']]},
  {
    label: 'Shop',
    pages: [
      ['appearance', 'Shop'],
      ['rewards', 'Daily rewards'],
    ],
  },
];
const navMemory = {};
function navGroup() {
  const page = view === 'room' ? 'rooms' : view;
  return NAV_GROUPS.find(({pages}) => pages.some(([id]) => id === page));
}
function subnav() {
  const group = navGroup();
  if (!group || group.pages.length < 2) return '';
  const page = view === 'room' ? 'rooms' : view;
  navMemory[group.label] = page;
  return `<nav class="appearance-tabs page-subnav" aria-label="${esc(localize(group.label))}">${group.pages
    .map(([id, label]) =>
      button(id, localize(label), id === page ? 'selected' : '', id === page ? 'aria-current="page"' : ''),
    )
    .join('')}</nav>`;
}
// The same list powers the picker and its two adjacent-category buttons.
function loopChoices() {
  // Where Silhouette already is one of the five main categories, the longer one is not offered a second time.
  return LOOP_CATEGORIES.filter(
    ({id}) => (id !== SILHOUETTE_ID || !SILHOUETTE_SLOT || id === selected) && loopCategoryAvailable(id),
  );
}
function loopPicker() {
  const choices = loopChoices();
  if (!choices.length) return '';
  const position = Math.max(
    0,
    choices.findIndex((c) => c.id === selected),
  );
  const current = choices[position];
  const jump = (step) => {
    const target = choices[(position + step + choices.length) % choices.length];
    const label =
      step < 0
        ? t('ui.previous.category', {name: localize(target.name)})
        : t('ui.next.category', {name: localize(target.name)});
    return button(
      'play:' + target.id,
      `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${step < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`,
      'loop-jump',
      `aria-label="${esc(label)}" title="${esc(label)}"`,
    );
  };
  return `<nav class="loop-chooser" aria-label="${t('loop')}">
    ${jump(-1)}
    <label class="loop-choice">
      <span class="nav-icon">${catIcon(current.id)}</span>
      <span class="loop-current">${esc(localize(current.name))}</span>
      <small>${t('ui.round.2', {number: session().number})}</small>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      <select aria-label="${t('ui.choose.a.loop.category')}" id="loop-picker">${choices
        .map((c) => {
          const saved = roundSaves().loops?.[c.id];
          const game = saved?.games?.[c.id];
          const status = !game ? '' : game.done ? ' · ✓' : ' · ' + t('ui.round.2', {number: saved.number});
          return `<option value="${c.id}"${c.id === current.id ? ' selected' : ''}>${esc(localize(c.name) + status)}</option>`;
        })
        .join('')}</select>
    </label>
    ${jump(1)}
  </nav>`;
}
function categoryNav(s) {
  if (isLoop()) return loopPicker();
  if (selected === HIGHERLOWER_ID && s.games[selected]?.lives) return '';
  return `<nav aria-label="${t('nav.categories')}">${sessionCategories(s)
    .map((c) => {
      const g = s.games[c.id];
      const status = g.done
        ? dailyBonus() && c.id === selected
          ? shardText(bonusTotal(g))
          : t('share.points', {count: fmt(g.scores.reduce((a, b) => a + b, 0))})
        : g.scores.length
          ? g.lives
            ? t('ui.hl.right', {count: hlRight(g), total: HL_GOAL})
            : dailyBonus() && c.id === selected
              ? t('ui.questions', {n: g.scores.length, rounds: c.rounds})
              : `${fmt(g.scores.reduce((a, b) => a + b, 0))} · ${g.scores.length} / ${c.rounds}`
          : t('ui.ready.to.play');
      return button(
        `play:${c.id}`,
        `<span class="nav-icon">${catIcon(c.id)}</span><span>${localize(c.name)}<small>${status}</small></span><span class="nav-check">${g.done ? '✓' : ''}</span>`,
        view === 'game' && selected === c.id ? 'active' : '',
      );
    })
    .join('')}</nav>`;
}

// The category strip sits right under the mode tabs it belongs to (not in the sticky header).
const gameCats = (s) => `<div class="dn-cats game-cats">${categoryNav(s)}</div>`;
function shell(content) {
  return `${nextHeader(session())}<main class="page" id="main">${subnav()}${content}</main><footer class="footer"><span>${t('ui.unofficial.fan.project.austria')}</span><span class="policy-footer-links footer-help-links"><a href="https://dailyloops.net/">${t('ui.all.daily.loops')}</a><a href="#library" data-action="library">${t('library')}</a>${currentUser ? '' : `<a href="#account" data-action="theme-picker">${t('appearance.tab.themes')}</a>`}<a href="#help" data-action="help-page">${t('help')}</a><a href="#bug-report" data-action="bug-report">${t('bug')}</a><a href="#bug-report" data-action="copyright:">${t('ui.report.copyright')}</a><a href="#privacy" data-action="privacy">${t('privacy.legal')}</a></span>${footerLanguage()}</footer>`;
}
function modeToolbar(partsOnly = false) {
  // The modes plus the Archive (past Dailies) as the last tab. My List (an Infinity/Category filter)
  // is a secondary control next to the round info.
  const dailyView = state.mode === 'daily' || view === 'archive' || isArchive();
  const modes = [
    [
      'mode-daily',
      t('daily'),
      t('mode.short.daily'),
      dailyView && view !== 'challenge' && view !== 'archive' && !isArchive(),
    ],
    [
      'mode-infinity',
      t('infinity.nav'),
      t('mode.short.infinity'),
      state.mode === 'infinity' && view !== 'archive' && view !== 'challenge',
    ],
    [
      'mode-loop',
      t('loop.nav'),
      t('mode.short.loop'),
      state.mode === 'loop' && view !== 'archive' && view !== 'challenge',
    ],
    ['challenge', t('pack'), t('pack'), view === 'challenge'],
    [
      'archive',
      '🗓 ' + t('archive'),
      t('mode.short.archive'),
      (view === 'archive' || isArchive()) && view !== 'challenge',
    ],
  ];
  const extra = screens.toolbarButton?.() || '';
  const info =
    view === 'challenge'
      ? ''
      : view === 'archive'
        ? t('ui.practice.not.on.the.leaderboard')
        : state.mode === 'infinity'
          ? `${t('infinity.info', {number: `<strong>${session().number}</strong>`})}${practice() ? ' · ' + t(WORDS.practice) : ''}`
          : state.mode === 'loop'
            ? view === 'game'
              ? ''
              : t('ui.endless.rounds.of.one.category')
            : isArchive()
              ? `${esc(prettyDay(state.pastDay.day))} · ${state.pastDay.original === false ? t('ui.rebuilt.questions') : t('ui.practice.not.on.the.leaderboard.2')}`
              : `${testDaily ? '<strong>Test Daily</strong> · random questions, not scored' : `${displayDay(cloudDaily.day || utcDay()) + ' ' + t('ui.utc')} · <span id="countdown"></span>`}${
                  currentUser?.isAdmin
                    ? ` · ${button('daily-test', testDaily ? 'Back to real Daily' : 'Test Daily (admin)', 'link-button')}${testDaily ? ' · ' + button('daily-test-new', 'New test', 'link-button') : ''}`
                    : ''
                }`;
  // Admins: test Infinity and Category loops without saving anything.
  const testChip =
    currentUser?.isAdmin && ['infinity', 'loop'].includes(state.mode) && !social.active && view !== 'challenge'
      ? button(
          'admin-test-mode',
          testMode ? '✓ Test mode · not saved' : 'Test mode (admin)',
          'toolbar-chip' + (testMode ? ' selected test-mode-chip' : ''),
          'aria-pressed="' +
            !!testMode +
            '" title="Play without saving: no statistics, streaks, achievements, cloud copy or leaderboard. Turning it off restores your real progress."',
        )
      : '';
  // The new design lists the Archive with the modes, so it is not repeated here.
  const roundLabel =
    extra || testChip || info ? `<span class="round-label">${extra}${testChip}<span>${info}</span></span>` : '';
  if (partsOnly) return roundLabel;
  return `<div class="toolbar"><div class="segmented mode-tabs" role="group" aria-label="${t('ui.game.mode')}">${modes.map(([id, label, short, on]) => button(id, `<span class="mode-full">${label}</span><span class="mode-short">${short}</span>`, on ? 'selected' : '', `aria-label="${esc(label)}" aria-pressed="${on}"`)).join('')}</div>${roundLabel}</div>`;
}

function nextButton(cls = 'btn') {
  if (social.active) return '';
  const s = session();
  if (state.mode === 'loop') {
    const id = selected || state.loopCategory;
    return view === 'game' && s.games[id].done ? button('loop-next', '⟳ Next loop round', cls) : '';
  }
  return state.mode === 'infinity'
    ? button(
        'next',
        'Next Infinity round',
        cls,
        canAdvance(s) ? '' : 'aria-disabled="true" title="Complete every category first."',
      ) +
        (!canAdvance(s) && hasProgress(s)
          ? button(
              'infinity-restart',
              '↻ Fresh round',
              cls.includes('small') ? 'btn ghost small' : 'btn ghost',
              'title="Throw this round away and start a new one. It will not count in your stats."',
            )
          : '')
    : button('home', 'Back to overview', cls);
}
function loopDashboard() {
  // One cover per card, also for the More categories.
  const covers = (practice()?.entries ?? pack.anime).filter((a) => a.cover).slice(0, LOOP_CATEGORIES.length);
  const categories = LOOP_CATEGORIES.filter(
    ({id}) => (id !== SILHOUETTE_ID || !SILHOUETTE_SLOT) && loopCategoryAvailable(id),
  );
  return `${nextHero()}<section class="hub-picker" aria-label="${t('ui.choose.a.category.to.loop')}"><div class="category-grid loop-grid">${categories
    .map((c, index) => {
      const loop = roundSaves().loops?.[c.id],
        g = loop?.games[c.id],
        stats = loopStats(c.id);
      return `<button class="category-card hub-game-card" data-category="${c.id}" data-action="play:${c.id}">${covers[index] ? `<img class="hub-card-art" ${fastSrc(covers[index].cover, 640, esc)} alt="" loading="lazy" decoding="async">` : ''}<div class="card-top"><span class="category-icon">${catIcon(c.id)}</span><span class="badge">${loop ? t('ui.round.2', {number: loop.number}) : c.rounds === 1 ? t('ui.1.game.round') : t('ui.3.questions.round')}</span></div><div class="hub-card-copy"><h3>${c.id === ZOOM.id ? t('zoom.loop') : t('ui.loop', {name: localize(c.name)})}</h3><p>${localize(c.description)}</p><div class="card-bottom"><span>${stats.rounds ? t('ui.best.rounds', {best: fmt(stats.best), rounds: fmt(stats.rounds)}) : t('ui.up.to.per.round', {max: fmt(c.max)})}</span><strong>${g && (g.scores.length || g.guesses.length || g.answers?.length) ? t('continue') : t('ui.loop.2')} <span aria-hidden="true">⟳</span></strong></div></div></button>`;
    })
    .map((html, i) =>
      categories[i] === categories.find((c) => MORE_CATEGORIES.includes(c))
        ? `</div><div class="more-categories" role="separator"><span>${t('loop.more')}</span></div><div class="category-grid loop-grid more-grid">${html}`
        : html,
    )
    .join('')}</div></section>`;
}
function infinityGate() {
  if (!cloudInfinity.loading && !cloudInfinity.error)
    queueMicrotask(() =>
      cloudInfinity
        .load()
        .then(() => {
          if (remoteInfinity()) render();
        })
        .catch(onError),
    );
  return pendingHero(
    t('infinity'),
    cloudInfinity.error
      ? t('ui.infinity.is.unavailable') + ' ' + esc(localize(cloudInfinity.error))
      : t('ui.loading.infinity'),
    cloudInfinity.error ? button('infinity-retry', 'Try again') : '',
    true,
  ) + (cloudInfinity.error ? '' : skeleton('cards', t('ui.loading.infinity')));
}
function dailyGate() {
  if (accountChecked && !cloudDaily.loading && !cloudDaily.error)
    queueMicrotask(() =>
      cloudDaily
        .load()
        .then(() => {
          if (remoteDaily()) render();
        })
        .catch(onError),
    );
  const waiting = !accountChecked || cloudDaily.loading || !cloudDaily.error;
  return pendingHero(
    t('daily') + ' · ' + dnDate(),
    waiting ? t('daily.loading.questions') : t('daily.unavailable') + ' ' + esc(localize(cloudDaily.error)),
    waiting ? '' : button('daily-retry', 'Try again'),
  ) + (waiting ? skeleton('cards', t('daily.loading.questions')) : '');
}
/** True when every game (and character) a session refers to exists in the given library. */
// Masked ranked questions (see maskedEntries) count as known once the server has sent their placeholder.


// ===== Archive: replay past daily quizzes as practice (no leaderboard, shards or streaks) =====
const validPastDay = (p) =>
  !!p &&
  /^\d{4}-\d{2}-\d{2}$/.test(p.day || '') &&
  p.session?.version === 2 &&
  sessionAnimeKnown(p.session, starter.anime);
function prettyDay(day) {
  const [y, m, d] = String(day).split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(getLanguage(), {month: 'short', day: 'numeric'});
}
const displayDay = (day) => (getLanguage() === 'de' ? day.split('-').reverse().join('.') : day);
const archiveToday = utcDay;
// Every day from the first daily (ARCHIVE_START) up to yesterday, newest first.
function archiveDays() {
  const [y, m, d] = archiveToday().split('-').map(Number),
    days = [];
  for (let i = 1; ; i++) {
    const day = dayKey(new Date(y, m - 1, d - i));
    if (day < ARCHIVE_START) break;
    days.push(day);
  }
  return days;
}
function rememberPastDay() {
  const p = state.pastDay;
  if (!p || !hasProgress(p.session)) return;
  (state.archiveScores ??= {})[p.day] = {
    score: totalScore(p.session),
    done: completedCount(p.session),
    total: sessionCategories(p.session).length,
    ...(p.original === false ? {rebuilt: true} : {}),
  };
}
// Archive Dailies of 5-12 December 2026 have six categories; older saves don't record the total.
const archiveFinished = (r) => !!r && r.done === (r.total || CATEGORIES.length);
function archiveView() {
  rememberPastDay();
  const scores = state.archiveScores || {};
  return `${modeToolbar()}<section class="archive-heading"><span class="mode-label">${t('archive')}</span><h1>${t('archive.heading')}</h1><p>${t('ui.every.daily.quiz.since.with.the', {count: new Date(ARCHIVE_START + 'T12:00:00').toLocaleDateString(getLanguage(), {month: 'long', day: 'numeric', year: 'numeric'})})}</p></section>${archiveDays().length ? '' : `<p class="archive-empty">${t('ui.no.archived.days.yet.todays.daily')}</p>`}<div class="archive-grid">${archiveDays()
    .map((day) => {
      const r = scores[day], dailyPoints = dailyStreak()?.results?.[day]?.score,
        current = state.pastDay?.day === day,
        finished = archiveFinished(r),
        label = r ? (finished ? t('archive.replay') : current ? t('continue') : t('ui.restart')) : t('game.play');
      return `<article class="archive-day ${finished ? 'is-done' : ''} ${current && state.mode === 'archive' ? 'is-current' : ''}"><div><strong>${esc(prettyDay(day))}</strong><small>${new Date(day + 'T12:00:00').toLocaleDateString(getLanguage(), {weekday: 'long'})}</small></div><p>${Number.isFinite(dailyPoints) ? t('daily') + ' · ' + fmt(dailyPoints) + (r ? '<br>' : '') : ''}${r ? t('ui.points.categories', {n: fmt(r.score), done: r.done, total: r.total || CATEGORIES.length}) : Number.isFinite(dailyPoints) ? '' : t('ui.not.played.yet')}${r?.rebuilt ? '<br><span class="archive-rebuilt">' + t('ui.rebuilt.questions.2') + '</span>' : ''}</p>${button('archive-play:' + day, label, finished ? 'btn ghost small' : 'btn small')}</article>`;
    })
    .join('')}</div>`;
}
async function playArchiveDay(day, {replay = false} = {}) {
  if (!archiveDays().includes(day)) throw new Error('This day is not in the archive.');
  rememberPastDay();
  let session,
    original = true;
  const done = archiveFinished(state.archiveScores?.[day]);
  if (state.pastDay?.day === day && !(done && replay)) ({session, original = true} = state.pastDay);
  else {
    const data = await communityAPI('/api/daily/archive?day=' + day);
    session = data.session || createSession('daily', day, `${day}:${starter.key}`, starter.anime, starter.key);
    original = data.original !== false;
  }
  // Own mode/seed so history and statistics keep archive rounds apart from real dailies.
  Object.assign(session, {mode: 'archive', seed: 'archive:' + day});
  state.pastDay = {day, session, original};
  state.mode = 'archive';
  persist();
  go('home');
}
function nextHeader(s) {
  const page = view === 'room' ? 'rooms' : view,
    on = (...ids) => ids.includes(page);
  const guest = !currentUser ? guestStats() : null,
    user = shownUser();
  const account =
    (currentUser?.isAdmin ? '<a class="dn-chip dn-admin" href="admin.html">Admin</a>' : '') +
    (user
      ? `<button type="button" class="dn-account" data-action="account" aria-label="${esc(t('account.settings', {username: user.username}))}" title="${t('ui.account.settings', {username: esc(user.username)})}">${avatarMarkup(user.username, ownProfileUrl(), esc, ownLook().frame, {variant: 'avatar'})}</button>`
      : !accountChecked && cloud.signedIn
        ? '<span class="sk"><i class="sk-dot"></i></span>'
        : `<button type="button" class="btn dn-signin" data-action="account" title="${esc(t('sign.in'))}"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3h6v18h-6M3 12h12m-5-5 5 5-5 5"/></svg><span>${esc(t('sign.in'))}</span></button>`);
  return dnHeader({
    brand: [NAME.slice(0, -4), 'Loop'],
    nav: [
      ['home', t('game.play'), on('home', 'game', 'archive', 'challenge', 'loops', 'help')],
      ['stats', t('stats'), on('stats')],
      ['rooms', t('nav.multiplayer'), on('rooms', 'duel')],
      ['leaderboard', t('boards'), on('leaderboard')],
      ['friends', t('friends'), on('friends')],
      ['appearance', t('shop'), on('appearance', 'rewards')],
    ],
    extra: currentUser?.isAdmin ? '<a class="dn-admin-nav" href="admin.html">Admin</a>' : '',
    shards: currentUser ? social.rewards?.balance || 0 : guest?.shards || 0,
    streak: guest ? guest.streak || 0 : (dailyStreak()?.current ?? 0),
    design: designButton(),
    account,
  });
}
function nextModes(s, dailyAction) {
  const dailyView = state.mode === 'daily' || view === 'archive' || isArchive();
  return [
    {
      action: dailyAction ?? 'mode-daily',
      label: t('daily'),
      on: dailyView && !isArchive() && !['archive', 'challenge'].includes(view),
      meta: s ? t('ui.pts', {s: fmt(sessionMax(s))}) : '',
    },
    {
      action: 'mode-infinity',
      label: t('infinity.nav'),
      on: state.mode === 'infinity' && !['archive', 'challenge'].includes(view),
      meta: s ? t('ui.round.2', {number: s.number}) : '',
    },
    {
      action: 'mode-loop',
      label: t('loop.nav'),
      on: state.mode === 'loop' && !['archive', 'challenge'].includes(view),
      meta: t('ui.endless'),
    },
    {action: 'challenge', label: t('pack'), on: view === 'challenge'},
    {
      action: 'archive',
      label: t('ui.archive'),
      on: (view === 'archive' || isArchive()) && view !== 'challenge',
      meta: t('ui.past.dailies'),
    },
  ];
}
const dnDate = () =>
  new Date().toLocaleDateString(getLanguage(), {weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC'});
// Size the heading to the tallest translated mode title.
function modeTitle(active) {
  const titles = {
    infinity: `${t('hero.more')}<br><span>${t('hero.loop')}</span>`,
    daily: `${t('hero.name')}<br><span class="dn-daily-game">${t('hero.what')}</span>`,
    loop: t('ui.one.category') + '<br><span>' + t('ui.endless.rounds') + '</span>',
  };
  return Object.entries(titles).map(([id, title]) =>
    `<bdi class="mode-title"${id === active ? '' : ' aria-hidden="true"'}>${title}</bdi>`,
  ).join('');
}
// Category loop: hero only, the loop cards stay below it.
function nextHero() {
  const s = session(),
    ls = loopSession(),
    c = cat(ls.category),
    lg = ls.games?.[c.id],
    started = lg && !lg.done && (lg.scores.length || lg.guesses?.length || lg.hints?.length);
  return dnHero({
    eyebrow: NAME + ' · ' + dnDate(),
    title: modeTitle('loop'),
    modes: nextModes(s),
    tools: modeToolbar(true),
    blurb: t('ui.pick.a.category.and.keep.looping'),
    frame: {
      img: fastSrc(HERO_FRAME, 1280, esc),
      label: t('loop'),
      cta: button(
        'play:' + c.id,
        started ? t('ui.continue.loop', {name: localize(c.name)}) : t('ui.start.loop', {name: localize(c.name)}),
      ),
    },
  });
}
function homeHero({s, dailyAction, infinity = false, label, cta, blurb, progress}) {
  return dnHero({
    eyebrow: NAME + ' · ' + dnDate(),
    title: modeTitle(infinity ? 'infinity' : 'daily'),
    modes: nextModes(s, dailyAction),
    blurb,
    tools: modeToolbar(true),
    frame: {img: fastSrc(HERO_FRAME, 1280, esc), label, cta},
    progress,
  });
}
function pendingHero(label, message, cta = '', infinity = false) {
  return homeHero({label, cta, infinity, blurb: `<span role="status">${message}</span>`});
}
function nextHome(s, categories, covers, first, count) {
  const infinity = state.mode === 'infinity',
    done = count === categories.length;
  const label = infinity
    ? t('ui.infinity') + ' ' + t('ui.round.2', {number: s.number})
    : isArchive()
      ? t('archive') + ' · ' + prettyDay(state.pastDay.day)
      : t(remoteDaily() ? 'daily' : 'daily.practice') + ' · ' + dnDate();
  const playAction = first && `play:${first.id}`;
  const cta = first
    ? button(
        playAction,
        (count
          ? t('game.keep')
          : infinity
            ? t('ui.start.the.round')
            : isArchive()
              ? t('ui.play.this.day')
              : t('ui.play.the.daily')) + ' ▶',
      )
    : infinity
      ? nextButton()
      : isArchive()
        ? button('archive', 'Pick another day ▶')
        : button(`play:${categories[0].id}`, 'View results ▶');
  return `${homeHero({
    s,
    infinity,
    label,
    cta,
    dailyAction: state.mode === 'daily' && !isArchive() ? playAction : undefined,
    blurb: infinity
      ? t('ui.three.questions.per.category.endless.rounds')
      : isArchive()
        ? t('ui.categories.up.to.points.practice.not', {n: categories.length, s: fmt(sessionMax(s))})
        : t('ui.categories.up.to.points.finish.all', {n: categories.length, s: fmt(sessionMax(s))}),
    progress: {
      label: infinity ? t('ui.your.current.loop') : isArchive() ? t('ui.this.days.progress') : t('ui.todays.progress'),
      points: totalScore(s),
      max: sessionMax(s),
      done: count,
      total: categories.length,
      actions: done
        ? scoreButton() + (infinity ? shareActions() : bonusButton('btn small') + shareActions()) + dailyOverall(s)
        : '',
    },
  })}${done && remoteDaily() && !cloudDaily.test ? celebration({
    loop: 'gameloop', owner: currentUser?.id,
    day: cloudDaily.day || utcDay(), fmt, grants: cloudDaily.data?.dailyGrants,
    streak: currentUser ? dailyStreak()?.current : guestStats().streak,
    best: currentUser ? dailyStreak()?.best : guestStats().best,
    rows: daily.scoreRows(categories, s, c => esc(localize(c.name))),
  }) : ''}<section class="dn-daily hub-picker" aria-label="${t('ui.choose.your.challenge')}"><div class="dn-sec-head"><h2>${infinity ? t('ui.round.2', {number: s.number}) : isArchive() ? t('archive') + ' · ' + prettyDay(state.pastDay.day) : t('ui.todays.daily')}</h2><span class="dn-lbl">${t('ui.done.pts', {count, n: categories.length, s: fmt(totalScore(s)), s2: fmt(sessionMax(s))})}</span></div><div class="category-grid">${dailyCards(s, categories, covers)}${bonusCard()}</div></section>${hubTail()}`;
}
function dailyCards(s, categories, covers) {
  return categories
    .map((c, index) => {
      const g = s.games[c.id],
        started = g.scores.length || g.guesses.length || g.hints.length;
      return `<button class="category-card hub-game-card" data-category="${c.id}" data-action="play:${c.id}">${covers[index] ? `<img class="hub-card-art" ${fastSrc(covers[index].cover, 640, esc)} alt="" loading="lazy" decoding="async">` : ''}<div class="card-top"><span class="category-icon">${catIcon(c.id)}</span><span class="badge ${g.done ? 'done' : ''}">${g.done ? t('ui.complete.2') : started ? t('ui.in.progress') : c.id === 'anidle' ? t('ui.22.guesses') : t('ui.3.questions')}</span></div><div class="hub-card-copy"><h3>${localize(c.name)}</h3><p>${localize(c.description)}</p><div class="card-bottom"><span>${g.done ? t('share.points', {count: fmt(g.scores.reduce((a, b) => a + b, 0))}) : t('ui.up.to.points', {max: fmt(c.max)})}</span><strong>${g.done ? t('ui.view.result') : started ? t('continue') : t('game.play')} <span aria-hidden="true">↗</span></strong></div></div></button>`;
    })
    .join('');
}
function hubTail() {
  return `${wrappedUI.banner()}<section class="hub-community"><div><h2>${t('room.social')}</h2></div><div>${button('friends', 'Friends', 'btn secondary')}${button('rooms', 'Party & Co-op', 'btn ghost')}</div></section>${supportBox()}${social.dailyPanel()}${mediaNotice()}`;
}
function dashboard() {
  if (isLoop()) return loopDashboard();
  const s = session(),
    count = completedCount(s),
    categories = sessionCategories(s),
    first = categories.find((c) => !s.games[c.id].done),
    covers = (practice()?.entries ?? pack.anime).filter((a) => a.cover).slice(0, 8);
  return nextHome(s, categories, covers, first, count);
}

// More Loops: every other Loop game from loops.js, with a link to play it.
function loopsView() {
  const others = LOOPS.filter((l) => l.id !== LOOP);
  const card = (l) =>
    `<article class="loop-promo" style="--loop-accent:${esc(l.accent)}"><img class="loop-promo-logo" src="${esc(l.url)}assets/mark.svg" alt="" width="56" height="56" loading="lazy"><div class="loop-promo-copy"><span class="mode-label">${esc(l.tagline)}</span><h2>${esc(l.name)}</h2><p>${esc(l.description)}</p><ul class="loop-promo-modes">${l.modes.map((m) => `<li>${esc(m)}</li>`).join('')}</ul></div><a class="btn" href="${esc(l.url)}">${t('ui.play', {name: esc(l.name)})} <span aria-hidden="true">↗</span></a></article>`;
  return `<section class="community-intro"><span class="mode-label">${t('ui.more.loops')}</span><h1>${t('ui.one.account.more.worlds')}</h1></section><div class="loop-promo-grid">${others.map(card).join('')}<article class="loop-promo loop-promo-soon"><span class="hub-create-symbol" aria-hidden="true">+</span><h2>${t('ui.more.coming')}</h2><p>${t('ui.new.loops.will.appear.here.as')}</p></article></div>`;
}
// Support gets its own box on the home page instead of hiding in the footer (the other Loops have their own page).
function supportBox() {
  return `<section class="hub-support"><div class="hub-support-copy"><h2>${t('ui.keep.free')}</h2><p>${t('ui.no.ads.no.tracking.a.small')}</p><div class="hub-support-actions"><a class="btn" href="https://ko-fi.com/dailyloops" target="_blank" rel="noopener">${t('ui.support.on.ko.fi')}</a>${button('support', 'More ways to help', 'btn ghost')}</div></div></section>`;
}

function mediaNotice() {
  const entries = practice()?.entries ?? pack.anime;
  const counts = pack.preview?.counts || catalogIndex(entries).counts;
  return `<aside class="notice"><span>◉</span><span><strong>${t('ui.anime.in.the.pool', {count: pack.preview?.size || entries.length})}</strong> ${t(WORDS.poolNotice, {n: counts.screenshot.reduce((a, b) => a + b, 0), n2: counts.character.reduce((a, b) => a + b, 0), n3: counts.opening.reduce((a, b) => a + b, SILHOUETTE_SLOT ? 0 : counts.ending.reduce((a, b) => a + b, 0)), n4: counts.ending.reduce((a, b) => a + b, 0)})} ${button('library', 'Explore the pool', '')}</span></aside>`;
}
function field(name, label, list = 'anime', value = '') {
  return `<div class="field"><label for="${name}">${localize(label)}</label><input id="${name}" name="${name}" value="${esc(value)}" data-suggest="${list}" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${name}-suggestions" autocomplete="off" placeholder="${t(list === 'character' ? 'game.name.placeholder' : 'game.title.placeholder')}"><div class="suggestions" id="${name}-suggestions" role="listbox" hidden></div></div>`;
}
function submitControls(extra = '') {
  return `<div class="form-actions"><span class="subtle">${extra || t('ui.choose.a.title.from.the.suggestions')}</span><div>${button('giveup', 'Give up', 'btn ghost small')} <button class="btn" type="submit">${t('game.answer.submit')}</button></div></div>`;
}
// The category the player just finished on this screen: keep showing the last question's result
// until they open the overview themselves. The -dle is a single game, so it goes straight to its result.
let lastGame = null,
  freshFinish = null;
function gameKey() {
  const s = session();
  return [state.mode, s.mode, s.number ?? '', s.day ?? '', selected].join(':');
}
// Higher or Lower: one long run. Click the higher of two titles. The left one shows its value, so clicking it
// means the next title is lower; the server still takes that as "higher" or "lower".
// A correct call advances to the next pair, a wrong one ends the run. The streak is how far you got.
let connectionBoard = {};
const boardColours = ['🟨', '🟦', '🟪', '🟧'];
function boardGrid(g) {
  return g.answers
    .map(({pick}) =>
      pick.map((i) => boardColours[g.groups.findIndex((group) => group.ids.includes(g.questions[i]))]).join(''),
    )
    .join('\n');
}
function connectionsView(g) {
  const key = session().seed + JSON.stringify(g.questions);
  if (connectionBoard.key !== key) connectionBoard = {key, picks: [], order: g.questions.map((_, i) => i)};
  const title = (id) => esc(libraryTitle(anime(id)));
  connectionBoard.picks = connectionBoard.picks.filter(
    (i) => !g.solved.some((j) => g.groups[j].ids.includes(g.questions[i])),
  );
  const rows = [...g.solved, ...(g.done ? [0, 1, 2, 3].filter((i) => !g.solved.includes(i)) : [])]
    .map((i) => {
      const group = g.groups[i];
      return `<div class="group-row colour-${i}"><strong>${g.solved.includes(i) ? '✓ ' : '○ '}${esc(group.label.includes(' · ') ? localize(group.label) : group.label)}</strong><span>${group.ids.map(title).join(' · ')}</span></div>`;
    })
    .join('');
  if (g.done)
    return `<div class="puzzle-board">${rows}<div class="board-result">${boardFeedback(g)}<strong>${t('ui.board.complete.points', {count: fmt(g.scores[0])})}</strong>${dailyBonus() ? ' · ' + shardText(cloudBonus.data.bonusShards || 0) : ''}<div class="board-grid">${boardGrid(g)}</div><div class="board-actions">${button('board:share', 'Copy grid', 'btn secondary')}${isLoop() ? button('loop-next', 'Next board') : nextCategoryButton()}</div></div></div>`;
  const tiles = connectionBoard.order
    .filter((i) => !g.solved.some((j) => g.groups[j].ids.includes(g.questions[i])))
    .map((i) => {
      const on = connectionBoard.picks.includes(i);
      return `<button type="button" class="board-tile" data-action="board:${i}" aria-pressed="${on}" ${!on && connectionBoard.picks.length === 4 ? 'disabled' : ''}>${title(g.questions[i])}</button>`;
    })
    .join('');
  return `<div class="puzzle-board"><p>${t(WORDS.connections)}</p>${rows}<div class="board-tiles">${tiles}</div>
    ${boardFeedback(g, connectionBoard.feedback)}
    <div class="board-actions">${button('board:shuffle', 'Shuffle', 'btn ghost')}${button('board:clear', 'Clear', 'btn ghost')}${button('board:submit', t('ui.submit.4', {count: connectionBoard.picks.length}), 'btn', connectionBoard.picks.length === 4 ? '' : 'disabled')}</div></div>`;
}
function oddOneView(g, index = g.index) {
  const round = g.rounds[index],
    answer = g.answers[index];
  const tiles = [0, 1, 2, 3]
    .map((i) => {
      const ref = round.characterRefs?.[i];
      const character = ref && anime(ref.portraitSource ?? ref.source)?.characters?.find((item) => item.id === ref.ref);
      const image = character?.image || anime(round.portraits?.[i])?.characterImage;
      const letter = String.fromCharCode(65 + i);
      const correct = answer?.impostor === i;
      const mark = correct ? '✓ ' : answer?.slot === i ? '✗ ' : '';
      const label = answer ? mark + esc(character?.name || letter) : letter;
      return `<button type="button" class="odd-card ${correct ? 'is-answer' : ''}" data-action="portrait:${i}" ${answer ? 'disabled' : ''}>${image ? `<img ${fastSrc(image, 360, esc)} alt="${t('ui.portrait', {letter})}">` : ''}<strong>${label}</strong></button>`;
    })
    .join('');
  const title = esc(libraryTitle(anime(round.entryId)));
  const outlier = answer && round.characterRefs[answer.impostor];
  const origin = outlier && anime(outlier.source);
  const name = outlier && anime(outlier.portraitSource ?? outlier.source)?.characters?.find((c) => c.id === outlier.ref)?.name;
  const explanation = origin
    ? `<p>${t('oddone.origin', {name: `<strong>${esc(name || t('ui.portrait', {letter: String.fromCharCode(65 + answer.impostor)}))}</strong>`, title: `<strong>${esc(libraryTitle(origin))}</strong>`})}</p>`
    : '';
  return `<div class="puzzle-board"><h2>${t('ui.which.character.is.not.from', {title})}</h2><div class="odd-grid">${tiles}</div>${explanation}</div>`;
}

async function puzzleAction(action) {
  const [kind, op] = action.split(':'),
    g = session().games[selected];
  if (kind === 'portrait') {
    if (selected === 'oddone' && (await activeQuiz()?.act(selected, 'answer', {slot: Number(op)}))) afterQuizStep();
    return;
  }
  if (selected !== 'connections') return;
  if (op === 'share') {
    const mode = dailyBonus() ? 'daily' : 'loop';
    const text = `${NAME} · Connections ${dailyBonus() ? cloudBonus.data.day : t('ui.loop.2')} · ${g.solved.length}/4\n${boardGrid(g)}\n${location.origin + location.pathname}#game/connections?mode=${mode}`;
    try {
      await navigator.clipboard.writeText(text);
      toast('Grid copied');
    } catch {
      prompt(t('ui.copy.your.grid'), text);
    }
    return;
  }
  const currentBoard = () => document.querySelector('.game-panel[data-category="connections"] .puzzle-board');
  const round = connectionBoard;
  if (round.pending || g.done) return;
  if (op === 'submit') {
    const pick = [...round.picks];
    if (pick.length !== 4) return;
    if (guessedBefore(g.answers, pick)) {
      round.feedback = 'repeat';
    } else {
      round.pending = true;
      let next;
      try {
        next = await activeQuiz()?.act(selected, 'answer', {pick});
      } finally {
        round.pending = false;
      }
      if (!next || connectionBoard !== round || selected !== 'connections' || view !== 'game') return;
      round.picks = [];
      round.feedback = 'answer';
      render();
      showFeedback(currentBoard());
      return;
    }
  } else if (op === 'shuffle') {
    for (let i = connectionBoard.order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [connectionBoard.order[i], connectionBoard.order[j]] = [connectionBoard.order[j], connectionBoard.order[i]];
    }
  } else if (op === 'clear') connectionBoard.picks = [];
  else if (connectionBoard.picks.includes(+op)) connectionBoard.picks = connectionBoard.picks.filter((i) => i !== +op);
  else if (connectionBoard.picks.length < 4) connectionBoard.picks.push(+op);
  // Local tile changes do not need to recreate the header, navigation and entire game page.
  if (op !== 'submit' && op !== 'shuffle') round.feedback = null;
  const board = currentBoard();
  if (board) {
    board.outerHTML = connectionsView(g);
    document.querySelector(`[data-action="${action}"]`)?.focus({preventScroll: true});
    if (op === 'submit') showFeedback(currentBoard());
  }
}

function higherLowerView(g) {
  const metric = g.metric,
    streak = g.index,
    last = g.answers[g.answers.length - 1],
    card = (id, reveal, choice) => {
      const a = anime(id);
      return `<button type="button" class="hl-card" data-action="hl:${choice}"><span class="hl-cover">${a?.cover ? `<img ${fastSrc(a.cover, 400, esc)} alt="" loading="lazy">` : '<span class="cover-placeholder">▧</span>'}</span><strong class="hl-title">${esc(libraryTitle(a))}</strong><span class="hl-value">${reveal ? esc(higherLowerShow(metric, higherLowerValue(metric, a))) : '<span class="hl-hidden" aria-hidden="true">?</span>'}</span></button>`;
    };
  // The Daily bonus: three lives, and shards instead of points.
  const lives = g.lives
    ? `<p class="hl-lives" role="img" aria-label="${t('ui.hl.lives', {count: hlLives(g)})}">${Array.from({length: g.lives}, (_, i) => `<span class="${i < hlLives(g) ? '' : 'lost'}">♥</span>`).join('')}</p>`
    : '';
  const right = g.lives ? hlRight(g) : 0;
  const meter = g.lives ? `<div class="duel-track" aria-hidden="true">${Array.from({length: HL_GOAL}, (_, i) =>
    `<i class="${i < right ? 'is-right' : i === right && !g.done ? 'is-now' : ''}"></i>`).join('')}</div>` : '';
  if (g.done && g.lives) {
    const shown = anime(g.questions[g.index]);
    return `<div class="duel-result" role="status"><h2>${right >= HL_GOAL ? '✓ ' + t('ui.correct') : t('ui.run.over')}</h2>${lives}${meter}${shown?.title && last ? `<p>${esc(libraryTitle(shown))} · <strong>${esc(higherLowerShow(metric, last.reveal))}</strong></p>` : ''}<div>${nextCategoryButton()}</div></div>`;
  }
  if (g.done) {
    const total = g.scores.reduce((a, b) => a + b, 0);
    return `<div class="hl-end" role="status"><span class="hl-end-icon" aria-hidden="true">⇅</span><h2>${t('ui.run.over')}</h2><p>${t('higherlower.streak', {count: `<strong>${fmt(streak)}</strong>`, points: fmt(total)})}${last && !last.correct ? ` — ${esc(libraryTitle(anime(g.questions[g.index + 1])))} · <strong>${esc(higherLowerShow(metric, last.reveal))}</strong>` : ''}.</p><div class="hl-end-actions">${button('loop-next', '⟳ Next round')}${button('share', '↗ Share', 'btn secondary small')}</div></div>`;
  }
  const ids = g.questions;
  return `<div class="hl-game"><p class="hl-metric">${t(`higherlower.ask.${metric}`)}</p>${lives}${meter}<div class="hl-pair">${card(ids[g.index], true, 'lower')}<span class="hl-vs" aria-hidden="true">${t('ui.vs')}</span>${card(ids[g.index + 1], false, 'higher')}</div>${last ? `<p class="hl-last ${last.correct ? 'ok' : 'no'}" role="status">${last.correct ? t('ui.correct') : '✗'} — ${t('ui.previous.was', {reveal: esc(higherLowerShow(metric, last.reveal))})}</p>` : ''}${g.lives ? `<p class="duel-pay">${t('ui.hl.pay')}</p>` : ''}</div>`;
}
function gameView() {
  const quiz = remoteLoop();
  if (quiz && !quiz.session) {
    if (accountChecked && !quiz.loading && !quiz.error)
      quiz.load().then(() => {
        if (view === 'game' && remoteLoop() === quiz) render();
      });
    return `${modeToolbar()}${gameCats(session())}<section class="panel" role="status">${
      quiz.error ? esc(localize(quiz.error)) + button('loop-retry', 'Try again') : skeleton('cards', t('ui.loading.loop'), 1)
    }</section>`;
  }
  if (dailyBonus() && cloudBonus.data?.category !== selected) return bonusGate();
  const s = session();
  if (state.mode === 'infinity' && selected === ZOOM.id && !s.games.zoom) return dashboard();
  const c = cat(selected),
    g = s.games[selected],
    level = g.levels?.[g.index] || t('ui.mix'),
    key = gameKey();
  if (lastGame?.key === key && !lastGame.done && g.done && selected !== 'anidle') freshFinish = key;
  else if (freshFinish !== key) freshFinish = null;
  lastGame = {key, done: g.done};
  const overview = !['connections', HIGHERLOWER_ID].includes(selected) && g.done && freshFinish !== key;
  const duel = c.id === HIGHERLOWER_ID && g.lives;
  return `${modeToolbar()}${gameCats(s)}<div class="game-heading" data-category="${c.id}"><div>${isLoop() ? '' : `<span class="mode-label">${catIcon(c.id)} ${duel ? t('ui.daily.bonus') : localize(c.name)}</span>`}<h1>${duel ? localize(c.name) : overview ? t('game.result') : localize(c.verb)}</h1><p class="subtle round-meta">${c.id === 'anidle' ? t('ui.guess.22', {count: g.attempt}) : c.id === 'connections' ? `${g.solved.length}/4 · ${g.mistakes === 1 ? t('ui.mistake', {mistakes: g.mistakes}) : t('ui.mistakes', {mistakes: g.mistakes})}` : c.id === HIGHERLOWER_ID ? (g.lives ? `<span class="duel-stats"><b>${t('ui.hl.right', {count: hlRight(g), total: HL_GOAL})}</b><b>◆ ${t('ui.loop.shards.6', {shards: bonusTotal(g) + ' / ' + (HL_GOAL / 5 * BONUS_SHARDS)})}</b></span>` : t('ui.streak', {count: g.index})) : `${t('game.question', {current: g.index + 1, total: 3})}`} ${['higherlower', 'connections'].includes(c.id) ? '' : `<span class="difficulty ${level.toLowerCase()}">${localize(level)}</span>`}${state.mode === 'infinity' ? `<span class="infinity-streak" aria-live="polite" title="${t('ui.a.finished.round.with.at.least')}">${t(currentUser && !remoteInfinity() ? 'practice.streak' : 'infinity.streak')} <strong>${fmt(infinityCurrent())}</strong></span>` : ''}</p></div><div class="game-heading-actions">${isLoop() && !g.done ? button('loop-restart', '↻ New loop', 'btn ghost small', 'title="Throw this round away and start a new one. It will not count in your stats."') : ''}${state.mode === 'infinity' && !social.active && !canAdvance(session()) && hasProgress(session()) ? button('infinity-restart', '↻ Fresh round', 'btn ghost small', 'title="Throw this round away and start a new one. It will not count in your stats."') : ''}${button('help', '?', 'btn ghost small', 'aria-label="Show rules"')}</div></div><div class="game-layout"><section class="game-panel" data-category="${c.id}" aria-label="${esc(localize(c.name))}">${g.done && !((selected === 'anidle') && remoteDaily()) ? bonusBanner() : ''}${overview ? categorySummary(g) : `${selected === 'screenshot' ? screenshotView(g) : selected === ZOOM.id ? zoomView(g) : selected === SHUFFLE_ID ? shuffleView(g) : selected === SILHOUETTE_ID ? silhouetteView(g) : selected === SORT_ID ? extra.sortQuestion(g) : selected === 'connections' ? connectionsView(g) : selected === 'oddone' ? oddOneView(g) : selected === HIGHERLOWER_ID ? higherLowerView(g) : selected === 'character' ? characterView(g) : selected === 'anidle' ? anidleView(g) : slotView(selected)(g)}${!['higherlower', 'connections'].includes(selected) && g.scores.length > g.index ? resultView(g) : ''}`}</section></div>`;
}
const LOCK_ICON =
  '<svg class="hint-lock" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path fill="currentColor" d="M5 7V5a3 3 0 0 1 6 0v2h.5A1.5 1.5 0 0 1 13 8.5v5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 3 13.5v-5A1.5 1.5 0 0 1 4.5 7H5Zm1.5 0h3V5a1.5 1.5 0 0 0-3 0v2Z"/></svg>';
/** Two-line hint button: the clue name and what pressing it does (cost, lock reason, state). */
// The Daily bonus pays Loop Shards, not points: 50 for a right answer, 15 less for every clue (cloud/service.js).
// Sort: 50 for 4 of 4 in place (25 with the clue), 25 for 1 to 3 of 4.
const BONUS_SHARDS = 50,
  SORT_HALF = 25;
const bonusPay = (id, hints) => (id === SORT_ID && hints ? SORT_HALF : BONUS_PAY[hints] ?? 0);
function bonusEarned(g, i) {
  const a = g.answers?.[i],
    right = a && 'correct' in a ? [true, 1].includes(a.correct) : g.scores[i] > 0,
    hints = a?.hints?.length || 0,
    inPlace = a?.inPlace ?? Number(/^(\d+) \//.exec(a?.value || '')?.[1]);
  if (selected === SORT_ID && a && Number.isFinite(inPlace))
    return inPlace >= 4 ? bonusPay(SORT_ID, hints) : inPlace >= 1 ? SORT_HALF : 0;
  return right ? bonusPay(selected, hints) : 0;
}
// Connections has one payout for the board, even when the first guess was wrong.
const bonusTotal = (g) =>
  cloudBonus.data?.bonusShards ??
  (g.lives ? Math.floor(hlRight(g) / 5) * BONUS_SHARDS : g.groups ? (g.solved.length === 4 ? BONUS_SHARDS : 0) : g.scores.reduce((n, _, i) => n + bonusEarned(g, i), 0));
const shardText = (n) => (n === 1 ? t('data.loop.shard', {count: fmt(n)}) : t('ui.loop.shards.6', {shards: fmt(n)}));
/** What the open question still pays: points, or Loop Shards in the bonus. */
const openReward = (id, g) =>
  dailyBonus()
    ? shardText(bonusPay(id, g.hints.length))
    : t('points.available', {count: fmt(roundScore(id, {correct: true, hints: g.hints.length}))});
// Only what the game itself wrote as an answer is translated, never a title or a name.
const answerText = (value) => (/^Gave up$|^\d \/ \d in place$/.test(value) ? localize(value) : value);
function hintLabel(name, note, status = '') {
  // In the bonus every clue costs shards, not points. What the clue shows stays in front of the price.
  if (dailyBonus() && note.includes(fmt(2500))) {
    const [shows, price] = note.split(/ · |・/), cost = '−' + shardText(BONUS_SHARDS - bonusPay(selected, 1));
    note = price ? shows + ' · ' + cost : cost;
  }
  return `<span class="hint-name">${status === 'used' ? '✓ ' : ''}${esc(name)}</span><small class="hint-note${status === 'used' ? ' hint-answer' : ''}">${status === 'locked' ? LOCK_ICON : ''}${esc(note)}</small>`;
}
let zoomAnimation = null;
function beginZoomAnimation(game) {
  zoomAnimation = {seed: session().seed, index: game.index, from: zoomScale(game.hints.length)};
}
// Shuffle and Sort, listed under "More categories" of the Category loop.
const extra = createExtraGames({
  bonus: () => dailyBonus(),
  esc,
  fmt,
  button,
  hintLabel,
  fastSrc,
  anime,
  session,
  t,
  localize,
});
function sortFinish(score, answer) {
  const quiz = activeQuiz();
  if (!quiz) return finish(score, answer);
  const g = session().games[SORT_ID],
    ids = g.questions[g.index];
  quiz
    .act(SORT_ID, 'answer', {order: answer.order.map((id) => ids.indexOf(id))})
    .then((next) => next && afterQuizStep())
    .catch(onError);
}
/** The Daily bonus card on the Daily overview. */
function bonusCard() {
  if (!remoteDaily() || cloudDaily.test) return '';
  if (!currentUser)
    return `<button class="category-card hub-game-card bonus-card bonus-locked" data-action="login"><div class="card-top"><span class="category-icon" aria-hidden="true">★</span><span class="badge">${t('account')}</span></div><div class="card-content"><h3>${t('ui.daily.bonus')}</h3><p>${t('ui.sign.in.for.an.optional.category')}</p><div class="card-bottom"><span>${t('ui.free.account')}</span><strong>${t('sign.in')} <span aria-hidden="true">↗</span></strong></div></div></button>`;
  if (!cloudBonus.session && !cloudBonus.loading && !cloudBonus.error)
    queueMicrotask(() =>
      cloudBonus
        .load()
        .then(() => remoteDaily() && view === 'home' && render())
        .catch(() => {}),
    );
  const id = cloudBonus.session && cloudBonus.data?.category,
    c = id && cat(id);
  if (!c) return '';
  const g = cloudBonus.session.games[id],
    started = g.scores.length || g.answers.length || g.hints.length,
    shards = cloudBonus.data.bonusShards || 0;
  // A cover of its own, different every day and never one of the five Daily cards next to it.
  const art = pack.anime.filter((a) => a.cover),
    day = Math.floor(Date.parse(cloudBonus.data.day + 'T00:00:00Z') / 86400000) || 0,
    cover = art.length > 8 ? art[8 + (day % (art.length - 8))].cover : null;
  return `<button class="category-card hub-game-card bonus-card" data-category="${id}" data-action="play:${id}">${cover ? `<img class="hub-card-art" ${fastSrc(cover, 640, esc)} alt="" loading="lazy" decoding="async">` : ''}<div class="card-top"><span class="category-icon">${catIcon(id)}</span><span class="badge ${g.done ? 'done' : ''}">${g.done ? t('ui.complete.2') : started ? t('ui.in.progress') : t('ui.optional.bonus')}</span></div><div class="hub-card-copy"><h3>${t('ui.bonus', {name: esc(localize(c.name))})}</h3><p>${esc(localize(c.description))} ${id === 'connections' ? t('ui.solve.all.four.groups.to.earn') : id === 'oddone' ? t('ui.earn.50.loop.shards.for.each') : id === HIGHERLOWER_ID ? t('ui.hl.pay') : t('ui.earn.50.loop.shards.for.each.2')}</p><div class="card-bottom"><span>${t('ui.loop.shards.3', {shards: fmt(shards), maxshards: fmt(cloudBonus.data.maxShards || 150)})}</span><strong>${g.done ? t('ui.done') : started ? t('continue') : t('game.play')} <span aria-hidden="true">↗</span></strong></div></div></button>`;
}
/** Shown while the bonus loads, or when the open category is not today's bonus. */
function bonusGate() {
  if (!currentUser)
    return pendingHero(t('ui.daily.bonus'), t('ui.sign.in.for.the.daily.bonus'), button('login', 'Sign in'));
  if (!cloudBonus.session && !cloudBonus.loading && !cloudBonus.error)
    queueMicrotask(() =>
      cloudBonus
        .load()
        .then(() => render())
        .catch(onError),
    );
  const today = cloudBonus.data?.category;
  return pendingHero(
    t('ui.daily.bonus'),
    cloudBonus.error
      ? t('ui.the.daily.bonus.is.unavailable') + ' ' + esc(localize(cloudBonus.error))
      : today
        ? t('ui.todays.bonus.is', {name: esc(localize(cat(today).name))})
        : t('ui.loading.the.daily.bonus'),
    today ? button('play:' + today, 'Play the bonus') : '',
  );
}
function silhouetteView(g) {
  if (g.scores.length > g.index) return extra.silhouetteView(g);
  return `${extra.silhouetteView(g)}<form class="answer-form" data-form="anime"><div class="form-line">${field('answer', t('game.answer'))}<button type="submit" class="btn">${t('game.answer.check')}</button></div><div class="form-actions"><span class="subtle">${openReward(SILHOUETTE_ID, g)}</span>${button('giveup', 'Give up', 'btn ghost small')}</div></form>`;
}
function shuffleView(g) {
  const board = extra.shuffleView(g, anime(g.questions[g.index]).masked ? '' : questionFrames(g)[0]);
  if (g.scores.length > g.index) return board;
  return `${board}<form class="answer-form" data-form="anime"><div class="form-line">${field('answer', t('game.answer'))}<button type="submit" class="btn">${t('game.answer.check')}</button></div><div class="form-actions"><span class="subtle">${openReward(SHUFFLE_ID, g)}</span>${button('giveup', 'Give up', 'btn ghost small')}</div></form>`;
}
function zoomView(game) {
  const {seed} = session();
  const submitted = game.scores.length > game.index;
  const entry = anime(game.questions[game.index]);
  const [x, y] = zoomPoint(seed, game.index);
  // Ranked Zoom images arrive already cut to the current level by the server, so CSS must not zoom again.
  const cropped = !!anime(game.questions[game.index])?.zoomCropped;
  const scale = cropped ? 1 : zoomScale(game.hints.length, submitted);
  const transition = cropped
    ? 1
    : zoomAnimation?.seed === seed && zoomAnimation.index === game.index
      ? zoomAnimation.from
      : scale;
  zoomAnimation = null;
  const src = questionFrames(game)[0];
  const area = !submitted && (anime(game.questions[game.index]).zoomArea || titleArea(src));
  const hints = [1, 2, 3]
    .map((number) => {
      const used = game.hints.includes(number);
      const locked = !used && number !== game.hints.length + 1;
      const name = number === 3 ? t('zoom.clue.last') : t('zoom.clue', {number});
      const note = t(used ? (number === 3 ? 'ui.shown.below' : 'zoom.used') : locked ? 'zoom.locked' : 'zoom.cost', {count: fmt(2500)});
      return button(
        'hint:' + number,
        hintLabel(name, note, used ? 'used' : locked ? 'locked' : ''),
        'btn secondary small' + (used ? ' unlocked' : ''),
        submitted || used || locked ? 'disabled' : '',
      );
    })
    .join('');
  const form = submitted
    ? ''
    : `<form class="answer-form" data-form="anime"><div class="form-line">${field('answer', t('game.answer'))}<button type="submit" class="btn">${t('game.answer.check')}</button></div><div class="form-actions"><span class="subtle">${openReward(ZOOM.id, game)}</span>${button('giveup', 'Give up', 'btn ghost small')}</div></form>`;
  const cover = (game.hints.length === 0 && screens.imageCover?.(game, submitted)) || '';
  return `<div class="frame-wrap zoom-frame${cover ? ' is-sensitive' : ''}" style="--zoom-x:${x}%;--zoom-y:${y}%;--zoom-scale:${scale};--zoom-from:${transition}"><img style="${hideTitle(area)}" class="question-image${transition !== scale ? ' is-zooming' : ''}" ${fastSrc(src, 1280, esc)} decoding="async" alt="${esc(t('zoom.scene'))}">${cover}</div><div class="hint-buttons">${hints}</div>${hintTitle(game, [game.hints.includes(3) && t('ui.title.2', {englishtitle: esc(maskTitle(entry.englishTitle || entry.alternativeTitle || entry.title))})])}${form}`;
}
function screenshotView(g) {
  // Only public practice stills already available to this player. Never warm hosted or masked rounds.
  if (!remoteDaily() && !social.active && !g.done && g.scores.length > g.index && !navigator.connection?.saveData) {
    const next = g.questions[g.index+1];
    const entry = next && anime(next);
    if(entry && !entry.masked && entry.screenshots?.length) {
      const src=questionFrames(g,g.index+1)[0];
      if(src && /^https:\/\/(s4\.anilist\.co|images\.igdb\.com|image\.tmdb\.org)\//.test(src) && !entry.titleAreas?.[0] && !titleArea(src)){
        const image=new Image();image.fetchPriority='low';image.referrerPolicy='no-referrer';image.src=src;
      }
    }
  }
  const a = anime(g.questions[g.index]),
    submitted = g.scores.length > g.index,
    frames = questionFrames(g),
    index = g.activeFrame ?? 0,
    src = frames[Math.min(index, frames.length - 1)];
  const frame = g.frames?.[g.index]?.[index] ?? index;
  const area = !submitted && (a.titleAreas?.[frame] || titleArea(src));
  const cover = (index === 0 && screens.imageCover?.(g, submitted)) || '';
  return `<div class="frame-wrap${cover ? ' is-sensitive' : ''}"><img style="${hideTitle(area)}" class="question-image" ${fastSrc(src, 1280, esc)} fetchpriority="high" decoding="async" alt="${t(WORDS.sceneAlt)}">${cover}<span class="frame-caption">${index === 0 ? t(WORDS.original) : t(WORDS.sceneClue, {count: index, number: index})}</span></div><div class="hint-buttons">${button('view-frame:0', hintLabel(t(WORDS.original), index === 0 ? t('game.showing') : t('game.view')), index === 0 ? 'unlocked' : '')}${[
    1, 2, 3,
  ]
    .map((n) => {
      const name = n === 3 ? t('game.scene.title') : t(WORDS.sceneClue, {count: n, number: n}),
        used = g.hints.includes(n),
        locked = !used && n > 1 && !g.hints.includes(n - 1);
      const note = used
        ? n < 3
          ? t('game.view')
          : t('ui.shown.below')
        : submitted
          ? t('ui.not.used')
          : locked
            ? n === 3
              ? t('ui.after.scene.clue.2')
              : t('ui.after.clue', {count: n - 1})
            : t('ui.costs', {count: fmt(2500)});
      return button(
        used && n < 3 ? `view-frame:${n}` : `hint:${n}`,
        hintLabel(name, note, used ? 'used' : locked && !submitted ? 'locked' : ''),
        [used ? 'unlocked' : '', locked && !submitted ? 'locked' : ''].join(' ').trim(),
        submitted || locked ? 'disabled' : '',
      );
    })
    .join(
      '',
    )}</div>${hintTitle(g, g.hints.includes(3) ? [t(WORDS.titleClue, {englishtitle: esc(maskTitle(a.englishTitle || a.alternativeTitle || a.title))}), esc(screens.titleClue?.(a) || '')] : [], screens.titleClue ? 2 : 1)}${!submitted ? `<form class="answer-form" data-form="anime"><div class="form-line">${field('answer', `Which ${TITLE} is this?`)}<button class="btn" type="submit">${t('game.answer.check')}</button></div><div class="form-actions"><span class="subtle">${fmt(roundScore('screenshot', {correct: true, hints: g.hints.length}))} ${t('ui.points.available')}</span>${button('giveup', 'Give up', 'btn ghost small')}</div></form>` : ''}`;
}
function characterView(g) {
  const submitted = g.scores.length > g.index,
    answers = g.answers[g.index]?.entries || [];
  return `<form data-form="characters">${submitted ? `<div class="round-score"><span>${t('game.score')}</span><strong>${fmt(g.scores[g.index])}</strong></div>` : ''}<div class="character-grid">${g.questions[
    g.index
  ]
    .map((id, i) => {
      const a = questionCharacter(g, i),
        r = answers[i];
      return `<article class="character-item"><img ${fastSrc(a.characterImage, 360, esc)} decoding="async" alt="${t('ui.mystery.character', {count: i + 1})}">${submitted ? characterFeedback(a, r) : `${field('character-' + i, t('ui.character', {count: i + 1}), 'character')}${field('anime-' + i, TITLE_LABEL)}`}</article>`;
    })
    .join(
      '',
    )}</div>${!submitted ? `<div class="answer-form">${submitControls(t('ui.2.000.for.the.name.500'))}</div>` : ''}</form>`;
}
// The screens only this Loop has (assets/app.loop.js). Everything they return is optional, except slotView.
const screens = createScreens({
  root: app,
  dialog,
  anime,
  authDialog,
  button,
  clueButtons: extra.clueButtons,
  communityAPI,
  esc,
  fastSrc,
  field,
  fillRange,
  fmt,
  go,
  hintError,
  hintLabel,
  hintResource,
  newInfinity,
  openReward,
  packKey,
  persist,
  render,
  renderKeepingAnswers,
  roundScore,
  session,
  startPack,
  titleMarkup,
  toast,
  hardcore: () => challengeUI.hardcore(),
  playingTogether: () => duelUI.active() || challengeUI.active() || !!social.active,
  together: () => !!social.active,
  openDetail(id) {
    libraryDetail = id;
  },
  /** The default pool changed (pictures removed or restored). */
  replaceStarter(next) {
    if (pack === starter) pack = next;
    starter = next;
  },
  get pack() {
    return pack;
  },
  get selected() {
    return selected;
  },
  get starter() {
    return starter;
  },
  get state() {
    return state;
  },
  get user() {
    return currentUser;
  },
  get view() {
    return view;
  },
});
const slotView = (slot) => (g) => screens.slotView(g, slot);
function anidleTrack(g) {
  const next = clueTarget(g.attempt),
    caption = g.done
      ? g.guesses.length === 1
        ? t('ui.finished.in.guess', {count: g.guesses.length})
        : t('ui.finished.in.guesses', {count: g.guesses.length})
      : g.attempt <= 3
        ? t('ui.guess.of.22.the.first.three', {count: g.attempt})
        : next
          ? next - g.attempt === 1
            ? t('ui.guess.of.22.next.clue.in', {n: g.attempt, n2: next - g.attempt})
            : t('ui.guess.of.22.next.clue.in.2', {n: g.attempt, n2: next - g.attempt})
          : t('ui.guess.of.22.every.clue.is', {count: g.attempt});
  const cells = Array.from({length: 22}, (_, i) => {
    const n = i + 1,
      cls = [
        n < g.attempt ? 'is-used' : n === g.attempt && !g.done ? 'is-current' : '',
        n <= 3 ? 'is-free' : '',
        MILESTONES[n] ? 'is-milestone' : '',
      ];
    return `<li class="${cls.join(' ').trim()}">${MILESTONES[n] ? `<span>${localize(MILESTONES[n])}</span>` : ''}</li>`;
  }).join('');
  return `<div class="anidle-track"><ol aria-hidden="true">${cells}</ol><p>${caption}</p></div>`;
}
/** One rounded value pill; `state` is hit (match), near (close / narrowed), miss or unknown. */





function nextCategory() {
  const s = session(),
    ids = sessionCategories(s).map((c) => c.id),
    at = ids.indexOf(selected);
  for (let k = 1; k < ids.length; k++) {
    const id = ids[(at + k) % ids.length];
    if (!s.games[id]?.done) return cat(id);
  }
  return null;
}
// After the Daily: a button straight to today's bonus while it is still open.
function bonusButton(cls = 'btn') {
  if (!remoteDaily() || cloudDaily.test || !currentUser || dailyBonus()) return '';
  if (!cloudBonus.session && !cloudBonus.loading && !cloudBonus.error)
    queueMicrotask(() =>
      cloudBonus
        .load()
        .then(() => remoteDaily() && ['home', 'game'].includes(view) && render())
        .catch(() => {}),
    );
  const id = cloudBonus.session && cloudBonus.data?.category;
  if (!id || cloudBonus.data?.finished) return '';
  return button('play:' + id, t('ui.play.the.bonus.2', {name: localize(cat(id).name)}), cls);
}
// After the last of the five Daily categories: the bonus up front, not under the result (the -dle's table is long).
function bonusBanner() {
  if (!BONUS_BANNER || state.mode !== 'daily' || isArchive() || dailyBonus() || nextCategory()) return '';
  const play = bonusButton('btn');
  if (!play) return '';
  const id = cloudBonus.data.category;
  return `<div class="bonus-banner" role="status"><span class="bonus-banner-icon" aria-hidden="true">★</span><div><strong>${t(BONUS_BANNER.title)}</strong><p>${t(BONUS_BANNER.text, {name: esc(localize(cat(id).name)), maxshards: fmt(cloudBonus.data.maxShards)})}</p></div><div class="bonus-banner-actions">${play}${button('home', 'See your daily result', 'btn ghost')}</div></div>`;
}
let bonusBannerSeen = '';
function nextCategoryButton(cls = 'btn') {
  const next = nextCategory();
  if (next) return button('play:' + next.id, t('ui.next', {name: localize(next.name)}), cls);
  if (state.mode === 'infinity' && canAdvance(session())) return button('next', t('ui.new.loop'), cls);
  const bonus = state.mode === 'daily' ? bonusButton('btn') : '';
  return (
    bonus +
    button(
      'home',
      state.mode === 'daily'
        ? 'See your daily result →'
        : isArchive()
          ? 'See this day’s result →'
          : 'See your round result →',
      bonus ? 'btn ghost' : cls,
    )
  );
}
// "Wrong picture?" under every answered question opens a bug report that names the question and its media.
function reportQuestion() {
  const s = session(),
    g = s.games[selected];
  if (!g) return;
  const index = Math.min(g.index, g.questions.length - 1),
    q = g.questions[index],
    entries = (Array.isArray(q) ? q : [q]).map((id) => anime(id)).filter(Boolean),
    names =
      selected === 'character'
        ? entries.map((a, i) => questionCharacter(g, i, index).character || '?')
        : entries.map(libraryTitle),
    shown = [...app.querySelectorAll('.game-panel img')]
      .map((img) => img.currentSrc || img.src)
      .filter((src) => src && !src.startsWith('data:')),
    category = selected === ZOOM.id ? CATEGORIES[0].name : cat(selected)?.name || t('ui.general');
  bugReport.report({
    title: `Wrong picture: ${names.join(', ')}`.slice(0, 120),
    category: REPORT_CATEGORIES.includes(category) ? category : 'General',
    steps: [
      `Mode: ${state.mode}, category: ${category}, question ${index + 1}.`,
      `Entries: ${entries.map((a) => a.id).join(', ')}`,
      ...(selected === 'character' ? [`Characters: ${(g.characterRefs?.[index] || []).join(', ')}`] : []),
      `Pictures: ${shown.slice(0, 6).join(' ')}`,
    ]
      .join('\n')
      .slice(0, 3000),
    expected: 'A picture that belongs to this answer.',
    actual: '',
  });
}
/** The game shown as the answer. A correct guess shows the game the player named (a character can appear in several
    games, and any of them counts); a wrong guess or a half-point franchise guess shows the question's own game. */
function shownAnswer(id, answer, score) {
  const own = anime(id);
  if (
    !own ||
    !answer?.value ||
    answer.correct === 0.5 ||
    !(answer.correct ?? score > 0) ||
    matches(answer.value, animeTitles(own))
  )
    return own;
  return resolveTitle(answer.value) || {title: answer.value};
}
function resultView(g) {
  const score = g.scores[g.index],
    a =
      selected === 'oddone' || selected === 'character' || selected === SORT_ID
        ? null
        : shownAnswer(g.questions[g.index], g.answers[g.index], score),
    answer = g.answers[g.index];
  return `<div class="result ${score === 0 ? 'wrong' : ''}" role="status"><strong>${t(score === 0 ? 'game.question.done' : 'game.good')}</strong><div class="result-score">${dailyBonus() ? '+' + shardText(bonusEarned(g, g.index)) : t('share.points', {count: fmt(score)})}</div>${a ? `<p>${t('ui.the.answer')} <strong>${titleMarkup(a)}</strong></p>` : ''}${(a && screens.resultNote?.(a)) || ''}${selected === SORT_ID ? extra.sortReveal(g, g.index) : ''}${answer?.value && (!score || answer.correct === 0.5) ? `<p class="subtle">${t('ui.your.answer', {count: esc(answerText(answer.value))})}</p>` : ''}${FRANCHISE_COUNTS && answer?.correct === 0.5 ? '<p class="subtle">' + t(WORDS.halfPoints) + '</p>' : ''}${questionDailyStats(selected, g.index, g.guesses.length)}${g.done ? `<p style="margin-top:8px">${dailyBonus() ? t('ui.bonus.complete.of', {g: shardText(bonusTotal(g)), n: fmt(BONUS_SHARDS * g.questions.length)}) : t('ui.category.complete.points', {n: fmt(g.scores.reduce((a, b) => a + b, 0)), max: fmt(cat(selected).max)})}</p><div class="result-actions">${state.mode === 'infinity' && canAdvance(session()) ? button('next', t('ui.new.loop')) + button('show-overview', 'Overview', 'btn ghost') : button('show-overview', 'Overview') + (isLoop() ? button('loop-next', '⟳ Next loop round', 'btn ghost') : nextCategoryButton('btn ghost'))}</div>` : button('continue', 'Next question')}${REPORT_PICTURE ? button('report-question', selected === SORT_ID ? '⚑ Wrong value?' : '⚑ Wrong picture?', 'link-button report-question') : ''}</div>`;
}
function statsView() {
  return statistics.view();
}
function libraryTitle(a) {
  return titlePair(a)[0];
}
function libraryGenres() {
  if (libraryGenres.cache?.pack !== pack) {
    const m = new Map();
    for (const a of pack.anime) for (const g of a.genres || []) m.set(g, (m.get(g) || 0) + 1);
    libraryGenres.cache = {
      pack,
      list: [...m]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 40)
        .map(([g]) => g)
        .sort(),
    };
  }
  return libraryGenres.cache.list;
}
function libraryResults() {
  const list = catalogIndex(pack.anime)
    .search(libraryQuery, libraryCategory)
    .filter((a) => libraryGenre === 'all' || (a.genres || []).includes(libraryGenre));
  const key = (a) => libraryTitle(a).replace(/^[^\p{L}\p{N}]+/u, ''),
    byTitle = (a, b) => key(a).localeCompare(key(b), 'en', {sensitivity: 'base'});
  const by = {
    az: byTitle,
    score: (a, b) => (b.score || 0) - (a.score || 0) || byTitle(a, b),
    new: (a, b) => (b.year || 0) - (a.year || 0) || byTitle(a, b),
    old: (a, b) => (a.year || 9999) - (b.year || 9999) || byTitle(a, b),
  }[librarySort];
  return libraryQuery.trim() && librarySort === 'az' ? list : [...list].sort(by || byTitle);
}
/** What an entry has for the Openings or Endings category, or for the category that took its place. */
const slotMedia = (a, slot) => (slot === SILHOUETTE_SLOT ? a.silhouette : a[slot]);
function libraryCardMetadata(a) {
  return [
    a.screenshots?.length && t('pool.meta.scenes', {count: fmt(a.screenshots.length)}),
    a.characters?.length && t('pool.meta.characters', {count: fmt(a.characters.length)}),
    slotMedia(a, 'opening') && t('categories.opening'),
    slotMedia(a, 'ending') && t('categories.ending'),
  ]
    .filter(Boolean)
    .join(' · ');
}
function libraryCard(a) {
  const img = a.cover || a.characterImage || a.screenshots?.[0];
  return `<button type="button" class="pool-card" data-action="library-open:${esc(a.id)}"><span class="pool-cover">${img ? `<img loading="lazy" decoding="async" ${fastSrc(img, 300, esc)} alt="">` : '<span class="cover-placeholder">▧</span>'}${a.score ? `<span class="pool-score">★ ${Number(a.score).toFixed(1)}</span>` : ''}</span><span class="pool-card-copy"><strong>${esc(libraryTitle(a))}</strong><small>${[a.year, a.studio].filter(Boolean).map(esc).join(' · ') || '&nbsp;'}</small><span class="pool-card-meta">${esc(libraryCardMetadata(a))}</span></span></button>`;
}
function libraryDetailView(a) {
  if (!a) return '';
  const own = screens.libraryDetail?.(a);
  if (own) return own;
  return `<div class="pool-detail-backdrop" data-action="library-close"></div><section class="pool-detail" role="dialog" aria-modal="true" aria-labelledby="pool-detail-title"><div class="pool-detail-hero">${a.cover ? `<img class="pool-detail-blur" ${fastSrc(a.cover, 300, esc)} alt="">` : ''}<div class="pool-detail-cover">${a.cover ? `<img ${fastSrc(a.cover, 300, esc)} alt="${t('ui.cover')}">` : '<span class="cover-placeholder">▧</span>'}</div><div class="pool-detail-head"><span class="mode-label">${esc([a.year, a.source].filter(Boolean).join(' · '))}</span><h2 id="pool-detail-title">${titleMarkup(a)}</h2><p class="subtle">${esc(a.studio || t('ui.unknown.studio'))}${a.score ? ` · ★ ${Number(a.score).toFixed(2)}` : ''}</p><div class="pool-genres">${(a.genres || []).map((g) => `<span>${esc(g)}</span>`).join('')}</div></div>${button('library-close', '✕', 'pool-detail-close', 'aria-label="Close details"')}</div><div class="pool-detail-body">${a.hasSynopsis || a.synopsis ? `<p class="synopsis-clue library-synopsis" data-synopsis-id="${esc(a.id)}">${esc(synopsisText(a))}</p>` : ''}${a.screenshots?.length ? `<h3>${t(WORDS.scenes)}</h3><div class="pool-scenes">${a.screenshots.map((src) => `<img loading="lazy" decoding="async" ${fastSrc(src, 480, esc)} alt="${t('ui.scene.from', {a: esc(libraryTitle(a))})}">`).join('')}</div>` : ''}${a.opening?.song && !screens.libraryMusic ? `<p class="pool-music-credit">♫ ${esc(a.opening.song)}${a.opening.artist ? ` · ${esc(a.opening.artist)}` : ''}</p>` : ''}${
    a.characters?.length
      ? `<h3>${t('categories.character')}</h3><div class="pool-characters">${a.characters
          .slice(0, 12)
          .map((c) => {
            const works = WORKS_COUNT ? characterTitles(a, c, pack) : [];
            return `<figure>${c.image ? `<img loading="lazy" decoding="async" ${fastSrc(c.image, 160, esc)} alt="">` : '<span class="cover-placeholder">♙</span>'}<figcaption>${esc(localize(c.name))}${works.length > 1 ? `<details><summary>${t(WORDS.appearances, {count: fmt(works.length)})}</summary><ul>${works.map((title) => `<li>${esc(title)}</li>`).join('')}</ul></details>` : ''}</figcaption></figure>`;
          })
          .join('')}</div>`
      : ''
  }${screens.libraryMusic?.(a) || ''}<div class="pool-detail-actions">${button('copyright:' + esc(a.id), 'Report copyright', 'btn ghost small')}${screens.libraryButton?.(a) || ''}${button('library-close', 'Close', 'btn secondary small')}</div></div></section>`;
}
function libraryView() {
  const counts = catalogIndex(pack.anime).counts,
    filtered = libraryResults(),
    pages = Math.max(1, Math.ceil(filtered.length / LIBRARY_PAGE));
  libraryPage = Math.min(libraryPage, pages);
  const visible = filtered.slice((libraryPage - 1) * LIBRARY_PAGE, libraryPage * LIBRARY_PAGE),
    sum = (list) => list.reduce((a, b) => a + b, 0),
    filteredView = libraryQuery.trim() || libraryGenre !== 'all' || libraryCategory !== 'all';
  const pageButtons = [...new Set([1, libraryPage - 1, libraryPage, libraryPage + 1, pages])]
    .filter((n) => n >= 1 && n <= pages)
    .sort((a, b) => a - b);
  return `<section class="pool-heading"><div><span class="mode-label">${t('library')}</span><h1>${t('library.title')}</h1><p>${t(WORDS.poolIntro)}</p></div><div class="pool-totals"><div><strong>${fmt(pack.anime.length)}</strong><span>${t('ui.anime')}</span></div><div><strong>${fmt(sum(counts.screenshot))}</strong><span>${t(WORDS.sceneSets)}</span></div><div><strong>${fmt(sum(counts.character))}</strong><span>${t('ui.characters')}</span></div><div><strong>${fmt(sum(counts.opening) + sum(counts.ending))}</strong><span>${t(WORDS.slotSets)}</span></div></div></section><div class="pool-toolbar"><div class="pool-search-field"><span aria-hidden="true">⌕</span><input id="library-search" type="search" value="${esc(libraryQuery)}" placeholder="${t('ui.search.a.title.alias.or.character')}" autocomplete="off" aria-label="${t('ui.search.anime.or.characters')}"></div><label class="pool-select"><span>${t('pool.genre')}</span><select id="library-genre"><option value="all">${t('pool.genre.all')}</option>${libraryGenres()
    .map((g) => `<option value="${esc(g)}" ${libraryGenre === g ? 'selected' : ''}>${esc(g)}</option>`)
    .join(
      '',
    )}</select></label><label class="pool-select"><span>${t('pool.sort')}</span><select id="library-sort">${LIBRARY_SORTS.map(([id, label]) => `<option value="${id}" ${librarySort === id ? 'selected' : ''}>${localize(label)}</option>`).join('')}</select></label></div><div class="pool-chips" role="group" aria-label="${t('ui.category')}">${[['all', t('ui.all'), ''], ...CATEGORIES.map((c) => [c.id, c.name, catIcon(c.id)])].map(([id, label, icon]) => button('library-cat:' + id, `${icon ? `<span aria-hidden="true">${icon}</span> ` : ''}${localize(label)}`, 'pool-chip' + (libraryCategory === id ? ' selected' : ''), `aria-pressed="${libraryCategory === id}"`)).join('')}</div><p class="pool-results-count" id="pool-results">${t('ui.anime.2', {count: fmt(filtered.length)})}${pages > 1 ? ' ' + t('ui.page.of', {librarypage: libraryPage, pages}) : ''}${filteredView ? ` · ${button('clear-library', 'Clear filters', 'link-button')}` : ''}</p><div class="pool-grid">${
    !visible.length
      ? `<div class="library-empty" role="status"><h3>${t('pool.no.results')}</h3><p>${t('ui.try.another.title.or.character.name')}</p>${button('clear-library', 'Clear filters', 'btn ghost small')}</div>`
      : visible.map(libraryCard).join('')
  }</div>${pages > 1 ? `<nav class="library-pagination" aria-label="${t('ui.pages')}">${button('library-page:' + String(libraryPage - 1), '‹', 'btn ghost small', 'aria-label="Previous page" ' + (libraryPage <= 1 ? 'disabled' : ''))}${pageButtons.map((n, i) => `${i && n - pageButtons[i - 1] > 1 ? '<span class="page-gap">…</span>' : ''}${button('library-page:' + n, String(n), 'btn ghost small page-number' + (n === libraryPage ? ' selected' : ''), n === libraryPage ? 'aria-current="page"' : '')}`).join('')}${button('library-page:' + String(libraryPage + 1), '›', 'btn ghost small', 'aria-label="Next page" ' + (libraryPage >= pages ? 'disabled' : ''))}</nav>` : ''}<details class="pool-manage"><summary>${t('data.manage.media.pack')} <strong>${esc(pack.name)}</strong></summary><p class="subtle">${t('data.export.the.pool.import.your.own')}</p><div class="library-tools">${button('export-pack', 'Export pack', 'btn secondary small')}${button('import-pack', 'Import pack', 'btn ghost small')}${packKey() !== starter.key ? button('restore-pack', 'Restore default pool', 'btn ghost small') : ''}<input type="file" id="import-file" accept="application/json,.json" hidden></div></details>${libraryDetail ? libraryDetailView(anime(libraryDetail)) : ''}${screens.libraryFooter?.() || ''}`;
}
// The Shop updates in place (assets/morph.js) so animated frames and effects keep running while you shop.
let paintedView = null;
function paint(next, html) {
  // A redraw while someone types in a search box (a sync finishing, a timer) must not reset the text or move the
  // cursor to the start: keep the live text and selection of the focused search field.
  const typing = document.activeElement,
    keep =
      typing?.id && typing.type === 'search' && app.contains(typing) && next === paintedView
        ? {id: typing.id, value: typing.value, start: typing.selectionStart, end: typing.selectionEnd}
        : null;
  // The Shop and the Media pool update in place: the pool's search box stays the same element while results
  // redraw, so a phone keyboard's half-typed word is not typed into it a second time ("bebeck" for "beck").
  if ((next === 'appearance' || next === 'library') && paintedView === next && app.firstElementChild)
    morphHTML(app, html);
  else app.innerHTML = html;
  paintedView = next;
  mountSettings(app, t('account'), cloud);
  const field = keep && document.getElementById(keep.id);
  if (field && field !== typing && field.type === 'search') {
    field.value = keep.value;
    field.focus({preventScroll: true});
    field.setSelectionRange(keep.start ?? keep.value.length, keep.end ?? keep.value.length);
  }
}
let drawnView;
function render() {
  screens.beforeRender?.(session());
  if (selected === ZOOM.id && !loopCategoryAvailable(ZOOM.id)) selected = state.loopCategory = 'screenshot';
  if (isLoop() && ['connections', 'oddone'].includes(selected) && !loopCategoryAvailable(selected))
    selected = state.loopCategory = 'screenshot';
  const list = practice();
  if (list && !loopCategoryAvailable(selected || state.loopCategory)) {
    selected = null;
    state.loopCategory = list.categories[0];
    if (view === 'game') selected = state.loopCategory;
  }
  const look = currentUser?.appearance;
  if (look && look !== adoptedLook) {
    adoptedLook = look;
    appearance.adoptRemote(look, true);
  } else if (currentUser && !look && adoptedLook !== currentUser.id) {
    adoptedLook = currentUser.id;
    appearance.pushLocal();
  }
  rememberAccount();
  appearance.updateContext();
  screens.stopMedia?.();
  hintJobs = [];
  paint(
    view,
    shell(
      // Who is playing is not known yet: no "Sign in" for someone who already is.
      !currentUser && !accountChecked && cloud.signedIn && ['friends', 'leaderboard', 'account', 'rooms', 'duel'].includes(view)
        ? skeleton('rows', t('daily.loading.questions'))
        : remoteDaily() && !cloudDaily.session && ['home', 'game'].includes(view)
        ? dailyGate()
        : remoteInfinity() && !cloudInfinity.session && ['home', 'game'].includes(view)
          ? infinityGate()
          : view === 'home'
            ? dashboard()
            : view === 'game'
              ? gameView()
              : view === 'library'
                ? libraryView()
                : view === 'friends'
                  ? friends.view()
                  : view === 'appearance'
                    ? appearance.view()
                    : view === 'bug-report'
                      ? bugReport.view()
                      : POLICY_PAGES.includes(view)
                        ? policies.view(view)
                        : view === 'challenge'
                          ? modeToolbar() + challengeUI.view()
                          : view === 'wrapped'
                            ? wrappedUI.view()
                            : view === 'duel'
                              ? duelUI.view()
                              : social.isView(view)
                                ? social.view(view)
                                : view === 'leaderboard'
                                  ? leaderboardView()
                                  : view === 'loops'
                                    ? loopsView()
                                    : view === 'archive'
                                      ? archiveView()
                                      : view === 'account'
                                        ? accountView()
                                        : statsView(),
    ),
  );
  const banner = view === 'game' && app.querySelector('.bonus-banner');
  if (banner && bonusBannerSeen !== (cloudBonus.data?.day || '') + selected) {
    bonusBannerSeen = (cloudBonus.data?.day || '') + selected;
    banner.scrollIntoView({block: 'center', behavior: 'instant'});
  }
  updateCountdown();
  prepareHints();
  centerActiveTabs();
  markLoadingImages();
  if (view === 'stats') statistics.afterRender();
  if (currentUser && drawnView && drawnView !== view && view === 'stats') {
    refreshStreaks().then(updated => { if (updated && view === 'stats') render(); });
  }
  // Not at the start: the list is loaded there anyway.
  if (
    view !== drawnView &&
    ['stats', 'account'].includes(view) &&
    achievementAccount === currentUser?.id &&
    currentUser
  )
    showAchievements();
  drawnView = view;
  const heading = app.querySelector('main h1');
  if (heading) heading.setAttribute('tabindex', '-1');
  warmMedia();
  celebrateAnswer();
  measureHeader();
  screens.afterRender?.();
}
// Pinned side panels (room party, game side panel, shop preview) need the sticky header's live height.
function measureHeader() {
  const header = app.querySelector('.dn-header'),
    pinned = header && ['sticky', 'fixed'].includes(getComputedStyle(header).position);
  document.documentElement.style.setProperty('--header-h', pinned ? header.offsetHeight + 'px' : '0px');
}
addEventListener('resize', measureHeader, {passive: true});
// On narrow screens the tab rows scroll sideways; keep the current tab visible.
function centerActiveTabs() {
  for (const bar of app.querySelectorAll('.dn-cats nav')) {
    const active = bar.querySelector('.active');
    if (!active || bar.scrollWidth <= bar.clientWidth) continue;
    const a = active.getBoundingClientRect(),
      b = bar.getBoundingClientRect();
    bar.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
  }
}
// Question images show a shimmer until they arrive, so a slow connection never looks like a broken black box.
const LOADING_IMAGES = '.question-image, .character-item > img, .odd-card > img, .hl-cover > img';
const loadingBox = (img) => img.closest('.frame-wrap') || img;
function markLoadingImages() {
  for (const img of app.querySelectorAll(LOADING_IMAGES))
    if (!img.complete || !img.naturalWidth) loadingBox(img).classList.add('media-loading');
}
app.addEventListener(
  'load',
  (e) => {
    if (e.target.matches?.(LOADING_IMAGES)) loadingBox(e.target).classList.remove('media-loading');
  },
  true,
);
let celebrateNext = false;
function celebrateAnswer() {
  if (!celebrateNext) return;
  const result = app.querySelector('.result');
  if (!result) return;
  celebrateNext = false;
  const effect = social.rewards?.slots?.effect;
  if (effect && !result.classList.contains('wrong')) celebrate(effect);
}
// Synopses are only needed for one the -dle clue, so they load in the background on demand.
let synopsisCache = null,
  synopsisRequest = null;
function loadSynopses() {
  return (synopsisRequest ??= packedData(document.querySelector('#synopsis-data')?.href || 'data/synopsis.json')
    .then((data) => {
      synopsisCache = data;
      app.querySelectorAll('.synopsis-clue[data-synopsis-id]:not(.locked)').forEach((el) => {
        el.textContent = data[el.dataset.synopsisId] || t('ui.no.synopsis.available');
      });
    })
    .catch(() => {
      synopsisRequest = null;
    }));
}
function synopsisText(a) {
  if (typeof a.synopsis === 'string' && a.synopsis) return a.synopsis;
  if (synopsisCache) return synopsisCache[a.id] || t('ui.no.synopsis.available');
  loadSynopses();
  return t('ui.loading.synopsis');
}
// Preload the clues of the current question and the next question while the player thinks.
function warmMedia() {
  try {
    if (view === 'home') {
      const g = session()?.games?.screenshot;
      if (g?.questions?.[g.index] && !g.done) warmImages(questionFrames(g).slice(0, 1), 1280);
      return;
    }
    const g = view === 'game' && selected ? session()?.games?.[selected] : null;
    if (!g?.questions?.length) return;
    if (selected === 'screenshot') {
      const urls = g.questions[g.index] ? questionFrames(g) : [];
      if (g.questions[g.index + 1]) urls.push(questionFrames(g, g.index + 1)[0]);
      warmImages(urls.filter(Boolean), 1280);
    } else if (selected === 'character' && g.questions[g.index + 1]) {
      warmImages(
        g.questions[g.index + 1].map((_, i) => questionCharacter(g, i, g.index + 1)?.characterImage).filter(Boolean),
        360,
      );
    } else if (selected === 'anidle' && !synopsisCache) loadSynopses();
  } catch {
    /* preloading is best effort */
  }
}
// Admin test mode: a throwaway copy of the progress; see persist() and the 'admin-test-mode' action.
let testMode = null;
let lastRouteURL = '',
  helpRoute = false;
let homeScroll = 0;
function go(newView, {historyMode = 'push', keepScroll = false, restoreHome = false} = {}) {
  if (view === 'home' && !helpRoute && newView === 'game') homeScroll = scrollY;
  helpRoute = newView === 'help';
  view = helpRoute ? 'home' : newView;
  const hash = routeHash({view: newView, selected, mode: state.mode, tab: appearance.tab()});
  if (historyMode !== 'none') {
    if (historyMode === 'replace') window.history.replaceState({[LOOP]: true, scroll: 0}, '', hash);
    else if (location.hash !== hash) {
      window.history.replaceState({...window.history.state, scroll: scrollY}, '', location.href);
      window.history.pushState({[LOOP]: true, [LOOP + 'Previous']: true, scroll: 0}, '', hash);
    }
  }
  lastRouteURL = location.href;
  render();
  // keepScroll: a tab switch inside the same page keeps the reader where they were (only the mode tabs are kept in view).
  if (keepScroll)
    app.querySelector('.dn-modes [aria-pressed="true"]')?.scrollIntoView({block: 'nearest', behavior: 'instant'});
  else window.scrollTo({top: restoreHome && newView === 'home' ? homeScroll : 0, behavior: 'instant'});
  if (helpRoute) help();
  else if (keepScroll) app.querySelector('.dn-modes [aria-pressed="true"]')?.focus({preventScroll: true});
  else app.querySelector('main h1')?.focus({preventScroll: true});
}
// From a game page, replace its history entry instead of adding another one.
const goReplacingGame = (newView) => go(newView, {historyMode: view === 'game' ? 'replace' : 'push'});
// The search on dailyloops.net opens a title here: #library?q=Title.
function openLibraryLink(view) {
  const title = view === 'library' && new URLSearchParams(location.hash.split('?')[1]).get('q');
  if (!title) return;
  libraryQuery = title.slice(0, 120);
  libraryGenre = 'all';
  libraryCategory = 'all';
  libraryPage = 1;
}
async function restoreNavigation() {
  if (pack?.preview) await poolReady;
  if (!pack || lastRouteURL === location.href) return;
  const route = readRoute(location.hash, state.mode),
    restoreScroll = window.history.state?.scroll || 0;
  if (dialog.open) dialog.close();
  selected = route.selected;
  if (route.tab) appearance.setTab(route.tab);
  openLibraryLink(route.view);
  if (state.mode !== route.mode) {
    state.mode = route.mode;
    persist();
  }
  go(route.view, {historyMode: 'none'});
  window.scrollTo({top: restoreScroll, behavior: 'instant'});
  if (route.view === 'leaderboard') await loadLeaderboard();
  else if (route.view === 'duel') await duelUI.poll(true);
  else if (route.view === 'challenge') await challengeUI.load();
  else if (route.view === 'wrapped') await wrappedUI.load();
  else if (route.view === 'friends') await friends.load();
  else if (['rooms', 'room', 'rewards', 'appearance'].includes(route.view) && currentUser) {
    await social.refresh();
    if ((helpRoute ? 'help' : view) === route.view) render();
  }
}

function confirmDialog(title, body, action, label) {
  dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${title}</h2>${button('close-dialog', '×', '', 'aria-label="Close dialog"')}</div><p>${body}</p><div class="form-actions">${button('close-dialog', 'Cancel', 'btn ghost')}${button(action, label)}</div>`;
  dialog.showModal();
}
const LEVEL_FIELDS = () =>
  Object.fromEntries(['easy', 'medium', 'hard'].map((id) => [id, `<strong>${t('difficulty.' + id)}</strong>`]));
const helpModeText = () =>
  dailyBonus()
    ? t('ui.daily.bonus.one.extra.category.a')
    : state.mode === 'daily'
      ? t('ui.the.daily.is.the.same.for')
      : state.mode === 'loop'
        ? t(WORDS.loopHelp)
        : t('ui.infinity.rounds.have.five.categories.worth');
// Support us: free ways to help a hobby project, plus the other Loops. Opens over the current page.
function supportDialog() {
  dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${t('ui.support')}</h2>${button('close-dialog', '×', '', 'aria-label="Close dialog"')}</div><div class="help-copy support-copy"><p>${t('ui.is.a.personal.project.with.no')}</p><h3>${t('ui.how.you.can.help')}</h3><ul><li><strong>${t('ui.buy.us.a.coffee')}</strong> ${t('support.coffee', {link: '<a href="https://ko-fi.com/dailyloops" target="_blank" rel="noopener">Ko-fi</a>'})}</li><li><strong>${t('ui.tell.a.friend')}</strong> ${t('ui.share.the.daily.or.challenge.someone')}</li><li><strong>${t('ui.report.what.looks.wrong')}</strong> ${t('ui.a.wrong.picture.a.missing.alias', {count: button('support-bug', 'Report a bug', 'link-button')})}</li><li><strong>${t('ui.play.together')}</strong> ${t('ui.add.friends.open.their.profiles.and')}</li><li><strong>${t('ui.try.the.other.loops')}</strong> ${t('support.loops')}</li></ul><div class="dialog-actions"><a class="btn" href="https://ko-fi.com/dailyloops" target="_blank" rel="noopener">${t('ui.support.on.ko.fi')}</a>${button('support-share', 'Share ' + NAME, 'btn ghost')}${button('close-dialog', 'Close', 'btn ghost')}</div></div>`;
  dialog.showModal();
}
function help(category = null) {
  const all = [...CATEGORIES, ...MORE_CATEGORIES];
  const shown = category ? all.filter((c) => c.id === category) : all;
  const ruleText = (c) =>
    dailyBonus() && c.id === HIGHERLOWER_ID ? t('ui.hl.rules') : localize(CATEGORY_RULES[c.id] || c.description);
  const rule = (c) => `<li><strong>${catIcon(c.id)} ${esc(localize(c.name))}:</strong> ${ruleText(c)}</li>`;
  const level = ['anidle', 'sort', 'higherlower', 'connections', 'oddone'].includes(category)
    ? ''
    : '<p>' + t('help.levels', LEVEL_FIELDS()) + '</p>';
  dialog.innerHTML = screens.help({
    category: category && {...shown[0], icon: catIcon(category), rule: ruleText(shown[0])},
    rules: shown.map(rule).join(''),
    level,
    mode: helpModeText(),
  });
  dialog.showModal();
}
function resolveTitle(value, wanted) {
  return findTitle(value, ids(), wanted);
}
// A clue re-renders the question; keep what the player already typed (one title, or 8 character fields).
function renderKeepingAnswers() {
  const typed = [...app.querySelectorAll('form[data-form] input[name]')].map((input) => [input.name, input.value]);
  render();
  for (const [name, value] of typed) {
    const input = app.querySelector(`form[data-form] input[name="${name}"]`);
    if (input) input.value = value;
  }
  // Keep the clue and the picture in view: on touch screens focusing the field opens the keyboard and scrolls the
  // page down to it, so only desktop (fine pointer) gets the cursor back, without scrolling.
  if (matchMedia('(pointer: fine)').matches) app.querySelector('#answer')?.focus({preventScroll: true});
  closeSuggestions();
}
function finish(score, answer) {
  const s = session(),
    g = s.games[selected];
  if (selected === 'screenshot') rememberScreenshots(g);
  if (selected === ZOOM.id) beginZoomAnimation(g);
  answer = {...answer, hints: [...g.hints], attempt: g.attempt};
  commitRound(s, selected, score, answer);
  countInfinityRound();
  recordActivity(state, s);
  if (isLoop()) {
    if (g.done) recordLoop(selected, g);
  } else if (!practice()) captureRound(state, s, pack.name);
  if (currentUser && isArchive() && completedCount(s) === sessionCategories(s).length) {
    const owner = currentUser.id;
    communityAPI('/api/achievements/archive', {day: state.pastDay.day, round: s})
      .then(({unlocked}) => {
        if (currentUser?.id === owner) setAchievements(unlocked);
      })
      .catch(onError);
  }
  persist();
  render();
}
const finishDle = (best, value) =>
  finish(best?.score || 0, best ? {value: anime(session().games.anidle.guesses[best.index].id).title, correct: best.correct} : {value});
function giveup() {
  const g = session().games[selected];
  if (g.done || g.scores.length > g.index) return;
  if (selected === 'anidle') return finishDle(dleResult(g.guesses, anime(g.questions[0]), anime), 'Gave up');
  finish(0, {
    value: 'Gave up',
    entries: selected === 'character' ? g.questions[g.index].map(() => ({character: false, anime: false})) : undefined,
  });
}
function startPack(next) {
  archive(state.daily);
  archive(state.infinity);
  pack = next;
  state.daily = null;
  state.infinity = null;
  ensureSessions();
}
async function replacePack(newPack) {
  createSession('infinity', 1, 'validate', newPack?.anime || starter.anime, newPack?.key || starter.key);
  await savePack(newPack);
  startPack(newPack || starter);
  screens.onPackChange?.();
  persist();
  go('library');
  toast('Media pack activated. New rounds are ready.');
}
async function loadRestrictions() {
  const key = LOOP + '-media-blocks';
  const fallback = () => {
    try {
      const ids = JSON.parse(localStorage.getItem(key));
      return Array.isArray(ids) ? ids : [];
    } catch {
      return [];
    }
  };
  if (runtimeConfig.mode !== 'supabase') return fallback();
  try {
    const response = await fetch(runtimeConfig.functionUrl, {
      method: 'POST',
      signal: AbortSignal.timeout(3000),
      headers: {
        apikey: runtimeConfig.publishableKey,
        Authorization: 'Bearer ' + runtimeConfig.publishableKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({path: '/api/media-blocks', method: 'GET'}),
    });
    if (!response.ok) return fallback();
    const {ids} = await response.json();
    if (!Array.isArray(ids)) return fallback();
    try {
      localStorage.setItem(key, JSON.stringify(ids));
    } catch {}
    return ids;
  } catch {
    return fallback();
  }
}

async function handleAction(action) {
  if (action === 'dle-review') return toggleDleReview();
  if (action === 'dle-bonus') {
    if (!cloudBonus.session) await cloudBonus.load();
    if (view !== 'game' || selected !== 'anidle' || !remoteDaily()) return;
    if (!cloudBonus.session) return toast(t('ui.the.daily.bonus.is.unavailable'));
    return handleAction('play:' + cloudBonus.data.category);
  }
  if (pack?.preview) {
    toast(t('ui.loading.the.anime.library'));
    await poolReady;
  }
  if (/^(board|portrait):/.test(action)) return puzzleAction(action);
  if (action === 'privacy-language') {
    policies.toggleLanguage();
    render();
    return;
  }
  if (action === 'clear-device') {
    if (!confirm(t('data.delete.all.local.l.data.from'))) return;
    clearTimeout(cloudSaveTimer);
    await reminders.clear().catch(() => {});
    await clearDevice();
    return;
  }
  if (action === 'privacy-settings') {
    if (dialog.open) dialog.close();
    screens.stopMedia?.();
    await privacyGate({force: true});
    return;
  }
  if (POLICY_PAGES.includes(action)) {
    if (dialog.open) dialog.close();
    go(action);
    return;
  }
  if (action === 'export-account') {
    const data = await communityAPI('/api/account/export');
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'})),
      link = document.createElement('a');
    link.href = url;
    link.download = LOOP + '-account-data.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  if (bugReport.action(action)) return;
  if (action === 'support') {
    supportDialog();
    return;
  }
  if (action === 'support-bug') {
    dialog.close();
    await handleAction('bug-report');
    return;
  }
  if (action === 'support-share') {
    const url = location.origin + location.pathname;
    try {
      if (navigator.share) await navigator.share({title: document.title, url});
      else {
        await navigator.clipboard.writeText(url);
        toast('Link copied. Thanks for sharing!');
      }
    } catch {
      /* the share sheet was closed */
    }
    return;
  }
  if (action === 'admin-test-mode') {
    if (!currentUser?.isAdmin) return;
    cloudLoops.clear();
    if (testMode) {
      // Back to the real progress exactly as it was before testing.
      state = testMode.backup;
      testMode = null;
      toast('Test mode off. Your real progress is back; nothing from the test was saved.');
    } else {
      persist();
      testMode = {backup: structuredClone(state)};
      toast('Test mode on: play freely. Nothing is saved or counted until you turn it off.');
    }
    selected = null;
    go('home');
    return;
  }
  if (action === 'report-question') {
    reportQuestion();
    return;
  }
  if (action === 'theme-picker') {
    await appearance.action('appearance:tab:themes');
    return;
  }
  if (action.startsWith('appearance:theme:') || action === 'appearance:reset') {
    const trigger = document.querySelector(`[data-action="${CSS.escape(action)}"]`);
    return inkTransition(trigger || document.activeElement, () => appearance.action(action));
  }
  if (await appearance.action(action)) return;
  if (statistics.action(action)) return;
  if (await friends.action(action)) return;
  if (action === 'duel') {
    go('duel');
    await duelUI.poll(true);
    return;
  }
  if (action === 'challenge') {
    go('challenge');
    await challengeUI.load();
    return;
  }
  if (action === 'wrapped') {
    go('wrapped');
    await wrappedUI.load();
    return;
  }
  if (await wrappedUI.action(action)) return;
  if (await challengeUI.action(action)) return;
  if (await duelUI.action(action)) return;
  if (await social.action(action)) return;
  if (action === 'login' || action === 'register' || action === 'forgot') {
    authDialog(action);
    return;
  }
  if (action === 'logout') {
    await reminders.clear().catch(() => {});
    if (currentUser) await communityAPI('/api/account/save', {state}).catch(() => {});
    await communityAPI('/api/logout', {});
    resetToGuest();
    render();
    toast('Signed out.');
    return;
  }
  if (action === 'leaderboard') {
    selected = null;
    go('leaderboard');
    await loadLeaderboard();
    return;
  }
  if (action === 'board-refresh') {
    await loadLeaderboard();
    return;
  }
  if (action.startsWith('board-mode:')) {
    const mode = action.split(':')[1];
    board.mode =
      mode === 'challenges'
        ? challengeMode(board.lastChallenge)?.ranked
          ? board.lastChallenge
          : 'hardcore'
        : ['daily', 'duel'].includes(mode) || challengeMode(mode)?.ranked
          ? mode
          : 'infinity';
    await loadLeaderboard();
    return;
  }
  if (action.startsWith('board-duel-time:')) {
    const time = action.split(':')[1];
    board.duelTime = ['quick', 'bullet', 'long'].includes(time) ? time : 'quick';
    await loadLeaderboard();
    return;
  }
  if (action.startsWith('board-scope:')) {
    board.scope = action.split(':')[1] === 'friends' ? 'friends' : 'global';
    await loadLeaderboard();
    return;
  }
  if (action === 'daily-reminder') {
    await reminders.toggle();
    return;
  }
  if (await screens.action?.(action)) return;
  if (['home', 'library', 'stats', 'account', 'loops'].includes(action)) {
    const fromGame = action === 'home' && view === 'game';
    selected = null;
    go(action, {restoreHome: fromGame});
    return;
  }
  if (action === 'help-all') {
    dialog.close();
    help();
    return;
  }
  if (action === 'help-page') return go('help');
  if (action === 'help') {
    // In a game the ? explains that category right there; elsewhere it opens the Help page.
    if (view === 'game' && selected) help(selected);
    else go('help');
    return;
  }
  if (action.startsWith('library-page:')) {
    libraryPage = Math.max(1, Number(action.split(':')[1]));
    render();
    app.querySelector('#pool-results')?.scrollIntoView({block: 'start'});
    return;
  }
  if (action === 'toggle-summary') {
    state.showSummary = state.showSummary === false;
    persist();
    const summary = app.querySelector('#anidle-summary');
    if (summary) summary.hidden = !state.showSummary;
    const toggle = app.querySelector('[data-action=\"toggle-summary\"]');
    toggle?.setAttribute('aria-checked', String(state.showSummary));
    toggle?.querySelector('.switch')?.classList.toggle('on', state.showSummary);
    return;
  }
  if (action === 'anidle-symbols') {
    const enabled = document.documentElement.classList.toggle('anidle-symbols');
    try {
      localStorage.setItem(symbolsKey, enabled ? '1' : '0');
    } catch {}
    for (const toggle of app.querySelectorAll('[data-action="anidle-symbols"]'))
      toggle.setAttribute('aria-pressed', String(enabled));
    return;
  }
  if (action === 'daily-test' || action === 'daily-test-new') {
    if (!currentUser?.isAdmin) return;
    try {
      if (action === 'daily-test') testDaily = !testDaily;
      else await communityAPI('/api/admin/test-daily/new', {});
      cloudDaily.setMode(testDaily ? 'admin/test-daily' : 'daily');
      await cloudDaily.load();
      toast(testDaily ? 'Test Daily ready: random questions, not scored.' : 'Back to the real Daily.');
    } catch (error) {
      onError(error);
    }
    render();
    return;
  }
  if (action === 'show-overview') {
    freshFinish = null;
    render();
    window.scrollTo({top: 0, behavior: 'smooth'});
    return;
  }
  if (action.startsWith('enlarge-scene:')) {
    const [r, i] = action.split(':').slice(1).map(Number),
      src = questionFrames(session().games.screenshot, r)[i];
    if (!src) return;
    dialog.classList.add('scene-dialog');
    dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${t('ui.question.scene', {n: r + 1, n2: i + 1})}</h2>${button('close-dialog', '×', '', 'aria-label="Close dialog"')}</div><img class="scene-large" ${fastSrc(src, 1600, esc)} alt="${t('ui.anime.scene.of.question', {n: i + 1, n2: r + 1})}">`;
    dialog.querySelector('img').addEventListener('error', (e) => recoverImage(e.target), {once: true});
    dialog.showModal();
    return;
  }
  if (action === 'shortcuts') {
    shortcutHelp();
    return;
  }
  if (action === 'close-dialog') {
    dialog.close();
    screens.stopMedia?.();
    if (helpRoute) {
      if (window.history.state?.[LOOP + 'Previous']) window.history.back();
      else go('home', {historyMode: 'replace'});
    }
    return;
  }
  if (action === 'infinity-retry') {
    await cloudInfinity.load();
    render();
    return;
  }
  if (action === 'daily-retry') {
    await setMode('daily');
    return;
  }
  if (action.startsWith('mode-')) {
    // Clicking the mode you are already in starts or resumes it, like the hero's play button.
    const replay =
      view === 'home' &&
      !helpRoute &&
      normalMode(action.slice(5)) === state.mode &&
      state.mode !== 'archive' &&
      modePlayAction();
    if (replay) return handleAction(replay);
    // In a game, the mode you are already in leads back to its overview. The game keeps its progress.
    if (view === 'game' && normalMode(action.slice(5)) === state.mode)
      return social.active ? undefined : handleAction('home');
    await setMode(action.slice(5), {
      inPlace: view === 'home' && !helpRoute,
      fromGame: view === 'game' && !helpRoute && !social.active,
    });
    return;
  }
  if (action === 'archive') {
    go('archive');
    return;
  }
  if (action.startsWith('archive-play:')) {
    await playArchiveDay(action.slice(13), {replay: true});
    return;
  }
  const serverQuiz = activeQuiz();
  if (action === 'loop-retry' && remoteLoop()) {
    await serverQuiz.load();
    render();
    return;
  }
  if (serverQuiz?.session && view === 'game' && cat(selected) && (await quizAction(action, serverQuiz))) return;
  if (action.startsWith('play:')) {
    const id = action.slice(5);
    if (!cat(id) || !loopCategoryAvailable(id)) return;
    // Keep Zoom in the current round when it is available there.
    const bonus = remoteDaily() && cloudBonus.session?.category === id && !cloudDaily.session?.games?.[id];
    if (MORE_CATEGORIES.some((c) => c.id === id) && !bonus && !session()?.games?.[id]) state.mode = 'loop';
    selected = id;
    if (state.mode === 'loop') {
      state.loopCategory = id;
      persist();
    }
    goReplacingGame('game');
    return;
  }
  if (action === 'loop-restart') {
    if (!isLoop()) return;
    const id = selected || state.loopCategory,
      old = loopSession(id);
    if (old.games[id].done) {
      await handleAction('loop-next');
      return;
    }
    const og = old.games[id];
    if ((og.scores.length || og.hints.length || og.guesses?.length) && !confirm(t('ui.start.a.new.loop.round.this')))
      return;
    if (!(await replaceLoop(id, old, false))) return;
    render();
    window.scrollTo({top: 0, behavior: 'instant'});
    if (id !== 'connections') toast(t('ui.new.loop.round.the.old.one', {name: localize(cat(id).name)}));
    return;
  }
  if (action === 'infinity-restart') {
    const s = session();
    if (state.mode !== 'infinity' || social.active || canAdvance(s)) return;
    if (!confirm(t('ui.start.a.fresh.infinity.round.this'))) return;
    const key = s.key || `infinity:${s.seed}`;
    if (state.statistics?.rounds) state.statistics.rounds = state.statistics.rounds.filter((r) => r.key !== key);
    if (remoteInfinity()) {
      if (!(await cloudInfinity.act(null, 'restart'))) return;
    } else {
      recordInfinityRound(false);
      roundSaves().infinity = newInfinity(s.number, ids(), s.packKey, s, !!practice());
    }
    persist();
    goReplacingGame('home');
    toast('Fresh Infinity round ready. The old one was discarded.');
    return;
  }
  if (action === 'loop-next') {
    if (!isLoop()) return;
    if (await nextLoop()) {
      render();
      window.scrollTo({top: 0, behavior: 'instant'});
      app.querySelector('main h1')?.focus({preventScroll: true});
      const id = selected || state.loopCategory;
      if (id !== 'connections') toast(t('ui.loop.round.2', {name: localize(cat(id).name), number: session().number}));
    }
    return;
  }
  if (action === 'next') {
    if (!canAdvance(session())) {
      toast('Complete every category first.');
      return;
    }
    const list = practice();
    if (!list) archive(session());
    if (remoteInfinity()) {
      if (!(await cloudInfinity.act(null, 'next-round'))) return;
    } else if (list) {
      const previous = session();
      list.saves().infinity = newInfinity(previous.number + 1, ids(), list.key, previous, true);
    } else {
      const previous = session();
      if (!canAdvance(previous)) throw new Error('Complete every category first.');
      state.infinity = newInfinity(previous.number + 1, ids(), previous.packKey, previous);
    }
    persist();
    // Straight into the first category, without a stop at the overview.
    selected = sessionCategories(session())[0].id;
    goReplacingGame('game');
    toast(t('ui.infinity.round.is.ready', {number: session().number}));
    return;
  }
  if (action.startsWith('view-frame:')) {
    const g = session().games.screenshot,
      n = Number(action.split(':')[1]);
    if (n !== 0 && !g.hints.includes(n)) return;
    g.activeFrame = n;
    persist();
    renderKeepingAnswers();
    return;
  }
  if (action === 'hl:higher' || action === 'hl:lower') {
    const quiz = activeQuiz();
    if (selected !== HIGHERLOWER_ID) return;
    if (!quiz) {
      const s = session(),
        g = s.games[selected];
      if (g.done) return;
      higherLowerStep(g, action.slice(3), anime);
      if (g.done) recordLoop(selected, g);
      recordActivity(state, s);
      persist();
      render();
      return;
    }
    quiz
      .act(HIGHERLOWER_ID, 'answer', {choice: action.slice(3)})
      .then((next) => next && render())
      .catch(onError);
    return;
  }
  if (
    selected === SORT_ID &&
    session()?.games?.[SORT_ID] &&
    extra.act(action, session().games[SORT_ID], sortFinish, render)
  )
    return;
  if (action === 'continue') {
    session().games[selected].activeFrame = 0;
    continueCategory(session(), selected);
    persist();
    render();
    app.querySelector('form[data-form] input[data-suggest], #answer')?.focus({preventScroll: true});
    return;
  }
  if (action.startsWith('hint:')) {
    const g = session().games[selected],
      n = Number(action.split(':')[1]);
    if (g.done || g.scores.length > g.index || g.hints.includes(n)) return;
    if (
      ['screenshot', ZOOM.id, SHUFFLE_ID, SILHOUETTE_ID, EYES_ID].includes(selected) &&
      n > 1 &&
      !g.hints.includes(n - 1)
    )
      return;
    if ([SHUFFLE_ID, SILHOUETTE_ID, EYES_ID].includes(selected) && (n !== g.hints.length + 1 || n > 3)) return;
    if (selected === SORT_ID && n !== 1) return;
    if (selected === ZOOM.id) {
      if (n !== g.hints.length + 1 || n > 3) return;
      beginZoomAnimation(g);
    }
    g.hints.push(n);
    if (selected === 'screenshot' && n < 3) g.activeFrame = n;
    screens.onHint?.(g);
    persist();
    renderKeepingAnswers();
    return;
  }
  if (action === 'giveup') {
    giveup();
    return;
  }
  if (action === 'skip-anidle') {
    if (skipAnidle(session())) {
      countInfinityRound();
      persist();
      render();
    }
    return;
  }

  if (action === 'share-image') {
    const blob = await renderShareImage(currentShare(), ownLook(), shownUser()?.username);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = NAME + '-result.png';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  if (action === 'share') {
    const result = currentShare();
    if (navigator.share) {
      try {
        await navigator.share({text: result.text, url: result.url});
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(result.copy);
      toast(t('share.copied'));
    } catch {
      dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${t('share')}</h2>${button('close-dialog', '×', '', 'aria-label="Close dialog"')}</div><div class="field"><textarea aria-label="${t('share.copy')}" readonly>${esc(result.copy)}</textarea></div><div class="hero-actions">${button('share-image', 'Download image', 'btn secondary small')}</div>`;
      dialog.showModal();
      dialog.querySelector('textarea').select();
    }
    return;
  }
  if (action === 'clear-library') {
    libraryQuery = '';
    libraryGenre = 'all';
    libraryCategory = 'all';
    libraryPage = 1;
    render();
    document.querySelector('#library-search')?.focus();
    return;
  }
  if (action.startsWith('library-cat:')) {
    const id = action.slice(12);
    libraryCategory = id === 'all' || cat(id) ? id : 'all';
    libraryPage = 1;
    render();
    return;
  }
  if (action.startsWith('library-open:')) {
    libraryDetail = action.slice(13);
    render();
    app.querySelector('.pool-detail-close')?.focus();
    if (anime(libraryDetail)?.hasSynopsis) loadSynopses();
    return;
  }
  if (action === 'library-close') {
    const id = libraryDetail;
    screens.onLibraryClose?.();
    libraryDetail = null;
    render();
    app.querySelector(`[data-action="library-open:${CSS.escape(id || '')}"]`)?.focus();
    return;
  }
  if (action === 'export-pack') {
    const blob = new Blob([JSON.stringify(pack, null, 2)], {type: 'application/json'}),
      url = URL.createObjectURL(blob),
      a = document.createElement('a');
    a.href = url;
    a.download = LOOP + '-media-pack.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  if (action === 'import-pack') {
    document.querySelector('#import-file').click();
    return;
  }
  if (action === 'restore-pack') {
    confirmDialog(
      t('data.restore.the.default.pool'),
      t('data.your.current.games.will.be.archived'),
      'confirm-restore',
      t('data.restore'),
    );
    return;
  }
  if (action === 'confirm-restore') {
    dialog.close();
    await replacePack(null);
  }
}
async function submit(form) {
  const type = form.dataset.form,
    data = new FormData(form);
  if (challengeUI.active() && ['anime', 'characters', 'anidle'].includes(type)) {
    const mode = challengeUI.themedPack();
    if (mode) {
      const guesses =
        type === 'characters'
          ? [...data.entries()].filter(([name]) => name.startsWith('anime-')).map(([, value]) => value)
          : [data.get('answer')];
      const rejected = guesses.map((value) => rejectedPackTitle(value, mode)).find(Boolean);
      if (rejected) {
        toast(rejected.reason);
        return;
      }
    }
    await challengeUI.submit(form);
    return;
  }
  if (duelUI.active() && ['anime', 'characters', 'anidle'].includes(type)) {
    await duelUI.submit(form);
    return;
  }
  if (social.active && ['anime', 'characters', 'anidle'].includes(type)) {
    await social.answer(form);
    return;
  }
  const quiz = activeQuiz();
  if (quiz && ['anime', 'characters', 'anidle', 'eyes'].includes(type)) {
    await quizAnswer(type, data, quiz);
    return;
  }
  const s = session(),
    g = s.games[selected];
  if (g.done || g.scores.length > g.index) return;
  if (type === 'eyes') {
    const value = String(data.get('answer')).trim(),
      target = anime(g.questions[g.index]);
    if (!value) return toast('Enter a character name or give up.');
    const correct = eyesMatch(value, target);
    finish(roundScore(EYES_ID, {correct, hints: g.hints.length}), {value, correct});
    return;
  }
  if (type === 'anime') {
    const value = String(data.get('answer')).trim(),
      guess = resolveTitle(value);
    if (!guess) {
      toast(`Choose ${A_TITLE} from the suggestions or give up.`);
      return;
    }
    const target = anime(g.questions[g.index]);
    // Silhouette: every title the main character appears in counts in full.
    const exact = titleIs(value, animeTitles(target), ids()),
      full =
        exact ||
        (['silhouette', SILHOUETTE_SLOT].includes(selected) &&
          (target.silhouetteAlso || []).some((id) => titleIs(value, animeTitles(anime(id)), ids())));
    // Where a franchise counts, an answer is 1, 0.5 or 0; elsewhere right or wrong.
    const correct = FRANCHISE_COUNTS ? (full ? 1 : titleCredit(value, target, ids())) : full;
    // A name shared by two entries is kept under the title that was asked for.
    finish(roundScore(selected, {correct, hints: g.hints.length}), {
      value: exact ? target.title : guess.title,
      correct,
    });
    return;
  }
  if (type === 'characters') {
    let invalid = false;
    const entries = g.questions[g.index].map((id, i) => {
      const a = questionCharacter(g, i),
        cv = String(data.get(`character-${i}`)).trim(),
        av = String(data.get(`anime-${i}`)).trim();
      if (
        cv &&
        !pack.anime.some((x) =>
          nameMatches(cv, [
            x.character,
            ...(x.characterAliases || []),
            ...(x.characters || []).flatMap((c) => [c.name, ...c.aliases]),
          ]),
        )
      )
        invalid = true;
      if (av && !resolveTitle(av)) invalid = true;
      return {
        character: nameMatches(cv, [a.character, ...(a.characterAliases || [])]),
        anime: WORKS_COUNT
          ? characterCredit(av, a, {id: a.characterId, works: a.characterWorks}, pack)
          : titleIs(av, animeTitles(a), ids()),
        characterValue: cv,
        animeValue: av,
      };
    });
    if (invalid) {
      toast('Choose valid suggestions or leave unknown fields empty.');
      return;
    }
    finish(roundScore('character', {characters: entries}), {entries});
    return;
  }
  if (type === 'anidle') {
    const value = String(data.get('answer')).trim(),
      guess = resolveTitle(value, anime(g.questions[0]));
    if (!guess) {
      toast(`Choose ${A_TITLE} from the suggestions.`);
      return;
    }
    if (g.guesses.some((x) => repeatsGuess(anime(x.id), guess))) {
      toast(`You have already guessed this ${TITLE}.`);
      return;
    }
    recordActivity(state, s);
    g.guesses.push({id: guess.id, attempt: g.attempt});
    const answer = anime(g.questions[0]),
      best = dleResult(g.guesses, answer, anime);
    // The right franchise is not the answer yet: its points are safe and the game goes on.
    if ((best && best.correct !== 0.5) || g.attempt >= 22) {
      finishDle(best, guess.title);
      return;
    }
    g.attempt++;
    persist();
    render();
    document.querySelector('#answer')?.focus();
  }
}
const normalMode = (mode) =>
  ['daily', 'loop'].includes(mode) || (mode === 'archive' && state.pastDay) ? mode : 'infinity';
// The action the selected mode's play button runs: the first unfinished category, or the next Infinity round.
function modePlayAction() {
  if (social.active) return null;
  if (state.mode === 'loop') return 'play:' + loopSession().category;
  const s = session();
  if (!s?.games) return null;
  const first = sessionCategories(s).find((c) => !s.games[c.id]?.done);
  if (first) return 'play:' + first.id;
  return state.mode === 'infinity' && canAdvance(s) ? 'next' : null;
}
// inPlace: switching tabs on the home page swaps the content without a jump to the top or a new history entry.
async function setMode(mode, {inPlace = false, fromGame = false} = {}) {
  const y = scrollY;
  state.mode = normalMode(mode);
  persist();
  if (fromGame && state.mode !== 'archive') {
    // Read the destination quiz directly: a loop-only selection would otherwise select the Daily bonus.
    const quiz = remoteDaily() ? cloudDaily : remoteInfinity() ? cloudInfinity : null;
    const destination = state.mode,
      origin = selected;
    if (quiz && !quiz.session) await quiz.load();
    if (view !== 'game' || state.mode !== destination || selected !== origin) return;
    const s = quiz ? quiz.session || quiz.placeholder : destination === 'loop' ? null : session();
    const available = s ? sessionCategories(s).filter((c) => !s.games[c.id].unavailable) : loopChoices();
    const target = modeSwitchTarget(
      destination,
      origin,
      available.map((c) => c.id),
      new Set(available.filter((c) => s?.games[c.id]?.done).map((c) => c.id)),
    );
    if (target) {
      selected = target;
      if (destination === 'loop') state.loopCategory = target;
      persist();
      go('game', {historyMode: 'replace', keepScroll: true});
      return;
    }
  }

  const opts = inPlace ? {historyMode: 'replace', keepScroll: true} : {};
  if (remoteDaily() && !cloudDaily.session) {
    const pending = cloudDaily.load();
    go('home', opts);
    await pending;
    if (remoteDaily()) {
      render();
      if (inPlace) window.scrollTo({top: y, behavior: 'instant'});
    }
    return;
  }
  go('home', opts);
}
function afterQuizStep() {
  if (dailyBonus() || isLoop()) return render();
  const s = session(),
    game = s.games[selected];
  if (selected === 'screenshot' && game.scores.length > game.index) rememberScreenshots(game);
  recordActivity(state, s);
  if (s.games[selected]?.done) captureRound(state, s, pack.name);
  persist();
  render();
}
async function quizAction(action, quiz) {
  if (action.startsWith('hint:')) {
    const n = Number(action.split(':')[1]);
    if (!(await quiz.act(selected, 'hint', {number: n}))) return true;
    const g = session().games[selected];
    if (selected === 'screenshot' && n < 3) g.activeFrame = n;
    screens.onHint?.(g);
    renderKeepingAnswers();
    return true;
  }
  if (action === 'giveup') {
    if (await quiz.act(selected, 'giveup')) afterQuizStep();
    return true;
  }
  if (action === 'skip-anidle') {
    if (await quiz.act(selected, 'skip')) render();
    return true;
  }
  if (action === 'continue') {
    if (await quiz.act(selected, 'continue')) {
      render();
      app.querySelector('form[data-form] input[data-suggest], #answer')?.focus({preventScroll: true});
    }
    return true;
  }
  return false;
}
async function quizAnswer(type, data, quiz) {
  if (type === 'characters') {
    if (
      await quiz.act(selected, 'answer', {
        entries: Array.from({length: 4}, (_, i) => ({
          characterValue: String(data.get('character-' + i) || '').trim(),
          animeValue: String(data.get('anime-' + i) || '').trim(),
        })),
      })
    )
      afterQuizStep();
    return;
  }
  const value = String(data.get('answer') || '').trim();
  if (type === 'eyes' && !value) return toast('Enter a character name or give up.');
  if (type !== 'eyes' && !resolveTitle(value)) {
    toast(
      type === 'anidle'
        ? `Choose ${A_TITLE} from the suggestions.`
        : `Choose ${A_TITLE} from the suggestions or give up.`,
    );
    return;
  }
  if (await quiz.act(selected, 'answer', {value})) afterQuizStep();
  if (type === 'anidle') document.querySelector('#answer')?.focus();
}
// A deploy or a short outage must not sign anyone out: keep the stored session and retry.
async function accountWithRetry() {
  for (let attempt = 0; ; attempt++) {
    try {
      return await communityAPI('/api/account');
    } catch (error) {
      if (!cloud.signedIn || attempt >= 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1200 * (attempt + 1)));
    }
  }
}
function onError(error) {
  console.error(error);
  toast(error.message || 'The action could not be completed. Please try again.');
}
function updateCountdown() {
  const e = document.querySelector('#countdown');
  if (e) {
    const now = new Date(),
      midnight = new Date(now);
    midnight.setUTCHours(24, 0, 0, 0);
    const seconds = Math.max(0, Math.floor((midnight - now) / 1000));
    e.textContent = t('ui.resets.in', {
      n: String(Math.floor(seconds / 3600)).padStart(2, '0'),
      n2: String(Math.floor(seconds / 60) % 60).padStart(2, '0'),
      n3: String(seconds % 60).padStart(2, '0'),
    });
  }
}
function closeSuggestions() {
  app.querySelectorAll('[data-suggest]').forEach((input) => {
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    const list = document.getElementById(input.getAttribute('aria-controls'));
    if (list) list.hidden = true;
  });
}
function showSuggestions(input) {
  const query = input.value.trim().toLocaleLowerCase('en'),
    list = document.getElementById(input.getAttribute('aria-controls'));
  if (!list) return;
  closeSuggestions();
  if (!query) return;
  const mode = challengeUI.themedPack();
  const covers = input.form?.dataset.form === 'anidle';
  // A title that was already guessed is no longer offered (nor another season of it, where any season counts).
  const guessed = covers ? session()?.games?.[selected]?.guesses || [] : [];
  const hide = guessed.length ? (r) => guessed.some((x) => repeatsGuess(anime(x.id), anime(r.id))) : null;
  const results = catalogIndex(mode ? challengeEntries(mode) : ids()).suggest(query, input.dataset.suggest, 30, hide);
  list.innerHTML = results.length
    ? results
        .map(
          (r, i) =>
            `<button type="button" role="option" tabindex="-1" aria-selected="false" id="${input.id}-option-${i}" data-value="${esc(r.title)}">${covers && r.cover ? `<img loading="lazy" decoding="async" width="32" height="32" ${fastSrc(r.cover, 64, esc)} alt="">` : ''}<span><strong>${esc(r.title)}</strong>${r.subtitle ? `<small>${esc(r.subtitle)}</small>` : ''}</span></button>`,
        )
        .join('')
    : '<p class="suggestions-empty">' + t('game.no.matches') + '</p>';
  if (mode) {
    const count = t('pack.suggestion.count', {count: fmt(challengeEntries(mode).length)});
    const invalid = input.dataset.suggest !== 'character' && rejectedPackTitle(query, mode);
    if (invalid) {
      const label = invalid.entry.englishTitle || invalid.entry.title;
      list.innerHTML =
        '<button type="button" role="option" tabindex="-1" aria-selected="false" aria-disabled="true" id="' +
        input.id +
        '-option-rejected" data-reason="' +
        esc(invalid.reason) +
        '"><strong>' +
        esc(label) +
        '</strong><small>' +
        esc(invalid.reason) +
        '</small></button>' +
        (results.length ? list.innerHTML : '');
    }
    list.insertAdjacentHTML('afterbegin', '<p class="suggestions-empty pack-suggestion-count">' + esc(count) + '</p>');
  }
  list.hidden = false;
  input.setAttribute('aria-expanded', 'true');
}
app.addEventListener('input', (event) => {
  if (event.target.matches('[data-suggest]')) showSuggestions(event.target);
});
app.addEventListener('focusin', (event) => {
  if (event.target.matches('[data-suggest]') && event.target.value) showSuggestions(event.target);
});
function chooseSuggestion(option) {
  if (option.dataset.reason) {
    toast(option.dataset.reason);
    return;
  }
  const input = option.closest('.field').querySelector('input');
  input.value = option.dataset.value;
  social.fieldInput(input);
  input.focus({preventScroll: true});
  closeSuggestions();
}
// Native scrolling cancels the pointer. Suppress the synthetic click on tap
// so it cannot hit the submit button underneath the dismissed list.
let suggestionTap;
app.addEventListener('pointerdown', (event) => {
  suggestionTap = event.pointerType === 'touch' && event.target.closest('.suggestions [role="option"]') ? event : null;
  if (!event.target.closest('.field')) closeSuggestions();
});
app.addEventListener('pointercancel', () => {
  suggestionTap = null;
});
app.addEventListener(
  'touchend',
  (event) => {
    const start = suggestionTap;
    suggestionTap = null;
    if (!start || !start.target.isConnected || event.touches.length || !event.cancelable) return;
    event.preventDefault();
    const end = event.changedTouches[0];
    if (Math.hypot(end.clientX - start.clientX, end.clientY - start.clientY) <= 10)
      chooseSuggestion(start.target.closest('[role="option"]'));
  },
  {passive: false},
);
app.addEventListener('focusout', (event) => {
  if (event.target.matches('[data-suggest]'))
    setTimeout(() => {
      if (!event.target.closest('.field')?.contains(document.activeElement)) closeSuggestions();
    }, 0);
});
app.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && libraryDetail && view === 'library') {
    event.preventDefault();
    handleAction('library-close').catch(onError);
    return;
  }
  const input = event.target;
  if (!input.matches('[data-suggest]') || event.isComposing) return;
  if (event.key === 'Enter' && event.repeat) {
    event.preventDefault();
    return;
  }
  const list = document.getElementById(input.getAttribute('aria-controls'));
  if (!list || list.hidden) {
    const fields =
      event.key === 'Enter'
        ? [...(input.closest('form[data-form="characters"]')?.querySelectorAll('[data-suggest]') || [])]
        : [];
    const empty = fields.find((f) => f !== input && !f.value.trim());
    if (empty && input.value.trim()) {
      event.preventDefault();
      empty.focus();
    }
    return;
  }
  const options = [...list.querySelectorAll('[role="option"]')];
  let index = options.findIndex((o) => o.getAttribute('aria-selected') === 'true');
  if (event.key === 'Escape') {
    closeSuggestions();
    event.preventDefault();
    return;
  }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    if (!options.length) return;
    index = (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
    options.forEach((o, i) => o.setAttribute('aria-selected', String(i === index)));
    input.setAttribute('aria-activedescendant', options[index].id);
    options[index].scrollIntoView({block: 'nearest'});
  }
  // First Enter accepts the highlighted or top suggestion. Only a new Enter submits.
  if (event.key === 'Enter') {
    event.preventDefault();
    const option = options[index] ?? options[0];
    if (option) chooseSuggestion(option);
    else closeSuggestions();
  }
});
// Buttons that lead to a page behave like links: middle-click or Ctrl/⌘-click opens that page in a new tab.
const PAGE_ACTIONS = new Set([
  'home',
  'loops',
  'stats',
  'leaderboard',
  'friends',
  'rooms',
  'duel',
  'challenge',
  'wrapped',
  'rewards',
  'account',
  'library',
  'archive',
  'bug-report',
  'privacy',
  'cookies',
  'terms',
  'legal',
]);
function pageURL(action) { return readPageURL(action, PAGE_ACTIONS, appearance, routeHash, state); }
function openInNewTab(e) {
  const b = e.target.closest('[data-action]'),
    url = b && !b.disabled && pageURL(b.dataset.action);
  if (!url) return false;
  e.preventDefault();
  window.open(url, '_blank', 'noopener');
  return true;
}
// Stop Windows' middle-click autoscroll on these buttons so the new-tab click goes through.
app.addEventListener('mousedown', (e) => {
  // Keep the search field focused while choosing with a mouse.
  if (e.target.closest('.suggestions [role="option"]')) e.preventDefault();
  if (e.button === 1 && pageURL(e.target.closest('[data-action]')?.dataset.action)) e.preventDefault();
});
app.addEventListener('auxclick', (e) => {
  if (e.button === 1) openInNewTab(e);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    app.querySelector('.dn-burger[aria-expanded="true"]')?.click();
    app.querySelector('.dn-loops-btn[aria-expanded="true"]')?.click();
  }
});
/** Shows a Media pool picture large, at its full size (the original file, not the small CDN copy). */
function openPicture(img) {
  const full = img.dataset.original || img.currentSrc || img.src;
  if (!full) return;
  dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${esc(img.alt || t('ui.picture'))}</h2>${button('close-dialog', '×', '', 'aria-label="Close picture"')}</div><img class="pool-lightbox" ${fastSrc(full, 1600, esc)} alt="${esc(img.alt || '')}">`;
  dialog.classList.add('lightbox-dialog');
  dialog.addEventListener('close', () => dialog.classList.remove('lightbox-dialog'), {once: true});
  dialog.showModal();
}

app.addEventListener('click', (e) => {
  const option = e.target.closest('.suggestions:not([hidden]) [role="option"]');
  if (option) return chooseSuggestion(option);
  // Media pool: a scene, cover or character picture opens large.
  const picture = e.target.closest?.('.pool-detail img:not(.pool-detail-blur)');
  if (picture) return openPicture(picture);
  if ((e.ctrlKey || e.metaKey) && openInNewTab(e)) return;
  const b = e.target.closest('[data-action]');
  if (!b || b.disabled) return;
  e.preventDefault();
  handleAction(b.dataset.action).catch(onError);
});
dialog.addEventListener('click', (e) => {
  if (e.target === dialog && dialog.classList.contains('scene-dialog')) return dialog.close();
  const b = e.target.closest('[data-action]');
  if (b) handleAction(b.dataset.action).catch(onError);
});
dialog.addEventListener('close', () => {
  screens.stopMedia?.();
  dialog.classList.remove('scene-dialog');
});
dialog.addEventListener('submit', (e) => {
  if (e.target.dataset.communityForm) {
    e.preventDefault();
    submitCommunity(e.target);
  }
});
app.addEventListener('submit', (e) => {
  if (e.target.matches('[data-duel-form]')) {
    e.preventDefault();
    duelUI.submit(e.target);
    return;
  }
  e.preventDefault();
  const own = screens.submit?.(e.target);
  if (own) {
    own.catch(onError);
    return;
  }
  if (e.target.hasAttribute('data-bug-report')) {
    bugReport.submit(e.target).catch(onError);
    return;
  }
  if (e.target.dataset.friendsForm) {
    friends.submit(e.target).catch(onError);
    return;
  }
  if (e.target.dataset.socialForm) {
    social.submit(e.target).catch(onError);
    return;
  }
  if (e.target.dataset.communityForm) {
    submitCommunity(e.target);
    return;
  }
  const form = e.target;
  const btn = form.querySelector('[type="submit"]');
  if (btn) btn.disabled = true;
  celebrateNext = ['anime', 'characters', 'anidle'].includes(form.dataset.form);
  submit(form)
    .catch(onError)
    .finally(() => {
      celebrateNext = false;
      if (btn?.isConnected) btn.disabled = false;
    });
});
app.addEventListener('input', (e) => {
  social.fieldInput(e.target);
  bugReport.input(e.target);
  appearance.input(e.target);
  if (e.target.id === 'library-search') {
    libraryQuery = e.target.value;
    libraryPage = 1;
    clearTimeout(libraryTimer);
    libraryTimer = setTimeout(() => {
      // Redraw the results, then put the cursor back exactly where it is now (not at the start).
      const old = app.querySelector('#library-search'),
        typing = old && document.activeElement === old,
        start = old?.selectionStart ?? libraryQuery.length,
        end = old?.selectionEnd ?? start;
      if (old) libraryQuery = old.value;
      render();
      const f = app.querySelector('#library-search');
      if (f && typing && f !== old) {
        f.focus({preventScroll: true});
        f.setSelectionRange(start, end);
      }
    }, 180);
    return;
  }
  if (e.target.matches?.('input[type="range"]')) fillRange(e.target);
  screens.onInput?.(e.target);
});
app.addEventListener('change', async (e) => {
  if (e.target.id === 'loop-picker' && isLoop()) {
    await handleAction('play:' + e.target.value).catch(onError);
    document.getElementById('loop-picker')?.focus({preventScroll: true});
    return;
  }
  if (e.target.matches('select[data-language]')) {
    const id = e.target.id;
    const fields = [...app.querySelectorAll('input:not([type=file]), textarea')];
    await saveLanguage(e.target.value);
    if (document.querySelector('.privacy-notice')) privacyGate({force: true});
    render();
    // Changing the UI language must not reset a draft answer, search or form.
    app.querySelectorAll('input:not([type=file]), textarea').forEach((field, i) => {
      const old = fields[i];
      if (!old || old.id !== field.id || old.name !== field.name || old.type !== field.type) return;
      if (['checkbox', 'radio'].includes(field.type)) field.checked = old.checked;
      else if (!['button', 'submit', 'hidden', 'range'].includes(field.type)) field.value = old.value;
    });
    document.getElementById(id)?.focus({preventScroll: true});
    offerLanguage();
    return;
  }
  if (await appearance.change(e.target)) return;
  if (statistics.change(e.target)) return;
  if (e.target.id === 'friends-day') {
    await friends.selectDay(e.target.value);
    return;
  }
  if (e.target.id === 'board-challenge') {
    if (challengeMode(e.target.value)?.ranked) board.mode = board.lastChallenge = e.target.value;
    await loadLeaderboard();
    return;
  }
  if (e.target.id === 'board-period') {
    board.period = e.target.value;
    await loadLeaderboard();
    return;
  }
  if (e.target.id === 'library-genre') {
    libraryGenre = e.target.value;
    libraryPage = 1;
    render();
    return;
  }
  if (e.target.id === 'library-sort') {
    librarySort = LIBRARY_SORTS.some(([id]) => id === e.target.value) ? e.target.value : 'az';
    libraryPage = 1;
    render();
    return;
  }
  if (e.target.id === 'import-file' && e.target.files[0])
    try {
      const file = e.target.files[0];
      if (file.size > 150 * 1024 * 1024) throw new Error('The pack is too large (150 MB maximum).');
      const imported = validatePack(JSON.parse(await file.text()));
      if (imported.demo || imported.anime.some((a) => a.opening?.demo || a.ending?.demo))
        throw new Error('Use a pack with real media.');
      createSession('infinity', 1, 'validate', imported.anime, imported.key);
      imported.key = uid();
      window.pendingPack = imported;
      confirmDialog(
        t('data.activate.media.pack'),
        t('data.contains.anime.activating.it.replaces.your', {name: esc(imported.name), n: imported.anime.length}),
        'confirm-import',
        t('data.activate'),
      );
    } catch (error) {
      onError(error);
    }
});
dialog.addEventListener('click', async (e) => {
  if (e.target.closest('[data-action="confirm-import"]') && window.pendingPack) {
    dialog.close();
    const imported = window.pendingPack;
    delete window.pendingPack;
    try {
      await replacePack(imported);
    } catch (error) {
      onError(error);
    }
  }
});
app.addEventListener(
  'error',
  (e) => {
    if (e.target.matches('img')) {
      if (recoverImage(e.target) || retryMedia(e.target)) return;
      if (e.target.dataset.failed) return;
      e.target.dataset.failed = '1';
      if (e.target.matches(LOADING_IMAGES)) loadingBox(e.target).classList.remove('media-loading');
      e.target.alt = t('ui.image.unavailable');
      e.target.style.minHeight = '100px';
    } else if (!retryMedia(e.target)) screens.onLoadError?.(e.target);
  },
  true,
);
const readPool = ({anime, ...rest}) => ({...rest, anime: fromColumns(anime)});
// Everything that needs the pool waits for this while the start page is already visible.
let openPool;
const poolReady = new Promise((resolve) => (openPool = resolve));
let openedFor; // whose Daily the start page has loaded: a player's id, or null for a guest
/** Shows the Daily start page while the pool still loads. */
async function openStartPage(account) {
  starter = pack = startPool;
  state.mode = 'daily';
  go('home', {historyMode: 'replace'});
  try {
    const user = cloud.signedIn ? (await account).user : null;
    if (!pack.preview) return;
    currentUser = user;
    cloudDaily.setMode(user ? 'daily' : 'daily/guest');
    openedFor = user?.id ?? null;
    await cloudDaily.load();
    if (pack.preview && view === 'home') render();
  } catch {
    // init() asks again and reports it.
  }
}
async function init() {
  appearance.restore();
  if (cloud.signedIn && accountCache?.rewards) social.setRewards(accountCache.rewards);
  // The Daily start page needs only a few lines of the pool. Every other page keeps the skeleton of index.html until it is here.
  // Opening a Loop starts in the Daily quiz, unless the address asks for another mode.
  const initialRoute = readRoute(location.hash, /[?&]mode=/.test(location.hash) ? state.mode : 'daily');
  const account = accountWithRetry();
  account.catch(() => {});
  if (initialRoute.view === 'home' && initialRoute.mode === 'daily') openStartPage(account);
  try {
    const restrictions = loadRestrictions();
    const pool = readPool(await packedData(document.querySelector('#pool-data').href)),
      source = validatePack(screens.unpackPool?.(pool) ?? pool),
      blocks = await restrictions;
    screens.usePool?.(source, blocks);
    const full = restrictPack(source, blocks);
    let custom;
    try {
      custom = await loadPack();
      if (custom) validatePack(custom);
    } catch {
      toast('Custom media could not be loaded. Using the default pool.');
    }
    const startPage = !!pack?.preview;
    starter = full;
    pack = custom && !custom.demo ? custom : starter;
    ensureSessions();
    openLibraryLink(initialRoute.view);
    if (state.mode !== initialRoute.mode) {
      state.mode = initialRoute.mode;
      persist();
    }
    selected = initialRoute.selected;
    if (initialRoute.tab) appearance.setTab(initialRoute.tab);
    if (startPage) render();
    else go(initialRoute.view, {historyMode: 'replace'});
    openPool();
    try {
      const previousUser = currentUser;
      currentUser = (await account).user;
      await switchStateForUser(currentUser, previousUser);
    } catch {
      currentUser = null;
      if (cloud.signedIn) toast('The server is not reachable right now. You are still signed in, reload in a moment.');
    }
    accountChecked = true;
    await refreshAccountData();
    if (remoteDaily()) render();
    if (view === 'leaderboard') await loadLeaderboard();
    else if (view === 'challenge') await challengeUI.load();
    else if (view === 'wrapped') await wrappedUI.load();
    else if (view === 'friends') await friends.load();
    // Redraw every page once the account is known, so the header shows the signed-in player everywhere.
    else render();
    if (initialRoute.view === 'home') social.boot();
    const resetDelay = Math.random() * 20000;
    setInterval(() => {
      updateCountdown();
      social.tick();
      duelUI.tick();
      challengeUI.tick();
      if (document.hidden || Date.now() % 86400000 < resetDelay) return;
      if (currentUser && streakCheckedDay !== utcDay() && Date.now() >= streakRetry) {
        refreshStreaks().then((updated) => {
          if (!updated) return;
          refreshHeaderStreak();
          if (view === 'stats') render();
        });
      }
      if (state.daily.seed !== `${utcDay()}:${packKey()}`) ensureSessions();
      // The admin test Daily keeps the day it was made on; it is not a new Daily (that check reloaded it every second).
      if (
        cloudDaily.day &&
        !cloudDaily.test &&
        cloudDaily.day !== new Date().toISOString().slice(0, 10) &&
        !cloudDaily.loading
      ) {
        cloudDaily.clear();
        if (remoteDaily()) {
          toast('A new daily quiz has begun.');
          setMode('daily').catch(onError);
        }
      }
    }, 1000);
  } catch (error) {
    console.error(error);
    app.innerHTML = `<main class="page" data-start-failed><div class="panel"><h1>${t('startup.error')}</h1><p style="margin-top:20px">${t('startup.reload')}</p></div></main>`;
  }
}
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible' || !currentUser || !(await refreshStreaks())) return;
  refreshHeaderStreak();
  if (view === 'stats' || view === 'account' || view === 'rewards' || (view === 'home' && state.mode === 'archive')) render();
});
window.addEventListener('popstate', () => restoreNavigation().catch(onError));
window.addEventListener('hashchange', () => restoreNavigation().catch(onError));
dialog.addEventListener('cancel', (event) => {
  if (helpRoute) {
    event.preventDefault();
    handleAction('close-dialog').catch(onError);
  }
});
const policies = createPolicies({button});
const bugReport = createBugReport({
  catalogue: () => starter,
  esc,
  button,
  api: communityAPI,
  go,
  render,
  getView: () => view,
});
const appearance = createAppearance({
  guestShards: () => guestStats().shards || 0,
  esc,
  fmt,
  button,
  app,
  avatarUrl: ownProfileUrl,
  setUserPatch: (patch) => {
    if (currentUser) Object.assign(currentUser, patch);
  },
  getView: () => view,
  user: () => shownUser(),
  rewards: () => social.rewards,
  setRewards: (value) => social.setRewards(value),
  freezeCount: () => dailyStreak()?.freeze?.owned ?? null,
  freezeExpires: () => dailyStreak()?.freeze?.expires || [],
  refreshStreaks,
  refreshRewards: () => social.refresh(),
  api: communityAPI,
  go,
  render,
  toast,
  login: () => authDialog(),
});
const statistics = createStatistics({
  dailyResults: () => dailyStreak()?.results,
  esc,
  fmt,
  button,
  app,
  state: () => state,
  session: () =>
    state.mode === 'daily'
      ? remoteDaily()
        ? cloudDaily.session
        : state.daily
      : remoteInfinity()
        ? cloudInfinity.session
        : state.infinity,
  layout: createTitlesLayout({
    esc, fmt, button, infinityBest,
    dailyStreak: () => (currentUser ? dailyStreak() : {current: guestStats()?.streak || 0}),
  }),
  achievementsView,
  wrappedButton: () => wrappedUI.link(),
  render,
  play: (mode) => {
    setMode(mode).catch(onError);
  },
});
const friends = createFriends({
  avatarUrl: () => ownProfileUrl(),
  esc,
  button,
  fmt,
  api: communityAPI,
  user: () => currentUser,
  getView: () => view,
  go,
  render,
  toast,
  login: () => authDialog(),
  playDaily: () => {
    setMode('daily').catch(onError);
  },
});
const social = createSocial({
  playable: (s) => sessionAnimeKnown(s, starter.anime),
  appearanceTeaser: () => appearance.rewardsTeaser(),
  checkAchievements: () => refreshAchievements(true),
  avatarUrl: () => ownProfileUrl(),
  titleMarkup,
  app,
  dialog,
  esc,
  button,
  fmt,
  api: communityAPI,
  user: () => currentUser,
  dailyStreak,
  getView: () => view,
  select: (value) => {
    selected = value;
  },
  go,
  render,
  toast,
  login: () => authDialog(),
  playDaily: () => {
    setMode('daily').catch(onError);
  },
  anime,
  views: {
    screenshot: screenshotView,
    character: characterView,
    opening: slotView('opening'),
    ending: slotView('ending'),
    anidle: anidleView,
  },
});
// Admins can switch the Daily screen to an unscored test run with random questions.
let testDaily = false;
// Guests play today's Daily too: the server sends it as an encrypted token kept in this browser.
// Only signed-in players enter the leaderboard and play the Daily bonus.
// Guest streak and Loop Shards come back as a sealed profile; signing in moves the shards to the account.
const GUEST = Object.freeze({id: 'guest'}),
  GUEST_DAILY_KEY = LOOP + '-guest-daily',
  GUEST_PROFILE_KEY = LOOP + '-guest-profile',
  GUEST_STATS_KEY = LOOP + '-guest-stats';
const readLocal = (key) => {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
};
const writeLocal = (key, value) => {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {}
};
function guestStats() { return readGuestStats(readLocal, GUEST_STATS_KEY, utcDay); }
function dailyAPI(path, data) {
  // What this browser played signed out today counts for the account, so nobody plays a Daily they have already seen.
  if (path === '/api/daily' && readLocal(GUEST_DAILY_KEY))
    return cloud.invoke(path, {guest: readLocal(GUEST_DAILY_KEY)}, 'GET').then((result) => {
      writeLocal(GUEST_DAILY_KEY, '');
      registerMasked(result);
      return result;
    });
  if (!path.startsWith('/api/daily/guest')) return communityAPI(path, data);
  return communityAPI(path, {
    ...(data || {}),
    guest: readLocal(GUEST_DAILY_KEY),
    profile: readLocal(GUEST_PROFILE_KEY),
  }).then((result) => {
    if (result?.guest) writeLocal(GUEST_DAILY_KEY, result.guest);
    if (result?.guestProfile) writeLocal(GUEST_PROFILE_KEY, result.guestProfile);
    if (result?.guestStats) writeLocal(GUEST_STATS_KEY, JSON.stringify(result.guestStats));
    return result;
  });
}
/** After signing in, the Loop Shards a guest earned in this browser move to the account (once). */
async function claimGuestShards() {
  const profile = readLocal(GUEST_PROFILE_KEY);
  if (!currentUser || !profile || !(guestStats().shards > 0)) return;
  try {
    const result = await communityAPI('/api/guest/claim', {profile});
    writeLocal(GUEST_PROFILE_KEY, '');
    writeLocal(GUEST_STATS_KEY, '');
    if (result?.rewards) social.setRewards(result.rewards);
    if (result?.moved) toast(t('ui.loop.shards.from.playing.as.a', {moved: fmt(result.moved)}));
  } catch {}
}
const cloudDaily = createCloudDaily({
  refreshStreaks,
  onUnlock: setAchievements,
  api: dailyAPI,
  user: () => currentUser || GUEST,
  playable: (s) => !!pack.preview || sessionAnimeKnown(s, starter.anime),
  toast,
  setRewards: (value) => {
    social.setRewards(value);
  },
});
// Today's bonus category from "More categories": played once, 50 Loop Shards per perfect question, no score.
const cloudBonus = createCloudDaily(
  {
    onUnlock: setAchievements,
    api: communityAPI,
    user: () => currentUser,
    // One category only: every title it asks about must be known (or masked) in this page's pool.
    playable: (s) => {
      if (pack.preview) return true;
      const index = animeLookup(starter.anime);
      return (
        sessionCategories(s).length === 1 &&
        sessionCategories(s).every((c) => s.games[c.id].questions.flat().every((id) => knownEntry(index, id)))
      );
    },
    toast,
    setRewards: (value) => social.setRewards(value),
  },
  'daily/bonus',
);
const cloudInfinity = createCloudDaily(
  {
    onUnlock: setAchievements,
    onStreak: (infinity) => {
      if (streaks && streaks.owner === currentUser?.id) streaks.infinity = infinity;
    },
    toast,
    api: communityAPI,
    user: () => currentUser,
    playable: (s) => sessionAnimeKnown(s, starter.anime),
  },
  'infinity',
);
const onlineQuestion = {
  api: communityAPI,
  esc,
  button,
  fmt,
  render,
  view: () => view,
  user: () => currentUser,
  select: (category) => {
    selected = category;
  },
  category: cat,
  playable: (game, category) =>
    game.questions.flat().every((id) => knownEntry(animeLookup(starter.anime), id)) &&
    (category !== 'character' ||
      game.characterRefs[0].every((ref, i) =>
        knownEntry(animeLookup(starter.anime), game.questions[0][i])?.characters?.some(
          (character) => character.id === ref,
        ),
      )),
  question: (game, category) =>
    ({
      screenshot: screenshotView,
      character: characterView,
      opening: slotView('opening'),
      ending: slotView('ending'),
      anidle: anidleView,
    })[category](game),
  // Correct answer, the player's answer and points of a finished single-question game (end-of-run overviews).
  answerCell: (game, category) => {
    const score = game.scores?.[0] || 0,
      answer = game.answers?.[0] || {};
    const mark = (ok, text) => `<span class="${ok ? 'ov-ok' : 'ov-miss'}">${ok ? '✓' : '✗'} ${text}</span>`;
    if (category === 'character') {
      // One line per character, in the same order in every column: name and game are graded separately.
      const entries = answer.entries || [];
      const correct = game.questions[0].map((id, i) => {
        const a = anime(id);
        const name = a?.characters?.find((c) => c.id === game.characterRefs[0][i])?.name || '?';
        return `<li><strong>${esc(name)}</strong><small>${a ? esc(libraryTitle(a)) : '?'}</small></li>`;
      });
      const given = game.questions[0].map((_, i) => {
        const e = entries[i] || {};
        return `<li>${mark(e.character, esc(e.characterValue || t('ui.no.name')))}${mark(e.anime, esc(e.animeValue || t('ui.no.anime')))}</li>`;
      });
      const names = entries.filter((e) => e.character).length,
        titles = entries.filter((e) => e.anime).length;
      return {
        score,
        correct: `<strong class="ov-spacer" aria-hidden="true">&nbsp;</strong><span class="ov-note">${t('ui.character.anime')}</span><ol class="ov-characters">${correct.join('')}</ol>`,
        given: `<span class="ov-note">${t('ui.4.names.4.anime', {names, titles})}</span><ol class="ov-characters">${given.join('')}</ol>`,
      };
    }
    const target = shownAnswer(game.questions[0], answer, score);
    const given =
      category === 'anidle'
        ? score
          ? answer.correct === 0.5
            ? t(WORDS.halfPoints)
            : game.attempt === 1
            ? t('ui.solved.in.guess', {count: game.attempt})
            : t('ui.solved.in.guesses', {count: game.attempt})
          : t('ui.not.solved')
        : answer.value
          ? esc(answerText(answer.value))
          : '—';
    return {score, correct: target ? titleMarkup(target) : '—', given: mark(score > 0, given)};
  },
  // Score and answer of a finished single-question game (Packs, Hardcore), with the caller's next button.
  result: (game, category, actions = '') => {
    const score = game.scores[0] || 0,
      a = category === 'character' ? null : shownAnswer(game.questions[0], game.answers?.[0], score),
      answer = game.answers?.[0];
    return `<div class="result ${score === 0 ? 'wrong' : ''}" role="status"><strong>${t(score === 0 ? 'game.question.done' : 'game.good')}</strong><div class="result-score">${t('share.points', {count: fmt(score)})}</div>${a ? `<p>${t('ui.the.answer')} <strong>${titleMarkup(a)}</strong></p>` : ''}${answer?.value && (!score || answer.correct === 0.5) ? `<p class="subtle">${t('ui.your.answer', {count: esc(answerText(answer.value))})}</p>` : ''}${FRANCHISE_COUNTS && answer?.correct === 0.5 ? '<p class="subtle">' + t(WORDS.halfPoints) + '</p>' : ''}<div class="result-actions">${actions}</div></div>`;
  },
  leaderboard: async (mode = 'duel', duelTime = null) => {
    board.mode = mode;
    if (duelTime) board.duelTime = duelTime;
    if (challengeMode(mode)) board.lastChallenge = mode;
    go('leaderboard');
    await loadLeaderboard();
  },
};
const duelUI = createDuelUI(onlineQuestion);
const challengeUI = createChallengeUI(onlineQuestion);
const wrappedUI = createWrappedUI({token:()=>cloud.accessToken,
  api: communityAPI,
  esc,
  button,
  fmt,
  render,
  toast,
  view: () => view,
  user: () => currentUser,
  isAdmin: () => !!currentUser?.isAdmin,
  dailyBest: () => (streaks?.owner === currentUser?.id ? streaks?.daily?.best : 0) || 0,
  infinityBest: () => infinityBest(),
  achievements: () => (achievementAccount === currentUser?.id ? Object.keys(unlockedAchievements).length : 0),
});
const reminders = createReminderSettings({
  user: () => currentUser,
  api: communityAPI,
  button,
  esc,
  render,
  inSettings: () => view === 'account',
});
attachShortcuts({app, dialog, handle: (action) => handleAction(action).catch(onError)});
installServiceWorker();
window.addEventListener('online', async () => {
  if (app.querySelector('[data-start-failed]')) return location.reload();
  if (cloudDaily.error && remoteDaily() && !cloudDaily.loading) {
    await cloudDaily.load();
    if (['home','game'].includes(view)) render();
  }
});
init();
if (recoveryReturn) authDialog('reset');
else if (recoveryError) {
  authDialog('forgot');
  const message = dialog.querySelector('.account-error');
  message.hidden = false;
  message.textContent = localize(recoveryError);
}

// Send only a fixed error category. Never send text, URLs, credentials or answers.
const sentErrors = new Set();
window.addEventListener('loop-network', e => reportClientError(e.detail));
function reportClientError(kind) {
  if (!cloud.signedIn || sentErrors.has(kind)) return;
  sentErrors.add(kind);
  cloud.api('/api/client-error', {kind}).catch(()=>{});
}
window.addEventListener('error', event=>{
  if(event.target instanceof HTMLMediaElement || event.target instanceof HTMLImageElement) reportClientError('media');
  else if(event instanceof ErrorEvent) reportClientError('script');
}, true);
window.addEventListener('unhandledrejection',()=>reportClientError('promise'));

connectInbox(cloud,()=>currentUser);

cardLook(ownLook);
