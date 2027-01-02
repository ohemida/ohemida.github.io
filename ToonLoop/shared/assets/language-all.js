// One language for all Daily Loops, or another one for a single Loop. Every Loop has this same file.
import {LOOPS as LIST} from './loops.js';
const LOOPS = LIST.map(({id}) => id);
const ALL = 'loops-language', ONE = 'loop-language:', ANSWER = 'loops-language-answer';
const read = (key) => {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
};

/** The language picked for this Loop, or the one for all Loops, or null. */
export const storedLanguage = (loop) => read(ONE + loop) ?? read(ALL);
export function storeLanguage(loop, code) {
  try {
    globalThis.localStorage?.setItem(ONE + loop, code);
  } catch {}
}
function storeForAll(code) {
  try {
    localStorage.setItem(ALL, code);
    for (const loop of [...LOOPS, 'dailyloops']) localStorage.removeItem(ONE + loop);
  } catch {}
}

function storeAnswer(answer) {
  try {
    localStorage.setItem(ANSWER, answer);
  } catch {}
}

/** Asks whether the other Loops should change too. Escape means no, and is never remembered. */
export function offerAllLoops(loop, code, {question, yes, no, remember}) {
  document.getElementById('language-all')?.remove();
  if (LOOPS.every((id) => id === loop || (storedLanguage(id) ?? 'en') === code)) return;
  // "Don't ask me again" keeps the answer that was given with it.
  const answer = read(ANSWER);
  if (answer === 'all') return storeForAll(code);
  if (answer === 'one') return;
  const dialog = document.createElement('dialog'), title = document.createElement('h2'), row = document.createElement('div');
  dialog.id = 'language-all';
  title.id = 'language-all-title';
  title.textContent = question;
  dialog.setAttribute('aria-labelledby', title.id);
  const keep = document.createElement('label'), box = document.createElement('input');
  box.type = 'checkbox';
  keep.append(box, remember);
  for (const [text, style, all] of [[yes, 'btn', true], [no, 'btn secondary', false]]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = style;
    button.textContent = text;
    button.autofocus = all;
    button.addEventListener('click', () => {
      if (all) storeForAll(code);
      if (box.checked) storeAnswer(all ? 'all' : 'one');
      dialog.close();
    });
    row.append(button);
  }
  dialog.append(title, keep, row);
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}
