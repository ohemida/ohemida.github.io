import * as loop from '../../assets/loop.js';
// Small Supabase Auth + Edge Function client for the static GitHub Pages build.
// This module does not read browser storage until start() is called after consent.
// Sign-in: one shared sign-in for every Loop on this site (sign in once, play everywhere). Each Loop can still
// sign out on its own ('out') or use another account of its own ('own') without touching the other Loops.
const {LOOP, NAME} = loop;
const timedFetch = (url,options) => fetch(url,{...options,signal:AbortSignal.timeout(20000)});
// Only the tokens are kept in the browser, never the account's details.
export const localTokens = ({access_token, refresh_token, expires_at}) => ({access_token, refresh_token, expires_at});
/** A Loop whose server answers in several languages exports `apiLanguage`; English needs no word about it. */
const inLanguage = (payload) => {
  const lang = loop.apiLanguage?.() || 'en';
  return lang === 'en' ? payload : {...payload, lang};
};
const OWN_KEY = `${LOOP}-cloud-auth-v1`;
const SHARED_KEY = 'loops-cloud-auth-v1';
const MODE_KEY = `${LOOP}-cloud-auth-mode`;
const readTokens = (k) => {
  try {
    const v = JSON.parse(localStorage.getItem(k) || 'null');
    return v?.refresh_token ? v : null;
  } catch {
    return null;
  }
};
// The account id inside the access token (to tell accounts apart without storing more).
const userOf = (t) => {
  try {
    return JSON.parse(atob(t.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub || null;
  } catch {
    return null;
  }
};
function signInMode() {
  let m = localStorage.getItem(MODE_KEY);
  if (['shared', 'own', 'out'].includes(m)) return m;
  // First start with shared sign-in: this Loop's sign-in becomes the shared one, or stays its own if another
  // account already holds the shared sign-in.
  const own = readTokens(OWN_KEY),
    shared = readTokens(SHARED_KEY);
  if (own && shared && userOf(own) !== userOf(shared)) m = 'own';
  else {
    if (own && !shared) localStorage.setItem(SHARED_KEY, JSON.stringify(own));
    if (own) localStorage.removeItem(OWN_KEY);
    m = 'shared';
  }
  localStorage.setItem(MODE_KEY, m);
  return m;
}
const storageKey = () => (signInMode() === 'own' ? OWN_KEY : SHARED_KEY);
const PKCE_KEY = `${LOOP}-cloud-pkce-v1`;
const RECOVERY_KEY = `${LOOP}-cloud-recovery-v1`;
const policyVersion = '2026-12-16.1';
// Only load the challenge when a player submits a protected Auth request.
let turnstileScript;
function verifyPlayer() {
  const de = document.documentElement.lang === 'de';
  const failure = de ? 'Sicherheitsprüfung fehlgeschlagen. Bitte erneut versuchen.' : 'Security check failed. Please try again.';
  return new Promise((resolve, reject) => {
    const dialog = document.createElement('dialog'), target = document.createElement('div'), cancel = document.createElement('button');
    dialog.style.cssText = 'width:fit-content;max-width:96vw;padding:12px;text-align:center';
    dialog.textContent = de ? 'Sicherheitsprüfung' : 'Security check';
    dialog.setAttribute('aria-label', dialog.textContent);
    cancel.type = 'button';
    cancel.textContent = de ? 'Abbrechen' : 'Cancel';
    dialog.append(target, cancel);
    document.body.append(dialog);
    let id, done = false;
    const finish = (token, message = failure) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (id != null) window.turnstile.remove(id);
      dialog.close();
      dialog.remove();
      if (token) resolve(token);
      else reject(new Error(message));
    };
    const timer = setTimeout(() => { if (!window.turnstile) turnstileScript = null; finish(); }, 120000);
    cancel.onclick = dialog.oncancel = () => finish(null, de ? 'Abgebrochen.' : 'Cancelled.');
    dialog.showModal();
    turnstileScript ??= new Promise((ready, fail) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.onload = ready;
      script.onerror = fail;
      document.head.append(script);
    });
    turnstileScript.then(() => {
      if (done) return;
      id = window.turnstile.render(target, {
        sitekey: '0x4AAAAAAHNoc_hBuq4TLvXc',
        size: innerWidth < 360 ? 'compact' : 'normal',
        callback: finish,
        'error-callback': () => { finish(); return true; },
        'expired-callback': () => finish(),
      });
    }).catch(() => { turnstileScript = null; finish(); });
  });
}
export function createCloudRuntime(config) {
  const base = String(config.supabaseUrl || '').replace(/\/$/, '');
  const key = String(config.publishableKey || '');
  const endpoint = String(config.functionUrl || `${base}/functions/v1/${LOOP}`);
  let auth = null,
    refreshing = null;
  const parse = async (r) => {
    const data = await r.json().catch(() => null);
    if (r.ok && data == null && r.status !== 204) throw new Error('Incomplete sign-in response. Try again.');
    if (!r.ok) {
      const error = new Error(
        data?.error_description || data?.msg || data?.error || data?.message || 'Supabase request failed.',
      );
      error.status = r.status;
      throw error;
    }
    return data;
  };
  // A tab displaying the old account must reload before it can submit another move.
  let switched = false, failures = 0, retryAt = 0;
  const save = () => {
    if (signInMode() === 'out') return;
    if (auth?.refresh_token) localStorage.setItem(storageKey(), JSON.stringify(localTokens(auth)));
    else localStorage.removeItem(storageKey());
  };
  // A fresh sign-in: shared when nobody else holds the shared sign-in (or it is the same account), else this Loop's own.
  const adopt = () => {
    switched = false;
    const shared = readTokens(SHARED_KEY);
    const mode = !shared || userOf(shared) === userOf(auth) ? 'shared' : 'own';
    localStorage.setItem(MODE_KEY, mode);
    if (mode === 'shared') localStorage.removeItem(OWN_KEY);
    save();
  };
  // Signing out signs out this Loop only; the shared sign-in stays for the other Loops.
  const signOutHere = async (revoke) => {
    const mode = signInMode();
    try {
      if (revoke && mode === 'own' && auth?.access_token)
        await timedFetch(base + '/auth/v1/logout?scope=local', {
          method: 'POST',
          headers: {apikey: key, Authorization: 'Bearer ' + auth.access_token},
        });
    } finally {
      if (mode === 'own') localStorage.removeItem(OWN_KEY);
      localStorage.setItem(MODE_KEY, 'out');
      auth = null;
    }
  };
  const authRequest = async (path, payload) => {
    if (typeof document !== 'undefined' && /^(signup[?]|recover[?]|token[?]grant_type=password$)/.test(path)) {
      payload = {...payload, gotrue_meta_security: {captcha_token: await verifyPlayer()}};
    }
    let response;
    try {
      response = await timedFetch(base + '/auth/v1/' + path, {
        method: 'POST',
        headers: {apikey: key, 'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      });
    } catch {
      throw new Error('Could not reach Supabase sign-in. Check your internet connection and try again.');
    }
    return parse(response);
  };
  const googleKey = LOOP + '-google-pkce';
  const linkKey = googleKey + '-link';
  let linkFailed = false;
  async function identityRequest(actor, path = 'user', method = 'GET') {
    syncFromStorage();
    if (auth?.expires_at < Date.now()/1000 + 60) await refresh();
    if (!actor || userOf(auth) !== actor) throw new Error('Account changed. Reload the page.');
    const result = await parse(await timedFetch(base + '/auth/v1/' + path, {
      method, headers:{apikey:key,Authorization:'Bearer ' + auth.access_token},
    }));
    syncFromStorage();
    if (userOf(auth) !== actor) throw new Error('Account changed. Reload the page.');
    return result;
  }
  async function connectGoogle(actor) {
    const verifier = base64url(crypto.getRandomValues(new Uint8Array(48)));
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    const query = new URLSearchParams({provider:'google',redirect_to:'https://dailyloops.net/'+NAME+'/?flow=link',
      skip_http_redirect:'true',prompt:'select_account',code_challenge:base64url(new Uint8Array(digest)),code_challenge_method:'s256'});
    const {url} = await identityRequest(actor,'user/identities/authorize?'+query);
    if (new URL(url).origin !== 'https://accounts.google.com') throw new Error('Account changed. Reload the page.');
    sessionStorage.setItem(linkKey,JSON.stringify({actor,verifier}));
    location.assign(url);
  }
  async function finishLink(code) {
    const pending = sessionStorage.getItem(linkKey);
    sessionStorage.removeItem(linkKey);
    history.replaceState(history.state,'',location.pathname+'#account');
    linkFailed = true;
    if (!pending) return;
    const {actor,verifier} = JSON.parse(pending);
    if (!actor || actor !== userOf(auth)) return;
    try {
      if (code) {
        const session = await authRequest('token?grant_type=pkce',{auth_code:code,code_verifier:verifier});
        syncFromStorage();
        if (actor !== session.user?.id || actor !== userOf(auth)) return;
        auth = session;
        auth.expires_at = Date.now()/1000 + (auth.expires_in || 3600);
        save();
      }
      linkFailed = !(await googleStatus(actor)).google;
    } catch { /* Settings reads the current identities again. */ }
  }
  async function googleStatus(actor) {
    const user = await identityRequest(actor);
    const google = user.identities?.find(i => i.provider === 'google');
    const email = user.email_confirmed_at && user.identities?.some(i => i.provider === 'email') ? user.email : null;
    return {google:google?.identity_id,address:google?.identity_data?.email,email,linkFailed};
  }
  async function disconnectGoogle(actor,id,password) {
    const current = await googleStatus(actor);
    if (!current.email || !id || current.google !== id) throw new Error('Account changed. Reload the page.');
    // Confirm a working fallback before removing the Google identity.
    const proof = await authRequest('token?grant_type=password',{email:current.email,password});
    try {
      if (!proof.access_token || proof.user?.id !== actor) throw new Error('Could not confirm your account.');
      await identityRequest(actor,'user/identities/'+encodeURIComponent(id),'DELETE');
      linkFailed = false;
    } finally {
      if (proof.access_token) await timedFetch(base+'/auth/v1/logout?scope=local',{
        method:'POST',headers:{apikey:key,Authorization:'Bearer '+proof.access_token},
      }).catch(()=>{});
    }
  }

  async function beginGoogle() {
    const verifier = base64url(crypto.getRandomValues(new Uint8Array(48)));
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    const query = new URLSearchParams({
      provider: 'google', redirect_to: 'https://dailyloops.net/' + NAME + '/?flow=google',
      code_challenge: base64url(new Uint8Array(digest)), code_challenge_method: 's256',
    });
    sessionStorage.setItem(googleKey, verifier);
    location.assign(base + '/auth/v1/authorize?' + query);
  }
  function googleButton(container) {
    const form = container.querySelector('form');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn full google-signin';
    const lang = document.documentElement.lang.split('-')[0];
    button.textContent = ({de:'Weiter mit Google', es:'Continuar con Google', fr:'Continuer avec Google',
      pt:'Continuar com Google', ja:'Google で続行'})[lang] || 'Continue with Google';
    button.onclick = async () => {
      button.disabled = true;
      try { await beginGoogle(); }
      catch {
        button.disabled = false;
        const error = form.querySelector('.account-error') || document.createElement('p');
        if (!error.isConnected) button.after(error);
        error.hidden = false;
        error.textContent = lang === 'de' ? 'Bitte erlaube die Speicherung im Browser und versuche es erneut.' : 'Allow browser storage and try again.';
      }
    };
    form.before(button);
  }
  // Ask for a public alias explicitly. Google names and email addresses stay out of the leaderboard.
  function googleDetails(message) {
    const de = document.documentElement.lang === 'de';
    const dialog = document.createElement('dialog');
    dialog.className = 'google-setup';
    dialog.setAttribute('aria-labelledby', 'google-title');
    dialog.innerHTML = `<h2 id="google-title">${de ? 'Konto einrichten' : 'Finish account setup'}</h2>
      <form class="account-form">
      <div class="google-name"><label for="google-alias">${de ? 'Öffentlicher Benutzername' : 'Public username'}</label>
      <input id="google-alias" aria-describedby="google-hint" name="username" minlength="3" maxlength="24" pattern="[A-Za-z0-9_\\-]{3,24}" required autocomplete="username">
      <small id="google-hint">${de ? '3–24 Zeichen' : '3–24 characters'} · A–Z, a–z, 0–9, _, -</small></div>
      <label class="google-consent"><input type="checkbox" required><span>${de ? 'Ich bin mindestens 18 Jahre alt.' : 'I am 18 or older.'}</span></label>
      <label class="google-consent"><input type="checkbox" required><span>${de ? 'Ich habe die' : 'I have read the'}
      <a target="_blank" rel="noopener" href="/${NAME}/#privacy">${de ? 'Datenschutzerklärung' : 'privacy notice'}</a>${de ? ' gelesen.' : '.'}${['aniloop','gameloop','toonloop'].includes(LOOP) ? ` ${de ? 'Ich akzeptiere die' : 'I accept the'} <a target="_blank" rel="noopener" href="/${NAME}/#terms">${de ? 'Nutzungsbedingungen' : 'terms'}</a>.` : ''}</span></label>
      <p class="account-error" role="alert"></p>
      <button class="btn full" type="submit">${de ? 'Weiter' : 'Continue'}</button>
      <button class="btn ghost" type="button">${de ? 'Abbrechen' : 'Cancel'}</button></form>`;
    dialog.querySelector('p').textContent = message;
    document.body.append(dialog);
    return new Promise((resolve) => {
      const form = dialog.querySelector('form');
      form.onsubmit = event => {
        event.preventDefault();
        dialog.close(form.elements.username.value);
      };
      form.querySelector('[type=button]').onclick = () => dialog.close();
      dialog.onclose = () => { dialog.remove(); resolve(dialog.returnValue); };
      dialog.showModal();
    });
  }
  async function finishGoogle(code) {
    const verifier = sessionStorage.getItem(googleKey);
    sessionStorage.removeItem(googleKey);
    history.replaceState(history.state, '', location.pathname);
    if (!code) return;
    if (!verifier) throw new Error('Please start Google sign-in again in this tab.');
    const next = await authRequest('token?grant_type=pkce', {auth_code: code, code_verifier: verifier});
    const headers = {apikey: key, Authorization: 'Bearer ' + next.access_token, 'Content-Type': 'application/json'};
    const meta = next.user?.user_metadata || {};
    let setup = !meta.username || !meta.adultConfirmed || !meta.noticeVersion;
    // Legacy profiles can predate the signup metadata. Look up the authenticated
    // player without creating a profile or overwriting their existing alias.
    const account = activateProfile => timedFetch(endpoint, {method:'POST', headers,
      body:JSON.stringify({path:'/api/account', method:'GET', payload:{activateProfile}})});
    const existing = setup && (await parse(await account(false))).user;
    let message = '';
    while (!existing) {
      if (setup) {
        const username = await googleDetails(message);
        if (!username) return;
        const data = {username, adultConfirmed:true, privacyAcknowledged:true, noticeVersion:policyVersion};
        await parse(await timedFetch(base + '/auth/v1/user', {method:'PUT', headers, body:JSON.stringify({data})}));
      }
      const response = await account(true);
      if (response.status !== 409) {
        const result = await parse(response);
        if (!result.setup?.nameTaken) break;
      }
      setup = true;
      message = document.documentElement.lang === 'de' ? 'Dieser Name ist vergeben.' : 'That name is taken. Please choose another.';
    }
    next.expires_at = Date.now() / 1000 + (next.expires_in || 3600);
    auth = next;
    adopt();
  }
  async function start(code = '') {
    switched = false;
    let recovery = false;
    try {
      auth = null;
      const value = signInMode() === 'out' ? null : readTokens(storageKey());
      if (value?.refresh_token) {
        auth = localTokens(value);
        if (value.user) save();
      }
    } catch {
      auth = null;
    }
    const flow = new URLSearchParams(globalThis.location?.search).get('flow');
    if (flow === 'link') await finishLink(code);
    else if (flow === 'google') {
      await finishGoogle(code);
    } else if (code) {
      const signup = localStorage.getItem(PKCE_KEY);
      const reset = new URLSearchParams(globalThis.location?.search).get('flow') === 'recovery';
      const recoveryVerifier = reset || !signup ? localStorage.getItem(RECOVERY_KEY) : null;
      const verifier = reset ? recoveryVerifier : signup || recoveryVerifier;
      if (verifier) {
        try {
          auth = await authRequest('token?grant_type=pkce', {auth_code: code, code_verifier: verifier});
          auth.expires_at = Date.now() / 1000 + (auth.expires_in || 3600);
          adopt();
          recovery = !!recoveryVerifier;
          if (!recovery) await invoke('/api/account', {activateProfile: true}, 'GET');
        } finally {
          const key = recoveryVerifier ? RECOVERY_KEY : PKCE_KEY;
          if (localStorage.getItem(key) === verifier) localStorage.removeItem(key);
        }
      } else throw new Error('Open the reset link in the same browser where you requested it, or request a new link.');
    }
    if (auth?.expires_at && auth.expires_at < Date.now() / 1000 + 60) await refresh();
    return {recovery};
  }
  async function requestPasswordReset(email) {
    const verifier = base64url(crypto.getRandomValues(new Uint8Array(48))),
      digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    localStorage.setItem(RECOVERY_KEY, verifier);
    const redirect = location.origin + location.pathname + '?flow=recovery';
    try {
      await authRequest('recover?' + new URLSearchParams({redirect_to: redirect}), {
        email,
        code_challenge: base64url(new Uint8Array(digest)),
        code_challenge_method: 's256',
      });
    } catch (error) {
      localStorage.removeItem(RECOVERY_KEY);
      throw error;
    }
  }
  async function updatePassword(password) {
    if (!auth?.access_token) throw new Error('Your reset session has expired. Request another reset link.');
    let response;
    try {
      response = await timedFetch(base + '/auth/v1/user', {
        method: 'PUT',
        headers: {apikey: key, Authorization: 'Bearer ' + auth.access_token, 'Content-Type': 'application/json'},
        body: JSON.stringify({password}),
      });
    } catch {
      throw new Error('Could not reach Supabase. Please try again.');
    }
    await parse(response);
  }
  async function refresh() {
    if (refreshing) return refreshing;
    if (!auth?.refresh_token) return null;
    refreshing = (async () => {
      const before = auth;
      const keyBefore = storageKey();
      const unchanged = () => signInMode() !== 'out' && storageKey() === keyBefore &&
        readTokens(keyBefore)?.refresh_token === before.refresh_token;
      try {
        const next = await authRequest('token?grant_type=refresh_token', {refresh_token: before.refresh_token});
        if (!unchanged()) { syncFromStorage(); return auth; }
        next.expires_at = Date.now() / 1000 + (next.expires_in || 3600);
        auth = next;
        save();
        return auth;
      } catch (error) {
        if (!unchanged()) { syncFromStorage(); return auth; }
        if (error.status === 400 || error.status === 401) {
          auth = null;
          save();
        }
        return null;
      } finally {
        refreshing = null;
      }
    })();
    return refreshing;
  }
  function syncFromStorage() {
    try {
      if (signInMode() === 'out') {
        auth = null;
        return;
      }
      const stored = readTokens(storageKey());
      auth = stored ? localTokens(stored) : null;
    } catch { auth = null; }
  }
  async function invoke(path, payload, method) {
    const original = auth;
    const read = (method || (payload === undefined ? 'GET' : 'POST')) === 'GET';
    syncFromStorage();
    if ((userOf(original) || original?.access_token) !== (userOf(auth) || auth?.access_token)) switched = true;
    if (switched && !read) throw new Error('Account changed. Reload the page.');
    const identity = userOf(auth) || auth?.access_token;
    if (auth?.expires_at && auth.expires_at < Date.now() / 1000 + 30) await refresh();
    const verify = () => {
      syncFromStorage();
      if (identity !== (userOf(auth) || auth?.access_token)) {
        switched = true;
        throw new Error('Account changed. Reload the page.');
      }
    };
    const started = Date.now();
    const background = read && ['/api/duel','/api/rooms/current','/api/rooms/view','/api/streaks'].includes(path.split('?')[0]);
    const backoff = () => { retryAt = Date.now() + Math.min(30000, 1000 * 2 ** Math.min(++failures, 5)) * (0.75 + Math.random()/2); };
    if (background && started < retryAt) throw new Error('Cloud service temporarily unavailable.');
    const report = kind => {
      if (path !== '/api/client-error' && typeof window !== 'undefined' && window.dispatchEvent && typeof CustomEvent !== 'undefined')
        window.dispatchEvent(new CustomEvent('loop-network',{detail:kind}));
    };
    const answer = !read && (path === '/api/daily/action' || path === '/api/play' && payload?.action || payload?.action === 'answer');
    const send = () => {
      verify();
      return timedFetch(endpoint, {
        method: 'POST',
        headers: {
          apikey: key,
          Authorization: 'Bearer ' + (auth?.access_token || key),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({path, method: method || (payload === undefined ? 'GET' : 'POST'), payload: inLanguage(payload)}),
      });
    };
    let response;
    try {
      try { response = await send(); }
      catch (error) {
        // Never replay an answer, purchase, or other write.
        if (!read || globalThis.navigator?.onLine === false) throw error;
        await new Promise(resolve => setTimeout(resolve,400 + Math.random()*800));
        response = await send();
      }
      if (response.status === 401 && auth?.refresh_token) {
        if (await refresh()) response = await send();
      }
    } catch {
      if (background) backoff();
      report(answer ? 'answer' : 'network');
      throw new Error(`${NAME}’s cloud service is unavailable. Please try again later.`);
    }
    const data = await response.json().catch(() => null);
    verify();
    if (response.ok && data == null) {
      if (background) backoff();
      report(answer ? 'answer' : 'network');
      throw new Error('Incomplete response. Reload to check your progress.');
    }
    if (background) {
      if (response.status === 429 || response.status >= 500) backoff();
      else if (response.ok) { failures = 0; retryAt = 0; }
    }
    if (response.status === 503 && data?.maintenance && typeof document !== 'undefined') {
      const msg = data.error || 'Maintenance';
      if (!document.getElementById('loop-maintenance')) {
        const panel = document.createElement('dialog');
        panel.id = 'loop-maintenance';
        panel.textContent = msg + ' ';
        const home = document.createElement('a');
        home.href = '/'; home.textContent = 'DailyLoops';
        panel.append(home); document.body.append(panel); panel.showModal();
      }
    }
    if (response.status === 409) report('conflict');
    if (response.status >= 500 || response.status === 429) report(answer ? 'answer' : 'network');
    else if (Date.now() - started > 4000) report('slow');
    if (response.ok && (path === '/api/daily/action' || (path === '/api/play' && payload?.mode === 'daily' && payload.action))) {
      try { localStorage.setItem('loops:progress',LOOP + ':' + Date.now()); } catch {}
    }
    if (response.status === 404 && data?.code === 'NOT_FOUND')
      throw new Error(`${NAME}’s cloud service has not been deployed yet. Please try again later.`);
    if (!response.ok) throw new Error(data?.error || `${NAME} cloud request failed.`);
    return data;
  }
  async function api(path, payload) {
    const clean = path.split('?')[0],
      query = path.includes('?') ? new URLSearchParams(path.split('?')[1]) : new URLSearchParams();
    if (clean === '/api/login') {
      auth = await authRequest('token?grant_type=password', {email: payload.email, password: payload.password});
      auth.expires_at = Date.now() / 1000 + (auth.expires_in || 3600);
      adopt();
      const result = await invoke('/api/account', {activateProfile: true}, 'GET');
      return {...result, requiresConfirmation: false};
    }
    if (clean === '/api/register') {
      const verifier = base64url(crypto.getRandomValues(new Uint8Array(48))),
        digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)),
        challenge = base64url(new Uint8Array(digest));
      const {email, password, username, adultConfirmed, privacyAcknowledged, noticeVersion} = payload;
      if (!/^[A-Za-z0-9_-]{3,24}$/.test(username?.trim())) throw new Error('Username must contain 3–24 letters, digits, underscores or hyphens.');
      if (adultConfirmed !== true || privacyAcknowledged !== true) throw new Error('Confirm that you are 18 or older and acknowledge the current privacy notice.');
      localStorage.setItem(PKCE_KEY, verifier);
      // Straight to Supabase: its sign-up limit counts addresses, and through our server all players would share one.
      const result = await authRequest('signup?' + new URLSearchParams({redirect_to: `https://dailyloops.net/${NAME}/`}), {
        email: email?.trim(), password, code_challenge: challenge, code_challenge_method: 's256',
        data: {username: username.trim(), adultConfirmed, privacyAcknowledged, noticeVersion},
      });
      if (result.access_token) {
        auth = result;
        auth.expires_at = Date.now() / 1000 + (auth.expires_in || 3600);
        adopt();
        localStorage.removeItem(PKCE_KEY);
        const account = await invoke('/api/account', {activateProfile: true}, 'GET');
        return {...account, requiresConfirmation: false};
      }
      return {user: null, requiresConfirmation: true};
    }
    if (clean === '/api/logout') {
      await signOutHere(true);
      return {ok: true};
    }
    if (clean === '/api/account/delete') {
      // Reauthenticate so the deletion RPC sees a recent password method in JWT AMR.
      const {user} = await invoke('/api/account');
      if (!user?.id || !user.email) throw new Error('Sign in again before deleting your profile.');
      const proof = await authRequest('token?grant_type=password', {email: user.email, password: payload.password});
      if (!proof?.access_token || proof.user?.id !== user.id) throw new Error('Could not confirm your account.');
      // Use only the freshly verified session for this request, even if another tab signs in.
      const result = await parse(await timedFetch(endpoint, {
        method: 'POST',
        headers: {apikey: key, Authorization: 'Bearer ' + proof.access_token, 'Content-Type': 'application/json'},
        body: JSON.stringify({path: clean, method: 'POST', payload: {}}),
      }));
      if (result?.ok !== true) throw new Error('Profile deletion was not confirmed.');
      await signOutHere(false);
      return result;
    }
    // Nobody is signed in, so there is nothing to ask the server.
    if (clean === '/api/account' && payload === undefined) {
      syncFromStorage();
      if (!auth) return {user: null};
    }
    const merged = payload === undefined ? Object.fromEntries(query) : {...payload, ...Object.fromEntries(query)};
    return invoke(
      path.includes('?') ? `${clean}?${query}` : clean,
      merged,
      payload === undefined ? 'GET' : 'POST',
    );
  }
  return {
    start,
    googleButton, googleStatus, connectGoogle, disconnectGoogle, actor: () => userOf(auth),
    api,
    invoke,
    requestPasswordReset,
    updatePassword,
    get accessToken() {
      return auth?.access_token || '';
    },
    get signedIn() {
      return !!auth?.access_token;
    },
    get policyVersion() {
      return policyVersion;
    },
  };
}
function base64url(bytes) {
  let text = '';
  for (const b of bytes) text += String.fromCharCode(b);
  return btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
