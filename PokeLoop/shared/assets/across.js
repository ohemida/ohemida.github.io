import {runtimeConfig} from '../../assets/runtime-config.js';
import {LOOPS} from './loops.js';
export const loops=LOOPS.map(({name})=>name);
export async function across(token,path,onRow,only) {
  if(!token)throw Error('Sign in again');
  return Promise.all(loops.map(async (name,i)=>{
    if (only && !only.has(LOOPS[i].id)) return;
    let data=null;
    try {
      const res=await fetch(runtimeConfig.supabaseUrl.replace(/\/$/,'')+'/functions/v1/'+name.toLowerCase(),{
        method:'POST', headers:{apikey:runtimeConfig.publishableKey,Authorization:'Bearer '+token,'Content-Type':'application/json'},
        body:JSON.stringify({path,method:'GET'}),signal:AbortSignal.timeout(20000)
      });
      if(!res.ok)throw Error();
      data=await res.json();
    }catch{}
    onRow?.(data,i);
    return {name,data};
  }));
}
