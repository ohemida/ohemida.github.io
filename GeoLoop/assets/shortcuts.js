// The buttons the keyboard shortcuts of shared/assets/shortcuts.js press in GeoLoop and PokeLoop.
import {attachShortcuts as attach} from '../shared/assets/shortcuts.js';

const NEXT = ['[data-action="continue"]', '[data-action="extra:continue"]', '[data-action="bonus:continue"]', '.result-actions [data-action^="play:"]', '.geo-actions [data-action^="play:"]', '[data-action="next-round"]', '[data-action="extra:next-round"]', '.result-actions [data-action="overview"]', '.geo-actions [data-action="overview"]'];

export const attachShortcuts = (app) => attach({
  app, next: NEXT, rules: () => app.querySelector('main [data-action^="rules"]'),
  // A question has two hints.
  hint: (number) => (number < 3 ? app.querySelectorAll(':is(.extra-hints, .hint-buttons) button')[number - 1] : null),
});
