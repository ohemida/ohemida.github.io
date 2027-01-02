let getLook=()=>({});
export function cardLook(provider){getLook=provider}
export function saveCard(el) {
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;
  const g=canvas.getContext('2d'), style=getComputedStyle(document.documentElement);
  const accent=style.getPropertyValue('--dn-accent').trim()||'#ffba54';
  g.fillStyle='#10121b';g.fillRect(0,0,1080,1920);
  g.fillStyle=accent;g.fillRect(0,0,1080,28);
  const line=(s,y,size,color='#fff')=>{g.fillStyle=color;g.font='800 '+size+'px system-ui';g.fillText(s,78,y,924)};
  line(document.querySelector('.dn-brand')?.textContent.trim()||'Daily Loops',165,68,accent);
  const look=getLook()||{};
  const names=[look.title,look.nameStyle||look.name,look.banner].filter(x=>typeof x==='string'&&!['none','classic','default'].includes(x));
  if(names.length)line(names.map(x=>x.replace(/^(geo-|pk-)?(title|banner|name)-/,'').replaceAll('-',' ')).join(' · '),254,36,accent);
  const avatar=document.querySelector('.dn-account .avatar');
  if(avatar){
    const ring=avatar.querySelector('.frame-art')||avatar;
    const frame=Array.from(ring.classList).find(c=>/^(frame-|pk-frame-)/.test(c)&&c!=='frame-art');
    const color=getComputedStyle(avatar).borderTopColor;
    g.strokeStyle=color==='rgba(0, 0, 0, 0)'?accent:color;g.lineWidth=12;
    g.beginPath();g.arc(907,147,73,0,Math.PI*2);g.stroke();
    g.fillStyle='#fff';g.font='800 44px system-ui';g.fillText(avatar.textContent.trim().slice(0,2),872,164,85);
    const art=ring.querySelector('img.frame-ring');
    if(art?.complete&&art.naturalWidth&&new URL(art.src).origin===location.origin)g.drawImage(art,820,60,174,174);
    if(frame&&!names.length)line(frame.replace(/^(pk-)?frame-/,'').replaceAll('-',' '),252,34,accent);
  }
  line(el.querySelector('h2')?.textContent||'Wrapped',370,94);
  const rows=el.querySelectorAll('.finish-row,li');
  [...rows].slice(0,8).forEach((row,i)=>{
    const y=540+i*130;
    line(row.innerText.replace(/\s+/g,' '),y,46);
    g.fillStyle=accent;g.fillRect(78,y+28,924*(parseFloat(row.querySelector('b')?.style.width)||100)/100,9);
  });
  line(el.querySelector('.finish-facts')?.innerText.replace(/\s+/g,' ')||'',1650,38,accent);
  line('dailyloops.net',1810,44);
  const a=document.createElement('a');a.download='DailyLoops.png';a.href=canvas.toDataURL();a.click();
}
