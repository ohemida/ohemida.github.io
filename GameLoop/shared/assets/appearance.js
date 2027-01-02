import {applyFit, fitEditor} from './background-fit.js';
import {BACKGROUNDS, EFFECT_ICONS, LOOP, NAME, ORIGINAL_THEME_SINCE, THEMES} from '../../assets/loop.js';
import freezeOffer from '../../assets/streak-freeze.json' with {type: 'json'};
import {t, localize, getLanguage} from '../../assets/i18n.js';
import {FRAMES, avatarMarkup} from '../../assets/avatar.js';
import {COSMETIC_TYPES, cosmeticItem, COSMETIC_ITEMS, nameMarkup, bannerClass, celebrate} from '../../assets/cosmetics.js';
import {morphHTML} from './morph.js';
// Every theme has its own page, box, text and accent colours for Dark and Colour (theme-tokens.json).
// colors: page, panel and accent of the dark version.
export {BACKGROUNDS, ORIGINAL_THEME_SINCE, THEMES};
export {FRAMES} from '../../assets/avatar.js';
// Admins can change shop prices; the server sends the overrides and charges them.
const DEFAULT_PRICES = new Map([...FRAMES, ...COSMETIC_ITEMS].map((item) => [item.id, item.price]));
export function applyPrices(prices) {
  if (!prices || typeof prices !== 'object') return;
  for (const item of [...FRAMES, ...COSMETIC_ITEMS])
    item.price = Number.isSafeInteger(prices[item.id]) ? prices[item.id] : DEFAULT_PRICES.get(item.id);
}
export const DEFAULT_APPEARANCE = {
  theme: 'original',
  background: 'none',
  dim: 70,
  inGame: false,
  position: 'center',
  bgZoom: 1,
  bgX: 50,
  bgY: 50,
  bgImageAt: 0,
};
export function normalizeAppearance(value = {}) {
  return {
    theme: THEMES.some((t) => t.id === value?.theme) ? value.theme : 'original',
    background: [...BACKGROUNDS.map((b) => b.id), 'custom'].includes(value?.background) ? value.background : 'none',
    dim: Number.isFinite(value?.dim) ? Math.max(35, Math.min(90, value.dim)) : 70,
    inGame: value?.inGame === true,
    position: ['center', 'top', 'bottom'].includes(value?.position) ? value.position : 'center',
    // Page background fit: zoom 1–3, focus point in percent. Older saves map their top/center/bottom choice.
    ...([value?.bgMobile?.x, value?.bgMobile?.y, value?.bgMobile?.zoom].every(Number.isFinite) ? {
      bgMobile: {
        x: Math.max(0, Math.min(100, value.bgMobile.x)),
        y: Math.max(0, Math.min(100, value.bgMobile.y)),
        zoom: Math.max(1, Math.min(3, value.bgMobile.zoom)),
      },
    } : {}),
    bgZoom: Number.isFinite(value?.bgZoom) ? Math.max(1, Math.min(3, value.bgZoom)) : 1,
    bgX: Number.isFinite(value?.bgX) ? Math.max(0, Math.min(100, value.bgX)) : 50,
    // When the uploaded image was last saved to the account (0 = never); other devices fetch it when newer.
    bgImageAt: Number.isSafeInteger(value?.bgImageAt) && value.bgImageAt > 0 ? value.bgImageAt : 0,
    bgY: Number.isFinite(value?.bgY)
      ? Math.max(0, Math.min(100, value.bgY))
      : value?.position === 'top'
        ? 0
        : value?.position === 'bottom'
          ? 100
          : 50,
  };
}
// Before 'original' existed, every look defaulted to 'mauve', and mauve showed no difference. A look saved
// before this moment (on this browser or with the account) that still says 'mauve' becomes 'original', once:
// choosing mauve again saves a newer time, so it stays.
export function migrateLook(value) {
  if (value?.theme !== 'mauve' || Number(value.savedAt) >= ORIGINAL_THEME_SINCE) return value;
  return {...value, theme: 'original'};
}
const PREF_KEY = `${LOOP}-appearance-v1`;
function readSavedAt() {
  try {
    return Number(JSON.parse(localStorage.getItem(PREF_KEY))?.savedAt) || 0;
  } catch {
    return 0;
  }
}
/** Applies a saved look (theme, backdrop, dim and fit) to the page. Shared by the game and the admin page. */
export function applyLook(prefs, uploadUrl = '') {
  const root = document.documentElement;
  root.dataset.theme = prefs.theme;
  root.dataset.background = prefs.background === 'custom' && !uploadUrl ? 'none' : prefs.background;
  root.dataset.backgroundInGame = String(prefs.inGame);
  root.style.setProperty('--background-dim', String(prefs.dim / 100));
  // Fit only applies to an uploaded image; the built-in backdrops are full-screen gradients.
  const fitted = prefs.background === 'custom';
  applyFit(root, fitted ? prefs : {});
  if (uploadUrl) root.style.setProperty('--custom-background', `url("${uploadUrl}")`);
  else root.style.removeProperty('--custom-background');
  const theme = THEMES.find((t) => t.id === prefs.theme);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme.colors[0]);
}
/** For pages without the full appearance module (admin): apply this browser's saved look, incl. an uploaded image. */
export async function applySavedLook() {
  const prefs = readAppearance();
  applyLook(prefs);
  if (prefs.background !== 'custom') return;
  try {
    const upload = await backgroundStore('get');
    if (upload?.blob instanceof Blob) applyLook(prefs, URL.createObjectURL(upload.blob));
  } catch {
    /* background storage unavailable: keep the plain backdrop */
  }
}
export function readAppearance() {
  try {
    return normalizeAppearance(migrateLook(JSON.parse(localStorage.getItem(PREF_KEY))));
  } catch {
    return {...DEFAULT_APPEARANCE};
  }
}
let database;
function db() {
  return (database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(`${LOOP}-appearance`, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('backgrounds');
    request.onsuccess = () => {
      request.result.onversionchange = () => { request.result.close(); database = null; };
      resolve(request.result);
    };
    request.onerror = () => {
      database = null;
      reject(request.error);
    };
  }));
}
async function backgroundStore(operation, value) {
  const database = await db();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('backgrounds', operation === 'get' ? 'readonly' : 'readwrite'),
      store = tx.objectStore('backgrounds');
    const request =
      operation === 'put'
        ? store.put(value, 'custom')
        : operation === 'delete'
          ? store.delete('custom')
          : store.get('custom');
    let result;
    request.onsuccess = () => {
      result = request.result;
    };
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('Background storage was interrupted.'));
  });
}
async function prepareBackground(file) {
  if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type))
    throw new Error('Choose a PNG, JPEG, or WebP image.');
  if (file.size > 8 * 1024 * 1024) throw new Error('Choose an image smaller than 8 MB.');
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('This image could not be opened. Try another PNG, JPEG, or WebP file.');
  }
  try {
    if (bitmap.width * bitmap.height > 24000000) throw new Error('Choose an image with fewer than 24 million pixels.');
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.84));
    if (!blob) throw new Error('The image could not be prepared. Try another file.');
    return {
      blob,
      name: String(file.name || t('ui.custom.background')).slice(0, 160),
      width: canvas.width,
      height: canvas.height,
    };
  } finally {
    bitmap.close();
  }
}
const blobToDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
/** Encodes an uploaded background for the account, shrinking it if it would exceed the server limit. */
async function backgroundForAccount(upload) {
  let url = await blobToDataUrl(upload.blob),
    {width, height} = upload;
  if (url.length > 990_000) {
    const bitmap = await createImageBitmap(upload.blob),
      scale = Math.min(1, 1280 / Math.max(width, height)),
      canvas = document.createElement('canvas');
    canvas.width = width = Math.max(1, Math.round(width * scale));
    canvas.height = height = Math.max(1, Math.round(height * scale));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    url = canvas.toDataURL('image/webp', 0.72);
    if (url.length > 990_000) throw new Error('This image is too detailed to sync. It stays on this device.');
  }
  return {image: url, width, height, name: upload.name};
}
export function profileCrop(width, height, {x = 50, y = 50, zoom = 1} = {}) {
  const clamp = (n, min, max, fallback) =>
    Number.isFinite(Number(n)) ? Math.max(min, Math.min(max, Number(n))) : fallback;
  const side = Math.min(width, height) / clamp(zoom, 1, 3, 1);
  return {x: ((width - side) * clamp(x, 0, 100, 50)) / 100, y: ((height - side) * clamp(y, 0, 100, 50)) / 100, side};
}
export function moveProfileCrop(width, height, crop, dx, dy, previewSize) {
  const {side} = profileCrop(width, height, crop);
  const position = (value, delta, range) =>
    range > 0 ? Math.max(0, Math.min(100, value - ((delta * side) / previewSize / range) * 100)) : 50;
  return {...crop, x: position(crop.x, dx, width - side), y: position(crop.y, dy, height - side)};
}
function drawProfileCrop(canvas, bitmap, crop) {
  const {x, y, side} = profileCrop(bitmap.width, bitmap.height, crop),
    context = canvas.getContext('2d');
  // JPEG has no transparency: fill first so transparent PNGs get a dark, not black, background.
  context.fillStyle = '#151515';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, x, y, side, side, 0, 0, canvas.width, canvas.height);
}
export async function prepareProfilePicture(file, {crop = {}} = {}) {
  if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type))
    throw new Error('Choose a PNG, JPEG, or WebP image.');
  if (file.size > 8 * 1024 * 1024) throw new Error('Choose an image smaller than 8 MB.');
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('This image could not be opened.');
  }
  try {
    if (bitmap.width * bitmap.height > 24000000) throw new Error('Choose an image with fewer than 24 million pixels.');
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 160;
    drawProfileCrop(canvas, bitmap, crop);
    return canvas.toDataURL('image/jpeg', 0.85);
  } finally {
    bitmap.close();
  }
}
const TYPE_BY_TAB = Object.fromEntries(COSMETIC_TYPES.map((t) => [t.tab, t]));
// Eight item kinds grouped into four tabs; each tab stacks its sections so there are no sub-tabs.
const TAB_GROUPS = [
  {id: 'frames', label: 'Frames', views: ['frames']},
  {id: 'names', label: 'Names & titles', views: ['names', 'titles']},
  {id: 'banners', label: 'Banners & effects', views: ['banners', 'effects']},
];
const tabGroup = (id) => TAB_GROUPS.find((g) => g.id === id || g.views.includes(id)) || TAB_GROUPS[0];
const PICTURE_CHECK = {
  'not-configured': 'The automatic safety check is not set up on the server yet.',
  'openai-401': 'The safety check service rejected the server’s API key.',
  'openai-429': 'The safety check service is rate-limited or has no quota left.',
  'openai-invalid': 'The safety check returned an unexpected answer.',
  unreachable: 'The safety check could not be reached.',
};
const PICTURE_STATUS = {
  approved: '✓ Passed the safety check · visible to your friends and on the leaderboard.',
  pending: 'Waiting for review · only you can see this picture for now.',
  private: 'Only you can see this picture. Upload it again to share it with your friends.',
};
// Shared crop box: a fixed-ratio window over an image, stored as {x, y, zoom} (focus in %, zoom 1–3).
// The same mapping matches CSS `cover` + `transform: scale(zoom)` with origin at the focus point.
const CROP_HANDLES = ['nw', 'ne', 'sw', 'se']
  .map((c) => `<span class="crop-handle ${c}" data-corner="${c}" aria-hidden="true"></span>`)
  .join('');
function cropBox(width, height, ratio, {x = 50, y = 50, zoom = 1} = {}) {
  const baseW = Math.min(width, height * ratio),
    w = baseW / zoom,
    h = w / ratio;
  return {baseW, w, h, x: ((width - w) * x) / 100, y: ((height - h) * y) / 100};
}
function attachCropBox({surface, selection, width, height, ratio, get, set}) {
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const box = () => cropBox(width, height, ratio, get());
  const paint = () => {
    const r = box();
    Object.assign(selection.style, {
      left: (r.x / width) * 100 + '%',
      top: (r.y / height) * 100 + '%',
      width: (r.w / width) * 100 + '%',
      height: (r.h / height) * 100 + '%',
    });
  };
  const commit = (x, y, w, final) => {
    const {baseW} = box();
    w = clamp(w, baseW / 3, baseW);
    const h = w / ratio;
    x = clamp(x, 0, width - w);
    y = clamp(y, 0, height - h);
    set(
      {
        zoom: baseW / w,
        x: width - w > 1e-6 ? (x / (width - w)) * 100 : 50,
        y: height - h > 1e-6 ? (y / (height - h)) * 100 : 50,
      },
      final,
    );
    paint();
  };
  const zoomBy = (factor) => {
    const r = box(),
      w = r.w / factor;
    commit(r.x + (r.w - w) / 2, r.y + (r.h - w / ratio) / 2, w, true);
  };
  paint();
  if (selection.dataset.cropReady) return paint;
  selection.dataset.cropReady = '1';
  let drag = null;
  selection.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    selection.focus();
    selection.setPointerCapture(e.pointerId);
    drag = {id: e.pointerId, x: e.clientX, y: e.clientY, start: box(), corner: e.target.dataset?.corner};
    selection.classList.add('dragging');
  });
  selection.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const rect = surface.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dx = ((e.clientX - drag.x) * width) / rect.width,
      dy = ((e.clientY - drag.y) * height) / rect.height,
      r = drag.start;
    if (!drag.corner) return commit(r.x + dx, r.y + dy, r.w, false);
    // Resize from the grabbed corner while the opposite corner stays put.
    const sx = drag.corner.includes('e') ? 1 : -1,
      sy = drag.corner.includes('s') ? 1 : -1,
      maxW = Math.min(r.baseW, sx > 0 ? width - r.x : r.x + r.w, (sy > 0 ? height - r.y : r.y + r.h) * ratio),
      w = clamp(r.w + (sx * dx + sy * dy * ratio) / 2, r.baseW / 3, Math.max(r.baseW / 3, maxW));
    commit(sx > 0 ? r.x : r.x + r.w - w, sy > 0 ? r.y : r.y + r.h - w / ratio, w, false);
  });
  const finish = (e) => {
    if (drag?.id !== e.pointerId) return;
    drag = null;
    selection.classList.remove('dragging');
    set(get(), true);
  };
  selection.addEventListener('pointerup', finish);
  selection.addEventListener('pointercancel', finish);
  selection.addEventListener('lostpointercapture', finish);
  selection.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      zoomBy(Math.exp(-e.deltaY * 0.002));
    },
    {passive: false},
  );
  selection.addEventListener('keydown', (e) => {
    const keys = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
    if (keys[e.key]) {
      e.preventDefault();
      const r = box(),
        step = e.shiftKey ? 0.1 : 0.02;
      commit(r.x + keys[e.key][0] * width * step, r.y + keys[e.key][1] * height * step, r.w, true);
    } else if (['+', '=', '-'].includes(e.key)) {
      e.preventDefault();
      zoomBy(e.key === '-' ? 1 / 1.15 : 1.15);
    }
  });
  return paint;
}
function cropStage(id, source, label) {
  return `<div class="profile-crop-stage"><div class="profile-crop-source-wrap">${source}<div id="${id}" class="crop-selection" tabindex="0" role="group" aria-label="${label}. ${t('ui.drag.to.move.drag.any.corner.2')}">${CROP_HANDLES}</div></div><small>${t('ui.drag.to.move.drag.any.corner')}</small></div>`;
}
export {cropBox};
export function createAppearance(ctx) {
  const {esc, fmt, button: btn} = ctx;
  let prefs = readAppearance(),
    upload = null,
    uploadUrl = '',
    tab = 'frames',
    preview = 'classic',
    filter = 'all',
    loading = false,
    busy = false,
    error = '',
    status = '',
    restorePromise,
    cropFile = null,
    cropBitmap = null,
    crop = {x: 50, y: 50, zoom: 1},
    cropBlocked = false;
  function clearCrop() {
    cropBitmap?.close();
    cropBitmap = null;
    cropFile = null;
    crop = {x: 50, y: 50, zoom: 1};
    cropBlocked = false;
  }
  function renderCrop() {
    const preview = ctx.app.querySelector('#profile-crop-preview'),
      source = ctx.app.querySelector('#profile-crop-source'),
      selection = ctx.app.querySelector('#profile-crop-selection');
    if (!preview || !source || !selection || !cropBitmap) return;
    drawProfileCrop(preview, cropBitmap, crop);
    const zoomLabel = ctx.app.querySelector('#profile-crop-zoom-label');
    if (zoomLabel) zoomLabel.textContent = Math.round(crop.zoom * 100) + '%';
    const zoomOut = ctx.app.querySelector('[data-action="appearance:crop-zoom-out"]'),
      zoomIn = ctx.app.querySelector('[data-action="appearance:crop-zoom-in"]');
    if (zoomOut) zoomOut.disabled = crop.zoom <= 1.00001;
    if (zoomIn) zoomIn.disabled = crop.zoom >= 2.99999;
    if (!source.dataset.cropReady) {
      source.dataset.cropReady = '1';
      const scale = Math.min(1, 1200 / Math.max(cropBitmap.width, cropBitmap.height));
      source.width = Math.max(1, Math.round(cropBitmap.width * scale));
      source.height = Math.max(1, Math.round(cropBitmap.height * scale));
      source.getContext('2d').drawImage(cropBitmap, 0, 0, source.width, source.height);
    }
    attachCropBox({
      surface: source,
      selection,
      width: cropBitmap.width,
      height: cropBitmap.height,
      ratio: 1,
      get: () => crop,
      set: (next) => {
        crop = next;
        renderCrop();
      },
    });
  }
  function apply() {
    applyLook(prefs, uploadUrl);
  }
  let syncTimer;
  function store(next, savedAt) {
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify({...next, savedAt}));
    } catch {
      throw new Error(
        'This browser could not save your appearance. Check available storage or browser privacy settings.',
      );
    }
    prefs = next;
    apply();
  }
  function setPreferences(patch) {
    const next = normalizeAppearance({...prefs, ...patch});
    store(next, Date.now());
    if (ctx.user()) {
      clearTimeout(syncTimer);
      syncTimer = setTimeout(
        () =>
          ctx
            .api('/api/appearance', next)
            .then((r) => {
              if (r?.appearance?.savedAt) store(prefs, r.appearance.savedAt);
            })
            .catch(() => {}),
        600,
      );
    }
  }
  /** First sign-in after this feature: copy this browser's look to the account. */
  function pushLocal() {
    if (!ctx.user() || JSON.stringify(prefs) === JSON.stringify(DEFAULT_APPEARANCE)) return;
    ctx
      .api('/api/appearance', prefs)
      .then((r) => {
        if (r?.appearance?.savedAt) store(prefs, r.appearance.savedAt);
      })
      .catch(() => {});
  }
  /** Applies the theme saved with the account when it is newer than this browser's copy. */
  function adoptRemote(remote, silent = false) {
    if (!remote || Number(remote.savedAt) <= readSavedAt()) return;
    const next = normalizeAppearance(migrateLook(remote));
    if (next.background === 'custom' && !uploadUrl && !upload && !next.bgImageAt)
      next.background = prefs.background === 'custom' ? 'none' : prefs.background;
    store(next, Number(remote.savedAt));
    if (!silent) refreshPage();
  }
  // Local changes (tabs, previews, filters, crops) only redraw the Appearance content; anything that
  // touches the account (picture, wallet, equipped items) also refreshes the header, so it re-renders fully.
  let shellDirty = false;
  const markShell = () => (shellDirty = true);
  const setUserPatch = (patch) => (markShell(), ctx.setUserPatch(patch));
  const setRewards = (value) => (markShell(), ctx.setRewards(value));
  function refreshPage() {
    if (ctx.getView() === 'account') {
      shellDirty = false;
      ctx.render();
      return;
    }
    if (ctx.getView() !== 'appearance') return;
    const main = ctx.app.querySelector('#main');
    if (shellDirty || !main?.querySelector('.appearance-layout')) {
      shellDirty = false;
      ctx.render();
      return;
    }
    // In place, so animated frames and effects that did not change keep running.
    // The page tabs (Shop / Daily rewards) stay on top.
    const tabs = main.querySelector(':scope > .page-subnav');
    morphHTML(main, (tabs ? tabs.outerHTML : '') + view());
  }
  // Uploaded backgrounds follow the account: push a local image the account lacks, pull a newer one.
  let bgSync = null,
    bgSyncFailedAt = 0;
  function syncBackground() {
    if (!ctx.user() || bgSync || Date.now() - bgSyncFailedAt < 60000) return;
    const local = upload?.remoteAt || 0,
      push = upload?.blob && !upload.remoteAt && prefs.background === 'custom',
      pull = prefs.bgImageAt > local;
    if (!push && !pull) return;
    bgSync = (async () => {
      if (pull) {
        const {background: b} = await ctx.api('/api/appearance/background');
        if (!b?.url) return;
        const [head, base64] = b.url.split(','),
          blob = new Blob([Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))], {
            type: head.slice(5, head.indexOf(';')),
          });
        upload = {blob, name: b.name, width: b.width, height: b.height, remoteAt: b.savedAt};
        await backgroundStore('put', upload);
        if (uploadUrl) URL.revokeObjectURL(uploadUrl);
        uploadUrl = URL.createObjectURL(blob);
        apply();
        refreshPage();
      } else await pushBackground();
    })()
      .catch(() => (bgSyncFailedAt = Date.now()))
      .finally(() => (bgSync = null));
  }
  async function pushBackground() {
    const {background: b} = await ctx.api('/api/appearance/background', await backgroundForAccount(upload));
    upload = {...upload, remoteAt: b.savedAt};
    await backgroundStore('put', upload);
    setPreferences({bgImageAt: b.savedAt});
  }
  function restore() {
    apply();
    return (restorePromise ??= (async () => {
      try {
        upload = await backgroundStore('get');
        if (upload?.blob instanceof Blob) {
          uploadUrl = URL.createObjectURL(upload.blob);
          apply();
        } else if (prefs.background === 'custom') {
          status = t('ui.your.saved.background.is.unavailable.upload');
        }
      } catch {
        if (prefs.background === 'custom') status = t('ui.background.storage.is.unavailable.in.this');
      }
      refreshPage();
    })());
  }
  function updateContext() {
    document.documentElement.dataset.quizActive = String(['game', 'room', 'duel', 'challenge'].includes(ctx.getView()));
    if (restorePromise) restorePromise.then(syncBackground);
  }
  const wallet = () => (ctx.user() ? ctx.rewards() : null);
  const owns = (id) => id === 'classic' || id === 'title-rookie' || /-none$/.test(id) || !!wallet()?.owned.includes(id);
  const slots = () => ({...wallet()?.slots, title: wallet()?.slots?.title || 'title-rookie'});
  const itemDef = (id) => {
    const frame = FRAMES.find((f) => f.id === id);
    return frame ? {...frame, type: 'frame'} : cosmeticItem(id);
  };
  const isEquipped = (def) =>
    def.type === 'frame' ? (wallet()?.equipped || 'classic') === def.id : slots()[def.type] === def.id;
  const lookFromSlots = (value) => ({
    title: value.title || null,
    nameStyle: value.name || null,
    banner: value.banner || null,
  });
  function previewLook(def) {
    const look = lookFromSlots(slots());
    if (def && def.type !== 'frame' && def.type !== 'effect')
      look[def.type === 'name' ? 'nameStyle' : def.type] = def.id;
    return look;
  }
  function itemAction(def, compact = true) {
    const size = compact ? 'btn secondary small' : 'btn secondary small';
    // Guests get one sign-in banner per section instead of a button on every card.
    if (!ctx.user()) return compact ? '' : btn('login', 'Sign in to collect', 'btn secondary small');
    if (isEquipped(def))
      return def.type === 'frame' || def.id === 'classic' || def.id === 'title-rookie'
        ? '<span class="equipped-label">' + t('ui.equipped') + '</span>'
        : // The picture already says Equipped, so the row only holds Preview/Play and Remove.
          btn('appearance:equip:' + def.type + '-none', 'Remove', 'btn ghost small', busy ? 'disabled' : '');
    if (owns(def.id)) return btn('appearance:equip:' + def.id, 'Equip', size, busy ? 'disabled' : '');
    return btn(
      'appearance:buy:' + def.id,
      '◇ ' + fmt(def.price) + ' · ' + t('ui.unlock'),
      size,
      busy || loading || !wallet() || wallet().balance < def.price ? 'disabled' : '',
    );
  }
  const filterControl = () =>
    `<div class="segmented" role="group" aria-label="${t('ui.collection.filter')}">${btn('appearance:filter:all', 'All', filter === 'all' ? 'selected' : '')}${btn('appearance:filter:owned', 'My collection', filter === 'owned' ? 'selected' : '')}</div>`;
  function sectionView(id, controls) {
    if (id === 'frames') return framesView(controls);
    if (id === 'picture') return pictureView();
    if (id === 'themes') return themesView();
    if (id === 'backgrounds') return backgroundsView();
    return itemsView(TYPE_BY_TAB[id], controls);
  }
  function guestBanner(what) {
    if (ctx.user()) return '';
    return `<div class="appearance-guest-banner" role="note"><div><strong>${t('ui.sign.in.to.collect.2', {what: esc(what)})}</strong><span>${t('ui.preview.everything.for.free.earn.loop')}</span></div><div class="appearance-guest-actions">${btn('login', 'Sign in', 'btn small')}${btn('register', 'Create account', 'btn ghost small')}</div></div>`;
  }
  function sample(def) {
    const name = esc(ctx.user()?.username || t('ui.your.alias'));
    if (def.type === 'title')
      return `<span class="cosmetic-sample"><span class="player-name">${name}</span><small class="player-title">${esc(def.name)}</small></span>`;
    if (def.type === 'name')
      return `<span class="cosmetic-sample"><span class="player-name ${def.id}">${name}</span></span>`;
    if (def.type === 'banner')
      return `<span class="banner-sample has-banner ${def.id}"><span class="player-name">${name}</span></span>`;
    {
      const icon = EFFECT_ICONS[def.id] || '✦';
      return `<span class="effect-sample">${icon.startsWith('img:') ? `<img src="${icon.slice(4)}" alt="">` : icon}</span>`;
    }
  }
  function itemsView(type, controls = true) {
    // Cheapest first, so the shop reads as a price ladder.
    const items = COSMETIC_ITEMS.filter((i) => i.type === type.type && (filter === 'all' || owns(i.id))).sort(
      (a, b) => a.price - b.price || a.name.localeCompare(b.name),
    );
    return `<section class="appearance-section"><div class="appearance-section-head"><div><h2>${esc(localize(type.heading))}</h2><p>${esc(localize(type.text))}</p></div></div>${controls ? guestBanner(getLanguage() === 'en' ? type.label.toLowerCase() : localize(type.label)) : ''}${items.length ? `<div class="frame-collection cosmetic-collection">${items.map((i) => `<article class="frame-item ${preview === i.id ? 'is-previewed' : ''}"><button type="button" class="frame-visual" data-action="appearance:preview:${i.id}" aria-label="${type.type === 'effect' ? t('ui.play', {name: esc(i.name)}) : t('ui.preview', {name: esc(i.name)})}" aria-pressed="${preview === i.id}">${sample(i)}<span class="frame-state${isEquipped(i) ? ' is-equipped' : ''}">${isEquipped(i) ? t('ui.equipped.2') : owns(i.id) ? t('ui.owned') : '◇ ' + fmt(i.price)}</span></button><div class="frame-item-copy"><h3>${esc(i.name)}</h3><p>${esc(localize(i.description))}</p><div class="frame-item-actions">${btn('appearance:preview:' + i.id, type.type === 'effect' ? 'Play' : 'Preview', 'btn ghost small')}${itemAction(i)}</div></div></article>`).join('')}</div>` : '<p class="subtle">' + t('ui.nothing.here.yet.switch.to.all') + '</p>'}</section>`;
  }
  const equipped = () => wallet()?.equipped || ctx.user()?.frame || 'classic';
  const avatar = (frame, classes = '', alt) =>
    avatarMarkup(ctx.user()?.username || 'AL', ctx.avatarUrl(), esc, frame, {
      variant: ('profile-avatar appearance-avatar ' + classes).trim(),
      alt,
    });
  function pictureView() {
    if (cropBitmap) queueMicrotask(renderCrop);
    return `<section class="appearance-section"><h2>${t('appearance.picture')}</h2><p>${t('ui.choose.a.picture.for.your.account')}</p><div class="profile-picture-editor">${avatar(equipped(), '', t('ui.your.profile.picture'))}<div><label class="btn secondary small ${busy || !ctx.user() ? 'is-disabled' : ''}" for="appearance-profile-file">${ctx.user()?.hasPicture ? t('ui.change.picture') : t('ui.upload.picture')}</label><input id="appearance-profile-file" class="file-hidden" type="file" accept="image/png,image/jpeg,image/webp" ${busy || !ctx.user() ? 'disabled' : ''}><p class="subtle">${t('ui.png.jpeg.or.webp.up.to')}</p>${ctx.user()?.hasPicture ? btn('appearance:remove-picture', 'Remove picture', 'btn ghost small', busy ? 'disabled' : '') : ''}${!ctx.user() ? btn('login', 'Sign in to add a picture', 'btn secondary') : ''}</div></div>${cropFile ? `<div class="profile-crop-editor"><h3>${t('appearance.crop')}</h3><p class="subtle">${t('ui.drag.the.box.to.move.it')}</p>${cropStage('profile-crop-selection', '<canvas id="profile-crop-source" aria-label="' + t('ui.original.image') + '"></canvas>', t('ui.profile.picture.crop'))}<div class="profile-crop-controls"><span class="profile-crop-caption">${t('ui.final.preview')}</span><canvas id="profile-crop-preview" width="256" height="256" aria-label="${t('ui.profile.picture.preview')}"></canvas><div class="profile-crop-zoom">${btn('appearance:crop-zoom-out', '−', 'btn ghost small', 'aria-label="Zoom out"')}<span id="profile-crop-zoom-label">${Math.round(crop.zoom * 100)}%</span>${btn('appearance:crop-zoom-in', '+', 'btn ghost small', 'aria-label="Zoom in"')}</div><p class="subtle">${t('ui.drag.a.corner.scroll.or.use')}</p><div class="profile-crop-actions">${btn('appearance:save-crop', 'Save picture', 'btn', busy ? 'disabled' : '')}${cropBlocked ? btn('appearance:review-crop', 'Request manual review', 'btn secondary', busy ? 'disabled' : '') : ''}${btn('appearance:cancel-crop', 'Cancel', 'btn ghost', busy ? 'disabled' : '')}</div></div></div>` : ''}${ctx.user()?.hasPicture ? `<div class="picture-status ${ctx.user().pictureStatus === 'approved' ? 'ok' : ''}" role="status"><p>${localize(PICTURE_STATUS[ctx.user().pictureStatus] || PICTURE_STATUS.private)}${ctx.user().pictureStatus !== 'approved' && PICTURE_CHECK[ctx.user().pictureCheck] ? ' ' + localize(PICTURE_CHECK[ctx.user().pictureCheck]) : ''}</p>${ctx.user().pictureStatus === 'approved' ? '' : btn('appearance:share-picture', ctx.user().pictureStatus === 'pending' ? 'Check again' : 'Share with friends', 'btn secondary small', busy ? 'disabled' : '')}</div>` : ''}<p class="subtle">${t('ui.images.are.resized.and.metadata.is')}</p></section>`;
  }
  function framesView(controls = true) {
    const items = FRAMES.filter((f) => owns(f.id) || (filter === 'all' && !f.retired)).sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
    return `<section class="appearance-section"><div class="appearance-section-head"><div><h2>${t('appearance.signature')}</h2></div></div>${controls ? guestBanner(t('ui.profile.frames')) : ''}<div class="frame-collection">${items.map((f) => `<article class="frame-item ${preview === f.id ? 'is-previewed' : ''}" data-frame-id="${f.id}"><button type="button" class="frame-visual" data-action="appearance:preview:${f.id}" aria-label="${t('ui.preview', {name: esc(f.name)})}" aria-pressed="${preview === f.id}">${avatar(f.id)}<span class="frame-state">${equipped() === f.id ? t('ui.equipped.2') : owns(f.id) ? t('ui.owned') : '◇ ' + fmt(f.price)}</span></button><div class="frame-item-copy"><h3>${esc(f.name)}</h3><p>${esc(localize(f.description))}</p><div class="frame-item-actions">${btn('appearance:preview:' + f.id, 'Preview', 'btn ghost small')}${!ctx.user() ? '' : equipped() === f.id ? '<span class="equipped-label">' + t('ui.equipped') + '</span>' : owns(f.id) ? btn('appearance:equip:' + f.id, 'Equip', 'btn secondary small', busy ? 'disabled' : '') : btn('appearance:buy:' + f.id, '◇ ' + fmt(f.price) + ' · ' + t('ui.unlock'), 'btn secondary small', busy || loading || !wallet() || wallet().balance < f.price ? 'disabled' : '')}</div></div></article>`).join('')}</div></section>`;
  }
  function themesView() {
    const dmode = globalThis.document?.documentElement.dataset.dmode;
    const half = (id, mode) => `<span class="theme-half" data-swatch="${id}" data-mode="${mode}"><span class="theme-word">${NAME.slice(0, -4)}<span>Loop</span></span><i>Aa</i></span>`;
    return `<section class="appearance-section theme-section"><h2>${t('appearance.mood')}</h2><p>${t('ui.pick.the.accent.colour.buttons.tabs')}</p>
      <div class="segmented" role="group" aria-label="${t('theme.mode')}">${[['dark', t('ui.dark')], ['color', t('ui.colour')]].map(([id, label]) => `<button type="button" data-design-toggle-target="${id}" aria-pressed="${id === dmode}">${label}</button>`).join('')}</div>
      <div class="theme-tiles">${THEMES.map(({id, name, description}) => `<button type="button" class="theme-tile" data-action="appearance:theme:${id}" aria-pressed="${prefs.theme === id}">${half(id, 'dark')}${half(id, 'color')}<strong>${esc(localize(name))}</strong><small>${esc(localize(description))}</small></button>`).join('')}</div></section>`;
  }
  function backgroundsView() {
    const custom = upload && uploadUrl && prefs.background === 'custom';
    const dimStyle = `--fill:${((prefs.dim - 35) / 55) * 100}%`;
    const fit = custom ? fitEditor(uploadUrl, prefs, getLanguage(), setPreferences) : '';
    return `<section class="appearance-section"><div class="appearance-section-head"><div><h2>${t('ui.page.background')}</h2></div></div><div class="background-collection">${BACKGROUNDS.map((b) => `<button type="button" class="background-option ${prefs.background === b.id ? 'is-selected' : ''}" data-action="appearance:background:${b.id}" aria-pressed="${prefs.background === b.id}"><span class="background-sample backdrop-${b.id}"></span><strong>${esc(localize(b.name))}</strong><small>${prefs.background === b.id ? t('ui.selected') : esc(localize(b.description))}</small></button>`).join('')}${upload ? `<button type="button" class="background-option ${prefs.background === 'custom' ? 'is-selected' : ''}" data-action="appearance:background:custom" aria-pressed="${prefs.background === 'custom'}"><span class="background-sample backdrop-custom"></span><strong>${t('ui.your.image')}</strong><small>${esc(upload.name)}</small></button>` : ''}</div><div class="background-upload"><div><h3>${t('appearance.space')}</h3><p>${t('ui.png.jpeg.or.webp.up.to.2')}</p></div><label class="btn secondary ${busy ? 'is-disabled' : ''}" for="appearance-background-file">${busy ? t('ui.preparing.image') : upload ? t('ui.replace.image') : t('ui.upload.image')}</label><input type="file" id="appearance-background-file" accept="image/png,image/jpeg,image/webp" ${busy ? 'disabled' : ''}>${upload ? btn('appearance:remove-upload', 'Remove upload', 'btn ghost small', busy ? 'disabled' : '') : ''}</div><div class="background-settings"><div class="background-dim-field"><label for="appearance-dim">${t('ui.dim.background')} <output id="appearance-dim-value">${prefs.dim}%</output></label><input id="appearance-dim" class="range" type="range" min="35" max="90" step="5" value="${prefs.dim}" style="${dimStyle}"></div></div>${fit}</section>`;
  }
  function freezeView() {
    const owned = ctx.freezeCount?.() || 0;
    const disabled = busy || owned >= freezeOffer.cap || !wallet() || wallet().balance < freezeOffer.price;
    const soonest = owned ? (ctx.freezeExpires?.() || []).slice().sort()[0] : null;
    const left = soonest
      ? Math.round((Date.parse(soonest) - Date.parse(new Date().toISOString().slice(0, 10))) / 86_400_000) - 1
      : null;
    const expiry =
      left === null
        ? ''
        : ' · ' +
          (left <= 0
            ? t('freeze.expires.today')
            : left === 1
              ? t('freeze.expires.one')
              : t('freeze.expires', {count: fmt(left)}));
    const count = t('freeze.count', {count: fmt(owned), cap: fmt(freezeOffer.cap)}) + expiry;
    const buy = t('freeze.buy', {price: fmt(freezeOffer.price)});
    return `<section class="appearance-section freeze-offer"><div><h2><span aria-hidden="true">❄</span> ${t('freeze.title')}</h2><p>${t('freeze.description', {days: fmt(freezeOffer.expiresAfterDays)})}</p></div><div><span class="subtle">${count}</span>${ctx.user() ? btn('appearance:buy:' + freezeOffer.id, buy, 'btn secondary small', disabled ? 'disabled' : '') : btn('login', 'Sign in', 'btn ghost small')}</div></section>`;
  }
  // Admins can change prices at any time: while the shop is open, check every 15 s and
  // redraw (and re-sort) only when something changed.
  const PRICE_POLL_MS = 15000;
  let pricesKey = null,
    pricesAt = 0,
    pricesLoading = false;
  function loadPrices() {
    if (pricesLoading || globalThis.document?.hidden) return;
    pricesLoading = true;
    pricesAt = Date.now();
    ctx
      .api('/api/cosmetic-prices')
      .then((result) => {
        const key = JSON.stringify(result?.prices || {});
        if (key === pricesKey) return;
        pricesKey = key;
        applyPrices(result?.prices);
        refreshPage();
      })
      .catch(() => {})
      .finally(() => (pricesLoading = false));
  }
  const pollPrices = () => {
    if (ctx.getView() === 'appearance' && Date.now() - pricesAt >= PRICE_POLL_MS - 500) loadPrices();
  };
  let pricePoll = null;
  function startPricePoll() {
    if (pricePoll || typeof document === 'undefined') return;
    pricePoll = setInterval(pollPrices, PRICE_POLL_MS);
    document.addEventListener('visibilitychange', pollPrices);
  }
  function view() {
    startPricePoll();
    if (Date.now() - pricesAt >= PRICE_POLL_MS) loadPrices();
    const selected = itemDef(preview) || {...FRAMES[0], type: 'frame'},
      look = previewLook(selected);
    return `<section class="appearance-heading"><div><h1>${t('appearance.yours')}</h1><p>${t('ui.spend.loop.shards.on.frames.titles')}</p></div></section><div class="appearance-layout"><aside class="appearance-showcase"><div class="profile-showcase${bannerClass(look)}"><span class="showcase-caption">${t('ui.your.profile.preview')}</span><div class="profile-showcase-avatar">${avatar(selected.type === 'frame' ? selected.id : equipped(), 'large')}</div><h2 class="showcase-name">${nameMarkup(ctx.user()?.username || t('ui.your.anime.alias'), look, esc)}</h2><span class="showcase-frame-name">${esc(selected.name)}</span><div class="showcase-action">${itemAction(selected, false)}</div></div><div class="appearance-wallet"><span>${t('ui.loop.shards.4')}</span><strong>${ctx.user() ? (loading && !wallet() ? '…' : '◇ ' + fmt(wallet()?.balance || 0)) : '◇ ' + fmt(ctx.guestShards?.() || 0)}</strong>${ctx.user() ? '' : `<p>${ctx.guestShards?.() ? t('ui.saved.in.this.browser.create.an') : t('ui.play.the.daily.quiz.to.earn')}</p>`}${btn(ctx.user() ? 'rewards' : 'register', ctx.user() ? 'Earn more shards' : 'Create account', 'btn ghost small')}</div></aside><div class="appearance-workspace"><div class="appearance-tabs" role="group" aria-label="${t('ui.shop.sections')}">${TAB_GROUPS.map((g) => btn('appearance:tab:' + g.id, g.label, tab === g.id ? 'selected' : '', 'aria-pressed="' + (tab === g.id) + '"')).join('')}</div>${filterControl()}${error ? `<p class="media-error" role="alert">${esc(localize(error))}</p>` : ''}${status ? `<p class="appearance-status" role="status">${esc(status)}</p>` : ''}${tab === 'frames' ? freezeView() : ''}${tabGroup(
      tab,
    )
      .views.map((id, i) => sectionView(id, i === 0))
      .join(
        '',
      )}</div></div>`;
  }
  async function action(name) {
    if (name === 'appearance') {
      preview = equipped();
      ctx.go('appearance');
      await restore();
      if (ctx.user()) {
        loading = true;
        refreshPage();
        try {
          await ctx.refreshRewards();
        } catch (cause) {
          error = localize(cause.message);
        } finally {
          loading = false;
          preview = equipped();
          markShell();
          refreshPage();
        }
      }
      return true;
    }
    if (!name.startsWith('appearance:')) return false;
    const [, operation, id] = name.split(':');
    error = '';
    status = '';
    try {
      if (operation === 'review-crop') {
        if (!cropFile || busy) return true;
        busy = true;
        refreshPage();
        try {
          const image = await prepareProfilePicture(cropFile, {crop});
          await ctx.api('/api/account/picture', {image, manualReview: true});
          clearCrop();
          status =
            t('ui.your.picture.was.sent.for.manual');
        } finally {
          busy = false;
        }
        refreshPage();
        return true;
      }
      if (operation === 'crop-zoom-in' || operation === 'crop-zoom-out') {
        crop.zoom = Math.max(1, Math.min(3, crop.zoom * (operation === 'crop-zoom-in' ? 1.15 : 1 / 1.15)));
        renderCrop();
        return true;
      }
      if (operation === 'cancel-crop') {
        clearCrop();
        refreshPage();
        return true;
      }
      if (operation === 'save-crop') {
        if (!cropFile || busy) return true;
        busy = true;
        refreshPage();
        try {
          const image = await prepareProfilePicture(cropFile, {crop}),
            result = await ctx.api('/api/account/picture', {image});
          setUserPatch({
            hasPicture: true,
            pictureUrl: result.pictureUrl,
            pictureStatus: result.pictureStatus || null,
            pictureCheck: result.pictureCheck || null,
            pictureVersion: Date.now(),
          });
          clearCrop();
          status =
            result.pictureStatus === 'approved'
              ? t('ui.profile.picture.saved.your.friends.can')
              : t('ui.profile.picture.saved.only.you.can');
        } catch (cause) {
          if (/blocked by the safety filter/i.test(cause.message)) cropBlocked = true;
          throw cause;
        } finally {
          busy = false;
        }
        refreshPage();
        return true;
      }
      if (operation === 'tab') {
        // Picture, background and colour theme live on the account page. Guests have the theme there too.
        if (id === 'themes' || (['picture', 'backgrounds'].includes(id) && ctx.user())) {
          ctx.go('account');
          return true;
        }
        tab = tabGroup(id).id;
        // Each shop section is its own page (#shop/<tab>), so Back/Forward and links work.
        ctx.go('appearance');
        return true;
      }
      if (operation === 'preview') {
        const def = itemDef(id);
        if (def) {
          preview = id;
          if (def.type === 'effect') celebrate(id);
        }
        refreshPage();
        return true;
      }
      if (operation === 'filter') {
        filter = id === 'owned' ? 'owned' : 'all';
        refreshPage();
        return true;
      }
      if (operation === 'share-picture') {
        if (busy) return true;
        busy = true;
        refreshPage();
        try {
          const result = await ctx.api('/api/account/picture', {share: true});
          setUserPatch({
            hasPicture: result.hasPicture,
            pictureUrl: result.pictureUrl,
            pictureStatus: result.pictureStatus || null,
            pictureCheck: result.pictureCheck || null,
            pictureVersion: Date.now(),
          });
          status =
            result.pictureStatus === 'approved'
              ? t('ui.your.picture.passed.the.safety.check')
              : t('ui.the.picture.is.still.waiting.for');
        } catch (cause) {
          if (/blocked/i.test(cause.message))
            setUserPatch({
              hasPicture: false,
              pictureUrl: null,
              pictureStatus: null,
              pictureCheck: null,
              pictureVersion: Date.now(),
            });
          throw cause;
        } finally {
          busy = false;
        }
      } else if (operation === 'remove-picture') {
        if (busy) return true;
        busy = true;
        refreshPage();
        try {
          await ctx.api('/api/account/picture', {image: null});
          setUserPatch({hasPicture: false, pictureUrl: null, pictureStatus: null, pictureVersion: Date.now()});
          status = t('ui.profile.picture.removed');
        } finally {
          busy = false;
        }
      } else if (operation === 'theme') {
        setPreferences({theme: id});
        status = t('ui.theme.saved');
      } else if (operation === 'background') {
        if (id === 'custom' && !upload) throw new Error('Upload an image first.');
        setPreferences({background: id});
        status = t('ui.background.saved');
      } else if (operation === 'reset') {
        setPreferences({...DEFAULT_APPEARANCE, bgMobile: null});
        status = t('ui.default.theme.and.background.restored');
      } else if (operation === 'remove-upload') {
        if (busy) return true;
        await backgroundStore('delete');
        if (uploadUrl) URL.revokeObjectURL(uploadUrl);
        uploadUrl = '';
        upload = null;
        const synced = ctx.user() && prefs.bgImageAt;
        setPreferences({background: prefs.background === 'custom' ? 'none' : prefs.background, bgImageAt: 0});
        if (synced) await ctx.api('/api/appearance/background', {image: null});
        status = synced
          ? t('ui.uploaded.background.removed.from.your.account')
          : t('ui.uploaded.background.removed.from.this.browser');
      } else if (['buy', 'equip'].includes(operation)) {
        if (!ctx.user()) {
          ctx.login();
          return true;
        }
        if (busy) return true;
        busy = true;
        refreshPage();
        try {
          const result = await ctx.api('/api/rewards/' + operation, {item: id});
          applyPrices(result.prices);
          setRewards(result.rewards);
          if (id === freezeOffer.id) {
            await ctx.refreshStreaks();
            status = t('freeze.purchased');
          } else {
            const def = itemDef(id);
            if (!/-none$/.test(id)) preview = id;
            status = /-none$/.test(id)
              ? t('ui.removed.from.your.profile')
              : operation === 'buy'
                ? t('ui.unlocked.and.equipped', {name: def.name})
                : t('ui.equipped.3', {name: def.name});
          }
        } finally {
          busy = false;
        }
      }
      refreshPage();
    } catch (cause) {
      error = localize(cause.message);
      refreshPage();
    }
    return true;
  }
  async function change(target) {
    if (
      ![
        'appearance-profile-file',
        'appearance-background-file',
        'appearance-dim',
        'appearance-position',
        'appearance-in-game',
      ].includes(target.id)
    )
      return false;
    error = '';
    status = '';
    try {
      if (target.id === 'appearance-background-file') {
        const file = target.files?.[0];
        if (!file) return true;
        if (busy) return true;
        busy = true;
        refreshPage();
        try {
          const prepared = await prepareBackground(file);
          await backgroundStore('put', prepared);
          setPreferences({background: 'custom', bgX: 50, bgY: 50, bgZoom: 1, bgMobile: null});
          if (uploadUrl) URL.revokeObjectURL(uploadUrl);
          upload = prepared;
          uploadUrl = URL.createObjectURL(upload.blob);
          apply();
          status = t('ui.your.background.is.saved.on.this');
          if (ctx.user()) {
            try {
              await pushBackground();
              status = t('ui.your.background.is.saved.with.your');
            } catch (cause) {
              status = t('ui.saved.on.this.device') + ' ' + localize(cause.message);
            }
          }
        } finally {
          busy = false;
        }
      } else if (target.id === 'appearance-profile-file') {
        const file = target.files?.[0];
        if (!file) return true;
        if (!ctx.user()) throw new Error('Sign in to add a profile picture.');
        if (busy) return true;
        if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type))
          throw new Error('Choose a PNG, JPEG, or WebP image.');
        if (file.size > 8 * 1024 * 1024) throw new Error('Choose an image smaller than 8 MB.');
        busy = true;
        refreshPage();
        try {
          let bitmap;
          try {
            bitmap = await createImageBitmap(file);
          } catch {
            throw new Error('This image could not be opened.');
          }
          if (bitmap.width * bitmap.height > 24000000) {
            bitmap.close();
            throw new Error('Choose an image with fewer than 24 million pixels.');
          }
          clearCrop();
          cropFile = file;
          cropBitmap = bitmap;
        } finally {
          busy = false;
        }
      } else if (target.id === 'appearance-dim') {
        // The slider already shows its value; saving needs no redraw.
        setPreferences({dim: Number(target.value)});
        return true;
      } else if (target.id === 'appearance-position') setPreferences({position: target.value});
      else setPreferences({inGame: target.checked});
      refreshPage();
    } catch (cause) {
      error = localize(cause.message);
      refreshPage();
    }
    return true;
  }
  function input(target) {
    if (target.id !== 'appearance-dim') return;
    const dim = Math.max(35, Math.min(90, Number(target.value)));
    document.documentElement.style.setProperty('--background-dim', String(dim / 100));
    target.style.setProperty('--fill', ((dim - 35) / 55) * 100 + '%');
    const output = document.querySelector('#appearance-dim-value');
    if (output) output.value = dim + '%';
  }
  function rewardsTeaser() {
    return `<section class="appearance-teaser"><div class="teaser-frames">${['neon', 'aurora', 'galaxy'].map((id) => avatar(id)).join('')}</div><div><h2>${t('appearance.give')}</h2></div>${btn('appearance', 'Open the shop', 'btn secondary')}</section>`;
  }
  /** Profile picture and background editors, shown first on the account page. */
  function accountSections() {
    const reset = prefs.background !== 'none' ? `<div class="appearance-reset">${btn('appearance:reset', 'Reset theme & background', 'btn ghost small')}<span>${t('ui.returns.to.loop.colour.and.pure')}</span></div>` : '';
    return ctx.user() ? pictureView() + backgroundsView() + themesView() + reset : backgroundsView() + themesView() + reset;
  }
  return {
    tab: () => tab,
    setTab: (id) => (tab = tabGroup(id).id),
    view,
    accountSections,
    action,
    change,
    input,
    restore,
    updateContext,
    rewardsTeaser,
    adoptRemote,
    pushLocal,
  };
}
