// The page background: a built-in one or the player's own picture. Both stay on this device.
// GeoLoop and PokeLoop share this file. The section answers its own clicks, so the pages only have to print it.
import {applyFit, fitEditor} from './background-fit.js';
import {t, language} from './i18n.js';

const root = document.documentElement;
const KEY = `loop-background:${root.dataset.loop}`;
const FILE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_SIDE = 2000;
const PRESETS = [
  ['none', 'Original'],
  ['dusk', 'Mauve dusk'],
  ['grove', 'Night garden'],
  ['grid', 'Midnight grid'],
  ['blossom', 'Blossom haze'],
  ['skyline', 'City skyline'],
  ['nebula', 'Nebula'],
];
const bounded = (n, low, high, fallback) => Number.isFinite(n) ? Math.min(high, Math.max(low, n)) : fallback;
const esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

let picture = null, url = '', busy = false, message = '', failed = false;
let look = clean(read());

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}
function clean(value) {
  const dim = Number(value?.dim);
  return {
    id: value?.id === 'custom' || PRESETS.some(([id]) => id === value?.id) ? value.id : 'none',
    dim: value?.dim != null && Number.isFinite(dim) ? Math.max(35, Math.min(90, dim)) : 60,
    bgX: bounded(value?.bgX, 0, 100, 50),
    bgY: bounded(value?.bgY, 0, 100, value?.position === 'top' ? 0 : value?.position === 'bottom' ? 100 : 50),
    bgZoom: bounded(value?.bgZoom, 1, 3, 1),
    bgMobile: value?.bgMobile ? {
      x: bounded(value.bgMobile.x, 0, 100, 50),
      y: bounded(value.bgMobile.y, 0, 100, 50),
      zoom: bounded(value.bgMobile.zoom, 1, 3, 1),
    } : undefined,
  };
}
function apply() {
  const {id, dim} = look;
  if (id === 'none' || (id === 'custom' && !url)) delete root.dataset.background;
  else root.dataset.background = id;
  root.style.setProperty('--background-dim', String(dim / 100));
  applyFit(root, id === 'custom' ? look : {});
  if (url) root.style.setProperty('--custom-background', `url("${url}")`);
  else root.style.removeProperty('--custom-background');
}
function change(patch) {
  const next = clean({...look, ...patch});
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    look = next;
    apply();
  } catch {
    throw new Error('This browser does not allow saving. Check its privacy settings.');
  }
}

/** One picture in IndexedDB, because localStorage is too small for it. */
function store(mode, work) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(`${root.dataset.loop}-background`, 1);
    open.onupgradeneeded = () => open.result.createObjectStore('pictures');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result, tx = db.transaction('pictures', mode), request = work(tx.objectStore('pictures'));
      tx.oncomplete = () => { db.close(); resolve(request.result); };
      tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}
function show(next) {
  if (url) URL.revokeObjectURL(url);
  picture = next;
  url = next ? URL.createObjectURL(next.blob) : '';
}
async function shrink(file) {
  if (!FILE_TYPES.includes(file.type)) throw new Error('Choose a PNG, JPEG or WebP picture.');
  if (file.size > 20 * 1024 * 1024) throw new Error('Choose a picture smaller than 20 MB.');
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('This picture could not be opened. Try another one.');
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  context.fillStyle = '#101010';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.86));
  if (!blob) throw new Error('This picture could not be opened. Try another one.');
  return {blob, name: file.name.slice(0, 120)};
}

function option(id, name) {
  const on = look.id === id;
  return `<button type="button" class="background-option${on ? ' is-selected' : ''}" data-background-set="${id}" aria-pressed="${on}">
    <span class="background-sample backdrop-${id}"></span><strong>${name}</strong></button>`;
}
function body() {
  const own = look.id === 'custom' && picture;
  return `<h2>${t('Background')}</h2>
    <p>${t('Shown on every page. Your own picture stays on this device, only you see it.')}</p>
    <div class="background-collection">${PRESETS.map(([id, name]) => option(id, t(name))).join('')}${picture ? option('custom', t('Your picture')) : ''}</div>
    <div class="background-upload"><div><h3>${t('Use your own picture')}</h3><p>${t('PNG, JPEG or WebP, up to 20 MB.')}</p></div>
      <input type="file" id="background-file" accept="${FILE_TYPES.join()}"${busy ? ' disabled' : ''}>
      <label class="btn secondary small" for="background-file">${t(busy ? 'Preparing…' : picture ? 'Replace picture' : 'Upload picture')}</label>
      ${picture ? `<button type="button" class="btn ghost small" data-background-remove${busy ? ' disabled' : ''}>${t('Remove picture')}</button>` : ''}</div>
    <p class="background-message" role="${failed ? 'alert' : 'status'}">${message ? esc(t(message)) : ''}</p>
    ${look.id === 'none' ? '' : `<div class="background-settings">
      <label for="background-dim"><span>${t('Darken background')}</span><output>${look.dim}%</output></label>
      <input id="background-dim" type="range" min="35" max="90" value="${look.dim}">
    </div>`}${own ? fitEditor(url, look, language(), change) : ''}`;
}
export const backgroundSection = () => `<section class="appearance-section background-section">${body()}</section>`;

/** Draws the open section again and keeps the keyboard where it was. */
function refresh() {
  const section = document.querySelector('.background-section');
  if (!section) return;
  const active = section.contains(document.activeElement) ? document.activeElement : null;
  const attribute = active && [...active.attributes].find(({name}) => name === 'id' || name.startsWith('data-background-'));
  section.innerHTML = body();
  if (attribute) (section.querySelector(`[${attribute.name}="${attribute.value}"]`) || section.querySelector('#background-file')).focus({preventScroll: true});
}
async function run(work) {
  message = '';
  failed = false;
  try {
    message = (await work()) || '';
  } catch (error) {
    failed = true;
    message = error instanceof DOMException ? 'This browser could not save the picture.' : error.message;
  }
  busy = false;
  refresh();
}

document.addEventListener('click', ({target}) => {
  const button = target.closest?.('.background-section button');
  if (!button) return;
  const {backgroundSet} = button.dataset;
  if (backgroundSet) run(() => change({id: backgroundSet}));
  else if ('backgroundRemove' in button.dataset) run(async () => {
    await store('readwrite', (pictures) => pictures.delete('own'));
    show(null);
    change({id: look.id === 'custom' ? 'none' : look.id});
    return 'Your picture was removed.';
  });
});
document.addEventListener('change', ({target}) => {
  if (target.id === 'background-dim') {
    // Don't recreate the editor and discard an unconfirmed crop when adjusting dim.
    try {
      change({dim: Number(target.value)});
    } catch (error) {
      document.querySelector('.background-message').textContent = t(error.message);
    }
    return;
  }
  if (target.id !== 'background-file' || !target.files[0] || busy) return;
  const [file] = target.files;
  busy = true;
  refresh();
  run(async () => {
    const next = await shrink(file);
    await store('readwrite', (pictures) => pictures.put(next, 'own'));
    show(next);
    change({id: 'custom', bgX: 50, bgY: 50, bgZoom: 1, bgMobile: null});
    return 'Your picture is now the background.';
  });
});
document.addEventListener('input', ({target}) => {
  if (target.id !== 'background-dim') return;
  root.style.setProperty('--background-dim', String(target.value / 100));
  target.parentElement.querySelector('output').value = target.value + '%';
});

apply();
store('readonly', (pictures) => pictures.get('own')).then((saved) => {
  if (!saved || picture) return;
  show(saved);
  apply();
  refresh();
}).catch(() => {});
