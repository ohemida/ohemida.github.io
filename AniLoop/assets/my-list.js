// Rounds made only from the anime of the player's own AniList. They are practice: not ranked, saved apart.
import {localize, t} from './i18n.js';
import {canonicalAnimeId, CATEGORIES, practiceCategories, rng} from '../core.js';
import {dropZoomGame} from '../shared/assets/zoom.js';

const MIN_MY_LIST = 20;
export function createMyList(page) {
  const {authDialog, button, communityAPI, esc, go, newInfinity, persist, render, toast} = page;
  let myList = {owner: null, entries: [], categories: []};
  let changingMyList = false;
  let myListNote = '';
  let myListError = '';
  function setMyList(owner, ids) {
    const found = new Set(ids.map((id) => canonicalAnimeId(page.starter, id)));
    const entries = page.starter.anime.filter(({id}) => found.has(id));
    const signature = Math.floor(rng(entries.map(({id}) => id).join(','))() * 2 ** 32).toString(36);
    myList = {owner, entries, categories: practiceCategories(entries), key: 'my-list:' + signature};
  }
  async function refreshMyList() {
    const owner = page.user?.id;
    if (!owner) return;
    myListNote = myListError = '';
    try {
      const {ids} = await communityAPI('/api/my-list');
      if (page.user?.id === owner) setMyList(owner, ids);
    } catch {
      // The full pool remains available.
    }
  }
  function canUseMyList(mode) {
    return (
      myList.owner === page.user?.id &&
      myList.entries.length >= MIN_MY_LIST &&
      (mode === 'infinity' ? myList.categories.length === CATEGORIES.length : myList.categories.length > 0)
    );
  }
  const matchedAnime = (count) =>
    t('mylist.count', {count}) + (count < MIN_MY_LIST ? ' ' + t('mylist.minimum', {count: MIN_MY_LIST}) : '');
  function myListSettings() {
    const count = myList.owner === page.user?.id ? myList.entries.length : 0;
    const message = myListNote || (count ? matchedAnime(count) : '');
    return `<section class="panel account-settings" id="my-list-settings"><h2>${t('mylist')}</h2><p class="subtle">${t('mylist.description', {count: MIN_MY_LIST})}</p><form class="account-form" data-form="my-list"><div class="field"><label for="anilist-username">${t('mylist.username')}</label><input id="anilist-username" name="username" required maxlength="50" autocomplete="off"></div><div class="hero-actions"><button type="submit" class="btn secondary small"${changingMyList ? ' disabled' : ''}>${t('mylist.import')}</button>${count ? button('my-list-clear', 'Remove list', 'btn ghost small', changingMyList ? 'disabled' : '') : ''}</div></form>${myListError ? `<p class="account-error" role="alert">${esc(localize(myListError))}</p>` : ''}<p class="subtle" role="status">${esc(message)}</p></section>`;
  }
  async function changeMyList(action, username) {
    const owner = page.user?.id;
    if (!owner || changingMyList) return;
    changingMyList = true;
    myListError = '';
    myListNote = action === 'clear' ? t('mylist.removing') : t('mylist.importing');
    render();
    try {
      const {ids} = await communityAPI('/api/my-list', {action, username});
      if (page.user?.id !== owner) return;
      setMyList(owner, ids);
      if (!ids.length) page.state.useMyList = false;
      myListNote = action === 'clear' ? t('mylist.removed') : matchedAnime(myList.entries.length);
      persist();
    } catch (error) {
      if (page.user?.id === owner) {
        myListNote = '';
        myListError = error.message;
      }
    } finally {
      changingMyList = false;
      if (page.view === 'account' && page.user?.id === owner) render();
    }
  }
  const isMyList = () =>
    !!page.user &&
    !page.playingTogether() &&
    ['infinity', 'loop'].includes(page.state.mode) &&
    !!page.state.useMyList &&
    canUseMyList(page.state.mode);
  function practiceSaves() {
    const saved = page.state.myListPractice;
    if (saved?.key !== myList.key || saved?.owner !== myList.owner) {
      page.state.myListPractice = {owner: myList.owner, key: myList.key, loops: {}, loopStats: {}};
    }
    return page.state.myListPractice;
  }
  function practiceInfinity() {
    const saved = practiceSaves();
    saved.infinity ??= newInfinity(1, myList.entries, myList.key, null, true);
    // Rounds started while Infinity still had Zoom drop it.
    dropZoomGame(saved.infinity);
    return saved.infinity;
  }
  const practice = () => (isMyList() ? {...myList, saves: practiceSaves, infinity: practiceInfinity} : null);
  /** The switch in the mode bar. */
  function toolbarButton() {
    if (
      !['infinity', 'loop'].includes(page.state.mode) ||
      page.together() ||
      ['archive', 'challenge', 'game'].includes(page.view)
    )
      return '';
    return button(
      'my-list-toggle',
      (isMyList() ? '✓ ' : '') + t('mylist'),
      'toolbar-chip' + (isMyList() ? ' selected' : ''),
      'aria-pressed="' + isMyList() + '" title="Only use anime from your AniList"',
    );
  }
  async function action(action) {
    if (action === 'my-list-clear') {
      await changeMyList('clear');
      return true;
    }
    if (action === 'my-list-toggle') {
      if (!page.user) {
        authDialog();
        return true;
      }
      if (isMyList()) {
        page.state.useMyList = false;
      } else if (canUseMyList(page.state.mode)) {
        page.state.useMyList = true;
      } else if (myList.entries.length >= MIN_MY_LIST) {
        const missing = CATEGORIES.filter(({id}) => !myList.categories.includes(id)).map(({name}) => localize(name));
        toast(t('ui.this.list.needs.more.playable.questions', {count: missing.join(', ')}));
        return true;
      } else {
        go('account');
        document.querySelector('#my-list-settings')?.scrollIntoView();
        return true;
      }
      persist();
      go('home');
      return true;
    }
  }
  const submit = (form) => changeMyList('import', String(new FormData(form).get('username') || '').trim());
  return {action, myListSettings, practice, refreshMyList, submit, toolbarButton};
}
