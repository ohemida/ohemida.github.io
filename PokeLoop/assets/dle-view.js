import {MILESTONES, GUESSES} from '../core.js';
import {t} from '../shared/assets/i18n.js';
import {fmt, plural} from '../assets/format.js';

export function createDleView({esc, numeric, unit, pill, columns, cell, typeChips, worth, field, btn}) {
  function dexleTrack(g){
    const next=Object.keys(MILESTONES).map(Number).find(n=>n>g.attempt),left=next-g.attempt;
    const at={at:g.attempt,total:GUESSES};
    const caption=g.done?plural(g.guesses.length,'Finished after {n} guess','Finished after {n} guesses'):g.attempt<=3?t('Guess {at} of {total} · the first three guesses are free',at):next?plural(left,'Guess {at} of {total} · next clue in {n} guess','Guess {at} of {total} · next clue in {n} guesses',at):t('Guess {at} of {total} · every clue is unlocked',at);
    return `<div class="dexle-track"><ol aria-hidden="true">${Array.from({length:GUESSES},(_,i)=>{
      const n=i+1;
      return `<li class="${[n<g.attempt?'is-used':n===g.attempt&&!g.done?'is-current':'',n<=3?'is-free':'',MILESTONES[n]?'is-milestone':''].join(' ').trim()}">${MILESTONES[n]?`<span>${t(MILESTONES[n])}</span>`:''}</li>`;
    }).join('')}</ol><p>${caption}</p></div>`;
  }
  function dexleClues(g){
    const p=g.prompt;
    if(!p.evolution||g.done)return '';
    const wait=n=>plural(n-g.attempt,'Unlocks in {n} guess','Unlocks in {n} guesses');
    return `<section class="dexle-clue-panel" aria-label="${t('Dexle clues')}"><h2>${t('Clues')}</h2><div class="clue-panel-content">
      <div class="clue-panel-text"><h3>${t('Evolution')}</h3><p>${esc(p.evolution)}</p><h3>${t('Name')}</h3><p class="${p.name?'':'locked'}">${p.name?esc(p.name):wait(15)}</p></div></div></section>`;
  }
  function dexleKnown(g){
    const range=key=>{
      const values=want=>g.guesses.filter(x=>Math.sign(x.feedback[key])===want).map(x=>x[numeric[key]]);
      const [exact]=values(0),low=values(1),high=values(-1),u=unit[key]||'';
      if(exact!==undefined)return pill(fmt(exact)+u,'hit');
      const from=low.length?Math.max(...low):null,to=high.length?Math.min(...high):null;
      return from===null&&to===null?pill('?','unknown'):pill(`<span class="nobr">${from===null?'&lt; '+fmt(to):to===null?'&gt; '+fmt(from):fmt(from)+'–'+fmt(to)}${u}</span>`,'near');
    };
    const hits=[...new Set(g.guesses.flatMap(x=>x.types.filter((_,i)=>x.feedback.types[i])))];
    return `<tbody class="dexle-known-row"><tr><th scope="row"><span class="known-label">${t('Known so far')}</span></th>${Object.keys(columns).map(key=>cell(key,key==='types'?typeChips(hits.map(type=>[type,'hit'])):range(key))).join('')}</tr></tbody>`;
  }
  function dexle(g){
    const p=g.prompt;
    const points=`<span class="subtle">${t('{n} points available',{n:fmt(worth('dexle',g,{attempt:g.attempt}))})}</span>`;
    const form=g.done?'':`<form class="answer-form dexle-form" data-form="answer"><div class="form-line">${field('answer',t('Which Pokémon is it?'))}<button type="submit" class="btn">${t('Guess')}</button></div>
      <div class="form-actions">${points}<div>${p.skipTo?btn('skip',`${t(g.attempt<8?'Skip to first clue':'Skip to last clue')} <small>${t('guess {n}',{n:p.skipTo})}</small>`,'secondary small'):''}${btn('giveup',t('Give up'),'ghost small')}</div></div></form>`;
    const top=dexleTrack(g)+dexleClues(g)+form;
    if(!g.guesses.length)return top+(g.done?'':`<p class="dexle-empty">${t('Start with any Pokémon you know. Each guess shows how close it is to the answer.')}</p>`);
    const row=x=>`<tr class="dexle-row ${x.solved?'is-correct':''}"><th scope="row"><span class="guess-no">#${x.attempt}</span> ${esc(x.name)}</th>${Object.keys(columns).map(key=>{
      if(key==='types')return cell(key,typeChips(x.types.map((type,i)=>[type,x.feedback.types[i]?'hit':'miss'])));
      const f=x.feedback[key];
      return cell(key,pill(`<span class="nobr">${fmt(x[numeric[key]])}${unit[key]||''}</span>`,f?'miss':'hit',f>0?'▲':f<0?'▼':''));
    }).join('')}</tr>`;
    return top+`<div class="dexle-table-head"><div class="dexle-legend" aria-label="${t('Colour key')}"><span><i class="is-hit"></i>${t('Match')}</span><span><i class="is-near"></i>${t('Narrowed down')}</span><span><i class="is-miss"></i>${t('No match')}</span><span>${t('▲ higher&nbsp;&nbsp;▼ lower')}</span></div></div>
      <div class="dexle-table-wrap"><table class="dexle-table" role="table"><caption class="sr-only">${t('Your guesses compared with the answer')}</caption><thead><tr><th scope="col">Pokémon</th>${Object.values(columns).map(c=>`<th scope="col">${t(c)}</th>`).join('')}</tr></thead>${dexleKnown(g)}<tbody>${[...g.guesses].reverse().map(row).join('')}</tbody></table></div>`;
  }
  return {dexle};
}
