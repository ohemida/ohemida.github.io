let selected;
const labels = {
  en: ['General', 'Style', 'Progress', 'Background', 'Themes'],
  de: ['Allgemein', 'Design', 'Fortschritt', 'Hintergrund', 'Farben'],
  es: ['General', 'Estilo', 'Progreso', 'Fondo', 'Temas'],
  fr: ['Général', 'Style', 'Progrès', 'Fond', 'Thèmes'],
  pt: ['Geral', 'Estilo', 'Progresso', 'Fundo', 'Temas'],
  ja: ['一般', '外観', '進捗', '背景', 'テーマ'],
};

export function mountSettings(root, label, cloud) {
  const main = root.querySelector('#main');
  if (!main?.querySelector('#display-language, #account-language')) {
    selected = null;
    return;
  }
  const account = main.querySelector('.account-settings [data-action="logout"]')?.closest('.account-settings');
  if (account && cloud?.signedIn) googleSettings(account, cloud);

  const [general, style, progress, background, themes] = labels[document.documentElement.lang.split('-')[0]] || labels.en;
  const groups = account ? {general, style, progress, account: label} : {general, background, themes};
  const nav = document.createElement('div');
  nav.setAttribute('role', 'tablist');
  nav.className = 'settings-jump';
  nav.setAttribute('aria-label', label);
  const layout = document.createElement('div');
  layout.className = 'settings-layout';
  layout.append(nav);
  const sections = main.querySelectorAll(':scope > section:not(.community-intro), .account-customize > section, .account-customize > .appearance-reset');
  const panels = new Map();
  for (const key of Object.keys(groups)) {
    const panel = document.createElement('div');
    panel.className = 'settings-panel';
    panel.id = 'settings-' + key;
    panels.set(key, panel);
  }
  for (const section of sections) {
    let key = 'general';
    if (section === account || section.matches('.account-danger')) key = 'account';
    else if (section.matches('.achievements, .franchise-progress')) key = 'progress';
    else if (section.matches('.theme-section, .appearance-reset')) key = account ? 'style' : 'themes';
    else if (section.querySelector('.background-collection')) key = account ? 'style' : 'background';
    section.classList.add('settings-group');
    if (section.matches('.account-danger')) {
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      const heading = section.querySelector('h2');
      summary.textContent = heading.textContent;
      heading.remove();
      details.append(summary, ...section.childNodes);
      section.append(details);
    }
    panels.get(key).append(section);
  }
  main.querySelector('.account-customize:empty')?.remove();
  main.classList.add('settings-page');
  main.querySelector('.community-intro').after(layout);

  function show(key) {
    selected = key;
    for (const button of nav.children) {
      const active = button.dataset.group === key;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
      panels.get(button.dataset.group).hidden = !active;
    }
  }
  for (const [key, panel] of panels) {
    if (!panel.childElementCount) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.group = key;
    button.id = 'settings-tab-' + key;
    button.setAttribute('role', 'tab');
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', button.id);
    panel.tabIndex = 0;
    button.textContent = groups[key];
    button.setAttribute('aria-controls', panel.id);
    button.onclick = () => show(key);
    nav.append(button);
    layout.append(panel);
  }
  for (const sample of layout.querySelectorAll('.theme-half')) sample.setAttribute('aria-hidden', 'true');
  nav.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const tabs = [...nav.children];
    const index = tabs.indexOf(event.target);
    let next;
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % tabs.length; break;
      case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
      case 'Home': next = 0; break;
      case 'End': next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    show(tabs[next].dataset.group);
    tabs[next].focus();
  });
  // Keep the open category through redraws, including theme and picture changes.
  const themeLink = ['#themes', '#shop/themes'].includes(location.hash);
  const initial = themeLink ? (account ? 'style' : 'themes') : 'general';
  show(panels.get(selected)?.childElementCount ? selected : initial);
}

async function googleSettings(panel, cloud) {
  const de = document.documentElement.lang === 'de';
  const actor = cloud.actor();
  const box = document.createElement('div');
  box.className = 'google-account';
  panel.append(box);
  const status = document.createElement('strong'), note = document.createElement('p');
  note.className = 'subtle';
  note.setAttribute('role','status');
  status.textContent = 'Google';
  box.append(status,note);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn ghost small';
  const retry = de ? 'Bitte erneut versuchen.' : 'Please try again.';
  const redraw = () => { box.remove(); googleSettings(panel,cloud); };
  try {
    const {google,address,email,linkFailed} = await cloud.googleStatus(actor);
    if (!box.isConnected) return;
    if (google) {
      status.textContent = de ? 'Google verbunden ✓' : 'Google connected ✓';
      note.textContent = address || '';
      if (!email) {
        note.textContent += de ? ' · Deine einzige Anmeldemethode kann nicht entfernt werden.' : ' · You need another sign-in method before disconnecting.';
        return;
      }
      button.textContent = de ? 'Google trennen' : 'Disconnect Google';
      button.onclick = () => {
        button.remove();
        const label = document.createElement('label'), password = document.createElement('input');
        label.textContent = de ? 'Zum Trennen dein Passwort bestätigen' : 'Confirm your password to disconnect Google';
        password.type = 'password';
        password.autocomplete = 'current-password';
        label.append(password);
        const cancel = button.cloneNode();
        cancel.textContent = de ? 'Abbrechen' : 'Cancel';
        cancel.onclick = redraw;
        button.textContent = de ? 'Trennen bestätigen' : 'Confirm disconnect';
        button.onclick = async () => {
          if (!password.value) return password.focus();
          button.disabled = cancel.disabled = true;
          try {
            await cloud.disconnectGoogle(actor,google,password.value);
            redraw();
          } catch {
            note.textContent = de ? 'Passwort und Verbindung prüfen.' : 'Check your password and connection.';
            button.disabled = cancel.disabled = false;
          } finally { password.value = ''; }
        };
        box.append(label,button,cancel);
        password.focus();
      };
    } else {
      note.textContent = linkFailed ? (de ? 'Google konnte nicht verbunden werden. Prüfe, ob es bereits mit einem anderen Konto verbunden ist.' : 'Google wasn’t connected. Check whether it belongs to another DailyLoops account.') :
        (de ? 'Mit Google in allen Loops anmelden. Deine E-Mail darf abweichen.' : 'Sign in across all Loops, even with a different Google email.');
      button.textContent = de ? 'Google-Konto verbinden' : 'Connect Google account';
      button.onclick = async () => {
        button.disabled = true;
        try { await cloud.connectGoogle(actor); }
        catch { note.textContent = retry; button.disabled = false; }
      };
    }
  } catch {
    note.textContent = de ? 'Verbindungsstatus nicht verfügbar.' : 'Connection status unavailable.';
    button.textContent = retry;
    button.onclick = redraw;
  }
  box.append(button);
}
