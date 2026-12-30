// Every page of dailyloops.net: header, account, Daily progress and the looks of all Loops.
// The header and the list of Loops are the Loops' own shared files, so both are the same everywhere.
import {LOOPS} from '/GeoLoop/shared/assets/loops.js';
import {designButton, dnHeader, initDesign} from '/GeoLoop/shared/assets/design-next.js';
import {lang, t, translate} from './lang.js';
import './search.js?v=7';

const $ = (selector) => document.querySelector(selector), root = document.documentElement;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt()};`);
const fmt = (n) => Number(n || 0).toLocaleString(lang);
const store = {get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }};

// What only this site needs to know about a Loop: its cover, and the points of a perfect Daily if they are not 100,000.
const COVERS = {
  aniloop: {img: 'branding/chihiro.webp', pos: '43% center'},
  gameloop: {img: 'branding/celeste.webp', pos: 'center 64%'},
  toonloop: {img: 'branding/alice.webp', pos: '90% center'},
  geoloop: {img: 'branding/geoloop.svg', pos: 'center'},
  pokeloop: {img: 'branding/pokeloop.svg', pos: 'center 60%', max: 100000},
};
const path = (loop) => `/${loop.name}/`, maxOf = (loop) => COVERS[loop.id].max || 100000;
const logo = ({name}) => `${name.slice(0, -4)}<span class="acc">${name.slice(-4)}</span>`;

// ---------- address of a page that moved ----------
// 404.html is the only page for old addresses such as /aniloop.html and /next/.
if (root.dataset.page === '404') {
  const asked = location.pathname.toLowerCase().replace(/^\/|\.html$|\/$/g, '');
  const loop = LOOPS.find(({id}) => id === asked);
  if (loop || asked === 'next') location.replace((loop ? path(loop) : '/') + location.search + location.hash);
}

// ---------- header ----------
initDesign('dailyloops', ['original', ...LOOPS.map(({id}) => id)]);
const face = (user) => `<span class="face">${/^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/.test(user.pictureUrl) ? `<img src="${user.pictureUrl}" alt="">` : esc([...user.username].slice(0, 2).join('').toUpperCase())}</span>`;
function paintHeader(user) {
  const here = root.dataset.page;
  const links = [['Play', '/', 'home'], ['Profile', '/profile.html', 'profile'], ['Themes', '/profile.html#themes'], ['How it works', '/#how'], ['Help', '/#faq']];
  $('.dn-header').outerHTML = dnHeader({
    home: '/', brand: ['Daily', 'Loops'], nav: [],
    extra: links.map(([text, href, page]) => `<a href="${href}"${page === here ? ' class="on" aria-current="page"' : ''}>${text}</a>`).join('') + '<button type="button" class="search-row" data-search>Search</button>',
    design: `<button type="button" class="dn-chip dn-search" data-search aria-label="Search titles and countries" title="Search titles and countries (/)"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>` + designButton(),
    account: user ? `<a class="dn-account" href="/profile.html" aria-label="${esc(t('{name}, your profile', {name: user.username}))}" title="${esc(user.username)}">${face(user)}</a>` : '<a class="btn dn-signin" href="/AniLoop/#account">Sign in</a>',
  });
  translate($('.dn-header'));
}
// Someone with a saved sign-in gets the picture's place at once, so nothing moves when the account has loaded.
const waiting = [store.get('loops-cloud-auth-v1'), store.get('aniloop-cloud-auth-v1')].some(Boolean) && store.get('aniloop-cloud-auth-mode') !== 'out' ? {username: '…'} : null;
paintHeader(waiting);

// ---------- looks: every Loop keeps its theme and Dark/Colour in this browser ----------
// AniLoop, GameLoop and ToonLoop save a whole look and list their colours in theme-tokens.json. GeoLoop and PokeLoop save
// only the theme's id and write the colours in themes.css.
const isCss = ({id}) => id === 'geoloop' || id === 'pokeloop';
const lookKey = (loop) => (isCss(loop) ? 'loop-theme:' + loop.id : loop.id + '-appearance-v1');
// A look saved before the colour themes arrived that still says 'mauve' means 'original', as in each Loop (ORIGINAL_THEME_SINCE).
const ORIGINAL_SINCE = {aniloop: Date.UTC(2026, 11, 19, 3), gameloop: Date.UTC(2026, 11, 19, 4), toonloop: Date.UTC(2026, 11, 19, 4)};
function savedLook(loop) {
  try {
    const look = JSON.parse(store.get(lookKey(loop)));
    return look && typeof look === 'object' ? look : {};
  } catch { return {}; }
}
function themeOf(loop) {
  if (isCss(loop)) return store.get(lookKey(loop)) || 'original';
  const {theme, savedAt} = savedLook(loop);
  return typeof theme !== 'string' || (theme === 'mauve' && !(Number(savedAt) >= ORIGINAL_SINCE[loop.id])) ? 'original' : theme;
}
const modeOf = (id) => (store.get('loop-design-mode:' + id) ?? store.get('loop-design-mode')) === 'color' ? 'color' : 'dark';
function saveTheme(loop, theme) {
  store.set(lookKey(loop), isCss(loop) ? theme : JSON.stringify({...savedLook(loop), theme, savedAt: Date.now()}));
}
/** themes.css → {desert: {dark: {bg, surface, fg, muted, accent, accentFg}, color: {…}}} */
function readThemes(css) {
  const themes = {};
  for (const [, theme, mode, rules] of css.matchAll(/\[data-theme='(\w+)'\]\[data-dmode='(\w+)'\]\s*\{([^}]*)\}/g)) {
    const colour = (name) => rules.match(new RegExp(`--dn-${name}:\\s*(#[0-9a-f]{3,6})`, 'i'))?.[1];
    (themes[theme] ||= {})[mode] = {bg: colour('bg'), surface: colour('surface'), fg: colour('fg'), muted: colour('muted'), accent: colour('accent'), accentFg: colour('accent-fg')};
  }
  return themes;
}
const files = {}, palettes = {};
const loadPalettes = (loop) => (files[loop.id] ||= fetch(path(loop) + 'assets/' + (isCss(loop) ? 'themes.css' : 'theme-tokens.json'))
  .then((r) => { if (!r.ok) throw new Error(r.status); return isCss(loop) ? r.text().then(readThemes) : r.json().then((j) => j.themes); })
  .then((themes) => { palettes[loop.id] = themes; })
  .catch(() => { delete files[loop.id]; }));
/** The colours of a theme as inline style. 'original', or a file that did not load, leaves the palette in hub.css. */
function paletteStyle(loop, theme, mode, names = ['bg', 'surface', 'fg', 'muted', 'accent', 'accentFg']) {
  const palette = theme !== 'original' && palettes[loop.id]?.[theme]?.[mode];
  return palette ? names.filter((n) => /^#[0-9a-f]{3,6}$/i.test(palette[n])).map((n) => `--${n}:${palette[n]}${n === 'accent' ? `;--fill:${palette[n]}` : ''}`).join(';') : '';
}
/** A cover wears the theme picked for that Loop. Its picture stays, only the accent changes. */
function paintLooks() {
  for (const loop of LOOPS) for (const el of document.querySelectorAll(`#cards>.s-${loop.id},#my-loops>.s-${loop.id},#segments>.s-${loop.id}`))
    el.style.cssText = paletteStyle(loop, themeOf(loop), root.dataset.dmode, ['accent', 'accentFg']);
}
new MutationObserver(paintLooks).observe(root, {attributeFilter: ['data-dmode']});
addEventListener('storage', () => { paintLooks(); paintThemes(); });

// ---------- start page ----------
const progress = Object.fromEntries(LOOPS.map(({id}) => [id, {score: null, finished: false}]));
const set = (name, value) => document.querySelectorAll(`[data-v="${name}"]`).forEach((el) => { el.textContent = value; });
function buildHome() {
  $('#segments').innerHTML = LOOPS.map((l) => `<span class="s-${l.id}" title="${l.name}"></span>`).join('');
  $('#cards').innerHTML = LOOPS.map((l, i) => `<div class="s-${l.id}"><a href="${path(l)}" class="card cover"><img src="${COVERS[l.id].img}" alt="" loading="lazy" style="object-position:${COVERS[l.id].pos}">
    <span class="lbl slot">${t('Slot {n}', {n: '0' + (i + 1)})}</span><div class="cover-text"><div class="d logo">${logo(l)}</div>
    <div class="row"><span class="lbl">Today</span><span data-score="${l.id}"></span></div><div class="bar"><i data-bar="${l.id}"></i></div>
    <span class="btn" data-play="${l.id}"></span></div></a></div>`).join('') + '<div class="card more"><span class="d" aria-hidden="true">+</span><span class="d">More Loops coming</span></div>';
  translate($('#cards'));
  set('total', LOOPS.length);
  const tick = () => {
    const now = new Date(), left = 86400 - Math.floor(now / 1000) % 86400;
    $('#date').textContent = now.toLocaleDateString(lang === 'en' ? 'en-GB' : lang, {weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC'});
    $('#reset-time').textContent = [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60].map((n) => String(n).padStart(2, '0')).join(':');
  };
  tick();
  setInterval(tick, 1000);
  paintProgress();
}
function paintProgress() {
  LOOPS.forEach((l, i) => {
    const {score, finished} = progress[l.id];
    $('#segments').children[i].classList.toggle('done', finished);
    $(`[data-score="${l.id}"]`).textContent = score == null ? '–' : `${fmt(score)} / ${fmt(maxOf(l))}`;
    $(`[data-bar="${l.id}"]`).style.width = Math.min(100, (score / maxOf(l)) * 100) + '%';
    $(`[data-play="${l.id}"]`).textContent = score == null && waiting ? '–' : t(finished ? '✓ Done' : score ? '▶ Continue' : '▶ Play');
  });
  set('done', waiting && LOOPS.some(({id}) => progress[id].score == null) ? '–' : LOOPS.filter(({id}) => progress[id].finished).length);
  set('points', waiting && LOOPS.some(({id}) => progress[id].score == null) ? '–' : fmt(LOOPS.reduce((n, {id}) => n + progress[id].score, 0)));
  const next = LOOPS.find(({id}) => progress[id].score != null && !progress[id].finished) ||
    LOOPS.find(({id}) => !progress[id].finished);
  $('#next').href = next ? path(next) : '#loops';
  $('#next-label').textContent = next ? t('▶ Next: {name}', next) : t('✓ All Dailies done');
}

// ---------- profile ----------
function paintProfile(user, results) {
  const summaries = results || [];
  $('#me').innerHTML = user
    ? `${face(user)}<div><h1>${esc(user.username)}</h1><p>${t('One account for all {n} Loops.', {n: LOOPS.length})}</p></div><a class="btn small ghost" href="/AniLoop/#account">Account settings</a>`
    : '<div><h1>Your profile</h1><p>Sign in to see your streaks, Loop Shards and achievements from every Loop in one place.</p></div><a class="btn" href="/AniLoop/#account">Sign in</a>';
  $('#stats').hidden = !user;
  // null: that Loop did not answer. It shows a dash and is left out of the totals.
  const rows = LOOPS.map((l, i) => ({
    l, streak: summaries[i]?.daily?.current ?? null, shards: summaries[i]?.balance ?? null,
    unlocked: summaries[i]?.unlocked ?? null, all: summaries[i]?.awardCount,
  }));
  const known = (key) => rows.map((r) => r[key]).filter((n) => n !== null), sum = (key) => (known(key).length === LOOPS.length ? fmt(known(key).reduce((a, b) => a + b, 0)) : '–');
  set('streak', known('streak').length === LOOPS.length ? t('{n} d', {n: fmt(Math.max(...known('streak')))}) : '–');
  set('shards', sum('shards'));
  set('achievements', sum('unlocked'));
  set('today', results && summaries.every(Boolean) ? `${LOOPS.filter(({id}) => progress[id].finished).length} / ${LOOPS.length}` : '–');
  const value = (n, text = '{n}') => (n === null ? '–' : t(text, {n: fmt(n)}));
  $('#my-loops').innerHTML = rows.map(({l, streak, shards, unlocked, all}) => `<div class="s-${l.id}"><article class="card"><h3 class="d logo" style="margin:0">${logo(l)}</h3>
    ${user ? `<div><div class="row"><span class="lbl">Today</span><span>${progress[l.id].score == null ? '–' : fmt(progress[l.id].score)} / ${fmt(maxOf(l))}</span></div><div class="bar"><i style="width:${Math.min(100, (progress[l.id].score / maxOf(l)) * 100)}%"></i></div></div>
    <dl><div><dt class="lbl">Streak</dt><dd>${value(streak, '{n} d')}</dd></div><div><dt class="lbl">Shards</dt><dd>${value(shards)}</dd></div><div><dt class="lbl">Awards</dt><dd>${value(unlocked)}${unlocked !== null && all ? ` / ${all}` : ''}</dd></div></dl>` : `<p style="margin:0;color:var(--muted)">${esc(l.description)}</p>`}
    <div class="buttons"><a class="btn small" href="${path(l)}">${user && progress[l.id].score == null ? l.name : progress[l.id].finished ? '✓ Done' : progress[l.id].score ? '▶ Continue' : '▶ Play'}</a><a class="btn small ghost" href="${path(l)}#shop">Shop</a></div></article></div>`).join('');
  translate($('#me'));
  translate($('#my-loops'));
  paintLooks();
}

// Themes: one tab for this site, one for each Loop. This site wears the colours of the Loops.
const SITE = {id: 'dailyloops', name: 'Daily Loops'};
const SITE_THEMES = [{id: 'original', name: 'Original', description: 'Black and white, or mint in Colour.'}, ...LOOPS.map(({id, name, tagline}) => ({id, name, description: t('The colours of {name}. {tagline}!', {name, tagline: t(tagline)})}))];
const lists = {dailyloops: SITE_THEMES};
let tab = SITE;
/** A Loop's own translations by their English text. A Loop without this language answers in English. */
async function loopWords(loop) {
  if (lang === 'en') return {};
  try {
    if (isCss(loop)) return lang === 'de' ? Object.assign({}, ...(await Promise.all(['assets/locale-de', 'shared/assets/locale-de-shared'].map((file) => import(`${path(loop)}${file}.js`)))).map((file) => file.default)) : {};
    const [en, own] = await Promise.all(['en', lang].map((code) => fetch(`${path(loop)}assets/locale-${code}.json`).then((r) => r.json())));
    return Object.fromEntries(Object.entries(en).map(([key, text]) => [text, own[key]]));
  } catch { return {}; }
}
/** The theme names come from each Loop, so a new theme there shows up here. */
async function loadThemes(loop) {
  if (lists[loop.id]) return;
  const [{THEMES}] = await Promise.all([import(`${path(loop)}assets/${isCss(loop) ? 'cosmetics' : 'loop'}.js`), loadPalettes(loop)]);
  const say = await loopWords(loop);
  lists[loop.id] = THEMES.map((theme) => (Array.isArray(theme) ? {id: theme[0], name: theme[1], description: theme[2]} : theme))
    .map(({id, name, description}) => ({id, name: say[name] || name, description: say[description] || description}));
}
function paintThemes() {
  const panel = $('#theme-panel');
  if (!panel || !lists[tab.id]) return;
  const site = tab === SITE, chosen = site ? root.dataset.theme : themeOf(tab), mode = site ? root.dataset.dmode : modeOf(tab.id), [first, second] = [tab.name.slice(0, -4 - site).trim(), site ? 'Loops' : 'Loop'];
  const half = (id, m) => `<span class="s-${site && id !== 'original' ? id : tab.id}" data-dmode="${m}" style="display:contents;${site ? '' : paletteStyle(tab, id, m)}"><span class="theme-half" style="color:var(--fg);background:linear-gradient(100deg,var(--bg) 58%,var(--surface) 58.5%)"><span class="theme-word" style="color:var(--fg)">${first}<span style="color:var(--accent)">${second}</span></span><i style="color:var(--accentFg);background:var(--fill)">Aa</i></span></span>`;
  // Only this site's own controls carry data-…-target: design-next.js handles those, with the ink animation.
  panel.innerHTML = `<div class="tabs" role="group" aria-label="${t('{name}: Dark or Colour', tab)}">${[['dark', '☾ Dark'], ['color', '◐ Colour']].map(([m, text]) => `<button type="button" class="tab" ${site ? 'data-design-toggle-target' : 'data-loop-mode'}="${m}" aria-pressed="${m === mode}">${text}</button>`).join('')}</div>
    <div class="theme-tiles${site ? ' is-site' : ''}">${lists[tab.id].map(({id, name, description}) => `<button type="button" class="theme-tile" ${site ? 'data-theme-target' : 'data-loop-theme'}="${id}" aria-pressed="${id === chosen}">${half(id, 'dark')}${half(id, 'color')}<strong>${esc(name)}</strong><small>${esc(description)}</small></button>`).join('')}</div>`;
  translate(panel);
}
function buildThemes() {
  const tabs = $('#theme-tabs');
  tabs.innerHTML = [SITE, ...LOOPS].map((l) => `<button type="button" class="tab" data-tab="${l.id}" aria-pressed="${l === tab}">${l.name}</button>`).join('');
  tabs.addEventListener('click', async ({target}) => {
    const id = target.closest('[data-tab]')?.dataset.tab;
    if (!id) return;
    const loop = LOOPS.find((l) => l.id === id) || SITE;
    tab = loop;
    for (const button of tabs.children) button.setAttribute('aria-pressed', String(button.dataset.tab === id));
    $('#theme-status').textContent = '';
    await loadThemes(loop).then(paintThemes, () => {
      if (tab === loop) { $('#theme-panel').replaceChildren(); $('#theme-status').textContent = t('The themes of {name} could not load. Try again later.', loop); }
    });
  });
  $('#theme-panel').addEventListener('click', ({target}) => {
    const {loopTheme, loopMode} = target.closest('button')?.dataset || {};
    if (loopTheme) saveTheme(tab, loopTheme);
    else if (loopMode) store.set('loop-design-mode:' + tab.id, loopMode);
    else return;
    // The buttons stay, so the keyboard focus stays too.
    for (const button of $('#theme-panel').querySelectorAll(loopTheme ? '[data-loop-theme]' : '[data-loop-mode]')) button.setAttribute('aria-pressed', String(button === target.closest('button')));
    const accent = palettes[tab.id]?.[themeOf(tab)]?.[modeOf(tab.id)]?.accent || getComputedStyle($(`#my-loops>.s-${tab.id}`)).getPropertyValue('--accent').trim();
    store.set('loop-accent:' + tab.id, accent);
    paintLooks();
    $('#theme-status').textContent = t('Saved for {name} in this browser.', tab);
  });
  paintThemes();
}

const home = $('#cards'), profile = $('#me');
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
if (home) buildHome();
if (profile) { paintProfile(waiting); buildThemes(); }
paintLooks();
Promise.all(LOOPS.filter((l) => themeOf(l) !== 'original').map(loadPalettes)).then(paintLooks);

// ---------- account: one Supabase sign-in for this site and all Loops ----------
try {
  const [{runtimeConfig}, {createCloudRuntime}, {across}] = await Promise.all(['assets/runtime-config', 'shared/assets/cloud-runtime', 'shared/assets/across'].map((file) => import(`/AniLoop/${file}.js?v=launch12`)));
  const cloud = createCloudRuntime(runtimeConfig);
  await cloud.start();
  const {user} = cloud.signedIn ? await cloud.api('/api/account') : {};
  if (user || waiting) {
    paintHeader(user);
    if (profile) paintProfile(user);
  }
  if (user) {
    if (home || profile) {
      let generation = 0, pending, lastDay = new Date().toISOString().slice(0,10);
      const summaries = Array(LOOPS.length).fill(null);
      let active = false;
      async function refresh(only) {
        active = true;
        const mine = ++generation;
        if (mine > 1) {
          await cloud.start();
          if (!cloud.signedIn) return location.reload();
        }
        if (mine !== generation) return;
        $('#status').textContent = '';
        await across(cloud.accessToken, '/api/streaks?hub=' + (profile ? 'profile' : 'home'), (data,i) => {
          if (mine !== generation) return;
          const id = LOOPS[i].id;
          summaries[i] = data;
          progress[id] = {score:data?.score ?? null,finished:!!data?.finished};
          if (home) {
            paintProgress();
            const known = summaries.filter(Boolean);
            set('streak',known.length === LOOPS.length ? Math.max(...known.map(s => s.daily?.current || 0)) : '–');
          }
          if (profile) paintProfile(user,summaries);
        },only);
        active = false;
        if (mine === generation && summaries.includes(null))
          $('#status').textContent = t('Some Loops did not answer. Reload the page to try again.');
      }
      const changed = new Set();
      const schedule = () => {
        clearTimeout(pending);
        pending = setTimeout(() => {
          if (active) return schedule();
          const only = changed.size ? new Set(changed) : undefined;
          changed.clear();
          refresh(only).catch(() => { active=false; $('#status').textContent=t('Could not load your account right now.'); });
        },800);
      };
      addEventListener('storage', e => {
        if (e.key === 'loops:progress') {
          const id = e.newValue?.split(':')[0];
          if (Object.hasOwn(progress,id)) changed.add(id);
          if (!document.hidden) schedule();
        }
        if (e.key?.includes('cloud-auth') && (!e.oldValue || !e.newValue || e.key.endsWith('-mode'))) location.reload();
      });

      document.addEventListener('visibilitychange', () => { if (!document.hidden && changed.size) schedule(); });
      addEventListener('online',schedule);
      setInterval(() => {
        const day = new Date().toISOString().slice(0,10);
        if (lastDay !== day) location.reload();
      },1000);
      await refresh();
    }
  }
} catch {
  if (waiting) { paintHeader(); if (profile) paintProfile(null); }
  if ($('#status')) $('#status').textContent = t('Could not load your account right now.');
}
