// Motion on the game boards. The same file in all five Loops.
// A tap draws the board again, so CSS has nothing to start from: what the board looked like is remembered at the tap
// and compared with the new board. Nothing plays on a redraw nobody asked for. Only transform and opacity move, no tap
// has to wait, and with reduced motion everything is simply there.
const EASE = 'cubic-bezier(.22, 1, .36, 1)', WAIT = 6000;
const TILE = '.board-tile, .bonus-tile, .odd-card, .sort-card';
const GROUP = '.group-row, .bonus-group';
const SIDE = '.hl-card, .extra-side';
const HINT = '.extra-hint-text, .hint-answer, .hint-title:not(:empty)';
const text = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();
/** Hint buttons that were paid for carry a tick. */
const used = (root) => [...root.querySelectorAll('.hint-buttons button')].filter((el) => /^✓/.test(text(el)));
const clean = (s) => s.replace(/^[✓✗○]\s*/, '');

/** The names in a found group. */
export const groupNames = (line) => line.split(' · ').map((s) => s.trim()).filter(Boolean);
/** Which old tiles end up in which new group: [[tile, …], …] in the order of the groups. */
export function membersOf(groups, tiles) {
  const left = [...tiles];
  return groups.map((names) => names.map((name) => {
    const at = left.findIndex((tile) => tile.name === name);
    return at < 0 ? null : left.splice(at, 1)[0];
  }).filter(Boolean));
}
/** What the tap changed, from two readings of the board. */
export function changes(old, now) {
  const fresh = now.groups.filter((g) => !old.groups.some((o) => o.label === g.label));
  return {
    merged: old.tiles.length ? fresh : [],
    missed: old.submit && !fresh.length && now.wrong,
    toggled: now.tiles.filter((t) => old.tiles.some((o) => o.id === t.id && o.on !== t.on)),
    marked: now.tiles.filter((t) => t.mark && !old.tiles.some((o) => o.id === t.id && o.mark)),
    lost: now.lost > old.lost,
    advanced: now.sides.length === 2 && old.sides.length === 2 && now.sides[0].name === old.sides[1].name && now.sides[1].name !== old.sides[1].name,
    guessed: now.guesses > old.guesses,
    tried: now.tries > old.tries,
    ordered: now.order > old.order,
    answered: now.answered && !old.answered,
    failed: now.wrong && !old.wrong && !old.submit,
    hinted: now.hints > old.hints,
    earned: now.shards > old.shards,
  };
}

function read(root, look) {
  const q = (s) => [...root.querySelectorAll(s)];
  const spot = (el) => { const r = el.getBoundingClientRect(); return {x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height}; };
  return {
    tiles: q(TILE).map((el) => ({
      el, id: el.dataset.action.split(':').slice(1).join(':'), name: clean(text(el)), ...spot(el),
      on: el.getAttribute('aria-pressed') === 'true' || el.classList.contains('is-picked'),
      mark: el.dataset.mark || (el.classList.contains('is-answer') ? 'right' : /^✗/.test(text(el)) ? 'wrong' : ''),
      ...(look ? {look: skin(el)} : {}),
    })),
    groups: q(GROUP).map((el) => ({el, label: clean(text(el.querySelector('strong'))), names: groupNames(text(el.querySelector('span')))})),
    wrong: Boolean(root.querySelector('.board-feedback:is([data-kind=miss], [data-kind=near], [data-kind=repeat], [data-kind=loss]), .bonus-status[data-kind=wrong]')),
    near: Boolean(root.querySelector('.board-feedback[data-kind=near]')),
    lost: q('.hl-lives .lost, .extra-lives .is-lost').length,
    sides: q(SIDE).map((el) => ({el, name: text(el.querySelector('strong')), ...spot(el)})),
    guesses: q('.anidle-row, .dexle-row').length,
    tries: q('.extra-guesses [data-state=missed]').length,
    order: q('.bonus-order li, .sort-reveal li').length,
    answered: Boolean(root.querySelector('.result, .geo-result, .hl-end, .bonus-status:is([data-kind=right], [data-kind=part])')),
    hints: q(HINT).length + used(root).length,
    shards: Number(text(document.querySelector('.dn-shards')).replace(/\D/g, '') || 0),
  };
}
const SKIN = ['textAlign', 'textWrap', 'hyphens', 'overflowWrap', 'font', 'letterSpacing', 'textTransform', 'color', 'background', 'border', 'borderRadius', 'padding'];
function skin(el) {
  const s = getComputedStyle(el);
  return Object.fromEntries(SKIN.map((k) => [k, s[k]]));
}

let before = null, started = 0, timer = 0, done = new WeakSet(), ghosts = false;
const panel = () => document.querySelector('.game-panel');

// The page may be drawn twice in a row. The new elements then carry on where the last ones were.
function play(el, frames, duration, delay = 0) {
  if (!el?.animate) return;
  const run = el.animate(frames, {duration, delay, easing: EASE, fill: 'backwards'});
  run.currentTime = performance.now() - started;
}
const shake = (el, far = 6, delay = 0) => play(el, {transform: [0, -far, far * .8, -far * .55, far * .3, 0].map((x) => `translateX(${x}px)`)}, 340, delay);
const pop = (el, from = .8, delay = 0, duration = 220) => play(el, [{transform: `scale(${from})`}, {transform: 'none'}], duration, delay);
const rise = (el, delay = 0, y = 8) => play(el, [{opacity: 0, transform: `translateY(${y}px)`}, {opacity: 1, transform: 'none'}], 220, delay);
const slide = (el, from, to, duration = 320, delay = 0) => {
  const x = from.x - to.x, y = from.y - to.y;
  if (Math.abs(x) + Math.abs(y) > 1) play(el, [{transform: `translate(${x}px, ${y}px)`}, {transform: 'none'}], duration, delay);
};

/** Four tiles fly together and become the row of their group. */
function merge(rows, tiles) {
  const layer = ghosts ? null : document.createElement('div');
  if (layer) {
    layer.ariaHidden = 'true';
    Object.assign(layer.style, {position: 'fixed', inset: '0', zIndex: '20', overflow: 'hidden', pointerEvents: 'none'});
    document.body.append(layer);
    ghosts = true;
  }
  const members = membersOf(rows.map((r) => r.names), tiles);
  let end = 0;
  rows.forEach((row, i) => {
    const wait = i * 110, box = row.el.getBoundingClientRect();
    end = wait + 420;
    if (members[i].length) play(row.el, [{opacity: 0}, {opacity: 1}], 120, wait + 230);
    else rise(row.el, wait);
    play(row.el, {transform: ['none', 'scale(1.015)', 'none']}, 220, wait + 300);
    if (!layer) return;
    [...members[i]].sort((a, b) => a.x - b.x).forEach((tile, n, all) => {
      const ghost = document.createElement('div'), x = tile.x - scrollX, y = tile.y - scrollY;
      ghost.textContent = tile.name;
      Object.assign(ghost.style, tile.look, {display: 'grid', placeContent: 'center', position: 'absolute', boxSizing: 'border-box', margin: '0', left: x + 'px', top: y + 'px', width: tile.width + 'px', height: tile.height + 'px'});
      layer.append(ghost);
      const goX = box.left + box.width * (n + .5) / all.length - (x + tile.width / 2), goY = box.top + box.height / 2 - (y + tile.height / 2);
      // Side by side they fill the row exactly, then the row shows through.
      const there = `translate(${goX}px, ${goY}px) scale(${box.width / all.length / tile.width}, ${box.height / tile.height})`;
      ghost.animate([
        {opacity: 1, transform: 'none', easing: EASE},
        {opacity: 1, transform: there, offset: .6},
        {opacity: 0, transform: there},
      ], {duration: 420, delay: wait, fill: 'both'});
    });
  });
  if (layer) setTimeout(() => layer.remove(), end + 40);
  return end;
}

function react() {
  const root = panel();
  if (!before || !root) return;
  if (root.dataset.category !== before.category) return stop();
  if (done.has(root.firstElementChild)) return;
  const now = read(root), c = changes(before, now);
  const moved = now.tiles.filter((t) => { const o = before.tiles.find((x) => x.id === t.id); return o && Math.abs(o.x - t.x) + Math.abs(o.y - t.y) > 1; });
  const any = Object.values(c).some((v) => (Array.isArray(v) ? v.length : v));
  if (!any && !(before.shuffle && moved.length)) return;
  if (!started) started = performance.now();
  done.add(root.firstElementChild);

  if (c.merged.length) {
    const end = merge(c.merged, before.tiles);
    // The last group: all four rows hop once, one after the other.
    if (!now.tiles.length && now.groups.length === 4 && !now.wrong) now.groups.forEach((g, i) => play(g.el, {transform: ['none', 'translateY(-6px)', 'none']}, 260, end + i * 70));
  }
  if (c.merged.length || before.shuffle) for (const t of moved) slide(t.el, before.tiles.find((o) => o.id === t.id), t);
  if (c.missed) {
    // One away trembles, a real miss shakes.
    for (const t of before.tiles.filter((o) => o.on)) shake(now.tiles.find((n) => n.id === t.id)?.el, now.near ? 3 : 6);
    if (before.submit) rise(root.querySelector('.board-feedback, .bonus-status'), 0, 5);
  } else if (!before.submit) for (const t of c.toggled) {
    pop(t.el, .95, 0, 160);
    if (t.on) pop(t.el.querySelector('.bonus-rank, .sort-rank'), .4, 0, 180);
  }
  for (const t of c.marked) {
    if (t.mark === 'right') pop(t.el, .92, 60);
    else if (t.mark === 'wrong') shake(t.el);
  }
  if (c.advanced) {
    const [left, right] = now.sides;
    slide(left.el, before.sides[1], left, 300);
    play(right.el, [{opacity: 0, transform: 'translateX(36px)'}, {opacity: 1, transform: 'none'}], 260, 90);
    pop(root.querySelector('.extra-run .is-right:nth-last-child(1 of .is-right)'), .2);
    if (!c.lost) pop(root.querySelector('.hl-last, .bonus-status'), .96);
  }
  if (c.lost) {
    // The heart that just went.
    play(root.querySelector('.hl-lives .lost, .extra-lives .is-lost'), {transform: ['scale(1.7)', 'scale(.8)', 'none']}, 320);
    shake(root.querySelector('.hl-last, .bonus-status, .hl-end h2'), 5);
  }
  if (c.guessed) {
    const row = [...root.querySelectorAll('.anidle-row, .dexle-row')].find((r) => !before.rows.includes(text(r)));
    [...(row?.querySelectorAll('td') || [])].forEach((cell, i) => play(cell, [{opacity: 0, transform: 'perspective(500px) rotateX(-80deg)'}, {opacity: 1, transform: 'none'}], 260, i * 70));
  }
  if (c.tried && !c.answered) {
    shake(root.querySelector('.answer-form .form-line, .answer-form'));
    pop(root.querySelector('.extra-misses span:last-child'), .8);
  }
  if (c.ordered) root.querySelectorAll('.bonus-order li, .sort-reveal li').forEach((li, i) => rise(li, i * 60));
  if (c.hinted) {
    rise([...root.querySelectorAll(HINT)].at(-1), 0, 5);
    pop(used(root).at(-1), .95, 0, 180);
  }
  // The answer after a miss or giving up. The tiles and the hearts already show it in their games.
  if (c.failed && !c.lost && !c.marked.length && !c.ordered) shake(root.querySelector('.bonus-status[data-kind=wrong]'), 4);
  if (c.answered && !c.merged.length && !c.lost) {
    const end = root.querySelector('.result, .hl-end') || document.querySelector('.result');
    if (end?.matches('.wrong')) shake(end, 4); else if (end) rise(end);
  }
  if (c.earned) pop(document.querySelector('.dn-shards'), .82, 120);
}

const watcher = typeof MutationObserver === 'undefined' ? null : new MutationObserver(react);
function stop() {
  clearTimeout(timer);
  watcher.disconnect();
  before = null;
}
function arm(event) {
  const root = panel(), from = event.target;
  if (!root || !from.closest?.('.game-panel') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const button = from.closest('button');
  if (event.type === 'click' && (!button || button.type === 'submit' && button.form)) return;
  stop();
  const op = button?.dataset.action || '';
  before = {...read(root, /:submit$/.test(op)), category: root.dataset.category, submit: /:submit$/.test(op), shuffle: /:shuffle$/.test(op), rows: [...root.querySelectorAll('.anidle-row, .dexle-row')].map(text)};
  started = 0; ghosts = false; done = new WeakSet();
  watcher.observe(document.body, {childList: true, subtree: true});
  timer = setTimeout(stop, WAIT);
}
if (typeof document !== 'undefined') {
  document.addEventListener('click', arm, true);
  document.addEventListener('submit', arm, true);
}
