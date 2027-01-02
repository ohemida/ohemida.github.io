// Keep catalogue order within each group. Ignore obsolete grants.
export function achievementOverview(items, grants, labels, fmt, render) {
  const locked = [], earned = [];
  for (const item of items) {
    const done = !!grants?.[item.id];
    (done ? earned : locked).push(render(item, done));
  }
  const group = (rows, label, open) => rows.length
    ? `<details class="achievement-group"${open ? ' open' : ''}><summary>${label} <b>${fmt(rows.length)}</b></summary><ul>${rows.join('')}</ul></details>`
    : '';
  return `<div class="achievement-total"><progress aria-label="${labels.earned}" max="${items.length || 1}" value="${earned.length}"></progress><strong>${fmt(earned.length)} / ${fmt(items.length)}</strong></div>`
    + group(earned, labels.earned, !locked.length) + group(locked, labels.locked, true);
}
