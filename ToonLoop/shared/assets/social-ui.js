import {ROOM_LEVEL} from '../../assets/loop.js';
import {t, localize, getLanguage} from '../../assets/i18n.js';
import {CATEGORIES, totalScore} from '../../core.js';
import {avatarMarkup} from '../../assets/avatar.js';
import {bannerClass, nameMarkup, celebrate} from '../../assets/cosmetics.js';
export function createSocial(ctx) {
  const {esc, button: btn, fmt} = ctx;
  let room = null,
    rewards = null,
    poll = null,
    pollBusy = false,
    busy = false,
    rewardBusy = false,
    joinDraft = '',
    local = {frame: 0, music: 'audio'},
    error = '',
    rewardError = '';
  const active = () => ctx.getView() === 'room' && room?.session;
  const fire =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2c1 6-5 6-3 11 1-3 3-3 4-5 5 4 6 7 4 11-3 5-11 3-12-2-1-4 1-7 4-9-1 4 0 5 1 5-1-4 3-6 2-11Z" fill="currentColor"/></svg>';
  // The account's streak with its corrections and freezes. Until it has loaded, the claimed rewards stand in.
  const daily = () => ctx.dailyStreak?.();
  const current = () => daily()?.current ?? rewards?.streak ?? 0;
  function streakMarkup() {
    return `<span class="streak-flame">${fire}</span><strong>${current()}</strong><span>${t('rewards.streak')}</span>`;
  }
  function sidebar() {
    return `<button type="button" class="daily-sidebar" data-action="rewards"><span>${streakMarkup()}</span><span class="shard-balance">◇ ${fmt(rewards?.balance || 0)}</span></button>`;
  }
  function daysMarkup() {
    const today = rewards?.today || new Date().toISOString().slice(0, 10),
      date = new Date(today + 'T12:00:00Z');
    return Array.from({length: 7}, (_, i) => {
      const d = new Date(date);
      d.setUTCDate(d.getUTCDate() - 6 + i);
      const key = d.toISOString().slice(0, 10),
        claimed = daily()?.days ? daily().days.includes(key) : rewards?.history.some((h) => h.day === key);
      const points = daily()?.results?.[key]?.score ?? rewards?.history.find(h => h.day === key)?.score;
      return `<div class="daily-day ${claimed ? 'claimed' : ''} ${i === 6 ? 'today' : ''}"><span>${d.toLocaleDateString(getLanguage(), {weekday: 'short', timeZone: 'UTC'})}</span><strong>${claimed ? '✓' : i === 6 ? '◇' : '·'}</strong><small>${d.getUTCDate()}</small>${Number.isFinite(points) ? '<small class="daily-points">' + points + '</small>' : ''}</div>`;
    }).join('');
  }
  function claimButton() {
    return !ctx.user()
      ? btn('login', 'Sign in to save shards', 'btn secondary')
      : rewards?.claimedToday
        ? '<span class="reward-claimed">' + t('ui.daily.reward.claimed') + '</span>'
        : btn('social:play-daily', 'Play the daily quiz');
  }
  function dailyPanel() {
    return `<section class="daily-panel" aria-label="${t('ui.daily.streak.and.rewards')}"><div class="daily-streak"><div class="streak-ring">${fire}<strong>${current()}</strong></div><div><h2>${current() ? t('ui.a.little.anime.every.day') : t('ui.your.next.daily.starts.a.streak')}</h2><p>${t('rewards.how', {shards: '<strong>' + t('ui.100.loop.shards') + '</strong>'})}</p></div></div><div class="daily-calendar">${daysMarkup()}</div><div class="daily-panel-actions">${claimButton()}${btn('rewards', 'View rewards', 'btn ghost small')}</div><span class="daily-reset">${t('ui.rewards.reset.at.00.00.utc')}</span></section>`;
  }
  function rewardsView() {
    return `<section class="community-intro"><span class="mode-label">${t('daily.rewards')}</span><h1>${t('room.reward')}</h1><p>${t('ui.build.your.streak.collect.loop.shards')}</p></section>${dailyPanel()}${rewardError ? `<p class="media-error" role="alert">${esc(localize(rewardError))}</p>` : ''}<section class="reward-milestones"><div class="section-top"><h2>${t('room.milestones')}</h2><p>${t('ui.best.streak.days', {beststreak: daily()?.best ?? rewards?.bestStreak ?? 0})}</p></div><div class="milestone-grid">${(
      rewards?.milestones || [
        {days: 3, name: t('ui.first.spark'), shards: 100},
        {days: 7, name: t('ui.weekly.regular'), shards: 300},
        {days: 14, name: t('ui.unbroken.loop'), shards: 600},
        {days: 30, name: t('ui.daily.devotee'), shards: 1500},
        {days: 60, name: t('ui.two.month.loop'), shards: 3000},
        {days: 100, name: t('ui.centurion'), shards: 5000},
      ]
    )
      .map(
        (m) =>
          `<article class="milestone ${m.unlocked ? 'earned' : ''}"><span>${m.unlocked ? '✦' : '◇'}</span><strong>${t('ui.days', {days: m.days})}</strong><h3>${esc(localize(m.name))}</h3><small>${[m.claimed || m.unlocked ? t('ui.badge.earned') : '', m.shards ? `${m.claimed ? '✓' : '+'}${fmt(m.shards)} ◇` : ''].filter(Boolean).join(' · ')}</small></article>`,
      )
      .join('')}</div></section>${ctx.appearanceTeaser()}`;
  }
  const playerAvatar = (player) =>
    avatarMarkup(
      player.username,
      player.id === ctx.user()?.id ? ctx.avatarUrl() || player.pictureUrl : player.pictureUrl,
      esc,
      player.frame,
    );
  const playerClass = (player) => 'room-player' + (player.id === ctx.user()?.id ? ' self' : '') + bannerClass(player);
  const playerInfo = (player) =>
    `<span><strong>${nameMarkup(player.username, player, esc)}</strong><small>${player.host ? t('ui.host') : player.id === ctx.user()?.id ? t('ui.you') : t('leaderboard.player')}${room.phase === 'playing' ? ' · ' + (player.ready ? t('ui.finished') : t('ui.thinking')) : ''}</small></span>${room.mode === 'party' ? `<b>${fmt(player.score)}</b>` : ''}${room.hostId === ctx.user()?.id && player.id !== ctx.user()?.id ? btn('social:kick:' + player.id, '×', 'remove-player', `aria-label="${t('ui.remove', {username: esc(player.username)})}"`) : ''}`;
  function roster() {
    if (!room) return '';
    return `<div class="room-players">${room.players.map((player) => `<div class="${playerClass(player)}" data-player="${esc(String(player.id))}" data-avatar="${esc(playerAvatar(player))}">${playerAvatar(player)}<div class="room-player-info">${playerInfo(player)}</div></div>`).join('')}</div>`;
  }
  /** Room polls every 1.5 s. Rebuilding the list each time restarted avatar images and animated frames,
   * so only rows whose content changed are touched, and the avatar only when it really changed. */
  function patchRoster(container) {
    const list = container.querySelector('.room-players'),
      rows = list ? [...list.children] : [];
    const sameOrder =
      list &&
      rows.length === room.players.length &&
      rows.every((row, i) => row.dataset.player === String(room.players[i].id));
    if (!sameOrder) {
      container.innerHTML = roster();
      return;
    }
    room.players.forEach((player, i) => {
      const row = rows[i],
        avatar = playerAvatar(player),
        info = playerInfo(player),
        infoEl = row.querySelector('.room-player-info');
      const classes = playerClass(player);
      if (row.className !== classes) row.className = classes;
      if (row.dataset.avatar !== avatar) {
        row.querySelector('.player-avatar')?.remove();
        row.insertAdjacentHTML('afterbegin', avatar);
        row.dataset.avatar = avatar;
      }
      if (infoEl && infoEl.dataset.html !== info) {
        infoEl.innerHTML = info;
        infoEl.dataset.html = info;
      }
    });
  }
  function patchControls(container) {
    const html = controls();
    if (container.dataset.html === html) return;
    container.innerHTML = html;
    container.dataset.html = html;
  }
  function controls() {
    if (!room) return '';
    const host = room.hostId === ctx.user()?.id;
    if (room.phase === 'lobby')
      return host
        ? btn('social:start', 'Start together', 'btn', room.players.length < 2 ? 'disabled' : '')
        : '<p class="subtle">' + t('ui.waiting.for.the.host.to.start') + '</p>';
    if (room.phase === 'complete')
      return host
        ? btn('social:next-loop', 'Start the next loop')
        : '<p class="subtle">' + t('ui.waiting.for.the.host.to.start.2') + '</p>';
    return host
      ? btn(
          'social:next',
          room.step === room.totalSteps - 1 ? 'Finish this loop' : 'Next shared question',
          'btn',
          room.allReady ? '' : 'disabled',
        )
      : `<p class="subtle">${room.allReady ? t('ui.everyone.is.ready.waiting.for.the') : t('ui.finish.your.answer.then.wait.for')}</p>`;
  }
  function roomsView() {
    return `<section class="community-intro"><span class="mode-label">${t('ui.better.in.a.party')}</span><h1>${t('room.social')}</h1><p>${t('ui.create.a.private.room.share.its')}</p><div class="hero-actions">${btn('duel', 'Play a ranked Duel', 'btn secondary')}</div></section>${error ? `<p class="media-error" role="alert">${esc(localize(error))}</p>` : ''}${room ? `<section class="room-resume panel"><div><span class="mode-label">${t('ui.your.active.room')}</span><h2>${esc(room.code)} · ${room.mode === 'coop' ? t('room.coop') : t('ui.party')}</h2><p class="subtle">${t('ui.players.loop', {n: room.players.length, loop: room.loop})}</p></div><div class="hero-actions">${btn('social:resume', 'Return to room')}${btn('social:leave', 'Leave room', 'btn ghost')}</div></section>` : `<div class="room-create-grid"><article class="room-mode-card"><span class="room-mode-symbol">♧</span><h2>${t('room.party')}</h2><p>${t('ui.identical.questions.individual.answers.and.scores')}</p>${ctx.user() ? btn('social:create:party', 'Create party room') : btn('login', 'Sign in to create a room')}</article><article class="room-mode-card coop"><span class="room-mode-symbol">∞</span><h2>${t('room.coop')}</h2><p>${t('ui.one.team.one.score.five.categories')}</p>${ctx.user() ? btn('social:create:coop', 'Create co-op room') : btn('login', 'Sign in to play co-op')}</article></div><form class="room-join panel" data-social-form="join"><div class="field"><label for="room-code">${t('ui.have.a.room.code')}</label><input id="room-code" name="code" minlength="6" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC234" value="${esc(joinDraft || new URLSearchParams(location.search).get('room') || '')}" required></div><button class="btn secondary" type="submit">${t('room.join')}</button><p class="subtle">${t('ui.rooms.expire.after.24.hours.without')}</p></form>`}`;
  }
  function roomView() {
    if (!room) return roomsView();
    if (room.session && ctx.playable && !ctx.playable(room.session))
      return `<section class="room-heading"><div><span class="mode-label">${t('ui.room', {code: esc(room.code)})}</span><h1>${t('room.old')}</h1><p class="subtle">${t('ui.switched.to.a.new.anime.library')}</p></div>${btn('social:leave', 'Leave room', 'btn')}</section>`;
    if (sharingDrafts()) queueMicrotask(applyDrafts);
    const category = CATEGORIES.find((c) => c.id === room.category),
      g = room.session?.games[room.category];
    return `<div class="room-heading"><div><span class="mode-label">${room.mode === 'coop' ? t('ui.co.op.infinity.8.shared.hints') : t('ui.party.individual.scores')}</span><h1>${t('room.heading')}</h1><div class="room-code-line"><code>${esc(room.code)}</code>${btn('social:copy', 'Copy invite', 'btn ghost small')}<span class="subtle">${t('ui.loop.8.players', {loop: room.loop, n: room.players.length})}</span></div></div>${btn('social:leave', 'Leave room', 'btn ghost small')}</div><div class="room-layout"><aside class="room-team-panel"><h2>${room.mode === 'coop' ? t('ui.your.team') : t('ui.your.party')}</h2><div class="room-roster">${roster()}</div><div class="room-scoreboard">${room.mode === 'coop' ? `<div class="team-total"><span>${t('ui.team.score')}</span><strong>${fmt(room.session ? totalScore(room.session) : 0)}</strong></div><div class="team-hints"><span>${t('ui.shared.hints')}</span><strong>${room.hintsRemaining} / 8</strong></div>` : ''}</div><div class="room-host-controls">${controls()}</div><p class="subtle room-sync"></p></aside><section class="room-stage">${room.phase === 'lobby' ? `<div class="room-lobby"><div class="lobby-orbits"><span>∞</span><i></i><i></i></div><h2>${t('room.gather')}</h2><p>${t('room.share', {code: `<strong>${esc(room.code)}</strong>`})}</p><p class="subtle">${room.mode === 'coop' ? t('ui.anyone.can.answer.for.the.team') : t('ui.everyone.answers.the.same.questions.separately')}</p></div>` : room.phase === 'complete' ? `<div class="room-complete"><span class="mode-label">${t('ui.all.five.categories.complete')}</span><h2>${t('room.finish')}</h2><strong class="room-final-score">${fmt(room.mode === 'coop' ? totalScore(room.session) : Math.max(...room.players.map((p) => p.score)))}</strong><p>${room.mode === 'coop' ? t('ui.team.score') : t('ui.highest.party.score')}${room.mode === 'coop' ? ` · ${t('ui.of.8.hints.used', {hintsremaining: 8 - room.hintsRemaining})}` : ''}</p><div class="room-host-controls">${controls()}</div></div>` : `<div class="room-question-heading"><div><span class="mode-label">${t('ui.shared.question', {n: room.step + 1, totalsteps: room.totalSteps})}</span><h2>${esc(localize(category.name))} · ${room.questionIndex + 1} / ${room.category === 'anidle' ? 1 : 3}</h2></div>${ROOM_LEVEL ? `<span class="difficulty ${String(g.levels[g.index]).toLowerCase()}">${esc(localize(g.levels[g.index]))}</span>` : ''}</div>${room.mode === 'coop' && room.hintsRemaining === 0 ? '<p class="hint-budget-note">' + t('ui.no.team.hints.left.this.loop') + '</p>' : ''}${room.hintVote && !room.ready ? `<p class="hint-vote-note" role="status">${t('room.vote', {votes: `<strong>${room.hintVote.votes} / ${room.hintVote.needed}</strong>`, number: room.hintVote.number})} ${room.hintVote.voted ? t('ui.waiting.for.your.teammates') : t('ui.click.the.same.hint.to.agree')}</p>` : ''}<div class="game-panel room-game-panel">${ctx.views[room.category](g)}${room.ready ? `<div class="result room-result" role="status"><strong>${room.mode === 'coop' ? t('ui.team.answer.recorded') : t('ui.your.answer.is.recorded')}</strong><div class="result-score">${t('share.points', {count: fmt(g.scores[g.index])})}</div>${room.category !== 'character' ? `<p>${t('ui.the.answer')} <strong>${ctx.titleMarkup(ctx.anime(g.questions[g.index]))}</strong></p>` : ''}<p class="subtle">${room.mode === 'coop' ? t('ui.the.host.can.move.your.team') : t('ui.waiting.for.the.other.players.and')}</p></div>` : ''}</div>`}</section></div>`;
  }
  function applyLocal(data) {
    if (!data?.session) return;
    const g = data.session.games[data.category];
    g.activeFrame = local.frame;
    g.musicMode = local.music;
  }
  function renderPreserving(sameStep) {
    const mediaBefore = sameStep
      ? [...ctx.app.querySelectorAll('audio,video')].map((media) => ({
          tag: media.tagName,
          src: media.getAttribute('src'),
          time: media.currentTime,
          paused: media.paused,
          volume: media.volume,
        }))
      : [];
    const fields = sameStep
      ? [...ctx.app.querySelectorAll('form input:not([type=password])')].map((input) => ({
          id: input.id,
          value: input.value,
          focused: document.activeElement === input,
          start: input.selectionStart,
        }))
      : [];
    ctx.render();
    for (const field of fields) {
      const input = document.getElementById(field.id);
      if (input) {
        input.value = field.value;
        if (field.focused) {
          input.focus({preventScroll: true});
          if (input.type === 'text' && field.start !== null) input.setSelectionRange(field.start, field.start);
        }
      }
    }
    for (const before of mediaBefore) {
      const media = ctx.app.querySelector(before.tag.toLowerCase());
      if (!media) continue;
      const restore = () =>
        queueMicrotask(() => {
          if (!media.isConnected || media.getAttribute('src') !== before.src) return;
          media.volume = before.volume;
          if (Number.isFinite(media.duration)) media.currentTime = Math.min(before.time, media.duration);
          if (!before.paused) media.play().catch(() => {});
        });
      if (media.readyState >= 1) restore();
      else media.addEventListener('loadedmetadata', restore, {once: true});
    }
    disableHints();
    applyDrafts();
  }
  function disableHints() {
    if (active() && room.mode === 'coop' && room.hintsRemaining === 0)
      ctx.app.querySelectorAll('[data-action^="hint:"]').forEach((button) => {
        button.disabled = true;
      });
  }
  let pendingRender = false;
  const flushAfterFullscreen = () => {
    if (document.fullscreenElement || document.webkitFullscreenElement || !pendingRender) return;
    pendingRender = false;
    if (ctx.getView() === 'room' && room) renderPreserving(true);
  };
  document.addEventListener('fullscreenchange', flushAfterFullscreen);
  document.addEventListener('webkitfullscreenchange', flushAfterFullscreen);
  function setRoom(data, force = false) {
    if (data && room?.code === data.code && data.revision < room.revision) return;
    const old = room,
      sameStep = old?.code === data?.code && old?.step === data?.step && old?.loop === data?.loop;
    if (!sameStep) local = {frame: 0, music: 'audio'};
    applyLocal(data);
    room = data;
    if (old?.phase !== 'complete' && data?.phase === 'complete' && data.mode === 'party') ctx.checkAchievements();
    if (ctx.getView() === 'room' && data?.category) ctx.select(data.category);
    if (ctx.getView() === 'room') {
      if (!data) {
        ctx.go('rooms');
        return;
      }
      const unchanged =
        !force && sameStep && old?.phase === data.phase && JSON.stringify(old.session) === JSON.stringify(data.session);
      // A teammate's move would replace the video player and drop you out of fullscreen (co-op shares one
      // game). While fullscreen is open on the same question, only update the roster and redraw on exit.
      const fullscreen = ctx.app.contains(document.fullscreenElement || document.webkitFullscreenElement || null);
      if (unchanged || (fullscreen && sameStep)) {
        if (!unchanged) pendingRender = true;
        ctx.app.querySelectorAll('.room-roster').forEach(patchRoster);
        ctx.app.querySelectorAll('.room-host-controls').forEach(patchControls);
        applyDrafts();
      } else {
        pendingRender = false;
        renderPreserving(sameStep);
      }
    } else if (ctx.getView() === 'rooms') ctx.render();
  }
  function startPoll() {
    clearInterval(poll);
    let failures = 0, retryAt = 0;
    poll = setInterval(async () => {
      if (Date.now() < retryAt) return;
      if (globalThis.document?.hidden || globalThis.navigator?.onLine === false || !ctx.user() || !room || !['rooms', 'room'].includes(ctx.getView()) || pollBusy || busy) return;
      pollBusy = true;
      const code = room.code;
      try {
        const data = await ctx.api('/api/rooms/view?code=' + code);
        failures = retryAt = 0;
        if (room?.code === code) {
          setRoom(data.room);
          const note = ctx.app.querySelector('.room-sync');
          if (note) note.textContent = '';
        }
      } catch (cause) {
        if (room?.code !== code) return;
        // Jitter keeps clients from retrying together after an outage.
        failures = Math.min(failures + 1, 5);
        retryAt = Date.now() + Math.min(30000, 1500 * 2 ** failures) * (0.8 + Math.random() * 0.2);
        if (cause.message.includes('Join this room') || cause.message.includes('expired')) {
          room = null;
          ctx.go('rooms');
        }
        error = cause.message;
        const note = ctx.app.querySelector('.room-sync');
        if (note) note.textContent = t('ui.connection.interrupted.retrying.automatically');
      } finally {
        pollBusy = false;
      }
    }, 1500);
  }
  async function refresh() {
    if (!ctx.user()) {
      clear();
      return;
    }
    const results = await Promise.allSettled([ctx.api('/api/rewards'), ctx.api('/api/rooms/current')]);
    if (results[0].status === 'fulfilled') {
      rewards = results[0].value.rewards;
      rewardError = '';
    } else rewardError = results[0].reason.message;
    if (results[1].status === 'fulfilled') {
      room = results[1].value.room;
      startPoll();
    } else error = results[1].reason.message;
  }
  async function mutate(action, extra = {}) {
    if (busy) return;
    busy = true;
    const snapshot = room;
    try {
      const data = await ctx.api('/api/rooms/action', {
        code: snapshot.code,
        revision: snapshot.revision,
        turn: snapshot.turn,
        action,
        ...extra,
      });
      setRoom(data.room, true);
      const game = room?.session?.games[snapshot.category];
      if (action === 'answer' && !snapshot.ready && room?.ready && game?.scores[snapshot.questionIndex] > 0) {
        celebrate(rewards?.slots?.effect);
      }
    } catch (cause) {
      try {
        setRoom((await ctx.api('/api/rooms/view?code=' + snapshot.code)).room);
      } catch {}
      throw cause;
    } finally {
      busy = false;
    }
  }
  async function action(name) {
    if (name === 'rooms') {
      ctx.go('rooms');
      if (ctx.user()) {
        await refresh();
        ctx.render();
      }
      return true;
    }
    if (name === 'rewards') {
      ctx.go('rewards');
      if (ctx.user()) {
        await refresh();
        ctx.render();
      }
      return true;
    }
    if (name.startsWith('social:')) {
      const parts = name.split(':'),
        operation = parts[1];
      if (operation === 'play-daily') {
        ctx.playDaily();
        return true;
      }
      if (!ctx.user()) {
        ctx.login();
        return true;
      }
      if (operation === 'create') {
        const result = await ctx.api('/api/rooms/create', {mode: parts[2]});
        room = result.room;
        error = '';
        ctx.go('room');
        startPoll();
      }
      if (operation === 'resume') {
        applyLocal(room);
        if (room?.category) ctx.select(room.category);
        ctx.go('room');
        startPoll();
      }
      if (operation === 'leave') {
        await mutate('leave');
        ctx.go('rooms');
      }
      if (['start', 'next', 'next-loop'].includes(operation)) await mutate(operation);
      if (operation === 'kick')
        await mutate('kick', {userId: /^[0-9a-f-]{36}$/i.test(parts[2]) ? parts[2] : Number(parts[2])});
      if (operation === 'copy') {
        const invite = location.origin + location.pathname + '?room=' + room.code;
        try {
          await navigator.clipboard.writeText(invite);
          ctx.toast('Invite link copied.');
        } catch {
          ctx.toast(t('ui.room.code', {code: room.code}));
        }
      }
      if (operation === 'buy' || operation === 'equip') {
        const result = await ctx.api('/api/rewards/' + operation, {item: parts[2]});
        rewards = result.rewards;
        ctx.render();
        ctx.toast(operation === 'buy' ? 'Frame unlocked and equipped.' : 'Profile frame equipped.');
      }
      return true;
    }
    if (!active()) return false;
    if (name.startsWith('play:')) {
      ctx.toast('Your room follows the host’s shared question. Leave the room view to play solo.');
      return true;
    }
    if (name.startsWith('hint:')) {
      const n = Number(name.split(':')[1]);
      if (room.category === 'screenshot' && n < 3) local.frame = n;
      if (['opening', 'ending'].includes(room.category)) local.music = 'video';
      await mutate('hint', {number: n});
      const vote = room?.hintVote;
      if (vote && vote.number === n)
        ctx.toast(t('ui.hint.vote.it.opens.when.half', {votes: vote.votes, needed: vote.needed}));
      return true;
    }
    if (name.startsWith('view-frame:')) {
      const n = Number(name.split(':')[1]);
      if (n === 0 || room.session.games.screenshot.hints.includes(n)) {
        local.frame = n;
        applyLocal(room);
        renderPreserving(true);
      }
      return true;
    }
    if (name.startsWith('music-mode:')) {
      const mode = name.split(':')[1];
      if (mode === 'audio' || room.session.games[room.category].hints.length) {
        local.music = mode;
        applyLocal(room);
        renderPreserving(true);
      }
      return true;
    }
    if (name === 'giveup') {
      await mutate('giveup');
      return true;
    }
    if (name === 'skip-anidle') {
      await mutate('skip');
      return true;
    }
    if (name === 'continue' || name === 'next') {
      await mutate(name === 'next' ? 'next-loop' : 'next');
      return true;
    }
    return false;
  }
  async function submit(form) {
    const data = new FormData(form);
    if (form.dataset.socialForm === 'join') {
      joinDraft = String(data.get('code') || '')
        .trim()
        .toUpperCase();
      if (!ctx.user()) {
        ctx.login();
        return;
      }
      const result = await ctx.api('/api/rooms/join', {code: data.get('code')});
      room = result.room;
      if (room.category) ctx.select(room.category);
      applyLocal(room);
      ctx.go('room');
      startPoll();
    }
  }
  async function answer(form) {
    const data = new FormData(form);
    if (room.category === 'character')
      await mutate('answer', {
        entries: Array.from({length: 4}, (_, i) => ({
          characterValue: String(data.get('character-' + i) || ''),
          animeValue: String(data.get('anime-' + i) || ''),
        })),
      });
    else {
      await mutate('answer', {value: String(data.get('answer') || '')});
      if (room?.category === 'anidle' && !room.ready) {
        const input = document.getElementById('answer');
        if (input) {
          input.value = '';
          input.focus();
        }
      }
    }
  }
  function clear() {
    clearInterval(poll);
    room = null;
    rewards = null;
    error = '';
    rewardError = '';
  }
  async function tick() {
    if (!ctx.user() || !rewards || rewards.today === new Date().toISOString().slice(0, 10) || rewardBusy) return;
    rewardBusy = true;
    try {
      rewards = (await ctx.api('/api/rewards')).rewards;
      if (['home', 'rewards'].includes(ctx.getView())) ctx.render();
      else {
        const panel = ctx.app.querySelector('.daily-sidebar');
        if (panel) panel.outerHTML = sidebar();
      }
    } catch {
    } finally {
      rewardBusy = false;
    }
  }
  function boot() {
    if (new URLSearchParams(location.search).has('room')) ctx.go('rooms');
  }
  // Live co-op character fields: send each edited field after a short pause and fill in teammates' fields.
  const DRAFT_FIELD = /^(character|anime)-([0-3])$/,
    localEdits = {},
    draftTimers = {};
  const sharingDrafts = () => active() && room.mode === 'coop' && room.category === 'character' && !room.ready;
  function fieldInput(input) {
    const match = DRAFT_FIELD.exec(input?.id || '');
    if (!match || !sharingDrafts()) return;
    localEdits[input.id] = Date.now();
    clearTimeout(draftTimers[input.id]);
    draftTimers[input.id] = setTimeout(() => {
      if (!sharingDrafts()) return;
      ctx
        .api('/api/rooms/action', {
          code: room.code,
          action: 'draft',
          step: room.step,
          loop: room.loop,
          field: Number(match[2]),
          part: match[1] === 'character' ? 'characterValue' : 'animeValue',
          value: input.value,
        })
        .then((data) => data?.room && setRoom(data.room))
        .catch(() => {});
    }, 350);
  }
  function applyDrafts() {
    if (!sharingDrafts() || !room.drafts) return;
    room.drafts.forEach((entry, i) => {
      for (const [part, id] of [
        ['characterValue', 'character-' + i],
        ['animeValue', 'anime-' + i],
      ]) {
        const input = document.getElementById(id),
          value = entry?.[part] || '';
        // Never overwrite the field you are typing in, or one you changed in the last few seconds.
        if (!input || input === document.activeElement || Date.now() - (localEdits[id] || 0) < 3000) continue;
        if (input.value === value) continue;
        input.value = value;
        input.classList.add('from-teammate');
      }
    });
  }
  return {
    get rewards() {
      return rewards;
    },
    setRewards: (value) => {
      rewards = value;
    },
    get active() {
      return active();
    },
    get session() {
      return room?.session;
    },
    get room() {
      return room;
    },
    view: (name) => (name === 'room' ? roomView() : name === 'rooms' ? roomsView() : rewardsView()),
    isView: (name) => ['rooms', 'room', 'rewards'].includes(name),
    refresh,
    action,
    submit,
    answer,
    dailyPanel,
    sidebar,
    clear,
    boot,
    tick,
    fieldInput,
  };
}
