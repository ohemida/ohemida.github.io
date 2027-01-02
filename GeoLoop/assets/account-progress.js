export function guestHeader(result, user, save, dayKey, read, yesterday){
  const stats=result?.guestStats;
  if(stats&&!user)save('streak',JSON.stringify([dayKey(),stats.streak,stats.lastDay]));
  let seen;
  try{seen=JSON.parse(read('streak')||'[]');}catch{seen=[];}
  return {shards:stats?.shards??(Number(read('shards'))||0),streak:stats?.streak??(seen[0]>=yesterday()?seen[1]:0),lastDay:stats?stats.lastDay:seen[2]};
}
