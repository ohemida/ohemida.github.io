import {saveCard} from './story-card.js';
const label = (en,de) => document.documentElement.lang === 'de' ? de : en;
const inbox = [];
let source;
export function connectInbox(cloud, getUser) {
  source={cloud,getUser};
}
let lastOwner;
function checkOwner(){
  const owner=source?.getUser()?.id;
  if(owner!==lastOwner){inbox.length=0;lastOwner=owner;document.querySelector('.loop-inbox')?.close();names=[];mark();if(owner)checkRequests().catch(()=>{})}
  return owner;
}
// The dot on the bell: friend requests this player has not seen yet. Opening the bell or Friends counts as seen.
const root=document.documentElement;
let names=[], checked=0;
const seenKey=()=>'loop-requests-seen:'+root.dataset.loop+':'+lastOwner;
function seenNames(){try{return JSON.parse(localStorage.getItem(seenKey()))||[]}catch{return []}}
function mark(){
  const known=names.length?seenNames():[];
  root.toggleAttribute('data-new-requests',names.some(name=>!known.includes(name)));
  nameBell();
}
function nameBell(){
  const bell=document.querySelector('.dn-bell');if(!bell)return;
  const text=label('Inbox','Postfach')+' · '+label('new friend requests','neue Freundschaftsanfragen');
  if(root.hasAttribute('data-new-requests'))bell.title=text;else if(bell.title===text)bell.title=label('Inbox','Postfach');else return;
  bell.setAttribute('aria-label',bell.title);
}
function markSeen(){
  if(!names.length)return;
  try{localStorage.setItem(seenKey(),JSON.stringify(names))}catch{}
  mark();
}
async function checkRequests(){
  const owner=lastOwner, day=new Date().toISOString().slice(0,10);
  checked=Date.now();
  const data=await (root.dataset.loop==='pokeloop'?source.cloud.api('/api/friends',{day}):source.cloud.api('/api/friends?day='+day));
  if(owner===lastOwner){names=(data.incoming||[]).map(p=>p.username);mark()}
  return names.length;
}
// Back on this tab after five minutes: look again.
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&lastOwner&&Date.now()-checked>300000)checkRequests().catch(()=>{})});
const seen = new WeakSet();
function button(text, fn, cls='') {
  const el=document.createElement('button');
  el.type='button'; el.className='btn small secondary '+cls; el.textContent=text; el.onclick=fn;
  return el;
}
function showInbox() {
  const owner=checkOwner();
  const box=document.createElement('dialog');
  box.className='loop-inbox';box.setAttribute('aria-label',label('Inbox','Postfach'));box.setAttribute('closedby','any');
  const list=document.createElement('ul');
  for(const text of inbox.length ? inbox : [label('No updates this session','Keine neuen Meldungen')]){
    const li=document.createElement('li');li.textContent=text;list.append(li);
  }
  box.append(list,button(label('Friends','Freunde'),()=>{box.close();document.querySelector('[data-action="friends"]')?.click()}),button(label('Close','Schließen'),()=>box.close()));
  if(owner){
    const counter=document.createElement('p');box.prepend(counter);
    counter.textContent=label('Checking requests…','Anfragen werden geladen…');
    checkRequests().then(count=>{
      if(!box.isConnected||source.getUser()?.id!==owner)return;
      counter.textContent=label('Friend requests','Anfragen')+' · '+count;markSeen();
    }).catch(()=>{counter.textContent=label('Requests unavailable','Anfragen nicht verfügbar')});
  }
  box.onclose=()=>box.remove();document.body.append(box);box.showModal();
}
// The category drawer is mobile-only. Keep the player's choice across question redraws.
let categoriesCollapsed = true;
const narrowGame = matchMedia('(max-width: 700px)');

// Keep the actual controls, their event handlers and their focus order together.
function arrangeGameTools() {
  const cats = document.querySelector('.game-cats');
  const heading = document.querySelector('.game-heading');
  if (!cats || !heading) return;
  const row = cats.previousElementSibling;
  if (narrowGame.matches && row?.matches('.loop-toggle')) {
    const actions = heading.querySelector('.game-heading-actions');
    if (!actions) return;
    const tools = document.createElement('div');
    tools.className = 'game-tools';
    row.before(tools);
    tools.append(row, actions);
  } else if (!narrowGame.matches && row?.matches('.game-tools')) {
    heading.append(row.querySelector('.game-heading-actions'));
    row.replaceWith(row.querySelector('.loop-toggle'));
  }
}
narrowGame.addEventListener('change', arrangeGameTools);
function update() {
  checkOwner();nameBell();
  const cats=document.querySelector('.game-cats');
  if(cats&&!cats.parentElement.querySelector('.loop-toggle')){
    const toggle=button('',()=>{
      categoriesCollapsed = !categoriesCollapsed; refresh();
    },'loop-toggle');
    cats.id ||= 'game-categories';
    toggle.setAttribute('aria-controls', cats.id);
    function refresh(){
      const hidden=categoriesCollapsed;
      document.body.classList.toggle('hide-categories', hidden);
      toggle.textContent=label('Categories','Kategorien')+(hidden?' +':' −');
      toggle.setAttribute('aria-expanded',String(!hidden));
    }
    refresh();cats.before(toggle);
    arrangeGameTools();
  }
  const history=document.getElementById('dle-history');
  if(history&&!history.querySelector('.density')){
    const b=button(label('Compact','Kompakt'),()=>{
      b.textContent=history.classList.toggle('compact')?label('Details','Details'):label('Compact','Kompakt');
    },'density');history.prepend(b);
  }
  for(const el of document.querySelectorAll('#toast,.toast,.achievement-toast,.wrapped-banner,.finish-facts,[data-action="friends"] .badge')){
    const text=el.innerText?.trim();if(!text||el.dataset.recorded===text)continue;
    el.dataset.recorded=text;
    const message=el.closest('[data-action="friends"]')?label('Friend requests','Anfragen')+' · '+text:text;
    if(inbox[0]!==message)inbox.unshift(message.slice(0,250));inbox.length=Math.min(30,inbox.length);
  }
  for(const el of document.querySelectorAll('.daily-finish,.result-score,.geo-result .geo-split b')){
    if(seen.has(el))continue;seen.add(el);
    if(el.matches('.daily-finish'))el.append(button(label('Save story card','Karte speichern'),()=>saveCard(el)));
    const target=el.querySelector('h2')||el;
    if(target.childElementCount||matchMedia('(prefers-reduced-motion: reduce)').matches)continue;
    const original=target.textContent,match=original.match(/\d[\d.,\u00a0\u202f]*/);
    if(!match)continue;
    const value=Number(match[0].replace(/\D/g,'')), start=performance.now();
    function frame(now){
      if(!target.isConnected)return;
      const t=Math.min(1,(now-start)/650);
      target.textContent=t===1?original:original.replace(match[0],Math.round(value*(1-(1-t)**3)).toLocaleString());
      if(t<1)requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
}
document.addEventListener('click',e=>{if(e.target.closest?.('[data-inbox]'))showInbox();else if(e.target.closest?.('[data-action="friends"]'))markSeen()});
let pending=false;
new MutationObserver(()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;update()})}}).observe(document.body,{childList:true,subtree:true});
update();
