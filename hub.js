// Daily Loops hub: stats, theme covers and sign-in state (moved out of index.html for the Content-Security-Policy).
// Source of truth for the Today panel, Loop switcher and cards.
const LOOPS = [
  {id: 'aniloop', category: 'Anime', challenge: 'Name the anime from a music clip.', name: 'AniLoop', url: '/AniLoop/', color: '#ff3b4e', logo: 'ANI<span class="acc">LOOP</span>', img: 'branding/chihiro.webp', pos: '43% center'},
  {id: 'gameloop', category: 'Video games', challenge: 'Name the game from a screenshot.', name: 'GameLoop', url: '/GameLoop/', color: '#39d0ff', logo: 'GAME<span class="acc">LOOP</span>', img: 'branding/celeste.webp', pos: 'center 64%'},
  {id: 'toonloop', category: 'Cartoons', challenge: 'Guess the cartoon from a single scene.', name: 'ToonLoop', url: '/ToonLoop/', color: '#ffa23a', logo: 'TOON<span class="acc">LOOP</span>', img: 'branding/alice.webp', pos: '90% center'},
  {id: 'geoloop', category: 'Geography', challenge: 'Identify a country by its flag or outline.', name: 'GeoLoop', url: '/GeoLoop/', color: '#49e5ac', logo: 'GEO<span class="acc">LOOP</span>', img: 'branding/geoloop.svg', pos: 'center center', css: true},
  {id: 'pokeloop', category: 'Pokémon', challenge: 'Guess the Pokémon from its stats.', name: 'PokeLoop', url: '/PokeLoop/', color: '#b493ff', logo: 'POKE<span class="acc">LOOP</span>', img: 'branding/pokeloop.svg', pos: 'center 60%', max: 50000, css: true},
];
const maxOf = (loop) => loop.max || 100000;
const $ = (s) => document.querySelector(s);
const setAll = (k, v) => document.querySelectorAll('[data-v="' + k + '"]').forEach((n) => (n.textContent = v));
const fmt = (n) => Number(n).toLocaleString('en');
const progress = Object.fromEntries(LOOPS.map((l) => [l.id, {score: 0, finished: false}]));

// mode: each Loop keeps its own; the old shared 'loop-design-mode' is read once as the start value
const MODES = ['dark', 'color'], LABEL = {dark: '☾ Dark', color: '◐ Colour'};
const MODE_KEY = 'loop-design-mode:dailyloops';
const store = {get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }};
if (store.get(MODE_KEY) == null && MODES.includes(store.get('loop-design-mode'))) store.set(MODE_KEY, store.get('loop-design-mode'));
let requestedMode = store.get(MODE_KEY);
const mode = () => MODES.includes(requestedMode) ? requestedMode : 'dark';

// Each cover wears the theme picked in that Loop's Shop → Appearance (same origin, so same localStorage).
// Colours come from /<Loop>/assets/theme-tokens.json, for GeoLoop and PokeLoop from their themes.css; anything missing
// or broken leaves the default cover.
const LOOK_KEY = (l) => (l.css ? 'loop-theme:' + l.id : l.id + '-appearance-v1');
// a look saved before the Loop colour themes arrived that still says 'mauve' means 'original' (as in each app)
const ORIGINAL_SINCE = {aniloop: Date.UTC(2026, 11, 19, 3, 0), gameloop: Date.UTC(2026, 11, 19, 4), toonloop: Date.UTC(2026, 11, 19, 4)};
const HEX = /^#[0-9a-f]{6}$/i;
const tokenFiles = {}, tokenData = {};
function lookTheme(l) {
  if (l.css) return store.get(LOOK_KEY(l)) || 'original';
  try {
    const v = JSON.parse(store.get(LOOK_KEY(l)));
    const theme = v && typeof v === 'object' && typeof v.theme === 'string' ? v.theme : 'original';
    return theme === 'mauve' && !(Number(v.savedAt) >= (ORIGINAL_SINCE[l.id] || 0)) ? 'original' : theme;
  } catch { return 'original'; }
}
// themes.css → {theme: {dark: {accent, accentFg, accentInk}, color: {…}}}
function readThemes(css) {
  const themes = {};
  for (const [, theme, dmode, rules] of css.matchAll(/\[data-theme='(\w+)'\]\[data-dmode='(\w+)'\]\s*\{([^}]*)\}/g)) {
    const colour = (name) => rules.match(new RegExp(name + ':\\s*(#[0-9a-f]{6})', 'i'))?.[1];
    const accent = colour('--dn-accent');
    (themes[theme] ||= {})[dmode] = {accent, accentFg: colour('--dn-accent-fg'), accentInk: accent};
  }
  return {themes};
}
function loadTokens(l) {
  return (tokenFiles[l.id] ||= fetch(l.url + (l.css ? 'assets/themes.css' : 'assets/theme-tokens.json'))
    .then((r) => (!r.ok ? null : l.css ? r.text().then(readThemes) : r.json()))
    .catch(() => null)
    .then((j) => (tokenData[l.id] = j && typeof j === 'object' && j.themes && typeof j.themes === 'object' ? j.themes : {})));
}
// waits for the needed token files (at most ms), so covers usually appear in their colours straight away
function loadLooks(ms) {
  const need = LOOPS.filter((l) => lookTheme(l) !== 'original').map((l) => loadTokens(l).then(() => paintLooks()));
  return need.length ? Promise.race([Promise.all(need), new Promise((ok) => setTimeout(ok, ms))]) : Promise.resolve();
}
function paintLooks() {
  for (const l of LOOPS) {
    const el = document.querySelector('#cards > .s-' + l.id);
    if (!el) continue;
    const theme = lookTheme(l);
    const t = theme !== 'original' && tokenData[l.id] && Object.hasOwn(tokenData[l.id], theme) ? tokenData[l.id][theme]?.[mode()] : null;
    const ok = t && HEX.test(t.accent) && HEX.test(t.accentFg) && HEX.test(t.accentInk);
    for (const [prop, key] of [['--accent', 'accent'], ['--accentFg', 'accentFg'], ['--accentInk', 'accentInk']]) {
      if (ok) el.style.setProperty(prop, t[key]); else el.style.removeProperty(prop);
    }
    if (ok) el.dataset.look = theme; else delete el.dataset.look;
    // The dot in the menu and the bar under "Today" follow the cover.
    const accent = getComputedStyle(el).getPropertyValue('--accent');
    document.querySelector('#loops-menu [data-dot="' + l.id + '"]').style.setProperty('--dot', accent);
    document.querySelector('[data-seg="' + l.id + '"]').style.setProperty('--segment', accent);
  }
}
addEventListener('storage', (e) => {
  if (e.key === null || LOOPS.some((l) => e.key === LOOK_KEY(l))) loadLooks(0).then(paintLooks);
});

function paintMode() { $('#root').className = mode(); store.set('loop-accent:', getComputedStyle($('.s-hub')).getPropertyValue('--accent')); paintLooks(); const [icon, label] = LABEL[mode()].split(' '); $('#mode').textContent = icon; $('#mode').setAttribute('aria-label', 'Theme: ' + label); }
/** Ink outlines with matching points, so the browser can blend them natively without rebuilding a path per frame. */
function inkFrames(x, y, reach) {
  const POINTS = 140, DROP = 12, SAMPLES = 360, TURN = Math.PI * 2, random = (a, b) => a + Math.random() * (b - a);
  // The control often sits in a corner. Spend the detail on directions that have page in front of them.
  const room = Array.from({length: SAMPLES}, (_, i) => {
    const c = Math.cos((i / SAMPLES) * TURN), d = Math.sin((i / SAMPLES) * TURN);
    return Math.min(c > 0 ? (innerWidth - x) / c : c < 0 ? -x / c : Infinity, d > 0 ? (innerHeight - y) / d : d < 0 ? -y / d : Infinity) + reach * 0.06;
  });
  const sum = room.reduce((a, b) => a + b, 0), angles = [];
  for (let i = 0, seen = 0; i < SAMPLES; i++) {
    seen += room[i] / sum;
    while (angles.length < POINTS && angles.length / POINTS < seen) angles.push((i / SAMPLES) * TURN + (angles.length % 5) * 1e-4);
  }
  angles.push(TURN);
  const toward = (share) => angles[Math.min(POINTS - 1, Math.floor(share * POINTS))];
  // Slow swells give the blot its shape. Fingers run ahead of it and droplets fly further still.
  const waves = [2, 3, 5, 8, 13, 21].map((n) => ({n, size: random(0.6, 1) * 0.26 / Math.sqrt(n), at: random(0, TURN), drift: random(-1.6, 1.6)}));
  const fingers = Array.from({length: 13}, (_, i) => ({at: toward((i + random(0.1, 0.9)) / 13), width: random(0.035, 0.075), size: random(0.12, 0.5)}));
  const drops = Array.from({length: 14}, (_, i) => ({at: toward((i + random(0, 1)) / 14), far: random(1.25, 1.75), size: random(0.008, 0.038), from: random(0.03, 0.5)}));
  const point = (angle, r) => `${(x + Math.cos(angle) * r).toFixed(1)}px ${(y + Math.sin(angle) * r).toFixed(1)}px`;
  const order = [...drops].sort((a, b) => a.at - b.at);
  const steps = [0, 0.1, 0.22, 0.36, 0.52, 0.7, 0.86, 1];
  return steps.map((t) => {
    const last = t === 1, body = reach * (0.02 + 0.98 * Math.pow(t, 1.5)) * (last ? 1.05 : 1);
    const edge = (angle) => {
      if (last) return body;
      let r = 1;
      for (const w of waves) r += w.size * Math.sin(w.n * angle + w.at + w.drift * t * 3);
      for (const f of fingers) {
        const off = Math.atan2(Math.sin(angle - f.at), Math.cos(angle - f.at)) / f.width;
        r += f.size * Math.exp(-off * off) * Math.sin(Math.PI * Math.min(1, t + 0.15));
      }
      return body * Math.max(0.35, r) * (t ? 1 : 0);
    };
    const outline = [];
    let next = 0;
    for (let i = 0; i <= POINTS; i++) {
      const angle = angles[i];
      outline.push(point(angle, edge(angle)));
      // A droplet hangs on a zero-width line, so it looks separate from the blot.
      while (next < order.length && i < POINTS && order[next].at < angles[i + 1]) {
        const d = order[next++], here = point(angle, edge(angle));
        const shown = last ? 0 : Math.max(0, Math.min(1, (t - d.from) / 0.15));
        const far = shown ? body * d.far : edge(d.at), size = reach * d.size * shown;
        const cx = Math.cos(d.at) * far, cy = Math.sin(d.at) * far;
        for (let k = 0; k <= DROP; k++) {
          const a = d.at + Math.PI + (k / DROP) * TURN, stretch = 1 + 0.25 * Math.cos(2 * (a - d.at));
          outline.push(`${(x + cx + Math.cos(a) * size * stretch).toFixed(1)}px ${(y + cy + Math.sin(a) * size * stretch).toFixed(1)}px`);
        }
        outline.push(here);
      }
    }
    return {offset: t, clipPath: `polygon(${outline.join(',')})`};
  });
}
let activeInk;
function inkTransition(origin, change) {
  if (activeInk) {
    // The running reveal shows the live page, so apply this click under it. Cancelling it here crashed Chromium.
    return activeInk.updateCallbackDone.then(change, change);
  }
  if (!document.startViewTransition || !window.KeyframeEffect ||
      !('pseudoElement' in KeyframeEffect.prototype) || matchMedia('(prefers-reduced-motion: reduce)').matches)
    return change();
  const rect = origin?.getBoundingClientRect?.();
  const x = rect ? rect.left + rect.width / 2 : origin?.clientX ?? innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : origin?.clientY ?? innerHeight / 2;
  const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) + 1;
  let transition;
  try {
    transition = document.startViewTransition(change);
  } catch {
    return change();
  }
  activeInk = transition;
  // Some engines send taps on a live snapshot to <html>. Forward only taps on theme controls.
  const retap = event => {
    if (!event.detail || event.target !== document.documentElement) return;
    for (const button of document.querySelectorAll('#mode')) {
      const r = button.getBoundingClientRect();
      if (event.clientX >= r.left && event.clientX < r.right && event.clientY >= r.top && event.clientY < r.bottom) {
        button.click();
        return;
      }
    }
  };
  document.addEventListener('click', retap, true);
  const release = () => {
    document.removeEventListener('click', retap, true);
    if (activeInk === transition) activeInk = null;
  };
  transition.finished.then(release, release);
  transition.ready.then(() => {
    if (activeInk !== transition) return;
    document.documentElement.animate(inkFrames(x, y, radius), {
      // Long enough to see the blot spread. At 250 ms with a strong ease-out it was only a flash.
      duration: 650, easing: 'cubic-bezier(.3,.4,.6,1)', pseudoElement: '::view-transition-new(root)',
    });
  }).catch(() => transition.skipTransition());
  return transition.updateCallbackDone;
}
$('#mode').addEventListener('click', (e) => {
  requestedMode = MODES[(MODES.indexOf(mode()) + 1) % MODES.length];
  store.set(MODE_KEY, requestedMode);
  inkTransition(e.detail ? e : e.currentTarget, paintMode);
});
addEventListener('storage', (e) => {
  if (e.key === MODE_KEY || e.key === null) {
    requestedMode = e.newValue;
    paintMode();
  }
});
paintMode();
// Loop menu next to the name
const loopsBtn = $('.loops-btn'), loopsMenu = $('#loops-menu');
for (const loop of LOOPS) {
  const link = document.createElement('a');
  link.href = loop.url;
  link.setAttribute('role', 'menuitem');
  link.dataset.dot = loop.id;
  link.style.setProperty('--dot', loop.color);
  link.append(document.createElement('i'), loop.name);
  loopsMenu.insertBefore(link, loopsMenu.querySelector('.soon'));
}
loopsBtn.addEventListener('click', (e) => { e.stopPropagation(); loopsMenu.hidden = !loopsMenu.hidden; loopsBtn.setAttribute('aria-expanded', String(!loopsMenu.hidden)); });
document.addEventListener('click', (e) => { if (!loopsMenu.hidden && !e.target.closest('#loops-menu')) { loopsMenu.hidden = true; loopsBtn.setAttribute('aria-expanded', 'false'); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !loopsMenu.hidden) { loopsMenu.hidden = true; loopsBtn.setAttribute('aria-expanded', 'false'); loopsBtn.focus(); } });

$('#segments').innerHTML = LOOPS.map((l) => '<span class="dseg" style="--segment:' + l.color + '" data-seg="' + l.id + '" title="' + l.name + '"></span>').join('');
await loadLooks(800);
$('#cards').innerHTML = LOOPS.map((l) => '<div class="s-' + l.id + '" style="display:contents"><a href="' + l.url + '" class="card hv" style="color:var(--fg);text-decoration:none;display:flex;flex-direction:column;justify-content:flex-end;position:relative;min-height:390px">'
  // The picture fills the whole card and fades out toward the text; AniLoop's dots cover the whole card.
  + '<img class="bw" src="' + l.img + '" alt="" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:' + l.pos + ';z-index:-2">'
  + '<div style="position:absolute;inset:0;z-index:-1;background:linear-gradient(to bottom,transparent 24%,color-mix(in srgb,var(--surface) 92%,transparent) 49%,var(--surface) 67%)"></div><div class="scan"></div><div class="tone" style="opacity:.5"></div>'
  + '<span class="lbl cover-category">' + l.category + '</span>'
  + '<div style="padding:12px 18px 18px;display:flex;flex-direction:column;gap:6px;position:relative"><div class="d" style="font-size:32px;line-height:1.05">' + l.logo + '</div>'
  + '<div class="cover-challenge">' + l.challenge + '</div>'
  + '<div style="display:flex;justify-content:space-between"><span class="lbl">Today</span><span style="font-size:14px" data-score="' + l.id + '">0 / ' + maxOf(l).toLocaleString('en') + '</span></div><div class="bar"><i data-bar="' + l.id + '" style="width:0"></i></div>'
  + '<span class="btn" style="margin-top:8px;align-self:flex-start;font-size:17px;padding:7px 20px;min-height:40px" data-play="' + l.id + '">▶ Play</span></div></a></div>').join('')
  + '<div class="card more"><span class="d" aria-hidden="true">+</span><span class="d">More Loops coming</span></div>';
paintLooks();
setAll('total', LOOPS.length);

function paintProgress() {
  const done = LOOPS.filter((l) => progress[l.id].finished);
  setAll('done', done.length);
  setAll('points', fmt(LOOPS.reduce((n, l) => n + progress[l.id].score, 0)));
  for (const l of LOOPS) {
    const p = progress[l.id];
    document.querySelector('[data-seg="' + l.id + '"]').classList.toggle('done', p.finished);
    document.querySelector('[data-score="' + l.id + '"]').textContent = fmt(p.score) + ' / ' + fmt(maxOf(l));
    document.querySelector('[data-bar="' + l.id + '"]').style.width = Math.min(100, (p.score / maxOf(l)) * 100) + '%';
    document.querySelector('[data-play="' + l.id + '"]').textContent = p.finished ? '✓ Done' : p.score ? '▶ Continue' : '▶ Play';
  }
  const next = LOOPS.find((l) => !progress[l.id].finished);
  $('#next').href = next ? next.url : '#loops';
  $('#next-label').textContent = next ? '▶ Next: ' + next.name : '✓ All Dailies done';
}
function tick() {
  const now = new Date();
  $('#date').textContent = now.toLocaleDateString('en-GB', {weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC'}).toUpperCase();
}
tick(); setInterval(tick, 1000); paintProgress();

let signedIn = false;
// account: streak, shards and today's Dailies (same Supabase login as the apps)
try {
  const [{runtimeConfig}, {createCloudRuntime}] = await Promise.all([import('/AniLoop/assets/runtime-config.js'), import('/AniLoop/assets/cloud-runtime.js')]);
  const cloud = createCloudRuntime(runtimeConfig);
  await cloud.start();
  const account = cloud.signedIn ? await cloud.api('/api/account') : null;
  signedIn = !!account?.user;
  if (account?.user) {
    $('#account').textContent = account.user.username;
    $('#account').title = account.user.username;
    const base = runtimeConfig.supabaseUrl.replace(/\/$/, '');
    const call = (fn, p) => fetch(base + '/functions/v1/' + fn, {method: 'POST', headers: {apikey: runtimeConfig.publishableKey, Authorization: 'Bearer ' + cloud.accessToken, 'Content-Type': 'application/json'}, body: JSON.stringify({path: p, method: 'GET'})}).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const [rewards, ...dailies] = await Promise.all([cloud.api('/api/rewards').catch(() => null), ...LOOPS.map((l) => call(l.id, '/api/daily'))]);
    const r = rewards?.rewards;
    if (r) { setAll('streak', fmt(r.streak || 0)); setAll('shards', fmt(r.balance || 0)); }
    LOOPS.forEach((l, i) => { const d = dailies[i]; if (d) progress[l.id] = {score: d.score || 0, finished: !!d.finished}; });
    paintProgress();
  } else { $('#account').textContent = 'Sign in'; }
} catch (e) {
  if (signedIn) $('#status').textContent = 'Could not load your Dailies right now.';
}
