export function counters(user, shop, streaks, read, shiftDay, dayKey){
  if(user)return {shards:shop.balance(),streak:streaks?.daily?.current};
  let seen;
  try{seen=JSON.parse(read('streak')||'[]');}catch{seen=[];}
  return {shards:Number(read('shards'))||0,streak:seen[0]>=shiftDay(dayKey(),-1)?seen[1]:0,lastDay:seen[2]};
}
