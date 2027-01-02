import {normalize} from './core.js';
import {locale} from './shared/assets/i18n.js';

export function answerSearch(entries){
  const list=entries.map(e=>({name:e.name,terms:[e.name,...e.aliases].map(normalize)})).sort((a,b)=>a.name.localeCompare(b.name,locale()));
  return value=>{
    const query=normalize(value);
    if(!query)return [];
    const buckets=[[],[],[],[]];
    for(const {name,terms} of list){
      if(terms[0]===query)return [];
      if(terms.includes(query))buckets[0].push(name);
      else if(terms[0].startsWith(query))buckets[1].push(name);
      else if(terms.some(t=>t.startsWith(query)))buckets[2].push(name);
      else if(query.length>1&&terms.some(t=>t.includes(query)))buckets[3].push(name);
    }
    return buckets.flat().slice(0,4);
  };
}

/** Dropdown for every input with data-suggest. `search` maps that name to an answerSearch(). */
export function bindSuggestions(root,search){
  const menuOf=input=>root.querySelector('#'+input.getAttribute('aria-controls'));
  function close(input){
    input.removeAttribute('aria-activedescendant');
    input.setAttribute('aria-expanded','false');
    const menu=menuOf(input);
    if(menu){menu.hidden=true;menu.replaceChildren();}
  }
  function choose(option){
    const input=root.querySelector(`[aria-controls="${option.parentElement.id}"]`);
    input.value=option.textContent;
    close(input);
    input.focus({preventScroll:true});
  }
  root.addEventListener('input',({target})=>{
    if(!target.dataset.suggest)return;
    close(target);
    const matches=search[target.dataset.suggest](target.value),menu=menuOf(target);
    if(!matches.length)return;
    menu.append(...matches.map((name,i)=>{
      const option=document.createElement('button');
      option.type='button';option.tabIndex=-1;option.id=target.id+'-option-'+i;
      option.setAttribute('role','option');option.setAttribute('aria-selected','false');
      option.textContent=name;
      return option;
    }));
    menu.hidden=false;
    target.setAttribute('aria-expanded','true');
  });
  root.addEventListener('keydown',e=>{
    if(!e.target.dataset?.suggest||e.isComposing||menuOf(e.target).hidden)return;
    const options=[...menuOf(e.target).children],current=options.findIndex(o=>o.id===e.target.getAttribute('aria-activedescendant'));
    if(e.key==='Escape')close(e.target);
    else if(e.key==='Enter'&&current>=0)choose(options[current]);
    else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      const i=e.key==='ArrowDown'?(current+1)%options.length:current<=0?options.length-1:current-1;
      options.forEach((o,j)=>o.setAttribute('aria-selected',String(j===i)));
      e.target.setAttribute('aria-activedescendant',options[i].id);
    }else return;
    e.preventDefault();
  });
  root.addEventListener('focusout',({target})=>{if(target.dataset?.suggest&&target.isConnected)close(target);});
  root.addEventListener('pointerdown',e=>{if(e.target.closest('.suggestions'))e.preventDefault();});
  root.addEventListener('click',e=>{
    const option=e.target.closest('.suggestions [role=option]');
    if(option)choose(option);
  });
}
