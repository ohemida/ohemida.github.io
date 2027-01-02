export function guestStats(readLocal, GUEST_STATS_KEY, utcDay) {
  try {
    const stats = JSON.parse(readLocal(GUEST_STATS_KEY) || 'null');
    if (!stats) return {streak: 0, best: 0, shards: 0};
    const yesterday = new Date(Date.parse(utcDay() + 'T00:00:00Z') - 86400000).toISOString().slice(0, 10);
    return {...stats, streak: [utcDay(), yesterday].includes(stats.lastDay) ? stats.streak : 0};
  } catch {
    return {streak: 0, best: 0, shards: 0};
  }
}
