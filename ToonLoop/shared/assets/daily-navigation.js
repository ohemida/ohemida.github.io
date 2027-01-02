export function pageURL(action, PAGE_ACTIONS, appearance, routeHash, state) {
  const [name, a, b] = String(action || '').split(':');
  let route = null;
  if (PAGE_ACTIONS.has(action)) route = {view: action};
  else if (name === 'play' && a) route = {view: 'game', selected: a};
  else if (name === 'appearance' && !a) route = {view: 'appearance', tab: appearance.tab()};
  else if (name === 'appearance' && a === 'tab' && b) route = {view: 'appearance', tab: b};
  return route ? location.pathname + location.search + routeHash({mode: state.mode, ...route}) : null;
}
