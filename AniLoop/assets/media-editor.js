// The Media pool's two editors: admins remove pictures for everyone, players change the media of their own pack.
import {localize, t} from './i18n.js';
import {createSession} from '../core.js';
import {runtimeConfig} from './runtime-config.js';
import {mediaKey, restrictPack} from '../shared/assets/media-rights.js';
import {savePack, validatePack} from '../shared/assets/storage.js';

const uid = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
export function createMediaEditor(page, applyVolume) {
  const {
    root,
    anime,
    button,
    communityAPI,
    dialog,
    esc,
    fastSrc,
    openDetail,
    packKey,
    render,
    startPack,
    titleMarkup,
    toast,
  } = page;
  // The default pool before admin removals (see applyMediaBlocks), and the removed asset ids.
  let starterSource,
    mediaBlocks = [];
  // Admin edit mode of the Media pool detail: {entryId, items: {assetId: block}} while open.
  let poolEdit = null;
  let editing = null;
  /** The default pool as it was loaded. */
  function usePool(source, blocks) {
    starterSource = source;
    mediaBlocks = blocks;
  }
  // Admin edit mode: every picture of the entry as it is in the source pool, each with ✕ (remove for all players) or,
  // once removed, a dimmed copy with Restore. Copyright blocks can only be lifted from the admin page.
  function poolEditPicture(entryId, src, width, alt) {
    const id = mediaKey(src),
      block = poolEdit.items[id] || (mediaBlocks.includes(id) ? {} : null),
      img = `<img loading="lazy" decoding="async" ${fastSrc(src, width, esc)} alt="${esc(alt)}">`;
    if (!block)
      return `<span class="pool-edit-item">${img}${button(`pool-hide:${entryId}:${id}`, '✕', 'pool-edit-x', 'aria-label="Remove this picture"')}</span>`;
    return `<span class="pool-edit-item removed">${img}${block.reason === 'admin' ? button(`pool-restore:${entryId}:${id}`, '↺ Restore', 'pool-edit-restore', 'aria-label="Restore this picture"') : '<span class="pool-edit-restore">Blocked (copyright)</span>'}</span>`;
  }
  function poolEditView(a) {
    const src = starterSource.anime.find((x) => x.id === a.id) || a,
      pic = (url, width, alt) => (url ? poolEditPicture(a.id, url, width, alt) : '');
    return `<div class="pool-detail-backdrop" data-action="library-close"></div><section class="pool-detail pool-editing" role="dialog" aria-modal="true" aria-labelledby="pool-detail-title"><div class="pool-detail-hero"><div class="pool-detail-cover">${src.cover ? pic(src.cover, 300, t('ui.cover')) : '<span class="cover-placeholder">▧</span>'}</div><div class="pool-detail-head"><span class="mode-label">Editing · admin</span><h2 id="pool-detail-title">${titleMarkup(a)}</h2><p class="subtle">✕ removes a picture for every player. Undo or Restore brings it back.</p></div>${button('library-close', '✕', 'pool-detail-close', 'aria-label="Close details"')}</div><div class="pool-detail-body">${src.screenshots?.length ? `<h3>${t('ui.scenes')}</h3><div class="pool-scenes">${src.screenshots.map((url) => pic(url, 480, 'Scene')).join('')}</div>` : ''}${src.characters?.length ? `<h3>${t('categories.character')}</h3><div class="pool-characters">${src.characters.map((c) => `<figure>${c.image ? pic(c.image, 160, '') : '<span class="cover-placeholder">♙</span>'}<figcaption>${esc(localize(c.name))}</figcaption></figure>`).join('')}</div>` : ''}<div class="pool-detail-actions">${button('pool-edit-done', 'Done', 'btn secondary small')}</div></div></section>`;
  }
  const poolEditable = () => !!page.user?.isAdmin && page.pack === page.starter && runtimeConfig.mode === 'supabase';
  /** Re-applies the removals to the default pool in place, so the change shows without a reload. */
  function applyMediaBlocks(ids) {
    mediaBlocks = ids;
    page.replaceStarter(restrictPack(starterSource, ids));
    try {
      localStorage.setItem('aniloop-media-blocks', JSON.stringify(ids));
    } catch {}
  }
  async function poolSetHidden(entryId, assetId, hide) {
    const result = await communityAPI(
      '/api/admin/action',
      hide ? {action: 'hide-media', entryId, assetId} : {action: 'restore-media', assetId},
    );
    const items = {...poolEdit?.items};
    if (hide) items[assetId] = {reason: 'admin'};
    else delete items[assetId];
    if (poolEdit) poolEdit.items = items;
    applyMediaBlocks(hide ? [...new Set([...mediaBlocks, assetId])] : mediaBlocks.filter((id) => id !== assetId));
    render();
    return result;
  }
  function editorView(a) {
    return `<section class="panel editor" id="media-editor"><div class="section-top"><h2>${titleMarkup(a)}</h2>${button('close-editor', 'Close', 'btn ghost small')}</div><form data-form="editor"><div class="editor-body"><div class="field wide"><label for="screenshots">Screenshot URLs (one per line, up to three)</label><textarea name="screenshots" id="screenshots">${esc(
      a.screenshots
        .slice(0, 3)
        .filter((s) => !s.startsWith('data:'))
        .join('\n'),
    )}</textarea><p class="subtle">Or upload images. Empty fields keep the existing media.</p><input class="file-input" type="file" name="screenshot-files" accept="image/png,image/jpeg,image/webp,image/gif" multiple aria-label="Upload screenshots"></div><div class="field wide"><label for="characterImage">Character image URL</label><input id="characterImage" name="characterImage" type="text" value="${esc(a.characterImage?.startsWith('data:') ? '' : a.characterImage || '')}"><input class="file-input" type="file" name="character-file" accept="image/png,image/jpeg,image/webp,image/gif" aria-label="Upload character image"></div>${['opening', 'ending'].map((type) => `<div class="field"><h3 style="margin-bottom:14px">${type === 'opening' ? t('data.opening') : t('data.ending')}</h3><label for="${type}-audio">Audio URL</label><input id="${type}-audio" name="${type}-audio" value="${esc(a[type]?.audio?.startsWith('data:') ? '' : a[type]?.audio || '')}"><input class="file-input" type="file" name="${type}-audio-file" accept="audio/mpeg,audio/wav,audio/ogg,audio/webm" aria-label="${type}-Upload audio"><label for="${type}-video" style="margin-top:12px">Video URL (optional)</label><input id="${type}-video" name="${type}-video" value="${esc(a[type]?.video?.startsWith('data:') ? '' : a[type]?.video || '')}"><input class="file-input" type="file" name="${type}-video-file" accept="video/mp4,video/webm" aria-label="${type}-Upload video"><div style="margin-top:12px">${button(`preview:${a.id}:${type}`, a[type] ? '▶ Listen to clip' : 'No clip available', 'btn secondary small', a[type] ? '' : 'disabled')}</div></div>`).join('')}<div class="wide window-editor"><h4>Opening: allowed video window</h4><div class="window-fields"><div class="field"><label for="opening-start">Start (seconds)</label><input id="opening-start" name="opening-start" type="number" min="0" step="0.1" placeholder="Automatic: 35 %" value="${a.opening?.videoWindow?.startSeconds ?? ''}"></div><div class="field"><label for="opening-end">End (seconds)</label><input id="opening-end" name="opening-end" type="number" min="0" step="0.1" placeholder="Automatic: 65 %" value="${a.opening?.videoWindow?.endSeconds ?? ''}"></div></div><p>Leave both fields empty for 35–65% of the video. The video clue only plays inside this window. Audio remains complete.</p></div><p class="subtle wide">Hint videos should not reveal the anime title. Use media you have permission to use. Each upload is limited to 25 MB and stays on this device. </p><div class="wide"><button class="btn" type="submit">Save media & start new games</button></div></div></form></section>`;
  }
  async function fileData(file) {
    if (file.size > 25 * 1024 * 1024) throw new Error('Each file must be 25 MB or smaller.');
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => reject(new Error('Could not read the file.'));
      r.readAsDataURL(file);
    });
  }
  async function saveEditor(form) {
    const data = new FormData(form),
      newPack = structuredClone(page.pack),
      a = newPack.anime.find((a) => a.id === editing);
    const shots = String(data.get('screenshots'))
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (shots.length > 3) throw new Error('Use up to three screenshots.');
    if (shots.length) a.screenshots = shots;
    const uploads = data.getAll('screenshot-files').filter((f) => f.size);
    if (uploads.length > 3) throw new Error('Upload up to three screenshots.');
    if (uploads.length) a.screenshots = await Promise.all(uploads.map(fileData));
    const character = data.get('character-file');
    if (character?.size) {
      a.characterImage = await fileData(character);
      if (a.characters?.length) a.characters[0].image = a.characterImage;
    } else if (data.get('characterImage').trim()) a.characterImage = data.get('characterImage').trim();
    for (const type of ['opening', 'ending']) {
      let changed = false;
      const media = {...a[type]};
      for (const kind of ['audio', 'video']) {
        const file = data.get(`${type}-${kind}-file`),
          url = data.get(`${type}-${kind}`).trim();
        if (file?.size) {
          media[kind] = await fileData(file);
          changed = true;
        } else if (url) {
          media[kind] = url;
          changed = true;
        }
      }
      if (changed) {
        media.demo = false;
        media.difficulty ??= a.difficulty?.anidle || t('difficulty.medium');
        delete media.notes;
        a[type] = media;
      }
    }
    const startText = data.get('opening-start')?.trim() || '',
      endText = data.get('opening-end')?.trim() || '';
    if (a.opening) {
      if (startText || endText) {
        const start = Number(startText),
          end = Number(endText);
        if (!startText || !endText || !Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start)
          throw new Error('Enter a valid start and end in seconds.');
        if (a.opening.videoDuration && start >= a.opening.videoDuration)
          throw new Error('The time window starts after the video ends.');
        a.opening.videoWindow = {startSeconds: start, endSeconds: end};
      } else a.opening.videoWindow = {startFraction: 0.35, endFraction: 0.65};
    }
    newPack.key = uid();
    newPack.name = packKey() === page.starter.key ? 'My anime media pack' : page.pack.name;
    newPack.demo = newPack.anime.some((a) => a.opening?.demo || a.ending?.demo);
    validatePack(newPack);
    createSession('infinity', 1, 'validate', newPack.anime, newPack.key);
    await savePack(newPack);
    startPack(newPack);
    editing = a.id;
    render();
    document.querySelector('#media-editor')?.scrollIntoView();
    toast('Media saved. New game rounds are ready.');
  }
  async function action(action) {
    if (action.startsWith('edit:') && poolEditable()) {
      const entryId = action.slice(5);
      const {items} = await communityAPI('/api/admin/action', {action: 'read-media-blocks'});
      poolEdit = {entryId, items: Object.fromEntries((items || []).map((b) => [b.id, b]))};
      openDetail(entryId);
      render();
      return true;
    }
    if (action === 'pool-edit-done') {
      poolEdit = null;
      render();
      return true;
    }
    if (action.startsWith('pool-hide:') || action.startsWith('pool-restore:')) {
      const [kind, entryId, assetId] = action.split(':'),
        hide = kind === 'pool-hide';
      root.querySelectorAll(`[data-action="${CSS.escape(action)}"]`).forEach((b) => (b.disabled = true));
      try {
        await poolSetHidden(entryId, assetId, hide);
      } catch (error) {
        render();
        toast(
          (hide ? "Couldn't remove the picture: " : "Couldn't restore the picture: ") + (error?.message || 'try again'),
        );
        return true;
      }
      if (!hide) {
        toast('Picture restored for all players.');
        return true;
      }
      const scenes = page.starter.anime.find((x) => x.id === entryId)?.screenshots || [];
      toast(
        'Picture removed for all players.' +
          (scenes.length && new Set(scenes).size < 3 ? ' This anime now has fewer than 3 different scenes.' : ''),
        () =>
          poolSetHidden(entryId, assetId, false)
            .then(() => toast('Picture restored.'))
            .catch(() => toast('Undo failed. Restore it in Admin → Moderation.')),
      );
      return true;
    }
    if (action.startsWith('edit:')) {
      editing = action.slice(5);
      openDetail(null);
      render();
      document.querySelector('#media-editor')?.scrollIntoView({behavior: 'smooth'});
      return true;
    }
    if (action === 'close-editor') {
      editing = null;
      render();
      return true;
    }
    if (action.startsWith('preview:')) {
      const [, id, type] = action.split(':'),
        a = anime(id),
        m = a[type];
      if (!m) {
        toast('No clip is available for this anime.');
        return true;
      }
      if (m.demo) {
        toast('Practice melodies are no longer supported.');
        return true;
      }
      dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${titleMarkup(a)} · ${type}</h2>${button('close-dialog', '×', '', 'aria-label="Close dialog"')}</div>${m.video ? `<video controls class="music-video" src="${esc(m.video)}"></video>` : `<audio controls src="${esc(m.audio)}" style="width:100%"></audio>`}`;
      applyVolume(dialog);
      dialog.showModal();
      return true;
    }
  }
  return {
    action,
    usePool,
    submit: saveEditor,
    libraryDetail: (a) => (poolEdit?.entryId === a.id && poolEditable() ? poolEditView(a) : ''),
    libraryFooter: () => (editing ? editorView(anime(editing)) : ''),
    onLibraryClose() {
      poolEdit = null;
    },
    onPackChange() {
      editing = null;
    },
  };
}
