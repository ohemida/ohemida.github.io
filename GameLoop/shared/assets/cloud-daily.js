import {TITLE} from '../../assets/loop.js';
// Shared client for server-graded Daily, Infinity and category loop rounds.
import {CATEGORIES} from '../../core.js';
import {t, localize} from '../../assets/i18n.js';

function emptySession(mode) {
  return {
    version: 2,
    mode,
    number: '',
    seed: '',
    packKey: '',
    games: Object.fromEntries(
      CATEGORIES.map((c) => [
        c.id,
        {
          questions: [],
          index: 0,
          scores: [],
          answers: [],
          hints: [],
          guesses: [],
          attempt: 1,
          done: false,
          levels: [],
          frames: [],
          characterRefs: [],
        },
      ]),
    ),
  };
}

export function createCloudDaily(ctx, mode = 'daily') {
  let data = null,
    loading = null,
    error = '',
    busy = false;
  let endpoint = '/api/' + mode;
  const placeholder = emptySession(mode);
  // Keep purely visual choices (selected screenshot, audio/video tab) across server refreshes.
  function merge(next) {
    if (data?.session && next?.session && data.session.seed === next.session.seed)
      for (const c of CATEGORIES) {
        const before = data.session.games[c.id],
          after = next.session.games[c.id];
        if (before && after && before.index === after.index) {
          after.activeFrame = before.activeFrame;
          after.musicMode = before.musicMode;
        }
      }
    data = next;
    if (next?.streak) ctx.onStreak?.(next.streak);
  }
  function load() {
    if (!ctx.user()) {
      data = null;
      error = '';
      return Promise.resolve(null);
    }
    if (loading) return loading;
    const owner = ctx.user().id;
    loading = (async () => {
      try {
        const next = await ctx.api(endpoint);
        // A server still on an older library would send titles this page doesn't know; never render that.
        if (next?.session && ctx.playable && !ctx.playable(next.session))
          throw new Error(`The quiz is being updated to the new ${TITLE} library. Please try again in a few minutes.`);
        if (ctx.user()?.id === owner) {
          merge(next);
          error = '';
        }
      } catch (cause) {
        if (ctx.user()?.id === owner) {
          data = null;
          error = cause.message || t('ui.the.quiz.could.not.be.loaded');
        }
      } finally {
        loading = null;
      }
      return data;
    })();
    return loading;
  }
  async function act(category, action, extra = {}) {
    if (busy || !data?.session) return null;
    busy = true;
    try {
      const index = data.session.games[category]?.index;
      const owner = ctx.user()?.id;
      const next = await ctx.api(endpoint + '/action', {
        day: data.day,
        seed: data.session.seed,
        revision: data.revision,
        category,
        index,
        action,
        ...extra,
      });
      if (ctx.user()?.id !== owner) return null;
      merge(next);
      if (next.rewards) ctx.setRewards?.(next.rewards);
      if (next.finished) await ctx.refreshStreaks?.();
      if (next.earned) ctx.toast?.(t('ui.loop.shards.5', {earnedreason: localize(next.earnedReason || 'Daily complete!'), earned: next.earned}));
      ctx.onUnlock?.(next.unlocked);
      return ctx.active && !ctx.active() ? null : next;
    } catch (cause) {
      if (/another tab|new daily|already finished/i.test(cause.message || '')) await load();
      else if (globalThis.navigator?.onLine === false) error = cause.message;
      throw cause;
    } finally {
      busy = false;
    }
  }
  /** Switches between the real Daily ('daily') and an admin test Daily ('admin/test-daily'). */
  function setMode(next) {
    endpoint = '/api/' + next;
    data = null;
    error = '';
  }
  function clear() {
    data = null;
    error = '';
  }
  return {
    /** The whole last server answer (e.g. the bonus shards earned today). */
    get data() {
      return data;
    },
    get session() {
      return data?.session || null;
    },
    get placeholder() {
      return placeholder;
    },
    get day() {
      return data?.day || null;
    },
    get streak() {
      return data?.streak || null;
    },
    get test() {
      return !!data?.test;
    },
    get finished() {
      return !!data?.finished;
    },
    get error() {
      return error;
    },
    get loading() {
      return !!loading;
    },
    load,
    act,
    clear,
    setMode,
  };
}
