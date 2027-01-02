import {GEODLE_GUESSES, currencyLabel, hintNames, HINT_COST, roundScore} from '../core.js';
import {language, t} from '../shared/assets/i18n.js';
import {hintButtons} from '../shared/assets/extra-ui.js';

export function createDleView({esc, countries, fmt, arrows, btn}) {
  function feedback(g){
    const chip=(name,match,extra='')=>`<span class="chip ${match?'hit':''}">${match?'✓ ':''}${esc(name)}${extra}</span>`;
    const arrow=x=>x>0?' ↑':x<0?' ↓':'';
    if(!g.guesses.length)return g.done?'':`<p class="geo-empty">${t('Start with any country you know. Each guess shows the distance and direction to the answer.')}</p>`;
    return `<p class="geo-key"><span class="chip hit">${t('✓ Match')}</span><span class="chip">${t('No match')}</span><span>${t('↑ target is larger')}</span><span>${t('↓ target is smaller')}</span></p><div class="geo-history">${[...g.guesses].reverse().map(({id,feedback:f},i)=>{
      const a=countries.get(id);
      return `<article${i===0?' id="latest-guess"':''}><div class="geo-split"><strong>#${g.guesses.length-i} · ${esc(a.title)}</strong><b>${fmt(f.km)} km · ${arrows[f.direction]} ${t(f.direction)} · ${f.proximity}%</b></div>
        <div class="geo-actions">${chip(a.continent,f.continent)}${chip(t('Pop. {n}',{n:fmt(a.stats.population)}),!f.population,arrow(f.population))}${chip(fmt(a.stats.areaKm2)+' km²',!f.area,arrow(f.area))}${chip(a.stats.currency,f.currency)}</div></article>`;
    }).join('')}</div>`;
  }
  function guessTrack(g){
    const at={at:g.attempt,total:GEODLE_GUESSES};
    const caption=g.done?t(g.guesses.length===1?'Finished after {n} guess':'Finished after {n} guesses',{n:g.guesses.length}):g.attempt<=3?t('Guess {at} of {total} · the first three guesses are free',at):t('Guess {at} of {total} · each guess costs 1,250 points',at);
    return `<div class="geo-track"><ol aria-label="${t('Guesses')}">${Array.from({length:GEODLE_GUESSES},(_,i)=>{
        const f=g.guesses[i]?.feedback;
        const state=f?f.km?'is-used':'is-hit':i+1===g.attempt&&!g.done?'is-current':'';
        return `<li class="${state}${i<3?' is-free':''}" aria-label="${f?t('Guess {n}: {percent}% close',{n:i+1,percent:f.proximity}):t('Guess {n}',{n:i+1})}"></li>`;
      }).join('')}</ol><p>${caption}</p></div>`;
  }
  function countryClues(facts) {
    const rows=[
      [t('Region'),t(facts.region)],[t('Currency'),currencyLabel(facts.currency,facts.revealed,language())],
      [t('Population'),fmt(facts.population)],[t('Area'),fmt(facts.areaKm2)+' km²']
    ];
    return `<dl class="geo-clues">${rows.map(([label,value])=>
      `<div><dt class="dn-lbl">${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
  }
  function answerBox(list,{extra='',note='',button=''}={}){
    const cities=list==='cities',label=cities?t('Which capital is it?'):t('Which country is it?');
    return `<form class="answer-form" data-form="answer"><div class="form-line">
        <div class="field"><label for="geo-guess">${label}</label><input name="value" id="geo-guess" role="combobox" aria-controls="geo-suggestions" aria-expanded="false" aria-autocomplete="list" autocorrect="off" spellcheck="false" data-answers="${list}" required maxlength="180" autocomplete="off" placeholder="${cities?t('Type a capital city…'):t('Type a country…')}"${extra}>
          <ul role="listbox" id="geo-suggestions" aria-label="${t('Suggestions')}" hidden></ul></div>
        <button class="btn" type="submit">${button||t('Check answer')}</button></div>
      <div class="form-actions"><span class="geo-available">${note}</span>${btn('giveup',t('Give up'),'ghost small')}</div></form>`;
  }
  function questionHints(id,g,noneLeft=false){
    const names=hintNames(id);
    if(!names.length)return '';
    const shown=g.hints||[], worth=roundScore(id,{correct:true});
    return hintButtons({hintNames:noneLeft?names.slice(0,shown.length):names,hints:shown,worth,hintCost:HINT_COST},esc,fmt,'hint');
  }
  // What the question still pays. It stands beside "Give up".
  const available=(id,g)=>id==='geodle'?t('{n} points available',{n:fmt(roundScore(id,{correct:true,attempt:g.attempt}))}):hintNames(id).length?t('{n} points available',{n:fmt(roundScore(id,{correct:true,hints:g.hints||[]}))}):'';
  return {feedback, guessTrack, countryClues, answerBox, questionHints, available};
}
