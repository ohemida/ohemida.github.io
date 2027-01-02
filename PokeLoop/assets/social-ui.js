// The Multiplayer pages: Party and Co-op rooms, and ranked duels.
import {CATEGORIES} from '../core.js';
import {plural} from './format.js';
import {t} from '../shared/assets/i18n.js';
import {createLive, playerRow, resultTable, tickTimer, timer} from './live-ui.js';

const TIMES = [['quick', 'Quick', '30 s'], ['bullet', 'Bullet', '1 min'], ['long', 'Long', '3 min']];
const nameOf = (id) => t(CATEGORIES.find((c) => c.id === id).name);

/**
 * page(): 'rooms' or 'duel' while one of them is open. question(id, game, options): the question panel of the site.
 * answerLine(id, game): the right answer of a graded question.
 */
export function createSocial({api, user, page, render, esc, fmt, btn, question, answerLine, rules, copy, goto, celebrate, notify, read, save}) {
  const rooms = createLive({api, path: '/api/room', active: () => page() === 'rooms', render, every: ({room}) => (room ? 1500 : 0),
    ended: (before, {room}) => { if (before.room && !room) notify('You are no longer in this room.'); }});
  // Waiting for an invitation is not urgent. A running duel or a search is.
  const duels = createLive({api, path: '/api/duel', active: () => page() === 'duel', render, every: ({match, queue}) => (match?.phase === 'complete' ? 0 : match ? 1800 : queue ? 2000 : 10000),
    ended: (before, {match, queue}) => {
      if (before.match?.phase === 'invite' && !match) notify('The Duel invitation was declined or has expired.');
      else if (before.queue && !match && !queue) notify('No opponent found. Try again or invite a friend.');
    }});
  const live = () => (page() === 'duel' ? duels : rooms);
  let time = TIMES.some(([id]) => id === read('duel-time')) ? read('duel-time') : 'quick', code = '';
  const tabs = () => `<nav class="segmented social-tabs" aria-label="${t('Multiplayer')}">${[['rooms', 'Party rooms'], ['duel', 'Duels']].map(([id, label]) =>
    `<button type="button" data-action="${id}"${page() === id ? ' class="selected" aria-current="page"' : ''}>${t(label)}</button>`).join('')}</nav>`;
  const signIn = (title, text) => `<section class="community-intro"><h1>${t(title)}</h1><p>${t(text)}</p><div class="hero-actions">${btn('auth-login', t('Sign in'))}${btn('auth-register', t('Create account'), 'ghost')}</div></section>`;
  const offline = (l) => (l.offline ? `<p class="live-note" role="status">${t('Connection interrupted. Retrying automatically…')}</p>` : '');

  // ---------- rooms ----------
  function lobby() {
    const invited = new URLSearchParams(location.hash.split('?')[1]).get('code') || '';
    const card = (mode, title, text, label) => `<article class="panel social-card"><span class="room-mode-symbol" aria-hidden="true">${mode === 'party' ? '♧' : '∞'}</span><h2>${t(title)}</h2><p>${t(text)}</p>${user() ? btn('room:create:' + mode, t(label)) : btn('auth-login', t('Sign in to play'))}</article>`;
    return `<section class="community-intro"><h1>${t('Same games, your people')}</h1><p>${t('Create a private room and share its code. Up to eight players, everyone needs an account.')}</p>
      <div class="hero-actions">${btn('duel', t('Play a ranked Duel'), 'secondary')}</div></section>
      <div class="social-grid">${card('party', 'Party room', 'Same questions, everyone scores alone. The host moves on once all are done.', 'Create party room')}
        ${card('coop', 'Co-op Infinity', 'One team, one score, five categories. Eight shared hints per loop.', 'Create co-op room')}</div>
      <form class="panel room-join" data-form="room-join"><div class="field"><label for="room-code">${t('Have a room code?')}</label><input id="room-code" name="code" minlength="6" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC234" value="${esc(code || invited)}" required></div>
        <button class="btn secondary" type="submit">${t('Join room')}</button><p class="subtle">${t('Rooms expire after 24 hours without game activity. Join before the host starts.')}</p></form>`;
  }
  function room(r) {
    const host = r.isHost, team = r.mode === 'coop', best = Math.max(...r.players.map((p) => p.score));
    const people = `<ul class="people">${r.players.map((p) => playerRow(p, esc, {cls: p.isSelf ? 'is-you' : '',
      note: [t(p.host ? 'Host' : p.isSelf ? 'You' : 'Player'), r.phase !== 'playing' ? '' : t(p.ready ? 'Finished' : 'Thinking…')].filter(Boolean).join(' · '),
      extra: (team ? '' : `<strong class="person-score">${fmt(p.score)}</strong>`) + (host && !p.isSelf ? `<button type="button" class="person-remove" data-action="room:kick:${p.username}" aria-label="${esc(t('Remove {name}', {name: p.username}))}">×</button>` : '')})).join('')}</ul>`;
    const next = r.phase === 'lobby' ? ['room:start', 'Start together', r.players.length > 1, 'Waiting for the host to start.'] :
      r.phase === 'complete' ? ['room:next-loop', 'Start the next loop', r.players.length > 1, 'Waiting for the host to start the next loop.'] :
      ['room:next', r.step === r.steps - 1 ? 'Finish this loop' : 'Next shared question', r.allReady, r.allReady ? 'Everyone is ready. Waiting for the host.' : 'Finish your answer, then wait for the host.'];
    const control = host ? `<button type="button" class="btn" data-action="${next[0]}"${next[2] ? '' : ' disabled'}>${t(next[1])}</button>` : `<p class="subtle">${t(next[3])}</p>`;
    const stage = r.phase === 'lobby' ? `<div class="room-stage-text"><h2>${t('Gather your party')}</h2><p>${t('Share <strong>{code}</strong> with your friends. The host can start when at least two players have joined.', {code: r.code})}</p>
        <p class="subtle">${t(team ? 'Anyone can answer for the team. A hint opens once half of the team asks for it.' : 'Everyone answers the same questions separately. Answers stay hidden until you submit.')}</p></div>` :
      r.phase === 'complete' ? `<div class="room-stage-text"><h2>${t('Another loop, together')}</h2><strong class="room-total">${fmt(best)}</strong><p>${team ? t('Team score · {n} of 8 hints used', {n: 8 - r.hintsLeft}) : t('Highest party score')}</p></div>` : roomQuestion(r, team);
    return `<section class="room-head"><div><h1>${t(team ? 'Co-op Infinity' : 'Party room')}</h1><p><code>${r.code}</code> ${btn('room:copy', t('Copy invite'), 'ghost small')} <span class="subtle">${t('Loop {loop} · {n}/8 players', {loop: r.loop, n: r.players.length})}</span></p></div>${btn('room:leave', t('Leave room'), 'ghost small')}</section>
      <div class="room-layout" data-live="room:${r.loop}:${r.step}"><aside class="panel room-side"><h2>${t(team ? 'Your team' : 'Your party')}</h2>${people}
        ${team && r.phase !== 'lobby' ? `<dl class="room-team"><div><dt>${t('Team score')}</dt><dd>${fmt(best)}</dd></div><div><dt>${t('Shared hints')}</dt><dd>${r.hintsLeft} / 8</dd></div></dl>` : ''}
        <div class="room-control">${control}</div>${offline(rooms)}</aside><section class="panel room-stage">${stage}</section></div>`;
  }
  function roomQuestion(r, team) {
    const g = r.game, vote = r.vote && !r.ready ? `<p class="live-note" role="status">${t('Hint vote: <strong>{votes} / {needed}</strong> want the next hint.', r.vote)} ${t(r.vote.voted ? 'Waiting for your teammates.' : 'Click the same hint to agree.')}</p>` : '';
    const result = r.ready ? `<div class="result${g.scores[g.index] ? '' : ' wrong'}" role="status"><strong>${t(team ? 'Team answer recorded' : 'Your answer is recorded')}</strong><div class="result-score">${t('{n} points', {n: fmt(g.scores[g.index])})}</div>${answerLine(r.category, g)}
      <p class="subtle">${t(team ? 'The host can move your team to the next question.' : 'Waiting for the other players and the host.')}</p></div>` : '';
    return `<div class="room-question"><h2>${nameOf(r.category)}${g.total > 1 ? ` · ${g.index + 1} / ${g.total}` : ''}</h2><span class="subtle">${t('Shared question {n} / {total}', {n: r.step + 1, total: r.steps})}</span>${rules()}</div>${vote}
      ${question(r.category, g, {result, hints: team && !r.hintsLeft ? t('No team hints left') : true})}`;
  }

  // ---------- duels ----------
  function duelLobby({queue, ratings}) {
    const [id, name, length] = TIMES.find(([key]) => key === (queue || time)), r = ratings[id];
    return `<section class="community-intro"><h1>${t('Ranked Duels')}</h1><p>${t('Two players, five shared questions. The higher score wins, and both ratings in that mode change.')}</p>
      <div class="hero-actions">${btn('duel:board', t('Duel leaderboard'), 'ghost small')}</div></section>
      <section class="duel-mode"><h2>${t('Game mode')}</h2><div class="segmented" role="group" aria-label="${t('Game mode')}">${TIMES.map(([key, label, limit]) => `<button type="button" data-action="duel:time:${key}" aria-pressed="${key === id}"${key === id ? ' class="selected"' : ''}${queue ? ' disabled' : ''}>${t(label)} <small>${limit}</small></button>`).join('')}</div>
        <p class="duel-rating" aria-live="polite"><span>${t('Your {name} Elo', {name: t(name)})}</span><strong>${fmt(r.rating)}</strong><small>${r.played ? plural(r.played, '{n} game · {wins} W · {draws} D · {losses} L', '{n} games · {wins} W · {draws} D · {losses} L', {wins: fmt(r.wins), draws: fmt(r.draws), losses: fmt(r.played - r.wins - r.draws)}) : t('No ranked games in this mode yet')} · ${t('{time} per question', {time: length})}</small></p></section>
      <div class="social-grid"><form class="panel social-card" data-form="duel-invite"><h2>${t('Challenge a friend')}</h2><div class="field"><label for="duel-friend">${t('Friend’s PokeLoop username')}</label><input id="duel-friend" name="username" required minlength="3" maxlength="24" autocomplete="off" spellcheck="false"></div><button class="btn" type="submit"${queue ? ' disabled' : ''}>${t('Send invitation')}</button></form>
        <article class="panel social-card"><h2>${t('Quick match')}</h2>${queue ? `<p role="status">${t('Waiting for another player…')} <span class="subtle">(${t(name)} · ${t('{time} per question', {time: length})})</span></p>${btn('duel:leave-queue', t('Leave queue'), 'secondary')}` : `<p>${t('Play the next person who looks for a {name} duel.', {name: t(name)})}</p>${btn('duel:quick', t('Find a match'))}`}</article></div>${offline(duels)}`;
  }
  function duel(m) {
    const other = m.players.find((p) => !p.isSelf), [, name, length] = TIMES.find(([key]) => key === m.time);
    if (m.phase === 'invite') return `<section class="community-intro"><h1>${t(m.invited ? 'Duel invitation' : 'Invitation sent')}</h1><p>${t(m.invited ? '{name} challenged you to a ranked Duel.' : 'Waiting for {name} to accept.', {name: esc(other.username)})}</p><p class="subtle">${t(name)} · ${t('{time} per question', {time: length})}</p>
      <div class="hero-actions">${m.invited ? btn('duel:accept', t('Accept Duel')) : ''}${btn('duel:cancel', t(m.invited ? 'Decline' : 'Cancel invitation'), 'secondary')}</div></section>${offline(duels)}`;
    const people = `<ul class="people duel-people">${m.players.map((p) => {
      const change = p.rating;
      return playerRow(p, esc, {cls: p.isSelf ? 'is-you' : '', moving: m.phase === 'complete', note: [p.isSelf ? t('You') : '', change ? t('Rating {n} ({change})', {n: fmt(change.rating), change: (change.delta > 0 ? '+' : '') + change.delta}) : ''].filter(Boolean).join(' · '), extra: `<strong class="person-score">${fmt(p.score)}</strong>`});
    }).join('')}</ul>`;
    if (m.phase === 'complete') return `<section class="community-intro"><h1>${m.draw ? t('Draw') : other.isWinner ? t('{name} won the Duel', {name: esc(other.username)}) : t('You won the Duel')}</h1>
      <div class="hero-actions">${btn('duel:close', t('Back to Duels'))}${btn('duel:board', t('Duel leaderboard'), 'ghost')}</div></section>${people}
      ${resultTable({people: m.players.map((p) => (p.isSelf ? t('You') : esc(p.username))), rows: m.review.map((r) => ({...r, name: nameOf(r.category)})), esc, fmt})}`;
    const g = m.game, waiting = g.done ? `<div class="result${g.scores[0] ? '' : ' wrong'}" role="status"><strong>${t('Answer recorded')}</strong><div class="result-score">${t('{n} points', {n: fmt(g.scores[0])})}</div><p>${t('Waiting for the next question.')}</p></div>` : '';
    return `<div class="game-heading live-heading"><div><h1>${nameOf(m.category)}</h1><p class="subtle round-meta">${t('Question {n} / {total}', {n: m.question + 1, total: 5})}</p></div>${rules()}${timer(duels.seconds(m.deadline))}</div>${people}
      <div class="game-layout" data-live="duel:${m.id}:${m.question}"><section class="game-panel" data-category="${m.category}" aria-label="${t('Duel question')}">${question(m.category, g, {result: waiting, hints: true})}</section></div>${offline(duels)}`;
  }

  const playing = () => user() && (page() === 'duel' ? duels.state?.match?.phase === 'playing' && !duels.state.match.game.done : rooms.state?.room?.phase === 'playing' && !rooms.state.room.ready);
  async function move(action, value) {
    const before = live().state;
    if (page() === 'duel') await duels.send({action, value, id: before.match?.id, question: before.match?.question, step: before.match?.game?.step, time});
    else await rooms.send({action, value, loop: before.room.loop, question: before.room.step, step: before.room.game?.step});
    const g = live().state.match?.game || live().state.room?.game;
    if (action === 'answer' && g?.scores[g.index] > 0) celebrate();
  }
  return {
    tick() {
      if (!user() || !page()) return;
      const m = page() === 'duel' && duels.state?.match;
      if (m?.phase === 'playing') tickTimer(duels.seconds(m.deadline));
      live().poll();
    },
    load: () => user() && live().load(),
    clear() { rooms.clear(); duels.clear(); },
    view() {
      if (!user()) return tabs() + (page() === 'duel' ? signIn('Ranked Duels', 'Sign in to challenge a friend or find a match.') : lobby());
      const {state} = live();
      if (!state) return `<p class="dn-lbl">${t('Loading…')}</p>`;
      if (page() === 'rooms') return state.room ? room(state.room) : tabs() + lobby();
      return state.match?.phase === 'playing' ? duel(state.match) : tabs() + (state.match ? duel(state.match) : duelLobby(state));
    },
    /** The category on screen, for the rules. */
    category: () => (user() && (page() === 'duel' ? duels.state?.match?.category : page() === 'rooms' && rooms.state?.room?.category)) || '',
    playing, move,
    async action(name) {
      const [area, op, id] = name.split(':');
      if (area === 'duel') {
        if (op === 'board') return goto('leaderboard?type=duel&time=' + (duels.state?.match?.time || time));
        if (op !== 'time') return move(op);
        save('duel-time', time = id);
        return render();
      }
      if (op === 'copy') return copy(`${location.origin}${location.pathname}#rooms?code=${rooms.state.room.code}`);
      if (op === 'create') {
        await rooms.send({action: 'create', mode: id});
        return scrollTo(0, 0);
      }
      if (op === 'kick') return rooms.send({action: 'kick', username: id});
      if (op === 'leave' && rooms.state.room.phase === 'playing' && !confirm(t('Leave this room? You cannot come back during the round.'))) return;
      return move(op);
    },
    async submit(form) {
      const data = Object.fromEntries(new FormData(form));
      if (form.dataset.form === 'duel-invite') return duels.send({action: 'invite', username: data.username, time});
      code = data.code.trim().toUpperCase();
      if (!user()) return goto('account');
      await rooms.send({action: 'join', code});
      code = '';
      scrollTo(0, 0);
    },
  };
}
