import {across} from './across.js';
export function addOperations(cloud){
  const parent=document.querySelector('#panel-dashboard');
  if(!parent||document.getElementById('ops'))return;
  const panel=document.createElement('section');
  panel.className='panel admin-section';panel.id='ops';
  panel.innerHTML='<h2>Daily health</h2><p>Signed-in accounts · UTC. Return rate compares today with the same day last week. Shard flows count net balance changes since instrumentation began, including adjustments.</p><button class="btn">Refresh all Loops</button><div class="health"></div><h2>Next seven Dailies</h2><button class="btn secondary">Validate this Loop</button><div class="validation"></div>';
  parent.append(panel);
  const [refresh,check]=panel.querySelectorAll('button');
  refresh.onclick=async()=>{
    refresh.disabled=true;
    const out=panel.querySelector('.health');out.textContent='Loading…';
    try{
      const results=await across(cloud.accessToken,'/api/admin/health');
      out.replaceChildren();
      for(const {name,data:d} of results){
        const row=document.createElement('article'),title=document.createElement('h3');
        title.textContent=name;row.append(title);
        const line=t=>row.append(Object.assign(document.createElement('p'),{textContent:t}));
        if(!d?.day)line('Unavailable or no administrator access');
        else{
          line(d.finished+'/'+d.starts+' completed · '+(d.starts?Math.round(100*d.finished/d.starts)+'%':'—')+' · '+d.errors+' player/error pairs · D7 '+(d.cohort?Math.round(100*d.returned/d.cohort)+'%':'—'));
          if(d.kinds)line(Object.entries(d.kinds).map(([k,n])=>k+' '+n).join(' · '));
          line('Shards · in '+d.earned+' · out '+d.spent+' · held '+d.balance);
          for(const a of d.alerts)line('⚠ '+a.id+' · '+a.rate+'% correct ('+a.n+' players)');
        }
        try{
          const r=await fetch('/'+name+'/',{cache:'no-store'});
          const html=await r.text();
          const id=html.match(/src="app.js\?v=([a-f0-9]+)/)?.[1];
          if(!r.ok||!id)throw Error('Missing app');
          const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(html));
          const release=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('').slice(0,16);
          line('Live release · '+release+' · app '+id+' · shared UI '+(html.match(/daily-ui.js\?v=([a-f0-9]+)/)?.[1]||'unknown'));
        }catch{line('Release unavailable')}
        out.append(row);
      }
    }catch{out.textContent='Sign in again.'}finally{refresh.disabled=false}
  };
  check.onclick=async()=>{
    check.disabled=true;const out=panel.querySelector('.validation');out.textContent='Checking…';
    try{
      const {days}=await cloud.api('/api/admin/upcoming');
      out.replaceChildren(...days.map(d=>Object.assign(document.createElement('p'),{textContent:d.day+' · '+(d.issues.join(', ')||'Passed')})));
    }catch{out.textContent='Validation unavailable.'}finally{check.disabled=false}
  };
}
