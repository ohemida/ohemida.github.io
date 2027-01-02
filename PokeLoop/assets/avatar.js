import {frameMarkup} from './cosmetics.js';

/** Initials in a circle with the player's frame. PokeLoop has no profile pictures, so the second value is not used. */
export const avatarMarkup = (name, picture, esc, frame, {variant = 'avatar', moving = true} = {}) =>
  `<span class="pokeloop-avatar ${variant}" aria-hidden="true">${esc(Array.from(name).slice(0, 2).join('').toUpperCase())}${frameMarkup(frame, moving)}</span>`;
