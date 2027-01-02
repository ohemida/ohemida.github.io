import {mountSettings} from './shared/assets/settings.js';
import {packedData} from './shared/assets/packed-data.js';
import {cardLook} from './shared/assets/story-card.js';
import {connectInbox} from './shared/assets/player-tools.js';
import {guestHeader as readguestHeader} from './assets/account-progress.js';
import {createGameNavigation} from './assets/game-navigation.js';
import {createDleView} from './assets/dle-view.js';
import {dleActions, reviewPanel, toggleDleReview, highlights, celebration} from './shared/assets/daily-ui.js';
import * as daily from './shared/assets/daily-model.js';
import {GEODLE_GUESSES, CATEGORIES, MORE_CATEGORIES, ARCHIVE_START, animeIndex, inGerman, inEnglish, dayKey, totalScore, completedCount, sessionCategories, shareGeodle} from './core.js';
import {footerLanguage,initLanguage,language,languageSelect,locale,offerLanguage,plainDay,saveLanguage,t,translateMessage} from './shared/assets/i18n.js';
import {dnHeader,dnHero,designButton,initDesign,setShards} from './shared/assets/design-next.js';
import {runtimeConfig} from './assets/runtime-config.js';
import {createCloudRuntime} from './shared/assets/cloud-runtime.js';
import {backgroundSection} from './shared/assets/background.js';
import {createLibrary} from './assets/library-ui.js';
import {createShop,shopProfile,shopCelebrate} from './shop-ui.js';
import {avatarMarkup} from './assets/avatar.js';
import {createStatistics,captureRound,recordActivity} from './shared/assets/statistics.js';
import {createStatisticsLayout} from './assets/statistics-layout.js';
import {achievementsPanel,achievementNotice} from './assets/achievements-ui.js';
import {createChallengeUI} from './shared/assets/challenge-ui.js';
import {HARDCORE,packs} from './assets/themed-packs.js';
import {createLeaderboard} from './shared/assets/leaderboard-ui.js';
import {THEMES,bannerClass,nameMarkup} from './assets/cosmetics.js';
import {createFriends} from './shared/assets/friends-ui.js';
import {createFriendsRanking} from './assets/friends-ranking.js';
import {skeleton} from './shared/assets/skeleton.js';
import {createBonusUI} from './shared/assets/bonus-ui.js';
import {createExtraUI,EXTRA_ICONS} from './shared/assets/extra-ui.js';
import {createArchive,dayName,modeTitle,streakPanel,supportBox} from './shared/assets/home-panels.js';
import {createDailyCompare} from './assets/daily-compare.js';
import {createReminderSettings} from './shared/assets/reminders.js';
import {createWrappedUI} from './shared/assets/wrapped-ui.js';
import {t as keyed} from './assets/i18n.js';
import {sameWeights} from './assets/loop.js';
import {showRules} from './assets/rules-ui.js';
import {attachShortcuts} from './assets/shortcuts.js';
import {bindSuggestions} from './assets/geo-suggestions.js';
import {play,read,save,claimGuestShards,ProgressChanged} from './storage.js';
import {roomRequest,roomsView,inviteLink,keepCode} from './social-ui.js';
import {createDuelUI} from './shared/assets/duel-ui.js';

initDesign('geoloop', THEMES.map(({id}) => id));
const cloud=createCloudRuntime(runtimeConfig), root=document.querySelector('#geo');
const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const fmt=n=>Number(n).toLocaleString(locale());
const btn=(action,label,cls='')=>`<button type="button" class="btn ${cls}" data-action="${esc(action)}">${label}</button>`;
const games=Object.fromEntries(CATEGORIES.map(c=>[c.id,c]));
const modes={daily:'Daily quiz',infinity:'∞ Infinity',loop:'⟳ Category loop',archive:'🗓 Archive'};
const rulesButton=id=>`<button type="button" class="btn ghost small" data-action="rules:${id}" aria-label="${t('Show rules')}">?</button>`;
const yesterday=()=>dayKey(new Date(Date.now()-86400000));
const social=()=>['room','duel'].includes(mode);
const art={flag:'data/flags/BRA.png',shape:'data/shapes/ITA.svg',capital:'assets/capital.svg',clues:'assets/clues.svg',geodle:'assets/globe.svg'};
let mode='daily', selected='', day='', lastDay='', result, user, busy=false, noticeTimer, version=0, source, pack, countries;
let recovering=false, setup=null;
const shop=createShop({cloud,user:()=>user,render,notify,
  refreshHeader(frameChanged,balance){
    const account=root.querySelector('.dn-account');
    if(frameChanged&&account)account.innerHTML=avatarMarkup(user.username,user.pictureUrl,esc,user.frame,{variant:'avatar'});
    if(balance!==undefined)setShards(balance);
  },
  esc,active:()=>mode==='shop',
  streak:()=>user?streaks?.daily:null,refreshStreak:loadStreaks,guestShards:()=>guestHeader().shards,streakPanel:weekPanel});
// Statistics stay on this device, separately for each account and for guests.
let streaks=null, achievements=null;
const statsKey=()=>'stats:'+(user?.id||'guest');
function statsState(){
  try{return JSON.parse(read(statsKey())||'{}')||{};}catch{return {};}
}
function recordStats(session,played){
  if(!session||!['daily','infinity'].includes(mode)||session.mode!==mode)return;
  const state=statsState();
  if(played)recordActivity(state,session);
  captureRound(state,session);
  save(statsKey(),JSON.stringify(state));
}
const pageButton=(action,label,cls='btn',extra='')=>`<button type="button" class="${cls}" data-action="${action}" ${extra}>${label}</button>`;
const achievementList=()=>achievementsPanel({unlocked:achievements,signedIn:!!user,esc,fmt});
// The files the five Loops share bring their labels in English.
const sharedButton=(action,label,...more)=>pageButton({login:'account',register:'auth-register'}[action]||action,t(label),...more);
const wrapped=createWrappedUI({token:()=>cloud.accessToken,plain:true,sameWeights,api:cloud.api,esc,fmt,button:sharedButton,render,toast:text=>notify(translateMessage(text)),view:()=>mode,user:()=>user,isAdmin:()=>!!user?.isAdmin,
  dailyBest:()=>streaks?.daily.best||0,infinityBest:()=>streaks?.infinity.best||0,achievements:()=>Object.keys(achievements||{}).length});
const reminders=createReminderSettings({user:()=>user,api:cloud.api,esc,button:sharedButton,render:redraw,inSettings:()=>mode==='account'});
const statistics=createStatistics({dailyResults:()=>user?streaks?.daily?.results:null,wrappedButton:wrapped.link,esc,fmt,achievementsView:achievementList,button:sharedButton,app:root,render,state:statsState,play:goto,
  layout:createStatisticsLayout({esc,fmt,button:pageButton,user:()=>user,streak:()=>user?streaks?.daily||{}:{current:guestHeader().streak},infinityStreak:()=>streaks?.infinity.best||0})});
const friends=createFriends({ranking:createFriendsRanking({button:pageButton}),firstDay:ARCHIVE_START,plainDay,categoryPoints:value=>value===undefined||value===null?'—':fmt(value),
  esc,fmt,button:sharedButton,render,user:()=>user,getView:()=>mode,api:cloud.api,
  toast:text=>notify(translateMessage(text)),login:()=>showAuth('login'),playDaily:()=>goto('daily')});
const boards=[HARDCORE,...packs.filter(p=>p.ranked)];
/** One question in the table after a pack or a Duel. */
function answerCell(g,id){
  const target=countries.get(g.questions[0]),given=g.answers?.[0]?.value;
  return {score:g.scores[0],correct:esc(id==='capital'&&target.capital!==target.title?target.capital+', '+target.title:target.title),given:!given||given==='Passed'?t('No answer'):esc(t(given))};
}
const challenges=createChallengeUI({api:cloud.api,user:()=>user,button:sharedButton,esc,fmt,render:renderChallenge,guests:true,
  view:()=>mode,select(){},playable:()=>true,category:id=>games[id],leaderboard:id=>goto('leaderboard?board='+id),
  question:(g,id)=>onlineQuestion(g,id,challenges.media(),!challenges.hardcore()),result:(g,id,actions)=>questionParts(id,g).reveal(actions),
  answerCell,
  finished:run=>btn('challenge:back',t('← All challenges'))+btn('challenge:start:'+run.mode,t('Play again'),'secondary')+btn('challenge:board:'+run.mode,t('Leaderboard'),'ghost')});
const duels=createDuelUI({api:cloud.api,user:()=>user,button:sharedButton,esc,fmt,render:renderDuel,
  view:()=>mode,select(){},playable:()=>true,category:id=>games[id],leaderboard:(type,time)=>goto(`leaderboard?type=${type}&time=${time}`),
  savedTime:{read:()=>read('duel-time'),save:value=>save('duel-time',value)},
  question:(g,id)=>onlineQuestion(g,id,duels.media(),true,true),answerCell,
  record:({played,wins,draws},losses)=>played===1&&t('1 game · {wins} W · {draws} D · {losses} L',{wins,draws,losses})});
const bonus=createBonusUI({extras:()=>extras,categories:MORE_CATEGORIES,loop:'GeoLoop',api:cloud.api,user:()=>user,render,active:()=>mode==='bonus'||(mode==='daily'&&!selected),esc,btn,notify,
  paid:reply=>shop.update(reply),picture:id=>countries.get(id)?.cover||'',art:'assets/theme/compass.svg'});
const archive=createArchive({dailyResults:()=>user?streaks?.daily?.results:null,start:ARCHIVE_START,max:100000,token:day=>'archive:'+day,read,save,api:cloud.api,signedIn:()=>!!user,fmt,
  about:'Every day since {day}. Your streak, shards and leaderboard place stay the same.'});
// A finished page has no answer field that a late reply could empty.
const compare=createDailyCompare({api:cloud.api,token:()=>user?undefined:read('daily'),fmt,changed:shown=>{
  if(['daily','archive'].includes(mode)&&shown===(day||result?.day)&&!root.querySelector('#geo-guess'))render();
}});
const extras=createExtraUI({categories:MORE_CATEGORIES,rules:rulesButton,api:cloud.api,user:()=>user,render,active:id=>mode==='loop'&&selected===id,esc,btn,fmt,read,save,
  picture:id=>countries.get(id)?.cover||'',answerBox:note=>answerBox('countries',{note})});
const ties='then to more finished rounds, then to whoever played first.';
const leaderboard=createLeaderboard({friends:true,api:cloud.api,user:()=>user,active:()=>mode==='leaderboard',esc,fmt,btn,
  boards:[
    {id:'infinity',label:'∞ Infinity',streak:'Best Infinity streak',play:['mode-infinity','Play Infinity'],about:'The top 100 players by their best finished round; equal scores go to the higher best Infinity streak, '+ties},
    {id:'daily',label:'Daily quiz',streak:'Current Daily streak',play:['daily','Play the Daily'],about:'The top 100 players by their best finished Daily; equal scores go to the higher current Daily streak, '+ties},
    {id:'duel',label:'Duel',filters:false,unit:'Elo',rounds:['duel','duels'],play:['duel','Play a Duel'],about:'The top 100 players by their Elo rating; equal ratings go to the player with more wins.'},
    {id:'challenges',label:'Challenges',filters:false,play:['challenge','Open Challenges'],about:'The top 100 players by their best finished run, up to 40,000 points; equal scores go to the player with more finished runs.',
      rounds:['run','runs'],choice:{param:'board',label:'Challenge',options:boards.map(b=>[b.id,b.name]),query:id=>'mode='+id}}
  ],
  look:(p,moving)=>({avatar:avatarMarkup(p.username,p.pictureUrl,esc,p.frame,{variant:moving?'on-podium':'in-list'}),name:nameMarkup(p.username,p,esc),banner:{cls:bannerClass(p),art:''}}),
  note:'Category loop, archive days and guest games are not ranked.'});
async function applyAccount(response){
  bonus.reset();
  challenges.clear();
  duels.clear();
  shop.reset();
  friends.clear();
  compare.clear();
  wrapped.clear();
  streaks=achievements=null;
  user=response.user||null;
  setup=response.setup||null;
  if(user)await transferShards();
}
addEventListener('geoloop:temporary',()=>notify(t('Browser storage is unavailable. Progress will last only in this tab.')));
/** The account's streaks. A freeze that covered a missed day is announced once. */
async function loadStreaks(){
  const owner=user?.id;
  if(!owner)return;
  try{
    const next=await cloud.api('/api/streaks');
    if(user?.id!==owner)return;
    streaks=next;
    const used=next.daily.freeze?.lastUse;
    if(used?.streak&&read('freeze-seen:'+owner)!==used.id){
      save('freeze-seen:'+owner,used.id);
      notify(t('A streak freeze saved your {n}-day streak',{n:fmt(used.streak)}));
    }
  }catch{/* The page works without the counters. */}
}
/** After a payout: the new balance, also in the header that is on screen. */
const refreshShards=()=>cloud.api('/api/rewards').then(data=>{shop.update(data);if(user)setShards(shop.balance());},()=>{});
/** `before`: the message on screen, which stays in front of a new one. */
async function loadAchievements(before=''){
  const owner=user?.id;
  try{
    const {unlocked,granted=[]}=await cloud.api('/api/achievements');
    if(user?.id!==owner)return;
    achievements=unlocked;
    if(!granted.length)return;
    notify([before,achievementNotice(granted,fmt)].filter(Boolean).join(' '));
    refreshShards();
  }catch{/* Shown as locked until the next visit. */}
}
/** Shards, milestones and achievements that this answer has earned. */
function announce(reply){
  const unlocked=reply.unlocked||[];
  const text=[reply.earnedReason?translateMessage(reply.earnedReason):reply.earned?t('Daily complete!'):'',reply.earned&&t('+{n} Loop Shards.',{n:fmt(reply.earned)}),achievementNotice(unlocked,fmt)].filter(Boolean).join(' ');
  if(text)notify(text);
  if(user&&unlocked.length){
    achievements=null;
    refreshShards();
  }
  // Only a finished Daily earns something here. It may be the last of all five Loops.
  if(user&&reply.earned)loadAchievements(text);
}
async function transferShards(){
  try{
    const moved=await claimGuestShards(cloud);
    if(moved)notify(t('{n} guest Loop Shards moved to your account.',{n:fmt(moved)}));
  }catch{notify(t('Guest rewards are still saved. We’ll retry on your next visit.'));}
}
function notify(s){
  const n=document.querySelector('#notice');
  n.textContent=s;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>n.textContent='',4500);
}
function goto(path) {
  if(path===location.hash.slice(1) || (!path && !location.hash)) load();
  else location.hash=path;
}
const currentURL=(category='')=>category?`game/${category}?mode=${mode}${mode==='archive'?'&day='+day:''}` : mode+(mode==='archive'&&day?'?day='+day:'');
// Past rounds may have only four games. A Loop session contains just the active game.
const visibleCategories=()=>mode==='loop'||!result?.session?CATEGORIES:sessionCategories(result.session);
const iconPaths={
  ...EXTRA_ICONS,
  flag:'M5 21V4c4-5 10 5 15 0v11c-5 5-11-5-15 0',
  shape:'M4 5l5 2 6-4 5 2v14l-5-2-6 4-5-2z M9 7v14 M15 3v14',
  capital:'M2 9l10-6 10 6H2z M5 12v6 M10 12v6 M14 12v6 M19 12v6 M2 21h20',
  geodle:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M2 12h20 M12 2q-9 10 0 20 9-10 0-20',
  clues:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6 M8 10h4 M10 8v4'
};
const icon=id=>`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${iconPaths[id]}"/></svg>`;
// Guests' counters come from the Daily. Remember them for pages that don't load it.
function guestHeader(){ return readguestHeader(result, user, save, dayKey, read, yesterday); }
// Phones show the icon alone; the text stays for screen readers.
const signInButton=label=>`<button type="button" class="btn dn-signin" data-action="account" title="${esc(label)}"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3h6v18h-6M3 12h12m-5-5 5 5-5 5"/></svg><span>${esc(label)}</span></button>`;
function header(){
  const guest=guestHeader();
  return dnHeader({shop:'shop',brand:['Geo','Loop'],design:designButton(),
    nav:[['home',t('Play'),!!modes[mode]||['challenge','bonus'].includes(mode)],['stats',t('Statistics'),['stats','wrapped'].includes(mode)],['room',t('Multiplayer'),social()],['leaderboard',t('Leaderboards'),mode==='leaderboard'],['friends',t('Friends'),mode==='friends'],['shop',t('Shop'),['shop','rewards'].includes(mode)]],
    shards:user?shop.balance():guest.shards,streak:user?streaks?.daily?.current:guest.streak,
    extra:user?.isAdmin?'<a class="dn-admin-nav" href="admin.html">Admin</a>':'',
    account:(user?.isAdmin?'<a class="dn-chip dn-admin" href="admin.html">Admin</a>':'')+(user?`<button type="button" class="dn-account" data-action="account" aria-label="${t('{name}, account settings',{name:esc(user.username)})}" title="${esc(user.username)}">${avatarMarkup(user.username,user.pictureUrl,esc,user.frame,{variant:'avatar'})}</button>`:signInButton(setup?t('Finish setup'):t('Sign in')))});
}
let drawnFor;
function finish(content) {
  drawnFor=user;
  root.innerHTML=header()+`<main class="page geo-main" id="main">${content}${!user||recovering?'<dialog id="geo-account" aria-labelledby="dialog-title"></dialog>':''}</main><footer class="footer"><span>GeoLoop · Daily Loops</span><span class="policy-footer-links footer-help-links"><a href="https://dailyloops.net/">${t('All Daily Loops')}</a><a href="#library">${t('Media pool')}</a>${user?'':`<a href="#themes">${t('Themes')}</a>`}<a href="#help">${t('How to play')}</a><a href="#legal">${t('Data & credits')}</a><a href="#privacy">${t('Privacy')}</a></span>${footerLanguage(user)}</footer>`;
  mountSettings(root, t('Account'), cloud);
  clock();
}
const gamePoints=g=>g.scores.reduce((sum,n)=>sum+n,0);
const started=g=>g?.scores.length||g?.guesses.length||g?.hints?.length;
function categoryCard(c,g){
  const badge=g?.done?t('✓ Complete'):started(g)?t('In progress'):c.id==='geodle'?t('{n} guesses',{n:GEODLE_GUESSES}):t('{n} questions',{n:c.rounds});
  return `<button type="button" class="geo-card category-card hub-game-card" data-category="${c.id}" data-action="play:${c.id}">
    <img class="hub-card-art" src="${art[c.id]}" alt="" loading="lazy" decoding="async">
    <div class="card-top"><span class="category-icon">${icon(c.id)}</span><span class="badge ${g?.done?'done':''}">${badge}</span></div>
    <div class="hub-card-copy"><h3>${t(c.name)}</h3><p>${t(c.description)}</p>
    <div class="card-bottom"><span><small>${g?.done?t('{n} pts',{n:fmt(gamePoints(g))}):t('Up to {n} points',{n:fmt(c.max)})}</small></span><strong>${g?.done?t('View result'):started(g)?t('Continue'):t('Play')} <span aria-hidden="true">↗</span></strong></div></div>
  </button>`;
}
// Category loop page: the Daily's five categories, then the ones that exist only here.
const loopCard=(c,text,artwork)=>`<button type="button" class="geo-card category-card hub-game-card" data-category="${c.id}" data-action="play:${c.id}">
    <img class="hub-card-art" src="${artwork}" alt="" loading="lazy" decoding="async">
    <div class="card-top"><span class="category-icon">${icon(c.id)}</span><span class="badge">${text.badge}</span></div>
    <div class="hub-card-copy"><h3>${t('{name} loop',{name:t(c.name)})}</h3><p>${t(c.description)}</p>
    <div class="card-bottom"><span><small>${text.foot}</small></span><strong>${text.label} <span aria-hidden="true">⟳</span></strong></div></div></button>`;
function loopGrid(){
  const main=c=>loopCard(c,{badge:t(c.id==='geodle'?'1 game / round':'3 questions / round'),foot:t('Up to {n} per round',{n:fmt(c.max)}),label:t('Loop')},art[c.id]);
  return `<section class="hub-picker" aria-label="${t('Choose a category to loop')}"><div class="geo-cards category-grid loop-grid">${CATEGORIES.map(main).join('')}</div>
    <div class="more-categories" role="separator"><span>${t('More categories')}</span></div>
    <div class="geo-cards category-grid loop-grid more-grid">${MORE_CATEGORIES.map(c=>loopCard(c,extras.card(c),'assets/art/'+c.id+'.svg')).join('')}</div></section>`;
}
/** `link` replaces the panel's last button, which leads to the rewards page. */
function weekPanel(link){
  const guest=guestHeader();
  return streakPanel({streak:user?streaks?.daily:{current:guest.streak,lastDay:guest.lastDay},signedIn:!!user,btn,link,about:'Finish all five categories for +1 day and <strong>100 Loop Shards</strong>. Any score counts.',
    played:(user?!!streaks?.daily?.completedToday:guest.lastDay===dayKey())||(mode==='daily'&&!!result?.session&&completedCount(result.session)===visibleCategories().length)});
}
function homeTail(){
  return `${wrapped.banner()}<section class="hub-community"><div><h2>${t('Same games, your people')}</h2></div>
      <div>${btn('friends',t('Friends'),'secondary')}${btn('room',t('Party & Co-op'),'ghost')}</div></section>${supportBox('GeoLoop')}
    ${weekPanel()}
    <aside class="notice"><span>◉</span><span><strong>${t('{n} countries in the pool',{n:pack.anime.length})}</strong> · <a href="#library">${t('Explore the pool')}</a></span></aside>`;
}
function home(){
  const s=result?.session, points=s?totalScore(s):0, done=s?completedCount(s):0;
  const categories=visibleCategories(), total=categories.length;
  const next=s && categories.find(c=>!s.games[c.id]?.done);
  const title=modeTitle({daily:t('Name today\'s<br><span>COUNTRIES</span>'),infinity:t('One more<br><span>loop</span>'),loop:t('One category<br><span>Endless rounds</span>')},mode);
  const blurb={daily:t('{n} categories, up to 100,000 points. Finish all of them to keep your streak.',{n:total}),infinity:t('Play fresh rounds as long as you like. Earn 25,000 points in a round to extend your signed-in streak.'),loop:t('Pick a category and keep playing it.')}[mode];
  const date=new Date((result?.day||dayKey())+'T12:00Z').toLocaleDateString(locale('en-US'),{weekday:'short',day:'numeric',month:'long',timeZone:'UTC'});
  const label=mode==='daily'?date:mode==='loop'?'':t('Round {n}',{n:s.number});
  const tools=`<span class="round-label"${mode==='daily'?' id="reset"':''}>${mode==='infinity'?t('Round {n} · No time limit',{n:s.number}):mode==='loop'?t('Endless rounds of one category'):''}</span>`;
  const action=mode==='loop'?btn('play:'+CATEGORIES[0].id,t('Start {name} loop ▶',{name:t(CATEGORIES[0].name)})):next?btn('play:'+next.id,(done?t('Keep playing'):mode==='daily'?t('Play the Daily'):t('Start the round'))+' ▶'):mode==='infinity'?btn('next-round',t('Next round ▶')):!s?btn('reload',t('Retry')):btn('share',t('Share result'));
  return dnHero({eyebrow:'GeoLoop · '+date,title,modes:Object.entries(modes).flatMap(([id,name])=>[...(id==='archive'?[{action:'challenge',label:t('Challenges'),on:false}]:[]),
    {action:id===mode && next?'play:'+next.id:id,label:t(name),on:id===mode,meta:id==='loop'?t('Endless'):id==='archive'?t('Past Dailies'):id==='infinity'&&id===mode?t('Round {n}',{n:s.number}):t('{n} pts',{n:fmt(100000)})}]),
    blurb,tools,frame:{img:'src="assets/globe.svg"',label:[t(modes[mode]).replace(/^[^\p{L}]+/u,''),label].filter(Boolean).join(' · '),cta:action},
    progress:s?{label:mode==='daily'?t('Today’s progress'):t('Your current loop'),points,max:100000,done,total}:null})+(mode==='daily'&&s&&done===total?celebration({
    loop: 'geoloop', owner: user?.id,
      day:result.day,fmt,grants:result.dailyGrants,
      streak:user?streaks?.daily?.current:guestHeader().streak,best:user?streaks?.daily?.best:result.guestStats?.best,
      rows:daily.scoreRows(categories,s,c=>esc(t(c.name))),
    }):'')+(mode==='loop'?loopGrid():
    `<section class="dn-daily hub-picker" aria-label="${t('Choose your challenge')}">
      <div id="categories" class="dn-sec-head"><h2>${mode==='daily'?t('Today’s Daily'):mode==='infinity'?t('Round {n}',{n:s.number}):t(modes[mode])}</h2><span class="dn-lbl">${s?t('{done} / {total} done · {n} / {max} pts',{done,total,n:fmt(points),max:fmt(100000)}):t('Choose a category')}</span></div>${mode==='daily'&&s&&done===total?compare.overall(result.day,points):''}
      <div class="geo-cards category-grid">${categories.map(c=>categoryCard(c,s?.games[c.id])).join('')}${mode==='daily'?bonus.card():''}</div>
    </section>
    ${homeTail()}`);
}
function archivePage(){
  const toolbar=`<div class="toolbar geo-toolbar">${modeTabs()}<span class="round-label">${t('Practice · not on the leaderboard')}</span></div>`;
  if(!day)return toolbar+archive.list(lastDay);
  const s=result.session,next=visibleCategories().find(c=>!s.games[c.id].done);
  return toolbar+archive.day(day,s,{
    action:next?btn('play:'+next.id,(Object.values(s.games).some(started)?t('Keep playing'):t('Play this day'))+' ▶'):btn('share',t('Share result')),
    cards:`<div class="geo-cards category-grid">${visibleCategories().map(c=>categoryCard(c,s.games[c.id])).join('')}</div>`});
}
const arrows={N:'↑',NE:'↗',E:'→',SE:'↘',S:'↓',SW:'↙',W:'←',NW:'↖','◎':'✓'};
function dleView() {
  return createDleView({esc, countries, fmt, arrows, btn});
}
function feedback(...args) { return dleView().feedback(...args); }
function guessTrack(...args) { return dleView().guessTrack(...args); }
function countryClues(...args) { return dleView().countryClues(...args); }
function answerBox(...args) { return dleView().answerBox(...args); }
function questionHints(...args) { return dleView().questionHints(...args); }
function available(...args) { return dleView().available(...args); }

function gameNavigation() {
  return createGameNavigation({mode:mode==='bonus'?'daily':mode, visibleCategories, result, icon, extras, fmt, gamePoints, esc, modes, day});
}
function modeTabs(...args) { return gameNavigation().modeTabs(...args); }
function gameToolbar(...args) { return gameNavigation().gameToolbar(...args); }



// The answer field of every game with a typed answer. Its button and "Give up" go to the game on screen.

const extraGame=id=>`<section class="geo-game" data-mode="loop">${gameToolbar(id)}${extras.view(id)}</section>`;

/** Every question of a finished category. In the Daily and the archive with the share of players that got it. */
function yourResult(id,g){
  const compared=mode==='archive'?day:mode==='daily'&&completedCount(result.session)===visibleCategories().length?result.day:'';
  const line=(i,guesses)=>compared?compare.question(compared,id,i,guesses):'';
  if(id==='geodle')return line(0,g.scores[0]?g.guesses.length:0);
  return `<section class="your-result"><h2>${t('Your result')}</h2><ol>${g.answers.map((a,i)=>{
    const target=countries.get(g.questions[i]);
    return `<li><span class="difficulty ${g.levels[i].toLowerCase()}">${t(g.levels[i])}</span><span><strong>${esc(id==='capital'?target.capital+', '+target.title:target.title)}</strong>${
      g.scores[i]?'':`<small>${a.value==='Passed'?t('No answer'):t('Your answer: {answer}',{answer:esc(t(a.value))})}</small>`}</span><strong>${fmt(g.scores[i])}</strong>${line(i)}</li>`;
  }).join('')}</ol></section>`;
}
/** `multi`: true in rooms and duels. Or {note, hints, noHints}: the text beside the category, whether hints are allowed, and whether the team has used all of them. */
/** What a question shows, in every mode: the question itself, hints and answer box, and the answer once it is known. */
function questionParts(id,g,media,multi=false){
  const index=g.index, answered=g.scores.length>index, target=countries.get(g.questions[index]), clue=media?.[g.questions[index]]||{};
  const isGeo=id==='geodle', capital=id==='capital';
  const prompt=isGeo?guessTrack(g):
    id==='clues'?countryClues(answered?{region:target.region,...target.stats,revealed:true}:clue):
    capital?`<h2 class="capital-prompt">${t('What is the capital of {country}?',{country:`<span>${esc(target?.title||t(clue.title))}</span>`})}</h2>`:
    `<div class="geo-image ${id}"><img src="${esc(clue.image||(id==='flag'?target?.cover:target?.outline))}" alt="${id==='flag'?t('National flag'):t('Country outline')}"></div>`;
  const hints=!answered&&(!multi||multi.hints)?questionHints(id,g,multi.noHints):'';
  const ask=(hints?`<div class="geo-question-hints" aria-live="polite">${hints}</div>`:'')+answerBox(capital?'cities':'countries',{note:isGeo||hints?available(id,g):'',button:isGeo?t('Guess'):'',extra:isGeo&&g.guesses.length?' aria-describedby="latest-guess"':''});
  const given=g.answers?.[index]?.value;
  const reveal=actions=>answered?`<div role="status" class="result geo-result${g.scores[index]?'':' wrong'}"><strong>${g.scores[index]?t('Nice work!'):t('Question complete')}</strong><div class="result-score">${t('{n} points',{n:fmt(g.scores[index])})}</div>
    <p>${t('The answer:')} <strong>${esc(capital?target.capital:target.title)}</strong></p><p class="subtle">${esc(target.region)} · ${esc(target.continent)} · ${esc(target.stats.currency)}</p>${g.scores[index]||!given||given==='Passed'?'':`<p class="subtle">${t('Your answer: {answer}',{answer:esc(t(given))})}</p>`}
    ${actions?`<div class="result-actions">${actions}</div>`:''}</div>`:'';
  return {prompt,ask,reveal,answered};
}
/** The question of a pack, of Hardcore or of a Duel, for the shared pages. */
function onlineQuestion(g,id,media,hints,showAnswer=false){
  const {prompt,ask,reveal,answered}=questionParts(id,g,media,{hints});
  return prompt+(answered?showAnswer?reveal(''):'':ask)+(id==='geodle'?feedback(g):'');
}
function game(id,g,media,multi=false) {
  const c=games[id], index=g.index, answered=g.scores.length>index;
  const isGeo=id==='geodle';
  const next=!multi&&mode!=='loop'&&visibleCategories().find(c=>!result.session.games[c.id].done);
  const {prompt,ask,reveal}=questionParts(id,g,media,multi);
  const dle=isGeo&&g.done&&!multi&&mode==='daily';
  const actions=(dle?(next?btn('play:'+next.id,t('Next: {name} →',{name:t(next.name)})):''):multi?'':!g.done?btn('continue',t('Next question →')):mode==='loop'?btn('next-round',t('Next loop →')):(next?btn('play:'+next.id,t('Next: {name} →',{name:t(next.name)})):'')+(mode==='infinity'&&!next?btn('next-round',t('↻ New loop')):'')+btn('overview',mode==='archive'?t('See this day →'):t('Round overview →'),next||mode==='infinity'?'ghost':''))+(isGeo&&!multi?btn('share',t('Copy grid'),'secondary'):'');
  const restart=mode==='loop'&&!g.done?t('↻ New loop'):mode==='infinity'&&completedCount(result.session)<visibleCategories().length&&Object.values(result.session.games).some(started)?t('↻ Fresh round'):'';
  const level=g.levels[index], place=isGeo?t('Guess {n} / {total}',{n:g.attempt,total:GEODLE_GUESSES}):t('Question {n} / {total}',{n:index+1,total:g.questions.length});
  const meta=!multi?place:[t(c.name),multi.note,(isGeo||!multi.note)&&place].filter(Boolean).join(' · ');
  return `<section class="geo-game" data-mode="${mode}">${multi?'':gameToolbar(id)}
    <div class="game-heading" data-category="${id}"><div>${multi||mode==='loop'?'':`<span class="mode-label">${icon(id)} ${t(c.name)}</span>`}
      <h1>${t(c.verb)}</h1>
      <p class="subtle round-meta">${meta}
        <span class="difficulty ${level.toLowerCase()}">${t(level)}</span>${!multi&&mode==='infinity'&&user?` <span class="infinity-streak">${t('Infinity streak')} <strong>${fmt(streaks?.infinity.current||0)}</strong></span>`:''}</p>
    </div><div class="game-heading-actions">${restart?btn('restart',restart,'ghost small'):''}${rulesButton(id)}</div></div>
    <div class="game-layout"><section class="game-panel" data-category="${id}" aria-label="${t(c.name)}">${dle?'':prompt}${answered?reveal(actions):ask}${dle?dleActions('bonus')+reviewPanel(`${highlights(g.guesses.map((x,i)=>({n:i+1,score:x.feedback.proximity})),true)}${guessTrack(g)}${feedback(g)}${yourResult(id,g)}`):isGeo?feedback(g):''}${g.done&&!multi&&!dle?yourResult(id,g):''}</section></div></section>`;
}
const confirmation=()=>`<label class="geo-consent"><input type="checkbox" name="confirm" required><span>${t('I am 18 or older and have read the <a href="#privacy" target="_blank" rel="noopener">privacy notice</a>.')}</span></label>`;
function accountIntro(){
  const logo='<img class="community-logo" src="assets/mark.svg" alt="">';
  if(user && !recovering)return `<section class="community-intro account-intro">
    <h1>${t('Your account')}</h1>${shopProfile(user,esc)}</section>
    <section class="panel account-settings"><h2>${t('Account')}</h2><p class="subtle">${t('Your username, scores and rankings are public. Signing out here keeps your other Loops connected.')}</p>
    <div class="hero-actions">${btn('export-account',t('Download my account data'),'ghost small')}${btn('logout',t('Sign out'),'ghost small')}</div></section>
    <section class="panel language-panel">${languageSelect('account-language')}</section>
    ${reminders.view()}${backgroundSection()}${shop.themes()}
    ${achievementList()}
    <section class="panel account-danger"><h2>${t('Delete account')}</h2><p class="subtle">${t('This permanently deletes your GeoLoop profile, scores, friends, rewards and saved rounds. If you have a profile in another Loop, your shared login and those profiles stay. Otherwise the login is deleted too. Guest progress stays in this browser.')}</p>
    <form class="account-form" data-form="delete-account"><div class="field"><label for="delete-password">${t('Current password')}</label><input id="delete-password" name="password" type="password" autocomplete="current-password" minlength="12" maxlength="128" required></div>
      <label class="geo-consent"><input type="checkbox" name="confirm" required><span>${t('I want to delete my GeoLoop profile and scores permanently.')}</span></label>
      <p class="account-error" role="alert" hidden></p><button class="btn ghost" type="submit">${t('Delete my GeoLoop profile')}</button></form></section>`;
  const heading=setup?t('Finish setup'):recovering?t('Choose a new password'):t('A name for your score');
  const actions=setup?btn('auth-activate',t('Finish setup'))+btn('logout',t('Sign out'),'ghost'):
    recovering?btn('auth-reset',t('Reset password')):btn('auth-register',t('Create account'))+btn('auth-login',t('Sign in'),'ghost');
  return `<section class="community-intro">${logo}<h1>${heading}</h1>
    <p>${t('Play as a guest or use your Daily Loops account to join the rankings and play Duels and Rooms.')}</p>
    <div class="hero-actions">${actions}</div></section><section class="panel language-panel">${languageSelect('account-language')}</section>${backgroundSection()}${shop.themes()}`;
}
function showAuth(kind,message=''){
  const dialog=root.querySelector('#geo-account');
  if(!dialog)return;
  const email=dialog.open?dialog.querySelector('[name=email]')?.value:'';
  const register=kind==='register', login=kind==='login', reset=kind==='reset', activate=kind==='activate';
  const [title,copy,submitLabel]={
    login:[t('Welcome back'),t('Sign in with your Daily Loops account.'),t('Sign in')],
    register:[t('Create account'),t('Choose a public username for the leaderboard. Accounts are for adults aged 18 or older.'),t('Create account')],
    activate:[t('Finish setup'),t('You’re signed in to Daily Loops. Confirm your details once to play GeoLoop with this account.'),t('Continue to GeoLoop')],
    forgot:[t('Reset your password'),t('Enter your email and open the reset link in this browser.'),t('Send reset link')],
    reset:[t('Choose a new password'),t('Use at least 12 characters.'),t('Update password')]
  }[kind];
  const field=(name,label,attrs)=>`<div class="field"><label for="auth-${name}">${label}</label>
    <input id="auth-${name}" name="${name}" ${attrs} required></div>`;
  const switchTo=(target,label)=>`<button type="button" class="text-button" data-action="auth-${target}">${label}</button>`;
  dialog.innerHTML=`<div class="dialog-head"><h2 id="dialog-title">${title}</h2><button type="button" data-action="close-auth" aria-label="${t('Close dialog')}">×</button></div>
    <p class="subtle">${copy}</p>${message?`<p class="account-message" role="status">${esc(message)}</p>`:''}
    <form class="account-form" data-form="${kind}">
      ${activate||register?field('username',t('Public username'),`value="${esc(setup?.username)}" autocomplete="username" minlength="3" maxlength="24" pattern="[A-Za-z0-9_\\-]{3,24}" placeholder="${t('Your public name')}"`):''}
      ${activate||reset?'':field('email',t('Email'),`type="email" autocomplete="email" maxlength="254" placeholder="${t('you@example.com')}"`)}
      ${login||register||reset?field('password',reset?t('New password'):t('Password'),login?'type="password" autocomplete="current-password"':`type="password" autocomplete="new-password" minlength="12" maxlength="128" placeholder="${t('At least 12 characters')}"`):''}
      ${register||reset?field('repeat',t('Confirm password'),'type="password" autocomplete="new-password" minlength="12" maxlength="128"'):''}
      ${register||activate?confirmation():''}
      <p class="account-error" role="alert" ${setup?.nameTaken?'':'hidden'}>${setup?.nameTaken?t('That username is taken in GeoLoop. Choose another one.'):''}</p>
      <button class="btn full" type="submit">${submitLabel}</button>
    </form>
    <div class="account-switch">${activate?btn('logout',t('Sign out'),'ghost small'):reset?'':login?
      switchTo('register',t('Create account'))+switchTo('forgot',t('Forgot password?')):switchTo('login',t('Back to sign in'))}</div>`;
  if(login||register)cloud.googleButton(dialog);
  if(email && dialog.querySelector('[name=email]'))dialog.querySelector('[name=email]').value=email;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  dialog.querySelector('input')?.focus({preventScroll:true});
}
function accountPage(){
  finish(accountIntro());
  // Guests open #themes for the colours, not to sign in.
  if(mode!=='themes')showAuth(setup?'activate':recovering?'reset':mode==='register'||mode==='forgot'?mode:'login');
}
function authError(message,selector='#geo-account[open] .account-error'){
  const error=root.querySelector(selector);
  message=translateMessage(message);
  if(!error)return notify(message);
  error.textContent=message;
  error.hidden=false;
  error.scrollIntoView({block:'nearest'});
}
// Who made the photos and recordings of Photo and Anthem. Loaded when the credits page opens.
let mediaCredits=null;
// A recording is listed as "La Marseillaise (Claude Joseph Rouget de Lisle, died 1836)".
const creditTitle=title=>title.replace(/^(.*?)(?: \((.*?)(?:, died (\d+))?\))?$/,(all,name,composer,year)=>
  t(name)+(composer?` (${t(composer)}${year?', '+t('died {year}',{year}):''})`:''));
function creditList(title,change,list){
  const row=c=>`<li><a href="${esc(c.source)}">${esc(creditTitle(c.title))}</a>: ${esc(c.author)}, ${c.licence==='Public domain'?t('public domain'):`<a href="${esc(c.licenceUrl)}">${esc(c.licence)}</a>`}</li>`;
  return `<details><summary>${title} (${list.length})</summary><p>${t('From Wikimedia Commons, {change}.',{change})}</p><ul>${list.map(row).join('')}</ul></details>`;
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
  const pages={
    help:`${CATEGORIES.map(c=>`<h3>${t(c.name)}</h3><p>${t(c.description)}</p>`).join('')}<h2>${t('More categories')}</h2><p>${t('{names} are only in the Category loop. A round is worth up to 10,000 points and doesn’t count for the leaderboard.',{names:MORE_CATEGORIES.map(c=>t(c.name)).join(', ')})}</p><h2>${t('Points')}</h2><p>${t('Each correct answer earns 10,000 points in Flag and Shape or 5,000 in Capital and Clues. In solo rounds, Flag and Shape offer two hints each and Capital offers one. Each hint costs 2,500 points. In Geodle, guesses 1–3 are worth 10,000 points. Each later guess costs 1,250 points. Ten misses score zero. Distance and bearing use country reference coordinates. Population bands start at 1, 5, 20, 50 and 100 million. Area bands start at 10,000, 50,000, 200,000, 500,000 and 1 million km².')}</p><h3>${t('Daily bonus')}</h3><p>${t('One extra game a day for signed-in players, from a different category each day. Each right answer pays 50 Loop Shards and each hint costs 15. A partly right order in Sort pays 25. Higher or lower gives you three lives and pays 50 at 5, 10 and 15 right. Your score, leaderboard place and streak don’t change.')}</p><h2>${t('Keyboard')}</h2><p>${t('Enter checks your answer. 1 and 2 open the hints, N or → goes on, and ? shows the rules.')}</p>`,
    legal:`<p>${t('Country facts and aliases use a <a href="{url}">REST Countries snapshot</a> with local corrections. Populations are estimates from that snapshot. Flags come from <a href="https://flagcdn.com/">FlagCDN</a>. Outlines are derived from <a href="https://www.naturalearthdata.com/">Natural Earth</a> and some focus on the main landmass or island group.',{url:esc(pack.sources.countries)})}</p><p>${t('German names come from <a href="https://cldr.unicode.org/">Unicode CLDR</a> and <a href="https://www.wikidata.org/">Wikidata</a>.')}</p>${mediaCredits?creditList(t('Photos'),t('resized'),mediaCredits.photos)+creditList(t('Anthem recordings'),t('shortened'),mediaCredits.anthems):`<p>${t('Photo and Anthem name the author and licence below every answer.')}</p>`}<p><a href="https://dailyloops.net/legal.html">${t('Daily Loops legal information')}</a></p>`,
    privacy:`<p>${t('GeoLoop stores progress, appearance and sign-in information in your browser. The shared Daily Loops Supabase project grades answers and saves signed-in games, scores and multiplayer activity. The quizzes use locally hosted flags, outlines, photos, recordings and fonts.')}</p><p>${keyed('reminder.privacy')}</p><a href="https://dailyloops.net/privacy.html#games">${t('Daily Loops privacy notice')}</a>`
  };
  if(part)return pages.help;
  if(mode==='help')return `<section class="panel geo-narrow"><h1>${t('How to play')}</h1>${pages.help}</section>`;
  const tabs=[['privacy',t('Privacy')],['legal',t('Data & credits')]];
  return `<section class="policy-heading"><h1>${tabs.find(([id])=>id===mode)[1]}</h1></section><nav class="policy-nav" aria-label="${t('Privacy')}">${tabs.map(([id,label])=>
    `<a href="#${id}"${id===mode?' aria-current="page"':''}>${label}</a>`).join('')}</nav><article class="panel policy-copy">${pages[mode]}</article>`;
}
const library=createLibrary({countries:()=>pack.anime,esc,fmt});
// Same grouping as the other Loops: related pages share one entry and switch with tabs on the page.
function pageTabs(label,pages){
  return `<nav class="appearance-tabs page-subnav" aria-label="${label}">${pages.map(([id,label])=>
    `<button type="button" data-action="${id}"${id===mode?' class="selected" aria-current="page"':''}>${label}</button>`).join('')}</nav>`;
}
function render(){
  if(['shop','rewards'].includes(mode))return finish(pageTabs(t('Shop'),[['shop',t('Shop')],['rewards',t('Daily rewards')]])+(mode==='shop'?shop.view():shop.rewardsView()));
  if(mode==='challenge'){
    return finish(`<div class="toolbar geo-toolbar">${modeTabs()}</div>${challenges.view()}`);
  }
  if(mode==='bonus')return finish(`<div class="toolbar geo-toolbar">${modeTabs()}</div>${bonus.view()}`);
  if(mode==='stats'){finish(statistics.view());return statistics.afterRender();}
  if(mode==='wrapped')return finish(wrapped.view());
  if(mode==='friends')return finish(friends.view()+'<dialog id="dialog" aria-labelledby="dialog-title"></dialog>');
  if(social()){
    const live=['lobby','playing'].includes(mode==='duel'?duels.phase():result?.room?.phase);
    return finish((live?'':pageTabs(t('Multiplayer'),[['room',t('Party rooms')],['duel',t('Duels')]]))+(mode==='duel'?duels.view():roomsView(result,user,{btn,esc,game})));
  }
  if(mode==='leaderboard')return finish(leaderboard.view());
  if(mode==='library')return finish(library.view());
  if(['account','themes','register','forgot','reset'].includes(mode))return accountPage();
  if(!modes[mode])return finish(info());
  if(mode==='archive'&&!selected)return finish(archivePage());
  finish(extras.has(selected)?extraGame(selected):selected?game(selected,result.session.games[selected],result.maskedMedia):home());
}
let switchingDay = false;
const resetDelay = Math.random() * 20000;
let nextStreakCheck = 0;
function clock(){
  if (document.hidden || Date.now() % 86400000 < resetDelay) return;
  if (mode === 'bonus' && !busy && bonus.rollover()) return;
  if (user && !busy && mode !== 'daily' && streaks?.daily?.day !== dayKey() && Date.now() >= nextStreakCheck) {
    nextStreakCheck = Date.now() + 60000;
    loadStreaks();
  }
  if (mode === 'daily' && result?.day && result.day !== dayKey() && !busy && !switchingDay) {
    switchingDay = true;
    load().finally(() => { switchingDay = false; });
    return;
  }
  const timer=document.querySelector('#reset');
  if(timer) timer.innerHTML=t('{day} (UTC) · <strong>Resets in {time}</strong>',{day:plainDay(dayKey()),time:new Date(86400000-Date.now()%86400000).toISOString().slice(11,19)});
}
function parseRoute(){
  const [path,query]=location.hash.slice(1).split('?'),[page,id]=path.split('/'), params=new URLSearchParams(query);
  selected=page==='game' && (Object.hasOwn(games,id)||extras.has(id))?id:'';
  mode=extras.has(selected)?'loop':selected ? params.get('mode')||'daily' : page;
  mode={challenges:'challenge',hardcore:'challenge',statistics:'stats',rooms:'room'}[mode]||mode;
  if(![...Object.keys(modes),'shop','rewards','stats','wrapped','friends','challenge','bonus','library','room','duel','leaderboard','account','themes','register','forgot','reset','help','privacy','legal'].includes(mode))mode='daily';
  if(!Object.hasOwn(modes,mode))selected='';
  if(mode==='library')library.route(params);
  if(mode==='leaderboard')leaderboard.route(params);
  lastDay=day;
  day=mode==='archive'&&params.get('day')||'';
  if(mode==='archive'&&!archive.has(day)){
    if(day||selected)notify(t('That day is not in the archive. Choose one from the list.'));
    if(location.hash!=='#archive')history.replaceState(null,'','#archive');
    day=selected='';
  }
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
/** `quiet`: fetch the same page again and change only its texts. `keep`: the old page stays until the new one is here. */
async function load(retried=false,quiet=false,keep=false){
  const v=++version,held=document.activeElement?.id,from=selected;
  parseRoute();
  // Going from one category to the next: the last answer already brought the whole Daily along.
  const known=!quiet&&!user&&mode==='daily'&&selected!==from&&result?.guest&&result.guest===read('daily')&&result.day===dayKey()&&result;
  if(!quiet){
    result=null;
    if(!keep||!holdPage())finish(skeleton('cards',t('Loading…')));
  }
  try{
    let next,ready;
    // Signed-in counters are needed on every page. A failure must not block the page itself.
    const counters=user&&Promise.all([
      mode!=='shop'&&shop.balance()===undefined&&shop.load().catch(()=>{}),
      (streaks?.daily?.day===dayKey() && !['rewards','stats','archive'].includes(mode)) || loadStreaks(),
      mode==='account'&&reminders.refresh(),
      // Once per visit too: results from before may unlock something.
      (!achievements||['stats','account'].includes(mode))&&loadAchievements()
    ]);
    if(mode==='shop')await shop.load();
    else if(mode==='challenge')await challenges.load();
    else if(mode==='wrapped')await wrapped.load();
    else if(mode==='friends')await friends.load();
    else if(['stats','bonus','rewards'].includes(mode));
    else if(mode==='legal')mediaCredits??=await fetch('assets/photos/credits.json').then(r=>r.ok?r.json():null,()=>null);
    else if(mode==='duel')await duels.poll(true);
    else if(mode==='room'&&user)next=await roomRequest(cloud);
    else if(mode==='leaderboard')await leaderboard.load();
    else if(extras.has(selected))ready=await extras.load(selected);
    else if(mode==='archive'&&!day)await archive.load().catch(()=>notify(t('Your Daily results could not be loaded.')));
    else if(modes[mode]&&(mode!=='loop'||selected))next=known||await play(cloud,user,mode,selected,day);
    await counters;
    if(v!==version)return;
    ready?.();
    if(next?.rewards)shop.update(next);
    if(mode==='daily')recordStats(next?.session);
    result=next;
    keepSummary();
    if(selected && !ready && !result.session.games[selected]){
      const available=visibleCategories();
      selected=(available.find(c=>!result.session.games[c.id]?.done)||available[0])?.id || '';
      history.replaceState(null,'','#'+currentURL(selected));
      notify(t('This round predates Clues. Showing an available category.'));
    }
    if(quiet)return;
    render();scrollTo(0,0);
    // Keep the keyboard where it was: on the day you came from, or on the link to the next one.
    if(mode==='archive'&&!selected)document.getElementById(day?held:'day-'+lastDay)?.focus();
    if(mode==='shop')shop.revealCards();
  }catch(error){
    if(v!==version)return;
    if(error instanceof ProgressChanged&&retried!==true)return load(true,quiet,keep);
    if(quiet)return notify(translateMessage(error.message));
    // The start page needs nothing from the server. Every other page does.
    const start=mode==='daily'&&!selected;
    finish(`<section class="panel" role="alert"><p>${esc(translateMessage(error.message))}</p>${start?'':`${btn('reload',t('Retry'))} ${btn('home',t('Home'),'ghost')}`}</section>${start?home():''}`);
  }
}
function keepSummary(){
  if(mode==='archive'&&day)archive.remember(day,result.session);
  else if(mode==='daily'&&!user)archive.remember(result.day,result.session,true);
}
function focusQuestion(){
  const field=root.querySelector('form[data-form=answer] input[name=value]');
  const next=root.querySelector('.geo-result button, [data-action="room:next"], [data-action="challenge:next"]');
  // On a touch screen the keyboard would cover the flag or outline.
  const picture=field&&!matchMedia('(pointer:fine)').matches&&root.querySelector('.geo-image');
  if(picture)picture.scrollIntoView({block:'nearest'});
  else (field||next)?.focus();
}
/** Changes with every question of a pack or a Duel, and with every Geodle guess. */
const questionKey=()=>root.querySelector('.game-heading .mode-label')?.textContent+root.querySelectorAll('.geo-history article').length;
// A hint in a pack redraws the question: keep what is already typed. A new Geodle guess starts with an empty field.
function renderChallenge(){
  const before=questionKey();
  const typed=root.querySelector('#geo-guess')?.value;
  render();
  const field=root.querySelector('#geo-guess');
  if(field&&typed&&questionKey()===before)field.value=typed;
  focusQuestion();
}
/** The server's news can come while you type: only a new question moves the keyboard. */
function renderDuel(){
  const before=questionKey(),friend=root.querySelector('#duel-friend'),typing=document.activeElement===friend;
  redraw();
  const field=root.querySelector('#duel-friend'),guess=root.querySelector('#geo-guess');
  if(field&&friend){
    field.value=friend.value;
    if(typing)field.focus({preventScroll:true});
  }
  if(questionKey()===before)return;
  if(guess)guess.value='';
  focusQuestion();
}
/** Throws the open round away. A new loop has nothing to lose until something was answered. */
async function restartRound(){
  const infinity=mode==='infinity';
  if(infinity?!confirm(t('Start a fresh Infinity round? This round is thrown away and your streak starts over.')):started(result.session.games[selected])&&!confirm(t('Start a new loop? Your progress in this round will be lost.')))return;
  await submit('restart');
  if(infinity)goto('infinity');
}
/** A new Infinity round opens its first category, without a stop at the overview. */
function playFirst(){
  const first=visibleCategories()[0].id;
  if(selected!==first)goto(currentURL(first));
}
async function submit(action,value){
  if(mode==='challenge')return challenges.answer(action,value);
  if(mode==='duel')return duels.answer(action,value);
  const v=version;
  const next=mode==='room'?await roomRequest(cloud,result,action,value):await play(cloud,user,mode,selected,day,result,action,value);
  if(v!==version)return;
  if(next?.rewards)shop.update(next);
  const finished=selected && !result.session.games[selected]?.done && next.session.games[selected]?.done;
  if(action==='hint'){
    result=next;keepSummary();
    if(social())return redraw();
    const panel=root.querySelector('.geo-question-hints');
    if(panel){
      const g=next.session.games[selected];
      panel.innerHTML=questionHints(selected,g);
      root.querySelector('.answer-form .geo-available').textContent=available(selected,g);
      const focus=panel.querySelector('button:enabled')||root.querySelector('#geo-guess');
      focus?.focus({preventScroll:true});
      return;
    }
  }
  if(!social())recordStats(next.session,true);
  announce(next);
  result=next;keepSummary();render();
  if(finished)shopCelebrate(user);
  if(finished&&user&&!social())loadStreaks();
  focusQuestion();
}
async function handle(action,form){
  if(busy)return;
  busy=true;
  root.setAttribute('aria-busy','true');
  try{
    if(action==='dle-review')return toggleDleReview();
    if(action==='home')goto('daily');
    else if(action==='account' && !user)showAuth(setup?'activate':recovering?'reset':'login');
    else if(action==='close-auth')root.querySelector('#geo-account')?.close();
    else if(action.startsWith('auth-'))showAuth(action.slice(5));
    else if(action==='loops')location.href='https://dailyloops.net/';
    else if(action==='close-dialog')root.querySelector('#dialog')?.close();
    else if(action.startsWith('rules:'))showRules(action.slice(6),mode);
    else if(action.startsWith('bonus:'))await bonus.action(action);
    else if(action.startsWith('extra:'))await extras.action(action);
    else if(mode==='bonus'&&['answer','giveup'].includes(action))await bonus.typed(action,form?.value);
    else if(extras.has(selected)&&['answer','giveup'].includes(action))await extras.send(action,form?.value);
    else if(action.startsWith('board:'))await leaderboard.action(action);
    else if(action.startsWith('challenge:')){await challenges.action(action);scrollTo(0,0);}
    else if(action.startsWith('friend:'))await friends.action(action);
    else if(statistics.action(action));
    else if(action.startsWith('wrapped-'))await wrapped.action(action);
    else if(action==='daily-reminder')await reminders.toggle();
    else if(action.startsWith('shop:'))await shop.action(action);
    else if(action==='reload')await load();
    else if(action==='restart')await restartRound();
    else if(action.startsWith('mode-')){
      const target=action.slice(5), playing=Object.hasOwn(games,selected);
      // The mode you are already in leads back to its overview; another mode keeps the category open.
      if(target==='challenge'&&mode===target)await challenges.action('challenge:back');
      else goto(mode===target?selected?currentURL():target:playing&&['daily','infinity','loop'].includes(target)?'game/'+selected+'?mode='+target:target);
    }
    else if(action==='archive-more'){
      const first=archive.more();
      render();
      document.getElementById('day-'+first)?.focus();
    }
    else if(action==='overview')goto(currentURL());
    else if(action.startsWith('play:'))goto(currentURL(action.split(':')[1]));
    else if(action.startsWith('duel:'))await duels.action(action);
    else if(action==='room:copy'&&result?.room){
      try{await navigator.clipboard.writeText(inviteLink(result.room.code));notify(t('Invite link copied.'));}
      catch{notify(t('Room code: {code}',{code:result.room.code}));}
    }
    else if(action==='join'){
      const code=form.code.trim().toUpperCase();
      keepCode(code);
      if(!user)showAuth('login');
      else {
        await submit('join',code);
        keepCode('');
      }
    }
    else if(action==='room:leave'&&result?.room?.phase==='playing'&&!confirm(t('Leave this room? You cannot come back during the round.')));
    else if(action.includes(':'))await submit(...action.split(':').slice(1));
    else if(['answer','continue','giveup','next-round'].includes(action)){
      await submit(action,form?.value);
      if(action==='next-round'&&mode==='infinity')playFirst();
    }
    else if(action==='hint')await submit('hint');
    else if(action==='share'){
      const s=result.session;
      const name=result.day||day?plainDay(result.day||day):t(mode);
      const text=selected==='geodle'?shareGeodle(s.games.geodle,name):
        `GeoLoop · ${name} · ${fmt(totalScore(s))}/100,000\n${sessionCategories(s).map(c=>t(c.name)+' '+s.games[c.id].scores.map(n=>n?'🟩':'⬜').join('')).join('\n')}\nhttps://dailyloops.net/GeoLoop/`;
      try{await navigator.clipboard.writeText(text);notify(t('Result copied'));}catch{prompt(t('Copy your result'),text);}
    }else if(action==='forgot'&&form){
      await cloud.requestPasswordReset(form.email.trim());
      showAuth('login',t('Check your email for a reset link. Open it in this browser.'));
    }else if(action==='reset'&&form&&recovering){
      await cloud.updatePassword(form.password);
      recovering=false;
      root.querySelector('#geo-account')?.close();
      try{
        await applyAccount(await cloud.invoke('/api/account',{activateProfile:true},'GET'));
        goto(setup?'account':'daily');
        notify(t('Password updated.'));
      }catch{
        history.replaceState(null,'','#account');
        parseRoute();
        finish(accountIntro());
        showAuth('login',t('Your password was updated. Sign in again to continue.'));
      }
    }else if(action==='export-account'){
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([JSON.stringify(await cloud.api('/api/account/export'),null,2)],{type:'application/json'}));
      link.download='geoloop-account-data.json';
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),1000);
    }else if(action==='delete-account'){
      await cloud.api('/api/account/delete',{password:form.password});
      await reminders.clear().catch(()=>{});
      await applyAccount({});
      goto('daily');
      notify(t('Your GeoLoop profile was deleted.'));
    }else if(['login','signup','logout','activate'].includes(action)){
      const endpoint={signup:'register',activate:'account/activate'}[action]||action;
      const data=form||{};
      if(action==='activate'||action==='signup'){
        data.adultConfirmed=data.privacyAcknowledged=data.confirm==='on';
        data.noticeVersion=cloud.policyVersion;
        delete data.confirm;
        if(action==='activate')data.actor=setup.actor;
      }
      if(action==='logout')await reminders.clear().catch(()=>{});
      const r=await cloud.api('/api/'+endpoint,data);
      recovering=false;
      await applyAccount(r);
      if(r.requiresConfirmation)showAuth('login',t('Check your email to confirm your account.'));
      else if(setup){
        if(social()||['account','register','forgot','reset'].includes(mode))accountPage();
        else {
          root.querySelector('.dn-signin').outerHTML=signInButton(t('Finish setup'));
          showAuth('activate');
        }
      }else if(action==='logout'||['account','register','forgot','reset'].includes(mode))goto('daily');
      else await load();
    }else goto(action);
  }catch(e){
    if(e instanceof ProgressChanged)await load();
    authError(e.message,action==='delete-account'?'.account-danger .account-error':undefined);
  }
  finally{busy=false;root.removeAttribute('aria-busy');}
}
root.addEventListener('click',e=>{
  const action=e.target.closest('[data-action]')?.dataset.action;
  if(action){e.preventDefault();handle(action);}
});
root.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target;
  if(f.dataset.friendsForm)return friends.submit(f);
  if('duelForm' in f.dataset)return duels.submit(f);
  const data=Object.fromEntries(new FormData(f));
  if('repeat' in data){
    if(data.repeat!==data.password)return authError('Passwords do not match.');
    delete data.repeat;
  }
  handle(f.dataset.form==='register'?'signup':f.dataset.form,data);
});
root.addEventListener('change',({target})=>{
  if('language' in target.dataset)return switchLanguage(target.value);
  if(mode==='stats'&&statistics.change(target))return;
  if(target.id==='friends-day'&&target.validity.valid)friends.selectDay(target.value);
  if(leaderboard.change(target))return;
  if(target.id==='loop-picker')goto(currentURL(target.value));
});
setInterval(clock,1000);
document.addEventListener('visibilitychange', async () => {
  if (!document.hidden && user && !busy) {
    await loadStreaks();
    if (!busy && !document.hidden && ((mode === 'daily' && result?.day === dayKey() && !selected) ||
        mode === 'stats' || mode === 'statistics' || (mode === 'archive' && !day))) render();
  }
});
setInterval(challenges.tick,500);
setInterval(duels.tick,500);
/** Draws the page again and keeps the text being typed, its suggestions and the keyboard where they were. */
function redraw(){
  const old=root.querySelector('input[name=value]'), focused=document.activeElement, button=focused?.dataset?.action;
  render();
  const field=root.querySelector('input[name=value]');
  if(old&&field){
    field.value=old.value;
    if(focused===old){
      field.focus({preventScroll:true});
      field.setSelectionRange(old.selectionStart,old.selectionEnd);
      field.dispatchEvent(new Event('input',{bubbles:true}));
    }
  }
  if(button)root.querySelector(`[data-action="${CSS.escape(button)}"]:enabled`)?.focus({preventScroll:true});
}
/** The countries in the language of the page. */
async function nameCountries(){
  const names=(await import('./assets/names-de.js')).default;
  const localize=language()==='de'?inGerman:inEnglish;
  pack={...source,anime:source.anime.map(e=>localize(e,names))};
  countries=animeIndex(pack);
  document.title=t('GeoLoop · Daily geography quiz, flags, shapes, capitals, Clues and Geodle');
}
/** Changes the texts at once and then fetches the names and hints again. The round and all typed text stay. */
async function switchLanguage(code){
  // A running answer finishes first, or its reply would be lost.
  while(busy)await new Promise(done=>setTimeout(done,50));
  const fields=()=>[...root.querySelectorAll('input:not([data-audio])')],focused=document.activeElement?.id;
  const keep=change=>{
    const typed=fields();
    change();
    fields().forEach((field,i)=>{
      if(typed[i]?.name===field.name&&typed[i].type===field.type)Object.assign(field,['checkbox','radio'].includes(field.type)?{checked:typed[i].checked}:{value:typed[i].value});
    });
    document.getElementById(focused)?.focus({preventScroll:true});
  };
  busy=true;
  try{
    await saveLanguage(code);
    await nameCountries();
    keep(redraw);
    await Promise.all([load(false,true),(mode==='bonus'||mode==='daily')&&bonus.load()]);
    keep(redraw);
    offerLanguage();
  }catch(e){notify(translateMessage(e.message));}
  finally{busy=false;}
}
let lookedAt=0,looking=false;
setInterval(async()=>{
  // Every 1.5 seconds in a room, not while the tab is hidden.
  if(mode!=='room'||!user||!result?.room||busy||looking||document.hidden||performance.now()-lookedAt<1400)return;
  const before=result,v=version;
  looking=true;
  try{
    const next=await roomRequest(cloud);
    if(before!==result||busy||v!==version)return;
    if(next.room?.revision===before.room.revision)return;
    const sameStep=next.room?.step===before.room.step&&next.room?.phase===before.room.phase;
    result=next;
    if(!next.room)notify(t('You are no longer in this room.'));
    if(sameStep)redraw();
    else {
      render();
      focusQuestion();
    }
  }catch(e){notify(translateMessage(e.message));}
  finally{looking=false;lookedAt=performance.now();}
},500);
try{
  await initLanguage();
  const signingIn=(async()=>{try{
    const code=new URLSearchParams(location.search).get('code');
    try {recovering=(await cloud.start(code||'')).recovery;}
    finally {if(code)history.replaceState(null,'',location.pathname+(recovering?'#reset':location.hash));}
    if(cloud.signedIn&&!recovering){
      await applyAccount(await cloud.invoke('/api/account',{activateProfile:true},'GET'));
    }
  }catch(e){notify(translateMessage(e.message));}})();
  source=await packedData(document.querySelector('#pool-data').href);
  await nameCountries();
  bindSuggestions(root,()=>pack.anime);
  await signingIn;
  attachShortcuts(root);
  addEventListener('hashchange',()=>load(false,false,true));
  addEventListener('online', () => { if (!busy && mode === 'daily') load(); });
  await load();
  if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
}catch(e){addEventListener('online',()=>location.reload(),{once:true});root.textContent=t('Could not load GeoLoop.')+' '+translateMessage(e.message);}


// Send only a fixed error category. Never send text, URLs, credentials or answers.
const sentErrors = new Set();
window.addEventListener('loop-network', e => reportClientError(e.detail));
function reportClientError(kind) {
  if (!cloud.signedIn || sentErrors.has(kind)) return;
  sentErrors.add(kind);
  cloud.api('/api/client-error', {kind}).catch(()=>{});
}
window.addEventListener('error', event=>{
  if(event.target instanceof HTMLMediaElement || event.target instanceof HTMLImageElement) reportClientError('media');
  else if(event instanceof ErrorEvent) reportClientError('script');
}, true);
window.addEventListener('unhandledrejection',()=>reportClientError('promise'));

connectInbox(cloud,()=>user);

cardLook(()=>user?.slots);
