// Translates between the shared friends page (shared/assets/friends-ui.js) and PokeLoop's server, which knows players by
// their name and never sends ids. '@' keeps a name made of digits from being read as a number.
const mark = (p) => ({...p, userId: '@' + p.username});
export const friendsAPI = (api) => async (path, body) => {
  const [route, query] = path.split('?'), action = route.split('/')[3];
  if (action) return api('/api/friends', {action, username: body.username ?? body.userId.slice(1)});
  const data = await api(route, {day: new URLSearchParams(query).get('day')});
  return {...data, friendCount: data.players.length - 1, players: data.players.map(mark), incoming: data.incoming.map(mark), outgoing: data.outgoing.map(mark)};
};
