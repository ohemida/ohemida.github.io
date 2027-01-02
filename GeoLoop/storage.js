// Guest progress is a sealed server response. Preserve it in memory if this tab
// lacks storage permission or the browser is out of space.
const volatile = new Map();
let warned = false;
export function read(key) {
  if (volatile.has(key)) return volatile.get(key);
  try { return localStorage.getItem('geoloop:'+key) || undefined; } catch { return undefined; }
}
export function save(key,value) {
  try {
    if (value) localStorage.setItem('geoloop:'+key,value);
    else localStorage.removeItem('geoloop:'+key);
    volatile.delete(key);
  } catch {
    volatile.set(key,value || undefined);
    if (!warned) {
      warned=true;
      globalThis.dispatchEvent?.(new Event('geoloop:temporary'));
    }
  }
}

// Serialize read, submit and save across tabs. A second check after the network
// call also protects browsers lacking Web Locks from late responses.
async function exclusive(key,work) {
  let started=false;
  try {
    if (globalThis.navigator?.locks) {
      return await navigator.locks.request('geoloop:'+key,()=>{
        started=true;
        return work();
      });
    }
  } catch (error) {
    if (started || error.name!=='SecurityError') throw error;
  }
  return work();
}
export class ProgressChanged extends Error {
  constructor() {super('Progress changed in another tab. The latest round has been loaded.');}
}
export async function claimGuestShards(cloud) {
  return exclusive('daily',async()=>{
    const profile=read('profile');
    if (!profile || !cloud.signedIn || read('shards')==='0') return 0;
    const {moved}=await cloud.api('/api/guest/claim',{profile});
    if (moved && read('profile')===profile) {
      save('profile',undefined);
      save('shards',undefined);
    }
    return moved || 0;
  });
}
function sameTurn(before,after,category) {
  if (before.session.seed!==after.session.seed || before.session.createdAt!==after.session.createdAt) return false;
  const g=before.session.games[category],next=after.session.games[category];
  return g && next && g.index===next.index && g.attempt===next.attempt && g.scores.length===next.scores.length && g.hints.length===next.hints.length;
}
export async function play(cloud,member,mode,category,day,previous,action,value) {
  const guest=!member;
  const loop=mode==='loop';
  const practice=mode==='archive' || (mode==='infinity' && guest);
  const key=loop ? 'loop:'+category : mode==='archive' ? 'archive:'+day : mode;
  const path=loop ? '/api/loop' : practice ? '/api/practice' :
    '/api/'+mode+(guest?'/guest':'')+(action?'/action':'');
  const g=previous?.session.games[category];
  const body={
    category,day:mode==='archive' ? day : previous?.day,action,value,index:g?.index,hintCount:g?.hints.length,
    seed:previous?.session.seed,revision:previous?.revision
  };
  // What this browser played signed out today counts for the account, so nobody plays a Daily they have already seen.
  if (path==='/api/daily' && read('daily')) {
    const response=await cloud.invoke(path,{guest:read('daily')},'GET');
    save('daily',undefined);
    return response;
  }
  if (!guest && !practice) return cloud.api(path,loop||action ? body : undefined);
  return exclusive(key,async()=>{
    const token=read(key), daily=mode==='daily';
    const profile=daily ? read('profile') : undefined;
    const saved=daily ? {guest:token,profile} : {token};
    if (action && token!==(previous?.guest || previous?.token)) {
      if (!token) throw new ProgressChanged();
      // Another category may have advanced while this answer was being typed.
      // Only carry this action forward if the question itself is unchanged.
      const current=await cloud.api(daily?'/api/daily/guest':path,{...saved,category,day:body.day});
      if (!sameTurn(previous,current,category)) throw new ProgressChanged();
    }
    const response=await cloud.api(path,{...body,...saved});
    if (read(key)!==token || (daily && read('profile')!==profile)) throw new ProgressChanged();
    if (response.guest||response.token) save(key,response.guest||response.token);
    if (response.guestProfile) {
      save('profile',response.guestProfile);
      save('shards',String(response.guestStats.shards));
    }
    return response;
  });
}
