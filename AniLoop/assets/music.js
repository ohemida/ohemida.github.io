// Openings and endings: the audio player, the blurred video clue and one remembered volume. Only AniLoop has them.
import {t} from './i18n.js';
import {videoBounds} from '../core.js';
import {createPipeline} from '../shared/assets/blur-media.js';

/** Mirrors a (visually hidden) video element into a blurred canvas. Returns a stop function. */
function blurVideo(video, canvas) {
  const draw = createPipeline(canvas);
  let stopped = false,
    handle = 0;
  const paint = () => {
    if (video.readyState >= 2 && video.videoWidth) draw(video, video.videoWidth, video.videoHeight);
  };
  const useFrameCallback = typeof video.requestVideoFrameCallback === 'function';
  const loop = () => {
    if (stopped) return;
    if (!canvas.isConnected) {
      stop();
      return;
    }
    paint();
    handle = useFrameCallback ? video.requestVideoFrameCallback(loop) : requestAnimationFrame(loop);
  };
  const onStatic = () => paint();
  video.addEventListener('loadeddata', onStatic);
  video.addEventListener('seeked', onStatic);
  function stop() {
    stopped = true;
    if (useFrameCallback) video.cancelVideoFrameCallback?.(handle);
    else cancelAnimationFrame(handle);
    video.removeEventListener('loadeddata', onStatic);
    video.removeEventListener('seeked', onStatic);
  }
  loop();
  return stop;
}

const RETRY_AFTER = 4000;
export function createMusic(page) {
  const {root, button, esc, field, fillRange, fmt, hintLabel, hintResource, openReward, persist, render} = page;
  const anime = (id) => page.anime(id),
    session = () => page.session();
  /** Shows the video of a clue blurred on a canvas. */
  function prepareHint(job, element, canvas) {
    // AnimeThemes refuses videos while it is busy, so each failure waits a little before the next try.
    let tried = 0;
    const player = element.closest('.media-player'), viewport = element.closest('.video-viewport');
    element.dataset.client = 'true';
    element.dataset.offset = '0';
    element.classList.add('hint-source');
    element.before(canvas);
    viewport?.classList.add('media-loading');
    element.addEventListener('loadeddata', () => {
      viewport?.classList.remove('media-loading');
      player?.querySelector('.hint-processing')?.remove();
    });
    element.addEventListener('error', () => {
      if (++tried >= 3) {
        viewport?.classList.remove('media-loading');
        return page.hintError(element, t('ui.video.hint', {message: t('ui.this.clip.could.not.be.loaded')}));
      }
      const note = player?.querySelector('.hint-processing');
      if (note) note.textContent = t('game.track.busy');
      setTimeout(() => {
        if (!element.isConnected) return;
        delete element.dataset.positioned;
        element.src = job.source;
      }, RETRY_AFTER * tried);
    });
    element.preload = 'auto';
    element.src = job.source;
    blurVideo(element, canvas);
    prepareVideo();
  }
  /** The video clue failed: say in its place that the audio still plays. */
  function onHintError(element, layout) {
    element.closest('.media-player')?.querySelector('.hint-processing')?.remove();
    const windowNote = layout.querySelector('.video-window-note');
    if (windowNote) windowNote.textContent = t('ui.video.hint.unavailable.full.audio.is');
  }
  function prepareVideo() {
    const video = root.querySelector('.quiz-video');
    if (!video) return;
    const kind = page.selected,
      g = session().games[kind],
      media = anime(g.questions[g.index])[kind],
      locked = kind === 'opening';
    const seek = root.querySelector('#video-seek'),
      volume = root.querySelector('#video-volume'),
      time = root.querySelector('#video-time'),
      play = root.querySelector('button[data-action="media-toggle"]');
    let bounds = {start: 0, end: 0},
      correcting = false;
    const clock = (v) => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}`;
    const constrain = () => {
      if (correcting || !video.dataset.positioned || !locked) return;
      const position = video.currentTime;
      if (position < bounds.start - 0.015 || position >= bounds.end) {
        correcting = true;
        if (position >= bounds.end) video.pause();
        video.currentTime = position < bounds.start ? bounds.start : Math.max(bounds.start, bounds.end - 0.04);
        correcting = false;
      }
    };
    const update = () => {
      constrain();
      if (Number.isFinite(video.duration)) {
        seek.value = String(
          Math.max(0, Math.min(1000, ((video.currentTime - bounds.start) / (bounds.end - bounds.start)) * 1000)),
        );
        fillRange(seek);
        time.textContent =
          clock(video.currentTime + Number(video.dataset.offset || 0)) +
          ' / ' +
          clock(bounds.end + Number(video.dataset.offset || 0));
      }
      play.textContent = video.paused ? '▶' : 'Ⅱ';
      play.setAttribute('aria-label', video.paused ? t('ui.play.video') : t('ui.pause.video'));
    };
    video.volume = Number(volume.value);
    fillRange(volume);
    const ready = () => {
      if (!video.dataset.positioned && Number.isFinite(video.duration)) {
        try {
          bounds =
            video.dataset.client && locked
              ? videoBounds(video.duration, media.videoWindow || {})
              : {start: 0, end: video.duration};
        } catch {
          bounds = {start: 0, end: video.duration};
        }
        video.dataset.windowStart = bounds.start;
        video.dataset.windowEnd = bounds.end;
        video.currentTime = bounds.start;
        video.dataset.positioned = 'true';
        const note = root.querySelector('.video-window-note');
        if (note)
          note.textContent = t('ui.locked.video.window', {
            offset: clock(bounds.start + Number(video.dataset.offset || 0)),
            offset2: clock(bounds.end + Number(video.dataset.offset || 0)),
          });
        update();
      }
    };
    video.addEventListener('loadedmetadata', ready);
    video.addEventListener('timeupdate', update);
    video.addEventListener('seeking', constrain);
    video.addEventListener('play', () => {
      if (locked && video.currentTime >= bounds.end - 0.1) video.currentTime = bounds.start;
      update();
    });
    video.addEventListener('pause', update);
    if (video.requestVideoFrameCallback) {
      const frame = () => {
        constrain();
        if (video.isConnected) video.requestVideoFrameCallback(frame);
      };
      video.requestVideoFrameCallback(frame);
    }
    if (video.readyState >= 1) ready();
  }
  function mediaElement(m, videoUnlocked, mode = 'audio', cover = null) {
    if (!m) return `<p class="media-error">${t('game.track.none')}</p>`;
    if (mode === 'video' && videoUnlocked && m.video)
      return `<div class="video-hint-layout ${page.selected === 'ending' ? 'with-cover' : ''}">${page.selected === 'ending' && cover ? `<figure class="ending-cover"><img id="${hintResource(cover, 'cover')}" alt="${t('ui.blurred.cover.clue')}"><figcaption>${t('ui.cover.clue')}</figcaption></figure>` : ''}<div class="media-player"><div class="video-viewport" data-action="media-toggle" title="${t('ui.click.to.play.or.pause')}"><video class="quiz-video" preload="metadata" playsinline data-start="zero" id="${hintResource(m.video, page.selected, {clip: m.clip})}" aria-label="${t('ui.blurred.video.clue')}"></video></div><p class="hint-processing" role="status">${t('game.track.preparing')}</p><div class="video-controls">${button('media-toggle', '▶', 'media-play', 'aria-label="Play video"')}<input id="video-seek" type="range" min="0" max="1000" step="1" value="0" aria-label="${t('ui.video.position')}"><span id="video-time" class="media-time">0:00</span><label class="volume-label" for="video-volume" aria-label="${t('ui.video.volume')}">♪</label><input id="video-volume" type="range" min="0" max="1" step="0.01" value="${savedVolume()}" aria-label="${t('ui.video.volume')}">${button('media-fullscreen', '⛶', 'media-fullscreen', 'aria-label="Fullscreen video"')}</div>${page.selected === 'opening' ? '<p class="video-window-note" role="status">' + t('game.track.loading') + '</p>' : ''}</div></div>`;
    return `<div class="music-stage full-audio" id="music-stage"><audio controls preload="metadata" controlslist="nodownload" src="${esc(m.audio || m.video)}" aria-label="${t('ui.full.music.track')}"></audio></div>`;
  }
  function musicView(g) {
    const a = anime(g.questions[g.index]),
      submitted = g.scores.length > g.index,
      m = a[page.selected],
      hasHint = g.hints.length > 0,
      mode = g.musicMode || 'audio',
      protectedHintsAvailable = Boolean(m?.hasVideo || m?.video);
    if (page.hardcore())
      return `${mediaElement(m, false)}${!submitted ? `<form class="answer-form" data-form="anime"><div class="form-line">${field('answer', 'Which anime is this track from?')}<button class="btn" type="submit">${t('game.answer.check')}</button></div><div class="form-actions">${button('giveup', 'Give up', 'btn ghost small')}</div></form>` : ''}`;
    const controls = protectedHintsAvailable
      ? button(
          hasHint ? 'music-mode:video' : 'hint:1',
          hasHint
            ? hintLabel(t('game.music.video'), mode === 'video' ? t('game.showing') : t('game.watch'), 'used')
            : hintLabel(t('game.music.video'), submitted ? t('ui.not.used') : t('ui.costs', {count: fmt(2500)})),
          mode === 'video' ? 'unlocked' : '',
          submitted && !hasHint ? 'disabled' : '',
        )
      : '';
    return `${mediaElement(m, hasHint && protectedHintsAvailable, mode, a.cover)}${controls ? `<div class="hint-buttons music-mode-buttons">${button('music-mode:audio', hintLabel(t('game.music.audio'), mode === 'audio' ? t('ui.playing') : t('game.listen')), mode === 'audio' ? 'unlocked' : '')}${controls}</div>` : '<p class="subtle music-note">' + t('ui.audio.only.this.track.has.no') + '</p>'}${!submitted ? `<form class="answer-form" data-form="anime"><div class="form-line">${field('answer', 'Which anime is this track from?')}<button class="btn" type="submit">${t('game.answer.check')}</button></div><div class="form-actions"><span class="subtle">${openReward(page.selected, g)}</span>${button('giveup', 'Give up', 'btn ghost small')}</div></form>` : ''}`;
  }
  function stopMedia() {
    root.querySelectorAll('video,audio').forEach((m) => m.pause());
  }
  // Keep the fullscreen button's label in sync, however fullscreen was entered or left (button, Esc, F11).
  function syncFullscreenButton() {
    const on = !!(document.fullscreenElement || document.webkitFullscreenElement);
    for (const b of document.querySelectorAll('[data-action="media-fullscreen"]')) {
      b.setAttribute('aria-label', on ? t('ui.exit.fullscreen') : t('ui.fullscreen.video'));
      b.setAttribute('aria-pressed', String(on));
      b.title = on ? t('ui.exit.fullscreen') : t('ui.fullscreen');
    }
  }
  document.addEventListener('fullscreenchange', syncFullscreenButton);
  document.addEventListener('webkitfullscreenchange', syncFullscreenButton);
  // One remembered volume for opening/ending audio and video, kept in this browser.
  const VOLUME_KEY = 'aniloop-volume';
  function savedVolume() {
    try {
      const v = Number(localStorage.getItem(VOLUME_KEY));
      return localStorage.getItem(VOLUME_KEY) !== null && Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.7;
    } catch {
      return 0.7;
    }
  }
  function applyVolume(root = document) {
    const volume = savedVolume();
    for (const media of root.querySelectorAll('audio, video')) media.volume = volume;
  }
  // volumechange does not bubble, so listen in the capture phase for every player on the page.
  document.addEventListener(
    'volumechange',
    (e) => {
      if (!(e.target instanceof HTMLMediaElement)) return;
      try {
        localStorage.setItem(VOLUME_KEY, String(Math.round(e.target.volume * 100) / 100));
      } catch {
        /* storage blocked: volume just isn't remembered */
      }
    },
    true,
  );
  async function action(action) {
    if (action.startsWith('music-mode:')) {
      const g = session().games[page.selected],
        mode = action.split(':')[1];
      if (mode === 'video' && !g.hints.length) return true;
      const answer = root.querySelector('#answer')?.value || '';
      g.musicMode = mode;
      persist();
      render();
      const field = root.querySelector('#answer');
      if (field) field.value = answer;
      return true;
    }
    if (action === 'media-toggle') {
      // The video itself is clickable too; respect the play button's disabled state while the clue loads.
      if (root.querySelector('button[data-action="media-toggle"]')?.disabled) return true;
      const video = root.querySelector('.quiz-video');
      if (video) {
        if (video.paused) await video.play();
        else video.pause();
      }
      return true;
    }
    if (action === 'media-fullscreen') {
      // Toggle: the same button enters and leaves fullscreen.
      const current = document.fullscreenElement || document.webkitFullscreenElement;
      if (current) await (document.exitFullscreen?.() ?? document.webkitExitFullscreen?.());
      else {
        const player = root.querySelector('.media-player');
        await (player?.requestFullscreen?.() ?? player?.webkitRequestFullscreen?.());
      }
      return true;
    }
  }
  function onInput(input) {
    const video = root.querySelector('.quiz-video');
    if (!video) return;
    if (input.id === 'video-seek' && Number.isFinite(video.duration))
      video.currentTime =
        Number(video.dataset.windowStart || 0) +
        (Number(input.value) / 1000) *
          (Number(video.dataset.windowEnd || video.duration) - Number(video.dataset.windowStart || 0));
    if (input.id === 'video-volume') video.volume = Number(input.value);
  }
  /** A track that does not load says so and offers another try. */
  function onLoadError(m) {
    if (!m.matches('audio,video') || m.classList.contains('hint-source') || m.dataset.failed) return;
    m.dataset.failed = '1';
    const note = document.createElement('p');
    note.className = 'media-error';
    note.textContent = t('ui.this.clip.could.not.be.loaded');
    const retry = document.createElement('button');
    retry.className = 'btn ghost small';
    retry.textContent = t('retry');
    retry.addEventListener('click', () => {
      m.dataset.failed = '';
      note.remove();
      m.load();
    });
    note.append(' ', retry);
    m.after(note);
  }
  return {action, applyVolume, musicView, onHintError, onInput, onLoadError, prepareHint, stopMedia};
}
