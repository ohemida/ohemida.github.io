// The leaderboard page. PokeLoop and GeoLoop carry this same file; everything that differs comes in as options.
import {t,translateMessage} from './i18n.js';

const PERIODS=[['all','All time'],['week','Past 7 days'],['today','Today']];
const SCOPES=[['global','Everyone'],['friends','Friends']];
const FRIENDS_ABOUT='You and your friends, ranked by your best finished rounds with the same rules as everyone.';

/**
 * boards: the lists the server has, in tab order. One board:
 *   {id, label, about, play: [action, label]}   about is the sentence under the heading
 *   max, unit ('pts'), rounds (['round','rounds'], or null), streak (what its number means)
 *   filters: false       a board without Everyone/Friends and a period
 *   choice: {param, label, options: [[id, label]], query: id => 'mode=…'}   a second select, for example the challenge
 * friends: true when the server knows friends. friendsAction: opens the Friends page.
 * All texts come in English and are translated here.
 * look(entry, moving): {avatar, name, banner: {cls, art}} as markup. Only the podium asks for a moving frame.
 * login, register: actions of the two account buttons. note: how scores are checked.
 */
export function createLeaderboard({boards,friends=false,friendsAction='friends',look,note,login='account',register='auth-register',api,user,active,esc,fmt,btn}){
  let board=boards[0],scope='global',period='all',choice='',shown=null,request=0;
  const has=(list,id)=>list.some(([key])=>key===id);
  const open=()=>board.filters!==false;
  const friendly=()=>friends&&open()&&scope==='friends';

  /** Reads leaderboard?type=…&period=…&scope=…; unknown values fall back. */
  function route(params){
    const type=params.get('type');
    board=boards.find(b=>b.id===type)||boards.find(b=>b.choice&&params.has(b.choice.param))||boards[0];
    period=has(PERIODS,params.get('period'))?params.get('period'):'all';
    scope=params.get('scope')==='friends'?'friends':'global';
    choose(params.get(board.choice?.param));
    shown=null;
  }
  function choose(id){
    const options=board.choice?.options;
    choice=!options?'':has(options,id)?id:options[0][0];
  }
  function address(){
    const params=new URLSearchParams({type:board.id});
    if(open()){
      params.set('period',period);
      if(friendly())params.set('scope','friends');
    }
    if(choice)params.set(board.choice.param,choice);
    return 'leaderboard?'+params;
  }
  /** Loads the chosen list. Never rejects: a failure is shown in the panel. */
  async function load(){
    const current=++request,asked={board,friends:friendly()};
    let next;
    if(asked.friends&&!user())next={...asked,locked:true,entries:[]};
    else try{
      const query=board.choice?board.choice.query(choice):`mode=${board.id}&period=${period}${asked.friends?'&scope=friends':''}`;
      next={...asked,entries:(await api('/api/leaderboard?'+query)).entries};
    }catch(error){next={...asked,error:error.message,entries:[]};}
    if(current===request)shown=next;
    return current===request;
  }

  const pressed=on=>`aria-pressed="${on}"${on?' class="selected"':''}`;
  const segmented=(kind,items,now,label)=>`<div class="segmented" role="group" aria-label="${t(label)}">${items.map(([id,text])=>
    `<button type="button" data-action="board:${kind}:${id}" ${pressed(id===now)}>${t(text)}</button>`).join('')}</div>`;
  const select=(id,label,items,now)=>`<div class="lb-field"><label for="${id}">${t(label)}</label><select id="${id}">${items.map(([key,text])=>
    `<option value="${esc(key)}"${key===now?' selected':''}>${esc(t(text))}</option>`).join('')}</select></div>`;
  // The game modes have a row of their own, so nothing that comes and goes with a mode can move them.
  const bar=()=>`<div class="lb-bar"><div class="lb-row-modes">${boards.length>1?segmented('type',boards.map(b=>[b.id,b.label]),board.id,'Game mode'):''}
      ${btn('board:refresh',t('Refresh'),'ghost small')}</div>
    <div class="lb-tools">${friends&&open()?segmented('scope',SCOPES,scope,'Players'):''}${board.choice?select('lb-choice',board.choice.label,board.choice.options,choice):''}${open()?select('lb-period','Time period',PERIODS,period):''}</div></div>`;

  const ranked=e=>e.score!==null&&e.score!==undefined;
  const count=(n,[one,many])=>fmt(n)+' '+(t(n===1?one:many));
  const streak=(e,b)=>b.streak&&e.streak>0?`<span class="lb-streak" title="${t(b.streak)}"><span aria-hidden="true">🔥</span> <span class="lb-hidden">${t(b.streak)}:</span>${fmt(e.streak)}</span>`:'';
  const you=e=>e.isSelf?`<span class="lb-you">${t('You')}</span>`:'';
  const rounds=(e,b)=>b.rounds===null?'':`<small>${count(e.rounds||0,b.rounds||['round','rounds'])}</small>`;
  const score=(e,b)=>`<strong>${fmt(e.score)} <small>${t(b.unit||'pts')}</small></strong>`;
  const place=(e,rank,cls,moving,b)=>{
    const {avatar,name,banner}=look(e,moving);
    return `<li class="${cls}${e.isSelf?' is-you':''} ${banner?.cls||''}">${banner?.art||''}<span class="lb-rank">${rank?`<span class="lb-hidden">${t('Place')} </span>${rank}`:'–'}</span>
      <span class="lb-pic">${avatar}</span><span class="lb-who"><span class="player-name-wrap">${name}</span>${streak(e,b)}${you(e)}</span>
      <span class="lb-score">${ranked(e)?score(e,b)+rounds(e,b):`<small>${t('No round yet')}</small>`}</span></li>`;
  };
  const message=(title,text,action='')=>`<div class="lb-empty"><span class="empty-rank" aria-hidden="true">♧</span><h2>${t(title)}</h2><p>${t(text)}</p>${action}</div>`;
  const play=b=>btn(b.play[0],t(b.play[1]));
  const signIn=()=>`<div class="lb-buttons">${btn(register,t('Create account'))}${btn(login,t('Sign in'),'ghost')}</div>`;
  function list(){
    if(!shown)return `<p class="lb-empty" role="status">${t('Loading player rankings…')}</p>`;
    const {board:b,entries}=shown;
    if(shown.locked)return message('Sign in to see your friends','The Friends list compares your best rounds with those of the players you added.',signIn());
    if(shown.error)return `<div class="lb-empty" role="alert"><p>${esc(translateMessage(shown.error))}</p>${btn('board:refresh',t('Retry'))}</div>`;
    const top=entries.filter(ranked).slice(0,3),rest=entries.filter(e=>!top.includes(e));
    if(!top.length){
      if(shown.friends&&entries.length<2)return message('Add friends to start a rivalry','Their best rounds appear here next to yours.',btn(friendsAction,t('Open Friends')));
      return message('The first spot is open',shown.friends?'None of you has a result for this filter yet.':'No results match this filter yet. Finish a game while signed in to take first place.',user()?play(b):'');
    }
    return `<ol class="lb-podium">${top.map((e,i)=>place(e,i+1,'lb-card lb-place-'+(i+1),true,b)).join('')}</ol>
      ${rest.length?`<ol class="lb-rows" start="4">${rest.map((e,i)=>place(e,ranked(e)?i+4:0,'lb-row',false,b)).join('')}</ol>`:''}`;
  }
  function join(){
    if(!shown||shown.error||shown.locked)return '';
    const box=(title,text,buttons)=>`<section class="lb-join"><div><h2>${t(title)}</h2>${text&&`<p>${t(text)}</p>`}</div>${buttons}</section>`;
    if(!user())return box('Give your score a name','Create an account to appear here. You can keep playing as a guest.',btn(register,t('Create account')));
    // The empty list already has these buttons.
    if(!shown.entries.some(ranked))return '';
    if(shown.friends&&shown.entries.length<2)return box('Add friends to start a rivalry','Their best rounds appear here next to yours.',btn(friendsAction,t('Open Friends')));
    return shown.entries.some(e=>e.isSelf&&ranked(e))?'':box('Your next game could be here','',play(shown.board));
  }
  // All descriptions share one place, which is as high as the longest: the buttons below stay where they are.
  const about=()=>{
    const now=friendly()?FRIENDS_ABOUT:board.about;
    return [...new Set([...boards.map(b=>b.about),...friends?[FRIENDS_ABOUT]:[]])].map(text=>`<p${text===now?'':' aria-hidden="true"'}>${t(text)}</p>`).join('');
  };
  const view=()=>`<div class="lb"><section class="lb-intro"><h1>${t('Make your loop count')}</h1><div class="lb-about">${about()}</div></section>
    ${bar()}<section class="panel lb-panel" aria-label="${t('Player rankings')}">${list()}</section>${join()}<p class="lb-note">${t(note)}</p></div>`;

  /** Shows the new choice at once, keeps the old list dimmed until the new one is here, and leaves the rest of the page alone. */
  async function refresh(){
    history.replaceState(null,'','#'+address());
    const box=()=>document.querySelector('.lb');
    const swap=change=>{
      const held=document.activeElement,inside=box()?.contains(held),{id,dataset}=held||{};
      change();
      if(inside&&!held.isConnected)box().querySelector(id?'#'+id:`[data-action="${dataset.action}"]`)?.focus({preventScroll:true});
    };
    swap(()=>{box().querySelector('.lb-bar').outerHTML=bar();});
    box().querySelector('.lb-panel').setAttribute('aria-busy','true');
    if(await load()&&active()&&box())swap(()=>{box().outerHTML=view();});
  }
  /** Buttons whose action starts with "board:". */
  async function action(name){
    const [,kind,id]=name.split(':');
    if(kind==='type'){
      const next=boards.find(b=>b.id===id);
      if(!next||next===board)return;
      board=next;choose();
    }else if(kind==='scope')scope=id;
    else if(kind!=='refresh')return;
    await refresh();
  }
  /** The two selects. Returns false for any other field. */
  function change(target){
    if(target.id==='lb-period')period=target.value;
    else if(target.id==='lb-choice')choose(target.value);
    else return false;
    refresh();
    return true;
  }
  return {route,load,view,action,change};
}
