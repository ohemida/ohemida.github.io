import {normalize} from '../core.js';
import {locale} from '../shared/assets/i18n.js';

export function answerSearch(entries){
  const item=(name,aliases=[])=>({name,terms:[name,...aliases].map(normalize)});
  const byName=(a,b)=>a.name.localeCompare(b.name,locale());
  const countries=entries.map(e=>item(e.title,e.aliases)).sort(byName);
  const names=new Map(entries.flatMap(e=>e.cities||e.capitals.map(name=>({name}))).map(city=>[city.name,city.aliases]));
  const cities=[...names].map(([name,aliases])=>item(name,aliases)).sort(byName);
  return (type,value)=>{
    const query=normalize(value);
    if(!query)return [];
    const buckets=[[],[],[],[]];
    for(const {name,terms} of type==='cities'?cities:countries){
      if(terms[0]===query)return [];
      if(terms.includes(query))buckets[0].push(name);
      else if(terms[0].startsWith(query))buckets[1].push(name);
      else if(terms.some(t=>t.startsWith(query)))buckets[2].push(name);
      else if(query.length>1&&terms.some(t=>t.includes(query)))buckets[3].push(name);
    }
    return buckets.flat().slice(0,4);
  };
}

/** `entries`: returns the countries in the language of the page. */
export function bindSuggestions(root,entries){
  let known,search;
  const find=(type,value)=>{
    if(known!==entries())search=answerSearch(known=entries());
    return search(type,value);
  };
  const field=()=>root.querySelector('#geo-guess');
  const list=()=>root.querySelector('#geo-suggestions');
  function close(input){
    input.removeAttribute('aria-activedescendant');
    input.setAttribute('aria-expanded','false');
    list().hidden=true;
    list().replaceChildren();
  }
  function choose(option){
    const input=field();
    input.value=option.textContent;
    close(input);
    input.focus({preventScroll:true});
  }
  root.addEventListener('input',({target})=>{
    if(target.id!=='geo-guess')return;
    close(target);
    const matches=find(target.dataset.answers,target.value);
    if(!matches.length)return;
    const menu=list();
    matches.forEach((name,i)=>{
      const option=document.createElement('li');
      option.id='geo-option-'+i;
      option.setAttribute('role','option');
      option.setAttribute('aria-selected','false');
      option.textContent=name;
      menu.append(option);
    });
    menu.hidden=false;
    target.setAttribute('aria-expanded','true');
    menu.scrollIntoView({block:'nearest'});
  });
  root.addEventListener('keydown',e=>{
    if(e.target.id!=='geo-guess'||e.isComposing||list().hidden)return;
    const options=[...list().children];
    const current=options.findIndex(o=>o.id===e.target.getAttribute('aria-activedescendant'));
    if(e.key==='Escape')close(e.target);
    else if(e.key==='Enter'&&current>=0)choose(options[current]);
    else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      const i=e.key==='ArrowDown'?(current+1)%options.length:current<=0?options.length-1:current-1;
      options.forEach((o,j)=>o.setAttribute('aria-selected',String(j===i)));
      e.target.setAttribute('aria-activedescendant',options[i].id);
    }else return;
    e.preventDefault();
  });
  root.addEventListener('focusout',({target})=>{
    if(target.id==='geo-guess'&&target===field())close(target);
  });
  // The field keeps the focus: closing the list on press would move the buttons away before the click.
  root.addEventListener('pointerdown',e=>{
    if(e.target.closest('#geo-suggestions li, .geo-game form button'))e.preventDefault();
  });
  root.addEventListener('click',e=>{
    const option=e.target.closest('#geo-suggestions li');
    if(option)choose(option);
  });
}
