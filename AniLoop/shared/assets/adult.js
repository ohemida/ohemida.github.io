import {storedLanguage} from './language-all.js';
/** The account id inside the access token, or null. */
const accountOf = (token) => {
  try { return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub || null; } catch { return null; }
};
export async function confirmAdult(name, cloud, config) {
  const key = 'dailyloops.adult.v1', accountKey = 'dailyloops.adult.account';
  async function accountConfirmed(save = false) {
    if (!cloud.signedIn) return false;
    const response = await fetch(config.supabaseUrl + '/auth/v1/user', {
      method: save ? 'PUT' : 'GET',
      headers: {apikey: config.publishableKey, Authorization: 'Bearer ' + cloud.accessToken, 'Content-Type': 'application/json'},
      signal: AbortSignal.timeout(8000),
      ...(save ? {body: JSON.stringify({data: {adultConfirmed: true}})} : {}),
    });
    if (!response.ok) throw new Error('Account unavailable');
    const confirmed = (await response.json()).user_metadata?.adultConfirmed === true;
    if (confirmed) try { window.localStorage.setItem(accountKey, accountOf(cloud.accessToken) || ''); } catch { /* Asked again next time. */ }
    return confirmed;
  }
  if (cloud.signedIn) {
    // This account has said so before: the page need not wait for the server on every visit.
    try {
      const account = accountOf(cloud.accessToken);
      if (account && window.localStorage.getItem(accountKey) === account) return;
    } catch { /* Storage may be disabled. */ }
    if (await accountConfirmed().catch(() => false)) return;
  } else for (const storage of ['localStorage', 'sessionStorage']) {
    try {
      if (window[storage].getItem(key) === '18+') return;
    } catch { /* Storage may be disabled. */ }
  }
  const language = (storedLanguage(name.toLowerCase()) || navigator.language || 'en').split('-')[0];
  const [notice, accept, exit, confirmed, password, signIn, loginFailed, saveFailed] = ({
    de:['Dieses Quiz kann Inhalte für Erwachsene enthalten.', 'Ich bin mindestens 18 Jahre alt','Verlassen','Bereits bestätigt? Anmelden','Passwort','Anmelden','Anmeldung oder Kontoprüfung fehlgeschlagen.','Speichern fehlgeschlagen. Bitte erneut versuchen.'],
    fr:['Ce quiz peut contenir des images pour adultes. Accès réservé aux personnes majeures.', 'J’ai au moins 18 ans','Quitter','Déjà confirmé ? Se connecter','Mot de passe','Se connecter','La connexion ou la vérification du compte a échoué.','Échec de l’enregistrement. Réessayez.'],
    es:['Este juego puede mostrar contenido para adultos.', 'Tengo 18 años o más','Salir','¿Ya lo confirmaste? Inicia sesión','Contraseña','Iniciar sesión','No se pudo iniciar sesión o comprobar la cuenta.','No se pudo guardar. Inténtalo de nuevo.'],
    pt:['Este jogo pode mostrar conteúdo adulto.', 'Tenho 18 anos ou mais','Sair','Já confirmou? Entrar','Senha','Entrar','Não foi possível entrar ou verificar a conta.','Não foi possível salvar. Tente novamente.'],
    ja:['成人向けの内容が含まれる場合があります。','18歳以上です','退出','確認済みの方はログイン','パスワード','ログイン','ログインまたはアカウントの確認に失敗しました。','保存できませんでした。もう一度お試しください。']
  })[language] || ['This quiz may show images and clips from adult-rated titles. You must be 18 or older to play.', 'I am 18 or older','Leave','Already confirmed? Sign in','Password','Sign in','Sign-in or account check failed.','Could not save. Please retry.'];
  return new Promise(resolve => {
    const gate = document.createElement('main');
    gate.className = 'adult-gate';
    gate.innerHTML = `<section aria-labelledby="age-title"><header><strong>18+</strong><h1 id="age-title">${name}</h1></header><p>${notice}</p><button type="button">${accept}</button><a href="https://dailyloops.net/">${exit}</a></section>`;
    document.body.prepend(gate);
    const button = gate.querySelector('button');
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.hidden = true;
    button.before(status);
    if (!cloud.signedIn) {
      const details = document.createElement('details');
      details.innerHTML = `<summary>${confirmed}</summary>
        <form><input type="email" name="email" autocomplete="username" required aria-label="E-Mail" placeholder="E-Mail">
        <input type="password" name="password" autocomplete="current-password" required aria-label="${password}" placeholder="${password}">
        <button type="submit">${signIn}</button></form>`;
      button.after(details);
      const form = details.querySelector('form');
      cloud.googleButton(details);
      form.onsubmit = async event => {
        event.preventDefault();
        if (button.disabled) return;
        button.disabled = true;
        status.hidden = true;
        try {
          await cloud.api('/api/login', Object.fromEntries(new FormData(form)));
          details.remove();
          if (await accountConfirmed()) { gate.remove(); resolve(); }
        } catch {
          status.hidden = false;
          status.textContent = loginFailed;
        } finally { button.disabled = false; }
      };
    }
    button.onclick = async () => {
      if (cloud.signedIn) {
        button.disabled = true;
        if (!(await accountConfirmed(true).catch(() => false))) {
          status.hidden = false;
          status.textContent = saveFailed;
          button.disabled = false;
          return;
        }
      }
      for (const storage of ['localStorage', 'sessionStorage']) {
        try {
          window[storage].setItem(key, '18+');
          break;
        } catch { /* Still allow play without browser storage. */ }
      }
      gate.remove();
      resolve();
    };
    gate.tabIndex = -1;
    gate.focus();
  });
}
