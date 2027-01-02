export function shortcutAction(event, {editing = false, answer = false, dialog = false} = {}) {
  if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.isComposing)
    return null;
  if (editing) return answer && !dialog && event.key === 'Enter' ? 'submit' : null;
  if (dialog) return event.key === 'Escape' ? 'close-dialog' : null;
  if (event.key === '?') return 'shortcuts';
  if (/^[123]$/.test(event.key)) return 'hint:' + event.key;
  if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'n') return 'next-question';
  return null;
}
/**
 * GeoLoop and PokeLoop name their own buttons: `next` (selectors, the first usable one counts), `hint(n)` and `rules`.
 * They have no answer field or dialog this file must handle.
 */
export function attachShortcuts({app, dialog, handle, next, hint, rules}) {
  const usable = (item) => !!item && !item.disabled && item.getClientRects().length > 0;
  document.addEventListener('keydown', (event) => {
    const target = event.target;
    const editing = Boolean(
      target?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])'),
    );
    const action = shortcutAction(event, {editing, answer: target?.id === 'answer', dialog: dialog ? dialog.open : !!document.querySelector('dialog[open]')});
    if (!action) return;
    if (!handle) {
      // Charts and tabs use the arrow keys themselves.
      if (['submit', 'close-dialog'].includes(action) || target?.closest?.('[role=tablist],[data-stat-point]') || app.getAttribute('aria-busy') === 'true') return;
      const button = action === 'next-question' ? next.map((selector) => [...app.querySelectorAll(selector)].find(usable)).find(Boolean) : action === 'shortcuts' ? rules() : hint(Number(action.slice(5)));
      if (!usable(button)) return;
      event.preventDefault();
      button.click();
      return;
    }
    if (action === 'submit') {
      if (!target.form) return;
      event.preventDefault();
      target.form.requestSubmit();
      return;
    }
    if (action === 'shortcuts' || action === 'close-dialog') {
      event.preventDefault();
      handle(action);
      return;
    }
    const selector =
      action === 'next-question'
        ? '[data-action="continue"], [data-action="social:next"], .result-actions [data-action^="play:"], .result-actions [data-action="loop-next"], .result-actions [data-action="next"], .result-actions [data-action="home"]'
        : '[data-action="' + action + '"]';
    const button = [...app.querySelectorAll(selector)].find(usable);
    if (!button) return;
    event.preventDefault();
    button.click();
  });
}
