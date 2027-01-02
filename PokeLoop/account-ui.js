// Sign-in, setup and account page. The same Daily Loops account works in every Loop.
import {t, translateMessage} from './shared/assets/i18n.js';

const PAGES = ['account', 'themes', 'register', 'forgot', 'reset'];
const confirmation = () => `<label class="poke-consent"><input type="checkbox" name="confirm" required><span>${t('I am 18 or older and have read the <a href="#privacy" target="_blank" rel="noopener">privacy notice</a>.')}</span></label>`;

export function createAccount({reminders, cloud, root, esc, btn, notify, user, finish, profile, themes, route, goto, load, applied}) {
  let setup = null, recovering = false;
  const box = () => root.querySelector('#poke-account');
  async function apply(response) {
    setup = response.setup || null;
    await applied(response.user || null);
  }
  function intro() {
    if (user() && !recovering) return `<section class="community-intro account-intro"><h1>${t('Your account')}</h1>${profile()}</section>
      <section class="panel account-settings"><h2>${t('Account')}</h2><p class="subtle">${t('Signing out here keeps your other Loops connected.')}</p>
      <div class="hero-actions">${btn('shop', t('Shop'), 'secondary small')}${btn('account-export', t('Download my data'), 'ghost small')}${btn('logout', t('Sign out'), 'ghost small')}</div>
      <div class="poke-account-tools"><details><summary>${t('Delete my PokeLoop profile')}</summary><p class="subtle">${t('This removes your PokeLoop scores, streak, shards and items for good. Your other Loops stay. If PokeLoop is your only Loop, your login is deleted too.')}</p>
        <form data-form="delete"><div class="field"><label for="delete-password">${t('Password')}</label><input id="delete-password" name="password" type="password" autocomplete="current-password" required></div><button class="btn ghost small" type="submit">${t('Delete profile')}</button></form></details></div></section>
      ${reminders.view()}${themes()}`;
    const heading = t(setup ? 'Finish setup' : recovering ? 'Choose a new password' : 'A name for your score');
    const actions = setup ? btn('auth-activate', t('Finish setup')) + btn('logout', t('Sign out'), 'ghost') : recovering ? btn('auth-reset', t('Reset password')) : btn('auth-register', t('Create account')) + btn('auth-login', t('Sign in'), 'ghost');
    return `<section class="community-intro"><img class="community-logo" src="assets/mark.svg" alt=""><h1>${heading}</h1>
      <p>${t('Play as a guest, or use your Daily Loops account to join the leaderboards and play the Daily bonus.')}</p><div class="hero-actions">${actions}</div></section>${themes()}`;
  }
  function show(kind, message = '') {
    const dialog = box();
    if (!dialog) return;
    const email = dialog.open ? dialog.querySelector('[name=email]')?.value : '';
    const register = kind === 'register', login = kind === 'login', reset = kind === 'reset', activate = kind === 'activate';
    const [title, copy, submitLabel] = {
      login: ['Welcome back', 'Sign in with your Daily Loops account.', 'Sign in'],
      register: ['Create account', 'Choose a public username for the leaderboard. Accounts are for adults aged 18 or older.', 'Create account'],
      activate: ['Finish setup', 'You’re signed in to Daily Loops. Confirm your details once to play PokeLoop with this account.', 'Continue to PokeLoop'],
      forgot: ['Reset your password', 'Enter your email and open the reset link in this browser.', 'Send reset link'],
      reset: ['Choose a new password', 'Use at least 12 characters.', 'Update password'],
    }[kind].map((text) => t(text));
    const field = (name, label, attrs) => `<div class="field"><label for="auth-${name}">${t(label)}</label><input id="auth-${name}" name="${name}" ${attrs} required></div>`;
    const switchTo = (target, label) => `<button type="button" class="text-button" data-action="auth-${target}">${t(label)}</button>`;
    dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${title}</h2><button type="button" data-action="close-auth" aria-label="${t('Close dialog')}">×</button></div>
      <p class="subtle">${copy}</p>${message ? `<p class="account-message" role="status">${esc(t(message))}</p>` : ''}
      <form class="account-form" data-form="${kind}">
        ${activate || register ? field('username', 'Public username', `value="${esc(setup?.username)}" autocomplete="username" minlength="3" maxlength="24" pattern="[A-Za-z0-9_\\-]{3,24}" placeholder="${t('Your public name')}"`) : ''}
        ${activate || reset ? '' : field('email', 'Email', `type="email" autocomplete="email" maxlength="254" placeholder="${t('you@example.com')}"`)}
        ${login || register || reset ? field('password', reset ? 'New password' : 'Password', login ? 'type="password" autocomplete="current-password"' : `type="password" autocomplete="new-password" minlength="12" maxlength="128" placeholder="${t('At least 12 characters')}"`) : ''}
        ${register || reset ? field('repeat', 'Confirm password', 'type="password" autocomplete="new-password" minlength="12" maxlength="128"') : ''}
        ${register || activate ? confirmation() : ''}
        <p class="account-error" role="alert" ${setup?.nameTaken ? '' : 'hidden'}>${setup?.nameTaken ? t('That username is taken in PokeLoop. Choose another one.') : ''}</p>
        <button class="btn full" type="submit">${submitLabel}</button>
      </form>
      <div class="account-switch">${activate ? btn('logout', t('Sign out'), 'ghost small') : reset ? '' : login ? switchTo('register', 'Create account') + switchTo('forgot', 'Forgot password?') : switchTo('login', 'Back to sign in')}</div>`;
    if (login || register) cloud.googleButton(dialog);
    if (email && dialog.querySelector('[name=email]')) dialog.querySelector('[name=email]').value = email;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector('input')?.focus({preventScroll: true});
  }
  const start = () => show(setup ? 'activate' : recovering ? 'reset' : ['register', 'forgot'].includes(route()) ? route() : 'login');
  function page() {
    finish(intro());
    // Guests open #themes for the colours, not to sign in.
    if ((!user() || recovering) && route() !== 'themes') start();
  }
  /** Shows a problem next to the open form, or as a notice. */
  function error(message) {
    const line = root.querySelector('#poke-account[open] .account-error');
    if (!line) return notify(message);
    line.textContent = translateMessage(message);
    line.hidden = false;
    line.scrollIntoView({block: 'nearest'});
  }
  /** After an account change: ask for missing details, or return to the page the player was on. */
  async function settled(leave) {
    if (setup) {
      await load();
      return show('activate');
    }
    if (leave || PAGES.includes(route())) goto('daily');
    else await load();
  }
  async function action(name) {
    if (name === 'close-auth') box()?.close();
    else if (name === 'account') user() ? goto('account') : start();
    else if (name.startsWith('auth-')) box() ? show(name.slice(5)) : goto('account');
    else if (name === 'account-export') {
      const data = await cloud.api('/api/account/export'), link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'}));
      link.download = 'pokeloop-data.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } else {
      await reminders.clear().catch(() => {});
      await cloud.api('/api/logout', {});
      recovering = false;
      await apply({user: null});
      await settled(true);
    }
  }
  async function submit(form) {
    const kind = form.dataset.form, data = Object.fromEntries(new FormData(form));
    if ('repeat' in data) {
      if (data.repeat !== data.password) throw Error('Passwords do not match.');
      delete data.repeat;
    }
    if (kind === 'delete') {
      if (!confirm(t('Delete your PokeLoop profile for good?'))) return;
      await cloud.api('/api/account/delete', data);
      await reminders.clear().catch(() => {});
      await apply({user: null});
      goto('daily');
      return notify('Your PokeLoop profile was deleted.');
    }
    if (kind === 'forgot') {
      await cloud.requestPasswordReset(data.email.trim());
      return show('login', 'Check your email for a reset link. Open it in this browser.');
    }
    if (kind === 'reset') {
      await cloud.updatePassword(data.password);
      recovering = false;
      await apply(await cloud.invoke('/api/account', {activateProfile: true}, 'GET'));
      await settled(true);
      return notify('Password updated.');
    }
    if (kind === 'register' || kind === 'activate') {
      data.adultConfirmed = data.privacyAcknowledged = data.confirm === 'on';
      data.noticeVersion = cloud.policyVersion;
      delete data.confirm;
      if (kind === 'activate') data.actor = setup.actor;
    }
    const reply = await cloud.api({login: '/api/login', register: '/api/register', activate: '/api/account/activate'}[kind], data);
    recovering = false;
    await apply(reply);
    if (reply.requiresConfirmation) return show('login', 'Check your email to confirm your account.');
    await settled(false);
  }
  return {
    pages: PAGES, page, error, action, submit,
    label: () => t(setup ? 'Finish setup' : 'Sign in'),
    dialog: () => (!user() || recovering ? '<dialog id="poke-account" aria-labelledby="dialog-title"></dialog>' : ''),
    handles: (name) => ['account', 'account-export', 'close-auth', 'logout'].includes(name) || name.startsWith('auth-'),
    /** Restores the shared sign-in, or finishes an email or password link. */
    async start() {
      try {
        const code = new URLSearchParams(location.search).get('code');
        try { recovering = (await cloud.start(code || '')).recovery; }
        finally { if (code) history.replaceState(null, '', location.pathname + (recovering ? '#reset' : location.hash)); }
        if (cloud.signedIn && !recovering) await apply(await cloud.invoke('/api/account', {activateProfile: true}, 'GET'));
      } catch (problem) { notify(problem.message); }
    },
  };
}
