// "How others did", under a finished Daily.
import {t} from '../shared/assets/i18n.js';

export function createDailyCompare({api, token, fmt, changed}) {
  const days = new Map();
  /** The stats of a day, or null while they load or fewer than five accounts have finished it. */
  function statsFor(day) {
    const known = days.get(day);
    if (known && (known.pending || Date.now() - known.at < (known.stats ? 300_000 : 30_000))) return known.stats;
    const record = {pending: true, stats: known?.stats || null};
    days.set(day, record);
    api('/api/daily/stats', {day, token: token(day)}).then((reply) => { record.stats = reply.stats; }, () => {}).finally(() => {
      Object.assign(record, {pending: false, at: Date.now()});
      if (record.stats && !known?.stats) changed(day);
    });
    return record.stats;
  }
  return {
    clear: () => days.clear(),
    question(day, category, i, guesses) {
      const stats = statsFor(day), percent = stats?.questions[category][i];
      if (percent === undefined) return '';
      const text = t(!percent ? 'No one got this' : percent < 25 ? 'Only {n}% got this' : '{n}% got this', {n: percent}) + (guesses && category === 'dexle' && stats.averageGuesses ? ' · ' + t('You took {n} · average {average}', {n: fmt(guesses), average: fmt(stats.averageGuesses)}) : '');
      return `<p class="daily-compare"><span class="daily-meter" aria-hidden="true"><i style="width:${percent}%"></i></span>${text}</p>`;
    },
    overall(day, score) {
      const stats = statsFor(day);
      if (!stats) return '';
      const below = stats.scores.reduce((n, [points, players]) => n + (points < score ? players : 0), 0);
      return difficulty(stats)+`<p class="daily-compare">${t('You beat {n}% of players', {n: Math.round((100 * below) / stats.players)})}</p>`;
    },
  };
}

function difficulty(stats){
  if(!stats?.scores?.length||!stats.players)return '';
  const avg=stats.scores.reduce((sum,[score,n])=>sum+score*n,0)/stats.players;
  const de=globalThis.document?.documentElement?.lang==='de';
  const levels=de?['Schwer','Mittel','Leicht']:['Hard','Medium','Easy'];
  return '<p class="daily-compare">'+(de?'Schwierigkeit':'Daily difficulty')+' · '+levels[avg<40000?0:avg<75000?1:2]+' · Ø '+Math.round(avg).toLocaleString()+'</p>';
}
