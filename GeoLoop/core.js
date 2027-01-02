// The -dle comes fifth and last in every Loop.
import {rng, shuffled} from './shared/assets/round.js';
export * from './shared/assets/round.js';
export {animeIndex} from './shared/assets/entry-index.js';
export const CATEGORIES = [
  {id:'flag', name:'Flag', verb:'Name the country', description:'Which country flies this flag?', icon:'⚑', rounds:3, max:30000},
  {id:'shape', name:'Shape', verb:'Read the outline', description:'Identify the country by its borders.', icon:'⬡', rounds:3, max:30000},
  {id:'capital', name:'Capital', verb:'Name the capital', description:'Match each country to its capital.', icon:'⌂', rounds:3, max:15000},
  {id:'clues', name:'Clues', verb:'Decode the clues', description:'Find the country from four facts.', icon:'❖', rounds:3, max:15000},
  {id:'geodle', name:'Geodle', verb:'Find the country', description:'Follow distance and direction in ten guesses.', icon:'◎', rounds:1, max:10000}
];
/** Only in the Category loop. They are graded in cloud/extra.js. */
export const MORE_CATEGORIES=[
  {id:'photo', name:'Photo', verb:'Name the country', description:'Choose from eight countries. Every miss zooms out.', badge:'3 questions / round', max:10000},
  {id:'anthem', name:'Anthem', verb:'Name the country', description:'Listen to the anthem and choose one of four countries.', badge:'3 questions / round', max:10000},
  {id:'zoom', name:'Zoom', verb:'Name the country', description:'Recognise a flag from a small detail.', badge:'3 questions / round', max:10000},
  {id:'silhouette', name:'Silhouette', verb:'Name the country', description:'Recognise a country by its landmark, animal or symbol.', badge:'3 questions / round', max:10000},
  {id:'shuffle', name:'Shuffle', verb:'Name the country', description:'Recognise a flag cut into mixed-up tiles.', badge:'3 questions / round', max:10000},
  {id:'sort', name:'Sort', verb:'Put them in order', description:'Order four countries by size, people or latitude.', badge:'3 questions / round', max:10000},
  {id:'higherlower', name:'Higher or lower', verb:'Click the higher one', description:'Compare two countries. One mistake ends the run.', badge:'10 steps / round', max:10000},
  {id:'connections', name:'Connections', verb:'Find four groups', description:'Sort sixteen countries into four groups of four.', badge:'1 game / round', max:10000},
  {id:'oddone', name:'Odd one out', verb:'Find the odd one out', description:'Three countries belong together. Find the fourth.', badge:'3 questions / round', max:10000}
];
export const LOOP_CATEGORIES=CATEGORIES, MAX_SCORE=100000, DAILY_MAX=MAX_SCORE;
export const ARCHIVE_START='2026-12-21', LEVELS=['Easy','Medium','Hard'];
export const normalize = (s) => String(s ?? '').replace(/&/g,'and').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\d]/gu,'');
/** A German name and how it is typed without its special letters: Österreich, Oesterreich. (Osterreich works anyway.) */
export const spellings = (name) => [...new Set([name, name.replace(/[äöüß]/gi, (c) => ({ä:'ae',ö:'oe',ü:'ue',ß:'ss'})[c.toLowerCase()])])];
/** A country that can be named in English and German. `german` is assets/names-de.js. The first capital stays the shown one. */
export function bothLanguages(entry, german) {
  const say=name=>german.names[name]||name, add=(names,...more)=>[...new Set([...names,...more.flatMap(spellings)])];
  return {...entry, aliases:add(entry.aliases,say(entry.title),...(german.countries[entry.id]||[])),
    capitals:add(entry.capitals,...entry.capitals.map(say),...(german.capitals[entry.id]||[]))};
}
// Suggestions show only the selected language. Typing in the other one still finds the same answer.
export function inEnglish(entry, german) {
  return {...entry, aliases:bothLanguages(entry,german).aliases,
    cities:entry.capitals.map((name,i)=>({name, aliases:[german.names[name]||name,...(i?[]:german.capitals[entry.id]||[])].flatMap(spellings)}))};
}
/** The same country as the German page shows it. `cities`: the German names of its capitals and what else finds them. */
export function inGerman(entry, german) {
  const say=name=>german.names[name]||name, capitals=[...new Set(entry.capitals.map(say))];
  return {...entry, title:say(entry.title), aliases:[entry.title,...bothLanguages(entry,german).aliases], capital:say(entry.capital), capitals,
    region:say(entry.region), continent:say(entry.continent),
    cities:capitals.map((name,i)=>({name, aliases:[...entry.capitals.filter(city=>say(city)===name),...(i?[]:german.capitals[entry.id]||[]),name].flatMap(spellings)}))};
}
// Before reveal, hide country adjectives and currencies that spell out the country stem.
export function currencyLabel(code, revealed, language) {
  const name=new Intl.DisplayNames(language,{type:'currency'}).of(code);
  if(revealed)return name+' ('+code+')';
  if(code==='AFN'||code==='BOB')return code;
  const kind=name.match(/Konvertible Mark|CFA-Franc|(CFA Franc|Convertible Mark|New Shekel|Neuer Schekel)$/)?.[0]||name.split(language==='de'?/[ -]/:' ').at(-1);
  return kind===code?code:kind+' ('+code+')';
}
export const animeTitles = (entry) => [entry.title,...(entry.aliases||[])];
export const matches = (v, list) => !!normalize(v) && list.some((x) => normalize(x) === normalize(v));
export const dayKey = (date=new Date()) => date.toISOString().slice(0,10);
// Until 2026-12-23 Geodle came before Clues. Questions are still drawn in that order, so every day keeps the ones it had.
const FIRST_ORDER=['flag','shape','capital','geodle','clues'], byCategory=ids=>ids.map(id=>CATEGORIES.find(c=>c.id===id));
/** The categories of a Duel, challenge or room in its own order. One that was started before the change has no `order`. */
export const orderOf = (record) => byCategory(record?.order || FIRST_ORDER);
function drawGame({id,rounds},entries,used,random,previous) {
  const levels=rounds===1 ? ['Mix'] : [...LEVELS];
  // Use the original four categories to give resumed and fresh Dailies identical clues.
  const draw=id==='clues' ? rng('clues:'+Array.from(used).join(',')) : random;
  const questions=levels.map(level=>{
    const pool=shuffled(entries.filter(e=>!used.has(e.id) && (rounds===1 || e.difficulty[id]===level)),draw);
    const entry=pool.find(e=>!previous?.games?.[id]?.questions.includes(e.id)) || pool[0];
    if (!entry) throw new Error('Insufficient countries for '+id+' '+level);
    used.add(entry.id);
    return entry.id;
  });
  return {questions,levels,index:0,attempt:1,guesses:[],hints:[],scores:[],answers:[],frames:[],characterRefs:[],done:false};
}
export function createSession(mode,number,seed,entries,packKey='geo-v1',previous=null) {
  const games={}, random=rng(seed), used=new Set();
  for (const c of byCategory(FIRST_ORDER)) games[c.id]=drawGame(c,entries,used,random,previous);
  return {version:4,mode,number,seed,packKey,games,createdAt:new Date().toISOString()};
}
// Keep completed rounds and their original weights. Regrade only open rounds,
// using the saved outcomes; questions and Geodle attempts don't change.
export function upgradeSession(session, entries) {
  if (!session?.games || ![2,3].includes(session.version)) return false;
  if (Object.values(session.games).every(game=>game.done)) return false;
  if (session.version===2 && session.mode!=='loop' && !session.games.clues) {
    // Rebuild the draw using the original category order (JSONB may reorder keys).
    const original=byCategory(FIRST_ORDER).filter(c=>c.id!=='clues').map(c=>session.games[c.id]);
    if (!original.every(g=>g?.questions)) return false;
    const used=new Set(original.flatMap(g=>g.questions));
    session.games.clues=drawGame(CATEGORIES.find(c=>c.id==='clues'),entries,used);
  }
  for (const {id} of sessionCategories(session)) {
    const game=session.games[id];
    if (id!=='geodle') game.scores=game.scores.map(score=>roundScore(id,{correct:score>0}));
  }
  session.version=4;
  return true;
}
export function hintNames(category) {
  if (category==='capital') return ['First letter'];
  if (category==='flag' || category==='shape') return ['Region','First letter'];
  return [];
}
export const GEODLE_GUESSES = 10;
export const HINT_COST = 2500;
export function roundScore(category,{correct,attempt=1,hints=[]}) {
  if (!correct) return 0;
  if (category==='geodle') return Math.max(0,10000-1250*Math.max(0,attempt-3));
  const {max,rounds}=CATEGORIES.find(c=>c.id===category);
  return max/rounds - HINT_COST * Math.min(hints.length,hintNames(category).length);
}
// Great-circle distance and initial bearing from the guessed country's reference point.
export function compareCountries(guess,target) {
  const a=guess.stats,b=target.stats, rad=Math.PI/180;
  const lat=a.latitude*rad,to=b.latitude*rad,dl=(b.longitude-a.longitude)*rad;
  const h=Math.sin((to-lat)/2)**2+Math.cos(lat)*Math.cos(to)*Math.sin(dl/2)**2;
  const km=Math.round(12742*Math.asin(Math.sqrt(Math.min(1,h))));
  const angle=(Math.atan2(Math.sin(dl)*Math.cos(to),Math.cos(lat)*Math.sin(to)-Math.sin(lat)*Math.cos(to)*Math.cos(dl))/rad+360)%360;
  const direction=km ? ['N','NE','E','SE','S','SW','W','NW'][Math.round(angle/45)%8] : '◎';
  const delta=(key)=>Math.sign(b[key]-a[key]);
  return {km,direction, proximity:guess.id===target.id ? 100 : Math.min(99,Math.round(100*(1-km/20016))),
    continent:guess.continent===target.continent,currency:a.currency===b.currency,
    population:delta('population'),area:delta('areaKm2')};
}
export function shareGeodle(g,label) {
  const solved=g.scores[0]>0;
  const rows=g.guesses.map(({feedback:f})=>[f.continent,!f.population,!f.area,f.currency].map(v=>v?'🟩':'⬜').join('')+' '+f.proximity+'%');
  return `GeoLoop · Geodle ${label} · ${solved ? g.guesses.length : 'X'}/${GEODLE_GUESSES}\n${rows.join('\n')}\nhttps://dailyloops.net/GeoLoop/`;
}


export function sessionCategories(session) {
  const available=LOOP_CATEGORIES.filter((c) => session?.games?.[c.id]);
  const legacyMax=session?.version===2 ? 30000 : session?.version===3 ? 22500 : null;
  return legacyMax ? available.map(c=>c.rounds===3 ? {...c,max:legacyMax} : c) : available;
}
