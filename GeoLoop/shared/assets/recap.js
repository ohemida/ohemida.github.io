import {across} from './across.js';
import {saveCard} from './story-card.js';
export function profile(rows,highlights={},duel={}) {
  const months=new Map();
  for(const r of rows){
    const key=r.day.slice(0,7);
    const m=months.get(key)||{sum:0,n:0};
    m.sum+=r.score;m.n++;months.set(key,m);
  }
  const personality=duel?.bullet?.played>=5 && duel.bullet.played>(duel?.long?.played||0)+(duel?.quick?.played||0)?'The Speedrunner':highlights?.comeback?.guesses>=12?'The Detective':
    rows.filter(r=>r.mode==='daily').length>=rows.length*.7?'The Completionist':'The Marathoner';
  return {personality,months:[...months].sort().map(([month,m])=>[month,Math.round(m.sum/m.n)])};
}
export function recap(data,esc,language){
  const de=language==='de';
  const {rare,comeback,rival}=data.highlights||{};
  const {personality,months}=profile(data.rows,data.highlights,data.duel);
  if(!data.rows.length)return '<section class="panel recap"><button class="btn" data-all-loops>'+(de?'Alle fünf Loops':'All five Loops')+'</button><div class="combined"></div></section>';
  return `<section class="panel recap"><h2>${personality} · ${data.year}</h2><ul>
    <li>${data.rows.length}${de?' Runden · ':' rounds · '}${data.rows.reduce((s,r)=>s+r.score,0).toLocaleString()}${de?' Punkte':' points'}</li>
    ${rare?`<li>${de?'Seltenster Treffer':'Rarest win'} · ${esc(rare.id)} · ${rare.rate}${de?'% richtig':'% solved'} · ${esc(rare.day)}</li>`:''}
    ${comeback?`<li>${de?'Größtes Comeback':'Biggest comeback'} · ${comeback.guesses}${de?' Versuche · ':' guesses · '}${esc(comeback.day)}</li>`:''}
    ${rival?`<li>${de?'Häufigster Gegner':'Most played rival'} · ${esc(rival.name)} · ${rival.wins}W / ${rival.losses}L / ${rival.draws}D</li>`:''}
    </ul><h3>${de?'Durchschnitt pro Monat':'Average score by month'}</h3>${months.map(([month,score])=>`<div class="finish-row"><span>${esc(month)}</span><i><b style="width:${Math.min(100,score/1000)}%"></b></i><strong>${score.toLocaleString()}</strong></div>`).join('')}
    <button class="btn" data-recap-save>${de?'Karte speichern':'Save story card'}</button> <button class="btn secondary" data-all-loops>${de?'Alle fünf Loops':'All five Loops'}</button><div class="combined"></div></section>`;
}
export function connectRecap(ctx,getData){
  if(typeof document==='undefined')return;
  document.addEventListener('click',async e=>{
    const btn=e.target.closest?.('[data-all-loops],[data-recap-save]');
    if(!btn)return;
    const panel=btn.closest('.recap');
    if(btn.hasAttribute('data-recap-save'))return saveCard(panel);
    const target=panel.querySelector('.combined'), year=getData()?.year,owner=ctx.user()?.id;
    btn.disabled=true;target.textContent='Loading…';
    try{
      const results=await across(ctx.token(),'/api/wrapped?summary=1&year='+year);
      if(!panel.isConnected||owner!==ctx.user()?.id)return;
      const rows=results.flatMap(x=>x.data?.rows||[]);
      const available=results.filter(x=>x.data?.rows).length;
      target.replaceChildren();
      const heading=document.createElement('h2');
      heading.textContent='Daily Loops · '+year+' · '+available+'/5';
      const list=document.createElement('ul');
      for(const {name,data} of results){
        const li=document.createElement('li');
        li.textContent=name+' · '+(data?.rows?data.rows.length+' rounds · '+data.rows.reduce((s,r)=>s+r.score,0).toLocaleString()+' pts':'Unavailable');
        list.append(li);
      }
      const total=document.createElement('p');
      total.textContent=rows.length+' rounds · '+new Set(rows.map(r=>r.day)).size+' days · '+rows.reduce((s,r)=>s+r.score,0).toLocaleString()+' points';
      list.prepend(Object.assign(document.createElement('li'),{textContent:total.textContent}));
      const save=Object.assign(document.createElement('button'),{className:'btn',textContent:'Save combined card',onclick:()=>saveCard(target)});
      target.append(heading,list,save);
    }catch{target.textContent='Could not load the recap.'}finally{btn.disabled=false}
  });
}
