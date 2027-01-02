import {addOperations} from './operations.js';
// The admin page of all five Loops. What differs is in each Loop's assets/admin.loop.js; sections that only some
// Loops have are parts (admin.moderation.js, admin.silhouettes.js):
// part(page) => {render, stats, column: {label, cell}, tools, actions, prepare}, all of them optional.
import {runtimeConfig} from '../../assets/runtime-config.js';
import {LOOP} from '../../assets/loop.js';
import loop from '../../assets/admin.loop.js';
import {createDayTools} from './admin.days.js';

function escapeHtml(value) {
  const text = document.createElement('span');
  text.textContent = value;
  return text.innerHTML.replaceAll('"', '&quot;');
}
// Same design as the game (this browser's saved look).
loop.start();
// Tabs: the open tab lives in the address (admin.html#players), so a reload or a shared link opens it again.
const tabs = [...document.querySelectorAll('.admin-tabs [role="tab"]')];
let activeTab = null;
function showTab(name, focus = false) {
  const shown = tabs.filter((t) => !t.hidden);
  const tab = shown.find((t) => t.dataset.tab === name) || shown[0];
  activeTab = tab.dataset.tab;
  for (const link of document.querySelectorAll('#admin-loops a')) link.hash = activeTab;
  for (const t of tabs) {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.classList.toggle('selected', on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  }
  if (focus) tab.focus();
  if (location.hash !== '#' + activeTab) history.replaceState(null, '', '#' + activeTab);
}
for (const t of tabs) t.addEventListener('click', () => showTab(t.dataset.tab));
document.querySelector('.admin-tabs').addEventListener('keydown', (event) => {
  const shown = tabs.filter((t) => !t.hidden),
    at = shown.findIndex((t) => t.dataset.tab === activeTab);
  const next = {ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: shown.length - 1}[event.key];
  if (next === undefined) return;
  event.preventDefault();
  showTab(shown[(next + shown.length) % shown.length].dataset.tab, true);
});
addEventListener('hashchange', () => showTab(location.hash.slice(1)));
showTab(location.hash.slice(1));
await loop.gate?.();
const cloud = loop.createCloudRuntime(runtimeConfig);
await cloud.start();
const status = document.querySelector('#status');
let search = '',
  openPlayer = null,
  data = null;
const joined = (value) => String(value).slice(0, 10);
function node(tag, text, cls) {
  const n = document.createElement(tag);
  if (text !== undefined && text !== null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function btn(text, onClick, cls = '') {
  const b = node('button', text, ('btn ' + cls).trim());
  b.type = 'button';
  b.addEventListener('click', () => onClick(b));
  return b;
}
function request(path, payload) {
  return cloud.api(path, payload);
}
async function write(payload, button, message = 'Changes saved.') {
  if (button) button.disabled = true;
  try {
    const result = await request('/api/admin/action', payload);
    await load();
    status.textContent = typeof message === 'function' ? message(result) : message;
    return result;
  } catch (error) {
    status.textContent = error.message;
  } finally {
    if (button) button.disabled = false;
  }
}
const fmt = (n) => (n === null || n === undefined ? '—' : Number(n).toLocaleString('en-US'));
const NAMES = loop.names;
const parts = loop.parts.map((part) => part({request, write, load, node, btn, fmt, escapeHtml, status, loop, get data() { return data; }}));
const columns = parts.map((part) => part.column).filter(Boolean);

const MAX_STREAK = 1_000_000_000;
function streakForm(player, name, mode, streak) {
  const form = node('form', null, 'row streak-form');
  const label = node('strong', name);
  const numberField = (name, value) => {
    const field = node('label', name);
    const input = node('input');
    input.type = 'number';
    input.min = '0';
    input.max = String(MAX_STREAK);
    input.step = '1';
    input.required = true;
    input.value = value;
    field.append(input);
    form.append(field);
    return input;
  };
  form.setAttribute('aria-label', name + ' streak');
  form.dataset.mode = mode;
  form.append(label);
  const current = numberField('Current', streak.current);
  const best = numberField('Best', streak.best);
  const save = node('button', 'Save', 'btn ghost');
  save.type = 'submit';
  save.setAttribute('aria-label', 'Save ' + name + ' streak');
  form.append(save);
  for (const input of [current, best]) input.addEventListener('input', () => best.setCustomValidity(''));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (best.valueAsNumber < current.valueAsNumber) {
      best.setCustomValidity('Best must be at least as high as current.');
      best.reportValidity();
      return;
    }
    write(
      {action: 'set-streak', userId: player.id, mode, current: current.valueAsNumber, best: best.valueAsNumber},
      save,
      mode === 'daily' ? 'Daily streak saved.' : name + ' streak saved.',
    );
  });
  return form;
}
function streakEditor(player) {
  const panel = node('div', null, 'admin-streak-editor');
  const loadStatus = node('p', 'Loading streaks…', 'muted small');
  loadStatus.setAttribute('role', 'status');
  panel.append(loadStatus);
  request('/api/admin/action', {action: 'read-streaks', userId: player.id})
    .then(({infinity}) => {
      loadStatus.remove();
      panel.append(streakForm(player, 'Infinity', 'infinity', infinity));
    })
    .catch((error) => {
      loadStatus.textContent = error.message;
    });
  return panel;
}
const dayTools = createDayTools({
  request,
  node,
  btn,
  fmt,
  names: () => NAMES,
  onChange: (player) => {
    const row = document.querySelector(`[data-player="${player.id}"] .player-head`);
    if (!row) return;
    row.querySelector('.cell.streak').textContent = fmt(player.streak);
    row.querySelector('.week-strip').replaceWith(dayTools.week(player));
  },
});
/** The Daily block of an open player: the calendar, and the total below it. Both always say the same. */
function dailyEditor(player) {
  const total = node('div', null, 'admin-streak-editor');
  const calendar = dayTools.calendar(player, ({current, best}) => {
    const form = streakForm(player, 'Streak in total', 'daily', {current, best});
    form.append(node('span', 'Saving a number ticks its days.', 'muted small'));
    total.replaceChildren(form);
  });
  calendar.querySelector('.day-main').append(total);
  return calendar;
}

function overview() {
  addOperations(cloud);
  const box = document.querySelector('#overview');
  box.replaceChildren();
  const players = data.players,
    admins = players.filter((p) => p.role === 'admin').length;
  const total = data.loops?.loops?.find((l) => l.loop === LOOP)?.players;
  for (const [label, value] of [
    [total === undefined ? 'Players shown' : `Players (${fmt(players.length)} shown)`, total ?? players.length],
    ['Admins', data.adminCount ?? admins],
    ...parts.flatMap((part) => part.stats?.() || []),
  ]) {
    const card = node('div', null, 'stat panel');
    card.append(node('strong', fmt(value)), node('span', label));
    box.append(card);
  }
  if (!data.ownerConfigured)
    box.append(
      node(
        'p',
        `Admin roles are locked: set the Edge Function secret ${LOOP.toUpperCase()}_OWNER_ID to the owner’s account id to promote or remove admins here.`,
        'muted small',
      ),
    );
}

function playerCard(player) {
  const card = node('article', null, 'player' + (openPlayer === player.id ? ' open' : '')),
    head = node('button', null, 'player-head');
  head.type = 'button';
  card.className += loop.bannerClass?.(player) || '';
  card.dataset.player = player.id;
  const identity = node('span', null, 'admin-player-name');
  identity.innerHTML =
    loop.avatar(player, escapeHtml) +
    '<strong>' +
    loop.nameMarkup(player.username, player, escapeHtml) +
    '</strong>';
  if (player.role === 'admin') identity.append(node('span', player.isOwner ? 'Owner' : 'Admin', 'badge admin'));
  head.setAttribute('aria-expanded', String(openPlayer === player.id));
  // Each cell carries its column name so phones can show it as a small label.
  const cell = (label, value, cls = '') => {
    const c = node('span', value, 'cell ' + cls);
    c.dataset.label = label;
    return c;
  };
  head.append(
    identity,
    cell('Streak', fmt(player.streak), 'num streak'),
    dayTools.week(player),
    cell('Shards', fmt(player.shards), 'num'),
    cell('Best daily', fmt(player.bestDaily), 'num'),
    cell('Best ∞', fmt(player.bestInfinity), 'num'),
    ...columns.map((column) => cell(column.label, ...column.cell(player))),
    cell('Joined', player.created ? joined(player.created) : '—', 'date'),
    node('span', '›', 'chevron'),
  );
  head.addEventListener('click', () => {
    openPlayer = openPlayer === player.id ? null : player.id;
    renderPlayers();
    document.querySelector(`[data-player="${player.id}"]`)?.scrollIntoView({block: 'nearest'});
  });
  card.append(head);
  if (openPlayer !== player.id) return card;
  const body = node('div', null, 'player-body');
  // The controls sit in labelled blocks; everything that removes data is in the Danger zone at the end.
  const block = (title, cls = '') => {
    const b = node('section', null, 'admin-block' + (cls ? ' ' + cls : ''));
    b.append(node('h3', title));
    return b;
  };
  // shards
  const shards = node('form', null, 'row'),
    input = node('input'),
    save = node('button', 'Set balance', 'btn ghost'),
    add = node('input'),
    addBtn = node('button', 'Add / remove', 'btn ghost');
  input.type = 'number';
  input.min = '0';
  input.max = '1000000000';
  input.value = player.shards;
  input.setAttribute('aria-label', 'Shard balance');
  save.type = 'submit';
  add.type = 'number';
  add.placeholder = '+500 or -200';
  add.setAttribute('aria-label', 'Shards to add');
  addBtn.type = 'button';
  shards.addEventListener('submit', (e) => {
    e.preventDefault();
    write({action: 'set-shards', userId: player.id, shards: Number(input.value)}, save);
  });
  addBtn.addEventListener('click', () => {
    const amount = Number(add.value);
    if (!Number.isSafeInteger(amount) || !amount) {
      status.textContent = 'Enter a whole number like 500 or -200.';
      return;
    }
    write({action: 'add-shards', userId: player.id, amount}, addBtn, (r) => `Balance is now ◇ ${fmt(r.shards)}.`);
  });
  shards.append(node('label', 'Loop Shards'), input, save, add, addBtn);
  const daily = block('Dailies and streak', 'wide');
  daily.append(dailyEditor(player));
  const progress = block('Shards and Infinity');
  progress.append(shards, streakEditor(player));
  // cosmetics
  const items = node('div', null, 'row'),
    select = node('select');
  select.setAttribute('aria-label', 'Cosmetic');
  for (const id of data.cosmetics || []) {
    const o = node('option', (player.owned.includes(id) ? '✓ ' : '') + id);
    o.value = id;
    select.append(o);
  }
  items.append(
    node('label', 'Item'),
    select,
    btn('Give item', (b) =>
      write(
        {action: 'grant-item', userId: player.id, item: select.value},
        b,
        `Gave ${select.value} to ${player.username}.`,
      ),
    ),
    btn(
      'Take away',
      (b) =>
        write(
          {action: 'revoke-item', userId: player.id, item: select.value},
          b,
          `Removed ${select.value} from ${player.username}.`,
        ),
      'ghost',
    ),
  );
  // Give everything of one type, or everything at once.
  const bulk = node('div', null, 'row admin-grant-all');
  const types = data.cosmeticTypes || {};
  const groups = [
    ['frame', 'frames'],
    ['title', 'titles'],
    ['name', 'name colours'],
    ['banner', 'banners'],
    ['effect', 'effects'],
  ].filter(([type]) => Object.values(types).includes(type));
  bulk.append(
    node('label', 'Give all'),
    ...groups.map(([type, label]) =>
      btn(
        label,
        (b) =>
          write(
            {action: 'grant-all', userId: player.id, type},
            b,
            (r) => `Gave ${player.username} all ${label} (${fmt(r.added)} new).`,
          ),
        'ghost',
      ),
    ),
    btn('Everything', (b) =>
      write(
        {action: 'grant-all', userId: player.id, type: 'all'},
        b,
        (r) => `Gave ${player.username} every cosmetic (${fmt(r.added)} new).`,
      ),
    ),
  );
  const cosmetics = block('Cosmetics');
  cosmetics.append(
    items,
    bulk,
    node(
      'p',
      `Owns ${player.owned.length} item(s): ${player.owned.join(', ') || 'none'} · Frame: ${player.frame}`,
      'muted small',
    ),
  );
  // account
  const rename = node('div', null, 'row'),
    name = node('input');
  name.value = player.username;
  name.setAttribute('aria-label', 'New username');
  name.maxLength = 24;
  rename.append(
    node('label', 'Username'),
    name,
    btn('Rename', (b) =>
      write({action: 'rename', userId: player.id, username: name.value.trim()}, b, 'Username changed.'),
    ),
  );
  const tools = node('div', null, 'row wrap'),
    danger = node('div', null, 'row wrap');
  // Only the owner can promote or demote administrators; the owner cannot be demoted.
  // Giving access sits with the account tools, taking it away in the Danger zone.
  if (data.isOwner && !player.isOwner)
    (player.role === 'admin' ? danger : tools).append(
      btn(
        player.role === 'admin' ? 'Remove admin' : 'Make admin',
        (b) => {
          if (
            confirm(
              `${player.role === 'admin' ? 'Remove' : 'Give'} administrator access ${player.role === 'admin' ? 'from' : 'to'} ${player.username}?`,
            )
          )
            write({action: 'set-admin', userId: player.id, admin: player.role !== 'admin'}, b);
        },
        player.role === 'admin' ? 'ghost danger' : 'ghost',
      ),
    );
  danger.append(
    btn(
      'Reset today’s daily',
      (b) => {
        if (confirm(`Let ${player.username} play today’s daily again? Today’s daily score is removed.`))
          write({action: 'reset-daily', userId: player.id}, b, 'Today’s daily was reset.');
      },
      'ghost danger',
    ),
  );
  for (const part of parts) part.tools?.(player, tools, danger);
  for (const [mode, label] of [
    ['infinity', 'Clear Infinity scores'],
    ['daily', 'Clear daily scores'],
    ['all', 'Clear all scores'],
  ])
    danger.append(
      btn(
        label,
        (b) => {
          if (confirm(`${label} for ${player.username}? This removes them from the leaderboards and cannot be undone.`))
            write({action: 'clear-scores', userId: player.id, mode}, b, 'Scores removed.');
        },
        'ghost danger',
      ),
    );
  const meta = node(
    'p',
    `Account id ${player.id}${player.created ? ' · joined ' + joined(player.created) : ''} `,
    'muted small',
  );
  meta.append(
    btn(
      'Copy id',
      (b) =>
        navigator.clipboard
          .writeText(player.id)
          .then(() => (b.textContent = 'Copied'))
          .catch(() => (status.textContent = 'Copying is blocked in this browser.')),
      'ghost mini',
    ),
  );
  const account = block('Account');
  account.append(rename, ...(tools.childElementCount ? [tools] : []), meta);
  const dangerZone = block('Danger zone', 'danger-zone wide');
  dangerZone.append(danger);
  body.append(daily, progress, cosmetics, account, dangerZone);
  card.append(body);
  return card;
}

const ACTIONS = {
  'set-streak': 'set streak',
  'set-day': 'corrected a Daily day',
  'set-daily-score': 'corrected Daily points',
  'set-shards': 'set shards',
  'add-shards': 'changed shards',
  'grant-item': 'gave item',
  'revoke-item': 'took item',
  'grant-all': 'gave all cosmetics',
  rename: 'renamed',
  'set-admin': 'changed admin access',
  'reset-daily': 'reset the daily',
  'clear-scores': 'cleared scores',
  'set-price': 'changed a price',
  ...Object.assign({}, ...parts.map((part) => part.actions)),
};
function adminLog() {
  const section = document.querySelector('#log-section');
  section.hidden = !Array.isArray(data.adminLog);
  document.querySelector('#tab-log').hidden = section.hidden;
  if (section.hidden) return;
  const box = document.querySelector('#admin-log');
  box.replaceChildren();
  for (const entry of data.adminLog) {
    const row = node('li');
    const when = node('time', entry.at ? entry.at.slice(0, 16).replace('T', ' ') : '', 'muted');
    if (entry.at) when.dateTime = entry.at;
    const detail = Object.entries(entry.detail || {})
      .map(([k, v]) => (k === 'done' ? (v ? 'counts' : 'does not count') : `${k} ${typeof v === 'number' ? fmt(v) : v}`))
      .join(', ');
    row.append(
      when,
      node('strong', entry.actorName || 'Admin'),
      node('span', ACTIONS[entry.action] || entry.action),
      node('strong', entry.target ? entry.targetName || 'deleted player' : ''),
      node('span', detail, 'muted'),
    );
    if(entry.action==='set-shards' && entry.target && Number.isInteger(entry.detail?.previous)){
      row.append(btn('Restore previous balance', async button=>{
        if(!confirm('Restore '+entry.detail.previous+' shards? This creates a new log entry.'))return;
        await write({action:'set-shards',userId:entry.target,expected:entry.detail.shards,shards:entry.detail.previous},button);
      },'ghost mini'));
    }
    box.append(row);
  }
  if (!data.adminLog.length) box.append(node('li', 'No changes yet.', 'muted'));
}

const LOOP_NAMES = {aniloop: 'AniLoop', gameloop: 'GameLoop', toonloop: 'ToonLoop', geoloop: 'GeoLoop', pokeloop: 'PokeLoop'};
function loops() {
  const section = document.querySelector('#loops-section'),
    stats = data.loops;
  section.hidden = !stats?.loops?.length;
  if (section.hidden) return;
  const table = node('table', null, 'loop-table'),
    head = node('tr');
  for (const label of ['Loop', 'Players', 'New (7 days)', 'Active (7 days)', 'Dailies today', 'Dailies (7 days)'])
    head.append(node('th', label));
  table.append(head);
  for (const loop of stats.loops) {
    const row = node('tr', null, loop.loop === LOOP ? 'this-loop' : '');
    row.append(node('td', LOOP_NAMES[loop.loop] || loop.loop));
    for (const key of ['players', 'newPlayers7d', 'active7d', 'dailiesToday', 'dailies7d'])
      row.append(node('td', fmt(loop[key] || 0)));
    table.append(row);
  }
  const note = node(
    'p',
    `${fmt(stats.logins || 0)} login(s) in total · ${fmt(stats.multiLoop || 0)} play more than one Loop`,
    'muted small',
  );
  // Six columns do not fit a phone: the table scrolls sideways inside its card instead of overflowing it.
  const scroller = node('div', null, 'loop-table-scroll');
  scroller.append(table);
  document.querySelector('#loops').replaceChildren(scroller, note);
}
// Sorting happens in the browser on the players already loaded; null keeps the server order (newest first).
const SORTS = {
  username: (p) => p.username.toLowerCase(),
  streak: (p) => p.streak ?? -1,
  shards: (p) => p.shards,
  bestInfinity: (p) => p.bestInfinity ?? -1,
  bestDaily: (p) => p.bestDaily ?? -1,
  created: (p) => String(p.created || ''),
};
let sort = null;
function columnHeader() {
  const header = node('div', null, 'player-columns');
  header.setAttribute('role', 'row');
  for (const [key, label, cls] of [
    ['username', 'Player', ''],
    ['streak', 'Streak', 'num'],
    [null, 'Last 7 days', ''],
    ['shards', 'Shards', 'num'],
    ['bestDaily', 'Best daily', 'num'],
    ['bestInfinity', 'Best ∞', 'num'],
    ...columns.map((column) => [null, column.label, '']),
    ['created', 'Joined', 'date'],
  ]) {
    if (!key) {
      header.append(node('span', label, 'col'));
      continue;
    }
    const active = sort?.key === key;
    const b = btn(
      label + (active ? (sort.dir === 1 ? ' ↑' : ' ↓') : ''),
      () => {
        // Text sorts A→Z first, numbers and dates highest/newest first; a third click returns to the default.
        const first = key === 'username' ? 1 : -1;
        sort = !active ? {key, dir: first} : sort.dir === first ? {key, dir: -first} : null;
        renderPlayers();
      },
      'col sort ' + cls + (active ? ' active' : ''),
    );
    b.classList.remove('btn');
    b.setAttribute('aria-sort', active ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none');
    header.append(b);
  }
  header.append(node('span', '', 'col'));
  return header;
}
function renderPlayers() {
  const list = document.querySelector('#players');
  let players = dayTools.filtered(data.players);
  if (sort) {
    const value = SORTS[sort.key];
    players = [...players].sort((a, b) => (value(a) > value(b) ? 1 : value(a) < value(b) ? -1 : 0) * sort.dir);
  }
  list.replaceChildren(dayTools.filterBar(data.players, renderPlayers), columnHeader(), ...players.map(playerCard));
  if (!players.length) list.append(node('p', 'No players here.', 'muted'));
}
// Cosmetic prices: one row per item, grouped by type. Saving a default price removes the override.
const PRICE_TYPES = {frame: 'Frames', title: 'Titles', name: 'Name colours', banner: 'Banners', effect: 'Effects'};
const priceEditor = document.querySelector('#prices');
function prices() {
  if (priceEditor.hidden) return;
  const catalogue = data.catalogue || [],
    overrides = data.prices || {};
  const groups = Object.entries(PRICE_TYPES).map(([type, label]) => {
    const items = catalogue.filter((c) => c.type === type).sort(
      (a, b) => (overrides[a.id] ?? a.price) - (overrides[b.id] ?? b.price) || a.name.localeCompare(b.name),
    );
    const group = node('div', null, 'price-group');
    group.append(node('h3', `${label} (${items.length})`));
    for (const item of items) {
      const changed = Object.hasOwn(overrides, item.id),
        current = changed ? overrides[item.id] : item.price;
      const form = node('form', null, 'price-row' + (changed ? ' is-changed' : ''));
      const label = node('label', null, 'price-name');
      label.append(node('span', item.name), node('small', item.id, 'muted'));
      const input = document.createElement('input');
      Object.assign(input, {type: 'number', min: 0, max: 1000000, step: 1, required: true, value: current});
      input.setAttribute('aria-label', 'Price of ' + item.name);
      label.htmlFor = input.id = 'price-' + item.id;
      const save = node('button', 'Save', 'btn small');
      save.type = 'submit';
      form.append(label, node('span', changed ? 'Default ' + fmt(item.price) : 'Default', 'muted small'), input, save);
      if (changed)
        form.append(
          btn('Reset', (b) => write({action: 'set-price', item: item.id, price: null}, b, `${item.name}: back to ${fmt(item.price)}.`), 'ghost small'),
        );
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const price = Number(input.value);
        write({action: 'set-price', item: item.id, price}, save, `${item.name}: now ${fmt(price)} shards.`);
      });
      group.append(form);
    }
    return group;
  });
  const count = Object.keys(overrides).length;
  priceEditor.replaceChildren(node('p', count ? `${count} price${count === 1 ? '' : 's'} changed from the default.` : 'All prices are at their default.', 'muted'), ...groups);
}
document.querySelector('#prices-toggle').addEventListener('click', ({currentTarget}) => {
  priceEditor.hidden = !priceEditor.hidden;
  currentTarget.textContent = priceEditor.hidden ? 'Show prices' : 'Hide prices';
  currentTarget.setAttribute('aria-expanded', String(!priceEditor.hidden));
  prices();
});
function ownerMenu() {
  const brand = document.querySelector('.admin-top .dn-brand');
  const existing = document.querySelector('#admin-loops');
  if (!data.isOwner) {
    existing?.parentElement.replaceWith(brand);
    return;
  }
  if (existing) return;
  const wrap = node('div', null, 'dn-brandbox');
  const toggle = node('button', '\u2304', 'dn-loops-btn');
  toggle.type = 'button';
  toggle.setAttribute('aria-label', 'Switch Loop admin');
  toggle.setAttribute('aria-controls', 'admin-loops');
  const menu = node('nav', null, 'dn-loops');
  menu.id = 'admin-loops';
  menu.setAttribute('aria-label', 'Loop admin pages');
  for (const [id, name] of Object.entries(LOOP_NAMES)) {
    const link = node('a', name);
    link.href = '/' + name + '/admin.html#' + activeTab;
    const icon = node('img');
    icon.src = '/' + name + '/assets/mark.svg';
    icon.alt = '';
    icon.width = icon.height = 18;
    link.prepend(icon);
    if (id === LOOP) {
      link.className = 'on';
      link.setAttribute('aria-current', 'page');
    }
    menu.append(link);
  }
  function open(on) {
    menu.hidden = !on;
    toggle.setAttribute('aria-expanded', String(on));
  }
  open(false);
  toggle.onclick = () => open(menu.hidden);
  wrap.onkeydown = e => {
    if (e.key === 'Escape') { open(false); toggle.focus(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      open(true);
      const links = [...menu.children], index = links.indexOf(document.activeElement);
      const next = e.key === 'ArrowDown' ? index + 1 : (index <= 0 ? links.length - 1 : index - 1);
      links[next % links.length].focus();
    }
  };
  wrap.onfocusout = e => { if (!wrap.contains(e.relatedTarget)) open(false); };
  document.addEventListener('click', e => { if (!wrap.contains(e.target)) open(false); });
  brand.replaceWith(wrap);
  wrap.append(brand, toggle, menu);
}

const filters = new URLSearchParams();
function reloadPage(name, index) {
  filters.set(name, index);
  load().catch(error => { status.textContent = error.message; });
}
function pageControls(name, selector) {
  const info = data.pages?.[name];
  if (!info) return;
  const list = document.querySelector(selector);
  let bar = document.getElementById('pager-' + name);
  if (!bar) {
    bar = node('div', null, 'admin-pager');
    bar.id = 'pager-' + name;
    list.before(bar);
    const form = node('form', null, 'admin-filters');
    function field(key, label, options, type = 'search') {
      const control = node(options ? 'select' : 'input');
      control.name = key;
      control.setAttribute('aria-label', label);
      if (options) {
        control.add(new Option(label, ''));
        for (const [v, text] of options) control.add(new Option(text, v));
      } else {
        control.type = type;
        control.placeholder = label;
        control.maxLength = 100;
      }
      const container = node('label', label);
      container.append(control);
      form.append(container);
    }
    if (name === 'log') {
      field('date', 'Date (UTC)', null, 'date');
      field('action', 'All actions', Object.entries(ACTIONS).sort((a,b) => a[1].localeCompare(b[1])));
      field('actor', 'Admin username or ID');
    }
    if (name === 'reports') {
      field('term', 'Search reports');
      field('category', 'All categories', []);
    }
    if (form.children.length) {
      function apply() {
        for (const [key, val] of new FormData(form)) filters.set(key, val);
        reloadPage(name, 0);
      }
      form.append(node('button', 'Apply', 'btn'), btn('Reset', () => { form.reset(); apply(); }, 'ghost'));
      form.onsubmit = e => { e.preventDefault(); apply(); };
      bar.append(form);
    }
    bar.append(node('div', null, 'admin-page-row'));
  }
  if (name === 'reports') {
    const select = bar.querySelector('select'), selected = select.value;
    select.replaceChildren(new Option('All categories (' + fmt(info.all) + ')', ''));
    for (const [key, count] of info.categories) select.add(new Option(key + ' (' + fmt(count) + ')', key));
    if (selected && ![...select.options].some(o => o.value === selected)) select.add(new Option(selected + ' (0)', selected));
    select.value = selected;
  }
  const {index, size, total} = info;
  filters.set(name, index);
  const last = Math.max(0, Math.ceil(total / size) - 1);
  const row = bar.lastElementChild;
  const button = (label, target) => {
    const b = btn(label, () => reloadPage(name, target), 'ghost mini');
    b.disabled = target === index || target < 0 || target > last;
    return b;
  };
  const range = node('span', (total ? fmt(index * size + 1) + '–' + fmt(Math.min(total, (index + 1) * size)) : '0') + ' of ' + fmt(total));
  range.setAttribute('aria-live', 'polite');
  row.replaceChildren(button('First', 0), button('Previous', index - 1), range, button('Next', index + 1), button('Last', last));
}
function render() {
  overview();
  prices();
  loops();
  renderPlayers();
  for (const part of parts) part.render?.();
  adminLog();
  ownerMenu();
  pageControls('players', '#players');
  pageControls('reports', '#reports');
  pageControls('log', '#admin-log');
  showTab(activeTab);
}
// Only the newest request may draw: a slow answer to an older search must not replace a newer one.
let loadCount = 0;
async function load() {
  const ticket = ++loadCount;
  filters.set('q', search);
  const result = await request('/api/admin?' + filters);
  if (ticket !== loadCount) return;
  data = loop.prepare ? loop.prepare(result) : result;
  data.players = data.players.map((p) => ({
    owned: [],
    frame: 'classic',
    bestInfinity: null,
    bestDaily: null,
    pictureStatus: null,
    ...p,
  }));
  status.textContent = `Signed in as administrator · ${data.players.length} player(s) shown`;
  document.querySelector('#updated').textContent =
    'Updated ' + new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  render();
  document.querySelector('#content').hidden = false;
}
const thumb = (src) => {
  if (!src || !/^https:\/\//.test(src)) return null;
  const img = node('img');
  // Wiki pictures (Fandom) only load with the page as referrer.
  img.referrerPolicy = 'strict-origin-when-cross-origin';
  img.loading = 'lazy';
  img.alt = '';
  img.src = loop.resized?.test(src)
    ? `https://wsrv.nl/?url=${encodeURIComponent(src)}&w=160&output=webp`
    : src;
  img.addEventListener(
    'error',
    () => {
      if (img.src !== src) img.src = src;
    },
    {once: true},
  );
  return img;
};
async function showDaily(button) {
  const box = document.querySelector('#daily-answers');
  if (!box.hidden) {
    box.hidden = true;
    button.textContent = 'Show answers';
    return;
  }
  button.disabled = true;
  try {
    const result = await request('/api/admin/daily');
    box.replaceChildren(node('p', `Daily for ${result.day} (UTC)`, 'muted small'));
    const groups = [...result.categories, ...(result.bonus ? [{...result.bonus, bonus: true}] : [])];
    for (const category of groups) {
      const group = node('div', null, 'daily-category');
      group.append(node('h3', (category.bonus ? 'Daily bonus · ' : '') + (NAMES[category.id] || category.id)));
      category.rounds.forEach((round, i) => {
        const row = node('div', null, 'daily-round');
        row.append(node('span', `Q${i + 1}${round.level ? ' · ' + round.level : ''}`, 'muted small'));
        if (round.sort) {
          const text = node('div');
          text.append(node('small', round.sort.label));
          const list = node('ol', null, 'daily-sort');
          for (const item of round.sort.order) list.append(node('li', `${item.anime} · ${item.value}`));
          text.append(list);
          row.append(text);
        } else if (round.characters) {
          const list = node('div', null, 'daily-characters');
          for (const c of round.characters) {
            const item = node('div', null, 'daily-character'),
              img = thumb(c.image);
            if (img) item.append(img);
            item.append(node('strong', c.name), node('small', c.anime));
            list.append(item);
          }
          row.append(list);
        } else {
          const img = thumb(round.image),
            text = node('div');
          text.append(node('strong', round.anime));
          const sub = [
            round.original !== round.anime ? round.original : '',
            round.detail || (round.year ? String(round.year) : ''),
          ]
            .filter(Boolean)
            .join(' · ');
          if (sub) text.append(node('small', sub));
          if (img) row.append(img);
          row.append(text);
        }
        group.append(row);
      });
      box.append(group);
    }
    box.hidden = false;
    button.textContent = 'Hide answers';
  } catch (error) {
    status.textContent = error.message;
    box.replaceChildren(node('p', 'Could not load the answers: ' + error.message, 'filter-state warn'));
    box.hidden = false;
  } finally {
    button.disabled = false;
  }
}
document.querySelector('#daily-toggle').addEventListener('click', (e) => showDaily(e.currentTarget));
document.querySelector('#refresh').addEventListener('click', async (e) => {
  const b = e.currentTarget;
  b.disabled = true;
  try {
    await load();
  } catch (error) {
    status.textContent = error.message;
  } finally {
    b.disabled = false;
  }
});
let timer;
document.querySelector('#player-search').addEventListener('input', (e) => {
  search = e.target.value.trim();
  filters.set('players', 0);
  clearTimeout(timer);
  timer = setTimeout(
    () =>
      load().catch((error) => {
        status.textContent = error.message;
      }),
    300,
  );
});
try {
  await load();
} catch (error) {
  status.textContent = error.message;
  document.querySelector('#content').hidden = true;
}
