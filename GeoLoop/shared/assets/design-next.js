import {t, getLanguage} from '../../assets/i18n.js';
import {LOOPS} from './loops.js';
import './tab-glide.js';
import './game-motion.js';
// Each Loop remembers its own colour preference. All Loops run on dailyloops.net and share
// localStorage, so the key carries the Loop's id: 'loop-design-mode:gameloop' and so on.
// The old shared key 'loop-design-mode' is read once as the start value and never removed.
const OLD_MODE_KEY = 'loop-design-mode', THEME_KEY = 'loop-theme:';
const root = document.documentElement;
const lookControls = '[data-design-toggle], [data-design-toggle-target], [data-theme-target]';

function readMode(key) {
  try {
    let saved = localStorage.getItem(key);
    if (saved == null) {
      saved = localStorage.getItem(OLD_MODE_KEY);
      if (saved === 'dark' || saved === 'color') localStorage.setItem(key, saved);
    }
    return saved;
  } catch {
    return null;
  }
}

function applyMode(value) {
  const mode = value === 'color' ? 'color' : 'dark';
  root.dataset.dmode = mode;
  for (const button of document.querySelectorAll('[data-design-toggle]')) {
    button.innerHTML = modeLabel(mode);
    button.setAttribute('aria-pressed', String(mode === 'color'));
  }
  press('designToggleTarget', mode);
}

function modeLabel(mode) {
  return mode === 'color'
    ? '<span aria-hidden="true">◐</span>'
    : '<span aria-hidden="true">☾</span>';
}

export function designButton() {
  return `<button type="button" class="dn-toggle" data-design-toggle aria-label="${t('ui.toggle.colour.mode')}" aria-pressed="${root.dataset.dmode === 'color'}" title="${t('ui.switch.between.dark.and.colour')}">${modeLabel(root.dataset.dmode)}</button>`;
}

// When the page links don't fit next to the buttons (long names, Admin link, big numbers), use the menu button.
function fitHeader() {
  const header = document.querySelector('.dn-header'),
    nav = header?.querySelector('.dn-nav');
  if (!nav) return;
  header.classList.remove('dn-compact');
  if (getComputedStyle(nav).display !== 'none' && nav.scrollWidth > nav.clientWidth + 1) header.classList.add('dn-compact');
}
let fitQueued = false;
const queueFit = () => {
  if (fitQueued) return;
  fitQueued = true;
  requestAnimationFrame(() => {
    fitQueued = false;
    fitHeader();
  });
};
addEventListener('resize', queueFit, {passive: true});

// Keep the native picker as a fallback and use its options and existing change handler.
function enhancePicker() {
  const select = document.getElementById('loop-picker');
  const label = select?.closest('label.loop-choice');
  if (!label || !window.HTMLDialogElement?.prototype.showModal) return;
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = label.className;
  trigger.setAttribute('aria-haspopup', 'dialog');
  select.hidden = true;
  select.remove();
  trigger.append(...label.childNodes);
  label.replaceWith(trigger, select);
  trigger.onclick = () => {
    const dialog = document.createElement('dialog');
    dialog.className = 'loop-library';
    dialog.setAttribute('aria-labelledby', 'loop-library-title');
    dialog.innerHTML = '<header><h2 id="loop-library-title"></h2><button type="button">×</button></header><div class="loop-options"></div>';
    dialog.querySelector('h2').textContent = select.getAttribute('aria-label');
    const close = dialog.querySelector('button');
    close.setAttribute('aria-label', t('ui.close.menu'));
    close.onclick = () => dialog.close();
    dialog.onclick = (event) => {
      if (event.target === dialog) dialog.close();
    };
    dialog.onclose = () => dialog.remove();
    const grid = dialog.querySelector('.loop-options');
    for (const option of select.options) {
      const item = document.createElement('button');
      item.type = 'button';
      item.disabled = option.disabled;
      const mark = document.createElement('span');
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = option.selected ? '✓' : String(option.index + 1).padStart(2, '0');
      item.append(mark, option.text);
      if (option.selected) {
        item.setAttribute('aria-current', 'true');
        item.autofocus = true;
      }
      item.onclick = () => {
        dialog.close();
        if (option.selected || !select.isConnected) return;
        select.value = option.value;
        select.dispatchEvent(new Event('change', {bubbles: true}));
        requestAnimationFrame(() => document.querySelector('.loop-chooser button.loop-choice')?.focus({preventScroll: true}));
      };
      grid.append(item);
    }
    grid.onkeydown = (event) => {
      const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      const step = {ArrowUp: -columns, ArrowDown: columns, ArrowLeft: -1, ArrowRight: 1}[event.key];
      if (!step) return;
      event.preventDefault();
      grid.children[[...grid.children].indexOf(event.target) + step]?.focus();
    };
    document.body.append(dialog);
    dialog.showModal();
  };
}
new MutationObserver((records) => {
  if (records.some((r) => [...r.addedNodes].some((n) => n.nodeType === 1 && (n.id === 'loop-picker' || n.querySelector?.('#loop-picker'))))) enhancePicker();
  if (records.some((r) => [...r.addedNodes].some((n) => n.nodeType === 1 && (n.matches('.dn-header') || n.querySelector?.('.dn-header'))))) queueFit();
}).observe(document.documentElement, {childList: true, subtree: true});

/** Marks the chosen one of a group of buttons, such as the themes in the shop. */
function press(key, value) {
  for (const button of document.querySelectorAll(lookControls))
    if (key in button.dataset) button.setAttribute('aria-pressed', String(button.dataset[key] === value));
}

/**
 * Call once at start with this Loop's id, such as 'aniloop'. GeoLoop and PokeLoop also give the ids of their colour
 * themes: this file then keeps the chosen one under 'loop-theme:geoloop'. A small script in their index.html applies
 * it before the first paint. The other Loops do that in appearance.js.
 */
export function initDesign(loop, themes = null) {
  root.dataset.loop = loop;
  root.dataset.design = 'next';
  // The other Loops and the start page colour this Loop's dot in their menus with the theme it was left in.
  addEventListener('pagehide', () => {
    try {
      localStorage.setItem(ACCENT_KEY + loop, getComputedStyle(root).getPropertyValue('--dn-accent').trim());
    } catch {}
  });
  const modeKey = `${OLD_MODE_KEY}:${loop}`;
  applyMode(readMode(modeKey));
  const applyTheme = (value) => {
    root.dataset.theme = themes.includes(value) ? value : 'original';
    press('themeTarget', root.dataset.theme);
  };
  if (themes) {
    let saved;
    try {
      saved = localStorage.getItem(THEME_KEY + loop);
    } catch {}
    applyTheme(saved);
  }
  // A second click can arrive before the first snapshot has updated the DOM.
  let requestedMode = root.dataset.dmode, requestedTheme = root.dataset.theme;
  addEventListener('storage', (event) => {
    if (event.key === modeKey || event.key === null) {
      applyMode(event.newValue);
      requestedMode = root.dataset.dmode;
    }
    if (themes && (event.key === THEME_KEY + loop || event.key === null)) {
      applyTheme(event.newValue);
      requestedTheme = root.dataset.theme;
    }
  });
  function setMenu(trigger, open) {
    const burger = trigger.matches('.dn-burger');
    trigger.setAttribute('aria-expanded', String(open));
    if (burger) {
      trigger.closest('.dn-header').classList.toggle('open', open);
      trigger.setAttribute('aria-label', open ? t('ui.close.menu') : t('ui.open.menu'));
    } else {
      document.getElementById('dn-loops').hidden = !open;
    }
  }
  const expanded = '.dn-header :is(.dn-loops-btn, .dn-burger)[aria-expanded="true"]';
  function dismissOutside(target) {
    const trigger = document.querySelector(expanded);
    if (trigger && !trigger.contains(target) && !document.getElementById(trigger.getAttribute('aria-controls')).contains(target))
      setMenu(trigger, false);
  }
  document.addEventListener('focusin', (event) => dismissOutside(event.target));
  document.addEventListener('keydown', (event) => {
    const trigger = document.querySelector(expanded);
    if (!trigger || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setMenu(trigger, false);
      trigger.focus();
      return;
    }
    const menu = document.getElementById(trigger.getAttribute('aria-controls'));
    if (!menu.contains(event.target) && event.target !== trigger) return;
    const items = [...menu.querySelectorAll('a, button:enabled')].filter(item => item.getClientRects().length);
    const index = items.indexOf(event.target);
    let next;
    switch (event.key) {
      case 'ArrowDown': next = (index + 1) % items.length; break;
      case 'ArrowUp': next = index <= 0 ? items.length - 1 : index - 1; break;
      case 'Home': next = 0; break;
      case 'End': next = items.length - 1; break;
      default: return;
    }
    event.preventDefault();
    items[next]?.focus();
  }, true);
  document.addEventListener(
    'click',
    (e) => {
      dismissOutside(e.target);
      const trigger = e.target.closest?.('.dn-loops-btn, .dn-burger');
      if (trigger) {
        const open = trigger.getAttribute('aria-expanded') !== 'true';
        setMenu(trigger, open);
        if (open && !e.detail) {
          const menu = document.getElementById(trigger.getAttribute('aria-controls'));
          menu.querySelector('button:enabled, a')?.focus();
        }
        e.stopPropagation();
        return;
      }
      const activeMenu = document.querySelector(expanded);
      if (activeMenu && e.target.closest?.('.dn-nav :is(button, a), .dn-loops a')) setMenu(activeMenu, false);
      const control = e.target.closest?.(lookControls);
      if (!control) return;
      e.preventDefault();
      e.stopPropagation();
      const theme = control.dataset.themeTarget;
      const mode = theme ? requestedMode : control.dataset.designToggleTarget || (requestedMode === 'dark' ? 'color' : 'dark');
      if (theme ? theme === requestedTheme : mode === requestedMode) return;
      if (theme) requestedTheme = theme;
      requestedMode = mode;
      inkTransition(e.detail ? e : control, () => {
        applyMode(requestedMode);
        if (themes) applyTheme(requestedTheme);
      });
      try {
        localStorage.setItem(theme ? THEME_KEY + loop : modeKey, theme || mode);
      } catch {}
    },
    true,
  );
}

// ---------- shared layout ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
const ACCENT_KEY = 'loop-accent:', HOME = 'https://dailyloops.net/';
function dotColour(loop, standard) {
  try {
    const saved = localStorage.getItem(ACCENT_KEY + loop);
    return /^#[0-9a-f]{3,6}$/i.test(saved) ? saved : standard;
  } catch {
    return standard;
  }
}
const BELL = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 8H4c0-1 2-2 2-8M10 21h4"/></svg>';
const count = (n) => Number(n).toLocaleString(getLanguage());
const big = (n) => (Number(n) >= 100000 ? new Intl.NumberFormat(getLanguage(), {notation: 'compact', maximumFractionDigits: 1}).format(n) : count(n));
const navButton = ([action, text, on]) =>
  `<button type="button" data-action="${esc(action)}"${on ? ' class="on" aria-current="page"' : ''}>${esc(text)}</button>`;

/** A payout after the page was drawn: shows the new balance without drawing the page again. */
export function setShards(shards) {
  const label = t('ui.loop.shards.6', {shards: count(shards)});
  for (const chip of document.querySelectorAll('.dn-shards')) {
    chip.title = label;
    chip.setAttribute('aria-label', label);
    chip.lastChild.data = ' ' + big(shards);
  }
}

/**
 * Header with Loop switcher, navigation and account controls.
 * d: {home: address of the start page (only there), brand: ['Ani', 'Loop'], nav: [[action, label, active]], shards, streak, shop: the action of the shards, account: html, extra: html, categories: html}
 */
export function dnHeader(d) {
  const current = root.dataset.loop;
  // Switch Loop from a small menu next to the logo.
  const loops = [{id: 'dailyloops', name: 'Daily Loops', url: HOME, accent: '#9a9a9a'}, ...LOOPS].map(
    ({id, name, url, accent}) =>
      `<a href="${url}" role="menuitem" style="--dot:${id === current ? 'var(--dn-accent)' : dotColour(id, accent)}"${id === current ? ' class="on" aria-current="page"' : ''}><i aria-hidden="true"></i>${name}${id === current ? ' <span class="dn-here">· ' + t('header.here') + '</span>' : ''}</a>`,
  ).join('');
  const chips =
    (d.shards == null ? '' : `<button type="button" class="dn-chip dn-shards" data-action="${d.shop || 'appearance'}" title="${t('ui.loop.shards.6', {shards: esc(count(d.shards))})}" aria-label="${t('ui.loop.shards.6', {shards: esc(count(d.shards))})}"><span aria-hidden="true">◆</span> ${esc(big(d.shards))}</button>`) +
    (d.streak == null ? '' : `<button type="button" class="dn-chip dn-streak" data-action="rewards" title="${t('ui.daily.streak')}" aria-label="${t('ui.day.streak', {streak: esc(d.streak)})}"><span aria-hidden="true">🔥</span> ${esc(big(d.streak))}</button>`);
  // The start page has no inbox. player-tools.js opens it.
  const bell = (cls, content) => (d.home ? '' : `<button type="button" class="${cls}" data-inbox title="${t('ui.inbox')}" aria-label="${t('ui.inbox')}">${content}</button>`);
  return `<header class="dn-header"><div class="dn-wrap dn-bar"><div class="dn-brandbox"><a class="dn-brand" href="${d.home || '#'}" data-action="home">${esc(d.brand[0])}<span>${esc(d.brand[1])}</span></a><button type="button" class="dn-loops-btn" aria-haspopup="true" aria-expanded="false" aria-controls="dn-loops" title="${t('ui.switch.loop')}" aria-label="${t('ui.switch.loop')}"><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2"/></svg></button><div class="dn-loops" id="dn-loops" role="menu" hidden>${loops}<a class="dn-profile-link" href="${HOME}profile.html" role="menuitem">${t('ui.daily.loops.profile')}</a><a href="${d.home || ''}#loops" role="menuitem" data-action="loops">${t('ui.more.soon')}</a></div></div><nav class="dn-nav" id="dn-nav" aria-label="${t('ui.pages')}">${d.nav.map(navButton).join('')}${d.extra || ''}${bell('dn-bell-row', t('ui.inbox'))}</nav><div class="dn-end">${chips}${bell('dn-chip dn-bell', BELL)}${d.design || ''}${d.account}<button type="button" class="dn-burger" aria-expanded="false" aria-controls="dn-nav" aria-label="${t('ui.open.menu')}"><span></span><span></span><span></span></button></div></div>${d.categories ? `<div class="dn-wrap dn-cats">${d.categories}</div>` : ''}</header>`;
}

// The same five modes appear in the same order in every Loop.
const modeIcons = [
  'M5 5h14v16H5z M8 3v4m8-4v4M5 10h14m-10 5 2 2 4-4',
  'M12 12C9 8 8 7 6 7a5 5 0 0 0 0 10c4 0 8-10 12-10a5 5 0 0 1 0 10c-2 0-3-1-6-5',
  'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  'M7 3h10v6a5 5 0 0 1-10 0z M7 5H3v2q0 5 5 5m9-7h4v2q0 5-5 5m-4 2v6m-5 1h10',
  'M3 4h18v5H3z M5 9v11h14V9m-9 4h4',
];
function modeRow(m, index) {
  // Older translations include a symbol before the name.
  const label = m.label.replace(/^[∞⟳🗓▶]\uFE0F?\s*/u, '');
  const icon = `<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${modeIcons[index]}"/></svg>`;
  return `<button type="button" class="dn-mi${m.on ? ' on' : ''}" data-action="${esc(m.action)}" aria-pressed="${!!m.on}">${icon}<span class="dn-mode-name">${esc(label)}</span><span class="dn-mi-meta">${m.on ? esc(m.meta || '') : '<span aria-hidden="true">›</span>'}</span></button>`;
}

export function dnHero(d) {
  const modes = d.modes.map(modeRow).join('');
  return `<section class="dn-hero"><div class="dn-hero-copy">${d.eyebrow ? `<span class="dn-lbl">${esc(d.eyebrow)}</span>` : ''}<h1>${d.title}</h1><div class="dn-modes" role="group" aria-label="${t('ui.game.mode')}">${modes}</div><p class="dn-blurb">${d.blurb}</p>${d.tools ? `<div class="dn-tools">${d.tools}</div>` : ''}</div><div class="dn-side"><div class="dn-frame">${d.frame.img ? `<img class="dn-bw" ${d.frame.img} alt="" decoding="async">` : ''}<span class="dn-scan" aria-hidden="true"></span><span class="dn-tag">${esc(d.frame.label)}</span><div class="dn-frame-cta">${d.frame.cta || ''}</div></div>${d.progress ? dnProgress(d.progress) : ''}</div></section>`;
}

/** Points so far: {label, points, max, done, total, actions: html shown once everything is played}. */
function dnProgress(p) {
  const pct = p.max ? Math.min(100, Math.round((p.points / p.max) * 100)) : 0;
  return `<div class="dn-progress"><div class="dn-progress-top"><span class="dn-lbl">${esc(p.label)}</span><span class="dn-lbl">${t('ui.of.categories', {done: esc(p.done), total: esc(p.total)})}</span></div><strong>${esc(count(p.points))}<small> / ${t('share.points', {count: esc(count(p.max))})}</small></strong><div class="dn-progress-bar" role="progressbar" aria-label="${esc(p.label)}" aria-valuemin="0" aria-valuemax="${esc(p.max)}" aria-valuenow="${esc(p.points)}"><i style="width:${pct}%"></i></div>${p.actions ? `<div class="dn-progress-actions">${p.actions}</div>` : ''}</div>`;
}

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
export function inkTransition(origin, change) {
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
    for (const button of document.querySelectorAll(lookControls + ', [data-action^="appearance:theme:"], [data-action="appearance:reset"]')) {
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
