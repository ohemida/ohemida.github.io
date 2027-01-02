/** Grey shapes in the place of what is still loading: 'cards' for a grid, 'rows' for a list. `label` is read aloud. */
export const skeleton = (kind, label, count = kind === 'rows' ? 8 : 6) =>
  `<div class="sk-${kind === 'rows' ? 'rows' : 'grid'}" role="status" aria-label="${label}">${'<i></i>'.repeat(count)}</div>`;
