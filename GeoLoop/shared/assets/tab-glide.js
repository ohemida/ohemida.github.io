// The marker of a row of tabs slides from the old choice to the new one. The same file in all five Loops.
// A click usually draws the page again, so a CSS transition has nothing to start from: the old place is
// remembered at the click and the new marker starts there. Only transform moves (::before, see shared.css).
// The mode tabs of a game and the mode list of the overview hold the same modes in the same order. When one replaces
// the other, the marker slides in the new row, from the old mode's place there.
const GROUPS = '.segmented, .page-subnav, .appearance-tabs, .dn-modes';
const MODES = '.mode-tabs, .dn-modes';
const CHOSEN = ':scope > :is(.selected, .on, [aria-pressed="true"])';
const DURATION = 200, ARRIVED = 70, WAIT = 4000;
const keyOf = (group) => group.className.replace('is-gliding', '').trim() + '|' + group.getAttribute('aria-label');
let from = null;

function place(button) {
  const group = button.parentElement, box = button.getBoundingClientRect(), outer = group.getBoundingClientRect();
  return {x: box.left - outer.left + group.scrollLeft, y: box.top - outer.top + group.scrollTop, width: box.width, height: box.height};
}

function glide() {
  if (!from) return;
  if (performance.now() - from.clicked > WAIT) return stop();
  const groups = [...document.querySelectorAll(GROUPS)].filter((g) => g.offsetWidth);
  let group = groups.find((g) => keyOf(g) === from.key);
  if (!group && from.modes && (group = groups.find((g) => g.matches(MODES)))) {
    const old = group.children[from.index];
    if (!old) return;
    Object.assign(from, {key: keyOf(group), ...place(old)});
  }
  const button = group?.querySelector(CHOSEN);
  // The page may be drawn twice in a row: the new marker then carries on where the last one was.
  if (!button || button === from.button || button.textContent === from.text) return;
  const now = performance.now(), start = (from.started ??= now);
  from.button = button;
  if (now - start >= DURATION) return;
  const to = place(button);
  group.classList.add('is-gliding');
  // The text gets the colour that suits the marker once the marker is under it.
  if (now - start < ARRIVED) {
    button.classList.add('is-ahead');
    setTimeout(() => button.classList.remove('is-ahead'), ARRIVED - (now - start));
  }
  const animation = button.animate(
    [{transform: `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.width / to.width}, ${from.height / to.height})`}, {transform: 'none'}],
    {duration: DURATION, easing: 'cubic-bezier(.22, 1, .36, 1)', pseudoElement: '::before'},
  );
  animation.currentTime = now - start;
  const done = () => {
    if (!group.getAnimations({subtree: true}).some((a) => a !== animation && a.effect?.pseudoElement === '::before' && a.playState === 'running' && !(a instanceof CSSTransition))) group.classList.remove('is-gliding');
  };
  animation.finished.then(done, done);
}

const watcher = new MutationObserver(glide);
let timer = 0;
function stop() {
  clearTimeout(timer);
  watcher.disconnect();
  from = null;
}

document.addEventListener('click', (event) => {
  const button = event.target.closest?.('button, a'), group = button?.parentElement;
  // The Dark/Colour choice has the ink splash.
  if (!group?.matches(GROUPS) || matchMedia('(prefers-reduced-motion: reduce)').matches || 'designToggleTarget' in button.dataset) return;
  const old = group.querySelector(CHOSEN);
  stop();
  if (!old || old === button) return;
  from = {key: keyOf(group), modes: group.matches(MODES), index: [...group.children].indexOf(old), button: old, text: old.textContent, clicked: performance.now(), ...place(old)};
  watcher.observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-pressed']});
  timer = setTimeout(stop, WAIT);
}, true);
