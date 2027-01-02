// The hexagon beside the six values of a Stats question. A corner and its row in the list light up together.
import {STATS} from '../core.js';
import {t} from '../shared/assets/i18n.js';

const SHORT = {hp: 'HP', atk: 'Atk', def: 'Def', spa: 'SpA', spd: 'SpD', spe: 'Spe'};
const X = 120, Y = 112, R = 86, EDGE = R * Math.cos(Math.PI / 6);
let drawn = '';

const at = (i, r) => {
  const angle = (i * Math.PI) / 3 - Math.PI / 2;
  return [X + Math.cos(angle) * r, Y + Math.sin(angle) * r].map((n) => n.toFixed(1));
};
const ring = (radius) => STATS.map((_, i) => at(i, radius(i)).join()).join(' ');

/** The value at the end of a bar and at the rim of the hexagon. Most values are below 150. */
export const statTop = (stats) => Math.max(150, ...STATS.map(([key]) => stats[key]));

export function statChart(stats) {
  const values = STATS.map(([key]) => stats[key]), top = statTop(stats), length = (i) => (values[i] / top) * R;
  // The bisector between two axes meets their connecting edge at this radius.
  const boundary = (i, j) => {
    const a = values[i], b = values[(j + values.length) % values.length];
    return a + b ? EDGE * 2 * a * b / ((a + b) * top) : 0;
  };
  // Hints and guesses draw the page again: the shape only grows when it is a new one.
  const fresh = drawn !== values.join();
  drawn = values.join();
  const total = `${t('Total')} ${values.reduce((a, b) => a + b, 0)}`;
  return `<svg class="stat-chart${fresh ? ' is-new' : ''}" viewBox="0 0 240 256" aria-hidden="true">
    ${[1 / 3, 2 / 3, 1].map((part) => `<polygon class="stat-ring" points="${ring(() => R * part)}"/>`).join('')}
    ${STATS.map(([key], i) => `<polygon data-stat="${key}" class="stat-slice" points="${X},${Y} ${at(i - 0.5, boundary(i, i - 1))} ${at(i, length(i))} ${at(i + 0.5, boundary(i, i + 1))}"/>`).join('')}
    ${STATS.map((_, i) => `<path class="stat-axis" d="M${X} ${Y}L${at(i, R).join(' ')}"/>`).join('')}
    <polygon class="stat-shape" points="${ring(length)}"/>
    ${STATS.map(([key, label], i) => {
      const [x, y] = at(i, length(i)), [lx, ly] = at(i, R + 17);
      return `<g data-stat="${key}" data-text="${t(label)} ${values[i]}"><path class="stat-value" d="M${X} ${Y}L${x} ${y}"/><circle cx="${x}" cy="${y}" r="5"/><text x="${lx}" y="${ly}">${t(SHORT[key])}</text></g>`;
    }).join('')}
    <!-- Fixed sectors sit above every marker so highlighting cannot change the pointer target. -->
    ${STATS.map(([key], i) => `<polygon class="stat-area" data-stat="${key}" points="${X},${Y} ${at(i - 0.5, 132)} ${at(i + 0.5, 132)}"/>`).join('')}
    <text class="stat-readout" x="${X}" y="244" data-total="${total}">${total}</text></svg>`;
}

/** Lights up the value under the pointer, or none. */
export function pointStat(target) {
  const stage = document.querySelector('[data-stage="stats"]');
  if (!stage) return;
  const key = stage.contains(target) ? target.closest('[data-stat]')?.dataset.stat : undefined;
  if (stage.dataset.active === key) return;
  if (key) stage.dataset.active = key; else delete stage.dataset.active;
  for (const el of stage.querySelectorAll('[data-stat]')) el.classList.toggle('is-active', el.dataset.stat === key);
  const readout = stage.querySelector('.stat-readout');
  readout.textContent = key ? stage.querySelector(`g[data-stat="${key}"]`).dataset.text : readout.dataset.total;
}
