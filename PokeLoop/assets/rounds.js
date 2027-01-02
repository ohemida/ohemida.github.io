// The rounds of the Statistics page. An account's finished rounds come from the server, a guest's rounds from this browser.
import {allDone, categoriesOf, dayKey, gamePoints} from '../core.js';

export function createRounds({api, user, read, save}) {
  let rounds = [], days = [];
  function saved() {
    try { return {rounds: [], days: [], ...JSON.parse(read('statistics'))}; } catch { return {rounds: [], days: []}; }
  }
  return {
    async load() {
      ({rounds, days} = user() ? {...(await api('/api/statistics')), days: []} : saved());
    },
    clear() { rounds = []; days = []; },
    /** As shared/assets/statistics.js reads them. Rounds from the server have no key. */
    state: () => ({statistics: {version: 1, activityDays: days, rounds: rounds.map((r, i) => ({...r, key: r.key || `${r.mode}:${r.mode === 'daily' ? r.day : 'account-' + i}`}))}}),
    /** Keeps a guest's Daily or Infinity round in this browser. */
    remember(kind, session, day) {
      const list = categoriesOf(session).map(({id}) => [id, session.games[id]]);
      if (user() || !list.some(([, g]) => g.scores.length)) return;
      const all = saved(), key = kind + ':' + (day || session.number), today = dayKey(), breakdown = Object.fromEntries(list.map(([id, g]) => [id, gamePoints(g)]));
      const old = all.rounds.find((r) => r.key === key), entry = {key, mode: kind, day: day || today, number: session.number, score: Object.values(breakdown).reduce((a, b) => a + b, 0), complete: allDone(session), breakdown};
      if (old && JSON.stringify({...old, day: entry.day}) === JSON.stringify(entry)) return;
      save('statistics', JSON.stringify({rounds: [...all.rounds.filter((r) => r !== old), entry].slice(-1000), days: [...new Set([...all.days, today])].slice(-1000)}));
    },
  };
}
