import {t} from '../../assets/i18n.js';
import {percentileBelow} from './daily-stats.js';
import {totalScore} from '../../core.js';

export function createDailyComparison({currentDailyStats, fmt, esc}) {
  function questionDailyStats(category, index, guesses) {
    const stats = currentDailyStats();
    const question = stats?.questions[category]?.[index];
    if (!question) return '';
    const got = t(question.any < 25 ? 'daily.stats.only' : 'daily.stats.got', {percent: fmt(question.any)});
    const average = category === 'anidle' ? stats.anidle.averageGuesses : null;
    const comparesGuesses = Number.isFinite(average)
      ? ' · ' + t('daily.stats.guesses', {yours: fmt(guesses || 0), average: fmt(average)})
      : '';
    return (
      '<p class="daily-compare"><span class="daily-compare-meter" aria-hidden="true"><i style="width:' +
      question.any +
      '%"></i></span><span>' +
      esc(got + comparesGuesses) +
      '</span></p>'
    );
  }
  function dailyOverall(session) {
    const stats = currentDailyStats();
    return stats
      ? difficulty(stats) + '<p class="daily-compare">' +
          esc(
            t('daily.stats.beat', {
              percent: fmt(percentileBelow(stats, totalScore(session))),
            }),
          ) +
          '</p>'
      : '';
  }
  return {questionDailyStats, dailyOverall};
}

function difficulty(stats){
  if(!stats?.scores?.length||!stats.players)return '';
  const avg=stats.scores.reduce((sum,[score,n])=>sum+score*n,0)/stats.players;
  const de=globalThis.document?.documentElement?.lang==='de';
  const levels=de?['Schwer','Mittel','Leicht']:['Hard','Medium','Easy'];
  return '<p class="daily-compare">'+(de?'Schwierigkeit':'Daily difficulty')+' · '+levels[avg<40000?0:avg<75000?1:2]+' · Ø '+Math.round(avg).toLocaleString()+'</p>';
}
