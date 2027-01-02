// Rooms use the same question renderer as the solo modes. Duels: shared/assets/duel-ui.js.
import {avatarMarkup} from './assets/avatar.js';
import {nameMarkup, bannerClass} from './assets/cosmetics.js';
import {locale, t} from './shared/assets/i18n.js';

const points=n=>Number(n).toLocaleString(locale());
const disabled=html=>html.replace('<button ','<button disabled ');
// A code from an invite link, or one typed before signing in.
let typedCode='';
const invited=()=>new URLSearchParams(globalThis.location?.hash.split('?')[1]).get('code')||'';
export const keepCode=code=>{typedCode=code;};
export const inviteLink=code=>location.origin+location.pathname+'#room?code='+code;

const heading=(title,text,actions='')=>`<section class="community-intro geo-community-heading"><h1>${title}</h1>${text?`<p>${text}</p>`:''}
  ${actions?`<div class="geo-actions">${actions}</div>`:''}</section>`;
function rooms(user,{btn,esc}){
  const card=(mode,title,text,create,signIn)=>`<article class="panel"><span class="room-mode-symbol" aria-hidden="true">${mode==='party'?'♧':'∞'}</span><h2>${title}</h2><p>${text}</p>${user?btn('room:'+mode,create):btn('auth-login',signIn)}</article>`;
  return heading(t('Same games, your people'),t('Create a private room and share its code. Up to eight players, everyone needs an account.'),
    btn('duel',t('Play a ranked Duel'),'secondary'))+
    `<div class="geo-social-options">${card('party',t('Party room'),t('Same questions, everyone scores alone. The host moves on once all are done.'),t('Create party room'),t('Sign in to create a room'))}
      ${card('coop',t('Co-op Infinity'),t('One team, one score, five categories. Eight shared hints per loop.'),t('Create co-op room'),t('Sign in to play co-op'))}</div>
    <section class="panel geo-join"><form data-form="join"><label>${t('Have a room code?')}<input name="code" required maxlength="6" minlength="6" pattern="[A-Za-z2-9]{6}" spellcheck="false" autocapitalize="characters" autocomplete="off" placeholder="ABC234" value="${esc(typedCode||invited())}"></label>
      <button class="btn secondary" type="submit">${t('Join room')}</button></form>
      <p class="subtle">${t('Rooms expire after 24 hours without game activity. Join before the host starts.')}</p></section>`;
}
function scoreboard(players,user,{esc},{note,score,remove}){
  return `<ul class="geo-scoreboard">${players.map(p=>`<li class="${p.id===user.id?'is-you':''}${bannerClass(p)}">${avatarMarkup(p.username,p.pictureUrl,esc,p.frame)}
      <div class="player-name-wrap">${nameMarkup(p.username,p,esc)}<small>${[p.id===user.id?t('You'):'',note?.(p)].filter(Boolean).join(' · ')}</small></div>
      ${score?`<strong>${points(p.score)}</strong>`:''}${remove&&p.id!==user.id?`<button type="button" class="geo-kick" data-action="room:kick:${esc(p.id)}" aria-label="${t('Remove {name}',{name:esc(p.username)})}">×</button>`:''}</li>`).join('')}</ul>`;
}
function roomControls(r,host,{btn}){
  const enough=r.players.length>1;
  const [action,label,ready,wait]={
    lobby:['start',t('Start together'),enough,t('Waiting for the host to start.')],
    complete:['next-loop',t('Start the next loop'),enough,t('Waiting for the host to start the next loop.')],
    playing:['next',r.step===r.totalSteps-1?t('Finish this loop'):t('Next shared question'),r.allReady,
      r.allReady?t('Everyone is ready. Waiting for the host.'):t('Finish your answer, then wait for the host.')]
  }[r.phase];
  if(!host)return `<p class="subtle" role="status">${wait}</p>`;
  return ready?btn('room:'+action,label):disabled(btn('room:'+action,label));
}
function roomStage(r,team,{game,esc}){
  const best=Math.max(...r.players.map(p=>p.score)), used=8-r.hintsRemaining;
  if(r.phase==='lobby')return `<div class="panel"><h2>${t('Gather your party')}</h2><p>${t('Share <strong>{code}</strong> with your friends. The host can start when at least two players have joined.',{code:esc(r.code)})}</p>
    <p class="subtle">${team?t('Anyone can answer for the team. A hint opens once half of the team asks for it.'):t('Everyone answers the same questions separately. Answers stay hidden until you submit.')}</p></div>`;
  if(r.phase==='complete')return `<div class="panel"><h2>${t('Another loop, together')}</h2><strong class="geo-room-total">${points(best)}</strong>
    <p>${team?t('Team score · {n} of 8 hints used',{n:used}):t('Highest party score')}</p></div>`;
  const vote=r.hintVote&&!r.ready?`<p role="status">${t('Hint vote: <strong>{votes} / {needed}</strong> want hint {number}.',r.hintVote)} ${r.hintVote.voted?t('Waiting for your teammates.'):t('Choose the same hint to agree.')}</p>`:'';
  const noHints=team&&!r.hintsRemaining;
  return vote+(noHints?`<p>${t('No team hints left this loop. Hints that are already open stay visible.')}</p>`:'')+
    game(r.category,r.session.games[r.category],r.maskedMedia,{note:t('Shared question {n} / {total}',{n:r.step+1,total:r.totalSteps}),hints:true,noHints})+
    (r.ready?`<p class="subtle" role="status">${team?t('Team answer recorded. The host can move your team to the next question.'):t('Your answer is recorded. Waiting for the other players and the host.')}</p>`:'');
}
function roomView(r,user,ui){
  const {btn,esc}=ui, host=user.id===r.hostId, team=r.mode==='coop', playing=r.phase==='playing';
  return `<section class="geo-live"><div class="geo-split geo-room-head"><div><h1>${t('Your room, in sync')}</h1>
      <div class="geo-actions"><code>${esc(r.code)}</code>${btn('room:copy',t('Copy invite'),'ghost small')}<span class="subtle">${team?t('Co-op Infinity'):t('Party room')} · ${t('Loop {n}',{n:r.loop})} · ${t('{n}/8 players',{n:r.players.length})}</span></div></div>
      ${btn('room:leave',t('Leave room'),'ghost small')}</div>
    <div class="geo-room"><aside class="panel"><h2>${team?t('Your team'):t('Your party')}</h2>
      ${scoreboard(r.players,user,ui,{score:!team&&r.phase!=='lobby',remove:host,note:p=>[p.host?t('Host'):'',!playing||team?'':p.ready?t('Finished'):t('Thinking…')].filter(Boolean).join(' · ')})}
      ${team&&r.phase!=='lobby'?`<dl class="geo-team"><div><dt>${t('Team score')}</dt><dd>${points(r.players[0].score)}</dd></div><div><dt>${t('Shared hints')}</dt><dd>${r.hintsRemaining} / 8</dd></div></dl>`:''}
      ${roomControls(r,host,ui)}</aside><div class="geo-room-stage">${roomStage(r,team,ui)}</div></div></section>`;
}
export function roomsView(result,user,ui) {
  return result?.room?roomView(result.room,user,ui):rooms(user,ui);
}
export async function roomRequest(cloud,result,action,value){
  if(!action)return cloud.api('/api/rooms/current');
  if(['coop','party'].includes(action))return cloud.api('/api/rooms/create',{mode:action});
  if(action==='join')return cloud.api('/api/rooms/join',{code:value});
  const {code,revision,turn}=result.room;
  return cloud.api('/api/rooms/action',{action,code,revision,turn,...(action==='kick'?{userId:value}:{value})});
}
