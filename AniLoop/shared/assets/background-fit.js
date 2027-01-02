// Both previews are drafts. Only Confirm writes to the game's appearance store.
const labels = {
  en: ['Fit your image', 'Mobile', 'Desktop', 'Drag to move or use the arrow keys. Confirm saves both previews.', 'Zoom', 'Reset', 'Cancel', 'Confirm', 'Saved', 'Could not save'],
  de: ['Bild anpassen', 'Handy', 'Desktop', 'Zum Verschieben ziehen oder Pfeiltasten nutzen. Bestätigen speichert beide Ansichten.', 'Zoom', 'Zurücksetzen', 'Abbrechen', 'Bestätigen', 'Gespeichert', 'Speichern fehlgeschlagen'],
  es: ['Ajusta tu imagen', 'Móvil', 'PC', 'Arrastra o usa las flechas. Confirma para guardar ambas vistas.', 'Zoom', 'Restablecer', 'Cancelar', 'Confirmar', 'Guardado', 'Error al guardar'],
  fr: ['Ajuster l’image', 'Mobile', 'Ordinateur', 'Faites glisser ou utilisez les flèches. Confirmez pour enregistrer les deux vues.', 'Zoom', 'Réinitialiser', 'Annuler', 'Confirmer', 'Enregistré', 'Échec de l’enregistrement'],
  pt: ['Ajustar imagem', 'Celular', 'PC', 'Arraste ou use as setas. Confirme para salvar as duas visualizações.', 'Zoom', 'Redefinir', 'Cancelar', 'Confirmar', 'Salvo', 'Erro ao salvar'],
};
const clamp = (n) => Math.min(100, Math.max(0, n));
export function applyFit(root, prefs) {
  const {bgX = 50, bgY = 50, bgZoom = 1, bgMobile = {x: bgX, y: bgY, zoom: bgZoom}} = prefs;
  root.style.setProperty('--background-position', `${bgX}% ${bgY}%`);
  root.style.setProperty('--background-zoom', String(bgZoom));
  root.style.setProperty('--mobile-position', `${bgMobile.x}% ${bgMobile.y}%`);
  root.style.setProperty('--mobile-zoom', String(bgMobile.zoom));
}

export function fitEditor(url, prefs, language, save) {
  const [title, phone, pc, help, zoom, reset, cancel, confirm, saved, failed] = labels[language.split('-')[0]] || labels.en;
  const desktop = {x: prefs.bgX, y: prefs.bgY, zoom: prefs.bgZoom};
  const initial = {desktop, mobile: {...(prefs.bgMobile || desktop)}};
  queueMicrotask(() => {
    const panel = document.querySelector('.fit-editor');
    if (!panel) return;
    const frame = panel.querySelector('.fit-frame'), image = frame.querySelector('img');
    const slider = panel.querySelector('input'), status = panel.querySelector('[role=status]');
    const button = (key) => panel.querySelector('[data-fit=' + key + ']');
    const key = JSON.stringify([url, initial]);
    // Preserve unconfirmed edits when another setting redraws this same panel.
    const state = panel.fitState?.key === key ? panel.fitState : {
      key, original: initial, draft: structuredClone(initial),
      device: matchMedia('(max-width: 700px)').matches ? 'mobile' : 'desktop',
    };
    panel.fitState = state;
    const current = () => state.draft[state.device];
    let drag;
    function draw(message = '') {
      const {x, y, zoom} = current();
      const position = x + '% ' + y + '%';
      frame.dataset.device = state.device;
      for (const id of ['desktop', 'mobile']) button(id).setAttribute('aria-pressed', String(state.device === id));
      Object.assign(image.style, {objectPosition: position, transformOrigin: position, transform: 'scale(' + zoom + ')'});
      slider.value = Math.round(zoom * 100);
      panel.querySelector('output').value = slider.value + '%';
      slider.setAttribute('aria-valuetext', slider.value + '%');
      status.textContent = message;
      const clean = JSON.stringify(state.draft) === JSON.stringify(state.original);
      button('confirm').disabled = button('cancel').disabled = clean;
    }
    function move(start, dx, dy) {
      const w = frame.clientWidth, h = frame.clientHeight;
      if (!w || !h || !image.naturalWidth) return;
      const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight) * start.zoom;
      const excessX = image.naturalWidth * scale - w, excessY = image.naturalHeight * scale - h;
      if (excessX > 0.01) current().x = clamp(start.x - dx * 100 / excessX);
      if (excessY > 0.01) current().y = clamp(start.y - dy * 100 / excessY);
      draw();
    }
    frame.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      frame.setPointerCapture(e.pointerId);
      drag = {id: e.pointerId, x: e.clientX, y: e.clientY, start: {...current()}};
    };
    frame.onpointermove = (e) => {
      if (drag?.id === e.pointerId) move(drag.start, e.clientX - drag.x, e.clientY - drag.y);
    };
    frame.onlostpointercapture = () => { drag = null; };
    frame.onkeydown = (e) => {
      const step = e.shiftKey ? 20 : 4;
      const delta = {ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step]}[e.key];
      if (!delta) return;
      e.preventDefault();
      move(current(), ...delta);
    };
    slider.oninput = () => { current().zoom = Number(slider.value) / 100; draw(); };
    panel.onclick = (event) => {
      const action = event.target.closest('[data-fit]')?.dataset.fit;
      if (!action) return;
      if (action === 'desktop' || action === 'mobile') state.device = action;
      if (action === 'reset') state.draft[state.device] = {x: 50, y: 50, zoom: 1};
      if (action === 'cancel') state.draft = structuredClone(state.original);
      if (action === 'confirm') {
        const {x, y, zoom} = state.draft.desktop;
        try {
          save({bgX: x, bgY: y, bgZoom: zoom, bgMobile: {...state.draft.mobile}});
          state.original = structuredClone(state.draft);
          state.key = JSON.stringify([url, state.original]);
          return draw(saved);
        } catch { return draw(failed); }
      }
      draw();
    };
    draw();
  });
  const button = (id, text, style = 'ghost') =>
    `<button type="button" class="btn small ${style}" data-fit="${id}">${text}</button>`;
  return `<div class="fit-editor">
    <h3>${title}</h3>
    <div class="fit-switch" role="group" aria-label="${title}">${button('mobile', phone)}${button('desktop', pc)}</div>
    <div class="fit-frame" tabindex="0" role="group" aria-label="${title}" aria-describedby="fit-help"><img src="${url}" alt="" draggable="false"></div>
    <p id="fit-help">${help}</p>
    <label class="fit-scale">${zoom}<input type="range" min="100" max="300" step="1" aria-label="${zoom}"><output></output></label>
    <div class="fit-actions">${button('reset', reset)}${button('cancel', cancel)}${button('confirm', confirm, '')}</div>
    <span role="status"></span>
  </div>`;
}
