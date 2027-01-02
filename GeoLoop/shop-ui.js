import {FRAMES,avatarMarkup} from './assets/avatar.js';
import {COSMETIC_TYPES,COSMETIC_ITEMS,DAILY_MILESTONES,STREAK_FREEZE,THEMES,nameMarkup,bannerClass,effectArt,loadEffect,celebrate} from './assets/cosmetics.js';

import {locale,t} from './shared/assets/i18n.js';

const catalogue=[...FRAMES,...COSMETIC_ITEMS];
const items=new Map(catalogue.map(item=>[item.id,item]));
const tabs=[
  ['frames','Frames',['frame']],
  ['names','Names & titles',['name','title']],
  ['banners','Banners & effects',['banner','effect']]
];
const fmt=value=>value.toLocaleString(locale());
const initial=id=>id==='classic'||id==='title-rookie';
const button=(action,label,cls='btn small',extra='')=>
  `<button type="button" class="${cls}" data-action="${action}" ${extra}>${label}</button>`;

function lookOf(person){
  return {
    frame:person?.frame||'classic',
    title:(person?.slots ? person.slots.title : person?.title)||'title-rookie',
    nameStyle:(person?.slots ? person.slots.name : person?.nameStyle),
    banner:(person?.slots ? person.slots.banner : person?.banner),
    effect:person?.slots?.effect
  };
}
const avatar=(person,frame,esc,size='')=>avatarMarkup(person?.username||'GL',person?.pictureUrl,esc,frame,
  {variant:'appearance-avatar '+size});

export function shopProfile(person,esc){
  const look=lookOf(person);
  // Only the player's own profile carries slots; everyone else appears in a list, where frames stand still.
  return `<span class="geo-shop-profile${bannerClass(look)}">${avatar(person,look.frame,esc,person.slots?'geo-own':'geo-small in-list')}
    <span class="player-name-wrap">${nameMarkup(person.username,look,esc)}</span></span>`;
}
const playEffect=id=>loadEffect(id).then(()=>celebrate(id));
export function shopCelebrate(person){
  const id=person?.slots?.effect;
  if(items.get(id)?.type==='effect')playEffect(id);
}

/** `streak`: the account's Daily streak with its freezes. `streakPanel`: this week, as on the home page. */
export function createShop({cloud,user,render,refreshHeader,notify,esc,active,streak,refreshStreak,guestShards,streakPanel}){
  let tab='frames', ownedOnly=false, preview, confirmId, wallet, prices={}, request=0, waiting='';
  // Keep try-ons separate from the saved profile and from each other.
  const slot = item => item.type==='name'?'nameStyle':item.type;
  let tryOns={};
  function reset(){
    tryOns={};
    tryOns={};
    ++request;
    tab='frames';
    ownedOnly=false;
    preview=confirmId=wallet=undefined;
    prices={};
  }
  function update(data){
    if(data.prices)prices=data.prices;
    if(!data.rewards || !user())return;
    wallet=data.rewards;
    Object.assign(user(),{frame:wallet.equipped,slots:wallet.slots});
  }
  async function load(){
    const current=++request;
    const data=await cloud.api(user()?'/api/rewards':'/api/cosmetic-prices');
    if(current!==request)return;
    update(data);
    preview=items.get(user()?.frame)||items.get('classic');
    confirmId=undefined;
    waiting=' is-waiting';
  }
  const price=item=>prices[item.id]??item.price;
  const owns=item=>initial(item.id)||wallet?.owned.includes(item.id);
  const equipped=item=>lookOf(user())[slot(item)]===item.id;
  function control(item){
    if(!wallet)return '';
    const {id}=item;
    if(equipped(item))return initial(id)?`<span class="equipped-label">${t('✓ Equipped')}</span>`:
      button('shop:remove:'+id,t('Remove'),'btn ghost small');
    if(owns(item))return button('shop:equip:'+id,t('Equip'),'btn secondary small');
    const cost=price(item);
    if(confirmId===id)return `<span class="geo-spend">${t('Spend ◇ {n} on {item}?',{n:fmt(cost),item:esc(t(item.name))})}</span>
      ${button('shop:buy:'+id,t('Confirm'))}${button('shop:cancel:'+id,t('Cancel'),'btn ghost small')}`;
    return button('shop:unlock:'+id,t('◇ {n} · Unlock',{n:fmt(cost)}),'btn secondary small',wallet.balance<cost?'disabled':'');
  }
  function sample(item){
    const alias=esc(user()?.username||t('Your name'));
    if(item.type==='frame')return avatar(user(),item.id,esc);
    if(item.type==='name')return `<span class="player-name ${item.id}">${alias}</span>`;
    if(item.type==='title')return `<span>${alias}<small class="player-title">${esc(t(item.name))}</small></span>`;
    if(item.type==='banner')return `<span class="banner-sample has-banner ${item.id}">${alias}</span>`;
    return `<span class="effect-sample">${effectArt(item.id).map(src=>`<img src="${src}" alt="">`).join('')}</span>`;
  }
  function card(item){
    const {id}=item, selected=preview?.id===id;
    const state=wallet&&equipped(item)?t('Equipped'):initial(id)?t('Included'):owns(item)?t('Owned'):'◇ '+fmt(price(item));
    const verb=item.type==='effect'?t('Play'):t('Preview');
    return `<article class="frame-item${waiting}${selected?' is-previewed':''}" data-item="${id}">
      ${button('shop:preview:'+id,sample(item)+`<span class="frame-state">${state}</span>`,'frame-visual',
        `aria-label="${verb}: ${esc(t(item.name))}" aria-pressed="${selected}"`)}
      <div class="frame-item-copy"><h3>${esc(t(item.name))}</h3><p>${esc(t(item.description))}</p>
        <div class="frame-item-actions">${confirmId===id?'':button('shop:preview:'+id,verb,'btn ghost small')}${control(item)}</div>
      </div></article>`;
  }
  const guestBanner=()=>`<div class="appearance-guest-banner"><div><strong>${t('Sign in to start your collection')}</strong><span>${t('Your guest progress stays on this device.')}</span></div>
              <div class="appearance-guest-actions">${button('account',t('Sign in'))}${button('auth-register',t('Create account'),'btn ghost small')}</div></div>`;
  const filter=()=>`<div class="segmented" role="group" aria-label="${t('Collection filter')}">
      ${button('shop:filter:all',t('All'),ownedOnly?'':'selected',`aria-pressed="${!ownedOnly}"`)}
      ${button('shop:filter:owned',t('My collection'),ownedOnly?'selected':'',`aria-pressed="${ownedOnly}"`)}</div>`;
  function collection({type,heading,text},index){
    const visible=catalogue.filter(i=>i.type===type && (owns(i)||!ownedOnly&&!i.retired)).sort((a,b)=>price(a)-price(b));
    return `<section class="appearance-section"><div class="appearance-section-head"><div><h2>${t(heading)}</h2>${text?`<p class="subtle">${t(text)}</p>`:''}</div></div>${index||wallet?'':guestBanner()}
      ${visible.length?`<div class="frame-collection">${visible.map(card).join('')}</div>`:`<p class="subtle">${t('Nothing here yet. Select All to browse the collection.')}</p>`}
    </section>`;
  }
  function showcase(){
    const person=user(), look={...lookOf(person),...tryOns};
    return `<div class="profile-showcase${bannerClass(look)}"><span class="showcase-caption">${t('Your profile preview')}</span>
        <div class="profile-showcase-avatar">${avatar(person,look.frame,esc,'large')}</div>
        <h2 class="showcase-name">${nameMarkup(person?.username||t('Your name'),look,esc)}</h2>
        <span class="showcase-frame-name" aria-live="polite">${preview?esc(t(preview.name)):''}</span>
        <div class="showcase-action">${!wallet?button('account',t('Sign in to collect')):preview?control(preview):''}</div>
      </div>`;
  }
  function balance(){
    return `<div class="appearance-wallet"><span>Loop Shards</span>
        <strong>◇ ${fmt(wallet?wallet.balance:guestShards())}</strong>
        ${wallet?'':`<p>${guestShards()?t('Create an account or sign in to keep and spend these shards.'):
          t('Play the daily quiz to earn shards. Create an account to spend them.')}</p>`}
        ${wallet?button('rewards',t('Earn more shards'),'btn ghost small'):button('auth-register',t('Create account'),'btn ghost small')}
      </div>`;
  }
  function freeze(){
    const {owned=0,expires=[]}=streak()?.freeze||{}, {id,price,cap,expiresAfterDays}=STREAK_FREEZE;
    const left=owned?Math.round((Date.parse([...expires].sort()[0])-Date.parse(new Date().toISOString().slice(0,10)))/86400000)-1:0;
    const expiry=!owned?'':' · '+t(left<=0?'next expires today':left===1?'next expires tomorrow':'next expires in {n} days',{n:left});
    return `<section class="appearance-section freeze-offer"><div><h2><span aria-hidden="true">❄</span> ${t('Streak freeze')}</h2>
        <p>${t('Protects your Daily streak for one missed day. Used automatically, lasts {n} days.',{n:expiresAfterDays})}</p></div>
      <div><span class="subtle">${t('{n} / {max} held',{n:owned,max:cap})}${expiry}</span>${wallet?
        button('shop:freeze:'+id,t('Buy · ◇ {n}',{n:fmt(price)}),'btn secondary small',!streak()||owned>=cap||wallet.balance<price?'disabled':''):button('auth-login',t('Sign in'),'btn ghost small')}</div></section>`;
  }
  async function buyFreeze(){
    if(!wallet)return;
    try{
      update(await cloud.api('/api/rewards/buy',{item:STREAK_FREEZE.id,held:streak()?.freeze?.owned||0}));
      notify(t('Streak freeze purchased.'));
    }finally{
      await refreshStreak();
      if(active())render();
    }
    document.querySelector('.freeze-offer button')?.focus({preventScroll:true});
  }
  function rewardsView(){
    const milestones=wallet?.milestones||DAILY_MILESTONES, best=Math.max(streak()?.best||0,wallet?.bestStreak||0);
    return `<section class="community-intro geo-community-heading"><h1>${t('Make every day a loop')}</h1><p>${t('Earn Loop Shards for the shop. They never buy points, extra guesses or team hints.')}</p></section>
      ${streakPanel(user()&&!streak()?.completedToday?button('daily',t('Play the daily quiz'),'btn'):'')}
      <section class="reward-milestones"><div class="geo-split"><h2>${t('Your streak milestones')}</h2>${wallet?`<p class="subtle">${t(best===1?'Best streak: 1 day':'Best streak: {n} days',{n:fmt(best)})}</p>`:''}</div>
      <ol class="milestone-grid">${milestones.map(m=>{
        const earned=m.claimed||best>=m.days;
        return `<li class="milestone${earned?' earned':''}"><strong>${t('{n} days',{n:m.days})}</strong><h3>${esc(t(m.name))}</h3><small>${earned?t('Badge earned')+' · ':''}${m.claimed?'✓':'+'}${fmt(m.shards)} ◇</small></li>`;
      }).join('')}</ol></section>`;
  }
  // design-next.js handles a click on these buttons and moves the mark; themes.css colours the previews.
  function themes(){
    const {theme,dmode}=document.documentElement.dataset;
    const half=(id,mode)=>`<span class="theme-half" data-theme="${id}" data-dmode="${mode}"><span class="theme-word">Geo<span>Loop</span></span><i>Aa</i></span>`;
    return `<section class="appearance-section theme-section"><h2>${t('Colour themes')}</h2>
      <p>${t('Free for everyone.')}</p>
      <div class="segmented" role="group" aria-label="${t('Colour mode')}">${[['dark',t('Dark')],['color',t('Colour')]].map(([id,label])=>
        `<button type="button" data-design-toggle-target="${id}" aria-pressed="${id===dmode}">${label}</button>`).join('')}</div>
      <div class="theme-tiles">${THEMES.map(({id,name,description})=>`<button type="button" class="theme-tile" data-theme-target="${id}" aria-pressed="${id===theme}">
        ${half(id,'dark')}${half(id,'color')}<strong>${t(name)}</strong><small>${t(description)}</small></button>`).join('')}</div></section>`;
  }
  function workspace(){
    const [, ,types]=tabs.find(([id])=>id===tab);
    return `<div class="appearance-workspace">
        <div class="appearance-tabs" role="group" aria-label="${t('Shop sections')}">${tabs.map(([id,label])=>
          button('shop:tab:'+id,t(label),id===tab?'selected':'',`aria-pressed="${id===tab}"`)).join('')}</div>
        ${filter()}
        ${tab==='frames'?freeze():''}
          ${COSMETIC_TYPES.filter(({type})=>types.includes(type)).map(collection).join('')}
      </div>`;
  }
  function view(){
    return `<section class="geo-shop">
      <div class="appearance-heading"><div><h1>${t('Make the loop yours')}</h1>
      <p>${t('Spend Loop Shards on your profile. Your friends see it too.')}</p></div></div>
      <div class="appearance-layout"><aside class="appearance-showcase">${showcase()}${balance()}</aside>${workspace()}</div></section>`;
  }
  // Trying an item on only changes the profile card and the selected card, so the other cards stay as they are.
  function syncProfile(section){
    // Leave unchanged animated nodes attached so their timelines keep running.
    const template=document.createElement('template');
    template.innerHTML=showcase();
    const card=section.querySelector('.profile-showcase');
    const next=template.content.querySelector('.profile-showcase');
    if(card.className!==next.className)card.className=next.className;
    for(const selector of ['.profile-showcase-avatar','.player-name','.player-title','.showcase-frame-name','.showcase-action']){
      const old=card.querySelector(selector), fresh=next.querySelector(selector);
      if(!fresh)old?.remove();
      else if(!old)card.querySelector('.showcase-name').append(fresh);
      else if(!old.isEqualNode(fresh))old.replaceWith(fresh);
    }
  }
  function syncWorkspace(section){
    const current=section.querySelector('.appearance-workspace');
    const template=document.createElement('template');
    template.innerHTML=workspace();
    const next=template.content.firstElementChild;
    const tabs=current.querySelector('.appearance-tabs');
    for(const button of tabs.querySelectorAll('button')){
      const selected=button.dataset.action==='shop:tab:'+tab;
      button.classList.toggle('selected',selected);
      button.setAttribute('aria-pressed',selected);
    }
    next.querySelector('.appearance-tabs').remove();
    while(tabs.nextSibling)tabs.nextSibling.remove();
    current.append(...next.childNodes);
  }
  // Laying out a full collection takes several frames on a slow phone. After opening the shop or a tab, view() draws
  // the cards as empty boxes (is-waiting) and this fills in one per frame.
  function revealCards(){
    waiting='';
    const boxes=[...document.querySelectorAll('.geo-shop .is-waiting')];
    const next=()=>{
      boxes.shift()?.classList.remove('is-waiting');
      if(boxes.length)requestAnimationFrame(next);
    };
    // The page itself takes the first frame.
    requestAnimationFrame(()=>requestAnimationFrame(next));
  }
  async function action(name){
    const [,op,id]=name.split(':'), item=items.get(id), asking=confirmId;
    if(op==='tab' && tabs.some(([key])=>key===id)){
      tab=id;
      waiting=' is-waiting';
    }
    else if(op==='filter')ownedOnly=id==='owned';
    else if(op==='freeze')return buyFreeze();
    else if(!item)return;
    else if(op==='preview'){
      preview=item;
      tryOns[slot(item)]=id;
    }
    else if(['buy','equip','remove'].includes(op)){
      if(!user()||!wallet||op==='buy'&&(confirmId!==id||owns(item)||wallet.balance<price(item)))return;
      const current=++request;
      const target=op==='remove'?(item.type==='frame'?'classic':item.type+'-none'):id;
      const data=await cloud.api('/api/rewards/'+(op==='buy'?'buy':'equip'),{item:target});
      if(current!==request)return;
      update(data);
      delete tryOns[slot(item)];
      preview=op==='remove'?items.get(tryOns.frame||wallet.equipped):item;
      notify(t(op==='remove'?'{item} removed.':'{item} equipped.',{item:t(item.name)}));
    }
    confirmId=op==='unlock'?id:undefined;
    if(!active())return;
    const section=document.querySelector('.geo-shop');
    if(!section)return render();
    const changed=['buy','equip','remove'].includes(op);
    if(changed){
      refreshHeader?.(item.type==='frame',op==='buy'?wallet.balance:undefined);
      if(op==='buy')section.querySelector('.appearance-wallet strong').textContent='? '+fmt(wallet.balance);
    }
    if(changed||op==='preview'||asking||op==='unlock')syncProfile(section);
    if(op==='preview'&&!asking){
      for(const card of section.querySelectorAll('.frame-item')){
        const selected=card.dataset.item===id;
        card.classList.toggle('is-previewed',selected);
        card.querySelector('.frame-visual').setAttribute('aria-pressed',selected);
      }
    }else syncWorkspace(section);
    if(op==='tab')revealCards();
    if(op==='preview' && item.type==='effect')playEffect(id);
    else if(op==='preview' && matchMedia('(max-width:900px)').matches)
      section.querySelector('.profile-showcase').scrollIntoView({block:'center'});
    const focus=section.querySelector(`[data-item="${id}"] .frame-item-actions button`)||
      section.querySelector(`[data-action="${name}"]`);
    focus?.focus({preventScroll:true});
  }
  return {load,view,themes,rewardsView,action,revealCards,reset,update,balance:()=>wallet?.balance};
}
