import {skeleton} from './skeleton.js';
import {t, localize} from '../../assets/i18n.js';
import {CATEGORIES, LOOP_CATEGORIES, MAX_SCORE} from '../../core.js';
import {avatarMarkup} from '../../assets/avatar.js';
import {nameMarkup, bannerClass} from '../../assets/cosmetics.js';
const quizDay = () => new Date().toISOString().slice(0, 10);
/** The categories of a Daily. An old one can have more than today's, such as Zoom until 13 December 2026. */
const categoriesOf = (breakdown) =>
  LOOP_CATEGORIES.filter((c) => CATEGORIES.includes(c) || breakdown?.[c.id] !== undefined);
/** Optional: `ranking` (another order of the friends, see GeoLoop's friends-ranking.js), `firstDay` (limits the date
 *  field), `plainDay` (how a day is written), `categoryPoints` (how the points of a category are written), `bannerArt` (the
 *  picture of a banner, where it is not a style). */
export function createFriends(ctx) {
  const {esc, button: btn, fmt, ranking, plainDay = String, bannerArt = () => '', categoryPoints = (value) => fmt(value || 0)} = ctx;
  const ownPicture = (p) => (p.isSelf && ctx.avatarUrl?.()) || p.pictureUrl;
  let data = null,
    error = '',
    loading = false,
    busy = false,
    day = quizDay(),
    owner = null,
    request = 0;
  const score = (value) => (value === null || value === undefined ? '—' : fmt(value));
  function clear() {
    request++;
    data = null;
    error = '';
    loading = false;
    busy = false;
    owner = null;
    day = quizDay();
    ranking?.reset();
  }
  async function load() {
    if (!ctx.user()) {
      clear();
      return;
    }
    const id = ctx.user().id,
      serial = ++request;
    owner = id;
    loading = true;
    error = '';
    if (ctx.getView() === 'friends') ctx.render();
    try {
      const result = await ctx.api('/api/friends?day=' + encodeURIComponent(day));
      if (serial === request && ctx.user()?.id === id) data = result;
    } catch (cause) {
      if (serial === request) {
        data = null;
        error = cause.message;
      }
    } finally {
      if (serial === request) {
        loading = false;
        if (ctx.getView() === 'friends') ctx.render();
      }
    }
  }
  function requests(items, incoming) {
    return items.length
      ? items
          .map(
            (p) =>
              `<div class="friend-request"><span class="friend-request-name">${avatarMarkup(p.username, p.pictureUrl, esc, p.frame)}<strong class="player-name-wrap">${nameMarkup(p.username, p, esc)}</strong></span><div>${incoming ? btn('friend:accept:' + p.userId, 'Accept', 'btn secondary small', busy ? 'disabled' : '') + btn('friend:decline:' + p.userId, 'Decline', 'btn ghost small', busy ? 'disabled' : '') : btn('friend:cancel:' + p.userId, 'Cancel request', 'btn ghost small', busy ? 'disabled' : '')}</div></div>`,
          )
          .join('')
      : `<p class="subtle">${incoming ? t('ui.no.incoming.requests') : t('ui.no.pending.sent.requests')}</p>`;
  }
  function standings(players) {
    if (!ranking) return players.map((p, index) => player(p, index + 1, p.dailyScore)).join('');
    const field = ranking.field();
    const sorted = [...players].sort((a, b) => (b[field] ?? -1) - (a[field] ?? -1));
    let rank = 0;
    return sorted
      .map((p, index) => {
        if (!index || sorted[index - 1][field] !== p[field]) rank = index + 1;
        return player(p, rank, p[field]);
      })
      .join('');
  }
  function player(p, rank, points) {
    // Every Daily score is out of 100,000 (Dailies with Zoom were converted on 13 December 2026).
    return `<article class="friend-score-card ${p.isSelf ? 'is-you' : ''}${bannerClass(p)}" data-friend-id="${p.userId}">${bannerArt(p)}<div class="friend-score-heading"><span class="friend-rank">${points === null ? '—' : rank}</span><button type="button" class="friend-profile-link" data-action="friend:profile:${p.userId}" aria-label="${t('ui.open.s.profile', {username: esc(p.username)})}">${avatarMarkup(p.username, ownPicture(p), esc, p.frame)}</button><div class="friend-name"><h3 class="player-name-wrap"><button type="button" class="friend-profile-link friend-name-link" data-action="friend:profile:${p.userId}">${nameMarkup(p.username, p, esc)}</button>${p.isSelf ? '<span class="you-label">' + t('ui.you') + '</span>' : ''}</h3><p>${ranking?.caption(p) ?? (p.dailyScore === null ? t('ui.no.daily.result.submitted') : t('ui.daily.completed', {day: esc(plainDay(day))}))}</p></div><div class="friend-daily-score"><strong>${score(points)}</strong><span>${points === null ? t('ui.not.submitted') : '/ ' + fmt(MAX_SCORE)}</span></div></div><div class="friend-infinity"><span>${ranking?.second(p, esc(plainDay(day)), score) ?? `${t('ui.best.infinity')} <strong>${score(p.bestInfinity)}</strong>`}</span><span>${p.infinityRounds === 1 ? t('ui.submitted.round', {infinityrounds: fmt(p.infinityRounds)}) : t('ui.submitted.rounds', {infinityrounds: fmt(p.infinityRounds)})}</span></div><details class="friend-results"><summary>${t('ui.recent.results.category.scores')}</summary>${p.breakdown ? `<div class="friend-category-scores">${categoriesOf(p.breakdown).map((c) => `<div><span>${esc(localize(c.name))}</span><strong>${categoryPoints(p.breakdown[c.id])}</strong></div>`).join('')}</div>` : '<p class="subtle">' + t('ui.no.category.breakdown.for.this.quiz') + '</p>'}<h4>${t('ui.seven.daily.quizzes.ending', {day: esc(plainDay(day))})}</h4><div class="friend-history">${p.history.map((h) => `<div><time datetime="${esc(h.day)}">${esc(plainDay(h.day.slice(5)))}</time><strong>${score(h.score)}</strong><small>${h.score === null ? t('ui.not.submitted') : t('points')}</small></div>`).join('')}</div>${!p.isSelf ? btn('friend:remove:' + p.userId, 'Remove friend', 'btn ghost small', busy ? 'disabled' : '') : ''}</details></article>`;
  }
  // A friend's profile: banner, large picture, title and results. The picture opens full size.
  const PICTURE = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
  function profile(id, large = false) {
    const p = data?.players.find((x) => String(x.userId) === String(id));
    const dialog = document.querySelector('#dialog');
    if (!p || !dialog) return;
    const picture = ownPicture(p);
    const big = large && PICTURE.test(picture || '');
    dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${esc(p.username)}</h2>${btn('close-dialog', '×', '', `aria-label="${t('close')}"`)}</div>${
      big
        ? `<div class="friend-picture-full"><img src="${picture}" alt="${t('ui.s.profile.picture', {username: esc(p.username)})}"></div><div class="dialog-actions">${btn('friend:profile:' + p.userId, '← Back to profile', 'btn ghost small')}</div>`
        : `<div class="friend-profile${bannerClass(p)}">${bannerArt(p)}<div class="friend-profile-head">${PICTURE.test(picture || '') ? `<button type="button" class="friend-profile-link" data-action="friend:picture:${p.userId}" aria-label="${t('ui.show.the.picture.full.size')}">${avatarMarkup(p.username, picture, esc, p.frame, {variant: 'player-avatar friend-profile-avatar'})}</button>` : avatarMarkup(p.username, picture, esc, p.frame, {variant: 'player-avatar friend-profile-avatar'})}<div><h3 class="player-name-wrap">${nameMarkup(p.username, p, esc)}</h3>${p.isSelf ? '<span class="you-label">' + t('ui.you') + '</span>' : ''}</div></div><div class="friend-profile-stats"><div><span>${t('ui.daily', {day: esc(plainDay(day))})}</span><strong>${score(p.dailyScore)}</strong></div><div><span>${t('ui.best.infinity')}</span><strong>${score(p.bestInfinity)}</strong></div><div><span>${t('ui.infinity.rounds')}</span><strong>${fmt(p.infinityRounds)}</strong></div></div>${p.breakdown ? `<h4>${t('ui.categories')}</h4><div class="friend-category-scores">${categoriesOf(p.breakdown).map((c) => `<div><span>${esc(localize(c.name))}</span><strong>${categoryPoints(p.breakdown[c.id])}</strong></div>`).join('')}</div>` : ''}<h4>${t('ui.last.seven.dailies')}</h4><div class="friend-history">${p.history.map((h) => `<div><time datetime="${esc(h.day)}">${esc(plainDay(h.day.slice(5)))}</time><strong>${score(h.score)}</strong></div>`).join('')}</div></div>`
    }`;
    if (!dialog.open) dialog.showModal();
  }
  function limits() {
    if (!ctx.firstDay) return '';
    const yearAgo = new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10);
    return ` max="${quizDay()}" min="${ctx.firstDay > yearAgo ? ctx.firstDay : yearAgo}"`;
  }
  function view() {
    const signedIn = !!ctx.user(),
      visible = owner === ctx.user()?.id ? data : null;
    return `<section class="friends-intro"><h1>${t('ui.your.friends')}<br>${t('ui.your.daily.rivalry')}</h1></section>${!signedIn ? `<section class="panel friends-signin"><h2>${t('friends.intro')}</h2><p>${t('ui.create.an.account.add.friends.by')}</p>${btn('login', 'Sign in', 'btn')}${btn('register', 'Create account', 'btn ghost')}</section>` : `<div class="friends-layout"><aside class="friends-manage"><section class="panel"><h2>${t('friend.add')}</h2><p class="subtle">${t('friends.instructions')}</p><form data-friends-form="request"><div class="field"><label for="friend-username">${t('name')}</label><input id="friend-username" name="username" minlength="3" maxlength="24" pattern="[A-Za-z0-9_\\-]+" autocomplete="off" required placeholder="${t('ui.their.username')}"></div><button class="btn secondary" type="submit" ${busy ? 'disabled' : ''}>${t('friend.send')}</button><p class="friend-form-error media-error" role="alert" hidden></p></form></section><section class="panel"><h2>${t('friends.incoming')} <span class="request-count">${visible?.incoming.length || 0}</span></h2>${requests(visible?.incoming || [], true)}</section><section class="panel"><h2>${t('friends.requests.sent')}</h2>${requests(visible?.outgoing || [], false)}</section></aside><section class="friends-standings" aria-label="${t('ui.friends.results')}"><div class="friends-toolbar"><div><h2>${ranking?.title() ?? t('friends.daily.standings')}</h2><p class="subtle">${visible?.friendCount === 1 ? t('ui.friend.youre.included', {friendcount: visible.friendCount}) : t('ui.friends.youre.included', {friendcount: visible?.friendCount || 0})}</p></div>${btn('friend:refresh', 'Refresh', 'btn ghost small', loading || busy ? 'disabled' : '')}</div>${ranking?.bar() ?? ''}<div class="friends-date"><label for="friends-day">${t('friends.quiz.date')}</label><input id="friends-day" type="date" value="${esc(day)}"${limits()}><span>${t('daily.reset')}.</span></div>${error ? `<p class="media-error" role="alert">${esc(localize(error))} ${btn('friend:refresh', 'Retry', 'btn ghost small')}</p>` : ''}${loading ? skeleton('rows', t('ui.loading.your.friends.results'), 4) : visible ? `<div class="friend-score-list">${standings(visible.players)}</div>${visible.friendCount === 0 ? '<p class="friends-empty">' + t('ui.your.first.rivalry.starts.with.a') + '</p>' : ''}` : ''}<div class="friends-share-note"><h3>${t('friends.daily.count')}</h3><p>${t('ui.finish.every.category.of.todays.daily')}</p>${btn('friend:play-daily', 'Play today’s daily', 'btn secondary small')}</div></section></div>`}`;
  }
  async function action(name) {
    if (name === 'friends') {
      if (owner !== ctx.user()?.id) clear();
      ctx.go('friends');
      if (ctx.user()) await load();
      return true;
    }
    if (!name.startsWith('friend:')) return false;
    if (!ctx.user()) {
      ctx.login();
      return true;
    }
    const [, operation, id] = name.split(':');
    if (operation === 'rank' && ranking?.choose(id)) {
      ctx.render();
      document.querySelector(`[data-action="${name}"]`)?.focus({preventScroll: true});
      return true;
    }
    if (operation === 'profile' || operation === 'picture') {
      profile(id, operation === 'picture');
      return true;
    }
    if (operation === 'play-daily') {
      ctx.playDaily();
      return true;
    }
    if (operation === 'refresh') {
      if (!busy) await load();
      return true;
    }
    if (busy) return true;
    busy = true;
    try {
      await ctx.api('/api/friends/' + operation, {userId: /^\d+$/.test(id) ? Number(id) : id});
      await load();
      ctx.toast(
        {
          accept: t('ui.friend.request.accepted'),
          decline: t('ui.request.declined'),
          cancel: t('ui.request.canceled'),
          remove: t('ui.friend.removed'),
        }[operation] || 'Friend list updated.',
      );
    } catch (cause) {
      error = cause.message;
      if (ctx.getView() === 'friends') ctx.render();
    } finally {
      busy = false;
      if (ctx.getView() === 'friends') ctx.render();
    }
    return true;
  }
  async function submit(form) {
    if (busy) return;
    busy = true;
    const input = form.querySelector('input'),
      button = form.querySelector('[type=submit]');
    button.disabled = true;
    try {
      await ctx.api('/api/friends/request', {username: input.value.trim()});
      await load();
      ctx.toast('Friend request sent.');
    } catch (cause) {
      const note = form.querySelector('.friend-form-error');
      if (note?.isConnected) {
        note.hidden = false;
        note.textContent = localize(cause.message);
      }
    } finally {
      busy = false;
      if (button.isConnected) button.disabled = false;
      else if (ctx.getView() === 'friends') ctx.render();
    }
  }
  async function selectDay(value) {
    day = value || quizDay();
    await load();
  }
  return {view, action, submit, selectDay, clear, load};
}
