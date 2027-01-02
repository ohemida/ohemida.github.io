import {GEODLE_GUESSES, CATEGORIES, MORE_CATEGORIES} from '../core.js';
import {t} from '../shared/assets/i18n.js';
import {dayName} from '../shared/assets/home-panels.js';

export function createGameNavigation({mode, visibleCategories, result, icon, extras, fmt, gamePoints, esc, modes, day}) {
  function categoryNav(id){
    const categories=mode==='loop'?[...CATEGORIES,...MORE_CATEGORIES]:visibleCategories(), s=result?.session;
    if(mode==='loop'){
      const position=categories.findIndex(c=>c.id===id);
      const jump=step=>{
        const target=categories[(position+step+categories.length)%categories.length];
        return `<button type="button" class="loop-jump" data-action="play:${target.id}" aria-label="${step<0?t('Previous category'):t('Next category')} · ${t(target.name)}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${step<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7'}"/></svg></button>`;
      };
      return `<nav class="loop-chooser" aria-label="${t('Category loop')}">${jump(-1)}
        <label class="loop-choice"><span class="nav-icon">${icon(id)}</span><span class="loop-current">${t(categories[position].name)}</span>
        <small>${t('Round {n}',{n:extras.has(id)?extras.number():s.number})}</small><svg class="loop-chevron" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
        <select id="loop-picker" aria-label="${t('Choose a loop category')}">${categories.map(c=>`<option value="${c.id}"${c.id===id?' selected':''}>${t(c.name)}</option>`).join('')}</select>
        </label>${jump(1)}</nav>`;
    }
    return `<nav class="geo-category-tabs" aria-label="${t('Categories')}">${categories.map(c=>{
      const g=s.games[c.id];
      const status=g.done?t('{n} points',{n:fmt(gamePoints(g))}):g.scores.length?`${fmt(gamePoints(g))} · ${g.scores.length} / ${c.rounds}`:g.guesses.length?t('Guess {n} / {total}',{n:g.attempt,total:GEODLE_GUESSES}):g.hints?.length?t('In progress'):t('Ready to play');
      return `<button type="button" ${c.id===id?'class="active" aria-current="page"':''} aria-label="${t(c.name)}, ${esc(status)}" data-action="play:${c.id}"><span class="nav-icon">${icon(c.id)}</span><span>${t(c.name)}<small data-points="${g.scores.length?fmt(gamePoints(g)):'–'}">${status}</small></span><span class="nav-check">${g.done?'✓':''}</span></button>`;
    }).join('')}</nav>`;
  }
  function modeTabs(){
    const tabs=[['daily',modes.daily,'Daily'],['infinity',modes.infinity,'Infinity'],['loop',modes.loop,'Loop'],['challenge','Challenges','Challenges'],['archive',modes.archive,'Archive']];
    return `<div class="segmented mode-tabs" role="group" aria-label="${t('Game mode')}">${tabs.map(([key,label,short])=>
      `<button type="button" data-action="mode-${key}" aria-label="${t(label)}" aria-pressed="${key===mode}"${key===mode?' class="selected" aria-current="page"':''}><span class="mode-full">${t(label)}</span><span class="mode-short">${t(short)}</span></button>`).join('')}</div>`;
  }
  function gameToolbar(id){
    const info=mode==='daily'?'<span id="reset"></span>':mode==='archive'?t('Archive')+' · '+dayName(day):mode==='infinity'?t('Round {n} · No time limit',{n:result.session.number}):'';
    return `<div class="toolbar geo-toolbar">${modeTabs()}
      ${info?`<span class="round-label">${info}</span>`:''}</div>
      <div class="dn-cats game-cats">${categoryNav(id)}</div>`;
  }
  return {modeTabs, gameToolbar};
}
