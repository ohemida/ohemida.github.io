import {profilePreview} from './device-data.js';

export function createAccountCache(ACCOUNT_CACHE) {
  let accountCache = (() => {
      try {
        const v = JSON.parse(localStorage.getItem(ACCOUNT_CACHE) || 'null');
        if (v?.user && 'email' in v.user) {
          v.user = profilePreview(v.user);
          localStorage.setItem(ACCOUNT_CACHE, JSON.stringify(v));
        }
        return v?.user?.id ? v : null;
      } catch {
        return null;
      }
    })(),
    accountCacheText = '';
  function remember(currentUser, rewards) {
    try {
      if (!currentUser) {
        if (accountCache) {
          localStorage.removeItem(ACCOUNT_CACHE);
          accountCache = null;
          accountCacheText = '';
        }
        return;
      }
      const text = JSON.stringify({user: profilePreview(currentUser), rewards: rewards || accountCache?.rewards || null});
      if (text === accountCacheText || text.length > 60000) return;
      localStorage.setItem(ACCOUNT_CACHE, text);
      accountCacheText = text;
      accountCache = JSON.parse(text);
    } catch {}
  }
  return {remember, get user() { return accountCache?.user; }, get rewards() { return accountCache?.rewards; }};
}
