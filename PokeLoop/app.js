import {mountSettings} from './shared/assets/settings.js';
import {cardCovers} from './assets/card-covers.js';
import {packedData} from './shared/assets/packed-data.js';
import {cardLook} from './shared/assets/story-card.js';
import {connectInbox} from './shared/assets/player-tools.js';
import {counters as readcounters} from './assets/account-progress.js';
import {createGameNavigation} from './assets/game-navigation.js';
import {createDleView} from './assets/dle-view.js';
import {dleActions, reviewPanel, toggleDleReview, highlights, celebration} from './shared/assets/daily-ui.js';
import * as daily from './shared/assets/daily-model.js';
import {ALL_CATEGORIES,ARCHIVE_START,CATEGORIES,LOOP_CATEGORIES,categoriesOf,MORE_CATEGORIES,HINTS,PERSON_HINTS,GUESSES,STATS,PACKS,PACK_SCORE,MAX_SCORE,gameMax,sessionMax,packById,dayKey,shiftDay,spellings,roundScore,gamePoints,totalScore,completedCount,allDone} from './core.js';
import {statChart,statTop,pointStat} from './assets/stat-chart.js';
import {dnHeader,dnHero,designButton,initDesign,setShards} from './shared/assets/design-next.js';
import {runtimeConfig} from './assets/runtime-config.js';
import {createCloudRuntime} from './shared/assets/cloud-runtime.js';
import {avatarMarkup} from './assets/avatar.js';
import {skeleton} from './shared/assets/skeleton.js';
import {createBonusUI} from './shared/assets/bonus-ui.js';
import {createExtraUI,EXTRA_ICONS} from './shared/assets/extra-ui.js';
import {createLeaderboard} from './shared/assets/leaderboard-ui.js';
import {createDailyCompare} from './assets/daily-compare.js';
import {createFriends} from './shared/assets/friends-ui.js';
import {createHardcore} from './assets/hardcore-ui.js';
import {showRules} from './assets/rules-ui.js';
import {createSocial} from './assets/social-ui.js';
import {createStatistics} from './shared/assets/statistics.js';
import {createStatisticsLayout} from './assets/statistics-layout.js';
import {createRounds} from './assets/rounds.js';
import {friendsAPI} from './assets/friends-data.js';
import {createAchievements} from './assets/achievements-ui.js';
import {createReminderSettings} from './shared/assets/reminders.js';
import {createWrappedUI} from './shared/assets/wrapped-ui.js';
import {t as keyed} from './assets/i18n.js';
import {sameWeights} from './assets/loop.js';
import {THEMES,bannerMarkup,nameMarkup} from './assets/cosmetics.js';
import {createArchive,dayName,modeTitle,streakPanel,supportBox} from './shared/assets/home-panels.js';
import {backgroundSection} from './shared/assets/background.js';
import {STREAK_TEXT,createShop,shopCelebrate,shopProfile} from './shop-ui.js';
import {createAccount} from './account-ui.js';
import {doubleOldPoints,read,save} from './storage.js';
import {answerSearch,bindSuggestions} from './suggestions.js';
import {PEOPLE} from './assets/people.js';
import {footerLanguage,initLanguage,languageSelect,locale,plainDay,offerLanguage,saveLanguage,t,translateMessage} from './shared/assets/i18n.js';
import {fmt,plural} from './assets/format.js';
import {redraw} from './assets/live-ui.js';
import {createLibrary} from './assets/library-ui.js';
import {attachShortcuts} from './assets/shortcuts.js';

doubleOldPoints();
await initLanguage();
initDesign('pokeloop', THEMES.map(([id]) => id));
const cloud=createCloudRuntime(runtimeConfig);
const root=document.querySelector('#poke');
const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const btn=(action,label,cls='')=>`<button type="button" class="btn ${cls}" data-action="${esc(action)}">${label}</button>`;
const games=Object.fromEntries(ALL_CATEGORIES.map(c=>[c.id,c]));
const modes={daily:'Daily quiz',infinity:'∞ Infinity',loop:'⟳ Category loop',challenges:'Challenges',archive:'🗓 Archive'};
const playable=['daily','infinity','loop','archive','pack'];
// Search for every input with suggestions.
const names={};
const pages=['statistics','wrapped','rooms','duel','friends','shop','rewards','help','legal','privacy','library','leaderboard','bonus','account','themes','register','forgot','reset'];
let mode='daily',selected='',pack='',day='',lastDay='',result=null,session,pokemon=[],busy=null,version=0,noticeTimer;
let user=null,streaks=null,runs={},hardcoreRun=null;
const shop=createShop({cloud,user:()=>user,render,notify,
  refreshHeader(frameChanged,balance){
    const account=root.querySelector('.dn-account');
    if(frameChanged&&account)account.innerHTML=avatarMarkup(user.username,null,esc,user.frame,{variant:'avatar'});
    if(balance!==undefined)setShards(balance);
  },
  esc,active:()=>['shop','rewards'].includes(mode),
  streak:()=>user?streaks?.daily:{current:counters().streak,lastDay:counters().lastDay},guestShards:()=>counters().shards});
const bonus=createBonusUI({extras:()=>extras,categories:[...LOOP_CATEGORIES,...MORE_CATEGORIES],loop:'PokeLoop',api:cloud.api,user:()=>user,render,active:bonusShown,esc,btn,notify,
  paid:reply=>shop.update(reply),art:cardCovers.bonus});
const archive=createArchive({dailyResults:()=>user?streaks?.daily?.results:null,about:'Every day since {day}. Your streak, shards and leaderboard place stay the same.',start:ARCHIVE_START,max:MAX_SCORE,token:day=>'play:archive:'+day,read,save,api:cloud.api,signedIn:()=>!!user,fmt});
const extras=createExtraUI({categories:MORE_CATEGORIES,rules:()=>rulesButton(),api:cloud.api,user:()=>user,render,active:id=>mode==='loop'&&selected===id,esc,btn,fmt,read,save,
  answerBox:note=>answerBox('Pokémon',note),screens:{clues:g=>screens.clues(g),stats:g=>screens.stats(g)}});
const leaderboard=createLeaderboard({friends:true,api:cloud.api,user:()=>user,active:()=>mode==='leaderboard',esc,fmt,btn,
  boards:[
    {id:'infinity',label:'∞ Infinity',streak:'Best Infinity streak',play:['mode-infinity','Play Infinity'],about:'The top 100 players by their best finished round; equal scores go to the higher best Infinity streak, then to more finished rounds, then to whoever played first.'},
    {id:'daily',label:'Daily quiz',streak:'Current Daily streak',play:['daily','Play the Daily'],about:'The top 100 players by their best finished Daily; equal scores go to the higher current Daily streak, then to more finished rounds, then to whoever played first.'},
    {id:'duel',label:'Duel',filters:false,unit:'Elo',rounds:['duel','duels'],play:['duel','Play a Duel'],about:'The top 100 players by their Elo rating, one for each time setting; equal ratings go to the player with more wins.',
      choice:{param:'time',label:'Duel time',options:[['quick','Quick · 30 s'],['bullet','Bullet · 1 min'],['long','Long · 3 min']],query:id=>'mode=duel&time='+id}},
    {id:'challenges',label:'Challenges',filters:false,rounds:['run','runs'],play:['mode-challenges','Open Challenges'],about:'The top 100 players by their best finished run; equal scores go to the player with more finished runs.',
      choice:{param:'board',label:'Challenge',options:[['hardcore','Hardcore'],...PACKS.map(p=>[p.id,p.name])],query:id=>'mode='+id}}
  ],
  look:(p,moving)=>({avatar:avatarMarkup(p.username,null,esc,p.frame,{moving}),name:nameMarkup(p.username,p,esc),banner:{cls:'banner-box',art:bannerMarkup(p.banner)}}),
  note:'Category loop, archive days and guest games are not ranked.'});
const compare=createDailyCompare({api:cloud.api,token:()=>user?undefined:read('play:daily'),fmt,changed:shown=>{
  if(shown===result?.day&&!busy&&session&&(selected?session.games[selected]?.done:allDone(session)))render();
}});
const achievements=createAchievements({api:cloud.api,user:()=>user,esc,fmt,notify,paid:()=>shop.load().then(()=>drawnFor===user&&redraw(render)).catch(()=>{})});
// The files the five Loops share name the pages as AniLoop does.
const pageNames={login:'account',register:'register',stats:'statistics'};
const sharedButton=(action,label,cls='btn',attrs='')=>`<button type="button" class="${cls}" data-action="${pageNames[action]||action}" ${attrs}>${t(label)}</button>`;
const wrapped=createWrappedUI({token:()=>cloud.accessToken,plain:true,sameWeights,api:cloud.api,esc,fmt,button:sharedButton,render,toast:notify,view:()=>mode,user:()=>user,isAdmin:()=>!!user?.isAdmin,
  dailyBest:()=>streaks?.daily.best||0,infinityBest:()=>streaks?.infinity.best||0,achievements:achievements.count});
const rounds=createRounds({api:cloud.api,user:()=>user,read,save});
const statistics=createStatistics({dailyResults:()=>user?streaks?.daily?.results:null,achievementsView:achievements.view,wrappedButton:wrapped.link,state:rounds.state,app:root,play:to=>goto(to),render,esc,fmt,button:sharedButton,
  layout:createStatisticsLayout({fmt,user:()=>user,streak:()=>user?streaks?.daily||{}:{current:counters().streak},infinityStreak:()=>streaks?.infinity.best||0})});
const friends=createFriends({api:friendsAPI(cloud.api),user:()=>user,getView:()=>mode,firstDay:ARCHIVE_START,plainDay,bannerArt:p=>bannerMarkup(p.banner),categoryPoints:value=>value===undefined||value===null?'—':fmt(value),
  render,esc,fmt,button:sharedButton,toast:notify,login:()=>goto('account'),playDaily:()=>goto('daily')});
const library=createLibrary({pokemon:()=>pokemon,esc,fmt});
const rulesButton=()=>'<button type="button" class="btn ghost small rules-button" data-action="rules" aria-label="'+esc(t('Show rules'))+'">?</button>';
const shared={api:cloud.api,user:()=>user,render,esc,fmt,btn,question,answerLine,goto,rules:rulesButton,celebrate:()=>shopCelebrate(user)};
const social=createSocial({...shared,page:()=>['rooms','duel'].includes(mode)?mode:'',copy,notify,read,save});
const hardcore=createHardcore({...shared,active:()=>mode==='hardcore'});
// The live game on screen, if any. Its moves go to its own route.
const liveGame=()=>mode==='hardcore'?hardcore:['rooms','duel'].includes(mode)?social:null;
const reminders=createReminderSettings({user:()=>user,api:cloud.api,esc,render:()=>redraw(render),inSettings:()=>mode==='account',button:sharedButton});
const account=createAccount({reminders,cloud,root,esc,btn,notify,user:()=>user,finish,profile:()=>shopProfile(user,esc),themes:()=>`<section class="panel language-panel">${languageSelect('account-language')}</section>`+backgroundSection()+shop.themes(),route:()=>mode,goto,load,applied:async next=>{
  user=next;streaks=null;runs={};
  hardcoreRun=null;
  shop.reset();bonus.reset();
  for(const part of [compare,rounds,friends,social,hardcore,achievements,wrapped])part.clear();
  if(!user)return;
  // Shards a guest earned in this browser move over once.
  const profile=read('profile');
  if(!profile||read('shards')==='0')return;
  try{
    const {moved}=await cloud.api('/api/guest/claim',{profile});
    if(moved){save('profile');save('shards');notify(t('{n} guest Loop Shards moved to your account.',{n:fmt(moved)}));}
  }catch{notify('Guest rewards are still saved. We’ll retry on your next visit.');}
}});
addEventListener('pokeloop:temporary',()=>notify('Browser storage is unavailable. Progress will last only in this tab.'));

function notify(text){
  const n=document.querySelector('#notice');
  n.textContent=translateMessage(text);
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>n.textContent='',4500);
}
const slot=()=>'play:'+mode+(mode==='archive'?':'+day:mode==='loop'?':'+selected:mode==='pack'?':'+pack:'');
const extra=()=>mode==='archive'?day&&'day='+day:mode==='pack'?'gen='+packById(pack).generation:'';
// What the Challenges page shows for each pack: best score and the current run.
const packRuns=()=>{
  if(user)return runs;
  try{return JSON.parse(read('packs'))||{};}catch{return {};}
};
const currentURL=(category='')=>category?`game/${category}?mode=${mode}${extra()&&'&'+extra()}`:mode+(extra()&&'?'+extra());
function goto(path){
  if(path===location.hash.slice(1)||(!path&&!location.hash))load();
  else location.hash=path;
}
const iconPaths={
  silhouette:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .8-1 1.7 M12 16.5v.1',
  zoom:'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13 M15.5 15.5 20 20 M10.5 7.5v6 M7.5 10.5h6',
  ...EXTRA_ICONS,
  character:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21c0-5 3-7 8-7s8 2 8 7',
  entry:'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z M9 9h6 M9 13h6',
  clues:'M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2 M12 18v.1 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
  evolution:'M4 18l5-5 4 3 7-9 M15 7h5v5',
  types:'M12 3l8 5v8l-8 5-8-5V8z M12 3v18 M4 8l16 8',
  dexle:'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
  stats:'M5 20v-7 M12 20V4 M19 20v-10'
};
const icon=id=>`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${iconPaths[id]}"/></svg>`;
function counters(){ return readcounters(user, shop, streaks, read, shiftDay, dayKey); }
let drawnFor;
// Phones show the icon alone; the text stays for screen readers.
const signInButton=label=>`<button type="button" class="btn dn-signin" data-action="account" title="${esc(label)}"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3h6v18h-6M3 12h12m-5-5 5 5-5 5"/></svg><span>${esc(label)}</span></button>`;
function finish(content){
  drawnFor=user;
  root.innerHTML=dnHeader({shop:'shop',brand:['Poke','Loop'],design:designButton(),
    nav:[['home',t('Play'),!pages.includes(mode)||mode==='bonus'],['statistics',t('Statistics'),['statistics','wrapped'].includes(mode)],['rooms',t('Multiplayer'),['rooms','duel'].includes(mode)],['leaderboard',t('Leaderboards'),mode==='leaderboard'],['friends',t('Friends'),mode==='friends'],['shop',t('Shop'),['shop','rewards'].includes(mode)]],
    ...counters(),
    extra:user?.isAdmin?'<a class="dn-admin-nav" href="admin.html">Admin</a>':'',
    account:(user?.isAdmin?'<a class="dn-chip dn-admin" href="admin.html">Admin</a>':'')+(user?`<button type="button" class="dn-account" data-action="account" aria-label="${esc(t('{name}, account settings',{name:user.username}))}" title="${esc(user.username)}">${avatarMarkup(user.username,null,esc,user.frame,{variant:'avatar'})}</button>`:signInButton(account.label()))})+
    `<main class="page poke-main" id="main">${content}${account.dialog()}</main><footer class="footer"><span>${t('Unofficial fan quiz, not affiliated with Nintendo or The Pokémon Company.')}</span>
    <span class="policy-footer-links footer-help-links"><a href="https://dailyloops.net/">${t('All Daily Loops')}</a><a href="#library">${t('Media pool')}</a>${user?'':`<a href="#themes">${t('Themes')}</a>`}<a href="#help">${t('How to play')}</a><a href="#legal">${t('Data & credits')}</a><a href="#privacy">${t('Privacy')}</a></span>${footerLanguage(user)}</footer>`;
  mountSettings(root, t('Account'), cloud);
  clock();
}
const started=g=>g.scores.length||g.guesses.length;
function categoryCard(c,{badge,foot,label,done=false},loop=false){
  const title=loop?t('{name} loop',{name:t(c.name)}):t(c.name);
  return `<button type="button" class="poke-card category-card hub-game-card" data-category="${c.id}" data-action="play:${c.id}">
    ${cardCovers[c.id]?`<img class="hub-card-art" src="${cardCovers[c.id]}" alt="" loading="lazy" decoding="async">`:''}
    <div class="card-top"><span class="category-icon">${icon(c.id)}</span><span class="badge ${done?'done':''}">${badge}</span></div>
    <div class="hub-card-copy"><h3>${title}</h3><p>${t(c.description)}</p>
    <div class="card-bottom"><span><small>${foot}</small></span><strong>${label} <span aria-hidden="true">${loop?'⟳':'↗'}</span></strong></div></div></button>`;
}
function card(c,g){
  const done=g?.done,ongoing=g&&!done&&started(g);
  return categoryCard(c,{
    done,
    badge:done?t('✓ Complete'):ongoing?t('In progress'):c.id==='dexle'?t('{n} guesses',{n:GUESSES}):plural(mode==='pack'?1:c.rounds,'{n} question','{n} questions'),
    foot:done?t('{n} pts',{n:fmt(gamePoints(g))}):t('Up to {n} points',{n:fmt(gameMax(c.id,g))}),
    label:done?t('View result'):ongoing?t('Continue'):t('Play')
  });
}
const nextOpen=()=>session&&categoriesOf(session).find(c=>!session.games[c.id].done);
// Category loop page: the Daily's five categories, then the ones that exist only here.
const loopCard=(c,text)=>categoryCard(c,text,true);
function loopGrid(){
  const main=c=>loopCard(c,{badge:t(c.id==='dexle'?'1 game / round':'3 questions / round'),foot:t('Up to {n} per round',{n:fmt(c.max)}),label:t('Loop')});
  return `<section class="hub-picker" aria-label="${t('Choose a category to loop')}"><div class="poke-cards category-grid loop-grid">${CATEGORIES.map(main).join('')}</div>
    <div class="more-categories" role="separator"><span>${t('More categories')}</span></div>
    <div class="poke-cards category-grid loop-grid more-grid">${LOOP_CATEGORIES.map(main).join('')}${MORE_CATEGORIES.map(c=>loopCard(c,extras.card(c))).join('')}</div></section>`;
}
function homeTail(){
  const guest=counters();
  return `${wrapped.banner()}<section class="hub-community"><div><h2>${t('Same games, your people')}</h2></div>
      <div>${btn('friends',t('Friends'),'secondary')}${btn('rooms',t('Party & Co-op'),'ghost')}</div></section>${supportBox('PokeLoop')}
    ${streakPanel({streak:user?streaks?.daily:{current:guest.streak,lastDay:guest.lastDay},signedIn:!!user,played:mode==='daily'&&!!session&&allDone(session),btn,about:STREAK_TEXT})}
    <aside class="notice"><span>◉</span><span>${t('<strong>{n} Pokémon in the pool</strong> · All nine generations. Infinity and Category loop are reshuffled every round.',{n:fmt(pokemon.length)})}</span></aside>`;
}
function home(){
  const s=session,points=s?totalScore(s):0,done=s?completedCount(s):0,list=s&&mode!=='loop'?categoriesOf(s):CATEGORIES,total=list.length,next=nextOpen(),goal=s?sessionMax(s):mode==='pack'?PACK_SCORE:MAX_SCORE,current=mode==='pack'?packById(pack):null;
  const title=mode==='pack'?`${current?.name}<br><span>POKÉMON</span>`:modeTitle({daily:t('Name today’s<br><span>POKÉMON</span>'),infinity:t('One more<br><span>loop</span>'),loop:t('One category<br><span>Endless rounds</span>')},mode);
  const blurb={daily:t('{n} categories, up to {points} points. Finish all of them to keep your streak.',{n:total,points:fmt(MAX_SCORE)}),infinity:t('Play fresh rounds as long as you like. Earn 25,000 points in a round to extend your signed-in streak.'),loop:t('Pick a category and keep playing it.'),pack:t('Five questions, one from each category, all from {region}. Up to {points} points and no time limit.',{region:t(current?.region||''),points:fmt(PACK_SCORE)})}[mode];
  const date=new Date((result?.day||dayKey())+'T12:00Z').toLocaleDateString(locale('en-US'),{weekday:'short',day:'numeric',month:'long',timeZone:'UTC'});
  const label=current?t(current.region):mode==='daily'?date:mode==='infinity'&&s?t('Round {n}',{n:fmt(s.number)}):'';
  const tools=mode==='daily'?'<span class="round-label" id="reset"></span>':mode==='infinity'&&s?'<span class="round-label">'+t('Round {n} · No time limit',{n:fmt(s.number)})+'</span>':mode==='loop'?'<span class="round-label">'+t('Endless rounds of one category')+'</span>':current?'<a class="poke-back" href="#challenges">'+t('← All packs')+'</a>':'';
  const action=mode==='loop'?btn('play:'+CATEGORIES[0].id,t('Start {name} loop',{name:t(CATEGORIES[0].name)})+' ▶'):next?btn('play:'+next.id,t(done?'Keep playing':mode==='daily'?'Play the Daily':'Start the round')+' ▶'):mode==='infinity'?btn('next-round',t('Next round')+' ▶'):current?btn('next-round',t('Play again')+' ▶'):!s?btn('reload',t('Retry')):btn('share',t('Share result'));
  return dnHero({eyebrow:'PokeLoop · '+date,title,
    modes:Object.entries(modes).map(([id,name])=>({action:id===mode&&next?'play:'+next.id:'mode-'+id,label:t(name),on:id===(current?'challenges':mode),meta:id==='loop'?t('Endless'):id==='challenges'?t('Packs & Hardcore'):id==='archive'?t('Past Dailies'):id==='infinity'&&id===mode&&s?t('Round {n}',{n:fmt(s.number)}):t('{n} pts',{n:fmt(MAX_SCORE)})})),
    blurb,tools,frame:{img:'src="assets/art/tall-grass.svg"',label:[t(current?.name||modes[mode]).replace(/^[^\p{L}]+/u,''),label].filter(Boolean).join(' · '),cta:action},
    progress:s?{label:t(mode==='daily'?'Today’s progress':'Your current loop'),points,max:goal,done,total}:null})+(mode==='daily'&&s&&done===total?celebration({
    loop: 'pokeloop', owner: user?.id,
      day:result.day,fmt,grants:result.dailyGrants,
      streak:user?streaks?.daily?.current:counters().streak,best:user?streaks?.daily?.best:result.guestStats?.best,
      rows:daily.scoreRows(list,s,c=>esc(t(c.name)),(c,g)=>gameMax(c.id,g)),
    }):'')+(mode==='loop'?loopGrid():
    `<section class="dn-daily hub-picker" aria-label="${t('Choose your challenge')}">
      <div class="dn-sec-head"><h2>${mode==='daily'?t('Today’s Daily'):mode==='infinity'?t('Round {n}',{n:fmt(s.number)}):t(current?current.name:modes[mode])}</h2><span class="dn-lbl">${s?t('{done} / {total} done · {points} / {goal} pts',{done,total,points:fmt(points),goal:fmt(goal)}):t('Choose a category')}</span></div>${mode==='daily'&&done===total?compare.overall(result.day,points):''}
      <div class="poke-cards category-grid">${list.map(c=>card(c,s?.games[c.id])).join('')}${mode==='daily'?bonus.card():''}</div></section>
    ${current?'':homeTail()}`);
}
function archivePage(){
  const bar=`<div class="toolbar poke-toolbar">${modeTabs()}<span class="round-label">${t('Practice · not on the leaderboard')}</span></div>`;
  if(!day)return bar+archive.list(lastDay);
  const next=nextOpen();
  return bar+archive.day(day,session,{
    action:next?btn('play:'+next.id,t(Object.values(session.games).some(started)?'Keep playing':'Play this day')+' ▶'):btn('share',t('Share result')),
    cards:`<div class="poke-cards category-grid">${categoriesOf(session).map(c=>card(c,session.games[c.id])).join('')}</div>`});
}
function gameNavigation() {
  return createGameNavigation({mode:mode==='bonus'?'daily':mode, icon, extras, session, modes, day, pack});
}
function modeTabs(...args) { return gameNavigation().modeTabs(...args); }
function toolbar(...args) { return gameNavigation().toolbar(...args); }


// The question next to the category's own drawing.
const stage=(id,html,picture=`<img src="assets/art/${id}.svg" alt="" decoding="async">`)=>`<div class="poke-stage" data-stage="${id}"><div>${html}</div>${picture}</div>`;
const facts=rows=>`<dl class="poke-clues">${rows.map(([k,v])=>`<div><dt class="dn-lbl">${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
// The screens below use the same markup as AniLoop, GameLoop and ToonLoop.
const field=(id,label,list='name')=>`<div class="field"><label for="${id}">${label}</label><input id="${id}" name="${id}" data-suggest="${list}" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-list" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="60" placeholder="${t(list==='name'?'Pokémon name':'Character name')}"><div class="suggestions" id="${id}-list" role="listbox" aria-label="${t('{label} suggestions',{label})}" hidden></div></div>`;
// A round from before 2026-12-23 can still ask for a person from the games.
const isPerson=(id,g)=>id==='character'&&!!g.prompt.text;
const worth=(id,g,more)=>roundScore(id,{correct:true,level:g.levels[g.index],total:g.total,old:g.old,...more}),available=(id,g)=>worth(id,g,{hints:g.hints.length});
function hintButtons(id,g,allowed=true){
  if(!allowed)return '';
  const blocked=typeof allowed==='string'&&allowed;
  const cost=t('−{n} points',{n:fmt(worth(id,g)/4)});
  return `<div class="hint-buttons" aria-live="polite">${(isPerson(id,g)?PERSON_HINTS:HINTS[id]).map((name,i)=>{
    const used=g.hints.length>i,locked=g.hints.length<i;
    return `<button type="button" data-action="hint" class="${used?'unlocked':locked?'locked':''}" ${used||locked||blocked?'disabled':''}><span class="hint-name">${used?'✓ ':''}${t(name)}</span><small class="hint-note${used?' hint-answer':''}">${used?esc(g.hints[i]||t('Used')):locked?t('Use the first hint first'):blocked||cost}</small></button>`;
  }).join('')}</div>`;
}
function answerBox(label,note,list,more=''){
  return `<form class="answer-form" data-form="answer"><div class="form-line">${field('answer',label,list)}${more}<button class="btn" type="submit">${t('Check answer')}</button></div>
    <div class="form-actions"><span class="subtle">${note}</span>${btn('giveup',t('Give up'),'ghost small')}</div></form>`;
}
const answerForm=(id,g)=>answerBox(t(id==='evolution'?'What is the next evolution?':isPerson(id,g)?'Who is it?':'Which Pokémon is this?'),t('{n} points available',{n:fmt(available(id,g))}),isPerson(id,g)?'people':undefined,id==='character'&&!isPerson(id,g)?generationField():'');
const generationField=(id='generation',required=true)=>`<div class="field poke-generation"><label for="${id}">${t('Generation')}</label><select id="${id}" name="${id}" ${required?'required':''}><option value="">${t('Choose')}</option>${PACKS.map(p=>`<option value="${p.generation}">${p.generation} · ${t(p.games)}</option>`).join('')}</select></div>`;
const extraGame=id=>`<section class="poke-game" data-mode="loop">${toolbar(id)}${extras.view(id)}</section>`;
function dleView() {
  return createDleView({esc, numeric, unit, pill, columns, cell, typeChips, worth, field, btn});
}
function dexle(...args) { return dleView().dexle(...args); }

const columns={generation:'Gen',types:'Types',height:'Height',weight:'Weight',total:'Stat total',stage:'Stage'};
const pill=(value,state,arrow='',small='')=>`<span class="dexle-pill ${small} is-${state}">${value}${arrow?`<b aria-hidden="true">${arrow}</b>`:''}<span class="sr-only"> ${t({hit:'match',near:'narrowed down',miss:'no match',unknown:'unknown'}[state])}${arrow?', '+t(arrow==='▲'?'answer is higher':'answer is lower'):''}</span></span>`;
const cell=(key,html)=>`<td><span class="dexle-cell-label" aria-hidden="true">${t(columns[key])}</span>${html}</td>`;
const typeChips=list=>list.length?`<div class="dexle-chip-list">${list.map(([type,state])=>pill(t(type),state,'','small')).join('')}</div>`:'<span class="dexle-none">?</span>';
const numeric={generation:'generation',height:'heightM',weight:'weightKg',total:'total',stage:'stage'},unit={height:' m',weight:' kg'};


const typeList=types=>types.map(type=>t(type)).join(' / ');
/** Characters, laid out as in AniLoop, GameLoop and ToonLoop: four pictures with a name and a generation each. */
function fourView(g,closed,result){
  const mark=(ok,text)=>`<p class="field-result ${ok?'correct':'incorrect'}"><span aria-label="${t(ok?'Correct':'Wrong')}">${ok?'✓':'✕'}</span>${text}</p>`;
  const item=({artwork},i)=>{
    const r=g.reveal?.four[i];
    return `<article class="character-item"><img src="${esc(runtimeConfig.mediaUrl+'/media/'+artwork)}" width="475" height="475" decoding="async" alt="${r?esc(r.name):t('Pokémon {n}',{n:i+1})}">${
      r?`<div class="character-feedback">${mark(r.named,`<strong>${esc(r.name)}</strong>`)}${mark(r.dated,esc(r.generation))}<span class="subtle">${t('{n} / {max} points',{n:fmt(r.points),max:fmt(2500)})}</span></div>`:closed?'':field('answer-'+i,t('Pokémon {n}',{n:i+1}))+generationField('generation-'+i,false)}</article>`;
  };
  const grid=`<div class="character-grid">${g.prompt.four.map(item).join('')}</div>`;
  return closed?grid+result:`<form data-form="answer" class="poke-four">${grid}<div class="answer-form"><div class="form-actions"><span class="subtle">${t('2,000 for the name, 500 for the generation.')}</span><div>${btn('giveup',t('Give up'),'ghost small')}<button class="btn" type="submit">${t('Check answers')}</button></div></div></div></form>`;
}
const portrait=(g,cls='')=>`<div class="poke-portrait ${cls}"><img src="${esc(runtimeConfig.mediaUrl+'/media/'+g.prompt.artwork)}" width="475" height="475" alt="${g.reveal?esc(g.reveal.name):t('The Pokémon to name. If you don’t see it, reload the page.')}"></div>`;
// A hint rules types out. They stay in their place, greyed, so the others don't move.
let allTypes=null;
function typeButtons({name,choices}){
  if(allTypes?.name!==name||allTypes.choices.length<choices.length)allTypes={name,choices};
  return allTypes.choices.map(type=>[t(type),type]).sort(([a],[b])=>a.localeCompare(b,locale())).map(([label,type])=>`<button type="button" data-type="${type}" aria-pressed="false"${choices.includes(type)?'':' disabled'}>${label}</button>`).join('');
}
const screens={
  dexle,
  silhouette:g=>portrait(g,g.reveal?'':'is-dark'),
  zoom:g=>portrait(g,g.reveal?'':'is-zoom'),
  character:g=>g.prompt.text?stage('character',`<blockquote class="poke-entry">${esc(g.prompt.text)}</blockquote>`):portrait(g),
  entry:g=>stage('entry',`<blockquote class="poke-entry">${esc(g.prompt.text)}</blockquote>`),
  clues:g=>stage('clues',facts([[t('Generation'),g.prompt.generation],[t(g.prompt.types.length>1?'Types':'Type'),typeList(g.prompt.types)],[t('Height'),fmt(g.prompt.heightM)+' m'],[t('Weight'),fmt(g.prompt.weightKg)+' kg']])),
  stats:g=>stage('stats',`<dl class="poke-stats">${STATS.map(([key,label])=>`<div data-stat="${key}"><dt>${t(label)}</dt><dd>${g.prompt.stats[key]}</dd><i aria-hidden="true" style="--value:${Math.max(2,g.prompt.stats[key]/statTop(g.prompt.stats)*100).toFixed(1)}%"></i></div>`).join('')}</dl><p>${t(g.prompt.types.length>1?'Types':'Type')}: <strong>${typeList(g.prompt.types)}</strong></p>`,statChart(g.prompt.stats)),
  evolution:g=>stage('evolution',`<h2 class="poke-prompt">${t('What does <span>{name}</span> evolve into?',{name:esc(g.prompt.name)})}</h2>`),
  types:(g,closed,hints)=>`${stage('types',`<h2 class="poke-prompt">${t('Which types does <span>{name}</span> have?',{name:esc(g.prompt.name)})}</h2>`)}${closed?'':hintButtons('types',g,hints)}${closed?'':`<form data-form="answer" class="answer-form poke-type-form"><fieldset class="poke-types"><legend>${t('Choose one or two types')}</legend>${typeButtons(g.prompt)}</fieldset><div class="form-actions"><span class="subtle">${t('{n} points available',{n:fmt(available('types',g))})}</span><div>${btn('giveup',t('Give up'),'ghost small')} <button class="btn" type="submit">${t('Check answer')}</button></div></div></form>`}`
};
function answerLine(id,g){
  const r=g.reveal;
  if(!r||r.four)return '';
  const answer=id==='types'?typeList(r.types):id==='evolution'?r.accepted.reduce((a,b)=>t('{a} or {b}',{a,b})):r.name;
  const others=['clues','stats'].includes(id)?r.accepted.filter(n=>n!==r.name):[];
  return `${answer?`<p>${t('The answer:')} <strong>${esc(answer)}</strong></p>`:''}${others.length?`<p class="subtle">${t('Also correct: {names}',{names:esc(others.join(', '))})}</p>`:''}${r.given&&(r.partial||!g.scores[g.index])?`<p class="subtle">${t('Your answer: {answer}',{answer:esc(r.given)})}</p>`:''}`;
}
function verdict(id,g){
  const dle=id==='dexle'&&mode==='daily';
  const score=g.scores[g.index],next=mode!=='loop'&&nextOpen();
  return `<div class="result ${score?'':'wrong'}" role="status"><strong>${t(g.reveal.partial?'Partly right':score?'Nice work!':'Question complete')}</strong><div class="result-score">${t('{n} points',{n:fmt(score)})}</div>
    ${answerLine(id,g)}
    ${g.done?`<p style="margin-top:8px">${t('Category complete: {points} / {max} points.',{points:fmt(gamePoints(g)),max:fmt(gameMax(id,g))})}</p>${dle?dleActions('bonus'):''}<div class="result-actions">${dle&&!next?'':mode==='loop'?btn('next-round',t('⟳ Next loop round')):next?btn('play:'+next.id,t('Next: {name} →',{name:t(next.name)})):mode==='infinity'?btn('next-round',t('↻ New loop')):btn('overview',t('See your result →'))}${(next||mode==='infinity')&&!dle?btn('overview',t('Overview'),'ghost'):''}${id==='dexle'?btn('share-dexle',t('Copy grid'),'ghost'):''}</div>`:btn('continue',t('Next question'))}</div>`;
}
// One question with its form, or with its result. Also used by duels, rooms and Hardcore.
// hints: false for none, or a text that explains why they are closed.
function question(id,g,{result='',hints=true}={}){
  const closed=!!(result||g.reveal),top=id==='dexle';
  if(g.prompt.four)return fourView(g,closed,result);
  return `${top?result:''}${top&&result&&g.done&&mode==='daily'?reviewPanel(`${highlights(g.guesses.map(x=>({n:x.attempt,score:daily.clueMatches(x.feedback)})))}${dexle(g)}${yourResult(id,g)}`):screens[id](g,closed,hints)}${top?'':closed?result:id==='types'?'':hintButtons(id,g,hints)+answerForm(id,g)}`;
}
/** Every question of a finished category, in a finished Daily and the archive with the share of players that got it. */
function yourResult(id,g){
  if(!g.review)return '';
  const line=i=>mode==='archive'||(mode==='daily'&&allDone(session))?compare.question(mode==='archive'?day:result.day,id,i,g.scores[0]?g.guesses.length:0):'';
  if(id==='dexle')return line(0);
  return `<section class="your-result"><h2>${t('Your result')}</h2><ol>${g.review.map((r,i)=>`<li><span class="difficulty ${r.level.toLowerCase()}">${t(r.level)}</span><span><strong>${esc(r.answer)}</strong>${(r.score&&!r.partial)||!r.given?'':`<small>${r.given===t('No answer')?r.given:t('Your answer: {answer}',{answer:esc(r.given)})}</small>`}</span><strong>${fmt(r.score)}</strong>${line(i)}</li>`).join('')}</ol></section>`;
}
function game(id){
  const c=games[id],g=session.games[id],level=g.levels[g.index];
  const restart=mode==='loop'&&!g.done?t('↻ New loop'):mode==='infinity'&&!allDone(session)&&Object.values(session.games).some(started)?t('↻ Fresh round'):'';
  return `<section class="poke-game" data-mode="${mode}">${toolbar(id)}
    <div class="game-heading" data-category="${id}"><div>${mode==='loop'?'':`<span class="mode-label">${icon(id)} ${t(c.name)}</span>`}<h1>${t(isPerson(id,g)?'Who is this?':id==='character'&&!g.prompt.four?'Which Pokémon is this?':c.verb)}</h1>
      <p class="subtle round-meta">${id==='dexle'?t('Guess {n} / {total}',{n:g.attempt,total:GUESSES}):t('Question {n} / {total}',{n:g.index+1,total:g.total})} <span class="difficulty ${level.toLowerCase()}">${t(level)}</span>${mode==='infinity'?` <span class="infinity-streak">${t('Infinity streak')} <strong>${fmt(result.streak.current)}</strong></span>`:''}</p></div><div class="game-heading-actions">${restart?btn('restart',restart,'ghost small round-restart'):''}${rulesButton()}</div></div>
    <div class="game-layout"><section class="game-panel" data-category="${id}" aria-label="${t(c.name)}">${question(id,g,{result:g.reveal?verdict(id,g):''})}${g.done&&!(id==='dexle'&&mode==='daily'&&g.reveal)?yourResult(id,g):''}</section></div></section>`;
}
/** "How to play" opens over the page, as in the other Loops. #help itself still shows it as a page. */
function showHelp(){
  document.body.insertAdjacentHTML('beforeend',`<dialog id="help-dialog" aria-labelledby="help-title"><div class="dialog-head"><h2 id="help-title">${t('How to play')}</h2><button type="button" value="close" aria-label="${t('Close dialog')}">×</button></div>${info('help')}</dialog>`);
  const dialog=document.querySelector('#help-dialog');
  dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('button'))dialog.close();});
  dialog.addEventListener('close',()=>dialog.remove());
  addEventListener('hashchange',()=>dialog.close(),{once:true});
  dialog.showModal();
}
document.addEventListener('click',e=>{
  if(!e.target.closest('a[href="#help"]')||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
  e.preventDefault();
  showHelp();
});
function info(part=''){
  const p=text=>`<p>${t(text)}</p>`,h=text=>`<h2>${t(text)}</h2>`;
  const pages={
    help:()=>`${CATEGORIES.map(c=>h(c.name)+p(c.description)).join('')}
      ${h('Points')}${p('A Daily is worth 100,000 points: 30,000 each in Pokédex entry and Characters, 15,000 each in Silhouette and Zoom, and 10,000 in Dexle. The three questions of a category are all worth the same. In Characters each question has four Pokémon. Each name brings 2,000 points and each generation 500. The other categories with three questions have two hints for each. A hint takes a quarter off its points. In Dexle the first three guesses are free, then each one costs 500.')}
      ${h('More categories')}<p>${t('{names} are only in the Category loop. Most of them can also be the Daily bonus. They don’t count for the leaderboard.',{names:[...LOOP_CATEGORIES,...MORE_CATEGORIES].map(c=>t(c.name)).join(', ')})}</p>
      ${h('Daily bonus')}${p('One extra game a day for signed-in players, from a different category each day. Each right answer pays 50 Loop Shards and each hint costs 15. A partly right order in Sort pays 25. Higher or lower gives you three lives and pays 50 at 5, 10 and 15 right. Your score, leaderboard place and streak don’t change.')}
      ${h('Challenges')}${p('Each generation pack has five questions, one from each category. Together they are worth 40,000 points. There is no time limit. Hardcore has five hard questions, no clues and fifteen seconds for each (sixty for Dexle). You need an account for it. Challenges don’t change your streak or shards.')}
      ${h('Multiplayer')}${p('In a ranked Duel, two players get the same five medium questions. The higher score wins, and both ratings change. A Party room lets up to eight players answer the same round, each for themselves. In Co-op Infinity the team shares one answer and eight hints. You need an account for all three.')}
      ${h('Good to know')}${p('Questions use each Pokémon’s standard form. If an evolution splits, any direct evolution counts. If several Pokémon match the facts shown, each of them is correct. Accents and punctuation are optional.')}
      ${h('Keyboard')}<p>${t('Enter checks your answer. 1 and 2 open the hints, N or → goes on, and ? shows the rules.')}</p>`,
    legal:()=>`${p('Pokémon facts come from <a href="https://github.com/PokeAPI/pokeapi">PokéAPI</a> under its <a href="data/POKEAPI-LICENSE.md">license</a>. The Pokémon pictures come from the <a href="https://github.com/PokeAPI/sprites">PokéAPI sprite collection</a> and belong to Nintendo, Creatures Inc. and GAME FREAK inc. The game covers come from <a href="https://www.igdb.com/">IGDB</a> and belong to their publishers. All other pictures are original drawings by Daily Loops.')}
      ${p('Unofficial fan quiz, not affiliated with Nintendo, Creatures Inc., GAME FREAK inc. or The Pokémon Company. Pokémon and Pokémon character names are trademarks of Nintendo.')}<p><a href="https://dailyloops.net/legal.html">${t('Daily Loops legal information')}</a></p>`,
    privacy:()=>`${p('PokeLoop stores progress, appearance and sign-in information in your browser. The shared Daily Loops Supabase project grades answers and saves signed-in games, scores and items. Fonts and drawings come from this site. Pokémon pictures in questions come through our server at Cloudflare, or at Supabase if Cloudflare is unavailable. In the Media pool they load directly from the image service wsrv.nl, and game covers from images.igdb.com. Both see your IP address.')}<p>${keyed('reminder.privacy')}</p><p><a href="https://dailyloops.net/privacy.html#games">${t('Daily Loops privacy notice')}</a></p>`,
  };
  if(part)return pages.help();
  if(mode==='help')return `<section class="panel poke-narrow poke-help"><h1>${t('How to play')}</h1>${pages.help()}</section>`;
  const tabs=[['privacy',t('Privacy')],['legal',t('Data & credits')]];
  return `<section class="policy-heading"><h1>${tabs.find(([id])=>id===mode)[1]}</h1></section><nav class="policy-nav" aria-label="${t('Privacy')}">${tabs.map(([id,label])=>
    `<a href="#${id}"${id===mode?' aria-current="page"':''}>${label}</a>`).join('')}</nav><article class="panel policy-copy">${pages[mode]()}</article>`;
}
function challenges(){
  const runs=packRuns();
  return `<div class="toolbar poke-toolbar">${modeTabs()}</div><section class="community-intro"><h1>${t('Themed packs & Hardcore')}</h1><p class="subtle">${t('Five questions per run. Your best score counts.')}</p></section>
    <div class="challenge-grid">${hardcore.card(hardcoreRun)}${PACKS.map(p=>{
      const r=runs[p.id],running=r&&r.done<CATEGORIES.length;
      return `<article class="challenge-card${running?' is-running':''}"><div><h2>${t(p.name)}</h2><p>${t(p.region)} · ${p.size} Pokémon</p>
        <p class="challenge-meta">${r?.best!=null?t('Best: {n} points',{n:fmt(r.best)}):running?'':t('Not played yet')}${running?`${r.best!=null?' · ':''}<strong>${t('In progress')}</strong>`:''}</p></div>
        <div class="challenge-card-actions">${btn('pack:'+p.id,running?`${t('Continue')} · ${r.done}/${CATEGORIES.length}`:t(r?'See result':'Play'),'small')}${r?btn('pack-new:'+p.id,t(running?'Restart':'Play again'),'ghost small'):''}${btn('leaderboard?type=challenges&board='+p.id,t('Leaderboard'),'ghost small')}</div></article>`;
    }).join('')}</div>`;
}
function render(){
  if(mode==='shop')return finish(shop.view());
  if(mode==='rewards')return finish(shop.rewardsView());
  if(mode==='bonus')return finish(`<div class="toolbar poke-toolbar">${modeTabs()}</div>${bonus.view()}`);
  if(mode==='library')return finish(library.view());
  if(mode==='leaderboard')return finish(leaderboard.view());
  if(mode==='statistics'){finish(statistics.view());return statistics.afterRender();}
  if(mode==='wrapped')return finish(wrapped.view());
  if(mode==='friends')return finish(friends.view()+'<dialog id="dialog" aria-labelledby="dialog-title"></dialog>');
  if(['rooms','duel'].includes(mode))return finish(social.view());
  if(mode==='hardcore')return finish(`<div class="toolbar poke-toolbar">${modeTabs()}</div>${hardcore.view()}`);
  if(account.pages.includes(mode))return account.page();
  if(pages.includes(mode))return finish(info());
  if(mode==='challenges')return finish(challenges());
  if(mode==='archive'&&!selected)return finish(archivePage());
  finish(extras.has(selected)?extraGame(selected):selected?game(selected):home());
}
const resetDelay = Math.random() * 20000;
let nextStreakCheck = 0;
function clock(){
  if (document.hidden || Date.now() % 86400000 < resetDelay) return;
  if (mode === 'bonus' && !busy && bonus.rollover()) return;
  if (user && !busy && mode !== 'daily' && streaks?.daily?.day !== dayKey() && Date.now() >= nextStreakCheck) {
    nextStreakCheck = Date.now() + 60000;
    loadStreaks();
  }
  const timer=document.querySelector('#reset');
  if(mode==='daily'&&result?.day&&result.day!==dayKey()&&!busy)return load();
  if(!timer)return;
  timer.innerHTML=plainDay(dayKey())+' (UTC) · <strong>'+t('Resets in {time}',{time:new Date(86400000-Date.now()%86400000).toISOString().slice(11,19)})+'</strong>';
}
function parseRoute(){
  const [path,query]=location.hash.slice(1).split('?'),[page,id]=path.split('/'),params=new URLSearchParams(query);
  selected=page==='game'&&(Object.hasOwn(games,id)||extras.has(id))?id:'';
  mode=extras.has(selected)?'loop':selected?params.get('mode'):{challenge:'challenges',stats:'statistics',room:'rooms',pokedex:'library'}[page]||page;
  // An old link to a category that has left the loop opens the overview.
  if(!playable.includes(mode)&&(selected||!(pages.includes(mode)||['challenges','hardcore'].includes(mode))))mode='daily';
  if(mode==='pack'){
    pack='gen-'+params.get('gen');
    if(!packById(pack)){mode='challenges';selected='';}
  }
  if(mode==='leaderboard')leaderboard.route(params);
  if(mode==='library')library.route(params);
  lastDay=day;
  day=mode==='archive'&&params.get('day')||'';
  if(mode==='archive'&&!archive.has(day)){
    if(day||selected)notify('That day is not in the archive. Choose one from the list.');
    if(location.hash!=='#archive')history.replaceState(null,'','#archive');
    day=selected='';
  }
}
/** The account's streaks. Says once when a streak freeze was used. */
async function loadStreaks(){
  const owner=user;
  let next;
  try{next=await cloud.api('/api/streaks');}catch{return;}
  if(user!==owner)return;
  streaks=next;
  const used=streaks.daily.freeze?.lastUse,seen=used&&user.username+' '+used.id;
  if(!used?.streak||read('freeze-seen')===seen)return;
  save('freeze-seen',seen);
  notify(t('A streak freeze saved your {n}-day streak',{n:fmt(used.streak)}));
}
/** One request loads the round or makes one move. */
async function play(data={}){
  const key=slot(),guestDaily=mode==='daily'&&!user;
  const next=await cloud.api('/api/play',{mode,day,pack:mode==='pack'?pack:undefined,category:selected||undefined,round:result?.round,token:read(key),profile:guestDaily?read('profile'):undefined,...data});
  if(next.token)save(key,next.token);
  // The account has carried on with what this browser played signed out.
  else if(mode==='daily'&&read(key))save(key,undefined);
  if(next.profile){save('profile',next.profile);save('shards',String(next.guestStats.shards));save('streak',JSON.stringify([dayKey(),next.guestStats.streak,next.guestStats.lastDay]));}
  if(next.mode==='pack'){
    const run={done:completedCount(next.session),best:next.best};
    if(user)runs[pack]=run;
    else save('packs',JSON.stringify({...packRuns(),[pack]:run}));
  }
  return next;
}
function accept(next){
  result=next;session=next.session;
  if(mode==='archive')archive.remember(day,session);
  else if(mode==='daily'&&!user)archive.remember(next.day,session,true);
  if(['daily','infinity'].includes(mode))rounds.remember(mode,session,mode==='daily'?next.day:'');
  if(next.rewards)shop.update(next);
}
/** While the next page loads, this one stays on screen, out of use, and the mode tabs already show the new choice. */
function holdPage(){
  const main=root.querySelector('main');
  // After signing in or out nothing of the old page may stay.
  if(!main||drawnFor!==user||main.querySelector('dialog[open]'))return false;
  for(const part of main.children)if(!part.querySelector('.mode-tabs')&&!part.matches('.mode-tabs')){part.inert=true;part.classList.add('is-held');}
  for(const row of main.querySelectorAll('.mode-tabs,.dn-modes')){
    const chosen=row.querySelector(`[data-action="mode-${mode}"]`);
    if(chosen)for(const button of row.children){
      button.classList.toggle(row.matches('.dn-modes')?'on':'selected',button===chosen);
      button.setAttribute('aria-pressed',String(button===chosen));
    }
  }
  return true;
}
/** `keep`: the old page stays until the new one is here. `quiet`: the same page again in another language. It stays on screen with everything typed until the new texts are here. */
async function load(quiet=false,keep=false){
  const v=++version,held=document.activeElement?.id;
  const from=mode,before=selected;
  parseRoute();
  // Going from one category to the next: the last answer already brought the whole Daily along.
  const known=!quiet&&!user&&mode==='daily'&&selected!==before&&result?.mode==='daily'&&result.token&&result.token===read(slot())&&result.day===dayKey()&&result;
  if(!quiet){
    result=session=undefined;
    if(!keep||!holdPage())finish(skeleton('cards',t('Loading…')));
  }
  try{
    // The counters in the header are needed on every page. A failure must not block the page itself.
    const header=user&&Promise.all([
      mode!=='shop'&&shop.balance()===undefined&&shop.load().catch(()=>{}),
      (streaks?.daily?.day===dayKey() && !['rewards','statistics','archive'].includes(mode)) || loadStreaks(),
      mode==='account'&&reminders.refresh(),
      // Once per visit, after a page where something may have been unlocked, and wherever achievements are shown.
      (!achievements.known()||mode==='statistics'||mode!==from&&['rooms','duel','hardcore','pack','shop','friends'].includes(from))&&achievements.load()
    ]);
    if(mode==='shop')await shop.load();
    else if(mode==='leaderboard')await leaderboard.load();
    else if(mode==='statistics')await rounds.load();
    else if(mode==='wrapped')await wrapped.load();
    else if(mode==='friends')await friends.load();
    else if(liveGame())await liveGame().load();
    else if(mode==='challenges'&&user)({packs:runs,hardcore:hardcoreRun}=await cloud.api('/api/packs'));
    else if(extras.has(selected)){
      const ready=await extras.load(selected);
      if(v!==version)return;
      ready();
    }else if(mode==='archive'&&!day)await archive.load().catch(()=>notify('Your Daily results could not be loaded.'));
    else if(playable.includes(mode)&&(mode!=='loop'||selected)){
      const next=known||await play();
      if(v!==version)return;
      accept(next);
    }
    await header;
    if(v!==version)return;
    if(quiet)return redraw(render);
    render();
    scrollTo(0,0);
    // Keep the keyboard where it was: on the day you came from, or on the link to the next one.
    if(mode==='archive'&&!selected)document.getElementById(day?held:'day-'+lastDay)?.focus();
  }catch(error){
    if(v!==version)return;
    // The start page needs nothing from the server. Every other page does.
    const start=mode==='daily'&&!selected;
    finish(`<section class="panel" role="alert"><p>${esc(translateMessage(error.message))}</p>${start?'':`${btn('reload',t('Retry'))} ${btn('home',t('Home'),'ghost')}`}</section>${start?home():''}`);
  }
}
async function restartPack(id){
  const run=packRuns()[id],running=run&&run.done<CATEGORIES.length;
  if(running&&!confirm(t('Start this pack over? Your current run will be lost.')))return;
  const key='play:pack:'+id,ask={mode:'pack',pack:id},now=await cloud.api('/api/play',{...ask,token:read(key)});
  // Someone may have finished or restarted it in another tab meanwhile, so ask for what fits its current state.
  const next=await cloud.api('/api/play',{...ask,token:now.token,round:now.round,action:allDone(now.session)?'next-round':'restart'});
  if(next.token)save(key,next.token);
  goto('pack?gen='+packById(id).generation);
}
/** Throws the open round away. A new loop has nothing to lose until something was answered. */
async function restartRound(){
  const infinity=mode==='infinity';
  if(infinity?!confirm(t('Start a fresh Infinity round? This round is thrown away and your streak starts over.')):started(session.games[selected])&&!confirm(t('Start a new loop? Your progress in this round will be lost.')))return;
  await submit('restart');
  if(infinity)goto('infinity');
}
/** A new Infinity round opens its first category, without a stop at the overview. */
function playFirst(){
  const first=categoriesOf(session)[0].id;
  if(selected!==first)goto(currentURL(first));
}
async function submit(action,value){
  const v=version;
  let next;
  try{next=await play({action,value,step:session.games[selected]?.step});}
  catch(error){
    if(/another tab|new Daily/i.test(error.message)){notify(error.message);await load();return;}
    throw error;
  }
  if(v!==version)return;
  accept(next);
  const said=(next.earned||next.unlocked?.length)&&achievements.announce(next.unlocked,next.earned?`${translateMessage(next.earnedReason)} +${fmt(next.earned)} Loop Shards.`:'');
  // A hint leaves what was typed.
  if(action==='hint')return redraw(render);
  render();
  const g=session.games[selected];
  if(!g)return;
  if(user&&allDone(session)&&['daily','infinity'].includes(mode))loadStreaks();
  if(user&&allDone(session)&&mode==='daily')achievements.load(said||'');
  if(g.done&&action!=='skip')shopCelebrate(user);
  const wide=matchMedia('(min-width:700px)').matches;
  (g.reveal?root.querySelector('.result .btn'):wide?root.querySelector('.poke-game input'):null)?.focus({preventScroll:true});
  if(g.reveal)root.querySelector('.result').scrollIntoView({block:'nearest'});
}
// How a copied result names the round.
const roundName=()=>result.day?plainDay(result.day):mode==='pack'?t(packById(pack).name):t('Round {n}',{n:fmt(session.number)});
async function copy(text){
  try{await navigator.clipboard.writeText(text);notify('Copied.');}
  catch{notify('Copying is blocked in this browser.');}
}
async function run(task){
  if(busy)return;
  root.setAttribute('aria-busy','true');
  try{await (busy=task());}catch(error){account.error(translateMessage(error.message));}
  finally{busy=null;root.removeAttribute('aria-busy');}
}
function bonusShown(){return mode==='bonus'||(mode==='daily'&&!selected);}
/** What is not drawn again with the page: its title and the names behind the suggestions. In German the English ones count as well. */
function setTexts(){
  document.title=t('PokeLoop · Daily Pokémon quiz with Pokédex entry, Characters, Silhouette, Zoom and Dexle');
  names.name=answerSearch(pokemon.map(({name,aliases})=>{
    const shown=t(name),[first,...others]=spellings(shown);
    return {name:first,aliases:shown===name?aliases:[...others,name,...aliases]};
  }));
  names.people=answerSearch(PEOPLE.map(p=>({name:p.names[locale()]||p.name,aliases:[p.names.en,p.names.de,...p.aliases]})));
}
async function changeLanguage(code){
  // A move that is under way comes first, or its answer would be lost.
  await busy?.catch?.(()=>{});
  try{await saveLanguage(code);}
  catch{notify('This language could not be loaded. Check your connection.');return redraw(render);}
  setTexts();
  if(user)await (bonusShown()?bonus.load():bonus.reset());
  await load(true);
  offerLanguage();
}
root.addEventListener('click',e=>{
  const type=e.target.closest('[data-type]');
  if(type){
    const on=type.getAttribute('aria-pressed')==='true';
    if(!on&&root.querySelectorAll('[data-type][aria-pressed=true]').length>1)return notify('Choose up to two types.');
    return type.setAttribute('aria-pressed',String(!on));
  }
  const action=e.target.closest('[data-action]')?.dataset.action;
  if(!action)return;
  e.preventDefault();
  if(action==='loops')location.href='https://dailyloops.net/';
  else if(action==='dle-review')return toggleDleReview();
  else if(action==='home')goto('daily');
  else if(action==='reload')load();
  else if(action.startsWith('mode-')){
    const to=action.slice(5);
    // The mode you are already in leads back to its overview; another mode keeps the category open.
    const now=['pack','hardcore'].includes(mode)?'challenges':mode,playing=Object.hasOwn(games,selected)&&['daily','infinity','loop'].includes(to);
    goto(to===now?to==='archive'&&selected?currentURL():to:playing?`game/${selected}?mode=${to}`:to);
  }
  else if(action.startsWith('play:'))goto(currentURL(action.slice(5)));
  else if(action.startsWith('pack:'))goto('pack?gen='+packById(action.slice(5)).generation);
  else if(action.startsWith('pack-new:'))run(()=>restartPack(action.slice(9)));
  else if(action==='overview')goto(currentURL());
  else if(action==='archive-more'){
    const first=archive.more();
    render();
    document.getElementById('day-'+first)?.focus();
  }
  else if(action==='rules')showRules(selected||liveGame().category(),mode);
  else if(liveGame()&&['giveup','hint','skip'].includes(action))run(()=>liveGame().move(action));
  else if(action==='hardcore')goto('hardcore');
  else if(action.startsWith('hardcore:'))run(()=>hardcore.action(action));
  else if(/^(room|duel):/.test(action))run(()=>social.action(action));
  else if(action==='close-dialog')root.querySelector('#dialog')?.close();
  else if(action.startsWith('friend:')){if(!action.startsWith('friend:remove')||confirm(t('Remove this friend?')))run(()=>friends.action(action));}
  else if(statistics.action(action));
  else if(action.startsWith('extra:'))run(()=>extras.action(action));
  else if(mode==='bonus'&&action==='giveup')run(()=>bonus.typed('giveup'));
  else if(extras.has(selected)&&action==='giveup')run(()=>extras.send('giveup'));
  else if(action==='next-round')run(async()=>{await submit('next-round');if(mode==='infinity')playFirst();scrollTo(0,0);});
  else if(action==='restart')run(restartRound);
  else if(['giveup','continue','hint','skip'].includes(action))run(()=>submit(action));
  else if(action==='share')copy(`PokeLoop · ${roundName()}\n${categoriesOf(session).map(c=>t(c.name)+': '+fmt(gamePoints(session.games[c.id]))).join('\n')}\n${fmt(totalScore(session))} / ${fmt(sessionMax(session))}\nhttps://dailyloops.net/PokeLoop/`);
  else if(action==='share-dexle'){
    const g=session.games.dexle,mark=v=>v?'🟩':'⬜';
    copy(`PokeLoop · Dexle ${roundName()} · ${g.scores[0]?g.attempt:'X'}/${GUESSES}\n`+
      g.guesses.map(({feedback:f})=>[!f.generation,f.types.some(Boolean),!f.height,!f.weight,!f.total].map(mark).join('')).join('\n')+'\nhttps://dailyloops.net/PokeLoop/');
  }
  else if(action.startsWith('wrapped-'))run(()=>wrapped.action(action));
  else if(action==='daily-reminder')run(()=>reminders.toggle());
  else if(account.handles(action))run(()=>account.action(action));
  else if(action.startsWith('bonus:'))run(()=>bonus.action(action));
  else if(action.startsWith('board:'))leaderboard.action(action);
  else if(action.startsWith('leaderboard'))goto(action);
  else if(action.startsWith('shop:'))run(()=>shop.action(action));
  else if([...pages,'daily'].includes(action))goto(action);
});
root.addEventListener('submit',e=>{
  e.preventDefault();
  const kind=e.target.dataset.form;
  if(e.target.dataset.friendsForm)return run(()=>friends.submit(e.target));
  if(['room-join','duel-invite'].includes(kind))return run(()=>social.submit(e.target));
  if(kind!=='answer')return run(()=>account.submit(e.target));
  if(mode==='bonus')return run(()=>bonus.typed('answer',e.target.elements.answer.value));
  if(extras.has(selected))return run(()=>extras.send('answer',e.target.elements.answer.value));
  const picked=[...root.querySelectorAll('[data-type][aria-pressed=true]')].map(b=>b.dataset.type);
  const {answer,generation}=e.target.elements,four=[...e.target.querySelectorAll('.character-item')].map(item=>({name:item.querySelector('input').value,generation:Number(item.querySelector('select').value)||null}));
  const value=four.length?four:e.target.querySelector('.poke-types')?picked:generation?{name:answer.value,generation:Number(generation.value)}:answer.value;
  run(()=>liveGame()?liveGame().move('answer',value):submit('answer',value));
});
root.addEventListener('change',({target})=>{
  if('language' in target.dataset)return changeLanguage(target.value);
  if(leaderboard.change(target))return;
  if(mode==='statistics'&&statistics.change(target))return;
  if(target.id==='friends-day')return target.validity.valid&&run(()=>friends.selectDay(target.value));
  if(target.id==='loop-picker')goto(`game/${target.value}?mode=loop`);
});
attachShortcuts(root);
for(const type of ['pointerover','click'])document.addEventListener(type,({target})=>pointStat(target));
setInterval(clock,1000);
document.addEventListener('visibilitychange', async () => {
  if (!document.hidden && user && !busy) {
    await loadStreaks();
    if (!busy && !document.hidden && ((mode === 'daily' && result?.day === dayKey() && !selected) ||
        mode === 'stats' || mode === 'statistics' || (mode === 'archive' && !day))) render();
  }
});
setInterval(()=>{social.tick();hardcore.tick();},500);
try{
  const signingIn=account.start();
  signingIn.catch(()=>{});
  ({pokemon}=await packedData(document.querySelector('#pool-data').href));
  setTexts();
  bindSuggestions(root,names);
  await signingIn;
  addEventListener('hashchange',()=>load(false,true));
  addEventListener('online', () => { if (!busy && mode === 'daily') load(); });
  await load();
  if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
}catch(error){addEventListener('online',()=>location.reload(),{once:true});root.textContent=t('Could not load PokeLoop.')+' '+translateMessage(error.message);}

// Send only a fixed error category. Never send text, URLs, credentials or answers.
const sentErrors = new Set();
window.addEventListener('loop-network', e => reportClientError(e.detail));
function reportClientError(kind) {
  if (!cloud.signedIn || sentErrors.has(kind)) return;
  sentErrors.add(kind);
  cloud.api('/api/client-error', {kind}).catch(()=>{});
}
window.addEventListener('error', event=>{
  // Cloudflare (worker/index.js) serves the pictures. If it cannot, the server of the game opens the same links.
  const src=event.target instanceof HTMLImageElement&&event.target.getAttribute('src');
  if(src&&src.startsWith(runtimeConfig.mediaUrl+'/media/'))event.target.src=runtimeConfig.functionUrl+src.slice(runtimeConfig.mediaUrl.length);
  if(event.target instanceof HTMLMediaElement || event.target instanceof HTMLImageElement) reportClientError('media');
  else if(event instanceof ErrorEvent) reportClientError('script');
}, true);
window.addEventListener('unhandledrejection',()=>reportClientError('promise'));

connectInbox(cloud,()=>user);

cardLook(()=>user?.slots);
