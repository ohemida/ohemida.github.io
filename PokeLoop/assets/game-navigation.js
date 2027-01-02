import {CATEGORIES, LOOP_CATEGORIES, categoriesOf, MORE_CATEGORIES, GUESSES, packById, gamePoints} from '../core.js';
import {dayName} from '../shared/assets/home-panels.js';
import {t} from '../shared/assets/i18n.js';
import {fmt} from '../assets/format.js';

export function createGameNavigation({mode, icon, extras, session, modes, day, pack}) {
  function categoryNav(id){
    if(mode==='loop'){
      const all=[...CATEGORIES,...LOOP_CATEGORIES,...MORE_CATEGORIES],at=all.findIndex(c=>c.id===id);
      const jump=step=>{
        const to=all[(at+step+all.length)%all.length];
        return `<button type="button" class="loop-jump" data-action="play:${to.id}" aria-label="${t(step<0?'Previous category':'Next category')} · ${t(to.name)}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${step<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7'}"/></svg></button>`;
      };
      return `<nav class="loop-chooser" aria-label="${t('Category loop')}">${jump(-1)}<label class="loop-choice"><span class="nav-icon">${icon(id)}</span><span class="loop-current">${t(all[at].name)}</span>
        <small>${t('Round {n}',{n:fmt(extras.has(id)?extras.number():session.number)})}</small><svg class="loop-chevron" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg><select id="loop-picker" aria-label="${t('Choose a loop category')}">${all.map(c=>`<option value="${c.id}"${c.id===id?' selected':''}>${t(c.name)}</option>`).join('')}</select></label>${jump(1)}</nav>`;
    }
    return `<nav class="category-tabs" aria-label="${t('Categories')}">${categoriesOf(session).map(c=>{
      const g=session.games[c.id];
      const status=g.done?t('{n} points',{n:fmt(gamePoints(g))}):g.scores.length?`${fmt(gamePoints(g))} · ${g.scores.length} / ${g.total}`:g.guesses.length?t('Guess {n} / {total}',{n:g.attempt,total:GUESSES}):t('Ready to play');
      return `<button type="button" ${c.id===id?'class="active" aria-current="page"':''} aria-label="${t(c.name)}, ${status}" data-action="play:${c.id}"><span class="nav-icon">${icon(c.id)}</span><span>${t(c.name)}<small data-points="${g.scores.length?fmt(gamePoints(g)):'–'}">${status}</small></span><span class="nav-check">${g.done?'✓':''}</span></button>`;
    }).join('')}</nav>`;
  }
  function modeTabs(){
    const short={daily:'Daily',infinity:'Infinity',loop:'Loop',challenges:'Challenges',archive:'Archive'},now=['pack','hardcore'].includes(mode)?'challenges':mode;
    return `<div class="segmented mode-tabs" role="group" aria-label="${t('Game mode')}">${Object.keys(short).map(key=>
      `<button type="button" data-action="mode-${key}" aria-label="${t(modes[key])}" aria-pressed="${key===now}"${key===now?' class="selected" aria-current="page"':''}><span class="mode-full">${t(modes[key])}</span><span class="mode-short">${t(short[key])}</span></button>`).join('')}</div>`;
  }
  function toolbar(id){
    const info=mode==='daily'?'<span id="reset"></span>':mode==='archive'?t('Archive')+' · '+dayName(day):mode==='infinity'?t('Round {n} · No time limit',{n:fmt(session.number)}):mode==='pack'?t(packById(pack).name)+' · '+t(packById(pack).region):'';
    return `<div class="toolbar poke-toolbar">${modeTabs()}
      ${info?`<span class="round-label">${info}</span>`:''}</div>
      <div class="dn-cats game-cats">${categoryNav(id)}</div>`;
  }
  return {modeTabs, toolbar};
}
