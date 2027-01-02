import {DAILY_MILESTONES,dayKey} from './core.js';
import {avatarMarkup} from './assets/avatar.js';
import {fmt,plural} from './assets/format.js';
import {streakPanel} from './shared/assets/home-panels.js';
import {t} from './shared/assets/i18n.js';
import freezeItem from './assets/streak-freeze.json' with {type:'json'};
import {COSMETICS,THEMES,bannerMarkup,celebrate,effectMarkup,nameMarkup} from './assets/cosmetics.js';

const items=new Map(COSMETICS.map(item=>[item.id,item]));
const tabs=[
  ['frames','Frames',['frame']],
  ['names','Names & titles',['name','title']],
  ['banners','Banners & effects',['banner','effect']]
];
const headings={
  frame:['Find your signature frame'],
  name:['Make your name stand out','Colours and shimmers for your username wherever other players see it.'],
  title:['Say who you are','A short title under your name, shown to friends and on the leaderboard.'],
  banner:['Your card, your scene','A backdrop behind your card in the friends list and on the leaderboard.'],
  effect:['Celebrate every good guess','Plays when you finish a game. Reduced motion turns celebrations off.']
};
export const STREAK_TEXT='Finish all five categories for +1 day and <strong>100 Loop Shards</strong>. Any score counts.';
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
const avatar=(person,frame,esc,size='',moving=true)=>avatarMarkup(person?.username||'PL',null,esc,frame,{variant:'appearance-avatar '+size,moving});

export function shopProfile(person,esc){
  const look=lookOf(person);
  return `<span class="poke-shop-profile banner-box">${bannerMarkup(look.banner)}${avatar(person,look.frame,esc,'poke-small',false)}
    <span class="player-name-wrap">${nameMarkup(person.username,look,esc)}</span></span>`;
}
export const shopCelebrate=person=>celebrate(person?.slots?.effect);

/** `streak`: the account's Daily streak. `guestShards`: what a guest earned in this browser. */
export function createShop({cloud,user,render,refreshHeader,notify,esc,active,streak=()=>null,guestShards=()=>0}){
  let tab='frames', ownedOnly=false, preview, confirmId, wallet, prices={}, request=0;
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
  }
  const pageTabs=page=>`<nav class="segmented social-tabs" aria-label="${t('Shop')}">${[['shop','Shop'],['rewards','Daily rewards']].map(([id,label])=>
    `<button type="button" data-action="${id}"${page===id?' class="selected" aria-current="page"':''}>${t(label)}</button>`).join('')}</nav>`;
  const price=item=>prices[item.id]??wallet?.cosmetics?.find(c=>c.id===item.id)?.price??item.price;
  const owns=item=>initial(item.id)||wallet?.owned.includes(item.id);
  const equipped=item=>lookOf(user())[slot(item)]===item.id;
  function control(item){
    if(!wallet)return '';
    const {id}=item;
    if(equipped(item))return initial(id)?`<span class="equipped-label">✓ ${t('Equipped')}</span>`:
      button('shop:remove:'+id,t('Remove'),'btn ghost small');
    if(owns(item))return button('shop:equip:'+id,t('Equip'),'btn secondary small');
    const cost=price(item);
    if(confirmId===id)return `<span class="poke-spend">${t('Spend ◇ {n} on {name}?',{n:fmt(cost),name:esc(t(item.name))})}</span>
      ${button('shop:buy:'+id,t('Confirm'))}${button('shop:cancel:'+id,t('Cancel'),'btn ghost small')}`;
    return button('shop:unlock:'+id,t('◇ {n} · Unlock',{n:fmt(cost)}),'btn secondary small',wallet.balance<cost?'disabled':'');
  }
  function sample(item){
    if(item.type==='frame')return avatar(user(),item.id,esc);
    if(item.type==='name'||item.type==='title'){
      const look={[item.type==='name'?'nameStyle':'title']:item.id};
      return `<span class="player-name-wrap">${nameMarkup(user()?.username||t('Your name'),look,esc)}</span>`;
    }
    if(item.type==='banner')return `<span class="banner-sample banner-box">${bannerMarkup(item.id)}</span>`;
    return effectMarkup(item.id);
  }
  function card(item){
    const {id}=item, selected=preview?.id===id;
    const state=wallet&&equipped(item)?t('Equipped'):initial(id)?t('Included'):owns(item)?t('Owned'):'◇ '+fmt(price(item));
    const verb=name=>t(item.type==='effect'?'Play {name}':'Preview {name}',{name}).trim();
    return `<article class="frame-item${selected?' is-previewed':''}" data-item="${id}">
      ${button('shop:preview:'+id,sample(item)+`<span class="frame-state">${state}</span>`,'frame-visual',
        `aria-label="${esc(verb(t(item.name)))}" aria-pressed="${selected}"`)}
      <div class="frame-item-copy"><h3>${esc(t(item.name))}</h3><p>${esc(t(item.description))}</p>
        <div class="frame-item-actions">${confirmId===id?'':button('shop:preview:'+id,verb(''),'btn ghost small')}${control(item)}</div>
      </div></article>`;
  }
  const guestBanner=()=>`<div class="appearance-guest-banner"><div><strong>${t('Sign in to start your collection')}</strong><span>${t('Your guest progress stays on this device.')}</span></div>
              <div class="appearance-guest-actions">${button('account',t('Sign in'))}${button('auth-register',t('Create account'),'btn ghost small')}</div></div>`;
  const filter=()=>`<div class="segmented" role="group" aria-label="${t('Collection filter')}">
      ${button('shop:filter:all',t('All'),ownedOnly?'':'selected',`aria-pressed="${!ownedOnly}"`)}
      ${button('shop:filter:owned',t('My collection'),ownedOnly?'selected':'',`aria-pressed="${ownedOnly}"`)}</div>`;
  function freezeOffer(){
    const freeze=streak()?.freeze, owned=freeze?.owned||0;
    const left=owned?(Date.parse([...freeze.expires].sort()[0])-Date.parse(dayKey()))/86400000-1:0;
    const expiry=!owned?'':' · '+t(left<1?'next expires today':left===1?'next expires tomorrow':'next expires in {n} days',{n:left});
    return `<section class="appearance-section freeze-offer"><div><h2><span aria-hidden="true">❄</span> ${t('Streak freeze')}</h2>
      <p class="subtle">${t('Protects your Daily streak for one missed day. Used automatically, lasts {n} days.',{n:freezeItem.expiresAfterDays})}</p></div>
      <div><span class="subtle">${t('{n} / {max} held',{n:owned,max:freezeItem.cap})}${expiry}</span>
        ${wallet?button('shop:freeze',t('Buy · ◇ {n}',{n:fmt(freezeItem.price)}),'btn secondary small',owned>=freezeItem.cap||wallet.balance<freezeItem.price?'disabled':''):button('auth-login',t('Sign in'),'btn ghost small')}</div></section>`;
  }
  function collection(type,index){
    const visible=COSMETICS.filter(i=>i.type===type && (owns(i)||!ownedOnly&&!i.retired)).sort((a,b)=>price(a)-price(b));
    const [title,text]=headings[type];
    return `<section class="appearance-section"><div class="appearance-section-head"><div><h2>${t(title)}</h2>${text?`<p class="subtle">${t(text)}</p>`:''}</div></div>${index||wallet?'':guestBanner()}
      ${visible.length?`<div class="frame-collection">${visible.map(card).join('')}</div>`:`<p class="subtle">${t('Nothing here yet. Select All to browse the collection.')}</p>`}
    </section>`;
  }
  function showcase(){
    const person=user(), look={...lookOf(person),...tryOns};
    return `<aside class="appearance-showcase">
      <div class="profile-showcase banner-box">${bannerMarkup(look.banner)}<span class="showcase-caption">${t('Your profile preview')}</span>
        <div class="profile-showcase-avatar">${avatar(person,look.frame,esc,'large')}</div>
        <h2 class="showcase-name">${nameMarkup(person?.username||t('Your name'),look,esc)}</h2>
        <span class="showcase-frame-name" aria-live="polite">${esc(preview&&t(preview.name))}</span>
        <div class="showcase-action">${!wallet?button('account',t('Sign in to collect')):preview?control(preview):''}</div>
      </div>
      <div class="appearance-wallet"><span>Loop Shards</span>
        <strong>◇ ${fmt(wallet?wallet.balance:guestShards())}</strong>
        ${wallet?'':`<p>${t(guestShards()?'Create an account or sign in to keep and spend these shards.':'Play the daily quiz to earn shards. Create an account to spend them.')}</p>`}
        ${wallet?button('rewards',t('Earn more shards'),'btn ghost small'):button('auth-register',t('Create account'),'btn ghost small')}
      </div></aside>`;
  }
  function themes(){
    const {theme,dmode}=document.documentElement.dataset;
    const half=(id,mode)=>`<span class="theme-half" data-theme="${id}" data-dmode="${mode}"><span class="theme-word">Poke<span>Loop</span></span><i>Aa</i></span>`;
    return `<section class="appearance-section theme-section"><h2>${t('Colour themes')}</h2>
      <p>${t('Free for everyone.')}</p>
      <div class="segmented" role="group" aria-label="${t('Colour mode')}">${[['dark','Dark{colours}'],['color','Colour']].map(([id,label])=>
        `<button type="button" data-design-toggle-target="${id}" aria-pressed="${id===dmode}">${t(label,{colours:''})}</button>`).join('')}</div>
      <div class="theme-tiles">${THEMES.map(([id,name,text])=>`<button type="button" class="theme-tile" data-theme-target="${id}" aria-pressed="${id===theme}">
        ${half(id,'dark')}${half(id,'color')}<strong>${t(name)}</strong><small>${t(text)}</small></button>`).join('')}</div></section>`;
  }
  function workspace(){
    const [, ,types]=tabs.find(([id])=>id===tab);
    return `<div class="appearance-workspace">
        <div class="appearance-tabs" role="group" aria-label="${t('Shop sections')}">${tabs.map(([id,label])=>
          button('shop:tab:'+id,t(label),id===tab?'selected':'',`aria-pressed="${id===tab}"`)).join('')}</div>
          ${filter()}
          ${tab==='frames'?freezeOffer():''}
          ${types.map(collection).join('')}
      </div>`;
  }
  function view(){
    return `${pageTabs('shop')}<section class="poke-shop">
      <div class="appearance-heading"><div><h1>${t('Make the loop yours')}</h1>
      <p>${t('Spend Loop Shards on your profile. Your friends see it too.')}</p></div></div>
      <div class="appearance-layout">${showcase()}${workspace()}</div></section>`;
  }
  /** Streak, milestones and what the shards are for. The server pays everything when the Daily is finished. */
  function rewardsView(){
    const daily=streak(), best=user()?daily?.best||0:0, played=!!daily?.completedToday;
    const btn=(action,label,cls='')=>button(action,label,'btn '+cls);
    // The panel is the home page's. Its second button leads here, so this page offers the Daily instead.
    const panel=streakPanel({streak:daily,signedIn:!!user(),played,btn,link:user()&&!played?btn('daily',t('Play the daily quiz')):'',about:STREAK_TEXT});
    return `${pageTabs('rewards')}<section class="community-intro"><h1>${t('Make every day a loop')}</h1>
      <p>${t('Earn Loop Shards for the shop. They never buy points, extra guesses or team hints.')}</p></section>${panel}
      <section class="reward-milestones"><div class="reward-head"><h2>${t('Your streak milestones')}</h2><p class="subtle">${plural(best,'Best streak: {n} day','Best streak: {n} days')}</p></div>
      <div class="milestone-grid">${DAILY_MILESTONES.map(({days,name,shards})=>{
        const paid=wallet?.milestones.includes('daily-'+days), earned=paid||best>=days;
        return `<article class="milestone${earned?' earned':''}"><span aria-hidden="true">${earned?'✦':'◇'}</span><strong>${t('{n} days',{n:days})}</strong><h3>${t(name)}</h3>
          <small>${earned?t('Badge earned')+' · ':''}${paid?'✓':'+'}${fmt(shards)} ◇</small></article>`;
      }).join('')}</div></section>
      <section class="appearance-teaser"><div class="teaser-frames" aria-hidden="true">${['pk-frame-grass','pk-frame-water','pk-frame-flame'].map(id=>avatar(user(),id,esc,'',false)).join('')}</div>
        <div><h2>${t('Give your profile a signature')}</h2></div>${btn('shop',t('Open the shop'),'secondary')}</section>`;
  }
  async function buyFreeze(){
    if(!wallet)return;
    const current=++request, data=await cloud.api('/api/rewards/buy',{item:freezeItem.id});
    if(current!==request)return;
    update(data);
    if(streak())streak().freeze=data.freeze;
    notify('Streak freeze purchased.');
    if(!active())return;
    render();
    document.querySelector('[data-action="shop:freeze"]')?.focus({preventScroll:true});
  }
  // A preview only changes the profile and the marked card, so the rest of the page stays as it is.
  function syncProfile(section){
    // Leave unchanged animated nodes attached so their timelines keep running.
    const template=document.createElement('template');
    template.innerHTML=showcase();
    const card=section.querySelector('.profile-showcase');
    const next=template.content.querySelector('.profile-showcase');
    if(card.className!==next.className)card.className=next.className;
    const banner=card.querySelector('.banner-art'), replacement=next.querySelector('.banner-art');
    if(banner?.getAttribute('src')!==replacement?.getAttribute('src')){
      banner?.remove();
      if(replacement)card.prepend(replacement);
    }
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
  async function action(name){
    const [,op,id]=name.split(':'), item=items.get(id);
    if(op==='freeze')return buyFreeze();
    if(op==='tab' && tabs.some(([key])=>key===id))tab=id;
    else if(op==='filter')ownedOnly=id==='owned';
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
      notify(t(op==='remove'?'{name} removed.':'{name} equipped.',{name:t(item.name)}));
    }
    const asking=confirmId;
    confirmId=op==='unlock'?id:undefined;
    if(!active())return;
    const section=document.querySelector('.poke-shop');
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
    if(op==='preview' && item.type==='effect')celebrate(id);
    else if(op==='preview' && matchMedia('(max-width:900px)').matches)
      section.querySelector('.profile-showcase').scrollIntoView({block:'center'});
    const focus=section.querySelector(`[data-item="${id}"] .frame-item-actions button`)||
      section.querySelector(`[data-action="${name}"]`);
    focus?.focus({preventScroll:true});
  }
  return {load,view,themes,rewardsView,action,reset,update,balance:()=>wallet?.balance};
}
